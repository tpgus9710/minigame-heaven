'use strict';
/**
 * 🎒 키우기 게임 저장 (v16.0) — 생존 특공대(surv) · 궁수 던전(archer) · 네온 호라이즌(neon)
 *  계정 문서의 meta 칸에 게임마다 저장해요 (규칙은 화면과 같이 쓰는 public/js/shared/meta-core.js)
 *
 *  meta:get   { g }                → { ok, save, now }          지금 저장 (처음이면 기본 장비로 새로)
 *  meta:act   { g, op, a }         → { ok, save, out, now }     장착 · 강화 · 합성 · 판매 · 상자 · 재능 · 기체 · 튜닝 · 부활
 *  meta:start { g, s, m, d }       → { ok, id, stats, save }    판 시작 — 시작 시각을 계정에 적어 둬요 (서버가 다시 켜져도 이어져요) · d = 난이도(생존 특공대 1 ~ 4)
 *  meta:end   { g, id, res }       → { ok, save, rw, gain }     판 끝 — 결과를 실제로 흐른 시간으로 확인해서 보상 · 진행 · 순위 · 경험치
 *
 *  · 보상은 서버가 계산해요. 화면이 보낸 시간이 실제로 흐른 시간보다 길면 줄이고, 처치 수 · 골드도 시간에 맞게 줄여요.
 *  · 순위 기록(u.solo.surv 등)도 서버가 진행을 보고 적어요 (acct:solo 로는 못 보내요 — lib/accounts.js META_KEYS)
 *  · 판을 끝내지 않고 새 판을 시작하면 앞 판은 없던 것으로 해요.
 */
const crypto = require('crypto');
const MetaCore = require('../public/js/shared/meta-core');

module.exports = function makeMeta({ acc }) {
  const A = acc._int;
  const lim = { act: A.limiter(40, 10000), run: A.limiter(12, 60000) };
  const rnd = () => crypto.randomInt(0, 0x7fffffff) / 0x7fffffff;
  const saveOf = (u, g) => {
    if (!u.meta || typeof u.meta !== 'object') u.meta = {};
    if (!u.meta[g]) u.meta[g] = MetaCore.fresh(g, Date.now());
    return u.meta[g];
  };

  function attach(socket, on) {
    const reply = (cb, d) => { if (typeof cb === 'function') cb(d); };
    /** 로그인 · 게임 이름 확인 → { u, g, s } */
    const need = (d, cb, kind = 'act') => {
      if (!A.ready()) { reply(cb, { ok: false, why: 'loading' }); return null; }
      const u = socket.data.uid && A.users.get(socket.data.uid);
      if (!u) { reply(cb, { ok: false, why: 'login' }); return null; }
      if (!lim[kind](u.id)) { reply(cb, { ok: false, why: 'limit' }); return null; }
      const g = d && typeof d.g === 'string' && MetaCore.GAMES.includes(d.g) ? d.g : '';
      if (!g) { reply(cb, { ok: false, why: 'bad' }); return null; }
      return { u, g, s: saveOf(u, g) };
    };

    on('meta:get', (d, cb) => {
      const c = need(d, cb); if (!c) return;
      reply(cb, { ok: true, save: c.s, now: Date.now() });
    });

    on('meta:act', (d, cb) => {
      const c = need(d, cb); if (!c) return;
      const op = typeof d.op === 'string' ? d.op.slice(0, 12) : '';
      const r = MetaCore.act(c.g, c.s, op, d.a, rnd, Date.now());
      if (r.ok) A.save(c.u);
      reply(cb, { ...r, save: c.s, now: Date.now() });
    });

    on('meta:start', (d, cb) => {
      const c = need(d, cb, 'run'); if (!c) return;
      const m = c.g === 'neon' && d.m === 'endless' ? 'endless' : '';
      const st = m ? 0 : Number(d.s), df = c.g === 'surv' ? Number(d.d || 2) : 2;
      if (!MetaCore.canStart(c.g, c.s, st, m, df)) return reply(cb, { ok: false, why: df === 4 && MetaCore.canStart(c.g, c.s, st, m, 2) ? 'hell' : 'locked' });
      const id = crypto.randomBytes(9).toString('base64url');
      c.s.run = { id, s: st, at: Date.now(), rv: 0, m, d: df };
      A.save(c.u);
      reply(cb, { ok: true, id, stats: MetaCore.stats(c.g, c.s), save: c.s });
    });

    on('meta:end', (d, cb) => {
      const c = need(d, cb, 'run'); if (!c) return;
      const run = c.s.run;
      if (!run || typeof d.id !== 'string' || d.id !== run.id) return reply(cb, { ok: false, why: 'norun', save: c.s });
      c.s.run = null;
      const elapsed = (Date.now() - run.at) / 1000;
      const res = MetaCore.sanitize(c.g, run, d.res, elapsed);
      const out = MetaCore.finish(c.g, c.s, run, res, rnd);
      // 순위 · 경험치: 기록 값은 진행(또는 무한 질주 최고 점수)으로 서버가 정해요 · 아주 짧게 끝낸 판(포기)은 경험치 없이
      let gain = null;
      if (!(d.res && d.res.quit && res.t < 20)) gain = A.soloRecord(c.u, c.g, '', out.win === true, out.rec == null ? NaN : out.rec);
      A.save(c.u);
      reply(cb, { ok: true, save: c.s, rw: out.rw, res, gain, now: Date.now() });
    });
  }

  return { attach };
};
