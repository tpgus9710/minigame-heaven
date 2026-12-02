/* =====================================================================
 *  🎨 키우기 게임 그림 (v15.0) — 생존 특공대 · 궁수 던전이 같이 써요
 *  · 도트 · 이모지 없이 모두 캔버스 도형으로 그려요 (매끈한 만화풍: 진한 외곽선 + 부드러운 그늘)
 *  · 게임 판 그림은 처음에 지금 화면 크기(k = 한 칸당 화소)로 한 번 그려 두고 붙이기만 해요 (가볍게)
 *  · 홈 화면 아이콘은 그림을 작은 PNG 로 만들어 <img> 로 써요 (RpgArt.url)
 *  그리는 단위: 게임 단위 (주인공 키 ≈ 30)
 * ===================================================================== */
const RpgArt = (() => {
  const INK = '#1e2236';
  /** 그림 한 장: w × h (게임 단위) · draw(c) 는 가운데가 (0,0) 인 좌표로 그려요 */
  function spr(k, w, h, draw) {
    const cv = document.createElement('canvas');
    cv.width = Math.max(2, Math.ceil(w * k)); cv.height = Math.max(2, Math.ceil(h * k));
    const c = cv.getContext('2d');
    c.setTransform(k, 0, 0, k, cv.width / 2, cv.height / 2);
    c.lineJoin = 'round'; c.lineCap = 'round';
    draw(c);
    cv.w = w; cv.h = h;                  // 게임 단위 크기 (그릴 때 씀)
    return cv;
  }
  /* ── 도형 도구 ── */
  const circ = (c, x, y, r) => { c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); };
  const ell = (c, x, y, rx, ry, rot = 0) => { c.beginPath(); c.ellipse(x, y, Math.max(0.01, rx), Math.max(0.01, ry), rot, 0, Math.PI * 2); };
  const rr = (c, x, y, w, h, r) => { c.beginPath(); r = Math.min(r, w / 2, h / 2); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); };
  const poly = (c, pts, close = true) => { c.beginPath(); c.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]); if (close) c.closePath(); };
  /** 매끈한 닫힌 곡선 (점들을 지나는 부드러운 모양) */
  const blob = (c, pts) => {
    const n = pts.length / 2; c.beginPath();
    for (let i = 0; i <= n; i++) {
      const a = i % n, b = (i + 1) % n;
      const mx = (pts[a * 2] + pts[b * 2]) / 2, my = (pts[a * 2 + 1] + pts[b * 2 + 1]) / 2;
      if (i === 0) c.moveTo(mx, my); else c.quadraticCurveTo(pts[a * 2], pts[a * 2 + 1], mx, my);
    }
    c.closePath();
  };
  const fs = (c, fill, lw = 1.4, ink = INK) => { if (fill) { c.fillStyle = fill; c.fill(); } if (lw) { c.lineWidth = lw; c.strokeStyle = ink; c.stroke(); } };
  const lg = (c, x0, y0, x1, y1, ...st) => { const g = c.createLinearGradient(x0, y0, x1, y1); st.forEach((s, i) => g.addColorStop(i / Math.max(1, st.length - 1), s)); return g; };
  const rg = (c, x, y, r0, r1, ...st) => { const g = c.createRadialGradient(x, y, r0, x, y, r1); st.forEach((s, i) => g.addColorStop(i / Math.max(1, st.length - 1), s)); return g; };
  const shine = (c, x, y, rx, ry, a = 0.45) => { ell(c, x, y, rx, ry, -0.5); c.fillStyle = `rgba(255,255,255,${a})`; c.fill(); };
  /** 눈 한 쌍 (오른쪽을 봐요) */
  function eyes(c, x, y, gap, r, look = 0.6, col = '#1b1b2a') {
    for (const dx of [-gap / 2, gap / 2]) {
      ell(c, x + dx, y, r * 0.78, r); c.fillStyle = col; c.fill();
      circ(c, x + dx + r * 0.25 * look, y - r * 0.35, r * 0.33); c.fillStyle = '#fff'; c.fill();
    }
  }
  /** 맞았을 때 하얗게 · 어둡게 (만들 때 한 번) */
  function tint(src, col, a = 1) {
    const cv = document.createElement('canvas'); cv.width = src.width; cv.height = src.height; cv.w = src.w; cv.h = src.h;
    const c = cv.getContext('2d'); c.drawImage(src, 0, 0);
    c.globalCompositeOperation = 'source-atop'; c.globalAlpha = a; c.fillStyle = col; c.fillRect(0, 0, cv.width, cv.height);
    return cv;
  }
  /** 좌우 뒤집기 */
  function flipX(src) {
    const cv = document.createElement('canvas'); cv.width = src.width; cv.height = src.height; cv.w = src.w; cv.h = src.h;
    const c = cv.getContext('2d'); c.translate(cv.width, 0); c.scale(-1, 1); c.drawImage(src, 0, 0);
    return cv;
  }

  /* ═════════ 주인공 ═════════ */
  const SKIN = '#ffd8b5', SKIN_D = '#f0b48c';
  /** 생존 특공대 대원: 파란 머리띠 · 갈색 머리 · 청록 조끼 (f: 걸음 0 · 1 · 2) */
  function soldier(c, f) {
    const leg = f === 1 ? 2.2 : f === 2 ? -2.2 : 0, bob = f ? -0.7 : 0;
    // 다리
    rr(c, -5.2 + leg * 0.6, 6 + bob * 0.3, 4.6, 7.5, 2); fs(c, '#39405a');
    rr(c, 0.8 - leg * 0.6, 6 + bob * 0.3, 4.6, 7.5, 2); fs(c, '#39405a');
    rr(c, -5.8 + leg * 0.6, 11.6, 5.4, 3, 1.4); fs(c, '#262a3d', 1.1);
    rr(c, 0.4 - leg * 0.6, 11.6, 5.4, 3, 1.4); fs(c, '#262a3d', 1.1);
    c.translate(0, bob);
    // 몸 (흰 티셔츠 + 청록 조끼)
    rr(c, -7.5, -2.5, 15, 11.5, 4.5); fs(c, '#f3f4f8');
    rr(c, -6.6, -1.8, 13.2, 9.6, 3.6); fs(c, lg(c, 0, -2, 0, 8, '#3fb58f', '#2a8a6c'), 1.1);
    rr(c, -2.2, 0, 4.4, 4.2, 1.2); fs(c, '#257a5f', 0.9);
    rr(c, -6.8, 6, 13.6, 2.2, 1); fs(c, '#4b3a2e', 1);
    rr(c, 3.4, 5.6, 2.6, 3, 0.8); fs(c, '#d9a441', 0.8);
    // 머리
    c.save(); c.translate(0.6, -10.5);
    // 머리띠 꼬리 (뒤로 날려요)
    poly(c, [-8.4, -1.6, -13.2, -4.6, -12.2, -0.6]); fs(c, '#2f6fd0', 1.1);
    poly(c, [-8.4, -0.4, -12.6, 1.8, -10.4, 2.6]); fs(c, '#2f6fd0', 1.1);
    circ(c, 0, 0, 9); fs(c, SKIN, 1.5);
    // 머리카락 (뾰족뾰족)
    c.beginPath(); c.moveTo(-9, 0.5); c.quadraticCurveTo(-10.5, -9, -2, -10.4); c.lineTo(-0.5, -12.6); c.lineTo(1.6, -10); c.lineTo(4.4, -11.8); c.lineTo(5, -9);
    c.quadraticCurveTo(9.6, -7.6, 9.2, -1.8); c.quadraticCurveTo(5.5, -5.4, 0, -4.6); c.quadraticCurveTo(-5.5, -4.4, -9, 0.5); c.closePath(); fs(c, lg(c, 0, -12, 0, -1, '#6a4330', '#4a2d20'), 1.3);
    // 머리띠
    c.beginPath(); c.moveTo(-9, -1.4); c.quadraticCurveTo(0, -6.4, 9.1, -2.4); c.lineTo(9, 0.2); c.quadraticCurveTo(0, -3.8, -9, 1.2); c.closePath(); fs(c, '#3a82e6', 1.1);
    circ(c, 6.4, -1.8, 0.9); c.fillStyle = '#ffd34d'; c.fill();
    eyes(c, 3.2, 2.2, 5.2, 1.6, 1);
    ell(c, -0.8, 5, 1.6, 1, 0); c.fillStyle = 'rgba(255,120,120,.45)'; c.fill();
    ell(c, 8, 4.6, 1.2, 0.9, 0); c.fillStyle = 'rgba(255,120,120,.45)'; c.fill();
    c.beginPath(); c.moveTo(3.2, 6.1); c.quadraticCurveTo(5, 7.2, 6.6, 6); c.lineWidth = 0.9; c.strokeStyle = INK; c.stroke();
    c.restore();
  }
  /** 궁수 던전 궁수: 붉은 두건 망토 · 갈색 머리 · 화살통 */
  function archerHero(c, f) {
    const leg = f === 1 ? 2.2 : f === 2 ? -2.2 : 0, bob = f ? -0.7 : 0;
    rr(c, -5 + leg * 0.6, 6.2, 4.4, 7.2, 2); fs(c, '#6b4a33');
    rr(c, 0.8 - leg * 0.6, 6.2, 4.4, 7.2, 2); fs(c, '#6b4a33');
    rr(c, -5.6 + leg * 0.6, 11.6, 5.2, 3, 1.4); fs(c, '#3d2a1f', 1.1);
    rr(c, 0.4 - leg * 0.6, 11.6, 5.2, 3, 1.4); fs(c, '#3d2a1f', 1.1);
    c.translate(0, bob);
    // 망토 (뒤)
    c.beginPath(); c.moveTo(-6, -4); c.quadraticCurveTo(-11, 4, -9.5, 10); c.lineTo(-3, 8.5); c.lineTo(-4, -2); c.closePath(); fs(c, '#a92c42', 1.2);
    // 화살통
    rr(c, -9.4, -5.8, 4.2, 10, 1.6); fs(c, '#8a5a32', 1.1);
    poly(c, [-8.6, -6, -9.8, -9.6, -7.2, -7.2]); fs(c, '#f2f2f2', 0.8);
    poly(c, [-6.6, -6, -6.2, -9.8, -5.2, -6.6]); fs(c, '#ffd34d', 0.8);
    // 몸 (황토 튜닉)
    rr(c, -7, -2.5, 14, 11.2, 4.4); fs(c, lg(c, 0, -2, 0, 9, '#ecc27a', '#cf9a4c'));
    rr(c, -6.6, 5, 13.2, 2.2, 1); fs(c, '#5c3d27', 1);
    circ(c, 0, 6.1, 1.3); fs(c, '#ffd34d', 0.8);
    // 머리 + 두건
    c.save(); c.translate(0.6, -10.5);
    circ(c, 0, -0.5, 10.4); fs(c, lg(c, 0, -11, 0, 8, '#e04a5f', '#b3303f'), 1.5);
    circ(c, 1.4, 1, 8); fs(c, SKIN, 1.2);
    c.beginPath(); c.moveTo(-6.6, -1.5); c.quadraticCurveTo(-3, -7.8, 4, -6.4); c.quadraticCurveTo(8.8, -5, 9.2, 0.4); c.quadraticCurveTo(5.6, -3.4, 2.4, -2.2); c.quadraticCurveTo(-1, -3.2, -6.6, -1.5); c.closePath(); fs(c, '#7a4a2c', 1.1);
    eyes(c, 3.8, 2.4, 5, 1.6, 1);
    ell(c, 0, 5.2, 1.5, 0.9, 0); c.fillStyle = 'rgba(255,120,120,.45)'; c.fill();
    ell(c, 8.4, 4.8, 1.1, 0.8, 0); c.fillStyle = 'rgba(255,120,120,.45)'; c.fill();
    c.beginPath(); c.moveTo(3.8, 6.3); c.quadraticCurveTo(5.4, 7.2, 6.9, 6.1); c.lineWidth = 0.9; c.strokeStyle = INK; c.stroke();
    // 두건 끝 (뾰족)
    poly(c, [-8.8, -4, -13, -9, -7.2, -8.6]); fs(c, '#b3303f', 1.2);
    c.restore();
  }

  /* ═════════ 손에 든 무기 (오른쪽을 겨눠요 · 손잡이가 (0,0)) ═════════ */
  const WEAPON = {
    blaster(c) {
      rr(c, -2, -3, 14, 5.4, 2.2); fs(c, lg(c, 0, -3, 0, 2.4, '#f4f7ff', '#b9c4dd'));
      rr(c, 9, -2.2, 6, 3.6, 1.4); fs(c, '#3d4767', 1.1);
      rr(c, 2, -1.4, 6, 1.6, 0.8); c.fillStyle = '#4fd1ff'; c.fill();
      rr(c, -1, 1, 4, 5.4, 1.4); fs(c, '#3d4767', 1.1);
      circ(c, 15.6, -0.4, 1.2); c.fillStyle = '#7fe3ff'; c.fill();
    },
    shotgun(c) {
      rr(c, -6, -1.8, 9, 4.8, 2); fs(c, lg(c, 0, -2, 0, 3, '#b77a45', '#8a5530'));
      rr(c, 2, -2.6, 16, 3, 1.2); fs(c, '#5b6378', 1.1);
      rr(c, 2, 0.2, 14, 2.4, 1); fs(c, '#434a5e', 1);
      rr(c, 7, -0.4, 5, 3.6, 1.2); fs(c, '#8a5530', 1);
    },
    saber(c) {
      rr(c, -3, -1.8, 7, 3.6, 1.4); fs(c, '#4a5170', 1.1);
      rr(c, 3.6, -2.6, 2, 5.2, 0.8); fs(c, '#c9cfe0', 1);
      rr(c, 5, -1.3, 20, 2.6, 1.3); c.fillStyle = 'rgba(90,230,255,.45)'; c.fill();
      rr(c, 5.4, -0.7, 19.2, 1.4, 0.7); c.fillStyle = '#e9fdff'; c.fill();
    },
    launcher(c) {
      rr(c, -4, -3.6, 18, 7.2, 3); fs(c, lg(c, 0, -3.6, 0, 3.6, '#6fbf5a', '#3f8a35'));
      rr(c, 12.5, -4.2, 4, 8.4, 1.6); fs(c, '#2e3a2c', 1.1);
      rr(c, 0, 2.6, 4, 5, 1.2); fs(c, '#2e3a2c', 1);
      rr(c, 2, -5.6, 6, 2.4, 1); fs(c, '#2e3a2c', 1);
    },
    bow(c) {
      c.beginPath(); c.moveTo(2, -13); c.quadraticCurveTo(11, 0, 2, 13); c.lineWidth = 4.4; c.strokeStyle = INK; c.stroke();
      c.lineWidth = 2.6; c.strokeStyle = '#a0632f'; c.stroke();
      c.beginPath(); c.moveTo(2, -13); c.lineTo(2, 13); c.lineWidth = 0.8; c.strokeStyle = '#eee'; c.stroke();
      rr(c, 4.6, -2.2, 3, 4.4, 1); fs(c, '#5c3a20', 0.9);
    },
    xbow(c) {
      rr(c, -4, -2, 18, 4, 1.6); fs(c, '#7a4f2c', 1.1);
      c.beginPath(); c.moveTo(10, -11); c.quadraticCurveTo(15, 0, 10, 11); c.lineWidth = 4; c.strokeStyle = INK; c.stroke(); c.lineWidth = 2.4; c.strokeStyle = '#8f98ad'; c.stroke();
      c.beginPath(); c.moveTo(10, -11); c.lineTo(3, 0); c.lineTo(10, 11); c.lineWidth = 0.7; c.strokeStyle = '#ddd'; c.stroke();
      rr(c, 0, 1.4, 3.4, 5, 1); fs(c, '#4d3220', 1);
    },
    staff(c) {
      rr(c, -6, -1.2, 22, 2.4, 1.2); fs(c, '#6c4a2e', 1);
      circ(c, 18, 0, 4.4); fs(c, rg(c, 17, -1.4, 0.5, 4.8, '#f2d7ff', '#a35cff', '#5b2aa8'), 1.2);
      poly(c, [13.6, -3.4, 15, -5.6, 16, -3.2]); fs(c, '#d9b45a', 0.8);
      poly(c, [13.6, 3.4, 15, 5.6, 16, 3.2]); fs(c, '#d9b45a', 0.8);
    },
    boomer(c) {
      c.save(); c.translate(6, 0); c.rotate(-0.6);
      c.beginPath(); c.moveTo(-8, -1); c.quadraticCurveTo(0, -4.6, 8, -1); c.lineTo(8, 2.2); c.quadraticCurveTo(0, -1, -8, 2.2); c.closePath(); fs(c, '#e8913a', 1.2);
      c.rotate(1.25);
      c.beginPath(); c.moveTo(-1, -1); c.quadraticCurveTo(3, -3, 8, -1); c.lineTo(8, 2.2); c.quadraticCurveTo(3, 0, -1, 2.2); c.closePath(); fs(c, '#e8913a', 1.2);
      c.restore();
    },
  };

  /* ═════════ 장비 아이콘 (홈 화면 · 가운데 (0,0) · 크기 약 40) ═════════ */
  const ITEM = {
    // 생존 특공대
    blaster: c => { c.scale(1.7, 1.7); c.translate(-6, 0); c.rotate(-0.5); WEAPON.blaster(c); },
    shotgun: c => { c.scale(1.45, 1.45); c.translate(-6, 0); c.rotate(-0.55); WEAPON.shotgun(c); },
    saber: c => { c.scale(1.35, 1.35); c.translate(-10, 6); c.rotate(-0.75); WEAPON.saber(c); },
    launcher: c => { c.scale(1.45, 1.45); c.translate(-6, 0); c.rotate(-0.5); WEAPON.launcher(c); },
    dogtag: c => { c.beginPath(); c.moveTo(-9, -14); c.quadraticCurveTo(0, 2, 9, -14); c.lineWidth = 1.6; c.strokeStyle = '#9aa3b6'; c.setLineDash([1.6, 1.4]); c.stroke(); c.setLineDash([]);
      rr(c, -6, -4, 12, 16, 4); fs(c, lg(c, 0, -4, 0, 12, '#eef1f7', '#a9b2c6'), 1.4); poly(c, [-3, 2, 3, 2], false); c.lineWidth = 1.2; c.strokeStyle = '#6f7a92'; c.stroke(); poly(c, [-3, 6, 2, 6], false); c.stroke(); circ(c, 0, -1, 1.1); c.fillStyle = INK; c.fill(); },
    pendant: c => { c.beginPath(); c.moveTo(-10, -14); c.quadraticCurveTo(0, 0, 10, -14); c.lineWidth = 1.6; c.strokeStyle = '#d9b45a'; c.stroke();
      poly(c, [0, -6, 8, 2, 0, 13, -8, 2]); fs(c, lg(c, 0, -6, 0, 13, '#9ef6ff', '#2bb6d8'), 1.5); poly(c, [0, -6, 3, 2, 0, 13], false); c.lineWidth = 0.8; c.strokeStyle = 'rgba(255,255,255,.7)'; c.stroke(); },
    tglove: c => gloveShape(c, '#3d4660', '#59627d'),
    gauntlet: c => { gloveShape(c, '#b8c1d6', '#e4e9f3'); rr(c, -7, 5, 14, 4, 1.4); fs(c, '#ff7a3d', 1); },
    vest: c => vestShape(c, '#3fb58f', '#2a8a6c', true),
    suit: c => { vestShape(c, '#6b7aa6', '#46527a', false); circ(c, 0, -2, 3); fs(c, rg(c, 0, -2, 0, 3, '#e6fbff', '#4fd1ff'), 1); },
    belt: c => beltShape(c, '#6a4d33', '#d9a441', 'ammo'),
    ebelt: c => beltShape(c, '#3a4466', '#4fd1ff', 'cell'),
    boots: c => bootShape(c, '#4a4f5f', '#2f3342', '#7a7f90'),
    sneaker: c => bootShape(c, '#ff6a5a', '#f2f3f7', '#3a82e6', true),
    // 궁수 던전
    bow: c => { c.scale(1.35, 1.35); c.translate(-4, 0); c.rotate(-0.6); WEAPON.bow(c); c.beginPath(); c.moveTo(-6, 0); c.lineTo(10, 0); c.lineWidth = 1.2; c.strokeStyle = '#5c3a20'; c.stroke(); poly(c, [10, -1.6, 13.2, 0, 10, 1.6]); fs(c, '#c9cfe0', 0.8); },
    xbow: c => { c.scale(1.35, 1.35); c.translate(-5, 0); c.rotate(-0.5); WEAPON.xbow(c); },
    staff: c => { c.scale(1.3, 1.3); c.translate(-6, 6); c.rotate(-0.8); WEAPON.staff(c); },
    boomer: c => { c.scale(1.6, 1.6); c.translate(-6, 1); WEAPON.boomer(c); },
    fang: c => { c.beginPath(); c.moveTo(-10, -14); c.quadraticCurveTo(0, 0, 10, -14); c.lineWidth = 1.6; c.strokeStyle = '#8a5a32'; c.stroke();
      for (const [x, r] of [[-6, -0.3], [0, 0], [6, 0.3]]) { c.save(); c.translate(x, -4); c.rotate(r); c.beginPath(); c.moveTo(-2.6, 0); c.quadraticCurveTo(-2, 10, 0, 14); c.quadraticCurveTo(2, 10, 2.6, 0); c.closePath(); fs(c, '#f5efe0', 1.2); c.restore(); } },
    jewel: c => { c.beginPath(); c.moveTo(-10, -14); c.quadraticCurveTo(0, 0, 10, -14); c.lineWidth = 1.6; c.strokeStyle = '#d9b45a'; c.stroke();
      circ(c, 0, 2, 9); fs(c, '#d9b45a', 1.4); circ(c, 0, 2, 6.4); fs(c, rg(c, -2, 0, 0.5, 7, '#ffd0d8', '#ff3d6e', '#a3123a'), 1.2); shine(c, -2, -0.5, 2, 1.2, 0.6); },
    aglove: c => gloveShape(c, '#8a5a32', '#b07a48'),
    bracer: c => { rr(c, -9, -10, 18, 20, 5); fs(c, lg(c, 0, -10, 0, 10, '#a8703f', '#7a4d29'), 1.5); for (const y of [-4, 2]) { rr(c, -9, y, 18, 2.6, 1); fs(c, '#5c3a20', 0.8); } circ(c, 0, -0.6, 2.4); fs(c, '#4fd1ff', 1); },
    leather: c => vestShape(c, '#b07a48', '#7a4d29', true),
    robe: c => { c.beginPath(); c.moveTo(-8, -12); c.lineTo(8, -12); c.lineTo(13, 13); c.lineTo(-13, 13); c.closePath(); fs(c, lg(c, 0, -12, 0, 13, '#eef1f7', '#9aa5bd'), 1.5); poly(c, [-4, -12, 0, -5, 4, -12], false); c.lineWidth = 1.2; c.strokeStyle = INK; c.stroke(); rr(c, -10, 2, 20, 3, 1); fs(c, '#6b7aa6', 1); },
    guard: c => beltShape(c, '#7a4d29', '#d9b45a', 'gem'),
    pouch: c => { beltShape(c, '#6a4d33', '#a0632f', 'none'); rr(c, -6, -2, 12, 12, 4); fs(c, '#4f8a3a', 1.3); poly(c, [-2, -2, 0, -7, 2, -2]); fs(c, '#7bd34a', 1); },
    wboots: c => { bootShape(c, '#4fb0c6', '#2e7d91', '#e8f7fb'); for (const y of [-8, -3]) { c.beginPath(); c.moveTo(-14, y); c.quadraticCurveTo(-11, y - 2.4, -8, y); c.lineWidth = 1.2; c.strokeStyle = '#bfefff'; c.stroke(); } },
    lshoe: c => bootShape(c, '#9a673a', '#6b4526', '#d9a441'),
  };
  function gloveShape(c, a, b) {
    c.beginPath(); c.moveTo(-7, 12); c.lineTo(-8, -1); c.quadraticCurveTo(-11, -4, -9, -7); c.quadraticCurveTo(-6.5, -8, -5.5, -4); c.lineTo(-5, -11); c.quadraticCurveTo(-3, -13.5, -1, -11); c.lineTo(-0.5, -12.5); c.quadraticCurveTo(1.8, -14.5, 3.4, -12); c.lineTo(4, -11);
    c.quadraticCurveTo(6.4, -12.5, 7.4, -9.5); c.lineTo(8, 12); c.closePath(); fs(c, lg(c, 0, -13, 0, 12, b, a), 1.5);
    rr(c, -8, 6, 16, 6.4, 2); fs(c, a, 1.2);
  }
  function vestShape(c, a, b, pockets) {
    c.beginPath(); c.moveTo(-6, -13); c.lineTo(-2.5, -7); c.lineTo(2.5, -7); c.lineTo(6, -13); c.lineTo(12, -9); c.lineTo(12, 12); c.lineTo(-12, 12); c.lineTo(-12, -9); c.closePath(); fs(c, lg(c, 0, -13, 0, 12, a, b), 1.5);
    c.beginPath(); c.moveTo(0, -7); c.lineTo(0, 12); c.lineWidth = 1; c.strokeStyle = 'rgba(0,0,0,.35)'; c.stroke();
    if (pockets) { rr(c, -9.5, 1, 6.5, 6, 1.4); fs(c, b, 1); rr(c, 3, 1, 6.5, 6, 1.4); fs(c, b, 1); }
  }
  function beltShape(c, a, buckle, kind) {
    rr(c, -15, -4, 30, 8, 3); fs(c, lg(c, 0, -4, 0, 4, a, '#3b2a1c'), 1.4);
    if (kind === 'ammo') for (let i = 0; i < 4; i++) { rr(c, -13 + i * 3.4, -7, 2.4, 6, 1); fs(c, '#d9a441', 0.8); rr(c, 4 + i * 3, -7, 2.4, 6, 1); fs(c, '#d9a441', 0.8); }
    if (kind === 'cell') for (const x of [-11, 7]) { rr(c, x, -6, 4.4, 9, 1.4); fs(c, '#2a3352', 1); rr(c, x + 1, -4.4, 2.4, 5.6, 0.8); c.fillStyle = buckle; c.fill(); }
    rr(c, -4.5, -5.5, 9, 11, 2.2); fs(c, buckle, 1.3);
    rr(c, -2, -2.8, 4, 5.6, 1); c.fillStyle = 'rgba(0,0,0,.3)'; c.fill();
    if (kind === 'gem') { circ(c, 0, 0, 2.6); fs(c, '#3d9bff', 1); }
  }
  function bootShape(c, a, sole, lace, sneaker) {
    c.beginPath(); c.moveTo(-7, -13); c.lineTo(3, -13); c.lineTo(4, -1); c.quadraticCurveTo(13, 0, 13.5, 6); c.lineTo(13.5, 9); c.lineTo(-8, 9); c.closePath(); fs(c, lg(c, 0, -13, 0, 9, a, a), 1.5);
    rr(c, -8.6, 7, 23, 5, 2.2); fs(c, sole, 1.3);
    for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(-4, -9 + i * 3.4); c.lineTo(2, -9 + i * 3.4 + (sneaker ? 0 : 1)); c.lineWidth = 1.3; c.strokeStyle = lace; c.stroke(); }
    if (sneaker) { c.beginPath(); c.moveTo(-6, 2); c.quadraticCurveTo(3, -2, 9, 5); c.lineWidth = 2; c.strokeStyle = lace; c.stroke(); }
  }

  /* ═════════ 돈 · 기타 아이콘 ═════════ */
  const CUR = {
    gold: c => { circ(c, 0, 0, 11); fs(c, lg(c, 0, -11, 0, 11, '#ffe27a', '#f2a91e'), 1.6, '#9a5a08'); circ(c, 0, 0, 7.6); c.lineWidth = 1.3; c.strokeStyle = 'rgba(154,90,8,.6)'; c.stroke();
      star(c, 0, 0.3, 5.2, 2.3); c.fillStyle = '#fff3c4'; c.fill(); shine(c, -4.5, -5.5, 3, 1.6, 0.55); },
    gem: c => { poly(c, [-10, -3, -5, -10, 5, -10, 10, -3, 0, 11]); fs(c, lg(c, 0, -10, 0, 11, '#bff0ff', '#3d9bff', '#2156c4'), 1.6, '#173b86');
      poly(c, [-10, -3, 10, -3], false); c.lineWidth = 1; c.strokeStyle = 'rgba(255,255,255,.7)'; c.stroke(); poly(c, [-5, -10, -3, -3, 0, 11, 3, -3, 5, -10], false); c.lineWidth = 0.8; c.stroke(); },
    power: c => { poly(c, [-7, 9, -9, -2, -4, 2, 0, -10, 4, 2, 9, -2, 7, 9]); fs(c, lg(c, 0, -10, 0, 9, '#ffe27a', '#ff8a1e'), 1.5, '#8a3c08'); },
    chest: c => chestShape(c, '#b5733a', '#ffd34d'),
    chestG: c => chestShape(c, '#4b6bd8', '#ffd34d'),
    chestF: c => chestShape(c, '#3fb58f', '#ffffff'),
    chestD: c => { chestShape(c, '#34b4ea', '#eafcff');                         // 다이아 상자 (v16.1)
      poly(c, [-3.6, -5, -1.8, -7.6, 1.8, -7.6, 3.6, -5, 0, 0.8]); fs(c, lg(c, 0, -7.6, 0, 0.8, '#ffffff', '#8ff0ff', '#2a8fd0'), 0.9, '#163e7a');
      c.fillStyle = '#ffffff'; star(c, -12, -12, 3, 1.1); c.fill(); star(c, 12.5, -8.5, 2.2, 0.8); c.fill(); star(c, 9, 10, 1.8, 0.7); c.fill(); },
    lock: c => { rr(c, -8, -2, 16, 13, 3); fs(c, '#9aa5b4', 1.5); c.beginPath(); c.arc(0, -2, 5.5, Math.PI, 0); c.lineWidth = 3; c.strokeStyle = INK; c.stroke(); c.lineWidth = 1.6; c.strokeStyle = '#c8d0dc'; c.stroke(); circ(c, 0, 4, 1.8); c.fillStyle = INK; c.fill(); },
    starOn: c => { star(c, 0, 0.8, 11, 5); fs(c, lg(c, 0, -11, 0, 11, '#fff3a6', '#ffb01a'), 1.5, '#9a5a08'); },
    starOff: c => { star(c, 0, 0.8, 11, 5); fs(c, '#3a4058', 1.5, '#262a3d'); },
    atk: c => { c.rotate(-0.78); rr(c, -1.8, -13, 3.6, 18, 1.2); fs(c, lg(c, -2, 0, 2, 0, '#f4f7ff', '#aab4cc'), 1.3); rr(c, -6, 4.4, 12, 3, 1.2); fs(c, '#d9a441', 1.2); rr(c, -1.6, 7, 3.2, 6, 1.2); fs(c, '#6a4d33', 1.1); },
    hp: c => heart(c, '#ff5a6e', '#c8243c'),
    heal: c => { heart(c, '#4fd18a', '#23935a'); rr(c, -1.5, -5, 3, 9, 1); c.fillStyle = '#fff'; c.fill(); rr(c, -4.5, -2, 9, 3, 1); c.fill(); },
    xp: c => { poly(c, [0, -12, 8, 0, 0, 12, -8, 0]); fs(c, lg(c, 0, -12, 0, 12, '#c8ffe4', '#2fd18f', '#13895a'), 1.5, '#0c5a3a'); shine(c, -2, -4, 2, 1.2); },
    shield: c => { c.beginPath(); c.moveTo(0, -12); c.quadraticCurveTo(7, -9, 10, -9); c.quadraticCurveTo(10, 7, 0, 12); c.quadraticCurveTo(-10, 7, -10, -9); c.quadraticCurveTo(-7, -9, 0, -12); c.closePath(); fs(c, lg(c, 0, -12, 0, 12, '#bfe4ff', '#3d9bff'), 1.5); },
    speed: c => { bootShape(c, '#4fb0c6', '#2e7d91', '#e8f7fb'); },
    crit: c => { circ(c, 0, 0, 10); fs(c, '#ffecec', 1.5); circ(c, 0, 0, 6); fs(c, '#ff5a6e', 1.2); circ(c, 0, 0, 2.2); fs(c, '#fff', 1); },
  };
  function star(c, x, y, R, r) { c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r : R; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); }
  function heart(c, a, b) { c.beginPath(); c.moveTo(0, 11); c.bezierCurveTo(-14, 1, -9, -12, 0, -5); c.bezierCurveTo(9, -12, 14, 1, 0, 11); c.closePath(); fs(c, lg(c, 0, -10, 0, 11, a, b), 1.5); shine(c, -5, -4, 2.6, 1.6); }
  function chestShape(c, body, trim) {
    rr(c, -14, -4, 28, 16, 3); fs(c, lg(c, 0, -4, 0, 12, body, '#5b3a1e'), 1.6);
    c.beginPath(); c.moveTo(-14, -3); c.quadraticCurveTo(-14, -14, 0, -14); c.quadraticCurveTo(14, -14, 14, -3); c.closePath(); fs(c, lg(c, 0, -14, 0, -3, body, body), 1.6);
    for (const x of [-9, 9]) { rr(c, x - 1.8, -13.4, 3.6, 25, 1); fs(c, trim, 1); }
    rr(c, -3.6, -6, 7.2, 8, 1.6); fs(c, trim, 1.2); circ(c, 0, -1.4, 1.3); c.fillStyle = INK; c.fill();
  }

  /* ═════════ 줍는 것 · 탄 · 효과 (판 위) ═════════ */
  function pickups(k) {
    const P = {};
    P.xp0 = spr(k, 9, 11, c => { poly(c, [0, -4.6, 3.4, 0, 0, 4.6, -3.4, 0]); fs(c, lg(c, 0, -5, 0, 5, '#bfe9ff', '#3d9bff'), 0.9, '#163e7a'); });
    P.xp1 = spr(k, 11, 13, c => { poly(c, [0, -5.6, 4.2, 0, 0, 5.6, -4.2, 0]); fs(c, lg(c, 0, -6, 0, 6, '#d2ffe7', '#2fd18f'), 1, '#0c5a3a'); });
    P.xp2 = spr(k, 14, 16, c => { poly(c, [0, -7, 5.4, 0, 0, 7, -5.4, 0]); fs(c, lg(c, 0, -7, 0, 7, '#f2d9ff', '#a35cff'), 1.1, '#4a1f86'); shine(c, -1.4, -2.4, 1.2, 0.8, 0.7); });
    P.coin = spr(k, 11, 11, c => { c.scale(0.42, 0.42); CUR.gold(c); });
    P.meat = spr(k, 16, 12, c => { ell(c, 1.5, 0, 6, 4.4, 0); fs(c, lg(c, 0, -4, 0, 4, '#e8805a', '#b0472c'), 1.1); rr(c, -7.5, -1, 5.5, 2, 1); fs(c, '#f5efe0', 0.9); circ(c, -7.5, -1.4, 1.5); fs(c, '#f5efe0', 0.9); circ(c, -7.5, 1, 1.5); fs(c, '#f5efe0', 0.9); });
    P.magnet = spr(k, 15, 15, c => { c.beginPath(); c.arc(0, 0, 5, Math.PI, 0); c.lineWidth = 4.6; c.strokeStyle = INK; c.stroke(); c.lineWidth = 3; c.strokeStyle = '#ff4d5e'; c.stroke();
      for (const x of [-5, 5]) { rr(c, x - 2.3, -0.5, 4.6, 5, 0.8); fs(c, '#e8ecf4', 0.9); } });
    P.bomb = spr(k, 15, 16, c => { circ(c, 0, 1.5, 5.6); fs(c, rg(c, -1.6, -0.5, 0.5, 6, '#6a7290', '#262a3d'), 1); rr(c, -1.6, -5.6, 3.2, 2.6, 0.6); fs(c, '#8a92a8', 0.8); c.beginPath(); c.moveTo(0.4, -5.6); c.quadraticCurveTo(3, -7.4, 3.6, -5); c.lineWidth = 1; c.strokeStyle = '#d9a441'; c.stroke(); circ(c, 3.8, -5.2, 1.2); c.fillStyle = '#ffb02e'; c.fill(); });
    P.chest = spr(k, 22, 20, c => { c.scale(0.7, 0.7); chestShape(c, '#4b6bd8', '#ffd34d'); });
    P.heart = spr(k, 14, 13, c => { c.scale(0.55, 0.55); heart(c, '#ff5a6e', '#c8243c'); });
    return P;
  }
  /** 바닥 그림자 (반지름 r 마다 한 장) */
  const shadowCache = new Map();
  function shadow(k, r) {
    const key = k.toFixed(2) + ':' + r;
    if (!shadowCache.has(key)) shadowCache.set(key, spr(k, r * 2.2, r * 1.1, c => { ell(c, 0, 0, r, r * 0.42); c.fillStyle = 'rgba(10,12,24,.28)'; c.fill(); }));
    return shadowCache.get(key);
  }

  /* ═════════ 홈 화면용 PNG ═════════ */
  const urls = new Map();
  /** kind: 'item' | 'cur' | 'hero' | 'weapon' · id · px: 그림 크기(화면 px) */
  function url(kind, id, px = 64, extra) {
    const key = kind + ':' + id + ':' + px + ':' + (extra || '');
    if (urls.has(key)) return urls.get(key);
    const dpr = Math.min(3, Math.max(2, window.devicePixelRatio || 1));
    const k = (px * dpr) / 40;
    let cv;
    if (kind === 'item' && ITEM[id]) cv = spr(k, 40, 40, c => { c.save(); ITEM[id](c); c.restore(); });
    else if (kind === 'cur' && CUR[id]) cv = spr(k, 40, 40, c => { c.scale(1.45, 1.45); CUR[id](c); });
    else if (kind === 'hero') cv = spr(k, 40, 40, c => { c.scale(0.9, 0.9); c.translate(0, 5); (id === 'archer' ? archerHero : soldier)(c, 0); if (extra && WEAPON[extra]) { c.translate(5, 4); WEAPON[extra](c); } });
    else if (kind === 'extra' && EXTRA[id]) cv = spr(k, 40, 40, c => EXTRA[id](c));
    else cv = spr(k, 40, 40, c => { circ(c, 0, 0, 12); fs(c, '#555'); });
    const u = cv.toDataURL('image/png');
    urls.set(key, u);
    return u;
  }
  /** 게임에서 쓰는 아이콘을 더 넣을 수 있어요 (스킬 · 어빌리티 — surv.js · archer.js 가 넣어요) */
  const EXTRA = {};
  const addIcons = o => Object.assign(EXTRA, o);
  const img = (kind, id, px = 40, cls = '', extra) => `<img class="ri ${cls}" src="${url(kind, id, px, extra)}" width="${px}" height="${px}" alt="" draggable="false">`;

  /** 판 위 그림 한 벌: 주인공(걸음 3장 × 좌우) · 무기 · 줍는 것 */
  function build(k, game) {
    const hero = game === 'archer' ? archerHero : soldier;
    const H = { R: [0, 1, 2].map(f => spr(k, 36, 46, c => { c.translate(0, 4); hero(c, f); })) };   // 발끝 ≈ +18.6 · 머리 끝 ≈ −19
    H.L = H.R.map(flipX);
    H.hitR = H.R.map(s => tint(s, '#ff4d5e', 0.55)); H.hitL = H.hitR.map(flipX);
    const W = {};
    for (const id of Object.keys(WEAPON)) W[id] = spr(k, 44, 32, c => WEAPON[id](c));
    return { hero: H, weapon: W, pick: pickups(k), k };
  }
  return { INK, spr, circ, ell, rr, poly, blob, fs, lg, rg, shine, eyes, star, heart, tint, flipX, shadow, build, url, img, addIcons, ITEM, CUR, WEAPON, soldier, archerHero };
})();
