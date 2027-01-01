// 주고받는 말을 장면으로: 호랑이가 나타나면 싸우기 전에 서너 마디를 나눈다. scene.js 다음에 불러온다. 글은 talks.js
// 말을 나누는 동안 호랑이는 다치지 않고, 송편들은 둘러서서 구경한다. 아이는 마음대로 걸을 수 있다. 톡 누르면 다음 말, 꾹 누르면 바로 싸움
const TWHO = { 호랑이: 'tiger', 나: 'kid', 어머니: 'mom', 동생: 'sis', 오빠: 'bro', 방망이: 'club', 대장: 'dkb', 뿔이: 'ppul', 나무꾼: 'nmk', 영감: 'choe', 왕밤: 'wbam', 어둑: 'eoduk', 부모님: 'par', 손님: 'cust', 오누이: 'sib' };
// 마주 선 쪽(움직이는 인형)으로 말하는 이들
const ACTOR = { tiger: 1, club: 1, dkb: 1, choe: 1, wbam: 1, eoduk: 1 };
// 몸짓: [표정, 동작, 빠르기]
const TACT = { 어흥: ['s', 'roar', 1], 능청: ['l', 'talk', .9], 노려봄: ['s', 'talk', 1], 깜짝: ['o', 'talk', 1.5], 시무룩: ['w', 'talk', .6], 발그레: ['b', 'talk', .8], 꼬리: ['l', 'tail', .9], 웅크림: ['s', 'ready', 1], 냠냠: ['n', 'eat', .8], 비틀: ['h', 'stun', 1], 우웩: ['h', 'eat', .7], 폴짝: ['n', 'talk', 1.7] };
const KACT = { 웃음: 'j', 깜짝: 'o', 씩씩: 's', 손: 'j' };
// 읽을 틈: 장면에서는 넉넉히(RDT), 싸우는 중의 한마디는 짧게(SHT)
const RDT = t => clamp(1 + t.length * .088, 1.65, 6), SHT = t => clamp(.86 + t.length * .072, 1.4, 3.7);
// 말이 끝난 뒤에 할 일. gap 은 그 일을 지켜볼 틈
const THEN = (f, gap) => { const g = () => f(); g.late = 1; g.gap = gap || 0; return g; };
const sayLine = t => { const m = /^\s*([^:(]+?)\s*(?:\(([^)]*)\))?\s*:\s*(.*)$/.exec(t), w = m && TWHO[m[1]]; return w ? { who: w, act: m[2] || '', text: m[3], sec: RDT(m[3]), fs: SHT(m[3]) } : { who: 'tiger', act: '', text: t, sec: RDT(t), fs: SHT(t) }; };

