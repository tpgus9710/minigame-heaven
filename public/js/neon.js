/* =====================================================================
 *  🛸 네온 호라이즌 (v15.0) — 3D 호버 레이싱 (보내 준 NEON HORIZON 3D 를 사이트에 맞게 옮기고 키웠어요)
 *  · 코스 10개(완주 · 오브 80% · 안 부딪히기 = 별 3개) + 무한 질주(최고 점수 순위) · 저장: js/meta.js
 *  · 골드로 기체 6대 사기 · 기체마다 튜닝 3가지(조향 · 니트로 · 자석)
 *  · 조작: ◀ ▶ (A D · 방향키) 좌우 · 점프(스페이스) 장애물 넘기 · 니트로(Shift · W · ↑) 빠르게 + 점수 2배
 *  · Three.js r128 (vendor/three-r128, MIT) — 이 게임을 처음 열 때만 불러와요
 *  · 가볍게: 모양 · 재질은 한 벌만 만들어 돌려 쓰고(장애물은 미리 만들어 둔 것 재사용) · 불꽃 입자는 한 번에 그려요
 * ===================================================================== */
makeScreen('neon', {
  title: '네온 호라이즌',
  status: '',
  stats: [['a', '골드'], ['b', '최고 점수']],
  body: `<div class="rpg-wrap nh-wrap" id="neon-wrap"><canvas class="rpg-cv" id="neon-cv" aria-label="네온 호라이즌 화면"></canvas>
    <div class="nh-hud hidden" id="neon-hud"><div class="nh-prog"><i id="nh-prog"></i></div>
      <div class="nh-row"><span class="nh-pill"><small>속도</small><b id="nh-spd">0</b></span><span class="nh-pill"><small id="nh-sc-l">오브</small><b id="nh-sc">0</b></span><span class="nh-pill nh-sh" id="nh-sh">${icon('shield')}<b>쉴드</b></span></div>
      <div class="nh-nitro"><small>니트로</small><i><i id="nh-nitro"></i></i></div><div class="nh-toast" id="nh-toast"></div></div>
    <div class="nh-pad hidden" id="neon-pad"><div class="nh-l"><button data-nh="left" aria-label="왼쪽">◀</button><button data-nh="right" aria-label="오른쪽">▶</button></div>
      <div class="nh-r"><button data-nh="jump" class="j">점프</button><button data-nh="boost" class="b">니트로</button></div></div>
    <div class="nh-home" id="neon-home"></div><div class="rg-modal hidden" id="neon-modal"></div></div>`,
});
$('#scr-neon').dataset.fitSelf = '1';
{ const head = $('#scr-neon .game-head'), at = head && head.querySelector('[data-act=leaveGame]');   // 순위 버튼 (board.js 가 먼저 읽혀서 여기서 붙여요)
  if (at && !head.querySelector('.gh-rank')) at.insertAdjacentHTML('beforebegin', `<button class="btn ghost gh-rank" data-act="board" data-game="neon" title="순위표">${icon('trophy')}<span class="gh-mt">순위</span></button>`); }

const NH_THEMES = [
  { sky: 0x050714, fog: 0.0095, road: 0x0b1022, grid: 0x00f0ff, grid2: 0x1e293b, rail: 0x00f0ff, pillar: 0x111827, strip: 0xff2a85, sun: 0xff2a85, hemi: 0x7dd3fc },
  { sky: 0x1a0820, fog: 0.009, road: 0x1a1024, grid: 0xff8a3d, grid2: 0x3a1f2e, rail: 0xffb03a, pillar: 0x241426, strip: 0xff5a8a, sun: 0xffb03a, hemi: 0xffc08a },
  { sky: 0x020a12, fog: 0.012, road: 0x061a22, grid: 0x2affc8, grid2: 0x0f2f2a, rail: 0x2affc8, pillar: 0x0a1f24, strip: 0x00f0ff, sun: 0x2affc8, hemi: 0x8affea },
  { sky: 0x140c04, fog: 0.008, road: 0x1f160a, grid: 0xffd23f, grid2: 0x3a2a10, rail: 0xffd23f, pillar: 0x2a1f10, strip: 0xff8a3d, sun: 0xff6a2a, hemi: 0xffe0a0 },
  { sky: 0x040818, fog: 0.0085, road: 0x0a1430, grid: 0x7affb0, grid2: 0x1a2f4a, rail: 0xb48aff, pillar: 0x101a3a, strip: 0x7affb0, sun: 0xb48aff, hemi: 0xa0c8ff },
  { sky: 0x140206, fog: 0.011, road: 0x1f080e, grid: 0xff3d5a, grid2: 0x3a1018, rail: 0xff3d5a, pillar: 0x24080e, strip: 0xffd23f, sun: 0xff3d5a, hemi: 0xff9a9a },
  { sky: 0x02060c, fog: 0.012, road: 0x07101c, grid: 0x3d9bff, grid2: 0x0f2340, rail: 0x7fe3ff, pillar: 0x0a1424, strip: 0x3d9bff, sun: 0x7fe3ff, hemi: 0x9fd6ff },
  { sky: 0x0c0418, fog: 0.01, road: 0x150a26, grid: 0xc77dff, grid2: 0x2a1640, rail: 0xc77dff, pillar: 0x1a0c2e, strip: 0x2affc8, sun: 0xc77dff, hemi: 0xd8b0ff },
  { sky: 0x000000, fog: 0.013, road: 0x0a0a10, grid: 0xffffff, grid2: 0x22222e, rail: 0xff2a85, pillar: 0x101018, strip: 0x00f0ff, sun: 0xffffff, hemi: 0xb0b0c8 },
  { sky: 0x08020e, fog: 0.011, road: 0x12081c, grid: 0xffd23f, grid2: 0x2e1a3a, rail: 0xff2a85, pillar: 0x1a0c24, strip: 0xffd23f, sun: 0xff2a85, hemi: 0xffb0d0 },
];
const NH_COURSES = [
  { n: '네온 시티', mix: [['bar', 6], ['hur', 3]] },
  { n: '선셋 하이웨이', mix: [['bar', 6], ['hur', 3], ['dbl', 1]] },
  { n: '사이버 터널', mix: [['bar', 5], ['hur', 3], ['move', 2]] },
  { n: '모래 그리드', mix: [['bar', 5], ['hur', 3], ['move', 2], ['gap', 1]] },
  { n: '오로라 다리', mix: [['bar', 4], ['hur', 3], ['move', 2], ['gap', 2]] },
  { n: '레드 존', mix: [['bar', 4], ['hur', 3], ['move', 3], ['gap', 2], ['dbl', 1]] },
  { n: '데이터 해협', mix: [['bar', 4], ['hur', 3], ['move', 3], ['gap', 2], ['dbl', 2]] },
  { n: '퀀텀 루프', mix: [['bar', 3], ['hur', 3], ['move', 3], ['gap', 3], ['dbl', 2]] },
  { n: '블랙홀 가도', mix: [['bar', 3], ['hur', 3], ['move', 4], ['gap', 3], ['dbl', 2]] },
  { n: '호라이즌 끝', mix: [['bar', 3], ['hur', 3], ['move', 4], ['gap', 4], ['dbl', 3]] },
];
const NH_SHIP_C = { spark: [0x0ea5e9, 0x00f0ff], blade: [0xe11d74, 0xff5ab0], thunder: [0xf2b51e, 0xffe27a], phantom: [0x4a2a8a, 0x2affc8], nova: [0xe8ecf4, 0xff8a3d], omega: [0x1a1a24, 0xffcf4d] };
const NH_HALF = 8.2;
const nhFmt = n => Math.round(n || 0).toLocaleString('ko-KR');

