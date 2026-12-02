// 🎒 키우기 게임 저장 검사 (v16.1) — 규칙 public/js/shared/meta-core.js + 서버 lib/meta.js
//  - 처음 저장(기본 장비) · 능력치 · 강화 · 합성(재료 골드 돌려받기) · 자동 합성 · 판매 · 상자 · 재능 · 기체 · 튜닝
//  - 판 결과는 실제로 흐른 시간으로 줄여요 (빨리 끝냈다고 속일 수 없어요) · 처음 깨면 보석 + 장비 · 순위 기록은 서버가
//  - v16 생존 특공대: 30스테이지 · 난이도(하 · 중 · 상 · 지옥) · 도감 · 판 재능 · 강화 대성공 · 레전더리 등급 · v1 저장 옮기기
//  - v16.1: 신화(7번째) 등급 · 합성 재료 고르기 · 🔒 잠금 · 다이아 상자 · 10개 뽑기 할인 · 50개마다 확정 뽑기권
let fails = 0;
const ok = (c, m, x = '') => { console.log((c ? '  ✅ ' : '  ❌ ') + m, c ? '' : x); if (!c) fails++; };
const M = require('../public/js/shared/meta-core');
const seq = (...xs) => { let i = 0; return () => xs[i++ % xs.length]; };
const NOW = 1.8e12;

console.log('▶ 처음 저장 · 능력치');
{
  const s = M.fresh('surv', NOW);
  ok(s.items.length === 2 && s.eq.weapon && s.eq.armor && s.gold === 0 && s.clear === 0, '기본 장비 2개(블래스터 · 방탄 조끼)를 끼고 시작');
  const st = M.stats('surv', s);
  ok(st.atk === 30 && st.hp === 170 && st.wpn.id === 'blaster' && st.startLv === 1, `공격력 30 · 체력 170 (${st.atk} · ${st.hp})`);
  const a = M.fresh('archer', NOW);
  ok(M.stats('archer', a).wpn.id === 'bow' && M.stats('archer', a).startAb === 0, '궁수 던전은 나무 활 · 가죽 갑옷');
  const n = M.fresh('neon', NOW);
  ok(n.cur === 'spark' && n.ships.spark && M.stats('neon', n).steer === 1, '네온 호라이즌은 스파크 기체');
  ok(M.upCost(1) === 30 && M.upCost(10) > M.upCost(9) && M.spentTo(3) === M.upCost(1) + M.upCost(2), '강화 비용은 레벨마다 올라요');
}

console.log('▶ 강화 · 합성 · 판매');
{
  const s = M.fresh('surv', NOW); s.gold = 1000;
  const w = s.items[0];
  let r = M.act('surv', s, 'up', { u: w.u, n: 3 }, seq(0.9), NOW);                 // 대성공 없이 (rnd 0.9)
  ok(r.ok && w.lv === 4 && s.gold === 1000 - M.spentTo(4), `강화 3번 (레벨 ${w.lv} · 남은 골드 ${s.gold})`);
  s.gold = 1e6;
  M.act('surv', s, 'up', { u: w.u, n: 50 }, Math.random, NOW);
  ok(w.lv === 10, '일반 등급은 10레벨까지');
  ok(M.act('surv', s, 'up', { u: w.u }, Math.random, NOW).why === 'maxlv', '더 올리면 maxlv');
  const m1 = { u: s.seq++, id: 'saber', r: 0, lv: 5 }, m2 = { u: s.seq++, id: 'shotgun', r: 0, lv: 1 }, ar = { u: s.seq++, id: 'suit', r: 0, lv: 1 };
  s.items.push(m1, m2, ar);
  const g0 = s.gold;
  ok(M.act('surv', s, 'merge', { us: [w.u, m1.u, ar.u] }, Math.random, NOW).why === 'merge', '다른 칸 장비는 합성 안 돼요');
  r = M.act('surv', s, 'merge', { us: [w.u, m1.u, m2.u] }, Math.random, NOW);
  ok(r.ok && w.r === 1 && w.lv === 10 && s.items.length === 3 && s.gold === g0 + M.spentTo(5), '같은 칸 · 같은 등급 3개 → 고급 (재료 강화 골드는 돌려받아요)');
  ok(M.act('surv', s, 'sell', { u: w.u }, Math.random, NOW).why === 'equipped', '끼고 있는 장비는 못 팔아요');
  const g1 = s.gold;
  ok(M.act('surv', s, 'sell', { u: ar.u }, Math.random, NOW).ok && s.gold === g1 + M.SELL[0], '판매하면 골드');
  ok(M.act('surv', s, 'unequip', { slot: 'weapon' }, Math.random, NOW).why === 'needweapon', '무기는 뺄 수 없어요');
  ok(M.act('surv', s, 'unequip', { slot: 'armor' }, Math.random, NOW).ok && !s.eq.armor, '갑옷은 뺄 수 있어요');
  // 자동 합성: 신발 일반 7개 → 고급 2개 + 일반 1개
  for (let i = 0; i < 7; i++) s.items.push({ u: s.seq++, id: i % 2 ? 'boots' : 'sneaker', r: 0, lv: 1 + i });
  r = M.act('surv', s, 'mergeAll', {}, Math.random, NOW);
  const shoes = s.items.filter(x => M.ITEMS.surv[x.id].slot === 'shoe');
  ok(r.ok && r.out.n === 2 && shoes.length === 3 && shoes.filter(x => x.r === 1).length === 2, `자동 합성 (${r.out && r.out.n}번)`);
  ok(shoes.filter(x => x.r === 1).map(x => x.lv).sort((a, b) => b - a).join() === '7,4', '셋 중 레벨 높은 장비를 남겨요 (7 · 4)');
  ok(M.act('surv', s, 'mergeAll', {}, Math.random, NOW).why === 'nomerge', '더 합성할 게 없으면 nomerge');
}

