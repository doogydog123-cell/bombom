// 동화 2편 「도깨비 방망이」에서만 벌어지는 일. 첫 편의 틀(story.js 의 TL)에 갈아 끼울 것만 TALEX.t2 에 적는다. talks2.js 다음에 불러온다
// 새 놀이 여섯: 개암(물고 달려가 딱!), 도깨비불 데려가기, 떨어지는 낱말, 금 더미 무너뜨리기, 빨랫방망이 숨바꼭질, 피하면서 한 글자씩 말해 주기
{
  const T0 = Object.assign({}, TL), U = v => [v * Math.cos(VIEW.pitch), -v * Math.sin(VIEW.pitch)], pick = L => L[Math.floor(rr() * L.length)];
  // 낱말이 땅에 닿으면 되는 물건: [그림, 크기, 떨어지는 넓이]
  const GOODS = { 솥: ['sot', 2.3, 1.6], 떡: ['ttk', 1.6, 1.3], 금: ['mgold', 1.6, 1.3], 쌀: ['mrice', 1.8, 1.4], 배: ['mboat', 2.3, 1.6], 벌: ['mbee', 1.5, 1.2], 눈: ['msnow', 1.9, 1.4], 독: ['jar', 1.8, 1.4], 멍석: ['mmat', 2, 1.5], 신: ['ks_b', 1.5, 1.2], 알밤: ['gaeam', 1.1, 1] };
  // 장마다 서 있는 큰 물건: [그림, 크기, 아이에게서 떨어진 자리, 비워 둘 넓이, 곁의 두 사람 자리, 불빛]
  const BASE = { q2: ['binj', 7.4, 0, -4.6, 4.8], q3: ['sang', 5, 0, -4.2, 4.2, [-3.7, 1.1], 1], q4r: ['giwa', 6.6, 3.8, -3.5, 4.2, [-4.5, 1.2], 1], q4m: ['gage', 5.4, 3.6, -3.3, 3.9, [-4.1, 1.1], 1], q5: ['line', 5.6, .4, -4.2, 4, [-4.1, 1.2]] };
  const NAMES = { wbam: 'wbam', eoduk: 'eoduk', dkb: 'dkb', choe: 'choe', bott: 'choe' }, HY = [0, 1.15, 2, 2.9], HS = [2.2, 3.9, 5.3, 6.7], SAY3 = { rr: ['푹', '자', '요'], mr: ['쉬', '어', '요'], rm: ['고', '마', '워'], mm: ['또', '놀', '자'] };
  Object.assign(STMT, { doze: '자면서 데굴데굴!', night: '발밑에서 그림자가 쫓아온다!', drag: '방망이가 멋대로 날뛴다!', gold: '금덩이가 쏟아진다!', order: '주문이 한꺼번에 밀려든다!', toss: '이리 뒤척, 저리 뒤척!', skip: '신나서 폴짝폴짝!', thud: '쿵, 쿵, 쿵 찧는다!', pour: '아무거나 다 나와라!', tumble: '데굴데굴 굴러온다!' });

  // 책의 말이 아닌, 그 자리에 있는 이가 하는 한마디
  const vo = (who, id, sec, at) => { const L = TL.words(id); if (!L.length || !at) return 0; const text = pick(L); sec = TL.hear(text, sec); TL.sayT = W.t + sec; TL.sayP = 2; TL.spoke[who] = { t: W.t, d: sec }; GM.tell('voice', { who, text, t: sec, at }); return 1; };
  const cst = (k, rig, skin, x, z, s, o) => TL.cast[k] =  Object.assign({ an: newAnim(rig, skin || '', 'idle'), x: o && o.tx !== undefined && Math.abs(x - W.hero.x) > 10 ? TL.hurry1(x, TL.inX(x), o) : x, z, s, sp: 6 }, o);
  const act = (c, m, v, len) => { if (!c) return; c.pose = 1; play(c.an, m, v || 1, .08, 1); if (len) c.pt = W.t + len; };
  const quake = (n, gap) => { for (let i = 0; i < n; i++) TL.after(i * (gap || .42), () => { sfx('bong'); fxShake = Math.max(fxShake, .16 + i * .05); }); };
  const mob = (x, z, r, f) => { for (const e of [...W.en]) if (!e.big && !e.dead && hyp(e.x - x, e.z - z) < r) f(e); };

  TALEX.t2 = {
    WN: { mom: 'nmk', bro: 'nmk', sis: 'ppul', tiger: 'club' }, noSeal: 0, trkArt: 'print', SFX: { growl: 'bong', growl_s: 'bong_s' }, MSGT: '헉헉, 지쳤다. 지금 개암을 깨물자!',
    RT: { kka: '도깨비불이 도와주러 왔다!', kkb: '심술도깨비불이다! 비켜서자', fence: '양쪽에서 몰려온다! 반딧불이 길로 빠져나가자', cart: '금 자루를 멘 행렬이다. 쫓아가자!', tora: '방망이가 방해하러 굴러온다!' }, SING: ['뚝딱뚝딱~', '손 놓지 마!', '빙글빙글~'], CART: ['금 자루를 잡았다! 보물 궤다', '자루 행렬이 가 버렸다'], FLOCK: 'wisp', FLKN: '심술도깨비불', PEST: ['clubH', '방해하러 온 방망이'], FOE: '방망이가',
    RUSH: { q2: '밤송이가 떼로 굴러온다!', q4r: '엽전 꿰미가 떼로 몰려온다!', q4m: '꽃신이 떼로 뛰어온다!' }, LO: [.72, .42, .02], GATE: ['버티고 섰다! 개암을 깨물자!', '버티고 섰다! 떨어진 물건을 밟자!', ''], USE: ['개암', '떨어진 물건', '한 글자씩'], BST: ['thud', 'pour', 'tumble'],
    nut: null, nutT: 0, nfly: null, lamps: [], wisps: [], heap: null, bangs: [], junk: [], rain: null, wet: 0, base: null, fk: '', wk: 0,

    // ── 장을 펼칠 때
    props(id, h, first) {
      const P = TL.P, n = P.no, B = BASE[id]; Object.assign(TL, { nut: null, nutT: 0, nfly: null, lamps: [], wisps: [], heap: null, bangs: [], junk: [], rain: null, wet: id === 'q2' ? 1 : 0, base: null, wk: 0, gcl: null, lcl: null, attic: null }); if (n === 1 || !TL.fk) TL.fk = pick(['생일', '떡', '씨름']);
      TL.mom = n < 3 ? Object.assign(TL.mom || { x: h.x - 1.6, z: h.z - .3, f: 1, hop: 0 }, { era: 0, stay: 0, go: null, took: 0, hid: 0, art: 'nmk', s: 2.7 }) : null; if (B) TL.put1('base', h, B[2], B[3], B[4]).id = id; if (id === 'q3') cst('cap', 'dkb', 'held', TL.base.x + 3.6, TL.base.z + 1.3, 4.6); if (n === 4) cst('cl', 'club', '', TL.base.x + (id === 'q4r' ? -2.6 : 3.4), TL.base.z + 1.5, 2.7); if (n > 2) TL.home(h);
    },
    // 큰 물건 곁의 두 사람(3장부터. 1·2장은 나무꾼이 따라다니므로 부르면 둘이 된다). 아이가 멀리 가 버렸으면 모두 곁으로 옮겨 선다
    home(h) { if (TL.P.no < 3) return; const B = TL.base && BASE[TL.base.id]; if (B && B[5]) TL.kidsOn('ground', TL.base.x + B[5][0], TL.base.z + B[5][1]); else TL.kidsOn('ground', h.x - 2.6, h.z - 1.2); const K = TL.kids, c = TL.cast.cl; W.clr = W.clr.filter(q => q.k !== 'kids'); W.clr.push({ x: K.x - .4, z: K.z + 1, r: 2.9, k: 'kids' }); if (c) W.clr.push({ x: c.x, z: c.z + 1, r: 2.4, k: 'kids' }); },
    near(h) { return TL.base || h; },
    kidsOn(at, x, z) { T0.kidsOn.call(TL, at, x, z); const K = TL.kids; Object.assign(K.bro, { art: 'nmk', s: 2.7, dx: -1.15 }); Object.assign(K.sis, { art: 'ppul', s: 2.3, dx: .6, dz: .3 }); TL.kidStep(0); },
    beast(id, x, z, hp, quick, set) { TL.WN.tiger = NAMES[id] || 'club'; return T0.beast.call(TL, id, x, z, hp, quick, Object.assign({ res: DB.rule.tale[TL.P.no < 3 ? 'res' : 'res2'] }, set)); },
    bigs() { const b = TL.base; return b ? [[b, BASE[b.id][1]]] : []; },
    spot(d, from) { let b = null, v = -1e9; const no = [TL.base, TL.heap, ...TL.lamps, ...TL.wisps].filter(Boolean); for (let i = 0; i < 6; i++) { const p = T0.spot.call(TL, d, from), s = Math.min(3.4, ...no.map(o => hyp(o.x - p[0], o.z - p[1]))) + rr() * .2 - (TL.covered(p[0], p[1]) ? 5 : 0); if (s > v) { v = s; b = p; } } return b; },
    busy() { return T0.busy.call(TL) || TL.rain || TL.nfly ? 1 : 0; },
    // 여럿이 나오는 장면에서는 말하는 이가 스스로 움직인다. 덥석: 방망이에게 달려들어 쥔다, 솟구침: 방망이가 매달린 대장을 끌고 솟는다
    castOf(w) { return { club: TL.cast.cl, dkb: TL.cast.cap, choe: TL.cast.ch }[w] || null; },
    utter(q, e, h, low) { const c = TL.castOf(q.who), own = e && e !== c && (NAMES[e.id] || (e.an && { dkb: 'dkb', club: 'club', choe: 'choe', bott: 'choe' }[e.an.rig])) === q.who, k = q.act; if (k === '덥석') TL.grabCl(own || !c ? e : c); if (k === '솟구침') TL.liftCl(e); return T0.utter.call(TL, k === '덥석' ? Object.assign({}, q, { act: '어흥' }) : q, own || !c ? e : c, h, low); },
    grabCl(c) { const k = TL.cast.cl; if (c && k && !TL.gcl) { TL.gcl = { c, k }; c.tx = c.x; c.tz = c.z; k.face = 's'; k.tx = k.tz = undefined; } },
    grabStep(dt) { const G = TL.gcl, { c, k } = G, s = c.x < k.x ? -1 : 1, x = k.x + s * 1.1, dx = x - c.x, dz = k.z - c.z, d = hyp(dx, dz) || 1, v = Math.min(d, 13 * dt); if (TL.cast.cl !== k) { TL.gcl = null; return; } c.x += dx / d * v; c.z += dz / d * v; c.tx = c.x; c.tz = c.z; c.pose = 1; if (d > .15) { play(c.an, 'dash', 1.2, .08); c.an.ft = dx < 0 ? -1 : 1; return; } delete TL.cast.cl; TL.gcl = null; c.an.skin = 'held'; c.an.ft = -s; play(c.an, 'atk', .8, .05, 1); punch(c.an, 11, 0); fx('ttkpop', k.x, .8, k.z, { s: 1.2 }); sfx('take'); sfx('ttuk'); },
    liftCl(c) { if (!c) return; if (TL.gcl) { TL.gcl.c.x = TL.gcl.k.x + 1; TL.gcl.c.z = TL.gcl.k.z; TL.grabStep(.05); } if (c.an.skin !== 'held') c.an.skin = 'held'; TL.lcl = { c, t: 0, x: c.x }; c.pose = 1; sfx('ttuk'); sfx('gust'); },
    liftStep(dt) { const G = TL.lcl, c = G.c, T = 1.9; G.t += dt; const k = Math.min(1, G.t / T), n = k < .5 ? k * 2 : k * 2 - 1; c.y = Math.sin(n * Math.PI) * (k < .5 ? 2.6 : 1.7); c.x = c.tx = G.x + Math.sin(k * TAU) * 2; c.an.ft = Math.cos(k * TAU) > 0 ? 1 : -1; play(c.an, 'dash', 1, .06); if (n < G.n) { fx('slam', c.x, 0, c.z, { s: 1 }); sfx('heavy'); fxShake = Math.max(fxShake, .25); } G.n = n; if (k < 1) return; c.y = 0; TL.lcl = null; fx('slam', c.x, 0, c.z, { s: 1.2 }); sfx('heavy'); fxShake = Math.max(fxShake, .3); play(c.an, 'stun', 1, .1, 1); },
    gcl: null, lcl: null,
    done(h) { TL.nut = TL.nfly = TL.rain = null; for (const b of TL.bangs) b.dn = b.dn || W.t; T0.done.call(TL, h); },

    fire(k, h) {
      WV.free(); if (k === 'wave') return TL.wave(h); if (k === 'boss') return TL.bossIn(h); if (/^pick|^beam/.test(k)) { TL.lullOn(); return TL.gather(h, q => k === 'pick1' ? TL.pick1(q) : k === 'pick2' ? TL.pick2(q) : TL.mvOn('beam', q, r => TL.done(r)), 1); } if (/^word3/.test(k)) return TL.gather(h, q => TL.rainOn(q, k === 'word3' ? 0 : 1)); if (k === 'shop4' && !TL.near2) return TL.gather(h, q => { TL.near2 = 1; TL.fire(k, q); TL.near2 = 0; });
      const s = h.vx > 0 ? 1 : -1, F = { nut1: 'wbOn', dark2: 'darkOn', heap4: 'heapOn', shop4: 'shopOn', hide5: 'hideOn' }[k]; if (!F) return; if (k === 'hide5' || k === 'heap4') return TL.gather(h, q => TL[F](q, s)); TL.rumble(h.x + s * 15, h.z - 2, h.x + s * 8, h.z - 2.3, q => TL[F](q, s)); if (TL.mom) TL.after(.35, () => TL.say('mom', 'paw', { pri: 2, sec: 2 }));
    },
    // 큰 적이 오기 바로 앞: 땅이 쿵쿵 울리며 먼지가 다가온다
    rumble(x0, z0, x1, z1, f) { for (let i = 0; i < 5; i++) TL.after(i * .26, () => { fx('step_big', lerp(x0, x1, i / 4), 0, lerp(z0, z1, i / 4), { s: 1.3 }); sfx('bong_s'); fxShake = Math.max(fxShake, .07 + i * .03); }); TL.after(1.35, f); },

    // ── 매 순간
    tick(dt, h) {
      T0.tick.call(TL, dt, h); if (TL.gcl) TL.grabStep(dt); if (TL.lcl) TL.liftStep(dt); if (TL.attic) TL.atticStep(); for (const k in TL.cast) { const c = TL.cast[k]; if (c.pt && W.t > c.pt) { c.pt = 0; c.pose = 0; c.face = 'n'; } } if (TL.nut || TL.nutWant()) TL.nutStep(dt, h); if (TL.nfly) { const F = TL.nfly; F.t += dt / .55; if (F.t >= 1) { TL.nfly = null; TL.crackNut(F.o.x, F.o.z, 1); } } if (TL.lamps.length || TL.wisps.length) TL.wispStep(dt, h); if (TL.rain) TL.rainStep(dt, h);
      if (TL.junk.length) { for (const j of TL.junk) j.t += dt; TL.junk = TL.junk.filter(j => j.t < 6); } const H = TL.heap; if (H) H.k += (HS[H.n] - H.k) * Math.min(1, dt * 7);
      for (const e of W.en) if (!e.dead && !e.gone) { if (e.id === 'siru') { const k = e.hp / e.mhp, s = k > .67 ? 'tri' : k > .34 ? 'two' : 'one'; if (s !== e.an.skin) { e.an.skin = s; fx('crumbs', e.x, .5, e.z, { s: .6 }); } } else if (e.id === 'tal' && e.an.skin === 'smi' && (e.age = (e.age || 0) + dt) > 6.5 && e.st === 'move') { e.an.skin = 'ang'; e.spd = (e.spd || 1) * 1.4; punch(e.an, 10, 0); } }
      const c = TL.cast.cl, D = TL.duel; if (c && TL.P.no === 4 && !TL.mv && !TL.seal && !c.away && (TL.wk -= dt) <= 0) { TL.wk = 2.6 + rr() * 1.4; act(c, 'atk', 1, .7); c.face = 'l'; const x = c.x + (rr() - .3) * 3, z = c.z + .8 + rr(); TL.after(.12, () => { sfx('ttuk'); fx('goldfall', x, 0, z, { s: .55 }); TL.junk.push({ x, z, t: 0, art: pick(TL.P.id === 'q4r' ? ['mgold', 'mgold', 'coin'] : ['mpear', 'mbee', 'mmat', 'ttk']), s: 1.1, up: W.t }); }); }
      if (D && D.end && TL.P.no === 5 && D.e.st === 'act') { const e = D.e; e.s = Math.min(6.6, e.s + dt * 1.1); e.an.face = 'o'; if (rr() < dt * 9) { fx('sparkup', e.x + (rr() - .5) * 2, 0, e.z, { s: .7 }); sfx('plop'); } }
    },

    // ── 개암: 주워서 물고, 놀라게 할 큰 적 곁에 가면 저절로 딱! 닿는 데는 옥색 고리로 보여 준다
    nutWant() { const T = TL.tg, D = TL.duel, B = TL.bs; if (TL.mv || TL.seal || TL.rest || TL.turn) return 0; if (T && T.k === 'nut1') return T.on && !T.hit && T.e.st !== 'leave'; if (T && T.k === 'heap4') return T.on && T.st === 'top'; if (D && !D.end && D.e.id === 'dkb') return D.t > 4 && D.e.st !== 'stun'; if (B && B.s === 0 && GM.st === 'boss') return !B.ok && GM.bosses[0] && GM.bosses[0].st !== 'stun'; return 0; },
    nutFoe() { const T = TL.tg, D = TL.duel; if (T && T.k === 'nut1') return T.e; if (T && T.k === 'heap4' && T.st === 'top') return { x: TL.heap.x, z: TL.heap.z, d: { r: 1.9 }, heap: 1 }; if (D && !D.end && D.e.id === 'dkb') return D.e; if (TL.bs && TL.bs.s === 0 && GM.bosses[0] && !GM.bosses[0].dead) return GM.bosses[0]; return null; },
    nutOn(x, z) { TL.nut = { x, z, up: W.t, st: 'lie', t: 0, n: 0 }; W.clr = W.clr.filter(q => q.k !== 'nut'); W.clr.push({ x, z, r: 1.7, k: 'nut' }); fx('ttkpop', x, 0, z, { s: 1.1 }); sfx('chime'); },
    nutStep(dt, h) {
      const N = TL.nut; if (!N) { if (!TL.nfly && (TL.nutT -= dt) <= 0) { TL.nutT = TL.duel ? 9 : 1.6; const f = TL.nutFoe(); if (f) TL.nutOn(...TL.spot(f.heap ? 3.4 : 4, f.heap ? null : f)); } return; } const f = TL.nutFoe(); N.t += dt; if (!f && N.st === 'lie') { TL.nut = null; return; }
      if (N.st === 'lie') { if (hyp(h.x - N.x, h.z - N.z) > 17) { TL.nut = null; TL.nutT = 0; return; } if (h.down <= 0 && N.t > .3 && hyp(h.x - N.x, h.z - N.z) < 1.3) { Object.assign(N, { st: 'in', t: 0, n: 0 }); sfx('take'); sfx('munch'); fx('ttkpop', h.x, .6, h.z, { s: .7 }); if ((GM.did.nut || 0) < 2) W.msg = { text: '개암을 물었다! 옥색 고리 안으로!', t: 2.4, good: 1 }; } return; }
      if (h.down > 0) { TL.nut = null; TL.nutT = 1; return; } N.b = TL.nutIn(h, f) ? (N.b || 0) + dt : 0; if (N.b > .02 && !N.n) { N.n = 1; sfx('ttuk'); } else if (!N.b) N.n = 0; if (f ? N.t < .8 || N.b < .7 : N.t < 3) return; TL.nut = null; TL.nutT = TL.duel ? 11 : 1.2; TL.crackNut(h.x, h.z);
    },
    nutIn(h, f) { return !!f && hyp(f.x - h.x, f.z - h.z) < 5.4 + f.d.r; },
    crackNut(x, z, by) {
      fx('nutcrack', x, 0, z); sfx('nut'); fxShake = Math.max(fxShake, .35); mob(x, z, 5.7, e => hitEn(e, 30 * W.mod.pow, e.x - x, e.z - z, 12, 'hit', 'item')); const f = TL.nutFoe(); if (!f) return; if (!by && hyp(f.x - x, f.z - z) > 5.7 + f.d.r) { W.msg = { text: '조금 더 가까이서 깨물자!', t: 1.8 }; return; } GM.did.nut = (GM.did.nut || 0) + 1; GM.did.bait = (GM.did.bait || 0) + 1; TL.nutHit(f);
    },
    nutHit(e) {
      const R = TL.tg, T = DB.rule.tale; if (e.heap) return TL.heapDown(R); if (TL.bs) { vo('club', 'nut6', 2, e); return TL.crack(e, '딱! 방망이가 화들짝 놀랐다', 'nut'); } if (R && R.k === 'nut1') { R.got++; R.hit = T.open; e.lo = R.got >= R.need ? 1 : Math.max(1, Math.round(e.mhp * .2)); TL.hurt(e, .1); TL.fall(e, T.open, '딱! 껍질이 쩍 벌어졌다'); } else { TL.hurt(e, .07); TL.fall(e, T.open * .9, '딱! 대장이 손을 놓쳤다'); GM.did.capnut = (GM.did.capnut || 0) + 1; }
    },
    // 1장. 자면서 굴러다니는 왕밤송이
    wbOn(h, s) { const e = TL.beast('wbam', h.x + s * 10.5, h.z - 2.4, TL.P.thp); TL.tg = { k: 'nut1', e, n: 1, t: 0, got: 0, need: 2, tk: 1 }; TL.floor(TL.tg); TL.chat('wb', h, { e, near: 1, end: () => { TL.tg.on = 1; TL.nutT = 0; GM.tell('mid', e); TL.after(.8, () => GM.tell('teach', 'nut')); } }); },
    nut1(dt, h, R) {
      const e = R.e, T = DB.rule.tale; R.t += dt; if (e.gone || e.dead) return TL.ended(); if (e.st === 'leave') return; TL.reel(e, h);
      if (R.hit) { const last = R.got >= R.need; if (last && e.hp <= e.lo && !R.em) { R.em = 1; R.hit = Math.min(R.hit, .7); GM.spill(e.x, e.z, DB.rule.hunt.cap * .5); } if ((R.hit -= dt) > 0) return; R.hit = 0; if (last) { TL.prize(e); TL.nut = null; return TL.flee(e, 'bywb'); } TL.floor(R); R.t = 0; TL.after(.3, () => TL.say('mom', 'more1', { pri: 3, sec: 2.6 })); return; }
      if (R.t > T.wait && !TL.nut && !TL.st) return TL.flee(e, 'go'); TL.stormy(e, dt, 'doze');
    },
    st_doze(dt, h, S, e) { TL.st_roll(dt, h, S, e); },

    // ── 2장. 어둑시니: 등불 셋을 켤 때마다 조그매진다
    darkOn(h, s) {
      const e = TL.beast('eoduk', h.x + s * 10, h.z - 2.4, TL.P.thp); e.s *= 1.14; const R = TL.tg = { k: 'dark2', e, n: 2, t: 0, got: 0, need: 3, s0: e.s, tk: 1 }; TL.floor(R); const X = h.x, Z = h.z, C = GM.cr;
      const no = []; TL.lamps = [[-5.6, -1.9], [5.4, -.4], [-1.2, 4]].map(([x, z], i) => { const [ax, az] = TL.openAt(X + x * C, Z + z * C, no), o = { x: ax, z: az, on: 0, up: W.t + i * .12 }; no.push(o); W.clr.push({ x: o.x, z: o.z, r: 1.9 }); return o; });
      TL.chat('ed', h, { e, near: 1, end: () => { R.on = 1; GM.tell('mid', e); TL.wispOn(); TL.wispOn(); TL.after(.8, () => GM.tell('teach', 'wisp')); } });
    },
    dark2(dt, h, R) {
      const e = R.e, T = DB.rule.tale; R.t += dt; if (e.gone || e.dead) { TL.duo('af2', null, .5); TL.wisps = TL.wisps.filter(w => w.st !== 'go'); return TL.ended(3); } const s = R.s0 * [1, .78, .6, .42][R.got]; e.s += (s - e.s) * Math.min(1, dt * 5); if (e.st === 'leave') return; TL.reel(e, h);
      if (R.hit) { const last = R.got >= R.need; if (last && e.hp <= e.lo && !R.em) { R.em = 1; R.hit = Math.min(R.hit, .7); GM.spill(e.x, e.z, DB.rule.hunt.cap * .5); } if ((R.hit -= dt) > 0) return; R.hit = 0; if (last) { TL.prize(e); for (const w of TL.wisps) w.st = 'go'; return TL.flee(e, 'byed'); } TL.floor(R); R.t = 0; return; }
      if (R.t > T.wait + 12 && !TL.st) { for (const w of TL.wisps) w.st = 'go'; return TL.flee(e, 'go'); } TL.stormy(e, dt, 'night');
    },
    wispOn() { const [x, z] = TL.spot(4.4); TL.wisps.push({ x, z, st: 'free', cd: .4, ph: rr() * 6, up: W.t }); fx('pop', x, 0, z, { s: 1 }); sfx('bell'); },
    wispStep(dt, h) {
      const R = TL.tg && TL.tg.k === 'dark2' ? TL.tg : null, L = TL.lamps.filter(o => !o.on); let i = 0;
      if (R && R.on) { for (const o of L) if (hyp(o.x - h.x, o.z - h.z) > 17) { const [x, z] = TL.spot(5.4); Object.assign(o, { x, z, up: W.t }); W.clr.push({ x, z, r: 1.9 }); } if (TL.wisps.filter(w => w.st !== 'go').length < Math.min(2, L.length) && (R.wt = (R.wt || .8) - dt) <= 0) { R.wt = 1.2; TL.wispOn(); } }
      for (const w of TL.wisps) {
        w.cd -= dt; if (w.st === 'go') { w.a = (w.a || 0) + dt; w.z -= dt * 5; continue; } if (hyp(w.x - h.x, w.z - h.z) > 18) { [w.x, w.z] = TL.spot(4); w.up = W.t; w.st = 'free'; }
        if (w.st === 'free') { w.x += Math.cos(W.t * .9 + w.ph) * dt * .8; w.z += Math.sin(W.t * 1.3 + w.ph) * dt * .6; if (w.led) { const d = hyp(w.led.x - w.x, w.led.z - w.z) || 1, v = Math.min(d, 5 * dt); w.x += (w.led.x - w.x) / d * v; w.z += (w.led.z - w.z) / d * v; } else if (w.cd <= 0 && !h.roll && h.down <= 0 && hyp(h.x - w.x, h.z - w.z) < 1.9) { w.st = 'on'; sfx('lamp'); fx('pop', w.x, .4, w.z, { s: .8 }); GM.did.wisp = (GM.did.wisp || 0) + 1; if (GM.did.wisp < 3) W.msg = { text: '도깨비불이 따라온다! 등불까지 데려가자', t: 2.2, good: 1 }; } }
        else if (w.st === 'on') { const d = hyp(h.x - w.x, h.z - w.z) || 1, k = 1.25 + i++ * .8, v = Math.min(Math.max(0, d - k) * 5, 9); w.x += (h.x - w.x) / d * v * dt; w.z += (h.z - w.z) / d * v * dt; if (h.roll) { w.st = 'run'; w.t = 0; const a = Math.atan2(w.z - h.z, w.x - h.x) + (rr() - .5); w.vx = Math.cos(a) * 6; w.vz = Math.sin(a) * 6; sfx('slip'); if (!GM.did.scare) W.msg = { text: '앗, 놀라서 달아났다! 구르지 말고 걷자', t: 2.2 }; GM.did.scare = 1; } }
        else { w.t += dt; w.x += w.vx * dt; w.z += w.vz * dt; if (w.t > .5) { w.st = 'free'; w.cd = .7; } }
        const o = w.st !== 'run' && L.find(q => !q.on && hyp(q.x - w.x, q.z - w.z) < 1.9); if (o && R && R.on && (w.st === 'on' || w.led)) TL.lampLit(o, w, R);
      }
      TL.wisps = TL.wisps.filter(w => !w.x0 && !(w.a > 1.6));
    },
    lampLit(o, w, R) {
      const e = R.e, T = DB.rule.tale; o.on = 1; o.lt = W.t; w.x0 = 1; fx('lampup', o.x, 0, o.z); sfx('lamp'); sfx('unseal'); mob(o.x, o.z, 5.4, q => hitEn(q, 40 * W.mod.pow, q.x - o.x, q.z - o.z, 12, 'hit', 'item')); if (e.dead || e.gone || e.st === 'leave') return; R.got++; GM.did.lamp = (GM.did.lamp || 0) + 1; GM.did.bait = (GM.did.bait || 0) + 1; R.hit = T.open * .85; e.lo = R.got >= R.need ? 1 : Math.max(1, Math.round(e.mhp * (1 - R.got / 3.4))); TL.hurt(e, .08); TL.fall(e, T.open * .85, ['', '환하다! 어둑시니가 줄어들었다', '또 줄었다! 하나만 더!', '어둑시니가 조그매졌다!'][R.got]);
    },
    // 그림자 손이 발밑을 쫓아온다. 멈추지 않으면 닿지 않는다
    st_night(dt, h, S, e) {
      const T = 3.4 + (GM.df.stN || 4) * .5; if (!S.in) { S.in = 1; S.b = S.g = 0; play(e.an, 'count', .5, .1, 1); } S.b += dt; if ((S.g -= dt) <= 0) { S.g = .36 / (GM.df.stV || 1); TL.zone(e, '쫓아오는 그림자 손', { sh: 'circle', r: 1.25, warn: TL.lead(.95, 1.25), fx: 'shadowup', fs: .75 }, h.x + h.vx * .12, h.z + h.vz * .12); } if (S.b > T) { S.k = 'tired'; S.w = 1; }
    },

    // ── 떨어지는 낱말: 글자가 먼저 하늘에 써지고, 붉은 그림자가 생기고, 1초 넘게 지나 물건이 되어 떨어진다
    wordAt(e, x, z, w, keep, warn) { const G = GOODS[w], A = W.arena; if (A) { const d = hyp(x - A.x, z - A.z), M = A.r - 1; if (d > M) { x = A.x + (x - A.x) / d * M; z = A.z + (z - A.z) / d * M; } } const q = TL.zone(e || Object.assign({}, WV.who, { d: { name: '뚝딱', r: .5 } }), '떨어지는 낱말 ‘' + w + '’', { sh: 'circle', r: G[2], warn: warn || TL.lead(1.3, G[2]), fx: 'wordland', fs: G[2] / 1.35, tl: 'word' }, x, z); q.lob = { x, z: z - .6, y: 6.6, art: 'w_' + w, size: 2, rot: 0, high: .4, still: 1 }; q.w = w; q.keep = keep; return q; },
    dropped(z) { const w = z.w; if (!w) return; const G = GOODS[w]; sfx({ 솥: 'jar', 독: 'jar', 금: 'heavy', 배: 'heavy', 알밤: 'tophit', 떡: 'ttuk', 멍석: 'ttuk' }[w] || 'plop'); fxShake = Math.max(fxShake, .1); mob(z.x, z.z, z.r + .5, e => hitEn(e, 70 * W.mod.pow, e.x - z.x, e.z - z.z, 11, 'hit', 'item')); if (z.keep && TL.lidFoe() && !(z.grp && z.grp === TL.grpU)) { TL.lids.push({ x: z.x, z: z.z, t: 0, a: rr() * 6, art: G[0], s: G[1], grp: z.grp }); if (TL.lids.length > 6) TL.lids.shift(); } else TL.junk.push({ x: z.x, z: z.z, t: 0, art: G[0], s: G[1], up: W.t - .4 }); },
    words3() { return TL.fk === '떡' ? ['떡', '쌀', '솥', '떡'] : TL.fk === '씨름' ? ['멍석', '알밤', '독', '신'] : ['떡', '금', '솥', '쌀']; },
    rainOn(h, i) { const c = TL.cast.cap, b = TL.near(h, 10); if (c && hyp(c.x - b.x, c.z - b.z) > 6) TL.comeIn(c, b.x + 3.6, b.z + 1.3, 8); TL.rain = { n: 3 + i * 2 + (GM.df.more || 0), i: 0, t: .7 }; if (i) TL.after(.1, () => TL.say('sis', 'd3', { pri: 3 })); else W.msg = { text: '대장이 뚝딱! 글자가 떨어진다', t: 2.2, bad: 1 }; },
    rainStep(dt, h) {
      const Q = TL.rain, c = TL.cast.cap; if ((Q.t -= dt) > 0) return; if (Q.i >= Q.n) { if (Q.i++ > Q.n) TL.rain = null; Q.t = 1.2; return; } const w = pick(TL.words3()); if (c) { act(c, 'atk', 1, .6); c.an.ft = h.x < c.x ? -1 : 1; if (Q.i % 2 === 0) vo('dkb', 'w3_' + w, 1.5, c); } sfx('ttuk'); const T = TL.lead(1.35, GOODS[w][2]); TL.wordAt(null, h.x + h.vx * T * .5, h.z + h.vz * T * .5, w, 0, T); for (let i = 0; i < 2; i++) { const a = rr() * TAU, d = 3.2 + rr() * 2.6; TL.wordAt(null, h.x + Math.cos(a) * d, h.z + Math.sin(a) * d * .8, pick(TL.words3()), 0, T + .15 + i * .1); } Q.i++; Q.t = 1.35 / (GM.df.stV || 1);
    },

    // ── 3장. 개암 소리에 도깨비들은 달아나고, 방망이만 남는다
    pick1(h) {
      TL.lullOn(); TL.soft = .5; GM.heal(1); const b = TL.near(h, 9), c = TL.cast.cap || cst('cap', 'dkb', 'held', b.x + 3.6, b.z + 1.3, 4.6); TL.line.k = 1; TL.say('bro', 'hungry', { pri: 3, sec: 1.9 });
      TL.after(1.8, () => { const k = TL.kids.bro; fx('nutcrack', k.x, 0, k.z); sfx('nut'); fxShake = Math.max(fxShake, .45); act(c, 'roar', 1, .7); c.face = 'o'; mob(k.x, k.z, 9, e => { e.kx += (e.x - k.x) * 3; e.kz += (e.z - k.z) * 3; }); });
      TL.after(2.4, () => { vo('dkb', 'roof', 2, c); cst('cl', 'club', '', c.x - 1.2, c.z + .5, 2.7, { face: 'o' }); c.an.skin = ''; c.pt = 0; c.pose = 1; play(c.an, 'climb', 1.4, .08); c.tx = c.x + 15; c.sp = 9; c.out = 2; b.sh = W.t + .4; sfx('dash'); });
      TL.after(3.9, () => { TL.write('t2_p3x', { wrong: 1, auto: 1.6 }); sfx('inkin'); fx('inkin', b.x, 0, b.z + 1.4, { s: .8 }); }); TL.after(4.8, () => { const k = TL.cast.cl; if (k) k.face = 'w'; vo('club', 'left', 1.6, k); });
      TL.after(6.1, () => { TL.line.cut = 1; TL.voice('kid', 'wait', 2.6); GM.tell('cut'); }); TL.after(7.5, () => { TL.halt = 1; TL.sweep('scrap'); }); TL.after(8.3, () => TL.ask('a'));
    },
    choose(id) {
      const q = GM.ask ? GM.ask.q : TL.nq, h = W.hero; TL.path[q] = id; GM.log.push([Math.round(GM.T), '이야기 ' + q + ' ' + id]); TL.write(TL.lineOf(q, id), { mend: q === 'a' ? 1 : 0 }); sfx('quill'); h.inv = Math.max(h.inv, 1); GM.tell('chose', id); const b = TL.base || h;
      if (q === 'a') {
        const cl = TL.cast.cl || cst('cl', 'club', '', b.x + 2.4, b.z + 1.8, 2.7); if (id === 'mine') TL.after(.6, () => { TL.dl.sign = { art: 'gage', x: b.x - 6.8, z: b.z + .4, s: 4.2, up: W.t, w: .8 }; fx('ttkpop', b.x - 6.8, 0, b.z + .5, { s: 1.6 }); sfx('popup'); }); else TL.after(.6, () => { cl.tx = TL.kids.sis.x + 2.3; cl.tz = TL.kids.sis.z + .3; TL.kids.bro.jump = 1; sfx('take'); });
        const c = cst('tg', 'dkb', '', b.x + 15, b.z + 2, 5, { tx: b.x + 4.6, tz: b.z + 2, sp: 8.5 }); quake(3, .4); TL.after(2, () => TL.chat('cap', h, { e: c, end: r => { TL.gcl = TL.lcl = null; delete TL.cast.cl; c.y = 0; c.an.skin = 'held'; TL.duelOn('dkb', r); } })); return;
      }
      const c = TL.cast.tg || cst('tg', 'club', '', b.x + 3, b.z + 1.6, 4.4); TL.after(.9, () => { c.an.skin = id === 'mine' ? 'joy' : 'zz'; act(c, id === 'mine' ? 'talk' : 'nap', 1, 1.6); c.face = id === 'mine' ? 'n' : 'z'; fx('pop', c.x, 0, c.z, { s: 2.6 }); fx(id === 'mine' ? 'confetti' : 'sparkup', c.x, 0, c.z, { s: .7 }); sfx('take'); sfx(id === 'mine' ? 'wish' : 'lamp'); });
      TL.after(2.6, () => TL.chat(id === 'right' ? 'zz' : 'joy', h, { e: c, end: r => TL.duelOn(id === 'right' ? 'clubS' : 'clubJ', r) }));
    },
    duelStorm(e) { return { dkb: 'drag', clubS: 'toss', clubJ: 'skip' }[e.id]; },
    // 방망이에 매달린 대장: 끌려가다가, 솟구쳤다가
    st_drag(dt, h, S, e) { if (e.dash || e.jump) return; if (S.i >= S.n) return TL.stormEnd(); if (S.i % 2) { S.i++; S.w = .1; return TL.hop(e, h, '방망이에 매달려 쿵', 2.3, .5, 4.6); } TL.st_roll(dt, h, S, e); if (e.dash) play(e.an, 'dash', 1.2, .06, 1); },
    hop(e, h, name, r, q, high, warn) { const w = TL.lead(warn || 1.05, r), A = W.arena; let x = h.x + h.vx * w * q, z = h.z + h.vz * w * q; if (A) { const d = hyp(x - A.x, z - A.z), M = A.r - 1; if (d > M) { x = A.x + (x - A.x) / d * M; z = A.z + (z - A.z) / d * M; } } const zn = TL.zone(e, name, { sh: 'circle', r, warn: w, fx: 'slam', fs: r / 2.5 }, x, z); e.jump = { t: 0, T: w, high, x: e.x, z: e.z, zn }; e.an.ft = x < e.x ? -1 : 1; play(e.an, 'jump', 1, .05, 1); return zn; },
    // 가까이, 멀리, 가까이. 안과 밖을 번갈아 드나들면 된다
    st_toss(dt, h, S, e) { if (S.i >= S.n) return S.in ? TL.stormEnd() : (S.in = 1, S.w = .8, 0); if (hyp(e.x - h.x, e.z - h.z) > 6.4 && S.i % 2 === 0) { const d = hyp(e.x - h.x, e.z - h.z), v = Math.min(3, d - 5) / d; e.x += (h.x - e.x) * v; e.z += (h.z - e.z) * v; } const w = TL.lead(1.2, 2.2), o = S.i % 2; TL.zone(e, '뒤척뒤척', { sh: o ? 'donut' : 'circle', r: o ? 9.4 : 4, r2: 3.7, warn: w, fx: 'slam', fs: 1.2 }, e.x, e.z); play(e.an, o ? 'tail' : 'atk', .8, .08, 1); TL.after(w * .9, () => sfx('heavy')); S.i++; S.w = w + .2; },
    st_skip(dt, h, S, e) { if (e.jump) return; if (S.i >= S.n + 1) return TL.stormEnd(); TL.hop(e, h, '신나서 폴짝', 2.1, [.85, .4, 1, .6][S.i % 4], 4.4, .95); S.i++; S.w = .1; },
    st_thud(dt, h, S, e) { if (e.jump) return; if (S.i >= S.n) return TL.stormEnd(); TL.hop(e, h, '쿵쿵 찧기', 2.7, [.8, .5, .95, .3][S.i % 4], 6, 1.1); S.i++; S.w = .16; },
    st_tumble(dt, h, S, e) { TL.st_roll(dt, h, S, e); if (e.dash) play(e.an, 'dash', 1, .06, 1); },
    // 줄지어 쏟아진다. 줄마다 한 칸은 비어 있다
    rows(h, S, e, name, f, mark) {
      if (S.i >= S.n) return S.in ? TL.stormEnd() : (S.in = 1, S.w = .9, 0); const g = 2.5, w = TL.lead(1.25, 1.6), n = 3; if (S.g === undefined) { S.g = 0; S.x = h.x; } S.x += clamp(h.x - S.x, -3, 3); S.g = clamp(S.g + (rr() < .5 ? -1 : 1), -1, 1); play(e.an, 'atk', 1, .06, 1); e.an.ft = h.x < e.x ? -1 : 1;
      for (let r = -1; r < 2; r++) for (let c = -n; c <= n; c++) if (c !== S.g) f(S.x + c * g, h.z + r * g, w, r, c); if (mark) mark(S.x + S.g * g, w); S.i++; S.w = TL.lead(1.35, 1.6);
    },
    st_gold(dt, h, S, e) { TL.rows(h, S, e, '쏟아지는 금덩이', (x, z, w) => { const q = TL.zone(e, '쏟아지는 금덩이', { sh: 'circle', r: 1.12, warn: w, fx: 'goldfall', fs: .55 }, x, z); q.lob = { x: x + (e.x - x) * .25, z: z - 5, y: 5, art: 'mgold', size: 1.05, rot: rr() * 6, high: 2 }; }); if (S.i && S.w > 1) TL.after(1.1, () => sfx('heavy')); },
    st_order(dt, h, S, e) { const L = TL.words4(), g = TL.grpN = (TL.grpN || 0) + 1; TL.rows(h, S, e, '밀려드는 주문', (x, z, w, r, c) => { const q = TL.wordAt(e, x, z, L[(r + c + S.i + 12) % L.length], (r + c + S.i) % 5 === 0, w); q.r = Math.min(q.r, 1.15); if (TL.tg) q.grp = g; }); },
    st_pour(dt, h, S, e) { TL.st_order(dt, h, S, e); },
    words4() { return TL.path.a === 'mine' ? ['배', '벌', '눈', '신', '멍석', '독'] : ['금', '쌀', '솥', '독', '떡', '금']; },
    duelEnd(e) {
      const h = W.hero; TL.nut = null; if (TL.P.no === 3) { const b = TL.near(h, 12); TL.after(1, () => { TL.duo('by3', e); play(e.an, 'eat', .8, .1, 1); }); TL.after(1.6, () => { e.an.skin = ''; const s = h.x < e.x ? -1 : 1, c = cst('cl', 'club', '', e.x + s * 1.3, e.z + .4, 2.7, { tx: e.x + s * 1.9, tz: e.z + .7, sp: 1.6, face: 'w' }); punch(c.an, 6, 0); sfx('plop'); }); TL.after(7.4, () => { const c = TL.cast.cap = { an: e.an, x: e.x, z: e.z, s: e.s, sp: 4, face: 'w' }; e.gone = 1; const k = TL.cast.cl; if (TL.far1(b) >= 10.5 || hyp(c.x - W.hero.x, c.z - W.hero.z) > 9) { TL.comeIn(c, b.x + 4, b.z + 2.2, 7); if (k) { k.pose = k.pt = 0; TL.comeIn(k, b.x + 2.2, b.z + 2.4, 7); } } TL.gather(W.hero, q => TL.mvOn('give3', q, r => TL.done(r)), 1); }); }
      else { TL.after(.8, () => TL.duo('by5', e)); TL.after(4.4, () => { fx('goldwave', e.x, 0, e.z, { s: .5 }); fx('sparkup', e.x, 0, e.z, { s: 1.6 }); sfx('bong'); fxShake = Math.max(fxShake, .5); TL.flee(e); }); TL.after(6.2, () => TL.gather(W.hero, q => TL.done(q), 1)); }
    },

    // ── 4장 마을. 금 더미 꼭대기의 최 영감: 개암 소리에 한 층씩 와르르
    heapPos() { const b = TL.base; return [b.x + 1.8, b.z + 1.9]; },
    heapOn(h) { TL.near(h, 10); const [x, z] = TL.heapPos(), P = TL.dl.pile; delete TL.dl.pile; TL.heap = { x, z, n: 3, k: P ? P.s : .1, up: W.t - 9 }; TL.base.sh = W.t + .6; W.clr.push({ x, z, r: 4, k: 'heap' }); mob(x, z, 3.4, e => hitEn(e, 99999, e.x - x, e.z - z, 12, 'hit', 'item')); fx('goldfall', x, 0, z, { s: 1.6 }); fx('goldfall', x, 2, z, { s: 1.3 }); sfx('popup'); sfx('chest'); fxShake = Math.max(fxShake, .4); const e = TL.beast('choe', x, z + .1, TL.P.thp, 1, { st: 'act', off: 1, soft: 1 }); e.y = HY[3]; GM.mid = null; const R = TL.tg = { k: 'heap4', e, st: 'top', t: 0, cd: 1.4 }; TL.chat('heap', h, { e, keep: 1, end: () => { R.on = 1; R.t = 0; TL.nutT = 0; TL.after(.6, () => GM.tell('teach', 'heap')); } }); },
    heap4(dt, h, R) {
      const e = R.e, H = TL.heap; R.t += dt; if (e.gone) return TL.ended(); if (e.st === 'leave') return;
      if (R.st === 'top') {
        { const [x, z] = TL.heapPos(); H.x = x; H.z = z; if (TL.nut && TL.nut.st !== 'in' && hyp(TL.nut.x - h.x, TL.nut.z - h.z) > 14) TL.nut = null; } e.x = H.x; e.z = H.z + .1; e.y += (HY[H.n] - e.y) * Math.min(1, dt * 8); e.an.ft = h.x < e.x ? -1 : 1; if (!R.on) return; if (e.an.m === 'atk' && e.an.t > .5) play(e.an, 'idle', 1, .15);
        if ((R.cd -= dt) <= 0) { R.cd = 2.5 / (GM.df.stV || 1); play(e.an, 'atk', 1, .06, 1); sfx('throw'); const n = 2 + (GM.df.more || 0), w = TL.lead(1.2, 1.3); for (let i = 0; i <= n; i++) { const a = rr() * TAU, d = i ? 1.8 + rr() * 2.4 : 0, x = h.x + h.vx * .5 + Math.cos(a) * d, z = h.z + h.vz * .5 + Math.sin(a) * d, q = TL.zone(e, '던진 금덩이', { sh: 'circle', r: 1.3, warn: w + i * .08, fx: 'goldfall', fs: .7 }, x, z); q.lob = { x: e.x, z: e.z, y: e.y + 1.6, art: 'mgold', size: 1.1, rot: rr() * 6, high: 2.6 }; } } if (R.t > 40) { R.t = 0; TL.heapDown(R); } return;
      }
      if (R.st === 'fall') { e.y = Math.max(0, e.y - dt * 9); if (R.t > .55) { e.y = 0; R.st = 'fight'; R.t = 0; e.st = 'move'; e.off = e.soft = 0; e.cool = 1.4; GM.mid = e; GM.tell('mid', e); TL.hurt(e, .06); TL.fall(e, DB.rule.tale.open, '쿵! 영감이 굴러떨어졌다'); TL.after(.9, () => TL.duo('fell', e)); } return; }
      TL.reel(e, h); if (!R.done) TL.stormy(e, dt, 'gold'); if (!TL.st) TL.lastFour(e, R, 48);
    },
    heapDown(R) { const H = TL.heap, e = R.e; H.n--; R.t = 0; GM.did.heap = (GM.did.heap || 0) + 1; for (let i = 0; i < 4; i++) fx('goldfall', H.x + (i - 1.5) * 1.3, .4 + H.n, H.z + .6, { s: 1.1 }); sfx('jar'); sfx('chest'); fxShake = Math.max(fxShake, .5); W.slow = .4; W.slowT = .3; GM.spill(H.x, H.z + 1.4, 6); mob(H.x, H.z, 5, q => hitEn(q, 9999, q.x - H.x, q.z - H.z, 12, 'hit', 'item')); for (let i = 0; i < 3; i++) TL.junk.push({ x: H.x + (rr() - .5) * 7, z: H.z + 1.5 + rr() * 2, t: 0, art: 'mgold', s: 1.2, up: W.t }); play(e.an, 'jump_r', 1, .05, 1); W.msg = { text: ['와르르! 다 무너졌다', '와르르! 한 층만 더!', '와르르! 금 더미가 낮아졌다'][H.n], t: 1.8, good: 1 }; if (H.n > 0) return; R.st = 'fall'; TL.nut = null; play(e.an, 'fall', 1, .05, 1); sfx('slip'); },

    // ── 4장 가게. 뭐든 다 담으려는 산더미 보따리: 떨어진 물건을 밟으면 보따리로 튕겨 한 겹씩 터진다
    shopOn(h, s) { const e = TL.beast('bott', h.x + s * 9.5, h.z - 2.2, TL.P.thp, 0); TL.tg = { k: 'shop4', e, t: 0, cd: 2.2 }; e.cool = 1.8; TL.chat('shop', h, { e, near: 1, end: () => { TL.tg.on = 1; TL.after(.8, () => GM.tell('teach', 'word')); } }); },
    shop4(dt, h, R) { const e = R.e; R.t += dt; if (e.gone) return TL.ended(); if (e.st === 'leave') return; TL.reel(e, h); if (!R.on) return; if (!R.done) TL.stormy(e, dt, 'order'); if (!TL.st && !R.done && e.st !== 'stun' && (R.cd -= dt) <= 0) { R.cd = 5.4; TL.order(h, e); } if (!TL.st) TL.lastFour(e, R, 48); },
    // 손님이 주문을 외치면, 방망이가 엉뚱하게 알아듣는다
    order(h, e) { const w = pick(['배', '눈', '벌', '신', '독', '금', '솥', '쌀', '떡', '멍석', '알밤']), b = TL.near(h, 14), at = { x: b.x + 1.4, z: b.z + 2.6, h: 3 }; vo('cust', 'cu_' + w, 2, at); act(TL.cast.cl, 'atk', 1, .7); const T = TL.lead(1.4, 1.6), g = TL.grpN = (TL.grpN || 0) + 1; for (let i = 0; i < 3; i++) { const a = i * 2.1 + rr(), d = i ? 3 + rr() * 1.6 : 0; TL.wordAt(e, h.x + h.vx * .5 + Math.cos(a) * d, h.z + h.vz * .5 + Math.sin(a) * d * .8, w, 1, T + i * .16).grp = g; } },
    // 한 분에 하나씩: 셋 가운데 하나를 고르면 나머지는 펑 사라진다
    onlyOne(l) { if (!l.grp) return; TL.grpU = l.grp; let n = 0; for (const o of TL.lids) if (o !== l && o.grp === l.grp && !o.fly) { o.t = 99; n++; fx('pop', o.x, 0, o.z, { s: 1.1 }); fx('ttkpop', o.x, .2, o.z, { s: .8 }); } if (n) { sfx('plop'); const c = TL.cast.cl; if (c) { act(c, 'talk', 1, .8); vo('club', 'one', 1.7, c); } } },
    lidFoe() { return TL.tg && TL.tg.k === 'shop4' ? TL.tg.e : TL.bs && GM.bosses[0] && !GM.bosses[0].dead && GM.st === 'boss' && TL.bs.s > 0 && !TL.bs.say ? GM.bosses[0] : null; },
    lidStep(dt, h) {
      for (const l of TL.lids) {
        l.t += dt; if (l.fly) { l.fly.t += dt / .42; if (l.fly.t >= 1) { l.t = 99; const e = l.fly.e; if (!e.dead && !e.gone && e.st !== 'leave') { fx('counter', e.x, 0, e.z, { s: 1 }); sfx('tophit'); sfx('heavy'); GM.did.lid = (GM.did.lid || 0) + 1; TL.lidHit(e); } } continue; }
        const e = TL.lidFoe(); if (e && l.t > .35 && e.st !== 'leave' && hyp(h.x - l.x, h.z - l.z) < 1.3) { l.fly = { t: 0, e, x0: l.x, z0: l.z }; sfx('tophit'); sfx('throw'); fx('ttkpop', l.x, 0, l.z); TL.onlyOne(l); }
      } TL.lids = TL.lids.filter(l => l.t < 13);
    },
    lidHit(e) {
      const B = TL.bs, T = DB.rule.tale; if (B) { if (B.s === 1 && (B.gt >= 0 || !B.ok)) { TL.after(TL.spoke.club && W.t - TL.spoke.club.t < 1.2 ? 1.1 : 0, () => { if (TL.bs === B) vo('club', 'back6', 1.8, e); }); return TL.crack(e, '퉁! 제 물건에 맞았다', 'lid'); } TL.hurt(e, .012); W.msg = { text: '퉁! 되돌려 보냈다', t: 1.2, good: 1 }; return; }
      if (e.st === 'act') { TL.hurt(e, .02); return; } TL.hurt(e, .05); e.s = Math.max(e.d.size * .62, e.s * .94); fx('silkpop', e.x, 1, e.z, { s: 1.6 }); GM.spill(e.x, e.z, 2); if (e.hp > e.lo && !(e.lidT > W.t)) { e.lidT = W.t + 4.4; cancel(e); e.jump = null; e.y = 0; stun(e, T.open * .7, T.mul); } W.msg = { text: '퉁! 보따리가 한 겹 터졌다', t: 1.4, good: 1 };
    },
    lastFour(e, R, max) { if (R.end) { if ((R.end -= .0167) <= 0) TL.flee(e, 'by4'), R.end = 0; return; } if (R.done) return; if (e.hp <= e.lo || R.t > max) { R.done = 1; TL.lids = []; if (TL.last()) TL.lullOn(); if (e.hp <= e.lo) TL.fall(e, 1.8, '영감이 비틀거린다!'); TL.prize(e, e.hp <= e.lo ? 2 : 1); GM.did.four = e.hp <= e.lo ? 1 : 0; R.end = 1.6; } },
    // 싸움이 끝난 뒤: 1장은 날이 저물고, 4장은 방망이가 작게 말하고 떠난다
    aftActs(n) {
      const c = TL.cast.cl; if (n === 1) return [() => { TL.duo('ag1', null, .2); return .6; }]; if (n !== 4 || !c) return [];
      return [h => { c.away = 1; TL.near(h, 12); act(c, 'eat', .8, 3); c.face = 'w'; TL.duo('ag4', c, .3); return 1; }, () => { c.pt = 0; c.pose = 0; c.face = 'w'; vo('club', 'e4x', 2, c); TL.after(1, () => { c.tx = c.x + 17; c.tz = c.z + 3; c.sp = 6.4; c.out = 3; sfx('slip'); }); return 3.2; }];
    },

    // ── 5장. 빨랫방망이 다섯 가운데 하나는 바들바들 떤다
    hideOn(h) { const e = TL.beast('clubH', h.x, h.z - 4, TL.P.thp, 1, { st: 'act', off: 1, soft: 1, hid: 1 }); GM.mid = null; const R = TL.tg = { k: 'hide5', e, st: 'hid', t: 0, got: 0, need: 3 }; TL.dlOff('b0', 'b1', 'b2', 'b3', 'b4'); TL.floor(R); TL.bangOn(h, R); TL.chat('hide', h, { e, keep: 1, turn: 1, end: () => { R.on = 1; R.t = 0; TL.after(.5, () => GM.tell('teach', 'bang')); } }); },
    bangOn(h, R) { const n = 5, a0 = rr() * TAU, r = Math.floor(rr() * n); TL.bangs = Array.from({ length: n }, (_, i) => { const a = a0 + i / n * TAU, o = { x: h.x + Math.cos(a) * 5.8 * GM.cr, z: h.z + Math.sin(a) * 4.1 * GM.cr, up: W.t + i * .09, real: i === r ? 1 : 0 }; W.clr.push({ x: o.x, z: o.z, r: 1.7 }); fx('ttkpop', o.x, .2, o.z); return o; }); const b = TL.bangs[r]; R.e.x = b.x; R.e.z = b.z; R.st = 'hid'; R.t = 0; sfx('popup'); },
    hide5(dt, h, R) {
      const e = R.e, T = DB.rule.tale; R.t += dt; if (e.gone) { TL.bangs = []; return TL.ended(); } if (e.st === 'leave') return;
      if (R.st === 'hid') {
        if (!R.on) return; const b = TL.bangs.find(q => q.real); if (!b || hyp(b.x - h.x, b.z - h.z) > 15) return TL.bangOn(h, R); if (R.t > 16) return TL.bangHit(b, R, 1);
        if (R.t > .6 && h.down <= 0) for (const q of TL.bangs) if (!q.dn && hyp(h.x - q.x, h.z - q.z) < 1.35) return q.real ? TL.bangHit(q, R) : TL.bangNo(q, R); return;
      }
      if (R.st === 'dash') { const k = Math.min(1, R.t / .5); e.x = R.x + (R.x1 - R.x) * k; e.z = R.z + (R.z1 - R.z) * k; if (k >= 1) { e.hid = 1; TL.bangOn(h, R); } return; }
      TL.reel(e, h); if (e.st === 'stun') return; if (R.got >= R.need) { TL.prize(e); return TL.flee(e); } if (R.t > T.open + 3 && e.st === 'move' && !e.run && !e.jump && !e.dash) { cancel(e); e.st = 'act'; e.off = e.soft = 1; e.open = null; GM.mid = null; TL.floor(R); vo('club', 'again', 2, e); R.st = 'dash'; R.t = 0; R.x = e.x; R.z = e.z; const a = Math.atan2(e.z - h.z, e.x - h.x); R.x1 = e.x + Math.cos(a) * 6; R.z1 = e.z + Math.sin(a) * 4; play(e.an, 'dash', 1, .06); sfx('slip'); }
    },
    bangHit(b, R, self) { const e = R.e, T = DB.rule.tale; for (const q of TL.bangs) q.dn = W.t; e.hid = 0; e.off = e.soft = 0; e.x = b.x; e.z = b.z; e.st = 'move'; GM.mid = e; GM.tell('mid', e); R.got++; R.st = 'out'; R.t = 0; e.lo = R.got >= R.need ? 1 : Math.max(1, Math.round(e.mhp * (1 - R.got / 3.3))); if (!self) { GM.did.bang = (GM.did.bang || 0) + 1; GM.did.bait = (GM.did.bait || 0) + 1; TL.hurt(e, .08); } fx('ttkpop', e.x, .4, e.z, { s: 2 }); fx('hit_big', e.x, .8, e.z, { s: 1.1 }); sfx('heavy'); TL.fall(e, T.open * (self ? .6 : 1), self ? '에취! 방망이가 재채기했다' : '찾았다! 지금이다!'); TL.after(.3, () => vo('club', 'found', 2, e)); },
    bangNo(q, R) { q.dn = W.t; GM.did.wrong = (GM.did.wrong || 0) + 1; { const h = W.hero, x = h.x - q.x, z = h.z - q.z, d = hyp(x, z) || 1; h.kx = x / d * 9; h.kz = z / d * 9; fx('soappop', q.x, 0, q.z, { s: 1.3 }); } sfx('plop'); TL.say('sis', 'wrong', { pri: 3, sec: 2 }); },
    pick2(h) {
      TL.lullOn(); GM.heal(1); const b = TL.near(h, 12), c = cst('tg', 'club', '', b.x + 11, b.z + 1.8, 4.2, { tx: b.x + 3, tz: b.z + 1.8, sp: 6, face: 'w' }); TL.bangs = []; TL.soft = .5; TL.line.k = 1; TL.after(1.4, () => { act(c, 'eat', .8, 3); c.face = 'w'; vo('club', 'ask', 3, c); }); TL.after(3.2, () => { TL.halt = 1; TL.sweep('scrap'); }); TL.after(4.2, () => TL.ask('b'));
    },

    // ── 6장. 부풀어 오른 방망이
    bossIn(h) { TL.lullOn(); TL.rumble(h.x + 15, h.z - 3.4, h.x + 7, h.z - 3.6, q => TL.mvOn('boss2', q, r => { const c = TL.cast.tg; TL.halt = 0; GM.enter(r); if (c) { c.tx = W.arena.x; c.tz = W.arena.z - 4.4; c.sp = 8; } })); },
    bossOn(A) { const b = GM.bosses[0], c = TL.cast.tg; if (c) { b.x = c.x; b.z = c.z; b.cool = 1; } b.res = DB.rule.tale.resB; b.sw = DB.rule.tale.first; delete TL.cast.tg; TL.write('t2_p6b'); TL.nut = TL.nfly = null; TL.nutT = 1.5; TL.lids = []; TL.junk = []; TL.bs = { s: 0, ok: 0, gt: -1, t: 0 }; b.st1 = 1; TL.kidsOn('ground', A.x - A.r * .9, A.z - A.r * .42); TL.stage(0, b, A); },
    stage(n, b) { Object.assign(TL.bs, { s: n, ok: 0, gt: -1, hint: 0, t: 0, re: 2 }); b.inv = 0; b.lo = Math.round(b.mhp * TL.LO[n]); TL.nut = null; TL.nutT = 1.5; if (n) TL.stormEnd(1); b.sw = n ? 4 : 3; GM.log.push([Math.round(GM.T + GM.bossT), '보스 ' + (n + 1) + '단계']); GM.tell('stage', n); },
    boss(dt) {
      const A = W.arena, b = GM.bosses[0], B = TL.bs, h = W.hero; TL.tick(dt, h); if (!B || !b || !A || b.dead) return; B.t += dt; TL.tough(dt, b); TL.line.k = Math.max(TL.line.k, Math.min(.97, 1 - b.hp / b.mhp)); if (B.say) return TL.sayStep(dt, b, A);
      if (b.hp <= b.lo + .5) { if (B.ok && B.s < 2) return TL.stage(B.s + 1, b, A); if (B.gt < 0 && b.st !== 'stun') { if (B.s === 2) return TL.sayOn(b, A); B.gt = 0; b.inv = 1; b.open = null; TL.duo('gate' + (B.s + 1), b); GM.tell('gate', B.s); GM.log.push([Math.round(GM.T + GM.bossT), '버티기 ' + (B.s + 1)]); } }
      TL.stormy(b, dt, TL.BST[B.s]); if (B.gt >= 0) { B.gt += dt; if (B.gt > 5 && !B.hint) { B.hint = 1; TL.voice('gran', 'g' + (B.s + 1), 4); } if (B.gt > 13 && b.st === 'move' && !b.run && !b.jump) { vo('club', 'tire', 2.4, b); GM.did.tired = (GM.did.tired || 0) + 1; return TL.crack(b, '방망이가 지쳤다', 'tire'); } }
      if (B.s === 1 && !B.ok && !TL.st && b.st !== 'stun' && !TL.lids.length && !W.zones.some(z => z.w) && (B.re -= dt) <= 0) { B.re = 2.6; TL.wordRain(b); } b.mad = b.ph > 0 || b.rage > 0 || B.gt >= 0 ? 1 : 0;
      if (W.gims.some(g => g.g === 'pull' && !g.done && g.own === b)) TL.say('sis', 's6', { pri: 3 });
    },
    crack(b, text, how) { const B = TL.bs, gated = B.gt >= 0; b.inv = 0; if (how !== 'tire') GM.did.trick = (GM.did.trick || 0) + 1; B.ok = 1; B.gt = -1; B.hint = 0; if (gated) TL.stage(B.s + 1, b, W.arena); TL.hurt(b, .08); TL.fall(b, 4.6, text); },
    // 방망이가 외치는 대로 떨어진다. 떨어진 것은 밟아서 돌려줄 수 있다
    wordRain(e) { const h = W.hero, L = TL.words4(), n = 4 + (GM.df.more || 0), Q = Array.from({ length: n }, () => pick(L)), T = TL.lead(1.35, 1.6); GM.tell('voice', { who: 'club', text: [...new Set(Q)].slice(0, 3).map(w => w + '!').join(' ') + ' 뚝딱!', t: 2, at: e }); sfx('ttuk'); Q.forEach((w, i) => { const a = i * 2.2 + rr(), d = i ? 2.6 + rr() * 2.8 : 0; TL.wordAt(e, h.x + h.vx * T * .4 + Math.cos(a) * d, h.z + h.vz * T * .4 + Math.sin(a) * d, w, i % 2, T + i * .14); }); },
    land(e) { e.landT = W.t + .12; return 0; }, holes() { return null; },
    // 힘이 다한 방망이에게 말해 준다. 소녀는 공격을 멈추고, 하나 피할 때마다 한 글자씩 말한다. 큰 것까지 피하면 방망이가 어질어질하고, 곁에 3초 있으면 말이 닿는다
    mute() { return TL.bs && TL.bs.say ? 1 : 0; },
    sayOn(b, A) {
      const B = TL.bs, L = SAY3[TL.way()] || SAY3.rm, P = ['cb_chop', 'cb_spin', 'cb_thud']; TL.stormEnd(1); cancel(b); b.jump = null; b.y = 0; b.st = 'act'; b.inv = 1; b.open = null; b.mood = 'w'; play(b.an, 'stun', .8, .1, 1); for (const z of W.zones) if (z.own === b) z.dead = 1; W.shots.length = 0; for (const g of W.gims) g.done = 1; for (const e of W.en) if (e !== b && !e.dead) e.dead = { t: 0, m: 'page', d: hyp(e.x - b.x, e.z - b.z) * .04, ra: Math.atan2(e.z - b.z, e.x - b.x) };
      SK.clear(); GM.pullAll(); TL.duo('say', b); const D = Math.max(0, TL.dq[TL.dq.length - 1].t) + 1.4; if (rr() < .5) P.reverse(); B.pr = 1; B.gt = 0; TL.lids = []; TL.nut = TL.nfly = null; W.soft = GM.df.more ? 0 : 1; B.say = { t: -D, st: 'wait', w: 0, gap: 1.2, L: L.map(c => ({ c, x: b.x, z: b.z, got: 0 })), P, n: 0, miss: 0, stay: 0, end: 0 }; GM.tell('gate', 2); GM.log.push([Math.round(GM.T + GM.bossT), '말해 주기']);
    },
    sayStep(dt, b, A) {
      const B = TL.bs, S = B.say, h = W.hero, way = TL.way(), d = hyp(h.x - b.x, h.z - b.z); S.t += dt; if (S.end) { b.vx = b.vz = 0; return TL.sayEnd(dt, b, S); } if (S.t < 0) { b.vx = b.vz = 0; h.inv = Math.max(h.inv, .1); return; }
      if (!S.hi) { S.hi = 1; b.st = 'move'; b.mood = 's'; W.msg = { text: '때리지 말고, 피하면서 말해 주자!', t: 2.8, good: 1 }; sfx('wish'); }
      if (S.st === 'wait') {
        b.cool = 9; if (b.st !== 'move' || b.rage > 0 || (S.w += dt) < S.gap) return; let id = S.n > 2 ? 'cb_last' : S.P[S.n]; if (S.n < 3 && d > (id === 'cb_spin' ? 5.4 : 8)) { if (S.w < S.gap + 2.4) return; id = 'cb_thud'; }
        startPat(b, id); S.st = 'run'; S.hit = W.stat.hit; if (S.n > 2) { W.msg = { text: '큰 것이 온다! 이것만 피하자!', t: 2.4, bad: 1 }; b.mood = 's'; } return;
      }
      if (S.st === 'run') {
        if (b.run || b.dash || b.jump || W.zones.some(z => z.own === b && !z.dead && !z.calm)) return; b.open = null; b.cool = 9; S.st = 'wait'; S.w = 0; if (W.stat.hit > S.hit && !(S.miss > 1 && !GM.df.more)) {
          S.miss++; GM.did.miss6 = (GM.did.miss6 || 0) + 1; S.gap = 2.2; vo('club', 'no6', 1.8, b); TL.after(1, () => { if (!S.end) vo('kid', 'again6', 1.6, h); }); if (GM.df.more && S.n > 0 && S.n < 3) { const l = S.L[--S.n]; l.got = 0; fx('counter', h.x, 0, h.z - .3, { s: .6 }); sfx('munch'); W.msg = { text: '방망이가 글자를 꿀꺽했다! 다시 말하자', t: 2, bad: 1 }; } return;
        }
        S.miss = 0; if (S.n > 2) { S.st = 'stay'; S.t2 = 0; b.st = 'act'; b.mood = 'o'; play(b.an, 'stun', .7, .1, 1); fx('counter', b.x, 0, b.z, { s: 1.2 }); sfx('bong'); fxShake = Math.max(fxShake, .35); W.msg = { text: '방망이가 어질어질하다! 곁에 가서 말해 주자', t: 1.7, good: 1 }; TL.after(1.7, () => { if (!S.end) vo('club', 'diz6', 2.2, b); }); TL.after(3.8, () => { if (!S.end) TL.say('sis', 'go6', { pri: 3, wait: 2.4, ok: () => !S.end }); }); return; }
        const l = S.L[S.n], i = S.n++; l.got = 1; l.gt = W.t; l.x = h.x; l.z = h.z - .4; S.gap = 2.7; sfx('unseal'); sfx('chime'); fx('sparkup', h.x, 0, h.z, { s: 1 }); play(h.an, 'wave', 1.2, .08, 1); h.mood = 'j'; h.moodT = W.t + 1.4; GM.tell('voice', { who: 'kid', text: S.L.slice(0, S.n).map(q => q.c).join(' ') + (S.n < 3 ? '…' : '!'), t: 1.3, at: h });
        TL.after(1.1, () => { if (S.end) return; b.mood = S.n > 2 ? 'o' : 's'; vo('club', 'mis_' + way + (i + 1), 2, b); }); if (S.n > 2) { S.gap = 4.6; TL.after(3.1, () => { if (!S.end) { b.mood = 's'; vo('club', 'last6', 2, b); } }); } return;
      }
      b.vx = b.vz = 0; S.t2 += dt; if (S.t2 > 6 && !B.hint) { B.hint = 1; TL.voice('gran', 'g3', 4); } if (d > b.d.r + 2.7 || S.t2 < .5) return; const was = S.stay; S.stay += dt; if (!was) { b.mood = 'w'; play(b.an, 'eat', .7, .15, 1); } if (Math.floor(S.stay) > Math.floor(was) || !was) { sfx('chime'); fx('sparkup', b.x + (rr() - .5) * 2, 0, b.z + .6, { s: .8 }); } if (S.stay >= 3) { S.end = 1e-6; W.slow = .5; W.slowT = .5; W.soft = 0; for (const z of W.zones) z.dead = 1; }
    },
    sayEnd(dt, b, S) {
      const h = W.hero, was = S.end, at = t => was < t && S.end >= t; S.end += dt; h.inv = Math.max(h.inv, 1); if (was <= 1e-6) { GM.did.said = 1; play(h.an, 'wave', 1, .1, 1); h.mood = 'j'; h.moodT = W.t + 3; vo('kid', 'thx', 2.8, h); play(b.an, 'idle', .8, .2); b.mood = 'o'; b.an.ft = h.x < b.x ? -1 : 1; sfx('wish'); }
      if (at(1.1)) { fx('thanks', b.x, 0, b.z); sfx('inkfix'); fx('goldwave', b.x, 0, b.z, { s: .8 }); } if (at(2.3)) { b.mood = 'w'; vo('club', 'thy', 2.8, b); play(b.an, 'eat', .7, .15, 1); } if (S.end > 2.7) { b.s += (2.7 - b.s) * Math.min(1, dt * 1.9); if (rr() < dt * 8) { fx('sparkup', b.x + (rr() - .5) * 3, 0, b.z + rr(), { s: .7 }); TL.junk.push({ x: b.x + (rr() - .5) * 8, z: b.z + (rr() - .3) * 5, t: 3, art: pick(['ttk', 'mrice', 'mgold', 'mboat', 'msnow', 'jar']), s: 1.2, up: W.t }); sfx('plop'); } } if (S.end < 5.4) return;
      const x = b.x, z = b.z; b.d = Object.assign({}, b.d, { dieFx: 'sparkup' }); b.inv = 0; b.lo = 0; b.hp = 0; kill(b, 0, 1, 0); b.gone = 1; cst('cl', 'club', '', x, z, 2.7, { face: 'l' }); fx('confetti', x, 0, z);
    },
    cb(k, d) { if (k === 'bossDie' && GM.bosses.includes(d)) { TL.lids = []; TL.nut = null; } return T0.cb.call(TL, k, d); },

    // ── 인물의 말과 도움
    react(ev, d) {
      const n = TL.P ? TL.P.no : 0, K = TL.kids; if (ev === 'storm') { if (n < 3) TL.say('mom', 'leap', { pri: 3 }); else TL.say('sis', ['order', 'gold', 'pour'].includes(d) ? 'st_plates' : 'st', { pri: 3 }); if (K) K.hug = 1; }
      if (ev === 'fall') { if (K) { K.hug = 0; K.bro.jump = K.sis.jump = 1.5; } TL.after(.8, () => n < 3 ? TL.say('mom', 'stick', { pri: 2 }) : TL.say('sis', TL.bs ? 'y6' : 'yay', { pri: 2 })); }
    },
    help(h) { const T = DB.rule.tale, m = TL.P.no < 3; if (h.hp > Math.max(1, h.mhp * .5) || h.down > 0 || GM.T < TL.giftT || GM.items.some(i => i.heal) || TL.gifts.length) return; const a = m ? TL.mom && !TL.mom.stay && TL.mom : TL.kids && TL.kids.sis; if (!a || hyp(a.x - h.x, a.z - h.z) > 14) return; TL.giftT = GM.T + T.toss; TL.gift(m ? 'gam' : 'ttk', a.x, a.z, 1.4, .5); TL.say(m ? 'mom' : 'sis', m ? 'hurtm' : 'gt', { pri: 2 }); GM.did.gift = (GM.did.gift || 0) + 1; },
    idle(h, n, busy) {
      if (n < 3) { if (TL.mom && !TL.mom.stay && !busy) TL.say('mom', GM.count() > (n === 1 ? 28 : 46) ? 'm2' : n === 1 ? 'm1' : 'm6'); return; } const K = TL.kids; if (!K || hyp(K.sis.x - h.x, K.sis.z - h.z) > 13) return; const s = TL.pt % 2 < 1; if (n === 3 && !busy) TL.say('sis', TL.seen3 ? 'd3' : 'p3_' + TL.fk) && (TL.seen3 = 1); if (n === 4 || n === 5 && !TL.duel) TL.say(s ? 'sis' : 'bro', (s ? 's' : 'b') + n + (n === 5 && s && TL.tg ? 'h' : ''));
    }, seen3: 0,
    restOn(h) {
      const n = TL.P.no, R = TL.rest = { t: 0, no: n, out: null }, b = TL.near(h, 9), K = TL.kids; TL.seal = null; GM.did.rest = (GM.did.rest || 0) + 1; GM.tell('rest', n); K.bro.jump = K.sis.jump = 2; for (const [k, dx, dz] of [['cap', 4.6, 1.2], ['cl', 2.3, 2]]) { const c = TL.cast[k]; if (c) TL.comeIn(c, b.x + dx, b.z + dz, 5); } const drop = (k, i) => TL.after(.35 + i * .22, () => TL.gift(k, b.x, b.z + 1, 1.6, .5, b.x + (i - 1) * 1.7, b.z + 3.2 + (i % 2) * .6)), out = (x, z) => { R.out = { x, z, t: W.t }; W.clr.push({ x, z, r: 2 }); fx('sparkup', x, 0, z, { s: .9 }); sfx('chime'); };
      if (n === 3) { for (let i = 0; i < 2; i++) drop('ttk', i); TL.after(1, () => { const c = TL.cast.cap; if (c) { act(c, 'talk', 1, 2); vo('dkb', 'r3a', 2.4, c); } }); TL.after(3.7, () => TL.say('bro', 'r3b', { pri: 3 })); TL.after(6.2, () => { const c = TL.cast.cl; if (c) { act(c, 'eat', .7, 2); c.face = 'w'; vo('club', 'r3c', 1.6, c); } }); TL.after(8, () => { TL.say(TL.path.a === 'mine' ? 'sis' : 'bro', TL.path.a === 'mine' ? 'r3m' : 'r3r', { pri: 3, sec: 3 }); out(b.x + 6.4, b.z + 2.6); }); }
      else { for (let i = 0; i < 3; i++) drop('gam', i); TL.after(.8, () => TL.say('sis', 'r5a', { pri: 3 })); TL.after(3.6, () => TL.say('bro', 'r5b', { pri: 3 })); TL.after(6.4, () => { TL.kids.sad = 1; TL.say('sis', 'r5c', { pri: 3, sec: 2.8 }); }); TL.after(9.6, () => { quake(3, .3); cst('cap', 'dkb', '', b.x + 13, b.z + 2.4, 4.6, { tx: b.x + 4.4, tz: b.z + 1.6, sp: 9 }); }); TL.after(11.3, () => { const c = TL.cast.cap; act(c, 'talk', 1.2, 2.8); c.face = 'w'; vo('dkb', 'r5h', 3, c); K.sis.jump = .8; }); TL.after(14.6, () => { TL.kids.sad = 0; TL.say('bro', 'r5p', { pri: 3, sec: 2.6 }); }); TL.after(17.6, () => { quake(3, .3); out(b.x + 5.6, b.z + 2.6); TL.say('sis', 'r5d', { pri: 3 }); }); }
    },

    // ── 곁에서 알려 주기
    trick() {
      const T = TL.tg, h = W.hero, near = L => L.sort((a, b) => hyp(a.x - h.x, a.z - h.z) - hyp(b.x - h.x, b.z - h.z))[0], B = TL.bs, N = TL.nut; if (B) return B.say ? B.say.st === 'stay' && !B.say.end ? { id: 'b2', o: B } : null : B.gt >= 0 ? { id: 'b' + B.s, o: B } : null; if (!T || T.k !== 'hide5' && !T.on) return null;
      if ((T.k === 'nut1' || T.k === 'heap4') && N) return N.st === 'lie' ? { id: 'nut', o: N } : { id: 'bite', o: T }; if (T.k === 'dark2') { if (T.hit) return null; if (TL.wisps.some(w => w.st === 'on')) return { id: 'lamp', o: T }; const w = near(TL.wisps.filter(q => q.st === 'free')); return w ? { id: 'wisp', o: w } : null; } if (T.k === 'shop4') { const l = near(TL.lids.filter(q => !q.fly && q.t > .35)); return l ? { id: 'lid', o: l } : null; } if (T.k === 'hide5' && T.on && T.st === 'hid') { const b = TL.bangs.find(q => q.real); return b ? { id: 'bang', o: b } : null; } return null;
    },
    HTAT: { nut: [2, 9, 17], bite: [.3, 99, 99], wisp: [1.2, 10, 20], lamp: [.4, 99, 99], lid: [.5, 6, 11.5], bang: [1.4, 9, 17], b0: [1.2, 9, 99], b1: [1.2, 9, 99], b2: [2.6, 9, 99] },
    used(id) { return GM.did[{ nut: 'nut', bite: 'nut', wisp: 'lamp', lamp: 'lamp', lid: 'lid', bang: 'bang' }[id] || 'trick'] || 0; },
    hintDo(H, h) {
      const o = H.o, id = H.id, lv = H.lv, m = TL.mom, K = TL.kids, who = m ? 'mom' : 'sis', say = w => TL.say(w || who, 'h_' + id + lv, { pri: 3, sec: 2.6 }); if (lv === 1 || id[0] === 'b' && id.length === 2) return say(); const go = (q, dx) => { if (m) { m.go = { x: o.x + dx, z: o.z - .1, sp: 6.5 }; m.jump = 2.4; H.mom = 1; } else { K[q].go = { x: o.x + dx, z: o.z - .05 }; K[q].jump = 4; } };
      if (lv === 2) { go('sis', -1.2); return say(); } H.demo = 1; go('bro', 0); say(m ? 'mom' : 'bro');
    },
    hintDemo(H) {
      const o = H.o, m = TL.mom, a = m || TL.kids && TL.kids.bro, T = TL.tg; if (!a || !T || hyp(a.x - o.x, a.z - o.z) > .8) return; const id = H.id; if (id === 'nut' && TL.nut === o && o.st === 'lie') { const f = TL.nutFoe(); if (!f) return; TL.nut = null; TL.nfly = { t: 0, x0: o.x, z0: o.z, o: f }; sfx('throw'); } else if (id === 'wisp' && o.st === 'free') { const L = TL.lamps.filter(q => !q.on).sort((p, q) => hyp(p.x - o.x, p.z - o.z) - hyp(q.x - o.x, q.z - o.z))[0]; if (!L) return; o.led = L; if (m) m.go = { x: L.x - .8, z: L.z, sp: 5 }; H.mom = 0; TL.after(2.6, () => { if (TL.mom) TL.mom.go = null; }); } else if (id === 'lid' && !o.fly) { o.fly = { t: 0, e: T.e, x0: o.x, z0: o.z }; sfx('tophit'); TL.onlyOne(o); } else if (id === 'bang' && o.real && !o.dn && T.st === 'hid') TL.bangHit(o, T); else return; if (!m) TL.kidBack(1.2); a.jump = 1; H.demo = 2; H.lv = 4;
    },

    // ── 화면 밖 화살표, 삽화 창, 봇이 갈 곳
    marks() {
      if (TL.go) return [TL.goMark()];
      const L = T0.marks.call(TL).map(q => q[1] === 'lidp' ? [q[0], q[0].art || 'mgold', q[2], q[3]] : q[1] === 'doorh' || q[1] === 'ropeS' ? [q[0], 'star', q[2], q[3]] : q), N = TL.nut, R = TL.tg, J = '#74dcc4', B = TL.bs; if (N && N.st === 'lie') L.push([N, 'gaeam', J, .8]); if (N && N.st === 'in' && TL.nutFoe()) L.push([TL.nutFoe(), 'gaeam', J, .8]); if (R && R.k === 'dark2' && R.on && !R.hit && R.e.st !== 'leave') { if (TL.wisps.some(w => w.st === 'on')) for (const o of TL.lamps) o.on || L.push([o, 'lampO', J, .8]); else for (const w of TL.wisps) L.push([w, 'wisp', J, .8]); }
      if (R && R.k === 'hide5' && R.st === 'hid') for (const b of TL.bangs) if (!b.dn) L.push([b, 'bang', J, .3]); if (B && B.say && B.say.st === 'stay' && !B.say.end) L.push([GM.bosses[0], 'clubF', '#f4c552', 1.4]); return L;
    },
    view() { if (TL.mv && TL.mv.v && TL.mv.tt > .4) return TL.mv.v; if (TL.turn || TL.seal || !TL.P || GM.st !== 'run') return null; const n = TL.P.no, b = TL.base, c = TL.cast, P = (o, dx, y) => ({ x: o.x + (dx || 0), z: o.z + 1, y }); if (n === 3 && b && (TL.rain || c.tg || TL.rest || c.cap && c.cap.out)) return P(b, 1.6, 2); if (n === 4 && c.cl && c.cl.away) return P(c.cl, 0, 1.4); if (n === 5 && b && (c.tg || TL.rest)) return P(b, 1.4, 2); return null; },
    goal(h) {
      if (TL.turn || TL.seal || TL.mv || TL.rest || TL.go) return T0.goal.call(TL, h); const near = L => L.slice().sort((a, b) => hyp(a.x - h.x, a.z - h.z) - hyp(b.x - h.x, b.z - h.z))[0], to = (o, r, w) => ({ x: o.x, z: o.z, r, w }), N = TL.nut, R = TL.tg, B = TL.bs;
      if (N) { if (N.st === 'lie') return to(N, .4, 1.5); const f = TL.nutFoe(); if (f) return to(f, f.d.r + 3, 1.7); } if (R && R.k === 'dark2' && R.on && !R.hit && R.e.st !== 'leave') { const on = TL.wisps.some(w => w.st === 'on'), o = near(on ? TL.lamps.filter(q => !q.on) : TL.wisps.filter(w => w.st === 'free')); if (o) return to(o, .5, 1.6); } if (R && R.k === 'hide5' && R.st === 'hid' && R.t > 1.6) { const b = TL.bangs.find(q => q.real); if (b) return to(b, .3, 1.6); }
      if (B && B.say) return B.say.st === 'stay' && !B.say.end ? to(GM.bosses[0], 2.6, 2.4) : null; const l = TL.lidFoe() && near(TL.lids.filter(q => !q.fly)); if (l) return to(l, .2, 1.4); return T0.goal.call(TL, h);
    },

    // ── 그리기
    draw(t) {
      T0.draw.call(TL, t); const h = W.hero, KY = TL.keys(), see = (o, r, H) => o.z > h.z && o.z - h.z < H && Math.abs(o.x - h.x) < r || H > 3 && KY.some(q => o.z > q.z + .2 && o.z - q.z < H && Math.abs(o.x - q.x) < r) ? .45 : 1, warm = (x, z, r, p, c) => lights.push({ x, z, r, p, c: c || [1, .84, .5] }), glow = (x, z, s, c, a) => put('under', 'glow', x, .03, z, s, s, { m: 1, add: 1, c, a }), ring = (x, z, s, a) => put('under', 'ring', x, .04, z, s, s, { m: 1, add: 1, c: JADE, a }), BL = [.45, .75, 1];
      const b = TL.base, B = b && BASE[b.id]; if (B) { const s = TL.up(b, B[1]); if (s) { sha(b.x, b.z, B[1] * .95, .8); put('stand', b.im || B[0], b.x + (b.sh > W.t ? Math.sin(t * 50) * .07 : 0), 0, b.z, B[1], s, { lit: 1, a: see(b, B[1] * .45, B[1] * .8) }); if (B[6] || b.on) { warm(b.x, b.z + 1.8, 6.5, .6 + .05 * Math.sin(t * 5)); put('under', 'glow', b.x, .03, b.z + 1.3, B[1] * .9, B[1] * .5, { m: 1, add: 1, c: [1, .82, .45], a: .35 }); } if (b.id === 'q3') TL.drawFeast(t, b, s / B[1]); } }
      for (const o of TL.lamps) { const s = TL.up(o, 2.5); if (!s) continue; sha(o.x, o.z, 1.5, .7); put('stand', o.on ? 'lampI' : 'lampO', o.x, 0, o.z, 2.5, s, { lit: 1, a: see(o, .9, 2.2) }); if (o.on) { const k = 1 + .06 * Math.sin(t * 7 + o.x); warm(o.x, o.z + .3, 7.5 * k, 1.5); glow(o.x, o.z, 9 * k, [1, .8, .42], .5); } else { const go = TL.wisps.some(w => w.st === 'on'); ring(o.x, o.z, 3, go ? .75 + .25 * Math.sin(t * 9) : .3); if (go) { const q = U(2.9 + Math.abs(Math.sin(t * 4)) * .4); put('top', 'chev', o.x, q[0], o.z + q[1], .9, .9, { m: 2, rot: Math.PI / 2, c: JADE }); } } }
      for (const w of TL.wisps) { const s = TL.up(w, 1.35) * (w.a ? Math.max(0, 1 - w.a / 1.6) : 1), y = .45 + Math.sin(t * 3 + w.ph) * .16 + (w.a || 0) * 1.6; if (!s) continue; sha(w.x, w.z, .9, .4); glow(w.x, w.z, 4.4, BL, .6); if (w.st === 'free') ring(w.x, w.z, 2.6, .6 + .3 * Math.sin(t * 7)); warm(w.x, w.z, 5, 1.2, BL); put('stand', 'wisp', w.x + (w.st === 'run' ? Math.sin(t * 40) * .06 : 0), y, w.z, s, s * (1 + .07 * Math.sin(t * 11)), { m: 2, k: w.z + .2 }); }
      const N = TL.nut; if (N && N.st === 'lie') { const s = TL.up(N, 1.3), y = .15 + Math.abs(Math.sin(t * 3.2)) * .22; sha(N.x, N.z, 1.1, .6); ring(N.x, N.z, 3.1, .75 + .25 * Math.sin(t * 8)); glow(N.x, N.z, 4.4, [1, .82, .42], .6); warm(N.x, N.z, 4, .9); put('stand', 'gaeam', N.x, y, N.z, 1.3, s, { lit: 1, lean: Math.sin(t * 3.2) * .1 }); } else if (N) { const f = TL.nutFoe(), ok = TL.nutIn(h, f), p = f ? clamp((N.b || 0) / .7, 0, 1) : clamp(N.t / 3, 0, 1), q = U(h.d.size + .75), sh = p * p * .09, o = f || h, R = f ? 5.4 + f.d.r : 5.7; tele({ sh: 0, x: o.x, z: o.z, r: R, p, a: .34 + .3 * p, c: [.16, .62, .54] }); put('under', 'ring', o.x, .05, o.z, R * 2.07, R * 2.07, { m: 1, add: 1, c: JADE, a: .6 + .35 * Math.sin(t * (ok ? 18 : 6)) }); if (f && !ok) for (let i = 0; i < 3; i++) { const a = Math.atan2(f.z - h.z, f.x - h.x), k = 1.5 + i * .8 + (t * 1.6 % .8); put('under', 'chev', h.x + Math.cos(a) * k, .06, h.z + Math.sin(a) * k, .8, .8, { m: 1, rot: -a, c: JADE, a: .85 - i * .2 }); } put('top', 'gaeam', h.x + Math.sin(t * 47) * sh, q[0], h.z + q[1] + Math.cos(t * 39) * sh, 1 + p * .25, 1 + p * .25, { m: 2 }); }
      if (TL.nfly) { const F = TL.nfly, k = clamp(F.t, 0, 1), x = lerp(F.x0, F.o.x, k), z = lerp(F.z0, F.o.z, k), q = U(Math.sin(k * Math.PI) * 2.6 + .6); put('top', 'gaeam', x, q[0], z + q[1], 1, 1, { m: 2, rot: k * 9 }); }
      const H = TL.heap; if (H && H.n >= 0) { const s = TL.up(H, H.k); if (s) { sha(H.x, H.z, H.k * 1.05, .85); put('stand', 'heap', H.x, 0, H.z, H.k * 1.12, s, { lit: 1, a: see(H, H.k * .5, H.k * .8), lean: Math.sin(t * 1.4) * .008 }); warm(H.x, H.z + 1.4, 6, .9, [1, .82, .36]); if (Math.random() < .08) fx({ dur: .7, layers: [{ art: 'star', life: .5, y: .5 + Math.random() * H.k * .6, s0: .1, s1: .8, rotR: 90, c0: '#ffffff', c1: '#ffe08a', add: 1 }] }, H.x + (Math.random() - .5) * H.k * .8, 0, H.z + .3); } }
      for (const q of TL.bangs) { const f = q.dn ? clamp(1 - (W.t - q.dn) / .35, 0, 1) : 1, s = TL.up(q, 2.3) * f; if (!s) continue; const R = TL.tg, d = hyp(h.x - q.x, h.z - q.z), g = R ? R.got : 0, on = q.real && R && R.st === 'hid' && (!g || d < 4 || (t * .42 + q.x) % 1 < (g > 1 ? .5 : .65)), k = on ? [.15, .12, .09][Math.min(2, g)] + (d < 4 ? .04 : 0) + Math.min(.06, (R.t || 0) * .005) : 0, tp = q.tap ? Math.max(0, 1 - (W.t - q.tap) * 5) * .12 : 0; sha(q.x, q.z, 1.1, .7 * f); ring(q.x, q.z, 2.7, .28 * f); put('stand', 'bang', q.x + Math.sin(t * 52) * k * .7, 0, q.z, 2.3, s, { lit: 1, lean: Math.sin(t * 47) * k * 1.5 + (q.wind ? Math.sin(t * 2.2) * .09 : 0) + tp, a: see(q, .8, 2) }); if (on && Math.random() < .2) fx('step', q.x, 0, q.z + .2, { s: 1.1 }); }
      for (const j of TL.junk) { const s = TL.up(j, j.s), a = clamp((6 - j.t) * 1.6, 0, 1); if (!s) continue; sha(j.x, j.z, j.s * .8, .6 * a); put('stand', j.art, j.x, 0, j.z, j.s, s, { lit: 1, a: a * see(j, j.s * .5, j.s), k: j.z - .1 }); }
      const S = TL.bs && TL.bs.say; if (S) for (let i = 0; i < 3; i++) { const l = S.L[i], e = GM.bosses[0]; if (!i && e && S.st === 'stay' && !S.end) { const R = e.d.r + 2.7; tele({ sh: 0, x: e.x, z: e.z, r: R, p: clamp(S.stay / 3, .02, 1), a: .62, c: [.95, .68, .2] }); put('under', 'ring', e.x, .05, e.z, R * 2.07, R * 2.07, { m: 1, add: 1, c: [1, .84, .42], a: .7 + .3 * Math.sin(t * 7) }); warm(e.x, e.z + 1.4, 7, 1.1); } if (l.got) { const k = S.end ? clamp((S.end - .3 - i * .16) / .7, 0, 1) : 0; if (k >= 1 || !e) continue; const q = U(h.d.size + 1.5 + Math.sin(t * 3 + i) * .1), g = clamp((W.t - l.gt) * 3, 0, 1), x0 = h.x + (i - 1) * 1.35, z0 = h.z + q[1], x = lerp(lerp(l.x, x0, g), e.x, k), z = lerp(lerp(l.z, z0, g), e.z - 1, k); put('top', 'glow', x, q[0], z, 2.6, 2.6, { m: 2, add: 1, c: [1, .86, .5], a: .6 }); put('top', 'g_' + l.c, x, q[0] + Math.sin(k * Math.PI) * 1.4, z, 1.35 * (1 - k * .5), 1.35 * (1 - k * .5), { m: 2, rot: k * 6 }); } }
      if (TL.wet > 0) for (let i = 0; i < 2; i++) if (Math.random() < .8) { const x = VIEW.x + (Math.random() - .5) * 26, z = VIEW.z + (Math.random() - .6) * 18; fx({ dur: .45, layers: [{ art: 'streak', life: .32, y: 7, vy: -20, s0: .5, s1: .5, rot: 90, c0: '#dfeaff', c1: '#9db8ea', a: .42, add: 1 }] }, x, 0, z); if (Math.random() < .3) fx('ripple', x, 0, z, { s: .35 }); }
    },
    // 판마다 다른 잔치: 대장의 생일, 큰 떡 만들기 대회, 씨름 대회
    drawFeast(t, b, k) {
      const S = (art, dx, dz, s, o) => { sha(b.x + dx, b.z + dz, s * .7, .6 * k); put('stand', art, b.x + dx, 0, b.z + dz, s, s * k, Object.assign({ lit: 1 }, o)); }; for (const x of [-6.2, 6.4]) { S('cheong', x, .3, 4.2, { lean: Math.sin(t * 1.5 + x) * .03 }); lights.push({ x: b.x + x, z: b.z + 1, r: 5, p: .9 * k, c: [1, .7, .5] }); }
      if (TL.fk === '떡') S('ttk', 0, -1.2, 4.4 + Math.sin(t * 1.6) * .06); else if (TL.fk === '씨름') { put('under', 'ring', b.x - 7.6, .04, b.z + 5.4, 6.4 * k, 6.4 * k, { m: 1, c: [.9, .72, .4], a: .8 }); S('mmat', -9.4, 3, 2.2); S('mmat', -5.6, 3, 2.2); } else { for (let i = 0; i < 3; i++) S(['mrice', 'mgold', 'gam'][i], -1.8 + i * 1.8, 1.3, 1.1); if (Math.random() < .012) fx('confetti', b.x + (Math.random() - .5) * 8, 0, b.z + 1, { s: .5 }); }
    },
  };

  // ── 배경. [그림, 여기까지의 비율, 크기, 그림자]
  Object.assign(SCENES, {
    nutwood: { hut: 0, L: [['bamT', .12, 5, 3.8], ['pine', .18, 5.4, 4], ['gaeB', .29, 2.6, 2.2], ['reeds', .38, 2.1, 0]], g: [1.14, 1, .6] }, empty: { hut: 0, L: [['pine', .19, 5.8, 4], ['bamT', .25, 5, 3.6], ['jars', .29, 1.15, 1], ['cairn', .32, 3.2, 2.6], ['reeds', .46, 2.3, 0]], g: [.86, .98, 1] },
    feast: { hut: 0, L: [['cheong', .13, 4, 1.4], ['sang', .19, 3.2, 2.8], ['pine', .29, 5.6, 4], ['jars', .34, 1.1, 1], ['reeds', .38, 2, 0]], g: [.98, .96, .84] }, goldtown: { hut: .56, ha: 'giwa', L: [['heap', .13, 2.4, 2.4], ['jars', .2, 1.2, 1.1], ['tree', .27, 4.6, 3.6]], g: [1.16, 1.04, .66] },
    market: { hut: .3, ha: 'giwa', L: [['gage', .085, 4, 3.6], ['cheong', .15, 3.8, 1.3], ['jars', .23, 1.2, 1.1], ['tree', .29, 4.4, 3.4]], g: [1.12, .98, .74] }, stream: { hut: 0, L: [['stone', .11, 2.5, 2.2], ['line', .18, 4, 3.2], ['tree', .27, 4.8, 3.6], ['reeds', .5, 2.4, 0]], g: [.92, 1.06, .86] },
    burst: { hut: .1, ha: 'giwa', L: [['mrice', .06, 2, 1.7], ['heap', .11, 2.8, 2.8], ['msnow', .15, 2.2, 1.6], ['mboat', .2, 3.2, 2.8], ['gage', .24, 3.8, 3.4], ['sang', .28, 3, 2.6], ['bamT', .34, 4.8, 3.6], ['sot', .38, 2.8, 2.4]], g: [1.1, 1, .74] },
  });

  // ── 장과 장을 잇는 장면
  const jog = (M, h, z) => { const m = TL.mom, X = h.x, Z = h.z; m.x = X - 12.5; m.z = Z - .5; M.v = { x: X - .5, z: Z - .8, y: 2 }; return () => { m.go = null; if (hyp(m.x - h.x, m.z - h.z) > 5) { m.x = X - 1.9; m.z = Z - .4; } }; };
  // 1장: 나무꾼이 개암을 줍고 있다. 하나 얻어서 깨물면 딱! 그 소리에 자던 밤송이들이 깬다
  SCN.o_q1 = (M, h) => {
    const m = TL.mom, D = TL.dl, X = h.x, Z = h.z, old = TL.told('op1'); m.x = X - 6.4; m.z = Z - 1.6; m.go = null; m.stay = 1; m.f = -1; for (let i = 0; i < 4; i++) D['g' + i] = { art: 'gaeam', x: X - 7.6 + i * .95, z: Z - 1.2 + (i % 2) * .7, s: .8, up: W.t - 2, w: .6 };
    const pickUp = i => { const g = D['g' + i]; if (!g) return; m.go = { x: g.x + .5, z: g.z - .1, sp: 3 }; M.after(.45, () => { delete D['g' + i]; sfx('take'); fx('ttkpop', g.x, .3, g.z, { s: .5 }); m.jump = .3; }); }, come = () => { m.stay = 0; m.jump = .7; m.go = { x: h.x - 2.7, z: h.z - .4, sp: 7 }; M.nr = 1; };
    const toss = () => { M.after(.9, () => { D.nut = { art: 'gaeam', x: m.x, z: m.z, s: .9, y: 1.4, x0: m.x, z0: m.z, y0: 1.4, fly: { t: 0, T: .6, o: h } }; sfx('throw'); }); }, crack = [1.6, () => { fx('nutcrack', h.x, 0, h.z); sfx('nut'); fxShake = Math.max(fxShake, .3); h.mood = 'o'; h.moodT = W.t + 1; punch(h.an, 11, 0); m.jump = 1; M.after(.3, () => TL.say('mom', 'o1b', { pri: 3, sec: 1.6 })); }];
    M.v = { x: X - 3, z: Z - .8, y: 2 }; M.talk = old ? 0 : 1; if (!old) W.nrT = .7; M.f = () => { if (M.hs) TL.hush(1); if (M.nr) TL.stick(m, h); M.v.x = (m.x + h.x) / 2; M.v.z = (m.z + h.z) / 2 - .4; };
    M.B = [[old ? .8 : 2.6, () => { pickUp(0); TL.meet('nmk', m); }], ...(old ? [[2.7, () => { come(); TL.say('mom', 'call', { pri: 3, sec: 2.4 }); toss(); }]] : TL.lines('op1', h, null, { 0: () => { pickUp(1); M.after(1.1, () => pickUp(2)); }, 1: come, 5: toss })), crack, [old ? 1 : 1.1, () => { TL.burst(7, h); M.hs = !old; }], ...(old ? [] : TL.lines('op2', h))];
    M.fin = () => { W.nrT = 0; TL.hush(0); TL.ear().op1 = 1; m.stay = 0; m.go = null; delete D.nut; TL.dlOff('g0', 'g1', 'g2', 'g3'); if (hyp(m.x - h.x, m.z - h.z) > 5) { m.x = h.x - 1.9; m.z = h.z - .4; } };
  };
  SCN.e_q1 = (M, h) => { const m = TL.mom, x = m.x, z = m.z; M.v = { x: x + 4, z, y: 2 }; TL.dl.house = { art: 'binj', x: x + 9.5, z: z - 2.6, s: 6.4, up: W.t + .5, w: .9 }; W.clr.push({ x: x + 9.5, z: z - 2.6, r: 4 }); M.B = [[1.2, () => { TL.wet = 1; sfx('plop'); m.stay = 0; m.jump = .7; }], [1.9, () => { TL.say('mom', 'e1b', { pri: 3, sec: 2 }); m.go = { x: x + 9.2, z: z - .4, sp: 5.4 }; sfx('dash'); }]]; };
  // 2장: 빈집. 아무도 없는데 파란 불이 스르르 켜진다
  SCN.o_q2 = (M, h) => {
    const m = TL.mom, b = TL.base, D = TL.dl, at = jog(M, h); M.v = { x: b.x - .4, z: b.z + 1.8, y: 2.4 }; M.B = [[1.8, () => { m.go = { x: h.x - 1.9, z: h.z - .4, sp: 7.4 }; }], [1.9, () => { TL.say('mom', 'o2a', { pri: 3, sec: 2 }); }], [1.5, () => { b.sh = W.t + .5; sfx('ttuk'); M.after(1.3, () => TL.voice('kid', 'o2g', 2.2)); for (let i = 0; i < 3; i++) D['w' + i] = { art: 'wisp', x: b.x - 6 - i, z: b.z + 1.6 + i * .3, y: 1.2 + i * .3, s: 1.2, tx: b.x + 11 + i, sp: 7, wag: 3 }; sfx('lamp'); m.jump = .8; }], [2.4, () => { }], [.9, () => TL.burst(9, h, 'kkachi')]];
    M.fin = () => { at(); TL.dlOff('w0', 'w1', 'w2'); };
  };
  // 2장 끝: 쿵쿵 발소리. 나무꾼이 소매를 잡아끌고 다락으로 숨는다. 다락 창으로 눈 네 개가 내다본다. 방향키를 누르면 눈동자가 따라 움직인다
  const EYE = [[-.36, .06, .74], [.42, -.06, .72]], inAttic = b => { const m = TL.mom, D = TL.dl, x = b.x + .98, y = 4.5; W.hold = { x: b.x + 1.4, z: b.z + .5, sp: 9, at: { x, z: b.z + .4, h: 6.6 } }; W.showHero = 0; m.hid = 1; m.stay = 1; m.go = null; m.x = b.x + .3; m.z = b.z + .5; m.h = 6.6; D.darak = { art: 'darak', x, z: b.z + .3, y, s: 2.7, w: 0, up: W.t }; D.ey1 = { art: 'peekE', x, z: b.z + .32, y, s: .72, w: 0 }; D.ey2 = { art: 'peekE2', x, z: b.z + .32, y, s: .74, w: 0 }; TL.attic = { b, x, y, t: 0 }; };
  TL.atticStep = () => { const A = TL.attic, D = TL.dl, H = W.hold; if (!H || !D.ey1) return; A.ix = (A.ix || 0) + ((H.ix || 0) - (A.ix || 0)) * .2; A.iz = (A.iz || 0) + ((H.iz || 0) - (A.iz || 0)) * .2; const ph = W.t % 2.9, bl = (ph > 2.7 && ph < 2.82); [['ey1', 'peekE', 0], ['ey2', 'peekE2', 1]].forEach(([k, a, i]) => { const e = D[k], q = EYE[i]; e.x = A.x + q[0] + (i ? 0 : A.ix * .14); e.y = A.y + .9 + q[1] - (i ? 0 : A.iz * .1) + (i ? Math.sin(W.t * 40) * .012 : 0); e.art = bl && !(A.wide > W.t) ? 'peekC' : a; e.s = q[2] * (A.wide > W.t ? 1.22 : 1); }); };
  SCN.beam = (M, h) => {
    const b = TL.near(h, 9), m = TL.mom, D = TL.dl, old = TL.told('hd1'), z = b.z + 2.3, A = TL.lines('hd1', h, null, { 0: () => {}, 1: () => {}, 2: () => { TL.attic.wide = W.t + 1.6; }, 3: () => { TL.attic.wide = W.t + 1; }, 4: () => { D.gt = { art: 'gamtuP', x: b.x + 5, z, y: 2, s: 1, x0: b.x + 5, z0: z, y0: 1.8, fly: { t: 0, T: .75, o: { x: b.x + 1, z: b.z + .4, up: 5 } } }; sfx('throw'); M.after(.8, () => { sfx('gamtu'); fx('pop', b.x + 1, 5.2, b.z + .5, { s: 1.2 }); TL.attic.wide = W.t + 1; }); } });
    M.v = { x: b.x + 1.6, z: b.z + 1.8, y: 2.4 }; M.talk = 1; M.f = () => { const H = W.hold; if (H && H.in && !TL.attic && M.go && hyp(m.x - b.x - .6, m.z - b.z - .6) < 1) { inAttic(b); sfx('ttuk'); fx('pop', b.x + 1.2, .6, b.z + .7, { s: 1.4 }); b.sh = W.t + .4; } };
    for (const x of [2.4, 6, 9.6, 13]) W.clr.push({ x: b.x + x, z: z + 1, r: 3.2 }); M.B = [[1.1, () => { TL.sweep('scrap'); quake(3, .36); b.sh = W.t + 1; }], [2, () => { TL.say('mom', 'beam', { pri: 3, sec: 2 }); m.jump = 1; TL.tracks(b.x + 14, z, b.x + 4.6, z, 1.7); }],
      [2.2, () => { TL.say('mom', 'hide', { pri: 3, sec: 1.9 }); m.stay = 0; m.go = { x: b.x + .6, z: b.z + .6, sp: 9 }; W.hold = { x: b.x + 1.4, z: b.z + .5, sp: 9 }; M.go = 1; }],
      [1.6, () => { if (!TL.attic) inAttic(b); quake(4, .36); const c = cst('cap', 'dkb', 'held', b.x + 13, z + .2, 4.8, { tx: b.x + 2.4, sp: 6.2 }); [['d2', 'dkk2', 15.4, -5.4, 2.4], ['d3', 'dkk3', 17.4, -3.2, 2.4], ['ppul', 'ppul', 20, 5, 2.3]].forEach(([k, art, x, to, s], i) => { D[k] = { art, x: b.x + x, z: z + .5 - i * .3, s, f: -1, tx: b.x + to, sp: 6.4, walk: 1 }; }); }],
      [2.7, () => { const c = TL.cast.cap; act(c, 'roar', 1, 2.2); c.face = 'l'; b.on = 1; sfx('horn'); vo('dkb', 'hd', 2.6, c); }],
      [1.1, () => { const p = D.ppul; if (p) { p.tx = p.x; p.walk = 0; p.f = -1; } sfx('still'); TL.attic.wide = W.t + 1.4; GM.tell('hush1', 1); M.after(1, () => GM.tell('hush1', 0)); }], ...(old ? A.slice(0, 1).concat(A.slice(3)) : A), [1.3, () => { const p = D.ppul; if (p) { p.tx = b.x + 1.6; p.sp = 5; p.walk = 1; } }]];
    M.fin = (q, sk) => { GM.tell('hush1', 0); TL.ear().hd1 = 1; if (!TL.attic || !W.hold) inAttic(b); else { W.hold.x = b.x + 1.4; W.hold.z = b.z + .5; } h.x = W.hold.x; h.z = W.hold.z; delete D.gt; if (sk && !TL.cast.cap) cst('cap', 'dkb', 'held', b.x + 2.4, z + .2, 4.8); };
  };
  SCN.e_q2 = (M, h) => {
    const b = TL.near(h, 14), c = TL.cast.cap, D = TL.dl; if (TL.attic) TL.attic.b = b; M.v = { x: b.x + 1, z: b.z + 1.8, y: 2.4 };
    M.B = [[2.3, () => { if (!c) return; act(c, 'roar', 1, 1.8); c.face = 'l'; vo('dkb', 'e2c', 2.2, c); sfx('horn'); for (let i = 0; i < 4; i++) fx('pop', b.x - 4 + i * 2.6, 0, b.z + 2, { s: 1.2 }); for (const [i, x] of [[0, -5.6], [1, 6.2]]) D['ch' + i] = { art: 'cheong', x: b.x + x, z: b.z + 1, s: 4, up: W.t + i * .15, w: .4 }; for (const k of ['d2', 'd3', 'ppul']) if (D[k]) D[k].ht = W.t + 2; }]];
  };
  // 3장: 떡 나와라, 뚝딱! 글자가 떨어져 떡이 된다
  SCN.o_q3 = (M, h) => {
    const b = TL.base, c = TL.cast.cap, D = TL.dl, K = TL.kidFree(h.x - 2, h.z - .2), old = TL.told('op3'), hx = b.x - 3.7, hz = b.z + 1.1; TL.seen3 = 0; K.sis.x = K.sis.gx = b.x + 1; K.sis.z = K.sis.gz = b.z + 1.7; M.v = { x: (b.x + h.x) / 2 + .4, z: b.z + 2.2, y: 2.4 }; M.talk = old ? 0 : 1;
    M.f = dt => { for (const k of ['wd', 'we']) { const w = D[k]; if (!w || w.dn) continue; w.y = Math.max(0, w.y - dt * (w.v = (w.v || .6) + dt * 13)); if (w.y > 0) continue; w.dn = 1; w.art = w.to; w.s = w.ts; fx('wordland', w.x, 0, w.z, { s: 1.7 }); sfx('ttuk'); sfx('heavy'); fxShake = Math.max(fxShake, .35); } };
    const call = (k, w, to, ts, dx) => { act(c, 'roar', 1, 1.5); vo('dkb', 'o3a', 1.9, c); M.after(.5, () => { sfx('ttuk'); D[k] = { art: 'w_' + w, to, ts, x: b.x + dx, z: b.z + 3.2, y: 6.4, s: 2.6, w: .6 }; }); };
    const oops = [[2.6, () => call('we', '신', 'ks_b', 2, 1.9)], [2.2, () => { act(c, 'talk', 1.5, 1.8); c.face = 'o'; vo('dkb', 'o3g', 2, c); K.sis.jump = .6; }]], warn = TL.lines('op3w', h, null, { 0: () => { for (let i = 0; i < 3; i++) M.after(i * .3, () => { fx('pop', c.x - 1.4 - i, .6, c.z + 1 + i * .4, { s: 1 }); sfx('ttuk'); }); } });
    M.B = [[1.9, () => { }], [2.7, () => { call('wd', '떡', 'ttk', 2.7, -.6); TL.meet('dkb', c); }], ...(old ? [] : [[1.1, () => { TL.kidGo('sis', h.x + 1.9, h.z - .5, 8.5); }], ...TL.lines('op3', h, null, { 0: () => TL.meet('ppul', K.sis) }), [2.7, () => { TL.seen3 = 1; TL.say('sis', 'p3_' + TL.fk, { pri: 3, sec: 2.6 }); }], ...TL.lines('op3b', h, null, { 1: () => { D.gt = { art: 'gamtuP', x: h.x, z: h.z + .02, y: h.d.size * .6, s: 1, w: 0, up: W.t }; h.hide = 3; sfx('gamtu'); fx('pop', h.x, h.d.size * .6, h.z, { s: 1 }); M.hat = 1; } })]), ...oops, ...(old ? warn.slice(1) : warn), [.9, () => TL.burst(9, h, 'kkachi')]]; const f0 = M.f; M.f = dt => { f0(dt); if (D.gt && M.hat) { D.gt.x = h.x; D.gt.z = h.z + .02; h.hide = 1; } };
    M.fin = () => { TL.ear().op3 = 1; h.hide = 0; TL.home(h); TL.dlOff('wd', 'we', 'gt'); };
  };
  // 3장 싸움 뒤: 방망이가 등을 돌리고 훌쩍인다. 산에서 들은 그 울음소리다. 대장이 방망이를 맡긴다
  SCN.give3 = (M, h) => {
    const c = TL.cast.cap, k = TL.cast.cl, K = TL.kids, old = TL.told('gv3'); if (!c || !k) return; const s = k.x < c.x ? -1 : 1; M.v = { x: (c.x + h.x) / 2, z: (c.z + h.z) / 2, y: 2 }; M.talk = 1;
    M.B = [[.9, () => { if (hyp(c.x - h.x, c.z - h.z) < 8) { c.tx = c.x; c.tz = c.z; } else { c.x = TL.off1(c.x, c.z, 2) > 1 ? TL.inX(c.x) : c.x; } }], [hyp(c.x - h.x, c.z - h.z) < 8 ? .1 : 1.5, () => { }], [.9, () => { c.tx = c.x; c.tz = c.z; act(c, 'eat', .6, 2.4); c.face = 'w'; k.face = 'w'; act(k, 'eat', .7, 9); k.an.ft = -s; }], ...TL.lines(old ? 'gv3_s' : 'gv3', h, null, old ? { 1: () => { k.pose = 0; k.pt = 0; k.tx = h.x - s * 1.9; k.tz = h.z + .2; k.sp = 2.4; } } : { 0: () => { sfx('sob'); M.after(1, () => sfx('sob')); fx('bluedrip', k.x, 1.4, k.z, { s: .5 }); }, 2: () => { k.pose = 0; k.pt = 0; k.tx = h.x - s * 1.9; k.tz = h.z + .2; k.sp = 2.2; }, 4: () => { if (K) K.sis.jump = 1; } })];
    M.fin = () => { TL.ear().gv3 = 1; k.pose = c.pose = 0; k.pt = c.pt = 0; };
  };
  // 3장 끝: 방망이를 데리고 집으로, 또는 장터로. 대장은 손을 흔들며 배웅한다
  const leave3 = (id, who) => (M, h) => { const b = TL.near(h, 12), K = TL.kidFree(), c = TL.cast.cl, g = TL.cast.cap, z = b.z + 2.4; M.v = { x: b.x + 2, z, y: 1.8 }; M.B = [[1.2, () => { TL.say(who, id, { pri: 3, sec: 2 }); K[who].jump = .8; TL.kidGo('bro', b.x - 1.4, z, 6); TL.kidGo('sis', b.x + .4, z + .3, 6); if (c) { c.pose = 0; c.pt = 0; TL.comeIn(c, b.x - 3.4, z + .1, 6); c.sp = Math.max(6, hyp(c.x - b.x + 3.4, c.z - z) / 1.05); } }], [2.3, () => { TL.kidGo('bro', b.x + 16.6, z, 7); TL.kidGo('sis', b.x + 18.4, z + .3, 7); if (c) { c.tx = b.x + 14.6; c.tz = z + .1; c.sp = 7; } sfx('dash'); if (g) { act(g, 'roar', .8, 2.6); g.face = 'w'; M.after(.5, () => vo('dkb', 'e3w', 2.2, g)); } }]]; };
  SCN.e_q3r = leave3('e3r', 'bro'); SCN.e_q3m = leave3('e3m', 'sis');
  const come4 = (h, b) => { const c = TL.cast.cl, K = TL.kidFree(h.x - 13, b.z + 1.8), x1 = c.x, z1 = c.z; c.x = h.x - 11; c.z = z1; c.tx = x1; c.tz = z1; c.sp = 9; return { K, c, fin: () => { TL.home(h); Object.assign(c, { x: x1, z: z1, tx: undefined, tz: undefined, pose: 0, pt: 0 }); } }; };
  // 4장 마을: 부모님께 개암을 드리고, 지붕을 고치려고 금 한 덩이를 빌었더니 멈추지 않는다
  const PAR = (b, dx, dz) => TL.dl.par = { art: 'oldp', x: b.x + dx, z: b.z + dz, s: 3, up: Math.max(W.t, TL.rise) + .3, h: 3 };
  SCN.o_q4r = (M, h) => {
    const b = TL.base, D = TL.dl, old = TL.told('op4_r'), { K, c, fin } = come4(h, b), gx = b.x + 1.8, gz = b.z + 1.9; TL.gold0 = 0; M.v = { x: b.x - 1.2, z: b.z + 1.4, y: 2.2 }; M.talk = old ? 0 : 1; PAR(b, -.2, 1.3);
    const fall = (i, s) => { TL.gold0 = 1; fx('goldfall', gx, .4, gz, { s: 1 + i * .2 }); sfx('coinfly'); sfx('plop'); D.pile = { art: 'heap', x: gx, z: gz, s, up: W.t, w: 1 }; fxShake = Math.max(fxShake, .12); }, one = () => { act(c, 'atk', 1, .7); sfx('ttuk'); M.after(.2, () => { D.g1 = { art: 'mgold', x: gx, z: gz + .3, s: 1.3, up: W.t }; fx('goldfall', gx, .4, gz, { s: 1 }); sfx('coinfly'); }); }, flood = () => { c.face = 'z'; for (let i = 0; i < 5; i++) M.after(i * .5, () => { act(c, 'atk', 1.3, .5); sfx('ttuk'); delete D.g1; fall(i, 1.6 + i * .85); if (i === 2 && D.par) { D.par.a = 0; D.par.w = 0; D.par.h = 5; fx('pop', D.par.x, .8, D.par.z, { s: 1.2 }); sfx('ttuk'); b.sh = W.t + .5; } }); };
    const nuts = () => { for (let i = 0; i < 3; i++) M.after(.8 + i * .22, () => { D['n' + i] = { art: 'gaeam', x: K.bro.x, z: K.bro.z, s: .8, y: 1.3, x0: K.bro.x, z0: K.bro.z, y0: 1.3, fly: { t: 0, T: .5, o: D.par || b } }; sfx('take'); }); }, drip = () => { sfx('plop'); fx('bluedrip', b.x - .5, 2.4, b.z + 1.35, { s: .5 }); if (D.par) D.par.ht = W.t + .5; };
    const choe = () => { const q = cst('ch', 'choe', '', b.x + 13, b.z + 3, 3.6, { tx: gx + 3.4, sp: 10 }); TL.meet('choe', q); M.after(1.5, () => { q.face = 'l'; act(q, 'roar', 1, 1.4); }); }, dive = () => { const q = TL.cast.ch; if (!q) return; q.pose = 1; play(q.an, 'dash', 1, .06); q.pose = 0; q.pt = 0; q.tx = gx; q.tz = gz + .2; q.sp = 9; M.after(.45, () => { delete TL.cast.ch; fx('goldfall', gx, 1.6, gz + .3, { s: 1.6 }); sfx('chest'); sfx('coinfly'); fxShake = Math.max(fxShake, .3); if (D.pile) D.pile.sh = W.t + .5; }); };
    M.B = [[1.9, () => { TL.kidGo('bro', b.x - 5.65, b.z + 1.2, 8.4); TL.kidGo('sis', b.x - 3.95, b.z + 1.5, 8.4); }], ...(old ? [] : TL.lines('op4_r', h, null, { 0: () => TL.meet('par', D.par), 1: nuts, 2: drip })), ...TL.lines('op4a_r', h, null, { 0: one, 1: flood, 2: () => { b.sh = W.t + .6; }, 3: () => { K.bro.jump = 1.2; } }), [.2, choe], ...TL.lines('op4b_r', h, null, { 0: THEN(dive, 1), 1: () => { K.sis.jump = .6; for (let i = 0; i < 3; i++) M.after(.8 + i * .25, () => { fx('goldfall', gx - 3 + i * 1.6, 0, gz + 1.4, { s: .7 }); sfx('plop'); }); } }), [.8, () => TL.burst(9, h, 'gwang')]];
    M.fin = () => { TL.ear().op4_r = 1; fin(); TL.gold0 = 1; delete TL.cast.ch; delete D.g1; for (let i = 0; i < 3; i++) delete D['n' + i]; if (D.par) { D.par.a = 0; D.par.w = 0; D.par.h = 5; } if (!D.pile) fall(4, 5); D.pile.s = 5; };
  };
  // 4장 가게: 좋은 걸 우리만 쓰면 아깝지. 사과 하나 주세요! …미안해
  SCN.o_q4m = (M, h) => {
    const b = TL.base, D = TL.dl, old = TL.told('op4_m'), { K, c, fin } = come4(h, b); M.v = { x: b.x + .4, z: b.z + 1.6, y: 2 }; M.talk = old ? 0 : 1; PAR(b, -1.5, 1.2);
    const cust = () => { D.cust = { art: 'momp', x: TL.inX(b.x + 13), z: b.z + 2.8, s: 2.5, f: -1, tx: b.x + 1.4, sp: 6.4, walk: 1, h: 2.6 }; }, sorry = () => { act(c, 'atk', 1, .5); sfx('ttuk'); fx('pop', c.x - 1, 0, c.z, { s: 1.2 }); M.after(.6, () => { act(c, 'eat', .6, 1.6); c.face = 'w'; }); }, choe = () => { const q = cst('ch', 'bott', '', b.x + 13, b.z + 3, 4.6, { tx: b.x + 4.4, sp: 8 }); TL.meet('choe', q); quake(3, .26); if (D.cust) { D.cust.tx = b.x - 14; D.cust.sp = 9; } M.after(1, () => act(q, 'roar', 1, 1.2)); }, off = () => { const q = TL.cast.ch; if (q) { q.pose = 0; q.pt = 0; q.tx = b.x + 16; q.sp = 9; q.out = 1.8; } for (let i = 0; i < 3; i++) M.after(i * .3, () => { const x = b.x - 1 + i * 2, z = b.z + 3; sfx('ttuk'); fx('pop', x, .3, z, { s: 1 }); TL.junk.push({ x, z, t: 0, art: ['mpear', 'ks_b', 'mmat'][i], s: 1.3, up: W.t }); }); };
    /* 간판: “뭐든지 공짜!”는 크게, “하나씩만”은 작게. 최 영감은 큰 글씨만 읽는다 */
    const hang = () => { if (b.im) return; b.im = 'gageO'; b.sh = W.t + .4; fx('ttkpop', b.x, 2.6, b.z + .3, { s: 1.3 }); sfx('ttuk'); }; if (old) b.im = 'gageO';
    M.B = [[1.9, () => { TL.kidGo('bro', b.x - 5.25, b.z + 1.1, 8.4); TL.kidGo('sis', b.x - 3.5, b.z + 1.4, 8.4); }], ...(old ? [] : TL.lines('op4_m', h, null, { 0: () => { b.sh = W.t + .5; sfx('ttuk'); }, 1: () => { TL.meet('par', D.par); M.after(1.5, hang); } })), [1, cust], ...TL.lines('op4a_m', h, null, { 1: sorry }), [.2, choe], ...TL.lines('op4b_m', h, null, { 1: off }), [.8, () => TL.burst(9, h, 'gwang')]];
    M.fin = () => { TL.ear().op4_m = 1; b.im = 'gageO'; fin(); TL.dlOff('cust'); if (D.par) { D.par.x = b.x - 1.5; D.par.z = b.z + .35; } if (TL.cast.ch) TL.cast.ch.out = TL.cast.ch.out || .4; };
  };
  // 4장 끝: 방망이가 없다. 물건이 줄줄이 떨어져 있다
  SCN.e_q4r = SCN.e_q4m = (M, h) => {
    const b = TL.near(h, 10), K = TL.kidFree(), z = K.sis.z + .8, x = K.sis.x; delete TL.cast.cl; M.v = { x: x + 3, z, y: 1.8 }; M.B = [[1.8, () => { K.bro.jump = 1; TL.say('bro', 'e4y', { pri: 3, sec: 1.8 }); ['mrice', 'ttk', 'mboat', 'mgold'].forEach((a, i) => { TL.dl['d' + i] = { art: a, x: x + 3 + i * 2.7, z: z + 1.2 - (i % 2) * .7, s: 1.2, up: W.t + i * .18 }; }); TL.tracks(x + 2, z + .7, x + 13, z + .4, 1); }], [2, () => { K.sis.jump = .8; TL.say('sis', 'e4z', { pri: 3, sec: 2 }); }], [1.3, () => { TL.kidGo('sis', x + 17, z, 8); TL.kidGo('bro', x + 15, z + .3, 7.6); sfx('dash'); }]];
  };
  // 5장: 발자국이 끊긴 냇가. 빨랫방망이가 다섯
  SCN.o_q5 = (M, h) => {
    const b = TL.base, D = TL.dl, K = TL.kidFree(h.x - 13, b.z + 1.6), hx = b.x - 4.1, hz = b.z + 1.2; M.v = { x: b.x, z: b.z + 1.6, y: 2 }; for (let i = 0; i < 5; i++) D['b' + i] = { art: 'bang', x: b.x - 1.6 + i * 1.25, z: b.z + 1.8 + (i % 2) * .4, s: 1.9, up: W.t + .9 + i * .08, w: .5 }; TL.tracks(h.x - 9, b.z + 2.6, b.x - 2.4, b.z + 2.2, 1.6);
    const old = TL.told('op5'), rattle = () => { D.b3.wag = 46; sfx('ttuk'); M.after(1, () => { D.b3.wag = 0; }); }; M.talk = old ? 0 : 1;
    M.B = [[2, () => { TL.kidGo('bro', hx - 1.15, hz, 8); TL.kidGo('sis', hx + .6, hz + .3, 8.4); }], ...TL.lines(old ? 'op5_s' : 'op5', h, null, old ? { 0: rattle } : { 1: () => { K.sis.jump = .7; }, 2: rattle }), [.2, () => { const at = { x: D.b3.x, z: D.b3.z, h: 2.4 }; D.b3.wag = 46; sfx('bong_s'); vo('club', 'o5v', 2.4, at); M.after(1.1, () => { for (let i = 0; i < 4; i++) { sfx('ttuk'); fx('pop', b.x - 4 + i * 2.6, .3, b.z + 3.2, { s: 1.1 }); } }); }], [2, () => { D.b3.wag = 0; }], [.9, () => TL.burst(9, h, 'gwang')]]; M.fin = () => { TL.home(h); TL.ear().op5 = 1; if (D.b3) D.b3.wag = 0; for (let i = 0; i < 5; i++) if (D['b' + i]) D['b' + i].out = W.t + 6; };
  };
  SCN.e_q5 = (M, h) => { const K = TL.kidFree(), x = K.sis.x, z = K.sis.z; M.v = { x: x + 3, z, y: 1.6 }; M.B = [[1, () => { quake(3, .3); K.sis.jump = K.bro.jump = .8; TL.say('sis', 'e5u', { pri: 3, sec: 1.8 }); }], [1.6, () => { TL.kidGo('sis', x + 17, z, 8); TL.kidGo('bro', x + 15, K.bro.z, 7.6); sfx('dash'); }]]; };
  // 6장: 책이 덮이려다 물건에 걸려 멈춘다
  SCN.o_q6 = (M, h) => {
    const K = TL.kidFree(h.x - 12, h.z - 1.2), D = TL.dl, L = ['w_솥', 'w_배', 'w_금', 'w_눈', 'w_쌀'], G = ['sot', 'mboat', 'mgold', 'msnow', 'mrice'], A = [[-4.6, -2.6], [4.8, -2.2], [-6, 2.2], [6, 1.8], [.6, -4.4]]; M.v = { x: h.x, z: h.z - 1, y: 2 }; M.f = dt => { for (let i = 0; i < 5; i++) { const w = D['g' + i]; if (!w || w.dn) continue; w.y = Math.max(0, w.y - dt * (w.v = (w.v || .4) + dt * 15)); if (w.y > 0) continue; w.dn = 1; w.art = G[i]; w.s = 2.2; fx('wordland', w.x, 0, w.z, { s: 1.4 }); sfx('heavy'); fxShake = Math.max(fxShake, .24); } };
    M.B = [[1.5, () => { TL.kidGo('bro', h.x - 3.6, h.z - 1.2, 8.6); TL.kidGo('sis', h.x - 2, h.z - .9, 8.6); quake(3, .4); }], [2.7, () => { A.forEach(([x, z], i) => M.after(i * .3, () => { D['g' + i] = { art: L[i], x: h.x + x, z: h.z + z, y: 6.4, s: 2.2, w: .6 }; sfx('ttuk'); })); M.after(.4, () => TL.say('sis', 'o6a', { pri: 3, sec: 2.6 })); }], [1.2, () => { const c = cst('cap', 'dkb', '', h.x + 13, h.z - 2.2, 4.6, { tx: h.x + 4.6, sp: 10 }); }], ...TL.lines(TL.told('op6') ? 'op6_s' : 'op6', h, null, { 0: () => { const c = TL.cast.cap; if (c) act(c, 'roar', 1, 2.6); quake(2, .4); } }), [.9, () => { const c = TL.cast.cap; if (c) { c.pose = 0; c.pt = 0; c.tx = h.x + 17; c.sp = 9; c.out = 2; } TL.burst(10, h, 'susu'); }]]; M.fin = () => { TL.ear().op6 = 1; TL.home(h); if (TL.cast.cap) TL.cast.cap.out = TL.cast.cap.out || .5; for (let i = 0; i < 5; i++) if (D['g' + i]) D['g' + i].out = W.t + 5; };
  };
  // 6장 보스 앞: 걸어온 길마다 다른 첫마디, 토라진 까닭, 그리고 뚝딱!
  SCN.boss2 = (M, h) => {
    M.k = 'boss'; const s = SK.wp && SK.wp.club, c = cst('tg', 'club', 'big', h.x + 13, h.z - 3.6, 6.6, { tx: h.x + 1.4, tz: h.z - 4.2, sp: 7 }), A = TL.talkOf(s && rr() < .6 ? 'bs_club' : 'bs'), n = TL.pickWhy(), Q = TL.talkOf('why' + n), R = TL.talkOf('roar'); TL.ear().whyL = n; GM.tell('why'); TL.line.k = 1; TL.sweep('scrap'); M.talk = 1; M.v = { x: h.x + 1, z: h.z - 2.4, y: 3 }; W.nrT = .8; sfx('bong'); GM.log.push([Math.round(GM.T), '핑계 ' + n]);
    M.f = dt => { M.v.x = (h.x + c.x) / 2; M.v.z = (h.z + c.z) / 2; const far = hyp(c.tx - c.x, c.tz - c.z) > .4; if (c.tkT > 0 && (c.tkT -= dt) <= 0 && c.an.m === 'talk') play(c.an, 'idle', 1, .2); if (far) { if (c.an.m !== 'walk') play(c.an, 'walk', 1.3, .1); if (rr() < dt * 3) { fx('step_big', c.x, 0, c.z, { s: 1.4 }); sfx('bong_s'); } } else if (c.an.m === 'walk') play(c.an, 'idle', 1, .15); if (!far) c.an.ft = h.x < c.x ? -1 : 1; if (hyp(h.x - c.x, h.z - c.z) > 11) { c.tx = h.x + (c.x < h.x ? -1 : 1) * 5; c.tz = h.z - 3; c.sp = 9; } };
    M.B = [[1.9, () => { }], ...(A.old ? [] : A.L), ...Q.L, ...R.L].map(q => Array.isArray(q) ? q : [q.sec, () => TL.utter(q, c, h)]); M.fin = () => { W.nrT = 0; c.pose = 0; c.tkT = 0; c.face = 's'; c.x = c.tx; c.z = c.tz; };
  };
}

DB = clone(DEF);
