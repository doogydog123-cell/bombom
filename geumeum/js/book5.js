// 다섯째 편 「세 가지 유산」의 책 화면: 그림 올리기, 가르치기, 책 속 그림, 고르기 카드, 여는 책, 결말, 몸짓. book4.js 다음에 불러온다
// 그림 칸은 248개뿐이라 장마다 그 장의 그림만 조금씩 올린다
const ART5 = (re, L) => Object.keys(ARTF).filter(n => re.test(n)).concat(L.split(' ')).filter(n => ARTF[n]), WARM5 = {
  g1: ART5(/^((f_)?(sb|bm|al|zs)_?|hn[123][A-Z]?$)/, 'ipyo nongj dols1 dolm gilr jogk1 bell print none4 danp pine reeds rockp w_데굴 w_팍 w_딸랑딸랑'), g2: ART5(/^((f_)?(yf|tl|slr|ng|yh)_?|yeo[A-Z]?$)/, 'mudm mudmO bisk hgol ngtl sran w_펑 w_꽥 w_훌쩍 w_푸우 w_덜컥 bell pine reeds'),
  g3: ART5(/^((f_)?(co|si|yh|yf|tl|slr)_?|(hn1|hn2|sbu|sab|sfam|hgs|asi|yeo)[A-Z]?$)/, 'honjb honsg sangh byng yhtl hgol yeopj jogk1 ipyo dols1 nongj sran jars danp tree reeds nor w_캥 w_꽥 w_딱 w_휘청 w_흔들 w_푸우'), g4r: ART5(/^((f_)?(dl|yk|be|co)_?|(hn2|asi|asw|jng)[A-Z]?$)/, 'nongj nongO nongP mun5 sran jogk2 yeopj none4 rockp pine danp reeds w_저기다 w_덜컥 w_부엉 w_흔들'), g4m: ART5(/^((f_)?(dl|yk|be|sb)_?|(hn2|asi|asw|jng)[A-Z]?$)/, 'nongj nongF sran jogk2 yeopj none4 rockp pine danp reeds w_번쩍 w_덜컥 w_부엉 w_데굴'),
  g5: ART5(/^((f_)?(h1|h2|h3|h4|ht|sb|bm|al|be)_?|hn3[A-Z]?$)/, 'namk none4 gam pine danp reeds bell w_드르렁 w_번쩍 w_와르르 w_데굴 w_팍 w_부엉 w_딸랑딸랑 snfl leaf'), g6: ART5(/^((f_)?(h1|h2|h3|h4|ht|nd|sb|be)_?|hn3[A-Z]?$)/, 'namkS none4 pinS rockp snfl leaf bell jogk3 w_뽀득 w_휘청 w_흔들 w_와르르 w_덩실 w_데굴 w_부엉 w_딸랑딸랑'),
}, TALEART5 = WARM5.g1;
{
  const t0 = TALEX.t5.tick, NX = { g1: 'g2', g2: 'g3', g3: '', g4r: 'g5', g4m: 'g5', g5: 'g6' }; TALEX.t5.wq5 = null; TALEX.t5.wd5 = null;
  TALEX.t5.tick = function (dt, h) {
    const Y = TL.bs && TL.bs.say; if (Y && Y.end && !Y.hx) { Y.hx = 1; $('#hint').classList.remove('on'); } /* 춤이 끝나면 안내 글도 물러난다 */
    const P = TL.P && TL.P.id, D = TL.wd5 = TL.wd5 || { g1: 1 }, Q = TL.wq5 = TL.wq5 || []; for (const k of [P, TL.k > .82 ? NX[P] || (P === 'g3' && TL.path && TL.path.a ? 'g4' + (TL.path.a === 'mine' ? 'm' : 'r') : '') : '']) if (k && WARM5[k] && !D[k]) { D[k] = 1; Q.push(...WARM5[k]); }
    for (let n = 0; Q.length && n < 2;) { const a = Q.shift(); if (LAYER[a] === undefined) { fetchArt(a); n++; } } return t0.call(TL, dt, h);
  };
}
TALEX.t5.TEACH = k => {
  const T = { gil: ['gilr', '점선을 따라 끝까지 달리자. 내 발자국이 새 길이 된다'], kko: ['ngtl', '녀석은 천천히 돈다. 뒤로 빙 돌아가 꼬리를 밟자'], kko3: ['yhtl', '치마 뒤로 꼬리가 나왔다. 뒤로 돌아가 밟자'], kkm: ['sran', '불빛이 닿는 동안은 꼼짝 말고 서 있자. 움직이면 들킨다'], run: ['sran', '멈추지 말고 달리자. 초롱이 가득 켜지면 등롱 곁을 스쳐 지나간다'], mot: ['h4_h', '넷이 웅크리면 그 자리에 있다가, 바닥이 붉어지면 쏙 빠져나오자'], b0: ['bell', '방울이 울리는 동안 왼쪽, 오른쪽, 왼쪽으로 크게 뛰자'], b1: ['bell', '굴러가는 방울을 쫓아가 잡자. 눈밭에 자국이 남는다'], b2: ['bell', '때리지 말고, 막내가 외치는 대로 춤추자'] }[k];
  if (T) return hint([ico2(T[0], 34), ' ' + T[1]], 6.5);
};

// ── 괴나리봇짐: 입던 옷 위에 멘다. 날개옷 덧옷처럼 밑에 입은 옷(s.under)이 그대로 보인다
const BOTC = ['#e2788a', '#f3c65a', '#7cc0a4', '#8fa4e0', '#f4ead2', '#d9803f'], botRoll = (g, big) => {
  g.save(); if (big) { g.translate(255, 138); g.scale(.62, .62); g.translate(-257, -318); } const d = 'M132 304 C108 308 106 378 132 384 L382 384 C408 378 406 308 382 304Z'; P(g, d, BOTC[0], 0); clipIn(g, d, () => BOTC.forEach((c, i) => { g.fillStyle = c; g.fillRect(108 + i * 50, 296, 51, 48); g.fillStyle = BOTC[(i + 3) % 6]; g.fillRect(108 + i * 50, 343, 51, 48); })); P(g, d, null, big ? 11 : 9); for (const x of [146, 368]) P(g, `M${x} 306 Q${x + 9} 344 ${x} 382`, null, 7, '#fff6e0');
  L(g, [[376, 380], [386, 398]], INK, 7); P(g, 'M374 396 C366 410 368 440 382 446 C398 444 404 412 396 396Z', '#e8cf8a', 7); g.restore();
}, botWear = (g, big) => {
  g.save(); if (big) { g.translate(255, 138); g.scale(.62, .62); g.translate(-257, -318); } for (const s of [-1, 1]) { P(g, `M${257 + s * 38} 322 C${257 + s * 40} 350 ${257 + s * 22} 372 257 382`, null, big ? 21 : 18); P(g, `M${257 + s * 38} 322 C${257 + s * 40} 350 ${257 + s * 22} 372 257 382`, null, 10, '#d9803f'); P(g, `M257 384 C${257 + s * 14} 372 ${257 + s * 30} 376 ${257 + s * 28} 390 C${257 + s * 24} 400 ${257 + s * 10} 394 257 386Z M257 386 L${257 + s * 14} 412`, '#e2788a', 6); } E(g, 257, 385, 7, 8, '#f3c65a', 5); g.restore();
};
DRESSO.bot = { ch_dress: [96, 288, 322, 184], gi_torso: [150, 112, 212, 142], wrap: (f, big) => g => { botRoll(g, big); f(g); botWear(g, big); } };
{
  const ca0 = clothArt, pic = face => g => { const u = UNDER(), C = Object.assign({}, u === 'paper' ? null : ca0(u)), d = C.ch_dress || ARTF.ch_dress[1]; C.ch_dress = DRESSO.bot.wrap(d); pile(g, kidParts(C, face)); if (u === 'pung') pungHat(g, 262, 112, 104, 96); if (u === 'mul') lotusHat(g, 262, 112, 104); }; LAZYP.kidt = pic(); LAZYP.kidtj = pic('ch_fj');
}

