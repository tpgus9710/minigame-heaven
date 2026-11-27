/* =====================================================================
 *  🧟 생존 특공대 규칙 (v15.0 · 탕탕특공대 방식) — 화면(js/surv.js) · 시험(tests/surv.test.js · 밸런스 봇)이 같이 써요
 *  · 1/60초씩 똑같이 흘러가요 (같은 씨앗 = 같은 판) · 화면은 g.ev(일어난 일)로 효과 · 소리를 내요
 *  · 이동만 조작해요. 무기는 저절로 쏴요. 적을 잡으면 경험치 보석 → 레벨업마다 3개 중 하나 고르기
 *  · 무기 4칸(장착한 주무기 + 3) · 보조 장비 4칸 · 무기 Lv5 + 짝 보조 장비 = 진화
 *  · 스테이지 시간이 다 되면 보스 등장 (둥근 울타리 안에서 싸워요) → 보스를 쓰러뜨리면 클리어
 * ===================================================================== */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./meta-core'));
  else root.SurvCore = factory(root.MetaCore);
})(typeof self !== 'undefined' ? self : this, function (MetaCore) {
  'use strict';
  const STEP = 1 / 60, TAU = Math.PI * 2;
  function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  const hyp = Math.hypot, clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  /* ═════════ 스테이지 ═════════ */
  const STAGES = [
    { n: '도시 공원', boss: 'king', pool: [['zombie', 6, 0], ['runner', 3, 0.15], ['brute', 1, 0.5]], r0: 1.1, r1: 3.6 },
    { n: '폐허 거리', boss: 'queen', pool: [['zombie', 6, 0], ['runner', 3, 0.1], ['spitter', 1.5, 0.3], ['brute', 1, 0.45]], r0: 1.3, r1: 3.9 },
    { n: '가을 숲', boss: 'spider', pool: [['zombie', 5, 0], ['runner', 3, 0], ['bomber', 1.5, 0.25], ['brute', 1, 0.4], ['spitter', 1, 0.5]], r0: 1.4, r1: 4.1 },
    { n: '사막 기지', boss: 'golem', pool: [['zombie', 5, 0], ['runner', 3, 0], ['spitter', 1.5, 0.15], ['bomber', 1.5, 0.3], ['brute', 1.2, 0.35]], r0: 1.5, r1: 4.3 },
    { n: '얼음 계곡', boss: 'reaper', pool: [['zombie', 5, 0], ['runner', 3.5, 0], ['brute', 1.4, 0.2], ['bomber', 1.6, 0.25], ['spitter', 1.6, 0.3]], r0: 1.6, r1: 4.5 },
    { n: '독안개 늪', boss: 'king', pool: [['zombie', 5, 0], ['runner', 3, 0], ['spitter', 2, 0], ['bomber', 1.6, 0.2], ['brute', 1.5, 0.25]], r0: 1.7, r1: 4.7 },
    { n: '화산 지대', boss: 'queen', pool: [['zombie', 5, 0], ['runner', 3.5, 0], ['bomber', 2, 0], ['brute', 1.6, 0.2], ['spitter', 2, 0.2]], r0: 1.8, r1: 4.9 },
    { n: '비밀 연구소', boss: 'spider', pool: [['zombie', 4.5, 0], ['runner', 3.5, 0], ['spitter', 2.2, 0], ['bomber', 2, 0.1], ['brute', 1.8, 0.15]], r0: 1.9, r1: 5.1 },
    { n: '수정 동굴', boss: 'golem', pool: [['zombie', 4.5, 0], ['runner', 3.8, 0], ['bomber', 2.2, 0], ['spitter', 2.2, 0.1], ['brute', 2, 0.1]], r0: 2.0, r1: 5.3 },
    { n: '붉은 달 도시', boss: 'reaper', pool: [['zombie', 4.5, 0], ['runner', 4, 0], ['spitter', 2.4, 0], ['bomber', 2.4, 0], ['brute', 2.2, 0.05]], r0: 2.1, r1: 5.5 },
  ];
  const BOSS_N = { king: '거대 좀비 왕', queen: '독 여왕', spider: '기계 거미', golem: '화염 골렘', reaper: '그림자 사신' };
  /** 밸런스 손잡이 (봇으로 맞췄어요 — 장비 수준별 클리어율) */
  const TUNE = { hp: 2.6, dmg: 1.5, g0: 0.45, g1: 1.25, boss: 22000, hpS: 1.37, dmgS: 1.16, xpA: 8, xpB: 5, rate: 1 };
  const HP_MUL = s => Math.pow(TUNE.hpS, s - 1), DMG_MUL = s => Math.pow(TUNE.dmgS, s - 1);
  const BOSS_HP = s => TUNE.boss * HP_MUL(s);

  /* ═════════ 적 ═════════ */
  const EN = {
    zombie: { hp: 10, spd: 36, dmg: 6, r: 11, xp: 1, kb: 1 },
    runner: { hp: 6, spd: 76, dmg: 5, r: 9, xp: 1, kb: 1.2 },
    brute: { hp: 60, spd: 29, dmg: 14, r: 19, xp: 4, kb: 0.3 },
    spitter: { hp: 16, spd: 34, dmg: 5, r: 12, xp: 2, kb: 1 },
    bomber: { hp: 14, spd: 58, dmg: 18, r: 12, xp: 2, kb: 1 },
  };

  /* ═════════ 무기 · 보조 장비 ═════════ */
  // 무기마다: 이름 · 레벨별 설명(다음 레벨) · 짝 보조 장비 · 진화 이름
  const W = {
    blaster: { n: '블래스터', main: true, pair: 'ammo', evo: '플라즈마 캐논', d: ['가까운 적에게 광선탄', '광선탄 +1', '피해 +25%', '광선탄 +1', '연사 +25%'], ed: '꿰뚫고 터지는 플라즈마탄 4발' },
    shotgun: { n: '산탄총', main: true, pair: 'ammo', evo: '드래곤 샷건', d: ['부채꼴 산탄 5발', '산탄 +1 · 넉백', '피해 +25%', '산탄 +2 · 더 넓게', '연사 +20%'], ed: '산탄 11발이 적을 꿰뚫어요' },
    saber: { n: '광선검', main: true, pair: 'ammo', evo: '쌍광선검', d: ['앞을 크게 베기', '범위 +15%', '피해 +25%', '앞뒤로 두 번 베기', '범위 +15% · 더 빨리'], ed: '한 바퀴 베기 + 검기 두 줄기' },
    launcher: { n: '유탄 발사기', main: true, pair: 'ammo', evo: '클러스터 폭탄', d: ['적 무리에 유탄', '폭발 범위 +20%', '유탄 +1', '피해 +25%', '유탄 +1'], ed: '터질 때 작은 폭탄 4개로 갈라져요' },
    drone: { n: '회전 드론', pair: 'fitness', evo: '수호 위성', d: ['내 주위를 도는 드론 2개', '피해 +25%', '드론 +1', '피해 +20% · 더 오래', '드론 +1'], ed: '드론 6개가 쉬지 않고 돌아요' },
    lightning: { n: '번개', pair: 'cube', evo: '뇌우', d: ['화면의 적 2마리에 번개', '번개 +1', '피해 +25%', '번개 +1', '번개 +1 · 피해 +20%'], ed: '번개가 옆 적에게 튀어요 · 6줄기' },
    saw: { n: '톱날', pair: 'sneaker', evo: '폭주 톱날', d: ['화면을 튕겨 다니는 톱날', '피해 +20%', '톱날 +1', '더 크게 · 피해 +20%', '톱날 +1'], ed: '커다란 톱날 3개가 계속 돌아다녀요' },
    rocket: { n: '로켓', pair: 'lens', evo: '미사일 폭격', d: ['적을 쫓는 로켓 2발', '피해 +20%', '로켓 +1', '폭발 범위 +20%', '로켓 +1 · 피해 +15%'], ed: '로켓 8발을 한꺼번에' },
    molotov: { n: '화염병', pair: 'fuel', evo: '불바다', d: ['불바다를 만드는 화염병', '화염병 +1', '불 범위 +20%', '피해 +20%', '화염병 +1 · 범위 +15%'], ed: '커다란 불바다 4개' },
  };
  const MAIN = ['blaster', 'shotgun', 'saber', 'launcher'];
  const SKILL = ['drone', 'lightning', 'saw', 'rocket', 'molotov'];
  const P = {
    ammo: { n: '탄약 강화', d: '모든 피해 +10%' },
    sneaker: { n: '운동화', d: '이동 속도 +8%' },
    fitness: { n: '체력 단련', d: '최대 체력 +10%' },
    cube: { n: '에너지 큐브', d: '무기 재사용 시간 −8%' },
    lens: { n: '확장 렌즈', d: '공격 범위 +10%' },
    fuel: { n: '연료 탱크', d: '지속 시간 +12%' },
  };
  const PAIR_OF = {}; for (const [id, w] of Object.entries(W)) if (!w.main) PAIR_OF[w.pair] = id;
  const MAXW = 4, MAXP = 4, LVMAX = 5;
  const xpNext = L => TUNE.xpA + TUNE.xpB * L;

  /* ═════════ 판 만들기 ═════════ */
  /** o: { stage, stats(meta-core stats), view: { w, h } (보이는 넓이, 게임 단위) } */
  function create(seed, o) {
    const s = clamp(o.stage | 0 || 1, 1, 10), st = o.stats || MetaCore.stats('surv', MetaCore.fresh('surv'));
    const R = rng(seed), def = STAGES[s - 1];
    const maxHp = Math.max(1, st.hp);
    const g = {
      seed, R, stage: s, def, t: 0, dur: MetaCore.SURV_DUR[s - 1], phase: 'play', view: o.view || { w: 400, h: 700 },
      h: { x: 0, y: 0, r: 11, hp: maxHp, maxHp, base: st, atk: st.atk, crit: 0.05 + (st.crit || 0), red: st.red || 0, heal: 1 + (st.heal || 0), xpMul: 1 + (st.xp || 0),
        spd: 105 * (1 + (st.spd || 0)), lv: 1, xp: 0, next: xpNext(1), face: 1, mx: 0, my: 0, hurtT: 0, inv: 0, magnet: 62, dead: false },
      w: [], p: [], en: [], sh: [], eb: [], gm: [], it: [], zn: [], orb: [],
      pending: 0, choices: null, chestPick: false, kills: 0, coins: 0, ev: [], nid: 1,
      spawnAcc: 0, evI: 0, nextMag: 70, boss: null, arena: null, revived: 0, clearT: 0,
      hpMul: HP_MUL(s), dmgMul: DMG_MUL(s) * TUNE.dmg, grid: new Map(),
    };
    g.events = [[0.17, 'rush'], [0.33, 'elite'], [0.45, 'ring'], [0.58, 'rush'], [0.66, 'elite2'], [0.78, 'ring'], [0.9, 'rush'], [0.95, 'elite']];
    addWeapon(g, st.wpn && W[st.wpn.id] ? st.wpn.id : 'blaster', Math.max(1, st.startLv || 1));
    return g;
  }
  const has = (g, id) => g.w.find(w => w.id === id);
  const hasP = (g, id) => g.p.find(p => p.id === id);
  const plv = (g, id) => { const p = hasP(g, id); return p ? p.lv : 0; };
  function addWeapon(g, id, lv = 1) { const w = { id, lv, evo: false, cd: 0.3 + g.w.length * 0.2, t: 0, on: true, ang: 0 }; g.w.push(w); return w; }
  /* 배수 */
  const dmgK = g => 1 + 0.1 * plv(g, 'ammo');
  const cdK = g => 1 - 0.08 * plv(g, 'cube');
  const areaK = g => 1 + 0.1 * plv(g, 'lens');
  const durK = g => 1 + 0.12 * plv(g, 'fuel');
  const ev = (g, k, a = 0, b = 0, c = 0, d = 0, e = 0) => { if (g.ev.length < 400) g.ev.push([k, a, b, c, d, e]); };

  /* ═════════ 격자 (가까운 적 찾기) ═════════ */
  const CELL = 48;
  const ckey = (cx, cy) => (cx + 4096) * 8192 + (cy + 4096);
  function buildGrid(g) {
    const G = g.grid; G.clear();
    for (const e of g.en) { if (e.dead) continue; const k = ckey(Math.floor(e.x / CELL), Math.floor(e.y / CELL)); let a = G.get(k); if (!a) G.set(k, a = []); a.push(e); }
  }
  function near(g, x, y, r, fn) {
    const x0 = Math.floor((x - r - 24) / CELL), x1 = Math.floor((x + r + 24) / CELL), y0 = Math.floor((y - r - 24) / CELL), y1 = Math.floor((y + r + 24) / CELL);
    for (let cx = x0; cx <= x1; cx++) for (let cy = y0; cy <= y1; cy++) {
      const a = g.grid.get(ckey(cx, cy)); if (!a) continue;
      for (const e of a) if (!e.dead && fn(e) === true) return true;
    }
    return false;
  }
  /** 가장 가까운 적 (최대 거리 r) */
  function nearest(g, x, y, r) {
    let best = null, bd = r * r;
    for (const e of g.en) { if (e.dead) continue; const d = (e.x - x) ** 2 + (e.y - y) ** 2; if (d < bd) { bd = d; best = e; } }
    return best;
  }
  /** 화면 안의 적 무작위 (n마리 · 겹치지 않게) */
  function onScreen(g, n) {
    const { w, h } = g.view, hx = g.h.x, hy = g.h.y, out = [];
    const list = g.en.filter(e => !e.dead && Math.abs(e.x - hx) < w / 2 + 10 && Math.abs(e.y - hy) < h / 2 + 10);
    for (let i = 0; i < n && list.length; i++) out.push(list.splice(Math.floor(g.R() * list.length), 1)[0]);
    return out;
  }

  /* ═════════ 적 만들기 ═════════ */
  function spawnEnemy(g, k, x, y, o = {}) {
    const b = EN[k], tk = TUNE.g0 + TUNE.g1 * clamp(g.t / g.dur, 0, 1.2);         // 판 처음엔 약하게 → 끝으로 갈수록 세게
    const e = { id: g.nid++, k, x, y, r: b.r, spd: b.spd * (1 + 0.02 * (g.stage - 1)) * (o.spd || 1), dmg: b.dmg * g.dmgMul * (o.dmgK || 1), xp: b.xp, kb: b.kb,
      hp: b.hp * TUNE.hp * g.hpMul * tk * (o.hpK || 1), vx: 0, vy: 0, hitCd: 0, flash: 0, dead: false, t: g.R() * 3, cd: 1 + g.R() * 2, elite: !!o.elite, face: 1, slow: 0 };
    if (o.elite) { e.r *= 1.55; e.xp *= 8; e.kb = 0.15; }
    e.maxHp = e.hp;
    g.en.push(e);
    return e;
  }
  /** 화면 바로 바깥 (보이는 사각형 둘레) 어딘가 */
  function edgePoint(g, pad = 40) {
    const { w, h } = g.view, hx = g.h.x, hy = g.h.y, R = g.R;
    const per = 2 * (w + h), u = R() * per;
    let x, y;
    if (u < w) { x = hx - w / 2 + u; y = hy - h / 2 - pad; }
    else if (u < w + h) { x = hx + w / 2 + pad; y = hy - h / 2 + (u - w); }
    else if (u < 2 * w + h) { x = hx + w / 2 - (u - w - h); y = hy + h / 2 + pad; }
    else { x = hx - w / 2 - pad; y = hy + h / 2 - (u - 2 * w - h); }
    return [x, y];
  }
  function pickType(g) {
    const f = g.t / g.dur, pool = g.def.pool.filter(p => f >= p[2]);
    const tot = pool.reduce((a, p) => a + p[1], 0); let x = g.R() * tot;
    for (const p of pool) { x -= p[1]; if (x < 0) return p[0]; }
    return pool[0][0];
  }
  const CAP = 230;
  function spawner(g) {
    if (g.boss) return;
    const f = clamp(g.t / g.dur, 0, 1), d = g.def;
    const rate = (d.r0 + (d.r1 - d.r0) * f) * (1 + 0.04 * (g.stage - 1)) * TUNE.rate * Math.min(1, 0.45 + g.t / 40);   // 처음 30초는 천천히
    g.spawnAcc += rate * STEP;
    while (g.spawnAcc >= 1) {
      g.spawnAcc -= 1;
      if (g.en.length >= CAP) continue;
      const k = pickType(g), [x, y] = edgePoint(g);
      const n = k === 'runner' && g.R() < 0.4 ? 3 : 1;           // 날쌘이는 가끔 무리로
      for (let i = 0; i < n; i++) spawnEnemy(g, k, x + (g.R() - 0.5) * 30, y + (g.R() - 0.5) * 30);
    }
    // 정해진 사건
    while (g.evI < g.events.length && f >= g.events[g.evI][0]) {
      const kind = g.events[g.evI][1]; g.evI++;
      if (kind === 'rush') {                                       // 한쪽에서 몰려오는 떼
        const a = g.R() * TAU, n = 14 + g.stage * 2, dist = Math.max(g.view.w, g.view.h) * 0.6 + 40;
        const cx = g.h.x + Math.cos(a) * dist, cy = g.h.y + Math.sin(a) * dist, px = -Math.sin(a), py = Math.cos(a);
        for (let i = 0; i < n; i++) { const o = (i - n / 2) * 18; const e = spawnEnemy(g, 'runner', cx + px * o + (g.R() - 0.5) * 20, cy + py * o + (g.R() - 0.5) * 20, { spd: 1.25 }); e.rush = [-Math.cos(a), -Math.sin(a)]; }
        ev(g, 'warn', 1);
      } else if (kind === 'ring') {                                 // 둘러싸기
        const n = 22 + g.stage * 2, rad = Math.max(g.view.w, g.view.h) * 0.55 + 20;
        for (let i = 0; i < n; i++) { const a = (i / n) * TAU; spawnEnemy(g, g.stage >= 4 && i % 4 === 0 ? 'brute' : 'zombie', g.h.x + Math.cos(a) * rad, g.h.y + Math.sin(a) * rad); }
        ev(g, 'warn', 2);
      } else {                                                       // 정예
        const ks = kind === 'elite2' ? ['brute', g.stage >= 2 ? 'spitter' : 'zombie'] : [g.stage >= 3 && g.evI > 4 ? 'bomber' : 'brute'];
        for (const k of ks) { const [x, y] = edgePoint(g, 20); spawnEnemy(g, k, x, y, { elite: true, hpK: k === 'brute' ? 18 : 30, dmgK: 1.4 }); }
        ev(g, 'warn', 3);
      }
    }
  }

  /* ═════════ 보스 ═════════ */
  function startBoss(g) {
    const k = g.def.boss, loop = g.stage > 5;
    for (const e of g.en) if (!e.dead) { e.dead = true; ev(g, 'poof', e.x, e.y, e.r); }
    g.en = []; g.eb = [];
    g.arena = { x: g.h.x, y: g.h.y, r: clamp(Math.min(g.view.w, g.view.h) / 2 + 40, 190, 250) };   // 화면에 거의 다 보이게
    const b = { id: g.nid++, k, boss: true, loop, x: g.h.x, y: g.h.y - 170, r: k === 'spider' ? 34 : k === 'queen' ? 30 : 36, spd: { king: 44, queen: 40, spider: 70, golem: 30, reaper: 40 }[k],
      hp: BOSS_HP(g.stage), dmg: 20 * g.dmgMul, xp: 0, kb: 0, vx: 0, vy: 0, hitCd: 0, flash: 0, dead: false, t: 0, cd: 2, cd2: 4, cd3: 6, face: 1, st: 'walk', stT: 0, slow: 0, ang: 0 };
    b.maxHp = b.hp;
    g.en.push(b); g.boss = b; g.phase = 'boss';
    ev(g, 'boss', b.x, b.y);
  }
  function bossThink(g, b) {
    const h = g.h, dx = h.x - b.x, dy = h.y - b.y, d = hyp(dx, dy) || 1, R = g.R, L = b.loop, A = g.arena;
    b.t += STEP; b.stT += STEP;
    const enr = b.hp < b.maxHp * 0.5 ? 1.25 : 1;                    // 체력이 반 아래면 조금 빨라져요
    b.cd -= STEP * enr; b.cd2 -= STEP * enr; b.cd3 -= STEP * enr;
    const chase = k => { b.x += (dx / d) * b.spd * k * STEP; b.y += (dy / d) * b.spd * k * STEP; };
    const ring = (n, spd, dmg, off = 0, r = 6, k = 'o') => { for (let i = 0; i < n; i++) { const a = off + (i / n) * TAU; shootE(g, b.x, b.y, Math.cos(a) * spd, Math.sin(a) * spd, dmg, r, k); } };
    const fan = (n, spread, spd, dmg, k = 'o') => { const a0 = Math.atan2(dy, dx); for (let i = 0; i < n; i++) { const a = a0 + (i - (n - 1) / 2) * spread; shootE(g, b.x, b.y, Math.cos(a) * spd, Math.sin(a) * spd, dmg, 6, k); } };
    const zone = (x, y, r, delay, dmg, kind, life = 0) => g.zn.push({ x, y, r, t: -delay, delay, dmg, kind, life, foe: true, hit: false });
    switch (b.k) {
      case 'king':
        if (b.st === 'walk') {
          chase(1);
          if (b.cd <= 0) { b.st = 'aim'; b.stT = 0; b.ang = Math.atan2(dy, dx); ev(g, 'tele', b.x, b.y, b.ang, 260); }
          if (b.cd2 <= 0) { b.cd2 = L ? 5 : 6.5; for (let i = 0; i < (L ? 8 : 6); i++) { const a = (i / 6) * TAU; spawnEnemy(g, 'zombie', b.x + Math.cos(a) * 60, b.y + Math.sin(a) * 60); } }
        } else if (b.st === 'aim') { if (b.stT > 0.85) { b.st = 'dash'; b.stT = 0; } }
        else if (b.st === 'dash') {
          b.x += Math.cos(b.ang) * 380 * STEP; b.y += Math.sin(b.ang) * 380 * STEP;
          if (b.stT > 0.68) { b.st = 'walk'; b.stT = 0; b.cd = L ? 2.6 : 3.4; if (L) ring(12, 130, 9 * g.dmgMul, R()); ev(g, 'stomp', b.x, b.y); if (L && !b.again) { b.again = true; b.st = 'aim'; b.ang = Math.atan2(h.y - b.y, h.x - b.x); ev(g, 'tele', b.x, b.y, b.ang, 260); } else b.again = false; }
        }
        break;
      case 'queen': {
        const want = 170;
        if (d > want + 20) chase(1); else if (d < want - 20) chase(-0.8);
        else { b.x += (-dy / d) * b.spd * 0.6 * STEP; b.y += (dx / d) * b.spd * 0.6 * STEP; }
        if (b.cd <= 0) { b.cd = L ? 2.1 : 2.7; ring(L ? 18 : 14, 95, 9 * g.dmgMul, b.t * 0.7, 6, 'p'); if (L) ring(18, 70, 9 * g.dmgMul, b.t * 0.7 + 0.17, 6, 'p'); }
        if (b.cd2 <= 0) { b.cd2 = 5.5; for (let i = 0; i < (L ? 6 : 4); i++) spawnEnemy(g, 'runner', b.x + (R() - 0.5) * 50, b.y + (R() - 0.5) * 50); }
        if (b.cd3 <= 0) { b.cd3 = L ? 5.5 : 7; for (let i = 0; i < 3; i++) zone(h.x + (R() - 0.5) * 120, h.y + (R() - 0.5) * 120, 44, 1.1, 7 * g.dmgMul, 'poison', 3.5); }
        break;
      }
      case 'spider': {
        b.ang += STEP * 0.55;
        const tx = A.x + Math.cos(b.ang) * (A.r - 60), ty = A.y + Math.sin(b.ang) * (A.r - 60), ex = tx - b.x, ey = ty - b.y, ed = hyp(ex, ey) || 1;
        b.x += (ex / ed) * Math.min(ed, b.spd * STEP * 1.5); b.y += (ey / ed) * Math.min(ed, b.spd * STEP * 1.5);
        if (b.cd <= 0) { b.cd = L ? 1.7 : 1.9; fan(L ? 6 : 5, 0.2, 160, 8 * g.dmgMul); }
        if (b.cd2 <= 0) { b.cd2 = L ? 3.8 : 4.2; for (let i = 0; i < (L ? 4 : 3); i++) zone(h.x + (R() - 0.5) * 160, h.y + (R() - 0.5) * 160, 46, 1.3, 16 * g.dmgMul, 'mine'); }
        break;
      }
      case 'golem':
        chase(1);
        if (b.cd <= 0) { b.cd = L ? 2.4 : 3.1; const n = L ? 5 : 3; for (let i = 0; i < n; i++) zone(h.x + (i ? (R() - 0.5) * 150 : 0), h.y + (i ? (R() - 0.5) * 150 : 0), 42, 1.0, 18 * g.dmgMul, 'pillar'); }
        if (b.cd2 <= 0) { b.cd2 = L ? 4 : 5; const a = Math.atan2(dy, dx); const f = shootE(g, b.x, b.y, Math.cos(a) * 120, Math.sin(a) * 120, 14 * g.dmgMul, 14, 'F'); f.split = L ? 10 : 8; f.life = 1.6; }
        break;
      case 'reaper':
        if (b.st === 'walk') {
          chase(0.8);
          if (b.cd <= 0) { b.st = 'warp'; b.stT = 0; const a = R() * TAU; b.tx = clamp(h.x + Math.cos(a) * 90, A.x - A.r + 40, A.x + A.r - 40); b.ty = clamp(h.y + Math.sin(a) * 90, A.y - A.r + 40, A.y + A.r - 40); ev(g, 'warp', b.tx, b.ty); }
          if (b.cd2 <= 0) { b.cd2 = L ? 4 : 5; for (let i = 0; i < (L ? 10 : 6); i++) { const a = (i / (L ? 10 : 6)) * TAU; const s = shootE(g, b.x, b.y, Math.cos(a) * 70, Math.sin(a) * 70, 8 * g.dmgMul, 8, 'S'); s.home = 1.6; s.life = 6; } }
        } else if (b.st === 'warp') {
          if (b.stT > 0.65) { b.x = b.tx; b.y = b.ty; b.st = 'swing'; b.stT = 0; b.ang = Math.atan2(h.y - b.y, h.x - b.x); ev(g, 'tele', b.x, b.y, b.ang, 125, 1); }
        } else if (b.st === 'swing') {
          if (b.stT > 0.6 && !b.swung) {
            b.swung = true;
            const hx = h.x - b.x, hy = h.y - b.y, hd = hyp(hx, hy), da = Math.abs(((Math.atan2(hy, hx) - b.ang + Math.PI * 3) % TAU) - Math.PI);
            if (hd < 125 + h.r && da < 1.05) hurtHero(g, 22 * g.dmgMul);
            ev(g, 'swing', b.x, b.y, b.ang, 125);
          }
          if (b.stT > 0.9) { b.swung = false; if (L && !b.again) { b.again = true; b.stT = 0.0; b.ang = Math.atan2(h.y - b.y, h.x - b.x); ev(g, 'tele', b.x, b.y, b.ang, 125, 1); } else { b.again = false; b.st = 'walk'; b.cd = L ? 2.6 : 3.2; } }
        }
        break;
    }
    // 울타리 안에
    const ax = b.x - A.x, ay = b.y - A.y, ad = hyp(ax, ay);
    if (ad > A.r - b.r) { b.x = A.x + (ax / ad) * (A.r - b.r); b.y = A.y + (ay / ad) * (A.r - b.r); }
    b.face = dx >= 0 ? 1 : -1;
  }

  /* ═════════ 탄 ═════════ */
  function shootE(g, x, y, vx, vy, dmg, r = 6, k = 'o') { const b = { x, y, vx, vy, dmg, r, k, life: 7, home: 0 }; if (g.eb.length < 400) g.eb.push(b); return b; }
  function shot(g, o) { const s = Object.assign({ pierce: 0, life: 1, r: 4, hit: null, kb: 40 }, o); if (g.sh.length < 500) g.sh.push(s); return s; }
  function hurtHero(g, dmg) {
    const h = g.h;
    if (h.inv > 0 || h.dead) return;
    dmg *= 1 - h.red;
    h.hp -= dmg; h.hurtT = 0.25;
    ev(g, 'hurt', h.x, h.y, dmg);
    if (h.hp <= 0) { h.hp = 0; h.dead = true; g.phase = 'dead'; ev(g, 'dead', h.x, h.y); }
  }
  /** 적에게 피해 */
  function hit(g, e, base, kb = 0, ax = 0, ay = 0) {
    if (e.dead) return 0;
    let dmg = base * dmgK(g);
    const crit = g.R() < g.h.crit;
    if (crit) dmg *= 1.6;
    e.hp -= dmg; e.flash = 0.09;
    if (kb && e.kb) { const d = hyp(ax, ay) || 1; e.vx += (ax / d) * kb * e.kb; e.vy += (ay / d) * kb * e.kb; }
    if (e.hp <= 0) kill(g, e);
    else if (g.R() < 0.25) ev(g, 'hit', e.x, e.y);
    return dmg;
  }
  function kill(g, e) {
    e.dead = true; g.kills++;
    ev(g, 'kill', e.x, e.y, e.r, e.boss ? 2 : e.elite ? 1 : 0);
    if (e.boss) {
      for (let i = 0; i < 25; i++) drop(g, 'coin', e.x + (g.R() - 0.5) * 120, e.y + (g.R() - 0.5) * 120);
      g.boss = null; g.phase = 'clear'; g.clearT = 0;
      for (const o of g.en) if (!o.dead && o !== e) { o.dead = true; ev(g, 'poof', o.x, o.y, o.r); }
      g.eb = []; g.zn = g.zn.filter(z => !z.foe);
      ev(g, 'clear');
      return;
    }
    // 경험치 보석
    const v = e.xp;
    if (v >= 8) { gem(g, e.x, e.y, 3, v); }
    else gem(g, e.x, e.y, v >= 4 ? 2 : v >= 2 ? 1 : 0, v);
    const R = g.R;
    if (e.elite) { for (let i = 0; i < 6; i++) drop(g, 'coin', e.x + (R() - 0.5) * 50, e.y + (R() - 0.5) * 50); drop(g, 'chest', e.x, e.y); if (R() < 0.5) drop(g, 'meat', e.x + 14, e.y); return; }
    const u = R();
    if (u < (e.k === 'brute' ? 0.1 : 0.03)) drop(g, 'coin', e.x, e.y);
    else if (u < 0.036) drop(g, 'meat', e.x, e.y);
    else if (u < 0.0385) drop(g, 'magnet', e.x, e.y);
    else if (u < 0.0405) drop(g, 'bomb', e.x, e.y);
    if (e.k === 'bomber' && !e.boomed) { e.boomed = true; boom(g, e.x, e.y, 40, 0, true); }
  }
  function gem(g, x, y, tier, v) {
    if (g.gm.length > 320) {                                        // 너무 많으면 가까운 보석에 합쳐요
      const o = g.gm[Math.floor(g.R() * g.gm.length)]; o.v += v; if (o.v >= 15) o.tier = Math.max(o.tier, 2); return;
    }
    g.gm.push({ x, y, v, tier: Math.min(2, tier), pull: false, vx: 0, vy: 0 });
  }
  function drop(g, k, x, y) { g.it.push({ k, x, y, pull: false, t: 0 }); }
  /** 폭발: 적에게(friendly) 또는 주인공에게 */
  function boom(g, x, y, r, dmg, foe = false) {
    ev(g, 'boom', x, y, r, foe ? 1 : 0);
    if (foe) { if (hyp(g.h.x - x, g.h.y - y) < r + g.h.r && dmg) hurtHero(g, dmg); return; }
    near(g, x, y, r, e => { if (hyp(e.x - x, e.y - y) < r + e.r) hit(g, e, dmg, 50, e.x - x, e.y - y); });
  }

  /* ═════════ 무기 쏘기 ═════════ */
  function fire(g, w) {
    const h = g.h, atk = h.atk, L = w.lv, E = w.evo, A = areaK(g);
    switch (w.id) {
      case 'blaster': {
        const t = nearest(g, h.x, h.y, 380); if (!t) { w.cd = 0.1; return; }
        const n = E ? 4 : [1, 2, 2, 3, 3][L - 1], k = E ? 1.45 : L >= 3 ? 1.25 : 1, a0 = Math.atan2(t.y - h.y, t.x - h.x);
        for (let i = 0; i < n; i++) { const a = a0 + (i - (n - 1) / 2) * 0.13; shot(g, { k: E ? 'plasma' : 'bolt', x: h.x, y: h.y, vx: Math.cos(a) * 540, vy: Math.sin(a) * 540, dmg: atk * k, pierce: E ? 2 : 0, life: 0.85, r: E ? 6 : 4, boom: E ? 30 : 0 }); }
        w.cd = (E ? 0.3 : L >= 5 ? 0.34 : 0.42) * cdK(g); ev(g, 'shot', 0); return;
      }
      case 'shotgun': {
        const t = nearest(g, h.x, h.y, 300); if (!t) { w.cd = 0.1; return; }
        const n = E ? 11 : [5, 6, 6, 8, 8][L - 1], sp = (E ? 0.95 : L >= 4 ? 0.9 : 0.7) * A, k = E ? 0.85 : L >= 3 ? 0.68 : 0.55, a0 = Math.atan2(t.y - h.y, t.x - h.x);
        for (let i = 0; i < n; i++) { const a = a0 + (i / (n - 1) - 0.5) * sp + (g.R() - 0.5) * 0.06, v = 520 + g.R() * 80; shot(g, { k: 'pellet', x: h.x, y: h.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, dmg: atk * k, pierce: E ? 3 : 0, life: 0.36, r: 4, kb: L >= 2 ? 90 : 45 }); }
        w.cd = (E ? 0.75 : L >= 5 ? 0.78 : 0.95) * cdK(g); ev(g, 'shot', 1); return;
      }
      case 'saber': {
        const t = nearest(g, h.x, h.y, 200);
        const a0 = t ? Math.atan2(t.y - h.y, t.x - h.x) : (h.face > 0 ? 0 : Math.PI);
        const R = (E ? 110 : 80 * (L >= 2 ? 1.15 : 1) * (L >= 5 ? 1.15 : 1)) * A, k = E ? 2.3 : L >= 3 ? 1.9 : 1.5;
        const arcs = E ? [[a0, Math.PI]] : L >= 4 ? [[a0, 1.35], [a0 + Math.PI, 1.35]] : [[a0, 1.35]];
        for (const [a, half] of arcs) {
          ev(g, 'slash', h.x, h.y, a, R, half);
          near(g, h.x, h.y, R, e => { const dx = e.x - h.x, dy = e.y - h.y; if (hyp(dx, dy) > R + e.r) return; const da = Math.abs(((Math.atan2(dy, dx) - a + Math.PI * 3) % TAU) - Math.PI); if (da <= half + 0.15) hit(g, e, atk * k, 70, dx, dy); });
        }
        if (E) for (const s of [-1, 1]) { const a = a0 + s * 0.25; shot(g, { k: 'wave', x: h.x, y: h.y, vx: Math.cos(a) * 380, vy: Math.sin(a) * 380, dmg: atk * 1.2, pierce: 99, life: 0.7, r: 16, kb: 30 }); }
        w.cd = (E ? 0.75 : L >= 5 ? 0.7 : 0.85) * cdK(g); ev(g, 'shot', 2); return;
      }
      case 'launcher': {
        const n = E ? 3 : [1, 1, 2, 2, 3][L - 1];
        const ts = onScreen(g, n); if (!ts.length) { w.cd = 0.15; return; }
        for (const t of ts) shot(g, { k: 'nade', x: h.x, y: h.y, tx: t.x + (g.R() - 0.5) * 20, ty: t.y + (g.R() - 0.5) * 20, sx: h.x, sy: h.y, fly: 0.45, ft: 0, dmg: atk * (E ? 2.1 : L >= 4 ? 2.1 : 1.7), r: 0, boom: (L >= 2 || E ? 76 : 62) * A, cluster: E, life: 9, vx: 0, vy: 0 });
        w.cd = (E ? 1.0 : 1.15) * cdK(g); ev(g, 'shot', 3); return;
      }
      case 'lightning': {
        const n = E ? 6 : [2, 3, 3, 4, 5][L - 1], k = E ? 1.9 : L >= 5 ? 1.9 : L >= 3 ? 1.6 : 1.3;
        const ts = onScreen(g, n); if (!ts.length) { w.cd = 0.2; return; }
        for (const t of ts) {
          ev(g, 'zap', t.x, t.y - 260, t.x, t.y);
          boom2(g, t.x, t.y, 30 * A, atk * k);
          if (E) { let src = t; const seen = new Set([t]); for (let j = 0; j < 2; j++) { let nx = null, nd = 120 * 120; near(g, src.x, src.y, 120, e => { if (seen.has(e)) return; const d = (e.x - src.x) ** 2 + (e.y - src.y) ** 2; if (d < nd) { nd = d; nx = e; } }); if (!nx) break; seen.add(nx); ev(g, 'zap', src.x, src.y, nx.x, nx.y); hit(g, nx, atk * k * 0.6); src = nx; } }
        }
        w.cd = (E ? 1.0 : 1.5) * cdK(g); ev(g, 'shot', 4); return;
      }
      case 'rocket': {
        const n = E ? 8 : [2, 2, 3, 3, 4][L - 1], k = E ? 2.2 : L >= 5 ? 2.0 : L >= 2 ? 1.7 : 1.4;
        const ts = onScreen(g, n); if (!ts.length) { w.cd = 0.2; return; }
        for (let i = 0; i < n; i++) { const t = ts[i % ts.length], a = -Math.PI / 2 + (i - (n - 1) / 2) * 0.35; shot(g, { k: 'rocket', x: h.x, y: h.y, vx: Math.cos(a) * 220, vy: Math.sin(a) * 220, dmg: atk * k, life: 3, r: 6, homeT: t, boom: (E ? 66 : L >= 4 ? 60 : 50) * A, spd: 330 }); }
        w.cd = (E ? 1.6 : 2.0) * cdK(g); ev(g, 'shot', 5); return;
      }
      case 'molotov': {
        const n = E ? 4 : [1, 2, 2, 2, 3][L - 1], r = (E ? 72 : L >= 5 ? 60 : L >= 3 ? 52 : 44) * A, k = E ? 0.62 : L >= 4 ? 0.42 : 0.34;
        const ts = onScreen(g, n);
        for (let i = 0; i < n; i++) { const t = ts[i], tx = t ? t.x : h.x + (g.R() - 0.5) * 220, ty = t ? t.y : h.y + (g.R() - 0.5) * 220; shot(g, { k: 'flask', x: h.x, y: h.y, sx: h.x, sy: h.y, tx, ty, fly: 0.5, ft: 0, life: 9, r: 0, vx: 0, vy: 0, pool: { r, dmg: atk * k, life: (E ? 4 : 3) * durK(g) } }); }
        w.cd = (E ? 2.0 : 2.6) * cdK(g); return;
      }
    }
  }
  /** 작은 범위 피해 (번개) */
  function boom2(g, x, y, r, dmg) { near(g, x, y, r, e => { if (hyp(e.x - x, e.y - y) < r + e.r) hit(g, e, dmg, 20, e.x - x, e.y - y); }); }
  /** 계속 붙어 있는 무기 (드론 · 톱날) */
  function keepers(g, w) {
    const h = g.h, atk = h.atk, L = w.lv, E = w.evo, A = areaK(g);
    if (w.id === 'drone') {
      const n = E ? 6 : [2, 2, 3, 3, 4][L - 1], rad = (E ? 88 : 72) * A, dr = (E ? 12 : 9) * A, k = E ? 1.25 : [0.6, 0.75, 0.75, 0.9, 1.0][L - 1];
      const onT = (L >= 4 ? 5 : 4) * durK(g), offT = 2.6 * cdK(g);
      w.t += STEP;
      if (!E) { if (w.on && w.t > onT) { w.on = false; w.t = 0; } else if (!w.on && w.t > offT) { w.on = true; w.t = 0; } } else w.on = true;
      w.ang += STEP * (E ? 3.6 : 3.2);
      w.pos = [];
      if (!w.on) return;
      for (let i = 0; i < n; i++) {
        const a = w.ang + (i / n) * TAU, x = h.x + Math.cos(a) * rad, y = h.y + Math.sin(a) * rad;
        w.pos.push([x, y, dr]);
        near(g, x, y, dr, e => { if (hyp(e.x - x, e.y - y) < dr + e.r && (e.dHit || 0) <= g.t) { e.dHit = g.t + 0.35; hit(g, e, atk * k, 80, e.x - h.x, e.y - h.y); } });
      }
      return;
    }
    if (w.id === 'saw') {
      const n = E ? 3 : [1, 1, 2, 2, 3][L - 1], sr = (E ? 22 : L >= 4 ? 16 : 13) * A, k = E ? 1.8 : [0.9, 1.1, 1.1, 1.3, 1.3][L - 1];
      if (!w.saws) w.saws = [];
      w.t += STEP;
      const life = 4 * durK(g), rest = 2.4 * cdK(g);
      if (!E && w.saws.length && w.t > life) { w.saws = []; w.t = 0; w.resting = true; }
      if (w.resting && w.t > rest) { w.resting = false; w.t = 0; }
      if (!w.resting && w.saws.length < n) { const a = g.R() * TAU; w.saws.push({ x: h.x, y: h.y, vx: Math.cos(a) * 300, vy: Math.sin(a) * 300, a: 0 }); }
      const { w: vw, h: vh } = g.view;
      for (const s of w.saws) {
        s.x += s.vx * STEP; s.y += s.vy * STEP; s.a += STEP * 14;
        const l = h.x - vw / 2 + sr, r = h.x + vw / 2 - sr, t = h.y - vh / 2 + sr, b = h.y + vh / 2 - sr;
        if (s.x < l) { s.x = l; s.vx = Math.abs(s.vx); } else if (s.x > r) { s.x = r; s.vx = -Math.abs(s.vx); }
        if (s.y < t) { s.y = t; s.vy = Math.abs(s.vy); } else if (s.y > b) { s.y = b; s.vy = -Math.abs(s.vy); }
        near(g, s.x, s.y, sr, e => { if (hyp(e.x - s.x, e.y - s.y) < sr + e.r && (e.sHit || 0) <= g.t) { e.sHit = g.t + 0.3; hit(g, e, atk * k, 60, e.x - s.x, e.y - s.y); } });
      }
      w.r = sr;
    }
  }

  /* ═════════ 한 걸음 ═════════ */
  function step(g, inp) {
    g.ev.length = 0;
    if (g.phase === 'pick' || g.phase === 'dead' || g.phase === 'won') return;
    g.t += STEP;
    const h = g.h;
    if (g.phase === 'clear') { g.clearT += STEP; collect(g, true); if (g.clearT > 2.2) { g.phase = 'won'; ev(g, 'won'); } return; }
    if (g.phase === 'play') { spawner(g); if (g.t >= g.dur && !g.boss) startBoss(g); }
    if (g.t >= g.nextMag && !g.boss) { g.nextMag += 70; const a = g.R() * TAU; drop(g, 'magnet', h.x + Math.cos(a) * 140, h.y + Math.sin(a) * 140); }
    // 주인공
    let mx = inp ? inp.mx || 0 : 0, my = inp ? inp.my || 0 : 0;
    const ml = hyp(mx, my); if (ml > 1) { mx /= ml; my /= ml; }
    const spd = h.spd * (1 + 0.08 * plv(g, 'sneaker'));
    h.x += mx * spd * STEP; h.y += my * spd * STEP; h.mx = mx; h.my = my;
    if (Math.abs(mx) > 0.1) h.face = mx > 0 ? 1 : -1;
    if (g.arena) { const A = g.arena, dx = h.x - A.x, dy = h.y - A.y, d = hyp(dx, dy); if (d > A.r - h.r) { h.x = A.x + (dx / d) * (A.r - h.r); h.y = A.y + (dy / d) * (A.r - h.r); } }
    h.hurtT = Math.max(0, h.hurtT - STEP); h.inv = Math.max(0, h.inv - STEP);
    // 무기
    buildGrid(g);
    for (const w of g.w) {
      if (w.id === 'drone' || w.id === 'saw') { keepers(g, w); continue; }
      w.cd -= STEP;
      if (w.cd <= 0) fire(g, w);
    }
    // 내 탄
    for (const s of g.sh) {
      s.life -= STEP;
      if (s.k === 'nade' || s.k === 'flask') {
        s.ft += STEP; const f = Math.min(1, s.ft / s.fly);
        s.x = s.sx + (s.tx - s.sx) * f; s.y = s.sy + (s.ty - s.sy) * f; s.z = Math.sin(f * Math.PI) * 50;
        if (f >= 1) {
          s.life = 0;
          if (s.k === 'nade') { boom(g, s.x, s.y, s.boom, s.dmg); if (s.cluster) for (let i = 0; i < 4; i++) { const a = (i / 4) * TAU + 0.4; boom(g, s.x + Math.cos(a) * 46, s.y + Math.sin(a) * 46, 40, s.dmg * 0.7); } }
          else { g.zn.push({ x: s.x, y: s.y, r: s.pool.r, t: 0, delay: 0, dmg: s.pool.dmg, kind: 'fire', life: s.pool.life, foe: false, tick: 0 }); ev(g, 'boom', s.x, s.y, 20, 2); }
        }
        continue;
      }
      if (s.k === 'rocket') {
        let t = s.homeT; if (!t || t.dead) t = s.homeT = nearest(g, s.x, s.y, 400);
        if (t) { const a = Math.atan2(t.y - s.y, t.x - s.x), c = Math.atan2(s.vy, s.vx); let da = ((a - c + Math.PI * 3) % TAU) - Math.PI; da = clamp(da, -7 * STEP, 7 * STEP); const v = Math.min(s.spd, hyp(s.vx, s.vy) + 600 * STEP); s.vx = Math.cos(c + da) * v; s.vy = Math.sin(c + da) * v; }
      }
      s.x += s.vx * STEP; s.y += s.vy * STEP;
      if (s.life <= 0) { if (s.k === 'rocket') boom(g, s.x, s.y, s.boom, s.dmg); continue; }
      near(g, s.x, s.y, s.r, e => {
        if (s.life <= 0) return true;
        if (hyp(e.x - s.x, e.y - s.y) >= e.r + s.r) return;
        if (s.hit && s.hit.has(e.id)) return;
        if (s.k === 'rocket') { boom(g, s.x, s.y, s.boom, s.dmg); s.life = 0; return true; }
        hit(g, e, s.dmg, s.kb, s.vx, s.vy);
        if (s.boom) boom(g, s.x, s.y, s.boom, s.dmg * 0.5);
        if (s.pierce > 0) { s.pierce--; (s.hit || (s.hit = new Set())).add(e.id); s.dmg *= 0.85; return; }
        s.life = 0; return true;
      });
    }
    g.sh = g.sh.filter(s => s.life > 0);
    // 적
    const R = g.R;
    for (const e of g.en) {
      if (e.dead) continue;
      e.flash = Math.max(0, e.flash - STEP); e.hitCd = Math.max(0, e.hitCd - STEP);
      if (e.boss) { bossThink(g, e); }
      else {
        const dx = h.x - e.x, dy = h.y - e.y, d = hyp(dx, dy) || 1;
        let sp = e.spd;
        if (e.k === 'spitter') {
          e.cd -= STEP;
          if (d < 190) sp = -e.spd * 0.6; else if (d < 230) sp = 0;
          if (e.cd <= 0 && d < 330) { e.cd = 2.6 + R(); shootE(g, e.x, e.y, (dx / d) * 112, (dy / d) * 112, 8 * g.dmgMul * (e.elite ? 1.5 : 1), e.elite ? 9 : 6, 'g'); if (e.elite) for (const s of [-0.25, 0.25]) { const a = Math.atan2(dy, dx) + s; shootE(g, e.x, e.y, Math.cos(a) * 112, Math.sin(a) * 112, 8 * g.dmgMul * 1.5, 7, 'g'); } }
        }
        if (e.k === 'bomber' && d < 36 + h.r && !e.fuse) e.fuse = 0.7;
        if (e.fuse) { e.fuse -= STEP; sp *= 0.25; if (e.fuse <= 0) { e.boomed = true; e.dead = true; g.kills++; boom(g, e.x, e.y, 58 * (e.elite ? 1.4 : 1), e.dmg, true); ev(g, 'kill', e.x, e.y, e.r, 0); gem(g, e.x, e.y, 1, e.xp); continue; } }
        if (e.rush) { e.x += e.rush[0] * sp * STEP; e.y += e.rush[1] * sp * STEP; e.t += STEP; if (e.t > 9) e.rush = null; }
        else { e.x += (dx / d) * sp * STEP; e.y += (dy / d) * sp * STEP; }
        e.face = dx >= 0 ? 1 : -1;
        // 너무 멀어진 적은 화면 근처로 다시 (따라오지 못하고 길게 늘어지지 않게)
        if (d > Math.max(g.view.w, g.view.h) * 1.4 && !e.elite) { const [x, y] = edgePoint(g); e.x = x; e.y = y; e.rush = null; }
      }
      // 넉백
      if (e.vx || e.vy) { e.x += e.vx * STEP; e.y += e.vy * STEP; e.vx *= 0.86; e.vy *= 0.86; if (Math.abs(e.vx) + Math.abs(e.vy) < 2) e.vx = e.vy = 0; }
      // 닿으면 피해
      const cd = hyp(h.x - e.x, h.y - e.y);
      if (cd < e.r + h.r - 2 && e.hitCd <= 0 && !(e.k === 'bomber' && !e.elite)) { e.hitCd = 0.6; hurtHero(g, e.boss ? e.dmg : e.dmg * (e.elite ? 1 : 1)); }
    }
    // 서로 밀기 (겹치지 않게 · 가볍게)
    for (const e of g.en) {
      if (e.dead || e.boss) continue;
      near(g, e.x, e.y, e.r, o => {
        if (o === e || o.dead || o.boss) return;
        const dx = e.x - o.x, dy = e.y - o.y, d = hyp(dx, dy), m = (e.r + o.r) * 0.82;
        if (d > 0 && d < m) { const p = (m - d) * 0.25 / d; e.x += dx * p; e.y += dy * p; o.x -= dx * p; o.y -= dy * p; }
      });
    }
    if (g.en.some(e => e.dead)) g.en = g.en.filter(e => !e.dead);
    // 적 탄
    for (const b of g.eb) {
      b.life -= STEP;
      if (b.home) { const a = Math.atan2(h.y - b.y, h.x - b.x), c = Math.atan2(b.vy, b.vx), v = hyp(b.vx, b.vy); let da = ((a - c + Math.PI * 3) % TAU) - Math.PI; da = clamp(da, -b.home * STEP, b.home * STEP); b.vx = Math.cos(c + da) * v; b.vy = Math.sin(c + da) * v; }
      b.x += b.vx * STEP; b.y += b.vy * STEP;
      if (b.split && b.life <= 0) { for (let i = 0; i < b.split; i++) { const a = (i / b.split) * TAU; shootE(g, b.x, b.y, Math.cos(a) * 120, Math.sin(a) * 120, b.dmg * 0.6, 6, 'f'); } ev(g, 'boom', b.x, b.y, 30, 1); }
      if (hyp(b.x - h.x, b.y - h.y) < b.r + h.r - 3) { hurtHero(g, b.dmg); b.life = 0; }
      if (g.arena && hyp(b.x - g.arena.x, b.y - g.arena.y) > g.arena.r + 30) b.life = 0;
    }
    g.eb = g.eb.filter(b => b.life > 0);
    // 바닥 (불바다 · 독 · 지뢰 · 불기둥)
    for (const z of g.zn) {
      z.t += STEP;
      if (z.t < 0) continue;
      if (z.foe) {
        if (z.kind === 'poison') { z.tick = (z.tick || 0) - STEP; if (z.tick <= 0 && hyp(h.x - z.x, h.y - z.y) < z.r + h.r - 4) { z.tick = 0.5; hurtHero(g, z.dmg); } }
        else if (!z.hit) { z.hit = true; boom(g, z.x, z.y, z.r, z.dmg, true); }
      } else {
        z.tick -= STEP;
        if (z.tick <= 0) { z.tick = 0.25; near(g, z.x, z.y, z.r, e => { if (hyp(e.x - z.x, e.y - z.y) < z.r + e.r * 0.5) hit(g, e, z.dmg); }); }
      }
    }
    g.zn = g.zn.filter(z => (z.foe && z.kind !== 'poison' ? z.t < 0.35 : z.t < z.life));
    collect(g, false);
  }
  /** 보석 · 아이템 줍기 */
  function collect(g, all) {
    const h = g.h, mag = h.magnet;
    for (const m of g.gm) {
      const dx = h.x - m.x, dy = h.y - m.y, d = hyp(dx, dy);
      if (!m.pull && (d < mag || all)) m.pull = true;
      if (m.pull) {
        const v = Math.max(260, 900 - d);
        m.x += (dx / (d || 1)) * Math.min(d, v * STEP); m.y += (dy / (d || 1)) * Math.min(d, v * STEP);
        if (d < h.r + 4) { m.got = true; addXp(g, m.v); }
      }
    }
    if (g.gm.some(m => m.got)) { g.gm = g.gm.filter(m => !m.got); ev(g, 'xp'); }
    for (const it of g.it) {
      it.t += STEP;
      const dx = h.x - it.x, dy = h.y - it.y, d = hyp(dx, dy);
      if (!it.pull && (d < (it.k === 'coin' ? mag : 34) || (all && it.k === 'coin'))) it.pull = true;
      if (it.pull) { const v = 420; it.x += (dx / (d || 1)) * Math.min(d, v * STEP); it.y += (dy / (d || 1)) * Math.min(d, v * STEP); }
      if (d < h.r + 6) {
        it.got = true;
        if (it.k === 'coin') { g.coins++; ev(g, 'coin', it.x, it.y); }
        else if (it.k === 'meat') { const a = h.maxHp * 0.3 * h.heal; h.hp = Math.min(h.maxHp, h.hp + a); ev(g, 'heal', h.x, h.y, a); }
        else if (it.k === 'magnet') { for (const m of g.gm) m.pull = true; ev(g, 'pick', 0); }
        else if (it.k === 'bomb') { ev(g, 'bigboom', h.x, h.y); for (const e of g.en) if (!e.dead && Math.abs(e.x - h.x) < g.view.w / 2 + 20 && Math.abs(e.y - h.y) < g.view.h / 2 + 20) hit(g, e, e.boss ? h.atk * 6 : 1e9); }
        else if (it.k === 'chest') { g.pending++; g.chestPick = true; ev(g, 'pick', 1); }
      }
    }
    if (g.it.some(i => i.got)) g.it = g.it.filter(i => !i.got);
    if (g.pending > 0 && g.phase !== 'pick' && g.phase !== 'dead' && g.phase !== 'clear' && g.phase !== 'won') openPick(g);
  }
  function addXp(g, v) {
    const h = g.h;
    h.xp += v * h.xpMul;
    while (h.xp >= h.next) { h.xp -= h.next; h.lv++; h.next = xpNext(h.lv); g.pending++; ev(g, 'lvl', h.lv); }
  }

  /* ═════════ 레벨업 고르기 ═════════ */
  function options(g) {
    const o = [];
    for (const w of g.w) {
      const pr = W[w.id].pair;
      if (!w.evo && w.lv >= LVMAX && hasP(g, pr)) o.push({ t: 'evo', id: w.id, wt: 100 });
      else if (!w.evo && w.lv < LVMAX) o.push({ t: 'w', id: w.id, wt: w === g.w[0] ? 3.4 : 3 });
    }
    if (g.w.length < MAXW) for (const id of SKILL) if (!has(g, id)) o.push({ t: 'wn', id, wt: 2.2 });
    for (const p of g.p) if (p.lv < LVMAX) o.push({ t: 'p', id: p.id, wt: 2.4 });
    if (g.p.length < MAXP) for (const id of Object.keys(P)) if (!hasP(g, id)) o.push({ t: 'pn', id, wt: PAIR_OF[id] && has(g, PAIR_OF[id]) ? 2.2 : (id === 'ammo' ? 2 : 1.3) });
    return o;
  }
  function openPick(g) {
    const o = options(g), out = [];
    const evo = o.filter(x => x.t === 'evo');
    out.push(...evo.slice(0, 2));
    const rest = o.filter(x => x.t !== 'evo');
    while (out.length < 3 && rest.length) {
      const tot = rest.reduce((a, x) => a + x.wt, 0); let u = g.R() * tot, i = 0;
      for (; i < rest.length; i++) { u -= rest[i].wt; if (u < 0) break; }
      out.push(rest.splice(Math.min(i, rest.length - 1), 1)[0]);
    }
    if (!out.length) out.push({ t: 'gold' }, { t: 'heal' });
    g.choices = out; g.phase = 'pick';
  }
  /** 고르기: i번째 카드 */
  function choose(g, i) {
    if (g.phase !== 'pick' || !g.choices) return false;
    const c = g.choices[clamp(i | 0, 0, g.choices.length - 1)], h = g.h;
    if (c.t === 'evo') { const w = has(g, c.id); w.evo = true; ev(g, 'evo', c.id); }
    else if (c.t === 'w') has(g, c.id).lv++;
    else if (c.t === 'wn') addWeapon(g, c.id);
    else if (c.t === 'p' || c.t === 'pn') {
      let p = hasP(g, c.id); if (!p) { p = { id: c.id, lv: 0 }; g.p.push(p); }
      p.lv++;
      if (c.id === 'fitness') { const old = h.maxHp; h.maxHp = h.base.hp * (1 + 0.1 * p.lv); h.hp += h.maxHp - old; }
    } else if (c.t === 'gold') { g.coins += 3; }
    else if (c.t === 'heal') { h.hp = Math.min(h.maxHp, h.hp + h.maxHp * 0.3); }
    g.pending = Math.max(0, g.pending - 1); g.choices = null; g.chestPick = false;
    g.phase = g.boss ? 'boss' : 'play';
    if (g.pending > 0) openPick(g);
    return true;
  }
  /** 다음 레벨 설명 */
  function describe(g, c) {
    if (c.t === 'evo') return { n: W[c.id].evo, d: W[c.id].ed, lv: 0, evo: true };
    if (c.t === 'w' || c.t === 'wn') { const w = has(g, c.id), lv = w ? w.lv + 1 : 1; return { n: W[c.id].n, d: W[c.id].d[lv - 1] + (lv === LVMAX ? ` · 진화: ${P[W[c.id].pair].n} 필요` : ''), lv, isNew: !w }; }
    if (c.t === 'p' || c.t === 'pn') { const p = hasP(g, c.id), lv = p ? p.lv + 1 : 1, pw = PAIR_OF[c.id]; return { n: P[c.id].n, d: P[c.id].d + (pw ? ` · ${W[pw].n} 진화 재료` : c.id === 'ammo' ? ' · 주무기 진화 재료' : ''), lv, isNew: !p }; }
    if (c.t === 'gold') return { n: '골드 주머니', d: '동전 3개', lv: 0 };
    return { n: '응급 키트', d: '체력 30% 회복', lv: 0 };
  }
  /** 부활: 체력 반 · 둘레 적 정리 · 잠깐 무적 */
  function revive(g) {
    if (g.phase !== 'dead') return false;
    const h = g.h; h.dead = false; h.hp = h.maxHp * 0.5; h.inv = 2.5; g.revived++;
    for (const e of g.en) if (!e.dead && !e.boss && hyp(e.x - h.x, e.y - h.y) < 220) { e.dead = true; ev(g, 'poof', e.x, e.y, e.r); }
    g.eb = [];
    g.phase = g.boss ? 'boss' : 'play';
    ev(g, 'heal', h.x, h.y, h.hp);
    return true;
  }
  /** 서버에 보낼 결과 */
  const result = (g, quit) => ({ t: Math.round(Math.min(g.t, g.dur + 900) * 10) / 10, k: g.kills, c: g.coins, clr: g.phase === 'won' || (g.phase === 'clear'), lv: g.h.lv, quit: !!quit });

  return { TUNE, STEP, STAGES, BOSS_N, EN, W, P, MAIN, SKILL, MAXW, MAXP, LVMAX, HP_MUL, DMG_MUL, BOSS_HP, xpNext,
    create, step, choose, describe, revive, result, options, rng };
});
