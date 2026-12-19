/* Kingdom Factory v0.11 — OF-7 hero cut-out rig (art from the hero part sheets, assets/of/heroes/*.json + *.webp)
 * OFHeroArt.load(cls) · ready(cls) · draw(ctx, cls, anim, x, y, height, opt) · step(anim, dt) · play(anim, clip)
 */
(function (root) {
  'use strict';
  const HDIR = (root.KF_OFFX_BASE || 'assets/of/') + 'heroes/';
  const KEYS = ['knight', 'archer', 'dual', 'mage', 'axe', 'gunner', 'lancer', 'bomber'];
  const HEROES = {}, IMG = {}, STATE = {};
  const rad = d => d * Math.PI / 180;
  const NOW = () => (root.performance ? performance.now() : Date.now());
  const restAng = p => Math.atan2(p.p1[1] - p.p0[1], p.p1[0] - p.p0[0]);
  const blen = p => Math.hypot(p.p1[0] - p.p0[0], p.p1[1] - p.p0[1]);
  
  // ---------- poses ----------
  // arms: aU/bU 0 = hanging along the torso, + = swung forward; aF/bF elbow bend (+ = forearm forward/up)
  // wa/oa = weapon / off-hand item WORLD angle in degrees (0 = right, -90 = straight up) when defined
  const BASE = { x: 0, y: 0, lean: 2, head: 0, cape: 0, wing: 0, aU: 6, aF: 14, bU: 18, bF: 70, fT: 14, fK: 6, bT: -14, bK: 10, bFs: .5, bUs: .9, aFs: 1, sx: 1, alpha: 1, flash: 0, rot: 0, wv: 1, ov: 1, arrow: 0, book: 0 };
  const STYLE_REST = {
    sword: { aU: 6, aF: 14, wr: -52, bU: 18, bF: 70, orr: 80 },
    spear: { aU: 4, aF: 70, wa: -78, bU: 30, bF: 60, bFs: .55 },
    bomb: { aU: 30, aF: 70, bU: 40, bF: 70, wa: -90, bFs: .7 },
    dual: { aU: 8, aF: 40, wa: -60, bU: 24, bF: 40, oa: -70, bFs: .8 },
    bow: { aU: 4, aF: 20, bU: 22, bF: 30, oa: -80, bFs: .9 },
    gun: { aU: 24, aF: 50, wa: 20, bU: 46, bF: 50, bFs: .8 },
    staff: { aU: 14, aF: 60, wa: -92, bU: 34, bF: 64, bFs: .8, book: 1 },
    axe: { aU: 26, aF: 120, wa: -150, bU: 30, bF: 80, bFs: .6 },
  };
  function restFor(hk) { return Object.assign({}, BASE, STYLE_REST[HEROES[hk].style] || {}, HEROES[hk].rest || {}); }
  
  const E = { io: u => u < .5 ? 4 * u ** 3 : 1 - (-2 * u + 2) ** 3 / 2, out: u => 1 - (1 - u) ** 3, in: u => u ** 3, lin: u => u };
  function pose(hk, clip, t) {
    const R = restFor(hk), P = Object.assign({}, R), k = clip.keys;
    let i = 0; while (i < k.length - 1 && t > k[i + 1][0]) i++;
    const a = k[i], b = k[Math.min(i + 1, k.length - 1)];
    const u = Math.min(1, Math.max(0, (t - a[0]) / Math.max(1e-6, b[0] - a[0]))), e = E[b[2] || 'io'](u);
    const keys = new Set([...Object.keys(a[1]), ...Object.keys(b[1])]);
    for (const key of keys) { const va = key in a[1] ? a[1][key] : R[key], vb = key in b[1] ? b[1][key] : R[key]; if (va == null || vb == null) { P[key] = vb ?? va; continue; } P[key] = va + (vb - va) * e; }
    if (clip.wave) clip.wave(P, t, R);
    return P;
  }
  
  // ---------- forward kinematics ----------
  function fk(hk, P) {
    const H = HEROES[hk], D = H.parts, W = {};
    const LS = { foreB: P.bFs, upperB: P.bUs, foreA: P.aFs };
    const place = (k, x, y, ang) => { if (!D[k]) return null; W[k] = { x, y, ang, rot: ang - restAng(D[k]), ls: LS[k] || 1 }; return W[k]; };
    const map = (k, q) => { const w = W[k], d = D[k], dx = q[0] - d.p0[0], dy = q[1] - d.p0[1], c = Math.cos(w.rot), s = Math.sin(w.rot); return [w.x + dx * c - dy * s, w.y + dx * s + dy * c]; };
    const end = k => { const w = W[k], L = blen(D[k]) * w.ls; return [w.x + Math.cos(w.ang) * L, w.y + Math.sin(w.ang) * L]; };
    const up = rad(-90 + P.lean), down = up + Math.PI;
    place('torso', P.x, P.y, up);
    const pt = n => map('torso', D.torso.pts[n] || D.torso.pts.neck);
    let q = pt('neck'); place('head', q[0], q[1], restAng(D.head) + rad(P.lean + P.head));
    for (const [k, at, param, off] of H.back || []) { q = pt(at); const sgn = k === 'wingL' ? -1 : 1; place(k, q[0], q[1], restAng(D[k]) + rad(P.lean + (off || 0) + (param === 'wingL' || param === 'wingR' ? sgn * P.wing : (P[param] || 0)))); }
    q = pt('shA'); place('upperA', q[0], q[1], down - rad(P.aU)); q = end('upperA'); place('foreA', q[0], q[1], W.upperA.ang - rad(P.aF));
    const hA = end('foreA');
    q = pt('shB'); place('upperB', q[0], q[1], down - rad(P.bU)); q = end('upperB'); place('foreB', q[0], q[1], W.upperB.ang - rad(P.bF));
    const hB = end('foreB');
    W._hA = hA; W._hB = hB;
    const wAng = P.wa != null ? rad(P.wa) : W.foreA.ang + rad(P.wr || 0);
    if (D.weapon) place('weapon', hA[0], hA[1], wAng);
    const oAng = P.oa != null ? rad(P.oa) : W.foreB.ang + rad(P.orr || 0);
    if (D.offhand) place('offhand', hB[0], hB[1], oAng);
    q = pt('hipB'); place('thighB', q[0], q[1], rad(90 - P.bT + P.lean * .3)); q = end('thighB'); place('shinB', q[0], q[1], W.thighB.ang + rad(P.bK));
    q = pt('hipF'); place('thighF', q[0], q[1], rad(90 - P.fT + P.lean * .3)); q = end('thighF'); place('shinF', q[0], q[1], W.thighF.ang + rad(P.fK));
    if (D.hawk) { q = pt('hawk'); place('hawk', q[0], q[1] + (P.hawkY || 0), restAng(D.hawk) + rad(P.lean * .5 + (P.hawkR || 0))); }
    if (D.pistol) { q = pt('holster'); place('pistol', q[0], q[1], restAng(D.pistol) + rad(P.lean + 100)); }
    if (D.book) { const bx = hB[0] + (P.bkx || 0), by = hB[1] - 62 + (P.bky || 0) + Math.sin(NOW() / 420) * 4; place('book', bx, by, restAng(D.book) + rad((P.bkr || 0) + Math.sin(NOW() / 700) * 6)); }
    if (D.arrow && P.arrow > .01) { // nocked arrow from the drawing hand toward the bow
      const tip = W.offhand ? [hB[0] + 70, hB[1]] : [hA[0] + 80, hA[1]]; const ang = Math.atan2(tip[1] - hA[1], tip[0] - hA[0]);
      place('arrow', hA[0] - Math.cos(ang) * 6, hA[1] - Math.sin(ang) * 6, ang);
    }
    return W;
  }
  function drawHero(c0, hk, P, x, y, s, opt) {
    const H = HEROES[hk], D = H.parts, W = fk(hk, P);
    let c = c0;
    c.save(); c.translate(x, y); c.scale(s * P.sx, s); c.rotate(rad(P.rot)); c.translate(0, -FOOT[hk]); c.globalAlpha = P.alpha;
    if (D.rage && P.rage > .01) { const w = W.torso; c.save(); c.globalAlpha = P.alpha * P.rage * (.55 + .2 * Math.sin(NOW() / 90)); c.globalCompositeOperation = 'lighter'; if (IMG[hk + ':rage'] && IMG[hk + ':rage'].complete) c.drawImage(IMG[hk + ':rage'], w.x - D.rage.w / 2, w.y - D.rage.h * .95, D.rage.w, D.rage.h); c.restore(); }
    for (const k of H.order) {
      const w = W[k], d = D[k]; if (!w || !d) continue;
      if ((k === 'weapon' && P.wv < .5) || (k === 'offhand' && P.ov < .5) || (k === 'book' && P.book < .5) || (k === 'arrow' && P.arrow < .5)) continue;
      c.save(); c.translate(w.x, w.y);
      if (w.ls !== 1) { c.rotate(w.ang); c.scale(w.ls, 1); c.rotate(-restAng(d)); } else c.rotate(w.rot);
      const im = IMG[hk + ':' + k]; if (im && im.complete && im.naturalWidth) c.drawImage(im, -d.p0[0], -d.p0[1], d.w, d.h); c.restore();
    }
    c.globalAlpha = 1;
    if (opt && opt.bones) { c.lineWidth = 2 / s; c.strokeStyle = '#30e0ff'; c.fillStyle = '#ff3d7f'; for (const k of Object.keys(W)) { if (k[0] === '_') continue; const w = W[k], L = blen(D[k]) * w.ls; c.beginPath(); c.moveTo(w.x, w.y); c.lineTo(w.x + Math.cos(w.ang) * L, w.y + Math.sin(w.ang) * L); c.stroke(); c.beginPath(); c.arc(w.x, w.y, 3.5 / s, 0, 7); c.fill(); } }
    c.restore();
    return W;
  }
  
  // ---------- clips ----------
  const idle = { name: '대기', dur: 1.8, loop: true, keys: [[0, {}], [1, {}]], wave(P, t, R) { const s = Math.sin(t * Math.PI * 2); P.y = (s + 1) * .8; P.lean = R.lean + s * 1.2; P.cape = s * 2.5; P.head = s * 1.2; P.wing = s * 4; P.hawkR = s * 2; P.aU = R.aU + s * 2; P.bU = R.bU - s * 1.5; P.rage = .6; } };
  const walk = { name: '걷기', dur: .9, loop: true, keys: [[0, {}], [1, {}]], wave(P, t, R) { const a = Math.sin(t * Math.PI * 2), b = Math.cos(t * Math.PI * 2); P.fT = 14 + a * 24; P.bT = -14 - a * 24; P.fK = 8 + Math.max(0, -b) * 26; P.bK = 10 + Math.max(0, b) * 26; P.y = -Math.abs(b) * 4; P.lean = 6; P.aU = R.aU - a * 8; P.bU = R.bU + a * 6; P.cape = -4 + a * 3; P.wing = -6 + a * 5; P.rage = .6; } };
  const hit = { name: '피격', dur: .45, keys: [[0, {}], [.18, { lean: -12, x: -12, head: -8, flash: 1 }, 'out'], [1, { flash: 0 }]] };
  const die = { name: '사망', dur: 1.6, keys: [[0, {}], [.15, { lean: -14, x: -10, flash: 1, head: -10 }, 'out'], [.55, { rot: -82, x: 34, y: -10, lean: -10, aU: 60, bU: 70, fT: 12, bT: -4, fK: 4, bK: 4, flash: 0, head: -20 }, 'in'], [.8, { rot: -88, x: 38, y: -12, aU: 70, bU: 80, fT: 10, bT: -4, fK: 2, bK: 2, head: -20 }], [1, { rot: -88, x: 38, y: -12, aU: 70, bU: 80, fT: 10, bT: -4, fK: 2, bK: 2, head: -20, alpha: 0 }]] };
  const STYLE_CLIPS = {
    sword: {
      attack: { name: '기본 공격', dur: .8, keys: [[0, {}], [.36, { aU: 200, aF: 30, wr: -30, lean: -6, head: -3, fT: 6, bT: -20, cape: 4 }, 'out'], [.48, { aU: 40, aF: 14, wr: -30, lean: 14, x: 10, fT: 26, bT: -22, head: 3, cape: -6 }, 'in'], [.62, { aU: 34, aF: 20, wr: -34, lean: 12, x: 10 }], [1, {}]], fx: [{ at: .4, k: 'slash', a0: -125, a1: 55, r: 150 }] },
      q: { name: 'Q 방패 돌진', dur: 1.0, keys: [[0, {}], [.28, { x: -14, lean: -8, bU: -20, bF: 70, fT: 0, bT: -6 }, 'out'], [.5, { x: 90, lean: 18, bU: 62, bF: 28, bFs: 1, orr: 64, fT: 34, bT: -34, fK: 4, bK: 30, aU: -10, cape: -14 }, 'in'], [.66, { x: 92, lean: 12, bU: 58, bF: 30, bFs: 1, orr: 64, fT: 28, bT: -28, cape: -6 }], [1, { x: 0 }]], fx: [{ at: .5, k: 'bash', part: 'offhand' }, { at: .3, k: 'dust', dx: -30 }, { at: .5, k: 'dust', dx: 70 }] },
      w: { name: 'W 수호의 함성', dur: 1.3, keys: [[0, {}], [.3, { aU: 122, aF: 6, wr: -24, lean: -7, head: -6, bU: 30, bF: 60, y: 2 }, 'out'], [.75, { aU: 126, aF: 6, wr: -26, lean: -8, head: -8, bU: 32, bF: 58, y: 2 }], [1, {}]], fx: [{ at: .32, k: 'aura' }] },
      e: { name: 'E 회전 베기', dur: 1.15, keys: [[0, {}], [.2, { aU: 190, aF: 30, wr: -28, lean: -4 }, 'out'], [.34, { aU: 40, aF: 14, wr: -30, lean: 14, x: 8 }, 'in'], [.44, { sx: -1, aU: 70, wr: -40, lean: 6, x: 14 }], [.54, { sx: 1, aU: -20, aF: 30, wr: -20, lean: -4, x: 16 }], [.7, { aU: 150, aF: 20, wr: -30, lean: 10, x: 18 }, 'in'], [.82, { aU: 40, aF: 16, wr: -30, lean: 12, x: 18 }], [1, {}]], fx: [{ at: .28, k: 'slash', a0: -120, a1: 50, r: 150 }, { at: .48, k: 'spin' }, { at: .7, k: 'slash', a0: 60, a1: -110, r: 150 }] },
    },
    spear: {
      attack: { name: '찌르기', dur: .7, keys: [[0, {}], [.35, { x: -16, lean: -6, aU: -10, aF: 40, wa: -12, fT: 2, bT: -22 }, 'out'], [.5, { x: 50, lean: 14, aU: 78, aF: 6, wa: -6, fT: 34, bT: -30, bK: 26, wing: -14, cape: -10 }, 'in'], [.66, { x: 46, lean: 12, aU: 72, aF: 8, wa: -6, fT: 30, bT: -28 }], [1, {}]], fx: [{ at: .5, k: 'thrust', part: 'weapon' }] },
      q: { name: 'Q 돌격 찌르기', dur: 1.05, keys: [[0, {}], [.3, { x: -20, lean: -10, aU: -14, aF: 40, wa: -10, wing: 20, fT: 0, bT: -14 }, 'out'], [.55, { x: 150, lean: 22, aU: 82, aF: 4, wa: -4, fT: 40, bT: -36, bK: 34, wing: -26, cape: -16 }, 'in'], [.72, { x: 150, lean: 14, aU: 76, aF: 6, wa: -4, fT: 30, bT: -28 }], [1, { x: 0 }]], fx: [{ at: .55, k: 'thrust', part: 'weapon' }, { at: .32, k: 'dust', dx: -20 }, { at: .56, k: 'dust', dx: 120 }, { at: .58, k: 'fire', part: 'weapon' }] },
      w: { name: 'W 창벽', dur: 1.2, keys: [[0, {}], [.3, { aU: 40, aF: 50, wa: -30, lean: -2, y: 6, fT: 24, bT: -26, fK: 18, bK: 22, wing: 22 }, 'out'], [.8, { aU: 40, aF: 50, wa: -30, y: 6, fT: 24, bT: -26, fK: 18, bK: 22, wing: 24 }], [1, {}]], fx: [{ at: .32, k: 'aura' }] },
    },
    bomb: {
      attack: { name: '폭탄 던지기', dur: 1.0, keys: [[0, {}], [.4, { aU: 200, aF: 40, wa: -90, lean: -10, bU: 10, bF: 40, head: -6, fT: 4, bT: -20 }, 'out'], [.52, { aU: 70, aF: 10, wa: -90, lean: 14, x: 10, head: 4, fT: 26, bT: -24, wv: 0 }, 'in'], [.85, { aU: 40, aF: 50, wv: 0 }], [.86, { wv: 1 }], [1, { wv: 1 }]], fx: [{ at: .52, k: 'throw', part: 'weapon' }] },
      q: { name: 'Q 대형 폭탄', dur: 1.3, keys: [[0, {}], [.45, { aU: 180, aF: 20, wa: -90, bU: 170, bF: 20, lean: -10, y: 4, head: -8 }, 'out'], [.58, { aU: 80, aF: 10, bU: 70, bF: 10, lean: 16, x: 12, wv: 0 }, 'in'], [.9, { wv: 0 }], [.91, { wv: 1 }], [1, {}]], fx: [{ at: .58, k: 'throw', part: 'weapon', big: 1 }] },
      w: { name: 'W 지뢰 설치', dur: 1.1, keys: [[0, {}], [.35, { lean: 30, y: 14, aU: 60, aF: 10, bU: 50, bF: 10, fK: 40, bK: 40, fT: 30, bT: -4, head: 10 }, 'out'], [.7, { lean: 30, y: 14, aU: 60, aF: 10, bU: 50, bF: 10, fK: 40, bK: 40, fT: 30, bT: -4, head: 10 }], [1, {}]], fx: [{ at: .4, k: 'mine' }] },
    },
    dual: {
      attack: { name: '연속 베기', dur: .8, keys: [[0, {}], [.2, { aU: 160, aF: 40, wa: -150, lean: -4 }, 'out'], [.32, { aU: 40, aF: 10, wa: 30, lean: 12, x: 12, fT: 26, bT: -20 }, 'in'], [.48, { bU: 150, bF: 30, oa: -150, aU: 20 }, 'out'], [.6, { bU: 50, bF: 10, oa: 30, bFs: 1, lean: 14, x: 18 }, 'in'], [1, {}]], fx: [{ at: .3, k: 'slash', a0: -130, a1: 40, r: 120 }, { at: .58, k: 'slash', a0: -110, a1: 60, r: 110, far: 1 }] },
      q: { name: 'Q 그림자 도약', dur: 1.0, keys: [[0, {}], [.3, { y: 10, lean: 20, fK: 40, bK: 40, fT: 30, bT: -10, alpha: 1 }, 'out'], [.42, { x: 120, y: -30, alpha: .15, lean: 30 }, 'in'], [.55, { x: 160, y: 0, alpha: 1, aU: 40, aF: 10, wa: 40, bU: 50, bF: 10, oa: 40, bFs: 1, lean: 20 }, 'out'], [1, { x: 0 }]], fx: [{ at: .3, k: 'smoke', dx: 0 }, { at: .5, k: 'smoke', dx: 160 }, { at: .56, k: 'slash', a0: -140, a1: 50, r: 120 }] },
      w: { name: 'W 은신', dur: 1.4, keys: [[0, {}], [.25, { lean: 10, y: 6, alpha: .25, fK: 20, bK: 20 }, 'out'], [.8, { lean: 10, y: 6, alpha: .25, fK: 20, bK: 20 }], [1, { alpha: 1 }]], fx: [{ at: .1, k: 'smoke', dx: 0 }] },
    },
    bow: {
      attack: { name: '사격', dur: 1.0, keys: [[0, {}], [.3, { bU: 88, bF: 0, bFs: 1, oa: -92, aU: -64, aF: 150, arrow: 1, lean: -2, head: 2 }, 'out'], [.55, { bU: 88, bF: 0, bFs: 1, oa: -92, aU: -72, aF: 158, arrow: 1, lean: -4, x: -4 }], [.58, { bU: 88, bF: 0, bFs: 1, oa: -92, aU: -40, aF: 110, arrow: 0, lean: 0, x: -6 }, 'out'], [1, {}]], fx: [{ at: .58, k: 'arrow' }] },
      q: { name: 'Q 관통 화살', dur: 1.3, keys: [[0, {}], [.35, { bU: 88, bF: 0, bFs: 1, oa: -92, aU: -64, aF: 150, arrow: 1, lean: -4, y: 4, fK: 20, bK: 20 }, 'out'], [.75, { bU: 88, bF: 0, bFs: 1, oa: -92, aU: -76, aF: 160, arrow: 1, lean: -8, x: -6, y: 4, fK: 20, bK: 20 }], [.78, { bU: 88, bF: 0, bFs: 1, oa: -92, aU: -40, aF: 110, arrow: 0, x: -12 }, 'out'], [1, {}]], fx: [{ at: .4, k: 'charge', part: 'arrow' }, { at: .78, k: 'arrow', big: 1 }] },
      w: { name: 'W 화살비', dur: 1.3, keys: [[0, {}], [.35, { bU: 140, bF: 0, bFs: 1, oa: -130, aU: 20, aF: 150, arrow: 1, lean: -14, head: -10 }, 'out'], [.6, { bU: 140, bF: 0, bFs: 1, oa: -130, aU: 14, aF: 156, arrow: 1, lean: -16, head: -10 }], [.63, { bU: 140, bF: 0, bFs: 1, oa: -130, aU: 30, aF: 100, arrow: 0, lean: -12 }, 'out'], [1, {}]], fx: [{ at: .63, k: 'volley' }] },
    },
    gun: {
      attack: { name: '사격', dur: .9, keys: [[0, {}], [.3, { aU: 70, aF: 20, wa: -4, bU: 80, bF: 4, bFs: 1, head: 4, lean: 4 }, 'out'], [.45, { aU: 70, aF: 20, wa: -4, bU: 80, bF: 4, bFs: 1, head: 4, lean: 4 }], [.5, { aU: 64, aF: 30, wa: -16, bU: 74, bF: 10, bFs: 1, lean: -6, x: -8 }, 'out'], [.7, { aU: 70, aF: 20, wa: -4, bU: 80, bF: 4, bFs: 1, lean: 2, x: -2 }], [1, {}]], fx: [{ at: .45, k: 'shot', part: 'weapon' }] },
      q: { name: 'Q 저격', dur: 1.5, keys: [[0, {}], [.3, { aU: 70, aF: 20, wa: -4, bU: 80, bF: 4, bFs: 1, head: 6, lean: 6, y: 8, fK: 30, bK: 30, fT: 30, bT: -6 }, 'out'], [.7, { aU: 70, aF: 20, wa: -4, bU: 80, bF: 4, bFs: 1, head: 6, lean: 6, y: 8, fK: 30, bK: 30, fT: 30, bT: -6 }], [.74, { aU: 60, aF: 34, wa: -22, bU: 70, bF: 12, bFs: 1, lean: -10, x: -14, y: 8, fK: 30, bK: 30, fT: 30, bT: -6 }, 'out'], [1, {}]], fx: [{ at: .35, k: 'charge', part: 'weapon' }, { at: .7, k: 'shot', part: 'weapon', big: 1 }] },
      w: { name: 'W 연발 사격', dur: 1.2, keys: [[0, {}], [.2, { aU: 70, aF: 20, wa: -4, bU: 80, bF: 4, bFs: 1 }, 'out'], [1, { aU: 70, aF: 20, wa: -4, bU: 80, bF: 4, bFs: 1 }]], wave(P, t) { if (t > .2 && t < .9) { const k = (t * 14) % 1; P.x = -k * 5; P.wa = -4 - (1 - k) * 8; } }, fx: [.25, .35, .45, .55, .65, .75, .85].map(a => ({ at: a, k: 'shot', part: 'weapon' })) },
    },
    staff: {
      attack: { name: '마법 탄', dur: .9, keys: [[0, {}], [.35, { aU: 60, aF: 40, wa: -70, lean: -4, bU: 50, bF: 40 }, 'out'], [.5, { aU: 80, aF: 10, wa: -30, lean: 10, x: 6, bU: 60, bF: 20 }, 'in'], [1, {}]], fx: [{ at: .5, k: 'orb', part: 'weapon' }] },
      q: { name: 'Q 화염구', dur: 1.3, keys: [[0, {}], [.4, { aU: 120, aF: 10, wa: -100, bU: 100, bF: 10, bFs: 1, lean: -8, head: -6, bky: -30 }, 'out'], [.6, { aU: 120, aF: 10, wa: -100, bU: 100, bF: 10, bFs: 1, lean: -8, head: -6, bky: -30 }], [.7, { aU: 80, aF: 10, wa: -40, bU: 90, bF: 0, bFs: 1, lean: 12, x: 10 }, 'in'], [1, {}]], fx: [{ at: .4, k: 'circle' }, { at: .7, k: 'orb', part: 'weapon', big: 1 }] },
      w: { name: 'W 얼음 폭풍', dur: 1.4, keys: [[0, {}], [.4, { aU: 150, aF: 0, wa: -95, bU: 140, bF: 0, bFs: 1, lean: -12, head: -10, bky: -50, bkr: 30 }, 'out'], [.8, { aU: 150, aF: 0, wa: -95, bU: 140, bF: 0, bFs: 1, lean: -12, head: -10, bky: -50, bkr: 360 }], [1, {}]], fx: [{ at: .45, k: 'storm' }] },
    },
    axe: {
      attack: { name: '내려찍기', dur: .9, keys: [[0, {}], [.4, { aU: 190, aF: 40, wa: -160, bU: 170, bF: 40, lean: -10, head: -6, fT: 4, bT: -22 }, 'out'], [.52, { aU: 60, aF: 10, wa: 40, bU: 60, bF: 10, lean: 20, x: 14, y: 6, fT: 30, bT: -26, fK: 20, bK: 30 }, 'in'], [.7, { aU: 56, aF: 10, wa: 44, bU: 56, bF: 10, lean: 18, x: 14, y: 6 }], [1, {}]], fx: [{ at: .52, k: 'quake', part: 'weapon' }] },
      q: { name: 'Q 도약 강타', dur: 1.2, keys: [[0, {}], [.25, { y: 12, lean: 14, fK: 40, bK: 40, fT: 30, bT: -10 }, 'out'], [.45, { x: 80, y: -70, aU: 190, aF: 40, wa: -160, bU: 170, bF: 40, lean: -10, fK: 30, bK: 50 }, 'out'], [.6, { x: 130, y: 6, aU: 60, aF: 10, wa: 40, bU: 60, bF: 10, lean: 22, fT: 30, bT: -26, fK: 20, bK: 30 }, 'in'], [.8, { x: 130, y: 6, aU: 56, wa: 44, lean: 18 }], [1, { x: 0 }]], fx: [{ at: .6, k: 'quake', part: 'weapon', big: 1 }, { at: .26, k: 'dust', dx: 0 }] },
      w: { name: 'W 광폭화', dur: 1.3, keys: [[0, {}], [.3, { aU: 150, aF: 40, wa: -120, bU: 140, bF: 60, lean: -14, head: -16, y: 4, rage: 1 }, 'out'], [.8, { aU: 156, aF: 40, wa: -120, bU: 146, bF: 60, lean: -14, head: -18, y: 4, rage: 1 }], [1, { rage: .6 }]], fx: [{ at: .32, k: 'aura' }] },
    },
  };
  function clipsFor(hk) { const s = STYLE_CLIPS[HEROES[hk].style]; const o = { idle, walk, attack: s.attack }; if (s.q) o.q = s.q; if (s.w) o.w = s.w; if (s.e) o.e = s.e; o.hit = hit; o.die = die; return o; }
  const FOOT = {}, TOP = {};
  function measure(hk) {
    const H = HEROES[hk], W = fk(hk, restFor(hk)); let m = -1e9, top = 1e9;
    for (const k of Object.keys(W)) { if (k[0] === '_') continue; const w = W[k], d = H.parts[k]; for (const [px, py] of [[0, 0], [d.w, 0], [0, d.h], [d.w, d.h]]) { const dx = px - d.p0[0], dy = py - d.p0[1], y = w.y + dx * Math.sin(w.rot) + dy * Math.cos(w.rot); if (k.startsWith('shin')) m = Math.max(m, y); if (k === 'head') top = Math.min(top, y); } }
    FOOT[hk] = m - 3; TOP[hk] = top;
  }
  function load(cls) {
    const hk = KEYS[cls]; if (!hk || STATE[hk]) return;
    STATE[hk] = 'loading';
    fetch(HDIR + hk + '.json').then(r => r.json()).then(h => {
      let left = Object.keys(h.parts).length;
      const done = () => { if (--left <= 0) { HEROES[hk] = h; try { measure(hk); STATE[hk] = "ready"; } catch (e) { STATE[hk] = "error"; console.warn("[hero art]", hk, e); } } };
      for (const [pk, p] of Object.entries(h.parts)) { const im = new Image(); im.onload = done; im.onerror = done; im.src = HDIR + p.file; IMG[hk + ':' + pk] = im; }
    }).catch(() => { STATE[hk] = 'error'; });
  }
  const ready = cls => STATE[KEYS[cls]] === 'ready';
  const CLIPS = {};
  function clips(hk) { return CLIPS[hk] || (CLIPS[hk] = clipsFor(hk)); }
  // anim = { clip:'idle', t:0 }
  function play(a, name) { a.clip = name; a.t = 0; }
  function step(a, dt, cls) {
    const hk = KEYS[cls]; if (!HEROES[hk]) return;
    const c = clips(hk)[a.clip] || clips(hk).idle; a.t += dt / c.dur;
    if (a.t >= 1) { if (c.loop) a.t %= 1; else if (a.clip === 'die') a.t = 1; else { a.clip = 'idle'; a.t = 0; } }
  }
  const busy = (a, cls) => { const c = HEROES[KEYS[cls]] && clips(KEYS[cls])[a.clip]; return !!(c && !c.loop && a.t < 1); };
  const hasClip = (cls, name) => { const hk = KEYS[cls]; return !!(HEROES[hk] && clips(hk)[name]); };
  let OFFC = null;
  function draw(c, cls, a, x, y, height, opt) {
    const hk = KEYS[cls]; if (!HEROES[hk]) return false;
    opt = opt || {};
    const cl = clips(hk)[a.clip] || clips(hk).idle, P = pose(hk, cl, Math.min(1, a.t));
    // the battle engine moves the hero; keep only small in-place motion from clip offsets
    P.x = Math.max(-14, Math.min(14, P.x)) * (opt.flip < 0 ? 1 : 1); P.y = Math.max(-26, P.y);
    if (opt.flip < 0) P.sx = -P.sx;
    if (opt.alpha != null) P.alpha *= opt.alpha;
    const s = height / Math.max(40, FOOT[hk] - TOP[hk]);
    const flash = Math.max(P.flash || 0, opt.flash || 0);
    if (flash > .02 && root.document) {
      const S = Math.ceil(height * 2.2), q = 2;
      if (!OFFC) OFFC = document.createElement('canvas');
      if (OFFC.width !== S * q) { OFFC.width = S * q; OFFC.height = S * q; }
      const o = OFFC.getContext('2d'); o.setTransform(1, 0, 0, 1, 0, 0); o.clearRect(0, 0, S * q, S * q); o.setTransform(q, 0, 0, q, 0, 0);
      P.flash = 0; drawHero(o, hk, P, S / 2, S * .8, s);
      o.setTransform(1, 0, 0, 1, 0, 0); o.globalCompositeOperation = 'source-atop'; o.globalAlpha = Math.min(1, flash) * .6; o.fillStyle = opt.flashColor || '#ff5a40'; o.fillRect(0, 0, S * q, S * q); o.globalCompositeOperation = 'source-over'; o.globalAlpha = 1;
      c.drawImage(OFFC, x - S / 2, y - S * .8, S, S);
    } else { P.flash = 0; drawHero(c, hk, P, x, y, s); }
    return true;
  }
  root.OFHeroArt = { KEYS, load, ready, draw, step, play, busy, hasClip, get state() { return STATE; } };
})(typeof self !== 'undefined' ? self : this);
