// 셋째 편을 읽으며 여는 카드 둘: 공격 「열두 발 상모」, 보조 「메아리 조약돌」. skills4.js 다음에 불러온다
// 상모: 긴 종이 띠가 뒤로 끌리며 지나온 적을 치고(td), 방향을 바꾸면 크게 휘감는다(dmg). 가만히 있으면 둘레를 천천히 돈다
Object.assign(DEF.skills, {
  sangmo: { name: '열두 발 상모', evo: '판굿 한마당', pair: 'joyak', icon: 'sangmo', al: 'd', ty: 'swi', need: ['t3', 3], far: 5, kb: 4, lv: [
    { dmg: 20, td: 7, bm: 1.1, cool: 2.6, n: 1, r: 2.5, t: '긴 종이 띠가 뒤로 끌리며 지나온 적을 친다. 방향을 바꾸면 크게 휘감는다' },
    { dmg: 27, td: 9, bm: 1.1, cool: 2.5, n: 1, r: 3.1, t: '띠가 한 발 더 길어진다' },
    { dmg: 36, td: 12, bm: 1.1, cool: 2.3, n: 1, r: 3.8, t: '휘감는 힘이 훨씬 세진다' },
    { dmg: 38, td: 11, bm: 1.1, cool: 2.2, n: 2, r: 4, t: '띠가 두 갈래로 갈라진다' },
    { dmg: 47, td: 13, bm: 1.1, cool: 2, n: 2, r: 4.3, t: '두 갈래 띠가 더 길고 세게 돈다' },
    { dmg: 76, td: 17, bm: 1, cool: 1.9, n: 6, r: 5, t: '열두 갈래 띠가 활짝 펴져 온 판을 휩쓴다' }] },
});
Object.assign(DEF.passives, { joyak: { name: '메아리 조약돌', icon: 'joyak', k: 'echo', v: .3, al: 'l', need: ['t3', 2], t: '네 번째 공격마다 메아리가 한 번 더 나간다. 단계마다 메아리가 세진다' } });
Object.assign(ICO, {
  sangmo: g => { P(g, 'M66 38 C96 10 122 30 112 58 C104 82 70 70 62 88 C56 104 78 116 100 106', null, 13); P(g, 'M66 38 C96 10 122 30 112 58 C104 82 70 70 62 88 C56 104 78 116 100 106', null, 7, '#fffaf0'); P(g, 'M100 106 L112 100', null, 7, '#f29ab0'); P(g, 'M8 86 C20 74 34 72 36 56 C40 40 62 40 66 56 C70 72 82 74 92 86 C70 98 30 98 8 86Z', '#33384f', 6); P(g, 'M35 64 Q51 72 67 64', null, 6, '#e0605a'); E(g, 51, 38, 6, 6, '#f7cf5a', 5); },
  joyak: g => { E(g, 82, 88, 34, 12, null, 5, 0, '#8fc7da'); E(g, 40, 98, 30, 10, null, 5, 0, '#bfe2ee'); E(g, 46, 56, 30, 23, '#9aa6c4', 6); P(g, 'M28 50 Q38 38 54 40', null, 5, '#dfe6f6'); g.globalAlpha = .5; E(g, 88, 52, 26, 20, '#b9c4de', 6); g.globalAlpha = 1; },
});
Object.assign(SK, {
  band: null, twirl: [], pebs: [],
  // 띠 한 줄은 마디 아홉. 맨 앞은 머리 위에 있고 나머지는 앞 마디를 따라온다
  sangmo(L, dt, s, ev) {
    const h = W.hero, R = L.r * W.mod.area, n = L.n; let B = SK.band; if (!B || B.n !== n || B.ev !== ev) B = SK.band = { n, ev, a: 0, dir: null, sp: 0, S: Array.from({ length: n }, () => Array.from({ length: 9 }, () => [h.x, h.z])) }; B.on = W.t; B.R = R; B.L = L;
    const v = hyp(h.vx, h.vz), mv = v > .8; B.sp += ((mv ? 1 : 0) - B.sp) * Math.min(1, dt * 5); B.a += dt * (ev ? 2.6 : 2.1); let turn = 0; if (mv) { const d = Math.atan2(h.vz, h.vx); if (B.dir === null) B.dir = d; turn = Math.abs(angd(B.dir, d)); B.dir += angd(B.dir, d) * Math.min(1, dt * 4); }
    s.cd -= dt / W.mod.cool; s.idle = (s.idle || 0) + dt; if (s.cd > 0) return; if (!(turn > .9) && s.idle < L.cool * 1.45) return; const T = SK.near(h.x, h.z, R, 1); if (!T.length) return; s.cd = L.cool; s.idle = 0; SK.swing(T[0]); SK.twirl.push({ t: 0, T: ev ? .8 : .55, a: Math.atan2(T[0].z - h.z, T[0].x - h.x) - 1.2, L, R: R * 1.06, ev, hit: new Set(), f: rr() < .5 ? -1 : 1 }); sfx('whip');
  },
  moveBand(dt) {
    const h = W.hero, B = SK.band; if (B && !SK.have.sangmo) SK.band = null; else if (B && h.down <= 0) {
      const sl = B.R / 8; B.S.forEach((P, i) => { const off = i / B.n * TAU, c = Math.cos(B.a + off), z = Math.sin(B.a + off); P[0][0] = h.x; P[0][1] = h.z; for (let k = 1; k < 9; k++) { const q = P[k], p = P[k - 1], w = (1 - B.sp) * Math.min(1, dt * 7), sw = Math.sin(W.t * 7 - k * .8 + off) * .18 * B.sp, fx0 = h.x + Math.cos(B.a + off - k * .16) * sl * k, fz0 = h.z + Math.sin(B.a + off - k * .16) * sl * k, fan = B.n > 1 ? (i - (B.n - 1) / 2) * .34 * B.sp : 0; q[0] += (fx0 - q[0]) * w; q[1] += (fz0 - q[1]) * w; let dx = q[0] - p[0], dz = q[1] - p[1]; const d = hyp(dx, dz) || 1; if (B.sp > .05 && B.dir !== null) { const g = B.dir + Math.PI + fan, m = Math.min(1, dt * 6) * B.sp; dx += (Math.cos(g) - Math.sin(g) * sw) * d * m; dz += (Math.sin(g) + Math.cos(g) * sw) * d * m; } const e = hyp(dx, dz) || 1; q[0] = p[0] + dx / e * sl; q[1] = p[1] + dz / e * sl; } });
      B.hit = B.hit || new Map(); if (!SK.twirl.length && !W.opt.hold && !(TL.on && (TL.lull && GM.st === 'run' || TL.mute()))) { let n = 0; for (const e of SK.F) { if (e.dead || e.hp <= 0 || hyp(e.x - h.x, e.z - h.z) > B.R + e.d.r + .3 || W.t < (B.hit.get(e) || 0)) continue; let on = 0; for (const P of B.S) { for (let k = 1; k < 9 && !on; k++) if (hyp(P[k][0] - e.x, P[k][1] - e.z) < e.d.r + .34 * W.mod.area) on = 1; if (on) break; } if (!on) continue; B.hit.set(e, W.t + (e.big ? .5 : .42)); n += SK.hit(e, B.L.td, e.x - h.x, e.z - h.z, 1.2, 'hit_s', 'sangmo'); } if (n) sfx('hit_s'); if (B.hit.size > 260) B.hit.clear(); }
    }
    for (const w of SK.twirl) { w.t += dt; const u = Math.min(1, w.t / w.T), sw = TAU * (w.ev ? 1.5 : 1.1); w.now = w.a + w.f * sw * (1 - (1 - u) ** 1.5); let n = 0; for (const e of SK.F) { if (e.dead || e.hp <= 0 || w.hit.has(e)) continue; const dx = e.x - h.x, dz = e.z - h.z, d = hyp(dx, dz); if (d > w.R + e.d.r) continue; const N = w.L.n, rel = w.f * (Math.atan2(dz, dx) - w.a), g = TAU / N, r1 = ((rel % g) + g) % g, dn = w.f * (w.now - w.a); if (dn < r1) continue; w.hit.add(e); n += SK.hit(e, w.L.dmg, dx - dz * w.f * .8, dz + dx * w.f * .8, DB.skills.sangmo.kb, 'hit', 'sangmo'); } SK.heavy(n); } SK.twirl = SK.twirl.filter(w => w.t < w.T + .12);
  },
  // ── 메아리 조약돌: 공격이 네 번 나갈 때마다 마지막 것이 조금 뒤 한 번 더. 메아리는 다시 메아리가 되지 않는다
  pebDrop(id) { const n = SK.ps.joyak || 0; if (!n || SK.pebOn) return; SK.pebN = (SK.pebN || 0) + 1; if (SK.pebN % 4) return; const h = W.hero; SK.pebs.push({ id, t: 0, T: .42, x: h.x, z: h.z, k: .35 + DB.passives.joyak.v * n * .7 }); },
  moveEcho3(dt) {
    for (const p of SK.pebs) { p.t += dt; if (p.go || p.t < p.T) continue; p.go = 1; const L = SK.L(p.id), s = SK.s[p.id]; if (!L || !s || W.hero.down > 0 || TL.on && (TL.lull && GM.st === 'run' || TL.mute())) continue; const L2 = Object.assign({}, L); for (const k of ['dmg', 'td', 'burst', 'tip', 'wave', 'link', 'zap']) if (L2[k]) L2[k] *= p.k; const c = s.cd, id0 = s.idle; SK.pebOn = 1; s.cd = 0; if (p.id === 'sangmo') s.idle = 99; SK[p.id](L2, 1e-4, s, SK.have[p.id] === 6); s.cd = c; s.idle = id0; SK.pebOn = 0; sfx('plop'); } SK.pebs = SK.pebs.filter(p => p.t < p.T + .5);
  },
  draw5(t) {
    const D = fxDim, h = W.hero, C = [[1, .99, .94], [1, .78, .82], [1, .9, .56], [.72, .88, 1], [.78, .95, .74], [.92, .8, 1]], B = SK.band, Y = h.d.size * .52; if (B && W.t - B.on < .3 && h.down <= 0 && SK.have.sangmo) {
      const whirl = SK.twirl[SK.twirl.length - 1]; for (let i = 0; i < B.S.length * (B.ev ? 2 : 1); i++) { const P = B.S[i % B.S.length], c = C[i % C.length]; let px = h.x, pz = h.z, py = Y; for (let k = 1; k < 9; k++) { let x = P[k][0], z = P[k][1]; if (whirl) { const N = B.S.length * (B.ev ? 2 : 1), a = whirl.now + i / N * TAU - whirl.f * k * .15, r = whirl.R * k / 8; x = h.x + Math.cos(a) * r; z = h.z + Math.sin(a) * r; } else if (B.ev && i >= B.S.length) { const a = Math.PI / B.S.length, dx = x - h.x, dz = z - h.z; x = h.x + dx * Math.cos(a) - dz * Math.sin(a); z = h.z + dx * Math.sin(a) + dz * Math.cos(a); } const y = lerp(Y, .22, k / 8) + Math.sin(t * 8 - k * 1.1 + i) * .07; SK.bar('stand', 'bandp', px, py, pz, x, y, z, (whirl ? 1.05 : .86) * (1 - k * .035), { c: k > 7 ? [1, .55, .62] : c, a: 1, k: 1.12 }); px = x; pz = z; py = y; } }
    }
    for (const w of SK.twirl) put('under', 'ring', h.x, .04, h.z, w.R * 2.1, w.R * 2.1, { m: 1, add: 1, c: [1, .86, .66], a: .5 * Math.max(0, 1 - w.t / w.T) * D });
    for (const p of SK.pebs) for (let i = 0; i < 2; i++) { const k = clamp((p.t - i * p.T) / .5, 0, 1); if (k > 0 && k < 1) put('under', 'ring', p.x, .05, p.z, 1 + k * 3.4, 1 + k * 3.4, { m: 1, add: 1, c: [.62, .86, 1], a: (i ? .45 : .8) * (1 - k) * D }); }
  },
});
SK.MV.push('moveBand', 'moveEcho3'); SK.LISTS.push('twirl', 'pebs');
{
  const d3 = SK.draw3, use0 = SK.use, cnt = { mogi: 1, crane: 1 }; SK.draw3 = t => { d3(t); SK.draw5(t); };
  SK.use = function (id, dt) { const s = SK.s[id], c = s ? s.cd : 0, r = use0.call(SK, id, dt); if (SK.ps.joyak && !cnt[id] && s && s.cd > c + .3) SK.pebDrop(id); return r; };
}
DB = clone(DEF);
