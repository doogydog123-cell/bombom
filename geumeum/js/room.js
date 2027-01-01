// 할머니 댁 다락방: 이야기를 여는 곳이자 돌아오는 곳. 할머니가 책을 읽어 주시고, 아이와 함께 책을 들여다보다가 이상한 일이 벌어진다
// 방은 겹겹이 세운 종이로 만든다. 글은 talks 의 한 줄 "할머니(몸짓): 할 말", 이름이 없으면 책의 말이다. book2.js 다음에 불러온다
const RM = { el: null, face: {}, ln: 0 };
const rp = n => { if (!PAPER[n] && ROOMP[n]) paperCut(n, ROOMP[n], 8); return paper(n); };
Object.assign(LAZYP, ROOMP); for (const n of ['trunk', 'pages']) LAZYP[n] = g => pile(g, [n]);
ROOMP.kd_hm = g => { g.translate(256, 256); g.scale(1.62, 1.62); g.translate(-262, -216); pile(g, ['ch_hairB', 'ch_head']); chEyes(g); L(g, [[204, 208], [230, 203]], '#38406e', 6); L(g, [[322, 208], [298, 203]], '#38406e', 6); P(g, 'M248 291 Q264 305 280 291', null, 6); pile(g, ['ch_bang']); };

// ── 방의 벽과 마루. 한 번만 그려 두고 쓴다
const ROOMC = {};
function roomPic(k) {
  if (ROOMC[k]) return ROOMC[k]; const c = ROOMC[k] = document.createElement('canvas'), g = c.getContext('2d'), r = seedR(31); c.width = 1600; c.height = 900; g.lineJoin = g.lineCap = 'round'; const edge = (d, w) => { g.save(); g.shadowColor = '#1a0f22aa'; g.shadowBlur = 26; g.shadowOffsetY = 10; P(g, d, null, w || 15, '#fffaf0'); g.restore(); };
  if (k === 'wall' || k === 'wallR') { const wet = k === 'wallR'; /* 여섯째 책을 읽는 밤에는 비가 온다: 별이 없다 */
    g.fillStyle = lin(g, 0, 0, 0, 620, '#54405f', '#7a5458'); g.fillRect(0, 0, 1600, 900); for (let i = 0; i < 9; i++) { const y = i * 74; g.fillStyle = i % 2 ? '#0000000d' : '#ffffff0a'; g.fillRect(0, y, 1600, 74); L(g, [[0, y], [1600, y]], '#3a2742', 5); for (let j = 0; j < 4; j++) { const x = (r() * 1600) | 0; L(g, [[x, y + 4], [x, y + 70]], '#3a274299', 4); L(g, [[x + 60, y + 30 + r() * 20], [x + 150 + r() * 80, y + 34 + r() * 16]], '#ffffff14', 4); } }
    // 밖은 달 없는 밤. 별만 있다
    const W0 = 'M720 98 L1010 98 Q1030 98 1030 118 L1030 372 Q1030 392 1010 392 L720 392 Q700 392 700 372 L700 118 Q700 98 720 98Z'; edge(W0, 58); P(g, W0, null, 42); P(g, W0, null, 30, '#9a6446'); P(g, W0, lin(g, 0, 98, 0, 392, '#101640', '#2f3f86'), 0);
    clipIn(g, W0, () => { if (wet) { g.fillStyle = lin(g, 0, 98, 0, 392, '#0c1030', '#28335f'); g.fillRect(690, 90, 350, 310); for (const [x, y, w] of [[748, 140, 74], [850, 124, 92], [962, 146, 78], [800, 170, 70], [916, 176, 84]]) E(g, x, y, w, 24, '#1c2450', 0); } else for (let i = 0; i < 34; i++) { const x = 706 + r() * 318, y = 104 + r() * 200, s = 1.2 + r() * 2.6; E(g, x, y, s, s, i % 4 ? '#fff6d8' : '#a9c8ff'); } P(g, 'M690 400 L690 330 Q760 262 832 318 Q900 250 966 306 Q1010 276 1040 300 L1040 400Z', '#1a2350', 0); P(g, 'M690 400 L690 362 Q780 320 860 358 Q950 322 1040 352 L1040 400Z', '#121838', 0); });
    for (const q of [[[865, 98], [865, 392]], [[700, 245], [1030, 245]]]) { L(g, q, INK, 22); L(g, q, '#9a6446', 12); } P(g, W0, null, 9);
    // 비스듬한 지붕과 들보
    for (const s of [0, 1]) { g.save(); if (s) { g.translate(1600, 0); g.scale(-1, 1); } edge('M-20 470 L560 -20', 22); P(g, 'M-20 -20 L560 -20 L-20 470Z', '#33243f', 0); for (let i = 1; i < 5; i++) L(g, [[-20, 470 - i * 98], [560 - i * 116, -20]], '#241830', 7); L(g, [[-30, 478], [570, -30]], INK, 44); L(g, [[-30, 478], [570, -30]], '#8a5a44', 30); L(g, [[-30, 470], [562, -34]], '#b07a58', 7); g.restore(); }
    // 책과 바구니가 놓인 선반
    for (const [x, y, n] of [[250, 420, 7], [1180, 420, 7]]) { const d = `M${x - 16} ${y} L${x + 250} ${y} L${x + 250} ${y + 24} L${x - 16} ${y + 24}Z`; let q = x; const C = ['#5f9a92', '#c9705c', '#e0b45c', '#7a5a9c', '#6f8fd8', '#a34a68', '#e8dcc0']; for (let i = 0; i < n; i++) { const w = 22 + r() * 14, h = 84 + r() * 48, t = i === n - 1 ? .16 : 0; g.save(); g.translate(q, y); g.rotate(t); P(g, `M0 0 L0 ${-h} L${w} ${-h} L${w} 0Z`, C[(i * 3 + (x > 900 ? 2 : 0)) % 7], 7); L(g, [[5, -h + 20], [w - 5, -h + 20]], '#fff8', 5); L(g, [[5, -22], [w - 5, -22]], '#fff6', 4); g.restore(); q += w + 3; } edge(d, 12); P(g, d, '#9a6446', 9); }
  } else {
    const d = 'M-20 560 L1620 560 L1620 920 L-20 920Z'; g.save(); g.shadowColor = '#140b1acc'; g.shadowBlur = 30; g.shadowOffsetY = -8; P(g, 'M-20 556 L1620 556', null, 16, '#fffaf0'); g.restore(); P(g, d, lin(g, 0, 560, 0, 900, '#8f5f4c', '#5a3a48'), 0); for (let i = -9; i < 10; i++) L(g, [[800 + i * 92, 560], [800 + i * 210, 920]], '#3a2438', 7); for (let i = 0; i < 16; i++) { const x = r() * 1600, y = 590 + r() * 240; L(g, [[x, y], [x + 70 + r() * 90, y + 2]], '#ffffff12', 5); } L(g, [[-20, 562], [1620, 562]], INK, 9);
    const m = 'M330 836 L450 640 L1150 640 L1270 836Z'; edge(m, 20); P(g, m, '#d9b877', 11); clipIn(g, m, () => { for (let i = 0; i < 24; i++) L(g, [[330, 648 + i * 8.4], [1270, 648 + i * 8.4]], i % 2 ? '#c49e5c' : '#e8cc92', 4); P(g, m, null, 44, '#b5465a'); P(g, m, null, 8, '#f6c85a'); }); P(g, m, null, 11);
  }
  return c;
}
const roomIt = (n, x, y, w, o) => { o = o || {}; const c = rp(n); return h('div', { cls: 'it ' + (o.c || ''), css: `left:${x}u;top:${y}u;width:${w}u;height:${w}u;--d:${o.d || 0}ms`.replace(/([\d.-]+)u/g, 'calc(var(--u)*$1)') }, c); };
// 두 사람: 몸, 팔, 머리를 따로 세워서 고개를 움직인다
function roomDoll(who, x, y, w) {
  const g = who === 'gm', e = h('div', { cls: 'it dl ' + who, css: `left:calc(var(--u)*${x});top:calc(var(--u)*${y});width:calc(var(--u)*${w});height:calc(var(--u)*${w});--d:${g ? 420 : 560}ms` }), hd = h('div', { cls: 'hd' }, rp(g ? 'gm_hn' : 'kd_hm')); e.append(h('div', { cls: 'bd' }, rp(g ? 'gm_b' : 'kd_b')), hd, h('div', { cls: 'am' }, rp(g ? 'gm_a0' : 'kd_a'))); if (!g) hd.append(h('div', { cls: 'bl' }, rp('kd_hb'))); return e;
}
const ARMB = { t1: 'gm_a1', t2: 'gm_a2', t3: 'gm_a3', t4: 'gm_a4', t5: 'gm_a6', t6: 'gm_a7' }; // 할머니가 들고 있는 책
const roomFace = (who, f) => { if (!RM.el || RM.face[who] === f) return; RM.face[who] = f; const d = RM.el.querySelector('.' + who), k = d && d.querySelector('.hd'); if (!k) return; k.querySelector('canvas').replaceWith(rp((who === 'gm' ? 'gm_h' : 'kd_h') + f)); d.classList.toggle('doze', f === 'z'); d.classList.toggle('mm', f === 'm'); };
const roomArm = n => { const a = RM.el.querySelector('.gm .am'); a.replaceChildren(rp(n)); a.classList.remove('pp'); a.offsetWidth; a.classList.add('pp'); };
// 방을 세운다. o.back 은 책에서 돌아왔을 때: 할머니는 졸고 계시고 아이는 이불 밖에 서 있다
function roomOn(o) {
  o = o || {}; BK.n++; BK.wr = null; BK.lock = performance.now() + 300; RM.face = { gm: 'n', kd: 'm' }; const arm = ARMB[TID()], set = h('div', { cls: 'set' }, h('div', { cls: 'wl' }, roomPic(TID() === 't6' ? 'wallR' : 'wall')), TID() === 't6' ? h('div', { cls: 'rain6' }) : '', [[52, 10], [58, 13], [47.5, 16], [61, 9]].map(([x, y], i) => h('i', { cls: 'tw', css: `left:calc(var(--u)*${x});top:calc(var(--u)*${y});--w:${i * .7}s` })),
    roomIt('gotgam', 20, 23, 9, { c: 'hang', d: 120 }), roomIt('gotgam', 80.5, 21, 8, { c: 'hang', d: 200 }), h('div', { cls: 'fl' }, roomPic('floor')), roomIt('hangari', 13.5, 41, 11, { d: 200 }), roomIt('trunk', 86, 42, 13, { d: 260 }), roomIt('pages', 78, 40, 6.5, { d: 320 }), roomIt('rmlamp', 50, 39, 9.5, { c: 'lamp', d: 340 }), roomDoll('gm', 35.5, 48, 21), o.back ? h('div', { cls: 'it dl kd up', css: 'left:calc(var(--u)*64);top:calc(var(--u)*48.5);width:calc(var(--u)*15);height:calc(var(--u)*15);--d:300ms' }, h('div', { cls: 'bd' }, paper('kid'))) : [roomIt('pillow', 75, 45.5, 11, { d: 460 }), roomDoll('kd', 63.5, 47, 17.5), roomIt('quilt', 64, 50.5, 23, { c: 'qt', d: 640 })], h('div', { cls: 'warm' }), h('div', { cls: 'dk' })), more = moreTag();
  const el = h('div', { cls: 'rm' + (o.back ? ' back' : '') }, set, h('div', { cls: 'cap' }, h('p')), h('q', { cls: 'sb g' }), h('q', { cls: 'sb k' }), more); RM.el = BK.el = el; RM.set = set; scr(el); if (o.back) { roomFace('gm', 'z'); roomArm(arm); } return el;
}
// 한 줄을 쓴다. 할머니와 아이의 말은 말풍선으로, 책의 말은 아래 종이띠에
const RACT = { gm: { 웃음: 'j', 잠: 'z' }, kd: { 웃음: 'j', 깜짝: 'o', 졸림: 'b' } };
function roomLine(t) {
  const m = /^(할머니|나)(?:\(([^)]+)\))?:\s*(.*)$/.exec(t), who = m ? m[1] === '나' ? 'kd' : 'gm' : '', cap = RM.el.querySelector('.cap'), g = RM.el.querySelector('.sb.g'), k = RM.el.querySelector('.sb.k'), box = !who ? cap.firstChild : who === 'gm' ? g : k, tx = m ? m[3] : t, f = who && RACT[who][m[2]], zz = f === 'z' || who === 'gm' && RM.face.gm === 'z';
  for (const e of [g, k]) e.classList.remove('on'); cap.classList.toggle('on', !who); if (RM.face.gm !== 'z') roomFace('gm', 'n'); if (!RM.el.classList.contains('back')) roomFace('kd', 'm'); if (who && f && !(who === 'kd' && RM.el.classList.contains('back'))) roomFace(who, f); box.replaceChildren(...[...tx].map(c => h('i', { text: c }))); if (who) { box.offsetWidth; box.classList.add('on'); box.classList.toggle('zz', !!zz); SND.play('popup'); } RM.el.classList.remove('ok');
  const D = who && RM.el.querySelector('.' + who), A = [...box.children], n = BK.n, talk = who === 'gm' && !zz, ln = ++RM.ln; if (D) { D.classList.remove('nod'); D.offsetWidth; D.classList.add('nod'); } let i = 0; const end = () => { clearInterval(T); A.forEach(e => e.className = 'on'); BK.wr = null; if (RM.ln === ln) { RM.el.classList.add('ok'); if (talk) roomFace('gm', f || 'n'); } }, T = setInterval(() => { if (BK.n !== n) return clearInterval(T); if (i >= A.length) return end(); A[i].className = 'on'; if (!who && A[i].textContent !== ' ') SND.play('quill'); if (talk && i % 3 === 0) roomFace('gm', i % 6 ? f === 'j' ? 'j' : 'n' : f === 'j' ? 'y' : 't'); i++; }, who ? 38 : 46); BK.wr = end;
}
// 책으로 다가간다
function roomInto(f) { BK.lock = 1e15; RM.el.classList.remove('ok'); RM.el.classList.add('into'); SND.play('page'); later(f, 1050); }
const cueOf = L => L.map((t, i) => () => roomLine(t));

