// 여섯째 편을 읽으며 여는 카드 둘: 공격 「연꽃」, 보조 「쌀 한 줌」. skills7.js 다음에 불러온다
// 연꽃: 발밑에 봉오리가 맺혔다가 활짝 핀다. 하얀 꽃잎이 둥글게 퍼지고, 핀 자리에는 잠깐 아무도 못 들어온다
Object.assign(DEF.skills, {
  yeon: { name: '연꽃', evo: '인당수 연꽃밭', pair: 'ssal', icon: 'yeon', al: 'l', ty: 'put', need: ['t6', 4], far: 5, kb: 5, lv: [
    { dmg: 24, bm: 1.6, cool: 3.3, n: 1, r: 1.9, dur: 1.5, tk: 6, t: '발밑에 연꽃이 활짝 피어 적을 밀어내고, 잠깐 아무도 못 들어온다' },
    { dmg: 31, bm: 1.6, cool: 3.1, n: 1, r: 2.2, dur: 1.7, tk: 7, t: '연꽃이 커지고 조금 더 오래 핀다' },
    { dmg: 42, bm: 1.6, cool: 2.5, n: 1, r: 2.5, dur: 1.9, tk: 9, t: '꽃잎이 더 세게 퍼진다' },
    { dmg: 40, bm: 1.5, cool: 2.8, n: 2, r: 2.5, dur: 2.1, tk: 9, t: '적이 몰린 곳에도 한 송이 더 핀다' },
    { dmg: 50, bm: 1.5, cool: 2.6, n: 2, r: 2.9, dur: 2.4, tk: 11, t: '두 송이가 훨씬 크게 핀다' },
    { dmg: 66, bm: 1.4, cool: 2.8, n: 8, r: 2.3, dur: 1.9, tk: 13, t: '물결이 앞뒤로 지나가고, 지나간 자리마다 연꽃이 줄지어 핀다' }] },
});
Object.assign(DEF.passives, { ssal: { name: '쌀 한 줌', icon: 'ssal', k: 'rice', v: .14, al: 'l', need: ['t6', 2], t: '쓰러진 적이 가끔 하얀 쌀밥을 남긴다. 먹으면 조금 낫고 잠깐 공격이 세진다. 단계마다 자주 나오고 더 든든해진다' } });
Object.assign(ICO, {
  yeon: g => { E(g, 64, 98, 50, 15, '#5d9a72', 6); for (const [a, c] of [[-1.05, '#f3e9f4'], [1.05, '#f3e9f4'], [-.55, '#fbf6fc'], [.55, '#fbf6fc'], [0, '#ffffff']]) { g.save(); g.translate(64, 96); g.rotate(a); P(g, 'M0 0 C-22 -22 -19 -56 0 -76 C19 -56 22 -22 0 0Z', c, 5); g.restore(); } E(g, 64, 88, 15, 9, '#ffd35c', 5); },
  ssal: g => { P(g, 'M22 66 L106 66 C104 100 88 112 64 112 C40 112 24 100 22 66Z', '#8fb0d8', 7); P(g, 'M20 66 C24 34 44 24 64 22 C84 24 104 34 108 66Z', '#ffffff', 7); for (const [x, y, r] of [[46, 46, .5], [62, 36, -.4], [80, 46, .3], [54, 58, -.3], [72, 57, .6]]) E(g, x, y, 5, 2.6, '#d8cfb8', 0, r); P(g, 'M34 82 Q64 94 94 82', null, 4, '#e8f0fb'); },
});
Object.assign(SK, {
  lot: [], ric: [], ricT: 0, ricC: 0,
  yeon(L, dt, s, ev) {
    s.cd -= dt / W.mod.cool; if (s.cd > 0) return; const h = W.hero, R = L.r * W.mod.area, q = SK.pailAt(h, R); if (!q) return; s.cd = L.cool; const dx = q.to.x - h.x, dz = q.to.z - h.z, d = hyp(dx, dz) || 1; SK.swing(q.to);
    if (ev) { const a = Math.atan2(dz, dx), m = L.n / 2; for (let j = 0; j < 2; j++) for (let i = 0; i < m; i++) { const r = 1.5 + i * R * .95; SK.lot.push({ x: h.x + Math.cos(a + j * Math.PI) * r, z: h.z + Math.sin(a + j * Math.PI) * r, t: -i * .13, L, R, st: 0, rot: rr() * 6, wv: 1 }); } sfx('wave'); return; }
    const cl = SK.F.some(e => !e.dead && e.hp > 0 && hyp(e.x - h.x, e.z - h.z) < R + e.d.r * .5); for (let i = 0; i < L.n; i++) { const k = i || !cl ? Math.min(d, 6) / d : Math.min(d, .8) / d; SK.lot.push({ x: h.x + dx * k, z: h.z + dz * k, t: -i * .25, L, R, st: 0, rot: rr() * 6 }); }
  },
  moveLot(dt) {
    for (const p of SK.lot) {
      p.t += dt; if (p.t < 0) continue;
      if (p.st === 0) { if (p.wv && !p.w) { p.w = 1; fx('splash6', p.x, 0, p.z, { s: .9 }); } if (p.t < .42) continue; p.st = 1; p.t = 0; p.k = .5; let n = 0; for (const e of SK.F) if (!e.dead && e.hp > 0 && hyp(e.x - p.x, e.z - p.z) < p.R + e.d.r) { n += SK.hit(e, p.L.dmg, e.x - p.x || .1, e.z - p.z || .1, DB.skills.yeon.kb, 'hit_s', 'yeon'); } fx('lotpop', p.x, 0, p.z, { s: p.R * .42 }); sfx('plop'); SK.heavy(n * .6); continue; }
      if (p.t > p.L.dur) { if (p.t > p.L.dur + .35) p.st = 9; continue; } const tk = (p.k -= dt) <= 0; if (tk) p.k = .5; const E = p.R * .86;
      for (const e of SK.F) { if (e.dead || e.hp <= 0) continue; const dx = e.x - p.x, dz = e.z - p.z, d = hyp(dx, dz) || .1; if (d > E + e.d.r) continue; if (tk) SK.hit(e, p.L.tk, dx || .1, dz || .1, 1, 'hit_s', 'yeon'); if (e.big || e.orb || e.cap || e.jump || e.hid) continue; const v = Math.min(E + e.d.r - d, 9 * dt); e.x += dx / d * v; e.z += dz / d * v; }
    }
    SK.lot = SK.lot.filter(p => p.st < 9);
  },
  // ── 쌀 한 줌: 쓰러진 자리에 김이 나는 쌀밥이 놓인다
  rice(e) { const n = SK.ps.ssal || 0; if (!n || W.t < SK.ricC || SK.ric.length > 1 || W.game !== GM || rr() > .05 + n * .02) return; SK.ricC = W.t + 15 - n * 3; SK.ric.push({ x: e.x, z: e.z, t: 0 }); fx('ttkpop', e.x, 0, e.z, { s: .6 }); },
  moveRice(dt) { const h = W.hero, n = SK.ps.ssal || 0; if (!n) { SK.ric = []; return; } for (const r of SK.ric) { r.t += dt; if (r.t < .3 || h.down > 0) continue; const dx = h.x - r.x, dz = h.z - r.z, d = hyp(dx, dz) || 1; if (d < 2.2 * (W.mod.mag || 1)) { const v = Math.min(d, 7 * dt); r.x += dx / d * v; r.z += dz / d * v; } if (d < .8) { r.got = 1; SK.ricT = W.t + 5 + n; if (h.hp < h.mhp) GM.heal(.25 + n * .25); sfx('munch'); fx('riceb', h.x, .6, h.z, { s: .7 }); if (GM.did) GM.did.rice = (GM.did.rice || 0) + 1; } } SK.ric = SK.ric.filter(r => !r.got && r.t < 16); },
  draw8(t) {
    const h = W.hero, cp = Math.cos(VIEW.pitch), sp = Math.sin(VIEW.pitch), up = (a, x, y, z, w, hh, o) => put('stand', a, x, y * cp, z - y * sp, w, hh, Object.assign({ lit: 1, m: 2, k: z + .05 }, o));
    for (const p of SK.lot) {
      if (p.t < 0) continue; if (p.st === 0) { const k = clamp(p.t / .2, 0, 1), w = 1 + Math.sin(p.t * 30) * .04; put('stand', 'v6yonB', p.x, 0, p.z, 1.15 * k * w, 1.15 * k / w, { lit: 1, a: .95 }); if (p.wv) put('under', 'ring', p.x, .04, p.z, 1 + p.t * 5, .8 + p.t * 4, { m: 1, c: [.62, .84, 1], a: .6 }); continue; }
      const o = 1 - Math.pow(1 - clamp(p.t / .22, 0, 1), 3), g = clamp((p.L.dur + .35 - p.t) / .35, 0, 1), S = p.R * 2 * (o + Math.sin(clamp(p.t / .3, 0, 1) * Math.PI) * .12) * (.8 + g * .2); put('under', 'v6top', p.x, .05, p.z, S, S * .8, { m: 1, rot: p.rot + p.t * .25, a: .86 * g, lit: 1 });
    }
    for (const r of SK.ric) { const k = clamp(r.t * 4, 0, 1), y = Math.sin(k * Math.PI) * .6 + .1 + Math.sin(t * 3 + r.x) * .05, a = r.t > 13 ? .5 + .5 * Math.sin(t * 14) : 1; sha(r.x, r.z, .9, .5); put('under', 'ring', r.x, .04, r.z, 1.9, 1.6, { m: 1, c: [1, .92, .7], a: .5 * a }); up('v6bap', r.x, y + .38, r.z, 1.05, 1.05, { a }); for (let i = 0; i < 2; i++) { const u = (t * .7 + i * .5) % 1; put('over', 'glow', r.x + Math.sin(t * 2 + i * 2) * .1, (1 + u * .7) * cp, r.z - (1 + u * .7) * sp, .5, .7, { m: 2, a: .3 * (1 - u), c: [1, 1, 1] }); } }
    if (SK.ricT > t) { const k = clamp((SK.ricT - t) * 2, 0, 1); for (let i = 0; i < 3; i++) { const a = t * 2.6 + i * TAU / 3, y = .75; up('disc', h.x + Math.cos(a) * .72, y, h.z + Math.sin(a) * .5, .2, .13, { c: [1, .98, .9], a: k, rot: a, k: h.z + Math.sin(a) * .5 }); } }
  },
});
SK.MV.push('moveLot', 'moveRice'); SK.LISTS.push('lot', 'ric');
{
  const d3 = SK.draw3, hit0 = SK.hit, clr0 = SK.clear; SK.draw3 = t => { d3(t); SK.draw8(t); };
  SK.hit = function (e, dmg, ...a) { const n = SK.ps && SK.ps.ssal || 0, was = e.dead, r = hit0.call(SK, e, SK.ricT > W.t && n ? dmg * (1 + DB.passives.ssal.v + n * .06) : dmg, ...a); if (n && !was && e.dead && !e.big) SK.rice(e); return r; };
  SK.clear = function (...a) { SK.ricT = 0; return clr0.apply(SK, a); };
}
DB = clone(DEF);
