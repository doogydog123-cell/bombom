// 셋째 편 「혹부리 영감」의 책 화면: 결말 이름, 귀띔, 읽어 보기, 결말 그림과 몸짓, 설명서. book2.js 다음에 불러온다
// ── 싸우는 중에 처음 만난 것: 첫 판의 북 발판만 멈추고 그림으로 알려 준다. 나머지는 한 줄로
const TALEART3 = Object.keys(ARTF).filter(n => /^(mg_|wn_|dd_|jk_|pg_|gk_|og_|tt_|rk_|js_|gp_|gm_|sz_|sh_|mj_|ec_|hk_|f_(mg|wn|dd|jk|pg|gk|og|tt|rk|js|gp|gm|sz|sh|mj|ec|hk)|w_(맹꽁|딸랑|또닥|덩|뎅그렁|얼쑤|쿵|챙|기덕|야호|꼬끼오)$|pad[123]$)/.test(n)).concat(['nor', 'norS', 'norO', 'norJ', 'ppul', 'ppulS', 'vil', 'bak', 'bakS', 'bakJ', 'bakT', 'bakTJ', 'bak0', 'kbJ', 'kbK', 'gkp', 'wonT', 'empj', 'bawi', 'bawiC', 'bawB', 'bangs', 'so1', 'so2', 'so3', 'so4', 'so5', 'so6', 'so7', 'norj', 'dangs', 'bukt', 'bakj', 'norp', 'gulb', 'sotd', 'ult', 'gamT', 'gidu', 'soris', 'sorip', 'bandp', 'print', 'i_joyak', 'i_sangmo', 'cheong', 'jars', 'stone', 'cairn', 'ttk', 'gam', 'hut', 'tree', 'pine', 'reeds', 'chest', 'coin', 'bit', 'zz']).filter(n => ARTF[n]);
TALEX.t3.TEACH = k => {
  const T = { bell3: ['wonT', '워낭을 건드리면 장승이 그리로 뛴다. 울리고 바로 비켜서자'], jar3: ['empj', '꽹과리 고리가 지나간 항아리에 소리가 담긴다. 건드리면 되돌아간다'], echo: ['w_쿵', '왼쪽 혹이 친 자리를 오른쪽 혹이 따라 친다. 그 자리로 꾀자'], cush: ['bangs', '심사위원의 볼이 부풀면 빛나는 방석 위로'], rock3: ['bawiC', '금 간 바위 사이로 쏙 빠져나가자. 따라오던 메아리가 쿵 부딪힌다'] }[k];
  if (T) return hint([ico2(T[0], 34), ' ' + T[1]], 6); if (k !== 'pad3') return; if (APP.s.seen.pad3) return hint([ico2('pad1', 34), ' 빛나는 북부터 차례로. 덩, 기덕, 쿵!'], 4.5);
  if (GM.ask || APP.pause || $('.cards')) return setTimeout(() => APP.scr === 'play' && GM.book && TL.tid === 't3' && teach(k), 300);
  APP.s.seen.pad3 = 1; store(); APP.pause = 1; SND.duck(1); const pic = document.createElement('canvas'), g = pic.getContext('2d'); pic.width = 900; pic.height = 380; g.drawImage(rigPic('suttak', { face: 'o', m: 'stun', t: .2 }), 584, 30, 310, 310); [1, 2, 3].forEach((n, i) => { g.globalAlpha = 1; g.drawImage(thumbOf('pad' + n), 34 + i * 178, 196 - (i % 2) * 40, 170, 170); }); g.drawImage(paper(WEARS[wearOf(APP.s)][1]), 20, 40, 200, 200);
  g.lineCap = 'round'; g.lineWidth = 11; g.strokeStyle = '#ffe2a0'; g.setLineDash([2, 22]); g.beginPath(); g.moveTo(206, 214); g.quadraticCurveTo(262, 96, 300, 150); g.moveTo(352, 150); g.quadraticCurveTo(430, 80, 474, 190); g.stroke(); g.setLineDash([]); g.font = '900 52px "Gowun Batang",Batang,Gmibook,serif'; g.textAlign = 'center'; g.lineJoin = 'round'; for (const [t, x, y, a] of [['덩', 214, 350, -.08], ['기덕', 380, 112, .06], ['쿵', 560, 196, -.06]]) { g.save(); g.translate(x, y); g.rotate(a); g.lineWidth = 13; g.strokeStyle = '#2a1b35'; g.strokeText(t, 0, 0); g.fillStyle = '#ffe08a'; g.fillText(t, 0, 0); g.restore(); }
  const s = sheet(h('h2', { text: '북을 차례로 밟아 장단을 들려주자' }), h('div', { cls: 'teach' }, pic), h('p', { text: '수탉은 목이 막혀 심통이 났다. 그냥 때리면 끄떡없다. 빛나는 북부터 덩, 기덕, 쿵! 차례대로 밟으면 목이 트이고, 그동안은 세 배로 아프다. 박자는 상관없고 차례만 맞으면 된다.' }), h('div', { cls: 'row' }, btn('해 보자', () => { pause(0); W.hero.inv = Math.max(W.hero.inv, 1); }, 'go'))); s.classList.add('pz'); s.querySelector('.go').focus();
};

