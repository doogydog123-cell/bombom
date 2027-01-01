// 장과 장을 잇는 장면: 앞 장의 마지막 움직임이 책장을 넘어 다음 장의 첫 움직임으로 이어진다. seek.js 다음에 불러온다
// 장면이 흐르는 동안에도 아이는 마음대로 걷고, 다치지 않는다. 톡 누르면 다음 대목, 꾹 누르면 모두 건너뛴다
const SCN = {}; // 이름마다 (M, h) => M.B 에 [걸리는 초, 할 일] 을 차례로 넣는다. M.fin 은 건너뛰어도 꼭 맞춰 놓을 마지막 모습
Object.assign(TL, {
  mv: null, dl: {}, trk: [],
  // 지금까지의 갈래: 고르기 전 '', 한 번 골랐으면 r 이나 m, 두 번이면 rr rm mr mm
  way() { const p = TL.path; return (p.a ? p.a[0] : '') + (p.a && p.b ? p.b[0] : ''); },
  // 갈래마다 다른 말이 있으면 그것을 쓴다: 앞머리_v_이름_rm → 앞머리_v_이름_r → 앞머리_v_이름
  words(id) { const w = TL.way(); for (const k of [w && id + '_' + w, w && id + '_' + w[0], id]) { const L = k && LN(TL.pre + 'v_' + k); if (L && L.length) return L; } return []; },

  mvOn(k, h, end) { TL.mv = null; const f = SCN[k]; if (!f) return end && end(h); const M = { k, i: -1, t: 0, tt: 0, B: [], E: [], q: [], end, after(t, g) { M.q.push({ t, g }); } }; f(M, h); TL.mv = M; TL.halt = 1; GM.tell('mv', M); },
  mvStep(dt, h) {
    const M = TL.mv; M.tt += dt; if (M.auto && M.tt > .12) return TL.mvEnd(h, 1); h.inv = Math.max(h.inv, .4); for (const q of [...M.q]) if ((q.t -= dt) <= 0) { M.q.splice(M.q.indexOf(q), 1); q.g(h); if (TL.mv !== M) return; } if (M.f) M.f(dt, h); W.look = M.v && !W.arena ? { x: M.v.x, z: M.v.z, k: (M.talk ? .62 : .32) * Math.min(1, M.tt) } : W.look;
    if ((M.t -= dt) > 0) return; const b = M.B[M.i + 1]; if (!M.sk) { if ((M.need || 0) > W.t && (M.hw = (M.hw || 0) + dt) < 5) return; if (b && b[3] && M.pd !== b) { M.pd = b; b[3](h); if (TL.mv !== M) return; } if (b && b[2] && !b[2]() && (M.pd === b || !b[3]) && (M.ww = (M.ww || 0) + dt) < 2.6) return; } M.sk = M.hw = M.ww = M.need = 0;
    if (++M.i >= M.B.length) return TL.mvEnd(h); M.t = b[0]; b[1](h);
  },
  // 톡: 밀린 일을 마저 하고 다음 대목으로. 숨 돌리는 때에는 다음 말로
  mvNext() { const M = TL.mv, h = W.hero; if (!M && TL.turn) { if (TL.turn.back) TL.turn.t = TL.turn.sw ? 5.2 : 2.6; return; } if (!M && TL.lull && TL.aft && !TL.aft.ok) { const q = Math.min(...TL.dq.map(d => d.t)); for (const d of TL.dq) d.t -= q; TL.sayT = 0; return; } if (!M) { if (TL.rest && !TL.rest.out && TL.seq.length) { const q = Math.min(...TL.seq.map(s => s.t)); for (const s of TL.seq) s.t -= q; } else if (TL.seal && TL.seal.st > 0) TL.seal.skip = 1; return; } if (M.tt < .35) return; const L = M.q; M.q = []; for (const q of L) q.g(h); M.t = 0; M.sk = 1; },
  mvSkip() { const h = W.hero; if (TL.turn) return TL.mvNext(); if (!TL.mv && TL.lull && TL.aft && !TL.aft.ok) { TL.dq = []; TL.aft.ok = 1; TL.rs = 1; for (const e of W.en) if (e.st === 'leave') e.lw = Math.min(e.lw, e.lt); return; } if (TL.mv) TL.mvEnd(h, 1); else if (TL.rest) { TL.seq = []; TL.rest = null; TL.flip(); } else if (TL.seal && TL.seal.st > 0) { TL.seal.skip = 2; } },
  mvEnd(h, sk) { const M = TL.mv; if (!M) return; TL.mv = null; if (!W.arena) W.look = null; for (const e of M.E) e.wf = null; if (M.fin) M.fin(h, sk); if (M.end) return M.end(h); TL.scatter(); TL.halt = TL.turn ? 1 : 0; TL.quiet = Math.min(TL.quiet, .5); TL.chatT = W.t + 5; },
  // 또렷하던 문장이 와르르 흩어져 흐려진다. 되살리는 것이 이 장에서 할 일이다
  scatter() { const L = TL.line; if (!L || L.sc) return; L.sc = 1; L.auto = 0; L.k = 0; sfx('inkin'); GM.tell('scatter'); },
  // 새로 나타난 적이 둘레에서 튀어나온다
  burst(n, h, id, r) { sfx('popup'); for (let i = 0; i < n; i++) { const a = (i + rr() * .5) / n * TAU, e = TL.one(id && i % 3 === 0 ? id : 'song', h.x + Math.cos(a) * (r || 8.4) * GM.cr, h.z + Math.sin(a) * (r || 8.4) * .68 * GM.cr); if (e) { e.born = e.bt = .6; fx('ttkpop', e.x, .2, e.z); } } TL.scatter(); },
  // 쫓아오다가 발이 걸려 넘어지는 송편들
  chase(M, n, x, z, v, trip) { for (let i = 0; i < n; i++) { const e = TL.one('song', x - Math.sign(v) * i * .95, z + (i % 2 ? .55 : -.35)); if (!e) continue; e.born = 0; M.E.push(e); let t = trip + i * .17, dn = 0; e.wf = (q, dt) => { if ((t -= dt) < 0 && !dn) { dn = 1; punch(q.an, 8, Math.sign(v) * 900); fx('slip', q.x, 0, q.z, { s: .7 }); if (!i) sfx('slip'); } return t < 0 ? [0, 0] : [v, Math.sin(W.t * 7 + i) * .6]; }; } },
  // 발자국이 자박자박 찍힌다. 이 책에서 발자국은 늘 ‘곧 호랑이가 온다’는 뜻이다
  tracks(x0, z0, x1, z1, T) { const d = hyp(x1 - x0, z1 - z0), n = Math.max(3, Math.round(d / .95)), a = Math.atan2(z1 - z0, x1 - x0), px = -Math.sin(a) * .34, pz = Math.cos(a) * .34; T = T || 1.2; for (let i = 0; i < n; i++) { const k = i / (n - 1), s = i % 2 ? 1 : -1; TL.trk.push({ x: lerp(x0, x1, k) + px * s, z: lerp(z0, z1, k) + pz * s, a, t: W.t + k * T, s: i % 2 }); } if (TL.trk.length > 60) TL.trk.splice(0, TL.trk.length - 60); },
  // 호랑이가 나오기 바로 전에: 나올 쪽에서 발자국이 먼저 다가온다
  sign(x0, z0, x1, z1, f) { TL.tracks(x0, z0, x1, z1, 1.2); sfx('growl_s'); TL.after(1.35, f); },
  kidGo(k, x, z, sp, y, vy) { const q = TL.kids && TL.kids[k]; if (!q) return; q.gx = x; q.gz = z; q.sp = (sp || 6) * (TL.off1(q.x, q.z, .5) > 1 ? 1.3 : 1); if (y !== undefined) { q.gy = y; q.vy = vy || 3; } },
  kidFree(x, z) { if (x !== undefined && Math.abs(x - W.hero.x) > 10) x = TL.inX(x); const K = TL.kids; if (!K || x !== undefined) { TL.kidsOn('ground', x, z); } const Q = TL.kids; Q.at = 'free'; Q.hug = 0; for (const k of ['bro', 'sis']) { const q = Q[k]; q.by = q.y || 0; q.gy = q.by; q.gx = q.x; q.gz = q.z; q.sp = 6; } return Q; },
  // 우물과 부엌에서 오누이가 서 있는 자리. 우물이 옮겨 서면 함께 옮긴다
  kidsBy(at) { const K = TL.kids || (TL.kidsOn('ground'), TL.kids); K.at = at; const w = at === 'well'; Object.assign(K.bro, { dx: w ? -3.5 : -3.3, dz: w ? .1 : .7, by: 0 }); Object.assign(K.sis, { dx: w ? -2.55 : -2.4, dz: w ? .2 : .8, by: 0 }); if (w) [[-3.95, .62, 1.75], [-3.05, .8, 1.6], [-2.15, .66, 1.5]].forEach(([dx, dz, s], i) => TL.dl['hid' + i] = { art: 'jar', at: 'well', dx, dz, s, up: W.t + i * .08 }); TL.kidStep(0); },
  tgCast(x, z, skin, o) { if (Math.abs(x - W.hero.x) > 10) x = TL.hurry1(x, TL.inX(x), o); return TL.cast.tg = Object.assign({ an: newAnim('tiger', skin || '', 'walk'), x, z, s: 4.7, sp: 6 }, o); },
  dlOff(...L) { for (const k of L) if (TL.dl[k]) TL.dl[k].out = W.t + .5; },
  dlStep(dt) {
    for (const k0 in TL.dl) { const d = TL.dl[k0], b = d.at && TL[d.at]; if (b) { d.x = b.x + d.dx; d.z = b.z + d.dz; } if (d.tx !== undefined) { const g = d.tx - d.x, v = Math.min(Math.abs(g), Math.max(.6, Math.min(d.sp, Math.abs(g) * 3)) * dt) * Math.sign(g); d.x += v; if (d.roll) d.rot = (d.rot || 0) + v * 2; } if (d.fly && d.fly.o) { const f = d.fly; f.t += dt / f.T; const k = Math.min(1, f.t); d.x = lerp(d.x0, f.o.x, k); d.z = lerp(d.z0, f.o.z, k); d.y = lerp(d.y0, f.o.up || .5, k) + Math.sin(k * Math.PI) * (f.hi || 1.4); d.rot = k * 9; if (k >= 1) { fx('ttkpop', f.o.x, f.o.up || .3, f.o.z, { s: .8 }); if (f.o.hot && !f.o.fly) f.o.fly = { t: 0 }; delete TL.dl[k0]; continue; } } if (d.g !== undefined) d.k = (d.k || 0) + clamp(d.g - (d.k || 0), -dt * d.v, dt * d.v); if (d.out && W.t > d.out) delete TL.dl[k0]; }
    for (const p of TL.trk) if (!p.on && W.t >= p.t) { p.on = 1; if (p.s) sfx('ttuk'); } if (TL.trk.length && W.t > TL.trk[TL.trk.length - 1].t + 4.5) TL.trk = [];
  },

  // ── 그리기: 소품, 발자국, 물에 비친 얼굴
  drawScene(t, UP, see) {
    for (const p of TL.trk) { const a = clamp((t - p.t) * 9, 0, 1) * clamp(p.t + 4.5 - t, 0, 1); if (a > 0) put('under', TL.trkArt || 'paw', p.x, .045, p.z, 1.2, 1.2, { m: 1, rot: -p.a - Math.PI / 2, a: .66 * a }); }
    for (const k in TL.dl) {
      const d = TL.dl[k]; if (d.x === undefined) continue; const a = (d.a === undefined ? 1 : d.a) * (d.out ? clamp((d.out - t) / .5, 0, 1) : 1); if (a <= 0) continue; const x = d.x + (d.sh > t ? Math.sin(t * 46) * .07 : 0), z = d.z, s = d.up ? TL.up(d, d.s) : d.s; if (!s) continue; const q = UP(d.y || 0);
      if (d.kind === 'rope') { const u = (1 - (d.k || 0) * (2 - (d.k || 0))) * 14; sha(x, z, 1.2, .6 * a); put('under', 'glow', x, .03, z, 5, 5, { m: 1, add: 1, c: [1, .84, .4], a: .5 * a }); for (let i = 0; i < 3; i++) { const v = UP(i * 14 / 3 + u); put('stand', 'ropeS', x + Math.sin(t * 1.1) * .05, v[0], z + v[1], 4.2, 14 / 3 * 1.02, { a, k: z - .02, m: 2 }); } lights.push({ x, z, r: 6, p: 1.1 * a, c: [1, .86, .5] }); continue; }
      if (d.kind === 'arm') { const w = 3.1 * (d.k || 0); if (w > .1) { sha(x - w * .8, z, 1, .5 * a); put('stand', 'tg_arm', x - w / 2, q[0], z + q[1], w, 1.5, { m: 2, lit: 1, a, k: z }); } continue; }
      if (d.kind === 'mirror') { const v = UP(d.y + Math.sin(t * 2) * .06), g = s * (d.k || 0); if (g > .05) { put('over', 'glow', x, v[0], z + v[1], g * 1.5, g * 1.3, { m: 2, add: 1, c: [.5, .85, 1], a: .5 * a }); put('top', 'wface', x + Math.sin(t * 3) * .03, v[0], z + v[1], g * (1 + Math.sin(t * 5) * .012), g, { m: 2, a, rot: Math.sin(t * 1.4) * .02 }); } continue; }
      if (d.roll || d.fly) { const hop = d.roll && Math.abs(d.tx - d.x) > .1 ? Math.abs(Math.sin((d.rot || 0) * 1.6)) * .3 : 0, v = UP((d.y || s * .45) + hop); sha(x, z, s, .6 * a); put('over', d.art, x, v[0], z + v[1], s, s, { m: 2, rot: d.rot || 0, a }); continue; }
      const hj = d.ht > t ? Math.abs(Math.sin((d.ht - t) * 11)) * .28 : d.walk && d.tx !== undefined && Math.abs(d.tx - d.x) > .1 ? Math.abs(Math.sin(t * 11)) * .22 : 0; if (d.w !== 0) sha(x, z, s * (d.w || .7), .75 * a); if (d.rp) for (let i = 0; i < 3; i++) { const v = UP((d.y || 0) + s * .86 + i * 4); put('stand', 'ropeS', x, v[0], z + v[1], 3.4, 4.1, { a, k: z - .02, m: 2 }); } put('stand', d.art, x, q[0] + hj, z + q[1], (d.s) * (d.f || 1), d.fk ? s * (1 - .93 * d.fk) : s, { lit: 1, a: a * (d.sv ? see(d, d.s * .4, d.s * .9) : 1), lean: d.wag ? Math.sin(t * d.wag) * .24 : d.lean || 0, k: z });
    }
  },
});