Object.assign(TL, {
  dq: [], ansT: {}, spoke: {},
  // 들어 본 말. 저장 자리에 적어 두어 다음 판에는 다른 말이 나온다
  ear() { if (typeof APP !== 'undefined' && APP.s) { if (TL.tid === 't1') return APP.s.heard = APP.s.heard || {}; const k = 'heard_' + TL.tid; return APP.s[k] = APP.s[k] || {}; } return TL.ear0 = TL.ear0 || {}; },
  // 처음에는 첫째 말, 다음부터는 아직 못 들은 말, 다 들었으면 바로 앞의 것만 빼고 아무거나
  pickTalk(id) {
    const w = TL.way(), has = k => LN(TL.pre + 'c_' + k).length; let b = ''; for (const k of [w && id + '_' + w, w && id + '_' + w[0], id]) if (k && has(k)) { b = k; break; } if (!b) return '';
    const L = [b], E = TL.ear(); for (let i = 2; has(b + i); i++) L.push(b + i); let k = b; if (E[b]) { const n = L.filter(q => !E[q]), m = n.length ? n : L.filter(q => q !== E['>' + b]); if (m.length) k = m[Math.floor(rr() * m.length)]; } TL.old = E[k] ? 1 : 0; E[k] = 1; E['>' + b] = k; return k;
  },
  // 호랑이가 늘어놓는 핑계 다섯. 다 들은 다음 판에는 한 번 속마음을 털어놓는다
  whys() { const E = TL.ear(); return [1, 2, 3, 4, 5, 6].filter(i => E['why' + i]); },
  pickWhy() { const E = TL.ear(), H = TL.whys(), n = [1, 2, 3, 4, 5].filter(i => !H.includes(i)); return !H.length ? 1 : n.length ? n[Math.floor(rr() * n.length)] : !H.includes(6) ? 6 : [1, 2, 3, 4, 5, 6].filter(i => i !== E.whyL)[Math.floor(rr() * 5)]; },
  talkOf(id) { TL.old = 0; const k = TL.pickTalk(id); return { k, old: TL.old, L: k ? LN(TL.pre + 'c_' + k).map(sayLine) : [] }; },
  // 마주 보고 나누는 말. o: e 호랑이, near 곁으로 걸어옴, keep 끝나도 그대로 둠, end 다 말한 뒤에 할 일
  chat(id, h, o) { const T = TL.talkOf(id); if (!T.L.length) return o.end && o.end(h, T); TL.dq = []; TL.ct = Object.assign({ T }, o); TL.mvOn('chat', h, q => { TL.halt = o.halt ? 1 : 0; if (o.end) o.end(q, T); }); },
  // 한 마디
  utter(q, e, h, low) {
    const me = ACTOR[q.who], at = me ? e : q.who === 'kid' ? h : q.who === 'mom' ? TL.mom : TL.roleAt(q.who) || TL.door || (TL.P && TL.P.no > 5 ? { x: h.x + 2.2, z: h.z, h: 6.4 } : null); if (!at) return; if (q.who === 'kid') TL.kidV = W.t; TL.spoke[q.who] = { t: W.t, d: q.sec }; TL.sayT = W.t + q.sec; TL.sayP = 3; TL.chatT = W.t + q.sec + 4;
    GM.tell('voice', { who: q.who, text: q.text, t: q.sec + (low ? .2 : .9), at, tk: low ? 0 : 1 });
    if (q.act === '어흥' && TL.mv && TL.mv.k === 'boss') { const M = TL.mv; M.after(q.sec * .5, () => { M.aw = 1; }); } // 노래도 이 순간에 몰아치기 시작한다
    if (me) TL.pose(e, q, low); else if (q.who === 'kid') { h.mood = KACT[q.act] || 'n'; h.moodT = W.t + q.sec; if (q.act === '깜짝') punch(h.an, 11, 0); else if (q.act) punch(h.an, 6, 0); if (q.act === '손' && !h.roll && !h.ult) play(h.an, 'wave', 1, .1, 1); } else if (at.hop !== undefined) at.jump = .5; else at.ht = W.t + .55;
    if (!low && me && !(e.st === 'act' && e.y > 0)) for (const o of [h.an]) if (hyp(h.vx, h.vz) < .3) o.ft = e.x < h.x ? -1 : 1;
  },
  // 무대에 나와 있는 배역(둘째 편의 방망이, 대장, 영감). 첫 편에는 없다
  castOf() { return null; },
  // 곁의 인물이 서 있는 자리. 배역 이름표(WN)를 거꾸로 찾는다
  roleAt(w) { const K = TL.kids; if (K && K[w]) return K[w]; for (const r in TL.WN) if (TL.WN[r] === w) { const o = r === 'mom' ? TL.mom : K && K[r]; if (o) return o; } return TL.dl[w] || null; },
  pose(e, q, low) {
    const A = TACT[q.act] || ['n', 'talk', 1]; if (e.d) e.mood = A[0]; else e.face = A[0]; e.tkT = q.sec * .86; if (low && (e.st === 'leave' && e.lt > (e.lw || 0) || e.ttk || e.st === 'rope')) return; if (!e.d) e.pose = 1;
    play(e.an, A[1], A[2], .1, 1); if (q.act === '깜짝' || q.act === '폴짝') punch(e.an, 9, 0);
    if (q.act === '어흥') { fx('roar', e.x, 0, e.z, { s: low ? .8 : 1.1 }); sfx('growl'); fxShake = Math.max(fxShake, .24); } else if (!low) sfx('growl_s');
  },
  // 싸움이나 이야기가 흐르는 채로 주고받는 말: 달아날 때, 대답할 때
  duo(id, e, wait) { const T = TL.talkOf(id), calm = TL.lull || TL.mv; let t = wait || 0; for (const q0 of T.L) { const q = calm ? q0 : Object.assign({}, q0, { sec: q0.fs }); TL.dq.push({ q, e, t }); t += q.sec * (calm ? 1.04 : .86); } return T.L.length; },
  // 같은 이의 앞말이 읽을 만큼 떠 있지 않았으면 뒤의 말을 모두 그만큼 미룬다
  duoStep(dt, h) { for (const d of [...TL.dq]) if ((d.t -= dt) <= 0) { const p = TL.spoke[d.q.who], w = p ? p.t + Math.min(1.2, p.d * .6) - W.t : 0; if (w > 0 && w < 1.3) { for (const o of TL.dq) o.t += w; continue; } TL.dq.splice(TL.dq.indexOf(d), 1); if (ACTOR[d.q.who] && !TL.castOf(d.q.who) && (!d.e || d.e.dead && d.e.st !== 'rope')) continue; TL.utter(d.q, d.e, h, 1); } },
  // 곁의 인물이 말을 걸면 소녀가 대답한다. 같은 대답은 뜸하게
  answer(id, sec) { if ((TL.ansT[id] || -99) > W.t - 45 || !LN(TL.pre + 'c_a_' + id).length) return; TL.ansT[id] = W.t; TL.duo('a_' + id, null, sec * .72); },
  // 처음 만난 이의 이름표: 누구이고 무엇을 하는 이인지 종이 꼬리표로 한 번 알려 준다
  meet(w, at) { const L = LN(TL.pre + 'n_' + w); if (!L.length || !at || TL.met['n_' + w]) return 0; TL.met['n_' + w] = 1; GM.tell('meet', { id: w, at, L }); return 1; },
  // 장면 속의 대화를 대목으로 만든다. 처음 읽을 때는 긴 말(이름), 다시 읽을 때는 짧은 말(이름_s). act 는 {몇 번째 마디: 함께 할 일}
  told(id) { return !!TL.ear()[id]; },
  // 말하는 이가 아직 없거나 걸어오는 길이면: 움직임을 먼저 시키고, 자리에 닿으면 말한다(길어도 2.6초). THEN(f) 는 그 말이 끝난 다음에 하는 일
  lines(id, h, e, act) { return LN(TL.pre + 'c_' + id).map(sayLine).map((q, i) => { const f = act && act[i], late = f && f.late; let did = 0; return [q.sec + .25 + (late ? f.gap : 0), () => { TL.ear()[id] = 1; TL.utter(q, e, h); if (f && !late && !did) f(); if (late) { const M = TL.mv; if (M) M.after(q.sec + .05, f); else f(); } }, () => TL.here(q, e, h), () => { if (f && !late && !TL.here(q, e, h)) { did = 1; f(); } }]; }); },
  whoAt(q, e, h) { if (q.who === 'kid') return h; const c = TL.castOf(q.who); return ACTOR[q.who] ? c || e : q.who === 'mom' ? TL.mom : TL.roleAt(q.who) || c; },
  here(q, e, h) { if (q.who === 'kid') return 1; const o = TL.whoAt(q, e, h); if (!o) return 0; if (o.x === undefined) return 1; const g = o.go ? [o.go.x, o.go.z] : o.gx !== undefined ? [o.gx, o.gz] : o.tx !== undefined ? [o.tx, o.tz === undefined ? o.z : o.tz] : null; if (!g) return 1; const d = hyp(g[0] - o.x, g[1] - o.z); return d < 2 || hyp(g[0] - h.x, g[1] - h.z) >= hyp(o.x - h.x, o.z - h.z) - .8 ? 1 : 0; },
  // 곁의 인물이 소녀에게서 멀어지지 않게 따라 걷는다
  stick(m, h, d) { const s = m.x < h.x ? -1 : 1; if (hyp(m.x - h.x, m.z - h.z) > (d || 3.8)) m.go = { x: h.x + s * 2.7, z: h.z - .4, sp: 7 }; else if (m.go && hyp(m.go.x - m.x, m.go.z - m.z) < .1) m.go = null; if (!m.go) m.f = m.x < h.x ? 1 : -1; },
  // 구경꾼: 말을 나누는 동안 송편들은 멈춰 서고, 서로 다치지 않는다
  // 장면 속의 말은 다 읽을 때까지 다음 대목을 미룬다
  hear(text, sec) { const M = TL.mv, s = M || TL.lull ? Math.max(sec || 2.6, RDT(text)) : Math.max(sec || 2.6, SHT(text)); if (M) M.need = Math.max(M.need || 0, W.t + s); return s; },
  hush(on) { for (const e of W.en) if (on) { if (e.big || e.dead) continue; e.hold = Math.max(e.hold || 0, .25); if (!e.off) e.off = e.wOff = 1; } else if (e.wOff) { e.off = e.wOff = 0; e.hold = 0; } },
});

