// 대장과 보물, 새 공격 4종과 새 보조 7종, 금화로 쌓는 돌탑, 난이도, 환생의 처음 값. tale1.js 다음, lines.js 앞에 불러온다
// ── 새 공격
Object.assign(DEF.skills, {
  paeng: { name: '팽이', evo: '오색 팽이판', pair: 'simji', icon: 'paeng', al: 'l', far: 8, kb: 2.6, lv: [
    { dmg: 8, bm: .8, cool: 2.4, n: 1, life: 2.6, v: 7, r: .55, t: '팽이가 적 사이를 뚫고 돌아다닌다' },
    { dmg: 10, bm: .8, cool: 2.3, n: 1, life: 3.2, v: 7.4, r: .75, t: '팽이가 더 크고 오래 돈다' },
    { dmg: 8, bm: 0.97, cool: 2.6, n: 2, life: 3.2, v: 7.6, r: 0.7, t: '팽이를 두 개씩 돌린다' },
    { dmg: 6, bm: 1.14, cool: 2.4, n: 2, life: 3.5, v: 8, r: .95, zap: 3, t: '부딪힐 때마다 둘레에 불꽃이 튄다' },
    { dmg: 6.2, bm: 0.76, cool: 2.35, n: 3, life: 3.7, v: 8.4, r: 1, zap: 4, t: '팽이가 세 개로 늘어난다' },
    { dmg: 8, bm: 0.97, cool: 2.6, n: 3, life: 5, v: 7.4, r: 1.45, zap: 7, pull: 2.6, t: '커다란 오색 팽이 세 개가 적을 끌어들이며 판을 휩쓴다' }] },
  yeop: { name: '엽전', evo: '천 냥 꾸러미', pair: 'piggy', icon: 'yeop', al: 'd', far: 7.5, kb: 2.4, lv: [
    { dmg: 15, bm: 1.13, cool: 2, n: 1, out: 6, r: 0.6, t: '엽전이 적을 뚫고 날아갔다가 되돌아온다' },
    { dmg: 12, bm: 1.05, cool: 2.1, n: 2, out: 6.4, r: 0.62, t: '엽전을 두 닢씩 던진다' },
    { dmg: 25, bm: 0.69, cool: 2, n: 2, out: 7, r: 0.8, t: '엽전이 더 크고 멀리 난다' },
    { dmg: 23, bm: 0.71, cool: 2.1, n: 3, out: 7.2, r: 0.85, t: '엽전을 세 닢씩 던진다' },
    { dmg: 21.5, bm: 0.8, cool: 2.1, n: 4, out: 7.5, r: 0.9, t: '엽전을 네 닢씩 던진다' },
    { dmg: 18, bm: 0.9, cool: 2.3, n: 10, out: 8, r: 1.15, spin: 1, t: '꿰미가 풀리며 엽전 열 닢이 소용돌이로 퍼졌다가 모두 돌아온다' }] },
  club: { name: '도깨비방망이', evo: '금 나와라 뚝딱', pair: 'clover', icon: 'club', al: 'd', far: 7, kb: 8, lv: [
    { dmg: 32, bm: 1.08, cool: 3, n: 1, r: 1.5, wave: 12, t: '방망이를 번쩍 들어 적이 몰린 곳을 쿵 내리친다' },
    { dmg: 42, bm: 1.1, cool: 3, n: 1, r: 1.6, wave: 14, t: '방망이가 한 뼘 자란다' },
    { dmg: 47, bm: 1.48, cool: 3, n: 1, r: 1.8, wave: 16, t: '내리칠 때 퍼지는 울림이 더 크고 세진다' },
    { dmg: 30, bm: 2.02, cool: 3.3, n: 2, r: 1.8, wave: 10, t: '두 번 이어서 내리친다' },
    { dmg: 33, bm: 2.1, cool: 3, n: 2, r: 2.15, wave: 16, t: '방망이가 아주 커진다' },
    { dmg: 52, bm: 1.6, cool: 3.1, n: 3, r: 3, wave: 27, coin: .05, t: '커다란 방망이가 세 번 내리치고, 맞은 적에게서 금화가 튀어나온다' }] },
  mogi: { name: '모깃불', evo: '달집태우기', pair: 'coat', icon: 'mogi', al: 'l', far: 3, kb: .5, lv: [
    { dmg: 5.8, bm: 1.34, cool: .5, r: 2.15, slow: .12, t: '둘레에 불을 피워 다가오는 적을 태운다' },
    { dmg: 7.8, bm: 1.36, cool: .48, r: 2.4, slow: .16, t: '불이 더 넓어지고 적이 더 느려진다' },
    { dmg: 15, bm: 1.04, cool: .46, r: 2.8, slow: .2, wave: 7, gap: 3.6, t: '불이 더 넓고 뜨거워진다' },
    { dmg: 11.5, bm: 1.5, cool: .44, r: 2.95, slow: .22, wave: 11, gap: 3.2, t: '3초마다 불길이 바깥으로 번진다' },
    { dmg: 14.5, bm: 1.6, cool: .42, r: 3.1, slow: .25, wave: 15, gap: 2.8, t: '불길이 더 자주, 더 세게 번진다' },
    { dmg: 25, bm: 1.7, cool: .4, r: 3.7, slow: .34, wave: 32, gap: 2.3, t: '집채만 한 달집이 타오르고, 불기둥이 온 땅으로 번진다' }] },
  // 둘째 편 3장을 끝내면 열린다. hold 멈칫, fear 그 뒤로 달아남, br·bd 완성형의 큰 개암
  gaeam: { name: '개암', evo: '지붕 무너지는 소리', pair: 'gamtu', icon: 'gaeam', al: 'b', need: ['t2', 3], far: 6, kb: 6, lv: [
    { dmg: 26, bm: 1.65, cool: 2.5, n: 1, r: 1.7, hold: .5, fear: 0, t: '개암을 굴린다. 딱! 소리에 둘레의 적이 펄쩍 뛰며 놀라 멈춘다' },
    { dmg: 34, bm: 1.85, cool: 2.5, n: 1, r: 2, hold: .6, fear: 0, t: '딱! 소리가 더 크고 멀리 퍼진다' },
    { dmg: 30, bm: 1.58, cool: 2.5, n: 2, r: 2.05, hold: .6, fear: 0, t: '개암을 두 알씩 굴린다' },
    { dmg: 33, bm: 1.9, cool: 2.4, n: 2, r: 2.2, hold: .6, fear: 1.2, t: '놀란 적이 뒤돌아 달아나다 서로 부딪혀 넘어진다' },
    { dmg: 34, bm: 1.7, cool: 2.4, n: 3, r: 2.25, hold: .7, fear: 1.4, t: '개암을 세 알씩 굴린다' },
    { dmg: 50, bm: 1.3, cool: 2.6, n: 5, r: 2.4, br: 5, bd: 1.7, hold: 1, fear: 1.8, t: '주먹보다 큰 개암이 딱! 지붕 무너지는 소리에 적이 모두 기겁한다' }] },
});