// ── 1장. 어머니가 광주리를 이고 걸어온다
SCN.o_p1 = (M, h) => {
  const m = TL.mom, X = h.x, Z = h.z; m.x = X - 12.5; m.z = Z - .5; M.v = { x: X - .5, z: Z - .8, y: 2 }; const at = () => { m.go = null; if (hyp(m.x - h.x, m.z - h.z) > 5) { m.x = h.x - 1.9; m.z = h.z - .4; } };
  const old = TL.told('op1'), go = [TL.told('op1') ? 1.9 : 2.8, () => { m.go = { x: X - 2.7, z: Z - .4, sp: 7 }; TL.meet('mom', m); }];
  M.f = () => { if (M.hs) TL.hush(1); if (M.i > 0) TL.stick(m, h); M.v.x = (m.x + h.x) / 2; M.v.z = (m.z + h.z) / 2 - .4; }; M.talk = old ? 0 : 1; if (!old) W.nrT = .7;
  M.B = [go, ...(old ? [[2.1, () => { TL.say('mom', 'call', { pri: 3, sec: 2.2 }); m.jump = .6; }]] : TL.lines('op1', h, null, { 0: () => { m.jump = .6; }, 4: () => { m.jump = .9; } })), [old ? 1 : 1.1, () => { TL.burst(7, h); M.hs = !old; }], ...(old ? [] : TL.lines('op2', h))]; M.fin = () => { W.nrT = 0; TL.hush(0); TL.ear().op1 = 1; at(); };
};
// 1장 끝: 어머니가 앞장서 걸어가고, 광주리에서 떡 하나가 또르르 굴러떨어진다
SCN.e_p1 = (M, h) => {
  const m = TL.mom, z = m.z; M.v = { x: m.x + 3, z, y: 2 };
  M.B = [[1.1, () => { m.stay = 0; m.go = { x: m.x + 15, z, sp: 3.6 }; TL.say('mom', 'e1b', { pri: 3, sec: 2.2 }); }], [1.5, () => { TL.dl.ttk = { art: 'ttk', x: m.x, z: z + .55, s: 1.05, roll: 1, tx: m.x + 13, sp: 7.5 }; sfx('plop'); m.go.sp = 5; }]];
};
// 2장: 굴러온 떡을 발자국이 따라가고, 나무 뒤에서 앞발이 쏙 나와 채 간다
SCN.o_p2 = (M, h) => {
  const m = TL.mom, D = TL.dl, X = h.x, Z = h.z, T = { x: X + 5.6, z: Z - 2.5 }, y = Z - 2.05; m.x = X - 13; m.z = Z - .5; M.v = { x: X + 1.6, z: Z - 1.6, y: 2 }; W.clr.push({ x: T.x, z: T.z, r: 3.4 }, { x: X, z: y, r: 1.6 });
  D.pine = { art: 'pine', x: T.x, z: T.z, s: 6, up: TL.rise, w: .6, sv: 1 }; D.ttk = { art: 'ttk', x: X - 11, z: y, s: 1.05, roll: 1, tx: X + 2.7, sp: 9 };
  M.B = [
    [1.9, () => { m.go = { x: X - 1.9, z: Z - .4, sp: 7 }; sfx('plop'); }],
    [1.25, () => TL.tracks(X - 5.4, y + .7, T.x - .3, T.z - .1, 1.1)],
    [.75, () => { D.tail = { art: 'tg_tail', x: T.x + 1.25, z: T.z - .12, s: 2.7, f: -1, wag: 9, up: W.t }; D.pine.sh = W.t + .5; sfx('growl_s'); }],
    [.42, () => { D.arm = { kind: 'arm', x: T.x - .1, z: T.z - .05, y: .75, s: 1, g: 1, v: 3.4 }; sfx('swipe'); }],
    [.4, () => { D.arm.g = 0; Object.assign(D.ttk, { tx: T.x, sp: 14, y: .75 }); }],
    [1.5, () => { TL.dlOff('ttk'); D.pine.sh = W.t + .6; sfx('munch'); fx('leafpop', T.x, 3.6, T.z, { s: 1.2 }); GM.tell('voice', { who: 'tiger', text: TL.words('o2t')[0] || '', t: 1.5, at: { x: T.x + .6, z: T.z, h: 3 } }); M.after(.75, () => { TL.say('mom', 'o2m', { pri: 3, sec: 2.6 }); m.jump = .6; }); }],
    [1.1, () => { D.tail.wag = 18; sfx('growl_s'); TL.tracks(T.x + 1, T.z + .3, T.x + 10, T.z + .8, .8); TL.dlOff('tail'); }],
    [2.3, () => TL.voice('kid', 'o2g', 2.4)], [.7, () => TL.burst(9, h, 'gwang')]];
  M.fin = () => { m.go = null; if (hyp(m.x - h.x, m.z - h.z) > 9) { m.x = h.x - 1.9; m.z = h.z - .4; } TL.dlOff('ttk', 'tail', 'arm'); if (D.pine) D.pine.out = W.t + 9; };
};
// 2장 끝: 마지막 떡, 호랑이의 입김, 지워진 어머니. 호랑이는 남은 옷을 걸치고 걸어 나간다
SCN.e_p2 = (M, h) => {
  const m = TL.mom, s = m.x > h.x ? 1 : -1, c = TL.tgCast(h.x + s * 12, m.z - .4, '', { s: 4.6, tx: m.x + s * 4.6, sp: 6.5, face: 's' }), gone = () => { if (!m.era) m.era = .01; }; M.v = { x: m.x + s * 1.6, z: m.z, y: 2.3 }; TL.line.k = 1; m.stay = 1; m.f = s; m.go = null; c.an.f = c.an.ft = -s; sfx('growl');
  M.B = [
    [1.4, () => M.after(.5, () => TL.say('mom', 'm7', { pri: 3 }))],
    [2.4, () => { TL.voice('tiger', 'er1', 2.4, c); TL.toss = { x0: m.x, z0: m.z, y0: 1.9, x1: c.tx - s * 1.1, z1: m.z, y1: 1.6, t: 0, T: .7, f: () => { c.pose = 1; play(c.an, 'eat', 1, .1, 1); sfx('munch'); } }; sfx('throw'); }],
    [1.2, () => { TL.voice('tiger', 'er2', 2.6, c); c.pose = 1; play(c.an, 'jump_r', 1, .1, 1); }],
    [.55, () => { play(c.an, 'roar', 1, .06, 1); fx('inkbreath', c.x - s * 1.4, 0, c.z, { dir: s > 0 ? Math.PI : 0 }); sfx('gust'); }],
    [.95, () => { gone(); sfx('inkin'); TL.sweep('melt'); GM.tell('hush1', 1); }],
    [1.5, () => GM.tell('voice', { who: 'mom', text: '', t: 1.9, at: m })],
    [.9, () => { TL.dl.lt = { art: 'orb', x: m.x, z: m.z, s: 1.1, y: 1.5, w: .4, up: W.t }; fx('sparkup', m.x, .6, m.z, { s: .9 }); sfx('lamp'); }],
    [2.5, () => { const D = TL.dl.lt; if (D) Object.assign(D, { x0: m.x, z0: m.z, y0: 1.5, fly: { t: 0, T: .7, o: { x: c.x - s * .9, z: c.z, up: 2 } } }); M.after(.7, () => { play(c.an, 'eat', 1, .1, 1); sfx('gulp'); punch(c.an, 9, 0); TL.voice('tiger', 'er5', 2.4, c); }); }],
    [2.4, () => TL.voice('kid', 'er3', 2.6)],
    [2.5, () => GM.tell('seal0', TL.P)],
    [2.8, () => { GM.tell('sealOff'); c.pose = 0; c.tx = m.x + s * .5; c.sp = 5; }],
    [2.2, () => { c.pose = 1; m.took = 1; c.an.skin = 'mom'; c.face = 'n'; play(c.an, 'count', 1, .1, 1); fx('pop', c.x, 0, c.z, { s: 2.6 }); sfx('take'); TL.voice('tiger', 'er4', 2.6, c); }],
    [1.7, () => { c.pose = 0; c.tx = c.x + 17; c.tz = m.z; c.sp = 5.6; TL.tracks(c.x, c.z + .5, c.x + 9, c.z + .5, 1.6); }],
    ...(TL.told('er6') ? [] : [[2.9, () => { TL.ear().er6 = 1; TL.voice('kid', 'er6', 2.9); }]]), [2.3, () => TL.voice('kid', 'er7', 2.5)]];
  M.fin = () => { delete TL.dl.lt; gone(); GM.tell('hush1', 0); GM.tell('sealOff'); };
};
// 3장: 어머니 옷을 입은 그 뒷모습이 그대로 문 앞에 와서 똑똑똑
SCN.o_p3 = (M, h) => {
  const D = TL.door, c = TL.tgCast(D.x - 13, D.z + 1.1, 'mom', { s: 4.8, tx: D.x + 2.7, sp: 8 }); D.on = 0; M.v = { x: D.x + .8, z: D.z + 1, y: 2.6 };
  M.B = [
    [2.1, () => { }], [.7, () => { D.on = 1; sfx('lamp'); fx('ttkpop', D.x, 1, D.z + 1, { s: 1.4 }); }],
    [1.35, () => { c.pose = 1; c.an.ft = -1; play(c.an, 'count', 1, .1, 1); for (let i = 0; i < 3; i++) M.after(.1 + i * .3, () => { sfx('ttuk'); sfx('drum'); D.sh = W.t + .14; fxShake = Math.max(fxShake, .1); }); }],
    ...TL.lines(TL.told('op3') ? 'op3_s' : 'op3', h, c, { 1: () => TL.meet('sib', D) }), [.7, () => TL.burst(9, h, 'kkachi')]]; M.talk = TL.told('op3') ? 0 : 1;
  M.fin = () => { TL.ear().op3 = 1; c.face = 'n'; D.on = 1; c.pose = 0; c.x = c.tx; };
};
// 3장 끝, 제대로: 오누이가 뒷문으로 달려 나간다
SCN.e_p3r = (M, h) => { const K = TL.kids ? TL.kidFree() : TL.kidFree(TL.door.x, TL.door.z + 1.5), x = K.sis.x; M.v = { x: x + 3, z: K.sis.z, y: 1.5 }; M.B = [[1.5, () => { TL.kidGo('sis', x + 17, K.sis.z, 7.4); TL.kidGo('bro', x + 16, K.bro.z, 7); TL.say('sis', 'e3r', { pri: 3, sec: 1.6 }); sfx('dash'); }]]; };
// 3장 끝, 맘대로: 살금살금 돌아온 호랑이를 오누이가 붙잡아 부엌으로 민다
SCN.e_p3m = (M, h) => {
  const D = TL.door, K = TL.kids ? TL.kidFree() : TL.kidFree(D.x, D.z + 1.5), z = D.z + 2.1, c = TL.tgCast(D.x - 13, z, 'apr', { tx: D.x - 2.6, sp: 6 }); M.v = { x: D.x, z: D.z + 1.4, y: 2 }; TL.kidGo('bro', D.x - .1, z - .7, 5); TL.kidGo('sis', D.x + .9, z - .6, 5);
  M.B = [
    [1.9, () => { TL.voice('tiger', 'e3c', 1.9, c); }], [2, () => { K.bro.jump = K.sis.jump = .8; TL.say('sis', 'e3a', { pri: 3, sec: 2.2 }); c.pose = 1; play(c.an, 'hit' in RIGS.tiger ? 'hit' : 'land', 1, .05, 1); c.an.ft = 1; }],
    [.55, () => { TL.kidGo('bro', c.x - 2.1, z + .1, 9); TL.kidGo('sis', c.x - 1.5, z + .5, 9); }],
    [2, () => { c.pose = 1; play(c.an, 'walk', 1.5, .1); c.slide = 1; c.tx = D.x + 14; c.sp = 5.6; TL.kidGo('bro', D.x + 11.9, z + .1, 5.6); TL.kidGo('sis', D.x + 12.5, z + .5, 5.6); TL.voice('tiger', 'e3b', 2.2, c); sfx('slip'); }]];
};
// 4장 우물: 우물가로 뛰어와 물을 들여다보니 얼굴이 셋. 장독 뒤에 숨는다
SCN.o_p4r = (M, h) => {
  const w = TL.well, D = TL.dl, K = TL.kidFree(h.x - 13, w.z + 1); M.v = { x: w.x - 1.4, z: w.z + .6, y: 1.8 }; TL.chase(M, 5, h.x - 15.6, w.z + 1.2, 7, 1.25);
  M.B = [
    [2.5, () => { TL.kidGo('sis', w.x - 1.75, w.z + .75, 8.6); TL.kidGo('bro', w.x - 2.75, w.z + .7, 8); }],
    [2.1, () => { D.mir = { kind: 'mirror', at: 'well', dx: .1, dz: 0, y: 4.1, s: 3.5, g: 1, v: 4 }; w.sh = W.t + .4; sfx('plop'); fx('ripple', w.x, .9, w.z, { s: 1.6 }); TL.say('sis', 'o4a', { pri: 3, sec: 2.1 }); }],
    [1.9, () => { TL.say('bro', 'o4b', { pri: 3, sec: 2 }); }],
    [1.5, () => { TL.dlOff('mir'); fx('ripple', w.x, .9, w.z, { s: 2 }); sfx('growl_s'); TL.tracks(w.x + 12, w.z + 1.4, w.x + 5, w.z + 1.1, 1); TL.say('sis', 'o4c', { pri: 3, sec: 1.7 }); TL.kidGo('sis', w.x - 2.55, w.z + .2, 5); TL.kidGo('bro', w.x - 3.5, w.z + .1, 5); }],
    [.7, () => { TL.kidsBy('well'); TL.burst(9, h, 'danji'); }]];
  M.fin = () => { TL.dlOff('mir'); if (TL.kids.at !== 'well') TL.kidsBy('well'); };
};
// 4장 끝, 우물: 다시 온 호랑이가 물속을 들여다보는 사이 살금살금 빠져나간다
SCN.e_p4r = (M, h) => {
  const w = TL.near1('well', h, 3.6, -3, 3.4, 9), K = TL.kidFree(), c = TL.tgCast(w.x + 13, w.z + 1, '', { tx: w.x + 2.5, sp: 9, tint: [.62, .78, 1] }); M.v = { x: w.x, z: w.z + .8, y: 1.8 };
  M.B = [
    [1.4, () => { }], [1.9, () => { c.pose = 1; c.an.ft = -1; play(c.an, 'ready', 1, .15, 1); TL.voice('tiger', 'e4t', 2.2, c); }],
    [1.7, () => { TL.say('sis', 'e4s', { pri: 3, sec: 1.8 }); TL.dlOff('hid0', 'hid1', 'hid2'); TL.kidGo('sis', w.x + 14, w.z + 3, 6.6); TL.kidGo('bro', w.x + 12.8, w.z + 2.8, 6.4); }],
    [.8, () => { play(c.an, 'jump', 1, .06, 1); c.tx = w.x; c.tz = w.z; c.sp = 7; M.after(.38, () => { delete TL.cast.tg; w.sh = W.t + .7; fx('geyser', w.x, .8, w.z, { s: 1.3 }); sfx('splash'); }); }]];
};
// 4장 부엌: 오누이가 호랑이를 밀고 들어와 설거지를 맡긴다
SCN.o_p4m = (M, h) => {
  const S = TL.sot, D = TL.dl, K = TL.kidFree(h.x - 13, S.z + 1.4), c = TL.tgCast(h.x - 11, S.z + 1.3, 'apr', { tx: S.x + 2.5, sp: 9, pose: 1, slide: 1 }); play(c.an, 'walk', 1.5, .1); M.v = { x: S.x - .6, z: S.z + .8, y: 2 };
  const at = () => { c.slide = 0; c.x = c.tx; c.an.ft = -1; };
  M.B = [
    [1.9, () => { TL.kidGo('bro', S.x + .4, S.z + 1.4, 8.4); TL.kidGo('sis', S.x + 1, S.z + 1.8, 8.4); }],
    [2, () => { at(); play(c.an, 'idle', 1, .1); D.pile = { art: 'dishes', at: 'sot', dx: 4.7, dz: .5, s: 2.7, up: W.t, w: .8 }; sfx('popup'); TL.kidGo('sis', S.x - 2.4, S.z + .8, 6); TL.kidGo('bro', S.x - 3.3, S.z + .7, 6); TL.say('sis', 'o4d', { pri: 3, sec: 2.1 }); }], [2.1, () => TL.voice('kid', 'o4f', 2.3)],
    [1.8, () => { play(c.an, 'count', 1, .1, 1); c.an.ft = 1; TL.voice('tiger', 'o4e', 1.9, c); D.pile.sh = W.t + 1.8; }],
    [.9, () => { play(c.an, 'atk', 1, .06, 1); sfx('jar'); M.after(.2, () => { sfx('jar'); fxShake = Math.max(fxShake, .3); for (let i = 0; i < 4; i++) fx('crumbs', S.x + 1 + i * .8, .4, S.z + 1.6, { s: .9 }); }); TL.kidsBy('sot'); TL.burst(9, h, 'danji'); }]];
  M.fin = () => { at(); c.pose = 1; c.wash = 1; if (!D.pile) D.pile = { art: 'dishes', at: 'sot', dx: 4.7, dz: .5, s: 2.7, up: W.t, w: .8 }; if (TL.kids.at !== 'sot') TL.kidsBy('sot'); };
};
// 4장 끝, 부엌: 설거지에 재미를 붙인 호랑이 뒤로 살금살금
SCN.e_p4m = (M, h) => {
  const S = TL.near1('sot', h, 3.6, -3, 3.4, 9), K = TL.kidFree(), c = TL.tgCast(S.x + 13, S.z + 1.2, 'apr', { tx: S.x + 2.4, sp: 9 }); M.v = { x: S.x, z: S.z + .8, y: 2 };
  M.B = [
    [1.4, () => { }], [2.2, () => { c.pose = 1; c.wash = 1; c.an.ft = -1; TL.voice('tiger', 'e4k', 2.4, c); }],
    [2, () => { TL.say('sis', 'e4o', { pri: 3, sec: 1.9 }); K.sis.jump = .7; }], [1.9, () => { c.wash = 0; c.an.ft = -1; play(c.an, 'idle', 1, .1); TL.voice('tiger', 'e4p', 2, c); }], [2.1, () => { c.wash = 1; TL.say('bro', 'e4l', { pri: 3, sec: 1.9 }); TL.kidGo('sis', S.x + 14, S.z + 3.2, 6.4); TL.kidGo('bro', S.x + 12.8, S.z + 3, 6.2); }]];
};
// 5장: 낑낑 나무로 오른다. 미끄러진 동생의 손을 오빠가 잡아 끌어 올리고, 젖은 호랑이가 와서 킁킁거린다
SCN.o_p5 = (M, h) => {
  const T = TL.tree, mine = TL.path.a === 'mine', K = TL.kidFree(h.x - 13, T.z + 1.3); let c = null; M.v = { x: T.x + .6, z: T.z + 1, y: 3.2 };
  M.B = [
    [2.4, () => { TL.kidGo('bro', T.x - .75, T.z + .5, 8.6); TL.kidGo('sis', T.x + .8, T.z + .7, 8.2); }],
    [.85, () => { TL.kidGo('bro', T.x - 1, T.z + .02, 2, 2.85, 4); sfx('climb'); }],
    [1.15, () => { TL.kidGo('sis', T.x + .6, T.z + .3, 2, 1.7, 3.2); M.after(.55, () => { TL.kidGo('sis', T.x + .9, T.z + .8, 2, 0, 6); sfx('slip'); fx('slip', T.x + .8, 1, T.z + .6); TL.say('sis', 'o5a', { pri: 3, sec: 1.4 }); TL.gift('gam', T.x + 1.9, T.z + .3, 4.2, .5, T.x + 2.7, T.z + 1.7); }); }],
    [1.5, () => { TL.say('bro', 'o5b', { pri: 3, sec: 1.6 }); K.bro.reach = 1; M.after(.35, () => { TL.kidGo('sis', T.x + .1, T.z + .1, 2, 2.4, 2.6); sfx('climb'); }); }],
    [2.2, () => { K.bro.reach = 0; TL.kidGo('sis', T.x + .95, T.z + .04, 2.4, 3, 3); c = TL.tgCast(T.x + 13, T.z + 1.2, mine ? 'apr' : '', { tx: T.x + 2.9, sp: 9, tint: mine ? undefined : [.62, .78, 1] }); sfx('growl'); M.after(.95, () => TL.voice('tiger', mine ? 'o5m' : 'o5c', 2.4, c)); }],
    [1.3, () => { K.hug = 1; c.pose = 1; play(c.an, 'ready', .8, .1, 1); TL.say('sis', 'shh', { pri: 3, sec: 1.4 }); }], [3.6, () => { K.hug = 0; c.pose = 0; c.tx = T.x + 16; c.sp = 9; c.out = 3; TL.say('sis', 'o5g', { pri: 3, sec: 2.2 }); }],
    [.7, () => { c.pose = 0; c.tx = T.x + 16; c.sp = 9; c.out = 1.6; TL.kidsOn('tree'); TL.burst(10, h, 'danji'); }]];
  M.fin = () => { if (!c || !c.out) delete TL.cast.tg; if (TL.kids.at !== 'tree') TL.kidsOn('tree'); };
};
// 5장 끝: 내려온 줄을 잡고 올라간다
SCN.e_p5 = (M, h) => {
  const T = TL.near1('tree', h, 0, -3.6, 5, 13), K = TL.kids ? TL.kidFree() : TL.kidFree(T.x, T.z), o = M.o = TL.ropeAt || { x: T.x + 3.6, z: T.z + 2.4 }; TL.dl.rope = { kind: 'rope', x: o.x, z: o.z, s: 1, k: 1 }; M.v = { x: o.x, z: o.z, y: 3 };
  M.B = [[1.05, () => { TL.kidGo('sis', o.x + .28, o.z + .02, 7, 2.6, 4); TL.kidGo('bro', o.x - .3, o.z + .04, 7, 1.2, 4); sfx('throw'); }], [1.7, () => { TL.say('sis', 'e5u', { pri: 3, sec: 1.7 }); TL.kidGo('sis', o.x + .28, o.z + .02, 2, 12, 5); TL.kidGo('bro', o.x - .3, o.z + .04, 2, 10.6, 5); sfx('climb'); }]];
};
// 6장: 줄을 잡은 오누이가 수수밭 위로 떠오르고, 바람이 문장을 쓸어 간다
SCN.o_p6 = (M, h) => {
  const X = h.x + 3, z = h.z - .5, K = TL.kidFree(X, z); TL.dl.rope = { kind: 'rope', x: X, z, s: 1, k: 1 }; W.clr.push({ x: X, z, r: 2.4 }); M.v = { x: X - .5, z, y: 3.4 }; for (const [k, dx, y] of [['sis', .28, 1.7], ['bro', -.3, .3]]) Object.assign(K[k], { x: X + dx, z: z + .03, by: y, y, gx: X + dx, gz: z + .03, gy: y });
  M.B = [
    [2.3, () => { TL.kidGo('sis', X + .28, z + .03, 2, 4, .9); TL.kidGo('bro', X - .3, z + .03, 2, 2.6, .9); M.after(.9, () => TL.say('sis', 'o6a', { pri: 3, sec: 2.6 })); }],
    [1.5, () => { TL.kidGo('sis', X + .28, z + .03, 2, 16, 6); TL.kidGo('bro', X - .3, z + .03, 2, 14.6, 6); sfx('climb'); }],
    [1.6, () => { TL.dlOff('rope'); TL.wind = 1; sfx('gust'); TL.tail = { t: W.t, x: h.x + 7, z: h.z - 3.2 }; TL.scatter(); }], [2.6, () => TL.voice('kid', 'o6g', 2.6)],
    [.7, () => TL.burst(11, h, 'susu', 7.8)]];
  M.fin = () => { TL.dlOff('rope'); TL.kids = null; };
};
// 6장 끝, 마지막 싸움 앞의 대화는 duet.js 에 있다
