// 넷째 편 「선녀와 나무꾼」의 책 화면: 결말 이름, 귀띔, 읽어 보기, 결말 그림과 몸짓, 설명서. book3.js 다음에 불러온다
// ── 싸우는 중에 처음 만난 것은 그림과 한 줄로 알려 준다. 한 바퀴 돌기만 처음 한 번 멈추고 보여 준다
// 그림 칸은 248개뿐이라, 이 편은 장마다 그 장의 그림만 조금씩 올린다(한 번에 다 올리면 주인공이 밀려난다)
const ART4 = (re, L) => Object.keys(ARTF).filter(n => re.test(n)).concat(L.split(' ')).filter(n => ARTF[n]), WARM4 = {
  f1: ART4(/^((f_)?(gr|ik|md)_|(nmu|eom|dee)[A-Z]?$)/, 'hnt hntB njm njmB bgj arrw none4 danp tree pine eomP'), f2: ART4(/^((f_)?(ml|yb|ig)_|(dw[012]|sn|sg|un1|un2)[A-Z]?$)/, 'mspot otg otn ypad bagaj lotus reeds w_첨벙 w_파닥 nmuR nmuS nmuJ nmuT bpg0 bpg1 bpg2 bpnote wade4 wring4 sutk'),
  f3: ART4(/^((f_)?(gl|sl|sj)_|(nmb|sg|sy)[A-Z]?$)/, 'gwej gwejO gwejE ibulP think4 mph0 mph1 mph2 mph3 dure dureW bagaj ihul thr sutk stit hoop4 icic4 frog4 yarn4 snK sn snS hut jang5'), f4r: ART4(/^((f_)?(mk|sm)_|(nmb|eom)[A-Z]?$)/, 'dure dureW wade4 wring4 reeds bagaj clp clst smf smfJ drop4 thr w_쿨쿨 w_첨벙 w_촤악 w_에취 wcrn4 pud4 wstr4'), f4m: ART4(/^((f_)?(dg|sm)_|(nmb|eom)[A-Z]?$)/, 'ikite hosu clp clst w_휘잉 w_영차 smf'),
  f5: ART4(/^((f_)?(hh|cd|in)_|(nmb|sn|sy|un1|un2)[A-Z]?$)/, 'fence5 jang5 mujig5 byeol5 clp clst hug4 w_딩동 w_땡 w_딸꾹 w_에헴'), f6: ART4(/^((f_)?ym_|(nmb|eom|sy|sn)[A-Z]?$)/, 'agung danp jukH jukC jukd4 gate6 gated sutk thr clp clst smf smfJ dure ikite ropeS w_톡 w_툭 w_덥석 w_쑥 w_앗뜨 w_호 w_냠 w_히힝 hut'),
}, TALEART4 = WARM4.f1;
{
  const t0 = TALEX.t4.tick, NX = { f1: 'f2', f2: 'f3', f3: '', f4r: 'f5', f4m: 'f5', f5: 'f6' }; TALEX.t4.wq4 = null; TALEX.t4.wd4 = null;
  TALEX.t4.tick = function (dt, h) {
    const P = TL.P && TL.P.id, D = TL.wd4 = TL.wd4 || { f1: 1 }, Q = TL.wq4 = TL.wq4 || []; for (const k of [P, TL.k > .82 ? NX[P] || (P === 'f3' && TL.path && TL.path.a ? 'f4' + (TL.path.a === 'mine' ? 'm' : 'r') : '') : '']) if (k && WARM4[k] && !D[k]) { D[k] = 1; Q.push(...WARM4[k]); }
    for (let n = 0; Q.length && n < 2;) { const a = Q.shift(); if (LAYER[a] === undefined) { fetchArt(a); n++; } } return t0.call(TL, dt, h);
  };
}
TALEX.t4.TEACH = k => {
  const T = { njm: ['njm', '나뭇짐 앞에 서 있다가, 멧돼지가 달려오면 옆으로 비키자. 쿡 박힌다'], moon: ['mspot', '물속 그림자를 달빛 비친 자리로 꾀자. 눈이 부셔 튀어 오른다'], rain: ['dure', '두레박을 비 쏟아지는 자리로 끌고 가 물을 받자. 가득 차면 먹구름 얼굴에 끼얹는다'], wind: ['hosu', '화살표가 바람 부는 쪽이다. 반대쪽 빛나는 구름을 밟고 버티자'], quiz: ['clp', '답이 적힌 구름에 올라서서 잠깐 기다리자. 적은 모두 멈춰 있다'] }[k];
  if (T) return hint([ico2(T[0], 34), ' ' + T[1]], 6.5); if (k !== 'thr') return; if (APP.s.seen.thr4) return TL.duel || TL.bs ? hint([ico2('sutk', 34), ' 은실 끝을 밟고 한 바퀴 빙!'], 4.5) : null;
  if (GM.ask || APP.pause || $('.cards')) return setTimeout(() => APP.scr === 'play' && GM.book && TL.tid === 't4' && teach(k), 300);
  APP.s.seen.thr4 = 1; store(); APP.pause = 1; SND.duck(1); const pic = document.createElement('canvas'), g = pic.getContext('2d'); pic.width = 900; pic.height = 380; g.lineCap = g.lineJoin = 'round'; g.drawImage(thumbOf('hoop4'), 372, 96, 170, 170); g.drawImage(thumbOf('sutk'), 92, 214, 130, 130);
  for (const [w, c, d] of [[17, '#2a1b35', []], [9, '#e6eeff', []], [3, '#8ea4d8', [3, 15]]]) { g.setLineDash(d); g.lineWidth = w; g.strokeStyle = c; g.beginPath(); g.moveTo(190, 280); g.bezierCurveTo(330, 372, 640, 372, 672, 190); g.bezierCurveTo(690, 20, 250, -20, 262, 176); g.stroke(); } g.setLineDash([]); g.fillStyle = '#ffd35c'; g.strokeStyle = '#2a1b35'; g.lineWidth = 8; g.beginPath(); g.moveTo(262, 226); g.lineTo(232, 166); g.lineTo(292, 170); g.closePath(); g.stroke(); g.fill(); g.drawImage(paper(WEARS[wearOf(APP.s)][1]), 628, 110, 210, 210);
  const s = sheet(h('h2', { text: '은실을 밟고 한 바퀴 빙!' }), h('div', { cls: 'teach' }, pic), h('p', { text: '반짝이는 실 끝을 밟으면 은실이 내 뒤를 따라온다. 그대로 한 바퀴 빙 돌면 꽁꽁 묶인다. 너무 멀리 가면 실이 끊기지만, 새 실 끝이 금방 또 나온다. 먼저 굴렁쇠로 해 보자.' }), h('div', { cls: 'row' }, btn('해 보자', () => { pause(0); W.hero.inv = Math.max(W.hero.inv, 1); }, 'go'))); s.classList.add('pz'); s.querySelector('.go').focus();
};

