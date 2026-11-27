/* =====================================================================
 *  🏹 궁수 던전 (v15.0 · 궁수의 전설 방식) — 홈(js/rpg-home.js) · 판 화면 · 조작 · 효과
 *  규칙: js/shared/arch-core.js · 그림: js/rpg-art.js + js/arch-art.js · 저장: js/meta.js
 *  · 조작: 화면 어디든 누른 채 끌어서 이동 · 손을 떼고 멈추면 저절로 쏴요 · PC: W A S D / 방향키
 *  · 방(480 × 720)은 화면에 맞게 키우고 줄여요 (넓은 화면은 옆에 어빌리티 목록)
 * ===================================================================== */
makeScreen('archer', {
  title: '궁수 던전',
  status: '',
  stats: [['a', '골드'], ['b', '보석']],
  body: `<div class="rpg-wrap" id="archer-wrap"><div class="rh" id="archer-home"></div>
    <div class="rpg-play hidden" id="archer-play"><canvas class="rpg-cv" id="archer-cv" aria-label="궁수 던전 판"></canvas><div class="rg-modal hidden" id="archer-modal"></div></div></div>`,
});
$('#scr-archer').dataset.fitSelf = '1';
{ const head = $('#scr-archer .game-head'), at = head && head.querySelector('[data-act=leaveGame]');   // 순위 버튼 (board.js 가 먼저 읽혀서 여기서 붙여요)
  if (at && !head.querySelector('.gh-rank')) at.insertAdjacentHTML('beforebegin', `<button class="btn ghost gh-rank" data-act="board" data-game="archer" title="순위표">${icon('trophy')}<span class="gh-mt">순위</span></button>`); }
