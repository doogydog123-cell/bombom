// 이야기 속 연기: 호랑이가 몰아치는 때, 장의 시작과 끝, 숨 돌리는 시간, 인물의 말과 도움. story.js 의 TL 에 덧붙인다
const STMT = { leap: '연달아 덮친다!', hide: '집 뒤로 숨었다…', rush: '수수밭으로 숨었다…', plates: '찬장이 무너진다!', crack: '땅이 갈라진다!', roll: '데굴데굴 굴러온다!' };
Object.assign(TL, {
  st: null, BST: ['leap', 'rush', 'crack'],
  // 걸어서도 벗어날 수 있을 만큼은 꼭 미리 보여 준다
  lead(base, r) { const h = W.hero; return Math.max(base / (GM.df.stV || 1), (r + h.d.r) / h.d.speed + .26) * (TL.S.tempo || 1); },
  zone(e, name, v, x, z, o) { return mkZone(e, { p: { name } }, Object.assign({ act: .13 }, v), Object.assign({ x, z }, o)); },

  // ── 몰아치기: 한동안 쉴 틈 없이 덤비고, 끝나면 크게 지친다. 호랑이마다 방법이 다르다
  stormy(e, dt, k) { if (TL.st || e.st !== 'move' || e.dead || e.inv && !TL.bs || (e.sw -= dt) > 0 || e.run || e.jump || e.dash || e.rage > 0 || GM.ask) return; TL.storm(e, k); },
  storm(e, k) {
    const n = GM.df.stN || 4; cancel(e); e.st = 'act'; e.open = null; e.vx = e.vz = 0; TL.st = { k, e, t: 0, i: 0, n: k === 'plates' ? n : k === 'crack' ? 1 : n, w: .85 }; play(e.an, 'roar', 1, .06, 1); fx('roar', e.x, 0, e.z, { s: e.s / 5 }); sfx('growl'); GM.did.storm = (GM.did.storm || 0) + 1;
    W.msg = { text: STMT[k], t: 1.6, bad: 1 }; GM.tell('storm', TL.st); TL.react('storm', k);
  },
  // 끝나면 헐떡인다. 떡고개 호랑이는 떡을 칠 틈만 주고, 다른 호랑이는 여기가 가장 큰 빈틈이다
  stormEnd(cut) {
    const S = TL.st, e = S && S.e, T = DB.rule.tale; TL.st = null; TL.hideOff(); if (!e || e.dead) return; e.sw = T.gap; e.hid = 0; if (e.st === 'act') { e.off = e.soft = 0; e.y = 0; e.jump = e.dash = null; } if (cut || e.st !== 'act') return; if (e.inv) { e.st = 'move'; e.cool = 1; return; }
    const tk = TL.tg && (TL.tg.k === 'tteok' || TL.tg.tk); stun(e, T.pant * (tk ? 1 : 1.15), tk ? 1 : T.mul); if (tk) e.open.soft = 1; fx('slam', e.x, 0, e.z, { s: 1 }); sfx('heavy'); W.msg = { text: tk ? TL.MSGT || '헉헉, 지쳤다. 지금 떡을 치자!' : '지쳤다! 지금이다!', t: 1.6, good: 1 };
  },
  stormStep(dt, h) { const S = TL.st, e = S.e; if (e.dead || e.gone || e.st !== 'act') return TL.stormEnd(1); S.t += dt; if ((S.w -= dt) > 0) return; TL['st_' + S.k](dt, h, S, e); },
  // 달리는 앞쪽으로 연달아 덮친다. 방향을 꺾으면 빗나간다
  st_leap(dt, h, S, e) {
    if (e.jump) return; if (S.i >= S.n) return TL.stormEnd(); const r = TL.bs ? 2.5 : 2.2, w = TL.lead(TL.bs ? 1.05 : 1, r), q = [.85, .55, 1, .2][S.i % 4], A = W.arena; let x = h.x + h.vx * w * q, z = h.z + h.vz * w * q; if (A) { const d = hyp(x - A.x, z - A.z), M = A.r - 1; if (d > M) { x = A.x + (x - A.x) / d * M; z = A.z + (z - A.z) / d * M; } }
    const zn = TL.zone(e, '연달아 덮치기', { sh: 'circle', r, warn: w, fx: 'slam', fs: .9 }, x, z); e.jump = { t: 0, T: w, high: 4.2, x: e.x, z: e.z, zn }; e.an.ft = x < e.x ? -1 : 1; play(e.an, 'jump', 1, .05, 1); S.i++; S.w = .12;
  },
  // 몸을 숨기고 그림자만 비치다가, 여기저기서 곧게 튀어나온다

  st_rush(dt, h, S, e) { TL.pop(dt, h, S, e, null); },
  pop(dt, h, S, e, D) {
    if (!S.in) { S.in = 1; S.x0 = e.x; S.z0 = e.z; S.q = 0; e.off = e.soft = 1; play(e.an, 'dash', 1, .08); }
    if (S.in === 1) { S.q += dt / .55; const tx = D ? D.x + 1 : S.x0 + (S.x0 < h.x ? -7 : 7), tz = D ? D.z - 1.2 : S.z0 - 3; e.x = lerp(S.x0, tx, S.q); e.z = lerp(S.z0, tz, S.q); e.an.ft = tx < S.x0 ? -1 : 1; if (S.q >= 1) { S.in = 2; e.hid = 1; S.w = .35; sfx('swipe'); } return; }
    if (S.in === 2) { if (S.i >= S.n) { e.hid = 0; return TL.stormEnd(); } const A = W.arena, a = S.i ? S.a + 2 + rr() * 1.6 : rr() * TAU, R = 7.4 * GM.cr, L = R + 6.5, w = TL.lead(1, 1.3) + .1; S.a = a; let x = h.x + Math.cos(a) * R * 1.1, z = h.z + Math.sin(a) * R * .8; if (A) { const d = hyp(x - A.x, z - A.z), M = A.r - .6; if (d > M) { x = A.x + (x - A.x) / d * M; z = A.z + (z - A.z) / d * M; } } e.x = x; e.z = z; e.dir = Math.atan2(h.z - z, h.x - x); e.an.ft = h.x < x ? -1 : 1; S.L = L; S.zn = TL.zone(e, '숨었다가 튀어나오기', { sh: 'line', len: L, hw: 1.25, warn: w, act: 0 }, x, z, { show: 1, dir: e.dir, re: q => { q.dir = Math.atan2(h.z + h.vz * .3 - q.z, h.x + h.vx * .3 - q.x); e.dir = q.dir; } }); S.wn = w; S.sh = W.t; S.i++; S.in = 3; sfx('growl_s'); return; }
    if (S.in === 3) { if (S.zn.t < S.wn && !S.zn.dead) return;e.hid = 0; e.off = 0; S.in = 4; e.dash = { t: 0, T: .55, v: { dist: S.L, hw: 1.25, fx: 'dash' }, z: S.zn, r: { p: { name: '숨었다가 튀어나오기' } }, hit: 0 }; play(e.an, 'dash', 1, .04); sfx('dash'); return; }
    if (S.in === 4 && !e.dash) { if (S.i >= S.n) { return TL.stormEnd(); } S.in = 2; e.hid = e.off = 1; fx('pop', e.x, 0, e.z, { s: 1.6 }); S.w = .16; }
  },
  // 접시가 줄지어 쏟아진다. 줄마다 한 칸은 비어 있다
  st_plates(dt, h, S, e) {
    if (S.i >= S.n) return S.in ? TL.stormEnd() : (S.in = 1, S.w = .9, 0); const g = 2.35, w = TL.lead(1.15, 1.6), n = 4; if (S.g === undefined) { S.g = 0; S.x = h.x; } S.x += clamp(h.x - S.x, -3, 3); S.g = clamp(S.g + (rr() < .5 ? -1 : 1), -1, 1); play(e.an, 'atk', 1, .06, 1); e.an.ft = h.x < e.x ? -1 : 1;
    for (let r = -1; r < 2; r++) for (let c = -n; c <= n; c++) { if (c === S.g) continue; const x = S.x + c * g, z = h.z + r * g, q = TL.zone(e, '무너지는 찬장', { sh: 'circle', r: 1.08, warn: w, fx: 'crumbs', fs: .7 }, x, z); q.lob = { x: x + (e.x - x) * .25, z: z - 5, y: 5, art: 'dish', size: 1, rot: rr() * 6, high: 2 }; }
    TL.after(w / TL.S.tempo, () => sfx('jar')); S.i++; S.w = TL.lead(1.3, 1.6);
  },
  // 갈라진 땅이 끝까지 쫓아온다. 멈추지 말고 달리자
  st_crack(dt, h, S, e) {
    const T = 5 + (GM.df.stN || 4) * .5; if (!S.in) { S.in = 1; S.a = Math.atan2(h.z - e.z, h.x - e.x); S.x = e.x + Math.cos(S.a) * 1.6; S.z = e.z + Math.sin(S.a) * 1.6; S.g = 0; S.q = .5; S.b = 0; } S.b += dt; const v = 5.4 * (1 + ((GM.df.stV || 1) - 1) * .5), d = angd(S.a, Math.atan2(h.z - S.z, h.x - S.x)); S.a += clamp(d, -2.1 * dt, 2.1 * dt); S.x += Math.cos(S.a) * v * dt; S.z += Math.sin(S.a) * v * dt;
    if ((S.g -= dt) <= 0) { S.g = .17; TL.zone(e, '쫓아오는 갈라진 땅', { sh: 'circle', r: 1.15, warn: .66 * TL.S.tempo, fx: 'gcrack', fs: .8 }, S.x, S.z); } if ((S.q -= dt) <= 0) { S.q = .72; play(e.an, 'atk', 1, .05, 1); e.an.ft = h.x < e.x ? -1 : 1; const x = h.x + h.vx * .5 + (rr() - .5) * 5, z = h.z + h.vz * .5 + (rr() - .5) * 4, q = TL.zone(e, '떨어지는 감', { sh: 'circle', r: .95, warn: TL.lead(1.05, 1), fx: 'crumbs', fs: .7 }, x, z); q.lob = { x, z: z - 1, y: 7, art: 'gam', size: .9, rot: rr() * 6, high: .5 }; } if (S.b > T) { S.w = .5; S.k = 'tired'; }
  },
  st_tired() { TL.stormEnd(); },
  // 어지러워서 비뚤비뚤, 그래도 멈추지 않고 굴러온다
  st_roll(dt, h, S, e) { if (e.dash) return; if (S.i >= S.n) return TL.stormEnd(); const w = TL.lead(.95, 1.25), off = (rr() - .5) * .9, z = TL.zone(e, '데굴데굴 구르기', { sh: 'line', len: 11.4, hw: 1.2, warn: w, act: 0 }, e.x, e.z, { show: 1, re: q => { q.x = e.x; q.z = e.z; q.dir = Math.atan2(h.z + h.vz * .35 - e.z, h.x + h.vx * .35 - e.x) + off * .5; e.dir = q.dir; e.an.ft = h.x < e.x ? -1 : 1; } }); e.dash = { t: -w, T: .55, v: { dist: 11, hw: 1.2, fx: 'dash' }, z, r: { p: { name: '데굴데굴 구르기' } }, hit: 0 }; play(e.an, 'tail', 1.6, .06, 1); S.i++; S.w = .05; },
  // 숨은 호랑이의 그림자와 삐져나온 꼬리
  drawStorm(t) { const S = TL.st; if (!S || S.in !== 3) return; const e = S.e, k = clamp((W.t - S.sh) * 3, 0, 1); sha(e.x, e.z, e.s * (.6 + k * .5), .95); put('stand', 'tg_tail', e.x - Math.cos(e.dir) * .5, .1, e.z, 1.7 * (Math.cos(e.dir) > 0 ? 1 : -1), 1.7 * k, { lit: 1, lean: Math.sin(t * 9) * .2 }); },

  // 앞으로 놓을 자리: 달리는 방향의 앞쪽. 가만히 있으면 위쪽
  ahead(h, dx, dz) { const v = hyp(h.vx, h.vz); if (v < 1.5) return [dx, dz]; const ux = h.vx / v, uz = h.vz / v, dn = uz > .4; return [dn && Math.abs(ux) < .5 ? 5.4 * (ux < 0 ? -1 : 1) : ux * 6.2, dn ? .8 : -3.6 + uz * 1.6]; },

  // ── 인물의 말. 한 번에 하나만: 위험 알림(3) → 이야기(2) → 잡담(1). 잡담은 뜸하게
  rcnt: {},
  say(who, id, o) {
    o = o || {}; if (o.pri > 2 && o.wait === undefined) o = Object.assign({ wait: 2.4 }, o); const p = o.pri || 1, T = DB.rule.tale, L = TL.words(id), at = o.at || (who === 'mom' ? TL.mom : TL.kids && TL.kids[who]); if (!L.length || !at || who === 'mom' && TL.mom.era) return 0; if (W.t < TL.sayT && p <= TL.sayP && !(TL.mv && p > 2) || p < 2 && W.t < TL.chatT || p < 3 && TL.spoke[TL.WN[who] || who] && W.t - TL.spoke[TL.WN[who] || who].t < 1.4) { if (o.wait > 0 && W.t < TL.sayT) { const w = TL.sayT - W.t + .05; if (w <= o.wait) { const P0 = TL.P; TL.after(w, () => { if (TL.P === P0 && !TL.turn && (!o.ok || o.ok())) TL.say(who, id, Object.assign({}, o, { wait: 0 })); }); return 2; } } return 0; }
    // 조금 전에 한 말은 되풀이하지 않는다. 잡담은 할 말이 떨어지면 잠자코 있는다
    const old = x => TL.rcnt[x] <= W.t && W.t - TL.rcnt[x] < 50, F = L.filter(x => !old(x)); if (!F.length && (p < 2 || !TL.mv && L.every(x => W.t - TL.rcnt[x] < 7))) return 0; /* 같은 알림을 연달아 되풀이하지 않는다 */ const C = F.length ? F : L, tx = C[Math.floor(rr() * C.length)]; TL.rcnt[tx] = W.t;
    const t = TL.hear(tx, o.sec || T.len); TL.spoke[TL.WN[who] || who] = { t: W.t, d: t }; TL.sayT = W.t + t; TL.sayP = p; TL.chatT = W.t + (p < 2 ? T.talk * (.85 + rr() * .4) : Math.max(5, T.talk * .4)); GM.tell('voice', { who: TL.WN[who] || who, text: tx, t, at, low: p < 2 }); TL.answer(id, t); if (at.hop !== undefined && who !== 'mom') at.jump = .5; GM.did.say = (GM.did.say || 0) + 1; return 1;
  },
  // 벌어지는 일에 맞춰 곁의 인물이 반응한다
  react(ev, d) {
    const n = TL.P ? TL.P.no : 0, K = TL.kids;
    if (ev === 'storm') { if (n < 3) TL.say('mom', 'leap', { pri: 3 }); else if (n === 3 && TL.door) TL.say('sis', 'd3', { pri: 3, at: TL.door }); else if (d === 'plates' && TL.sot) TL.say('sis', 'k3', { pri: 3, at: TL.sot }); else if (n === 5 && K) TL.say('bro', d === 'crack' ? 'ax' : 'rl', { pri: 3, wait: 2.4 }); if (K) K.hug = 1; }
    if (ev === 'fall') { if (K) { K.hug = 0; K.bro.jump = K.sis.jump = 1.5; } if (n === 5 && K) TL.after(.6, () => TL.say('sis', 'yay', { pri: 2 })); else if (TL.bs) { const p = TL.ropes.find(q => q.kind === 'S'); if (p) TL.after(.8, () => TL.say('sis', 'y6', { pri: 2, at: { x: p.x, z: p.z, h: 6 } })); } }
  },
  // 다쳤을 때 이야기 속 인물이 먹을 것을 던져 준다: 어머니와 문 앞의 오누이는 떡, 나무 위의 오누이는 감
  help(h) {
    const T = DB.rule.tale, n = TL.P.no; if (h.hp > Math.max(1, h.mhp * .5) || h.down > 0 || GM.T < TL.giftT || GM.items.some(i => i.heal) || TL.gifts.length) return; let a = null, k = 'ttk', id = 'gt', who = 'sis', y = 1.4, at;
    if (n < 3 && TL.mom && !TL.mom.stay) { a = TL.mom; id = 'hurtm'; who = 'mom'; } else if (n === 3 && TL.door && hyp(TL.door.x - h.x, TL.door.z - h.z) < 11) { a = at = TL.door; } else if (n === 5 && TL.tree && TL.kids && hyp(TL.tree.x - h.x, TL.tree.z - h.z) < 12) { a = TL.kids.sis; k = 'gam'; id = 'ggam'; y = 3.6; } else if (n === 4 && TL.kids && (TL.kids.at === 'well' || TL.kids.at === 'sot') && hyp(TL.kids.sis.x - h.x, TL.kids.sis.z - h.z) < 12) a = TL.kids.sis; if (!a) return;
    TL.giftT = GM.T + T.toss; TL.gift(k, a.x, a.z, y, .5); TL.say(who, id, { pri: 2, at }); GM.did.gift = (GM.did.gift || 0) + 1;
  },
  gift(k, x, z, y, heal, tx, tz) { const h = W.hero, a = Math.atan2(h.z - z, h.x - x), d = Math.max(1.6, hyp(h.x - x, h.z - z) - 1.5); TL.gifts.push({ k, x0: x, z0: z, y0: y, x1: tx === undefined ? x + Math.cos(a) * d : tx, z1: tz === undefined ? z + Math.sin(a) * d : tz, t: 0, T: .8, heal }); sfx('throw'); },
  // 나무 위(tree)나 땅 위(ground)의 오누이
  kidsOn(at, x, z) { const one = (dx, dz, s) => ({ dx, dz, s, hop: 0, jump: 0, x: x || 0, z: z || 0, y: 0 }), was = TL.kids && at !== 'tree' && !TL.turn ? { bro: { x: TL.kids.bro.x, z: TL.kids.bro.z }, sis: { x: TL.kids.sis.x, z: TL.kids.sis.z } } : null; TL.kids = { at, x, z, was, hug: 0, hk: 0, sad: 0, bro: one(at === 'tree' ? -1 : -.8, .02, at === 'tree' ? 2.15 : 1.95), sis: one(at === 'tree' ? .95 : .7, .04, at === 'tree' ? 2.05 : 1.75) }; TL.kidStep(0); },
  kidStep(dt) {
    const K = TL.kids; if (K.at === 'free') { K.hk += (K.hug - K.hk) * Math.min(1, dt * 7); for (const k of ['bro', 'sis']) { const q = K[k], x = q.gx - q.x, z = q.gz - q.z, d = hyp(x, z), v = Math.min(d, q.sp * dt); if (d > .02) { q.x += x / d * v; q.z += z / d * v; if (Math.abs(x) > .15) q.f = x < 0 ? -1 : 1; } q.by += clamp((q.gy || 0) - q.by, -(q.vy || 3) * dt, (q.vy || 3) * dt); const go = d > .12 || Math.abs((q.gy || 0) - q.by) > .05; if (q.jump > 0) q.jump -= dt; if (go || q.jump > 0) q.hop += dt * 11; else q.hop = 0; q.y = q.by + Math.abs(Math.sin(q.hop)) * (q.jump > 0 ? .5 : q.by > .1 ? .08 : .26); } return; }
    const T = K.at === 'tree' ? TL.tree : K.at === 'well' ? TL.well : K.at === 'sot' ? TL.sot : K; if (!T) return; const tg = TL.tg && TL.tg.e ? TL.tg.e : TL.duel ? TL.duel.e : null, near = tg && !tg.dead && tg.st !== 'stun' && hyp(tg.x - T.x, tg.z - T.z) < 4.6 && TL.P.no > 3; if (near) K.hug = 1; else if (!TL.st) K.hug = 0; K.hk += (K.hug - K.hk) * Math.min(1, dt * 7);
    // 서 있던 데서 새 자리로 걸어간다
    if (K.was && !(dt > 0)) { for (const k of ['bro', 'sis']) { K[k].x = K.was[k].x; K[k].z = K.was[k].z; } return; }
    if (K.was) { for (const k of ['bro', 'sis']) { const q = K[k], w = K.was[k], x = T.x + q.dx, z = T.z + q.dz; if (hyp(w.x - x, w.z - z) > .5) { if (TL.off1(w.x, w.z, 1) > 1) w.x = TL.inX(w.x), w.z = z; q.ox = w.x - x; q.oz = w.z - z; q.osp = Math.max(6, hyp(q.ox, q.oz) / 1.8); } } K.was = null; }
    for (const k of ['bro', 'sis']) { const q = K[k]; if (q.go) { TL.kidRun(q, T, dt); continue; } if (q.jump > 0) { q.jump -= dt; q.hop += dt * 11; } else q.hop = 0; q.x = T.x + q.dx * (1 - K.hk * .55) + (K.hk > .5 ? Math.sin(W.t * 46 + q.dx) * .03 : 0); q.z = T.z + q.dz; if (q.ox || q.oz) { const d = hyp(q.ox, q.oz), v = Math.max(0, d - q.osp * dt) / d; if (Math.abs(q.ox) > .2) q.f = q.ox > 0 ? -1 : 1; q.ox *= v; q.oz *= v; q.x += q.ox; q.z += q.oz; q.hop += dt * 11; q.wk = 1; if (!v) { q.ox = q.oz = 0; q.hop = 0; q.f = undefined; } } q.y = (K.at === 'tree' ? (k === 'bro' ? 2.85 : 3) : 0) + Math.abs(Math.sin(q.hop)) * .5; }
  },

  // ── 매 순간: 잡담, 선물, 오누이, 바람
  actStep(dt, h) {
    if (TL.kids) TL.kidStep(dt); for (const g of TL.gifts) { g.t += dt / g.T; if (g.t >= 1) { g.x = 1; GM.items.push({ k: g.k, heal: g.heal, x: g.x1, z: g.z1, t: 0 }); fx('ttkpop', g.x1, 0, g.z1, { s: .7 }); } } TL.gifts = TL.gifts.filter(g => !g.x); if (TL.wind > 0) TL.wind = Math.max(0, TL.wind - dt / 3.4);
    if (TL.turn || TL.seal || TL.rest || GM.st === 'enter' || TL.halt) return; if (GM.st === 'run' || GM.st === 'boss') TL.help(h); const n = TL.P.no, k = TL.k, busy = TL.tg || TL.duel || TL.st;
    if (GM.st === 'boss') { const p = TL.ropes.find(q => q.kind === 'S'); if (p && W.zones.some(z => z.v.rope && z.t < z.warn)) TL.say('sis', 's6', { pri: 3, at: { x: p.x, z: p.z, h: 6 } }); return; }
    TL.idle(h, n, busy);
  },
  // 한가할 때의 잡담
  idle(h, n, busy) { if (n < 3 && TL.mom && !TL.mom.stay && !busy) { if (GM.count() > (n === 1 ? 28 : 46)) TL.say('mom', 'm2'); else if (n === 1) TL.say('mom', 'm1'); else TL.say('mom', 'm6'); } if (n === 4 && TL.kids && (TL.kids.at === 'well' || TL.kids.at === 'sot') && hyp(TL.kids.sis.x - h.x, TL.kids.sis.z - h.z) < 12) TL.say(TL.pt % 2 < 1 ? 'sis' : 'bro', TL.pt % 2 < 1 ? 's4' : 'b4'); if (n === 5 && TL.kids && hyp(TL.tree.x - h.x, TL.tree.z - h.z) < 13) TL.say(TL.pt % 2 < 1 ? 'sis' : 'bro', TL.pt % 2 < 1 ? 's5' : 'b5');
  },

  // ── 한 장을 마쳤다: 금빛 물결에 적이 종이 조각이 되어 날아가고, 도장이 찍힌다
  free() { return TL.seal ? TL.seal.free : TL.rest ? 1 : 0; },
  done(h) {
    const P = TL.P, L = TL.line; TL.stormEnd(1); TL.halt = 1; TL.soft = 1; TL.seq = []; TL.tg = TL.duel = TL.fly = TL.anvil = null; TL.lids = []; TL.k = 1; if (L) L.k = 1; GM.mid = null; TL.seals[P.no] = 1; TL.pm = TL.pct(); GM.did.seals = (GM.did.seals || 0) + 1; for (const e of W.en) if (e.big && e.st !== 'leave') e.gone = 1;
    TL.seal = { t: 0, st: 0, big: P.no === 3 || P.no === 5, w: 0 }; TL.sweep('scrap'); GM.pullAll(); fx('goldwave', h.x, 0, h.z, { own: h }); sfx('inkfix'); GM.tell('gold', P); GM.log.push([Math.round(GM.T), '도장 ' + P.no]);
  },
  sealStep(dt, h) {
    const S = TL.seal, n = TL.P.no; S.t += dt; h.inv = Math.max(h.inv, .5); if (S.skip > 1) { GM.tell('sealOff'); return TL.flip(); }
    if (S.st === 0 && S.t >= .95) { S.st = 1; GM.tell('seal', { P: TL.P, pct: TL.pct(), kill: W.stat.kill, big: S.big }); if (S.big) { fx('confetti', h.x, 0, h.z - 1); if (TL.kids) TL.kids.bro.jump = TL.kids.sis.jump = 2.4; } }
    if (S.st === 1 && S.t >= 1.9) { S.st = 2; if (n === 1 || n === 2) TL.say('mom', 'e' + n, { pri: 3, sec: 1.8 }); else if (n === 5) TL.say('sis', 'e5', { pri: 3, sec: 1.8 }); else TL.say('sis', { 3: 'e3', 4: TL.path.a === 'mine' ? 'e4m' : 'e4r' }[n], { pri: 3, sec: 1.8, at: TL.door || TL.well || TL.sot }); }
    if (S.st < 2) return; if (S.t > (S.skip ? 1.9 : 3)) S.free = 1; if (!S.free || S.t < (S.skip ? 1.9 : 3.5)) return; if ((GM.picks > 0 || GM.ask) && (S.w += dt) < 6) return; GM.tell('sealOff'); if (S.big) return TL.restOn(h); TL.seal = null; TL.mvOn('e_' + TL.P.id, h, () => TL.flip());
  },

  // 숨 돌리며 나누는 이야기. 끝나는 때를 돌려준다
  restTalk(id, h, t) { const L = LN(TL.pre + 'c_' + id).map(sayLine); if (L.length) TL.ear()[id] = 1; for (const q of L) { TL.after(t, () => { if (TL.rest) TL.utter(q, null, h, 1); }); t += q.sec + .3; } return t; },
  // ── 숨 돌리는 시간: 적이 오지 않는다. 다음 장으로 가는 길이 열리면 걸어가거나 기다린다
  restOn(h) {
    const n = TL.P.no, R = TL.rest = { t: 0, no: n, out: null }; TL.seal = null; GM.did.rest = (GM.did.rest || 0) + 1; GM.tell('rest', n); const drop = (x, z, y, k, i) => TL.after(.35 + i * .22, () => TL.gift(k, x + (i - 1) * .7, z, y, .5, x + (i - 1) * 1.7, z + 2 + (i % 2) * .6));
    if (n === 3) { const D = TL.near1('door', h, 0, -4.6, 4.6, 8); TL.kidsOn('ground', D.x - .2, D.z + 1.5); TL.kids.bro.jump = TL.kids.sis.jump = 1.6; for (let i = 0; i < 2; i++) drop(D.x, D.z + 1.4, 1, 'ttk', i); TL.after(1, () => TL.say('sis', 'r3a', { pri: 3 })); const met = TL.told('r3k'); TL.after(1, () => TL.meet('sis', TL.kids && TL.kids.sis)); TL.after(3.9, () => { TL.say('bro', 'r3b', { pri: 3 }); TL.meet('bro', TL.kids && TL.kids.bro); }); const tk = met ? 6.6 : TL.restTalk('r3k', h, 6.9); R.len = tk + 7; TL.after(tk, () => { TL.say('sis', TL.path.a === 'mine' ? 'r3m' : 'r3r', { pri: 3, sec: 3 }); R.out = { x: D.x + 4.4, z: D.z + .9, t: W.t }; W.clr.push({ x: R.out.x, z: R.out.z, r: 2 }); fx('sparkup', R.out.x, 0, R.out.z, { s: .8 }); sfx('chime'); }); }
    else { const T = TL.near1('tree', h, 0, -3.6, 5, 7.5); if (!TL.kids) TL.kidsOn('tree'); TL.jars = []; TL.kids.bro.jump = TL.kids.sis.jump = 2.6; for (let i = 0; i < 3; i++) drop(T.x, T.z + .4, 4, 'gam', i); TL.after(.8, () => TL.say('sis', 'r5a', { pri: 3 })); TL.after(3.6, () => TL.say('bro', 'r5b', { pri: 3 })); TL.after(6.4, () => { if (!TL.kids) return; TL.kids.sad = 1; TL.say('sis', 'r5c', { pri: 3, sec: 2.6 }); if (TL.way() === 'rm') sfx('page'); }); TL.after(12.8, () => { if (!TL.kids) return; TL.kids.sad = 0; TL.kids.pray = 1; sfx('wish'); TL.say('bro', 'r5p', { pri: 3, sec: 3.2, wait: 4 }); }); TL.after(16.8, () => { TL.kids.pray = 0; const s = T.x < h.x ? 1 : -1; R.out = { x: T.x + 3.6 * s, z: T.z + 2.4, t: W.t }; W.clr.push({ x: R.out.x, z: R.out.z, r: 2 }); sfx('ropein'); fx('sparkup', R.out.x, 0, R.out.z, { s: 1 }); TL.say('bro', 'r5d', { pri: 3, wait: 4 }); }); }
  },
  restStep(dt, h) { const R = TL.rest, T = DB.rule.tale; h.inv = Math.max(h.inv, .3); if (GM.ask) return; R.t += dt; const o = R.out; if (o && W.t > o.t + (R.no === 5 ? 2.6 : .7) && hyp(h.x - o.x, h.z - o.z) < 1.35 || R.t > Math.max(T.rest, R.len || (R.no === 5 ? 24 : 9))) { sfx('unseal'); TL.ropeAt = o; TL.rest = null; TL.seq = []; TL.mvOn('e_' + TL.P.id + (R.no === 3 ? TL.path.a === 'mine' ? 'm' : 'r' : ''), h, () => TL.flip()); } },

  // ── 이야기가 얼마나 진행됐는지. 되넘길 때만 뒤로 간다
  PCT: [0, 17, 35, 50, 67, 83, 100],
  pct() { const P = TL.P; if (!P) return 0; const n = P.no, a = TL.PCT[n - 1], b = TL.PCT[n], D = TL.duel, q = n === 3 || n === 5 ? .5 : n === 6 ? .35 : 1; let k = (TL.turn ? 0 : TL.k) * q; if (D) k = q + (1 - q) * (D.end ? 1 : clamp(1 - (D.e.hp - D.e.lo) / D.e.mhp, 0, 1)); if (TL.bs && GM.bosses[0]) k = q + (1 - q) * clamp(1 - GM.bosses[0].hp / GM.bosses[0].mhp, 0, 1) * .98; if (TL.seal || TL.rest || TL.seals[n] && !TL.bs) k = 1; TL.pm = Math.max(TL.pm || 0, a + (b - a) * k); return Math.floor(TL.pm + 1e-6); },

  // 화면 밖에서 벌어지는 중요한 장면이 어디인지. 화면 귀퉁이의 삽화 창이 여기를 비춘다
  view() {
    if (TL.mv && TL.mv.v && TL.mv.tt > .4) return TL.mv.v; if (TL.turn || TL.seal || !TL.P || GM.st !== 'run') return null; const c = TL.cast.tg, g = TL.tg, n = TL.P.no, K = TL.kids, P = (o, dx, y) => ({ x: o.x + (dx || 0), z: o.z, y });
    if (n === 2 && TL.mom && TL.mom.stay) return P(TL.mom, c ? clamp(c.x - TL.mom.x, -2.4, 2.4) : 0, 2.3); if (n === 3 && TL.door && !TL.duel && (c || TL.rest)) return P(TL.door, 1.4, 2.6); if (g && g.k === 'well4' && ['go', 'peek', 'dive'].includes(g.st) && TL.well) return P(TL.well, .8, 1.8); if (n === 5 && TL.tree && (g && g.k === 'climb5' && g.st !== 'fight' || c || TL.rest)) return P(TL.tree, .4, 3.6); return null;
  },

  // ── 그리기: 오누이, 선물, 굴러가는 떡과 발자국, 나가는 길
  drawAct(t, UP, see, warmL) {
    const K = TL.kids; if (K && (K.at !== 'tree' || TL.tree && TL.up(TL.tree) > .9)) for (const k of ['bro', 'sis']) { const q = K[k], T = K.at === 'tree' ? TL.tree : null; if (!T) sha(q.x, q.z, 1.3, .7); if (K.pray) { const g = UP(q.y + .8); put('over', 'glow', q.x, g[0], q.z + g[1], 2.6, 2.6, { m: 2, add: 1, c: [1, .9, .6], a: .3 + .1 * Math.sin(t * 5) }); } put('stand', (q.art || k) + ((K.sad || K.hk > .4) && ARTF[(q.art || k) + 'S'] ? 'S' : ''), q.x, q.y, q.z, q.s * (q.f || 1), q.s, { lit: 1, k: T ? T.z + .1 + q.dz : q.z + (q.y > .8 ? .5 : 0), a: T ? see(T, 2.4, 6) : 1, lean: K.pray ? Math.sin(t * 2.4) * .05 + (k === 'bro' ? .12 : -.12) : q.reach || K.reach ? .22 : K.hk * (q.dx < 0 ? .16 : -.16) + Math.sin(t * 2 + q.dx * 3) * .02 }); }
    for (const g of TL.gifts) { const k = clamp(g.t, 0, 1), q = UP(lerp(g.y0, .5, k) + Math.sin(k * Math.PI) * 1.5), x = lerp(g.x0, g.x1, k), z = lerp(g.z0, g.z1, k); sha(x, z, .9, .5); put('top', g.k, x, q[0], z + q[1], .95, .95, { m: 2, rot: k * 9 }); }
    const w = TL.tail; if (w && TL.P.no === 6) { const k = (W.t - w.t - .5) / 2.2; if (k > 0 && k < 1) put('stand', 'tg_tail', w.x - k * 9, .5, w.z, -2, 2.2 * Math.sin(k * Math.PI), { lit: 1, lean: Math.sin(t * 8) * .25 }); else if (k >= 1) TL.tail = null; }
    const o = TL.rest && TL.rest.out; if (o) { const k = clamp((W.t - o.t) * 1.4, 0, 1), five = TL.rest.no === 5 && TL.tid === 't1'; tele({ sh: 0, x: o.x, z: o.z, r: 1.35, p: 1, a: .4 * k, c: [.62, .5, .2] }); put('under', 'ring', o.x, .05, o.z, 3.4, 3.4, { m: 1, add: 1, c: [1, .84, .42], a: (.6 + .3 * Math.sin(t * 5)) * k }); put('stand', 'beam', o.x, 0, o.z - .1, 2.4 * k, 9, { add: 1, c: [1, .86, .5], a: .4 + .1 * Math.sin(t * 4), k: o.z - .2 }); warmL(o.x, o.z, 6, 1.1 * k); if (five) for (let i = 0; i < 3; i++) { const L = 14 / 3, v = UP(i * L + (1 - k * (2 - k)) * 14); put('over', 'ropeS', o.x + Math.sin(t * 1.1) * .05, v[0], o.z + v[1], 4.2, L * 1.02, { k: o.z }); } else { const v = UP(1.7 + Math.sin(t * 4) * .14); put('top', 'star', o.x, v[0], o.z + v[1], 1, 1, { m: 2, add: 1, rot: t, c: [1, .9, .6] }); } }
  },
});