// ── 무기의 네 종류. ty: thr 던지기, swi 휘두르기, put 놓기, aro 둘레. 보조에 ty 가 있으면 그 종류의 공격에만 걸린다
const KINDS = { thr: { name: '던지기', c: '#5b8fd0', two: '던지는 힘이 15% 세진다', three: '하나씩 더 던진다' }, swi: { name: '휘두르기', c: '#c0663e', two: '휘두르는 힘이 15% 세진다', three: '네 번째마다 아주 크게 휘두른다' }, put: { name: '놓기', c: '#7a6ab8', two: '놓은 것이 15% 세진다', three: '놓은 것이 사라질 때 터진다' }, aro: { name: '둘레', c: '#3f9a7c', two: '둘레의 힘이 15% 세진다', three: '맞은 적이 느려진다' } };
for (const [t, L] of Object.entries({ thr: ['bell', 'yeop', 'meteor'], swi: ['fan', 'beads', 'club'], put: ['brush', 'lantern', 'paeng', 'gaeam'], aro: ['crane', 'drum', 'mogi'] })) for (const k of L) DEF.skills[k].ty = t;
const kindSet = (t, o) => Object.keys(o || SK.have).filter(k => DB.skills[k] && DB.skills[k].ty === t);

// ── 새 보조. rings 던지기, tosi 휘두르기, simji 놓기, dalmuri 둘레 전용
Object.assign(DEF.passives, {
  tosi: { name: '토시', icon: 'tosi', k: 'swi', ty: 'swi', v: .14, al: 'd', t: '휘두르는 공격이 14% 세지고, 가끔 한 번 더 휘두른다' },
  simji: { name: '굵은 심지', icon: 'simji', k: 'put', ty: 'put', v: .2, al: 'l', t: '바닥에 놓은 것이 20% 오래 남고 조금 세진다' },
  dalmuri: { name: '달무리', icon: 'dalmuri', k: 'aro', ty: 'aro', v: .1, al: 'b', t: '둘레를 도는 공격이 10% 넓고 세지고, 적을 더 멀리 민다' },
  rings: { name: '쌍가락지', icon: 'rings', k: 'n', ty: 'thr', v: 1, al: 'l', t: '던지는 공격이 하나씩 늘어난다' },
  piggy: { name: '돼지 저금통', icon: 'piggy', k: 'coin', v: .3, al: 'd', t: '금화를 30% 더 줍고, 모은 금화만큼 조금씩 세진다' },
  clover: { name: '네잎클로버', icon: 'clover', k: 'luck', v: .16, al: 'b', t: '보물이 더 푸짐해지고 항아리에서 좋은 것이 자주 나온다' },
  coat: { name: '누비저고리', icon: 'coat', k: 'coat', v: 26, al: 'l', t: '26초마다 한 번 맞는 것을 막아 준다. 단계마다 6초씩 빨라진다' },
  doll: { name: '종이 인형', icon: 'doll', k: 'doll', v: 1, al: 'l', t: '쓰러질 때 인형이 대신 쓰러진다. 단계마다 한 번씩 더' },
  honey: { name: '꿀단지', icon: 'honey', k: 'honey', v: 30, al: 'b', t: '30초마다 하트가 반 칸 찬다. 단계마다 7초씩 빨라진다' },
  flute: { name: '풀피리', icon: 'flute', k: 'flute', v: .16, al: 'd', t: '적이 더 몰려오고 주울 것도 그만큼 더 떨어진다' },
  gamtu: { name: '도깨비감투', icon: 'gamtu', k: 'hat', v: .4, al: 'b', need: ['t2', 2], t: '대쉬하고 나면 잠깐 안 보인다. 적은 내가 사라진 자리로 몰려간다' },
});