// ── 이야기를 여는 장면
function bookIntro(done) {
  const s = APP.s, fin = () => { SAVE.opt.intro = 1; s.op2 = Object.assign({}, s.op2, { [TID()]: 1 }); if (TID() === 't1') s.opened = 1; else s.op = Object.assign({}, s.op, { [TID()]: 1 }); store(); done(); }, all = () => veil(fin), T = LNS(TID() + '_room', s.name); atticStage({}); W.showHero = 0; roomOn(); SND.music('hub'); const sk = skipB(all); if (sk) RM.el.append(sk);
  const S = cueOf(T); if (TID() === 't4') { const q = S[0]; S[0] = () => { q(); roomArm('gm_a5'); later(() => SND.play('crow'), 900); }; } if (TID() === 't6') { const a = S[0], b = S[S.length - 1]; S[0] = () => { a(); later(() => { RM.el.append(h('div', { cls: 'bolt6' })); SND.play('growl'); }, 700); later(() => { RM.el.classList.add('out6'); SND.play('hush'); }, 1100); }; S[S.length - 1] = () => { RM.el.classList.remove('out6'); SND.play('chime'); b(); }; } /* 번쩍, 불이 나갔다가 촛불이 켜진다 */ // 소매를 꿰매고 계시는 할머니, 창밖의 닭 울음
  const last = S.length - 1, a = S[last]; S[last] = () => { a(); later(() => roomArm(ARMB[TID()]), 120); SND.play('chest'); }; runBook([...S, () => roomInto(() => introPages(fin))], () => { }, all);
}
// 책을 들여다보는 두 사람의 뒷모습
function audOn() { const e = h('div', { cls: 'aud' }, h('div', { cls: 'a k' }, rp('kd_k'), h('q')), h('div', { cls: 'a g' }, rp('gm_k'), h('q'))); BK.el.append(e); return e; }
function audSay(w, t, zz) { const a = BK.el.querySelector('.aud .' + w), q = a && a.querySelector('q'); if (!q) return; for (const o of BK.el.querySelectorAll('.aud q')) o.classList.remove('on'); if (!t) return; q.textContent = t; q.offsetWidth; q.classList.add('on'); q.classList.toggle('zz', !!zz); a.classList.remove('nod'); a.offsetWidth; a.classList.add('nod'); pageBusy(.5 + t.length * .05); SND.play('popup'); }
function introPages(fin) {
  const v = TID(), T = LNS(v + '_book', APP.s.name), K = LNS(v + '_kid', APP.s.name), Z = LNS(v + '_doze', APP.s.name), P5 = SPREAD[v + '_book'], A = OPENACT[v], all = () => veil(fin); APP.scr = 'tale'; bookDom('shut intro', moreTag(), skipB(all)); audOn(); const cov = h('div', { cls: 'leaf cov' }, h('i', {}, h('u')), h('b')); BK.body.append(cov); BK.wr = () => { };
  later(() => { cov.classList.add('open'); SND.play('page'); BK.el.classList.add('opening'); }, 350); BK.el.classList.add('lowk'); later(() => { BK.el.classList.remove('shut', 'opening'); cov.remove(); }, 1350);
  runBook([...P5.map((L, i) => () => { audSay('g', ''); turnTo(L, T[i], null, i ? 0 : 1300, A[i]); }), () => { pageOff(); BK.el.classList.remove('ok'); BK.el.querySelector('.aud .g').classList.add('doze'); audSay('g', Z[0], 1); SND.music('none'); cue(() => audSay('k', K[0]), 2200); pageWait(); }, n => ({ t2: glitch2, t3: glitch3, t4: glitch4, t5: glitch5, t6: glitch6 }[v] || glitch)(T[P5.length - 1], K.slice(1), n), () => suckIn(fin)], () => { }, all);
}
// 같은 줄이 자꾸 써지고, 잉크가 번지고, 호랑이가 이쪽을 본다
function glitch(t, K, next) {
  SND.music('none'); pageOff(); audSay('k', ''); BK.el.classList.remove('ok', 'fast'); BK.el.classList.add('odd'); const q = LNS(TID() + '_stuck', APP.s.name)[0] || t; let k = 0, at = 0;
  while (k < 22) { const i = k++; cue(() => { const l = i % 2, e = h('em', { css: `left:${(l ? 50 : 2) + Math.random() * 14}%;top:${6 + (i * 37 % 86)}%;rotate:${(Math.random() - .5) * (6 + i * 1.6)}deg;font-size:${1.1 + Math.random() * (.5 + i * .05)}em`, text: q }); BK.flat.append(e); SND.play('quill'); }, 200 + at); at += Math.max(60, 330 - i * 26); }
  for (let i = 0; i < 5; i++) cue(() => { const c = paper('blotp'); c.className = 'blot'; c.style.cssText = `left:${[18, 74, 44, 88, 8][i]}%;top:${[60, 26, 78, 74, 20][i]}%;--s:${[1.1, 1.3, 1.5, 1, .9][i]}`; BK.flat.append(c); if (i % 2 === 0) SND.play('inkin'); }, 1500 + i * 330);
  cue(() => { BK.el.classList.add('dark'); BK.tx.forEach(p => p.classList.add('gone')); BK.flat.classList.add('gulp'); }, 3500); cue(() => { swapPop('tg', 'tigerS', 1); SND.play('growl'); }, 4300); helpOn(K, next, 5500, 8200);
}
// 아이가 왜 책 속으로 가는지 말하고, 작은 글씨가 부른다
function helpOn(K, next, t0, t1) {
  pageWait(); cue(() => { BK.flat.replaceChildren(); audSay('k', K[0]); }, t0); cue(() => { BK.flat.classList.remove('gulp'); BK.el.append(h('button', { cls: 'help', onclick: () => { BK.lock = 0; next(); } }, [...K[1]].map((c, i) => h('i', { css: `--i:${i}`, text: c })))); SND.play('help'); BK.el.classList.add('call'); BK.el.querySelector('.nx b').textContent = '작은 글씨를 눌러 보자'; BK.el.querySelector('.help').focus({ preventScroll: true }); }, t1);
}
function suckIn(fin) {
  BK.lock = 1e15; BK.el.classList.remove('ok'); BK.el.classList.add('suck'); for (const s of BK.el.querySelectorAll('.aud .k,.help')) s.remove(); const a = paper('kid'), b = paper(WEARS[wearOf(APP.s)][1]); a.className = 'a'; b.className = 'b'; BK.el.append(h('div', { cls: 'falls' }, h('div', {}, a, b)), h('div', { cls: 'flash' })); SND.play('suckin'); later(() => { SAVE.opt.intro = 1; APP.next = null; veil(fin); }, 1500);
}

