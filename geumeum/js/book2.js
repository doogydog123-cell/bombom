// 이야기마다 다른 책 화면을 모은 표: 결말 이름, 귀띔, 읽어 보기, 결말 그림과 몸짓. 둘째 편 「도깨비 방망이」의 것은 모두 여기에 있다. guide.js 다음, ui.js 앞에 불러온다
// 새 이야기를 넣을 때는 BOOKS 에 한 벌을 더하고 book.js 의 VOL 에 이름을 적는다

// ── 뼈대가 있는 인물을 종이 그림으로: o.skin 차림, o.face 얼굴, o.m 동작과 o.t 그 순간
function rigPic(rig, o) {
  o = o || {}; const R = rigOf(rig), a = newAnim(rig, o.skin || '', 'idle'), c = document.createElement('canvas'), x = c.getContext('2d'), k = o.k || .9; c.width = c.height = 512; a.still = 1; a.t = 0; a.face = o.face || 'n'; poseAt(rig, motionOf(rig, o.m || 'idle'), o.t || 0, a.pose); a.bt = 9; solve(a, 0, 0, 0); x.lineJoin = x.lineCap = 'round';
  for (const p of R.parts) { const n = artOf(a, p, R); if (!n || !ARTF[n]) continue; const m = a.mats[p.i]; x.setTransform(k, 0, 0, k, 256 * (1 - k) + (o.x || 0), 500 * (1 - k) + (o.y || 0)); x.transform(m[0], m[1], m[2], m[3], m[4], m[5]); if (p.mir) { x.translate(512, 0); x.scale(-1, 1); } x.translate(p.dx * (p.mir ? -1 : 1), p.dy); x.save(); ARTF[n][1](x); x.restore(); } return c;
}
{
  const R = (n, rig, o) => LAZYP[n] = g => g.drawImage(rigPic(rig, o), 0, 0), small = (g, n, x, y, s, r) => { g.save(); g.translate(x, y); g.rotate(r || 0); g.scale(s, s); g.translate(-256, -256); ARTF[n] ? ARTF[n][1](g) : LAZYP[n] ? LAZYP[n](g) : g.drawImage(PAPER[n], 0, 0); g.restore(); };
  for (const n of ['gaeam', 'wisp', 'print', 'bang', 'line', 'mgold', 'mrice', 'mboat', 'mpear', 'mbee', 'msnow', 'mmat', 'lampO', 'lampI', 'binj', 'giwa', 'bamT', 'gaeB', 'cheong', 'sang', 'heap', 'gage', 'shell', 'zz', 'sleepC', 'g_고', 'g_마', 'g_워', 'w_떡', 'w_솥']) LAZYP['k_' + n] = g => pile(g, [n]);
  R('clubp', 'club'); R('clubS', 'club', { face: 'w' }); R('clubA', 'club', { face: 's' }); R('clubO', 'club', { face: 'o' }); R('clubz', 'club', { skin: 'zz', face: 'z' }); R('clubj', 'club', { skin: 'joy', face: 'l' }); R('clubX', 'club', { skin: 'big', face: 'g', k: .84 }); R('clubY', 'club', { skin: 'big', face: 'w', k: .84 });
  R('dkbp', 'dkb', { face: 'l' }); R('dkbH', 'dkb', { skin: 'held', k: .82 }); R('dkbO', 'dkb', { face: 'o' }); R('choep', 'choe', { face: 'l' }); R('choeN', 'choe'); R('bottp', 'bott'); R('edp', 'eoduk'); R('edW', 'eoduk', { face: 'w' }); R('wbp', 'wbam'); R('sirup', 'siru', { skin: 'tri' }); R('bamp', 'bam'); R('kkotp', 'kkot');
  LAZYP.kidd = g => pile(g, kidParts(clothArt('dok')));
  // 간판을 바꾸어 단 가게 둘
  const sign = (g, a, b, c) => { P(g, 'M96 86 L416 78 L420 206 L92 212Z', c, 12); P(g, 'M108 98 L404 91 L407 194 L105 200Z', null, 5, '#fff6e2'); g.save(); g.fillStyle = '#fff6e2'; g.textAlign = 'center'; g.font = '900 42px "Gowun Batang",Batang,Gmibook,serif'; g.fillText(a, 256, 144, 270); g.font = '900 32px "Gowun Batang",Batang,Gmibook,serif'; g.fillText(b, 256, 184); g.restore(); };
  const signO = g => { sign(g, '뭐든지 공짜!', '', '#c8475c'); g.save(); g.fillStyle = '#fff6e2'; g.textAlign = 'center'; g.font = '900 21px "Gowun Batang",Batang,Gmibook,serif'; g.fillText('하나씩만', 256, 184); g.restore(); };
  cell('gageO', g => { ARTF.gage[1](g); signO(g); }); LAZYP.k_gageO = g => pile(g, ['gageO']); LAZYP.gageS = g => { ARTF.gage[1](g); sign(g, '도깨비 놀이터', '소원 안 받음', '#2f7f74'); }; LAZYP.gageZ = g => { ARTF.gage[1](g); P(g, 'M78 236 L434 236 L434 366 L78 366Z', '#a7714a', 10); for (let i = 0; i < 6; i++) L(g, [[136 + i * 58, 240], [136 + i * 58, 362]], '#7a4c30', 7); sign(g, '오늘은 쉽니다', '깨우지 마시오', '#4b5a9c'); };
  // 금이 쌀과 이불이 되었다
  LAZYP.riceP = g => { small(g, 'mrice', 150, 388, .52); small(g, 'mrice', 352, 390, .52); small(g, 'mrice', 250, 268, .5); const C = ['#e0667a', '#f6c85a', '#5fbf9a', '#4f86c8']; for (let i = 0; i < 4; i++) P(g, `M196 ${470 - i * 24} q-10 -12 0 -24 L324 ${446 - i * 24} q10 12 0 24Z`, C[i], 8); };
  // 보따리를 풀어 만든 조각보 미끄럼틀
  LAZYP.slideP = g => { for (const x of [92, 168]) { L(g, [[x, 498], [x, 172]], INK, 26); L(g, [[x, 498], [x, 172]], '#8a5a3c', 14); } for (let i = 0; i < 5; i++) { L(g, [[92, 240 + i * 54], [168, 240 + i * 54]], INK, 20); L(g, [[92, 240 + i * 54], [168, 240 + i * 54]], '#c08a58', 10); } const d = 'M70 158 L190 158 C262 200 318 402 474 430 L478 486 C290 474 214 268 160 214 L70 214Z'; P(g, d, '#f6c85a', 13); clipIn(g, d, () => { const C = ['#e0667a', '#fbf4e8', '#5fbf9a', '#4f86c8', '#f6c85a', '#b06ac0', '#ee8a4a']; for (let i = 0; i < 9; i++) for (let j = 0; j < 7; j++) { g.fillStyle = C[(i * 3 + j * 2) % 7]; g.fillRect(60 + i * 48, 140 + j * 52, 48, 52); } g.setLineDash([9, 8]); for (let i = 1; i < 9; i++) L(g, [[60 + i * 48, 140], [60 + i * 48, 500]], '#fff8', 4); for (let j = 1; j < 7; j++) L(g, [[60, 140 + j * 52], [480, 140 + j * 52]], '#fff8', 4); g.setLineDash([]); }); P(g, d, null, 13); };
  LAZYP.ibul = g => { const d = 'M70 470 C60 400 110 356 256 352 C402 356 452 400 442 470 C380 492 132 492 70 470Z', C = ['#e0667a', '#f6c85a', '#5fbf9a', '#4f86c8', '#fbf4e8', '#b06ac0']; P(g, d, '#fff'); clipIn(g, d, () => C.forEach((c, i) => { g.fillStyle = c; g.fillRect(60, 350 + i * 24, 400, 25); })); P(g, d, null, 12); P(g, 'M96 384 C150 350 362 350 416 384 C410 412 102 412 96 384Z', '#fbf4e8', 10); };
  // 책장 한 귀퉁이. 들추면 그 밑에 누가 있다
  LAZYP.leafP = g => { P(g, 'M36 486 L52 250 L470 226 L486 474Z', '#fbf1d6', 12); for (let i = 0; i < 6; i++) L(g, [[84, 296 + i * 30], [i === 5 ? 280 : 440, 284 + i * 31]], '#b9a584', 7); P(g, 'M36 486 L52 380 C96 392 128 430 136 482Z', '#e4d3ab', 9); };
  LAZYP.seaP = g => { P(g, 'M0 300 L512 300 L512 500 L0 500Z', lin(g, 0, 300, 0, 500, '#7fc6dc', '#2f7ba6'), 11); for (let j = 0; j < 4; j++) for (let i = 0; i < 6; i++) { const x = 40 + i * 86 + (j % 2) * 40, y = 336 + j * 42; g.beginPath(); g.moveTo(x - 24, y); g.quadraticCurveTo(x - 10, y - 14, x, y); g.quadraticCurveTo(x + 12, y - 14, x + 26, y); g.lineWidth = 6; g.strokeStyle = '#e6f8ff'; g.stroke(); } E(g, 256, 296, 86, 84, '#ffb25a', 11); P(g, 'M0 300 L512 300 L512 330 L0 330Z', '#7fc6dc', 0); L(g, [[0, 300], [512, 300]], INK, 8); };
  // 고르기 카드: 집으로, 가게로, 재우기, 놀러 가기
  LAZYP.c2_ar = g => { ARTF.giwa && small(g, 'giwa', 372, 246, .5); small(g, 'nmk', 206, 300, .82); small(g, 'clubp', 392, 368, .5, .16); }; LAZYP.c2_am = g => { small(g, 'gage', 256, 250, .98); small(g, 'clubp', 256, 330, .56); };
  LAZYP.c2_br = g => { small(g, 'sleepC', 236, 262, .94); small(g, 'zz', 424, 118, .42); }; LAZYP.c2_bm = g => { P(g, 'M10 500 C90 300 190 300 262 400 C330 250 440 280 502 500Z', '#7fa26a', 11); small(g, 'clubj', 268, 236, .8, .1); for (const [x, y] of [[92, 208], [430, 170], [396, 350]]) P(g, `M${x} ${y - 20} L${x + 7} ${y - 6} L${x + 21} ${y - 4} L${x + 10} ${y + 6} L${x + 13} ${y + 20} L${x} ${y + 12} L${x - 13} ${y + 20} L${x - 10} ${y + 6} L${x - 21} ${y - 4} L${x - 7} ${y - 6}Z`, '#ffd24a', 6); };
}
// 어른이 된 소녀의 도깨비옷: 풀빛 저고리와 조각보 치마
function dokGirl() {
  const T = {}, base = { hair: '#4a5590', hair2: '#38406e', tip: '#7f8fd8', shine: '#8493d6', robeD: '#1f6058', inner: '#f3c04d', sash: '#d0603f', trim: '#fff3d6', eye: '#8fa4ff', eyeD: '#39326b' }; adult('tq', { ...base, robe: '#3a9a8c' }); for (const n of GIC) T[n] = ARTF['tq_' + n.slice(3)][1]; adult('tq', { ...base, robe: '#35538f', robeD: '#26396a' }); const sk = ARTF.tq_skirt[1]; for (const n of Object.keys(ARTF)) if (n.startsWith('tq_')) { delete ART[n]; delete ARTF[n]; delete BOX[n]; }
  T.gi_skirt = g => { sk(g); const C = ['#e0667a', '#f6c85a', '#fbf4e8', '#5fbf9a', '#ee8a4a', '#b06ac0']; [[196, 372, -.1], [246, 384, .06], [298, 374, .12], [178, 422, -.14], [226, 436, -.03], [280, 434, .06], [328, 418, .16]].forEach(([x, y, a], i) => { g.save(); g.translate(x, y); g.rotate(a); P(g, 'M-20 -19 L20 -19 L20 19 L-20 19Z', C[i % 6], 4); g.setLineDash([6, 5]); P(g, 'M-14 -13 L14 -13 L14 13 L-14 13Z', null, 2.5, '#fff9'); g.setLineDash([]); g.restore(); }); }; return T;
}