// ── 대장: 잡몹을 크게 키운 모습에 금관을 썼다. 쓰러뜨리면 금화가 쏟아지고, 무리의 마지막 대장이 보물 궤를 떨군다
for (const [r, par, x, y, s] of globalThis.CAPCR) RIGS[r].parts.push(['capcr', 'capcr', par, x, y, { skin: 'cap', box: [x - 120 * s, y - 158 * s, 240 * s, 190 * s], sp: [150, 9, .45, .1], pin: 'bot' }]);
Object.assign(DEF.patterns, {
  c_stomp: PT('mid', '쿵 뛰어내리기', 3.4, { far: 12, cool: 1.2 }, { k: 'mo', t: 0, m: 'ready' }, { k: 'jump', t: .5, air: 1.05, high: 6, r: 2.5, fx: 'slam', fs: .95 }, { k: 'mo', t: 1.56, m: 'atk' }, { k: 'open', t: 1.8, len: 1.4, mul: 1.4 }),
  c_sweep: PT('mid', '크게 쓸기', 3, { far: 4.4, cool: 1 }, { k: 'mo', t: 0, m: 'ready' }, { k: 'zone', t: 0, sh: 'cone', at: 'self', r: 4.2, arc: 190, warn: .9, act: .14, fx: 'swipe', fs: 1.05 }, { k: 'mo', t: .86, m: 'atk' }, { k: 'mo', t: 1.3, m: 'ready' }, { k: 'zone', t: 1.3, sh: 'cone', at: 'self', r: 4.2, arc: 190, warn: .75, act: .14, fx: 'swipe', fs: 1.05 }, { k: 'mo', t: 2, m: 'atk' }, { k: 'open', t: 2.2, len: .8, mul: 1.3 }),
  c_dash: PT('mid', '세 번 내리꽂기', 4, { far: 12, cool: 1.2 }, { k: 'mo', t: 0, m: 'ready' }, { k: 'dash', t: 0, warn: .85, dist: 8, time: .42, hw: .95, fx: 'dash' }, { k: 'mo', t: .84, m: 'atk' }, { k: 'mo', t: 1.28, m: 'ready' }, { k: 'dash', t: 1.3, warn: .7, dist: 8, time: .42, hw: .95, fx: 'dash' }, { k: 'mo', t: 2, m: 'atk' }, { k: 'mo', t: 2.42, m: 'ready' }, { k: 'dash', t: 2.45, warn: .7, dist: 8, time: .42, hw: .95, fx: 'dash' }, { k: 'mo', t: 3.14, m: 'atk' }, { k: 'open', t: 3.5, len: 1.2, mul: 1.4 }),
  c_fan: PT('mid', '누더기 부챗살', 3.4, { far: 12, cool: 1.2 }, { k: 'mo', t: 0, m: 'ready' }, { k: 'fx', t: 0, fx: 'charge', s: 1 }, { k: 'mo', t: .85, m: 'atk' }, { k: 'shot', t: .05, art: 'rag', n: 5, arc: 70, waves: 3, gap: .5, sp: 5, size: .7, spin: 240, warn: .85, line: 1 }, { k: 'open', t: 2.3, len: 1, mul: 1.3 }),
  c_ring: PT('mid', '빙글 뿌리기', 4, { far: 12, cool: 1.2 }, { k: 'mo', t: 0, m: 'ready' }, { k: 'fx', t: 0, fx: 'charge', s: 1.1 }, { k: 'mo', t: 1, m: 'atk' }, { k: 'shot', t: 1, art: 'orb', n: 12, arc: 360, waves: 3, gap: .7, turn: 15, sp: 3.6, size: .6, aim: 0, warn: 0 }, { k: 'open', t: 2.8, len: 1.1, mul: 1.3 }),
  c_lob: PT('mid', '와르르 던지기', 3.2, { far: 12, cool: 1.1 }, { k: 'mo', t: 0, m: 'ready' }, { k: 'mo', t: .5, m: 'atk' }, { k: 'lob', t: .5, art: 'cake', n: 4, r: 1.4, spread: 3.2, air: 1.05, size: .8, fx: 'slam', fs: .45 }, { k: 'mo', t: 1.4, m: 'atk' }, { k: 'lob', t: 1.4, art: 'cake', n: 4, r: 1.4, spread: 3.6, air: 1.05, size: .8, fx: 'slam', fs: .45 }),
  c_line: PT('mid', '세 갈래 후려치기', 3.6, { far: 9, cool: 1.1 }, { k: 'mo', t: 0, m: 'ready' }, { k: 'zone', t: 0, sh: 'line', at: 'self', len: 9, hw: .75, n: 3, turn: 34, warn: 1, act: .14, fx: 'slam', fs: .7 }, { k: 'mo', t: .94, m: 'atk' }, { k: 'mo', t: 1.5, m: 'ready' }, { k: 'zone', t: 1.5, sh: 'line', at: 'self', len: 9, hw: .75, n: 2, turn: 34, warn: .85, act: .14, fx: 'slam', fs: .7 }, { k: 'mo', t: 2.3, m: 'atk' }, { k: 'open', t: 2.5, len: 1, mul: 1.3 }),
  c_splash: PT('mid', '물웅덩이 던지기', 3.4, { far: 12, cool: 1.1 }, { k: 'mo', t: 0, m: 'ready' }, { k: 'mo', t: .5, m: 'atk' }, { k: 'lob', t: .5, art: 'drop', n: 5, r: 1.4, spread: 3.6, air: 1.1, size: .9, fx: 'splash', fs: .7 }, { k: 'zone', t: 1.7, sh: 'circle', at: 'self', r: 2.8, warn: .85, act: .14, fx: 'splash', fs: 1.1 }, { k: 'mo', t: 2.5, m: 'atk' }, { k: 'open', t: 2.6, len: .8, mul: 1.3 }),
});
{
  const add = (id, name, rig, size, hue, speed, ai, pats, dieFx, more) => DEF.enemies[id] = Object.assign({ name, grade: 'mid', rig, skin: 'cap', size, hue, hp: 1000, dmg: 1, speed, r: size * .27, wt: 7, ai, touch: 1, cap: 1, phases: [{ hp: 1, mode: 'order', pats }], die: 'fly', dieFx }, more);
  add('cstraw', '짚단 대장', 'straw', 3.3, 0, 1.75, 'chase', ['c_stomp', 'c_ring'], 'pop'); add('cbroom', '싸리비 대장', 'broom', 3.6, -28, 1.95, 'chase', ['c_sweep', 'c_dash'], 'pop', { r: .85 });
  add('ckite', '방패연 대장', 'kite', 3.4, 150, 1.9, 'keep', ['c_fan', 'c_dash'], 'ash', { keep: 5.5, r: .95 }); add('cgourd', '함지박 대장', 'gourd', 3.4, 40, 1.5, 'chase', ['c_lob', 'c_stomp'], 'pop');
  add('csong', '송편 대장', 'song', 3.2, 200, 1.8, 'chase', ['c_stomp', 'c_lob'], 'crumbs'); add('ckkachi', '까치 대장', 'kkachi', 3.5, -40, 2.2, 'keep', ['c_dash', 'c_ring'], 'paperrip', { keep: 5, r: .9 });
  add('csusu', '수숫대 대장', 'susu', 4.2, 24, 1.6, 'chase', ['c_line', 'c_sweep'], 'grains', { r: .9 }); add('ctad', '올챙이 대장', 'tad', 3.2, 90, 1.9, 'chase', ['c_splash', 'c_stomp'], 'bluedrip'); add('cfinch', '물총새 대장', 'finch', 3.5, -60, 2.1, 'keep', ['c_dash', 'c_fan'], 'porcelain', { keep: 5.5, r: .95 });
}
// 사냥 규칙: hp 대장 체력(그 밤 중간 보스의 몇 배, 시간이 갈수록 는다), small 잔챙이가 얼마나 더 섞이는지, 금화가 나오는 정도
DEF.rule = { kind: { name: '무기 종류', two: .15, more: 1, every: 4, big: 1.6, bigD: 1.5, bang: 1.5, chill: .4, chillT: 1.2, guard: 30, again: .1 }, hunt: { name: '대장과 보물', hp: .4, pow: 1.45, spd: 1.2, small: .5, from: 30, shp: .35, sxp: .3, esc: .06, coin: .02, cap: 9, mid: 22, vault: 26, luck: 16, chain: 6, jack: .16, need: 6, first: [60, 150, 400], again: [15, 35, 80], end: 200 }, tower: { name: '소원 돌탑', floors: 5, step: 9, up: 20, fee: .3 }, star: { name: '환생의 별', pow: .1, gold: .2, pts: 2, max: 5 },
  tale: { name: '이야기와 호랑이', res: .25, res2: .6, resB: .7, long: 108, mul: 3, open: 4, need: 2, pant: 3, first: 6, gap: 11, wait: 40, rest: 15, talk: 16, len: 2.6, view: 17, viewOn: 1, toss: 14 } };
