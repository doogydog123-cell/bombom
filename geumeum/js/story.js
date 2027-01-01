// 동화 한 편의 판: 여섯 쪽을 차례로 되살린다. 문장이 다 써지면 책장이 넘어가고 다음 쪽이 일어선다.
// 떡메·솥뚜껑·참기름 단지·동아줄 같은 이야기 속 물건과, 되풀이해 나오는 호랑이를 여기서 움직인다
const NEXTP = { p1: () => 'p2', p2: () => 'p3', p3: () => TL.path.a === 'mine' ? 'p4m' : 'p4r', p4r: () => 'p5', p4m: () => 'p5', p5: () => 'p6',
  q1: () => 'q2', q2: () => 'q3', q3: () => TL.path.a === 'mine' ? 'q4m' : 'q4r', q4r: () => 'q5', q4m: () => 'q5', q5: () => 'q6' };
// 적이 저절로 나올 때 부르는 이름표. 장마다 as 에 다른 적을 적어 두면 그 적이 대신 나온다
const TALEX = {}; // 편마다 갈아 끼울 것. 둘째 편부터 story2.js 처럼 따로 둔다
const TL = {
  on: 0, gold0: 0, ropes: [], seq: [], cast: {}, jars: [], lids: [], path: {},
  // 지금 펼친 책. pre 는 그 편의 글 앞머리, WN 은 배역 이름을 그 편의 인물로 바꾸는 표
  tid: 't1', pre: 't1_', WN: {}, noSeal: 2, old0: null,
  useTale(id) { if (TL.old0) for (const k in TL.old0) TL[k] = TL.old0[k]; TL.old0 = {}; TL.tid = id; TL.pre = id + '_'; const X = TALEX[id]; if (X) for (const k in X) { TL.old0[k] = TL[k]; TL[k] = X[k]; } },
  as(id) { return TL.P && TL.P.as && TL.P.as[id] || id; },
  // 배역의 자리: 어머니 자리(mom)와 두 아이의 자리(bro, sis)
  start(S) { TL.useTale(S.book || 't1'); if (GM.night) NT.lay(); Object.assign(TL, { on: 1, S, mv: null, axe: null, ht: null, know: Object.assign({}, GM.know), dl: {}, trk: [], hides: [], scrib: null, path: {}, line: null, ln: 0, turn: null, seq: [], bs: null, met: {}, back: 0, amb: null, kr: 0, kn: 0, gap: 0, halt: 0, mom: null, lights: [], red: 0, aidT: 40, hook: null, st: null, seal: null, rest: null, seals: {}, pm: 0, soft: 1, kids: null, gifts: [], roll: null, sayT: 0, sayP: 0, chatT: 9, giftT: 0, wind: 0, dq: [], ansT: {} }); W.foeC = S.foe; WV.reset(); TL.open(S.pages[0].id, 1); },
  stop() { WV.on = []; W.hold = null; W.foeC = undefined; W.look = null; Object.assign(TL, { on: 0, mv: null, dl: {}, trk: [], hides: [], scrib: null, P: null, line: null, turn: null, tg: null, duel: null, anvil: null, tree: null, door: null, well: null, sot: null, mom: null, bs: null, seq: [], cast: {}, jars: [], lids: [], ropes: [], lights: [], st: null, seal: null, rest: null, kids: null, gifts: [], roll: null }); },

  // ── 쪽을 펼친다
  open(id, first, back) {
    W.hold = null; W.showHero = 1; TL.mv = TL.ht = TL.axe = null; TL.dl = {}; TL.trk = []; W.look = null; const h = W.hero, P = TL.P = TL.S.pages.find(p => p.id === id) || TL.S.pages[0]; Object.assign(TL, { hides: [], scrib: null, k: 0, ei: 0, pt: 0, hurry: 0, rs: 0, aft: null, lull: 0, pops: [], quiet: first ? 3 : 1.9, seal: null, rest: null, soft: 1, kids: null, gifts: [], roll: null, wind: 0, tg: null, duel: null, anvil: null, fly: null, toss: null, jars: [], lids: [], ropes: [], cast: {}, dq: [], door: null, well: null, sot: null, tree: null, rise: first ? W.t - 9 : W.t + .75, cx: h.x, cz: h.z, red: 0, gap: 0, began: 0, go: null, tied: 0 });
    WV.reset(); W.clr = [{ x: h.x, z: h.z, r: 2.4 }]; W.pud.length = 0; for (const o of W.extra) o.hp = -9; GM.mid = null; TL.st = null; GM.log.push([Math.round(GM.T + GM.bossT), P.no + '장 ' + P.name]); TL.write(TL.pre + id, back ? { sc: 1 } : { auto: 1.5 }); TL.after(first ? .15 : .7, () => GM.tell('chap', P));
    TL.props(id, h, first); if (!first) GM.heal(1); if (!back) TL.mvOn('o_' + id, h, first && P.no === 1 && GM.o.arms ? MEET.first : 0);
  },
  // 이 장에 서 있을 큰 물건과 곁의 인물
  props(id, h, first) {
    const P = TL.P; if (P.no < 3) TL.mom = Object.assign(TL.mom || { x: h.x - 1.6, z: h.z - .3, f: 1, hop: 0 }, { era: 0, stay: 0, go: null, took: 0 }); else TL.mom = null; if (id === 'p3') TL.put1('door', h, 0, -4.6, 4.6).on = first ? 1 : 0; if (id === 'p4r') TL.put1('well', h, 3.6, -3, 3.4); if (id === 'p4m') TL.put1('sot', h, 3.6, -3, 3.4); if (id === 'p5') TL.treeOn(h); if (id === 'p4r' || id === 'p4m') TL.kidsBy(id === 'p4r' ? 'well' : 'sot');
  },
  // 원하는 쪽부터 시작한다(스튜디오와 시험용). f는 그 쪽이 얼마나 진행됐는지
  jump(id, f) { const L = TL.S.pages, boss = id === 'boss', P = L.find(p => p.id === (boss ? L[L.length - 1].id : id)) || L[0]; f = boss ? .985 : f || 0; { const o = GM.o && GM.o.path || {}; TL.path = P.no > 3 ? { a: /4m$/.test(P.id) ? 'mine' : /4r$/.test(P.id) ? 'right' : o.a || 'right' } : {}; if (P.no > 5) TL.path.b = o.b || 'right'; } GM.T = L.filter((p, i) => p.no < P.no && L.findIndex(q => q.no === p.no) === i).reduce((s, p) => s + p.len + 14, 0) + f * P.len; for (const e of W.en) e.gone = 1; TL.open(P.id, 1, f > 0); TL.halt = TL.mv ? 1 : 0; TL.k = f; TL.ei = P.ev.filter(e => e[0] < f).length; TL.quiet = .3; TL.pm = 0; for (let i = 1; i < P.no; i++) if (i !== TL.noSeal) TL.seals[i] = 1; if (f > 0) TL.seq = []; for (const k in DB.enemies) TL.met[k] = 1; },
  // 문장 하나. k는 얼마나 되살아났는지, wrong은 저절로 써지는 이상한 문장, mend는 그 위에 고쳐 쓴 문장
  write(key, o) { TL.line = Object.assign({ n: ++TL.ln, key, text: LN(key)[0] || '', k: 0 }, o); GM.log.push([Math.round(GM.T + GM.bossT), '문장 ' + key.slice(3)]); GM.tell('line', TL.line); },
  voice(who, id, sec, at) { if (who === 'kid' && !TL.mv && W.t - (TL.kidV || -9) < 1.1 && W.t >= TL.kidV) { const w = 1.15 - W.t + TL.kidV; return void TL.after(w, () => TL.voice(who, id, sec, at)); } if (who === 'kid') TL.kidV = W.t; const L = TL.words(id); if (L.length) { const text = L[Math.floor(rr() * L.length)], s = TL.hear(text, sec); TL.sayT = W.t + s; TL.sayP = 2; GM.tell('voice', { who: TL.WN[who] || who, text, t: s, at }); } },
  after(t, f) { TL.seq.push({ t, f }); },
  // 큰 물건을 세운다. 주인공이 멀리 가 버렸으면 곁에 다시 일으켜 세운다
  bigs() { return [[TL.door, 7.4], [TL.well, 3.6], [TL.sot, 3.8], [TL.tree, 6.6]].filter(q => q[0]); },
  // 큰 물건의 그림에 가려지는 자리인가. 그림은 뒤로 (키 ÷ .8)만큼 땅을 덮는다
  covered(x, z, m) { return TL.bigs().some(([o, s]) => Math.abs(x - o.x) < s * .5 + (m || .8) && z < o.z + .7 && z > o.z - s * 1.25 - .4); },
  // 가려지면 앞쪽이나 옆으로 비켜 세운다. no 는 서로 떨어져 있어야 할 것들
  openAt(x, z, no) { const ok = (a, b) => !TL.covered(a, b) && !(no || []).some(o => hyp(o.x - a, o.z - b) < 3.4); if (ok(x, z)) return [x, z]; for (let r = 1.2; r < 12; r += 1.1) for (let i = 0; i < 12; i++) { const a = Math.PI / 2 + (i % 2 ? -1 : 1) * Math.ceil(i / 2) * TAU / 12, p = x + Math.cos(a) * r, q = z + Math.sin(a) * r * .8; if (ok(p, q)) return [p, q]; } return [x, z]; },
  // 지금 찾아가야 할 것과 큰 적. 그 앞을 가리는 나무와 집은 비쳐 보인다
  keys() { const L = W.en.filter(e => e.big && !e.dead && !e.hid).map(e => ({ x: e.x, z: e.z, r: e.d.r })), T = TL.on && !TL.turn ? TL.marks() : []; for (const m of T) if (!L.some(o => o.x === m[0].x && o.z === m[0].z)) L.push({ x: m[0].x, z: m[0].z, r: .3 }); if (TL.on && !TL.turn) for (const o of TL.folk()) L.push({ x: o.x, z: o.z, r: .35 + (o.s || 2) * .12, who: 1 }); return L; },
  // 이야기에 나온 인물 모두: 따라다니는 이, 곁에 선 이, 움직이는 배역, 장면에 세운 사람
  folk() { const L = [], K = TL.kids; if (TL.mom && !TL.mom.hid && !TL.mom.era) L.push(TL.mom); if (K) for (const k of ['bro', 'sis']) if (K[k] && K[k].x !== undefined && !(K[k].y > 2)) L.push(K[k]); for (const k in TL.cast) if (!TL.cast[k].hid) L.push(TL.cast[k]); for (const k in TL.dl) { const d = TL.dl[k]; if (d.x !== undefined && (d.h || d.walk || FOLK.test(d.art || '')) && !(d.y > 2) && !(d.a === 0)) L.push(d); } return L; },
  put1(k, h, dx, dz, r) { const o = TL[k] = { x: h.x + dx, z: h.z + dz, up: Math.max(W.t, TL.rise + .5) }; W.clr = W.clr.filter(q => q.k !== k); W.clr.push({ x: o.x, z: o.z, r, k }); return o; },
  near1(k, h, dx, dz, r) { return TL[k] || TL.put1(k, h, ...TL.ahead(h, dx, dz), r); },
  spot(d, from) { const h = W.hero, A = W.arena; let b = null, v = -1e9; for (let i = 0; i < 14; i++) { const a = rr() * TAU, R = d * (.85 + rr() * .3) * (A ? 1 : GM.cr), x = A ? A.x + Math.cos(a) * A.r * .56 : h.x + Math.cos(a) * R * 1.15, z = A ? A.z + Math.sin(a) * A.r * .5 : h.z + Math.sin(a) * R * .85; let s = rr() - Math.abs(hyp(x - h.x, z - h.z) - d) * .5; if (from) s += Math.min(4, hyp(x - from.x, z - from.z)) * .6; for (const k of ['door', 'well', 'sot', 'tree']) if (TL[k] && hyp(TL[k].x - x, TL[k].z - z) < 4) s -= 5; if (TL.covered(x, z)) s -= 6; if (s > v) { v = s; b = [x, z]; } } return b; },
  // 지금 쪽이 얼마나 무르익었는지(0~1). 적의 수와 세기가 이것을 따라간다
  at() { return TL.duel || GM.st === 'boss' || GM.st === 'enter' ? 1 : TL.k; },
  busy() { return TL.go || TL.soft < 1 || TL.aft && !TL.aft.ok || TL.duel || TL.tg || TL.seq.length || TL.gap > 0 || TL.fly || GM.items.some(i => i.k === 'chest') ? 1 : 0; },

  // ── 매 순간 (보스를 만나기 전)
  run(dt, S, h) {
    TL.tick(dt, h); if (TL.mv) { TL.mvStep(dt, h); if (!TL.mv && !TL.turn) return; } if (TL.turn) return TL.turning(dt, h); if (TL.seal) return TL.sealStep(dt, h); if (TL.rest) return TL.restStep(dt, h); if (TL.mv) return; TL.feed(dt, S, h); WV.step(dt, h); if (TL.tg) TL[TL.tg.k](dt, h, TL.tg); if (TL.duel) return TL.duelStep(dt, h); if (TL.halt) return; if (TL.scrib) return TL.scribStep(dt, h); if (TL.gap > 0) TL.gap -= dt;
    const P = TL.P, E = P.ev[TL.ei], to = E ? E[0] : 1; TL.pt += dt; TL.kn += dt; if (TL.kn >= 1) { TL.kr += ((W.stat.kill - (TL.k0 || 0)) / TL.kn - TL.kr) * .25; TL.k0 = W.stat.kill; TL.kn = 0; } const pace = clamp(.55 + .6 * TL.kr / (GM.rate() / 60), .85, 1.25);
    TL.k = Math.min(to, TL.k + dt * Math.max(TL.rs || 0, 1 / P.len * pace * (TL.hurry ? 7 : 1))); TL.line.k = TL.k; if (TL.k >= to && !TL.busy()) { if (E) { TL.ei++; TL.fire(E[1], h); } else TL.done(h); }
  },
  fire(k, h) {
    WV.free(); if (/^pick/.test(k)) { TL.lullOn(); return TL.gather(h, q => k === 'pick1' ? TL.pick1(q) : TL.pick2(q), 1); } if (/^(knock|well|kitchen|climb)/.test(k) && !TL.near2) return TL.gather(h, q => { TL.near2 = 1; TL.fire(k, q); TL.near2 = 0; });
    if (/^tiger/.test(k)) return TL.tigerSoon(+k.slice(5), h); if (/^knock/.test(k)) return TL.knock(+k.slice(5), h); if (k === 'wave') return TL.wave(h); if (k === 'erase') return TL.erase(h); if (k === 'pick1') return TL.pick1(h); if (k === 'pick2') return TL.pick2(h);
    const o = k === 'well' ? TL.near1('well', h, 3.6, -3, 3.4, 7) : k === 'climb' ? TL.tree : 0; if (o) return TL.sign(o.x + 13, o.z + 1.6, o.x + 6, o.z + 1.2, q => k === 'well' ? TL.wellOn(q) : TL.climbOn(q)); if (k === 'kitchen') return TL.kitchenOn(h); if (k === 'boss') return TL.bossIn(h);
  },
  tick(dt, h) {
    if (TL.pops.length) TL.popStep(dt); if (TL.lull && !TL.mv && (!TL.aft || TL.aft.ok)) for (const i of GM.items) if (i.k === 'chest' && (i.wt = (i.wt || 0) + dt) > 3) { const x = h.x - i.x, z = h.z - i.z, d = hyp(x, z) || 1, v = Math.min(d, 8 * dt); i.x += x / d * v; i.z += z / d * v; } const a = hex(TL.P.amb), q = 1 - Math.exp(-dt * 1.4); TL.amb = TL.amb ? TL.amb.map((v, i) => v + (a[i] - v) * q) : a.slice(); VIEW.amb = TL.amb; if (TL.line && TL.line.auto) TL.line.k = Math.min(1, TL.line.k + dt / TL.line.auto);
    for (const s of [...TL.seq]) if (TL.seq.includes(s) && (s.t -= dt) <= 0) { TL.seq.splice(TL.seq.indexOf(s), 1); s.f(h); } for (const k in TL.cast) { const c = TL.cast[k], dx = (c.tx === undefined ? c.x : c.tx) - c.x, dz = (c.tz === undefined ? c.z : c.tz) - c.z, d = hyp(dx, dz); if (d > .08) { const v = Math.min(d, (c.sp || 6) * dt); c.x += dx / d * v; c.z += dz / d * v; if (Math.abs(dx) > .1) c.an.ft = dx < 0 ? -1 : 1; if (!c.pose) play(c.an, 'walk', 1.3, .12); } else if (!c.pose) { play(c.an, 'idle', 1, .2); c.an.ft = h.x < c.x ? -1 : 1; } if (c.wash && (c.wt = (c.wt || 0) - dt) <= 0) { c.wt = .95; c.an.ft = -1; play(c.an, 'atk', .8, .12, 1); fx('washb', c.x - 1.3, 0, c.z + .3); } c.an.face = c.face || 'n'; tick(c.an, dt, 0, 0, Math.sin(W.t * 1.3) * 1.2); if (c.out && (c.out -= dt) <= 0) delete TL.cast[k]; }
    if (TL.st) TL.stormStep(dt, h); if (TL.axe) TL.axStep(dt); if (TL.dq.length) TL.duoStep(dt, h); if (TL.aft && !TL.mv && !TL.turn && !TL.halt && !TL.seal && !TL.rest) TL.aftStep(dt, h); if (TL.mom) TL.momStep(dt, h); if (TL.anvil) TL.anvilStep(dt, h); if (TL.fly) TL.flyStep(dt); if (TL.toss && (TL.toss.t += dt / TL.toss.T) >= 1) { const f = TL.toss.f; TL.toss = null; if (f) f(); }
    for (const e of W.en) if (e.st === 'leave') TL.leaving(e, dt); TL.actStep(dt, h); TL.hintStep(dt, h); TL.dlStep(dt); TL.jarStep(dt, h); TL.lidStep(dt, h); TL.oilStep(dt); for (const l of TL.lights) { l.t += dt; } TL.lights = TL.lights.filter(l => l.t < 7); if (TL.go || TL.tied || TL.home1()) TL.goStep(dt, h);
  },
  // 적이 나오는 흐름: 잔잔한 물결처럼 늘었다 줄었다 한다
  feed(dt, S, h) {
    if (TL.lull) return; if (TL.quiet > 0) { TL.quiet -= dt; return; } if (TL.halt) return; const P = TL.P, f = TL.duel ? 1 : TL.k, n = GM.count(), cap = GM.cap(); if (!TL.began) { TL.began = 1; GM.acc = P.rate[0] / 60 * 4; } let k = 1 + .32 * Math.sin(TL.pt * .32 - 1.3); if (TL.tg) k *= .6; if (TL.duel) k *= .42; if (TL.st) k *= .35; k *= TL.soft; if (h.hp <= 1) k *= .65;
    GM.acc += GM.rate() / 60 * k * (1 + SK.P('flute')) * dt; if (n >= cap) GM.acc = Math.min(GM.acc, 1); while (GM.acc >= 1 && GM.count() < cap) { GM.acc--; TL.one(TL.mix(f), ...GM.rim()); }
    WV.fill(dt, P, f, h); WV.plan(dt, h);
    if (GM.T > TL.aidT && (n > cap * .85 && n > 30 || h.hp <= 1)) { TL.aidT = GM.T + 26; GM.aid(h); } if ((GM.jarT -= dt) <= 0) { GM.jarT = 13; if (W.extra.filter(o => o.art === 'jar').length < 3) { const [x, z] = GM.rim(); GM.thing('jar', lerp(h.x, x, .88), lerp(h.z, z, .88), { hp: 8, pri: -2.2, r: .5, brk: 'jar_break', size: 1.25 }); } }
  },
  mix(f) { let m = TL.P.mix[0][1], s = 0; for (const [t, q] of TL.P.mix) if (f >= t) m = q; for (const k in m) s += m[k]; let r = rr() * s; for (const k in m) if ((r -= m[k]) <= 0) return k; return TL.S.base; },
  one(id, x, z, o) { id = TL.as(id); const e = GM.mob(id, x, z, o); if (e && !TL.met[id]) { TL.met[id] = 1; GM.tell('foe', e); } return e; },
  // 한 쪽에 한 번, 약한 떼가 빙 둘러싸고 몰려온다. 시원하게 쓸어버리는 때
  wave(h) { const n = Math.min(54, Math.round(GM.cap() * .62)), E = GM.ext; GM.tell('rush'); sfx('rush'); for (let i = 0; i < n; i++) { const a = i / n * TAU, r = .95 + i % 3 * .12; TL.one('song', h.x + Math.cos(a) * E.x * r, h.z + Math.sin(a) * (Math.sin(a) < 0 ? E.t : E.b) * r, { hp: .7 }); } TL.gap = 6; },

  // ── 장의 끝 장면: 남은 적이 가까운 데부터 펑펑 터져 글자가 되고, 다음 장이나 대결이 시작될 때까지 적이 오지 않는다
  lull: 0, pops: [],
  // 이 장에 남은 일이 없는가. 끝 장면을 여는 일(.98 뒤)은 세지 않는다
  last() { return !TL.P.ev.slice(TL.ei).some(e => e[0] < .98); },
  lullOn() {
    if (TL.lull || GM.st !== 'run' || !TL.P) return; TL.lull = 1; const h = W.hero; GM.tell('tgOff'); WV.free(); WV.on = []; for (const z of W.zones) z.dead = 1; W.shots.length = 0; for (const g of W.gims) g.done = 1; GM.acc = 0; if (TL.scrib) TL.scrib = null;
    TL.pops = W.en.filter(e => !e.big && !e.dead && !e.gone && e.st !== 'leave').map(e => { cancel(e); e.run = e.dash = e.jump = null; e.wf = null; e.off = e.soft = 1; e.hold = 3; const d = hyp(e.x - h.x, e.z - h.z); punch(e.an, 9, 0); return { e, d, t: .28 + Math.min(.62, d * .045) }; }).sort((a, b) => a.t - b.t); if (TL.pops.length) sfx('still');
  },
  popStep(dt) {
    const h = W.hero, o = W.opt.hold; let n = 0; W.opt.hold = 1; for (const p of TL.pops) { if ((p.t -= dt) > 0) continue; p.ok = 1; const e = p.e; if (e.dead || e.gone) continue; const x = e.x - h.x, z = e.z - h.z, d = p.d || 1; e.off = e.soft = 0; if (p.d > 16) { say('kill', e); e.gone = 1; continue; } kill(e, x / d, z / d, 5); if (n++ < 9) { fx('pop_s', e.x, .3, e.z, { s: 1.1 }); fx('ttkpop', e.x, .3, e.z, { s: .55 }); } }
    W.opt.hold = o; if (n) { sfx('plop'); fxShake = Math.max(fxShake, .1); } TL.pops = TL.pops.filter(p => !p.ok); if (!TL.pops.length) GM.pullAll();
  },

  // ── 책장 넘기기: 남은 적은 납작한 종이가 되어 쓸려 나가고, 다음 배경이 팝업북처럼 일어선다
  sweep(m) { const h = W.hero; for (const e of W.en) if (!e.dead && !e.gone && e.st !== 'leave') { e.run = e.dash = e.jump = null; e.inv = 0; const x = e.x - h.x, z = e.z - h.z; e.dead = m === 'melt' ? { t: 0, m, T: 1.5 } : { t: 0, m: 'page', d: m ? Math.min(.55, hyp(x, z) * .04) : rr() * .22, ra: m ? Math.atan2(z, x) : undefined }; } W.zones.length = 0; W.shots.length = 0; for (const g of W.gims) g.done = 1; GM.acc = 0; WV.on = []; },
  flip(back) {
    const h = W.hero, P = TL.P; TL.halt = 1; TL.seq = []; TL.tg = TL.duel = TL.fly = null; TL.mv = null; TL.turn = { t: 0, sw: 0, back, to: back ? P.id : NEXTP[P.id](), k: back && TL.bs ? .5 : 0 }; TL.seal = TL.rest = null; TL.roll = null; if (back) { TL.pm = 0; TL.rwOn(h); } else { TL.line.k = 1; TL.sweep(); } GM.pullAll(); GM.mid = null; for (const i of GM.items) if (i.k === 'chest') { i.x = h.x + rr() - .5; i.z = h.z + 1; }
    if (TL.bs) { GM.bosses = []; W.arena = W.look = null; GM.st = 'run'; TL.bs = null; TL.ropes = []; } TL.st = null; TL.dq = []; if (!back) sfx('page'); GM.tell('turn', { text: back ? '' : TL.line.text, back, no: TL.S.pages.find(p => p.id === TL.turn.to).no });
  },
  // 쓰러진 자리에서 이야기가 거꾸로 감긴다: 적은 뒷걸음질 치다 종잇조각이 되고, 써졌던 글자는 하나씩 지워지고, 장의 첫머리에서 곁의 인물이 손을 잡아 일으킨다
  rwOn(h) { const T = TL.turn; T.k0 = TL.line ? TL.line.k : 0; T.pg = 0; h.down = 99; h.an.face = 'h'; play(h.an, 'down', 1, .06, 1); W.zones.length = 0; W.shots.length = 0; for (const g of W.gims) g.done = 1; GM.acc = 0; WV.on = []; for (const e of W.en) if (!e.dead && !e.gone) { cancel(e); e.run = e.dash = e.jump = e.open = null; e.y = 0; e.st = 'act'; e.off = e.soft = 1; e.hold = 0; e.rw = 1; play(e.an, 'idle', 1, .1); } W.slow = .4; W.slowT = .5; sfx('still'); GM.tell('hush1', 1); },
  rewinding(dt, h) {
    const T = TL.turn, t = T.t += dt; h.inv = Math.max(h.inv, .4); if (!T.lf && t > .35) { T.lf = 1; GM.tell('leaf', T); }
    if (!T.sw) {
      if (t > 1 && TL.line) TL.line.k = T.k0 * Math.max(0, 1 - (t - 1) / 1.4); if (t > 1.05 + T.pg * .3 && T.pg < 5) { T.pg++; sfx('page'); }
      if (t > 1) for (const e of W.en) if (e.rw && !e.dead) { const x = e.x - h.x, z = e.z - h.z, d = hyp(x, z) || 1, v = (2 + (t - 1) * 13) * (e.big ? .8 : 1); e.x += x / d * v * dt; e.z += z / d * v * dt; e.an.ft = x > 0 ? -1 : 1; play(e.an, 'walk', 1.8, .1); if (t > 1.7 + (e.ph0 % 1) * .7 && !e.big) e.dead = { t: 0, m: 'page', d: 0, ra: Math.atan2(z, x) }; }
      if (t >= 2.6) { T.sw = 1; for (const e of W.en) e.gone = 1; GM.mid = null; TL.open(T.to, 0, 1); TL.k = T.k; const n = TL.P.no; if (TL.mom) Object.assign(TL.mom, { x: h.x - 1.35, z: h.z - .12, f: 1, go: null, stay: 1 }); GM.tell('leafO'); GM.tell('hush1', 0); TL.seq = TL.seq.filter(s => s.keep); TL.after(.45, () => TL.duo(n < 3 ? 're_mom' : n > 5 ? 're_sky' : 're_kids', null, 0)); }
      return;
    }
    if (!T.up && t > 3.5) { T.up = 1; h.down = 0; h.hp = h.mhp; play(h.an, 'up', 1, .05, 1); sfx('chime'); fx('doll_save', h.x, 0, h.z, { s: .7 }); } if (t >= 5.2) { if (TL.mom) TL.mom.stay = 0; TL.turn = null; TL.halt = 0; h.inv = Math.max(h.inv, 1.6); GM.tell('chap', TL.P); }
  },
  turning(dt, h) { const T = TL.turn; if (T.back) return TL.rewinding(dt, h); T.t += dt; if (!T.lf && T.t >= (T.back ? .3 : .1)) { T.lf = 1; GM.tell('leaf', T); } h.inv = Math.max(h.inv, .4); if (!T.sw && T.t >= (T.back ? 1.25 : .2)) { T.sw = 1; TL.open(T.to, 0, T.back); TL.k = T.k; } if (T.t >= (T.back ? 3 : 2)) { TL.turn = null; TL.halt = TL.mv ? 1 : 0; h.inv = Math.max(h.inv, 1); } },
  // 한 판에 한 번은 쓰러져도 할머니가 책장을 앞으로 넘겨 그 쪽 처음부터 다시 한다
  again(h) { if (TL.back || TL.turn) return TL.turn ? 1 : 0; TL.back = 1; GM.did.again = TL.P.no; h.hp = h.mhp; h.inv = h.inT = 3; h.roll = null; TL.path.redo = 1; TL.voice('gran', 'gb', 3.4); GM.log.push([Math.round(GM.T + GM.bossT), '책장 되넘김']); TL.flip(1); return 1; },

  // ── 호랑이 다루기
  beast(id, x, z, hp, quick, set) { const e = W.spawn(id, x, z, quick, { hp: Math.round(hp), set: Object.assign({ td: GM.td, tempo: TL.S.tempo, lo: 1, mad: 1, res: DB.rule.tale[id === 'tiger' && TL.P.no < 3 ? 'res' : 'res2'], sw: DB.rule.tale.first }, set) }); GM.mid = e; return e; },
  reel(e, h) { const E = GM.ext; if (!e.run && !e.jump && !e.dash && e.st === 'move' && (Math.abs(e.x - h.x) > E.xt * 1.05 || e.z - h.z < -E.t * 1.1 || e.z - h.z > E.b * 1.2)) { const [x, z] = GM.rim(); e.x = lerp(h.x, x, .9); e.z = lerp(h.z, z, .9); } },
  hurt(e, f) { const d = Math.max(0, Math.min(e.hp - (e.lo || 0), Math.round(e.mhp * f))); e.hp -= d; if (e.hpL !== undefined) e.hpL -= d; W.stat.dealt += d; e.fl = 1; if (d > 0) W.nums.push({ x: e.x, z: e.z, y: e.s * .6, v: d, t: 0, big: 1, vx: 0 }); },
  // 호랑이가 무너지는 순간. 여기서만 시간이 느려진다
  fall(e, len, text, mul) { cancel(e); e.jump = null; e.y = 0; stun(e, len, mul || DB.rule.tale.mul); TL.react('fall', e); W.slow = .3; W.slowT = .42; W.msg = { text, t: 1.7, good: 1 }; fxShake = Math.max(fxShake, .4); },
  flee(e, id) { const h = W.hero; cancel(e); e.jump = null; e.open = null; e.inv = 0; e.st = 'leave'; e.off = e.soft = 1; e.lt = 0; e.y = 0; const s = e.x < h.x ? -1 : 1; e.la = s > 0 ? -.25 : Math.PI + .25; for (const z of W.zones) if (z.own === e) z.dead = 1; sfx('growl_s'); e.lw = .25; if (id && TL.duo(id, e)) { e.lw = clamp(Math.max(0, ...TL.dq.filter(d => d.e === e && ACTOR[d.q.who]).map(d => d.t + d.q.sec * .85)), 1.25, 9); e.mood = 0; e.ttk = 0; } else { play(e.an, 'dash', 1, .1); if (id) TL.voice('tiger', id, 2.2, e); } if (GM.mid === e) GM.mid = null; if (TL.tg && TL.tg.e === e && TL.last()) TL.lullOn(); },
  leaving(e, dt) { e.lt += dt; if (e.lt < e.lw) { if (e.tkT > 0 && (e.tkT -= dt) <= 0) play(e.an, 'idle', 1, .2); return; } e.x += Math.cos(e.la) * 14 * dt; e.z += Math.sin(e.la) * 14 * dt; e.an.ft = Math.cos(e.la) < 0 ? -1 : 1; play(e.an, 'dash', 1, .1); if (e.lt > e.lw + (TL.lull ? 1.25 : 1.85)) e.gone = 1; },
  prize(e, n) { const h = W.hero, dx = h.x - e.x, dz = h.z - e.z, d = hyp(dx, dz) || 1, q = Math.min(d, e.d.r + 1.5); GM.items.push({ k: 'chest', x: e.x + dx / d * q, z: e.z + dz / d * q, t: -.7, n: n || GM.chestN() }); },
  ended(gap) {
    GM.tell('tgOff'); TL.tg = null; TL.anvil = null; TL.gap = gap === undefined ? 1 : gap; const P = TL.P; if (!TL.last() || TL.hurry) return; TL.lullOn(); TL.gap = 0;
    const hm = TL.home1(); TL.aft = { t: 0, n: 0, w: 0, ok: 0, say: P.no > 3 && hm && TL.far1(hm) >= 10.5 ? 1 : 0 }; TL.rs = 1 / 40; if (!TL.aft.say) TL.duo('af' + P.no, null, .4 + Math.max(0, ...TL.dq.map(d => d.t + d.q.sec * .82)));
  },
  // 글자를 주울 때마다 문장이 조금씩 더 차오른다
  inkUp() { const P = TL.P; if (!P || TL.halt || TL.rs || TL.busy()) return; const E = P.ev[TL.ei]; TL.k = Math.min(E ? E[0] : 1, TL.k + .16 / Math.max(20, (P.rate[0] + P.rate[1]) / 120 * P.len)); },
  // 큰 적이 떠난 뒤의 이야기: 앞 말이 끝나면 다음 말, 다 끝나면 문장이 마저 차오른다. 우물에서 첨벙 소리가 나고, 부엌에서 거품이 인다
  aftStep(dt, h) {
    const A = TL.aft; if (TL.go) return; if (!A.go) { A.go = 1; TL.gather(h, () => { if (A.say) { A.say = 0; A.t = 0; TL.duo('af' + TL.P.no, null, .3); } }, 1); if (TL.go) return; } A.t += dt; { const m = TL.home1(), d = m ? TL.far1(m) : 0; W.look = !A.ok && !W.arena && d > 3.6 ? { x: m.x, z: m.z + 1.6, k: Math.min(.64, (d - 3.6) * .13) * Math.min(1, A.t) } : null; } if (A.ok) return; if (A.t < 70 && (TL.dq.length || W.t < TL.sayT + .5 || A.t < Math.max(1.2, A.w))) return;
    const g = A.t < 70 && TL.aftActs(TL.P.no)[A.n++]; if (g) { A.w = A.t + g(h); return; } A.ok = 1; TL.rs = Math.max(.02, (TL.P.ev[TL.ei] || [1])[0] - TL.k) / .8;
  },
  // 차례로 벌어질 일. 돌려주는 수만큼은 기다린다
  aftActs(n) {
    const w = n === 4 && (TL.well || TL.sot); return [n !== 2 && (() => { TL.duo('ag' + n, null, w ? .9 : .2); if (!w) return .6; w.sh = W.t + .5; if (TL.well) { fx('ripple', w.x, .9, w.z, { s: 2 }); fx('splash', w.x, .8, w.z, { s: .8 }); sfx('plop'); } else { fx('washb', w.x - .6, .6, w.z + .5); fx('washb', w.x + 1.2, .3, w.z + .8); sfx('munch'); } return 1.6; }),
      w && (() => { w.sh = W.t + .4; if (TL.well) { fx('ripple', w.x, .9, w.z, { s: 1.6 }); sfx('plop'); } TL.tracks(w.x + 13, w.z + 1.6, w.x + 6.4, w.z + 1.3, 1.6); sfx('growl_s'); return 1.7; })].filter(Boolean);
  },

  // ── 1·2쪽. 떡 하나 주면 안 잡아먹지: 떡 자리에서 3초를 찧으면 큰 떡이 날아가 호랑이를 맞힌다
  tigerSoon(n, h) { const sd = h.vx > 0 ? 1 : 3, s = sd === 1 ? 1 : -1; TL.sign(h.x + s * 16, h.z - 2, h.x + s * 9.5, h.z - 2.3, q => TL.tigerOn(n, q, sd)); if (TL.mom) TL.after(.35, () => TL.say('mom', 'paw', { pri: 2, sec: 2 })); },
  tigerOn(n, h, sd) {
    const [x] = GM.rim(sd || (h.vx > 0 ? 1 : 3)), e = TL.beast('tiger', h.x + (x - h.x) * .72, h.z - 2.4, TL.P.thp * (n > 2 ? 1.2 : 1)); TL.tg = { k: 'tteok', e, n, t: 0, kick: n > 2 ? 1 : 0, got: 0, need: n === 1 ? 1 : DB.rule.tale.need }; TL.floor(TL.tg); sfx('growl');
    TL.chat('tg' + n, h, { e, near: 1, end: (q, T) => { if (n === 1) GM.tell('mid', e); TL.anvilOn(...TL.spot(4.2, e)); if (n === 1) TL.after(.8, () => GM.tell('teach', 'anvil')); if (TL.mom && !T.L.some(l => l.who === 'mom')) TL.after(.9, () => TL.say('mom', 'm3', { pri: 2 })); } });
  },
  tteok(dt, h, R) {
    const e = R.e, A = TL.anvil; R.t += dt; if (e.gone || e.dead) return TL.ended(); if (e.st === 'leave') return; TL.reel(e, h);
    if (R.kick === 1 && A && A.p >= 1.05 && !A.mv && e.st === 'move' && !e.run && !e.jump) { R.kick = 2; const z = mkZone(e, { p: { name: '떡 자리 걷어차기' } }, { sh: 'circle', r: 2.4, warn: 1.05, act: .12, fx: 'slam', fs: .9 }, { x: A.x, z: A.z }); e.jump = { t: 0, T: 1.05, high: 4.6, x: e.x, z: e.z, zn: z }; play(e.an, 'jump', 1, .06, 1); TL.voice('tiger', 'kick', 2.2, e); }
    if (R.hit) { // 떡이 얼굴에 붙어 허우적거리는 동안이 빈틈이다. 다 맞히면 보물을 떨어뜨리고 달아난다
      const last = R.got >= R.need; if (last && e.hp <= e.lo && !R.em) { R.em = 1; R.hit = Math.min(R.hit, .7); GM.spill(e.x, e.z, DB.rule.hunt.cap * .5); } if ((R.hit -= dt) > 0) return; R.hit = 0; e.ttk = 0; if (last) { TL.prize(e); e.ck = 1; return TL.flee(e, R.n < 2 ? 'by1' : 'by2'); } TL.floor(R); TL.anvilOn(...TL.spot(4.6, e)); TL.voice('tiger', 'more', 2.2, e); R.t = 0; return;
    }
    if (R.t > DB.rule.tale.wait && !TL.fly && !TL.st) return TL.flee(e, 'go'); TL.stormy(e, dt, 'leap');
  },
  // 떡을 맞히기 전에는 여기까지만 깎인다
  floor(R) { R.e.lo = Math.max(1, Math.round(R.e.mhp * (1 - (R.got + 1) / (R.need + 1) * .8))); },
  anvilOn(x, z) { TL.anvil = { x, z, r: 1.75, p: 0, need: 3, n: 0, up: W.t, hit: 0, on: 0 }; W.clr.push({ x, z, r: 2.2 }); fx('ttkpop', x, 0, z, { s: 1.6 }); sfx('chime'); },
  anvilStep(dt, h) {
    const A = TL.anvil; A.hit = Math.max(0, A.hit - dt * 4); if (A.mv) { A.mv.t += dt / .7; const q = Math.min(1, A.mv.t); A.x = lerp(A.mv.x0, A.mv.x1, q); A.z = lerp(A.mv.z0, A.mv.z1, q); if (q >= 1) { A.mv = null; fx('ttkpop', A.x, 0, A.z, { s: 1.6 }); W.clr.push({ x: A.x, z: A.z, r: 2.2 }); sfx('ttuk'); } return; }
    A.on = !A.done && (A.help || h.down <= 0 && hyp(h.x - A.x, h.z - A.z) < A.r) ? 1 : 0; if (A.done) { A.done += dt; if (A.done > 1.6) TL.anvil = null; return; } if (!A.on) return; A.p += dt; if (Math.floor(A.p + 1e-6) > A.n) { A.n++; TL.thump(A, h); }
  },
  thump(A, h) { A.hit = 1; fx('thump', A.x, 0, A.z); sfx('ttuk'); sfx('drum'); for (const e of [...W.en]) if (!e.big && !e.dead && hyp(e.x - A.x, e.z - A.z) < 3.9) hitEn(e, 26 * W.mod.pow, e.x - A.x, e.z - A.z, 11, 'hit', 'item'); if (A.n < A.need) return; const e = TL.tg ? TL.tg.e : GM.bosses[0]; A.done = .01; if (e && !e.dead && e.st !== 'leave') { TL.fly = { x0: A.x, z0: A.z, e, t: 0 }; GM.did.fly = (GM.did.fly || 0) + 1; sfx('throw'); } },
  flyStep(dt) { const F = TL.fly; F.t += dt / .55; if (F.t < 1) return; TL.fly = null; const e = F.e; if (e.dead || e.gone || e.st === 'leave') return; fx('ttkhit', e.x, 0, e.z, { s: e.s / 5 }); sfx('heavy'); sfx('munch'); GM.did.bait = (GM.did.bait || 0) + 1; if (TL.bs) return TL.crack(e, '철썩! 큰 떡이 얼굴에 붙었다', 'tteok'); const R = TL.tg, T = DB.rule.tale; if (R && R.k === 'tteok') { R.got++; R.hit = T.open; e.lo = R.got >= R.need ? 1 : Math.max(1, Math.round(e.mhp * .2)); } e.ttk = 1; TL.hurt(e, .1); TL.fall(e, T.open, '철썩! 떡이 얼굴에 붙었다'); if (TL.mom) TL.after(.7, () => TL.say('mom', 'stick', { pri: 2 })); },
  // 어머니는 곁을 걷는다. 적은 어머니를 건드리지 않는다
  momStep(dt, h) { const m = TL.mom; if (m.era) { m.era += dt; return; } if (m.jump > 0) { m.jump -= dt; m.hop += dt * 9; } if (m.go) { const g = m.go, x = g.x - m.x, z = g.z - m.z, d = hyp(x, z), v = Math.min(d, g.sp * dt); if (d > .05) { m.x += x / d * v; m.z += z / d * v; if (Math.abs(x) > .1) m.f = x < 0 ? -1 : 1; } m.v = d > .1 ? g.sp : 0; m.hop += dt * (m.v ? 10 : 2); return; } if (m.stay) { m.v = 0; m.hop += dt * 2; return; } const dx = h.x - m.x, dz = h.z - .35 - m.z, d = hyp(dx, dz), v = d > 1.7 ? Math.min(d > 7 ? 9 : 6, (d - 1.5) * 3) : 0; if (d > 26) { m.x = TL.inX(m.x); m.z = h.z; } if (v > 0) { m.x += dx / d * v * dt; m.z += dz / d * v * dt; if (Math.abs(dx) > .3) m.f = dx < 0 ? -1 : 1; } m.hop += dt * (v > .5 ? 10 : 2); m.v = v; },
  // 마지막 떡이 사라지고, 호랑이의 입김에 어머니 그림이 지워진다
  erase(h) { TL.lullOn(); TL.mvOn('e_p2', h, () => TL.flip()); },

  // ── 3쪽. 문 앞의 엄마: 수상한 점이 하나씩 드러난다
  knock(n, h) {
    const D = TL.near1('door', h, 0, -4.6, 4.6, 10), c = TL.cast.tg || (TL.cast.tg = { an: newAnim('tiger', 'mom', 'walk'), x: TL.inX(D.x + 11), z: D.z + .9, s: 4.8, sp: 6 }); TL.comeIn(c, D.x + 2.7, D.z + .9, 6);
    TL.after(1.2, () => { for (let i = 0; i < 3; i++) TL.after(i * .24, () => { sfx('ttuk'); fxShake = Math.max(fxShake, .08); }); c.pose = 1; c.an.ft = -1; play(c.an, n === 2 ? 'atk' : 'count', n === 2 ? .5 : 1, .1, 1); if (n === 3) play(c.an, 'tail', .6, .1, 1); }); TL.after(1.7, () => TL.voice('tiger', 'kn' + n, 3, c)); TL.after(4.4, () => { TL.voice('sib', 'kn' + n + 's', 3, D); c.pose = 0; }); TL.after(6, () => { }); TL.gap = 1;
  },
  pick1(h) {
    TL.lullOn(); TL.soft = .5; GM.heal(1); const D = TL.near1('door', h, 0, -4.6, 4.6, 9), c = TL.cast.tg || (TL.cast.tg = { an: newAnim('tiger', 'mom', 'walk'), x: TL.inX(D.x + 8), z: D.z + .9, s: 4.8, sp: 6 }); if (c) TL.comeIn(c, D.x + 2.7, D.z + .9, 6); TL.line.k = 1;
    TL.after(.9, () => { TL.write(TL.pre + 'p3x', { wrong: 1, auto: 1.7 }); sfx('inkin'); fx('inkin', D.x, 0, D.z + .6, { s: .8 }); }); TL.after(3.2, () => { TL.line.cut = 1; TL.voice('kid', 'wait', 2.8); GM.tell('cut'); }); TL.after(4.8, () => { TL.halt = 1; TL.sweep('scrap'); }); TL.after(5.7, () => TL.ask('a'));
  },
  ask(q) { GM.ask = { kind: 'tale', q, list: [{ id: 'right' }, { id: 'mine' }] }; if (GM.ui) GM.ui('ask'); },
  // 고른 문장이 책에 써지고, 이야기가 그대로 벌어진다. 힘에는 아무 영향이 없다
  choose(id) {
    const q = GM.ask ? GM.ask.q : TL.nq, c = TL.cast.tg, h = W.hero; TL.path[q] = id; GM.log.push([Math.round(GM.T), '이야기 ' + q + ' ' + id]); TL.write(TL.lineOf(q, id), { mend: q === 'a' ? 1 : 0 }); sfx('quill'); h.inv = Math.max(h.inv, 1); GM.tell('chose', id); if (!c) return TL.after(1, () => TL.duelOn('tgmom', h));
    if (q === 'a') { if (id === 'mine') TL.after(.8, () => { c.an.skin = 'apr'; fx('pop', c.x, 0, c.z, { s: 2.6 }); sfx('take'); }); else TL.after(.7, () => { sfx('ttuk'); fxShake = Math.max(fxShake, .25); fx('thump', TL.door.x, 0, TL.door.z + .8, { s: .7 }); }); TL.after(1.7, () => TL.chat('mom', h, { e: c, end: q => TL.duelOn(id === 'mine' ? 'tgapr' : 'tgmom', q) })); return; }
    if (id === 'right') TL.after(1, () => { c.an.skin = TL.path.a === 'mine' ? 'apx' : 'axe'; c.pose = 1; play(c.an, 'atk', 1, .06, 1); fx('pop', c.x, 0, c.z, { s: 2.6 }); sfx('take'); }); else { TL.after(.8, () => { c.pose = 1; play(c.an, 'tail', 1.4, .06, 1); sfx('swipe'); }); TL.after(1.3, () => { play(c.an, 'tail', 1.4, .06, 1); sfx('swipe'); }); TL.after(1.8, () => { c.an.skin = 'diz'; play(c.an, 'stun', 1, .1); }); }
    TL.after(2.1, () => TL.chat(id === 'right' ? 'axe' : 'diz', h, { e: c, end: q => TL.duelOn(id === 'right' ? 'tgaxe' : 'tgdiz', q) }));
  },
  // 정체를 들킨 호랑이와 겨룬다. 호랑이의 체력이 줄어드는 만큼 문장이 되살아난다
  duelOn(id, h) { TL.lull = 0; TL.tied = 0; const c = TL.cast.tg || { x: h.x + 4, z: h.z - 3 }; delete TL.cast.tg; const e = TL.beast(id, c.x, c.z, TL.P.thp, 1); if (id === 'tgaxe' && TL.path.a === 'mine') e.an.skin = 'apx'; e.cool = 1.1; TL.duel = { e, t: 0 }; TL.halt = 0; TL.soft = 1; TL.quiet = 1.5; GM.tell('mid', e); sfx('horn'); },
  // 결말은 두 번의 선택으로 정해진다
  endOf() { const p = TL.path; return p.a === p.b ? p.a || 'right' : p.a === 'mine' ? 'wash' : 'face'; },
  // 고른 문장. 첫 고르기에 따라 둘째 고르기의 문장이 달라지기도 한다
  lineOf(q, id) { const k = `${TL.pre}${q}_${id}`, w = q === 'b' && TL.path.a ? k + '_' + TL.path.a[0] : ''; return w && LN(w).length ? w : k; },
  duelStep(dt, h) {
    const D = TL.duel, e = D.e; if (D.end) return; D.t += dt; TL.pt += dt; TL.reel(e, h); TL.stormy(e, dt, TL.duelStorm(e)); TL.line.k = Math.max(TL.line.k, 1 - (e.hp - e.lo) / e.mhp); if (D.t > 80) e.hp = Math.max(e.lo, e.hp - e.mhp * .02 * dt); if (e.hp > e.lo) return;
    D.end = 1; TL.stormEnd(1); TL.halt = 1; TL.line.k = 1; cancel(e); e.jump = null; e.y = 0; e.st = 'act'; e.off = e.soft = 1; e.open = null; for (const z of W.zones) if (z.own === e) z.dead = 1; play(e.an, 'stun', 1, .1); W.slow = .22; W.slowT = .8; fx('hit_big', e.x, 1, e.z, { s: 1.6 }); sfx('boss_die'); fxShake = Math.max(fxShake, .5); GM.mid = null; GM.did['duel' + TL.P.no] = Math.round(D.t);
    for (const q of [...W.en]) if (!q.big && !q.dead) hitEn(q, 9999, q.x - e.x, q.z - e.z, 12, 'hit_s', 'item'); GM.picks++; GM.sure = Math.max(GM.sure, 1); GM.heal(1); GM.spill(e.x, e.z, DB.rule.hunt.mid); TL.prize(e, 2); TL.lullOn(); TL.duelEnd(e);
  },
  duelStorm(e) { return { tgaxe: 'crack', tgdiz: 'roll' }[e.id] || 'hide'; },
  duelEnd(e) {
    const h = W.hero; if (TL.P.no === 3) { const T = TL.near1('door', h, 0, -4.6, 4.6, 12); TL.after(1, () => { TL.duo('by3', e); play(e.an, 'eat', .7, .1, 1); }); TL.after(1.9, () => { fx('sparkup', e.x, 0, e.z, { s: 1.2 }); sfx('unseal'); TL.lights = [0, 1].map(i => ({ t: -i * .15, sun: i, x0: e.x, z0: e.z, x1: T.x + (i ? 1 : -1) * 1.1, z1: T.z + .5 })); }); TL.after(3, () => TL.flee(e)); TL.after(4.6, () => TL.gather(W.hero, () => { TL.voice('sib', 'light', 3.4, T); TL.after(2.6, () => TL.done(W.hero)); }, 1)); }
    else { TL.after(.8, () => TL.duo('by5', e)); TL.after(2.8, () => TL.flee(e)); TL.after(4.6, () => TL.gather(W.hero, q => TL.done(q), 1)); }
  },

  // ── 4쪽 우물: 물에 비친 오누이를 보고 풍덩. 솟는 물을 피하고, 젖어서 무거워진 호랑이를 때린다
  wellOn(h) { const w = TL.near1('well', h, 3.6, -3, 3.4, 7), e = TL.beast('tgwet', TL.inX(w.x + 11), w.z + 1, TL.P.thp, 1, { st: 'act', off: 1, soft: 1 }); GM.mid = null; TL.tg = { k: 'well4', e, st: 'go', t: 0, sp: 0 }; sfx('growl_s'); },
  well4(dt, h, R) {
    const e = R.e, w = TL.well; R.t += dt; if (e.gone) return TL.ended(); if (e.st === 'leave') return;
    if (R.st === 'go') { const dx = w.x + 2.6 - e.x, dz = w.z + .7 - e.z, d = hyp(dx, dz) || 1, v = Math.min(d, 7 * dt); e.x += dx / d * v; e.z += dz / d * v; e.an.ft = -1; play(e.an, d > .2 ? 'walk' : 'idle', 1.3, .1); if (d < .2) { R.st = 'peek'; R.t = 0; if (R.re) TL.voice('tiger', 'w1', 2.4, e); else TL.chat('well', h, { e, keep: 1, turn: 1, end: () => R.t = 1.7 }); } }
    else if (R.st === 'peek') { if (R.t > 2.3) { R.st = 'dive'; R.t = 0; play(e.an, 'jump', 1, .06, 1); R.x = e.x; R.z = e.z; } }
    else if (R.st === 'dive') { const k = Math.min(1, R.t / .75); e.x = lerp(R.x, w.x, k); e.z = lerp(R.z, w.z + .1, k); e.y = Math.sin(k * Math.PI) * 3.4 + k * .8; if (k >= 1) { R.st = 'under'; R.t = 0; e.hid = 1; e.y = 0; fx('geyser', w.x, .8, w.z, { s: 1.5 }); sfx('splash'); fxShake = Math.max(fxShake, .4); W.msg = { text: '풍덩! 솟는 물을 피하자', t: 2 }; } }
    else if (R.st === 'under') { if ((R.sp -= dt) <= 0 && R.t < 7.6) { R.sp = .62; const mk = (x, z) => mkZone(e, { p: { name: '우물에서 솟는 물' } }, { sh: 'circle', r: 1.5, warn: 1, act: .16, fx: 'geyser', fs: .85 }, { x, z }); mk(h.x + h.vx * .35, h.z + h.vz * .35); for (let i = 0; i < 2; i++) { const a = rr() * TAU, q = 2.6 + rr() * 3; mk(h.x + Math.cos(a) * q, h.z + Math.sin(a) * q); } } if (R.t > 8.8) { R.st = 'out'; R.t = 0; e.hid = 0; const z = mkZone(e, { p: { name: '우물에서 튀어나옴' } }, { sh: 'circle', r: 2.5, warn: 1.1, act: .12, fx: 'splash', fs: 1.6 }, { x: h.x, z: h.z }); e.x = w.x; e.z = w.z; e.jump = { t: 0, T: 1.1, high: 5, x: w.x, z: w.z, zn: z }; play(e.an, 'jump', 1, .06, 1); fx('geyser', w.x, .8, w.z, { s: 1.5 }); sfx('splash'); } }
    else if (R.st === 'out') { if (!e.jump) { R.st = 'fight'; R.t = 0; e.st = 'move'; e.off = e.soft = 0; e.cool = 2.4; e.tint = [.62, .78, 1]; GM.mid = e; e.open = { t: DB.rule.tale.open, mul: DB.rule.tale.mul }; if (!R.re) TL.duo('wet', e); else TL.voice('tiger', 'w3', 2.6, e); } }
    else { TL.reel(e, h); if (rr() < dt * 7) fx('step', e.x, 0, e.z, { s: 1.4 }); if (R.t > 14 && !R.re && !R.done && e.st === 'move' && !e.run && !e.jump) { R.re = 1; R.st = 'go'; R.t = 0; R.sp = 0; e.st = 'act'; e.off = e.soft = 1; e.open = null; GM.mid = null; TL.near1('well', h, 3.6, -3, 3.4, 9); return; } TL.lastFour(e, R, R.re ? 18 : 99); }
  },
  // 우물도 부엌도 끝은 같다: 보물 궤를 남기고 달아난다
  lastFour(e, R, max) { if (R.end) { if ((R.end -= .0167) <= 0) TL.flee(e, 'by4'), R.end = 0; return; } if (R.done) return; if (e.hp <= e.lo || R.t > max) { R.done = 1; if (TL.last()) TL.lullOn(); if (e.hp <= e.lo) TL.fall(e, 1.8, '호랑이가 비틀거린다!'); TL.prize(e, e.hp <= e.lo ? 2 : 1); GM.did.four = e.hp <= e.lo ? 1 : 0; R.end = 1.6; } },

  // ── 4쪽 부엌: 접시와 솥뚜껑이 날아다닌다. 떨어진 솥뚜껑을 밟으면 호랑이에게 되돌아간다
  kitchenOn(h) { const c0 = TL.cast.tg, w = TL.near1('sot', h, 3.6, -3, 3.4, 7); delete TL.cast.tg; TL.dlOff('pile'); const e = TL.beast('tgdish', c0 && hyp(c0.x - w.x, c0.z - w.z) < 5 ? c0.x : w.x + 1.6, w.z + 1.4, TL.P.thp * 1.35, 0); TL.tg = { k: 'kitchen4', e, t: 0 }; e.cool = 1.8; sfx('growl_s'); TL.chat('dish', h, { e }); },
  kitchen4(dt, h, R) { const e = R.e; R.t += dt; if (e.gone) return TL.ended(); if (e.st === 'leave') return; TL.reel(e, h); if (!R.done) TL.stormy(e, dt, 'plates'); if (!TL.st) TL.lastFour(e, R, 48); },
  dropped(z) { if (z.v.tl === 'axe') TL.axDrop(z); if (z.v.tl === 'lid') { TL.lids.push({ x: z.x, z: z.z, t: 0, a: rr() * 6 }); if (TL.lids.length > 5) TL.lids.shift(); } },
  // 되돌아갈 물건이 날아갈 상대
  lidFoe() { return TL.tg && TL.tg.k === 'kitchen4' ? TL.tg.e : null; },
  lidStep(dt, h) { for (const l of TL.lids) { l.t += dt; if (l.fly) { l.fly.t += dt / .42; if (l.fly.t >= 1) { l.t = 99; const e = l.fly.e; if (!e.dead && !e.gone && e.st !== 'leave' && e.st !== 'act') { fx('counter', e.x, 0, e.z, { s: 1 }); sfx('tophit'); sfx('heavy'); GM.did.lid = (GM.did.lid || 0) + 1; TL.hurt(e, .05); if (e.hp > e.lo) { cancel(e); e.jump = null; e.y = 0; stun(e, DB.rule.tale.open * .7, DB.rule.tale.mul); } W.msg = { text: l.art ? '퉁! 되돌려 보냈다' : '땡! 솥뚜껑이 되돌아갔다', t: 1.4, good: 1 }; } } continue; } const e = TL.lidFoe(); if (e && l.t > .35 && e.st !== 'leave' && hyp(h.x - l.x, h.z - l.z) < 1.25) { l.fly = { t: 0, e, x0: l.x, z0: l.z }; sfx('tophit'); fx('ttkpop', l.x, 0, l.z); } } TL.lids = TL.lids.filter(l => l.t < 13); },

  // 쏟아진 참기름: 밟은 적은 그 자리에서 미끄러져 넘어진다
  oilStep(dt) { const L = W.pud.filter(p => p.kind === 'oil' && p.l > .4); if (!L.length) return; for (const e of W.en) { if (e.big || e.dead || e.born > 0 || (e.slN || 0) > W.t) continue; for (const p of L) if (hyp(e.x - p.x, e.z - p.z) < p.r) { e.slN = W.t + 2.6; e.hold = 1.1; e.kx += (e.vx || 0) * 2.4; e.kz += (e.vz || 0) * 2.4; punch(e.an, 6, (e.an.ft < 0 ? 1 : -1) * 900); if (W.kc++ < 6) fx('slip', e.x, 0, e.z, { s: .8 }); break; } } },

  // ── 5쪽. 나무 위: 호랑이가 나무를 오르면 참기름 단지를 차서 미끄러뜨린다
  treeOn(h, dx, dz) { const T = TL.put1('tree', h, dx || 0, dz === undefined ? -3.6 : dz, 5); TL.kidsOn('tree'); TL.jarsOn([[-4.4, 1.6], [4.4, 1.6], [0, 4.6]].map(([x, z]) => [T.x + x, T.z + z])); },
  jarsOn(L) { TL.jars = L.map(([x, z], i) => { W.clr.push({ x, z, r: 1.4 }); return { x, z, cd: 0, up: Math.max(W.t, TL.rise + .7) + i * .12 }; }); },
  climbOn(h) { const t = TL.tree, e = TL.beast('tiger', TL.inX(t.x + 12), t.z + 1, TL.P.thp * .8, 1, { st: 'act', off: 1, soft: 1 }); GM.mid = null; TL.tg = { k: 'climb5', e, st: 'go', t: 0, slips: 0, tries: 0 }; sfx('growl'); },
  climb5(dt, h, R) {
    const e = R.e, T = TL.tree; R.t += dt; if (e.gone) return TL.ended(0); const top = TL.kids && TL.kids.sis || { x: T.x, z: T.z, h: 5 };
    if (R.st === 'go') { const dx = T.x + .3 - e.x, dz = T.z + .5 - e.z, d = hyp(dx, dz) || 1, v = Math.min(d, 7.5 * dt); e.x += dx / d * v; e.z += dz / d * v; if (Math.abs(dx) > .2) e.an.ft = dx < 0 ? -1 : 1; play(e.an, 'walk', 1.5, .1); if (d < .15) { R.st = 'up'; R.t = 0; R.tries++; if (R.tries === 1) TL.chat('climb', h, { e, keep: 1, end: () => GM.tell('teach', 'oil') }); } }
    else if (R.st === 'up') { play(e.an, 'climb', 1, .12); e.y = 4.6 * Math.min(1, R.t / 9.5); if (R.t > 9.5) { R.st = 'shake'; R.t = 0; TL.voice('bro', 'near', 2.2, TL.kids.bro); } }
    else if (R.st === 'shake') { e.x = T.x + .3 + Math.sin(R.t * 40) * .1; if (R.t > .9) { R.st = 'drop'; R.t = 0; R.y = e.y; } }
    else if (R.st === 'slide' || R.st === 'drop') { const k = Math.min(1, R.t / .5); e.y = R.y * (1 - k * k); play(e.an, 'fall', 1.2, .06, 1); if (k >= 1) { e.y = 0; const oil = R.st === 'slide'; e.off = e.soft = 0; GM.mid = e; R.st = 'fight'; R.t = 0; R.max = oil ? 9.5 : 8; e.st = 'move'; fx('slam', e.x, 0, e.z, { s: 1.4 }); if (oil) { R.slips++; GM.did.slip = (GM.did.slip || 0) + 1; TL.hurt(e, .08); TL.fall(e, 3.6, '주르륵, 쿵!'); TL.voice('tiger', 'slip', 2, e); if (R.slips > 1) TL.after(1.4, () => TL.voice('sis', 'laugh', 2.6, top)); } else { stun(e, 1.2, 1.3); } } }
    else if (R.st === 'fight') { TL.reel(e, h); if (e.hp <= e.lo || R.slips > 1 && R.t > 4.2 || R.tries > 2 && R.t > R.max) { cancel(e); e.jump = null; e.y = 0; const c = TL.cast.tg = { an: e.an, x: e.x, z: e.z, s: e.s, tx: T.x + 2.6, tz: T.z + 1.2, sp: 4 }; TL.comeIn(c, c.tx, c.tz, 4); e.gone = 1; GM.mid = null; TL.prize(e, 1); TL.hurry = 1; TL.lullOn(); R.st = 'over'; } else if (R.t > R.max && !e.run && !e.jump && e.st === 'move') { e.st = 'act'; e.off = e.soft = 1; e.open = null; GM.mid = null; R.st = 'go'; R.t = 0; } }
  },
  jarStep(dt, h) {
    const R = TL.tg && TL.tg.k === 'climb5' ? TL.tg : null; for (const j of TL.jars) {
      if (j.cd > 0) { if ((j.cd -= dt) <= 0) { j.up = W.t; fx('ttkpop', j.x, 0, j.z); } continue; } if (W.t < j.up + .4) continue;
      if (j.fly) { if ((j.fly.t += dt / .45) >= 1) { j.fly = null; j.cd = 7; const T = TL.tree; fx('oilpop', T.x, R ? R.e.y * .6 : 1, T.z + .4, { s: 1.4 }); sfx('jar'); if (R && R.st === 'up') { R.st = 'slide'; R.y = R.e.y; R.t = 0; fx('slip', T.x, R.y * .5, T.z + .5, { s: 1.4 }); sfx('slip'); } } continue; }
      j.hot = R && R.st === 'up' && R.t > .7 && !TL.jars.some(q => q.fly) ? 1 : 0; if (j.hot && hyp(h.x - j.x, h.z - j.z) < 1.15 + h.d.r) { j.fly = { t: 0 }; sfx('throw'); continue; }
      const e = TL.duel ? TL.duel.e : TL.bs ? GM.bosses[0] : null; if (e && !e.dead && (e.dash && e.dash.t > 0 || e.landT > W.t) && hyp(e.x - j.x, e.z - j.z) < e.d.r + .8) { j.cd = TL.bs ? 7 : 10; fx('oilpop', j.x, 0, j.z, { s: 1.5 }); sfx('jar'); W.pud.push({ x: j.x, z: j.z, r: 2, kind: 'oil', l: 5, m: 5, rot: rr() * 6, why: { who: '', pat: '' } }); fx('slip', e.x, 0, e.z, { s: 2 }); GM.did.slip = (GM.did.slip || 0) + 1; if (TL.bs) TL.crack(e, '주르륵! 참기름에 미끄러졌다', 'oil'); else { TL.hurt(e, .06); TL.fall(e, 3, '주르륵! 참기름에 미끄러졌다'); } }
    }
  },
  pick2(h) { TL.lullOn(); GM.heal(1); const T = TL.near1('tree', h, 0, -3.6, 5, 13), c = TL.cast.tg || (TL.cast.tg = { an: newAnim('tiger', '', 'walk'), x: T.x + 9, z: T.z + 1.2, s: 4.6, sp: 6 }); TL.soft = .5; TL.line.k = 1; if (c) { c.tx = T.x + 2.6; c.tz = T.z + 1.2; } TL.after(1, () => TL.voice('tiger', 'ask', 2.8, c)); TL.after(2.9, () => { TL.halt = 1; TL.sweep('scrap'); }); TL.after(3.8, () => TL.ask('b')); },

  // ── 6쪽. 호랑이가 까닭을 털어놓고, 마지막 싸움이 시작된다
  bossIn(h) { TL.lullOn(); TL.sign(h.x + 14, h.z - 3.4, h.x + 7, h.z - 3.6, q => TL.mvOn('boss', q, r => { const c = TL.cast.tg; TL.halt = 0; GM.enter(r); if (c) { c.tx = W.arena.x; c.tz = W.arena.z - 4.4; c.sp = 8; } })); },
  bossOn(A) { const b = GM.bosses[0], c = TL.cast.tg; if (c) { b.x = c.x; b.z = c.z; b.cool = 1; } if (TL.way() === 'mr') b.an.skin = 'apr'; b.res = DB.rule.tale.resB; b.sw = DB.rule.tale.first; delete TL.cast.tg; TL.write(TL.pre + 'p6b'); TL.anvil = TL.fly = null; TL.bs = { s: 0, ok: 0, gt: -1, t: 0 }; b.st1 = 1; TL.stage(0, b, A); },
  LO: [.72, .42, .02], USE: ['떡', '참기름', '썩은 줄'],
  // 단계마다 쓸 것이 다르다: 떡메 → 참기름 단지 → 썩은 동아줄
  mute() { return 0; }, // 1이면 소녀의 공격이 멈춘다(말해 줄 차례)
  stage(n, b, A) { W.soft = 0; Object.assign(TL.bs, { s: n, ok: 0, gt: -1, hint: 0, t: 0 }); b.inv = 0; b.lo = Math.round(b.mhp * TL.LO[n]); TL.anvil = null; TL.jars = []; TL.ropes = []; if (n === 0) TL.anvilOn(...TL.spot(5, b)); if (n === 1) TL.jarsOn([-.52, 1.57, 3.66].map(a => [A.x + Math.cos(a) * A.r * .55, A.z + Math.sin(a) * A.r * .48])); TL.bs.pr = n === 2 ? 1 : 0; TL.bs.go = TL.bs.gold = null; if (n) TL.stormEnd(1); b.sw = n ? 4 : 3; GM.log.push([Math.round(GM.T + GM.bossT), '보스 ' + (n + 1) + '단계']); GM.tell('stage', n); },
  // 마지막 단계의 처음: 숨을 고른 호랑이가 오누이를 따라 하늘에 빌고, 줄이 두 가닥 내려온다
  prayStep(dt, b, A) {
    const B = TL.bs; if (B.pr === 1) { if (b.st !== 'move' || b.run || b.jump || b.dash || b.rage > 0) return; B.pr = 2; B.prT = 2.9; b.st = 'act'; b.inv = 1; b.an.ft = -1; TL.duo('pray', b); return; } if ((B.prT -= dt) > 0) return;
    B.pr = 0; b.inv = 0; b.st = 'move'; b.mood = 0; b.cool = 1.6; b.sw = 6; TL.ropes = [['S', .5], ['R', Math.PI + .3]].map(([kind, a], i) => ({ kind, x: A.x + Math.cos(a) * A.r * .54, z: A.z + Math.sin(a) * A.r * .46, k: -i * .3, cd: 0, on: null, ph: i * 2 })); sfx('ropein'); TL.after(.9, () => TL.voice('tiger', 'bs5', 2.4, b));
  },
  // 힘이 다하면 두 줄을 번갈아 보며 고르다가, 소녀에게서 먼 쪽으로 달려간다. 그래서 튼튼한 줄 앞을 막아서면 썩은 줄을 탄다. 썩은 줄이면 툭 끊어져 끝, 튼튼한 줄이면 매달려 기운을 차린다. 그동안 많이 때리면 떨어진다
  // 몇 번 되살아나고 나면 하늘이 튼튼한 줄을 거두어 간다. 그래서 끝은 언제나 썩은 줄이다
  finale(dt, b, A) {
    const B = TL.bs; if (B.gold) return TL.goldStep(dt, b, A);
    if (!B.go) {
      if (b.st !== 'move' && b.st !== 'act' && b.st !== 'stun') return; TL.stormEnd(1); cancel(b); b.jump = null; b.y = 0; b.st = 'act'; b.inv = 1; b.open = null; const S = TL.ropes.find(q => q.kind === 'S'), R = TL.ropes.find(q => q.kind === 'R'); for (const q of [S, R]) if (q && q.cd > 0 && q.cd < 90) { q.cd = 0; q.k = Math.max(q.k, .3); }
      if (S && S.cd < 90 && (B.up || 0) > (GM.df.more || 0)) { S.cd = 99; TL.duo('gone', b); B.go = R; B.gw = 3.6; } else { B.go = R; B.pick = S; B.gw = 3.4; TL.duo('rope', b); W.msg = { text: '튼튼한 줄 앞을 막아서자!', t: 2.8, bad: 1 }; } play(b.an, 'stun', .8, .1, 1); return;
    }
    if ((B.gw -= dt) > 0) { if (B.pick) { const h = W.hero, S = B.pick, R = TL.ropes.find(q => q.kind === 'R'), g = hyp(S.x - h.x, S.z - h.z) > hyp(R.x - h.x, R.z - h.z) ? S : R; B.go = g; b.an.ft = (B.gw > 1.1 ? Math.sin(B.gw * 4.4) > 0 ? S : R : g).x < b.x ? -1 : 1; } return; }
    if (B.pick) { B.pick = null; if (B.go.kind !== 'S') TL.duo('run', b); GM.log.push([Math.round(GM.T + GM.bossT), B.go.kind === 'S' ? '금동아줄로' : '썩은 줄로']); }
    const p = B.go, dx = p.x - b.x, dz = p.z + .1 - b.z, d = hyp(dx, dz) || 1, v = Math.min(d, 9.5 * dt); b.x += dx / d * v; b.z += dz / d * v; if (Math.abs(dx) > .2) b.an.ft = dx < 0 ? -1 : 1; b.mood = 0; play(b.an, 'dash', 1, .1); if (d > .4) return;
    if (p.kind === 'R') { p.k = 1; return TL.grab(p, b); } b.st = 'rope'; b.inv = 0; b.mood = 0; p.on = { e: b, t: 0, gold: 1 }; B.gold = { p, t: 0, up: 0, hp: b.hp, x: b.x, z: b.z }; TL.duo('gold', b); W.msg = { text: '호랑이가 금동아줄을 탄다! 떨어뜨리자!', t: 2.2, bad: 1 }; sfx('climb');
  },
  goldStep(dt, b, A) {
    const B = TL.bs, G = B.gold, T = 5.2, heal = b.mhp * .2; G.t += dt;
    if (G.fall === undefined) {
      b.st = 'rope'; b.x = G.p.x; b.z = G.p.z + .1; b.y = 4.4 * Math.min(1, G.t / T); play(b.an, 'climb', 1.1, .12); const g = heal * dt / T; G.up += g; b.hp = Math.min(b.mhp, b.hp + g); if ((G.fx = (G.fx || 0) - dt) <= 0) { G.fx = .5; fx('sparkup', b.x, b.y * .6, b.z, { s: 1.1 }); sfx('climb'); }
      if (G.hp + G.up - b.hp > b.mhp * .075) { G.fall = 0; G.y = b.y; play(b.an, 'fall', 1.2, .06, 1); sfx('slip'); } else if (G.t >= T) { G.fall = 0; G.y = b.y; G.ok = 1; play(b.an, 'jump', 1, .06, 1); TL.duo('rested', b); } return;
    }
    G.fall += dt / (G.ok ? .6 : .42); const k = Math.min(1, G.fall); b.y = G.y * (1 - k * k); if (k < 1) return; b.y = 0; G.p.on = null; B.gold = B.go = null; B.gt = -1; B.up = (B.up || 0) + 1; GM.did.gold = B.up; fx('slam', b.x, 0, b.z, { s: 1.5 }); fxShake = Math.max(fxShake, .5); b.st = 'move'; b.cool = 1.2; b.sw = 5; if (!G.ok) { GM.did.golddrop = (GM.did.golddrop || 0) + 1; TL.fall(b, 4, '쿵! 금동아줄에서 떨어졌다'); TL.duo('drop', b); } else play(b.an, 'land', 1, .04, 1);
  },
  // 아주 센 아이가 와도 이야기가 눈 깜짝할 새 끝나지 않게, 너무 몰아치는 만큼은 덜 아프다. 센 아이가 더 빨리 이기는 것은 그대로다
  tough(dt, b) { const B = TL.bs, D = b.mhp / DB.rule.tale.long; B.w = (B.w || 0) + dt; B.ls = (B.ls || 0) + Math.max(0, (b.hpL === undefined ? b.hp : b.hpL) - b.hp); b.hpL = b.hp; if (B.w < 1) return; const raw = B.ls / B.w / (B.m || 1); B.raw = B.raw === undefined ? raw : B.raw + (raw - B.raw) * .45; B.w = B.ls = 0; B.m = B.raw <= D ? 1 : (D + .2 * (B.raw - D)) / B.raw; b.tough = B.m; b.res = DB.rule.tale.resB * B.m; },
  boss(dt) {
    const A = W.arena, b = GM.bosses[0], B = TL.bs, h = W.hero; TL.tick(dt, h); if (!B || !b || !A || b.dead) return; B.t += dt; TL.tough(dt, b); TL.line.k = Math.max(TL.line.k, Math.min(.97, 1 - b.hp / b.mhp));
    if (B.pr) TL.prayStep(dt, b, A); else if (B.s === 2 && B.gt >= 0 && !TL.ropes.some(p => p.on && !p.on.gold)) TL.finale(dt, b, A);
    if (b.hp <= b.lo + .5 && b.st !== 'rope' && !B.pr && !B.go) { if (B.ok && B.s < 2) return TL.stage(B.s + 1, b, A); if (B.gt < 0 && b.st !== 'stun') { B.gt = 0; b.inv = 1; b.open = null; if (B.s < 2) TL.duo('gate' + (B.s + 1), b); GM.tell('gate', B.s); GM.log.push([Math.round(GM.T + GM.bossT), '버티기 ' + (B.s + 1)]); } }
    if (!B.pr && !B.go) TL.stormy(b, dt, TL.BST[B.s]); if (B.gt >= 0) { B.gt += dt; if (B.s === 2) B.gt = Math.min(B.gt, 1); if (B.gt > 5 && !B.hint) { B.hint = 1; TL.voice('gran', 'g' + (B.s + 1), 4); } if (B.gt > 11 && b.st === 'move' && !b.run && !b.jump) { TL.voice('tiger', 'tire', 2.4, b); GM.did.tired = (GM.did.tired || 0) + 1; return TL.crack(b, '호랑이가 지쳤다', 'tire'); } }
    if (B.s === 0 && !TL.anvil && !TL.fly && b.st !== 'stun' && !B.ok && (B.re = (B.re === undefined ? 3 : B.re) - dt) <= 0) { B.re = 3; TL.anvilOn(...TL.spot(5, b)); }
    for (const p of TL.ropes) { if (p.on) { if (p.on.gold) p.k = 1; else TL.climb(p, dt); continue; } if (p.cd > 0) { p.k = Math.max(0, p.k - dt * 3); if (p.cd < 90 && (p.cd -= dt) <= 0) TL.hang(p, A); } else p.k = Math.min(1, p.k + dt * 1.6); }
    b.mad = b.ph > 0 || b.rage > 0 || B.gt >= 0 ? 1 : 0; const j = B.go ? null : b.jump, p = j && TL.ropes.find(q => q.kind === 'R' && q.cd <= 0 && !q.on && q.k > .8); if (p && (j.rp || j.zn.t < j.T * .55 && hyp(p.x - h.x, p.z - h.z) < 5)) { j.rp = 1; const k = Math.min(1, dt * 22); j.zn.x += (p.x - j.zn.x) * k; j.zn.z += (p.z - j.zn.z) * k; }
  },
  // 이야기 속 방법에 걸려 무너진다. 버티고 있었다면 다음 단계로 넘어간다
  crack(b, text, how) { const B = TL.bs, gated = B.gt >= 0; b.inv = 0; if (how !== 'tire') GM.did.trick = (GM.did.trick || 0) + 1; if (B.s === 2 && gated) { TL.red = 1; b.lo = 0; W.msg = { text: '수숫대에 엉덩이를 콕!', t: 2.4, good: 1 }; b.hp = 0; kill(b, 0, 1, 0); return; } B.ok = 1; B.gt = -1; B.hint = 0; if (gated) TL.stage(B.s + 1, b, W.arena); TL.hurt(b, .08); TL.fall(b, 4.6, text); },

  // ── 하늘에서 동아줄: S는 튼튼한 줄(산울림을 피하는 곳), R은 썩은 줄(호랑이를 꾀는 곳)
  hang(p, A) { const h = W.hero; for (let i = 0; i < 20; i++) { const a = rr() * TAU, x = A.x + Math.cos(a) * A.r * .56, z = A.z + Math.sin(a) * A.r * .48; if (hyp(x - h.x, z - h.z) < 2.6 || TL.ropes.some(q => q !== p && (hyp(q.x - x, q.z - z) < 5 || Math.abs(q.x - x) < 4.4))) continue; p.x = x; p.z = z; break; } p.k = 0; sfx('ropein'); },
  grab(p, e) { TL.bs.ost = 1; cancel(e); e.jump = null; e.st = 'rope'; e.open = null; p.on = { e, t: 0, x: e.x, z: e.z }; for (const z of W.zones) if (z.own === e) z.dead = 1; W.msg = { text: '호랑이가 썩은 줄을 탄다!', t: 1.2 }; sfx('climb'); if (TL.bs.gt >= 0) TL.duo('last', e, .3); return 1; },
  land(e) { e.landT = W.t + .12; const p = TL.ropes.find(q => q.kind === 'R' && q.cd <= 0 && !q.on && q.k > .8 && hyp(q.x - e.x, q.z - e.z) < e.d.r + 1.5); return p ? TL.grab(p, e) : 0; },
  climb(p, dt) {
    const c = p.on, e = c.e; if (e.dead) { p.on = null; p.cd = 9; return; } c.t += dt; const H = 7.4; e.st = 'rope'; e.x = lerp(c.x, p.x, Math.min(1, c.t * 4)); e.z = lerp(c.z, p.z + .1, Math.min(1, c.t * 4));
    if (c.t < 1.05) { play(e.an, 'climb', 1.2, .12); e.y = H * Math.min(1, c.t / 1.05); } else if (c.t < 1.5) { if (!c.cut) { c.cut = 1; p.k = 0; fx('ropesnap', p.x, 0, p.z); sfx('snap'); play(e.an, 'fall', 1.2, .06, 1); } const q = (c.t - 1.05) / .45; e.y = H * (1 - q * q); }
    else { e.y = 0; p.on = null; p.cd = 8; fx('slam', e.x, 0, e.z, { s: 1.6 }); fx('grains', e.x, 0, e.z, { s: 2.4 }); fxShake = Math.max(fxShake, .55); GM.did.rope = (GM.did.rope || 0) + 1; e.st = 'move'; for (const q of [...W.en]) if (!q.big && !q.dead && hyp(q.x - e.x, q.z - e.z) < 4.5) hitEn(q, 9999, q.x - e.x, q.z - e.z, 11, 'hit_s', 'item'); TL.crack(e, '쿵! 썩은 줄이 끊어졌다', 'rope'); }
  },
  // 산울림을 피하는 자리: 튼튼한 줄 곁
  holes(v) { const L = TL.ropes.filter(p => p.kind === 'S' && p.k > .3); return L.length ? L.map(p => ({ x: p.x, z: p.z, r: v.r })) : null; },

  cb(k, d) {
    if (k === 'land') { if (TL.tg && d === TL.tg.e) { const R = TL.tg, A = TL.anvil; if (R.kick === 2) { R.kick = 3; if (A && !A.done) { const [x, z] = TL.spot(5.2, d); A.mv = { x0: A.x, z0: A.z, x1: x, z1: z, t: 0 }; sfx('swipe'); } } d.landT = W.t + .12; return 1; } if (TL.duel && d === TL.duel.e) d.landT = W.t + .12; if (GM.bosses.includes(d)) return TL.land(d); }
    if (k === 'drop') { TL.dropped(d); return 1; }
    if (k === 'kill' && d.d && d.d.oil && W.pud.length < 14) W.pud.push({ x: d.x, z: d.z, r: 1.9, kind: 'oil', l: 7, m: 7, rot: rr() * 6, why: { who: '', pat: '' } }); if (k === 'bossDie' && GM.bosses.includes(d)) { TL.ropes.forEach(p => { p.on = null; p.cd = 99; }); TL.jars = []; TL.anvil = null; TL.st = null; TL.seals[6] = 1; TL.pm = 100; if (TL.line) TL.line.k = 1; } return 0;
  },
  // 화면 밖을 가리키는 화살표
  marks() { if (TL.go) return [TL.goMark()]; const L = [], T = TL.tg; for (const w of WV.on) if (w.c && WV.live(w.c)) L.push([w.c, 'chest', '#f4c552', 1.2]); if (TL.scrib) for (const o of TL.scrib.L) if (!o.ok) L.push([o, 'blot', '#74dcc4', .3]); if (TL.rest && TL.rest.out) L.push([TL.rest.out, TL.rest.no === 5 ? 'ropeS' : 'doorh', '#f4c552', 1]); if (TL.anvil && !TL.anvil.done) L.push([TL.anvil, 'ttkme', '#74dcc4', 1]); for (const j of TL.jars) if (j.hot || TL.bs && !(j.cd > 0)) L.push([j, 'oilj', '#74dcc4', .8]); for (const l of TL.lids) if (!l.fly) L.push([l, 'lidp', '#74dcc4', .3]); if (T && T.e && !T.e.hid && T.e.st !== 'leave') L.push([T.e, 'raid', '#ffa56b', 2]); if (TL.duel && !TL.duel.end) L.push([TL.duel.e, 'raid', '#ffa56b', 2]); if (TL.cast.tg && !TL.cast.tg.wash && !TL.mv && TL.P.no > 2 && !TL.bs) L.push([TL.cast.tg, 'raid', '#ffa56b', 2]); return L; },
  // 봇이 갈 곳
  goal(h) {
    if (TL.turn || TL.seal || TL.mv) return null; if (TL.go) return { x: TL.go.b.x, z: TL.go.b.z + 2.4, r: .8, w: 1.7 }; if (TL.rest) return TL.rest.out ? { x: TL.rest.out.x, z: TL.rest.out.z, r: .4, w: 1.5 } : null; const Q = TL.st; if (Q && Q.k === 'hide' && Q.in === 'peek') return { x: Q.tx, z: Q.tz, r: .5, w: 1.6 }; const A = TL.anvil, T = TL.tg, by = L => L.slice().sort((a, b) => hyp(a.x - h.x, a.z - h.z) - hyp(b.x - h.x, b.z - h.z))[0]; if (A && !A.done && !A.mv) return { x: A.x, z: A.z, r: .5, w: 1.5 }; const ink = TL.scrib && by(TL.scrib.L.filter(o => !o.ok)); if (ink) return { x: ink.x, z: ink.z, r: .5, w: 1.4 }; const hot = by(TL.jars.filter(j => j.hot)); if (hot) return { x: hot.x, z: hot.z, r: .2, w: 1.5 }; const lid = T && T.k === 'kitchen4' && by(TL.lids.filter(l => !l.fly)); if (lid) return { x: lid.x, z: lid.z, r: .2, w: 1.4 };
    if (GM.items.some(i => i.k === 'chest')) return null; const e = TL.duel && !TL.duel.end ? TL.duel.e : T && T.e.st !== 'leave' && !T.e.off ? T.e : null; if (e) return { x: e.x, z: e.z, r: e.d.r + 2.6, w: .7 };
    if (GM.st === 'boss') { const b = GM.bosses[0]; if (!b) return null; const sf = W.zones.some(z => z.v.rope && z.t < z.warn) && TL.ropes.find(q => q.kind === 'S'); if (sf) return { x: sf.x, z: sf.z, r: .7, w: 2 }; const j = by(TL.jars.filter(j => !(j.cd > 0))); if (j) { const dx = j.x - b.x, dz = j.z - b.z, d = hyp(dx, dz) || 1; return { x: j.x + dx / d * 2.2, z: j.z + dz / d * 2.2, r: .6, w: 1 }; } const p = TL.ropes.find(q => q.kind === 'R' && q.cd <= 0 && !q.on); if (p) return { x: p.x, z: p.z, r: b.jump || b.run && b.run.id === 'k_leap' ? .8 : 2.2, w: 1 }; return { x: b.x, z: b.z, r: b.d.r + 2.6, w: .5 }; } return null;
  },

  // ── 그리기
  up(o, s) { const k = clamp((W.t - (o.up || 0)) / .5, 0, 1); return k <= 0 ? 0 : (1 + Math.sin(k * Math.PI) * .16 * (1 - k)) * (1 - (1 - k) ** 3) * (s || 1); },
  draw(t) {
    WV.draw(t); if (TL.go) { const b = TL.go.b, q = .5 + .5 * Math.sin(t * 5); put('under', 'ring', b.x, .04, b.z + 2, 3.6 + q * .7, 3 + q * .6, { m: 1, c: [1, .84, .42], a: .55 + q * .35 }); lights.push({ x: b.x, z: b.z + 2, r: 6, p: .7, c: [1, .84, .5] }); } TL.axDraw(t); TL.drawSeek(t); TL.drawScrib(t);
    const h = W.hero, UP = v => [v * Math.cos(VIEW.pitch), -v * Math.sin(VIEW.pitch)], KY = TL.keys(), see = (o, r, H) => o.z > h.z && o.z - h.z < H && Math.abs(o.x - h.x) < r || H > 3 && KY.some(q => o.z > q.z + .2 && o.z - q.z < H && Math.abs(o.x - q.x) < r) ? .45 : 1, warmL = (x, z, r, p) => lights.push({ x, z, r, p, c: [1, .84, .5] });
    const D = TL.door, w = TL.well, S = TL.sot, T = TL.tree, m = TL.mom, A = TL.anvil; TL.drawStorm(t); TL.drawAct(t, UP, see, warmL); TL.drawScene(t, UP, see);
    if (D) { const s = TL.up(D, 7.4); if (s) { sha(D.x, D.z, 7 * s / 7.4, .8); put('stand', D.art || (TL.kids && TL.P.no === 3 ? 'doorh0' : 'doorh'), D.x + (D.sh > W.t ? Math.sin(t * 60) * .06 : 0), 0, D.z, 7.4, s, { lit: 1, a: see(D, 3.4, 6) }); const on = D.on === undefined ? 1 : D.on; if (on) { warmL(D.x, D.z + 1.9, 6, (.5 + .05 * Math.sin(t * 5)) * on); put('under', 'glow', D.x, .03, D.z + 1.3, 6, 3.6, { m: 1, add: 1, c: [1, .82, .45], a: .4 * on }); } } }
    if (w) { const s = TL.up(w, 3.6); if (s) { sha(w.x, w.z, 4, .85); const q = TL.tg && TL.tg.st === 'under' ? 1 : 0; put('stand', 'well', w.x + (q || w.sh > W.t ? Math.sin(t * 40) * .05 : 0), 0, w.z, 3.6, s, { lit: 1, a: see(w, 2, 3.4) }); if (q) { put('under', 'ring', w.x, .04, w.z, 5.4, 5.4, { m: 1, add: 1, c: [.5, .85, 1], a: .5 + .3 * Math.sin(t * 9) }); if (Math.random() < .25) fx('ripple', w.x, .9, w.z, { s: 1.4 }); } } }
    if (S) { const s = TL.up(S, 3.8); if (s) { sha(S.x, S.z, 4, .85); put('stand', 'sot', S.x + (S.sh > W.t ? Math.sin(t * 44) * .05 : 0), 0, S.z, 3.8, s, { lit: 1, a: see(S, 2, 3.6) }); warmL(S.x, S.z + 1, 5, .8 + .2 * Math.sin(t * 9)); if (Math.random() < .1) fx({ dur: 1, layers: [{ art: 'puff', life: 1.3, y: 2.6, sp: .3, vy: 1.2, s0: .5, s1: 1.4, c0: '#ffffff', c1: '#ffffff', a: .3, dis: .3 }] }, S.x, 0, S.z); } }
    if (T) { const H = TL.up(T, 6.6), up = TL.tg && TL.tg.st === 'shake' ? Math.sin(t * 44) * .04 : 0; if (H) { sha(T.x, T.z, 5, .8); put('stand', 'sibt0', T.x, 0, T.z, 6.6, H, { lit: 1, lean: Math.sin(t * 1.3) * .015 + up, a: see(T, 2.4, 6) }); warmL(T.x, T.z + .6, 6, .7); } }
    for (const j of TL.jars) { if (j.cd > 0) continue; const s = TL.up(j, 1.7); if (!s) continue; let x = j.x, z = j.z, y = 0, rot = 0; if (j.fly) { const k = clamp(j.fly.t, 0, 1); x = lerp(j.x, T ? T.x : j.x, k); z = lerp(j.z, T ? T.z + .5 : j.z, k); y = Math.sin(k * Math.PI) * 2 + k * 1.8; rot = k * 11; } else { put('under', 'ring', x, .04, z, 3.1, 3.1, { m: 1, add: 1, c: JADE, a: j.hot || TL.bs ? .75 + .25 * Math.sin(t * 9) : .25 }); if (j.hot) { put('under', 'glow', x, .03, z, 4.6, 4.6, { m: 1, add: 1, c: JADE, a: .55 }); lights.push({ x, z, r: 4, p: .9, c: JADE }); } } sha(x, z, 1.7, .7); const q = UP(y); put(j.fly ? 'top' : 'stand', 'oilj', x, q[0] + (j.fly ? .8 : 0), z + q[1], 1.7, s, { m: j.fly ? 2 : 0, rot, lit: j.fly ? 0 : 1 }); }
    for (const l of TL.lids) { if (l.fly) { const k = clamp(l.fly.t, 0, 1), x = lerp(l.x, l.fly.e.x, k), z = lerp(l.z, l.fly.e.z, k), q = UP(.6 + k * 1.6); sha(x, z, 1.6, .5); put('top', l.art || 'lidp', x, q[0], z + q[1], 1.7, l.art ? 1.7 : 1.3, { m: 2, rot: k * 22 }); continue; } const a = clamp((13 - l.t) * 2, 0, 1); put('under', 'ring', l.x, .04, l.z, 3, 3, { m: 1, add: 1, c: JADE, a: (.6 + .3 * Math.sin(t * 8)) * a }); if (l.art) { sha(l.x, l.z, 1.5, .7 * a); put('stand', l.art, l.x, 0, l.z, 1.6, 1.6, { lit: 1, a, lean: Math.sin(t * 7 + l.a) * .05 }); } else put('under', 'lidp', l.x, .06, l.z, 1.9, 1.9, { m: 1, rot: l.a, lit: 1, a }); }
    if (A) TL.drawAnvil(A, t, UP); if (TL.fly) { const F = TL.fly, k = clamp(F.t, 0, 1), x = lerp(F.x0, F.e.x, k), z = lerp(F.z0, F.e.z, k), q = UP(Math.sin(k * Math.PI) * 3 + .8 + k); sha(x, z, 2, .5); put('over', 'glow', x, q[0], z + q[1], 5, 5, { m: 2, add: 1, c: [1, .88, .6], a: .6 }); put('top', 'ttk', x, q[0], z + q[1], 2.3, 2.3, { m: 2, rot: k * 8 }); }
    if (m) { const s = m.hid ? 0 : m.s || 2.5, e = m.hid ? 1 : m.era ? clamp(m.era / 1.1, 0, 1) : 0, hop = Math.abs(Math.sin(m.hop)) * (m.v > .5 ? .13 : .02); if (e < 1) { sha(m.x, m.z, 1.5, .75 * (1 - e)); put('stand', m.art || 'momp', m.x, hop + (m.jump > 0 ? Math.abs(Math.sin(m.hop)) * .3 : 0), m.z, s * m.f, s, { lit: 1, dis: e, lean: Math.sin(m.hop * .5) * (m.v > .5 ? .05 : .015), a: see(m, .9, 1.8) }); } if (e > 0 && !m.took && !m.hid) { sha(m.x, m.z, 1.8, .6 * e); put('stand', 'momc', m.x, 0, m.z, 1.9, 1.9, { lit: 1, a: clamp(m.era - .6, 0, 1) }); } }
    if (TL.toss) { const q = TL.toss, k = clamp(q.t, 0, 1), u = UP(lerp(q.y0, q.y1, k) + Math.sin(k * Math.PI) * 1.2); put('top', 'ttk', lerp(q.x0, q.x1, k), u[0], lerp(q.z0, q.z1, k) + u[1], .8, .8, { m: 2, rot: k * 6 }); }
    for (const k in TL.cast) { const c = TL.cast[k], q = UP(c.y || 0); if (c.hid) continue; sha(c.x, c.z, c.s * .92, .72); drawAnim('stand', c.an, c.x, q[0], c.z + q[1], c.s, { lit: 1, k: c.z, c: c.tint }); } for (const e of W.en) if (e.ttk && !e.dead && e.st === 'stun') { const s = e.an.ft < 0 ? -1 : 1, q = UP(e.s * .5); put('top', 'ttk', e.x + s * e.s * .2 + Math.sin(t * 17) * .08, q[0], e.z + q[1], 2 + Math.sin(t * 11) * .16, 1.8 + Math.cos(t * 11) * .16, { m: 2, rot: Math.sin(t * 13) * .22 }); } else if (e.ck && !e.dead) { const q = UP(e.s * .34); put('over', 'ttk', e.x + (e.an.ft < 0 ? -1 : 1) * e.s * .24, q[0], e.z + q[1], .95, .95, { m: 2, rot: Math.sin(t * 20) * .1 }); }
    for (const l of TL.lights) { if (l.t < 0) continue; const k = clamp(l.t / 1.5, 0, 1), e = k * k * (3 - 2 * k), x = lerp(l.x0, l.x1, e), z = lerp(l.z0, l.z1, e), q = UP(1.2 + Math.sin(k * Math.PI) * 2.6 + Math.sin(t * 2.4 + l.sun * 2) * .16 + e * .5), a = clamp((7 - l.t) * 1.4, 0, 1), c = l.sun ? [1, .74, .3] : [.72, .86, 1]; put('over', 'glow', x, q[0], z + q[1], 4.4, 4.4, { m: 2, add: 1, c, a: .8 * a }); put('top', 'orb', x, q[0], z + q[1], 1.1, 1.1, { m: 2, c: l.sun ? [1, .86, .5] : [.9, .96, 1], a }); lights.push({ x, z, r: 6, p: 1.3 * a, c }); }
    for (const p of TL.ropes) { if (p.k <= 0) continue; const S = p.kind === 'S', L = 14, hot = S && W.zones.some(z => z.v.rope && z.t < z.warn), c = p.on, up = (1 - (p.k * (2 - p.k))) * L, sw = Math.sin(t * 1.1 + p.ph) * .05 + (c ? Math.sin(t * 26) * .04 : 0), art = S ? 'ropeS' : 'ropeR';
      sha(p.x, p.z, 1.2, .6 * p.k); put('under', 'ring', p.x, .04, p.z, 3.2, 3.2, { m: 1, add: 1, c: S ? [1, .84, .42] : JADE, a: (hot || !S ? .7 + .3 * Math.sin(t * (hot ? 20 : 6)) : .5) * p.k }); if (hot) { put('under', 'glow', p.x, .03, p.z, 6, 6, { m: 1, add: 1, c: JADE, a: .7 }); lights.push({ x: p.x, z: p.z, r: 6, p: 1.2, c: JADE }); }
      for (let i = 0; i < 3; i++) { const v = i * L / 3 + up, q = UP(v), T = L / 3; put('over', art, p.x + sw * (v + 2) * .5 - sw * 2, q[0], p.z + q[1], 4.2, T * 1.02, { a: S ? 1 : .96, k: p.z }); } if (S) put('over', 'glow', p.x, UP(2)[0], p.z + UP(2)[1], 2.6, 5, { m: 2, add: 1, c: [1, .84, .4], a: .3 * p.k }); }
  },
  // 떡판과 떡메. 발밑 고리가 차오르고, 1초마다 내리친다
  drawAnvil(A, t, UP) {
    const s = TL.up(A), p = clamp(A.p / A.need, 0, 1), f = A.p % 1, y = A.mv ? Math.sin(A.mv.t * Math.PI) * 3 : 0, q = UP(y), out = A.done ? clamp(1.4 - A.done, 0, 1) : 1; if (!s) return; sha(A.x, A.z, 2.6, .8); if (!A.mv && !A.done) { tele({ sh: 0, x: A.x, z: A.z, r: A.r, p, a: A.on ? .72 : .48, c: [.16, .62, .54] }); put('under', 'ring', A.x, .05, A.z, A.r * 2.3, A.r * 2.3, { m: 1, add: 1, c: JADE, a: .6 + .3 * Math.sin(t * 7) }); lights.push({ x: A.x, z: A.z, r: 5, p: .9 + p, c: [.6, 1, .9] }); }
    const sq = A.hit; put('stand', 'ttkpan', A.x, q[0], A.z - .55 + q[1], 2.5 * (1 + sq * .1), 2.5 * s * (1 - sq * .16), { lit: 1, a: out, rot: A.mv ? A.mv.t * 6 : 0, k: A.z - .55 }); if (A.mv || A.done && A.done > .5) return;
    const up = A.on ? (f < .72 ? f / .72 : 1 - ((f - .72) / .28) ** 2) : .35 + Math.sin(t * 2) * .05, ang = A.hit > .4 ? 1.5 : lerp(1.45, .1, up), L = 1.15, hx = A.x + 1.35, hy = 1.1, cx = hx - Math.sin(ang) * L, cy = hy + Math.cos(ang) * L, u = UP(cy); put('over', 'ttkme', cx, u[0], A.z - .5 + u[1], 2.5, 2.5, { m: 2, rot: ang, a: out, k: A.z }); if (!A.on && !A.done) { const v = UP(3 + Math.sin(t * 5) * .16); put('over', 'glow', A.x, v[0], A.z + v[1], 1.8, 1.8, { m: 2, add: 1, c: JADE, a: .5 }); put('top', 'ttk', A.x, v[0], A.z + v[1], .8, .8, { m: 2 }); }
  },
};

