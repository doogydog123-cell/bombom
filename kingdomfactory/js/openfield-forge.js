/* Kingdom Factory v0.11 — forge & expedition quality-of-life (OF-6.1 / 6.2)
 * 4) Expedition squads: 2nd squad at W100, 3rd at W500 (g.expX, saved with the account).
 * 5) Craft tab note: higher grades come from 진화 / drops.
 * 1) Empty-slot auto equip: the game kept the "auto equip" switch (autoLoot79) but its autoEquip()
 *    had been stubbed to `return 0`. This restores it, limited to EMPTY slots only (never swaps an
 *    equipped item behind the player's back). "전체 최고 장비 장착" in 관리 does the explicit swap.
 * 2) Class strip: the 8 classes stay visible at the top of the forge (no more opening the picker).
 *    "!" = that class has an empty slot that can be filled.
 * 3) Salvage by grade: 일반 / 고급 toggles, this class or all classes, with a preview before confirming.
 *    Equipped, upgraded (+1 or more) and 희귀+ items are never touched.
 * Nothing in game.js is edited; the forge markup is extended after the game renders it.
 */
(function () {
  'use strict';
  const K = () => window.kingdomFactory && window.kingdomFactory.KF;
  const G = () => window.kingdomFactory && window.kingdomFactory.game;
  const st = { grades: { 0: true, 1: false }, scope: 'role', msg: '', msgAt: 0 };
  try { const p = JSON.parse(localStorage.getItem('kf.forge.salvage') || 'null'); if (p) { st.grades = { 0: !!p.g0, 1: !!p.g1 }; st.scope = p.scope === 'all' ? 'all' : 'role'; } } catch (e) { }
  // own switch: the game forces its old autoLoot79 off every tick (automation was removed on purpose);
  // this one only fills EMPTY slots, default on, remembered on this device
  let autoFill = true; try { autoFill = localStorage.getItem('kf.forge.autofill') !== 'off'; } catch (e) { }
  const setAutoFill = v => { autoFill = !!v; try { localStorage.setItem('kf.forge.autofill', v ? 'on' : 'off'); } catch (e) { } };
  const keep = () => { try { localStorage.setItem('kf.forge.salvage', JSON.stringify({ g0: st.grades[0], g1: st.grades[1], scope: st.scope })); } catch (e) { } };
  const fmt = n => { try { return K().format80(n); } catch (e) { return String(Math.round(n)); } };
  const has = (g, id) => id != null && g.inventory.some(x => x.id === id);

  /* ---------- auto equip (empty slots) ---------- */
  function fillEmpty(g, role) {
    if (!g || !g.unlocked(role) || !g.equipped || !g.equipped[role]) return 0;
    let n = 0;
    for (let k = 0; k < 4; k++) {
      if (has(g, g.equipped[role][k])) continue;
      const best = g.inventory.filter(a => a.role === role && a.slot === k).sort((a, b) => g.gearScore(b) - g.gearScore(a) || a.id - b.id)[0];
      if (best) { g.equipped[role][k] = best.id; n++; }
    }
    if (n) g.syncGrowth();
    return n;
  }
  function bestSwaps(g) { // explicit "equip best everywhere": returns [{role,slot,from,to}]
    const out = [];
    for (let r = 0; r < 8; r++) {
      if (!g.unlocked(r)) continue;
      for (let k = 0; k < 4; k++) {
        const cur = g.inventory.find(x => x.id === g.equipped[r][k]);
        const best = g.inventory.filter(a => a.role === r && a.slot === k).sort((a, b) => g.gearScore(b) - g.gearScore(a) || a.id - b.id)[0];
        if (best && (!cur || g.gearScore(best) > g.gearScore(cur))) out.push({ role: r, slot: k, from: cur, to: best });
      }
    }
    return out;
  }
  function emptyFillable(g, r) {
    if (!g.unlocked(r)) return false;
    for (let k = 0; k < 4; k++) if (!has(g, g.equipped[r][k]) && g.inventory.some(a => a.role === r && a.slot === k)) return true;
    return false;
  }
  let patched = false;
  function patch() {
    const kf = K(), g = G(); if (!kf || !kf.Game || !g) return false;
    if (!patched) {
      patched = true;
      kf.Game.prototype.autoEquip = function (role) { return fillEmpty(this, role); };
      const ni = kf.Game.prototype.newItem;
      kf.Game.prototype.newItem = function (role, slot, grade, source) { const r = ni.apply(this, arguments); try { if (r && autoFill && this.progressWave >= 3 && fillEmpty(this, role)) { const it = this.inventory.find(x => x.id === this.equipped[role][slot]); if (it) this.logEvent(this.itemName(it) + ' · 빈 칸 자동 장착', 'item' + it.grade); } } catch (e) { } return r; };
    }
    return true;
  }
  function sweep() { // also catches items that arrive by other routes (보호함 회수, 원정, 이전 저장 데이터)
    const g = G(); if (!g || !autoFill || g.progressWave < 3 || !g.equipped) return;
    let n = 0; for (let r = 0; r < 8; r++) n += fillEmpty(g, r);
    if (n) { try { window.kingdomFactory.save(); } catch (e) { } }
  }

  /* ---------- salvage by grade ---------- */
  function salvageList(g, role) {
    const roles = st.scope === 'all' ? [0, 1, 2, 3, 4, 5, 6, 7] : [role];
    return g.inventory.filter(a => roles.includes(a.role) && st.grades[a.grade] && a.grade <= 1 && a.plus === 0 && g.equipped[a.role][a.slot] !== a.id
      // an empty slot keeps its best candidate (auto equip would want it)
      && !(!has(g, g.equipped[a.role][a.slot]) && g.inventory.filter(x => x.role === a.role && x.slot === a.slot).sort((x, y) => g.gearScore(y) - g.gearScore(x) || x.id - y.id)[0] === a));
  }
  function yieldOf(g, list) {
    const b = (g.treeMods && g.treeMods.salvageBonus) || 0; let ore = 0, stone = 0;
    for (const a of list) { ore += 2 + a.grade + Math.floor((2 + a.grade) * b); stone += a.grade; }
    return { ore, stone };
  }

  /* ---------- forge markup extension ---------- */
  const css = `
  #f123 .facility197-rolePick,#f123 .facility197-picker{display:none!important}
  #f123 .f123-top{grid-template-columns:auto 1fr}
  #ofgf-roles{grid-column:1/-1;display:grid;grid-template-columns:repeat(8,minmax(0,1fr));gap:3px}
  #ofgf-roles button{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:0;min-height:50px;min-width:0;padding:2px 1px;font-size:11px;line-height:1.1}
  #ofgf-roles button img,#ofgf-roles button svg{width:30px;height:30px;object-fit:contain;max-width:90%}
  #ofgf-roles button.sel{outline:2px solid #e6c873;background:#4e6b57}
  #ofgf-roles button:disabled{opacity:.4}
  #ofgf-roles i{position:absolute;top:1px;right:3px;font-style:normal;font-weight:800;color:#1b1206;background:#ffcf4a;border-radius:8px;min-width:14px;height:14px;line-height:14px;font-size:10px;text-align:center}
  #f123 .f123-manage > button[data-f123="extras"]{display:none!important}
  #ofgf-manage{display:grid;gap:6px;margin-top:6px}
  #ofgf-manage .row{display:grid;grid-template-columns:repeat(auto-fit,minmax(90px,1fr));gap:5px}
  #ofgf-manage button{min-height:40px}
  #ofgf-manage button.on{outline:2px solid #e6c873;background:#4e6b57}
  #ofgf-manage .big{min-height:48px;font-weight:700}
  #ofgf-manage small{display:block;font-size:11px;opacity:.85;font-weight:400}
  #ofgf-manage .cap{font-size:12px;opacity:.85;margin:2px 2px 0}
  #ofgf-manage .res{font-size:12px;background:#18261fcc;border-radius:6px;padding:5px 8px;white-space:pre-line;max-height:120px;overflow:auto}`;
  function addCss() { if (document.getElementById('ofgf-css')) return; const s = document.createElement('style'); s.id = 'ofgf-css'; s.textContent = css; document.head.append(s); }

  let stripEl = null, manEl = null, craftEl = null, expEl = null;
  function roleIcon(i) { try { return Facility197.role(i); } catch (e) { return ''; } }
  function forgeState() { try { return Forge123.state; } catch (e) { return null; } }
  function ensure() {
    const root = document.getElementById('f123'), g = G(); if (!root || !g) return;
    const s = forgeState(); if (!s) return;
    const kf = K();
    // class strip (uses the game's own data-f123="role" handler)
    const top = root.querySelector('.f123-top');
    if (top && g.progressWave >= 3) {
      let strip = stripEl || (stripEl = Object.assign(document.createElement('div'), { id: 'ofgf-roles' }));
      const sig = s.role + '|' + [0, 1, 2, 3, 4, 5, 6, 7].map(i => (g.unlocked(i) ? 1 : 0) + (emptyFillable(g, i) ? 2 : 0)).join('');
      if (strip.parentNode !== top) { const bal = top.querySelector('.f123-bal'); top.insertBefore(strip, bal || null); }
      if (strip.dataset.sig !== sig) {
        strip.dataset.sig = sig;
        strip.innerHTML = kf.F.map((f, i) => `<button type="button" data-f123="role" data-key="${i}" class="${s.role === i ? 'sel' : ''}" aria-pressed="${s.role === i}" ${g.unlocked(i) ? '' : 'disabled'} title="${f[1]}">${roleIcon(i)}<span>${f[1]}</span>${emptyFillable(g, i) ? '<i title="빈 장비 칸">!</i>' : ''}</button>`).join('');
      }
    }
    // craft tab: explain where higher grades come from
    if (s.mode === 'craft') {
      const hero = root.querySelector('.f123-hero');
      if (hero && hero.nextElementSibling !== craftEl) { const d = craftEl || (craftEl = document.createElement('div')); d.id = 'ofgf-craftnote'; d.className = 'f123-note'; d.textContent = '제작은 일반 등급만 · 고급 이상은 보유 장비를 +5까지 강화한 뒤 "진화"(보유 장비 탭)하거나 전투·보스 드롭으로 얻어요 (드롭 등급: 고급 W50 · 희귀 W200 · 영웅 W500, 보스는 더 빨리)'; hero.after(d); }
    }
    // manage tab
    const man = root.querySelector('.f123-manage');
    let box = manEl || (manEl = Object.assign(document.createElement('div'), { id: 'ofgf-manage' }));
    if (man) {
      if (box.parentNode !== man) { const note = man.querySelector('.f123-note'); man.insertBefore(box, note || null); }
      const swaps = bestSwaps(g), list = salvageList(g, s.role), y = yieldOf(g, list), msg = performance.now() < st.msgAt ? st.msg : '';
      const g0 = list.filter(a => a.grade === 0).length, g1 = list.filter(a => a.grade === 1).length;
      const sig = [swaps.length, list.length, y.ore, y.stone, st.grades[0], st.grades[1], st.scope, autoFill, s.role, msg].join('|');
      if (box.dataset.sig !== sig) {
        box.dataset.sig = sig;
        box.innerHTML = `
          <div class="row">
            <button type="button" class="big" data-ofgf="best" ${swaps.length ? '' : 'disabled'}>전체 최고 장비 장착<small>${swaps.length ? `8개 병과 · ${swaps.length}칸 교체` : '모두 최고 장비 착용 중'}</small></button>
            <button type="button" class="big ${autoFill ? 'on' : ''}" data-ofgf="auto">빈 칸 자동 장착<small>${autoFill ? '켬 · 빈 칸만 채움' : '끔'}</small></button>
          </div>
          <div class="cap">장비 분해 — 고를 등급 (장착·강화된 장비, 희귀 이상은 항상 보호)</div>
          <div class="row">
            <button type="button" data-ofgf="g0" class="${st.grades[0] ? 'on' : ''}" aria-pressed="${st.grades[0]}">일반<small>${st.grades[0] ? '분해 대상' : '제외'}</small></button>
            <button type="button" data-ofgf="g1" class="${st.grades[1] ? 'on' : ''}" aria-pressed="${st.grades[1]}">고급<small>${st.grades[1] ? '분해 대상' : '제외'}</small></button>
            <button type="button" data-ofgf="scope" class="on">${st.scope === 'all' ? '전체 병과' : kf.F[s.role][1] + '만'}<small>눌러서 범위 변경</small></button>
          </div>
          <button type="button" class="big" data-ofgf="salvage" ${list.length ? '' : 'disabled'}>${list.length ? `분해 ${list.length}개 (일반 ${g0} · 고급 ${g1})<small>회수: 철 ${fmt(y.ore)}${y.stone ? ' · 보석 ' + fmt(y.stone) : ''}</small>` : '분해할 장비 없음<small>등급·범위를 바꿔 보세요</small>'}</button>
          ${msg ? `<div class="res">${msg}</div>` : ''}`;
      }
    }
  }
  function refreshForge() { // let the game redraw (same-tab click = no state change) and then re-extend
    const t = document.querySelector('#f123 button[data-f123="tab"].sel'); if (t) t.click();
    setTimeout(ensure, 0);
  }
  function say(m) { st.msg = m; st.msgAt = performance.now() + 9000; }
  async function onAction(a) {
    const g = G(), kf = K(), s = forgeState(); if (!g || !s) return;
    if (typeof conflict61 !== 'undefined' && conflict61) return;
    if (a === 'g0' || a === 'g1') { const k = a === 'g0' ? 0 : 1; st.grades[k] = !st.grades[k]; keep(); }
    else if (a === 'scope') { st.scope = st.scope === 'all' ? 'role' : 'all'; keep(); }
    else if (a === 'auto') { setAutoFill(!autoFill); if (autoFill) { let n = 0; for (let r = 0; r < 8; r++) n += fillEmpty(g, r); say('빈 칸 자동 장착 켬' + (n ? ` · 지금 ${n}칸 채움` : '')); } else say('빈 칸 자동 장착 끔'); try { window.kingdomFactory.save(); } catch (e) { } }
    else if (a === 'best') {
      const sw = bestSwaps(g); if (!sw.length) return;
      const lines = [];
      for (const w of sw) {
        const f = g.f[w.role], before = kf.stats(w.role, f);
        g.equipped[w.role][w.slot] = w.to.id; g.syncGrowth();
        const after = kf.stats(w.role, g.f[w.role]), key = w.slot === 0 ? 'atk' : w.slot === 3 ? 'armor' : 'hp', nm = w.slot === 0 ? '공격' : w.slot === 3 ? '방어' : '체력';
        lines.push(`${kf.F[w.role][1]} ${kf.SLOTS[w.slot]} ${kf.RARITY[w.to.grade]} +${w.to.plus} · ${nm} ${fmt(before[key])}→${fmt(after[key])}`);
      }
      say(`${sw.length}칸 장착\n` + lines.join('\n'));
      try { window.kingdomFactory.save(); } catch (e) { }
      try { AssetAudio53.play('confirm', 0.1, true); } catch (e) { }
    }
    else if (a === 'salvage') {
      const list = salvageList(g, s.role); if (!list.length) return;
      const y = yieldOf(g, list), owner = g, cyc = g.rebirths;
      const q = `${st.scope === 'all' ? '전체 병과' : kf.F[s.role][1]}의 ${[st.grades[0] ? '일반' : '', st.grades[1] ? '고급' : ''].filter(Boolean).join('·')} 미강화 장비 ${list.length}개를 분해할까요? (철 ${fmt(y.ore)}${y.stone ? ' · 보석 ' + fmt(y.stone) : ''} 회수)`;
      let ok = true;
      try { ok = await Visual180.confirm(q, () => G() === owner && owner.rebirths === cyc); } catch (e) { ok = window.confirm(q); }
      if (!ok || G() !== owner) return;
      let n = 0; for (const it of salvageList(g, s.role)) if (g.salvage(it.id)) n++;
      say(`${n}개 분해 완료 · 철 ${fmt(y.ore)}${y.stone ? ' · 보석 ' + fmt(y.stone) : ''} 회수`);
      try { window.kingdomFactory.save(); } catch (e) { }
      try { AssetAudio53.play('confirm', 0.1, true); } catch (e) { }
    }
    refreshForge();
  }
  document.addEventListener('click', e => { const b = e.target.closest('#ofgf-manage button[data-ofgf]'); if (!b || b.disabled) return; e.preventDefault(); e.stopPropagation(); onAction(b.dataset.ofgf); }, true);

  /* ---------- gear icons: grade colour as the tile background ----------
   * The imported icon art had its own painted backgrounds (navy for some weapons, maroon for armour/helmet/
   * shield) that read like a rarity colour while the real grade was only a 1px border. These cut-outs sit on
   * a background tinted by grade: 일반 회색 · 고급 초록 · 희귀 파랑 · 영웅 보라 · 전설 금색. */
  const GRADE_COL = ['#a4b1b6', '#85b986', '#79b6ee', '#b29ae9', '#edc06c'];
  const GRADE_NAME = ['일반', '고급', '희귀', '영웅', '전설'];
  function patchIcons() {
    let A; try { A = AssetArt53; } catch (e) { return; }
    if (!A || A.__ofIcons) return; A.__ofIcons = true;
    const base = (window.KF_OFFX_BASE || 'assets/of/');
    A.gearIcon = function (role, slot, grade) {
      const k = slot === 0 ? ['sword', null, 'swordblood', null, 'axe', null, null, null][role] : slot === 1 ? (grade >= 3 ? 'armorgold' : 'armor') : slot === 2 ? 'helmet' : grade >= 3 ? 'shield2' : 'shield';
      if (!k || (role === 6 && slot === 0)) return '';
      const c = GRADE_COL[grade] || GRADE_COL[0];
      return `<img class="assetIcon gearIcon52 importedIcon53" src="${base}gear_${k}.png" alt="" aria-hidden="true" draggable="false" title="${GRADE_NAME[grade] || ''}" style="border:2px solid ${c};border-radius:6px;background:radial-gradient(circle at 50% 42%, ${c}cc 0%, ${c}55 45%, #1c262c 85%);">`;
    };
  }

  /* ---------- expedition squads: +1 squad at W100, +1 at W500 ----------
   * The game runs one expedition (g.expedition). Extra squads live in g.expX (saved with the account).
   * When an expedition starts and an extra squad is free, it is handed to that squad, so the game's own
   * "출발" buttons stay usable until every squad is out. */
  const EXP_GATES = [100, 500];
  const slotsFor = g => 1 + EXP_GATES.filter(w => (g.progressWave || 0) >= w).length;
  function expX(g) { if (!Array.isArray(g.expX)) g.expX = []; while (g.expX.length < 2) g.expX.push({ kind: -1, left: 0 }); return g.expX; }
  let expPatched = false;
  function patchExp() {
    const kf = K(); if (!kf || !kf.Game || expPatched) return; expPatched = true;
    const P = kf.Game.prototype, start = P.startExp, tick = P.tickGrowth;
    P.startExp = function (i, repeat) {
      const ok = start.apply(this, arguments); if (!ok) return ok;
      try {
        const xs = expX(this), n = slotsFor(this) - 1;
        for (let j = 0; j < n; j++) if (xs[j].kind === -1) { xs[j] = { kind: this.expedition.kind, left: this.expedition.left }; this.expedition = { kind: -1, left: 0, repeat: false }; break; }
      } catch (e) { }
      return ok;
    };
    P.tickGrowth = function (d) {
      tick.apply(this, arguments);
      try {
        const xs = expX(this), EXP = kf.EXP;
        for (let j = 0; j < xs.length; j++) {
          const x = xs[j]; if (x.kind === -1 || !EXP[x.kind]) continue;
          x.left -= d * (1 + ((this.treeMods && this.treeMods.expSpeed) || 0));
          if (x.left <= 0) { const a = EXP[x.kind]; this.reward(a[2], '원정대'); this.expeditions++; this.logEvent(`${a[0]} 원정 완료 (${j + 2}부대)`, 'event'); xs[j] = { kind: -1, left: 0 }; }
        }
      } catch (e) { }
    };
  }
  const expCss = `#ofgx-squads{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:4px;margin:4px 0}
  #ofgx-squads div{background:#1d2e27cc;border:1px solid #5b7a6c;border-radius:7px;padding:4px 6px;font-size:12px;line-height:1.25}
  #ofgx-squads div.busy{border-color:#c8b06a} #ofgx-squads div.lock{opacity:.5}
  #ofgx-squads b{display:block;font-size:12px} #ofgx-squads small{font-size:11px;opacity:.85}`;
  function ensureExp() {
    const g = G(), kf = K(); if (!g || !kf) return;
    const btn = document.querySelector('button[data-g124="exp"]'); if (!btn || g.progressWave < 15) return;
    const cardsEl = btn.closest('.g124-cards'), wrap = cardsEl && cardsEl.parentNode, banner = wrap && wrap.querySelector('.g124-banner');
    if (!banner) return;
    if (!document.getElementById('ofgx-css')) { const st2 = document.createElement('style'); st2.id = 'ofgx-css'; st2.textContent = expCss; document.head.append(st2); }
    const box = expEl || (expEl = Object.assign(document.createElement('div'), { id: 'ofgx-squads' }));
    if (box.previousElementSibling !== banner) banner.after(box);
    const xs = expX(g), n = slotsFor(g), x0 = g.expedition, E = kf.EXP;
    const cell = (x, k, open, gate) => !open ? `<div class="lock"><b>${k}부대</b><small>W${gate} 해금</small></div>`
      : x.kind === -1 ? `<div><b>${k}부대</b><small>대기 · 출발 가능</small></div>` : `<div class="busy"><b>${k}부대 · ${E[x.kind][0]}</b><small>${Math.ceil(x.left)}초 남음</small></div>`;
    const html = cell(x0, 1, true) + cell(xs[0], 2, n >= 2, EXP_GATES[0]) + cell(xs[1], 3, n >= 3, EXP_GATES[1]);
    if (box.dataset.html !== html) { box.dataset.html = html; box.innerHTML = html; }
  }

  let queued = false;
  const mo = new MutationObserver(() => { if (queued) return; queued = true; requestAnimationFrame(() => { queued = false; if (document.getElementById('f123')) ensure(); ensureExp(); }); });
  function wrapMorph() {
    if (typeof window.live111 !== 'function' || window.live111.__of) return;
    const orig = window.live111;
    const w = function (root) {
      const o = orig(root);
      return { set html(m) { o.html = m; try { if (root && root.querySelector) { if (root.querySelector('#f123')) ensure(); if (root.querySelector('button[data-g124="exp"]')) ensureExp(); } } catch (e) { } } };
    };
    w.__of = true; window.live111 = w;
  }
  function boot() {
    if (!patch()) return setTimeout(boot, 400);
    wrapMorph();
    patchExp(); patchIcons(); addCss(); sweep();
    mo.observe(document.body, { childList: true, subtree: true });
    setInterval(() => { sweep(); if (document.getElementById('f123')) ensure(); ensureExp(); }, 1000);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
  window.KF_FORGE_QOL = { fillEmpty, bestSwaps, salvageList: r => salvageList(G(), r), ensure, state: st };
})();
