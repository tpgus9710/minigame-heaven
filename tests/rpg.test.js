// 🧟🏹 키우기 게임 규칙 검사 (v15.0) — 생존 특공대(public/js/shared/surv-core.js) · 궁수 던전(public/js/shared/arch-core.js)
//  - 같은 씨앗 = 같은 판 · 레벨업 카드 · 진화 · 보스 · 클리어 · 부활 · 멈춰야 쏘기 · 바위 · 방 넘어가기 · 천사/악마 · 부메랑
let fails = 0;
const ok = (c, m, x = '') => { console.log((c ? '  ✅ ' : '  ❌ ') + m, c ? '' : x); if (!c) fails++; };
const M = require('../public/js/shared/meta-core');
const SC = require('../public/js/shared/surv-core');
const AC = require('../public/js/shared/arch-core');
const fresh = g => M.stats(g, M.fresh(g));
const strong = g => ({ ...fresh(g), atk: 900, hp: 20000 });
/** 생존: 적에게서 멀어지며 빙글빙글 */
function survMove(g, k) {
  const h = g.h; let fx = Math.cos(k * 0.02) * 0.4, fy = Math.sin(k * 0.02) * 0.4;
  for (const e of g.en) { const dx = h.x - e.x, dy = h.y - e.y, d = Math.hypot(dx, dy) || 1; if (d < 90) { fx += dx / d; fy += dy / d; } }
  if (g.arena) { fx += (g.arena.x - h.x) / 200; fy += (g.arena.y - h.y) / 200; }
  return { mx: fx, my: fy };
}

console.log('▶ 생존 특공대');
{
  const g = SC.create(7, { stage: 1, stats: fresh('surv'), view: { w: 400, h: 700 } });
  ok(g.w.length === 1 && g.w[0].id === 'blaster' && g.w[0].lv === 1 && g.dur === 300, '장착한 블래스터 Lv1 로 시작 · 1스테이지는 5분');
  const st = fresh('surv'); st.wpn = { id: 'saber', r: 3, lv: 1 }; st.startLv = 3;
  ok(SC.create(1, { stage: 2, stats: st }).w[0].lv === 3 && SC.create(1, { stage: 2, stats: st }).w[0].id === 'saber', '영웅 무기는 Lv3 으로 시작');
  let picks = 0, k = 0;
  while (g.t < 90 && g.phase !== 'dead') { if (g.phase === 'pick') { ok(g.choices.length >= 1 && g.choices.length <= 3, '레벨업 카드 1~3장') || 0; SC.choose(g, 0); picks++; continue; } SC.step(g, survMove(g, k++)); }
  ok(g.kills > 20 && g.h.lv > 2 && picks >= g.h.lv - 1, `90초: 처치 ${g.kills} · 레벨 ${g.h.lv} · 고른 카드 ${picks}`);
  ok(Number.isFinite(g.h.hp) && g.en.every(e => Number.isFinite(e.hp) && Number.isFinite(e.x)), '숫자가 깨지지 않아요 (NaN 없음)');
  // 같은 씨앗 = 같은 판
  const run = () => { const a = SC.create(99, { stage: 3, stats: fresh('surv') }); for (let i = 0; i < 1200; i++) { if (a.phase === 'pick') SC.choose(a, 1); else SC.step(a, { mx: Math.sin(i / 50), my: Math.cos(i / 70) }); } return [a.kills, Math.round(a.h.hp * 100), a.en.length, a.gm.length].join(); };
  ok(run() === run(), `같은 씨앗 · 같은 조작이면 같은 판 (${run()})`);
  // 진화
  const e = SC.create(3, { stage: 1, stats: fresh('surv') });
  e.w[0].lv = 5; e.p.push({ id: 'ammo', lv: 1 });
  const o = SC.options(e);
  ok(o.some(x => x.t === 'evo' && x.id === 'blaster'), '무기 Lv5 + 탄약 강화 → 진화 카드');
  e.pending = 1; SC.step(e, {});
  ok(e.phase === 'pick' && e.choices[0].t === 'evo', '진화 카드는 맨 앞에 꼭 나와요');
  SC.choose(e, 0);
  ok(e.w[0].evo && e.phase === 'play' && SC.describe(e, { t: 'evo', id: 'blaster' }).n === '플라즈마 캐논', '진화: 플라즈마 캐논');
  ok(!SC.options(e).some(x => x.id === 'blaster'), '진화한 무기는 더 안 나와요');
  // 보스 · 클리어
  const b = SC.create(5, { stage: 1, stats: strong('surv') });
  b.t = b.dur - 0.005; SC.step(b, {});
  ok(b.boss && b.phase === 'boss' && b.arena && b.en.length === 1, `시간이 다 되면 보스 (${SC.BOSS_N[b.boss && b.boss.k]}) · 둥근 울타리 · 졸개는 사라져요`);
  ok(Math.round(b.boss.maxHp) === Math.round(SC.BOSS_HP(1)), '보스 체력 = 스테이지 표');
  k = 0; while (b.phase !== 'won' && b.t < b.dur + 200) { if (b.phase === 'pick') { SC.choose(b, 0); continue; } SC.step(b, survMove(b, k++)); }
  const r = SC.result(b);
  ok(b.phase === 'won' && r.clr && r.t > b.dur, `보스를 쓰러뜨리면 클리어 (${Math.round(b.t - b.dur)}초 만에)`);
  ok(M.sanitize('surv', { s: 1 }, r, r.t + 1).clr, '서버도 클리어로 받아요 (시간이 맞으면)');
  // 쓰러짐 · 부활
  const d = SC.create(11, { stage: 10, stats: { ...fresh('surv'), hp: 5 } });
  for (let i = 0; i < 60 * 120 && d.phase !== 'dead'; i++) { if (d.phase === 'pick') SC.choose(d, 0); else SC.step(d, { mx: 0, my: 0 }); }
  ok(d.phase === 'dead' && d.h.hp === 0, '체력 5 로 10스테이지 → 쓰러져요');
  ok(SC.revive(d) && d.phase === 'play' && d.h.hp > 0 && d.h.inv > 0 && d.revived === 1, '부활: 체력 반 · 잠깐 무적');
}

