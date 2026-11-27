/* =====================================================================
 *  🧟 생존 특공대 (v15.0 · 탕탕특공대 방식) — 홈(js/rpg-home.js) · 판 화면 · 조작 · 효과
 *  규칙: js/shared/surv-core.js · 그림: js/rpg-art.js + js/surv-art.js · 저장: js/meta.js (로그인 = 계정)
 *  · 조작: 화면 어디든 누른 채 끌면 그쪽으로 (손가락 아래에 조이스틱) · PC: W A S D / 방향키 · 마우스 끌기
 *  · 무기는 저절로 · 레벨업하면 3개 중 하나 (1 · 2 · 3 키) · 쓰러지면 보석 30개로 한 번 부활
 *  · 가볍게: 그림은 화면 크기에 맞춰 한 번 그려 두고 붙이기만 · 효과 개수에 상한 · 화소 밀도 2배까지
 * ===================================================================== */
makeScreen('surv', {
  title: '생존 특공대',
  status: '',
  stats: [['a', '골드'], ['b', '보석']],
  body: `<div class="rpg-wrap" id="surv-wrap"><div class="rh" id="surv-home"></div>
    <div class="rpg-play hidden" id="surv-play"><canvas class="rpg-cv" id="surv-cv" aria-label="생존 특공대 판"></canvas><div class="rg-modal hidden" id="surv-modal"></div></div></div>`,
});
$('#scr-surv').dataset.fitSelf = '1';
{ const head = $('#scr-surv .game-head'), at = head && head.querySelector('[data-act=leaveGame]');   // 순위 버튼 (board.js 가 먼저 읽혀서 여기서 붙여요)
  if (at && !head.querySelector('.gh-rank')) at.insertAdjacentHTML('beforebegin', `<button class="btn ghost gh-rank" data-act="board" data-game="surv" title="순위표">${icon('trophy')}<span class="gh-mt">순위</span></button>`); }

/** 세 게임이 같이 쓰는 도구: 판 크기 맞추기 · 「나가기」 가로채기 */
const RpgScreen = {
  /** 남는 높이에 판(홈)을 딱 맞춰요 */
  fit(id) {
    const sec = document.getElementById('scr-' + id), wrap = document.getElementById(id + '-wrap');
    if (!sec || !wrap || !sec.classList.contains('active')) return false;
    const z = +(sec.dataset.z || 1) || 1;
    const room = typeof Fit !== 'undefined' && Fit.room ? Fit.room(sec) : innerHeight - sec.getBoundingClientRect().top;
    const H = Math.floor(room - (wrap.getBoundingClientRect().top - sec.getBoundingClientRect().top) / z - 4);
    const v = Math.max(300, H) + 'px';
    if (wrap.style.getPropertyValue('--rpg-h') !== v) wrap.style.setProperty('--rpg-h', v);
    wrap.classList.toggle('wide', wrap.clientWidth >= 720);
    wrap.classList.toggle('short', Math.max(300, H) < 420);         // 낮은 화면 (휴대폰 가로): 홈을 더 촘촘하게
    return true;
  },
};
if (!ACT._rpgLeave) {                                  // 판 도중 「나가기」: 바로 나가지 않고 물어봐요 (게임의 leave() 가 true 면 가로챈 것)
  const base = ACT.leaveGame;
  ACT._rpgLeave = true;
  ACT.leaveGame = el => { const g = Games[S.screen]; if (g && g.leave && g.leave()) return; base(el); };
}

const SURV_STAGE_C = [['#5fae55', '#2c6b3a'], ['#6b7488', '#2c3140'], ['#d98a3a', '#6e3a1e'], ['#e0b66a', '#9a6a32'], ['#a8d4f2', '#4a7fb0'], ['#5a8a4a', '#2f3a52'], ['#d0602a', '#3a1a14'], ['#8fa8c0', '#2c3a50'], ['#9a7ad8', '#2a1f44'], ['#c0455e', '#2a1218']];
const svFmt = n => Math.round(n || 0).toLocaleString('ko-KR');
const svTime = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