// 밤마다 대장이 나오는 때 [초, 몇 마리], 봉인된 보물 궤가 나오는 때
for (const [id, caps, ids, vault, rich, drop] of [['t1', [[50, 1], [104, 1], [137, 1]], ['csong', 'ckkachi', 'csusu'], 62, 1], ['s1', [[34, 1], [56, 1], [96, 1], [128, 2]], ["cstraw", "cbroom"], 102, 1], ['s2', [[30, 1], [54, 1], [94, 1], [128, 2]], ["cbroom", 'ckite', 'cgourd'], 100, 1.2], ['s3', [[24, 1], [56, 1], [98, 2], [130, 2]], ['cstraw', 'cbroom', 'ckite', 'cgourd'], 104, 1.35], ['s4', [[26, 1], [56, 1], [104, 1], [142, 2]], ['ctad', 'cfinch', 'cgourd'], 110, 1.4, .3], ['s5', [[24, 1], [56, 2], [104, 1], [142, 2]], ['ctad', 'cfinch', 'ckite', 'cbroom'], 108, 1.6, .3]]) Object.assign(DEF.stages[id], { caps, capIds: ids, vault, rich, drop: drop || 1 });

// ── 난이도: 앞 단계를 넘겨야 다음이 열린다. cap 대장이 더 붙는 정도, coin 금화 배율
DEF.diff = {
  d1: { name: '보통', t: '이야기를 즐기기 좋은 세기', hp: 1, boss: 1, n: 1, mn: 1, spd: 1, xp: 1, tempo: 1, cap: 0, coin: 1, td: .5, stN: 4, stV: 1, c: '#4f9f93' },
  d2: { name: '어려움', t: '적이 단단해지고 대장이 더 나온다. 금화도 조금 더 나온다', hp: 2.7, boss: 2.3, n: 1.3, mn: 1.25, spd: 1.14, xp: 1.1, tempo: 1.22, cap: 1, coin: 1.3, td: .5, stN: 6, stV: 1.12, pg: { hp: [1, 1.8, 2.8, 3.6, 4.2, 4.8], n: [1, 1.3, 1.4, 1.5, 1.5, 1.5], mn: [1, 1.25, 1.3, 1.3, 1.3, 1.3], push: [1, .65, .55, .5, .5, .5] }, /* 이야기 모드만: 2장부터 졸개를 조인다(장마다 체력·나오는 빠르기·수·밀려남). 1장과 보스는 그대로 */ c: '#c98a1c' },
  d3: { name: '지옥', t: '대장이 떼로 나오고 한 번에 하트 한 칸이 깎인다. 금화도 두 배쯤 나온다', hp: 6, boss: 4.4, n: 1.5, mn: 1.5, spd: 1.26, xp: 1.2, tempo: 1.4, cap: 2, coin: 1.45, td: 1, stN: 8, stV: 1.25, c: '#a8323c' },
};
// ── 소원 돌탑: 금화로 찍는 영구 강화. c0 값의 바탕, fl 하나뿐인 돌이 놓이는 층. 층과 오르는 값은 DEF.rule.tower
DEF.perm = {
  atk: { name: '매운 손', icon: 'p_atk', max: 10, v: .05, c0: 60, t: '모든 공격이 5% 세진다' },
  hp: { name: '든든한 밥', icon: 'p_hp', max: 3, v: 1, c0: 150, t: '하트가 한 칸 는다' },
  cool: { name: '부지런한 손', icon: 'glass', max: 5, v: .03, c0: 80, t: '모든 공격이 3% 자주 나간다' },
  area: { name: '넉넉한 소매', icon: 'p_area', max: 5, v: .04, c0: 80, t: '모든 공격이 4% 커진다' },
  crit: { name: '밝은 눈', icon: 'p_crit', max: 5, v: .02, c0: 70, t: '치명타가 2% 더 터진다' },
  ult: { name: '큰 북소리', icon: 'drum', max: 5, v: .08, c0: 70, t: '달빛이 8% 빨리 찬다' },
  spd: { name: '잰걸음', icon: 'shoe', max: 5, v: .02, c0: 60, t: '발이 2% 빨라진다' },
  dash: { name: '날랜 발끝', icon: 'c5', max: 5, v: .04, c0: 60, t: '회피가 4% 빨리 다시 찬다' },
  mag: { name: '넓은 주머니', icon: 'pouch', max: 5, v: .12, c0: 50, t: '글자와 금화를 12% 멀리서 줍는다' },
  xp: { name: '글공부', icon: 'p_xp', max: 5, v: .05, c0: 70, t: '글자를 5% 더 얻는다' },
  coin: { name: '돼지꿈', icon: 'piggy', max: 5, v: .1, c0: 80, t: '금화를 10% 더 얻는다' },
  luck: { name: '까치의 귀띔', icon: 'p_luck', max: 3, v: 1, c0: 100, t: '다시 뽑기가 한 번 늘고 보물이 조금 푸짐해진다' },
  more: { name: '덤 하나', icon: 'p_more', max: 1, v: 1, fl: 2, c0: 1200, t: '던지고 놓는 공격이 하나 는다' },
  heal: { name: '엄마 손은 약손', icon: 'p_heal', max: 3, v: 1, c0: 220, t: '하트가 저절로 반 칸씩 찬다' },
  ink: { name: '오래가는 먹', icon: 'p_ink', max: 5, v: .06, c0: 70, t: '바닥에 놓은 것이 6% 오래 남는다' },
  rub: { name: '지우개', icon: 'p_rub', max: 3, v: 1, c0: 120, t: '싫은 카드를 지워 그 판에는 안 나오게 한다' },
  keep: { name: '책갈피', icon: 'p_keep', max: 3, v: 1, c0: 120, t: '마음에 든 카드를 다음 번까지 맡아 둔다' },
  light: { name: '가벼운 봇짐', icon: 'p_light', max: 5, v: 1, c0: 120, t: '밤새 읽기에서 안 나왔으면 하는 것을 두고 간다' },
  scare: { name: '으스스한 이야기', icon: 'p_scare', max: 5, v: .08, c0: 60, t: '적과 금화와 글자가 8% 많아진다. 켜고 끌 수 있다' },
  rev: { name: '오뚝이', icon: 'p_rev', max: 1, v: 1.5, fl: 4, c0: 900, t: '한 판에 한 번, 쓰러져도 다시 일어난다' },
};

