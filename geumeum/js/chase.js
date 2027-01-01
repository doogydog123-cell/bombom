// 호랑이의 거리: 닿을 때만 휘두르고, 멀면 훌쩍 뛰어 곁에 내려앉는다. 달려들 때는 소녀가 있는 데까지 오고, 멀수록 오래 예고한다. seek.js 다음에 불러온다
// 도끼를 든 호랑이는 멀면 도끼를 던지고, 땅에 박힌 도끼를 뽑으러 뛰어온다. 끙끙대는 동안이 때릴 틈이다
Object.assign(DEF.patterns, {
  tg_hop: PT('mid', '훌쩍 따라붙기', 1.3, { far: 99, cool: .12 }, { k: 'mo', t: 0, m: 'jump_r' }, { k: 'jump', t: .32, air: .75, high: 4.6, r: 1.7, near: 2.3, calm: 1, dmg: 0, fx: 'step_big' }),
  ax_throw: PT('mid', '도끼 던지기', 4.2, { far: 99, cool: .8 }, { k: 'mo', t: 0, m: 'jump_r' }, { k: 'mo', t: .6, m: 'atk' }, { k: 'lob', t: .6, art: 'axeT', n: 1, r: 1.6, air: 1.25, size: 2.5, high: 5, fx: 'slam', fs: .9, tl: 'axe' }, { k: 'call', t: .62, f: 'axOut' }, { k: 'call', t: 2, f: 'axRun' }, { k: 'mo', t: 2.05, m: 'tail' }, { k: 'open', t: 2.05, len: 1.9, mul: 1.6 }, { k: 'mo', t: 2.8, m: 'tail', re: 1 }, { k: 'call', t: 3.6, f: 'axIn' }),
});
// 닿는 거리(한가운데에서 한가운데까지). 이보다 멀면 휘두르지 않는다. 적지 않은 공격은 소녀 자리에 떨어지는 것이라 거리를 가리지 않는다
for (const [id, r] of Object.entries({ tg_swipe: 4.8, mm_hug: 4.4, mm_ttk: 13, wt_shake: 7, kt_plates: 13, ax_line: 9.5, ax_fan: 9.5, dz_spin: 7, h_tail: 4.2, k_claw: 6, k_tail: 7.5 })) DEF.patterns[id].reach = r;
for (const id of ['tg_pounce', 'k_run', 'dz_roll']) for (const v of DEF.patterns[id].ev) if (v.k === 'dash') v.chase = id === 'dz_roll' ? 13 : 19;
for (const id of ['h_cross', 'h_stomp', 'mm_leap', 'wt_flop', 'kt_lid', 'k_leap', 'tg_pounce', 'dz_roll', 'k_run']) DEF.patterns[id].far = 60;
{
  const X = DEF.text, add = (id, name, ...l) => X['t1_' + id] = { g: '동화 1편', name, k: 'say', form: 'child', l };
  add('v_ax1', '도끼를 던진 호랑이', '앗, 내 도끼!', '어어, 도끼야 거기 서!', '이런, 내 도끼!'); add('v_ax2', '도끼가 안 뽑힐 때', '끄응… 안 빠지네!', '끙차! 끙차!', '누가 이렇게 깊이 박았어! …나구나.');
}
DB = clone(DEF);

// 이 공격이 닿는가. 닿으면 null, 조금 멀면 0(걸어간다), 많이 멀면 대신 할 동작의 이름
function tgFar(e, p, dist) {
  if (!TL.on || e.d.rig !== 'tiger' || !p || p.reach === undefined || W.opt.loop || dist <= p.reach) { e.fr = 0; if (dist <= 6) e.hops = 0; return null; }
  if ((e.hops || 0) >= 2) { e.hops = 0; e.fr = 0; e.pi++; return 0; } if ((e.fr = (e.fr || 0) + .2) < .7 && dist < p.reach + 3) return 0; e.fr = 0;
  if (e.id === 'tgaxe' && !TL.axe && !e.thr && dist > 7) { e.thr = 1; return 'ax_throw'; } e.thr = 0; e.hops = (e.hops || 0) + 1; return 'tg_hop';
}
// 달려드는 길이와 예고를 소녀와의 거리에 맞춘다. 길어진 만큼 동작의 시계는 잠깐 멈춘다
function tgDash(e, h, r, v) { if (!v.chase || !TL.on) return v; const D = clamp(hyp(h.x - e.x, h.z - e.z) + 2.6, Math.min(v.dist, 9), v.chase), more = Math.max(0, D - v.dist) * .045, T = v.time * Math.max(1, D / v.dist); r.lag = more; r.lag2 = T - v.time; return Object.assign({}, v, { dist: D, time: T, warn: v.warn + more }); }

