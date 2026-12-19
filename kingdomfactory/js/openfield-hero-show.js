/* Kingdom Factory v0.11 — OF-7.1 hero showcase stage
 * Big hero on a small practice ground with training dummies; plays any motion or a Q/W/E skill with its effects.
 * Used by the hero window (skill preview) and the motion review page.
 *   const st = OFHeroShow.stage(canvas, { base:'assets/of/heroes/' });
 *   st.setHero(cls); st.motion('walk'); st.skill(0..2); st.destroy();
 * needs SkeletonMotion (skeleton-player.js)
 */
(function (root) {
  'use strict';
  const IDS = ['knight', 'ranger', 'assassin', 'mage', 'orc', 'pirate', 'dragoon', 'engineer'];
  const CLIPS = { knight: ['dash', 'roar', 'spin'], ranger: ['aim', 'volley', 'roar'], assassin: ['dash', 'vanish', 'flurry'], mage: ['attack', 'channel', 'skill'], orc: ['leap', 'roar', 'skill'], pirate: ['aim', 'burst', 'toss'], dragoon: ['dash', 'brace', 'toss'], engineer: ['attack', 'plant', 'plant'] };
  const COLOR = ['#ffd76a', '#b8e986', '#b9a3ff', '#7fd1ff', '#ff9a5a', '#ff7aa8', '#5ee0c0', '#ffb347'];
  const cache = {};
  function loadData(base, cls) {
    const id = IDS[cls];
    if (!cache[id]) cache[id] = fetch(base + id + '.json').then(r => r.json()).then(d => new Promise((ok, no) => { const im = new Image(); im.onload = () => ok({ d, im }); im.onerror = no; im.src = base + d.atlas; }));
    return cache[id];
  }
  function natHeight(d, im) { const sk = root.SkeletonMotion.create(d, im); let top = 0; try { top = Math.abs(sk.point('head', 0, 0)[1]); } catch (e) { } return Math.max(300, top * 1.25 || d.legLen * 2.6); }
  // game side: one pack per hero, a fresh skeleton per unit
  const packs = {};
  function load(cls, base) { base = base || ((root.KF_OFFX_BASE || 'assets/of/') + 'heroes/'); return packs[cls] || (packs[cls] = loadData(base, cls).then(({ d, im }) => ({ data: d, im, natH: natHeight(d, im), sk: true }))); }
  function make(pack) { const sk = root.SkeletonMotion.create(pack.data, pack.im); sk.play('idle'); return sk; }
  const R = Math.random, TAU = Math.PI * 2;
  const lerp = (a, b, t) => a + (b - a) * t, ease = t => 1 - Math.pow(1 - t, 3);

  function stage(cv, opt) {
    opt = opt || {};
    const base = opt.base || ((root.KF_OFFX_BASE || 'assets/of/') + 'heroes/');
    const ctx = cv.getContext('2d');
    const S = { cls: -1, sk: null, data: null, parts: [], rings: [], projs: [], zones: [], texts: [], timers: [], fx: [], heroX: 0, heroY: 0, alpha: 1, shake: 0, t: 0, raf: 0, dead: false, buff: null, busy: false, small: !!opt.small };
    const dummies = [];
    function resetDummies(gate) {
      dummies.length = 0;
      if (gate) dummies.push({ x: 340, kind: 'gate', hp: 1, flash: 0, off: 0, tint: null, stun: 0 });
      else for (const x of [280, 380, 480]) dummies.push({ x, kind: 'dummy', flash: 0, off: 0, tint: null, stun: 0 });
    }
    resetDummies(false);
    // ---------- layout ----------
    let W = 0, H = 0, sc = 1, gx = 0, gy = 0, dpr = 1;
    function layout() {
      dpr = Math.min(2, root.devicePixelRatio || 1);
      const r = cv.getBoundingClientRect(); W = Math.max(200, r.width); H = Math.max(160, r.height);
      if (cv.width !== Math.round(W * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
      sc = Math.min(W / 720, H / 420); gx = W * 0.16; gy = H * 0.88;
    }
    const X = x => gx + x * sc, Y = y => gy + y * sc;
    // ---------- fx primitives (stage units: x right, y up from ground negative) ----------
    const P = {
      burst(x, y, n, col, sp, size, life, grav) { for (let i = 0; i < n; i++) { const a = R() * TAU, v = sp * (0.3 + R() * 0.7); S.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.7 - sp * 0.2, life: life * (0.6 + R() * 0.5), t: 0, size: size * (0.6 + R() * 0.6), col, grav: grav == null ? 300 : grav, glow: true }); } },
      smoke(x, y, n, col, size, life) { for (let i = 0; i < n; i++) S.parts.push({ x: x + (R() - 0.5) * size, y: y - R() * size * 0.5, vx: (R() - 0.5) * 40, vy: -20 - R() * 30, life: life * (0.7 + R() * 0.5), t: 0, size: size * (0.5 + R() * 0.6), grow: 1.8, col: col || 'rgba(70,70,80,0.35)', grav: 0, soft: true }); },
      ring(x, y, r0, r1, col, life, w) { S.rings.push({ x, y, r0, r1, col, life, t: 0, w: w || 4 }); },
      glow(x, y, r, col, life) { S.fx.push({ k: 'glow', x, y, r, col, life, t: 0 }); },
      slash(x, y, r, a0, a1, col, life, w) { S.fx.push({ k: 'slash', x, y, r, a0, a1, col, life, t: 0, w: w || 10 }); },
      line(x0, y0, x1, y1, col, w, life) { S.fx.push({ k: 'line', x0, y0, x1, y1, col, w, life, t: 0 }); },
      stars(d) { d.stun = 1.2; },
      text(x, y, s, col) { S.texts.push({ x, y, s, col, t: 0, life: 0.9 }); },
      proj(o) { o.t = 0; S.projs.push(o); },
      zone(o) { o.t = 0; S.zones.push(o); return o; },
      later(dt, fn) { S.timers.push({ at: S.t + dt, fn }); },
      shake(v) { S.shake = Math.max(S.shake, v); },
      hit(d, dmg, col) { if (!d) return; d.flash = 0.25; d.off = d.kind === 'gate' ? 4 : 10; P.text(d.x + (R() - 0.5) * 16, -150 - R() * 20, dmg, col || '#fff'); P.burst(d.x, -70, 6, '#fff3c0', 160, 3, 0.35); }
    };
    const hand = () => S.sk ? handPos() : { x: S.heroX + 40, y: -90 };
    function handPos() { try { const b = S.data.bones.find(b => b.name === 'weapon') ? 'weapon' : 'armLN'; const p = S.sk.point(b, 0, 0); return { x: S.heroX + p[0] * S.k, y: S.heroY + p[1] * S.k }; } catch (e) { return { x: S.heroX + 40, y: -90 }; } }
    const near = (x, r) => dummies.filter(d => Math.abs(d.x - x) <= r);
    // ---------- skill scripts ----------
    // each: start(e) is called at once; on(i) at the clip's i-th event (hit/release)
    const SCRIPTS = [
      { // 세라 Q 방패 돌진
        start() { S.move = { from: 0, to: 170, t0: 0.15, t1: 0.3 }; P.later(0.12, () => P.smoke(S.heroX, -10, 6, 'rgba(160,140,110,0.5)', 26, 0.6)); },
        on() { const d = dummies[0]; P.hit(d, '1,840', '#ffe27a'); P.stars(d); d.push = 40; P.ring(d.x - 20, -70, 10, 70, '#ffe9a0', 0.4, 5); P.shake(5); }
      },
      { // 세라 W 수호의 함성
        on() { const h = S.heroX; P.ring(h, -20, 20, 280, '#ffd76a', 0.8, 6); P.ring(h, -20, 10, 200, '#fff3c0', 0.6, 3); P.burst(h, -120, 18, '#ffe9a0', 220, 4, 0.8, -40); S.buff = { col: 'rgba(255,215,106,', t: 0, life: 3, kind: 'shield' }; }
      },
      { // 세라 E 회전 베기
        on(i) { const h = S.heroX; P.slash(h, -70, 105, 0, TAU, i === 2 ? '#fff6c8' : '#ffe08a', 0.3, 14); near(h, 150).forEach(d => P.hit(d, ['920', '960', '1,010'][i], '#ffe27a')); P.shake(3); }
      },
      { // 리안 Q 관통 화살
        on() { const hp = hand(); P.proj({ k: 'arrow', x0: hp.x + 20, y0: hp.y, x1: 620, y1: hp.y, dur: 0.3, col: '#e9ffc8', pierce: true }); P.line(hp.x + 20, hp.y, 620, hp.y, 'rgba(220,255,180,0.9)', 4, 0.35); }
      },
      { // 리안 W 화살비
        on() { const hp = hand(); for (let i = 0; i < 3; i++) P.proj({ k: 'arrow', x0: hp.x, y0: hp.y, x1: hp.x + 60 + i * 20, y1: -460, dur: 0.35, col: '#e9ffc8' }); P.later(0.45, () => { const z = P.zone({ k: 'rain', x: 380, r: 120, life: 2.6 }); for (let k = 0; k < 5; k++) P.later(0.3 + k * 0.5, () => near(380, 130).forEach(d => P.hit(d, '410', '#d8ffb0'))); }); }
      },
      { // 리안 E 매의 눈
        on() { const h = S.heroX; P.glow(h + 10, -230, 50, 'rgba(190,255,140,', 0.9); P.ring(h, -20, 20, 140, '#c8ffa0', 0.6, 4); S.buff = { col: 'rgba(190,255,140,', t: 0, life: 3, kind: 'haste' }; }
      },
      { // 카게 Q 그림자 도약
        start() { P.later(0.18, () => { P.smoke(S.heroX, -60, 10, 'rgba(70,50,110,0.32)', 40, 0.7); S.heroX = dummies[1].x + 70; S.flip = -1; P.smoke(S.heroX, -60, 10, 'rgba(70,50,110,0.32)', 40, 0.7); }); },
        on() { const d = dummies[1]; P.slash(d.x, -80, 70, -0.9, 0.9, '#d8c8ff', 0.25, 12); P.slash(d.x, -80, 70, 2.2, 4, '#b9a3ff', 0.25, 10); P.hit(d, '2,150', '#e6dcff'); P.shake(3); }
      },
      { // 카게 W 은신
        on() { P.smoke(S.heroX, -70, 16, 'rgba(70,50,110,0.3)', 50, 0.9); P.burst(S.heroX, -100, 10, '#b9a3ff', 120, 3, 0.7, -60); S.buff = { col: 'rgba(185,163,255,', t: 0, life: 2.2, kind: 'stealth' }; }
      },
      { // 카게 E 연속 베기
        start() { S.move = { from: 0, to: 170, t0: 0, t1: 0.08 }; },
        on(i) { const d = dummies[0]; const a = i % 2 ? 2.4 : -0.6; P.slash(d.x - 10, -85, 62, a, a + 1.9, i % 2 ? '#b9a3ff' : '#efe8ff', 0.18, 9); P.hit(d, String(560 + i * 15), '#e6dcff'); }
      },
      { // 오르벤 Q 화염구
        on() { const hp = hand(); const d = dummies[1]; P.proj({ k: 'fire', x0: hp.x, y0: hp.y, x1: d.x, y1: -80, dur: 0.4, onEnd() { P.glow(d.x, -70, 110, 'rgba(255,150,50,', 0.5); P.burst(d.x, -70, 26, '#ffb060', 260, 5, 0.7); P.ring(d.x, -10, 10, 100, '#ff9a40', 0.5, 5); near(d.x, 100).forEach(v => P.hit(v, '1,960', '#ffb070')); P.zone({ k: 'burn', x: d.x, r: 80, life: 2 }); P.shake(5); } }); }
      },
      { // 오르벤 W 얼음 폭풍
        on() { const hp = hand(); P.glow(hp.x, hp.y, 40, 'rgba(160,220,255,', 0.5); P.later(0.15, () => { P.zone({ k: 'ice', x: 380, r: 140, life: 3 }); dummies.forEach(d => d.tint = { col: 'rgba(150,210,255,0.45)', until: S.t + 3 }); for (let k = 0; k < 6; k++) P.later(0.2 + k * 0.45, () => near(380, 150).forEach(d => P.hit(d, '180', '#bfe6ff'))); }); }
      },
      { // 오르벤 E 마력 폭발
        on() { const h = S.heroX; P.glow(h, -90, 220, 'rgba(120,220,255,', 0.6); P.ring(h, -20, 20, 320, '#9fe0ff', 0.7, 8); P.ring(h, -20, 10, 240, '#e0fff6', 0.5, 3); P.burst(h, -90, 30, '#bff0ff', 340, 4, 0.8, 0); dummies.forEach(d => P.hit(d, '2,400', '#bfefff')); P.shake(7); }
      },
      { // 브로크 Q 도약 강타
        start() { S.move = { from: 0, to: 120, t0: 0.18, t1: 0.6 }; },
        on() { const x = S.heroX + 70; P.ring(x, -10, 10, 120, '#ffcf8a', 0.5, 7); P.burst(x, -20, 22, '#8a6a44', 260, 5, 0.9, 500); P.smoke(x, -10, 10, 'rgba(140,110,80,0.5)', 50, 0.9); near(x, 110).forEach(d => { P.hit(d, '1,780', '#ffcf8a'); P.stars(d); }); P.shake(9); }
      },
      { // 브로크 W 광폭화
        on() { const h = S.heroX; P.ring(h, -20, 20, 160, '#ff5a3a', 0.6, 6); P.burst(h, -110, 20, '#ff6a40', 200, 5, 0.8, -80); S.buff = { col: 'rgba(255,80,50,', t: 0, life: 3.2, kind: 'rage' }; }
      },
      { // 브로크 E 성문 파괴
        gate: true,
        start() { S.move = { from: 0, to: 190, t0: 0, t1: 0.25 }; },
        on() { const d = dummies[0]; P.hit(d, '×4  6,200', '#ffb070'); d.crack = (d.crack || 0) + 1; P.burst(d.x - 10, -90, 22, '#9a7a52', 280, 5, 0.9, 500); P.ring(d.x - 20, -60, 10, 110, '#ffcf8a', 0.4, 6); P.shake(8); }
      },
      { // 바이올렛 Q 저격
        on() { const hp = hand(); const d = dummies[2]; P.glow(hp.x + 30, hp.y, 30, 'rgba(255,235,170,', 0.15); P.line(hp.x + 30, hp.y, d.x, -95, 'rgba(255,245,200,1)', 3, 0.25); P.hit(d, '치명 4,980', '#ffd060'); P.burst(d.x, -95, 12, '#ffe9a0', 220, 3, 0.4); P.shake(4); }
      },
      { // 바이올렛 W 연발 사격
        on(i) { const hp = hand(); const d = dummies[i % 3]; P.glow(hp.x + 30, hp.y, 22, 'rgba(255,235,170,', 0.1); P.line(hp.x + 30, hp.y, d.x, -90 + (R() - 0.5) * 30, 'rgba(255,240,190,0.95)', 2, 0.15); P.hit(d, '620', '#ffe0a0'); }
      },
      { // 바이올렛 E 연막탄
        on() { const hp = { x: S.heroX + 20, y: -150 }; P.proj({ k: 'grenade', x0: hp.x, y0: hp.y, x1: 380, y1: -12, dur: 0.6, arc: 160, onEnd() { P.burst(380, -20, 10, '#cfcfcf', 140, 3, 0.4); P.zone({ k: 'smoke', x: 380, r: 130, life: 3.2 }); } }); }
      },
      { // 드라칸 Q 돌격 찌르기
        start() { S.move = { from: 0, to: 150, t0: 0.15, t1: 0.42 }; },
        on() { const x = S.heroX + 150; P.line(S.heroX + 40, -110, x + 80, -110, 'rgba(200,245,255,0.95)', 6, 0.25); near(x, 110).forEach(d => { P.hit(d, '1,700', '#c8fff0'); d.push = 30; }); P.shake(4); }
      },
      { // 드라칸 W 창벽
        on() { P.zone({ k: 'wall', x: S.heroX + 70, r: 60, life: 3 }); P.ring(S.heroX, -20, 20, 120, '#5ee0c0', 0.5, 5); S.buff = { col: 'rgba(94,224,192,', t: 0, life: 3, kind: 'shield' }; }
      },
      { // 드라칸 E 투창
        on() { const hp = hand(); P.proj({ k: 'spear', x0: hp.x, y0: -160, x1: 640, y1: -120, dur: 0.45, pierce: true, col: '#ffb050' }); }
      },
      { // 피피 Q 대형 폭탄
        on() { const hp = hand(); const d = dummies[1]; P.proj({ k: 'bomb', x0: hp.x, y0: hp.y, x1: d.x, y1: -14, dur: 0.6, arc: 180, onEnd() { P.later(0.35, () => { P.glow(d.x, -60, 140, 'rgba(255,170,60,', 0.5); P.burst(d.x, -50, 34, '#ffb050', 330, 6, 0.9); P.smoke(d.x, -40, 12, 'rgba(70,60,55,0.6)', 60, 1.1); P.ring(d.x, -10, 10, 130, '#ffb050', 0.5, 7); near(d.x, 130).forEach(v => P.hit(v, '2,400', '#ffcf80')); P.shake(9); }); } }); }
      },
      { // 피피 W 지뢰 설치
        on() { const ms = [200, 290, 380].map(x => P.zone({ k: 'mine', x, r: 10, life: 2.4 })); P.later(1.2, () => ms.forEach((m, i) => P.later(i * 0.18, () => { m.life = 0; P.glow(m.x, -20, 70, 'rgba(255,150,60,', 0.4); P.burst(m.x, -20, 14, '#ffb050', 220, 4, 0.6); near(m.x, 70).forEach(d => P.hit(d, '1,500', '#ffcf80')); P.shake(4); }))); }
      },
      { // 피피 E 공성 폭약
        gate: true,
        start() { S.move = { from: 0, to: 220, t0: 0, t1: 0.25 }; },
        on() { const d = dummies[0]; const z = P.zone({ k: 'charge', x: d.x - 30, r: 10, life: 3.1, at: S.t + 3 }); P.later(3, () => { z.life = 0; P.glow(d.x, -80, 180, 'rgba(255,160,60,', 0.6); P.burst(d.x, -80, 40, '#ffb050', 360, 6, 1); P.burst(d.x, -60, 20, '#9a7a52', 300, 5, 1, 500); P.ring(d.x, -10, 10, 160, '#ffb050', 0.6, 8); P.hit(d, '×6  9,800', '#ffb070'); d.crack = 3; P.shake(12); }); }
      }
    ];
    // ---------- hero ----------
    async function setHero(cls) {
      S.cls = cls; const my = ++S.loadId;
      const { d, im } = await loadData(base, cls);
      if (my !== S.loadId || S.dead) return;
      S.data = d; S.sk = root.SkeletonMotion.create(d, im); S.sk.play('idle'); S.natH = natHeight(d, im);
      S.sk.on('end', () => { if (S.clipBusy) { S.clipBusy = false; S.sk.play('idle', { fade: 0.15 }); } });
      resetStage();
    }
    S.loadId = 0;
    function resetStage(gate) { S.timers.length = 0; S.projs.length = 0; S.texts.length = 0; S.after = null; S.back = 0; S.heroX = 0; S.flip = 1; S.move = null; S.buff = null; S.zones.length = 0; resetDummies(!!gate); }
    function motion(name) {
      if (!S.sk) return; resetStage(); S.script = null;
      const loop = S.data.clips[name] && S.data.clips[name].loop;
      S.clipBusy = !loop; S.sk.play(name, { restart: true, fade: 0.12 });
    }
    function skill(slot) {
      if (!S.sk) return;
      const id = S.cls * 3 + slot, sc0 = SCRIPTS[id], clip = CLIPS[IDS[S.cls]][slot];
      resetStage(!!sc0.gate);
      S.script = sc0; S.evN = 0; S.clipT0 = S.t; S.clipDur = S.data.clips[clip].duration;
      S.clipBusy = true; S.sk.play(clip, { restart: true, fade: 0.08 });
      S.sk.handlers = { end: S.sk.handlers.end };
      S.sk.on('hit', () => { if (S.script === sc0 && sc0.on) sc0.on(S.evN++); });
      S.sk.on('release', () => { if (S.script === sc0 && sc0.on) sc0.on(S.evN++); });
      if (sc0.start) sc0.start();
      if (opt.onSkill) opt.onSkill(slot);
    }
    // ---------- update / draw ----------
    function update(dt) {
      S.t += dt;
      for (let i = S.timers.length - 1; i >= 0; i--) if (S.t >= S.timers[i].at) { const f = S.timers[i].fn; S.timers.splice(i, 1); try { f(); } catch (e) { } }
      if (S.sk) S.sk.update(dt);
      if (S.move && S.clipBusy) { const u = Math.max(0, Math.min(1, ((S.t - S.clipT0) / S.clipDur - S.move.t0) / Math.max(0.01, S.move.t1 - S.move.t0))); S.heroX = lerp(S.move.from, S.move.to, ease(u)); if (u > 0 && u < 1 && R() < 0.5) S.after = (S.after || []).concat([{ x: S.heroX, t: 0 }]).slice(-5); }
      if (S.after) for (const a of S.after) a.t += dt;
      for (const p of S.parts) { p.t += dt; p.vy += p.grav * dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.y > 0 && p.grav > 0) { p.y = 0; p.vy *= -0.3; p.vx *= 0.6; } }
      S.parts = S.parts.filter(p => p.t < p.life);
      for (const a of [S.rings, S.fx, S.texts]) { for (const o of a) o.t += dt; }
      S.rings = S.rings.filter(o => o.t < o.life); S.fx = S.fx.filter(o => o.t < o.life); S.texts = S.texts.filter(o => o.t < o.life);
      for (const z of S.zones) z.t += dt; S.zones = S.zones.filter(z => z.t < z.life);
      for (const p of S.projs) {
        p.t += dt; const u = Math.min(1, p.t / p.dur);
        p.x = lerp(p.x0, p.x1, u); p.y = lerp(p.y0, p.y1, u) - (p.arc ? Math.sin(u * Math.PI) * p.arc : 0);
        if (p.pierce) for (const d of dummies) if (!p.hitSet) p.hitSet = new Set(); for (const d of p.pierce ? dummies : []) if (!p.hitSet.has(d) && p.x >= d.x - 10) { p.hitSet.add(d); P.hit(d, p.k === 'spear' ? '1,800' : '2,200', p.k === 'spear' ? '#c8fff0' : '#e9ffc8'); }
        if (p.k === 'fire' && R() < 0.8) S.parts.push({ x: p.x, y: p.y, vx: -40 + R() * 20, vy: -20 + R() * 40, life: 0.35, t: 0, size: 8, col: '#ffb050', grav: 0, glow: true });
        if (u >= 1 && !p.done) { p.done = true; if (p.onEnd) p.onEnd(); }
      }
      S.projs = S.projs.filter(p => !p.done);
      for (const d of dummies) { d.flash = Math.max(0, d.flash - dt); d.off *= Math.pow(0.002, dt); d.stun = Math.max(0, d.stun - dt); if (d.push) { d.x += d.push * dt * 4; d.push = Math.max(0, d.push - dt * 160); } if (d.tint && S.t > d.tint.until) d.tint = null; }
      if (S.buff) { S.buff.t += dt; if (S.buff.t > S.buff.life) S.buff = null; }
      S.shake = Math.max(0, S.shake - dt * 30);
      if (!S.clipBusy && !S.timers.length && !S.projs.length && S.script && S.t - S.clipT0 > S.clipDur + 0.6 && !S.zones.length) { S.script = null; S.back = 0.01; }
      if (S.back) { S.back += dt; S.heroX = lerp(S.heroX, 0, Math.min(1, dt * 5)); if (Math.abs(S.heroX) < 1) { S.heroX = 0; S.flip = 1; S.back = 0; resetDummies(false); } }
    }
    function ell(x, y, r, k) { ctx.beginPath(); ctx.ellipse(X(x), Y(y), r * sc, r * sc * (k || 0.32), 0, 0, TAU); }
    function drawDummy(d) {
      const x = X(d.x + (d.off ? Math.sin(S.t * 60) * d.off * 0.3 : 0)), y = Y(0), s = sc;
      ctx.save();
      ctx.fillStyle = 'rgba(0,0,0,0.25)'; ell(d.x, 0, d.kind === 'gate' ? 70 : 34); ctx.fill();
      if (d.kind === 'gate') {
        ctx.fillStyle = '#6b4a2c'; ctx.fillRect(x - 46 * s, y - 190 * s, 92 * s, 190 * s);
        ctx.fillStyle = '#7f5a36'; for (let i = 0; i < 4; i++) ctx.fillRect(x - 44 * s + i * 23 * s, y - 186 * s, 20 * s, 184 * s);
        ctx.fillStyle = '#3d3d42'; ctx.fillRect(x - 50 * s, y - 140 * s, 100 * s, 12 * s); ctx.fillRect(x - 50 * s, y - 60 * s, 100 * s, 12 * s);
        ctx.fillStyle = '#9b9ba3'; ctx.fillRect(x - 58 * s, y - 204 * s, 116 * s, 18 * s);
        if (d.crack) { ctx.strokeStyle = '#1f140b'; ctx.lineWidth = 3 * s; ctx.beginPath(); for (let c = 0; c < d.crack; c++) { ctx.moveTo(x + (-20 + c * 18) * s, y - (170 - c * 20) * s); ctx.lineTo(x + (-2 + c * 10) * s, y - (110 - c * 10) * s); ctx.lineTo(x + (-24 + c * 16) * s, y - (40 + c * 6) * s); } ctx.stroke(); }
      } else {
        ctx.strokeStyle = '#5b3d22'; ctx.lineWidth = 6 * s; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - 150 * s); ctx.stroke();
        ctx.lineWidth = 5 * s; ctx.beginPath(); ctx.moveTo(x - 38 * s, y - 110 * s); ctx.lineTo(x + 38 * s, y - 110 * s); ctx.stroke();
        ctx.fillStyle = '#c9a25a'; ctx.beginPath(); ctx.ellipse(x, y - 95 * s, 26 * s, 44 * s, 0, 0, TAU); ctx.fill();
        ctx.fillStyle = '#d8b46c'; ctx.beginPath(); ctx.arc(x, y - 160 * s, 20 * s, 0, TAU); ctx.fill();
        ctx.strokeStyle = '#8a6a34'; ctx.lineWidth = 2 * s; ctx.beginPath(); ctx.ellipse(x, y - 95 * s, 12 * s, 18 * s, 0, 0, TAU); ctx.stroke();
      }
      if (d.tint) { ctx.globalCompositeOperation = 'source-atop'; }
      ctx.restore();
      if (d.tint) { ctx.save(); ctx.fillStyle = d.tint.col; ctx.beginPath(); ctx.ellipse(x, y - 110 * sc, 34 * sc, 70 * sc, 0, 0, TAU); ctx.fill(); ctx.restore(); }
      if (d.flash > 0) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = `rgba(255,255,255,${d.flash * 1.6})`; ctx.beginPath(); ctx.ellipse(x, y - 110 * sc, (d.kind === 'gate' ? 50 : 34) * sc, 80 * sc, 0, 0, TAU); ctx.fill(); ctx.restore(); }
      if (d.stun > 0) { ctx.save(); ctx.fillStyle = '#ffe27a'; for (let i = 0; i < 3; i++) { const a = S.t * 6 + i * 2.1; ctx.beginPath(); ctx.arc(x + Math.cos(a) * 22 * sc, y - (190 + Math.sin(a) * 6) * sc, 4 * sc, 0, TAU); ctx.fill(); } ctx.restore(); }
    }
    function drawZone(z) {
      const k = Math.min(1, z.t / 0.2, (z.life - z.t) / 0.4), t = S.t;
      ctx.save(); ctx.globalAlpha = Math.max(0, k);
      if (z.k === 'ice') { ctx.fillStyle = 'rgba(150,215,255,0.25)'; ctx.strokeStyle = 'rgba(210,245,255,0.9)'; ctx.lineWidth = 3; ell(z.x, -4, z.r); ctx.fill(); ctx.stroke(); ctx.strokeStyle = 'rgba(240,252,255,0.95)'; ctx.lineWidth = 1.6; for (let i = 0; i < 18; i++) { const a = i * 0.9 + t, rr = z.r * ((i * 37 % 10) / 10), px = X(z.x + Math.cos(a) * rr), py = Y(-((t * 80 + i * 40) % 220)); ctx.beginPath(); for (let j = 0; j < 3; j++) { const b = j * Math.PI / 3; ctx.moveTo(px - Math.cos(b) * 5, py - Math.sin(b) * 5); ctx.lineTo(px + Math.cos(b) * 5, py + Math.sin(b) * 5); } ctx.stroke(); } }
      else if (z.k === 'rain') { ctx.strokeStyle = 'rgba(220,255,180,0.85)'; ctx.setLineDash([8, 6]); ctx.lineWidth = 2; ell(z.x, -4, z.r); ctx.stroke(); ctx.setLineDash([]); ctx.strokeStyle = 'rgba(235,255,210,0.95)'; ctx.lineWidth = 2; for (let i = 0; i < 16; i++) { const ph = (t * 2.6 + i * 0.37) % 1, px = X(z.x + ((i * 53 % 17) / 17 - 0.5) * z.r * 2), py = Y(-300 * (1 - ph)); ctx.beginPath(); ctx.moveTo(px - 3, py - 18); ctx.lineTo(px, py); ctx.stroke(); } }
      else if (z.k === 'burn') { const g = ctx.createRadialGradient(X(z.x), Y(-4), 2, X(z.x), Y(-4), z.r * sc); g.addColorStop(0, 'rgba(255,140,40,0.45)'); g.addColorStop(1, 'rgba(255,80,20,0)'); ctx.fillStyle = g; ell(z.x, -4, z.r); ctx.fill(); for (let i = 0; i < 8; i++) { const f = (t * 1.6 + i / 8) % 1; ctx.fillStyle = `rgba(255,${140 + i * 12},50,${0.85 - f * 0.85})`; ctx.beginPath(); ctx.ellipse(X(z.x + (i / 8 - 0.5) * z.r * 1.4), Y(-f * 70), 5 * sc, 10 * sc, 0, 0, TAU); ctx.fill(); } }
      else if (z.k === 'smoke') { for (let i = 0; i < 12; i++) { const a = i * 0.7 + t * 0.2, rr = z.r * 0.6 * ((i % 4) / 3); ctx.fillStyle = `rgba(150,150,155,${0.32 + 0.05 * Math.sin(t + i)})`; ctx.beginPath(); ctx.arc(X(z.x + Math.cos(a) * rr), Y(-40 - Math.abs(Math.sin(a)) * 50), z.r * 0.45 * sc, 0, TAU); ctx.fill(); } }
      else if (z.k === 'mine') { ctx.fillStyle = '#2b2b2e'; ell(z.x, -3, 22, 0.45); ctx.fill(); ctx.fillStyle = Math.sin(t * 10 + z.x) > 0 ? '#ff4030' : '#702018'; ctx.beginPath(); ctx.arc(X(z.x), Y(-8), 3 * sc, 0, TAU); ctx.fill(); }
      else if (z.k === 'charge') { const left = Math.max(0, z.at - S.t); ctx.fillStyle = '#3a2a1a'; ctx.fillRect(X(z.x) - 12 * sc, Y(-80), 24 * sc, 34 * sc); ctx.fillStyle = '#c03020'; ctx.fillRect(X(z.x) - 12 * sc, Y(-70), 24 * sc, 6 * sc); ctx.font = `bold ${Math.round(22 * sc)}px system-ui`; ctx.textAlign = 'center'; ctx.lineWidth = 4; ctx.strokeStyle = '#000'; ctx.strokeText(Math.ceil(left), X(z.x), Y(-100)); ctx.fillStyle = '#ffcf60'; ctx.fillText(Math.ceil(left), X(z.x), Y(-100)); }
      else if (z.k === 'wall') { for (let i = 0; i < 5; i++) { const px = X(z.x + i * 6), ph = 0.6 + 0.4 * Math.sin(t * 5 + i); ctx.fillStyle = `rgba(94,224,192,${0.16 * ph})`; ctx.fillRect(px - 4 * sc, Y(-200), 8 * sc, 200 * sc); } ctx.strokeStyle = 'rgba(160,255,230,0.8)'; ctx.lineWidth = 2; ctx.strokeRect(X(z.x) - 6 * sc, Y(-205), 36 * sc, 205 * sc); }
      ctx.restore();
    }
    function drawHeroAt(x, alpha, small) {
      if (!S.sk) return;
      const k = S.k = (small ? 92 : 240) / S.natH;
      ctx.save(); ctx.globalAlpha = alpha;
      S.sk.draw(ctx, X(x), Y(0), { scale: k * (small ? 1 : sc), flip: S.flip < 0 });
      ctx.restore();
    }
    function draw() {
      layout();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
      const sh = S.shake; if (sh) ctx.translate((R() - 0.5) * sh, (R() - 0.5) * sh);
      // ground
      const g = ctx.createLinearGradient(0, gy - 40 * sc, 0, H); g.addColorStop(0, 'rgba(95,130,70,0)'); g.addColorStop(0.3, 'rgba(95,130,70,0.55)'); g.addColorStop(1, 'rgba(70,100,52,0.85)'); ctx.fillStyle = g; ctx.fillRect(0, gy - 40 * sc, W, H);
      for (const z of S.zones) if (z.k !== 'charge' && z.k !== 'wall') drawZone(z);
      // hero shadow + buff under
      if (S.sk) { ctx.fillStyle = 'rgba(0,0,0,0.28)'; ell(S.heroX, 0, 60); ctx.fill(); if (S.cls >= 0) { ctx.strokeStyle = COLOR[S.cls]; ctx.globalAlpha = 0.6; ctx.lineWidth = 2.5; ell(S.heroX, 0, 70); ctx.stroke(); ctx.globalAlpha = 1; } }
      const order = dummies.slice();
      for (const d of order) drawDummy(d);
      for (const z of S.zones) if (z.k === 'charge') drawZone(z);
      if (S.after) for (const a of S.after) if (a.t < 0.25) drawHeroAt(a.x, 0.25 * (1 - a.t / 0.25));
      let alpha = 1; if (S.buff && S.buff.kind === 'stealth') alpha = 0.35;
      drawHeroAt(S.heroX, alpha);
      for (const z of S.zones) if (z.k === 'wall') drawZone(z);
      if (S.buff) { const b = S.buff, f = Math.min(1, b.t / 0.2, (b.life - b.t) / 0.4); ctx.save(); ctx.globalCompositeOperation = 'lighter';
        if (b.kind === 'shield') { ctx.strokeStyle = b.col + (0.5 * f) + ')'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(X(S.heroX), Y(-140), 90 * sc, 160 * sc, 0, 0, TAU); ctx.stroke(); ctx.fillStyle = b.col + (0.08 * f) + ')'; ctx.fill(); }
        else if (b.kind === 'rage' || b.kind === 'haste') { for (let i = 0; i < 10; i++) { const ph = (S.t * 1.8 + i / 10) % 1, px = X(S.heroX + (i / 10 - 0.5) * 120); ctx.fillStyle = b.col + ((1 - ph) * 0.6 * f) + ')'; ctx.beginPath(); ctx.ellipse(px, Y(-ph * 240), 6 * sc, 16 * sc, 0, 0, TAU); ctx.fill(); } }
        ctx.restore(); }
      // projectiles
      for (const p of S.projs) {
        ctx.save(); const px = X(p.x), py = Y(p.y), a = Math.atan2((p.y1 - p.y0) - (p.arc ? Math.cos((p.t / p.dur) * Math.PI) * p.arc * Math.PI : 0), (p.x1 - p.x0) || 1);
        ctx.translate(px, py); ctx.rotate(a);
        if (p.k === 'arrow') { ctx.strokeStyle = '#6b4a2c'; ctx.lineWidth = 2.5 * sc; ctx.beginPath(); ctx.moveTo(-28 * sc, 0); ctx.lineTo(10 * sc, 0); ctx.stroke(); ctx.fillStyle = '#ddd'; ctx.beginPath(); ctx.moveTo(14 * sc, 0); ctx.lineTo(6 * sc, -4 * sc); ctx.lineTo(6 * sc, 4 * sc); ctx.fill(); }
        else if (p.k === 'spear') { ctx.strokeStyle = '#3a2a22'; ctx.lineWidth = 4 * sc; ctx.beginPath(); ctx.lineWidth = 6 * sc; ctx.moveTo(-150 * sc, 0); ctx.lineTo(40 * sc, 0); ctx.stroke(); ctx.fillStyle = '#ff9a3a'; ctx.beginPath(); ctx.moveTo(80 * sc, 0); ctx.lineTo(38 * sc, -12 * sc); ctx.lineTo(38 * sc, 12 * sc); ctx.fill(); }
        else if (p.k === 'fire') { ctx.globalCompositeOperation = 'lighter'; const gg = ctx.createRadialGradient(0, 0, 2, 0, 0, 26 * sc); gg.addColorStop(0, 'rgba(255,240,180,1)'); gg.addColorStop(0.4, 'rgba(255,150,50,0.9)'); gg.addColorStop(1, 'rgba(255,80,20,0)'); ctx.fillStyle = gg; ctx.beginPath(); ctx.arc(0, 0, 26 * sc, 0, TAU); ctx.fill(); }
        else { ctx.rotate(-a + p.t * 12); ctx.fillStyle = p.k === 'bomb' ? '#2a2a30' : '#5a6a5a'; ctx.beginPath(); ctx.arc(0, 0, (p.k === 'bomb' ? 14 : 8) * sc, 0, TAU); ctx.fill(); ctx.fillStyle = '#ffcf60'; ctx.beginPath(); ctx.arc(0, -(p.k === 'bomb' ? 15 : 9) * sc, 3 * sc, 0, TAU); ctx.fill(); }
        ctx.restore();
      }
      // fx
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      for (const o of S.fx) {
        const u = o.t / o.life;
        if (o.k === 'glow') { const gg = ctx.createRadialGradient(X(o.x), Y(o.y), 1, X(o.x), Y(o.y), o.r * sc * (0.6 + 0.6 * u)); gg.addColorStop(0, o.col + (0.9 * (1 - u)) + ')'); gg.addColorStop(1, o.col + '0)'); ctx.fillStyle = gg; ctx.beginPath(); ctx.arc(X(o.x), Y(o.y), o.r * sc * (0.6 + 0.6 * u), 0, TAU); ctx.fill(); }
        else if (o.k === 'slash') { ctx.strokeStyle = o.col; ctx.globalAlpha = 1 - u; ctx.lineWidth = o.w * sc * (1 - u * 0.6); ctx.lineCap = 'round'; ctx.beginPath(); const a1 = lerp(o.a0, o.a1, Math.min(1, u * 2.5)); ctx.ellipse(X(o.x), Y(o.y), o.r * sc, o.r * sc * 0.55, 0, o.a0, a1); ctx.stroke(); ctx.globalAlpha = 1; }
        else if (o.k === 'line') { ctx.strokeStyle = o.col; ctx.globalAlpha = 1 - u; ctx.lineWidth = o.w * sc; ctx.beginPath(); ctx.moveTo(X(o.x0), Y(o.y0)); ctx.lineTo(X(o.x1), Y(o.y1)); ctx.stroke(); ctx.globalAlpha = 1; }
      }
      for (const o of S.rings) { const u = o.t / o.life; ctx.strokeStyle = o.col; ctx.globalAlpha = 1 - u; ctx.lineWidth = o.w * (1 - u * 0.5); ell(o.x, o.y, lerp(o.r0, o.r1, ease(u)), 0.36); ctx.stroke(); }
      ctx.globalAlpha = 1;
      for (const p of S.parts) { const u = p.t / p.life, s = p.size * sc * (p.grow ? 1 + u * p.grow : 1 - u * 0.5); if (p.soft) { ctx.globalCompositeOperation = 'source-over'; const gg = ctx.createRadialGradient(X(p.x), Y(p.y), 0, X(p.x), Y(p.y), s); gg.addColorStop(0, p.col); gg.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = gg; ctx.globalAlpha = 1 - u; } else { ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = p.col; ctx.globalAlpha = 1 - u; } ctx.beginPath(); ctx.arc(X(p.x), Y(p.y), s, 0, TAU); ctx.fill(); }
      ctx.restore();
      // damage numbers
      ctx.save(); ctx.textAlign = 'center';
      for (const t of S.texts) { const u = t.t / t.life; ctx.globalAlpha = u < 0.7 ? 1 : (1 - u) / 0.3; ctx.font = `800 ${Math.round(15 * sc + 4)}px system-ui`; ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(0,0,0,0.7)'; const y = Y(t.y - u * 40); ctx.strokeText(t.s, X(t.x), y); ctx.fillStyle = t.col; ctx.fillText(t.s, X(t.x), y); }
      ctx.restore();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
    }
    let last = performance.now();
    function frame(now) {
      if (S.dead) return;
      S.raf = requestAnimationFrame(frame);
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      if (cv.offsetParent === null && !opt.always) return;
      update(dt); draw();
    }
    S.raf = requestAnimationFrame(frame);
    return {
      setHero, motion, skill, get cls() { return S.cls; }, get ready() { return !!S.sk; },
      clips: cls => CLIPS[IDS[cls]],
      destroy() { S.dead = true; cancelAnimationFrame(S.raf); },
      _S: S, _step(dt) { update(dt); draw(); }
    };
  }
  root.OFHeroShow = { stage, load, make, IDS, CLIPS, COLOR };
})(typeof self !== 'undefined' ? self : this);