const Surv = {
  mode: 'home', g: null, over: true,
  home: RpgHome.create({
    game: 'surv', root: $('#surv-home'), heroArt: 'surv',
    stages: SurvCore.STAGES.map((st, i) => ({ n: st.n, boss: SurvCore.BOSS_N[st.boss] + (i >= 5 ? ' (강화)' : ''), c1: SURV_STAGE_C[i][0], c2: SURV_STAGE_C[i][1], rec: MetaCore.REC_POWER.surv[i] })),
    stageArt: (i, c, w, h) => SurvArt.banner(i, c, w, h),
    onStart: s => Surv.begin(s),
  }),
  start() {
    stopLocal();
    S.solo = 'surv';
    show('surv');
    document.body.classList.remove('tarea');            // 홈에서는 가방 목록을 끌어서 넘길 수 있게 (판에서만 화면 끌기 = 조작)
    this.over = false;
    this.mode = 'home';
    this.cv = $('#surv-cv'); this.ctx = this.cv.getContext('2d');
    $('#surv-play').classList.add('hidden');
    RpgScreen.fit('surv');
    this.home.open();
    setTimeout(() => { if (!this.over) RpgScreen.fit('surv'); }, 260);
    gameLoop(dt => this.frame(dt));
  },
  /* ── 판 시작 ── */
  async begin(stage) {
    if (this.busy) return;
    this.busy = true;
    const r = await Meta.start('surv', stage).finally(() => { this.busy = false; });
    if (!r.ok) { toast(Meta.why(r)); return; }
    this.run = { id: r.id, stage, stats: r.stats };
    this.home.close();
    $('#surv-play').classList.remove('hidden');
    document.body.classList.add('tarea');
    this.mode = 'play';
    RpgScreen.fit('surv');
    this.resize(true);
    this.g = SurvCore.create((Math.random() * 4294967296) >>> 0, { stage, stats: r.stats, view: this.view() });
    Object.assign(this, { acc: 0, fx: [], toasts: [], joy: null, anim: 0, shake: 0, hurtF: 0, ended: false, statT: 0, sent: false, bossSpr: null, banner: null, white: 0 });
    this.theme = stage - 1;
    this.art = SurvArt.build(this.K, this.theme); this.hart = RpgArt.build(this.K, 'surv');
    this.hud(true);
    setStatus('surv', TOUCH ? '끌어서 움직여요 · 공격은 저절로!' : 'W A S D · 방향키 · 마우스 끌기 · 공격은 저절로!');
    this.say(`스테이지 ${stage} · ${SurvCore.STAGES[stage - 1].n}`, 2.4);
    this.modal(null);
  },
  view() { return { w: this.cssW / this.scale, h: this.cssH / this.scale }; },
  /** 캔버스 크기 · 그림 배율 (한 단위 = K 화소) */
  resize(force) {
    const cv = this.cv; if (!cv) return;
    const r = cv.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1);
    if (r.width < 10 || r.height < 10) return;
    const w = Math.round(r.width * dpr), h = Math.round(r.height * dpr);
    if (!force && w === cv.width && h === cv.height) return;
    cv.width = w; cv.height = h; this.cssW = r.width; this.cssH = r.height; this.dpr = dpr;
    const mn = Math.min(r.width, r.height), mx = Math.max(r.width, r.height);
    this.scale = Math.max(mn / 360, mx / 740);                       // 휴대폰 세로 ≈ 가로 360 단위가 보여요 (가로 화면도 보이는 넓이가 비슷하게)
    const K = this.scale * dpr;
    if (!this.K || Math.abs(K / this.K - 1) > 0.08 || force) {
      this.K = K;
      if (this.g) { this.art = SurvArt.build(K, this.theme); this.hart = RpgArt.build(K, 'surv'); this.bossSpr = null; }
    }
    if (this.g) this.g.view = this.view();
  },
  /* ── 매 프레임 ── */
  frame(dt) {
    if (this.over) return;
    this.fitT = (this.fitT || 0) + dt;
    if (this.fitT > 0.5) { this.fitT = 0; if (RpgScreen.fit('surv') && this.mode === 'play') this.resize(false); }
    if (this.mode !== 'play' || !this.g) return;
    const g = this.g;
    this.anim += dt;
    if (!this.modalOn) {
      this.acc = Math.min(this.acc + dt, SurvCore.STEP * 5);
      while (this.acc >= SurvCore.STEP) {
        this.acc -= SurvCore.STEP;
        SurvCore.step(g, this.input());
        this.events();
        if (g.phase === 'pick' || g.phase === 'dead' || g.phase === 'won') break;
      }
      if (g.phase === 'pick' && !this.modalOn) this.showPick();
      else if (g.phase === 'dead' && !this.modalOn) this.showDead();
      else if (g.phase === 'won' && !this.ended) this.finish(false);
    }
    this.tickFx(dt);
    this.draw();
    this.statT -= dt;
    if (this.statT <= 0) { this.statT = 0.25; this.hud(); }
  },
  /** 조작: 키보드가 있으면 키보드, 아니면 조이스틱 */
  input() {
    let mx = (held('KeyD', 'ArrowRight') ? 1 : 0) - (held('KeyA', 'ArrowLeft') ? 1 : 0), my = (held('KeyS', 'ArrowDown') ? 1 : 0) - (held('KeyW', 'ArrowUp') ? 1 : 0);
    if (!mx && !my && this.joy && this.joy.on) { mx = this.joy.vx; my = this.joy.vy; }
    return { mx, my };
  },
  hud(force) {
    const g = this.g; if (!g) return;
    if (force) { const la = $('#surv-a-label'), lb = $('#surv-b-label'); if (la) la.textContent = '시간'; if (lb) lb.textContent = '처치'; }
    setStat('surv', 'a', g.boss || g.phase === 'clear' || g.phase === 'won' ? '보스' : svTime(Math.max(0, g.dur - g.t)));
    setStat('surv', 'b', svFmt(g.kills));
  },
  /* ── 일어난 일 → 효과 · 소리 ── */
  events() {
    const g = this.g, fx = this.fx, A = typeof RpgAudio !== 'undefined' ? RpgAudio : null;
    for (const e of g.ev) {
      const [k, a, b, c, d, f] = e;
      switch (k) {
        case 'kill': if (fx.length < 90) fx.push({ k: 'puff', x: a, y: b, r: c, t: 0, life: 0.32 }); if (d) { this.shake = Math.max(this.shake, d === 2 ? 10 : 4); } if (A) A.kill(); break;
        case 'poof': if (fx.length < 90) fx.push({ k: 'puff', x: a, y: b, r: c, t: 0, life: 0.4, col: 'rgba(180,140,255,' }); break;
        case 'boom': if (fx.length < 90) fx.push({ k: 'boom', x: a, y: b, r: c, t: 0, life: 0.32, foe: d === 1, fire: d === 2 }); if (A && d !== 2) A.boom(c > 60); break;
        case 'bigboom': this.white = 0.35; fx.push({ k: 'boom', x: a, y: b, r: 340, t: 0, life: 0.5 }); this.shake = 8; if (A) A.boom(true); break;
        case 'slash': if (fx.length < 90) fx.push({ k: 'slash', x: a, y: b, a: c, r: d, half: f, t: 0, life: 0.18 }); break;
        case 'zap': if (fx.length < 90) fx.push({ k: 'zap', x: a, y: b, x2: c, y2: d, t: 0, life: 0.16, seed: Math.random() * 1000 }); if (A) A.zap(); break;
        case 'hurt': this.hurtF = 0.3; if (A) A.hurt(); break;
        case 'heal': fx.push({ k: 'ring', x: a, y: b, r: 30, t: 0, life: 0.5, col: '#4fd18a' }); if (A) A.heal(); break;
        case 'lvl': fx.push({ k: 'ring', x: g.h.x, y: g.h.y, r: 46, t: 0, life: 0.55, col: '#7fe3ff' }); if (A) A.level(); break;
        case 'evo': if (A) A.evo(); fx.push({ k: 'ring', x: g.h.x, y: g.h.y, r: 70, t: 0, life: 0.7, col: '#ffcf4d' }); break;
        case 'coin': if (A) A.coin(); break;
        case 'xp': if (A) A.xp(); break;
        case 'pick': if (A) A.pick(); break;
        case 'shot': if (A && Math.random() < 0.6) A.shot(['blaster', 'shotgun', 'saber', 'thump', 'zap', 'thump'][a]); break;
        case 'warn': this.say(['', '한쪽에서 떼가 몰려와요!', '둘러싸였어요!', '정예 괴물 등장!'][a], 2); if (A) A.warn(); break;
        case 'boss': this.banner = { t: 0, n: SurvCore.BOSS_N[g.boss.k] }; this.bossSpr = null; if (A) A.warn(); break;
        case 'tele': fx.push({ k: 'tele', x: a, y: b, a: c, r: d, cone: !!f, t: 0, life: f ? 0.62 : 0.86 }); break;
        case 'swing': fx.push({ k: 'slash', x: a, y: b, a: c, r: d, half: 1.05, t: 0, life: 0.22, foe: true }); this.shake = 5; break;
        case 'warp': fx.push({ k: 'warp', x: a, y: b, t: 0, life: 0.66 }); break;
        case 'stomp': fx.push({ k: 'ring', x: a, y: b, r: 90, t: 0, life: 0.4, col: '#ff8a5a' }); this.shake = 6; break;
        case 'clear': this.say('보스를 쓰러뜨렸어요!', 2.2); if (A) A.win(); break;
        case 'dead': if (A) A.lose(); break;
      }
    }
  },
  say(text, t = 2) { this.toasts = [{ text, t: 0, life: t }]; },
  tickFx(dt) {
    for (const f of this.fx) f.t += dt;
    if (this.fx.length) this.fx = this.fx.filter(f => f.t < f.life);
    for (const t of this.toasts) t.t += dt;
    this.toasts = this.toasts.filter(t => t.t < t.life);
    if (this.banner) { this.banner.t += dt; if (this.banner.t > 2.6) this.banner = null; }
    this.shake = Math.max(0, this.shake - dt * 30); this.hurtF = Math.max(0, this.hurtF - dt); this.white = Math.max(0, this.white - dt);
  },
  /* ═════════ 그리기 ═════════ */
  draw() {
    const c = this.ctx, g = this.g, K = this.K, W = this.cv.width, H = this.cv.height, h = g.h, art = this.art, ha = this.hart;
    let cx = h.x, cy = h.y;
    if (this.shake > 0.3) { cx += (Math.random() - 0.5) * this.shake * 0.4; cy += (Math.random() - 0.5) * this.shake * 0.4; }
    const X = x => (x - cx) * K + W / 2, Y = y => (y - cy) * K + H / 2;
    const vis = (x, y, r) => Math.abs(x - cx) * K < W / 2 + r * K + 40 && Math.abs(y - cy) * K < H / 2 + r * K + 40;
    c.setTransform(1, 0, 0, 1, 0, 0);
    // 바닥
    const gr = art.ground, T = gr.width;                        // 그린 크기 그대로 이어 붙여요 (늘리면 이음매가 보여요)
    const ox = ((-(cx * K - W / 2)) % T + T) % T - T, oy = ((-(cy * K - H / 2)) % T + T) % T - T;
    for (let x = ox; x < W; x += T) for (let y = oy; y < H; y += T) c.drawImage(gr, Math.round(x), Math.round(y));
    // 보스 울타리
    if (g.arena) {
      const A = g.arena;
      c.beginPath(); c.arc(X(A.x), Y(A.y), A.r * K, 0, Math.PI * 2);
      c.lineWidth = 7 * K; c.strokeStyle = 'rgba(255,80,90,.22)'; c.stroke();
      c.lineWidth = 2.4 * K; c.setLineDash([10 * K, 8 * K]); c.lineDashOffset = -this.anim * 30 * K; c.strokeStyle = 'rgba(255,120,120,.85)'; c.stroke(); c.setLineDash([]);
      c.fillStyle = 'rgba(10,8,20,.35)'; c.beginPath(); c.rect(0, 0, W, H); c.arc(X(A.x), Y(A.y), A.r * K, 0, Math.PI * 2, true); c.fill();
    }
    // 바닥 효과 (불바다 · 독 · 예고)
    for (const z of g.zn) {
      if (!vis(z.x, z.y, z.r)) continue;
      const zx = X(z.x), zy = Y(z.y), zr = z.r * K;
      if (!z.foe) {
        const a = Math.min(1, z.t * 4, (z.life - z.t) * 2);
        const gd = c.createRadialGradient(zx, zy, zr * 0.1, zx, zy, zr); gd.addColorStop(0, `rgba(255,230,120,${0.7 * a})`); gd.addColorStop(0.5, `rgba(255,120,30,${0.5 * a})`); gd.addColorStop(1, 'rgba(255,60,20,0)');
        c.fillStyle = gd; c.beginPath(); c.arc(zx, zy, zr, 0, Math.PI * 2); c.fill();
      } else if (z.kind === 'poison') {
        const a = z.t < 0 ? 0.25 + 0.15 * Math.sin(this.anim * 12) : Math.min(1, (z.life - z.t) * 2);
        c.fillStyle = `rgba(150,80,220,${0.35 * a + (z.t < 0 ? 0 : 0.15)})`; c.beginPath(); c.arc(zx, zy, zr, 0, Math.PI * 2); c.fill();
        c.lineWidth = 2 * K; c.strokeStyle = `rgba(200,140,255,${0.7 * a})`; c.stroke();
      } else if (z.t < 0) {                                   // 예고: 빨간 원이 안쪽부터 차올라요
        const p = 1 + z.t / z.delay;
        c.fillStyle = 'rgba(255,70,60,.16)'; c.beginPath(); c.arc(zx, zy, zr, 0, Math.PI * 2); c.fill();
        c.lineWidth = 1.6 * K; c.strokeStyle = 'rgba(255,90,80,.8)'; c.stroke();
        c.fillStyle = 'rgba(255,70,60,.35)'; c.beginPath(); c.arc(zx, zy, zr * p, 0, Math.PI * 2); c.fill();
      }
    }
    // 보석 · 아이템
    const P = ha.pick;
    for (const m of g.gm) { if (!vis(m.x, m.y, 8)) continue; const s = m.tier === 2 ? P.xp2 : m.tier === 1 ? P.xp1 : P.xp0; c.drawImage(s, X(m.x) - s.width / 2, Y(m.y) - s.height / 2); }
    for (const it of g.it) {
      if (!vis(it.x, it.y, 12)) continue;
      const s = P[it.k] || P.coin, bob = Math.sin(this.anim * 5 + it.x) * 2 * K;
      c.drawImage(s, X(it.x) - s.width / 2, Y(it.y) - s.height / 2 + bob);
    }
    // 그림자 + 적 + 주인공 (아래쪽이 앞으로)
    const list = g.en.filter(e => !e.dead && vis(e.x, e.y, e.r * 2));
    list.push(h);
    list.sort((a, b) => a.y - b.y);
    for (const e of list) { const sh = RpgArt.shadow(K, Math.round(e.r * 1.1)); c.drawImage(sh, X(e.x) - sh.width / 2, Y(e.y + e.r * 0.85) - sh.height / 2); }
    for (const e of list) {
      if (e === h) { this.drawHero(c, X, Y); continue; }
      if (e.boss) { this.drawBoss(c, e, X, Y); continue; }
      const m = art.mon[e.k], f = Math.floor((this.anim * (e.spd > 60 ? 8 : 5) + e.id * 0.37) % 2), L = e.face < 0;
      let s;
      if (e.elite) s = e.flash > 0 ? (L ? m.efL : m.efR)[f] : (L ? m.eL : m.eR)[f];
      else s = e.flash > 0 ? (L ? m.fL : m.fR)[f] : (L ? m.L : m.R)[f];
      const x = X(e.x), y = Y(e.y - e.r * 0.25);
      if (e.elite) { c.beginPath(); c.ellipse(x, Y(e.y + e.r * 0.8), e.r * 1.3 * K, e.r * 0.55 * K, 0, 0, Math.PI * 2); c.lineWidth = 2.2 * K; c.strokeStyle = `rgba(255,207,77,${0.55 + 0.3 * Math.sin(this.anim * 6)})`; c.stroke(); }
      if (e.fuse) { c.globalAlpha = 0.5 + 0.5 * Math.sin(this.anim * 40); }
      c.drawImage(s, x - s.width / 2, y - s.height / 2);
      c.globalAlpha = 1;
      if (e.elite) this.bar(c, x, y - s.height / 2 - 4 * K, 30 * K, e.hp / e.maxHp, '#ffcf4d');
    }
    // 무기 (드론 · 톱날) · 내 탄
    const SH = art.shot;
    for (const w of g.w) {
      if (w.id === 'drone' && w.pos) { const s = w.evo ? SH.droneE : SH.drone; for (const [x, y] of w.pos) c.drawImage(s, X(x) - s.width / 2, Y(y) - s.height / 2); }
      if (w.id === 'saw' && w.saws) for (const sw of w.saws) { const sc = (w.r || 13) / 14.5; this.rot(c, SH.saw, X(sw.x), Y(sw.y), sw.a, sc); }
    }
    for (const s of g.sh) {
      if (!vis(s.x, s.y, 20)) continue;
      const x = X(s.x), y = Y(s.y);
      if (s.k === 'bolt' || s.k === 'rocket' || s.k === 'wave') { this.rot(c, SH[s.k], x, y, Math.atan2(s.vy, s.vx)); if (s.k === 'rocket') { const a = Math.atan2(s.vy, s.vx); this.rot(c, SH.flame, x - Math.cos(a) * 9 * K, y - Math.sin(a) * 9 * K, a); } }
      else if (s.k === 'nade' || s.k === 'flask') { const z = (s.z || 0) * K, sp = SH[s.k]; const sh = RpgArt.shadow(K, 5); c.drawImage(sh, x - sh.width / 2, y - sh.height / 2); this.rot(c, sp, x, y - z, s.ft * 10); }
      else { const sp = SH[s.k] || SH.pellet; c.drawImage(sp, x - sp.width / 2, y - sp.height / 2); }
    }
    // 적 탄
    for (const b of g.eb) { if (!vis(b.x, b.y, 14)) continue; const s = SH.eb[b.k] || SH.eb.o; if (b.k === 'S') this.rot(c, s, X(b.x), Y(b.y), Math.atan2(b.vy, b.vx) + Math.PI / 2); else c.drawImage(s, X(b.x) - s.width / 2, Y(b.y) - s.height / 2); }
    // 효과
    this.drawFx(c, X, Y, K);
    // 화면 효과 · 글
    if (this.hurtF > 0) { const gd = c.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.35, W / 2, H / 2, Math.max(W, H) * 0.7); gd.addColorStop(0, 'rgba(255,0,0,0)'); gd.addColorStop(1, `rgba(255,40,60,${this.hurtF * 0.9})`); c.fillStyle = gd; c.fillRect(0, 0, W, H); }
    if (this.white > 0) { c.fillStyle = `rgba(255,255,255,${this.white * 0.6})`; c.fillRect(0, 0, W, H); }
    this.drawHud(c, W, H);
  },
  rot(c, s, x, y, a, sc = 1) { c.save(); c.translate(x, y); c.rotate(a); if (sc !== 1) c.scale(sc, sc); c.drawImage(s, -s.width / 2, -s.height / 2); c.restore(); },
  bar(c, x, y, w, p, col) { const hh = Math.max(3, w * 0.12); c.fillStyle = 'rgba(10,12,24,.7)'; c.fillRect(x - w / 2 - 1, y - 1, w + 2, hh + 2); c.fillStyle = col; c.fillRect(x - w / 2, y, w * Math.max(0, p), hh); },
  drawHero(c, X, Y) {
    const g = this.g, h = g.h, H = this.hart.hero, K = this.K;
    const moving = Math.abs(h.mx) + Math.abs(h.my) > 0.1, f = moving ? 1 + Math.floor(this.anim * 9) % 2 : 0, L = h.face < 0;
    const s = h.hurtT > 0 ? (L ? H.hitL : H.hitR)[f] : (L ? H.L : H.R)[f];
    const x = X(h.x), y = Y(h.y) - 5 * K;
    if (h.inv > 0 && Math.floor(this.anim * 14) % 2) c.globalAlpha = 0.45;
    c.drawImage(s, x - s.width / 2, y - s.height / 2);
    // 손에 든 주무기 (가장 가까운 적을 겨눠요)
    const w0 = g.w[0], ws = this.hart.weapon[w0.id];
    if (ws) {
      let a = L ? Math.PI : 0, best = 1e9;
      for (const e of g.en) { if (e.dead) continue; const d = (e.x - h.x) ** 2 + (e.y - h.y) ** 2; if (d < best) { best = d; a = Math.atan2(e.y - h.y, e.x - h.x); } }
      if (best > 380 * 380) a = L ? Math.PI : 0;
      c.save(); c.translate(x + (L ? -3 : 3) * K, y + 9 * K); c.rotate(a); if (Math.cos(a) < 0) c.scale(1, -1); c.drawImage(ws, -ws.width / 2, -ws.height / 2); c.restore();
    }
    c.globalAlpha = 1;
    // 체력 막대
    this.bar(c, x, y + 22 * K, 28 * K, h.hp / h.maxHp, h.hp / h.maxHp > 0.35 ? '#4fd18a' : '#ff5a6e');
  },
  drawBoss(c, b, X, Y) {
    if (!this.bossSpr || this.bossSpr.id !== b.k) { this.bossSpr = SurvArt.boss(this.K, b.k); this.bossSpr.id = b.k; }
    const B = this.bossSpr, f = Math.floor(this.anim * 3) % 2, L = b.face < 0;
    const s = b.flash > 0 ? (L ? B.fL : B.fR)[f] : (L ? B.L : B.R)[f];
    let x = X(b.x), y = Y(b.y - b.r * 0.35);
    if (b.st === 'warp') c.globalAlpha = Math.max(0.15, 1 - b.stT * 1.4);
    if (b.st === 'aim') { x += (Math.random() - 0.5) * 3 * this.K; }
    c.drawImage(s, x - s.width / 2, y - s.height / 2);
    c.globalAlpha = 1;
  },
  drawFx(c, X, Y, K) {
    for (const f of this.fx) {
      const p = f.t / f.life, x = X(f.x), y = Y(f.y);
      switch (f.k) {
        case 'puff': { const col = f.col || 'rgba(255,255,255,'; for (let i = 0; i < 3; i++) { const a = i * 2.1 + f.x, d = (f.r * 0.5 + p * f.r * 0.9) * K; c.beginPath(); c.arc(x + Math.cos(a) * d, y + Math.sin(a) * d - p * 6 * K, (f.r * 0.45) * (1 - p) * K + 1, 0, Math.PI * 2); c.fillStyle = col + (0.55 * (1 - p)) + ')'; c.fill(); } break; }
        case 'boom': {
          const r = f.r * (0.4 + p * 0.7) * K;
          if (f.fire) { c.fillStyle = `rgba(255,160,60,${0.5 * (1 - p)})`; c.beginPath(); c.arc(x, y, r * 0.7, 0, Math.PI * 2); c.fill(); break; }
          c.fillStyle = f.foe ? `rgba(255,90,60,${0.35 * (1 - p)})` : `rgba(255,210,120,${0.42 * (1 - p)})`; c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill();
          c.lineWidth = 3 * K * (1 - p); c.strokeStyle = f.foe ? `rgba(255,120,90,${0.8 * (1 - p)})` : `rgba(255,245,200,${0.8 * (1 - p)})`; c.stroke();
          break;
        }
        case 'slash': {
          c.beginPath(); c.arc(x, y, f.r * K, f.a - f.half, f.a + f.half); c.arc(x, y, f.r * K * (0.55 + 0.2 * p), f.a + f.half, f.a - f.half, true); c.closePath();
          c.fillStyle = f.foe ? `rgba(200,120,255,${0.55 * (1 - p)})` : `rgba(140,240,255,${0.5 * (1 - p)})`; c.fill();
          break;
        }
        case 'zap': {
          let s = f.seed; const rnd = () => { s = (s * 9301 + 49297) % 233280; return s / 233280 - 0.5; };
          c.beginPath(); c.moveTo(x, y); const x2 = X(f.x2), y2 = Y(f.y2);
          for (let i = 1; i < 7; i++) { const t = i / 7; c.lineTo(x + (x2 - x) * t + rnd() * 14 * K, y + (y2 - y) * t + rnd() * 6 * K); }
          c.lineTo(x2, y2);
          c.lineWidth = 5 * K * (1 - p); c.strokeStyle = 'rgba(255,240,120,.45)'; c.stroke(); c.lineWidth = 1.8 * K; c.strokeStyle = `rgba(255,255,230,${1 - p})`; c.stroke();
          break;
        }
        case 'ring': c.beginPath(); c.arc(x, y, f.r * (0.5 + p * 0.8) * K, 0, Math.PI * 2); c.lineWidth = 3 * K * (1 - p); c.strokeStyle = f.col; c.globalAlpha = 1 - p; c.stroke(); c.globalAlpha = 1; break;
        case 'tele': {                                       // 보스 공격 예고 (빨간 길 · 부채꼴)
          c.save(); c.translate(x, y); c.rotate(f.a);
          c.globalAlpha = 0.25 + 0.2 * Math.sin(f.t * 20);
          c.fillStyle = 'rgba(255,60,70,1)';
          if (f.cone) { c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, f.r * K, -1.05, 1.05); c.closePath(); c.fill(); }
          else { c.fillRect(0, -26 * K, f.r * K, 52 * K); }
          c.restore(); c.globalAlpha = 1;
          break;
        }
        case 'warp': c.beginPath(); c.arc(x, y, 30 * K * (1.2 - p * 0.6), 0, Math.PI * 2); c.fillStyle = `rgba(150,80,255,${0.35 * (1 - p * 0.5)})`; c.fill(); c.lineWidth = 2 * K; c.strokeStyle = 'rgba(200,150,255,.8)'; c.stroke(); break;
      }
    }
  },
  drawHud(c, W, H) {
    const g = this.g, h = g.h, d = this.dpr, F = '"Noto Sans KR", system-ui, sans-serif';
    // 경험치 막대 (맨 위)
    const xh = 7 * d;
    c.fillStyle = 'rgba(8,10,22,.65)'; c.fillRect(0, 0, W, xh + 2 * d);
    const gd = c.createLinearGradient(0, 0, W, 0); gd.addColorStop(0, '#3d9bff'); gd.addColorStop(1, '#7fe3ff');
    c.fillStyle = gd; c.fillRect(0, 0, W * Math.min(1, h.xp / h.next), xh);
    c.font = `900 ${12 * d}px ${F}`; c.textAlign = 'left'; c.textBaseline = 'top';
    this.txt(c, `Lv ${h.lv}`, 8 * d, xh + 5 * d, '#fff');
    c.textAlign = 'right';
    this.txt(c, `동전 ${g.coins}`, W - 8 * d, xh + 5 * d, '#ffd34d');
    // 보스 체력
    if (g.boss) {
      const b = g.boss, bw = Math.min(W * 0.7, 420 * d), bx = W / 2 - bw / 2, by = xh + 26 * d;
      c.fillStyle = 'rgba(8,10,22,.75)'; c.fillRect(bx - 2 * d, by - 2 * d, bw + 4 * d, 12 * d);
      c.fillStyle = '#ff4d5e'; c.fillRect(bx, by, bw * Math.max(0, b.hp / b.maxHp), 8 * d);
      c.textAlign = 'center'; c.font = `800 ${11.5 * d}px ${F}`; this.txt(c, SurvCore.BOSS_N[b.k], W / 2, by + 13 * d, '#ffd0d6');
    }
    // 무기 · 보조 장비 (왼쪽 아래)
    const sz = 22 * d; let x = 8 * d; const y = H - sz - 8 * d;
    for (const w of g.w) { this.icon(c, 'sv_' + w.id, x, y, sz, w.evo ? 6 : w.lv, w.evo); x += sz + 4 * d; }
    x += 6 * d;
    for (const p of g.p) { this.icon(c, 'sv_' + p.id, x, y, sz, p.lv, false); x += sz + 4 * d; }
    // 안내 글
    if (this.toasts.length) {
      const t = this.toasts[0], a = Math.min(1, t.t * 4, (t.life - t.t) * 3);
      c.globalAlpha = a; c.textAlign = 'center'; c.font = `900 ${16 * d}px ${F}`;
      this.txt(c, t.text, W / 2, xh + (g.boss ? 48 : 30) * d, '#fff');
      c.globalAlpha = 1;
    }
    if (this.banner) {
      const t = this.banner.t, a = Math.min(1, t * 3, (2.6 - t) * 2);
      c.globalAlpha = a; c.fillStyle = 'rgba(120,10,20,.55)'; c.fillRect(0, H * 0.38, W, 64 * d);
      c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `900 ${30 * d}px "Black Han Sans", ${F}`;
      this.txt(c, 'WARNING', W / 2, H * 0.38 + 22 * d, '#ffd0d6');
      c.font = `800 ${14 * d}px ${F}`; this.txt(c, this.banner.n + ' 등장!', W / 2, H * 0.38 + 48 * d, '#fff');
      c.textBaseline = 'top'; c.globalAlpha = 1;
    }
    // 조이스틱
    const j = this.joy;
    if (j && j.on) {
      c.beginPath(); c.arc(j.ox * d, j.oy * d, 46 * d, 0, Math.PI * 2); c.fillStyle = 'rgba(255,255,255,.12)'; c.fill(); c.lineWidth = 2 * d; c.strokeStyle = 'rgba(255,255,255,.35)'; c.stroke();
      c.beginPath(); c.arc((j.ox + j.vx * 40) * d, (j.oy + j.vy * 40) * d, 20 * d, 0, Math.PI * 2); c.fillStyle = 'rgba(255,255,255,.45)'; c.fill();
    }
  },
  txt(c, s, x, y, col) { c.lineWidth = 3.4 * this.dpr; c.strokeStyle = 'rgba(8,10,22,.75)'; c.strokeText(s, x, y); c.fillStyle = col; c.fillText(s, x, y); },
  icons: {},
  icon(c, id, x, y, sz, lv, evo) {
    let im = this.icons[id];
    if (!im) { im = this.icons[id] = new Image(); im.src = RpgArt.url('extra', id, 40); }
    c.fillStyle = evo ? 'rgba(120,90,20,.8)' : 'rgba(10,12,28,.62)'; c.beginPath(); c.roundRect ? c.roundRect(x, y, sz, sz, sz * 0.25) : c.rect(x, y, sz, sz); c.fill();
    if (evo) { c.lineWidth = 1.5 * this.dpr; c.strokeStyle = '#ffcf4d'; c.stroke(); }
    if (im.complete && im.naturalWidth) c.drawImage(im, x + 1, y + 1, sz - 2, sz - 2);
    if (!evo) for (let i = 0; i < lv; i++) { c.fillStyle = '#ffcf4d'; c.fillRect(x + 2 * this.dpr + i * (sz - 4 * this.dpr) / 5, y + sz - 3 * this.dpr, (sz - 4 * this.dpr) / 5 - 1, 2 * this.dpr); }
  },
  /* ═════════ 창: 레벨업 · 쓰러짐 · 결과 · 그만하기 ═════════ */
  modal(html) {
    const m = $('#surv-modal');
    if (!html) { m.classList.add('hidden'); m.innerHTML = ''; this.modalOn = false; return; }
    m.innerHTML = html; m.classList.remove('hidden'); this.modalOn = true;
    if (this.joy) this.joy.on = false;
  },
  showPick() {
    const g = this.g, chest = g.chestPick;
    const cards = g.choices.map((ch, i) => {
      const d = SurvCore.describe(g, ch);
      const id = ch.t === 'gold' ? 'gold' : ch.t === 'heal' ? 'heal' : ch.id;
      const pips = d.lv ? `<span class="rg-stars">${Array.from({ length: SurvCore.LVMAX }, (_, j) => `<i class="${j < d.lv ? 'on' : ''}"></i>`).join('')}</span>` : '';
      return `<button class="rg-card ${d.evo ? 'evo' : ''} ${d.isNew ? 'new' : ''}" data-act="svPick" data-i="${i}"><span class="rg-ic">${RpgArt.img('extra', 'sv_' + id, 44)}</span>
        <span><span class="rg-lv">${d.evo ? '진화!' : d.isNew ? 'NEW' : d.lv ? 'Lv ' + d.lv : ''}</span><b>${esc(d.n)}${pips}</b><small>${esc(d.d)}</small></span></button>`;
    }).join('');
    this.modal(`<div class="rg-box"><h3>${chest ? '보급 상자!' : '레벨 업!'}</h3><p>${chest ? '정예 괴물이 떨어뜨린 상자예요. 하나를 골라요.' : '하나를 골라요' + (TOUCH ? '' : ' (1 · 2 · 3 키)')}</p><div class="rg-cards">${cards}</div></div>`);
  },
  pick(i) {
    if (!this.g || this.g.phase !== 'pick') return;
    SurvCore.choose(this.g, i);
    this.modal(null);
    if (this.g.phase === 'pick') this.showPick();
  },
  showDead() {
    const s = Meta.cur('surv'), can = !this.g.revived && s && s.gem >= MetaCore.REVIVE_GEM;
    this.modal(`<div class="rg-box rg-end"><h3>쓰러졌어요</h3><p>${svTime(this.g.t)} 동안 버텼어요 · 처치 ${svFmt(this.g.kills)}</p>
      <div class="rg-btns">${this.g.revived ? '' : `<button class="btn info" data-act="svRevive" ${can ? '' : 'disabled'}>부활 ${RpgArt.img('cur', 'gem', 18)}${MetaCore.REVIVE_GEM}</button>`}<button class="btn ghost" data-act="svGiveUp">결과 보기</button></div>
      ${!this.g.revived && !can ? `<p class="rh-help">보석이 ${MetaCore.REVIVE_GEM}개 있으면 한 번 되살아날 수 있어요 (지금 ${svFmt(s ? s.gem : 0)}개)</p>` : ''}</div>`);
  },
  async revive() {
    const r = await Meta.act('surv', 'revive', {});
    if (!r.ok) { toast(Meta.why(r)); return; }
    SurvCore.revive(this.g);
    this.modal(null);
    this.say('다시 일어났어요!', 1.6);
  },
  /** 판 끝 (이겼거나 · 졌거나 · 그만두기) → 보상 */
  async finish(quit) {
    if (this.ended) return;
    this.ended = true;
    const g = this.g, res = SurvCore.result(g, quit);
    this.modal(`<div class="rg-box rg-end"><h3>${res.clr ? '스테이지 클리어!' : '판 끝'}</h3><p>보상을 받는 중…</p></div>`);
    let r;
    try { r = await Meta.end('surv', this.run.id, res); } catch { r = { ok: false, why: 'timeout' }; }
    this.sent = true;
    if (this.over) return;
    const rw = r.ok ? r.rw : null, st = this.run.stage, next = rw && rw.clr && st < MetaCore.STAGES;
    const items = rw && rw.items && rw.items.length ? `<div class="rg-items">${rw.items.map(it => `<span class="rh-it r${it.r}">${RpgArt.img('item', it.id, 40)}<b>${MetaCore.RAR[it.r].n}</b></span>`).join('')}</div>` : '';
    const gain = r.gain && r.gain.ok && r.gain.xp ? `<p class="rg-xp">계정 경험치 +${r.gain.xp}${r.gain.best ? ' · 기록 갱신!' : ''}</p>` : '';
    this.modal(`<div class="rg-box rg-end ${res.clr ? 'win' : ''}"><h3>${res.clr ? '스테이지 클리어!' : quit ? '그만뒀어요' : '아쉬워요!'}</h3>
      <p>스테이지 ${st} · ${esc(SurvCore.STAGES[st - 1].n)}${rw && rw.first ? ' · 첫 클리어!' : ''}</p>
      ${rw ? `<div class="rg-rw"><span>${RpgArt.img('cur', 'gold', 20)}+${svFmt(rw.gold)}</span>${rw.gem ? `<span>${RpgArt.img('cur', 'gem', 20)}+${rw.gem}</span>` : ''}</div>${items}` : `<p>${esc(Meta.why(r))}</p>`}
      <div class="rg-row"><div><small>버틴 시간</small><b>${svTime(res.t)}</b></div><div><small>처치</small><b>${svFmt(res.k)}</b></div><div><small>레벨</small><b>${res.lv}</b></div></div>
      ${gain}
      <div class="rg-btns"><button class="btn ghost" data-act="svHome">홈으로</button>${next ? '<button class="btn good" data-act="svNext">다음 스테이지</button>' : `<button class="btn good" data-act="svAgain">다시 도전</button>`}</div></div>`);
  },
  backHome(tab) {
    this.mode = 'home'; this.g = null; this.run = null;
    this.modal(null);
    $('#surv-play').classList.add('hidden');
    document.body.classList.remove('tarea');
    this.home.open(tab);
  },
  leave() {
    if (this.mode !== 'play' || !this.g || this.ended) return false;
    this.modal(`<div class="rg-box rg-end"><h3>그만할까요?</h3><p>지금까지 주운 동전만큼 골드를 받아요. 스테이지는 깨지 못한 걸로 쳐요.</p>
      <div class="rg-btns"><button class="btn good" data-act="svResume">계속하기</button><button class="btn ghost" data-act="svQuit">그만하기</button></div></div>`);
    return true;
  },
};
/* 터치 · 마우스: 누른 곳이 조이스틱 가운데 */
TouchArea.add('surv', {
  mouse: true,
  down(e) { if (Surv.mode !== 'play' || Surv.modalOn) return; const r = Surv.cv.getBoundingClientRect(); Surv.joy = { on: true, id: e.pointerId, ox: e.clientX - r.left, oy: e.clientY - r.top, vx: 0, vy: 0 }; },
  move(e) {
    const j = Surv.joy; if (!j || !j.on) return;
    const r = Surv.cv.getBoundingClientRect(), dx = e.clientX - r.left - j.ox, dy = e.clientY - r.top - j.oy, d = Math.hypot(dx, dy), R = 40;
    if (d > R * 1.6) { j.ox += (dx / d) * (d - R * 1.6); j.oy += (dy / d) * (d - R * 1.6); }   // 손가락을 멀리 끌면 조이스틱이 따라와요
    const k = Math.min(1, d / R); j.vx = d ? (dx / d) * k : 0; j.vy = d ? (dy / d) * k : 0;
    if (d < 6) { j.vx = 0; j.vy = 0; }
  },
  up() { if (Surv.joy) Surv.joy.on = false; },
  cancel() { if (Surv.joy) Surv.joy.on = false; },
});
Object.assign(ACT, {
  svPick: el => Surv.pick(+el.dataset.i),
  svRevive: () => Surv.revive(),
  svGiveUp: () => Surv.finish(false),
  svHome: () => Surv.backHome(),
  svAgain: () => { const s = Surv.run ? Surv.run.stage : 1; Surv.backHome(); Surv.begin(s); },
  svNext: () => { const s = Surv.run ? Surv.run.stage + 1 : 1; Surv.backHome(); Surv.home.stage = s; Surv.begin(s); },
  svResume: () => Surv.modal(null),
  svQuit: () => Surv.finish(true),
});
window.addEventListener('resize', () => { if (S.screen === 'surv' && !Surv.over) { requestAnimationFrame(() => { RpgScreen.fit('surv'); Surv.resize(false); }); setTimeout(() => { RpgScreen.fit('surv'); Surv.resize(false); if (Surv.mode === 'home') Surv.home.render(); }, 250); } });
register('surv', {
  solo: () => Surv.start(),
  stop: () => {
    if (Surv.mode === 'play' && Surv.g && !Surv.ended && Surv.run) Meta.quit('surv', Surv.run.id, SurvCore.result(Surv.g, true));   // 판 도중 화면을 떠나면: 지금까지 만큼
    Surv.over = true; Surv.mode = 'home'; Surv.joy = null; Surv.home.close();
    document.body.classList.remove('tarea');
  },
  leave: () => Surv.leave(),
  key: e => {
    if (Surv.mode !== 'play' || !Surv.g) return;
    if (Surv.g.phase === 'pick' && /^Digit[1-3]$/.test(e.code)) Surv.pick(+e.code.slice(5) - 1);
  },
});
