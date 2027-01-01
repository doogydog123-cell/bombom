// 여섯째 편 「심청」의 책 화면: 그림 올리기, 가르치기, 책 속 그림, 고르기 카드, 여는 책, 결말, 몸짓. book5.js 다음에 불러온다
// 그림 칸은 248개뿐이라 장마다 그 장의 그림만 조금씩 올린다
const ART6 = (re, L) => Object.keys(ARTF).filter(n => re.test(n)).concat(L.split(' ')).filter(n => ARTF[n]), WARM6 = {
  v1: ART6(/^((f_)?(a6|b6|mgi)_?|f_(a6|b6|mgi)[A-Z]?|(chg|sim|mnk)[A-Z]?|smh)$/, 'v6gum v6ice v6beo v6mae v6ring v6hwa v6bap v6nan hut w_풍덩 w_쩍 w_톡톡'), v2: ART6(/^((f_)?(c6|d6|jd)_?|f_(c6|d6|jd)[A-Z]?|(chg|sim|bsr|jsb)[A-Z]?)$/, 'v6ssum v6ssub v6bae v6bap v6dot v6nan v6jim v6hwa w_찍찍 w_꿀꺽 w_와장창'),
  v3: ART6(/^((f_)?(e6|h6|iw)_?|f_(e6|h6|iw)[A-Z]?|(chg|bsr|yng|gwk)[A-Z]?)$/, 'v6bae v6dot v6dotX v6nan v6jim v6hwa v6big v6buk v6fish v6mul v6bub v6ygg v6san v6sanB v6mi v6ring w_풍덩 w_쏴아 w_우르릉 w_둥 w_와장창'), v4r: ART6(/^((f_)?(i6|j6|on)_?|onarm|f_(i6|j6|on)[A-Z]?|(chg|chv|chq|yng|gwk|bsr|img)[A-Z]?)$/, 'v6gidS v6ygg v6san v6sanB v6mi v6jog v6bub v6yonB v6yon v6yonG v6fish v6mul v6tear v6top v6ptl v6hwa v6gung w_꼬였다 w_사각'),
  v4m: ART6(/^((f_)?(i6|j6|e6|tk)_?|f_(i6|j6|e6|tk)[A-Z]?|(chg|chv|chq|yng|gwk|img)[A-Z]?)$/, 'v6goh v6gohJ v6gohO v6got v6gor v6hol v6gdg v6bub v6tdk v6hwa v6seom v6gung w_딸꾹 w_붕 w_꾸욱'), v5: ART6(/^((f_)?(k6|b6|d6|bo)_?|bokn|f_(k6|b6|d6|bo)[A-Z]?|(sim|smt|smh|simD|ppd|hwb|tsu|chq|img)[A-Z]?|sgn(\d[J]?|L))$/, 'v6bang v6jum v6rope v6gung v6sang v6dng v6hwa pine tree reeds w_스르륵 w_둥 w_톡톡'),
  v6: ART6(/^((f_)?(e6|h6|iw)_?|f_(e6|h6|iw)[A-Z]?|(smt|smy|chv|chq|hwb|bsr|yng|img)[A-Z]?|sgnL)$/, 'v6gung v6sang v6dng v6buk v6gidG v6gdg v6bub v6goh v6gohJ v6gohO v6hwa v6big v6yonB v6yon v6top v6ptl v6tear v6ring w_둥 w_쏴아 w_꼬였다 w_붕 w_와락 w_풍덩'),
}, TALEART6 = WARM6.v1;
{
  const t0 = TALEX.t6.tick, NX = { v1: 'v2', v2: 'v3', v3: '', v4r: 'v5', v4m: 'v5', v5: 'v6' }; TALEX.t6.wq6 = null; TALEX.t6.wd6 = null;
  TALEX.t6.tick = function (dt, h) {
    const P = TL.P && TL.P.id, D = TL.wd6 = TL.wd6 || { v1: 1 }, Q = TL.wq6 = TL.wq6 || []; for (const k of [P, TL.k > .82 ? NX[P] || (P === 'v3' && TL.path && TL.path.a ? 'v4' + (TL.path.a === 'mine' ? 'm' : 'r') : '') : '']) if (k && WARM6[k] && !D[k]) { D[k] = 1; Q.push(...WARM6[k]); }
    for (let n = 0; Q.length && n < 2;) { const a = Q.shift(); if (LAYER[a] === undefined) { fetchArt(a); n++; } } return t0.call(TL, dt, h);
  };
}
TALEX.t6.TEACH = k => {
  const T = { gwi: ['v6ring', '깜깜해도 소리는 보인다. 하얀 원이 부글거리는 자리에 서 있자'], ssm: ['v6ssum', '쌀섬 뒤에 붙어 달리면 데굴데굴 굴러간다. 쥐 대감에게 밀자'], bae: ['v6bae', '배가 기울기 전에 들리는 쪽 난간으로 달려가 버티자'], kko: ['v6gidS', '팔이 내 뒤를 따라온다. 빛나는 기둥 사이를 이리저리 누비자'], mgd: ['v6gdg', '부글거리는 자리에 서면 하늘로 뜬다. 떠서 머리 위로 가자'], mae: ['bokn', '매듭 끝을 밟고 반대쪽으로 달리자. 한 겹씩 풀린다'], b0: TL.path && TL.path.a === 'mine' ? ['v6gdg', '물기둥을 타고 떠서 인당수 머리 위로 내려오자'] : ['v6gidG', '긴 팔을 끌고 붉은 기둥 사이를 누비자. 꼬이면 틈이 난다'], b1: ['v6buk', '북소리가 나는 쪽을 보자. 하얀 원이 뜬 데서 몰려온다'], b2: ['v6yonB', '때리지 말고, 밀려오면 물러서고 빠지면 따라가자'] }[k];
  if (T) return hint([ico2(T[0], 34), ' ' + T[1]], 6.5);
};