// ── 둘째 편의 책장
{
  const H2 = [['hills', 20, 6, 32], ['hills', 82, 4, 36, { f: 1 }]], H3 = [['hills', 24, 4, 36], ['hills', 80, 6, 34, { f: 1 }]];
  Object.assign(SPREAD, {
    t2_book: [
      [...H2, ['k_giwa', 87, 28, 17], ['pine', 9, 26, 15], ['clubp', 48, 54, 19, { m: 'hop' }], ['k_mrice', 29, 58, 8], ['k_mgold', 67, 60, 8], ['sirup', 78, 55, 8]],
      [...H3, ['k_cheong', 8, 34, 13], ['k_sang', 90, 40, 13], ['nmk', 17, 56, 13, { m: 'hop' }], ['choep', 33, 50, 14, { m: 'sw' }], ['clubp', 51, 57, 15, { m: 'hop' }], ['dkbp', 70, 54, 18, { f: 1, m: 'sw' }], ['ppul', 86, 58, 12, { f: 1, m: 'hop' }]],
      [['hills', 50, 4, 42], ['k_heap', 14, 36, 19], ['k_heap', 88, 34, 21, { f: 1 }], ['k_mrice', 30, 46, 8], ['r_sot', 72, 46, 9], ['k_mboat', 26, 60, 9], ['clubS', 54, 56, 21, { id: 'tg', m: 'shiver' }], ['k_mgold', 78, 60, 8]]],
    t2_end_right: [
      [...H2, ['k_giwa', 20, 30, 19], ['k_giwa', 86, 28, 16, { f: 1 }], ['clubz', 54, 54, 19, { m: 'sw' }], ['k_zz', 66, 34, 6, { up: 9, m: 'fl' }], ['nmkS', -8, 57, 13, { m: 'sw' }], ['ppul', 112, 58, 12, { f: 1, m: 'sw' }]],
      [...H3, ['k_giwa', 14, 30, 18], ['k_heap', 50, 52, 25, { id: 'hp' }], ['nmk', 22, 58, 13, { m: 'hop' }], ['choep', 80, 56, 15, { f: 1, m: 'sw' }]],
      [['hills', 80, 4, 38], ['k_giwa', 13, 30, 18], ['psun', 82, 18, 10, { up: 12, m: 'fl' }], ['clubz', 50, 46, 17, { id: 'cl', m: 'sw' }], ['k_sang', 50, 61, 15], ['nmk', 27, 55, 13, { m: 'hop' }], ['ppul', 72, 55, 12, { f: 1, m: 'hop' }], ['kidp', 88, 58, 11, { m: 'hop' }]]],
    t2_end_mine: [
      [...H2, ['k_cheong', 8, 40, 13], ['k_gage', 40, 44, 25, { id: 'gg' }], ['clubj', 70, 56, 17, { m: 'hop' }], ['ppul', 14, 58, 12, { m: 'hop' }]],
      [...H3, ['slideP', 48, 50, 28], ['choep', 37, 50, 13, { id: 'ch', up: 15, m: 'sw' }], ['dkbp', 90, 54, 17, { f: 1, m: 'sw' }], ['ppul', 10, 58, 11, { m: 'hop' }], ['nmk', 20, 60, 12, { m: 'hop' }]],
      [['hills', 50, 4, 42], ['pmoon', 82, 16, 10, { up: 12, m: 'fl' }], ['k_cheong', 7, 36, 14], ['k_cheong', 93, 36, 14, { f: 1 }], ['dkbp', 20, 46, 16, { m: 'hop' }], ['choep', 80, 46, 14, { f: 1, m: 'hop' }], ['nmk', 33, 57, 13, { m: 'hop' }], ['clubj', 50, 56, 17, { id: 'cl', m: 'hop' }], ['ppul', 66, 58, 12, { f: 1, m: 'hop' }], ['kidp', 81, 60, 11, { m: 'hop' }]]],
    t2_end_wash: [
      [...H2, ['k_cheong', 88, 36, 14, { f: 1 }], ['gageZ', 50, 44, 28], ['nmk', -8, 57, 13, { m: 'hop' }], ['choeN', 114, 57, 14, { f: 1, m: 'sw' }]],
      [['hills', 82, 4, 36, { f: 1 }], ['gageZ', 30, 38, 24, { id: 'gg' }], ['ibul', 66, 56, 17, { id: 'ib' }], ['k_zz', 40, 20, 6, { up: 8, m: 'fl' }], ['nmkS', 90, 57, 13, { f: 1, m: 'sw' }]],
      [['hills', 16, 4, 32], ['clubz', 55, 54, 16, { id: 'cl', m: 'sw' }], ['leafP', 54, 57, 31, { id: 'lf' }], ['kidp', 21, 59, 13, { m: 'sw' }]]],
    t2_end_face: [
      [['hills', 16, 10, 34], ['hills', 52, 2, 44, { f: 1 }], ['hills', 90, 12, 32], ['pine', 92, 32, 14], ['k_mbee', 46, 26, 6, { up: 6, m: 'fl' }], ['clubj', 6, 57, 15, { id: 'cl', m: 'hop' }]],
      [['seaP', 52, 30, 46], ['k_mboat', 78, 34, 9, { m: 'sw' }], ['clubp', -6, 57, 16, { id: 'cl', m: 'hop' }], ['k_shell', 56, 61, 4], ['k_shell', 70, 60, 3]],
      [['hills', 82, 4, 38], ['hut', 26, 34, 21], ['k_gaeB', 88, 34, 14], ['k_shell', 47, 61, 6, { id: 'sh', up: 26 }], ['nmk', -8, 58, 13, { m: 'hop' }], ['ppul', 114, 58, 12, { f: 1, m: 'hop' }]]],
  });
}
// 책장을 넘기는 사이에 인형의 크기를 바꾼다
const dollSize = (id, k, s) => { const e = DOLL(id), c = e && e.querySelector('canvas'); if (c) { c.style.transition = `scale ${s || .8}s ease-in-out`; c.style.scale = k; } }, addPop = (n, x, y, w, o) => { o = o || {}; const c = paper(n), e = h('div', { cls: 'pop', 'data-id': o.id || n, css: `left:${x}%;top:${y}%;width:${w}em;height:${w}em;--d:0ms;--up:-26em` }, c); c.className = o.m || ''; BK.pops.append(e); setTimeout(() => { c.style.transition = 'margin-top .42s cubic-bezier(.5,0,.9,.6)'; e.style.setProperty('--up', -(o.up || 0) + 'em'); }, 40); return e; };
const nightOn = [.2, () => BK.el.classList.add('nightb')], dayOn = [.2, () => BK.el.classList.remove('nightb')];

