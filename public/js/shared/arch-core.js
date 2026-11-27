/* =====================================================================
 *  🏹 궁수 던전 규칙 (v15.0 · 궁수의 전설 방식) — 화면(js/archer.js) · 밸런스 봇이 같이 써요
 *  · 방 하나 = 480 × 720 (세로). 적을 다 잡으면 위쪽 문이 열려요 → 문으로 들어가면 다음 방
 *  · 움직이는 동안엔 못 쏘고, 멈추면 가장 가까운 적에게 저절로 화살 (바위 뒤 적보다 보이는 적 먼저)
 *  · 바위: 사람 · 화살 모두 막아요 / 물: 사람만 막고 화살은 지나가요 (날아다니는 적은 둘 다 지나가요)
 *  · 스테이지 = 방 10개: 1~3 전투 · 4 정예 · 5 천사(4번 방을 안 맞고 깨면 악마) · 6~9 전투 · 10 보스
 *  · 경험치 구슬은 방을 깨면 한꺼번에 모여요 → 레벨업마다 어빌리티 3개 중 하나
 * ===================================================================== */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./meta-core'));
  else root.ArchCore = factory(root.MetaCore);
})(typeof self !== 'undefined' ? self : this, function (MetaCore) {
  'use strict';
  const STEP = 1 / 60, TAU = Math.PI * 2, RW = 480, RH = 720, CELL = 40, COLS = 12, ROWS = 18;
  function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  const hyp = Math.hypot, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const TUNE = { hp: 1.7, dmg: 1.5, hpS: 1.32, dmgS: 1.14, boss: 2600, xpA: 6, xpB: 3, aspd: 1.3 };
  const HP_MUL = s => Math.pow(TUNE.hpS, s - 1), DMG_MUL = s => Math.pow(TUNE.dmgS, s - 1);

  /* ═════════ 스테이지 ═════════ */
  const STAGES = [
    { n: '푸른 초원', boss: 'golem', pool: ['slime', 'bat', 'plant'] },
    { n: '모래 신전', boss: 'lord', pool: ['slime', 'skel', 'wolf'] },
    { n: '얼음 동굴', boss: 'dragon', pool: ['bat', 'mage', 'turtle'] },
    { n: '독 늪지', boss: 'king', pool: ['plant', 'shroom', 'slime', 'spider'] },
    { n: '불의 산', boss: 'wizard', pool: ['wolf', 'mage', 'turtle'] },
    { n: '유령 성', boss: 'golem', pool: ['ghost', 'skel', 'bat'] },
    { n: '수정 광산', boss: 'lord', pool: ['mage', 'spider', 'plant'] },
    { n: '하늘 정원', boss: 'dragon', pool: ['bat', 'wolf', 'skel'] },
    { n: '지하 묘지', boss: 'king', pool: ['ghost', 'skel', 'shroom', 'turtle'] },
    { n: '마왕성', boss: 'wizard', pool: ['skel', 'mage', 'wolf', 'ghost', 'turtle'] },
  ];
  const BOSS_N = { golem: '바위 골렘', lord: '해골 군주', dragon: '화염 용', king: '슬라임 왕', wizard: '어둠 마법사' };
  const ROOM_KIND = ['fight', 'fight', 'fight', 'elite', 'angel', 'fight', 'fight', 'fight', 'fight', 'boss'];
  /* ═════════ 적 ═════════ */
  const EN = {
    slime: { hp: 60, spd: 170, dmg: 14, r: 13, xp: 2 },
    bat: { hp: 40, spd: 75, dmg: 10, r: 11, xp: 2, fly: true },
    skel: { hp: 70, spd: 40, dmg: 16, r: 12, xp: 3 },
    mage: { hp: 70, spd: 0, dmg: 13, r: 12, xp: 3 },
    plant: { hp: 110, spd: 0, dmg: 12, r: 15, xp: 3 },
    wolf: { hp: 85, spd: 70, dmg: 18, r: 14, xp: 3 },
    turtle: { hp: 170, spd: 28, dmg: 20, r: 16, xp: 4 },
    ghost: { hp: 60, spd: 46, dmg: 13, r: 12, xp: 3, fly: true, phase: true },
    shroom: { hp: 80, spd: 0, dmg: 11, r: 13, xp: 3 },
    spider: { hp: 35, spd: 110, dmg: 9, r: 10, xp: 2 },
  };
  /* ═════════ 어빌리티 ═════════ */
  const AB = {
    multi: { n: '멀티샷', d: '화살을 한 번 더 쏴요 (피해 −10%)', max: 3 },
    front: { n: '전방 화살 +1', d: '나란히 한 발 더 (피해 −18%)', max: 3 },
    diag: { n: '사선 화살', d: '양옆 비스듬히 두 발 더', max: 2 },
    side: { n: '측면 화살', d: '양옆으로 두 발 더', max: 1 },
    back: { n: '후방 화살', d: '뒤로 한 발 더', max: 1 },
    pierce: { n: '관통', d: '화살이 적을 뚫고 지나가요', max: 1 },
    bounce: { n: '벽 튕기기', d: '화살이 벽 · 바위에서 두 번 튕겨요', max: 1 },
    ric: { n: '연쇄 화살', d: '맞은 뒤 옆 적에게 두 번 튀어요', max: 1 },
    fire: { n: '불꽃 화살', d: '맞은 적이 2초 동안 불타요', max: 1 },
    ice: { n: '얼음 화살', d: '맞은 적이 느려지고 가끔 얼어요', max: 1 },
    poison: { n: '독 화살', d: '맞을수록 독이 쌓여요 (계속)', max: 1 },
    bolt: { n: '번개 화살', d: '맞으면 옆 적 둘에게 번개', max: 1 },
    atk: { n: '공격력 증가', d: '공격력 +18%', max: 5 },
    aspd: { n: '공격 속도 증가', d: '공격 속도 +15%', max: 5 },
    crit: { n: '치명타', d: '치명타 확률 +10% · 피해 +20%', max: 3 },
    hpup: { n: '최대 체력 증가', d: '최대 체력 +20% (그만큼 회복)', max: 5 },
    heal: { n: '회복', d: '체력 35% 회복', max: 99 },
    orbs: { n: '수호 구체', d: '내 주위를 도는 구체 2개 · 적 탄을 막아요', max: 2 },
    vamp: { n: '처치 회복', d: '적을 잡을 때마다 체력 2% 회복', max: 2 },
    rage: { n: '분노', d: '체력이 낮을수록 더 세게 (최대 +60%)', max: 1 },
    speed: { n: '이동 속도 증가', d: '이동 속도 +12%', max: 2 },
    dodge: { n: '회피', d: '12% 확률로 공격을 피해요', max: 2 },
    life: { n: '엑스트라 라이프', d: '쓰러지면 한 번 되살아나요', max: 1, rare: true },
  };
  const NORMAL_AB = Object.keys(AB).filter(k => !AB[k].rare);

  /* ═════════ 방 모양 (12 × 18 칸 · 맨 위 두 줄과 맨 아래 세 줄은 비워요) ═════════ */
  const LAYOUTS = [
    [], ['3,6#', '8,6#', '3,11#', '8,11#'], ['2,8#', '3,8#', '8,8#', '9,8#'], ['5,7#', '6,7#', '5,8#', '6,8#'],
    ['1,5~', '2,5~', '3,5~', '8,12~', '9,12~', '10,12~'], ['4,4#', '7,4#', '2,9#', '9,9#', '4,13#', '7,13#'],
    ['0,9~', '1,9~', '2,9~', '3,9~', '8,9~', '9,9~', '10,9~', '11,9~'], ['5,5#', '6,5#', '5,11#', '6,11#', '2,8~', '9,8~'],
    ['3,6#', '4,6#', '7,10#', '8,10#', '3,13~', '8,4~'], ['2,4#', '9,4#', '2,13#', '9,13#', '5,8~', '6,8~', '5,9~', '6,9~'],
    ['4,6~', '5,6~', '6,6~', '7,6~', '4,11#', '7,11#'], ['1,7#', '10,7#', '1,10#', '10,10#', '5,4#', '6,4#'],
  ].map(cells => cells.map(s => { const [x, y] = s.slice(0, -1).split(',').map(Number); return { x, y, t: s.slice(-1) }; }));

  /* ═════════ 판 만들기 ═════════ */
  function create(seed, o) {
    const s = clamp(o.stage | 0 || 1, 1, 10), st = o.stats || MetaCore.stats('archer', MetaCore.fresh('archer'));
    const R = rng(seed), maxHp = Math.max(1, st.hp);
    const g = {
      seed, R, stage: s, def: STAGES[s - 1], t: 0, phase: 'play', room: 0, kind: '', roomT: 0, cleared: false, gate: false, trans: 0,
      h: { x: RW / 2, y: RH - 70, r: 13, hp: maxHp, maxHp, base: st, atk: st.atk, crit: 0.05 + (st.crit || 0), red: st.red || 0, heal: 1 + (st.heal || 0),
        xpMul: 1 + (st.xp || 0), spd: 160 * (1 + (st.spd || 0)), lv: 1, xp: 0, next: xpNext(1), moving: false, cd: 0.3, face: 1, aim: -Math.PI / 2, hurtT: 0, inv: 0, dead: false, burst: 0, burstT: 0 },
      wpn: st.wpn && st.wpn.id || 'bow', ab: {}, en: [], ar: [], eb: [], orbs: [], zn: [], tele: [], coins: 0, kills: 0, ev: [], nid: 1,
      pending: 0, choices: null, pickKind: '', hitThisRoom: false, hitLastRoom: false, roomsDone: 0, lifeUsed: false, revived: 0,
      hpMul: HP_MUL(s), dmgMul: DMG_MUL(s) * TUNE.dmg, rocks: [], water: [], startAb: st.startAb || 0,
    };
    nextRoom(g);
    if (g.startAb > 0) { g.pending = g.startAb; openPick(g, 'start'); }
    return g;
  }
  const xpNext = L => TUNE.xpA + TUNE.xpB * L;
  const ab = (g, k) => g.ab[k] || 0;
  const ev = (g, k, a = 0, b = 0, c = 0, d = 0, e = 0) => { if (g.ev.length < 300) g.ev.push([k, a, b, c, d, e]); };

  /* ═════════ 방 ═════════ */
  function nextRoom(g) {
    g.room++; g.kind = ROOM_KIND[g.room - 1]; g.roomT = 0; g.cleared = false; g.gate = false;
    g.en = []; g.ar = []; g.eb = []; g.zn = []; g.tele = []; g.drops = [];
    g.hitLastRoom = g.hitThisRoom; g.hitThisRoom = false;
    const h = g.h; h.x = RW / 2; h.y = RH - 70; h.cd = 0.4;
    // 바위 · 물
    const R = g.R, L = g.kind === 'angel' || g.kind === 'boss' ? [] : LAYOUTS[Math.floor(R() * LAYOUTS.length)];
    g.rocks = []; g.water = [];
    for (const c of L) (c.t === '#' ? g.rocks : g.water).push({ x: c.x * CELL, y: c.y * CELL, w: CELL, h: CELL });
    if (g.kind === 'angel') { g.npc = { k: g.hitLastRoom ? 'angel' : 'devil', x: RW / 2, y: RH * 0.4, used: false }; g.cleared = true; ev(g, 'npc', g.npc.k === 'devil' ? 1 : 0); return; }
    g.npc = null;
    if (g.kind === 'boss') { spawnBoss(g); ev(g, 'boss'); return; }
    const pool = g.def.pool, n = (g.kind === 'elite' ? 2 : g.room >= 9 ? 6 : g.room >= 6 ? 5 : 3 + (g.room > 1 ? 1 : 0)) + Math.floor((g.stage - 1) / 4);
    for (let i = 0; i < n; i++) spawnAt(g, pool[Math.floor(R() * pool.length)]);
    if (g.kind === 'elite') { const e = spawnAt(g, pool[Math.floor(R() * pool.length)], { elite: true }); ev(g, 'elite', e.x, e.y); }
    ev(g, 'room', g.room);
  }
  /** 비어 있는 자리 (주인공과 멀리 · 바위 · 물 위가 아닌 곳) */
  function freeSpot(g, r, far = 220) {
    for (let i = 0; i < 60; i++) {
      const x = 40 + g.R() * (RW - 80), y = 70 + g.R() * (RH * 0.62 - 70);
      if (hyp(x - g.h.x, y - g.h.y) < far) continue;
      if (blocked(g, x, y, r, false)) continue;
      return [x, y];
    }
    return [RW / 2, 120];
  }
  function spawnAt(g, k, o = {}) { const [x, y] = freeSpot(g, EN[k].r * (o.elite ? 1.6 : 1)); return spawn(g, k, x, y, o); }
  function spawn(g, k, x, y, o = {}) {
    const b = EN[k];
    const warm = 0.75 + 0.03 * Math.min(10, g.room);                 // 앞쪽 방은 조금 약하게 (어빌리티가 아직 없을 때)
    const e = { id: g.nid++, k, x, y, r: b.r * (o.elite ? 1.6 : 1), hp: b.hp * TUNE.hp * g.hpMul * warm * (o.elite ? 7 : 1) * (o.hpK || 1), spd: b.spd, dmg: b.dmg * g.dmgMul * (o.elite ? 1.3 : 1),
      xp: b.xp * (o.elite ? 6 : 1), fly: !!b.fly, phase: !!b.phase, elite: !!o.elite, st: 'idle', stT: 0, cd: 0.8 + g.R() * 1.4, vx: 0, vy: 0, ang: 0, flash: 0, face: 1,
      burn: 0, burnD: 0, poison: 0, slow: 0, frz: 0, dead: false, t: g.R() * 3 };
    e.maxHp = e.hp;
    g.en.push(e);
    return e;
  }
  function spawnBoss(g) {
    const k = g.def.boss, loop = g.stage > 5;
    const e = spawn(g, 'turtle', RW / 2, 170, { hpK: 1 });
    Object.assign(e, { k, boss: true, loop, r: k === 'dragon' ? 30 : 32, hp: TUNE.boss * g.hpMul, dmg: 18 * g.dmgMul, xp: 0, fly: k === 'dragon' || k === 'wizard', phase: false, cd: 1.6, cd2: 3.5, cd3: 6, st: 'walk' });
    e.maxHp = e.hp;
    g.boss = e;
  }
  /* ═════════ 막힘 ═════════ */
  const hitRect = (x, y, r, b) => { const cx = clamp(x, b.x, b.x + b.w), cy = clamp(y, b.y, b.y + b.h); return (x - cx) ** 2 + (y - cy) ** 2 < r * r; };
  function blocked(g, x, y, r, fly) {
    if (x < r || x > RW - r || y < r || y > RH - r) return true;
    if (fly) return false;
    for (const b of g.rocks) if (hitRect(x, y, r, b)) return true;
    for (const b of g.water) if (hitRect(x, y, r, b)) return true;
    return false;
  }
  /** 원을 바위 · 물 · 벽 밖으로 밀어내요 */
  function pushOut(g, o, fly) {
    const r = o.r;
    o.x = clamp(o.x, r, RW - r);
    if (!(g.gate && o === g.h && Math.abs(o.x - RW / 2) < 48)) o.y = clamp(o.y, r, RH - r); else o.y = Math.min(o.y, RH - r);
    if (fly) return;
    for (const list of [g.rocks, g.water]) for (const b of list) {
      const cx = clamp(o.x, b.x, b.x + b.w), cy = clamp(o.y, b.y, b.y + b.h), dx = o.x - cx, dy = o.y - cy, d = hyp(dx, dy);
      if (d < r) {
        if (d > 0.001) { o.x = cx + (dx / d) * r; o.y = cy + (dy / d) * r; }
        else { const l = o.x - b.x, rt = b.x + b.w - o.x, t = o.y - b.y, bt = b.y + b.h - o.y, m = Math.min(l, rt, t, bt); if (m === l) o.x = b.x - r; else if (m === rt) o.x = b.x + b.w + r; else if (m === t) o.y = b.y - r; else o.y = b.y + b.h + r; }
      }
    }
  }
  /** 두 점 사이에 바위가 있나 (화살 · 시야) */
  function losClear(g, x0, y0, x1, y1) {
    for (const b of g.rocks) {
      // 선분 vs 사각형 (조금 넓혀서)
      let t0 = 0, t1 = 1; const dx = x1 - x0, dy = y1 - y0;
      const p = [-dx, dx, -dy, dy], q = [x0 - (b.x - 2), b.x + b.w + 2 - x0, y0 - (b.y - 2), b.y + b.h + 2 - y0];
      let ok = true;
      for (let i = 0; i < 4; i++) { if (p[i] === 0) { if (q[i] < 0) { ok = false; break; } } else { const r = q[i] / p[i]; if (p[i] < 0) { if (r > t1) { ok = false; break; } if (r > t0) t0 = r; } else { if (r < t0) { ok = false; break; } if (r < t1) t1 = r; } } }
      if (ok) return false;
    }
    return true;
  }
  const inRock = (g, x, y) => g.rocks.some(b => x > b.x && x < b.x + b.w && y > b.y && y < b.y + b.h);

  /* ═════════ 주인공 쏘기 ═════════ */
  function target(g) {
    const h = g.h; let best = null, bd = 1e9, bestL = null, bdL = 1e9;
    for (const e of g.en) {
      if (e.dead) continue;
      const d = (e.x - h.x) ** 2 + (e.y - h.y) ** 2;
      if (d < bd) { bd = d; best = e; }
      if (d < bdL && losClear(g, h.x, h.y, e.x, e.y)) { bdL = d; bestL = e; }
    }
    return bestL || best;
  }
  function volley(g) {
    const h = g.h, t = target(g); if (!t) return;
    const a0 = Math.atan2(t.y - h.y, t.x - h.x); h.aim = a0; h.face = Math.cos(a0) >= 0 ? 1 : -1;
    const W = g.wpn;
    let mul = Math.pow(0.9, ab(g, 'multi')) * Math.pow(0.82, ab(g, 'front')) * (1 + 0.18 * ab(g, 'atk'));
    if (ab(g, 'rage')) mul *= 1 + 0.6 * (1 - h.hp / h.maxHp);
    const dirs = [];
    const nf = 1 + ab(g, 'front');
    for (let i = 0; i < nf; i++) dirs.push([a0, (i - (nf - 1) / 2) * 11]);
    if (ab(g, 'diag') >= 1) dirs.push([a0 - 0.52, 0], [a0 + 0.52, 0]);
    if (ab(g, 'diag') >= 2) dirs.push([a0 - 0.85, 0], [a0 + 0.85, 0]);
    if (ab(g, 'side')) dirs.push([a0 - Math.PI / 2, 0], [a0 + Math.PI / 2, 0]);
    if (ab(g, 'back')) dirs.push([a0 + Math.PI, 0]);
    const spd = W === 'xbow' ? 820 : W === 'staff' ? 420 : W === 'boomer' ? 470 : 640;
    for (const [a, off] of dirs) {
      const ox = Math.cos(a + Math.PI / 2) * off, oy = Math.sin(a + Math.PI / 2) * off;
      g.ar.push({ x: h.x + ox, y: h.y + oy, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd, dmg: h.atk * mul, r: W === 'staff' ? 7 : 5, k: W,
        pierce: ab(g, 'pierce') || W === 'boomer' ? 99 : 0, bounce: ab(g, 'bounce') ? 2 : 0, ric: ab(g, 'ric') ? 2 : 0, life: W === 'boomer' ? 3.4 : 1.6, hit: new Set(),
        home: W === 'staff' ? t : null, back: false, t: 0, go: 0, reach: clamp(hyp(t.x - h.x, t.y - h.y) + 50, 180, 640) });
    }
    ev(g, 'shoot', W === 'staff' ? 1 : 0);
  }
  function hurtEnemy(g, e, base, ar) {
    if (e.dead) return;
    let dmg = base;
    if (g.R() < g.h.crit + 0.1 * ab(g, 'crit')) dmg *= 1.8 + 0.2 * ab(g, 'crit');
    e.hp -= dmg; e.flash = 0.09;
    if (ar) {
      if (ab(g, 'fire')) { e.burn = 2; e.burnD = g.h.atk * 0.15; }
      if (ab(g, 'ice')) { e.slow = 1.5; if (g.R() < 0.08 && !e.boss) e.frz = 1; }
      if (ab(g, 'poison')) e.poison = Math.min(3, e.poison + 1);
      if (ab(g, 'bolt')) {
        let n = 0;
        for (const o of g.en) { if (o === e || o.dead || n >= 2) continue; if (hyp(o.x - e.x, o.y - e.y) < 150) { n++; ev(g, 'zap', e.x, e.y, o.x, o.y); hurtEnemy(g, o, g.h.atk * 0.3, null); } }
      }
    }
    if (e.hp <= 0) killEnemy(g, e);
  }
  function killEnemy(g, e) {
    if (e.dead) return;
    e.dead = true; g.kills++;
    ev(g, 'kill', e.x, e.y, e.r, e.boss ? 2 : e.elite ? 1 : 0);
    if (ab(g, 'vamp')) { const h = g.h; h.hp = Math.min(h.maxHp, h.hp + h.maxHp * 0.02 * ab(g, 'vamp') * h.heal); }
    const R = g.R;
    g.drops.push({ k: 'xp', x: e.x, y: e.y, v: e.xp });
    const coins = e.boss ? 15 : e.elite ? 5 : R() < 0.35 ? 1 : 0;
    for (let i = 0; i < coins; i++) g.drops.push({ k: 'coin', x: e.x + (R() - 0.5) * 30, y: e.y + (R() - 0.5) * 30 });
    if (!e.boss && R() < 0.04) g.drops.push({ k: 'heart', x: e.x, y: e.y });
    if (e.k === 'shroom' && !e.boss) for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; shootE(g, e.x, e.y, Math.cos(a) * 120, Math.sin(a) * 120, e.dmg * 0.8, 5, 'p'); }
    if (e.boss) { g.boss = null; ev(g, 'bossdown'); for (const o of g.en) if (!o.dead && o !== e) { o.dead = true; ev(g, 'kill', o.x, o.y, o.r, 0); } g.eb = []; }
  }
  /* ═════════ 적 탄 ═════════ */
  function shootE(g, x, y, vx, vy, dmg, r = 6, k = 'o') { const b = { x, y, vx, vy, dmg, r, k, life: 6 }; if (g.eb.length < 300) g.eb.push(b); return b; }
  function hurtHero(g, dmg) {
    const h = g.h;
    if (h.inv > 0 || h.dead || g.trans > 0) return;
    if (g.R() < 0.12 * ab(g, 'dodge')) { ev(g, 'dodge', h.x, h.y); h.inv = 0.2; return; }
    dmg *= 1 - h.red;
    h.hp -= dmg; h.hurtT = 0.25; h.inv = 0.4; g.hitThisRoom = true;
    ev(g, 'hurt', h.x, h.y, dmg);
    if (h.hp <= 0) {
      if (ab(g, 'life') && !g.lifeUsed) { g.lifeUsed = true; h.hp = h.maxHp * 0.6; h.inv = 2; g.eb = []; ev(g, 'life'); return; }
      h.hp = 0; h.dead = true; g.phase = 'dead'; ev(g, 'dead');
    }
  }
  /* ═════════ 적 생각 ═════════ */
  /** 쫓아갈 방향: 바위에 가려 있으면 옆으로 돌아가요 (적마다 도는 쪽이 정해져 있어요) */
  function chase(g, e, dx, dy, d) {
    let ux = dx / d, uy = dy / d;
    if (!e.fly && (e.seeT = (e.seeT || 0) - STEP) <= 0) { e.seeT = 0.3; e.blk = !losClear(g, e.x, e.y, g.h.x, g.h.y); }
    if (e.blk) { const s = e.id % 2 ? 1.05 : -1.05, c = Math.cos(s), sn = Math.sin(s); [ux, uy] = [ux * c - uy * sn, ux * sn + uy * c]; }
    return [ux, uy];
  }
  function think(g, e) {
    const h = g.h, R = g.R;
    let dx = h.x - e.x, dy = h.y - e.y; const d = hyp(dx, dy) || 1;
    if (!e.fly && e.k !== 'plant' && e.k !== 'shroom' && e.k !== 'mage') { const [ux, uy] = chase(g, e, dx, dy, d); dx = ux * d; dy = uy * d; }
    const sl = e.frz > 0 ? 0 : e.slow > 0 ? 0.6 : 1;
    if (e.frz > 0) return;
    e.cd -= STEP * sl; e.stT += STEP;
    const move = (vx, vy) => { e.x += vx * STEP * sl; e.y += vy * STEP * sl; };
    const E = e.elite ? 1.5 : 1;
    switch (e.k) {
      case 'slime':
        if (e.st === 'hop') { move(e.vx, e.vy); if (e.stT > 0.34) { e.st = 'idle'; e.stT = 0; } }
        else if (e.cd <= 0) { e.st = 'hop'; e.stT = 0; e.cd = 1.1 + R() * 0.4; e.vx = (dx / d) * e.spd; e.vy = (dy / d) * e.spd; if (e.elite) for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; shootE(g, e.x, e.y, Math.cos(a) * 120, Math.sin(a) * 120, e.dmg * 0.7, 6, 'g'); } }
        break;
      case 'bat':
        if (e.stT > 0.8) { e.stT = 0; const a = Math.atan2(dy, dx) + (R() - 0.5) * 2.2; e.vx = Math.cos(a) * e.spd; e.vy = Math.sin(a) * e.spd; }
        move(e.vx, e.vy);
        if ((g.stage >= 3 || e.elite) && e.cd <= 0) { e.cd = 2.8 + R(); shootE(g, e.x, e.y, (dx / d) * 140, (dy / d) * 140, e.dmg, 5, 'p'); }
        break;
      case 'skel': case 'mage': {
        if (e.st === 'aim') { if (e.stT > 0.6) { e.st = 'idle'; e.stT = 0; const a = e.ang;
          if (e.k === 'skel') { shootE(g, e.x, e.y, Math.cos(a) * 330, Math.sin(a) * 330, e.dmg, 5, 'a'); if (e.elite) for (const s of [-0.25, 0.25]) shootE(g, e.x, e.y, Math.cos(a + s) * 330, Math.sin(a + s) * 330, e.dmg, 5, 'a'); }
          else for (const s of e.elite ? [-0.5, -0.25, 0, 0.25, 0.5] : [-0.3, 0, 0.3]) shootE(g, e.x, e.y, Math.cos(a + s) * 160, Math.sin(a + s) * 160, e.dmg, 7, 'm'); } }
        else {
          if (e.k === 'skel' && d > 200) move((dx / d) * e.spd, (dy / d) * e.spd);
          else if (e.k === 'skel' && d < 140) move((-dx / d) * e.spd, (-dy / d) * e.spd);
          if (e.cd <= 0) {
            if (e.k === 'mage' && R() < 0.5) { const [x, y] = freeSpot(g, e.r, 150); e.x = x; e.y = y; ev(g, 'warp', x, y); e.cd = 0.5; break; }
            e.st = 'aim'; e.stT = 0; e.ang = Math.atan2(dy, dx); e.cd = (e.k === 'skel' ? 2.3 : 2.8) + R() * 0.8;
            g.tele.push({ x: e.x, y: e.y, a: e.ang, len: e.k === 'skel' ? 700 : 120, t: 0, life: 0.6, w: e.k === 'skel' ? 3 : 10 });
          }
        }
        break;
      }
      case 'plant':
        if (e.cd <= 0) { e.cd = 3 + R() * 0.6; const n = e.elite ? 12 : 8, o = R() * TAU; for (let i = 0; i < n; i++) { const a = o + (i / n) * TAU; shootE(g, e.x, e.y, Math.cos(a) * 120, Math.sin(a) * 120, e.dmg, 6, 'g'); } ev(g, 'puff', e.x, e.y); }
        break;
      case 'wolf':
        if (e.st === 'aim') { if (e.stT > 0.7) { e.st = 'dash'; e.stT = 0; e.vx = Math.cos(e.ang) * 470; e.vy = Math.sin(e.ang) * 470; } }
        else if (e.st === 'dash') { move(e.vx, e.vy); if (e.stT > 0.45) { e.st = 'idle'; e.stT = 0; e.cd = 1.4 + R() * 0.6; } }
        else { move((dx / d) * e.spd * 0.5, (dy / d) * e.spd * 0.5); if (e.cd <= 0) { e.st = 'aim'; e.stT = 0; e.ang = Math.atan2(dy, dx); g.tele.push({ x: e.x, y: e.y, a: e.ang, len: 230, t: 0, life: 0.7, w: e.r * 2 }); } }
        break;
      case 'turtle':
        move((dx / d) * e.spd, (dy / d) * e.spd);
        if (e.cd <= 0) { e.cd = 2.6 + R() * 0.5; const a = Math.atan2(dy, dx); shootE(g, e.x, e.y, Math.cos(a) * 110, Math.sin(a) * 110, e.dmg, 11, 'o'); if (e.elite) for (const s of [-0.4, 0.4]) shootE(g, e.x, e.y, Math.cos(a + s) * 110, Math.sin(a + s) * 110, e.dmg, 11, 'o'); }
        break;
      case 'ghost':
        move((dx / d) * e.spd * E, (dy / d) * e.spd * E);
        break;
      case 'shroom':
        if (e.cd <= 0) { e.cd = 4 + R(); for (let i = 0; i < (e.elite ? 8 : 4); i++) { const a = (i / (e.elite ? 8 : 4)) * TAU + 0.4; shootE(g, e.x, e.y, Math.cos(a) * 110, Math.sin(a) * 110, e.dmg, 5, 'p'); } ev(g, 'puff', e.x, e.y); }
        break;
      case 'spider':
        if (e.stT > 0.5) { e.stT = 0; const a = Math.atan2(dy, dx) + (R() < 0.5 ? -0.7 : 0.7); e.vx = Math.cos(a) * e.spd; e.vy = Math.sin(a) * e.spd; }
        move(e.vx, e.vy);
        break;
    }
    if (e.vx || e.vy) e.face = (e.vx || dx) >= 0 ? 1 : -1; else e.face = dx >= 0 ? 1 : -1;
  }
  /** 보스 */
  function bossThink(g, b) {
    const h = g.h, dx = h.x - b.x, dy = h.y - b.y, d = hyp(dx, dy) || 1, R = g.R, L = b.loop;
    const sl = b.slow > 0 ? 0.75 : 1;
    const enr = b.hp < b.maxHp * 0.5 ? 1.2 : 1;
    b.cd -= STEP * enr * sl; b.cd2 -= STEP * enr * sl; b.cd3 -= STEP * enr * sl; b.stT += STEP;
    const ring = (n, spd, k = 'o', off = R() * TAU, r = 6) => { for (let i = 0; i < n; i++) { const a = off + (i / n) * TAU; shootE(g, b.x, b.y, Math.cos(a) * spd, Math.sin(a) * spd, b.dmg * 0.6, r, k); } };
    const fan = (n, spread, spd, k = 'a') => { const a0 = Math.atan2(dy, dx); for (let i = 0; i < n; i++) { const a = a0 + (i - (n - 1) / 2) * spread; shootE(g, b.x, b.y, Math.cos(a) * spd, Math.sin(a) * spd, b.dmg * 0.6, 6, k); } };
    const drop = (x, y, r, delay, k) => g.zn.push({ x: clamp(x, 30, RW - 30), y: clamp(y, 30, RH - 30), r, t: -delay, delay, dmg: b.dmg * 0.9, k });
    b.face = dx >= 0 ? 1 : -1;
    switch (b.k) {
      case 'golem':
        b.x += (dx / d) * 34 * STEP * sl; b.y += (dy / d) * 34 * STEP * sl;
        if (b.cd <= 0) { b.cd = L ? 2.4 : 3; ring(L ? 18 : 12, 140); ev(g, 'stomp', b.x, b.y); }
        if (b.cd2 <= 0) { b.cd2 = L ? 4 : 5; for (let i = 0; i < (L ? 5 : 3); i++) drop(h.x + (i ? (R() - 0.5) * 160 : 0), h.y + (i ? (R() - 0.5) * 160 : 0), 36, 1.05, 'rock'); }
        if (L && b.cd3 <= 0) { b.cd3 = 8; for (let i = 0; i < 2; i++) spawnAt(g, 'slime'); }
        break;
      case 'lord':
        if (b.st === 'walk') { b.x += (dx / d) * 40 * STEP; b.y += (dy / d) * 40 * STEP; if (d < 160) { b.x -= (dx / d) * 80 * STEP; b.y -= (dy / d) * 80 * STEP; } }
        if (b.cd <= 0) { b.cd = L ? 2 : 2.5; fan(L ? 9 : 7, 0.17, 280); if (L) setTimeout0(g, 0.35, () => fan(8, 0.17, 280)); }
        if (b.cd2 <= 0) { b.cd2 = 7; const alive = g.en.filter(e => !e.dead && e.k === 'skel').length; for (let i = alive; i < (L ? 4 : 3); i++) spawnAt(g, 'skel'); }
        if (b.cd3 <= 0) { b.cd3 = 6; const [x, y] = freeSpot(g, b.r, 200); ev(g, 'warp', b.x, b.y); b.x = x; b.y = y; ev(g, 'warp', x, y); }
        break;
      case 'dragon': {
        b.ang = (b.ang || 0) + STEP * 0.6;
        const tx = RW / 2 + Math.cos(b.ang) * 150, ty = 170 + Math.sin(b.ang * 2) * 60;
        if (b.st !== 'breath') { b.x += (tx - b.x) * Math.min(1, STEP * 1.5); b.y += (ty - b.y) * Math.min(1, STEP * 1.5); }
        if (b.st === 'aim' && b.stT > 0.6) { b.st = 'breath'; b.stT = 0; }
        if (b.st === 'breath') { if ((b.tick = (b.tick || 0) - STEP) <= 0) { b.tick = 0.07; const a = b.bang + (R() - 0.5) * 0.5; shootE(g, b.x, b.y, Math.cos(a) * 230, Math.sin(a) * 230, b.dmg * 0.5, 7, 'f'); } if (b.stT > 1.1) { b.st = 'walk'; b.stT = 0; } }
        if (b.cd <= 0 && b.st === 'walk') { b.cd = L ? 3.2 : 4; b.st = 'aim'; b.stT = 0; b.bang = Math.atan2(dy, dx); g.tele.push({ x: b.x, y: b.y, a: b.bang, len: 300, t: 0, life: 0.6, w: 90, cone: true }); }
        if (b.cd2 <= 0) { b.cd2 = L ? 4.5 : 5.5; for (let i = 0; i < (L ? 7 : 5); i++) drop(h.x + (i ? (R() - 0.5) * 220 : 0), h.y + (i ? (R() - 0.5) * 220 : 0), 34, 1.0, 'fire'); }
        break;
      }
      case 'king':
        if (b.st === 'jump') {
          const p = Math.min(1, b.stT / 0.8); b.x = b.jx0 + (b.jx - b.jx0) * p; b.y = b.jy0 + (b.jy - b.jy0) * p; b.z = Math.sin(p * Math.PI) * 60;
          if (p >= 1) { b.z = 0; ring(L ? 16 : 10, 130, 'g'); ev(g, 'stomp', b.x, b.y); if (hyp(h.x - b.x, h.y - b.y) < b.r + 40) hurtHero(g, b.dmg); if (L && !b.again) { b.again = true; startJump(g, b); } else { b.again = false; b.st = 'walk'; b.stT = 0; b.cd = L ? 1.8 : 2.4; } }
        } else if (b.cd <= 0) startJump(g, b);
        if (!b.split && b.hp < b.maxHp * 0.5) { b.split = true; for (let i = 0; i < (L ? 4 : 3); i++) spawn(g, 'slime', b.x + (R() - 0.5) * 80, b.y + (R() - 0.5) * 60); }
        break;
      case 'wizard':
        if (b.st === 'spiral') { if ((b.tick = (b.tick || 0) - STEP) <= 0) { b.tick = 0.09; b.sa = (b.sa || 0) + 0.38; for (const o of L ? [0, Math.PI] : [0]) shootE(g, b.x, b.y, Math.cos(b.sa + o) * 150, Math.sin(b.sa + o) * 150, b.dmg * 0.5, 6, 'm'); } if (b.stT > 2) { b.st = 'walk'; b.stT = 0; } }
        else { b.x += Math.cos(b.t2 = (b.t2 || 0) + STEP * 0.7) * 30 * STEP; }
        if (b.cd <= 0 && b.st === 'walk') { b.cd = L ? 4 : 5; b.st = 'spiral'; b.stT = 0; }
        if (b.cd2 <= 0) { b.cd2 = 4.2; const [x, y] = freeSpot(g, b.r, 180); ev(g, 'warp', b.x, b.y); b.x = x; b.y = y; ev(g, 'warp', x, y); }
        if (b.cd3 <= 0) { b.cd3 = L ? 5.5 : 6.5; for (let i = 0; i < (L ? 5 : 4); i++) { const a = (i / (L ? 5 : 4)) * TAU; const s = shootE(g, b.x, b.y, Math.cos(a) * 90, Math.sin(a) * 90, b.dmg * 0.6, 8, 'S'); s.home = 1.4; s.life = 5; } }
        break;
    }
    b.x = clamp(b.x, b.r, RW - b.r); b.y = clamp(b.y, b.r, RH * 0.75);
  }
  function startJump(g, b) { b.st = 'jump'; b.stT = 0; b.jx0 = b.x; b.jy0 = b.y; b.jx = clamp(g.h.x, b.r, RW - b.r); b.jy = clamp(g.h.y, b.r, RH * 0.75); g.zn.push({ x: b.jx, y: b.jy, r: b.r + 40, t: -0.8, delay: 0.8, dmg: 0, k: 'shadow' }); }
  /** 잠깐 뒤에 (판 시간으로) */
  function setTimeout0(g, sec, fn) { (g.later || (g.later = [])).push({ at: g.t + sec, fn }); }

  /* ═════════ 한 걸음 ═════════ */
  function step(g, inp) {
    g.ev.length = 0;
    if (g.phase !== 'play') return;
    g.t += STEP; g.roomT += STEP;
    const h = g.h;
    if (g.later) { const due = g.later.filter(l => l.at <= g.t); if (due.length) { g.later = g.later.filter(l => l.at > g.t); for (const l of due) l.fn(); } }
    if (g.trans > 0) { g.trans -= STEP; if (g.trans <= 0) { g.trans = 0; } return; }
    // 이동
    let mx = inp ? inp.mx || 0 : 0, my = inp ? inp.my || 0 : 0;
    const ml = hyp(mx, my); if (ml > 1) { mx /= ml; my /= ml; }
    h.moving = ml > 0.15;
    const spd = h.spd * (1 + 0.12 * ab(g, 'speed'));
    if (h.moving) { h.x += mx * spd * STEP; h.y += my * spd * STEP; if (Math.abs(mx) > 0.1) h.face = mx > 0 ? 1 : -1; }
    pushOut(g, h, false);
    h.hurtT = Math.max(0, h.hurtT - STEP); h.inv = Math.max(0, h.inv - STEP);
    // 문으로 나가기
    if (g.gate && h.y < 22 && Math.abs(h.x - RW / 2) < 48) { finishRoom(g); return; }
    // 천사 · 악마
    if (g.npc && !g.npc.used && hyp(h.x - g.npc.x, h.y - g.npc.y) < 50) { g.npc.used = true; openNpc(g); return; }
    // 쏘기 (멈췄을 때)
    const alive = g.en.some(e => !e.dead);
    if (!h.moving && alive) {
      h.cd -= STEP;
      if (h.burst > 0) { h.burstT -= STEP; if (h.burstT <= 0) { h.burst--; h.burstT = 0.12; volley(g); } }
      if (h.cd <= 0) {
        const W = g.wpn, base = W === 'xbow' ? 0.95 : W === 'staff' ? 0.72 : W === 'boomer' ? 0.85 : 0.78;
        h.cd = base / (TUNE.aspd * (1 + 0.15 * ab(g, 'aspd')));
        volley(g); h.burst = ab(g, 'multi'); h.burstT = 0.12;
      }
    } else if (h.moving) { h.cd = Math.max(h.cd, 0.1); h.burst = 0; }
    // 수호 구체
    const no = ab(g, 'orbs') * 2;
    g.orbs.length = 0;
    for (let i = 0; i < no; i++) { const a = g.t * 3 + (i / no) * TAU; g.orbs.push([h.x + Math.cos(a) * 42, h.y + Math.sin(a) * 42]); }
    // 화살
    for (const a of g.ar) {
      a.t += STEP; a.life -= STEP;
      if (a.home && !a.home.dead) { const ta = Math.atan2(a.home.y - a.y, a.home.x - a.x), ca = Math.atan2(a.vy, a.vx), sp = hyp(a.vx, a.vy); let da = ((ta - ca + Math.PI * 3) % TAU) - Math.PI; da = clamp(da, -6 * STEP, 6 * STEP); a.vx = Math.cos(ca + da) * sp; a.vy = Math.sin(ca + da) * sp; }
      if (a.k === 'boomer' && !a.back) { a.go += hyp(a.vx, a.vy) * STEP; if (a.go > a.reach) { a.back = true; a.hit.clear(); } }   // 과녁 조금 너머까지 갔다가 돌아와요
      if (a.back) { const ta = Math.atan2(h.y - a.y, h.x - a.x), sp = 520; a.vx = Math.cos(ta) * sp; a.vy = Math.sin(ta) * sp; if (hyp(h.x - a.x, h.y - a.y) < 16) a.life = 0; }
      const ox = a.x, oy = a.y;
      a.x += a.vx * STEP; a.y += a.vy * STEP;
      // 벽 · 바위
      const wall = a.x < 0 || a.x > RW || a.y < 0 || a.y > RH, rock = !wall && inRock(g, a.x, a.y);
      if ((wall || rock) && !a.back) {
        if (a.bounce > 0) {
          a.bounce--; a.dmg *= 0.85;
          if (wall) { if (a.x < 0 || a.x > RW) a.vx = -a.vx; if (a.y < 0 || a.y > RH) a.vy = -a.vy; a.x = clamp(a.x, 1, RW - 1); a.y = clamp(a.y, 1, RH - 1); }
          else { const inX = inRock(g, ox, a.y), inY = inRock(g, a.x, oy); if (!inX) a.vx = -a.vx; if (!inY) a.vy = -a.vy; if (inX && inY) { a.vx = -a.vx; a.vy = -a.vy; } a.x = ox; a.y = oy; }
          a.hit.clear();
        } else if (a.k !== 'boomer') { a.life = 0; ev(g, 'thud', a.x, a.y); continue; }
        else if (a.k === 'boomer') { a.back = true; }
      }
      if (a.life <= 0) continue;
      for (const e of g.en) {
        if (e.dead || a.hit.has(e.id)) continue;
        if (hyp(e.x - a.x, e.y - a.y) > e.r + a.r) continue;
        a.hit.add(e.id);
        hurtEnemy(g, e, a.dmg, a);
        ev(g, 'hit', a.x, a.y);
        if (a.ric > 0) {                                        // 옆 적에게 튀기
          let nx = null, nd = 170;
          for (const o of g.en) { if (o.dead || a.hit.has(o.id)) continue; const dd = hyp(o.x - a.x, o.y - a.y); if (dd < nd) { nd = dd; nx = o; } }
          if (nx) { a.ric--; const ang = Math.atan2(nx.y - a.y, nx.x - a.x), sp = hyp(a.vx, a.vy); a.vx = Math.cos(ang) * sp; a.vy = Math.sin(ang) * sp; a.dmg *= 0.75; a.home = null; continue; }
        }
        if (a.pierce > 0) { a.dmg *= a.k === 'boomer' ? 0.9 : 0.67; continue; }
        a.life = 0; break;
      }
    }
    g.ar = g.ar.filter(a => a.life > 0);
    // 적
    for (const e of g.en) {
      if (e.dead) continue;
      e.flash = Math.max(0, e.flash - STEP); e.slow = Math.max(0, e.slow - STEP); e.frz = Math.max(0, e.frz - STEP);
      if (e.burn > 0) { e.burn -= STEP; e.bt = (e.bt || 0) - STEP; if (e.bt <= 0) { e.bt = 0.5; hurtEnemy(g, e, e.burnD, null); } }
      if (e.poison > 0) { e.pt = (e.pt || 0) - STEP; if (e.pt <= 0) { e.pt = 0.5; hurtEnemy(g, e, h.atk * 0.06 * e.poison, null); } }
      if (e.dead) continue;
      e.t += STEP;
      if (e.boss) bossThink(g, e); else think(g, e);
      pushOut(g, e, e.fly);
      if (e.k === 'wolf' && e.st === 'dash' && (e.x <= e.r + 1 || e.x >= RW - e.r - 1 || e.y <= e.r + 1 || e.y >= RH - e.r - 1)) { e.st = 'idle'; e.stT = 0; e.cd = 1.2; }
      if (hyp(h.x - e.x, h.y - e.y) < e.r + h.r - 3 && !(e.boss && e.z > 10)) hurtHero(g, e.boss ? e.dmg : e.dmg);
      // 수호 구체가 적을 쳐요
      for (const [ox, oy] of g.orbs) if (hyp(ox - e.x, oy - e.y) < e.r + 9 && (e.oh || 0) <= g.t) { e.oh = g.t + 0.4; hurtEnemy(g, e, h.atk * 0.4, null); }
    }
    // 적끼리 겹치지 않게 (가볍게)
    for (let i = 0; i < g.en.length; i++) for (let j = i + 1; j < g.en.length; j++) {
      const a = g.en[i], b = g.en[j]; if (a.dead || b.dead || a.boss || b.boss) continue;
      const dx = a.x - b.x, dy = a.y - b.y, d = hyp(dx, dy), m = (a.r + b.r) * 0.9;
      if (d > 0 && d < m) { const p = (m - d) * 0.3 / d; a.x += dx * p; a.y += dy * p; b.x -= dx * p; b.y -= dy * p; }
    }
    // 적 탄
    for (const b of g.eb) {
      b.life -= STEP;
      if (b.home) { const ta = Math.atan2(h.y - b.y, h.x - b.x), ca = Math.atan2(b.vy, b.vx), sp = hyp(b.vx, b.vy); let da = ((ta - ca + Math.PI * 3) % TAU) - Math.PI; da = clamp(da, -b.home * STEP, b.home * STEP); b.vx = Math.cos(ca + da) * sp; b.vy = Math.sin(ca + da) * sp; }
      b.x += b.vx * STEP; b.y += b.vy * STEP;
      if (b.x < -10 || b.x > RW + 10 || b.y < -10 || b.y > RH + 10 || inRock(g, b.x, b.y)) { b.life = 0; continue; }
      let blockedByOrb = false;
      for (const [ox, oy] of g.orbs) if (hyp(ox - b.x, oy - b.y) < b.r + 9) { blockedByOrb = true; break; }
      if (blockedByOrb) { b.life = 0; ev(g, 'block', b.x, b.y); continue; }
      if (hyp(b.x - h.x, b.y - h.y) < b.r + h.r - 4) { hurtHero(g, b.dmg); b.life = 0; }
    }
    g.eb = g.eb.filter(b => b.life > 0);
    // 보스 예고 (떨어지는 돌 · 불)
    for (const z of g.zn) { z.t += STEP; if (z.t >= 0 && !z.done) { z.done = true; if (z.dmg && hyp(h.x - z.x, h.y - z.y) < z.r + h.r - 2) hurtHero(g, z.dmg); ev(g, 'boom', z.x, z.y, z.r, z.k === 'fire' ? 1 : 0); } }
    g.zn = g.zn.filter(z => z.t < 0.3);
    for (const t of g.tele) { t.t += STEP; if (t.follow) { /* 없음 */ } }
    g.tele = g.tele.filter(t => t.t < t.life);
    if (g.en.length && g.en.every(e => e.dead)) { g.en = []; roomCleared(g); }
    else if (g.en.some(e => e.dead)) g.en = g.en.filter(e => !e.dead);
  }
  /** 방을 깼어요: 구슬 · 동전이 모이고 → 레벨업 → 문이 열려요 */
  function roomCleared(g) {
    if (g.cleared) return;
    g.cleared = true; g.roomsDone = g.room;
    g.eb = []; g.zn = []; g.tele = [];
    let xp = 0;
    for (const d of g.drops) { if (d.k === 'xp') xp += d.v; else if (d.k === 'coin') g.coins++; else if (d.k === 'heart') { const h = g.h; h.hp = Math.min(h.maxHp, h.hp + h.maxHp * 0.2 * h.heal); } }
    ev(g, 'gather', g.drops.length);
    g.gathered = g.drops; g.drops = [];
    const h = g.h;
    h.xp += xp * h.xpMul;
    while (h.xp >= h.next) { h.xp -= h.next; h.lv++; h.next = xpNext(h.lv); g.pending++; }
    if (g.kind === 'boss') { g.phase = 'won'; ev(g, 'won'); return; }
    if (g.pending > 0) openPick(g, 'lvl'); else openGate(g);
  }
  function openGate(g) { g.gate = true; ev(g, 'gate'); }
  function finishRoom(g) { nextRoom(g); g.trans = 0.35; ev(g, 'enter', g.room); }
  /* ═════════ 고르기 (레벨업 · 시작 · 천사 · 악마) ═════════ */
  function abChoices(g, n, list = NORMAL_AB) {
    const opts = list.filter(k => ab(g, k) < AB[k].max && !(k === 'heal' && g.h.hp > g.h.maxHp * 0.85));
    const out = [];
    while (out.length < n && opts.length) out.push(opts.splice(Math.floor(g.R() * opts.length), 1)[0]);
    return out.map(k => ({ t: 'ab', id: k }));
  }
  function openPick(g, kind) {
    g.pickKind = kind;
    g.choices = abChoices(g, 3);
    if (!g.choices.length) g.choices = [{ t: 'heal' }];
    g.phase = 'pick';
  }
  function openNpc(g) {
    const devil = g.npc.k === 'devil';
    g.pickKind = devil ? 'devil' : 'angel';
    if (devil) g.choices = [...abChoices(g, 1, ['life']), ...abChoices(g, 2, ['multi', 'front', 'ric', 'pierce', 'atk']), { t: 'no' }];
    else g.choices = [{ t: 'healbig' }, ...abChoices(g, 2)];
    g.phase = 'pick';
  }
  function choose(g, i) {
    if (g.phase !== 'pick' || !g.choices) return false;
    const c = g.choices[clamp(i | 0, 0, g.choices.length - 1)], h = g.h, kind = g.pickKind;
    if (c.t === 'ab') {
      if (kind === 'devil') { h.maxHp *= 0.8; h.hp = Math.min(h.hp, h.maxHp); }
      g.ab[c.id] = ab(g, c.id) + 1;
      if (c.id === 'heal') h.hp = Math.min(h.maxHp, h.hp + h.maxHp * 0.35 * h.heal);
      if (c.id === 'hpup') { const add = h.maxHp * 0.2; h.maxHp += add; h.hp += add; }
      ev(g, 'ab', c.id);
    } else if (c.t === 'healbig' || c.t === 'heal') { h.hp = Math.min(h.maxHp, h.hp + h.maxHp * 0.4 * h.heal); ev(g, 'healed'); }
    g.choices = null;
    g.phase = 'play';
    if (kind === 'lvl' || kind === 'start') { g.pending = Math.max(0, g.pending - 1); if (g.pending > 0) { openPick(g, kind); return true; } if (kind === 'lvl') openGate(g); }
    else openGate(g);                                            // 천사 · 악마 다음엔 문이 열려요
    return true;
  }
  function describe(g, c) {
    if (c.t === 'ab') { const a = AB[c.id], lv = ab(g, c.id); return { n: a.n, d: a.d + (g.pickKind === 'devil' ? ' · 대가: 최대 체력 −20%' : ''), lv: lv + 1, max: a.max, isNew: !lv, rare: !!a.rare || g.pickKind === 'devil' }; }
    if (c.t === 'healbig') return { n: '천사의 축복', d: '체력 40% 회복', lv: 0 };
    if (c.t === 'heal') return { n: '회복', d: '체력 40% 회복', lv: 0 };
    return { n: '거절하기', d: '아무것도 받지 않고 지나가요', lv: 0 };
  }
  function revive(g) {
    if (g.phase !== 'dead') return false;
    const h = g.h; h.dead = false; h.hp = h.maxHp * 0.5; h.inv = 2.5; g.revived++; g.eb = [];
    g.phase = 'play'; ev(g, 'life');
    return true;
  }
  const result = (g, quit) => ({ t: Math.round(g.t * 10) / 10, k: g.kills, c: g.coins, room: g.phase === 'won' ? 10 : g.roomsDone, clr: g.phase === 'won', lv: g.h.lv, quit: !!quit });

  return { TUNE, STEP, RW, RH, CELL, STAGES, BOSS_N, ROOM_KIND, EN, AB, LAYOUTS, HP_MUL, DMG_MUL, xpNext, create, step, choose, describe, revive, result, losClear, rng };
});
