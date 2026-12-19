/* Kingdom Factory v0.11 — open-field presentation layer (OF-6)
 * Particles (Kenney Particle Pack / Smoke Particles, CC0) and sound effects
 * (Kenney Impact/RPG Audio, StarNinjas swords, 150 Game Effect Sounds pack — all CC0).
 * The engine only queues events (battle.fxq); this module turns them into sparks, smoke, debris,
 * screen shake and positional sounds. Everything degrades silently if an asset fails to load.
 * window.OFFX = { emit, update, draw, offset, setView, sfx, reset, shakeOn, setShake, stats }
 */
(function (root) {
  'use strict';
  const BASE = root.KF_OFFX_BASE || 'assets/of/';
  const CELL = 96;
  const WHITE = ['circle_02', 'circle_05', 'dirt_01', 'dirt_03', 'fire_01', 'flame_05', 'light_01', 'magic_03', 'magic_05', 'muzzle_01', 'scorch_01', 'scratch_01', 'slash_01', 'slash_03', 'smoke_04', 'smoke_07', 'spark_01', 'spark_05', 'star_04', 'star_06', 'star_09', 'trace_01', 'twirl_01', 'twirl_02'];
  const SMOKE = ['explosion01', 'explosion03', 'explosion05', 'explosion07', 'flash01', 'flash05', 'whitePuff00', 'whitePuff06', 'whitePuff12', 'whitePuff18', 'blackSmoke00', 'blackSmoke08', 'blackSmoke16'];
  const SFX = { hit_blade: 3, hit_punch: 3, hit_heavy: 3, hit_arrow: 3, hit_bullet: 2, hit_magic: 2, hit_wood: 3, hit_stone: 3, block: 2, die: 3, boom: 2, collapse_wood: 1, collapse_stone: 2, collapse_hq: 1, skill0: 1, skill1: 1, skill2: 1, skill3: 1, skill4: 1, skill5: 1, skill6: 1, skill7: 1, spike: 1, heal: 1, capture: 1, upgrade: 1, coin: 1 };
  // per-sound mix: volume, minimum gap between plays (s)
  const MIX = { hit_blade: [0.34, 0.05], hit_punch: [0.32, 0.05], hit_heavy: [0.42, 0.07], hit_arrow: [0.26, 0.05], hit_bullet: [0.3, 0.06], hit_magic: [0.3, 0.09], hit_wood: [0.36, 0.07], hit_stone: [0.4, 0.07], block: [0.32, 0.25], die: [0.3, 0.07], boom: [0.55, 0.1], collapse_wood: [0.62, 0.15], collapse_stone: [0.7, 0.15], collapse_hq: [0.9, 0.5], skill0: [0.42, 0.15], skill1: [0.38, 0.15], skill2: [0.4, 0.15], skill3: [0.42, 0.15], skill4: [0.5, 0.15], skill5: [0.42, 0.15], skill6: [0.4, 0.15], skill7: [0.5, 0.15], spike: [0.3, 0.2], heal: [0.18, 0.4], capture: [0.65, 0.5], upgrade: [0.45, 0.12], coin: [0.4, 0.2] };

  /* ---------------- images ---------------- */
  const img = { white: null, smoke: null };
  let imgTried = false;
  function loadImages() {
    if (imgTried || typeof Image === 'undefined') return; imgTried = true;
    for (const k of ['white', 'smoke']) { const im = new Image(); im.onload = () => { img[k] = im; }; im.onerror = () => { stats.imgErr++; }; im.src = BASE + 'fx_' + k + '.png'; }
  }
  const tintCache = new Map();
  function src(name, color) { // -> [image, sx, sy] or null
    let i = WHITE.indexOf(name);
    if (i >= 0) {
      if (!img.white) return null;
      if (!color) return [img.white, (i % 6) * CELL + 1, ((i / 6) | 0) * CELL + 1];
      const key = name + color; let c = tintCache.get(key);
      if (!c) {
        c = document.createElement('canvas'); c.width = c.height = CELL - 2; const g = c.getContext('2d');
        g.drawImage(img.white, (i % 6) * CELL + 1, ((i / 6) | 0) * CELL + 1, CELL - 2, CELL - 2, 0, 0, CELL - 2, CELL - 2);
        g.globalCompositeOperation = 'source-in'; g.fillStyle = color; g.fillRect(0, 0, CELL, CELL);
        tintCache.set(key, c);
      }
      return [c, 0, 0];
    }
    i = SMOKE.indexOf(name);
    if (i >= 0 && img.smoke) return [img.smoke, (i % 5) * CELL + 1, ((i / 5) | 0) * CELL + 1];
    return null;
  }

  /* ---------------- particles ---------------- */
  const P = []; const MAXP = 750;
  const rnd = (a, b) => a + Math.random() * (b - a);
  const pick = a => a[(Math.random() * a.length) | 0];
  function add(o) {
    if (P.length >= MAXP) { // drop the oldest top-layer particle, keep decals
      const k = P.findIndex(p => p.layer); P.splice(k >= 0 ? k : 0, 1);
    }
    o.t = 0; o.z = o.z || 0; o.vx = o.vx || 0; o.vy = o.vy || 0; o.vz = o.vz || 0; o.g = o.g || 0; o.r = o.r == null ? Math.random() * 6.28 : o.r; o.vr = o.vr || 0;
    o.a0 = o.a0 == null ? 1 : o.a0; o.a1 = o.a1 == null ? 0 : o.a1; o.s1 = o.s1 == null ? o.s0 : o.s1; o.layer = o.layer == null ? 1 : o.layer; o.drag = o.drag || 0;
    P.push(o); return o;
  }
  function update(dt) {
    dt = Math.min(0.1, dt || 0);
    let w = 0;
    for (let i = 0; i < P.length; i++) {
      const p = P[i]; p.t += dt;
      if (p.t >= p.life) continue;
      if (p.drag) { const k = Math.max(0, 1 - p.drag * dt); p.vx *= k; p.vy *= k; }
      p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.vz -= p.g * dt; p.r += p.vr * dt;
      if (p.g && p.z < 0) { p.z = 0; p.vz = -p.vz * 0.3; p.vx *= 0.6; p.vy *= 0.6; if (p.bounce) { p.bounce = 0; } }
      P[w++] = p;
    }
    P.length = w;
    if (shake.t > 0) shake.t -= dt;
  }
  function draw(ctx, layer, vis) {
    if (!P.length) return;
    const ga = ctx.globalAlpha, gc = ctx.globalCompositeOperation;
    for (const p of P) {
      if (p.layer !== layer || p.t < (p.delay || 0)) continue;
      if (vis && !vis(p.x, p.y)) continue;
      const k = Math.max(0, (p.t - (p.delay || 0)) / (p.life - (p.delay || 0)));
      const e = p.ease === 'out' ? 1 - (1 - k) * (1 - k) : k;
      const s = p.s0 + (p.s1 - p.s0) * e;
      let a = p.a0 + (p.a1 - p.a0) * (p.fade === 'late' ? Math.max(0, (k - 0.6) / 0.4) : k);
      if (p.fadeIn && k < p.fadeIn) a *= k / p.fadeIn;
      if (a <= 0.01 || s <= 0.5) continue;
      ctx.globalAlpha = Math.min(1, a);
      ctx.globalCompositeOperation = p.add ? 'lighter' : 'source-over';
      if (p.kind === 'ring') { ctx.strokeStyle = p.c; ctx.lineWidth = p.lw || 2; ctx.beginPath(); ctx.ellipse(p.x, p.y, s, s * (p.sq || 0.5), 0, 0, 6.283); ctx.stroke(); continue; }
      if (p.kind === 'text') { ctx.fillStyle = p.c; ctx.font = `bold ${Math.round(s)}px sans-serif`; ctx.textAlign = 'center'; ctx.fillText(p.text, p.x, p.y - p.z); continue; }
      const im = src(p.n, p.c);
      if (!im) { // fallback: soft dot
        ctx.fillStyle = p.fb || p.c || '#fff'; ctx.beginPath(); ctx.arc(p.x, p.y - p.z, s * 0.3, 0, 6.283); ctx.fill(); continue;
      }
      const sq = p.sq || 1;
      if (p.r || sq !== 1) { ctx.save(); ctx.translate(p.x, p.y - p.z); ctx.scale(1, sq); ctx.rotate(p.r); ctx.drawImage(im[0], im[1], im[2], CELL - 2, CELL - 2, -s / 2, -s / 2, s, s); ctx.restore(); }
      else ctx.drawImage(im[0], im[1], im[2], CELL - 2, CELL - 2, p.x - s / 2, p.y - p.z - s / 2, s, s);
    }
    ctx.globalAlpha = ga; ctx.globalCompositeOperation = gc;
  }

  /* ---------------- shake ---------------- */
  const shake = { t: 0, dur: 1, amp: 0 };
  let shakeOn = true; try { shakeOn = localStorage.getItem('kf.openfield.shake') !== 'off'; } catch (e) { }
  function kick(amp, dur, x, y) {
    if (!shakeOn) return;
    if (x != null && !near(x, y, 250)) return; // only what you can see
    const cur = shake.t > 0 ? shake.amp * (shake.t / shake.dur) : 0;
    if (cur >= amp) return;
    shake.amp = amp; shake.t = shake.dur = dur;
  }
  function offset() { if (shake.t <= 0 || !shakeOn) return { x: 0, y: 0 }; const k = shake.t / shake.dur, a = shake.amp * k * k; return { x: (Math.random() * 2 - 1) * a, y: (Math.random() * 2 - 1) * a }; }
  function setShake(v) { shakeOn = !!v; try { localStorage.setItem('kf.openfield.shake', v ? 'on' : 'off'); } catch (e) { } if (!v) shake.t = 0; }

  /* ---------------- view / audio ---------------- */
  const view = { x: 0, y: 0, w: 1280, h: 720 };
  function setView(x, y, w, h) { view.x = x; view.y = y; view.w = w; view.h = h; }
  function near(x, y, m) { return x > view.x - m && x < view.x + view.w + m && y > view.y - m && y < view.y + view.h + m; }
  let actx = null, master = null, loading = false, voices = 0;
  const buf = {}, last = {};
  let gate = () => true; // set by the bridge (game's sfx toggle + battle view visible)
  function sfxPref() { try { const p = JSON.parse(localStorage.getItem('kingdom-factory-sfx-v1') || 'null'); return { on: typeof p?.enabled === 'boolean' ? p.enabled : true, vol: Number.isFinite(p?.volume) ? Math.max(0, Math.min(1, p.volume)) : 0.65 }; } catch (e) { return { on: true, vol: 0.65 }; } }
  let pref = sfxPref(), prefAt = 0;
  function unlock() {
    try {
      if (!actx) { const AC = root.AudioContext || root.webkitAudioContext; if (!AC) return; actx = new AC(); master = actx.createGain(); master.connect(actx.destination); }
      if (actx.state === 'suspended') actx.resume().catch(() => { });
      if (!loading) { loading = true; loadSounds(); }
    } catch (e) { stats.audioErr++; }
  }
  function loadSounds() {
    for (const [k, n] of Object.entries(SFX)) {
      buf[k] = [];
      for (let i = 0; i < n; i++) {
        fetch(BASE + 'sfx/' + k + '_' + i + '.mp3').then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); })
          .then(a => new Promise((res, rej) => { const p = actx.decodeAudioData(a, res, rej); if (p && p.then) p.then(res, rej); }))
          .then(b => { buf[k].push(b); stats.sounds++; }).catch(() => { stats.audioErr++; });
      }
    }
  }
  if (typeof document !== 'undefined') { const u = () => { unlock(); }; for (const ev of ['pointerdown', 'keydown', 'touchstart']) document.addEventListener(ev, u, { capture: true, passive: true }); }
  function play(name, x, y, vol, rate) {
    if (!actx || !buf[name] || !buf[name].length) return false;
    const now = performance.now() / 1000;
    if (now - prefAt > 1) { prefAt = now; pref = sfxPref(); }
    if (!pref.on || !gate()) return false;
    const mix = MIX[name] || [0.4, 0.08];
    if (now - (last[name] || 0) < mix[1]) return false;
    let v = mix[0] * (vol == null ? 1 : vol);
    if (x != null) { // positional: louder at the screen center, silent far off-screen
      const cx = view.x + view.w / 2, cy = view.y + view.h / 2, d = Math.hypot((x - cx) / (view.w * 0.5 + 1), (y - cy) / (view.h * 0.5 + 1));
      if (d > 2.2) return false; v *= d <= 1 ? 1 - d * 0.25 : 0.75 * (1 - (d - 1) / 1.2);
    }
    if (v < 0.02 || voices >= 14) return false;
    last[name] = now;
    try {
      const s = actx.createBufferSource(), g = actx.createGain();
      s.buffer = pick(buf[name]); s.playbackRate.value = rate || rnd(0.93, 1.07);
      g.gain.value = v * pref.vol * 1.5; s.connect(g); g.connect(master);
      if (x != null && actx.createStereoPanner) { const pn = actx.createStereoPanner(); pn.pan.value = Math.max(-0.7, Math.min(0.7, (x - view.x - view.w / 2) / view.w * 1.4)); g.disconnect(); g.connect(pn); pn.connect(master); }
      voices++; s.onended = () => { voices--; }; s.start(); stats.played++;
    } catch (e) { stats.audioErr++; return false; }
    return true;
  }

  /* ---------------- effect recipes ---------------- */
  const CLS_COLOR = ['#ffe08a', '#bff5a0', '#c9d6ff', '#9fd8ff', '#ffb36a', '#ffe9a0', '#a8e6ff', '#ffb050'];
  function sparks(x, y, n, color, speed, size) {
    for (let i = 0; i < n; i++) { const a = rnd(0, 6.28), v = rnd(0.4, 1) * speed; add({ n: 'star_04', c: color, x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.6, z: rnd(2, 10), vz: rnd(20, 90), g: 260, s0: size, s1: size * 0.3, life: rnd(0.22, 0.4), add: true, drag: 3 }); }
  }
  function puff(x, y, n, opt) {
    opt = opt || {};
    for (let i = 0; i < n; i++) { const a = rnd(0, 6.28), v = rnd(10, opt.speed || 40); add({ n: pick(opt.names || ['whitePuff00', 'whitePuff06', 'whitePuff12', 'whitePuff18']), x: x + Math.cos(a) * rnd(0, opt.spread || 8), y: y + Math.sin(a) * rnd(0, opt.spread || 8) * 0.6, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.5 - (opt.rise || 6), z: opt.z || 4, vz: opt.vz || 8, s0: opt.s0 || 18, s1: opt.s1 || 40, a0: opt.a || 0.5, life: rnd(0.6, 1) * (opt.life || 1), drag: 1.5, delay: opt.delay ? rnd(0, opt.delay) : 0, vr: rnd(-1, 1), c: opt.c, fb: opt.fb || 'rgba(220,210,190,0.6)' }); }
  }
  function debris(x, y, n, color, power) {
    for (let i = 0; i < n; i++) { const a = rnd(0, 6.28), v = rnd(30, 120) * power; add({ n: 'dirt_01', c: color, x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.55, z: rnd(6, 26), vz: rnd(60, 200) * power, g: 520, s0: rnd(8, 15), s1: rnd(6, 11), a0: 1, a1: 0.6, fade: 'late', life: rnd(0.8, 1.3), vr: rnd(-8, 8), bounce: 1 }); }
  }
  function ring(x, y, r0, r1, color, life, lw) { add({ kind: 'ring', c: color, x, y, s0: r0, s1: r1, life, lw: lw || 2.5, ease: 'out', a0: 0.9, layer: 1 }); }
  function decal(x, y, size, color, life, name) { add({ n: name || 'scorch_01', c: color, x, y, s0: size, s1: size, a0: 0.55, a1: 0, fade: 'late', life: life || 30, layer: 0, sq: 0.55, r: rnd(0, 6.28) }); }
  function explosion(x, y, r, big) {
    add({ n: 'circle_05', c: '#fff2c0', x, y, z: 6, s0: r * 1.2, s1: r * 2.6, a0: 0.9, life: 0.18, add: true });
    for (let i = 0; i < (big ? 9 : 5); i++) { const a = rnd(0, 6.28), d = rnd(0, r * 0.5); add({ n: pick(['explosion01', 'explosion03', 'explosion05', 'explosion07', 'flash01', 'flash05']), x: x + Math.cos(a) * d, y: y + Math.sin(a) * d * 0.6, z: rnd(4, 14), vz: rnd(10, 40), s0: r * rnd(0.6, 0.9), s1: r * rnd(1.4, 2), life: rnd(0.35, 0.6), delay: rnd(0, 0.08), ease: 'out', vr: rnd(-2, 2), fb: 'rgba(255,160,60,0.8)' }); }
    puff(x, y, big ? 8 : 4, { names: ['blackSmoke00', 'blackSmoke08', 'blackSmoke16'], s0: r * 0.6, s1: r * 1.8, a: 0.55, rise: 18, life: 1.4, delay: 0.15, spread: r * 0.4, fb: 'rgba(60,55,50,0.5)' });
    sparks(x, y, big ? 10 : 6, '#ffcf70', 160, 12);
    decal(x, y, r * 1.9, '#2a1f18', 25);
  }

  const MAT = { wood: { chip: '#8a5a32', dust: 'rgba(190,160,120,0.6)', hit: 'hit_wood' }, stone: { chip: '#8d8a82', dust: 'rgba(200,198,190,0.6)', hit: 'hit_stone' } };
  const HIT_SOUND = ['hit_blade', 'hit_arrow', 'hit_blade', 'hit_magic', 'hit_heavy', 'hit_bullet', 'hit_punch', null];
  function emit(e) {
    switch (e.k) {
      case 'hit': {
        if (!near(e.x, e.y, 80)) { if (e.team === 1 && e.cls >= 0) play(HIT_SOUND[e.cls] || 'hit_punch', e.x, e.y, 0.6); return; }
        if (e.team === 1) { // enemy struck by our units
          const c = e.cls >= 0 ? CLS_COLOR[e.cls] : '#fff';
          add({ n: e.cls === 3 ? 'magic_05' : e.cls === 1 || e.cls === 5 ? 'star_06' : 'spark_05', c, x: e.x + rnd(-3, 3), y: e.y + rnd(-3, 3), s0: e.cls === 4 ? 26 : 18, s1: e.cls === 4 ? 40 : 30, life: 0.16, add: true, a0: 0.95 });
          if (Math.random() < 0.6) sparks(e.x, e.y, 2, c, 90, 9);
          if (e.cls >= 0 && HIT_SOUND[e.cls]) play(HIT_SOUND[e.cls], e.x, e.y);
        } else { // our unit hurt
          add({ n: 'star_06', c: '#ff8a70', x: e.x, y: e.y, s0: 14, s1: 22, life: 0.14, add: true, a0: 0.8 });
          if (!e.trap) play(e.src === 'brute' || e.src === 'commander' ? 'hit_heavy' : e.src === 'archer' || e.src === 'tower' ? 'hit_arrow' : 'hit_punch', e.x, e.y, 0.45);
        }
        return;
      }
      case 'hitS': {
        const m = MAT[e.mat] || MAT.wood;
        if (near(e.x, e.y, 80)) {
          debris(e.x + rnd(-10, 10), e.y + rnd(-8, 8), e.big ? 3 : 2, m.chip, 0.5);
          if (Math.random() < 0.5) puff(e.x, e.y + 6, 1, { s0: 12, s1: 26, a: 0.35, life: 0.7, fb: m.dust });
          if (e.cls === 7 || e.cls === 4) kick(e.cls === 7 ? 2.5 : 1.5, 0.15, e.x, e.y);
        }
        play(m.hit, e.x, e.y, e.big ? 1 : 0.85, rnd(0.88, 1.05));
        return;
      }
      case 'block': add({ n: 'circle_02', c: '#ffe59a', x: e.x, y: e.y, s0: 18, s1: 30, life: 0.3, add: true, sq: 1 }); play('block', e.x, e.y, 0.7); return;
      case 'die': {
        if (near(e.x, e.y, 60)) {
          puff(e.x, e.y + 4, e.big ? 5 : 3, { s0: 10, s1: e.big ? 34 : 24, a: 0.45, life: 0.8, rise: 4, fb: 'rgba(210,200,180,0.5)' });
          if (e.team === 1) add({ n: 'light_01', c: '#ffd36a', x: e.x, y: e.y - 6, s0: 10, s1: 26, life: 0.35, add: true, a0: 0.6 });
        }
        play('die', e.x, e.y, e.team === 1 ? 0.7 : 0.55, e.big ? 0.8 : rnd(0.95, 1.12));
        return;
      }
      case 'boom': {
        if (e.team === 0 && e.r >= 38) { explosion(e.x, e.y, e.r * 0.9, false); kick(3, 0.18, e.x, e.y); play('boom', e.x, e.y, 0.8); }
        else { add({ n: 'magic_05', c: e.team === 0 ? '#9fd8ff' : '#d07cff', x: e.x, y: e.y, s0: e.r * 0.8, s1: e.r * 2, life: 0.3, add: true, a0: 0.85 }); ring(e.x, e.y, e.r * 0.4, e.r * 1.1, e.team === 0 ? '#bfe6ff' : '#e0a0ff', 0.35, 2); play('hit_magic', e.x, e.y, 0.6); }
        return;
      }
      case 'burst': {
        add({ n: 'magic_05', c: e.team === 0 ? '#9fd8ff' : '#d07cff', x: e.x, y: e.y, s0: (e.r || 30) * 0.8, s1: (e.r || 30) * 2, life: 0.3, add: true, a0: 0.85 });
        ring(e.x, e.y, (e.r || 30) * 0.4, (e.r || 30) * 1.1, e.team === 0 ? '#bfe6ff' : '#e0a0ff', 0.35, 2);
        play('hit_magic', e.x, e.y, 0.5); return;
      }
      case 'collapse': {
        const m = MAT[e.mat] || MAT.wood, big = e.kind === 'hq' || e.kind === 'allyhq', size = e.size || 32;
        const wallish = e.kind === 'palisade' || e.kind === 'wall' || e.kind === 'woodgate' || e.kind === 'bastion';
        debris(e.x, e.y, big ? 26 : wallish ? 7 : 14, m.chip, big ? 1.4 : 1);
        puff(e.x, e.y + 6, big ? 18 : wallish ? 5 : 10, { s0: size * 0.35, s1: size * (big ? 1.4 : 1), a: 0.6, spread: size * 0.5, speed: big ? 90 : 55, life: big ? 2 : 1.4, delay: 0.25, fb: m.dust });
        if (!wallish) explosion(e.x, e.y, size * (big ? 0.9 : 0.55), big);
        decal(e.x, e.y + 4, size * (big ? 2.2 : 1.5), '#3a2c20', 60, 'dirt_03');
        kick(big ? 9 : wallish ? 2 : 4.5, big ? 0.6 : 0.3, e.x, e.y);
        play(big ? 'collapse_hq' : e.mat === 'stone' ? 'collapse_stone' : 'collapse_wood', e.x, e.y, wallish ? 0.6 : 1, big ? 1 : rnd(0.92, 1.06));
        if (big && e.team === 1) { for (let i = 0; i < 3; i++) setTimeout(() => explosion(e.x + rnd(-40, 40), e.y + rnd(-30, 30), rnd(26, 40), false), 150 + i * 220); }
        return;
      }
      case 'skill': skill(e); return;
      case 'muzzle': { if (!near(e.x, e.y, 40)) return; const a = Math.atan2(e.ty - e.y, e.tx - e.x); add({ n: 'muzzle_01', c: '#ffe9a0', x: e.x + Math.cos(a) * 12, y: e.y + Math.sin(a) * 12, s0: 16, s1: 20, life: 0.07, add: true, r: a + Math.PI / 2 }); puff(e.x + Math.cos(a) * 14, e.y + Math.sin(a) * 14, 1, { s0: 6, s1: 16, a: 0.35, life: 0.5 }); return; }
      case 'spike': add({ n: 'scratch_01', c: '#ff7050', x: e.x, y: e.y, s0: 18, s1: 24, life: 0.3, add: true }); play('spike', e.x, e.y, 0.7); return;
      case 'heal': add({ n: 'star_09', c: '#8eea8e', x: e.x, y: e.y - 14, z: 0, vz: 20, s0: 14, s1: 22, life: 0.5, add: true, a0: 0.8 }); play('heal', e.x, e.y, 0.6); return;
      case 'capture': {
        ring(e.x, e.y, 10, 90, '#7dd3ff', 0.9, 4); ring(e.x, e.y, 10, 60, '#ffffff', 0.6, 2);
        for (let i = 0; i < 16; i++) { const a = i / 16 * 6.28; add({ n: 'star_06', c: '#9fe3ff', x: e.x, y: e.y, vx: Math.cos(a) * 80, vy: Math.sin(a) * 45, z: 10, vz: 60, g: 60, s0: 14, s1: 6, life: 0.9, add: true, drag: 1.5 }); }
        play('capture', e.x, e.y, 1, 1); return;
      }
    }
  }
  function skill(e) {
    const x = e.x, y = e.y, c = CLS_COLOR[e.cls] || '#fff', vis = near(x, y, 120);
    play('skill' + e.cls, x, y, 1);
    if (!vis) return;
    switch (e.cls) {
      case 0: // 검사: 방패 강타 — golden shield flash on the knight + impact star on the target
        add({ n: 'circle_02', c: '#ffe08a', x: e.ux, y: e.uy - 12, s0: 16, s1: 34, life: 0.45, add: true, ease: 'out' });
        add({ n: 'star_09', c, x, y, s0: 30, s1: 46, life: 0.25, add: true }); sparks(x, y, 6, c, 130, 11); break;
      case 1: { // 궁수: 관통 사격 — streak + green burst
        const a = Math.atan2(y - e.uy, x - e.ux);
        add({ n: 'trace_01', c: '#d8ffb0', x: (x + e.ux) / 2, y: (y + e.uy) / 2 - 10, s0: Math.min(160, Math.hypot(x - e.ux, y - e.uy)), s1: 40, life: 0.22, add: true, r: a + Math.PI / 2, sq: 1 });
        add({ n: 'star_06', c, x, y, s0: 26, s1: 40, life: 0.25, add: true }); ring(x, y, 8, 60, '#c8ffa0', 0.3, 2); break;
      }
      case 2: // 쌍검사: 연속 베기 — crossed slashes
        add({ n: 'slash_01', c: '#e6ecff', x, y: y - 4, s0: 44, s1: 52, life: 0.2, add: true, r: 0.7 });
        add({ n: 'slash_01', c: '#c9d6ff', x, y: y - 4, s0: 44, s1: 52, life: 0.24, add: true, r: -0.8, delay: 0.07 });
        sparks(x, y, 5, '#dfe6ff', 120, 9); break;
      case 3: // 마법사: 마력 폭발
        add({ n: 'magic_03', c: '#9fd8ff', x, y, s0: 24, s1: 70, life: 0.4, add: true, ease: 'out', vr: 3 });
        add({ n: 'twirl_01', c: '#c9b4ff', x, y, s0: 30, s1: 66, life: 0.45, add: true, vr: 6 });
        ring(x, y, 10, 78, '#a8dcff', 0.4, 3); sparks(x, y, 8, '#bfe6ff', 150, 10); break;
      case 4: // 도끼병: 대지 강타 — shockwave + debris
        ring(x, y + 6, 8, 66, '#ffcf8a', 0.4, 4); ring(x, y + 6, 6, 44, '#fff0cc', 0.3, 2);
        debris(x, y + 4, 6, '#7b5a3a', 0.8); add({ n: 'scorch_01', c: '#ffb36a', x, y, s0: 40, s1: 56, life: 0.25, add: true }); kick(2.5, 0.16, x, y); break;
      case 5: { // 총병: 치명 사격
        add({ n: 'star_09', c: '#ffe9a0', x, y, s0: 30, s1: 50, life: 0.22, add: true });
        add({ kind: 'text', text: '치명!', c: '#ffe27a', x, y: y - 24, vz: 40, s0: 13, s1: 15, life: 0.7, fade: 'late' }); break;
      }
      case 6: { // 창병: 돌격 찌르기 — forward thrust streak
        const a = Math.atan2(y - e.uy, x - e.ux);
        add({ n: 'trace_01', c: '#bfeaff', x: x - Math.cos(a) * 20, y: y - Math.sin(a) * 20 - 6, s0: 70, s1: 30, life: 0.2, add: true, r: a + Math.PI / 2, sq: 1 });
        ring(x, y, 6, 55, '#bfeaff', 0.3, 2); sparks(x, y, 5, '#d6f2ff', 120, 9); break;
      }
      case 7: // 폭탄병: 대형 폭발
        explosion(x, y, 46, true); kick(4, 0.25, x, y); break;
    }
  }

  function reset() { P.length = 0; shake.t = 0; }
  function sfx(name, vol) { unlock(); return play(name, null, null, vol, 1); }
  const stats = { played: 0, sounds: 0, audioErr: 0, imgErr: 0, get particles() { return P.length; }, get images() { return !!(img.white && img.smoke); } };
  loadImages();
  root.OFFX = { emit, update, draw, offset, setView, sfx, reset, kick, setShake, get shakeOn() { return shakeOn; }, setGate(f) { gate = f; }, stats, unlock };
})(typeof self !== 'undefined' ? self : this);