// ── 이야기마다 한 벌씩
const BOOKS = {
  t1: { short: '오누이', ENDN, PATHS, CLUE, ENDACT, READP, READACT, READK, BIGSAY, TALEQ, CHP },
  t2: {
    short: '방망이', BIGSAY: /^(club|dkb|cho|wb|ed|tg|cl$|ch$|gg|hp)/, CHP: { 1: 'q1', 2: 'q2', 3: 'q3', 4: 'q4r q4m', 5: 'q5', 6: 'q6' }, TALEQ: { a: '홀로 남은 방망이를 어떻게 할까', b: '방망이가 묻는다. “나 어떡해?”' },
    ENDN: { right: ['복을 나눈 마을', 'riceP', '따뜻한 이야기'], mine: ['도깨비 놀이터', 'clubj', '신나는 이야기'], wash: ['오늘은 쉽니다', 'clubz', '쉿, 비밀 이야기'], face: ['산 너머로 간 방망이', 'k_shell', '멀리 떠나는 이야기'] },
    PATHS: { 'right/right': '복을 나눈 마을', 'right/mine': '산 너머로 간 방망이', 'mine/right': '오늘은 쉽니다', 'mine/mine': '도깨비 놀이터' },
    CLUE: {
      right: ['방망이를 집에 데려가 푹 재워 주면, 산더미 금은 어떻게 될까?', '3장과 5장에서 무엇을 고르느냐에 따라 갈라진다.', '3장에서도 5장에서도 ‘제대로’를 고른다.'],
      mine: ['가게도 열고 끝까지 놀기만 하면, 가게는 뭐가 될까?', '3장과 5장에서 무엇을 고르느냐에 따라 갈라진다.', '3장에서도 5장에서도 ‘맘대로’를 고른다.'],
      wash: ['가게를 열었는데, 방망이가 쿨쿨 잠들어 버리면…?', '3장과 5장에서 서로 다르게 골라야 나온다.', '3장에서는 ‘맘대로’, 5장에서는 ‘제대로’를 고른다.'],
      face: ['집에 온 방망이가, 산 너머를 구경하고 싶어 하면…?', '3장과 5장에서 서로 다르게 골라야 나온다.', '3장에서는 ‘제대로’, 5장에서는 ‘맘대로’를 고른다.'], bam: CLUE.bam,
    },
    READK: (a, b, M) => ['q1', 'q1n', 'q2', 'q2n', 'q3', 'q3n', 'q3x', 'a_' + a, ...(M ? ['q4m', 's1', 'h2m'] : ['q4r', 'h1', 'h2r']), 'q5', 'q5n', 'b_' + b, 'q6', 'why', 'p6b', 'say'],
    READP: {
      q1: { L: [['hills', 20, 6, 32], ['hills', 82, 4, 36, { f: 1 }], ['k_bamT', 12, 30, 17], ['k_bamT', 90, 32, 18], ['k_gaeB', 70, 40, 12], ['nmk', 30, 55, 15, { m: 'sw' }], ['kidp', -4, 58, 13, { m: 'hop' }], ['k_gaeam', 58, 59, 5]], say: ['nmk', 'v_m1', 1] },
      q1n: { t: 'v_r_q1n', L: [['hills', 24, 4, 36], ['pine', 92, 26, 15], ['k_binj', 68, 42, 27], ['nmkS', -8, 56, 14, { m: 'hop' }], ['kidp', -16, 59, 12, { m: 'hop' }]], say: ['nmkS', 'v_e1b', 0] },
      q2: { L: [['k_binj', 26, 36, 26], ['k_lampO', 50, 44, 9], ['edp', 118, 54, 25, { f: 1, m: 'prowl' }], ['nmkS', 34, 58, 13, { m: 'shiver' }], ['kidp', 20, 59, 12, { m: 'sw' }]], say: ['nmkS', 'v_beam', 0] },
      q2n: { t: 'v_r_q2n', L: [['k_binj', 14, 30, 20], ['k_lampO', 46, 52, 12, { id: 'lp' }], ['k_wisp', 28, 44, 7, { up: 4, m: 'fl' }], ['edp', 74, 55, 26, { f: 1, m: 'prowl' }], ['kidp', 27, 60, 12, { m: 'sw' }]], say: ['', '', 0] },
      q3: { L: [['hills', 50, 4, 42], ['k_cheong', 8, 34, 14], ['k_cheong', 92, 34, 14, { f: 1 }], ['k_sang', 24, 48, 15], ['dkbH', 58, 56, 22, { m: 'hop' }], ['ppul', 82, 57, 12, { f: 1, m: 'hop' }], ['nmkS', 10, 60, 11, { m: 'sw' }]], say: ['dkbH', 'v_o3a', 0] },
      q3n: { t: 'v_r_q3n', L: [['hills', 50, 4, 42], ['k_cheong', 92, 34, 14, { f: 1 }], ['k_sang', 40, 42, 14], ['nmk', 17, 57, 14, { m: 'sw' }], ['k_gaeam', 27, 48, 4, { id: 'nt', up: 4, m: 'fl' }], ['dkbO', 64, 56, 20, { m: 'shiver' }], ['ppulS', 84, 58, 12, { m: 'shiver' }]], say: ['', '', 0] },
      q3x: { t: 'p3x', L: [['hills', 50, 4, 42], ['k_cheong', 9, 34, 14], ['k_sang', 76, 40, 15], ['clubS', 48, 56, 15, { m: 'sw' }]], say: ['clubS', 'v_left', 0] },
      a_right: { L: [['hills', 24, 4, 34], ['k_giwa', 82, 34, 21], ['nmk', 10, 57, 14, { m: 'hop' }], ['clubp', 24, 58, 13, { m: 'hop' }], ['ppul', -6, 59, 12, { m: 'hop' }]], say: ['nmk', 'v_e3r', 0] },
      a_mine: { L: [['hills', 24, 4, 34], ['k_cheong', 91, 36, 13, { f: 1 }], ['k_gage', 50, 44, 27], ['clubp', 50, 59, 14, { m: 'hop' }], ['nmk', 24, 58, 13, { m: 'hop' }], ['ppul', 76, 58, 12, { f: 1, m: 'hop' }]], say: ['ppul', 'v_e3m', 0] },
      q4r: { L: [['hills', 82, 4, 34], ['k_giwa', 26, 36, 22], ['nmkS', 16, 58, 13, { m: 'shiver' }], ['clubS', 46, 58, 14, { m: 'hop' }]], say: ['nmkS', 'v_o4b', 0] },
      h1: { t: 'v_r_h1', L: [['hills', 82, 4, 34], ['k_giwa', 24, 36, 20], ['k_heap', 60, 52, 27, { id: 'hp' }], ['choeN', 60, 40, 13, { up: 17, m: 'sw' }], ['nmk', 24, 59, 12, { m: 'sw' }]], say: ['nmk', 'v_b4_r', 1] },
      h2r: { t: 'v_r_h2', L: [['hills', 24, 4, 34], ['k_giwa', 16, 32, 19], ['nmk', 74, 50, 13, { m: 'hop' }], ['ppul', 88, 52, 12, { m: 'hop' }], ['clubS', 44, 58, 13, { m: 'sw' }]], say: ['', '', 0] },
      q4m: { L: [['k_cheong', 9, 36, 13], ['k_gageO', 40, 40, 26], ['clubS', 48, 58, 14, { m: 'sw' }], ['nmkS', 28, 58, 12, { m: 'sw' }], ['momp2', 114, 57, 15, { m: 'sw' }]], say: ['clubS', 'v_o4f', 0] },
      s1: { t: 'v_r_s1', L: [['k_gageO', 18, 34, 21], ['clubO', 30, 58, 14, { m: 'hop' }], ['choeN', 74, 56, 15, { f: 1, m: 'sw' }], ['ppul', 12, 60, 11, { m: 'hop' }]], say: ['ppul', 'v_s4_m', 1] },
      h2m: { t: 'v_r_h2', L: [['k_gageO', 74, 36, 24], ['nmk', 70, 56, 13, { m: 'hop' }], ['ppul', 86, 57, 12, { m: 'hop' }], ['clubS', 32, 58, 13, { m: 'sw' }]], say: ['', '', 0] },
      q5: { L: [['hills', 50, 4, 42], ['k_print', 40, 56, 4], ['k_print', 52, 52, 4], ['k_print', 64, 57, 4], ['clubS', 30, 56, 15, { m: 'hop' }], ['nmkS', -8, 58, 13, { m: 'hop' }], ['ppulS', -16, 60, 12, { m: 'hop' }]], say: ['nmkS', 'v_e4y', 0] },
      q5n: { t: 'v_r_q5n', L: [['hills', 80, 4, 34], ['k_line', 28, 34, 23], ['k_bang', 34, 56, 13], ['k_bang', 48, 56, 13, { id: 'b2' }], ['clubp', 62, 57, 13, { m: 'shiver' }], ['k_bang', 76, 56, 13, { id: 'b3' }], ['ppul', 13, 59, 12, { m: 'hop' }]], say: ['ppul', 'v_h_bang1', 0] },
      b_right: { L: [['hills', 82, 4, 34, { f: 1 }], ['k_line', 86, 34, 18], ['clubS', 50, 56, 18, { id: 'cl', m: 'sw' }], ['kidp', 30, 58, 13, { m: 'sw' }], ['nmk', 13, 57, 13, { m: 'sw' }]], say: ['cl', 'v_home_wash', 0] },
      b_mine: { L: [['hills', 18, 8, 34], ['hills', 56, 2, 42, { f: 1 }], ['hills', 92, 10, 30], ['clubj', 14, 56, 17, { m: 'hop' }], ['kidp', 0, 59, 12, { m: 'hop' }], ['ppul', -12, 58, 12, { m: 'hop' }]], say: ['clubj', 'v_home_mine', 0] },
      q6: { L: [['hills', 50, 4, 42], ['clubp', 66, 54, 18, { id: 'cl', m: 'shiver' }], ['k_mgold', 30, 46, 7, { id: 'g1' }], ['k_mrice', 16, 52, 8, { id: 'g2' }], ['k_mboat', 40, 58, 8, { id: 'g3' }], ['ppulS', 8, 60, 12, { m: 'shiver' }]], say: ['ppulS', 'v_o6a', 0] },
      why: { t: 'v_r_why', L: [['hills', 50, 4, 42], ['k_heap', 90, 34, 18, { f: 1 }], ['clubX', 72, 55, 27, { f: 1, m: 'prowl' }], ['kidp', -4, 58, 13, { m: 'hop' }]], say: ['', '', 0] },
      p6b: { L: [['hills', 50, 4, 42], ['k_heap', 12, 34, 18], ['clubX', 54, 55, 28, { m: 'shiver' }], ['kidp', 20, 59, 13, { m: 'sw' }], ['nmkS', 90, 58, 13, { f: 1, m: 'shiver' }]], say: ['', '', 0] },
      say: { t: 'v_r_say', L: [['hills', 50, 4, 42], ['k_g_고', 26, 48, 7, { id: 'l1', up: 3, m: 'fl' }], ['k_g_마', 37, 44, 7, { id: 'l2', up: 4, m: 'fl' }], ['k_g_워', 48, 48, 7, { id: 'l3', up: 3, m: 'fl' }], ['clubY', 76, 55, 27, { id: 'cl', m: 'sw' }], ['kidp', 20, 59, 13, { m: 'hop' }]], say: ['kidp', 'v_thx', 0] },
    },
    READACT: {
      q1: [[.8, () => dollGo('kidp', { x: 45, s: 2.4, m: 'hop' })], [3.4, () => { snd('take'); dollPuff(58, 56, '#d99a5a'); }]],
      q1n: [nightOn, [.6, () => { snd('gust'); dollGo('nmkS', { x: 46, s: 2.2, m: 'shiver' }); }], [.9, () => dollGo('kidp', { x: 33, s: 2.3, m: 'hop' })]],
      q2: [nightOn, [.9, () => { snd('bong_s'); dollGo('edp', { x: 78, s: 1.8, m: 'prowl' }); }], [1.5, () => snd('bong_s')], [2.2, () => snd('bong_s')]],
      q2n: [nightOn, [.9, () => { snd('follow'); dollGo('k_wisp', { x: 46, y: 50, up: 6, s: 1.5, m2: 'fl', m: 'fl' }); }], [2.5, () => { dollOut('k_wisp'); dollSwap('lp', 'k_lampI'); dollPuff(46, 40, '#ffe08a'); snd('lamp'); BK.el.classList.remove('nightb'); }], [2.9, () => { dollSwap('edp', 'edW'); }], [3, () => { dollSize('edp', .42, 1); snd('slip'); }], [4.2, () => dollGo('edp', { x: 120, s: 1.8, f: 0, m: '' })]],
      q3: [nightOn, [1, () => { snd('ttuk'); addPop('sirup', 40, 57, 8); }], [1.8, () => { snd('ttuk'); addPop('k_mrice', 72, 60, 7); }]],
      q3n: [nightOn, [2.2, () => { snd('nut'); dollOut('nt'); dollPuff(27, 44, '#ffe08a'); BK.el.classList.add('shake1'); }], [2.6, () => { dollSay('dkbO', 'v_roof', 88); }], [4.6, () => { dollGo('dkbO', { x: 124, s: 1.6, f: 0, m: '' }); dollGo('ppulS', { x: 118, s: 1.2, m: '' }); }]],
      q3x: [nightOn],
      a_right: [dayOn, [.7, () => { dollGo('nmk', { x: 52, s: 3, m: 'hop' }); dollGo('clubp', { x: 65, s: 3, m: 'hop' }); dollGo('ppul', { x: 37, s: 3, m: 'hop' }); }]],
      a_mine: [dayOn, [1, () => { snd('ttuk'); addPop('k_mrice', 37, 60, 6); }], [1.6, () => { snd('ttuk'); addPop('kkotp', 64, 60, 6); }]],
      q4r: [[.7, () => { snd('ttuk'); addPop('k_heap', 72, 54, 13); }], [1.4, () => { snd('ttuk'); addPop('k_heap', 60, 47, 17); }], [2.1, () => { snd('ttuk_e'); addPop('k_heap', 82, 42, 25); }]],
      h1: [[1.3, () => { snd('heavy'); BK.el.classList.add('shake1'); dollPuff(60, 42, '#ffd24a'); dollGo('choeN', { up: 0, y: 56, r: 18, s: .6, e: 'ease-in', m2: 'stare', m: 'shiver' }); }], [1.6, () => { dollSwap('hp', 'jarp'); dollSize('hp', .5, .3); snd('coin'); }]],
      h2r: [[1.2, () => { dollGo('nmk', { x: 100, s: 3.4, m: '' }); dollGo('ppul', { x: 114, s: 3.4, m: '' }); }]],
      q4m: [[.8, () => dollGo('momp2', { x: 72, s: 1.8, m: 'sw' })]],
      s1: [[1, () => { snd('heavy'); addPop('k_mboat', 52, 60, 14); dollGo('choeN', { x: 80, s: .4, m: 'shiver' }); }], [2.4, () => { snd('popup'); addPop('k_mbee', 62, 44, 7, { up: 5, m: 'fl' }); addPop('k_mbee', 92, 40, 6, { up: 7, m: 'fl' }); }], [3.2, () => dollGo('choeN', { x: 118, s: 1.8, m: '' })]],
      h2m: [[1.2, () => { dollGo('nmk', { x: 90, s: 1.4, m: 'hop' }); }]],
      q5: [[.6, () => { snd('dash'); dollGo('clubS', { x: 118, s: 2.6, m: '' }); }], [1.8, () => { dollGo('nmkS', { x: 34, s: 2, m: 'hop' }); dollGo('ppulS', { x: 20, s: 2, m: 'hop' }); }]],
      q5n: [[1, () => dollGo('ppul', { x: 20, s: 1, m: 'hop' })]],
      b_right: [[1.2, () => { snd('take'); dollSwap('cl', 'clubz'); dollPuff(50, 48, '#dfe8ff'); }], [1.9, () => BK.el.classList.add('nightb')]],
      b_mine: [dayOn, [.7, () => { dollGo('clubj', { x: 58, s: 3, m: 'hop' }); dollGo('kidp', { x: 42, s: 3, m: 'hop' }); dollGo('ppul', { x: 27, s: 3, m: 'hop' }); }]],
      q6: [[.2, () => BK.el.classList.remove('nightb')], [1, () => { snd('gulp'); dollGo('g1', { x: 66, y: 44, up: 8, s: .7, m2: 'stare', m: '' }); }], [1.4, () => { dollOut('g1'); snd('gulp'); dollGo('g2', { x: 66, y: 44, up: 8, s: .8, m2: 'stare', m: '' }); }], [1.8, () => dollGo('g3', { x: 66, y: 46, up: 6, s: .7, m2: 'stare', m: '' })], [2.4, () => { dollOut('g2'); dollOut('g3'); dollSwap('cl', 'clubX'); dollSize('cl', 1.55, .5); snd('bong'); BK.el.classList.add('shake1'); }]],
      why: [[.8, () => dollGo('kidp', { x: 34, s: 1.8, m: 'sw' })], [1.4, () => snd('bong_s')]],
      p6b: [[.8, () => { snd('bong'); BK.el.classList.add('shake1'); }]],
      say: [[1.2, () => { snd('take'); dollGo('l1', { x: 66, y: 50, up: 8, s: .8, m2: 'fl', m: 'fl' }); }], [1.6, () => { snd('take'); dollGo('l2', { x: 74, y: 50, up: 9, s: .8, m2: 'fl', m: 'fl' }); }], [2, () => { snd('take'); dollGo('l3', { x: 82, y: 50, up: 8, s: .8, m2: 'fl', m: 'fl' }); }], [3.2, () => { for (const k of ['l1', 'l2', 'l3']) dollOut(k); snd('wish'); dollSwap('cl', 'clubO'); dollSize('cl', .62, 1.2); dollPuff(76, 46, '#fff2b0'); }]],
    },
    ENDACT: {
      right: [
        [[.4, () => dollGo('nmkS', { x: 30, s: 3.6, m: 'sw' })], [1.4, () => dollGo('ppul', { x: 78, s: 3, m: 'sw' })], [1.8, () => dollSay('clubz', 'v_n_r1', 88)], [4.2, () => dollSay('nmkS', 'v_n_r2')]],
        [[1.3, () => { snd('ttuk'); dollPuff(50, 40, '#ffe9a0'); }], [1.5, () => { dollSwap('hp', 'riceP'); snd('take'); }], [2.6, () => dollGo('nmk', { x: 32, s: .9, m: 'hop' })], [3.8, () => dollSay('choep', 'v_n_r3', 88)]],
        [[1.2, () => { snd('popup'); dollPuff(50, 38, '#fff6da'); dollSwap('cl', 'clubO'); }], [2.6, () => { dollSwap('cl', 'clubp'); snd('chime'); }], [3.2, () => dollSay('cl', 'v_home', 88)], [4.6, () => { snd('munch'); }]]],
      mine: [
        [[1.2, () => { snd('ttuk'); dollPuff(40, 26, '#fff2b0'); dollSwap('gg', 'gageS'); }], [2.4, () => dollGo('clubj', { x: 62, s: .8, m: 'hop' })], [3.2, () => dollSay('clubj', 'v_n_m1', 88)]],
        [[1, () => { snd('slip'); dollGo('ch', { x: 71, up: 0, y: 58, r: 14, s: .95, e: 'cubic-bezier(.5,0,.8,.7)', m2: 'stare', m: 'hop' }); }], [2.2, () => { const e = DOLL('ch'); if (e) e.querySelector('canvas').style.rotate = '0deg'; snd('ttuk'); dollSay('ch', 'v_n_m2', 88); }], [4.2, () => dollSay('dkbp', 'v_n_m3', 88)]],
        [nightOn, [1, () => snd('ttuk')], [1.4, () => snd('ttuk')], [2.6, () => dollSay('cl', 'v_home_mine', 88)], [3, () => snd('cracker')]]],
      wash: [
        [dayOn, [.7, () => dollGo('nmk', { x: 20, s: 2, m: 'sw' })], [1.4, () => dollGo('choeN', { x: 82, s: 2, m: 'sw' })], [3.2, () => dollSay('nmk', 'v_n_w1')]],
        [nightOn, [1, () => { snd('gulp'); dollSay('gg', 'v_n_w2', 92); }], [2.8, () => dollGo('nmkS', { x: 82, s: .8, m: 'shiver' })], [3.6, () => { snd('gust'); dollGo('ib', { up: 9, r: -10, s: .7, m2: 'stare', m: 'fl' }); }]],
        [[.3, () => BK.el.classList.add('nightb')], [1.6, () => { snd('page'); dollGo('lf', { x: 66, up: 17, r: 17, s: 1.1, m2: 'stare', m: 'stare' }); }], [3, () => dollSay('cl', 'v_n_w3', 90)]]],
      face: [
        [dayOn, [.5, () => dollGo('cl', { x: 38, s: 1.8, m: 'hop' })], [2.3, () => { snd('popup'); dollGo('cl', { up: 7, s: .3 }); }], [2.65, () => dollGo('cl', { up: 0, s: .3, m: 'hop' })], [2.9, () => dollSay('cl', 'v_n_f1', 88)], [5, () => { dollGo('cl', { x: 74, s: 2, m: 'hop' }); }]],
        [[.6, () => dollGo('cl', { x: 32, s: 1.8, m: 'sw' })], [3, () => { snd('chime'); dollSay('cl', 'v_home_face', 88); }]],
        [[.9, () => { snd('chime'); dollGo('sh', { up: 0, s: 1.1, e: 'cubic-bezier(.4,0,.8,1)', m2: 'fl' }); }], [2, () => { snd('plop'); dollGo('nmk', { x: 36, s: 1.6, m: 'hop' }); }], [2.3, () => dollGo('ppul', { x: 62, s: 1.6, m: 'hop' })], [4.2, () => dollSay('ppul', 'v_n_f2')]]],
    },
  },
};
LAZYP.jarp = g => pile(g, ['well']); LAZYP.momp2 = g => g.drawImage(PAPER.mom, 0, 0);
// 이야기를 바꿔 끼운다. 저장 자리에도 마지막에 펼친 책을 적어 둔다. force 가 없으면 아직 안 열린 책은 펼치지 않는다
function useTale(t, force) { const s = APP.s; if (!BOOKS[t] || !force && s && !taleOpen(s, t)) t = 't1'; const B = BOOKS[APP.tale = t]; ({ ENDN, PATHS, CLUE, ENDACT, READP, READACT, READK, BIGSAY, TALEQ, CHP } = B); if (s && s.tale !== t) { s.tale = t; store(); } return t; }