// ── 책을 덮은 뒤: 할머니는 아직 졸고 계신다. 이불을 덮어 드린다
function bookBack(f) {
  const s = APP.s, T = LNS(TID() + '_back', s.name), end = () => veil(() => toc(f, 1)); atticStage({ x0: .75, print: TID() === 't1' ? 1 : 0, calm: 1, glow: .35 }); W.showHero = 0; putOn(s, GIFTW[TID()]); store(); roomOn({ back: 1 }); if (TID() === 't4') { roomArm('gm_a5'); later(() => SND.play('crow'), 700); } if (TID() === 't6') { RM.el.classList.add('out6'); later(() => { RM.el.classList.remove('out6'); SND.play('chime'); }, 1500); } SND.music('hub'); const S = cueOf(T), i = T.findIndex(t => /이불/.test(t)), j = T.findIndex(t => /손자국/.test(t));
  if (i >= 0) { const a = S[i]; S[i] = () => { a(); BK.lock = performance.now() + 900; roomTuck(); }; } if (j >= 0) { const a = S[j]; S[j] = () => { RM.el.append(h('div', { cls: 'hand' }, handPic())); SND.play('page'); a(); }; } runBook(S, end, end);
}
function roomTuck() { const k = RM.el.querySelector('.kd'); k.classList.add('walk'); k.style.left = 'calc(var(--u)*53)'; later(() => { const q = roomIt('quiltG', 35.5, 49.6, 22.5, { c: 'tuck' }); RM.set.insertBefore(q, RM.set.querySelector('.warm')); SND.play('gust'); k.classList.remove('walk'); }, 900); }
function handPic() { const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = 520; c.height = 380; g.lineJoin = g.lineCap = 'round'; P(g, 'M20 24 L500 16 L506 356 L14 364Z', '#f7ecd2', 9); P(g, 'M44 46 L478 40 L482 332 L40 340Z', null, 3, '#a78556'); g.save(); g.translate(260, 214); g.rotate(-.12); g.fillStyle = '#3b2a63'; g.beginPath(); g.ellipse(0, 26, 48, 52, 0, 0, 7); g.fill(); for (const [x, y, a, l] of [[-34, -44, -.35, 34], [-12, -62, -.1, 40], [14, -60, .12, 38], [36, -40, .36, 30], [-58, 16, -1.05, 30]]) { g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.ellipse(0, 0, 11, l * .66, 0, 0, 7); g.fill(); g.restore(); } for (const [x, y, q] of [[92, -20, 6], [80, 60, 4], [-92, 60, 5], [100, 26, 3]]) { g.beginPath(); g.arc(x, y, q, 0, 7); g.fill(); } g.restore(); return c; }

