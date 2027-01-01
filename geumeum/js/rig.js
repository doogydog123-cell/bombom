// 관절 움직임. 부품은 512칸 전신 그림 좌표(발끝 y=490, 가운데 x=256)에 놓이고, 부모 부품을 따라 움직인다.
const D2R = Math.PI / 180, TAU = Math.PI * 2, clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, k) => a + (b - a) * k, angd = (a, b) => { let d = (b - a) % TAU; return d > Math.PI ? d - TAU : d < -Math.PI ? d + TAU : d; };
const FLOOR = 490, MID = 256;
// [부품, 그림, 부모, 관절x, 관절y, 옵션]  옵션: dx dy 옮김, mir 좌우 뒤집기, sp 출렁임[탄력,멈춤,세기,휨], pin 고정된 쪽, skin 모습 한정, box 그림 자리
const RIGS = {
  child: { name: '어린이', faces: { n: 'ch_fn', b: 'ch_fb', h: 'ch_fh', s: 'ch_fs', j: 'ch_fj', o: 'ch_fo' }, parts: [
    ['hairB', 'ch_hairB', 'head', 256, 190, { sp: [90, 9, .8, .7], pin: 'top' }], ['legL', 'ch_leg', 'root', 237, 408], ['legR', 'ch_leg', 'root', 273, 408, { dx: 36 }],
    // 두 팔 모두 옷 앞에 그린다. 왼팔이 옷 뒤에 있으면 걸을 때마다 몸 뒤로 숨어 사라져 보인다
    ['body', 'ch_dress', 'root', 257, 430, { sp: [150, 13, .25, .5], pin: 'bot' }], ['armL', 'ch_armL', 'body', 216, 330], ['armR', 'ch_armR', 'body', 304, 332],
    ['head', 'ch_head', 'body', 258, 322], ['face', '%', 'head', 262, 250], ['bang', 'ch_bang', 'head', 260, 130, { sp: [190, 15, .45, .25], pin: 'top' }]] },
  adult: { name: '소녀·어른', skins: ['gi', 'an', 'ne', 'de'], faces: { n: '@_fn', b: 'ad_fb', h: 'ad_fh', s: '@_fs', j: 'ad_fj', o: '@_fn' }, parts: [
    ['wingL', 'wingA', 'body', 236, 196, { skin: 'an', box: [-105, -25, 354, 391], sp: [60, 7, .5, .1] }], ['wingR', 'wingA', 'body', 276, 196, { skin: 'an', mir: 1, box: [-105, -25, 354, 391], sp: [60, 7, .5, .1] }],
    ['wingL', 'ribA', 'body', 240, 190, { skin: 'ne', box: [-70, 60, 316, 316], sp: [44, 5, 1.1, .3] }], ['wingR', 'ribB', 'body', 272, 190, { skin: 'ne', mir: 1, box: [-70, 60, 316, 316], sp: [44, 5, 1.1, .3] }], ['moon', 'ne_moon', 'head', 258, 72, { skin: 'ne', sp: [40, 6, .3, 0] }],
    ['wingL', 'wingD', 'body', 236, 196, { skin: 'de', box: [-105, -25, 354, 391], sp: [60, 7, .5, .1] }], ['wingR', 'wingD', 'body', 276, 196, { skin: 'de', mir: 1, box: [-105, -25, 354, 391], sp: [60, 7, .5, .1] }],
    ['hairB', '@_hairB', 'head', 256, 120, { sp: [70, 7.5, .8, .8], pin: 'top' }], ['legL', 'ad_foot', 'root', 235, 440, { dx: 4 }], ['legR', 'ad_foot', 'root', 277, 440, { dx: 46 }],
    ['skirt', '@_skirt', 'hip', 256, 236, { sp: [80, 8.5, .55, .5], pin: 'top' }], ['armL', '@_armL', 'body', 222, 168, { sp: [130, 11, .35, .3], pin: 'top' }], ['hip', '', 'root', 256, 300], ['body', '@_torso', 'hip', 256, 238],
    ['sash', '@_sash', 'body', 258, 240, { sp: [60, 6, 1, 1], pin: 'top' }], ['armR', '@_armR', 'body', 294, 172], ['head', 'ad_head', 'body', 258, 150], ['face', '%', 'head', 260, 110],
    ['bang', '@_bang', 'head', 258, 70, { sp: [170, 14, .4, .2], pin: 'top' }], ['halo', 'an_halo', 'head', 260, 0, { skin: 'an', dy: -34, sp: [50, 6, .6, 0] }]] },
  straw: { name: '짚뭉치', faces: { n: 'f_straw', h: 'f_hurt' }, parts: [['sprout', 'straw_s', 'body', 252, 146, { sp: [120, 7, 1, .6], pin: 'bot' }], ['body', 'straw_b', 'root', 256, 486], ['face', '%', 'body', 256, 290]] },
  broom: { name: '빗자루', faces: { n: 'f_broom', h: 'f_hurt' }, parts: [['body', 'broom_st', 'root', 256, 488], ['head', 'broom_h', 'body', 256, 280, { sp: [170, 10, .8, .5], pin: 'bot' }], ['face', '%', 'head', 256, 150, { dy: -128 }]] },
  kite: { name: '누더기 연', faces: { n: 'f_kite', h: 'f_hurt' }, parts: [['tail', 'kite_t', 'body', 252, 356, { sp: [40, 5, 1.4, 1.2], pin: 'top' }], ['body', 'kite_b', 'root', 256, 200], ['face', '%', 'body', 256, 185, { dy: -100 }]] },
  gourd: { name: '조롱박', faces: { n: 'f_gourd', h: 'f_hurt' }, parts: [['sprout', 'gourd_s', 'body', 256, 90, { sp: [100, 7, 1.2, .6], pin: 'bot' }], ['body', 'gourd_b', 'root', 256, 482], ['face', '%', 'body', 256, 345, { dy: 58 }]] },
  mallet: { name: '떡메장수', parts: [['legL', 'mal_leg', 'root', 206, 430], ['legR', 'mal_leg', 'root', 306, 430, { mir: 1 }], ['armL', 'mal_armL', 'body', 164, 250], ['body', 'mal_b', 'root', 256, 440, { sp: [200, 14, .3, .12], pin: 'bot' }], ['face', 'mal_f', 'body', 262, 250], ['armR', 'mal_armR', 'body', 364, 256]] },
  grandpa: { name: '할아범 장승', parts: [['body', 'gp_b', 'root', 256, 488], ['jaw', 'gp_j', 'body', 256, 296], ['beard', 'gp_beard', 'jaw', 256, 330, { sp: [90, 8, .9, .5], pin: 'top' }], ['face', 'gp_f', 'body', 256, 234], ['hat', 'gp_hat', 'body', 256, 154, { sp: [160, 9, .5, 0] }], ['handL', 'gp_h', 'root', 90, 340], ['handR', 'gp_h', 'root', 422, 340, { mir: 1 }]] },
  grandma: { name: '할멈 장승', parts: [['ribL', 'gm_r', 'body', 176, 166, { sp: [34, 4.5, 1.2, .9], pin: 'top' }], ['ribR', 'gm_r', 'body', 336, 166, { mir: 1, sp: [34, 4.5, 1.2, .9], pin: 'top' }], ['body', 'gm_b', 'root', 256, 488], ['jaw', 'gm_j', 'body', 256, 280], ['face', 'gm_f', 'body', 256, 236], ['hat', 'gm_hat', 'body', 256, 150, { sp: [150, 9, .6, 0] }], ['handL', 'gm_h', 'root', 150, 290], ['handR', 'gm_h', 'root', 362, 290, { mir: 1 }]] },
  toad: { name: '두꺼비', parts: [['eyeL', 'td_eye', 'body', 152, 200], ['eyeR', 'td_eye', 'body', 360, 200, { mir: 1 }], ['body', 'td_b', 'root', 256, 488, { sp: [190, 13, .25, .08], pin: 'bot' }], ['belly', 'td_belly', 'body', 256, 440], ['mouth', 'td_m', 'body', 256, 300], ['crown', 'td_crown', 'body', 256, 184, { sp: [90, 8, .8, .1] }], ['legL', 'td_leg', 'root', 98, 488], ['legR', 'td_leg', 'root', 414, 488, { mir: 1 }]] },
};
const RC = {}; // 계산해 둔 뼈대
function rigOf(name) {
  if (RC[name]) return RC[name]; const src = RIGS[name] || RIGS.straw, n = src.parts.length, ps = src.parts.map(([id, art, par, px, py, o]) => Object.assign({ id, art, par, px, py, dx: 0, dy: 0, mir: 0, i: 0 }, o)), R = { name, src, n, parts: ps, ids: [], faces: src.faces || null };
  const so = DB.springs && DB.springs[name]; ps.forEach((p, i) => { p.i = i; if (so && so[p.id]) p.sp = so[p.id]; if (!R.ids.includes(p.id)) R.ids.push(p.id); }); for (const p of ps) p.pi = p.par === 'root' ? -1 : ps.findIndex(q => q.id === p.par);
  const dep = p => p.pi < 0 ? 0 : 1 + dep(ps[p.pi]); R.topo = ps.slice().sort((a, b) => dep(a) - dep(b)); R.spring = ps.some(p => p.sp); return RC[name] = R;
}
// ── 열쇠 프레임 → 자세
const CHN = ['r', 'x', 'y', 'w', 'h'], EASES = { smooth: '부드럽게', lin: '일정하게', in: '점점 빠르게', out: '점점 느리게', snap: '휙 (빠르게 도착)', back: '살짝 지나쳤다 돌아오기', hold: '멈춰 있다가 바뀜' };
const dv = c => c === 'w' || c === 'h' ? 1 : 0, kv = (k, c) => k[c] === undefined ? dv(c) : k[c];
function ease(n, k) { switch (n) { case 'in': return k * k * k; case 'out': return 1 - (1 - k) ** 3; case 'snap': return 1 - (1 - k) ** 6; case 'back': { const q = k - 1; return 1 + 2.7 * q * q * q + 1.7 * q * q; } case 'hold': return k < 1 ? 0 : 1; default: return k; } }
// 앞뒤 열쇠를 함께 보고 꺾이지 않게 잇는다 (튀어 넘지도 않게)
function tan(p, c, n, tp, tc, tn) { const a = c - p, b = n - c; if (a * b <= 0) return 0; const s = (n - p) / (tn - tp || 1), m = 3 * Math.min(Math.abs(a) / (tc - tp || 1), Math.abs(b) / (tn - tc || 1)); return Math.sign(s) * Math.min(Math.abs(s), m); }
function track(ks, t, dur, loop, out, o) {
  const n = ks.length; if (!n) return; if (n === 1) { for (let c = 0; c < 5; c++) out[o + c] = kv(ks[0], CHN[c]); return; }
  const at = i => { if (loop) { const q = Math.floor(i / n); return [ks[i - q * n], ks[i - q * n].t + q * dur]; } const j = clamp(i, 0, n - 1); return [ks[j], ks[j].t]; };
  let i = n - 1; while (i >= 0 && ks[i].t > t) i--; if (!loop && i < 0) i = 0; if (!loop && i >= n - 1) { for (let c = 0; c < 5; c++) out[o + c] = kv(ks[n - 1], CHN[c]); return; }
  const [a, ta] = at(i), [b, tb] = at(i + 1), k = clamp((t - ta) / (tb - ta || 1e-4), 0, 1);
  if (a.e && a.e !== 'smooth') { const q = ease(a.e, k); for (let c = 0; c < 5; c++) out[o + c] = lerp(kv(a, CHN[c]), kv(b, CHN[c]), q); return; }
  const [p, tp] = at(i - 1), [d, td] = at(i + 2), k2 = k * k, k3 = k2 * k, L = tb - ta;
  for (let c = 0; c < 5; c++) { const h = CHN[c], va = kv(a, h), vb = kv(b, h); if (va === vb) { out[o + c] = va; continue; } const m0 = tan(kv(p, h), va, vb, tp, ta, tb), m1 = tan(va, vb, kv(d, h), ta, tb, td); out[o + c] = (2 * k3 - 3 * k2 + 1) * va + (k3 - 2 * k2 + k) * L * m0 + (3 * k2 - 2 * k3) * vb + (k3 - k2) * L * m1; }
}
// 짧은 글 → 열쇠. 예: '0 r-5 y3 | .2 r10 out | .5'
function K(s) { return s.split('|').map(q => { const o = {}; q.trim().split(/\s+/).forEach((w, i) => { if (!i) o.t = +w; else if (EASES[w]) o.e = w; else o[w[0]] = +w.slice(1); }); return o; }); }
const DEFP = (n => { const a = new Float32Array(n * 5 + 5); for (let i = 0; i <= n; i++) { a[i * 5 + 3] = 1; a[i * 5 + 4] = 1; } return a; })(64);
function motionOf(rig, name) { const s = DB.motions[rig] || {}; return s[name] || s.idle || Object.values(s)[0]; }
function poseAt(rig, mo, t, out) { const R = rigOf(rig); out.set(DEFP.subarray(0, out.length)); if (!mo) return out; const T = mo.loop ? ((t % mo.dur) + mo.dur) % mo.dur : clamp(t, 0, mo.dur); for (const id in mo.k) { const ks = mo.k[id]; if (id === 'root') { track(ks, T, mo.dur, mo.loop, out, R.n * 5); continue; } for (const p of R.parts) if (p.id === id) track(ks, T, mo.dur, mo.loop, out, p.i * 5); } return out; }