// ── 둘째 책을 처음 펼칠 때: 뚝딱 소리가 멈추지 않고, 물건이 쏟아져 책장이 꽉 찬다
function glitch2(t, K, next) {
  SND.music('none'); pageOff(); audSay('k', ''); BK.el.classList.remove('ok', 'fast'); BK.el.classList.add('odd'); let at = 0;
  for (let i = 0; i < 24; i++) { cue(() => { const l = i % 2, e = h('em', { css: `left:${(l ? 52 : 4) + Math.random() * 36}%;top:${5 + (i * 31 % 84)}%;rotate:${(Math.random() - .5) * 34}deg;font-size:${1.6 + i * .09}em`, text: '뚝딱!' }); BK.flat.append(e); SND.play('ttuk'); }, 300 + at); at += Math.max(90, 330 - i * 20); }
  const Q = ['k_mgold', 'k_mrice', 'r_sot', 'sirup', 'k_mpear', 'k_heap', 'k_mmat', 'kkotp', 'k_mbee', 'k_msnow', 'k_mgold', 'k_heap', 'bamp', 'k_mboat', 'k_mrice', 'k_heap']; Q.forEach((n, i) => cue(() => { const big = n === 'k_heap'; addPop(n, 6 + (i * 37 % 90), 30 + (i * 23 % 34), big ? 15 : 7 + i % 3, { id: 'dr' + i }); SND.play(i % 2 ? 'jar' : 'popup'); }, 700 + i * 290));
  cue(() => { SND.play('bong'); BK.el.classList.add('shake1'); swapPop('tg', 'clubA'); }, 2400); cue(() => { BK.el.classList.add('dark'); BK.tx.forEach(p => p.classList.add('gone')); }, 5200); cue(() => { swapPop('tg', 'clubS'); const e = DOLL('tg'); if (e) e.querySelector('canvas').className = 'shiver'; }, 5400);
  helpOn(K, next, 6000, 8200);
}
// 마지막 도장: 방망이가 통통 튀어와 제 이마로 여섯째 장에 쾅 찍는다
function endSeal2(f) {
  for (const k of ['cl', 'clubz', 'clubj', 'clubp']) dollOut(k); const e = h('div', { cls: 'fin two ' + f }, h('small', { text: DB.stages.t2.name }), sixRow({ 1: 1, 2: 1, 3: 1, 4: 1, 5: 1 }, 6), h('b', { text: '이야기 완성!' }), h('span', { text: ENDN[f][0] }), h('small', { cls: 'fl2', text: ENDN[f][2] }), h('div', { cls: 'mm' }, paper(f === 'mine' || f === 'face' ? 'clubj' : 'clubp'))); BK.el.append(e);
  pageOff(); [250, 600, 950].forEach(t => cue(() => snd('ttuk'), t)); cue(() => snd('drum'), 1250); cue(() => { snd('stamp'); snd('bong'); BK.el.classList.add('shake1'); }, 1640); cue(() => snd('chime'), 2300); pageBusy(2.9); BK.el.classList.remove('fast'); pageWait(); BK.el.querySelector('.nx b').textContent = '책 덮기'; snd('inkfix');
}

