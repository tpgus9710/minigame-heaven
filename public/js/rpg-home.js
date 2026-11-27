/* =====================================================================
 *  🏠 키우기 게임 홈 화면 (v15.0) — 생존 특공대 · 궁수 던전이 같이 써요
 *  아래 탭: ⚔️ 전투(스테이지 고르고 출격) · 🛡 장비(6칸 · 가방 · 강화 · 합성 · 판매) · 🎁 상점(상자) · ⭐ 재능
 *  저장은 Meta(js/meta.js) — 로그인했으면 계정, 아니면 이 기기
 *  게임 파일이 RpgHome.create({ g, root, stages, stageArt, onStart, heroArt }) 로 만들어요
 * ===================================================================== */
const RpgHome = (() => {
  const fmt = n => Math.round(n || 0).toLocaleString('ko-KR');
  const R = () => MetaCore.RAR;
  const LEFT = ['weapon', 'neck', 'glove'], RIGHT = ['armor', 'belt', 'shoe'];
  const TABS = [['battle', '전투', 'atk'], ['gear', '장비', 'shield'], ['shop', '상점', 'chestG'], ['tal', '재능', 'starOn']];
  const hms = ms => { const s = Math.max(0, Math.ceil(ms / 1000)); return `${Math.floor(s / 3600)}:${String(Math.floor(s / 60) % 60).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; };
  let cur = null;                                       // 지금 보이는 홈

  class Home {
    constructor(o) {
      Object.assign(this, o);
      this.tab = 'battle'; this.stage = 1; this.busy = false; this.s = null; this.timer = null;
      this.root.innerHTML = `<div class="rh-body" data-rh-body></div><nav class="rh-nav">${TABS.map(([k, n, ic]) => `<button class="rh-tab" data-act="rhTab" data-tab="${k}">${RpgArt.img('cur', ic, 26)}<span>${n}</span></button>`).join('')}</nav><div class="rh-pop hidden" data-rh-pop></div>`;
      this.body = this.root.querySelector('[data-rh-body]'); this.pop = this.root.querySelector('[data-rh-pop]');
      if (typeof ResizeObserver !== 'undefined') {           // 화면 크기가 바뀌면 스테이지 그림도 다시 맞춰요
        let last = '';
        new ResizeObserver(() => { const k = this.body.clientWidth + 'x' + this.body.clientHeight; if (k === last) return; last = k; if (this.s && this.tab === 'battle' && !this.root.classList.contains('hidden')) this.paintStage(); }).observe(this.body);
      }
    }
    get g() { return this.game; }
    /** 홈 열기 (판이 끝나고 돌아올 때도) */
    async open(tab) {
      cur = this;
      if (tab) this.tab = tab;
      this.root.classList.remove('hidden');
      this.body.innerHTML = '<div class="rh-load">불러오는 중…</div>';
      try { this.s = await Meta.get(this.g, true); }
      catch (r) { this.body.innerHTML = `<div class="rh-load">${esc(Meta.why(r))}<br><button class="btn sm" data-act="rhRetry">다시 불러오기</button></div>`; return; }
      this.stage = Math.min(MetaCore.STAGES, this.s.clear + 1);
      this.render();
      clearInterval(this.timer);
      this.timer = setInterval(() => { if (cur === this && this.tab === 'shop' && !this.root.classList.contains('hidden')) this.paintFree(); }, 1000);
    }
    close() { clearInterval(this.timer); this.timer = null; this.root.classList.add('hidden'); this.hidePop(); if (cur === this) cur = null; }
    head() {
      if (typeof setStat !== 'function') return;
      setStat(this.g, 'a', fmt(this.s.gold)); setStat(this.g, 'b', fmt(this.s.gem));
      const la = document.getElementById(`${this.g}-a-label`), lb = document.getElementById(`${this.g}-b-label`);
      if (la) la.textContent = '골드'; if (lb) lb.textContent = '보석';
      if (typeof setStatus === 'function') setStatus(this.g, Meta.online() ? '진행이 계정에 저장돼요' : '이 기기에만 저장 · 로그인하면 계정에 저장돼요');
    }
    render() {
      if (!this.s) return;
      this.head();
      this.root.querySelectorAll('.rh-tab').forEach(b => b.classList.toggle('on', b.dataset.tab === this.tab));
      const f = { battle: this.tBattle, gear: this.tGear, shop: this.tShop, tal: this.tTal }[this.tab] || this.tBattle;
      this.body.innerHTML = f.call(this);
      this.body.scrollTop = 0;
      if (this.tab === 'battle') this.paintStage();
      if (this.tab === 'shop') this.paintFree();
    }
    /* ── ⚔️ 전투 ── */
    tBattle() {
      const s = this.s, i = this.stage - 1, st = this.stages[i], locked = this.stage > s.clear + 1;
      const pw = MetaCore.power(this.g, s), rec = st.rec || 0;
      const done = s.clear >= this.stage, p = Math.round((s.prog[i] || 0) * 100);
      const firstGem = 20 + 10 * this.stage, firstR = R()[MetaCore.FIRST_R[i]];
      const dots = Array.from({ length: MetaCore.STAGES }, (_, j) => `<i class="${j < s.clear ? 'c' : j === s.clear ? 'n' : ''}${j === i ? ' on' : ''}"></i>`).join('');
      return `<div class="rh-battle">
        <div class="rh-stage ${locked ? 'lock' : ''}" style="--c1:${st.c1};--c2:${st.c2}">
          <canvas class="rh-art" data-rh-art width="600" height="300"></canvas>
          <button class="rh-arrow l" data-act="rhStage" data-d="-1" ${this.stage <= 1 ? 'disabled' : ''} aria-label="앞 스테이지">‹</button>
          <button class="rh-arrow r" data-act="rhStage" data-d="1" ${this.stage >= Math.min(MetaCore.STAGES, s.clear + 2) ? 'disabled' : ''} aria-label="다음 스테이지">›</button>
          <div class="rh-st-t"><small>스테이지 ${this.stage}</small><b>${esc(st.n)}</b><span>보스 · ${esc(st.boss)}</span></div>
          ${locked ? `<div class="rh-st-lock">${RpgArt.img('cur', 'lock', 34)}<span>스테이지 ${this.stage - 1}을 깨면 열려요</span></div>` : ''}
        </div>
        <div class="rh-b2"><div class="rh-dots">${dots}</div>
        <div class="rh-info">
          <div><small>내 전투력</small><b class="${pw >= rec ? 'ok' : 'low'}">${fmt(pw)}</b></div>
          <div><small>권장 전투력</small><b>${fmt(rec)}</b></div>
          <div><small>${done ? '상태' : '최고 진행'}</small><b>${done ? '클리어' : p + '%'}</b></div>
        </div>
        <p class="rh-first">${done ? `다시 깨면 골드 ${fmt(MetaCore.clearGold(this.stage))}+ · 보석 5 · 가끔 장비` : `처음 깨면 ${RpgArt.img('cur', 'gem', 18)} ${firstGem} · <b style="color:${firstR.c}">${firstR.n}</b> 장비 · 골드 ${fmt(MetaCore.clearGold(this.stage))}+`}</p>
        <button class="btn good lg rh-go" data-act="rhGo" ${locked ? 'disabled' : ''}>${this.goLabel || '출격'}</button>
        ${pw < rec * 0.75 && !locked ? '<p class="rh-tip">전투력이 많이 모자라요. 장비를 강화하거나 재능을 올리면 쉬워져요.</p>' : ''}</div>
      </div>`;
    }
    paintStage() {
      const cv = this.body.querySelector('[data-rh-art]'); if (!cv) return;
      const card = cv.parentElement, box = this.body.querySelector('.rh-battle');
      if (card && box) {
        const bh = this.body.clientHeight - 26, bw = this.body.clientWidth - 24;
        box.classList.toggle('side', bw >= 560 && bh < 400);            // 가로로 넓고 낮은 화면: 그림 왼쪽 · 출격 오른쪽
        card.style.height = ''; card.style.aspectRatio = '';
        if (box.classList.contains('side')) { card.style.aspectRatio = 'auto'; card.style.height = Math.max(150, bh) + 'px'; }
        else {                                                          // 남는 높이만큼 그림을 크게 · 모자라면 작게 (출격 버튼이 늘 보이게)
          const w = card.clientWidth, ch = card.clientHeight, spare = bh - box.offsetHeight;
          if (spare > 8) { card.style.aspectRatio = 'auto'; card.style.height = Math.round(Math.min(w * 0.95, w / 2 + spare)) + 'px'; }
          else if (spare < 0) { card.style.aspectRatio = 'auto'; card.style.height = Math.round(Math.max(Math.min(130, w / 2), ch + spare)) + 'px'; }
        }
      }
      const r = cv.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1);
      cv.width = Math.max(200, Math.round(r.width * dpr)); cv.height = Math.max(100, Math.round(r.height * dpr));
      try { this.stageArt(this.stage, cv.getContext('2d'), cv.width, cv.height); } catch (e) { console.error(e); }
    }
    /* ── 🛡 장비 ── */
    tGear() {
      const s = this.s, cat = MetaCore.ITEMS[this.g], st = MetaCore.stats(this.g, s);
      const slot = sl => {
        const it = s.eq[sl] && s.items.find(x => x.u === s.eq[sl]);
        return it ? `<button class="rh-slot r${it.r}" data-act="rhItem" data-u="${it.u}" aria-label="${MetaCore.SLOT_N[sl]} ${esc(cat[it.id].n)}">${RpgArt.img('item', it.id, 44)}<b>${it.lv}</b></button>`
          : `<button class="rh-slot empty" data-act="rhSlot" data-slot="${sl}"><span>${MetaCore.SLOT_N[sl]}</span></button>`;
      };
      const perks = [];
      if (st.crit) perks.push(`치명타 ${Math.round(st.crit * 100)}%`);
      if (st.red) perks.push(`피해 −${Math.round(st.red * 100)}%`);
      if (st.spd) perks.push(`이동 +${Math.round(st.spd * 100)}%`);
      if (st.heal) perks.push(`회복 +${Math.round(st.heal * 100)}%`);
      if (st.xp) perks.push(`경험치 +${Math.round(st.xp * 100)}%`);
      const bag = this.bag();
      const canMerge = this.mergeable();
      return `<div class="rh-gear"><div class="rh-g1">
        <div class="rh-doll">
          <div class="rh-col">${LEFT.map(slot).join('')}</div>
          <div class="rh-hero"><img src="${RpgArt.url('hero', this.heroArt, 150, this.weaponArt(st.wpn.id))}" alt="" draggable="false"><div class="rh-pw">${RpgArt.img('cur', 'power', 18)}<b>${fmt(MetaCore.power(this.g, s))}</b></div></div>
          <div class="rh-col">${RIGHT.map(slot).join('')}</div>
        </div>
        <div class="rh-stats"><span>${RpgArt.img('cur', 'atk', 18)}공격력 <b>${fmt(st.atk)}</b></span><span>${RpgArt.img('cur', 'hp', 18)}체력 <b>${fmt(st.hp)}</b></span>${perks.length ? `<small>${perks.join(' · ')}</small>` : ''}</div></div>
        <div class="rh-g2"><div class="rh-bag-h"><b>가방 <small>${s.items.length} / ${MetaCore.INV_MAX}</small></b><button class="btn sm ghost" data-act="rhMergeAll" ${canMerge ? '' : 'disabled'}>자동 합성${canMerge ? ` <i class="rh-badge">${canMerge}</i>` : ''}</button></div>
        <div class="rh-bag">${bag.length ? bag.map(it => this.card(it)).join('') : '<p class="muted small rh-empty">끼지 않은 장비가 여기에 모여요. 스테이지를 깨거나 상점에서 상자를 열어 보세요.</p>'}</div>
        <p class="rh-help">같은 칸 · 같은 등급 장비 <b>3개</b>를 합성하면 한 등급 위로! 등급이 오르면 최대 레벨도 올라가요.</p>
      </div></div>`;
    }
    weaponArt(id) { return this.g === 'surv' ? id : id; }
    bag() {
      const s = this.s, cat = MetaCore.ITEMS[this.g], eq = new Set(Object.values(s.eq)), so = MetaCore.SLOTS;
      return s.items.filter(x => !eq.has(x.u)).sort((a, b) => b.r - a.r || so.indexOf(cat[a.id].slot) - so.indexOf(cat[b.id].slot) || b.lv - a.lv || a.u - b.u);
    }
    card(it) {
      const m = this.mates(it).length >= 2;
      return `<button class="rh-it r${it.r}" data-act="rhItem" data-u="${it.u}">${RpgArt.img('item', it.id, 40)}<b>${it.lv}</b>${m ? '<i class="rh-dot" title="합성할 수 있어요"></i>' : ''}</button>`;
    }
    /** 이 장비와 합성할 수 있는 재료 (끼지 않은 · 같은 칸 · 같은 등급) */
    mates(it) {
      const s = this.s, cat = MetaCore.ITEMS[this.g], sl = cat[it.id].slot;
      if (it.r >= R().length - 1) return [];
      return s.items.filter(x => x !== it && x.r === it.r && cat[x.id].slot === sl && s.eq[sl] !== x.u).sort((a, b) => a.lv - b.lv);
    }
    mergeable() {
      const s = this.s, cat = MetaCore.ITEMS[this.g]; let n = 0;
      for (let r = 0; r < R().length - 1; r++) for (const sl of MetaCore.SLOTS) n += Math.floor(s.items.filter(x => x.r === r && cat[x.id].slot === sl).length / 3);
      return n;
    }
    /** 장비 보기 창 */
    sheet(u) {
      const s = this.s, it = s.items.find(x => x.u === u); if (!it) return;
      const d = MetaCore.ITEMS[this.g][it.id], rr = R()[it.r], st = MetaCore.itemStats(this.g, it);
      const on = s.eq[d.slot] === it.u, max = it.lv >= rr.max, cost = max ? 0 : MetaCore.upCost(it.lv);
      const next = max ? null : MetaCore.itemStats(this.g, { ...it, lv: it.lv + 1 });
      const mates = this.mates(it);
      const perkNext = MetaCore.PERK[d.slot];
      const lines = [];
      if (st.atk) lines.push(`<li>${RpgArt.img('cur', 'atk', 16)}공격력 <b>+${fmt(st.atk)}</b>${next && next.atk > st.atk ? `<small>→ ${fmt(next.atk)}</small>` : ''}</li>`);
      if (st.hp) lines.push(`<li>${RpgArt.img('cur', 'hp', 16)}체력 <b>+${fmt(st.hp)}</b>${next && next.hp > st.hp ? `<small>→ ${fmt(next.hp)}</small>` : ''}</li>`);
      if (st.perk) lines.push(`<li class="pk">${st.perk.n} <b>+${Math.round(st.perk.v * 100)}%</b></li>`);
      else if (perkNext && it.r < 2) lines.push(`<li class="pk off">희귀 등급부터: ${perkNext.n} +${Math.round(perkNext.v[0] * 100)}%</li>`);
      if (d.slot === 'weapon') lines.push(`<li class="pk">${esc(this.weaponPerk(it))}</li>`);
      this.showPop(`<div class="rh-sheet r${it.r}"><div class="rh-sh-a">
        <div class="rh-sh-top"><div class="rh-sh-ic r${it.r}">${RpgArt.img('item', it.id, 64)}</div>
          <div><small style="color:${rr.c}">${rr.n} · ${MetaCore.SLOT_N[d.slot]}</small><b>${esc(d.n)}</b><span>Lv ${it.lv} / ${rr.max}</span></div>
          <button class="rh-x" data-act="rhClose" aria-label="닫기">✕</button></div>
        ${d.d ? `<p class="rh-sh-d">${esc(d.d)}</p>` : ''}</div><div class="rh-sh-b">
        <ul class="rh-sh-st">${lines.join('')}</ul>
        <div class="rh-sh-btns">
          ${on ? (d.slot === 'weapon' ? '<button class="btn sm ghost" disabled>장착 중</button>' : `<button class="btn sm ghost" data-act="rhUnequip" data-slot="${d.slot}">빼기</button>`) : `<button class="btn sm info" data-act="rhEquip" data-u="${it.u}">장착</button>`}
          <button class="btn sm good" data-act="rhUp" data-u="${it.u}" ${max || s.gold < cost ? 'disabled' : ''}>${max ? '최고 레벨' : `강화 ${RpgArt.img('cur', 'gold', 16)}${fmt(cost)}`}</button>
          ${max ? '' : `<button class="btn sm ghost" data-act="rhUpMax" data-u="${it.u}" ${s.gold < cost ? 'disabled' : ''}>최대로</button>`}
        </div>
        <div class="rh-sh-btns">
          ${it.r < R().length - 1 ? `<button class="btn sm warn" data-act="rhMerge" data-u="${it.u}" ${mates.length < 2 ? 'disabled' : ''}>합성 → ${R()[it.r + 1].n} <small>(${Math.min(2, mates.length)}/2)</small></button>` : ''}
          ${on ? '' : `<button class="btn sm ghost" data-act="rhSell" data-u="${it.u}">판매 +${fmt(MetaCore.SELL[it.r] + Math.floor(MetaCore.spentTo(it.lv) * 0.6))}</button>`}
        </div></div>
      </div>`);
    }
    weaponPerk(it) {
      if (this.g === 'surv') { const l = [1, 1, 2, 3, 4][it.r]; return l > 1 ? `판을 시작할 때 이 무기가 Lv ${l}` : '희귀 등급부터 판을 시작할 때 무기 레벨이 높아요'; }
      const n = [0, 0, 1, 1, 2][it.r]; return n ? `판을 시작할 때 어빌리티 ${n}개` : '희귀 등급부터 어빌리티를 하나 들고 시작해요';
    }
    /* ── 🎁 상점 ── */
    tShop() {
      const s = this.s, C = MetaCore.CHEST;
      const odds = o => o.map((v, i) => (v ? `<span style="color:${R()[i].c}">${R()[i].n} ${v}%</span>` : '')).filter(Boolean).join(' · ');
      const card = (k, ic) => {
        const c = C[k], can = k === 'free' ? true : s[c.cur] >= c.cost;
        return `<div class="rh-chest-c">${RpgArt.img('cur', ic, 64)}<div><b>${c.n}</b><small>${odds(c.odds)}</small></div>
          <button class="btn sm ${k === 'gem' ? 'info' : 'good'}" data-act="rhChest" data-k="${k}" ${can ? '' : 'disabled'} ${k === 'free' ? 'data-rh-free' : ''}>${k === 'free' ? '열기' : `${RpgArt.img('cur', c.cur, 16)}${fmt(c.cost)}`}</button></div>`;
      };
      return `<div class="rh-shop">${card('free', 'chestF')}${card('gold', 'chest')}${card('gem', 'chestG')}
        <p class="rh-help">${RpgArt.img('cur', 'gem', 16)} 보석은 스테이지를 처음 깨면 많이 받아요 (다시 깨도 조금씩). 판 도중 쓰러졌을 때 한 번 되살아나는 데도 써요.</p></div>`;
    }
    paintFree() {
      const b = this.body.querySelector('[data-rh-free]'); if (!b || !this.s) return;
      const left = MetaCore.FREE_MS - (Meta.now() - this.s.free);
      b.disabled = left > 0 || this.busy;
      b.textContent = left > 0 ? hms(left) : '열기';
    }
    /* ── ⭐ 재능 ── */
    tTal() {
      const s = this.s;
      const ic = { atk: 'atk', hp: 'hp', heal: 'heal', gold: 'gold', xp: 'xp' };
      return `<div class="rh-tal">${MetaCore.TAL.map(t => {
        const lv = s.tal[t.k] || 0, max = lv >= t.max, c = max ? 0 : MetaCore.talCost(t.k, lv);
        return `<div class="rh-tal-c">${RpgArt.img('cur', ic[t.k], 40)}<div><b>${t.n} <small>Lv ${lv} / ${t.max}</small></b><small>${t.d} · 지금 +${Math.round(lv * t.per * 100)}%</small><i class="rh-bar"><i style="width:${(lv / t.max) * 100}%"></i></i></div>
          <button class="btn sm good" data-act="rhTal" data-k="${t.k}" ${max || s.gold < c ? 'disabled' : ''}>${max ? '최고' : `${RpgArt.img('cur', 'gold', 16)}${fmt(c)}`}</button></div>`;
      }).join('')}<p class="rh-help">재능은 장비와 상관없이 늘 붙어 있어요. 골드는 판에서 줍거나 스테이지를 깨면 받아요.</p></div>`;
    }
    /* ── 창 ── */
    showPop(html) { this.pop.innerHTML = `<div class="rh-pop-in">${html}</div>`; this.pop.classList.remove('hidden'); }
    hidePop() { this.pop.classList.add('hidden'); this.pop.innerHTML = ''; }
    async act(op, a, okMsg) {
      if (this.busy) return null;
      this.busy = true;
      try {
        const r = await Meta.act(this.g, op, a);
        if (r.save) this.s = r.save;
        if (!r.ok) { toast(Meta.why(r)); return null; }
        if (okMsg) toast(okMsg);
        if (typeof RpgAudio !== 'undefined') RpgAudio.ui(op);
        return r;
      } finally { this.busy = false; }
    }
    async chest(k) {
      const r = await this.act('chest', { k });
      if (!r) { this.render(); return; }
      const it = r.out.item, d = MetaCore.ITEMS[this.g][it.id], rr = R()[it.r];
      const ic = k === 'gem' ? 'chestG' : k === 'free' ? 'chestF' : 'chest';
      this.showPop(`<div class="rh-reveal r${it.r}"><div class="rh-rv-chest">${RpgArt.img('cur', ic, 110)}</div>
        <div class="rh-rv-item hidden"><div class="rh-sh-ic r${it.r} big">${RpgArt.img('item', it.id, 84)}</div><small style="color:${rr.c}">${rr.n} · ${MetaCore.SLOT_N[d.slot]}</small><b>${esc(d.n)}</b>
        <div class="rh-sh-btns"><button class="btn sm info" data-act="rhEquip" data-u="${it.u}">바로 장착</button><button class="btn sm good" data-act="rhClose">확인</button></div></div></div>`);
      if (typeof RpgAudio !== 'undefined') RpgAudio.chest(it.r);
      setTimeout(() => { const box = this.pop.querySelector('.rh-reveal'); if (!box) return; box.classList.add('open'); box.querySelector('.rh-rv-item').classList.remove('hidden'); }, 750);
      this.render();
    }
  }

  /* ── 버튼 (data-act) ── */
  const C = () => cur;
  Object.assign(ACT, {
    rhRetry: () => C() && C().open(),
    rhTab: el => { const h = C(); if (!h) return; h.tab = el.dataset.tab; h.hidePop(); h.render(); },
    rhStage: el => { const h = C(); if (!h) return; h.stage = clamp(h.stage + (+el.dataset.d || 0), 1, Math.min(MetaCore.STAGES, h.s.clear + 2)); h.render(); },
    rhGo: () => { const h = C(); if (h && h.stage <= h.s.clear + 1) h.onStart(h.stage); },
    rhItem: el => { const h = C(); if (h) h.sheet(+el.dataset.u); },
    rhSlot: el => { const h = C(); if (!h) return; const sl = el.dataset.slot, cat = MetaCore.ITEMS[h.g]; const has = h.s.items.some(x => cat[x.id].slot === sl); toast(has ? `가방에서 ${MetaCore.SLOT_N[sl]}을(를) 눌러 장착해요.` : `아직 ${MetaCore.SLOT_N[sl]}이(가) 없어요. 상자를 열어 보세요!`); },
    rhClose: () => { const h = C(); if (h) h.hidePop(); },
    rhEquip: async el => { const h = C(); if (!h) return; if (await h.act('equip', { u: +el.dataset.u })) { h.hidePop(); h.tab = 'gear'; h.render(); } },
    rhUnequip: async el => { const h = C(); if (!h) return; if (await h.act('unequip', { slot: el.dataset.slot })) { h.hidePop(); h.render(); } },
    rhUp: async el => { const h = C(); if (!h) return; const u = +el.dataset.u; if (await h.act('up', { u, n: 1 })) { h.render(); h.sheet(u); } },
    rhUpMax: async el => { const h = C(); if (!h) return; const u = +el.dataset.u; const r = await h.act('up', { u, n: 50 }); if (r) { toast(`${r.out.n}레벨 올렸어요!`); h.render(); h.sheet(u); } },
    rhMerge: async el => {
      const h = C(); if (!h) return; const u = +el.dataset.u, it = h.s.items.find(x => x.u === u); if (!it) return;
      const m = h.mates(it); if (m.length < 2) return toast(Meta.WHY.merge);
      const r = await h.act('merge', { us: [u, m[0].u, m[1].u] });
      if (r) { const nu = h.s.items.find(x => x.u === u); toast(`${R()[nu.r].n} 등급이 됐어요!`); h.render(); h.sheet(u); }
    },
    rhMergeAll: async () => { const h = C(); if (!h) return; const r = await h.act('mergeAll', {}); if (r) { toast(`${r.out.n}번 합성했어요!`); h.render(); } },
    rhSell: async el => { const h = C(); if (!h) return; if (await h.act('sell', { u: +el.dataset.u }, '판매했어요.')) { h.hidePop(); h.render(); } },
    rhChest: el => { const h = C(); if (h) h.chest(el.dataset.k); },
    rhTal: async el => { const h = C(); if (!h) return; if (await h.act('tal', { k: el.dataset.k })) h.render(); },
  });
  return { create: o => new Home(o), get cur() { return cur; }, fmt };
})();