console.log('▶ 상자 · 재능 · 부활');
{
  const s = M.fresh('archer', NOW);
  let r = M.act('archer', s, 'chest', { k: 'free' }, seq(0.5, 0.1, 0.2), NOW);
  ok(r.ok && r.out.item && s.items.length === 3 && s.free === NOW, '무료 상자 (처음엔 바로 열려요)');
  ok(M.act('archer', s, 'chest', { k: 'free' }, Math.random, NOW + 1000).why === 'wait', '4시간 안에는 다시 못 열어요');
  ok(M.act('archer', s, 'chest', { k: 'free' }, Math.random, NOW + M.FREE_MS).ok, '4시간 뒤엔 다시');
  ok(M.act('archer', s, 'chest', { k: 'gem' }, Math.random, NOW).why === 'gem', '보석이 없으면 보석 상자는 못 열어요');
  s.gem = 500;
  r = M.act('archer', s, 'chest', { k: 'gem' }, seq(0.999, 0.3, 0.3), NOW);
  ok(r.ok && r.out.item.r === 4 && s.gem === 380, `보석 상자는 고급 이상 (${r.out && r.out.item.r})`);
  ok(M.act('archer', s, 'chest', { k: '__proto__' }, Math.random, NOW).why === 'bad', '이상한 상자 이름 → bad');
  s.gold = 10000;
  r = M.act('archer', s, 'tal', { k: 'atk' }, Math.random, NOW);
  ok(r.ok && s.tal.atk === 1 && s.gold === 10000 - M.talCost('atk', 0), '재능 레벨업');
  const a0 = M.stats('archer', s).atk;
  M.act('archer', s, 'tal', { k: 'atk' }, Math.random, NOW);
  ok(M.stats('archer', s).atk > a0, '재능이 공격력에 반영돼요');
  ok(M.act('archer', s, 'revive', {}, Math.random, NOW).why === 'norun', '판 밖에서는 부활 없음');
  s.run = { id: 'x', s: 1, at: NOW, rv: 0, m: '' };
  ok(M.act('archer', s, 'revive', {}, Math.random, NOW).ok && s.gem === 380 - 30, '부활 (보석 30)');
  ok(M.act('archer', s, 'revive', {}, Math.random, NOW).why === 'once', '부활은 한 판에 한 번');
  for (let i = 0; i < 100; i++) s.items.push({ u: s.seq++, id: 'fang', r: 0, lv: 1 });
  ok(M.act('archer', s, 'chest', { k: 'gold' }, Math.random, NOW).why === 'full', '가방이 가득 차면 상자를 못 열어요');
}