// ── 책 속에 서는 종이 그림
{
  const R = (n, rig, o) => LAZYP[n] = g => g.drawImage(rigPic(rig, o), 0, 0), small = (g, n, x, y, s, r) => { g.save(); g.translate(x, y); g.rotate(r || 0); g.scale(s, s); g.translate(-256, -256); ARTF[n] ? ARTF[n][1](g) : LAZYP[n] ? LAZYP[n](g) : g.drawImage(PAPER[n], 0, 0); g.restore(); };
  for (const n of ['norj', 'dangs', 'bukt', 'bakj', 'norp', 'gulb', 'sotd', 'gamT', 'gidu', 'malE', 'pad1', 'pad2', 'pad3', 'wonT', 'empj', 'bangs', 'bawi', 'bawiC', 'so1', 'so3', 'so4', 'so5', 'so6', 'so7', 'hok0', 'hokN', 'hokO', 'hokL', 'hokW', 'hokZ', 'chest', 'w_꼬끼오', 'w_맹꽁', 'w_덩', 'w_기덕', 'w_쿵', 'w_딸랑', 'w_얼쑤', 'w_야호']) LAZYP['k_' + n] = g => pile(g, [n]);
  R('suttp', 'suttak', { face: 's' }); R('suttL', 'suttak', { face: 'l' }); R('suttO', 'suttak', { face: 'o' }); R('jsp', 'grandpa'); R('halmp', 'grandma'); R('sangp', 'sangs'); R('sangL', 'sangs', { face: 'l' }); R('sangW', 'sangs', { face: 'w' }); R('sshp', 'ssh', { face: 's' }); R('sshL', 'ssh', { face: 'l' }); R('mjp', 'mjudge'); R('mjL', 'mjudge', { face: 'l' }); R('echop', 'echo3');
  R('hkm1', 'hokK', { skin: 'm1' }); R('hkm2', 'hokK', { skin: 'm2' }); R('hkm3', 'hokK', { skin: 'm3' }); R('hkS', 'hokK', { skin: 'big', face: 's', k: .86 }); R('hkW', 'hokK', { face: 'w' }); R('hkL', 'hokK', { face: 'l' }); R('hkO', 'hokK', { face: 'o' });
  LAZYP.kidg = g => { pile(g, kidParts(clothArt('pung'))); pungHat(g, 262, 112, 104, 96); };
  // 네 결말의 혹: 고깔 쓴 혹, 볏을 단 혹, 솔가지를 꽂은 혹
  const hokOf = (n, f, more) => LAZYP[n] = g => { g.save(); g.translate(256, 500); g.scale(.86, .86); g.translate(-256, -500); pile(g, ['hk_f', 'hk_b', f]); more(g); g.restore(); };
  hokOf('hokG', 'f_hkL', g => pungHat(g, 256, 150, 122, 150)); hokOf('hokC', 'f_hkL', g => P(g, 'M186 132 C168 70 210 44 226 82 C232 24 286 24 290 82 C310 44 350 72 326 134 C290 112 224 112 186 132Z', '#e0485a', 11)); hokOf('hokM', 'f_hk', g => { for (const [a, x] of [[-.5, 206], [0, 256], [.5, 306]]) { g.save(); g.translate(x, 128); g.rotate(a); P(g, 'M0 14 L-34 0 L-14 -18 L-30 -36 L-8 -48 L0 -86 L8 -48 L30 -36 L14 -18 L34 0Z', '#4a8a6a', 8); g.restore(); } P(g, 'M120 372 Q256 430 392 372 L396 402 Q256 462 116 402Z', '#5f9fd0', 9); P(g, 'M330 408 L356 470 L330 478 L306 420Z', '#5f9fd0', 8); });
  // 봉우리 꼭대기에 앉은 혹
  LAZYP.echoP = g => { small(g, 'gidu', 256, 306, .8); small(g, 'hokL', 262, 92, .36); };
  // 고르기 카드: 건넛마을, 장터, 볼로 돌아가기, 제 노래 짓기
  const note = (g, x, y, s, c) => { g.save(); g.translate(x, y); g.scale(s, s); L(g, [[14, 0], [14, -62], [44, -72]], INK, 17); L(g, [[14, 0], [14, -62], [44, -72]], c, 7); E(g, 0, 2, 17, 13, c, 6, -.3); g.restore(); };
  LAZYP.c3_ar = g => { small(g, 'bakj', 176, 214, .72); small(g, 'bakS', 356, 330, .62); small(g, 'hokN', 150, 414, .36); }; LAZYP.c3_am = g => { small(g, 'norp', 256, 236, .98); small(g, 'suttL', 210, 306, .46); small(g, 'hokL', 372, 420, .32); };
  LAZYP.c3_br = g => { small(g, 'norHJ', 210, 268, .92); small(g, 'ppul', 412, 372, .46); }; LAZYP.c3_bm = g => { P(g, 'M10 500 C90 380 190 360 262 420 C330 350 440 370 502 500Z', '#7fa26a', 11); small(g, 'hokL', 256, 290, .72); note(g, 82, 176, 1.1, '#e0667a'); note(g, 420, 150, 1.3, '#3f8fc8'); note(g, 446, 316, .9, '#f6c85a'); note(g, 60, 334, .8, '#5fbf9a'); };
}
// 어른이 된 소녀의 풍물옷: 흰 두루마기에 남빛 더그레, 엇갈린 삼색 띠
function pungGirl() {
  const T = {}; adult('tq', { hair: '#4a5590', hair2: '#38406e', tip: '#7f8fd8', shine: '#8493d6', robe: '#fbf4e8', robeD: '#d8ccb8', inner: '#35538f', sash: '#3f8fc8', trim: '#e0667a', eye: '#8fa4ff', eyeD: '#39326b' }); for (const n of GIC) T[n] = ARTF['tq_' + n.slice(3)][1]; for (const n of Object.keys(ARTF)) if (n.startsWith('tq_')) { delete ART[n]; delete ARTF[n]; delete BOX[n]; }
  const b = T.gi_torso; T.gi_torso = g => { b(g); P(g, 'M216 154 L232 150 L294 220 L290 236 L278 236Z', '#e0485a', 5); P(g, 'M294 154 L280 150 L218 220 L220 236 L234 236Z', '#f6c85a', 5); P(g, 'M214 224 L296 224 L296 242 L214 242Z', '#3f8fc8', 5); }; return T;
}

