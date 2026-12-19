/* Kingdom Factory v0.11 — open-field renderer (shared by the standalone test page and the in-game bridge) */
(function (root) {
  'use strict';
  const { T, TER, PRODUCTION } = root.OF;
  let cx = null, V = null, O = {}, state = null;
  /* ================= terrain pre-render ================= */
  function rnd(i, k) { let h = Math.imul(i + 1, 2654435761) ^ Math.imul(k + 7, 40503); h ^= h >>> 15; h = Math.imul(h, 2246822519); h ^= h >>> 13; return (h >>> 0) / 4294967296; }
  const COL = { grass: ['#6c8b4a', '#72924f', '#678647', '#759653'], road: '#b39a6c', roadEdge: '#9a8058', forest: '#4f7339', swamp: '#56684a', water: '#3f6f8e', waterDeep: '#355f7c', cliff: '#7a6650', cliffTop: '#958064', cliffFace: '#4e4134', rock: '#8d8f8a' };
  function renderTerrain(m) {
    const c = document.createElement('canvas'); c.width = m.cols * T; c.height = m.rows * T;
    const g = c.getContext('2d');
    const at = (x, y) => (x < 0 || y < 0 || x >= m.cols || y >= m.rows) ? -1 : m.ter[y * m.cols + x];
    // grass base with variation
    for (let y = 0; y < m.rows; y++) for (let x = 0; x < m.cols; x++) {
      const i = y * m.cols + x; g.fillStyle = COL.grass[(rnd(i, 1) * 4) | 0]; g.fillRect(x * T, y * T, T, T);
    }
    for (let k = 0; k < m.cols * m.rows * 0.9; k++) { // soft grass patches
      const i = (rnd(k, 2) * m.ter.length) | 0, x = (i % m.cols + rnd(k, 3)) * T, y = (((i / m.cols) | 0) + rnd(k, 4)) * T;
      g.fillStyle = rnd(k, 5) < 0.5 ? 'rgba(130,160,80,0.18)' : 'rgba(60,90,40,0.16)';
      g.beginPath(); g.ellipse(x, y, 10 + rnd(k, 6) * 22, 6 + rnd(k, 7) * 12, rnd(k, 8) * 3, 0, Math.PI * 2); g.fill();
    }
    // blobby terrain layers
    const blob = (type, color, rad) => {
      g.fillStyle = color;
      for (let y = 0; y < m.rows; y++) for (let x = 0; x < m.cols; x++) {
        const i = y * m.cols + x; if (m.ter[i] !== type) continue;
        g.beginPath(); g.arc((x + 0.5 + (rnd(i, 11) - 0.5) * 0.3) * T, (y + 0.5 + (rnd(i, 12) - 0.5) * 0.3) * T, T * rad, 0, Math.PI * 2); g.fill();
      }
    };
    blob(TER.SWAMP, COL.swamp, 0.72);
    blob(TER.FOREST, '#5b7d40', 0.74);
    // roads
    { // smooth road along the generated path (moving average of the stair-step path)
      const pts = m.road.map(p => [(p.x + 1) * T, (p.y + 1) * T]), sm = [];
      for (let i = 0; i < pts.length; i++) { let sx = 0, sy = 0, n = 0; for (let k = -3; k <= 3; k++) { const q = pts[Math.max(0, Math.min(pts.length - 1, i + k))]; sx += q[0]; sy += q[1]; n++; } sm.push([sx / n, sy / n]); }
      const stroke = (w, c) => { g.strokeStyle = c; g.lineWidth = w; g.lineJoin = 'round'; g.lineCap = 'round'; g.beginPath(); sm.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke(); };
      g.save(); g.beginPath(); for (let y = 0; y < m.rows; y++) for (let x = 0; x < m.cols; x++) { const i = y * m.cols + x; if (m.ter[i] === TER.ROAD || m.ter[i] === TER.BRIDGE) g.rect(x * T - 10, y * T - 10, T + 20, T + 20); } g.clip();
      stroke(T * 2.1, COL.roadEdge); stroke(T * 1.7, COL.road); stroke(T * 0.5, 'rgba(160,135,95,0.5)');
      g.restore();
    }
    for (let y = 0; y < m.rows; y++) for (let x = 0; x < m.cols; x++) { const i = y * m.cols + x; if (m.ter[i] !== TER.ROAD) continue; for (let k = 0; k < 3; k++) { g.fillStyle = 'rgba(90,70,45,0.18)'; g.fillRect((x + rnd(i, 20 + k)) * T, (y + rnd(i, 30 + k)) * T, 3, 2); } }
    // water + bridges
    blob(TER.WATER, '#58816a', 0.86); blob(TER.BRIDGE, '#58816a', 0.86);
    blob(TER.WATER, COL.water, 0.74); blob(TER.BRIDGE, COL.water, 0.74);
    for (let y = 0; y < m.rows; y++) for (let x = 0; x < m.cols; x++) { const i = y * m.cols + x; if (m.ter[i] === TER.WATER && at(x - 1, y) === TER.WATER && at(x + 1, y) === TER.WATER && at(x, y - 1) === TER.WATER && at(x, y + 1) === TER.WATER) { g.fillStyle = COL.waterDeep; g.fillRect(x * T + 4, y * T + 4, T - 8, T - 8); } }
    // swamp puddles
    for (let i = 0; i < m.ter.length; i++) if (m.ter[i] === TER.SWAMP && rnd(i, 40) < 0.6) { const x = (i % m.cols + 0.2 + rnd(i, 41) * 0.6) * T, y = (((i / m.cols) | 0) + 0.2 + rnd(i, 42) * 0.6) * T; g.fillStyle = 'rgba(70,100,100,0.75)'; g.beginPath(); g.ellipse(x, y, 5 + rnd(i, 43) * 6, 3 + rnd(i, 44) * 3, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = '#7a8f52'; g.fillRect(x + 6, y - 6, 1.5, 7); g.fillRect(x + 9, y - 4, 1.5, 5); }
    // cliffs: raised plateau look
    for (let y = 0; y < m.rows; y++) for (let x = 0; x < m.cols; x++) {
      const i = y * m.cols + x; if (m.ter[i] !== TER.CLIFF) continue;
      g.fillStyle = COL.cliff; g.fillRect(x * T - 1, y * T - 1, T + 2, T + 2);
      g.fillStyle = COL.cliffTop; g.fillRect(x * T, y * T, T, T - 10);
      for (let k = 0; k < 3; k++) { g.fillStyle = 'rgba(60,45,30,0.35)'; g.fillRect(x * T + rnd(i, 50 + k) * 26, y * T + rnd(i, 60 + k) * 18, 6, 2); }
    }
    for (let y = 0; y < m.rows; y++) for (let x = 0; x < m.cols; x++) {
      const i = y * m.cols + x; if (m.ter[i] !== TER.CLIFF) continue;
      if (at(x, y + 1) !== TER.CLIFF) { const grd = g.createLinearGradient(0, y * T + T - 12, 0, y * T + T + 6); grd.addColorStop(0, COL.cliffFace); grd.addColorStop(1, 'rgba(40,30,20,0)'); g.fillStyle = grd; g.fillRect(x * T, y * T + T - 12, T, 18); }
      if (at(x, y - 1) !== TER.CLIFF) { g.fillStyle = 'rgba(255,240,210,0.25)'; g.fillRect(x * T, y * T, T, 3); }
    }
    // bridges planks
    for (let y = 0; y < m.rows; y++) for (let x = 0; x < m.cols; x++) {
      const i = y * m.cols + x; if (m.ter[i] !== TER.BRIDGE) continue;
      g.fillStyle = '#8b6a43'; g.fillRect(x * T - 1, y * T - 1, T + 2, T + 2);
      g.strokeStyle = 'rgba(60,40,20,0.6)'; g.lineWidth = 1;
      for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(x * T, y * T + k * 8 + 4); g.lineTo(x * T + T, y * T + k * 8 + 4); g.stroke(); }
    }
    // rocks
    for (let y = 0; y < m.rows; y++) for (let x = 0; x < m.cols; x++) {
      const i = y * m.cols + x; if (m.ter[i] !== TER.ROCK) continue;
      const px = (x + 0.5) * T, py = (y + 0.55) * T, s = T * (0.52 + rnd(i, 70) * 0.12);
      g.fillStyle = 'rgba(20,30,20,0.3)'; g.beginPath(); g.ellipse(px + 3, py + s * 0.45, s, s * 0.4, 0, 0, Math.PI * 2); g.fill();
      const pts = []; for (let k = 0; k < 7; k++) { const a = k / 7 * Math.PI * 2, rr = s * (0.75 + rnd(i, 71 + k) * 0.3); pts.push([px + Math.cos(a) * rr, py + Math.sin(a) * rr * 0.8]); }
      g.fillStyle = COL.rock; g.strokeStyle = '#4c4e4a'; g.lineWidth = 1.5; g.beginPath(); pts.forEach((p, k) => k ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = 'rgba(255,255,255,0.22)'; g.beginPath(); g.ellipse(px - s * 0.25, py - s * 0.3, s * 0.4, s * 0.22, -0.4, 0, Math.PI * 2); g.fill();
    }
    // trees (draw by y for overlap)
    for (let y = 0; y < m.rows; y++) for (let x = 0; x < m.cols; x++) {
      const i = y * m.cols + x; if (m.ter[i] !== TER.FOREST) continue;
      const n = 1 + ((rnd(i, 80) * 2.2) | 0);
      for (let k = 0; k < n; k++) {
        const px = (x + 0.2 + rnd(i, 81 + k) * 0.6) * T, py = (y + 0.25 + rnd(i, 91 + k) * 0.6) * T, s = 8 + rnd(i, 101 + k) * 6;
        g.fillStyle = 'rgba(20,35,20,0.35)'; g.beginPath(); g.ellipse(px + 3, py + s * 0.6, s, s * 0.45, 0, 0, Math.PI * 2); g.fill();
        g.fillStyle = '#5a4030'; g.fillRect(px - 1.5, py, 3, s * 0.6);
        g.fillStyle = rnd(i, 111 + k) < 0.5 ? '#2f5a30' : '#36633a'; g.beginPath(); g.arc(px, py - s * 0.2, s, 0, Math.PI * 2); g.fill();
        g.strokeStyle = 'rgba(15,30,15,0.6)'; g.lineWidth = 1; g.stroke();
        g.fillStyle = 'rgba(150,200,110,0.3)'; g.beginPath(); g.arc(px - s * 0.3, py - s * 0.5, s * 0.45, 0, Math.PI * 2); g.fill();
      }
    }
    return c;
  }
  function renderLayer(b, terrainImg) { // per-battle static layer: traps
    const c = document.createElement('canvas'); c.width = terrainImg.width; c.height = terrainImg.height;
    const g = c.getContext('2d'); g.drawImage(terrainImg, 0, 0);
    for (let i = 0; i < b.trap.length; i++) {
      const k = b.trap[i]; if (!k) continue;
      const x = (i % b.cols) * T, y = ((i / b.cols) | 0) * T;
      if (k === 1) {
        g.fillStyle = 'rgba(80,50,30,0.45)'; g.fillRect(x + 2, y + 2, T - 4, T - 4);
        for (let a = 0; a < 3; a++) for (let c2 = 0; c2 < 3; c2++) { const px = x + 7 + a * 9, py = y + 9 + c2 * 8; g.fillStyle = '#c9c4b8'; g.beginPath(); g.moveTo(px - 3, py + 3); g.lineTo(px, py - 5); g.lineTo(px + 3, py + 3); g.closePath(); g.fill(); g.strokeStyle = '#3a2e25'; g.lineWidth = 0.8; g.stroke(); }
      } else {
        g.fillStyle = 'rgba(40,20,10,0.55)'; g.beginPath(); g.arc(x + T / 2, y + T / 2, T * 0.48, 0, Math.PI * 2); g.fill();
      }
    }
    return c;
  }
  function renderMini(m) {
    const c = document.createElement('canvas'); c.width = m.cols * 4; c.height = m.rows * 4;
    const g = c.getContext('2d');
    const col = ['#6c8b4a', '#b39a6c', '#3e6a35', '#56684a', '#8d8f8a', '#6b5844', '#3f6f8e', '#8b6a43'];
    for (let i = 0; i < m.ter.length; i++) { g.fillStyle = col[m.ter[i]]; g.fillRect((i % m.cols) * 4, ((i / m.cols) | 0) * 4, 4, 4); }
    return c;
  }

  /* ================= drawing ================= */
  const TEAMC = ['#3d7fd1', '#c8463c'];
  function drawWorld(ctx, b, view, opts) {
    cx = ctx; V = view; O = opts || {}; const now = view.now, dpr = view.dpr, VW = view.VW, VH = view.VH; state = view; if (!b) return;
    cx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cx.fillStyle = outside(cx); cx.fillRect(0, 0, VW, VH);
    const cam = state.cam;
    cx.save(); cx.translate(-Math.round(cam.x), -Math.round(cam.y));
    // terrain (cropped)
    const sx = Math.max(0, cam.x), sy = Math.max(0, cam.y), sw = Math.min(b.W - sx, VW + 2), sh = Math.min(b.H - sy, VH + 2);
    if (sw > 0 && sh > 0) cx.drawImage(view.layerImg, sx, sy, sw, sh, sx, sy, sw, sh);
    const vx0 = cam.x - 64, vy0 = cam.y - 64, vx1 = cam.x + VW + 64, vy1 = cam.y + VH + 64;
    const vis = (x, y) => x > vx0 && x < vx1 && y > vy0 && y < vy1;
    // water shimmer + fire traps animation
    const tt = now / 1000;
    for (let ty = Math.max(0, (vy0 / T) | 0); ty < Math.min(b.rows, vy1 / T); ty++) for (let tx = Math.max(0, (vx0 / T) | 0); tx < Math.min(b.cols, vx1 / T); tx++) {
      const i = ty * b.cols + tx;
      if (b.ter[i] === TER.WATER && ((tx * 7 + ty * 13) % 5 === 0)) { const o = Math.sin(tt * 1.6 + tx + ty * 0.7) * 6; cx.strokeStyle = 'rgba(200,230,240,0.35)'; cx.lineWidth = 1.2; cx.beginPath(); cx.moveTo(tx * T + 6 + o, ty * T + 16); cx.lineTo(tx * T + 16 + o, ty * T + 16); cx.stroke(); }
      if (b.trap[i] === 2) { for (let k = 0; k < 3; k++) { const f = (tt * 2.2 + k * 0.33 + (tx + ty) * 0.17) % 1, px = tx * T + 8 + k * 8, py = ty * T + 26 - f * 18; cx.fillStyle = `rgba(255,${140 + k * 30},40,${0.85 - f * 0.8})`; cx.beginPath(); cx.ellipse(px, py, 4.5 - f * 2.5, 7 - f * 3, 0, 0, Math.PI * 2); cx.fill(); } }
    }
    if (O.fxGround) O.fxGround(cx, vis); // decals (scorch / rubble) under everything
    // structures
    for (const s of b.structs) { if (s.dead) continue; if (!vis(s.cx, s.cy)) continue; if (O.drawStruct && O.drawStruct(cx, s, b, tt)) continue; drawStruct(s, tt, b); }
    // selection rings (under units)
    for (const u of b.units) if (!u.dead && state.sel.has(u) && vis(u.x, u.y)) { cx.strokeStyle = '#7dff8a'; cx.lineWidth = 1.6; cx.beginPath(); cx.ellipse(u.x, u.y + u.r * 0.55, u.r + 4, (u.r + 4) * 0.45, 0, 0, Math.PI * 2); cx.stroke(); }
    // units sorted by y
    const list = b.units.filter(u => vis(u.x, u.y)).sort((a, c) => a.y - c.y);
    for (const u of list) { if (O.drawUnit && O.drawUnit(cx, u, b, now)) continue; drawUnit(u, b); }
    // projectiles
    for (const p of b.proj) { if (vis(p.x, p.y)) drawProj(p); }
    // effects
    for (const f of b.fx) if (vis(f.x, f.y) && !(O.newFx && O.newFx[f.k])) drawFx(f);
    if (O.fxTop) O.fxTop(cx, vis);
    if (O.overlay) O.overlay(cx, b, now);
    // markers
    state.markers = state.markers.filter(m => now - m.t < 600);
    for (const m of state.markers) { const k = (now - m.t) / 600; cx.strokeStyle = m.c; cx.globalAlpha = 1 - k; cx.lineWidth = 2; cx.beginPath(); cx.ellipse(m.x, m.y, 14 * (1 - k * 0.6), 7 * (1 - k * 0.6), 0, 0, Math.PI * 2); cx.stroke(); cx.globalAlpha = 1; }
    // HP bars
    for (const u of list) if (!u.dead && !u.isHero && (u.hp < u.maxHp || state.sel.has(u))) bar(u.x - u.r - 2, u.y - u.r * 2 - 8, u.r * 2 + 4, 3, u.hp / u.maxHp, u.team);
    cx.restore();
    // drag box
    if (state.drag && state.drag.box) { const d = state.drag; cx.strokeStyle = '#7dff8a'; cx.fillStyle = 'rgba(125,255,138,0.08)'; cx.lineWidth = 1; const x = Math.min(d.x0, d.x1), y = Math.min(d.y0, d.y1); cx.fillRect(x, y, Math.abs(d.x1 - d.x0), Math.abs(d.y1 - d.y0)); cx.strokeRect(x, y, Math.abs(d.x1 - d.x0), Math.abs(d.y1 - d.y0)); }
    if (view.amode) { cx.fillStyle = 'rgba(255,90,70,0.85)'; cx.font = 'bold 14px sans-serif'; cx.textAlign = 'center'; cx.fillText(view.amodeText || '공격 이동: 목표 지점을 클릭하세요 (Esc 취소)', VW / 2, VH - 120); }
  }
  function bar(x, y, w, h, f, team) { cx.fillStyle = 'rgba(0,0,0,0.6)'; cx.fillRect(x - 1, y - 1, w + 2, h + 2); cx.fillStyle = team === 0 ? (f > 0.5 ? '#6fdc6f' : f > 0.25 ? '#e8c44a' : '#e85a4a') : '#e2584c'; cx.fillRect(x, y, w * Math.max(0, f), h); }

  function drawStruct(s, tt, B) {
    const x = s.x * T, y = s.y * T, w = s.w * T, h = s.h * T;
    const fl = s.flash > 0;
    const nb = (dx, dy, kinds) => { const o = B.structAt(s.x + dx, s.y + dy); return o && !o.dead && kinds.includes(o.kind); };
    switch (s.kind) {
      case 'palisade': case 'woodgate': {
        const kinds = ['palisade', 'woodgate'];
        cx.fillStyle = 'rgba(0,0,0,0.25)'; cx.fillRect(x + 2, y + 20, T - 2, 8);
        if (s.kind === 'woodgate') { cx.fillStyle = fl ? '#e9c79a' : '#7b5432'; cx.fillRect(x + 1, y + 6, T - 2, 22); cx.strokeStyle = '#3a2514'; cx.lineWidth = 2; cx.strokeRect(x + 1, y + 6, T - 2, 22); cx.fillStyle = '#5e5e60'; cx.fillRect(x + 1, y + 11, T - 2, 3); cx.fillRect(x + 1, y + 21, T - 2, 3); break; }
        // beams to neighbours
        cx.fillStyle = '#6b4a2c';
        if (nb(1, 0, kinds)) cx.fillRect(x + 16, y + 14, 18, 4);
        if (nb(0, 1, kinds)) cx.fillRect(x + 14, y + 16, 4, 18);
        for (let k = 0; k < 3; k++) { const px = x + 6 + k * 10; cx.fillStyle = fl ? '#e9c79a' : (k % 2 ? '#8a6038' : '#9b6d40'); cx.beginPath(); cx.moveTo(px - 4, y + 28); cx.lineTo(px - 4, y + 8); cx.lineTo(px, y + 2); cx.lineTo(px + 4, y + 8); cx.lineTo(px + 4, y + 28); cx.closePath(); cx.fill(); cx.strokeStyle = '#3a2514'; cx.lineWidth = 1; cx.stroke(); }
        break;
      }
      case 'wall': case 'bastion': case 'gate': {
        const dark = s.kind === 'bastion';
        cx.fillStyle = 'rgba(0,0,0,0.3)'; cx.fillRect(x, y + T - 4, T, 8);
        if (s.kind === 'gate') {
          cx.fillStyle = fl ? '#ddd' : '#8a8a84'; cx.fillRect(x, y - 6, T, T + 6);
          cx.fillStyle = fl ? '#f0c890' : '#6b4526'; cx.fillRect(x + 4, y + 2, T - 8, T - 4);
          cx.fillStyle = '#3d3d40'; for (let k = 0; k < 3; k++) cx.fillRect(x + 4, y + 6 + k * 8, T - 8, 2);
          cx.strokeStyle = '#2b2b2b'; cx.lineWidth = 1.5; cx.strokeRect(x, y - 6, T, T + 6);
          break;
        }
        cx.fillStyle = fl ? '#e6e6e0' : dark ? '#66625c' : '#9d9c94'; cx.fillRect(x, y - 8, T, T + 8);
        cx.fillStyle = dark ? '#7a756e' : '#b5b4ab'; cx.fillRect(x, y - 8, T, 6);
        for (let k = 0; k < 2; k++) { cx.fillStyle = dark ? '#57534e' : '#8a8981'; cx.fillRect(x + 2 + k * 16, y - 14, 10, 7); }
        cx.strokeStyle = dark ? '#2e2b28' : '#5b5a55'; cx.lineWidth = 1;
        for (let r = 0; r < 4; r++) { cx.beginPath(); cx.moveTo(x, y + r * 9); cx.lineTo(x + T, y + r * 9); cx.stroke(); }
        if (dark) { cx.fillStyle = '#c9a74a'; cx.fillRect(x + 14, y + 8, 4, 4); }
        cx.strokeRect(x, y - 8, T, T + 8);
        break;
      }
      case 'tower': {
        const px = x + T / 2, py = y + T / 2;
        cx.fillStyle = 'rgba(0,0,0,0.3)'; cx.beginPath(); cx.ellipse(px + 4, py + 12, 18, 8, 0, 0, Math.PI * 2); cx.fill();
        cx.fillStyle = fl ? '#eee' : '#8f8d85'; cx.fillRect(px - 13, py - 26, 26, 38);
        cx.strokeStyle = '#4c4a45'; cx.lineWidth = 1.5; cx.strokeRect(px - 13, py - 26, 26, 38);
        cx.fillStyle = '#7c4a30'; cx.beginPath(); cx.moveTo(px - 17, py - 24); cx.lineTo(px, py - 44); cx.lineTo(px + 17, py - 24); cx.closePath(); cx.fill(); cx.stroke();
        cx.fillStyle = '#2a2a2a'; cx.fillRect(px - 3, py - 16, 6, 9);
        cx.fillStyle = '#c8463c'; cx.beginPath(); cx.moveTo(px, py - 44); cx.lineTo(px, py - 56); cx.lineTo(px + 10 + Math.sin(tt * 4) * 2, py - 52); cx.lineTo(px, py - 48); cx.fill();
        break;
      }
      case 'hq': case 'allyhq': {
        const ally = s.kind === 'allyhq';
        cx.fillStyle = 'rgba(0,0,0,0.3)'; cx.beginPath(); cx.ellipse(x + w / 2 + 6, y + h - 4, w * 0.55, 14, 0, 0, Math.PI * 2); cx.fill();
        cx.fillStyle = fl ? '#eee' : ally ? '#a9a89e' : '#8d857a'; cx.fillRect(x + 4, y + 10, w - 8, h - 14);
        cx.strokeStyle = '#4a4640'; cx.lineWidth = 2; cx.strokeRect(x + 4, y + 10, w - 8, h - 14);
        for (let k = 0; k < 5; k++) { cx.fillStyle = ally ? '#bdbcb2' : '#a0988c'; cx.fillRect(x + 6 + k * 18, y + 3, 11, 8); }
        cx.fillStyle = ally ? '#bdbcb2' : '#9f978b'; cx.fillRect(x + w / 2 - 16, y - 22, 32, 40); cx.strokeRect(x + w / 2 - 16, y - 22, 32, 40);
        cx.fillStyle = ally ? '#2f5e9e' : '#8e2f2a'; cx.beginPath(); cx.moveTo(x + w / 2 - 20, y - 20); cx.lineTo(x + w / 2, y - 42); cx.lineTo(x + w / 2 + 20, y - 20); cx.closePath(); cx.fill(); cx.stroke();
        cx.fillStyle = '#3a2a1a'; cx.fillRect(x + w / 2 - 8, y + h - 26, 16, 22);
        const fc = ally ? '#3d7fd1' : '#c8463c';
        cx.strokeStyle = '#3a2a1a'; cx.lineWidth = 2; cx.beginPath(); cx.moveTo(x + w / 2, y - 42); cx.lineTo(x + w / 2, y - 66); cx.stroke();
        cx.fillStyle = fc; cx.beginPath(); cx.moveTo(x + w / 2, y - 66); cx.quadraticCurveTo(x + w / 2 + 14, y - 64 + Math.sin(tt * 3) * 3, x + w / 2 + 24, y - 60); cx.lineTo(x + w / 2, y - 52); cx.fill();
        if (!ally && B.commander && !B.commander.dead) { cx.fillStyle = '#ffd34a'; cx.font = 'bold 11px sans-serif'; cx.textAlign = 'center'; cx.fillText('★', x + w / 2 + 12, y - 54); }
        if (s.hp < s.maxHp) bar(x + 4, y - 74, w - 8, 5, s.hp / s.maxHp, s.team);
        return;
      }
      default: { // production buildings
        const roof = { barracks: '#9a3b30', warhall: '#6b2a26', range: '#3f6b35', shrine: '#5d3f7a' }[s.kind] || '#777';
        cx.fillStyle = 'rgba(0,0,0,0.3)'; cx.fillRect(x + 6, y + h - 6, w - 2, 8);
        cx.fillStyle = fl ? '#eee' : '#a88f6c'; cx.fillRect(x + 4, y + 18, w - 8, h - 22);
        cx.strokeStyle = '#4a3a28'; cx.lineWidth = 1.5; cx.strokeRect(x + 4, y + 18, w - 8, h - 22);
        cx.fillStyle = roof; cx.beginPath(); cx.moveTo(x, y + 22); cx.lineTo(x + w / 2, y - 6); cx.lineTo(x + w, y + 22); cx.closePath(); cx.fill(); cx.stroke();
        cx.fillStyle = '#3a2a1a'; cx.fillRect(x + w / 2 - 7, y + h - 20, 14, 16);
        cx.fillStyle = '#f2e6c8'; cx.font = 'bold 14px sans-serif'; cx.textAlign = 'center'; cx.textBaseline = 'middle';
        cx.fillText({ barracks: '⚔', warhall: '✊', range: '➶', shrine: '✦' }[s.kind] || '?', x + w / 2, y + 12); cx.textBaseline = 'alphabetic';
      }
    }
    if (s.hp < s.maxHp && !s.invul) bar(x + 2, y - 18, w - 4, 4, s.hp / s.maxHp, s.team);
  }

  const SKIN = { goblin: '#8fae5c', brute: '#b48668', archer: '#d9b48f', caster: '#b59ad6', healer: '#e5c9a8', commander: '#d6a57e' };
  function drawUnit(u, b) {
    const a = u.dead ? Math.max(0, 1 - (u.deadT || 0) / 1.2) : 1;
    if (a <= 0) return;
    cx.save(); cx.globalAlpha = a; cx.translate(u.x, u.y);
    const s = u.r / 9;
    cx.fillStyle = 'rgba(0,0,0,0.3)'; cx.beginPath(); cx.ellipse(1, u.r * 0.6, u.r * 0.95, u.r * 0.4, 0, 0, Math.PI * 2); cx.fill();
    if (u.dead) { cx.rotate(u.face * 1.3); }
    cx.scale(u.face * s, s);
    const walk = u.moving && !u.dead ? Math.sin(u.anim * 10) : 0;
    const atk = u.atkAnim && b.t - u.atkAnim < 0.25 ? Math.sin((b.t - u.atkAnim) / 0.25 * Math.PI) : 0;
    const enemy = u.team === 1;
    const cloth = enemy ? ({ goblin: '#5d6b34', brute: '#6e3b2c', archer: '#7a3a2e', caster: '#4d2f6b', healer: '#d8d0b8', commander: '#8e1f1c' }[u.kind]) : ['#3d7fd1', '#2f7a4f', '#2e3c66', '#4b4bb0', '#7a5230', '#5a6470', '#3a6aa8', '#8a6a30'][u.kind];
    const skin = enemy ? SKIN[u.kind] : '#e8c49c';
    // legs
    cx.strokeStyle = '#2c2620'; cx.lineWidth = 3; cx.lineCap = 'round';
    cx.beginPath(); cx.moveTo(-2, 2); cx.lineTo(-3 + walk * 3, 9); cx.moveTo(2, 2); cx.lineTo(3 - walk * 3, 9); cx.stroke();
    // body
    cx.fillStyle = u.hitFlash > 0 ? '#fff' : cloth; cx.strokeStyle = '#1e1a16'; cx.lineWidth = 1;
    cx.beginPath(); cx.ellipse(0, -3, 6, 7, 0, 0, Math.PI * 2); cx.fill(); cx.stroke();
    if (!enemy) { cx.fillStyle = 'rgba(255,255,255,0.25)'; cx.fillRect(-1, -9, 2, 10); }
    // head
    cx.fillStyle = skin; cx.beginPath(); cx.arc(0, -13, 4.6, 0, Math.PI * 2); cx.fill(); cx.stroke();
    if (enemy && (u.kind === 'goblin')) { cx.beginPath(); cx.moveTo(3, -14); cx.lineTo(8, -17); cx.lineTo(4, -12); cx.fill(); }
    if (u.kind === 'commander') { cx.fillStyle = '#ffd34a'; cx.beginPath(); cx.moveTo(-4, -17); cx.lineTo(-4, -21); cx.lineTo(-1.5, -19); cx.lineTo(0, -22); cx.lineTo(1.5, -19); cx.lineTo(4, -21); cx.lineTo(4, -17); cx.fill(); }
    if (!enemy) { cx.fillStyle = '#6f7a86'; cx.beginPath(); cx.arc(0, -14.5, 4.8, Math.PI, 0); cx.fill(); }
    // weapon
    cx.save(); cx.translate(5, -4); cx.rotate(-0.6 + atk * 1.6);
    const wk = enemy ? u.kind : u.kind;
    cx.lineWidth = 2;
    if (!enemy && (wk === 1)) { cx.strokeStyle = '#7a5230'; cx.beginPath(); cx.arc(2, 0, 8, -1.2, 1.2); cx.stroke(); cx.strokeStyle = '#ddd'; cx.lineWidth = 0.8; cx.beginPath(); cx.moveTo(2 + Math.cos(-1.2) * 8, Math.sin(-1.2) * 8); cx.lineTo(2 + Math.cos(1.2) * 8, Math.sin(1.2) * 8); cx.stroke(); }
    else if (!enemy && wk === 3) { cx.strokeStyle = '#7a5230'; cx.beginPath(); cx.moveTo(0, 6); cx.lineTo(0, -14); cx.stroke(); cx.fillStyle = '#9fe0ff'; cx.beginPath(); cx.arc(0, -15, 3, 0, Math.PI * 2); cx.fill(); }
    else if (!enemy && wk === 5) { cx.strokeStyle = '#444'; cx.lineWidth = 3; cx.beginPath(); cx.moveTo(-2, 0); cx.lineTo(12, 0); cx.stroke(); }
    else if (!enemy && wk === 6) { cx.strokeStyle = '#7a5230'; cx.beginPath(); cx.moveTo(-6, 4); cx.lineTo(16, -4); cx.stroke(); cx.fillStyle = '#ccd'; cx.beginPath(); cx.moveTo(16, -7); cx.lineTo(21, -5); cx.lineTo(16, -1); cx.fill(); }
    else if (!enemy && wk === 7) { cx.fillStyle = '#2a2a2a'; cx.beginPath(); cx.arc(4, 0, 4, 0, Math.PI * 2); cx.fill(); cx.strokeStyle = '#f9c36a'; cx.lineWidth = 1; cx.beginPath(); cx.moveTo(5, -4); cx.lineTo(7, -7); cx.stroke(); }
    else if (!enemy && wk === 4) { cx.strokeStyle = '#7a5230'; cx.beginPath(); cx.moveTo(0, 4); cx.lineTo(0, -12); cx.stroke(); cx.fillStyle = '#bcc'; cx.beginPath(); cx.moveTo(0, -12); cx.lineTo(7, -15); cx.lineTo(8, -7); cx.lineTo(0, -8); cx.fill(); }
    else if (!enemy && wk === 2) { cx.strokeStyle = '#dde'; cx.beginPath(); cx.moveTo(0, 0); cx.lineTo(0, -10); cx.moveTo(-6, 2); cx.lineTo(-6, -7); cx.stroke(); }
    else if (enemy && u.kind === 'archer') { cx.strokeStyle = '#5a3a20'; cx.beginPath(); cx.arc(2, 0, 8, -1.2, 1.2); cx.stroke(); }
    else if (enemy && (u.kind === 'caster' || u.kind === 'healer')) { cx.strokeStyle = '#5a3a20'; cx.beginPath(); cx.moveTo(0, 6); cx.lineTo(0, -14); cx.stroke(); cx.fillStyle = u.kind === 'healer' ? '#8eea8e' : '#d07cff'; cx.beginPath(); cx.arc(0, -15, 3, 0, Math.PI * 2); cx.fill(); }
    else if (enemy && u.kind === 'brute') { cx.strokeStyle = '#5a3a20'; cx.lineWidth = 4; cx.beginPath(); cx.moveTo(0, 4); cx.lineTo(0, -13); cx.stroke(); }
    else { cx.strokeStyle = enemy ? '#a8a090' : '#e6eef3'; cx.beginPath(); cx.moveTo(0, 2); cx.lineTo(0, -13); cx.stroke(); cx.strokeStyle = '#6b4a2c'; cx.beginPath(); cx.moveTo(-3, 0); cx.lineTo(3, 0); cx.stroke(); }
    cx.restore();
    if (!enemy && u.kind === 0) { cx.fillStyle = '#c9a74a'; cx.beginPath(); cx.ellipse(-6, -2, 3, 5, 0, 0, Math.PI * 2); cx.fill(); cx.stroke(); }
    cx.restore();
    // team marker for readability
    if (!u.dead && u.team === 1 && u.mode === 'raid') { cx.fillStyle = '#ff6a50'; cx.beginPath(); cx.moveTo(u.x, u.y - u.r * 2 - 14); cx.lineTo(u.x - 3, u.y - u.r * 2 - 19); cx.lineTo(u.x + 3, u.y - u.r * 2 - 19); cx.fill(); }
  }
  function drawProj(p) {
    const total = Math.hypot(p.tx - p.sx, p.ty - p.sy) || 1, rem = Math.hypot(p.tx - p.x, p.ty - p.y), k = Math.max(0, Math.min(1, 1 - rem / total));
    const hgt = p.arc ? Math.sin(k * Math.PI) * Math.min(60, total * 0.25) : 0;
    const x = p.x, y = p.y - hgt;
    const ang = Math.atan2((p.ty - p.y) - (p.arc ? Math.cos(k * Math.PI) * 40 : 0), p.tx - p.x);
    if (p.kind === 'arrow') { cx.strokeStyle = p.team === 0 ? '#f1e2b8' : '#f0b8a8'; cx.lineWidth = 1.6; cx.beginPath(); cx.moveTo(x - Math.cos(ang) * 8, y - Math.sin(ang) * 8); cx.lineTo(x, y); cx.stroke(); }
    else if (p.kind === 'orb') { cx.fillStyle = p.team === 0 ? 'rgba(130,210,255,0.9)' : 'rgba(210,120,255,0.9)'; cx.beginPath(); cx.arc(x, y, 4, 0, Math.PI * 2); cx.fill(); cx.fillStyle = 'rgba(255,255,255,0.8)'; cx.beginPath(); cx.arc(x, y, 1.6, 0, Math.PI * 2); cx.fill(); }
    else if (p.kind === 'bullet') { cx.strokeStyle = '#ffe38a'; cx.lineWidth = 2; cx.beginPath(); cx.moveTo(x - Math.cos(ang) * 10, y - Math.sin(ang) * 10); cx.lineTo(x, y); cx.stroke(); }
    else { cx.fillStyle = '#222'; cx.beginPath(); cx.arc(x, y, 4.5, 0, Math.PI * 2); cx.fill(); cx.fillStyle = '#ffb347'; cx.fillRect(x + 2, y - 6, 2, 3); }
    if (p.arc) { cx.fillStyle = 'rgba(0,0,0,0.2)'; cx.beginPath(); cx.ellipse(p.x, p.y, 3, 1.5, 0, 0, Math.PI * 2); cx.fill(); }
  }
  function drawFx(f) {
    const k = f.t / f.life;
    cx.globalAlpha = Math.max(0, 1 - k);
    switch (f.k) {
      case 'slash': cx.strokeStyle = f.team === 0 ? '#fff' : '#ffb0a0'; cx.lineWidth = 2; cx.beginPath(); cx.arc(f.x, f.y, 8 + k * 6, -1 + k, 0.6 + k); cx.stroke(); break;
      case 'die': cx.fillStyle = 'rgba(200,200,190,0.7)'; cx.beginPath(); cx.arc(f.x, f.y - k * 10, 6 + k * 10, 0, Math.PI * 2); cx.fill(); break;
      case 'collapse': for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; cx.fillStyle = 'rgba(160,140,110,0.75)'; cx.beginPath(); cx.arc(f.x + Math.cos(a) * k * f.size * 0.6, f.y + Math.sin(a) * k * f.size * 0.35, 8 + k * 10, 0, Math.PI * 2); cx.fill(); } break;
      case 'boom': cx.fillStyle = 'rgba(255,160,60,0.8)'; cx.beginPath(); cx.arc(f.x, f.y, (f.r || 30) * (0.4 + k), 0, Math.PI * 2); cx.fill(); break;
      case 'burst': cx.strokeStyle = 'rgba(190,140,255,0.9)'; cx.lineWidth = 3; cx.beginPath(); cx.arc(f.x, f.y, (f.r || 30) * (0.3 + k * 0.8), 0, Math.PI * 2); cx.stroke(); break;
      case 'heal': cx.fillStyle = '#7dff8a'; cx.font = 'bold 12px sans-serif'; cx.textAlign = 'center'; cx.fillText('+', f.x, f.y - 18 - k * 12); break;
      case 'spike': cx.fillStyle = 'rgba(255,60,40,0.6)'; cx.beginPath(); cx.arc(f.x, f.y, 10, 0, Math.PI * 2); cx.fill(); break;
    }
    cx.globalAlpha = 1;
  }

  let outPat = null;
  function outside(c) { // non-playable surroundings: dark forest instead of black bars
    if (outPat) return outPat;
    const t = document.createElement('canvas'); t.width = 192; t.height = 192; const g = t.getContext('2d');
    g.fillStyle = '#243620'; g.fillRect(0, 0, 192, 192);
    for (let k = 0; k < 26; k++) { const x = rnd(k, 900) * 192, y = rnd(k, 901) * 192, r = 12 + rnd(k, 902) * 10; for (const [ox, oy] of [[0, 0], [192, 0], [-192, 0], [0, 192], [0, -192]]) { g.fillStyle = 'rgba(10,20,10,0.35)'; g.beginPath(); g.ellipse(x + ox + 3, y + oy + r * 0.5, r, r * 0.45, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = k % 2 ? '#1d3a1f' : '#234423'; g.beginPath(); g.arc(x + ox, y + oy, r, 0, Math.PI * 2); g.fill(); } }
    outPat = c.createPattern(t, 'repeat'); return outPat;
  }
  function drawMini(mm, b, view) {
    const mx = mm.getContext('2d'), dpr = view.dpr, VW = view.VW, VH = view.VH; state = view;
    const W = mm.clientWidth, H = mm.clientHeight; if (!W || !H) return null;
    if (mm.width !== Math.round(W * dpr)) { mm.width = Math.round(W * dpr); mm.height = Math.round(H * dpr); }
    mx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const sc = Math.min(W / b.W, H / b.H), ox = (W - b.W * sc) / 2, oy = (H - b.H * sc) / 2;
    const mini = { sc, ox, oy };
    mx.fillStyle = '#111'; mx.fillRect(0, 0, W, H);
    mx.imageSmoothingEnabled = false;
    mx.drawImage(view.miniImg, ox, oy, b.W * sc, b.H * sc);
    for (const s of b.structs) { if (s.dead) continue; mx.fillStyle = s.team === 0 ? '#5aa0ff' : s.invul ? '#555' : (s.kind === 'hq' || PRODUCTION[s.kind] || s.kind === 'tower') ? '#ff5a4a' : '#c9b48a'; const z = s.kind === 'hq' || s.kind === 'allyhq' ? 2 : 0; mx.fillRect(ox + s.x * T * sc - z, oy + s.y * T * sc - z, Math.max(2, s.w * T * sc) + z * 2, Math.max(2, s.h * T * sc) + z * 2); }
    for (const u of b.units) { if (u.dead) continue; mx.fillStyle = u.team === 0 ? (state.sel.has(u) ? '#9fff9f' : '#8fc4ff') : '#ff7060'; mx.fillRect(ox + u.x * sc - 1, oy + u.y * sc - 1, 2.5, 2.5); }
    mx.strokeStyle = '#fff'; mx.lineWidth = 1; mx.strokeRect(ox + state.cam.x * sc, oy + state.cam.y * sc, VW * sc, VH * sc);
    return mini;
  }


  root.OFRender = { renderTerrain, renderLayer, renderMini, drawWorld, drawMini, bar: (c, x, y, w, h, f, t) => { cx = c; bar(x, y, w, h, f, t); } };
})(typeof self !== 'undefined' ? self : this);