// ── 날개옷 덧옷: 입던 옷 위에 걸치는 얇은 종이 덧옷. 그래서 밑에 입은 옷(s.under)이 비쳐 보인다
const UNDER = () => { const s = APP.s, u = s && s.under; return u && !DRESSO[u] && WEARS[u] && wearsOf(s).includes(u) ? u : 'paper'; };
let NALART = null;
// 큰 소녀(두 갈래 옷)에게 걸친 덧옷. 어깨에서 허리까지만 온다
const nalWear = (g, big) => { g.save(); g.beginPath(); if (big) { g.translate(255, 138); g.scale(.62, .62); g.translate(-257, -318); g.rect(120, 290, 280, 200); g.clip(); } else { g.rect(120, 300, 280, 190); g.clip(); } nalShawl(g, .88); g.restore(); };
const nalShawl = (g, a) => { g.save(); g.globalAlpha = a; for (const s of [-1, 1]) { g.save(); g.translate(257, 0); g.scale(s, 1); P(g, 'M10 318 C40 316 62 330 74 356 C104 372 118 412 104 456 C94 442 86 436 78 438 C76 452 70 460 60 464 C54 430 34 372 6 350Z', '#eaf6ff', 6, '#7fa6d6'); P(g, 'M34 340 C58 366 74 396 80 430 M20 344 C40 372 54 404 60 446', null, 4, '#a9c8ec'); g.restore(); } g.restore(); P(g, 'M232 330 Q257 352 282 330 L272 348 Q257 362 242 348Z', '#f7c0d4', 5); E(g, 257, 348, 8, 8, '#ffe08a', 4); };
{
  const ca0 = clothArt, nal = k => { const u = UNDER(), C = u === 'paper' ? null : ca0(u); return Object.fromEntries(CHC.map(n => [n, C ? C[n] : ARTF[n][1]])); };
  NALART = () => { const T = nal(), d = T.ch_dress; T.ch_dress = g => { d(g); nalWear(g); }; return T; };
  const pic = face => g => { pile(g, kidParts(NALART(), face)); if (UNDER() === 'pung') pungHat(g, 262, 112, 104, 96); if (UNDER() === 'mul') lotusHat(g, 262, 112, 104); }; LAZYP.kidn = pic(); LAZYP.kidnj = pic('ch_fj');
}

// ── 책 속에 서는 종이 그림
{
  const R = (n, rig, o) => LAZYP[n] = g => g.drawImage(rigPic(rig, o), 0, 0), small = (g, n, x, y, s, r, f) => { g.save(); g.translate(x, y); g.rotate(r || 0); g.scale(s * (f || 1), s); g.translate(-256, -256); PAPER[n] ? g.drawImage(PAPER[n], 0, 0) : ARTF[n] ? ARTF[n][1](g) : LAZYP[n](g); g.restore(); };
  for (const n of ['danp', 'njm', 'njmB', 'bgj', 'mspot', 'bagaj', 'otg', 'otn', 'gwej', 'gwejO', 'ihul', 'sutk', 'dure', 'dureW', 'ikite', 'clp', 'clst', 'hosu', 'fence5', 'jang5', 'mujig5', 'byeol5', 'gate6', 'jukH', 'jukC', 'jukd4', 'agung', 'featw', 'jukz', 'flyh', 'roofh', 'drop4', 'frog4', 'hoop4', 'qz_꿈', 'w_첨벙', 'w_파닥', 'w_휘잉', 'w_앗뜨', 'w_호', 'w_쿡', 'w_딩동', 'w_톡', 'w_영차', 'w_냠', 'w_히힝', 'w_꼬끼오']) if (ARTF[n]) LAZYP['k_' + n] = g => pile(g, [n]);
  R('mdp', 'metdoe'); R('mdL', 'metdoe', { face: 'l' }); R('igp', 'inga'); R('igO', 'inga', { face: 'o' }); R('sjp', 'saja'); R('sjL', 'saja', { face: 'l', skin: 's2' }); R('mkp', 'meokg', { face: 'z' }); R('dgp', 'dolgae'); R('dgL', 'dolgae', { face: 'l' }); R('hkp4', 'hakhun'); R('hkL4', 'hakhun', { face: 'l' }); R('ymp', 'yongma'); R('ymL', 'yongma', { face: 'l' }); R('ymO', 'yongma', { face: 'o' }); R('ymW', 'yongma', { face: 'w', skin: 'r1' }); R('ymS', 'yongma', { face: 's', skin: 'r3' }); R('glmp', 'golmu');
  // 지붕 위의 수탉: 쪽빛 머리띠에 들꽃을 꽂았다. 누구인지는 책이 말해 주지 않는다
  const rooster = (g, open, pl) => {
    P(g, 'M330 282 C360 200 420 170 446 210 C470 176 498 214 476 262 C496 270 486 330 430 346 C400 356 356 350 330 330Z', '#3f7a6a', 12); P(g, 'M352 290 C380 236 420 214 440 226', null, 9, '#7ac0a0'); for (const x of [226, 292]) { L(g, [[x, 430], [x, 484]], INK, 20); L(g, [[x, 430], [x, 484]], '#f2a83a', 10); P(g, `M${x - 28} 492 L${x} 478 L${x + 28} 492`, null, 17); P(g, `M${x - 28} 492 L${x} 478 L${x + 28} 492`, null, 8, '#f2a83a'); }
    P(g, 'M150 262 C126 356 176 436 262 438 C352 440 398 364 372 294 C330 316 286 300 262 254Z', '#fff3e0', 12); P(g, 'M118 196 C104 110 160 66 212 72 C268 78 296 136 284 220 C278 284 236 322 190 318 C150 314 126 268 118 196Z', '#fff3e0', 12); P(g, 'M144 84 C128 30 172 14 186 52 C196 2 246 8 242 56 C268 24 304 58 270 104 C232 74 184 70 144 84Z', '#e0483a', 11);
    if (!pl) P(g, 'M124 130 Q200 82 286 138 L284 164 Q200 110 121 158Z', '#4a6fb0', 8); if (!pl) { const x = 262, y = 122; for (let i = 0; i < 6; i++) E(g, x + Math.cos(i * 1.047) * 20, y + Math.sin(i * 1.047) * 20, 15, 15, '#8f9cf0', 6); E(g, x, y, 12, 12, '#ffe08a', 5); }
    if (open) P(g, 'M124 178 L56 158 L112 200 L64 236 L128 224Z', '#f4b23a', 9); else P(g, 'M122 182 L62 202 L124 220Z', '#f4b23a', 9); P(g, 'M130 226 Q112 280 150 278 Q168 256 156 232Z', '#e0483a', 8); if (open) P(g, 'M160 178 Q178 162 196 178', null, 9); else { E(g, 178, 180, 13, 16, INK); E(g, 174, 174, 5, 5, '#fff'); } E(g, 214, 210, 16, 10, 'rgba(240,120,120,.5)'); P(g, 'M226 312 Q300 286 336 346 Q292 402 224 366Z', '#f3cf9a', 9);
  };
  LAZYP.rst4 = g => rooster(g, 0); LAZYP.rst4O = g => rooster(g, 1); const hue = (g, o) => { g.save(); g.filter = 'sepia(.55) saturate(1.5) brightness(.86)'; rooster(g, o, 1); g.restore(); }; LAZYP.rstN = g => hue(g, 0); LAZYP.rstNO = g => hue(g, 1);
  LAZYP.tearP = g => { P(g, 'M256 70 C330 200 380 270 374 346 C366 460 146 460 138 346 C132 270 182 200 256 70Z', '#7cc0ea', 13); P(g, 'M190 336 Q190 286 214 246', null, 16, '#fff'); };
  // 두레박과 이불 연에 탄 식구들
  LAZYP.durF = g => { P(g, 'M256 0 L256 170', null, 15); P(g, 'M256 0 L256 170', null, 7, '#e8d2a0'); small(g, 'eom', 186, 262, .52); small(g, 'nmbJ', 318, 250, .58); small(g, 'dure', 256, 356, .74); };
  LAZYP.kitF = g => { small(g, 'ikite', 256, 214, .98); small(g, 'syJ', 180, 322, .4); small(g, 'nmbJ', 320, 306, .46); };
  // 고르기 카드 넷
  LAZYP.c4_ar = g => { P(g, 'M250 0 L250 140', null, 15); P(g, 'M250 0 L250 140', null, 7, '#e8d2a0'); small(g, 'nmb', 256, 214, .7); small(g, 'dure', 256, 344, .82); }; LAZYP.c4_am = g => { small(g, 'ikite', 262, 206, 1); small(g, 'kidp', 156, 392, .48); small(g, 'nmbO', 372, 388, .5); };
  LAZYP.c4_br = g => { small(g, 'ymp', 296, 296, .84); small(g, 'eom', 96, 384, .5); }; LAZYP.c4_bm = g => { small(g, 'clst', 256, 408, .98); small(g, 'eomJ', 196, 262, .68); small(g, 'syJ', 356, 296, .52); };
}

