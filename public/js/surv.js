/* =====================================================================
 *  🧟 생존 특공대 (v16.0 · 탕탕특공대 + 뱀파이어 서바이벌) — 홈(js/rpg-home.js) · 판 화면 · 조작 · 효과
 *  규칙: js/shared/surv-core.js · 그림: js/rpg-art.js + js/surv-art.js · 저장: js/meta.js (로그인 = 계정)
 *  · 조작: 화면 어디든 누른 채 끌면 그쪽으로 (손가락 아래에 조이스틱) · PC: W A S D / 방향키 · 마우스 끌기
 *  · 무기는 저절로 · 레벨업하면 3장 중 하나 (1 · 2 · 3 키 · R 다시 뽑기 · X 건너뛰기 · B 봉인)
 *  · 무기 6칸 + 보조 장비 6칸 · 진화 · 합체 · 맵 오른쪽 아래 구석의 히든 무기 · 보물 상자 룰렛 · 콤보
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

const SV = SurvCore;
/** 1,234 처럼 (toLocaleString 은 느려서 판에서는 직접) */
const svFmt = n => { n = Math.round(n || 0); const a = Math.abs(n); if (a < 1000) return '' + n; const t = '' + a; let o = ''; for (let i = 0; i < t.length; i++) { if (i && (t.length - i) % 3 === 0) o += ','; o += t[i]; } return (n < 0 ? '-' : '') + o; };
/** 테두리 글자는 그리기가 비싸요 → 한 번 그려 두고 찍어요 (같은 글자 · 크기 · 색이면 다시 써요) */
const SV_F = '"Noto Sans KR", system-ui, sans-serif', SV_TX = new Map();
let SV_TXM = null;
function svTxt(s, px, wt, col, lw) {
  const key = px + '|' + wt + col + lw + '|' + s;
  let cv = SV_TX.get(key);
  if (cv) return cv;
  if (!SV_TXM) SV_TXM = document.createElement('canvas').getContext('2d');
  const font = `${wt} ${px}px ${SV_F}`; SV_TXM.font = font;
  const tw = SV_TXM.measureText(s).width, pad = Math.ceil(lw / 2 + 2);
  cv = document.createElement('canvas'); cv.width = Math.ceil(tw + pad * 2); cv.height = Math.ceil(px * 1.4 + pad * 2);
  const c = cv.getContext('2d'); c.font = font; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
  if (lw) { c.lineWidth = lw; c.strokeStyle = 'rgba(8,10,22,.78)'; c.strokeText(s, cv.width / 2, cv.height / 2); }
  c.fillStyle = col; c.fillText(s, cv.width / 2, cv.height / 2);
  cv.tw = tw; cv.pad = pad;
  if (SV_TX.size >= 240) SV_TX.delete(SV_TX.keys().next().value);
  SV_TX.set(key, cv);
  return cv;
}
/** 둥근 빛 그림 (안쪽 반지름 비율, [자리, 색] …) — 판에서 한 번 만들어 늘려 써요 */
const SV_GLOW = {
  altar: [0.02, [0, 'rgba(255,214,100,.55)'], [1, 'rgba(255,200,80,0)']],
  fire: [0.1, [0, 'rgba(255,230,120,.7)'], [0.5, 'rgba(255,120,30,.5)'], [1, 'rgba(255,60,20,0)']],
  gold: [0.04, [0, 'rgba(255,220,90,.55)'], [1, 'rgba(255,230,120,0)']],
  blue: [0.04, [0, 'rgba(127,200,255,.5)'], [1, 'rgba(255,255,255,0)']],
  white: [0.04, [0, 'rgba(255,255,255,.4)'], [1, 'rgba(255,255,255,0)']],
  purple: [0.04, [0, 'rgba(150,90,255,.4)'], [1, 'rgba(255,255,255,0)']],
  red: [0.02, [0, 'rgba(255,40,70,.5)'], [1, 'rgba(255,60,60,0)']],
  amber: [0.02, [0, 'rgba(255,200,70,.3)'], [1, 'rgba(255,60,60,0)']],
  hole: [0.01, [0, 'rgba(0,0,0,.95)'], [0.3, 'rgba(40,10,70,.8)'], [0.75, 'rgba(150,70,255,.22)'], [1, 'rgba(150,70,255,0)']],
};
const SV_GLOWC = new Map();
const svTime = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const SV_WARN = ['', '한쪽에서 떼가 몰려와요!', '둘러싸였어요!', '정예 괴물 등장!', '황금 괴물 등장! 놓치지 마세요', '중간 보스 등장! 황금 상자를 지켜요', '좀비 왕이 부하를 불렀어요!', '포탑이 세워졌어요!', '박쥐 떼가 몰려와요!', '해골 병사 소환!'];
const SV_SHOT = ['blaster', 'shotgun', 'saber', 'thump', 'zap', 'thump', 'whip', 'magic', 'knife', 'thump', 'cross', 'frost', 'beam', 'rail', 'hole', 'laser', 'flame'];
const SV_TIER = ['', '', ' (강화)', ' (각성)'];
const svName = id => (id === 'bomb' ? '폭탄' : id === 'star' ? '무적 별' : SV.nameOf(id));

