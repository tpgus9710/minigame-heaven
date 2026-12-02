/* =====================================================================
 *  🎨 생존 특공대 그림 (v16.0) — 괴물 13종 · 보스 10종 · 탄 · 소환수 · 바닥 30가지 · 아이콘 (무기 · 보조 · 진화 · 합체 · 히든)
 *  모두 캔버스 도형 (js/rpg-art.js 도구) · 오른쪽을 보는 그림을 그리고 왼쪽은 뒤집어서 써요
 * ===================================================================== */
const SurvArt = (() => {
  const A = RpgArt, { spr, circ, ell, rr, poly, blob, fs, lg, rg, shine, eyes, tint, flipX, INK } = A;
  const TAU = Math.PI * 2;
  const star5 = (c, x, y, R, r, n = 5, rot = -Math.PI / 2) => { c.beginPath(); for (let i = 0; i < n * 2; i++) { const a = rot + (i * Math.PI) / n, q = i % 2 ? r : R; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); };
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
      circ(c, 3.5, -12.6, 0.8); c.fillStyle = pal.eye || '#ffeb7a'; c.fill(); circ(c, -1.2, -12.6, 0.7); c.fill();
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
      ell(c, 5, -12.4, 1.6, 1.8); c.fillStyle = pal.eye || '#ffeb7a'; c.fill(); ell(c, 1, -12.4, 1.5, 1.7); c.fill();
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
    bat(c, f, pal) {                                                   // 박쥐: 날개를 퍼덕여요
      const up = f ? -6 : 3;
      for (const s of [-1, 1]) {
        c.beginPath(); c.moveTo(s * 3, -1);
        c.quadraticCurveTo(s * 10, -8 + up, s * 16, -3 + up);
        c.lineTo(s * 13.5, 1 + up * 0.4); c.lineTo(s * 11, -0.5 + up * 0.3); c.lineTo(s * 8.5, 3 + up * 0.2); c.lineTo(s * 6, 1); c.quadraticCurveTo(s * 4, 3, s * 3, 2);
        c.closePath(); fs(c, lg(c, 0, -8, 0, 4, pal.batW, pal.batD), 1.2);
      }
      ell(c, 0, 0.5, 5.6, 6); fs(c, lg(c, 0, -6, 0, 6, pal.bat, pal.batD), 1.3);
      poly(c, [-3.6, -4, -3.4, -9, -1, -5]); fs(c, pal.bat, 1); poly(c, [3.6, -4, 3.4, -9, 1, -5]); fs(c, pal.bat, 1);
      ell(c, 1.2, -1, 1.3, 1.5); c.fillStyle = '#ff4d5e'; c.fill(); ell(c, 3.8, -1, 1.2, 1.4); c.fill();
      circ(c, 1.5, -1.4, 0.45); c.fillStyle = '#fff'; c.fill(); circ(c, 4.1, -1.4, 0.4); c.fill();
      poly(c, [1.4, 2.4, 2, 4.4, 2.6, 2.4]); c.fillStyle = '#fff'; c.fill(); poly(c, [3.4, 2.4, 4, 4.2, 4.6, 2.4]); c.fill();
    },
    slime(c, f, pal) {                                                 // 슬라임: 출렁출렁 (쓰러지면 둘로)
      const s = f ? 1.08 : 0.94;
      c.save(); c.translate(0, 6); c.scale(s, 2 - s); c.translate(0, -6);
      blob(c, [-13, 6, -12, -3, -6, -10, 0, -12, 7, -10, 12, -3, 13, 6, 0, 8]); fs(c, lg(c, 0, -12, 0, 8, pal.slimeH, pal.slime, pal.slimeD), 1.5);
      shine(c, -5, -6, 3.4, 2, 0.55); circ(c, 6, -7, 1.2); c.fillStyle = 'rgba(255,255,255,.5)'; c.fill();
      eyes(c, 3, -2, 6, 2, 1);
      c.beginPath(); c.arc(3.6, 2.2, 2.2, 0.15, Math.PI - 0.15); c.lineWidth = 1.2; c.strokeStyle = INK; c.stroke();
      c.restore();
    },
    skel(c, f, pal) {                                                  // 해골 궁수
      const sw = f ? 1.6 : -1.6;
      for (const x of [-4 + sw * 0.4, 1.5 - sw * 0.4]) { rr(c, x, 4, 2.6, 9, 1.2); fs(c, pal.bone, 1.1); }
      rr(c, -6, -4, 12, 9, 3); fs(c, pal.cloth, 1.3);
      for (let i = 0; i < 3; i++) { rr(c, -4, -3 + i * 2.6, 8, 1.4, 0.7); c.fillStyle = pal.bone; c.fill(); }
      circ(c, 0, -11, 7.2); fs(c, lg(c, 0, -18, 0, -4, '#ffffff', pal.bone), 1.4);
      rr(c, -2.6, -6.4, 7, 3.6, 1.6); fs(c, pal.bone, 1.2);
      ell(c, 3, -11.6, 2.2, 2.5); c.fillStyle = '#1b1b2a'; c.fill(); ell(c, -1.8, -11.6, 2, 2.3); c.fill();
      circ(c, 3.3, -11.8, 0.9); c.fillStyle = pal.glow; c.fill(); circ(c, -1.5, -11.8, 0.8); c.fill();
      for (const x of [-0.5, 1.5, 3.5]) { c.beginPath(); c.moveTo(x, -6.4); c.lineTo(x, -3); c.lineWidth = 0.7; c.strokeStyle = '#6a6070'; c.stroke(); }
      c.beginPath(); c.moveTo(9, -14); c.quadraticCurveTo(15, -4, 9, 6); c.lineWidth = 3.6; c.strokeStyle = INK; c.stroke(); c.lineWidth = 2; c.strokeStyle = '#8a5a32'; c.stroke();
      c.beginPath(); c.moveTo(9, -14); c.lineTo(9 - (f ? 2 : 1), -4); c.lineTo(9, 6); c.lineWidth = 0.7; c.strokeStyle = '#eee'; c.stroke();
      rr(c, 4, -3, 6, 2.6, 1.2); fs(c, pal.bone, 1);
    },
    tank(c, f, pal) {                                                  // 철갑 거인 (피해를 덜 받아요)
      const sw = f ? 2 : -2;
      rr(c, -11 + sw * 0.4, 11, 9, 13, 3); fs(c, lg(c, 0, 11, 0, 24, pal.steel, pal.steelD), 1.6); rr(c, 2 - sw * 0.4, 11, 9, 13, 3); fs(c, lg(c, 0, 11, 0, 24, pal.steel, pal.steelD), 1.6);
      blob(c, [-20, -2, -16, -16, 0, -19, 16, -16, 20, -2, 17, 13, 0, 15, -17, 13]); fs(c, lg(c, 0, -19, 0, 15, pal.steelH, pal.steel, pal.steelD), 1.8);
      for (const [x, y] of [[-12, -8], [-12, 6], [12, -8], [12, 6], [0, 10]]) { circ(c, x, y, 1.5); fs(c, '#d8dce8', 0.8); }
      c.beginPath(); c.moveTo(-15, 1); c.quadraticCurveTo(0, 5, 15, 1); c.lineWidth = 2; c.strokeStyle = 'rgba(0,0,0,.3)'; c.stroke();
      circ(c, 19 + sw * 0.3, 4, 7.4); fs(c, lg(c, 0, -3, 0, 11, pal.steelH, pal.steelD), 1.6); circ(c, -19 - sw * 0.3, 5, 6.8); fs(c, pal.steelD, 1.6);
      rr(c, -9, -26, 22, 15, 6); fs(c, lg(c, 0, -26, 0, -11, pal.steelH, pal.steel), 1.6);
      rr(c, -4, -21, 15, 4.4, 2); c.fillStyle = '#14101c'; c.fill();
      rr(c, -2.6, -20.2, 12, 2.6, 1.3); c.fillStyle = pal.visor; c.fill(); rr(c, -2, -19.8, 5, 1.2, 0.6); c.fillStyle = '#fff'; c.fill();
      poly(c, [-6, -26, -4, -31, -1, -26]); fs(c, pal.steelD, 1.2); poly(c, [7, -26, 9, -31, 11, -26]); fs(c, pal.steelD, 1.2);
    },
    goldy(c, f, pal) {                                                 // 황금 괴물: 동전 자루를 메고 도망가요
      const sw = f ? 2 : -2;
      rr(c, -5 + sw * 0.5, 6, 4, 6, 2); fs(c, '#7a4a18'); rr(c, 1 - sw * 0.5, 6, 4, 6, 2); fs(c, '#7a4a18');
      ell(c, -7, -1, 8, 8.4, -0.3); fs(c, lg(c, 0, -9, 0, 8, '#c9925a', '#8a5a2a'), 1.4);
      c.beginPath(); c.moveTo(-11, -7); c.quadraticCurveTo(-7, -11, -3, -8); c.lineWidth = 1.6; c.strokeStyle = '#5a3a18'; c.stroke();
      circ(c, -7, -1, 3.2); c.fillStyle = '#ffd23f'; c.fill(); c.font = 'bold 5px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#9a5a08'; c.fillText('G', -7, -0.8);
      ell(c, 2, 0, 6.6, 7.6); fs(c, lg(c, 0, -8, 0, 8, '#fff3a6', '#ffcf1a', '#d99a0a'), 1.4, '#7a4a08');
      circ(c, 3, -9, 6); fs(c, lg(c, 0, -15, 0, -3, '#fff3a6', '#ffcf1a'), 1.4, '#7a4a08');
      poly(c, [-2, -12, -6, -16, -1, -14]); fs(c, '#ffcf1a', 1.1, '#7a4a08'); poly(c, [7, -12, 10, -16, 8, -11]); fs(c, '#ffcf1a', 1.1, '#7a4a08');
      eyes(c, 4.6, -9.6, 4.4, 1.6, 1);
      c.beginPath(); c.arc(5.6, -6.2, 2, 0.2, Math.PI - 0.2); c.lineWidth = 1.1; c.strokeStyle = '#7a4a08'; c.stroke();
      star5(c, 9.5, -14, 2.2, 0.9, 4, 0); c.fillStyle = '#fff'; c.fill();
    },
    turret(c, f) {                                                     // 포탑 (기계 거미가 세워요)
      for (const s of [-1, 1]) { c.beginPath(); c.moveTo(0, 4); c.lineTo(s * 11, 13); c.lineWidth = 3.6; c.strokeStyle = INK; c.stroke(); c.lineWidth = 2; c.strokeStyle = '#8f9ab5'; c.stroke(); }
      c.beginPath(); c.moveTo(0, 4); c.lineTo(0, 14); c.lineWidth = 3.6; c.strokeStyle = INK; c.stroke(); c.lineWidth = 2; c.strokeStyle = '#6c7a9c'; c.stroke();
      rr(c, 2, -5.4, 15, 5, 2); fs(c, lg(c, 0, -5, 0, 0, '#c8d0e0', '#6c7a9c'), 1.3); rr(c, 15, -6.2, 3.6, 6.6, 1.2); fs(c, '#3a4462', 1.1);
      circ(c, 0, -1, 8.4); fs(c, lg(c, 0, -9, 0, 7, '#9aa5bd', '#4d5878'), 1.5);
      circ(c, 1.5, -2, 3.4); fs(c, rg(c, 1, -3, 0.4, 3.6, '#ffd0c8', f ? '#ff3d3d' : '#d02020', '#5a0a0a'), 1.1);
    },
    minieye(c, f) {                                                    // 작은 눈 (우주의 눈이 불러요)
      for (let i = 0; i < 4; i++) { const a = Math.PI * 0.35 + i * 0.32, w = (f ? 1 : -1) * (i % 2 ? 2 : -2); c.beginPath(); c.moveTo(Math.cos(a) * 6, Math.sin(a) * 6); c.quadraticCurveTo(Math.cos(a) * 9 + w, Math.sin(a) * 10, Math.cos(a) * 7 + w, Math.sin(a) * 13); c.lineWidth = 2.6; c.strokeStyle = INK; c.stroke(); c.lineWidth = 1.4; c.strokeStyle = '#a35cff'; c.stroke(); }
      circ(c, 0, -1, 8.4); fs(c, rg(c, -2, -3, 1, 9, '#ffffff', '#efe6ff', '#b9a2e8'), 1.5);
      circ(c, 2.4, -1, 4.2); fs(c, rg(c, 2.4, -1, 0.5, 4.4, '#7fe3ff', '#3d5bff', '#2a1f6a'), 1.1);
      circ(c, 3, -1, 1.8); c.fillStyle = '#0c0a16'; c.fill(); circ(c, 1.6, -2.4, 1); c.fillStyle = '#fff'; c.fill();
    },
  };
  MON.slimelet = (c, f, pal) => { c.save(); c.scale(0.62, 0.62); MON.slime(c, f, pal); c.restore(); };
  /** 챕터별 괴물 색 (1 앞 · 1 뒤 · 2 밤의 세계 · 3 멸망의 땅) */
  const BASE_PAL = { bat: '#7a5ad0', batD: '#3a2470', batW: '#5a3aa8', slime: '#5fd06a', slimeH: '#c8ffb5', slimeD: '#2f8a3e', bone: '#e8e2d6', cloth: '#5a3a6e', glow: '#7fe3ff', steel: '#8f98ad', steelH: '#d8dce8', steelD: '#4d5568', visor: '#ff4d5e' };
  const PAL = [
    { ...BASE_PAL, skin: '#9ccf72', skinD: '#6a9a4a', shirt: '#4f7fd0', shirtD: '#365ea0', body: '#8a66e0', bodyD: '#5b3eb0', wing: '#4a3290', spit: '#d7ff5a', hi: '#ff9a7a' },
    { ...BASE_PAL, skin: '#b5c39a', skinD: '#7f8f6c', shirt: '#b05050', shirtD: '#7e3434', body: '#c0455e', bodyD: '#82243a', wing: '#5a1a2a', spit: '#ffb03a', hi: '#ffb59a' },
    { ...BASE_PAL, skin: '#8fb8c8', skinD: '#5a8090', shirt: '#4a4a7a', shirtD: '#2f2f56', body: '#4aa0c0', bodyD: '#2a6080', wing: '#1f3a5a', spit: '#7fe3ff', hi: '#bfe9ff', slime: '#4fb8e8', slimeH: '#d0f4ff', slimeD: '#2a6aa0', eye: '#7fe3ff' },
    { ...BASE_PAL, skin: '#a8909a', skinD: '#6e5662', shirt: '#5a2a2a', shirtD: '#3a1414', body: '#5a3a4a', bodyD: '#2a1420', wing: '#1a0a14', spit: '#ff5a3a', hi: '#ff8a6a', eye: '#ff4d2e',
      bat: '#8a2a3a', batD: '#3a0a14', batW: '#5a1420', slime: '#d0453a', slimeH: '#ffb5a8', slimeD: '#7a1a14', cloth: '#3a1a1a', glow: '#ff4d2e', steel: '#6e6670', steelH: '#b0a8b4', steelD: '#38303a', visor: '#ffb03a' },
  ];
  const palOf = th => (th >= 20 ? PAL[3] : th >= 10 ? PAL[2] : PAL[th >= 5 ? 1 : 0]);
  const BPAL = { brute: [{ skin: '#8ea07e', skinD: '#5f7052' }, { skin: '#a08a8a', skinD: '#6e5656' }, { skin: '#7a90a8', skinD: '#4a5a70' }, { skin: '#8a6a6a', skinD: '#4a3434' }],
    spitter: [{ skin: '#c7dc4a', skinD: '#8aa020' }, { skin: '#e08a3a', skinD: '#a05518' }, { skin: '#4ac0b0', skinD: '#1f7a70' }, { skin: '#c04a3a', skinD: '#7a2014' }],
    bomber: [{ body: '#e0533c', bodyD: '#9a2618', hi: '#ff9a7a' }, { body: '#7a5ad0', bodyD: '#46308f', hi: '#c7b0ff' }, { body: '#3a8ad0', bodyD: '#1f4a8a', hi: '#9fd6ff' }, { body: '#3a2a2a', bodyD: '#140a0a', hi: '#ff7a3a' }] };
  const bpalIdx = th => (th >= 20 ? 3 : th >= 10 ? 2 : th >= 5 ? 1 : 0);
  const SIZE = { zombie: [30, 42, 4], runner: [36, 26, 0], brute: [46, 50, 0], spitter: [32, 32, 0], bomber: [30, 34, 1], bat: [36, 26, 1], slime: [32, 30, 1], slimelet: [22, 20, 1],
    skel: [34, 42, 4], tank: [52, 60, 2], goldy: [32, 36, 2], turret: [40, 36, 0], minieye: [28, 30, 0] };   // 그림 크기 · 아래로 내릴 양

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
    bat(c, f) {                                                        // 흡혈 박쥐 공작: 망토 같은 큰 날개 · 왕관
      const up = f ? -10 : 4;
      for (const s of [-1, 1]) {
        c.beginPath(); c.moveTo(s * 8, -10);
        c.quadraticCurveTo(s * 26, -30 + up, s * 52, -16 + up);
        c.lineTo(s * 45, -4 + up * 0.6); c.quadraticCurveTo(s * 40, -10 + up * 0.5, s * 36, 0 + up * 0.4); c.quadraticCurveTo(s * 30, -6 + up * 0.3, s * 25, 6 + up * 0.2); c.quadraticCurveTo(s * 19, 0, s * 14, 10); c.quadraticCurveTo(s * 10, 4, s * 6, 8);
        c.closePath(); fs(c, lg(c, 0, -30, 0, 10, '#6a3aa0', '#2a1050'), 1.8);
        for (const t of [0.35, 0.6, 0.82]) { c.beginPath(); c.moveTo(s * 8, -10); c.quadraticCurveTo(s * 40 * t, -26 * t + up * t, s * 52 * t + s * 4, (-16 + up) * t + 4); c.lineWidth = 1; c.strokeStyle = 'rgba(255,255,255,.18)'; c.stroke(); }
      }
      ell(c, 0, 4, 14, 18); fs(c, lg(c, 0, -14, 0, 22, '#4a2a6e', '#1e0e30'), 1.8);
      c.beginPath(); c.moveTo(-12, -6); c.quadraticCurveTo(0, 4, 12, -6); c.lineTo(10, -12); c.quadraticCurveTo(0, -4, -10, -12); c.closePath(); fs(c, '#c8243c', 1.4);
      circ(c, 2, -16, 11); fs(c, lg(c, 0, -27, 0, -5, '#7a5ad0', '#3a2470'), 1.8);
      poly(c, [-6, -22, -8, -36, -1, -25]); fs(c, '#5a3aa8', 1.4); poly(c, [10, -22, 12, -36, 5, -25]); fs(c, '#5a3aa8', 1.4);
      ell(c, 6, -17, 2.6, 3); c.fillStyle = '#ff2e4d'; c.fill(); ell(c, -1, -17, 2.4, 2.8); c.fill();
      circ(c, 6.6, -18, 0.9); c.fillStyle = '#fff'; c.fill(); circ(c, -0.4, -18, 0.8); c.fill();
      poly(c, [0, -10, 1.4, -6, 2.8, -10]); c.fillStyle = '#fff'; c.fill(); poly(c, [5, -10, 6.4, -6, 7.8, -10]); c.fill();
      poly(c, [-6, -26, -4, -33, -1, -28, 2, -35, 5, -28, 8, -33, 10, -26]); fs(c, lg(c, 0, -35, 0, -26, '#ffe27a', '#f2a91e'), 1.2, '#7a4a08');
    },
    witch(c, f) {                                                      // 서리 마녀: 뾰족 모자 · 얼음 지팡이
      const sw = f ? 2 : -2;
      c.beginPath(); c.moveTo(-8, -8); c.quadraticCurveTo(-22, 16, -18 + sw, 36); c.quadraticCurveTo(-8, 32, 0, 38 - sw); c.quadraticCurveTo(8, 32, 16 - sw, 36); c.quadraticCurveTo(18, 14, 10, -8); c.closePath(); fs(c, lg(c, 0, -8, 0, 38, '#5a8ad8', '#24306a'), 1.8);
      for (const y of [16, 26]) { c.beginPath(); c.moveTo(-16, y); c.quadraticCurveTo(0, y + 4, 15, y); c.lineWidth = 1.2; c.strokeStyle = 'rgba(200,235,255,.5)'; c.stroke(); }
      circ(c, 2, -16, 10); fs(c, lg(c, 0, -26, 0, -6, '#e8f4ff', '#b5cde8'), 1.6);
      c.beginPath(); c.moveTo(-10, -12); c.quadraticCurveTo(-14, 2, -10, 10); c.lineTo(-6, -2); c.closePath(); fs(c, '#dfe8ff', 1.2);
      ell(c, 6, -17, 1.8, 2.2); c.fillStyle = '#3d9bff'; c.fill(); ell(c, 0.5, -17, 1.7, 2.1); c.fill();
      circ(c, 6.3, -17.6, 0.7); c.fillStyle = '#fff'; c.fill();
      c.beginPath(); c.arc(4, -11.5, 2.2, 0.3, Math.PI - 0.3); c.lineWidth = 1; c.strokeStyle = INK; c.stroke();
      ell(c, 2, -24, 17, 4.4, -0.08); fs(c, '#2f3a7a', 1.6);
      c.beginPath(); c.moveTo(-9, -25); c.quadraticCurveTo(-2, -40, 6 + sw * 0.5, -52); c.quadraticCurveTo(8, -38, 13, -25); c.closePath(); fs(c, lg(c, 0, -52, 0, -25, '#4a5ad0', '#2f3a7a'), 1.6);
      rr(c, -8, -29, 20, 3.4, 1.4); c.fillStyle = '#9fd6ff'; c.fill();
      c.save(); c.translate(20, 4); c.rotate(0.12);
      rr(c, -1.6, -30, 3.2, 52, 1.4); fs(c, '#c8d8ee', 1.2);
      poly(c, [0, -44, 6, -34, 0, -26, -6, -34]); fs(c, lg(c, 0, -44, 0, -26, '#ffffff', '#7fe3ff', '#3d9bff'), 1.4, '#1e4a8a');
      shine(c, -1.4, -37, 1.4, 2.4, 0.8);
      c.restore();
      rr(c, 12, -2, 9, 4, 2); fs(c, '#e8f4ff', 1.1);
    },
    worm(c, f) {                                                       // 모래 지렁이 (머리 · 몸은 따로 이어 그려요)
      const o = f ? 1.06 : 0.96;
      ell(c, -6, 0, 26, 24); fs(c, lg(c, 0, -24, 0, 24, '#e0b070', '#a87038', '#6a4018'), 2);
      for (const r of [10, 18]) { c.beginPath(); c.ellipse(-6, 0, r + 6, r + 4, 0, -1.2, 1.2); c.lineWidth = 1.6; c.strokeStyle = 'rgba(90,50,20,.35)'; c.stroke(); }
      ell(c, 12, 0, 13 * o, 16 * o); fs(c, '#3a1414', 1.8);
      for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU; poly(c, [12 + Math.cos(a) * 13 * o, Math.sin(a) * 16 * o, 12 + Math.cos(a + 0.2) * 7, Math.sin(a + 0.2) * 9, 12 + Math.cos(a + 0.4) * 13 * o, Math.sin(a + 0.4) * 16 * o]); fs(c, '#f4ecd8', 0.9); }
      circ(c, 12, 0, 4); c.fillStyle = '#ff6a3a'; c.fill(); circ(c, 12, 0, 1.8); c.fillStyle = '#ffd23f'; c.fill();
      for (const [x, y] of [[-14, -14], [-2, -19], [-18, 8]]) { circ(c, x, y, 2.2); c.fillStyle = 'rgba(255,240,200,.35)'; c.fill(); }
    },
    knight(c, f) {                                                     // 해골 기사: 검은 갑옷 · 큰 칼 · 방패
      const sw = f ? 2 : -2;
      rr(c, -12 + sw * 0.4, 16, 10, 18, 4); fs(c, lg(c, 0, 16, 0, 34, '#5a5a70', '#2a2a3a'), 1.6); rr(c, 2 - sw * 0.4, 16, 10, 18, 4); fs(c, lg(c, 0, 16, 0, 34, '#5a5a70', '#2a2a3a'), 1.6);
      c.beginPath(); c.moveTo(-14, -14); c.quadraticCurveTo(-30, 8, -24 + sw, 30); c.lineTo(-6, 22); c.closePath(); fs(c, '#7a1a2a', 1.6);
      blob(c, [-20, -6, -16, -22, 0, -26, 16, -22, 20, -6, 16, 18, 0, 22, -16, 18]); fs(c, lg(c, 0, -26, 0, 22, '#6a6a86', '#3a3a50', '#1e1e2a'), 2);
      c.beginPath(); c.moveTo(-12, -6); c.quadraticCurveTo(0, 0, 12, -6); c.moveTo(-10, 6); c.quadraticCurveTo(0, 11, 10, 6); c.lineWidth = 1.6; c.strokeStyle = 'rgba(255,255,255,.18)'; c.stroke();
      circ(c, 0, -10, 3.6); c.fillStyle = '#ff3d5c'; c.fill();
      c.save(); c.translate(-20, 4); rr(c, -10, -14, 20, 26, 8); fs(c, lg(c, 0, -14, 0, 12, '#8a8aa6', '#4a4a64'), 1.6); poly(c, [0, -8, 6, 0, 0, 8, -6, 0]); fs(c, '#c8243c', 1.2); c.restore();
      circ(c, 3, -32, 11); fs(c, lg(c, 0, -43, 0, -21, '#ffffff', '#d8d0c4'), 1.6);
      rr(c, -3, -27, 12, 5, 2); fs(c, '#d8d0c4', 1.3);
      ell(c, 7.5, -33, 2.8, 3.2); c.fillStyle = '#1b1b2a'; c.fill(); ell(c, 0, -33, 2.6, 3); c.fill();
      circ(c, 7.8, -33.4, 1.3); c.fillStyle = '#7fe3ff'; c.fill(); circ(c, 0.3, -33.4, 1.2); c.fill();
      c.beginPath(); c.moveTo(-9, -34); c.quadraticCurveTo(-1, -46, 15, -36); c.lineTo(15, -40); c.quadraticCurveTo(0, -52, -10, -38); c.closePath(); fs(c, '#4a4a64', 1.4);
      poly(c, [-8, -40, -18, -54, -6, -44]); fs(c, '#e8e2d6', 1.3); poly(c, [12, -40, 22, -54, 10, -44]); fs(c, '#e8e2d6', 1.3);
      c.save(); c.translate(22, 0); c.rotate(-0.5 + (f ? 0.06 : 0));
      rr(c, -2.4, 6, 4.8, 12, 1.6); fs(c, '#4a2a1a', 1.2); rr(c, -8, 3, 16, 3.6, 1.6); fs(c, '#c8a040', 1.2);
      poly(c, [-3.6, 3, -3.6, -46, 0, -54, 3.6, -46, 3.6, 3]); fs(c, lg(c, -4, 0, 4, 0, '#f4f7ff', '#8f98ad'), 1.5);
      c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -46); c.lineWidth = 0.8; c.strokeStyle = 'rgba(80,120,200,.6)'; c.stroke();
      c.restore();
    },
    eye(c, f) {                                                        // 우주의 눈 (눈동자는 판에서 주인공 쪽으로 따로 그려요)
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * TAU + 0.2, w = (f ? 1 : -1) * (i % 2 ? 5 : -5), x0 = Math.cos(a) * 30, y0 = Math.sin(a) * 30;
        c.beginPath(); c.moveTo(x0, y0); c.bezierCurveTo(Math.cos(a) * 40 + w, Math.sin(a) * 40 - w, Math.cos(a) * 44 - w, Math.sin(a) * 46 + w, Math.cos(a) * 50 + w, Math.sin(a) * 50);
        c.lineWidth = 7; c.strokeStyle = INK; c.stroke(); c.lineWidth = 4.6; c.strokeStyle = '#6a3ab0'; c.stroke(); c.lineWidth = 1.6; c.strokeStyle = '#b48aff'; c.stroke();
      }
      circ(c, 0, 0, 33); fs(c, rg(c, -10, -12, 4, 36, '#ffffff', '#f0e8ff', '#b9a2e8', '#6a4ab0'), 2.2);
      for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU + 0.5; c.beginPath(); c.moveTo(Math.cos(a) * 30, Math.sin(a) * 30); c.quadraticCurveTo(Math.cos(a + 0.2) * 22, Math.sin(a + 0.2) * 22, Math.cos(a + 0.05) * 16, Math.sin(a + 0.05) * 16); c.lineWidth = 0.9; c.strokeStyle = 'rgba(200,40,80,.45)'; c.stroke(); }
      shine(c, -13, -15, 7, 4, 0.55);
    },
  };
  const BSIZE = { king: [76, 92, 4], queen: [84, 84, 2], spider: [96, 76, 0], golem: [84, 90, 6], reaper: [96, 104, 0], bat: [120, 84, 6], witch: [72, 108, 6], worm: [72, 64, 0], knight: [96, 116, 6], eye: [116, 116, 0] };
  /** 우주의 눈 눈동자 (판에서 주인공 쪽을 봐요) */
  function eyeIris(k) { return spr(k, 40, 40, c => { circ(c, 0, 0, 15); fs(c, rg(c, 0, 0, 2, 15, '#ffffff', '#7fe3ff', '#3d5bff', '#2a1f6a'), 1.8); for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; c.beginPath(); c.moveTo(Math.cos(a) * 7, Math.sin(a) * 7); c.lineTo(Math.cos(a) * 13, Math.sin(a) * 13); c.lineWidth = 0.8; c.strokeStyle = 'rgba(255,255,255,.35)'; c.stroke(); } circ(c, 0, 0, 6.4); c.fillStyle = '#0c0a16'; c.fill(); circ(c, -3.6, -4, 2.4); c.fillStyle = '#fff'; c.fill(); }); }
  /** 모래 지렁이 몸 마디 */
  function wormSeg(k, r) { return spr(k, r * 2.4, r * 2.4, c => { circ(c, 0, 0, r); fs(c, rg(c, -r * 0.3, -r * 0.4, r * 0.1, r, '#f0c890', '#c08040', '#7a4a1a'), 1.8); c.beginPath(); c.arc(0, 0, r * 0.7, -2.4, -0.7); c.lineWidth = 1.2; c.strokeStyle = 'rgba(255,240,200,.45)'; c.stroke(); for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; poly(c, [Math.cos(a) * r, Math.sin(a) * r, Math.cos(a + 0.18) * (r + 4), Math.sin(a + 0.18) * (r + 4), Math.cos(a + 0.36) * r, Math.sin(a + 0.36) * r]); fs(c, '#e8d8b8', 0.9); } }); }

  /* ═════════ 소환수 (f: 0 · 1) ═════════ */
  const PET = {
    cat(c, f) {                                                        // 냥냥 고양이 (주황 줄무늬)
      const sw = f ? 2.4 : -2.4;
      c.beginPath(); c.moveTo(-8, -2); c.quadraticCurveTo(-15, -6 + sw * 0.4, -14, -13); c.lineWidth = 3.4; c.strokeStyle = INK; c.stroke(); c.lineWidth = 2; c.strokeStyle = '#f0a040'; c.stroke();
      for (const x of [-6 + sw * 0.4, -2 - sw * 0.4, 3 + sw * 0.4, 6.5 - sw * 0.4]) { rr(c, x - 1.3, 2, 2.6, 6, 1.2); fs(c, '#f0a040', 1); }
      ell(c, -1, 0, 9, 5.4); fs(c, lg(c, 0, -5, 0, 5, '#ffc070', '#e08a2a'), 1.4);
      for (const x of [-5, -1.5, 2]) { c.beginPath(); c.moveTo(x, -5); c.lineTo(x + 1, -1.5); c.lineWidth = 1.2; c.strokeStyle = '#b05a14'; c.stroke(); }
      circ(c, 8, -4, 5.6); fs(c, lg(c, 0, -10, 0, 1, '#ffc070', '#e08a2a'), 1.4);
      poly(c, [4, -7.5, 4.4, -12, 7.2, -9]); fs(c, '#ffc070', 1.1); poly(c, [9, -9, 11.4, -12.4, 12, -7.6]); fs(c, '#ffc070', 1.1);
      ell(c, 9.6, -4.6, 1, 1.4); c.fillStyle = INK; c.fill(); ell(c, 6.6, -4.6, 0.9, 1.3); c.fill();
      circ(c, 11.2, -2.6, 0.9); c.fillStyle = '#ff8aa0'; c.fill();
      c.beginPath(); c.moveTo(12, -2); c.lineTo(15.5, -2.8); c.moveTo(12, -1.2); c.lineTo(15.5, -0.4); c.lineWidth = 0.5; c.strokeStyle = '#fff'; c.stroke();
    },
    leopard(c, f) {                                                    // 눈표범 (하얀 털 · 얼음 무늬)
      const sw = f ? 3 : -3;
      c.beginPath(); c.moveTo(-11, -2); c.quadraticCurveTo(-20, 2 + sw * 0.4, -19, -10); c.lineWidth = 4.4; c.strokeStyle = INK; c.stroke(); c.lineWidth = 2.8; c.strokeStyle = '#e8f0f8'; c.stroke();
      for (const x of [-8 + sw * 0.5, -3 - sw * 0.5, 4 + sw * 0.5, 8.5 - sw * 0.5]) { rr(c, x - 1.6, 2, 3.2, 7.4, 1.4); fs(c, '#e8f0f8', 1.1); }
      ell(c, -1.5, -0.5, 12, 6.4); fs(c, lg(c, 0, -7, 0, 6, '#ffffff', '#c8d8e8'), 1.5);
      for (const [x, y] of [[-8, -2], [-4, -4], [0, -1.6], [4, -3.6], [-6, 2]]) { circ(c, x, y, 1.3); c.fillStyle = '#5a7a9a'; c.fill(); circ(c, x, y, 0.6); c.fillStyle = '#9fd6ff'; c.fill(); }
      circ(c, 11, -5, 6.4); fs(c, lg(c, 0, -12, 0, 1, '#ffffff', '#c8d8e8'), 1.5);
      poly(c, [7, -9, 7.6, -13.4, 10.4, -10.4]); fs(c, '#e8f0f8', 1.1); poly(c, [12, -10.6, 14.6, -13.6, 15, -8.6]); fs(c, '#e8f0f8', 1.1);
      ell(c, 13, -5.6, 1.1, 1.4); c.fillStyle = '#3d9bff'; c.fill(); ell(c, 9.6, -5.6, 1, 1.3); c.fill();
      circ(c, 15.4, -3.2, 1); c.fillStyle = '#ff8aa0'; c.fill();
    },
    bird(c, f, dark) {                                                 // 흰 새 · 검은 새
      const up = f ? -6 : 4, b1 = dark ? '#3a3a52' : '#ffffff', b2 = dark ? '#14141f' : '#c8d4e8', ink = dark ? '#05050a' : INK;
      for (const s of [-1, 1]) { c.beginPath(); c.moveTo(-1, -1); c.quadraticCurveTo(s * 3 - 2, -9 + up, s * 4 - 9, -7 + up); c.quadraticCurveTo(s * 2 - 5, -2 + up * 0.4, -1, 2); c.closePath(); fs(c, lg(c, 0, -9, 0, 2, b1, b2), 1.2, ink); }
      ell(c, 0, 0, 8, 4.6); fs(c, lg(c, 0, -5, 0, 5, b1, b2), 1.3, ink);
      poly(c, [-7, -1, -12, -3.6, -11, 1, -12, 3, -7, 2]); fs(c, b2, 1.1, ink);
      circ(c, 6, -2.4, 3.6); fs(c, b1, 1.2, ink);
      poly(c, [9, -2.6, 12.6, -1.4, 9, -0.6]); fs(c, '#ffb02e', 0.9, ink);
      circ(c, 7.2, -3.2, 0.9); c.fillStyle = dark ? '#ff4d5e' : INK; c.fill();
    },
    dragon(c, f) {                                                     // 아기 용 (히든)
      const up = f ? -5 : 3;
      for (const s of [-1, 1]) { c.beginPath(); c.moveTo(-2, -4); c.quadraticCurveTo(s * 4 - 6, -16 + up, s * 6 - 14, -12 + up); c.lineTo(s * 4 - 10, -7 + up * 0.5); c.quadraticCurveTo(-6, -4, -2, -1); c.closePath(); fs(c, lg(c, 0, -16, 0, -1, '#ffb05a', '#e0602a'), 1.2); }
      c.beginPath(); c.moveTo(-6, 2); c.quadraticCurveTo(-14, 6, -16, 0); c.lineWidth = 3.6; c.strokeStyle = INK; c.stroke(); c.lineWidth = 2.2; c.strokeStyle = '#4fc06a'; c.stroke();
      poly(c, [-16, 0, -19, -2.6, -18.4, 2]); fs(c, '#ffb05a', 0.9);
      ell(c, -1, 1, 7.4, 6); fs(c, lg(c, 0, -5, 0, 7, '#8ae08a', '#3f9a4a'), 1.4);
      ell(c, 0, 3, 4.4, 3.4); c.fillStyle = '#ffe9a6'; c.fill();
      circ(c, 6, -5, 5.6); fs(c, lg(c, 0, -11, 0, 1, '#8ae08a', '#3f9a4a'), 1.4);
      rr(c, 7, -5, 7, 4.2, 2); fs(c, '#7ad07a', 1.2);
      poly(c, [3, -9.6, 1.6, -14, 5, -10.6]); fs(c, '#ffe9a6', 1); poly(c, [6.6, -10.4, 7, -14.6, 9, -10]); fs(c, '#ffe9a6', 1);
      circ(c, 7.6, -6.4, 1.6); c.fillStyle = '#fff'; c.fill(); circ(c, 8.1, -6.4, 0.9); c.fillStyle = INK; c.fill();
      circ(c, 12.6, -3.6, 0.6); c.fillStyle = '#2a5a2a'; c.fill();
    },
  };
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
    S.sawE = spr(k, 36, 36, c => { circ(c, 0, 0, 17); c.fillStyle = rg(c, 0, 0, 8, 17, 'rgba(255,90,60,.45)', 'rgba(255,90,60,0)'); c.fill(); c.beginPath(); for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU, r = i % 2 ? 11 : 14.5; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); fs(c, lg(c, 0, -14, 0, 14, '#ffe0d0', '#e06a4a'), 1.4);
      circ(c, 0, 0, 4.2); fs(c, '#5b2a28', 1.2); circ(c, 0, 0, 1.6); c.fillStyle = '#ffd23f'; c.fill(); });
    S.drone = spr(k, 22, 22, c => { circ(c, 0, 0, 8.6); fs(c, rg(c, -2, -2, 1, 9, '#e9fdff', '#4fd1ff', '#1e6fa8'), 1.4); circ(c, 0, 0, 3.4); fs(c, '#fff', 1); ell(c, 0, 0, 10.6, 3.6, 0.4); c.lineWidth = 1.4; c.strokeStyle = 'rgba(255,255,255,.8)'; c.stroke(); });
    S.droneE = spr(k, 28, 28, c => { circ(c, 0, 0, 11); fs(c, rg(c, -2, -2, 1, 11, '#fff8d0', '#ffcf4d', '#b5790a'), 1.6); circ(c, 0, 0, 4.4); fs(c, '#fff', 1.1); ell(c, 0, 0, 13.4, 4.6, 0.4); c.lineWidth = 1.6; c.strokeStyle = 'rgba(255,255,255,.85)'; c.stroke(); });
    S.droneF = spr(k, 30, 30, c => { for (const s of [-1, 1]) { rr(c, s * 10 - 3, -2.6, 6, 5.2, 1.6); fs(c, '#e8ecf4', 1.1); rr(c, s * 10 - 1, -1.2, 2, 2.4, 0.6); c.fillStyle = '#ff5a5a'; c.fill(); } circ(c, 0, 0, 9.6); fs(c, rg(c, -2, -2, 1, 10, '#ffd0c8', '#ff4d5e', '#8a1020'), 1.6); circ(c, 0, 0, 3.8); fs(c, '#ffe27a', 1.1); });
    S.orb = spr(k, 18, 18, c => { circ(c, 0, 0, 8); c.fillStyle = rg(c, 0, 0, 1, 8, 'rgba(255,255,255,1)', 'rgba(150,120,255,.75)', 'rgba(90,60,220,0)'); c.fill(); circ(c, 0, 0, 3.6); fs(c, rg(c, -1, -1, 0.3, 3.6, '#ffffff', '#c8b0ff'), 0.9, '#5b2aa8'); });
    S.orbE = spr(k, 22, 22, c => { circ(c, 0, 0, 10); c.fillStyle = rg(c, 0, 0, 1, 10, 'rgba(255,255,255,1)', 'rgba(255,220,120,.75)', 'rgba(255,160,40,0)'); c.fill(); star5(c, 0, 0, 5.4, 2.4); fs(c, '#fff6c0', 1, '#b5790a'); });
    S.star = spr(k, 14, 14, c => { star5(c, 0, 0, 6.4, 1.8, 4, 0); fs(c, lg(c, -6, -6, 6, 6, '#f4f7ff', '#8f98ad'), 1.1); circ(c, 0, 0, 1.4); c.fillStyle = INK; c.fill(); });
    S.starE = spr(k, 16, 16, c => { star5(c, 0, 0, 7.4, 2, 4, 0); fs(c, lg(c, -6, -6, 6, 6, '#e9fdff', '#4fd1ff'), 1.1, '#1e4a8a'); circ(c, 0, 0, 1.6); c.fillStyle = '#fff'; c.fill(); });
    S.axe = spr(k, 26, 26, c => { rr(c, -1.4, -11, 2.8, 22, 1.2); fs(c, '#8a5a32', 1.1); for (const s of [-1, 1]) { c.beginPath(); c.moveTo(1.4 * s, -9); c.quadraticCurveTo(11 * s, -12, 10 * s, -1); c.quadraticCurveTo(6 * s, -4, 1.4 * s, -3); c.closePath(); fs(c, lg(c, 0, -12, 0, 0, '#f4f7ff', '#9aa5bd'), 1.3); } });
    S.scythe = spr(k, 34, 34, c => { circ(c, 0, 0, 15); c.fillStyle = rg(c, 0, 0, 4, 15, 'rgba(180,90,255,.35)', 'rgba(120,40,200,0)'); c.fill(); rr(c, -1.4, -6, 2.8, 18, 1.2); fs(c, '#3a2a4a', 1.1); c.beginPath(); c.moveTo(0, -6); c.quadraticCurveTo(-14, -16, -15, 2); c.quadraticCurveTo(-11, -9, 0, -2); c.closePath(); fs(c, lg(c, -14, -10, 0, -4, '#e8d8ff', '#8a5ad0'), 1.3); });
    S.cross = spr(k, 24, 24, c => { for (const a of [0, Math.PI / 2]) { c.save(); c.rotate(a); rr(c, -10, -2.6, 20, 5.2, 2.4); fs(c, lg(c, 0, -3, 0, 3, '#e9fdff', '#9fc4e8'), 1.2); c.restore(); } circ(c, 0, 0, 3.4); fs(c, '#3d9bff', 1); });
    S.crossE = spr(k, 28, 28, c => { circ(c, 0, 0, 13); c.fillStyle = rg(c, 0, 0, 4, 13, 'rgba(255,220,120,.4)', 'rgba(255,200,80,0)'); c.fill(); for (const a of [0, Math.PI / 2]) { c.save(); c.rotate(a); rr(c, -11, -2.8, 22, 5.6, 2.6); fs(c, lg(c, 0, -3, 0, 3, '#fff6c0', '#ffcf4d'), 1.2, '#7a4a08'); c.restore(); } circ(c, 0, 0, 3.6); fs(c, '#ff4d6d', 1); });
    S.fireball = spr(k, 22, 14, c => { ell(c, -3, 0, 9, 4.4); c.fillStyle = rg(c, 2, 0, 1, 9, 'rgba(255,255,200,1)', 'rgba(255,140,40,.8)', 'rgba(255,60,20,0)'); c.fill(); circ(c, 3, 0, 3.6); c.fillStyle = '#fff3a6'; c.fill(); });
    // 적 탄
    const orb = (c1, c2, r) => spr(k, r * 3, r * 3, c => { circ(c, 0, 0, r * 1.25); c.fillStyle = rg(c, 0, 0, r * 0.3, r * 1.25, c1, c2, 'rgba(0,0,0,0)'); c.fill(); circ(c, 0, 0, r * 0.8); fs(c, c1, 1, 'rgba(30,20,40,.7)'); circ(c, -r * 0.25, -r * 0.25, r * 0.32); c.fillStyle = 'rgba(255,255,255,.85)'; c.fill(); });
    S.eb = { o: orb('#ffb03a', 'rgba(255,90,40,.55)', 6), p: orb('#c77dff', 'rgba(140,60,220,.55)', 6), g: orb('#c8ff4a', 'rgba(120,200,30,.5)', 6), f: orb('#ffd23f', 'rgba(255,100,20,.55)', 6), F: orb('#ff7a1a', 'rgba(255,60,10,.6)', 14),
      e: orb('#ff7ad8', 'rgba(220,60,200,.55)', 6), r: orb('#c8a070', 'rgba(140,90,40,.5)', 7) };
    S.eb.S = spr(k, 22, 22, c => { circ(c, 0, 0, 9); c.fillStyle = 'rgba(160,80,255,.35)'; c.fill(); circ(c, 0, -1, 6.4); fs(c, '#e8e2f4', 1.2); rr(c, -3.6, 3, 7.2, 3.4, 1.4); fs(c, '#e8e2f4', 1); circ(c, -2.4, -1.4, 1.8); c.fillStyle = '#5a2a9a'; c.fill(); circ(c, 2.4, -1.4, 1.8); c.fill(); });
    // 해골 화살 (v16.1): 크고 밝게 — 빨간 빛 · 하얀 꼬리 · 검은 테두리라서 어느 바닥에서도 잘 보여요
    S.eb.a = spr(k, 36, 18, c => {
      c.lineJoin = 'round';
      ell(c, -1, 0, 17, 6.4); c.fillStyle = rg(c, 5, 0, 1, 17, 'rgba(255,90,60,.8)', 'rgba(255,40,40,.38)', 'rgba(255,0,0,0)'); c.fill();
      poly(c, [-17, -1, 3, -2, 3, 2, -17, 1]); c.fillStyle = lg(c, -17, 0, 3, 0, 'rgba(255,230,210,0)', 'rgba(255,245,235,.8)'); c.fill();
      rr(c, -10, -1.5, 17, 3, 1.5); fs(c, '#fff1dc', 1.1, '#2a0808');
      poly(c, [5.4, -4.8, 14, 0, 5.4, 4.8, 7.4, 0]); fs(c, '#ff3048', 1.2, '#2a0808');
      poly(c, [7.6, -1.7, 12.2, 0, 7.6, 1.7]); c.fillStyle = '#fff'; c.fill();
      for (const y of [-1, 1]) { poly(c, [-9.5, 1.5 * y, -14.5, 5.4 * y, -6.5, 1.5 * y]); fs(c, '#ff3048', 1, '#2a0808'); }
    });
    S.eb.i = spr(k, 18, 10, c => { poly(c, [-7, 0, -2, -3.4, 7.6, 0, -2, 3.4]); fs(c, lg(c, -7, 0, 8, 0, 'rgba(160,220,255,.6)', '#ffffff'), 1, '#3d7ad8'); });
    S.eb.W = spr(k, 22, 28, c => { c.beginPath(); c.arc(-4, 0, 11, -1.15, 1.15); c.arc(-8, 0, 8.4, 1.15, -1.15, true); c.closePath(); fs(c, 'rgba(200,90,255,.8)', 1.2, '#3a0a5a'); });
    return S;
  }
  /* ═════════ 줍는 것 (생존 특공대만) ═════════ */
  function picks2(k) {
    const P = {};
    P.clock = spr(k, 16, 17, c => { circ(c, 0, 1, 6.2); fs(c, lg(c, 0, -5, 0, 7, '#e9fdff', '#7fc8ff'), 1.1, '#1e4a8a'); circ(c, 0, 1, 4.4); c.fillStyle = '#ffffff'; c.fill(); c.beginPath(); c.moveTo(0, 1); c.lineTo(0, -2.2); c.moveTo(0, 1); c.lineTo(2.4, 2); c.lineWidth = 0.9; c.strokeStyle = INK; c.stroke(); rr(c, -1.4, -7, 2.8, 2.4, 0.6); fs(c, '#7fc8ff', 0.8, '#1e4a8a');
      for (const [x, y] of [[-6, -4], [6, -4]]) { poly(c, [x - 1.4, y, x, y - 2.4, x + 1.4, y, x, y + 2.4]); c.fillStyle = '#ffffff'; c.fill(); } });
    P.star = spr(k, 17, 17, c => { star5(c, 0, 0.4, 7.4, 3.2); fs(c, lg(c, -6, -7, 6, 7, '#fff6a6', '#ff9ad8', '#7fe3ff'), 1.1, '#7a4a08'); shine(c, -2, -2.6, 1.6, 1, 0.7); });
    P.gchest = spr(k, 26, 23, c => { c.scale(0.82, 0.82); rr(c, -14, -4, 28, 16, 3); fs(c, lg(c, 0, -4, 0, 12, '#ffe27a', '#b5790a'), 1.6, '#5a3a08'); c.beginPath(); c.moveTo(-14, -3); c.quadraticCurveTo(-14, -14, 0, -14); c.quadraticCurveTo(14, -14, 14, -3); c.closePath(); fs(c, lg(c, 0, -14, 0, -3, '#fff3a6', '#ffcf1a'), 1.6, '#5a3a08');
      for (const x of [-9, 9]) { rr(c, x - 1.8, -13.4, 3.6, 25, 1); fs(c, '#ff4d6d', 1, '#5a3a08'); } rr(c, -3.6, -6, 7.2, 8, 1.6); fs(c, '#ffffff', 1.2, '#5a3a08'); circ(c, 0, -1.4, 1.3); c.fillStyle = INK; c.fill(); });
    return P;
  }
  /* ═════════ 손에 드는 합체 주무기 ═════════ */
  const HAND = {
    f_rail(c) { rr(c, -4, -3.2, 24, 6.4, 2.6); fs(c, lg(c, 0, -3, 0, 3, '#e9fdff', '#7f98c8')); for (const x of [4, 9, 14]) { rr(c, x, -4.2, 2.6, 8.4, 1); fs(c, '#3d9bff', 0.9); } rr(c, 18, -1.6, 6, 3.2, 1.4); c.fillStyle = '#7fe3ff'; c.fill(); rr(c, -2, 2, 4.4, 5.6, 1.4); fs(c, '#3d4767', 1.1); },
    f_dragon(c) { circ(c, -3, 3, 5); fs(c, lg(c, 0, -2, 0, 8, '#ff8a5a', '#c8243c'), 1.2); rr(c, 0, -3, 15, 5.4, 2); fs(c, lg(c, 0, -3, 0, 2.4, '#8a92a8', '#4a5068')); poly(c, [15, -4.4, 21, -6, 21, 4, 15, 2.6]); fs(c, '#5b6378', 1.1); ell(c, 23, -1, 2.4, 3.4); c.fillStyle = '#ffb02e'; c.fill(); },
    f_dance(c) { for (const [a, col] of [[-0.25, '#9fffd0'], [0.25, '#7fe3ff']]) { c.save(); c.rotate(a); rr(c, -3, -1.8, 7, 3.6, 1.4); fs(c, '#4a5170', 1.1); rr(c, 5, -1.3, 20, 2.6, 1.3); c.fillStyle = 'rgba(90,230,255,.45)'; c.fill(); rr(c, 5.4, -0.7, 19.2, 1.4, 0.7); c.fillStyle = col; c.fill(); c.restore(); } },
    f_carpet(c) { rr(c, -5, -4.4, 21, 8.8, 3.4); fs(c, lg(c, 0, -4.4, 0, 4.4, '#ffb05a', '#c8602a')); for (const x of [-1, 5, 11]) { circ(c, x, -5.4, 2.4); fs(c, '#3a3a52', 1); } rr(c, 15, -5, 4.4, 10, 1.6); fs(c, '#2e2a2c', 1.1); rr(c, 0, 3, 4, 5, 1.2); fs(c, '#2e2a2c', 1); },
  };
  /** 히든 무기 제단 (맵 오른쪽 아래 구석) */
  function altar(k, on) {
    return spr(k, 110, 110, c => {
      ell(c, 0, 18, 46, 18); c.fillStyle = 'rgba(10,8,20,.35)'; c.fill();
      for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; poly(c, [Math.cos(a) * 34, 14 + Math.sin(a) * 13, Math.cos(a + 0.18) * 42, 14 + Math.sin(a + 0.18) * 16, Math.cos(a + 0.36) * 34, 14 + Math.sin(a + 0.36) * 13]); c.fillStyle = on ? 'rgba(255,207,77,.55)' : 'rgba(120,120,140,.35)'; c.fill(); }
      ell(c, 0, 12, 30, 12); fs(c, lg(c, 0, 0, 0, 24, '#8a8aa0', '#4a4a5e'), 1.8);
      ell(c, 0, 6, 26, 9.6); fs(c, lg(c, 0, -4, 0, 16, '#b5b5c8', '#6a6a80'), 1.6);
      c.beginPath(); for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; c.moveTo(Math.cos(a) * 18, 6 + Math.sin(a) * 6.4); c.lineTo(Math.cos(a + 2.1) * 18, 6 + Math.sin(a + 2.1) * 6.4); } c.lineWidth = 1.2; c.strokeStyle = on ? '#ffcf4d' : 'rgba(255,255,255,.25)'; c.stroke();
      rr(c, -8, -18, 16, 24, 3); fs(c, lg(c, 0, -18, 0, 6, '#a0a0b8', '#5a5a70'), 1.6);
      if (on) { poly(c, [0, -46, 9, -32, 0, -18, -9, -32]); fs(c, lg(c, 0, -46, 0, -18, '#ffffff', '#ffcf4d', '#ff7a1a'), 1.6, '#7a4a08'); shine(c, -2.6, -36, 2, 3.4, 0.8); }
    });
  }

  /* ═════════ 바닥 (테마 30가지 · 챕터 1 · 2 밤의 세계 · 3 멸망의 땅) ═════════ */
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
    // 챕터 2 — 밤의 세계
    { n: '달빛 묘지', base: '#2f3d48', b2: '#2a3742', deco: 'grave', c1: '#6a8ab0', c2: '#1a2230' },
    { n: '얼음 성', base: '#a8c8e0', b2: '#9cbcd6', deco: 'icecastle', c1: '#bfe9ff', c2: '#3a6a9a' },
    { n: '모래 폭풍', base: '#c99a5a', b2: '#bd8e50', deco: 'storm', c1: '#f0c070', c2: '#8a5a2a' },
    { n: '해골 성채', base: '#4a4550', b2: '#423d48', deco: 'bone', c1: '#a8a0b0', c2: '#2a2430' },
    { n: '별의 정원', base: '#2b2a52', b2: '#26254a', deco: 'starry', c1: '#8a8aff', c2: '#1a1838' },
    { n: '버섯 숲', base: '#3a5a3a', b2: '#345234', deco: 'mush', c1: '#ff7a8a', c2: '#2a3a2a' },
    { n: '심해 동굴', base: '#1f4552', b2: '#1c3f4b', deco: 'deep', c1: '#3ad0c8', c2: '#0e2430' },
    { n: '폭풍 고원', base: '#5a6a5a', b2: '#526252', deco: 'plateau', c1: '#a8c0a8', c2: '#2a3a3a' },
    { n: '고대 유적', base: '#8a7a5a', b2: '#7f7052', deco: 'ruin', c1: '#e0c890', c2: '#5a4a2a' },
    { n: '혼돈의 문', base: '#241a34', b2: '#20172f', deco: 'chaos', c1: '#d05aff', c2: '#140a20' },
    // 챕터 3 — 멸망의 땅
    { n: '불타는 도시', base: '#3a2a28', b2: '#33241f', deco: 'street', c1: '#ff7a3a', c2: '#2a1410', ember: 1 },
    { n: '썩은 숲', base: '#3a3326', b2: '#342e22', deco: 'leaves', c1: '#9a8a3a', c2: '#2a2414', leaf: ['#6a5a2a', '#5a2a3a', '#8a7a3a', '#3a2a1a'] },
    { n: '핏빛 사막', base: '#a8553a', b2: '#9a4c34', deco: 'sand', c1: '#ff8a5a', c2: '#5a1a10' },
    { n: '재의 화산', base: '#2a2424', b2: '#252020', deco: 'lava', c1: '#ff5a1a', c2: '#140a08', ember: 2 },
    { n: '저주받은 설원', base: '#b8b0c8', b2: '#aca4bc', deco: 'snow', c1: '#c8a8ff', c2: '#3a2a5a', curse: 1 },
    { n: '피의 묘지', base: '#3a1f28', b2: '#341b24', deco: 'grave', c1: '#ff4d6d', c2: '#1a0a10', blood: 1 },
    { n: '공허의 성', base: '#2a2440', b2: '#26203a', deco: 'icecastle', c1: '#8a6aff', c2: '#120e20', voidc: 1 },
    { n: '종말의 사막', base: '#7a4a2a', b2: '#704426', deco: 'storm', c1: '#ffa04a', c2: '#2a140a', ember: 1 },
    { n: '망령의 성채', base: '#2f3a38', b2: '#2a3432', deco: 'bone', c1: '#7affc8', c2: '#0e1a18', ghost: 1 },
    { n: '최후의 공허', base: '#140f20', b2: '#110d1b', deco: 'chaos', c1: '#ff3a8a', c2: '#06040c', ember: 1 },
  ];
  /** 흩어 놓는 장식 하나 (0,0 가운데 · v = 0 ~ 1 무작위로 종류 고르기) */
  const DECO = {
    park(c, v) { if (v < 0.6) { for (let j = 0; j < 3; j++) { c.beginPath(); c.moveTo(-2 + j * 2, 2); c.lineTo(-3 + j * 2.6, -4); c.lineWidth = 1.3; c.strokeStyle = '#4c8a3e'; c.stroke(); } } else if (v < 0.85) { for (let j = 0; j < 5; j++) { const a = j / 5 * TAU; circ(c, Math.cos(a) * 2.4, Math.sin(a) * 2.4, 1.8); c.fillStyle = v < 0.72 ? '#fff6f0' : '#ffd84a'; c.fill(); } circ(c, 0, 0, 1.4); c.fillStyle = '#ffb02e'; c.fill(); } else { ell(c, 0, 0, 7, 4.4); c.fillStyle = '#9aa29a'; c.fill(); ell(c, -1, -1, 5, 3); c.fillStyle = '#b5bcb5'; c.fill(); } },
    street(c, v) { if (v < 0.4) { c.beginPath(); c.moveTo(-8, 0); c.lineTo(-2, 2); c.lineTo(3, -2); c.lineTo(9, 1); c.lineWidth = 1; c.strokeStyle = '#3a3e4a'; c.stroke(); } else if (v < 0.65) { rr(c, -9, -2, 18, 4, 1); c.fillStyle = 'rgba(255,210,63,.55)'; c.fill(); } else if (v < 0.8) { circ(c, 0, 0, 7); c.fillStyle = '#3e4350'; c.fill(); circ(c, 0, 0, 5.4); c.lineWidth = 1; c.strokeStyle = '#5a6070'; c.stroke(); } else { poly(c, [-5, 2, -2, -4, 4, -3, 6, 3]); c.fillStyle = '#6b7080'; c.fill(); } },
    leaves(c, v, R, th) { c.rotate(R() * 6); ell(c, 0, 0, 4.4, 2.2); c.fillStyle = (th.leaf || ['#e0913a', '#c75a2a', '#f2c046', '#a64a2a'])[Math.floor(v * 4)]; c.fill(); c.beginPath(); c.moveTo(-4, 0); c.lineTo(4, 0); c.lineWidth = 0.5; c.strokeStyle = 'rgba(0,0,0,.3)'; c.stroke(); },
    sand(c, v) { if (v < 0.55) { c.beginPath(); c.arc(0, 0, 9, Math.PI * 1.1, Math.PI * 1.9); c.lineWidth = 1.2; c.strokeStyle = 'rgba(120,70,30,.35)'; c.stroke(); } else if (v < 0.85) { ell(c, 0, 0, 4.4, 3); c.fillStyle = 'rgba(110,70,30,.45)'; c.fill(); } else { rr(c, -2, -9, 4, 14, 2); c.fillStyle = '#5f9a4a'; c.fill(); rr(c, -6.5, -5, 3, 6, 1.5); c.fill(); rr(c, 3.5, -7, 3, 6, 1.5); c.fill(); } },
    snow(c, v, R, th) { if (v < 0.5) { ell(c, 0, 0, 9, 4.4); c.fillStyle = th.curse ? 'rgba(90,60,130,.25)' : 'rgba(150,180,215,.3)'; c.fill(); } else if (v < 0.8) { c.beginPath(); c.moveTo(-6, -2); c.lineTo(0, 1); c.lineTo(5, -3); c.lineWidth = 0.9; c.strokeStyle = th.curse ? 'rgba(90,60,130,.6)' : 'rgba(120,160,200,.6)'; c.stroke(); } else if (th.curse && v > 0.92) { for (const [dx, h] of [[-2, 7], [1.6, 10]]) { poly(c, [dx - 1.6, 2, dx, -h, dx + 1.6, 2]); c.fillStyle = '#5a3a8a'; c.fill(); } } else { ell(c, 0, 0, 4.6, 3.2); c.fillStyle = '#8f9cb0'; c.fill(); } },
    swamp(c, v) { if (v < 0.45) { ell(c, 0, 0, 12, 6); c.fillStyle = 'rgba(120,70,170,.45)'; c.fill(); ell(c, -3, -1, 4, 1.6); c.fillStyle = 'rgba(255,255,255,.15)'; c.fill(); } else { for (let j = 0; j < 3; j++) { c.beginPath(); c.moveTo(j * 2 - 2, 3); c.quadraticCurveTo(j * 2 - 3, -4, j * 2 - 1, -8); c.lineWidth = 1.3; c.strokeStyle = '#2f4a2a'; c.stroke(); } } },
    lava(c, v) { if (v < 0.5) { c.beginPath(); c.moveTo(-10, 0); c.lineTo(-3, 2); c.lineTo(2, -2); c.lineTo(10, 1); c.lineWidth = 2.2; c.strokeStyle = 'rgba(255,110,20,.75)'; c.stroke(); c.lineWidth = 0.8; c.strokeStyle = '#ffd23f'; c.stroke(); } else { poly(c, [-6, 3, -3, -4, 3, -5, 7, 2, 1, 5]); c.fillStyle = '#1e1818'; c.fill(); } },
    crystal(c, v) { if (v < 0.5) { for (const [dx, h, cl] of [[-3, 8, '#b48aff'], [1, 12, '#7fe3ff'], [4, 7, '#c9a8ff']]) { poly(c, [dx - 1.8, 2, dx, -h, dx + 1.8, 2]); c.fillStyle = cl; c.fill(); poly(c, [dx, -h, dx + 1.8, 2, dx, 2]); c.fillStyle = 'rgba(255,255,255,.3)'; c.fill(); } } else { ell(c, 0, 0, 5, 3); c.fillStyle = '#2a2240'; c.fill(); } },
    blood(c, v) { if (v < 0.4) { ell(c, 0, 0, 9, 5); c.fillStyle = 'rgba(160,30,40,.4)'; c.fill(); } else if (v < 0.75) { c.beginPath(); c.moveTo(-8, 1); c.lineTo(-2, -1); c.lineTo(4, 2); c.lineTo(9, -1); c.lineWidth = 1; c.strokeStyle = '#2a161a'; c.stroke(); } else { poly(c, [-5, 2, -2, -4, 4, -3, 6, 3]); c.fillStyle = '#5a3a40'; c.fill(); } },
    grave(c, v, R, th) {
      if (v < 0.16) { rr(c, -6, -12, 12, 15, 5); c.fillStyle = th.blood ? '#5a3a40' : '#6a7480'; c.fill(); rr(c, -6, -12, 12, 15, 5); c.lineWidth = 1; c.strokeStyle = 'rgba(0,0,0,.35)'; c.stroke(); rr(c, -1, -9, 2, 7, 0.6); c.fillStyle = 'rgba(0,0,0,.3)'; c.fill(); rr(c, -3.4, -7, 6.8, 2, 0.6); c.fill(); ell(c, 0, 3.4, 8, 2.4); c.fillStyle = 'rgba(0,0,0,.25)'; c.fill(); }
      else if (v < 0.5) { for (let j = 0; j < 3; j++) { c.beginPath(); c.moveTo(j * 2 - 2, 2); c.lineTo(j * 2.6 - 3.4, -4); c.lineWidth = 1.1; c.strokeStyle = th.blood ? '#4a2a30' : '#24323c'; c.stroke(); } }
      else if (v < 0.62) { circ(c, 0, 0, 2.4); c.fillStyle = th.blood ? 'rgba(255,80,100,.35)' : 'rgba(120,200,255,.3)'; c.fill(); circ(c, 0, 0, 1); c.fillStyle = th.blood ? '#ff8a9a' : '#bfe9ff'; c.fill(); }
      else if (v < 0.72) { circ(c, 0, 0, 3); c.fillStyle = '#d8d0c4'; c.fill(); circ(c, -1, -0.4, 0.8); c.fillStyle = '#2a2a2a'; c.fill(); circ(c, 1, -0.4, 0.8); c.fill(); }
      else { ell(c, 0, 0, 8, 4); c.fillStyle = th.blood ? 'rgba(120,20,40,.3)' : 'rgba(20,30,40,.3)'; c.fill(); }
    },
    storm(c, v) { if (v < 0.5) { c.beginPath(); c.arc(0, 0, 10, 0.2, 2.6); c.lineWidth = 1.2; c.strokeStyle = 'rgba(255,240,200,.28)'; c.stroke(); c.beginPath(); c.arc(2, 1, 6, 0.6, 3.2); c.stroke(); } else if (v < 0.8) { ell(c, 0, 0, 5, 3.4, 0.4); c.fillStyle = 'rgba(90,60,30,.45)'; c.fill(); } else { c.beginPath(); c.moveTo(-12, 0); c.quadraticCurveTo(0, -3, 12, 0); c.lineWidth = 2.4; c.strokeStyle = 'rgba(255,230,180,.22)'; c.stroke(); } },
    starry(c, v) { if (v < 0.35) { star5(c, 0, 0, 3.4, 1.4); c.fillStyle = v < 0.2 ? '#fff6a6' : '#bfe9ff'; c.fill(); circ(c, 0, 0, 5); c.fillStyle = 'rgba(255,255,200,.12)'; c.fill(); } else if (v < 0.7) { circ(c, 0, 0, 0.9); c.fillStyle = 'rgba(255,255,255,.6)'; c.fill(); } else { for (let j = 0; j < 3; j++) { c.beginPath(); c.moveTo(j * 2 - 2, 2); c.lineTo(j * 2.6 - 3.4, -4); c.lineWidth = 1.1; c.strokeStyle = '#3a3a7a'; c.stroke(); } } },
    mush(c, v) { if (v < 0.3) { rr(c, -1.4, -2, 2.8, 6, 1); c.fillStyle = '#f0e8d8'; c.fill(); c.beginPath(); c.arc(0, -2, 5.6, Math.PI, 0); c.closePath(); c.fillStyle = v < 0.15 ? '#e0404a' : '#a050d0'; c.fill(); for (const [x, y] of [[-2.6, -4], [1.6, -5.4], [3, -3]]) { circ(c, x, y, 0.9); c.fillStyle = '#fff'; c.fill(); } } else if (v < 0.75) { for (let j = 0; j < 3; j++) { c.beginPath(); c.moveTo(j * 2 - 2, 2); c.lineTo(j * 2.6 - 3.4, -4); c.lineWidth = 1.2; c.strokeStyle = '#2a4a2a'; c.stroke(); } } else { circ(c, 0, 0, 1.6); c.fillStyle = 'rgba(200,255,120,.4)'; c.fill(); } },
    deep(c, v) { if (v < 0.3) { for (const [x, y, r] of [[0, 0, 2.4], [3, -4, 1.4], [-2, -6, 1]]) { circ(c, x, y, r); c.lineWidth = 0.8; c.strokeStyle = 'rgba(180,255,255,.45)'; c.stroke(); } } else if (v < 0.5) { c.beginPath(); c.moveTo(0, 4); c.lineTo(0, -4); c.lineTo(-3, -8); c.moveTo(0, -2); c.lineTo(4, -7); c.lineWidth = 1.8; c.strokeStyle = v < 0.4 ? '#ff7a8a' : '#ffb05a'; c.stroke(); } else if (v < 0.8) { c.beginPath(); c.moveTo(0, 4); c.quadraticCurveTo(-3, 0, 0, -4); c.quadraticCurveTo(3, -8, 0, -12); c.lineWidth = 1.4; c.strokeStyle = '#2a8a5a'; c.stroke(); } else { ell(c, 0, 0, 3.4, 2.6); c.fillStyle = '#e8d8c0'; c.fill(); c.beginPath(); c.moveTo(-2.4, 0); c.lineTo(2.4, 0); c.lineWidth = 0.6; c.strokeStyle = '#a08060'; c.stroke(); } },
    plateau(c, v) { if (v < 0.55) { for (let j = 0; j < 4; j++) { c.beginPath(); c.moveTo(j * 2 - 3, 2); c.quadraticCurveTo(j * 2 - 1, -2, j * 2 + 2, -5); c.lineWidth = 1; c.strokeStyle = '#3f4f3f'; c.stroke(); } } else if (v < 0.85) { poly(c, [-6, 3, -3, -4, 4, -3, 7, 3]); c.fillStyle = '#6f7a70'; c.fill(); poly(c, [-3, -4, 4, -3, 2, 0]); c.fillStyle = 'rgba(255,255,255,.15)'; c.fill(); } else { c.beginPath(); c.moveTo(-6, -2); c.lineTo(-1, 1); c.lineTo(3, -2); c.lineTo(7, 2); c.lineWidth = 1.4; c.strokeStyle = 'rgba(30,30,40,.4)'; c.stroke(); } },
    chaos(c, v, R, th) { if (v < 0.25) { c.beginPath(); c.moveTo(-10, 1); c.lineTo(-4, -2); c.lineTo(0, 2); c.lineTo(5, -2); c.lineTo(10, 1); c.lineWidth = 3; c.strokeStyle = th.ember ? 'rgba(255,50,120,.35)' : 'rgba(210,90,255,.35)'; c.stroke(); c.lineWidth = 1; c.strokeStyle = th.ember ? '#ff8ac0' : '#f0b0ff'; c.stroke(); } else if (v < 0.5) { poly(c, [-3, 2, -1, -3, 3, -2, 4, 2]); c.fillStyle = '#3a2a4a'; c.fill(); } else if (v < 0.65) { circ(c, 0, 0, 4); c.lineWidth = 0.8; c.strokeStyle = 'rgba(210,90,255,.4)'; c.stroke(); poly(c, [0, -3, 2.6, 1.6, -2.6, 1.6]); c.stroke(); } else { circ(c, 0, 0, 0.8); c.fillStyle = 'rgba(255,200,255,.4)'; c.fill(); } },
  };
  /** 바닥 무늬 (격자 · 타일 · 돌) — 장식보다 먼저 */
  const FLOOR = {
    lab(c, R) {
      c.lineWidth = 1.2; c.strokeStyle = 'rgba(30,40,55,.55)';
      for (let x = 0; x <= T; x += 64) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, T); c.stroke(); }
      for (let y = 0; y <= T; y += 64) { c.beginPath(); c.moveTo(0, y); c.lineTo(T, y); c.stroke(); }
      for (let n = 0; n < 12; n++) { const x = Math.floor(R() * 8) * 64, y = Math.floor(R() * 8) * 64; if (R() < 0.5) { rr(c, x + 12, y + 12, 40, 40, 3); c.fillStyle = '#4a5260'; c.fill(); for (let j = 0; j < 5; j++) { rr(c, x + 16, y + 17 + j * 7, 32, 3, 1); c.fillStyle = '#2f3540'; c.fill(); } } else { c.save(); c.beginPath(); c.rect(x + 2, y + 28, 60, 8); c.clip(); for (let j = -2; j < 10; j++) { poly(c, [x + j * 8, y + 36, x + j * 8 + 4, y + 28, x + j * 8 + 8, y + 28, x + j * 8 + 4, y + 36]); c.fillStyle = '#ffcf4d'; c.fill(); } c.restore(); } }
    },
    icecastle(c, R, th) {                                              // 얼음 벽돌 (엇갈린 줄)
      const vd = th.voidc;
      for (let y = 0, row = 0; y < T; y += 32, row++) for (let x = -(row % 2) * 32; x < T; x += 64) {
        rr(c, x + 2, y + 2, 60, 28, 4); c.fillStyle = vd ? (R() < 0.5 ? '#2e2848' : '#332c50') : (R() < 0.5 ? '#b4d2e8' : '#a2c4de'); c.fill();
        rr(c, x + 4, y + 4, 56, 6, 3); c.fillStyle = vd ? 'rgba(160,120,255,.1)' : 'rgba(255,255,255,.28)'; c.fill();
        if (R() < 0.18) { c.beginPath(); c.moveTo(x + 10 + R() * 30, y + 6); c.lineTo(x + 20 + R() * 20, y + 16); c.lineTo(x + 14 + R() * 30, y + 26); c.lineWidth = 0.9; c.strokeStyle = vd ? 'rgba(200,120,255,.45)' : 'rgba(80,130,180,.55)'; c.stroke(); }
      }
    },
    bone(c, R, th) {                                                   // 돌바닥
      for (let n = 0; n < 150; n++) { const x = R() * T, y = R() * T, w = 22 + R() * 26, h = 16 + R() * 18; rr(c, x - w / 2, y - h / 2, w, h, 6); c.fillStyle = th.ghost ? (R() < 0.5 ? '#34403e' : '#2c3634') : (R() < 0.5 ? '#524c58' : '#46404c'); c.fill(); rr(c, x - w / 2, y - h / 2, w, h, 6); c.lineWidth = 1.4; c.strokeStyle = 'rgba(0,0,0,.25)'; c.stroke(); }
      for (let n = 0; n < 26; n++) { const x = R() * T, y = R() * T, a = R() * 6; c.save(); c.translate(x, y); c.rotate(a); rr(c, -6, -1.2, 12, 2.4, 1.2); c.fillStyle = '#d8d0c4'; c.fill(); for (const s of [-1, 1]) { circ(c, s * 6, -1.2, 1.6); c.fill(); circ(c, s * 6, 1.2, 1.6); c.fill(); } c.restore(); }
      if (th.ghost) for (let n = 0; n < 16; n++) { const x = R() * T, y = R() * T; circ(c, x, y, 7); c.fillStyle = 'rgba(120,255,200,.08)'; c.fill(); circ(c, x, y, 2); c.fillStyle = 'rgba(160,255,220,.35)'; c.fill(); }
    },
    ruin(c, R) {                                                       // 사암 타일 · 부서진 기둥 · 넝쿨
      for (let y = 0; y < T; y += 64) for (let x = 0; x < T; x += 64) { rr(c, x + 3, y + 3, 58, 58, 5); c.fillStyle = R() < 0.5 ? '#94845f' : '#8a7a56'; c.fill(); if (R() < 0.3) { circ(c, x + 32, y + 32, 12); c.lineWidth = 1.2; c.strokeStyle = 'rgba(70,50,20,.35)'; c.stroke(); poly(c, [x + 32, y + 22, x + 40, y + 38, x + 24, y + 38]); c.stroke(); } }
      for (let n = 0; n < 7; n++) { const x = R() * T, y = R() * T; circ(c, x, y, 18); c.fillStyle = '#b5a47a'; c.fill(); circ(c, x, y, 18); c.lineWidth = 2; c.strokeStyle = 'rgba(60,40,20,.4)'; c.stroke(); circ(c, x, y, 12); c.lineWidth = 1; c.stroke(); }
      for (let n = 0; n < 10; n++) { const x = R() * T, y = R() * T; c.beginPath(); c.moveTo(x, y); c.bezierCurveTo(x + 20, y - 10, x + 30, y + 14, x + 50, y + 4); c.lineWidth = 2.2; c.strokeStyle = '#4a7a3a'; c.stroke(); for (let j = 0; j < 4; j++) { ell(c, x + 10 + j * 11, y + (j % 2 ? 4 : -2), 3, 1.6, 0.6); c.fillStyle = '#5a9a4a'; c.fill(); } }
    },
  };
  DECO.icecastle = (c, v, R, th) => { if (v < 0.3) { for (let j = 0; j < 6; j++) { c.save(); c.rotate((j * Math.PI) / 3); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -4.4); c.moveTo(0, -2.6); c.lineTo(1.4, -3.6); c.moveTo(0, -2.6); c.lineTo(-1.4, -3.6); c.lineWidth = 0.7; c.strokeStyle = th.voidc ? 'rgba(200,150,255,.6)' : 'rgba(255,255,255,.85)'; c.stroke(); c.restore(); } } };
  DECO.bone = (c, v) => { if (v < 0.08) { circ(c, 0, -1, 4); c.fillStyle = '#e8e2d6'; c.fill(); rr(c, -2.4, 1.6, 4.8, 2.6, 1); c.fill(); circ(c, -1.4, -1.4, 1.1); c.fillStyle = '#2a2a2a'; c.fill(); circ(c, 1.4, -1.4, 1.1); c.fill(); } };
  DECO.ruin = (c, v) => { if (v < 0.2) { poly(c, [-4, 2, -2, -3, 3, -2, 5, 2]); c.fillStyle = '#6a5a3a'; c.fill(); } };
  /** 바닥 한 장 (T × T 게임 단위, 이어 붙여 써요) — 같은 씨앗이면 같은 무늬 */
  const T = 512;
  function ground(k, i) {
    const th = THEMES[i], R = SurvCore.rng(1000 + i), S = Math.max(2, Math.round(T * k)), kk = S / T;
    // 딱 S 화소로 (이어 붙인 자리에 틈이 없고 · 불투명이라 빨리 그려요)
    const cv = document.createElement('canvas'); cv.width = cv.height = S; cv.w = cv.h = T;
    const c = cv.getContext('2d', { alpha: false });
    c.setTransform(kk, 0, 0, kk, 0, 0); c.lineJoin = 'round'; c.lineCap = 'round';
    {
      c.fillStyle = th.base; c.fillRect(0, 0, T, T);
      const D = th.deco, floor = FLOOR[D];
      if (!floor || D === 'bone') for (let n = 0; n < 40; n++) { const x = R() * T, y = R() * T, r = 20 + R() * 46; for (const dx of [-T, 0, T]) for (const dy of [-T, 0, T]) { ell(c, x + dx, y + dy, r, r * 0.7, R() * 3); c.fillStyle = th.b2; c.fill(); } }
      if (floor) floor(c, R, th);
      const wrap = (fn) => { for (const dx of [-T, 0, T]) for (const dy of [-T, 0, T]) { c.save(); c.translate(dx, dy); fn(); c.restore(); } };
      const deco = DECO[D], N = D === 'lab' ? 0 : D === 'icecastle' || D === 'bone' || D === 'ruin' ? 34 : 60;
      for (let n = 0; n < N; n++) {
        const x = R() * T, y = R() * T, s = 0.7 + R() * 0.6, v = R(), rs = [R(), R(), R(), R()];
        wrap(() => { let qi = 0; c.save(); c.translate(x, y); c.scale(s, s); deco(c, v, () => rs[qi++ & 3], th); c.restore(); });   // 9벌 모두 같은 모양 (이음매 없이)
      }
      if (th.ember) for (let n = 0; n < 26 * th.ember; n++) {                // 불씨 · 갈라진 불 틈
        const x = R() * T, y = R() * T, big = R() < 0.25;
        wrap(() => {
          if (big) { c.beginPath(); c.moveTo(x - 12, y); c.lineTo(x - 4, y + 3); c.lineTo(x + 3, y - 2); c.lineTo(x + 12, y + 2); c.lineWidth = 2.6; c.strokeStyle = 'rgba(255,90,20,.55)'; c.stroke(); c.lineWidth = 0.9; c.strokeStyle = '#ffd23f'; c.stroke(); }
          else { circ(c, x, y, 1.4); c.fillStyle = 'rgba(255,160,60,.8)'; c.fill(); circ(c, x, y, 3.4); c.fillStyle = 'rgba(255,100,30,.15)'; c.fill(); }
        });
      }
    }
    return cv;
  }

  /* ═════════ 아이콘 (레벨업 카드 · 도감 · 판 아래 칸) — 40 × 40 · 가운데 (0,0) ═════════ */
  const bolt = c => { poly(c, [3, -15, -8, 2, -1, 2, -5, 15, 8, -3, 1, -3]); fs(c, lg(c, 0, -15, 0, 15, '#fff6a6', '#ffcf1a'), 1.5, '#8a5a08'); };
  const sawIc = (c, a, b) => { c.beginPath(); for (let i = 0; i < 16; i++) { const t = (i / 16) * TAU, r = i % 2 ? 9.5 : 13; c.lineTo(Math.cos(t) * r, Math.sin(t) * r); } c.closePath(); fs(c, lg(c, 0, -13, 0, 13, a || '#f4f7ff', b || '#9aa5bd'), 1.4); circ(c, 0, 0, 3.6); fs(c, '#5b6378', 1.1); };
  const crossIc = (c, a, b, ink) => { for (const r of [0, Math.PI / 2]) { c.save(); c.rotate(r + 0.785); rr(c, -13, -3.4, 26, 6.8, 3); fs(c, lg(c, 0, -3, 0, 3, a, b), 1.4, ink); c.restore(); } circ(c, 0, 0, 3.8); fs(c, '#3d9bff', 1.1); };
  const ICON = {
    blaster: c => { c.scale(1.4, 1.4); c.translate(-6, 0); c.rotate(-0.5); A.WEAPON.blaster(c); },
    shotgun: c => { c.scale(1.2, 1.2); c.translate(-6, 0); c.rotate(-0.5); A.WEAPON.shotgun(c); },
    saber: c => { c.scale(1.15, 1.15); c.translate(-10, 6); c.rotate(-0.75); A.WEAPON.saber(c); },
    launcher: c => { c.scale(1.2, 1.2); c.translate(-6, 0); c.rotate(-0.5); A.WEAPON.launcher(c); },
    drone: c => { ell(c, 0, 0, 15, 6, -0.4); c.lineWidth = 1.6; c.strokeStyle = '#7fe3ff'; c.setLineDash([3, 2.4]); c.stroke(); c.setLineDash([]); circ(c, 0, 0, 5); fs(c, '#ffd8b5', 1.2); for (const a of [0.6, 3.8]) { circ(c, Math.cos(a) * 14, Math.sin(a) * 6 - Math.cos(a) * 5, 4.4); fs(c, rg(c, 0, 0, 0, 30, '#e9fdff', '#4fd1ff'), 1.2); } },
    lightning: bolt,
    saw: c => sawIc(c),
    rocket: c => { c.rotate(-0.8); poly(c, [-10, -4, 6, -4, 13, 0, 6, 4, -10, 4]); fs(c, '#e8ecf4', 1.4); poly(c, [-10, -4, -14, -8, -6, -4]); fs(c, '#ff5a5a', 1); poly(c, [-10, 4, -14, 8, -6, 4]); fs(c, '#ff5a5a', 1); ell(c, -14, 0, 4, 2.4); c.fillStyle = '#ffb02e'; c.fill(); },
    molotov: c => { circ(c, 0, 4, 8.4); fs(c, lg(c, 0, -4, 0, 12, '#ffb46a', '#e0602a'), 1.5); rr(c, -2.8, -9, 5.6, 7, 1.6); fs(c, '#d9cba8', 1.2); c.beginPath(); c.moveTo(0, -9); c.quadraticCurveTo(-4, -14, 0, -18); c.quadraticCurveTo(4, -14, 0, -9); fs(c, '#ffd23f', 1); },
    whip: c => { rr(c, -14, 8, 9, 4.4, 2); fs(c, '#6a3a1e', 1.3); c.beginPath(); c.moveTo(-6, 9); c.bezierCurveTo(6, 4, -6, -10, 12, -12); c.lineWidth = 4.4; c.strokeStyle = INK; c.stroke(); c.lineWidth = 2.6; c.strokeStyle = '#a0632f'; c.stroke();
      for (const t of [0.25, 0.5, 0.75]) { const x = -6 + 18 * t, y = 9 - 21 * t + Math.sin(t * 6) * 3; poly(c, [x - 1.5, y, x, y - 3.4, x + 1.5, y]); fs(c, '#e8ecf4', 0.8); } },
    wand: c => { circ(c, 0, 0, 13); c.fillStyle = rg(c, 0, 0, 3, 13, 'rgba(200,170,255,.7)', 'rgba(150,100,255,0)'); c.fill(); circ(c, 0, 0, 7.4); fs(c, rg(c, -2.4, -2.4, 0.5, 8, '#ffffff', '#c8b0ff', '#6a3ad0'), 1.5, '#3a1a7a'); shine(c, -2.6, -3, 2.2, 1.4, 0.8);
      for (const [x, y] of [[10, -9], [-11, 7], [9, 9]]) { star5(c, x, y, 2.4, 0.9, 4, 0); c.fillStyle = '#fff6a6'; c.fill(); } },
    knife: c => { c.rotate(0.3); star5(c, 0, 0, 13, 3.4, 4, 0); fs(c, lg(c, -10, -10, 10, 10, '#f4f7ff', '#8f98ad'), 1.5); circ(c, 0, 0, 2.6); fs(c, '#3a4058', 1); },
    axe: c => { c.rotate(-0.5); rr(c, -1.8, -14, 3.6, 28, 1.4); fs(c, '#8a5a32', 1.3); for (const s of [-1, 1]) { c.beginPath(); c.moveTo(1.8 * s, -12); c.quadraticCurveTo(14 * s, -15, 13 * s, -1); c.quadraticCurveTo(8 * s, -5, 1.8 * s, -4); c.closePath(); fs(c, lg(c, 0, -15, 0, 0, '#f4f7ff', '#9aa5bd'), 1.5); } },
    cross: c => crossIc(c, '#e9fdff', '#9fc4e8'),
    aura: c => { circ(c, 0, 0, 14); c.fillStyle = 'rgba(160,255,160,.22)'; c.fill(); c.lineWidth = 1.6; c.strokeStyle = 'rgba(120,230,140,.9)'; c.setLineDash([3.4, 2.4]); c.stroke(); c.setLineDash([]);
      blob(c, [0, -9, 6, -4, 7, 3, 3, 8, -3, 8, -7, 3, -6, -4]); fs(c, lg(c, 0, -9, 0, 8, '#ffffff', '#e8dcf4'), 1.4); for (const x of [-3, 0, 3]) { c.beginPath(); c.moveTo(x, -6); c.quadraticCurveTo(x * 1.3, 0, x, 7); c.lineWidth = 0.8; c.strokeStyle = '#b48ad0'; c.stroke(); } c.beginPath(); c.moveTo(0, -9); c.quadraticCurveTo(1, -12, 3, -13); c.lineWidth = 1.4; c.strokeStyle = '#6aa04a'; c.stroke(); },
    frost: c => { for (let j = 0; j < 6; j++) { c.save(); c.rotate((j * Math.PI) / 3); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -13); c.moveTo(0, -7); c.lineTo(4, -10.4); c.moveTo(0, -7); c.lineTo(-4, -10.4); c.lineWidth = 3.6; c.strokeStyle = '#1e4a8a'; c.stroke(); c.lineWidth = 1.8; c.strokeStyle = '#bfe9ff'; c.stroke(); c.restore(); } circ(c, 0, 0, 3.2); fs(c, '#ffffff', 1, '#1e4a8a'); },
    beam: c => { rr(c, -6, -15, 12, 30, 5); c.fillStyle = 'rgba(255,240,160,.4)'; c.fill(); rr(c, -3.4, -15, 6.8, 30, 3.4); fs(c, lg(c, -3, 0, 3, 0, '#fff6c0', '#ffffff', '#fff6c0'), 1.1, '#b5790a'); ell(c, 0, 12, 11, 3.4); c.fillStyle = 'rgba(255,220,100,.5)'; c.fill(); star5(c, 9, -8, 2.6, 1, 4, 0); c.fillStyle = '#fff'; c.fill(); },
    cat: c => { c.scale(1.18, 1.18); c.translate(0, 4); PET.cat(c, 0); },
    bird_w: c => { c.scale(1.35, 1.35); PET.bird(c, 0, false); },
    bird_b: c => { c.scale(1.35, 1.35); PET.bird(c, 0, true); },
    ammo: c => { for (const x of [-6, 0, 6]) { rr(c, x - 2.6, -6, 5.2, 14, 2); fs(c, '#d9a441', 1.2); c.beginPath(); c.moveTo(x - 2.6, -6); c.quadraticCurveTo(x, -14, x + 2.6, -6); c.closePath(); fs(c, '#c8d0dc', 1.2); } },
    sneaker: c => { c.scale(0.8, 0.8); A.ITEM.sneaker(c); },
    fitness: c => { A.heart(c, '#ff5a6e', '#c8243c'); rr(c, -9, -1.5, 18, 3, 1.4); fs(c, '#5b6378', 1); rr(c, -11, -4, 3, 8, 1); fs(c, '#3a4058', 1); rr(c, 8, -4, 3, 8, 1); fs(c, '#3a4058', 1); },
    cube: c => { poly(c, [0, -12, 11, -6, 11, 7, 0, 13, -11, 7, -11, -6]); fs(c, '#3d9bff', 1.5, '#173b86'); poly(c, [0, -12, 11, -6, 0, 0, -11, -6]); fs(c, '#9fd6ff', 1, '#173b86'); poly(c, [0, 0, 0, 13], false); c.lineWidth = 1; c.strokeStyle = '#173b86'; c.stroke(); },
    lens: c => { circ(c, -2, -2, 9); fs(c, 'rgba(160,220,255,.6)', 1.6); c.beginPath(); c.moveTo(4.4, 4.4); c.lineTo(12, 12); c.lineWidth = 4.4; c.strokeStyle = INK; c.stroke(); c.lineWidth = 2.6; c.strokeStyle = '#8a5a32'; c.stroke(); shine(c, -5, -5, 3, 1.8, 0.6); },
    fuel: c => { rr(c, -9, -8, 18, 20, 3); fs(c, lg(c, 0, -8, 0, 12, '#ff6a5a', '#c8243c'), 1.5); rr(c, -4, -13, 8, 5, 1.4); fs(c, '#5b6378', 1.2); poly(c, [-4, 0, 4, 0, 0, 7], true); c.fillStyle = '#fff'; c.fill(); },
    magnet: c => { c.rotate(0.5); c.beginPath(); c.arc(0, 0, 8, Math.PI, 0); c.lineWidth = 8; c.strokeStyle = INK; c.stroke(); c.lineWidth = 5.4; c.strokeStyle = '#ff4d5e'; c.stroke(); for (const x of [-8, 8]) { rr(c, x - 3.6, -0.5, 7.2, 8, 1.2); fs(c, '#e8ecf4', 1.3); } c.beginPath(); c.arc(-2, -1, 7, Math.PI * 1.15, Math.PI * 1.5); c.lineWidth = 1.2; c.strokeStyle = 'rgba(255,255,255,.6)'; c.stroke(); },
    armor: c => { c.beginPath(); c.moveTo(-11, -9); c.lineTo(11, -9); c.lineTo(10, 4); c.quadraticCurveTo(6, 11, 0, 13); c.quadraticCurveTo(-6, 11, -10, 4); c.closePath(); fs(c, lg(c, 0, -9, 0, 13, '#e8ecf4', '#8f98ad', '#5b6378'), 1.6); for (const [x, y] of [[-7, -5], [7, -5], [-6, 5], [6, 5]]) { circ(c, x, y, 1.3); fs(c, '#c8d0dc', 0.8); } c.beginPath(); c.moveTo(0, -7); c.lineTo(0, 10); c.lineWidth = 1.2; c.strokeStyle = 'rgba(0,0,0,.25)'; c.stroke(); },
    clover: c => { for (let i = 0; i < 4; i++) { c.save(); c.rotate((i * Math.PI) / 2 + 0.785); c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(-7, -4, -6, -12, 0, -9.6); c.bezierCurveTo(6, -12, 7, -4, 0, 0); fs(c, lg(c, 0, -11, 0, 0, '#8ae08a', '#2f9a4a'), 1.3); c.restore(); } c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(3, 8, 8, 12); c.lineWidth = 2.4; c.strokeStyle = INK; c.stroke(); c.lineWidth = 1.2; c.strokeStyle = '#2f9a4a'; c.stroke(); },
    crown: c => { poly(c, [-12, 8, -13, -6, -6, 0, 0, -11, 6, 0, 13, -6, 12, 8]); fs(c, lg(c, 0, -11, 0, 8, '#fff3a6', '#ffcf1a', '#d99a0a'), 1.5, '#7a4a08'); rr(c, -12, 5, 24, 5, 1.6); fs(c, '#e0a020', 1.2, '#7a4a08'); for (const x of [-6, 0, 6]) { circ(c, x, 7.5, 1.6); c.fillStyle = ['#ff4d6d', '#3d9bff', '#3ec27f'][(x / 6 + 1) | 0]; c.fill(); } },
    heart: c => { A.heart(c, '#ff5a6e', '#c8243c'); c.beginPath(); c.moveTo(-10, 1); c.lineTo(-4, 1); c.lineTo(-2, -4); c.lineTo(1, 5); c.lineTo(3, -1); c.lineTo(10, -1); c.lineWidth = 2.6; c.strokeStyle = '#fff'; c.stroke(); },
    mirror: c => { rr(c, -2, 6, 4, 9, 1.6); fs(c, '#a0632f', 1.2); ell(c, 0, -3, 9, 11); fs(c, lg(c, 0, -14, 0, 8, '#ffd34d', '#c8901a'), 1.5, '#7a4a08'); ell(c, 0, -3, 6.6, 8.4); fs(c, lg(c, -6, -10, 6, 4, '#ffffff', '#bfe9ff', '#7fc8ff'), 1, '#3d7ad8'); poly(c, [-4, -6, -1, -10, 1, -8, -2, -4]); c.fillStyle = 'rgba(255,255,255,.85)'; c.fill(); },
    gold: c => { c.scale(1.1, 1.1); A.CUR.gold(c); },
    heal: c => { c.scale(1.1, 1.1); A.CUR.heal(c); },
    /* 합체 */
    f_birds: c => { c.save(); c.translate(-1, -5); c.scale(0.95, 0.95); PET.bird(c, 0, false); c.restore(); c.save(); c.translate(3, 6); c.scale(-0.95, 0.95); PET.bird(c, 1, true); c.restore(); circ(c, -9, 12, 3); fs(c, '#3a3a52', 1); },
    f_drone: c => { c.scale(1.2, 1.2); for (const s of [-1, 1]) { rr(c, s * 9 - 3, -2.6, 6, 5.2, 1.6); fs(c, '#e8ecf4', 1.1); rr(c, s * 9 - 1, -1.2, 2, 2.4, 0.6); c.fillStyle = '#ff5a5a'; c.fill(); } circ(c, 0, 0, 8); fs(c, rg(c, -2, -2, 1, 8, '#ffd0c8', '#ff4d5e', '#8a1020'), 1.5); circ(c, 0, 0, 3.2); fs(c, '#ffe27a', 1.1); c.beginPath(); c.moveTo(-6, 9); c.quadraticCurveTo(-10, 13, -14, 12); c.moveTo(6, 9); c.quadraticCurveTo(10, 13, 14, 12); c.lineWidth = 1.6; c.strokeStyle = 'rgba(255,180,60,.9)'; c.stroke(); },
    f_storm: c => { circ(c, 0, 0, 14); c.lineWidth = 1.4; c.strokeStyle = 'rgba(150,220,255,.8)'; c.setLineDash([2.6, 2]); c.stroke(); c.setLineDash([]); blob(c, [-12, -2, -8, -10, 0, -12, 8, -10, 12, -2, 6, 2, -6, 2]); fs(c, lg(c, 0, -12, 0, 2, '#8a92b8', '#3a4062'), 1.4); c.save(); c.translate(0, 6); c.scale(0.55, 0.55); bolt(c); c.restore(); c.save(); c.translate(-8, 8); c.scale(0.35, 0.35); bolt(c); c.restore(); },
    f_meteor: c => { c.beginPath(); c.moveTo(-13, -13); c.lineTo(2, 0); c.lineWidth = 7; c.strokeStyle = 'rgba(255,200,120,.35)'; c.stroke(); c.lineWidth = 3; c.strokeStyle = 'rgba(255,240,200,.7)'; c.stroke(); circ(c, 4, 4, 8.4); fs(c, rg(c, 2, 2, 1, 9, '#fff3a6', '#ff8a2a', '#a02a0a'), 1.6); for (const [x, y] of [[-12, 2], [-2, -12], [12, -8]]) { star5(c, x, y, 2.6, 1); c.fillStyle = '#fff6a6'; c.fill(); } },
    f_blade: c => { sawIc(c, '#ffe0d0', '#e06a4a'); c.save(); c.scale(0.65, 0.65); crossIc(c, '#fff6c0', '#ffcf4d', '#7a4a08'); c.restore(); },
    f_leopard: c => { c.save(); c.scale(0.98, 0.98); c.translate(2, 6); PET.leopard(c, 0); c.restore(); c.save(); c.translate(-9, -9); c.scale(0.45, 0.45); ICON.frost(c); c.restore(); },
    f_dragon: c => { c.save(); c.scale(1.05, 1.05); c.translate(-10, 4); c.rotate(-0.4); HAND.f_dragon(c); c.restore(); for (const [x, y, r] of [[9, -8, 6], [13, -13, 4], [5, -12, 3.4]]) { circ(c, x, y, r); c.fillStyle = rg(c, x, y, 0.5, r, '#fff3a6', '#ff8a2a', 'rgba(255,60,20,.2)'); c.fill(); } },
    f_rail: c => { c.save(); c.scale(1.1, 1.1); c.translate(-11, 5); c.rotate(-0.45); HAND.f_rail(c); c.restore(); c.beginPath(); c.moveTo(4, -6); c.lineTo(15, -14); c.lineWidth = 5; c.strokeStyle = 'rgba(127,227,255,.45)'; c.stroke(); c.lineWidth = 1.8; c.strokeStyle = '#ffffff'; c.stroke(); },
    f_dance: c => { circ(c, 0, 0, 13); c.lineWidth = 2.2; c.strokeStyle = 'rgba(127,255,208,.55)'; c.stroke(); for (const r of [-0.785, 0.785]) { c.save(); c.rotate(r); rr(c, -2, 6, 4, 7, 1.4); fs(c, '#4a5170', 1); rr(c, -1.3, -14, 2.6, 20, 1.3); c.fillStyle = 'rgba(90,230,255,.5)'; c.fill(); rr(c, -0.7, -13.4, 1.4, 19, 0.7); c.fillStyle = '#e9fdff'; c.fill(); c.restore(); } },
    f_carpet: c => { for (const [x, y, s] of [[-9, 6, 0.8], [0, 0, 1], [9, -6, 0.8]]) { circ(c, x, y, 5.4 * s); fs(c, rg(c, x - 1.6, y - 1.6, 0.5, 6 * s, '#6a7290', '#262a3d'), 1.2); } for (const [x, y] of [[12, 8], [-12, -8]]) { star5(c, x, y, 5, 2.2, 6); fs(c, lg(c, 0, -5, 0, 5, '#fff3a6', '#ff8a2a'), 1, '#a02a0a'); } },
    /* 히든 */
    h_hole: c => { circ(c, 0, 0, 15); c.fillStyle = rg(c, 0, 0, 3, 15, '#000000', '#2a0a4a', 'rgba(160,80,255,.6)', 'rgba(160,80,255,0)'); c.fill(); for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(0, 0, 6 + i * 3, i * 2, i * 2 + 2.6); c.lineWidth = 1.4; c.strokeStyle = ['#ff9af0', '#c77dff', '#7fe3ff'][i]; c.stroke(); } circ(c, 0, 0, 5); c.fillStyle = '#000'; c.fill(); },
    h_dragon: c => { c.scale(1.2, 1.2); c.translate(3, 4); PET.dragon(c, 0); },
    h_laser: c => { c.beginPath(); c.moveTo(-2, -2); c.lineTo(-8, 15); c.lineTo(8, 15); c.lineTo(2, -2); c.closePath(); c.fillStyle = 'rgba(255,90,120,.35)'; c.fill(); rr(c, -1.4, -2, 2.8, 17, 1.4); c.fillStyle = '#ffffff'; c.fill(); for (const s of [-1, 1]) { rr(c, s * 5 - (s < 0 ? 8 : 0), -12, 8, 6, 1); fs(c, lg(c, 0, -12, 0, -6, '#7fc8ff', '#3d5bff'), 1.1); } rr(c, -4, -14, 8, 10, 2.4); fs(c, lg(c, 0, -14, 0, -4, '#e8ecf4', '#8f98ad'), 1.3); circ(c, 0, -5, 2); fs(c, '#ff4d6d', 1); },
    /* 재능 · 기타 */
    reroll: c => { for (const s of [0, Math.PI]) { c.save(); c.rotate(s); c.beginPath(); c.arc(0, 0, 10, 0.3, 2.6); c.lineWidth = 5; c.strokeStyle = INK; c.stroke(); c.lineWidth = 3; c.strokeStyle = '#3ec27f'; c.stroke(); poly(c, [Math.cos(2.6) * 10 - 4, Math.sin(2.6) * 10 - 1, Math.cos(2.6) * 10 + 3, Math.sin(2.6) * 10 - 5, Math.cos(2.6) * 10 + 2, Math.sin(2.6) * 10 + 4]); fs(c, '#3ec27f', 1.3); c.restore(); } },
    skip: c => { for (const x of [-7, 3]) { poly(c, [x - 5, -9, x + 5, 0, x - 5, 9]); fs(c, lg(c, 0, -9, 0, 9, '#9fd6ff', '#3d9bff'), 1.5, '#173b86'); } rr(c, 9, -9, 3.6, 18, 1.4); fs(c, '#3d9bff', 1.3, '#173b86'); },
    banish: c => { rr(c, -9, -2, 18, 14, 3); fs(c, lg(c, 0, -2, 0, 12, '#ff8a9a', '#c8243c'), 1.5); c.beginPath(); c.arc(0, -2, 6, Math.PI, 0); c.lineWidth = 3.4; c.strokeStyle = INK; c.stroke(); c.lineWidth = 1.8; c.strokeStyle = '#c8d0dc'; c.stroke(); c.beginPath(); c.moveTo(-4, 2); c.lineTo(4, 9); c.moveTo(4, 2); c.lineTo(-4, 9); c.lineWidth = 2; c.strokeStyle = '#fff'; c.stroke(); },
    luck: c => { rr(c, -11, -11, 22, 22, 5); fs(c, lg(c, 0, -11, 0, 11, '#ffffff', '#dfe4f0'), 1.5); for (const [x, y] of [[-5, -5], [5, 5], [0, 0], [5, -5], [-5, 5]]) { circ(c, x, y, 2.2); c.fillStyle = x === 0 && y === 0 ? '#ff4d6d' : INK; c.fill(); } },
    bomb: c => { c.scale(1.6, 1.6); circ(c, 0, 1.5, 5.6); fs(c, rg(c, -1.6, -0.5, 0.5, 6, '#6a7290', '#262a3d'), 1); rr(c, -1.6, -5.6, 3.2, 2.6, 0.6); fs(c, '#8a92a8', 0.8); c.beginPath(); c.moveTo(0.4, -5.6); c.quadraticCurveTo(3, -7.4, 3.6, -5); c.lineWidth = 1; c.strokeStyle = '#d9a441'; c.stroke(); circ(c, 3.8, -5.2, 1.4); c.fillStyle = '#ffb02e'; c.fill(); },
    staritem: c => { star5(c, 0, 0.6, 13, 5.6); fs(c, lg(c, -10, -12, 10, 12, '#fff6a6', '#ff9ad8', '#7fe3ff'), 1.5, '#7a4a08'); shine(c, -3, -4, 2.6, 1.6, 0.7); },
    gchest: c => { c.scale(1.3, 1.3); rr(c, -14, -4, 28, 16, 3); fs(c, lg(c, 0, -4, 0, 12, '#ffe27a', '#b5790a'), 1.6, '#5a3a08'); c.beginPath(); c.moveTo(-14, -3); c.quadraticCurveTo(-14, -14, 0, -14); c.quadraticCurveTo(14, -14, 14, -3); c.closePath(); fs(c, lg(c, 0, -14, 0, -3, '#fff3a6', '#ffcf1a'), 1.6, '#5a3a08');
      for (const x of [-9, 9]) { rr(c, x - 1.8, -13.4, 3.6, 25, 1); fs(c, '#ff4d6d', 1, '#5a3a08'); } rr(c, -3.6, -6, 7.2, 8, 1.6); fs(c, '#ffffff', 1.2, '#5a3a08'); circ(c, 0, -1.4, 1.3); c.fillStyle = INK; c.fill(); star5(c, 11, -13, 3.4, 1.4, 4, 0); c.fillStyle = '#fff'; c.fill(); },
    dex: c => { for (const s of [-1, 1]) { c.beginPath(); c.moveTo(0, -9); c.quadraticCurveTo(s * 7, -12, s * 14, -10); c.lineTo(s * 14, 10); c.quadraticCurveTo(s * 7, 8, 0, 11); c.closePath(); fs(c, lg(c, 0, -12, 0, 11, '#ffffff', '#dfe4f0'), 1.5); for (const y of [-4, 0, 4]) { c.beginPath(); c.moveTo(s * 3, y - 2); c.quadraticCurveTo(s * 7, y - 4, s * 11, y - 3); c.lineWidth = 1; c.strokeStyle = '#9aa5bd'; c.stroke(); } } rr(c, -1.2, -10, 2.4, 22, 1); fs(c, '#a35cff', 1); star5(c, 9, -13, 4, 1.7); fs(c, '#ffcf1a', 1, '#7a4a08'); },
    q: c => { rr(c, -12, -14, 24, 28, 6); fs(c, lg(c, 0, -14, 0, 14, '#3a4270', '#232a4d'), 1.5, '#141830'); c.font = '900 22px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#8f9ad8'; c.fillText('?', 0, 1.5); },
  };
  /** 진화 아이콘 = 바탕 무기 + 금빛 · 별 */
  const evoIcon = id => c => {
    circ(c, 0, 0, 17); c.fillStyle = rg(c, 0, 0, 3, 17, 'rgba(255,230,120,.9)', 'rgba(255,170,40,.35)', 'rgba(255,150,30,0)'); c.fill();
    for (let i = 0; i < 8; i++) { c.save(); c.rotate((i * Math.PI) / 4 + 0.2); poly(c, [-1.6, -11, 0, -18, 1.6, -11]); c.fillStyle = 'rgba(255,240,170,.75)'; c.fill(); c.restore(); }
    c.save(); c.scale(0.9, 0.9); ICON[id](c); c.restore();
    star5(c, 11, -11, 5.4, 2.4); fs(c, lg(c, 0, -16, 0, -6, '#fff6a6', '#ffb01a'), 1.2, '#7a4a08');
  };
  A.addIcons(Object.fromEntries([...Object.entries(ICON).map(([k, f]) => ['sv_' + k, f]), ...MetaCore.SV_E.map(id => ['sv_e_' + id, evoIcon(id)])]));
  /** 도감 칸 · 판 칸 아이콘 이름 */
  const iconOf = key => { const [t, id] = key.split(':'); return t === 'e' ? 'sv_e_' + id : t === 'h' ? 'sv_' + ['', 'h_hole', 'h_dragon', 'h_laser'][+id] : 'sv_' + id; };

  /** 판 위 그림 한 벌 (k: 한 단위당 화소 · th: 테마 번호 0 ~ 29) */
  /** 괴물 그림 + 발밑 그림자 (+ 얼음) 를 한 장으로 — 판에서 괴물 하나를 한 번에 그려요 (r: 괴물 반지름 · 게임 단위)
   *  ox, oy = 그림 안에서 괴물 가운데 자리 (화소) · top = 가운데에서 몸 위 끝까지 (화소) */
  function bake(k, body, r, ice) {
    const R = Math.round(r * 1.1), sy = r * 1.1, ir = ice ? r * 1.15 + 1.5 : 0, bw = body.width, bh = body.height;
    const p = Math.max(0, Math.ceil(R * k - bw / 2), Math.ceil(ir * k - bw / 2)), pt = Math.max(0, Math.ceil(ir * k - bh / 2));
    const pb = Math.max(0, Math.ceil((sy + R * 0.42 + 1) * k - bh / 2), Math.ceil(ir * k - bh / 2));
    const cv = document.createElement('canvas'); cv.width = bw + 2 * p; cv.height = bh + pt + pb;
    const c = cv.getContext('2d'), ox = p + bw / 2, oy = pt + bh / 2;
    c.setTransform(k, 0, 0, k, ox, oy + sy * k); ell(c, 0, 0, R, R * 0.42); c.fillStyle = 'rgba(10,12,24,.28)'; c.fill();
    c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(ice ? tint(body, '#a8e0ff', 0.5) : body, p, pt);
    if (ice) {                                                         // 얼음 덩어리 (반투명 껍질 · 빛)
      c.setTransform(k, 0, 0, k, ox, oy); c.lineJoin = 'round';
      circ(c, 0, 0, r * 1.15); c.fillStyle = 'rgba(160,220,255,.26)'; c.fill(); c.lineWidth = 1.1; c.strokeStyle = 'rgba(235,250,255,.85)'; c.stroke();
      ell(c, -r * 0.45, -r * 0.55, r * 0.34, r * 0.15, -0.6); c.fillStyle = 'rgba(255,255,255,.6)'; c.fill();
      poly(c, [r * 0.5, -r * 0.2, r * 0.75, r * 0.05, r * 0.55, r * 0.3], false); c.lineWidth = 0.8; c.strokeStyle = 'rgba(255,255,255,.55)'; c.stroke();
    }
    cv.ox = ox; cv.oy = oy; cv.top = bh / 2; cv.w = cv.width / k; cv.h = cv.height / k;
    return cv;
  }
  const flipB = s => { const f = flipX(s); f.ox = s.width - s.ox; f.oy = s.oy; f.top = s.top; return f; };
  function build(k, th) {
    const pal = palOf(th), bi = bpalIdx(th);
    const mon = {};
    for (const id of Object.keys(MON)) {
      const p = { ...pal, ...((BPAL[id] || [])[bi] || {}) };
      const [w, h, oy] = SIZE[id], r = SurvCore.EN[id].r;
      const R0 = [0, 1].map(f => spr(k, w, h, c => { c.translate(0, oy); MON[id](c, f, p); }));
      const E0 = R0.map(s => spr(k, w * 1.55, h * 1.55, c => { c.drawImage(s, -s.width / k * 1.55 / 2, -s.height / k * 1.55 / 2, s.width / k * 1.55, s.height / k * 1.55); }));
      // 보통 · 맞았을 때(하양) · 얼었을 때(얼음) — 왼쪽은 뒤집어서
      const set = (B, rr) => { const n = B.map(s => bake(k, s, rr)), f = B.map(s => bake(k, tint(s, '#ffffff', 0.85), rr)), i = B.map(s => bake(k, s, rr, true)); return { n, f, i }; };
      const a = set(R0, r), e = set(E0, r * 1.55);
      mon[id] = { R: a.n, L: a.n.map(flipB), fR: a.f, fL: a.f.map(flipB), iR: a.i, iL: a.i.map(flipB), eR: e.n, eL: e.n.map(flipB), efR: e.f, efL: e.f.map(flipB), eiR: e.i, eiL: e.i.map(flipB) };
    }
    const two = (w, h, fn) => { const R = [0, 1].map(f => spr(k, w, h, c => fn(c, f))); return { R, L: R.map(flipX) }; };
    const pet = { cat: two(32, 24, (c, f) => { c.translate(-1, 3); PET.cat(c, f); }), leopard: two(42, 26, (c, f) => { c.translate(0, 2); PET.leopard(c, f); }),
      bw: two(30, 24, (c, f) => PET.bird(c, f, false)), bb: two(30, 24, (c, f) => PET.bird(c, f, true)), dragon: two(42, 36, (c, f) => { c.translate(2, 4); PET.dragon(c, f); }) };
    const hand = {}; for (const id of Object.keys(HAND)) hand[id] = spr(k, 52, 32, c => HAND[id](c));
    return { mon, shot: shots(k), pick: picks2(k), pet, hand, altar: [altar(k, false), altar(k, true)], iris: eyeIris(k), seg: wormSeg(k, 22), ground: ground(k, th), k };
  }
  /** 보스 그림 (보스 판에서 한 번) */
  function boss(k, id) {
    const [w, h, oy] = BSIZE[id];
    const R = [0, 1].map(f => spr(k, w, h, c => { c.translate(0, oy); BOSS[id](c, f); }));
    const o = { R, L: R.map(flipX) };
    o.fR = R.map(s => tint(s, '#ffffff', 0.8)); o.fL = o.fR.map(flipX);
    return o;
  }
  /** 홈 화면 스테이지 그림 (i: 1 ~ 30) */
  function banner(i, c, W, H) {
    const th = THEMES[i - 1], k = H / 150, tier = SurvCore.tierOf(i);
    const gr = ground(k * 0.8, i - 1);
    c.fillStyle = th.base; c.fillRect(0, 0, W, H);
    for (let x = 0; x < W; x += gr.width) for (let y = -gr.height / 3; y < H; y += gr.height) c.drawImage(gr, x, y);
    const gd = c.createLinearGradient(0, 0, 0, H); gd.addColorStop(0, 'rgba(0,0,0,0)'); gd.addColorStop(1, 'rgba(0,0,0,.55)'); c.fillStyle = gd; c.fillRect(0, 0, W, H);
    const id = SurvCore.STAGES[i - 1].boss, bk = k * (id === 'worm' ? 1 : 1.35), bs = boss(bk, id), bx = W * (id === 'worm' ? 0.66 : 0.72), by = H * 0.84;
    if (tier >= 2) { const a = c.createRadialGradient(bx, by - H * 0.3, 4, bx, by - H * 0.3, H * 0.55); a.addColorStop(0, tier >= 3 ? 'rgba(255,40,70,.55)' : 'rgba(255,190,60,.4)'); a.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = a; c.fillRect(0, 0, W, H); }
    const sh = A.shadow(bk, 40); c.drawImage(sh, bx - sh.width / 2, by - sh.height / 2);
    if (id === 'worm') { const sg = wormSeg(bk, 22); for (let j = 3; j >= 1; j--) c.drawImage(sg, bx + j * 19 * bk - sg.width / 2, by - 34 * bk + j * 10 * bk - sg.height / 2); }
    const s0 = bs.L[0]; c.drawImage(s0, bx - s0.width / 2, by - s0.height * 0.92);
    if (id === 'eye') { const ir = eyeIris(bk); c.drawImage(ir, bx - 8 * bk - ir.width / 2, by - s0.height * 0.92 + s0.height / 2 - ir.height / 2); }
    const pal = palOf(i - 1), ms = i > 20 ? [['tank', 0.47, 0.86, 1], ['bat', 0.57, 0.52, 0], ['skel', 0.93, 0.66, 0]] : i > 10 ? [['skel', 0.47, 0.86, 1], ['bat', 0.57, 0.52, 0], ['slime', 0.93, 0.7, 0]] : [['zombie', 0.48, 0.86, 1], ['runner', 0.57, 0.6, 0], ['zombie', 0.92, 0.66, 0]];
    for (const [id2, x, y, f] of ms) {
      const [w, h, oy] = SIZE[id2], p = { ...pal, ...((BPAL[id2] || [])[bpalIdx(i - 1)] || {}) }, sp = flipX(spr(k, w, h, cc => { cc.translate(0, oy); MON[id2](cc, f, p); }));
      c.drawImage(sp, W * x - sp.width / 2, H * y - sp.height / 2);
    }
  }
  return { MON, BOSS, BSIZE, THEMES, T, build, boss, banner, ground, ICON, iconOf, star5 };
})();