// ── 넷째 편의 책장
const SKY4 = [['k_clst', 12, 34, 20], ['k_clst', 88, 32, 22, { f: 1 }]];
{
  const H2 = [['hills', 20, 6, 32], ['hills', 82, 4, 36, { f: 1 }]], H3 = [['hills', 24, 4, 36], ['hills', 80, 6, 34, { f: 1 }]];
  Object.assign(SPREAD, {
    // 여는 책 네 장. 앞 이야기는 짧게. 사슴부터는 모두 직접 겪는다
    t4_book: [
      [...H2, ['k_danp', 11, 34, 20], ['hut', 82, 38, 25], ['nmu', -8, 57, 17, { id: 'nm', m: 'hop' }], ['eom', 72, 57, 15, { id: 'em', f: 1, m: 'sw' }]],
      [['hills', 50, 4, 42], ['hut', 24, 38, 27], ['pmoon', 80, 20, 9, { up: 11, m: 'fl' }], ['nmu', 53, 57, 17, { id: 'nm', m: 'sw' }], ['k_agung', 80, 58, 12]],
      [['k_clst', 14, 40, 26], ['k_clst', 86, 38, 24, { f: 1 }], ['pmoon', 50, 18, 12, { up: 10, m: 'fl' }], ['un1', 26, 52, 15, { id: 'u1', m: 'fl' }], ['un2', 74, 52, 15, { id: 'u2', f: 1, m: 'fl' }], ['snJ', 50, 56, 16, { id: 'sn', m: 'fl' }]],
      [...H3, ['k_danp', 13, 32, 18], ['k_danp', 91, 34, 19, { f: 1 }]]],
    t4_end_right: [
      [...H2, ['k_clst', 72, 33, 27, { id: 'c1', up: 3, m: 'fl' }], ['k_gate6', 72, 37, 23, { id: 'gt', up: 9 }], ['ymS', 46, 56, 21, { id: 'ym', m: 'sw' }], ['nmbS', 16, 58, 17, { id: 'nm', m: 'sw' }], ['eomS', 29, 58, 14, { m: 'sw' }]],
      [['hills', 84, 4, 38, { f: 1 }], ['k_clst', 80, 30, 18, { up: 9, m: 'fl' }], ['k_danp', 90, 50, 19, { id: 'tr' }], ['k_roofh', 38, 56, 23, { id: 'rf' }], ['nmb', 38, 57, 13, { id: 'nm', up: 14.6, m: 'sw' }]],
      [['hills', 16, 6, 34], ['pmoon', 82, 18, 9, { up: 12, m: 'fl' }], ['k_roofh', 34, 56, 23], ['nmbW', 34, 57, 13, { id: 'nm', up: 14.6, m: 'sw' }], ['k_danp', 91, 46, 17], ['rstN', 68, 59, 13, { id: 'rs', m: 'sw' }]],
      [['hills', 50, 4, 42], ['k_clst', 76, 34, 20, { up: 9, m: 'fl' }], ['k_roofh', 48, 56, 24], ['nmbW', 48, 57, 14, { id: 'nm', up: 15.4 }]],
      [['hills', 82, 4, 38, { f: 1 }], ['k_roofh', 40, 56, 24], ['nmbZ', 40, 57, 14, { id: 'nm', up: 15.4 }], ['kidp', 74, 59, 14, { id: 'kd', m: 'sw' }]],
      [['hills', 16, 6, 34], ['k_clst', 74, 38, 28, { id: 'cl', up: 3, m: 'fl' }], ['snJ', 69, 40, 11, { id: 'sn', up: 13, m: 'fl' }], ['syJ', 80, 40.5, 11, { id: 'sy', up: 13, m: 'fl' }], ['k_roofh', 29, 56, 23], ['rst4', 29, 57, 13, { id: 'ck', up: 14.6, m: 'sw', f: 1 }], ['kidp', 49, 60, 12, { id: 'kd', m: 'sw' }]]],
    t4_end_face: [
      [...H2, ['hut', 13, 36, 22], ['ymp', 62, 56, 22, { id: 'ym', f: 1, m: 'sw' }], ['nmb', 28, 57, 15, { m: 'sw' }], ['kidp', 42, 59, 12, { id: 'kd', m: 'sw' }], ['k_jukC', 49, 60, 6, { id: 'jk' }]],
      [...SKY4, ['un1J', 20, 55, 14, { id: 'u1', m: 'hop' }], ['un2J', 82, 55, 14, { f: 1, m: 'hop' }], ['durF', 52, 58, 25, { id: 'dr', up: -70 }]],
      [['k_clst', 10, 34, 18], ['pmoon', 86, 18, 11, { up: 11, m: 'fl' }], ['k_jukz', 32, 44, 30], ['eomJ', 33, 57, 14, { id: 'em', m: 'sw' }], ['ymL', 72, 57, 21, { id: 'ym', f: 1, m: 'hop' }], ['syJ', 52, 60, 12, { m: 'hop' }]]],
    t4_end_wash: [
      [...H2, ['k_danp', 14, 48, 22], ['kitF', 60, 56, 25, { id: 'kt', m: 'sw' }], ['dgp', 90, 57, 14, { id: 'dg', f: 1, m: 'sw' }]],
      [['hills', 50, 4, 42], ['k_clst', 24, 40, 23, { up: 3, m: 'fl' }], ['snJ', 24, 40.5, 12, { id: 'sn', up: 11, m: 'fl' }], ['k_ihul', 76, 46, 25], ['nmbJ', 58, 57, 15, { id: 'nm', m: 'sw' }], ['vil', 90, 58, 15, { id: 'vl', f: 1, m: 'hop' }]],
      [...SKY4, ['k_ihul', 24, 44, 21], ['kitF', 73, 46, 21, { id: 'kt', up: 4, m: 'fl' }], ['syJ', 46, 59, 13, { id: 'sy', m: 'hop' }], ['nmbJ', 20, 58, 14, { m: 'sw' }]]],
    t4_end_mine: [
      [...H2, ['hut', 46, 46, 32, { id: 'ht' }], ['k_ikite', 84, 40, 20, { id: 'kt', m: 'sw' }], ['eomJ', 22, 58, 15, { id: 'em', m: 'sw' }], ['nmbJ', 73, 58, 15, { m: 'hop' }]],
      [['hills', 50, 4, 42], ['k_flyh', 52, 50, 28, { id: 'fh' }], ['dgL', 15, 57, 17, { id: 'dg', m: 'sw' }], ['psunN', 84, 58, 9, { id: 'cx' }]],
      [['k_clst', 16, 40, 28], ['k_clst', 84, 38, 28, { f: 1 }], ['k_mujig5', 86, 48, 16], ['hut', 38, 48, 28], ['eomJ', 57, 58, 13, { id: 'em', m: 'sw' }], ['snJ', 71, 58, 14, { m: 'sw' }], ['nmbJ', 17, 58, 14, { m: 'sw' }], ['syJ', 30, 60, 11, { m: 'hop' }]]],
  });
  for (const L of SPREAD.t4_end_mine) for (const q of L) if (q[0] === 'psunN') q[0] = 'hen4';
  LAZYP.hen4 = g => { P(g, 'M330 250 C392 180 402 270 366 306Z', '#a8683a', 10); E(g, 262, 316, 118, 92, '#e8a868', 12); E(g, 180, 214, 62, 64, '#e8a868', 12); P(g, 'M142 160 Q144 122 172 140 Q184 112 202 138 Q226 126 218 164Z', '#e0483a', 9); P(g, 'M122 214 L70 232 L124 248Z', '#f4b23a', 8); E(g, 164, 206, 10, 12, INK); P(g, 'M240 300 Q306 270 344 316 Q296 366 240 334Z', '#c98448', 9); for (const x of [232, 290]) L(g, [[x, 402], [x, 470]], INK, 17), L(g, [[x, 402], [x, 470]], '#f2a83a', 8); };
}
// 종이에 스민 물 자국과, 번져서 못 읽는 글씨
const wetAt = (x, y, w) => { const e = h('i', { cls: 'wets', css: `left:${x}%;top:${y}%;width:${w}%` }); BK.body.insertBefore(e, BK.tx[0]); return e; }, smudge = () => { for (const [t, x, y] of [['나무꾼이 산에서 나무를', 6, 80], ['하는데 어디선가 훌쩍', 5, 90], ['하늘나라로 돌아간 뒤에', 53, 80], ['다시는 만나지 못하고', 52, 90]]) BK.body.insertBefore(h('b', { cls: 'smd', text: t, css: `left:${x}%;top:${y}%` }), BK.tx[0]); };
const tearAt = (x, y, w, i) => { addPop('tearP', x, y, 4, { id: 'td' + i }).style.animation = 'none'; cue(() => { const e = DOLL('td' + i); if (e) e.remove(); snd('plop'); wetAt(x, y, w); }, 470); };
// ── 여는 책의 몸짓: 넷째 줄에서 글씨가 눈물에 번진다
const OPEN4 = [
  [dayOn, [.7, () => dollGo('nm', { x: 46, s: 2.4, m: 'sw' })], [3.2, () => { snd('popup'); dollSay('nm', 'v_in1'); }], [5.2, () => { snd('popup'); sayOff('nm'); dollSay('em', 'v_in2'); }]],
  [dayOn, [2, nightOn[1]], [3.2, () => { dollSwap('nm', 'nmuS'); snd('popup'); dollSay('nm', 'v_in3'); }]],
  [nightOn, [1.6, () => { snd('wish'); dollSay('u1', 'v_in4'); }], [3.8, () => { sayOff('u1'); snd('jar'); dollSay('sn', 'v_in5'); }]],
  [nightOn, [.2, smudge], [1.1, () => tearAt(70, 78, 24, 8)], [1.9, () => tearAt(24, 84, 20, 9)], [2.8, () => audSay('k', LN('t4_v_in6')[0])], [5, () => { audSay('k', ''); audSay('g', LN('t4_v_in7')[0]); }]],
];
// ── 넷째 책을 처음 펼칠 때: 글씨가 눈물에 번져 지워진다. 물방울이 톡, 책 속에서 훌쩍이는 소리
function glitch4(t, K, next) {
  SND.music('none'); pageOff(); audSay('k', ''); audSay('g', ''); BK.el.classList.remove('ok', 'fast'); const A = BK.tx.flatMap(p => [...p.children]);
  [[18, 72, 22], [62, 70, 26], [38, 86, 22], [84, 88, 20], [48, 62, 16]].forEach(([x, y, w], i) => cue(() => tearAt(x, y, w, i), 500 + i * 620));
  A.forEach((e, i) => cue(() => { e.style.transition = 'opacity .9s,filter .9s'; e.style.filter = 'blur(5px)'; e.style.opacity = 0; }, 1300 + (i * 37 % A.length) * 58)); cue(() => { BK.el.classList.add('dark'); BK.tx.forEach(p => p.classList.add('gone')); }, 4900); cue(() => { snd('sob'); }, 5300);
  helpOn(K, next, 5900, 7900); cue(() => { snd('sob'); const b = BK.el.querySelector('.nx b'); if (b) b.textContent = '우는 소리에 손을 대 보자'; }, 7920);
}
// 마지막 도장: 하늘에서 하얀 깃털이 내려와 여섯째 장에 콕 찍는다
function endSeal4(f) {
  sayOff(); const e = h('div', { cls: 'fin two four ' + f }, h('small', { text: DB.stages.t4.name }), sixRow({ 1: 1, 2: 1, 3: 1, 4: 1, 5: 1 }, 6), h('b', { text: '이야기 완성!' }), h('span', { text: ENDN[f][0] }), h('small', { cls: 'fl2', text: ENDN[f][2] }), h('div', { cls: 'mm' }, paper('k_featw'))); BK.el.append(e);
  pageOff(); cue(() => snd('wish'), 250); cue(() => snd('drum'), 1250); cue(() => { snd('stamp'); BK.el.classList.add('shake1'); }, 1640); cue(() => snd('chime'), 2300); pageBusy(2.9); BK.el.classList.remove('fast'); pageWait(); BK.el.querySelector('.nx b').textContent = '책 덮기'; snd('inkfix');
}