// ── 책 속에 서는 종이 그림
{
  const R = (n, rig, o) => LAZYP[n] = g => g.drawImage(rigPic(rig, o), 0, 0), small = (g, n, x, y, s, r, f) => { g.save(); g.translate(x, y); g.rotate(r || 0); g.scale(s * (f || 1), s); g.translate(-256, -256); PAPER[n] ? g.drawImage(PAPER[n], 0, 0) : ARTF[n] ? ARTF[n][1](g) : g.drawImage(paper(n), 0, 0, 512, 512); g.restore(); };
  for (const n of ['jipg', 'jipgH', 'nongj', 'nongO', 'nongP', 'nongF', 'sran', 'dols1', 'dols2', 'dols3', 'dolsA', 'dolsC', 'dolsD', 'dolL', 'mdbP', 'dolm', 'ipyo', 'jogk1', 'jogk2', 'jogk3', 'jogkA', 'mudm', 'bisk', 'hgol', 'yhtl', 'ngtl', 'byng', 'honsg', 'sangh', 'yeopj', 'honjb', 'namk', 'namkS', 'pinS', 'snfl', 'gilr', 'hogp', 'bell', 'none4', 'w_캥', 'w_펑', 'w_꽥', 'w_팍', 'w_데굴', 'w_와르르', 'w_쉿', 'w_저기다', 'w_뽀득', 'w_덩실', 'w_드르렁', 'w_덜컥', 'w_번쩍', 'w_꼬르륵', 'w_딸랑딸랑', 'w_휘청', 'w_흔들']) if (ARTF[n]) LAZYP['k_' + n] = g => pile(g, [n]);
  R('jspR', 'jips', { skin: 'r' }); R('jspB', 'jips', { skin: 'c', face: 'l' }); R('ngpT', 'neog', { skin: 'd1', face: 'l' }); R('ngpS', 'neog', { skin: 'n', face: 'w' }); R('yhpT', 'yeoh', { skin: 't1' }); R('yhpS', 'yeoh', { skin: 't3', face: 's' }); R('dlp5', 'dung', { skin: 'on' }); R('dlpS', 'dung', { skin: 'off', face: 'w' });
  for (const [i, k] of [[1, 'h1'], [2, 'h2'], [3, 'h3'], [4, 'h4']]) for (const [s, f] of [['', 'n'], ['L', 'l'], ['S', 's'], ['O', 'o']]) R('hrp' + i + s, 'hor', { skin: k, face: f });
  // 무동: 네 마리가 어깨에 어깨를 밟고 섰다. 맨 아래가 누구인지는 이야기마다 다르다
  const tower = (g, L, sw) => L.forEach((n, i) => small(g, n, 256 + (sw || 0) * i * i * 5, 392 - i * 96, .46, (sw || 0) * i * .06)); LAZYP.mdgP = g => tower(g, ['hrp1S', 'hrp2', 'hrp3', 'hrp4'], 0); LAZYP.mdgD = g => tower(g, ['hrp1L', 'hrp2L', 'hrp3L', 'hrp4L'], 0) /* 차례는 그대로, 춤추는 얼굴 */; LAZYP.mdgL = g => tower(g, ['hrp4O', 'hrp2L', 'hrp3L', 'hrp1L'], 0); LAZYP.mdgW = g => tower(g, ['hrp1L', 'hrp2O', 'hrp3O', 'hrp4O'], 1);
  LAZYP.ngpG = g => { g.drawImage(rigPic('neog', { skin: 'n', face: 'l' }), 0, 0); E(g, 250, 112, 132, 23, '#3a3550', 9); P(g, 'M196 106 L204 34 Q250 18 296 34 L304 106 Q250 124 196 106Z', '#3a3550', 9); L(g, [[216, 46], [210, 92]], '#7a74a0', 6); };
  LAZYP.nakP = g => { g.save(); g.filter = 'hue-rotate(-82deg) saturate(1.7) brightness(1.02)'; pile(g, ['leaf']); g.restore(); };
  // 눈이 쌓인 언덕과 초가집
  const snowy5 = (n, a, b) => g => { g.drawImage(paper(n), 0, 0, 512, 512); g.globalCompositeOperation = 'source-atop'; g.fillStyle = lin(g, 0, a, 0, b, 'rgba(250,252,255,.96)', 'rgba(226,235,250,.72)', 'rgba(210,222,244,.5)'); g.fillRect(0, 0, 512, 512); g.globalCompositeOperation = 'source-over'; };
  LAZYP.hillW = snowy5('hills', 180, 500); LAZYP.mudW = snowy5('k_mudm', 200, 620); LAZYP.hutW = g => { g.drawImage(paper('hut'), 0, 0, 512, 512); g.globalCompositeOperation = 'source-atop'; g.fillStyle = lin(g, 0, 60, 0, 300, 'rgba(255,255,255,.98)', 'rgba(248,251,255,.86)', 'rgba(248,251,255,0)'); g.fillRect(0, 0, 512, 300); g.globalCompositeOperation = 'source-over'; };
  // 호랑이 가죽을 지붕에 덮은 꽃가마, 호랑이 넷이 멘 꽃가마, 꽃가마 가게
  LAZYP.gamH = g => { pile(g, ['nongF']); small(g, 'hogp', 256, 118, .56, Math.PI / 2); for (const [x, y, c] of [[96, 150, '#ff9ab0'], [416, 150, '#a9b4ff']]) { for (let i = 0; i < 5; i++) E(g, x + Math.cos(i * 1.257) * 17, y + Math.sin(i * 1.257) * 17, 13, 13, c, 6); E(g, x, y, 9, 9, '#fff2b0', 4); } };
  LAZYP.gama4 = g => { small(g, 'hrp4L', 92, 330, .44); small(g, 'hrp3L', 420, 330, .44, 0, -1); small(g, 'nongF', 256, 236, .76); small(g, 'aswO', 256, 220, .3); small(g, 'hrp1L', 112, 392, .48); small(g, 'hrp2L', 400, 392, .48, 0, -1); };
  LAZYP.gagF = g => { g.drawImage(paper('hut'), 0, 0, 512, 512); P(g, 'M150 262 L362 262 L362 322 L150 322Z', '#fbf4e2', 10); g.font = '900 44px Batang,Gmibook,serif'; g.textAlign = 'center'; g.fillStyle = '#b23a48'; g.fillText('꽃가마', 256, 308); for (const [x, y, c] of [[140, 292, '#ff9ab0'], [372, 292, '#ffd35c']]) { for (let i = 0; i < 5; i++) E(g, x + Math.cos(i * 1.257) * 14, y + Math.sin(i * 1.257) * 14, 11, 11, c, 5); E(g, x, y, 8, 8, '#fff2b0', 4); } };
  // 고르기 카드 넷: 농짝에 숨기기, 꽃가마로 꾸미기, 방울 흔들기, 같이 놀기
  LAZYP.c5_ar = g => { small(g, 'nongP', 268, 262, .94); small(g, 'hn2S', 96, 384, .52); small(g, 'w_쉿', 404, 96, .42); }; LAZYP.c5_am = g => { small(g, 'nongF', 270, 262, .92); small(g, 'hn2J', 92, 390, .5); small(g, 'kidp', 424, 408, .4); };
  LAZYP.c5_br = g => { small(g, 'hn3', 216, 292, .86); small(g, 'bell', 392, 210, .4, .3); small(g, 'w_딸랑딸랑', 372, 96, .5); }; LAZYP.c5_bm = g => { small(g, 'mdgD', 296, 250, .96); small(g, 'hn3J', 92, 396, .5); };
}