// ── 셋째 편의 책장
{
  const H2 = [['hills', 20, 6, 32], ['hills', 82, 4, 36, { f: 1 }]], H3 = [['hills', 24, 4, 36], ['hills', 80, 6, 34, { f: 1 }]];
  Object.assign(SPREAD, {
    // 여는 책 일곱 장. 여섯 장까지는 다들 아는 옛이야기이고, 마지막 장부터가 이 책에만 있는 다음 날 이야기다
    t3_book: [
      [...H2, ['k_norj', 21, 32, 19], ['k_dangs', 89, 30, 17], ['norHJ', 48, 56, 20, { m: 'sw' }], ['vil', 75, 57, 15, { m: 'sw' }]],
      [['hills', 18, 6, 34], ['hills', 78, 4, 38, { f: 1 }], ['pine', 10, 28, 16], ['pine', 40, 26, 13], ['pine', 95, 30, 14], ['k_binj', 74, 36, 25], ['norHJ', 14, 57, 17, { id: 'nr', m: 'sw' }]],
      [['hills', 84, 4, 36, { f: 1 }], ['pine', 91, 28, 15], ['k_binj', 26, 36, 27], ['norHJ', 33, 57, 15, { m: 'sw' }], ['sangp', 116, 52, 20, { f: 1, id: 'sz' }], ['ppul', 128, 58, 12, { f: 1 }], ['kbJ', 138, 55, 12]],
      [['hills', 50, 4, 42], ['k_binj', 9, 30, 17], ['sangp', 26, 55, 20, { id: 'sz', m: 'sw' }], ['ppul', 11, 59, 11, { m: 'hop' }], ['norHJ', 66, 57, 19, { id: 'nr', m: 'sw' }]],
      [['hills', 50, 4, 42], ['pine', 92, 28, 14], ['norHJ', 30, 57, 18, { id: 'nr', m: 'sw' }], ['k_hokN', 24, 57, 7, { id: 'hk', up: 60 }], ['sangp', 72, 55, 20, { f: 1, id: 'sz', m: 'sw' }], ['ppul', 89, 59, 11, { f: 1, m: 'hop' }]],
      [['hills', 26, 4, 40], ['hills', 84, 6, 34, { f: 1 }], ['k_binj', 12, 30, 15], ['sangp', 17, 46, 11, { m: 'hop' }], ['k_chest', 27, 47, 5.5], ['norO', 37, 46, 10, { m: 'sw' }], ['bak', 70, 57, 19, { id: 'bk' }], ['pine', 62, 58, 26], ['pine', 95, 34, 16]],
      [...H3, ['k_norj', 14, 32, 18], ['k_dangs', 90, 30, 16], ['k_so4', 30, 38, 9, { id: 's1', up: 14, m: 'fl' }], ['k_so5', 73, 42, 9, { id: 's2', up: 11, m: 'fl' }], ['norO', 50, 57, 19, { id: 'tg', m: 'sw' }]]],
    t3_end_right: [
      [...H2, ['k_gulb', 88, 32, 20], ['nor', 30, 56, 18, { id: 'nr', m: 'sw' }], ['k_hokN', 64, 60, 13, { id: 'hk', m: 'sw' }], ['ppul', 10, 59, 11, { m: 'sw' }]],
      [...H3, ['k_norj', 14, 32, 18], ['k_dangs', 90, 30, 16], ['norHJ', 44, 56, 20, { id: 'nr', m: 'hop' }], ['vil', 76, 57, 16, { m: 'hop' }], ['kidp', 17, 59, 12, { m: 'hop' }]],
      [['hills', 82, 4, 38, { f: 1 }], ['k_bakj', 17, 32, 20], ['norHJ', 33, 56, 15, { m: 'sw' }], ['bakJ', 56, 57, 18, { id: 'bk', m: 'sw' }], ['kidp', 14, 60, 12, { m: 'sw' }]]],
    t3_end_mine: [
      [...H2, ['k_gulb', 90, 32, 19], ['k_hokN', 50, 57, 17, { id: 'hk', m: 'sw' }], ['nor', 20, 57, 14, { m: 'sw' }], ['ppul', 79, 59, 12, { f: 1, m: 'sw' }]],
      [...H3, ['k_bukt', 50, 32, 20], ['sangL', 23, 56, 20, { id: 'sz', m: 'hop' }], ['ppul', 43, 60, 12, { m: 'hop' }], ['gkp', 60, 57, 14, { m: 'sw' }], ['vil', 82, 57, 16, { m: 'hop' }]],
      [['hills', 16, 8, 34], ['hills', 52, 2, 44, { f: 1 }], ['hills', 90, 10, 32], ['k_norj', 90, 30, 14], ['k_hokL', 20, 59, 13, { id: 'hk', m: 'hop' }], ['norJ', 4, 57, 14, { m: 'hop' }], ['sangL', -10, 55, 18, { id: 'sz', m: 'hop' }], ['ppul', -23, 59, 11, { m: 'hop' }], ['kidp', -33, 59, 12, { m: 'hop' }]]],
    t3_end_wash: [
      [...H2, ['k_norp', 52, 38, 29], ['mjp', 20, 57, 18, { id: 'mj', m: 'sw' }], ['suttL', 53, 56, 17, { id: 'su', m: 'sw' }], ['nor', 79, 58, 14, { m: 'sw' }]],
      [...H3, ['k_norp', 86, 32, 20], ['norO', 44, 57, 21, { id: 'no', m: 'stare' }], ['k_hokN', 65, 60, 10, { id: 'hk', m: 'sw' }], ['ppul', 14, 59, 12, { m: 'hop' }]],
      [['hills', 82, 4, 38, { f: 1 }], ['k_norj', 16, 32, 18], ['psun', 66, 20, 11, { id: 's1', up: -8, m: 'fl' }], ['psun', 86, 18, 10, { id: 's2', up: -8, m: 'fl' }], ['norHJ', 35, 57, 17, { id: 'nr', m: 'sw' }], ['suttp', 76, 56, 16, { f: 1, id: 'su', m: 'sw' }]]],
    t3_end_face: [
      [['hills', 16, 10, 34], ['hills', 88, 8, 36, { f: 1 }], ['k_gidu', 13, 32, 17], ['k_gidu', 54, 51, 22], ['k_hokN', 34, 60, 9, { id: 'hk', m: 'hop' }], ['nor', 84, 57, 14, { f: 1, m: 'sw' }], ['ppul', 96, 59, 11, { f: 1, m: 'sw' }]],
      [['hills', 24, 4, 38], ['hills', 86, 8, 34, { f: 1 }], ['k_gidu', 76, 50, 22], ['k_hokL', 77, 50.5, 9, { id: 'hk', up: 18.5, m: 'sw' }], ['vil', 26, 57, 16, { id: 'vl', m: 'sw' }]],
      [['hills', 16, 8, 34], ['hills', 54, 2, 44, { f: 1 }], ['pmoon', 14, 18, 9, { up: 13, m: 'fl' }], ['k_gidu', 80, 48, 21], ['k_hokN', 81, 48.5, 9, { id: 'hk', up: 17.5, m: 'sw' }], ['kidp', 30, 58, 14, { m: 'sw' }], ['nor', 15, 57, 14, { m: 'sw' }]]],
  });
}
// 말풍선 거두기, 높은 데 있는 인형의 말풍선은 그 높이만큼 올려 띄우기
const sayOff = id => { const e = id ? DOLL(id) : BK.el; if (e) e.querySelectorAll('.say').forEach(q => q.remove()); }, saySky = (id, t, h) => { dollSay(id, t, h); const e = DOLL(id), q = e && e.querySelector('.say'); if (q) q.sky = 1; };
const OPEN3 = [
  [dayOn, [1.5, () => { snd('ttuk'); dollSay('norHJ', 'v_in1'); }], [2.4, () => { snd('ttuk'); addPop('k_w_얼쑤', 62, 34, 8, { up: 8, m: 'fl' }); }]],
  [dayOn, [.8, () => dollGo('nr', { x: 46, s: 3.4, m: 'sw' })], [2.4, nightOn[1]], [3.2, () => snd('gust')], [4.6, () => dollGo('nr', { x: 63, s: 2, m: 'sw' })]],
  [nightOn, [1.1, () => { dollGo('sz', { x: 66, s: 2, m: 'hop' }); }], [1.6, () => dollGo('ppul', { x: 81, s: 2, m: 'hop' })], [2, () => dollGo('kbJ', { x: 93, s: 2, m: 'hop' })], [3.9, () => dollSay('ppul', 'v_in2')]],
  [nightOn, [1.2, () => dollSay('sz', 'v_in5', 88)], [3.6, () => { sayOff('sz'); snd('popup'); dollSay('nr', 'v_in6'); }], [5.6, () => audSay('k', LN('t3_v_in3')[0])]],
  [nightOn, [1, () => { snd('jar'); addPop('k_chest', 48, 58, 11, { id: 'g1' }); }], [1.5, () => { snd('coin'); addPop('k_heap', 56, 48, 16, { id: 'g2' }); }], [2.6, () => { snd('snap'); dollSwap('nr', 'norO'); dollPuff(25, 47, '#ffd9b0'); const e = DOLL('hk'); if (e) { e.style.setProperty('--up', '-8em'); } }], [3, () => { snd('plop'); dollGo('hk', { x: 60, y: 60, up: 0, s: 1, m2: 'hop', m: 'sw' }); }], [4.2, () => dollSay('sz', 'v_in4', 88)]],
  [nightOn, [1.6, () => { snd('ttuk'); dollGo('bk', { x: 78, s: 1.1, m2: 'hop', m: 'sw' }); }], [2.9, () => { snd('popup'); dollSwap('bk', 'bakJ'); dollSay('bk', 'v_in7'); }]],
  [dayOn, [.3, () => SND.music('none')], [.6, () => audSay('g', LN('t3_v_in8')[0])], [3.4, () => audSay('g', '')], [1.4, () => { snd('gulp'); dollOut('s1'); }], [2.2, () => { snd('gulp'); dollOut('s2'); }], [3.2, () => { addPop('k_malE', 66, 48, 9, { id: 'ml', up: 11, m: 'fl' }); dollSwap('tg', 'norS'); }]],
];
// ── 셋째 책을 처음 펼칠 때: 아무 소리도 없이 빈 말풍선만 자꾸 솟는다. 글씨도 하나씩 사라진다
function glitch3(t, K, next) {
  SND.music('none'); pageOff(); audSay('k', ''); BK.el.classList.remove('ok', 'fast'); dollOut('ml'); const A = BK.tx.flatMap(p => [...p.children]);
  [[27, 40, 10, 9], [73, 44, 11, 8], [40, 30, 9, 13], [62, 28, 10, 14], [16, 56, 9, 6], [85, 57, 9, 5]].forEach(([x, y, w, up], i) => cue(() => { addPop('k_malE', x, y, w, { id: 'mb' + i, up, m: 'fl' }); swapPop('tg', i % 2 ? 'norO' : 'norS'); const e = DOLL('tg'); if (e) e.querySelector('canvas').className = 'hop'; }, 500 + i * 560));
  A.forEach((e, i) => cue(() => { e.style.transition = 'opacity .5s'; e.style.opacity = 0; }, 1100 + (i * 37 % A.length) * 62)); cue(() => { BK.el.classList.add('dark'); BK.tx.forEach(p => p.classList.add('gone')); }, 4700); cue(() => { for (let i = 0; i < 6; i++) dollOut('mb' + i); swapPop('tg', 'norO'); const e = DOLL('tg'); if (e) e.querySelector('canvas').className = 'shiver'; }, 5000);
  helpOn(K, next, 5600, 7900); cue(() => { const b = BK.el.querySelector('.help'); if (!b) return; b.classList.add('mute'); b.setAttribute('aria-label', '빈 말풍선에 손 대기'); BK.el.querySelector('.nx b').textContent = '빈 말풍선에 손을 대 보자'; }, 7910);
}
// 마지막 도장: 혹이 데굴데굴 굴러와 볼로 여섯째 장에 콩 찍는다
function endSeal3(f) {
  sayOff();  for (const k of ['hk', 'k_hokN', 'k_hokL']) dollOut(k); const e = h('div', { cls: 'fin two three ' + f }, h('small', { text: DB.stages.t3.name }), sixRow({ 1: 1, 2: 1, 3: 1, 4: 1, 5: 1 }, 6), h('b', { text: '이야기 완성!' }), h('span', { text: ENDN[f][0] }), h('small', { cls: 'fl2', text: ENDN[f][2] }), h('div', { cls: 'mm' }, paper('k_hokL'))); BK.el.append(e);
  pageOff(); [250, 600, 950].forEach(t => cue(() => snd('plop'), t)); cue(() => snd('drum'), 1250); cue(() => { snd('stamp'); snd('ttuk'); BK.el.classList.add('shake1'); }, 1640); cue(() => snd('chime'), 2300); pageBusy(2.9); BK.el.classList.remove('fast'); pageWait(); BK.el.querySelector('.nx b').textContent = '책 덮기'; snd('inkfix');
}