// ── 움직이는 몸 하나
function newAnim(rig, skin, m) { const R = rigOf(rig), N = R.n * 5 + 5; return { rig, skin, m: m || 'idle', t: Math.random() * .5, rate: 1, pose: new Float32Array(N).fill(0), old: null, bl: 0, blT: .1, sa: new Float32Array(R.n), sv: new Float32Array(R.n), bd: new Float32Array(R.n), mats: R.parts.map(() => [1, 0, 0, 1, 0, 0]), f: 1, ft: 1, sq: 0, sqv: 0, ln: 0, lnv: 0, face: 'n', bt: 2 + Math.random() * 3, end: false, evs: null }; }
function play(a, m, rate, bl, force) { if (a.m === m && !force) { a.rate = rate || 1; return; } if (!DB.motions[a.rig] || !DB.motions[a.rig][m]) { if (m !== 'idle') return; } a.old = Float32Array.from(a.pose); { const q = a.old.length - 5; a.old[q] = ((a.old[q] + 180) % 360 + 360) % 360 - 180; } a.bl = a.blT = bl === undefined ? .09 : bl; a.m = m; a.t = 0; a.rate = rate || 1; a.end = false; }
const punch = (a, s, l) => { a.sqv += s; a.lnv += l; }; // 맞았을 때 눌림과 휘청임
// 달리면서 던지기: 다리는 달리던 대로 두고 팔과 날개에만 동작을 얹는다. sg가 -1이면 등 뒤로 던진다
const OVP = { armL: 1, armR: 1, wingL: .5, wingR: .5, body: .3 };
function armOver(a, m, sg, amt) { const mo = motionOf(a.rig, m); if (a.ov || !mo || !amt) return; a.ov = { m, t: 0, T: mo.dur, sg, amt }; }
function stepOver(a, dt, R) { const O = a.ov, mo = motionOf(a.rig, O.m); O.t += dt; if (!mo || O.t > O.T + .1) { a.ov = null; return; } if (O.t > O.T) return; if (!a.ob || a.ob.length !== a.pose.length) a.ob = new Float32Array(a.pose.length); poseAt(a.rig, mo, O.t, a.ob); const k = Math.min(1, O.t / .05, (O.T - O.t) / .14) * O.amt; for (const p of R.parts) { const w = OVP[p.id]; if (w) a.pose[p.i * 5] = lerp(a.pose[p.i * 5], a.ob[p.i * 5] * O.sg, Math.min(1.5, k * w)); } }
function tick(a, dt, vx, vz, wind) {
  const mo = motionOf(a.rig, a.m), R = rigOf(a.rig), t0 = a.t; a.t += dt * a.rate; if (mo && !mo.loop && a.t >= mo.dur) { a.t = mo.dur; a.end = true; }
  if (mo && mo.ev && a.evs) for (const e of mo.ev) { const L = mo.dur, q0 = mo.loop ? t0 % L : t0, q1 = q0 + dt * a.rate; if ((e.t >= q0 && e.t < q1) || (mo.loop && e.t + L >= q0 && e.t + L < q1)) a.evs(e); }
  a.f += clamp(a.ft - a.f, -dt * 14, dt * 14); a.sqv += (-a.sq * 420 - a.sqv * 17) * dt; a.sq = clamp(a.sq + a.sqv * dt, -.45, .45); a.lnv += (-a.ln * 260 - a.lnv * 13) * dt; a.ln = clamp(a.ln + a.lnv * dt, -60, 60);
  poseAt(a.rig, mo, a.t, a.pose); if (a.bl > 0) { a.bl -= dt; const k = clamp(a.bl / a.blT, 0, 1), q = k * k * (3 - 2 * k); if (a.old && a.old.length === a.pose.length) for (let i = 0; i < a.pose.length; i++) a.pose[i] = lerp(a.pose[i], a.old[i], q); } if (a.ov) stepOver(a, dt, R);
  if (R.faces && R.faces.b && (a.bt -= dt) < 0) a.bt = 2 + Math.random() * 3.5; solve(a, dt, (vx || 0) * (a.ft < 0 ? -1 : 1), wind || 0);
}
function solve(a, dt, vx, wind) {
  const R = rigOf(a.rig), p = a.pose, n = R.n * 5, G = a.gr || (a.gr = new Float32Array(R.n)), sub = Math.min(dt, .04);
  const set = (m, px, py, i, r, par, X, Y) => { const c = Math.cos(r * D2R), s = Math.sin(r * D2R), w = p[i + 3], h = p[i + 4], A = c * w, B = s * w, C = -s * h, D = c * h, tx = px + X + p[i + 1], ty = py + Y - p[i + 2], E = tx - A * px - C * py, F = ty - B * px - D * py; if (!par) { m[0] = A; m[1] = B; m[2] = C; m[3] = D; m[4] = E; m[5] = F; } else { const [a0, b0, c0, d0, e0, f0] = par; m[0] = a0 * A + c0 * B; m[1] = b0 * A + d0 * B; m[2] = a0 * C + c0 * D; m[3] = b0 * C + d0 * D; m[4] = a0 * E + c0 * F + e0; m[5] = b0 * E + d0 * F + f0; } };
  const rm = a.rm || (a.rm = [1, 0, 0, 1, 0, 0]), rr = p[n] + a.ln; { const sw = p[n + 3], sh = p[n + 4]; p[n + 3] = (Math.abs(sw) < .16 ? .16 * (sw < 0 ? -1 : 1) : sw) * (1 + a.sq); p[n + 4] = sh * (1 - a.sq); const mo = motionOf(a.rig, a.m), pv = mo && mo.piv || 0; set(rm, MID, FLOOR - pv, n, rr, null, 0, 0); p[n + 3] = sw; p[n + 4] = sh; }
  for (const q of R.topo) {
    const i = q.i, par = q.pi < 0 ? rm : a.mats[q.pi], pg = q.pi < 0 ? rr : G[q.pi]; let r = p[i * 5], bd = 0;
    if (q.sp) { const [k, d, amt, b] = q.sp, base = pg + r, hang = q.pin === 'top', tg = base + (hang ? clamp(vx * 3.4, -42, 42) : clamp(-vx * 2.2, -26, 26)) + wind * (hang ? -4 : 4); if (a.still || Math.abs(a.sa[i] - base) > 150) { a.sa[i] = base; a.sv[i] = 0; } for (let s = 0; s < 2; s++) { a.sv[i] += ((tg - a.sa[i]) * k - a.sv[i] * d) * sub * .5; a.sa[i] += a.sv[i] * sub * .5; } const dl = clamp(a.sa[i] - base, -70, 70) * amt; r += dl * (1 - b * .5); bd = dl * b * .012; }
    G[i] = pg + r; a.bd[i] = q.pin === 'top' ? -bd : bd; set(a.mats[i], q.px, q.py, i * 5, r, par, 0, 0);
  }
}
function artOf(a, p, R) { if (p.skin && p.skin !== a.skin) return null; let n = p.art; if (n === '%') { const F = R.faces; n = F[a.face] || F.n; if (a.face === 'n' && F.b && a.bt < .12) n = F.b; } return n ? (n[0] === '@' ? a.skin + n.slice(1) : n) : null; }
const NOO = {};
function drawAnim(list, a, x, y, z, size, o) {
  const R = rigOf(a.rig), s = size / 512, f = Math.abs(a.f) < .15 ? .15 * Math.sign(a.f || 1) : a.f; o = o || NOO; let cnt = 0;
  for (const p of R.parts) {
    const art = artOf(a, p, R); if (!art) continue; const b = p.box || BOX[art]; if (!b) continue; const i = raw(list, art, x, y, z); if (!i) continue; const m = a.mats[p.i]; let cx = b[0] + p.dx + b[2] / 2, cy = b[1] + p.dy + b[3] / 2, w = b[2]; if (p.mir) { cx = 512 - cx; w = -w; }
    const X = m[0] * cx + m[2] * cy + m[4], Y = m[1] * cx + m[3] * cy + m[5]; i.ox = (X - MID) * s * f; i.oy = (FLOOR - Y) * s; i.ux = m[0] * w * s * f; i.uy = -m[1] * w * s; i.vx = -m[2] * b[3] * s * f; i.vy = m[3] * b[3] * s;
    i.k = (o.k === undefined ? z : o.k) + cnt++ * 1e-4; i.bend = a.bd[p.i] * (p.mir ? -1 : 1); i.seed = p.pin === 'top' ? -1.5 : 1.5; i.m = 0; if (o.c) { i.r = o.c[0]; i.g = o.c[1]; i.b = o.c[2]; } if (o.a !== undefined) i.a = o.a; i.fl = o.fl || 0; i.lit = o.lit || 0; i.dis = o.dis || 0; i.hue = o.hue || 0; i.add = o.add || 0; i.hot = 0; i.flow = 0;
  }
}
// 관절의 화면 위치 (모션 편집에서 손으로 잡을 때)
function jointAt(a, p, x, y, z, size) { const m = a.mats[p.i], s = size / 512, X = m[0] * p.px + m[2] * p.py + m[4], Y = m[1] * p.px + m[3] * p.py + m[5], lx = (X - MID) * s * a.f, ly = (FLOOR - Y) * s, sp = Math.sin(VIEW.pitch), c = Math.cos(VIEW.pitch); return toScreen(x + lx, y + ly * c, z - ly * sp); }
function tipAt(a, p, x, y, z, size) { const R = rigOf(a.rig), art = artOf(a, p, R), b = p.box || (art && BOX[art]); if (!b) return jointAt(a, p, x, y, z, size); let cx = b[0] + p.dx + b[2] / 2, cy = b[1] + p.dy + b[3] / 2; if (p.mir) cx = 512 - cx; const m = a.mats[p.i], s = size / 512, X = m[0] * cx + m[2] * cy + m[4], Y = m[1] * cx + m[3] * cy + m[5], lx = (X - MID) * s * a.f, ly = (FLOOR - Y) * s; return toScreen(x + lx, y + ly * Math.cos(VIEW.pitch), z - ly * Math.sin(VIEW.pitch)); }
// 잔상: 지금 자세를 그대로 찍어 둔다
function snap(a) { return { rig: a.rig, skin: a.skin, mats: a.mats.map(m => m.slice()), bd: Float32Array.from(a.bd), f: a.f, face: a.face, bt: 9 }; }