Object.assign(TL, {
  axe: null,
  // 도끼가 손을 떠난다
  axOut(e) { const s = e.an.skin; TL.axe = { e, s, t: 0, st: 'air' }; e.an.skin = s === 'apx' ? 'apr' : ''; sfx('throw'); },
  axDrop(z) { const A = TL.axe; if (!A || A.e !== z.own) return; Object.assign(A, { st: 'in', x: z.x, z: z.z, t: 0 }); fxShake = Math.max(fxShake, .3); sfx('stamp'); TL.voice('tiger', 'ax1', 1.6, A.e); },
  // 박힌 도끼까지 뛰어간다. 닿을 때까지 동작의 시계가 기다린다
  axRun(e, r) { let t = 0; r.hold = dt => { const A = TL.axe; t += dt; if (!A || A.st !== 'in' || t > 3.2) return 1; const x = A.x + .9 - e.x, z = A.z + .15 - e.z, d = hyp(x, z), v = Math.min(d, 9 * dt); if (d < .25) { A.st = 'pull'; e.an.ft = -1; TL.voice('tiger', 'ax2', 1.9, e); return 1; } e.x += x / d * v; e.z += z / d * v; if (Math.abs(x) > .2) e.an.ft = x < 0 ? -1 : 1; play(e.an, 'dash', 1, .1); return 0; }; },
  axIn(e) { const A = TL.axe; if (!A) return; e.an.skin = A.s; if (A.x !== undefined) fx('ttkpop', A.x, .3, A.z, { s: 1 }); TL.axe = null; sfx('take'); play(e.an, 'jump', 1, .06, 1); GM.did.axe = (GM.did.axe || 0) + 1; },
  // 넘어지거나 쫓겨나 도끼를 못 뽑았으면 조금 뒤 저절로 손으로 돌아온다. 달아나면 도끼만 남는다
  axStep(dt) { const A = TL.axe; if (!A) return; A.t += dt; const e = A.e; if (e.dead || e.gone || e.st === 'leave' || !TL.duel || TL.duel.end) { if (A.x !== undefined) fx('pop_s', A.x, 0, A.z, { s: 1.2 }); TL.axe = null; return; } if (!(e.run && e.run.id === 'ax_throw') && (A.w = (A.w || 0) + dt) > 1) TL.axIn(e); },
  axDraw(t) { const A = TL.axe; if (!A || A.st === 'air') return; const w = A.st === 'pull' ? Math.sin(t * 24) * .07 : Math.sin(Math.min(1, A.t * 3) * 9) * .12 * Math.max(0, 1 - A.t * 2); put('under', 'disc', A.x, .04, A.z + .1, 1.7, .8, { m: 1, c: [.06, .04, .16], a: .5 }); put('stand', 'axeT', A.x, .1, A.z, 2.5, 2.5, { lit: 1, rot: 2.5 + w, k: A.z }); },
});

// ── 심술까치 떼: 어려움과 지옥에서는 올 때마다 도우러 온 까치인지 심술까치인지 다르다. 보랏빛 그림자가 지나갈 길을 먼저 보여 준다
WV.bad = () => { const n = WV.dn(); return n > 1 && rr() < (n > 2 ? .65 : .5); };
// 까치 떼를 보고 하는 말: 도우러 온 떼와 심술 떼를 저마다 처음 볼 때 한 번만
WV.kkSay = (id, o) => { if (GM.did[id]) return 0; const r = TL.say('hero', id, o); if (r) GM.did[id] = 1; return r; };
WV.side = id => /kka/.test(id) && WV.bad() ? id.replace('kka', 'kkb') : id;
WV.kkb = Object.assign({}, WV.kka, {
  bad: 1,
  warn(w, h) { this.aim(w, h); w.more = 1; },
  // 소녀만 다친다. 한 번 지나갈 때 한 번만
  touch(w, h, k, u, f) { if (w.hk === w.k || Math.abs(u) > w.P.r - .5 || k > f || k < f - 9 || h.roll) return; if (hurtHero(1, w.ox + w.co * (f - 2), w.oz + w.si * (f - 2), { who: TL.FLKN || '심술까치 떼', pat: '우르르 스치기' })) w.hk = w.k; },
});

