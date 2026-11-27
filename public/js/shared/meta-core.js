/* =====================================================================
 *  🎒 키우기 게임 공통 규칙 (v15.0) — 생존 특공대(surv) · 궁수 던전(archer) · 네온 호라이즌(neon)
 *  서버(lib/meta.js)와 화면(js/meta.js — 로그인하지 않았을 때 이 기기에 저장)이 똑같이 써요.
 *
 *  생존 특공대 · 궁수 던전
 *   - 장비 6칸(무기 · 목걸이 · 장갑 · 갑옷 · 벨트 · 신발) · 등급 5단계(일반 → 고급 → 희귀 → 영웅 → 전설)
 *   - 골드로 장비 레벨업 (등급마다 최대 레벨 10 · 20 · 30 · 40 · 50)
 *   - 합성: 같은 칸 · 같은 등급 장비 3개 → 첫 장비가 한 등급 위로 (재료에 쓴 강화 골드는 돌려받아요)
 *   - 상자: 무료(4시간마다) · 골드 · 보석 / 판매 / 재능(골드로 공격 · 체력 · 회복 · 골드 · 경험치)
 *   - 스테이지 10개: 깨면 다음 스테이지가 열려요 · 처음 깨면 보석 + 장비
 *  네온 호라이즌
 *   - 코스 10개(별 3개) · 무한 질주 · 골드로 기체 구입 · 기체마다 튜닝 3가지(조향 · 니트로 · 자석)
 *
 *  판이 끝나면 보상은 서버가 계산해요. 화면이 보낸 시간 · 처치 수는 실제로 흐른 시간으로 확인해요
 *  (판 시작 시각은 계정에 남겨 둬서 서버가 다시 켜져도 이어져요).
 * ===================================================================== */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.MetaCore = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const GAMES = ['surv', 'archer', 'neon'];
  const STAGES = 10;
  const RAR = [
    { n: '일반', c: '#9aa5b4', max: 10, mul: 1 },
    { n: '고급', c: '#3ec27f', max: 20, mul: 1.35 },
    { n: '희귀', c: '#3d9bff', max: 30, mul: 1.8 },
    { n: '영웅', c: '#a35cff', max: 40, mul: 2.4 },
    { n: '전설', c: '#ffab1a', max: 50, mul: 3.2 },
  ];
  const SLOTS = ['weapon', 'neck', 'glove', 'armor', 'belt', 'shoe'];
  const SLOT_N = { weapon: '무기', neck: '목걸이', glove: '장갑', armor: '갑옷', belt: '벨트', shoe: '신발' };
  /** 희귀 등급부터 붙는 덤 (칸마다 하나) — [희귀, 영웅, 전설] */
  const PERK = {
    neck: { k: 'xp', n: '경험치', v: [0.1, 0.2, 0.3] },
    glove: { k: 'crit', n: '치명타 확률', v: [0.05, 0.08, 0.12] },
    armor: { k: 'red', n: '받는 피해 감소', v: [0.05, 0.08, 0.12] },
    belt: { k: 'heal', n: '회복량', v: [0.2, 0.35, 0.5] },
    shoe: { k: 'spd', n: '이동 속도', v: [0.05, 0.08, 0.12] },
  };
  /** 장비 목록: atk · hp 는 1레벨 일반 기준 (레벨마다 +12% · 등급 배수) */
  const ITEMS = {
    surv: {
      blaster: { slot: 'weapon', n: '블래스터', atk: 20, d: '가장 가까운 적에게 빠르게 쏘는 광선총' },
      shotgun: { slot: 'weapon', n: '산탄총', atk: 19, d: '앞쪽 부채꼴로 산탄을 쏴요 · 가까운 적에게 강해요' },
      saber: { slot: 'weapon', n: '광선검', atk: 24, d: '가까운 적을 크게 베어요 · 한 번에 여럿' },
      launcher: { slot: 'weapon', n: '유탄 발사기', atk: 22, d: '적 무리에 유탄을 던져 터뜨려요' },
      dogtag: { slot: 'neck', n: '군번줄', atk: 5 },
      pendant: { slot: 'neck', n: '에너지 펜던트', atk: 3, hp: 12 },
      tglove: { slot: 'glove', n: '전술 장갑', atk: 6 },
      gauntlet: { slot: 'glove', n: '파워 건틀릿', atk: 4, hp: 10 },
      vest: { slot: 'armor', n: '방탄 조끼', hp: 50 },
      suit: { slot: 'armor', n: '강화 슈트', hp: 40, atk: 2 },
      belt: { slot: 'belt', n: '탄띠', hp: 35 },
      ebelt: { slot: 'belt', n: '에너지 벨트', hp: 28, atk: 1 },
      boots: { slot: 'shoe', n: '전투화', hp: 25 },
      sneaker: { slot: 'shoe', n: '쾌속 운동화', hp: 18, atk: 1 },
    },
    archer: {
      bow: { slot: 'weapon', n: '나무 활', atk: 20, d: '빠르고 곧게 나가는 화살 · 무난해요' },
      xbow: { slot: 'weapon', n: '쇠뇌', atk: 27, d: '조금 느리게 쏘지만 아주 세고 빠른 화살' },
      staff: { slot: 'weapon', n: '마법 지팡이', atk: 17, d: '알아서 적을 쫓아가는 마법 구슬' },
      boomer: { slot: 'weapon', n: '부메랑', atk: 21, d: '적을 꿰뚫고 다시 돌아와요' },
      fang: { slot: 'neck', n: '늑대 이빨', atk: 5 },
      jewel: { slot: 'neck', n: '용의 보석', atk: 3, hp: 12 },
      aglove: { slot: 'glove', n: '궁수 장갑', atk: 6 },
      bracer: { slot: 'glove', n: '가죽 팔찌', atk: 4, hp: 10 },
      leather: { slot: 'armor', n: '가죽 갑옷', hp: 50 },
      robe: { slot: 'armor', n: '은빛 로브', hp: 40, atk: 2 },
      guard: { slot: 'belt', n: '수호 벨트', hp: 35 },
      pouch: { slot: 'belt', n: '약초 주머니', hp: 28, atk: 1 },
      wboots: { slot: 'shoe', n: '바람 장화', hp: 25 },
      lshoe: { slot: 'shoe', n: '가죽 신발', hp: 18, atk: 1 },
    },
  };
  const START = { surv: ['blaster', 'vest'], archer: ['bow', 'leather'] };
  const HERO = { atk: 10, hp: 120 };
  const TAL = [
    { k: 'atk', n: '공격 훈련', d: '공격력 +3%', per: 0.03, max: 20, base: 120 },
    { k: 'hp', n: '체력 훈련', d: '최대 체력 +4%', per: 0.04, max: 20, base: 120 },
    { k: 'heal', n: '응급 처치', d: '회복량 +8%', per: 0.08, max: 10, base: 200 },
    { k: 'gold', n: '보물 사냥꾼', d: '골드 +5%', per: 0.05, max: 10, base: 250 },
    { k: 'xp', n: '빠른 성장', d: '경험치 +4%', per: 0.04, max: 10, base: 250 },
  ];
  const TAL_BY = Object.fromEntries(TAL.map(t => [t.k, t]));
  const INV_MAX = 80;
  const FREE_MS = 4 * 3600 * 1000;
  const CHEST = {
    free: { n: '무료 상자', cost: 0, cur: 'gold', odds: [75, 22, 3, 0, 0] },
    gold: { n: '보급 상자', cost: 1500, cur: 'gold', odds: [70, 25, 5, 0, 0] },
    gem: { n: '보석 상자', cost: 120, cur: 'gem', odds: [0, 60, 32, 7, 1] },
  };
  const SELL = [40, 120, 350, 900, 2200];
  const REVIVE_GEM = 30;
  const r10 = v => Math.round(v / 10) * 10;
  const upCost = lv => r10(30 * Math.pow(1.12, lv - 1));                 // lv → lv+1
  const spentTo = lv => { let s = 0; for (let i = 1; i < lv; i++) s += upCost(i); return s; };
  const talCost = (k, lv) => r10(TAL_BY[k].base * Math.pow(1.25, lv));    // lv → lv+1
  const itemVal = (base, lv, r) => (base || 0) * (1 + 0.12 * (lv - 1)) * RAR[r].mul;

  /* ── 스테이지 · 보상 ── */
  const SURV_DUR = [300, 300, 330, 330, 360, 360, 390, 390, 420, 420];   // 초 (보스는 이 시간에 나와요)
  const ARCH_ROOMS = 10;
  /** 권장 전투력 (밸런스 봇이 무난히 깨던 전투력 — 홈 화면에 보여 줘요) */
  const REC_POWER = { surv: [600, 1100, 1500, 1900, 2200, 2700, 3200, 4000, 4500, 5200], archer: [600, 800, 1000, 1300, 1500, 1700, 2000, 2300, 2600, 3000] };
  const clearGold = s => r10(150 * Math.pow(1.32, s - 1));
  const coinVal = s => 3 + s;
  /** 처음 깼을 때 주는 장비 등급 · 그 뒤 다시 깨면 35% 확률로 주는 장비 등급표 */
  const FIRST_R = [1, 1, 2, 2, 2, 2, 3, 3, 3, 4];
  const FIRST_SLOT = ['weapon', '', '', 'weapon', '', '', 'weapon', '', '', 'weapon'];   // 1 · 4 · 7 · 10스테이지는 꼭 무기 (무기 등급이 막히지 않게)
  const DROP_ODDS = s => (s <= 3 ? [60, 35, 5, 0, 0] : s <= 6 ? [35, 45, 18, 2, 0] : s <= 9 ? [15, 45, 32, 7, 1] : [5, 35, 42, 15, 3]);

  /* ── 네온 호라이즌 ── */
  const SHIPS = [
    { id: 'spark', n: '스파크', price: 0, d: '처음 받는 기체 · 무난해요', steer: 1, nitro: 1, mag: 0, shield: 0, gold: 1, boost: 1.55 },
    { id: 'blade', n: '블레이드', price: 1500, d: '조향이 날카로워요 · 좁은 틈 빠져나가기', steer: 1.25, nitro: 1, mag: 0, shield: 0, gold: 1.05, boost: 1.6 },
    { id: 'thunder', n: '썬더', price: 3500, d: '니트로가 크고 빨리 차요 · 점수 많이', steer: 1.05, nitro: 1.45, mag: 0, shield: 0, gold: 1.1, boost: 1.7 },
    { id: 'phantom', n: '팬텀', price: 6000, d: '오브를 끌어당겨요 · 골드 많이', steer: 1.15, nitro: 1.1, mag: 3.5, shield: 0, gold: 1.15, boost: 1.6 },
    { id: 'nova', n: '노바', price: 9000, d: '쉴드를 켜고 출발해요 · 실수 한 번은 괜찮아요', steer: 1.15, nitro: 1.2, mag: 1.5, shield: 1, gold: 1.2, boost: 1.65 },
    { id: 'omega', n: '오메가', price: 14000, d: '최고급 기체 · 모든 능력이 좋아요', steer: 1.3, nitro: 1.5, mag: 3, shield: 1, gold: 1.3, boost: 1.75 },
  ];
  const SHIP_BY = Object.fromEntries(SHIPS.map(s => [s.id, s]));
  const TUNE = [
    { k: 's', n: '조향', d: '좌우로 더 빠르게', per: 0.05 },
    { k: 'n', n: '니트로', d: '니트로 용량 · 회복 +', per: 0.08 },
    { k: 'm', n: '자석', d: '오브를 끌어당기는 거리 +', per: 0.6 },
  ];
  const TUNE_MAX = 5;
  const tuneCost = (ship, lv) => r10((200 + SHIP_BY[ship].price * 0.06) * Math.pow(1.6, lv));
  const NEON_LEN = s => 3000 + 600 * (s - 1);                  // 코스 길이 (게임 단위)
  const NEON_V0 = s => 50 + 4 * (s - 1), NEON_V1 = s => 72 + 6 * (s - 1);   // 출발 · 최고 속도
  const neonClearGold = s => r10(120 + 45 * (s - 1));

  const int = (v, lo, hi) => { v = Math.floor(Number(v)); return Number.isFinite(v) ? Math.max(lo, Math.min(hi, v)) : lo; };
  const num = (v, lo, hi) => { v = Number(v); return Number.isFinite(v) ? Math.max(lo, Math.min(hi, v)) : lo; };
  const own = (o, k) => (o && Object.prototype.hasOwnProperty.call(o, k) ? o[k] : undefined);
  const pickOdds = (odds, rnd) => { const tot = odds.reduce((a, b) => a + b, 0); let x = rnd() * tot; for (let i = 0; i < odds.length; i++) { x -= odds[i]; if (x < 0) return i; } return 0; };

  /* ═════════ 저장 모양 ═════════ */
  function fresh(g, now) {
    if (g === 'neon') return { v: 1, gold: 0, ships: { spark: { s: 0, n: 0, m: 0 } }, cur: 'spark', clear: 0, stars: Array(STAGES).fill(0), best: 0, run: null, runs: 0 };
    const s = { v: 1, gold: 0, gem: 0, items: [], eq: {}, tal: {}, clear: 0, prog: Array(STAGES).fill(0), first: 0, free: 0, run: null, seq: 1, runs: 0 };
    for (const id of START[g]) { const it = { u: s.seq++, id, r: 0, lv: 1 }; s.items.push(it); s.eq[ITEMS[g][id].slot] = it.u; }
    void now;
    return s;
  }
  /** 저장된 것을 지금 모양으로 (모르는 칸 · 잘못된 값 정리) */
  function norm(g, raw, now) {
    if (!GAMES.includes(g)) return null;
    const o = raw && typeof raw === 'object' ? raw : null;
    if (!o) return fresh(g, now);
    const run = o.run && typeof o.run === 'object' && typeof o.run.id === 'string' ? { id: o.run.id.slice(0, 24), s: int(o.run.s, 0, STAGES), at: num(o.run.at, 0, 9e15), rv: int(o.run.rv, 0, 9), m: o.run.m === 'endless' ? 'endless' : '' } : null;
    if (g === 'neon') {
      const ships = {};
      if (o.ships && typeof o.ships === 'object') for (const id of Object.keys(o.ships)) if (SHIP_BY[id]) { const t = o.ships[id] || {}; ships[id] = { s: int(t.s, 0, TUNE_MAX), n: int(t.n, 0, TUNE_MAX), m: int(t.m, 0, TUNE_MAX) }; }
      if (!ships.spark) ships.spark = { s: 0, n: 0, m: 0 };
      const stars = Array.from({ length: STAGES }, (_, i) => int(Array.isArray(o.stars) ? o.stars[i] : 0, 0, 7));
      return { v: 1, gold: int(o.gold, 0, 1e9), ships, cur: ships[o.cur] ? o.cur : 'spark', clear: int(o.clear, 0, STAGES), stars, best: int(o.best, 0, 1e9), run, runs: int(o.runs, 0, 1e9) };
    }
    const cat = ITEMS[g], seen = new Set();
    const items = (Array.isArray(o.items) ? o.items : []).map(x => x && typeof x === 'object' ? x : null)
      .filter(x => x && cat[x.id] && Number.isInteger(x.u) && x.u > 0 && !seen.has(x.u) && seen.add(x.u))
      .slice(0, INV_MAX + 10).map(x => { const r = int(x.r, 0, RAR.length - 1); return { u: x.u, id: x.id, r, lv: int(x.lv, 1, RAR[r].max) }; });
    const eq = {};
    if (o.eq && typeof o.eq === 'object') for (const sl of SLOTS) { const it = items.find(x => x.u === o.eq[sl]); if (it && cat[it.id].slot === sl) eq[sl] = it.u; }
    let seq = Math.max(int(o.seq, 1, 1e9), ...items.map(x => x.u + 1), 1);
    if (!eq.weapon) {                                               // 무기 칸은 비면 안 돼요
      const w = items.find(x => cat[x.id].slot === 'weapon');
      if (w) eq.weapon = w.u; else { const it = { u: seq++, id: START[g][0], r: 0, lv: 1 }; items.push(it); eq.weapon = it.u; }
    }
    const tal = {};
    if (o.tal && typeof o.tal === 'object') for (const t of TAL) { const v = int(o.tal[t.k], 0, t.max); if (v) tal[t.k] = v; }
    const prog = Array.from({ length: STAGES }, (_, i) => Math.round(num(Array.isArray(o.prog) ? o.prog[i] : 0, 0, 1) * 100) / 100);
    return { v: 1, gold: int(o.gold, 0, 1e9), gem: int(o.gem, 0, 1e9), items, eq, tal, clear: int(o.clear, 0, STAGES), prog,
      first: int(o.first, 0, (1 << STAGES) - 1), free: num(o.free, 0, 9e15), run, seq, runs: int(o.runs, 0, 1e9) };
  }

  /* ═════════ 능력치 ═════════ */
  const itemOf = (s, u) => s.items.find(x => x.u === u);
  /** 장비 하나의 능력치 (화면 표시에도 써요) */
  function itemStats(g, it) {
    const d = ITEMS[g][it.id], out = { atk: Math.round(itemVal(d.atk, it.lv, it.r)), hp: Math.round(itemVal(d.hp, it.lv, it.r)) };
    const pk = PERK[d.slot];
    if (pk && it.r >= 2) out.perk = { k: pk.k, n: pk.n, v: pk.v[it.r - 2] };
    return out;
  }
  /** 판에 들고 갈 능력치 */
  function stats(g, s) {
    if (g === 'neon') {
      const sh = SHIP_BY[s.cur] || SHIPS[0], t = s.ships[s.cur] || { s: 0, n: 0, m: 0 };
      return { ship: sh.id, steer: sh.steer * (1 + TUNE[0].per * t.s), nitro: sh.nitro * (1 + TUNE[1].per * t.n), mag: sh.mag + TUNE[2].per * t.m, shield: sh.shield, gold: sh.gold, boost: sh.boost };
    }
    let atk = HERO.atk, hp = HERO.hp;
    const o = { crit: 0, red: 0, heal: 0, spd: 0, xp: 0 };
    let wpn = null;
    for (const sl of SLOTS) {
      const it = s.eq[sl] && itemOf(s, s.eq[sl]); if (!it) continue;
      const st = itemStats(g, it);
      atk += st.atk; hp += st.hp;
      if (st.perk) o[st.perk.k] += st.perk.v;
      if (sl === 'weapon') wpn = { id: it.id, r: it.r, lv: it.lv };
    }
    const tl = k => (s.tal[k] || 0) * TAL_BY[k].per;
    atk *= 1 + tl('atk'); hp *= 1 + tl('hp');
    return { atk: Math.round(atk), hp: Math.round(hp), crit: o.crit, red: o.red, heal: o.heal + tl('heal'), spd: o.spd, xp: o.xp + tl('xp'), gold: tl('gold'),
      wpn: wpn || { id: START[g][0], r: 0, lv: 1 },
      startLv: g === 'surv' && wpn ? [1, 1, 2, 3, 4][wpn.r] : 1,
      startAb: g === 'archer' && wpn ? [0, 0, 1, 1, 2][wpn.r] : 0 };
  }
  /** 전투력 (화면 표시용 한 숫자) */
  const power = (g, s) => { if (g === 'neon') return 0; const st = stats(g, s); return Math.round(st.atk * 10 + st.hp * 2 + (st.crit + st.red + st.spd) * 1000 + st.heal * 300 + st.xp * 400); };

  /* ═════════ 홈에서 하는 일 ═════════ */
  function newItem(g, s, rnd, r, slot) {
    const cat = ITEMS[g];
    const sl = slot || SLOTS[Math.floor(rnd() * SLOTS.length) % SLOTS.length];
    const ids = Object.keys(cat).filter(id => cat[id].slot === sl);
    const it = { u: s.seq++, id: ids[Math.floor(rnd() * ids.length) % ids.length], r, lv: 1 };
    s.items.push(it);
    return it;
  }
  const bad = why => ({ ok: false, why });
  /** a: 화면이 보낸 값 · rnd: 난수 (서버는 서버 것) · now: 지금 시각(ms) */
  function act(g, s, op, a, rnd, now) {
    a = a && typeof a === 'object' ? a : {};
    if (g === 'neon') return actNeon(s, op, a);
    const cat = ITEMS[g];
    const it = Number.isInteger(a.u) ? itemOf(s, a.u) : null;
    switch (op) {
      case 'equip': {
        if (!it) return bad('noitem');
        s.eq[cat[it.id].slot] = it.u; return { ok: true };
      }
      case 'unequip': {
        const sl = SLOTS.includes(a.slot) ? a.slot : '';
        if (!sl || sl === 'weapon') return bad('needweapon');
        delete s.eq[sl]; return { ok: true };
      }
      case 'up': {
        if (!it) return bad('noitem');
        const n = int(a.n || 1, 1, 50);
        let done = 0;
        for (let i = 0; i < n; i++) {
          if (it.lv >= RAR[it.r].max) break;
          const c = upCost(it.lv);
          if (s.gold < c) break;
          s.gold -= c; it.lv++; done++;
        }
        if (!done) return bad(it.lv >= RAR[it.r].max ? 'maxlv' : 'gold');
        return { ok: true, out: { n: done } };
      }
      case 'merge': {
        const us = Array.isArray(a.us) ? a.us.slice(0, 3) : [];
        if (us.length !== 3 || new Set(us).size !== 3) return bad('merge');
        const xs = us.map(u => itemOf(s, u));
        if (xs.some(x => !x)) return bad('noitem');
        const [b, m1, m2] = xs, sl = cat[b.id].slot;
        if (b.r >= RAR.length - 1 || xs.some(x => x.r !== b.r || cat[x.id].slot !== sl)) return bad('merge');
        if ([m1, m2].some(x => s.eq[sl] === x.u)) return bad('equipped');
        s.gold += spentTo(m1.lv) + spentTo(m2.lv);
        s.items = s.items.filter(x => x !== m1 && x !== m2);
        b.r++;
        return { ok: true, out: { u: b.u } };
      }
      case 'mergeAll': {                                    // 자동 합성: 등급 낮은 것부터, 레벨 높은 장비를 남겨요
        let n = 0;
        for (let guard = 0; guard < 100; guard++) {
          let did = false;
          for (let r = 0; r < RAR.length - 1 && !did; r++) for (const sl of SLOTS) {
            const xs = s.items.filter(x => x.r === r && cat[x.id].slot === sl).sort((p, q) => ((s.eq[sl] === q.u) - (s.eq[sl] === p.u)) || q.lv - p.lv);
            if (xs.length < 3) continue;
            const [b, m1, m2] = xs;
            s.gold += spentTo(m1.lv) + spentTo(m2.lv);
            s.items = s.items.filter(x => x !== m1 && x !== m2);
            b.r++; n++; did = true; break;
          }
          if (!did) break;
        }
        return n ? { ok: true, out: { n } } : bad('nomerge');
      }
      case 'sell': {
        if (!it) return bad('noitem');
        const sl = cat[it.id].slot;
        if (s.eq[sl] === it.u) return bad('equipped');
        s.gold += SELL[it.r] + Math.floor(spentTo(it.lv) * 0.6);
        s.items = s.items.filter(x => x !== it);
        return { ok: true };
      }
      case 'chest': {
        const k = own(CHEST, a.k) ? a.k : '';
        if (!k) return bad('bad');
        const c = CHEST[k];
        if (s.items.length >= INV_MAX) return bad('full');
        if (k === 'free') { if (now - s.free < FREE_MS) return bad('wait'); s.free = now; }
        else if (s[c.cur] < c.cost) return bad(c.cur);
        else s[c.cur] -= c.cost;
        const item = newItem(g, s, rnd, pickOdds(c.odds, rnd));
        return { ok: true, out: { item: { ...item } } };
      }
      case 'tal': {
        const t = TAL_BY[a.k]; if (!t) return bad('bad');
        const lv = s.tal[t.k] || 0;
        if (lv >= t.max) return bad('maxlv');
        const c = talCost(t.k, lv);
        if (s.gold < c) return bad('gold');
        s.gold -= c; s.tal[t.k] = lv + 1;
        return { ok: true };
      }
      case 'revive': {                                       // 판 도중 보석으로 한 번 되살아나기
        if (!s.run) return bad('norun');
        if (s.run.rv >= 1) return bad('once');
        if (s.gem < REVIVE_GEM) return bad('gem');
        s.gem -= REVIVE_GEM; s.run.rv++;
        return { ok: true };
      }
    }
    return bad('bad');
  }
  function actNeon(s, op, a) {
    const sh = SHIP_BY[a.ship];
    switch (op) {
      case 'buy':
        if (!sh) return bad('bad');
        if (s.ships[sh.id]) return bad('owned');
        if (s.gold < sh.price) return bad('gold');
        s.gold -= sh.price; s.ships[sh.id] = { s: 0, n: 0, m: 0 }; s.cur = sh.id;
        return { ok: true };
      case 'pick':
        if (!sh || !s.ships[sh.id]) return bad('notowned');
        s.cur = sh.id; return { ok: true };
      case 'tune': {
        if (!sh || !s.ships[sh.id]) return bad('notowned');
        const t = TUNE.find(x => x.k === a.k); if (!t) return bad('bad');
        const lv = s.ships[sh.id][t.k];
        if (lv >= TUNE_MAX) return bad('maxlv');
        const c = tuneCost(sh.id, lv);
        if (s.gold < c) return bad('gold');
        s.gold -= c; s.ships[sh.id][t.k] = lv + 1;
        return { ok: true };
      }
    }
    return bad('bad');
  }

  /* ═════════ 판 시작 · 끝 ═════════ */
  function canStart(g, s, stage, mode) {
    if (g === 'neon' && mode === 'endless') return true;
    return Number.isInteger(stage) && stage >= 1 && stage <= Math.min(STAGES, s.clear + 1);
  }
  /** 화면이 보낸 결과를 믿을 수 있는 만큼으로 줄여요 (elapsed: 실제로 흐른 초) */
  function sanitize(g, run, res, elapsed) {
    const r = res && typeof res === 'object' ? res : {};
    const T = Math.max(0, elapsed + 4);
    if (g === 'surv') {
      const dur = SURV_DUR[run.s - 1];
      const t = num(r.t, 0, Math.min(T, dur + 900));
      const k = int(r.k, 0, Math.floor(t * 12 + 60));
      const c = int(r.c, 0, Math.floor(k * 0.15 + 80));
      const clr = r.clr === true && t >= dur - 3;
      return { t, k, c, clr };
    }
    if (g === 'archer') {
      const t = num(r.t, 0, T);
      const room = int(r.room, 0, Math.min(ARCH_ROOMS, Math.floor(t / 5)));
      const k = int(r.k, 0, Math.floor(t * 4 + 40));
      const c = int(r.c, 0, Math.floor(k * 0.4 + room * 6 + 40));
      const clr = r.clr === true && room >= ARCH_ROOMS;
      return { t, k, c, room, clr };
    }
    // neon
    const t = num(r.t, 0, T);
    if (run.m === 'endless') {
      const sc = int(r.sc, 0, Math.floor(t * 480 + 500));
      const o = int(r.o, 0, Math.floor(t * 6 + 10));
      return { t, sc, o };
    }
    const L = NEON_LEN(run.s);
    const d = num(r.d, 0, Math.min(L, t * NEON_V1(run.s) * 1.9 + 40));
    const o = int(r.o, 0, Math.floor(d / 26 * 1.6 + 5));
    const tot = int(r.tot, 0, Math.floor(L / 26 * 1.6 + 5));
    const clr = r.clr === true && d >= L - 1;
    return { t, d, o, tot: Math.max(tot, o), clr, hit: int(r.hit, 0, 99) };
  }
  /** 판 끝: 보상 주기 · 진행 저장 → { rw: 화면에 보여 줄 보상, rec: 순위 기록 값(없으면 null), win } */
  function finish(g, s, run, res, rnd) {
    const st = run.s;
    s.runs++;
    if (g === 'neon') {
      const sh = SHIP_BY[s.cur] || SHIPS[0];
      if (run.m === 'endless') {
        const gold = Math.round((Math.min(res.sc, 200000) / 120 + res.o * 1.5) * sh.gold);
        s.gold += gold;
        const best = res.sc > s.best;
        if (best) s.best = res.sc;
        return { rw: { gold, sc: res.sc, best }, rec: s.best || null, win: best };
      }
      let gold = res.o * 3 + Math.round(neonClearGold(st) * (res.clr ? 1 : 0.35 * (res.d / NEON_LEN(st))));
      gold = Math.round(gold * sh.gold);
      let stars = 0;
      if (res.clr) {
        stars |= 1;
        if (res.tot > 0 && res.o >= res.tot * 0.8) stars |= 2;
        if (!res.hit) stars |= 4;
      }
      const old = s.stars[st - 1], firstClr = res.clr && !(old & 1);
      if (firstClr) gold += neonClearGold(st) * 2;
      s.stars[st - 1] = old | stars;
      if (res.clr && st === s.clear + 1) s.clear = st;
      s.gold += gold;
      return { rw: { gold, stars, newStars: stars & ~old, first: firstClr }, rec: null, win: res.clr };
    }
    const S = stats(g, s);
    const frac = g === 'surv' ? (res.clr ? 1 : Math.min(0.99, res.t / (SURV_DUR[st - 1] + 45))) : (res.clr ? 1 : Math.min(0.99, res.room / ARCH_ROOMS));
    const cv = coinVal(st);
    let gold = res.c * cv + Math.round(clearGold(st) * (res.clr ? 1 : 0.5 * frac));
    gold = Math.round(gold * (1 + S.gold));
    let gem = 0;
    const items = [];
    const first = res.clr && !(s.first & (1 << (st - 1)));
    if (res.clr) {
      if (first) {
        s.first |= 1 << (st - 1);
        gem += 20 + 10 * st;
        if (s.items.length < INV_MAX) items.push({ ...newItem(g, s, rnd, FIRST_R[st - 1], FIRST_SLOT[st - 1]) });
      } else {
        gem += 5;
        if (rnd() < 0.35 && s.items.length < INV_MAX) items.push({ ...newItem(g, s, rnd, pickOdds(DROP_ODDS(st), rnd)) });
      }
      if (st === s.clear + 1) s.clear = st;
    }
    s.prog[st - 1] = Math.max(s.prog[st - 1], Math.round(frac * 100) / 100);
    s.gold = Math.min(1e9, s.gold + gold); s.gem = Math.min(1e9, s.gem + gem);
    return { rw: { gold, gem, items, first, frac, clr: res.clr }, rec: recOf(s), win: res.clr };
  }
  /** 순위 기록 값: 깬 스테이지 수 + 다음 스테이지 진행(0 ~ 0.99) */
  const recOf = s => (s.clear >= STAGES ? STAGES : Math.round((s.clear + Math.min(0.99, s.prog[s.clear] || 0)) * 100) / 100);
  /** 순위 값 보여 주기 (account.js REC_FMT) */
  const recText = v => {
    v = Number(v) || 0;
    const n = Math.floor(v + 1e-6), f = Math.round((v - n) * 100);
    if (n >= STAGES) return `${STAGES}스테이지 클리어`;
    if (f <= 0) return n ? `${n}스테이지 클리어` : '1스테이지 0%';
    return `${n + 1}스테이지 ${f}%`;
  };

  return {
    GAMES, STAGES, RAR, SLOTS, SLOT_N, PERK, ITEMS, START, HERO, TAL, TAL_BY, INV_MAX, FREE_MS, CHEST, SELL, REVIVE_GEM,
    SURV_DUR, ARCH_ROOMS, REC_POWER, FIRST_R, FIRST_SLOT, SHIPS, SHIP_BY, TUNE, TUNE_MAX, NEON_LEN, NEON_V0, NEON_V1,
    upCost, spentTo, talCost, tuneCost, clearGold, coinVal, neonClearGold, itemStats, stats, power,
    fresh, norm, act, canStart, sanitize, finish, recOf, recText, pickOdds,
  };
});
