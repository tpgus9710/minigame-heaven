/* =====================================================================
 *  🎨 생존 특공대 그림 (v15.0) — 괴물 5종 · 보스 5종 · 탄 · 바닥 10가지 · 스킬 아이콘
 *  모두 캔버스 도형 (js/rpg-art.js 도구) · 오른쪽을 보는 그림을 그리고 왼쪽은 뒤집어서 써요
 * ===================================================================== */
const SurvArt = (() => {
  const A = RpgArt, { spr, circ, ell, rr, poly, blob, fs, lg, rg, shine, eyes, tint, flipX, INK } = A;
  const TAU = Math.PI * 2;
  /* ═════════ 괴물 (f: 걸음 0 · 1) ═════════ */
  const MON = {
    zombie(c, f, pal) {
      const sw = f ? 1.6 : -1.6;
      rr(c, -5 + sw * 0.4, 4, 4, 7, 2); fs(c, '#3b4660'); rr(c, 1 - sw * 0.4, 4, 4, 7, 2); fs(c, '#3b4660');
      rr(c, -7, -5, 14, 12, 4); fs(c, lg(c, 0, -5, 0, 7, pal.shirt, pal.shirtD));
      poly(c, [-7, 3, -4, 7, -1, 4, 2, 7, 5, 4, 7, 7, 7, 3]); c.fillStyle = pal.shirtD; c.fill();
      rr(c, 3, -3 + sw * 0.3, 10, 3.6, 1.8); fs(c, pal.skin, 1.2); rr(c, 3, 1 - sw * 0.3, 9, 3.4, 1.7); fs(c, pal.skin, 1.2);
      circ(c, 0.5, -11, 7.6); fs(c, lg(c, 0, -18, 0, -4, pal.skin, pal.skinD), 1.4);
      ell(c, 3, -12, 2, 2.4); c.fillStyle = '#1b1b2a'; c.fill(); ell(c, -1.6, -12, 1.8, 2.2); c.fill();
      circ(c, 3.5, -12.6, 0.8); c.fillStyle = '#ffeb7a'; c.fill(); circ(c, -1.2, -12.6, 0.7); c.fill();
      poly(c, [0, -7.6, 5, -8, 4, -6.6, 1, -6.6]); c.fillStyle = '#3a1f24'; c.fill();
      c.beginPath(); c.moveTo(-5, -16); c.quadraticCurveTo(-2, -19.5, 2, -17.5); c.lineWidth = 1.4; c.strokeStyle = pal.skinD; c.stroke();
    },
    runner(c, f, pal) {
      const up = f ? -5 : 4;
      for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 4, -2); c.quadraticCurveTo(s * 13, -6 + up, s * 15, up); c.quadraticCurveTo(s * 11, 1 + up * 0.3, s * 9, 3); c.quadraticCurveTo(s * 7, 0, s * 4, 3); c.closePath(); fs(c, pal.wing, 1.2); }
      ell(c, 0, 0, 7.5, 7); fs(c, lg(c, 0, -7, 0, 7, pal.body, pal.bodyD), 1.4);
      poly(c, [-4.5, -5.5, -3, -10, -1, -6]); fs(c, pal.body, 1.1); poly(c, [4.5, -5.5, 3, -10, 1, -6]); fs(c, pal.body, 1.1);
      eyes(c, 1.6, -1.2, 4.4, 1.7, 1, '#1b1b2a');
      poly(c, [0, 3, 1, 5.4, 2, 3]); c.fillStyle = '#fff'; c.fill(); poly(c, [2.6, 3, 3.4, 5, 4.2, 3]); c.fill();
    },
    brute(c, f, pal) {
      const sw = f ? 2 : -2;
      rr(c, -9 + sw * 0.4, 8, 7, 11, 3); fs(c, '#3e3a48'); rr(c, 2 - sw * 0.4, 8, 7, 11, 3); fs(c, '#3e3a48');
      blob(c, [-16, -4, -11, -16, 0, -19, 12, -15, 16, -3, 13, 10, 0, 13, -13, 10]); fs(c, lg(c, 0, -19, 0, 13, pal.skin, pal.skinD), 1.6);
      rr(c, -12, 2, 24, 5, 2); fs(c, '#d9cba8', 1.1);
      circ(c, 14 + sw * 0.3, 4, 6.4); fs(c, pal.skin, 1.5); circ(c, -14 - sw * 0.3, 5, 5.6); fs(c, pal.skinD, 1.5);
      ell(c, 3, -11, 6, 5); fs(c, pal.skinD, 1.2);
      ell(c, 5, -12.4, 1.6, 1.8); c.fillStyle = '#ffeb7a'; c.fill(); ell(c, 1, -12.4, 1.5, 1.7); c.fill();
      rr(c, 0, -9, 7, 2.4, 1); c.fillStyle = '#2a1a1e'; c.fill(); poly(c, [1.4, -9, 2.2, -10.6, 3, -9]); c.fillStyle = '#fff'; c.fill(); poly(c, [4.6, -9, 5.4, -10.6, 6.2, -9]); c.fill();
      c.beginPath(); c.moveTo(-8, -6); c.lineTo(-3, -2); c.moveTo(-6, -8); c.lineTo(-7, -2); c.lineWidth = 1.2; c.strokeStyle = 'rgba(0,0,0,.3)'; c.stroke();
    },
    spitter(c, f, pal) {
      const s = f ? 1.04 : 0.97;
      c.save(); c.scale(s, 2 - s);
      blob(c, [-12, 2, -10, -9, 0, -13, 10, -9, 12, 2, 8, 10, -8, 10]); fs(c, lg(c, 0, -13, 0, 10, pal.skin, pal.skinD), 1.5);
      for (const [x, y, r] of [[-6, -5, 2.2], [-8, 3, 1.6], [6, -8, 1.4]]) { circ(c, x, y, r); c.fillStyle = 'rgba(255,255,255,.25)'; c.fill(); }
      ell(c, 6, 1.5, 4.6, 3.6); fs(c, '#3a1426', 1.2); ell(c, 6.4, 2.8, 2.8, 1.4); c.fillStyle = pal.spit; c.fill();
      eyes(c, 3, -5.5, 5.2, 1.6, 1);
      c.restore();
      c.beginPath(); c.moveTo(8, 5); c.quadraticCurveTo(9, 8.5, 8, 10.5); c.lineWidth = 1.6; c.strokeStyle = pal.spit; c.stroke();
    },
    bomber(c, f, pal) {
      const sw = f ? 1.4 : -1.4;
      rr(c, -5 + sw * 0.4, 5, 4, 6, 2); fs(c, '#3b2a2a'); rr(c, 1 - sw * 0.4, 5, 4, 6, 2); fs(c, '#3b2a2a');
      circ(c, 0, -1, 9.5); fs(c, rg(c, -3, -4, 1, 10, pal.hi, pal.body, pal.bodyD), 1.5);
      rr(c, -10.5, -2.5, 4, 5, 1.2); fs(c, '#5a5f73', 1);
      c.beginPath(); c.moveTo(-9, -3); c.quadraticCurveTo(-13, -9, -9, -13); c.lineWidth = 1.4; c.strokeStyle = '#d9a441'; c.stroke();
      circ(c, -9, -13.4, 2.2); c.fillStyle = '#ffd23f'; c.fill(); circ(c, -9, -13.4, 1.1); c.fillStyle = '#fff'; c.fill();
      c.beginPath(); c.moveTo(0, -5.6); c.lineTo(5.5, -4); c.moveTo(4.6, -6.5); c.lineTo(9, -3.6); c.lineWidth = 1.5; c.strokeStyle = INK; c.stroke();
      circ(c, 3.4, -2.2, 1.5); c.fillStyle = '#fff'; c.fill(); circ(c, 7, -1.2, 1.4); c.fill();
      circ(c, 3.8, -2, 0.8); c.fillStyle = INK; c.fill(); circ(c, 7.3, -1, 0.75); c.fill();
      c.beginPath(); c.arc(5, 3.2, 2.6, 0.2, Math.PI - 0.2); c.lineWidth = 1.3; c.stroke();
    },
  };
  /** 스테이지 테마별 괴물 색 (앞 5개 · 뒤 5개) */
  const PAL = [
    { skin: '#9ccf72', skinD: '#6a9a4a', shirt: '#4f7fd0', shirtD: '#365ea0', body: '#8a66e0', bodyD: '#5b3eb0', wing: '#4a3290', spit: '#d7ff5a', hi: '#ff9a7a' },
    { skin: '#b5c39a', skinD: '#7f8f6c', shirt: '#b05050', shirtD: '#7e3434', body: '#c0455e', bodyD: '#82243a', wing: '#5a1a2a', spit: '#ffb03a', hi: '#ffb59a' },
  ];
  const BPAL = { brute: [{ skin: '#8ea07e', skinD: '#5f7052' }, { skin: '#a08a8a', skinD: '#6e5656' }], spitter: [{ skin: '#c7dc4a', skinD: '#8aa020' }, { skin: '#e08a3a', skinD: '#a05518' }], bomber: [{ body: '#e0533c', bodyD: '#9a2618', hi: '#ff9a7a' }, { body: '#7a5ad0', bodyD: '#46308f', hi: '#c7b0ff' }] };
  const SIZE = { zombie: [30, 42, 4], runner: [36, 26, 0], brute: [46, 50, 0], spitter: [32, 32, 0], bomber: [30, 34, 1] };   // 그림 크기 · 아래로 내릴 양

  /* ═════════ 보스 ═════════ */
  const BOSS = {
    king(c, f) {
      const sw = f ? 2 : -2;
      c.beginPath(); c.moveTo(-16, -10); c.quadraticCurveTo(-30, 10, -24, 30); c.lineTo(-8, 26); c.closePath(); fs(c, '#6a2f9a', 1.6);
      rr(c, -14 + sw * 0.4, 18, 11, 16, 4); fs(c, '#3e3a48', 1.5); rr(c, 3 - sw * 0.4, 18, 11, 16, 4); fs(c, '#3e3a48', 1.5);
      blob(c, [-26, -2, -20, -24, 0, -30, 20, -24, 26, -2, 20, 20, 0, 24, -20, 20]); fs(c, lg(c, 0, -30, 0, 24, '#9fc77a', '#5f8a45'), 2);
      rr(c, -20, 6, 40, 7, 3); fs(c, '#d9cba8', 1.3);
      circ(c, 24 + sw * 0.4, 6, 10); fs(c, '#8fb86a', 2); circ(c, -24 - sw * 0.4, 8, 9); fs(c, '#6f9a52', 2);
      ell(c, 4, -18, 10, 8.5); fs(c, '#7ea85a', 1.6);
      ell(c, 8, -20, 2.6, 3); c.fillStyle = '#ff5a3a'; c.fill(); ell(c, 1, -20, 2.4, 2.8); c.fill();
      rr(c, 0, -14.5, 11, 3.4, 1.4); c.fillStyle = '#2a1a1e'; c.fill();
      poly(c, [-6, -27, -4, -38, 0, -31, 4, -40, 8, -31, 12, -38, 14, -27]); fs(c, lg(c, 0, -40, 0, -27, '#ffe27a', '#f2a91e'), 1.4, '#7a4a08');
      circ(c, 4, -31, 1.8); c.fillStyle = '#ff3d6e'; c.fill();
    },
    queen(c, f) {
      const up = f ? -6 : 3;
      for (const s of [-1, 1]) { ell(c, s * 20, -8 + up * 0.5, 16, 9, s * (0.6 + up * 0.02)); fs(c, 'rgba(190,255,140,.55)', 1.4); }
      ell(c, -4, 14, 12, 15, 0.2); fs(c, lg(c, 0, 0, 0, 30, '#7ad04a', '#3f8a24'), 1.6);
      for (let i = 0; i < 3; i++) { ell(c, -4, 6 + i * 7, 11, 1.5, 0.2); c.fillStyle = 'rgba(30,60,20,.35)'; c.fill(); }
      ell(c, 4, -6, 13, 12); fs(c, lg(c, 0, -18, 0, 6, '#b06ad8', '#6a2f9a'), 1.6);
      circ(c, 9, -20, 10); fs(c, lg(c, 0, -30, 0, -10, '#c58ae8', '#7a3fb0'), 1.6);
      eyes(c, 12, -21, 7, 2.6, 1, '#d7ff5a');
      poly(c, [2, -29, 4, -38, 7, -31, 10, -40, 13, -31, 16, -37, 17, -28]); fs(c, '#d7ff5a', 1.3);
      c.beginPath(); c.moveTo(15, -12); c.quadraticCurveTo(22, -8, 20, -2); c.lineWidth = 2.4; c.strokeStyle = INK; c.stroke(); c.lineWidth = 1.2; c.strokeStyle = '#d7ff5a'; c.stroke();
    },
    spider(c, f) {
      const k = f ? 1 : -1;
      for (let i = 0; i < 3; i++) for (const s of [-1, 1]) {
        const a = -0.9 + i * 0.9, l = 30, kx = s * (14 + Math.cos(a) * 18), ky = Math.sin(a) * 18 - 8 + (i % 2 ? k : -k) * 3;
        c.beginPath(); c.moveTo(s * 10, 0); c.lineTo(kx, ky); c.lineTo(s * (14 + Math.cos(a) * l), Math.sin(a) * l + 14 + (i % 2 ? -k : k) * 2); c.lineWidth = 5; c.strokeStyle = INK; c.stroke(); c.lineWidth = 2.8; c.strokeStyle = '#8f9ab5'; c.stroke();
        circ(c, kx, ky, 2.6); fs(c, '#c8d0e0', 1);
      }
      ell(c, -8, 6, 16, 13); fs(c, lg(c, 0, -7, 0, 19, '#6c7a9c', '#3a4462'), 1.8);
      for (const x of [-16, -8, 0]) { rr(c, x - 1, -4, 2, 20, 1); c.fillStyle = 'rgba(0,0,0,.25)'; c.fill(); }
      ell(c, 10, -2, 13, 11); fs(c, lg(c, 0, -13, 0, 9, '#8f9ab5', '#4d5878'), 1.8);
      circ(c, 15, -3, 5.6); fs(c, rg(c, 14, -4, 0.5, 6, '#ffd0c8', '#ff3d3d', '#8a0a0a'), 1.4); shine(c, 13.6, -4.8, 1.6, 1, 0.7);
      circ(c, 7, -8, 2); fs(c, '#ffd23f', 1); circ(c, 7, 3, 2); fs(c, '#ffd23f', 1);
      rr(c, -2, -16, 2.4, 7, 1); fs(c, '#c8d0e0', 1); circ(c, -0.8, -17, 1.6); c.fillStyle = '#ff3d3d'; c.fill();
    },
    golem(c, f) {
      const sw = f ? 2 : -2;
      rr(c, -16 + sw * 0.4, 16, 13, 18, 5); fs(c, '#3a2f2f', 1.8); rr(c, 3 - sw * 0.4, 16, 13, 18, 5); fs(c, '#3a2f2f', 1.8);
      blob(c, [-28, -4, -22, -26, 0, -32, 22, -26, 28, -4, 22, 20, 0, 24, -22, 20]); fs(c, lg(c, 0, -32, 0, 24, '#6b5a55', '#3a2f2f'), 2);
      c.beginPath(); c.moveTo(-14, -18); c.lineTo(-6, -6); c.lineTo(-12, 6); c.moveTo(6, -24); c.lineTo(10, -10); c.lineTo(4, 2); c.lineTo(12, 14); c.moveTo(-20, 8); c.lineTo(-8, 14);
      c.lineWidth = 3.2; c.strokeStyle = '#ff7a1a'; c.stroke(); c.lineWidth = 1.4; c.strokeStyle = '#ffe27a'; c.stroke();
      circ(c, 26 + sw * 0.4, 6, 11); fs(c, '#5a4a45', 2); circ(c, -26 - sw * 0.4, 8, 10); fs(c, '#4a3c38', 2);
      for (const [x, y] of [[26, 6], [-26, 8]]) { circ(c, x, y, 4); c.fillStyle = 'rgba(255,122,26,.8)'; c.fill(); }
      ell(c, 6, -16, 11, 7); fs(c, '#2a2222', 1.4);
      ell(c, 10, -16, 3, 2.2); c.fillStyle = '#ffd23f'; c.fill(); ell(c, 2, -16, 2.8, 2.1); c.fill();
    },
    reaper(c, f) {
      const fl = f ? 2 : -2;
      c.save(); c.translate(20, 0); c.rotate(-0.35);
      rr(c, -2, -46, 4, 80, 2); fs(c, '#5c3a20', 1.4);
      c.beginPath(); c.moveTo(0, -44); c.quadraticCurveTo(-30, -50, -42, -30); c.quadraticCurveTo(-26, -40, 2, -36); c.closePath(); fs(c, lg(c, -40, -40, 0, -40, '#e8ecf4', '#8f98ad'), 1.6);
      c.restore();
      c.beginPath(); c.moveTo(-6, -26); c.quadraticCurveTo(-26, 0, -22 + fl, 34); c.lineTo(-12, 28); c.lineTo(-4, 36 - fl); c.lineTo(4, 28); c.lineTo(14, 34 + fl); c.quadraticCurveTo(18, 0, 8, -26); c.closePath(); fs(c, lg(c, 0, -26, 0, 36, '#4a3a6e', '#1e1830'), 1.8);
      circ(c, 1, -26, 14); fs(c, lg(c, 0, -40, 0, -12, '#5a4a80', '#2a2244'), 1.8);
      ell(c, 3, -24, 9, 9); c.fillStyle = '#0c0a16'; c.fill();
      ell(c, 6.5, -25, 2.4, 1.8); c.fillStyle = '#c77dff'; c.fill(); ell(c, 0.5, -25, 2.2, 1.7); c.fill();
      circ(c, 6.5, -25, 0.9); c.fillStyle = '#fff'; c.fill(); circ(c, 0.5, -25, 0.8); c.fill();
      circ(c, 16, -2, 4); fs(c, '#d8d2e8', 1.2);
    },
  };
  const BSIZE = { king: [76, 92, 4], queen: [84, 84, 2], spider: [96, 76, 0], golem: [84, 90, 6], reaper: [96, 104, 0] };

  /* ═════════ 탄 · 무기 그림 ═════════ */
  function shots(k) {
    const S = {};
    S.bolt = spr(k, 16, 8, c => { rr(c, -7, -2.2, 14, 4.4, 2.2); c.fillStyle = 'rgba(79,209,255,.45)'; c.fill(); rr(c, -6, -1.2, 12, 2.4, 1.2); c.fillStyle = '#e9fdff'; c.fill(); });
    S.plasma = spr(k, 20, 20, c => { circ(c, 0, 0, 8); c.fillStyle = rg(c, 0, 0, 1, 8, 'rgba(255,255,255,1)', 'rgba(255,120,240,.7)', 'rgba(170,60,255,0)'); c.fill(); circ(c, 0, 0, 3.4); c.fillStyle = '#fff'; c.fill(); });
    S.pellet = spr(k, 9, 9, c => { circ(c, 0, 0, 3.2); c.fillStyle = '#ffd34d'; c.fill(); circ(c, -0.8, -0.8, 1.2); c.fillStyle = '#fff6cf'; c.fill(); });
    S.wave = spr(k, 26, 34, c => { c.beginPath(); c.arc(-6, 0, 15, -1.1, 1.1); c.arc(-10, 0, 12, 1.1, -1.1, true); c.closePath(); c.fillStyle = 'rgba(120,240,255,.75)'; c.fill(); });
    S.nade = spr(k, 12, 12, c => { circ(c, 0, 0, 4.4); fs(c, rg(c, -1.4, -1.4, 0.5, 5, '#a8e890', '#4f9a3a'), 1.1); rr(c, -4.4, -0.7, 8.8, 1.4, 0.6); c.fillStyle = '#2e3a2c'; c.fill(); });
    S.rocket = spr(k, 18, 9, c => { poly(c, [-6, -2.4, 4, -2.4, 8, 0, 4, 2.4, -6, 2.4]); fs(c, '#e8ecf4', 1); poly(c, [-6, -2.4, -8, -4.4, -4, -2.4]); fs(c, '#ff5a5a', 0.8); poly(c, [-6, 2.4, -8, 4.4, -4, 2.4]); fs(c, '#ff5a5a', 0.8); rr(c, 1, -2.4, 2, 4.8, 0.5); c.fillStyle = '#ff5a5a'; c.fill(); });
    S.flame = spr(k, 10, 8, c => { ell(c, 0, 0, 4.6, 2.6); c.fillStyle = 'rgba(255,160,40,.85)'; c.fill(); ell(c, 1, 0, 2.4, 1.3); c.fillStyle = '#fff3a6'; c.fill(); });
    S.flask = spr(k, 12, 14, c => { circ(c, 0, 2, 4.6); fs(c, 'rgba(255,140,50,.85)', 1.1); rr(c, -1.6, -5.4, 3.2, 4.4, 1); fs(c, '#d9cba8', 1); poly(c, [-0.6, -5.4, 0, -8, 0.8, -5.4]); c.fillStyle = '#ffd23f'; c.fill(); });
    S.saw = spr(k, 32, 32, c => { c.beginPath(); for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU, r = i % 2 ? 11 : 14.5; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); fs(c, lg(c, 0, -14, 0, 14, '#f4f7ff', '#9aa5bd'), 1.4);
      circ(c, 0, 0, 4.2); fs(c, '#5b6378', 1.2); circ(c, 0, 0, 1.6); c.fillStyle = '#ff5a5a'; c.fill(); });
    S.drone = spr(k, 22, 22, c => { circ(c, 0, 0, 8.6); fs(c, rg(c, -2, -2, 1, 9, '#e9fdff', '#4fd1ff', '#1e6fa8'), 1.4); circ(c, 0, 0, 3.4); fs(c, '#fff', 1); ell(c, 0, 0, 10.6, 3.6, 0.4); c.lineWidth = 1.4; c.strokeStyle = 'rgba(255,255,255,.8)'; c.stroke(); });
    S.droneE = spr(k, 28, 28, c => { circ(c, 0, 0, 11); fs(c, rg(c, -2, -2, 1, 11, '#fff8d0', '#ffcf4d', '#b5790a'), 1.6); circ(c, 0, 0, 4.4); fs(c, '#fff', 1.1); ell(c, 0, 0, 13.4, 4.6, 0.4); c.lineWidth = 1.6; c.strokeStyle = 'rgba(255,255,255,.85)'; c.stroke(); });
    // 적 탄
    const orb = (c1, c2, r) => spr(k, r * 3, r * 3, c => { circ(c, 0, 0, r * 1.25); c.fillStyle = rg(c, 0, 0, r * 0.3, r * 1.25, c1, c2, 'rgba(0,0,0,0)'); c.fill(); circ(c, 0, 0, r * 0.8); fs(c, c1, 1, 'rgba(30,20,40,.7)'); circ(c, -r * 0.25, -r * 0.25, r * 0.32); c.fillStyle = 'rgba(255,255,255,.85)'; c.fill(); });
    S.eb = { o: orb('#ffb03a', 'rgba(255,90,40,.55)', 6), p: orb('#c77dff', 'rgba(140,60,220,.55)', 6), g: orb('#c8ff4a', 'rgba(120,200,30,.5)', 6), f: orb('#ffd23f', 'rgba(255,100,20,.55)', 6), F: orb('#ff7a1a', 'rgba(255,60,10,.6)', 14) };
    S.eb.S = spr(k, 22, 22, c => { circ(c, 0, 0, 9); c.fillStyle = 'rgba(160,80,255,.35)'; c.fill(); circ(c, 0, -1, 6.4); fs(c, '#e8e2f4', 1.2); rr(c, -3.6, 3, 7.2, 3.4, 1.4); fs(c, '#e8e2f4', 1); circ(c, -2.4, -1.4, 1.8); c.fillStyle = '#5a2a9a'; c.fill(); circ(c, 2.4, -1.4, 1.8); c.fill(); });
    return S;
  }
  /* ═════════ 바닥 (테마 10가지) ═════════ */
  const THEMES = [
    { n: '도시 공원', base: '#62a04f', b2: '#57924a', deco: 'park', c1: '#4fb06a', c2: '#2a6e45' },
    { n: '폐허 거리', base: '#4c5160', b2: '#454a58', deco: 'street', c1: '#6b7488', c2: '#2c3140' },
    { n: '가을 숲', base: '#8c6b3a', b2: '#7f6034', deco: 'leaves', c1: '#e0913a', c2: '#7a3a1e' },
    { n: '사막 기지', base: '#d7b676', b2: '#cba96a', deco: 'sand', c1: '#f2c46a', c2: '#b0743a' },
    { n: '얼음 계곡', base: '#dde8f1', b2: '#cfdcea', deco: 'snow', c1: '#9fd6ff', c2: '#4a7fb0' },
    { n: '독안개 늪', base: '#3e5a3a', b2: '#375234', deco: 'swamp', c1: '#7ab04a', c2: '#3a2f52' },
    { n: '화산 지대', base: '#3b3131', b2: '#342b2b', deco: 'lava', c1: '#ff7a1a', c2: '#3a1a14' },
    { n: '비밀 연구소', base: '#5b6573', b2: '#545e6b', deco: 'lab', c1: '#8fb0d0', c2: '#2c3a50' },
    { n: '수정 동굴', base: '#3b3052', b2: '#352b4a', deco: 'crystal', c1: '#b48aff', c2: '#2a1f44' },
    { n: '붉은 달 도시', base: '#4a2b31', b2: '#43262c', deco: 'blood', c1: '#ff5a6e', c2: '#2a1218' },
  ];
  /** 바닥 한 장 (T × T 게임 단위, 이어 붙여 써요) — 같은 씨앗이면 같은 무늬 */
  const T = 512;
  function ground(k, i) {
    const th = THEMES[i], R = SurvCore.rng(1000 + i);
    return spr(k, T, T, c => {
      c.translate(-T / 2, -T / 2);
      c.fillStyle = th.base; c.fillRect(0, 0, T, T);
      for (let n = 0; n < 40; n++) { const x = R() * T, y = R() * T, r = 20 + R() * 46; for (const dx of [-T, 0, T]) for (const dy of [-T, 0, T]) { ell(c, x + dx, y + dy, r, r * 0.7, R() * 3); c.fillStyle = th.b2; c.fill(); } }
      const wrap = (fn) => { for (const dx of [-T, 0, T]) for (const dy of [-T, 0, T]) { c.save(); c.translate(dx, dy); fn(); c.restore(); } };
      const D = th.deco;
      for (let n = 0; n < (D === 'lab' ? 0 : 60); n++) {
        const x = R() * T, y = R() * T, s = 0.7 + R() * 0.6, v = R();
        wrap(() => {
          c.save(); c.translate(x, y); c.scale(s, s);
          if (D === 'park') { if (v < 0.6) { for (let j = 0; j < 3; j++) { c.beginPath(); c.moveTo(-2 + j * 2, 2); c.lineTo(-3 + j * 2.6, -4); c.lineWidth = 1.3; c.strokeStyle = '#4c8a3e'; c.stroke(); } } else if (v < 0.85) { for (let j = 0; j < 5; j++) { const a = j / 5 * TAU; circ(c, Math.cos(a) * 2.4, Math.sin(a) * 2.4, 1.8); c.fillStyle = v < 0.72 ? '#fff6f0' : '#ffd84a'; c.fill(); } circ(c, 0, 0, 1.4); c.fillStyle = '#ffb02e'; c.fill(); } else { ell(c, 0, 0, 7, 4.4); c.fillStyle = '#9aa29a'; c.fill(); ell(c, -1, -1, 5, 3); c.fillStyle = '#b5bcb5'; c.fill(); } }
          else if (D === 'street') { if (v < 0.4) { c.beginPath(); c.moveTo(-8, 0); c.lineTo(-2, 2); c.lineTo(3, -2); c.lineTo(9, 1); c.lineWidth = 1; c.strokeStyle = '#3a3e4a'; c.stroke(); } else if (v < 0.65) { rr(c, -9, -2, 18, 4, 1); c.fillStyle = 'rgba(255,210,63,.55)'; c.fill(); } else if (v < 0.8) { circ(c, 0, 0, 7); c.fillStyle = '#3e4350'; c.fill(); circ(c, 0, 0, 5.4); c.lineWidth = 1; c.strokeStyle = '#5a6070'; c.stroke(); } else { poly(c, [-5, 2, -2, -4, 4, -3, 6, 3]); c.fillStyle = '#6b7080'; c.fill(); } }
          else if (D === 'leaves') { c.rotate(R() * 6); ell(c, 0, 0, 4.4, 2.2); c.fillStyle = ['#e0913a', '#c75a2a', '#f2c046', '#a64a2a'][Math.floor(v * 4)]; c.fill(); c.beginPath(); c.moveTo(-4, 0); c.lineTo(4, 0); c.lineWidth = 0.5; c.strokeStyle = 'rgba(0,0,0,.3)'; c.stroke(); }
          else if (D === 'sand') { if (v < 0.55) { c.beginPath(); c.arc(0, 0, 9, Math.PI * 1.1, Math.PI * 1.9); c.lineWidth = 1.2; c.strokeStyle = 'rgba(160,120,60,.35)'; c.stroke(); } else if (v < 0.85) { ell(c, 0, 0, 4.4, 3); c.fillStyle = '#b8955a'; c.fill(); } else { rr(c, -2, -9, 4, 14, 2); c.fillStyle = '#5f9a4a'; c.fill(); rr(c, -6.5, -5, 3, 6, 1.5); c.fill(); rr(c, 3.5, -7, 3, 6, 1.5); c.fill(); } }
          else if (D === 'snow') { if (v < 0.5) { ell(c, 0, 0, 9, 4.4); c.fillStyle = 'rgba(150,180,215,.3)'; c.fill(); } else if (v < 0.8) { c.beginPath(); c.moveTo(-6, -2); c.lineTo(0, 1); c.lineTo(5, -3); c.lineWidth = 0.9; c.strokeStyle = 'rgba(120,160,200,.6)'; c.stroke(); } else { ell(c, 0, 0, 4.6, 3.2); c.fillStyle = '#8f9cb0'; c.fill(); } }
          else if (D === 'swamp') { if (v < 0.45) { ell(c, 0, 0, 12, 6); c.fillStyle = 'rgba(120,70,170,.45)'; c.fill(); ell(c, -3, -1, 4, 1.6); c.fillStyle = 'rgba(255,255,255,.15)'; c.fill(); } else { for (let j = 0; j < 3; j++) { c.beginPath(); c.moveTo(j * 2 - 2, 3); c.quadraticCurveTo(j * 2 - 3, -4, j * 2 - 1, -8); c.lineWidth = 1.3; c.strokeStyle = '#2f4a2a'; c.stroke(); } } }
          else if (D === 'lava') { if (v < 0.5) { c.beginPath(); c.moveTo(-10, 0); c.lineTo(-3, 2); c.lineTo(2, -2); c.lineTo(10, 1); c.lineWidth = 2.2; c.strokeStyle = 'rgba(255,110,20,.75)'; c.stroke(); c.lineWidth = 0.8; c.strokeStyle = '#ffd23f'; c.stroke(); } else { poly(c, [-6, 3, -3, -4, 3, -5, 7, 2, 1, 5]); c.fillStyle = '#2a2222'; c.fill(); } }
          else if (D === 'crystal') { if (v < 0.5) { for (const [dx, h, cl] of [[-3, 8, '#b48aff'], [1, 12, '#7fe3ff'], [4, 7, '#c9a8ff']]) { poly(c, [dx - 1.8, 2, dx, -h, dx + 1.8, 2]); c.fillStyle = cl; c.fill(); poly(c, [dx, -h, dx + 1.8, 2, dx, 2]); c.fillStyle = 'rgba(255,255,255,.3)'; c.fill(); } } else { ell(c, 0, 0, 5, 3); c.fillStyle = '#2a2240'; c.fill(); } }
          else if (D === 'blood') { if (v < 0.4) { ell(c, 0, 0, 9, 5); c.fillStyle = 'rgba(160,30,40,.4)'; c.fill(); } else if (v < 0.75) { c.beginPath(); c.moveTo(-8, 1); c.lineTo(-2, -1); c.lineTo(4, 2); c.lineTo(9, -1); c.lineWidth = 1; c.strokeStyle = '#2a161a'; c.stroke(); } else { poly(c, [-5, 2, -2, -4, 4, -3, 6, 3]); c.fillStyle = '#5a3a40'; c.fill(); } }
          c.restore();
        });
      }
      if (D === 'lab') {
        c.lineWidth = 1.2; c.strokeStyle = 'rgba(30,40,55,.55)';
        for (let x = 0; x <= T; x += 64) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, T); c.stroke(); }
        for (let y = 0; y <= T; y += 64) { c.beginPath(); c.moveTo(0, y); c.lineTo(T, y); c.stroke(); }
        for (let n = 0; n < 12; n++) { const x = Math.floor(R() * 8) * 64, y = Math.floor(R() * 8) * 64; if (R() < 0.5) { rr(c, x + 12, y + 12, 40, 40, 3); c.fillStyle = '#4a5260'; c.fill(); for (let j = 0; j < 5; j++) { rr(c, x + 16, y + 17 + j * 7, 32, 3, 1); c.fillStyle = '#2f3540'; c.fill(); } } else { c.save(); c.beginPath(); c.rect(x + 2, y + 28, 60, 8); c.clip(); for (let j = -2; j < 10; j++) { poly(c, [x + j * 8, y + 36, x + j * 8 + 4, y + 28, x + j * 8 + 8, y + 28, x + j * 8 + 4, y + 36]); c.fillStyle = '#ffcf4d'; c.fill(); } c.restore(); } }
      }
    });
  }
  /* ═════════ 스킬 아이콘 (레벨업 카드) ═════════ */
  const ICON = {
    blaster: c => { c.scale(1.4, 1.4); c.translate(-6, 0); c.rotate(-0.5); A.WEAPON.blaster(c); },
    shotgun: c => { c.scale(1.2, 1.2); c.translate(-6, 0); c.rotate(-0.5); A.WEAPON.shotgun(c); },
    saber: c => { c.scale(1.15, 1.15); c.translate(-10, 6); c.rotate(-0.75); A.WEAPON.saber(c); },
    launcher: c => { c.scale(1.2, 1.2); c.translate(-6, 0); c.rotate(-0.5); A.WEAPON.launcher(c); },
    drone: c => { ell(c, 0, 0, 15, 6, -0.4); c.lineWidth = 1.6; c.strokeStyle = '#7fe3ff'; c.setLineDash([3, 2.4]); c.stroke(); c.setLineDash([]); circ(c, 0, 0, 5); fs(c, '#ffd8b5', 1.2); for (const a of [0.6, 3.8]) { circ(c, Math.cos(a) * 14, Math.sin(a) * 6 - Math.cos(a) * 5, 4.4); fs(c, rg(c, 0, 0, 0, 30, '#e9fdff', '#4fd1ff'), 1.2); } },
    lightning: c => { poly(c, [3, -15, -8, 2, -1, 2, -5, 15, 8, -3, 1, -3]); fs(c, lg(c, 0, -15, 0, 15, '#fff6a6', '#ffcf1a'), 1.5, '#8a5a08'); },
    saw: c => { c.beginPath(); for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU, r = i % 2 ? 9.5 : 13; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); fs(c, lg(c, 0, -13, 0, 13, '#f4f7ff', '#9aa5bd'), 1.4); circ(c, 0, 0, 3.6); fs(c, '#5b6378', 1.1); },
    rocket: c => { c.rotate(-0.8); poly(c, [-10, -4, 6, -4, 13, 0, 6, 4, -10, 4]); fs(c, '#e8ecf4', 1.4); poly(c, [-10, -4, -14, -8, -6, -4]); fs(c, '#ff5a5a', 1); poly(c, [-10, 4, -14, 8, -6, 4]); fs(c, '#ff5a5a', 1); ell(c, -14, 0, 4, 2.4); c.fillStyle = '#ffb02e'; c.fill(); },
    molotov: c => { circ(c, 0, 4, 8.4); fs(c, lg(c, 0, -4, 0, 12, '#ffb46a', '#e0602a'), 1.5); rr(c, -2.8, -9, 5.6, 7, 1.6); fs(c, '#d9cba8', 1.2); c.beginPath(); c.moveTo(0, -9); c.quadraticCurveTo(-4, -14, 0, -18); c.quadraticCurveTo(4, -14, 0, -9); fs(c, '#ffd23f', 1); },
    ammo: c => { for (const x of [-6, 0, 6]) { rr(c, x - 2.6, -6, 5.2, 14, 2); fs(c, '#d9a441', 1.2); c.beginPath(); c.moveTo(x - 2.6, -6); c.quadraticCurveTo(x, -14, x + 2.6, -6); c.closePath(); fs(c, '#c8d0dc', 1.2); } },
    sneaker: c => { c.scale(0.8, 0.8); A.ITEM.sneaker(c); },
    fitness: c => { A.heart(c, '#ff5a6e', '#c8243c'); rr(c, -9, -1.5, 18, 3, 1.4); fs(c, '#5b6378', 1); rr(c, -11, -4, 3, 8, 1); fs(c, '#3a4058', 1); rr(c, 8, -4, 3, 8, 1); fs(c, '#3a4058', 1); },
    cube: c => { poly(c, [0, -12, 11, -6, 11, 7, 0, 13, -11, 7, -11, -6]); fs(c, '#3d9bff', 1.5, '#173b86'); poly(c, [0, -12, 11, -6, 0, 0, -11, -6]); fs(c, '#9fd6ff', 1, '#173b86'); poly(c, [0, 0, 0, 13], false); c.lineWidth = 1; c.strokeStyle = '#173b86'; c.stroke(); },
    lens: c => { circ(c, -2, -2, 9); fs(c, 'rgba(160,220,255,.6)', 1.6); c.beginPath(); c.moveTo(4.4, 4.4); c.lineTo(12, 12); c.lineWidth = 4.4; c.strokeStyle = INK; c.stroke(); c.lineWidth = 2.6; c.strokeStyle = '#8a5a32'; c.stroke(); shine(c, -5, -5, 3, 1.8, 0.6); },
    fuel: c => { rr(c, -9, -8, 18, 20, 3); fs(c, lg(c, 0, -8, 0, 12, '#ff6a5a', '#c8243c'), 1.5); rr(c, -4, -13, 8, 5, 1.4); fs(c, '#5b6378', 1.2); poly(c, [-4, 0, 4, 0, 0, 7], true); c.fillStyle = '#fff'; c.fill(); },
    gold: c => { c.scale(1.1, 1.1); A.CUR.gold(c); },
    heal: c => { c.scale(1.1, 1.1); A.CUR.heal(c); },
  };
  A.addIcons(Object.fromEntries(Object.entries(ICON).map(([k, f]) => ['sv_' + k, f])));

  /** 판 위 그림 한 벌 (k: 한 단위당 화소 · th: 테마 번호) */
  function build(k, th) {
    const pal = PAL[th >= 5 ? 1 : 0];
    const mon = {};
    for (const id of Object.keys(MON)) {
      const p = { ...pal, ...((BPAL[id] || [])[th >= 5 ? 1 : 0] || {}) };
      const [w, h, oy] = SIZE[id];
      const R = [0, 1].map(f => spr(k, w, h, c => { c.translate(0, oy); MON[id](c, f, p); }));
      mon[id] = { R, L: R.map(flipX) };
      mon[id].fR = R.map(s => tint(s, '#ffffff', 0.85)); mon[id].fL = mon[id].fR.map(flipX);
      mon[id].eR = R.map(s => spr(k, w * 1.55, h * 1.55, c => { c.drawImage(s, -s.width / k * 1.55 / 2, -s.height / k * 1.55 / 2, s.width / k * 1.55, s.height / k * 1.55); }));
    }
    for (const id of Object.keys(mon)) { const m = mon[id]; m.eL = m.eR.map(flipX); m.efR = m.eR.map(s => tint(s, '#ffffff', 0.85)); m.efL = m.efR.map(flipX); }
    return { mon, shot: shots(k), ground: ground(k, th), k };
  }
  /** 보스 그림 (보스 판에서 한 번) */
  function boss(k, id) {
    const [w, h, oy] = BSIZE[id];
    const R = [0, 1].map(f => spr(k, w, h, c => { c.translate(0, oy); BOSS[id](c, f); }));
    const o = { R, L: R.map(flipX) };
    o.fR = R.map(s => tint(s, '#ffffff', 0.8)); o.fL = o.fR.map(flipX);
    return o;
  }
  /** 홈 화면 스테이지 그림 */
  function banner(i, c, W, H) {
    const th = THEMES[i - 1], k = H / 150;
    const gr = ground(k * 0.8, i - 1);
    c.fillStyle = th.base; c.fillRect(0, 0, W, H);
    for (let x = 0; x < W; x += gr.width) for (let y = -gr.height / 3; y < H; y += gr.height) c.drawImage(gr, x, y);
    const gd = c.createLinearGradient(0, 0, 0, H); gd.addColorStop(0, 'rgba(0,0,0,0)'); gd.addColorStop(1, 'rgba(0,0,0,.55)'); c.fillStyle = gd; c.fillRect(0, 0, W, H);
    const id = SurvCore.STAGES[i - 1].boss, bs = boss(k * 1.35, id);
    const sh = A.shadow(k * 1.35, 40); c.drawImage(sh, W * 0.72 - sh.width / 2, H * 0.84 - sh.height / 2);
    c.drawImage(bs.L[0], W * 0.72 - bs.L[0].width / 2, H * 0.84 - bs.L[0].height * 0.92);
    const pal = { ...PAL[i > 5 ? 1 : 0] };
    for (const [x, y, id2, f] of [[0.48, 0.86, 'zombie', 1], [0.57, 0.6, 'runner', 0], [0.92, 0.66, 'zombie', 0]]) {
      const [w, h, oy] = SIZE[id2], sp = flipX(spr(k, w, h, cc => { cc.translate(0, oy); MON[id2](cc, f, pal); }));
      c.drawImage(sp, W * x - sp.width / 2, H * y - sp.height / 2);
    }
  }
  return { MON, BOSS, THEMES, T, build, boss, banner, ground, ICON };
})();
