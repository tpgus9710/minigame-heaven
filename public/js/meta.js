/* =====================================================================
 *  🎒 키우기 게임 저장 (v16.1) — 생존 특공대 · 궁수 던전 · 네온 호라이즌
 *  로그인했으면 계정(서버 lib/meta.js)에, 아니면 이 기기(localStorage)에 저장해요.
 *  두 쪽 다 같은 규칙(js/shared/meta-core.js)이라 게임 화면은 어느 쪽인지 몰라도 돼요.
 *    Meta.get(g) · Meta.act(g, op, a) · Meta.start(g, s, m, d) · Meta.end(g, id, res)  → 모두 Promise (d = 생존 특공대 난이도 1 ~ 4)
 * ===================================================================== */
const Meta = {
  saves: {}, who: {}, skew: 0, busy: false,
  online() { return typeof Acct !== 'undefined' && !!Acct.me; },
  me() { return this.online() ? String(Acct.me.id || Acct.me.name || 'me') : ''; },
  now() { return Date.now() + this.skew; },
  lkey: g => 'mg-meta-' + g,
  loadLocal(g) {
    let raw = null;
    try { raw = JSON.parse(localStorage.getItem(this.lkey(g)) || 'null'); } catch { raw = null; }
    return MetaCore.norm(g, raw, Date.now());
  },
  saveLocal(g, s) { try { localStorage.setItem(this.lkey(g), JSON.stringify(s)); } catch { /* 저장 공간이 없으면 이번 판만 */ } },
  /** 지금 저장 (계정이 바뀌었으면 다시 받아요) */
  async get(g, force) {
    const who = this.me();
    if (!force && this.saves[g] && this.who[g] === who) return this.saves[g];
    if (who) {
      const r = await ask('meta:get', { g });
      if (!r.ok) throw r;
      this.skew = (r.now || Date.now()) - Date.now();
      this.saves[g] = r.save; this.who[g] = who;
      return r.save;
    }
    this.saves[g] = this.loadLocal(g); this.who[g] = '';
    return this.saves[g];
  },
  cur(g) { return this.saves[g] || null; },
  async act(g, op, a) {
    if (this.me()) {
      const r = await ask('meta:act', { g, op, a });
      if (r.save) { this.saves[g] = r.save; this.who[g] = this.me(); }
      if (r.now) this.skew = r.now - Date.now();
      return r;
    }
    const s = await this.get(g);
    const r = MetaCore.act(g, s, op, a, Math.random, Date.now());
    if (r.ok) this.saveLocal(g, s);
    return { ...r, save: s };
  },
  async start(g, stage, mode, diff) {
    const d = g === 'surv' ? diff || 2 : 2;
    if (this.me()) {
      const r = await ask('meta:start', { g, s: stage, m: mode || '', d });
      if (r.save) { this.saves[g] = r.save; this.who[g] = this.me(); }
      return r;
    }
    const s = await this.get(g);
    const m = mode === 'endless' ? 'endless' : '';
    if (!MetaCore.canStart(g, s, m ? 0 : stage, m, d)) return { ok: false, why: d === 4 && MetaCore.canStart(g, s, stage, m, 2) ? 'hell' : 'locked' };
    const id = Math.random().toString(36).slice(2, 12);
    s.run = { id, s: m ? 0 : stage, at: Date.now(), rv: 0, m, d };
    this.saveLocal(g, s);
    return { ok: true, id, stats: MetaCore.stats(g, s), save: s };
  },
  async end(g, id, res) {
    if (this.me()) {
      const r = await ask('meta:end', { g, id, res });
      if (r.save) { this.saves[g] = r.save; this.who[g] = this.me(); }
      if (r.ok && r.gain && r.gain.ok && typeof Acct !== 'undefined') { try { Acct.setMe(r.gain.me); } catch { /* 무시 */ } }
      return r;
    }
    const s = await this.get(g);
    const run = s.run;
    if (!run || run.id !== id) return { ok: false, why: 'norun', save: s };
    s.run = null;
    const clean = MetaCore.sanitize(g, run, res, (Date.now() - run.at) / 1000);
    const out = MetaCore.finish(g, s, run, clean, Math.random);
    this.saveLocal(g, s);
    return { ok: true, save: s, rw: out.rw, res: clean, gain: null, local: true };
  },
  /** 판 도중 나가기: 기다리지 않고 보내요 (지금까지 모은 만큼) */
  quit(g, id, res) { if (id) this.end(g, id, { ...res, quit: true }).catch(() => {}); },
  WHY: {
    gold: '골드가 모자라요.', gem: '보석이 모자라요.', maxlv: '이미 최고 레벨이에요.', full: '가방이 가득 찼어요. 장비를 팔거나 합성해 주세요.',
    wait: '무료 상자는 4시간마다 열 수 있어요.', equipped: '끼고 있는 장비는 재료로 쓰거나 팔 수 없어요.', merge: '같은 칸 · 같은 등급 장비 3개가 필요해요.',
    nomerge: '지금은 합성할 수 있는 장비가 없어요.', lkitem: '잠근 장비는 재료로 쓰거나 팔 수 없어요. 잠금을 먼저 풀어 주세요.', full10: '가방에 10칸이 비어 있어야 10개를 열 수 있어요.', notix: '확정 뽑기권이 없어요.', needweapon: '무기는 뺄 수 없어요.', locked: '앞 스테이지를 먼저 깨야 해요.', owned: '이미 가진 기체예요.',
    notowned: '아직 없는 기체예요.', hell: '지옥은 이 스테이지를 「상」으로 깨면 열려요.', once: '부활은 한 판에 한 번만 돼요.', norun: '판 정보가 없어요. 다시 시작해 주세요.', noitem: '그 장비를 찾을 수 없어요.',
    login: '로그인이 풀렸어요. 다시 로그인해 주세요.', limit: '너무 빨라요. 잠깐 뒤에 다시 해 주세요.', timeout: '서버 응답이 없어요. 잠시 후 다시 해 주세요.',
    loading: '서버가 준비 중이에요. 잠시 후 다시 해 주세요.', down: '서버가 준비 중이에요. 잠시 후 다시 해 주세요.',
  },
  why(r) { return this.WHY[r && r.why] || '잠시 후 다시 해 주세요.'; },
};