console.log('▶ 저장 고치기 (norm)');
{
  const s = M.norm('surv', { gold: -5, gem: 'x', items: [{ u: 1, id: 'saber', r: 9, lv: 999 }, { u: 1, id: 'saber' }, { u: 3, id: 'nope' }, null], eq: { weapon: 7, armor: 1 }, tal: { atk: 99, zz: 3 }, prog: [2, -1], run: { id: 5 } }, NOW);
  ok(s.gold === 0 && s.gem === 0 && s.items.length === 1 && s.items[0].r === 6 && s.items[0].lv === 70, '이상한 값은 고쳐요 (등급은 신화 · 레벨 70 까지)');
  ok(s.eq.weapon === 1 && !s.eq.armor && s.tal.atk === 20 && !s.tal.zz && s.prog[0] === 1 && s.prog[1] === 0 && s.run === null, '칸이 안 맞는 장착 · 모르는 재능은 버려요');
  ok(M.norm('surv', { items: [] }, NOW).eq.weapon > 0, '무기가 없으면 기본 무기를 줘요');
  ok(M.norm('zzz', {}, NOW) === null, '모르는 게임 → null');
  const n = M.norm('neon', { gold: 5, ships: { omega: { s: 9 }, hacker: {} }, cur: 'hacker', stars: [7, 9] }, NOW);
  ok(n.ships.spark && n.ships.omega.s === 5 && !n.ships.hacker && n.cur === 'spark' && n.stars[1] === 7, '네온: 모르는 기체는 버리고 튜닝은 5까지');
}

console.log('▶ 판 결과 확인 (sanitize · finish)');
{
  const s = M.fresh('surv', NOW);
  const run = { id: 'r', s: 1, at: NOW, rv: 0, m: '' };
  let res = M.sanitize('surv', run, { t: 400, k: 99999, c: 9999, clr: true }, 30);
  ok(res.t === 34 && !res.clr && res.k <= 34 * 18 + 60 && res.c <= res.k * 0.2 + 160, `30초만 지났는데 다 깼다고 보내면 → 34초 · 클리어 아님 (${JSON.stringify(res)})`);
  res = M.sanitize('surv', run, { t: 305, k: 1500, c: 60, clr: true }, 320);
  ok(res.clr && res.t === 305, '시간이 맞으면 클리어');
  let out = M.finish('surv', s, run, res, seq(0.4, 0.5, 0.5));
  ok(out.win && s.clear === 1 && out.rw.first && out.rw.gem === 26 && out.rw.items.length === 1 && out.rw.items[0].r === M.FIRST_R_SV[0] && M.ITEMS.surv[out.rw.items[0].id].slot === 'weapon', `처음 깨면 보석 26 + 고급 무기 (${JSON.stringify(out.rw)})`);
  ok(out.rw.gold === 60 * M.coinVal(1) + M.clearGold(1), `골드 = 동전 + 클리어 보너스 (${out.rw.gold})`);
  ok(out.rec === 1002 && M.recText(out.rec) === '1스테이지 · 정복 2점' && s.best[0] === 2 && s.fd[0] === 2, `순위 값 = 깬 스테이지 × 1000 + 정복 점수 → ${M.recText(out.rec)}`);
  res = M.sanitize('surv', { s: 2 }, { t: 150, k: 400, c: 10 }, 160);
  out = M.finish('surv', s, { s: 2 }, res, Math.random);
  ok(!out.win && s.clear === 1 && s.prog[1] > 0.3 && out.rec === 1002, `지면 진행만 (${M.recText(out.rec)})`);
  ok(M.recText(0) === '1스테이지 0%' && M.recText(10) === '10스테이지 클리어' && M.recText(4.07) === '5스테이지 7%', '순위 글자');
  ok(!M.canStart('surv', s, 3) && M.canStart('surv', s, 2) && !M.canStart('surv', s, 0), '다음 스테이지까지만 시작할 수 있어요');
  const a = M.fresh('archer', NOW);
  res = M.sanitize('archer', { s: 1 }, { t: 20, room: 10, clr: true, k: 50, c: 5 }, 20);
  ok(res.room === 4 && !res.clr, '방 하나에 5초는 걸려요 (20초 → 4방까지)');
  res = M.sanitize('archer', { s: 1 }, { t: 240, room: 10, clr: true, k: 60, c: 30 }, 250);
  out = M.finish('archer', a, { s: 1 }, res, Math.random);
  ok(out.win && a.clear === 1 && a.gem === 30, '궁수 던전 1스테이지 클리어');
  const n = M.fresh('neon', NOW);
  res = M.sanitize('neon', { s: 1, m: '' }, { t: 60, d: 3000, o: 50, tot: 55, clr: true, hit: 0 }, 61);
  out = M.finish('neon', n, { s: 1, m: '' }, res, Math.random);
  ok(out.win && n.clear === 1 && n.stars[0] === 7 && out.rw.first && out.rw.gold > 0, `코스 완주 · 별 3개 (${JSON.stringify(out.rw)})`);
  res = M.sanitize('neon', { s: 1, m: '' }, { t: 5, d: 3000, clr: true }, 5);
  ok(!res.clr && res.d < 3000, '5초 만에 3000을 달릴 수는 없어요');
  res = M.sanitize('neon', { s: 0, m: 'endless' }, { t: 100, sc: 1e9, o: 5 }, 100);
  out = M.finish('neon', n, { s: 0, m: 'endless' }, res, Math.random);
  ok(res.sc <= 100 * 480 + 500 && out.rec === n.best && n.best > 0, `무한 질주 점수도 시간에 맞게 (${res.sc})`);
  ok(M.act('neon', n, 'buy', { ship: 'blade' }, Math.random, NOW).why === 'gold', '골드가 모자라면 기체를 못 사요');
  n.gold = 20000;
  ok(M.act('neon', n, 'buy', { ship: 'blade' }, Math.random, NOW).ok && n.cur === 'blade' && n.gold === 18500, '기체 사기 (바로 타요)');
  ok(M.act('neon', n, 'tune', { ship: 'blade', k: 's' }, Math.random, NOW).ok && n.ships.blade.s === 1 && M.stats('neon', n).steer > 1.25, '튜닝');
  ok(M.act('neon', n, 'pick', { ship: 'omega' }, Math.random, NOW).why === 'notowned', '없는 기체는 못 골라요');
}

