// 동화 3편 「혹부리 영감」에서만 벌어지는 일. 첫 편의 틀(story.js 의 TL)에 갈아 끼울 것만 TALEX.t3 에 적는다. talks4.js 다음에 불러온다
// 새 놀이 일곱: 북 발판(덩 기덕 쿵), 워낭으로 꾀기, 소리를 담는 항아리, 따라 치는 자리, 빛나는 방석, 늦게 따라오는 나, 말할 사람 곁에 서 있기
{
  const T0 = Object.assign({}, TL), U = v => [v * Math.cos(VIEW.pitch), -v * Math.sin(VIEW.pitch)], pick = L => L[Math.floor(rr() * L.length)];
  // 장마다 서 있는 큰 물건: [그림, 크기, 아이에게서 떨어진 자리, 비워 둘 넓이, 곁의 두 사람 자리, 불빛]
  const BASE = { r1: ['norj', 6.4, 0, -4.6, 4.6], r2: ['dangs', 6.6, 0, -5, 5.2], r3: ['bukt', 4.8, -.4, -4.4, 4.4, [-3.7, 1.1], 1], r4r: ['bakj', 6.6, 3.6, -3.5, 4.4, [-4.7, 1.2]], r4m: ['norp', 6.6, 2.2, -4, 4.6, [-4.9, 1.1], 1], r5: ['gulb', 6.2, 1, -4.4, 4.4, [-4.3, 1.2]] };
  const NAMES = { suttak: 'suttak', jseung: 'jseung', sangs: 'sangs', ssh: 'ssh', mjudge: 'mjudge', echo3: 'echo3', hokK: 'hok', hokP: 'hok' }, RIGW = { suttak: 'suttak', grandpa: 'jseung', grandma: 'halm', sangs: 'sangs', ssh: 'ssh', mjudge: 'mjudge', echo3: 'echo3', hokK: 'hok' };
  // 쓰러지며 내는 소리. 넘치지 않게 가끔만 뜬다
  const DIEW = { mgong: '맹꽁', wnang: '딸랑', dadm: '또닥', janggu: '덩', pungg: '뎅그렁', gokk: '얼쑤', onggi: '쿵', ttara: '야호' };
  Object.assign(NEXTP, { r1: () => 'r2', r2: () => 'r3', r3: () => TL.path.a === 'mine' ? 'r4m' : 'r4r', r4r: () => 'r5', r4m: () => 'r5', r5: () => 'r6' });
  Object.assign(T0.GOART || TL.GOART, { r1: 'norj', r2: 'dangs', r3: 'bukt', r4r: 'bakj', r4m: 'norp', r5: 'gulb' });
  // 방해하러 굴러오는 혹
  DEF.enemies.hokP = Object.assign({}, DEF.enemies.echo3, { name: '방해하러 온 혹', rig: 'hokK', size: 2.9, r: .95 });

  // 책의 말이 아닌, 그 자리에 있는 이가 하는 한마디
  const vo = (who, id, sec, at) => { const L = TL.words(id); if (!L.length || !at) return 0; const text = pick(L); sec = TL.hear(text, sec); TL.sayT = W.t + sec; TL.sayP = 2; TL.spoke[who] = { t: W.t, d: sec }; GM.tell('voice', { who, text, t: sec, at }); return 1; };
  const cst = (k, rig, skin, x, z, s, o) => TL.cast[k] = Object.assign({ an: newAnim(rig, skin || '', 'idle'), x: o && o.tx !== undefined && Math.abs(x - W.hero.x) > 10 ? TL.hurry1(x, TL.inX(x), o) : x, z, s, sp: 6 }, o);
  // 장을 펼치거나 닫을 때 읽어 주는 글 한 대목. 언제, 어디서, 누가, 왜 왔는지를 말풍선이 뜨기 전에 먼저 알려 준다. by 가 me 면 내가 읽는다
  const read3 = (id, by, f) => { const t = TL.words(id)[0]; if (!t) return []; const s = 1.7 + t.length * .062; return [[s + .2, () => { TL.sayT = W.t + s; TL.sayP = 3; GM.tell('voice', { who: 'gran', text: t, t: s, rd: by || 'gm' }); sfx('page'); if (f) f(); }]]; };
  const act = (c, m, v, len) => { if (!c) return; c.pose = 1; play(c.an, m, v || 1, .08, 1); if (len) c.pt = W.t + len; };
  // 다른 인물이 서 있지 않은 가장 가까운 자리. 이야기를 나누러 다가오거나 싸움을 마친 큰 적이 남의 자리에 겹쳐 서지 않게
  const gap = (c, x, z) => {
    const K = TL.kids, h = W.hero, L = K && K.sis.x !== undefined && !(K.sis.y > 2) ? [K.bro, K.sis] : []; for (const k in TL.dl) if (/^(vil|bak|kb|kb2|tgv)$/.test(k)) L.push(TL.dl[k]);
    for (const k in TL.cast) { const o = TL.cast[k]; if (o !== c && !o.hid) L.push(o.tx !== undefined ? { x: o.tx, z: o.tz } : o); } const bad = x => Math.abs(x - h.x) < 3 && Math.abs(z - h.z) < 1.6 || L.some(o => Math.abs(o.x - x) < 2.3 && Math.abs(o.z - z) < 1.5);
    if (!bad(x)) return x; for (let d = .5; d < 9; d += .5) for (const s of [1, -1]) if (!bad(x + s * d)) return x + s * d; return x;
  };
  const stepOff = c => { const x = gap(c, c.x, c.z); if (x !== c.x) { c.tx = x; c.tz = c.z; c.sp = 6; } };
  const free = c => { if (c) { c.pose = 0; c.pt = 0; } };
  const quake = (n, gap) => { for (let i = 0; i < n; i++) TL.after(i * (gap || .42), () => { sfx('bong'); fxShake = Math.max(fxShake, .16 + i * .05); }); };
  const mob = (x, z, r, f) => { for (const e of [...W.en]) if (!e.big && !e.dead && hyp(e.x - x, e.z - z) < r) f(e); };
  const near = (L, h) => L.slice().sort((a, b) => hyp(a.x - h.x, a.z - h.z) - hyp(b.x - h.x, b.z - h.z))[0];
  // 큰 놀이가 한 번 통했을 때의 차례는 모두 같다: 체력 바닥을 낮추고, 아프게 하고, 빈틈을 연다
  const won = (R, e, len, text) => { const T = DB.rule.tale; R.got++; R.hit = len || T.open; e.lo = R.got >= R.need ? 1 : Math.max(1, Math.round(e.mhp * (R.need > 2 ? 1 - R.got / 3.4 : .2))); TL.hurt(e, .1); TL.fall(e, R.hit, text); GM.did.bait = (GM.did.bait || 0) + 1; };
  // 빈틈이 끝나는 때. 다 통했으면 1, 아직이면 0, 빈틈이 남았으면 -1
  const rest = (R, e, dt) => { const last = R.got >= R.need; if (last && e.hp <= e.lo && !R.em) { R.em = 1; R.hit = Math.min(R.hit, .7); GM.spill(e.x, e.z, DB.rule.hunt.cap * .5); } if ((R.hit -= dt) > 0) return -1; R.hit = 0; if (last) { TL.prize(e); return 1; } TL.floor(R); R.t = 0; return 0; };
  const giveP = id => { const K = GM.o && GM.o.knew; if (!GM.book || GM.night) return; if (K && !canUse(id)) { GM.o.open = [...(GM.o.open || []), id]; GM.tell('got', id); } SK.add(id); MEET.saw(id); };

  TALEX.t3 = {
    WN: { mom: 'nor', bro: 'nor', sis: 'ppul', tiger: 'suttak' }, noSeal: 0, trkArt: 'print', SFX: { growl: 'drum', growl_s: 'ttuk' }, MSGT: '헉헉, 지쳤다. 지금 북을 밟자!',
    RT: { kka: '풍경 물고기가 도와주러 왔다!', kkb: '심술 난 풍경 물고기다! 비켜서자', fence: '양쪽에서 몰려온다! 반딧불이 길로 빠져나가자', cart: '소리 궤를 멘 행렬이다. 쫓아가자!', tora: '혹이 방해하러 굴러온다!' }, SING: ['덩더꿍덩더꿍~', '손 놓지 마!', '빙글빙글~'], CART: ['소리 궤를 잡았다! 보물 궤다', '소리 궤 행렬이 가 버렸다'], FLOCK: 'pungg', FLKN: '심술 난 풍경 물고기', PEST: ['hokP', '방해하러 온 혹'], FOE: '혹이',
    RUSH: { r1: '맹꽁이가 떼로 뛰어온다!', r2: '워낭이 떼로 굴러온다!', r3: '고깔 깨비가 떼로 몰려온다!', r4r: '고깔 깨비가 떼로 몰려온다!', r4m: '맹꽁이가 떼로 뛰어온다!', r5: '따라쟁이가 떼로 따라온다!' }, LO: [.72, .42, .02], GATE: ['버티고 섰다! 북을 차례로 밟자!', '버티고 섰다! 소리가 담긴 항아리로!', ''], USE: ['북 발판', '소리 항아리', '참말'], BST: ['mask3', 'again3', 'loud3'],
    pads: [], padI: 0, padT: 0, padW: 0, padN: 0, bells: [], pots: [], potT: 0, ecs: [], cus: [], rocks: [], trl: [], trT: 0, snds: [], wps: [], wpT: 0, sky3: null, skA: null, hae: null, base: null,

    // ── 장을 펼칠 때
    props(id, h, first) {
      const P = TL.P, n = P.no, B = BASE[id]; Object.assign(TL, { pads: [], padI: 0, padT: 0, padW: 0, bells: [], pots: [], potT: 0, ecs: [], cus: [], rocks: [], trl: [], trT: 0, snds: [], wps: [], sky3: null, skA: null, hae: null, base: null });
      TL.mom = n < 3 ? Object.assign(TL.mom || { x: h.x - 1.6, z: h.z - .3, f: 1, hop: 0 }, { era: 0, stay: 0, go: null, took: 0, hid: 0, art: 'nor', s: 2.7 }) : null; if (B) TL.put1('base', h, B[2], B[3], B[4]).id = id; const b = TL.base, D = TL.dl, up = Math.max(W.t, TL.rise + .5), folk = (k, art, dx, dz, s, f) => { D[k] = { art, x: b.x + dx, z: b.z + dz, s, up, f: f || 1, h: s, w: .7 }; };
      if (id === 'r1') { folk('vil', 'vil', 7, 2, 3.3, -1); folk('bmb', 'heap', 4.1, .7, 1.7); folk('bmc', 'chest', 2.7, 1.1, 1.5); W.clr.push({ x: b.x + 7, z: b.z + 2.6, r: 2.6 }, { x: b.x + 3.4, z: b.z + 1.6, r: 2.4 }); }
      if (id === 'r2') { for (const [k, rig, dx, s] of [['js', 'grandpa', -3.3, 5.4], ['hm', 'grandma', 3.3, 5]]) { const c = cst(k, rig, '', b.x + dx, b.z + 1.3, s); TL.stone(c, dx < 0 ? 1 : -1); W.clr.push({ x: c.x, z: c.z + .6, r: 2.8 }); } }
      if (id === 'r3') { cst('sz', 'sangs', '', b.x + 4, b.z + 1.5, 4.5); cst('hk', 'hokK', '', b.x + .3, b.z + 2, 2.3); folk('kb', 'kbJ', 6.3, .4, 2.5, -1); folk('kb2', 'kbK', -6.7, .5, 2.4); W.clr.push({ x: b.x + 5, z: b.z + 1.8, r: 3 }, { x: b.x + 1, z: b.z + 5.4, r: 3.4 }, { x: b.x + 5.6, z: b.z + 5, r: 2.6 }, { x: b.x + 9.4, z: b.z + 2.8, r: 3.6 }); }
      if (id === 'r4r') { folk('bak', 'bakT', -1, 1.9, 2.9); W.clr.push({ x: b.x - 1, z: b.z + 3.4, r: 3 }, { x: b.x + 4.4, z: b.z + 3.4, r: 2.8 }); }
      if (id === 'r5') W.clr.push({ x: b.x + .5, z: b.z + 4.6, r: 3.4 }, { x: b.x + 5, z: b.z + 3, r: 2.8 });
      if (id === 'r4m') { cst('mj', 'mjudge', '', b.x + 3.9, b.z + 2, 4.2); cst('st', 'suttak', '', b.x - .2, b.z + 1.5, 3); cst('hk', 'hokK', '', b.x + 7, b.z + 3, 2.3); folk('vil', 'vil', -8.4, 1.6, 3); folk('bak', 'bak', 9.6, .6, 2.9, -1); W.clr.push({ x: b.x + 9.6, z: b.z + 1.3, r: 2.4 }, { x: b.x + 4, z: b.z + 2.6, r: 3 }, { x: b.x - 8.4, z: b.z + 2.4, r: 2.6 }, { x: b.x + 7.4, z: b.z + 4, r: 2.8 }, { x: b.x + .6, z: b.z + 5.4, r: 3 }); if (GM.o && GM.o.guest || rr() < .4) { folk('tgv', 'tgG', -12.6, 2, 3.6); W.clr.push({ x: b.x - 12.6, z: b.z + 2.8, r: 2.8 }); } }
      if (n > 2) TL.home(h);
    },
    // 지금 들리는 영감의 노래는 몇 겹인가(sound.js): 1장은 바람 소리뿐이다가 소리를 찾을 때마다 한 겹씩 는다
    songN() { const n = TL.P ? TL.P.no : 1, B = TL.bs, S = B && B.say; if (GM.st === 'clear') return 5; if (S) return S.end ? 5 : 2 + Math.min(2, S.n || 0); return n === 1 ? TL.hae ? 2 : TL.ei > 0 ? 1 : 0 : n === 2 ? 2 : n === 5 ? 2 : n === 6 ? 3 : 3; },
    // 눈을 뜨기 전의 장승: 나무처럼 꼼짝하지 않는다
    stone(c, f) { c.pose = 1; c.still = 1; play(c.an, 'idle', .02, 0, 1); c.an.ft = f; c.face = 'n'; },
    // 큰 물건 곁의 두 사람(3장부터. 1·2장은 노래 영감이 따라다닌다)
    home(h) { if (TL.P.no < 3) return; const B = TL.base && BASE[TL.base.id]; if (B && B[5]) TL.kidsOn('ground', TL.base.x + B[5][0], TL.base.z + B[5][1]); else TL.kidsOn('ground', h.x - 2.6, h.z - 1.2); const K = TL.kids; W.clr = W.clr.filter(q => q.k !== 'kids'); W.clr.push({ x: K.x - .4, z: K.z + 1, r: 2.9, k: 'kids' }); },
    near(h) { return TL.base || h; },
    kidsOn(at, x, z) { T0.kidsOn.call(TL, at, x, z); const K = TL.kids; Object.assign(K.bro, { art: 'nor', s: 2.7, dx: -1.15 }); Object.assign(K.sis, { art: 'ppul', s: 2.3, dx: .6, dz: .3 }); TL.kidStep(0); },
    beast(id, x, z, hp, quick, set) { TL.WN.tiger = NAMES[id] || 'suttak'; return T0.beast.call(TL, id, x, z, hp, quick, Object.assign({ res: DB.rule.tale[TL.P.no < 3 ? 'res' : 'res2'] }, set)); },
    bigs() { const b = TL.base; return b ? [[b, BASE[b.id][1]]] : []; },
    spot(d, from) { let b = null, v = -1e9; const no = [TL.base, ...TL.pads, ...TL.bells, ...TL.pots, ...TL.rocks].filter(Boolean); for (let i = 0; i < 6; i++) { const p = T0.spot.call(TL, d, from), s = Math.min(3.4, ...no.map(o => hyp(o.x - p[0], o.z - p[1]))) + rr() * .2 - (TL.covered(p[0], p[1]) ? 5 : 0); if (s > v) { v = s; b = p; } } return b; },
    castOf(w) { const c = TL.cast; return { suttak: c.st, jseung: c.js, halm: c.hm, sangs: c.sz, ssh: c.sh, mjudge: c.mj, hok: c.hk, echo3: c.ec }[w] || null; },
    utter(q, e, h, low) {
      const c = TL.castOf(q.who), own = e && e !== c && (NAMES[e.id] || (e.an && RIGW[e.an.rig])) === q.who; if (q.who === 'suttak' && /꼬끼오오/.test(q.text)) TL.cockCry(own || !c ? e : c); if (c && c.still) { c.still = 0; free(c); }
      if (q.who === 'nor') TL.norFace(q.act); return T0.utter.call(TL, q, own || !c ? e : c, h, low);
    },
    // 노래 영감의 얼굴은 그림을 바꿔 보인다
    norFace(a) { const m = TL.mom || TL.kids && TL.kids.bro; if (!m) return; m.art = a === '웃음' ? 'norJ' : a === '시무룩' ? 'norS' : 'norO'; m.artT = W.t + 1.6; },
    done(h) { for (const p of TL.pads) p.dn = p.dn || W.t; for (const b of [...TL.bells, ...TL.pots]) b.dn = b.dn || W.t; TL.ecs = []; TL.cus = []; for (const r of TL.rocks) r.dn = r.dn || W.t; T0.done.call(TL, h); },

    fire(k, h) {
      WV.free(); if (k === 'wave') return TL.wave(h); if (k === 'boss') return TL.bossIn(h); const s = h.vx > 0 ? 1 : -1, F = { cock1: 'cockOn', totem2: 'totemOn', gong3: 'gongOn', twin4: 'twinOn', judge4: 'judgeOn', self5: 'selfOn', pick2: 'pick2' }[k]; if (!F) return;
      if (k === 'gong3' || k === 'pick2') { TL.lullOn(); return TL.gather(h, q => TL[F](q), 1); } if (k !== 'cock1') return TL.gather(h, q => TL[F](q, s)); TL.rumble(h.x + s * 15, h.z - 2, h.x + s * 8, h.z - 2.3, q => TL[F](q, s)); TL.after(.35, () => TL.say('mom', 'paw', { pri: 2, sec: 2 }));
    },
    // 큰 적이 오기 바로 앞: 땅이 쿵쿵 울리며 먼지가 다가온다
    rumble(x0, z0, x1, z1, f) { for (let i = 0; i < 5; i++) TL.after(i * .26, () => { fx('step_big', lerp(x0, x1, i / 4), 0, lerp(z0, z1, i / 4), { s: 1.3 }); sfx('bong_s'); fxShake = Math.max(fxShake, .07 + i * .03); }); TL.after(1.35, f); },
    // 마음이 풀린 큰 적은 달아나지 않고 그 자리에서 이야기를 나눈 뒤, 이야기 자리로 와서 함께 선다
    bye(R, id, k, dx, dz) {
      const e = R.e; TL.stormEnd(1); cancel(e); e.jump = null; e.y = 0; e.open = null; for (const z of W.zones) if (z.own === e) z.dead = 1; e.gone = 1; e.st = 'leave'; e.off = e.soft = 1; if (GM.mid === e) GM.mid = null; GM.tell('tgOff'); const c = TL.cast[k] = { an: e.an, x: e.x, z: e.z, s: e.s, sp: 5, face: 'n' }; play(c.an, 'idle', 1, .2, 1); stepOff(c); if (TL.last()) TL.lullOn(); TL.dq = []; TL.duo(id, null, .2);
      R.bye = Math.max(1, ...TL.dq.map(d => d.t + d.q.sec * .82)) + .5; R.to = [k, dx, dz]; return c;
    },
    byeStep(R, dt) { if ((R.bye -= dt) > 0 && !(R.bye < 14 && !TL.dq.length && W.t > TL.sayT)) return; const [k, dx, dz] = R.to, c = TL.cast[k], b = TL.base; if (c && b && dx !== undefined) TL.comeIn(c, b.x + dx, b.z + dz, 5); if (R.then) R.then(c); TL.ended(2); },

    // ── 매 순간
    // 뜻밖의 손님: 첫 이야기의 호랑이가 노래판에 구경을 왔다. 곁에 가면 한 번 말을 건다
    guest(h) { const g = TL.dl.tgv; if (!g || g.sd || TL.mv || TL.seal || TL.turn || W.t < (TL.sayT || 0) || hyp(g.x - h.x, g.z - h.z) > 6.4) return; g.sd = 1; g.ht = W.t + .8; GM.did.guest = 1; vo('tgv', 'tgv1', 2.1, g); TL.after(2.3, () => TL.voice('kid', 'tgv2', 2.2, W.hero)); TL.after(4.7, () => { if (TL.dl.tgv === g) { g.ht = W.t + .8; vo('tgv', 'tgv3', 2.3, g); } }); },
    tick(dt, h) {
      TL.guest(h);
      T0.tick.call(TL, dt, h); if (TL.sky3) { const a = TL.sky3; TL.skA = TL.skA || TL.amb.slice(); const q = 1 - Math.exp(-dt * 1.1); TL.skA = TL.skA.map((v, i) => v + (a[i] - v) * q); TL.amb = TL.skA.slice(); VIEW.amb = TL.amb; }
      for (const k in TL.cast) { const c = TL.cast[k]; if (c.pt && W.t > c.pt) { free(c); c.face = 'n'; } } { const m = TL.mom || TL.kids && TL.kids.bro; if (m && m.artT && W.t > m.artT) { m.artT = 0; m.art = 'nor'; } }
      if (TL.wps.length) TL.wps = TL.wps.filter(w => W.t - w.t < 1); if (TL.pads.length || TL.padFoe()) TL.padStep(dt, h); if (TL.bells.length) TL.bellStep(dt, h); if (TL.pots.length || TL.potFoe()) TL.potStep(dt, h); if (TL.ecs.length || TL.echoOf()) TL.echoStep(dt, h); if (TL.rocks.length) TL.rockStep(dt, h);
      if (TL.P.no > 4) { if ((TL.trT -= dt) <= 0) { TL.trT = .08; TL.trl.push({ x: h.x, z: h.z, t: W.t }); if (TL.trl.length > 90) TL.trl.shift(); } } for (const o of TL.snds) o.t += dt;
      for (const e of W.en) if (!e.dead && !e.gone) { if (e.id === 'dadm') { if (e.an.skin === 'two' && e.hp < e.mhp * .5) { e.an.skin = 'one'; fx('crumbs', e.x, .5, e.z, { s: .6 }); } } else if (e.id === 'ttara' && !e.wf && !e.wv && !e.lag) { e.lag = 1 + rr() * 2.2; e.wf = TL.lagWalk; } }
    },
    // 지나온 자리: 초만큼 앞의 나
    was(sec) { const L = TL.trl, t = W.t - sec; for (let i = L.length - 1; i >= 0; i--) if (L[i].t <= t) return L[i]; return L[0] || W.hero; },
    // 따라쟁이는 내가 지나온 길을 늦게 따라온다. 가까이 오면 바로 온다. 걸음은 다른 적과 같다
    lagWalk(e) { const h = W.hero, v = e.d.speed * (e.spd || 1), q = hyp(h.x - e.x, h.z - e.z) < 2.6 ? h : TL.was(e.lag), dx = q.x - e.x, dz = q.z - e.z, d = hyp(dx, dz) || 1, k = Math.min(1, d * 3); return [dx / d * v * k, dz / d * v * k]; },
    wpop(art, x, z, s, y) { TL.wps.push({ art, x, z, s: s || 1.5, y: y || 1, t: W.t }); if (TL.wps.length > 8) TL.wps.shift(); },
    cb(k, d) { if (k === 'kill' && d && DIEW[d.id] && W.t > TL.wpT) { TL.wpT = W.t + .7; TL.wpop('w_' + DIEW[d.id], d.x, d.z, 1.05); } if (k === 'bossDie' && GM.bosses.includes(d)) { TL.pads = []; TL.pots = []; TL.ecs = []; } return T0.cb.call(TL, k, d); },

    // ── 북 발판: 빛나는 북부터 덩, 기덕, 쿵. 박자는 상관없고 차례만 맞으면 된다
    padFoe() { const T = TL.tg, B = TL.bs, b = GM.bosses && GM.bosses[0]; if (TL.mv || TL.seal || TL.rest || TL.turn) return null; if (T && T.k === 'cock1') return T.on && !T.hit && !T.e.gone && !T.e.dead && T.e.st !== 'leave' ? T.e : null; return B && B.s === 0 && GM.st === 'boss' && b && !b.dead && !B.ok && b.st !== 'stun' ? b : null; },
    padOn(h, keep) {
      const A = W.arena, no = [], a0 = rr() * TAU, s = rr() < .5 ? 1 : -1, was = TL.pads; if (!keep) TL.padI = 0; TL.pads = [0, 1, 2].map(i => { const a = a0 + s * i * TAU / 3; let x = (A || h).x + Math.cos(a) * (A ? A.r * .55 : 4.7 * GM.cr), z = (A || h).z + Math.sin(a) * (A ? A.r * .46 : 3.6 * GM.cr); if (!A) [x, z] = TL.openAt(x, z, no); const p = { x, z, i, on: keep && was[i] ? was[i].on : 0, up: W.t + i * .12 }; no.push(p); W.clr.push({ x, z, r: 1.8 }); fx('ttkpop', x, 0, z, { s: 1.1 }); return p; }); sfx('chime');
    },
    padStep(dt, h) {
      TL.pads = TL.pads.filter(p => !p.dn || W.t - p.dn < .5); const f = TL.padFoe(), P = TL.pads; if (!f) { for (const p of P) p.dn = p.dn || W.t; TL.padT = .5; return; } if (!P.length || P[0].dn) { if ((TL.padT -= dt) <= 0) { TL.padT = .5; TL.padOn(h); } return; }
      const n = P[TL.padI]; if (!n) return; if (hyp(n.x - h.x, n.z - h.z) > 15) return TL.padOn(h, 1); if (h.down > 0) return; const q = P.find(p => !p.on && hyp(p.x - h.x, p.z - h.z) < 1.3); if (!q) { TL.padW = 0; return; }
      if (q !== n) { if (!TL.padW) { TL.padW = 1; sfx('ttuk_e'); q.no = W.t; if (TL.padN++ < 2) W.msg = { text: '빛나는 북부터 차례로 밟자', t: 1.8 }; } return; } TL.padHit(q, f);
    },
    padHit(q, f) {
      const w = ['덩', '기덕', '쿵'][q.i]; q.on = W.t; TL.padI++; sfx(q.i === 1 ? 'ttuk' : 'drum'); if (q.i === 1) TL.after(.12, () => sfx('ttuk')); if (q.i === 2) sfx('bong'); fx('padhit', q.x, 0, q.z); TL.wpop('w_' + w, q.x, q.z, 2.1, 1.4); fxShake = Math.max(fxShake, .14 + q.i * .05); mob(q.x, q.z, 3.8, e => hitEn(e, 60 * W.mod.pow, e.x - q.x, e.z - q.z, 12, 'hit', 'item')); GM.did.pad = (GM.did.pad || 0) + 1;
      if (TL.padI < 3) return; GM.did.pad3 = (GM.did.pad3 || 0) + 1; for (const p of TL.pads) p.dn = W.t + .4; if (TL.bs) { GM.did.bait = (GM.did.bait || 0) + 1; vo('hok', 'off6', 2, f); fx('ttkpop', f.x, 2, f.z, { s: 2 }); return TL.crack(f, '덩기덕쿵! 탈이 홀랑 벗겨졌다', 'pad'); } const R = TL.tg; won(R, f, 0, R.got ? '덩기덕쿵! 목이 거의 트였다' : '덩기덕쿵! 수탉이 목을 고른다');
    },

    // ── 1장. 목이 막힌 수탉
    cockOn(h, s) { TL.MSGT = '헉헉, 지쳤다. 지금 북을 밟자!'; const e = TL.beast('suttak', h.x + s * 10.5, h.z - 2.4, TL.P.thp); TL.tg = { k: 'cock1', e, n: 1, t: 0, got: 0, need: 2, tk: 1 }; TL.floor(TL.tg); TL.chat('ck', h, { e, near: 1, gap, end: () => { TL.tg.on = 1; GM.tell('mid', e); TL.after(.8, () => GM.tell('teach', 'pad3')); } }); },
    cock1(dt, h, R) {
      const e = R.e, T = DB.rule.tale; if (R.bye !== undefined) return TL.byeStep(R, dt); R.t += dt; if (e.gone || e.dead) return TL.ended(); if (e.st === 'leave') return; TL.reel(e, h); if (R.hit) { const k = rest(R, e, dt); if (k > 0) return void TL.bye(R, 'byck', 'st', 3.4, 2.2); if (!k) TL.after(.3, () => TL.voice('kid', 'more1', 2.4)); return; }
      if (R.t > T.wait + 8 && !TL.st) { R.got = R.need; return void TL.bye(R, 'byck', 'st', 3.4, 2.2); } TL.stormy(e, dt, 'flap');
    },
    // 꼬끼오오오오! 해가 지붕 너머로 쑥 올라온다
    cockCry(c) { if (TL.hae || !TL.base || TL.P.no !== 1) return; TL.hae = { t: W.t + .5 }; TL.after(.5, () => { sfx('crow'); fx('roar', c.x, 0, c.z, { s: 1.1 }); TL.wpop('w_꼬끼오', c.x, c.z, 3, 3.4); TL.sky3 = hex('#ffe2b4'); fx('goldwave', c.x, 0, c.z, { s: .7 }); fxShake = Math.max(fxShake, .2); for (const k of ['vil']) if (TL.dl[k]) TL.dl[k].ht = W.t + 1.4; }); },
    st_flap(dt, h, S, e) { if (e.jump) return; if (S.i >= S.n) return TL.stormEnd(); TL.hop(e, h, '푸드덕 내려앉기', 2.1, [.85, .4, 1, .6][S.i % 4], 5, 1); if (S.i % 2) sfx('gust'); S.i++; S.w = .14; },
    // 뛰어올라 정해 둔 자리에 내려앉는다
    hop(e, h, name, r, q, high, warn) { const w = TL.lead(warn || 1.05, r), A = W.arena; let x = h.x + h.vx * w * q, z = h.z + h.vz * w * q; if (A) { const d = hyp(x - A.x, z - A.z), M = A.r - 1; if (d > M) { x = A.x + (x - A.x) / d * M; z = A.z + (z - A.z) / d * M; } } const zn = TL.zone(e, name, { sh: 'circle', r, warn: w, fx: 'slam', fs: r / 2.5 }, x, z); e.jump = { t: 0, T: w, high, x: e.x, z: e.z, zn }; e.an.ft = x < e.x ? -1 : 1; play(e.an, 'jump', 1, .05, 1); return zn; },

    // ── 2장. 귀 밝은 할아범 장승: 워낭이 딸랑 울리는 데로 뛴다
    totemOn(h) {
      TL.MSGT = '헉헉, 지쳤다. 지금 워낭을 울리자!'; const c = TL.cast.js || { x: h.x + 3, z: h.z - 3 }, X = h.x, Z = h.z, C = GM.cr, no = [], m = TL.cast.hm; delete TL.cast.js; const e = TL.beast('jseung', c.x, c.z, TL.P.thp, 1); e.mood = 'l'; if (m) { m.still = 0; free(m); } fx('crumbs', c.x, 1.4, c.z, { s: 1.6 }); quake(2, .3); const R = TL.tg = { k: 'totem2', e, n: 2, t: 0, got: 0, need: 2, tk: 1, pt: 3 }; TL.floor(R);
      TL.bells = [[-5.8, -.5], [5.8, 0], [-.9, 4.4]].map(([x, z], i) => { const [ax, az] = TL.openAt(X + x * C, Z + z * C, no), o = { x: ax, z: az, up: W.t + .4 + i * .15, cd: 0, rg: -9 }; no.push(o); W.clr.push({ x: ax, z: az, r: 2 }); return o; }); TL.chat('js', h, { e, near: 1, gap, end: () => { R.on = 1; GM.tell('mid', e); TL.after(.8, () => GM.tell('teach', 'bell3')); } });
    },
    totem2(dt, h, R) {
      const e = R.e, T = DB.rule.tale, m = TL.cast.hm; if (R.bye !== undefined) return TL.byeStep(R, dt); R.t += dt; if (e.gone || e.dead) return TL.ended(); if (e.st === 'leave') return; TL.reel(e, h);
      if (R.leap) { const L = R.leap; L.t += dt; if (e.jump && L.t < L.T + .4) return; R.leap = null; e.jump = null; e.y = 0; const b = L.b; mob(b.x, b.z, 4.4, q => hitEn(q, 90 * W.mod.pow, q.x - b.x, q.z - b.z, 13, 'hit', 'item')); sfx('heavy'); sfx('bong'); TL.wpop('w_쿵', e.x, e.z, 2.4, 2.4); won(R, e, 0, R.got ? '쿵! 이마가 또 박혔다' : '쿵! 이마가 땅에 콕 박혔다'); play(e.an, 'stuck', 1, .05, 1); return; }
      if (R.hit) { const k = rest(R, e, dt); if (k > 0) return void TL.bye(R, 'byjs', 'js', -3.3, 1.5); if (!k && m) TL.after(.3, () => vo('halm', 'more2', 2.6, m)); return; }
      if (R.on && m && (R.pt -= dt) <= 0) { R.pt = 6.5; const b = near(TL.bells.filter(b => !(b.cd > 0)), h); if (b) { act(m, 'point', 1, 2.2); m.an.ft = b.x < m.x ? -1 : 1; } } if (R.t > T.wait + 10 && !TL.st) { R.got = R.need; return void TL.bye(R, 'byjs', 'js', -3.3, 1.5); } TL.stormy(e, dt, 'stomp');
    },
    bellStep(dt, h) {
      TL.bells = TL.bells.filter(b => !b.dn || W.t - b.dn < .5); const R = TL.tg && TL.tg.k === 'totem2' ? TL.tg : null; for (const b of TL.bells) { b.cd -= dt; if (!R || R.bye !== undefined) { b.dn = b.dn || W.t; continue; } if (!R.on || TL.mv) continue; if (hyp(b.x - h.x, b.z - h.z) > 17) { const [x, z] = TL.spot(5.4); Object.assign(b, { x, z, up: W.t }); W.clr.push({ x, z, r: 2 }); } if (h.down <= 0 && hyp(b.x - h.x, b.z - h.z) < 1.5) TL.bellRing(b, R); }
    },
    bellRing(b, R) {
      const e = R.e; if (b.cd > 0 || R.hit || R.leap || e.jump || e.st === 'stun' || e.st === 'leave' || e.dead) return 0; b.cd = 6; b.rg = W.t; sfx('bell'); sfx('chime'); TL.after(.16, () => sfx('bell')); fx('sparkup', b.x, 1, b.z, { s: .7 }); TL.wpop('w_딸랑', b.x, b.z, 1.9, 2.4); GM.did.bell = (GM.did.bell || 0) + 1; if (TL.st) TL.stormEnd(1); cancel(e); e.dash = null; e.open = null;
      const w = TL.lead(1.35, 2.7); e.st = 'move'; e.jump = { t: 0, T: w, high: 7, x: e.x, z: e.z, zn: TL.zone(e, '소리 나는 데로 뛰기', { sh: 'circle', r: 2.7, warn: w, fx: 'slam', fs: 1.15 }, b.x, b.z + .3) }; e.an.ft = b.x < e.x ? -1 : 1; play(e.an, 'jump', 1, .05, 1); R.leap = { b, t: 0, T: w }; if (GM.did.bell < 3) W.msg = { text: '딸랑! 장승이 이리로 뛴다. 비켜서자!', t: 2, good: 1 }; return 1;
    },
    st_stomp(dt, h, S, e) { if (e.jump) return; if (S.i >= S.n) return TL.stormEnd(); TL.hop(e, h, '쿵쿵 뛰기', 2.5, [.8, .5, .95, .3][S.i % 4], 5.4, 1.1); S.i++; S.w = .18; },

    // ── 소리를 담는 항아리: 상쇠의 꽹과리(6장에서는 혹의 공격)가 닿으면 담기고, 건드리면 임자에게 돌아간다
    potFoe() { const D = TL.duel, B = TL.bs, b = GM.bosses && GM.bosses[0]; if (TL.mv || TL.seal || TL.rest || TL.turn) return null; if (D) return !D.end && D.e.id === 'sangs' ? D.e : null; return B && B.s === 1 && GM.st === 'boss' && b && !b.dead ? b : null; },
    potOn(f) { let [x, z] = TL.spot(4.6, f); const A = W.arena; if (!A) [x, z] = TL.openAt(x, z, TL.pots); TL.pots.push({ x, z, up: W.t, hot: 0, t: 0, a: rr() * 6 }); W.clr.push({ x, z, r: 1.7 }); fx('ttkpop', x, 0, z, { s: 1 }); sfx('plop'); },
    potStep(dt, h) {
      TL.pots = TL.pots.filter(p => !p.dn || W.t - p.dn < .5); const f = TL.potFoe(); if (!f) { for (const p of TL.pots) p.dn = p.dn || W.t; TL.potT = 0; return; } if (TL.pots.filter(p => !p.fly && !p.dn).length < 3 && (TL.potT -= dt) <= 0) { TL.potT = TL.pots.length < 2 ? .35 : 2.6; TL.potOn(f); }
      for (const p of TL.pots) {
        if (p.dn) continue; p.t += dt; if (p.fly) { p.fly.t += dt / .45; if (p.fly.t >= 1) { p.dn = W.t - 9; TL.potHit(f); } continue; } if (hyp(p.x - h.x, p.z - h.z) > 17) { p.dn = W.t; continue; }
        if (!p.hot) { for (const z of W.zones) if (z.own === f && !z.dead && z.t >= z.warn && (z.sh === 'ring' ? Math.abs(hyp(p.x - z.x, p.z - z.z) - z.rad) < .6 : TL.bs && z.sh !== 'safe' && !z.calm && inZone(z, p.x, p.z))) { p.hot = .01; sfx('chime'); fx('sparkup', p.x, 0, p.z, { s: .6 }); break; } continue; }
        p.hot += dt; if (p.hot > 13) { p.hot = 0; continue; } if (p.hot > .3 && h.down <= 0 && hyp(h.x - p.x, h.z - p.z) < 1.4) TL.potGo(p, f);
      }
    },
    potGo(p, f) { p.fly = { t: 0, x0: p.x, z0: p.z, o: f }; sfx('throw'); sfx('bell'); fx('ttkpop', p.x, 0, p.z); },
    potHit(e) {
      const B = TL.bs, T = DB.rule.tale; if (e.dead || e.gone) return; fx('counter', e.x, 0, e.z, { s: 1 }); sfx('tophit'); sfx('bell'); TL.wpop('w_챙', e.x, e.z, 2.6, 3); GM.did.jar3 = (GM.did.jar3 || 0) + 1; GM.did.bait = (GM.did.bait || 0) + 1;
      if (B) { if (B.s === 1 && !B.ok) { vo('hok', 'back6', 2, e); return TL.crack(e, '챙! 제 소리에 맞았다', 'jar'); } TL.hurt(e, .012); return; } TL.hurt(e, .07); if (e.hp > e.lo && !(e.potT > W.t)) { e.potT = W.t + 5.5; if (TL.st) TL.stormEnd(1); TL.fall(e, T.open * .85, '챙! 제 꽹과리 소리에 화들짝!'); }
    },

    // ── 3장. 노래 한 곡이 듣고 싶었던 상쇠. 이야기 자리에 있던 그 상쇠가 나선다
    gongOn(h) { const c = TL.cast.sz || cst('sz', 'sangs', '', h.x + 5, h.z - 2, 4.5), b = TL.near(h, 9); TL.WN.tiger = 'sangs'; delete TL.cast.sz; TL.cast.tg = c; free(c); c.pt = 0; TL.line.k = Math.max(TL.line.k, .5); GM.heal(1); TL.soft = .5; TL.after(.6, () => { const q = W.hero; let x = clamp(b.x + 3.4, q.x - 6, q.x + 6), z = clamp(b.z + 3.8, q.z - 3, q.z + 2.4); if (Math.abs(x - q.x) < 3.6) x = q.x + 4.2; TL.comeIn(c, x, z, 7); TL.chat('sz', q, { e: c, end: r => { TL.duelOn('sangs', r); TL.after(.8, () => GM.tell('teach', 'jar3')); } }); }); },
    duelStorm(e) { return 'samo'; },
    // 가까이, 멀리, 가까이. 상모 끈의 안과 밖을 번갈아 드나들면 된다
    st_samo(dt, h, S, e) { if (S.i >= S.n) return S.in ? TL.stormEnd() : (S.in = 1, S.w = .8, 0); const d = hyp(e.x - h.x, e.z - h.z), o = S.i % 2; if (d > 6 && !o) { const v = Math.min(3, d - 5) / d; e.x += (h.x - e.x) * v; e.z += (h.z - e.z) * v; } const w = TL.lead(1.2, 2.2); TL.zone(e, '열두 발 상모', { sh: o ? 'circle' : 'donut', r: o ? 3.9 : 9, r2: 3.5, warn: w, fx: 'swipe', fs: o ? 1.3 : 2 }, e.x, e.z); play(e.an, 'ready', 1, .08, 1); TL.after(w * .92, () => { if (e.st === 'act') play(e.an, 'tail', 1, .05, 1); sfx('swipe'); }); S.i++; S.w = w + .22; },
    duelEnd(e) {
      const b = TL.near(W.hero, 12); TL.after(1, () => { TL.duo('by3', e); }); TL.after(1.2, () => { const D = Math.max(0, ...TL.dq.map(d => d.t + d.q.sec * .82)); TL.after(D + .4, () => { const c = TL.cast.sz = { an: e.an, x: e.x, z: e.z, s: e.s, sp: 5, face: 'n' }; e.gone = 1; play(c.an, 'idle', 1, .2, 1); stepOff(c); if (TL.far1(b) >= 10.5 || hyp(c.x - W.hero.x, c.z - W.hero.z) > 9) TL.comeIn(c, b.x + 4, b.z + 2.2, 7); TL.gather(W.hero, q => TL.mvOn('gv3', q, r => TL.wrong3(r)), 1); }); });
    },
    // 혹이 달아나고, 책에는 엉뚱한 문장이 적힌다
    wrong3(h) { const b = TL.near(h, 12); TL.halt = 0; TL.soft = .5; TL.write('t3_p3x', { wrong: 1, auto: 1.6 }); sfx('inkin'); fx('inkin', b.x, 0, b.z + 1.4, { s: .8 }); TL.after(2.4, () => { TL.line.cut = 1; TL.voice('kid', 'wait', 2.6); GM.tell('cut'); }); TL.after(3.9, () => { TL.halt = 1; TL.sweep('scrap'); }); TL.after(4.7, () => TL.ask('a')); },
    choose(id) {
      const q = GM.ask ? GM.ask.q : TL.nq, h = W.hero; TL.path[q] = id; GM.log.push([Math.round(GM.T), '이야기 ' + q + ' ' + id]); TL.write(TL.lineOf(q, id), { mend: q === 'a' ? 1 : 0 }); sfx('quill'); h.inv = Math.max(h.inv, 1); GM.tell('chose', id);
      if (q === 'b') return TL.after(1.8, () => TL.mvOn('by5', W.hero, r => TL.done(r))); const b = TL.base || h, K = TL.kids; TL.after(.8, () => { K.sis.jump = K.bro.jump = 1.2; const x = b.x + 6.4, z = b.z + 1.6; if (id === 'right') TL.tracks(b.x + 3, z, b.x + 14, z, 1.4); else { TL.dl.buk = { art: 'pad1', x, z, s: 1.6, up: W.t, w: .8 }; fx('ttkpop', x, 0, z, { s: 1.4 }); sfx('drum'); } }); TL.after(3.4, () => TL.gather(W.hero, r => TL.done(r), 1));
    },

    // 싸움이 끝난 뒤의 일. 1장은 수탉이 산을 가리키고, 2장은 할멈 장승이 선물을 준다
    aftActs(n) {
      const b = TL.base; if (n === 1) return [() => { const c = TL.cast.st; if (c) { free(c); c.an.ft = 1; } TL.duo('ag1', null, .2); TL.after(.3, () => { if (c) act(c, 'atk', .8, 1.2); }); TL.after(1.7, () => { TL.tracks(b.x + 5.2, b.z + 3.4, b.x + 15, b.z + 2.6, 1.8); }); return 3; }];
      if (n === 2) return [h => { TL.mvOn('gv2', h); return .5; }]; if (n === 4) return TL.aft4 ? TL.aft4() : []; return [];
    },

    // ── 인물의 말과 도움
    react(ev, d) {
      const n = TL.P ? TL.P.no : 0, K = TL.kids; if (ev === 'storm') { if (n < 3) TL.say('mom', 'leap', { pri: 3 }); else TL.say('sis', TL.bs ? 's6' : { twin: 'st_twin', moo: 'st_moo', step3: 'st_step3' }[d] || 'st', { pri: 3 }); if (K) K.hug = 1; }
      if (ev === 'fall') { if (K) { K.hug = 0; K.bro.jump = K.sis.jump = 1.5; } TL.after(.8, () => n < 3 ? TL.say('mom', 'stick', { pri: 2 }) : TL.say('sis', TL.bs ? 'y6' : 'yay', { pri: 2 })); }
    },
    help(h) { const T = DB.rule.tale, m = TL.P.no < 3; if (h.hp > Math.max(1, h.mhp * .5) || h.down > 0 || GM.T < TL.giftT || GM.items.some(i => i.heal) || TL.gifts.length) return; const a = m ? TL.mom && !TL.mom.stay && TL.mom : TL.kids && TL.kids.sis; if (!a || hyp(a.x - h.x, a.z - h.z) > 14) return; TL.giftT = GM.T + T.toss; TL.gift(m ? 'gam' : 'ttk', a.x, a.z, 1.4, .5); if (m && TL.P.no > 1) TL.voice('mom', 'hurtm_x', 2, a); else TL.say(m ? 'mom' : 'sis', m ? 'hurtm' : 'gt', { pri: 2 }); GM.did.gift = (GM.did.gift || 0) + 1; },
    idle(h, n, busy) {
      if (n < 3) { if (TL.mom && !TL.mom.stay && !busy) TL.say('mom', n > 1 ? 'm6' : GM.count() > 28 ? 'm2' : 'm1'); return; } const K = TL.kids; if (!K || hyp(K.sis.x - h.x, K.sis.z - h.z) > 13) return; const s = TL.pt % 2 < 1; if (n === 3 && !busy) TL.say(s ? 'sis' : 'bro', s ? 's3' : 'b3'); if (n === 4 || n === 5) TL.say(s ? 'sis' : 'bro', (s ? 's' : 'b') + n + (n === 5 && TL.tg ? 'h' : ''));
    },
    restOn(h) {
      const n = TL.P.no, R = TL.rest = { t: 0, no: n, out: null }, b = TL.near(h, 9), K = TL.kids; TL.seal = null; GM.did.rest = (GM.did.rest || 0) + 1; GM.tell('rest', n); K.bro.jump = K.sis.jump = 2; const drop = (k, i) => TL.after(.35 + i * .22, () => TL.gift(k, b.x, b.z + 1, 1.6, .5, b.x + (i - 1) * 1.7, b.z + 3.2 + (i % 2) * .6)), out = (x, z) => { R.out = { x, z, t: W.t }; W.clr.push({ x, z, r: 2 }); fx('sparkup', x, 0, z, { s: .9 }); sfx('chime'); };
      if (n === 3) { const c = TL.cast.sz; if (c) TL.comeIn(c, b.x + 4, b.z + 1.8, 5); for (let i = 0; i < 2; i++) drop('ttk', i); TL.after(1, () => { if (c) { act(c, 'talk', 1, 2); vo('sangs', 'r3a', 2.6, c); } }); TL.after(3.9, () => TL.say('bro', 'r3b', { pri: 3, sec: 3 })); TL.after(7.1, () => TL.voice('kid', 'r3c', 2.4, h)); TL.after(9.8, () => { TL.say('sis', TL.path.a === 'mine' ? 'r3m' : 'r3r', { pri: 3, sec: 3 }); out(b.x + 6.6, b.z + 2.8); }); R.len = 18; }
      else { delete TL.cast.hk; for (let i = 0; i < 3; i++) drop('gam', i); const say = (t, f) => TL.after(t, () => { if (TL.rest) f(); }); say(.8, () => TL.say('sis', 'r5a', { pri: 3, sec: 2.6 })); say(3.8, () => { K.sad = 1; K.bro.art = 'norS'; TL.say('bro', 'r5b', { pri: 3, sec: 2.4 }); }); say(6.6, () => TL.say('bro', 'r5c', { pri: 3, sec: 3 })); say(9.9, () => TL.voice('kid', 'r5q', 1.8, h)); say(12, () => { TL.say('bro', 'r5p', { pri: 3, sec: 3.4 }); }); say(15.8, () => { h.mood = 'j'; h.moodT = W.t + 2; TL.voice('kid', 'r5k', 2.6, h); }); say(18.6, () => { K.sad = 0; K.bro.art = 'nor'; TL.say('sis', 'r5d', { pri: 3 }); out(b.x, b.z + 2.1); }); R.len = 26; }
    },

    // ── 곁에서 알려 주기
    trick() {
      const T = TL.tg, h = W.hero, B = TL.bs, D = TL.duel; if (B) return B.say ? !B.say.end && B.say.on && B.say.idle > 4 ? { id: 'b2', o: B } : null : B.gt >= 0 ? { id: 'b' + B.s, o: B } : null; if (D && !D.end) { const p = near(TL.pots.filter(q => q.hot && !q.fly && !q.dn), h); return p ? { id: 'jar', o: p } : null; } if (!T || !T.on || T.hit || T.bye !== undefined) return null;
      if (T.k === 'cock1') { const p = TL.pads[TL.padI]; return p && !p.dn ? { id: 'pad', o: p } : null; } if (T.k === 'totem2') { if (T.leap) return null; const b = near(TL.bells.filter(q => !(q.cd > 0)), h); return b ? { id: 'bell', o: b } : null; } if (T.k === 'twin4') return TL.ecs.length ? { id: 'echo', o: T } : null; if (T.k === 'judge4') return TL.cus.length ? { id: 'cush', o: T } : null; if (T.k === 'self5') { const r = near(TL.rocks.filter(q => !q.br && !q.dn), h); return r ? { id: 'rock', o: r } : null; } return null;
    },
    HTAT: { pad: [2.4, 9, 99], bell: [2.4, 9, 99], jar: [.6, 5, 9.5], echo: [.5, 99, 99], cush: [.2, 99, 99], rock: [2.4, 10, 99], b0: [1.2, 9, 99], b1: [1.2, 9, 99], b2: [2.6, 9, 99] },
    used(id) { return GM.did[{ pad: 'pad3', bell: 'bell', jar: 'jar3', echo: 'clash', cush: 'cush', rock: 'rock' }[id] || 'trick'] || 0; },
    hTm: {},
    hintDo(H, h) {
      const o = H.o, id = H.id, lv = H.lv, m = TL.mom, K = TL.kids, w = 'h_' + id + lv, q0 = TL.hTm[w]; if (lv < 3 && q0 <= W.t && W.t - q0 < 24) return; TL.hTm[w] = W.t; const go = q => { if (m) { m.go = { x: o.x - 1.3, z: o.z - .1, sp: 6.5 }; m.jump = 2.4; H.mom = 1; } else if (K) { K[q].go = { x: o.x + (lv > 2 ? 0 : -1.2), z: o.z - .05 }; K[q].jump = 4; } };
      if (id === 'pad' && lv === 1) return TL.voice('kid', w, 2.6, h); if (id === 'bell' && lv === 1) return vo('halm', w, 2.6, TL.cast.hm) || TL.voice('kid', w, 2.6, h); if (lv === 1 || id[0] === 'b' && id.length === 2) return TL.say('sis', w, { pri: 3, sec: 2.8 }); go('sis'); if (lv > 2) H.demo = 1; TL.say(m ? 'mom' : 'sis', w, { pri: 3, sec: 2.6 });
    },
    hintDemo(H) { const o = H.o, a = TL.kids && TL.kids.sis; if (!a || H.id !== 'jar' || hyp(a.x - o.x, a.z - o.z) > .8) return; const f = TL.potFoe(); if (!f || !o.hot || o.fly || o.dn) return; TL.potGo(o, f); TL.kidBack(1.2); a.jump = 1; H.demo = 2; H.lv = 4; },

    // ── 화면 밖 화살표, 삽화 창, 봇이 갈 곳
    marks() {
      if (TL.go) return [TL.goMark()]; const J = '#74dcc4', L = T0.marks.call(TL).map(q => q[1] === 'doorh' || q[1] === 'ropeS' ? [q[0], 'star', q[2], q[3]] : q), R = TL.tg, B = TL.bs, S = B && B.say, p = TL.pads[TL.padI]; if (p && !p.dn && !p.on) L.push([p, 'pad' + (p.i + 1), J, .4]); if (R && R.k === 'totem2' && R.on && !R.hit && !R.leap && R.bye === undefined) for (const b of TL.bells) if (!(b.cd > 0)) L.push([b, 'wonT', J, 1]);
      for (const q of TL.pots) if (q.hot && !q.fly && !q.dn) L.push([q, 'empj', J, .8]); if (R && R.k === 'self5' && !R.hit) for (const q of TL.rocks) if (!q.br && !q.dn) L.push([q, 'bawiC', J, 1]); for (const q of TL.cus) L.push([q, 'bangs', J, .3]); if (S && S.on && !S.end) L.push([S.on, S.on.mk || 'hokN', '#f4c552', 1.4]); return L;
    },
    view() { if (TL.mv && TL.mv.v && TL.mv.tt > .4) return TL.mv.v; if (TL.turn || TL.seal || !TL.P || GM.st !== 'run') return null; const n = TL.P.no, b = TL.base, c = TL.cast, P = (o, dx, y) => ({ x: o.x + (dx || 0), z: o.z + 1, y }); if (n === 3 && b && (c.tg || TL.rest || TL.duel && TL.duel.end)) return P(b, 1.6, 2); if (n === 5 && b && TL.rest) return P(b, 1.4, 2); return null; },
    goal(h) {
      if (TL.turn || TL.seal || TL.mv || TL.rest || TL.go) return T0.goal.call(TL, h); const to = (o, r, w) => ({ x: o.x, z: o.z, r, w }), R = TL.tg, B = TL.bs, p = TL.pads[TL.padI]; if (B && B.say) return B.say.on && !B.say.end ? to(B.say.on, 1, 2.2) : null;
      if (p && !p.dn) return to(p, .3, 1.6); if (R && R.k === 'totem2' && R.on && !R.hit && !R.leap && R.bye === undefined) { const b = near(TL.bells.filter(q => !(q.cd > 0)), h); if (b) return to(b, .4, 1.5); } const j = near(TL.pots.filter(q => q.hot && !q.fly && !q.dn), h); if (j) return to(j, .3, 1.5);
      if (R && R.k === 'self5' && R.on && !R.hit) { const g = TL.rockGoal && TL.rockGoal(h); if (g) return g; } if (R && R.k === 'twin4' && TL.ecs.length) { const g = TL.echoGoal && TL.echoGoal(h); if (g) return g; } return T0.goal.call(TL, h);
    },
    // 5장에는 대결이 없으므로 고를 때까지 끝까지 차오른다
    pct() { const P = TL.P; if (P && P.no === 5) { const a = TL.PCT[4], b = TL.PCT[5]; let k = TL.turn ? 0 : TL.k; if (TL.seal || TL.rest || TL.seals[5]) k = 1; TL.pm = Math.max(TL.pm || 0, a + (b - a) * k); return Math.floor(TL.pm + 1e-6); } return T0.pct.call(TL); },
    land(e) { e.landT = W.t + .12; return 0; }, holes() { return null; }, mute() { return TL.bs && TL.bs.say ? 1 : 0; },

    // ── 그리기
    draw(t) {
      T0.draw.call(TL, t); const h = W.hero, KY = TL.keys(), JD = JADE, see = (o, r, H) => o.z > h.z && o.z - h.z < H && Math.abs(o.x - h.x) < r || H > 3 && KY.some(q => o.z > q.z + .2 && o.z - q.z < H && Math.abs(o.x - q.x) < r) ? .45 : 1, warm = (x, z, r, p, c) => lights.push({ x, z, r, p, c: c || [1, .84, .5] }), glow = (x, z, s, c, a) => put('under', 'glow', x, .03, z, s, s, { m: 1, add: 1, c, a }), ring = (x, z, s, a, c) => put('under', 'ring', x, .04, z, s, s, { m: 1, add: 1, c: c || JD, a }), chev = (x, z, y) => { const q = U(y + Math.abs(Math.sin(t * 4)) * .4); put('top', 'chev', x, q[0], z + q[1], .9, .9, { m: 2, rot: Math.PI / 2, c: JD }); }, end = o => o.dn ? clamp(1 - (W.t - o.dn) / .4, 0, 1) : 1;
      // 소리 고리의 빈틈: 고리가 나오기 전부터 바닥에 초록 부채꼴로 보인다. 먼저 올 것이 또렷하고, 다음 것은 옅다
      { const A = W.arena; let i = 0; for (const z of W.zones) { if (!z.v.gapS || z.dead || z.hit) continue; const d = hyp(h.x - z.x, h.z - z.z); if (z.rad > d + .8) continue; const on = Math.abs(angd(z.dir, Math.atan2(h.z - z.z, h.x - z.x))) < z.gap / 2 - .05, p = clamp(z.t * 5, 0, 1), R = Math.min(z.r, A ? A.r : z.r), D = clamp(d, 2.6, R - 1); tele({ sh: 2, x: z.x, z: z.z, r: R, dir: z.dir, arc: z.gap / 2 - .02, p: 1, a: (i ? .2 : on ? .5 : .62 + .12 * Math.sin(t * 8)) * p, c: JD }); if (!i && !on) chev(z.x + Math.cos(z.dir) * D, z.z + Math.sin(z.dir) * D, 1.6); i++; } }
      const b = TL.base, B = b && BASE[b.id]; if (B) { const s = TL.up(b, B[1]); if (s) { if (TL.hae && b.id === 'r1') { const k = clamp((W.t - TL.hae.t) / 1.6, 0, 1), y = lerp(.6, 5, 1 - (1 - k) ** 3), q = U(y); if (k > 0) { put('stand', 'glow', b.x + 1.6, q[0], b.z - 1.6 + q[1], 6.4, 6.4, { m: 2, add: 1, c: [1, .78, .4], a: .5 * k, k: b.z - 1.7 }); put('stand', 'psun', b.x + 1.6, q[0], b.z - 1.6 + q[1], 3.6, 3.6, { m: 2, rot: Math.sin(t * .8) * .06, k: b.z - 1.65 }); warm(b.x + 1.6, b.z + 1.4, 13, .8 * k, [1, .86, .6]); } } sha(b.x, b.z, B[1] * .95, .8); put('stand', B[0], b.x + (b.sh > W.t ? Math.sin(t * 50) * .07 : 0), 0, b.z, B[1], s, { lit: 1, a: see(b, B[1] * .45, B[1] * .8) }); if (B[6]) { warm(b.x, b.z + 1.8, 6.5, .6 + .05 * Math.sin(t * 5)); put('under', 'glow', b.x, .03, b.z + 1.3, B[1] * .9, B[1] * .5, { m: 1, add: 1, c: [1, .82, .45], a: .35 }); } } }
      for (const p of TL.pads) { const k = TL.up(p, 1) * end(p); if (!k) continue; const nx = p.i === TL.padI && !p.on, o = p.on ? Math.max(0, 1 - (W.t - p.on) / .3) : 0, s = 2.5 * k * (1 + .06 * (nx ? Math.sin(t * 7) : 0) - o * .16), no = p.no && W.t - p.no < .35 ? Math.sin(t * 50) * .06 : 0; if (nx) { ring(p.x, p.z, 3.7 * k, .75 + .25 * Math.sin(t * 7)); glow(p.x, p.z, 5, [1, .82, .42], .6); warm(p.x, p.z, 4.6, .9); chev(p.x, p.z, 1.5); } else if (p.on) glow(p.x, p.z, 3.6, [1, .72, .36], .5 * k); put('under', 'pad' + (p.i + 1), p.x + no, .05, p.z, s, s, { m: 1, a: nx || p.on ? 1 : .72, c: nx || p.on ? [1, 1, 1] : [.72, .74, .86] }); }
      for (const o of TL.bells) { const s = TL.up(o, 2.9) * end(o); if (!s) continue; const on = TL.tg && TL.tg.k === 'totem2' && TL.tg.on && !(o.cd > 0) && !TL.tg.hit && !TL.tg.leap, g = W.t - o.rg < 1.4 ? Math.sin(t * 22) * .12 * (1 - (W.t - o.rg) / 1.4) : 0; sha(o.x, o.z, 1.5, .7); if (on) { ring(o.x, o.z, 3.4, .7 + .3 * Math.sin(t * 7)); glow(o.x, o.z, 4.6, [.6, 1, .85], .4); chev(o.x, o.z, 3.2); } put('stand', 'wonT', o.x, 0, o.z, 2.9, s, { lit: 1, lean: g, a: see(o, 1, 2.5) }); }
      for (const p of TL.pots) { if (p.fly) { const F = p.fly, k = clamp(F.t, 0, 1), x = lerp(F.x0, F.o.x, k), z = lerp(F.z0, F.o.z, k), q = U(Math.sin(k * Math.PI) * 3 + .9); put('top', 'glow', x, q[0], z + q[1], 2.6, 2.6, { m: 2, add: 1, c: [1, .84, .42], a: .7 }); put('top', 'empj', x, q[0], z + q[1], 1.7, 1.7, { m: 2, rot: k * 8 }); continue; } const s = TL.up(p, 1.9) * end(p); if (!s) continue; const j = p.hot ? Math.sin(t * 44) * .05 : 0; sha(p.x, p.z, 1.4, .7); if (p.hot) { ring(p.x, p.z, 3.2, .7 + .3 * Math.sin(t * 8)); glow(p.x, p.z, 4.6, [1, .84, .42], .6); warm(p.x, p.z + .3, 4.6, 1); chev(p.x, p.z, 2.3); } put('stand', 'empj', p.x + j, 0, p.z, 1.9, s, { lit: 1, a: see(p, .8, 1.8) }); if (p.hot) { const q = U(1.75 + Math.sin(t * 6 + p.a) * .08); put('over', 'soris', p.x, q[0], p.z + q[1], 1.1, .8, { m: 2 }); } }
      if (TL.P && TL.P.no === 3 && TL.dl.bak) { const p = TL.dl.bak; warm(p.x, p.z + 1.2, 6.5, 1); glow(p.x, p.z + .6, 4.6, [1, .84, .5], .35); }
      if (TL.draw4) TL.draw4(t, { see, warm, glow, ring, chev, end });
      for (const w of TL.wps) { const k = (W.t - w.t) / 1, q = U(w.y + k * 1.1), g = k < .16 ? .5 + k / .16 * .65 : k < .26 ? 1.15 - (k - .16) * 1.5 : 1; put('top', w.art, w.x, q[0], w.z + q[1], w.s * g, w.s * g, { m: 2, a: clamp((1 - k) * 3.4, 0, 1), rot: -.06 }); }
    },
  };

  Object.assign(TALEX.t3, {
    // ── 4장 건넛마을. 한 볼에서 튕겨 나온 두 혹: 왼쪽이 친 자리를 오른쪽이 한 박자 늦게 따라 친다. 그 자리로 꾀면 저희끼리 부딪힌다
    twinOn(h) {
      TL.MSGT = '헉헉, 둘 다 지쳤다. 지금이다!'; const p = TL.dl.bak || { x: h.x + 3, z: h.z - 2.4 }; delete TL.cast.hk; p.art = 'bak0'; p.ht = W.t + 1.2; fx('ttkpop', p.x, 1.8, p.z + .1, { s: 2 }); sfx('plop'); sfx('popup'); const e = TL.beast('ssh', p.x + 2.4, p.z + .8, TL.P.thp, 1); fx('step_big', e.x, 0, e.z, { s: 1.4 }); fxShake = Math.max(fxShake, .2); const R = TL.tg = { k: 'twin4', e, n: 1, t: 0, got: 0, need: 2, tk: 1 }; TL.floor(R);
      TL.chat('tw', h, { e, near: 1, gap, end: () => { R.on = 1; GM.tell('mid', e); TL.after(.8, () => GM.tell('teach', 'echo')); } });
    },
    twin4(dt, h, R) {
      const e = R.e, T = DB.rule.tale; if (R.bye !== undefined) return TL.byeStep(R, dt); R.t += dt; if (e.gone || e.dead) return TL.ended(); if (e.st === 'leave') return; TL.reel(e, h); const end = () => { TL.ecs = []; TL.bye(R, 'by4', 'sh', 3.4, 2.2); R.then = TL.split4; };
      if (R.hit) { const k = rest(R, e, dt); if (k > 0) return void end(); if (!k) TL.after(.3, () => TL.voice('kid', 'more4r', 2.4)); return; } if (R.t > T.wait + 16 && !TL.st) { R.got = R.need; return void end(); } TL.stormy(e, dt, 'twin');
    },
    // 하나는 박 영감 볼로 돌아가고, 하나는 바닥에 남는다
    split4(c) { const p = TL.dl.bak, x = c ? c.x : TL.base.x + 2, z = c ? c.z : TL.base.z + 3; delete TL.cast.sh; fx('ttkpop', x, 1, z, { s: 2 }); sfx('plop'); if (p) { p.art = 'bakJ'; p.ht = W.t + 1; fx('ttkpop', p.x + .5, 1.8, p.z + .1, { s: 1.1 }); } { const k = cst('hk', 'hokK', '', x, z, 2.4, { face: 'l' }), b = TL.base; if (b) TL.after(.9, () => { if (TL.cast.hk === k && k.tx === undefined) TL.comeIn(k, b.x + 4.6, b.z + 2.7, 5); }); } },
    aft4() {
      const b = TL.base, run = k => { free(k); k.face = 'l'; k.tx = b.x + 20; k.tz = b.z + 3.4; k.sp = 6.4; k.out = 3.8; sfx('slip'); }; return [() => { const k = TL.cast.hk; TL.duo('ag4', null, .2); if (!k) return 2.4; act(k, 'sing', 1, 1.4); TL.after(1.9, () => run(k)); return 3.6; }];
    },
    echoOf() { const T = TL.tg, B = TL.bs, b = GM.bosses && GM.bosses[0]; if (TL.mv || TL.seal || TL.rest || TL.turn) return null; if (T && T.k === 'twin4') return T.on && T.bye === undefined && !T.hit && !T.e.dead && T.e.st !== 'leave' ? T.e : null; return B && B.s === 1 && !B.say && GM.st === 'boss' && b && !b.dead && b.st !== 'stun' ? b : null; },
    echoStep(dt) {
      const f = TL.echoOf(); if (!f) { if (TL.ecs.length) TL.ecs = []; return; } const twin = f.id === 'ssh', wait = twin ? 1.5 : 1.2;
      for (const z of [...W.zones]) if (z.own === f && !z.dead && !z.ecd && z.t >= z.warn) {
        z.ecd = 1; if (z.ech) { if (twin && hyp(f.x - z.x, f.z - z.z) < z.r + f.d.r * .55 || twin && z.sh === 'line' && inZone(z, f.x, f.z)) return TL.clash(f, z); continue; } if (z.sh === 'ring' || z.sh === 'safe' || z.v.calm || twin && z.r > 3 && z.sh !== 'line' || TL.ecs.length > 3) continue;
        TL.ecs.push({ sh: z.sh, x: z.x, z: z.z, dir: z.dir, r: z.r, r2: z.r2, arc: z.arc, len: z.len, hw: z.hw, t: 0, w: wait }); if (twin && !TL.st && f.st === 'pat' && !f.dash && !f.jump) { f.run = null; f.st = 'move'; f.cool = 3.4; }
      }
      for (const q of TL.ecs) { q.t += dt; if (q.t < q.w || q.dn) continue; q.dn = 1; const z = TL.zone(f, twin ? '늦게 따라 치기' : '메아리', { sh: q.sh, r: q.r, r2: q.r2, arc: q.arc / D2R, len: q.len, hw: q.hw, warn: TL.lead(1.25, Math.min(2.6, q.sh === 'line' ? q.hw : q.r)), fx: 'soripop', fs: Math.min(1.5, (q.r || 2) / 2) }, q.x, q.z, { dir: q.dir, ech: 1, c: [1, .6, .16] }); GM.did.echo = (GM.did.echo || 0) + 1; if (twin && f.st === 'move' && !f.run) play(f.an, 'ready2', 1, .1, 1); } TL.ecs = TL.ecs.filter(q => !q.dn); if (twin) f.spd = TL.ecs.length || W.zones.some(z => z.ech && !z.dead) ? 1.7 : 1;
    },
    clash(e, z) { const R = TL.tg; TL.ecs = []; e.spd = 1; if (TL.st) TL.stormEnd(1); GM.did.clash = (GM.did.clash || 0) + 1; TL.wpop('w_쿵', e.x, e.z, 2.6, 3); fx('counter', e.x, 0, e.z, { s: 1.3 }); sfx('heavy'); sfx('bong'); won(R, e, 0, R.got ? '쿵! 또 저희끼리 부딪혔다' : '쿵! 저희끼리 부딪혔다'); play(e.an, 'quarrel', 1, .05, 1); },
    st_twin(dt, h, S, e) { if (S.i >= S.n) return S.in ? TL.stormEnd() : (S.in = 1, S.w = .8, 0); const w = TL.lead(1.1, 2.3), o = S.i % 2, s = o ? 1 : -1; TL.zone(e, o ? '오른쪽 쿵' : '왼쪽 쿵', { sh: 'circle', r: 2.3, warn: w, fx: 'slam', fs: 1 }, h.x + h.vx * w * .5, h.z + h.vz * w * .5); play(e.an, o ? 'ready2' : 'ready', 1, .08, 1); TL.after(w * .9, () => { if (e.st === 'act') play(e.an, o ? 'atk2' : 'atk', 1, .05, 1); }); S.i++; S.w = w * .72; },
    echoGoal(h) { const e = TL.tg.e, q = TL.ecs[0] || W.zones.find(z => z.ech && !z.dead && z.t < z.warn); if (!q) return null; const dx = q.x - e.x, dz = q.z - e.z, d = hyp(dx, dz) || 1; return { x: q.x + dx / d * 3.6, z: q.z + dz / d * 3.6, r: .6, w: 1.2 }; },

    // ── 4장 장터. 목소리가 뒤바뀐 심사위원: 볼이 부풀면 땡! 빛나는 방석은 박수 받는 자리다
    judgeOn(h) { TL.MSGT = '헉헉, 숨이 찼다. 지금이다!'; const c = TL.cast.mj || { x: h.x + 5, z: h.z - 2 }; delete TL.cast.mj; const e = TL.beast('mjudge', c.x, c.z, TL.P.thp, 1), R = TL.tg = { k: 'judge4', e, n: 1, t: 0, got: 0, need: 2, tk: 1, sw: 3.4 }; quake(2, .3); TL.floor(R); TL.chat('jg', h, { e, near: 1, gap, end: () => { R.on = 1; GM.tell('mid', e); TL.after(.8, () => GM.tell('teach', 'cush')); } }); },
    judge4(dt, h, R) {
      const e = R.e, T = DB.rule.tale; if (R.bye !== undefined) return TL.byeStep(R, dt); R.t += dt; if (e.gone || e.dead) return TL.ended(); if (e.st === 'leave') return; TL.reel(e, h); const end = () => { TL.cus = []; TL.bye(R, 'by4', 'mj', 3.9, 2); };
      if (R.hit) { const k = rest(R, e, dt); if (k > 0) return void end(); if (!k) { R.sw = 5; TL.after(.3, () => TL.voice('kid', 'more4m', 2.4)); } return; }
      if (R.z) {
        const z = R.z; if (!z.dead && z.t < z.warn + .02) { if (rr() < dt * 5) fx('sparkup', e.x + (rr() - .5) * 3, 0, e.z + .5, { s: .5 }); return; } const ok = h.down <= 0 && TL.cus.some(c => hyp(c.x - h.x, c.z - h.z) < c.r + .1); R.z = null; TL.cus = []; e.st = 'move'; e.cool = 1.4; sfx('bell'); fxShake = Math.max(fxShake, .3); TL.wpop('w_챙', e.x, e.z, 2.8, 3.4);
        if (!ok) { play(e.an, 'talk', 1, .1); W.msg = { text: '땡! 다음에는 빛나는 방석으로', t: 2.2, bad: 1 }; R.sw = 6.5; return; } GM.did.cush = (GM.did.cush || 0) + 1; fx('clap3', h.x, 0, h.z); sfx('win1'); const v = TL.dl.vil; if (v) { v.ht = W.t + 1.6; vo('vil', 'o4j', 1.8, v); } return won(R, e, 0, R.got ? '짝짝짝! 박수가 멈추지 않는다' : '짝짝짝! 박수 소리에 어리둥절하다');
      }
      if (R.t > T.wait + 16 && !TL.st) { R.got = R.need; return void end(); } if ((R.sw -= dt) <= 0 && !TL.st && e.st === 'move' && !e.run && !e.jump && !e.dash) return TL.swellOn(h, e, R); TL.stormy(e, dt, 'moo');
    },
    swellOn(h, e, R) {
      R.sw = 9; cancel(e); e.st = 'act'; play(e.an, 'swell', 1, .1, 1); sfx('suckin'); const no = [{ x: e.x, z: e.z - .6 }, { x: e.x, z: e.z + 1 }], a0 = rr() * TAU, n = GM.df.more ? 2 : 3; TL.cus = Array.from({ length: n }, (_, i) => { const a = a0 + i * TAU / n, d = 3.7 * GM.cr, [x, z] = TL.openAt(h.x + Math.cos(a) * d, h.z + Math.sin(a) * d * .8, no), c = { x, z, r: 1.55, up: W.t + i * .08 }; no.push(c); return c; }); const w = TL.lead(3.1, 3); R.z = TL.zone(e, '땡!', { sh: 'safe', r: 40, warn: w, act: .16, fx: '' }, h.x, h.z, { holes: TL.cus }); if ((GM.did.cush || 0) < 1) W.msg = { text: '볼이 부푼다! 빛나는 방석으로!', t: 2.4, bad: 1 }; TL.react('storm', 'swell');
    },
    st_moo(dt, h, S, e) { if (S.i >= Math.min(4, S.n)) return S.in ? TL.stormEnd() : (S.in = 1, S.w = 1.6, 0); const a = Math.atan2(h.z - e.z, h.x - e.x); TL.zone(e, '음매애!', { sh: 'ring', r: 10, hw: .42, warn: TL.lead(1, 1), act: 2.6, gapA: 92, gapS: 1, fx: '', art: 'soris' }, e.x, e.z, { dir: a + (S.i % 2 ? .9 : -.9) }); play(e.an, 'roar', 1, .08, 1); TL.after(.9, () => sfx('horn')); S.i++; S.w = TL.ringW(); },

    // ── 5장. 늦게 따라오는 또 하나의 나: 내가 지나온 길을 세 박자 늦게 그대로 밟는다. 금 간 바위 사이를 빠져나가면 뒤따르다 쿵
    selfOn(h) {
      TL.MSGT = '헉헉, 메아리도 숨이 찼다. 지금이다!'; const p = TL.was(3), x = hyp(p.x - h.x, p.z - h.z) > 3 ? p.x : h.x + 6, z = hyp(p.x - h.x, p.z - h.z) > 3 ? p.z : h.z - 2, e = TL.beast('echo3', x, z, TL.P.thp, 1), R = TL.tg = { k: 'self5', e, n: 1, t: 0, got: 0, need: 2, tk: 1, at: 5 }; fx('soripop', x, .6, z, { s: 2 }); sfx('wish'); TL.wpop('w_야호', x, z, 2, 2.6); TL.floor(R);
      TL.chat('ec', h, { e, near: 1, gap, end: r => { R.on = 1; TL.trl = []; GM.tell('mid', e); TL.rocksOn(r); TL.after(.8, () => GM.tell('teach', 'rock3')); } });
    },
    rocksOn(h) { while (TL.rocks.filter(r => !r.br && !r.dn).length < 2) { const s = TL.rocks.length % 2 ? 1 : -1, [x, z] = TL.openAt(h.x + s * 5.4 * GM.cr, h.z + (rr() - .4) * 3, TL.rocks.filter(r => !r.br)); TL.rocks.push({ x, z, up: W.t + .1, arm: 0 }); W.clr.push({ x, z, r: 3.2 }); fx('step_big', x, 0, z, { s: 1.4 }); } sfx('heavy'); },
    self5(dt, h, R) {
      const e = R.e, T = DB.rule.tale; if (R.bye !== undefined) { if (R.bye < .5 && TL.cast.ec && !TL.cast.ec.out) { const c = TL.cast.ec; c.out = .6; fx('sparkup', c.x, 0, c.z, { s: 1.3 }); sfx('wish'); } return TL.byeStep(R, dt); } R.t += dt; if (e.gone || e.dead) return TL.ended(); if (e.st === 'leave') return; TL.reel(e, h); const end = () => { for (const r of TL.rocks) r.dn = r.dn || W.t; TL.bye(R, 'byec', 'ec'); };
      if (R.hit) { const k = rest(R, e, dt); if (k > 0) return void end(); if (!k) { TL.rocksOn(h); const more = () => { if (TL.tg !== R || R.hit || R.bye !== undefined) return; if (W.t < TL.sayT) return void TL.after(.3, more); TL.say('sis', 'more5', { pri: 3, sec: 2.6 }); }; TL.after(.3, more); } return; }
      if (R.on) { e.wf = TL.selfWalk; for (const r of TL.rocks) if (!r.br && !r.dn && hyp(r.x - h.x, r.z - h.z) > 17) { const [x, z] = TL.spot(5.6); Object.assign(r, { x, z, up: W.t, arm: 0 }); W.clr.push({ x, z, r: 3.2 }); } if ((R.at -= dt) <= 0 && e.st === 'move' && !e.run && !TL.st && hyp(e.x - h.x, e.z - h.z) < 8 && !TL.rocks.some(r => r.arm && !r.br)) { R.at = 6; startPat(e, pick(['ec_yaho', 'ec_bell'])); } }
      if (R.t > T.wait + 20 && !TL.st) { R.got = R.need; return void end(); } if (!TL.rocks.some(r => r.arm && !r.br)) TL.stormy(e, dt, 'step3');
    },
    selfWalk(e) { const q = TL.was(2.2), v = Math.min(9, Math.max(e.d.speed, hyp(q.x - e.x, q.z - e.z) * 2.6)), dx = q.x - e.x, dz = q.z - e.z, d = hyp(dx, dz); return d < .15 ? [0, 0] : [dx / d * v, dz / d * v]; },
    rockStep(dt, h) {
      TL.rocks = TL.rocks.filter(r => !(r.dn && W.t - r.dn > .6) && !(r.br && W.t - r.br > 6)); const R = TL.tg && TL.tg.k === 'self5' && TL.tg.bye === undefined ? TL.tg : null; if (!R || !R.on || R.hit) return; const e = R.e;
      for (const r of TL.rocks) { if (r.br || r.dn) continue; if (h.down <= 0 && Math.abs(h.x - r.x) < 1.15 && Math.abs(h.z - r.z) < .7) { if (!r.arm) { sfx('chime'); fx('ttkpop', r.x, 0, r.z, { s: .8 }); } r.arm = W.t; } if (r.arm && W.t - r.arm > 8) r.arm = 0; if (r.arm && W.t - r.arm > .5 && hyp(e.x - r.x, e.z - r.z) < 1.25 && e.st !== 'stun') return TL.rockHit(r, e, R); }
    },
    rockHit(r, e, R) { r.br = W.t; r.arm = 0; e.x = r.x; e.z = r.z + .15; GM.did.rock = (GM.did.rock || 0) + 1; if (TL.st) TL.stormEnd(1); cancel(e); sfx('heavy'); sfx('jar'); sfx('bong'); fxShake = Math.max(fxShake, .5); fx('slam', r.x, 0, r.z, { s: 1.6 }); for (const s of [-1, 1]) fx('crumbs', r.x + s * 1.5, .8, r.z, { s: 1.6 }); TL.wpop('w_쿵', r.x, r.z, 2.6, 2.8); vo('echo3', 'bump', 1.8, e); won(R, e, 0, R.got ? '쿵! 또 끼었다' : '쿵! 바위 사이에 끼었다'); },
    rockGoal(h) { const L = TL.rocks.filter(r => !r.br && !r.dn), a = L.find(r => r.arm), r = a || near(L, h); if (!r) return null; if (a) return { x: r.x, z: r.z + (h.z >= r.z ? 4.4 : -4.4), r: .8, w: 1.6 }; const s = h.z >= r.z ? 1 : -1; return Math.abs(h.x - r.x) > .7 && Math.abs(h.z - r.z) < 1.6 ? { x: r.x, z: r.z + s * 2.2, r: .5, w: 1.8 } : { x: r.x, z: r.z, r: .2, w: 2 }; },
    st_step3(dt, h, S, e) { const T = 2.6 + (GM.df.stN || 4) * .45; if (!S.in) { S.in = 1; S.b = S.g = 0; play(e.an, 'roar', .8, .1, 1); } S.b += dt; if ((S.g -= dt) <= 0) { S.g = .32 / (GM.df.stV || 1); const p = TL.was(.35); TL.zone(e, '되밟는 발자국', { sh: 'circle', r: 1.2, warn: TL.lead(.95, 1.2), fx: 'slam', fs: .7 }, p.x, p.z); } if (S.b > T) { S.k = 'tired'; S.w = 1; } },
    // 두 번째로 고르는 곳: 굴에서 삼킨 소리들이 새어 나오고, 혹이 자장가를 듣고 있다
    pick2(h) { TL.line.k = 1; GM.heal(1); TL.soft = .5; for (const r of TL.rocks) r.dn = r.dn || W.t; TL.mvOn('cave5', h, () => { TL.halt = 1; TL.sweep('scrap'); TL.after(.5, () => TL.ask('b')); }); },

    // ── 6장. 삼킨 소리들을 흉내 내는 혹
    bossIn(h) { TL.lullOn(); TL.rumble(h.x + 15, h.z - 3.4, h.x + 7, h.z - 3.6, q => TL.mvOn('boss3', q, r => { const c = TL.cast.tg; TL.halt = 0; GM.enter(r); if (c) { c.tx = W.arena.x; c.tz = W.arena.z - 4.4; c.sp = 8; } })); },
    bossOn(A) {
      const b = GM.bosses[0], c = TL.cast.tg; if (c) { b.x = c.x; b.z = c.z; b.cool = 1; } b.res = DB.rule.tale.resB; b.sw = DB.rule.tale.first; delete TL.cast.tg; TL.write('t3_p6b'); TL.pads = []; TL.pots = []; TL.ecs = []; TL.bs = { s: 0, ok: 0, gt: -1, t: 0, mk: 0, mt: 0 }; b.st1 = 1; TL.kidsOn('ground', A.x - A.r * .9, A.z - A.r * .42);
      const C = TL.cast; if (!C.sz) cst('sz', 'sangs', '', A.x + A.r * 1.2, A.z - A.r * .5, 4.2); if (!C.st) cst('st', 'suttak', '', A.x + A.r * 1.3, A.z - A.r * .2, 3.4); Object.assign(C.sz, { tx: A.x + A.r * .84, tz: A.z - A.r * .56, sp: 8, out: undefined }); Object.assign(C.st, { tx: A.x + A.r * 1.02, tz: A.z - A.r * .16, sp: 8, out: undefined }); free(C.sz); free(C.st); TL.stage(0, b, A);
    },
    stage(n, b) { Object.assign(TL.bs, { s: n, ok: 0, gt: -1, hint: 0, t: 0, re: 2 }); b.inv = 0; b.lo = Math.round(b.mhp * TL.LO[n]); TL.padT = TL.potT = 1.2; TL.pads = []; TL.ecs = []; if (n) TL.stormEnd(1); b.sw = n ? 4 : 3; GM.log.push([Math.round(GM.T + GM.bossT), '보스 ' + (n + 1) + '단계']); GM.tell('stage', n); if (!n) TL.maskOn(b, 0); else { b.pats = null; b.an.skin = n > 1 ? 'big' : ''; fx('ttkpop', b.x, 2, b.z, { s: 2 }); } },
    maskOn(b, k) { const B = TL.bs; B.mk = k; B.mt = 0; b.an.skin = 'm' + (k + 1); b.pats = [['hk_cock'], ['hk_totem'], ['hk_gong']][k]; fx('ttkpop', b.x, 2.4, b.z, { s: 2 }); sfx('popup'); if (B.t > 1) vo('hok', 'mask' + (k + 1), 1.8, b); },
    boss(dt) {
      const A = W.arena, b = GM.bosses[0], B = TL.bs, h = W.hero; TL.tick(dt, h); if (!B || !b || !A || b.dead) return; B.t += dt; TL.tough(dt, b); TL.line.k = Math.max(TL.line.k, Math.min(.97, 1 - b.hp / b.mhp)); if (B.say) return TL.sayStep(dt, b, A);
      if (b.hp <= b.lo + .5) { if (B.ok && B.s < 2) return TL.stage(B.s + 1, b, A); if (B.gt < 0 && b.st !== 'stun') { if (B.s === 2) return TL.sayOn(b, A); B.gt = 0; b.inv = 1; b.open = null; TL.duo('gate' + (B.s + 1), b); GM.tell('gate', B.s); GM.log.push([Math.round(GM.T + GM.bossT), '버티기 ' + (B.s + 1)]); } }
      if (!B.s && !B.ok && (B.mt += dt) > 10 && b.st === 'move' && !b.run && !TL.st) TL.maskOn(b, (B.mk + 1) % 3); TL.stormy(b, dt, TL.BST[B.s]); if (B.gt >= 0) { B.gt += dt; if (B.gt > 5 && !B.hint) { B.hint = 1; TL.say('bro', 'g' + (B.s + 1), { pri: 3, sec: 4 }); } if (B.gt > 13 && b.st === 'move' && !b.run && !b.jump) { vo('hok', 'tire', 2.4, b); GM.did.tired = (GM.did.tired || 0) + 1; return TL.crack(b, '혹이 제풀에 지쳤다', 'tire'); } } b.mad = b.ph > 0 || b.rage > 0 || B.gt >= 0 ? 1 : 0;
    },
    crack(b, text, how) { const B = TL.bs, gated = B.gt >= 0; b.inv = 0; if (how !== 'tire') GM.did.trick = (GM.did.trick || 0) + 1; B.ok = 1; B.gt = -1; B.hint = 0; if (!B.s) { b.an.skin = ''; b.pats = ['hk_thud', 'hk_cock']; } if (gated) TL.stage(B.s + 1, b, W.arena); TL.hurt(b, .08); TL.fall(b, 4.6, text); },
    // 이 탈 저 탈: 쪼기, 뛰기, 휘돌기를 번갈아
    st_mask3(dt, h, S, e) {
      if (e.jump) return; if (S.i >= S.n) return TL.stormEnd(); const k = S.i % 3; if (!TL.bs || !TL.bs.ok) { e.an.skin = 'm' + (k + 1); fx('ttkpop', e.x, 2.4, e.z, { s: 1.4 }); sfx('popup'); } S.i++;
      if (k === 1) { TL.hop(e, h, '장승 흉내', 2.7, .6, 6, 1.15); S.w = .2; return; } if (k === 2) { const w = TL.lead(1.2, 2.4), d = hyp(e.x - h.x, e.z - h.z); if (d > 5.4) { const v = Math.min(3, d - 4.6) / d; e.x += (h.x - e.x) * v; e.z += (h.z - e.z) * v; } TL.zone(e, '상쇠 흉내', { sh: 'circle', r: 4, warn: w, fx: 'swipe', fs: 1.4 }, e.x, e.z); play(e.an, 'tail', .8, .08, 1); S.w = w + .2; return; }
      const w = TL.lead(1, 1.4); for (let i = 0; i < 3; i++) TL.after(i * .34, () => { if (e.st === 'act') { TL.zone(e, '수탉 흉내', { sh: 'circle', r: 1.4, warn: w, fx: 'slam', fs: .6 }, h.x + h.vx * w * (.2 + i * .4), h.z + h.vz * w * (.2 + i * .4)); } }); play(e.an, 'atk', .8, .08, 1); S.w = w + .7;
    },
    // 같은 자리를 두 번: 한 번 친 자리가 곧 다시 울린다
    st_again3(dt, h, S, e) { if (S.i >= S.n) return S.in ? TL.stormEnd() : (S.in = 1, S.w = 1.6, 0); const w = TL.lead(1.05, 2.3), x = h.x + h.vx * w * .5, z = h.z + h.vz * w * .5, V = { sh: 'circle', r: 2.3, warn: w, fx: 'slam', fs: 1 }; TL.zone(e, '메아리', V, x, z, { ecd: 1 }); TL.after(w + .25, () => { if (e.st === 'act' && TL.st) TL.zone(e, '되울림', Object.assign({}, V, { fx: 'soripop', warn: w * .9 }), x, z, { ecd: 1, c: [1, .6, .16] }); }); play(e.an, 'atk', .8, .08, 1); S.i++; S.w = w * .95; },
    // 소리 고리와 고리 사이의 뜸. 한 고리가 지나간 뒤에 걸어서 다음 빈틈까지 갈 수 있어야 한다. 걸음이 느릴수록 길다
    ringW() { return Math.max(2.2, 2.6 * 4.3 / W.hero.d.speed / Math.sqrt(GM.df.stV || 1)); },
    st_loud3(dt, h, S, e) { if (S.i >= Math.min(5, S.n)) return S.in ? TL.stormEnd() : (S.in = 1, S.w = 2, 0); const a = Math.atan2(h.z - e.z, h.x - e.x); TL.zone(e, '온 세상 소리', { sh: 'ring', r: 12, hw: .42, warn: TL.lead(1, 1), act: 3, gapA: 88, gapS: 1, fx: '', art: 'soris' }, e.x, e.z, { dir: a + (S.i % 2 ? .85 : -.85) }); play(e.an, 'roar', 1, .08, 1); sfx('horn'); S.i++; S.w = TL.ringW(); },

    // ── 마지막: 때리지 않고 참말을 들려준다. 소리는 내 곁에서만 나니, 말할 사람 곁에 내가 서 있어야 한다
    sayOn(b, A) {
      const B = TL.bs, P = ['hk_spit', 'hk_line', 'hk_roll']; TL.stormEnd(1); cancel(b); b.jump = null; b.y = 0; b.st = 'act'; b.inv = 1; b.open = null; b.mood = 'w'; play(b.an, 'stun', .8, .1, 1); for (const z of W.zones) if (z.own === b) z.dead = 1; W.shots.length = 0; for (const g of W.gims) g.done = 1; for (const e of W.en) if (e !== b && !e.dead) e.dead = { t: 0, m: 'page', d: hyp(e.x - b.x, e.z - b.z) * .04, ra: Math.atan2(e.z - b.z, e.x - b.x) };
      SK.clear(); GM.pullAll(); TL.duo('say', b); const D = Math.max(0, TL.dq[TL.dq.length - 1].t) + 2; if (rr() < .5) P.reverse(); B.pr = 1; B.gt = 0; TL.pads = []; TL.pots = []; TL.ecs = []; W.soft = GM.df.more ? 0 : 1; B.say = { t: -D, st: 'wait', w: 0, gap: 2, P, k: 0, n: 0, stay: 0, end: 0, on: null }; GM.tell('gate', 2); GM.log.push([Math.round(GM.T + GM.bossT), '참말 들려주기']);
    },
    // i번째로 말할 사람: 노래 영감, 수탉과 상쇠, 그리고 혹
    sayGo(i) {
      const A = W.arena, S = TL.bs.say, b = GM.bosses[0], K = TL.kids, C = TL.cast; S.n = i; S.stay = 0; S.w = 0; S.at = 0; S.on = i === 0 ? { x: A.x - A.r * .5, z: A.z + .2, r: 2.4, len: 6, mk: 'nor' } : i === 1 ? { x: A.x + A.r * .5, z: A.z + .2, r: 2.4, len: 4.4, mk: 'i_sangmo' } : { x: b.x, z: b.z, r: b.d.r + 2.7, len: 3, mk: 'hokN' }; if (i < 2) sfx('chime');
      if (!i && K) { K.bro.go = { x: S.on.x - 1.7, z: S.on.z - .7, sp: 5 }; K.bro.jump = 1; } if (i === 1) { if (K) TL.kidBack(.2); Object.assign(C.sz, { tx: S.on.x + 2, tz: S.on.z - .9 }); Object.assign(C.st, { tx: S.on.x + 3.6, tz: S.on.z + .6 }); } TL.after(.3, () => { const s = TL.kids && TL.kids.sis, h = W.hero; if (!S.on || hyp(h.x - S.on.x, h.z - S.on.z) > S.on.r) vo('ppul', 'go' + (i + 1), 2.2, s); });
    },
    sayStep(dt, b, A) {
      const B = TL.bs, S = B.say, h = W.hero; S.t += dt; if (S.end) { b.vx = b.vz = 0; return TL.sayEnd(dt, b, S); } if (S.t < 0) { b.vx = b.vz = 0; h.inv = Math.max(h.inv, .1); return; } if (!S.hi) { S.hi = 1; b.st = 'move'; b.mood = 's'; W.msg = { text: '때리지 말고, 말할 사람 곁에 서 주자!', t: 3, good: 1 }; sfx('wish'); TL.sayGo(0); } if (S.nx !== undefined) { b.cool = 9; if ((S.nx -= dt) <= 0) { S.nx = undefined; TL.sayGo(S.n + 1); S.gap = 1.1; } }
      const o = S.on, last = S.n > 1; if (last) { o.x = b.x; o.z = b.z; }
      if (S.st === 'wait') { b.cool = 9; if (b.st === 'move' && !(b.rage > 0) && S.nx === undefined && (S.w += dt) >= S.gap) { startPat(b, last ? 'hk_loud' : S.P[S.k++ % 3]); S.st = 'run'; if (last) { W.msg = { text: '큰 것이 온다! 이것만 피하자!', t: 2.4, bad: 1 }; b.mood = 's'; } } }
      else if (S.st === 'run') { if (!b.run && !b.dash && !b.jump && !W.zones.some(z => z.own === b && !z.dead && !z.calm)) { b.open = null; b.cool = 9; S.st = 'wait'; S.w = 0; S.gap = 2.4; if (last) { S.st = 'stay'; S.t2 = 0; b.st = 'act'; b.mood = 'o'; play(b.an, 'stun', .7, .1, 1); fx('counter', b.x, 0, b.z, { s: 1.2 }); sfx('plop'); fxShake = Math.max(fxShake, .3); W.msg = { text: '혹이 숨이 찼다! 곁에 가서 말해 주자', t: 3, good: 1 }; } } }
      if (last && S.st !== 'stay' || S.nx !== undefined) return; if (last) { b.vx = b.vz = 0; S.t2 += dt; if (S.t2 < .5) return; } if ((S.idle = (S.idle || 0) + dt) > 14) { S.idle = 0; TL.say('bro', 'g3', { pri: 3, sec: 3.4 }); } if (hyp(h.x - o.x, h.z - o.z) > o.r || h.down > 0) return; S.idle = 0; const was = S.stay; S.stay += dt; if (Math.floor(S.stay) > Math.floor(was) || !was) { sfx('chime'); fx('sparkup', o.x + (rr() - .5) * 2, 0, o.z + .5, { s: .7 }); }
      const say = (t, f) => { if (was <= t && S.stay > t) f(); }, K = TL.kids, C = TL.cast; if (S.n === 0) { const nor = id => { K.bro.art = 'norO'; K.bro.artT = W.t + 1.4; K.bro.jump = .5; vo('nor', id, 2.1, K.bro); }; say(0, () => nor('sp1a')); say(2, () => nor('sp1b')); say(4, () => nor('sp1c')); } if (S.n === 1) { say(0, () => { act(C.st, 'roar', 1, 1.2); vo('suttak', 'sp2a', 1.6, C.st); sfx('crow'); }); say(1.5, () => { act(C.sz, 'talk', 1, 1.4); vo('sangs', 'sp2b', 1.7, C.sz); sfx('bell'); }); say(3, () => { K.sis.jump = K.bro.jump = 1.4; vo('ppul', 'sp2c', 1.6, K.sis); }); } if (last && !was) { b.mood = 'w'; play(b.an, 'nap', .7, .15, 1); }
      if (S.stay < o.len) return; if (last) { S.end = 1e-6; W.slow = .5; W.slowT = .5; W.soft = 0; for (const z of W.zones) z.dead = 1; return; }
      S.nx = 1.5; fxShake = Math.max(fxShake, .25); if (S.n === 0) { TL.write('t3_p6c', { mend: 1 }); TL.line.k = 1; sfx('inkfix'); fx('goldwave', h.x, 0, h.z, { s: 1.1 }); W.msg = { text: '책의 대답이 바뀌었다!', t: 2.6, good: 1 }; b.mood = 'o'; GM.did.truth = 1; } else { sfx('win1'); b.mood = 'o'; for (const [i, w] of ['꼬끼오', '챙', '딸랑', '또닥', '얼쑤', '뎅그렁'].entries()) TL.after(i * .12, () => { const a = i / 6 * TAU; TL.wpop('w_' + w, b.x + Math.cos(a) * 2.6, b.z + Math.sin(a) * 1.6, 1.8, 2); fx('soripop', b.x + Math.cos(a) * 2, 1, b.z, { s: .9 }); }); }
    },
    sayEnd(dt, b, S) {
      const h = W.hero, was = S.end, at = t => was < t && S.end >= t; S.end += dt; h.inv = Math.max(h.inv, 1); if (was <= 1e-6) { GM.did.said = 1; play(h.an, 'wave', 1, .1, 1); h.mood = 'j'; h.moodT = W.t + 3; vo('kid', 'thx', 2.8, h); play(b.an, 'idle', .8, .2); b.mood = 'o'; b.an.ft = h.x < b.x ? -1 : 1; sfx('wish'); b.an.skin = ''; }
      if (at(3)) { b.mood = 'n'; vo('hok', 'no3', 1.7, b); } if (at(4.7)) { h.mood = 'o'; h.moodT = W.t + 1; vo('kid', 'huh3', 1, h); } if (at(5.8)) { b.mood = 'l'; vo('hok', 'yes3', 2.8, b); fx('thanks', b.x, 0, b.z); sfx('inkfix'); fx('goldwave', b.x, 0, b.z, { s: .8 }); play(b.an, 'sing', 1, .15, 1); } if (at(8.5)) { h.mood = 'j'; h.moodT = W.t + 2; vo('kid', 'own3', 2, h); }
      const re = TL.told('tlz') ? 0 : 6.4; if (re && at(10.6)) { GM.tell('voice', { who: 'gran', text: TL.words('tlz')[0], t: 4, rd: 'gm' }); sfx('wish'); } if (re && at(14.4)) { h.mood = 'j'; h.moodT = W.t + 2; vo('kid', 'tlk', 2, h); }
      if (S.end > 5.8) { b.s += (2.6 - b.s) * Math.min(1, dt * 1.6); if (rr() < dt * (S.end > 10.4 ? 3 : 9)) { const a = rr() * TAU; fx('sparkup', b.x + (rr() - .5) * 3, 0, b.z + rr(), { s: .7 }); TL.wpop('w_' + pick(['꼬끼오', '챙', '딸랑', '또닥', '얼쑤', '뎅그렁', '야호', '맹꽁', '덩']), b.x + Math.cos(a) * 4, b.z + Math.sin(a) * 2.4, 1.4, 1.4); sfx('plop'); } } if (S.end < 10.3 + re) return; TL.ear().tlz = 1;
      const x = b.x, z = b.z; b.d = Object.assign({}, b.d, { dieFx: 'sparkup' }); b.inv = 0; b.lo = 0; b.hp = 0; kill(b, 0, 1, 0); b.gone = 1; cst('hk', 'hokK', '', x, z, 2.6, { face: 'l' }); fx('confetti', x, 0, z);
    },

    draw4(t, D) {
      const { see, warm, glow, ring, chev, end } = D; for (const q of TL.ecs) { const k = clamp(q.t / q.w, 0, 1); tele({ sh: SHN[q.sh], x: q.x, z: q.z, r: q.r || 0, r2: q.r2 || 0, dir: q.dir, arc: (q.arc || 0) / 2, len: q.sh === 'line' ? q.len : 0, hw: q.hw || 0, p: .02, a: .3 + .3 * k, c: [1, .78, .3] }); const c = q.sh === 'line' ? { x: q.x + Math.cos(q.dir) * q.len / 2, z: q.z + Math.sin(q.dir) * q.len / 2 } : q, u = U(.5 + Math.sin(t * 7) * .1); put('over', 'soris', c.x, u[0], c.z + u[1], 1.3, .95, { m: 2, a: .85 }); }
      for (const c of TL.cus) { const s = TL.up(c, 1); if (!s) continue; const p = 1 + .05 * Math.sin(t * 7); ring(c.x, c.z, 3.9 * s * p, .95); glow(c.x, c.z, 5.4, [1, .84, .42], .7); warm(c.x, c.z + .4, 5, 1.1); put('under', 'bangs', c.x, .05, c.z, 2.9 * s, 2.5 * s, { m: 1 }); chev(c.x, c.z, 1.5); }
      for (const r of TL.rocks) { const s = TL.up(r, 2.9) * end(r); if (!s) continue; const w = 1.72, br = r.br ? 1 : 0, a = r.br ? clamp((6 - (W.t - r.br)) * 2, 0, 1) : 1; if (!br && TL.tg && !TL.tg.hit) { const g = r.arm ? [1, .84, .42] : JADE; ring(r.x, r.z, 2.9, .75 + .25 * Math.sin(t * (r.arm ? 14 : 7)), g); glow(r.x, r.z, 4, r.arm ? [1, .84, .42] : [.5, 1, .85], .5); if (!r.arm) chev(r.x, r.z, 1.7); } for (const q of [-1, 1]) { const j = r.arm ? Math.sin(t * 40) * .02 : 0; sha(r.x + q * w, r.z, 2.2, .7 * a); put('stand', br ? 'bawB' : q < 0 ? 'bawiC' : 'bawi', r.x + q * w + j, 0, r.z, br ? 2.5 : 2.9 * (q < 0 ? 1 : .9), br ? 2.5 : s * (q < 0 ? 1 : .9), { lit: 1, a: a * see({ x: r.x + q * w, z: r.z }, 1, 2.4) }); } }
      const S = TL.bs && TL.bs.say; if (S && S.on && !S.end && S.nx === undefined && (S.n < 2 || S.st === 'stay')) { const o = S.on, R = o.r; tele({ sh: 0, x: o.x, z: o.z, r: R, p: clamp(S.stay / o.len, .02, 1), a: .62, c: [.95, .68, .2] }); ring(o.x, o.z, R * 2.07, .7 + .3 * Math.sin(t * 7), [1, .84, .42]); warm(o.x, o.z + 1.2, 7, 1.1); if (S.n < 2) chev(o.x, o.z, 1.6); }
    },
  });

  // ── 배경. [그림, 여기까지의 비율, 크기, 그림자]
  Object.assign(SCENES, {
    dawn3: { hut: .3, L: [['jars', .1, 1.2, 1.1], ['gamT', .18, 4.8, 3.6], ['ult', .25, 2.5, 2.4], ['reeds', .34, 2.1, 0]], g: [.94, 1, .96] }, pass3: { hut: 0, L: [['pine', .16, 5.6, 4], ['sotd', .22, 4.4, 1.4], ['cairn', .27, 3.2, 2.6], ['reeds', .4, 2.3, 0]], g: [1.08, 1, .74] },
    yard3: { hut: 0, L: [['pine', .15, 5.8, 4], ['cheong', .22, 4, 1.4], ['jars', .28, 1.2, 1.1], ['reeds', .36, 2, 0]], g: [.9, .94, 1.02] }, far4: { hut: .4, L: [['gamT', .14, 4.8, 3.6], ['ult', .22, 2.5, 2.4], ['jars', .28, 1.2, 1.1]], g: [1.08, 1.04, .74] },
    fair4: { hut: .2, L: [['cheong', .09, 3.9, 1.3], ['sotd', .14, 4.4, 1.4], ['gamT', .2, 4.6, 3.4], ['jars', .26, 1.2, 1.1]], g: [1.14, .98, .72] }, gorge5: { hut: 0, L: [['gidu', .16, 5.4, 3.4], ['pine', .22, 5, 3.6], ['stone', .3, 2.4, 2.2], ['reeds', .4, 2.2, 0]], g: [.96, .92, 1.04] },
    cave6: { hut: 0, L: [['gidu', .2, 6, 3.6], ['stone', .3, 2.6, 2.4], ['reeds', .36, 2.2, 0]], g: [.8, .84, 1.12] },
  });

  // ── 장과 장을 잇는 장면
  const jog = (M, h) => { const m = TL.mom, X = h.x, Z = h.z; m.x = X - 12.5; m.z = Z - .5; M.v = { x: X - .5, z: Z - .8, y: 2 }; return () => { m.go = null; if (hyp(m.x - h.x, m.z - h.z) > 5) { m.x = X - 1.9; m.z = Z - .4; } }; };
  // 1장: 아무 소리도 나지 않는 새벽. 영감이 입만 벙긋거린다. 내 목소리에 온 마을이 돌아본다
  SCN.o_r1 = (M, h) => {
    const m = TL.mom, v = TL.dl.vil, X = h.x, Z = h.z, old = TL.told('op1'); m.x = X - 2.7; m.z = Z - .9; m.go = null; m.stay = 1; m.f = 1; if (v) v.f = 1; M.v = { x: X + .6, z: Z - 1.6, y: 2 }; M.talk = old ? 0 : 1; if (!old) W.nrT = .6; const look = () => { if (!v) return; v.f = -1; v.ht = W.t + .55; m.jump = .6; punch(h.an, 6, 0); sfx('still'); };
    M.f = () => { if (M.hs) TL.hush(1); M.v.x = (m.x + h.x) / 2 + .8; };
    M.B = [[2.7, () => GM.tell('hush1', 1)], ...(old ? [] : [[1.5, () => { }], ...read3('tl1')]), [2.7, () => { W.msg = { text: TL.words('quiet1')[0], t: 2.7 }; M.after(1.1, () => { m.jump = .9; TL.norFace(); }); M.after(1.9, () => TL.meet('nor', m)); }], ...(old ? [[2.2, () => { TL.voice('kid', 'call', 2.2, h); M.after(.7, look); }]] : TL.lines('op1', h, null, { 0: () => M.after(.8, look), 1: () => { m.jump = .6; }, 3: () => { m.jump = 1; }, 5: () => { m.art = 'norS'; m.artT = W.t + 2; }, 6: () => { for (const k of ['bmb', 'bmc']) if (TL.dl[k]) TL.dl[k].ht = W.t + .55; sfx('coin'); } })), [old ? 1 : 1.2, () => { GM.tell('hush1', 0); TL.burst(7, h); M.hs = !old; }], ...(old ? [] : TL.lines('op2', h))];
    M.fin = () => { W.nrT = 0; GM.tell('hush1', 0); TL.hush(0); TL.ear().op1 = 1; m.stay = 0; m.go = null; m.art = 'nor'; if (v) v.f = -1; if (hyp(m.x - h.x, m.z - h.z) > 5) { m.x = h.x - 1.9; m.z = h.z - .4; } };
  };
  SCN.e_r1 = (M, h) => { const m = TL.mom, x = m.x, z = m.z, c = TL.cast.st; M.v = { x: x + 4, z, y: 2 }; M.B = [[3.5, () => { m.stay = 0; TL.voice('kid', 'e1k', 3.4, h); if (c) act(c, 'roar', 1, 1.6); }], [2.5, () => { TL.voice('kid', 'e1k2', 2.5, h); TL.tracks(x + 2.5, z + .6, x + 13, z + .2, 1.6); m.art = 'norO'; m.artT = W.t + 1.6; m.jump = .8; }], [1.8, () => { m.go = { x: x + 14, z: z - .2, sp: 7 }; m.jump = .4; sfx('dash'); }]]; };
  // 2장: 고개에 장승 둘이 서 있다. 아무리 불러도 대답이 없다
  SCN.o_r2 = (M, h) => {
    const m = TL.mom, at = jog(M, h), b = TL.base, old = TL.told('op3'), js = TL.cast.js; M.talk = old ? 0 : 1; M.v = { x: b.x, z: b.z + 2.4, y: 2.4 }; const eye = [1.9, () => { if (js) { js.face = 'l'; fx('crumbs', js.x, 2.6, js.z, { s: .5 }); sfx('ttuk'); M.after(.9, () => { js.face = 'n'; }); } M.after(.5, () => TL.voice('kid', 'o2g', 2, h)); }];
    M.B = [[1.8, () => { m.go = { x: h.x - 2.1, z: h.z - .4, sp: 7.4 }; }], ...(old ? [] : [[2.7, () => { }], ...read3('tl2')]), ...(old ? [] : TL.lines('op3', h, null, { 2: () => { if (!TL.trk.length) TL.tracks(b.x - 7, b.z + 3, b.x + 8, b.z + 2.6, 1.6); } })), eye, ...(old ? [] : [[2.2, () => { TL.voice('kid', 'o2h', 2.2, h); h.mood = 'o'; h.moodT = W.t + 1.6; m.jump = .8; }]]), [.9, () => TL.burst(9, h, 'kkachi')]]; M.fin = () => { at(); TL.ear().op3 = 1; if (js) js.face = 'n'; };
  };
  // 2장 끝: 할멈 장승이 소리가 든 조약돌을 준다. 하나는 영감 입에 쏙
  SCN.gv2 = (M, h) => {
    const m = TL.mom, g = TL.cast.hm, c = TL.cast.js, D = TL.dl, b = TL.near(h, 10), old = TL.told('gv2'); M.talk = 1; M.v = { x: b.x + 1, z: b.z + 2.4, y: 2.2 }; if (g) { g.still = 0; free(g); const cx = c ? c.tx !== undefined ? c.tx : c.x : 99, by = x => Math.abs(x - cx) < 2.9, far = hyp(g.x - h.x, g.z - h.z) > 5.4; let x = far ? h.x + 3 : g.x; if (by(x)) x = cx + 3; if (far || x !== g.x) TL.comeIn(g, x, far ? h.z - 1.2 : g.z, 4); } if (c) { free(c); }
    const peb = (k, o, t) => M.after(t, () => { if (!g) return; act(g, 'point', 1, 1.2); D[k] = { art: 'i_joyak', x: g.x, z: g.z, s: 1, y: 1.8, x0: g.x, z0: g.z, y0: 1.8, fly: { t: 0, T: .6, o } }; sfx('throw'); M.after(.65, () => sfx('take')); }), sing = () => { m.jump = 1.4; m.art = 'norJ'; m.artT = W.t + 3; sfx('wish'); sfx('take'); fx('confetti', m.x, 0, m.z, { s: .5 }); TL.wpop('w_얼쑤', m.x, m.z, 2.2, 2.9); };
    M.f = () => { TL.stick(m, h); }; M.B = [[.8, () => TL.meet('halm', g)], ...TL.lines(old ? 'gv2_s' : 'gv2', h, null, old ? { 0: () => { peb('pb', h, .9); peb('pb2', m, 1.6); }, 1: sing } : { 0: () => peb('pb', h, .9), 1: () => peb('pb2', m, .7), 2: () => M.after(1, sing), 5: () => { m.art = 'norO'; m.artT = W.t + 5; m.jump = .4; }, 6: () => { m.art = 'norS'; m.artT = W.t + 2; } })];
    M.fin = () => { TL.ear().gv2 = 1; TL.dlOff('pb', 'pb2'); m.go = null; if (!M.gv) { M.gv = 1; giveP('joyak'); } };
  };
  // 2장 끝: 해가 지고, 고개 너머에 불빛이 보인다. 멀리서 "나와라, 노래!"
  SCN.e_r2 = (M, h) => {
    const m = TL.mom, x = m.x, z = m.z, c = TL.cast.js, g = TL.cast.hm; M.v = { x: x + 4, z, y: 2 }; const lamp = () => { for (const [i, k] of [0, 1, 2].entries()) TL.dl['lt' + k] = { art: 'cheong', x: x + 10.5 + i * 1.7, z: z - 2.6 + (i % 2) * .8, s: 2.6, up: W.t + .3 + i * .16, w: .4 }; W.clr.push({ x: x + 12, z: z - .6, r: 3.4 }, { x: x + 9.4, z: z + 1.6, r: 2.4 }, { x: x + 14, z: z + 1.6, r: 2.4 }); if (c) act(c, 'talk', .8, 3); if (g) act(g, 'talk', .8, 3); }; TL.sky3 = hex('#8f86c8'); m.stay = 0; M.B = [...read3('tl2e', '', () => M.after(1.3, lamp)), [2.4, () => TL.voice('kid', 'e2b', 2.4, h)], [2.4, () => { vo('sangs', 'e2c', 2.4, { x: x + 9.6, z: z - 1.4, h: 3 }); sfx('bell'); m.jump = .6; }], [2.6, () => { vo('nor', 'e2m', 2.6, m); m.art = 'norO'; m.artT = W.t + 2; m.jump = .5; }], [1.7, () => { m.go = { x: x + 15, z: z - .2, sp: 7.4 }; sfx('dash'); }]];
  };
  // 3장: 깨비들이 혹을 둘러싸고 노래를 기다린다. 혹은 따라 하기만 한다
  SCN.o_r3 = (M, h) => {
    const b = TL.base, c = TL.cast.sz, k = TL.cast.hk, D = TL.dl, K = TL.kidFree(h.x - 13, b.z + 1.8), old = TL.told('or3a'), hx = b.x - 3.7, hz = b.z + 1.1; D.hide = { art: 'ult', x: h.x, z: h.z + .42, s: 2.1, up: W.t, w: .8 }; K.sis.x = K.sis.gx = b.x + 1.9; K.sis.z = K.sis.gz = b.z + 1; M.v = { x: b.x + 1.4, z: b.z + 2.2, y: 2.2 }; M.talk = old ? 0 : 1;
    const A = TL.lines('or3a', h, null, { 0: () => { TL.meet('sangs', c); sfx('bell'); }, 1: () => TL.meet('hok', k), 2: () => { if (D.kb) D.kb.ht = W.t + .5; }, 3: () => { if (D.kb2) D.kb2.ht = W.t + .5; } }), Q = TL.lines('or3b', h, null, { 0: () => { if (D.hide) D.hide.out = W.t + .5; punch(h.an, 6, 0); TL.kidGo('sis', h.x + 1.9, h.z - .6, 8); M.after(.5, () => TL.meet('ppul', K.sis)); }, 3: () => { TL.kidGo('bro', b.x - 2.3, b.z + 1.7, 7); }, 4: () => { if (c) c.face = 's'; } }), Z = TL.lines('or3c', h, null, { 1: () => { if (k) { act(k, 'suck', 1, 2.2); for (let i = 0; i < 5; i++) M.after(i * .22, () => { const a = rr() * TAU; TL.wpop('w_' + ['맹꽁', '딸랑', '또닥', '얼쑤', '야호'][i], k.x + Math.cos(a) * 2.6, k.z + Math.sin(a) * 1.4, 1.2, 1.4); }); } }, 4: () => { quake(2, .3); } });
    M.f = () => { for (const o of [c, k]) if (o && !o.pose && !(o.tx !== undefined && Math.abs(o.tx - o.x) > .1)) o.an.ft = M.i < A.length + (old ? 1 : 3) ? (o === c ? -1 : 1) : h.x < o.x ? -1 : 1; };
    M.B = [[1.7, () => TL.kidGo('bro', hx - 1.15, hz, 9)], ...(old ? [] : [[2.8, () => { }], ...read3('tl3')]), ...(old ? [...A.slice(0, 2), ...Z.slice(4)] : [...A, ...Q, ...Z]), [.9, () => TL.burst(9, h, 'kkachi')]]; M.fin = () => { TL.ear().or3a = TL.ear().or3b = TL.ear().or3c = 1; TL.dlOff('hide'); TL.home(h); free(k); free(c); };
  };
  // 3장 싸움 뒤: 상쇠가 상모를 준다. 그때 혹이 콜록! 말소리들을 뱉고, 제 발로 폴짝폴짝 달아난다
  SCN.gv3 = (M, h) => {
    const c = TL.cast.sz, b = TL.near(h, 12), D = TL.dl, K = TL.kids, old = TL.told('gv3'), k = TL.cast.hk || cst('hk', 'hokK', '', b.x + .3, b.z + 2, 2.3); if (!c) return; free(k); M.talk = 1; M.v = { x: (c.x + h.x) / 2, z: (c.z + h.z) / 2, y: 2 }; if (hyp(k.x - b.x, k.z - b.z) > 6) TL.comeIn(k, b.x + .3, b.z + 2, 7);
    const smo = () => { act(c, 'talk', 1, 2.2); M.after(1, () => { D.smo = { art: 'i_sangmo', x: c.x, z: c.z, s: 1.2, y: 2.4, x0: c.x, z0: c.z, y0: 2.4, fly: { t: 0, T: .7, o: h } }; sfx('throw'); M.after(.75, () => { sfx('take'); h.mood = 'j'; h.moodT = W.t + 1.6; }); }); };
    const cough = () => { act(k, 'atk', 1, .8); k.face = 'o'; sfx('plop'); sfx('gulp'); fx('soripop', k.x, .4, k.z, { s: 1.6 }); W.msg = { text: '콜록! 혹이 말소리를 뱉었다', t: 2.4, good: 1 }; ['또닥', '얼쑤', '딸랑', '야호'].forEach((w, i) => M.after(i * .16, () => { TL.wpop('w_' + w, k.x - 2 + i * 1.5, k.z + (i % 2) * .8, 1.3, 1.6); fx('soripop', k.x - 2 + i * 1.5, .6, k.z, { s: .7 }); })); for (const q of ['kb', 'kb2']) if (D[q]) D[q].ht = W.t + 1; };
    const run = () => { free(k); k.face = 'n'; k.tx = b.x + 17; k.tz = b.z + 3; k.sp = 6.4; k.out = 3.4; sfx('slip'); if (K) K.sis.jump = 1; }; M.B = [[.9, () => { if (hyp(c.x - h.x, c.z - h.z) > 8) TL.comeIn(c, gap(c, h.x + 3.6, h.z - .8), h.z - .8, 7); }], ...TL.lines(old ? 'gv3_s' : 'gv3', h, null, old ? { 0: () => { smo(); M.after(1.6, cough); }, 1: run } : { 0: smo, 1: () => M.after(.8, cough), 2: run, 4: () => { if (K) { K.bro.jump = 1; } } })];
    M.fin = () => { TL.ear().gv3 = 1; TL.dlOff('smo'); delete TL.cast.hk; free(c); if (!M.gv && GM.book) { M.gv = 1; MEET.gift('sangmo', { x: c.x, z: c.z, s: c.s }); } };
  };
  // 3장 끝: 원작의 뒷이야기. 박 영감이 제 혹도 사 달라고 찾아온다. 건넛마을로 가는 길에서는 달아났던 혹이 돌아와 빈 볼에 착 붙고,
  // 장터로 가는 길에서는 쫓겨난 박 영감이 장에 혹을 팔러 간다. 그 뒤를 따라 다음 장으로 넘어간다. 상쇠가 배웅한다
  const leave3 = (id, who, key) => (M, h) => {
    const b = TL.near(h, 12), K = TL.kidFree(), g = TL.cast.sz, z = b.z + 2.4, D = TL.dl, C = TL.cast, two = key === 'pk', old = TL.told(key), X = hyp(h.x - b.x - 3, h.z - b.z - 2) > 10 ? h.x - 5 : b.x, px = gap(null, X + 8.8, b.z + 1.5), pz = b.z + 1.5; let p = null;
    M.talk = 1; M.v = { x: (X + 3 + px) / 2, z: b.z + 2.2, y: 2 }; TL.kidGo('bro', X - 1.4, z, 7); TL.kidGo('sis', X + .4, z + .3, 7); if (g) { free(g); if (hyp(g.x - X - 4, g.z - b.z - 1.8) > 4) TL.comeIn(g, X + 4, b.z + 1.8, 7); }
    const come1 = () => { if (p) return; p = D.bak = { art: 'bak', x: TL.inX(px + 5), z: pz, tx: px, sp: 8, walk: 1, s: 2.9, f: -1, h: 2.9, w: .7 }; sfx('ttuk'); }, look = a => { if (p) p.art = a; }, stick = () => { const k = C.hk; look('bakT'); if (!p || p.stk) return; p.stk = 1; p.ht = W.t + 1; if (k) { k.hid = 1; k.tx = undefined; k.x = p.x - .8; k.z = p.z; } fx('ttkpop', p.x - .5, 1.8, p.z + .1, { s: 1.6 }); sfx('plop'); fxShake = Math.max(fxShake, .15); };
    const roll = t => M.after(t, () => { if (!p) return; cst('hk', 'hokK', '', p.x + 9, p.z + 1.3, 2.3, { tx: p.x + 1, tz: p.z + .3, sp: 7.4, face: 'l' }); sfx('slip'); }), off = () => { if (!p) return; delete C.hk; p.tx = p.x + 20; p.sp = 7.4; p.out = W.t + 3.2; sfx('dash'); };
    M.f = () => { if (g && !g.pose && g.tx === undefined) g.an.ft = p ? 1 : h.x < g.x ? -1 : 1; };
    const song = () => { look('bakJ'); TL.wpop('w_얼쑤', px - .6, pz, 2.2, 3); M.after(1.2, () => { sfx('plop'); if (K.sis) K.sis.jump = .6; }); }, A = two ? old ? { 1: () => { look('bakS'); roll(.7); M.after(2, stick); } } : { 0: () => TL.meet('bak', p), 1: () => { K.bro.jump = .8; }, 4: song, 5: () => { look('bakS'); roll(1.2); }, 6: () => M.after(.7, stick), 7: () => { stick(); } } : old ? { 1: () => look('bakS') } : { 0: () => TL.meet('bak', p), 1: () => { K.bro.jump = .8; }, 3: () => look('bakS'), 5: () => { off(); K.sis.jump = 1; } };
    M.B = [...(old ? [[1.7, come1]] : read3('tl3p', '', () => M.after(1.5, come1))), ...TL.lines(old ? key + '_s' : key, h, null, A), ...(two && !old ? read3('tl3q', '', off) : []),
      [2.3, () => { if (p && !p.out) off(); TL.say(who, id, { pri: 3, sec: 2.2 }); K[who].jump = .8; }], [2.4, () => { TL.kidGo('bro', X + 16.6, z, 7); TL.kidGo('sis', X + 18.4, z + .3, 7); if (TL.dl.buk) TL.dl.buk.out = W.t + .4; sfx('dash'); if (g) { act(g, 'roar', .8, 2.6); M.after(.5, () => vo('sangs', 'e3w', 2.2, g)); } }]]; M.fin = () => { TL.ear()[key] = 1; };
  };
  SCN.e_r3r = leave3('e3r', 'sis', 'pk'); SCN.e_r3m = leave3('e3m', 'sis', 'pkm');
  // 4장부터: 영감과 뿔이가 뒤에서 달려와 제자리에 선다
  const come = (h, b) => { TL.kidFree(h.x - 13, b.z + 1.8); const [dx, dz] = BASE[b.id][5]; return [2.7, () => { TL.kidGo('bro', b.x + dx - 1.15, b.z + dz, 8.6); TL.kidGo('sis', b.x + dx + .6, b.z + dz + .3, 8.6); }]; }; // 장 제목이 걷힌 뒤에 첫마디가 나온다
  // 4장 건넛마을: 혹 둘을 단 박 영감이 벙거지를 눌러쓰고 숨어 있다
  SCN.o_r4r = (M, h) => {
    const b = TL.base, p = TL.dl.bak, old = TL.told('op4_r'), go = come(h, b); M.talk = old ? 0 : 1; M.v = { x: b.x - 2, z: b.z + 2.4, y: 2 }; const stick = () => { p.art = 'bakT'; Object.assign(cst('hk', 'hokK', '', p.x - .8, p.z, 2.4), { hid: 1 }); }; stick();
    M.B = [go, ...(old ? [] : [[1.8, () => { }], ...read3('tl4'), ...TL.lines('op4_r', h, null, { 0: () => TL.meet('bak', p), 1: () => { TL.kids.bro.jump = 1; }, 2: () => { p.ht = W.t + .8; }, 3: () => { p.ht = W.t + .6; TL.wpop('w_야호', p.x - .8, p.z, 1.6, 2.4); sfx('plop'); } })]), ...TL.lines('op4a_r', h, null, { 1: () => { TL.kids.sis.jump = .8; quake(2, .3); } }), [.9, () => TL.burst(9, h, 'gwang')]]; M.fin = () => { TL.ear().op4_r = TL.ear().op4a_r = 1; stick(); TL.home(h); };
  };
  // 4장 장터: 수탉이 영감 목소리로 노래한다
  SCN.o_r4m = (M, h) => {
    const b = TL.base, C = TL.cast, old = TL.told('op4_m'), go = come(h, b); M.talk = old ? 0 : 1; M.v = { x: b.x + .6, z: b.z + 2.6, y: 2.2 }; if (C.hk) C.hk.hid = 1; M.f = () => { for (const k of ['mj', 'hk']) if (C[k] && !C[k].pose && C[k].tx === undefined) C[k].an.ft = -1; };
    const L = TL.lines('op4_m', h, null, { 0: () => TL.meet('bak', TL.dl.bak), 1: () => { TL.meet('mjudge', C.mj); if (C.mj) act(C.mj, 'talk', 1, 2); sfx('bell'); }, 2: () => { if (C.st) { act(C.st, 'roar', 1, 1.6); } TL.wpop('w_얼쑤', b.x - .2, b.z + 1.5, 2, 3.4); sfx('win1'); if (TL.dl.vil) TL.dl.vil.ht = W.t + 1; }, 3: () => { TL.kids.bro.jump = .8; TL.wpop('w_꼬끼오', TL.kids.bro.x, TL.kids.bro.z, 1.7, 3); } });
    const Q = TL.lines('op4a_m', h, null, { 0: () => { const k = C.hk; if (k) { k.hid = 0; k.x = TL.hurry1(b.x + 13, TL.inX(b.x + 13), k); k.tx = b.x + 7; k.tz = b.z + 3; k.sp = 6; } sfx('slip'); } }); M.B = [go, ...(old ? [] : [[1.8, () => { }], ...read3('tl4')]), ...(old ? L.slice(1, 3) : L), ...(old ? Q.slice(0, 1) : Q), [.9, () => TL.burst(9, h, 'gwang')]]; M.fin = () => { TL.ear().op4_m = TL.ear().op4a_m = 1; if (C.hk) { C.hk.hid = 0; C.hk.x = b.x + 7; C.hk.z = b.z + 3; C.hk.tx = undefined; } TL.home(h); };
  };
  const leave4 = (M, h) => { const b = TL.near(h, 12); TL.kidFree(); const z = b.z + 2.8, p = TL.dl.bak || TL.dl.vil; M.v = { x: b.x - 1, z, y: 1.8 }; M.B = [[2.4, () => { TL.sky3 = hex('#b9a0d8'); TL.say('bro', 'e4y', { pri: 3, sec: 2.4 }); TL.kids.bro.jump = .6; }], [1.9, () => { TL.say('sis', 'e4z', { pri: 3, sec: 1.8 }); TL.kids.sis.jump = .8; }], ...(TL.dl.bak ? [[2.6, () => { p.ht = W.t + 1; p.art = 'bakJ'; vo('bak', 'e4b', 2.6, p); }]] : []), [1.7, () => { TL.kidGo('sis', b.x + 17, z, 8); TL.kidGo('bro', b.x + 15, z + .3, 7.6); sfx('dash'); }]]; }; SCN.e_r4r = SCN.e_r4m = leave4;
  // 5장: 야호! 하면 조금 늦게 야호… 한다. 그러다 할머니 목소리가 끊긴다
  SCN.o_r5 = (M, h) => {
    const b = TL.base, old = TL.told('op5'), go = come(h, b), e = cst('ec', 'echo3', '', h.x + 7.6, b.z + .6, 3.2); e.hid = 1; M.talk = old ? 0 : 1; M.v = { x: b.x, z: b.z + 2.4, y: 2.2 };
    M.B = [go, ...(old ? [] : [[1.8, () => { }], ...read3('tl5')]), ...(old ? [] : TL.lines('op5', h, null, { 0: () => { fx('soripop', h.x, 1, h.z, { s: 1 }); TL.wpop('w_야호', h.x, h.z - .2, 1.6, 2.4); }, 1: () => { TL.wpop('w_야호', e.x - .6, e.z, 1.4, 3.4); } })), [3.6, () => { GM.tell('hush1', 1); TL.voice('gran', 'gran5', 3.3); }], ...(old ? [] : TL.lines('op5g', h, null, { 0: () => { h.mood = 'o'; h.moodT = W.t + 2; }, 2: () => { TL.kids.bro.art = 'norS'; TL.kids.bro.artT = W.t + 2.2; } })), [.9, () => { GM.tell('hush1', 0); TL.burst(9, h, 'gwang'); }]]; M.fin = () => { GM.tell('hush1', 0); delete TL.cast.ec; TL.ear().op5 = TL.ear().op5g = 1; TL.home(h); };
  };
  // 5장: 굴에서 잃어버린 소리들이 새어 나온다. 기차 소리도 있고, 할머니 자장가도 있다
  SCN.cave5 = (M, h) => {
    const b = TL.base, D = TL.dl, X = b.x, Z = b.z; let k = null; M.talk = 1; M.v = { x: X + .6, z: Z + 2 + Math.max(0, h.z - Z - 6) * .6, y: 2.4 }; W.nrT = .7; TL.home(h); const L = [1, 2, 3, 4, 5, 6].sort(() => rr() - .5).slice(0, 3).sort((a, c) => a - c); if (!TL.ear().sd6 && !L.includes(6)) L[2] = 6;
    const snd = (n, i) => { const x = X + [-2.6, .2, 3][i % 3], z = Z + .8, y = [3.3, 4.2, 3.4][i % 3]; D['so' + i] = { art: 'so' + n, x: X, z: Z + .9, s: n === 7 ? 2.2 : 1.8, y: 1.2, x0: X, z0: Z + .9, y0: 1.2, up: W.t, a: 1, fl: 1 }; D['so' + i].to = [x, y, z]; fx('soripop', X, 1.4, Z + 1, { s: .9 }); sfx(n === 7 ? 'wish' : 'popup'); TL.voice('kid', 'sd' + n, n === 7 ? 3 : 1.9, h); if (n === 6) TL.ear().sd6 = 1; };
    M.f = dt => { for (const n in D) { const o = D[n]; if (!o.to) continue; const q = 1 - Math.exp(-dt * 2.4); o.x += (o.to[0] - o.x) * q; o.z += (o.to[2] - o.z) * q; o.y += (o.to[1] + Math.sin(W.t * 2 + o.to[0]) * .12 - o.y) * q; } if (k && !k.pose) k.an.ft = -1; };
    M.B = [...TL.lines(TL.talkOf('af5').k, h), [2, () => TL.voice('kid', 'sd0', 1.9, h)], ...L.map((n, i) => [2.1, () => snd(n, i)]), [3.2, () => { TL.dlOff('so1'); snd(7, 1); h.mood = 'o'; h.moodT = W.t + 2; }], [2.6, () => { k = cst('hk', 'hokK', '', X + 1.2, Z + 1.4, 2.7, { tx: X + 2.6, tz: Z + 2.6, sp: 2, face: 'z' }); M.after(1, () => { if (k) { k.tx = undefined; act(k, 'sing', .6); } }); M.after(.5, () => vo('hok', 'sd8', 2.2, k)); }], [2.4, () => TL.say('sis', 'ask', { pri: 3, sec: 2.4 })]];
    M.fin = () => { W.nrT = 0; TL.dlOff('so0', 'so1', 'so2'); if (!TL.cast.hk) k = cst('hk', 'hokK', '', X + 2.6, Z + 2.6, 2.7, { face: 'z' }); Object.assign(TL.cast.hk, { x: X + 2.6, z: Z + 2.6, tx: undefined }); };
  };
  // 내 말을 들은 혹: 삼킨 소리가 한꺼번에 나오려다 못 나와서 부풀어 오른다
  SCN.by5 = (M, h) => {
    const b = TL.base, k = TL.cast.hk || cst('hk', 'hokK', '', b.x + 2.6, b.z + 2.6, 2.7), id = 'by5_' + (TL.path.b === 'mine' ? 'm' : 'r'); M.talk = 1; M.v = { x: (k.x + h.x) / 2, z: (k.z + h.z) / 2, y: 2 }; free(k); k.face = 'n'; let S = k.s;
    M.f = dt => { k.s += (S - k.s) * Math.min(1, dt * 2); if (!k.pose && k.tx === undefined) k.an.ft = h.x < k.x ? -1 : 1; if (S > 3 && rr() < dt * 7) { const a = rr() * TAU; TL.wpop('w_' + pick(['꼬끼오', '챙', '딸랑', '또닥', '얼쑤', '뎅그렁', '맹꽁']), k.x + Math.cos(a) * 2.4, k.z + Math.sin(a) * 1.2, 1.3, 2); } };
    M.B = [...TL.lines(id, h, null, { 2: () => { k.face = 'w'; }, 3: () => { act(k, 'swell', 1); k.face = 'o'; S = 4.2; sfx('suckin'); quake(3, .4); }, 4: () => { S = 5; TL.kids.bro.jump = TL.kids.sis.jump = 1; } }), [1.9, () => { free(k); k.an.skin = 'big'; k.tx = b.x + .2; k.tz = b.z + 1; k.sp = 4; k.out = 1.7; quake(4, .34); sfx('roll'); }]]; M.fin = () => { delete TL.cast.hk; TL.ear()[id] = 1; };
  };
  // 5장 끝: 다 함께 굴속으로
  SCN.e_r5r = SCN.e_r5m = SCN.e_r5 = (M, h) => { const b = TL.near(h, 12); TL.kidFree(); M.v = { x: b.x, z: b.z + 2.4, y: 2 }; quake(2, .3); M.B = [[1.9, () => { TL.voice('kid', 'e5u', 2, h); h.mood = 'j'; h.moodT = W.t + 2; }], [2.2, () => { TL.kidGo('bro', b.x - .7, b.z + .5, 6); TL.kidGo('sis', b.x + .7, b.z + .4, 6.4); sfx('dash'); M.after(1.3, () => { for (const k of ['bro', 'sis']) if (TL.kids) TL.kids[k].y = 60; }); }]]; };
  // 6장: 아무 소리도 없는 굴속. 상쇠와 수탉이 따라왔다
  SCN.o_r6 = (M, h) => {
    const old = TL.told('op6'); M.talk = 1; M.v = { x: h.x, z: h.z - 1, y: 2 }; TL.kidFree(h.x - 12, h.z - 1.2); GM.tell('hush1', 1); const arrive = () => { const z = cst('sz', 'sangs', '', h.x + 13, h.z - 2.4, 4.4, { tx: h.x + 4.8, sp: 8 }), s = cst('st', 'suttak', '', h.x + 14.6, h.z - .6, 3.4, { tx: h.x + 7.2, sp: 8 }); GM.tell('hush1', 0); sfx('bell'); M.after(1.3, () => { act(z, 'talk', 1, 1.8); act(s, 'roar', 1, 1.4); }); };
    const L = TL.lines(old ? 'op6_s' : 'op6', h, null, old ? { 0: arrive, 1: () => { TL.kids.bro.jump = .8; } } : { 3: arrive, 4: () => { TL.kids.bro.jump = .8; } });
    M.B = [[old ? 1.7 : 4.3, () => { TL.kidGo('bro', h.x - 3.6, h.z - 1.2, 8.6); TL.kidGo('sis', h.x - 2, h.z - .9, 8.6); }], ...(old ? L : [L[0], ...read3('tl6', 'me', () => { h.mood = 'j'; h.moodT = W.t + 4; }), ...L.slice(1)]), [1, () => TL.burst(10, h, 'susu')]]; M.fin = () => { GM.tell('hush1', 0); TL.ear().op6 = 1; if (!TL.cast.sz) arrive(); TL.home(h); for (const k of ['sz', 'st']) { const c = TL.cast[k]; if (c) { free(c); c.x = c.tx !== undefined ? c.tx : c.x; } } };
  };
  // 6장: 흉내쟁이 혹. 이 판에서 들은 말로만 대답한다
  SCN.boss3 = (M, h) => {
    M.k = 'boss'; const c = cst('tg', 'hokK', 'big', h.x + 13, h.z - 3.6, 5.4, { tx: h.x + 1.6, tz: h.z - 4.2, sp: 6 }), A = TL.talkOf('bs'), n = TL.pickWhy(), Q = TL.talkOf('why' + n), R = TL.talkOf('roar'), C = TL.cast; TL.ear().whyL = n; GM.tell('why'); TL.line.k = 1; TL.sweep('scrap'); M.talk = 1; M.v = { x: h.x + 1, z: h.z - 2.4, y: 3 }; W.nrT = .8; sfx('bong'); GM.log.push([Math.round(GM.T), '까닭 ' + n]); for (const [k, dx, dz] of [['sz', 7.6, -1], ['st', 9.4, .8]]) if (C[k]) Object.assign(C[k], { tx: h.x + dx, tz: h.z + dz, sp: 7 });
    M.f = dt => { M.v.x = (h.x + c.x) / 2; M.v.z = (h.z + c.z) / 2; const far = hyp(c.tx - c.x, c.tz - c.z) > .4; if (c.tkT > 0 && (c.tkT -= dt) <= 0 && c.an.m === 'talk') play(c.an, 'idle', 1, .2); if (far) { if (c.an.m !== 'walk') play(c.an, 'walk', 1.2, .1); if (rr() < dt * 3) { fx('step_big', c.x, 0, c.z, { s: 1.4 }); sfx('bong_s'); } } else if (c.an.m === 'walk') play(c.an, 'idle', 1, .15); if (!far) c.an.ft = h.x < c.x ? -1 : 1; if (hyp(h.x - c.x, h.z - c.z) > 11) { const s = c.x < h.x ? -1 : 1; c.tx = h.x + s * 5; c.tz = h.z - 3; c.sp = 9; if (C.sz) Object.assign(C.sz, { tx: h.x + s * 9.6, tz: h.z - 1 }); if (C.st) Object.assign(C.st, { tx: h.x + s * 11.4, tz: h.z + .8 }); } };
    M.B = [[1.9, () => { }], ...(A.old ? [] : A.L), ...Q.L, ...R.L].map(q => Array.isArray(q) ? q : [q.sec, () => TL.utter(q, c, h)]); M.fin = () => { W.nrT = 0; c.pose = 0; c.tkT = 0; c.face = 's'; c.x = c.tx; c.z = c.tz; };
  };
}

DB = clone(DEF);
