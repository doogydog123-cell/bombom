// 동화 6편 「심청」의 진행. 자료는 tale6.js, 글은 talks7.js, 그림은 art18.js, art19.js, art20.js. story5.js 와 같은 규칙으로 TL 을 갈아 끼운다
// 이 편을 꿰는 말: 왜 말 안 했어요? 놀이는 귀로 보기다. 깜깜해지면 소리가 퍼지는 원 안만 하얀 선으로 보인다. 공격 예고는 깜깜해도 늘 또렷하다
{
  const T0 = Object.assign({}, TL), U = v => [v * Math.cos(VIEW.pitch), -v * Math.sin(VIEW.pitch)], pick = L => L[Math.floor(rr() * L.length)];
  // 장마다 서 있는 큰 물건: [그림, 크기, 아이에게서 떨어진 자리, 비워 둘 넓이, 곁의 두 사람 자리, 불빛]
  const BASE = { v1: ['v6gum', 5.6, -.6, -3.8, 3.4], v2: ['v6ssub', 4.6, 1.6, -4.4, 3.6], v3: ['v6dot', 10, 0, -4.4, 2.2, [.2, 1.1]], v4r: ['v6yonB', 4.8, 0, -4.2, 3.8, [0, .7]], v4m: ['v6goh', 8.4, 0, -6.2, 5, [0, 2.4]], v5: ['v6bang', 3.8, -1, -4.4, 3.4], v6: ['v6gung', 11, 0, -7.4, 6.4, [0, 3], 1] };
  // 곁에 서는 두 사람: [그림, 크기, 옆자리, 앞자리]
  const NONE = ['none4', .1, -1.1, 0], KID = { v3: [['bsr', 3.4, -2.8, .1], ['chg', 2.6, 2.3, .3]], v4r: [['gwk', 3, -3.4, .1], ['chg', 2.6, 3.2, .4]], v4m: [NONE, ['chg', 2.6, 3.4, .6]], v6: [['smt', 2.9, -2.4, .2], ['chq', 2.9, 2.6, .1]] };
  const LANDS = { v1: 6, v2: 1, v3: 7, v4r: 8, v4m: 9, v5: 2, v6: 10 };
  // 말을 거는 두 사람과 던져 주는 이
  const ALLY = { v1: ['mnk', 'sim'], v2: ['chg', 'chg'], v3: ['bsr', 'chg'], v4r: ['gwk', 'chg'], v4m: ['gor', 'chg'], v5: ['sim', 'sim'], v6: ['sim', 'sim'] };
  // 쓰러지며 내는 소리. 넘치지 않게 가끔만 뜬다
  const DIEW = { salo: '쩍', gald: '사각', deuj: '찍찍', doeb: '와장창', mulm: '쏴아', sogj: '스르륵', haep: '스르륵', sorag: '톡톡' };
  Object.assign(NEXTP, { v1: () => 'v2', v2: () => 'v3', v3: () => TL.path.a === 'mine' ? 'v4m' : 'v4r', v4r: () => 'v5', v4m: () => 'v5', v5: () => 'v6' });
  Object.assign(T0.GOART || TL.GOART, { v1: 'v6gum', v2: 'v6ssub', v3: 'v6dot', v4r: 'v6yonB', v4m: 'v6goh', v5: 'v6bang', v6: 'v6gung' });
  // 청이가 나를 돛대에 묶어 준 밧줄
  cell('v6rope', g => { for (const y of [170, 250, 330]) { P(g, `M70 ${y} Q256 ${y + 62} 442 ${y - 6}`, null, 40); P(g, `M70 ${y} Q256 ${y + 62} 442 ${y - 6}`, null, 24, '#d8b070'); for (let i = 0; i < 9; i++) { const u = (i + .5) / 9, x = 70 + 372 * u, q = y + Math.sin(u * Math.PI) * 31 - 5 * u; L(g, [[x - 8, q - 9], [x + 8, q + 9]], '#a8763f', 6); } } });

  const FACE = /^(chg|chv|chq|sim|smt|smy|gwk|mnk|jsb|bsr|yng|ppd|hwb|img|tsu|sgn\d)([JSO]?)$/;
  // 종이 인물의 얼굴은 그림을 바꿔 보인다
  const face = (o, a) => { const m = o && FACE.exec(o.art || ''); if (!m) return; const b = m[1], s = /웃음|발그레|손|폴짝/.test(a || '') ? 'J' : a === '시무룩' ? 'S' : 'O'; if (!o.artT) o.art0 = o.art; o.art = ARTF[b + s] ? b + s : b; o.artT = W.t + 1.7; }, wear = (o, art) => { if (o) { o.art = o.art0 = art; o.artT = 0; } };
  const vo = (who, id, sec, at) => { const L = TL.words(id); if (!L.length || !at) return 0; const text = pick(L); sec = TL.hear(text, sec); TL.sayT = W.t + sec; TL.sayP = 2; TL.spoke[who] = { t: W.t, d: sec }; face(at, ''); GM.tell('voice', { who, text, t: sec, at }); return 1; };
  const cst = (k, rig, skin, x, z, s, o) => TL.cast[k] = Object.assign({ an: newAnim(rig, skin || '', 'idle'), x: o && o.tx !== undefined && Math.abs(x - W.hero.x) > 10 ? TL.hurry1(x, TL.inX(x), o) : x, z, s, sp: 6 }, o);
  const read3 = (id, by, f) => { const t = TL.words(id)[0]; if (!t) return []; const s = 1.7 + t.length * .062; return [[s + .2, () => { TL.sayT = W.t + s; TL.sayP = 3; GM.tell('voice', { who: 'gran', text: t, t: s, rd: by || 'gm' }); sfx('page'); if (f) f(); }]]; };
  // 갈래와 되풀이에 맞는 이야기를 골라 줄마다 할 일을 붙인다
  const talkL = (id, h, e, act) => { const T = TL.talkOf(id); TL.ear()[T.k] = 1; return T.L.map((q, i) => [q.sec + .25, () => { TL.utter(q, e, h); if (act && act[i]) act[i](); }]); };
  const act = (c, m, v, len) => { if (!c) return; c.pose = 1; play(c.an, m, v || 1, .08, 1); if (len) c.pt = W.t + len; }, free = c => { if (c) { c.pose = 0; c.pt = 0; } };
  const PPL = /^(chg|sim|mnk|jsb|bsr|yng|gwk|ppd|hwb|img|tsu|sg[0-9]|tgv)$/;
  const gap = (c, x, z) => { const K = TL.kids, h = W.hero, L = K && K.sis.x !== undefined && !(K.sis.y > 2) ? [K.bro, K.sis] : []; if (TL.mom) L.push(TL.mom); for (const k in TL.dl) if (PPL.test(k) && !(TL.dl[k].y > 2)) L.push(TL.dl[k]); for (const k in TL.cast) { const o = TL.cast[k]; if (o !== c && !o.hid) L.push(o.tx !== undefined ? { x: o.tx, z: o.tz } : o); } const bad = x => Math.abs(x - h.x) < 3 && Math.abs(z - h.z) < 1.6 || L.some(o => Math.abs(o.x - x) < 2.3 && Math.abs(o.z - z) < 1.5); if (!bad(x)) return x; for (let d = .5; d < 9; d += .5) for (const s of [1, -1]) if (!bad(x + s * d)) return x + s * d; return x; };
  const stepOff = c => { const x = gap(c, c.x, c.z); if (x !== c.x) { c.tx = x; c.tz = c.z; c.sp = 6; } }, quake = (n, g) => { for (let i = 0; i < n; i++) TL.after(i * (g || .42), () => { sfx('bong'); fxShake = Math.max(fxShake, .16 + i * .05); }); };
  const near = (L, h) => L.slice().sort((a, b) => hyp(a.x - h.x, a.z - h.z) - hyp(b.x - h.x, b.z - h.z))[0];
  const won = (R, e, len, text) => { const T = DB.rule.tale; R.got++; R.hit = len || T.open; e.lo = R.got >= R.need ? 1 : Math.max(1, Math.round(e.mhp * (R.need > 2 ? 1 - R.got / 3.4 : .2))); TL.hurt(e, .1); TL.fall(e, R.hit, text); GM.did.bait = (GM.did.bait || 0) + 1; };
  const rest = (R, e, dt) => { const last = R.got >= R.need; if (last && e.hp <= e.lo && !R.em) { R.em = 1; R.hit = Math.min(R.hit, .7); GM.spill(e.x, e.z, DB.rule.hunt.cap * .5); } if ((R.hit -= dt) > 0) return -1; R.hit = 0; if (last) { TL.prize(e); return 1; } TL.floor(R); R.t = 0; return 0; };
  const giveP = id => { const K = GM.o && GM.o.knew; if (!GM.book || GM.night) return; if (K && !canUse(id)) { GM.o.open = [...(GM.o.open || []), id]; GM.tell('got', id); } SK.add(id); MEET.saw(id); };
  // 책장이 넘어가는 사이에 배경이 바뀐다
  const leaf6 = f => { GM.tell('leaf', {}); sfx('page'); TL.after(.14, f); };
  const happy = (h, m, t) => { h.mood = m || 'j'; h.moodT = W.t + (t || 1.8); };
  // 살아 있는 것처럼 걷는 종이 인물: 서 있던 데서 옆으로 걸어간다
  const put6 = (k, art, x, z, s, o) => TL.dl[k] = Object.assign({ art, art0: art, x, z, s, f: 1, h: s, w: .7, up: W.t }, o), walk = (d, x, sp, z) => { if (!d) return; d.tx = x; d.sp = sp || 5; d.walk = 1; if (z !== undefined) d.gz = z; if (Math.abs(x - d.x) > .1) d.f = x > d.x ? 1 : -1; }, size6 = id => DB.enemies[id].size;
  // 정해진 말 가운데 하나를 골라 말한다
  const vo1 = (who, id, n, sec, at) => { const L = TL.words(id); if (!L[n] || !at) return; sec = TL.hear(L[n], sec); TL.sayT = W.t + sec; TL.sayP = 3; TL.spoke[who] = { t: W.t, d: sec }; face(at, ''); GM.tell('voice', { who, text: L[n], t: sec, at }); };
  // 소리가 둥글게 퍼진다. 깜깜할 때는 이 원 안만 보인다
  const ping6 = (x, z, R, T, o) => { TL.snd6.push(Object.assign({ x, z, R, T: T || 1.3, t: W.t }, o)); if (TL.snd6.length > 12) TL.snd6.shift(); };
  const JIM = ['v6jim', 'v6ssum'];
  // 이야기를 마친 큰 적이 떠나는 몸짓
  const GOOFF = {
    mg(c) { act(c, 'dive', 1); vo('megi', 'bye1', 2, c); TL.after(.7, () => { fx('splash6', c.x, 0, c.z, { s: 1.5 }); sfx('splash'); if (TL.cast.mg === c) c.hid = 1; }); },
    mu(c) { act(c, 'hide', .9); TL.after(1, () => { fx('wavehit', c.x, 0, c.z, { s: 1.6 }); sfx('wave'); if (TL.cast.mu === c) c.hid = 1; }); },
    bt(c) { act(c, 'jump', 1); vo('boty', 'bye5', 2, c); c.up6 = W.t; },
  };
  const RES6 = () => ({ wps: [], wpT: 0, sky3: null, skA: null, base: null, sc4: '', snd6: [], dk6: null, dkT: 0, dkV: 2.2, dkC: .3, rol6: 0, rolT: 0, sh6: null, shz: undefined, shy: 9999, meg6: null, ssm6: null, jim6: [], til6: null, big6: null, tie6: 0, gid6: null, arm6: null, bub6: null, spt6: null, mae6: null, sgn6: null, op6: 0, wav6: null, sfl6: null, ptl6: null, hid6: null, dro6: null, dkB: 0, free6: 0, hb6: 0, run6: null, gf6: null, raf6: 0, str6: null, hc6: 0, ost6: '' }); /* ost6: 장면 안에서 바꿔 트는 노래. 비면 그 장의 노래(ost.js) */

  TALEX.t6 = Object.assign({
    WN: { mom: 'chg', bro: 'bsr', sis: 'chg', tiger: 'megi' }, noSeal: 0, trkArt: 'print', SFX: { growl: 'wave', growl_s: 'ttuk' }, MSGT: '헉헉, 지쳤다. 지금이야!',
    RT: { kka: '까치 떼가 도와주러 왔다!', kkb: '심술 난 까치 떼다! 비켜서자', fence: '양쪽에서 몰려온다! 틈으로 빠져나가자', cart: '보물 궤를 멘 행렬이다. 쫓아가자!', tora: '장난꾸러기 쥐가 방해하러 굴러온다!' }, SING: ['영차, 영차~', '어기여차~', '딸랑딸랑~'], CART: ['보물 궤를 잡았다!', '보물 궤 행렬이 가 버렸다'], PEST: ['jwiP', '방해하러 온 쥐'], FOE: '바다 인당수',
    RUSH: { v1: '살얼음이 떼로 미끄러져 온다!', v2: '들쥐가 떼로 몰려온다!', v3: '물마루가 떼로 밀려온다!', v4r: '소라게가 떼로 몰려온다!', v4m: '소라게가 떼로 몰려온다!', v5: '보따리가 떼로 튀어 온다!', v6: '물마루가 떼로 밀려온다!' }, LO: [.72, .42, .02], GATE: ['버티고 섰다! 아직 안 쓰러진다!', '버티고 섰다! 북소리를 잘 보자!', ''], USE: ['꽈악', '귀로 보기', '파도 놀이'], BST: ['spout6', 'wave6', 'wave6'], hTm: {}, pnL: 0,

    // ── 장을 펼칠 때
    props(id, h, first) {
      const P = TL.P, n = P.no, B = BASE[id]; Object.assign(TL, RES6()); W.land = LANDS[id]; TL.WN = { mom: id === 'v5' ? 'sim' : 'chg', bro: 'bsr', sis: 'chg', tiger: 'megi' };
      TL.mom = id === 'v2' || id === 'v5' ? { x: h.x - 1.6, z: h.z - .3, f: 1, hop: 0, era: 0, stay: 0, go: null, took: 0, hid: 0, artT: 0 } : null; if (TL.mom) Object.assign(TL.mom, id === 'v2' ? { who: 'chg', art: 'chg', art0: 'chg', s: 2.6 } : { who: 'sim', art: 'sim', art0: 'sim', s: 2.8 });
      TL.put1('base', h, B[2], B[3], B[4]).id = id; const b = TL.base, up = Math.max(W.t, TL.rise + .5), folk = (k, art, dx, dz, s, f, o) => put6(k, art, b.x + dx, b.z + dz, s, Object.assign({ up, f: f || 1 }, o)), clr = (...L) => { for (const [dx, dz, r] of L) W.clr.push({ x: b.x + dx, z: b.z + dz, r }); };
      if (id === 'v1') { TL.set1(); clr([-3, 2.4, 3], [4, 1.6, 3.4]); }
      if (id === 'v2') { TL.set2(); clr([-4.6, 2, 3.6], [-8, -1, 6], [4.6, 1.6, 3.6]); }
      if (id === 'v3') { TL.sh6 = [b.z - 3.6, b.z + 12.6]; }
      if (id === 'v4r') clr([0, 1.4, 5]); if (id === 'v4m') { TL.sh6 = null; clr([0, 2, 6.4]); }
      if (id === 'v5') { clr([0, 1.4, 4.4], [5, 2, 3.6]); }
      if (id === 'v6') { TL.sh6 = [b.z - 40, 0]; clr([0, 3, 7]); }
      if (n > 2) TL.home(h); if (TL.set6 && id === 'v5') TL.set6(first);
    },
    // 1장: 얼음 구멍에 빠진 심 봉사와, 곁에서 끌어올리는 스님
    set1() { const b = TL.base; if (!b) return; b.off = 0; const D = TL.dl; delete D.sim; delete D.mnk; put6('sim', 'simD', b.x + .3, b.z + .55, 2.9, { h: 2.2, w: 0 }); put6('mnk', 'mnk', b.x - 2.5, b.z + 1, 2.8, { wag: 2.4 }); },
    // 2장: 쌀섬 더미와 뱃사람, 바다에 뜬 배
    set2() { const b = TL.base; W.land = 1; TL.shz = -9999; TL.shy = b.z - 1.7; b.im = ''; b.sz = 0; b.off = 0; put6('bae', 'v6bae', b.x - 7.6, b.z - 2.6, 8.6, { w: 0, bob: 1, h: 0 }); put6('bsr', 'bsr', b.x - 5, b.z + 1.5, 3.2, { h: 3 }); },
    home(h) { const b = TL.base, B = b && BASE[b.id], K0 = b && KID[b.id]; if (!K0) return; TL.kidsOn('ground', b.x + B[5][0], b.z + B[5][1]); const K = TL.kids; W.clr = W.clr.filter(q => q.k !== 'kids'); W.clr.push({ x: K.x, z: K.z + 1, r: 2.8, k: 'kids' }); },
    near(h) { return TL.base || h; },
    kidsOn(at, x, z) { T0.kidsOn.call(TL, at, x, z); const K = TL.kids, L = KID[TL.P ? TL.P.id : 'v3'] || KID.v3; ['bro', 'sis'].forEach((k, i) => { const [art, s, dx, dz] = L[i]; Object.assign(K[k], { art, art0: art, who: art === 'smt' ? 'sim' : art === 'chq' || art === 'chv' ? 'chg' : art, s, dx, dz }); }); TL.kidStep(0); },
    beast(id, x, z, hp, quick, set) { TL.WN.tiger = id === 'jwiP' ? 'jwid' : id; return T0.beast.call(TL, id, x, z, hp, quick, Object.assign({ res: DB.rule.tale[TL.P.no < 3 ? 'res' : 'res2'] }, set)); },
    bigs() { const b = TL.base; return b && !b.off && b.id !== 'v1' ? [[b, b.sz || BASE[b.id][1]]] : []; },
    spot(d, from) { let b = null, v = -1e9; const no = [TL.base, TL.ssm6].filter(Boolean); for (let i = 0; i < 7; i++) { const p = T0.spot.call(TL, d, from); if (TL.sh6 && W.land === 7) p[1] = clamp(p[1], TL.sh6[0] + 2, TL.sh6[1] - 2); if (W.land === 1) p[1] = Math.max(p[1], TL.shy + 2.6); const s = Math.min(3.8, ...no.map(o => hyp(o.x - p[0], o.z - p[1]))) + rr() * .2 - (TL.covered(p[0], p[1]) ? 5 : 0) - Math.abs(hyp(p[0] - W.hero.x, p[1] - W.hero.z) - d) * .4; if (s > v) { v = s; b = p; } } return b; },
    castOf(w) { const c = TL.cast; return { megi: c.mg, jwid: c.jd, mulg: c.mu, muno: c.mn, ttag: c.tk, boty: c.bt, indang: c.ind }[w] || null; },
    roleAt(w) {
      const K = TL.kids, D = TL.dl, m = TL.mom; if (D[w]) return D[w]; if (m && m.who === w && !m.hid) return m; if (K) for (const k of ['bro', 'sis']) if (K[k].who === w && !(K[k].y > 20)) return K[k];
      if (w === 'gor' && TL.base && TL.base.id === 'v4m') return TL.gor6 || (TL.gor6 = { get x() { return TL.base ? TL.base.x : W.hero.x; }, get z() { return TL.base ? TL.base.z + .4 : W.hero.z; }, h: 7.2 }); if (w === 'sgn') return D.sg0 || D.sg1 || D.sgn || null; if (w === 'mom') return m; return TL.cast[w] || null;
    },
    utter(q, e, h, low) { const c = TL.castOf(q.who), own = e && e !== c && (e.id === q.who || e.mk === q.who); if (!ACTOR[q.who]) face(TL.roleAt(q.who), q.act); if (q.who === 'gor') { TL.gf6 = { m: /웃음|폴짝|발그레/.test(q.act || '') ? 'J' : 'O', t: W.t + q.sec }; } return T0.utter.call(TL, q, own || !c ? e : c, h, low); },
    // 엔진이 부르는 이름을 이 편의 사람과 글로 바꾼다
    say(who, id, o) {
      const P = TL.P, A = P && ALLY[P.id]; if (!A) return 0; o = o || {}; if (/^e[12]b?$/.test(id)) { TL.voice('kid', id === 'e2' ? 'e2b' : id, 2.2, W.hero); return 1; } if (id === 'e3') { vo('yng', 'e3', 2.4, TL.dl.yng); return 1; } if (/^e4/.test(id)) { vo('chg', P.id === 'v4m' ? 'e4_m' : 'e4_r', 2.4, TL.roleAt('chg')); return 1; } if (id === 'e5') { vo('sim', 'e5', 2.4, TL.roleAt('sim')); return 1; } if (/^e/.test(id)) return 0;
      let w = o.w || (who === 'sis' || who === 'kid2' ? A[1] : A[0]); if (/^go_/.test(id)) w = { v1: 'mnk', v2: 'chg', v3: 'chg', v4r: 'gwk', v4m: 'gor', v5: 'sim', v6: 'sim' }[P.id]; if (/^(st|yay|gt)$/.test(id) && (w === 'chg' || w === 'gor')) id += w === 'gor' && id === 'gt' ? '_g' : '_o'; if (id === 'gt' && w === 'sim' && P.id === 'v5') id = 'hurts'; const at = o.at || TL.roleAt(w); if (!at) return 0;
      const r = T0.say.call(TL, w, id, Object.assign({}, o, { at })); if (r === 1) { face(at, /yay|y6|gt/.test(id) ? '웃음' : ''); if (w === 'gor') TL.gf6 = { m: 'O', t: W.t + 2 }; } return r;
    },
    duo(id, e, wait) { return T0.duo.call(TL, /^re_/.test(id) ? 're_' + TL.P.id : id, e, wait); },
    done(h) { TL.off6(); T0.done.call(TL, h); },
    // 놀이 물건을 모두 거둔다
    off6() { TL.meg6 = TL.ssm6 = TL.til6 = TL.gid6 = TL.arm6 = TL.bub6 = TL.mae6 = TL.wav6 = TL.sfl6 = null; TL.jim6 = []; TL.dkT = 0; TL.rolT = 0; if (TL.dro6) { TL.dro6 = null; W.hero.y = 0; W.hold = null; } },
    fire(k, h) {
      WV.free(); if (k === 'wave') return TL.wave(h); if (k === 'boss') return TL.bossIn(h); if (k === 'pick2') { TL.lullOn(); return TL.gather(h, q => TL.pick2(q), 1); } if (k === 'pick1') { TL.lullOn(); return TL.gather(h, q => TL.pick1(q), 1); }
      const s = h.vx > 0 ? 1 : -1, F = { megi1: 'megiOn', jwi2: 'jwiOn', mul3: 'mulOn', mun4: 'munOn', tta4: 'ttaOn', bot5: 'botOn' }[k]; if (!F) return; TL.gather(h, q => TL.rumble(q.x + s * 14, q.z - 2, q.x + s * 8, q.z - 2.3, r => TL[F](r, s)));
    },
    rumble(x0, z0, x1, z1, f) { const F = { v1: 'icehit', v3: 'wavehit', v4r: 'splash6', v4m: 'splash6', v6: 'wavehit' }[TL.P.id] || 'step_big'; for (let i = 0; i < 5; i++) TL.after(i * .26, () => { fx(F, lerp(x0, x1, i / 4), 0, lerp(z0, z1, i / 4), { s: F === 'step_big' ? 1.3 : .9 }); sfx(F === 'step_big' ? 'bong_s' : 'plop'); fxShake = Math.max(fxShake, .07 + i * .03); }); TL.after(1.35, f); },
    // 큰 적의 첫머리: 까닭을 말한 뒤에 하는 법을 꺼내 놓는다
    foeOn(id, k, cs, talk, teach, need, h, s, f) { delete TL.cast[cs]; const e = TL.beast(id, h.x + s * 10.5, h.z - 2.4, TL.P.thp), R = TL.tg = { k, e, n: 1, t: 0, got: 0, need, tk: 1 }; TL.floor(R); TL.chat(talk, h, { e, near: 1, gap, end: () => { R.on = 1; GM.tell('mid', e); if (f) f(R, e); TL.after(.8, () => GM.tell('teach', teach)); } }); return e; },
    // 싸움이 끝난 큰 적을 장면 속 인물로 바꾼다
    calm(R, k) { const e = R.e; TL.off6(); TL.stormEnd(1); cancel(e); e.jump = e.dash = null; e.y = 0; e.open = null; e.hid = 0; for (const z of W.zones) if (z.own === e) z.dead = 1; e.gone = 1; e.st = 'leave'; e.off = e.soft = 1; if (GM.mid === e) GM.mid = null; GM.tell('tgOff'); const c = TL.cast[k] = { an: e.an, x: e.x, z: e.z, s: e.s, sp: 5, face: 'n' }; play(c.an, 'idle', 1, .2, 1); stepOff(c); if (TL.last()) TL.lullOn(); TL.dq = []; return c; },
    bye(R, id, k, dx, dz) { if (R.fin) { const f = R.fin; R.fin = null; R.bye = 1e9; return f(R); } const c = TL.calm(R, k); if (R.pre) R.pre(c); TL.duo(id, null, .2); R.bye = Math.max(1, ...TL.dq.map(d => d.t + d.q.sec * .82)) + .5; R.to = [k, dx, dz]; return c; },
    byeStep(R, dt) { if ((R.bye -= dt) > 0 && !(R.bye < 14 && !TL.dq.length && W.t > TL.sayT)) return; const [k, dx, dz] = R.to, c = TL.cast[k], b = TL.base; if (R.then) R.then(c); if (c && b && dx !== undefined) TL.comeIn(c, b.x + dx, b.z + dz, 5); if (c && GOOFF[k]) GOOFF[k](c); TL.ended(2); },
    // 큰 적과 함께하는 놀이의 매 순간. 돌려주는 값이 있으면 놀이는 그 순간 쉰다
    foeStep(R, dt, h, bye, k, dx, dz, more) {
      const e = R.e, T = DB.rule.tale; if (R.bye !== undefined) { if (R.bye < 1e8) TL.byeStep(R, dt); return 1; } R.t += dt; if (e.gone || e.dead) { TL.ended(); return 1; } if (e.st === 'leave') return 1; if (!e.hid) TL.reel(e, h); if (W.land === 7) e.z = clamp(e.z, TL.sh6[0] + 1, TL.sh6[1] - 1);
      if (R.hit) { const q = rest(R, e, dt); if (q > 0) { TL.bye(R, bye, k, dx, dz); return 1; } if (!q) { if (R.back) R.back(); TL.after(.3, () => TL.voice('kid', more, 2.4)); } return 1; } if (R.t > T.wait + 20 && !TL.st && R.on && !R.busy) { R.got = R.need; TL.off6(); TL.prize(e); TL.bye(R, bye, k, dx, dz); return 1; } return 0;
    },
    // 하늘에서 우수수 떨어진다. 떨어질 자리가 먼저 보인다
    rain6(h, S, e, o) {
      if (S.i >= S.n) return S.in ? TL.stormEnd() : (S.in = 1, S.w = 1.1, 0); const w = TL.lead(1.15, o.r), n = o.n || 4, a0 = rr() * TAU; for (let i = 0; i < n; i++) { const a = a0 + i / (n - 1) * TAU, d = i ? 3.8 : 0, x = h.x + h.vx * w * .35 + Math.cos(a) * d, z = h.z + h.vz * w * .35 + Math.sin(a) * d * .9, q = TL.zone(e, o.name, { sh: 'circle', r: o.r, warn: w + i * .06, fx: o.fx, fs: o.r * .7 }, x, z); q.lob = { x: e.x, z: e.z, y: e.s * .6, art: Array.isArray(o.art) ? pick(o.art) : o.art, size: o.s || 1.2, rot: rr() * 6, high: 6 }; } play(e.an, o.m || 'atk', 1, .06, 1); sfx('throw'); S.i++; S.w = w * .84;
    },
    st_ice6(dt, h, S, e) { TL.rain6(h, S, e, { name: '떨어지는 얼음', art: 'v6ice', r: 1.4, fx: 'icehit' }); },
    st_salt6(dt, h, S, e) { TL.rain6(h, S, e, { name: '떨어지는 소금 덩이', art: 'v6saltd', r: 1.45, fx: 'saltb' }); },
    st_tear6(dt, h, S, e) { TL.rain6(h, S, e, { name: '떨어지는 눈물', art: 'v6tear', r: 1.45, fx: 'splash6', s: 1.4, m: 'cry' }); },
    st_junk6(dt, h, S, e) { TL.rain6(h, S, e, { name: '떨어지는 살림살이', art: ['tl_1', 'tl_2', 'tl_3'], r: 1.45, fx: 'junkhit', s: 1.3 }); },
    st_roll6(dt, h, S, e) {
      if (e.dash) return; if (S.i >= S.n) return S.in ? TL.stormEnd() : (S.in = 1, S.w = .7, 0);
      const w = TL.lead(1, 1.2), z = TL.zone(e, '데굴데굴 구르기', { sh: 'line', len: 10, hw: 1.05, warn: w, act: 0 }, e.x, e.z, { show: 1, re: q => { q.x = e.x; q.z = e.z; q.dir = Math.atan2(h.z + h.vz * .35 - e.z, h.x + h.vx * .35 - e.x); e.dir = q.dir; e.an.ft = h.x < e.x ? -1 : 1; } }); e.dash = { t: -w, T: .6, v: { dist: 9.6, hw: 1.05, fx: 'dash' }, z, r: { p: { name: '데굴데굴 구르기' } }, hit: 0 }; play(e.an, 'ready', 1, .06, 1); TL.after(w, () => { if (e.dash) play(e.an, 'dash', 1.4, .06); }); S.i++; S.w = .05;
    },
    // 껍데기가 둘레로 튄다. 사이가 넓어 걸어서 빠져나간다
    st_shell6(dt, h, S, e) { if (S.i >= Math.min(4, S.n)) return S.in ? TL.stormEnd() : (S.in = 1, S.w = 1.6, 0); const a = Math.atan2(h.z - e.z, h.x - e.x); TL.zone(e, '껍데기 고리', { sh: 'ring', r: 11, hw: .42, warn: TL.lead(1.05, 1), act: 3, gapA: 100, gapS: 1, fx: '', art: 'v6tdc' }, e.x, e.z, { dir: a + (S.i % 2 ? .8 : -.8) }); sfx('wave'); play(e.an, 'ready', 1, .08, 1); TL.after(.9, () => { if (e.st === 'act') play(e.an, 'atk', 1, .05, 1); }); S.i++; S.w = Math.max(2.2, 2.6 * 4.3 / h.d.speed / Math.sqrt(GM.df.stV || 1)); },

    // ── 1장. 얼음장 메기: 물속에 숨으면 사방이 깜깜해진다. 부글거리는 소리 원으로 가서 기다리면 솟는다
    megiOn(h, s) { TL.MSGT = '헉헉, 메기가 지쳤다!'; TL.foeOn('megi', 'megi1', 'mg', 'mg', 'gwi', 3, h, s, R => { if (GM.df === DB.diff.d3) R.e.pats = ['mg_ice', 'mg_tailh']; R.dv = 1.6; R.back = () => { R.dv = 5; }; }); },
    dive6(R) { const e = R.e, h = W.hero; if (TL.st) TL.stormEnd(1); cancel(e); e.jump = e.dash = null; e.st = 'act'; e.off = e.soft = 1; e.vx = e.vz = 0; e.y = 0; play(e.an, 'dive', 1, .06, 1); sfx('jar'); const [x, z] = TL.spot(7, e); R.dv = 0; TL.meg6 = { t: 0, x: e.x, z: e.z, gx: x, gz: z, n: 0, p: .9, on: 0, mv: 0, st: 'in' }; TL.dkT = 1; TL.dkC = .06; TL.after(.6, () => { if (TL.meg6 && TL.tg === R) { e.hid = 1; fx('splash6', e.x, 0, e.z, { s: 1.6 }); sfx('splash'); TL.wpop('w_풍덩', e.x, e.z, 2, 1.8); } }); if (!R.dk1) { R.dk1 = 1; TL.after(1.3, () => TL.voice('kid', 'dark1', 2.2, h)); } },
    rise6(R, ok) { const e = R.e, G = TL.meg6; TL.meg6 = null; TL.dkT = 0; TL.dkV = 3.4; e.hid = 0; e.off = e.soft = 0; e.st = 'move'; e.cool = 1.4; e.x = G.x; e.z = G.z; fx('splash6', e.x, 0, e.z, { s: 2 }); fx('spout6', e.x, 0, e.z, { s: .8 }); sfx('splash'); fxShake = Math.max(fxShake, .3); play(e.an, 'pop', 1, .04, 1); if (ok) { vo('megi', 'mgp', 2, e); won(R, e, 0, '소리로 찾았다! 메기가 깜짝 솟았다'); GM.did.gwi6 = (GM.did.gwi6 || 0) + 1; } else { vo('megi', 'mgm', 2, e); R.dv = 4.6; TL.st || TL.zone(e, '솟으며 물 끼얹기', { sh: 'circle', r: 2.6, warn: 1, fx: 'splash6', fs: 1.4 }, e.x, e.z); } },
    megi1(dt, h, R) {
      const e = R.e; if (R.hit && e.hid) { e.hid = 0; e.off = e.soft = 0; } if (TL.foeStep(R, dt, h, 'bymg', 'mg', 4.2, 1.4, 'more1')) return; if (!R.on) return; const G = TL.meg6;
      if (!G) { if (e.st === 'move' && !e.run && !e.jump && !e.dash && !TL.st && (R.dv -= dt) <= 0) return TL.dive6(R); if (R.dv > 2 || TL.st) TL.stormy(e, dt, 'ice6'); return; }
      R.busy = 1; G.t += dt; e.st = 'act'; e.vx = e.vz = 0; if (!e.hid) { if (G.t > 1.2) e.hid = 1; return; }
      // 물속을 헤엄친다: 잔물결과 부글거리는 소리로만 알 수 있다
      const dx = G.gx - G.x, dz = G.gz - G.z, d = hyp(dx, dz); if (d > .1) { const v = Math.min(d, 5.4 * dt); G.x += dx / d * v; G.z += dz / d * v; } e.x = G.x; e.z = G.z;
      if ((G.p -= dt) <= 0) { G.p = d > 1 ? .7 : 1.15; G.n++; ping6(G.x, G.z, d > 1 ? 2.6 : 4.4, 1.5, { me: 1 }); fx('ripple', G.x, 0, G.z, { s: 1.4 }); if (d <= 1) { TL.wpop('w_꿀꺽', G.x, G.z, 1.4, .6); sfx('gulp'); } else sfx('plop'); }
      if ((G.hp6 = (G.hp6 || 0) - dt) <= 0) { G.hp6 = 1.6; ping6(h.x, h.z, 6.6, 1.5); }
      // 가까이 가기 전에 한 번은 자리를 옮긴다
      if (!G.mv && G.t > 5 && d < .2 && hyp(h.x - G.x, h.z - G.z) > 4 && R.got) { G.mv = 1; const [x, z] = TL.spot(5.4, { x: G.x, z: G.z }); G.gx = x; G.gz = z; }
      const D = hyp(h.x - G.x, h.z - G.z); G.on = D < 2.1 && d < 1 ? G.on + dt : Math.max(0, G.on - dt * 2); if (G.on > .95) { R.busy = 0; return TL.rise6(R, 1); } if (G.t > 13) { R.busy = 0; const [x, z] = TL.spot(4.4); G.x = x; G.z = z; TL.rise6(R, 0); }
    },

    // ── 2장. 쥐 대감: 쌀섬 뒤에서 밀면 비탈을 따라 저 혼자 빨라진다
    jwiOn(h, s) { TL.MSGT = '헉헉, 쥐 대감이 지쳤다!'; TL.foeOn('jwid', 'jwi2', 'jd', 'jd', 'ssm', 3, h, s, R => { R.ss = .3; R.back = () => { R.e.an.skin = ''; R.ss = 1.2; }; R.pre = c => { c.an.skin = ''; }; }); },
    ssmOn(R) { const h = W.hero, e = R.e, a = Math.atan2(e.z - h.z, e.x - h.x), x = h.x + Math.cos(a) * 3, z = Math.max(TL.shy + 2.2, h.z + Math.sin(a) * 3); TL.ssm6 = { x, z, vx: 0, vz: 0, p: 0, r: 0, up: W.t, st: 'sit', t: 0 }; W.clr.push({ x, z, r: 2.4 }); fx('ttkpop', x, 0, z, { s: 1.2 }); sfx('heavy'); },
    jwi2(dt, h, R) {
      const e = R.e; if (TL.foeStep(R, dt, h, 'byjd', 'jd', 5.4, 1.2, 'more2')) return; if (!R.on) return; TL.stormy(e, dt, 'roll6'); let S = TL.ssm6; if (S && S.dn) { if (W.t - S.dn > .4) { TL.ssm6 = null; R.ss = Math.max(R.ss, 1); } return; } if (!S) { if ((R.ss -= dt) <= 0) TL.ssmOn(R); return; }
      S.t += dt; const a = Math.atan2(e.z - S.z, e.x - S.x); S.a = a; if (S.st === 'sit') {
        const dx = S.x - h.x, dz = S.z - h.z, d = hyp(dx, dz) || 1; if (d > 13) { S.dn = W.t; R.ss = .2; return; }
        if (d < 1.55 && !h.roll) { const mv = hyp(h.vx, h.vz), fw = mv > .6 ? (h.vx * dx + h.vz * dz) / d / mv : 0; if (fw > .2) { const u = Math.atan2(dz, dx), to = u + clamp(angd(u, a), -1.1, 1.1) * .75, push = 1.55 - d; S.x += Math.cos(to) * (push + mv * dt * .5); S.z += Math.sin(to) * (push + mv * dt * .5); S.p += dt; S.r += mv * dt * .9; S.mv = W.t; if ((S.s = (S.s || 0) - dt) <= 0) { S.s = .26; sfx('ttuk'); fx('dust', h.x, 0, h.z, { s: .6 }); } if (S.p > .9) { S.st = 'go'; S.t = 0; S.v = 4.6; S.a0 = a; sfx('rush'); TL.wpop('w_사각', S.x, S.z, 1.6, 1.2); } } else { h.x -= dx / d * (1.55 - d) * .6; h.z -= dz / d * (1.55 - d) * .6; } }
        return;
      }
      S.v = Math.min(15, S.v + 11 * dt); S.a0 += clamp(angd(S.a0, a), -1.5 * dt, 1.5 * dt); S.x += Math.cos(S.a0) * S.v * dt; S.z += Math.sin(S.a0) * S.v * dt; S.r += S.v * dt * .9; if ((S.s = (S.s || 0) - dt) <= 0) { S.s = .1; fx('dust', S.x, 0, S.z, { s: .9 }); }
      for (const q of [...W.en]) if (!q.big && !q.dead && !q.gone && hyp(q.x - S.x, q.z - S.z) < 1.5) hitEn(q, 9999, Math.cos(S.a0), Math.sin(S.a0), 14, 'hit_s', 'item');
      if (hyp(e.x - S.x, e.z - S.z) < e.d.r + 1.2 && !e.hid) { S.dn = W.t; e.dash = null; if (TL.st) TL.stormEnd(1); cancel(e); e.an.skin = 'no'; fx('ssumb', S.x, 0, S.z, { s: 1.6 }); fx('riceb', e.x, 0, e.z, { s: 1.2 }); sfx('crush'); TL.wpop('w_와장창', e.x, e.z, 2.4, 2.6); fxShake = Math.max(fxShake, .4); vo('jwid', 'jdr', 2, e); won(R, e, 0, '쌀섬에 부딪혔다! 쥐 대감이 벌러덩'); GM.did.ssm6 = (GM.did.ssm6 || 0) + 1; return; }
      if (S.t > 2.6 || S.z < TL.shy + .6) { S.dn = W.t; fx('ssumb', S.x, 0, S.z, { s: 1 }); sfx('crush'); R.ss = .9; }
    },

    // ── 3장. 인당수의 물결: 배가 기운다. 들린 쪽 난간으로 달려가 버티면 배가 바로 선다
    mulOn(h, s) { TL.MSGT = '헉헉, 물결이 지쳤다!'; TL.foeOn('mulg', 'mul3', 'mu', 'mu', 'bae', 3, h, s, R => { R.tl = 1.2; R.back = () => { R.tl = 4.4; const n = R.got; TL.after(1.1, () => { if (TL.tg !== R || n > 2) return; vo('mulg', 'pl' + n, 2.4, R.e); TL.after(2.7, () => TL.voice('kid', 'wh' + n, 2.4, W.hero)); }); }; }); },
    tilt6(R) { const h = W.hero, s = R.sd = -(R.sd || (R.e.x > h.x ? 1 : -1)); if (TL.st) TL.stormEnd(1); TL.til6 = { s, t: 0, k: 0, x: h.x + s * 9.4, j: 1.2, up: W.t }; TL.rolT = s * .042; sfx('gust'); sfx('wave'); fxShake = Math.max(fxShake, .3); vo1('bsr', 'dn3', s < 0 ? 0 : 1, 2.4, TL.roleAt('bsr')); W.msg = { text: s < 0 ? '왼쪽이 들렸다! 왼쪽 난간으로 달려라' : '오른쪽이 들렸다! 오른쪽 난간으로 달려라', t: 2.4, good: 1 }; },
    jimOn(x, z, s) { TL.jim6.push({ x, z, s, t: 0, w: 1, v: 4.6, art: pick(JIM), r: 0 }); },
    jimStep(dt, h) { for (const j of TL.jim6) { j.t += dt; if (j.t < j.w) continue; j.v = Math.min(9.4, j.v + 5 * dt); j.x -= j.s * j.v * dt; j.r += j.v * dt * .8; if ((j.p = (j.p || 0) - dt) <= 0) { j.p = .16; fx('dust', j.x, 0, j.z, { s: .5 }); } if (!j.hit && hyp(j.x - h.x, (j.z - h.z) * 1.15) < 1.05 && !h.roll) { j.hit = 1; hurtHero(1, j.x, j.z, { who: '기운 배', pat: '굴러오는 짐' }); } if (j.t > j.w + 3.4) j.dn = W.t; } TL.jim6 = TL.jim6.filter(j => !j.dn); },
    mul3(dt, h, R) {
      const e = R.e; if (TL.jim6.length) TL.jimStep(dt, h); if (TL.foeStep(R, dt, h, 'bymu', 'mu', 7.4, 1.6, 'more3')) { TL.rolT = 0; TL.til6 = null; return; } if (!R.on) return; const T = TL.til6; R.busy = T ? 1 : 0;
      if (!T) { if (e.st === 'move' && !e.run && !e.jump && !e.dash && !TL.st && (R.tl -= dt) <= 0) return TL.tilt6(R); if (R.tl > 1.8 || TL.st) TL.stormy(e, dt, 'salt6'); return; }
      T.t += dt; if (T.t < .8) return; const near6 = (h.x - T.x) * T.s > -1.7;
      // 비탈이라 낮은 쪽으로 자꾸 미끄러진다. 달려야 버틴다
      if (!h.roll && !(h.down > 0)) h.x -= T.s * (near6 ? 1.9 : 1.5) * dt; if ((h.x - T.x) * T.s > .1) h.x = T.x + T.s * .1;
      if (near6) { T.k += dt / 1.5; if ((T.c = (T.c || 0) - dt) <= 0) { T.c = .3; sfx('ttuk'); } } else T.k = Math.max(0, T.k - dt * .25);
      if ((T.j -= dt) <= 0 && T.t < 11) { T.j = 1.5; const z = clamp(h.z + (rr() - .5) * 5, TL.sh6[0] + 1.2, TL.sh6[1] - 1.2); TL.jimOn(h.x + T.s * 11.5, z, T.s); }
      if (T.k >= 1) { TL.til6 = null; TL.rolT = 0; fx('wavehit', e.x, 0, e.z, { s: 2 }); sfx('heavy'); sfx('splash'); fxShake = Math.max(fxShake, .45); if (TL.st) TL.stormEnd(1); cancel(e); TL.wpop('w_쏴아', e.x, e.z, 2.4, 2.6); won(R, e, 0, '배가 바로 섰다! 물결이 주저앉았다'); GM.did.bae6 = (GM.did.bae6 || 0) + 1; TL.after(.5, () => vo('bsr', 'up3', 2, TL.roleAt('bsr'))); return; }
      if (T.t > 15) { TL.til6 = null; TL.rolT = 0; R.tl = 4.6; TL.voice('kid', 'more3', 2, h); }
    },

    // ── 고르기 하나: 용왕이 묻는다. 무엇을 타고 가겠느냐
    pick1(h) { TL.line.k = 1; GM.heal(1); TL.soft = .5; TL.mvOn('f_bg6', h, () => { TL.halt = 1; TL.sweep('scrap'); TL.after(.5, () => TL.ask('a')); }); },
    choose(id) {
      const h = W.hero, q = TL.P.no === 3 ? 'a' : 'b'; TL.path[q] = id; TL.write(TL.lineOf(q, id), { mend: 1 }); sfx('quill'); h.inv = Math.max(h.inv, 1.4); GM.tell('chose', id); if (q === 'b') return TL.chose2(id, h);
      TL.after(.6, () => { TL.voice('kid', id === 'mine' ? 'ca_m' : 'ca_r', 2.6, h); happy(h, 'j', 2); }); TL.after(3.6, () => { vo('yng', id === 'mine' ? 'cb1_m' : 'cb1_r', 2.6, TL.dl.yng); if (TL.dl.yng) TL.dl.yng.ht = W.t + .8; }); TL.after(6.6, () => TL.gather(W.hero, r => TL.done(r), 1));
    },
    aftActs(n) { const L = { v1: ['f_ay6', 'f_nt6'], v2: ['f_ss6', 'f_dw6', 'f_go6'], v4r: ['f_up6', 'f_gu6'], v4m: ['f_up6', 'f_gu6'], v5: ['f_bt6'] }[TL.P.id] || []; return L.map(k => h => { TL.mvOn(k, h); return .5; }); },

    // ── 인물의 말과 도움
    react(ev, d) {
      const n = TL.P ? TL.P.no : 0, K = TL.kids; if (ev === 'storm') { if (TL.bs) TL.say('mom', 's6', { pri: 3 }); else if (/^(ice|roll|salt|tear|shell|junk)6$/.test(d)) TL.say('mom', 'st_' + d, { pri: 3 }); else TL.say('mom', 'st', { pri: 3 }); }
      if (ev === 'fall') { if (K) K.bro.jump = K.sis.jump = 1.5; if (TL.mom) TL.mom.jump = 1.5; if (n === 1) for (const k of ['mnk']) if (TL.dl[k]) TL.dl[k].ht = W.t + .7; TL.after(.9, () => TL.say('mom', TL.bs ? 'y6' : 'yay', { pri: 2 })); }
    },
    help(h) {
      const T = DB.rule.tale, id = TL.P.id, K = TL.kids; if (h.hp > Math.max(1, h.mhp * .5) || h.down > 0 || GM.T < TL.giftT || GM.items.some(i => i.heal) || TL.gifts.length) return; const w = { v1: 'mnk', v2: 'chg', v3: 'chg', v4r: 'gwk', v4m: 'gor', v5: 'sim', v6: 'sim' }[id], a = TL.roleAt(w); if (!a || a.y > 20 || hyp(a.x - h.x, a.z - h.z) > 14) return;
      TL.giftT = GM.T + T.toss; TL.gift(id === 'v2' ? 'v6bap' : id[1] === '4' || id === 'v3' ? 'v6bap' : 'ttk', a.x, a.z, w === 'gor' ? 4 : 1.4, .5); if (id === 'v2') vo('chg', 'hurtm', 2, a); else TL.say('mom', 'gt', { w, pri: 2, at: a }); GM.did.gift = (GM.did.gift || 0) + 1;
    },
    idle(h, n, busy) {
      const id = TL.P.id, s = TL.pt % 2 < 1, at = w => { const a = TL.roleAt(w); return a && hyp(a.x - h.x, a.z - h.z) < 13 ? a : null; }, S = (w, k, L) => { const a = at(w); if (a && W.t > (TL.sayT || 0) + (L || 0)) TL.say('mom', k, { w, at: a }); };
      if (id === 'v1') return s ? S('sim', 's1') : S('mnk', 'b1'); if (id === 'v2') return busy ? 0 : S('chg', TL.k > .5 ? 'm6' : 'm2'); if (id === 'v3') return s ? S('chg', 's3') : S('bsr', 'b3'); if (id === 'v4r') return s ? S('chg', 's4_r', 3) : S('gwk', 'b4_r', 3); if (id === 'v4m') return s ? S('chg', 's4_m', 3) : S('gor', TL.pt % 6 < 2 ? 'hic' : 'b4_m', 3);
      if (id === 'v5') { const G = TL.sgn6, i = G && G.w && G.n ? Math.floor(TL.pt / 9) % G.n : -1, g = i >= 0 && TL.dl['sg' + i]; if (!s && g && at('sgn')) return W.t > (TL.sayT || 0) + 5 && W.t > (G.jo || -9) + 6 ? vo('sgn', 'sg' + G.w[i], 2.4, g) : 0; return S('sim', TL.k > .5 ? 'm52' : 'm5'); /* 때를 안 재면 매 순간 다시 말한다 */ }
    },
    guest(h) { const g = TL.dl.tgv; if (!g || g.sd || TL.mv || TL.seal || TL.turn || W.t < (TL.sayT || 0) || hyp(g.x - h.x, g.z - h.z) > 6.4) return; g.sd = 1; g.ht = W.t + .8; GM.did.guest = 1; vo('tgv', 'tgv1', 2.1, g); TL.after(2.3, () => TL.voice('kid', 'tgv2', 2.2, W.hero)); TL.after(4.7, () => { if (TL.dl.tgv === g) { g.ht = W.t + .8; vo('tgv', 'tgv3', 2.3, g); } }); },
    tick(dt, h) {
      TL.guest(h); T0.tick.call(TL, dt, h); if (TL.sky3) { const a = TL.sky3; TL.skA = TL.skA || TL.amb.slice(); const q = 1 - Math.exp(-dt * 1.4); TL.skA = TL.skA.map((v, i) => v + (a[i] - v) * q); TL.amb = TL.skA.slice(); VIEW.amb = TL.amb; }
      for (const k in TL.cast) { const c = TL.cast[k]; if (c.pt && W.t > c.pt) { free(c); c.face = 'n'; } } const D = TL.dl, K = TL.kids;
      // 큰 인물이 소녀 앞을 가리고 서 있으면 옆으로 비켜 준다
      if (TL.mv && !W.arena) for (const k in TL.cast) { const c = TL.cast[k], dz = c.z - h.z, dx = c.x - h.x; if (c.hid || c.fix || c.tx !== undefined && Math.hypot(c.tx - c.x, (c.tz === undefined ? c.z : c.tz) - c.z) > .15 || c.y > .3 || dz < -.3 || dz > 3.6 || Math.abs(dx) > 2.1) continue; const s = dx >= 0 ? 1 : -1; c.tx = h.x + s * 3.3; c.tz = c.z; c.sp = 6; }
      for (const o of [TL.mom, K && K.bro, K && K.sis, ...Object.values(D)]) if (o && o.artT && W.t > o.artT) { o.artT = 0; o.art = o.art0; }
      for (const k in D) { const d = D[k]; if (d.vy) { d.y = (d.y || 0) + d.vy * dt; if (d.va) d.vy += d.va * dt; if (d.vy < 0 && d.y <= 0) { d.y = 0; d.vy = 0; if (d.land) d.land(); } } if (d.gz !== undefined) { const g = d.gz - d.z, v = Math.min(Math.abs(g), 4 * dt) * Math.sign(g); d.z += v; } if (d.bob) d.y = Math.sin(W.t * 1.3 + d.x) * .12; }
      if (TL.wps.length) TL.wps = TL.wps.filter(w => W.t - w.t < 1);
      // 깜깜함과 소리 원, 배의 기울기
      if (TL.snd6.length) TL.snd6 = TL.snd6.filter(o => W.t - o.t < o.T); { const k0 = TL.dk6 ? TL.dk6.k : 0, k = k0 + (TL.dkT - k0) * (1 - Math.exp(-dt * TL.dkV)); if (k < .012 && !TL.dkT) TL.dk6 = null; else { const S = TL.snd6.map(o => { const u = clamp((W.t - o.t) / o.T, 0, 1); return { x: o.x, z: o.z, r: o.R * (1 - Math.pow(1 - u, 2.4)) + .6, w: o.k === undefined ? Math.min(1, (1 - u) * 2) : o.k }; }); if (!TL.dkB) S.push({ x: h.x, z: h.z, r: 3.7, w: .85 }); TL.dk6 = { k, c: TL.dkC, S }; } }
      TL.rol6 += (TL.rolT - TL.rol6) * (1 - Math.exp(-dt * 2.6)); if (W.land === 7 && !TL.til6 && Math.abs(TL.rolT) < .01) TL.rol6 = TL.rolT + Math.sin(W.t * .9) * .006; else if (W.land !== 7 && !TL.rolT && Math.abs(TL.rol6) < .001) TL.rol6 = 0;
      // 갑판과 바닷가에서는 물로 못 들어간다
      if (W.land === 7 && TL.sh6 && !TL.free6) h.z = clamp(h.z, TL.sh6[0] + .8, TL.sh6[1] - .8); if (W.land === 1 && !TL.free6 && h.z < TL.shy + .7) h.z = TL.shy + .7;
      if (TL.run6) TL.run6(dt, h); if (TL.play6) TL.play6(dt, h); if (!TL.mv && !TL.turn) TL.small6(dt, h);
    },
    // 작은 적의 버릇
    small6(dt, h) {
      const S = TL.ssm6, seaT = W.t * 1.2; for (const e of W.en) {
        if (e.dead || e.gone || e.big) continue; const id = e.id;
        if (W.land === 7 && TL.sh6) e.z = clamp(e.z, TL.sh6[0] + .6, TL.sh6[1] - .6); else if (W.land === 1) e.z = Math.max(e.z, TL.shy + .8);
        if (id === 'salo') { if (e.hp < e.mhp && e.an.skin !== 'cr') { e.an.skin = 'cr'; TL.wpT < W.t && TL.wpop('w_쩍', e.x, e.z, .9); } }
        else if (id === 'gald') { e.an.lean6 = Math.sin(seaT) * .2; if (e.st === 'move' && !e.hold) e.x += Math.sin(seaT) * .5 * dt; }
        else if (id === 'deuj') { if (S && !S.dn && S.st === 'sit') { const dx = S.x - e.x, dz = S.z - e.z, d = hyp(dx, dz); if (d < 6 && d > 1.1) { e.x += dx / d * 2.4 * dt; e.z += dz / d * 2.4 * dt; } else if (d <= 1.1) { e.hold = .12; if (rr() < dt) TL.wpop('w_찍찍', e.x, e.z, .8, .8); } } }
        else if (id === 'mulm') { const u = (W.t * .45 + (e.wv6 === undefined ? e.wv6 = rr() * .3 : e.wv6)) % 1; if (e.st === 'move') { const dx = h.x - e.x, dz = h.z - e.z, d = hyp(dx, dz) || 1, v = u < .62 ? .9 : -2.6; e.x += dx / d * v * dt; e.z += dz / d * v * dt; } }
        else if (id === 'sorag') { const near5 = hyp(e.x - h.x, e.z - h.z); if (e.sk6 > W.t) { e.hold = .12; e.vx = e.vz = 0; } else if (e.an.skin === 'in') { e.an.skin = ''; e.def6 = 0; } if (e.hp < (e.hq6 === undefined ? e.hp : e.hq6) && !(e.sk6 > W.t) && !(e.sr6 > W.t)) { e.sk6 = W.t + 1.1; e.sr6 = W.t + 4; e.an.skin = 'in'; } if (e.sk6 > W.t && e.hp < e.hq6) e.hp = Math.min(e.hp + (e.hq6 - e.hp) * .5, e.mhp); e.hq6 = e.hp; if (near5 > 2.6 && e.st === 'move' && !e.hold) { const dx = h.x - e.x; e.x += Math.sign(dx || 1) * .8 * dt; } }
        else if (id === 'haep') { const u = Math.sin(W.t * 1.5 + (e.fh6 === undefined ? e.fh6 = rr() * 6 : e.fh6)); e.y = .55 + u * .55; e.soft = u > .15 ? 1 : 0; }
        else if (id === 'botk') { if (e.st === 'move' && !e.hold) e.y = Math.abs(Math.sin(W.t * 5 + (e.fh6 === undefined ? e.fh6 = rr() * 6 : e.fh6))) * .45; }
      }
    },
    wpop(art, x, z, s, y) { TL.wps.push({ art, x, z, s: s || 1.5, y: y || 1, t: W.t }); if (TL.wps.length > 8) TL.wps.shift(); },
    cb(k, d) {
      if (k === 'kill' && d && DIEW[d.id] && W.t > TL.wpT) { TL.wpT = W.t + 1; TL.wpop('w_' + DIEW[d.id], d.x, d.z, 1.05); } if (k === 'kill' && d && d.id === 'doeb') fx('riceb', d.x, 0, d.z, { s: .7 });
      if (k === 'kill' && d && d.id === 'sogj' && !TL.mv && hyp(d.x - W.hero.x, d.z - W.hero.z) > 1.7 && W.zones.filter(z => z.sal6).length < 3) { const z = TL.zone(d, '쏟아진 소금', { sh: 'circle', r: 1.15, warn: .75, act: .9, fx: 'saltb', fs: .7 }, d.x, d.z); if (z) z.sal6 = 1; }
      if (k === 'bossDie' && GM.bosses.includes(d)) TL.off6(); return T0.cb.call(TL, k, d);
    },
    land(e) { e.landT = W.t + .12; return 0; }, holes() { return null; }, mute() { return TL.bs && TL.bs.say ? 1 : 0; },
    pct() { const P = TL.P; if (P && (P.no === 5 || P.no === 3)) { const a = TL.PCT[P.no - 1], b = TL.PCT[P.no]; let k = TL.turn ? 0 : TL.k; if (TL.seal || TL.rest || TL.seals[P.no]) k = 1; TL.pm = Math.max(TL.pm || 0, a + (b - a) * k); return Math.floor(TL.pm + 1e-6); } return T0.pct.call(TL); },
  }, RES6());

  Object.assign(TALEX.t6, {
    // ── 쉬는 시간: 용왕의 미역국, 주막집 평상
    restOn(h) {
      const n = TL.P.no, R = TL.rest = { t: 0, no: n, out: null }, b = TL.near(h, 9), D = TL.dl; TL.seal = null; GM.did.rest = (GM.did.rest || 0) + 1; GM.tell('rest', n); const drop = (k, i, y) => TL.after(.35 + i * .22, () => TL.gift(k, b.x + 1, b.z + 1, y, .5, b.x + (i - 1) * 1.7, b.z + 3.4 + (i % 2) * .6)), out = (x, z) => { R.out = { x, z, t: W.t }; W.clr.push({ x, z, r: 2 }); fx('sparkup', x, 0, z, { s: .9 }); sfx('chime'); }, say = (t, f) => TL.after(t, () => { if (TL.rest) f(); });
      if (n === 3) { for (let i = 0; i < 3; i++) drop('v6bap', i, 1.6); say(.9, () => { if (D.yng) D.yng.ht = W.t + .8; vo('yng', 'r3a', 2.8, D.yng); }); say(4.2, () => { vo('chg', 'r3b', 2.8, D.chg); face(D.chg, '시무룩'); }); say(7.5, () => { TL.voice('kid', 'r3c', 2.6, h); happy(h); }); say(10.6, () => { vo('yng', TL.path.a === 'mine' ? 'r3m' : 'r3r', 3.8, D.yng); out(b.x + 5.8, b.z + 3.4); }); R.len = 20; }
      else { const at = () => TL.roleAt('sim'); for (let i = 0; i < 3; i++) drop('ttk', i, 1.6); say(.8, () => vo('sim', 'r5a', 2.6, at())); say(3.8, () => TL.voice('kid', 'r5c', 2.2, h)); say(6.4, () => vo('sim', 'r5b', 2.8, at())); say(9.6, () => { happy(h); TL.voice('kid', 'r5q', 2.4, h); }); say(12.4, () => { vo('sim', 'r5p', 3.2, at()); if (TL.mom) TL.mom.jump = .6; }); say(16.2, () => { sfx('drum'); TL.wpop('w_둥', b.x + 7, b.z, 2, 2.4); vo('sim', 'r5d', 3, at()); out(b.x + 5.4, b.z + 4); }); R.len = 24; }
    },

    // ── 곁에서 알려 주기
    trick() {
      const R = TL.tg, B = TL.bs; if (B) return TL.trickB6 ? TL.trickB6(B) : null; if (!R || !R.on || R.hit || R.bye !== undefined) return null;
      if (R.k === 'megi1') return TL.meg6 && R.e.hid ? { id: 'gwi', o: TL.meg6 } : null; if (R.k === 'jwi2') return TL.ssm6 && TL.ssm6.st === 'sit' && !TL.ssm6.dn ? { id: 'ssm', o: TL.ssm6 } : null; if (R.k === 'mul3') return TL.til6 ? { id: 'bae', o: TL.til6 } : null; if (R.k === 'mun4') return TL.gid6 ? { id: 'kko', o: TL.gid6 } : null; if (R.k === 'tta4') return TL.bub6 && !TL.dro6 ? { id: 'mgd', o: TL.bub6 } : null; if (R.k === 'bot5') return TL.mae6 ? { id: 'mae', o: TL.mae6 } : null; return null;
    },
    HTAT: { gwi: [1.6, 6, 99], ssm: [1.4, 7, 15], bae: [.9, 5, 99], kko: [1.4, 7, 15], mgd: [1.4, 7, 15], mae: [1.4, 6, 14], b0: [1, 8, 99], b1: [1.2, 6, 99], b2: [1, 6, 99] },
    used(id) { return GM.did[id + '6'] || 0; },
    hintDo(H, h) { const id = H.id, lv = Math.min(2, H.lv), P = TL.P.id, w = 'h_' + id + lv + (id === 'b0' ? TL.path.a === 'mine' ? '_m' : '_r' : ''), q0 = TL.hTm[w], who = id === 'b0' && TL.path.a === 'mine' ? 'gor' : { v1: 'mnk', v2: 'chg', v3: 'bsr', v4r: 'gwk', v4m: 'gor', v5: 'sim', v6: 'sim' }[P]; if (H.lv < 3 && q0 <= W.t && W.t - q0 < 24) return; TL.hTm[w] = W.t; TL.say('mom', w, { w: who, pri: 3, sec: 3 }); },
    hintDemo() { },
    marks() {
      if (TL.go) return [TL.goMark()]; const J = '#74dcc4', G = '#f4c552', L = T0.marks.call(TL).map(q => q[1] === 'doorh' || q[1] === 'ropeS' ? [q[0], 'star', q[2], q[3]] : q), R = TL.tg;
      if (R && R.on && !R.hit && R.bye === undefined) { if (TL.meg6 && R.e.hid) L.push([TL.meg6, 'v6ring', J, .6]); if (TL.ssm6 && TL.ssm6.st === 'sit' && !TL.ssm6.dn) L.push([TL.ssm6, 'v6ssum', J, 1]); if (TL.til6) L.push([{ x: TL.til6.x, z: h6().z }, 'v6gidB', J, 1]); if (TL.gid6) L.push([TL.gate6(TL.gid6), 'v6gidS', J, 1]); if (TL.bub6 && !TL.dro6) for (const o of TL.bub6.L) if (!o.dn) L.push([o, 'v6bub', J, .5]); if (TL.mae6 && TL.mae6.st === 'lie') L.push([TL.mae6, 'bokn', J, .5]); }
      if (TL.bs && TL.markB6) TL.markB6(L, J, G); return L;
    },
    view() { if (TL.mv && TL.mv.v && TL.mv.tt > .4) return TL.mv.v; if (TL.turn || TL.seal || !TL.P || GM.st !== 'run') return null; const n = TL.P.no, b = TL.base; if (!b) return null; if ((n === 3 || n === 5) && TL.rest) return { x: b.x + 1, z: b.z + 1, y: 2.4 }; return null; },
    goal(h) {
      if (TL.turn || TL.seal || TL.mv || TL.rest || TL.go) return T0.goal.call(TL, h); const to = (o, r, w) => ({ x: o.x, z: o.z, r, w }), R = TL.tg, B = TL.bs; if (B) return TL.goalB6 && TL.goalB6(h, B) || T0.goal.call(TL, h);
      if (R && R.on && !R.hit && R.bye === undefined) {
        const e = R.e; if (R.k === 'megi1' && TL.meg6) return to(TL.meg6, .4, 3); if (R.k === 'jwi2' && TL.ssm6 && TL.ssm6.st === 'sit') return TL.push6(h, TL.ssm6, e); if (R.k === 'mul3' && TL.til6) return { x: TL.til6.x + TL.til6.s, z: h.z, r: .1, w: 4 };
        if (R.k === 'mun4' && TL.gid6) return TL.weave6(h, TL.gid6); if (R.k === 'tta4') { if (TL.dro6) return to(e, .2, 4); if (TL.bub6) { const o = near(TL.bub6.L.filter(q => !q.dn), h); if (o) return to(o, .3, 3); } } if (R.k === 'bot5' && TL.mae6) { const m = TL.mae6; if (m.st === 'lie') return to(m, .2, 3.4); const a = Math.atan2(h.z - e.z, h.x - e.x); return { x: h.x + Math.cos(a) * 4, z: h.z + Math.sin(a) * 4, r: .1, w: 4 }; }
      } return T0.goal.call(TL, h);
    },
    // 시험하는 손이 쌀섬 뒤로 돌아가 민다
    push6(h, S, e) { const a = Math.atan2(e.z - S.z, e.x - S.x), b = Math.atan2(h.z - S.z, h.x - S.x), g = angd(b, a + Math.PI); if (Math.abs(g) < .45) return { x: S.x + Math.cos(a) * 2, z: S.z + Math.sin(a) * 2, r: .1, w: 4 }; const t = b + clamp(g, -.9, .9); return { x: S.x + Math.cos(t) * 2.3, z: S.z + Math.sin(t) * 2.3, r: .1, w: 3 }; },
  });
  const h6 = () => W.hero;

  Object.assign(TALEX.t6, {
    draw(t) {
      T0.draw.call(TL, t); const h = W.hero, KY = TL.keys(), JD = JADE, see = (o, r, H) => o.z > h.z && o.z - h.z < H && Math.abs(o.x - h.x) < r || H > 3 && KY.some(q => o.z > q.z + .2 && o.z - q.z < H && Math.abs(o.x - q.x) < r) ? .45 : 1, warm = (x, z, r, p, c) => lights.push({ x, z, r, p, c: c || [1, .84, .5] }), glow = (x, z, s, c, a) => put('under', 'glow', x, .03, z, s, s, { m: 1, add: 1, c, a }), ring = (x, z, s, a, c) => put('under', 'ring', x, .04, z, s, s, { m: 1, add: 1, c: c || JD, a, kp: 1 }), chev = (x, z, y) => { const q = U(y + Math.abs(Math.sin(t * 4)) * .4); put('top', 'chev', x, q[0], z + q[1], .9, .9, { m: 2, rot: Math.PI / 2, c: JD }); }, end = o => o.dn ? clamp(1 - (W.t - o.dn) / .4, 0, 1) : 1, flat = (n, x, z, w, d, o) => put('under', n, x, .05, z, w, d, Object.assign({ m: 1 }, o)), dots = (x, z, r, k, c) => { for (let i = 0; i < 12; i++) { const a = i / 12 * TAU - 1.57, on = i / 12 < k; flat('disc', x + Math.cos(a) * r, z + Math.sin(a) * r, on ? .34 : .2, on ? .34 : .2, { c: on ? c || [1, .85, .35] : [1, 1, 1], a: on ? 1 : .5, kp: 1 }); } };
      const R = TL.tg, live = R && R.on && !R.hit && R.bye === undefined, D = TL.dl, b = TL.base, B = b && BASE[b.id];
      { const A = W.arena; let i = 0; for (const z of W.zones) { if (!z.v.gapS || z.dead || z.hit) continue; const d = hyp(h.x - z.x, h.z - z.z); if (z.rad > d + .8) continue; const on = Math.abs(angd(z.dir, Math.atan2(h.z - z.z, h.x - z.x))) < z.gap / 2 - .05, p = clamp(z.t * 5, 0, 1), r = Math.min(z.r, A ? A.r : z.r), q = clamp(d, 2.6, r - 1); tele({ sh: 2, x: z.x, z: z.z, r, dir: z.dir, arc: z.gap / 2 - .02, p: 1, a: (i ? .2 : on ? .5 : .62 + .12 * Math.sin(t * 8)) * p, c: JD }); if (!i && !on) chev(z.x + Math.cos(z.dir) * q, z.z + Math.sin(z.dir) * q, 1.6); i++; } }
      // 장의 큰 물건
      if (B && !b.off) {
        const w = b.sz || B[1], s = TL.up(b, w); if (s) {
          const im = b.im || B[0], tall = w > 8, sx = b.x + (b.sh > W.t ? Math.sin(t * 50) * .07 : 0);
          if (im === 'v6gum') flat('v6gum', b.x, b.z + .5, w * s / w, w * .62 * s / w, { a: 1 });
          else if (im === 'v6yonB' || im === 'v6yon' || im === 'v6yonG') { const y = Math.sin(t * 1.4) * .12 + (b.y6 || 0); if (!b.y6) sha(b.x, b.z, w * .9, .6); put('stand', im, b.x, y, b.z, w, s, { lit: 1, a: see(b, w * .45, w * .8) }); if (!b.y6) glow(b.x, b.z + .4, w * 1.3, [1, .84, .9], .3 + .1 * Math.sin(t * 2)); }
          else if (/^v6goh/.test(im)) { const g = TL.gf6 && TL.gf6.t > W.t ? TL.gf6.m : '', y = Math.sin(t * 1.1) * .1 + (TL.hc6 > W.t ? Math.abs(Math.sin((TL.hc6 - W.t) * 9)) * .5 : 0); put('stand', 'v6goh' + g, b.x, y, b.z, w, s, { lit: 1, a: 1 }); }
          else { if (!b.ns) sha(b.x, b.z, w * (tall ? .5 : .9), .8); put('stand', im, sx, 0, b.z, w, s, { lit: 1, a: see(b, w * (tall ? .24 : .45), w * .8), lean: b.lean6 || 0 }); if (B[6] && im === B[0]) { warm(b.x, b.z + 1.8, 9, .55 + .05 * Math.sin(t * 5)); } }
        }
      }
      // 1장: 언 개천의 소리 원. 스님이 쥔 밧줄
      for (const o of TL.snd6) { const u = clamp((W.t - o.t) / o.T, 0, 1), r = o.R * (1 - Math.pow(1 - u, 2.4)); if (r > .2 && !o.q) { put('under', 'v6ring', o.x, .05, o.z, r * 2.1, r * 2.1, { m: 1, a: (1 - u) * (o.me ? 1 : .6), kp: 1 }); if (o.me && r > 1.2) put('under', 'v6ring', o.x, .05, o.z, r * 1.2, r * 1.2, { m: 1, a: (1 - u) * .8, kp: 1 }); } }
      if (TL.meg6 && live && R.e.hid) { const G = TL.meg6, bu = t * 3; for (let i = 0; i < 6; i++) { const k = (bu + i * .37) % 1, a = i * 1.7; flat('orb', G.x + Math.cos(a) * .7, G.z + Math.sin(a) * .5, .2 + k * .34, .2 + k * .34, { a: 1 - k, kp: 1 }); } if (hyp(h.x - G.x, h.z - G.z) < 2.1) dots(G.x, G.z, 1.9, clamp(G.on / .95, 0, 1), [.62, .95, 1]); }
      // 2장: 밀 쌀섬과 비탈 화살표
      if (TL.ssm6) {
        const S = TL.ssm6, s = TL.up(S, 1) * end(S), y = U(.92); if (s) { sha(S.x, S.z, 2.6 * s, .8); put('stand', 'v6ssum', S.x, .92 * VIEW_C(), S.z, 2.7 * s, 2.7 * s, { m: 2, rot: S.st === 'go' || S.r ? -S.r * (Math.cos(S.a0 === undefined ? S.a || 0 : S.a0) < 0 ? -1 : 1) * .55 : 0, lit: 1 }); }
        if (live && S.st === 'sit' && !S.dn && S.a !== undefined) { for (let i = 0; i < 5; i++) { const d = 2 + i * 1.25, k = (t * 1.6 - i * .2) % 1; flat('v6hwa', S.x + Math.cos(S.a) * d, S.z + Math.sin(S.a) * d, 1.15, 1.15, { rot: -S.a, a: .45 + .5 * (1 - (k < 0 ? k + 1 : k)) }); } if (!(W.t - S.mv < .3)) { const x = S.x - Math.cos(S.a) * 1.7, z = S.z - Math.sin(S.a) * 1.7; ring(x, z, 2.2, .7 + .3 * Math.sin(t * 7)); chev(x, z, 1.4); } if (S.p) dots(S.x, S.z, 1.9, S.p / .9); }
      }
      // 3장: 갑판의 난간과 돛대, 들린 쪽 표시, 굴러오는 짐
      if (W.land === 7 && TL.sh6 && b) {
        const x0 = Math.round(VIEW.x / 3.4) * 3.4; for (let i = -7; i < 8; i++) { const x = x0 + i * 3.4; put('stand', 'v6nan', x, 0, TL.sh6[0] + .1, 3.5, 3.5, { lit: 1 }); if (Math.abs(x - h.x) > 3 || h.z < TL.sh6[1] - 3) put('stand', 'v6nan', x, 0, TL.sh6[1], 3.5, 3.5, { lit: 1, a: .9 }); }
        for (let k = -2; k < 3; k++) if (k) { const x = b.x + k * 19; if (Math.abs(x - VIEW.x) < 26) { sha(x, b.z, 4, .6); put('stand', 'v6dot', x, 0, b.z, 9, 9, { lit: 1, a: see({ x, z: b.z }, 2, 7) }); } }
        if (TL.til6) { const T = TL.til6, on = clamp((W.t - T.up) * 3, 0, 1), dir = T.s > 0 ? 0 : Math.PI; for (let z = TL.sh6[0] + .9; z < TL.sh6[1]; z += 2.5) { sha(T.x + T.s * .7, z, 1, .6); put('stand', 'v6gidB', T.x + T.s * .7, 0, z, 2.5, 2.5 * on, { lit: 1 }); } const d = Math.abs(T.x - h.x); for (let i = 0; i < 5; i++) { const q = 1.6 + i * 1.35; if (q > d - .6) break; const k = ((t * 1.8 - i * .22) % 1 + 1) % 1; flat('v6hwa', h.x + T.s * q, h.z, 1.3, 1.3, { rot: dir, a: .5 + .5 * (1 - k), kp: 1 }); } tele({ sh: 3, x: T.x - T.s * 1.7, z: (TL.sh6[0] + TL.sh6[1]) / 2, dir: Math.PI / 2, len: 0, hw: 0, p: 0, a: 0, c: JD }); for (let z = TL.sh6[0] + 1; z < TL.sh6[1]; z += 2) glow(T.x - T.s * .6, z, 3.2, JD, .5 + .2 * Math.sin(t * 6 + z)); if (T.k > .02) dots(h.x, h.z, 1.5, T.k); }
        for (const j of TL.jim6) { if (j.t < j.w) tele({ sh: 3, x: j.x, z: j.z, dir: j.s > 0 ? Math.PI : 0, len: 21, hw: .95, p: clamp(j.t / j.w, 0, 1), a: .8 }); const y = .8 + Math.abs(Math.sin(j.r * 1.2)) * .16, q = U(y); sha(j.x, j.z, 2, .7); put('stand', j.art, j.x, q[0], j.z, 1.95, 1.95, { m: 2, rot: j.r * j.s * .9, lit: 1 }); }
      }
      if (TL.tie6) { const q = U(h.d.size * .42); put('top', 'v6rope', h.x, q[0], h.z + q[1] + .06, 1.5, 1.5, { m: 2 }); }
      if (TL.hb6) { const q = U(h.d.size * .52 + Math.sin(t * 2) * .06), s = h.d.size * 1.5; put('top', 'bubble', h.x, q[0], h.z + q[1] + .05, s * (1 + Math.sin(t * 3) * .02), s, { m: 2, a: .7, c: [.8, .97, 1] }); }
      if (TL.drawB6) TL.drawB6(t, { h, R, live, D, b, see, warm, glow, ring, chev, end, flat, dots, U, JD });
      for (const w of TL.wps) { const k = (W.t - w.t) / 1, q = U(w.y + k * 1.1), g = k < .16 ? .5 + k / .16 * .65 : k < .26 ? 1.15 - (k - .16) * 1.5 : 1; put('top', w.art, w.x, q[0], w.z + q[1], w.s * g, w.s * g, { m: 2, a: clamp((1 - k) * 3.4, 0, 1), rot: -.06 }); }
    },
  });
  const VIEW_C = () => 1;

  // ── 배경
  Object.assign(SCENES, {
    gae6: { hut: 0, L: [['v6beo', .09, 5, 3.6], ['v6ice', .15, 1.7, 1.4], ['reeds', .3, 2.2, 0]], g: [1.02, 1.1, 1.2] }, pog6: { hut: 0, L: [['v6mae', .1, 5, 3.6], ['v6ssub', .13, 2.6, 2.4], ['reeds', .25, 2.1, 0]], g: [1.14, 1.08, .84], dry: 1 }, gae6: { hut: 0, L: [['tree', .12, 4.6, 3.6], ['reeds', .32, 2, 0]], g: [1.06, 1, .86], dry: 1 }, hom6: { hut: 0, L: [['tree', .12, 4.6, 3.6], ['pine', .2, 5.4, 4], ['reeds', .28, 2, 0]], g: [1, .98, .9] }, mul6: { hut: 0, L: [], g: [1, 1, 1], gr0: 1 },
    bae6: { hut: 0, L: [], g: [.8, .9, 1.1], gr0: 1 }, yon6: { hut: 0, L: [['v6sanB', .09, 3.6, 2.6], ['v6san', .18, 2.6, 2], ['v6mi', .3, 3.4, 0], ['v6jog', .35, 1.4, 1.2]], g: [.7, 1, 1.05], gr0: 1 },
    gor6: { hut: 0, L: [['v6tdk', .1, 1.8, 1.5]], g: [.8, .95, 1.1], gr0: 1 }, hwa6: { hut: 0, L: [['danp', .16, 5, 3.6], ['pine', .23, 5.6, 4], ['rockp', .27, 1.8, 1.6], ['reeds', .37, 2, 0]], g: [1.2, 1, .7] },
    gung6: { hut: 0, L: [['v6dng', .07, 2.8, 1.2], ['v6sang', .11, 2.4, 2]], g: [.9, .9, 1.1], gr0: 1 },
  });

  // ── 4장부터 6장까지의 놀이
  Object.assign(TALEX.t6, {
    // 기둥 누비기: 졸졸 따라오는 것을 기둥에 감아 꼬아 버린다. 4장 연꽃 길의 문어 팔, 6장 연꽃 길의 물줄기
    gid6On(e, o) {
      const h = W.hero, A = W.arena, gap = 2.9, n = 4, b = TL.base, s = A ? h.x < A.x ? 1 : -1 : rr() < .5 ? -1 : 1, x0 = A ? A.x - s * gap * 2 : h.x + s * 1.6; let z0 = A ? A.z + 1.8 : h.z - 1.5; if (!A && b && !b.off) z0 = Math.max(z0, b.z + 4.4);
      TL.gid6 = Object.assign({ P: [], i: 0, n, s, x0, z0, gap, sd: null, t: 0, art: 'v6gidS' }, o); for (let i = 0; i <= n; i++) { const p = { x: x0 + s * gap * i, z: z0, up: W.t + i * .1 }; TL.gid6.P.push(p); W.clr.push({ x: p.x, z: p.z, r: 2.6 }); } sfx('heavy'); for (const e2 of W.en) if (!e2.big && !e2.dead && Math.abs(e2.z - z0) < 1 && Math.abs(e2.x - (x0 + s * gap * 2)) < gap * 2.4) e2.z = z0 + (e2.z > z0 ? 1.4 : -1.4);
      const L = [], d = hyp(h.x - e.x, h.z - e.z), m = Math.max(2, Math.ceil(d / .3)); for (let i = 0; i <= m; i++) L.push({ x: lerp(e.x, h.x, i / m), z: lerp(e.z, h.z, i / m) }); TL.arm6 = { e, L, u: Math.min(0, L.length - 20), w: 1.1, up: W.t };
    },
    gate6(G) { return { x: G.x0 + G.s * G.gap * (Math.min(G.i, G.n - 1) + .5), z: G.z0 }; },
    weave6(h, G) { const g = TL.gate6(G), sd = h.z > G.z0 ? 1 : -1; return Math.abs(h.x - g.x) > .75 ? { x: g.x, z: G.z0 + sd * 1.25, r: .15, w: 4 } : { x: g.x, z: G.z0 - sd * 1.6, r: .1, w: 4 }; },
    gidStep(dt, h, who, pat) {
      const G = TL.gid6, M = TL.arm6; if (!G) return 0; G.t += dt; for (const p of G.P) { const dx = h.x - p.x, dz = h.z - p.z, d = hyp(dx, dz) || 1; if (d < .82) { h.x = p.x + dx / d * .82; h.z = p.z + dz / d * .82; } }
      const sd = h.z > G.z0 ? 1 : -1; if (G.sd === null) G.sd = sd; if (sd !== G.sd) { G.sd = sd; const j = Math.floor((h.x - G.x0) * G.s / G.gap); if (j === G.i) { const g = TL.gate6(G); G.i++; sfx('plop'); sfx('ttuk'); fx('sparkup', g.x, 0, g.z, { s: .7 }); fxShake = Math.max(fxShake, .08); for (const k of [G.i - 1, G.i]) if (G.P[k]) G.P[k].sh = W.t + .4; } }
      // 팔은 소녀가 지나온 길을 그대로 따라온다. 잡히면 아야
      if (M && M.L) { const q = M.L[M.L.length - 1]; if (hyp(h.x - q.x, h.z - q.z) > .3) M.L.push({ x: h.x, z: h.z }); if ((M.w -= dt) <= 0) M.u = Math.min(M.L.length - 1, M.u + (3.15 + Math.min(1, G.t * .06)) / .3 * dt); const p = M.L[Math.floor(M.u)]; if (p && M.u > 4 && hyp(p.x - h.x, p.z - h.z) < .75 && !h.roll && h.down <= 0) { hurtHero(1, p.x, p.z, { who, pat }); M.u = Math.min(M.u - 11, M.L.length - 18); M.w = .9; } }
      return G.i >= G.n ? 1 : 0;
    },
    gidEnd() { const M = TL.arm6, G = TL.gid6; if (M) { M.tie = W.t; TL.after(1.4, () => { if (TL.arm6 === M) TL.arm6 = null; }); } if (G) { G.dn = W.t; TL.after(1.2, () => { if (TL.gid6 === G) TL.gid6 = null; }); } TL.wpop('w_꼬였다', W.hero.x, W.hero.z, 2.4, 3); sfx('ropein'); sfx('heavy'); fxShake = Math.max(fxShake, .35); GM.did.kko6 = (GM.did.kko6 || 0) + 1; },

    // ── 4장 연꽃 길. 정든 문어 할멈: 여덟 팔을 둘씩, 네 번 꼰다
    munOn(h, s) { TL.MSGT = '훌쩍, 할멈이 지쳤다. 지금이야!'; TL.foeOn('muno', 'mun4', 'mn', 'on', 'kko', 4, h, s, R => { R.gd = .8; R.back = () => { R.gd = 3; }; }); },
    mun4(dt, h, R) {
      const e = R.e; if (TL.foeStep(R, dt, h, 'byon', 'mn', 4.6, 1.8, 'more4r')) return; if (!R.on) return; let G = TL.gid6; if (G && G.dn) return; R.busy = G ? 1 : 0;
      if (!G) { if (e.st === 'move' && !e.run && !e.jump && !e.dash && !TL.st && (R.gd -= dt) <= 0) { cancel(e); TL.gid6On(e); play(e.an, 'hug', 1, .1, 1); return; } if (R.gd > 1.6 || TL.st) TL.stormy(e, dt, 'tear6'); return; }
      e.hold = .2; e.cool = Math.max(e.cool, .8); if (e.an.m !== 'hug' && e.an.m !== 'cry' && e.an.m !== 'atk') play(e.an, 'hug', 1, .15); if (!TL.st && (R.td = (R.td === undefined ? 2.6 : R.td) - dt) <= 0) { R.td = 3.6; const q = TL.zone(e, '떨어지는 눈물', { sh: 'circle', r: 1.35, warn: 1.25, fx: 'splash6', fs: 1 }, h.x + h.vx * .5, h.z + h.vz * .5); q.lob = { x: e.x, z: e.z, y: e.s * .7, art: 'v6tear', size: 1.3, rot: 0, high: 5 }; play(e.an, 'cry', 1, .1, 1); }
      if (TL.gidStep(dt, h, '문어 할멈', '졸졸 따라오는 팔')) { TL.gidEnd(); R.busy = 0; vo('muno', 'onx', 2, e); cancel(e); won(R, e, 0, ['두 팔이 꼬였다! 세 번 더!', '네 팔이 꼬였다! 두 번 더!', '여섯 팔이 꼬였다! 한 번 더!', '여덟 팔이 다 꼬였다!'][Math.min(3, R.got)]); return; }
      if (G.t > 24) { TL.gid6 = TL.arm6 = null; R.gd = 2; R.busy = 0; }
    },

    // ── 4장 고래 길. 물기둥 타기: 고래가 딸꾹하면 부글거리던 자리에서 붕 떠오른다. 내려오며 쿵 밟는다
    ttaOn(h, s) { TL.MSGT = '헉헉, 따개비가 지쳤다!'; TL.foeOn('ttag', 'tta4', 'tk', 'tk', 'mgd', 3, h, s, R => { R.bd = .8; R.back = () => { R.e.an.skin = ''; R.bd = 2.4; }; R.pre = c => { c.an.skin = 'open'; }; }); },
    bubOn(o) { const A = W.arena, L = []; for (let i = 0; i < 2; i++) { let [x, z] = TL.spot(4.4 + i * 1.8, L[0]); if (A) { const dx = x - A.x, dz = z - A.z, d = hyp(dx, dz) || 1, r = Math.min(d, A.r - 2.6); x = A.x + dx / d * r; z = A.z + dz / d * r; } L.push({ x, z, up: W.t + i * .15 }); W.clr.push({ x, z, r: 2.4 }); } TL.bub6 = Object.assign({ L, hc: 4.2, n: 0, x: L[0].x, z: L[0].z }, o); sfx('gulp'); },
    // 부글거리는 자리의 매 순간. 떠올라 있으면 1, 적을 밟았으면 2, 빗나갔으면 3
    bubStep(dt, h, e) {
      const B = TL.bub6, F = TL.dro6; if (F) {
        F.t += dt; const u = F.t / F.T, I = W.inp || {}; h.inv = Math.max(h.inv, .4); h.y = 3.5 * Math.pow(Math.sin(Math.PI * clamp(u, 0, 1)), .6); if (h.down <= 0 && u < 1) { const ix = I.x || 0, iz = I.z || 0, q = Math.max(1, hyp(ix, iz)); h.x += ix / q * 3.6 * dt; h.z += iz / q * 3.6 * dt; } if (u < 1) return 1;
        h.y = 0; TL.dro6 = null; fx('slam', h.x, 0, h.z, { s: 1.4 }); fx('splash6', h.x, 0, h.z, { s: 1.4 }); sfx('stamp'); fxShake = Math.max(fxShake, .4); for (const q of [...W.en]) if (!q.big && !q.dead && !q.gone && hyp(q.x - h.x, q.z - h.z) < 2.6) hitEn(q, 9999, q.x - h.x, q.z - h.z, 12, 'hit_s', 'item'); h.inv = Math.max(h.inv, 1.2); return hyp(e.x - h.x, e.z - h.z) < e.d.r + 2.2 ? 2 : 3;
      }
      if (!B) return 0; B.hc -= dt; if (B.hc < 1.1 && !B.cy) { B.cy = 1; vo('gor', 'hic', 1.4, TL.roleAt('gor')); TL.hc6 = W.t + 1; sfx('gulp'); } if (B.hc > 0) return 0;
      // 딸꾹!
      TL.wpop('w_딸꾹', h.x + 1, h.z - 1, 2.6, 3.4); sfx('splash'); fxShake = Math.max(fxShake, .35); let up = null; for (const o of B.L) { fx('spout6', o.x, 0, o.z, { s: 1.5 }); fx('splash6', o.x, 0, o.z, { s: 1.4 }); if (h.down <= 0 && hyp(o.x - h.x, o.z - h.z) < 1.5) up = o; for (const q of [...W.en]) if (!q.big && !q.dead && !q.gone && hyp(q.x - o.x, q.z - o.z) < 1.7) hitEn(q, 9999, q.x - o.x, q.z - o.z, 12, 'hit_s', 'item'); }
      if (up) { for (const o of B.L) o.dn = W.t; TL.bub6 = null; TL.dro6 = { t: 0, T: 2.7, x: up.x, z: up.z }; h.roll = null; TL.wpop('w_붕', h.x, h.z, 2.2, 4); sfx('jump'); happy(h, 'o', 2); GM.did.up6 = (GM.did.up6 || 0) + 1; return 1; }
      B.cy = 0; B.hc = 3.6; if (++B.n > 2) { TL.bub6 = null; return 3; } return 0;
    },
    tta4(dt, h, R) {
      const e = R.e; if (TL.dro6 && (R.hit || R.bye !== undefined)) { TL.dro6 = null; h.y = 0; } if (TL.foeStep(R, dt, h, 'bytk', 'tk', 5, 2, 'more4m')) return; if (!R.on) return; R.busy = TL.bub6 || TL.dro6 ? 1 : 0; if (!TL.dro6) TL.stormy(e, dt, 'shell6'); else { e.hold = .2; e.cool = Math.max(e.cool, 1); }
      if (!TL.bub6 && !TL.dro6) { if ((R.bd -= dt) <= 0) TL.bubOn(); return; } const q = TL.bubStep(dt, h, e); if (q === 1 && !R.up1) { R.up1 = 1; if (TL.st) TL.stormEnd(1); cancel(e); e.dash = e.jump = null; e.y = 0; for (const z of W.zones) if (z.own === e) z.dead = 1; } if (q > 1) { R.up1 = 0; R.busy = 0; }
      if (q === 2) { e.an.skin = 'open'; vo('ttag', 'tkx', 2, e); TL.wpop('w_쩍', e.x, e.z, 2.6, 3); GM.did.mgd6 = (GM.did.mgd6 || 0) + 1; return won(R, e, 0, '쿵! 뚜껑이 쩍 벌어졌다'); } if (q === 3) { R.bd = 1; W.msg = { text: '빗나갔다! 떠오르면 따개비 위로 가서 쿵!', t: 2.4 }; }
    },

    // ── 5장. 손님 넷이 뒤따라 걷는다. 적이 오는 쪽을 나보다 먼저 듣는다
    set6() { const L = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]; for (let i = 9; i > 0; i--) { const j = Math.floor(rr() * (i + 1)); [L[i], L[j]] = [L[j], L[i]]; } TL.sgn6 = { w: L.slice(0, 4), n: 0, H: [], cry: 9, at: [.1, .28, .44, .66] }; },
    seat6(i) { const G = TL.sgn6, m = TL.mom, H = G.H, k = Math.max(0, H.length - 1 - Math.round((i + 1) * 4.6)); return H.length > 6 ? H[k] : { x: m.x - (i + 1) * 1.4, z: m.z + .1 }; },
    joinG(i, now) { const G = TL.sgn6, m = TL.mom; if (!G || !m || TL.dl['sg' + i]) return; const p = TL.seat6(i), id = G.w[i]; put6('sg' + i, 'sgn' + id, now ? p.x : TL.inX ? m.x - 14 : p.x, now ? p.z : p.z, 2.7, { h: 2.6, g6: i }); G.n = Math.max(G.n, i + 1); G.jo = W.t; if (now) return; sfx('chime'); TL.after(1.5, () => { const g = TL.dl['sg' + i]; if (!g || TL.mv && !/6$/.test(TL.mv.k)) return; g.ht = W.t + .6; vo('sgn', 'sg' + id, 2.6, g); if (i === 0) TL.meet('sgn', g); TL.after(2.9, () => { if (i === 0) TL.voice('kid', 'jo5', 2.2, W.hero); else if (i === 1 && TL.mom) vo('sim', 'jo5s', 2.6, TL.mom); }); }); },
    guestStep(dt, h) {
      const G = TL.sgn6, m = TL.mom; if (!G || !m || TL.mv || TL.turn || TL.seal) return; const q = G.H[G.H.length - 1]; if (!q || hyp(q.x - m.x, q.z - m.z) > .3) { G.H.push({ x: m.x, z: m.z }); if (G.H.length > 40) G.H.shift(); }
      for (let i = 0; i < G.n; i++) { const g = TL.dl['sg' + i]; if (!g) continue; const p = TL.seat6(i), dx = p.x - g.x, dz = p.z - g.z, d = hyp(dx, dz), v = Math.min(d, (d > 6 ? 11 : 5.4) * dt); if (d > .1) { g.x += dx / d * v; g.z += dz / d * v; g.walk = 1; if (Math.abs(dx) > .15) g.f = dx > 0 ? 1 : -1; } else g.walk = 0; }
      if (G.n < 4 && !TL.rest && !TL.lull && TL.k > G.at[G.n]) TL.joinG(G.n); if (!G.n || TL.lull || TL.rest) return;
      // 귀 빌리기: 몰려오는 쪽을 먼저 외친다
      if ((G.cry -= dt * (TL.tg ? .6 : 1)) > 0) { const C = G.C; if (C && !C.go && W.t > C.t + 1.9) { C.go = 1; const E = GM.ext || { xt: 12, t: 9, b: 6 }; for (let i = 0; i < 7; i++) { const x = h.x + (C.k === 'l' ? -E.xt - .6 : C.k === 'r' ? E.xt + .6 : (i - 3) * 2), z = h.z + (C.k === 'u' ? -E.t - .4 : C.k === 'd' ? E.b + .6 : (i - 3) * 1.4); GM.mob(i % 3 ? 'botk' : 'doeb', x, z); } } return; }
      G.cry = 11 + rr() * 4; const k = 'lrud'[Math.floor(rr() * 4)], i = Math.floor(rr() * G.n), g = TL.dl['sg' + i]; if (!g || W.t < (TL.sayT || 0) - .4) { G.cry = 1.2; return; } G.C = { k, t: W.t }; g.ht = W.t + .7; vo('sgn', 'sh' + G.w[i] + k, 2, g); sfx('warn'); GM.did.ear6 = (GM.did.ear6 || 0) + 1;
    },
    // 욕심 보따리: 질질 끌리는 매듭 끝을 밟고, 반대쪽으로 달리면 한 겹씩 풀린다
    botOn(h, s) { TL.MSGT = '헉헉, 보따리가 지쳤다!'; TL.foeOn('boty', 'bot5', 'bt', 'bo', 'mae', 3, h, s, R => { R.e.an.skin = 'l3'; R.md = 1; R.back = () => { R.md = 2.2; }; }); },
    bot5(dt, h, R) {
      const e = R.e; if (TL.foeStep(R, dt, h, 'bybo', 'bt', 5.6, 1.6, 'more5')) { TL.mae6 = null; return; } if (!R.on) return; let M = TL.mae6; if (!M || M.st !== 'pull') TL.stormy(e, dt, 'junk6');
      if (!M) { if ((R.md -= dt) > 0 || e.jump || e.dash) return; M = TL.mae6 = { st: 'lie', x: e.x + 2.4, z: e.z + .8, a: .4, up: W.t, k: 0 }; sfx('ttuk'); return; }
      if (M.st === 'lie') {
        // 매듭 끝은 보따리가 가는 반대쪽으로 끌린다
        const d0 = hyp(M.x - e.x, M.z - e.z) || 1, L = e.d.r + 2.1; if (d0 > L) { M.x = e.x + (M.x - e.x) / d0 * L; M.z = e.z + (M.z - e.z) / d0 * L; } else if (d0 < L - .5) { M.x += (M.x - e.x) / d0 * 2 * dt; M.z += (M.z - e.z) / d0 * 2 * dt; } if (e.jump || e.dash || h.down > 0) return; if (hyp(M.x - h.x, M.z - h.z) < 1.05) { M.st = 'pull'; M.t = 0; M.k = 0; if (TL.st) TL.stormEnd(1); cancel(e); for (const z of W.zones) if (z.own === e) z.dead = 1; play(e.an, 'pull', 1, .08, 1); sfx('stamp'); TL.wpop('w_꾸욱', h.x, h.z, 1.8, 2.4); R.busy = 1; } return;
      }
      M.t += dt; M.x = h.x; M.z = h.z; const dx = e.x - h.x, dz = e.z - h.z, d = hyp(dx, dz) || 1, need = e.d.r + 6.4; e.hold = .2; e.cool = Math.max(e.cool, 1); if (e.an.m !== 'pull') play(e.an, 'pull', 1, .08); e.x -= dx / d * 1.5 * dt; e.z -= dz / d * 1.5 * dt; if (!h.roll) { h.x += dx / d * 1.1 * dt; h.z += dz / d * 1.1 * dt; } M.k = clamp((d - e.d.r - 1.4) / (need - e.d.r - 1.4), 0, 1);
      if ((M.s = (M.s || 0) - dt) <= 0) { M.s = .24; sfx('ttuk'); fx('dust', h.x, 0, h.z, { s: .6 }); }
      if (d >= need) { TL.mae6 = null; R.busy = 0; e.an.skin = R.got === 0 ? 'l2' : 'l1'; TL.wpop('w_스르륵', e.x, e.z, 2.6, 3); fx('k6pop', e.x, 1, e.z, { s: 2.4 }); fx('junkhit', e.x, .4, e.z, { s: 1.4 }); sfx('whip'); sfx('crush'); fxShake = Math.max(fxShake, .4); vo('boty', 'box', 2, e); GM.did.mae6 = (GM.did.mae6 || 0) + 1; return won(R, e, 0, ['스르륵! 한 겹이 풀렸다. 두 겹 더!', '스르륵! 두 겹이 풀렸다. 한 겹 더!', '와르르! 다 풀렸다!'][Math.min(2, R.got)]); }
      if (M.t > 6.5) { TL.mae6 = null; R.md = 1.2; R.busy = 0; TL.wpop('w_붕', e.x, e.z, 2, 3); W.msg = { text: '놓쳤다! 밟았으면 반대쪽으로 끝까지 달리자', t: 2.4 }; }
    },
    // 장마다 늘 돌아가는 것
    play6(dt, h) { if (TL.P.id === 'v5') TL.guestStep(dt, h); },

    drawB6(t, g) {
      const { h, R, live, D, see, warm, glow, ring, chev, end, flat, dots, JD } = g, G = TL.gid6;
      // 기둥과 문: 다음에 지날 문만 밝다
      if (G) { const u = G.dn ? clamp(1 - (W.t - G.dn), 0, 1) : 1; G.P.forEach((p, i) => { const s = TL.up(p, 4.2) * u; if (!s) return; sha(p.x, p.z, 1.8, .7); put('stand', G.art, p.x + (p.sh > t ? Math.sin(t * 46) * .08 : 0), 0, p.z, 4.2, s, { lit: 1, a: see(p, 1.2, 3.6) }); }); if (!G.dn) { const q = TL.gate6(G), sd = h.z > G.z0 ? 1 : -1; for (let i = G.i; i < G.n; i++) { const x = G.x0 + G.s * G.gap * (i + .5), on = i === G.i, v = (i - G.i) % 2 ? -sd : sd; if (on) { glow(x, G.z0, 4.4, JD, .7 + .2 * Math.sin(t * 7)); ring(x, G.z0, 2.6, .8 + .2 * Math.sin(t * 7)); } for (let k = -1; k < 2; k++) flat('v6hwa', x, G.z0 - v * k * .95, 1, 1, { rot: v > 0 ? Math.PI / 2 : -Math.PI / 2, a: on ? .95 : .35, kp: 1 }); } chev(q.x, q.z, 1.5); } }
      // 지나온 길을 따라오는 팔(물줄기)
      if (TL.arm6 && TL.arm6.L) { const M = TL.arm6, tie = M.tie ? W.t - M.tie : 0, a = M.tie ? clamp(1.4 - tie, 0, 1) : 1, w = G && G.art !== 'v6gidS', n = Math.floor(M.u), c0 = w ? [.16, .3, .62] : [.45, .16, .34], c1 = w ? [.55, .82, 1] : [.93, .52, .62]; for (const ps of [0, 1]) for (let i = 0; i <= n; i += 1) { const p = M.L[i], r = lerp(1.15, .62, i / Math.max(1, n)) * (ps ? .74 : 1), wg = Math.sin(t * 5 - i * .5) * .1; if (p) put('under', 'disc', p.x + wg, .05 + ps * .004, p.z + wg * .6, r, r * .8, { m: 1, c: ps ? c1 : c0, a, kp: 1 }); } const q = M.L[n]; if (q && !M.tie) { const y = U(.5), v = .9 + .1 * Math.sin(t * 9); put('top', 'disc', q.x, y[0], q.z + y[1], .95 * v, .95 * v, { m: 2, c: c0 }); put('top', 'disc', q.x, y[0], q.z + y[1], .7 * v, .7 * v, { m: 2, c: c1 }); tele({ sh: 0, x: q.x, z: q.z, r: .75, p: 1, a: .7 }); } }
      // 부글거리는 자리, 솟는 물기둥, 떠오른 소녀의 그림자
      if (TL.bub6) for (const o of TL.bub6.L) { const s = TL.up(o, 1) * end(o), hc = TL.bub6.hc, k = clamp(1 - hc / 3.6, 0, 1); if (!s) continue; flat('v6bub', o.x, o.z, 3 * s, 2.1 * s, { a: 1 }); ring(o.x, o.z, 3 * s, .55 + .35 * Math.sin(t * (4 + k * 8))); for (let i = 0; i < 5; i++) { const u = (t * (1 + k) + i * .3) % 1, y = U(u * 1.2); put('top', 'orb', o.x + Math.sin(i * 2.4) * .8, y[0], o.z + Math.cos(i * 2.4) * .5 + y[1], .3, .3, { m: 2, a: 1 - u, c: [.85, .97, 1] }); } if (hyp(o.x - h.x, o.z - h.z) < 1.5) dots(o.x, o.z, 1.7, k, [.62, .95, 1]); else chev(o.x, o.z, 1.7); }
      if (TL.dro6) { const F = TL.dro6, u = F.t / F.T; if (u < .42) { const s = h.y * 1.15 + .4; put('stand', 'v6gdg', h.x, 0, h.z + .1, 2.4, Math.max(.4, s), { a: .92 }); } tele({ sh: 0, x: h.x, z: h.z, r: 1.5, p: u, a: .8, c: JD }); const e = R && R.e || GM.bosses && GM.bosses[0]; if (e) { ring(e.x, e.z, (e.d.r + 2.2) * 2, .75 + .25 * Math.sin(t * 8), [1, .85, .4]); chev(e.x, e.z, e.s * .9); } }
      // 매듭 끝과 팽팽한 끈
      if (TL.mae6 && R && R.e) { const M = TL.mae6, e = R.e, dx = M.x - e.x, dz = M.z - e.z, d = hyp(dx, dz) || 1, pl = M.st === 'pull', n = Math.max(3, Math.round(d / .42)); for (const ps of [0, 1]) for (let i = 1; i <= n; i++) { const u = i / n, w = pl ? Math.sin(t * 40 + i) * .04 * M.k : Math.sin(u * 7 + t * 2) * .22 * (1 - u * .5), x = e.x + dx * u - dz / d * w, z = e.z + dz * u + dx / d * w, r = ps ? .34 : .5; put('under', 'disc', x, .06 + ps * .004, z, r, r * .8, { m: 1, c: ps ? i % 2 ? [.95, .72, .3] : [.86, .36, .32] : [.2, .12, .2] }); } flat('bokn', M.x + dx / d * .3, M.z + dz / d * .3, 1.9, 1.9, { rot: -Math.atan2(dz, dx), lit: 1 }); if (!pl) { ring(M.x, M.z, 2.4, .7 + .3 * Math.sin(t * 7)); chev(M.x, M.z, 1.1); } else { const ux = dx / d, uz = dz / d, q = U(h.d.size * .6); for (let i = 0; i < 3; i++) flat('v6hwa', h.x + ux * (1.2 + i * .95 + (t * 2 % 1) * .3), h.z + uz * (1.2 + i * .95 + (t * 2 % 1) * .3), 1.1, 1.1, { rot: -Math.atan2(uz, ux), a: 1 - i * .25 }); dots(h.x, h.z, 1.4, M.k); } }
      // 외친 쪽을 알려 주는 화살표
      if (TL.sgn6 && TL.sgn6.C && !TL.mv) { const C = TL.sgn6.C, a = W.t - C.t; if (a < 3) { const k = clamp(a * 5, 0, 1) * clamp((3 - a) * 2, 0, 1), v = { l: [-1, 0], r: [1, 0], u: [0, -1], d: [0, 1] }[C.k], E = GM.ext || { xt: 12, t: 9, b: 6 }, r = v[0] ? E.xt * .72 : v[1] < 0 ? E.t * .62 : E.b * .6, y = U(.8), p = Math.sin(t * 8) * .25; for (let i = 0; i < 2; i++) put('top', 'chev', h.x + v[0] * (r + p - i * .9), y[0], h.z + v[1] * (r + p - i * .9) + y[1], 1.7, 1.7, { m: 2, rot: v[0] < 0 ? Math.PI : v[0] > 0 ? 0 : v[1] < 0 ? -Math.PI / 2 : Math.PI / 2, c: [1, .72, .3], a: k * (1 - i * .4) }); } }
      if (TL.raf6) flat('v6top', h.x, h.z + .1, 4 * TL.raf6, 2.8 * TL.raf6, { rot: Math.sin(t * .7) * .1 });
      if (W.land === 10) for (const k in TL.dl) { if (k[0] !== 'l' || k[1] !== 'p' && k[1] !== 'q') continue; const o = TL.dl[k], f = 1 + .06 * Math.sin(t * 5 + o.x); glow(o.x, o.z + .3, 4.6 * f, [1, .66, .3], .42); warm(o.x, o.z + .4, 4.2, .5 * f, [1, .76, .4]); }
      if (TL.drawC6) TL.drawC6(t, g);
    },
  });
  cell('v6so', g => { const c = '#c88a4a', d = '#8f5a2c'; for (const x of [150, 216, 330, 392]) { P(g, `M${x - 20} 330 L${x + 20} 330 L${x + 16} 486 L${x - 16} 486Z`, c, 13); P(g, `M${x - 17} 456 L${x + 17} 456 L${x + 16} 486 L${x - 16} 486Z`, INK, 0); } P(g, 'M120 230 C130 160 200 146 290 150 C380 152 430 180 428 270 C426 350 380 372 270 372 C160 372 112 330 120 230Z', c, 15); P(g, 'M424 212 C470 220 474 300 460 346', null, 24); P(g, 'M424 212 C470 220 474 300 460 346', null, 11, d); E(g, 458, 354, 14, 24, d, 9); P(g, 'M56 176 C70 120 170 116 190 170 C204 216 186 292 126 300 C64 300 44 236 56 176Z', c, 15); P(g, 'M66 252 C80 222 164 222 180 252 C180 292 158 306 124 306 C88 306 66 290 66 252Z', '#f0d8b4', 11); E(g, 104, 262, 7, 9, INK); E(g, 144, 262, 7, 9, INK); E(g, 96, 200, 9, 12, INK); E(g, 154, 200, 9, 12, INK); for (const s of [-1, 1]) { P(g, `M${124 + s * 40} 132 C${124 + s * 74} 118 ${124 + s * 84} 84 ${124 + s * 66} 62 C${124 + s * 62} 92 ${124 + s * 46} 108 ${124 + s * 26} 116Z`, '#efe6d2', 10); P(g, `M${124 + s * 58} 150 C${124 + s * 96} 146 ${124 + s * 104} 176 ${124 + s * 84} 188 C${124 + s * 70} 184 ${124 + s * 60} 172 ${124 + s * 58} 150Z`, c, 10); } P(g, 'M104 292 Q124 304 144 292', null, 6); });

  // ── 장과 장을 잇는 장면
  const jog = (M, h) => { const m = TL.mom, X = h.x, Z = h.z; m.x = X - 12.5; m.z = Z - .5; M.v = { x: X - .5, z: Z - .8, y: 2 }; return () => { m.go = null; m.stay = 0; if (hyp(m.x - h.x, m.z - h.z) > 5) { m.x = X - 1.9; m.z = Z - .4; } }; };
  const hide = (k, on) => { if (TL.kids && TL.kids.at !== 'free') TL.kidFree(); const q = TL.kids && TL.kids[k]; if (q) { q.by = q.gy = on ? 60 : 0; if (on) q.y = 60; else if (q.y > 20) q.y = 0; } };
  const night6 = (c, k) => { TL.sky3 = c ? hex(c) : null; W.nrT = k || 0; }, foe6 = (k, id, skin, x, z, o) => cst(k, id === 'mulg' || id === 'indang' ? 'indg' : id, skin, x, z, size6(id), o);
  // 물속에서 올라오는 물방울
  const bubs = (M, x, z, n) => { for (let i = 0; i < n; i++) M.after(i * .16, () => fx('ripple', x + (rr() - .5) * 5, 0, z + (rr() - .5) * 3, { s: .8 + rr() * .6 })); };

  // 1장: 톡, 톡. 앞을 못 보는 아저씨가 딸을 마중 나왔다가 언 개천에 빠진다
  SCN.o_v1 = (M, h) => {
    const b = TL.base, D = TL.dl, old = TL.told('op1'); M.talk = old ? 0 : 1; M.v = { x: b.x - 1.6, z: b.z + 2.6, y: 2 }; b.off = 1; delete D.mnk; put6('sim', 'sim', b.x - 13, b.z + 2, 2.9, { tx: b.x - 5.4, sp: 3.2, walk: 1 }); let tk = 0, st = 1;
    M.f = dt => { const d = D.sim; if (st && d && d.art[3] !== 'D' && Math.abs((d.tx === undefined ? d.x : d.tx) - d.x) > .2 && (tk -= dt) <= 0) { tk = .62; sfx('ttuk'); fx('dust', d.x + .7, 0, d.z + .2, { s: .45 }); if (rr() < .5) TL.wpop('w_톡톡', d.x + .9, d.z, .9, 1.3); } };
    const go = () => { walk(D.sim, b.x - .4, 2.6, b.z + .9); }, crack = () => { st = 0; for (let i = 0; i < 3; i++) M.after(i * .22, () => { fx('icehit', b.x + (rr() - .5) * 2, 0, b.z + .6, { s: .9 + i * .3 }); sfx('ttuk'); }); TL.wpop('w_쩍', b.x, b.z, 2.2, 3); if (D.sim) D.sim.sh = W.t + .7; happy(h, 'o', 2); M.after(.75, fall); }, fall = () => { if (!b.off) return; TL.set1(); delete D.mnk; b.up = W.t; TL.wpop('w_풍덩', b.x + .4, b.z, 3, 3.2); fx('splash6', b.x, 0, b.z + .5, { s: 2.2 }); sfx('splash'); fxShake = Math.max(fxShake, .35); TL.snd6 = []; };
    const megi = () => { if (TL.cast.mg) return; const c = foe6('mg', 'megi', '', b.x + 5.4, b.z + 1.9, { fix: 1 }); c.an.ft = -1; act(c, 'pop', 1, 1); fx('splash6', c.x, 0, c.z, { s: 2 }); fx('icehit', c.x, 0, c.z, { s: 1.4 }); sfx('splash'); sfx('growl_s'); M.after(.7, () => TL.meet('megi', c)); }, monk = () => { if (D.mnk) return; put6('mnk', 'mnk', b.x - 13, b.z + 1.2, 2.8, { tx: b.x - 2.5, sp: 11, walk: 1 }); sfx('dash'); M.after(1.05, () => { TL.meet('mnk', D.mnk); fx('splash6', b.x - 1.8, 0, b.z + .9, { s: 1 }); sfx('splash'); }); };
    M.B = [[old ? .8 : 1.4, () => { }], ...(old ? [] : read3('tl1')), ...(old ? TL.lines('op1_s', h, null, { 0: () => TL.meet('sim', D.sim), 1: () => { go(); M.after(1.3, crack); }, 2: megi, 3: monk }) : [...TL.lines('op1', h, null, { 0: () => { D.sim.ht = W.t + .4; TL.meet('sim', D.sim); }, 1: () => { D.sim.f = h.x < D.sim.x ? -1 : 1; }, 4: go, 5: () => { punch(h.an, 10, 0); happy(h, 'o'); } }), [1.5, crack], ...TL.lines('op1b', h, null, { 1: megi, 2: monk, 4: () => { const c = TL.cast.mg; if (c) { act(c, 'roar', 1, 1.4); c.face = 's'; } }, 5: () => { happy(h); } })]), [.9, () => TL.burst(9, h, 'salo')]];
    M.fin = () => { TL.ear().op1 = 1; st = 0; b.off = 0; if (!D.mnk || D.sim.art !== 'simD') TL.set1(); D.mnk.x = b.x - 2.5; D.mnk.tx = undefined; D.mnk.walk = 0; const c = TL.cast.mg; if (c) { act(c, 'dive', 1); TL.after(.6, () => { if (TL.cast.mg === c) { fx('splash6', c.x, 0, c.z, { s: 1.4 }); delete TL.cast.mg; } }); } };
  };
  // 1장 끝: 젖은 옷, 삼백 석 약속, 달려온 청이
  const out1 = () => { const b = TL.base, D = TL.dl; if (D.sim.art === 'simW') return; put6('sim', 'simW', b.x + 4.1, b.z + 2.6, 2.9, { f: -1 }); if (D.mnk) { D.mnk.x = b.x - 3.6; D.mnk.z = b.z + 2.7; D.mnk.tx = b.x + 1.6; D.mnk.gz = b.z + 3.1; D.mnk.sp = 6; D.mnk.walk = 1; D.mnk.f = 1; } fx('splash6', b.x + 1.4, 0, b.z + 1.6, { s: 1.4 }); sfx('splash'); };
  SCN.f_ay6 = (M, h) => {
    const b = TL.near(h), D = TL.dl, old = TL.told('ay1'); M.talk = 1; M.v = { x: b.x + 2.2, z: b.z + 3, y: 2 }; night6('#a4aed4', .3);
    const chg = () => { if (D.chg) return; put6('chg', 'chg', b.x + 17, b.z + 3, 2.6, { tx: b.x + 6.4, sp: 8.5, walk: 1, f: -1 }); sfx('dash'); M.after(1.3, () => TL.meet('chg', D.chg)); };
    M.B = [[1, out1], ...(old ? TL.lines('ay1_s', h, null, { 1: () => { D.sim.ht = W.t + .8; }, 3: chg }) : [...TL.lines('ay1', h, null, { 1: () => { D.sim.ht = W.t + .8; punch(h.an, 6, 0); }, 3: () => { D.sim.ht = W.t + .6; } }), ...TL.lines('ay1b', h, null, { 2: () => { happy(h, 'o'); punch(h.an, 8, 0); } }), ...TL.lines('ay1c', h, null, { 0: chg, 1: () => { D.sim.f = 1; }, 4: () => { if (D.mnk) walk(D.mnk, b.x - 16, 4); } })]), [.4, () => { }]];
    M.fin = () => { TL.ear().ay1 = 1; out1(); delete D.mnk; if (!D.chg) put6('chg', 'chg', b.x + 6.4, b.z + 3, 2.6, { f: -1 }); };
  };
  // 1장 밤: 잠 못 드는 한숨. 청이가 문밖에서 다 듣는다
  const home6 = (skyc, k) => { const b = TL.base, D = TL.dl; W.land = TL.P.no === 1 ? 5 : 2; TL.shy = -9999; TL.sc4 = 'hom6'; TL.scatter(); b.im = 'hut'; b.sz = 6.4; b.off = 0; b.up = W.t - 9; for (const q in D) delete D[q]; if (TL.mom) TL.mom.hid = 0; night6(skyc, k); };
  SCN.f_nt6 = (M, h) => {
    const b = TL.near(h), D = TL.dl, old = TL.told('nt1'); M.talk = 1; M.v = { x: b.x + 1, z: b.z + 2.4, y: 2.4 };
    const set = () => { if (b.im === 'hut') return; home6('#5f6cb0', .75); put6('sim', 'sim', b.x - 2.6, b.z + 1.7, 2.8, { f: 1 }); put6('chg', 'chg', b.x + 3.5, b.z + 1.5, 2.6, { f: -1 }); D.dng = { art: 'v6dng', x: b.x - 4.4, z: b.z + 1, s: 1.8, h: 0, up: W.t - 9 }; };
    M.f = () => { if (b.im === 'hut') lights.push({ x: b.x - 4.2, z: b.z + 1.6, r: 5, p: .7, c: [1, .8, .45] }); };
    M.B = [[.1, () => leaf6(set)], [1.1, () => { }], ...(old ? [] : read3('tl1n')), ...TL.lines(old ? 'nt1_s' : 'nt1', h, null, { 0: () => { D.sim.lean = .1; TL.wpop('w_사각', D.sim.x, D.sim.z, .01, 9); }, 1: () => { if (D.chg) D.chg.z = b.z + 1.9; happy(h, 'h', 2.4); } }), [.9, () => { }]];
    M.fin = () => { TL.ear().nt1 = 1; set(); };
  };
  SCN.e_v1 = (M, h) => { const b = TL.near(h), D = TL.dl; M.v = { x: b.x + 1.4, z: b.z + 2.4, y: 2 }; M.B = [[.6, () => { }], [2.6, () => { face(D.chg, '시무룩'); if (D.chg) walk(D.chg, b.x + 6.4, 1.6); }]]; };

  // 2장: 봄 포구의 큰 배. 청이가 나선다
  SCN.o_v2 = (M, h) => {
    const m = TL.mom, at = jog(M, h), b = TL.base, D = TL.dl, old = TL.told('op2'), X = b.x; M.talk = old ? 0 : 1; M.v = { x: X - 1.6, z: b.z + 2.6, y: 2 }; m.stay = 1;
    D.bae.x = X - 21; D.bae.tx = X - 7.6; D.bae.sp = 4.6; const lady = () => { put6('jsb', 'jsb', X + 14, b.z + 2.4, 2.9, { tx: X + 3.4, sp: 5.4, walk: 1, f: -1 }); M.after(1.6, () => TL.meet('jsb', D.jsb)); }, jwi = () => { if (TL.cast.jd) return; const c = foe6('jd', 'jwid', '', X + 16, b.z + 2.6, { tx: X + 5.6, sp: 9, fix: 1 }); quake(3, .28); M.after(1.2, () => { TL.meet('jwid', c); act(c, 'call', 1, 1.6); }); if (D.jsb) walk(D.jsb, X + 18, 9); };
    M.B = [[1.6, () => { m.go = { x: X - 1.5, z: b.z + 2.7, sp: 7 }; D.bsr.ht = W.t + .6; }], ...(old ? [] : read3('tl2')), ...(old ? TL.lines('op2_s', h, null, { 0: () => TL.meet('bsr', D.bsr), 1: () => { m.f = -1; m.jump = .4; TL.meet('chg', m); }, 4: jwi }) : [...TL.lines('op2', h, null, { 0: () => { D.bsr.ht = W.t + .7; TL.meet('bsr', D.bsr); }, 1: () => { punch(h.an, 6, 0); }, 2: () => { TL.shd6 = 1; }, 3: () => { m.f = -1; m.go = { x: X - 2.6, z: b.z + 2.7, sp: 5 }; m.jump = .4; TL.meet('chg', m); }, 4: () => { happy(h, 'o', 2); punch(h.an, 10, 0); } }), [.3, lady], ...TL.lines('op2b', h, null, { 0: () => { m.f = 1; }, 1: () => { m.f = 1; }, 2: () => { if (D.jsb) walk(D.jsb, X + 18, 4); } }), ...TL.lines('op2c', h, null, { 1: jwi, 3: () => { happy(h); } })]), [.9, () => { const c = TL.cast.jd; if (c) { free(c); c.tx = X + 22; c.sp = 9; } TL.burst(10, h, 'deuj'); }]];
    M.fin = () => { at(); TL.ear().op2 = 1; delete D.jsb; D.bae.x = X - 7.6; D.bae.tx = undefined; const c = TL.cast.jd; if (c) { c.fix = 1; c.tx = X + 24; c.sp = 9; c.out = 1.6; } };
  };
  // 2장 끝: 쥐들이 쌀섬을 굴려 가고, 청이가 쌀 한 줌을 쥐여 준다
  SCN.f_ss6 = (M, h) => {
    const m = TL.mom, b = TL.near(h), D = TL.dl, c = TL.cast.jd; M.talk = 1; M.v = { x: b.x + 1.4, z: b.z + 2.8, y: 2 }; m.stay = 1; m.go = { x: b.x - 1.4, z: b.z + 2.8, sp: 7 };
    const roll = i => { const k = 'sm' + i; put6(k, 'v6ssum', b.x - 6 - i * 2.4, b.z + 1.2 + i % 2 * 1.4, 2.1, { h: 0, tx: b.x + 22, sp: 6 - i * .3, roll: 1, out: W.t + 6 }); sfx('heavy'); };
    M.B = [[.7, () => { if (c) { c.fix = 1; c.tx = b.x + 20; c.sp = 5; c.out = 5; act(c, 'dash', 1.1); } }], [.4, () => { for (let i = 0; i < 5; i++) M.after(i * .45, () => roll(i)); }], [2.1, () => { if (c) GOOFF.jd && 0; }], ...TL.lines('gv2', h, null, { 0: () => { D.han = { art: 'v6ssub', x: m.x, z: m.z, s: .01, h: 0 }; m.f = h.x < m.x ? -1 : 1; fx('riceb', m.x + .6 * m.f, 1, m.z, { s: .5 }); }, 1: () => { sfx('take'); happy(h); }, 2: () => { m.jump = .3; } }), [.5, () => { }]];
    M.fin = () => { delete D.han; for (let i = 0; i < 5; i++) if (D['sm' + i]) D['sm' + i].out = W.t + 2; m.stay = 0; m.go = null; if (!M.gv) { M.gv = 1; giveP('ssal'); } };
  };
  // 떠나는 새벽: 마지막 밥상과, 이제야 하는 말
  SCN.f_dw6 = (M, h) => {
    const m = TL.mom, b = TL.near(h), D = TL.dl, old = TL.told('dw1'); M.talk = 1; M.v = { x: b.x + .6, z: b.z + 2.6, y: 2.2 };
    const set = () => { TL.ost6 = 's53a'; if (b.im === 'hut') return; home6('#8d8fd0', .6); m.stay = 1; m.go = null; m.x = b.x + 6.4; m.z = b.z + 2.2; m.f = -1; wear(m, 'chgT'); put6('sim', 'sim', b.x - 1.8, b.z + 2, 2.8, { f: 1 }); }, meal = () => { m.go = { x: b.x + 1.1, z: b.z + 2.3, sp: 3 }; M.after(1.9, () => { wear(m, 'chg'); put6('sang', 'v6sang', b.x - .2, b.z + 3, 1.7, { h: 0, w: .8 }); sfx('ttuk'); }); }, dawn = () => { night6('#e0b8b4', .2); sfx('crow'); m.f = -1; m.go = { x: b.x + 3.6, z: b.z + 2.4, sp: 2 }; TL.after(1, () => { m.f = 1; }); }, men = () => { if (D.bsr) return; put6('bsr', 'bsr', b.x + 15, b.z + 2, 3.2, { tx: b.x + 7.4, sp: 5, walk: 1, f: -1 }); }, tell = () => { m.go = { x: b.x + 1, z: b.z + 2.4, sp: 5 }; m.f = -1; face(D.sim, '깜짝'); }, fallD = () => { wear(D.sim, 'simK'); D.sim.x = b.x - 1.2; sfx('heavy'); fxShake = Math.max(fxShake, .15); };
    M.B = [[.1, () => leaf6(set)], [1.1, () => { }], ...(old ? [] : read3('tl2n')), ...(old ? [[1.2, () => { meal(); }], [1.4, () => { dawn(); men(); }], ...TL.lines('dw_s', h, null, { 0: tell, 2: fallD })] : [...TL.lines('dw1', h, null, { 0: meal, 1: () => { m.f = -1; }, 3: () => { D.sim.ht = W.t + .6; }, 4: () => { happy(h, 'h', 2); } }), ...TL.lines('dw2', h, null, { 0: dawn }), ...TL.lines('dw3', h, null, { 0: men, 1: tell, 2: () => { D.sim.ht = W.t + .5; }, 3: fallD, 5: () => { punch(h.an, 8, 0); happy(h, 'h', 2.4); }, 6: () => { m.f = 1; } })]), [.7, () => { }]];
    M.fin = () => { TL.ear().dw1 = 1; set(); wear(m, 'chg'); if (D.sim) wear(D.sim, 'simK'); };
  };
  // 떠나는 배. 나도 뛰어오른다. 바닷가에 남은 아버지
  SCN.f_go6 = (M, h) => {
    const m = TL.mom, b = TL.near(h), D = TL.dl; M.talk = 1; let X = b.x, Z = b.z, go = 0;
    const set = () => { if (b.off) return; for (const k in D) delete D[k]; W.land = 1; TL.shz = -9999; TL.shy = Z - .4; TL.sc4 = ''; b.off = 1; m.hid = 1; night6('#f0c4a0', .1); TL.free6 = 1; W.clr.push({ x: X, z: Z, r: 9 }); put6('bae', 'v6bae', X - 4.6, Z - 1.6, 9, { w: 0, bob: 1, h: 0 }); put6('chg', 'chgB', X - 5.6, Z - 1.3, 2.4, { w: .3, h: 4.6 }); D.chg.ride = 1; put6('sim', 'simK', X + 5.2, Z + 2.6, 2.9, { f: -1 }); W.hold = null; h.x = X + 1.4; h.z = Z + 2; }, hop = () => { if (go) return; go = .01; TL.voice('kid', 'e2', 2.4, h); happy(h, 's', 2); W.hold = { x: X - 3.4, z: Z - 1, sp: 7.5 }; sfx('dash'); };
    // 배 위의 셋은 배와 함께 간다
    const ride = dt => { const B0 = D.bae; if (!B0) return; if (go) { const near7 = hyp(h.x - (B0.x + 1.2), h.z - (Z - 1.2)) < 1.4; h.y = lerp(h.y || 0, near7 ? 1.7 : 0, 1 - Math.exp(-dt * 7)); if (go > 1) { B0.x -= dt * Math.min(1.7, (go - 1) * .7); go += dt; } W.hold = { x: B0.x + 1.2, z: Z - 1.2, sp: 7.5 }; b.x = lerp(b.x, h.x, .1); b.z = h.z + 2; } if (D.chg) { D.chg.x = B0.x - 1; D.chg.y = 1.5 + Math.sin(W.t * 1.3 + B0.x) * .12; } };
    TL.run6 = null; M.f = dt => { ride(dt); if (b.off && !M.vs) M.v = { x: X + .6, z: Z + 1.6, y: 2.2 }; };
    M.B = [[.1, () => leaf6(set)], [1.2, () => { }], [2.5, hop], [.5, () => { go = 1.01; sfx('wave'); sfx('horn'); }], ...read3('tl2z', '', () => { D.sim.lean = .06; }), [2.8, () => { vo('sim', 'call2', 2.6, D.sim); D.sim.sh = W.t + .5; }], [1, () => { }]];
    M.fin = () => { set(); if (!go) go = 1.01; W.hold = { x: D.bae.x + 1.2, z: Z - 1.2, sp: 9 }; if (go < 1.1) { h.x = D.bae.x + 1.2; h.z = Z - 1.2; go = 1.1; } TL.run6 = ride; };
  };
  SCN.e_v2 = (M, h) => { M.v = { x: h.x - 1, z: h.z + 1, y: 2 }; M.B = [[.5, () => { }], [2.4, () => { if (TL.dl.chg) TL.dl.chg.sh = W.t + .3; happy(h, 's', 2); }]]; };

  // 3장: 인당수. 바람이 뚝 그치고 바다가 벌떡 일어선다
  SCN.o_v3 = (M, h) => {
    const b = TL.base, K = TL.kids, old = TL.told('op3'); M.talk = old ? 0 : 1; M.v = { x: b.x + 1.2, z: b.z + 2.8, y: 2.2 }; let c = null; TL.rolT = 0; TL.ost6 = 's53a';
    const rise = () => { if (c) return; TL.ost6 = ''; c = foe6('mu', 'mulg', 'w', b.x + 8.6, b.z - 1.2, { fix: 1 }); c.an.ft = -1; act(c, 'jump', .9, 1); fx('wavehit', c.x, 0, c.z, { s: 2.4 }); sfx('rush'); sfx('wave'); fxShake = Math.max(fxShake, .4); TL.rolT = -.03; M.after(.9, () => { TL.meet('mulg', c); }); };
    M.B = [[old ? .7 : 1, () => { }], ...(old ? [] : read3('tl3')), [1.1, rise], ...(old ? TL.lines('op3_s', h, null, { 0: () => { K.bro.jump = 1; }, 1: () => { happy(h, 's', 2); } }) : TL.lines('op3', h, null, { 0: () => { K.bro.jump = 1.2; }, 1: () => { TL.rolT = .025; }, 2: () => { punch(h.an, 9, 0); happy(h, 's', 2.4); }, 3: () => { K.sis.jump = .5; }, 4: () => { TL.rolT = 0; } })), [.9, () => { if (c) act(c, 'hide', 1); TL.burst(10, h, 'mulm'); }]];
    M.fin = () => { TL.ear().op3 = 1; TL.rolT = 0; TL.ost6 = ''; const q = TL.cast.mu; if (q) { TL.after(.5, () => { if (TL.cast.mu === q) { fx('wavehit', q.x, 0, q.z, { s: 1.6 }); delete TL.cast.mu; } }); } };
  };
  // 3장 끝: 열 배 큰 물결. 돛대에 묶인 나, 뱃머리의 청이, 깜깜, 그리고 방울
  SCN.f_bg6 = (M, h) => {
    const b = TL.near(h), D = TL.dl, K = TL.kidFree(), old = TL.told('bg3'), X = b.x, Z = b.z; M.talk = 1; M.v = { x: X + 1.8, z: Z + 2.8, y: 2.4 }; let ph = 0; delete TL.cast.mu;
    M.f = dt => { if (ph === 1) TL.rolT = Math.sin(W.t * 1.7) * .055; if (D.big) { D.big.x += (X + 9.6 - D.big.x) * (1 - Math.exp(-dt * .8)); D.big.y = Math.sin(W.t * 2) * .3; } if (TL.tie6) W.hold = { x: X + .05, z: Z + 1.5, sp: 9 }; };
    const wave = () => { ph = 1; put6('big', 'v6big', X + 24, Z - 3.8, 12, { h: 0, w: 0, f: 1 }); sfx('rush'); sfx('growl_s'); quake(7, .3); night6('#5c6cc0', .7); }, mast = () => { b.im = 'v6dotX'; b.sh = W.t + .6; TL.wpop('w_쩍', X, Z, 3, 4.4); fx('splash', X, 2, Z, { s: 1.4 }); sfx('crush'); fxShake = Math.max(fxShake, .55); wear(K.bro, 'bsrH'); };
    const tie = () => { TL.ost6 = 's53a:b'; TL.kidGo('sis', X + 1.5, Z + 1.7, 9); W.hold = { x: X + .05, z: Z + 1.5, sp: 9 }; M.after(.7, () => { TL.tie6 = 1; sfx('ropein'); punch(h.an, 8, 0); }); }, bow = () => { TL.kidGo('sis', X + 7.2, Z + 1, 4.4); M.after(1.35, () => { wear(K.sis, 'chgB'); }); }, dark = () => { TL.dkV = 4; TL.dkC = 0; TL.dkB = 1; TL.dkT = 1; TL.snd6 = []; GM.tell('hush1', 1); M.after(.5, () => { ph = 2; TL.rolT = 0; hide('sis', 1); hide('bro', 1); delete D.big; sfx('splash'); }); };
    // 깜깜한 물속에서 방울이 울린다. 물고기 떼가 청이를 받치고 있다
    const sea = () => { if (ph > 2) return; ph = 3; TL.ost6 = 's54a'; GM.tell('hush1', 0); TL.tie6 = 0; W.hold = null; W.land = 8; TL.sh6 = null; TL.free6 = 1; b.off = 1; TL.hb6 = 1; hide('sis', 1); hide('bro', 1); delete D.big; TL.rolT = 0; night6('#7fc0d4', .2); put6('chg', 'v6fish', X + 3.4, Z + 2.2, 4.4, { h: 3, w: .6, bob: 1, up: W.t - 9 }); for (let i = 0; i < 4; i++) put6('fs' + i, 'v6mul', X - 9 - i * 3, Z - 1 + i * 1.3, 2.4, { h: 0, w: 0, bob: 1, tx: X + 16 + i * 2, sp: 2.4 + i * .3 }); W.clr.push({ x: X, z: Z + 2, r: 8 }); }, bell = () => { sea(); sfx('bell'); TL.wpop('w_딸랑', h.x + .8, h.z, 1.8, 2.4); ping6(h.x, h.z, 9, 2.4, { k: 1 }); M.after(.9, () => { TL.dkV = 1.6; TL.dkT = 0; TL.dkB = 0; sfx('bell'); ping6(h.x, h.z, 12, 2, { k: 1 }); }); bubs(M, X + 2, Z + 2, 12); };
    const king = () => { if (D.yng) return; put6('yng', 'yng', X + 17, Z + 1, 4.4, { tx: X + 8, sp: 4.6, f: -1, bob: 1 }); quake(3, .3); M.after(1.8, () => TL.meet('yng', D.yng)); }, pal = () => { if (b.im === 'v6ygg') return; b.im = 'v6ygg'; b.off = 0; b.sz = 8.6; b.x = X + 1; b.up = W.t - 9; for (let i = 0; i < 4; i++) delete D['fs' + i]; put6('chg', 'chg', X + 3.2, Z + 2.8, 2.6, { f: -1, bob: 0, up: W.t - 9 }); put6('yng', 'yng', X + 6.6, Z + 1.6, 4.2, { f: -1, bob: 0, up: W.t - 9 }); TL.meet && 0; W.clr.push({ x: X, z: Z + 1, r: 8 }); };
    M.B = [[.9, () => { h.inv = 4; }], ...read3('tl3b', '', wave), ...(old ? TL.lines('bg3_s', h, null, { 0: mast, 1: tie, 3: () => { M.after(.2, bow); } }) : [...TL.lines('bg3', h, null, { 0: mast, 1: () => { happy(h, 'o', 2); } }), ...TL.lines('bg3b', h, null, { 0: tie, 1: () => { happy(h, 'o', 2); }, 3: () => { bow(); happy(h, 'h', 3); } }), [.9, () => { }]]), ...TL.lines('bg3c', h, null, { 0: () => { wear(K.sis, 'chgB'); } }), ...read3('tl3c', '', () => M.after(1.3, dark)), [.9, bell], [2.6, () => { TL.voice('kid', 'bub3', 2.3, h); happy(h, 'o', 2); }], [2.8, () => { TL.voice('kid', 'brt', 2.6, h); happy(h, 'j', 2.4); if (D.chg) D.chg.sh = W.t + .4; fx('sparkup', X + 3.4, .6, Z + 2.2, { s: 1.2 }); }], [2.2, () => { TL.voice('kid', 'brt2', 2, h); punch(h.an, 10, 0); sfx('win1'); }], [.3, king], ...TL.lines(old ? 'yk3_s' : 'yk3', h, null, { 0: () => { M.after(1.6, () => { if (D.yng) D.yng.sh = W.t + .4; }); }, 1: () => { happy(h, 'o'); } }), [.2, () => leaf6(pal)], [1.2, () => { }], ...TL.lines(TL.told('px3') ? 'px3_s' : 'px3', h, null, { 0: () => { if (D.chg) D.chg.ht = W.t + .4; }, 1: () => { happy(h, 'j', 2); } }), [.3, () => { }]];
    M.fin = () => { TL.ear().bg3 = 1; TL.ear().px3 = 1; sea(); pal(); TL.dkT = 0; TL.dk6 = null; TL.dkB = 0; TL.snd6 = []; TL.tie6 = 0; W.hold = null; GM.tell('hush1', 0); hide('sis', 1); hide('bro', 1); };
  };
  SCN.e_v3r = SCN.e_v3m = (M, h) => { const b = TL.near(h), D = TL.dl, m = TL.path.a === 'mine'; M.v = { x: b.x + 2.4, z: b.z + 2.8, y: 2.4 }; M.B = [[1, () => { if (D.yng) D.yng.ht = W.t + .8; sfx('wish'); bubs(M, b.x + 4, b.z + 2, 10); }], [2.3, () => { if (D.chg) walk(D.chg, b.x + 20, 6); if (D.yng) walk(D.yng, b.x + 24, 6); if (m) { TL.wpop('w_딸꾹', b.x + 10, b.z, 2.4, 4); fxShake = Math.max(fxShake, .3); sfx('growl_s'); } sfx('dash'); }]]; };

  // 4장, 두 길의 첫머리: 처음 보는 어머니
  const mother = (M, h, X, Z, old) => { const K = TL.kids; Object.assign(K.sis, { x: X + 9, z: Z + 2.8, gx: X + 9, gz: Z + 2.8 }); return old ? TL.lines('op4_s', h, null, { 0: () => { TL.kidGo('sis', X + .6, Z + 2.6, 5); }, 1: () => { K.sis.jump = .6; } }) : [...read3('tl4'), [.2, () => { TL.kidGo('sis', X + 1.8, Z + 2.6, 4); }], ...TL.lines('op4', h, null, { 1: () => TL.meet('gwk', TL.roleAt('gwk')), 2: () => { K.sis.jump = .6; }, 3: () => { TL.kidGo('sis', X - .4, Z + 2.5, 3); happy(h, 'j', 2.4); }, 4: () => { happy(h); } })]; };
  SCN.o_v4r = (M, h) => {
    const b = TL.base, K = TL.kidFree(), D = TL.dl, old = TL.told('op4'), X = b.x, Z = b.z; M.talk = old ? 0 : 1; M.v = { x: X + .2, z: Z + 3, y: 2.2 }; let c = null; Object.assign(K.bro, { x: X - 3.2, z: Z + 2.4, gx: X - 3.2, gz: Z + 2.4, f: 1 }); for (let i = 0; i < 4; i++) put6('pl' + i, 'v6gidS', X - 9 + i * 6.2, Z - 3 + i % 2 * .6, 5, { h: 0, w: 1.4 });
    const oct = () => { if (c) return; c = foe6('mn', 'muno', '', X + 15, Z + .9, { tx: X + 3.1, sp: 13, fix: 1 }); quake(4, .3); M.after(1, () => { c.an.ft = -1; act(c, 'hug', 1); b.sh = W.t + .7; TL.wpop('w_와락', X + 1.4, Z, 2.4, 4.4); fx('splash6', X, 1, Z, { s: 1.6 }); sfx('plop'); TL.meet('muno', c); }); };
    M.B = [[old ? .8 : 1.2, () => { }], ...mother(M, h, X, Z, old), ...TL.lines(old ? 'op4b_r_s' : 'op4b_r', h, null, { 1: () => { if (old) oct(); }, 2: () => { if (!old) oct(); }, 3: () => { punch(h.an, 9, 0); happy(h, 'o', 2); } }), [.9, () => TL.burst(9, h, 'haep')]];
    M.fin = () => { TL.ear().op4 = 1; for (let i = 0; i < 4; i++) if (D['pl' + i]) D['pl' + i].out = W.t + 40; TL.home(h); const q = TL.cast.mn; if (q) { q.fix = 1; free(q); q.tx = X + 20; q.sp = 9; q.out = 1.8; } };
  };
  SCN.o_v4m = (M, h) => {
    const b = TL.base, K = TL.kidFree(), D = TL.dl, old = TL.told('op4'), X = b.x, Z = b.z + 1.2; M.talk = old ? 0 : 1; M.v = { x: X + .4, z: Z + 2.6, y: 2.4 }; W.land = 8; TL.ost6 = 's54a'; TL.sc4 = 'yon6'; b.off = 1; put6('gwk', 'gwk', X - 3.2, Z + 2.4, 3); for (let i = 0; i < 4; i++) put6('pl' + i, 'v6gidS', X - 9 + i * 6.2, Z - 3 + i % 2 * .6, 5, { h: 0, w: 1.4 }); let c = null;
    const whale = () => { if (!b.off) return; b.off = 0; b.up = W.t; quake(5, .35); sfx('rush'); fx('splash6', X, 0, b.z, { s: 3 }); K.sis.jump = .6; happy(h, 'o', 2); M.after(.9, () => TL.meet('gor', TL.roleAt('gor'))); }, hic = () => { TL.wpop('w_딸꾹', X + 2.6, b.z, 2.6, 6); TL.hc6 = W.t + 1; fxShake = Math.max(fxShake, .3); sfx('gulp'); };
    const back = () => { if (W.land === 9) return; W.land = 9; TL.ost6 = ''; TL.sc4 = ''; b.off = 0; b.up = W.t - 9; for (const k in D) delete D[k]; TL.home(h); night6('#b8d4f0', 0); TL.scatter(); }, boss = () => { if (c) return; c = foe6('tk', 'ttag', '', X + 15, b.z + 6, { tx: X + 5.4, sp: 9, fix: 1 }); M.after(1.1, () => { c.an.ft = -1; act(c, 'roar', 1, 1.4); TL.meet('ttag', c); }); };
    M.B = [[old ? .8 : 1.2, () => { }], ...mother(M, h, X, Z, old), ...(old ? [...TL.lines('op4b_m_s', h, null, { 0: () => { whale(); M.after(1.2, hic); }, 1: () => { back(); boss(); } })] : [...TL.lines('op4b_m', h, null, { 0: () => { K.sis.jump = .3; }, 1: whale, 2: hic }), [.2, () => leaf6(back)], [1.2, () => { }], ...TL.lines('op4c_m', h, null, { 0: boss, 1: () => { happy(h, 'o', 2); punch(h.an, 8, 0); } })]), [.9, () => TL.burst(9, h, 'sorag')]];
    M.fin = () => { TL.ear().op4 = 1; whale(); back(); const q = TL.cast.tk; if (q) { q.fix = 1; free(q); q.tx = X + 20; q.sp = 9; q.out = 1.8; } };
  };
  // 4장 끝: 물 위로. 뱃사람이 꽃을 건진다. 고래 길에서는 고래가 황성까지 가 버린다
  SCN.f_up6 = (M, h) => {
    const b = TL.near(h), D = TL.dl, mine = TL.path.a === 'mine', old = TL.told(mine ? 'gu4_m' : 'gu4_r'), X = b.x, Z = b.z; M.talk = 1; M.v = { x: X + .8, z: Z + 3, y: 2.4 }; TL.off6();
    const sea = () => { if (W.land === 1) return; for (const k in D) delete D[k]; for (const k in TL.cast) delete TL.cast[k]; W.land = 1; TL.sh6 = null; TL.shz = -9999; TL.shy = 9999; TL.free6 = 1; TL.sc4 = 'mul6'; hide('bro', 1); hide('sis', 1); TL.hb6 = 0; night6('#ffe2c0', 0); b.up = W.t - 9; b.off = 0; if (mine) { b.im = 'v6goh'; b.sz = 8.4; TL.raf6 = 1; put6('chg', 'chv', X + 3.4, Z + 1.8, 2.9, { f: -1, y: 0 }); } else { b.im = 'v6yonG'; b.sz = 6; TL.raf6 = 1; put6('chg', 'chv', X, Z - .1, .01, { h: 4.4, w: 0 }); } W.clr.push({ x: X, z: Z, r: 12 }); };
    const ship = () => { if (D.bae || mine) return; put6('bae', 'v6bae', X + 21, Z + .2, 6.6, { w: 0, bob: 1, h: 0, tx: X + 7.8, sp: 5.5 }); put6('bsr', 'bsr', X + 19.4, Z + 1.3, 2.6, { f: -1, tx: X + 6.2, sp: 5.5, y: .9, h: 2.6 }); sfx('horn'); sfx('wave'); };
    M.B = mine ? [[.1, () => leaf6(sea)], [1.2, () => { }], ...(old ? [] : read3('tl4z_m', '', () => { TL.hc6 = W.t + 1; TL.wpop('w_딸꾹', X + 2.6, Z, 2.4, 6); })), [.6, () => { }]] : [[.7, () => { fx('lotpop', X, 1, Z, { s: 2 }); sfx('wish'); b.y6 = .01; for (const k of ['bro', 'sis']) if (TL.kids) TL.kids[k].jump = .5; const c = TL.cast.mn; if (c) act(c, 'wave', 1); }], [1.6, () => { M.f = dt => { if (W.land === 8) b.y6 = Math.min(9, (b.y6 || 0) + dt * 5); }; bubs(M, X, Z + 1, 12); sfx('rush'); }], [.9, () => leaf6(() => { M.f = null; b.y6 = 0; sea(); })], [1.2, () => { }], ...(old ? [] : read3('tl4z_r')), ...(old ? [] : TL.lines('up4_r', h, null, { 0: () => { happy(h, 'o', 2); punch(h.an, 9, 0); }, 1: () => { happy(h, 'j', 2); } })), [1.1, ship], ...(old ? [] : TL.lines('sh4_r', h, null, { 0: () => { if (D.bsr) D.bsr.ht = W.t + .8; } }))];
    M.fin = () => { b.y6 = 0; sea(); };
  };
  SCN.f_gu6 = (M, h) => {
    const b = TL.near(h), D = TL.dl, mine = TL.path.a === 'mine', old = TL.told(mine ? 'gu4_m' : 'gu4_r'), X = b.x, Z = b.z; M.talk = 1; M.v = { x: X + .8, z: Z + 3, y: 2.6 };
    const pal = () => { TL.ost6 = 's56'; if (W.land === 10) return; for (const k in D) delete D[k]; W.land = 10; TL.sh6 = [Z - 60, 0]; TL.shz = undefined; TL.shy = 9999; TL.sc4 = 'gung6'; TL.raf6 = 0; TL.free6 = 0; night6('#ffe6c4', 0); put6('gun', 'v6gung', X + (mine ? 7 : 0), Z - 4.6, 11, { h: 0, w: 0, up: W.t - 9 }); put6('img', 'img', X + 5, Z + 1.6, 3.2, { f: -1, up: W.t - 9 }); if (mine) { b.im = 'v6goh'; b.sz = 7.4; b.x = X - 4.6; put6('chg', 'chv', X - .4, Z + 1.7, 2.9, { up: W.t - 9 }); } else { b.im = 'v6yonB'; b.sz = 4.8; } b.up = W.t - 9; fx('lantern' in DB.vfx ? 'lantern' : 'sparkup', X, 1, Z); };
    const open = () => { if (mine || b.im !== 'v6yonB') return; b.im = 'v6yonG'; b.sz = 5.6; b.sh = W.t + .5; fx('lotpop', X, 1.4, Z, { s: 2.4 }); fx('lotpop', X, .4, Z + .6, { s: 1.6 }); sfx('win1'); fxShake = Math.max(fxShake, .15); put6('chg', 'chv', X, Z + .2, .01, { h: 4.2, w: 0, up: W.t - 9 }); }, step = () => { if (D.chg && D.chg.s > 1) return; if (!mine) { b.im = 'v6yon'; b.sz = 5; } put6('chg', mine ? 'chv' : 'chq', X + (mine ? -.4 : 1.8), Z + 2.6, 2.9, { up: W.t - 9, f: 1 }); fx('sparkup', X + 1.8, .4, Z + 2.6, { s: 1 }); };
    M.B = [[.1, () => leaf6(pal)], [1.3, () => { }], ...(mine ? TL.lines(old ? 'en4_m' : 'gu4_m', h, null, { [old ? 1 : 0]: () => { D.img.ht = W.t + 1; TL.meet('img', D.img); }, 1: () => { if (!old) D.img.ht = W.t; } }) : [[.5, open], [1.2, () => { }], ...TL.lines(old ? 'en4_r' : 'gu4_r', h, null, { [old ? 1 : 0]: () => { D.img.ht = W.t + 1; TL.meet('img', D.img); } }), ...(old ? [] : read3('tl4y_r', '', () => M.after(1.5, step)))]), [.5, step], ...TL.lines('gv4', h, null, { 0: () => { if (D.chg) D.chg.f = h.x < D.chg.x ? -1 : 1; fx('lotpop', h.x, 1, h.z, { s: .8 }); }, 1: () => { sfx('take'); happy(h, 'j', 2.4); } }), [.4, () => { }]];
    M.fin = () => { pal(); step(); TL.ear()[mine ? 'gu4_m' : 'gu4_r'] = 1; if (!M.gv) { M.gv = 1; if (GM.book) MEET.gift('yeon', { x: h.x + 1.4, z: h.z - .4, s: 1.2 }); } };
  };
  SCN.e_v4r = SCN.e_v4m = (M, h) => { const b = TL.near(h), D = TL.dl; M.v = { x: b.x + 1.8, z: b.z + 3, y: 2.6 }; M.B = [[.6, () => { }], [2.4, () => { if (D.chg) { D.chg.ht = W.t + .4; face(D.chg, '시무룩'); } sfx('drum'); }]]; };

  // 5장: 백 날째 잔치 → 고갯길 → 달아난 뺑덕어미 → 개울 → 욕심 보따리
  SCN.o_v5 = (M, h) => {
    const b = TL.base, m = TL.mom, D = TL.dl, old = TL.told('op5'), X = b.x, Z = b.z, mine = TL.path.a === 'mine'; M.talk = old ? 0 : 1; M.v = { x: X + .6, z: Z + 2.8, y: 2.2 }; m.stay = 1; let bt = null;
    const pal = () => { W.land = 10; TL.ost6 = 's56'; TL.sh6 = [Z - 60, 0]; TL.sc4 = 'gung6'; m.hid = 1; m.x = X - 30; put6('gun', 'v6gung', X + 5.4, Z - 4.2, 10.4, { h: 0, w: 0, up: W.t - 9 }); put6('chg', mine ? 'chv' : 'chq', X + 2.6, Z + 2.2, 2.9, { f: -1, up: W.t - 9 }); }, road = () => { TL.ost6 = ''; if (W.land === 2 || W.land === 1) return; W.land = 2; TL.sh6 = null; TL.sc4 = ''; b.off = 0; night6('#f4cc9c', 0); for (const k in D) delete D[k]; m.hid = 0; m.x = X - 13; m.z = Z + 2.8; m.f = 1; TL.scatter(); };
    const come = () => { m.hid = 0; m.go = { x: X - 1.8, z: Z + 2.8, sp: 3.4 }; for (let i = 0; i < 5; i++) M.after(.3 + i * .55, () => { sfx('ttuk'); TL.wpop('w_톡톡', m.x + .8, m.z, .9, 1.2); }); }, ppd = () => { if (D.ppd) return; put6('ppd', 'ppd', X - 14, Z + 3.2, 2.9, { tx: X - 4.4, sp: 9, walk: 1 }); M.after(1, () => TL.meet('ppd', D.ppd)); };
    // 밤: 살금살금 달아나는 두 사람
    const nightS = () => { b.off = 0; night6('#5a68b0', .7); delete D.ppd; m.go = null; m.x = X - 3.4; m.z = Z + 2.6; put6('ppH', 'ppdH', X + .8, Z + 2.4, 3.4, { h: 3, tx: X + 17, sp: 1.5, walk: 1 }); b.im = 'v6jum'; b.sz = 5.8; TL.scatter(); }, sh0 = [TL.shz, TL.shy], morn = () => { delete D.ppH; night6('#ffe0bc', 0); W.land = 1; TL.shz = -9999; TL.shy = Z + 2.1; TL.sc4 = 'gae6'; m.hid = 1; b.off = 1; put6('smh', 'smh', X - 2.4, Z + .9, 2.7, { h: 2.4, w: 0 }); TL.scatter(); }, pass = () => { if (W.land === 2) return; dress(); for (const k in D) delete D[k]; W.land = 2; [TL.shz, TL.shy] = sh0; TL.sc4 = ''; b.off = 0; b.im = 'v6bang'; b.sz = 0; night6('#f4cc9c', 0); TL.scatter(); }, tsu = () => { if (D.tsu) return; put6('tsu', 'tsu', X + 15, Z + 2.6, 3.1, { tx: X + 2.2, sp: 7, walk: 1, f: -1 }); M.after(1.2, () => TL.meet('tsu', D.tsu)); }, dress = () => { if (m.art0 === 'smt') return; delete D.smh; m.hid = 0; m.go = null; m.x = X - 2; m.z = Z + 2.8; m.f = 1; wear(m, 'smt'); m.jump = .5; fx('sparkup', m.x, .4, m.z, { s: 1 }); sfx('take'); };
    const pack = () => { if (bt) return; put6('ppd', 'ppd', X + 16, Z + 3.4, 2.9, { tx: X - 17, sp: 7.4, walk: 1, f: -1 }); M.after(.7, () => { bt = foe6('bt', 'boty', 'l3', X + 17, Z + 2.8, { tx: X + 5, sp: 9, fix: 1 }); bt.an.ft = -1; act(bt, 'dash', 1, 1.2); quake(4, .3); M.after(1.4, () => TL.meet('boty', bt)); }); };
    if (!old) { pal(); b.im = ''; }
    M.B = old ? [[1, () => { come(); }], ...TL.lines('op5_s', h, null, { 2: () => { m.jump = .3; }, 3: () => { wear(m, 'smt'); pack(); } }), [.9, () => TL.burst(9, h, 'botk')]] : [[1, () => { }], ...read3('tl5'), ...TL.lines('op5', h, null, { 0: () => { face(D.chg, '시무룩'); }, 1: () => { punch(h.an, 6, 0); }, 3: () => { happy(h, 's', 2); } }), [.2, () => leaf6(road)], [1.2, () => { }], ...read3('tl5b', '', come), ...TL.lines('op5b', h, null, { 0: () => { m.f = 1; m.jump = .3; }, 1: () => { happy(h); }, 2: () => { punch(h.an, 9, 0); } }), ...talkL('op5c', h, null, { 0: ppd }), [.2, () => leaf6(nightS)], [1, () => { }], ...read3('tl5c'), [.6, () => leaf6(morn)], [1.1, () => { }], ...read3('tl5d'), ...TL.lines('op5d', h, null, { 0: () => { if (D.smh) D.smh.sh = W.t + .5; }, 1: () => { if (D.smh) D.smh.ht = W.t + .4; }, 2: tsu, 3: dress }), [.2, () => leaf6(pass)], [1.2, () => { }], ...TL.lines('op5e', h, null, { 0: pack, 2: () => { happy(h, 'o', 2); } }), [.9, () => TL.burst(9, h, 'botk')]];
    M.fin = () => { TL.ear().op5 = 1; road(); pass(); [TL.shz, TL.shy] = sh0; dress(); wear(m, 'smt'); m.stay = 0; m.go = null; if (hyp(m.x - h.x, m.z - h.z) > 6) { m.x = h.x - 1.9; m.z = h.z - .3; } b.off = 0; b.im = 'v6bang'; b.sz = 0; night6('', 0); for (const k of ['tsu', 'smh', 'ppH', 'gum']) if (D[k]) D[k].out = W.t + 1.6; if (D.ppd) D.ppd.out = W.t + 2.6; const q = TL.cast.bt; if (q) { q.fix = 1; free(q); q.tx = X - 22; q.sp = 9; q.out = 2.4; } TL.scatter(); };
  };
  // 5장 끝: 임자들이 제 것을 찾아가고, 뺑덕어미가 뒤돌아본다. 귀로 알아맞히기
  SCN.f_bt6 = (M, h) => {
    const b = TL.near(h), m = TL.mom, D = TL.dl, X = b.x, Z = b.z; M.talk = 1; M.v = { x: X + 1, z: Z + 2.8, y: 2 }; m.stay = 1; m.go = { x: X - 1.6, z: Z + 2.8, sp: 7 };
    const come = () => { put6('ppd', 'ppd', X + 15, Z + 2.8, 2.9, { tx: X + 3.4, sp: 5.4, walk: 1, f: -1 }); }, id = TL.pickTalk ? TL.talkOf('gw5').k : 'gw5', cow = () => { if (id !== 'gw5') return; put6('so6', 'v6so', X + 16, Z + 1.4, 3.2, { tx: X + 5, sp: 2.6, f: -1, h: 2.6 }); };
    M.B = [[.8, () => { }], [1.5, come], ...talkL('pp5', h, null, { 1: () => { m.f = 1; }, 3: () => { if (D.ppd) walk(D.ppd, X + 20, 5); } }), [.6, () => { }], ...TL.lines(id, h, null, { 0: () => { m.jump = .3; cow(); }, 1: () => { happy(h, 'o', 2); punch(h.an, 8, 0); } }), [.4, () => { }]];
    M.fin = () => { TL.ear()[id] = 1; if (D.ppd) D.ppd.out = W.t + 2; if (D.so6) D.so6.out = W.t + 6; m.stay = 0; m.go = null; };
  };
  // 고르기 둘 앞: 멀리 황성의 불빛
  SCN.f_pk6 = (M, h) => { const b = TL.near(h), m = TL.mom, D = TL.dl; M.talk = 1; M.v = { x: b.x + 1.6, z: b.z + 2.4, y: 2.6 }; m.stay = 1; m.go = { x: b.x - 1.2, z: b.z + 2.8, sp: 7 }; const eve = () => { if (D.hws) return; night6('#8c86c8', .55); D.hws = { art: 'v6gung', x: b.x + 8.4, z: b.z - 4.4, s: 6.4, h: 0, w: 0, up: W.t }; for (let i = 0; i < 5; i++) D['dg' + i] = { art: 'v6dng', x: b.x + 3.6 + i * 2.3, z: b.z - 2.6 + i % 2 * .8, s: 1.9, h: 0, up: W.t + i * .15 }; sfx('chime'); }; M.B = [[.7, eve], [1, () => { }], ...TL.lines('pk6', h, null, { 0: () => { punch(h.an, 6, 0); happy(h, 'j', 2); }, 1: () => { m.f = 1; } }), [.2, () => { }]]; M.fin = () => { eve(); m.stay = 0; }; };
  SCN.f_cb6 = (M, h) => { const m = TL.mom; M.talk = 1; M.v = { x: (h.x + m.x) / 2 + 1, z: h.z, y: 2 }; M.B = [[.7, () => { }], ...TL.lines(TL.path.b === 'mine' ? 'by6_m' : 'by6_r', h, null, { 0: () => { happy(h, 's', 2); punch(h.an, 8, 0); }, 1: () => { m.jump = .3; } }), [.3, () => { }]]; };
  SCN.e_v5 = (M, h) => { const m = TL.mom, x = m.x, z = m.z; M.v = { x: x + 3.4, z, y: 2 }; m.stay = 1; M.B = [[1.2, () => { TL.voice('kid', 'e5u', 1.8, h); happy(h); }], [2.2, () => { m.go = { x: x + 17, z: z - .2, sp: 6 }; for (let i = 0; i < 4; i++) { const g = TL.dl['sg' + i]; if (g) walk(g, x + 16, 5.6); } sfx('dash'); }]]; };

  // 6장: 마지막 손님. 열 걸음, 아홉 걸음, 그때 물이 담을 넘는다
  SCN.o_v6 = (M, h) => {
    const b = TL.base, K = TL.kidFree(), D = TL.dl, old = TL.told('op6b'), X = b.x, Z = b.z + 1.6, mine = TL.path.b === 'mine', id = old ? 'op6_s' : mine ? 'op6_m' : 'op6_r'; M.talk = old ? 0 : 1; M.v = { x: X + .4, z: Z + 2.8, y: 2.6 }; wear(K.sis, TL.path.a === 'mine' ? 'chv' : 'chq'); wear(K.bro, 'smt'); Object.assign(K.sis, { x: X - 4.6, z: Z + 2.4, gx: X - 4.6, gz: Z + 2.4 }); Object.assign(K.bro, { x: X + 17, z: Z + 2.8, gx: X + 17, gz: Z + 2.8, f: -1 });
    for (let i = 0; i < 8; i++) put6('lp' + i, 'v6dng', X - 12 + i * 3.5 + (i > 3 ? 1.6 : 0), Z - 1.6 + (i % 2) * .5, 2.7, { h: 0, up: W.t - 9 }); for (let i = 0; i < 4; i++) put6('lq' + i, 'v6dng', X + [-9.5, -5.5, 7, 11][i], Z + 5.4, 2.7, { h: 0, up: W.t - 9 }); for (let i = 0; i < 4; i++) { put6('sg' + i, 'sgn' + (TL.gs6 ? TL.gs6[i] : [0, 3, 7, 9][i]), X - 8 + i * 2.7, Z + .6 + i % 2 * .5, 2.6); put6('sn' + i, 'v6sang', X - 8 + i * 2.7, Z + 1.5 + i % 2 * .5, 1.8, { h: 0 }); } let c = null;
    const in6 = () => { TL.kidGo('bro', X + 5.6, Z + 2.8, 3); for (let i = 0; i < 6; i++) M.after(i * .6, () => { sfx('ttuk'); TL.wpop('w_톡톡', K.bro.x - .9, K.bro.z, 1, 1.4); }); }, look = () => { TL.kidGo('sis', K.sis.x + 1.6, Z + 2.4, 3); }, meet7 = () => { K.sis.jump = .6; K.sis.f = 1; TL.kidGo('sis', X - 1.2, Z + 2.6, 2.4); };
    const flood = () => { if (c) return; TL.ost6 = 's53b'; TL.snd6 = []; quake(6, .4); sfx('rush'); sfx('wave'); TL.sh6 = [Z - 1.4, .6]; c = foe6('ind', 'indang', 'w', X + .8, Z - 1.6, { fix: 1 }); act(c, 'jump', .9, 1); fx('wavehit', c.x, 0, c.z, { s: 3 }); TL.wpop('w_우르릉', c.x, c.z, 3, 6.4); TL.kidGo('sis', X - 6.4, Z + 2.2, 9); TL.kidGo('bro', X + 6.8, Z + 2.4, 9); K.sis.jump = 1; K.bro.jump = 1; happy(h, 'o', 2); M.after(1.2, () => TL.meet('indang', c)); for (let i = 0; i < 4; i++) { if (D['sg' + i]) D['sg' + i].ht = W.t + 1; } };
    M.B = [[.9, () => { }], ...(old ? [] : read3(mine ? 'tl6m' : 'tl6')), ...(old ? TL.lines(id, h, null, { 0: () => { in6(); M.after(1, meet7); }, 1: flood, 2: () => { happy(h, 's', 2); } }) : [...TL.lines(id, h, null, { 0: look, 1: () => { punch(h.an, 9, 0); in6(); }, 2: () => { TL.meet && 0; }, 3: meet7 }), ...read3('tl6b', '', () => { TL.kidGo('bro', X + 2.6, Z + 2.8, 1.2); TL.kidGo('sis', X - .6, Z + 2.6, .8); }), [.3, flood], ...TL.lines('op6b', h, null, { 0: () => { if (c) act(c, 'roar', 1, 1.6); }, 2: () => { punch(h.an, 9, 0); } })]), [.9, () => { TL.burst(10, h, 'mulm'); }]];
    M.fin = () => { TL.ear().op6b = 1; TL.ost6 = 's53b'; const q = TL.cast.ind; if (q) { q.fix = 1; act(q, 'hide', 1); q.out = 1.2; } TL.sh6 = [b.z - 1.8, .35]; for (let i = 0; i < 4; i++) { if (D['sg' + i]) walk(D['sg' + i], X - 11 + i * 7, 8); if (D['sn' + i]) D['sn' + i].out = W.t + 1; } TL.kidGo('sis', b.x - 4.6, b.z + 3.4, 7); TL.kidGo('bro', b.x + 4.6, b.z + 3.4, 7); };
  };
  const WHY6 = ['why1', 'why2', 'why3', 'why4', 'why5'];
  SCN.boss6 = (M, h) => {
    const b = TL.base, K = TL.kids, mine = TL.path.a === 'mine', w = (mine ? 'm' : 'r') + (TL.path.b === 'mine' ? 'm' : 'r'), E = TL.ear(), bl = mine ? 'bl6_m' : 'bl6_r', bs = 'bs_' + w + (E['bs_' + w] ? '2' : ''), left = WHY6.filter(k => !E[k]), why = left.length ? pick(left) : 'why6', ro = pick(['roar', 'roar2', 'roar3']); M.talk = 1; M.v = { x: h.x + 1.8, z: h.z - .8, y: 2.8 }; Object.assign(b, { x: h.x + 1.2, z: h.z - 7.2, up: W.t, off: 0 }); let c = TL.cast.ind; delete TL.cast.ind; c = foe6('ind', 'indang', 'f', h.x + 5.6, h.z - 2.4, { fix: 1 }); c.an.ft = -1; act(c, 'jump', .9, 1); fx('wavehit', c.x, 0, c.z, { s: 3 }); sfx('wave'); quake(4, .35); TL.sh6 = [h.z - 3.6, .7]; TL.ost6 = 's57a';
    
    M.B = [[1.4, () => { }], ...TL.lines(bl, h, null, { 0: () => { act(c, 'roar', 1, 1.6); c.face = 's'; }, 1: () => { punch(h.an, 9, 0); happy(h, 's', 2); } }), ...TL.lines(bs, h, null, { 0: () => { c.face = 'w'; act(c, 'cry', 1, 2); } }), ...TL.lines(why, h, null, { 1: () => { c.face = 'w'; act(c, 'talk', .8, 2); } }), ...TL.lines(ro, h, null, { 0: () => { TL.ost6 = 's57b'; c.face = 's'; act(c, 'roar', 1, 2); quake(3, .3); sfx('growl_s'); } }), [.4, () => { }]];
    M.fin = () => { TL.ost6 = 's57b'; E[bl] = E['bs_' + w] = E[bs] = E[why] = 1; free(c); c.fix = 1; };
  };

  // ── 마지막. 인당수
  Object.assign(TALEX.t6, {
    pick2(h) { TL.line.k = 1; GM.heal(1); TL.soft = .5; TL.mvOn('f_pk6', h, () => { TL.halt = 1; TL.sweep('scrap'); TL.after(.5, () => TL.ask('b')); }); },
    chose2(id, h) { TL.after(1.8, () => TL.mvOn('f_cb6', W.hero, r => TL.done(r))); },
    bossIn(h) { TL.lullOn(); TL.gather(h, q => { TL.rumble(q.x + 13, q.z - 2.4, q.x + 6, q.z - 2.8, r => TL.mvOn('boss6', r, u => { TL.halt = 0; const c = TL.cast.ind; GM.enter(u); if (c) { c.fix = 1; c.tx = W.arena.x + 1.2; c.tz = W.arena.z - 4; c.sp = 8; } })); }, 1); },
    bossOn(A) {
      const b = GM.bosses[0], c = TL.cast.ind, B0 = TL.base; if (c) { b.x = c.x; b.z = c.z; b.cool = 1; } b.res = DB.rule.tale.resB; b.sw = DB.rule.tale.first; b.an.skin = 'f'; delete TL.cast.ind; TL.write('t6_p6b'); TL.off6(); TL.tied = 0; TL.bs = { s: 0, ok: 0, gt: -1, t: 0, rn: 0 }; b.st1 = 1; for (const k in TL.dl) delete TL.dl[k]; for (let i = 0; i < 8; i++) { const a = .3 + i / 8 * TAU; put6('lp' + i, 'v6dng', A.x + Math.cos(a) * (A.r + 2.4), A.z + Math.sin(a) * (A.r + 2), 2.7, { h: 0, up: W.t + i * .08 }); } Object.assign(B0, { x: A.x, z: A.z - A.r - 3.4, r: 3, up: Math.min(B0.up || 0, W.t - 5), ns: 1 }); W.clr.push({ x: A.x, z: A.z - A.r, r: 9 });
      // 청이와 심 봉사는 양쪽 섬에, 손님들은 마당 둘레에 앉는다. 고래 길에서는 고래가 담 너머에서 본다
      const K = TL.kidFree(), at = (k, x, z) => Object.assign(K[k], { x, z, gx: x, gz: z, by: 0, gy: 0, y: 0 }); at('bro', A.x - A.r * .82, A.z - A.r * .74); at('sis', A.x + A.r * .82, A.z - A.r * .74); K.bro.f = 1; K.sis.f = -1; const G = TL.gs6 || [0, 3, 7, 9]; for (let i = 0; i < 6; i++) { const a = [2.75, .4, 3.35, -.2, 2.2, .95][i], x = A.x + Math.cos(a) * (A.r + 1.5), z = A.z + Math.sin(a) * (A.r + 1.3); put6('sg' + i, 'sgn' + (G[i] === undefined ? (G[0] + i) % 10 : G[i]), x, z, 2.5, { f: x < A.x ? 1 : -1, up: W.t + .3 + i * .12 }); put6('bk' + i, 'v6buk', x + (x < A.x ? 1.1 : -1.1), z + .4, 1.4, { h: 0, up: W.t + .4 + i * .12 }); W.clr.push({ x, z, r: 2 }); } if (TL.path.a === 'mine') { Object.assign(B0, { x: A.x - 3.4 }); put6('gor', 'v6goh', A.x + 5.6, A.z - A.r - 1, 6, { h: 5.4, w: 0, up: W.t + .5 }); }
      TL.sh6 = [A.z - A.r * .78, .7]; night6('#a6a2e2', .28); TL.stage(0, b, A);
    },
    stage(n, b, A) {
      A = A || W.arena; Object.assign(TL.bs, { s: n, ok: 0, gt: -1, hint: 0, t: 0, re: 2, w: 1.4, rn: 0 }); b.inv = 0; b.lo = Math.round(b.mhp * TL.LO[n]); if (n) { TL.stormEnd(1); TL.dq = []; } b.sw = n ? 4 : 3; GM.log.push([Math.round(GM.T + GM.bossT), '보스 ' + (n + 1) + '단계']); GM.tell('stage', n); TL.gid6 = TL.arm6 = TL.bub6 = null; if (TL.dro6) { TL.dro6 = null; W.hero.y = 0; } if (!n) TL.after(1.2, () => GM.tell('teach', 'b0'));
      if (n === 1) { TL.bs.w = 2.4; TL.after(.6, () => { TL.dkT = 1; TL.dkC = .05; TL.dkV = 2; TL.wpop('w_쏴아', A.x, A.z, 3, 3); sfx('gust'); sfx('wave'); TL.after(1.2, () => GM.tell('teach', 'b1')); }); } if (n === 2) { TL.dkT = 0; TL.hid6 = null; night6('#b6b0ea', .18); }
    },
    // 지금 북을 칠 때인가. 노래가 나오면 노래의 북과 같은 박자에, 노래가 없으면 1.2초마다 친다
    drum6(B, dt) { const q = typeof OST !== 'undefined' && OST.beat('s57c', 4); B.dr = (B.dr === undefined ? .4 : B.dr) - dt; if (q) { const on = q.n !== B.dq && q.t < .3; B.dq = q.n; if (on) B.dr = 1.2; return on; } if (B.dr > 0) return false; B.dr = 1.2; return true; },
    rise7(b) { b.hid = 0; b.off = b.soft = 0; b.st = 'move'; b.y = 0; },
    // 1단계. 내 꽃(고래) 돌려줘: 4장에서 배운 것을 세 번 쓴다
    giveBack(dt, h, b, B, A) {
      const mine = TL.path.a === 'mine', gate = B.gt >= 0, good = text => { B.rn++; TL.stormEnd(1); cancel(b); b.jump = b.dash = null; b.y = 0; happy(h); vo('indang', 'bk0', 2, b); if (B.rn > 2) return TL.crack(b, text, 'spin'); if (gate) B.gt = Math.min(B.gt, 4); const i = b.inv; b.inv = 0; TL.hurt(b, .04); TL.fall(b, 2.8, B.rn > 1 ? '한 번만 더!' : '잘한다! 두 번 더!'); b.inv = i; B.w = 3.2; TL.after(.6, () => vo('indang', 'off6', 1.6, b)); };
      if (!mine) { const G = TL.gid6; if (G && G.dn) return; if (!G) { if (b.st === 'stun' || b.run || b.jump || b.dash || TL.st) return; if ((B.w -= dt * (gate ? 2 : 1)) <= 0) TL.gid6On(b, { art: 'v6gidG' }); return; } b.cool = Math.max(b.cool, .4); b.hold = .2; { const k = Math.min(1, dt * 1.8); b.x += (A.x - b.x) * k; b.z += (A.z - A.r * .58 - b.z) * k; } if ((B.td = (B.td === undefined ? 2.4 : B.td) - dt) <= 0) { B.td = 3.4; TL.zone(b, '솟구치는 물기둥', { sh: 'circle', r: 1.35, warn: 1.25, fx: 'spout6', fs: 1.1 }, h.x + h.vx * .5, h.z + h.vz * .5); play(b.an, 'roar', 1, .1, 1); } if (TL.gidStep(dt, h, '인당수', '졸졸 따라오는 물줄기')) { TL.gidEnd(); good('물줄기가 꽁꽁 꼬였다!'); } else if (G.t > 26) { TL.gid6 = TL.arm6 = null; B.w = 2; } return; }
      if (!TL.bub6 && !TL.dro6) { if (b.st === 'stun' || TL.st) return; if ((B.w -= dt * (gate ? 2 : 1)) <= 0) TL.bubOn(); return; } if (TL.dro6 && !b.run && !b.dash && !b.jump) { b.hold = .2; b.cool = Math.max(b.cool, .8); } const q = TL.bubStep(dt, h, b); if (q === 2) good('쿵! 정수리에 내려앉았다!'); if (q === 3) { B.w = 1; W.msg = { text: '빗나갔다! 떠오르면 인당수 위로 가서 쿵!', t: 2.4 }; }
    },
    // 2단계. 깜깜한 밤: 손님들의 북소리가 마당을 비춘다. 심 봉사가 외치는 쪽으로 가서 숨은 인당수를 찾는다
    darkStep(dt, h, b, B, A) {
      if (TL.drum6(B, dt)) { B.di = ((B.di || 0) + 1) % 6; for (const i of [B.di, (B.di + 3) % 6]) { const g = TL.dl['bk' + i]; if (!g) continue; g.ht = W.t + .3; ping6(g.x, g.z, 10.5, 2.7, { q: 0 }); if (i === B.di) TL.wpop('w_둥', g.x, g.z, 1.6, 2); } sfx('drum'); } if ((B.hp6 = (B.hp6 || 0) - dt) <= 0) { B.hp6 = 1.5; ping6(h.x, h.z, 5.4, 1.5, { q: 1 }); }
      const H = TL.hid6; if (!H) { if (b.st === 'stun') { B.w = Math.max(B.w, 1); return; } if (b.run || b.jump || b.dash || TL.st) return; if ((B.w -= dt * (B.gt >= 0 ? 2 : 1)) > 0) return; cancel(b); b.st = 'act'; b.off = b.soft = 1; b.vx = b.vz = 0; play(b.an, 'hide', 1, .08, 1); sfx('jar'); let k, x, z; const L = ['l', 'r', 'u', 'd'].filter(q => q !== B.lk).sort(() => rr() - .5); for (k of L) { x = h.x + (k === 'l' ? -6 : k === 'r' ? 6 : 0); z = h.z + (k === 'u' ? -5 : k === 'd' ? 5 : 0); if (hyp(x - A.x, z - A.z) < A.r - 2.4) break; } if (hyp(x - A.x, z - A.z) > A.r - 2) { const d = hyp(x - A.x, z - A.z), r = A.r - 2.4; x = A.x + (x - A.x) / d * r; z = A.z + (z - A.z) / d * r; } B.lk = k; TL.hid6 = { x, z, t: 0, on: 0, p: .2, k }; return; }
      H.t += dt; b.st = 'act'; b.vx = b.vz = 0; if (H.t > .7 && !b.hid) { b.hid = 1; fx('wavehit', b.x, 0, b.z, { s: 1.8 }); sfx('splash'); b.x = H.x; b.z = H.z; } if (!b.hid) return; if (H.t > 1 && !H.say) { H.say = 1; const dx = H.x - h.x, dz = H.z - h.z, k = Math.abs(dx) > Math.abs(dz) * 1.1 ? dx < 0 ? 'l' : 'r' : dz < 0 ? 'u' : 'd'; vo('sim', 'd' + k + '1', 2.4, TL.roleAt('sim')); H.dir = k; }
      if ((H.p -= dt) <= 0) { H.p = 1.1; ping6(H.x, H.z, 4, 1.5, { me: 1 }); fx('ripple', H.x, 0, H.z, { s: 1.4 }); TL.wpop('w_꿀꺽', H.x, H.z, 1.2, .6); sfx('gulp'); }
      if (H.t > 3 && (H.at = (H.at === undefined ? 1 : H.at) - dt) <= 0) { H.at = 2.6; TL.zone(b, '솟구치는 물기둥', { sh: 'circle', r: 1.4, warn: 1.2, fx: 'spout6', fs: 1.1 }, h.x + h.vx * .5, h.z + h.vz * .5); } H.on = hyp(h.x - H.x, h.z - H.z) < 2.3 ? H.on + dt : Math.max(0, H.on - dt * 2); if (H.on < .7 && H.t < 14) return;
      const ok = H.on >= .7; TL.hid6 = null; TL.rise7(b); b.x = H.x; b.z = H.z; fx('splash6', b.x, 0, b.z, { s: 2.4 }); fx('spout6', b.x, 0, b.z, { s: 1.2 }); sfx('splash'); play(b.an, 'hi', 1, .05, 1); B.w = 3; if (!ok) return; GM.did.gwi6 = (GM.did.gwi6 || 0) + 1; vo('indang', 'bk1', 2, b); for (const z of W.zones) if (z.own === b) z.dead = 1; B.rn++; if (B.rn > 2) return TL.crack(b, '소리로 다 보인다! 인당수가 벌러덩', 'ear'); const i = b.inv; b.inv = 0; TL.hurt(b, .04); TL.fall(b, 2.8, B.rn > 1 ? '또 찾았다! 한 번만 더!' : '찾았다! 두 번 더!'); b.inv = i; if (B.gt >= 0) B.gt = Math.min(B.gt, 4);
    },
    boss(dt) {
      const A = W.arena, b = GM.bosses[0], B = TL.bs, h = W.hero; TL.tick(dt, h); if (!B || !b || !A || b.dead) return; if (TL.mv) { TL.mvStep(dt, h); return; } B.t += dt; TL.tough(dt, b); TL.line.k = Math.max(TL.line.k, Math.min(.97, 1 - b.hp / b.mhp)); if (!B.say) TL.sh6 = [A.z - A.r * .78 + Math.sin(W.t * .9) * .6, .7]; if (B.say) return TL.sayStep(dt, b, A);
      if (b.hp <= b.lo + .5) { if (B.ok && B.s < 2) return TL.stage(B.s + 1, b, A); if (B.gt < 0 && b.st !== 'stun') { if (B.s === 2) return TL.sayOn(b, A); B.gt = 0; b.inv = 1; b.open = null; TL.duo('gate' + (B.s + 1), b); GM.tell('gate', B.s); GM.log.push([Math.round(GM.T + GM.bossT), '버티기 ' + (B.s + 1)]); } }
      if (!B.s && !B.ok) TL.giveBack(dt, h, b, B, A); if (B.s === 1 && !B.ok) TL.darkStep(dt, h, b, B, A); if (TL.bs !== B || B.say) return;
      if (!TL.hid6 && !TL.dro6 && !(TL.gid6 && !TL.gid6.dn)) TL.stormy(b, dt, TL.BST[B.s]); if (B.gt >= 0) { B.gt += dt; if (B.gt > 5 && !B.hint) { B.hint = 1; TL.say('mom', B.s ? 'g2' : TL.path.a === 'mine' ? 'g1_m' : 'g1_r', { pri: 3, sec: 4 }); } if (B.gt > 34 && b.st === 'move' && !b.run && !b.jump && !b.dash) { vo('indang', 'tire', 2.4, b); GM.did.tired = (GM.did.tired || 0) + 1; return TL.crack(b, '인당수가 제풀에 지쳤다', 'tire'); } } b.mad = b.ph > 0 || b.rage > 0 || B.gt >= 0 ? 1 : 0;
    },
    crack(b, text, how) { const B = TL.bs, gated = B.gt >= 0; b.inv = 0; if (how !== 'tire') GM.did.trick = (GM.did.trick || 0) + 1; B.ok = 1; B.gt = -1; B.hint = 0; TL.hid6 = null; if (gated) TL.stage(B.s + 1, b, W.arena); TL.hurt(b, .08); TL.fall(b, 4.6, text); },
    // 몰아치기: 물기둥 넷, 마당을 쓸고 가는 물마루
    st_spout6(dt, h, S, e) { if (S.i >= S.n) return S.in ? TL.stormEnd() : (S.in = 1, S.w = 1, 0); const w = TL.lead(1.15, 1.45), n = 4, a0 = rr() * TAU; for (let i = 0; i < n; i++) { const a = a0 + i / (n - 1) * TAU, d = i ? 3.8 : 0; TL.zone(e, '솟구치는 물기둥', { sh: 'circle', r: 1.45, warn: w + i * .06, fx: 'spout6', fs: 1.1 }, h.x + h.vx * w * .35 + Math.cos(a) * d, h.z + h.vz * w * .35 + Math.sin(a) * d * .9); } play(e.an, 'roar', 1, .08, 1); sfx('wave'); S.i++; S.w = w * .95; },
    st_wave6(dt, h, S, e) { if (S.i >= Math.min(4, S.n)) return S.in ? TL.stormEnd() : (S.in = 1, S.w = 1, 0); const A = W.arena, w = TL.lead(1.3, 2.2), g = S.i % 2 ? 1 : 0, x0 = S.x0 === undefined ? S.x0 = h.x : S.x0; for (let k = -4; k <= 4; k++) { if ((k + g) % 2) continue; const x = x0 + k * 3.3; if (A && Math.abs(x - A.x) > A.r) continue; TL.zone(e, '마당을 쓰는 물마루', { sh: 'line', len: A ? A.r * 2.1 : 20, hw: 1.45, warn: w, act: .16, fx: 'wavehit', fs: 1.2 }, x, A ? A.z - A.r * 1.05 : h.z - 10, { dir: Math.PI / 2 }); } TL.after(w, () => { if (TL.st) for (let k = -4; k <= 4; k++) if (!((k + g) % 2)) for (let i = 0; i < 3; i++) TL.after(i * .07, () => fx('wavehit', x0 + k * 3.3, 0, (A ? A.z : h.z) - 5 + i * 5, { s: .9 })); sfx('wave'); }); play(e.an, 'roar', 1, .08, 1); S.i++; S.w = w + .25; },

    // ── 3단계의 끝: 때리지 않는다. 밀려오면 물러서고, 빠지면 따라간다. 세 번이면 얼굴 앞이다
    sayOn(b, A) {
      const B = TL.bs; TL.stormEnd(1); cancel(b); b.jump = null; b.dash = null; b.y = 0; b.st = 'act'; b.inv = 1; b.open = null; b.mood = 'w'; play(b.an, 'cry', .8, .1, 1); for (const z of W.zones) if (z.own === b) z.dead = 1; W.shots.length = 0; for (const g of W.gims) g.done = 1; for (const e of W.en) if (e !== b && !e.dead) e.dead = { t: 0, m: 'page', d: hyp(e.x - b.x, e.z - b.z) * .04, ra: Math.atan2(e.z - b.z, e.x - b.x) };
      SK.clear(); GM.pullAll(); TL.duo('say', b); const D = Math.max(0, TL.dq[TL.dq.length - 1].t) + 2.4; W.soft = GM.df.more ? 0 : 1; B.pr = 1; B.gt = 0; const top = A.z - A.r * .62; B.say = { t: -D, n: 0, st: 'low', w: .4, end: 0, top, z: A.z - A.r * .1, L: [A.z + 1.6, A.z - 1.2, A.z - 3.8].map(z => Math.max(z, top + 3.4)) }; B.say.z0 = Math.min(A.z + 1.6, A.z + A.r * .2); TL.after(D * .6, () => GM.tell('teach', 'b2')); GM.tell('gate', 2); GM.log.push([Math.round(GM.T + GM.bossT), '파도 놀이']);
    },
    sayStep(dt, b, A) {
      const B = TL.bs, S = B.say, h = W.hero; S.t += dt; b.st = 'act'; b.vx = b.vz = 0; { const dx = A.x - b.x, dz = S.top - b.z; b.x += dx * Math.min(1, dt * 1.6); b.z += dz * Math.min(1, dt * 1.6); } if (S.end) return TL.sayEnd(dt, b, S); TL.sh6 = [S.z, 1]; if (S.t < 0) { h.inv = Math.max(h.inv, .1); S.z += (S.L[0] - S.z) * Math.min(1, dt * .8); if (h.z < S.z + .8) h.z += 5 * dt; return; } if (!S.hi) { S.hi = 1; W.msg = { text: '때리지 말고, 물결이랑 놀자! 밀려오면 뒤로, 빠지면 앞으로', t: 3.6, good: 1 }; sfx('wish'); }
      // 앉은 물 → 밀려옴 → 멈춤 → 빠짐(따라가기)
      const base = S.L[S.n], hi = base + 3.5, lo = S.n < 2 ? S.L[S.n + 1] : S.top + 1.9; S.w -= dt; h.inv = Math.max(h.inv, .1);
      if (S.st === 'low') { S.z += (base - S.z) * Math.min(1, dt * 3); if (S.w <= 0) { S.st = 'in'; S.w = 1.7; S.wet = 0; TL.voice('kid', 'wv1', 1.6, h); sfx('wave'); play(b.an, 'atk', .7, .1, 1); } }
      else if (S.st === 'in') { const u = 1 - clamp(S.w / 1.7, 0, 1); S.z = lerp(base, hi, u < .3 ? 0 : (u - .3) / .7); if (S.w <= 0) { S.st = 'top'; S.w = .55; } }
      else if (S.st === 'top') { if (S.w <= 0) { S.st = 'out'; S.w = 2.7; TL.voice('kid', 'wv2', 1.6, h); sfx('flow'); play(b.an, 'hi', .8, .15, 1); } }
      else if (S.st === 'out') { S.z = lerp(hi, lo, 1 - clamp(S.w / 2.4, 0, 1)); if (S.w <= -.35) { if (h.z < lo + 2.5) { S.n++; S.ok = W.t; happy(h, 'j', 2); sfx('win1'); fx('goldwave', h.x, 0, h.z, { s: .7 }); GM.did.pad6 = (GM.did.pad6 || 0) + 1; b.mood = S.n > 1 ? 'j' : 'l'; play(b.an, 'hi', 1, .1, 1); TL.after(.3, () => vo('indang', 'wv3', 1.6, b)); if (S.n > 2) { S.end = 1e-6; W.soft = 0; for (const z of W.zones) z.dead = 1; W.shots.length = 0; TL.write('t6_p6c', { mend: 1 }); TL.line.k = 1; sfx('inkfix'); GM.did.wav6 = 1; return; } S.st = 'low'; S.w = 1.1; } else { S.st = 'low'; S.w = 1; W.msg = { text: '물이 빠질 때, 하얀 선을 바짝 따라가자!', t: 2.2 }; } } }
      if (!S.wet && (S.st === 'in' || S.st === 'top') && h.z < S.z - .35) { S.wet = 1; fx('splash6', h.x, 0, h.z, { s: 1.2 }); sfx('splash'); vo('indang', 'wvx', 1.6, b); h.vz = 9; h.kz = 9; S.st = 'low'; S.w = 1.3; } if (h.z < S.z - .2) h.z += Math.min(8 * dt, S.z - .2 - h.z);
    },
    sayEnd(dt, b, S) {
      const h = W.hero, was = S.end, at = t => was < t && S.end >= t, K = TL.kids, mine = TL.path.a === 'mine', A = W.arena, D = TL.dl; S.end += dt; h.inv = Math.max(h.inv, 1); if (was <= 1e-6) { GM.did.said = 1; sfx('wish'); b.mood = 'o'; play(b.an, 'idle', 1, .2); S.z1 = S.z; night6('#ffe4cc', 0); }
      // 말의 때를 줄마다 잰다
      if (!S.T) { let t = 1.2; S.T = []; const add = (id, F) => { TL.talkOf(id).L.forEach((q, i) => { S.T.push([t, q, F && F[i]]); t += q.sec + .35; }); t += .5; }; add('fin', { 1: () => happy(h, 'j', 2), 2: () => { b.mood = 'w'; }, 4: () => { punch(h.an, 9, 0); happy(h, 'j', 3); play(b.an, 'idle', 1, .2); }, 5: () => { b.mood = 'b'; play(b.an, 'hi', 1, .1, 1); } }); S.s1 = t; add(mine ? 'fin2_m' : 'fin2_r', { 0: () => { TL.kidGo('sis', b.x + 2.4, S.top + 2.8, 6); }, 1: () => { if (!mine) b.mood = 'o'; }, 3: () => { b.mood = 'j'; b.an.skin = 'g'; fx('lotpop', b.x, b.s * .8, b.z, { s: 1.6 }); play(b.an, 'take', 1, .1, 1); } }); S.s2 = t; }
      for (const q of S.T) if (at(q[0])) { TL.utter(q[1], q[1].who === 'indang' ? b : null, h); if (q[2]) q[2](); } if (at(S.s1 + .2)) { put6('bsr', 'bsrB', A.x - 5.4, S.top + 3.2, 3, { f: 1 }); fx('sparkup', b.x, .4, S.top + 2, { s: 1 }); const x = b.x + .8, z = S.top + 1.9; TL.after(2, () => { fx('lotpop', x, 0, z, { s: 1.4 }); fx('ripple', x, 0, z, { s: 2 }); sfx('plop'); }); } TL.sh6 = [S.z + Math.sin(W.t * 1.2) * .3 - Math.max(0, S.end - S.s2) * 2.2, clamp(1 - (S.end - S.s2 - 2) / 3, 0, 1)];
      if (at(S.s2)) { GM.tell('voice', { who: 'gran', text: TL.words('tlz')[0], t: 4.2, rd: 'gm' }); sfx('page'); TL.sayT = W.t + 4.2; play(b.an, 'hi', 1, .1, 1); } if (S.end > S.s2 + 1) { b.z -= dt * 2.4; b.fade = 1; } if (at(S.s2 + 3.4)) { b.hid = 1; } if (at(S.s2 + 4.6)) { TL.voice('kid', 'fg1', 2.6, h); happy(h, 's', 2.4); } if (S.end < S.s2 + 7.4) return;
      const x = b.x, z = b.z; b.d = Object.assign({}, b.d, { dieFx: 'sparkup' }); b.inv = 0; b.lo = 0; b.hp = 0; kill(b, 0, 1, 0); b.gone = 1; fx('confetti', h.x, 0, h.z - 2);
    },
    // 보스 때의 알림과 가야 할 곳
    trickB6(B) { if (B.say) return B.say.t > 0 && !B.say.end ? { id: 'b2', o: B.say } : null; if (B.ok) return null; if (!B.s) return TL.gid6 && !TL.gid6.dn ? { id: 'b0', o: TL.gid6 } : TL.bub6 ? { id: 'b0', o: TL.bub6 } : null; return B.s === 1 && TL.hid6 && TL.hid6.say ? { id: 'b1', o: TL.hid6 } : null; },
    markB6(L, J) { if (TL.gid6 && !TL.gid6.dn) L.push([TL.gate6(TL.gid6), 'v6gidG', J, 1]); if (TL.bub6) for (const o of TL.bub6.L) if (!o.dn) L.push([o, 'v6bub', J, .5]); if (TL.hid6) L.push([TL.hid6, 'v6ring', J, .5]); },
    goalB6(h, B) {
      const b = GM.bosses[0], S = B.say; if (S) { if (S.t < 0 || S.end) return null; const z = S.st === 'in' || S.st === 'top' ? S.L[S.n] + 5.2 : S.st === 'out' ? S.z + .9 : S.z + 2.2; return { x: h.x, z, r: .15, w: 6 }; } if (B.ok) return null; if (TL.gid6 && !TL.gid6.dn) return TL.weave6(h, TL.gid6); if (TL.dro6) return { x: b.x, z: b.z, r: .2, w: 5 }; if (TL.bub6) { const o = near(TL.bub6.L.filter(q => !q.dn), h); return o && { x: o.x, z: o.z, r: .3, w: 3 }; } if (TL.hid6 && b.hid) return { x: TL.hid6.x, z: TL.hid6.z, r: .4, w: 3 }; return null;
    },
    drawC6(t, g) {
      const { h, flat, ring, dots, JD, chev } = g, B = TL.bs, A = W.arena; if (TL.hid6 && B && GM.bosses[0] && GM.bosses[0].hid) { const G = TL.hid6; for (let i = 0; i < 6; i++) { const k = (t * 3 + i * .37) % 1, a = i * 1.7; flat('orb', G.x + Math.cos(a) * .8, G.z + Math.sin(a) * .6, .2 + k * .4, .2 + k * .4, { a: 1 - k, kp: 1 }); } if (hyp(h.x - G.x, h.z - G.z) < 2.3) dots(G.x, G.z, 2.1, clamp(G.on / .7, 0, 1), [.62, .95, 1]); if (G.dir && G.t < 6) { const v = { l: [-1, 0], r: [1, 0], u: [0, -1], d: [0, 1] }[G.dir], y = U(.8); for (let i = 0; i < 3; i++) put('top', 'chev', h.x + v[0] * (1.7 + i * .8 + (t * 1.5 % 1) * .4), y[0], h.z + v[1] * (1.7 + i * .8 + (t * 1.5 % 1) * .4) + y[1], 1, 1, { m: 2, rot: v[0] < 0 ? Math.PI : v[0] > 0 ? 0 : v[1] < 0 ? -Math.PI / 2 : Math.PI / 2, c: JD, a: 1 - i * .25 }); } }
      const S = B && B.say; if (S && !S.end && S.t > -1 && A) { const w = A.r * 2; for (let i = 0; i < 26; i++) { const x = A.x - A.r + i / 25 * w, z = S.z + Math.sin(i * .9 + t * 2) * .16; if (hyp(x - A.x, z - A.z) < A.r + .4) flat('disc', x, z, .62, .34, { c: [1, 1, 1], a: .95 }); } const dn = S.st === 'in' || S.st === 'top', up = S.st === 'out', q = U(h.d.size * .4); if (dn || up) for (let i = 0; i < 3; i++) flat('v6hwa', h.x + 1.5, h.z + (dn ? 1 : -1) * (.6 + i * .95 + (t * 2 % 1) * .3), 1.15, 1.15, { rot: dn ? -Math.PI / 2 : Math.PI / 2, a: 1 - i * .25 }); if (dn) for (let i = 0; i < 9; i++) flat('chev', A.x - A.r * .8 + i * A.r * .2, S.L[S.n] + 3.5, .8, .8, { rot: -Math.PI / 2, c: [1, .5, .4], a: .6 }); for (let i = 0; i < 3; i++) { const y = U(h.d.size * 1.45); put('top', 'disc', h.x + (i - 1) * .42, y[0], h.z + y[1], .32, .32, { m: 2, c: i < S.n ? [1, .85, .35] : [.3, .26, .4], a: 1 }); } }
    },
  });
}