const Neon = {
  mode: 'home', over: true, tab: 'course', course: 1, view: null, built: false,
  /* ── 열기 ── */
  async start() {
    stopLocal();
    S.solo = 'neon';
    show('neon');
    document.body.classList.remove('tarea');
    this.over = false; this.mode = 'home';
    RpgScreen.fit('neon');
    $('#neon-home').innerHTML = '<div class="rh-load">3D 화면을 준비하는 중…</div>';
    try { await this.three(); } catch { $('#neon-home').innerHTML = '<div class="rh-load">3D 화면을 불러오지 못했어요. 새로 고침해 주세요.</div>'; return; }
    if (this.over || S.screen !== 'neon') return;
    if (!this.built) this.build3d();
    this.resize(true);
    await this.homeOpen();
    if (this.over) return;
    gameLoop(dt => this.frame(dt));
  },
  three() {
    if (window.THREE) return Promise.resolve();
    if (this._load) return this._load;
    this._load = new Promise((res, rej) => { const s = document.createElement('script'); s.src = '/vendor/three-r128/three.min.js'; s.onload = () => res(); s.onerror = () => { this._load = null; rej(); }; document.head.appendChild(s); });
    return this._load;
  },
  /* ═════════ 3D 장면 (한 번만 만들어요) ═════════ */
  build3d() {
    const T = THREE, cv = $('#neon-cv'), dpr = Math.min(2, window.devicePixelRatio || 1);
    this.ren = new T.WebGLRenderer({ canvas: cv, antialias: dpr < 2, powerPreference: 'high-performance' });
    this.ren.setPixelRatio(dpr);
    const sc = this.scene = new T.Scene();
    this.cam = new T.PerspectiveCamera(62, 1, 0.2, 280);
    this.hemi = new T.HemisphereLight(0x7dd3fc, 0x0b1026, 0.95); sc.add(this.hemi);
    const dl = new T.DirectionalLight(0xffffff, 0.9); dl.position.set(12, 26, 16); sc.add(dl);
    this.sun = new T.Mesh(new T.CircleGeometry(28, 40), new T.MeshBasicMaterial({ color: 0xff2a85, transparent: true, opacity: 0.8, fog: false })); this.sun.position.set(0, 20, -210); sc.add(this.sun);
    this.roadMat = new T.MeshLambertMaterial({ color: 0x0b1022 });
    const road = new T.Mesh(new T.PlaneGeometry(NH_HALF * 2 + 2.4, 340), this.roadMat); road.rotation.x = -Math.PI / 2; road.position.set(0, 0, -140); sc.add(road);
    this.grids = [];
    for (let i = 0; i < 8; i++) { const g = new T.GridHelper(40, 12, 0x00f0ff, 0x1e293b); g.scale.x = (NH_HALF * 2) / 40; g.position.set(0, 0.03, 20 - i * 40); sc.add(g); this.grids.push(g); }
    this.railMat = new T.MeshBasicMaterial({ color: 0x00f0ff });
    for (const s of [-1, 1]) { const r = new T.Mesh(new T.BoxGeometry(0.28, 0.45, 340), this.railMat); r.position.set(s * (NH_HALF + 0.5), 0.25, -140); sc.add(r); }
    this.pilMat = new T.MeshLambertMaterial({ color: 0x111827 }); this.stripMat = new T.MeshBasicMaterial({ color: 0xff2a85 });
    this.pillars = [];
    const pg = new T.BoxGeometry(0.9, 9.5, 0.9), sg = new T.BoxGeometry(0.18, 9.5, 0.25), tg = new T.BoxGeometry(NH_HALF * 2 + 5.6, 0.35, 0.35);
    for (let i = 0; i < 10; i++) {
      const grp = new T.Group();
      for (const s of [-1, 1]) { const p = new T.Mesh(pg, this.pilMat); p.position.set(s * (NH_HALF + 2.4), 4.75, 0); const st = new T.Mesh(sg, this.stripMat); st.position.set(s * (NH_HALF + 1.9), 4.75, 0); grp.add(p, st); }
      const top = new T.Mesh(tg, this.railMat); top.position.set(0, 9.4, 0); grp.add(top);
      grp.position.z = 10 - i * 28; sc.add(grp); this.pillars.push(grp);
    }
    // 속도선 · 입자 (한 번에 그려요)
    this.slMat = new T.MeshBasicMaterial({ color: 0x00f0ff, transparent: true, opacity: 0 });
    this.lines = []; const lg = new T.BoxGeometry(0.06, 0.06, 8);
    for (let i = 0; i < 22; i++) { const m = new T.Mesh(lg, this.slMat); m.position.set((Math.random() - 0.5) * 26, 1.5 + Math.random() * 8, -Math.random() * 140); sc.add(m); this.lines.push(m); }
    const N = 180, pos = new Float32Array(N * 3), col = new Float32Array(N * 3), geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.BufferAttribute(pos, 3)); geo.setAttribute('color', new T.BufferAttribute(col, 3));
    const dot = document.createElement('canvas'); dot.width = dot.height = 64;                  // 둥근 빛 알갱이 (네모 점이 아니게)
    { const x = dot.getContext('2d'), gr = x.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.35, 'rgba(255,255,255,.75)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64); }
    this.pts = new T.Points(geo, new T.PointsMaterial({ size: 0.6, map: new T.CanvasTexture(dot), vertexColors: true, transparent: true, depthWrite: false, blending: T.AdditiveBlending }));
    this.pts.frustumCulled = false; sc.add(this.pts);
    this.parts = Array.from({ length: N }, () => ({ on: false, x: 0, y: -50, z: 0, vx: 0, vy: 0, vz: 0, life: 0, max: 0.3, c: [0, 1, 1] }));
    for (let i = 0; i < N; i++) pos[i * 3 + 1] = -50;
    // 장애물 · 오브 재질 (한 벌)
    this.M = { bar: new T.MeshLambertMaterial({ color: 0xf43f5e, emissive: 0x3a0812 }), hur: new T.MeshBasicMaterial({ color: 0xfacc15 }), post: new T.MeshLambertMaterial({ color: 0x1e293b }),
      orb: new T.MeshBasicMaterial({ color: 0x00f0ff }), shield: new T.MeshBasicMaterial({ color: 0x22c55e }), gate: new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.85 }) };
    this.G = { box: new T.BoxGeometry(1, 1, 1), orb: new T.OctahedronGeometry(0.6, 0), shield: new T.OctahedronGeometry(0.75, 0) };
    this.pool = []; this.ents = [];
    // 결승선
    this.finishL = new T.Group();
    const fg = new T.Mesh(new T.BoxGeometry(NH_HALF * 2 + 2, 0.5, 0.5), this.M.gate); fg.position.y = 6; this.finishL.add(fg);
    for (const s of [-1, 1]) { const p = new T.Mesh(new T.BoxGeometry(0.5, 6, 0.5), this.M.gate); p.position.set(s * (NH_HALF + 1), 3, 0); this.finishL.add(p); }
    for (let i = 0; i < 8; i++) { const ch = new T.Mesh(new T.BoxGeometry(2, 0.06, 1.2), i % 2 ? this.M.gate : this.M.post); ch.position.set(-NH_HALF + 1 + i * 2.05, 0.06, 0); this.finishL.add(ch); }
    this.finishL.visible = false; sc.add(this.finishL);
    this.ships = {};
    this.built = true;
    this.theme(0);
  },
  theme(i) {
    const t = NH_THEMES[i % NH_THEMES.length], T = THREE;
    this.scene.background = new T.Color(t.sky); this.scene.fog = new T.FogExp2(t.sky, t.fog);
    this.roadMat.color.setHex(t.road); this.railMat.color.setHex(t.rail); this.pilMat.color.setHex(t.pillar); this.stripMat.color.setHex(t.strip); this.sun.material.color.setHex(t.sun); this.slMat.color.setHex(t.grid);
    this.hemi.color.setHex(t.hemi);
    // 바닥 격자: 가운데 줄은 밝게 · 나머지는 반쯤 (GridHelper 는 줄마다 점 4개)
    const a = new T.Color(t.grid), b = new T.Color(t.grid).multiplyScalar(0.42);
    for (const g of this.grids) { const c = g.geometry.attributes.color; if (!c) continue; for (let v = 0; v < c.count; v++) { const cc = Math.floor(v / 4) === 6 ? a : b; c.setXYZ(v, cc.r, cc.g, cc.b); } c.needsUpdate = true; }
  },
  /** 기체 모델 (기본 도형으로 · 기체마다 모양이 달라요) */
  ship(id) {
    if (this.ships[id]) return this.ships[id];
    const T = THREE, [c1, c2] = NH_SHIP_C[id] || NH_SHIP_C.spark, g = new T.Group();
    const hull = new T.MeshLambertMaterial({ color: c1, emissive: new T.Color(c1).multiplyScalar(0.18) }), trim = new T.MeshLambertMaterial({ color: 0x1e293b }), glow = new T.MeshBasicMaterial({ color: c2 }), glass = new T.MeshLambertMaterial({ color: 0x0f172a, emissive: 0x0a1a2a });
    const add = (geo, mat, x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); m.scale.set(sx, sy, sz); g.add(m); return m; };
    const thr = (x, z = 1.35, r = 0.2) => { const t = add(new T.CylinderGeometry(r, r * 1.3, 0.7, 10), glow, x, 0, z, Math.PI / 2); g.userData.thr = (g.userData.thr || []).concat([[x, z]]); return t; };
    if (id === 'blade') {
      add(new T.ConeGeometry(0.6, 3.8, 4), hull, 0, 0, -0.4, -Math.PI / 2, Math.PI / 4, 0, 1, 1, 0.5);
      add(new T.BoxGeometry(0.6, 0.38, 1.1), glass, 0, 0.3, 0.3);
      for (const s of [-1, 1]) add(new T.BoxGeometry(2, 0.1, 0.7), hull, s * 1.2, -0.05, 0.9, 0, s * -0.5, s * -0.1);
      thr(0, 1.45, 0.24);
    } else if (id === 'thunder') {
      for (const s of [-1, 1]) { add(new T.CylinderGeometry(0.42, 0.5, 3.2, 12), hull, s * 0.9, 0, 0, Math.PI / 2); add(new T.ConeGeometry(0.42, 0.9, 12), hull, s * 0.9, 0, -2.05, -Math.PI / 2); thr(s * 0.9, 1.75, 0.3); }
      add(new T.BoxGeometry(1.4, 0.3, 1.2), trim, 0, 0.1, 0.2); add(new T.BoxGeometry(0.6, 0.4, 0.9), glass, 0, 0.42, 0.1);
    } else if (id === 'phantom') {
      const sh = new T.Shape(); sh.moveTo(0, -2.2); sh.lineTo(1.9, 1.3); sh.lineTo(0.6, 1); sh.lineTo(0, 1.4); sh.lineTo(-0.6, 1); sh.lineTo(-1.9, 1.3); sh.closePath();
      const geo = new T.ExtrudeGeometry(sh, { depth: 0.32, bevelEnabled: true, bevelSize: 0.08, bevelThickness: 0.08, bevelSegments: 1 });
      add(geo, hull, 0, 0.16, 0, Math.PI / 2, 0, 0);
      add(new T.BoxGeometry(0.5, 0.25, 0.9), glass, 0, 0.34, -0.2);
      for (const s of [-1, 1]) add(new T.BoxGeometry(1.5, 0.05, 0.08), glow, s * 0.9, 0.36, 0.9, 0, s * -0.45, 0);
      thr(-0.5, 1.4, 0.16); thr(0.5, 1.4, 0.16);
    } else if (id === 'nova') {
      add(new T.SphereGeometry(0.75, 16, 12), hull, 0, 0.1, 0, 0, 0, 0, 1, 0.7, 1.5);
      add(new T.TorusGeometry(1.25, 0.12, 8, 28), glow, 0, 0.05, 0.1, Math.PI / 2);
      add(new T.SphereGeometry(0.42, 12, 10), glass, 0, 0.42, -0.25, 0, 0, 0, 1, 0.8, 1.2);
      thr(0, 1.25, 0.26);
    } else if (id === 'omega') {
      add(new T.ConeGeometry(0.85, 3.4, 6), hull, 0, 0, -0.5, -Math.PI / 2, 0, 0, 1.25, 1, 0.55);
      add(new T.BoxGeometry(2.4, 0.3, 1.6), hull, 0, -0.05, 0.75);
      add(new T.BoxGeometry(0.75, 0.42, 1.2), glass, 0, 0.34, 0.1);
      for (const s of [-1, 1]) { add(new T.BoxGeometry(0.3, 0.9, 1.3), trim, s * 1.3, 0.3, 0.8); add(new T.BoxGeometry(0.06, 0.6, 1.1), glow, s * 1.47, 0.32, 0.8); }
      for (const x of [-0.95, -0.35, 0.35, 0.95]) thr(x, 1.6, 0.18);
    } else {                                                           // spark (보내 준 모양 그대로)
      add(new T.ConeGeometry(0.75, 3.0, 4), hull, 0, 0, 0, -Math.PI / 2, Math.PI / 4, 0, 1.2, 1, 0.55);
      add(new T.BoxGeometry(0.7, 0.42, 1.2), glass, 0, 0.32, 0.15);
      for (const s of [-1, 1]) add(new T.BoxGeometry(1.4, 0.14, 1.3), trim, s * 1.15, -0.05, 0.55, 0, 0, s * -0.14);
      thr(-0.48); thr(0.48);
    }
    const shield = new T.Mesh(new T.SphereGeometry(2.15, 20, 14), new T.MeshBasicMaterial({ color: 0x22c55e, wireframe: true, transparent: true, opacity: 0.42 }));
    shield.visible = false; g.add(shield); g.userData.shield = shield; g.userData.glow = c2;
    g.visible = false; this.scene.add(g);
    this.ships[id] = g;
    return g;
  },
  useShip(id) { for (const k of Object.keys(this.ships)) this.ships[k].visible = false; this.craft = this.ship(id); this.craft.visible = true; this.craft.position.set(0, 0.8, 0); this.craft.rotation.set(0, 0, 0); if (this.craft.userData.shield) this.craft.userData.shield.visible = false; },
  resize(force) {
    if (!this.ren) return;
    const cv = $('#neon-cv'), r = cv.getBoundingClientRect();
    if (r.width < 10 || r.height < 10) return;
    if (!force && this._w === r.width && this._h === r.height) return;
    this._w = r.width; this._h = r.height;
    this.ren.setSize(r.width, r.height, false);
    this.cam.aspect = r.width / r.height; this.cam.updateProjectionMatrix();
    this.narrow = r.width < r.height * 0.9;              // 세로 화면이면 카메라를 뒤로 · 위로
    this.frameHome();
  },
  /* ═════════ 홈 (코스 · 격납고) ═════════ */
  async homeOpen(tab) {
    this.mode = 'home'; if (tab) this.tab = tab;
    $('#neon-hud').classList.add('hidden'); $('#neon-pad').classList.add('hidden'); $('#neon-home').classList.remove('hidden');
    document.body.classList.remove('tarea');
    try { this.s = await Meta.get('neon', true); } catch (r) { $('#neon-home').innerHTML = `<div class="rh-load">${esc(Meta.why(r))}<br><button class="btn sm" data-act="nhRetry">다시 불러오기</button></div>`; return; }
    this.course = Math.min(10, this.s.clear + 1);
    this.view = this.s.cur;
    this.theme((this.course - 1) % 10);
    this.useShip(this.view);
    this.clearEnts();
    this.renderHome();
  },
  head() {
    setStat('neon', 'a', nhFmt(this.s.gold)); setStat('neon', 'b', nhFmt(this.s.best));
    const la = $('#neon-a-label'), lb = $('#neon-b-label'); if (la) la.textContent = '골드'; if (lb) lb.textContent = '최고 점수';
    setStatus('neon', Meta.online() ? '진행이 계정에 저장돼요' : '이 기기에만 저장 · 로그인하면 계정에 저장돼요');
  },
  renderHome() {
    const s = this.s; if (!s) return;
    this.head();
    const tabs = `<div class="nh-tabs"><button class="${this.tab === 'course' ? 'on' : ''}" data-act="nhTab" data-t="course">${icon('road')}코스</button><button class="${this.tab === 'garage' ? 'on' : ''}" data-act="nhTab" data-t="garage">${icon('rocket')}격납고</button></div>`;
    let body = '', foot = '';
    if (this.tab === 'course') {
      const cards = NH_COURSES.map((c, i) => {
        const n = i + 1, lock = n > s.clear + 1, st = s.stars[i] || 0;
        const stars = [1, 2, 4].map(b => `<i class="${st & b ? 'on' : ''}"></i>`).join('');
        return `<button class="nh-c ${n === this.course && this.course > 0 ? 'on' : ''} ${lock ? 'lock' : ''}" data-act="nhCourse" data-n="${n}" ${lock ? 'disabled' : ''}><b>${n}</b><span>${esc(c.n)}</span><em class="nh-stars">${stars}</em></button>`;
      }).join('');
      const c = this.course, got = c ? s.stars[c - 1] || 0 : 0;
      const goal = (b, t) => `<span class="${got & b ? 'on' : ''}"><i></i>${t}</span>`;
      const info = c === 0 ? `<b>무한 질주 <small>최고 ${nhFmt(s.best)}점</small></b><small>끝없이 달려요 · 점점 빨라져요 · 최고 점수는 순위에 올라가요</small>`
        : `<b>${c}. ${esc(NH_COURSES[c - 1].n)} <small>${nhFmt(MetaCore.NEON_LEN(c) / 10)}m${got & 1 ? '' : ` · 첫 완주 ${RpgArt.img('cur', 'gold', 14)} ${nhFmt(MetaCore.neonClearGold(c) * 2)}`}</small></b><div class="nh-goals">${goal(1, '완주')}${goal(2, '오브 80%')}${goal(4, '안 부딪히기')}</div>`;
      body = `<div class="nh-courses">${cards}<button class="nh-c inf ${this.course === 0 ? 'on' : ''}" data-act="nhCourse" data-n="0"><b>∞</b><span>무한 질주</span><em>${nhFmt(s.best)}</em></button></div>
        <div class="nh-info">${info}</div>`;
      foot = `<div class="nh-foot"><button class="btn good lg rh-go" data-act="nhGo">출발</button></div>`;
    } else {
      const sh = MetaCore.SHIP_BY[this.view], own = s.ships[sh.id], cur = s.cur === sh.id, t = own || { s: 0, n: 0, m: 0 };
      const st = MetaCore.stats('neon', { ...s, cur: sh.id, ships: { ...s.ships, [sh.id]: t } });
      const bar = (n, v, mx) => `<div class="nh-stat"><small>${n}</small><i><i style="width:${Math.min(100, (v / mx) * 100)}%"></i></i></div>`;
      const list = MetaCore.SHIPS.map(x => `<button class="nh-ship ${x.id === this.view ? 'on' : ''} ${s.ships[x.id] ? '' : 'lock'}" data-act="nhShip" data-id="${x.id}"><b>${esc(x.n)}</b><small>${s.ships[x.id] ? (s.cur === x.id ? '타는 중' : '가진 기체') : `${RpgArt.img('cur', 'gold', 14)}${nhFmt(x.price)}`}</small></button>`).join('');
      const tunes = own ? MetaCore.TUNE.map(tn => { const lv = t[tn.k], mx = lv >= MetaCore.TUNE_MAX, c = mx ? 0 : MetaCore.tuneCost(sh.id, lv);
        return `<div class="nh-tune"><span><b>${tn.n}</b><small>${tn.d}</small></span><em class="nh-pips">${Array.from({ length: MetaCore.TUNE_MAX }, (_, j) => `<i class="${j < lv ? 'on' : ''}"></i>`).join('')}</em><button class="btn sm good" data-act="nhTune" data-k="${tn.k}" ${mx || s.gold < c ? 'disabled' : ''}>${mx ? '최고' : `${RpgArt.img('cur', 'gold', 14)}${nhFmt(c)}`}</button></div>`; }).join('') : '';
      body = `<div class="nh-ships">${list}</div>
        <div class="nh-card"><div class="nh-card-t"><b>${esc(sh.n)}</b><small>${esc(sh.d)}</small></div>
          <div class="nh-stats">${bar('조향', st.steer, 1.6)}${bar('니트로', st.nitro, 2)}${bar('부스트', st.boost - 1, 0.8)}${bar('자석', st.mag, 6.5)}${bar('골드', st.gold - 0.9, 0.45)}</div>
          ${sh.shield ? '<p class="nh-note">쉴드를 켜고 출발해요</p>' : ''}
          ${own ? (cur ? '<button class="btn ghost" disabled>타는 중</button>' : `<button class="btn info" data-act="nhPick">이 기체 타기</button>`) : `<button class="btn good" data-act="nhBuy" ${s.gold < sh.price ? 'disabled' : ''}>${RpgArt.img('cur', 'gold', 18)}${nhFmt(sh.price)} 에 사기</button>`}
          ${tunes ? `<div class="nh-tunes">${tunes}</div>` : ''}</div>`;
    }
    const sc = $('#neon-home .nh-scroll'), keep = sc && this.lastTab === this.tab ? sc.scrollTop : 0;
    $('#neon-home').innerHTML = `<div class="nh-panel">${tabs}<div class="nh-scroll">${body}</div>${foot}</div>`;
    this.lastTab = this.tab;
    if (keep) $('#neon-home .nh-scroll').scrollTop = keep;
    this.frameHome();
  },
  /** 홈 화면: 기체가 홈 창에 가리지 않게 빈 곳(위쪽 또는 왼쪽)을 재요 */
  frameHome() {
    const cv = $('#neon-cv'), p = $('#neon-home .nh-panel'); if (!cv) return;
    const r = cv.getBoundingClientRect(); if (r.width < 10 || r.height < 10) return;
    let fw = r.width, fh = r.height, side = false;
    if (p && this.mode === 'home') {
      const q = p.getBoundingClientRect();
      if (q.width > r.width * 0.7) fh = Math.max(90, q.top - r.top - 4);
      else { fw = Math.max(140, q.left - r.left - 4); side = true; }
    }
    this.free = { W: r.width, H: r.height, fw, fh, side, cx: fw / 2, cy: side ? fh * 0.56 : fh * 0.55 };
  },
  async act(op, a) {
    if (this.busy) return null;
    this.busy = true;
    try { const r = await Meta.act('neon', op, a); if (r.save) this.s = r.save; if (!r.ok) { toast(Meta.why(r)); return null; } if (typeof RpgAudio !== 'undefined') RpgAudio.ui(op === 'buy' ? 'merge' : 'up'); return r; }
    finally { this.busy = false; }
  },
  /* ═════════ 달리기 ═════════ */
  async go() {
    if (this.busy || !this.s) return;
    const endless = this.course === 0;
    this.busy = true;
    const r = await Meta.start('neon', endless ? 0 : this.course, endless ? 'endless' : '').finally(() => { this.busy = false; });
    if (!r.ok) { toast(Meta.why(r)); return; }
    const st = r.stats, c = this.course;
    this.run = { id: r.id, c, endless, st };
    this.theme(endless ? 0 : (c - 1) % 10);
    this.useShip(st.ship);
    this.clearEnts();
    const L = endless ? 0 : MetaCore.NEON_LEN(c), v0 = endless ? 52 : MetaCore.NEON_V0(c), v1 = endless ? 120 : MetaCore.NEON_V1(c);
    this.S = { x: 0, vx: 0, y: 0, vy: 0, grounded: true, speed: v0, base: v0, v0, v1, L, d: 0, spawn: 0, nitro: 100 * st.nitro, nmax: 100 * st.nitro, boosting: false,
      shield: st.shield, inv: 0, hit: 0, orbs: 0, tot: 0, score: 0, t: 0, done: false, ended: false, boostSnd: 0, camYaw: 0, finishShown: false, mix: endless ? null : NH_COURSES[c - 1].mix };
    for (let z = -60; z >= -220; z -= 26) this.spawnRow(z);
    this.mode = 'play';
    $('#neon-home').classList.add('hidden'); $('#neon-hud').classList.remove('hidden'); this.modal(null);
    $('#neon-pad').classList.toggle('hidden', !TOUCH);
    document.body.classList.add('tarea');
    $('#nh-sc-l').textContent = endless ? '점수' : '오브';
    setStatus('neon', TOUCH ? '◀ ▶ 피하기 · 점프 · 니트로' : 'A D · ← → 피하기 · 스페이스 점프 · Shift 니트로');
    const la = $('#neon-a-label'), lb = $('#neon-b-label'); if (la) la.textContent = endless ? '점수' : '코스'; if (lb) lb.textContent = endless ? '최고 점수' : '진행';
    this.toast(endless ? '무한 질주 — 출발!' : `${c}. ${NH_COURSES[c - 1].n} — 출발!`);
    this.held = { left: false, right: false, boost: false };
  },
  clearEnts() { for (const e of this.ents) { e.mesh.visible = false; this.pool.push(e.mesh); } this.ents = []; if (this.finishL) this.finishL.visible = false; },
  mesh(kind) {
    const T = THREE, i = this.pool.findIndex(m => m.userData.kind === kind);
    let m;
    if (i >= 0) m = this.pool.splice(i, 1)[0];
    else if (kind === 'hur') { m = new T.Group(); const beam = new T.Mesh(this.G.box, this.M.hur); beam.position.y = 0.85; beam.userData.beam = true; const pl = new T.Mesh(this.G.box, this.M.post), pr = new T.Mesh(this.G.box, this.M.post); m.add(beam, pl, pr); this.scene.add(m); }
    else { m = new T.Mesh(kind === 'orb' ? this.G.orb : kind === 'shield' ? this.G.shield : this.G.box, kind === 'orb' ? this.M.orb : kind === 'shield' ? this.M.shield : this.M.bar); this.scene.add(m); }
    m.userData.kind = kind; m.visible = true;
    return m;
  },
  ent(kind, x, z, hw, h, mv = 0) {
    const m = this.mesh(kind);
    if (kind === 'bar') { m.scale.set(hw * 2, h, 1.4); m.position.set(x, h / 2, z); }
    else if (kind === 'hur') { const [beam, pl, pr] = m.children; beam.scale.set(hw * 2, 0.45, 0.45); pl.scale.set(0.4, 1.3, 0.6); pl.position.set(-hw, 0.65, 0); pr.scale.set(0.4, 1.3, 0.6); pr.position.set(hw, 0.65, 0); m.position.set(x, 0, z); }
    else { m.position.set(x, 1.15, z); m.scale.set(1, 1, 1); }
    this.ents.push({ kind, mesh: m, x, z, hw, h, mv });
  },
  /** 한 줄 만들기 (코스마다 섞는 비율이 달라요) */
  spawnRow(z) {
    const S = this.S, R = Math.random, W = NH_HALF * 2;
    let mix = S.mix;
    if (!mix) { const f = Math.min(1, S.d / 9000); mix = [['bar', 6], ['hur', 3], ['move', 3 * f], ['gap', 3 * Math.max(0, f - 0.25)], ['dbl', 2 * f]]; }
    const tot = mix.reduce((a, m) => a + m[1], 0) + 2.2;           // 2.2 = 빈 줄 (오브만)
    let u = R() * tot, kind = 'none';
    for (const [k, w] of mix) { u -= w; if (u < 0) { kind = k; break; } }
    let free = [-W / 2 + 1.2, W / 2 - 1.2];
    if (kind === 'bar' || kind === 'move') {
      const n = R() < 0.45 ? 2 : 1;
      for (let i = 0; i < n; i++) { const w = 2.6 + R() * 1.4, x = (R() - 0.5) * (W - w - 1.2); this.ent('bar', x, z - i * 3, w / 2, 3.6, kind === 'move' && i === 0 ? (R() < 0.5 ? 4.2 : -4.2) : 0); }
    } else if (kind === 'hur') { const w = 6.5 + R() * 5, x = (R() - 0.5) * (W - w - 1); this.ent('hur', x, z, w / 2, 1.35); }
    else if (kind === 'dbl') { const w = 7 + R() * 4, x = (R() - 0.5) * (W - w - 1); this.ent('hur', x, z, w / 2, 1.35); const w2 = 2.8 + R(), x2 = (R() - 0.5) * (W - w2 - 1.2); this.ent('bar', x2, z - 10, w2 / 2, 3.6); }
    else if (kind === 'gap') {
      const gw = 4.6, gx = (R() - 0.5) * (W - gw - 2);
      const lw = gx - gw / 2 + W / 2, rw = W / 2 - (gx + gw / 2);
      if (lw > 0.4) this.ent('bar', -W / 2 + lw / 2, z, lw / 2, 3.6);
      if (rw > 0.4) this.ent('bar', W / 2 - rw / 2, z, rw / 2, 3.6);
      free = [gx - 1, gx + 1];
    }
    // 오브 · 쉴드
    if (R() < 0.75) {
      const sh = R() < 0.07 && !S.shield, x = free[0] + R() * (free[1] - free[0]);
      this.ent(sh ? 'shield' : 'orb', x, z - 7, 0.9, 2);
      if (!sh) S.tot++;
    }
  },
  frame(dt) {
    if (this.over || !this.ren) return;
    this.fitT = (this.fitT || 0) + dt;
    if (this.fitT > 0.5) { this.fitT = 0; if (RpgScreen.fit('neon')) this.resize(false); }
    const now = performance.now();
    if (this.mode === 'play' && !this.modalOn) this.step(dt, now);
    else this.idle(dt, now);
    this.particles(dt);
    this.ren.render(this.scene, this.cam);
  },
  idle(dt, now) {
    const t = now * 0.0004, cr = this.craft;
    if (cr) { cr.position.set(0, 0.8 + Math.sin(now * 0.004) * 0.08, 0); cr.rotation.set(0, this.mode === 'home' ? now * 0.0005 : 0, 0); if (this.mode === 'home' && Math.random() < 0.6) this.thrust(cr, false); }
    const cam = this.cam, f = this.free;
    if (cam.fov !== 62) { cam.fov = 62; cam.updateProjectionMatrix(); }
    if (this.mode === 'home' && f) {                                 // 기체를 빈 곳 가운데에 · 빈 곳 크기에 맞는 거리로
      const tgt = Math.max(90, Math.min(f.fw * 0.55, f.fh * 0.9)), dist = Math.max(6.5, Math.min(18, 4.6 * f.H / (2 * Math.tan(31 * Math.PI / 180) * tgt)));
      const a = Math.sin(t) * 0.55, el = f.side ? 0.2 : 0.15;
      cam.position.set(Math.sin(a) * Math.cos(el) * dist, 0.8 + Math.sin(el) * dist, Math.cos(a) * Math.cos(el) * dist); cam.lookAt(0, 0.8, 0);
      const ox = Math.round(f.W / 2 - f.cx), oy = Math.round(f.H / 2 - f.cy), v = cam.view;
      if (!v || !v.enabled || v.offsetX !== ox || v.offsetY !== oy || v.fullWidth !== f.W || v.fullHeight !== f.H) cam.setViewOffset(f.W, f.H, ox, oy, f.W, f.H);
    } else {
      if (cam.view && cam.view.enabled) cam.clearViewOffset();
      cam.position.set(Math.sin(t) * 5.2, 4.2, 9.5); cam.lookAt(0, 1.2, -6);
    }
    const dz = 14 * dt;
    for (const g of this.grids) { g.position.z += dz; if (g.position.z > 40) g.position.z -= 320; }
    for (const p of this.pillars) { p.position.z += dz; if (p.position.z > 20) p.position.z -= 280; }
  },
  thrust(cr, boost) {
    const c = new THREE.Color(boost ? 0xff2a85 : cr.userData.glow), th = cr.userData.thr || [[0, 1.35]];
    for (const [x, z] of th) this.emit(cr.position.x + x, cr.position.y, z + 0.2, (Math.random() - 0.5) * 1.2, (Math.random() - 0.5) * 0.8, 12, c, 0.18);
  },
  emit(x, y, z, vx, vy, vz, col, life) {
    const p = this.parts.find(q => !q.on); if (!p) return;
    Object.assign(p, { on: true, x, y, z, vx, vy, vz, life, max: life }); p.c = [col.r, col.g, col.b];
  },
  burst(x, y, z, hex, n = 24) { const c = new THREE.Color(hex); for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, sp = 4 + Math.random() * 10; this.emit(x, y, z, Math.cos(a) * sp, 2 + Math.random() * 8, Math.sin(a) * sp, c, 0.45 + Math.random() * 0.3); } },
  particles(dt) {
    if (!this.pts) return;
    const pos = this.pts.geometry.attributes.position.array, col = this.pts.geometry.attributes.color.array;
    this.parts.forEach((p, i) => {
      if (p.on) { p.life -= dt; if (p.life <= 0) p.on = false; else { p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; } }
      const k = p.on ? p.life / p.max : 0;
      pos[i * 3] = p.x; pos[i * 3 + 1] = p.on ? p.y : -50; pos[i * 3 + 2] = p.z;
      col[i * 3] = p.c[0] * k; col[i * 3 + 1] = p.c[1] * k; col[i * 3 + 2] = p.c[2] * k;
    });
    this.pts.geometry.attributes.position.needsUpdate = true; this.pts.geometry.attributes.color.needsUpdate = true;
  },
  step(dt, now) {
    const S = this.S, st = this.run.st, cr = this.craft, A = typeof RpgAudio !== 'undefined' ? RpgAudio : null;
    if (S.done) { this.idleRun(dt); return; }
    S.t += dt;
    // 속도
    const f = S.L ? Math.min(1, S.d / S.L) : Math.min(1, S.d / 14000);
    S.base = S.v0 + (S.v1 - S.v0) * f;
    const h = this.held || {};
    const wantBoost = held('ShiftLeft', 'ShiftRight', 'ArrowUp', 'KeyW') || h.boost;
    if (wantBoost && S.nitro > 4) { S.boosting = true; S.nitro = Math.max(0, S.nitro - dt * 36); S.boostSnd -= dt; if (S.boostSnd <= 0 && A) { A.shot('thump'); S.boostSnd = 0.25; } }
    else { S.boosting = false; S.nitro = Math.min(S.nmax, S.nitro + dt * 12 * st.nitro); }
    const target = S.boosting ? S.base * st.boost : S.base;
    S.speed += (target - S.speed) * Math.min(1, dt * 8);
    const dz = S.speed * dt;
    S.d += dz;
    if (this.run.endless) S.score += dt * S.speed * (S.boosting ? 0.6 : 0.3);
    // 조향 · 점프
    let steer = 0;
    if (held('ArrowLeft', 'KeyA') || h.left) steer -= 1;
    if (held('ArrowRight', 'KeyD') || h.right) steer += 1;
    S.vx += (steer * 19 * st.steer - S.vx) * Math.min(1, dt * 13 * st.steer);
    S.x = Math.max(-NH_HALF + 1.2, Math.min(NH_HALF - 1.2, S.x + S.vx * dt));
    if (!S.grounded) { S.vy -= 46 * dt; S.y += S.vy * dt; if (S.y <= 0) { S.y = 0; S.vy = 0; S.grounded = true; } }
    const bob = S.grounded ? Math.sin(now * 0.008) * 0.08 : 0;
    cr.position.set(S.x, 0.8 + S.y + bob, 0);
    cr.rotation.set(S.grounded ? (S.boosting ? -0.08 : 0) : Math.max(-0.35, Math.min(0.35, S.vy * 0.018)), 0, -S.vx * 0.028);
    S.inv = Math.max(0, S.inv - dt);
    cr.userData.shield.visible = S.shield > 0; if (S.shield) cr.userData.shield.rotation.y += dt * 1.8;
    cr.visible = S.inv <= 0 || Math.floor(now / 60) % 2 === 0;
    this.thrust(cr, S.boosting);
    // 배경이 흘러가요
    for (const g of this.grids) { g.position.z += dz; if (g.position.z > 40) g.position.z -= 320; }
    for (const p of this.pillars) { p.position.z += dz; if (p.position.z > 20) p.position.z -= 280; }
    this.slMat.opacity += ((S.boosting ? 0.65 : 0) - this.slMat.opacity) * Math.min(1, dt * 8);
    for (const l of this.lines) { l.position.z += dz * 1.8; if (l.position.z > 12) { l.position.z = -130 - Math.random() * 40; l.position.x = (Math.random() - 0.5) * 26; } }
    // 새 줄 (결승선 근처에서는 그만)
    S.spawn += dz;
    const gap = Math.max(20, 30 - (S.base - 52) * 0.14);
    if (S.spawn >= gap && (!S.L || S.d < S.L - 240)) { S.spawn = 0; this.spawnRow(-220); }
    if (S.L && S.L - S.d < 230) { this.finishL.visible = true; this.finishL.position.z = -(S.L - S.d); }
    // 부딪힘 · 줍기
    for (let i = this.ents.length - 1; i >= 0; i--) {
      const e = this.ents[i]; e.z += dz;
      if (e.mv) { e.x += e.mv * dt; if (Math.abs(e.x) > NH_HALF - e.hw - 0.4) e.mv *= -1; }
      if ((e.kind === 'orb' || e.kind === 'shield') && st.mag > 0 && e.z > -14 && e.z < 2 && Math.abs(e.x - S.x) < st.mag + 1) e.x += (S.x - e.x) * Math.min(1, dt * 6);
      e.mesh.position.x = e.x; e.mesh.position.z = e.z;
      if (e.kind === 'orb' || e.kind === 'shield') { e.mesh.rotation.y += dt * 3.2; e.mesh.position.y = 1.15 + Math.sin(now * 0.006 + i) * 0.25; }
      if (Math.abs(e.z) < 1.55 && Math.abs(e.x - S.x) < e.hw + 0.95) {
        if (e.kind === 'orb') { S.orbs++; S.score += S.boosting ? 50 : 25; S.nitro = Math.min(S.nmax, S.nitro + 18); this.burst(e.x, 1.2, 0, 0x00f0ff, 10); if (A) A.xp(); this.drop(i); continue; }
        if (e.kind === 'shield') { S.shield = 1; this.burst(e.x, 1.2, 0, 0x22c55e, 14); this.toast('쉴드 켜짐!'); if (A) A.pick(); this.drop(i); continue; }
        if (S.inv <= 0 && !(e.kind === 'hur' && S.y > 0.95)) {
          if (S.shield > 0) { S.shield = 0; S.inv = 1.2; S.hit++; this.burst(e.x, 1.5, 0, 0x22c55e, 22); this.toast('쉴드가 막았어요!'); if (A) A.hurt(); this.drop(i); continue; }
          this.crash(); return;
        }
      }
      if (e.z > 16) this.drop(i);
    }
    if (S.L && S.d >= S.L) { this.win(); return; }
    this.camera(dt, S);
    this.hudT = (this.hudT || 0) - dt;
    if (this.hudT <= 0) { this.hudT = 0.1; this.hud(); }
  },
  drop(i) { const e = this.ents[i]; e.mesh.visible = false; this.pool.push(e.mesh); this.ents.splice(i, 1); },
  camera(dt, S) {
    const cam = this.cam, N = this.narrow, cd = N ? 13.5 : 9.2;          // 세로 화면: 뒤로 · 위로 · 좌우를 더 따라가요 (기체가 화면 밖으로 안 나가게)
    if (cam.view && cam.view.enabled) cam.clearViewOffset();
    cam.fov += ((S.boosting ? 76 : 62) + (N ? 6 : 0) - cam.fov) * Math.min(1, dt * 7); cam.updateProjectionMatrix();
    cam.position.x += (S.x * (N ? 0.9 : 0.65) - cam.position.x) * Math.min(1, dt * 9);
    cam.position.y += ((N ? 6.4 : 4.2) + S.y * 0.45 - cam.position.y) * Math.min(1, dt * 9);
    cam.position.z += (cd - cam.position.z) * Math.min(1, dt * 9);
    cam.lookAt(S.x * (N ? 0.85 : 0.5), (N ? 0.6 : 1.3) + S.y * 0.3, -18);
  },
  idleRun(dt) {                                           // 끝난 뒤 천천히 멈추기
    const S = this.S; S.speed *= Math.max(0, 1 - dt * 1.6);
    const dz = S.speed * dt;
    for (const g of this.grids) { g.position.z += dz; if (g.position.z > 40) g.position.z -= 320; }
    for (const p of this.pillars) { p.position.z += dz; if (p.position.z > 20) p.position.z -= 280; }
    for (const e of this.ents) { e.z += dz; e.mesh.position.z = e.z; }
    if (this.finishL.visible) this.finishL.position.z += dz;
    this.camera(dt, S);
  },
  jump() { const S = this.S; if (this.mode !== 'play' || !S || S.done || !S.grounded) return; S.grounded = false; S.vy = 17.5; if (typeof RpgAudio !== 'undefined') RpgAudio.shot('magic'); },
  crash() {
    const S = this.S; S.done = true;
    this.burst(S.x, 1, 0, 0xff2a85, 42); this.craft.visible = false;
    if (typeof RpgAudio !== 'undefined') { RpgAudio.boom(true); RpgAudio.lose(); }
    after(900, () => this.finish(false));
  },
  win() {
    const S = this.S; S.done = true;
    this.burst(S.x, 2, 0, 0xffd23f, 50);
    if (typeof RpgAudio !== 'undefined') RpgAudio.win();
    this.toast('완주!');
    after(1100, () => this.finish(true));
  },
  hud() {
    const S = this.S;
    $('#nh-spd').textContent = Math.round(S.speed * 4.5);
    $('#nh-sc').textContent = this.run.endless ? nhFmt(S.score) : `${S.orbs} / ${S.tot}`;
    $('#nh-nitro').style.width = `${(S.nitro / S.nmax) * 100}%`;
    $('#nh-sh').classList.toggle('on', S.shield > 0);
    $('#nh-prog').style.width = S.L ? `${Math.min(100, (S.d / S.L) * 100)}%` : '0%';
    if (this.run.endless) { setStat('neon', 'a', nhFmt(S.score)); setStat('neon', 'b', nhFmt(Math.max(this.s.best, S.score))); }
    else { setStat('neon', 'a', String(this.run.c)); setStat('neon', 'b', `${Math.min(100, Math.floor((S.d / S.L) * 100))}%`); }
  },
  toast(msg) { const el = $('#nh-toast'); el.textContent = msg; el.classList.remove('show'); void el.offsetWidth; el.classList.add('show'); clearTimeout(this._tt); this._tt = setTimeout(() => el.classList.remove('show'), 1600); },
  modal(html) { const m = $('#neon-modal'); if (!html) { m.classList.add('hidden'); m.innerHTML = ''; this.modalOn = false; return; } m.innerHTML = html; m.classList.remove('hidden'); this.modalOn = true; },
  result(quit) {
    const S = this.S, e = this.run.endless;
    return e ? { t: Math.round(S.t * 10) / 10, sc: Math.floor(S.score), o: S.orbs, quit: !!quit } : { t: Math.round(S.t * 10) / 10, d: Math.floor(Math.min(S.d, S.L)), o: S.orbs, tot: S.tot, clr: !quit && S.d >= S.L, hit: S.hit, quit: !!quit };
  },
  async finish(cleared, quit) {
    if (this.S.ended) return;
    this.S.ended = true; this.S.done = true;
    const res = this.result(quit), e = this.run.endless;
    this.modal(`<div class="rg-box rg-end"><h3>${cleared ? '완주!' : '끝'}</h3><p>보상을 받는 중…</p></div>`);
    let r;
    try { r = await Meta.end('neon', this.run.id, res); } catch { r = { ok: false, why: 'timeout' }; }
    if (this.over) return;
    if (r.save) this.s = r.save;
    const rw = r.ok ? r.rw : null, c = this.run.c;
    const stars = !e && rw ? `<div class="nh-bigstars">${[1, 2, 4].map((b, i) => `<span class="${(this.s.stars[c - 1] & b) ? 'on' : ''} ${rw.newStars & b ? 'new' : ''}">${RpgArt.img('cur', (this.s.stars[c - 1] & b) ? 'starOn' : 'starOff', 34)}<small>${['완주', '오브 80%', '안 부딪히기'][i]}</small></span>`).join('')}</div>` : '';
    const gain = r.gain && r.gain.ok && r.gain.xp ? `<p class="rg-xp">계정 경험치 +${r.gain.xp}${r.gain.best ? ' · 기록 갱신!' : ''}</p>` : '';
    const next = !e && rw && cleared && c < 10;
    this.modal(`<div class="rg-box rg-end ${cleared ? 'win' : ''}"><h3>${e ? (rw && rw.best ? '최고 점수!' : '무한 질주 끝') : cleared ? '완주!' : quit ? '그만뒀어요' : '부딪혔어요!'}</h3>
      <p>${e ? `점수 ${nhFmt(res.sc)} · 최고 ${nhFmt(this.s.best)}` : `${c}. ${esc(NH_COURSES[c - 1].n)} · ${Math.floor((res.d / MetaCore.NEON_LEN(c)) * 100)}% 달렸어요${rw && rw.first ? ' · 첫 완주!' : ''}`}</p>
      ${stars}${rw ? `<div class="rg-rw"><span>${RpgArt.img('cur', 'gold', 20)}+${nhFmt(rw.gold)}</span><span>오브 ${res.o}${e ? '' : ` / ${res.tot}`}</span></div>` : `<p>${esc(Meta.why(r))}</p>`}
      ${gain}
      <div class="rg-btns"><button class="btn ghost" data-act="nhHome">홈으로</button>${next ? '<button class="btn good" data-act="nhNext">다음 코스</button>' : '<button class="btn good" data-act="nhAgain">다시 달리기</button>'}</div></div>`);
  },
  leave() {
    if (this.mode !== 'play' || !this.S || this.S.done) return false;
    this.modal(`<div class="rg-box rg-end"><h3>그만할까요?</h3><p>지금까지 모은 오브만큼 골드를 받아요.</p><div class="rg-btns"><button class="btn good" data-act="nhResume">계속하기</button><button class="btn ghost" data-act="nhQuit">그만하기</button></div></div>`);
    return true;
  },
};
/* ── 터치 버튼: 누르고 있는 동안 ── */
(() => {
  const pad = $('#neon-pad');
  const set = (b, on) => { const k = b.dataset.nh; if (!Neon.held) Neon.held = {}; if (k === 'jump') { if (on) Neon.jump(); } else Neon.held[k] = on; b.classList.toggle('on', on); };
  pad.addEventListener('pointerdown', e => { const b = e.target.closest('[data-nh]'); if (!b) return; e.preventDefault(); b.setPointerCapture(e.pointerId); set(b, true); });
  for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) pad.addEventListener(t, e => { const b = e.target.closest('[data-nh]'); if (b) set(b, false); });
  pad.addEventListener('contextmenu', e => e.preventDefault());
})();
Object.assign(ACT, {
  nhRetry: () => Neon.homeOpen(),
  nhTab: el => { Neon.tab = el.dataset.t; if (Neon.tab === 'garage') Neon.useShip(Neon.view = Neon.s.cur); Neon.renderHome(); },
  nhCourse: el => { const n = +el.dataset.n; if (n > Neon.s.clear + 1) return; Neon.course = n; Neon.theme(n ? (n - 1) % 10 : 0); Neon.renderHome(); },
  nhGo: () => Neon.go(),
  nhShip: el => { Neon.view = el.dataset.id; Neon.useShip(Neon.view); Neon.renderHome(); },
  nhBuy: async () => { if (await Neon.act('buy', { ship: Neon.view })) { toast(`${MetaCore.SHIP_BY[Neon.view].n} 기체를 샀어요!`); Neon.renderHome(); } },
  nhPick: async () => { if (await Neon.act('pick', { ship: Neon.view })) Neon.renderHome(); },
  nhTune: async el => { if (await Neon.act('tune', { ship: Neon.view, k: el.dataset.k })) Neon.renderHome(); },
  nhHome: () => { Neon.modal(null); Neon.homeOpen(); },
  nhAgain: () => { Neon.modal(null); Neon.go(); },
  nhNext: () => { Neon.modal(null); Neon.course = Math.min(10, Neon.run.c + 1); Neon.go(); },
  nhResume: () => Neon.modal(null),
  nhQuit: () => Neon.finish(false, true),
});
window.addEventListener('resize', () => { if (S.screen === 'neon' && !Neon.over) { requestAnimationFrame(() => { RpgScreen.fit('neon'); Neon.resize(false); }); setTimeout(() => { RpgScreen.fit('neon'); Neon.resize(false); }, 250); } });
register('neon', {
  solo: () => Neon.start(),
  stop: () => {
    if (Neon.mode === 'play' && Neon.S && !Neon.S.ended && Neon.run) { Neon.S.ended = true; Meta.quit('neon', Neon.run.id, Neon.result(true)); }
    Neon.over = true; Neon.mode = 'home'; Neon.held = {}; document.body.classList.remove('tarea');
  },
  leave: () => Neon.leave(),
  key: e => { if (Neon.mode === 'play' && e.code === 'Space' && !e.repeat) Neon.jump(); },
});
