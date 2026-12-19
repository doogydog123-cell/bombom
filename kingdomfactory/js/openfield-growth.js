/* Kingdom Factory v0.11 — one-click growth UI (presentation layer on top of the game's own growth functions).
 * - Class card strip at the bottom of the battlefield: click = level up (or promote at Lv10 / recruit when unlockable),
 *   hold or Shift+click = as many as affordable, ⚔ = basic gear upgrade (weapon, then armor/helmet/shield once the weapon is +20), right-click = detailed barracks panel.
 * - One-level menu in the bottom-right dock: every management panel opens with a single click (original panels/handlers).
 * - Every purchase shows the stat change and makes the upgraded soldiers sparkle on the battlefield.
 * No new save keys, no automatic purchases. Uses Game.upgrade / promote / recruit1005 / upgradeGear and Guide55.claimAll.
 */
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const G = () => window.kingdomFactory && window.kingdomFactory.game;
  const K = () => (window.kingdomFactory && window.kingdomFactory.KF) || {};
  const BR = () => window.KF_OPENFIELD_BRIDGE;
  let built = false, strip, menu, toastEl, cards = [], lastKey = '', tab, bar, lastAvail = -1;
  let collapsed = false; try { collapsed = localStorage.getItem('kf.openfield.cards') === 'off'; } catch (e) { }
  function setCollapsed(v, silent) {
    collapsed = !!v; try { localStorage.setItem('kf.openfield.cards', collapsed ? 'off' : 'on'); } catch (e) { }
    document.body.classList.toggle('ofg-collapsed', collapsed);
    if (tab) tab.textContent = collapsed ? '▲' : '▼';
    if (!silent) render(true);
  }

  const fmt = n => { n = Math.round(n); return n >= 1e6 ? (n / 1e6).toFixed(n >= 1e7 ? 0 : 1) + 'M' : n >= 1e4 ? (n / 1e3).toFixed(n >= 1e5 ? 0 : 1) + 'k' : String(n); };
  const play = (k, v) => { try { AssetAudio53.play(k, v || 0.1, true); } catch (e) { } };
  const save = () => { try { window.kingdomFactory.save(); } catch (e) { } };

  /* ---------- music on by default (first start). Sound effects keep the game's own saved preference (default ON). ---------- */
  const MUSIC = 'kf.openfield.music';
  function musicDefault() {
    let pref = null; try { pref = localStorage.getItem(MUSIC); } catch (e) { }
    const start = () => { try { if (pref !== 'off' && typeof Music130 !== 'undefined' && !Music130.enabled) Music130.toggle(true); } catch (e) { } };
    const once = () => { start(); window.removeEventListener('pointerdown', once, true); window.removeEventListener('keydown', once, true); };
    window.addEventListener('pointerdown', once, true); window.addEventListener('keydown', once, true);
    document.addEventListener('click', e => { // remember the player's own choice from the sound settings
      const b = e.target.closest && e.target.closest('[data-r="musicToggle130"]'); if (!b) return;
      setTimeout(() => { try { pref = Music130.enabled ? 'on' : 'off'; localStorage.setItem(MUSIC, pref); } catch (x) { } }, 0);
    }, true);
  }

  /* ---------- portraits from the game's own unit art ---------- */
  const portraits = new Map();
  function portrait(i) {
    const g = G(), f = g.f[i], key = i + ':' + f.tier + ':' + f.gear.join(',');
    let p = portraits.get(i);
    if (p && p.key === key) return p.c;
    const c = p ? p.c : document.createElement('canvas'); c.width = 72; c.height = 76;
    const x = c.getContext('2d'); x.clearRect(0, 0, 72, 76);
    try {
      const a = new Motion17(i, 7 + i); a.gear = { armor: Math.min(8, f.tier + Math.floor(f.gear[1] / 3)), helmet: Math.min(8, f.tier + Math.floor(f.gear[2] / 3)), weapon: Math.min(8, f.tier + Math.floor(f.gear[0] / 3)), shield: Math.min(8, f.tier + Math.floor(f.gear[3] / 3)) };
      a.play('idle'); a.step(0.3);
      x.save(); x.translate(0, 0); x.scale(1.45, 1.45);
      let done = false;
      try { for (const A of [Bomber191, Gunner190, Lancer189, Axe188, Dual187, Mage186, Archer184, Knight183]) if (A && A.actor && A.actor(x, a, 25, 48, 7 + i)) { done = true; break; } } catch (e) { }
      if (!done) OwnRender26.draw(x, a, 25, 48, 7 + i);
      x.restore();
    } catch (e) { x.fillStyle = '#556'; x.fillRect(20, 14, 32, 48); }
    portraits.set(i, { c, key });
    return c;
  }

  /* ---------- state of one class card ---------- */
  function cardState(i) {
    const g = G(), k = K(), f = g.f[i], F = k.F[i], pw = g.progressWave;
    if (!g.unlocked(i)) {
      if (pw >= F[3]) return { kind: 'recruit', label: '해금', price: '무료', ok: true, tip: `${F[1]} 해금 · 자동 출전 시작` };
      return { kind: 'locked', label: `W${F[3]}`, price: '', ok: false, tip: `${F[1]} · 웨이브 ${F[3]}부터 해금` };
    }
    const s = k.stats(i, f);
    if (f.level < 10) return { kind: 'up', label: `Lv${f.level}`, price: fmt(s.cost) + 'G', ok: g.gold >= s.cost, cost: s.cost, tip: `레벨 강화 ${fmt(s.cost)}G · 공격 ${fmt(s.atk)} · 체력 ${fmt(s.hp)} · 생산 ${s.interval.toFixed(1)}초` };
    const lim = k.tierLimit ? k.tierLimit(pw) : 0;
    if (pw >= 5 && f.tier < lim) { const ok = g.gold >= s.promote && g.seal >= s.seals; return { kind: 'promote', label: '승급', price: `${fmt(s.promote)}G+${s.seals}석`, ok, tip: `승급 ${fmt(s.promote)}G · 승급석 ${s.seals} (보유 ${g.seal}) · 승급하면 Lv1부터 더 강해짐` }; }
    return { kind: 'max', label: 'MAX', price: pw < 5 ? 'W5 승급' : `승급 W${(k.GROWTH80 && k.GROWTH80.tierUnlock || [])[f.tier] || '?'}`, ok: false, tip: pw < 5 ? '웨이브 5부터 승급 가능' : '다음 승급 단계는 더 높은 웨이브에서 열립니다' };
  }
  function gearState(i) {
    const g = G(), k = K(), f = g.f[i];
    if (!g.unlocked(i) || g.progressWave < 3 || !k.gearCost) return null;
    // weapon first; once it hits +20 the button moves on to 갑옷 → 투구 → 방어 장비
    const slot = [0, 1, 2, 3].find(j => f.gear[j] < 20);
    if (slot == null) return { ok: false, slot: 3, n: 20, tip: '기본 장비 4종 모두 최대 (+20)' };
    const nm = ['무기', '갑옷', '투구', '방어 장비'][slot];
    const c = k.gearCost(f, slot), ok = g.gold >= c.gold && g.ore >= c.ore && g.stone >= c.stone;
    return { ok, slot, n: f.gear[slot], tip: `${nm} +${f.gear[slot] + 1} · ${fmt(c.gold)}G · 철광석 ${c.ore}${c.stone ? ' · 강화석 ' + c.stone : ''}${slot ? ' (무기 최대 → 다음 부위)' : ''}` };
  }

  /* ---------- actions (original game functions) ---------- */
  function act(i, how) {
    const g = G(), k = K(); if (!g) return;
    const name = k.F[i][1], before = g.unlocked(i) ? k.stats(i, g.f[i]) : null, lvBefore = g.f[i].level, tierBefore = g.f[i].tier;
    let n = 0, what = '';
    const st = cardState(i);
    if (how === 'gear') { const gs = gearState(i); if (gs && gs.ok && g.upgradeGear(i, gs.slot)) { n = 1; what = `${['무기', '갑옷', '투구', '방어 장비'][gs.slot]} +${g.f[i].gear[gs.slot]}`; } }
    else if (st.kind === 'recruit') { if (g.recruit1005(i)) { n = 1; toast(`${name} 해금! 자동 출전 시작`, true); } }
    else if (st.kind === 'promote') { if (g.promote(i)) { n = 1; what = `승급 ★${g.f[i].tier}`; } }
    else if (st.kind === 'up') { n = how === 'max' ? g.upgradeBatch(i, 'max') : (g.upgrade(i) ? 1 : 0); what = `Lv${lvBefore}→${g.f[i].level}`; }
    if (!n) { if (st.kind === 'up' || st.kind === 'promote' || how === 'gear') toast(how === 'gear' ? '재료가 부족해요' : st.kind === 'promote' ? '골드 또는 승급석이 부족해요' : '골드가 부족해요', false); return; }
    if (before && what) { const s = k.stats(i, g.f[i]); toast(`${name} ${what} · 공격 ${fmt(before.atk)}→${fmt(s.atk)} · 체력 ${fmt(before.hp)}→${fmt(s.hp)}`, true); }
    if (!(window.OFFX && OFFX.stats.sounds >= 20 && OFFX.sfx('upgrade', tierBefore !== g.f[i].tier ? 1 : 0.7))) play(n > 1 || tierBefore !== g.f[i].tier ? 'coin' : 'confirm', 0.1);
    try { BR() && BR().syncGrowth(true); } catch (e) { }
    pulse(i); save(); render(true);
  }
  function pulse(i) { const c = cards[i]; if (!c) return; c.el.classList.remove('ofg-pulse'); void c.el.offsetWidth; c.el.classList.add('ofg-pulse'); }
  function openDetail(i) { // original barracks panel focused on this class
    const g = G(); if (!g) return;
    clickR(g.unlocked(i) ? { r: 'role', i } : null); clickR({ r: 'growth' });
  }
  function clickR(o) { // dispatch through the game's own delegated click handler
    if (!o) return; const b = document.createElement('button'); b.type = 'button'; b.dataset.r = o.r; if (o.i != null) b.dataset.i = o.i; if (o.panel) b.dataset.panel = o.panel; b.hidden = true;
    (menu || document.body).append(b); b.click(); b.remove();
  }
  function toast(t, good) {
    if (!toastEl) return; const d = document.createElement('div'); d.className = 'ofg-toast' + (good ? '' : ' bad'); d.textContent = t; toastEl.prepend(d);
    while (toastEl.children.length > 3) toastEl.lastChild.remove(); setTimeout(() => { d.classList.add('out'); setTimeout(() => d.remove(), 500); }, good ? 2600 : 1600);
  }

  /* ---------- build ---------- */
  const MENU = [
    { r: 'factory', ico: '♜', label: '왕국', tip: '왕국 보기 (구경)' },
    { r: 'growth', ico: '⚑', label: '병영', tip: '병영 상세 (레벨·무기·장비)' },
    { r: 'gear', ico: '⚒', label: '대장간', tip: '왕립 대장간 (장비 제작·강화)' },
    { r: 'research', ico: '⚗', label: '연구', tip: '기술 연구소' },
    { r: 'support124', panel: 'relic122', ico: '◈', label: '유물', tip: '유물 보관소' },
    { r: 'support124', panel: 'expedition122', ico: '⛏', label: '원정', tip: '원정 본부', badge: 'exp' },
    { r: 'support124', panel: 'command122', ico: '⚜', label: '지휘', tip: '지휘소 (병력 상한)' },
    { r: 'support124', panel: 'tree124', ico: '✦', label: '성장', tip: '성장 연구소 (트리)' },
    { r: 'support124', panel: 'rebirth124', ico: '↻', label: '환생', tip: '계승의 제단 (환생)' },
    { r: 'claim', ico: '✉', label: '보상', tip: '받을 수 있는 퀘스트 보상 모두 받기 (없으면 퀘스트 목록)', badge: 'quest' }
  ];
  function build() {
    if (built) return; const stage = $('battleStage'), portal = $('rtsPortal1005'); if (!stage || !G()) return;
    built = true;
    const css = document.createElement('style');
    css.textContent = `
      #ofg-strip{position:absolute;left:50%;transform:translateX(-50%);bottom:8px;z-index:4;display:grid;grid-template-columns:repeat(8,minmax(0,74px));gap:5px;max-width:calc(100% - 16px)}
      .ofg-card{position:relative;height:88px;padding:0;border-radius:9px;border:1px solid #6f8f86;background:#15262bdd;color:#eef4ea;cursor:pointer;overflow:hidden;user-select:none;-webkit-user-select:none;touch-action:manipulation;display:block;text-align:center}
      .ofg-card canvas{position:absolute;inset:auto;left:50%;top:2px;right:auto;bottom:auto;visibility:visible!important;transform:translateX(-50%);width:44px;height:46px;pointer-events:none}
      .ofg-card .nm{position:absolute;left:0;right:0;top:46px;font-size:11px;line-height:1.1;font-weight:700}
      .ofg-card .lv{position:absolute;left:4px;top:3px;font-size:11px;font-weight:800;color:#ffe9a8;text-shadow:0 1px 2px #000}
      .ofg-card .st{position:absolute;right:4px;top:3px;font-size:9px;color:#ffd56a;text-shadow:0 1px 2px #000}
      .ofg-card .pr{position:absolute;left:0;right:0;bottom:0;height:24px;line-height:24px;font-size:11px;font-weight:700;background:#0b1518cc;color:#c9b98f}
      .ofg-card.ok{border-color:#9be08a;box-shadow:0 0 0 1px #9be08a55 inset}
      .ofg-card.ok .pr{background:#2f6b3acc;color:#efffe8}
      .ofg-card.ok .pr::before{content:'▲ ';color:#c4ffb0}
      .ofg-card.recruit{border-color:#ffd56a;background:#3a2f12dd} .ofg-card.recruit .pr{background:#8a6a1acc;color:#fff3cf}
      .ofg-card.locked{opacity:.55;cursor:default} .ofg-card.locked canvas{filter:grayscale(1) brightness(.6)}
      .ofg-card.promote .pr{color:#ffd9a0} .ofg-card.promote.ok .pr{background:#7a4a1acc;color:#fff2d8}
      .ofg-card .gw{position:absolute;right:2px;top:20px;width:24px;height:22px;min-height:0!important;padding:0!important;font-size:12px!important;line-height:20px;border-radius:6px;border:1px solid #6d8f8a;background:#263e49ee;color:#dfe9e4}
      .ofg-card .gw.ok{border-color:#9be08a;color:#c4ffb0} .ofg-card .gw small{position:absolute;right:1px;bottom:-1px;font-size:8px;color:#ffe9a8}
      .ofg-card:hover{filter:brightness(1.15)} .ofg-card:active{transform:translateY(1px)}
      .ofg-pulse{animation:ofgp .5s ease-out} @keyframes ofgp{0%{box-shadow:0 0 0 0 #ffd56aee}100%{box-shadow:0 0 0 12px #ffd56a00}}
      #ofg-tab{position:absolute;left:50%;transform:translateX(-50%);bottom:100px;z-index:4;width:44px;height:16px!important;min-height:0!important;padding:0!important;line-height:14px;font-size:10px!important;border-radius:6px 6px 0 0;border:1px solid #6f8f86;border-bottom:0;background:#15262bdd;color:#cfe3dc;cursor:pointer}
      #ofg-bar{display:none;position:absolute;left:50%;transform:translateX(-50%);bottom:6px;z-index:4;height:26px!important;min-height:0!important;padding:0 14px!important;border-radius:8px;border:1px solid #6f8f86;background:#15262bdd;color:#e9efea;font-size:12px!important;cursor:pointer;white-space:nowrap}
      #ofg-bar.ok{border-color:#9be08a;color:#efffe8} #ofg-bar.flash{animation:ofgb 1.2s ease-out 2}
      @keyframes ofgb{0%{box-shadow:0 0 0 0 #9be08aee;background:#2f6b3aee}100%{box-shadow:0 0 0 10px #9be08a00}}
      body.ofg-collapsed #ofg-strip{display:none!important} body.ofg-collapsed #ofg-bar{display:block} body.ofg-collapsed #ofg-tab{bottom:32px}
      #ofg-toast{position:absolute;left:50%;transform:translateX(-50%);bottom:122px;z-index:5;display:flex;flex-direction:column;align-items:center;gap:4px;pointer-events:none}
      .ofg-toast{background:#14232ddd;border:1px solid #9be08a99;color:#efffe8;border-radius:8px;padding:5px 12px;font-size:13px;font-weight:700;white-space:nowrap;transition:opacity .5s,transform .5s}
      .ofg-toast.bad{border-color:#ff9a7a99;color:#ffe3d8} .ofg-toast.out{opacity:0;transform:translateY(-10px)}
      body.ofg-on #rtsPortal1005 .renew6e-shortcut,body.ofg-on #rtsPortal1005>button:not(.ofg-m){display:none!important}
      #ofg-menu{display:grid;grid-template-columns:repeat(auto-fill,minmax(44px,1fr));gap:4px;width:100%}
      #ofg-menu .ofg-m{position:relative;min-height:40px!important;height:auto!important;padding:3px 2px!important;font-size:11px!important;line-height:1.15;border-radius:7px;background:#263e49;border:1px solid #5d7b80;color:#eef4ea;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px}
      #ofg-menu .ofg-m i{font-style:normal;font-size:16px;line-height:1;color:#f0d79a}
      #ofg-menu .ofg-m .dot{position:absolute;right:3px;top:3px;min-width:14px;height:14px;padding:0 3px;border-radius:7px;background:#e2513f;color:#fff;font-size:9px;line-height:14px;font-weight:800}
      body.ofg-on #rtsPortal1005{display:block!important}
      body.ofg-collapsed #ofg-toast{bottom:64px}
      @media(max-width:760px){#ofg-tab{bottom:166px}#ofg-strip{grid-template-columns:repeat(4,minmax(0,68px));bottom:6px}.ofg-card{height:74px}.ofg-card canvas{width:38px;height:40px}.ofg-card .nm{top:40px;font-size:10px}.ofg-card .pr{height:20px;line-height:20px;font-size:10px}#ofg-toast{bottom:170px}.ofg-toast{font-size:11px;white-space:normal;max-width:90vw;text-align:center}}
      @media(max-height:480px){#ofg-tab{bottom:70px}#ofg-strip{grid-template-columns:repeat(8,minmax(0,58px))}.ofg-card{height:62px}.ofg-card canvas{width:30px;height:32px}.ofg-card .nm{top:32px;font-size:9px}.ofg-card .pr{height:18px;line-height:18px;font-size:9px}.ofg-card .gw{top:12px;width:20px;height:18px}#ofg-toast{bottom:74px}}
    `;
    document.head.append(css);
    strip = document.createElement('div'); strip.id = 'ofg-strip'; strip.setAttribute('role', 'group'); strip.setAttribute('aria-label', '병과 강화');
    for (let i = 0; i < 8; i++) {
      const el = document.createElement('div'); el.className = 'ofg-card'; el.tabIndex = 0; el.setAttribute('role', 'button');
      el.innerHTML = '<span class="lv"></span><span class="st"></span><span class="nm"></span><span class="pr"></span><button type="button" class="gw" title="무기 강화">⚔<small></small></button>';
      el.prepend(document.createElement('canvas'));
      const c = { el, cv: el.querySelector('canvas'), lv: el.querySelector('.lv'), st: el.querySelector('.st'), nm: el.querySelector('.nm'), pr: el.querySelector('.pr'), gw: el.querySelector('.gw'), key: '' };
      c.cv.width = 72; c.cv.height = 76;
      cards.push(c); strip.append(el);
      // click = +1, Shift = max, hold = max, right-click = detail
      let hold = null, held = false;
      el.addEventListener('pointerdown', e => { if (e.button !== 0 || e.target.closest('.gw')) return; held = false; clearTimeout(hold); hold = setTimeout(() => { held = true; act(i, 'max'); }, 450); });
      const cancel = () => clearTimeout(hold);
      el.addEventListener('pointerup', cancel); el.addEventListener('pointerleave', cancel); el.addEventListener('pointercancel', cancel);
      el.addEventListener('click', e => { if (e.target.closest('.gw')) return; e.stopPropagation(); if (held) { held = false; return; } act(i, e.shiftKey ? 'max' : 'one'); });
      el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); act(i, e.shiftKey ? 'max' : 'one'); } });
      el.addEventListener('contextmenu', e => { e.preventDefault(); e.stopPropagation(); openDetail(i); });
      c.gw.addEventListener('click', e => { e.stopPropagation(); act(i, 'gear'); });
      c.gw.addEventListener('pointerdown', e => e.stopPropagation());
    }
    stage.append(strip);
    // collapse tab + collapsed summary bar (state remembered; default open)
    tab = document.createElement('button'); tab.type = 'button'; tab.id = 'ofg-tab'; tab.title = '병과 카드 접기/펼치기 (B)';
    tab.addEventListener('click', e => { e.stopPropagation(); setCollapsed(!collapsed); });
    bar = document.createElement('button'); bar.type = 'button'; bar.id = 'ofg-bar'; bar.title = '병과 카드 펼치기 (B)';
    bar.addEventListener('click', e => { e.stopPropagation(); setCollapsed(false); });
    stage.append(tab, bar);
    window.addEventListener('keydown', e => {
      if (e.code !== 'KeyB' || e.ctrlKey || e.altKey || e.metaKey || (e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) || document.querySelector('dialog[open]')) return;
      if (window.Remake112 && window.Remake112.place !== 'battle') return;
      e.preventDefault(); setCollapsed(!collapsed);
    }, true);
    setCollapsed(collapsed, true);
    toastEl = document.createElement('div'); toastEl.id = 'ofg-toast'; stage.append(toastEl);
    // one-level menu in the bottom-right dock
    menu = document.createElement('div'); menu.id = 'ofg-menu';
    for (const m of MENU) {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'ofg-m'; b.title = m.tip; b.setAttribute('aria-label', m.tip);
      if (m.r !== 'claim') { b.dataset.r = m.r; if (m.panel) b.dataset.panel = m.panel; }
      b.innerHTML = `<i aria-hidden="true">${m.ico}</i><span>${m.label}</span>` + (m.badge ? `<span class="dot" data-badge="${m.badge}" hidden></span>` : '');
      if (m.r === 'claim') b.addEventListener('click', e => { e.stopPropagation(); claim(); });
      menu.append(b);
    }
    (portal || stage).append(menu);
    document.body.classList.add('ofg-on');
    render(true);
    setInterval(() => render(false), 250);
  }
  function claimable() { const g = G(), k = K(); if (!k.Q) return 0; let n = 0; k.Q.forEach((q, i) => { if (!(g.claimed || []).includes(i) && (g[q[2]] || 0) >= q[3]) n++; }); return n; }
  function claim() {
    const g = G(); let n = 0; const before = g.gold;
    try { n = Guide55.claimAll(g); } catch (e) { const k = K(); k.Q.forEach((q, i) => { if (g.claim(i)) n++; }); }
    if (n) { toast(`퀘스트 보상 ${n}건 받음 · 골드 +${fmt(g.gold - before)}`, true); play('coin', 0.12); save(); render(true); }
    else clickR({ r: 'quest' });
  }

  /* ---------- render ---------- */
  function render(force) {
    const g = G(), k = K(); if (!g || !built) return;
    const visible = !window.Remake112 || window.Remake112.place === 'battle';
    strip.style.display = visible ? '' : 'none'; toastEl.style.display = visible ? '' : 'none';
    for (let i = 0; i < 8; i++) {
      const c = cards[i], st = cardState(i), gs = gearState(i), f = g.f[i];
      const key = [st.kind, st.label, st.price, st.ok, gs && gs.ok, gs && gs.n, gs && gs.slot, f.tier, f.gear.join(',')].join('|');
      if (!force && key === c.key) continue; c.key = key;
      c.el.className = 'ofg-card ' + st.kind + (st.ok ? ' ok' : '');
      c.lv.textContent = st.kind === 'locked' || st.kind === 'recruit' ? '' : (st.kind === 'max' || st.kind === 'promote' ? 'Lv10' : st.label);
      c.st.textContent = g.unlocked(i) && f.tier ? '★' + f.tier : '';
      c.nm.textContent = k.F[i][1];
      c.pr.textContent = st.kind === 'locked' ? st.label + ' 해금' : st.kind === 'recruit' ? '해금하기' : st.kind === 'promote' ? '승급 ' + st.price : st.kind === 'max' ? st.price : st.price;
      c.el.title = st.tip + (g.unlocked(i) ? ' — 클릭: 1회 · 길게/Shift: 최대 · 우클릭: 상세' : '');
      if (gs) { c.gw.hidden = false; c.gw.classList.toggle('ok', gs.ok); c.gw.title = gs.tip; c.gw.querySelector('small').textContent = gs.n ? '+' + gs.n : ''; c.gw.firstChild.nodeValue = ['⚔', '갑', '투', '방'][gs.slot || 0]; } else c.gw.hidden = true;
      const src = portrait(i), x = c.cv.getContext('2d'); x.clearRect(0, 0, 72, 76); x.drawImage(src, 0, 0);
    }
    if (bar) {
      let avail = 0; for (let i = 0; i < 8; i++) { const st = cardState(i); if (st.ok && st.kind !== 'locked') avail++; }
      bar.textContent = avail ? `▲ 강화 가능 ${avail} · 병과 카드 (B)` : '병과 카드 펼치기 (B)';
      bar.classList.toggle('ok', avail > 0);
      if (collapsed && avail > lastAvail && lastAvail >= 0) { bar.classList.remove('flash'); void bar.offsetWidth; bar.classList.add('flash'); }
      lastAvail = avail;
      const vis = !window.Remake112 || window.Remake112.place === 'battle'; tab.style.display = vis ? '' : 'none'; bar.style.visibility = vis ? '' : 'hidden';
    }
    if (menu) {
      const q = claimable(), dq = menu.querySelector('[data-badge=quest]'); dq.hidden = !q; dq.textContent = q;
      const de = menu.querySelector('[data-badge=exp]'); const expOpen = g.expedition && g.expedition.kind === -1 && k.expeditionUnlock && g.progressWave >= k.expeditionUnlock(0); de.hidden = !expOpen; de.textContent = '!';
    }
  }

  window.KF_OPENFIELD_GROWTH = { act: (i, how) => act(i, how || 'one'), portrait: i => portrait(i), setCollapsed: v => setCollapsed(v), get collapsed() { return collapsed; } };
  musicDefault();
  const poll = setInterval(() => { if (G() && $('battleStage') && window.KF_OPENFIELD_BRIDGE) { clearInterval(poll); try { build(); } catch (e) { console.error('[openfield-growth]', e); } } }, 300);
})();