// ── 보스 이름 옆의 둥근 얼굴: [뼈대, 차림과 얼굴, 자를 자리 x y 크기, 바탕색]
const RIGF = { wbam: ['wbam', { face: 'o' }, 70, 110, 372, '#6b7a2a'], eoduk: ['eoduk', {}, 126, 84, 262, '#9aa8ea'], dkb: ['dkb', { face: 's' }, 112, 60, 288, '#2f7f74'], choe: ['choe', {}, 128, 36, 262, '#c96a52'], bott: ['bott', {}, 120, 180, 280, '#57407a'], clubH: ['club', { face: 's' }, 122, 30, 268, '#3f7f74'], clubS: ['club', { face: 'w' }, 122, 30, 268, '#4b5a9c'], clubJ: ['club', { face: 'l' }, 122, 30, 268, '#d0603f'], clubK: ['club', { skin: 'big', face: 'g' }, 100, 22, 312, '#7a2f4a'] }, RFC = {};
function rigFace(id, px) { const [rig, o, x, y, s, col] = RIGF[id], q = RFC[id] = RFC[id] || rigPic(rig, o), c = document.createElement('canvas'), g = c.getContext('2d'); c.width = c.height = px * 2; c.style.width = c.style.height = px + 'px'; g.beginPath(); g.arc(px, px, px * .94, 0, 7); g.fillStyle = col; g.fill(); g.lineWidth = px * .1; g.strokeStyle = '#f3ecdc'; g.stroke(); g.clip(); g.drawImage(q, x, y, s, s, px * .08, px * .08, px * 1.84, px * 1.84); return c; }

