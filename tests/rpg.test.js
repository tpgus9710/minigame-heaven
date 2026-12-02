// 🧟🏹 키우기 게임 규칙 검사 (v16.0) — 생존 특공대(public/js/shared/surv-core.js) · 궁수 던전(public/js/shared/arch-core.js)
//  - 같은 씨앗 = 같은 판 · 레벨업 카드 · 진화 · 합체 · 히든 무기 · 무기 6칸 · 난이도 · 보스(울타리 없이) · 상자 · 다시 뽑기 · 클리어 · 부활
//  - 궁수: 멈춰야 쏘기 · 바위 · 방 넘어가기 · 천사/악마 · 부메랑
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
  for (let i = 0; i < 600; i++) SC.step(b, {});
  const n0 = b.en.length;
  b.t = b.dur - 0.005; SC.step(b, {});
  const bd = b.boss && Math.hypot(b.boss.x - b.h.x, b.boss.y - b.h.y);
  ok(b.boss && b.phase === 'boss' && !b.arena && b.en.length >= n0 && bd > 250, `시간이 다 되면 보스 (${SC.BOSS_N[b.boss && b.boss.k]}) · 울타리 없이 ${Math.round(bd)} 거리에서 · 졸개도 계속`);
  ok(Math.round(b.boss.maxHp) === Math.round(SC.BOSS_HP(1)), '보스 체력 = 스테이지 표');
  k = 0; while (b.phase !== 'won' && b.t < b.dur + 200) { if (b.phase === 'pick') { SC.choose(b, 0); continue; } SC.step(b, survMove(b, k++)); }
  const r = SC.result(b);
  ok(b.phase === 'won' && r.clr && r.t > b.dur, `보스를 쓰러뜨리면 클리어 (${Math.round(b.t - b.dur)}초 만에)`);
  ok(M.sanitize('surv', { s: 1 }, r, r.t + 1).clr, '서버도 클리어로 받아요 (시간이 맞으면)');
  // ── v16: 무기 6칸 · 합체 · 히든 · 난이도 · 상자 · 카드 도구 ──
  const T = { ...fresh('surv'), pool: M.svPool(30), reroll: 2, skip: 1, banish: 1 };
  const f = SC.create(8, { stage: 12, stats: T });
  ok(SC.MAXW === 6 && SC.MAXP === 6 && Object.keys(SC.W).length === 20 && SC.FUSE.length === 10 && Object.keys(SC.P).length === 12, '무기 20 · 합체 10 · 보조 장비 12 · 6칸 + 6칸');
  for (const id of ['saw', 'cross', 'knife', 'axe', 'drone']) f.w.push({ id, lv: 5, evo: false, cd: 1, t: 0, on: true, ang: 0, lb: 0, star: 0, hid: false, fused: false });
  ok(SC.slotsW(f) === 6 && !SC.options(f).some(x => x.t === 'wn'), '무기 6칸이 차면 새 무기는 안 나와요');
  const of = SC.options(f).filter(x => x.t === 'fuse').map(x => x.id).sort().join();
  ok(of === 'f_blade,f_rail' || of === 'f_blade', `두 무기 Lv5 → 합체 카드 (${of})`);
  f.w[0].lv = 5; f.pending = 1; SC.step(f, {});
  ok(f.phase === 'pick' && f.choices[0].t === 'fuse', '합체 카드는 맨 앞에');
  const fi = f.choices.findIndex(x => x.id === 'f_blade'); SC.choose(f, fi);
  ok(f.w.some(w => w.id === 'f_blade' && w.fused) && !f.w.some(w => w.id === 'saw' || w.id === 'cross') && SC.slotsW(f) === 5 && f.got.has('f:f_blade'), '합체: 톱날 + 십자 부메랑 → 칼날 회오리 (칸 하나가 비어요)');
  ok(!SC.options(f).some(x => x.id === 'saw' || x.id === 'cross'), '합체한 재료는 다시 안 나와요');
  // 히든 무기: 맵 오른쪽 아래 구석 제단
  f.phase = 'play'; f.h.x = SC.ALTAR.x; f.h.y = SC.ALTAR.y; SC.step(f, {});
  const hw = f.w.find(w => w.hid);
  ok(f.hidGot && hw && hw.id === 'h_dragon' && SC.slotsW(f) === 5 && f.got.has('h:2') && f.ev.some(e => e[0] === 'hidden'), '제단을 밟으면 히든 무기 (2챕터 = 아기 용 · 7번째 칸)');
  for (let i = 0; i < 60 * 3; i++) { if (f.phase === 'pick') SC.choose(f, 0); else if (f.phase === 'chest') SC.closeChest(f); else SC.step(f, { mx: 1, my: 1 }); }
  ok(Math.abs(f.h.x) <= SC.B && Math.abs(f.h.y) <= SC.B, `맵 끝을 넘지 못해요 (${Math.round(f.h.x)}, ${Math.round(f.h.y)})`);
  // 다시 뽑기 · 건너뛰기 · 봉인
  const p = SC.create(12, { stage: 3, stats: T }); p.pending = 2; SC.step(p, {});
  const c0 = JSON.stringify(p.choices);
  ok(p.rer === 2 && SC.reroll(p) && p.rer === 1 && p.phase === 'pick', '다시 뽑기 (횟수가 줄어요)');
  const bi = p.choices.findIndex(x => x.t === 'wn' || x.t === 'pn');
  if (bi >= 0) { const bid = p.choices[bi].id; ok(SC.banish(p, bi) && p.ban.has(bid) && p.bnh === 0 && !p.choices.some(x => x.id === bid), `봉인: ${SC.nameOf(bid)} 은(는) 이번 판에 다시 안 나와요`); }
  const hp1 = p.h.hp; p.h.hp = p.h.maxHp * 0.5;
  ok(SC.skip(p) && p.skp === 0 && p.h.hp > p.h.maxHp * 0.5 && p.phase === 'pick' && p.pending === 1, '건너뛰기: 체력 조금 회복 · 다음 카드로');
  void c0; void hp1;
  // 상자: 1 · 3 · 5개 자동 (황금 상자 3 · 5)
  const ch = SC.create(14, { stage: 5, stats: T }); ch.it.push({ k: 'gchest', x: 0, y: 0, pull: false, t: 0 }); SC.step(ch, {});
  const cn = ch.chest ? ch.chest.n : 0;
  ok(ch.phase === 'chest' && [3, 5].includes(cn) && ch.chest.got.length === cn && SC.closeChest(ch) && ch.phase === 'play', `황금 상자: ${cn}개 한꺼번에 · 닫으면 계속`);
  // 난이도: 적 체력 · 피해
  const e1 = SC.create(3, { stage: 6, diff: 1, stats: T }), e4 = SC.create(3, { stage: 6, diff: 4, stats: T });
  ok(Math.abs(e4.hpMul / e1.hpMul - 2.8 / 0.55) < 1e-6 && e4.dmgMul > e1.dmgMul * 3, '지옥은 하보다 적 체력 ×5 · 피해 ×3.6');
  // 결과: 도감 칸 · 히든 챕터 · 난이도
  const rs = SC.result(f);
  ok(rs.d === 2 && rs.got.includes('w:blaster') && rs.got.includes('f:f_blade') && rs.got.includes('h:2') && rs.hid === 2, `결과에 도감 칸 · 히든 (${rs.got.length}칸)`);
  // 모든 무기 · 합체 · 히든이 실제로 피해를 줘요
  const all = [...Object.keys(SC.W), ...SC.FUSE.map(x => x.id), 'h_hole', 'h_dragon', 'h_laser'], dead = [];
  for (const id of all) {
    const z = SC.create(5, { stage: 4, stats: { ...T, atk: 300, hp: 99999 } });
    z.w = []; z.w.push({ id, lv: 5, evo: !!SC.W[id] && !!SC.W[id].pair, cd: 0.2, t: 0, on: true, ang: 0, lb: 0, star: 0, hid: !!SC.HID_BY[id], fused: !!SC.FUSE_BY[id] });
    for (let i = 0; i < 60 * 25; i++) { if (z.phase === 'pick') SC.choose(z, 0); else if (z.phase === 'chest') SC.closeChest(z); else if (z.phase === 'dead') break; else SC.step(z, { mx: Math.cos(i / 90), my: Math.sin(i / 70) }); }
    if (!(z.dmgBy[id] > 0)) dead.push(id);
  }
  ok(!dead.length, `무기 ${all.length}가지 모두 피해를 줘요${dead.length ? ' (안 됨: ' + dead.join() + ')' : ''}`);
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