const FOLK = /^(mom|nmk|ppul|dkk|oldp|sib|kid|whop|nor|bak|vil|kb|gkp|nm[ub]|eom|dee|hnt|s[ngy][A-Z]?$|un[12]|dw[012]|snK|hug4|smf|hn[123]|hgs|sbu|sab|sfam|as[iw]|jng|abj|ch[gvq]|sim|sm[thy]|gwk|mnk|jsb|bsr|yng|ppd|hwb|img|tsu|sgn|hal)/; // 장면에 세운 그림 가운데 사람
// ── 쪽마다의 배경. [그림, 여기까지의 비율, 크기, 그림자] 순서로 고른다
const SCENES = {
  hill: { hut: 0, L: [['pine', .13, 5.4, 4], ['cairn', .17, 3.4, 2.6], ['reeds', .38, 2.4, 0]], g: [1.0, 1.02, .78] }, pass: { hut: .12, L: [['pine', .2, 5.6, 4], ['cairn', .26, 3.4, 2.6], ['sorg', .31, 3, 2], ['reeds', .44, 2.4, 0]], g: [1.06, 1.02, .74] },
  village: { hut: .62, L: [['jars', .13, 1.2, 1.1], ['tree', .2, 4.6, 3.6], ['reeds', .28, 2.1, 0]], g: [1.1, 1.02, .72] }, yard: { hut: .34, L: [['jars', .2, 1.25, 1.1], ['tree', .25, 4.4, 3.6], ['pine', .29, 5, 4]], g: [1.12, 1.04, .72] },
  forest: { hut: 0, L: [['tree', .17, 5, 3.8], ['pine', .33, 5.8, 4], ['reeds', .42, 2.2, 0]], g: [1, 1.08, .74] }, field: { hut: .06, L: [['sorg', .56, 3.3, 2], ['reeds', .62, 2.2, 0]], g: [1.2, 1.06, .66] },
};
function pass(t, h) {
  const Gs = 4.5, gx = Math.round(VIEW.x / Gs), gz = Math.round(VIEW.z / Gs), cl = W.opt.clear || 3, C = SCENES[TL.P ? TL.sc4 || TL.P.scene : 'pass'] || SCENES.pass, red = TL.red ? [1.7, .5, .42] : undefined, R0 = TL.on ? TL.rise : -9, BIG = TL.on ? TL.keys() : W.en.filter(e => e.big && !e.dead && !e.hid).map(e => ({ x: e.x, z: e.z, r: e.d.r })); if (R0 > W.t && TL.turn && !TL.turn.sw) return;
  for (let i = -9; i <= 9; i++) for (let j = -7; j <= 4; j++) { const X = gx + i, Z = gz + j, r = hsh(X, Z, 1), x = (X + (hsh(X, Z, 2) - .5) * .8) * Gs, z = (Z + (hsh(X, Z, 3) - .5) * .8) * Gs, sw = Math.sin(t * 1.3 + X) * .02 + (TL.wind ? TL.wind * .16 * Math.max(0, Math.sin(t * 5 - x * .45)) : 0), B = W.bare; if (B && hyp(x - B.x, z - B.z) < B.r + 1) continue;
    let u = 1; if (TL.on) { const k = clamp((W.t - R0 - hyp(x - TL.cx, z - TL.cz) * .05) / .42, 0, 1); if (k <= 0) continue; u = k < 1 ? (1 - (1 - k) ** 3) * (1 + Math.sin(k * Math.PI) * .18) : 1; }
    const SZ = C.pd && TL.shz !== undefined ? z + shoreK(x) - TL.shz : -99; if (SZ > -1.6 && SZ < 1.4 || C.dry && wetAt0(x, z - .9)) continue; const CL = SZ > 0 && C.L2 || C.L; if (SZ > 0 ? z + shoreK(x) > TL.shy + .4 : !C.gr0) for (let k = 0; k < 2; k++) { const qx = x + (hsh(X, Z, 5 + k) - .5) * 4, qz = z + (hsh(X, Z, 9 + k) - .5) * 4; put('stand', 'grass', qx, 0, qz, .8, .7 * u, { lit: 1, lean: sw * 5, c: C.g }); }
    if (!TL.on && hyp(x, z) < cl || W.clr.some(q => hyp(x - q.x, z - q.z) < q.r) || (W.arena && hyp(x - W.arena.x, z - W.arena.z) < W.arena.r + 2.2)) continue; const f = z > h.z && z - h.z < 6 && Math.abs(x - h.x) < 2.8 ? .3 : BIG.some(e => z > e.z && z - e.z < 5.6 && Math.abs(x - e.x) < 2.1 + e.r) ? .38 : 1;
    if (C.hut && !(X % 3) && !((Z + 300) % 3)) { if (r < C.hut) { sha(x, z, 5.6, .75); put('stand', C.ha || 'hut', x, 0, z, 5, 5 * u, { lit: 1, a: f }); lights.push({ x, z: z + 1.6, r: 5, p: .4, c: [1, .74, .42] }); } continue; }
    for (const [n, m, s, w] of CL) if (r < m) { if (n === 'heap' && TL.on && TL.P.id === 'q4r' && !TL.gold0) break; if (n === 'jars') { for (let k = 0; k < 3; k++) { const jx = x + k * .74 - .7, jz = z + (k % 2) * .5, q = s * (.86 + k * .12); sha(jx, jz, w, .7); put('stand', 'jar', jx, 0, jz, q, q * u, { lit: 1, a: f }); } break; } if (w) sha(x, z, w, .65); const big = n === 'pine' && X % 2 ? -1 : 1, c = n === 'sorg' ? red : undefined; put('stand', n, x, 0, z, s * big, s * u, { lit: 1, lean: sw * (n === 'sorg' ? 1.7 : n === 'reeds' ? 3 : 1), a: f, c }); if (n === 'sorg') put('stand', n, x + 1.5, 0, z + .5, s * .88, s * .88 * u, { lit: 1, lean: sw * 2, a: f, c }); if (n === 'reeds' && r < m - .07) put('stand', n, x + 1.2, 0, z + .3, s * .8, s * .8 * u, { lit: 1, lean: sw * 3.4, a: f }); break; } }
}