// ── 싸우는 중에 처음 만난 것: 첫 판의 개암만 멈추고 그림으로 알려 준다. 나머지는 이야기를 끊지 않고 한 줄로
const TALEART2 = Object.keys(ARTF).filter(n => /^(bs_|jg_|mn_|sr_|jr_|ks_|tl_|yp_|wb_|ed_|db_|cy_|bt_|cb_|f_(bs|jg|mn|sr|jr|ks|tl|yp|wb|ed|db|cy|bt|cb)|w_|g_)/.test(n)).concat(['nmk', 'nmkS', 'ppul', 'ppulS', 'gaeam', 'wisp', 'lampO', 'lampI', 'binj', 'giwa', 'bamT', 'gaeB', 'cheong', 'sang', 'heap', 'gage', 'gageO', 'line', 'bang', 'soap', 'zz', 'print', 'mgold', 'mrice', 'mboat', 'mpear', 'mbee', 'msnow', 'mmat', 'stone', 'oldp', 'darak', 'peekE', 'peekE2', 'peekC', 'namak', 'cotton', 'dkk2', 'dkk3', 'gamtuP', 'ks_b', 'sot', 'jar', 'ttk', 'gam', 'momp', 'hut', 'tree', 'pine', 'reeds', 'chest', 'coin', 'bit']);
TALEX.t2.TEACH = k => {
  const T = { wisp: ['wisp', '파란 도깨비불에 살살 다가가 등불까지 데려가자'], heap: ['gaeam', '금 더미 곁에서 개암을 깨물면 와르르 무너진다'], word: ['w_솥', '떨어지는 글자를 읽으면 무엇이 오는지 알 수 있다'], bang: ['bang', '혼자 떨고 있는 빨랫방망이가 진짜다. 곁에 서서 두드려 보자'] }[k];
  if (T) return hint([ico2(T[0], 34), ' ' + T[1]], 6); if (k !== 'nut') return; if (APP.s.seen.nut3) return hint([ico2('gaeam', 34), ' 개암을 주워 물고, 큰 적의 옥색 고리 안으로'], 4.5);
  if (GM.ask || APP.pause || $('.cards')) return setTimeout(() => APP.scr === 'play' && GM.book && TL.tid === 't2' && teach(k), 300);
  APP.s.seen.nut3 = 1; store(); APP.pause = 1; SND.duck(1); const pic = document.createElement('canvas'), g = pic.getContext('2d'); pic.width = 900; pic.height = 380; g.drawImage(thumbOf('gaeam'), 50, 170, 130, 130); g.drawImage(paper(WEARS[wearOf(APP.s)][1]), 250, 110, 250, 250); g.drawImage(rigPic('wbam', { face: 'o', m: 'stun', t: .2 }), 556, 20, 340, 340);
  g.setLineDash([2, 22]); g.lineCap = 'round'; g.lineWidth = 11; g.strokeStyle = '#ffe2a0'; g.beginPath(); g.moveTo(186, 210); g.quadraticCurveTo(230, 160, 290, 200); g.stroke(); g.setLineDash([]); for (const [r, a] of [[70, .95], [104, .6], [138, .32]]) { g.globalAlpha = a; g.lineWidth = 9; g.strokeStyle = '#ffdf8a'; g.beginPath(); g.arc(448, 236, r, -.62, .62); g.stroke(); } g.globalAlpha = 1; g.save(); g.translate(506, 86); g.rotate(-.12); g.font = '900 78px "Gowun Batang",Batang,Gmibook,serif'; g.textAlign = 'center'; g.lineWidth = 14; g.lineJoin = 'round'; g.strokeStyle = '#2a1b35'; g.strokeText('딱!', 0, 0); g.fillStyle = '#ffe08a'; g.fillText('딱!', 0, 0); g.restore();
  const s = sheet(h('h2', { text: '개암을 깨물어 깜짝 놀라게 하자' }), h('div', { cls: 'teach' }, pic), h('p', { text: '왕밤송이는 가시가 단단해서 그냥 때리면 끄떡없다. 반짝이는 개암을 주워 물고, 왕밤송이를 두른 옥색 고리 안으로 들어가자. 딱! 소리에 놀라 벌어지면 그동안은 세 배로 아프다.' }), h('div', { cls: 'row' }, btn('해 보자', () => { pause(0); W.hero.inv = Math.max(W.hero.inv, 1); }, 'go'))); s.classList.add('pz'); s.querySelector('.go').focus();
};