// ── 물빛 저고리와 연잎 모자
const lotusHat = (g, x, y, w) => {
  const s = w / 104; g.save(); g.translate(x, y); g.scale(s, s); P(g, 'M-116 10 C-120 -40 -66 -84 2 -86 C70 -84 122 -40 116 8 C104 26 88 10 72 18 C56 32 36 12 18 20 C2 32 -18 12 -36 20 C-54 32 -72 10 -88 20 C-100 26 -112 22 -116 10Z', '#6fbf83', 9); for (const [a, b] of [[-84, 4], [-44, 12], [2, 14], [46, 12], [86, 2]]) L(g, [[1, -72], [a, b]], '#4a9466', 5); L(g, [[1, -84], [10, -108]], INK, 13); L(g, [[1, -84], [10, -108]], '#6fbf83', 6);
  E(g, -52, -22, 11, 8, '#e6fbff', 4); g.translate(62, -28); g.scale(.42, .42); for (const q of [-1.1, 1.1, -.55, .55, 0]) { g.save(); g.rotate(q); P(g, 'M0 6 C-26 -26 -22 -66 0 -88 C22 -66 26 -26 0 6Z', '#fff6fa', 9); g.restore(); } E(g, 0, -6, 18, 12, '#f6cf4a', 7); g.restore();
};
CLOTHES.mul = { ch_dress: ['#3f86b4', '#bfe6ea', '#ff9ab0', 6], sl: ['#bfe6ea', '#e8fbfb'] };
const mulDress = (g, D) => { const d = 'M214 318 C196 350 176 410 164 440 C210 462 308 462 350 440 C338 410 318 350 300 318Z'; P(g, d, D[1]); clipIn(g, d, () => { P(g, 'M140 366 C210 380 300 380 370 364 L370 470 L140 470Z', D[0], 7); for (const [y, c] of [[404, '#6fb4d4'], [428, '#d6f2f6']]) P(g, `M140 ${y} Q158 ${y - 13} 176 ${y} T212 ${y} T248 ${y} T284 ${y} T320 ${y} T356 ${y} T392 ${y}`, null, 7, c); E(g, 206, 388, 6, 6, '#e8fbfb', 0); E(g, 306, 390, 5, 5, '#e8fbfb', 0); }); P(g, d, null); P(g, 'M226 318 L258 352 L290 318', null, 8, '#ffffff'); P(g, 'M250 350 C232 344 222 356 230 366 C240 372 250 364 257 358 C264 366 276 372 286 364 C292 352 278 344 262 350Z', D[2], 5); L(g, [[254, 362], [246, 394]], D[2], 9); L(g, [[262, 362], [272, 396]], D[2], 9); };
function mulGirl() {
  const T = {}; adult('tq', { hair: '#4a5590', hair2: '#38406e', tip: '#7f8fd8', shine: '#8493d6', robe: '#bfe6ea', robeD: '#8cc6d2', inner: '#3f86b4', sash: '#ff9ab0', trim: '#ffffff', eye: '#8fa4ff', eyeD: '#39326b' }); for (const n of GIC) T[n] = ARTF['tq_' + n.slice(3)][1]; for (const n of Object.keys(ARTF)) if (n.startsWith('tq_')) { delete ART[n]; delete ARTF[n]; delete BOX[n]; }
  const sk = T.gi_skirt; T.gi_skirt = g => { sk(g); for (const [y, c] of [[404, '#3f86b4'], [430, '#e8fbfb']]) P(g, `M168 ${y} Q188 ${y - 15} 208 ${y} T248 ${y} T288 ${y} T328 ${y}`, null, 7, c); }; return T;
}
LAZYP.kidm = g => { pile(g, kidParts(clothArt('mul'))); lotusHat(g, 262, 112, 104); }; LAZYP.kidmj = g => { pile(g, kidParts(clothArt('mul'), 'ch_fj')); lotusHat(g, 262, 112, 104); };

// ── 책 속에 서는 종이 그림
{
  const R = (n, rig, o) => LAZYP[n] = g => g.drawImage(rigPic(rig, o), 0, 0), small = (g, n, x, y, s, r, f) => { g.save(); g.translate(x, y); g.rotate(r || 0); g.scale(s * (f || 1), s); g.translate(-256, -256); PAPER[n] ? g.drawImage(PAPER[n], 0, 0) : ARTF[n] ? ARTF[n][1](g) : g.drawImage(paper(n), 0, 0, 512, 512); g.restore(); };
  for (const n of ['v6fish', 'v6mul', 'v6goh', 'v6gohJ', 'v6gohO', 'v6gor', 'v6goj', 'v6ssum', 'v6ssub', 'v6bap', 'v6yonB', 'v6yon', 'v6yonG', 'v6top', 'v6ptl', 'v6san', 'v6sanB', 'v6gidS', 'v6gidG', 'v6gdg', 'v6gum', 'v6bae', 'v6gung', 'v6ygg', 'v6jum', 'v6bang', 'v6sang', 'v6buk', 'v6dng', 'v6mae', 'v6mi', 'v6beo', 'v6nan', 'v6big', 'v6ring', 'v6tear', 'v6so', 'v6ice', 'bokn', 'w_풍덩', 'w_쩍', 'w_톡톡', 'w_딸꾹', 'w_와장창', 'w_둥', 'w_쏴아', 'w_딸랑', 'w_스르륵', 'w_꼬였다', 'w_찍찍', 'w_번짝', 'bookN', 'w_우르릉', 'w_붕', 'w_와락', 'w_사각']) if (ARTF[n]) LAZYP['k_' + n] = g => pile(g, [n]);
  R('mgp6', 'megi', { skin: '', face: 's' }); R('jdp6', 'jwid', { skin: '' }); R('mup6', 'indg', { skin: 'w' }); R('onp6', 'muno', {}); R('tkp6', 'ttag', { skin: '' }); R('btp6', 'boty', { skin: 'l3' }); R('idp6', 'indg', { skin: 'f' }); R('idpS', 'indg', { skin: 'f', face: 's' }); R('idpJ', 'indg', { skin: 'g', face: 'l' });
  // 새까만 마지막 그림과, 그 속에 있던 그림(웃는 얼굴 둘)
  const frame = (g, f) => { P(g, 'M52 84 L460 70 L468 432 L44 444Z', '#fff8e6', 12); f(); P(g, 'M52 84 L460 70 L468 432 L44 444Z', null, 7, '#3a2433'); };
  LAZYP.blk6 = g => frame(g, () => { const d = 'M74 106 L440 94 L446 412 L68 422Z'; P(g, d, '#15111f', 0); clipIn(g, d, () => { for (let i = 0; i < 11; i++) { let d = `M${20 + i * 40} 80`; for (let j = 1; j < 9; j++) d += ` L${20 + i * 40 + (j % 2 ? 74 : -40) + (i * 13 + j * 7) % 17} ${80 + j * 45}`; P(g, d, null, 7 + i % 3 * 3, i % 2 ? '#1f1932' : '#0b0812'); } }); });
  LAZYP.two6 = g => frame(g, () => { const d = 'M74 106 L440 94 L446 412 L68 422Z'; P(g, d, lin(g, 0, 96, 0, 420, '#ffe6b0', '#ffd0a0', '#f6a890'), 0); clipIn(g, d, () => { for (const [x, y, c] of [[104, 136, '#ffd35c'], [410, 128, '#ff9a6a']]) { E(g, x, y, 26, 30, c, 7); L(g, [[x, y - 30], [x, 80]], INK, 5); } small(g, 'smyJ', 178, 344, .86); small(g, 'chqJ', 346, 356, .82); }); });
  // 두 손으로 얼굴을 만지는 자리: 아버지 손이 딸의 두 볼에 닿는다
  LAZYP.fac6 = g => { small(g, 'smt', 128, 276, .92); small(g, 'chvJ', 352, 292, .88); for (const [d, x, y] of [['M168 322 C214 334 256 306 290 268', 296, 260], ['M176 350 C250 372 352 356 394 274', 396, 262]]) { P(g, d, null, 34); P(g, d, null, 21, '#7cbcb4'); E(g, x, y, 20, 19, '#ffe0c4', 7); } };
  LAZYP.ddo6 = g => { E(g, 256, 440, 128, 42, '#8a5f38', 11); E(g, 256, 376, 98, 40, '#9a6d42', 11); E(g, 256, 318, 66, 34, '#8a5f38', 11); P(g, 'M210 300 C214 256 262 250 268 214 C300 246 306 282 296 306Z', '#9a6d42', 10); for (const x of [120, 392]) P(g, `M${x} 330 C${x - 22} 300 ${x + 22} 280 ${x} 244`, null, 9, '#cfe0a0'); };
  // 고르기 카드 넷: 연꽃, 고래, 잔치 자리, 담 밑
  LAZYP.c6_ar = g => { small(g, 'v6yonG', 256, 270, 1); small(g, 'gwkJ', 92, 372, .5); }; LAZYP.c6_am = g => { small(g, 'v6goh', 264, 280, .92); small(g, 'chgJ', 86, 396, .46); small(g, 'w_딸꾹', 402, 84, .4); };
  LAZYP.c6_br = g => { small(g, 'v6gung', 300, 214, .8); small(g, 'v6sang', 326, 392, .6); small(g, 'smt', 110, 330, .68); }; LAZYP.c6_bm = g => { P(g, 'M10 250 L502 236 L502 420 L10 430Z', '#c9a888', 11); for (let i = 0; i < 6; i++) L(g, [[40 + i * 84, 262], [34 + i * 84, 416]], '#a98768', 6); P(g, 'M-6 214 L518 200 L518 246 L-6 258Z', '#46507e', 10); small(g, 'smt', 214, 350, .74); small(g, 'chq', 420, 158, .46); };
  // 담벼락
  LAZYP.wal6 = g => { P(g, 'M20 268 L492 268 L492 500 L20 500Z', '#d2b294', 11); for (let i = 0; i < 4; i++) for (let j = 0; j < 7; j++) P(g, `M${34 + j * 66 + i % 2 * 26} ${290 + i * 52} h44 v30 h-44Z`, '#b9977a', 5, '#8f7058'); P(g, 'M4 220 L508 220 L508 276 L4 276Z', '#46507e', 11); for (let i = 0; i < 9; i++) E(g, 34 + i * 56, 274, 18, 14, '#5f6a9e', 7); };
}