// ── 이야기 한 벌
BOOKS.t4 = {
  short: '선녀', BIGSAY: /^(md|ig|sj|mk|dg|hkp4|hkL4|ym|fh|dr$|kt$)/, CHP: { 1: 'f1', 2: 'f2', 3: 'f3', 4: 'f4r f4m', 5: 'f5', 6: 'f6' }, TALEQ: { a: '하늘까지 어떻게 갈까', b: '어머니를 뵈러 어떻게 갈까' },
  ENDN: { right: ['지붕 위의 수탉', 'rst4', '슬프지만 따뜻한 이야기'], mine: ['이사 가는 초가집', 'k_flyh', '엉뚱한 이야기'], wash: ['구름 세탁소', 'kitF', '신나는 이야기'], face: ['하늘 죽집', 'k_jukz', '포근한 이야기'] },
  PATHS: { 'right/right': '지붕 위의 수탉', 'right/mine': '하늘 죽집', 'mine/right': '구름 세탁소', 'mine/mine': '이사 가는 초가집' },
  CLUE: {
    right: ['닭은 왜 아침마다 하늘을 보고 울까?', '3장과 5장에서 무엇을 고르느냐에 따라 갈라진다.', '3장에서도 5장에서도 ‘제대로’를 고른다.'],
    mine: ['연이 아주 크고, 데려갈 식구도 많다면, 아예 통째로 가면 어떨까?', '3장과 5장에서 무엇을 고르느냐에 따라 갈라진다.', '3장에서도 5장에서도 ‘맘대로’를 고른다.'],
    wash: ['하늘에 다녀온 이불은 얼마나 하얘질까?', '3장과 5장에서 서로 다르게 골라야 나온다.', '3장에서는 ‘맘대로’, 5장에서는 ‘제대로’를 고른다.'],
    face: ['보름달은 왜 호박죽처럼 노랄까?', '3장과 5장에서 서로 다르게 골라야 나온다.', '3장에서는 ‘제대로’, 5장에서는 ‘맘대로’를 고른다.'], bam: CLUE.bam,
  },
  READK: (a, b, M) => ['f1', 'f1n', 'f2', 'f2n', 'f3', 'f3n', 'f3x', ...(M ? ['a_mine', 'f4m', 'g1'] : ['a_right', 'f4r', 'g2']), 'f5', 'f5n', 'f5p', 'b_' + b, 'f6', 'p6b', 'juk'],
  READP: {
    f1: { L: [['hills', 20, 6, 32], ['hills', 82, 4, 36, { f: 1 }], ['k_danp', 10, 32, 19], ['k_danp', 90, 34, 20, { f: 1 }], ['dee', 104, 57, 14, { id: 'de', f: 1, m: 'hop' }], ['nmu', 38, 57, 17, { id: 'nm', m: 'sw' }], ['kidp', 20, 59, 12, { m: 'sw' }], ['k_njm', 66, 60, 17]], say: ['', '', 0] },
    f1n: { t: 'v_r_f1n', L: [['hills', 50, 4, 42], ['k_danp', 9, 32, 18], ['mdL', 86, 56, 21, { id: 'md', f: 1, m: 'sw' }], ['deeJ', 24, 57, 14, { m: 'sw' }], ['nmu', 42, 57, 16, { m: 'sw' }], ['kidp', 55, 60, 11, { m: 'sw' }]], say: ['', '', 0] },
    f2: { L: [['hills', 50, 4, 42], ['pmoon', 86, 18, 10, { up: 12, m: 'fl' }], ['k_otn', 24, 48, 28], ['dw1', 60, 56, 13, { id: 'u1', m: 'hop' }], ['dw2', 73, 58, 13, { f: 1, m: 'hop' }], ['dw0', 87, 57, 13, { f: 1, m: 'sw' }], ['nmu', 8, 58, 15, { id: 'nm', m: 'sw' }]], say: ['', '', 0] },
    f2n: { t: 'v_r_f2n', L: [['hills', 50, 4, 42], ['pmoon', 86, 18, 10, { up: 12, m: 'fl' }], ['k_otn', 82, 46, 24], ['dw0S', 56, 57, 15, { m: 'sw' }], ['nmuR', 32, 57, 17, { m: 'shiver' }], ['kidp', 12, 59, 12, { m: 'sw' }]], say: ['', '', 0] },
    f3: { L: [['hills', 82, 4, 36, { f: 1 }], ['hut', 24, 38, 27], ['k_gwej', 66, 58, 15, { id: 'gj' }], ['nmb', 44, 57, 17, { m: 'sw' }], ['sy', 86, 59, 12, { f: 1, m: 'hop' }]], say: ['', '', 0] },
    f3n: { t: 'v_r_f3n', L: [['hills', 50, 4, 42], ['pmoon', 14, 18, 10, { up: 12, m: 'fl' }], ['snK', 60, 50, 20, { id: 'sn', m: 'fl' }], ['nmbS', 26, 57, 17, { m: 'sw' }], ['kidp', 11, 59, 12, { m: 'sw' }]], say: ['', '', 0] },
    f3x: { t: 'p3x', L: [['hills', 50, 4, 42], ['hut', 74, 40, 25], ['nmbS', 40, 57, 16, { m: 'sw' }], ['kidp', 20, 59, 13, { m: 'sw' }]], say: ['kidp', 'v_wait', 0] },
    a_right: { L: [['hills', 50, 4, 42], ['pmoon', 82, 18, 11, { up: 12, m: 'fl' }], ['k_dure', 64, 57, 15], ['nmb', 40, 57, 16, { m: 'sw' }], ['deeJ', 18, 58, 13, { m: 'hop' }]], say: ['', '', 0] },
    a_mine: { L: [['hills', 50, 4, 42], ['k_ihul', 24, 44, 25], ['k_ikite', 72, 44, 26, { id: 'kt', m: 'sw' }], ['kidp', 42, 59, 13, { m: 'hop' }], ['nmbO', 58, 58, 14, { m: 'sw' }]], say: ['', '', 0] },
    f4r: { L: [['hills', 20, 6, 32], ['pmoon', 82, 18, 10, { up: 12, m: 'fl' }], ['c4_ar', 50, 57, 26, { id: 'dr', m: 'sw' }], ['eom', 17, 58, 14, { m: 'sw' }]], say: ['eom', 'v_in2', 0] },
    g2: { t: 'v_r_f4r', L: [...SKY4, ['mkp', 62, 48, 23, { id: 'mk', m: 'sw' }], ['nmb', 30, 57, 15, { m: 'sw' }], ['k_dureW', 47, 60, 12], ['kidp', 14, 59, 12, { m: 'hop' }]], say: ['', '', 0] },
    f4m: { L: [['hills', 20, 6, 32], ['hills', 82, 4, 36, { f: 1 }], ['kitF', 58, 50, 28, { id: 'kt', m: 'sw' }], ['eomJ', 18, 58, 14, { m: 'sw' }], ['kidp', 34, 59, 12, { m: 'hop' }]], say: ['', '', 0] },
    g1: { t: 'v_r_f4m', L: [...SKY4, ['k_ikite', 34, 42, 23, { id: 'kt', m: 'fl' }], ['dgp', 74, 57, 20, { id: 'dg', f: 1, m: 'hop' }], ['kidp', 20, 59, 12, { m: 'hop' }], ['nmbO', 46, 58, 14, { m: 'sw' }]], say: ['', '', 0] },
    f5: { L: [...SKY4, ['k_fence5', 76, 44, 25], ['hkp4', 62, 57, 19, { id: 'hh', f: 1, m: 'sw' }], ['nmb', 32, 57, 15, { m: 'sw' }], ['kidp', 17, 59, 12, { m: 'hop' }]], say: ['', '', 0] },
    f5n: { t: 'v_r_f5n', L: [...SKY4, ['k_jang5', 14, 44, 17], ['nmbJ', 42, 57, 16, { id: 'nm', m: 'sw' }], ['snJ', 60, 57, 15, { id: 'sn', f: 1, m: 'sw' }], ['syJ', 79, 59, 13, { f: 1, m: 'hop' }]], say: ['', '', 0] },
    f5p: { t: 'v_r_f5p', L: [...SKY4, ['ymp', 70, 56, 22, { f: 1, m: 'sw' }], ['sn', 26, 57, 15, { m: 'sw' }], ['nmb', 43, 57, 15, { m: 'sw' }]], say: ['', '', 0] },
    b_right: { L: [...SKY4, ['c4_br', 62, 57, 28, { id: 'ym', f: 1, m: 'sw' }], ['snJ', 24, 57, 15, { m: 'sw' }]], say: ['', '', 0] },
    b_mine: { L: [...SKY4, ['ymL', 66, 56, 22, { id: 'ym', f: 1, m: 'hop' }], ['nmbJ', 40, 57, 15, { m: 'hop' }], ['kidp', 22, 59, 12, { m: 'hop' }]], say: ['', '', 0] },
    f6: { L: [['hills', 82, 4, 36, { f: 1 }], ['hut', 14, 38, 24], ['ymO', 64, 56, 25, { id: 'ym', f: 1, m: 'shiver' }], ['eomO', 32, 58, 14, { m: 'sw' }], ['nmbO', 88, 59, 13, { id: 'nm', f: 1, m: 'sw' }]], say: ['', '', 0] },
    p6b: { L: [['hills', 50, 4, 42], ['k_gate6', 84, 30, 16, { up: 8, m: 'fl' }], ['ymW', 52, 56, 27, { id: 'ym', m: 'prowl' }], ['kidp', 16, 59, 13, { m: 'hop' }]], say: ['', '', 0] },
    juk: { t: 'v_r_juk', L: [['hills', 50, 4, 42], ['hut', 88, 38, 20], ['ymS', 62, 56, 24, { id: 'ym', f: 1, m: 'sw' }], ['k_jukC', 42, 61, 8, { id: 'jk' }], ['kidp', 26, 59, 13, { m: 'sw' }]], say: ['', '', 0] },
  },
  READACT: {
    f1: [dayOn, [.6, () => { snd('dash'); dollGo('de', { x: 78, s: 1.4, m2: 'hop', m: 'shiver' }); }]], f1n: [dayOn, [1.4, () => dollGo('md', { x: 76, s: 1.2, m2: 'hop', m: 'sw' })]],
    f2: [nightOn, [1.2, () => { snd('jar'); dollPuff(62, 50, '#bfe0ff'); }], [2, () => { snd('take'); dollGo('nm', { x: 15, s: 1.4, m2: 'hop', m: 'sw' }); }]], f2n: [nightOn, [1.4, () => snd('crow')]], f3: [nightOn, [1.4, () => { snd('chest'); dollSwap('gj', 'k_gwejO'); dollPuff(66, 48, '#dff0ff'); }]],
    f3n: [nightOn, [.9, () => { snd('wish'); dollGo('sn', { up: 16, s: 5, m: 'fl', m2: 'fl' }); }]], f3x: [nightOn], a_right: [nightOn], a_mine: [dayOn, [1.2, () => snd('luck')]],
    f4r: [nightOn, [1.6, () => { snd('ropein'); dollGo('dr', { up: 4, s: 3, m: 'fl', m2: 'fl' }); }]], g2: [nightOn, [1.6, () => { snd('splash'); addPop('k_w_첨벙', 48, 36, 8, { up: 10, m: 'fl' }); }], [2.6, () => { dollSwap('mk', 'smfJ'); snd('luck'); }]],
    f4m: [dayOn, [1.4, () => { snd('gust'); dollGo('kt', { up: 4, s: 2.6, m: 'fl', m2: 'fl' }); }]], g1: [dayOn, [1.2, () => { snd('gust'); addPop('k_w_휘잉', 70, 30, 9, { up: 11, m: 'fl' }); }], [2.6, () => { dollSwap('dg', 'dgL'); snd('luck'); }]],
    f5: [dayOn, [1.3, () => { snd('ttuk'); addPop('k_w_딩동', 44, 30, 8, { up: 11, m: 'fl' }); }]], f5n: [dayOn, [2, () => { snd('win1'); dollPuff(51, 44, '#ffd9e4'); }]], f5p: [nightOn], b_right: [nightOn, [1.4, () => snd('horn')]], b_mine: [nightOn, [1.2, () => snd('luck')]],
    f6: [nightOn, [1, () => { snd('growl'); addPop('k_w_앗뜨', 62, 26, 10, { up: 13, m: 'fl' }); BK.el.classList.add('shake1'); }]], p6b: [nightOn, [1.2, () => snd('horn')]], juk: [dayOn, [1, () => { snd('gust'); addPop('k_w_호', 38, 38, 6, { up: 10, m: 'fl' }); }], [2.6, () => { snd('munch'); dollSwap('ym', 'ymL'); addPop('k_w_냠', 62, 28, 8, { up: 12, m: 'fl' }); }]],
  },
  ENDACT: {
    right: [
      [nightOn, [.9, () => { dollSay('ym', 'v_n_r0', 88); }], [2.9, () => { sayOff('ym'); snd('gust'); dollGo('ym', { x: 72, y: 38, up: 11, s: 2, m: 'fl', m2: 'fl' }); }], [4.9, () => { dollOut('ym'); addPop('syS', 72, 39, 10, { id: 's1', up: 11, m: 'sw' }); snd('popup'); }], [5.3, () => { saySky('s1', 'v_n_r1'); }], [7.6, () => { sayOff('s1'); dollSwap('nm', 'nmbO'); dollSay('nm', 'v_n_r1b'); }], [9.6, () => { sayOff('nm'); snd('crow'); addPop('k_w_꼬끼오', 92, 52, 9, { up: 5, m: 'fl' }); }], [10.8, () => { snd('heavy'); dollOut('s1'); dollOut('gt'); BK.el.classList.add('shake1'); dollSwap('nm', 'nmbS'); }]],
      [dayOn, [1, () => { dollSwap('nm', 'nmbO'); saySky('nm', 'v_n_r2'); }], [3.2, () => { sayOff('nm'); dollSwap('nm', 'nmbS'); snd('gust'); for (const [x, i] of [[56, 0], [74, 1], [90, 2]]) addPop('k_featw', x, 34 + i * 4, 3, { up: 12, m: 'fl' }); BK.el.classList.add('nightb'); }], [4.4, () => { BK.el.classList.remove('nightb'); }], [5.2, () => BK.el.classList.add('nightb')], [6, () => { BK.el.classList.remove('nightb'); dollSwap('nm', 'nmbW'); dollPuff(38, 40, '#ffffff'); snd('page'); }], [6.8, () => saySky('nm', 'v_n_r2b')]],
      [nightOn, [1.2, () => { sayOff(); dollSwap('rs', 'rstNO'); snd('crow'); dollSay('rs', 'v_n_r4', 88); }], [2.6, () => BK.el.classList.remove('nightb')], [3.4, () => { sayOff('rs'); dollSwap('rs', 'rstN'); saySky('nm', 'v_n_r5'); }]],
      [nightOn, [1.4, () => { snd('still'); saySky('nm', 'v_n_r6'); }], [4.2, () => { sayOff('nm'); dollSwap('nm', 'nmbZ'); snd('hush'); }], [5, () => { for (const [x, i] of [[14, 0], [30, 1], [66, 2], [84, 3], [92, 4]]) addPop('k_drop4', x, 32 + (i % 3) * 6, 2, { up: 14 - i, m: 'fl' }); }]],
      [nightOn, [1.5, () => { BK.el.classList.remove('nightb'); snd('wish'); dollPuff(40, 40, '#fff2c8'); }], [1.9, () => { dollPuff(38, 38, '#8f9cf0'); dollOut('nm'); }], [2.1, () => { snd('popup'); addPop('rst4', 40, 57, 14, { id: 'ck', up: 15.4, m: 'hop', f: 1 }); }], [3.2, () => dollSay('kd', 'v_n_r7')]],
      [dayOn, [1.1, () => { snd('crow'); dollSwap('ck', 'rst4O'); saySky('ck', 'v_home'); }], [3.2, () => { sayOff('ck'); dollSwap('ck', 'rst4'); saySky('sy', 'v_n_r3'); snd('popup'); }], [5.4, () => { sayOff('sy'); snd('chime'); addPop('k_featw', 62, 57, 6, { id: 'ft', up: 24, m: 'fl' }); }], [5.8, () => dollGo('ft', { x: 47, up: 12, s: 3.2, m: 'fl', m2: 'fl' })], [7.6, () => { dollGo('ft', { x: 35, up: 18, s: 1.6, m: 'fl', m2: 'fl' }); }]]],
    face: [
      [nightOn, [1.4, () => { snd('take'); dollGo('jk', { x: 57, y: 57, up: 6, s: .8, m: '' }); }], [2.6, () => { snd('gust'); dollGo('ym', { y: 40, up: 26, s: 2.6, m: 'fl', m2: 'fl' }); dollGo('jk', { y: 40, up: 32, s: 2.6, m: '' }); }]],
      [dayOn, [1, () => { snd('munch'); dollSay('u1', 'v_n_f1'); }], [2.8, () => { snd('ropein'); dollGo('dr', { up: 0, s: 2.2, m: 'sw' }); }], [5.2, () => { sayOff('u1'); dollSay('dr', 'v_n_f3', 88); }]],
      [nightOn, [1, () => dollSay('em', 'v_home_face')], [3.2, () => { sayOff('em'); snd('munch'); dollSay('ym', 'v_n_f2', 88); }], [4.6, () => { addPop('k_w_냠', 88, 56, 7, { up: 5, m: 'fl' }); snd('luck'); }]]],
    wash: [
      [dayOn, [.9, () => { snd('popup'); dollSay('dg', 'v_n_w1', 88); }], [2.4, () => { snd('gust'); addPop('k_w_휘잉', 82, 28, 9, { up: 10, m: 'fl' }); dollGo('kt', { up: 20, s: 2.6, m: 'fl', m2: 'fl' }); }]],
      [dayOn, [1.6, () => { snd('popup'); dollSay('vl', 'v_n_w2'); }], [3, () => { snd('jar'); dollPuff(24, 30, '#dff0ff'); }]],
      [dayOn, [1, () => { snd('jar'); dollSay('sy', 'v_n_w3'); }], [2.4, () => { snd('splash'); addPop('k_w_첨벙', 48, 34, 9, { up: 9, m: 'fl' }); }], [3.6, () => { for (const [x, i] of [[14, 0], [32, 1], [58, 2], [88, 3]]) addPop('k_drop4', x, 30 + (i % 2) * 5, 3, { up: 12, m: 'fl' }); sayOff('sy'); saySky('kt', 'v_home_wash', 88); }]]],
    mine: [
      [dayOn, [1.2, () => { snd('popup'); dollSay('em', 'v_n_m1'); }], [3, () => { snd('ropein'); dollGo('kt', { x: 60, y: 40, up: 9, s: 1.2, m: 'sw' }); }]],
      [dayOn, [.8, () => { snd('gust'); dollSay('dg', 'v_n_m2', 88); }], [1.8, () => { snd('heavy'); dollGo('fh', { up: 9, s: 3, m: 'fl', m2: 'fl' }); BK.el.classList.add('shake1'); }], [2.6, () => dollGo('cx', { up: 12, s: 2.6, m: 'fl', m2: 'fl' })], [3.6, () => { snd('popup'); saySky('cx', 'v_n_m3'); }]],
      [dayOn, [1, () => { snd('luck'); }], [1.8, () => dollSay('em', 'v_home_mine')]]],
  },
};
// ── 꿈나라의 자리: [열쇠, 그림, 가로, 세로(발), 크기, 몸짓]
const DCAST4 = {
  right: [['x', 'k_roofh', 26, 50, 30, ''], ['ck', 'rst4', 26, 38, 13, 'sw'], ['nmk', 'nmbJ', 50, 50, 16, 'sw'], ['sy', 'syJ', 67, 51, 13, 'hop'], ['me', 'ME', 84, 51, 13, 'sw']],
  face: [['x', 'k_jukz', 20, 47, 26, ''], ['eom', 'eomJ', 20, 52, 14, 'sw'], ['ym', 'ymL', 46, 50, 20, 'sw'], ['me', 'ME', 66, 51, 13, 'sw'], ['un', 'un1J', 83, 50, 15, 'hop']],
  wash: [['x', 'k_ihul', 17, 47, 22, ''], ['nmk', 'nmbJ', 34, 50, 16, 'sw'], ['dg', 'dgL', 54, 50, 17, 'hop'], ['sy', 'syJ', 71, 51, 13, 'hop'], ['me', 'ME', 86, 51, 13, 'sw']],
  mine: [['x', 'hut', 24, 47, 27, ''], ['eom', 'eomJ', 41, 51, 14, 'sw'], ['sn', 'snJ', 56, 50, 15, 'sw'], ['sy', 'syJ', 70, 51, 13, 'hop'], ['me', 'ME', 85, 51, 13, 'sw']],
  hid: [['x2', 'pmoon', 50, 15, 13, 'fl'], ['nmk', 'nmbJ', 10, 46, 15, 'sw'], ['sn', 'snJ', 24, 45, 14, 'sw'], ['sy', 'syJ', 37, 45, 12, 'hop'], ['ck', 'rst4', 50, 44, 11, 'sw'], ['eom', 'eomJ', 63, 45, 14, 'sw'], ['ym', 'ymL', 85, 46, 19, 'sw'], ['me', 'ME', 21, 53.5, 12, 'sw'], ['tb', 'k_sang', 50, 53, 21, ''], ['who', 'whoP', 65, 51.5, 8, '']],
};