// ── 다섯째 편의 책장
{
  const H2 = [['hills', 20, 6, 32], ['hills', 82, 4, 36, { f: 1 }]], H1 = [['hills', 50, 4, 42]], W2 = [['hillW', 20, 6, 32], ['hillW', 82, 4, 36, { f: 1 }]], W1 = [['hillW', 50, 4, 42]], SN = [['k_snfl', 16, 24, 3, { up: 12, m: 'fl' }], ['k_snfl', 41, 18, 2.4, { up: 10, m: 'fl' }], ['k_snfl', 63, 26, 3, { up: 13, m: 'fl' }], ['k_snfl', 88, 20, 2.6, { up: 11, m: 'fl' }]], PW = [['k_pinS', 7, 34, 18], ['k_pinS', 94, 32, 17, { f: 1 }]];
  Object.assign(SPREAD, {
    t5_book: [
      [...H2, ['k_danp', 10, 34, 18], ['hut', 82, 38, 25], ['abj', 24, 57, 20, { id: 'ab' }], ['hn1', 45, 56, 16, { id: 'n1', m: 'sw' }], ['hn2', 62, 57, 16, { id: 'n2', m: 'sw' }], ['hn3', 79, 58, 15, { id: 'n3', m: 'sw' }]],
      [...H1, ['abj', 14, 55, 20, { id: 'ab' }], ['hn1', 37, 56, 16, { id: 'n1', m: 'sw' }], ['hn2', 59, 56, 16, { id: 'n2', m: 'sw' }], ['hn3', 82, 57, 15, { id: 'n3', m: 'sw' }]],
      [...H2, ['pmoon', 84, 18, 9, { up: 12, m: 'fl' }], ['k_danp', 92, 38, 18], ['k_mudm', 27, 47, 27], ['hn1S', 48, 57, 15, { id: 'n1' }], ['hn2S', 64, 58, 15, { id: 'n2' }], ['hn3S', 80, 59, 14, { id: 'n3' }]],
      [...W1, ['k_ipyo', 86, 40, 17], ['k_jogk1', 26, 53, 24, { id: 'j1' }], ['k_jogk2', 46, 53, 24, { id: 'j2' }], ['k_jogk3', 66, 53, 24, { id: 'j3' }]]],
    t5_end_right: [
      [...W2, ...PW, ...SN, ['k_ipyo', 74, 40, 20], ['k_dols1', 54, 58, 15, { id: 'ds' }], ['hn1', -8, 57, 17, { id: 'n1', m: 'hop' }]],
      [...W2, ...SN, ['k_pinS', 8, 34, 18], ['k_ipyo', 88, 36, 17], ['k_dolsA', 46, 59, 15, { id: 'ds' }], ['hn1J', 25, 57, 16, { id: 'n1', m: 'sw' }], ['hn2J', 112, 57, 16, { id: 'n2', f: 1, m: 'hop' }], ['aswJ', 126, 58, 15, { id: 'as', f: 1, m: 'hop' }]],
      [...W2, ...SN, ['pmoon', 16, 18, 9, { up: 12, m: 'fl' }], ['k_ipyo', 88, 36, 17], ['k_dols2', 46, 59, 15, { id: 'ds' }], ['hn1S', 25, 57, 16, { id: 'n1', m: 'sw' }], ['hn2S', 65, 58, 16, { id: 'n2', m: 'sw' }], ['asw', 79, 59, 14, { id: 'as', m: 'sw' }]],
      [...W2, ...SN, ['pmoon', 16, 18, 9, { up: 12, m: 'fl' }], ['k_dols2', 50, 59, 15, { id: 'ds' }], ['hn1O', 17, 57, 16, { id: 'n1', m: 'sw' }], ['hn2O', 33, 58, 16, { id: 'n2', m: 'sw' }], ['hn3J', 114, 57, 16, { id: 'n3', f: 1, m: 'hop' }], ['kidp', 90, 60, 11, { id: 'kd', f: 1, m: 'sw' }]],
      [...W2, ...SN, ['k_pinS', 92, 34, 18, { f: 1 }], ['mudW', 26, 46, 27], ['hn1S', 47, 57, 15, { id: 'n1' }], ['hn2S', 64, 58, 15, { id: 'n2' }], ['hn3S', 81, 59, 14, { id: 'n3' }]],
      [...W1, ['k_jogk1', 14, 42, 26, { id: 'j1', up: 4 }], ['k_jogk2', 38, 54, 26, { id: 'j2', up: 3 }], ['k_jogk3', 62, 42, 26, { id: 'j3', up: 4 }], ['kidp', 88, 59, 14, { id: 'kd', f: 1, m: 'sw' }]]],
    t5_end_face: [
      [...W2, ...SN, ['k_ipyo', 50, 32, 15], ['hn1K', 14, 57, 16, { id: 'n1', m: 'sw' }], ['hn2O', 31, 55, 14, { id: 'n2', m: 'shiver' }], ['k_nongj', 32, 60, 14, { id: 'ng' }], ['hn3J', 112, 58, 15, { id: 'n3', f: 1, m: 'hop' }], ['hrp1L', 124, 57, 16, { id: 'h1', f: 1, m: 'hop' }], ['hrp2L', 134, 56, 15, { id: 'h2', f: 1, m: 'hop' }], ['hrp3L', 144, 57, 15, { id: 'h3', f: 1, m: 'hop' }], ['hrp4L', 154, 56, 16, { id: 'h4', f: 1, m: 'hop' }]],
      [...H2, ['k_nongO', 14, 56, 19], ['hn2J', 30, 58, 15, { m: 'sw' }], ['hn1K', 46, 57, 16, { id: 'n1', m: 'sw' }], ['hgsJ', 63, 59, 13, { m: 'hop' }], ['ngpG', 79, 58, 14, { id: 'yo', f: 1, m: 'sw' }], ['sfamJ', 94, 60, 13, { m: 'hop' }]],
      [...H1, ['k_sran', 8, 24, 9, { up: 6, m: 'sw' }], ['k_sran', 92, 24, 9, { up: 6, m: 'sw' }], ['mdgL', 50, 58, 30, { id: 'md', m: 'sw' }], ['hn3J', 24, 59, 14, { id: 'n3', m: 'hop' }], ['hn2J', 77, 58, 14, { m: 'sw' }], ['kidp', 90, 60, 12, { f: 1, m: 'hop' }]]],
    t5_end_wash: [
      [...H2, ['gagF', 23, 48, 30], ['k_nongF', 58, 56, 22, { id: 'gm' }], ['aswJ', 80, 58, 15, { id: 'as', f: 1, m: 'sw' }], ['hn2J', 38, 59, 14, { m: 'sw' }]],
      [...W2, ...SN, ['k_ipyo', 90, 34, 15], ['k_nongF', 52, 56, 24, { id: 'gm' }], ['hn1K', 78, 58, 15, { f: 1, m: 'sw' }], ['hn3J', 17, 58, 15, { id: 'n3', m: 'hop' }], ['k_hogp', 28, 56, 10, { id: 'hg', up: 3 }]],
      [...H1, ['k_honjb', 86, 42, 24], ['gamH', 48, 57, 28, { id: 'gm', m: 'sw' }], ['sbuJ', 76, 59, 15, { id: 'sb', f: 1, m: 'sw' }], ['hn2J', 18, 58, 15, { id: 'n2', m: 'sw' }]]],
    t5_end_mine: [
      [...W2, ...SN, ['k_nongF', 24, 55, 23, { id: 'gm' }], ['hn2S', 9, 58, 14, { id: 'n2', m: 'sw' }], ['hn3J', 46, 59, 14, { id: 'n3', m: 'hop' }], ['hrp1L', 62, 58, 15, { id: 'h1', f: 1, m: 'sw' }], ['hrp2L', 74, 56, 14, { id: 'h2', f: 1, m: 'sw' }], ['hrp3L', 85, 58, 14, { id: 'h3', f: 1, m: 'sw' }], ['hrp4L', 96, 56, 15, { id: 'h4', f: 1, m: 'sw' }]],
      [...H2, ['gama4', 56, 58, 36, { id: 'gm', m: 'sw' }], ['hn3J', 15, 59, 14, { id: 'n3', m: 'hop' }]],
      [...H1, ['gagF', 14, 46, 26], ['gama4', 48, 57, 31, { id: 'gm', m: 'hop' }], ['hn2', 76, 58, 15, { id: 'n2', f: 1, m: 'sw' }], ['sbuJ', 91, 59, 14, { f: 1, m: 'hop' }]]],
  });
}
// ── 여는 책의 몸짓: 유산 셋을 나누어 받고, 마지막 그림 세 조각이 바람에 날아간다
const giv5 = (id, n, x, w, up) => { snd('take'); addPop(n, x, 57, w, { id, up: up || 0 }); dollPuff(x, 46, '#fff0c4'); };
const OPEN5 = [
  [dayOn, [2.4, () => { for (const i of [1, 2, 3]) dollSwap('n' + i, 'hn' + i + 'S'); }]],
  [dayOn, [1, () => { snd('popup'); dollSay('ab', 'v_in1'); }], [3, () => { sayOff('ab'); giv5('g1', 'k_jipg', 47, 11); dollSwap('n1', 'hn1O'); }], [3.6, () => { snd('popup'); dollSay('n1', 'v_in2'); }], [5.4, () => { sayOff('n1'); giv5('g2', 'k_nongj', 70, 12); dollSwap('n2', 'hn2S'); }], [6, () => { snd('popup'); dollSay('n2', 'v_in3'); }], [7.8, () => { sayOff('n2'); giv5('g3', 'k_bell', 92, 6, 3); dollSwap('n3', 'hn3J'); snd('bell'); }], [8.4, () => { snd('popup'); dollSay('n3', 'v_in4'); }], [10.6, () => { sayOff('n3'); audSay('k', LN('t5_v_in5')[0]); }], [12.8, () => { audSay('k', ''); audSay('g', LN('t5_v_in6')[0]); }]],
  [nightOn, [2, () => { for (const i of [1, 2, 3]) dollSwap('n' + i, 'hn' + i + 'B'); snd('hush'); }], [2.9, () => { snd('popup'); dollSay('n3', 'v_in10'); }], [3.6, () => { for (const [x, i] of [[34, 0], [58, 1], [76, 2]]) addPop('nakP', x, 36 + i * 4, 3, { up: 10, m: 'fl' }); }]],
  [dayOn, [1, () => audSay('k', LN('t5_v_in7')[0])], [3.4, () => { audSay('k', ''); audSay('g', LN('t5_v_in8')[0]); }], [6, () => { audSay('g', ''); snd('gust'); for (const i of [1, 2, 3]) dollGo('j' + i, { up: 5 + i % 2 * 3, s: .8, m: 'fl', m2: 'fl' }); }], [7, () => { audSay('k', LN('t5_v_in9')[0]); snd('throw'); dollSize('j1', .3, 1.5); dollGo('j1', { x: 8, y: 30, up: 14, s: 1.6, m: 'fl', m2: 'fl' }); }], [7.7, () => { snd('throw'); dollSize('j2', .3, 1.5); dollGo('j2', { x: 50, y: 26, up: 18, s: 1.6, m: 'fl', m2: 'fl' }); }], [8.4, () => { snd('throw'); dollSize('j3', .3, 1.5); dollGo('j3', { x: 94, y: 28, up: 15, s: 1.6, m: 'fl', m2: 'fl' }); }], [10.2, () => { for (const i of [1, 2, 3]) dollOut('j' + i); snd('wish'); }]],
];
// ── 다섯째 책을 처음 펼칠 때: 찢어진 자리에서 바람이 불어 글씨까지 쓸려 가고, 캄캄한 속에서 방울 소리가 들린다
function glitch5(t, K, next) {
  SND.music('none'); pageOff(); audSay('k', ''); audSay('g', ''); BK.el.classList.remove('ok', 'fast'); const A = BK.tx.flatMap(p => [...p.children]);
  cue(() => snd('gust'), 300); cue(() => snd('gust'), 1900); for (let i = 0; i < 9; i++) cue(() => { const e = addPop(i % 3 ? 'nakP' : 'k_snfl', -4, 30 + i * 13 % 40, 3 + i % 3, { id: 'lf' + i, up: 5 + i % 4 * 3, m: 'fl' }); requestAnimationFrame(() => dollGo('lf' + i, { x: 112, s: 1.5 + i % 3 * .3, m: 'fl', m2: 'fl' })); return e; }, 400 + i * 380);
  A.forEach((e, i) => cue(() => { e.style.transition = 'transform 1.1s cubic-bezier(.5,0,.9,.6),opacity 1.1s'; e.style.transform = `translate(${16 + i % 5 * 4}em,${-5 - i % 4 * 2.4}em) rotate(${i % 2 ? 40 : -34}deg)`; e.style.opacity = 0; }, 900 + (i * 37 % A.length) * 52)); cue(() => { BK.el.classList.add('dark'); BK.tx.forEach(p => p.classList.add('gone')); }, 4600); cue(() => snd('bell'), 5100);
  helpOn(K, next, 5700, 7900); cue(() => { snd('bell'); const b = BK.el.querySelector('.nx b'); if (b) b.textContent = '방울 소리에 손을 대 보자'; }, 7920); cue(() => snd('bell'), 8500);
}
// 마지막 도장: 방울이 딸랑딸랑 굴러와 여섯째 장에 콕 찍는다
function endSeal5(f) {
  sayOff(); const e = h('div', { cls: 'fin two five ' + f }, h('small', { text: DB.stages.t5.name }), sixRow({ 1: 1, 2: 1, 3: 1, 4: 1, 5: 1 }, 6), h('b', { text: '이야기 완성!' }), h('span', { text: ENDN[f][0] }), h('small', { cls: 'fl2', text: ENDN[f][2] }), h('div', { cls: 'mm' }, paper('k_bell'))); BK.el.append(e);
  pageOff(); cue(() => snd('bell'), 250); cue(() => snd('bell'), 850); cue(() => { snd('stamp'); BK.el.classList.add('shake1'); }, 1640); cue(() => snd('chime'), 2300); pageBusy(2.9); BK.el.classList.remove('fast'); pageWait(); BK.el.querySelector('.nx b').textContent = '책 덮기'; snd('inkfix');
}
// 돌 하나 얹기: 톡, 하고 탑이 한 층 자란다
const dol5 = n => { snd('ttuk'); dollSwap('ds', 'k_dols' + n); dollPuff(50, 50, '#ffffff'); }, all5 = (L, x, d, s, o) => L.forEach((id, i) => dollGo(id, Object.assign({ x: x + i * d, s: s + i * .12, m: 'hop', m2: 'sw' }, o)));