// ── 눈 감은 장면: 그림은 까만 종이가 되고 하얀 테두리만 남는다. see6 은 하나씩 제 색을 되찾게 한다
const blind6 = [0, () => { BK.el.classList.remove('nightb'); BK.el.classList.add('blind'); }], seeAll6 = [0, () => BK.el.classList.remove('blind')], ring6 = (x, y, w) => { snd('ttuk'); const e = h('i', { cls: 'rng6', css: `left:${x}%;top:${y}%;--w:${w || 13}em` }); BK.pops.append(e); setTimeout(() => e.remove(), 1500); }, see6 = (...L) => { for (const id of L) { const e = DOLL(id); if (e) e.classList.add('see'); } }, hue6 = (x, y, c, w) => { snd('chime'); BK.pops.prepend(h('i', { cls: 'hue6', css: `left:${x}%;top:${y}%;--c:${c};--w:${w || 60}em` })); };

// ── 여섯째 편의 책장
{
  const H2 = [['hills', 20, 6, 32], ['hills', 82, 4, 36, { f: 1 }]], H1 = [['hills', 50, 4, 42]], MN = ['pmoon', 84, 18, 9, { up: 12, m: 'fl' }], GU = [['k_v6gung', 50, 38, 38]], DG = [['k_v6dng', 10, 46, 20, { id: 'd1' }], ['k_v6dng', 91, 46, 20, { id: 'd2' }]];
  Object.assign(SPREAD, {
    t6_book: [
      [...H2, ['k_v6mae', 12, 36, 20], ['hut', 82, 38, 25], ['sim', 46, 57, 20, { id: 'si', m: 'sw' }]],
      [...H1, ['hut', 86, 36, 20], ['gwkZ', 34, 57, 24, { id: 'gw' }], ['simK', 66, 57, 19, { id: 'si', f: 1, m: 'sw' }]],
      [...H2, ['hut', 84, 38, 25], ['k_v6mae', 10, 34, 18], ['simb', 32, 57, 19, { id: 'si', m: 'sw' }], ['jsb', 66, 57, 18, { id: 'js', f: 1, m: 'sw' }]],
      [...H1, ['hut', 12, 36, 20], ['simK', 25, 57, 18, { id: 'si', m: 'sw' }], ['chgT', 47, 58, 16, { id: 'ch', m: 'sw' }]]],
    t6_end_right: [
      [...GU, ...DG, ['smt', 62, 57, 20, { id: 'si', m: 'sw' }], ['chq', -10, 58, 18, { id: 'ch' }]],
      [...GU, ...DG, ['smt', 62, 57, 21, { id: 'si', m: 'sw' }], ['chq', 38, 58, 19, { id: 'ch' }]],
      [...GU, ...DG, ['smt', 78, 58, 21, { id: 'si' }], ['chq', 43, 60, 27, { id: 'ch' }]],
      [...GU, ['sgn0', 10, 57, 15, { id: 'p0' }], ['sgn2', 25, 58, 15, { id: 'p2' }], ['sgn6', 40, 57, 15, { id: 'p6' }], ['sgn4', 55, 58, 15, { id: 'p4' }], ['hwb', 82, 58, 18, { id: 'hw', m: 'sw' }]],
      [...GU, ...DG, ['k_v6sang', 50, 60, 20], ['smy', 26, 57, 19, { id: 'si', m: 'sw' }], ['chqJ', 74, 58, 18, { id: 'ch', f: 1, m: 'sw' }]],
      [...H1, MN, ['blk6', 50, 50, 25, { id: 'bk', up: 3 }], ['smyJ', 17, 57, 18, { id: 'si', m: 'sw' }], ['chvJ', 83, 58, 17, { id: 'ch', f: 1, m: 'sw' }]]],
    t6_end_face: [
      [...H1, MN, ['wal6', 50, 50, 46], ['smt', 66, 59, 18, { id: 'si', m: 'sw' }], ['chv', -10, 60, 16, { id: 'ch', m: 'hop' }]],
      [...H1, MN, ['wal6', 50, 44, 44], ['fac6', 50, 60, 30, { id: 'fc', m: 'sw' }]],
      [...H2, ['hut', 80, 40, 27], ['k_v6mae', 11, 36, 20], ['smtJ', 32, 58, 18, { id: 'si', m: 'sw' }], ['chvJ', 55, 59, 17, { id: 'ch', f: 1, m: 'sw' }], ['k_v6bap', 43, 62, 6]]],
    t6_end_wash: [
      [...H1, ['k_v6gung', 14, 36, 24], ['k_v6goh', 68, 56, 32, { id: 'go', m: 'sw' }], ['smy', 26, 58, 18, { id: 'si', m: 'shiver' }], ['chqJ', 44, 60, 13, { id: 'ch', m: 'sw' }]],
      [...H2, ['v6gor', 32, 56, 32, { id: 'go', m: 'sw' }], ['smy', 25, 56.500, 13, { id: 'si', up: 16.5, m: 'sw' }], ['chvJ', 37, 56.500, 12, { id: 'ch', up: 16.5, m: 'sw' }], ['k_v6so', 70, 57, 17, { id: 'so', m: 'sw' }], ['ddo6', 91, 60, 8, { id: 'dd' }]],
      [...H2, ['psun', 74, 26, 14, { id: 'sn', up: 6, m: 'fl' }], ['k_v6mae', 9, 34, 18], ['smyJ', 34, 58, 19, { id: 'si', m: 'sw' }], ['chvJ', 54, 59, 17, { id: 'ch', m: 'sw' }]]],
    t6_end_mine: [
      [...H1, MN, ['wal6', 18, 44, 30], ['smt', 20, 59, 17, { id: 'si', m: 'sw' }], ['chv', 35, 60, 15, { id: 'ch', m: 'sw' }], ['k_v6goh', 74, 57, 30, { id: 'go', m: 'sw' }]],
      [...H1, ['v6goj', 62, 56, 34, { id: 'go', m: 'sw' }], ['idpJ', 20, 57, 24, { id: 'id', m: 'sw' }]],
      [...H2, ['v6goj', 54, 54, 40, { id: 'go', m: 'sw' }], ['smtJ', 17, 59, 16, { id: 'si', m: 'sw' }], ['chvJ', 87, 60, 15, { id: 'ch', f: 1, m: 'sw' }]]],
  });
}
// ── 여는 책의 몸짓: 갓난 청이를 안고, 자란 청이가 밥상을 차린다. 마지막 그림만 새까맣다
const OPEN6 = [
  [dayOn, [1.4, () => ring6(52, 57, 9)], [2.4, () => ring6(52, 57, 9)], [2.5, () => dollGo('si', { x: 54, s: 1.8, m: 'sw', m2: 'sw' })], [3.6, () => ring6(60, 57, 9)]],
  [nightOn, [1.2, () => { snd('popup'); dollSay('gw', 'v_in1'); }], [4.2, () => { sayOff('gw'); snd('popup'); dollSay('si', 'v_in2'); }], [6.4, () => { snd('hush'); for (const [x, i] of [[26, 0], [40, 1], [54, 2]]) addPop('k_v6ptl', x, 34 + i * 4, 3, { up: 10, m: 'fl' }); }]],
  [dayOn, [1.2, () => { snd('popup'); dollSay('si', 'v_in3'); }], [3.8, () => { sayOff('si'); snd('popup'); dollSay('js', 'v_in4'); dollGo('js', { x: 55, s: 1.2, m: 'hop', m2: 'sw' }); }]],
  [dayOn, [1, () => { snd('popup'); dollSay('ch', 'v_in5'); }], [3.4, () => { sayOff('ch'); snd('popup'); dollSwap('si', 'simJ'); dollSay('si', 'v_in6'); }], [6, () => { sayOff('si'); snd('slam'); addPop('blk6', 81, 57, 21, { id: 'bk' }); BK.el.classList.add('shake1'); }], [7.2, () => audSay('k', LN('t6_v_in7')[0])], [9.6, () => { audSay('k', ''); audSay('g', LN('t6_v_in8')[0]); }]],
];
// ── 여섯째 책을 처음 펼칠 때: 새까만 그림이 책장 가득 번지고, 깜깜한 속에서 지팡이 소리와 부르는 소리가 난다
function glitch6(t, K, next) {
  SND.music('none'); pageOff(); audSay('k', ''); audSay('g', ''); BK.el.classList.remove('ok', 'fast'); const A = BK.tx.flatMap(p => [...p.children]);
  cue(() => { snd('inkin'); dollGo('bk', { x: 50, y: 60, s: 1.6, m: '', m2: '' }); dollSize('bk', 2.6, 2); }, 300); cue(() => snd('inkin'), 1500); A.forEach((e, i) => cue(() => { e.style.transition = 'opacity .8s,filter .8s'; e.style.filter = 'blur(4px)'; e.style.opacity = 0; }, 700 + (i * 37 % A.length) * 46));
  cue(() => { BK.el.classList.add('dark'); BK.tx.forEach(p => p.classList.add('gone')); dollOut('si'); dollOut('ch'); }, 2700); for (const [ms, x] of [[3400, 24], [4000, 36], [4600, 48]]) cue(() => { ring6(x, 52, 15); if (x !== 36) addPop('k_w_톡톡', x, 34, 8, { m: 'fl', up: 4 }); }, ms); cue(() => { snd('hush'); dollSay('bk', 'v_in9'); }, 5300);
  helpOn(K, next, 6600, 8300); cue(() => { sayOff(); ring6(50, 52, 20); const b = BK.el.querySelector('.nx b'); if (b) b.textContent = '부르는 소리에 손을 대 보자'; }, 8320); cue(() => ring6(50, 52, 20), 9300);
}
// 마지막 도장: 하얀 연꽃잎이 내려와 여섯째 장에 내려앉으며 활짝 핀다
function endSeal6(f) {
  sayOff(); BK.el.classList.remove('blind'); const e = h('div', { cls: 'fin two six6 ' + f }, h('small', { text: DB.stages.t6.name }), sixRow({ 1: 1, 2: 1, 3: 1, 4: 1, 5: 1 }, 6), h('b', { text: '이야기 완성!' }), h('span', { text: ENDN[f][0] }), h('small', { cls: 'fl2', text: ENDN[f][2] }), h('div', { cls: 'mm' }, paper('k_v6top'))); BK.el.append(e);
  pageOff(); cue(() => snd('wish'), 250); cue(() => snd('plop'), 1200); cue(() => { snd('stamp'); BK.el.classList.add('shake1'); }, 1640); cue(() => snd('chime'), 2300); pageBusy(2.9); BK.el.classList.remove('fast'); pageWait(); BK.el.querySelector('.nx b').textContent = '책 덮기'; snd('inkfix');
}

