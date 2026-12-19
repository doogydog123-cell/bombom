/* Kingdom Factory v0.11 — OF-7 heroes: game side
 * progression (level / XP / skill points, saved in game.heroes114, reset on rebirth), battle plan,
 * drawing (rig + zones + targeting), Q/W/E/R/C keys, bottom-right hero panel, hero window + guide,
 * skill VFX/SFX, expedition reward scaling.  window.KF_HERO
 */
(function () {
  'use strict';
  const H = window.OFHERO;
  if (!H || !window.OF) { console.warn('[hero] engine core missing'); return; }
  const UNLOCK_WAVE = 25, MAX_LV = 30, MAX_RANK = 10;
  const CLS_NAME = ['검사', '궁수', '쌍검사', '마법사', '도끼병', '총병', '창병', '폭탄병'];
  const CLS_COLOR = ['#ffd76a', '#b8e986', '#b9a3ff', '#7fd1ff', '#ff9a5a', '#ff7aa8', '#5ee0c0', '#ffb347'];
  const KEYS = ['Q', 'W', 'E'];
  const PORTRAIT = c => (window.KF_OFFX_BASE || 'assets/of/') + 'heroes/portrait_' + ['knight', 'archer', 'dual', 'mage', 'axe', 'gunner', 'lancer', 'bomber'][c] + '.webp';
  const G = () => window.kingdomFactory && window.kingdomFactory.game;
  const KF = () => (window.kingdomFactory && window.kingdomFactory.KF) || {};
  const BR = () => window.KF_OPENFIELD_BRIDGE;
  const fmt = n => (KF().format80 ? KF().format80(n) : String(Math.round(n)));
  const save = () => { try { window.kingdomFactory.save(); } catch (e) { } };

  /* ================= progression ================= */
  function data(g) {
    g = g || G(); if (!g) return null;
    let d = g.heroes114;
    if (!d || typeof d !== 'object' || !Array.isArray(d.lv)) d = g.heroes114 = { sel: -1, lv: [1, 1, 1, 1, 1, 1, 1, 1], xp: [0, 0, 0, 0, 0, 0, 0, 0], sk: [0, 1, 2, 3, 4, 5, 6, 7].map(() => [0, 0, 0]), auto: true, tut: 0 };
    for (let i = 0; i < 8; i++) { d.lv[i] = Math.max(1, Math.min(MAX_LV, d.lv[i] | 0 || 1)); d.xp[i] = Math.max(0, +d.xp[i] || 0); if (!Array.isArray(d.sk[i])) d.sk[i] = [0, 0, 0]; }
    return d;
  }
  const wave = g => (g.progressWave || g.wave || 1);
  const systemOpen = g => wave(g) >= UNLOCK_WAVE;
  const heroOpen = (g, c) => systemOpen(g) && !!(g.unlocked && g.unlocked(c));
  const lvCap = g => Math.min(MAX_LV, 1 + Math.floor((g.cleared || 0) / 10));
  const xpNeed = L => Math.round(60 * Math.pow(L, 1.5));
  const pointsLeft = (d, c) => d.lv[c] - d.sk[c].reduce((a, b) => a + b, 0);
  function gainXp(g, d, c, x) {
    if (!heroOpen(g, c) || x <= 0) return false;
    let up = false; d.xp[c] += x;
    while (d.lv[c] < lvCap(g) && d.xp[c] >= xpNeed(d.lv[c])) { d.xp[c] -= xpNeed(d.lv[c]); d.lv[c]++; up = true; }
    if (d.lv[c] >= lvCap(g)) d.xp[c] = Math.min(d.xp[c], xpNeed(d.lv[c]) - 1);
    return up;
  }
  function spend(c, slot) {
    const g = G(), d = data(g); if (!d || !heroOpen(g, c)) return false;
    if (pointsLeft(d, c) <= 0 || d.sk[c][slot] >= MAX_RANK) return false;
    d.sk[c][slot]++; save(); UI.dirty = true;
    try { OFFX.sfx('upgrade', 0.5); } catch (e) { }
    return true;
  }
  function plan(g, c) {
    const d = data(g), k = KF().stats ? KF().stats(c, g.f[c]) : { atk: 10, hp: 100 }, L = d.lv[c];
    return { cls: c, lv: L, ranks: d.sk[c], atk: k.atk * H.HERO_ATK[c] * (1 + 0.04 * (L - 1)), hp: k.hp * H.HERO_HP * (1 + 0.05 * (L - 1)), armor: (k.armor || 0) * 1.5, range: Math.max(30, (k.range || 28) * 1.1), speed: Math.max(48, k.speed || 60) * 1.1, haste: k.haste || 1, auto: d.auto !== false };
  }
  function pickDefault(g, d) {
    if (d.sel >= 0 && heroOpen(g, d.sel)) return d.sel;
    for (let i = 0; i < 8; i++) if (heroOpen(g, i)) return (d.sel = i);
    return -1;
  }

  /* ================= battle lifecycle ================= */
  const RT = { b: null, last: null, respawnLeft: 0, xpT: 0, refreshT: 0 };
  function onBattle(g, b) {
    const d = data(g); RT.b = b; RT.last = { k: 0, hk: 0, s: 0, cap: 0, win: false };
    if (!d || !systemOpen(g)) { b.heroSetup(null); return; }
    const c = pickDefault(g, d); if (c < 0) { b.heroSetup(null); return; }
    skel(c);
    b.heroSetup(plan(g, c));
    if (RT.respawnLeft > 0) b.heroRespawnAt = b.t + Math.max(2.5, RT.respawnLeft);
    RT.respawnLeft = 0;
    const hooks = b.hooks, cap = hooks.capture;
    hooks.capture = (o, bb) => { RT.last.cap++; if (cap) cap(o, bb); };
    hooks.heroDown = () => { const br = BR(); if (br) br.flash(`${H.HERO_NAMES[c]} 쓰러짐 · ${Math.round(b.heroRespawnTime())}초 뒤 본진에서 부활`); try { OFFX.sfx('die', 0.7); } catch (e) { } UI.dirty = true; };
    hooks.heroSpawn = () => { UI.dirty = true; };
  }
  function onEnd(g, b, win) {
    tickXp(g, b, true);
    RT.respawnLeft = b.hero ? 0 : Math.max(0, (b.heroRespawnAt || 0) - b.t);
    if (!isFinite(RT.respawnLeft)) RT.respawnLeft = 0;
  }
  // XP from the running battle: kills, structures, captures, wave clear; hero kills count twice; benched heroes get 50%
  function tickXp(g, b, final) {
    const d = data(g); if (!d || !b.heroPlan || RT.b !== b) return;
    const L = RT.last, st = b.stats, hs = b.heroStats || { kills: 0 };
    const w = b.wave, per = 1 + w / 40;
    const notable = (b.structs || []).filter(s => s.dead && s.team === 1 && (s.kind === 'hq' || s.kind === 'tower' || OF.PRODUCTION[s.kind])).length;
    let x = (st.kills - L.k) * per + (hs.kills - L.hk) * per + (notable - L.s) * per * 6 + L.cap * per * 15;
    if (final && b.result === 'win' && !L.win) { x += per * 20; L.win = true; }
    L.k = st.kills; L.hk = hs.kills; L.s = notable; L.cap = 0;
    if (x <= 0) return;
    const c = b.heroPlan.cls; let up = false;
    for (let i = 0; i < 8; i++) { if (gainXp(g, d, i, i === c ? x : x * 0.5) && i === c) up = true; }
    if (up) levelUp(g, b);
    UI.dirty = true;
  }
  function levelUp(g, b) {
    const c = b.heroPlan.cls, d = data(g);
    const br = BR(); if (br) br.flash(`${H.HERO_NAMES[c]} Lv.${d.lv[c]} · 스킬 포인트 +1`);
    try { OFFX.sfx('upgrade', 0.7); } catch (e) { }
    if (b.hero) { const h = b.hero; OFFX && OFFX.emit({ k: 'heroLv', x: h.x, y: h.y }); }
    refresh(g, b); save();
  }
  // keep the live hero in step with class upgrades, gear and level
  function refresh(g, b) {
    if (!b.heroPlan) return;
    const p = plan(g, b.heroPlan.cls), o = b.heroPlan, h = b.hero;
    if (h && !h.dead) {
      const ka = p.atk / Math.max(1e-9, o.atk), kh = p.hp / Math.max(1e-9, o.hp);
      if (Math.abs(ka - 1) > 1e-6) { h.atk *= ka; if (h.base) h.base.atk *= ka; if (h.base0) h.base0.atk *= ka; }
      if (Math.abs(kh - 1) > 1e-6) { h.maxHp *= kh; h.hp *= kh; }
      h.armor = p.armor;
    }
    o.atk = p.atk; o.hp = p.hp; o.armor = p.armor; o.lv = p.lv; o.ranks = p.ranks; o.auto = p.auto;
  }
  function deploy(c) {
    const g = G(), d = data(g); if (!d || !heroOpen(g, c)) return false;
    if (d.sel === c) return true;
    d.sel = c; save(); skel(c);
    const b = RT.b;
    if (b && !b.result && b.heroPlan !== undefined) {
      if (b.hero && !b.hero.dead) { const h = b.hero; h.dead = true; h.hp = 0; h.deadT = 9; h.removed = true; b.fxq.push({ k: 'heroSwap', x: h.x, y: h.y }); }
      b.hero = null; b.heroPlan = plan(g, c); b.heroCd = [0, 0, 0]; b.heroAuto = d.auto !== false;
      b.heroRespawnAt = b.t + 20;
      const br = BR(); if (br) br.flash(`${H.HERO_NAMES[c]} 출전 준비 · 20초 뒤 본진에 도착`);
    }
    UI.dirty = true; return true;
  }
  function setAuto(v) {
    const d = data(); if (!d) return; d.auto = !!v; save();
    const b = RT.b; if (b && b.heroPlan) { b.heroAuto = d.auto; b.heroPlan.auto = d.auto; }
    const br = BR(); if (br) br.flash(d.auto ? '영웅 스킬 자동 시전' : '영웅 스킬 수동 시전 (Q/W/E)');
    UI.dirty = true;
  }

  /* ================= casting / targeting ================= */
  const TG = { slot: -1, mouse: null };
  function skillOf(b, slot) { return b && b.heroPlan ? H.SK[b.heroPlan.cls][slot] : null; }
  function why(b, slot) {
    const h = b.hero, p = b.heroPlan;
    if (!p) return '영웅이 없습니다';
    if (!h) return '영웅 부활 대기 중';
    if (!(p.ranks[slot] >= 1)) return `${KEYS[slot]} 스킬을 먼저 배우세요 (스킬 포인트)`;
    if (b.heroCd[slot] > 0) return `재사용 대기 ${b.heroCd[slot].toFixed(1)}초`;
    return '';
  }
  function tryCast(slot, target) {
    const b = RT.b; if (!b || b.result) return false;
    const w = why(b, slot); if (w) { const br = BR(); if (br) br.flash(w); return false; }
    const ok = b.heroCast(slot, target || {});
    if (!ok) { const br = BR(); if (br) br.flash(skillOf(b, slot).tgt === 'struct' ? '근처에 파괴할 시설이 없습니다' : '대상이 없거나 사거리 밖입니다'); }
    else { b.heroStats.manual = (b.heroStats.manual || 0) + 1; }
    UI.dirty = true; return ok;
  }
  function press(slot) {
    const b = RT.b; if (!b || !b.heroPlan) return;
    const sk = skillOf(b, slot), w = why(b, slot);
    if (w) { const br = BR(); if (br) br.flash(w); return; }
    if (sk.tgt === 'self' || sk.tgt === 'struct') { tryCast(slot); TG.slot = -1; return; }
    if (TG.slot === slot && TG.mouse) { castAt(TG.mouse.x, TG.mouse.y); return; } // double tap = cast at cursor
    TG.slot = slot;
  }
  function castAt(wx, wy) {
    const b = RT.b, slot = TG.slot; if (!b || slot < 0) return;
    const sk = skillOf(b, slot); let tg = { x: wx, y: wy };
    if (sk.tgt === 'unit') {
      let best = null, bd = 70 * 70;
      for (const v of b.units) { if (v.dead || v.team !== 1) continue; const dd = (v.x - wx) ** 2 + (v.y - wy) ** 2; if (dd < bd) { bd = dd; best = v; } }
      if (!best) { const br = BR(); if (br) br.flash('적 유닛을 지정하세요'); return; }
      tg = { unit: best };
    }
    if (tryCast(slot, tg)) TG.slot = -1;
  }
  function key(e, k) {
    if (e.ctrlKey || e.metaKey || e.altKey) return false;
    const b = RT.b;
    if (!b || !b.heroPlan) {
      if ('qwer'.includes(k) && k.length === 1) { const br = BR(), g = G(); if (br) br.flash(g && !systemOpen(g) ? `영웅은 웨이브 ${UNLOCK_WAVE} 도달 시 해금됩니다` : '출전한 영웅이 없습니다'); return true; }
      return false;
    }
    const i = KEYS.indexOf(k.toUpperCase());
    if (i >= 0 && !e.shiftKey) { press(i); return true; }
    if (k === 'r') { setAuto(!(data().auto !== false)); return true; }
    if (k === 'c') { focusHero(); return true; }
    if (k === 'escape' && TG.slot >= 0) { TG.slot = -1; return true; }
    return false;
  }
  function focusHero() {
    const b = RT.b, br = BR(); if (!b || !br) return;
    const h = b.hero;
    if (!h) { br.centerOn(b.allyHQ.cx, b.allyHQ.cy); br.flash(b.heroPlan ? `영웅 부활까지 ${Math.max(0, b.heroRespawnAt - b.t).toFixed(0)}초` : '영웅 없음'); return; }
    const now = performance.now();
    br.centerOn(h.x, h.y);
    if (now - (RT.camAt || 0) < 400) { br.S.sel = new Set([h]); } // double tap: select the hero alone
    RT.camAt = now;
  }
  function bindCanvas() {
    const br = BR(); if (!br || !br.cv || RT.bound) return; RT.bound = true;
    const cv = br.cv, rootEl = br.S.root;
    const world = e => { const r = cv.getBoundingClientRect(), t = e.touches ? (e.touches[0] || e.changedTouches[0]) : e; return br.toWorld(t.clientX - r.left, t.clientY - r.top); };
    cv.addEventListener('mousemove', e => { TG.mouse = world(e); });
    const down = e => {
      if (TG.slot < 0 || !RT.b) return;
      if (e.target !== cv) return;
      e.preventDefault(); e.stopImmediatePropagation();
      if (e.button === 2) { TG.slot = -1; return; }
      const p = world(e); TG.mouse = p; castAt(p.x, p.y);
    };
    rootEl.addEventListener('mousedown', down, true);
    rootEl.addEventListener('touchstart', down, { capture: true, passive: false });
    rootEl.addEventListener('contextmenu', e => { if (TG.slot >= 0) { e.preventDefault(); TG.slot = -1; } }, true);
  }

  /* ================= drawing ================= */
  // battle hero drawn with the skeleton motion data (assets/of/heroes/<id>.json + .webp)
  const SKEL = {};
  function skel(cls) {
    const S0 = SKEL[cls]; if (S0) return S0.sk ? S0 : null;
    SKEL[cls] = {}; if (!window.OFHeroShow) return null;
    OFHeroShow.load(cls).then(r => { SKEL[cls] = r; }).catch(() => { SKEL[cls] = { failed: 1 }; });
    return null;
  }
  let FLASH = null;
  function drawHero(c, u, b, now) {
    const pack = skel(u.cls); if (!pack) return false;
    const a = u.ha || (u.ha = { sk: OFHeroShow.make(pack), clip: '', lastAtk: -1, lastCast: -1, lastNow: now, hitT: 0, hp: u.hp });
    const sk = a.sk, clips = OFHeroShow.CLIPS[OFHeroShow.IDS[u.cls]];
    const dt = Math.min(0.1, Math.max(0, (now - a.lastNow) / 1000)); a.lastNow = now;
    if (u.removed) return true;
    const play = (n, o) => { a.clip = n; a.busy = !sk.data.clips[n].loop; sk.play(n, Object.assign({ restart: true, fade: 0.1 }, o)); };
    if (u.dead) { if (a.clip !== 'death') play('death'); }
    else if (b.result === 'win') { if (a.clip !== 'victory' && sk.data.clips.victory) { a.clip = 'victory'; a.busy = true; sk.play('victory', { fade: 0.2 }); } }
    else if (u.castAnim && u.castAnim !== a.lastCast) { a.lastCast = u.castAnim; a.lastAtk = u.atkAnim; play(clips[u.castAnim.slot || 0] || 'skill'); a.skillBusy = true; }
    else if (u.atkAnim && u.atkAnim !== a.lastAtk) { a.lastAtk = u.atkAnim; if (!a.skillBusy) play('attack', { fade: 0.06 }); }
    else if (u.hp < a.hp - u.maxHp * 0.06 && !a.busy && now - a.hitT > 1200) { a.hitT = now; play('hit', { fade: 0.05 }); }
    if (a.busy && sk.done) { a.busy = false; a.skillBusy = false; }
    if (!a.busy) { const want = u.moving ? 'walk' : 'idle'; if (a.clip !== want) { a.clip = want; sk.play(want, { fade: 0.15 }); } }
    a.hp = u.hp;
    sk.update(dt);
    const x = u.x, y = u.y + 6, lift = u.lift || 0, k = 96 / pack.natH;
    c.save();
    if (u.dead) c.globalAlpha = Math.max(0, 1 - Math.max(0, (u.deadT || 0) - 1.6) / 0.8);
    c.fillStyle = 'rgba(16,30,24,0.5)'; c.beginPath(); c.ellipse(x, y - 2, 18, 6, 0, 0, Math.PI * 2); c.fill();
    if (!u.dead) {
      const col = CLS_COLOR[u.cls], pulse = 0.6 + 0.4 * Math.sin(now / 260);
      c.strokeStyle = col; c.globalAlpha = 0.55 + 0.35 * pulse; c.lineWidth = 2; c.beginPath(); c.ellipse(x, y - 2, 22, 8, 0, 0, Math.PI * 2); c.stroke(); c.globalAlpha = 1;
      if (BR() && BR().S.sel.has(u)) { c.setLineDash([5, 4]); c.globalAlpha = 0.25; c.beginPath(); c.ellipse(u.x, u.y, H.AURA_R, H.AURA_R * 0.5, 0, 0, Math.PI * 2); c.stroke(); c.setLineDash([]); c.globalAlpha = 1; }
    }
    if (u.stealth > b.t) c.globalAlpha *= 0.35;
    const flip = u.face < 0, fl = u.hitFlash > 0 ? Math.min(1, u.hitFlash * 4) : 0;
    if (fl > 0.02) {
      const SZ = 220, q = 2; if (!FLASH) FLASH = document.createElement('canvas');
      if (FLASH.width !== SZ * q) { FLASH.width = SZ * q; FLASH.height = SZ * q; }
      const o = FLASH.getContext('2d'); o.setTransform(1, 0, 0, 1, 0, 0); o.clearRect(0, 0, SZ * q, SZ * q); o.setTransform(q, 0, 0, q, 0, 0);
      sk.draw(o, SZ / 2, SZ * 0.85, { scale: k, flip });
      o.setTransform(1, 0, 0, 1, 0, 0); o.globalCompositeOperation = 'source-atop'; o.globalAlpha = fl * 0.6; o.fillStyle = '#ff5a40'; o.fillRect(0, 0, SZ * q, SZ * q); o.globalCompositeOperation = 'source-over'; o.globalAlpha = 1;
      c.drawImage(FLASH, x - SZ / 2, y - lift - SZ * 0.85, SZ, SZ);
    } else sk.draw(c, x, y - lift, { scale: k, flip });
    c.restore();
    if (!u.dead) {
      const w = 46, bx = x - w / 2, by = y - lift - 112;
      c.fillStyle = 'rgba(0,0,0,0.65)'; c.fillRect(bx - 1, by - 1, w + 2, 6);
      const f = Math.max(0, u.hp / u.maxHp); c.fillStyle = f > 0.5 ? '#6fdc6f' : f > 0.25 ? '#e8c44a' : '#e85a4a'; c.fillRect(bx, by, w * f, 4);
      c.font = 'bold 11px sans-serif'; c.textAlign = 'center'; c.lineWidth = 3; c.strokeStyle = 'rgba(0,0,0,0.75)';
      const label = `${H.HERO_NAMES[u.cls]} Lv.${b.heroPlan ? b.heroPlan.lv : 1}`;
      c.strokeText(label, x, by - 4); c.fillStyle = CLS_COLOR[u.cls]; c.fillText(label, x, by - 4);
    }
    return true;
  }
  function drawGround(c, b, vis) {
    const zs = b.zones; if (!zs || !zs.length) return;
    const t = performance.now() / 1000;
    for (const z of zs) {
      if (!vis(z.x, z.y)) continue;
      const left = z.until - b.t; if (left <= 0) continue;
      const fade = Math.min(1, left / 0.4, (b.t - (z.t0 || z.until - 99)) / 0.2 + 1);
      c.save(); c.globalAlpha = fade;
      if (z.kind === 'ice') { c.fillStyle = 'rgba(150,215,255,0.22)'; c.strokeStyle = 'rgba(200,240,255,0.8)'; ell(c, z.x, z.y, z.r); c.fill(); c.lineWidth = 2; c.stroke(); for (let i = 0; i < 10; i++) { const a = i * 0.63 + t * 0.6, rr = z.r * (0.3 + 0.6 * ((i * 37) % 10) / 10); flake(c, z.x + Math.cos(a) * rr, z.y + Math.sin(a) * rr * 0.5, 4); } }
      else if (z.kind === 'smoke') { for (let i = 0; i < 9; i++) { const a = i * 0.7 + t * 0.15, rr = z.r * 0.55 * ((i % 3) / 2 + 0.2); c.fillStyle = `rgba(120,120,125,${0.28 + 0.06 * Math.sin(t + i)})`; c.beginPath(); c.arc(z.x + Math.cos(a) * rr, z.y + Math.sin(a) * rr * 0.5 - 10, z.r * 0.42, 0, Math.PI * 2); c.fill(); } }
      else if (z.kind === 'rain') { c.strokeStyle = 'rgba(210,255,170,0.75)'; c.setLineDash([8, 6]); c.lineWidth = 2; ell(c, z.x, z.y, z.r); c.stroke(); c.setLineDash([]); c.fillStyle = 'rgba(180,255,140,0.08)'; c.fill(); }
      else if (z.kind === 'burn') { const g2 = c.createRadialGradient(z.x, z.y, 4, z.x, z.y, z.r); g2.addColorStop(0, 'rgba(255,140,40,0.35)'); g2.addColorStop(1, 'rgba(255,80,20,0)'); c.fillStyle = g2; ell(c, z.x, z.y, z.r); c.fill(); for (let i = 0; i < 6; i++) { const f = (t * 1.8 + i / 6) % 1, a = i * 1.05; c.fillStyle = `rgba(255,${150 + i * 15},50,${0.8 - f * 0.8})`; c.beginPath(); c.ellipse(z.x + Math.cos(a) * z.r * 0.5, z.y + Math.sin(a) * z.r * 0.25 - f * 20, 4, 7, 0, 0, 7); c.fill(); } }
      else if (z.kind === 'mine' && !z.done) { c.fillStyle = '#2b2b2e'; c.beginPath(); c.ellipse(z.x, z.y, 9, 5, 0, 0, 7); c.fill(); c.fillStyle = Math.sin(t * 8 + z.x) > 0 ? '#ff4030' : '#702018'; c.beginPath(); c.arc(z.x, z.y - 2, 2.5, 0, 7); c.fill(); }
      else if (z.kind === 'charge' && !z.done) { const k = Math.max(0, z.at - b.t); c.fillStyle = '#3a2a1a'; c.fillRect(z.x - 8, z.y - 14, 16, 12); c.fillStyle = '#c03020'; c.fillRect(z.x - 8, z.y - 10, 16, 3); c.font = 'bold 14px sans-serif'; c.textAlign = 'center'; c.lineWidth = 3; c.strokeStyle = '#000'; c.strokeText(k.toFixed(1), z.x, z.y - 20); c.fillStyle = '#ffcf60'; c.fillText(k.toFixed(1), z.x, z.y - 20); }
      c.restore();
    }
  }
  function drawTop(c, b, vis) {
    const t = performance.now() / 1000;
    for (const z of b.zones || []) {
      if (z.kind !== 'rain' || z.until <= b.t || !vis(z.x, z.y)) continue;
      c.save(); c.strokeStyle = 'rgba(235,255,200,0.85)'; c.lineWidth = 1.6;
      for (let i = 0; i < 14; i++) { const ph = (t * 2.4 + i * 0.37) % 1, a = i * 2.4, rr = z.r * ((i * 53 % 17) / 17), px = z.x + Math.cos(a) * rr, py = z.y + Math.sin(a) * rr * 0.5; const yy = py - 90 * (1 - ph); c.globalAlpha = Math.min(1, ph * 3); c.beginPath(); c.moveTo(px - 4, yy - 16); c.lineTo(px, yy); c.stroke(); }
      c.restore();
    }
    // targeting preview
    if (TG.slot >= 0 && b.hero && TG.mouse) {
      const h = b.hero, sk = skillOf(b, TG.slot); if (!sk) return;
      c.save(); c.strokeStyle = 'rgba(120,220,255,0.6)'; c.setLineDash([6, 5]); c.lineWidth = 1.5; ell(c, h.x, h.y, sk.range); c.stroke(); c.setLineDash([]);
      let mx = TG.mouse.x, my = TG.mouse.y; const d = Math.hypot(mx - h.x, my - h.y);
      if (d > sk.range) { mx = h.x + (mx - h.x) / d * sk.range; my = h.y + (my - h.y) / d * sk.range; }
      const R = AOE[b.heroPlan.cls * 3 + TG.slot] || 40;
      if (LINE[b.heroPlan.cls * 3 + TG.slot]) { c.strokeStyle = 'rgba(255,220,120,0.9)'; c.lineWidth = R; c.globalAlpha = 0.25; c.lineCap = 'round'; c.beginPath(); c.moveTo(h.x, h.y); c.lineTo(mx, my); c.stroke(); c.globalAlpha = 1; c.lineWidth = 2; }
      else { c.fillStyle = 'rgba(255,200,90,0.18)'; c.strokeStyle = 'rgba(255,210,110,0.95)'; c.lineWidth = 2; ell(c, mx, my, R); c.fill(); c.stroke(); }
      c.restore();
    }
  }
  const AOE = { 0: 46, 3: 30, 4: 115, 6: 50, 9: 88, 10: 130, 12: 100, 17: 125, 18: 34, 20: 34, 21: 118 };
  const LINE = { 0: 1, 3: 1, 18: 1, 20: 1 };
  function ell(c, x, y, r) { c.beginPath(); c.ellipse(x, y, r, r * 0.5, 0, 0, Math.PI * 2); }
  function flake(c, x, y, s) { c.strokeStyle = 'rgba(235,250,255,0.9)'; c.lineWidth = 1.2; c.beginPath(); for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3; c.moveTo(x - Math.cos(a) * s, y - Math.sin(a) * s); c.lineTo(x + Math.cos(a) * s, y + Math.sin(a) * s); } c.stroke(); }

  /* ================= skill VFX / SFX ================= */
  function installFx() {
    if (!window.OFFX || OFFX._hero) return; OFFX._hero = true;
    const emit = OFFX.emit, P = OFFX.prim;
    OFFX.emit = function (e) {
      if (e.k === 'hskill') return skillFx(e);
      if (e.k === 'heroSpawn') { if (P.near(e.x, e.y, 60)) { P.ring(e.x, e.y, 8, 70, CLS_COLOR[e.cls] || '#ffe08a', 0.6, 3); P.add({ n: 'light_01', c: '#fff3c0', x: e.x, y: e.y - 30, s0: 40, s1: 90, life: 0.6, add: true }); P.sparks(e.x, e.y, 10, '#ffe9a0', 120, 10); } P.play('upgrade', e.x, e.y, 0.8); return; }
      if (e.k === 'heroDown') { if (P.near(e.x, e.y, 60)) { P.puff(e.x, e.y, 6, { s0: 16, s1: 46, a: 0.6 }); P.ring(e.x, e.y, 6, 50, '#ff8070', 0.5, 2); } return; }
      if (e.k === 'heroSwap') { if (P.near(e.x, e.y, 60)) P.puff(e.x, e.y, 5, { s0: 14, s1: 40, a: 0.5 }); return; }
      if (e.k === 'heroLv') { if (P.near(e.x, e.y, 60)) { P.ring(e.x, e.y, 10, 56, '#ffe27a', 0.6, 3); P.add({ kind: 'text', text: 'LEVEL UP', c: '#ffe27a', x: e.x, y: e.y - 110, vz: 30, s0: 13, s1: 15, life: 1.1, fade: 'late' }); P.sparks(e.x, e.y - 40, 10, '#ffe27a', 110, 10); } return; }
      return emit.apply(this, arguments);
    };
    function skillFx(e) {
      const id = e.cls * 3 + e.s, x = e.x, y = e.y, tx = e.tx == null ? x : e.tx, ty = e.ty == null ? y : e.ty, col = CLS_COLOR[e.cls];
      if (e.hitS) { if (P.near(x, y, 80)) { P.add({ n: 'star_09', c: '#ffb070', x, y, s0: 40, s1: 64, life: 0.3, add: true }); P.debris(x, y, 6, '#8d8a82', 0.9); P.kick(2.5, 0.15, x, y); } P.play('hit_heavy', x, y, 1); return; }
      P.play('skill' + e.cls, x, y, 1);
      if (!P.near(x, y, 160) && !P.near(tx, ty, 160)) return;
      const a = Math.atan2(ty - y, tx - x), L = Math.hypot(tx - x, ty - y);
      const streak = (c2, w, life, delay) => P.add({ n: 'trace_01', c: c2, x: (x + tx) / 2, y: (y + ty) / 2 - 14, s0: Math.max(40, L), s1: w || 40, life: life || 0.25, add: true, r: a + Math.PI / 2, sq: 1, delay: delay || 0 });
      const burst = (bx, by, r, c2, delay) => { P.add({ n: 'circle_05', c: c2, x: bx, y: by, s0: r * 0.6, s1: r * 2, a0: 0.8, life: 0.3, add: true, delay: delay || 0 }); P.ring(bx, by, 8, r, c2, 0.4, 3); };
      const self = (c2) => { P.ring(x, y, 10, 90, c2, 0.5, 3); P.add({ n: 'light_01', c: c2, x, y: y - 40, s0: 30, s1: 80, life: 0.5, add: true }); P.sparks(x, y - 30, 8, c2, 100, 9); };
      switch (id) {
        case 0: P.puff(x, y, 4, { s0: 12, s1: 30, a: 0.5 }); streak('#ffe9a0', 50, 0.3); break;
        case 1: self('#ffd76a'); P.ring(x, y, 20, 260, '#ffe9a0', 0.7, 2); break;
        case 2: for (let i = 0; i < 3; i++) P.add({ n: 'twirl_02', c: '#fff2c0', x, y: y - 20, s0: 60, s1: 110, life: 0.35, add: true, vr: 14, delay: i * 0.3 }); break;
        case 3: streak('#d8ffb0', 30, 0.35, 0.1); P.add({ n: 'star_06', c: col, x: tx, y: ty, s0: 26, s1: 44, life: 0.3, add: true, delay: 0.12 }); break;
        case 4: for (let i = 0; i < 6; i++) P.add({ n: 'trace_01', c: '#e8ffc8', x: tx + (Math.random() - 0.5) * 100, y: ty + (Math.random() - 0.5) * 50, z: 80, vz: -260, s0: 30, s1: 20, life: 0.3, add: true, r: 0, sq: 1, delay: 0.3 + i * 0.08 }); break;
        case 5: self('#c8ffa0'); break;
        case 6: P.puff(x, y, 5, { names: ['blackSmoke00', 'blackSmoke08'], s0: 14, s1: 40, a: 0.6, fb: 'rgba(50,40,70,0.5)' }); P.puff(tx, ty, 5, { names: ['blackSmoke00', 'blackSmoke08'], s0: 14, s1: 40, a: 0.6, fb: 'rgba(50,40,70,0.5)' }); P.add({ n: 'slash_01', c: '#d8c8ff', x: tx, y: ty - 10, s0: 50, s1: 64, life: 0.25, add: true, r: 0.6, delay: 0.1 }); break;
        case 7: P.puff(x, y, 7, { names: ['blackSmoke00', 'blackSmoke08', 'blackSmoke16'], s0: 18, s1: 56, a: 0.55, fb: 'rgba(40,30,60,0.5)' }); break;
        case 8: for (let i = 0; i < 6; i++) P.add({ n: 'slash_01', c: i % 2 ? '#e6ecff' : '#b9a3ff', x: tx, y: ty - 8, s0: 40, s1: 54, life: 0.18, add: true, r: (i % 2 ? 0.8 : -0.8) + i * 0.2, delay: i * 0.12 }); break;
        case 9: streak('#ffb060', 34, 0.35); burst(tx, ty, 88, '#ffa040', 0.35); P.add({ n: 'fire_01', c: '#ff8030', x: tx, y: ty - 10, s0: 40, s1: 80, life: 0.6, add: true, delay: 0.35 }); break;
        case 10: P.ring(tx, ty, 20, 130, '#c8f0ff', 0.6, 3); P.add({ n: 'magic_05', c: '#bfe6ff', x: tx, y: ty, s0: 60, s1: 180, life: 0.7, add: true, vr: 2 }); break;
        case 11: P.add({ n: 'magic_03', c: '#9fd8ff', x, y: y - 10, s0: 40, s1: 220, life: 0.5, add: true, ease: 'out', vr: 3, delay: 0.25 }); P.ring(x, y, 10, 150, '#a8dcff', 0.5, 4, 0.25); P.kick(3, 0.2, x, y); break;
        case 12: P.puff(x, y, 4, { s0: 12, s1: 30, a: 0.5 }); burst(tx, ty, 100, '#ffcf8a', 0.32); P.debris(tx, ty, 8, '#7b5a3a', 1); break;
        case 13: self('#ff6040'); break;
        case 14: self('#ffb070'); break;
        case 15: P.add({ n: 'muzzle_01', c: '#ffe9a0', x, y: y - 30, s0: 26, s1: 34, life: 0.1, add: true, r: a + Math.PI / 2, delay: 0.15 }); streak('#fff2c0', 16, 0.2, 0.15); P.add({ n: 'star_09', c: '#ffe9a0', x: tx, y: ty, s0: 34, s1: 56, life: 0.25, add: true, delay: 0.17 }); P.play('hit_bullet', tx, ty, 1); break;
        case 16: self('#ff7aa8'); break;
        case 17: P.puff(tx, ty, 10, { s0: 30, s1: 90, a: 0.55, spread: 60, life: 1.6 }); break;
        case 18: P.puff(x, y, 4, { s0: 12, s1: 30, a: 0.5 }); streak('#bfeaff', 60, 0.3); break;
        case 19: self('#5ee0c0'); P.ring(x, y, 8, 40, '#c8fff0', 0.8, 4); break;
        case 20: streak('#d6f2ff', 22, 0.35, 0.12); break;
        case 21: P.add({ n: 'circle_02', c: '#ffb050', x: tx, y: ty, s0: 30, s1: 40, life: 0.55, add: true }); setTimeout(() => { try { P.explosion(tx, ty, 60, true); P.kick(4, 0.25, tx, ty); P.play('boom', tx, ty, 1); } catch (er) { } }, 550); break;
        case 22: P.sparks(x, y, 6, '#ffb347', 80, 8); break;
        case 23: P.sparks(tx, ty, 8, '#ff6030', 90, 9); break;
      }
    }
  }

  /* ================= bottom-right panel ================= */
  const CSS = `
#ofh-panel{position:absolute;right:10px;bottom:10px;z-index:6;display:flex;gap:8px;align-items:flex-end;pointer-events:auto;user-select:none;font:12px/1.25 system-ui,sans-serif;color:#f4ecd8}
#ofh-panel.hide{display:none}
#ofh-panel .pt{position:relative;width:64px;height:64px;border-radius:10px;overflow:hidden;border:2px solid var(--c,#ffd76a);background:#1c1a17;cursor:pointer;box-shadow:0 2px 8px #0008}
#ofh-panel .pt img{width:100%;height:100%;object-fit:cover;display:block}
#ofh-panel .pt.dead img{filter:grayscale(1) brightness(.55)}
#ofh-panel .pt .tm{position:absolute;inset:0;display:none;align-items:center;justify-content:center;font:bold 20px system-ui;color:#fff;text-shadow:0 1px 3px #000}
#ofh-panel .pt.dead .tm{display:flex}
#ofh-panel .pt .lv{position:absolute;left:0;bottom:0;background:#000b;color:#ffe27a;font:bold 11px system-ui;padding:1px 5px;border-top-right-radius:6px}
#ofh-panel .pt .bang{position:absolute;right:2px;top:2px;background:#e8463a;color:#fff;border-radius:9px;font:bold 11px system-ui;min-width:16px;height:16px;text-align:center;line-height:16px;display:none}
#ofh-panel .pt .bang.on{display:block;animation:ofhPulse 1s infinite}
#ofh-panel .bars{width:196px;display:flex;flex-direction:column;gap:3px}
#ofh-panel .nm{font-weight:700;text-shadow:0 1px 2px #000;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#ofh-panel .bar{height:7px;background:#000a;border-radius:4px;overflow:hidden;border:1px solid #0006}
#ofh-panel .bar i{display:block;height:100%;width:0;background:#6fdc6f;transition:width .2s}
#ofh-panel .bar.xp i{background:#7fb6ff}
#ofh-panel .sks{display:flex;gap:5px;margin-top:2px}
#ofh-panel .sk{position:relative;width:44px;height:44px;border-radius:8px;border:2px solid #6d5b3a;background:linear-gradient(#3b3326,#241f18);color:#fff;font:bold 15px system-ui;cursor:pointer;padding:0;overflow:hidden}
#ofh-panel .sk.lock{opacity:.45}
#ofh-panel .sk.tg{border-color:#7fe0ff;box-shadow:0 0 0 2px #7fe0ff88}
#ofh-panel .sk .ic{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:10px;line-height:1.05;padding:12px 2px 2px;word-break:keep-all;text-align:center;font-weight:600;color:#f1e3c2}
#ofh-panel .sk .k{position:absolute;left:3px;top:1px;font:bold 11px system-ui;color:#ffe27a;text-shadow:0 1px 2px #000}
#ofh-panel .sk .r{position:absolute;right:3px;bottom:1px;font:bold 10px system-ui;color:#cfe8ff}
#ofh-panel .sk .cd{position:absolute;inset:0;background:conic-gradient(#000b var(--a,0deg),transparent 0);display:flex;align-items:center;justify-content:center;font:bold 14px system-ui;color:#fff;text-shadow:0 1px 2px #000}
#ofh-panel .sk .plus{position:absolute;right:-1px;top:-1px;width:17px;height:17px;border-radius:50%;background:#3fbf5a;color:#fff;font:bold 13px/17px system-ui;text-align:center;display:none;z-index:2}
#ofh-panel .sk .plus.on{display:block;animation:ofhPulse 1s infinite}
#ofh-panel .au{height:44px;min-width:46px;white-space:nowrap;border-radius:8px;border:2px solid #6d5b3a;background:#241f18;color:#ffe27a;font:bold 11px system-ui;cursor:pointer;padding:0 5px}
#ofh-panel .au.off{color:#9fd8ff}
#ofh-panel .lockchip{background:#1c1a17e8;border:1px solid #6d5b3a;border-radius:10px;padding:7px 10px;cursor:pointer;box-shadow:0 2px 8px #0008}
@keyframes ofhPulse{50%{transform:scale(1.15)}}
#ofh-win{position:fixed;inset:0;z-index:9000;background:#0009;display:none;align-items:center;justify-content:center;font:13px/1.45 system-ui,sans-serif;color:#2a2117}
#ofh-win.open{display:flex}
#ofh-win .box{width:min(860px,96vw);max-height:92vh;overflow:auto;background:#f6ecd6;border:3px solid #6d5232;border-radius:14px;box-shadow:0 10px 40px #000a;padding:14px 16px}
#ofh-win .hd{display:flex;align-items:center;gap:8px;margin-bottom:8px}
#ofh-win .hd b{font-size:17px;flex:1}
#ofh-win .tabs button,#ofh-win .x{border:1px solid #8a6a40;background:#ead9b6;border-radius:8px;padding:4px 10px;cursor:pointer;font:600 13px system-ui;color:#3a2a18}
#ofh-win .tabs button[aria-pressed=true]{background:#6d5232;color:#fff3dc}
#ofh-win .grid{display:grid;grid-template-columns:repeat(8,minmax(0,1fr));gap:6px;margin-bottom:10px}
#ofh-win .card{border:2px solid #b89a6a;border-radius:10px;background:#fffaf0;padding:3px;text-align:center;cursor:pointer;position:relative;font-size:11px}
#ofh-win .card img{width:100%;aspect-ratio:1;object-fit:cover;border-radius:7px;display:block}
#ofh-win .card.sel{border-color:#d08a1a;box-shadow:0 0 0 2px #f1b44a}
#ofh-win .card.on::after{content:'출전';position:absolute;left:4px;top:4px;background:#3fbf5a;color:#fff;font:bold 10px system-ui;padding:1px 5px;border-radius:6px}
#ofh-win .card.lock img{filter:grayscale(1) brightness(.6)}
#ofh-win .card .pp{position:absolute;right:4px;top:4px;background:#e8463a;color:#fff;border-radius:8px;font:bold 10px system-ui;padding:0 5px}
#ofh-win .det{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.05fr);gap:12px}
#ofh-win .stg{position:relative;min-height:330px;border-radius:12px;border:2px solid #b89a6a;overflow:hidden;background:linear-gradient(#cfe3f0 0%,#e9efe0 55%,#93b073 100%)}
#ofh-win .stg canvas{position:absolute;inset:0;width:100%;height:100%}
#ofh-win .stn{position:absolute;left:10px;top:8px;text-shadow:0 1px 0 #fff8}#ofh-win .stn b{display:block;font-size:18px}#ofh-win .stn span{font-size:12px;color:#5b4a33}
#ofh-win .stm{position:absolute;left:8px;bottom:8px;display:flex;gap:4px;flex-wrap:wrap}#ofh-win .stm button{border:1px solid #6d5232;background:#fffaf0d9;border-radius:7px;padding:2px 7px;font:600 11px system-ui;color:#3a2a18;cursor:pointer}
#ofh-win .skr{cursor:pointer}#ofh-win .skr.pv{border-color:#d08a1a;background:#fff4dc}#ofh-win .skr .kk small{display:block;font-size:9px;color:#b08a50}
#ofh-win .det img.big{width:150px;height:150px;object-fit:cover;border-radius:12px;border:2px solid #b89a6a}
#ofh-win .stat{display:grid;grid-template-columns:auto 1fr;gap:2px 10px;font-size:12px;margin-top:6px}
#ofh-win .skr{display:grid;grid-template-columns:30px 1fr auto;gap:8px;align-items:center;border:1px solid #d6bf94;border-radius:9px;background:#fffaf0;padding:6px 8px;margin-bottom:6px}
#ofh-win .skr .kk{font:bold 16px system-ui;color:#8a5a12;text-align:center}
#ofh-win .pips{display:inline-flex;gap:2px;vertical-align:middle;margin-left:6px}
#ofh-win .pips i{width:7px;height:7px;border-radius:2px;background:#d8c7a4}
#ofh-win .pips i.on{background:#d08a1a}
#ofh-win .btn{border:1px solid #6d5232;background:#6d5232;color:#fff3dc;border-radius:8px;padding:5px 10px;cursor:pointer;font:600 12px system-ui}
#ofh-win .btn[disabled]{opacity:.45;cursor:default}
#ofh-win .btn.alt{background:#ead9b6;color:#3a2a18}
#ofh-win .guide h4{margin:10px 0 3px;font-size:14px;color:#6d4512}
#ofh-win .guide p,#ofh-win .guide li{margin:2px 0}
#ofh-win kbd{border:1px solid #8a6a40;border-bottom-width:2px;border-radius:4px;padding:0 4px;background:#fffaf0;font:600 11px system-ui}
@media (max-width:640px){#ofh-win .grid{grid-template-columns:repeat(4,minmax(0,1fr))}#ofh-win .det{grid-template-columns:1fr}#ofh-win .stg{min-height:260px}#ofh-panel .bars{width:110px}#ofh-panel .sk{width:40px;height:40px}}
`;
  const UI = { ready: false, dirty: true, el: null, t: 0 };
  function buildPanel() {
    const br = BR(); if (!br || !br.S.root || UI.el) return;
    if (!document.getElementById('ofh-css')) { const st = document.createElement('style'); st.id = 'ofh-css'; st.textContent = CSS; document.head.append(st); }
    const el = document.createElement('div'); el.id = 'ofh-panel';
    el.innerHTML = `<div class="lockchip" style="display:none"></div>
      <div class="pt" title="영웅 정보 (우클릭/길게 누르기) · C: 영웅 카메라"><img alt=""><span class="tm"></span><span class="lv"></span><span class="bang"></span></div>
      <div class="bars"><div class="nm"></div><div class="bar hp"><i></i></div><div class="bar xp"><i></i></div>
      <div class="sks">${[0, 1, 2].map(i => `<button type="button" class="sk" data-s="${i}"><span class="ic"></span><span class="k">${KEYS[i]}</span><span class="r"></span><span class="cd"></span><span class="plus" data-p="${i}">+</span></button>`).join('')}<button type="button" class="au" title="R: 자동/수동 시전"></button></div></div>`;
    br.S.root.append(el); UI.el = el;
    const q = s => el.querySelector(s);
    UI.n = { chip: q('.lockchip'), pt: q('.pt'), img: q('.pt img'), tm: q('.tm'), lv: q('.lv'), bang: q('.bang'), nm: q('.nm'), hp: q('.bar.hp i'), xp: q('.bar.xp i'), sks: [...el.querySelectorAll('.sk')], au: q('.au'), bars: q('.bars') };
    el.addEventListener('mousedown', e => e.stopPropagation());
    el.addEventListener('touchstart', e => e.stopPropagation(), { passive: true });
    el.addEventListener('click', e => {
      e.stopPropagation();
      const p = e.target.closest('.plus'); if (p) { const b = RT.b; if (b && b.heroPlan) spend(b.heroPlan.cls, +p.dataset.p); return; }
      const sk = e.target.closest('.sk'); if (sk) { press(+sk.dataset.s); return; }
      if (e.target.closest('.au')) { setAuto(!(data().auto !== false)); return; }
      if (e.target.closest('.pt')) { focusHero(); return; }
      if (e.target.closest('.lockchip')) { WIN.open('guide'); }
    });
    UI.n.pt.addEventListener('contextmenu', e => { e.preventDefault(); WIN.open(); });
    UI.n.pt.addEventListener('dblclick', e => { e.preventDefault(); WIN.open(); });
    let lp = null; UI.n.pt.addEventListener('touchstart', () => { lp = setTimeout(() => { lp = null; WIN.open(); }, 550); }, { passive: true });
    UI.n.pt.addEventListener('touchend', () => { if (lp) clearTimeout(lp); });
    for (const b of UI.n.sks) b.title = '';
    UI.ready = true; bindCanvas();
  }
  function updatePanel() {
    const g = G(), br = BR(); if (!g || !br || !UI.el) return;
    const n = UI.n, d = data(g), b = RT.b && br.S.battle === RT.b ? RT.b : null;
    const show = br.on;
    UI.el.classList.toggle('hide', !show); if (!show) return;
    const open = systemOpen(g);
    n.chip.style.display = open ? 'none' : ''; n.pt.style.display = open ? '' : 'none'; n.bars.style.display = open ? '' : 'none';
    if (!open) { const t = `🔒 영웅 · 웨이브 ${UNLOCK_WAVE} 도달 시 해금 (현재 ${wave(g)})`; if (n.chip.textContent !== t) n.chip.textContent = t; return; }
    const c = b && b.heroPlan ? b.heroPlan.cls : pickDefault(g, d); if (c < 0) return;
    const src = PORTRAIT(c); if (n.img.dataset.src !== src) { n.img.src = src; n.img.dataset.src = src; n.pt.style.setProperty('--c', CLS_COLOR[c]); }
    const h = b && b.hero, dead = !!(b && b.heroPlan && !h);
    n.pt.classList.toggle('dead', dead);
    if (dead) { const left = Math.max(0, (b.heroRespawnAt || 0) - b.t); n.tm.textContent = isFinite(left) ? Math.ceil(left) : ''; }
    const L = d.lv[c], cap = lvCap(g), pts = pointsLeft(d, c);
    n.lv.textContent = 'Lv.' + L; n.bang.textContent = pts; n.bang.classList.toggle('on', pts > 0);
    const nm = `${H.HERO_NAMES[c]} · ${CLS_NAME[c]}${L >= cap && L < MAX_LV ? ' · 레벨 제한' : ''}`; if (n.nm.textContent !== nm) n.nm.textContent = nm;
    n.hp.style.width = (h ? Math.max(0, h.hp / h.maxHp) * 100 : 0) + '%';
    n.xp.style.width = (L >= MAX_LV ? 100 : Math.min(100, d.xp[c] / xpNeed(L) * 100)) + '%';
    n.bars.title = `경험치 ${fmt(d.xp[c])} / ${fmt(xpNeed(L))}`;
    for (let i = 0; i < 3; i++) {
      const el = n.sks[i], sk = H.SK[c][i], r = d.sk[c][i];
      const ic = el.querySelector('.ic'); if (ic.textContent !== sk.n) ic.textContent = sk.n;
      el.querySelector('.r').textContent = r ? r : '';
      el.classList.toggle('lock', r < 1); el.classList.toggle('tg', TG.slot === i);
      const cd = b ? b.heroCd[i] : 0, full = sk.cd * H.cdMul(r);
      const cdel = el.querySelector('.cd'); cdel.style.setProperty('--a', (cd > 0 ? cd / full * 360 : 0) + 'deg'); cdel.textContent = cd > 0 ? Math.ceil(cd) : '';
      el.querySelector('.plus').classList.toggle('on', pts > 0 && r < MAX_RANK);
      const tip = `${KEYS[i]} ${sk.n} (Lv.${r}/${MAX_RANK}) · 재사용 ${full.toFixed(1)}초\n${sk.d}${r < 1 ? '\n※ + 를 눌러 스킬을 배우세요' : ''}`; if (el.title !== tip) el.title = tip;
    }
    const au = d.auto !== false, t = au ? 'R 자동' : 'R 수동'; if (n.au.textContent !== t) { n.au.textContent = t; n.au.classList.toggle('off', !au); }
  }

  /* ================= hero window ================= */
  const WIN = {
    el: null, tab: 'hero', pick: -1,
    open(tab) { this.build(); this.tab = tab || 'hero'; const g = G(), d = data(g); this.pick = d ? Math.max(0, pickDefault(g, d)) : 0; this.el.classList.add('open'); this.render(); },
    close() { if (this.el) this.el.classList.remove('open'); },
    build() {
      if (this.el) return;
      if (!document.getElementById('ofh-css')) { const st = document.createElement('style'); st.id = 'ofh-css'; st.textContent = CSS; document.head.append(st); }
      const el = document.createElement('div'); el.id = 'ofh-win'; el.innerHTML = '<div class="box"></div>'; document.body.append(el); this.el = el;
      el.addEventListener('click', e => {
        if (e.target === el || e.target.closest('.x')) return this.close();
        const t = e.target.closest('[data-tab]'); if (t) { this.tab = t.dataset.tab; return this.render(); }
        const c = e.target.closest('.card'); if (c) { this.pick = +c.dataset.c; this.tab = 'hero'; return this.render(); }
        const mo = e.target.closest('[data-mo]'); if (mo) { if (this.stage) this.stage.motion(mo.dataset.mo); return; }
        const a = e.target.closest('[data-act]');
        if (!a) { const pv = e.target.closest('[data-pv]'); if (pv && this.stage) { this.stage.skill(+pv.dataset.pv); this.el.querySelectorAll('.skr').forEach(r => r.classList.toggle('pv', r === pv)); } return; }
        const act = a.dataset.act;
        if (act === 'deploy') deploy(this.pick);
        else if (act === 'spend') spend(this.pick, +a.dataset.s);
        else if (act === 'auto') setAuto(!(data().auto !== false));
        this.render();
      });
      window.addEventListener('keydown', e => { if (e.key === 'Escape' && this.el.classList.contains('open')) { this.close(); e.stopImmediatePropagation(); } }, true);
    },
    render() {
      const g = G(), d = data(g); if (!g || !d) return;
      const box = this.el.querySelector('.box');
      if (!box.dataset.built) {
        box.dataset.built = 1;
        box.innerHTML = `<div class="hd"><b>영웅</b><div class="tabs" style="display:flex;gap:6px"><button data-tab="hero">영웅</button><button data-tab="guide">영웅 안내</button></div><button class="x" type="button">닫기</button></div>
          <div class="grid"></div><div class="gd"></div>
          <div class="det"><div class="stg"><canvas></canvas><div class="stn"></div><div class="stm">${[['idle', '대기'], ['walk', '걷기'], ['attack', '공격'], ['combo', '연속 공격'], ['hit', '피격'], ['victory', '승리'], ['death', '쓰러짐']].map(([k, n]) => `<button type="button" data-mo="${k}">${n}</button>`).join('')}</div></div><div class="hinfo"></div></div>`;
        if (window.OFHeroShow && window.SkeletonMotion) this.stage = OFHeroShow.stage(box.querySelector('.stg canvas'), {});
      }
      const hero = this.tab === 'hero';
      box.querySelectorAll('[data-tab]').forEach(b => b.setAttribute('aria-pressed', b.dataset.tab === this.tab));
      box.querySelector('.grid').style.display = hero ? '' : 'none'; box.querySelector('.det').style.display = hero ? '' : 'none';
      const gd = box.querySelector('.gd'); gd.style.display = hero ? 'none' : ''; if (!hero) { gd.innerHTML = this.guide(g); return; }
      const parts = this.hero(g, d);
      box.querySelector('.grid').innerHTML = parts.cards; box.querySelector('.hinfo').innerHTML = parts.info;
      box.querySelector('.stn').innerHTML = `<b>${H.HERO_NAMES[this.pick]}</b><span>${H.HERO_TITLES[this.pick]} · ${CLS_NAME[this.pick]} 영웅</span>`;
      if (this.stage && this.stage.cls !== this.pick) this.stage.setHero(this.pick);
    },
    hero(g, d) {
      const cards = [0, 1, 2, 3, 4, 5, 6, 7].map(i => { const op = heroOpen(g, i), pts = op ? pointsLeft(d, i) : 0; return `<div class="card${this.pick === i ? ' sel' : ''}${op ? '' : ' lock'}${d.sel === i && op ? ' on' : ''}" data-c="${i}"><img src="${PORTRAIT(i)}" alt=""><div><b>${H.HERO_NAMES[i]}</b></div><div>${CLS_NAME[i]} ${op ? 'Lv.' + d.lv[i] : '🔒'}</div>${pts > 0 ? `<span class="pp">+${pts}</span>` : ''}</div>`; }).join('');
      const c = this.pick, op = heroOpen(g, c), L = d.lv[c], cap = lvCap(g), pts = pointsLeft(d, c);
      const k = KF().stats ? KF().stats(c, g.f[c]) : null, p = op && k ? plan(g, c) : null;
      const lockWhy = !systemOpen(g) ? `웨이브 ${UNLOCK_WAVE} 도달 시 영웅 시스템이 열립니다 (현재 웨이브 ${wave(g)})` : `${CLS_NAME[c]} 병과(훈련소)를 해금하면 함께 합류합니다`;
      const au = d.auto !== false, aura = H.AURA[c];
      const skills = H.SK[c].map((s, i) => { const r = d.sk[c][i]; return `<div class="skr" data-pv="${i}" title="눌러서 스킬 미리보기"><div class="kk">${KEYS[i]}<small>▶</small></div><div><b>${s.n}</b><span class="pips">${Array.from({ length: MAX_RANK }, (_, j) => `<i class="${j < r ? 'on' : ''}"></i>`).join('')}</span><div class="small">${s.d}</div><div class="small" style="color:#7a6648">재사용 ${(s.cd * H.cdMul(Math.max(1, r))).toFixed(1)}초${s.range ? ` · 사거리 ${s.range}` : ''} · 랭크당 피해 +12%, 재사용 -2.5%, 지속 +5%</div></div><button class="btn" data-act="spend" data-s="${i}" ${op && pts > 0 && r < MAX_RANK ? '' : 'disabled'}>${r ? '강화' : '배우기'}</button></div>`; }).join('');
      return { cards, info: `<div>${op ? `<div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center"><b style="font-size:15px">Lv.${L}</b><span class="small">/ 현재 최대 ${cap} (웨이브 10 점령마다 +1, 최대 ${MAX_LV})</span><span style="flex:1"></span>
        <button class="btn" data-act="deploy" ${d.sel === c ? 'disabled' : ''}>${d.sel === c ? '출전 중' : '출전'}</button><button class="btn alt" data-act="auto">스킬 ${au ? '자동' : '수동'} 시전 (R)</button></div>
        <div class="small">경험치 ${fmt(d.xp[c])} / ${fmt(xpNeed(L))}${L >= cap && L < MAX_LV ? ' · 레벨 제한 도달' : ''} · 남은 스킬 포인트 <b>${pts}</b></div>
        ${p ? `<div class="stat"><span>공격력</span><b>${fmt(p.atk)}</b><span>체력</span><b>${fmt(p.hp)}</b><span>오라</span><b>${aura.n} · ${aura.d} +${(H.auraVal(c, L) * 100).toFixed(1)}% (반경 ${H.AURA_R})</b></div>` : ''}`
        : `<p style="background:#fff3d6;border:1px solid #d6b06a;border-radius:8px;padding:8px">🔒 ${lockWhy}</p>`}
        <div style="margin-top:8px">${skills}</div></div>` };
    },
    guide(g) {
      return `<div class="guide">
      <h4>영웅은 언제 나오나요?</h4>
      <ul><li><b>웨이브 ${UNLOCK_WAVE}</b>에 도달하면 영웅 시스템이 열립니다. (현재 웨이브 ${wave(g)})</li>
      <li>영웅은 병과마다 1명씩 총 8명입니다. 해당 <b>병과를 해금</b>하면 그 병과의 영웅도 합류합니다.</li>
      <li>전투에는 <b>영웅 1명</b>만 출전합니다. 영웅 창에서 바꾸면 현재 영웅이 물러나고, 새 영웅이 <b>20초 뒤</b> 본진에 도착합니다.</li></ul>
      <h4>조작</h4>
      <ul><li><kbd>Q</kbd> <kbd>W</kbd> <kbd>E</kbd> 스킬 사용 — 부대를 선택하고 있어도 항상 영웅 스킬이 나가며 선택은 그대로 유지됩니다.</li>
      <li>지점·대상이 필요한 스킬은 키를 누른 뒤 전장을 클릭(모바일은 탭)합니다. 같은 키를 한 번 더 누르면 마우스 위치에 바로 사용합니다. 우클릭/<kbd>Esc</kbd>로 취소.</li>
      <li><kbd>R</kbd> 스킬 자동/수동 전환 · <kbd>C</kbd> 영웅 카메라 (두 번 누르면 영웅만 선택) · 적진 카메라는 <kbd>T</kbd>로 바뀌었습니다.</li>
      <li>우측 하단 초상화를 우클릭(모바일은 길게 누르기)하면 이 창이 열립니다.</li>
      <li>영웅도 일반 병사처럼 선택·이동·공격 명령을 내릴 수 있습니다.</li></ul>
      <h4>자동 vs 수동</h4>
      <ul><li>자동 시전도 쓸 만하지만, 직접 타이밍과 위치를 잡으면 더 강합니다. (자동은 수동의 약 70~80% 효율)</li>
      <li>영웅은 군대를 돕는 존재입니다. 혼자서 웨이브를 밀 만큼 강하지는 않습니다.</li></ul>
      <h4>성장</h4>
      <ul><li>전투 중 처치·시설 파괴·거점 점령·웨이브 승리로 경험치를 얻습니다. 영웅이 직접 처치하면 2배.</li>
      <li>출전하지 않은 (해금된) 영웅도 경험치를 50% 받습니다.</li>
      <li>레벨 제한: 웨이브 10 점령마다 +1, 최대 Lv.${MAX_LV}. 레벨마다 스킬 포인트 1개 → 스킬 하나를 배우거나 강화 (스킬당 최대 ${MAX_RANK}).</li>
      <li>영웅 기본 능력치는 해당 병과의 강화·장비를 따라갑니다. 레벨당 공격 +4%, 체력 +5%, 오라 +4%.</li>
      <li>영웅이 쓰러지면 레벨에 따라 20~40초 뒤 본진에서 부활합니다.</li>
      <li><b>환생하면 영웅 레벨·스킬은 초기화</b>됩니다.</li></ul></div>`;
    }
  };

  /* ================= frame + game hooks ================= */
  function frame() {
    requestAnimationFrame(frame);
    const g = G(), br = BR(); if (!g || !br) return;
    if (!UI.el && br.S.root) buildPanel();
    installFx();
    const b = RT.b; const now = performance.now();
    if (b && br.S.battle === b && b.heroPlan) {
      if (now - RT.xpT > 500) { RT.xpT = now; tickXp(g, b, false); }
      if (now - RT.refreshT > 2000) { RT.refreshT = now; refresh(g, b); }
      if (TG.slot >= 0 && (!b.hero || b.heroCd[TG.slot] > 0)) TG.slot = -1;
    }
    if (now - UI.t > 120) { UI.t = now; try { updatePanel(); } catch (e) { if (!UI.err) { UI.err = 1; console.warn('[hero] ui', e); } } }
    if (WIN.el && WIN.el.classList.contains('open') && now - (WIN.t || 0) > 1000) { WIN.t = now; if (!WIN.el.querySelector('.hinfo:hover, .grid:hover') || UI.dirty) { WIN.render(); UI.dirty = false; } }
    // first time the system opens: show the guide once
    const d = g.heroes114;
    if (systemOpen(g) && UI.ready && (!d || !d.tut) && br.on && br.battleView()) { const dd = data(g); dd.tut = 1; save(); WIN.open('guide'); }
  }
  function installGame() {
    const K = KF(); if (!K.Game || K.Game.prototype._hero114) return !!(K.Game);
    const P = K.Game.prototype; P._hero114 = true;
    const rb = P.rebirth;
    P.rebirth = function () { const ok = rb.apply(this, arguments); if (ok) { delete this.heroes114; RT.respawnLeft = 0; } return ok; };
    // expedition rewards grow with progress (capped well below front-line supply)
    const rw = P.reward;
    P.reward = function (r, source) {
      if (source === '원정대' && r) {
        const pw = this.progressWave || this.wave || 1, m = Math.min(10, 1 + Math.sqrt(Math.max(0, pw - 20)) / 4);
        if (m > 1.001) {
          const c = this.expCarry114 || (this.expCarry114 = {}), o = {};
          for (const k of Object.keys(r)) { const v = (r[k] || 0) * m + (c[k] || 0); o[k] = Math.floor(v); c[k] = v - o[k]; }
          r = o;
        }
      }
      return rw.call(this, r, source);
    };
    return true;
  }
  function expMul(g) { const pw = g.progressWave || g.wave || 1; return Math.min(10, 1 + Math.sqrt(Math.max(0, pw - 20)) / 4); }
  (function boot() { if (!installGame()) return setTimeout(boot, 200); requestAnimationFrame(frame); })();

  window.KF_HERO = { onBattle, onEnd, drawHero, drawGround, drawTop, key, press, castAt, spend, deploy, setAuto, data, plan, lvCap, xpNeed, expMul, open: t => WIN.open(t), close: () => WIN.close(), RT, TG, UNLOCK_WAVE };
})();
