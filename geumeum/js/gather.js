// 찾아가기: 이야기가 벌어질 자리(집, 우물, 나무)를 눈앞으로 옮기지 않는다. 멀리 와 버렸으면 그리로 걸어가게 하고, 닿으면 이어진다
Object.assign(TL, {
  go: null, tied: 0,
  home1() { return TL.base || TL.door || TL.well || TL.sot || TL.tree || null; },
  // 화면에서 얼마나 벗어났나. 1이 넘으면 안 보인다. s 는 그 물건의 반 너비
  off1(x, z, s) { const E = GM.ext, h = W.hero, dz = z - h.z; return Math.max(Math.abs(x - h.x) / ((dz < 0 ? E.xt : E.x) + s), dz < 0 ? -dz / (E.t + s * .5) : dz / (E.b + s * 1.4)); },
  // 화면 밖에서 걸어 들어올 자리
  inX(x) { const h = W.hero, m = (GM.ext ? GM.ext.x : 14) + 2.4; return x >= h.x ? Math.max(x, h.x + m) : Math.min(x, h.x - m); },
  // 부르면 걸어온다. 너무 멀면 보이지 않는 곳에서 가까운 화면 밖까지만 당겨 온다
  comeIn(c, x, z, sp) { if (hyp(c.x - x, c.z - z) > 14 && TL.off1(c.x, c.z, 2) > 1.05) { c.x = TL.inX(x + (x >= W.hero.x ? 5 : -5)); c.z = z; } c.tx = x; c.tz = z; c.sp = Math.max(sp || 5, hyp(c.x - x, c.z - z) / 1.6); },
  // 큰 물건과 그 곁의 인물을 함께 옮긴다. 화면 밖에서만 부른다
  shift1(b, mx, mz) {
    const mv = o => { for (const k of ['x', 'tx', 'gx', 'x0']) if (typeof o[k] === 'number') o[k] += mx; for (const k of ['z', 'tz', 'gz', 'z0']) if (typeof o[k] === 'number') o[k] += mz; }, L = [b], nr = o => o && o.x !== undefined && hyp(o.x - b.x, o.z - b.z) < 10, K = TL.kids; for (const c of W.clr) if (nr(c)) L.push(c);
    for (const k in TL.cast) if (nr(TL.cast[k]) && TL.off1(TL.cast[k].x, TL.cast[k].z, 1.5) > 1) L.push(TL.cast[k]); for (const k in TL.dl) if (!TL.dl[k].at && nr(TL.dl[k]) && TL.off1(TL.dl[k].x, TL.dl[k].z, 1) > 1) L.push(TL.dl[k]); for (const j of TL.jars) if (nr(j)) L.push(j); if (K && nr(K.bro)) L.push(K, K.bro, K.sis); L.forEach(mv);
  },
  // 이야기의 자리는 늘 같은 쪽에 있되, 화면 바로 바깥보다 멀어지지 않는다. 되돌아가면 금방 닿는다
  leash() { const b = TL.home1(), h = W.hero; if (!b || TL.mv || TL.turn || TL.halt || TL.lights.length || GM.st !== 'run' || !GM.ext) return; const q = TL.off1(b.x, b.z, 6); if (q > 1.12) TL.shift1(b, (b.x - h.x) * (1.1 / q - 1), (b.z - h.z) * (1.1 / q - 1)); },
  // 이야기는 늘 그 물건 앞에서 벌어진다. 뒤쪽에 서 있으면 그만큼 더 멀리 있는 셈이다
  far1(b) { const h = W.hero; return hyp(b.x - h.x, (b.z + (h.z < b.z ? 2.4 : 0) - h.z) * 1.12); },
  // 가까이 있으면 바로 f 를, 멀리 있으면 걸어온 뒤에 f 를 부른다
  gather(h, f, quiet) { const b = TL.home1(); TL.go = null; if (quiet) TL.tied = 1; if (!b || TL.far1(b) < 10.5) return f(h); TL.go = { b, f, quiet, t: 0, n: 0 }; },
  // 화면 밖에서 들어오게 자리를 밀어냈으면, 늦지 않게 그만큼 빨리 걷는다
  hurry1(x0, x, o) { if (o && o.tx !== undefined && Math.abs(x - x0) > .1) o.sp = (o.sp || 6) * Math.min(1.8, Math.abs(x - o.tx) / Math.max(1, Math.abs(x0 - o.tx))); return x; },
  goStep(dt, h) {
    const G = TL.go; if (!G) { TL.leash(); return TL.tieStep(dt, h); } const b = G.b; G.t += dt; if (TL.far1(b) < 7.6) { TL.go = null; TL.sayT = 0; sfx('chime'); return G.f(h); }
    if (!TL.halt) TL.leash(); if ((G.n -= dt) <= 0) { if (G.t < 5 && (W.t < TL.sayT || TL.far1(b) < 14)) G.n = .3; else { G.n = 6.5; TL.goSay(); } }
    // 한참 딴 데로 가면, 가는 쪽 앞에서 나타난다
    const v = hyp(h.vx, h.vz); if (G.t > 9 && v > 2 && TL.off1(b.x, b.z, 6) > 1 && (h.vx * (b.x - h.x) + h.vz * (b.z - h.z)) < 0) { let r = 6; while (r < 60 && TL.off1(h.x + h.vx / v * r, h.z + h.vz / v * r, 6) < 1.04) r += .5; TL.shift1(b, h.x + h.vx / v * r - b.x, h.z + h.vz / v * r - b.z); G.t = 3; }
  },
  goSay() { const n = TL.P.no, id = 'go_' + TL.P.id; if (n === 3 && TL.door) TL.voice('sib', id, 2.6, TL.door); else TL.say(TL.tid !== 't1' ? n < 3 ? 'mom' : 'sis' : n === 5 ? 'bro' : 'sis', id, { pri: 3, sec: 2.6 }); if (!W.msg) W.msg = { text: '빛나는 화살표를 따라가자', t: 2.4, good: 1 }; },
  // 이야기를 보는 동안에는 자리에서 너무 멀리 벗어나지 않는다. 부드러운 끈처럼 당긴다
  tieStep(dt, h) { const b = TL.home1(); if (!TL.tied || !b || TL.turn || !(TL.lull || TL.mv || TL.rest || TL.seal)) return; const d = hyp(b.x - h.x, b.z - h.z), o = d - 10.8; if (o <= 0) return; const p = Math.min(o, Math.max(o * 6 * dt, o - 2)); h.x += (b.x - h.x) / d * p; h.z += (b.z - h.z) / d * p; },
  GOART: { door: 'doorh', well: 'well', sot: 'sot', tree: 'pine', q2: 'binj', q3: 'sang', q4r: 'giwa', q4m: 'gage', q5: 'line' },
  goMark() { const b = TL.go.b; return [b, TL.GOART[b.id || ['door', 'well', 'sot', 'tree'].find(k => TL[k] === b)] || 'doorh', '#f4c552', 3]; },
});
