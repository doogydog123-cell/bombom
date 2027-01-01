// VFX: 효과 하나는 여러 겹(layer)으로 되어 있고, 겹마다 언제·몇 개·어디서·어떻게 움직이고 사라지는지를 정한다
const LK = { pic: '그림', light: '빛 비춤', warp: '공간 일그러짐', flash: '화면 번쩍', shake: '화면 흔들림' };
const LD = { name: '새 겹', kind: 'pic', on: 1, art: 'glow', t: 0, cnt: 1, every: 0, life: .4, lifeR: 0, pos: 'mid', y: .6, fwd: 0, r: 0, ring: 0, dir: 'all', arc: 360, sp: 0, spR: .3, vy: 0, vyR: .3, g: 0, drag: 0, s0: 1, s1: 1, sR: 0, asp: 1, sz: 'out', rot: 0, rotR: 0, spin: 0, align: 0, turn: 0, c0: '#ffffff', c1: '#ffffff', a: 1, fi: 0, fo: .5, add: 0, hot: 0, dis: 0, flow: 0, lit: 0, z: 'over', follow: 0, p: 1 };
const HX = {}; function hex(h) { return HX[h] || (HX[h] = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255)); }
const PX = [], EM = [], MAXP = 6000; let fxShake = 0, fxDim = 1, fxHook = null; const FXF = { c: [1, 1, 1], a: 0, t: 0, m: 1 };
const RR = Math.random, vary = (v, r) => v * (1 + (RR() * 2 - 1) * r);
function fx(id, x, y, z, o) { const d = typeof id === 'string' ? DB.vfx[id] : id; if (!d) return null; const e = { d, x, y: y || 0, z, t: 0, i: d.layers.map(() => 0), dir: (o && o.dir) || 0, s: (o && o.s) || 1, own: (o && o.own) || null, c: (o && o.c) || null, dim: (o && o.dim) || 0, thin: (o && o.thin) || 0, dead: 0 }; if (fxHook && typeof id === 'string') fxHook(id, e); EM.push(e); emit(e, 0); return e; }
function emit(e, dt) {
  let live = false; e.t += dt; if (e.own) { e.x = e.own.x; e.z = e.own.z; }
  e.d.layers.forEach((q, li) => { const L = q._l || q; if (L.on === 0) return; const T = L.t || 0, ev = L.every || 0, N = Math.max(1, Math.round((L.cnt === undefined ? 1 : L.cnt) * (e.thin && L.cnt > 3 ? .45 : 1))); let k = e.i[li]; if (k >= N) return; live = true; while (k < N && e.t >= T + ev * k) { spawnL(e, L, k, N); k++; } e.i[li] = k; });
  return live;
}
const V = (L, k) => L[k] === undefined ? LD[k] : L[k];
function spawnL(e, L, k, N) {
  const kind = V(L, 'kind'), s = e.s, life = Math.max(.02, vary(V(L, 'life'), V(L, 'lifeR')));
  if (e.thin && kind !== 'pic' && kind !== 'shake' && e.thin < .5) return; if (kind === 'shake') { fxShake = Math.max(fxShake, V(L, 'p') * s ** .5); return; } if (kind === 'flash') { FXF.c = hex(V(L, 'c0')); FXF.m = FXF.t = life; FXF.a = V(L, 'a'); return; }
  const a0 = V(L, 'rot') * D2R; if (kind !== 'pic') { PX.push({ kind, L, x: e.x + Math.cos(e.dir) * V(L, 'fwd') * s, y: V(L, 'y') * s + e.y, z: e.z + Math.sin(e.dir) * V(L, 'fwd') * s, l: life, m: life, s, own: V(L, 'follow') ? e.own : null, vx: 0, vy: 0, vz: 0, k: 1, c: e.c, rot: 0, dim: e.dim }); return; }
  if (PX.length > MAXP) return; const arc = V(L, 'arc') * D2R, ring = V(L, 'ring'), dm = V(L, 'dir'); let a = (dm === 'all' || dm === 'in') && !ring ? RR() * TAU : ring ? e.dir + (N > 1 ? (arc >= 6.28 ? k / N : k / (N - 1) - .5) * arc : 0) : e.dir + (RR() - .5) * arc; const R = V(L, 'r') * s * (ring ? 1 : dm === 'in' ? .6 + RR() * .4 : Math.sqrt(RR())), pa = ring || dm === 'all' || dm === 'in' ? a : RR() * TAU;
  let sp = vary(V(L, 'sp'), V(L, 'spR')) * s; const f = V(L, 'fwd') * s, x = e.x + Math.cos(e.dir) * f + Math.cos(pa) * R, z = e.z + Math.sin(e.dir) * f + Math.sin(pa) * R; if (dm === 'in') sp = -Math.abs(sp); if (dm === 'up') sp = 0;
  const g = V(L, 'pos') === 'ground', da = ring || dm !== 'up' ? a : 0; const aim = V(L, 'turn') ? -(ring ? a : e.dir) : 0;
  PX.push({ kind, L, x, z, y: V(L, 'y') * s + e.y, vx: Math.cos(da) * sp, vz: Math.sin(da) * sp, vy: vary(V(L, 'vy'), V(L, 'vyR')) * s, l: life, m: life, s: s * vary(1, V(L, 'sR')), rot: aim + (g ? -a0 : a0) + (RR() - .5) * V(L, 'rotR') * D2R * 2, spin: V(L, 'spin') * D2R * (V(L, 'rotR') && RR() < .5 ? -1 : 1), own: V(L, 'follow') ? e.own : null, ox: x - e.x, oz: z - e.z, c: e.c, dim: e.dim, thin: e.thin ? V(L, 'add') ? e.thin : -1 : 0, sd: 1 + RR() * 9 });
}
function stepFx(dt) {
  for (let i = EM.length - 1; i >= 0; i--) if (!emit(EM[i], dt)) EM.splice(i, 1); let j = 0;
  for (let i = 0; i < PX.length; i++) { const p = PX[i]; p.l -= dt; if (p.l <= 0) continue; const L = p.L; if (p.own) { p.ox += p.vx * dt; p.oz += p.vz * dt; p.x = p.own.x + (p.ox || 0); p.z = p.own.z + (p.oz || 0); } else { p.x += p.vx * dt; p.z += p.vz * dt; } p.y += p.vy * dt; if (p.kind === 'pic') { const g = V(L, 'g'), dr = V(L, 'drag'); if (g) p.vy -= g * dt; if (dr) { const q = Math.exp(-dr * dt); p.vx *= q; p.vz *= q; if (!g) p.vy *= q; } p.rot += p.spin * dt; if (g > 0 && p.y < .06) { p.y = .06; p.vy = Math.abs(p.vy) > 2 ? -p.vy * .3 : 0; p.vx *= .55; p.vz *= .55; p.spin *= .4; } } PX[j++] = p; }
  PX.length = j; FXF.t = Math.max(0, FXF.t - dt);
}
const FXCAP = 1.3; function bigGlow() {
  const B = W.en ? W.en.filter(e => e.big && !e.dead && !e.hid) : []; for (const e of B) e.glow = 0; if (B.length) for (const p of PX) { p.by = null; if (p.kind !== 'pic' || !p.dim || !V(p.L, 'add')) continue; const e = B.find(e => hyp(p.x - e.x, p.z - e.z) < e.s * .62); if (!e) continue; const L = p.L, u = 1 - p.l / p.m, fo = V(L, 'fo'), s = lerp(V(L, 's0'), V(L, 's1'), 1 - (1 - u) ** 3) * p.s; p.by = e; e.glow += V(L, 'a') * (fo > 0 && u > 1 - fo ? (1 - u) / fo : 1) * Math.min(1, (s / e.s) ** 2 * 1.6); } return B.length;
}
function drawFx() {
  WAVES.length = 0; const big = bigGlow();
  for (const p of PX) {
    const L = p.L, u = 1 - p.l / p.m, fi = V(L, 'fi'), fo = V(L, 'fo'); let a = V(L, 'a'); if (fi > 0 && u < fi) a *= u / fi; if (fo > 0 && u > 1 - fo) a *= (1 - u) / fo; if (p.dim) a *= fxDim; if (p.thin > 0) a *= p.thin; if (big && p.by && p.by.glow > FXCAP) a *= FXCAP / p.by.glow; const sz = V(L, 'sz'), q = sz === 'out' ? 1 - (1 - u) ** 3 : sz === 'in' ? u * u * u : u, s = lerp(V(L, 's0'), V(L, 's1'), q) * p.s, c0 = hex(V(L, 'c0')), c1 = hex(V(L, 'c1')), c = [lerp(c0[0], c1[0], u), lerp(c0[1], c1[1], u), lerp(c0[2], c1[2], u)]; PP = p.dim ? 1 : 0; if (p.thin < 0) for (let i = 0; i < 3; i++) c[i] *= .74; if (PP) for (let i = 0; i < 3; i++) c[i] = lerp(c[i], c1[i], .45); if (p.c) { c[0] *= p.c[0]; c[1] *= p.c[1]; c[2] *= p.c[2]; }
    if (p.kind === 'light') { lights.push({ x: p.x, z: p.z, r: Math.max(.1, s * 2), p: V(L, 'p') * a * (PP ? .45 : 1), c }); continue; } if (p.kind === 'warp') { WAVES.push({ x: p.x, y: p.y, z: p.z, r: s, s: V(L, 'p') * .05 * a * (1 - u) }); continue; }
    const pos = V(L, 'pos'), g = pos === 'ground', add = V(L, 'add'), al = V(L, 'align'); let rot = p.rot, w = s * V(L, 'asp'), h = s; if (al) { const vy = p.vy * Math.cos(VIEW.pitch) - p.vz * Math.sin(VIEW.pitch); rot = g ? -Math.atan2(p.vz, p.vx) : Math.atan2(vy, p.vx); }
    const list = g && V(L, 'z') !== 'top' ? (V(L, 'z') === 'under' ? 'under' : 'over') : V(L, 'z') === 'top' ? 'top' : V(L, 'z') === 'stand' ? 'stand' : 'over', D = V(L, 'dis'), bk = p.by && list === 'over' && s > p.by.s * .26;
    put(bk ? 'stand' : list, L.art || 'glow', p.x, Math.max(.02, p.y), p.z, w, h, { k: bk ? p.by.z - .4 : p.z, m: g ? 1 : pos === 'stand' ? 0 : 2, rot, c, a, add, hot: V(L, 'hot'), lit: V(L, 'lit'), dis: D ? clamp((u - (1 - D)) / D, 0, 1) : 0, flow: V(L, 'flow') ? 1 + TT * V(L, 'flow') : 0, seed: p.sd });
  } PP = 0;
}
function clearFx() { PX.length = EM.length = 0; FXF.t = 0; fxShake = 0; }
