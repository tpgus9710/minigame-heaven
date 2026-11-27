/* =====================================================================
 *  🎨 궁수 던전 그림 (v15.0) — 괴물 10종 · 보스 5종 · 천사 · 악마 · 화살 · 방 바닥 10가지 · 어빌리티 아이콘
 *  모두 캔버스 도형 (js/rpg-art.js 도구) · 오른쪽을 보는 그림 → 왼쪽은 뒤집어서
 * ===================================================================== */
const ArchArt = (() => {
  const A = RpgArt, { spr, circ, ell, rr, poly, blob, fs, lg, rg, shine, eyes, tint, flipX, INK } = A;
  const TAU = Math.PI * 2;
  /* ═════════ 괴물 (f: 0 · 1) ═════════ */
  const MON = {
    slime(c, f) { const s = f ? 1.08 : 0.94; c.save(); c.translate(0, 6); c.scale(2 - s, s); c.translate(0, -6);
      c.beginPath(); c.moveTo(-12, 8); c.quadraticCurveTo(-13, -10, 0, -11); c.quadraticCurveTo(13, -10, 12, 8); c.closePath(); fs(c, lg(c, 0, -11, 0, 8, '#8fe0ff', '#2f8fd8'), 1.5);
      shine(c, -5, -5, 3.4, 2); eyes(c, 2.5, -1, 6, 2, 1); c.beginPath(); c.arc(3, 3.4, 2, 0.2, Math.PI - 0.2); c.lineWidth = 1.1; c.strokeStyle = INK; c.stroke(); c.restore(); },
    bat(c, f) { const up = f ? -5 : 3;
      for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 4, -1); c.lineTo(s * 15, -6 + up); c.lineTo(s * 13, 2 + up * 0.3); c.lineTo(s * 9, 0); c.lineTo(s * 7, 4); c.closePath(); fs(c, '#5b4a6e', 1.2); }
      ell(c, 0, 0, 6.6, 6.2); fs(c, lg(c, 0, -6, 0, 6, '#8a74a8', '#54446a'), 1.3); poly(c, [-4, -4, -3, -9, -1, -5]); fs(c, '#8a74a8', 1); poly(c, [4, -4, 3, -9, 1, -5]); fs(c, '#8a74a8', 1);
      circ(c, 2.4, -1, 1.6); c.fillStyle = '#ffd23f'; c.fill(); circ(c, -1.6, -1, 1.5); c.fill(); poly(c, [0, 3, 1, 5, 2, 3]); c.fillStyle = '#fff'; c.fill(); },
    skel(c, f) { const sw = f ? 1.2 : -1.2;
      for (const x of [-3.5, 2]) { rr(c, x + (x < 0 ? sw : -sw) * 0.3, 5, 2.4, 7, 1); fs(c, '#e8e2d0', 1); }
      rr(c, -5, -3, 10, 9, 3); fs(c, '#6b5a4a', 1.2); for (let i = 0; i < 3; i++) { rr(c, -4, -1 + i * 2.4, 8, 1.2, 0.6); c.fillStyle = '#e8e2d0'; c.fill(); }
      circ(c, 0.5, -9, 6.6); fs(c, lg(c, 0, -15, 0, -3, '#f6f2e6', '#cfc6ae'), 1.3); ell(c, 2.6, -9.4, 1.7, 2); c.fillStyle = '#2a1f2a'; c.fill(); ell(c, -1.4, -9.4, 1.5, 1.9); c.fill();
      circ(c, 2.8, -9.6, 0.6); c.fillStyle = '#ff4d4d'; c.fill(); rr(c, -1, -5, 5, 1.4, 0.5); c.fillStyle = '#2a1f2a'; c.fill();
      c.beginPath(); c.moveTo(8, -9); c.quadraticCurveTo(14, -1, 8, 7); c.lineWidth = 3; c.strokeStyle = INK; c.stroke(); c.lineWidth = 1.6; c.strokeStyle = '#8a5a32'; c.stroke(); },
    mage(c, f) { const fl = f ? 1 : -1;
      c.beginPath(); c.moveTo(-6, -4); c.quadraticCurveTo(-9, 6, -8 + fl, 12); c.lineTo(8 - fl, 12); c.quadraticCurveTo(9, 6, 6, -4); c.closePath(); fs(c, lg(c, 0, -4, 0, 12, '#8a5ad8', '#4a2a8a'), 1.4);
      circ(c, 0, -7, 6); fs(c, '#ffd8b5', 1.3); eyes(c, 2, -6.6, 4, 1.4, 1);
      poly(c, [-8, -8, 0, -22, 8, -8]); fs(c, lg(c, 0, -22, 0, -8, '#a77af0', '#5b2fb0'), 1.4); circ(c, 0, -18, 1.4); c.fillStyle = '#ffd23f'; c.fill();
      rr(c, 8, -10, 2, 22, 1); fs(c, '#6c4a2e', 1); circ(c, 9, -11, 3); fs(c, rg(c, 8, -12, 0.5, 3.4, '#fff', '#7fe3ff'), 1); },
    plant(c, f) { const o = f ? 1.06 : 1;
      for (let i = 0; i < 6; i++) { c.save(); c.rotate(i / 6 * TAU + 0.3); ell(c, 0, 11, 4.6, 7); fs(c, '#4f9a3a', 1.2); c.restore(); }
      c.save(); c.scale(o, o); circ(c, 0, 0, 10); fs(c, lg(c, 0, -10, 0, 10, '#ff8aa8', '#d83a6a'), 1.5);
      c.beginPath(); c.arc(0, 2, 6.4, 0, Math.PI); c.closePath(); fs(c, '#4a1226', 1.1);
      for (const x of [-4, 0, 4]) { poly(c, [x - 1.4, 2, x, 5, x + 1.4, 2]); c.fillStyle = '#fff'; c.fill(); }
      circ(c, -3.4, -3.6, 1.8); c.fillStyle = INK; c.fill(); circ(c, 3.4, -3.6, 1.8); c.fill(); circ(c, -3, -4, 0.6); c.fillStyle = '#fff'; c.fill(); circ(c, 3.8, -4, 0.6); c.fill(); c.restore(); },
    wolf(c, f) { const sw = f ? 2 : -2;
      for (const [x, k] of [[-8, 1], [-4, -1], [4, 1], [8, -1]]) { rr(c, x + sw * k * 0.4, 3, 2.8, 8, 1.2); fs(c, '#6a7080', 1); }
      ell(c, -1, 0, 12, 6.5); fs(c, lg(c, 0, -6, 0, 6, '#b8bfcc', '#7d8596'), 1.4);
      c.beginPath(); c.moveTo(-12, -2); c.quadraticCurveTo(-19, -8, -17, 2); c.closePath(); fs(c, '#9aa2b2', 1.2);
      ell(c, 11, -5, 6.4, 5.4); fs(c, '#b8bfcc', 1.4); poly(c, [12, -9, 17, -5, 12, -2]); fs(c, '#b8bfcc', 1.2); poly(c, [8, -9, 9, -14, 11, -9]); fs(c, '#9aa2b2', 1.1);
      circ(c, 13, -6.4, 1.3); c.fillStyle = '#ffd23f'; c.fill(); circ(c, 17, -5, 1); c.fillStyle = INK; c.fill(); },
    turtle(c, f) { const sw = f ? 1.4 : -1.4;
      for (const [x, k] of [[-9, 1], [7, -1]]) { ell(c, x + sw * k * 0.4, 8, 4, 3); fs(c, '#7fae5a', 1.1); }
      ell(c, 12, -1 + sw * 0.2, 5, 4.4); fs(c, '#8fbf6a', 1.3); eyes(c, 13, -2, 2.6, 1.2, 1);
      c.beginPath(); c.arc(0, 3, 14, Math.PI, 0); c.closePath(); fs(c, lg(c, 0, -11, 0, 3, '#a8a39a', '#6e685f'), 1.6);
      for (const [x, y] of [[-6, -3], [0, -7], [6, -3], [0, 0]]) { poly(c, [x - 3.6, y, x, y - 3, x + 3.6, y, x, y + 3]); fs(c, '#5a554d', 0.8); } },
    ghost(c, f) { const w = f ? 1.4 : -1.4;
      c.beginPath(); c.moveTo(-10, 2); c.quadraticCurveTo(-11, -14, 0, -14); c.quadraticCurveTo(11, -14, 10, 2); c.lineTo(10, 10); c.quadraticCurveTo(7, 6 + w, 4, 10); c.quadraticCurveTo(1, 6 - w, -2, 10); c.quadraticCurveTo(-5, 6 + w, -8, 10); c.quadraticCurveTo(-9, 7, -10, 10); c.closePath();
      fs(c, 'rgba(236,240,255,.88)', 1.4, '#6a6f9a'); ell(c, 3, -5, 2.2, 3); c.fillStyle = '#2a2f5a'; c.fill(); ell(c, -3, -5, 2, 2.8); c.fill(); ell(c, 0, 1, 2, 2.6); c.fill(); },
    shroom(c, f) { const s = f ? 1.04 : 0.97;
      rr(c, -5, -1, 10, 11, 4); fs(c, '#f5efe0', 1.3); eyes(c, 1.5, 3, 4, 1.4, 1);
      c.save(); c.scale(s, 1); c.beginPath(); c.moveTo(-13, 0); c.quadraticCurveTo(-13, -14, 0, -14); c.quadraticCurveTo(13, -14, 13, 0); c.closePath(); fs(c, lg(c, 0, -14, 0, 0, '#ff6a5a', '#c8243c'), 1.5);
      for (const [x, y, r] of [[-6, -7, 2.4], [3, -10, 2], [7, -4, 1.8], [-1, -4, 1.4]]) { circ(c, x, y, r); c.fillStyle = '#fff6f0'; c.fill(); } c.restore(); },
    spider(c, f) { const k = f ? 1 : -1;
      for (let i = 0; i < 4; i++) for (const s of [-1, 1]) { const a = -0.8 + i * 0.5; c.beginPath(); c.moveTo(0, 0); c.lineTo(s * 8, -4 + i * 3 + k * s); c.lineTo(s * 12, 3 + i * 2.4 - k * s); c.lineWidth = 1.6; c.strokeStyle = INK; c.stroke(); void a; }
      ell(c, -2, 1, 6.4, 5.4); fs(c, lg(c, 0, -5, 0, 6, '#4a4058', '#231c2e'), 1.3); circ(c, 5, -1, 4); fs(c, '#3a3248', 1.2);
      circ(c, 6.4, -2, 1.1); c.fillStyle = '#ff3d3d'; c.fill(); circ(c, 4.4, -2.4, 0.9); c.fill(); circ(c, 7.4, 0, 0.8); c.fill(); },
  };
  const SIZE = { slime: [30, 26, 2], bat: [34, 24, 0], skel: [30, 34, 2], mage: [28, 40, 4], plant: [40, 40, 0], wolf: [42, 28, 2], turtle: [40, 32, 2], ghost: [26, 30, 0], shroom: [30, 30, 1], spider: [30, 22, 0] };
  /* ═════════ 보스 ═════════ */
  const BOSS = {
    golem(c, f) { const sw = f ? 2 : -2;
      rr(c, -14 + sw * 0.4, 12, 11, 15, 4); fs(c, '#6e685f', 1.6); rr(c, 3 - sw * 0.4, 12, 11, 15, 4); fs(c, '#6e685f', 1.6);
      blob(c, [-24, -2, -18, -22, 0, -27, 18, -22, 24, -2, 18, 16, 0, 19, -18, 16]); fs(c, lg(c, 0, -27, 0, 19, '#b5b0a5', '#77716a'), 2);
      for (const [x, y, r] of [[-10, -14, 5], [8, -18, 4], [12, 4, 5], [-12, 6, 4]]) { ell(c, x, y, r, r * 0.6, 0.3); c.fillStyle = '#6fae4a'; c.fill(); }
      circ(c, 22 + sw * 0.4, 4, 9); fs(c, '#9a948a', 1.8); circ(c, -22 - sw * 0.4, 6, 8); fs(c, '#8a847a', 1.8);
      ell(c, 3, -11, 9, 6); fs(c, '#4a453f', 1.3); ell(c, 6, -11, 2.4, 2); c.fillStyle = '#7fe3ff'; c.fill(); ell(c, -0.5, -11, 2.2, 1.9); c.fill(); },
    lord(c, f) { const fl = f ? 2 : -2;
      c.beginPath(); c.moveTo(-14, -12); c.quadraticCurveTo(-24, 8, -20 + fl, 26); c.lineTo(18 - fl, 26); c.quadraticCurveTo(22, 8, 14, -12); c.closePath(); fs(c, lg(c, 0, -12, 0, 26, '#7a1f3a', '#3a0f1e'), 1.8);
      rr(c, -10, -12, 20, 18, 5); fs(c, '#4a3a4a', 1.4); for (let i = 0; i < 4; i++) { rr(c, -8, -9 + i * 4, 16, 1.6, 0.8); c.fillStyle = '#e8e2d0'; c.fill(); }
      circ(c, 1, -20, 10.4); fs(c, lg(c, 0, -30, 0, -10, '#f6f2e6', '#cfc6ae'), 1.6);
      ell(c, 5, -20.5, 2.8, 3.2); c.fillStyle = '#2a1f2a'; c.fill(); ell(c, -2.5, -20.5, 2.6, 3); c.fill(); circ(c, 5.4, -21, 1.1); c.fillStyle = '#ff3d6e'; c.fill(); circ(c, -2.2, -21, 1); c.fill();
      rr(c, -2, -14, 8, 2, 0.8); c.fillStyle = '#2a1f2a'; c.fill();
      poly(c, [-8, -28, -6, -37, -2, -31, 1, -39, 4, -31, 8, -37, 10, -28]); fs(c, lg(c, 0, -39, 0, -28, '#ffe27a', '#f2a91e'), 1.3, '#7a4a08');
      rr(c, 16, -26, 3, 46, 1.4); fs(c, '#5c3a20', 1.2); circ(c, 17.5, -28, 4.2); fs(c, rg(c, 16.6, -29, 0.4, 4.6, '#ffd0d8', '#c8243c'), 1.2); },
    dragon(c, f) { const up = f ? -8 : 4;
      for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 6, -6); c.lineTo(s * 30, -18 + up); c.lineTo(s * 26, -4 + up * 0.4); c.lineTo(s * 20, -8 + up * 0.3); c.lineTo(s * 16, 2); c.closePath(); fs(c, lg(c, 0, -18, 0, 2, '#ff8a5a', '#b0301e'), 1.6); }
      c.beginPath(); c.moveTo(-6, 10); c.quadraticCurveTo(-22, 20, -26, 8); c.lineTo(-22, 14); c.quadraticCurveTo(-14, 16, -4, 6); fs(c, '#c8402a', 1.3);
      ell(c, 0, 2, 11, 13); fs(c, lg(c, 0, -11, 0, 15, '#ff6a3a', '#a8281a'), 1.8); ell(c, 2, 6, 6, 8); c.fillStyle = '#ffd09a'; c.fill();
      ell(c, 8, -14, 9, 7.4, 0.2); fs(c, '#ff6a3a', 1.6); poly(c, [12, -18, 20, -15, 14, -11]); fs(c, '#ff6a3a', 1.2);
      poly(c, [3, -20, 1, -28, 7, -21]); fs(c, '#ffd09a', 1.1); poly(c, [9, -20, 10, -28, 13, -19]); fs(c, '#ffd09a', 1.1);
      circ(c, 11, -15, 1.8); c.fillStyle = '#ffd23f'; c.fill(); circ(c, 11.4, -15, 0.8); c.fillStyle = INK; c.fill(); },
    king(c, f) { const s = f ? 1.06 : 0.95; c.save(); c.translate(0, 14); c.scale(2 - s, s); c.translate(0, -14);
      c.beginPath(); c.moveTo(-28, 14); c.quadraticCurveTo(-30, -18, 0, -20); c.quadraticCurveTo(30, -18, 28, 14); c.closePath(); fs(c, lg(c, 0, -20, 0, 14, '#a8f07a', '#3fa83a'), 2);
      shine(c, -12, -8, 6, 3.4); eyes(c, 4, -2, 13, 4, 1); c.beginPath(); c.arc(5, 6, 5, 0.25, Math.PI - 0.25); c.lineWidth = 1.6; c.strokeStyle = INK; c.stroke(); c.restore();
      poly(c, [-10, -20, -8, -31, -3, -24, 1, -33, 5, -24, 10, -31, 12, -20]); fs(c, lg(c, 0, -33, 0, -20, '#ffe27a', '#f2a91e'), 1.4, '#7a4a08'); circ(c, 1, -25, 1.8); c.fillStyle = '#3d9bff'; c.fill(); },
    wizard(c, f) { const fl = f ? 2 : -2;
      c.beginPath(); c.moveTo(-10, -10); c.quadraticCurveTo(-18, 10, -16 + fl, 28); c.lineTo(16 - fl, 28); c.quadraticCurveTo(18, 10, 10, -10); c.closePath(); fs(c, lg(c, 0, -10, 0, 28, '#3a2a6e', '#140c2e'), 1.8);
      for (const y of [4, 14]) { c.beginPath(); c.moveTo(-12, y); c.quadraticCurveTo(0, y + 3, 12, y); c.lineWidth = 1.2; c.strokeStyle = '#c77dff'; c.stroke(); }
      circ(c, 1, -16, 9); fs(c, '#2a1f4a', 1.6); ell(c, 4.5, -16, 2.4, 1.7); c.fillStyle = '#c77dff'; c.fill(); ell(c, -2, -16, 2.2, 1.6); c.fill();
      poly(c, [-12, -18, 2, -42, 14, -18]); fs(c, lg(c, 0, -42, 0, -18, '#5a3aa0', '#2a1660'), 1.6); circ(c, 3, -36, 2); c.fillStyle = '#ffd23f'; c.fill();
      rr(c, 16, -26, 3, 50, 1.4); fs(c, '#2a2240', 1.2); circ(c, 17.5, -29, 5); fs(c, rg(c, 16.4, -30, 0.5, 5.6, '#fff', '#c77dff', '#5b2aa8'), 1.3); },
  };
  const BSIZE = { golem: [68, 70, 4], lord: [64, 86, 6], dragon: [76, 62, 2], king: [72, 62, 2], wizard: [56, 92, 4] };
  /** 천사 · 악마 */
  function npc(k, c, f) {
    const up = f ? -2 : 1;
    if (k === 'angel') {
      for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 4, -2); c.quadraticCurveTo(s * 22, -16 + up, s * 20, 4 + up); c.quadraticCurveTo(s * 12, 2, s * 4, 6); fs(c, 'rgba(255,255,255,.95)', 1.3, '#9aa5bd'); }
      c.beginPath(); c.moveTo(-7, -2); c.lineTo(-9, 16); c.lineTo(9, 16); c.lineTo(7, -2); c.closePath(); fs(c, lg(c, 0, -2, 0, 16, '#ffffff', '#d8e2f2'), 1.4);
      circ(c, 0, -9, 6.6); fs(c, '#ffe2c8', 1.3); eyes(c, 1.4, -8.6, 4.4, 1.4, 0.4); c.beginPath(); c.moveTo(-6, -13); c.quadraticCurveTo(0, -18, 6, -13); c.lineWidth = 2.4; c.strokeStyle = '#ffd23f'; c.stroke();
      ell(c, 0, -19, 6, 1.8); c.lineWidth = 1.6; c.strokeStyle = '#ffe27a'; c.stroke();
    } else {
      for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 4, -2); c.lineTo(s * 20, -14 + up); c.lineTo(s * 16, -4); c.lineTo(s * 19, 4 + up); c.lineTo(s * 6, 6); c.closePath(); fs(c, '#5a1a2a', 1.3); }
      c.beginPath(); c.moveTo(-7, -2); c.lineTo(-9, 16); c.lineTo(9, 16); c.lineTo(7, -2); c.closePath(); fs(c, lg(c, 0, -2, 0, 16, '#c8243c', '#6a0f1e'), 1.4);
      circ(c, 0, -9, 6.6); fs(c, '#e8584e', 1.3); circ(c, 2.4, -9, 1.3); c.fillStyle = '#ffd23f'; c.fill(); circ(c, -2, -9, 1.2); c.fill();
      poly(c, [-5, -13, -8, -20, -2, -15]); fs(c, '#2a1218', 1); poly(c, [5, -13, 8, -20, 2, -15]); fs(c, '#2a1218', 1);
      c.beginPath(); c.arc(0.4, -5.6, 2, 0.3, Math.PI - 0.3); c.lineWidth = 1; c.strokeStyle = INK; c.stroke();
    }
  }
  /* ═════════ 화살 · 탄 ═════════ */
  function shots(k) {
    const S = {};
    S.bow = spr(k, 26, 8, c => { rr(c, -11, -0.8, 18, 1.6, 0.8); c.fillStyle = '#a0632f'; c.fill(); poly(c, [7, -2.6, 12, 0, 7, 2.6]); fs(c, '#e8ecf4', 0.8); poly(c, [-11, 0, -13, -2.8, -8, 0, -13, 2.8]); fs(c, '#f2f2f2', 0.6); });
    S.xbow = spr(k, 22, 8, c => { rr(c, -9, -1, 14, 2, 1); c.fillStyle = '#5b6378'; c.fill(); poly(c, [5, -2.8, 10, 0, 5, 2.8]); fs(c, '#c8d0dc', 0.8); poly(c, [-9, -2.4, -6, 0, -9, 2.4]); fs(c, '#ff5a5a', 0.6); });
    S.staff = spr(k, 18, 18, c => { circ(c, 0, 0, 7); c.fillStyle = rg(c, 0, 0, 1, 7, 'rgba(255,255,255,1)', 'rgba(200,140,255,.7)', 'rgba(140,60,255,0)'); c.fill(); circ(c, 0, 0, 3); c.fillStyle = '#fff'; c.fill(); });
    S.boomer = spr(k, 24, 24, c => { c.scale(0.9, 0.9); A.WEAPON.boomer(c); });
    const orb = (c1, c2, r) => spr(k, r * 3, r * 3, c => { circ(c, 0, 0, r * 1.2); c.fillStyle = rg(c, 0, 0, r * 0.3, r * 1.2, c1, c2, 'rgba(0,0,0,0)'); c.fill(); circ(c, 0, 0, r * 0.78); fs(c, c1, 1, 'rgba(30,20,40,.7)'); circ(c, -r * 0.25, -r * 0.25, r * 0.3); c.fillStyle = 'rgba(255,255,255,.85)'; c.fill(); });
    S.eb = { o: orb('#ffb03a', 'rgba(255,90,40,.55)', 6), O: orb('#ffb03a', 'rgba(255,90,40,.55)', 11), g: orb('#9cff5a', 'rgba(80,200,30,.5)', 6), p: orb('#e07dff', 'rgba(170,60,220,.55)', 5.5), m: orb('#7fe3ff', 'rgba(60,140,255,.55)', 7), f: orb('#ffd23f', 'rgba(255,100,20,.6)', 7) };
    S.eb.a = spr(k, 20, 8, c => { rr(c, -8, -0.8, 13, 1.6, 0.8); c.fillStyle = '#e8e2d0'; c.fill(); poly(c, [5, -2.6, 9, 0, 5, 2.6]); fs(c, '#ff5a5a', 0.8); });
    S.eb.S = spr(k, 22, 22, c => { circ(c, 0, 0, 9); c.fillStyle = 'rgba(160,80,255,.35)'; c.fill(); circ(c, 0, -1, 6.4); fs(c, '#e8e2f4', 1.2); rr(c, -3.6, 3, 7.2, 3.4, 1.4); fs(c, '#e8e2f4', 1); circ(c, -2.4, -1.4, 1.8); c.fillStyle = '#5a2a9a'; c.fill(); circ(c, 2.4, -1.4, 1.8); c.fill(); });
    S.orb = spr(k, 22, 22, c => { circ(c, 0, 0, 8.4); fs(c, rg(c, -2, -2, 1, 9, '#fff8d0', '#ffcf4d', '#b5790a'), 1.3); circ(c, 0, 0, 3); c.fillStyle = '#fff'; c.fill(); });
    S.xp = spr(k, 10, 10, c => { circ(c, 0, 0, 3.6); fs(c, rg(c, -1, -1, 0.3, 4, '#d2ffe7', '#2fd18f'), 0.8, '#0c5a3a'); });
    return S;
  }
  /* ═════════ 방 테마 (바닥 · 벽 · 바위 · 물) ═════════ */
  const THEMES = [
    { n: '푸른 초원', fl: ['#7cbf5a', '#72b352'], wall: '#5a7a46', rock: ['#a8a39a', '#6e685f'], wat: ['#5ab8f0', '#2f7fc8'], c1: '#5fae55', c2: '#2c6b3a' },
    { n: '모래 신전', fl: ['#e2c58a', '#d8b97c'], wall: '#a88a52', rock: ['#d0a868', '#8a6a3a'], wat: ['#4fc8d8', '#2a8fa8'], c1: '#e0b66a', c2: '#9a6a32' },
    { n: '얼음 동굴', fl: ['#d8ecf8', '#cce2f2'], wall: '#7fa8c8', rock: ['#a8d0ee', '#5a8ab8'], wat: ['#3a6fb0', '#1f4a8a'], c1: '#a8d4f2', c2: '#4a7fb0' },
    { n: '독 늪지', fl: ['#5a7a46', '#52703f'], wall: '#3a4a30', rock: ['#7a7a6a', '#4a4a3e'], wat: ['#9a5ad8', '#5a2a9a'], c1: '#7ab04a', c2: '#3a2f52' },
    { n: '불의 산', fl: ['#6a4a40', '#604238'], wall: '#3a2420', rock: ['#5a4a45', '#2f2420'], wat: ['#ff8a2a', '#c8401a'], c1: '#d0602a', c2: '#3a1a14' },
    { n: '유령 성', fl: ['#5a5a78', '#525270'], wall: '#33334a', rock: ['#7a7a96', '#45455c'], wat: ['#3a3a6a', '#22224a'], c1: '#7a7ab0', c2: '#22223a' },
    { n: '수정 광산', fl: ['#4a3a6a', '#433462'], wall: '#2a2040', rock: ['#b48aff', '#6a3ab0'], wat: ['#4fe3ff', '#1f8ab0'], c1: '#9a7ad8', c2: '#2a1f44' },
    { n: '하늘 정원', fl: ['#e8f2ff', '#dce8fa'], wall: '#a8c0e0', rock: ['#ffffff', '#b8c8e0'], wat: ['#7fd0ff', '#3a8fd8'], c1: '#9fd6ff', c2: '#5a7fc8' },
    { n: '지하 묘지', fl: ['#4a4440', '#433d39'], wall: '#2a2420', rock: ['#6a625a', '#3e3833'], wat: ['#5a8a3a', '#2f5a1f'], c1: '#8a7a6a', c2: '#2a2420' },
    { n: '마왕성', fl: ['#4a2a36', '#432530'], wall: '#2a1218', rock: ['#6a3a48', '#3a1a24'], wat: ['#c8243c', '#6a0f1e'], c1: '#c0455e', c2: '#2a1218' },
  ];
  /** 방 바닥 한 장 (480 × 720 단위) — 바위 · 물은 방마다 그 위에 그려요 */
  function floor(k, i) {
    const th = THEMES[i], R = ArchCore.rng(500 + i);
    return spr(k, 480, 720, c => {
      c.translate(-240, -360);
      c.fillStyle = th.fl[0]; c.fillRect(0, 0, 480, 720);
      for (let y = 0; y < 720; y += 40) for (let x = 0; x < 480; x += 40) if (((x + y) / 40) % 2 === 0) { c.fillStyle = th.fl[1]; c.fillRect(x, y, 40, 40); }
      for (let n = 0; n < 50; n++) { const x = R() * 480, y = R() * 720; ell(c, x, y, 2 + R() * 4, 1 + R() * 2, R() * 3); c.fillStyle = 'rgba(0,0,0,.07)'; c.fill(); }
      const gd = c.createRadialGradient(240, 360, 150, 240, 360, 480); gd.addColorStop(0, 'rgba(0,0,0,0)'); gd.addColorStop(1, 'rgba(0,0,0,.28)'); c.fillStyle = gd; c.fillRect(0, 0, 480, 720);
    });
  }
  function rock(k, i) { const th = THEMES[i]; return spr(k, 44, 48, c => { c.translate(0, 2); rr(c, -20, -16, 40, 36, 7); fs(c, th.rock[1], 1.6); rr(c, -20, -22, 40, 34, 7); fs(c, lg(c, 0, -22, 0, 12, th.rock[0], th.rock[1]), 1.6); c.beginPath(); c.moveTo(-10, -12); c.lineTo(-4, -6); c.moveTo(6, -16); c.lineTo(10, -8); c.lineWidth = 1.2; c.strokeStyle = 'rgba(0,0,0,.2)'; c.stroke(); shine(c, -9, -17, 5, 2, 0.3); }); }
  function water(k, i, t) { const th = THEMES[i]; return spr(k, 40, 40, c => { c.fillStyle = th.wat[1]; c.fillRect(-20, -20, 40, 40); for (let j = 0; j < 3; j++) { c.beginPath(); const y = -12 + j * 12; c.moveTo(-16, y); c.quadraticCurveTo(-8, y - 3 + t * 2, 0, y); c.quadraticCurveTo(8, y + 3 - t * 2, 16, y); c.lineWidth = 1.6; c.strokeStyle = th.wat[0]; c.stroke(); } }); }
  /* ═════════ 어빌리티 아이콘 ═════════ */
  const arrowG = (c, x, y, a, len = 20, col = '#f4f7ff') => { c.save(); c.translate(x, y); c.rotate(a); c.beginPath(); c.moveTo(-len / 2, 0); c.lineTo(len / 2 - 4, 0); c.lineWidth = 3.4; c.strokeStyle = INK; c.stroke(); c.lineWidth = 1.8; c.strokeStyle = col; c.stroke(); poly(c, [len / 2 - 6, -4, len / 2 + 2, 0, len / 2 - 6, 4]); fs(c, col, 1.2); c.restore(); };
  const ICON = {
    multi: c => { arrowG(c, -3, -4, -0.6); arrowG(c, 3, 5, -0.6); },
    front: c => { arrowG(c, -5, 0, -Math.PI / 2, 24); arrowG(c, 5, 0, -Math.PI / 2, 24); },
    diag: c => { arrowG(c, 0, 2, -Math.PI / 2, 22); arrowG(c, -6, 4, -Math.PI / 2 - 0.6, 18); arrowG(c, 6, 4, -Math.PI / 2 + 0.6, 18); },
    side: c => { arrowG(c, -6, 0, Math.PI, 16); arrowG(c, 6, 0, 0, 16); circ(c, 0, 0, 3); fs(c, '#ffd8b5', 1.2); },
    back: c => { arrowG(c, 0, -5, -Math.PI / 2, 16); arrowG(c, 0, 6, Math.PI / 2, 14, '#ffcf4d'); },
    pierce: c => { circ(c, 0, 0, 7); fs(c, '#ff8a8a', 1.4); arrowG(c, 0, 0, -0.6, 30); },
    bounce: c => { rr(c, 9, -14, 4, 28, 1.4); fs(c, '#9aa5bd', 1.2); c.beginPath(); c.moveTo(-12, -10); c.lineTo(9, 0); c.lineTo(-12, 10); c.lineWidth = 1.4; c.setLineDash([2.4, 2]); c.strokeStyle = '#fff'; c.stroke(); c.setLineDash([]); arrowG(c, -6, 7, Math.atan2(10, -21) + Math.PI, 14); },
    ric: c => { for (const [x, y] of [[-10, 8], [0, -8], [10, 6]]) { circ(c, x, y, 4); fs(c, '#ff8a8a', 1.1); } c.beginPath(); c.moveTo(-10, 8); c.lineTo(0, -8); c.lineTo(10, 6); c.lineWidth = 2; c.strokeStyle = '#ffcf4d'; c.stroke(); },
    fire: c => { c.beginPath(); c.moveTo(0, -14); c.quadraticCurveTo(12, -2, 7, 8); c.quadraticCurveTo(4, 13, 0, 13); c.quadraticCurveTo(-8, 12, -8, 4); c.quadraticCurveTo(-8, -4, 0, -14); fs(c, lg(c, 0, -14, 0, 13, '#ffe27a', '#ff6a1a'), 1.5, '#8a2a08'); ell(c, 0, 6, 3.4, 5); c.fillStyle = '#fff3a6'; c.fill(); },
    ice: c => { for (let i = 0; i < 3; i++) { c.save(); c.rotate(i * Math.PI / 3); rr(c, -1.4, -13, 2.8, 26, 1.4); fs(c, '#bff0ff', 1.2, '#2a6fa8'); for (const s of [-1, 1]) { c.beginPath(); c.moveTo(0, s * 8); c.lineTo(4, s * 12); c.moveTo(0, s * 8); c.lineTo(-4, s * 12); c.lineWidth = 1.4; c.strokeStyle = '#bff0ff'; c.stroke(); } c.restore(); } },
    poison: c => { c.beginPath(); c.moveTo(0, -14); c.quadraticCurveTo(11, 2, 8, 7); c.quadraticCurveTo(4, 13, 0, 13); c.quadraticCurveTo(-4, 13, -8, 7); c.quadraticCurveTo(-11, 2, 0, -14); fs(c, lg(c, 0, -14, 0, 13, '#c8ff8a', '#4fae2a'), 1.5, '#1f5a0f'); shine(c, -3, 0, 2, 3, 0.5); },
    bolt: c => { poly(c, [3, -14, -7, 2, -1, 2, -4, 14, 7, -3, 1, -3]); fs(c, lg(c, 0, -14, 0, 14, '#fff6a6', '#ffcf1a'), 1.5, '#8a5a08'); },
    atk: c => { c.scale(0.95, 0.95); A.CUR.atk(c); },
    aspd: c => { arrowG(c, 3, 0, 0, 22); for (const y of [-6, 0, 6]) { c.beginPath(); c.moveTo(-14, y); c.lineTo(-7, y); c.lineWidth = 1.6; c.strokeStyle = '#7fe3ff'; c.stroke(); } },
    crit: c => A.CUR.crit(c),
    hpup: c => { A.heart(c, '#ff5a6e', '#c8243c'); rr(c, 4, -13, 4, 10, 1.2); fs(c, '#4fd18a', 1); rr(c, 1, -10, 10, 4, 1.2); fs(c, '#4fd18a', 1); },
    heal: c => A.CUR.heal(c),
    orbs: c => { circ(c, 0, 0, 11); c.lineWidth = 1.4; c.setLineDash([2.4, 2.2]); c.strokeStyle = '#ffcf4d'; c.stroke(); c.setLineDash([]); circ(c, 0, 0, 4); fs(c, '#ffd8b5', 1.1); for (const a of [0.4, 3.5]) { circ(c, Math.cos(a) * 11, Math.sin(a) * 11, 4.4); fs(c, rg(c, 0, 0, 1, 30, '#fff8d0', '#ffcf4d'), 1.1); } },
    vamp: c => { c.beginPath(); c.moveTo(0, -13); c.quadraticCurveTo(10, 2, 7, 8); c.quadraticCurveTo(4, 13, 0, 13); c.quadraticCurveTo(-4, 13, -7, 8); c.quadraticCurveTo(-10, 2, 0, -13); fs(c, lg(c, 0, -13, 0, 13, '#ff8a9a', '#b0182e'), 1.5); },
    rage: c => { circ(c, 0, 0, 11); fs(c, lg(c, 0, -11, 0, 11, '#ff8a5a', '#d8263c'), 1.5); c.beginPath(); c.moveTo(-7, -4); c.lineTo(-2, -2); c.moveTo(7, -4); c.lineTo(2, -2); c.lineWidth = 1.8; c.strokeStyle = INK; c.stroke(); c.beginPath(); c.arc(0, 6, 4, Math.PI + 0.3, -0.3); c.stroke(); },
    speed: c => { c.scale(0.8, 0.8); A.ITEM.wboots(c); },
    dodge: c => { for (const [x, a] of [[-5, 0.35], [0, 0.6], [5, 1]]) { c.globalAlpha = a; circ(c, x, -5, 4); fs(c, '#ffd8b5', 1); rr(c, x - 4, -1, 8, 10, 3); fs(c, '#e04a5f', 1); } c.globalAlpha = 1; },
    life: c => { A.heart(c, '#ff5a6e', '#c8243c'); ell(c, 0, -13, 8, 2.4); c.lineWidth = 1.8; c.strokeStyle = '#ffe27a'; c.stroke(); },
    gold: c => A.CUR.gold(c),
  };
  A.addIcons(Object.fromEntries(Object.entries(ICON).map(([k, f]) => ['ar_' + k, f])));

  function build(k, th) {
    const mon = {};
    for (const id of Object.keys(MON)) {
      const [w, h, oy] = SIZE[id];
      const R = [0, 1].map(f => spr(k, w, h, c => { c.translate(0, oy); MON[id](c, f); }));
      const E = [0, 1].map(f => spr(k, w * 1.6, h * 1.6, c => { c.scale(1.6, 1.6); c.translate(0, oy); MON[id](c, f); }));
      mon[id] = { R, L: R.map(flipX), fR: R.map(s => tint(s, '#fff', 0.85)), eR: E, eL: E.map(flipX), efR: E.map(s => tint(s, '#fff', 0.85)) };
      mon[id].fL = mon[id].fR.map(flipX); mon[id].efL = mon[id].efR.map(flipX);
      mon[id].frz = R.map(s => tint(s, '#7fd8ff', 0.5));
    }
    const npcs = {};
    for (const n of ['angel', 'devil']) npcs[n] = [0, 1].map(f => spr(k, 48, 44, c => { c.translate(0, 2); npc(n, c, f); }));
    return { mon, npc: npcs, shot: shots(k), floor: floor(k, th), rock: rock(k, th), water: [0, 1].map(t => water(k, th, t)), k };
  }
  function boss(k, id) {
    const [w, h, oy] = BSIZE[id];
    const R = [0, 1].map(f => spr(k, w, h, c => { c.translate(0, oy); BOSS[id](c, f); }));
    const o = { R, L: R.map(flipX) }; o.fR = R.map(s => tint(s, '#fff', 0.8)); o.fL = o.fR.map(flipX);
    return o;
  }
  function banner(i, c, W, H) {
    const th = THEMES[i - 1], k = H / 170;
    const fl = floor(k * 0.9, i - 1);
    c.drawImage(fl, (W - fl.width) / 2, (H - fl.height) / 2 - H * 0.3);
    const rk = rock(k, i - 1);
    for (const [x, y] of [[0.14, 0.36], [0.24, 0.36], [0.9, 0.3]]) c.drawImage(rk, W * x - rk.width / 2, H * y - rk.height / 2);
    const gd = c.createLinearGradient(0, 0, 0, H); gd.addColorStop(0, 'rgba(0,0,0,.05)'); gd.addColorStop(1, 'rgba(0,0,0,.55)'); c.fillStyle = gd; c.fillRect(0, 0, W, H);
    const id = ArchCore.STAGES[i - 1].boss, b = boss(k * 1.5, id), sh = A.shadow(k * 1.5, 30);
    c.drawImage(sh, W * 0.72 - sh.width / 2, H * 0.86 - sh.height / 2);
    c.drawImage(b.L[0], W * 0.72 - b.L[0].width / 2, H * 0.86 - b.L[0].height * 0.9);
    const pool = ArchCore.STAGES[i - 1].pool;
    for (const [x, y, n] of [[0.5, 0.82, 0], [0.92, 0.62, 1]]) { const id2 = pool[n % pool.length], [w, h, oy] = SIZE[id2], s = flipX(spr(k * 1.1, w, h, cc => { cc.translate(0, oy); MON[id2](cc, 0); })); c.drawImage(s, W * x - s.width / 2, H * y - s.height / 2); }
  }
  return { MON, BOSS, THEMES, build, boss, banner, ICON };
})();