// ── 이야기 한 벌
{
  const H1 = [['hills', 50, 4, 42]], H2 = [['hills', 20, 6, 32], ['hills', 82, 4, 36, { f: 1 }]], MN = ['pmoon', 84, 18, 9, { up: 12, m: 'fl' }], N0 = ['', '', 0], w = (n, x, y, s) => { addPop('k_w_' + n, x, y, s || 9, { up: 11, m: 'fl' }); }, sea = (...L) => L.map(([x, y, s, f]) => ['k_v6big', x, y, s, f ? { f: 1, m: 'sw' } : { m: 'sw' }]);
  const talk = (at, ...L) => L.map(([id, k, t], i) => [at + L.slice(0, i).reduce((a, q) => a + (q[2] || 2.4), 0), () => { sayOff(); if (id) { snd('popup'); dollSay(id, k); } }]);
  BOOKS.t6 = {
    short: '심청', BIGSAY: /^(go|id|bk|yg|mg$|jd|on$|bt|fc)/, CHP: { 1: 'v1', 2: 'v2', 3: 'v3', 4: 'v4r v4m', 5: 'v5', 6: 'v6' }, TALEQ: { a: '물 위로 어떻게 돌아갈까', b: '아버지를 어디서 만날까' },
    ENDN: { right: ['아버지, 저 청이예요', 'two6', '벅찬 이야기'], mine: ['고래 등 기와집', 'v6goj', '엉뚱한 이야기'], wash: ['처음 보는 것들', 'k_v6gohJ', '우습고 신나는 이야기'], face: ['손으로 본 얼굴', 'fac6', '고요하고 따뜻한 이야기'] },
    PATHS: { 'right/right': '아버지, 저 청이예요', 'right/mine': '손으로 본 얼굴', 'mine/right': '처음 보는 것들', 'mine/mine': '고래 등 기와집' },
    CLUE: {
      right: ['잔치 마지막 날, 새까만 그림 속에는 무엇이 있었을까?', '3장과 5장에서 무엇을 고르느냐에 따라 갈라진다.', '3장에서도 5장에서도 ‘제대로’를 고른다.'],
      mine: ['크고 좋은 집을 왜 고래 등 같다고 할까?', '3장과 5장에서 무엇을 고르느냐에 따라 갈라진다.', '3장에서도 5장에서도 ‘맘대로’를 고른다.'],
      wash: ['눈을 뜨자마자 맨 처음 본 것이 산만 한 고래였다면?', '3장과 5장에서 서로 다르게 골라야 나온다.', '3장에서는 ‘맘대로’, 5장에서는 ‘제대로’를 고른다.'],
      face: ['눈을 뜨지 못해도 딸의 얼굴을 볼 수 있을까?', '3장과 5장에서 서로 다르게 골라야 나온다.', '3장에서는 ‘제대로’, 5장에서는 ‘맘대로’를 고른다.'], bam: CLUE.bam,
    },
    READK: (a, b, M) => ['v1', 'v1n', 'v2', 'v2n', 'v3', 'v3n', 'v3b', ...(M ? ['a_mine', 'v4m', 'vz1'] : ['a_right', 'v4r', 'vz2']), 'v5', 'v5n', 'b_' + b, 'v6', 'p6b', 'p6c'],
    READP: {
      v1: { L: [...H2, ['k_v6beo', 12, 38, 22], ['k_v6gum', 40, 60, 20], ['simW', 40, 57, 17, { id: 'si', m: 'shiver' }], ['mnk', 68, 57, 17, { id: 'mn', f: 1, m: 'hop' }]], say: N0 },
      v1n: { t: 'v_r_v1n', L: [...H1, ['hut', 86, 38, 22], ['mnkO', 26, 57, 17, { m: 'sw' }], ['sim', 48, 57, 18, { id: 'si', m: 'sw' }], ['chgS', 82, 60, 14, { id: 'ch' }]], say: N0 },
      v2: { L: [...H2, ['k_v6bae', 84, 42, 26], ['k_v6ssub', 64, 57, 20, { id: 'sb' }], ['chg', 20, 58, 16, { id: 'ch', m: 'sw' }], ['bsr', 42, 57, 20, { id: 'bs', f: 1, m: 'sw' }]], say: N0 },
      v2n: { t: 'v_r_v2n', L: [...H1, ['hut', 14, 38, 24], ['simO', 38, 57, 19, { id: 'si', m: 'shiver' }], ['chgS', 56, 58, 16, { id: 'ch', f: 1 }], ['bsr', 86, 57, 19, { f: 1, m: 'sw' }]], say: N0 },
      v3: { L: [...sea([12, 46, 26], [92, 46, 26, 1]), ['k_v6bae', 50, 50, 36, { id: 'bo', m: 'sw' }], ['chgB', 50, 59, 14, { id: 'ch' }]], say: N0 },
      v3n: { t: 'v_r_v3n', L: [['k_v6mul', 18, 34, 18, { up: 5, m: 'fl' }], ['k_v6mul', 84, 34, 18, { up: 7, m: 'fl', f: 1 }], ['k_v6fish', 40, 57, 25, { id: 'fi', m: 'sw' }], ['yng', 78, 58, 22, { id: 'yg', f: 1, m: 'sw' }]], say: N0 },
      v3b: { t: 'v_r_v3b', L: [['k_v6ygg', 50, 38, 36], ['k_v6san', 10, 44, 18], ['k_v6sanB', 90, 44, 18], ['gwkJ', 34, 58, 19, { id: 'gw', m: 'sw' }], ['chgO', 84, 59, 15, { id: 'ch', f: 1, m: 'hop' }]], say: N0 },
      a_right: { L: [['k_v6ygg', 14, 36, 24], ['k_v6sanB', 92, 42, 18], ['k_v6yonB', 54, 58, 25, { id: 'yo' }], ['gwk', 28, 58, 17, { m: 'sw' }], ['chg', 80, 59, 15, { id: 'ch', f: 1, m: 'hop' }]], say: N0 },
      a_mine: { L: [['k_v6san', 8, 42, 18], ['k_v6goh', 60, 57, 32, { id: 'go', m: 'sw' }], ['chgJ', 28, 59, 15, { id: 'ch', m: 'hop' }], ['kidp', 13, 60, 12, { m: 'hop' }]], say: N0 },
      v4r: { L: [['k_v6gidS', 12, 46, 20], ['k_v6gidS', 88, 46, 20], ['yng', 26, 58, 18, { m: 'sw' }], ['k_v6yonG', 54, 57, 26, { id: 'yo', m: 'sw' }], ['gwkJ', 80, 59, 16, { f: 1, m: 'sw' }]], say: N0 },
      vz2: { t: 'v_r_v4r', L: [['k_v6gung', 74, 40, 34], ['bsrO', 20, 57, 20, { m: 'sw' }], ['k_v6yonB', 46, 58, 21, { id: 'yo' }], ['imgO', 74, 59, 17, { f: 1, m: 'sw' }]], say: N0 },
      v4m: { L: [...sea([10, 44, 24], [93, 44, 24, 1]), ['v6gor', 52, 56, 36, { id: 'go', m: 'sw' }], ['chgJ', 47, 56.500, 13, { id: 'ch', up: 18.5, m: 'hop' }]], say: N0 },
      vz1: { t: 'v_r_v4m', L: [['k_v6gung', 22, 40, 32], ['imgO', 26, 59, 17, { m: 'sw' }], ['chqJ', 48, 59, 16, { id: 'ch', m: 'sw' }], ['v6gor', 78, 57, 27, { id: 'go', f: 1, m: 'sw' }]], say: N0 },
      v5: { L: [...H2, ['k_v6bang', 18, 48, 24], ['pine', 88, 38, 18], ['sim', 48, 57, 19, { id: 'si', m: 'sw' }], ['kidp', 64, 59, 13, { f: 1, m: 'hop' }]], say: N0 },
      v5n: { t: 'v_r_v5n', L: [...H1, MN, ['k_v6jum', 12, 38, 24], ['ppd', 76, 57, 17, { id: 'pp', m: 'hop' }], ['sgnL', 32, 57, 27, { id: 'sg', m: 'sw' }]], say: N0 },
      b_right: { L: [['k_v6gung', 60, 40, 38], ['k_v6sang', 66, 59, 22], ['smt', 26, 58, 19, { id: 'si', m: 'hop' }]], say: N0 }, b_mine: { L: [...H1, MN, ['wal6', 52, 50, 46], ['smt', 50, 60, 18, { id: 'si', m: 'sw' }]], say: N0 },
      v6: { L: [['k_v6gung', 50, 38, 40], ['k_v6dng', 10, 46, 20], ['k_v6dng', 91, 46, 20], ['smt', 32, 58, 19, { id: 'si', m: 'sw' }], ['chq', 68, 58, 18, { id: 'ch', f: 1 }]], say: N0 },
      p6b: { L: [['k_v6gung', 14, 36, 26], ...sea([93, 42, 26, 1]), ['idpS', 66, 57, 34, { id: 'id', m: 'prowl' }], ['smt', 14, 59, 15, { m: 'shiver' }], ['kidp', 32, 60, 13, { id: 'kd', m: 'shiver' }]], say: N0 },
      p6c: { L: [['k_v6gung', 14, 36, 26], ['idpJ', 64, 57, 32, { id: 'id', m: 'sw' }], ['kidpj', 30, 60, 14, { id: 'kd', m: 'hop' }], ['k_v6top', 46, 62, 7]], say: N0 },
    },
    READACT: {
      v1: [dayOn, [1.1, () => { snd('splash'); w('풍덩', 40, 24, 10); }], [2.4, () => { dollGo('mn', { x: 56, s: .8, m: 'hop', m2: 'sw' }); dollGo('si', { x: 38, up: 3, s: .8, m: '', m2: 'shiver' }); }]], v1n: [nightOn, [2, () => { snd('hush'); dollSwap('ch', 'chgS'); }]],
      v2: [dayOn, [1.4, () => { snd('heavy'); dollPuff(64, 44, '#f4e0a8'); }]], v2n: [dayOn, [1.4, () => { snd('sob'); dollGo('si', { x: 46, s: .8, m: 'hop', m2: 'shiver' }); }]], v3: [seeAll6, nightOn, [1.2, () => { snd('wave'); w('쏴아', 22, 20, 10); }], [2.6, () => { snd('hush'); dollOut('ch'); }]],
      v3n: [blind6, [.8, () => ring6(40, 56, 22)], [1.8, () => see6('fi')], [3, () => { ring6(78, 56, 26); snd('growl'); }], [3.8, () => { see6('yg'); BK.el.classList.add('shake1'); }]], v3b: [seeAll6, dayOn, [1.2, () => dollGo('ch', { x: 50, s: 1.1, m: 'hop', m2: 'sw' })], [2.6, () => { snd('chime'); dollSwap('ch', 'chgJ'); }]],
      a_right: [seeAll6, dayOn, [1.3, () => { snd('wish'); dollSwap('yo', 'k_v6yon'); dollPuff(54, 44, '#ffe0ee'); }]], a_mine: [seeAll6, dayOn, [1.3, () => { snd('popup'); dollSwap('go', 'k_v6gohO'); w('딸꾹', 60, 18, 10); }], [2.4, () => dollSwap('go', 'k_v6goh')]],
      v4r: [seeAll6, dayOn, [1.4, () => { snd('wish'); dollGo('yo', { up: 9, s: 3, m: 'fl', m2: 'fl' }); }]], vz2: [dayOn, [1.6, () => { snd('wish'); dollSwap('yo', 'k_v6yonG'); dollPuff(46, 42, '#ffe0ee'); }]], v4m: [seeAll6, dayOn, [1.2, () => { snd('popup'); w('딸꾹', 24, 22, 10); dollGo('ch', { up: 25, s: .4, m: '' }); }], [1.8, () => dollGo('ch', { up: 18.5, s: .4, m: 'hop' })]], vz1: [dayOn, [1.4, () => { snd('popup'); w('딸꾹', 80, 20, 9); }]],
      v5: [dayOn, [1.2, () => ring6(54, 57, 9)], [2, () => ring6(54, 57, 9)], [2.2, () => dollGo('si', { x: 54, s: 1.4, m: 'sw', m2: 'sw' })]], v5n: [nightOn, [1.1, () => { snd('dash'); dollGo('pp', { x: 120, s: 1.3, m: 'hop' }); }], [2.8, () => { snd('drum'); w('둥', 84, 24, 9); }], [3.5, () => snd('drum')]], b_right: [dayOn, [1.2, () => { snd('drum'); w('둥', 86, 20, 9); }]], b_mine: [nightOn, [1.2, () => ring6(56, 60, 9)]],
      v6: [nightOn, [1.4, () => ring6(38, 58, 12)], [2.2, () => { snd('hush'); dollSwap('ch', 'chqS'); }]], p6b: [nightOn, [1.1, () => { snd('wave'); w('쏴아', 40, 18, 11); BK.el.classList.add('shake1'); }]], p6c: [dayOn, [1.2, () => { snd('chime'); dollPuff(64, 36, '#cfeaff'); }]],
    },
    ENDACT: {
      right: [
        [blind6, [.9, () => { ring6(6, 58, 12); dollGo('ch', { x: 10, s: .7, m: '', m2: '' }); }], [1.9, () => { ring6(20, 58, 13); dollGo('ch', { x: 23, s: .7, m: '', m2: '' }); }], [2.9, () => { ring6(34, 58, 14); dollGo('ch', { x: 38, s: .7, m: '', m2: '' }); }], ...talk(4, ['ch', 'v_n_r1', 2.4], ['si', 'v_n_r1b', 2.8], ['', '', 0])],
        [blind6, ...talk(1, ['ch', 'v_n_r2', 3], ['si', 'v_n_r2b', 3.4], ['', '', 0]), [4.2, () => dollSwap('si', 'smtO')], [7.8, () => { ring6(62, 34, 9); dollSwap('si', 'smt'); }], [8.6, () => { ring6(62, 34, 13); dollSwap('si', 'smtO'); }]],
        [blind6, [1.4, () => { snd('wish'); const f = h('div', { cls: 'flash6' }); BK.el.append(f); setTimeout(() => f.remove(), 950); w('번쩍', 60, 12, 9); }], [2.4, () => hue6(43, 52, '#e2543e', 34)], [3.4, () => { hue6(10, 26, '#ffcf52', 40); hue6(91, 26, '#ffcf52', 40); see6('d1', 'd2'); }], [4.6, () => { hue6(60, 4, '#5f9be0', 70); see6('k_v6gung'); }], [6, () => { snd('evo'); see6('ch'); dollSwap('ch', 'chqJ'); dollPuff(43, 30, '#fff2c8'); }], [7.2, () => { see6('si'); dollSwap('si', 'smy'); BK.el.classList.remove('blind'); }], [8, () => { snd('popup'); dollSay('si', 'v_n_r3'); }], [10.4, () => dollSwap('si', 'smyJ')]],
        [seeAll6, dayOn, ...[0, 2, 6, 4].map((k, i) => [1 + i * .45, () => { snd('chime'); dollSwap('p' + k, 'sgn' + k + 'E'); dollPuff([10, 25, 40, 55][i], 40, '#fff2c8'); }]), [2.9, () => { snd('popup'); dollSay('p2', 'v_n_r4'); }], [5, () => { sayOff(); snd('popup'); dollSwap('hw', 'hwbO'); dollSay('hw', 'v_n_r4b'); }], [7.8, () => { snd('popup'); dollSwap('hw', 'hwbE'); dollSay('hw', 'v_n_r4c'); }]],
        [seeAll6, dayOn, [1, () => { snd('take'); addPop('k_v6bap', 42, 60.500, 7, { id: 'bp', up: 7 }); }], [1.6, () => { snd('popup'); dollSay('si', 'v_n_r5'); }], [4.6, () => { sayOff(); dollSwap('si', 'smyJ'); dollGo('si', { x: 48, s: 1.4, m: 'hop', m2: 'sw' }); dollGo('ch', { x: 66, s: 1.4, m: 'hop', m2: 'sw' }); }], [6.2, () => { snd('sob'); dollPuff(57, 40, '#ffd9c0'); }]],
        [seeAll6, nightOn, ...talk(1.2, ['ch', 'v_n_r6', 2.8], ['si', 'v_n_r6b', 3], ['', '', 0]), [7.4, () => { snd('wish'); dollPuff(50, 30, '#fff2c8'); dollSwap('bk', 'two6'); dollSize('bk', 1.16, .8); BK.el.classList.remove('nightb'); }], [8.4, () => { snd('evo'); dollGo('si', { m: 'hop', m2: 'sw', s: .3 }); dollGo('ch', { m: 'hop', m2: 'sw', s: .3 }); }]]],
      face: [
        [nightOn, [.6, () => { ring6(4, 59, 10); dollGo('ch', { x: 16, s: .8, m: 'hop' }); }], [1.4, () => { ring6(20, 59, 10); dollGo('ch', { x: 32, s: .8, m: 'hop', m2: 'sw' }); }], [2.3, () => { snd('popup'); dollSwap('si', 'smtO'); dollSay('si', 'v_n_f1'); }], [4.8, () => { sayOff(); dollGo('ch', { x: 50, s: .9, m: 'hop', m2: 'sw' }); }]],
        [nightOn, [1.4, () => { snd('popup'); saySky('fc', 'v_n_f2', 74); }], [4.6, () => { snd('popup'); saySky('fc', 'v_n_f2b', 74); }], [6.4, () => { snd('chime'); dollPuff(56, 38, '#ffe0c4'); }]],
        [dayOn, [1.2, () => { snd('popup'); dollSay('si', 'v_home_face'); }], [4, () => { sayOff(); snd('popup'); dollSay('ch', 'v_n_f3'); }]]],
      wash: [
        [dayOn, [1.1, () => { snd('popup'); dollSwap('si', 'smyO'); dollSay('si', 'v_n_w1'); BK.el.classList.add('shake1'); }], [3.4, () => { sayOff(); dollSwap('go', 'k_v6gohO'); snd('popup'); dollSay('go', 'v_n_w1b'); }], [5.4, () => dollSwap('go', 'k_v6gohJ')]],
        [dayOn, [1.2, () => { snd('popup'); dollSay('si', 'v_n_w2'); }], [3.2, () => { sayOff(); dollGo('dd', { up: 2, s: .3, m: 'hop' }); snd('popup'); dollSay('ch', 'v_n_w2b'); }], [5.2, () => { dollSwap('si', 'smyO'); snd('luck'); }]],
        [dayOn, [1.2, () => { snd('popup'); dollSay('si', 'v_n_w3'); }], [2.4, () => { snd('chime'); hue6(74, 20, '#ff9a5a', 60); }], [4, () => { sayOff(); snd('popup'); dollSay('si', 'v_home_wash'); dollGo('si', { m: 'hop', m2: 'hop', s: .3 }); }]]],
      mine: [
        [nightOn, [1.2, () => { snd('popup'); dollSwap('go', 'k_v6gohO'); dollSay('go', 'v_n_m1'); w('딸꾹', 88, 14, 8); }], [3.4, () => { sayOff(); dollSwap('go', 'k_v6gohJ'); dollGo('ch', { x: 47, s: .8, m: 'hop', m2: 'sw' }); dollGo('si', { x: 33, s: .8, m: 'hop', m2: 'sw' }); }]],
        [dayOn, [1.1, () => { snd('popup'); dollSay('id', 'v_n_m2'); }], [2.4, () => { snd('wave'); dollGo('id', { x: 34, s: .8, m: '', m2: 'sw' }); dollGo('go', { x: 74, s: 1.4, m: 'sw', m2: 'sw' }); w('쏴아', 46, 40, 8); }]],
        [dayOn, [1.1, () => { snd('splash'); addPop('k_v6gdg', 42, 26, 9, { id: 'gd' }); }], [1.6, () => { snd('popup'); dollSay('si', 'v_n_m3'); }], [4, () => { sayOff(); snd('popup'); saySky('go', 'v_n_m3b', 74); }], [6, () => { sayOff(); w('딸꾹', 20, 16, 9); snd('popup'); saySky('go', 'v_home_mine', 74); }]]],
    },
  };
}
// ── 꿈나라의 자리: [열쇠, 그림, 가로, 세로(발), 크기, 몸짓]
const DCAST6 = {
  right: [['x', 'two6', 16, 46, 17, 'fl'], ['si', 'smyJ', 38, 50, 18, 'sw'], ['ch', 'chqJ', 58, 50, 16, 'sw'], ['me', 'ME', 80, 51, 13, 'hop']], face: [['x', 'k_v6mae', 12, 48, 19, ''], ['si', 'smtJ', 36, 50, 18, 'sw'], ['ch', 'chvJ', 82, 50, 16, 'sw'], ['me', 'ME', 58, 51, 13, 'sw']],
  wash: [['go', 'k_v6gohJ', 22, 50, 28, 'sw'], ['si', 'smy', 46, 50, 17, 'hop'], ['ch', 'chvJ', 64, 50, 16, 'sw'], ['me', 'ME', 84, 51, 13, 'sw']], mine: [['go', 'v6goj', 34, 50, 33, 'sw'], ['id', 'idpJ', 64, 50, 23, 'hop'], ['me', 'ME', 86, 51, 13, 'sw']],
  hid: [['l1', 'k_v6dng', 5, 36, 13, ''], ['l2', 'k_v6dng', 95, 36, 13, ''], ['sis', 'sis', 16, 37.5, 10, 'sw'], ['bro', 'bro', 24, 37.5, 10.5, 'sw'], ['cl', 'clubj', 33, 37.5, 11, 'hop'], ['nor', 'norHJ', 42.5, 37.5, 12, 'sw'], ['sy', 'syJ', 57, 37.5, 11, 'sw'], ['n3', 'hn3J', 66.5, 37.5, 11.5, 'sw'], ['h1', 'hrp1L', 76, 37.5, 12, 'sw'], ['ch', 'chqJ', 86, 38, 12.5, 'sw'], ['tb', 'k_v6sang', 47, 54, 24, ''], ['si', 'smy', 24, 53, 16, 'sw'], ['me', 'ME', 85, 54, 12, 'sw'], ['who', 'whoP', 68, 53.5, 11, '']],
};
// 숨은 결말: 심 봉사가 바라보자 얼굴 없는 아이의 얼굴이 눈썹, 눈, 코, 입, 볼의 점 차례로 그려진다
const DACT6 = { hid: { 2: () => { const s = BK.el.querySelector('[data-a=si]'); if (s) { s.style.transition = 'left 1.2s ease-in-out'; s.style.left = drmU(50); } [0, 1, 2, 3, 4].forEach(i => later(() => { const e = BK.el && BK.el.querySelector('[data-a=who]'); if (!e) return; const c = paper('hal' + i); c.className = 'sw'; e.firstChild.replaceWith(c); e.classList.add('spk'); SND.play(i ? 'ttuk' : 'wish'); }, 900 + i * 900)); } } };
// 다락방: 여섯 편 내내 듣기만 하던 내가, 처음으로 할머니에게 읽어 드린다
const last6 = () => {
  const L = LNS('t6_last', APP.s.name); return L.map((t, i) => next => {
    if (!i) { BK.lock = performance.now() + 1500; const on = BK.el.onclick; drmCloud(1); SND.play('gust'); later(() => { atticStage({ calm: 1, glow: .35 }); W.showHero = 0; roomOn({ back: 1 }); BK.el.onclick = on; roomArm('gm_a0'); roomFace('gm', 'n'); SND.music('hub'); BK.lock = performance.now() + 300; roomLine(t); }, 640); return; }
    if (i === 1) roomFace('kd', 'b'); if (i === 3) { SND.play('page'); RM.el.querySelector('.kd').append(h('div', { cls: 'bkh6' }, paper('k_bookN'))); } if (i === L.length - 1) { SND.play('chest'); RM.set.append(h('div', { cls: 'fox6' }, paper('fox6'))); } roomLine(t);
  });
};
// 다음 책: 여우와 포도
LAZYP.fox6 = g => { P(g, 'M92 470 L112 70 L424 70 L444 470Z', '#6a3f5e', 14); P(g, 'M116 448 L132 94 L404 94 L420 448Z', '#e8b04a', 0); P(g, 'M132 434 L146 110 L390 110 L404 434Z', null, 6, '#fff0c4'); P(g, 'M150 392 C140 330 180 300 196 262 L176 206 L222 230 C246 222 268 226 284 236 L324 206 L314 268 C330 296 306 318 286 326 C322 344 330 380 322 402Z', '#d8703a', 10); P(g, 'M214 292 C230 322 262 326 288 296 C280 334 226 340 214 292Z', '#fff4e4', 5); E(g, 228, 268, 7, 9, INK, 0); E(g, 276, 270, 7, 9, INK, 0); E(g, 252, 298, 10, 8, INK, 0); P(g, 'M318 392 C372 380 392 330 366 300 C362 340 338 350 316 356Z', '#d8703a', 9); L(g, [[346, 116], [344, 146]], '#5a7a3a', 9); for (const [x, y] of [[326, 152], [346, 150], [366, 154], [336, 172], [356, 172], [346, 192]]) E(g, x, y, 13, 13, '#8a5ab8', 5); P(g, 'M346 130 C366 112 390 122 392 138 C372 144 356 142 346 130Z', '#7fae5a', 5); P(g, 'M92 470 L444 470 L440 492 L96 492Z', '#efe3c8', 9); };