// ── 수수 담장: 뒤뚱뒤뚱 다가오는 담장, 그 사이 빈 길에는 반딧불이가 날고 뒤의 수수가 비켜선다. 빠져나가면 글자 한 줌
{
  const F = WV.fence, warn = F.warn, go = F.go;
  F.warn = function (w, h) { warn.call(this, w, h); const D = GM.ext.x; for (let i = -4; i <= 4; i++) W.clr.push({ x: w.x + i * D / 4, z: w.z + w.g, r: 1.9, k: 'fence' }); w.L = Array.from({ length: 26 }, (_, i) => ({ u: (i / 25 - .5) * 2, v: rr() - .5, ph: rr() * 6, y: .5 + rr() * 1.3 })); TL.after(.5, () => { if (!TL.mv) TL.say('hero', 'fence', { pri: 2, sec: 2.2, at: W.hero }); }); };
  F.go = function (w, h) { go.call(this, w, h); for (const e of w.E) { e.tint = [1, .84, .56]; e.s *= 1.14; e.wd = e.u * 1.7; } w.n0 = W.stat.hit; };
  F.step = function (w, dt, h) {
    for (const e of w.E) if (WV.live(e) && e.wf) e.an.ln = Math.sin(W.t * 5.2 + e.wd) * 9; if (w.done) return;
    const L = w.E.filter(e => WV.live(e) && e.wf), near = L.filter(e => (e.x - h.x) * e.sd > -.6); if (L.length && near.length > L.length * .15) return; w.done = 1;
    if (W.stat.hit > w.n0 || Math.abs(h.x - w.x) > GM.ext.x) return; W.msg = { text: '쏙! 빠져나왔다', t: 1.5, good: 1 }; sfx('chime'); GM.did.gap = (GM.did.gap || 0) + 1; if (GM.drop) for (let i = 0; i < 14; i++) GM.drop(h.x, h.z, GM.need / 110, 1);
  };
  F.off = () => { W.clr = W.clr.filter(q => q.k !== 'fence'); };
  F.draw = function (w, t) {
    const h = W.hero, z = w.z + w.g, D = GM.ext.x, k = clamp(w.t * 1.6, 0, 1) * clamp((w.P.len - w.t) * 1.2, 0, 1) * (w.done ? .35 : 1), dz = z - h.z, far = Math.abs(dz) > w.P.r * GM.cr * .32; put('under', 'glow', h.x, .04, z, D * 1.7, w.P.r * GM.cr * 1.5, { m: 1, add: 1, c: [.72, .9, .42], a: .3 * k });
    for (const b of w.L || []) { const x = w.x + b.u * D * .95 + Math.sin(t * .9 + b.ph) * .5, y = b.y + Math.sin(t * 2.1 + b.ph) * .25, q = .55 + .45 * Math.sin(t * 3.4 + b.ph * 2); put('over', 'glow', x, y, z + b.v * w.P.r * .7, 1.15, 1.15, { m: 2, add: 1, c: [.86, 1, .42], a: k * q }); put('over', 'disc', x, y, z + b.v * w.P.r * .7, .15, .15, { m: 2, c: [1, 1, .8], a: k * q }); }
    // 아직 빈 길에 있지 않으면 반딧불이가 소녀 곁에서 줄지어 그리로 난다
    if (far && !w.done) for (let i = 0; i < 6; i++) { const q = (t * .75 + i / 6) % 1, a = Math.sin(q * Math.PI) * k; put('over', 'glow', h.x + Math.sin(t * 3 + i) * .22, .8, h.z + dz * (.12 + q * .88), 1.5, 1.5, { m: 2, add: 1, c: [.86, 1, .42], a }); put('over', 'disc', h.x + Math.sin(t * 3 + i) * .22, .8, h.z + dz * (.12 + q * .88), .24, .24, { m: 2, c: [1, 1, .8], a }); }
    if (!w.st && Math.random() < .6) fx('leafpop', w.x + (Math.random() < .5 ? -1 : 1) * D * .92, .5, w.z + (Math.random() - .5) * 12, { s: .8 });
  };
}