// ── 이야기 한 벌
BOOKS.t3 = {
  short: '혹부리', BIGSAY: /^(sutt|jsp|halm|sang|ssh|mj|hk|sz$|su$|k_hok)/, CHP: { 1: 'r1', 2: 'r2', 3: 'r3', 4: 'r4r r4m', 5: 'r5', 6: 'r6' }, TALEQ: { a: '달아난 혹은 어디로 갔을까', b: '혹에게 뭐라고 말할까' },
  ENDN: { right: ['혹 하나 떼려다', 'norHJ', '포근한 이야기'], mine: ['떠돌이 풍물패', 'hokG', '들썩들썩한 이야기'], wash: ['꼬끼오 장원', 'suttL', '기가 막힌 이야기'], face: ['메아리 고개', 'echoP', '아련한 이야기'] },
  PATHS: { 'right/right': '혹 하나 떼려다', 'right/mine': '메아리 고개', 'mine/right': '꼬끼오 장원', 'mine/mine': '떠돌이 풍물패' },
  CLUE: {
    right: ['혹이 볼로 돌아가면, 이번에는 누가 혹을 부러워하게 될까?', '3장과 5장에서 무엇을 고르느냐에 따라 갈라진다.', '3장에서도 5장에서도 ‘제대로’를 고른다.'],
    mine: ['시끌벅적한 장터를 지나온 혹이 제 노래를 지으면, 어떤 노래가 될까?', '3장과 5장에서 무엇을 고르느냐에 따라 갈라진다.', '3장에서도 5장에서도 ‘맘대로’를 고른다.'],
    wash: ['노래판을 열어 놓고 볼로 돌아가 버리면, 일등은 누구 차지일까?', '3장과 5장에서 서로 다르게 골라야 나온다.', '3장에서는 ‘맘대로’, 5장에서는 ‘제대로’를 고른다.'],
    face: ['조용한 마을에 갔던 혹이 제 노래를 부르고 싶어 하면, 어디서 부를까?', '3장과 5장에서 서로 다르게 골라야 나온다.', '3장에서는 ‘제대로’, 5장에서는 ‘맘대로’를 고른다.'], bam: CLUE.bam,
  },
  READK: (a, b, M) => ['r1', 'r1n', 'r2', 'r2n', 'r3', 'r3n', 'r3x', ...(M ? ['pkm', 'a_mine', 'r4m', 's2', 's1'] : ['a_right', 'pk', 'r4r', 'h1', 'h2']), 'r5', 'r5n', 'b_' + b, 'r6', 'why', 'p6b', 'say'],
  READP: {
    r1: { L: [['hills', 20, 6, 32], ['hills', 82, 4, 36, { f: 1 }], ['k_norj', 16, 32, 19], ['k_dangs', 90, 30, 16], ['suttp', 66, 55, 18, { m: 'shiver' }], ['norS', 38, 57, 14, { m: 'sw' }], ['kidp', -4, 59, 12, { m: 'hop' }]], say: ['kidp', 'v_quiet1', 0] },
    r1n: { t: 'v_r_r1n', L: [['hills', 82, 4, 36, { f: 1 }], ['k_norj', 14, 30, 18], ['psun', 60, 20, 11, { id: 's1', up: -8, m: 'fl' }], ['k_pad1', 22, 61, 8, { id: 'd1' }], ['k_pad2', 35, 58, 8, { id: 'd2' }], ['k_pad3', 48, 61, 8, { id: 'd3' }], ['kidp', 10, 59, 12, { m: 'hop' }], ['suttp', 78, 55, 20, { id: 'su', m: 'sw' }]], say: ['su', 'v_sp2a', 0] },
    r2: { L: [['hills', 50, 4, 42], ['k_sotd', 8, 30, 14], ['k_sotd', 24, 28, 12, { f: 1 }], ['jsp', 82, 50, 23, { m: 'stare' }], ['nor', -6, 57, 14, { m: 'hop' }], ['kidp', -16, 59, 12, { m: 'hop' }]], say: ['nor', 'v_m6', 0] },
    r2n: { t: 'v_r_r2n', L: [['hills', 50, 4, 42], ['k_wonT', 22, 42, 14, { id: 'w1' }], ['k_wonT', 78, 42, 14, { id: 'w2', f: 1 }], ['halmp', 92, 50, 18, { f: 1 }], ['jsp', 50, 56, 22, { id: 'jsp', m: 'hop' }], ['kidp', 9, 59, 12, { m: 'sw' }]], say: ['', '', 0] },
    r3: { L: [['hills', 50, 4, 42], ['k_cheong', 7, 32, 14], ['k_cheong', 93, 32, 14, { f: 1 }], ['kbK', 38, 42, 12, { m: 'sw' }], ['gkp', 63, 42, 12, { m: 'sw' }], ['k_hok0', 50, 58, 12], ['sangp', 24, 56, 19, { m: 'sw' }], ['ppul', 72, 59, 12, { f: 1, m: 'hop' }], ['kbJ', 86, 56, 13, { m: 'hop' }]], say: ['sangp', 'v_e2c', 0] },
    r3n: { t: 'v_r_r3n', L: [['hills', 50, 4, 42], ['k_cheong', 92, 32, 14, { f: 1 }], ['k_bukt', 14, 34, 16], ['sangW', 54, 56, 22, { id: 'sz', m: 'sw' }], ['nor', 22, 57, 14, { m: 'sw' }], ['ppul', 80, 59, 12, { f: 1, m: 'hop' }]], say: ['ppul', 'v_e3', 0] },
    r3x: { t: 'p3x', L: [['hills', 50, 4, 42], ['k_cheong', 8, 32, 14], ['k_hokN', 48, 57, 11, { m: 'hop' }], ['kidp', 20, 59, 13, { m: 'sw' }]], say: ['kidp', 'v_wait', 0] },
    a_right: { L: [['hills', 50, 4, 42], ['k_cheong', 7, 32, 14], ['pine', 93, 30, 16], ['k_hokN', 38, 59, 10, { m: 'hop' }], ['ppul', 12, 59, 11, { m: 'hop' }]], say: ['ppul', 'v_r3r', 0] },
    pk: { t: 'v_r_pk', L: [['hills', 50, 4, 42], ['k_cheong', 7, 32, 14], ['k_cheong', 93, 32, 14, { f: 1 }], ['sangp', 30, 55, 20, { id: 'sz', m: 'sw' }], ['ppul', 12, 59, 11, { m: 'hop' }], ['bakJ', 68, 57, 18, { id: 'bk', m: 'sw' }], ['k_hokN', 124, 60, 9, { id: 'hk' }]], say: ['', '', 0] },
    pkm: { t: 'v_r_pkm', L: [['hills', 50, 4, 42], ['k_cheong', 7, 32, 14], ['k_cheong', 93, 32, 14, { f: 1 }], ['sangp', 30, 55, 20, { id: 'sz', m: 'sw' }], ['ppul', 12, 59, 11, { m: 'hop' }], ['bakJ', 64, 57, 18, { id: 'bk', m: 'sw' }]], say: ['', '', 0] },
    a_mine: { L: [['hills', 24, 4, 34], ['k_norp', 76, 38, 26], ['k_hokL', 24, 59, 10, { m: 'hop' }], ['nor', -6, 57, 14, { m: 'hop' }], ['ppul', -16, 59, 11, { m: 'hop' }]], say: ['ppul', 'v_e3m', 0] },
    r4r: { L: [['hills', 82, 4, 34], ['k_bakj', 18, 32, 21], ['k_gamT', 92, 32, 15], ['bakT', 50, 57, 18, { id: 'bk', m: 'sw' }], ['norS', 76, 57, 15, { f: 1, m: 'sw' }], ['ppul', 14, 59, 11, { m: 'sw' }]], say: ['ppul', 'v_s4_r', 1] },
    h1: { t: 'v_r_h1', L: [['hills', 24, 4, 34], ['k_bakj', 88, 32, 18], ['sshp', 50, 56, 27, { id: 'sh', m: 'shiver' }], ['ppul', 13, 59, 12, { m: 'hop' }]], say: ['ppul', 'v_s4_r', 2] },
    h2: { t: 'v_r_h2', L: [['hills', 82, 4, 34], ['k_bakj', 14, 32, 19], ['k_gamT', 91, 32, 14], ['bakJ', 40, 57, 17, { m: 'sw' }], ['nor', 61, 57, 15, { m: 'hop' }], ['ppul', 80, 59, 11, { f: 1, m: 'hop' }]], say: ['ppul', 'v_e4r', 0] },
    r4m: { L: [['hills', 50, 4, 42], ['k_norp', 52, 36, 28], ['mjp', 18, 57, 18, { m: 'sw' }], ['suttp', 53, 55, 16, { id: 'su', m: 'hop' }], ['vil', 82, 58, 16, { m: 'hop' }]], say: ['mjp', 'v_h_none', 0] },
    s2: { t: 'v_r_s2', L: [['hills', 50, 4, 42], ['k_norp', 50, 34, 26], ['suttL', 32, 56, 18, { m: 'hop' }], ['norO', 66, 57, 16, { m: 'hop' }]], say: ['norO', 'v_b4_m', 0] },
    s1: { t: 'v_r_s1', L: [['hills', 50, 4, 42], ['k_norp', 80, 34, 24], ['mjL', 40, 56, 21, { m: 'hop' }], ['vil', 76, 58, 15, { m: 'hop' }], ['ppul', 14, 59, 12, { m: 'hop' }]], say: ['ppul', 'v_e4m', 0] },
    r5: { L: [['hills', 18, 10, 34], ['hills', 86, 8, 36, { f: 1 }], ['k_gidu', 10, 32, 18], ['k_gidu', 91, 30, 20, { f: 1 }], ['kidp', 32, 58, 14, { m: 'sw' }], ['echop', 72, 56, 14, { f: 1, m: 'sw' }]], say: ['echop', 'v_bump', 0] },
    r5n: { t: 'v_r_r5n', L: [['hills', 20, 6, 34], ['k_gulb', 78, 36, 26], ['k_so1', 18, 38, 9, { up: 12, m: 'fl' }], ['k_so6', 37, 36, 10, { up: 16, m: 'fl' }], ['k_so7', 56, 44, 10, { up: 9, m: 'fl' }], ['kidp', 26, 59, 13, { m: 'sw' }], ['k_hokZ', 66, 60, 10, { m: 'sw' }]], say: ['kidp', 'v_sd7', 0] },
    b_right: { L: [['hills', 20, 6, 34], ['k_gulb', 84, 34, 22], ['nor', 14, 57, 14, { m: 'sw' }], ['kidp', 33, 58, 13, { m: 'sw' }], ['k_hokO', 58, 58, 13, { id: 'hk', m: 'sw' }]], say: ['nor', 'v_e5', 0] },
    b_mine: { L: [['hills', 82, 6, 34, { f: 1 }], ['k_gulb', 14, 34, 22], ['kidp', 40, 58, 13, { m: 'hop' }], ['k_hokO', 62, 58, 13, { id: 'hk', m: 'hop' }], ['ppul', 88, 59, 11, { f: 1, m: 'sw' }]], say: ['ppul', 'v_r5a', 0] },
    r6: { L: [['hills', 50, 4, 42], ['k_gidu', 8, 30, 18], ['k_gidu', 93, 30, 18, { f: 1 }], ['hkO', 56, 56, 23, { id: 'hk', m: 'sw' }], ['kidp', 22, 59, 13, { m: 'sw' }]], say: ['', '', 0] },
    why: { t: 'v_r_why', L: [['hills', 50, 4, 42], ['k_gidu', 92, 30, 18, { f: 1 }], ['hkS', 66, 56, 27, { id: 'hk', f: 1, m: 'prowl' }], ['kidp', -4, 59, 13, { m: 'hop' }]], say: ['hk', 'v_tire', 0] },
    p6b: { L: [['hills', 50, 4, 42], ['hkS', 82, 48, 22, { f: 1, m: 'shiver' }], ['norS', 38, 57, 17, { m: 'sw' }], ['kidp', 16, 59, 12, { m: 'sw' }]], say: ['norS', 'v_r5c', 0] },
    say: { t: 'v_r_say', L: [['hills', 50, 4, 42], ['suttL', 8, 50, 15, { m: 'hop' }], ['sangL', 92, 50, 17, { f: 1, m: 'hop' }], ['nor', 28, 57, 15, { m: 'sw' }], ['kidp', 45, 59, 12, { m: 'sw' }], ['hkO', 68, 56, 20, { id: 'hk', m: 'sw' }]], say: ['hk', 'v_yes3', 0] },
  },
  READACT: {
    r1: [nightOn, [.8, () => dollGo('kidp', { x: 21, s: 2, m: 'sw' })], [2, () => { const e = DOLL('norS'); if (e) addPop('k_malE', 47, 50, 8, { up: 10, m: 'fl' }); }]],
    r1n: [nightOn, [.8, () => { dollGo('kidp', { x: 22, up: 6.4, s: .6, m: 'hop' }); }], [1.4, () => { snd('drum'); addPop('k_w_덩', 14, 40, 7, { up: 11, m: 'fl' }); dollGo('kidp', { x: 35, s: .6, m: 'hop' }); }], [2.1, () => { snd('ttuk'); addPop('k_w_기덕', 27, 37, 7, { up: 13.5, m: 'fl' }); dollGo('kidp', { x: 48, s: .6, m: 'hop' }); }], [2.8, () => { snd('drum'); addPop('k_w_쿵', 40, 40, 7, { up: 11, m: 'fl' }); BK.el.classList.add('shake1'); }], [3.5, () => { dollSwap('su', 'suttL'); snd('crow'); BK.el.classList.remove('nightb'); dollGo('s1', { up: 12, s: 2, m2: 'fl', m: 'fl' }); }]],
    r2: [dayOn, [.8, () => { dollGo('nor', { x: 40, s: 2.6, m: 'sw' }); dollGo('kidp', { x: 26, s: 2.6, m: 'sw' }); }]],
    r2n: [[1, () => { snd('bell'); addPop('k_w_딸랑', 24, 34, 7, { id: 'l1', up: 13, m: 'fl' }); }], [1.4, () => { dollGo('jsp', { x: 32, s: .7, m2: 'hop', m: 'hop' }); }], [2.4, () => { snd('bell'); dollOut('l1'); addPop('k_w_딸랑', 77, 34, 7, { id: 'l2', up: 13, m: 'fl' }); }], [2.8, () => { dollGo('jsp', { x: 66, s: .9, m2: 'hop', m: '' }); }], [3.7, () => { snd('heavy'); dollPuff(66, 50, '#e8d0a8'); BK.el.classList.add('shake1'); dollGo('jsp', { r: 16, s: .3, m2: 'stare', m: 'stare' }); }]],
    r3: [nightOn, [1.4, () => { dollSize('k_hok0', 1.12, .4); snd('heavy'); }], [2.2, () => { dollSize('k_hok0', 1.24, .4); snd('heavy'); }]],
    r3n: [nightOn, [1.4, () => { snd('chime'); }], [3, () => { dollSwap('sz', 'sangL'); }]],
    r3x: [nightOn, [1.2, () => { snd('slip'); dollGo('k_hokN', { x: 118, s: 2.4, m2: 'hop', m: '' }); }]],
    a_right: [nightOn, [.6, () => dollGo('k_hokN', { x: 86, s: 4.2, m2: 'hop', m: 'hop' })]],
    pk: [nightOn, [.7, () => dollSay('bk', 'v_in7', 88)], [3.2, () => { snd('heavy'); sayOff('bk'); dollSwap('bk', 'bakS'); BK.el.classList.add('shake1'); }], [4, () => { snd('slip'); dollGo('hk', { x: 70, y: 57, up: 9, s: .8, m2: 'hop', m: '' }); }], [4.9, () => { snd('plop'); dollOut('hk'); dollSwap('bk', 'bakT'); dollPuff(65, 46, '#ffd9b0'); }]],
    pkm: [nightOn, [.7, () => dollSay('bk', 'v_in7', 88)], [3.2, () => { snd('heavy'); sayOff('bk'); dollSwap('bk', 'bakS'); BK.el.classList.add('shake1'); }], [4.6, () => { snd('dash'); dollGo('bk', { x: 120, s: 2.4, m: '' }); }]],
    a_mine: [dayOn, [.6, () => dollGo('k_hokL', { x: 60, s: 2.4, m2: 'hop', m: 'hop' })], [1.4, () => { dollGo('nor', { x: 36, s: 2.6, m: 'hop' }); dollGo('ppul', { x: 22, s: 2.6, m: 'hop' }); }], [2, () => snd('luck')]],
    r4r: [dayOn, [1.6, () => { snd('plop'); addPop('k_w_야호', 36, 34, 7, { up: 11, m: 'fl' }); }], [2.4, () => { snd('plop'); addPop('k_w_야호', 62, 34, 7, { up: 12, m: 'fl' }); }]],
    h1: [[1, () => { snd('heavy'); BK.el.classList.add('shake1'); }], [3.4, () => { dollSwap('sh', 'sshL'); snd('luck'); }]],
    h2: [[1.2, () => snd('gust')]],
    r4m: [[1.2, () => { snd('drum'); }], [2, () => { dollSwap('su', 'suttL'); snd('luck'); }]],
    s2: [[1.4, () => addPop('k_w_얼쑤', 33, 34, 8, { up: 11, m: 'fl' })], [2.2, () => { snd('crow'); addPop('k_w_꼬끼오', 67, 34, 8, { up: 10, m: 'fl' }); }]],
    s1: [[1.4, () => { snd('chime'); addPop('k_w_맹꽁', 40, 30, 8, { up: 13, m: 'fl' }); }], [2.4, () => snd('luck')]],
    r5: [[1.2, () => { dollSay('kidp', 'v_n_f1'); }]],
    r5n: [nightOn, [1.4, () => snd('chime')]],
    b_right: [nightOn, [2.4, () => { snd('gulp'); dollSwap('hk', 'k_hokW'); dollSize('hk', 1.5, 1.2); BK.el.classList.add('shake1'); }]],
    b_mine: [nightOn, [2.4, () => { snd('gulp'); dollSwap('hk', 'k_hokW'); dollSize('hk', 1.5, 1.2); BK.el.classList.add('shake1'); }]],
    r6: [nightOn, [1.1, () => { snd('popup'); dollSwap('hk', 'hkm1'); dollSay('hk', 'v_mask1', 88); }], [2.7, () => { snd('popup'); dollSwap('hk', 'hkm2'); dollSay('hk', 'v_mask2', 88); }], [4.3, () => { snd('popup'); dollSwap('hk', 'hkm3'); dollSay('hk', 'v_mask3', 88); }]],
    why: [nightOn, [.8, () => dollGo('kidp', { x: 26, s: 1.8, m: 'sw' })], [2.8, () => dollSwap('hk', 'hkW')]],
    p6b: [nightOn],
    say: [[.2, () => BK.el.classList.remove('nightb')], [1.3, () => { snd('wish'); dollSay('nor', 'v_sp1a'); }], [3.6, () => { snd('take'); dollPuff(68, 46, '#fff2b0'); dollSay('hk', 'v_no3', 88); }], [5.4, () => { dollSwap('hk', 'hkL'); }]],
  },
  ENDACT: {
    right: [
      [dayOn, [1.6, () => dollSay('nr', 'v_n_r1')], [3.8, () => { dollSwap('hk', 'k_hokL'); dollSay('hk', 'v_home', 88); }], [5.4, () => { snd('slip'); sayOff('hk'); dollGo('hk', { x: 29, y: 57, up: 9, s: .9, m2: 'hop', m: '' }); }], [6.4, () => { dollOut('hk'); dollSwap('nr', 'norHJ'); dollPuff(28, 46, '#ffd9b0'); snd('take'); }]],
      [[1.2, () => { snd('luck'); addPop('k_w_얼쑤', 58, 32, 8, { up: 11, m: 'fl' }); }], [3.2, () => { snd('munch'); dollSay('nr', 'v_n_r2'); }]],
      [[1.4, () => { snd('ttuk'); dollGo('bk', { up: 3, s: .2 }); }], [1.65, () => dollGo('bk', { up: 0, s: .2, m: 'hop' })], [2, () => dollSay('bk', 'v_n_r3')], [4.4, () => { snd('dash'); dollGo('bk', { x: 120, s: 2.4, m: '' }); }]]],
    mine: [
      [dayOn, [1.3, () => { snd('crow'); dollSwap('hk', 'k_hokL'); dollSay('hk', 'v_n_m1', 88); addPop('k_w_꼬끼오', 34, 36, 8, { up: 11, m: 'fl' }); }], [2.7, () => { snd('plop'); addPop('k_w_맹꽁', 67, 36, 8, { up: 11, m: 'fl' }); }]],
      [[1.1, () => { snd('drum'); addPop('k_w_덩', 38, 26, 7, { up: 13, m: 'fl' }); }], [1.7, () => { snd('chime'); addPop('k_w_얼쑤', 66, 26, 8, { up: 13, m: 'fl' }); }], [2.6, () => dollSay('ppul', 'v_n_m2')]],
      [[.7, () => { [['hk', 74], ['norJ', 58], ['sz', 42], ['ppul', 27], ['kidp', 15]].forEach(([k, x]) => dollGo(k, { x, s: 3.6, m2: 'hop', m: 'hop' })); }], [4.6, () => { snd('luck'); dollSay('hk', 'v_home_mine', 88); }]]],
    wash: [
      [dayOn, [1, () => { snd('drum'); }], [1.7, () => dollSay('mj', 'v_n_w1', 88)], [2.6, () => { snd('win1'); dollPuff(53, 40, '#ffe28a'); dollGo('su', { up: 4, s: .3 }); addPop('k_w_얼쑤', 74, 30, 8, { up: 10, m: 'fl' }); }], [3, () => dollGo('su', { up: 0, s: .3, m: 'hop' })]],
      [[2, () => dollSay('no', 'v_n_w2')], [3.4, () => { dollSwap('hk', 'k_hokL'); snd('munch'); }]],
      [nightOn, [1.1, () => { snd('crow'); dollSay('nr', 'v_n_w3'); }], [1.7, () => { BK.el.classList.remove('nightb'); dollGo('s1', { up: 12, s: 1.6, m2: 'fl', m: 'fl' }); }], [3.8, () => { snd('crow'); dollSwap('su', 'suttO'); dollGo('s2', { up: 13, s: 1.6, m2: 'fl', m: 'fl' }); }], [5.4, () => dollSay('nr', 'v_home_wash')]]],
    face: [
      [dayOn, [.9, () => { snd('climb'); dollGo('hk', { x: 47, y: 53, s: .9, m2: 'hop', m: 'hop' }); }], [1.9, () => { snd('climb'); dollGo('hk', { x: 55, y: 51.5, up: 18.5, s: 2.2, m2: 'climbs', m: '' }); }], [4.3, () => { dollSwap('hk', 'k_hokL'); snd('chime'); }]],
      [[1.2, () => dollSay('vl', 'v_n_f1')], [2.9, () => { snd('growl_s'); saySky('hk', 'v_n_f1', 92); }], [5.2, () => { dollSwap('hk', 'k_hokO'); saySky('hk', 'v_n_f2', 92); }]],
      [nightOn, [1.2, () => dollSay('kidp', 'v_n_f1')], [3, () => dollSwap('hk', 'k_hokO')], [5, () => { dollSwap('hk', 'k_hokL'); snd('chime'); saySky('hk', 'v_home_face', 92); }]]],
  },
};
// ── 꿈나라의 자리: [열쇠, 그림, 가로, 세로(발), 크기, 몸짓]
const DCAST3 = {
  right: [['x', 'k_norj', 13, 48, 20, ''], ['nor', 'norHJ', 34, 50, 17, 'sw'], ['bak', 'bakJ', 55, 50, 16, 'hop'], ['pp', 'ppul', 71, 51, 12, 'sw'], ['me', 'ME', 86, 51, 13, 'sw']],
  mine: [['x', 'k_bukt', 11, 49, 19, ''], ['hk', 'hokG', 32, 50, 14, 'hop'], ['sz', 'sangL', 51, 50, 19, 'sw'], ['pp', 'ppul', 68, 51, 12, 'hop'], ['me', 'ME', 84, 51, 14, 'sw']],
  wash: [['x', 'k_norp', 80, 48, 25, ''], ['x2', 'pmoon', 50, 20, 9, 'fl'], ['rk', 'suttL', 22, 50, 18, 'sw'], ['nor', 'norHJ', 43, 50, 16, 'sw'], ['me', 'ME', 63, 52, 13, 'sw']],
  face: [['x', 'k_gidu', 22, 50, 24, ''], ['x2', 'k_gidu', 93, 47, 18, ''], ['hk', 'k_hokL', 22.5, 28.5, 10, 'sw'], ['me', 'ME', 50, 51, 15, 'sw'], ['nor', 'norJ', 72, 50, 15, 'sw']],
  hid: [['nor', 'norJ', 11, 46, 15, 'sw'], ['hk', 'k_hokL', 27, 45, 11, 'hop'], ['hk2', 'hokG', 41, 44.5, 12.5, 'hop'], ['hk3', 'hokC', 56, 44.5, 12, 'hop'], ['hk4', 'hokM', 70, 45.5, 12.5, 'sw'], ['rk', 'suttL', 87, 46, 16, 'sw'], ['me', 'ME', 21, 53.5, 12, 'sw'], ['tb', 'k_sang', 50, 53, 21, ''], ['who', 'whoP', 65, 51.5, 8, '']],
};