console.log('▶ v16 생존 특공대: 난이도 · 도감 · 재능 · 대성공 · 옮기기');
{
  const s = M.fresh('surv', NOW);
  ok(s.v === 2 && s.prog.length === 30 && s.best.length === 30 && s.fd.length === 30 && Array.isArray(s.dex), '저장 v2 (스테이지 30 · 난이도별 기록 · 도감)');
  ok(M.NST('surv') === 30 && M.NST('archer') === 10 && M.SURV_DUR.length === 30 && M.SURV_DUR.every(t => t >= 300 && t <= 420), '생존 특공대만 30스테이지 · 한 판 5 ~ 7분');
  ok(M.canStart('surv', s, 1, '', 1) && M.canStart('surv', s, 1, '', 3) && !M.canStart('surv', s, 1, '', 4) && !M.canStart('surv', s, 1, '', 5), '지옥은 그 스테이지를 「상」으로 깨야 · 난이도는 1 ~ 4');
  // 「상」으로 깨기 → 지옥 열림 · 난이도별 첫 클리어
  const run = d => ({ id: 'r', s: 1, at: NOW, rv: 0, m: '', d });
  const res = M.sanitize('surv', run(3), { t: 305, k: 1500, c: 60, clr: true, got: ['w:blaster', 'w:nope', 'e:blaster', 'h:2', 'h:1'] }, 320);
  ok(res.clr && res.got.join() === 'w:blaster,e:blaster,h:1' && res.hid === 1, `도감: 모르는 칸 · 다른 챕터 히든은 버려요 (${res.got})`);
  let out = M.finish('surv', s, run(3), res, seq(0.9, 0.5, 0.5));
  ok(out.win && s.best[0] === 3 && (s.fd[0] & 4) && out.rw.gem === Math.round(26 * 1.5) + 3 + 10 + 50 && out.rw.dex.length === 3, `상 첫 클리어: 보석 ×1.5 + 도감 보석 (${out.rw.gem})`);
  ok(out.rw.items[0].r === M.FIRST_R_SV[0] + 1, '상 첫 클리어 장비는 한 등급 위');
  ok(M.canStart('surv', s, 1, '', 4), '이제 1스테이지 지옥이 열려요');
  const g3 = out.rw.gold;
  out = M.finish('surv', s, run(4), M.sanitize('surv', run(4), { t: 305, k: 1500, c: 60, clr: true }, 320), seq(0.9, 0.5, 0.5));
  ok(out.rw.first && s.best[0] === 4 && out.rw.gold > g3 * 1.8, `지옥 첫 클리어 · 골드 ×3.5 (${g3} → ${out.rw.gold})`);
  out = M.finish('surv', s, run(4), M.sanitize('surv', run(4), { t: 305, k: 1500, c: 60, clr: true }, 320), seq(0.9, 0.5, 0.5));
  ok(!out.rw.first && out.rw.gem === 12, '다시 깨면 지옥 보석 12');
  ok(M.recOf(s) === 1005 && M.conquer(s) === 5, `정복 점수: 지옥 5점 (${M.recText(M.recOf(s))})`);
  // 도감 보너스
  const s2 = M.fresh('surv', NOW); const a0 = M.stats('surv', s2).atk;
  s2.dex = M.DEX_KEYS.slice(0, 20);
  ok(M.dexBonus(s2) === 0.04 && M.stats('surv', s2).atk > a0 && M.DEX_KEYS.length === 63, `도감 20칸 → 공격 · 체력 +4% (${a0} → ${M.stats('surv', s2).atk})`);
  // 새 무기는 스테이지를 깨면 나와요
  ok(!M.svPool(0).w.includes('axe') && M.svPool(1).w.includes('axe') && M.svPool(12).w.includes('bird_b') && !M.svPool(30).w.includes('blaster'), '깬 스테이지만큼 무기가 풀려요 (주무기는 장착으로)');
  // 판 재능 (생존 특공대만)
  s2.gold = 1e6;
  ok(M.act('surv', s2, 'tal', { k: 'reroll' }, Math.random, NOW).ok && M.stats('surv', s2).reroll === 2 && M.act('archer', M.fresh('archer', NOW), 'tal', { k: 'reroll' }, Math.random, NOW).why === 'bad', '다시 뽑기 재능 (궁수 던전에는 없어요)');
  // 강화 대성공
  const w = s2.items[0], lv0 = w.lv;
  let r = M.act('surv', s2, 'up', { u: w.u, n: 1 }, seq(0.01), NOW);
  ok(r.ok && w.lv === lv0 + 2 && r.out.great === 1 && r.out.buys === 1, `강화 대성공: 한 번 값으로 +2 (${lv0} → ${w.lv})`);
  r = M.act('surv', s2, 'up', { u: w.u, n: 3 }, seq(0.9), NOW);
  ok(r.ok && r.out.n === 3 && r.out.great === 0, '보통은 +1씩');
  // 레전더리 · 신화 · 주무기 등급
  const m = { ...s2, items: [{ u: 1, id: 'blaster', r: 5, lv: 1 }], eq: { weapon: 1 } };
  ok(M.RAR[5].n === '레전더리' && M.stats('surv', m).startLv === 5 && M.stats('surv', m).mainK === 1.45, '레전더리 무기 (v16 의 신화): 판 시작 Lv5 · 주무기 피해 +45%');
  m.items[0].r = 6;
  ok(M.RAR.length === 7 && M.RAR[6].n === '신화' && M.RAR[6].max === 70 && M.stats('surv', m).startLv === 6 && M.stats('surv', m).mainK === 1.6, '신화 무기 (v16.1): 판 시작 Lv6 · 주무기 피해 +60% · 최대 Lv70');
  // v1 → v2 옮기기 (v15 저장)
  const old = { gold: 500, gem: 40, clear: 4, first: 0b1011, prog: [1, 1, 1, 1, 0.5, 0, 0, 0, 0, 0], items: [], eq: {}, tal: { atk: 3 } };
  const v2 = M.norm('surv', old, NOW);
  ok(v2.v === 2 && v2.clear === 4 && v2.best.slice(0, 5).join() === '2,2,2,2,0' && v2.fd[0] === 2 && v2.fd[2] === 0 && v2.fd[3] === 2 && v2.prog[4] === 0.5 && v2.gold === 500, `v15 저장 → v16 (깬 스테이지는 「중」 기록 · 첫 클리어 표시 그대로)`);
}