// ── 이야기 한 벌
{
  const H1 = [['hills', 50, 4, 42]], H2 = [['hills', 20, 6, 32], ['hills', 82, 4, 36, { f: 1 }]], W1 = [['hillW', 50, 4, 42]], W2 = [['hillW', 20, 6, 32], ['hillW', 82, 4, 36, { f: 1 }]], MN = ['pmoon', 84, 18, 9, { up: 12, m: 'fl' }], N0 = ['', '', 0], w = (n, x, y, s) => { addPop('k_w_' + n, x, y, s || 9, { up: 11, m: 'fl' }); };
  BOOKS.t5 = {
    short: '유산', BIGSAY: /^(md|gm|yh|ng$|kt|dl|h[1-4]$)/, CHP: { 1: 'g1', 2: 'g2', 3: 'g3', 4: 'g4r g4m', 5: 'g5', 6: 'g6' }, TALEQ: { a: '쫓기는 사람을 어떻게 도울까', b: '방울을 어떻게 쓸까' },
    ENDN: { right: ['세 가지 유산', 'k_jogkA', '뭉클한 이야기'], mine: ['호랑이가 메는 가마', 'gama4', '엉뚱한 이야기'], wash: ['호랑이 가죽 꽃가마', 'gamH', '든든한 이야기'], face: ['호랑이 무동 놀이패', 'mdgL', '신나는 이야기'] },
    PATHS: { 'right/right': '세 가지 유산', 'right/mine': '호랑이 무동 놀이패', 'mine/right': '호랑이 가죽 꽃가마', 'mine/mine': '호랑이가 메는 가마' },
    CLUE: {
      right: ['첫눈 오는 날, 셋은 갈림길에서 정말 다시 만났을까?', '3장과 5장에서 무엇을 고르느냐에 따라 갈라진다.', '3장에서도 5장에서도 ‘제대로’를 고른다.'],
      mine: ['세상에서 가장 무거운 가마는 누가 메야 할까?', '3장과 5장에서 무엇을 고르느냐에 따라 갈라진다.', '3장에서도 5장에서도 ‘맘대로’를 고른다.'],
      wash: ['옛날 꽃가마 지붕에는 왜 호랑이 가죽을 덮었을까?', '3장과 5장에서 서로 다르게 골라야 나온다.', '3장에서는 ‘맘대로’, 5장에서는 ‘제대로’를 고른다.'],
      face: ['호랑이 넷이 어깨 위에 올라타는 게 재미있어졌다면?', '3장과 5장에서 서로 다르게 골라야 나온다.', '3장에서는 ‘제대로’, 5장에서는 ‘맘대로’를 고른다.'], bam: CLUE.bam,
    },
    READK: (a, b, M) => ['g1', 'g1n', 'g2', 'g2n', 'g3', 'g3n', 'g3b', ...(M ? ['a_mine', 'g4m', 'gz1'] : ['a_right', 'g4r', 'gz2']), 'g5', 'g5n', 'b_' + b, 'g6', 'p6b', 'p6c', b === 'mine' ? 'gz6m' : 'gz6r'],
    READP: {
      g1: { L: [...H2, ['k_ipyo', 50, 40, 22], ['hn1', 18, 57, 16, { id: 'n1', m: 'sw' }], ['hn2', 50, 59, 15, { id: 'n2', m: 'sw' }], ['hn3', 82, 58, 15, { id: 'n3', m: 'sw' }]], say: N0 },
      g1n: { t: 'v_r_g1n', L: [...H1, ['k_gilr', 62, 62, 20], ['jspR', 74, 55, 14, { id: 'z1', m: 'hop' }], ['jspB', 90, 56, 14, { id: 'z2', f: 1, m: 'hop' }], ['hn3J', 30, 58, 15, { m: 'sw' }], ['kidp', 14, 59, 12, { m: 'hop' }]], say: N0 },
      g2: { L: [...H2, MN, ['k_mudm', 22, 44, 24], ['yeo', 66, 57, 17, { id: 'yo', f: 1, m: 'sw' }], ['hn1O', 38, 59, 14, { id: 'n1', m: 'shiver' }]], say: N0 },
      g2n: { t: 'v_r_g2n', L: [...H1, MN, ['k_bisk', 90, 48, 14], ['ngpT', 62, 57, 20, { id: 'ng', f: 1, m: 'sw' }], ['hn1', 32, 58, 16, { m: 'sw' }], ['kidp', 14, 59, 12, { m: 'sw' }]], say: N0 },
      g3: { L: [...H2, ['k_honjb', 82, 40, 25], ['k_byng', 68, 50, 18], ['hn1', 38, 57, 17, { id: 'n1', m: 'sw' }], ['yhpT', 62, 57, 19, { id: 'yh', f: 1, m: 'sw' }], ['sbuZ', 18, 60, 15]], say: N0 },
      g3n: { t: 'v_r_g3n', L: [...H1, ['k_honjb', 16, 40, 23], ['hn1K', 34, 57, 16, { id: 'n1', m: 'sw' }], ['yhpS', 58, 57, 20, { id: 'yh', f: 1, m: 'shiver' }], ['sbuZ', 84, 59, 15, { id: 'sb' }]], say: N0 },
      g3b: { t: 'v_r_g3b', L: [...H2, MN, ['k_nongj', 22, 56, 17], ['hn2O', 40, 58, 15, { m: 'sw' }], ['asi', 104, 58, 15, { id: 'as', f: 1, m: 'hop' }]], say: N0 },
      a_right: { L: [...H1, MN, ['k_nongO', 50, 57, 23, { id: 'bx' }], ['hn2', 24, 58, 16, { m: 'sw' }], ['asiS', 78, 59, 14, { id: 'as', f: 1, m: 'sw' }]], say: N0 },
      a_mine: { L: [...H1, ['k_nongj', 50, 57, 23, { id: 'bx' }], ['hn2J', 24, 58, 16, { m: 'sw' }], ['asi', 78, 59, 14, { f: 1, m: 'sw' }], ['kidp', 91, 60, 11, { f: 1, m: 'hop' }]], say: N0 },
      g4r: { L: [...H2, MN, ['k_nongP', 30, 57, 22, { id: 'bx' }], ['hn2S', 50, 59, 14, { m: 'sw' }], ['jng', 84, 57, 19, { id: 'jn', f: 1, m: 'hop' }]], say: N0 },
      gz2: { t: 'v_r_g4r', L: [...H1, MN, ['k_nongj', 28, 57, 19], ['hn2', 46, 58, 15, { m: 'sw' }], ['jngB', 76, 60, 24, { id: 'jn' }]], say: N0 },
      g4m: { L: [...H2, ['k_nongF', 40, 57, 25, { id: 'gm' }], ['hn2J', 16, 59, 14, { m: 'sw' }], ['aswJ', 66, 59, 14, { f: 1, m: 'sw' }], ['kidp', 82, 60, 12, { f: 1, m: 'hop' }]], say: N0 },
      gz1: { t: 'v_r_g4m', L: [...H1, MN, ['k_nongF', 28, 57, 22, { id: 'gm' }], ['hn2O', 47, 58, 14, { m: 'sw' }], ['jngB', 76, 60, 24, { id: 'jn' }], ['k_yeopj', 58, 61, 6, { id: 'yp' }]], say: N0 },
      g5: { L: [...H2, MN, ['k_namk', 50, 50, 34], ['hn3O', 50, 51, 12, { id: 'n3', up: 15, m: 'shiver' }], ['hrp1S', 18, 57, 17, { m: 'sw' }], ['hrp4S', 84, 57, 18, { f: 1, m: 'sw' }]], say: N0 },
      g5n: { t: 'v_r_g5n', L: [...H1, MN, ['mdgP', 58, 57, 34, { id: 'md', m: 'sw' }], ['kidp', 20, 59, 13, { m: 'hop' }]], say: N0 },
      b_right: { L: [...W2, ['k_namkS', 40, 50, 33], ['hn3', 40, 51, 13, { id: 'n3', up: 15, m: 'sw' }], ['k_bell', 56, 52, 6, { id: 'bl', up: 16, m: 'sw' }], ['kidp', 78, 59, 13, { f: 1, m: 'hop' }]], say: N0 },
      b_mine: { L: [...W2, ['k_namkS', 26, 50, 32], ['hn3J', 26, 51, 13, { id: 'n3', up: 15, m: 'sw' }], ['hrp1O', 60, 58, 17, { m: 'sw' }], ['hrp2L', 78, 57, 16, { f: 1, m: 'hop' }], ['kidp', 45, 60, 12, { m: 'hop' }]], say: N0 },
      g6: { L: [...W2, ['k_pinS', 92, 34, 17], ['hrp1L', 54, 57, 23, { id: 'h1', m: 'sw' }], ['hn3J', 24, 58, 15, { m: 'hop' }], ['k_bell', 35, 48, 6, { up: 4, m: 'sw' }]], say: N0 },
      p6b: { L: [...W1, ['k_namkS', 24, 50, 33], ['hn3O', 24, 51, 12, { id: 'n3', up: 15, m: 'shiver' }], ['mdgP', 60, 57, 36, { id: 'md', m: 'prowl' }]], say: N0 },
      p6c: { L: [...W1, ['mdgD', 56, 57, 35, { id: 'md', m: 'sw' }], ['hn3J', 20, 59, 15, { m: 'hop' }], ['kidp', 88, 60, 13, { f: 1, m: 'hop' }]], say: N0 },
      gz6r: { t: 'v_r_g6n_r', L: [...W2, ['k_snfl', 20, 24, 3, { up: 12, m: 'fl' }], ['k_snfl', 60, 20, 3, { up: 13, m: 'fl' }], ['k_snfl', 86, 26, 3, { up: 11, m: 'fl' }], ['mdgW', 62, 57, 34, { id: 'md', m: 'shiver' }], ['hn3', 26, 58, 15, { id: 'n3', m: 'sw' }], ['kidp', 10, 60, 12, { m: 'sw' }]], say: N0 },
      gz6m: { t: 'v_r_g6n_m', L: [...W2, ['mdgW', 56, 57, 34, { id: 'md', m: 'shiver' }], ['hn3J', 18, 58, 15, { id: 'n3', m: 'hop' }]], say: N0 },
    },
    READACT: {
      g1: [dayOn, [1.4, () => { dollGo('n1', { x: 8, s: 2, m: 'hop', m2: 'sw' }); dollGo('n3', { x: 93, s: 2, m: 'hop', m2: 'sw' }); }]], g1n: [dayOn, [1.2, () => { snd('popup'); dollGo('z1', { x: 80, s: .9, m: 'hop', m2: 'sw' }); dollGo('z2', { x: 87, s: .9, m: 'hop', m2: 'sw' }); }]],
      g2: [nightOn, [1.2, () => { snd('ttuk'); dollSwap('yo', 'yeoK'); dollPuff(66, 44, '#d8f4e8'); }]], g2n: [nightOn, [1.2, () => { snd('popup'); dollSwap('ng', 'ngpS'); w('펑', 62, 30); dollPuff(62, 48, '#ece4ff'); }]], g3: [dayOn, [1.2, () => { dollSwap('n1', 'hn1K'); w('번쩍', 46, 26); snd('chime'); }]],
      g3n: [dayOn, [1, () => { snd('ttuk'); w('캥', 60, 28); BK.el.classList.add('shake1'); }], [1.9, () => { dollSwap('yh', 'yeoD'); snd('heavy'); addPop('k_hgol', 72, 61, 6, { id: 'hg' }); }], [3.4, () => { dollSwap('sb', 'sbu'); snd('popup'); }]], g3b: [nightOn, [.8, () => dollGo('as', { x: 66, s: 1.6, m: 'hop', m2: 'shiver' })]],
      a_right: [nightOn, [1.4, () => { snd('chest'); dollOut('as'); dollSwap('bx', 'k_nongP'); }]], a_mine: [dayOn, [1.3, () => { snd('luck'); dollSwap('bx', 'k_nongF'); dollPuff(50, 40, '#ffd9e4'); }]],
      g4r: [nightOn, [1.2, () => { snd('chest'); dollSwap('bx', 'k_nongj'); w('쉿', 30, 24, 7); }]], gz2: [nightOn, [1.2, () => snd('hush')]], g4m: [dayOn, [1.2, () => { snd('luck'); dollPuff(40, 40, '#fff0b0'); }]], gz1: [nightOn, [1.4, () => { snd('coin'); dollPuff(58, 58, '#ffe28a'); }]],
      g5: [nightOn, [1.2, () => { snd('growl'); BK.el.classList.add('shake1'); }]], g5n: [nightOn, [1.1, () => { snd('growl_s'); dollSwap('md', 'mdgD'); }]], b_right: [dayOn, [1.2, () => { snd('bell'); w('딸랑딸랑', 72, 22, 11); }]], b_mine: [dayOn, [1.2, () => snd('luck')]],
      g6: [dayOn, [1.1, () => { snd('bell'); w('덩실', 56, 24, 10); }]], p6b: [nightOn, [1.1, () => { snd('growl'); }]], p6c: [dayOn, [1, () => { snd('bell'); w('덩실', 30, 26, 10); }], [2, () => { snd('bell'); w('덩실', 78, 24, 10); }]],
      gz6r: [nightOn, [1.1, () => { snd('heavy'); w('와르르', 60, 22, 12); dollOut('md'); BK.el.classList.add('shake1'); [[44, '1'], [58, '2'], [72, '3'], [86, '4']].forEach(([x, k], i) => addPop('hrp' + k + 'O', x, 58 + i % 2 * 2, 14, { id: 'f' + k })); }], [2.6, () => { for (const k of ['1', '2', '3', '4']) { const e = DOLL('f' + k), c = e && e.querySelector('canvas'); if (c) { c.style.transition = 'rotate .7s,opacity 1.4s'; c.style.rotate = '90deg'; c.style.opacity = .75; } } snd('hush'); dollSwap('n3', 'hn3S'); }]],
      gz6m: [dayOn, [1.1, () => { snd('heavy'); w('와르르', 56, 22, 12); dollOut('md'); [[40, '4'], [54, '2'], [68, '3'], [84, '1']].forEach(([x, k], i) => addPop('hrp' + k + 'L', x, 58 + i % 2 * 2, 14, { id: 'f' + k, m: 'sw' })); for (const x of [36, 48, 62, 76, 88]) addPop('nakP', x, 61, 4, {}); }], [2.4, () => snd('luck')]],
    },
    ENDACT: {
      right: [
        [dayOn, [.7, () => dollGo('n1', { x: 36, s: 2, m: 'hop', m2: 'sw' })], [3, () => { dollSwap('n1', 'hn1J'); snd('popup'); dollSay('n1', 'v_n_r1'); }], [5.4, () => { sayOff('n1'); dol5('A'); addPop('k_yeopj', 24, 61, 6, { id: 'yp' }); snd('coin'); }]],
        [dayOn, [.7, () => { dollGo('n2', { x: 64, s: 1.8, m: 'hop', m2: 'sw' }); dollGo('as', { x: 79, s: 2, m: 'hop', m2: 'sw' }); }], [2.8, () => { snd('popup'); dollSay('n2', 'v_n_r2'); }], [4.8, () => { sayOff('n2'); snd('popup'); dollSay('n1', 'v_n_r2b'); }], [7, () => { sayOff('n1'); dol5(2); }]],
        [nightOn, [1.4, () => { snd('popup'); dollSay('n1', 'v_n_r3'); }], [3.8, () => { sayOff('n1'); snd('popup'); dollSay('n2', 'v_n_r3b'); }], [6.6, () => { sayOff('n2'); snd('bell'); addPop('hn3', 95, 32, 6, { id: 'n3', m: 'hop' }); }], [7.1, () => { dollSay('n3', 'v_n_r3c'); }], [7.8, () => { snd('bell'); dollSwap('n1', 'hn1O'); dollSwap('n2', 'hn2O'); }]],
        [nightOn, [.6, () => { snd('bell'); dollGo('n3', { x: 70, s: 1.5, m: 'hop', m2: 'hop' }); }], [2.2, () => { snd('popup'); dollSay('n3', 'v_n_r4'); dollSwap('n2', 'hn2J'); }], [4.6, () => { sayOff('n3'); snd('popup'); dollSay('n1', 'v_n_r4b'); }], [6.6, () => { sayOff('n1'); dollSwap('n1', 'hn1J'); dollGo('n1', { x: 34, s: .9, m: 'hop', m2: 'sw' }); dollGo('n2', { x: 21, s: .9, m: 'hop', m2: 'sw' }); dollGo('n3', { x: 65, s: .9, m: 'hop', m2: 'sw' }); }], [7.6, () => { dol5('C'); snd('chime'); }], [9.2, () => { dollGo('kd', { x: 79, s: .8, m: 'hop', m2: 'sw' }); }], [10.2, () => { dol5(3); dollSwap('kd', 'kidpj'); }]],
        [dayOn, [1.4, () => { for (const i of [1, 2, 3]) dollSwap('n' + i, 'hn' + i + 'B'); snd('hush'); }], [2.4, () => { snd('popup'); dollSay('n1', 'v_n_r5'); }], [4.8, () => { sayOff('n1'); addPop('k_bell', 90, 61, 5, { id: 'bl', up: 1 }); snd('bell'); }]],
        [dayOn, [1, () => { snd('wish'); dollGo('j1', { x: 38, y: 56, up: 1.5, s: 1.5, m: '', m2: '' }); dollGo('j2', { x: 38, y: 56, up: 1.5, s: 1.5, m: '', m2: '' }); dollGo('j3', { x: 38, y: 56, up: 1.5, s: 1.5, m: '', m2: '' }); }], [2.7, () => { snd('chime'); dollPuff(38, 36, '#fff2c8'); for (const i of [1, 2, 3]) dollOut('j' + i); addPop('k_jogkA', 38, 56, 27, { id: 'ja', up: 1.5 }); BK.el.classList.add('shake1'); }], [4, () => { dollSwap('kd', 'kidpj'); dollSay('kd', 'v_n_r6'); snd('popup'); }], [6.4, () => { sayOff('kd'); addPop('hn3J', 70, 60, 13, { id: 'n3', m: 'hop' }); }], [6.9, () => { snd('bell'); dollSay('n3', 'v_n_r6b'); }]]],
      face: [
        [dayOn, [.6, () => { dollGo('n3', { x: 43, s: 1.7, m: 'hop', m2: 'sw' }); all5(['h1', 'h2', 'h3', 'h4'], 62, 11.5, 1.8); }], [2.6, () => { snd('growl_s'); dollSay('n2', 'v_n_f1'); }], [4.6, () => { sayOff('n2'); snd('popup'); dollSay('n3', 'v_n_f1b'); }]],
        [dayOn, [1.2, () => { snd('popup'); dollSay('n1', 'v_n_f2'); }], [3.4, () => { sayOff('n1'); snd('ttuk'); dollPuff(79, 46, '#ece4ff'); w('펑', 82, 28, 8); dollSwap('yo', 'ngpS'); }], [4.8, () => { snd('dash'); w('꽥', 92, 34, 7); dollGo('yo', { x: 120, s: 1, m: 'hop' }); }]],
        [nightOn, [.9, () => { snd('bell'); saySky('md', 'v_n_f3', 92); }], [3.2, () => { sayOff('md'); snd('growl_s'); addPop('k_none4', 63, 58, 9, { id: 'b4' }); dollSay('b4', 'v_n_f3b'); }], [5.4, () => { sayOff('b4'); snd('bell'); w('덩실', 36, 9, 8); w('덩실', 65, 9, 8); dollSay('n3', 'v_home_face'); }]]],
      wash: [
        [dayOn, [1.2, () => { snd('popup'); dollSay('as', 'v_n_w1'); }], [3.2, () => { snd('luck'); dollPuff(58, 42, '#ffd9e4'); }]],
        [dayOn, [1.2, () => { snd('popup'); dollSay('n3', 'v_n_w2'); }], [3, () => { snd('throw'); dollGo('hg', { x: 52, y: 56, up: 17, s: .8, m: '' }); }], [4, () => { snd('plop'); dollOut('hg'); dollSwap('gm', 'gamH'); dollPuff(52, 34, '#ffe2b0'); }]],
        [dayOn, [1.1, () => { snd('popup'); dollSay('sb', 'v_n_w3'); }], [3.2, () => { sayOff('sb'); snd('popup'); dollSay('n2', 'v_home_wash'); }], [5, () => { snd('luck'); dollGo('gm', { up: 2, s: .5, m: 'hop', m2: 'sw' }); }]]],
      mine: [
        [dayOn, [1, () => { snd('popup'); dollSay('n3', 'v_n_m1'); }], ...[1, 2, 3, 4].map(i => [1.2 + i * .4, () => { snd('ttuk'); const e = DOLL('h' + i), c = e && e.querySelector('canvas'); if (c) { c.className = ''; c.offsetWidth; c.className = 'hop'; } }]), [3.6, () => { dollSwap('n2', 'hn2J'); snd('luck'); }]],
        [dayOn, [1, () => { snd('growl_s'); addPop('k_none4', 37, 58, 12, { id: 'b1' }); dollSay('b1', 'v_n_m2'); }], [3, () => { sayOff('b1'); snd('bell'); w('딸랑딸랑', 18, 26, 10); }], [3.6, () => { snd('bell'); w('덩실', 82, 24, 9); dollGo('gm', { up: 3, s: .6, m: 'hop', m2: 'hop' }); dollSay('gm', 'v_n_m2b', 88); }]],
        [dayOn, [1.1, () => { snd('popup'); dollSay('n2', 'v_n_m3'); }], [3.2, () => { sayOff('n2'); snd('bell'); dollSay('gm', 'v_home_mine', 88); }]]],
    },
  };
}
// ── 꿈나라의 자리: [열쇠, 그림, 가로, 세로(발), 크기, 몸짓]
const DCAST5 = {
  right: [['x', 'k_dols3', 14, 50, 15, ''], ['n1', 'hn1J', 31, 50, 16, 'sw'], ['n2', 'hn2J', 48, 50, 16, 'sw'], ['n3', 'hn3J', 65, 51, 15, 'hop'], ['me', 'ME', 83, 51, 13, 'sw']],
  face: [['md', 'mdgL', 26, 50, 32, 'sw'], ['n3', 'hn3J', 47, 51, 15, 'hop'], ['n1', 'hn1J', 65, 50, 15, 'sw'], ['me', 'ME', 84, 51, 13, 'sw']],
  wash: [['gm', 'gamH', 24, 50, 25, 'sw'], ['n2', 'hn2J', 45, 50, 16, 'sw'], ['as', 'aswJ', 62, 50, 15, 'sw'], ['me', 'ME', 82, 51, 13, 'sw']],
  mine: [['gm', 'gama4', 30, 51, 33, 'hop'], ['n2', 'hn2', 54, 50, 15, 'sw'], ['n3', 'hn3J', 69, 51, 14, 'hop'], ['me', 'ME', 85, 51, 13, 'sw']],
  hid: [...[[8, 20], [22, 33], [36, 14], [49, 27], [63, 12], [77, 30], [91, 19]].map(([x, y], i) => ['fk' + i, 'k_snfl', x, y, 2.6 + i % 3 * .5, 'snw']), ['x', 'k_ipyo', 50, 38, 15, ''], ['md5', 'k_mdbP', 56, 46.5, 9, 'fl'], ['s5', 'k_dolL', 57, 54.5, 3.6, ''], ['n1', 'hn1J', 10, 46, 14, 'sw'], ['n2', 'hn2J', 22, 45, 14, 'sw'], ['as', 'aswJ', 33, 45, 13, 'sw'], ['h1', 'hrp1L', 66, 45, 14, 'sw'], ['h4', 'hrp4L', 78, 45, 14, 'sw'], ['n3', 'hn3J', 90, 46, 14, 'hop'], ['me', 'ME', 24, 53.5, 12, 'sw'], ['tb', 'k_dols3', 44, 53, 15, ''], ['who', 'whoP', 67, 52, 8, 'wait']],
};