// ── 보스 이름 옆의 둥근 얼굴
Object.assign(RIGF, { metdoe: ['metdoe', {}, 40, 110, 320, '#8a5a3a'], inga: ['inga', {}, 60, 90, 320, '#c2603c'], saja: ['saja', { face: 'w' }, 90, 40, 330, '#5a6fb0'], meokg: ['meokg', {}, 90, 90, 330, '#5a5f80'], dolgae: ['dolgae', {}, 96, 60, 320, '#3f8f88'], hakhun: ['hakhun', {}, 110, 10, 280, '#7a5a8a'], yongma: ['yongma', { face: 'w' }, 40, 20, 290, '#3f7a9a'] });

// ── 설명서에 더하는 것
const GMEET4 = { njm: 'njm4', moon: 'moon4', thr: 'thr4', rain: 'rain4', rainb: 'rain4', wind: 'wind4', quiz: 'quiz4', b0: 'thr4', b1: 'soft4', b2: 'juk4' };
{
  const G0 = Object.assign({}, GCAT); for (const k in G0) delete GCAT[k]; for (const k in G0) { GCAT[k] = G0[k]; if (k === 'tale3') GCAT.tale4 = '「선녀와 나무꾼」에서'; }
  const N = [['njm4', 'tale4', '나뭇짐', 't:njm', ['hero', 'v_h_njm1', 't4'], '1장'], ['moon4', 'tale4', '달빛 자리', 't:mspot', ['hero', 'v_h_moon1', 't4'], '2장'], ['thr4', 'tale4', '은실 한 바퀴', 't:sutk', ['sy', 'v_h_thr1', 't4'], '3장, 6장'], ['rain4', 'tale4', '두레박과 비', 't:dure', ['nmb', 'v_h_rain1', 't4'], '4장 두레박'], ['wind4', 'tale4', '바람 버티기', 't:hosu', ['nmb', 'v_h_wind1', 't4'], '4장 이불 연'], ['quiz4', 'tale4', '훈장의 수수께끼', 'p:hkp4', ['sy', 'v_h_quiz1', 't4'], '5장'], ['soft4', 'tale4', '폭신한 자리', 't:clp', ['nmb', 'v_g2_r', 't4'], '6장'], ['juk4', 'tale4', '식혀 주는 호박죽', 't:jukH', ['eom', 'v_g3', 't4'], '6장'], ['why4', 'tale4', '용마의 까닭', 'p:ymS', null, '6장, 마지막 싸움 앞'],
    ...['garang', 'ikki', 'mulan', 'yeonb', 'golmu', 'silpae', 'indu', 'somg', 'chund'].map(k => [k, 'foe', '', 'f:' + k])];
  for (const g of N) { GI[g[0]] = g; if (g[1] === 'foe') GUIDE.splice(GUIDE.findIndex(q => q[0].startsWith('r_')), 0, g); else GUIDE.push(g); }
}