// ── 설명서에 더하는 것
const whysOf = v => { const s = APP.s || {}, E = (v === 't1' ? s.heard : s['heard_' + v]) || {}; return [1, 2, 3, 4, 5, 6].filter(i => E['why' + i]); }, GMEET2 = { bite: 'nut', wisp: 'wisp2', lamp: 'wisp2', lid: 'toss', b0: 'nut', b1: 'toss', b2: 'say3' };
{
  const G0 = Object.assign({}, GCAT); for (const k in G0) delete GCAT[k]; for (const k in G0) { GCAT[k] = G0[k]; if (k === 'tale') { GCAT.tale = '「해와 달이 된 오누이」에서'; GCAT.tale2 = '「도깨비 방망이」에서'; } }
  const N = [['nut', 'tale2', '개암', 't:gaeam', ['nmk', 'v_h_bite1', 't2'], '1장'], ['wisp2', 'tale2', '도깨비불과 등불', 't:wisp', ['nmk', 'v_h_lamp1', 't2'], '2장'], ['word', 'tale2', '떨어지는 낱말', 't:w_솥', ['ppul', 'v_d3', 't2'], '3장'], ['heap', 'tale2', '금 더미', 't:heap', ['ppul', 'v_s4_r', 't2'], '4장 마을'], ['toss', 'tale2', '되돌려차기', 't:sot', ['ppul', 'v_h_lid1', 't2'], '4장 장터, 6장'], ['bang', 'tale2', '빨랫방망이 숨바꼭질', 't:bang', ['ppul', 'v_h_bang1', 't2'], '5장'], ['say3', 'tale2', '한 글자씩', 't:g_고', ['ppul', 'v_h_b22', 't2'], '6장'], ['why2', 'tale2', '방망이의 까닭', 'p:clubS', null, '6장, 마지막 싸움 앞'],
    ...['bam', 'jang', 'mun', 'siru', 'jaru', 'yeopk', 'kkot', 'tal'].map(k => [k, 'foe', '', 'f:' + k])];
  for (const g of N) { GI[g[0]] = g; if (g[1] === 'foe') GUIDE.splice(GUIDE.findIndex(q => q[0].startsWith('r_')), 0, g); else GUIDE.push(g); }
}
