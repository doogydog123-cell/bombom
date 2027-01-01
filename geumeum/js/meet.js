// 처음 만난 물건: 방울 줍기, 무기와 보조의 첫 만남, 달빛 빌리기. prank.js 다음에 불러온다
// 처음 한 번은 글이 아니라 벌어지는 일로 알려 준다. 그동안 적은 멈추고 소녀는 걸을 수 있다. 스페이스를 누르면 다음 말로 넘어간다
const MEET = { q: [], on: null, MOONS: ['m_wind', 'm_busy', 'm_word', 'm_coin', 'm_big', 'm_quilt'] };
{
  const say = (id, name, ...l) => { for (const [t, g] of [['t1', '동화 1편'], ['t2', '동화 2편'], ['t3', '동화 3편'], ['t4', '동화 4편'], ['t5', '동화 5편'], ['t6', '동화 6편']]) DEF.text[t + '_v_' + id] = { g, name: '첫 만남, ' + name, k: 'hint', form: 'child', l }; };
  // 무기: 만져 본다 / 알아낸다. 가운데에는 진짜로 한 번 써 보인다
  const ARMS = {
    bell: ['방울이다. 흔들면 어떻게 되지?', '날아가서 콩! 아하, 이렇게 하는 거구나!'], fan: ['할머니가 여름에 부쳐 주시던 거다.', '우와, 선풍기보다 세다!'], crane: ['이건 나도 접을 줄 알아!', '내 옆에 있어 줄 거야?'], drum: ['북이네. 두드려도 되나?', '깜짝이야, 나도 놀랐네!'], brush: ['붓이 내 키만 해!', '여기는 밟으면 안 돼!'],
    lantern: ['연꽃 모양 등이네. 예쁘다…', '가만히 둬도 지켜 주는구나!'], beads: ['목걸이인가? 너무 긴데?', '줄넘기처럼 돌리는 거구나!'], meteor: ['별이… 나한테 온 거야?', '톡, 톡, 톡! 별이 내 편이다!'], paeng: ['와, 팽이다! 책에서 봤는데. 이렇게 돌리나?', '이렇게 노는 거구나! 재밌다!'], yeop: ['동전 가운데에 왜 구멍이 있지?', '돌아왔다! 용돈도 이러면 좋겠다.'],
    dure: ['바가지에 줄이 달렸네? …어? 어디 가!', '…어어, 쏟아진다!'],
    nongw: ['이불 냄새 난다. …나도 들어갈 수 있겠는데?', '어? 방금 누가 들어갔어! …아, 뱉었다!'],
    yeon: ['물도 없는데… 발밑에 꽃봉오리가 맺혔어!', '활짝! 꽃이 피어 있는 동안은 아무도 못 들어와!'],
    mogi: ['앗 뜨거! 불씨가 튀었어!', '모기향보다 훨씬 세다! 아무도 못 다가와!'], club: ['작은 방망이야, 같이 놀래?', '뚝딱 하니까 쿵 하네! 너, 힘세구나!'], gaeam: ['반짝이는 개암이다! 깨물면…?', '딱! 으악, 내 귀! 다들 놀라 자빠졌어!'], sangmo: ['모자에 끈이 왜 이렇게 길어?', '어, 고개만 돌렸는데!'],
  };
  const SUPS = {
    norigae: '옷에 다는 거래. 반짝, 급소가 보이는 것 같아!', shoe: '신발에 꽃이 피었어! 발이 가벼워.', pouch: '세뱃돈 넣는 주머니다! 어, 글자가 쏙쏙 들어오네?', lens: '이걸로 보니까 다 커 보여. 어? 진짜로 커졌어!', glass: '뒤집었더니 다들 바빠졌어!', yakgwa: '할머니 댁에 오면 꼭 먹는 거! 냠, 힘난다.', tosi: '팔에 끼는 거구나. 휘두르기 좋은데?', simji: '심지가 굵으니까 오래오래 가겠다.',
    ssal: '한 줌이니까 아껴 먹어야지. …냠. 와, 든든하다!',
    gildol: '많이 걸으면 돌이 많아져. 그럼 돌아올 길도 안 잃어버려!',
    dalmuri: '달 둘레에 동그라미가 생겼어. 내 둘레도 넓어졌네!', rings: '반지가 둘이네? 그럼 던지는 것도 하나 더!', piggy: '내 방에도 있는데! 땡그랑, 더 모아야지.', clover: '찾았다, 네잎클로버! 오늘은 좋은 게 나올 거야.', coat: '이불처럼 폭신해. 한 대쯤은 안 아프겠다!', doll: '나랑 똑같네? 네가 나 대신 넘어져 주는 거야?', honey: '한 숟갈만… 으음, 달다! 기운이 나.', flute: '풀잎으로 삐익! 어… 왜 다들 이쪽을 봐?', gamtu: '이걸 쓰면 안 보인다고? 휙 피하고 숨어야지!', eunsil: '하나를 당겼는데 셋이 넘어졌어!', joyak: '퐁! …퐁! 어? 하나만 던졌는데.',
  };
  // 여섯 달: 무엇이 좋아지는지는 눈앞에서 벌어진다
  const MOON = {
    m_wind: ['바람 달', '발이 빨라진다', '으아, 내 발이 먼저 가!', '#8ff0dc'], m_busy: ['바쁜 달', '공격이 쉬지 않고 나간다', '다들 신났어! 쉬지를 않아!', '#ffb36b'], m_word: ['글자 달', '글자가 저절로 모이고 1.5배로 찬다', '글자들이 나한테 와!', '#b9c8ff'],
    m_coin: ['금화 달', '적이 금화를 흘린다', '달님이 용돈 주셨다!', '#ffd35e'], m_big: ['커다란 달', '공격이 커진다', '우와, 다 수박만 해졌어!', '#ffe9b0'], m_quilt: ['이불 달', '두 번 막아 준다', '안 아프네? 한 번 더 괜찮대!', '#f2a7b8'],
  };
  for (const k in ARMS) { say('mt_' + k + '1', k, ARMS[k][0]); say('mt_' + k + '2', k, ARMS[k][1]); } for (const k in SUPS) say('mt_' + k, k, SUPS[k]); for (const k in MOON) say('mt_' + k, MOON[k][0], MOON[k][2]);
  say('mt_moon0', '달빛 빌리기', '달님, 달빛 좀 빌려주세요!'); say('mt_moonS', '오누이의 대답', '우리가 비춰 줄게!', '이쪽이야! 환하게 비춰 줄게!', '오늘은 우리 차례야!'); say('mt_again', '덤으로 또 받았을 때', '또 왔구나! 이번에도 같이 가자.', '반가워! 오늘도 잘 부탁해.'); say('mt_more', '이미 가지고 있을 때', '어, 더 반짝반짝해졌어!', '친구를 만나더니 더 세졌네!');
  say('arm1', '방울 1', '으악, 떡이 이쪽으로 와!'); say('arm2', '방울 2', '어? 발밑에서 딸랑 소리가 났어.'); say('arm3', '방울 3', '할머니 책갈피에 달려 있던 방울이잖아! 이걸 흔들면…?'); say('arm4', '방울 4', '콩! 떡이 맞았다. 아하, 이렇게 하는 거구나!'); say('arm5', '방울 5', '좋아, 이제 하나도 안 무서워!');
  say('arm6', '셋 중 하나 1', '어? 지난번엔 방울뿐이었는데!'); say('arm7', '셋 중 하나 2', '하나만 들 수 있네. 뭘 주울까?'); say('arm8', '셋 중 하나 3', '좋아, 이번엔 너다!'); say('arm9', '방울 다시', '방울아, 이번에도 부탁해!');
  for (const k of ['meteor', 'mogi', 'club']) DEF.skills[k].need = ['got', k];
  DEF.moons = Object.fromEntries(Object.entries(MOON).map(([k, m]) => [k, { name: m[0], t: m[1], c: m[3], dur: 15 }]));
  // 설명서: 만나 본 무기와 보조
  Object.assign(GCAT, { arm: '만나 본 공격', sup: '만나 본 보조' }); for (const k in ARMS) GUIDE.push([k, 'arm', DEF.skills[k].name, 'i:' + DEF.skills[k].icon, ['hero', 'v_mt_' + k + '2']]); for (const k in SUPS) GUIDE.push([k, 'sup', DEF.passives[k].name, 'i:' + DEF.passives[k].icon, ['hero', 'v_mt_' + k]]);
  for (const k of [...Object.keys(ARMS), ...Object.keys(SUPS)]) { const S = DEF.skills[k], Q = DEF.passives[k], m = S ? DEF.passives[S.pair] : null; DEF.text['t1_g_' + k] = { g: '동화 1편', name: '설명서, ' + (S || Q).name, k: 'hint', form: 'child', l: S ? [S.lv[0].t + '.', `5단계까지 키우고 짝 ‘${m.name}’${/[가-힣]$/.test(m.name) && (m.name.charCodeAt(m.name.length - 1) - 44032) % 28 ? '을' : '를'} 갖추면 ‘${S.evo}’ 각성이 나온다.`] : [Q.t + '.'] }; }
  // 땅에 놓일 물건 그림과, 달 여섯의 작은 그림
  for (const k in ARMS) cell('i_' + k, g => { g.scale(4, 4); (ICO[DEF.skills[k].icon] || ICO.bell)(g); });
  const moon = (g, c) => E(g, 64, 64, 52, 52, c, 6);
  Object.assign(ICO, {
    m_wind: g => ICO.wind(g), m_big: g => ICO.giant(g), m_coin: g => { moon(g, CHI); P(g, 'M50 50 L78 50 L78 78 L50 78Z', '#7a4a16', 5); for (const a of [.8, 2.3, 3.9, 5.5]) E(g, 64 + Math.cos(a) * 34, 64 + Math.sin(a) * 34, 5, 5, '#fff4cc'); },
    m_busy: g => { moon(g, '#ffcf9a'); for (const x of [36, 58, 80]) P(g, `M${x} 40 L${x + 18} 64 L${x} 88`, null, 8, '#b0482a'); }, m_word: g => { moon(g, '#dfe6ff'); g.font = '900 58px Batang,Gmibook,serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#3c437a'; g.fillText('가', 64, 68); },
    m_quilt: g => { moon(g, '#fff0e4'); const C = ['#f2a7b8', '#8fc7b0', '#f4c552', '#9db4ff']; for (let i = 0; i < 4; i++) P(g, `M${36 + i % 2 * 28} ${36 + (i >> 1) * 28} h28 v28 h-28Z`, C[i], 5); },
  });
}
DEF.rule.moonG = .34;
DEF.vfx.moonlit = X('사건', '달빛 빌리기', 1.1, { name: '달 고리', art: 'wave', pos: 'ground', y: .1, life: .5, s0: 1, s1: 9, c0: '#fff3c4', c1: '#e6cb8a', a: .6, fo: .5 }, { name: '종이 별', art: 'P_star', cnt: 9, ring: 1, life: .9, y: 1, r: .6, sp: 4, vy: 2.4, drag: 2.4, s0: .5, s1: .3, rotR: 180, c0: '#ffffff', c1: '#ffffff' });
{
  const T = DEF.text, one = (id, name, ...l) => T[id] = { g: '동화 2편', name, k: 'hint', form: 'child', l }; one('t2_v_arm1', '방울 1', '으악, 이쪽으로 굴러와!'); one('t2_v_arm4', '방울 4', '콩! 맞았다. 아하, 이렇게 하는 거구나!');
  one('t2_v_gift_me', '방망이의 선물, 나', '나한테 주는 거야? …고마워. 심심할 때 같이 놀자!');
  one('t2_gift_right', '방망이의 선물, 복을 나눈 마을', '콩떡을 다 먹은 방망이가 속삭였습니다. “이건 아무도 안 시킨 거야.” 뚝딱! 상 옆에 작은 방망이가 하나 서 있었습니다.');
  one('t2_gift_mine', '방망이의 선물, 도깨비 놀이터', '집에 가려는데 주머니가 꼼지락거렸습니다. 아까 그 뚝딱은 빈 뚝딱이 아니었습니다. 작은 방망이가 고개를 쏙 내밀었습니다.');
  one('t2_gift_wash', '방망이의 선물, 오늘은 쉽니다', '책장 밑에서 자던 방망이가 잠결에 뚝딱했습니다. 아침에 보니 머리맡에 작은 방망이가 누워 있었습니다.');
  one('t2_gift_face', '방망이의 선물, 산 너머로 간 방망이', '내 앞에도 조개껍데기가 하나 떨어졌습니다. 열어 보니 바닷소리와 함께 작은 방망이가 나왔습니다.');
}
DB = clone(DEF);
// ── 먼저 만나는 차례. 이야기가 직접 주는 것(별똥별, 모깃불, 도깨비방망이)은 받아야 카드에 나온다
const gotOf = s => { if (!s.got) { const o = s.got = {}, t1 = Object.keys((s.tales || {}).t1 || {}).length, t2 = Object.keys((s.tales || {}).t2 || {}).length; if (t1) o.meteor = o.mogi = 1; if (t2) o.club = 1; if (t1) s.old = 1; } return s.got; };
// 두 번째부터는 셋 가운데 하나를 줍는다. 방울은 늘 있고 나머지 둘은 만나 본 무기 가운데서
const armsOf = s => { const A = ['bell'], O = openOf(s); if (!Object.keys((s.tales || {}).t1 || {}).length) return A; const P = Object.keys(DB.skills).filter(k => k !== 'bell' && (s.old || (s.known || {})[k]) && (!cardDat(k).need || O.includes(k))); while (A.length < 3 && P.length) A.push(P.splice(Math.floor(Math.random() * P.length), 1)[0]); return A.sort(() => Math.random() - .5); };
Object.assign(MEET, {
  reset() { MEET.q = []; MEET.on = null; GM.gf = null; MEET.gv = 0; MEET.sib = 0; W.freeze = GM.quilt = 0; const K = GM.o && GM.o.knew; GM.moon = MEET.pick(K); },
  // 여는 장면이 끝나면 첫 무기를 줍는다
  first(h) { if (GM.o.arms && !Object.keys(SK.have).length) return TL.mvOn('arm', h); TL.scatter(); TL.halt = 0; },
  skip(all) { const M = MEET.on; if (!M) return; if (!all) { M.t = 0; return; } if (M.k === 'm') { if (!M.lent) MEET.lend(M.id); } GM.tell('newit', { id: M.id, p: 'end' }); M.i = M.L.length; M.t = 0; TL.sayT = 0; },
  pick(K) { const L = MEET.MOONS, nw = K ? L.filter(k => !K[k]) : []; const P = nw.length ? nw : L.filter(k => k !== GM.moon); return nw.length ? nw[0] : P[Math.floor(rr() * P.length)]; },
  saw(id) { const K = GM.o && GM.o.knew; if (!K || K[id] || !GM.book || GM.night || !(DB.skills[id] || DB.passives[id])) return; K[id] = 1; MEET.q.push({ id, k: DB.skills[id] ? 'w' : 'p', t: 0 }); GM.tell('knew', id); },
  // 처음 만난 무기는 만나는 장면이 나올 때까지 나가지 않는다
  lock(id) { const M = MEET.on; if (M) return M.k === 'w' && !(M.id === id && M.fire); return MEET.q.some(q => q.id === id && q.k === 'w' && q.t < 14); },
  can(h) { return (GM.st === 'run' || GM.st === 'boss') && !GM.ask && !(GM.picks > 0) && !GM.later && !h.roll && !h.ult && h.down <= 0 && !(TL.on && (TL.mv || TL.turn || TL.seal || TL.rest || TL.go || TL.halt || TL.lull || TL.scrib || W.t < (TL.rise || 0) + 1.6)) && W.t > (TL.sayT || 0) - .2; },
  next(dt, h) {
    if (TL.P && MEET.GIFT[TL.P.id] && GM.st === 'run' && !MEET.gv && TL.k > .06 && TL.k < .6 && !TL.mv && !TL.halt) MEET.gift(MEET.GIFT[TL.P.id], TL.well || TL.sot);
    if (!GM.o.knew) { MEET.q.length = 0; return; }
    if (!MEET.q.length) return; for (const q of MEET.q) q.t += dt; if (!MEET.can(h)) return; const q = MEET.q.shift(); if (q.k === 'p') { TL.voice('kid', 'mt_' + q.id, 2.7, h); GM.tell('newit', { id: q.id, p: 'sup' }); return; } if (q.k === 'w' && q.t > 40 && !q.from) return; MEET.begin(q);
  },
  // 이야기가 덤으로 주는 공격: 네 칸과 따로인 금빛 칸에 들어간다. 이미 가지고 있으면 한 단계 세진다
  GIFT: { p4r: 'meteor', p4m: 'mogi' },
  gift(id, from) {
    MEET.gv = 1; const K = GM.o && GM.o.knew, n = SK.have[id] || 0, first = K && !canUse(id), h = W.hero; if (first) { GM.o.open = [...(GM.o.open || []), id]; K[id] = 1; GM.tell('got', id); GM.tell('knew', id); }
    if (n) { if (n < 5) SK.add(id); else GM.spill(h.x, h.z - .4, 8); } else { GM.gf = id; SK.add(id); } GM.did.gf = (GM.did.gf || 0) + 1; MEET.q.unshift({ id, k: 'w', t: 0, up: n ? 1 : 0, again: first ? 0 : 1, from });
  },
  begin(M) { MEET.on = M; M.t = 0; M.i = 0; M.n = 0; M.L = M.k === 'w' ? MEET.arm(M) : MEET.moonL(M); GM.did.meet = (GM.did.meet || 0) + 1; },
  // 가까이에 맞을 적이 없으면 몇 마리를 데려온다
  dummy(h, n) { const L = W.en.filter(e => !e.dead && !e.big && hyp(e.x - h.x, e.z - h.z) < 5.4); for (let i = L.length; i < n; i++) { const a = i / n * TAU + .5, e = TL.on ? TL.one('song', h.x + Math.cos(a) * 3.7, h.z + Math.sin(a) * 3) : GM.mob(GM.S.base, h.x + Math.cos(a) * 3.7, h.z + Math.sin(a) * 3); if (e) { e.born = 0; fx('ttkpop', e.x, .2, e.z); } } },
  arm(M) {
    const h = W.hero, id = M.id, S = SK.s[id]; if (M.again) return [[.8, () => { GM.tell('newit', { id, p: 'in', from: M.from }); sfx('chime'); }], [2, () => { GM.tell('newit', { id, p: 'pop' }); TL.voice('kid', M.up ? 'mt_more' : 'mt_again', 2, h); h.mood = 'j'; h.moodT = W.t + 1.6; M.fire = 1; if (S) S.cd = 0; }], [0, () => GM.tell('newit', { id, p: 'end' })]];
    return [[.8, () => { GM.tell('newit', { id, p: 'in', from: M.from }); sfx('chime'); }], [1.9, () => { GM.tell('newit', { id, p: 'pop' }); TL.voice('kid', 'mt_' + id + '1', 2, h); h.mood = 'o'; h.moodT = W.t + .8; }], [1.5, () => { MEET.dummy(h, 6); M.fire = 1; if (S) S.cd = 0; }], [2, () => { TL.voice('kid', 'mt_' + id + '2', 2.2, h); h.mood = 'j'; h.moodT = W.t + 1.6; }], [0, () => GM.tell('newit', { id, p: 'end' })]];
  },
  moonL(M) {
    const h = W.hero, first = !GM.o.knew.moon0, L = []; if (first) { GM.o.knew.moon0 = 1; GM.tell('knew', 'moon0'); L.push([1.9, () => { TL.voice('kid', 'mt_moon0', 1.9, h); play(h.an, 'cast', 1, .05, 1); }]); }
    L.push([.5, () => MEET.lend(M.id)], [2.2, () => { TL.voice('kid', 'mt_' + M.id, 2.3, h); h.mood = 'j'; h.moodT = W.t + 1.6; if (M.id === 'm_quilt') { const e = W.en.filter(e => !e.big && !e.dead).sort((a, b) => hyp(a.x - h.x, a.z - h.z) - hyp(b.x - h.x, b.z - h.z))[0]; if (e) M.bmp = { e, t: 0 }; } }], [0, () => GM.tell('newit', { id: M.id, p: 'end' })]); return L;
  },
  step(dt, h) {
    const M = MEET.on; W.freeze = .12; h.inv = Math.max(h.inv, .5); for (const e of W.en) if (!e.big) e.hold = Math.max(e.hold || 0, .12); SK.step(dt); GM.gem(dt, h); if (M.k === 'm') GM.buff(dt); if (M.id === 'm_wind' && M.i > 1 && Math.random() < .3) fx('ttkpop', h.x, 0, h.z, { s: .6 });
    if (M.bmp) MEET.bump(dt, h, M.bmp); if ((M.t -= dt) > 0) return; if (M.i >= M.L.length) { MEET.on = null; h.inv = Math.max(h.inv, 1); TL.chatT = Math.max(TL.chatT || 0, W.t + 3); return; } const b = M.L[M.i++]; M.t = b[0]; b[1]();
  },
  // 이불 달: 달려온 적이 이불에 부딪쳐 통 튕겨 나간다
  bump(dt, h, B) { const e = B.e, dx = h.x - e.x, dz = h.z - e.z, d = hyp(dx, dz) || 1; B.t += dt; if (d > 1.1 && B.t < 1) { e.x += dx / d * 9 * dt; e.z += dz / d * 9 * dt; return; } MEET.on.bmp = null; fx('counter', (e.x + h.x) / 2, 0, (e.z + h.z) / 2, { s: .8 }); sfx('plop'); sfx('tophit'); e.kx -= dx / d * 15; e.kz -= dz / d * 15; },
  // 달빛이 내린다: 둘레의 적을 밀치고 잠깐 안 맞는다
  lend(id) {
    const h = W.hero, m = DB.moons[id], c = hex(m.c); if (MEET.on) { MEET.on.lent = 1; MEET.dummy(h, 6); } if (id === 'm_word' && MEET.on) for (let i = 0; i < 14; i++) { const a = i / 14 * TAU, r = 3.4 + (i % 3) * 1.2; GM.drop(h.x + Math.cos(a) * r, h.z + Math.sin(a) * r * .8, 1); } GM.quilt = id === 'm_quilt' ? 1 : 0; if (id === 'm_quilt') { SK.buff.guard = m.dur; SK.gn = Math.max(SK.gn || 0, 2); } else SK.buff[id] = m.dur; SK.mods(); fx('buff_on', h.x, 0, h.z, { own: h, c, s: h.d.size / 1.5 }); fx('moonlit', h.x, 0, h.z, { own: h, c }); sfx('buff'); sfx('chime'); h.inv = Math.max(h.inv, 1); fxShake = Math.max(fxShake, .12);
    for (const e of W.en) if (!e.big && !e.dead) { const dx = e.x - h.x, dz = e.z - h.z, d = hyp(dx, dz) || 1; if (d < 6.5) { const k = (7.5 - d) * 3.6 / (e.d.wt || 1); e.kx += dx / d * k; e.kz += dz / d * k; e.hold = Math.max(e.hold || 0, .5); } }
    if (id === 'm_word') GM.pullAll(); if (id === 'm_coin') GM.spill(h.x, h.z - .4, 5); GM.did.moon = (GM.did.moon || 0) + 1; GM.tell('moon', id);
  },
});
// E: 동화책 안에서는 필살기 대신 달에게 빛을 빌린다. 걸음도 대쉬도 그대로 이어진다
GM.ult = h => {
  if (!GM.book) return 0; if (MEET.on || GM.st !== 'run' && GM.st !== 'boss' || TL.on && (TL.mv || TL.turn || TL.seal || TL.rest)) return 1; if (h.gauge < 1) { GM.tell('noult'); return 1; } h.gauge = 0; const K = GM.o.knew, id = GM.moon; if (K && !K[id] && !GM.night) { K[id] = 1; GM.tell('knew', id); GM.moon = MEET.pick(K); MEET.begin({ id, k: 'm' }); return 1; } GM.moon = MEET.pick(K); MEET.lend(id);
  if (GM.o.sibs && !MEET.sib) { MEET.sib = 1; TL.voice('sib', 'mt_moonS', 2.2, { x: h.x, z: h.z - 2.2, h: 4 }); } return 1;
};
{
  const take0 = GM.take, step0 = GM.step, use0 = SK.use, mods0 = SK.mods, rich0 = GM.rich, start0 = GM.start;
  GM.take = function (id, n) { take0.call(GM, id, n); MEET.saw(id); };
  GM.step = function (dt) { if (MEET.on) return MEET.step(dt, W.hero); step0.call(GM, dt); if (GM.o && GM.book && !GM.night && (GM.o.knew || GM.auto)) MEET.next(dt, W.hero); };
  SK.use = function (id, dt) { if (W.game === GM && MEET.lock(id)) return; return use0.call(SK, id, dt); };
  SK.mods = function () { mods0.call(SK); const B = SK.buff, m = W.mod; if (B.m_wind > 0) m.spd *= 1.35; if (B.m_busy > 0) m.cool *= .6; if (B.m_big > 0) m.area *= 1.45; if (GM.book) m.gauge *= DB.rule.moonG; };
  GM.rich = function () { return rich0.call(GM) * (SK.buff.m_coin > 0 ? 1.5 : 1); };
  GM.start = function (sid, form, o) { const r = start0.call(GM, sid, form, o); W.soft = 0; MEET.reset(); return r; };
}
// ── 첫 무기 줍기
SCN.arm = (M, h) => {
  const A = GM.o.arms && GM.o.arms.length ? GM.o.arms : [GM.o.pick || 'bell'], K = GM.o.knew, D = TL.dl, L = [], near = () => W.en.filter(e => !e.big && !e.dead).sort((a, b) => hyp(a.x - h.x, a.z - h.z) - hyp(b.x - h.x, b.z - h.z)); let got = 0, free = 0; W.nrT = 0; M.v = { x: h.x, z: h.z - .3, y: 1.6 };
  const give = id => { if (got) return; got = 1; GM.take(id); GM.tell('armtag', null); if (K && !K[id]) { K[id] = 1; GM.tell('knew', id); } MEET.q = MEET.q.filter(q => q.id !== id); }, up = k => { const d = D[k]; if (d) Object.assign(d, { x0: d.x, z0: d.z, y0: .4, y: .4, fly: { t: 0, T: .42, o: { get x() { return h.x; }, get z() { return h.z; }, up: 1.2 } } }); sfx('take'); }, tail = () => { M.after(.15, () => sfx('bell')); };
  M.fin = () => { if (!got) give(A[0]); for (const k in D) if (/^arm/.test(k)) delete D[k]; GM.tell('armtag', null); W.nrT = 0; TL.hush(0); if (K) K.arm = 1; };
  if (A.length > 1) {
    A.forEach((id, i) => { const x = h.x + (i - (A.length - 1) / 2) * 3.1, z = h.z + (Math.abs(i - (A.length - 1) / 2) < .6 ? 2.5 : 1.7); L.push({ id, x, z }); W.clr.push({ x, z: z + 1.8, r: 3 }); }); const T = { on: 0 };
    M.f = () => { TL.hush(1); if (got || !T.on) return; const c = GM.auto ? L[Math.floor(rr() * L.length)] : L.find(o => hyp(o.x - h.x, o.z - h.z) < 1.05); if (c) choose(c); }; const choose = c => { give(c.id); L.forEach((o, i) => { if (o === c) up('arm' + i); else { fx('ttkpop', o.x, .4, o.z); delete D['arm' + i]; } }); TL.sayT = 0; TL.voice('kid', 'arm8', 1.5, h); M.t = 1.1; };
    M.B = [[1.1, () => { L.forEach((o, i) => { M.after(i * .16, () => { D['arm' + i] = { art: 'i_' + o.id, x: o.x, z: o.z, s: 1.35, up: W.t, w: .5, hot: 1 }; fx('ttkpop', o.x, .3, o.z); sfx('popup'); }); }); TL.voice('kid', 'arm6', 1.8, h); }], [.9, () => { }], [60, () => { T.on = 1; TL.voice('kid', 'arm7', 2.4, h); GM.tell('armtag', L.map(o => ({ x: o.x, z: o.z, text: DB.skills[o.id].name }))); }], [.1, () => { if (!got) { const n = L.slice().sort((a, b) => hyp(a.x - h.x, a.z - h.z) - hyp(b.x - h.x, b.z - h.z))[0]; choose(n); M.t = 1; } }]]; return;
  }
  const put1 = () => { D.arm = { art: 'i_' + A[0], x: h.x - .75, z: h.z + .3, s: 1, up: W.t, w: .4 }; sfx('bell'); };
  if (!K || K.arm || K[A[0]]) { M.f = () => TL.hush(1); M.B = [[.7, put1], [.5, () => up('arm')], [1.3, () => { give(A[0]); tail(); TL.voice('kid', 'arm9', 1.8, h); }]]; return; }
  // 처음: 다가오는 떡 하나 → 발밑에서 딸랑 → 흔들어 보니 콩! → 셋을 더 → 진짜 싸움
  let one = null, three = 0; M.f = dt => { TL.hush(1); if (one && !one.dead && !one.gone) { const dx = h.x - one.x, dz = h.z - one.z, d = hyp(dx, dz) || 1; if (free) { one.off = one.wOff = 0; one.hold = .2; } if (d > 2.7) { one.x += dx / d * 2.6 * dt; one.z += dz / d * 2.6 * dt; one.an.ft = dx < 0 ? -1 : 1; play(one.an, 'walk', 1, .1); } } if (three) for (const e of near().slice(0, 3)) { e.off = e.wOff = 0; e.hold = .2; } };
  M.B = [[1.9, () => { one = near()[0] || null; if (one) one.hp = Math.min(one.hp, 6); TL.voice('kid', 'arm1', 1.8, h); h.mood = 'o'; h.moodT = W.t + 1.6; }], [2, () => { put1(); punch(h.an, 11, 0); TL.voice('kid', 'arm2', 1.9, h); }], [3.1, () => { up('arm'); TL.voice('kid', 'arm3', 3, h); }], [1.3, () => { give('bell'); free = 1; if (SK.s.bell) SK.s.bell.cd = .1; }], [2.6, () => { TL.voice('kid', 'arm4', 2.5, h); h.mood = 'j'; h.moodT = W.t + 2; }], [1.7, () => { three = 1; TL.voice('kid', 'arm5', 2, h); }]];
};