const Surv = {
  mode: 'home', g: null, over: true,
  home: RpgHome.create({
    game: 'surv', root: $('#surv-home'), heroArt: 'surv', diff: true, dex: true,
    stages: SV.STAGES.map((st, i) => ({ n: st.n, boss: SV.BOSS_N[st.boss] + SV_TIER[SV.tierOf(i + 1)], c1: SurvArt.THEMES[i].c1, c2: SurvArt.THEMES[i].c2, rec: MetaCore.REC_POWER.surv[i] })),
    stageArt: (i, c, w, h) => SurvArt.banner(i, c, w, h),
    onStart: (s, d) => Surv.begin(s, d),
  }),
  start() {
    stopLocal();
    S.solo = 'surv';
    show('surv');
    document.body.classList.remove('tarea');            // 홈에서는 가방 목록을 끌어서 넘길 수 있게 (판에서만 화면 끌기 = 조작)
    this.over = false;
    this.mode = 'home';
    this.cv = $('#surv-cv'); this.ctx = this.cv.getContext('2d', { alpha: false });
    $('#surv-play').classList.add('hidden');
    RpgScreen.fit('surv');
    this.home.open();
    setTimeout(() => { if (!this.over) RpgScreen.fit('surv'); }, 260);
    gameLoop(dt => this.frame(dt));
  },
  /* ── 판 시작 ── */
  async begin(stage, diff = 2) {
    if (this.busy) return;
    this.busy = true;
    const r = await Meta.start('surv', stage, undefined, diff).finally(() => { this.busy = false; });
    if (!r.ok) { toast(Meta.why(r)); return; }
    this.run = { id: r.id, stage, diff, stats: r.stats };
    this.home.close();
    $('#surv-play').classList.remove('hidden');
    document.body.classList.add('tarea');
    this.mode = 'play';
    RpgScreen.fit('surv');
    try { this.q = Math.min(2, +(sessionStorage.getItem('mgSurvQ') || 0) || 0); } catch (e) { this.q = 0; }
    this.pfT0 = 0; this.pfBad = 0;
    this.resize(true);
    this.g = SV.create((Math.random() * 4294967296) >>> 0, { stage, diff, stats: r.stats, view: this.view() });
    Object.assign(this, { acc: 0, fx: [], nz: 0, np: 0, nums: [], toasts: [], joy: null, anim: 0, shake: 0, hurtF: 0, ended: false, statT: 0, sent: false, bossSpr: null, banner: null, white: 0, frzF: 0, slowT: 0, comboPop: 0, banMode: false, altarHint: false, lvF: 0 });
    this.theme = stage - 1;
    this.art = SurvArt.build(this.K, this.theme); this.hart = RpgArt.build(this.K, 'surv');
    this.hud(true);
    setStatus('surv', TOUCH ? '끌어서 움직여요 · 공격은 저절로!' : 'W A S D · 방향키 · 마우스 끌기 · 공격은 저절로!');
    this.say(`스테이지 ${stage} · ${SV.STAGES[stage - 1].n} · ${MetaCore.DIFF[diff].n}`, 2.4);
    this.modal(null);
  },
  view() { return { w: this.cssW / this.scale, h: this.cssH / this.scale }; },
  /** 캔버스 크기 · 그림 배율 (한 단위 = K 화소) */
  resize(force) {
    const cv = this.cv; if (!cv) return;
    const r = cv.getBoundingClientRect(), dpr = Math.min([2, 1.5, 1][this.q || 0], window.devicePixelRatio || 1);   // 느린 기기면 화소를 줄여요 (perfTick)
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
      const sdt = this.slowT > 0 ? dt * 0.35 : dt;                    // 진화 · 합체 · 보스 처치: 잠깐 느리게 (손맛)
      this.slowT = Math.max(0, this.slowT - dt);
      this.acc = Math.min(this.acc + sdt, SV.STEP * 3);
      while (this.acc >= SV.STEP) {
        this.acc -= SV.STEP;
        SV.step(g, this.input());
        this.events();
        if (g.phase === 'pick' || g.phase === 'dead' || g.phase === 'won' || g.phase === 'chest') break;
      }
      if (g.phase === 'pick' && !this.modalOn) this.showPick();
      else if (g.phase === 'chest' && !this.modalOn) this.showChest();
      else if (g.phase === 'dead' && !this.modalOn) this.showDead();
      else if (g.phase === 'won' && !this.ended) this.finish(false);
      if (!this.altarHint && !g.hidGot && Math.hypot(g.h.x - SV.ALTAR.x, g.h.y - SV.ALTAR.y) < 640) { this.altarHint = true; this.say('어디선가 신비한 기운이 느껴져요…', 2.6); }
    }
    this.tickFx(dt);
    this.draw();
    this.perfTick();
    this.statT -= dt;
    if (this.statT <= 0) { this.statT = 0.25; this.hud(); }
  },
  /** 느린 기기 살피기: 3초씩 재서 두 번 이어 40 fps 아래(그리고 끊기는 화면이 많으면) → 화소를 한 단계 줄여요
   *  (30 fps 로 묶인 기기는 고르게 30 이라 건드리지 않아요 · 이 창을 닫을 때까지 기억) */
  perfTick() {
    if (this.modalOn || !this.g || this.g.phase !== 'play' && this.g.phase !== 'boss') { this.pfT0 = 0; return; }
    const now = performance.now();
    if (!this.pfT0) { this.pfT0 = this.pfL = now; this.pfN = 0; this.pfS = 0; return; }
    this.pfN++; if (now - this.pfL > 45) this.pfS++; this.pfL = now;
    const span = now - this.pfT0;
    if (span < 3000) return;
    const fps = (this.pfN * 1000) / span, slow = this.pfS / Math.max(1, this.pfN);
    this.pfT0 = 0;
    this.pfBad = (fps < 40 && slow > 0.25) || fps < 24 ? this.pfBad + 1 : 0;
    if (this.pfBad >= 2 && (this.q || 0) < 2) {
      this.q = (this.q || 0) + 1; this.pfBad = 0;
      try { sessionStorage.setItem('mgSurvQ', String(this.q)); } catch (e) {}
      this.resize(true);
    }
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
    const g = this.g, fx = this.fx, A = typeof RpgAudio !== 'undefined' ? RpgAudio : null, room = fx.length < 110;
    for (const e of g.ev) {
      const [k, a, b, c, d, f] = e;
      switch (k) {
        case 'kill': if (room && this.np < (this.q > 1 ? 14 : 36)) this.np++, fx.push({ k: 'puff', x: a, y: b, r: c, t: 0, life: 0.32, col: f ? 'rgba(255,214,80,' : null }); if (d) { this.shake = Math.max(this.shake, d === 2 ? 12 : 4); } if (A) A.kill(); break;
        case 'poof': if (room && this.np < (this.q > 1 ? 14 : 36)) this.np++, fx.push({ k: 'puff', x: a, y: b, r: c, t: 0, life: 0.4, col: 'rgba(180,140,255,' }); break;
        case 'boom': if (room) fx.push({ k: 'boom', x: a, y: b, r: c, t: 0, life: 0.32, foe: d === 1, fire: d === 2 }); if (A && d !== 2) A.boom(c > 60); break;
        case 'bigboom': this.white = 0.35; fx.push({ k: 'boom', x: a, y: b, r: 340, t: 0, life: 0.5 }); this.shake = 8; if (A) A.boom(true); break;
        case 'slash': if (room) fx.push({ k: 'slash', x: a, y: b, a: c, r: d, half: f, t: 0, life: 0.18 }); break;
        case 'zap': if (room && this.nz < (this.q > 1 ? 7 : 14)) this.nz++, fx.push({ k: 'zap', x: a, y: b, x2: c, y2: d, t: 0, life: 0.16, seed: Math.random() * 1000 }); if (A) A.zap(); break;
        case 'whip': if (room) fx.push({ k: 'whip', x: a, y: b, len: c, hh: d, evo: f, t: 0, life: 0.2 }); break;
        case 'beam': fx.push({ k: 'beam', x: a, y: b, w: c, hz: d, evo: f, t: 0, life: 0.32 }); break;
        case 'rail': fx.push({ k: 'rail', x: a, y: b, a: c, len: d, hw: f, t: 0, life: 0.2 }); break;
        case 'nova': if (A) A.frost(); break;
        case 'meteor': if (room) fx.push({ k: 'boom', x: a, y: b, r: c * 1.2, t: 0, life: 0.4, fire: true }); this.shake = Math.max(this.shake, 3); if (A) A.boom(true); break;
        case 'holeboom': fx.push({ k: 'ring', x: a, y: b, r: c * 1.2, t: 0, life: 0.6, col: '#c77dff', w: 6 }); fx.push({ k: 'boom', x: a, y: b, r: c, t: 0, life: 0.45 }); this.shake = Math.max(this.shake, 6); if (A) A.boom(true); break;
        case 'hurt': this.hurtF = 0.3; if (A) A.hurt(); break;
        case 'heal': fx.push({ k: 'ring', x: a, y: b, r: 30, t: 0, life: 0.5, col: '#4fd18a' }); if (c > 1) this.num(a, b - 18, '+' + Math.round(c), 2); if (A) A.heal(); break;
        case 'lvl': fx.push({ k: 'ring', x: g.h.x, y: g.h.y, r: 46, t: 0, life: 0.55, col: '#7fe3ff' }); this.lvF = 0.6; if (A) A.level(); break;
        case 'evo': this.big('evo', '진화!', SV.W[a].evo, 'sv_e_' + a); fx.push({ k: 'ring', x: g.h.x, y: g.h.y, r: 90, t: 0, life: 0.8, col: '#ffcf4d', w: 6 }); this.slowT = 0.5; if (A) A.evo(); break;
        case 'fuse': this.big('fuse', '합체!', SV.FUSE_BY[a].n, 'sv_' + a); fx.push({ k: 'ring', x: g.h.x, y: g.h.y, r: 120, t: 0, life: 0.9, col: '#d68cff', w: 8 }); this.white = 0.25; this.slowT = 0.7; if (A) A.fuse(); break;
        case 'hidden': this.big('hidden', '히든 무기 발견!', SV.HID[a].n, 'sv_' + SV.HID[a].id); for (let i = 0; i < 3; i++) fx.push({ k: 'ring', x: g.h.x, y: g.h.y, r: 70 + i * 40, t: -i * 0.12, life: 0.8, col: ['#ff7ad8', '#ffcf4d', '#7fe3ff'][i], w: 5 }); this.slowT = 0.8; if (A) A.hidden(); break;
        case 'coin': if (A) A.coin(); break;
        case 'xp': if (A) A.xp(); break;
        case 'pick': if (A) A.pick(); break;
        case 'shot': if (A && Math.random() < 0.6) A.shot(SV_SHOT[a] || 'blaster'); break;
        case 'warn': this.say(SV_WARN[a] || '', 2.2); if (A) (a === 4 ? A.goldy() : A.warn()); break;
        case 'boss': this.big('boss', 'WARNING', SV.BOSS_N[g.boss.k] + SV_TIER[g.boss.T] + ' 등장!'); this.bossSpr = null; if (A) A.warn(); break;
        case 'tele': fx.push({ k: 'tele', x: a, y: b, a: c, r: d, cone: !!f, t: 0, life: f ? 0.62 : 0.86 }); break;
        case 'swing': fx.push({ k: 'slash', x: a, y: b, a: c, r: d, half: 1.05, t: 0, life: 0.22, foe: true }); this.shake = 5; break;
        case 'warp': fx.push({ k: 'warp', x: a, y: b, t: 0, life: 0.66 }); break;
        case 'stomp': fx.push({ k: 'ring', x: a, y: b, r: 90, t: 0, life: 0.4, col: '#ff8a5a' }); this.shake = 6; break;
        case 'dig': fx.push({ k: 'ring', x: a, y: b, r: 50, t: 0, life: 0.5, col: '#c8a070', w: 5 }); fx.push({ k: 'puff', x: a, y: b, r: 26, t: 0, life: 0.5, col: 'rgba(200,160,110,' }); break;
        case 'clear': this.say('보스를 쓰러뜨렸어요!', 2.2); this.slowT = 1.1; this.white = 0.3; if (A) A.win(); break;
        case 'dead': if (A) A.lose(); break;
        case 'dmg': this.num(a, b, c, d ? 1 : 0); break;
        case 'combo': this.comboPop = 1; this.say(`${a} 콤보! 보너스 동전`, 1.6); if (A) A.combo(a); break;
        case 'goldkill': this.say('황금 괴물을 잡았어요! 동전 와르르', 2); this.shake = Math.max(this.shake, 5); if (A) A.jackpot(); break;
        case 'goldaway': this.say('황금 괴물이 도망갔어요…', 1.8); break;
        case 'freeze': this.frzF = 0.7; this.say('얼음 시계! 적이 얼었어요', 1.6); if (A) A.frost(); break;
        case 'star': this.say('무적 별! 부딪혀서 부숴요', 1.6); if (A) A.star(); break;
        case 'chest': if (A) A.chest(b ? 3 : 1); break;
      }
    }
  },
  say(text, t = 2) { this.toasts = [{ text, t: 0, life: t }]; },
  /** 가운데 큰 알림 (보스 · 진화 · 합체 · 히든) */
  big(kind, title, sub, ic) { this.banner = { kind, title, sub, ic, t: 0, life: kind === 'boss' ? 2.6 : 2.3 }; },
  /** 피해 숫자 (kind 0 보통 · 1 치명타 · 2 회복) */
  num(x, y, s, kind) {
    const now = this.anim;
    if (kind === 0) { if (now - (this.numT || 0) < 0.12) return; this.numT = now; }
    else if (kind === 1) { if (now - (this.critT || 0) < 0.05) return; this.critT = now; }
    if (this.nums.length >= 16) this.nums.shift();
    this.nums.push({ x: x + (Math.random() - 0.5) * 10, y, s: typeof s === 'number' ? svFmt(s) : s, kind, t: 0 });
  },
  tickFx(dt) {
    let nz = 0, np = 0;
    for (const f of this.fx) f.t += dt;
    if (this.fx.length) this.fx = this.fx.filter(f => { if (f.t >= f.life) return false; if (f.k === 'zap') nz++; else if (f.k === 'puff') np++; return true; });
    this.nz = nz; this.np = np;
    for (const n of this.nums) n.t += dt;
    if (this.nums.length) this.nums = this.nums.filter(n => n.t < 0.75);
    for (const t of this.toasts) t.t += dt;
    this.toasts = this.toasts.filter(t => t.t < t.life);
    if (this.banner) { this.banner.t += dt; if (this.banner.t > this.banner.life) this.banner = null; }
    this.shake = Math.max(0, this.shake - dt * 30); this.hurtF = Math.max(0, this.hurtF - dt); this.white = Math.max(0, this.white - dt); this.frzF = Math.max(0, this.frzF - dt);
    this.comboPop = Math.max(0, this.comboPop - dt * 2.5); this.lvF = Math.max(0, this.lvF - dt);
  },
  /* ═════════ 그리기 ═════════ */
  draw() {
    const c = this.ctx, g = this.g, K = this.K, W = this.cv.width, H = this.cv.height, h = g.h, art = this.art, ha = this.hart, an = this.anim, TAU = Math.PI * 2;
    let cx = h.x, cy = h.y;
    if (this.shake > 0.3) { cx += (Math.random() - 0.5) * this.shake * 0.4; cy += (Math.random() - 0.5) * this.shake * 0.4; }
    const X = x => (x - cx) * K + W / 2, Y = y => (y - cy) * K + H / 2;
    const vis = (x, y, r) => Math.abs(x - cx) * K < W / 2 + r * K + 40 && Math.abs(y - cy) * K < H / 2 + r * K + 40;
    this.X = X; this.Y = Y;
    c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1;
    // 바닥
    const gr = art.ground, T = gr.width;                        // 그린 크기 그대로 이어 붙여요 (늘리면 이음매가 보여요)
    const ox = ((-(cx * K - W / 2)) % T + T) % T - T, oy = ((-(cy * K - H / 2)) % T + T) % T - T;
    for (let x = ox; x < W; x += T) for (let y = oy; y < H; y += T) c.drawImage(gr, Math.round(x), Math.round(y));
    // 맵 끝 (밖은 어둡게 · 테두리)
    const B = SV.B, bl = X(-B), br = X(B), bt = Y(-B), bb = Y(B);
    if (bl > 0 || br < W || bt > 0 || bb < H) {
      const l = Math.max(0, Math.min(W, bl)), r = Math.max(0, Math.min(W, br)), t = Math.max(0, Math.min(H, bt)), b = Math.max(0, Math.min(H, bb));
      c.fillStyle = 'rgba(6,7,16,.8)'; if (t > 0) c.fillRect(0, 0, W, t); if (b < H) c.fillRect(0, b, W, H - b); if (l > 0) c.fillRect(0, t, l, b - t); if (r < W) c.fillRect(r, t, W - r, b - t);
      c.lineWidth = 10 * K; c.strokeStyle = 'rgba(0,0,0,.35)'; c.strokeRect(bl - 5 * K, bt - 5 * K, br - bl + 10 * K, bb - bt + 10 * K);
      c.lineWidth = 3 * K; c.strokeStyle = SurvArt.THEMES[this.theme].c1; c.setLineDash([16 * K, 10 * K]); c.lineDashOffset = -an * 20 * K; c.strokeRect(bl, bt, br - bl, bb - bt); c.setLineDash([]);
    }
    // 히든 제단
    const AL = SV.ALTAR;
    if (vis(AL.x, AL.y, 80)) {
      const s = art.altar[g.hidGot ? 0 : 1], x = X(AL.x), y = Y(AL.y);
      if (!g.hidGot) { const p = 0.5 + 0.5 * Math.sin(an * 3); this.glow(c, 'altar', x, y, 90 * K, (0.35 + 0.2 * p) / 0.55); }
      c.drawImage(s, x - s.width / 2, y - s.height / 2 - (g.hidGot ? 0 : Math.sin(an * 2) * 2 * K));
    }
    // 바닥 효과 (불바다 · 독 · 예고 · 운석)
    for (const z of g.zn) {
      if (!vis(z.x, z.y, z.r)) continue;
      const zx = X(z.x), zy = Y(z.y), zr = z.r * K;
      if (!z.foe) {
        if (z.kind === 'meteor') {                                  // 별똥별: 떨어지는 동안 예고 원 + 불덩이
          if (z.t >= 0) continue;
          const p = 1 + z.t / z.delay;
          c.lineWidth = 1.6 * K; c.strokeStyle = 'rgba(255,220,120,.7)'; c.beginPath(); c.arc(zx, zy, zr, 0, TAU); c.stroke();
          c.fillStyle = 'rgba(255,190,80,.14)'; c.beginPath(); c.arc(zx, zy, zr * p, 0, TAU); c.fill();
          const mx = zx + (1 - p) * 160 * K, my = zy - (1 - p) * 260 * K, fb = art.shot.fireball;
          this.rot(c, fb, mx, my, Math.atan2(260, -160), 1.6);
          continue;
        }
        this.glow(c, 'fire', zx, zy, zr, Math.min(1, z.t * 4, (z.life - z.t) * 2));
      } else if (z.kind === 'poison') {
        const a = z.t < 0 ? 0.25 + 0.15 * Math.sin(an * 12) : Math.min(1, (z.life - z.t) * 2);
        c.fillStyle = `rgba(150,80,220,${0.35 * a + (z.t < 0 ? 0 : 0.15)})`; c.beginPath(); c.arc(zx, zy, zr, 0, TAU); c.fill();
        c.lineWidth = 2 * K; c.strokeStyle = `rgba(200,140,255,${0.7 * a})`; c.stroke();
      } else if (z.t < 0) {                                         // 예고: 안쪽부터 차올라요 (종류마다 색)
        const p = 1 + z.t / z.delay, col = z.kind === 'ice' || z.kind === 'frostz' ? '120,200,255' : z.kind === 'rock' ? '200,150,90' : z.kind === 'mine' ? '255,160,40' : '255,70,60';
        c.fillStyle = `rgba(${col},.16)`; c.beginPath(); c.arc(zx, zy, zr, 0, TAU); c.fill();
        c.lineWidth = 1.6 * K; c.strokeStyle = `rgba(${col},.85)`; c.stroke();
        c.fillStyle = `rgba(${col},.32)`; c.beginPath(); c.arc(zx, zy, zr * p, 0, TAU); c.fill();
        if (z.kind === 'rock') { const ry = zy - (1 - p) * 180 * K, s = art.shot.eb.r; c.drawImage(s, zx - s.width, ry - s.height, s.width * 2, s.height * 2); }
        if (z.kind === 'mine' && Math.floor(an * 8) % 2) { c.fillStyle = '#ffdf6a'; c.beginPath(); c.arc(zx, zy, 3 * K, 0, TAU); c.fill(); }
      }
    }
    // 블랙홀
    for (const o of g.holes) {
      if (!vis(o.x, o.y, o.r)) continue;
      const x = X(o.x), y = Y(o.y), p = Math.min(1, o.t * 3), rr = o.r * K;
      this.glow(c, 'hole', x, y, rr, p);
      for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(x, y, rr * (0.25 + i * 0.16), an * (4 - i) + i * 2, an * (4 - i) + i * 2 + 2.4); c.lineWidth = (2.6 - i * 0.6) * K; c.strokeStyle = ['rgba(255,150,240,.85)', 'rgba(199,125,255,.7)', 'rgba(127,227,255,.5)'][i]; c.stroke(); }
    }
    // 무기 바닥 효과 (역장 · 뇌운 · 검무)
    for (const w of g.w) {
      if ((w.id === 'aura' || w.id === 'f_storm') && w.r) {
        const x = X(h.x), y = Y(h.y), r = w.r * K, st = w.id === 'f_storm', pulse = 1 + Math.sin(an * 6) * 0.03;
        c.fillStyle = st ? 'rgba(120,180,255,.13)' : w.evo ? 'rgba(255,230,140,.16)' : 'rgba(150,255,160,.13)'; c.beginPath(); c.arc(x, y, r * pulse, 0, TAU); c.fill();
        c.lineWidth = 2 * K; c.strokeStyle = st ? 'rgba(150,210,255,.7)' : w.evo ? 'rgba(255,214,90,.75)' : 'rgba(140,240,150,.6)'; c.setLineDash([8 * K, 6 * K]); c.lineDashOffset = -an * (st ? 60 : 24) * K; c.stroke(); c.setLineDash([]);
      }
    }
    // 보석 · 아이템
    const P = ha.pick, P2 = art.pick;
    for (const m of g.gm) { if (!vis(m.x, m.y, 8)) continue; const s = m.tier === 2 ? P.xp2 : m.tier === 1 ? P.xp1 : P.xp0; c.drawImage(s, Math.round(X(m.x) - s.width / 2), Math.round(Y(m.y) - s.height / 2)); }
    for (const it of g.it) {
      if (!vis(it.x, it.y, 14)) continue;
      const s = P2[it.k] || P[it.k] || P.coin, bob = Math.sin(an * 5 + it.x) * 2 * K, x = X(it.x), y = Y(it.y);
      if (it.k === 'chest' || it.k === 'gchest' || it.k === 'star' || it.k === 'clock') this.glow(c, it.k === 'gchest' ? 'gold' : it.k === 'clock' ? 'blue' : 'white', x, y, 22 * K, 1);
      c.drawImage(s, Math.round(x - s.width / 2), Math.round(y - s.height / 2 + bob));
    }
    // 해골 궁수가 곧 쏘면 빨간 조준선 (쏘기 0.5초 전부터 점점 길어져요 · v16.1)
    let aims = 0;
    c.beginPath();
    for (const e of g.en) {
      if (e.k !== 'skel' || e.dead || e.cd > 0.5 || e.frz > 0 || !vis(e.x, e.y, 30)) continue;
      const dx = h.x - e.x, dy = h.y - e.y, d = Math.hypot(dx, dy);
      if (d >= 340 || d < 1) continue;
      const L = Math.min(d, 240) * (0.35 + 0.65 * (1 - Math.max(0, e.cd) / 0.5)), ux = dx / d, uy = dy / d;
      for (const sp of e.elite ? [-0.18, 0, 0.18] : [0]) { const co = Math.cos(sp), si = Math.sin(sp), vx = ux * co - uy * si, vy = ux * si + uy * co; c.moveTo(X(e.x), Y(e.y)); c.lineTo(X(e.x + vx * L), Y(e.y + vy * L)); }
      if (++aims >= 14) break;
    }
    if (aims) { c.lineCap = 'round'; c.lineWidth = 4 * this.dpr; c.strokeStyle = 'rgba(40,0,0,.28)'; c.stroke(); c.lineWidth = 1.8 * this.dpr; c.strokeStyle = 'rgba(255,70,70,.75)'; c.stroke(); c.lineCap = 'butt'; }
    // 그림자 + 적 + 주인공 + 걸어 다니는 친구 (아래쪽이 앞으로)
    const list = [];
    for (const e of g.en) if (!e.dead && vis(e.x, e.y, e.r * 2.5)) list.push(e);
    list.push(h);
    for (const w of g.w) if (w.cats) for (const ct of w.cats) if (vis(ct.x, ct.y, 20)) list.push({ pet: w, ct, x: ct.x, y: ct.y, r: w.id === 'cat' ? 8 : 11 });
    list.sort((a, b) => a.y - b.y);
    for (const e of list) { if (e.under || (e.k && !e.boss)) continue; const sh = RpgArt.shadow(K, Math.round(e.r * 1.1)); c.drawImage(sh, Math.round(X(e.x) - sh.width / 2), Math.round(Y(e.y + e.r * 0.85) - sh.height / 2)); }
    for (const e of list) {
      if (e === h) { this.drawHero(c, X, Y); continue; }
      if (e.pet) { this.drawPet(c, e, X, Y); continue; }
      if (e.boss) { this.drawBoss(c, e, X, Y); continue; }
      const m = art.mon[e.k], fz = e.frz > 0, f = fz ? 0 : Math.floor((an * (e.spd > 60 ? 8 : 5) + e.id * 0.37) % 2), L = e.face < 0;
      let s;
      if (e.elite) s = (fz ? (L ? m.eiL : m.eiR) : e.flash > 0 ? (L ? m.efL : m.efR) : (L ? m.eL : m.eR))[f];
      else s = (fz ? (L ? m.iL : m.iR) : e.flash > 0 ? (L ? m.fL : m.fR) : (L ? m.L : m.R))[f];
      const x = X(e.x), y = Y(e.y - e.r * 0.25), sc = e.mini ? 1.25 : 1;
      if (e.elite) { c.beginPath(); c.ellipse(x, Y(e.y + e.r * 0.8), e.r * 1.3 * K, e.r * 0.55 * K, 0, 0, TAU); c.lineWidth = 2.2 * K; c.strokeStyle = e.mini ? `rgba(255,90,110,${0.6 + 0.3 * Math.sin(an * 6)})` : `rgba(255,207,77,${0.55 + 0.3 * Math.sin(an * 6)})`; c.stroke(); }
      if (e.k === 'goldy') this.glow(c, 'gold', x, y, 26 * K, 0.9);
      if (e.fuse) c.globalAlpha = 0.5 + 0.5 * Math.sin(an * 40);
      if (sc !== 1) c.drawImage(s, x - s.ox * sc, y - s.oy * sc, s.width * sc, s.height * sc); else c.drawImage(s, Math.round(x - s.ox), Math.round(y - s.oy));
      c.globalAlpha = 1;
      if (e.elite) this.bar(c, x, y - s.top * sc - 4 * K, 30 * K * sc, e.hp / e.maxHp, e.mini ? '#ff5a6e' : '#ffcf4d');
    }
    // 보스 레이저 · 충격파
    for (const L of g.lz) {
      const x = X(L.x), y = Y(L.y), ux = Math.cos(L.a), uy = Math.sin(L.a), len = L.len * K;
      if (L.t < L.warn) { c.globalAlpha = 0.35 + 0.35 * Math.sin(an * 30); c.lineWidth = 2 * K; c.strokeStyle = '#ff5a6e'; c.beginPath(); c.moveTo(x, y); c.lineTo(x + ux * len, y + uy * len); c.stroke(); c.globalAlpha = 1; continue; }
      c.lineCap = 'round';
      c.lineWidth = L.w * 1.8 * K; c.strokeStyle = 'rgba(255,60,90,.28)'; c.beginPath(); c.moveTo(x, y); c.lineTo(x + ux * len, y + uy * len); c.stroke();
      c.lineWidth = L.w * K; c.strokeStyle = 'rgba(255,90,120,.85)'; c.stroke();
      c.lineWidth = L.w * 0.35 * K; c.strokeStyle = '#fff'; c.stroke();
      c.lineCap = 'butt';
    }
    for (const w of g.wv) { if (w.r <= 0) continue; c.beginPath(); c.arc(X(w.x), Y(w.y), w.r * K, 0, TAU); c.lineWidth = w.w * K * 0.6; c.strokeStyle = 'rgba(255,120,80,.45)'; c.stroke(); c.lineWidth = 2 * K; c.strokeStyle = 'rgba(255,220,160,.85)'; c.stroke(); }
    // 무기 (드론 · 톱날 · 새 · 용) · 내 탄
    const SH = art.shot;
    for (const w of g.w) this.drawKeep(c, w, X, Y, SH);
    for (const q of g.bq) {                                          // 떨어지는 폭탄 · 융단 폭격 예고
      if (!vis(q.x, q.y, q.r)) continue;
      const x = X(q.x), y = Y(q.y);
      if (q.fall) { const s = ha.pick.bomb; c.drawImage(s, x - s.width / 2, y - s.height / 2 - q.t * 160 * K); }
      else { c.lineWidth = 1.4 * K; c.strokeStyle = 'rgba(255,170,60,.75)'; c.beginPath(); c.arc(x, y, q.r * K * Math.min(1, 0.4 + q.t * 3), 0, TAU); c.stroke(); }
    }
    for (const s of g.sh) {
      if (!vis(s.x, s.y, 24)) continue;
      const x = X(s.x), y = Y(s.y), k = s.k;
      if (k === 'bolt' || k === 'rocket' || k === 'wave' || k === 'fireball') { const a = Math.atan2(s.vy, s.vx); this.rot(c, SH[k], x, y, a); if (k === 'rocket') this.rot(c, SH.flame, x - Math.cos(a) * 9 * K, y - Math.sin(a) * 9 * K, a); }
      else if (k === 'nade' || k === 'flask') { const z = (s.z || 0) * K, sp = SH[k]; const sh = RpgArt.shadow(K, 5); c.drawImage(sh, x - sh.width / 2, y - sh.height / 2); this.rot(c, sp, x, y - z, s.ft * 10); }
      else if (k === 'star') this.rot(c, s.e ? SH.starE : SH.star, x, y, s.life * 40);
      else if (k === 'axe' || k === 'scythe') this.rot(c, SH[k], x, y, s.rot || 0, s.r / (k === 'axe' ? 10 : 15));
      else if (k === 'cross') this.rot(c, s.e ? SH.crossE : SH.cross, x, y, s.rot || 0, s.r / 9);
      else if (k === 'bsaw') this.rot(c, SH.sawE, x, y, s.rot || 0, s.r / 15);
      else if (k === 'orb') { const sp = s.e ? SH.orbE : SH.orb; c.drawImage(sp, Math.round(x - sp.width / 2), Math.round(y - sp.height / 2)); }
      else { const sp = SH[k] || SH.pellet; c.drawImage(sp, Math.round(x - sp.width / 2), Math.round(y - sp.height / 2)); }
    }
    // 궤도 레이저 (하늘에서 · 세로로 쓸고 지나가요)
    for (const L of g.olz) {
      if (L.delay > 0) continue;
      const x = X(L.x), hw = L.hw * K, a = Math.min(1, L.t * 6, (L.life - L.t) * 4);
      const gd = c.createLinearGradient(x - hw * 1.8, 0, x + hw * 1.8, 0); gd.addColorStop(0, 'rgba(255,60,100,0)'); gd.addColorStop(0.3, `rgba(255,70,110,${0.45 * a})`); gd.addColorStop(0.5, `rgba(255,255,255,${0.95 * a})`); gd.addColorStop(0.7, `rgba(255,70,110,${0.45 * a})`); gd.addColorStop(1, 'rgba(255,60,100,0)');
      c.fillStyle = gd; c.fillRect(x - hw * 1.8, 0, hw * 3.6, H);
    }
    // 적 탄
    for (const b of g.eb) {
      if (!vis(b.x, b.y, 14)) continue;
      const s = SH.eb[b.k] || SH.eb.o;
      if (b.k === 'S') this.rot(c, s, X(b.x), Y(b.y), Math.atan2(b.vy, b.vx) + Math.PI / 2);
      else if (b.k === 'a' || b.k === 'i' || b.k === 'W') this.rot(c, s, X(b.x), Y(b.y), Math.atan2(b.vy, b.vx), b.k === 'W' ? b.r / 10 : 1);
      else c.drawImage(s, Math.round(X(b.x) - s.width / 2), Math.round(Y(b.y) - s.height / 2));
    }
    // 효과 · 숫자
    this.drawFx(c, X, Y, K);
    this.drawNums(c, X, Y, K);
    // 화면 효과 · 글
    if (this.hurtF > 0) { const gd = c.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.35, W / 2, H / 2, Math.max(W, H) * 0.7); gd.addColorStop(0, 'rgba(255,0,0,0)'); gd.addColorStop(1, `rgba(255,40,60,${this.hurtF * 0.9})`); c.fillStyle = gd; c.fillRect(0, 0, W, H); }
    if (this.frzF > 0) { c.fillStyle = `rgba(140,210,255,${this.frzF * 0.35})`; c.fillRect(0, 0, W, H); }
    if (h.star > 0) { const gd = c.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.4, W / 2, H / 2, Math.max(W, H) * 0.72); gd.addColorStop(0, 'rgba(255,255,255,0)'); gd.addColorStop(1, `hsla(${(an * 240) % 360},100%,70%,.25)`); c.fillStyle = gd; c.fillRect(0, 0, W, H); }
    if (this.white > 0) { c.fillStyle = `rgba(255,255,255,${this.white * 0.6})`; c.fillRect(0, 0, W, H); }
    this.drawHud(c, W, H);
  },
  /** 둥근 빛: 미리 그린 그림을 늘려 그려요 (그러데이션을 매번 만들지 않아요) · a: 진하기 0 ~ 1 */
  glow(c, key, x, y, r, a) {
    if (!(a > 0) || !(r > 1)) return;
    const qi = Math.round(Math.log(r) * 16), id = key + qi;          // 반지름 6% 단계마다 한 장 (늘리지 않고 그대로 찍어서 빨라요)
    let s = SV_GLOWC.get(id);
    if (!s) {
      if (SV_GLOWC.size > 80) SV_GLOWC.clear();
      const N = Math.ceil(Math.exp(qi / 16) * 2), st = SV_GLOW[key]; s = document.createElement('canvas'); s.width = s.height = N;
      const cc = s.getContext('2d'), gd = cc.createRadialGradient(N / 2, N / 2, (N / 2) * (st[0] || 0.03), N / 2, N / 2, N / 2);
      for (let i = 1; i < st.length; i++) gd.addColorStop(st[i][0], st[i][1]);
      cc.fillStyle = gd; cc.fillRect(0, 0, N, N); SV_GLOWC.set(id, s);
    }
    const ga = c.globalAlpha; c.globalAlpha = ga * Math.min(1, a);
    c.drawImage(s, Math.round(x - s.width / 2), Math.round(y - s.height / 2));
    c.globalAlpha = ga;
  },
  /** 그림 하나 돌려서 (빠르게: save/restore 없이) */
  rot(c, s, x, y, a, sc = 1) { const co = Math.cos(a) * sc, si = Math.sin(a) * sc; c.setTransform(co, si, -si, co, x, y); c.drawImage(s, -s.width / 2, -s.height / 2); c.setTransform(1, 0, 0, 1, 0, 0); },
  bar(c, x, y, w, p, col) { const hh = Math.max(3, w * 0.12); c.fillStyle = 'rgba(10,12,24,.7)'; c.fillRect(x - w / 2 - 1, y - 1, w + 2, hh + 2); c.fillStyle = col; c.fillRect(x - w / 2, y, w * Math.max(0, p), hh); },
  /** 늘 붙어 있는 무기 그림 */
  drawKeep(c, w, X, Y, SH) {
    const g = this.g, h = g.h, K = this.K, an = this.anim, art = this.art, TAU = Math.PI * 2;
    if ((w.id === 'drone' || w.id === 'f_drone') && w.pos) { const s = w.id === 'f_drone' ? SH.droneF : w.evo ? SH.droneE : SH.drone; for (const [x, y] of w.pos) c.drawImage(s, X(x) - s.width / 2, Y(y) - s.height / 2); }
    else if (w.id === 'saw' && w.saws) for (const sw of w.saws) this.rot(c, w.evo ? SH.sawE : SH.saw, X(sw.x), Y(sw.y), sw.a, (w.r || 13) / (w.evo ? 15 : 14.5));
    else if (w.id === 'bird_w' || w.id === 'bird_b') { if (w.xb != null) { const p = w.id === 'bird_w' ? art.pet.bw : art.pet.bb, f = Math.floor(an * 8) % 2, s = (-Math.sin(w.ab || 0) * (w.id === 'bird_w' ? 1 : -1) >= 0 ? p.R : p.L)[f]; c.drawImage(s, X(w.xb) - s.width / 2, Y(w.yb) - s.height / 2 - 18 * K); } }
    else if (w.id === 'f_birds') {
      for (const [kk, p] of [['b', art.pet.bw], ['c', art.pet.bb]]) { if (w['x' + kk] == null) continue; const f = Math.floor(an * 9) % 2, s = p.R[f], x = X(w['x' + kk]), y = Y(w['y' + kk]) - 22 * K;
        this.glow(c, kk === 'b' ? 'white' : 'purple', x, y, 30 * K, 1);
        c.drawImage(s, x - s.width * 0.8, y - s.height * 0.8, s.width * 1.6, s.height * 1.6); }
    }
    else if (w.id === 'f_dragon' && w.on) this.flame(c, X(h.x), Y(h.y) - 4 * K, w.ang, w.r * K, 0.55, 1);
    else if (w.id === 'f_dance' && w.r) {
      const x = X(h.x), y = Y(h.y);
      c.lineWidth = 2 * K; c.strokeStyle = 'rgba(127,255,208,.35)'; c.beginPath(); c.arc(x, y, w.r * K, 0, TAU); c.stroke();
      for (let i = 0; i < 3; i++) { const a = w.ang + (i * TAU) / 3, ex = x + Math.cos(a) * w.r * K, ey = y + Math.sin(a) * w.r * K; c.lineCap = 'round'; c.lineWidth = 7 * K; c.strokeStyle = 'rgba(90,230,255,.35)'; c.beginPath(); c.moveTo(x + Math.cos(a) * 22 * K, y + Math.sin(a) * 22 * K); c.lineTo(ex, ey); c.stroke(); c.lineWidth = 2.6 * K; c.strokeStyle = '#e9fdff'; c.stroke(); c.lineCap = 'butt'; }
    }
    else if (w.id === 'h_dragon' && w.dr) for (const d of w.dr) {
      const x = X(d.x), y = Y(d.y);
      if (d.on) this.flame(c, x, y, d.a, (d.r || 200) * K * 0.92, 0.42, 0.9);
      const p = art.pet.dragon, s = (d.face < 0 ? p.L : p.R)[Math.floor(an * 7) % 2]; c.drawImage(s, x - s.width / 2, y - s.height / 2);
    }
  },
  /** 불길 (부채꼴) */
  flame(c, x, y, a, R, half, k) {
    const fl = 0.92 + Math.random() * 0.12, gd = c.createRadialGradient(x, y, 4, x, y, R * fl);
    gd.addColorStop(0, `rgba(255,255,210,${0.85 * k})`); gd.addColorStop(0.35, `rgba(255,190,70,${0.7 * k})`); gd.addColorStop(0.75, `rgba(255,90,30,${0.45 * k})`); gd.addColorStop(1, 'rgba(200,30,10,0)');
    c.fillStyle = gd; c.beginPath(); c.moveTo(x, y); c.arc(x, y, R * fl, a - half, a + half); c.closePath(); c.fill();
  },
  drawPet(c, e, X, Y) {
    const w = e.pet, ct = e.ct, p = w.id === 'cat' ? this.art.pet.cat : this.art.pet.leopard, f = Math.floor(this.anim * 9 + ct.id) % 2, s = (ct.face < 0 ? p.L : p.R)[f];
    const x = X(ct.x), y = Y(ct.y) - 4 * this.K, fade = ct.life < 0.6 ? ct.life / 0.6 : 1;
    c.globalAlpha = fade; c.drawImage(s, x - s.width / 2, y - s.height / 2);
    if (w.id === 'cat' && w.evo) {                                    // 고양이 대장: 작은 왕관
      const k = this.K, cx2 = x + (ct.face < 0 ? -7 : 7) * k, cy2 = y - 11 * k;
      c.beginPath(); c.moveTo(cx2 - 4 * k, cy2); c.lineTo(cx2 - 4 * k, cy2 - 4 * k); c.lineTo(cx2 - 1.5 * k, cy2 - 1.8 * k); c.lineTo(cx2, cy2 - 5 * k); c.lineTo(cx2 + 1.5 * k, cy2 - 1.8 * k); c.lineTo(cx2 + 4 * k, cy2 - 4 * k); c.lineTo(cx2 + 4 * k, cy2); c.closePath();
      c.fillStyle = '#ffcf1a'; c.fill(); c.lineWidth = 0.8 * k; c.strokeStyle = '#7a4a08'; c.stroke();
    }
    c.globalAlpha = 1;
  },
  drawHero(c, X, Y) {
    const g = this.g, h = g.h, Hs = this.hart.hero, K = this.K, an = this.anim;
    const moving = Math.abs(h.mx) + Math.abs(h.my) > 0.1, f = moving ? 1 + Math.floor(an * 9) % 2 : 0, L = h.face < 0;
    const s = h.hurtT > 0 ? (L ? Hs.hitL : Hs.hitR)[f] : (L ? Hs.L : Hs.R)[f];
    const x = X(h.x), y = Y(h.y) - 5 * K;
    if (h.star > 0) { const gd = c.createRadialGradient(x, y, 4, x, y, 34 * K); gd.addColorStop(0, `hsla(${(an * 300) % 360},100%,75%,.7)`); gd.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = gd; c.beginPath(); c.arc(x, y, 34 * K, 0, Math.PI * 2); c.fill(); }
    if (h.inv > 0 && Math.floor(an * 14) % 2) c.globalAlpha = 0.45;
    c.drawImage(s, x - s.width / 2, y - s.height / 2);
    // 손에 든 주무기 (가장 가까운 적을 겨눠요)
    const w0 = g.w[0], ws = w0 && (this.hart.weapon[w0.id] || this.art.hand[w0.id]);
    if (ws) {
      let a = L ? Math.PI : 0, best = 1e9;
      for (const e of g.en) { if (e.dead || e.under) continue; const d = (e.x - h.x) ** 2 + (e.y - h.y) ** 2; if (d < best) { best = d; a = Math.atan2(e.y - h.y, e.x - h.x); } }
      if (best > 380 * 380) a = L ? Math.PI : 0;
      c.save(); c.translate(x + (L ? -3 : 3) * K, y + 9 * K); c.rotate(a); if (Math.cos(a) < 0) c.scale(1, -1); c.drawImage(ws, -ws.width / 2, -ws.height / 2); c.restore();
    }
    c.globalAlpha = 1;
    this.bar(c, x, y + 22 * K, 28 * K, h.hp / h.maxHp, h.hp / h.maxHp > 0.35 ? '#4fd18a' : '#ff5a6e');
    if (h.slowT > 0) { c.fillStyle = 'rgba(150,215,255,.35)'; c.beginPath(); c.arc(x, y + 6 * K, 15 * K, 0, Math.PI * 2); c.fill(); }
  },
  drawBoss(c, b, X, Y) {
    const K = this.K, an = this.anim, TAU = Math.PI * 2;
    if (!this.bossSpr || this.bossSpr.id !== b.k) { this.bossSpr = SurvArt.boss(K, b.k); this.bossSpr.id = b.k; }
    const Bs = this.bossSpr, f = Math.floor(an * 3) % 2, L = b.face < 0;
    let x = X(b.x), y = Y(b.y - b.r * 0.35);
    // 단계 기운 (강화 금빛 · 각성 붉은빛)
    if (b.T >= 2 && !b.under) { if (b.T >= 3) this.glow(c, 'red', x, Y(b.y), b.r * 2.2 * K, 0.7 + 0.3 * Math.sin(an * 5)); else this.glow(c, 'amber', x, Y(b.y), b.r * 2.2 * K, 1); }
    if (b.k === 'worm') {
      if (b.under) {                                                 // 땅속: 흙더미가 움직여요
        c.fillStyle = 'rgba(120,80,40,.75)'; c.beginPath(); c.ellipse(X(b.x), Y(b.y), 26 * K, 12 * K, 0, 0, TAU); c.fill();
        for (let i = 0; i < 5; i++) { const a = an * 5 + i * 1.3; c.fillStyle = 'rgba(200,160,110,.8)'; c.beginPath(); c.arc(X(b.x) + Math.cos(a) * 20 * K, Y(b.y) + Math.sin(a) * 8 * K - 4 * K, 3.2 * K, 0, TAU); c.fill(); }
        return;
      }
      const sg = this.art.seg, tr = b.trail;
      for (let i = 0; i < tr.length - 4; i += 5) { const [sx, sy] = tr[i], sc = 0.65 + (i / tr.length) * 0.4; c.drawImage(sg, X(sx) - sg.width * sc / 2, Y(sy) - sg.height * sc / 2, sg.width * sc, sg.height * sc); }
    }
    if (b.z) { const sh = RpgArt.shadow(K, Math.round(b.r * 1.1 * Math.max(0.4, 1 - b.z / 200))); c.drawImage(sh, x - sh.width / 2, Y(b.y + b.r * 0.85) - sh.height / 2); y -= b.z * K; }
    const s = b.flash > 0 ? (L ? Bs.fL : Bs.fR)[f] : (L ? Bs.L : Bs.R)[f];
    if (b.st === 'warp') c.globalAlpha = Math.max(0.15, 1 - b.stT * 1.4);
    if (b.st === 'aim') x += (Math.random() - 0.5) * 3 * K;
    if (b.clones && (b.st === 'warp' || b.st === 'swing')) { c.globalAlpha = 0.45; for (const cl of b.clones) { const cs = (cl.x < this.g.h.x ? Bs.R : Bs.L)[f]; c.drawImage(cs, X(cl.x) - cs.width / 2, Y(cl.y - b.r * 0.35) - cs.height / 2); } c.globalAlpha = b.st === 'warp' ? Math.max(0.15, 1 - b.stT * 1.4) : 1; }
    c.drawImage(s, x - s.width / 2, y - s.height / 2);
    if (b.k === 'eye') { const h = this.g.h, a = Math.atan2(h.y - b.y, h.x - b.x), ir = this.art.iris; c.drawImage(ir, x + Math.cos(a) * 10 * K - ir.width / 2, y + Math.sin(a) * 10 * K - ir.height / 2); }
    if (b.frz > 0) { c.fillStyle = 'rgba(150,215,255,.3)'; c.beginPath(); c.arc(x, y, b.r * 1.1 * K, 0, TAU); c.fill(); }
    c.globalAlpha = 1;
  },
  drawFx(c, X, Y, K) {
    const TAU = Math.PI * 2, H = this.cv.height;
    for (const f of this.fx) {
      if (f.t < 0) continue;
      const p = f.t / f.life, x = X(f.x), y = Y(f.y);
      switch (f.k) {
        case 'puff': { const col = f.col || 'rgba(255,255,255,', d = (f.r * 0.5 + p * f.r * 0.9) * K, rr = (f.r * 0.45) * (1 - p) * K + 1; c.beginPath(); for (let i = 0; i < 3; i++) { const a = i * 2.1 + f.x, px = x + Math.cos(a) * d, py = y + Math.sin(a) * d - p * 6 * K; c.moveTo(px + rr, py); c.arc(px, py, rr, 0, TAU); } c.fillStyle = col + (0.55 * (1 - p)) + ')'; c.fill(); break; }
        case 'boom': {
          const r = f.r * (0.4 + p * 0.7) * K, big = r > 70 * this.dpr;
          if (f.fire) { c.fillStyle = `rgba(255,160,60,${0.5 * (1 - p)})`; c.beginPath(); c.arc(x, y, r * (big ? 0.45 : 0.7), 0, TAU); c.fill(); break; }
          c.fillStyle = f.foe ? `rgba(255,90,60,${(big ? 0.5 : 0.35) * (1 - p)})` : `rgba(255,210,120,${(big ? 0.55 : 0.42) * (1 - p)})`; c.beginPath(); c.arc(x, y, big ? r * (0.5 - p * 0.2) : r, 0, TAU); c.fill();
          if (big) { c.beginPath(); c.arc(x, y, r, 0, TAU); }
          c.lineWidth = (big ? 5 : 3) * K * (1 - p); c.strokeStyle = f.foe ? `rgba(255,120,90,${0.8 * (1 - p)})` : `rgba(255,245,200,${0.8 * (1 - p)})`; c.stroke();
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
        case 'whip': {                                               // 채찍: 휘어진 가시 줄기
          const len = f.len * K, hh = f.hh * K, ex = x + len;
          c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + len * 0.5, y - hh * (1.4 - p), ex, y + hh * 0.2);
          c.lineCap = 'round'; c.lineWidth = hh * 0.75 * (1 - p * 0.7); c.strokeStyle = f.evo ? `rgba(255,70,110,${0.28 * (1 - p)})` : `rgba(255,255,255,${0.24 * (1 - p)})`; c.stroke();
          c.lineWidth = 3 * K; c.strokeStyle = f.evo ? `rgba(255,150,170,${1 - p})` : `rgba(230,210,180,${1 - p})`; c.stroke(); c.lineCap = 'butt';
          break;
        }
        case 'beam': {                                               // 빛기둥 (세로 · 진화는 가로도)
          const w2 = f.w * K * (1 - p * 0.5), a = 1 - p;
          const gd = f.hz ? c.createLinearGradient(0, y - w2, 0, y + w2) : c.createLinearGradient(x - w2, 0, x + w2, 0);
          gd.addColorStop(0, 'rgba(255,230,120,0)'); gd.addColorStop(0.3, `rgba(255,230,120,${0.55 * a})`); gd.addColorStop(0.5, `rgba(255,255,255,${0.95 * a})`); gd.addColorStop(0.7, `rgba(255,230,120,${0.55 * a})`); gd.addColorStop(1, 'rgba(255,230,120,0)');
          c.fillStyle = gd; if (f.hz) c.fillRect(0, y - w2, this.cv.width, w2 * 2); else c.fillRect(x - w2, 0, w2 * 2, H);
          break;
        }
        case 'rail': {
          const ux = Math.cos(f.a), uy = Math.sin(f.a), L = f.len * K;
          c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y); c.lineTo(x + ux * L, y + uy * L);
          c.lineWidth = f.hw * 2.6 * K * (1 - p); c.strokeStyle = `rgba(127,227,255,${0.45 * (1 - p)})`; c.stroke();
          c.lineWidth = f.hw * 0.7 * K * (1 - p * 0.5); c.strokeStyle = `rgba(255,255,255,${1 - p})`; c.stroke(); c.lineCap = 'butt';
          break;
        }
        case 'ring': c.beginPath(); c.arc(x, y, f.r * (0.5 + p * 0.8) * K, 0, TAU); c.lineWidth = (f.w || 3) * K * (1 - p); c.strokeStyle = f.col; c.globalAlpha = 1 - p; c.stroke(); c.globalAlpha = 1; break;
        case 'tele': {                                               // 보스 공격 예고 (빨간 길 · 부채꼴)
          const co = Math.cos(f.a), si = Math.sin(f.a);
          c.setTransform(co, si, -si, co, x, y);
          c.globalAlpha = 0.25 + 0.2 * Math.sin(f.t * 20);
          c.fillStyle = 'rgba(255,60,70,1)';
          if (f.cone) { c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, f.r * K, -1.05, 1.05); c.closePath(); c.fill(); }
          else c.fillRect(0, -26 * K, f.r * K, 52 * K);
          c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1;
          break;
        }
        case 'warp': c.beginPath(); c.arc(x, y, 30 * K * (1.2 - p * 0.6), 0, TAU); c.fillStyle = `rgba(150,80,255,${0.35 * (1 - p * 0.5)})`; c.fill(); c.lineWidth = 2 * K; c.strokeStyle = 'rgba(200,150,255,.8)'; c.stroke(); break;
      }
    }
    // 얼음 고리 (퍼지는 중)
    for (const pw of this.g.pw) { const x = X(pw.x), y = Y(pw.y), r = pw.r * K, a = 1 - pw.r / pw.max; c.beginPath(); c.arc(x, y, r, 0, TAU); c.lineWidth = 14 * K * a + 2; c.strokeStyle = `rgba(160,225,255,${0.35 * a + 0.1})`; c.stroke(); c.lineWidth = 2.4 * K; c.strokeStyle = `rgba(255,255,255,${0.8 * a + 0.1})`; c.stroke(); }
  },
  drawNums(c, X, Y, K) {
    if (!this.nums.length) return;
    const pxN = Math.round(10.5 * K), pxC = Math.round(14 * 1.7 * K);         // 치명타는 크게 그려 두고 줄여 찍어요 (커졌다 작아지는 동안도 또렷하게)
    for (const n of this.nums) {
      const p = n.t / 0.75, x = X(n.x), y = Y(n.y) - p * 22 * K, crit = n.kind === 1;
      c.globalAlpha = Math.min(1, (1 - p) * 2.2);
      if (crit) this.tx(c, n.s, x, y, '#ffb02e', pxC, 900, 'center', 'middle', (1 + Math.max(0, 0.35 - n.t) * 2) / 1.7, 3 * K * 1.7);
      else this.tx(c, n.s, x, y, n.kind === 2 ? '#4fd18a' : '#ffffff', pxN, 900, 'center', 'middle', 1, 3 * K);
    }
    c.globalAlpha = 1;
  },
  /* ═════════ 판 위 글 · 칸 ═════════ */
  drawHud(c, W, H) {
    const g = this.g, h = g.h, d = this.dpr, F = '"Noto Sans KR", system-ui, sans-serif', an = this.anim, TAU = Math.PI * 2;
    // 경험치 막대 (맨 위)
    const xh = 7 * d;
    c.fillStyle = 'rgba(8,10,22,.65)'; c.fillRect(0, 0, W, xh + 2 * d);
    const gd = c.createLinearGradient(0, 0, W, 0); gd.addColorStop(0, '#3d9bff'); gd.addColorStop(1, '#7fe3ff');
    c.fillStyle = gd; c.fillRect(0, 0, W * Math.min(1, h.xp / h.next), xh);
    if (this.lvF > 0) { c.fillStyle = `rgba(255,255,255,${this.lvF})`; c.fillRect(0, 0, W, xh); }
    c.textAlign = 'left'; c.textBaseline = 'top';
    this.tx(c, `Lv ${h.lv}`, 8 * d, xh + 5 * d, '#fff', 12 * d, 900, 'left', 'top');
    this.tx(c, `동전 ${svFmt(g.coins)}`, W - 8 * d, xh + 5 * d, '#ffd34d', 12 * d, 900, 'right', 'top');
    // 콤보 (오른쪽 · 동전 아래)
    if (g.combo >= 10) {
      const p = this.comboPop, b0 = (12 + Math.min(6, Math.floor(g.combo / 160))) * d, sz = b0 + p * 7 * d;
      this.tx(c, `${g.combo} 콤보`, W - 8 * d, xh + 21 * d, g.combo >= 500 ? '#ff7ad8' : g.combo >= 100 ? '#ffb02e' : '#ffe27a', b0, 900, 'right', 'top', sz / b0);
      c.fillStyle = 'rgba(8,10,22,.55)'; c.fillRect(W - 62 * d, xh + 23 * d + sz, 54 * d, 3 * d); c.fillStyle = '#ffb02e'; c.fillRect(W - 62 * d, xh + 23 * d + sz, 54 * d * Math.max(0, g.comboT / 1.5), 3 * d);
    }
    // 보스 체력 (콤보 아래) · 멀리 있는 보스 · 황금 괴물 화살표
    if (g.boss) {
      const b = g.boss, bw = Math.min(W - 24 * d, 420 * d), bx = W / 2 - bw / 2, by = xh + 46 * d;
      c.fillStyle = 'rgba(8,10,22,.75)'; c.fillRect(bx - 2 * d, by - 2 * d, bw + 4 * d, 12 * d);
      c.fillStyle = b.T >= 3 ? '#ff2e5a' : b.T >= 2 ? '#ff7a3a' : '#ff4d5e'; c.fillRect(bx, by, bw * Math.max(0, b.hp / b.maxHp), 8 * d);
      this.tx(c, SV.BOSS_N[b.k] + SV_TIER[b.T], W / 2, by + 13 * d, '#ffd0d6', 11.5 * d, 800, 'center', 'top');
      this.pointer(c, W, H, b.x, b.y, '#ff4d5e', '보스');
    }
    for (const e of g.en) if (e.k === 'goldy' && !e.dead) this.pointer(c, W, H, e.x, e.y, '#ffcf1a', '황금');
    // 무기 · 보조 장비 (왼쪽 아래 두 줄)
    const sz = Math.round((W / d < 400 ? 21 : 24) * d), gap = 3 * d, x0 = 8 * d, y1 = H - sz - 8 * d, y0 = y1 - sz - gap - 3 * d;
    const ws = g.w.filter(w => !w.hid), hid = g.w.find(w => w.hid);
    let sig = `${sz}|${d}|${this.icLoaded || 0}|`;
    for (const w of g.w) sig += w.id + w.lv + (w.evo ? 'e' : '') + (w.fused ? 'f' : '') + (w.hid ? 'h' : '') + (w.lb || '') + ',';
    for (const q of g.p) sig += q.id + q.lv + ',';
    let sc = this.slotC;
    if (!sc || sc.sig !== sig) {
      sc = this.slotC = sc || document.createElement('canvas');
      sc.width = Math.ceil(x0 + (SV.MAXW + 1) * (sz + gap) + gap * 2 + 4 * d); sc.height = Math.ceil(y1 + sz - y0 + 2 * d);
      const cc = sc.getContext('2d'); let x = x0;
      for (let i = 0; i < SV.MAXW; i++) { const w = ws[i]; if (w) this.slotW(cc, w, x, 0, sz); else this.slotEmpty(cc, x, 0, sz); x += sz + gap; }
      if (hid) { x += gap * 2; this.slotW(cc, hid, x, 0, sz); sc.hx = x; }
      x = x0;
      for (let i = 0; i < SV.MAXP; i++) { const p = g.p[i]; if (p) this.slot(cc, 'sv_' + p.id, x, y1 - y0, sz, p.lv, SV.pMax(p.id), null, 0); else this.slotEmpty(cc, x, y1 - y0, sz); x += sz + gap; }
      sc.sig = sig;
    }
    const sy0 = Math.round(y0);
    c.drawImage(sc, 0, sy0);
    if (hid) { c.beginPath(); c.roundRect ? c.roundRect(sc.hx, sy0, sz, sz, sz * 0.25) : c.rect(sc.hx, sy0, sz, sz); c.lineWidth = 1.6 * d; c.strokeStyle = `hsl(${(an * 160) % 360},90%,65%)`; c.stroke(); }
    // 안내 글
    if (this.toasts.length) {
      const t = this.toasts[0], a = Math.min(1, t.t * 4, (t.life - t.t) * 3);
      c.globalAlpha = a;
      this.tx(c, t.text, W / 2, xh + (g.boss ? 74 : 46) * d, '#fff', 15 * d, 900, 'center', 'top');
      c.globalAlpha = 1;
    }
    // 가운데 큰 알림
    if (this.banner) {
      const bn = this.banner, t = bn.t, a = Math.min(1, t * 3, (bn.life - t) * 2), bh = 70 * d, by = H * 0.36, sc = Math.min(1, 0.6 + t * 2.4);
      const col = { boss: 'rgba(120,10,20,.6)', evo: 'rgba(110,70,10,.62)', fuse: 'rgba(70,20,110,.62)', hidden: 'rgba(20,20,40,.7)' }[bn.kind];
      c.globalAlpha = a; c.fillStyle = col; c.fillRect(0, by, W, bh);
      if (bn.kind === 'hidden') { const rg2 = c.createLinearGradient(0, 0, W, 0); for (let i = 0; i <= 6; i++) rg2.addColorStop(i / 6, `hsla(${(i * 60 + an * 200) % 360},90%,65%,.45)`); c.fillStyle = rg2; c.fillRect(0, by, W, 3 * d); c.fillRect(0, by + bh - 3 * d, W, 3 * d); }
      else { c.fillStyle = bn.kind === 'boss' ? 'rgba(255,90,110,.8)' : bn.kind === 'evo' ? 'rgba(255,207,77,.9)' : 'rgba(214,140,255,.9)'; c.fillRect(0, by, W, 2 * d); c.fillRect(0, by + bh - 2 * d, W, 2 * d); }
      let tx = W / 2;
      if (bn.ic) { const im = this.icImg(bn.ic), isz = 54 * d * sc; if (im.complete && im.naturalWidth) c.drawImage(im, W / 2 - 120 * d - isz / 2, by + bh / 2 - isz / 2, isz, isz); tx = W / 2 + 22 * d; }
      c.textAlign = 'center'; c.textBaseline = 'middle';
      c.font = `900 ${(bn.kind === 'boss' ? 30 : 26) * d * sc}px "Black Han Sans", ${F}`;
      this.txt(c, bn.title, tx, by + 24 * d, bn.kind === 'boss' ? '#ffd0d6' : bn.kind === 'evo' ? '#ffe27a' : bn.kind === 'fuse' ? '#f0c8ff' : `hsl(${(an * 200) % 360},90%,75%)`);
      c.font = `800 ${14 * d}px ${F}`; this.txt(c, bn.sub, tx, by + 50 * d, '#fff');
      c.textBaseline = 'top'; c.globalAlpha = 1;
    }
    // 조이스틱
    const j = this.joy;
    if (j && j.on) {
      c.beginPath(); c.arc(j.ox * d, j.oy * d, 46 * d, 0, TAU); c.fillStyle = 'rgba(255,255,255,.12)'; c.fill(); c.lineWidth = 2 * d; c.strokeStyle = 'rgba(255,255,255,.35)'; c.stroke();
      c.beginPath(); c.arc((j.ox + j.vx * 40) * d, (j.oy + j.vy * 40) * d, 20 * d, 0, TAU); c.fillStyle = 'rgba(255,255,255,.45)'; c.fill();
    }
  },
  /** 화면 밖에 있는 것 쪽 화살표 (보스 · 황금 괴물) */
  pointer(c, W, H, wx, wy, col, label) {
    const x = this.X(wx), y = this.Y(wy), d = this.dpr, pad = 30 * d;
    if (x > -10 && x < W + 10 && y > -10 && y < H + 10) return;
    const cx = W / 2, cy = H / 2, dx = x - cx, dy = y - cy, t = Math.min((W / 2 - pad) / Math.abs(dx || 1e-6), (H / 2 - pad) / Math.abs(dy || 1e-6));
    const px = cx + dx * t, py = cy + dy * t, a = Math.atan2(dy, dx), dist = Math.hypot(wx - this.g.h.x, wy - this.g.h.y);
    const co = Math.cos(a), si = Math.sin(a), pulse = 1 + 0.12 * Math.sin(this.anim * 8);
    c.setTransform(co * pulse, si * pulse, -si * pulse, co * pulse, px, py);
    c.beginPath(); c.moveTo(14 * d, 0); c.lineTo(-6 * d, -10 * d); c.lineTo(-2 * d, 0); c.lineTo(-6 * d, 10 * d); c.closePath();
    c.fillStyle = col; c.fill(); c.lineWidth = 2 * d; c.strokeStyle = 'rgba(10,10,20,.8)'; c.stroke();
    c.setTransform(1, 0, 0, 1, 0, 0);
    this.tx(c, `${label} ${Math.round(dist / 10)}m`, px - co * 22 * d, py - si * 22 * d, '#fff', 10.5 * d, 800, 'center', 'middle');
  },
  txt(c, s, x, y, col) { c.lineWidth = 3.4 * this.dpr; c.strokeStyle = 'rgba(8,10,22,.75)'; c.strokeText(s, x, y); c.fillStyle = col; c.fillText(s, x, y); },
  /** 그려 둔 테두리 글자 찍기 (al: left · center · right · bl: top · middle · bottom · sc: 배율) */
  tx(c, s, x, y, col, px, wt = 900, al = 'left', bl = 'top', sc = 1, lw = 3.4 * this.dpr) {
    const cv = svTxt(s, px, wt, col, lw), w = cv.width * sc, h = cv.height * sc, pd = cv.pad * sc, ph = px * sc;
    const x0 = al === 'left' ? x - pd : al === 'right' ? x - cv.tw * sc - pd : x - w / 2;
    const y0 = bl === 'top' ? y - (h - ph) / 2 : bl === 'bottom' ? y - (h + ph) / 2 : y - h / 2;
    if (sc === 1) c.drawImage(cv, Math.round(x0), Math.round(y0)); else c.drawImage(cv, x0, y0, w, h);
  },
  icons: {},
  icImg(id) { let im = this.icons[id]; if (!im) { im = this.icons[id] = new Image(); im.onload = () => { this.icLoaded = (this.icLoaded || 0) + 1; }; im.src = RpgArt.url('extra', id, 40); } return im; },
  slotW(c, w, x, y, sz) {
    const id = w.evo ? 'sv_e_' + w.id : 'sv_' + w.id, fr = w.hid ? 'hid' : w.fused ? 'fuse' : w.evo ? 'evo' : null;
    this.slot(c, id, x, y, sz, fr ? 0 : w.lv, SV.LVMAX, fr, w.lb);
  },
  slotEmpty(c, x, y, sz) { c.fillStyle = 'rgba(10,12,28,.32)'; c.beginPath(); c.roundRect ? c.roundRect(x, y, sz, sz, sz * 0.25) : c.rect(x, y, sz, sz); c.fill(); c.lineWidth = 1 * this.dpr; c.strokeStyle = 'rgba(255,255,255,.12)'; c.stroke(); },
  slot(c, id, x, y, sz, lv, max, fr, lb) {
    const im = this.icImg(id), d = this.dpr;
    c.fillStyle = fr === 'evo' ? 'rgba(120,90,20,.8)' : fr === 'fuse' ? 'rgba(80,30,120,.82)' : fr === 'hid' ? 'rgba(30,20,50,.85)' : 'rgba(10,12,28,.62)';
    c.beginPath(); c.roundRect ? c.roundRect(x, y, sz, sz, sz * 0.25) : c.rect(x, y, sz, sz); c.fill();
    if (fr) { c.lineWidth = 1.6 * d; c.strokeStyle = fr === 'evo' ? '#ffcf4d' : fr === 'fuse' ? '#d68cff' : `hsl(${(this.anim * 160) % 360},90%,65%)`; c.stroke(); }
    if (im.complete && im.naturalWidth) c.drawImage(im, x + 1, y + 1, sz - 2, sz - 2);
    if (!fr) for (let i = 0; i < lv; i++) { c.fillStyle = '#ffcf4d'; c.fillRect(x + 2 * d + i * (sz - 4 * d) / max, y + sz - 3 * d, (sz - 4 * d) / max - 1, 2 * d); }
    if (lb) { c.font = `900 ${8.5 * d}px sans-serif`; c.textAlign = 'right'; c.textBaseline = 'bottom'; this.txt(c, '+' + lb, x + sz - 1 * d, y + sz, '#ffb02e'); c.textBaseline = 'top'; }
  },
  /* ═════════ 창: 레벨업 · 상자 · 쓰러짐 · 결과 · 그만하기 ═════════ */
  modal(html) {
    const m = $('#surv-modal');
    cancelAnimationFrame(this.chestRaf || 0);
    if (!html) { m.classList.add('hidden'); m.innerHTML = ''; this.modalOn = false; return; }
    m.innerHTML = html; m.classList.remove('hidden'); this.modalOn = true;
    if (this.joy) this.joy.on = false;
  },
  /** 지금 가진 무기 · 보조 장비 (레벨업 · 일시 정지 창 아래) */
  buildRow() {
    const g = this.g, I = id => RpgArt.img('extra', id, 26);
    const ws = g.w.map(w => `<span class="rg-b ${w.hid ? 'hid' : w.fused ? 'fuse' : w.evo ? 'evo' : ''}" title="${esc(SV.nameOf(w.id))}">${I(w.evo ? 'sv_e_' + w.id : 'sv_' + w.id)}<b>${w.evo || w.fused ? '★' : w.lv}</b></span>`).join('');
    const ps = g.p.map(p => `<span class="rg-b" title="${esc(SV.P[p.id].n)}">${I('sv_' + p.id)}<b>${p.lv}</b></span>`).join('');
    return `<div class="rg-build"><div>${ws}<i>${g.w.filter(w => !w.hid).length}/${SV.MAXW}</i></div><div>${ps || '<small>보조 장비 없음</small>'}<i>${g.p.length}/${SV.MAXP}</i></div></div>`;
  },
  cardHtml(ch, i) {
    const g = this.g, d = SV.describe(g, ch), I = (id, s = 22) => RpgArt.img('extra', id, s);
    let ic = 'sv_' + (ch.id || ch.t), cls = '', tag = '';
    if (ch.t === 'fuse') { cls = 'fuse'; tag = '합체!'; }
    else if (ch.t === 'evo') { ic = 'sv_e_' + ch.id; cls = 'evo'; tag = '진화!'; }
    else if (ch.t === 'lb') { const w = g.w.find(x => x.id === ch.id); ic = (w && w.evo ? 'sv_e_' : 'sv_') + ch.id; cls = 'lb'; tag = '한계 돌파'; }
    else if (ch.t === 'gold' || ch.t === 'heal') ic = 'sv_' + ch.t;
    else { if (d.hid) cls = 'hid'; tag = d.isNew ? 'NEW' : 'Lv ' + d.lv; if (d.isNew) cls += ' new'; }
    const max = d.max || SV.LVMAX;
    const pips = (ch.t === 'w' || ch.t === 'wn' || ch.t === 'p' || ch.t === 'pn') ? `<span class="rg-stars">${Array.from({ length: max }, (_, j) => `<i class="${j < d.lv ? 'on' : ''}"></i>`).join('')}</span>` : '';
    const mix = ch.t === 'fuse' ? `<span class="rg-mix">${I('sv_' + d.a)}<em>+</em>${I('sv_' + d.b)}${d.star ? `<em class="rg-st">★${d.star > 1 ? '★' : ''}</em>` : ''}</span>` : ch.t === 'evo' ? `<span class="rg-mix">${I('sv_' + ch.id)}<em>+</em>${I('sv_' + SV.W[ch.id].pair)}</span>` : '';
    const ban = this.banMode ? (ch.t === 'wn' || ch.t === 'pn' ? ' bannable' : ' dim') : '';
    return `<button class="rg-card ${cls}${ban}" data-act="svPick" data-i="${i}"><span class="rg-ic">${I(ic, 44)}</span>
      <span><span class="rg-lv">${tag}</span><b>${esc(d.n)}${pips}</b>${mix}<small>${esc(d.d)}</small></span></button>`;
  },
  showPick() {
    const g = this.g, I = id => RpgArt.img('extra', id, 18);
    const cards = g.choices.map((ch, i) => this.cardHtml(ch, i)).join('');
    const tools = `<div class="rg-tools">
      <button class="rg-tool" data-act="svReroll" ${g.rer > 0 ? '' : 'disabled'}>${I('sv_reroll')}다시 뽑기 <b>${g.rer}</b></button>
      <button class="rg-tool" data-act="svSkip" ${g.skp > 0 ? '' : 'disabled'}>${I('sv_skip')}건너뛰기 <b>${g.skp}</b></button>
      ${g.bnh > 0 || this.banMode ? `<button class="rg-tool ${this.banMode ? 'on' : ''}" data-act="svBanish" ${this.banMode || g.choices.some(x => x.t === 'wn' || x.t === 'pn') ? '' : 'disabled'}>${I('sv_banish')}봉인 <b>${g.bnh}</b></button>` : ''}
      <button class="rg-tool cbx" data-act="svCombo" data-from="pick">${I('sv_dex')}조합표</button></div>`;
    const sub = this.banMode ? '봉인할 새 무기 · 보조 장비 카드를 눌러요 (이번 판에 다시 안 나와요)' : `Lv ${g.h.lv} · 하나를 골라요${TOUCH ? '' : ' (1 · 2 · 3 키)'}`;
    const fz = g.choices.some(x => x.t === 'fuse'), ev = g.choices.some(x => x.t === 'evo');
    this.modal(`<div class="rg-box rg-pick${this.banMode ? ' ban' : ''}"><h3>${fz ? '합체할 수 있어요!' : ev ? '진화할 수 있어요!' : '레벨 업!'}</h3><p>${sub}</p><div class="rg-cards">${cards}</div>${tools}${this.buildRow()}</div>`);
  },
  /** 판 도중 조합표 (v16.1): 도감에 등록한 것 + 이번 판에 가진 것만 보여요 (모르는 건 ?) · 지금 만들 수 있는 것부터 */
  showCombo(from) {
    const g = this.g; if (!g) return;
    const sv = Meta.cur('surv'), have = new Set((sv && sv.dex) || []);
    for (const w of g.w) { have.add('w:' + w.id); if (w.evo) have.add('e:' + w.id); if (w.fused) have.add('f:' + w.id); }
    for (const p of g.p) have.add('p:' + p.id);
    const W = id => g.w.find(x => x.id === id), Pp = id => g.p.find(x => x.id === id), made = id => g.w.some(x => x.id === id);
    const runMain = MetaCore.SV_MAIN.find(id => made(id) || (g.gone && g.gone.has(id))), other = id => SV.W[id] && SV.W[id].main && id !== runMain;   // 다른 주무기는 이번 판에 못 얻어요
    const ic = (key, s = 30) => RpgArt.img('extra', have.has(key) ? SurvArt.iconOf(key) : 'sv_q', s);
    const cell = (key, held, lvTxt) => `<span class="rg-cbi ${held ? 'have' : ''}">${ic(key)}${lvTxt ? `<b>${lvTxt}</b>` : ''}</span>`;
    const rows = [];
    for (const id of MetaCore.SV_E) {                                 // 진화: 무기 Lv5 + 짝 보조 장비
      const wd = SV.W[id], w = W(id), p = Pp(wd.pair), done = !!(w && w.evo), ready = !!(w && !w.evo && w.lv >= 5 && p);
      const away = other(id), st = done ? 3 : ready ? 2 : away ? 0 : w && p ? 1.5 : w || p ? 1 : 0, ek = 'e:' + id;
      const tip = done ? '진화했어요' : ready ? '레벨업 카드에 나와요!' : away ? `주무기가 ${esc(SV.nameOf(id))}일 때` : w ? (w.lv < 5 ? `${esc(SV.nameOf(id))} Lv5 까지 ${5 - w.lv}번 더` : '짝 보조 장비가 필요해요') : p ? '짝 무기가 필요해요' : '진화';
      rows.push({ st, html: `<div class="rg-cbr ${done ? 'done' : ready ? 'ready' : st >= 1 ? 'part' : ''}">${cell('w:' + id, !!w, w ? (w.evo ? '★' : 'Lv' + w.lv) : '')}<em>+</em>${cell('p:' + wd.pair, !!p, p ? 'Lv' + p.lv : '')}<em class="to">→</em>${cell(ek, done)}<span><b>${have.has(ek) ? esc(wd.evo) : '???'}</b><small>${tip}</small></span></div>` });
    }
    for (const f of SV.FUSE) {                                         // 합체: 두 무기 모두 Lv5
      const a = W(f.a), b = W(f.b), done = made(f.id), ready = !!(a && b && a.lv >= 5 && b.lv >= 5) && !done, fk = 'f:' + f.id, away = other(f.a) || other(f.b);
      const st = done ? 3 : ready ? 2 : away ? 0 : a && b ? 1.5 : a || b ? 1 : 0, lvOf = w => (w ? (w.evo ? '★' : 'Lv' + w.lv) : '');
      const tip = done ? '합체했어요' : ready ? '레벨업 카드에 나와요!' : away ? `주무기가 ${esc(SV.nameOf(other(f.a) ? f.a : f.b))}일 때` : a && b ? '둘 다 Lv5 까지 키워요' : a || b ? '짝 무기가 필요해요' : '합체';
      rows.push({ st, html: `<div class="rg-cbr f ${done ? 'done' : ready ? 'ready' : st >= 1 ? 'part' : ''}">${cell('w:' + f.a, !!a, lvOf(a))}<em>+</em>${cell('w:' + f.b, !!b, lvOf(b))}<em class="to">→</em>${cell(fk, done)}<span><b>${have.has(fk) ? esc(f.n) : '???'}</b><small>${tip}</small></span></div>` });
    }
    rows.sort((p, q) => (q.st === 3 ? -1 : q.st) - (p.st === 3 ? -1 : p.st));      // 만들 수 있는 것 → 짝을 다 가진 것 → 하나 가진 것 → 나머지 → 이미 만든 것
    const n = rows.filter(r => r.st >= 1 && r.st < 3).length;
    this.comboOn = true;
    this.modal(`<div class="rg-box rg-cbx"><h3>조합표</h3><p>${n ? `지금 가진 것으로 만들 수 있는 조합 <b>${n}</b>개 · 위에서부터` : '아직 짝을 가진 조합이 없어요'} · 모르는 건 ?</p>
      <div class="rg-cbl">${rows.map(r => r.html).join('')}</div>
      <div class="rg-btns"><button class="btn good" data-act="svComboX" data-from="${from === 'pause' ? 'pause' : 'pick'}">돌아가기</button></div></div>`);
  },
  comboClose(from) { this.comboOn = false; if (from === 'pause') this.leave(); else if (this.g && this.g.phase === 'pick') this.showPick(); else this.modal(null); },
  pick(i) {
    const g = this.g;
    if (!g || g.phase !== 'pick' || this.comboOn) return;
    if (this.banMode) {
      const ch = g.choices[i];
      if (!ch || (ch.t !== 'wn' && ch.t !== 'pn')) { toast('새 무기 · 새 보조 장비 카드만 봉인할 수 있어요'); return; }
      const n = SV.nameOf(ch.id);
      if (SV.banish(g, i)) { this.banMode = false; toast(`${n} 봉인! 이번 판에 다시 안 나와요`); if (typeof RpgAudio !== 'undefined') RpgAudio.ui('sell'); }
      this.showPick();
      return;
    }
    SV.choose(g, i);
    this.modal(null);
  },
  reroll() { const g = this.g; if (!g || !SV.reroll(g)) return; this.banMode = false; if (typeof RpgAudio !== 'undefined') RpgAudio.tick(); this.showPick(); },
  skip() { const g = this.g; if (!g || !SV.skip(g)) return; this.banMode = false; this.say('건너뛰고 체력을 조금 회복했어요', 1.4); this.modal(null); },
  banToggle() { const g = this.g; if (!g || (g.bnh <= 0 && !this.banMode)) return; this.banMode = !this.banMode; this.showPick(); },
  /* ── 보물 상자 룰렛 ── */
  showChest() {
    const g = this.g, ch = g.chest;
    if (!ch) { SV.closeChest(g); return; }
    const slots = ch.got.map((x, i) => `<div class="rg-roll-s" data-i="${i}"><span class="rg-roll-ic"><img class="ri" src="${RpgArt.url('extra', 'sv_q', 48)}" width="48" height="48" alt="" draggable="false"></span><small></small></div>`).join('');
    this.modal(`<div class="rg-box rg-chest ${ch.big ? 'big' : ''} n${ch.n}"><h3>${ch.big ? '황금 상자!' : '보물 상자!'}</h3>
      <div class="rg-chest-ic">${ch.big ? RpgArt.img('extra', 'sv_gchest', 88) : RpgArt.img('cur', 'chest', 88)}</div>
      <div class="rg-roll">${slots}</div><p class="rg-jack">${ch.n >= 5 ? '×5 대박!' : ch.n >= 3 ? '×3!' : ''}</p>
      <button class="btn good rg-chest-ok" data-act="svChestOk">건너뛰기</button></div>`);
    this.chestAnim(ch);
  },
  chestIcon(x) { return x.t === 'gold' ? 'sv_gold' : x.t === 'evo' ? 'sv_e_' + x.id : x.t === 'lb' ? ((this.g.w.find(w => w.id === x.id) || {}).evo ? 'sv_e_' : 'sv_') + x.id : 'sv_' + x.id; },
  chestLabel(x) { return x.t === 'gold' ? '동전 5개' : x.t === 'evo' ? `${x.n} 진화!` : x.t === 'fuse' ? `${x.n} 합체!` : x.t === 'lb' ? `${x.n} 한계 돌파` : `${x.n} Lv ${x.lv}`; },
  chestAnim(ch) {
    const m = $('#surv-modal'), els = [...m.querySelectorAll('.rg-roll-s')], A = typeof RpgAudio !== 'undefined' ? RpgAudio : null;
    const pool = [...Object.keys(SV.W), ...Object.keys(SV.P)].map(id => RpgArt.url('extra', 'sv_' + id, 48));
    const t0 = performance.now(), first = 750, gap = 430;
    this.chestDone = false;
    let lastSwap = 0;
    const reveal = (el, i) => {
      const x = ch.got[i]; el.dataset.done = '1'; el.classList.add('on', x.t === 'fuse' ? 'fuse' : x.t === 'evo' ? 'evo' : 'up');
      el.querySelector('img').src = RpgArt.url('extra', this.chestIcon(x), 48); el.querySelector('small').textContent = this.chestLabel(x);
      if (A) (x.t === 'fuse' || x.t === 'evo' ? A.evo() : A.pick());
    };
    const tick = () => {
      if (!this.modalOn || !this.g || this.g.phase !== 'chest') return;
      const t = performance.now() - t0; let done = 0;
      const swap = t - lastSwap > 70; if (swap) lastSwap = t;
      els.forEach((el, i) => {
        if (el.dataset.done) { done++; return; }
        if (t >= first + i * gap) { reveal(el, i); done++; }
        else if (swap && t > 200) { el.querySelector('img').src = pool[(Math.random() * pool.length) | 0]; if (A && i === done) A.tick(); }
      });
      if (done === els.length) {
        this.chestDone = true; m.querySelector('.rg-chest-ok').textContent = '받기';
        if (ch.n >= 3) { m.querySelector('.rg-box').classList.add('jack'); if (A && ch.n >= 5) A.jackpot(); }
        return;
      }
      this.chestRaf = requestAnimationFrame(tick);
    };
    tick();
  },
  chestOk() {
    const g = this.g; if (!g || g.phase !== 'chest') return;
    if (!this.chestDone) {                                           // 돌아가는 중에 누르면 한꺼번에 보여 줘요
      const m = $('#surv-modal'); cancelAnimationFrame(this.chestRaf || 0);
      m.querySelectorAll('.rg-roll-s').forEach((el, i) => { if (!el.dataset.done) { const x = g.chest.got[i]; el.dataset.done = '1'; el.classList.add('on'); el.querySelector('img').src = RpgArt.url('extra', this.chestIcon(x), 48); el.querySelector('small').textContent = this.chestLabel(x); } });
      if (g.chest.n >= 3) m.querySelector('.rg-box').classList.add('jack');
      m.querySelector('.rg-chest-ok').textContent = '받기'; this.chestDone = true; return;
    }
    SV.closeChest(g); this.modal(null);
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
    SV.revive(this.g);
    this.modal(null);
    this.say('다시 일어났어요!', 1.6);
  },
  /** 판 끝 (이겼거나 · 졌거나 · 그만두기) → 보상 */
  async finish(quit) {
    if (this.ended) return;
    this.ended = true;
    const g = this.g, res = SV.result(g, quit);
    this.modal(`<div class="rg-box rg-end"><h3>${res.clr ? '스테이지 클리어!' : '판 끝'}</h3><p>보상을 받는 중…</p></div>`);
    let r;
    try { r = await Meta.end('surv', this.run.id, res); } catch { r = { ok: false, why: 'timeout' }; }
    this.sent = true;
    if (this.over) return;
    const rw = r.ok ? r.rw : null, st = this.run.stage, D = MetaCore.DIFF[this.run.diff] || MetaCore.DIFF[2], next = rw && rw.clr && st < MetaCore.SV_STAGES;
    const I = (id, s = 30) => RpgArt.img('extra', id, s);
    const items = rw && rw.items && rw.items.length ? `<div class="rg-items">${rw.items.map(it => `<span class="rh-it r${it.r}">${RpgArt.img('item', it.id, 40)}<b>${MetaCore.RAR[it.r].n}</b></span>`).join('')}</div>` : '';
    const gain = r.gain && r.gain.ok && r.gain.xp ? `<p class="rg-xp">계정 경험치 +${r.gain.xp}${r.gain.best ? ' · 기록 갱신!' : ''}</p>` : '';
    // 무기별 피해
    const dm = Object.entries(g.dmgBy).filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1]), tot = dm.reduce((a, [, v]) => a + v, 0) || 1, top = dm.length ? dm[0][1] : 1;
    const icOf = id => { const w = g.w.find(x => x.id === id); return id === 'bomb' ? 'sv_bomb' : id === 'star' ? 'sv_staritem' : (w && w.evo ? 'sv_e_' : 'sv_') + id; };
    const short = v => (v >= 1e8 ? (v / 1e8).toFixed(1) + '억' : v >= 1e4 ? (v / 1e4).toFixed(1) + '만' : svFmt(v));
    const dmg = dm.length ? `<div class="rg-dmg"><small>무기별 피해</small><ul>${dm.slice(0, 7).map(([id, v]) => `<li>${I(icOf(id), 24)}<span>${esc(svName(id))}</span><i><i style="width:${Math.max(3, (v / top) * 100)}%"></i></i><b>${short(v)}</b><em>${Math.round((v / tot) * 100)}%</em></li>`).join('')}</ul></div>` : '';
    const dex = rw && rw.dex && rw.dex.length ? `<div class="rg-dex"><small>도감에 새로 등록${rw.dexGem ? ` · ${RpgArt.img('cur', 'gem', 14)}+${rw.dexGem}` : ''}</small><div>${rw.dex.map(k => I(SurvArt.iconOf(k))).join('')}</div></div>` : '';
    const unl = rw && rw.unlock && rw.unlock.length ? `<div class="rg-dex un"><small>다음 판부터 새로 나와요!</small><div>${rw.unlock.map(id => `<span>${I('sv_' + id, 28)}<b>${esc(SV.nameOf(id))}</b></span>`).join('')}</div></div>` : '';
    const hid = rw && rw.hid ? `<p class="rg-hid">${I('sv_' + SV.HID[rw.hid].id, 22)} 히든 무기 「${esc(SV.HID[rw.hid].n)}」를 찾았어요!</p>` : '';
    this.modal(`<div class="rg-box rg-end rg-result ${res.clr ? 'win' : ''}"><h3>${res.clr ? '스테이지 클리어!' : quit ? '그만뒀어요' : '아쉬워요!'}</h3>
      <p>스테이지 ${st} · ${esc(SV.STAGES[st - 1].n)} <span class="rg-diff" style="--dc:${D.c}">${D.n}</span>${rw && rw.first ? ' · <b class="rg-first">첫 클리어!</b>' : ''}</p>
      ${rw ? `<div class="rg-rw"><span>${RpgArt.img('cur', 'gold', 20)}+${svFmt(rw.gold)}</span>${rw.gem ? `<span>${RpgArt.img('cur', 'gem', 20)}+${rw.gem}</span>` : ''}</div>${items}` : `<p>${esc(Meta.why(r))}</p>`}
      <div class="rg-row four"><div><small>버틴 시간</small><b>${svTime(res.t)}</b></div><div><small>처치</small><b>${svFmt(res.k)}</b></div><div><small>레벨</small><b>${res.lv}</b></div><div><small>최고 콤보</small><b>${svFmt(g.comboMax)}</b></div></div>
      ${hid}${dmg}${dex}${unl}${gain}
      <div class="rg-btns"><button class="btn ghost" data-act="svHome">홈으로</button>${next ? '<button class="btn good" data-act="svNext">다음 스테이지</button>' : `<button class="btn good" data-act="svAgain">다시 도전</button>`}</div></div>`);
  },
  backHome(tab) {
    this.mode = 'home'; this.g = null; this.run = null; this.banMode = false;
    this.modal(null);
    $('#surv-play').classList.add('hidden');
    document.body.classList.remove('tarea');
    this.home.open(tab);
  },
  leave() {
    if (this.mode !== 'play' || !this.g || this.ended) return false;
    this.comboOn = false;
    this.modal(`<div class="rg-box rg-end"><h3>일시 정지</h3><p>그만두면 지금까지 주운 동전만큼 골드를 받아요. 스테이지는 깨지 못한 걸로 쳐요.</p>${this.buildRow()}
      <div class="rg-tools"><button class="rg-tool" data-act="svCombo" data-from="pause">${RpgArt.img('extra', 'sv_dex', 18)}조합표</button></div>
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
/** 다음 판 난이도 (지옥은 그 스테이지를 상으로 깨야 열려요) */
const svNextDiff = (stage, d) => { const s = Meta.cur('surv'); return d === 4 && !(s && (s.best[stage - 1] || 0) >= 3) ? 3 : d; };
Object.assign(ACT, {
  svPick: el => Surv.pick(+el.dataset.i),
  svReroll: () => Surv.reroll(),
  svSkip: () => Surv.skip(),
  svBanish: () => Surv.banToggle(),
  svChestOk: () => Surv.chestOk(),
  svRevive: () => Surv.revive(),
  svGiveUp: () => Surv.finish(false),
  svHome: () => Surv.backHome(),
  svAgain: () => { const s = Surv.run ? Surv.run.stage : 1, d = Surv.run ? Surv.run.diff : 2; Surv.backHome(); Surv.begin(s, svNextDiff(s, d)); },
  svNext: () => { const s = Surv.run ? Surv.run.stage + 1 : 1, d = Surv.run ? Surv.run.diff : 2; Surv.backHome(); Surv.home.stage = s; Surv.begin(s, svNextDiff(s, d)); },
  svResume: () => { Surv.comboOn = false; Surv.modal(null); },
  svCombo: el => Surv.showCombo(el.dataset.from),
  svComboX: el => Surv.comboClose(el.dataset.from),
  svQuit: () => Surv.finish(true),
});
window.addEventListener('resize', () => { if (S.screen === 'surv' && !Surv.over) { requestAnimationFrame(() => { RpgScreen.fit('surv'); Surv.resize(false); }); setTimeout(() => { RpgScreen.fit('surv'); Surv.resize(false); if (Surv.mode === 'home') Surv.home.render(); }, 250); } });
register('surv', {
  solo: () => Surv.start(),
  stop: () => {
    if (Surv.mode === 'play' && Surv.g && !Surv.ended && Surv.run) Meta.quit('surv', Surv.run.id, SV.result(Surv.g, true));   // 판 도중 화면을 떠나면: 지금까지 만큼
    Surv.over = true; Surv.mode = 'home'; Surv.joy = null; Surv.home.close(); cancelAnimationFrame(Surv.chestRaf || 0);
    document.body.classList.remove('tarea');
  },
  leave: () => Surv.leave(),
  key: e => {
    if (Surv.mode !== 'play' || !Surv.g || e.repeat) return;
    const ph = Surv.g.phase;
    if (Surv.comboOn) { if (e.code === 'Escape' || e.code === 'Enter') Surv.comboClose(ph === 'pick' ? 'pick' : 'pause'); return; }
    if (ph === 'pick') {
      if (/^Digit[1-3]$/.test(e.code)) Surv.pick(+e.code.slice(5) - 1);
      else if (e.code === 'KeyC') Surv.showCombo('pick');
      else if (e.code === 'KeyR') Surv.reroll();
      else if (e.code === 'KeyX') Surv.skip();
      else if (e.code === 'KeyB') Surv.banToggle();
    } else if (ph === 'chest' && (e.code === 'Enter' || e.code === 'Space')) Surv.chestOk();
  },
});