SCN.chat = (M, h) => {
  const C = TL.ct, e = C.e, beast = !!e.d; TL.after(.5, () => TL.meet(TL.WN.tiger || 'tiger', e)); M.k = 'c_' + C.T.k; M.talk = 1; M.v = { x: (h.x + e.x) / 2, z: (h.z + e.z) / 2, y: 2 }; W.nrT = 1; if (beast) { if (!C.keep) { cancel(e); e.jump = null; e.y = 0; e.st = 'act'; e.off = e.soft = 1; } } else e.pose = 1;
  for (const z of W.zones) z.dead = 1; W.shots.length = 0; for (const q of W.en) if (!q.big && !q.dead) { const x = q.x - M.v.x, z = q.z - M.v.z, d = hyp(x, z) || 1; if (d < 7.5) { q.kx += x / d * (8 - d) * 3.4; q.kz += z / d * (8 - d) * 3.4; } } TL.hush(1);
  M.f = dt => {
    TL.hush(1); M.v.x = (h.x + e.x) / 2; M.v.z = (h.z + e.z) / 2; if (e.tkT > 0 && (e.tkT -= dt) <= 0 && ['talk', 'eat', 'stun', 'tail'].includes(e.an.m)) play(e.an, 'idle', 1, .2);
    if (C.near) { const s = e.x < h.x ? -1 : 1, gx = h.x + s * 5.2, dx = (C.gap ? C.gap(e, gx, h.z - .7) : gx) - e.x, dz = h.z - .7 - e.z, d = hyp(dx, dz); if (d > (M.go ? .3 : 1.8)) { M.go = 1; const v = Math.min(d, 9 * dt); e.x += dx / d * v; e.z += dz / d * v; if (e.an.m !== 'walk' && e.an.m !== 'roar') play(e.an, 'walk', 1.5, .1); } else if (M.go) { M.go = 0; if (e.an.m === 'walk') play(e.an, 'idle', 1, .15); } }
    if (!C.turn) e.an.ft = h.x < e.x ? -1 : 1;
  };
  M.B = [[C.near ? .7 : .35, () => { }], ...C.T.L.map((q, i) => [q.sec, () => { TL.utter(q, e, h); if (C.act && C.act[i]) C.act[i](M, h); }])];
  M.fin = () => { W.nrT = 0; TL.hush(0); e.tkT = 0; if (beast) { e.mood = 0; if (!C.keep) { e.st = 'move'; e.off = e.soft = 0; e.cool = 1.1; play(e.an, 'idle', 1, .15); } } else { e.face = 'n'; } };
};

