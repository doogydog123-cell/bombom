// 기본 공격 4종과 완성형, 보조, 성향이 덧입는 효과. 게임과 스튜디오가 함께 쓴다
// SK.have {공격: 단계 1~6}, SK.ps {보조: 단계 1~3}, SK.tree {찍은 칸}, SK.buff {버프: 남은 시간}
const SK = {
  have: {}, ps: {}, tree: {}, buff: {}, base: { pow: 1, help: 0, spice: 0 }, s: {}, F: [],
  bells: [], torn: [], birds: [], marks: [], booms: [], beats: [], dealt: {}, kills: 0, guardT: 0, shield: 0, heal: null,

  gapR: 0, PAPER: [[1, .5, .56], [.52, .76, 1], [1, .84, .38], [.5, .92, .7], [.84, .66, 1]],
  clear() { for (const k of SK.LISTS) SK[k] = []; },
  reset() { SK.clear(); SK.have = {}; SK.ps = {}; SK.tree = {}; SK.buff = {}; SK.dealt = {}; SK.base = { pow: 1, help: 0, spice: 0 }; SK.kills = SK.guardT = SK.shield = SK.hvN = 0; for (const id in DB.skills) SK.s[id] = { cd: .5, ph: 0, fly: 1.4, big: 0 }; SK.low = SK.dashT = 0; },
  L(id) { const n = SK.have[id]; return n ? DB.skills[id].lv[n - 1] : null; },
  P(id) { const n = SK.ps[id] || 0; return n * DB.passives[id].v; },
  T(id) { return SK.tree[id] ? DB.tree[id].v : 0; },
  // 영구 강화(소원 돌탑)와 환생의 별
  meta: { perm: {}, star: 0 }, PM(id) { return (SK.meta.perm[id] || 0) * DB.perm[id].v; }, star(k) { return (SK.meta.star || 0) * DB.rule.star[k]; }, luck() { return SK.P('clover') + (SK.meta.perm.luck || 0) * .05; },
  add(id) { const nw = DB.skills[id] && !SK.have[id]; if (DB.skills[id]) { SK.have[id] = Math.min(6, (SK.have[id] || 0) + 1); if (SK.s[id]) SK.s[id].cd = Math.min(SK.s[id].cd, .15); } else SK.ps[id] = Math.min(3, (SK.ps[id] || 0) + 1); SK.mods(); if (nw && W.game === GM && GM.T > 1) { const s = SK.bonusOf(id); if (s) W.msg = { text: s, t: 2.6, good: 1 }; } },
  // 보조 + 스킬트리 + 버프 + 도움을 모아 세기를 정한다
  mods() {
    SK.count();
    const m = W.mod, B = SK.buff, b = SK.base; m.pow = b.pow; m.dmg = (1 + b.help) * (1 + SK.T('e1')) * (1 + b.spice * .06) * (SK.low ? 1 + SK.T('e7') : 1) * (1 + SK.PM('atk')) * (1 + SK.star('pow')) * (1 + SK.piggy()); m.crit = .08 + SK.PM('crit') + SK.P('norigae') + SK.T('e2') + SK.T('n8'); m.critX = 1.8 + SK.T('e5');
    m.spd = (1 + SK.T('c1')) * (1 + SK.T('n1')) * (1 + SK.P('shoe')) * (1 + SK.PM('spd')) * (B.wind > 0 ? 1 + DB.buffs.wind.v : 1); m.cool = (B.wind > 0 ? .75 : 1) * (1 - SK.P('glass')) * (1 - SK.PM('cool')) * (1 - SK.T('n2')) * (1 - SK.T('n7')) * (SK.dashT > 0 ? 1 - SK.T('n9') : 1); m.area = (B.giant > 0 ? 1 + DB.buffs.giant.v : 1) * (1 + SK.P('lens')) * (1 + SK.PM('area')) * (1 + SK.T('g2'));
    m.ult = Math.max(1, SK.T('g10'), SK.T('e10'), SK.T('n10')); m.ultR = m.ult > 1 ? 1.25 : 1; m.roll = (SK.tree.c5 ? DB.tree.c5.v : 1) * (1 - SK.PM('dash')) * (SK.tree.e4 ? .75 : 1); m.rollN = SK.tree.n4 ? 1 : 0; m.invx = SK.T('g7'); m.gauge = (1 + SK.T('c6')) * (1 + SK.PM('ult')) * (1 + Math.max(SK.T('g9'), SK.T('e9')));
    let top = 8; for (const id in SK.have) top = Math.max(top, DB.skills[id].lv[SK.have[id] - 1].dmg); m.orb = top / 10 * m.pow * m.dmg;
  },
  hit(e, dmg, dx, dz, kb, fid, src) { if (e.big) { if (SK.have[src]) dmg *= SK.L(src).bm; else if (MO.sig[src]) dmg *= sigL(src).bm; else if (src === 'dash' && MO.form) dmg *= DB.morph[MO.form].big; dmg *= 1 + SK.T('e8'); } const ty = DB.skills[src] && DB.skills[src].ty; if (ty === 'aro') { if (SK.ps.dalmuri) kb *= 1 + SK.ps.dalmuri * .3; if (SK.kc.aro > 2 && !e.big) e.chill = W.t + DB.rule.kind.chillT; } if (e.big && GM.bossT > 40) dmg *= 1 + Math.min(1.6, (GM.bossT - 40) / 35); return hitEn(e, dmg * W.mod.pow, dx, dz, kb, fid, src); },
  near(x, z, far, n, skip) { const out = []; for (const e of SK.F) { if (e.dead || e.hp <= 0 || (skip && skip.includes(e))) continue; const d = hyp(e.x - x, e.z - z) - e.d.r - (e.orb ? (e.pri === undefined ? 3 : e.pri) : e.cap ? 2.4 : e === GM.mid ? 1.8 : 0); if (d > far) continue; let i = out.length; while (i > 0 && out[i - 1][0] > d) i--; if (i < n) { out.splice(i, 0, [d, e]); if (out.length > n) out.pop(); } } return out.map(q => q[1]); },
  swing(t) { heroSwing(W.hero, t); },

  step(dt) {
    const h = W.hero; SK.F.length = 0; for (const e of foes()) SK.F.push(e);
    if (h.down <= 0 && !W.opt.hold && !(TL.on && (TL.lull && GM.st === 'run' || TL.mute()))) { for (const id in SK.have) SK.use(id, dt); SK.shadow(h); }
    SK.moveBells(dt); SK.moveTorn(dt); SK.moveBirds(dt); SK.moveBeats(dt); SK.moveMarks(dt); for (const k of SK.MV) SK[k](dt); const low = h.hp <= h.mhp / 2 ? 1 : 0; if (low !== SK.low || (SK.dashT > 0 && (SK.dashT -= dt) <= 0)) { SK.low = low; SK.mods(); }
    if (SK.kc.aro > 2) { const q = DB.rule.kind.chill * dt; for (const e of SK.F) if (e.chill > W.t && !e.big) { e.x -= (e.vx || 0) * q; e.z -= (e.vz || 0) * q; } } for (const e of SK.F) if (e.up) { e.y = Math.max(0, e.y - dt * 4); if (!e.y) e.up = 0; }
    if (SK.tree.g5) { if (SK.shield < 1 && (SK.guardT += dt) > DB.tree.g5.v) { SK.shield = 1; SK.guardT = 0; } }
  },

  // ── 방울: 던지고, 튕기고, 갈라진다
  bell(L, dt, s, ev) {
    if ((s.cd -= dt / W.mod.cool) > 0) return; const h = W.hero, T = SK.near(h.x, h.z, DB.skills.bell.far + (ev ? .6 : 0), L.n); if (!T.length) { s.cd = .1; return; } s.cd = L.cool; SK.swing(T[0]); if (ev) fx('bell_rain', h.x, 0, h.z, { s: .8, dim: 1 });
    for (let i = 0; i < L.n; i++) { const t = T[i % T.length]; SK.bells.push({ x: h.x + (t.x < h.x ? -.4 : .4), y: h.d.size * .5, z: h.z + .05, a: Math.atan2(t.z - h.z, t.x - h.x) + (i - (L.n - 1) / 2) * (ev ? 1 : .55), t, l: 1.7, tr: [], dmg: L.dmg, hop: L.hop, split: L.split, ev, k: 0, past: [], s: W.mod.area }); }
    sfx('throw');
  },
  moveBells(dt) {
    const A = SK.bells, kb = DB.skills.bell.kb, n = A.length;
    for (let i = 0; i < n; i++) {
      const b = A[i]; b.l -= dt; if (b.t && (b.t.dead || b.t.hp <= 0)) b.t = SK.near(b.x, b.z, 4.5, 1, b.past)[0] || null; if (b.t) { b.a += clamp(angd(b.a, Math.atan2(b.t.z - b.z, b.t.x - b.x)), -dt * 14, dt * 14); b.y += ((b.t.big ? 1.2 : .6) - b.y) * dt * 5; }
      const v = (b.ev ? 14 : 11) * dt; b.x += Math.cos(b.a) * v; b.z += Math.sin(b.a) * v; b.tr.push(b.x, b.y, b.z); if (b.tr.length > 24) b.tr.splice(0, 3);
      for (const e of SK.F) { if (e.dead || e.hp <= 0 || e === b.past[b.past.length - 1] || hyp(e.x - b.x, e.z - b.z) > e.d.r + .16 * b.s) continue;
        SK.hit(e, b.dmg, Math.cos(b.a), Math.sin(b.a), kb, 'bell', 'bell'); sfx('bell', b.k); b.k++; b.past.push(e); if (b.past.length > 3) b.past.shift();
        if (b.split) { b.split = 0; for (const q of [-1.1, 1.1]) if (A.length < 90) A.push({ x: b.x, y: b.y, z: b.z, a: b.a + q, t: null, l: 1.1, tr: [], dmg: b.dmg * .6, hop: Math.min(2, b.hop), split: 0, ev: b.ev, k: b.k, past: [e], s: b.s * .8, kid: 1 }); }
        if (b.hop-- > 0) { b.t = SK.near(b.x, b.z, 5, 1, b.past)[0] || (e.big && !e.dead && (b.same = (b.same || 0) + 1) < 3 ? e : null); if (b.t === e) { b.dmg *= .55; b.a += Math.PI + (rr() - .5) * 1.6; b.past.length = 0; b.x += Math.cos(b.a) * e.d.r * .9; b.z += Math.sin(b.a) * e.d.r * .9; } else if (b.t) b.a = Math.atan2(b.t.z - b.z, b.t.x - b.x); b.l = b.t ? 1 : 0; b.dmg *= .93; } else b.l = 0; break; }
      if (!b.t && b.kid && b.k && b.l > .2) b.t = SK.near(b.x, b.z, 5, 1, b.past)[0] || null;
    } if (SK.bells === A) SK.bells = A.filter(b => b.l > 0);
  },

  // ── 부채: 휩쓸고, 회오리를 일으킨다
  fan(L, dt, s, ev) {
    if ((s.cd -= dt / W.mod.cool) > 0) return; const h = W.hero, R = L.r * W.mod.area, t = SK.near(h.x, h.z, R + .3, 1)[0]; if (!t) { s.cd = .08; return; } s.cd = L.cool; SK.swing(t); const a = Math.atan2(t.z - h.z, t.x - h.x), kb = DB.skills.fan.kb; let n = 0; sfx('fan');
    for (let i = 0; i <= (L.both ? 1 : 0); i++) { const b = a + i * Math.PI; fx('fan', h.x, 0, h.z, { dir: b, s: R / 3.1, dim: 1 }); for (const e of SK.F) { const dx = e.x - h.x, dz = e.z - h.z; if (!e.dead && hyp(dx, dz) < R + e.d.r && Math.abs(angd(b, Math.atan2(dz, dx))) < L.arc * D2R / 2) n += SK.hit(e, L.dmg, dx, dz, kb, 'hit', 'fan'); } } SK.heavy(n);
    const blow = (dir, turn) => { SK.torn.push({ x: h.x + Math.cos(dir) * .8, z: h.z + Math.sin(dir) * .8, a: dir, turn, v: ev ? 5.2 : 5.8, r: L.gr * W.mod.area, l: L.gl, m: L.gl, tk: 0, dmg: L.gd, pull: L.pull, ev, ph: rr() * 6 }); fx('gust', h.x, 0, h.z, { s: ev ? 1.5 : .8, dim: 1 }); sfx('gust'); };
    if (L.gust === 1) blow(a, 0); else if (L.gust === 2 && --s.big <= 0) { s.big = 3; const q = rr() * TAU; blow(q, 1.25); blow(q + Math.PI, 1.25); }
  },
  moveTorn(dt) {
    for (const w of SK.torn) { w.l -= dt; w.a += w.turn * dt; w.x += Math.cos(w.a) * w.v * dt; w.z += Math.sin(w.a) * w.v * dt; w.tk -= dt; const go = w.tk <= 0; if (go) w.tk = .17; const R = w.r * 2.3;
      for (const e of SK.F) { if (e.dead || e.hp <= 0) continue; const dx = w.x - e.x, dz = w.z - e.z, d = hyp(dx, dz) || 1; if (d < R && !e.big && !e.orb) { const p = w.pull * (1 - d / R * .6) / Math.max(1, e.d.wt || 1) * dt; e.x += (dx / d - dz / d * .7) * p; e.z += (dz / d + dx / d * .7) * p; if (d < w.r) { e.hold = Math.max(e.hold || 0, .16); e.up = 1; e.y = Math.min(w.ev ? 1.5 : .8, e.y + dt * 9); } } if (go && d < w.r + e.d.r) SK.hit(e, w.dmg, -dz + dx * .3, dx + dz * .3, .5, 'hit_s', 'fan'); } }
    SK.torn = SK.torn.filter(w => w.l > 0);
  },

  // ── 종이학: 둘레를 돌고, 한꺼번에 날아갔다 돌아온다
  crane(L, dt, s, ev) {
    const h = W.hero, B = SK.birds; while (B.length < L.n) B.push({ st: 0, x: h.x, z: h.z, a: 0, hit: new Set(), tr: 0 }); if (B.length > L.n) B.length = L.n; s.ph += L.spin * dt / W.mod.cool; const A = W.mod.area; SK.gapR = SK.have.mogi && SK.fire ? clamp(SK.fire.r + .75 - L.r * A, 0, 1.4) : 0;
    B.forEach((b, i) => { const lane = ev ? [.72, 1, 1.24][i % 3] : 1; b.oa = (ev && i % 3 === 1 ? -1 : 1) * s.ph + i / L.n * TAU; b.or = (L.r * A + SK.gapR) * lane + Math.sin(W.t * 2 + i * 2.4) * .12; b.ox = h.x + Math.cos(b.oa) * b.or; b.oz = h.z + Math.sin(b.oa) * b.or; });
    const Rm = (L.r * A + SK.gapR) * (ev ? 1.24 : 1) + .8; for (const e of SK.F) { if (e.dead || e.hp <= 0 || W.t < (e.cT || 0)) continue; const dx = e.x - h.x, dz = e.z - h.z; if (hyp(dx, dz) > Rm + e.d.r) continue; for (const b of B) if (!b.st && hyp(b.x - e.x, b.z - e.z) < .42 + e.d.r) { e.cT = W.t + .42; SK.hit(e, L.dmg, dx, dz, DB.skills.crane.kb, 'crane', 'crane'); sfx('crane'); break; } }
    if (L.fly && (s.fly -= dt / W.mod.cool) <= 0) { const T = SK.near(h.x, h.z, L.out * A, L.n); if (!T.length) { s.fly = .2; return; } s.fly = L.fly; SK.swing(T[0]); sfx('flock'); B.forEach((b, i) => { if (b.st) return; b.st = 1; b.t = 0; b.hit.clear(); if (ev) { const a = i / L.n * TAU + s.ph; b.go = null; b.tx = h.x + Math.cos(a) * L.out * A; b.tz = h.z + Math.sin(a) * L.out * A; } else { b.go = T[i % T.length]; b.tx = b.go.x; b.tz = b.go.z; } }); }
  },
  moveBirds(dt) {
    const L = SK.L('crane'); if (!L) return; for (const b of SK.birds) { if (!b.st) { b.x = b.ox; b.z = b.oz; b.a = b.oa + (L.spin > 0 ? 1.57 : -1.57); continue; } b.t += dt; let tx = b.ox, tz = b.oz; if (b.st === 1) { if (b.go && !b.go.dead && b.go.hp > 0) { b.tx = b.go.x; b.tz = b.go.z; } tx = b.tx; tz = b.tz; }
      const dx = tx - b.x, dz = tz - b.z, d = hyp(dx, dz) || 1, v = (b.st === 1 ? 15 : 13 + b.t * 6) * dt; b.a = Math.atan2(dz, dx); if (d <= v + .1 || (b.st === 1 && b.t > .95)) { if (b.st === 1) { b.st = 2; b.hit.clear(); b.t = 0; } else { b.st = 0; } } b.x += dx / d * Math.min(v, d); b.z += dz / d * Math.min(v, d);
      for (const e of SK.F) if (!e.dead && e.hp > 0 && !b.hit.has(e) && hyp(e.x - b.x, e.z - b.z) < .5 + e.d.r) { b.hit.add(e); SK.hit(e, L.dmg * 1.25, dx, dz, DB.skills.crane.kb, 'crane', 'crane'); } }
  },

  // ── 북: 둥글게 울리고, 멈추게 하고, 번개를 부른다
  drum(L, dt, s, ev) {
    if ((s.cd -= dt / W.mod.cool) > 0) return; const h = W.hero, R = L.r * W.mod.area; if (!SK.near(h.x, h.z, R - .2, 1).length) { s.cd = .1; return; } s.cd = L.cool; SK.swing(null); for (let i = 0; i < L.beat; i++) SK.beats.push({ t: i * .27, i, L, R: R * (1 + i * .1), ev });
  },
  moveBeats(dt) {
    const h = W.hero; for (const b of SK.beats) { b.t -= dt; if (b.t > 0 || b.on) continue; b.on = 1; fx(b.ev ? 'thunder' : 'drum', h.x, 0, h.z, { s: b.R / 3.5, dim: 1 }); sfx(b.ev ? 'thunder' : 'drum', b.i); let n = 0; for (const e of SK.F) { const dx = e.x - h.x, dz = e.z - h.z; if (e.dead || hyp(dx, dz) > b.R + e.d.r) continue; n += SK.hit(e, b.L.dmg, dx, dz, DB.skills.drum.kb, 'hit', 'drum'); if (b.L.stun && !e.big && !e.orb && !e.dead) e.hold = Math.max(e.hold || 0, b.L.stun); } SK.heavy(n);
      if (b.L.bolt) { const T = SK.near(h.x, h.z, 10, 60); for (let i = 0; i < b.L.bolt && T.length; i++) { const big = T.find(e => e.big), t = big && i < 2 ? big : T[Math.floor(rr() * T.length)]; fx('bolt_b', t.x, 0, t.z, { s: W.mod.area, dim: 1 }); for (const e of SK.F) if (!e.dead && hyp(e.x - t.x, e.z - t.z) < 1.3 * W.mod.area + e.d.r) SK.hit(e, b.L.dmg * .8, e.x - t.x, e.z - t.z, 2, 'hit', 'drum'); } } }
    SK.beats = SK.beats.filter(b => !b.on);
  },
  heavy(n) { if (n > 14) fxShake = Math.max(fxShake, .12 + Math.min(.22, n * .004)); },

  // ── 성향이 덧입는 효과
  onHit(e, d, src) {
    SK.dealt[src || 'ult'] = (SK.dealt[src || 'ult'] || 0) + d; if (e.orb || !src || src === 'mark' || src === 'ember' || src === 'echo' || src === 'item' || src === 'dash' || src === 'morph' || DB.sigs[src]) return; if (SK.tree.n3 && src !== 'ult') SK.bounce(e, d, src);
    if (SK.tree.g3 && SK.marks.length < 16 && rr() < DB.tree.g3.v) { const r = 1.05 * (SK.tree.g6 ? DB.tree.g6.v : 1) * W.mod.area; if (!SK.marks.some(m => hyp(m.x - e.x, m.z - e.z) < r * .8)) { const l = SK.tree.g6 ? 2.6 : 1.7; SK.marks.push({ x: e.x, z: e.z, r, l, m: l, tk: 0 }); fx('glow_mark', e.x, 0, e.z, { s: r, dim: 1 }); } }
    if (SK.tree.e3 && e.big && rr() < .055) SK.blast(e.x + (rr() - .5) * e.d.r, e.z + (rr() - .5) * e.d.r);
  },
  onKill(e) {
    SK.kills++; if (SK.tree.g1 && SK.kills % DB.tree.g1.v === 0 && SK.heal) SK.heal(.5); if (e.big || !SK.tree.e3) return; if (rr() < (SK.tree.e6 ? DB.tree.e6.v : DB.tree.e3.v)) SK.blast(e.x, e.z);
  },
  blast(x, z) { if (SK.booms.length < 26) SK.booms.push({ x, z, t: .08 + rr() * .08, r: 1.7 * (SK.tree.e6 ? 1.35 : 1) * W.mod.area }); },
  moveMarks(dt) {
    for (const m of SK.marks) { m.l -= dt; if ((m.tk -= dt) > 0) continue; m.tk = .36; for (const e of SK.F) if (!e.dead && e.hp > 0 && !e.orb && hyp(e.x - m.x, e.z - m.z) < m.r + e.d.r * .5) SK.hit(e, 3.6 * (SK.T('g8') || 1), e.x - m.x, e.z - m.z, .3, 'hit_s', 'mark'); } SK.marks = SK.marks.filter(m => m.l > 0);
    for (const b of SK.booms) { b.t -= dt; if (b.t > 0) continue; fx('ember', b.x, 0, b.z, { s: b.r / 1.7, dim: 1 }); sfx('ember'); for (const e of SK.F) if (!e.dead && e.hp > 0 && !e.orb && hyp(e.x - b.x, e.z - b.z) < b.r + e.d.r) SK.hit(e, 12, e.x - b.x, e.z - b.z, 4, 'hit_s', 'ember'); } SK.booms = SK.booms.filter(b => b.t > 0);
  },
  shadow(h) { if (!SK.tree.e4 || !h.roll) return; h.roll.cut = h.roll.cut || new Set(); for (const e of SK.F) if (!e.dead && e.hp > 0 && !h.roll.cut.has(e) && hyp(e.x - h.x, e.z - h.z) < 1.3 + e.d.r) { h.roll.cut.add(e); SK.hit(e, DB.tree.e4.v, e.x - h.x, e.z - h.z, 6, 'shade', 'ember'); } },

  // ── 그리기
  draw(t) {
    const D = fxDim, h = W.hero; SK.draw2(t);
    for (const m of SK.marks) { const a = clamp(m.l * 3, 0, 1) * clamp((m.m - m.l) * 7, 0, 1); put('under', 'glow', m.x, .05, m.z, m.r * 3, m.r * 3, { m: 1, add: 1, c: [1, .9, .58], a: .62 * a * D }); put('under', 'rune', m.x, .06, m.z, m.r * 2.1, m.r * 2.1, { m: 1, add: 1, rot: t * .8, c: [1, .93, .7], a: .62 * a * D }); if (Math.random() < .12) PX.length < 4000 && fx(SK.fxUp, m.x + (Math.random() - .5) * m.r, 0, m.z + (Math.random() - .5) * m.r, { dim: 1 }); }
    for (const b of SK.bells) { const s = b.s * (b.ev ? 1.1 : 1); for (let i = 0; i < b.tr.length; i += 3) { const k = (i + 3) / 24; put('over', 'glow', b.tr[i], b.tr[i + 1], b.tr[i + 2], (.24 + k * .5) * s, (.24 + k * .5) * s, { m: 2, add: 1, c: b.ev ? [1, .78, .3] : [1, .66, .2], a: k * .75 * D }); } put('over', 'glow', b.x, b.y, b.z, 1.4 * s, 1.4 * s, { m: 2, add: 1, c: [1, .74, .28], a: .8 * D }); put('over', 'bell', b.x, b.y, b.z, .54 * s, .54 * s, { m: 2, rot: Math.sin(t * 24 + b.k) * .5 }); }
    for (const w of SK.torn) { const a = clamp(w.l * 3, 0, 1) * clamp((w.m - w.l) * 6, 0, 1) * D, n = w.ev ? 9 : 6, H = w.r * (w.ev ? 1.7 : 1.5); put('under', 'swirl', w.x, .05, w.z, w.r * 4, w.r * 4, { m: 1, rot: -t * 7, add: .8, c: [.5, .95, .86], a: .4 * a }); for (let i = 0; i < n; i++) { const k = i / (n - 1), s = w.r * (.7 + k * 1.9), q = t * 5 + w.ph + k * 5; put('over', 'swirl', w.x + Math.cos(q) * .14 * w.r, .15 + k * H, w.z + Math.sin(q) * .14 * w.r, s, s, { m: 1, rot: -t * (15 - k * 6) - i, add: .3, c: [.5 + k * .2, .92, .84], a: (.52 - k * .2) * a }); } if (Math.random() < .5) fx(SK.fxLeaf, w.x, 0, w.z, { s: w.r, dim: 1 }); lights.push({ x: w.x, z: w.z, r: w.r * 2.6, p: .5 * a, c: [.4, 1, .86] }); }
    if (SK.have.crane && h.down <= 0) SK.birds.forEach((b, i) => { if (b.ox === undefined) return; const out = b.st > 0, y = 1 + Math.sin(i * 1.7 + t * 3) * .22, c = Math.cos(b.a), s = Math.sin(b.a), f = c < 0 ? -1 : 1, S = .96 * Math.sqrt(W.mod.area), pc = SK.PAPER[i % 5]; if (out) for (let k = 1; k < 5; k++) put('over', 'glow', b.x - c * k * .34, y, b.z - s * k * .34, .8 - k * .12, .8 - k * .12, { m: 2, add: 1, c: [.7, .86, 1], a: (.55 - k * .1) * D }); put(b.z > h.z ? 'over' : 'stand', 'crane2', b.x, y, b.z, S * f, S * (.78 + .3 * Math.sin(t * (out ? 22 : 13) + i)), { m: 2, c: pc, k: b.z, rot: Math.atan2(-s * .8, Math.abs(c)) * f * .8 }); });
    if (SK.shield > 0 || SK.buff.guard > 0) { const n = SK.buff.guard > 0 ? Math.max(1, SK.gn || 0) + SK.shield : SK.shield; for (let i = 0; i < n; i++) { const a = t * 2.4 + i / n * TAU, x = h.x + Math.cos(a) * h.d.size * .52, z = h.z + Math.sin(a) * h.d.size * .52; put(Math.sin(a) > 0 ? 'top' : 'stand', 'glow', x, h.d.size * .42, z, 1.3, 1.3, { m: 2, add: 1, c: [1, .92, .66], a: .7 }); put(Math.sin(a) > 0 ? 'top' : 'stand', 'orb', x, h.d.size * .42, z, .42, .42, { m: 2, c: [1, .95, .78] }); } }
    if (SK.buff.giant > 0) put('under', 'rune', h.x, .03, h.z, 5.4, 5.4, { m: 1, add: 1, rot: t * .5, c: [1, .9, .64], a: .5 * clamp(SK.buff.giant, 0, 1) }); if (SK.buff.wind > 0) for (let i = 0; i < 2; i++) put('under', 'swirl', h.x, .04 + i * .02, h.z, 2.8 - i, 2.8 - i, { m: 1, add: .9, rot: -t * (6 + i * 3), c: [.5, 1, .86], a: .55 * clamp(SK.buff.wind, 0, 1) }); if (SK.buff.gold > 0) put('under', 'glow', h.x, .03, h.z, 6, 6, { m: 1, add: 1, c: [1, .8, .3], a: (.4 + .1 * Math.sin(t * 5)) * clamp(SK.buff.gold, 0, 1) });
  },
  fxUp: { dur: .6, layers: [{ art: 'glow', life: .6, y: .2, s0: .34, s1: .06, sp: 0, vy: 2, c0: '#fffbe0', c1: '#ffd870', add: 1 }] },
  fxLeaf: { dur: .6, layers: [{ art: 'leaf', life: .6, y: .5, r: .8, ring: 0, sp: 2.6, vy: 2.4, s0: .28, s1: .14, rotR: 180, spin: 500 }] },
};
// 이름과 설명: 선택지 카드와 스튜디오가 함께 쓴다
const skName = (id, lv) => DB.skills[id] ? (lv === 6 ? DB.skills[id].evo : DB.skills[id].name) : (DB.passives[id] || DB.buffs[id] || {}).name || id;
