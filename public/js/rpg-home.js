/* =====================================================================
 *  🏠 키우기 게임 홈 화면 (v16.1) — 생존 특공대 · 궁수 던전이 같이 써요
 *  아래 탭: ⚔️ 전투(스테이지 · 난이도 고르고 출격) · 🛡 장비(6칸 · 가방 · 강화 · 합성(재료 직접 고르기) · 🔒 잠금 · 판매) · 🎁 상점(상자 · 10개 뽑기 · 확정 뽑기권) · ⭐ 재능 · 📖 도감(생존 특공대)
 *  저장은 Meta(js/meta.js) — 로그인했으면 계정, 아니면 이 기기
 *  게임 파일이 RpgHome.create({ game, root, stages, stageArt, onStart, heroArt, diff, dex }) 로 만들어요
 *  · diff: 난이도 고르기 (하 · 중 · 상 · 지옥) · 스테이지가 10개씩 챕터로 나뉘어요 · dex: 도감 · 조합표 탭
 * ===================================================================== */
const RpgHome = (() => {
  const fmt = n => Math.round(n || 0).toLocaleString('ko-KR');
  const R = () => MetaCore.RAR;
  const LEFT = ['weapon', 'neck', 'glove'], RIGHT = ['armor', 'belt', 'shoe'];
  const TABS = [['battle', '전투', 'cur', 'atk'], ['gear', '장비', 'cur', 'shield'], ['shop', '상점', 'cur', 'chestG'], ['tal', '재능', 'cur', 'starOn']];
  const DEX_TAB = ['dex', '도감', 'extra', 'sv_dex'];
  const CH_N = ['', '좀비 도시', '밤의 세계', '멸망의 땅'];
  const hms = ms => { const s = Math.max(0, Math.ceil(ms / 1000)); return `${Math.floor(s / 3600)}:${String(Math.floor(s / 60) % 60).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; };
  const ls = { get: k => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch { /* 무시 */ } } };
  let cur = null;                                       // 지금 보이는 홈

  class Home {
    constructor(o) {
      Object.assign(this, o);
      this.tab = 'battle'; this.stage = 1; this.busy = false; this.s = null; this.timer = null; this.dexView = 'list';
      this.d = clamp(+(ls.get('rh_diff_' + this.game) || 2) || 2, 1, 4);
      this.tabs = this.dex ? TABS.concat([DEX_TAB]) : TABS;
      this.root.innerHTML = `<div class="rh-body" data-rh-body></div><nav class="rh-nav" style="grid-template-columns:repeat(${this.tabs.length},1fr)">${this.tabs.map(([k, n, kind, ic]) => `<button class="rh-tab" data-act="rhTab" data-tab="${k}">${RpgArt.img(kind, ic, 26)}<span>${n}</span></button>`).join('')}</nav><div class="rh-pop hidden" data-rh-pop></div>`;
      this.body = this.root.querySelector('[data-rh-body]'); this.pop = this.root.querySelector('[data-rh-pop]');
      if (typeof ResizeObserver !== 'undefined') {           // 화면 크기가 바뀌면 스테이지 그림도 다시 맞춰요
        let last = '';
        new ResizeObserver(() => { const k = this.body.clientWidth + 'x' + this.body.clientHeight; if (k === last) return; last = k; if (this.s && this.tab === 'battle' && !this.root.classList.contains('hidden')) this.paintStage(); }).observe(this.body);
      }
    }
    get g() { return this.game; }
    get nst() { return MetaCore.NST(this.g); }
    /** 홈 열기 (판이 끝나고 돌아올 때도) */
    async open(tab) {
      cur = this;
      if (tab) this.tab = tab;
      this.root.classList.remove('hidden');
      this.body.innerHTML = '<div class="rh-load">불러오는 중…</div>';
      try { this.s = await Meta.get(this.g, true); }
      catch (r) { this.body.innerHTML = `<div class="rh-load">${esc(Meta.why(r))}<br><button class="btn sm" data-act="rhRetry">다시 불러오기</button></div>`; return; }
      this.stage = Math.min(this.nst, this.s.clear + 1);
      this.fixDiff();
      this.render();
      clearInterval(this.timer);
      this.timer = setInterval(() => { if (cur === this && this.tab === 'shop' && !this.root.classList.contains('hidden')) this.paintFree(); }, 1000);
    }
    close() { clearInterval(this.timer); this.timer = null; this.root.classList.add('hidden'); this.hidePop(); if (cur === this) cur = null; }
    /** 지옥은 그 스테이지를 「상」으로 깨야 골라져요 */
    canDiff(d, st = this.stage) { return d < 4 || ((this.s.best || [])[st - 1] || 0) >= 3; }
    fixDiff() { if (this.diff && !this.canDiff(this.d)) this.d = 3; }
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
      const f = { battle: this.tBattle, gear: this.tGear, shop: this.tShop, tal: this.tTal, dex: this.tDex }[this.tab] || this.tBattle;
      this.body.innerHTML = f.call(this);
      this.body.scrollTop = 0;
      if (this.tab === 'battle') this.paintStage();
      if (this.tab === 'shop') this.paintFree();
    }
    /* ── ⚔️ 전투 ── */
    tBattle() {
      if (this.diff) return this.tBattleD();
      const s = this.s, i = this.stage - 1, st = this.stages[i], locked = this.stage > s.clear + 1;
      const pw = MetaCore.power(this.g, s), rec = st.rec || 0;
      const done = s.clear >= this.stage, p = Math.round((s.prog[i] || 0) * 100);
      const firstGem = 20 + 10 * this.stage, firstR = R()[MetaCore.FIRST_R[i]];
      const dots = Array.from({ length: this.nst }, (_, j) => `<i class="${j < s.clear ? 'c' : j === s.clear ? 'n' : ''}${j === i ? ' on' : ''}"></i>`).join('');
      return `<div class="rh-battle">
        ${this.stageCard(st, locked)}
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
    stageCard(st, locked) {
      const max = Math.min(this.nst, this.s.clear + 2);
      return `<div class="rh-stage ${locked ? 'lock' : ''}" style="--c1:${st.c1};--c2:${st.c2}">
          <canvas class="rh-art" data-rh-art width="600" height="300"></canvas>
          <button class="rh-arrow l" data-act="rhStage" data-d="-1" ${this.stage <= 1 ? 'disabled' : ''} aria-label="앞 스테이지">‹</button>
          <button class="rh-arrow r" data-act="rhStage" data-d="1" ${this.stage >= max ? 'disabled' : ''} aria-label="다음 스테이지">›</button>
          <div class="rh-st-t"><small>스테이지 ${this.stage}</small><b>${esc(st.n)}</b><span>보스 · ${esc(st.boss)}</span></div>
          ${locked ? `<div class="rh-st-lock">${RpgArt.img('cur', 'lock', 34)}<span>스테이지 ${this.stage - 1}을 깨면 열려요</span></div>` : ''}
        </div>`;
    }
    /** 난이도 · 챕터가 있는 전투 탭 (생존 특공대) */
    tBattleD() {
      const s = this.s, i = this.stage - 1, st = this.stages[i], locked = this.stage > s.clear + 1, ch = MetaCore.chapterOf(this.stage);
      const d = this.d, D = MetaCore.DIFF[d], pw = MetaCore.power(this.g, s), rec = MetaCore.recPower(this.g, this.stage, d);
      const best = (s.best || [])[i] || 0, p = Math.round((s.prog[i] || 0) * 100), bit = 1 << (d - 1), first = !((s.fd || [])[i] & bit);
      const chips = [1, 2, 3].map(c => { const lk = s.clear < (c - 1) * 10; return `<button class="rh-ch ${c === ch ? 'on' : ''}" data-act="rhChap" data-c="${c}" ${lk ? 'disabled' : ''}><b>${lk ? RpgArt.img('cur', 'lock', 13) : ''}챕터 ${c}</b><small>${CH_N[c]}</small></button>`; }).join('');
      const c0 = (ch - 1) * 10;
      const dots = Array.from({ length: 10 }, (_, j) => { const k = c0 + j, b = (s.best || [])[k] || 0; return `<i class="${k < s.clear ? 'c' : k === s.clear ? 'n' : ''}${k === i ? ' on' : ''}${b >= 4 ? ' h' : b >= 3 ? ' u' : ''}" data-act="rhDot" data-s="${k + 1}"></i>`; }).join('');
      const diffs = [1, 2, 3, 4].map(k => { const Dk = MetaCore.DIFF[k], ok = this.canDiff(k), done = best >= k; return `<button class="rh-df ${k === d ? 'on' : ''} ${ok ? '' : 'lock'}" style="--dc:${Dk.c}" data-act="rhDiff" data-d="${k}" ${ok ? '' : 'aria-disabled="true"'}>${ok ? '' : RpgArt.img('cur', 'lock', 13)}<b>${Dk.n}</b>${done ? '<i class="ok">✓</i>' : ''}</button>`; }).join('');
      const gold = MetaCore.clearGold(this.stage) * D.gold;
      let rw;
      if (first) {
        const gem = Math.round((20 + 6 * this.stage) * D.gem), r = R()[Math.max(0, Math.min(4, MetaCore.FIRST_R_SV[i] + D.rar))];
        rw = `${D.n} 처음 깨면 ${RpgArt.img('cur', 'gem', 17)} ${gem} · <b style="color:${r.c}">${r.n}</b> ${MetaCore.firstSlotSV(this.stage) ? '무기' : '장비'} · 골드 ${fmt(gold)}+`;
      } else rw = `다시 깨면 골드 ${fmt(gold)}+ · ${RpgArt.img('cur', 'gem', 17)} ${[0, 3, 5, 8, 12][d]} · 장비 ${Math.round(D.drop * 100)}%`;
      const state = best ? `${MetaCore.DIFF[best].n} 클리어` : locked ? '잠김' : p ? p + '%' : '도전 전';
      return `<div class="rh-battle d">
        <div class="rh-left"><div class="rh-chs">${chips}<span class="rh-conq">정복 <b>${MetaCore.conquer(s)}</b>점</span></div>
        ${this.stageCard(st, locked)}</div>
        <div class="rh-b2"><div class="rh-dots">${dots}</div>
        <div class="rh-dfs">${diffs}</div>
        <div class="rh-info">
          <div><small>내 전투력</small><b class="${pw >= rec ? 'ok' : 'low'}">${fmt(pw)}</b></div>
          <div><small>권장 (${D.n})</small><b>${fmt(rec)}</b></div>
          <div><small>이 스테이지</small><b class="${best >= 4 ? 'hell' : ''}">${state}</b></div>
        </div>
        <p class="rh-first">${rw}</p>
        <button class="btn good lg rh-go ${d === 4 ? 'hell' : d === 3 ? 'hard' : ''}" data-act="rhGo" ${locked ? 'disabled' : ''}>${d === 4 ? '지옥 출격' : '출격'}</button>
        ${pw < rec * 0.75 && !locked ? `<p class="rh-tip">전투력이 많이 모자라요.${d > 1 ? ' 난이도를 낮추거나' : ''} 장비를 강화하고 재능을 올리면 쉬워져요.</p>` : d === 4 ? '<p class="rh-tip hell">적 체력 ×2.8 · 공격 ×2 · 보상 ×3.5 — 고수만 도전!</p>' : ''}</div>
      </div>`;
    }
    paintStage() {
      const cv = this.body.querySelector('[data-rh-art]'); if (!cv) return;
      const card = cv.parentElement, box = this.body.querySelector('.rh-battle');
      if (card && box) {
        const bh = this.body.clientHeight - 26, bw = this.body.clientWidth - 24, chs = box.querySelector('.rh-chs');
        box.classList.toggle('side', bw >= 560 && bh < 400);            // 가로로 넓고 낮은 화면: 그림 왼쪽 · 출격 오른쪽
        card.style.height = ''; card.style.aspectRatio = '';
        if (box.classList.contains('side')) { card.style.aspectRatio = 'auto'; card.style.height = Math.max(120, bh - (chs ? chs.offsetHeight + 9 : 0)) + 'px'; }
        else {                                                          // 남는 높이만큼 그림을 크게 · 모자라면 작게 (출격 버튼이 늘 보이게)
          const w = card.clientWidth, ch = card.clientHeight, spare = bh - box.offsetHeight;
          if (spare > 8) { card.style.aspectRatio = 'auto'; card.style.height = Math.round(Math.min(w * 0.95, w / 2 + spare)) + 'px'; }
          else if (spare < 0) { card.style.aspectRatio = 'auto'; card.style.height = Math.round(Math.max(Math.min(110, w / 2), ch + spare)) + 'px'; }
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
        return it ? `<button class="rh-slot r${it.r}" data-act="rhItem" data-u="${it.u}" aria-label="${MetaCore.SLOT_N[sl]} ${esc(cat[it.id].n)}">${RpgArt.img('item', it.id, 44)}<b>${it.lv}</b>${it.lk ? `<i class="rh-lk">${RpgArt.img('cur', 'lock', 12)}</i>` : ''}</button>`
          : `<button class="rh-slot empty" data-act="rhSlot" data-slot="${sl}"><span>${MetaCore.SLOT_N[sl]}</span></button>`;
      };
      const perks = [];
      if (st.crit) perks.push(`치명타 ${Math.round(st.crit * 100)}%`);
      if (st.red) perks.push(`피해 −${Math.round(st.red * 100)}%`);
      if (st.spd) perks.push(`이동 +${Math.round(st.spd * 100)}%`);
      if (st.heal) perks.push(`회복 +${Math.round(st.heal * 100)}%`);
      if (st.xp) perks.push(`경험치 +${Math.round(st.xp * 100)}%`);
      if (st.mainK > 1) perks.push(`주무기 +${Math.round((st.mainK - 1) * 100)}%`);
      if (st.dex) perks.push(`도감 +${Math.round(st.dex * 100)}%`);
      const bag = this.bag();
      const canMerge = this.mergeable();
      return `<div class="rh-gear"><div class="rh-g1">
        <div class="rh-doll">
          <div class="rh-col">${LEFT.map(slot).join('')}</div>
          <div class="rh-hero"><img src="${RpgArt.url('hero', this.heroArt, 150, st.wpn.id)}" alt="" draggable="false"><div class="rh-pw">${RpgArt.img('cur', 'power', 18)}<b>${fmt(MetaCore.power(this.g, s))}</b></div></div>
          <div class="rh-col">${RIGHT.map(slot).join('')}</div>
        </div>
        <div class="rh-stats"><span>${RpgArt.img('cur', 'atk', 18)}공격력 <b>${fmt(st.atk)}</b></span><span>${RpgArt.img('cur', 'hp', 18)}체력 <b>${fmt(st.hp)}</b></span>${perks.length ? `<small>${perks.join(' · ')}</small>` : ''}</div></div>
        <div class="rh-g2"><div class="rh-bag-h"><b>가방 <small>${s.items.length} / ${MetaCore.INV_MAX}</small></b><button class="btn sm ghost" data-act="rhMergeAll" ${canMerge ? '' : 'disabled'}>자동 합성${canMerge ? ` <i class="rh-badge">${canMerge}</i>` : ''}</button></div>
        <div class="rh-bag">${bag.length ? bag.map(it => this.card(it)).join('') : '<p class="muted small rh-empty">끼지 않은 장비가 여기에 모여요. 스테이지를 깨거나 상점에서 상자를 열어 보세요.</p>'}</div>
        <p class="rh-help">같은 칸 · 같은 등급 장비 <b>3개</b>를 합성하면 한 등급 위로! 장비를 눌러 <b>재료를 직접</b> 골라요 · ${RpgArt.img('cur', 'lock', 13)} 잠근 장비는 재료 · 자동 합성 · 판매에 안 써요.<br>전설 3개 → <b style="color:${R()[5].c}">레전더리</b> · 레전더리 3개 → <b class="rh-dia">신화</b> · 강화는 ${Math.round(MetaCore.GREAT * 100)}% 확률로 <b>대성공(+2레벨)</b>.</p>
      </div></div>`;
    }
    bag() {
      const s = this.s, cat = MetaCore.ITEMS[this.g], eq = new Set(Object.values(s.eq)), so = MetaCore.SLOTS;
      return s.items.filter(x => !eq.has(x.u)).sort((a, b) => b.r - a.r || so.indexOf(cat[a.id].slot) - so.indexOf(cat[b.id].slot) || b.lv - a.lv || a.u - b.u);
    }
    card(it) {
      const m = this.mates(it).length >= 2;
      return `<button class="rh-it r${it.r}" data-act="rhItem" data-u="${it.u}">${RpgArt.img('item', it.id, 40)}<b>${it.lv}</b>${it.lk ? `<i class="rh-lk">${RpgArt.img('cur', 'lock', 12)}</i>` : m ? '<i class="rh-dot" title="합성할 수 있어요"></i>' : ''}</button>`;
    }
    /** 이 장비와 합성할 수 있는 재료 (끼지 않은 · 잠그지 않은 · 같은 칸 · 같은 등급) */
    mates(it) {
      const s = this.s, cat = MetaCore.ITEMS[this.g], sl = cat[it.id].slot;
      if (it.r >= R().length - 1) return [];
      return s.items.filter(x => x !== it && x.r === it.r && cat[x.id].slot === sl && s.eq[sl] !== x.u && !x.lk).sort((a, b) => a.lv - b.lv || a.u - b.u);
    }
    mergeable() {
      const s = this.s, cat = MetaCore.ITEMS[this.g]; let n = 0;
      for (let r = 0; r < R().length - 1; r++) for (const sl of MetaCore.SLOTS) n += Math.floor(s.items.filter(x => x.r === r && !x.lk && cat[x.id].slot === sl).length / 3);
      return n;
    }
    /** 합성 재료 고르기 (v16.1): 재료 2개를 직접 골라요 — 끼고 있는 · 🔒 잠근 장비는 못 골라요 */
    mergePick(u) {
      const s = this.s, it = s.items.find(x => x.u === u); if (!it || it.r >= R().length - 1) return;
      const cat = MetaCore.ITEMS[this.g], d = cat[it.id], sl = d.slot, rr0 = R()[it.r], nr = R()[it.r + 1];
      const all = s.items.filter(x => x !== it && x.r === it.r && cat[x.id].slot === sl).sort((a, b) => a.lv - b.lv || a.u - b.u);
      const ok = x => s.eq[sl] !== x.u && !x.lk;
      if (!this.msel || this.msel.u !== u) this.msel = { u, sel: all.filter(ok).slice(0, 2).map(x => x.u) };
      const sel = this.msel.sel = this.msel.sel.filter(v => all.some(x => x.u === v && ok(x)));
      const back = sel.reduce((a, v) => a + MetaCore.spentTo(s.items.find(x => x.u === v).lv), 0);
      const lock = RpgArt.img('cur', 'lock', 12);
      const cells = all.map(x => {
        const on = sel.includes(x.u), why = x.lk ? 'lk' : s.eq[sl] === x.u ? 'eq' : '';
        return `<button class="rh-mp r${x.r} ${on ? 'on' : ''} ${why ? 'dis' : ''}" data-act="rhMSel" data-u="${x.u}" ${why ? `data-why="${why}"` : ''}><span class="rh-it r${x.r}">${RpgArt.img('item', x.id, 38)}<b>${x.lv}</b>${x.lk ? `<i class="rh-lk">${lock}</i>` : ''}${on ? `<i class="rh-ck">${sel.indexOf(x.u) + 1}</i>` : ''}</span><small>${why === 'eq' ? '장착 중' : esc(cat[x.id].n)}</small></button>`;
      }).join('');
      this.showPop(`<div class="rh-sheet rh-mpk r${it.r}">
        <div class="rh-sh-top"><div class="rh-sh-ic r${it.r}">${RpgArt.img('item', it.id, 56)}</div>
          <div><small><span style="color:${rr0.c}">${rr0.n}</span> → <span class="${it.r + 1 === 6 ? 'rh-dia' : ''}" style="color:${nr.c}">${nr.n}</span></small><b>${esc(d.n)} 합성</b><span>이 장비가 Lv ${it.lv} 그대로 한 등급 위로 · 재료 2개를 골라요</span></div>
          <button class="rh-x" data-act="rhMBack" data-u="${u}" aria-label="닫기">✕</button></div>
        ${all.length ? `<div class="rh-mps">${cells}</div>` : '<p class="rh-help">같은 칸 · 같은 등급 장비가 더 없어요.</p>'}
        <p class="rh-help">고른 재료 <b>2개</b>는 사라져요${back ? ` · 강화에 쓴 골드 <b>${fmt(back)}</b>은 돌려받아요` : ''}</p>
        <div class="rh-sh-btns"><button class="btn sm ghost" data-act="rhMBack" data-u="${u}">돌아가기</button><button class="btn sm warn" data-act="rhMDo" ${sel.length === 2 ? '' : 'disabled'}>합성하기 <small>(${sel.length}/2)</small></button></div></div>`);
    }
    /** 자동 합성 묻기: 어디까지 만들지 고르고 · 몇 번 합성하는지 미리 보여 줘요 */
    mergeAllAsk() {
      const sim = max => { const c = JSON.parse(JSON.stringify(this.s)), r = MetaCore.act(this.g, c, 'mergeAll', { max }, () => 0, 0); return r.ok ? r.out.n : 0; };
      const nSafe = sim(4), nAll = sim(R().length - 1);
      if (!nAll) { toast(Meta.WHY.nomerge); return; }
      this.showPop(`<div class="rh-sheet rh-mall"><div class="rh-sh-top"><div class="rh-sh-ic r4">${RpgArt.img('cur', 'power', 50)}</div>
          <div><small>자동 합성</small><b>어디까지 합성할까요?</b><span>${RpgArt.img('cur', 'lock', 13)} 잠근 장비 · 끼고 있는 장비는 재료로 안 써요</span></div><button class="rh-x" data-act="rhClose" aria-label="닫기">✕</button></div>
        <div class="rh-mall-b"><button class="btn good" data-act="rhMAll" data-max="4" ${nSafe ? '' : 'disabled'}><b>전설까지만</b><small>${nSafe}번 합성</small></button>
          <button class="btn warn" data-act="rhMAll" data-max="${R().length - 1}" ${nAll > nSafe ? '' : 'disabled'}><b>레전더리 · 신화까지</b><small>${nAll}번 합성</small></button></div>
        <p class="rh-help">같은 칸 · 같은 등급에서 레벨이 높은 장비(끼고 있으면 그 장비)를 남기고, 낮은 것을 재료로 써요. 아끼는 장비는 먼저 ${RpgArt.img('cur', 'lock', 13)} 잠가 두세요.</p></div>`);
    }
    /** 장비 보기 창 */
    sheet(u, flash) {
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
      this.msel = null;
      this.showPop(`<div class="rh-sheet r${it.r}"><div class="rh-sh-a">
        <div class="rh-sh-top"><div class="rh-sh-ic r${it.r}">${RpgArt.img('item', it.id, 64)}</div>
          <div><small class="${it.r === 6 ? 'rh-dia' : ''}" style="color:${rr.c}">${rr.n} · ${MetaCore.SLOT_N[d.slot]}</small><b>${esc(d.n)}</b><span class="${flash ? 'rh-lvup ' + flash : ''}">Lv ${it.lv} / ${rr.max}</span></div>
          <div class="rh-sh-r"><button class="rh-x" data-act="rhClose" aria-label="닫기">✕</button><button class="rh-lock ${it.lk ? 'on' : ''}" data-act="rhLock" data-u="${it.u}" aria-label="${it.lk ? '잠금 풀기' : '잠그기'}" title="${it.lk ? '잠금 풀기' : '잠그기 (재료 · 판매에 안 써요)'}">${RpgArt.img('cur', 'lock', 16)}<span>${it.lk ? '잠김' : '잠금'}</span></button></div></div>
        ${d.d ? `<p class="rh-sh-d">${esc(d.d)}</p>` : ''}</div><div class="rh-sh-b">
        <ul class="rh-sh-st">${lines.join('')}</ul>
        <div class="rh-sh-btns">
          ${on ? (d.slot === 'weapon' ? '<button class="btn sm ghost" disabled>장착 중</button>' : `<button class="btn sm ghost" data-act="rhUnequip" data-slot="${d.slot}">빼기</button>`) : `<button class="btn sm info" data-act="rhEquip" data-u="${it.u}">장착</button>`}
          <button class="btn sm good" data-act="rhUp" data-u="${it.u}" ${max || s.gold < cost ? 'disabled' : ''}>${max ? '최고 레벨' : `강화 ${RpgArt.img('cur', 'gold', 16)}${fmt(cost)}`}</button>
          ${max ? '' : `<button class="btn sm ghost" data-act="rhUpMax" data-u="${it.u}" ${s.gold < cost ? 'disabled' : ''}>최대로</button>`}
        </div>
        <div class="rh-sh-btns">
          ${it.r < R().length - 1 ? `<button class="btn sm warn" data-act="rhMerge" data-u="${it.u}" ${mates.length < 2 ? 'disabled' : ''}>합성 → ${R()[it.r + 1].n} <small>재료 고르기 (${Math.min(2, mates.length)}/2)</small></button>` : ''}
          ${on ? '' : `<button class="btn sm ghost" data-act="rhSell" data-u="${it.u}" ${it.lk ? 'disabled' : ''}>${it.lk ? '잠긴 장비' : `판매 +${fmt(MetaCore.SELL[it.r] + Math.floor(MetaCore.spentTo(it.lv) * 0.6))}`}</button>`}
        </div></div>
      </div>`);
    }
    weaponPerk(it) {
      if (this.g === 'surv') {
        const lv = MetaCore.MAIN_LV[it.r], k = MetaCore.MAIN_K[it.r];
        return it.r ? `주무기 피해 +${Math.round((k - 1) * 100)}%${lv > 1 ? ` · 판을 시작할 때 Lv ${lv}` : ''}` : '고급 등급부터 주무기가 더 세져요 (희귀부터 시작 레벨도 ↑)';
      }
      const n = MetaCore.ARCH_AB[it.r]; return n ? `판을 시작할 때 어빌리티 ${n}개` : '희귀 등급부터 어빌리티를 하나 들고 시작해요';
    }
    /* ── 🎁 상점 ── */
    tShop() {
      const s = this.s, M = MetaCore, C = M.CHEST;
      const odds = o => o.map((v, i) => (v ? `<span class="${i === 6 ? 'rh-dia' : ''}" style="color:${R()[i].c}">${R()[i].n} ${v}%</span>` : '')).filter(Boolean).join(' · ');
      const card = (k, ic) => {
        const c = C[k], cur = c.cur, c10 = M.chestCost(k, 10), btn = cur === 'gem' ? 'info' : 'good';
        let pity = '';
        if (c.pity != null) {                                   // 같은 상자 50개마다 확정 뽑기권
          const p = (s.pity || {})[k] || 0, t = (s.tix || {})[k] || 0, rn = R()[c.pity];
          pity = `<div class="rh-pity r${c.pity}"><span>${rn.n} 확정까지</span><i class="rh-bar"><i style="width:${(p / M.PITY_N) * 100}%"></i></i><b>${p}<small>/${M.PITY_N}</small></b></div>
            ${t ? `<button class="btn sm rh-tix r${c.pity}" data-act="rhTix" data-k="${k}">🎟 ${rn.n} 확정 뽑기 <i class="rh-badge">${t}</i></button>` : ''}`;
        }
        const btns = k === 'free' ? `<button class="btn sm good" data-act="rhChest" data-k="free" data-n="1" data-rh-free>열기</button>`
          : `<button class="btn sm ${btn}" data-act="rhChest" data-k="${k}" data-n="1" ${s[cur] >= c.cost ? '' : 'disabled'}>${RpgArt.img('cur', cur, 16)}${fmt(c.cost)}</button>
             <button class="btn sm ${btn} rh-ten" data-act="rhChest" data-k="${k}" data-n="10" ${s[cur] >= c10 ? '' : 'disabled'}><span>10개</span>${RpgArt.img('cur', cur, 15)}${fmt(c10)}<em>−10%</em></button>`;
        return `<div class="rh-chest-c rh-cc-${k}">${RpgArt.img('cur', ic, 64)}<div><b>${c.n}</b><small>${odds(c.odds)}</small>${pity}</div><div class="rh-cbtn">${btns}</div></div>`;
      };
      return `<div class="rh-shop">${card('free', 'chestF')}${card('gold', 'chest')}${card('gem', 'chestG')}${card('dia', 'chestD')}
        <p class="rh-help">10개 한 번에 사면 <b>10% 할인</b> · 보석 상자 ${M.PITY_N}개마다 <b style="color:${R()[4].c}">전설</b> 확정 · 다이아 상자 ${M.PITY_N}개마다 <b style="color:${R()[5].c}">레전더리</b> 확정 뽑기권 🎟<br>
        ${RpgArt.img('cur', 'gem', 16)} 보석은 스테이지를 처음 깨면 많이 받아요${this.dex ? ' (난이도마다 따로 · 도감에 새로 등록해도)' : ' (다시 깨도 조금씩)'}. 판 도중 쓰러졌을 때 한 번 되살아나는 데도 써요.</p></div>`;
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
      const ic = { atk: ['cur', 'atk'], hp: ['cur', 'hp'], heal: ['cur', 'heal'], gold: ['cur', 'gold'], xp: ['cur', 'xp'], reroll: ['extra', 'sv_reroll'], skip: ['extra', 'sv_skip'], banish: ['extra', 'sv_banish'], magnet: ['extra', 'sv_magnet'], luck: ['extra', 'sv_luck'] };
      const now = (t, lv) => (t.cnt ? `지금 판마다 ${(t.k === 'banish' ? 0 : 1) + lv}번` : `지금 +${Math.round(lv * t.per * 100)}%`);
      return `<div class="rh-tal">${MetaCore.talOf(this.g).map(t => {
        const lv = s.tal[t.k] || 0, max = lv >= t.max, c = max ? 0 : MetaCore.talCost(t.k, lv), [kind, id] = ic[t.k] || ['cur', 'starOn'];
        return `<div class="rh-tal-c">${RpgArt.img(kind, id, 40)}<div><b>${t.n} <small>Lv ${lv} / ${t.max}</small></b><small>${t.d} · ${now(t, lv)}</small><i class="rh-bar"><i style="width:${(lv / t.max) * 100}%"></i></i></div>
          <button class="btn sm good" data-act="rhTal" data-k="${t.k}" ${max || s.gold < c ? 'disabled' : ''}>${max ? '최고' : `${RpgArt.img('cur', 'gold', 16)}${fmt(c)}`}</button></div>`;
      }).join('')}<p class="rh-help">재능은 장비와 상관없이 늘 붙어 있어요. 골드는 판에서 줍거나 스테이지를 깨면 받아요.</p></div>`;
    }
    /* ── 📖 도감 · 조합표 (생존 특공대) ── */
    tDex() {
      const s = this.s, C = SurvCore, M = MetaCore, have = new Set(s.dex || []), n = have.size, N = M.DEX_KEYS.length;
      const bonus = Math.round(M.dexBonus(s) * 100), nextAt = Math.min(60, (Math.floor(n / 10) + 1) * 10);
      const head = `<div class="rh-dex-h"><div><b>도감 <span>${n}</span> / ${N}</b><small>10칸마다 공격력 · 체력 +2% (지금 +${bonus}%${bonus < 12 ? ` · ${nextAt}칸이면 +${Math.min(12, bonus + 2)}%` : ' · 최대'})</small><i class="rh-bar"><i style="width:${(n / N) * 100}%"></i></i></div>
        <div class="rh-seg"><button class="${this.dexView === 'list' ? 'on' : ''}" data-act="rhDexView" data-v="list">도감</button><button class="${this.dexView === 'combo' ? 'on' : ''}" data-act="rhDexView" data-v="combo">조합표</button></div></div>`;
      return `<div class="rh-dex">${head}${this.dexView === 'combo' ? this.dexCombo(have) : this.dexList(have)}</div>`;
    }
    dexCell(key, have) {
      const [t, id] = key.split(':'), got = have.has(key), C = SurvCore;
      const name = got ? (t === 'e' ? C.W[id].evo : t === 'h' ? C.HID[+id].n : C.nameOf(id)) : '???';
      const lockSt = t === 'w' ? MetaCore.UNLOCK_W[id] : t === 'p' ? MetaCore.UNLOCK_P[id] : 0, locked = !got && lockSt && this.s.clear < lockSt;
      return `<button class="rh-dx ${got ? 'got' : ''} ${t}" data-act="rhDex" data-k="${key}">${RpgArt.img('extra', got ? SurvArt.iconOf(key) : 'sv_q', 40)}<b>${esc(name)}</b>${locked ? `<small>${RpgArt.img('cur', 'lock', 11)}S${lockSt}</small>` : ''}</button>`;
    }
    dexList(have) {
      const M = MetaCore, sec = (title, keys, note) => { const g = keys.filter(k => have.has(k)).length; return `<section><h4>${title} <small>${g} / ${keys.length}</small>${note ? `<em>${note}</em>` : ''}</h4><div class="rh-dxg">${keys.map(k => this.dexCell(k, have)).join('')}</div></section>`; };
      return sec('무기', M.SV_W.map(i => 'w:' + i), '발견 +3 보석') + sec('보조 장비', M.SV_P.map(i => 'p:' + i), '+2') + sec('진화', M.SV_E.map(i => 'e:' + i), '+10') + sec('합체', M.SV_F.map(i => 'f:' + i), '+20') + sec('히든', M.SV_H.map(i => 'h:' + i), '+50');
    }
    dexCombo(have) {
      const C = SurvCore, I = (key, got) => `<span class="rh-cb-i ${got ? 'got' : ''}">${RpgArt.img('extra', got ? SurvArt.iconOf(key) : 'sv_q', 34)}</span>`;
      const evo = MetaCore.SV_E.map(id => {
        const w = C.W[id], ek = 'e:' + id, gw = have.has('w:' + id), gp = have.has('p:' + w.pair), ge = have.has(ek);
        return `<button class="rh-cb" data-act="rhDex" data-k="${ek}">${I('w:' + id, gw)}<em>+</em>${I('p:' + w.pair, gp)}<em class="to">→</em>${I(ek, ge)}<b>${ge ? esc(w.evo) : '???'}</b></button>`;
      }).join('');
      const fuse = C.FUSE.map(f => {
        const fk = 'f:' + f.id, ga = have.has('w:' + f.a), gb = have.has('w:' + f.b), gf = have.has(fk);
        return `<button class="rh-cb f" data-act="rhDex" data-k="${fk}">${I('w:' + f.a, ga)}<em>+</em>${I('w:' + f.b, gb)}<em class="to">→</em>${I(fk, gf)}<b>${gf ? esc(f.n) : '???'}</b></button>`;
      }).join('');
      return `<section><h4>진화 <small>무기 Lv5 + 짝 보조 장비</small></h4><div class="rh-cbs">${evo}</div></section>
        <section><h4>합체 <small>두 무기 모두 Lv5 · 칸이 하나 비어요</small></h4><div class="rh-cbs">${fuse}</div><p class="rh-help">진화한 무기로 합체하면 ★ 하나마다 피해 +12% · 흰 새 · 검은 새는 진화 대신 합체만 돼요</p></section>`;
    }
    /** 도감 칸 자세히 */
    dexSheet(key) {
      const C = SurvCore, M = MetaCore, have = new Set(this.s.dex || []), got = have.has(key), [t, id] = key.split(':'), I = (k, g2 = have.has(k)) => RpgArt.img('extra', g2 ? SurvArt.iconOf(k) : 'sv_q', 26);
      const nm = k => { const [a, b] = k.split(':'); return have.has(k) ? (a === 'e' ? C.W[b].evo : a === 'h' ? C.HID[+b].n : C.nameOf(b)) : '???'; };
      let title = nm(key), kind = '', desc = '', rows = [];
      if (t === 'w') {
        const w = C.W[id]; kind = w.main ? '주무기 (장착한 무기로 시작)' : '스킬 무기'; desc = got ? w.info : '아직 못 만나 본 무기예요.';
        if (got) rows.push(...w.d.map((x, i) => `<li><b>Lv ${i + 1}</b>${esc(x)}</li>`));
        if (w.pair) rows.push(`<li class="cb">${I('w:' + id)}<em>Lv5 +</em>${I('p:' + w.pair)}<em>→</em>${I('e:' + id)}<span>${esc(nm('e:' + id))}</span></li>`);
        const f = C.fuseOf(id); if (f) { const o = f.a === id ? f.b : f.a; rows.push(`<li class="cb">${I('w:' + id)}<em>+</em>${I('w:' + o)}<em>→</em>${I('f:' + f.id)}<span>${esc(nm('f:' + f.id))}</span></li>`); }
        const u = M.UNLOCK_W[id]; if (u && this.s.clear < u) rows.push(`<li class="lk">${RpgArt.img('cur', 'lock', 14)} 스테이지 ${u}을 깨면 판에 나오기 시작해요</li>`);
      } else if (t === 'p') {
        const p = C.P[id]; kind = '보조 장비'; desc = got ? `${p.d} (최대 Lv ${C.pMax(id)})` : '아직 못 만나 본 보조 장비예요.';
        for (const wid of C.PAIR_OF[id] || []) rows.push(`<li class="cb">${I('w:' + wid)}<em>Lv5 +</em>${I('p:' + id)}<em>→</em>${I('e:' + wid)}<span>${esc(nm('e:' + wid))}</span></li>`);
        const u = M.UNLOCK_P[id]; if (u && this.s.clear < u) rows.push(`<li class="lk">${RpgArt.img('cur', 'lock', 14)} 스테이지 ${u}을 깨면 판에 나오기 시작해요</li>`);
      } else if (t === 'e') {
        const w = C.W[id]; kind = '진화 무기'; desc = got ? w.ed : '무기를 Lv5 까지 키우고 짝 보조 장비를 가지고 있으면 레벨업 카드에 나와요.';
        rows.push(`<li class="cb">${I('w:' + id)}<em>Lv5 +</em>${I('p:' + w.pair)}<em>→</em>${I(key)}<span>${esc(title)}</span></li>`);
      } else if (t === 'f') {
        const f = C.FUSE_BY[id]; kind = f.main ? '합체 주무기' : '합체 무기'; desc = got ? f.d : '두 무기를 모두 Lv5 까지 키우면 레벨업 카드에 합체가 나와요.';
        rows.push(`<li class="cb">${I('w:' + f.a)}<em>+</em>${I('w:' + f.b)}<em>→</em>${I(key)}<span>${esc(title)}</span></li>`);
      } else {
        const H = C.HID[+id]; kind = '히든 무기 (7번째 칸)'; desc = got ? `${H.d[0]} · 맵 오른쪽 아래 구석의 제단에서 얻어요 (판마다 다시)` : H.info;
        if (got) rows.push(...H.d.map((x, i) => `<li><b>Lv ${i + 1}</b>${esc(x)}</li>`));
      }
      this.showPop(`<div class="rh-sheet rh-dxs ${got ? 'got' : ''}"><div class="rh-sh-top"><div class="rh-sh-ic dx">${RpgArt.img('extra', got ? SurvArt.iconOf(key) : 'sv_q', 64)}</div>
        <div><small>${esc(kind)}</small><b>${esc(title)}</b><span>${got ? '발견!' : '아직 몰라요'}</span></div><button class="rh-x" data-act="rhClose" aria-label="닫기">✕</button></div>
        <p class="rh-sh-d">${esc(desc)}</p>${rows.length ? `<ul class="rh-dx-l">${rows.join('')}</ul>` : ''}</div>`);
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
        if (typeof RpgAudio !== 'undefined') (op === 'up' && r.out && r.out.great ? RpgAudio.great() : RpgAudio.ui(op));
        return r;
      } finally { this.busy = false; }
    }
    async chest(k, n = 1) {
      const r = await this.act('chest', { k, n });
      if (!r) { this.render(); return; }
      this.reveal(r.out.items || [r.out.item], CHEST_IC[k] || 'chest', r.out.tix ? k : '', false);
      this.render();
    }
    /** 확정 뽑기권 쓰기 (보석 상자 → 전설 · 다이아 상자 → 레전더리) */
    async useTix(k) {
      const r = await this.act('tix', { k });
      if (!r) { this.render(); return; }
      this.reveal(r.out.items, CHEST_IC[k] || 'chest', '', true);
      this.render();
    }
    /** 상자 여는 창: 하나면 크게 · 여러 개면 한 장씩 뒤집혀요 · 가장 좋은 등급이 반짝 */
    reveal(items, ic, tixK, sure) {
      const cat = MetaCore.ITEMS[this.g], best = items.reduce((m, it) => Math.max(m, it.r), 0), A = typeof RpgAudio !== 'undefined' ? RpgAudio : null;
      const tix = tixK ? `<p class="rh-rv-tix">🎟 <b style="color:${R()[MetaCore.CHEST[tixK].pity].c}">${R()[MetaCore.CHEST[tixK].pity].n}</b> 확정 뽑기권을 받았어요! (상점에서 써요)</p>` : '';
      let body;
      if (items.length === 1) {
        const it = items[0], d = cat[it.id], rr = R()[it.r];
        body = `<div class="rh-rv-item hidden"><div class="rh-sh-ic r${it.r} big">${RpgArt.img('item', it.id, 84)}</div>${sure ? '<i class="rh-sure">확정!</i>' : ''}<small class="${it.r === 6 ? 'rh-dia' : ''}" style="color:${rr.c}">${rr.n} · ${MetaCore.SLOT_N[d.slot]}</small><b>${esc(d.n)}</b>${tix}
          <div class="rh-sh-btns"><button class="btn sm info" data-act="rhEquip" data-u="${it.u}">바로 장착</button><button class="btn sm good" data-act="rhClose">확인</button></div></div>`;
      } else {
        const cnt = {}; for (const it of items) cnt[it.r] = (cnt[it.r] || 0) + 1;
        const sum = Object.keys(cnt).sort((a, b) => b - a).map(r => `<span class="${+r === 6 ? 'rh-dia' : ''}" style="color:${R()[r].c}">${R()[r].n} ${cnt[r]}</span>`).join(' · ');
        body = `<div class="rh-rv-item rh-rv-multi hidden"><div class="rh-rv-grid">${items.map((it, i) => `<button class="rh-rv-c r${it.r} ${it.r === best && best >= 3 ? 'best' : ''}" style="animation-delay:${i * 0.11}s" data-act="rhItem" data-u="${it.u}"><span class="rh-it r${it.r}">${RpgArt.img('item', it.id, 40)}</span><small class="${it.r === 6 ? 'rh-dia' : ''}" style="color:${R()[it.r].c}">${R()[it.r].n}</small></button>`).join('')}</div>
          <p class="rh-rv-sum">${sum}</p>${tix}<div class="rh-sh-btns"><button class="btn sm good" data-act="rhClose">확인</button></div></div>`;
      }
      this.showPop(`<div class="rh-reveal r${best} ${items.length > 1 ? 'multi' : ''} ${best === 6 ? 'myth' : best === 5 ? 'leg' : ''}"><div class="rh-rv-chest">${RpgArt.img('cur', ic, 110)}</div>${body}</div>`);
      if (A) A.chest(best);
      setTimeout(() => {
        const box = this.pop.querySelector('.rh-reveal'); if (!box) return;
        box.classList.add('open'); box.querySelector('.rh-rv-item').classList.remove('hidden');
        if (A && best >= 5) setTimeout(() => A.jackpot(), items.length > 1 ? 1100 : 150);
      }, 750);
    }
  }

  const CHEST_IC = { free: 'chestF', gold: 'chest', gem: 'chestG', dia: 'chestD' };
  /* ── 버튼 (data-act) ── */
  const C = () => cur;
  Object.assign(ACT, {
    rhRetry: () => C() && C().open(),
    rhTab: el => { const h = C(); if (!h) return; h.tab = el.dataset.tab; h.hidePop(); h.render(); },
    rhStage: el => { const h = C(); if (!h) return; h.stage = clamp(h.stage + (+el.dataset.d || 0), 1, Math.min(h.nst, h.s.clear + 2)); h.fixDiff(); h.render(); },
    rhDot: el => { const h = C(); if (!h) return; const s = +el.dataset.s; if (s > h.s.clear + 2) return; h.stage = clamp(s, 1, Math.min(h.nst, h.s.clear + 2)); h.fixDiff(); h.render(); },
    rhChap: el => { const h = C(); if (!h) return; const c = +el.dataset.c; if (h.s.clear < (c - 1) * 10) return; h.stage = clamp(Math.min(c * 10, h.s.clear + 1), (c - 1) * 10 + 1, c * 10); h.fixDiff(); h.render(); },
    rhDiff: el => {
      const h = C(); if (!h) return; const d = +el.dataset.d;
      if (!h.canDiff(d)) { toast(`지옥은 이 스테이지를 「상」으로 깨면 열려요`); return; }
      h.d = d; ls.set('rh_diff_' + h.g, String(d)); if (typeof RpgAudio !== 'undefined') RpgAudio.ui('pick'); h.render();
    },
    rhGo: () => { const h = C(); if (h && h.stage <= h.s.clear + 1) h.onStart(h.stage, h.diff ? h.d : undefined); },
    rhItem: el => { const h = C(); if (h) h.sheet(+el.dataset.u); },
    rhSlot: el => { const h = C(); if (!h) return; const sl = el.dataset.slot, cat = MetaCore.ITEMS[h.g]; const has = h.s.items.some(x => cat[x.id].slot === sl); toast(has ? `가방에서 ${MetaCore.SLOT_N[sl]}을(를) 눌러 장착해요.` : `아직 ${MetaCore.SLOT_N[sl]}이(가) 없어요. 상자를 열어 보세요!`); },
    rhClose: () => { const h = C(); if (h) h.hidePop(); },
    rhEquip: async el => { const h = C(); if (!h) return; if (await h.act('equip', { u: +el.dataset.u })) { h.hidePop(); h.tab = 'gear'; h.render(); } },
    rhUnequip: async el => { const h = C(); if (!h) return; if (await h.act('unequip', { slot: el.dataset.slot })) { h.hidePop(); h.render(); } },
    rhUp: async el => {
      const h = C(); if (!h) return; const u = +el.dataset.u, r = await h.act('up', { u, n: 1 });
      if (r) { if (r.out.great) toast('대성공! 한 번에 +2레벨'); h.render(); h.sheet(u, r.out.great ? 'great' : 'up'); }
    },
    rhUpMax: async el => {
      const h = C(); if (!h) return; const u = +el.dataset.u; const r = await h.act('up', { u, n: 60 });
      if (r) { toast(`${r.out.n}레벨 올렸어요!${r.out.great ? ` (대성공 ${r.out.great}번 ✨)` : ''}`); h.render(); h.sheet(u, r.out.great ? 'great' : 'up'); }
    },
    rhMerge: el => {                                       // 합성 → 재료 고르기 창 (바로 합성하지 않아요)
      const h = C(); if (!h) return; const u = +el.dataset.u, it = h.s.items.find(x => x.u === u); if (!it) return;
      if (h.mates(it).length < 2) { toast(Meta.WHY.merge); return; }
      h.msel = null; h.mergePick(u);
    },
    rhMSel: el => {
      const h = C(); if (!h || !h.msel) return; const v = +el.dataset.u, why = el.dataset.why;
      if (why) { toast(why === 'lk' ? '잠근 장비예요. 장비 창에서 잠금을 풀면 재료로 쓸 수 있어요.' : '끼고 있는 장비는 재료로 못 써요.'); return; }
      const sel = h.msel.sel, i = sel.indexOf(v);
      if (i >= 0) sel.splice(i, 1); else { sel.push(v); if (sel.length > 2) sel.shift(); }
      if (typeof RpgAudio !== 'undefined') RpgAudio.ui('pick');
      h.mergePick(h.msel.u);
    },
    rhMDo: async () => {
      const h = C(); if (!h || !h.msel || h.msel.sel.length !== 2) return; const { u, sel } = h.msel;
      const r = await h.act('merge', { us: [u, ...sel] });
      if (r) { h.msel = null; const nu = h.s.items.find(x => x.u === u); toast(`${R()[nu.r].n} 등급이 됐어요!`); if (nu.r >= 5 && typeof RpgAudio !== 'undefined') RpgAudio.jackpot(); h.render(); h.sheet(u, 'up'); }
    },
    rhMBack: el => { const h = C(); if (!h) return; h.msel = null; h.sheet(+el.dataset.u); },
    rhMergeAll: () => { const h = C(); if (h) h.mergeAllAsk(); },
    rhMAll: async el => { const h = C(); if (!h) return; const r = await h.act('mergeAll', { max: +el.dataset.max }); if (r) { toast(`${r.out.n}번 합성했어요!`); h.hidePop(); h.render(); } },
    rhLock: async el => { const h = C(); if (!h) return; const u = +el.dataset.u, r = await h.act('lock', { u }); if (r) { toast(r.out.lk ? '잠갔어요. 재료 · 자동 합성 · 판매에 안 써요.' : '잠금을 풀었어요.'); h.render(); h.sheet(u); } },
    rhSell: async el => { const h = C(); if (!h) return; if (await h.act('sell', { u: +el.dataset.u }, '판매했어요.')) { h.hidePop(); h.render(); } },
    rhChest: el => { const h = C(); if (h) h.chest(el.dataset.k, +el.dataset.n === 10 ? 10 : 1); },
    rhTix: el => { const h = C(); if (h) h.useTix(el.dataset.k); },
    rhTal: async el => { const h = C(); if (!h) return; if (await h.act('tal', { k: el.dataset.k })) h.render(); },
    rhDexView: el => { const h = C(); if (!h) return; h.dexView = el.dataset.v; h.render(); },
    rhDex: el => { const h = C(); if (h) h.dexSheet(el.dataset.k); },
  });
  return { create: o => new Home(o), get cur() { return cur; }, fmt };
})();
