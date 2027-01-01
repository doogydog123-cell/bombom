// 둘째 편을 읽으며 여는 카드 둘: 공격 「개암」, 보조 「도깨비감투」. 값은 gdata2.js 에 있다. skills3.js 다음에 불러온다
// need: ['t2', 3] 은 둘째 편의 3장을 한 번 끝내면 그때부터 카드에 섞인다는 뜻
const cardDat = id => DB.skills[id] || DB.passives[id] || {}, canUse = id => { const q = cardDat(id).need; return !q || q[0] === 'got' && !(GM.o && GM.o.knew) || !!(GM.o && (GM.o.open || []).includes(id)); }, needy = () => [...Object.keys(DB.skills), ...Object.keys(DB.passives)].filter(id => cardDat(id).need), openOf = s => needy().filter(id => { const q = cardDat(id).need; return q[0] === 'got' ? gotOf(s)[q[1]] : ((s.seals || {})[q[0]] || {})[q[1]]; });
Object.assign(SK, {
  nuts: [], shy: [], hops: [], claps: [],
  // ── 개암: 적이 몰린 곳에 굴려 두면 딱! 하고 터진다. 놀란 적은 멈췄다가 달아난다
  gaeam(L, dt, s, ev) {
    if ((s.cd -= dt / W.mod.cool) > 0) return; const h = W.hero, past = [], far = DB.skills.gaeam.far; for (let i = 0; i < L.n; i++) { const t = SK.crowded(far, past); if (!t) { if (!i) { s.cd = .1; return; } break; } if (!i) SK.swing(t); past.push({ x: t.x, z: t.z }); const big = ev && !i; SK.nuts.push({ x0: h.x, z0: h.z, x: t.x + (rr() - .5) * .5, z: t.z + (rr() - .5) * .4, t: -i * (ev ? .14 : .1), T: .32, W: big ? .36 : .28, big, L, r: (big ? L.br : L.r) * 1.15 * W.mod.area, ph: rr() * 6 }); } s.cd = L.cool; sfx('throw');
  },
  moveNuts(dt) {
    const S = DB.skills.gaeam, K = SK.kc.put > 2 ? DB.rule.kind.bang : 0;
    for (const n of SK.nuts) { n.t += dt; if (n.t < n.T + n.W) continue; n.gone = 1; const L = n.L; fx('nutcrack', n.x, 0, n.z, { s: n.r / 5.4, dim: 1 }); SK.claps.push({ x: n.x, z: n.z, t: 0, s: n.big ? 3.4 : 2.1, r: (rr() - .5) * .35 }); if (SK.claps.length > 7) SK.claps.shift(); sfx(n.big ? 'nut' : 'nut_s'); if (n.big) fxShake = Math.max(fxShake, .16); let c = 0;
      for (const e of SK.F) { if (e.dead || e.hp <= 0 || hyp(e.x - n.x, e.z - n.z) > n.r + e.d.r) continue; c += SK.hit(e, L.dmg * (n.big ? L.bd : 1) * (1 + K * .5), e.x - n.x, e.z - n.z, S.kb, 'hit', 'gaeam'); if (e.big || e.orb || e.dead) continue; e.hold = Math.max(e.hold || 0, L.hold * (L.lm || 1)); if (SK.hops.length < 40 && !SK.hops.some(q => q.e === e)) SK.hops.push({ e, t: 0, h: .7 + rr() * .6 }); if (L.fear && !e.tgt) { const x = e.x - n.x, z = e.z - n.z, d = hyp(x, z) || 1; e.tgt = { x: e.x + x / d * 12, z: e.z + z / d * 12, shy: 1 }; SK.shy.push({ e, t: L.hold + L.fear, d: L.dmg * .2 }); } } SK.heavy(c); }
    if (SK.nuts.length) SK.nuts = SK.nuts.filter(n => !n.gone); for (const c of SK.claps) c.t += dt; if (SK.claps.length) SK.claps = SK.claps.filter(c => c.t < .62);
    // 깜짝 놀라 펄쩍 뛰고, 달아나다 서로 부딪히면 함께 넘어진다
    for (const q of SK.hops) { q.t += dt / .34; q.e.y = q.t < 1 && !q.e.dead ? Math.sin(q.t * Math.PI) * q.h : 0; } if (SK.hops.length) SK.hops = SK.hops.filter(q => q.t < 1 && !q.e.dead && !q.e.gone);
    for (const q of SK.shy) { const e = q.e; if (q.hit || e.dead || e.gone || e.hold > 0) continue; for (const o of SK.F) if (o !== e && !o.big && !o.orb && !o.dead && hyp(o.x - e.x, o.z - e.z) < (o.d.r + e.d.r) * 1.05) { q.hit = 1; for (const [a, b] of [[e, o], [o, e]]) { SK.hit(a, q.d || 8, a.x - b.x, a.z - b.z, 5, 'hit_s', 'gaeam'); if (!a.dead) a.hold = Math.max(a.hold || 0, .55); } fx('pop_s', (e.x + o.x) / 2, .5, (e.z + o.z) / 2, { s: .9, dim: 1 }); break; } } if (SK.shy.length) { for (const q of SK.shy) if ((q.t -= dt) <= 0 && q.e.tgt && q.e.tgt.shy) q.e.tgt = null; SK.shy = SK.shy.filter(q => q.t > 0 && !q.e.gone); }
  },
  // ── 도깨비감투: 대쉬하고 나면 잠깐 안 보인다. 적은 내가 사라진 자리로 몰려간다
  // 자리와 남은 시간은 SK 에 둔다. 도중에 모습이 바뀌어 주인공이 새로 만들어져도 적이 옛 자리에 붙들리지 않는다
  hatStep(dt) {
    const n = SK.ps.gamtu || 0, h = W.hero; if (!n && !SK.hat) return; if (n && h.roll) { if (!SK.hat) { SK.hat = { x: h.x, z: h.z, hid: 1 }; sfx('gamtu'); fx('pop', h.x, .2, h.z, { s: 1.1 }); } SK.hatT = .2 + DB.passives.gamtu.v * n; } else SK.hatT = Math.max(0, (SK.hatT || 0) - dt);
    const H = SK.hat; if (!H) return; const on = (n > 0 || SK.hatN) && SK.hatT > 0 && h.down <= 0; h.hide = on ? SK.hatT : 0; if (on && !h.roll) h.inv = Math.max(h.inv, .06); for (const e of W.en) if (!on) { if (e.tgt && e.tgt.hid) e.tgt = null; } else if (!e.tgt && !e.big && !e.orb && !e.dead) e.tgt = H; if (!on) { SK.hat = null; SK.hatN = 0; fx('pop_s', h.x, .8, h.z, { s: 1 }); }
  },
  draw4(t) {
    const D = fxDim, h = W.hero; for (const n of SK.nuts) { if (n.t < 0) continue; const k = clamp(n.t / n.T, 0, 1), w = clamp((n.t - n.T) / n.W, 0, 1), x = lerp(n.x0, n.x, k), z = lerp(n.z0, n.z, k), y = Math.sin(k * Math.PI) * 1.9 + (k >= 1 ? Math.abs(Math.sin(w * 9)) * .22 * (1 - w) : 0), S = (n.big ? 2.3 : 1.3) * (1 + w * w * .22); sha(x, z, S * .8, .6); put('stand', 'P_star', x, y * .6 + S * .42, z - y * .8 - .02, S * (1.75 + .16 * Math.sin(t * 22)), S * (1.75 + .16 * Math.sin(t * 22)), { m: 2, rot: t * 3 + n.ph, c: [1, .8, .34], a: .92, k: z - .03 }); if (k >= 1) { put('under', 'ring', n.x, .04, n.z, n.r * 2 * (.3 + .7 * w), n.r * 2 * (.3 + .7 * w), { m: 1, add: 1, c: [1, .8, .42], a: (.2 + .4 * w) * D }); put('under', 'glow', n.x, .03, n.z, n.r * 1.7, n.r * 1.7, { m: 1, add: 1, c: [1, .76, .36], a: .3 * w * D }); } put('stand', 'gaeam', x, y, z, S, S, { lit: 1, rot: k < 1 ? k * 9 : Math.sin(t * 44 + n.ph) * .16 * w, k: z, fl: w > .7 ? .3 : 0 }); }
    // 딱! 소리가 종이 글자로 튀어나온다
    for (const c of SK.claps) { const k = c.t / .62, s = c.s * (k < .16 ? .5 + k / .16 * .72 : 1.22 - Math.min(.22, (k - .16) * 1.4)), a = clamp((1 - k) * 4, 0, 1); put('top', 'w_딱', c.x, 1.1 + k * .5, c.z - .7 - k * .6, s, s, { m: 2, rot: c.r + Math.sin(k * 26) * .06 * (1 - k), a: a * Math.min(1, D + .35) }); }
    if (SK.hat) { put('under', 'swirl', h.x, .04, h.z, 2.8, 2.8, { m: 1, rot: -t * 5, add: 1, c: [.5, .9, .8], a: .5 * D }); put('stand', 'gamtuP', SK.hat.x, .1 + Math.abs(Math.sin(t * 6)) * .12, SK.hat.z, 1.1, 1.1, { lit: 1, a: .9, k: SK.hat.z }); }
  },
});
SK.MV.push('moveNuts', 'hatStep'); SK.LISTS.push('nuts', 'shy', 'hops', 'claps');
{ const d3 = SK.draw3; SK.draw3 = t => { d3(t); SK.draw4(t); }; }
