// 넷째 편을 읽으며 여는 카드 둘: 공격 「두레박」, 보조 「은실」. skills5.js 다음에 불러온다
// 두레박: 줄 달린 바가지가 제멋대로 날아가 작은 적을 퍼 담고, 가장 몰린 곳에 와르르 쏟는다. 쏟은 자리의 적도, 담긴 적도 아프다
Object.assign(DEF.skills, {
  dure: { name: '두레박', evo: '하늘 우물', pair: 'eunsil', icon: 'dure', al: 'l', ty: 'thr', need: ['t4', 3], far: 7, kb: 5, lv: [
    { dmg: 25, bm: 1.7, cool: 3, n: 1, r: 1.7, cap: 2, t: '두레박이 적을 퍼 담아 가장 몰린 곳에 와르르 쏟는다' },
    { dmg: 31, bm: 1.7, cool: 2.8, n: 1, r: 2, cap: 3, t: '두레박이 커져 셋까지 퍼 담는다' },
    { dmg: 41, bm: 1.7, cool: 2.6, n: 1, r: 2.4, cap: 4, t: '쏟아지는 물이 더 넓고 세진다' },
    { dmg: 41, bm: 1.6, cool: 2.4, n: 2, r: 2.4, cap: 4, t: '두레박이 하나 더 내려온다' },
    { dmg: 48, bm: 1.6, cool: 2.2, n: 2, r: 2.8, cap: 5, t: '두 두레박이 훨씬 많이 퍼 담는다' },
    { dmg: 78, bm: 1.4, cool: 2, n: 3, r: 3.3, cap: 6, t: '하늘 우물이 열린다. 두레박 셋이 번갈아 퍼 담고 쏟는다' }] },
});
Object.assign(DEF.passives, { eunsil: { name: '은실', icon: 'eunsil', k: 'link', v: .16, al: 'd', need: ['t4', 2], t: '가까운 적 셋을 실로 잇는다. 하나가 맞으면 나머지도 조금 아프다. 단계마다 하나 더 잇고 더 아파진다' } });
Object.assign(ICO, {
  dure: g => { L(g, [[62, 4], [62, 34]], INK, 11); L(g, [[62, 4], [62, 34]], '#e8d2a0', 5); P(g, 'M26 62 Q62 8 100 62', null, 9); P(g, 'M26 62 Q62 8 100 62', null, 4, '#c98a4a'); P(g, 'M16 58 L110 58 L98 112 Q62 124 28 112Z', '#d79a55', 6); P(g, 'M20 78 L106 78 M24 98 L102 98', null, 5, '#8a5a3a'); E(g, 63, 58, 47, 13, '#7cc4ee', 6); E(g, 50, 56, 13, 4, '#fff'); },
  eunsil: g => { P(g, 'M26 20 L84 20 L76 36 L34 36Z M26 108 L84 108 L76 92 L34 92Z', '#c98a4a', 6); P(g, 'M34 36 L76 36 Q88 64 76 92 L34 92 Q22 64 34 36Z', '#dfe8fa', 6); P(g, 'M30 48 L80 44 M28 60 L82 56 M28 72 L82 68 M31 84 L79 80', null, 5, '#9fb2dc'); P(g, 'M78 76 C112 70 118 96 98 102 C84 106 88 118 114 116', null, 9); P(g, 'M78 76 C112 70 118 96 98 102 C84 106 88 118 114 116', null, 4, '#eef4ff'); },
});
Object.assign(SK, {
  pails: [], thn: [], puds: [],
  // 어디서 푸고 어디에 쏟을까: 가까이 있는 적 가운데 몇을 골라 둘레가 붐비는 정도를 센다
  pailAt(h, R) { const T = SK.near(h.x, h.z, 7.5, 16); if (!T.length) return null; const w = e => { let n = 0; for (const o of SK.F) if (!o.dead && o.hp > 0 && hyp(o.x - e.x, o.z - e.z) < R + o.d.r) n += o.big ? 5 : 1; return n; }, Q = T.map(e => [w(e), e]).sort((a, b) => b[0] - a[0]), to = Q[0][1], from = T.find(e => !e.big && hyp(e.x - to.x, e.z - to.z) > R + .6) || T.find(e => !e.big) || to; return { to, from }; },
  dure(L, dt, s, ev) {
    s.cd -= dt / W.mod.cool; if (s.cd > 0) return; const h = W.hero, R = L.r * W.mod.area, q = SK.pailAt(h, R); if (!q) return; s.cd = L.cool; SK.swing(q.to);
    const n = L.n; for (let i = 0; i < n; i++) SK.pails.push({ t: -i * (ev ? .66 : .5), L, R, ev, x0: h.x, z0: h.z, x: h.x, z: h.z, y: 1.2, c: [], st: 0, i, dir: h.an.ft });
  },
  // 담긴 적은 바가지를 따라 둥실 떠 간다. 판이 치워질 때는 모두 제자리에 내려놓는다
  pailOut(p) { for (const e of p.c) if (!e.dead) { e.y = 0; e.hold = 0; } p.c = []; },
  moveDure(dt) {
    const h = W.hero; for (const p of SK.pails) {
      p.t += dt; if (p.t < 0) { p.x0 = p.x = h.x; p.z0 = p.z = h.z; continue; }
      if (p.st === 0) { if (!p.a) { const q = SK.pailAt(h, p.R); if (!q) { p.st = 9; continue; } p.a = { x: q.from.x, z: q.from.z }; p.b = q.to; p.to = { x: q.to.x, z: q.to.z }; } const k = Math.min(1, p.t / .3); p.x = lerp(p.x0, p.a.x, k); p.z = lerp(p.z0, p.a.z, k); p.y = 1.2 + Math.sin(k * Math.PI) * 1.4 - k * 1; if (k >= 1) { p.st = 1; p.t = 0; const r = p.R * .8; for (const e of SK.F) if (p.c.length < p.L.cap && !e.big && !e.dead && e.hp > 0 && !e.orb && !e.cap && !e.jump && !(e.y > .2) && hyp(e.x - p.a.x, e.z - p.a.z) < r + e.d.r) { cancel(e); p.c.push(e); } } }
      else if (p.st === 1) { if (p.b && !p.b.dead) { p.to.x = p.b.x; p.to.z = p.b.z; } const k = Math.min(1, p.t / .46), g = k * k * (3 - 2 * k); p.x = lerp(p.a.x, p.to.x, g); p.z = lerp(p.a.z, p.to.z, g); p.y = .2 + Math.sin(Math.min(1, k * 1.15) * Math.PI * .5) * 2.7; p.c.forEach((e, i) => { if (e.dead) return; const a = i * 2.1 + W.t * 5; e.x = p.x + Math.cos(a) * .4; e.z = p.z + Math.sin(a) * .22; e.y = p.y + .35 + i * .14; e.hold = .3; }); if (k >= 1) { p.st = 2; p.t = 0; } }
      else if (p.st === 2 && p.t >= .13) { p.st = 3; p.t = 0; SK.pailOut2(p); }
      else if (p.st === 3 && p.t > .5) p.st = 9;
    }
    SK.pails = SK.pails.filter(p => p.st < 9); for (const q of SK.puds) q.t += dt; SK.puds = SK.puds.filter(q => q.t < 1.1);
  },
  pailOut2(p) { const C = p.c, x = p.x, z = p.z; C.forEach((e, i) => { if (e.dead) return; const a = i / C.length * TAU; e.x = x + Math.cos(a) * p.R * .4; e.z = z + Math.sin(a) * p.R * .4; }); SK.pailOut(p); let n = 0; for (const e of SK.F) if (!e.dead && e.hp > 0 && hyp(e.x - x, e.z - z) < p.R + e.d.r) n += SK.hit(e, p.L.dmg, e.x - x || .1, e.z - z || .1, DB.skills.dure.kb, 'hit', 'dure'); SK.puds.push({ x, z, R: p.R, t: 0, f: p.i % 2 ? -1 : 1 }); if (SK.puds.length > 5) SK.puds.shift(); sfx('pour_s'); SK.heavy(n); },
  // ── 은실: 가까운 적 몇을 잇는다. 이어진 적 하나가 맞으면 나머지도 조금 아프다. 은실로 아픈 것은 다시 번지지 않는다
  moveThn(dt) {
    const n = SK.ps.eunsil || 0; if (!n) { if (SK.thn.length) SK.thn = []; return; } const h = W.hero; SK.thn = SK.thn.filter(e => !e.dead && e.hp > 0 && !e.hid && !e.off && !e.gone && hyp(e.x - h.x, e.z - h.z) < 8.5); if ((SK.thW = (SK.thW || 0) - dt) > 0) return; SK.thW = .25; const m = 2 + n; if (SK.thn.length >= m || W.opt.hold || TL.on && (TL.lull && GM.st === 'run' || TL.mute())) return;
    for (const e of SK.near(h.x, h.z, 6, m * 2, SK.thn)) { if (SK.thn.length >= m) break; if (!e.orb && !e.cap) SK.thn.push(e); } SK.thn.sort((a, b) => a.x - b.x);
  },
  thSpread(e, dmg, src) { const n = SK.ps.eunsil, v = DB.passives.eunsil.v * n; if (SK.thn.length < 2 || W.t < (e.thT || 0)) return; e.thT = W.t + .16; SK.thOn = 1; SK.thF = W.t; for (const o of SK.thn) if (o !== e && !o.dead && o.hp > 0) hitEn(o, dmg * v * (o.big ? .3 : 1), 0, 0, 0, 'hit_s', src); SK.thOn = 0; },
  draw6(t) {
    for (const q of SK.puds) { const g = 1 - (1 - Math.min(1, q.t / .22)) ** 3, w = q.R * 2.05 * (.35 + .65 * g); put('under', 'pud4', q.x, .03, q.z, w * q.f, w, { m: 1, lit: 1, a: .62 * clamp((1.1 - q.t) * 2.2, 0, 1) }); }
    for (const p of SK.pails) {
      if (p.t < 0 || p.st > 3) continue; const h = W.hero, q = [p.x, p.y * Math.cos(VIEW.pitch), p.z - p.y * Math.sin(VIEW.pitch)], s = (1.15 + p.R * .28) * (p.st === 3 ? 1 - p.t / .5 : 1), tip = p.st === 2 ? p.t / .13 : p.st === 3 ? 1 : 0; sha(p.x, p.z, s * .8, .5);
      if (p.st < 3) SK.bar('stand', 'thr', h.x, h.d.size * .45, h.z, p.x, p.y + s * .7, p.z, .2, { c: [1, .92, .74], a: .9, k: 1.04 });
      put('stand', p.st ? 'dureW' : 'dure', q[0], q[1], q[2], s, s, { lit: 1, k: p.z + .05, m: 2, rot: Math.sin(t * 9 + p.i) * .1 + tip * 2.4 * (p.dir || 1) }); if (p.st === 3) { const k = p.t / .5, u = clamp(1 - k * 1.5, 0, 1), y = p.y * .62; if (u > 0) put('stand', 'wstr4', p.x + (p.dir || 1) * s * .3, 0, p.z, p.R * .62, p.y * 1.05 + .2, { lit: 1, a: u * .92, k: p.z + .04 }); for (let i = 0; i < 4; i++) { const a = .5 + i * 1.57, r = p.R * (.3 + k * .6), g = Math.sin(k * Math.PI) * .7; put('stand', 'drop4', p.x + Math.cos(a) * r, g * Math.cos(VIEW.pitch), p.z + Math.sin(a) * r * .8 - g * Math.sin(VIEW.pitch), .3, .36, { m: 2, a: 1 - k, rot: Math.cos(a) * .7, lit: 1, k: p.z + .1 }); } }
    }
    const T = SK.thn; if (T.length > 1) { const hot = clamp(1 - (W.t - (SK.thF || -9)) * 5, 0, 1); for (let i = 1; i < T.length; i++) { const a = T[i - 1], b = T[i]; SK.bar('stand', 'thr', a.x, a.s * .4 + (a.y || 0), a.z, b.x, b.s * .4 + (b.y || 0), b.z, .26 + hot * .22, { c: [1, 1, 1], a: .85, k: 1.02 }); } for (const e of T) put('under', 'ring', e.x, .04, e.z, e.d.r * 2.6, e.d.r * 2.6, { m: 1, c: [.72, .8, .96], a: .3 + hot * .3 }); }
  },
});
SK.MV.push('moveDure', 'moveThn'); SK.LISTS.push('pails', 'thn', 'puds');
{
  const d3 = SK.draw3, hit0 = SK.hit, clr0 = SK.clear; SK.draw3 = t => { d3(t); SK.draw6(t); };
  SK.hit = function (e, dmg, ...a) { const r = hit0.call(SK, e, dmg, ...a); if (SK.ps && SK.ps.eunsil && !SK.thOn && SK.thn.includes(e)) SK.thSpread(e, dmg, a[4]); return r; };
  SK.clear = function (...a) { for (const p of SK.pails) SK.pailOut(p); return clr0.apply(SK, a); };
}
DB = clone(DEF);