// ── 여는 책의 그림과 몸짓. 넘기는 빠르기는 읽는 사람 손에 달렸다
{
  const H2 = [['hills', 21, 8, 30], ['hills', 80, 6, 34, { f: 1 }]], H3 = [['hills', 48, 4, 42], ['hills', 88, 10, 28, { f: 1 }]];
  SPREAD.t1_book = [
    [...H2, ['hut', 23, 30, 17], ['pine', 91, 28, 15], ['sibs', 41, 52, 15, { m: 'sw' }], ['mom', 64, 55, 17, { m: 'sw' }]],
    [...H3, ['k_giwa', 78, 32, 23], ['pine', 8, 26, 15], ['table', 58, 58, 13], ['mom', 34, 55, 17, { m: 'hop' }]],
    [['hills', 20, 6, 34], ['hills', 60, 3, 40, { f: 1 }], ['pine', 10, 30, 17], ['cairn', 42, 34, 9], ['hut', 90, 24, 11], ['mom', -8, 55, 16, { m: 'hop' }]],
    SPREAD.t1_book[2].map(q => q[0] === 'tiger' ? ['tiger', 116, 56, 25, { f: 1, id: 'tg' }] : q[0] === 'ttkp' ? ['pine', 48, 22, 13] : q),
    [['hills', 22, 6, 34], ['hills', 76, 4, 36, { f: 1 }], ['pine', 92, 24, 16], ['sorg', 7, 40, 13], ['mom', 24, 55, 15, { m: 'shiver' }], ['ttkp', 34, 50, 6, { up: 3 }], ['tiger', 66, 56, 25, { f: 1, id: 'tg', m: 'prowl' }]]];
  SPREAD.t2_book = [
    [...H2, ['pine', 9, 26, 15], ['pine', 92, 28, 14], ['clubp', 48, 55, 20, { m: 'hop' }]],
    [...H3, ['hut', 24, 32, 19], ['pine', 92, 28, 15], ['oldp', 44, 53, 16, { m: 'sw' }], ['nmk', 68, 56, 16, { m: 'sw' }]],
    [['hills', 20, 6, 32], ['hills', 82, 4, 36, { f: 1 }], ['k_bamT', 10, 30, 17], ['k_gaeB', 74, 40, 14], ['k_bamT', 93, 32, 16], ['nmk', 42, 56, 17, { m: 'sw' }], ['k_gaeam', 60, 59, 5, { id: 'n1' }], ['k_gaeam', 68, 60, 5, { id: 'n2' }]],
    [['hills', 18, 6, 34], ['hills', 84, 4, 34, { f: 1 }], ['k_binj', 50, 34, 27], ['pine', 7, 30, 14], ['dkbp', 26, 56, 18, { m: 'sw' }], ['clubp', 50, 58, 14, { m: 'hop' }], ['ppul', 74, 58, 13, { f: 1, m: 'hop' }]],
    SPREAD.t2_book[2]];
}
const spill = (L, at, gap) => L.map(([n, x, y, w], i) => [at + i * gap, () => { snd('ttuk'); addPop(n, x, y, w, { id: 'sp' + i }); }]);
const OPENACT = {
  t1: [
    [dayOn, [1.3, () => dollSay('sibs', 'v_in1')], [3.6, () => dollSay('mom', 'v_in2')]],
    [[1.5, () => { snd('ttuk'); dollSay('mom', 'v_in3'); }]],
    [nightOn, [.6, () => dollGo('mom', { x: 56, s: 5.5, m: 'sw' })]],
    [nightOn, [1.2, () => { snd('growl'); dollGo('tg', { x: 67, s: .55, e: 'cubic-bezier(.3,0,.2,1.3)', m: 'prowl' }); }], [2.1, () => dollSay('tg', 'v_in4')]],
    [nightOn, [.9, () => { snd('throw'); dollGo('ttkp', { x: 62, up: 7, s: .7 }); }], [1.7, () => { snd('munch'); dollOut('ttkp'); }]],
  ],
  t2: [
    [dayOn, ...spill([['k_mrice', 26, 58, 9], ['k_mgold', 70, 60, 8], ['sirup', 82, 54, 9], ['k_giwa', 20, 34, 17]], 1.1, .75)],
    [dayOn, [1.4, () => dollSay('nmk', 'v_in2')], [3.4, () => { dollGo('nmk', { x: 82, s: 2, m: 'hop' }); }]],
    [dayOn, [1.3, () => { snd('take'); dollGo('n1', { x: 48, up: 5, s: .6 }); }], [2, () => { snd('take'); dollGo('n2', { x: 36, up: 5, s: .7 }); }], [2.4, () => dollSay('nmk', 'v_in3')]],
    [nightOn, [1.3, () => dollSay('dkbp', 'v_in4')], ...spill([['k_mrice', 38, 61, 7], ['k_mgold', 62, 61, 7], ['k_mrice', 88, 60, 7]], 2, .6)],
    [nightOn, [.4, () => snd('ttuk')], [.9, () => snd('ttuk')], [1.4, () => snd('ttuk')]],
  ],
};
OPENACT.t3 = OPEN3; OPENACT.t4 = OPEN4; OPENACT.t5 = OPEN5; OPENACT.t6 = OPEN6; // 셋째, 넷째, 다섯째 책(book3.js, book4.js, book5.js)