// ── 보스 이름 옆의 둥근 얼굴
Object.assign(RIGF, { megi: ['megi', { skin: '', face: 's' }, 70, 110, 370, '#4a6a86'], jwid: ['jwid', { skin: '' }, 96, 60, 330, '#7a6a52'], mulg: ['indg', { skin: 'w' }, 76, 110, 360, '#3a5f8a'], muno: ['muno', {}, 80, 60, 350, '#8a4a6a'], ttag: ['ttag', { skin: '' }, 90, 90, 330, '#5a6a72'], boty: ['boty', { skin: 'l3' }, 80, 80, 350, '#8a5a3a'], indang: ['indg', { skin: 'f', face: 's' }, 76, 110, 360, '#1f3a6a'] });

// ── 설명서에 더하는 것
const GMEET6 = { gwi: 'gwi6', ssm: 'ssm6', bae: 'bae6', kko: 'kko6', mgd: 'mgd6', mae: 'mae6', get b0() { return TL.path && TL.path.a === 'mine' ? 'mgd6' : 'kko6'; }, b1: 'dul6', b2: 'pad6' };
{
  const G0 = Object.assign({}, GCAT); for (const k in G0) delete GCAT[k]; for (const k in G0) { GCAT[k] = G0[k]; if (k === 'tale5') GCAT.tale6 = '「심청」에서'; }
  const N = [['gwi6', 'tale6', '귀로 보기', 'p:k_w_톡톡', ['sim', 'v_h_gwi1', 't6'], '1장'], ['ssm6', 'tale6', '쌀섬 굴리기', 't:v6ssum', ['chg', 'v_h_ssm1', 't6'], '2장'], ['bae6', 'tale6', '배 세우기', 't:v6bae', ['bsr', 'v_h_bae1', 't6'], '3장'], ['kko6', 'tale6', '다리 꼬기', 't:v6gidS', ['chg', 'v_h_kko1', 't6'], '4장 용궁, 6장'], ['mgd6', 'tale6', '물기둥 타기', 't:v6gdg', ['gor', 'v_h_mgd1', 't6'], '4장 고래, 6장'], ['mae6', 'tale6', '매듭 풀기', 't:bokn', ['sim', 'v_h_mae1', 't6'], '5장'], ['dul6', 'tale6', '귀 빌리기', 'p:sgnL', ['sim', 'v_h_b11', 't6'], '6장'], ['pad6', 'tale6', '파도 놀이', 't:v6yonB', ['sim', 'v_h_b21', 't6'], '6장'], ['why6', 'tale6', '인당수의 까닭', 'p:idpS', null, '6장, 마지막 싸움 앞'],
    ...['salo', 'gald', 'deuj', 'doeb', 'mulm', 'sogj', 'haep', 'sorag', 'botk'].map(k => [k, 'foe', '', 'f:' + k])];
  for (const g of N) { GI[g[0]] = g; if (g[1] === 'foe') GUIDE.splice(GUIDE.findIndex(q => q[0].startsWith('r_')), 0, g); else GUIDE.push(g); }
}
