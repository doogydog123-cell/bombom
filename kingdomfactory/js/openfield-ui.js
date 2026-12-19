/* Kingdom Factory v0.11 — Open-field RTS renderer + controls (standalone test build) */
(function () {
  'use strict';
  const { T, TER, Battle, genTerrain, groupOf, stageOf, PRODUCTION } = OF;
  const $ = id => document.getElementById(id);
  const cv = $('view'), cx = cv.getContext('2d');
  const mm = $('minimap'), mx = mm.getContext('2d');
  let dpr = 1, VW = 0, VH = 0;

  const state = {
    wave: 1, battle: null, terrain: null, terrainImg: null, layerImg: null, miniImg: null,
    cam: { x: 0, y: 0 }, keys: {}, speed: 1, paused: false, sel: new Set(), groups: {}, amode: false,
    drag: null, markers: [], log: [], opts: { allUnlocked: false, growth: 1 }, fps: 60, lastTap: {}, touch: null
  };

  /* ================= setup ================= */
  function resize() {
    dpr = Math.min(2, window.devicePixelRatio || 1);
    VW = cv.clientWidth; VH = cv.clientHeight;
    cv.width = Math.round(VW * dpr); cv.height = Math.round(VH * dpr);
    clampCam();
  }
  window.addEventListener('resize', resize);

  function start(wave) {
    state.wave = Math.max(1, Math.min(1500, wave));
    const g = groupOf(state.wave);
    if (!state.terrain || state.terrain.group !== g) {
      state.terrain = genTerrain(g);
      state.terrainImg = OFRender.renderTerrain(state.terrain);
      state.miniImg = OFRender.renderMini(state.terrain);
    }
    state.battle = new Battle(state.wave, { terrain: state.terrain, allUnlocked: state.opts.allUnlocked, growth: state.opts.growth });
    state.layerImg = OFRender.renderLayer(state.battle, state.terrainImg);
    state.sel.clear(); state.groups = {}; state.markers = []; state.log = []; state.amode = false;
    state.logIndex = 0;
    $('result').classList.add('hidden');
    const b = state.battle;
    centerOn(b.allyHQ.cx + (b.enemyHQ.cx - b.allyHQ.cx) * 0.15, b.allyHQ.cy + (b.enemyHQ.cy - b.allyHQ.cy) * 0.15);
    pushLog(`W${b.wave} ${b.hell ? 'HELL ' : ''}· 제${b.group}전장 ${b.map.themeName} — ${stageText(b)}`, b.hell ? 'hell' : '');
    updateHud(true);
  }
  function stageText(b) {
    return ['소규모 야영지', '목책과 궁수 배치', '방어 진지 확장 · 함정', '석벽과 다중 방어선', '완성된 요새 · 적 지휘관'][b.stage - 1];
  }

  /* ================= camera ================= */
  function clampCam() {
    const b = state.battle; if (!b) return;
    const W = b.W, H = b.H;
    state.cam.x = W <= VW ? (W - VW) / 2 : Math.max(0, Math.min(W - VW, state.cam.x));
    state.cam.y = H <= VH ? (H - VH) / 2 : Math.max(0, Math.min(H - VH, state.cam.y));
  }
  function centerOn(x, y) { state.cam.x = x - VW / 2; state.cam.y = y - VH / 2; clampCam(); }
  const toWorld = (sx, sy) => ({ x: sx + state.cam.x, y: sy + state.cam.y });

  function draw(now) {
    const b = state.battle; if (!b) return;
    const view = { now, dpr, VW, VH, cam: state.cam, sel: state.sel, markers: state.markers, amode: state.amode, drag: state.drag, layerImg: state.layerImg, miniImg: state.miniImg };
    let fxo = null;
    if (window.OFFX) { OFFX.update(1 / 60); OFFX.setView(view.cam.x, view.cam.y, view.VW, view.VH); const o = OFFX.offset(); if (o.x || o.y) view.cam = { x: view.cam.x + o.x, y: view.cam.y + o.y }; fxo = { fxGround: (c, v) => OFFX.draw(c, 0, v), fxTop: (c, v) => OFFX.draw(c, 1, v), newFx: OFFX.stats.images ? { die: 1, collapse: 1, boom: 1, burst: 1, spike: 1 } : null }; }
    OFRender.drawWorld(cx, b, view, fxo);
    view.cam = state.cam; state.markers = view.markers;
    state.mini = OFRender.drawMini(mm, b, view) || state.mini;
  }

  /* ================= HUD ================= */
  function pushLog(text, cls) { state.log.unshift({ text, cls: cls || '', t: performance.now() }); state.log.length = Math.min(state.log.length, 5); renderLog(); }
  function renderLog() { $('log').innerHTML = state.log.map(l => `<div class="${l.cls}">${l.text}</div>`).join(''); }
  let hudTick = 0;
  function updateHud(force) {
    const b = state.battle; if (!b) return;
    if (!force && performance.now() - hudTick < 200) return; hudTick = performance.now();
    const s = b.summary();
    $('waveTitle').innerHTML = `W${b.wave} ${b.hell ? '<span class="hell">HELL</span>' : ''}<small>제${b.group}전장 · ${b.map.themeName} · ${b.stage}/5</small>`;
    const mm2 = Math.floor(b.t / 60), ss = Math.floor(b.t % 60);
    $('timeV').textContent = `${mm2}:${String(ss).padStart(2, '0')}`;
    $('allyV').textContent = `${s.ally}/${b.ally.cap}`;
    $('enemyV').textContent = s.enemy;
    $('prodV').textContent = s.prod;
    const f = s.hqMax ? s.hqHp / s.hqMax : 0;
    $('hqBar').style.width = (f * 100).toFixed(1) + '%';
    $('hqV').textContent = s.hqHp > 0 ? `${Math.ceil(s.hqHp)}` : (b.enemyLeft ? `파괴 · 잔존 ${b.enemyLeft}` : '파괴');
    $('cmdV').textContent = b.commander ? (b.commander.dead ? '처치' : '생존') : '-';
    $('cmdBox').style.display = b.hell ? '' : 'none';
    const army = b.army;
    $('armyV').textContent = army.state === 'gather' ? `집결 중 ${army.auto || 0}/${army.threshold || 0}` : '진격 중';
    $('speedB').textContent = '×' + state.speed;
    $('pauseB').textContent = state.paused ? '▶' : '❚❚';
    // selection panel
    const sel = [...state.sel].filter(u => !u.dead); if (sel.length !== state.sel.size) state.sel = new Set(sel);
    if (!sel.length) $('selInfo').textContent = '병력 선택: 드래그 / 클릭 (F: 전체)';
    else { const cnt = {}; sel.forEach(u => cnt[u.name] = (cnt[u.name] || 0) + 1); const ord = sel[0].order ? sel[0].order.type : 'auto'; $('selInfo').textContent = `선택 ${sel.length}기 · ` + Object.entries(cnt).map(([k, v]) => `${k} ${v}`).join(' · ') + ` · ${({ auto: '자동', move: '이동', amove: '공격이동', attack: '집중공격', hold: '정지', idle: '대기' })[ord] || ord}`; }
    $('fpsV').textContent = state.fps.toFixed(0) + 'fps';
    // events
    while (b.events.length > (state.logIndex || 0)) {
      const e = b.events[state.logIndex++];
      if (e.k === 'destroy' && (PRODUCTION[e.kind] || e.kind === 'tower' || e.kind === 'gate' || e.kind === 'woodgate')) pushLog(`${e.name} 파괴!`, PRODUCTION[e.kind] ? 'good' : '');
      if (e.k === 'hq') pushLog('적 본진 파괴! 신규 생산 중단 — 잔존 병력 소탕', 'good');
    }
    if (b.commander && b.commander.dead && !state.cmdLogged) { state.cmdLogged = true; pushLog('적 지휘관 처치! 군단 버프 해제', 'good'); }
    if (b.result && $('result').classList.contains('hidden')) showResult();
  }
  function showResult() {
    const b = state.battle, r = b.result, s = b.stats;
    $('resultTitle').textContent = r.win ? (b.hell ? 'HELL 정복!' : '정복 완료!') : '패배';
    $('resultTitle').className = r.win ? 'win' : 'lose';
    $('resultBody').innerHTML = `W${b.wave} · ${Math.floor(r.t / 60)}분 ${Math.floor(r.t % 60)}초<br>처치 ${s.kills} · 손실 ${s.losses} · 시설 파괴 ${s.structs}` + (r.win && b.hell ? '<br><b>다음 웨이브부터 새로운 전장!</b>' : '');
    $('nextB').style.display = r.win ? '' : 'none';
    $('result').classList.remove('hidden');
  }

  /* ================= input ================= */
  function selectedUnits() { return [...state.sel].filter(u => !u.dead); }
  function unitAtScreen(sx, sy, team) {
    const p = toWorld(sx, sy); let best = null, bd = 18 * 18;
    for (const u of state.battle.units) { if (u.dead || (team != null && u.team !== team)) continue; const d = (u.x - p.x) ** 2 + (u.y - (p.y + 4)) ** 2; if (d < Math.max(bd, (u.r + 6) ** 2) && d < bd + 200) { bd = d; best = u; } }
    return best;
  }
  function enemyStructAt(sx, sy) {
    const p = toWorld(sx, sy), b = state.battle;
    const s = b.structAt((p.x / T) | 0, (p.y / T) | 0) || b.structAt((p.x / T) | 0, ((p.y + 12) / T) | 0);
    return s && !s.dead && s.team === 1 ? s : null;
  }
  function commandAt(sx, sy, attackMove) {
    const units = selectedUnits(); if (!units.length) return;
    const b = state.battle, p = toWorld(sx, sy);
    const eu = unitAtScreen(sx, sy, 1), es = !eu && enemyStructAt(sx, sy);
    if (!attackMove && (eu || es)) { const t = eu || es; b.order(units, { type: 'attack', target: t }); state.markers.push({ x: b.tx(t), y: b.ty(t), t: performance.now(), c: '#ff5a4a' }); return; }
    b.order(units, { type: attackMove ? 'amove' : 'move', x: p.x, y: p.y });
    state.markers.push({ x: p.x, y: p.y, t: performance.now(), c: attackMove ? '#ff8a4a' : '#7dff8a' });
  }
  function boxSelect(d, add) {
    const a = toWorld(Math.min(d.x0, d.x1), Math.min(d.y0, d.y1)), c = toWorld(Math.max(d.x0, d.x1), Math.max(d.y0, d.y1));
    if (!add) state.sel.clear();
    for (const u of state.battle.units) if (!u.dead && u.team === 0 && u.x >= a.x - u.r && u.x <= c.x + u.r && u.y >= a.y - u.r && u.y <= c.y + u.r) state.sel.add(u);
  }
  cv.addEventListener('contextmenu', e => e.preventDefault());
  cv.addEventListener('mousedown', e => {
    const r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    if (e.button === 2) { if (state.amode) { state.amode = false; return; } commandAt(x, y, false); return; }
    if (e.button !== 0) return;
    if (state.amode) { commandAt(x, y, true); state.amode = false; return; }
    state.drag = { x0: x, y0: y, x1: x, y1: y, box: false, shift: e.shiftKey };
  });
  window.addEventListener('mousemove', e => {
    if (!state.drag) return; const r = cv.getBoundingClientRect();
    state.drag.x1 = e.clientX - r.left; state.drag.y1 = e.clientY - r.top;
    if (Math.abs(state.drag.x1 - state.drag.x0) + Math.abs(state.drag.y1 - state.drag.y0) > 6) state.drag.box = true;
  });
  window.addEventListener('mouseup', e => {
    const d = state.drag; if (!d || e.button !== 0) return; state.drag = null;
    if (d.box) { boxSelect(d, d.shift); return; }
    const u = unitAtScreen(d.x0, d.y0, 0);
    const now = performance.now();
    if (u) {
      if (state.lastClick && now - state.lastClick.t < 320 && state.lastClick.u === u) { // double click: same class on screen
        state.sel.clear(); for (const v of state.battle.units) if (!v.dead && v.team === 0 && v.kind === u.kind && v.x > state.cam.x && v.x < state.cam.x + VW && v.y > state.cam.y && v.y < state.cam.y + VH) state.sel.add(v);
      } else { if (!d.shift) state.sel.clear(); state.sel.has(u) && d.shift ? state.sel.delete(u) : state.sel.add(u); }
      state.lastClick = { t: now, u };
    } else if (!d.shift) state.sel.clear();
  });
  // touch: one finger pans / taps; selection via buttons or tap
  cv.addEventListener('touchstart', e => {
    e.preventDefault(); const t = e.touches[0], r = cv.getBoundingClientRect();
    state.touch = { x: t.clientX - r.left, y: t.clientY - r.top, sx: t.clientX, sy: t.clientY, cx: state.cam.x, cy: state.cam.y, moved: false, t: performance.now() };
  }, { passive: false });
  cv.addEventListener('touchmove', e => {
    e.preventDefault(); const t = e.touches[0], d = state.touch; if (!d) return;
    const dx = t.clientX - d.sx, dy = t.clientY - d.sy;
    if (Math.abs(dx) + Math.abs(dy) > 8) d.moved = true;
    if (d.moved) { state.cam.x = d.cx - dx; state.cam.y = d.cy - dy; clampCam(); }
  }, { passive: false });
  cv.addEventListener('touchend', e => {
    e.preventDefault(); const d = state.touch; state.touch = null; if (!d || d.moved) return;
    if (state.amode) { commandAt(d.x, d.y, true); state.amode = false; return; }
    const u = unitAtScreen(d.x, d.y, 0);
    if (u) { if (state.sel.has(u)) state.sel.delete(u); else state.sel.add(u); return; }
    if (state.sel.size) commandAt(d.x, d.y, false);
  }, { passive: false });
  // minimap
  function miniPoint(e) { const r = mm.getBoundingClientRect(), m = state.mini; const px = (e.clientX ?? e.touches[0].clientX) - r.left, py = (e.clientY ?? e.touches[0].clientY) - r.top; return { x: (px - m.ox) / m.sc, y: (py - m.oy) / m.sc }; }
  let miniDrag = false;
  mm.addEventListener('contextmenu', e => e.preventDefault());
  mm.addEventListener('mousedown', e => { const p = miniPoint(e); if (e.button === 2) { const units = selectedUnits(); if (units.length) { state.battle.order(units, { type: 'move', x: p.x, y: p.y }); state.markers.push({ x: p.x, y: p.y, t: performance.now(), c: '#7dff8a' }); } return; } miniDrag = true; centerOn(p.x, p.y); });
  window.addEventListener('mousemove', e => { if (miniDrag) { const p = miniPoint(e); centerOn(p.x, p.y); } });
  window.addEventListener('mouseup', () => { miniDrag = false; });
  mm.addEventListener('touchstart', e => { e.preventDefault(); const p = miniPoint(e); centerOn(p.x, p.y); }, { passive: false });
  mm.addEventListener('touchmove', e => { e.preventDefault(); const p = miniPoint(e); centerOn(p.x, p.y); }, { passive: false });

  const ARROWS = { ArrowUp: 1, ArrowDown: 1, ArrowLeft: 1, ArrowRight: 1 };
  window.addEventListener('keydown', e => {
    if (e.target && e.target.tagName === 'INPUT') return;
    if (ARROWS[e.key]) { state.keys[e.key] = true; e.preventDefault(); return; }
    const k = e.key.toLowerCase(), b = state.battle;
    if (e.code && /^Digit[0-9]$/.test(e.code)) {
      const n = e.code.slice(5);
      if (e.altKey || e.ctrlKey || e.metaKey) { state.groups[n] = selectedUnits(); pushLog(`부대 ${n} 지정 (${state.groups[n].length}기)`); e.preventDefault(); return; }
      const g = (state.groups[n] || []).filter(u => !u.dead);
      if (g.length) { const now = performance.now(); if (state.lastTap.n === n && now - state.lastTap.t < 350) { const c = g.reduce((a, u) => ({ x: a.x + u.x / g.length, y: a.y + u.y / g.length }), { x: 0, y: 0 }); centerOn(c.x, c.y); } state.sel = new Set(g); state.lastTap = { n, t: now }; }
      return;
    }
    if (k === 'a' && state.sel.size) { state.amode = true; return; }
    if (k === 'h') { b.order(selectedUnits(), { type: 'hold' }); return; }
    if (k === 'u') { b.order(selectedUnits(), { type: 'auto' }); return; }
    if (k === 'f') { state.sel = new Set(b.units.filter(u => !u.dead && u.team === 0)); return; }
    if (k === 'escape') { state.amode = false; state.sel.clear(); return; }
    if (k === 'p') { togglePause(); return; }
    if (e.key === ' ') { centerOn(b.allyHQ.cx, b.allyHQ.cy); e.preventDefault(); return; }
    if (k === 'e') { centerOn(b.enemyHQ.cx, b.enemyHQ.cy); return; }
  });
  window.addEventListener('keyup', e => { if (ARROWS[e.key]) state.keys[e.key] = false; });
  window.addEventListener('blur', () => { state.keys = {}; });

  function togglePause() { state.paused = !state.paused; updateHud(true); }
  $('pauseB').onclick = togglePause;
  $('speedB').onclick = () => { state.speed = state.speed >= 3 ? 1 : state.speed + 1; updateHud(true); };
  $('prevB').onclick = () => start(state.wave - 1);
  $('nextWaveB').onclick = () => start(state.wave + 1);
  $('restartB').onclick = () => start(state.wave);
  $('helpB').onclick = () => $('help').classList.toggle('hidden');
  $('helpClose').onclick = () => $('help').classList.add('hidden');
  $('nextB').onclick = () => start(state.wave + 1);
  $('retryB').onclick = () => start(state.wave);
  $('jumpB').onclick = () => { const w = parseInt($('jumpW').value, 10); if (w > 0) { $('help').classList.add('hidden'); start(w); } };
  $('optAll').onchange = e => { state.opts.allUnlocked = e.target.checked; };
  $('optGrowth').onchange = e => { state.opts.growth = parseFloat(e.target.value); };
  $('bSelAll').onclick = () => { state.sel = new Set(state.battle.units.filter(u => !u.dead && u.team === 0)); };
  $('bAmove').onclick = () => { if (state.sel.size) state.amode = !state.amode; };
  $('bHold').onclick = () => state.battle.order(selectedUnits(), { type: 'hold' });
  $('bAuto').onclick = () => state.battle.order(selectedUnits(), { type: 'auto' });
  $('bHome').onclick = () => centerOn(state.battle.allyHQ.cx, state.battle.allyHQ.cy);
  $('bEnemy').onclick = () => centerOn(state.battle.enemyHQ.cx, state.battle.enemyHQ.cy);

  /* ================= loop ================= */
  let last = performance.now(), acc = 0, fpsAcc = 0, fpsN = 0;
  function frame(now) {
    const dt = Math.min(0.1, (now - last) / 1000); last = now;
    fpsAcc += dt; fpsN++; if (fpsAcc > 0.5) { state.fps = fpsN / fpsAcc; fpsAcc = 0; fpsN = 0; }
    // camera keys (8 directions)
    let kx = (state.keys.ArrowRight ? 1 : 0) - (state.keys.ArrowLeft ? 1 : 0), ky = (state.keys.ArrowDown ? 1 : 0) - (state.keys.ArrowUp ? 1 : 0);
    if (kx || ky) { const l = Math.hypot(kx, ky); state.cam.x += kx / l * 720 * dt; state.cam.y += ky / l * 720 * dt; clampCam(); }
    const b = state.battle;
    if (b && !state.paused && !b.result) {
      acc += dt * state.speed; let n = 0;
      while (acc >= 1 / 30 && n < 8) { b.step(1 / 30); acc -= 1 / 30; n++; if (window.OFFX && b.fxq) { for (const e of b.fxq) OFFX.emit(e); b.fxq.length = 0; } }
      if (n >= 8) acc = 0;
    }
    draw(now);
    updateHud(false);
    requestAnimationFrame(frame);
  }

  window.KF_OPENFIELD = { state, start, centerOn };
  resize();
  start(1);
  requestAnimationFrame(frame);
})();
