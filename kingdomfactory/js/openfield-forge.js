/* Kingdom Factory v0.11 — forge quality-of-life (OF-6.1)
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

  function roleIcon(i) { try { return Facility197.role(i); } catch (e) { return ''; } }
  function forgeState() { try { return Forge123.state; } catch (e) { return null; } }
  function ensure() {
    const root = document.getElementById('f123'), g = G(); if (!root || !g) return;
    const s = forgeState(); if (!s) return;
    const kf = K();
    // class strip (uses the game's own data-f123="role" handler)
    const top = root.querySelector('.f123-top');
    if (top && g.progressWave >= 3) {
      let strip = document.getElementById('ofgf-roles');
      const sig = s.role + '|' + [0, 1, 2, 3, 4, 5, 6, 7].map(i => (g.unlocked(i) ? 1 : 0) + (emptyFillable(g, i) ? 2 : 0)).join('');
      if (!strip || strip.parentNode !== top) {
        strip = document.createElement('div'); strip.id = 'ofgf-roles';
        const bal = top.querySelector('.f123-bal'); top.insertBefore(strip, bal || null);
      }
      if (strip.dataset.sig !== sig) {
        strip.dataset.sig = sig;
        strip.innerHTML = kf.F.map((f, i) => `<button type="button" data-f123="role" data-key="${i}" class="${s.role === i ? 'sel' : ''}" aria-pressed="${s.role === i}" ${g.unlocked(i) ? '' : 'disabled'} title="${f[1]}">${roleIcon(i)}<span>${f[1]}</span>${emptyFillable(g, i) ? '<i title="빈 장비 칸">!</i>' : ''}</button>`).join('');
      }
    }
    // manage tab
    const man = root.querySelector('.f123-manage');
    let box = document.getElementById('ofgf-manage');
    if (man) {
      if (!box || box.parentNode !== man) { box = document.createElement('div'); box.id = 'ofgf-manage'; const note = man.querySelector('.f123-note'); man.insertBefore(box, note || null); box.dataset.sig = ''; }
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

  let queued = false;
  const mo = new MutationObserver(() => { if (queued) return; queued = true; requestAnimationFrame(() => { queued = false; if (document.getElementById('f123')) ensure(); }); });
  function boot() {
    if (!patch()) return setTimeout(boot, 400);
    addCss(); sweep();
    mo.observe(document.body, { childList: true, subtree: true });
    setInterval(() => { sweep(); if (document.getElementById('f123')) ensure(); }, 1000);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
  window.KF_FORGE_QOL = { fillEmpty, bestSwaps, salvageList: r => salvageList(G(), r), ensure, state: st };
})();