// ── 효과
const GCOL = ['#fff6cf', '#ffb93a']; Object.assign(DEF.vfx, {
  tophit: X('기본 공격', '팽이에 부딪힘', .3, { name: '번쩍', art: 'star', life: .13, s0: .5, s1: 1.5, rotR: 60, c0: '#fff8e0', c1: '#6fe0cc', a: .85, add: 1 }, { name: '튀는 선', art: 'spark', cnt: 3, life: .22, sp: 6, vy: 2, drag: 4, s0: .5, s1: .14, asp: 1.6, align: 1, c0: '#ffffff', c1: '#ffcf6a', add: 1 }),
  topzap: X('기본 공격', '팽이 불꽃', .4, { name: '오색 고리', art: 'wave', pos: 'ground', y: .1, life: .24, s0: .4, s1: 2.9, c0: '#eafff8', c1: '#4fc8b0', add: 1, fo: .8 }, { name: '불꽃', art: 'spark', cnt: 6, ring: 1, life: .3, y: .3, sp: 7, vy: 2.4, drag: 3, s0: .6, s1: .16, asp: 1.6, align: 1, c0: '#fff6d0', c1: '#ff9a5a', add: 1 }),
  topend: X('기본 공격', '팽이가 멈춤', .4, { name: '먼지', art: 'puff', cnt: 5, ring: 1, life: .35, y: .1, sp: 2, drag: 3, s0: .3, s1: .7, c0: '#f0dcc0', c1: '#a89080', a: .6 }),
  coinhit: X('기본 공격', '엽전에 맞음', .3, { name: '번쩍', art: 'star', life: .14, s0: .5, s1: 1.6, rotR: 60, c0: GCOL[0], c1: GCOL[1], add: 1 }, { name: '금가루', art: 'spark', cnt: 2, life: .24, sp: 5, vy: 2, drag: 4, s0: .5, s1: .14, asp: 1.5, align: 1, c0: GCOL[0], c1: GCOL[1], add: 1 }),
  coinspin: X('기본 공격', '천 냥 꾸러미 (완성형)', .8, { name: '금빛 소용돌이', art: 'swirl', pos: 'ground', y: .05, life: .7, s0: 2, s1: 12, spin: 400, c0: GCOL[0], c1: '#ff9a3a', a: .45, add: 1, fi: .1, fo: .6, follow: 1 }, { name: '비춤', kind: 'light', life: .6, s0: 4, s1: 7, c0: GCOL[1], p: 1 }),
  ttuk: X('기본 공격', '방망이로 내리침', .6, { name: '번쩍', art: 'star', life: .18, y: .4, s0: 1.1, s1: 3.2, rotR: 45, c0: '#fff0c0', c1: '#ffb84a', a: .8, add: 1 }, { name: '울림', art: 'wave', pos: 'ground', y: .1, life: .3, s0: .6, s1: 4.6, c0: '#fff2c8', c1: '#e8823a', a: .85, add: 1, fo: .8 }, { name: '흙먼지', art: 'puff', cnt: 9, ring: 1, life: .45, y: .15, sp: 6, drag: 4, vy: .8, s0: .5, s1: 1.2, c0: '#f0dcc0', c1: '#a08070', a: .7, z: 'stand' }, { name: '금', art: 'crack', pos: 'ground', y: .035, life: .5, s0: 3, s1: 3.4, rotR: 180, c0: '#3a2540', c1: '#3a2540', a: .55, fo: .7 }, { name: '돌 조각', art: 'shard2', cnt: 6, life: .5, y: .2, sp: 4.5, vy: 6, g: 17, s0: .34, s1: .16, rotR: 180, spin: 460, c0: '#e0c49a', c1: '#8a6a50' }, { name: '흔들림', kind: 'shake', p: .12 }),
  ttuk_e: X('기본 공격', '금 나와라 뚝딱 (완성형)', .8, { name: '번쩍', art: 'star', life: .22, y: .5, s0: 1.6, s1: 4.4, rotR: 45, c0: '#fff3c0', c1: '#ffcf4a', a: .75, add: 1 }, { name: '금빛 기둥', art: 'beam', pos: 'stand', life: .3, s0: 5, s1: 6.4, asp: .22, c0: GCOL[0], c1: GCOL[1], a: .45, add: 1, fo: .8 }, { name: '울림', art: 'wave', pos: 'ground', y: .1, cnt: 2, every: .07, life: .36, s0: .8, s1: 7, c0: GCOL[0], c1: '#ff9a3a', add: 1, fo: .8 }, { name: '금 조각', art: 'coin', cnt: 8, ring: 1, life: .7, y: .5, sp: 5, spR: .5, vy: 7, vyR: .4, g: 18, s0: .5, s1: .34, rotR: 180, spin: 500 }, { name: '금', art: 'crack', pos: 'ground', y: .035, life: .5, s0: 4.6, s1: 5, rotR: 180, c0: '#3a2540', c1: '#3a2540', a: .55, fo: .7 }, { name: '비춤', kind: 'light', life: .4, s0: 5, s1: 7, c0: GCOL[1], p: 1.2 }, { name: '흔들림', kind: 'shake', p: .2 }),
  burnt: X('기본 공격', '모깃불에 그을림', .3, { name: '불티', art: 'spark', cnt: 2, life: .3, y: .3, sp: 1.6, vy: 3, s0: .5, s1: .1, asp: 1.3, align: 1, c0: '#fff0b8', c1: '#ff7a3a', add: 1 }, { name: '연기', art: 'smoke', life: .3, y: .5, vy: 1.2, s0: .4, s1: .9, c0: '#efe0d0', c1: '#8a7a90', a: .4 }),
  mogiwave: X('기본 공격', '모깃불이 번짐', .6, { name: '불길 고리', art: 'wave', pos: 'ground', y: .12, life: .42, s0: 1, s1: 6, c0: '#ffd27a', c1: '#ff7a2a', a: .6, add: 1, fo: .6 }, { name: '불꽃', art: 'fire', cnt: 18, ring: 1, life: .46, lifeR: .2, y: .5, r: .8, sp: 7, spR: .1, drag: 1.4, vy: .6, s0: 1.3, s1: .6, c0: '#ffffff', c1: '#ffb060', a: 1, add: .12, z: 'stand' }, { name: '비춤', kind: 'light', life: .4, s0: 3, s1: 7, c0: '#ff9a4a', p: 1 }),
  moonfire: X('기본 공격', '달집태우기 (완성형)', .9, { name: '불기둥', art: 'beam', pos: 'stand', life: .5, s0: 9, s1: 12, asp: .34, c0: '#fff6c8', c1: '#ff7a2a', a: .36, add: 1, fo: .7, follow: 1 }, { name: '불길 고리', art: 'wave', pos: 'ground', y: .12, cnt: 2, every: .1, life: .5, s0: 1.4, s1: 10, c0: '#ffd27a', c1: '#ff7a2a', a: .55, add: 1, fo: .6 }, { name: '불꽃', art: 'fire', cnt: 30, ring: 1, life: .55, lifeR: .2, y: .6, r: 1.2, sp: 11, spR: .1, drag: 1.4, vy: .8, s0: 2.2, s1: 1, c0: '#ffffff', c1: '#ffb060', a: 1, add: .12, z: 'stand' }, { name: '불티', art: 'spark', cnt: 22, life: .9, lifeR: .4, y: 1, r: 2, sp: 2, vy: 7, s0: .8, s1: .1, asp: 1.3, align: 1, c0: '#fff6d0', c1: '#ff8a3a', add: 1 }, { name: '비춤', kind: 'light', life: .6, s0: 5, s1: 9, c0: '#ff9a4a', p: 1.4 }, { name: '흔들림', kind: 'shake', p: .12 }),
  cap_in: X('사건', '대장이 나타남', 1.2, { name: '금빛 기둥', art: 'beam', pos: 'stand', life: .7, s0: 9, s1: 11, asp: .24, c0: '#fff8dc', c1: '#ffc24a', a: .6, add: 1, fo: .7 }, { name: '문양', art: 'rune', pos: 'ground', y: .06, life: 1, s0: 1.5, s1: 6, spin: 140, c0: '#fff0b8', c1: '#ffae3a', add: 1 }, { name: '먼지', art: 'puff', cnt: 12, ring: 1, life: .5, y: .15, sp: 5, drag: 3, s0: .6, s1: 1.4, c0: '#f0dcc8', c1: '#a08a9a', a: .7, z: 'stand' }, { name: '흔들림', kind: 'shake', p: .2 }),
  cap_die: X('사건', '대장이 터짐', 1.2, { name: '번쩍', art: 'star', life: .26, y: 1.4, s0: 2.2, s1: 6, rotR: 30, c0: '#ffe9b0', c1: '#ffb93a', a: .8, add: 1 }, { name: '금빛 고리', art: 'wave', pos: 'ground', y: .1, cnt: 3, every: .07, life: .5, s0: 1, s1: 11, c0: GCOL[0], c1: GCOL[1], add: 1, fo: .8 }, { name: '금화', art: 'coin', cnt: 14, ring: 1, life: .9, lifeR: .2, y: 1.2, sp: 6, spR: .5, vy: 8, vyR: .4, g: 18, s0: .55, s1: .4, rotR: 180, spin: 520 }, { name: '금가루', art: 'spark', cnt: 26, ring: 1, life: .7, lifeR: .4, y: 1.2, sp: 11, spR: .5, vy: 3, drag: 2.4, s0: 1, s1: .2, asp: 1.6, align: 1, c0: GCOL[0], c1: GCOL[1], add: 1 }, { name: '일그러짐', kind: 'warp', life: .45, s0: .5, s1: 7, p: 1 }, { name: '비춤', kind: 'light', life: .5, s0: 6, s1: 8, c0: GCOL[1], p: 1.4 }, { name: '흔들림', kind: 'shake', p: .34 }),
  coin_get: X('사건', '금화를 주움', .3, { name: '반짝', art: 'star', life: .2, y: .8, s0: .3, s1: 1, rotR: 45, c0: '#ffffff', c1: GCOL[1], add: 1, follow: 1 }),
  chest_open: X('사건', '보물 궤가 열림', 1.4, { name: '금빛 기둥', art: 'beam', pos: 'stand', life: .8, s0: 9, s1: 12, asp: .26, c0: '#fffbe0', c1: '#ffc54a', a: .75, add: 1, fo: .7 }, { name: '빛무늬', art: 'rune', pos: 'ground', y: .06, life: 1, s0: 1.5, s1: 7, spin: 140, c0: GCOL[0], c1: GCOL[1], add: 1 }, { name: '금화', art: 'coin', cnt: 18, ring: 1, every: .02, life: 1, y: .8, sp: 3.6, spR: .6, vy: 9, vyR: .3, g: 17, s0: .5, s1: .4, rotR: 180, spin: 500 }, { name: '비춤', kind: 'light', life: .8, s0: 5, s1: 7, c0: GCOL[1], p: 1.2 }),
  doll_save: X('사건', '인형이 대신 쓰러짐', 1.2, { name: '빛 고리', art: 'wave', pos: 'ground', y: .1, cnt: 3, every: .09, life: .6, s0: .8, s1: 10, c0: '#ffffff', c1: '#6fe0cc', add: 1, fo: .8 }, { name: '종이 조각', art: 'bujeok', cnt: 12, ring: 1, life: 1, lifeR: .2, y: 1.2, sp: 5, vy: 6, g: 9, drag: 1, s0: .5, s1: .3, rotR: 180, spin: 300 }, { name: '번쩍', art: 'star', life: .3, y: 1, s0: 2, s1: 7, c0: '#ffffff', c1: '#8ff0dc', add: 1 }, { name: '비춤', kind: 'light', life: .7, s0: 6, s1: 8, c0: '#8ff0dc', p: 1.3 }),
});
DB = clone(DEF);
