/* =====================================================================
 *  🧟 생존 특공대 규칙 (v16.0 · 탕탕특공대 + 뱀파이어 서바이벌 짬뽕) — 화면(js/surv.js) · 시험(tests/rpg.test.js · 밸런스 봇)이 같이 써요
 *  · 1/60초씩 똑같이 흘러가요 (같은 씨앗 = 같은 판) · 화면은 g.ev(일어난 일)로 효과 · 소리를 내요
 *  · 이동만 조작해요. 무기는 저절로. 적을 잡으면 경험치 보석 → 레벨업마다 카드 3장 중 하나 (다시 뽑기 · 건너뛰기 · 봉인)
 *  · 무기 6칸(장착한 주무기 + 5) · 보조 장비 6칸 · 무기 Lv5 + 짝 보조 장비 = 진화 · 무기 둘 다 Lv5 = 합체(한 칸으로)
 *  · 맵 끝이 있어요 (가로 · 세로 3600) · 오른쪽 아래 구석에 챕터마다 히든 무기 · 7번째 칸
 *  · 스테이지 30개 · 난이도 4 (MetaCore.DIFF) · 시간이 다 되면 보스 (울타리 없이 맵 어디서든 · 멀리서도 공격)
 * ===================================================================== */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./meta-core'));
  else root.SurvCore = factory(root.MetaCore);
})(typeof self !== 'undefined' ? self : this, function (MetaCore) {
  'use strict';
  const STEP = 1 / 60, TAU = Math.PI * 2;
  function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  const hyp = (x, y) => Math.sqrt(x * x + y * y), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const angd = (a, b) => Math.abs(((a - b + Math.PI * 3) % TAU) - Math.PI);
  const B = 1800;                                                    // 맵 반지름 (x · y 모두 −1800 ~ 1800)
  const ALTAR = { x: B - 130, y: B - 130, r: 44 };                   // 히든 무기 제단 (맵 오른쪽 아래 구석)

  /* ═════════ 스테이지 30 ═════════ */
  const P1 = [['zombie', 6, 0], ['runner', 3, 0.15], ['brute', 1, 0.5]];
  const STAGES = [
    { n: '도시 공원', boss: 'king', pool: P1, r0: 1.1, r1: 3.6 },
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
  // 챕터 2 (밤의 세계): 박쥐 · 슬라임 · 해골 궁수가 섞여요 · 챕터 3 (멸망의 땅): 철갑 거인까지 모두
  const CH2 = ['달빛 묘지', '얼음 성', '모래 폭풍', '해골 성채', '별의 정원', '버섯 숲', '심해 동굴', '폭풍 고원', '고대 유적', '혼돈의 문'];
  const CH3 = ['불타는 도시', '썩은 숲', '핏빛 사막', '재의 화산', '저주받은 설원', '피의 묘지', '공허의 성', '종말의 사막', '망령의 성채', '최후의 공허'];
  const B2 = ['bat', 'witch', 'worm', 'knight', 'eye'], B1 = ['king', 'queen', 'spider', 'golem', 'reaper'];
  for (let i = 0; i < 10; i++) {
    const f = i / 9;
    STAGES.push({ n: CH2[i], boss: B2[i % 5], r0: 2.0 + f * 0.4, r1: 5.0 + f * 0.6, pool: [['zombie', 4, 0], ['bat', 3.4, 0], ['runner', 2, 0], ['slime', 2, 0.1], ['skel', 1.6 + f, 0.2], ['brute', 1.2 + f, 0.3], ['bomber', 1.2, 0.45]] });
  }
  for (let i = 0; i < 10; i++) {
    const f = i / 9;
    STAGES.push({ n: CH3[i], boss: (i < 5 ? B1 : B2)[i % 5], r0: 2.3 + f * 0.4, r1: 5.6 + f * 0.6, pool: [['zombie', 3.5, 0], ['bat', 3, 0], ['runner', 2.4, 0], ['slime', 2, 0], ['skel', 2.2, 0.1], ['spitter', 1.6, 0.15], ['tank', 1 + f * 0.6, 0.2], ['bomber', 1.6, 0.3], ['brute', 1.6, 0.35]] });
  }
  const BOSS_N = { king: '거대 좀비 왕', queen: '독 여왕', spider: '기계 거미', golem: '화염 골렘', reaper: '그림자 사신', bat: '흡혈 박쥐 공작', witch: '서리 마녀', worm: '모래 지렁이', knight: '해골 기사', eye: '우주의 눈' };
  /** 보스 단계: 1 (각 챕터 앞 5) · 2 강화 (뒤 5) · 3 각성 (챕터 3 전부) */
  const tierOf = s => (s > 20 ? 3 : ((s - 1) % 10) >= 5 ? 2 : 1);
  /** 밸런스 손잡이 (봇으로 맞췄어요 — 장비 수준별 클리어율) */
  const TUNE = { hp: 3.0, dmg: 2.1, g0: 0.45, g1: 1.25, boss: 26000, hpS: 1.45, hpS2: 1.13, hpS3: 1.11, dmgS: 1.24, dmgS2: 1.08, dmgS3: 1.01, xpA: 5, xpB: 2.6, rate: 1, bossRate: 0.35, t3: 0.88 };
  /** 챕터마다 오르는 폭 (1: hpS · dmgS · 2: …S2 · 3: …S3) */
  const grow = (s, a, b, c) => Math.pow(a, Math.min(s, 10) - 1) * Math.pow(b, Math.max(0, Math.min(s, 20) - 10)) * Math.pow(c, Math.max(0, s - 20));
  const HP_MUL = s => grow(s, TUNE.hpS, TUNE.hpS2, TUNE.hpS3);
  const EASE = [1, 0.72, 0.85, 0.94];                                // 처음 세 스테이지는 살살 (새로 온 사람)
  const DMG_MUL = s => grow(s, TUNE.dmgS, TUNE.dmgS2, TUNE.dmgS3) * (EASE[s] || 1);
  const BOSS_HP = s => TUNE.boss * HP_MUL(s);

  /* ═════════ 적 ═════════ */
  const EN = {
    zombie: { hp: 10, spd: 36, dmg: 6, r: 11, xp: 1, kb: 1 },
    runner: { hp: 6, spd: 76, dmg: 5, r: 9, xp: 1, kb: 1.2 },
    brute: { hp: 60, spd: 29, dmg: 14, r: 19, xp: 4, kb: 0.3 },
    spitter: { hp: 16, spd: 34, dmg: 5, r: 12, xp: 2, kb: 1 },
    bomber: { hp: 14, spd: 58, dmg: 18, r: 12, xp: 2, kb: 1 },
    bat: { hp: 6, spd: 92, dmg: 5, r: 9, xp: 1, kb: 1.3 },               // 지그재그로 날아와요
    slime: { hp: 22, spd: 32, dmg: 7, r: 13, xp: 2, kb: 0.9 },             // 쓰러지면 작은 슬라임 둘
    slimelet: { hp: 7, spd: 46, dmg: 4, r: 8, xp: 1, kb: 1.1 },
    skel: { hp: 18, spd: 38, dmg: 6, r: 11, xp: 2, kb: 1 },               // 거리를 두고 화살
    tank: { hp: 150, spd: 25, dmg: 18, r: 22, xp: 6, kb: 0.1, armor: 0.25 },   // 철갑 거인 (피해 −25%)
    goldy: { hp: 70, spd: 98, dmg: 0, r: 12, xp: 12, kb: 0.4 },            // 황금 괴물: 도망가요 · 잡으면 동전 우르르
    turret: { hp: 90, spd: 0, dmg: 6, r: 14, xp: 3, kb: 0 },               // 기계 거미가 세운 포탑
    minieye: { hp: 30, spd: 52, dmg: 6, r: 10, xp: 2, kb: 0.8 },           // 우주의 눈이 부른 작은 눈
  };

  /* ═════════ 무기 · 보조 장비 · 합체 · 히든 ═════════ */
  // n 이름 · d 레벨별(다음 레벨) · pair 진화 짝 · evo 진화 이름 · ed 진화 설명 · fuse 합체 · info 도감 설명
  const W = {
    blaster: { n: '블래스터', main: true, pair: 'ammo', evo: '플라즈마 캐논', fuse: 'f_rail', d: ['가까운 적에게 광선탄', '광선탄 +1', '피해 +25%', '광선탄 +1', '연사 +25%'], ed: '꿰뚫고 터지는 플라즈마탄 4발', info: '가장 가까운 적을 빠르게 쏘는 광선총' },
    shotgun: { n: '산탄총', main: true, pair: 'ammo', evo: '드래곤 샷건', fuse: 'f_dragon', d: ['부채꼴 산탄 5발', '산탄 +1 · 넉백', '피해 +25%', '산탄 +2 · 더 넓게', '연사 +20%'], ed: '산탄 11발이 적을 꿰뚫어요', info: '앞쪽 부채꼴로 산탄 · 가까이 강해요' },
    saber: { n: '광선검', main: true, pair: 'ammo', evo: '쌍광선검', fuse: 'f_dance', d: ['앞을 크게 베기', '범위 +15%', '피해 +25%', '앞뒤로 두 번 베기', '범위 +15% · 더 빨리'], ed: '한 바퀴 베기 + 검기 두 줄기', info: '가까운 적을 크게 베어요' },
    launcher: { n: '유탄 발사기', main: true, pair: 'ammo', evo: '클러스터 폭탄', fuse: 'f_carpet', d: ['적 무리에 유탄', '폭발 범위 +20%', '유탄 +1', '피해 +25%', '유탄 +1'], ed: '터질 때 작은 폭탄 4개로 갈라져요', info: '적 무리에 유탄을 던져 터뜨려요' },
    drone: { n: '회전 드론', pair: 'fitness', evo: '수호 위성', fuse: 'f_drone', d: ['내 주위를 도는 드론 2개', '피해 +25%', '드론 +1', '피해 +20% · 더 오래', '드론 +1'], ed: '드론 6개가 쉬지 않고 돌아요', info: '내 둘레를 빙글빙글 돌며 부딪혀요' },
    lightning: { n: '번개', pair: 'cube', evo: '뇌우', fuse: 'f_storm', d: ['화면의 적 2마리에 번개', '번개 +1', '피해 +25%', '번개 +1', '번개 +1 · 피해 +20%'], ed: '번개가 옆 적에게 튀어요 · 6줄기', info: '화면 어딘가의 적에게 번개가 떨어져요' },
    saw: { n: '톱날', pair: 'sneaker', evo: '폭주 톱날', fuse: 'f_blade', d: ['화면을 튕겨 다니는 톱날', '피해 +20%', '톱날 +1', '더 크게 · 피해 +20%', '톱날 +1'], ed: '커다란 톱날 3개가 계속 돌아다녀요', info: '화면 벽에 튕기며 돌아다녀요' },
    rocket: { n: '로켓', pair: 'lens', evo: '미사일 폭격', fuse: 'f_drone', d: ['적을 쫓는 로켓 2발', '피해 +20%', '로켓 +1', '폭발 범위 +20%', '로켓 +1 · 피해 +15%'], ed: '로켓 8발을 한꺼번에', info: '적을 쫓아가 터지는 로켓' },
    molotov: { n: '화염병', pair: 'fuel', evo: '불바다', fuse: 'f_dragon', d: ['불바다를 만드는 화염병', '화염병 +1', '불 범위 +20%', '피해 +20%', '화염병 +1 · 범위 +15%'], ed: '커다란 불바다 4개', info: '바닥에 불바다를 남겨요' },
    whip: { n: '가시 채찍', pair: 'heart', evo: '흡혈 채찍', fuse: 'f_dance', d: ['바라보는 쪽을 길게 후려쳐요', '양쪽 모두 후려쳐요', '피해 +25%', '더 길게 +20%', '피해 +25% · 더 빨리'], ed: '양쪽을 크게 · 맞힐 때마다 체력 회복', info: '옆으로 길게 휘두르는 채찍' },
    wand: { n: '마법 구슬', pair: 'mirror', evo: '별빛 지팡이', fuse: 'f_meteor', d: ['가까운 적을 쫓는 마법 구슬', '구슬 +1', '더 빨리 쏴요', '구슬 +1', '피해 +30% · 1번 꿰뚫어요'], ed: '구슬 6개를 쉬지 않고 · 2번 꿰뚫어요', info: '알아서 적을 쫓아가는 구슬' },
    knife: { n: '표창', pair: 'sneaker', evo: '천 개의 칼날', fuse: 'f_rail', d: ['움직이는 쪽으로 표창 2개', '표창 +1', '1번 꿰뚫어요', '표창 +1', '피해 +30%'], ed: '표창 8개를 아주 빠르게 · 2번 꿰뚫어요', info: '내가 움직이는 쪽으로 빠르게 던져요' },
    axe: { n: '회전 도끼', pair: 'lens', evo: '죽음의 회오리', fuse: 'f_carpet', d: ['위로 던지면 떨어지는 도끼', '도끼 +1', '피해 +30%', '도끼 +1 · 더 크게', '피해 +25%'], ed: '낫 8개가 빙글빙글 사방으로', info: '높이 던지면 떨어지며 다 꿰뚫어요' },
    cross: { n: '십자 부메랑', pair: 'clover', evo: '천상의 검', fuse: 'f_blade', d: ['던지면 돌아오는 부메랑', '부메랑 +1', '피해 +25%', '부메랑 +1 · 더 크게', '피해 +25%'], ed: '부메랑 5개 · 치명타가 아주 잘 터져요', info: '갔다가 돌아오며 두 번 맞혀요' },
    aura: { n: '마늘 역장', pair: 'armor', evo: '철벽 역장', fuse: 'f_storm', d: ['내 둘레에 계속 피해 · 느리게', '범위 +15%', '피해 +40%', '범위 +15%', '더 자주 · 피해 +25%'], ed: '큰 역장 · 세게 밀고 받는 피해 −15%', info: '가까이 온 적을 계속 아프게 해요' },
    frost: { n: '서리 폭발', pair: 'fuel', evo: '절대 영도', fuse: 'f_leopard', d: ['퍼지는 얼음 고리 · 적을 얼려요', '더 오래 얼려요', '범위 +20%', '피해 +40%', '더 자주'], ed: '아주 큰 고리 · 언 적은 30% 더 아파요', info: '둘레의 적을 잠깐 얼려요' },
    beam: { n: '빛기둥', pair: 'crown', evo: '심판의 빛', fuse: 'f_meteor', d: ['내 자리에 세로 빛기둥', '더 넓게', '피해 +30%', '더 자주', '기둥 두 줄'], ed: '십자 모양 빛 · 아주 세게', info: '위아래로 길게 내리치는 빛' },
    cat: { n: '냥냥 고양이', pair: 'magnet', evo: '고양이 대장', fuse: 'f_leopard', d: ['적을 쫓아다니는 고양이', '고양이 +1', '피해 +30%', '고양이 +1 · 더 오래', '피해 +30%'], ed: '고양이 5마리 · 보석도 물어 와요', info: '돌아다니며 적을 할퀴어요' },
    bird_w: { n: '흰 새', fuse: 'f_birds', d: ['내 둘레를 돌며 폭탄', '폭발 범위 +20%', '피해 +30%', '더 자주', '피해 +30%'], info: '시계 방향으로 돌며 폭탄 · 진화 대신 검은 새와 합체' },
    bird_b: { n: '검은 새', fuse: 'f_birds', d: ['내 둘레를 반대로 돌며 폭탄', '폭발 범위 +20%', '피해 +30%', '더 자주', '피해 +30%'], info: '반대 방향으로 돌아요 · 흰 새와 합체' },
  };
  const MAIN = MetaCore.SV_MAIN;
  const SKILL = MetaCore.SV_W.filter(id => !MAIN.includes(id));
  const FUSE = [
    { id: 'f_birds', n: '쌍둥이 폭격기', a: 'bird_w', b: 'bird_b', d: '커다란 새 두 마리가 폭탄을 비처럼 쏟아요' },
    { id: 'f_drone', n: '폭격 드론편대', a: 'drone', b: 'rocket', d: '늘 도는 드론 4대가 유도 미사일을 쏴요' },
    { id: 'f_storm', n: '뇌운 폭풍', a: 'lightning', b: 'aura', d: '내 둘레에 번개가 쉬지 않고 떨어져요' },
    { id: 'f_meteor', n: '별똥별 소나기', a: 'wand', b: 'beam', d: '화면 가득 별똥별이 떨어져요' },
    { id: 'f_blade', n: '칼날 회오리', a: 'saw', b: 'cross', d: '커다란 톱날 부메랑 4개가 돌며 갔다 와요' },
    { id: 'f_leopard', n: '눈표범 무리', a: 'frost', b: 'cat', d: '눈표범 3마리가 뛰어다니며 얼려요' },
    { id: 'f_dragon', n: '용의 숨결', a: 'shotgun', b: 'molotov', main: true, d: '앞쪽으로 불을 뿜어요 · 불바다가 남아요' },
    { id: 'f_rail', n: '레일건', a: 'blaster', b: 'knife', main: true, d: '화면 끝까지 꿰뚫는 광선' },
    { id: 'f_dance', n: '폭풍 검무', a: 'saber', b: 'whip', main: true, d: '빙글빙글 돌며 베고 검기를 날려요' },
    { id: 'f_carpet', n: '융단 폭격', a: 'launcher', b: 'axe', main: true, d: '폭발이 줄지어 터져요' },
  ];
  const FUSE_BY = Object.fromEntries(FUSE.map(f => [f.id, f]));
  const HID = [null,
    { id: 'h_hole', n: '블랙홀', d: ['적을 빨아들여 터뜨리는 블랙홀', '피해 +30%', '더 크게 +20%', '블랙홀 2개', '피해 +30% · 더 자주'], info: '1 ~ 10스테이지 맵 어딘가 깊숙한 구석에…' },
    { id: 'h_dragon', n: '아기 용', d: ['불을 뿜는 아기 용', '불덩이 소나기', '피해 +20% · 더 멀리', '피해 +20%', '아기 용 두 마리'], info: '11 ~ 20스테이지 맵 어딘가 깊숙한 구석에…' },
    { id: 'h_laser', n: '궤도 레이저', d: ['하늘에서 거대한 레이저가 쓸고 지나가요', '피해 +20%', '레이저 2줄', '피해 +20% · 더 자주', '레이저 3줄'], info: '21 ~ 30스테이지 맵 어딘가 깊숙한 구석에…' },
  ];
  const HID_BY = { h_hole: 1, h_dragon: 2, h_laser: 3 };
  const P = {
    ammo: { n: '탄약 강화', d: '모든 피해 +10%' },
    cube: { n: '에너지 큐브', d: '무기 재사용 시간 −8%' },
    lens: { n: '확장 렌즈', d: '공격 범위 +10%' },
    fuel: { n: '연료 탱크', d: '지속 시간 +12%' },
    sneaker: { n: '운동화', d: '이동 속도 +8%' },
    fitness: { n: '체력 단련', d: '최대 체력 +10%' },
    magnet: { n: '자석', d: '보석 줍는 거리 +30%' },
    armor: { n: '강철판', d: '받는 피해 −4%' },
    clover: { n: '네잎클로버', d: '치명타 +4% · 상자 운 +' },
    crown: { n: '왕관', d: '경험치 +8%' },
    heart: { n: '튼튼 심장', d: '1초마다 체력 회복' },
    mirror: { n: '복제 거울', d: '탄 · 소환 개수 +1', max: 2 },
  };
  /** 보조 장비 → 짝 무기들 (설명용) */
  const PAIR_OF = {}; for (const [id, w] of Object.entries(W)) if (w.pair) (PAIR_OF[w.pair] = PAIR_OF[w.pair] || []).push(id);
  const MAXW = 6, MAXP = 6, LVMAX = 5, LBMAX = 10;
  const pMax = id => P[id].max || LVMAX;
  const xpNext = L => TUNE.xpA + TUNE.xpB * L;
  const nameOf = id => (W[id] ? W[id].n : FUSE_BY[id] ? FUSE_BY[id].n : HID_BY[id] ? HID[HID_BY[id]].n : P[id] ? P[id].n : id);

  /* ═════════ 판 만들기 ═════════ */
  /** o: { stage, diff(1 ~ 4), stats(meta-core stats), view: { w, h } (보이는 넓이, 게임 단위) } */
  function create(seed, o) {
    const s = clamp(o.stage | 0 || 1, 1, STAGES.length), st = o.stats || MetaCore.stats('surv', MetaCore.fresh('surv'));
    const d = clamp(o.diff | 0 || 2, 1, 4), D = MetaCore.DIFF[d];
    const R = rng(seed), def = STAGES[s - 1];
    const maxHp = Math.max(1, st.hp), pool = st.pool || MetaCore.svPool(MetaCore.SV_STAGES);
    const g = {
      seed, R, stage: s, diff: d, D, ch: MetaCore.chapterOf(s), tier: tierOf(s), def, t: 0, dur: MetaCore.SURV_DUR[s - 1], phase: 'play', view: o.view || { w: 400, h: 700 },
      h: { x: 0, y: 0, r: 11, hp: maxHp, maxHp, base: st, atk: st.atk, crit: 0.05 + (st.crit || 0), red: st.red || 0, heal: 1 + (st.heal || 0), xpMul: 1 + (st.xp || 0),
        spd: 105 * (1 + (st.spd || 0)), lv: 1, xp: 0, next: xpNext(1), face: 1, dx: 1, dy: 0, mx: 0, my: 0, hurtT: 0, inv: 0, magnet: 62 * (1 + (st.magnet || 0)), dead: false, star: 0, slowT: 0 },
      w: [], p: [], en: [], sh: [], eb: [], gm: [], it: [], zn: [], lz: [], wv: [], pw: [], holes: [], olz: [], bq: [],
      pool: { w: pool.w.slice(), p: pool.p.slice() }, ban: new Set(), gone: new Set(), got: new Set(),
      rer: st.reroll != null ? st.reroll : 1, skp: st.skip != null ? st.skip : 1, bnh: st.banish || 0, luck: st.luck || 0, mainK: st.mainK || 1,
      pending: 0, choices: null, chest: null, kills: 0, coins: 0, ev: [], nid: 1, combo: 0, comboT: 0, comboMax: 0, comboI: 0,
      spawnAcc: 0, evI: 0, nextMag: 70, boss: null, revived: 0, clearT: 0, hidGot: false, dmgBy: {}, dmgEv: 0, regenAcc: 0,
      hpMul: HP_MUL(s) * D.hp, dmgMul: DMG_MUL(s) * TUNE.dmg * D.dmg, grid: new Map(),
    };
    g.events = [[0.12, 'rush'], [0.2, 'elite'], [0.27, 'gold'], [0.36, 'ring'], [0.5, 'mini'], [0.58, 'rush'], [0.66, 'elite2'], [0.72, 'gold'], [0.79, 'ring'], [0.88, 'rush'], [0.94, 'elite']];
    const mw = st.wpn && W[st.wpn.id] && W[st.wpn.id].main ? st.wpn.id : 'blaster';
    addWeapon(g, mw, clamp(st.startLv || 1, 1, LVMAX));
    return g;
  }
  const has = (g, id) => g.w.find(w => w.id === id);
  const hasP = (g, id) => g.p.find(p => p.id === id);
  const plv = (g, id) => { const p = hasP(g, id); return p ? p.lv : 0; };
  const slotsW = g => g.w.reduce((a, w) => a + (w.hid ? 0 : 1), 0);
  const isMain = id => !!((W[id] && W[id].main) || (FUSE_BY[id] && FUSE_BY[id].main));
  function addWeapon(g, id, lv = 1, at = -1) {
    const w = { id, lv, evo: false, cd: 0.3 + g.w.length * 0.2, t: 0, on: true, ang: g.R() * TAU, lb: 0, star: 0, hid: !!HID_BY[id], fused: !!FUSE_BY[id] };
    if (at >= 0) g.w.splice(at, 0, w); else g.w.push(w);
    g.got.add((w.hid ? 'h:' + HID_BY[id] : w.fused ? 'f:' : 'w:') + (w.hid ? '' : id));
    return w;
  }
  /* 배수 */
  const dmgK = g => 1 + 0.1 * plv(g, 'ammo');
  const cdK = g => 1 - 0.08 * plv(g, 'cube');
  const areaK = g => 1 + 0.1 * plv(g, 'lens');
  const durK = g => 1 + 0.12 * plv(g, 'fuel');
  const amt = g => Math.min(2, plv(g, 'mirror'));
  const wk = (g, w) => (isMain(w.id) ? g.mainK : 1) * (1 + 0.1 * w.lb) * (1 + 0.12 * w.star);
  const ev = (g, k, a = 0, b = 0, c = 0, d = 0, e = 0) => { if (g.ev.length < 500) g.ev.push([k, a, b, c, d, e]); };

  /* ═════════ 격자 (가까운 적 찾기) ═════════ */
  const CELL = 48;
  const ckey = (cx, cy) => (cx + 4096) * 8192 + (cy + 4096);
  function buildGrid(g) {
    const G = g.grid; G.clear();
    for (const e of g.en) { if (e.dead || e.under) continue; const k = ckey(Math.floor(e.x / CELL), Math.floor(e.y / CELL)); let a = G.get(k); if (!a) G.set(k, a = []); a.push(e); }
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
    for (const e of g.en) { if (e.dead || e.under) continue; const d = (e.x - x) ** 2 + (e.y - y) ** 2; if (d < bd) { bd = d; best = e; } }
    return best;
  }
  /** 가까운 적 n마리 (겹치지 않게) */
  function nearestN(g, x, y, r, n) {
    const out = [];
    for (const e of g.en) { if (e.dead || e.under) continue; const d = (e.x - x) ** 2 + (e.y - y) ** 2; if (d > r * r) continue; out.push([d, e]); }
    out.sort((a, b) => a[0] - b[0]);
    return out.slice(0, n).map(a => a[1]);
  }
  const inView = (g, x, y, pad = 10) => Math.abs(x - g.h.x) < g.view.w / 2 + pad && Math.abs(y - g.h.y) < g.view.h / 2 + pad;
  /** 화면 안의 적 무작위 (n마리 · 겹치지 않게) */
  function onScreen(g, n) {
    const list = g.en.filter(e => !e.dead && !e.under && inView(g, e.x, e.y)), out = [];
    for (let i = 0; i < n && list.length; i++) out.push(list.splice(Math.floor(g.R() * list.length), 1)[0]);
    return out;
  }
  /** 적이 가장 많이 모인 곳 (화면 안 · 몇 군데만 재요) */
  function densest(g) {
    let best = null, bn = -1;
    for (let i = 0; i < 14; i++) {
      const e = g.en[Math.floor(g.R() * g.en.length)]; if (!e || e.dead || e.under || !inView(g, e.x, e.y)) continue;
      let n = 0; near(g, e.x, e.y, 90, o => { if (hyp(o.x - e.x, o.y - e.y) < 90) n++; });
      if (n > bn) { bn = n; best = e; }
    }
    return best;
  }
  const inB = (v, r = 0) => clamp(v, -B + r, B - r);

  /* ═════════ 적 만들기 ═════════ */
  function spawnEnemy(g, k, x, y, o = {}) {
    const b = EN[k], tk = TUNE.g0 + TUNE.g1 * clamp(g.t / g.dur, 0, 1.2);         // 판 처음엔 약하게 → 끝으로 갈수록 세게
    const e = { id: g.nid++, k, x: inB(x, b.r), y: inB(y, b.r), r: b.r, spd: b.spd * (1 + 0.02 * Math.min(10, g.stage - 1)) * (o.spd || 1) * (g.diff === 4 ? 1.08 : 1),
      dmg: b.dmg * g.dmgMul * (o.dmgK || 1), xp: b.xp, kb: b.kb, armor: b.armor || 0,
      hp: b.hp * TUNE.hp * g.hpMul * tk * (o.hpK || 1), vx: 0, vy: 0, hitCd: 0, flash: 0, dead: false, t: g.R() * 3, cd: 1 + g.R() * 2, elite: !!o.elite, mini: !!o.mini, face: 1, slow: 0, frz: 0,
      maxHp: 0, life: 0, rush: null, fuse: 0, boomed: false, stHit: 0, sHit: 0, dHit: 0, cHit: 0, boss: false, under: false };   // 모든 적이 같은 모양 (엔진이 빨라요)
    if (o.elite) { e.r *= o.mini ? 1.9 : 1.55; e.xp *= o.mini ? 20 : 8; e.kb = 0.12; }
    if (k === 'goldy') { e.life = 16; e.hp = b.hp * TUNE.hp * g.hpMul * 1.2; }
    if (k === 'turret') e.life = 11;
    e.maxHp = e.hp;
    g.en.push(e);
    return e;
  }
  /** 화면 바로 바깥 (보이는 사각형 둘레) 어딘가 · 맵 안쪽으로 */
  function edgePoint(g, pad = 40) {
    const { w, h } = g.view, hx = g.h.x, hy = g.h.y, R = g.R;
    let x = 0, y = 0;
    for (let tries = 0; tries < 6; tries++) {
      const per = 2 * (w + h), u = R() * per;
      if (u < w) { x = hx - w / 2 + u; y = hy - h / 2 - pad; }
      else if (u < w + h) { x = hx + w / 2 + pad; y = hy - h / 2 + (u - w); }
      else if (u < 2 * w + h) { x = hx + w / 2 - (u - w - h); y = hy + h / 2 + pad; }
      else { x = hx - w / 2 - pad; y = hy + h / 2 - (u - 2 * w - h); }
      x = inB(x, 16); y = inB(y, 16);
      if (!inView(g, x, y, -6)) break;                              // 맵 끝에 붙어 있으면 다른 쪽에서
    }
    return [x, y];
  }
  function pickType(g) {
    const f = g.t / g.dur, pool = g.def.pool.filter(p => f >= p[2]);
    const tot = pool.reduce((a, p) => a + p[1], 0); let x = g.R() * tot;
    for (const p of pool) { x -= p[1]; if (x < 0) return p[0]; }
    return pool[0][0];
  }
  const CAP = 240;
  const spawnMul = s => (s <= 10 ? 1 + 0.04 * (s - 1) : 1.36 + 0.015 * (s - 10));
  function spawner(g) {
    const f = clamp(g.t / g.dur, 0, 1), d = g.def;
    let rate = (d.r0 + (d.r1 - d.r0) * f) * spawnMul(g.stage) * TUNE.rate * g.D.rate * Math.min(1, 0.45 + g.t / 40);   // 처음 30초는 천천히
    if (g.boss) rate *= TUNE.bossRate;                              // 보스전에도 졸개가 조금씩 (레벨업이 이어지게)
    g.spawnAcc += rate * STEP;
    while (g.spawnAcc >= 1) {
      g.spawnAcc -= 1;
      if (g.en.length >= CAP) continue;
      const k = pickType(g), [x, y] = edgePoint(g);
      const n = (k === 'runner' && g.R() < 0.4) ? 3 : (k === 'bat' && g.R() < 0.5) ? 4 : 1;   // 날쌘이 · 박쥐는 무리로
      for (let i = 0; i < n; i++) spawnEnemy(g, k, x + (g.R() - 0.5) * 30, y + (g.R() - 0.5) * 30);
    }
    if (g.boss) return;
    // 정해진 사건
    while (g.evI < g.events.length && f >= g.events[g.evI][0]) {
      const kind = g.events[g.evI][1]; g.evI++;
      const xtra = g.diff >= 4 ? 1 : 0;
      if (kind === 'rush') {                                       // 한쪽에서 몰려오는 떼
        const a = g.R() * TAU, n = 14 + Math.round(Math.min(14, g.stage) * 1.6), dist = Math.max(g.view.w, g.view.h) * 0.6 + 40;
        const cx = g.h.x + Math.cos(a) * dist, cy = g.h.y + Math.sin(a) * dist, px = -Math.sin(a), py = Math.cos(a), kk = g.ch >= 2 && g.R() < 0.5 ? 'bat' : 'runner';
        for (let i = 0; i < n; i++) { const o = (i - n / 2) * 18; const e = spawnEnemy(g, kk, cx + px * o + (g.R() - 0.5) * 20, cy + py * o + (g.R() - 0.5) * 20, { spd: 1.25 }); e.rush = [-Math.cos(a), -Math.sin(a)]; }
        ev(g, 'warn', 1);
      } else if (kind === 'ring') {                                 // 둘러싸기
        const n = 22 + Math.round(Math.min(14, g.stage) * 1.5), rad = Math.max(g.view.w, g.view.h) * 0.55 + 20;
        for (let i = 0; i < n; i++) { const a = (i / n) * TAU; spawnEnemy(g, g.stage >= 4 && i % 4 === 0 ? (g.ch >= 3 && i % 8 === 0 ? 'tank' : 'brute') : g.ch >= 2 && i % 3 === 0 ? 'slime' : 'zombie', g.h.x + Math.cos(a) * rad, g.h.y + Math.sin(a) * rad); }
        ev(g, 'warn', 2);
      } else if (kind === 'gold') {                                 // 황금 괴물 (도망가요)
        const [x, y] = edgePoint(g, 10); spawnEnemy(g, 'goldy', x, y); ev(g, 'warn', 4);
      } else if (kind === 'mini') {                                 // 중간 보스 → 황금 상자
        const k = g.ch >= 3 ? 'tank' : g.ch >= 2 ? 'slime' : 'brute', [x, y] = edgePoint(g, 20);
        spawnEnemy(g, k, x, y, { elite: true, mini: true, hpK: k === 'tank' ? 24 : k === 'slime' ? 150 : 54, dmgK: 1.6 });
        ev(g, 'warn', 5);
      } else {                                                       // 정예
        const ks = kind === 'elite2' ? ['brute', g.stage >= 2 ? (g.ch >= 2 ? 'skel' : 'spitter') : 'zombie'] : [g.stage >= 3 && g.evI > 4 ? 'bomber' : 'brute'];
        for (let i = 0; i < xtra; i++) ks.push(g.ch >= 3 ? 'tank' : 'brute');
        for (const k of ks) { const [x, y] = edgePoint(g, 20); spawnEnemy(g, k, x, y, { elite: true, hpK: k === 'brute' ? 18 : k === 'tank' ? 8 : 30, dmgK: 1.4 }); }
        ev(g, 'warn', 3);
      }
    }
  }

  /* ═════════ 보스 (울타리 없이 · 맵 어디서든) ═════════ */
  const BR = { king: 36, queen: 30, spider: 34, golem: 38, reaper: 36, bat: 32, witch: 28, worm: 30, knight: 34, eye: 40 };
  const BSPD = { king: 50, queen: 72, spider: 86, golem: 34, reaper: 46, bat: 110, witch: 52, worm: 150, knight: 62, eye: 42 };
  function startBoss(g) {
    const k = g.def.boss, h = g.h;
    let a = g.R() * TAU, bx = 0, by = 0;
    for (let i = 0; i < 8; i++) { bx = h.x + Math.cos(a) * 330; by = h.y + Math.sin(a) * 330; if (Math.abs(bx) < B - 90 && Math.abs(by) < B - 90) break; a += 0.8; }
    const b = { id: g.nid++, k, boss: true, T: g.tier, x: inB(bx, 60), y: inB(by, 60), r: BR[k], spd: BSPD[k], hp: BOSS_HP(g.stage) * g.D.hp, dmg: 20 * g.dmgMul, xp: 0, kb: 0, vx: 0, vy: 0, hitCd: 0, flash: 0, dead: false,
      t: 0, cd: 2.4, cd2: 4.5, cd3: 6.5, cd4: 7, face: 1, st: 'walk', stT: 0, slow: 0, frz: 0, ang: Math.atan2(by - h.y, bx - h.x), dir: g.R() < 0.5 ? 1 : -1, orbR: 250, nextR: 4, nextTp: 4, spT: 0, spA: 0, armor: 0, n: 0, trail: [] };
    b.maxHp = b.hp;
    g.en.push(b); g.boss = b; g.phase = 'boss';
    ev(g, 'boss', b.x, b.y);
  }
  function bossThink(g, b) {
    const h = g.h, dx = h.x - b.x, dy = h.y - b.y, d = hyp(dx, dy) || 1, R = g.R, T = b.T, DM = g.dmgMul * (T >= 3 ? TUNE.t3 : 1);   // 각성 보스는 공격이 많은 대신 한 방은 조금 약하게
    b.t += STEP; b.stT += STEP;
    const enr = b.hp < b.maxHp * 0.5 ? 1.25 : 1, fr = b.frz > 0 ? 0.6 : 1;   // 체력 반 아래면 조금 빨라져요 · 얼면 느려져요
    b.cd -= STEP * enr; b.cd2 -= STEP * enr; b.cd3 -= STEP * enr; b.cd4 -= STEP * enr;
    const mv = (tx, ty, sp) => { const ex = tx - b.x, ey = ty - b.y, ed = hyp(ex, ey) || 1, s = Math.min(ed, sp * fr * STEP); b.x += (ex / ed) * s; b.y += (ey / ed) * s; return ed; };
    const chase = k => { b.x += (dx / d) * b.spd * k * fr * STEP; b.y += (dy / d) * b.spd * k * fr * STEP; };
    const ring = (n, spd, dmg, off = 0, r = 6, k = 'o') => { for (let i = 0; i < n; i++) { const a = off + (i / n) * TAU; shootE(g, b.x, b.y, Math.cos(a) * spd, Math.sin(a) * spd, dmg, r, k); } };
    const fan = (n, spread, spd, dmg, k = 'o', r = 6) => { const a0 = Math.atan2(dy, dx); for (let i = 0; i < n; i++) { const a = a0 + (i - (n - 1) / 2) * spread; shootE(g, b.x, b.y, Math.cos(a) * spd, Math.sin(a) * spd, dmg, r, k); } };
    const zone = (x, y, r, delay, dmg, kind, life = 0) => g.zn.push({ x: inB(x), y: inB(y), r, t: -delay, delay, dmg, kind, life, foe: true, hit: false });
    const wave = (v, max, w, dmg, delay = 0) => g.wv.push({ x: b.x, y: b.y, r: -delay * v, v, max, w, dmg, hit: false });
    const laser = (a, va, len, w, warn, life, dmg) => g.lz.push({ x: b.x, y: b.y, a, va, len, w, t: 0, warn, life, dmg, src: b, tick: 0 });
    const orbitPt = (rad, spd) => { b.ang += (spd / rad) * b.dir * STEP; return [h.x + Math.cos(b.ang) * rad, h.y + Math.sin(b.ang) * rad]; };
    const aim = (len, delay = 0) => { b.st = 'aim'; b.stT = -delay; b.ang = Math.atan2(h.y - b.y, h.x - b.x); b.len = Math.min(820, hyp(h.x - b.x, h.y - b.y) + len); ev(g, 'tele', b.x, b.y, b.ang, b.len); };
    const dash = (v, then) => {
      const s = v * fr * STEP; b.x += Math.cos(b.ang) * s; b.y += Math.sin(b.ang) * s; b.dist = (b.dist || 0) + s;
      const wall = Math.abs(b.x) > B - b.r || Math.abs(b.y) > B - b.r;
      if (b.dist >= b.len || wall) { b.dist = 0; then(); }
    };
    const away = rad => { const a = Math.atan2(b.y - h.y, b.x - h.x) + (R() - 0.5) * 1.4; b.tx = inB(h.x + Math.cos(a) * rad, 50); b.ty = inB(h.y + Math.sin(a) * rad, 50); };
    // 너무 멀리 있으면 가까이로 (맵 어디로 도망가도 따라와요)
    if (d > 760 && b.st === 'walk') { const a = R() * TAU; b.x = inB(h.x + Math.cos(a) * 300, 50); b.y = inB(h.y + Math.sin(a) * 300, 50); ev(g, 'warp', b.x, b.y); }
    switch (b.k) {
      case 'king':
        if (b.st === 'walk') {
          if (d > 120) chase(1);
          if (b.cd <= 0) { b.n = T >= 2 ? 2 : 1; aim(260); }
          else if (b.cd2 <= 0) { b.cd2 = [7, 6, 5][T - 1]; b.st = 'leap'; b.stT = 0; b.sx = b.x; b.sy = b.y; b.tx = h.x; b.ty = h.y; b.under = true; zone(h.x, h.y, 96, 1.0, 22 * DM, 'slam'); }
          else if (b.cd3 <= 0) { b.cd3 = [8, 7, 6][T - 1]; const n = [8, 10, 12][T - 1]; for (let i = 0; i < n; i++) { const a = (i / n) * TAU; spawnEnemy(g, T >= 3 && i % 3 === 0 ? 'brute' : 'zombie', h.x + Math.cos(a) * 210, h.y + Math.sin(a) * 210); } ev(g, 'warn', 6); }
        } else if (b.st === 'aim') { if (b.stT > 0.85) { b.st = 'dash'; b.stT = 0; b.dist = 0; } }
        else if (b.st === 'dash') dash(560, () => { ev(g, 'stomp', b.x, b.y); if (T >= 3) wave(220, 280, 24, 14 * DM); if (--b.n > 0) aim(260, 0.2); else { b.st = 'walk'; b.cd = [3.4, 2.9, 2.4][T - 1]; } });
        else if (b.st === 'leap') {
          const p = Math.min(1, b.stT / 1.0); b.x = b.sx + (b.tx - b.sx) * p; b.y = b.sy + (b.ty - b.sy) * p; b.z = Math.sin(p * Math.PI) * 120;
          if (p >= 1) { b.under = false; b.z = 0; b.st = 'walk'; ev(g, 'stomp', b.x, b.y); if (T >= 2) { wave(200, 300, 22, 12 * DM); ring(10, 120, 9 * DM, R()); } }
        }
        break;
      case 'queen':
        if (b.st === 'walk') {
          const [tx, ty] = orbitPt(b.orbR, b.spd * 0.9); mv(tx, ty, b.spd * 1.4);
          if (b.t > b.nextR) { b.orbR = 190 + R() * 140; b.nextR = b.t + 4; if (R() < 0.4) b.dir *= -1; }
          if (b.cd <= 0) { b.cd = [2.6, 2.2, 1.8][T - 1]; ring([14, 18, 22][T - 1], 95, 9 * DM, b.t * 0.7, 6, 'p'); if (T >= 2) ring(18, 70, 9 * DM, b.t * 0.7 + 0.17, 6, 'p'); }
          if (b.cd2 <= 0) { b.cd2 = [6.5, 5.5, 4.8][T - 1]; b.st = 'out'; b.stT = 0; away(420); }
          if (b.cd3 <= 0) { b.cd3 = [7, 6, 5.5][T - 1]; for (let i = 0; i < [3, 4, 5][T - 1]; i++) zone(h.x + (R() - 0.5) * 140, h.y + (R() - 0.5) * 140, 44, 1.1, 7 * DM, 'poison', 3.5); if (T >= 2) for (let i = 0; i < 5; i++) spawnEnemy(g, 'runner', b.x + (R() - 0.5) * 50, b.y + (R() - 0.5) * 50); }
        } else if (b.st === 'out') { if (mv(b.tx, b.ty, 430) < 8 || b.stT > 1.5) aim(420); }
        else if (b.st === 'aim') { if (b.stT > 0.8) { b.st = 'dash'; b.stT = 0; b.dist = 0; b.dropT = 0; } }
        else if (b.st === 'dash') {                                    // 가로질러 날며 독 웅덩이
          b.dropT -= STEP; if (b.dropT <= 0) { b.dropT = 0.12; zone(b.x, b.y, 34, 0.25, 7 * DM, 'poison', 3); }
          dash(600, () => { b.st = 'walk'; b.ang = Math.atan2(b.y - h.y, b.x - h.x); });
        }
        break;
      case 'spider': {
        const [tx, ty] = orbitPt(300, b.spd); mv(tx, ty, b.spd * 1.5);
        if (R() < 0.003) b.dir *= -1;
        if (b.cd <= 0) { b.cd = [1.9, 1.7, 1.5][T - 1]; fan([5, 6, 7][T - 1], 0.2, 170, 8 * DM); }
        if (b.cd2 <= 0) { b.cd2 = [4.2, 3.8, 3.4][T - 1]; for (let i = 0; i < [3, 4, 5][T - 1]; i++) zone(h.x + (R() - 0.5) * 170, h.y + (R() - 0.5) * 170, 46, 1.3, 16 * DM, 'mine'); }
        if (T >= 2 && b.cd3 <= 0) { b.cd3 = 9; for (let i = 0; i < 2; i++) { const a = R() * TAU; spawnEnemy(g, 'turret', h.x + Math.cos(a) * 190, h.y + Math.sin(a) * 190); } ev(g, 'warn', 7); }
        if (T >= 3 && b.cd4 <= 0) { b.cd4 = 8; laser(Math.atan2(dy, dx) - 0.9, 0.9 * b.dir, 560, 14, 0.9, 2.2, 14 * DM); }
        break;
      }
      case 'golem':
        chase(1);
        if (b.cd <= 0) { b.cd = [3.1, 2.6, 2.3][T - 1]; const n = [3, 4, 5][T - 1]; for (let i = 0; i < n; i++) zone(h.x + (i ? (R() - 0.5) * 150 : 0), h.y + (i ? (R() - 0.5) * 150 : 0), 42, 1.0, 18 * DM, 'pillar'); }
        if (b.cd2 <= 0) { b.cd2 = [5, 4.5, 4][T - 1]; const a = Math.atan2(dy, dx); const f = shootE(g, b.x, b.y, Math.cos(a) * 120, Math.sin(a) * 120, 14 * DM, 14, 'F'); f.split = [8, 10, 11][T - 1]; f.life = 1.6; }
        if (b.cd3 <= 0) { b.cd3 = [7, 6, 5][T - 1]; for (let i = 0; i < T; i++) wave(190, 460, 26, 14 * DM, i * 0.45); ev(g, 'stomp', b.x, b.y); }
        break;
      case 'reaper':
        if (b.st === 'walk') {
          chase(0.8);
          if (b.cd <= 0) {
            b.st = 'warp'; b.stT = 0; const a = R() * TAU; b.tx = inB(h.x + Math.cos(a) * 90, 40); b.ty = inB(h.y + Math.sin(a) * 90, 40); ev(g, 'warp', b.tx, b.ty);
            b.clones = T >= 3 ? [1.5].map(j => { const c = a + j * TAU / 3; const cx = inB(h.x + Math.cos(c) * 100, 40), cy = inB(h.y + Math.sin(c) * 100, 40); ev(g, 'warp', cx, cy); return { x: cx, y: cy, ang: 0 }; }) : null;
          }
          if (b.cd2 <= 0) { b.cd2 = [5, 4, 3.6][T - 1]; const n = [6, 8, 8][T - 1]; for (let i = 0; i < n; i++) { const a = (i / n) * TAU; const s = shootE(g, b.x, b.y, Math.cos(a) * 70, Math.sin(a) * 70, 8 * DM, 8, 'S'); s.home = 1.6; s.life = 6; } }
        } else if (b.st === 'warp') {
          if (b.stT > 0.65) {
            b.x = b.tx; b.y = b.ty; b.st = 'swing'; b.stT = 0; b.ang = Math.atan2(h.y - b.y, h.x - b.x); ev(g, 'tele', b.x, b.y, b.ang, 125, 1);
            if (b.clones) for (const c of b.clones) { c.ang = Math.atan2(h.y - c.y, h.x - c.x); ev(g, 'tele', c.x, c.y, c.ang, 125, 1); }
          }
        } else if (b.st === 'swing') {
          if (b.stT > 0.6 && !b.swung) {
            b.swung = true;
            for (const s of [{ x: b.x, y: b.y, ang: b.ang }, ...(b.clones || [])]) {
              const hx = h.x - s.x, hy = h.y - s.y;
              if (hyp(hx, hy) < 125 + h.r && angd(Math.atan2(hy, hx), s.ang) < 1.05) hurtHero(g, 22 * DM);
              ev(g, 'swing', s.x, s.y, s.ang, 125);
            }
          }
          if (b.stT > 0.9) { b.swung = false; if (T >= 2 && !b.again) { b.again = true; b.stT = 0; b.ang = Math.atan2(h.y - b.y, h.x - b.x); ev(g, 'tele', b.x, b.y, b.ang, 125, 1); if (b.clones) for (const c of b.clones) { c.ang = Math.atan2(h.y - c.y, h.x - c.x); ev(g, 'tele', c.x, c.y, c.ang, 125, 1); } } else { b.again = false; b.clones = null; b.st = 'walk'; b.cd = [3.2, 2.6, 2.2][T - 1]; } }
        }
        break;
      case 'bat':
        if (b.st === 'walk') {
          const [tx, ty] = orbitPt(220, b.spd * 0.8); mv(tx, ty, b.spd * 1.2);
          if (b.cd <= 0) { b.n = T; b.st = 'out'; b.stT = 0; away(430); }
          else if (b.cd2 <= 0) { b.cd2 = [6.5, 5.5, 4.5][T - 1]; const n = [8, 10, 14][T - 1]; for (let i = 0; i < n; i++) { const [x, y] = edgePoint(g, 10); spawnEnemy(g, 'bat', x, y, { spd: 1.15 }); } ev(g, 'warn', 8); }
          else if (b.cd3 <= 0) { b.cd3 = [4.5, 4, 3.5][T - 1]; fan(3 + T, 0.28, 120, 10 * DM, 'W', 10); }
        } else if (b.st === 'out') { if (mv(b.tx, b.ty, 540) < 8 || b.stT > 1.3) aim(360); }
        else if (b.st === 'aim') { if (b.stT > 0.7) { b.st = 'dash'; b.stT = 0; b.dist = 0; } }
        else if (b.st === 'dash') dash(720, () => { if (--b.n > 0) aim(360, 0.15); else { b.st = 'walk'; b.cd = [3.6, 3.1, 2.6][T - 1]; } });
        break;
      case 'witch':
        if (b.st === 'walk') {
          if (d < 200) chase(-0.8); else if (d > 330) chase(1); else { b.x += (-dy / d) * b.spd * 0.5 * b.dir * STEP; b.y += (dx / d) * b.spd * 0.5 * b.dir * STEP; }
          if (b.t > b.nextTp) { b.nextTp = b.t + [5, 4.4, 3.8][T - 1]; const a = R() * TAU, rr = 230 + R() * 90; ev(g, 'warp', b.x, b.y); b.x = inB(h.x + Math.cos(a) * rr, 40); b.y = inB(h.y + Math.sin(a) * rr, 40); ev(g, 'warp', b.x, b.y); }
          if (b.cd <= 0) {
            b.cd = [2.6, 2.3, 2.0][T - 1];
            const a0 = Math.atan2(dy, dx);
            for (const a of T >= 3 ? [a0 - 0.45, a0, a0 + 0.45] : [a0]) for (let i = 0; i < 7 + T; i++) zone(b.x + Math.cos(a) * (50 + i * 44), b.y + Math.sin(a) * (50 + i * 44), 30, 0.55 + i * 0.09, 14 * DM, 'ice');
          }
          if (b.cd2 <= 0) { b.cd2 = [4.5, 4, 3.5][T - 1]; ring([16, 20, 24][T - 1], 82, 8 * DM, R(), 7, 'i'); }
          if (T >= 2 && b.cd3 <= 0) { b.cd3 = [0, 7, 6][T - 1]; zone(h.x, h.y, 92, 1.1, 10 * DM, 'frostz'); }
        }
        break;
      case 'worm':
        if (!b.under) { b.trail.push([b.x, b.y]); if (b.trail.length > 40) b.trail.shift(); }
        if (b.st === 'walk') {
          chase(0.32);
          if (b.cd2 <= 0) { b.cd2 = 1.4; for (let i = 0; i < [2, 3, 4][T - 1]; i++) zone(h.x + (R() - 0.5) * 80, h.y + (R() - 0.5) * 80, 38, 0.9, 12 * DM, 'rock'); }
          if (b.stT > [4, 3.5, 3][T - 1]) { b.st = 'dig'; b.stT = 0; b.under = true; b.trail = []; ev(g, 'dig', b.x, b.y); }
        } else if (b.st === 'dig') {                                   // 땅속 (맞지 않아요)
          chase(1);
          if (b.stT > 2.2 || d < 40) { b.st = 'rise'; b.stT = 0; b.tx = h.x; b.ty = h.y; zone(h.x, h.y, 72, 0.9, 26 * DM, 'slam'); b.n = b.n > 0 ? b.n : T >= 3 ? 2 : 1; }
        } else if (b.st === 'rise') {
          mv(b.tx, b.ty, 400);
          if (b.stT > 0.9) { b.under = false; ev(g, 'stomp', b.x, b.y); ring([12, 16, 20][T - 1], 130, 9 * DM, R(), 7, 'r'); if (--b.n > 0) { b.st = 'dig'; b.stT = 1.2; b.under = true; } else { b.n = 0; b.st = 'walk'; b.stT = 0; } }
        }
        break;
      case 'knight':
        if (b.st === 'walk') {
          if (d > 150) chase(1);
          if (b.cd <= 0) { b.st = 'out'; b.stT = 0; away(400); b.n = T >= 2 ? 2 : 1; }
          else if (b.cd2 <= 0) { b.cd2 = [3.6, 3.1, 2.6][T - 1]; fan([3, 5, 7][T - 1], 0.22, 150, 11 * DM, 'W', 10); }
          else if (b.cd3 <= 0) { b.cd3 = [8.5, 7.5, 6.5][T - 1]; const n = [3, 4, 6][T - 1]; for (let i = 0; i < n; i++) { const a = (i / n) * TAU + R(); spawnEnemy(g, 'skel', h.x + Math.cos(a) * 260, h.y + Math.sin(a) * 260); } ev(g, 'warn', 9); }
        } else if (b.st === 'out') { if (mv(b.tx, b.ty, 380) < 8 || b.stT > 1.4) aim(420); }
        else if (b.st === 'aim') { if (b.stT > 0.8) { b.st = 'dash'; b.stT = 0; b.dist = 0; } }
        else if (b.st === 'dash') dash(680, () => { if (--b.n > 0) aim(420, 0.2); else { b.st = 'walk'; b.cd = [3.8, 3.3, 2.8][T - 1]; } });
        break;
      case 'eye': {
        if (d < 230) chase(-0.9); else if (d > 310) chase(1); else { b.x += (-dy / d) * b.spd * 0.6 * b.dir * STEP; b.y += (dx / d) * b.spd * 0.6 * b.dir * STEP; }
        if (b.cd <= 0) { b.cd = [5.2, 4.6, 4.3][T - 1]; const n = [2, 2, 3][T - 1], a0 = Math.atan2(dy, dx) + 0.6; for (let i = 0; i < n; i++) laser(a0 + (i * TAU) / n, b.dir * [0.7, 0.85, 0.9][T - 1], 640, 16, 0.9, 3.2, 14 * DM); b.dir *= -1; }
        if (b.cd2 <= 0) { b.cd2 = 6; b.spOn = 2.6; }
        if (b.spOn > 0) { b.spOn -= STEP; b.spT -= STEP; if (b.spT <= 0) { b.spT = [0.2, 0.17, 0.14][T - 1]; b.spA += 0.42; for (let i = 0; i < (T >= 2 ? 2 : 1); i++) { const a = b.spA + i * Math.PI; shootE(g, b.x, b.y, Math.cos(a) * 115, Math.sin(a) * 115, 7 * DM, 6, 'e'); } } }
        if (b.cd3 <= 0) { b.cd3 = [9, 8, 7][T - 1]; for (let i = 0; i < [3, 4, 5][T - 1]; i++) { const a = R() * TAU; spawnEnemy(g, 'minieye', b.x + Math.cos(a) * 60, b.y + Math.sin(a) * 60); } }
        break;
      }
    }
    b.x = inB(b.x, b.r); b.y = inB(b.y, b.r);
    b.face = h.x - b.x >= 0 ? 1 : -1;
  }

  /* ═════════ 탄 · 피해 ═════════ */
  function shootE(g, x, y, vx, vy, dmg, r = 6, k = 'o') { const b = { x, y, vx, vy, dmg, r, k, life: 7, home: 0 }; if (g.eb.length < 450) g.eb.push(b); return b; }
  function shot(g, o) { const s = Object.assign({ pierce: 0, life: 1, r: 4, hit: null, kb: 40 }, o); if (g.sh.length < 650) g.sh.push(s); return s; }
  function hurtHero(g, dmg) {
    const h = g.h;
    if (h.inv > 0 || h.dead || h.star > 0) return;
    dmg *= (1 - h.red) * (1 - 0.04 * plv(g, 'armor')) * (g.auraRed ? 0.85 : 1);
    h.hp -= dmg; h.hurtT = 0.25;
    ev(g, 'hurt', h.x, h.y, dmg);
    if (h.hp <= 0) { h.hp = 0; h.dead = true; g.phase = 'dead'; ev(g, 'dead', h.x, h.y); }
  }
  /** 적에게 피해 (wid: 무기 이름 — 결과 화면 무기별 피해 · cb: 덤 치명타 확률) */
  function hit(g, e, base, kb = 0, ax = 0, ay = 0, wid = '', cb = 0) {
    if (e.dead || e.under) return 0;
    let dmg = base * dmgK(g) * (1 - (e.armor || 0)) * (e.frz > 0 && g.shatter ? 1.3 : 1);
    const crit = g.R() < g.h.crit + cb;
    if (crit) dmg *= cb ? 2 : 1.6;
    const real = Math.min(dmg, Math.max(0, e.hp));
    e.hp -= dmg; e.flash = 0.09;
    if (wid) g.dmgBy[wid] = (g.dmgBy[wid] || 0) + real;
    if (kb && e.kb && !(e.frz > 0)) { const d = hyp(ax, ay) || 1; e.vx += (ax / d) * kb * e.kb; e.vy += (ay / d) * kb * e.kb; }
    if ((crit || (e.maxHp > 400 && dmg > e.maxHp * 0.02)) && g.dmgEv < 2) { g.dmgEv++; ev(g, 'dmg', e.x, e.y - e.r, Math.round(dmg), crit ? 1 : 0); }
    if (e.hp <= 0) kill(g, e);
    else if (g.R() < 0.2) ev(g, 'hit', e.x, e.y);
    return dmg;
  }
  const COMBO = [50, 100, 200, 300, 500, 750, 1000, 1500, 2000];
  function kill(g, e) {
    e.dead = true; g.kills++;
    g.combo++; g.comboT = 1.5; if (g.combo > g.comboMax) g.comboMax = g.combo;
    if (g.comboI < COMBO.length && g.combo >= COMBO[g.comboI]) {           // 콤보 보너스 동전
      const m = COMBO[g.comboI++], n = Math.min(14, 2 + Math.round(m / 50));
      ev(g, 'combo', m);
      for (let i = 0; i < n; i++) { const a = (i / n) * TAU; drop(g, 'coin', g.h.x + Math.cos(a) * 70, g.h.y + Math.sin(a) * 70); }
    }
    ev(g, 'kill', e.x, e.y, e.r, e.boss ? 2 : e.elite ? 1 : 0, e.k === 'goldy' ? 1 : 0);
    const R = g.R;
    if (e.boss) {
      for (let i = 0; i < 30; i++) drop(g, 'coin', e.x + (R() - 0.5) * 140, e.y + (R() - 0.5) * 140);
      g.boss = null; g.phase = 'clear'; g.clearT = 0;
      for (const o of g.en) if (!o.dead && o !== e) { o.dead = true; ev(g, 'poof', o.x, o.y, o.r); }
      g.eb = []; g.lz = []; g.wv = []; g.zn = g.zn.filter(z => !z.foe);
      ev(g, 'clear');
      return;
    }
    if (e.k === 'turret') return;
    if (e.k === 'goldy') { for (let i = 0; i < 26; i++) { const a = R() * TAU, d = 20 + R() * 70; drop(g, 'coin', e.x + Math.cos(a) * d, e.y + Math.sin(a) * d); } gem(g, e.x, e.y, 3, e.xp); ev(g, 'goldkill', e.x, e.y); return; }
    if (e.k === 'slime') { const n = e.mini ? 3 : 2; for (let i = 0; i < n; i++) spawnEnemy(g, e.mini ? 'slime' : 'slimelet', e.x + (i - (n - 1) / 2) * 16, e.y + (R() - 0.5) * 10, e.mini ? { hpK: 2 } : {}); }
    // 경험치 보석
    const v = e.xp;
    if (v >= 8) gem(g, e.x, e.y, 3, v);
    else gem(g, e.x, e.y, v >= 4 ? 2 : v >= 2 ? 1 : 0, v);
    if (e.elite) {
      for (let i = 0; i < (e.mini ? 14 : 6); i++) drop(g, 'coin', e.x + (R() - 0.5) * 60, e.y + (R() - 0.5) * 60);
      drop(g, e.mini ? 'gchest' : 'chest', e.x, e.y);
      if (R() < 0.5 || e.mini) drop(g, 'meat', e.x + 16, e.y);
      return;
    }
    const lk = 1 + 0.1 * plv(g, 'clover') + 0.05 * g.luck, u = R();
    if (u < (e.k === 'brute' || e.k === 'tank' ? 0.1 : 0.03) * lk) drop(g, 'coin', e.x, e.y);
    else if (u < 0.036 * lk) drop(g, 'meat', e.x, e.y);
    else if (u < 0.0385 * lk) drop(g, 'magnet', e.x, e.y);
    else if (u < 0.0402 * lk) drop(g, 'bomb', e.x, e.y);
    else if (u < 0.0414 * lk) drop(g, 'clock', e.x, e.y);
    else if (u < 0.0422 * lk) drop(g, 'star', e.x, e.y);
    if (e.k === 'bomber' && !e.boomed) { e.boomed = true; boom(g, e.x, e.y, 40, 0, true); }
  }
  function gem(g, x, y, tier, v) {
    if (g.gm.length > 340) {                                        // 너무 많으면 아무 보석에 합쳐요
      const o = g.gm[Math.floor(g.R() * g.gm.length)]; o.v += v; if (o.v >= 15) o.tier = Math.max(o.tier, 2); return;
    }
    g.gm.push({ x, y, v, tier: Math.min(2, tier), pull: false, vx: 0, vy: 0 });
  }
  function drop(g, k, x, y) { g.it.push({ k, x: inB(x, 10), y: inB(y, 10), pull: false, t: 0 }); }
  /** 폭발: 적에게(friendly) 또는 주인공에게 */
  function boom(g, x, y, r, dmg, foe = false, wid = '') {
    ev(g, 'boom', x, y, r, foe ? 1 : 0);
    if (foe) { if (hyp(g.h.x - x, g.h.y - y) < r + g.h.r && dmg) hurtHero(g, dmg); return; }
    near(g, x, y, r, e => { if (hyp(e.x - x, e.y - y) < r + e.r) hit(g, e, dmg, 50, e.x - x, e.y - y, wid); });
  }
  /** 작은 범위 피해 (번개) */
  function boom2(g, x, y, r, dmg, wid = '') { near(g, x, y, r, e => { if (hyp(e.x - x, e.y - y) < r + e.r) hit(g, e, dmg, 20, e.x - x, e.y - y, wid); }); }
  /** 둥근 범위 안 모두 (중복 없이 한 번씩) */
  function area(g, x, y, r, fn) { near(g, x, y, r, e => { if (hyp(e.x - x, e.y - y) < r + e.r) fn(e); }); }

  /* ═════════ 보물 상자 (정예 = 1 · 3 · 5개 · 중간 보스 = 3 · 5개 — 자동으로 좋은 것부터) ═════════ */
  function openChest(g, big) {
    const R = g.R, lk = 0.03 * g.luck + 0.03 * plv(g, 'clover');
    const n = big ? (R() < 0.3 + lk ? 5 : 3) : (R() < 0.04 + lk * 0.5 ? 5 : R() < 0.25 + lk ? 3 : 1);
    const got = [];
    for (let i = 0; i < n; i++) {
      const o = options(g, true);
      let c = o.find(x => x.t === 'fuse') || o.find(x => x.t === 'evo');
      if (!c) c = pickW(g, o.map(x => (x.t === 'w' || x.t === 'p' || x.t === 'lb' ? { ...x, wt: x.wt * 3 } : x)));   // 가진 것 올리기가 잘 나와요 (가끔 새 무기)
      if (!c) { g.coins += 5; got.push({ t: 'gold' }); continue; }
      const desc = describe(g, c);
      applyChoice(g, c); got.push({ ...c, n: desc.n, lv: desc.lv });
    }
    g.chest = { n, got, big: !!big }; g.phase = 'chest'; ev(g, 'chest', n, big ? 1 : 0);
  }
  function closeChest(g) {
    if (g.phase !== 'chest') return false;
    g.chest = null; g.phase = g.boss ? 'boss' : 'play';
    if (g.pending > 0) openPick(g);
    return true;
  }
  function pickW(g, list) {
    if (!list.length) return null;
    const tot = list.reduce((a, x) => a + (x.wt || 1), 0); let u = g.R() * tot;
    for (const x of list) { u -= x.wt || 1; if (u < 0) return x; }
    return list[list.length - 1];
  }

  /* ═════════ 무기 쏘기 (재사용 시간마다) ═════════ */
  const ctx = (g, w) => ({ h: g.h, atk: g.h.atk * wk(g, w), L: w.lv, E: w.evo, A: areaK(g), n0: amt(g), id: w.id });
  const FIRE = {
    blaster(g, w, c) {
      const t = nearest(g, c.h.x, c.h.y, 380); if (!t) { w.cd = 0.1; return; }
      const n = (c.E ? 4 : [1, 2, 2, 3, 3][c.L - 1]) + c.n0, k = c.E ? 1.45 : c.L >= 3 ? 1.25 : 1, a0 = Math.atan2(t.y - c.h.y, t.x - c.h.x);
      for (let i = 0; i < n; i++) { const a = a0 + (i - (n - 1) / 2) * 0.13; shot(g, { k: c.E ? 'plasma' : 'bolt', x: c.h.x, y: c.h.y, vx: Math.cos(a) * 540, vy: Math.sin(a) * 540, dmg: c.atk * k, pierce: c.E ? 2 : 0, life: 0.85, r: c.E ? 6 : 4, boom: c.E ? 30 : 0, w: c.id }); }
      w.cd = (c.E ? 0.3 : c.L >= 5 ? 0.34 : 0.42) * cdK(g); ev(g, 'shot', 0);
    },
    shotgun(g, w, c) {
      const t = nearest(g, c.h.x, c.h.y, 300); if (!t) { w.cd = 0.1; return; }
      const n = (c.E ? 11 : [5, 6, 6, 8, 8][c.L - 1]) + c.n0 * 2, sp = (c.E ? 0.95 : c.L >= 4 ? 0.9 : 0.7) * c.A, k = c.E ? 0.85 : c.L >= 3 ? 0.68 : 0.55, a0 = Math.atan2(t.y - c.h.y, t.x - c.h.x);
      for (let i = 0; i < n; i++) { const a = a0 + (i / (n - 1) - 0.5) * sp + (g.R() - 0.5) * 0.06, v = 520 + g.R() * 80; shot(g, { k: 'pellet', x: c.h.x, y: c.h.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, dmg: c.atk * k, pierce: c.E ? 3 : 0, life: 0.36, r: 4, kb: c.L >= 2 ? 90 : 45, w: c.id }); }
      w.cd = (c.E ? 0.75 : c.L >= 5 ? 0.78 : 0.95) * cdK(g); ev(g, 'shot', 1);
    },
    saber(g, w, c) {
      const h = c.h, t = nearest(g, h.x, h.y, 200);
      const a0 = t ? Math.atan2(t.y - h.y, t.x - h.x) : (h.face > 0 ? 0 : Math.PI);
      const R = (c.E ? 110 : 80 * (c.L >= 2 ? 1.15 : 1) * (c.L >= 5 ? 1.15 : 1)) * c.A, k = c.E ? 2.3 : c.L >= 3 ? 1.9 : 1.5;
      const arcs = c.E ? [[a0, Math.PI]] : c.L >= 4 ? [[a0, 1.35], [a0 + Math.PI, 1.35]] : [[a0, 1.35]];
      for (const [a, half] of arcs) {
        ev(g, 'slash', h.x, h.y, a, R, half);
        near(g, h.x, h.y, R, e => { const dx = e.x - h.x, dy = e.y - h.y; if (hyp(dx, dy) > R + e.r) return; if (angd(Math.atan2(dy, dx), a) <= half + 0.15) hit(g, e, c.atk * k, 70, dx, dy, c.id); });
      }
      if (c.E) for (const s of [-1, 1]) { const a = a0 + s * 0.25; shot(g, { k: 'wave', x: h.x, y: h.y, vx: Math.cos(a) * 380, vy: Math.sin(a) * 380, dmg: c.atk * 1.2, pierce: 99, life: 0.7, r: 16, kb: 30, w: c.id, hit: new Set() }); }
      w.cd = (c.E ? 0.75 : c.L >= 5 ? 0.7 : 0.85) * cdK(g); ev(g, 'shot', 2);
    },
    launcher(g, w, c) {
      const n = (c.E ? 3 : [1, 1, 2, 2, 3][c.L - 1]) + c.n0;
      const ts = onScreen(g, n); if (!ts.length) { w.cd = 0.15; return; }
      for (const t of ts) shot(g, { k: 'nade', x: c.h.x, y: c.h.y, tx: t.x + (g.R() - 0.5) * 20, ty: t.y + (g.R() - 0.5) * 20, sx: c.h.x, sy: c.h.y, fly: 0.45, ft: 0, dmg: c.atk * (c.E ? 2.1 : c.L >= 4 ? 2.1 : 1.7), r: 0, boom: (c.L >= 2 || c.E ? 76 : 62) * c.A, cluster: c.E, life: 9, vx: 0, vy: 0, w: c.id });
      w.cd = (c.E ? 1.0 : 1.15) * cdK(g); ev(g, 'shot', 3);
    },
    lightning(g, w, c) {
      const n = (c.E ? 6 : [2, 3, 3, 4, 5][c.L - 1]) + c.n0, k = c.E ? 1.9 : c.L >= 5 ? 1.9 : c.L >= 3 ? 1.6 : 1.3;
      const ts = onScreen(g, n); if (!ts.length) { w.cd = 0.2; return; }
      for (const t of ts) {
        ev(g, 'zap', t.x, t.y - 260, t.x, t.y);
        boom2(g, t.x, t.y, 30 * c.A, c.atk * k, c.id);
        if (c.E) chain(g, t, 2, c.atk * k * 0.6, c.id);
      }
      w.cd = (c.E ? 1.0 : 1.5) * cdK(g); ev(g, 'shot', 4);
    },
    rocket(g, w, c) {
      const n = (c.E ? 8 : [2, 2, 3, 3, 4][c.L - 1]) + c.n0, k = c.E ? 2.2 : c.L >= 5 ? 2.0 : c.L >= 2 ? 1.7 : 1.4;
      const ts = onScreen(g, n); if (!ts.length) { w.cd = 0.2; return; }
      for (let i = 0; i < n; i++) { const t = ts[i % ts.length], a = -Math.PI / 2 + (i - (n - 1) / 2) * 0.35; shot(g, { k: 'rocket', x: c.h.x, y: c.h.y, vx: Math.cos(a) * 220, vy: Math.sin(a) * 220, dmg: c.atk * k, life: 3, r: 6, homeT: t, boom: (c.E ? 66 : c.L >= 4 ? 60 : 50) * c.A, spd: 330, w: c.id }); }
      w.cd = (c.E ? 1.6 : 2.0) * cdK(g); ev(g, 'shot', 5);
    },
    molotov(g, w, c) {
      const n = (c.E ? 4 : [1, 2, 2, 2, 3][c.L - 1]) + c.n0, r = (c.E ? 72 : c.L >= 5 ? 60 : c.L >= 3 ? 52 : 44) * c.A, k = c.E ? 0.62 : c.L >= 4 ? 0.42 : 0.34;
      const ts = onScreen(g, n);
      for (let i = 0; i < n; i++) { const t = ts[i], tx = t ? t.x : c.h.x + (g.R() - 0.5) * 220, ty = t ? t.y : c.h.y + (g.R() - 0.5) * 220; shot(g, { k: 'flask', x: c.h.x, y: c.h.y, sx: c.h.x, sy: c.h.y, tx, ty, fly: 0.5, ft: 0, life: 9, r: 0, vx: 0, vy: 0, pool: { r, dmg: c.atk * k, life: (c.E ? 4 : 3) * durK(g) }, w: c.id }); }
      w.cd = (c.E ? 2.0 : 2.6) * cdK(g);
    },
    whip(g, w, c) {
      const h = c.h, k = c.E ? 3.0 : [1.6, 1.6, 2.0, 2.0, 2.5][c.L - 1];
      const len = (c.E ? 165 : c.L >= 4 ? 138 : 115) * c.A, hh = (c.E ? 30 : 22) * c.A;
      if (!w.pend) w.side = h.face;
      const sd = w.side, x0 = h.x, y0 = h.y - 4;
      let healed = 0;
      near(g, x0 + (sd * len) / 2, y0, len / 2 + hh, e => {
        const rx = (e.x - x0) * sd;
        if (rx < -12 || rx > len + e.r || Math.abs(e.y - y0) > hh + e.r) return;
        hit(g, e, c.atk * k, 60, sd, 0, c.id);
        if (c.E && healed < 12) { healed++; h.hp = Math.min(h.maxHp, h.hp + (1 + h.maxHp * 0.002) * h.heal); }
      });
      ev(g, 'whip', x0, y0, sd * len, hh, c.E ? 1 : 0);
      if ((c.L >= 2 || c.E) && !w.pend) { w.pend = true; w.side = -sd; w.cd = 0.16; }
      else { w.pend = false; w.cd = (c.E ? 1.0 : c.L >= 5 ? 1.15 : 1.3) * cdK(g); }
      ev(g, 'shot', 6);
    },
    wand(g, w, c) {
      const n = (c.E ? 6 : [1, 2, 2, 3, 3][c.L - 1]) + c.n0;
      const ts = nearestN(g, c.h.x, c.h.y, 440, n); if (!ts.length) { w.cd = 0.15; return; }
      const k = c.E ? 1.4 : c.L >= 5 ? 1.45 : 1.1, pierce = c.E ? 2 : c.L >= 5 ? 1 : 0;
      for (let i = 0; i < n; i++) { const t = ts[i % ts.length], a = Math.atan2(t.y - c.h.y, t.x - c.h.x) + (i >= ts.length ? (g.R() - 0.5) * 0.8 : 0); shot(g, { k: 'orb', e: c.E ? 1 : 0, x: c.h.x, y: c.h.y, vx: Math.cos(a) * 360, vy: Math.sin(a) * 360, homeT: t, turn: 6, spd: 430, dmg: c.atk * k, pierce, life: 1.5, r: 6, w: c.id, hit: pierce ? new Set() : null }); }
      w.cd = (c.E ? 0.45 : c.L >= 3 ? 0.88 : 1.1) * cdK(g); ev(g, 'shot', 7);
    },
    knife(g, w, c) {
      const n = (c.E ? 8 : [2, 3, 3, 4, 4][c.L - 1]) + c.n0, k = c.E ? 1.0 : c.L >= 5 ? 1.05 : 0.8, pierce = c.E ? 2 : c.L >= 3 ? 1 : 0;
      const a0 = Math.atan2(c.h.dy, c.h.dx), px = -Math.sin(a0), py = Math.cos(a0);
      for (let i = 0; i < n; i++) { const o = i - (n - 1) / 2, a = a0 + o * 0.055; shot(g, { k: 'star', e: c.E ? 1 : 0, x: c.h.x + px * o * 7, y: c.h.y + py * o * 7, vx: Math.cos(a) * 640, vy: Math.sin(a) * 640, dmg: c.atk * k, pierce, life: 0.62, r: 5, w: c.id, hit: pierce ? new Set() : null }); }
      w.cd = (c.E ? 0.32 : 0.62) * cdK(g); ev(g, 'shot', 8);
    },
    axe(g, w, c) {
      const n = (c.E ? 8 : [1, 2, 2, 3, 3][c.L - 1]) + c.n0, k = c.E ? 3.2 : [2.0, 2.0, 2.6, 2.6, 3.2][c.L - 1], r = (c.E ? 15 : c.L >= 4 ? 12.5 : 10) * c.A;
      for (let i = 0; i < n; i++) {
        if (c.E) { const a = (i / n) * TAU + g.t; shot(g, { k: 'scythe', x: c.h.x, y: c.h.y, vx: Math.cos(a) * 250, vy: Math.sin(a) * 250, curl: 1.7, dmg: c.atk * k, pierce: 99, life: 1.5, r, w: c.id, hit: new Set() }); }
        else { const sd = (i % 2 ? -1 : 1) * (w.flip = -(w.flip || 1)), vx = sd * (50 + g.R() * 120) * (1 + i * 0.12); shot(g, { k: 'axe', x: c.h.x, y: c.h.y, vx, vy: -440 - g.R() * 90, grav: 980, dmg: c.atk * k, pierce: 99, life: 1.7, r, w: c.id, hit: new Set() }); }
      }
      w.cd = (c.E ? 1.4 : 1.5) * cdK(g); ev(g, 'shot', 9);
    },
    cross(g, w, c) {
      const n = (c.E ? 5 : [1, 2, 2, 3, 3][c.L - 1]) + c.n0, k = c.E ? 1.8 : c.L >= 5 ? 2.0 : c.L >= 3 ? 1.6 : 1.3, r = (c.E ? 13 : c.L >= 4 ? 11 : 9) * c.A;
      const t = nearest(g, c.h.x, c.h.y, 420), a0 = t ? Math.atan2(t.y - c.h.y, t.x - c.h.x) : (c.h.face > 0 ? 0 : Math.PI);
      for (let i = 0; i < n; i++) { const a = a0 + (i - (n - 1) / 2) * (c.E ? 0.5 : 0.35); shot(g, { k: 'cross', e: c.E ? 1 : 0, x: c.h.x, y: c.h.y, dx: Math.cos(a), dy: Math.sin(a), v: 560, dec: 1000, vx: 0, vy: 0, dmg: c.atk * k, pierce: 99, life: 2.2, r, cb: c.E ? 0.3 : 0, w: c.id, hit: new Set() }); }
      w.cd = 1.5 * cdK(g); ev(g, 'shot', 10);
    },
    frost(g, w, c) {
      const R = (c.E ? 190 : c.L >= 3 ? 132 : 110) * c.A, k = c.E ? 1.3 : c.L >= 4 ? 1.12 : 0.8, fz = (c.E ? 2.2 : c.L >= 2 ? 1.4 : 1.0) * durK(g);
      g.pw.push({ x: c.h.x, y: c.h.y, r: 0, v: R / 0.38, max: R, dmg: c.atk * k, frz: fz, hit: new Set(), w: c.id });
      if (c.E) g.shatter = true;
      ev(g, 'nova', c.h.x, c.h.y, R, 0);
      w.cd = (c.E ? 3.0 : c.L >= 5 ? 3.0 : 4.0) * cdK(g); ev(g, 'shot', 11);
    },
    beam(g, w, c) {
      const h = c.h, Wd = (c.E ? 70 : c.L >= 2 ? 57 : 46) * c.A, k = c.E ? 2.4 : c.L >= 3 ? 2.1 : 1.6, hh = g.view.h / 2 + 60, hw = g.view.w / 2 + 60;
      const cols = c.E ? [0] : c.L >= 5 ? [-Wd * 0.8, Wd * 0.8] : [0];
      for (const ox of cols) {
        const x0 = h.x + ox;
        for (const e of g.en) if (!e.dead && !e.under && Math.abs(e.x - x0) < Wd / 2 + e.r && Math.abs(e.y - h.y) < hh) hit(g, e, c.atk * k, 20, 0, e.y - h.y, c.id);
        ev(g, 'beam', x0, h.y, Wd, 0, c.E ? 1 : 0);
      }
      if (c.E) {
        for (const e of g.en) if (!e.dead && !e.under && Math.abs(e.y - h.y) < Wd / 2 + e.r && Math.abs(e.x - h.x) < hw && Math.abs(e.x - h.x) >= Wd / 2 + e.r) hit(g, e, c.atk * k, 20, e.x - h.x, 0, c.id);
        ev(g, 'beam', h.x, h.y, Wd, 1, 1);
      }
      w.cd = (c.E ? 1.6 : c.L >= 4 ? 1.7 : 2.0) * cdK(g); ev(g, 'shot', 12);
    },
    /* ── 합체 (재사용 시간) ── */
    f_rail(g, w, c) {
      const h = c.h, t = nearest(g, h.x, h.y, 520);
      const a0 = t ? Math.atan2(t.y - h.y, t.x - h.x) : Math.atan2(h.dy, h.dx), len = 760, hw = 11 * c.A;
      for (const a of w.star ? [a0 - 0.14, a0, a0 + 0.14] : [a0 - 0.07, a0 + 0.07]) {
        const ux = Math.cos(a), uy = Math.sin(a);
        for (const e of g.en) { if (e.dead || e.under) continue; const rx = e.x - h.x, ry = e.y - h.y, al = rx * ux + ry * uy; if (al < -e.r || al > len) continue; if (Math.abs(rx * uy - ry * ux) < hw + e.r) hit(g, e, c.atk * 3.0, 30, ux, uy, c.id); }
        ev(g, 'rail', h.x, h.y, a, len, hw);
      }
      w.cd = 0.55 * cdK(g); ev(g, 'shot', 13);
    },
    f_carpet(g, w, c) {
      const h = c.h, t = densest(g) || nearest(g, h.x, h.y, 500), a = t ? Math.atan2(t.y - h.y, t.x - h.x) : g.R() * TAU;
      for (const dir of w.star ? [a, a + Math.PI] : [a]) for (let i = 0; i < 9; i++) g.bq.push({ t: 0.1 + 0.075 * i, x: h.x + Math.cos(dir) * (40 + i * 46), y: h.y + Math.sin(dir) * (40 + i * 46), r: 56 * c.A, dmg: c.atk * 2.2, w: c.id });
      w.cd = 1.3 * cdK(g); ev(g, 'shot', 3);
    },
    f_meteor(g, w, c) {
      const ts = onScreen(g, w.star ? 2 : 1);
      for (const t of ts) g.zn.push({ x: t.x + (g.R() - 0.5) * 30, y: t.y + (g.R() - 0.5) * 30, r: 50 * c.A, t: -0.55, delay: 0.55, dmg: c.atk * 2.6, kind: 'meteor', once: true, foe: false, hit: false, life: 0.4, w: c.id });
      w.n2 = (w.n2 || 0) + 1;
      if (w.n2 % 3 === 0) for (const t of nearestN(g, c.h.x, c.h.y, 440, 3)) { const a = Math.atan2(t.y - c.h.y, t.x - c.h.x); shot(g, { k: 'orb', x: c.h.x, y: c.h.y, vx: Math.cos(a) * 360, vy: Math.sin(a) * 360, homeT: t, turn: 6, spd: 430, dmg: c.atk * 1.2, life: 1.5, r: 6, w: c.id }); }
      w.cd = 0.36 * cdK(g); ev(g, 'shot', 12);
    },
    /* ── 히든 ── */
    h_hole(g, w, c) {
      const n = c.L >= 4 ? 2 : 1, r = (c.L >= 3 ? 180 : 150) * c.A, k = [0.5, 0.65, 0.65, 0.65, 0.85][c.L - 1];
      for (let i = 0; i < n; i++) { const t = densest(g); g.holes.push({ x: t ? t.x : c.h.x + (g.R() - 0.5) * 300, y: t ? t.y : c.h.y + (g.R() - 0.5) * 300, r, t: 0, life: 3 * durK(g), dmg: c.atk * k, boomK: c.atk * 4 * [1, 1.3, 1.3, 1.3, 1.6][c.L - 1], tick: 0, w: c.id }); }
      w.cd = (c.L >= 5 ? 4.5 : c.L >= 3 ? 5.5 : 6) * cdK(g); ev(g, 'shot', 14);
    },
    h_laser(g, w, c) {
      const n = c.L >= 5 ? 3 : c.L >= 3 ? 2 : 1, k = [0.9, 1.1, 1.1, 1.3, 1.5][c.L - 1], hw = 30 * c.A, vw = g.view.w;
      for (let i = 0; i < n; i++) { const dir = i % 2 ? -1 : 1; g.olz.push({ x: c.h.x - dir * (vw / 2 + 40), v: (dir * (vw + 80)) / 1.4, t: 0, life: 1.4, hw, dmg: c.atk * k, tick: 0, w: c.id, delay: i * 0.3 }); }
      w.cd = (c.L >= 4 ? 4.5 : 5.5) * cdK(g); ev(g, 'shot', 15);
    },
  };
  /** 번개가 옆 적에게 튀어요 */
  function chain(g, t, n, dmg, wid) {
    let src = t; const seen = new Set([t]);
    for (let j = 0; j < n; j++) {
      let nx = null, nd = 120 * 120;
      near(g, src.x, src.y, 120, e => { if (seen.has(e)) return; const d = (e.x - src.x) ** 2 + (e.y - src.y) ** 2; if (d < nd) { nd = d; nx = e; } });
      if (!nx) break;
      seen.add(nx); ev(g, 'zap', src.x, src.y, nx.x, nx.y); hit(g, nx, dmg, 0, 0, 0, wid); src = nx;
    }
  }

  /* ═════════ 계속 붙어 있는 무기 (매 걸음) ═════════ */
  /** 둘레를 도는 것들 (드론 · 폭격 드론편대) */
  function orbiters(g, w, n, rad, dr, k, spin) {
    const h = g.h, atk = h.atk * wk(g, w);
    w.ang += STEP * spin; w.pos = [];
    for (let i = 0; i < n; i++) {
      const a = w.ang + (i / n) * TAU, x = h.x + Math.cos(a) * rad, y = h.y + Math.sin(a) * rad;
      w.pos.push([x, y, dr]);
      near(g, x, y, dr, e => { if (hyp(e.x - x, e.y - y) < dr + e.r && (e.dHit || 0) <= g.t) { e.dHit = g.t + 0.35; hit(g, e, atk * k, 80, e.x - h.x, e.y - h.y, w.id); } });
    }
  }
  /** 돌아다니는 친구들 (고양이 · 눈표범) */
  function pets(g, w, o) {
    const h = g.h, atk = h.atk * wk(g, w);
    if (!w.cats) w.cats = [];
    w.t += STEP;
    if (w.cats.length < o.max && w.t >= o.every) { w.t = 0; w.cats.push({ x: h.x, y: h.y, life: o.life, tgt: null, face: 1, id: g.nid++ }); }
    for (const ct of w.cats) {
      ct.life -= STEP;
      if (!ct.tgt || ct.tgt.dead || ct.tgt.under || hyp(ct.tgt.x - ct.x, ct.tgt.y - ct.y) > 320) ct.tgt = nearest(g, ct.x, ct.y, 270);
      let tx = h.x + Math.cos(g.t * 1.3 + ct.id) * 54, ty = h.y + Math.sin(g.t * 1.3 + ct.id) * 40;
      if (ct.tgt) { tx = ct.tgt.x; ty = ct.tgt.y; }
      const dx = tx - ct.x, dy = ty - ct.y, d = hyp(dx, dy) || 1;
      ct.x += (dx / d) * Math.min(d, o.spd * STEP); ct.y += (dy / d) * Math.min(d, o.spd * STEP); ct.face = dx >= 0 ? 1 : -1;
      if (hyp(ct.x - h.x, ct.y - h.y) > 440) { ct.x = h.x; ct.y = h.y; ct.tgt = null; }
      area(g, ct.x, ct.y, 11, e => { if ((e.cHit || 0) <= g.t) { e.cHit = g.t + 0.32; hit(g, e, atk * o.k, 40, e.x - ct.x, e.y - ct.y, w.id); if (o.frz) e.frz = Math.max(e.frz, o.frz); } });
      if (o.fetch && Math.floor(g.t * 60) % 6 === 0) for (const m of g.gm) if (!m.pull && Math.abs(m.x - ct.x) < 70 && Math.abs(m.y - ct.y) < 70) m.pull = true;
    }
    w.cats = w.cats.filter(ct => ct.life > 0);
  }
  /** 폭탄 떨어뜨리는 새 */
  function birdPos(g, w, key, dir, rad) {
    const h = g.h;
    if (w.cx == null) { w.cx = h.x; w.cy = h.y; }
    if (key === 'b') { w.cx += (h.x - w.cx) * Math.min(1, STEP * 1.6); w.cy += (h.y - w.cy) * Math.min(1, STEP * 1.6); }
    w['a' + key] = (w['a' + key] || (key === 'b' ? 0 : Math.PI)) + dir * 1.5 * STEP;
    w['x' + key] = w.cx + Math.cos(w['a' + key]) * rad; w['y' + key] = w.cy + Math.sin(w['a' + key]) * rad * 0.8;
  }
  const KEEP = {
    drone(g, w) {
      const L = w.lv, E = w.evo, A = areaK(g);
      const n = (E ? 6 : [2, 2, 3, 3, 4][L - 1]) + amt(g), rad = (E ? 88 : 72) * A, dr = (E ? 12 : 9) * A, k = E ? 1.25 : [0.6, 0.75, 0.75, 0.9, 1.0][L - 1];
      const onT = (L >= 4 ? 5 : 4) * durK(g), offT = 2.6 * cdK(g);
      w.t += STEP;
      if (!E) { if (w.on && w.t > onT) { w.on = false; w.t = 0; } else if (!w.on && w.t > offT) { w.on = true; w.t = 0; } } else w.on = true;
      if (!w.on) { w.pos = []; return; }
      orbiters(g, w, n, rad, dr, k, E ? 3.6 : 3.2);
    },
    saw(g, w) {
      const h = g.h, atk = h.atk * wk(g, w), L = w.lv, E = w.evo, A = areaK(g);
      const n = (E ? 3 : [1, 1, 2, 2, 3][L - 1]) + amt(g), sr = (E ? 22 : L >= 4 ? 16 : 13) * A, k = E ? 1.8 : [0.9, 1.1, 1.1, 1.3, 1.3][L - 1];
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
        near(g, s.x, s.y, sr, e => { if (hyp(e.x - s.x, e.y - s.y) < sr + e.r && (e.sHit || 0) <= g.t) { e.sHit = g.t + 0.3; hit(g, e, atk * k, 60, e.x - s.x, e.y - s.y, w.id); } });
      }
      w.r = sr;
    },
    aura(g, w) {
      const h = g.h, atk = h.atk * wk(g, w), L = w.lv, E = w.evo, A = areaK(g);
      const R = (E ? 92 : [46, 53, 53, 61, 61][L - 1]) * A, k = E ? 0.7 : [0.35, 0.35, 0.49, 0.49, 0.61][L - 1], tick = E ? 0.45 : L >= 5 ? 0.5 : 0.7;
      w.r = R; if (E) g.auraRed = true;
      w.t += STEP;
      if (w.t >= tick) { w.t = 0; area(g, h.x, h.y, R, e => { hit(g, e, atk * k, E ? 70 : 28, e.x - h.x, e.y - h.y, w.id); e.slow = 0.6; }); }
    },
    cat(g, w) {
      const L = w.lv, E = w.evo;
      pets(g, w, { max: (E ? 5 : [1, 2, 2, 3, 3][L - 1]) + amt(g), k: E ? 1.6 : [1.0, 1.0, 1.3, 1.3, 1.7][L - 1], life: (E ? 10 : L >= 4 ? 8 : 6) * durK(g), every: 1.2 * cdK(g), spd: E ? 200 : 160, fetch: E });
    },
    bird_w(g, w) { KEEP.bird(g, w, 1); },
    bird_b(g, w) { KEEP.bird(g, w, -1); },
    bird(g, w, dir) {
      const L = w.lv, atk = g.h.atk * wk(g, w), A = areaK(g);
      const k = [1.2, 1.2, 1.55, 1.55, 2.0][L - 1], br = (L >= 2 ? 36 : 30) * A, iv = (L >= 4 ? 0.42 : 0.55) * cdK(g);
      birdPos(g, w, 'b', dir, (dir > 0 ? 120 : 92) * A);
      w.t += STEP;
      if (w.t >= iv) { w.t = 0; const t = nearest(g, w.xb, w.yb, 110); g.bq.push({ t: 0.22, x: t ? t.x : w.xb, y: t ? t.y : w.yb + 8, r: br, dmg: atk * k, w: w.id, fall: 1 }); }   // 가까운 적 위로 떨어뜨려요
    },
    f_birds(g, w) {
      const atk = g.h.atk * wk(g, w), A = areaK(g);
      birdPos(g, w, 'b', 1, 170 * A); birdPos(g, w, 'c', -1, 120 * A);
      w.t += STEP; w.t2 = (w.t2 || 0) + STEP;
      if (w.t >= 0.22 * cdK(g)) { w.t = 0; for (const kk of ['b', 'c']) { const t = nearest(g, w['x' + kk], w['y' + kk], 130); g.bq.push({ t: 0.2, x: t ? t.x : w['x' + kk], y: t ? t.y : w['y' + kk] + 8, r: 48 * A, dmg: atk * 1.9, w: w.id, fall: 1 }); } }
      if (w.t2 >= 2.4) { w.t2 = 0; const a = g.R() * TAU, h = g.h; for (let i = -3; i <= 3; i++) g.bq.push({ t: 0.25 + (i + 3) * 0.06, x: h.x + Math.cos(a) * i * 54, y: h.y + Math.sin(a) * i * 54, r: 50 * A, dmg: atk * 2, w: w.id, fall: 1 }); }
    },
    f_drone(g, w) {
      const A = areaK(g), atk = g.h.atk * wk(g, w);
      orbiters(g, w, 4 + amt(g), 84 * A, 11 * A, 1.2, 3.4);
      w.t += STEP;
      if (w.t >= 0.25 * cdK(g) && w.pos.length) {
        w.t = 0; w.i = ((w.i || 0) + 1) % w.pos.length;
        const [x, y] = w.pos[w.i], t = nearest(g, x, y, 420);
        if (t) { const a = Math.atan2(t.y - y, t.x - x); shot(g, { k: 'rocket', x, y, vx: Math.cos(a) * 200, vy: Math.sin(a) * 200, dmg: atk * 1.5, life: 2.4, r: 6, homeT: t, boom: 44 * A, spd: 380, w: w.id }); }
      }
    },
    f_storm(g, w) {
      const h = g.h, A = areaK(g), atk = h.atk * wk(g, w), R = 150 * A;
      w.r = R; w.t += STEP; w.t2 = (w.t2 || 0) + STEP;
      if (w.t >= 0.5) { w.t = 0; area(g, h.x, h.y, R, e => hit(g, e, atk * 0.35, 10, e.x - h.x, e.y - h.y, w.id)); }
      if (w.t2 >= 0.22 * cdK(g)) {
        w.t2 = 0; const list = [];
        near(g, h.x, h.y, R, e => { if (hyp(e.x - h.x, e.y - h.y) < R + e.r) list.push(e); });
        if (list.length) { const t = list[Math.floor(g.R() * list.length)]; ev(g, 'zap', t.x, t.y - 220, t.x, t.y); boom2(g, t.x, t.y, 32 * A, atk * 1.7, w.id); chain(g, t, 1, atk * 1.0, w.id); }
      }
    },
    f_blade(g, w) {
      const h = g.h, A = areaK(g), atk = h.atk * wk(g, w);
      w.t += STEP;
      if (w.t >= 0.9 * cdK(g)) {
        w.t = 0; w.ang += 0.4; const n = 4 + amt(g);
        for (let i = 0; i < n; i++) { const a = w.ang + (i * TAU) / n; shot(g, { k: 'bsaw', x: h.x, y: h.y, dx: Math.cos(a), dy: Math.sin(a), v: 540, dec: 900, vx: 0, vy: 0, r: 20 * A, dmg: atk * 1.9, pierce: 99, life: 2.0, w: w.id, hit: new Set() }); }
        ev(g, 'shot', 10);
      }
    },
    f_leopard(g, w) {
      const h = g.h, A = areaK(g), atk = h.atk * wk(g, w);
      pets(g, w, { max: 3 + amt(g), k: 2.1, life: 9 * durK(g), every: 0.8, spd: 290, frz: 1.2 });
      w.t2 = (w.t2 || 0) + STEP;
      if (w.t2 >= 4 * cdK(g)) { w.t2 = 0; g.pw.push({ x: h.x, y: h.y, r: 0, v: (150 * A) / 0.35, max: 150 * A, dmg: atk * 1.2, frz: 1.5, hit: new Set(), w: w.id }); ev(g, 'nova', h.x, h.y, 150 * A, 0); }
    },
    f_dragon(g, w) {
      const h = g.h, A = areaK(g), atk = h.atk * wk(g, w), t = nearest(g, h.x, h.y, 210 * A);
      w.on = !!t; if (!t) return;
      const a = Math.atan2(t.y - h.y, t.x - h.x), R = 185 * A;
      w.ang = a; w.r = R; w.t += STEP; w.t2 = (w.t2 || 0) + STEP;
      if (w.t >= 0.1) { w.t = 0; near(g, h.x, h.y, R, e => { const dx = e.x - h.x, dy = e.y - h.y; if (hyp(dx, dy) > R + e.r) return; if (angd(Math.atan2(dy, dx), a) < 0.55) hit(g, e, atk * 0.55, 16, dx, dy, w.id); }); }
      if (w.t2 >= 0.45) { w.t2 = 0; g.zn.push({ x: h.x + Math.cos(a) * R * 0.75, y: h.y + Math.sin(a) * R * 0.75, r: 34 * A, t: 0, delay: 0, dmg: atk * 0.3, kind: 'fire', life: 1.6 * durK(g), foe: false, tick: 0, w: w.id }); }
      if (Math.floor(g.t * 10) !== Math.floor((g.t - STEP) * 10)) ev(g, 'shot', 16);
    },
    f_dance(g, w) {
      const h = g.h, A = areaK(g), atk = h.atk * wk(g, w), R = 125 * A;
      w.ang += STEP * 9; w.r = R; w.t += STEP; w.t2 = (w.t2 || 0) + STEP;
      if (w.t >= 0.25) { w.t = 0; area(g, h.x, h.y, R, e => hit(g, e, atk * 1.25, 50, e.x - h.x, e.y - h.y, w.id)); ev(g, 'shot', 2); }
      if (w.t2 >= 0.9 * cdK(g)) { w.t2 = 0; w.a2 = (w.a2 || 0) + 0.4; for (let i = 0; i < 4; i++) { const a = w.a2 + (i * Math.PI) / 2; shot(g, { k: 'wave', x: h.x, y: h.y, vx: Math.cos(a) * 380, vy: Math.sin(a) * 380, dmg: atk * 1.4, pierce: 99, life: 0.8, r: 16, kb: 30, w: w.id, hit: new Set() }); } }
    },
    h_dragon(g, w) {
      const h = g.h, L = w.lv, A = areaK(g), atk = h.atk * wk(g, w), n = L >= 5 ? 2 : 1, k = [0.55, 0.6, 0.72, 0.86, 0.86][L - 1], R = (L >= 3 ? 230 : 200) * A;
      if (!w.dr) w.dr = [];
      w.t += STEP; w.t2 = (w.t2 || 0) + STEP;
      for (let i = 0; i < n; i++) {
        const d = w.dr[i] || (w.dr[i] = { x: h.x, y: h.y, a: 0, on: false, face: 1 });
        const tx = h.x + (i ? 1 : -1) * 36, ty = h.y - 40 + Math.sin(g.t * 3 + i) * 6;
        d.x += (tx - d.x) * Math.min(1, STEP * 5); d.y += (ty - d.y) * Math.min(1, STEP * 5);
        const t = nearest(g, d.x, d.y, R); d.on = !!t;
        if (!t) continue;
        d.a = Math.atan2(t.y - d.y, t.x - d.x); d.face = Math.cos(d.a) >= 0 ? 1 : -1; d.r = R;
        if (w.t >= 0.12) near(g, d.x, d.y, R, e => { const dx = e.x - d.x, dy = e.y - d.y; if (hyp(dx, dy) > R + e.r) return; if (angd(Math.atan2(dy, dx), d.a) < 0.42) hit(g, e, atk * k, 14, dx, dy, w.id); });
      }
      if (w.t >= 0.12) w.t = 0;
      if (L >= 2 && w.t2 >= 3 * cdK(g)) { w.t2 = 0; for (const t of onScreen(g, 5)) { const d = w.dr[0], a = Math.atan2(t.y - d.y, t.x - d.x); shot(g, { k: 'fireball', x: d.x, y: d.y, vx: Math.cos(a) * 320, vy: Math.sin(a) * 320, homeT: t, turn: 4, spd: 360, dmg: atk * 2, boom: 40 * A, life: 1.6, r: 7, w: w.id }); } }
    },
  };

  /* ═════════ 히든 무기 (맵 오른쪽 아래 구석) ═════════ */
  function grantHidden(g) {
    g.hidGot = true;
    const id = HID[g.ch].id;
    if (!has(g, id)) addWeapon(g, id, 1);
    ev(g, 'hidden', g.ch);
  }

  /* ═════════ 한 걸음 ═════════ */
  /** 적끼리 서로 밀기 (겹치지 않게 · 가볍게) — 따로 떼어 둔 작은 함수라 빨라요 */
  function separate(g) {
    const GR = g.grid;                                               // 격자를 직접 돌아요 (함수를 만들지 않고 · 먼 짝은 제곱근 없이 건너뛰어요)
    for (const e of g.en) {
      if (e.dead || e.boss || e.under) continue;
      const er = e.r, x0 = Math.floor((e.x - er - 24) / CELL), x1 = Math.floor((e.x + er + 24) / CELL), y0 = Math.floor((e.y - er - 24) / CELL), y1 = Math.floor((e.y + er + 24) / CELL);
      for (let cx = x0; cx <= x1; cx++) for (let cy = y0; cy <= y1; cy++) {
        const a = GR.get(ckey(cx, cy)); if (!a) continue;
        for (let i = 0; i < a.length; i++) {
          const o = a[i]; if (o === e || o.dead || o.boss) continue;
          const dx = e.x - o.x, dy = e.y - o.y, m = (er + o.r) * 0.82, d2 = dx * dx + dy * dy;
          if (d2 > 0 && d2 < m * m) { const d = Math.sqrt(d2), p = ((m - d) * 0.25) / d; e.x += dx * p; e.y += dy * p; o.x -= dx * p; o.y -= dy * p; }
        }
      }
    }
  }
  function step(g, inp) {
    g.ev.length = 0; g.dmgEv = 0;
    if (g.phase === 'pick' || g.phase === 'dead' || g.phase === 'won' || g.phase === 'chest') return;
    g.t += STEP;
    const h = g.h;
    if (g.phase === 'clear') { g.clearT += STEP; collect(g, true); if (g.clearT > 2.2) { g.phase = 'won'; ev(g, 'won'); } return; }
    if (g.phase === 'play') { spawner(g); if (g.t >= g.dur && !g.boss) startBoss(g); }
    else if (g.phase === 'boss') spawner(g);
    if (g.t >= g.nextMag && !g.boss) { g.nextMag += 70; const a = g.R() * TAU; drop(g, 'magnet', h.x + Math.cos(a) * 140, h.y + Math.sin(a) * 140); }
    if (g.combo) { g.comboT -= STEP; if (g.comboT <= 0) { g.combo = 0; g.comboI = 0; } }
    // 주인공
    let mx = inp ? inp.mx || 0 : 0, my = inp ? inp.my || 0 : 0;
    const ml = hyp(mx, my); if (ml > 1) { mx /= ml; my /= ml; }
    const spd = h.spd * (1 + 0.08 * plv(g, 'sneaker')) * (h.slowT > 0 ? 0.6 : 1) * (h.star > 0 ? 1.25 : 1);
    h.x = inB(h.x + mx * spd * STEP, h.r); h.y = inB(h.y + my * spd * STEP, h.r); h.mx = mx; h.my = my;
    if (ml > 0.15) { const l = hyp(mx, my) || 1; h.dx = mx / l; h.dy = my / l; }
    if (Math.abs(mx) > 0.1) h.face = mx > 0 ? 1 : -1;
    h.hurtT = Math.max(0, h.hurtT - STEP); h.inv = Math.max(0, h.inv - STEP); h.star = Math.max(0, h.star - STEP); h.slowT = Math.max(0, h.slowT - STEP);
    const hl = plv(g, 'heart'); if (hl && h.hp > 0) h.hp = Math.min(h.maxHp, h.hp + h.maxHp * 0.0015 * hl * h.heal * STEP);
    if (!g.hidGot && hyp(h.x - ALTAR.x, h.y - ALTAR.y) < ALTAR.r + h.r) grantHidden(g);
    // 무기
    buildGrid(g);
    g.auraRed = false;
    for (const w of g.w) {
      if (KEEP[w.id]) { KEEP[w.id](g, w); continue; }
      w.cd -= STEP;
      if (w.cd <= 0 && FIRE[w.id]) FIRE[w.id](g, w, ctx(g, w));
    }
    if (h.star > 0) area(g, h.x, h.y, h.r + 8, e => { if ((e.stHit || 0) <= g.t) { e.stHit = g.t + 0.25; hit(g, e, h.atk * 3, 120, e.x - h.x, e.y - h.y, 'star'); } });
    // 차례로 터지는 폭발 (새 폭탄 · 융단 폭격)
    if (g.bq.length) { for (const q of g.bq) { q.t -= STEP; if (q.t <= 0) boom(g, q.x, q.y, q.r, q.dmg, false, q.w); } g.bq = g.bq.filter(q => q.t > 0); }
    // 내 탄
    for (const s of g.sh) {
      s.life -= STEP;
      if (s.k === 'nade' || s.k === 'flask') {
        s.ft += STEP; const f = Math.min(1, s.ft / s.fly);
        s.x = s.sx + (s.tx - s.sx) * f; s.y = s.sy + (s.ty - s.sy) * f; s.z = Math.sin(f * Math.PI) * 50;
        if (f >= 1) {
          s.life = 0;
          if (s.k === 'nade') { boom(g, s.x, s.y, s.boom, s.dmg, false, s.w); if (s.cluster) for (let i = 0; i < 4; i++) { const a = (i / 4) * TAU + 0.4; boom(g, s.x + Math.cos(a) * 46, s.y + Math.sin(a) * 46, 40, s.dmg * 0.7, false, s.w); } }
          else { g.zn.push({ x: s.x, y: s.y, r: s.pool.r, t: 0, delay: 0, dmg: s.pool.dmg, kind: 'fire', life: s.pool.life, foe: false, tick: 0, w: s.w }); ev(g, 'boom', s.x, s.y, 20, 2); }
        }
        continue;
      }
      if (s.homeT !== undefined) {
        let t = s.homeT; if (!t || t.dead || t.under) t = s.homeT = nearest(g, s.x, s.y, 400);
        if (t) { const a = Math.atan2(t.y - s.y, t.x - s.x), c = Math.atan2(s.vy, s.vx), tr = (s.turn || 7) * STEP; const da = clamp(((a - c + Math.PI * 3) % TAU) - Math.PI, -tr, tr); const v = Math.min(s.spd, hyp(s.vx, s.vy) + 600 * STEP); s.vx = Math.cos(c + da) * v; s.vy = Math.sin(c + da) * v; }
      }
      if (s.k === 'axe') { s.vy += s.grav * STEP; s.rot = (s.rot || 0) + STEP * 12 * (s.vx >= 0 ? 1 : -1); }
      else if (s.k === 'scythe') { const c = Math.cos(s.curl * STEP), sn = Math.sin(s.curl * STEP), vx = s.vx * c - s.vy * sn; s.vy = s.vx * sn + s.vy * c; s.vx = vx; s.rot = (s.rot || 0) + STEP * 14; }
      else if (s.k === 'cross' || s.k === 'bsaw') { s.v -= s.dec * STEP; s.vx = s.dx * s.v; s.vy = s.dy * s.v; if (!s.back && s.v < 0) { s.back = true; s.hit = new Set(); } s.rot = (s.rot || 0) + STEP * 16; }
      s.x += s.vx * STEP; s.y += s.vy * STEP;
      if (s.life <= 0) { if (s.k === 'rocket' || s.k === 'fireball') boom(g, s.x, s.y, s.boom, s.dmg, false, s.w); continue; }
      near(g, s.x, s.y, s.r, e => {
        if (s.life <= 0) return true;
        if (hyp(e.x - s.x, e.y - s.y) >= e.r + s.r) return;
        if (s.hit && s.hit.has(e.id)) return;
        if (s.k === 'rocket' || s.k === 'fireball') { boom(g, s.x, s.y, s.boom, s.dmg, false, s.w); s.life = 0; return true; }
        hit(g, e, s.dmg, s.kb, s.vx, s.vy, s.w, s.cb || 0);
        if (s.boom) boom(g, s.x, s.y, s.boom, s.dmg * 0.5, false, s.w);
        if (s.pierce > 0) { s.pierce--; (s.hit || (s.hit = new Set())).add(e.id); if (s.pierce < 50) s.dmg *= 0.85; return; }
        s.life = 0; return true;
      });
    }
    g.sh = g.sh.filter(s => s.life > 0);
    // 얼음 고리 (퍼지면서 한 번씩)
    if (g.pw.length) {
      for (const p of g.pw) {
        p.r += p.v * STEP;
        near(g, p.x, p.y, p.r + 20, e => { if (p.hit.has(e.id)) return; const d = hyp(e.x - p.x, e.y - p.y); if (d < p.r + e.r && d > p.r - 30 - e.r) { p.hit.add(e.id); hit(g, e, p.dmg, 40, e.x - p.x, e.y - p.y, p.w); if (!e.dead) e.frz = Math.max(e.frz, e.boss ? p.frz * 0.5 : p.frz); } });
      }
      g.pw = g.pw.filter(p => p.r < p.max);
    }
    // 블랙홀
    if (g.holes.length) {
      for (const o of g.holes) {
        o.t += STEP; o.tick -= STEP;
        const tk = o.tick <= 0;
        near(g, o.x, o.y, o.r, e => {
          const dx = o.x - e.x, dy = o.y - e.y, d = hyp(dx, dy) || 1; if (d > o.r + e.r) return;
          if (!e.boss && d > 4) { const v = (150 * (1 - d / o.r) + 50) * STEP; e.x += (dx / d) * Math.min(d, v); e.y += (dy / d) * Math.min(d, v); }
          if (tk) hit(g, e, o.dmg, 0, 0, 0, o.w);
        });
        if (tk) o.tick = 0.2;
        if (Math.floor(g.t * 60) % 4 === 0) for (const m of g.gm) if (!m.pull && Math.abs(m.x - o.x) < o.r && Math.abs(m.y - o.y) < o.r) m.pull = true;
        if (o.t >= o.life) { boom(g, o.x, o.y, o.r * 1.05, o.boomK, false, o.w); ev(g, 'holeboom', o.x, o.y, o.r); }
      }
      g.holes = g.holes.filter(o => o.t < o.life);
    }
    // 궤도 레이저 (화면을 가로질러 쓸어요)
    if (g.olz.length) {
      const hh = g.view.h / 2 + 60;
      for (const L of g.olz) {
        if (L.delay > 0) { L.delay -= STEP; continue; }
        L.t += STEP; L.x += L.v * STEP; L.tick -= STEP;
        if (L.tick <= 0) { L.tick = 0.1; for (const e of g.en) if (!e.dead && !e.under && Math.abs(e.x - L.x) < L.hw + e.r && Math.abs(e.y - h.y) < hh) hit(g, e, L.dmg, 10, 0, 0, L.w); }
      }
      g.olz = g.olz.filter(L => L.t < L.life);
    }
    // 적
    const R = g.R, DM = g.dmgMul;
    for (const e of g.en) {
      if (e.dead) continue;
      e.flash = Math.max(0, e.flash - STEP); e.hitCd = Math.max(0, e.hitCd - STEP);
      if (e.frz > 0) e.frz -= STEP; if (e.slow > 0) e.slow -= STEP;
      if (e.boss) bossThink(g, e);
      else if (!(e.frz > 0)) {
        const dx = h.x - e.x, dy = h.y - e.y, d = hyp(dx, dy) || 1;
        let sp = e.spd * (e.slow > 0 ? 0.8 : 1), mvx = dx / d, mvy = dy / d;
        if (e.k === 'spitter' || e.k === 'skel' || e.k === 'minieye') {
          const near0 = e.k === 'minieye' ? 150 : 190, far0 = e.k === 'minieye' ? 190 : 235;
          e.cd -= STEP;
          if (d < near0) sp = -e.spd * 0.6; else if (d < far0) sp = 0;
          if (e.cd <= 0 && d < 340) {
            if (e.k === 'spitter') { e.cd = 2.6 + R(); shootE(g, e.x, e.y, mvx * 112, mvy * 112, 8 * DM * (e.elite ? 1.5 : 1), e.elite ? 9 : 6, 'g'); if (e.elite) for (const s of [-0.25, 0.25]) { const a = Math.atan2(dy, dx) + s; shootE(g, e.x, e.y, Math.cos(a) * 112, Math.sin(a) * 112, 8 * DM * 1.5, 7, 'g'); } }
            else if (e.k === 'skel') { e.cd = 2.3 + R() * 0.8; for (const s of e.elite ? [-0.18, 0, 0.18] : [0]) { const a = Math.atan2(dy, dx) + s; shootE(g, e.x, e.y, Math.cos(a) * 180, Math.sin(a) * 180, 7 * DM * (e.elite ? 1.5 : 1), 5, 'a'); } }
            else { e.cd = 2.2 + R(); shootE(g, e.x, e.y, mvx * 95, mvy * 95, 7 * DM, 6, 'e'); }
          }
        } else if (e.k === 'turret') {
          sp = 0; e.cd -= STEP; e.life -= STEP;
          if (e.cd <= 0) { e.cd = 1.6; shootE(g, e.x, e.y, mvx * 150, mvy * 150, 8 * DM, 6, 'o'); }
          if (e.life <= 0) { e.dead = true; ev(g, 'poof', e.x, e.y, e.r); continue; }
        } else if (e.k === 'goldy') {
          e.life -= STEP;
          if (e.life <= 0) { e.dead = true; ev(g, 'poof', e.x, e.y, e.r); ev(g, 'goldaway'); continue; }
          const wob = Math.sin(e.t * 2.3) * 0.7; e.t += STEP;
          mvx = -dx / d + (-dy / d) * wob; mvy = -dy / d + (dx / d) * wob; const l = hyp(mvx, mvy) || 1; mvx /= l; mvy /= l;
          sp = e.spd * (d < 320 ? 1 : 0.55);
          if (Math.abs(e.x) > B - 60 || Math.abs(e.y) > B - 60) { mvx = -Math.sign(e.x) * 0.7 + mvx * 0.3; mvy = -Math.sign(e.y) * 0.7 + mvy * 0.3; }
        } else if (e.k === 'bat') { e.t += STEP; const wob = Math.sin(e.t * 6 + e.id) * 0.8; mvx += (-dy / d) * wob; mvy += (dx / d) * wob; const l = hyp(mvx, mvy) || 1; mvx /= l; mvy /= l; }
        if (e.k === 'bomber' && d < 36 + h.r && !e.fuse) e.fuse = 0.7;
        if (e.fuse) { e.fuse -= STEP; sp *= 0.25; if (e.fuse <= 0) { e.boomed = true; e.dead = true; g.kills++; boom(g, e.x, e.y, 58 * (e.elite ? 1.4 : 1), e.dmg, true); ev(g, 'kill', e.x, e.y, e.r, 0); gem(g, e.x, e.y, 1, e.xp); continue; } }
        if (e.rush) { e.x += e.rush[0] * sp * STEP; e.y += e.rush[1] * sp * STEP; e.t += STEP; if (e.t > 9) e.rush = null; }
        else { e.x += mvx * sp * STEP; e.y += mvy * sp * STEP; }
        e.face = dx >= 0 ? 1 : -1;
        // 너무 멀어진 적은 화면 근처로 다시 (따라오지 못하고 길게 늘어지지 않게)
        if (d > Math.max(g.view.w, g.view.h) * 1.4 && !e.elite && e.k !== 'goldy' && e.k !== 'turret') { const [x, y] = edgePoint(g); e.x = x; e.y = y; e.rush = null; }
      }
      // 넉백
      if (e.vx || e.vy) { e.x += e.vx * STEP; e.y += e.vy * STEP; e.vx *= 0.86; e.vy *= 0.86; if (Math.abs(e.vx) + Math.abs(e.vy) < 2) e.vx = e.vy = 0; }
      if (!e.boss) { e.x = inB(e.x, e.r); e.y = inB(e.y, e.r); }
      // 닿으면 피해
      if (e.under || e.k === 'goldy') continue;
      const cd = hyp(h.x - e.x, h.y - e.y);
      if (cd < e.r + h.r - 2 && e.hitCd <= 0 && !(e.k === 'bomber' && !e.elite) && !(e.frz > 0)) {
        e.hitCd = 0.6; hurtHero(g, e.dmg);
        if (e.boss && e.k === 'bat' && e.st === 'dash') e.hp = Math.min(e.maxHp, e.hp + e.maxHp * 0.015);   // 흡혈
      }
    }
    // 서로 밀기 (겹치지 않게 · 가볍게)
    separate(g);
    if (g.en.some(e => e.dead)) g.en = g.en.filter(e => !e.dead);
    // 적 탄
    for (const b of g.eb) {
      b.life -= STEP;
      if (b.home) { const a = Math.atan2(h.y - b.y, h.x - b.x), c = Math.atan2(b.vy, b.vx), v = hyp(b.vx, b.vy); const da = clamp(((a - c + Math.PI * 3) % TAU) - Math.PI, -b.home * STEP, b.home * STEP); b.vx = Math.cos(c + da) * v; b.vy = Math.sin(c + da) * v; }
      b.x += b.vx * STEP; b.y += b.vy * STEP;
      if (b.split && b.life <= 0) { for (let i = 0; i < b.split; i++) { const a = (i / b.split) * TAU; shootE(g, b.x, b.y, Math.cos(a) * 120, Math.sin(a) * 120, b.dmg * 0.6, 6, 'f'); } ev(g, 'boom', b.x, b.y, 30, 1); }
      if (hyp(b.x - h.x, b.y - h.y) < b.r + h.r - 3) { hurtHero(g, b.dmg); if (b.k === 'i') h.slowT = 1.4; b.life = 0; }
      if (Math.abs(b.x - h.x) > 900 || Math.abs(b.y - h.y) > 900) b.life = 0;
    }
    g.eb = g.eb.filter(b => b.life > 0);
    // 바닥 (불바다 · 독 · 지뢰 · 불기둥 · 얼음 · 운석)
    for (const z of g.zn) {
      z.t += STEP;
      if (z.t < 0) continue;
      if (z.foe) {
        if (z.kind === 'poison') { z.tick = (z.tick || 0) - STEP; if (z.tick <= 0 && hyp(h.x - z.x, h.y - z.y) < z.r + h.r - 4) { z.tick = 0.5; hurtHero(g, z.dmg); } }
        else if (!z.hit) { z.hit = true; if (z.kind === 'frostz' && hyp(h.x - z.x, h.y - z.y) < z.r + h.r) h.slowT = 2.2; boom(g, z.x, z.y, z.r, z.dmg, true); }
      } else if (z.once) { if (!z.hit) { z.hit = true; boom(g, z.x, z.y, z.r, z.dmg, false, z.w); ev(g, 'meteor', z.x, z.y, z.r); } }
      else {
        z.tick -= STEP;
        if (z.tick <= 0) { z.tick = 0.25; near(g, z.x, z.y, z.r, e => { if (hyp(e.x - z.x, e.y - z.y) < z.r + e.r * 0.5) hit(g, e, z.dmg, 0, 0, 0, z.w); }); }
      }
    }
    g.zn = g.zn.filter(z => (z.foe ? (z.kind !== 'poison' ? z.t < 0.35 : z.t < z.life) : z.t < z.life));
    // 보스 레이저 (빙글빙글) · 퍼지는 충격파
    if (g.lz.length) {
      for (const L of g.lz) {
        L.t += STEP; if (L.src && !L.src.dead) { L.x = L.src.x; L.y = L.src.y; }
        if (L.t < L.warn) continue;
        L.a += L.va * STEP; L.tick -= STEP;
        if (L.tick <= 0) {
          const ux = Math.cos(L.a), uy = Math.sin(L.a), rx = h.x - L.x, ry = h.y - L.y, al = rx * ux + ry * uy;
          if (al > 0 && al < L.len && Math.abs(rx * uy - ry * ux) < L.w / 2 + h.r - 2) { L.tick = 0.3; hurtHero(g, L.dmg); }
        }
      }
      g.lz = g.lz.filter(L => L.t < L.warn + L.life && !(L.src && L.src.dead));
    }
    if (g.wv.length) {
      for (const w of g.wv) { w.r += w.v * STEP; if (w.r > 0 && !w.hit) { const dd = hyp(h.x - w.x, h.y - w.y); if (Math.abs(dd - w.r) < w.w / 2 + h.r - 2) { w.hit = true; hurtHero(g, w.dmg); } } }
      g.wv = g.wv.filter(w => w.r < w.max);
    }
    collect(g, false);
  }
  /** 보석 · 아이템 줍기 */
  function collect(g, all) {
    const h = g.h, mag = h.magnet * (1 + 0.3 * plv(g, 'magnet'));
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
        else if (it.k === 'bomb') { ev(g, 'bigboom', h.x, h.y); for (const e of g.en) if (!e.dead && !e.under && inView(g, e.x, e.y, 20)) hit(g, e, e.boss ? h.atk * 6 : e.elite ? e.maxHp * 0.4 : 1e9, 0, 0, 0, 'bomb'); }
        else if (it.k === 'clock') { ev(g, 'freeze', h.x, h.y); for (const e of g.en) if (!e.dead && inView(g, e.x, e.y, 60)) e.frz = Math.max(e.frz, e.boss ? 2 : 4); }
        else if (it.k === 'star') { h.star = 6; ev(g, 'star', h.x, h.y); }
        else if (it.k === 'chest' || it.k === 'gchest') { if (g.phase === 'play' || g.phase === 'boss') openChest(g, it.k === 'gchest'); else { it.got = false; continue; } ev(g, 'pick', 1); }
      }
    }
    if (g.it.some(i => i.got)) g.it = g.it.filter(i => !i.got);
    if (g.pending > 0 && (g.phase === 'play' || g.phase === 'boss')) openPick(g);
  }
  function addXp(g, v) {
    const h = g.h;
    h.xp += v * h.xpMul * (1 + 0.08 * plv(g, 'crown'));
    while (h.xp >= h.next) { h.xp -= h.next; h.lv++; h.next = xpNext(h.lv); g.pending++; ev(g, 'lvl', h.lv); }
  }

  /* ═════════ 레벨업 고르기 ═════════ */
  const partnerOf = id => { for (const f of FUSE) { if (f.a === id) return f.b; if (f.b === id) return f.a; } return null; };
  const fuseOf = id => FUSE.find(f => f.a === id || f.b === id) || null;
  function options(g) {
    const o = [];
    for (const f of FUSE) { const a = has(g, f.a), b = has(g, f.b); if (a && b && a.lv >= LVMAX && b.lv >= LVMAX) o.push({ t: 'fuse', id: f.id, wt: 200 }); }
    for (const w of g.w) {
      if (w.fused) continue;
      if (w.hid) { if (w.lv < LVMAX) o.push({ t: 'w', id: w.id, wt: 4 }); continue; }
      const pr = W[w.id].pair;
      if (!w.evo && w.lv >= LVMAX && pr && hasP(g, pr)) o.push({ t: 'evo', id: w.id, wt: 100 });
      else if (w.lv < LVMAX) { const pt = partnerOf(w.id), pw = pt && has(g, pt); o.push({ t: 'w', id: w.id, wt: (w === g.w[0] ? 3.4 : 3) + (pw ? 0.8 : 0) }); }
    }
    if (slotsW(g) < MAXW) for (const id of g.pool.w) if (!has(g, id) && !g.gone.has(id) && !g.ban.has(id)) { const pt = partnerOf(id); o.push({ t: 'wn', id, wt: 2.2 + (pt && has(g, pt) ? 1.2 : 0) }); }
    for (const p of g.p) if (p.lv < pMax(p.id)) o.push({ t: 'p', id: p.id, wt: 2.4 });
    if (g.p.length < MAXP) for (const id of g.pool.p) if (!hasP(g, id) && !g.ban.has(id)) o.push({ t: 'pn', id, wt: (PAIR_OF[id] || []).some(w => has(g, w)) ? 2.6 : id === 'ammo' ? 2 : 1.3 });
    // 한계 돌파: 다 키운 무기 피해 +10% (고를 카드가 모자랄 때)
    if (o.length < 3) for (const w of g.w) if ((w.evo || w.fused || w.lv >= LVMAX) && w.lb < LBMAX && !o.some(x => x.id === w.id)) o.push({ t: 'lb', id: w.id, wt: 1 });
    return o;
  }
  /** avoid: 지금 카드 (다시 뽑기 — 되도록 다른 카드) */
  function openPick(g, avoid) {
    const o = options(g), out = [];
    out.push(...o.filter(x => x.t === 'fuse').slice(0, 2));
    out.push(...o.filter(x => x.t === 'evo').slice(0, 2 - Math.min(2, out.length)));
    let rest = o.filter(x => x.t !== 'fuse' && x.t !== 'evo');
    if (avoid) { const r2 = rest.filter(x => !avoid.some(a => a.t === x.t && a.id === x.id)); if (r2.length >= 3 - out.length) rest = r2; }
    while (out.length < 3 && rest.length) out.push(rest.splice(rest.indexOf(pickW(g, rest)), 1)[0]);
    if (!out.length) out.push({ t: 'gold' }, { t: 'heal' });
    g.choices = out; g.phase = 'pick';
  }
  function fuse(g, id) {
    const f = FUSE_BY[id], a = has(g, f.a), b = has(g, f.b); if (!a || !b) return null;
    const at = Math.min(g.w.indexOf(a), g.w.indexOf(b));
    g.w = g.w.filter(w => w !== a && w !== b);
    g.gone.add(f.a); g.gone.add(f.b);
    const nw = addWeapon(g, id, LVMAX, at);
    nw.star = (a.evo ? 1 : 0) + (b.evo ? 1 : 0); nw.lb = Math.max(a.lb, b.lb);
    ev(g, 'fuse', id);
    return nw;
  }
  function applyChoice(g, c) {
    const h = g.h;
    if (c.t === 'fuse') fuse(g, c.id);
    else if (c.t === 'evo') { const w = has(g, c.id); w.evo = true; g.got.add('e:' + c.id); ev(g, 'evo', c.id); }
    else if (c.t === 'w') has(g, c.id).lv++;
    else if (c.t === 'wn') addWeapon(g, c.id);
    else if (c.t === 'lb') { const w = has(g, c.id); if (w) w.lb++; }
    else if (c.t === 'p' || c.t === 'pn') {
      let p = hasP(g, c.id); if (!p) { p = { id: c.id, lv: 0 }; g.p.push(p); g.got.add('p:' + c.id); }
      p.lv++;
      if (c.id === 'fitness') { const old = h.maxHp; h.maxHp = h.base.hp * (1 + 0.1 * p.lv); h.hp += h.maxHp - old; }
      if (c.id === 'clover') h.crit += 0.04;
    } else if (c.t === 'gold') g.coins += 3;
    else if (c.t === 'heal') h.hp = Math.min(h.maxHp, h.hp + h.maxHp * 0.3);
  }
  const afterPick = g => { g.pending = Math.max(0, g.pending - 1); g.choices = null; g.phase = g.boss ? 'boss' : 'play'; if (g.pending > 0) openPick(g); };
  /** 고르기: i번째 카드 */
  function choose(g, i) {
    if (g.phase !== 'pick' || !g.choices) return false;
    applyChoice(g, g.choices[clamp(i | 0, 0, g.choices.length - 1)]);
    afterPick(g);
    return true;
  }
  /** 다시 뽑기 · 건너뛰기(체력 8%) · 봉인(새 무기 · 새 보조 장비 카드만 — 이번 판에 다시 안 나와요) */
  function reroll(g) { if (g.phase !== 'pick' || g.rer <= 0) return false; g.rer--; openPick(g, g.choices); return true; }
  function skip(g) { if (g.phase !== 'pick' || g.skp <= 0) return false; g.skp--; g.h.hp = Math.min(g.h.maxHp, g.h.hp + g.h.maxHp * 0.08); afterPick(g); return true; }
  function banish(g, i) {
    const c = g.phase === 'pick' && g.choices && g.choices[i];
    if (!c || (c.t !== 'wn' && c.t !== 'pn') || g.bnh <= 0) return false;
    g.bnh--; g.ban.add(c.id);
    const o = options(g).filter(x => x.t !== 'fuse' && x.t !== 'evo' && !g.choices.some(a => a.t === x.t && a.id === x.id));
    const nc = pickW(g, o);
    if (nc) g.choices[i] = nc; else g.choices.splice(i, 1);
    if (!g.choices.length) g.choices.push({ t: 'gold' }, { t: 'heal' });
    return true;
  }
  /** 카드 설명 */
  function describe(g, c) {
    if (c.t === 'fuse') { const f = FUSE_BY[c.id]; return { n: f.n, d: f.d, lv: 0, fuse: true, a: f.a, b: f.b, star: (has(g, f.a) && has(g, f.a).evo ? 1 : 0) + (has(g, f.b) && has(g, f.b).evo ? 1 : 0) }; }
    if (c.t === 'evo') return { n: W[c.id].evo, d: W[c.id].ed, lv: 0, evo: true };
    if (c.t === 'lb') { const w = has(g, c.id); return { n: nameOf(c.id) + (w && w.evo ? ' (진화)' : ''), d: `한계 돌파 · 피해 +10% (${(w ? w.lb : 0) + 1}/${LBMAX})`, lv: 0, lb: true }; }
    if (c.t === 'w' || c.t === 'wn') {
      const w = has(g, c.id), lv = w ? w.lv + 1 : 1;
      if (HID_BY[c.id]) { const H = HID[HID_BY[c.id]]; return { n: H.n, d: H.d[lv - 1], lv, isNew: !w, hid: true }; }
      const D = W[c.id], pt = partnerOf(c.id);
      let d = D.d[lv - 1];
      if (lv === LVMAX) d += D.pair ? ` · 진화: ${P[D.pair].n}` : '';
      if (lv === LVMAX && pt) d += ` · 합체: ${W[pt].n}`;
      return { n: D.n, d, lv, isNew: !w };
    }
    if (c.t === 'p' || c.t === 'pn') {
      const p = hasP(g, c.id), lv = p ? p.lv + 1 : 1, pw = PAIR_OF[c.id] || [];
      const ws = pw.filter(id => !MAIN.includes(id)).map(id => W[id].n);
      return { n: P[c.id].n, d: P[c.id].d + (c.id === 'ammo' ? ' · 주무기 진화 재료' : ws.length ? ` · ${ws.join(' · ')} 진화 재료` : ''), lv, isNew: !p, max: pMax(c.id) };
    }
    if (c.t === 'gold') return { n: '골드 주머니', d: '동전 3개', lv: 0 };
    return { n: '응급 키트', d: '체력 30% 회복', lv: 0 };
  }
  /** 부활: 체력 반 · 둘레 적 정리 · 잠깐 무적 */
  function revive(g) {
    if (g.phase !== 'dead') return false;
    const h = g.h; h.dead = false; h.hp = h.maxHp * 0.5; h.inv = 2.5; g.revived++;
    for (const e of g.en) if (!e.dead && !e.boss && hyp(e.x - h.x, e.y - h.y) < 220) { e.dead = true; ev(g, 'poof', e.x, e.y, e.r); }
    g.eb = []; g.wv = [];
    g.phase = g.boss ? 'boss' : 'play';
    ev(g, 'heal', h.x, h.y, h.hp);
    return true;
  }
  /** 서버에 보낼 결과 (got: 이번 판에 얻은 도감 칸 · hid: 히든 무기를 찾은 챕터) */
  const result = (g, quit) => ({ t: Math.round(Math.min(g.t, g.dur + 900) * 10) / 10, k: g.kills, c: g.coins, clr: g.phase === 'won' || g.phase === 'clear', lv: g.h.lv, quit: !!quit,
    d: g.diff, got: [...g.got], hid: g.hidGot ? g.ch : 0 });

  return { TUNE, STEP, B, ALTAR, STAGES, BOSS_N, EN, W, P, FUSE, FUSE_BY, HID, HID_BY, PAIR_OF, MAIN, SKILL, MAXW, MAXP, LVMAX, LBMAX, HP_MUL, DMG_MUL, BOSS_HP, xpNext, tierOf, nameOf, partnerOf, fuseOf, pMax,
    create, step, choose, reroll, skip, banish, closeChest, describe, revive, result, options, slotsW, rng };
});