console.log('▶ v16.1 신화 · 합성 재료 고르기 · 잠금 · 다이아 상자 · 10개 · 확정 뽑기권');
{
  ok([M.MAIN_LV, M.MAIN_K, M.ARCH_AB, M.SELL].every(a => a.length === M.RAR.length) && Object.values(M.PERK).every(p => p.v.length === M.RAR.length - 2), '등급마다 표가 다 있어요 (주무기 · 궁수 어빌리티 · 판매 · 덤)');
  const odds = M.CHEST.dia.odds, tot = odds.reduce((a, b) => a + b, 0);
  ok(M.CHEST.dia.cost === 300 && Math.abs(tot - 100) < 1e-9 && odds[6] === 0.001 && odds[5] === 0.5 && odds[4] === 5 && odds[3] === 35 && odds[0] + odds[1] === 0, `다이아 상자 300 · 신화 0.001% · 레전더리 0.5% · 전설 5% · 영웅 35% · 나머지 희귀 (합 ${tot})`);
  ok(M.chestCost('gem', 10) === 1080 && M.chestCost('dia', 10) === 2700 && M.chestCost('gold', 10) === 13500 && M.chestCost('dia', 1) === 300, '10개 한 번에 = 10% 할인');
  const s = M.fresh('surv', NOW); s.gem = 2700 * 5 + 300 * 3; s.gold = 0;
  let r = M.act('surv', s, 'chest', { k: 'dia', n: 10 }, () => 0.5, NOW);
  ok(r.ok && r.out.items.length === 10 && s.items.length === 12 && s.gem === 2700 * 4 + 900 && s.pity.dia === 10 && !r.out.tix && r.out.items.every(it => it.r === 2), `다이아 10개: 보석 2,700 · 10개 받기 · 50개 셈 10 (희귀 ${r.out.items.filter(x => x.r === 2).length})`);
  for (let i = 0; i < 4; i++) r = M.act('surv', s, 'chest', { k: 'dia', n: 10 }, () => 0.5, NOW);
  ok(r.ok && r.out.tix === 1 && s.tix.dia === 1 && s.pity.dia === 0, '50개째에 레전더리 확정 뽑기권 1장 · 다시 0부터');
  r = M.act('surv', s, 'chest', { k: 'dia' }, () => 0.99999999, NOW);
  ok(r.ok && r.out.item.r === 6 && s.pity.dia === 1, '아주 운 좋으면 신화 (0.001%)');
  r = M.act('surv', s, 'tix', { k: 'dia' }, () => 0.1, NOW);
  ok(r.ok && r.out.sure && r.out.item.r === 5 && !s.tix.dia, '확정 뽑기권 → 레전더리');
  ok(M.act('surv', s, 'tix', { k: 'dia' }, Math.random, NOW).why === 'notix' && M.act('surv', s, 'tix', { k: 'gold' }, Math.random, NOW).why === 'bad', '뽑기권이 없으면 notix · 보급 상자는 뽑기권 없음');
  s.gem = 120 * 49; s.pity = {}; s.items = s.items.slice(0, 5);
  for (let i = 0; i < 49; i++) M.act('surv', s, 'chest', { k: 'gem' }, () => 0.5, NOW);
  ok(s.pity.gem === 49 && !s.tix.gem, '보석 상자 49개 → 아직');
  s.gem = 1080; s.items = s.items.slice(0, 5);
  r = M.act('surv', s, 'chest', { k: 'gem', n: 10 }, () => 0.5, NOW);
  ok(r.ok && r.out.tix === 1 && s.tix.gem === 1 && s.pity.gem === 9, '10개로 50을 넘으면 뽑기권 · 남은 9개는 다음으로');
  r = M.act('surv', s, 'tix', { k: 'gem' }, () => 0.3, NOW);
  ok(r.ok && r.out.item.r === 4, '보석 상자 확정 뽑기권 → 전설');
  s.gem = 99999; while (s.items.length < M.INV_MAX - 5) s.items.push({ u: s.seq++, id: 'belt', r: 0, lv: 1 });
  ok(M.act('surv', s, 'chest', { k: 'dia', n: 10 }, Math.random, NOW).why === 'full10' && M.act('surv', s, 'chest', { k: 'dia' }, Math.random, NOW).ok, '10개는 가방에 10칸이 있어야 · 1개는 돼요');
  ok(M.act('surv', s, 'chest', { k: 'free', n: 10 }, Math.random, NOW + M.FREE_MS * 2).out.items.length === 1, '무료 상자는 10개 뽑기 없음');
  const n = M.norm('surv', JSON.parse(JSON.stringify({ ...s, pity: { dia: 77, gem: 3, zz: 5 }, tix: { gem: 2, hack: 9 } })), NOW);
  ok(n.pity.dia === 49 && n.pity.gem === 3 && !n.pity.zz && n.tix.gem === 2 && !n.tix.hack, '저장 고치기: 셈은 49까지 · 모르는 상자는 버려요');
}
{
  // 합성 재료 직접 고르기 · 잠금
  const s = M.fresh('surv', NOW); s.gold = 0;
  const mk = (lv, lk) => { const it = { u: s.seq++, id: 'tglove', r: 3, lv }; if (lk) it.lk = 1; s.items.push(it); return it; };
  const a = mk(10), b = mk(30), c = mk(5), d = mk(20, true), e = mk(15);
  let r = M.act('surv', s, 'merge', { us: [a.u, e.u, c.u] }, Math.random, NOW);
  ok(r.ok && a.r === 4 && a.lv === 10 && !s.items.includes(e) && !s.items.includes(c) && s.items.includes(b) && s.gold === M.spentTo(15) + M.spentTo(5), '고른 재료 2개만 써요 (레벨 그대로 · 강화 골드 돌려받기)');
  ok(M.act('surv', s, 'merge', { us: [b.u, d.u, mk(1).u] }, Math.random, NOW).why === 'lkitem', '🔒 잠근 장비는 재료로 못 써요');
  ok(M.act('surv', s, 'sell', { u: d.u }, Math.random, NOW).why === 'lkitem', '🔒 잠근 장비는 못 팔아요');
  r = M.act('surv', s, 'lock', { u: d.u }, Math.random, NOW);
  ok(r.ok && r.out.lk === false && !d.lk, '잠금 풀기');
  r = M.act('surv', s, 'lock', { u: b.u }, Math.random, NOW);
  ok(r.ok && r.out.lk === true && b.lk === 1 && M.norm('surv', JSON.parse(JSON.stringify(s)), NOW).items.find(x => x.u === b.u).lk === 1, '잠그기 · 저장해도 그대로');
  // 자동 합성: 잠근 것은 빼고 · max 까지만
  const t = M.fresh('surv', NOW);
  for (let i = 0; i < 9; i++) t.items.push({ u: t.seq++, id: 'boots', r: 3, lv: i + 1 });
  t.items[2 + 3].lk = 1;                                                  // 하나 잠그기 (boots 4)
  r = M.act('surv', t, 'mergeAll', { max: 4 }, Math.random, NOW);
  const boots = t.items.filter(x => x.id === 'boots');
  ok(r.ok && r.out.n === 2 && boots.filter(x => x.r === 4).length === 2 && boots.some(x => x.lk && x.r === 3) && !boots.some(x => x.r === 5), `자동 합성 (전설까지만): 잠근 것은 그대로 · ${r.out && r.out.n}번`);
  const t2 = M.fresh('surv', NOW);
  for (let i = 0; i < 9; i++) t2.items.push({ u: t2.seq++, id: 'boots', r: 4, lv: i + 1 });
  ok(M.act('surv', t2, 'mergeAll', { max: 4 }, Math.random, NOW).why === 'nomerge', '전설까지만이면 전설 3개는 안 건드려요');
  r = M.act('surv', t2, 'mergeAll', {}, Math.random, NOW);
  ok(r.ok && r.out.n === 4 && t2.items.filter(x => x.id === 'boots' && x.r === 6).length === 1, `끝까지: 전설 9개 → 레전더리 3개 → 신화 1개 (${r.out && r.out.n}번)`);
  ok(M.act('surv', t2, 'merge', { us: t2.items.filter(x => x.r === 6).map(x => x.u).concat([1, 2]).slice(0, 3) }, Math.random, NOW).ok === false, '신화는 더 합성 못 해요');
}