const ARCH_C = [['#5fae55', '#2c6b3a'], ['#e0b66a', '#9a6a32'], ['#a8d4f2', '#4a7fb0'], ['#7ab04a', '#3a2f52'], ['#d0602a', '#3a1a14'], ['#7a7ab0', '#22223a'], ['#9a7ad8', '#2a1f44'], ['#9fd6ff', '#5a7fc8'], ['#8a7a6a', '#2a2420'], ['#c0455e', '#2a1218']];
const Arch = {
  mode: 'home', g: null, over: true,
  home: RpgHome.create({
    game: 'archer', root: $('#archer-home'), heroArt: 'archer',
    stages: ArchCore.STAGES.map((st, i) => ({ n: st.n, boss: ArchCore.BOSS_N[st.boss] + (i >= 5 ? ' (강화)' : ''), c1: ARCH_C[i][0], c2: ARCH_C[i][1], rec: MetaCore.REC_POWER.archer[i] })),
    stageArt: (i, c, w, h) => ArchArt.banner(i, c, w, h),
    onStart: s => Arch.begin(s),
  }),
  start() {
    stopLocal();
    S.solo = 'archer';
    show('archer');
    document.body.classList.remove('tarea');
    this.over = false; this.mode = 'home';
    this.cv = $('#archer-cv'); this.ctx = this.cv.getContext('2d');
    $('#archer-play').classList.add('hidden');
    RpgScreen.fit('archer');
    this.home.open();
    setTimeout(() => { if (!this.over) RpgScreen.fit('archer'); }, 260);
    gameLoop(dt => this.frame(dt));
  },
  async begin(stage) {
    if (this.busy) return;
    this.busy = true;
    const r = await Meta.start('archer', stage).finally(() => { this.busy = false; });
    if (!r.ok) { toast(Meta.why(r)); return; }
    this.run = { id: r.id, stage };
    this.home.close();
    $('#archer-play').classList.remove('hidden');
    document.body.classList.add('tarea');
    this.mode = 'play';
    RpgScreen.fit('archer');
    this.theme = stage - 1;
    this.g = ArchCore.create((Math.random() * 4294967296) >>> 0, { stage, stats: r.stats });
    Object.assign(this, { acc: 0, fx: [], toasts: [], joy: null, anim: 0, shake: 0, hurtF: 0, ended: false, statT: 0, bossSpr: null, fade: 0, art: null });
    this.resize(true);
    this.hud(true);
    setStatus('archer', TOUCH ? '끌어서 이동 · 멈추면 자동 사격' : 'WASD · 방향키 이동 · 멈추면 자동 사격');
    this.say(`스테이지 ${stage} · ${ArchCore.STAGES[stage - 1].n}`, 2.2);
    this.modal(null);
    if (this.g.phase === 'pick') this.showPick();
  },
  resize(force) {
    const cv = this.cv; if (!cv) return;
    const r = cv.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1);
    if (r.width < 10 || r.height < 10) return;
    const w = Math.round(r.width * dpr), h = Math.round(r.height * dpr);
    if (!force && w === cv.width && h === cv.height) return;
    cv.width = w; cv.height = h; this.cssW = r.width; this.cssH = r.height; this.dpr = dpr;
    const wide = r.width > r.height * 0.95;                          // 가로로 넓으면 옆에 어빌리티 목록
    this.side = wide ? Math.min(220, r.width * 0.22) : 0;
    const top = 34, bot = wide ? 10 : 44, aw = r.width - this.side * 2 - 12, ah = r.height - top - bot;
    const fit = Math.min(aw / ArchCore.RW, ah / ArchCore.RH), want = ah < 330 ? 0.62 : 0.7;
    this.sc = fit >= want ? fit : Math.min(want, aw / ArchCore.RW);    // 방 전체를 넣으면 너무 작을 때 → 크게 그리고 위아래로 따라가요 (궁수의 전설처럼)
    this.vh = this.sc > fit + 1e-6 ? ah / this.sc : 0;                // 보이는 높이 (0 = 방 전체가 보여요)
    this.top = top; this.ah = ah; this.bot = bot;
    this.ox = (r.width - ArchCore.RW * this.sc) / 2; this.oy = top + (ah - ArchCore.RH * this.sc) / 2;
    if (this.vh) this.follow(true);
    const K = this.sc * dpr;
    if (!this.K || Math.abs(K / this.K - 1) > 0.06 || force || !this.art) { this.K = K; this.art = ArchArt.build(K, this.theme); this.hart = RpgArt.build(K, 'archer'); this.bossSpr = null; }
  },
  /** 따라가는 카메라: 주인공이 조금 아래쪽에 (앞쪽 = 위가 더 보이게) */
  follow(snap, dt = 0) {
    const g = this.g; if (!this.vh || !g) return;
    const half = this.vh / 2, lo = half - 16, hi = ArchCore.RH - half + 16;
    const want = Math.max(lo, Math.min(hi, g.h.y - this.vh * 0.12));
    this.camY = snap || this.camY == null ? want : this.camY + (want - this.camY) * Math.min(1, dt * 6);
    this.oy = this.top + this.ah / 2 - this.camY * this.sc;
  },
  frame(dt) {
    if (this.over) return;
    this.fitT = (this.fitT || 0) + dt;
    if (this.fitT > 0.5) { this.fitT = 0; if (RpgScreen.fit('archer') && this.mode === 'play') this.resize(false); }
    if (this.mode !== 'play' || !this.g) return;
    const g = this.g;
    this.anim += dt;
    if (!this.modalOn) {
      this.acc = Math.min(this.acc + dt, ArchCore.STEP * 5);
      while (this.acc >= ArchCore.STEP) {
        this.acc -= ArchCore.STEP;
        ArchCore.step(g, this.input());
        this.events();
        if (g.phase !== 'play') break;
      }
      if (g.phase === 'pick' && !this.modalOn) this.showPick();
      else if (g.phase === 'dead' && !this.modalOn) this.showDead();
      else if (g.phase === 'won' && !this.ended) { this.ended = true; after(1400, () => this.finish(false)); }    // 구슬이 모이는 걸 잠깐 보고 결과
    }
    this.tick(dt);
    if (this.vh) { const snap = this.camRoom !== g.room; this.camRoom = g.room; this.follow(snap, dt); }
    this.draw();
    this.statT -= dt;
    if (this.statT <= 0) { this.statT = 0.25; this.hud(); }
  },
  input() {
    let mx = (held('KeyD', 'ArrowRight') ? 1 : 0) - (held('KeyA', 'ArrowLeft') ? 1 : 0), my = (held('KeyS', 'ArrowDown') ? 1 : 0) - (held('KeyW', 'ArrowUp') ? 1 : 0);
    if (!mx && !my && this.joy && this.joy.on) { mx = this.joy.vx; my = this.joy.vy; }
    return { mx, my };
  },
  hud(force) {
    const g = this.g; if (!g) return;
    if (force) { const la = $('#archer-a-label'), lb = $('#archer-b-label'); if (la) la.textContent = '방'; if (lb) lb.textContent = '처치'; }
    setStat('archer', 'a', `${g.room}/${MetaCore.ARCH_ROOMS}`); setStat('archer', 'b', RpgHome.fmt(g.kills));
  },
  events() {
    const g = this.g, fx = this.fx, A = typeof RpgAudio !== 'undefined' ? RpgAudio : null;
    for (const [k, a, b, c, d] of g.ev) {
      switch (k) {
        case 'shoot': if (A) A.shot(a ? 'magic' : 'arrow'); break;
        case 'hit': if (fx.length < 80) fx.push({ k: 'spark', x: a, y: b, t: 0, life: 0.16 }); if (A) A.hit(); break;
        case 'kill': if (fx.length < 80) fx.push({ k: 'puff', x: a, y: b, r: c, t: 0, life: 0.34 }); if (d) this.shake = d === 2 ? 8 : 3; if (A) A.kill(); break;
        case 'zap': fx.push({ k: 'zap', x: a, y: b, x2: c, y2: d, t: 0, life: 0.15, seed: Math.random() * 999 }); if (A) A.zap(); break;
        case 'hurt': this.hurtF = 0.3; if (A) A.hurt(); break;
        case 'dodge': this.say('피했어요!', 0.7); break;
        case 'boom': fx.push({ k: 'boom', x: a, y: b, r: c, t: 0, life: 0.3, fire: d === 1 }); if (A) A.boom(false); break;
        case 'stomp': fx.push({ k: 'ring', x: a, y: b, r: 80, t: 0, life: 0.4, col: '#ffb07a' }); this.shake = 5; break;
        case 'warp': fx.push({ k: 'warp', x: a, y: b, t: 0, life: 0.5 }); break;
        case 'gather': for (const dr of g.gathered || []) fx.push({ k: 'fly', x: dr.x, y: dr.y, c: dr.k, t: 0, life: 0.55 + Math.random() * 0.25 }); if (A) { A.xp(); A.coin(); } break;
        case 'gate': this.say('문이 열렸어요! 위로 가요', 1.6); if (A) A.door(); break;
        case 'enter': this.fade = 0.35; break;
        case 'room': break;
        case 'elite': this.say('정예 괴물!', 1.6); if (A) A.warn(); break;
        case 'boss': this.say(`보스 · ${ArchCore.BOSS_N[g.boss.k]}`, 2.2); this.bossSpr = null; if (A) A.warn(); break;
        case 'npc': this.say(a ? '악마가 거래를 하재요… 다가가 봐요' : '천사가 기다려요. 다가가 봐요', 2.2); break;
        case 'ab': if (A) A.pick(); fx.push({ k: 'ring', x: g.h.x, y: g.h.y, r: 40, t: 0, life: 0.5, col: '#ffcf4d' }); break;
        case 'healed': case 'life': if (A) A.heal(); fx.push({ k: 'ring', x: g.h.x, y: g.h.y, r: 40, t: 0, life: 0.5, col: '#4fd18a' }); if (k === 'life') this.say('엑스트라 라이프!', 1.4); break;
        case 'bossdown': this.say('보스를 쓰러뜨렸어요!', 2); if (A) A.win(); break;
        case 'dead': if (A) A.lose(); break;
      }
    }
  },
  say(text, t = 2) { this.toasts = [{ text, t: 0, life: t }]; },
  tick(dt) {
    for (const f of this.fx) f.t += dt;
    if (this.fx.length) this.fx = this.fx.filter(f => f.t < f.life);
    for (const t of this.toasts) t.t += dt;
    this.toasts = this.toasts.filter(t => t.t < t.life);
    this.shake = Math.max(0, this.shake - dt * 30); this.hurtF = Math.max(0, this.hurtF - dt); this.fade = Math.max(0, this.fade - dt);
  },
  /* ═════════ 그리기 ═════════ */
  draw() {
    const c = this.ctx, g = this.g, d = this.dpr, K = this.K, W = this.cv.width, H = this.cv.height, art = this.art, ha = this.hart;
    let ox = this.ox * d, oy = this.oy * d;
    if (this.shake > 0.3) { ox += (Math.random() - 0.5) * this.shake * d * 0.5; oy += (Math.random() - 0.5) * this.shake * d * 0.5; }
    const X = x => ox + x * K, Y = y => oy + y * K;
    c.setTransform(1, 0, 0, 1, 0, 0);
    const th = ArchArt.THEMES[this.theme];
    const pat = this.bgPat(K);
    if (pat) { try { pat.setTransform(new DOMMatrix([1, 0, 0, 1, ox, oy])); } catch (e) {} c.fillStyle = pat; c.fillRect(0, 0, W, H); c.fillStyle = 'rgba(6,8,16,.38)'; c.fillRect(0, 0, W, H); }
    else { c.fillStyle = '#0c0e1a'; c.fillRect(0, 0, W, H); }
    // 벽 테두리
    c.fillStyle = th.wall; c.fillRect(ox - 10 * K, oy - 10 * K, ArchCore.RW * K + 20 * K, ArchCore.RH * K + 20 * K);
    c.drawImage(art.floor, ox, oy);
    // 문
    const gx = X(ArchCore.RW / 2), gw = 96 * K;
    c.fillStyle = g.gate ? `rgba(255,230,150,${0.65 + 0.25 * Math.sin(this.anim * 5)})` : '#1a1420'; c.fillRect(gx - gw / 2, oy - 10 * K, gw, 12 * K);
    if (!g.gate) { c.fillStyle = '#6a6070'; for (let i = 0; i < 6; i++) c.fillRect(gx - gw / 2 + (i + 0.4) * gw / 6, oy - 10 * K, 3 * K, 12 * K); }
    // 물 · 바위
    const wt = Math.floor(this.anim * 2) % 2;
    for (const b of g.water) c.drawImage(art.water[wt], X(b.x), Y(b.y), b.w * K, b.h * K);
    for (const b of g.rocks) { const s = art.rock; c.drawImage(s, X(b.x + b.w / 2) - s.width / 2, Y(b.y + b.h / 2) - s.height / 2); }
    // 예고 (선 · 원)
    for (const t of g.tele) {
      c.save(); c.translate(X(t.x), Y(t.y)); c.rotate(t.a); c.globalAlpha = 0.25 + 0.25 * (t.t / t.life);
      c.fillStyle = '#ff4d5e';
      if (t.cone) { c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, t.len * K, -0.45, 0.45); c.closePath(); c.fill(); }
      else c.fillRect(0, -(t.w / 2) * K, t.len * K, t.w * K);
      c.restore(); c.globalAlpha = 1;
    }
    for (const z of g.zn) {
      if (z.t >= 0) continue;
      const p = 1 + z.t / z.delay, zx = X(z.x), zy = Y(z.y), zr = z.r * K;
      c.fillStyle = z.k === 'shadow' ? 'rgba(0,0,0,.28)' : 'rgba(255,70,60,.16)'; c.beginPath(); c.arc(zx, zy, zr, 0, Math.PI * 2); c.fill();
      if (z.k !== 'shadow') { c.lineWidth = 1.6 * K; c.strokeStyle = 'rgba(255,90,80,.8)'; c.stroke(); c.fillStyle = 'rgba(255,70,60,.32)'; c.beginPath(); c.arc(zx, zy, zr * p, 0, Math.PI * 2); c.fill(); }
    }
    // 떨어진 구슬 · 동전
    for (const dr of g.drops) { const s = dr.k === 'coin' ? ha.pick.coin : dr.k === 'heart' ? ha.pick.heart : art.shot.xp; c.drawImage(s, X(dr.x) - s.width / 2, Y(dr.y) - s.height / 2 + Math.sin(this.anim * 5 + dr.x) * 1.5 * K); }
    // 천사 · 악마
    if (g.npc && !g.npc.used) { const s = art.npc[g.npc.k][Math.floor(this.anim * 2) % 2]; c.drawImage(s, X(g.npc.x) - s.width / 2, Y(g.npc.y) - s.height / 2 + Math.sin(this.anim * 2.5) * 3 * K); }
    // 그림자 + 캐릭터
    const list = g.en.filter(e => !e.dead); list.push(g.h); list.sort((a, b) => a.y - b.y);
    for (const e of list) { const sh = RpgArt.shadow(K, Math.round(e.r * 1.1)); c.drawImage(sh, X(e.x) - sh.width / 2, Y(e.y + e.r * 0.8) - sh.height / 2); }
    for (const e of list) {
      if (e === g.h) { this.drawHero(c, X, Y); continue; }
      if (e.boss) { this.drawBoss(c, e, X, Y); continue; }
      const m = art.mon[e.k], f = Math.floor((this.anim * 4 + e.id * 0.31) % 2), L = e.face < 0;
      let s = e.elite ? (e.flash > 0 ? (L ? m.efL : m.efR) : (L ? m.eL : m.eR))[f] : e.frz > 0 ? m.frz[f] : (e.flash > 0 ? (L ? m.fL : m.fR) : (L ? m.L : m.R))[f];
      const x = X(e.x), y = Y(e.y - e.r * 0.2);
      if (e.k === 'ghost') c.globalAlpha = 0.85;
      c.drawImage(s, x - s.width / 2, y - s.height / 2); c.globalAlpha = 1;
      if (e.burn > 0) { c.fillStyle = 'rgba(255,140,40,.55)'; c.beginPath(); c.arc(x, y - e.r * K * 0.9, 3 * K, 0, Math.PI * 2); c.fill(); }
      if (e.poison > 0) { c.fillStyle = 'rgba(120,230,80,.7)'; c.beginPath(); c.arc(x + 4 * K, y - e.r * K * 0.9, 2.4 * K, 0, Math.PI * 2); c.fill(); }
      if (e.hp < e.maxHp) this.bar(c, x, y - s.height / 2 - 3 * K, Math.max(22, e.r * 2) * K, e.hp / e.maxHp, e.elite ? '#ffcf4d' : '#ff5a6e');
    }
    // 수호 구체
    for (const [x, y] of g.orbs) { const s = art.shot.orb; c.drawImage(s, X(x) - s.width / 2, Y(y) - s.height / 2); }
    // 화살
    for (const a of g.ar) { const s = art.shot[a.k] || art.shot.bow; if (a.k === 'staff') c.drawImage(s, X(a.x) - s.width / 2, Y(a.y) - s.height / 2); else this.rot(c, s, X(a.x), Y(a.y), a.k === 'boomer' ? a.t * 18 : Math.atan2(a.vy, a.vx)); }
    // 적 탄
    for (const b of g.eb) { const s = (b.k === 'o' && b.r > 9 ? art.shot.eb.O : art.shot.eb[b.k]) || art.shot.eb.o; if (b.k === 'a') this.rot(c, s, X(b.x), Y(b.y), Math.atan2(b.vy, b.vx)); else c.drawImage(s, X(b.x) - s.width / 2, Y(b.y) - s.height / 2); }
    this.drawFx(c, X, Y, K, g);
    if (this.hurtF > 0) { c.fillStyle = `rgba(255,40,60,${this.hurtF * 0.35})`; c.fillRect(ox, oy, ArchCore.RW * K, ArchCore.RH * K); }
    if (this.fade > 0) { c.fillStyle = `rgba(8,8,16,${this.fade / 0.35})`; c.fillRect(0, 0, W, H); }
    this.drawHud(c, W, H, d, X, Y, K);
  },
  /** 방 밖 벽돌 무늬 (테마 · 배율마다 한 번) */
  bgPat(K) {
    const th = ArchArt.THEMES[this.theme], key = this.theme + ':' + K.toFixed(3);
    if (this._bgKey === key) return this._bg;
    const sh = (hex, k) => { const n = parseInt(hex.slice(1), 16); return `rgb(${((n >> 16) & 255) * k | 0},${((n >> 8) & 255) * k | 0},${(n & 255) * k | 0})`; };
    const bw = Math.max(8, Math.round(48 * K)), bh = Math.max(4, Math.round(24 * K)), cv = document.createElement('canvas');
    cv.width = bw * 2; cv.height = bh * 2;
    const c = cv.getContext('2d'), gp = Math.max(1, Math.round(2 * K));
    c.fillStyle = sh(th.wall, 0.3); c.fillRect(0, 0, cv.width, cv.height);
    for (let r = 0; r < 2; r++) for (let i = -1; i < 3; i++) { c.fillStyle = (i + r + 2) % 2 ? sh(th.wall, 0.62) : sh(th.wall, 0.52); c.fillRect(i * bw + (r ? bw / 2 : 0) + gp / 2, r * bh + gp / 2, bw - gp, bh - gp); }
    this._bgKey = key; this._bg = this.ctx.createPattern(cv, 'repeat');
    return this._bg;
  },
  rot(c, s, x, y, a) { c.save(); c.translate(x, y); c.rotate(a); c.drawImage(s, -s.width / 2, -s.height / 2); c.restore(); },
  bar(c, x, y, w, p, col) { const hh = Math.max(3, w * 0.11); c.fillStyle = 'rgba(10,12,24,.7)'; c.fillRect(x - w / 2 - 1, y - 1, w + 2, hh + 2); c.fillStyle = col; c.fillRect(x - w / 2, y, w * Math.max(0, p), hh); },
  drawHero(c, X, Y) {
    const g = this.g, h = g.h, H = this.hart.hero, K = this.K;
    const f = h.moving ? 1 + Math.floor(this.anim * 9) % 2 : 0, L = h.face < 0;
    const s = h.hurtT > 0 ? (L ? H.hitL : H.hitR)[f] : (L ? H.L : H.R)[f];
    const x = X(h.x), y = Y(h.y) - 5 * K;
    if (h.inv > 0.45 && Math.floor(this.anim * 14) % 2) c.globalAlpha = 0.5;
    c.drawImage(s, x - s.width / 2, y - s.height / 2);
    const ws = this.hart.weapon[g.wpn];
    if (ws) { const a = h.moving ? (L ? Math.PI : 0) : h.aim; c.save(); c.translate(x + (L ? -3 : 3) * K, y + 8 * K); c.rotate(a); if (Math.cos(a) < 0) c.scale(1, -1); c.drawImage(ws, -ws.width / 2, -ws.height / 2); c.restore(); }
    c.globalAlpha = 1;
    this.bar(c, x, y + 21 * K, 28 * K, h.hp / h.maxHp, h.hp / h.maxHp > 0.35 ? '#4fd18a' : '#ff5a6e');
  },
  drawBoss(c, b, X, Y) {
    if (!this.bossSpr || this.bossSpr.id !== b.k) { this.bossSpr = ArchArt.boss(this.K, b.k); this.bossSpr.id = b.k; }
    const B = this.bossSpr, f = Math.floor(this.anim * 3) % 2, L = b.face < 0, s = b.flash > 0 ? (L ? B.fL : B.fR)[f] : (L ? B.L : B.R)[f];
    c.drawImage(s, X(b.x) - s.width / 2, Y(b.y - b.r * 0.3 - (b.z || 0)) - s.height / 2);
  },
  drawFx(c, X, Y, K, g) {
    for (const f of this.fx) {
      const p = f.t / f.life, x = X(f.x), y = Y(f.y);
      if (f.k === 'puff') { for (let i = 0; i < 3; i++) { const a = i * 2.1 + f.x, dd = (f.r * 0.4 + p * f.r) * K; c.beginPath(); c.arc(x + Math.cos(a) * dd, y + Math.sin(a) * dd, f.r * 0.45 * (1 - p) * K + 1, 0, Math.PI * 2); c.fillStyle = `rgba(255,255,255,${0.55 * (1 - p)})`; c.fill(); } }
      else if (f.k === 'spark') { c.beginPath(); c.arc(x, y, (3 + p * 5) * K, 0, Math.PI * 2); c.lineWidth = 1.5 * K; c.strokeStyle = `rgba(255,240,180,${1 - p})`; c.stroke(); }
      else if (f.k === 'boom') { c.beginPath(); c.arc(x, y, f.r * (0.5 + p * 0.6) * K, 0, Math.PI * 2); c.fillStyle = f.fire ? `rgba(255,150,40,${0.45 * (1 - p)})` : `rgba(200,180,150,${0.45 * (1 - p)})`; c.fill(); }
      else if (f.k === 'ring') { c.beginPath(); c.arc(x, y, f.r * (0.5 + p * 0.8) * K, 0, Math.PI * 2); c.lineWidth = 3 * K * (1 - p); c.strokeStyle = f.col; c.globalAlpha = 1 - p; c.stroke(); c.globalAlpha = 1; }
      else if (f.k === 'warp') { c.beginPath(); c.arc(x, y, 26 * K * (1.2 - p * 0.6), 0, Math.PI * 2); c.fillStyle = `rgba(150,80,255,${0.3 * (1 - p)})`; c.fill(); }
      else if (f.k === 'zap') { let s = f.seed; const rnd = () => { s = (s * 9301 + 49297) % 233280; return s / 233280 - 0.5; }; c.beginPath(); c.moveTo(x, y); const x2 = X(f.x2), y2 = Y(f.y2); for (let i = 1; i < 6; i++) { const t = i / 6; c.lineTo(x + (x2 - x) * t + rnd() * 10 * K, y + (y2 - y) * t + rnd() * 10 * K); } c.lineTo(x2, y2); c.lineWidth = 2 * K; c.strokeStyle = `rgba(255,250,200,${1 - p})`; c.stroke(); }
      else if (f.k === 'fly') { const e = Math.min(1, p * p * 1.4), fx = x + (X(g.h.x) - x) * e, fy = y + (Y(g.h.y) - y) * e - Math.sin(p * Math.PI) * 30 * K; const s = f.c === 'coin' ? this.hart.pick.coin : f.c === 'heart' ? this.hart.pick.heart : this.art.shot.xp; c.drawImage(s, fx - s.width / 2, fy - s.height / 2); }
    }
  },
  drawHud(c, W, H, d, X, Y, K) {
    const g = this.g, h = g.h, F = '"Noto Sans KR", system-ui, sans-serif';
    const rx = X(0), rw = ArchCore.RW * K, V = !!this.vh, top = V ? 8 * d : Y(0) - 26 * d, y0 = V ? 34 * d : Y(0);
    if (V) {                                                          // 위 · 아래 띠 + 화면 밖 적 표시
      c.fillStyle = 'rgba(10,12,24,.86)'; c.fillRect(0, 0, W, 34 * d); if (!this.side) c.fillRect(0, H - this.bot * d, W, this.bot * d);
      const yb = H - (this.side ? 10 : this.bot) * d;
      for (const e of g.en) { if (e.dead) continue; const ey = Y(e.y), ex = Math.max(rx + 8 * d, Math.min(rx + rw - 8 * d, X(e.x))); if (ey < y0 - 4 * d) this.edge(c, ex, y0 + 8 * d, -1, d, e.boss); else if (ey > yb + 4 * d) this.edge(c, ex, yb - 8 * d, 1, d, e.boss); }
    }
    // 경험치 · 방
    c.fillStyle = 'rgba(8,10,22,.7)'; c.fillRect(rx, top, rw, 7 * d);
    c.fillStyle = '#7fe3ff'; c.fillRect(rx, top, rw * Math.min(1, h.xp / h.next), 7 * d);
    c.font = `900 ${12 * d}px ${F}`; c.textBaseline = 'top'; c.textAlign = 'left';
    this.txt(c, `Lv ${h.lv}`, rx + 2 * d, top + 9 * d, '#fff');
    c.textAlign = 'center'; this.txt(c, g.kind === 'boss' ? '보스 방' : g.kind === 'angel' ? (g.npc && g.npc.k === 'devil' ? '악마의 방' : '천사의 방') : g.kind === 'elite' ? `방 ${g.room} · 정예` : `방 ${g.room} / 10`, rx + rw / 2, top + 9 * d, '#ffe7a6');
    c.textAlign = 'right'; this.txt(c, `동전 ${g.coins}`, rx + rw - 2 * d, top + 9 * d, '#ffd34d');
    if (g.boss) { const b = g.boss, bw = rw * 0.8, by = y0 + 8 * d; c.fillStyle = 'rgba(8,10,22,.75)'; c.fillRect(rx + rw * 0.1 - 2, by - 2, bw + 4, 10 * d); c.fillStyle = '#ff4d5e'; c.fillRect(rx + rw * 0.1, by, bw * Math.max(0, b.hp / b.maxHp), 7 * d); c.textAlign = 'center'; c.font = `800 ${11 * d}px ${F}`; this.txt(c, ArchCore.BOSS_N[b.k], rx + rw / 2, by + 10 * d, '#ffd0d6'); }
    // 어빌리티 목록
    const abs = Object.entries(g.ab);
    const sz = 22 * d;
    if (this.side) {
      let x = rx + rw + 18 * d, y = y0 + 4 * d;
      c.textAlign = 'left'; c.font = `800 ${12 * d}px ${F}`; this.txt(c, '어빌리티', x, y, '#cfd5f5'); y += 18 * d;
      for (const [k, n] of abs) { if (y > H - sz) break; this.icon(c, 'ar_' + k, x, y, sz); c.font = `700 ${11.5 * d}px ${F}`; this.txt(c, ArchCore.AB[k].n + (n > 1 ? ` ×${n}` : ''), x + sz + 6 * d, y + 5 * d, '#eef0ff'); y += sz + 5 * d; }
    } else {
      let x = rx, y = V ? H - (this.bot - 8) * d : Y(ArchCore.RH) + 8 * d;
      for (const [k, n] of abs) { if (x + sz > rx + rw) break; this.icon(c, 'ar_' + k, x, y, sz); if (n > 1) { c.textAlign = 'right'; c.font = `900 ${10 * d}px ${F}`; this.txt(c, n, x + sz, y + sz - 10 * d, '#ffcf4d'); } x += sz + 4 * d; }
    }
    if (this.toasts.length) { const t = this.toasts[0], a = Math.min(1, t.t * 4, (t.life - t.t) * 3); c.globalAlpha = a; c.textAlign = 'center'; c.font = `900 ${15 * d}px ${F}`; this.txt(c, t.text, rx + rw / 2, y0 + (g.boss ? 34 : 14) * d, '#fff'); c.globalAlpha = 1; }
    const j = this.joy;
    if (j && j.on) { c.beginPath(); c.arc(j.ox * d, j.oy * d, 46 * d, 0, Math.PI * 2); c.fillStyle = 'rgba(255,255,255,.12)'; c.fill(); c.lineWidth = 2 * d; c.strokeStyle = 'rgba(255,255,255,.35)'; c.stroke(); c.beginPath(); c.arc((j.ox + j.vx * 40) * d, (j.oy + j.vy * 40) * d, 20 * d, 0, Math.PI * 2); c.fillStyle = 'rgba(255,255,255,.45)'; c.fill(); }
  },
  /** 화면 밖 적: 가장자리에 작은 삼각형 (dir -1 = 위 · 1 = 아래) */
  edge(c, x, y, dir, d, boss) {
    const s = (boss ? 9 : 6) * d; c.beginPath(); c.moveTo(x, y + dir * s); c.lineTo(x - s, y - dir * s * 0.4); c.lineTo(x + s, y - dir * s * 0.4); c.closePath();
    c.fillStyle = boss ? 'rgba(255,90,100,.95)' : 'rgba(255,120,120,.8)'; c.fill();
  },
  txt(c, s, x, y, col) { c.lineWidth = 3.2 * this.dpr; c.strokeStyle = 'rgba(8,10,22,.75)'; c.strokeText(s, x, y); c.fillStyle = col; c.fillText(s, x, y); },
  icons: {},
  icon(c, id, x, y, sz) { let im = this.icons[id]; if (!im) { im = this.icons[id] = new Image(); im.src = RpgArt.url('extra', id, 40); } c.fillStyle = 'rgba(10,12,28,.62)'; c.fillRect(x, y, sz, sz); if (im.complete && im.naturalWidth) c.drawImage(im, x + 1, y + 1, sz - 2, sz - 2); },
  /* ═════════ 창 ═════════ */
  modal(html) {
    const m = $('#archer-modal');
    if (!html) { m.classList.add('hidden'); m.innerHTML = ''; this.modalOn = false; return; }
    m.innerHTML = html; m.classList.remove('hidden'); this.modalOn = true;
    if (this.joy) this.joy.on = false;
  },
  showPick() {
    const g = this.g, kind = g.pickKind;
    const title = { lvl: '레벨 업!', start: '시작 어빌리티', angel: '천사의 선물', devil: '악마의 거래' }[kind] || '고르기';
    const sub = { lvl: '어빌리티 하나를 골라요', start: '희귀 이상 무기 덕분에 하나 들고 시작해요', angel: '체력을 회복하거나 어빌리티를 받아요', devil: '최대 체력 20%를 주고 강한 어빌리티를 받을까요?' }[kind] || '';
    const cards = g.choices.map((ch, i) => {
      const dd = ArchCore.describe(g, ch), id = ch.t === 'ab' ? 'ar_' + ch.id : ch.t === 'no' ? 'ar_dodge' : 'ar_heal';
      const pips = ch.t === 'ab' && dd.max > 1 && dd.max < 90 ? `<span class="rg-stars">${Array.from({ length: dd.max }, (_, j) => `<i class="${j < dd.lv ? 'on' : ''}"></i>`).join('')}</span>` : '';
      return `<button class="rg-card ${dd.rare ? 'evo' : ''} ${dd.isNew ? 'new' : ''}" data-act="arPick" data-i="${i}"><span class="rg-ic">${RpgArt.img('extra', id, 44)}</span><span><span class="rg-lv">${dd.isNew && ch.t === 'ab' ? 'NEW' : ''}</span><b>${esc(dd.n)}${pips}</b><small>${esc(dd.d)}</small></span></button>`;
    }).join('');
    this.modal(`<div class="rg-box"><h3>${title}</h3><p>${sub}${TOUCH ? '' : ' (1 · 2 · 3 키)'}</p><div class="rg-cards">${cards}</div></div>`);
  },
  pick(i) { if (!this.g || this.g.phase !== 'pick') return; ArchCore.choose(this.g, i); this.modal(null); if (this.g.phase === 'pick') this.showPick(); },
  showDead() {
    const s = Meta.cur('archer'), can = !this.g.revived && s && s.gem >= MetaCore.REVIVE_GEM;
    this.modal(`<div class="rg-box rg-end"><h3>쓰러졌어요</h3><p>방 ${this.g.roomsDone}개를 깼어요 · 처치 ${RpgHome.fmt(this.g.kills)}</p>
      <div class="rg-btns">${this.g.revived ? '' : `<button class="btn info" data-act="arRevive" ${can ? '' : 'disabled'}>부활 ${RpgArt.img('cur', 'gem', 18)}${MetaCore.REVIVE_GEM}</button>`}<button class="btn ghost" data-act="arGiveUp">결과 보기</button></div>
      ${!this.g.revived && !can ? `<p class="rh-help">보석이 ${MetaCore.REVIVE_GEM}개 있으면 한 번 되살아날 수 있어요 (지금 ${RpgHome.fmt(s ? s.gem : 0)}개)</p>` : ''}</div>`);
  },
  async revive() { const r = await Meta.act('archer', 'revive', {}); if (!r.ok) { toast(Meta.why(r)); return; } ArchCore.revive(this.g); this.modal(null); this.say('다시 일어났어요!', 1.6); },
  async finish(quit) {
    if (this.done) return;
    this.done = true;
    const g = this.g, res = ArchCore.result(g, quit);
    this.modal(`<div class="rg-box rg-end"><h3>${res.clr ? '스테이지 클리어!' : '판 끝'}</h3><p>보상을 받는 중…</p></div>`);
    let r;
    try { r = await Meta.end('archer', this.run.id, res); } catch { r = { ok: false, why: 'timeout' }; }
    if (this.over) return;
    const rw = r.ok ? r.rw : null, st = this.run.stage, next = rw && rw.clr && st < MetaCore.STAGES;
    const items = rw && rw.items && rw.items.length ? `<div class="rg-items">${rw.items.map(it => `<span class="rh-it r${it.r}">${RpgArt.img('item', it.id, 40)}<b>${MetaCore.RAR[it.r].n}</b></span>`).join('')}</div>` : '';
    const gain = r.gain && r.gain.ok && r.gain.xp ? `<p class="rg-xp">계정 경험치 +${r.gain.xp}${r.gain.best ? ' · 기록 갱신!' : ''}</p>` : '';
    this.modal(`<div class="rg-box rg-end ${res.clr ? 'win' : ''}"><h3>${res.clr ? '스테이지 클리어!' : quit ? '그만뒀어요' : '아쉬워요!'}</h3>
      <p>스테이지 ${st} · ${esc(ArchCore.STAGES[st - 1].n)}${rw && rw.first ? ' · 첫 클리어!' : ''}</p>
      ${rw ? `<div class="rg-rw"><span>${RpgArt.img('cur', 'gold', 20)}+${RpgHome.fmt(rw.gold)}</span>${rw.gem ? `<span>${RpgArt.img('cur', 'gem', 20)}+${rw.gem}</span>` : ''}</div>${items}` : `<p>${esc(Meta.why(r))}</p>`}
      <div class="rg-row"><div><small>깬 방</small><b>${res.room} / 10</b></div><div><small>처치</small><b>${RpgHome.fmt(res.k)}</b></div><div><small>레벨</small><b>${res.lv}</b></div></div>
      ${gain}
      <div class="rg-btns"><button class="btn ghost" data-act="arHome">홈으로</button>${next ? '<button class="btn good" data-act="arNext">다음 스테이지</button>' : '<button class="btn good" data-act="arAgain">다시 도전</button>'}</div></div>`);
  },
  backHome(tab) { this.mode = 'home'; this.g = null; this.done = false; this.ended = false; this.modal(null); $('#archer-play').classList.add('hidden'); document.body.classList.remove('tarea'); this.home.open(tab); },
  leave() {
    if (this.mode !== 'play' || !this.g || this.done) return false;
    this.modal(`<div class="rg-box rg-end"><h3>그만할까요?</h3><p>지금까지 주운 동전만큼 골드를 받아요. 스테이지는 깨지 못한 걸로 쳐요.</p>
      <div class="rg-btns"><button class="btn good" data-act="arResume">계속하기</button><button class="btn ghost" data-act="arQuit">그만하기</button></div></div>`);
    return true;
  },
};
TouchArea.add('archer', {
  mouse: true,
  down(e) { if (Arch.mode !== 'play' || Arch.modalOn) return; const r = Arch.cv.getBoundingClientRect(); Arch.joy = { on: true, ox: e.clientX - r.left, oy: e.clientY - r.top, vx: 0, vy: 0 }; },
  move(e) {
    const j = Arch.joy; if (!j || !j.on) return;
    const r = Arch.cv.getBoundingClientRect(), dx = e.clientX - r.left - j.ox, dy = e.clientY - r.top - j.oy, d = Math.hypot(dx, dy), R = 40;
    if (d > R * 1.6) { j.ox += (dx / d) * (d - R * 1.6); j.oy += (dy / d) * (d - R * 1.6); }
    const k = Math.min(1, d / R); j.vx = d > 6 ? (dx / d) * k : 0; j.vy = d > 6 ? (dy / d) * k : 0;
  },
  up() { if (Arch.joy) Arch.joy.on = false; },
  cancel() { if (Arch.joy) Arch.joy.on = false; },
});
Object.assign(ACT, {
  arPick: el => Arch.pick(+el.dataset.i),
  arRevive: () => Arch.revive(),
  arGiveUp: () => Arch.finish(false),
  arHome: () => Arch.backHome(),
  arAgain: () => { const s = Arch.run ? Arch.run.stage : 1; Arch.backHome(); Arch.begin(s); },
  arNext: () => { const s = Arch.run ? Arch.run.stage + 1 : 1; Arch.backHome(); Arch.begin(s); },
  arResume: () => Arch.modal(null),
  arQuit: () => Arch.finish(true),
});
window.addEventListener('resize', () => { if (S.screen === 'archer' && !Arch.over) { requestAnimationFrame(() => { RpgScreen.fit('archer'); Arch.resize(false); }); setTimeout(() => { RpgScreen.fit('archer'); Arch.resize(false); if (Arch.mode === 'home') Arch.home.render(); }, 250); } });
register('archer', {
  solo: () => Arch.start(),
  stop: () => {
    if (Arch.mode === 'play' && Arch.g && !Arch.done && Arch.run) Meta.quit('archer', Arch.run.id, ArchCore.result(Arch.g, true));
    Arch.over = true; Arch.mode = 'home'; Arch.joy = null; Arch.home.close();
    document.body.classList.remove('tarea');
  },
  leave: () => Arch.leave(),
  key: e => { if (Arch.mode === 'play' && Arch.g && Arch.g.phase === 'pick' && /^Digit[1-4]$/.test(e.code)) Arch.pick(+e.code.slice(5) - 1); },
});