// ── 보스 이름 옆의 둥근 얼굴
Object.assign(RIGF, { suttak: ['suttak', { face: 's' }, 112, 14, 300, '#3f7f98'], jseung: ['grandpa', {}, 104, 90, 304, '#5f7a4a'], sangs: ['sangs', { face: 's' }, 112, 40, 288, '#c2513c'], ssh: ['ssh', { face: 's' }, 60, 150, 392, '#5f8a6a'], mjudge: ['mjudge', {}, 106, 110, 300, '#c2703c'], echo3: ['echo3', {}, 110, 40, 300, '#5a5f9a'], hokK: ['hokK', { face: 's' }, 66, 96, 380, '#7a3b5a'] });

// ── 설명서에 더하는 것
const GMEET3 = { pad: 'pad3', bell: 'bell3', jar: 'jar3', echo: 'echo', cush: 'cush', rock: 'rock3', b0: 'pad3', b1: 'jar3', b2: 'say4' };
{
  const G0 = Object.assign({}, GCAT); for (const k in G0) delete GCAT[k]; for (const k in G0) { GCAT[k] = G0[k]; if (k === 'tale2') GCAT.tale3 = '「혹부리 영감」에서'; }
  const N = [['pad3', 'tale3', '북 발판', 't:pad1', ['hero', 'v_h_pad1', 't3'], '1장, 6장'], ['bell3', 'tale3', '워낭 기둥', 't:wonT', ['halm', 'v_h_bell1', 't3'], '2장'], ['jar3', 'tale3', '소리를 담는 항아리', 't:empj', ['ppul', 'v_h_jar1', 't3'], '3장, 6장'], ['echo', 'tale3', '따라 치는 자리', 't:w_쿵', ['ppul', 'v_h_echo1', 't3'], '4장 건넛마을'], ['cush', 'tale3', '빛나는 방석', 't:bangs', ['ppul', 'v_h_cush1', 't3'], '4장 장터'], ['rock3', 'tale3', '금 간 바위', 't:bawiC', ['ppul', 'v_h_rock1', 't3'], '5장'], ['say4', 'tale3', '말할 사람 곁으로', 'p:norO', ['ppul', 'v_h_b21', 't3'], '6장'], ['why3', 'tale3', '혹의 대답', 'p:k_hokN', null, '6장, 마지막 싸움 앞'],
    ...['mgong', 'wnang', 'dadm', 'janggu', 'pungg', 'gokk', 'onggi', 'ttara'].map(k => [k, 'foe', '', 'f:' + k])];
  for (const g of N) { GI[g[0]] = g; if (g[1] === 'foe') GUIDE.splice(GUIDE.findIndex(q => q[0].startsWith('r_')), 0, g); else GUIDE.push(g); }
}