// ── 보스 이름 옆의 둥근 얼굴
Object.assign(RIGF, { jips: ['jips', { skin: 'r' }, 60, 100, 380, '#9a7a3a'], neog: ['neog', { skin: 'n' }, 96, 110, 320, '#7a5a3c'], yeoh: ['yeoh', { skin: 't3', face: 's' }, 100, 40, 320, '#b0603a'], dung: ['dung', { skin: 'on' }, 90, 60, 330, '#a8434a'], hor1: ['hor', { skin: 'h1', face: 's' }, 96, 40, 320, '#5a7a9a'], hor2: ['hor', { skin: 'h2', face: 's' }, 96, 40, 320, '#8a8a5a'], hor3: ['hor', { skin: 'h3', face: 's' }, 96, 40, 320, '#5a7a6a'], hor4: ['hor', { skin: 'h4', face: 's' }, 96, 40, 320, '#8a5a3a'], mudong: ['hor', { skin: 'h4', face: 's' }, 96, 40, 320, '#4a5f8a'] });

// ── 설명서에 더하는 것
const GMEET5 = { gil: 'gil5', kko: 'kko5', kko3: 'kko5', kkm: 'kkm5', run: 'run5', mot: 'mot5', b0: 'dan5', b1: 'rol5', b2: 'dan5' };
{
  const G0 = Object.assign({}, GCAT); for (const k in G0) delete GCAT[k]; for (const k in G0) { GCAT[k] = G0[k]; if (k === 'tale4') GCAT.tale5 = '「세 가지 유산」에서'; }
  const N = [['gil5', 'tale5', '길 그리기', 't:gilr', ['fst', 'v_h_gil1', 't5'], '1장'], ['kko5', 'tale5', '꼬리 밟기', 't:ngtl', ['fst', 'v_h_kko1', 't5'], '2장, 3장'], ['kkm5', 'tale5', '꼼짝 않기', 't:nongj', ['snd5', 'v_h_kkm1', 't5'], '4장 농짝'], ['run5', 'tale5', '멈추지 않기', 't:sran', ['snd5', 'v_h_run1', 't5'], '4장 꽃가마'], ['mot5', 'tale5', '모았다가 쏙', 'p:hrp4', ['thd', 'v_h_mot1', 't5'], '5장'], ['dan5', 'tale5', '따라 춤추기', 'p:hrp1L', ['thd', 'v_h_b01', 't5'], '6장'], ['rol5', 'tale5', '굴러가는 방울', 't:bell', ['thd', 'v_h_b11', 't5'], '6장'], ['why5', 'tale5', '호랑이의 까닭', 'p:hrp4S', null, '6장, 마지막 싸움 앞'],
    ...['solb', 'bams', 'alb', 'yeob', 'sal1', 'sal2', 'sal3', 'sirk', 'chor', 'yukm', 'buon', 'nund'].map(k => [k, 'foe', '', 'f:' + k])];
  for (const g of N) { GI[g[0]] = g; if (g[1] === 'foe') GUIDE.splice(GUIDE.findIndex(q => q[0].startsWith('r_')), 0, g); else GUIDE.push(g); }
}

// 꿈나라의 숨은 결말: 넷째 줄(눈길 끝의 발소리)에서 얼굴 없는 아이가 걸어와 남은 돌을 맨 위에 얹는다
const DACT5 = { hid: { 4: () => { const Q = k => BK.el.querySelector(`[data-a=${k}]`), w = Q('who'); w.classList.remove('wait'); w.classList.add('come'); SND.play('popup'); later(() => { const t = Q('tb'), s = Q('s5'); if (!t || !s) return; s.style.visibility = 'hidden'; t.replaceChildren(paper('k_dolsD')); t.classList.add('spk'); SND.play('chime'); }, 2300); } } };