// 6장. 걸어온 길마다 다른 첫마디로 시작해, 소녀가 까닭을 묻고, 호랑이는 핑계를 대다가 끝내 어흥! 하고 덤빈다
// 같은 첫마디를 이미 들어 본 사람에게는 까닭부터 묻는다
SCN.boss = (M, h) => {
  const c = TL.tgCast(h.x + 13, h.z - 3.6, TL.way() === 'mr' ? 'apr' : '', { s: 6.6, tx: h.x + 1.4, tz: h.z - 4.2, sp: 7 }), A = TL.talkOf('bs'), n = TL.pickWhy(), Q0 = TL.talkOf('why0'), Q = Q0.L.length ? Q0 : TL.talkOf('why' + n), R = TL.talkOf('roar'); TL.ear().whyL = n; GM.tell('why');
  TL.line.k = 1; TL.sweep('scrap'); M.talk = 1; M.v = { x: h.x + 1, z: h.z - 2.4, y: 3 }; W.nrT = .8; sfx('growl'); GM.log.push([Math.round(GM.T), '핑계 ' + n]);
  M.f = dt => { M.v.x = (h.x + c.x) / 2; M.v.z = (h.z + c.z) / 2; const far = hyp(c.tx - c.x, c.tz - c.z) > .4; if (c.tkT > 0 && (c.tkT -= dt) <= 0 && c.an.m === 'talk') play(c.an, 'idle', 1, .2); if (far) { if (c.an.m !== 'walk') play(c.an, 'walk', 1.3, .1); } else if (c.an.m === 'walk') play(c.an, 'idle', 1, .15); if (!far) c.an.ft = h.x < c.x ? -1 : 1; if (hyp(h.x - c.x, h.z - c.z) > 11) { c.tx = h.x + (c.x < h.x ? -1 : 1) * 5; c.tz = h.z - 3; c.sp = 9; } };
  M.B = [[1.9, () => { }], ...(A.old ? [] : A.L), ...Q.L, ...R.L].map(q => Array.isArray(q) ? q : [q.sec, () => TL.utter(q, c, h)]); M.fin = () => { W.nrT = 0; c.pose = 0; c.tkT = 0; c.face = 's'; c.x = c.tx; c.z = c.tz; };
};