console.log('▶ 서버 (lib/meta.js)');
(async () => {
  const acc = require('../lib/accounts')({
    io: { emit() {}, to: () => ({ emit() {} }) }, rooms: new Map(), registry: () => ({}), ipOf: () => '10.0.0.1', cloud: false,
    H: { finishGame() {}, endToLobby() {}, participants: () => [], pushRoom() {} },
  });
  const users = acc._test.users, N = acc._test.normalize;
  users.set('p', N({ id: 'p', name: '철수', created: 1, seen: 1 }));
  const A = { ...acc._int, ready: () => true, limiter: () => () => true };
  const META = require('../lib/meta')({ acc: { _int: A } });
  const sock = uid => { const s = { id: 's' + uid, data: { uid }, h: {} }; META.attach(s, (e, fn) => { s.h[e] = fn; }); return s; };
  const call = (s, ev, d) => new Promise(res => s.h[ev](d, res));
  const sp = sock('p'), sg = sock(null);
  ok((await call(sg, 'meta:get', { g: 'surv' })).why === 'login', '손님 → login (화면은 이 기기에 저장해요)');
  ok((await call(sp, 'meta:get', { g: 'zz' })).why === 'bad', '모르는 게임 → bad');
  let r = await call(sp, 'meta:get', { g: 'surv' });
  ok(r.ok && r.save.items.length === 2 && users.get('p').meta.surv, '처음 열면 기본 장비로 저장');
  r = await call(sp, 'meta:act', { g: 'surv', op: 'chest', a: { k: 'free' } });
  ok(r.ok && r.out.item && r.save.items.length === 3, '서버에서 상자 열기');
  ok((await call(sp, 'meta:start', { g: 'surv', s: 2 })).why === 'locked', '안 열린 스테이지는 시작 못 해요');
  ok((await call(sp, 'meta:start', { g: 'surv', s: 1, d: 4 })).why === 'hell', '지옥은 「상」으로 깨기 전엔 hell');
  r = await call(sp, 'meta:start', { g: 'surv', s: 1 });
  ok(r.ok && r.id && r.stats.atk === 30, '판 시작 (능력치를 같이 줘요)');
  const id = r.id;
  r = await call(sp, 'meta:end', { g: 'surv', id, res: { t: 320, k: 1500, c: 60, clr: true } });
  ok(r.ok && !r.rw.clr && r.res.t < 10 && users.get('p').meta.surv.clear === 0, `바로 깼다고 보내도 실제 시간만큼만 (${r.res.t.toFixed(1)}초)`);
  ok(r.gain && r.gain.ok && r.gain.xp > 0, `계정 경험치 +${r.gain && r.gain.xp}`);
  ok((await call(sp, 'meta:end', { g: 'surv', id, res: {} })).why === 'norun', '같은 판을 두 번 끝낼 수 없어요');
  r = await call(sp, 'meta:start', { g: 'surv', s: 1 });
  users.get('p').meta.surv.run.at -= 330 * 1000;                      // 5분 반이 지났다고 치고
  r = await call(sp, 'meta:end', { g: 'surv', id: r.id, res: { t: 310, k: 1400, c: 50, clr: true } });
  const u = users.get('p');
  ok(r.ok && r.rw.clr && u.meta.surv.clear === 1 && u.solo.surv && u.solo.surv.b === 1002 && u.solo.surv.w === 1, `클리어 → 진행 · 순위 기록(${u.solo.surv && u.solo.surv.b}) · 승리`);
  ok(r.gain && r.gain.ok && r.gain.short, '15초 안에 또 끝낸 판은 경험치 없이 (다른 싱글 게임과 같아요)');
  ok(A.META_KEYS.has('surv') && A.META_KEYS.has('neon') && A.SOLO_KEYS.has('archer'), '키우기 게임 기록은 acct:solo 로 못 보내요 (META_KEYS)');
  const back = N(JSON.parse(JSON.stringify(u)));
  ok(back.meta.surv.clear === 1 && back.meta.surv.items.length === u.meta.surv.items.length && !back.meta.zz, '저장했다 다시 읽어도 그대로 (accounts normalize)');
  console.log(fails ? `\n❌ ${fails}개 실패` : '\n✅ 키우기 게임 저장 검사 통과');
  process.exit(fails ? 1 : 0);
})();
