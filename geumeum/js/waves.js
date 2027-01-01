// 적이 나오는 패턴 열 가지와 장마다 화면에 늘 있어야 할 최소 수. pageact.js 다음에 불러온다
// 수와 빠르기는 DB.raid, 어느 장에 어떤 난이도에서 나오는지는 DB.rule.wave.tab 에 있고 스튜디오의 ‘적 나오기’ 방에서 고친다
Object.assign(DEF.rule, { wave: {
  name: '적 나오기', first: 9, gap: 17, rest: 5, low: 10, all: 200, xp: .55, fill: 20, fxp: .16, pace: 1.3,
  tab: {
    p1: { d1: ['tide', 'tail'], d2: ['kka'], d3: ['ring'] }, p2: { d1: ['kka', 'cart'], d2: ['ring'], d3: ['brute2'] }, p3: { d1: ['ring'], d2: ['brute'], d3: ['puff'] },
    p4r: { d1: ['roll', 'brute'], d2: ['puff'], d3: ['roll2'] }, p4m: { d1: ['roll', 'brute'], d2: ['puff'], d3: ['roll2'] }, p5: { d1: ['kka3', 'cart'], d2: ['tail2'], d3: ['ring+kka'] }, p6: { d1: ['fence', 'leaf'], d2: ['ring'], d3: ['ring2'] },
  } } });
DEF.raid = {
  tide: { name: '밀물', icon: 'raid', n: 26, sp: 2.4, hp: .8, warn: 1, len: 5, t: '한쪽에서 물결처럼 우르르 밀려온다', say: '밀물처럼 몰려온다!' },
  kka: { name: '까치 떼', icon: 'raid', n: 58, sp: 14, hp: 1, warn: 1, len: 9, r: 5.6, t: '도우러 온 반가운 새들. 하늘을 덮고 지나가며 적을 쓸어 내고 글자를 떨어뜨린다. 소녀는 다치지 않는다', say: '까치가 도와주러 왔다!' },
  kkb: { name: '심술까치 떼', icon: 'raid', n: 44, sp: 12.5, hp: 1, warn: 1.5, len: 9, r: 3.6, t: '어려움부터 까치 대신 올 때가 있다. 보랏빛 그림자가 지나갈 길을 먼저 보여 준다. 길에서 비키면 된다', say: '심술까치 떼다! 그림자 길에서 비키자' },
  ring: { name: '강강술래', icon: 'raid', n: 20, sp: 4, hp: 1.3, warn: .9, len: 11, r: 7, r1: 2, t: '손을 잡고 돌면서 조여 온다. 한쪽을 뚫으면 흩어진다', say: '강강술래! 조여 오기 전에 뚫고 나가자' },
  fence: { name: '수수 담장', icon: 'raid', n: 13, sp: 2.5, hp: 1.5, warn: 1.1, len: 13, r: 3.4, t: '양쪽에서 담장이 뒤뚱뒤뚱 다가온다. 반딧불이가 나는 빈 길로 빠져나가면 글자를 준다', say: '수수가 양쪽에서 밀려온다! 빈 데로 빠져나가자' },
  roll: { name: '구르는 단지', icon: 'raid', n: 4, sp: 9.5, hp: 1, warn: 1.2, len: 8, r: 2.5, t: '길이 먼저 보이고 단지가 데굴데굴 굴러온다', say: '단지가 굴러온다! 길에서 비키자' },
  tail: { name: '꼬리잡기', icon: 'raid', n: 13, sp: 2.7, hp: 4, warn: .8, len: 17, t: '허리를 잡고 뱀처럼 따라온다. 맨 앞을 잡으면 흩어져 멍해진다', say: '꼬리잡기! 맨 앞을 잡으면 흩어진다' },
  cart: { name: '떡 행렬', icon: 'chest', n: 7, sp: 1.9, hp: 7, warn: .8, len: 24, r: 5, t: '덤비지 않고 지나간다. 가기 전에 광주리를 잡으면 보물 궤를 준다', say: '떡 행렬이다! 쫓아가 잡으면 보물 궤' },
  brute: { name: '덩치와 졸개', icon: 'cap', n: 12, sp: .8, hp: 15, warn: .8, len: 40, r: 2.1, t: '단단한 덩치를 졸개들이 둘러싸고 온다', say: '덩치가 졸개를 거느리고 온다' },
  puff: { name: '심술보', icon: 'raid', n: 5, sp: 3.7, hp: 1.1, warn: .8, len: 18, r: 2.1, t: '쫓아와 부풀다가 팡 터진다. 다른 적도 다친다', say: '심술보다! 부풀면 달아나자' },
  leaf: { name: '숨은 잎', icon: 'raid', n: 9, sp: 1, hp: .9, warn: 1.1, len: 3, r: .95, t: '잎이 먼저 흔들리고 그 자리에서 솟아난다', say: '잎이 흔들린다! 뭔가 솟아난다' },
};
for (const [id, a, b] of [['p1', 15, 25], ['p2', 30, 40], ['p3', 35, 45], ['p4r', 45, 55], ['p4m', 45, 55], ['p5', 50, 65], ['p6', 60, 80]]) { const P = DEF.stages.t1.pages.find(p => p.id === id); if (P) P.min = [a, b]; }
// 새 떼가 지나갈 때 흩날리는 깃털과, 떠밀릴 때의 바람 한 줄기
Object.assign(DEF.vfx, {
  fkfall: { name: '까치 깃털', g: '동화', dur: 2, layers: [{ art: 'feather', cnt: 1, life: 1.9, lifeR: .3, y: 5, r: .6, sp: .8, vy: -2.2, s0: .5, s1: .42, rotR: 180, spin: 90, dis: .2, c0: '#3a3c6e', c1: '#20224a' }] },
  gust1: { name: '떠미는 바람', g: '동화', dur: .5, layers: [{ art: 'puff', cnt: 1, life: .45, y: .2, r: .7, sp: 1.6, s0: .4, s1: 1, c0: '#e8ecff', c1: '#c8d0f4', a: .3, dis: .3 }] },
});
DB = clone(DEF);