console.log('▶ 궁수 던전');
{
  const g = AC.create(21, { stage: 1, stats: fresh('archer') });
  ok(g.room === 1 && g.kind === 'fight' && g.en.length >= 3 && g.h.y > 600, '1번 방 · 괴물 3마리 이상 · 주인공은 아래쪽');
  for (let i = 0; i < 30; i++) AC.step(g, { mx: 1, my: 0 });
  ok(g.ar.length === 0, '움직이는 동안엔 안 쏴요');
  let shots = 0;
  for (let i = 0; i < 60; i++) { AC.step(g, { mx: 0, my: 0 }); shots += g.ev.filter(e => e[0] === 'shoot').length; }
  ok(shots > 0, `멈추면 쏴요 (1초에 ${shots}번)`);
  // 바위 시야
  const L = AC.create(2, { stage: 1, stats: fresh('archer') });
  L.rocks = [{ x: 200, y: 300, w: 80, h: 40 }];
  ok(!AC.losClear(L, 240, 600, 240, 200) && AC.losClear(L, 100, 600, 100, 200), '바위 너머는 안 보여요 · 옆은 보여요');
  // 방 깨기 → 레벨업 → 문 → 다음 방
  const s = strong('archer');
  const a = AC.create(31, { stage: 1, stats: s });
  a.rocks = []; a.water = [];
  for (let i = 0; i < 60 * 30 && !a.cleared; i++) { if (a.phase === 'pick') AC.choose(a, 0); else AC.step(a, { mx: 0, my: 0 }); }
  ok(a.cleared, '방을 깼어요');
  while (a.phase === 'pick') AC.choose(a, 0);
  ok(a.gate && a.h.lv >= 1, '문이 열려요');
  for (let i = 0; i < 60 * 8 && a.room === 1; i++) AC.step(a, { mx: (240 - a.h.x) / 100, my: -1 });
  ok(a.room === 2 && !a.gate && a.h.y > 600, '문으로 들어가면 2번 방 (아래에서 시작)');
  // 천사 · 악마
  const n = AC.create(41, { stage: 1, stats: s });
  n.room = 4; n.hitThisRoom = false; n.kind = 'elite';
  n.en = []; n.phase = 'play'; n.gate = true; n.h.x = 240; n.h.y = 10; AC.step(n, {});
  ok(n.room === 5 && n.kind === 'angel' && n.npc.k === 'devil', '4번 방을 안 맞고 깨면 악마가 나와요');
  for (let i = 0; i < 40 && n.phase === 'play'; i++) { n.h.x = n.npc.x; n.h.y = n.npc.y + 10; AC.step(n, {}); }   // 방이 바뀌는 0.35초 뒤에
  ok(n.phase === 'pick' && n.pickKind === 'devil' && n.choices.some(c => c.t === 'no'), '악마: 거절할 수도 있어요');
  const hp0 = n.h.maxHp, ci = n.choices.findIndex(c => c.t === 'ab');
  AC.choose(n, ci);
  ok(Math.abs(n.h.maxHp - hp0 * 0.8) < 0.01 && n.gate, '악마의 거래: 최대 체력 −20% · 문이 열려요');
  // 부메랑은 멀리 있는 적에게도 닿아요
  const bm = AC.create(5, { stage: 1, stats: { ...fresh('archer'), wpn: { id: 'boomer', r: 0, lv: 1 } } });
  bm.rocks = []; bm.water = []; bm.en = bm.en.slice(0, 1); const tg = bm.en[0]; tg.x = 240; tg.y = 60; tg.spd = 0; tg.cd = 99; tg.k = 'plant';
  bm.h.x = 240; bm.h.y = 660; const t0 = tg.hp;
  for (let i = 0; i < 60 * 4; i++) AC.step(bm, { mx: 0, my: 0 });
  ok(bm.wpn === 'boomer' && (tg.hp < t0 || tg.dead), '부메랑이 600 거리의 적까지 갔다가 돌아와요');
  // 끝까지 (강한 능력치로)
  const w = AC.create(51, { stage: 3, stats: s });
  let steps = 0;
  while (w.phase !== 'won' && w.phase !== 'dead' && steps < 60 * 600) {
    if (w.phase === 'pick') { AC.choose(w, 0); continue; }
    w.rocks = []; w.water = [];                                  // 길 찾기는 이 검사의 몫이 아니라서 (흐름만 봐요)
    let inp = { mx: 0, my: 0 };
    if (w.gate || (w.npc && !w.npc.used)) { const tx = w.npc && !w.npc.used ? w.npc.x : 240, ty = w.npc && !w.npc.used ? w.npc.y : -20; const dx = tx - w.h.x, dy = ty - w.h.y, dd = Math.hypot(dx, dy) || 1; inp = { mx: dx / dd, my: dy / dd }; }
    else if (w.en.length && !w.en.some(e => !e.dead && AC.losClear(w, w.h.x, w.h.y, e.x, e.y))) inp = { mx: Math.sin(steps / 40), my: -0.3 };
    AC.step(w, inp); steps++;
  }
  const rr = AC.result(w);
  ok(w.phase === 'won' && rr.room === 10 && rr.clr, `3스테이지 방 10개 · 보스까지 클리어 (${Math.round(w.t)}초 · 레벨 ${w.h.lv})`);
  ok(M.sanitize('archer', { s: 3 }, rr, rr.t + 1).clr, '서버도 클리어로 받아요');
  const dv = AC.create(9, { stage: 10, stats: { ...fresh('archer'), hp: 3 } });
  for (let i = 0; i < 60 * 60 && dv.phase !== 'dead'; i++) { if (dv.phase === 'pick') AC.choose(dv, 0); else AC.step(dv, { mx: 0, my: 0 }); }
  ok(dv.phase === 'dead' && AC.revive(dv) && dv.phase === 'play', '쓰러짐 → 부활');
}
console.log(fails ? `\n❌ ${fails}개 실패` : '\n✅ 키우기 게임 규칙 검사 통과');
process.exit(fails ? 1 : 0);