// ── 훈장의 문제 쪽지: 문제는 위쪽 한 곳에만 뜬다. 옆의 촛불이 다 타면 시간이 끝난다
TALEX.t4.qzUI = Q => {
  const old = $('#qzp'); if (old) old.remove(); const wx = h('i', { cls: 'wx' }), num = h('b', { cls: 'n' }), ans = h('span', { cls: 'an' }), el = h('div', { id: 'qzp', role: 'status' }, h('div', { cls: 'cd' }, wx), h('p', {}, h('small', { text: '훈장의 문제' }), Q.q[0], ans), num); $('#hud').append(el); document.body.classList.add('qz'); let n = -1, ek = 0;
  const off = () => { el.remove(); if (!$('#qzp')) document.body.classList.remove('qz'); }, lp = () => {
    if (APP.scr !== 'play' || !TL.P || TL.P.no !== 5 || TL.qz4 && TL.qz4 !== Q || !TL.qz4 && !Q.end) return off(); if (Q.end) { if (!ek) { ek = 1; const ok = Q.pk && Q.pk.ok; if (ok) return off(); el.classList.add('no'); ans.textContent = '답은 ' + Q.q[1][0]; num.textContent = '땡'; } if (W.t - Q.end > 3) return off(); }
    else { wx.style.setProperty('--k', (Q.left === undefined ? 1 : Q.left).toFixed(3)); const s = Q.t < 2.6 ? '' : String(Q.sec || ''); if (s !== n) { n = s; num.textContent = s; el.classList.toggle('hot', s !== '' && +s < 4); num.style.animation = 'none'; num.offsetWidth; num.style.animation = ''; } } requestAnimationFrame(lp); }; lp();
};
TALEX.t4.inkOff = () => { const e = $('#inkv'); if (e) e.remove(); }; TALEX.t4.inkUI = sec => { const old = $('#inkv'); if (old) old.remove(); const e = h('div', { id: 'inkv', css: `--s:${sec}s` }); $('#hud').prepend(e); setTimeout(() => e.remove(), sec * 1000 + 400); };