const WV = {
  on: [], cd: 9, used: [], last: '', fl: 0,
  reset(cd) { WV.on = []; WV.cd = cd === undefined ? DB.rule.wave.first : cd; WV.used = []; WV.fl = 0; WV.p1 = WV.p2 = 0; },
  dn: () => GM.night ? Math.min(3, 1 + (TL.P.nt >> 1)) : +String((GM.o && GM.o.diff) || 'd1').slice(1) || 1,
  // 이 장, 이 난이도에서 나올 수 있는 것. 첫째는 꼭 나온다
  list(pid, n) { if (TL.P && TL.P.tab) return TL.P.tab; const T = DB.rule.wave.tab[pid] || {}, L = []; for (let i = 1; i <= n; i++) L.push(...(T['d' + i] || [])); return L; },
  room() { return Math.max(0, DB.rule.wave.all - W.en.length); },
  busy() { return WV.on.length > 0; },
  seen(h) { let n = 0; const E = GM.ext; for (const e of W.en) if (!e.big && !e.dead && !e.gone && Math.abs(e.x - h.x) < E.x * 1.12 && e.z - h.z > -E.t - 1.2 && e.z - h.z < E.b + 1.2) n++; return n; },

  // ── 언제 무엇이 나오나: 장마다 하나는 꼭, 나머지는 뽑아서. 이야기 장면과 겹치지 않게 비켜 준다
  plan(dt, h) {
    const R = DB.rule.wave, n = WV.dn(), P = TL.P; if (GM.df.trick && WV.pest(h, P)) return; if (WV.on.length && n < 3) return; if (WV.on.length > 1) return; if ((WV.cd -= dt) > 0) return; const E = P.ev[TL.ei], left = ((E ? E[0] : 1) - TL.k) * P.len; if (TL.tg || TL.duel || TL.st || TL.anvil || TL.soft < 1 || TL.seq.length || GM.ask || left < 6) { WV.cd = 1.5; return; }
    if (n < 3 && h.hp <= 1 && h.mhp > 1 && !WV.held) { WV.held = 1; WV.cd = R.low; return; } WV.held = 0; const L = WV.list(P.id, n); if (!L.length) { WV.cd = 9; return; } let q = L.filter(k => !WV.used.includes(k)); if (!q.length) q = L.filter(k => k !== WV.last && !/cart/.test(k)); if (!q.length) q = L.filter(k => !/cart/.test(k)); if (!q.length) { WV.cd = 9; return; } const id = !WV.used.length ? L[0] : q[Math.floor(rr() * q.length)]; WV.used.push(id); WV.last = id; WV.start(WV.side(id)); WV.cd = R.gap * [1, .85, .7][n - 1] * (GM.night ? DB.rule.night.gap[P.nt] : 1);
  },
  // 지옥에서만: 장마다 한 번 방해하러 오고, 한 번 낙서한다
  pest(h, P) { const E = P.ev[TL.ei], left = ((E ? E[0] : 1) - TL.k) * P.len, ok = !TL.tg && !TL.duel && !TL.st && !TL.anvil && !TL.scrib && TL.soft >= 1 && !TL.seq.length && !GM.ask && !WV.on.length && TL.quiet <= 0; if (!ok) return 0; if (!WV.p1 && TL.k > .14 && left > 7) { WV.p1 = 1; WV.start('tora'); return 1; } if (!WV.p2 && TL.k > .34 && left > 3) { WV.p2 = 1; TL.scribOn(h); return 1; } return 0; },
  // 'kka3' 은 까치 떼 세 번, 'ring+kka' 는 둘을 함께
  start(id) { id.split('+').forEach((q, i) => { const m = /^([a-z]+)(\d*)$/.exec(q), P = m && DB.raid[m[1]]; if (!P) return; const w = { id: m[1], P, m: +m[2] || 1, t: i ? -3 : 0, E: [], st: 0, a: rr() * TAU, h0: 0 }; const say = TL.RT && TL.RT[m[1]] || P.say; if (!i && say) { if (!WV.heard(w.id)) W.msg = { text: say, t: 2.6 }; GM.tell('raid', w); } if (WV[w.id].warn) WV[w.id].warn(w, W.hero); WV.on.push(w); (GM.did.raid = GM.did.raid || []).push(m[1]); }); },
  step(dt, h) { if (!WV.on.length) return; for (const w of [...WV.on]) { w.t += dt; if (w.t < 0) continue; const K = WV[w.id]; if (!w.st && w.t >= w.P.warn) { w.st = 1; K.go(w, h); } if (w.st && K.step) K.step(w, dt, h); if (w.st && (w.end || w.t > w.P.warn + w.P.len || !w.more && !w.E.some(WV.live))) WV.off(w); } },
  heard: () => 0,
  live: e => !e.dead && !e.gone,
  // 패턴이 끝나면 저마다 보통 적으로 돌아간다. 떡 행렬만 그대로 달아난다
  off(w) { const i = WV.on.indexOf(w); if (i < 0) return; WV.on.splice(i, 1); for (const e of w.E) if (e.wv === w) { e.wv = e.wf = null; e.an.lnv = 0; if (w.id === 'cart' && WV.live(e)) { e.wv = 1; e.wf = (q, dt) => { if ((q.run2 = (q.run2 || 0) + dt) > 2.4) q.gone = 1; return [Math.cos(w.a) * 6, Math.sin(w.a) * 6]; }; } } if (WV[w.id].off) WV[w.id].off(w); WV.cd = Math.max(WV.cd, DB.rule.wave.rest); },
  free() { for (const w of [...WV.on]) WV.off(w); },
  add(w, id, x, z, o) { if (!WV.room()) return null; const e = TL.one(id, x, z, { hp: w.P.hp, ...o }); if (!e) return null; e.xp = (e.xp || 1) * DB.rule.wave.xp; e.wv = w; e.wi = w.E.length; w.E.push(e); return e; },
  to(e, x, z, v) { const dx = x - e.x, dz = z - e.z, d = hyp(dx, dz) || 1, q = Math.min(v, d * 7); return [dx / d * q, dz / d * q]; },
  R() { return hyp(GM.ext.xt, Math.max(GM.ext.t, GM.ext.b)) * .86 + 1; },
  // 그 방향으로 화면 끝까지의 거리. 예고가 끝나면 곧바로 화면에 들어오게
  edge(a) { const c = Math.abs(Math.cos(a)), s = Math.sin(a), E = GM.ext; return Math.min(E.xt / Math.max(.05, c), (s > 0 ? E.t : E.b) / Math.max(.05, Math.abs(s))) + 1; },
  // 바닥에 미리 보이는 길과 자리. 봇과 말풍선도 이것을 보고 비킨다
  who: { d: { name: '적 떼', r: .5 }, x: 0, z: 0 },
  lane(name, x, z, dir, len, hw, warn) { return mkZone(Object.assign({}, WV.who, { d: { name, r: .5 } }), null, { k: 'zone', sh: 'line' }, { x, z, dir, len, hw, warn, show: 1 }); },
  shove(e, a, p, dmg) { for (const o of W.en) { if (o.big || o.dead || o.wv || o === e || hyp(o.x - e.x, o.z - e.z) > e.d.r + o.d.r + .25) continue; const s = Math.sign((o.x - e.x) * -Math.sin(a) + (o.z - e.z) * Math.cos(a)) || 1; o.kx = Math.cos(a) * p * .5 - Math.sin(a) * s * p; o.kz = Math.sin(a) * p * .5 + Math.cos(a) * s * p; if (dmg && !(o.wh > W.t)) { o.wh = W.t + .5; hitEn(o, dmg * W.mod.pow, Math.cos(a), Math.sin(a), 6, 'hit_s', 'item'); } } },

  // ── 밀물: 한쪽 끝에서 여러 줄로 밀려와 지나가며 흩어진다
  tide: {
    warn(w, h) { const v = hyp(h.vx, h.vz) > .8; w.s = v && rr() < .7 ? (Math.abs(h.vx) > Math.abs(h.vz) ? (h.vx > 0 ? 1 : 3) : h.vz > 0 ? 2 : 0) : Math.floor(rr() * 4); w.a = [Math.PI / 2, Math.PI, -Math.PI / 2, 0][w.s]; sfx('rush'); },
    go(w, h) { const E = GM.ext, n = Math.min(w.P.n, WV.room()), side = w.s % 2, W2 = side ? (E.t + E.b) * .92 : E.x * 1.7, D = [E.t, E.x, E.b, E.x][w.s], c = Math.cos(w.a), s = Math.sin(w.a), per = Math.ceil(n / 3); for (let i = 0; i < n; i++) { const row = Math.floor(i / per), u = ((i % per + (row % 2) * .5 + .25) / per - .5) * W2, b = D + .5 + row * 1.25 + rr() * .3, e = WV.add(w, TL.mix(.2) === 'susu' ? 'susu' : 'song', h.x - c * b - s * u, h.z - s * b + c * u + (side ? (E.b - E.t) / 2 : 0)); if (e) { e.u = rr() * 6; e.pace = w.P.sp / (e.d.speed * (e.spd || 1)); e.wf = (q, dt) => { const k = w.P.sp * (1 + .12 * Math.sin(W.t * 3 + q.u)); return [c * k - s * Math.sin(W.t * 2 + q.u) * .5, s * k + c * Math.sin(W.t * 2 + q.u) * .5]; }; } } },
    step(w, dt, h) { const c = Math.cos(w.a), s = Math.sin(w.a); for (const e of w.E) if (e.wf && (e.x - h.x) * c + (e.z - h.z) * s > -.4) { e.wf = e.wv = null; } if (!w.E.some(e => e.wv === w && WV.live(e))) w.end = 1; },
    draw(w, t) { if (w.st) return; const h = W.hero, E = GM.ext, k = clamp(w.t / w.P.warn, 0, 1), c = Math.cos(w.a), s = Math.sin(w.a), D = [E.t, E.x, E.b, E.x][w.s] * .86, L = w.s % 2 ? E.t + E.b : E.x * 1.8; for (let i = 0; i < 13; i++) { const u = (i / 12 - .5) * L, q = (t * 1.6 + i * .37) % 1, b = D - q * 2.2, x = h.x - c * b - s * u, z = h.z - s * b + c * u; put('under', 'streak', x, .05, z, 2.4, .5, { m: 1, rot: -w.a, add: 1, c: [1, .72, .5], a: .75 * k * Math.sin(q * Math.PI) }); } if (Math.random() < .4) { const u = (Math.random() - .5) * L; fx('step', h.x - c * D - s * u, 0, h.z - s * D + c * u, { s: 2 }); } },
  },
  // ── 까치 떼: 그림자가 먼저 땅을 스치고, 바로 뒤에 하늘을 덮은 떼가 지나간다. 적을 쓸어 내고 글자를 떨어뜨린다.
  // 까치는 반가운 새라 소녀는 다치지 않고 떠밀리기만 한다. 어려움부터는 몇 마리가 남아 덤빈다
  kka: {
    aim(w, h) { const a = w.a = w.k ? w.a + 2 + rr() * 1.4 : rr() * TAU, n = w.P.n; w.k = (w.k || 0) + 1; w.c = 0; w.co = Math.cos(a); w.si = Math.sin(a); w.ox = h.x + h.vx * .35; w.oz = h.z + h.vz * .35; w.R = WV.edge(a) + 1.5; w.go1 = 0; w.d = 0; w.dr = 0; w.an = w.an || [0, 1, 2, 3].map(i => { const q = newAnim(TL.FLOCK || 'kkachi', '', 'walk'); q.t = i * .11; if (this.bad) q.face = 'm'; return q; });
      w.B = Array.from({ length: n }, (_, i) => { const v = i / n; return { u: (rr() + rr() - 1) * w.P.r * (.55 + v * .5), b: v * 10 + rr() * 1.8, y: 1.1 + rr() * 2.6, s: 1.25 + rr() * .55, sp: .95 + rr() * .1, g: i % 4, ph: rr() * 6 }; }).sort((p, q) => p.y - q.y); sfx(this.bad ? 'flockb' : 'flock'); if (this.bad) WV.lane(TL.FLKN || w.P.name, w.ox - w.co * w.R, w.oz - w.si * w.R, a, w.R * 2 + 2, w.P.r - .5, w.P.warn + w.R / w.P.sp); if (w.k === 1) TL.after(.5, () => { if (!TL.mv) WV.kkSay(this.bad ? 'kkb' : 'kka', { pri: 2, sec: 2, at: W.hero }); }); },
    warn(w, h) { this.aim(w, h); w.more = 1; },
    go(w) { w.go1 = 1; w.d = 0; sfx('gust'); sfx(this.bad ? 'flockb' : 'flock'); },
    step(w, dt, h) {
      for (const q of w.an) { q.ft = q.f = w.co < 0 ? -1 : 1; tick(q, dt, 0, 0, 0); } w.d += w.P.sp * dt; const f = w.d - w.R, pos = o => [(o.x - w.ox) * w.co + (o.z - w.oz) * w.si, -(o.x - w.ox) * w.si + (o.z - w.oz) * w.co], hw = w.P.r + .4;
      if (!this.bad) for (const o of W.en) { if (o.big || o.dead || o.gone || (o.fkT || 0) > W.t) continue; const [k, u] = pos(o); if (Math.abs(u) > hw || k > f || k < f - 11) continue; o.fkT = W.t + 1.6; const s = Math.sign(u) || 1; o.kx = w.co * 15 - w.si * s * 5; o.kz = w.si * 15 + w.co * s * 5; hitEn(o, w.P.hp * 26 * W.mod.pow, w.co, w.si, 10, 'hit_s', 'item'); if (rr() < .3) fx('paperrip', o.x, .6, o.z, { s: .5 }); }
      const [k, u] = pos(h); if (this.bad) this.touch(w, h, k, u, f); if (Math.abs(u) < hw && k < f && k > f - 11 && !h.roll) { h.x += w.co * 2.1 * dt; h.z += w.si * 2.1 * dt; if (!w.ph) { w.ph = 1; punch(h.an, 7, (w.co < 0 ? -1 : 1) * 260); } if (Math.random() < .4) fx('gust1', h.x, .6, h.z, {}); }
      if (!this.bad && GM.drop && f > -w.R * .55 && f < w.R * .6 && (w.dr -= dt) <= 0) { w.dr = .1; const v = (rr() - .5) * w.P.r * 1.5; GM.drop(w.ox + w.co * f - w.si * v, w.oz + w.si * f + w.co * v, GM.need / 90, 1); }
      if (w.d < w.R * 2 + 14) return; if (w.k < w.m) { this.aim(w, h); w.t = 0; w.st = 0; w.ph = 0; return; } w.more = 0; w.end = 1; const n = this.bad ? [3, 4, 7][WV.dn() - 1] || 0 : 0; for (let i = 0; i < n; i++) { const v = (i - (n - 1) / 2) * 1.1; TL.one('kkachi', w.ox + w.co * w.R * .8 - w.si * v, w.oz + w.si * w.R * .8 + w.co * v); }
    },
    draw(w, t) {
      const bad = this.bad, c = w.co, s = w.si, R = w.R, up = Math.cos(VIEW.pitch), dn = Math.sin(VIEW.pitch), one = (B, d, a, bird) => { const f = d * B.sp - R - B.b, u = B.u + Math.sin(t * 2.2 + B.ph) * .35; if (f < -R - 1 || f > R + 3) return; const x = w.ox + c * f - s * u, z = w.oz + s * f + c * u, y = B.y + Math.sin(t * 5 + B.ph) * .18; put('under', 'disc', x + .5, .05, z + .3, B.s * .95, B.s * .5, { m: 1, c: bad ? [.26, .06, .36] : [.05, .12, .24], a: bad ? a * 1.25 : a }); if (bird) drawAnim('over', w.an[B.g], x, y * up, z - y * dn, B.s, bad ? { lit: .5, k: z, c: [.86, .62, 1] } : { lit: .9, k: z, c: [1, 1, .94] }); if (bird && !bad && B.g === 0) put('over', 'glow', x, y * up, z - y * dn, B.s * 1.3, B.s * 1.1, { m: 2, add: 1, c: [1, .88, .5], a: .3 }); };
      if (!w.go1) { const k = clamp(w.t / w.P.warn, 0, 1); for (const B of w.B) one(B, k * (R * 2 + 10), .34 * Math.min(1, k * 3), 0); if (Math.random() < .3) fx('fkfall', w.ox + (Math.random() - .5) * 12, 0, w.oz + (Math.random() - .5) * 8, {}); return; }
      for (const B of w.B) one(B, w.d, .4, 1); if (Math.random() < .5) fx('fkfall', w.ox + c * (w.d - R - 3) + (Math.random() - .5) * 6, 0, w.oz + s * (w.d - R - 3) + (Math.random() - .5) * 6, {});
    },
  },
  // ── 강강술래: 손을 잡고 돌면서 조여 온다. 셋 가운데 하나가 쓰러지거나 밖으로 나가면 흩어진다
  ring: {
    warn(w, h) { w.x = h.x; w.z = h.z; w.r = w.P.r * GM.cr; sfx('chime'); },
    go(w, h) { w.x = h.x; w.z = h.z; for (let q = 0; q < w.m; q++) { const n = Math.min(w.P.n + q * 6, WV.room()); for (let i = 0; i < n; i++) { const a = i / n * TAU, R = w.r + q * 2.3 + 1.4, e = WV.add(w, 'song', w.x + Math.cos(a) * R, w.z + Math.sin(a) * R); if (e) { e.q = q; e.a0 = a; e.born = e.bt = .5; e.nx = null; e.wf = () => { const k = e.a0 + w.rot * (q ? -1 : 1), r = w.r + q * 2.3; return WV.to(e, w.x + Math.cos(k) * r, w.z + Math.sin(k) * r, 7); }; } } } w.n0 = w.E.length; w.rot = 0; w.sg = 2.4; },
    step(w, dt, h) { const P = w.P, k = clamp((w.t - P.warn - 1.2) / (P.len - 3), 0, 1), d = hyp(h.x - w.x, h.z - w.z) || 1; w.r = lerp(P.r, P.r1, k) * GM.cr; w.rot += dt * P.sp / Math.max(3, w.r) * .62; const v = Math.min(d, 1 * dt); w.x += (h.x - w.x) / d * v; w.z += (h.z - w.z) / d * v; const L = w.E.filter(WV.live); if ((w.sg -= dt) <= 0 && L.length) { w.sg = 2.6; const e = L.reduce((a, b) => b.x < a.x ? b : a), T = ['강강술래~', '손 놓지 마!', '빙글빙글~']; GM.tell('voice', { who: 'song', text: (TL.SING || T)[w.sn = ((w.sn || 0) + 1) % 3], t: 1.7, at: e, low: 1 }); sfx('chime'); } if (L.length < w.n0 * .66 || d > w.r + 2.4 * w.m) { w.end = 1; if (L.length) { W.msg = { text: '손을 놓쳤다! 와르르 흩어진다', t: 1.5, good: 1 }; for (const e of L) { const x = e.x - w.x, z = e.z - w.z, q = hyp(x, z) || 1; e.kx = x / q * 9; e.kz = z / q * 9; } } } },
    draw(w, t) { if (!w.st) { const k = clamp(w.t / w.P.warn, 0, 1); tele({ sh: 4, x: w.x, z: w.z, r: w.r, hw: .07, a: .9 * k, c: [1, .76, .42] }); return; } for (let q = 0; q < w.m; q++) { const L = w.E.filter(e => e.q === q); for (let i = 0; i < L.length; i++) { const a = L[i], b = L[(i + 1) % L.length]; if (!WV.live(a) || !WV.live(b) || hyp(a.x - b.x, a.z - b.z) > 3.4) continue; const y = .62 + Math.sin(t * 6 + i) * .06; SK.bar('stand', 'streak', a.x, y, a.z, b.x, y, b.z, .3, { c: [1, .9, .82], a: .95, k: 1.1 }); } } },
  },
  // ── 수수 담장: 왼쪽과 오른쪽에서 담장이 다가온다. 두 담장의 틈은 같은 높이에 있다
  fence: {
    warn(w, h) { w.x = h.x; w.z = h.z; w.g = (rr() - .5) * 6 * GM.cr; sfx('leaf'); },
    go(w, h) { const D = GM.ext.x + .8, n = w.P.n, st = 1.08; for (const s of [-1, 1]) for (let i = 0; i < n; i++) { const u = (i - (n - 1) / 2) * st; if (Math.abs(u - w.g) < w.P.r * GM.cr / 2) continue; const e = WV.add(w, 'susu', w.x + s * (D + Math.sin(i * .9) * .5), w.z + u); if (e) { e.u = u; e.sd = s; e.wf = () => { if ((e.x - w.x) * -s > D + 2) e.gone = 1; return [-s * w.P.sp, clamp((w.z + e.u + Math.sin(W.t * 2.2 + e.u) * .16 - e.z) * 4, -2, 2)]; }; } } },
    draw(w, t) { const k = clamp(w.t * 2, 0, 1) * clamp((w.P.len - w.t) * 1.4, 0, 1), L = GM.ext.x * 1.5; tele({ sh: 0, x: w.x, z: w.z + w.g, r: 1.3, p: 1, a: .3 * k, c: [.4, .62, .5] }); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const q = (t * .5 + i / 4) % 1; put('under', 'streak', w.x + s * L * (1 - q) * .8, .05, w.z + w.g, 3, .7, { m: 1, add: 1, c: JADE, a: .6 * k * Math.sin(q * Math.PI) }); } if (!w.st && Math.random() < .5) fx('leafpop', w.x + (Math.random() < .5 ? -1 : 1) * GM.ext.x * .92, .5, w.z + (Math.random() - .5) * 12, { s: .8 }); },
  },
  // ── 구르는 단지: 나란한 길 몇 줄로 데굴데굴. 부딪힌 다른 적도 다친다
  roll: {
    aim(w, h) { const n = w.P.n, R = WV.R(); w.k = (w.k || 0) + 1; w.a = w.k > 1 ? w.a + Math.PI / 2 : rr() * TAU; w.ox = h.x; w.oz = h.z; const c = Math.cos(w.a), s = Math.sin(w.a), g = w.P.r * GM.cr, o = (rr() - .5) * g, R0 = WV.edge(w.a); w.L = Array.from({ length: n }, (_, i) => { const u = (i - (n - 1) / 2) * g + o, x = w.ox - c * R0 - s * u, z = w.oz - s * R0 + c * u; WV.lane(DB.enemies[TL.as('danji')].name, x, z, w.a, R * 2, .62, w.P.warn + i * .12); return [x, z, i * .12]; }); sfx('jar'); }, draw(w, t) { if (w.st || !w.L) return; const k = clamp(w.t * 5, 0, 1), c = Math.cos(w.a), s = Math.sin(w.a), R = WV.R() * 2; for (const [x, z] of w.L) for (let i = 0; i < 9; i++) { const q = ((i / 9 + t * .42) % 1) * R; put('under', 'streak', x + c * q, .06, z + s * q, 2.1, .42, { m: 1, rot: -w.a, add: 1, c: [1, .74, .32], a: .55 * k * Math.sin(q / R * Math.PI) }); if (Math.random() < .02) fx('step', x + c * q, 0, z + s * q, { s: 1 }); } }, warn(w, h) { this.aim(w, h); w.more = w.m > 1 ? 1 : 0; },
    go(w) { const c = Math.cos(w.a), s = Math.sin(w.a), R = WV.R(), dir = c < 0 ? -1 : 1; for (const [x, z, dl] of w.L) { const e = WV.add(w, 'danji', x - c * dl * 9, z - s * dl * 9); if (e) { e.born = 0; e.o0 = [x, z]; e.rl = 0; e.wf = (q, dt) => { if (hyp(e.x - x, e.z - z) > R * 2 + 3) e.gone = 1; e.rl += dir * 620 * dt; e.an.ln = e.rl % 360; e.an.lnv = 0; if (Math.random() < .3) fx('step', e.x, 0, e.z, { s: 1.4 }); return [c * w.P.sp, s * w.P.sp]; }; } } sfx('slam'); },
    step(w, dt, h) { for (const e of w.E) if (WV.live(e) && e.wv === w) WV.shove(e, Math.atan2(e.vz, e.vx), 7, 14); if (w.more && w.t > w.P.warn + 1.1) { this.aim(w, h); w.t = 0; w.st = 0; w.more = 0; } },
  },
  // ── 꼬리잡기: 맨 앞이 구불구불 쫓아오고 나머지는 앞 적이 지나간 길을 따라온다
  tail: {
    go(w, h) { w.L = []; for (let q = 0; q < w.m; q++) { const [x, z] = GM.rim(), a = Math.atan2(h.z - z, h.x - x), H = [], n = Math.min(w.P.n, WV.room() - 1), L = { H, a, x, z, E: [] }; for (let i = 0; i <= n; i++) { const e = WV.add(w, 'song', x - Math.cos(a) * i * .72, z - Math.sin(a) * i * .72, i ? { hp: .8 } : { s: 1.45 }); if (!e) break; e.pace = w.P.sp / (e.d.speed * (e.spd || 1)); L.E.push(e); if (!i) { L.h = e; e.tint = [1, .86, .5]; e.hd = 1; e.wf = (o, dt) => { const v = w.P.sp, t = Math.atan2(h.z - e.z, h.x - e.x) + Math.sin(W.t * 1.9 + q * 2) * .75; L.a += clamp(angd(L.a, t), -dt * 1.9, dt * 1.9); H.unshift([e.x, e.z]); if (H.length > 900) H.pop(); return [Math.cos(L.a) * v, Math.sin(L.a) * v]; }; } else e.wf = () => { let d = i * .72, p = [L.h.x, L.h.z]; for (const o of H) { const s = hyp(o[0] - p[0], o[1] - p[1]); if (s >= d) { const k = d / (s || 1); return WV.to(e, p[0] + (o[0] - p[0]) * k, p[1] + (o[1] - p[1]) * k, 7); } d -= s; p = o; } return WV.to(e, p[0] - Math.cos(a) * d, p[1] - Math.sin(a) * d, 7); }; } w.L.push(L); } },
    step(w) { for (const L of w.L) if (!L.cut && L.h && !WV.live(L.h)) { L.cut = 1; let n = 0; for (const e of L.E) if (WV.live(e)) { e.wf = e.wv = null; e.st = 'stun'; e.stT = 2.6; e.open = { t: 2.6, mul: 1.6 }; e.kx = (rr() - .5) * 9; e.kz = (rr() - .5) * 9; n++; } if (n) { W.msg = { text: '꼬리가 끊겼다! 멍해진 틈에 쓸어버리자', t: 1.8, good: 1 }; sfx('pop'); } } if (w.L.every(L => L.cut)) w.end = 1; },
    draw(w, t) { if (w.L) for (const L of w.L) { if (L.cut) continue; const e = L.h; put('under', 'ring', e.x, .05, e.z, 2.3, 2.3, { m: 1, add: 1, c: [1, .84, .4], a: .7 + .3 * Math.sin(t * 7) }); for (let i = 1; i < L.E.length; i++) { const a = L.E[i - 1], b = L.E[i]; if (WV.live(a) && WV.live(b) && hyp(a.x - b.x, a.z - b.z) < 1.7) SK.bar('stand', 'streak', a.x, .5, a.z, b.x, .5, b.z, .26, { c: [1, .9, .82], a: .9, k: 1.1 }); } } },
  },
  // ── 떡 행렬: 덤비지 않고 지나간다. 큰 광주리를 잡으면 보물 궤
  cart: {
    go(w, h) { const R = WV.R(), f = rr() < .5 ? 0 : Math.PI, a = w.a = f + (rr() - .5) * .3, up = rr() < .5 ? -1 : 1, c = Math.cos(a), s = Math.sin(a), n = w.P.n, mid = n >> 1, x0 = h.x - c * R, z0 = h.z - s * R + up * w.P.r * GM.cr * .8; for (let i = 0; i <= n; i++) { const m = i === mid, b = i * 1.15 + (i > mid ? .6 : i === mid ? .3 : 0), e = WV.add(w, m ? 'gwang' : 'song', x0 - c * b, z0 - s * b, m ? { s: 1.55 } : { hp: 1.2 }); if (!e) continue; e.soft = 1; if (m) { w.c = e; e.tint = [1, .92, .62]; } e.wf = () => { const k = (e.x - x0) * c + (e.z - z0) * s; if (k > R * 2 + 4) { e.gone = 1; if (e === w.c) w.lost = 1; } return [c * w.P.sp, s * w.P.sp + Math.sin(W.t * 3 + i) * .12]; }; } sfx('horn'); },
    step(w) { const e = w.c; if (!e || w.got) return; if (e.dead) { w.got = 1; w.end = 1; GM.items.push({ k: 'chest', x: e.x, z: e.z, t: -.4, n: 1 }); fx('luck_break', e.x, 0, e.z); sfx('luck'); W.msg = { text: (TL.CART || ['떡 광주리를 잡았다! 보물 궤다'])[0], t: 2, good: 1 }; GM.did.cart = (GM.did.cart || 0) + 1; } else if (w.lost) { w.end = 1; W.msg = { text: (TL.CART || [0, '떡 행렬이 가 버렸다'])[1], t: 1.5 }; } },
    draw(w, t) { const e = w.c; if (!e || !WV.live(e)) return; put('under', 'rune', e.x, .04, e.z, 3, 3, { m: 1, rot: t, add: 1, c: [1, .82, .4], a: .7 }); lights.push({ x: e.x, z: e.z, r: 4, p: .7, c: [1, .84, .5] }); },
  },
  // ── 덩치와 졸개: 큰 송편 하나를 졸개들이 빙 둘러 지킨다
  brute: {
    go(w, h) { w.B = []; for (let q = 0; q < w.m; q++) { const [x, z] = GM.rim(), b = WV.add(w, 'song', x, z, { s: 2.5 }); if (!b) return; b.d = Object.assign({}, b.d, { r: b.d.r * 2.1, wt: 7, name: '덩치 ' + b.d.name.split(' ').pop() }); b.xp *= 14; b.wv = null; b.wf = null; b.spd = (b.spd || 1) * w.P.sp; b.tint = [1, .78, .66]; w.B.push(b); const n = Math.min(w.P.n, WV.room()); for (let i = 0; i < n; i++) { const a = i / n * TAU, e = WV.add(w, 'song', x + Math.cos(a) * w.P.r, z + Math.sin(a) * w.P.r, { hp: .8, s: .86 }); if (e) e.wf = () => { const k = a + W.t * 1.2; return WV.to(e, b.x + Math.cos(k) * w.P.r, b.z + Math.sin(k) * w.P.r, 5); }; if (e) e.bo = b; } } sfx('cap_in'); },
    step(w) { for (const b of w.B || []) if (!WV.live(b) && !b.fell) { b.fell = 1; fx('ttkpop', b.x, .6, b.z, { s: 1.6 }); if (GM.coin) for (let i = 0; i < 3; i++) GM.coin(b.x, b.z, 1); for (const e of w.E) if (e.bo === b && e.wf) { e.wf = e.wv = null; const x = e.x - b.x, z = e.z - b.z, q = hyp(x, z) || 1; e.kx = x / q * 8; e.kz = z / q * 8; } } if (!(w.B || []).some(WV.live)) w.end = 1; },
  },
  // ── 심술보: 달려와서 부풀다가 터진다. 터질 때 다른 적도 크게 다친다
  puff: {
    go(w, h) { w.lf = w.P.n; w.nx = 0; w.more = 1; },
    step(w, dt, h) {
      if (w.lf > 0 && (w.nx -= dt) <= 0) { w.nx = .9; w.lf--; const [x, z] = GM.rim(), e = WV.add(w, 'song', x, z, { s: 1.12 }); if (e) { e.tint = [.78, .62, 1]; e.s0 = e.s; e.soft = 1; e.wf = () => e.fz ? [0, 0] : WV.to(e, h.x, h.z, w.P.sp * (.9 + .2 * Math.sin(W.t * 5 + e.wi))); } if (!w.lf) w.more = 0; }
      for (const e of w.E) { if (e.dn) continue; if (e.dead || e.gone) { e.dn = 1; if (e.dead) this.pop(e, w, .8); continue; } if (!e.fz && hyp(e.x - h.x, e.z - h.z) < 2.3) { e.fz = 1e-6; e.zn = mkZone(e, null, { k: 'zone', sh: 'circle', fx: 'slam', fs: .5 }, { x: e.x, z: e.z, r: w.P.r, warn: w.P.warn, act: .1, dmg: e.td || 1, why: { who: '심술보', pat: '팡 터짐' } }); sfx('warn'); } if (e.fz) { e.fz += dt; e.s = e.s0 * (1 + e.fz * .95) + Math.sin(W.t * 50) * .03; e.fl = Math.max(e.fl, .3 + .3 * Math.sin(W.t * 40)); if (e.fz >= w.P.warn) { e.dn = 1; this.pop(e, w, 1); e.gone = 1; } } } },
    pop(e, w, k) { fx('pop', e.x, .4, e.z, { s: 2.2 }); fx('topzap', e.x, 0, e.z, { s: 1.5 * k }); sfx('pop'); for (const o of [...W.en]) if (o !== e && !o.dead && !o.big && hyp(o.x - e.x, o.z - e.z) < (w.P.r + .5) * k) hitEn(o, 46 * W.mod.pow, o.x - e.x, o.z - e.z, 9, 'hit_s', 'item'); },
  },
  // ── 숨은 잎: 잎이 흔들린 자리에서 솟아난다
  leaf: {
    warn(w, h) { w.L = Array.from({ length: w.P.n }, (_, i) => { const a = i * 2.4 + w.a, d = i ? 2 + rr() * 3.8 : 0, x = h.x + h.vx * .5 * (i ? 0 : 1) + Math.cos(a) * d * 1.2 * GM.cr, z = h.z + h.vz * .5 * (i ? 0 : 1) + Math.sin(a) * d * GM.cr; mkZone(Object.assign({}, WV.who, { d: { name: '숨은 ' + DB.enemies[TL.as('susu')].name, r: .5 } }), null, { k: 'zone', sh: 'circle', fx: 'leafpop', fs: 1 }, { x, z, r: w.P.r, warn: w.P.warn, act: .1, dmg: GM.td, why: { who: '숨은 ' + DB.enemies[TL.as('susu')].name, pat: '솟아오르기' } }); return [x, z]; }); sfx('leaf'); },
    go(w) { w.L.forEach(([x, z], i) => { const e = WV.add(w, i % 3 ? 'song' : 'susu', x, z); if (e) { e.born = e.bt = .2; e.wv = e.wf = null; e.y = .8; e.up = 1; } }); w.end = 1; },
    draw(w, t) { if (!w.st) for (const [x, z] of w.L) { put('stand', 'ss_l', x + Math.sin(t * 40 + x) * .06, 0, z, .9, 1.2, { lit: 1, lean: Math.sin(t * 34 + z) * .25 }); put('stand', 'ss_l', x + .2, 0, z + .05, -.9, 1.1, { lit: 1, lean: Math.sin(t * 38 + x) * .25 }); if (Math.random() < .06) fx('leafpop', x, .3, z, { s: .4 }); } },
  },
  draw(t) { for (const w of WV.on) if (w.t >= 0 && WV[w.id].draw) WV[w.id].draw(w, t); },

  // ── 화면이 비지 않게: 정한 수보다 적으면 약한 적으로 얼른 채운다
  // 적의 걸음(rule.wave.pace)은 멀거나 가깝거나 늘 같다. 멀리서만 빠르면 덮치는 것처럼 느껴진다(사용자 소감)
  fill(dt, P, f, h) { if (!P.min || TL.st || h.hp <= 1 && WV.dn() < 3) return; const mn = lerp(P.min[0], P.min[1], f) * (TL.duel ? .3 : TL.tg ? .55 : 1) * TL.soft * (1 + SK.PM('scare')); let n = WV.seen(h); if (n >= mn || W.en.length > DB.rule.wave.all * .85) { WV.fl = 0; return; } WV.fl += dt * DB.rule.wave.fill; while (WV.fl >= 1 && n < mn) { WV.fl--; n++; const e = TL.one(rr() < .84 ? TL.S.base : TL.mix(f), ...GM.rim(), { hp: .9 }); if (e) { e.xp *= DB.rule.wave.fxp; e.spd *= 1.15; } } WV.fl = Math.min(WV.fl, 4); },
};
