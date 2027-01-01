// 다섯째 편을 읽으며 여는 카드 둘: 공격 「농짝」, 보조 「길 돌멩이」. skills6.js 다음에 불러온다
// 농짝: 적이 몰린 곳에 쿵 놓인다. 문이 덜컥 열려 가까운 적을 삼켰다가 옷가지와 함께 와르르 뱉는다
Object.assign(DEF.skills, {
  nongw: { name: '농짝', evo: '삼층장', pair: 'gildol', icon: 'nongw', al: 'd', ty: 'put', need: ['t5', 4], far: 5, kb: 6, lv: [
    { dmg: 27, bm: 1.6, cool: 3.4, n: 1, r: 1.8, cap: 2, t: '농짝이 쿵 놓여 가까운 적을 삼켰다가 와르르 뱉는다' },
    { dmg: 34, bm: 1.6, cool: 3.2, n: 1, r: 2.1, cap: 3, t: '농짝이 커져 셋까지 삼킨다' },
    { dmg: 44, bm: 1.6, cool: 3, n: 1, r: 2.5, cap: 4, t: '뱉어 내는 힘이 더 넓고 세진다' },
    { dmg: 44, bm: 1.5, cool: 2.8, n: 2, r: 2.5, cap: 4, t: '농짝을 하나 더 놓는다' },
    { dmg: 52, bm: 1.5, cool: 2.6, n: 2, r: 2.9, cap: 5, t: '두 농짝이 훨씬 많이 삼킨다' },
    { dmg: 82, bm: 1.4, cool: 2.8, n: 3, r: 3.4, cap: 9, t: '농짝 셋이 층층이 쌓였다가 와르르 무너진다' }] },
});
Object.assign(DEF.passives, { gildol: { name: '길 돌멩이', icon: 'gildol', k: 'stone', v: .7, al: 'l', need: ['t5', 1], t: '걸은 만큼 돌멩이가 쌓이고, 다음 공격에 하나씩 쿵 얹힌다. 단계마다 하나 더 쌓이고 더 아파진다' } });
Object.assign(ICO, {
  nongw: g => { P(g, 'M20 22 L108 22 L108 108 L20 108Z', '#b9793f', 7); P(g, 'M14 14 L114 14 L114 28 L14 28Z', '#8a5230', 6); P(g, 'M30 38 L98 38 L98 80 L30 80Z', '#3a2433', 5); P(g, 'M30 38 L12 46 L12 88 L30 80Z', '#d79a55', 5); P(g, 'M98 38 L116 46 L116 88 L98 80Z', '#d79a55', 5); P(g, 'M44 80 C40 62 58 54 66 62 C82 52 92 66 84 80Z', '#f3b6c2', 5); P(g, 'M28 90 L100 90', null, 5, '#7a4628'); E(g, 64, 98, 6, 5, '#ffd35c', 4); P(g, 'M26 108 L26 118 M102 108 L102 118', null, 9); },
  gildol: g => { E(g, 62, 100, 44, 19, '#8fa3cc', 7); E(g, 66, 70, 32, 16, '#c39a72', 7); E(g, 60, 44, 22, 13, '#ecd070', 6); E(g, 50, 96, 10, 4, '#c6d2ec'); E(g, 54, 40, 6, 3, '#fff4c4'); },
});
Object.assign(SK, {
  chs: [], stf: [], stw: 0, stk: 0,
  nongw(L, dt, s, ev) {
    s.cd -= dt / W.mod.cool; if (s.cd > 0) return; const h = W.hero, R = L.r * W.mod.area, q = SK.pailAt(h, R); if (!q) return; s.cd = L.cool; SK.swing(q.to); const near = o => { const dx = o.x - h.x, dz = o.z - h.z, d = hyp(dx, dz) || 1, k = Math.min(d, 5.2) / d; return [h.x + dx * k, h.z + dz * k]; };
    if (ev) { const [x, z] = near(q.to), a = Math.atan2(z - h.z, x - h.x); SK.chs.push({ t: 0, L, R, ev: 1, x, z, a, c: [], st: 0, n: 3, b: 0 }); return; }
    for (let i = 0; i < L.n; i++) { const [x, z] = near(i ? q.from : q.to), o = SK.chs.find(c => hyp(c.x - x, c.z - z) < 1.2 && c.st < 3), a = rr() * TAU; SK.chs.push({ t: -i * .45, L, R, ev: 0, x: o ? x + Math.cos(a) * 2 : x, z: o ? z + Math.sin(a) * 2 : z, a: 0, c: [], st: 0, n: 1, b: 0 }); }
  },
  chOut(p) { for (const e of p.c) if (!e.dead) { e.hid = 0; e.y = 0; e.hold = 0; } p.c = []; },
  moveNongw(dt) {
    for (const p of SK.chs) {
      p.t += dt; if (p.t < 0) continue;
      if (p.st === 0) { const k = Math.min(p.n, Math.floor(p.t / .17)); if (k > p.b) { p.b = k; fx('ttkpop', p.x, 0, p.z, { s: 1 }); sfx('ttuk'); } if (p.t >= p.n * .17 + .08) { p.st = 1; p.t = 0; for (const e of SK.F) if (p.c.length < p.L.cap && !e.big && !e.dead && e.hp > 0 && !e.orb && !e.cap && !e.jump && !e.hid && !(e.y > .2) && hyp(e.x - p.x, e.z - p.z) < p.R + e.d.r) { cancel(e); e.gx5 = e.x; e.gz5 = e.z; p.c.push(e); } } }
      else if (p.st === 1) { const k = Math.min(1, p.t / .24); for (const e of p.c) { if (e.dead) continue; e.x = lerp(e.gx5, p.x, k * k); e.z = lerp(e.gz5, p.z + .1, k * k); e.y = Math.sin(k * Math.PI) * .6 + k * .4; e.hold = .3; if (k >= 1) e.hid = 1; } if (p.t >= .24) { p.st = 2; p.t = 0; } }
      else if (p.st === 2) { for (const e of p.c) if (!e.dead) e.hold = .3; if (p.t >= (p.ev ? .55 : .42)) { p.st = 3; p.t = 0; SK.chBurst(p); } }
      else if (p.t > .6) p.st = 9;
    }
    SK.chs = SK.chs.filter(p => p.st < 9);
  },
  chBurst(p) {
    const C = p.c; C.forEach((e, i) => { if (e.dead) return; const a = i / C.length * TAU + .4; e.x = p.x + Math.cos(a) * p.R * .45; e.z = p.z + Math.sin(a) * p.R * .45; }); SK.chOut(p); let n = 0; const kb = DB.skills.nongw.kb, hit = new Set(), spots = p.ev ? [0, 1, 2].map(i => [p.x + Math.cos(p.a) * i * p.R * .8, p.z + Math.sin(p.a) * i * p.R * .8]) : [[p.x, p.z]]; p.sp = spots;
    for (const [x, z] of spots) { for (const e of SK.F) if (!e.dead && e.hp > 0 && !hit.has(e) && hyp(e.x - x, e.z - z) < p.R + e.d.r) { hit.add(e); n += SK.hit(e, p.L.dmg, e.x - x || .1, e.z - z || .1, kb, 'hit', 'nongw'); } fx('ttkpop', x, 0, z, { s: p.R * .6 }); } sfx(p.ev ? 'heavy' : 'ttuk_e'); SK.heavy(n);
  },
  // ── 길 돌멩이: 걸은 거리만큼 쌓여 내 발치를 따라온다. 공격이 닿으면 하나씩 그 위에 떨어진다
  moveStone(dt) {
    const n = SK.ps.gildol || 0, h = W.hero; for (const q of SK.stf) q.t += dt; SK.stf = SK.stf.filter(q => q.t < .45); if (!n) { SK.stk = SK.stw = 0; return; }
    if (SK.stk < n) { SK.stw += hyp(h.vx, h.vz) * dt; if (SK.stw >= 11) { SK.stw = 0; SK.stk++; SK.stN = W.t; } }
  },
  stoneHit(e, dmg) { const n = SK.ps.gildol; SK.stk--; SK.stC = W.t + .4; const x = e.x, z = e.z; SK.stf.push({ x, z, t: 0 }); const v = Math.max(16, dmg) * DB.passives.gildol.v * (1 + n * .5); SK.stO = 1; for (const o of SK.near(x, z, 1.5, 8)) hitEn(o, v * (o === e ? 1 : .6) * (o.big ? .5 : 1), o.x - x || .1, o.z - z || .1, 2.4, 'hit_s', 'gildol'); SK.stO = 0; sfx('ttuk'); },
  draw7(t) {
    const h = W.hero, cp = Math.cos(VIEW.pitch), sp = Math.sin(VIEW.pitch), up = (a, x, y, z, w, hh, o) => put('stand', a, x, y * cp, z - y * sp, w, hh, Object.assign({ lit: 1, m: 2, k: z + .05 }, o));
    for (const p of SK.chs) {
      if (p.t < 0) continue; const s = 1.5 + p.R * .3, st = s * .8;
      if (p.st < 3) for (let i = 0; i < p.n; i++) { const k = p.st ? 1 : clamp((p.t - i * .17) / .17, 0, 1); if (k <= 0) continue; const y = i * st + (1 - k * k) * 4, w = p.st === 2 ? Math.sin(t * 46 + i) * .05 : 0, sq = p.st === 0 && k >= 1 ? 1 - .14 * clamp(1 - (p.t - (i + 1) * .17) / .1, 0, 1) : 1; if (!i) sha(p.x, p.z, s * .8, .5); up(p.st === 1 ? 'nongO' : 'nongj', p.x + w * .6, y, p.z, s, s * sq, { rot: w, k: p.z + .05 + i * .01 }); }
      else { const g = clamp(1 - p.t / .6, 0, 1); (p.sp || []).forEach(([x, z], j) => { const k = clamp(p.t * 4, 0, 1); up('nongO', lerp(p.x, x, k), Math.sin(k * Math.PI) * j * .8, lerp(p.z, z, k), s * (.7 + g * .3), s * (.7 + g * .3), { a: g, rot: j * .5 * k }); for (let i = 0; i < 4; i++) { const a = .6 + i * 1.57 + j, r = p.R * (.25 + p.t * 1.1), y = Math.sin(clamp(p.t / .6, 0, 1) * Math.PI) * 1.3; up('ogt5', x + Math.cos(a) * r, y + .3, z + Math.sin(a) * r * .8, .7, .7, { a: g, rot: a + p.t * 5, c: [[1, .8, .84], [.8, .9, 1], [1, .94, .72], [.84, 1, .86]][i] }); } }); }
    }
    for (let i = 0; i < SK.stk; i++) { const s = [.52, .42, .34][i] || .3, k = i === SK.stk - 1 ? clamp((W.t - (SK.stN || 0)) * 5, 0, 1) : 1; up('dolm', h.x - (h.an.ft || 1) * .82, i * .24 + (1 - k) * .7, h.z + .05, s, s, { k: h.z + .02 + i * .01 }); }
    for (const q of SK.stf) { const k = clamp(q.t / .13, 0, 1); up('dolm', q.x, (1 - k) * 2.4 + Math.sin(clamp((q.t - .13) / .32, 0, 1) * Math.PI) * .5, q.z + .06, 1, 1, { a: clamp((.45 - q.t) * 6, 0, 1), rot: q.t * 3 }); }
  },
});
SK.MV.push('moveNongw', 'moveStone'); SK.LISTS.push('chs', 'stf');
{
  const d3 = SK.draw3, hit0 = SK.hit, clr0 = SK.clear; SK.draw3 = t => { d3(t); SK.draw7(t); };
  SK.hit = function (e, dmg, ...a) { const r = hit0.call(SK, e, dmg, ...a); if (SK.stk > 0 && !SK.stO && !e.dead && SK.have && SK.have[a[4]] && W.t > (SK.stC || 0)) SK.stoneHit(e, dmg); return r; };
  SK.clear = function (...a) { for (const p of SK.chs) SK.chOut(p); SK.stk = 0; return clr0.apply(SK, a); };
}
DB = clone(DEF);
