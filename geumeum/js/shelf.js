// 쉼터의 이야기 책꽂이와, 깬 이야기를 싸움 없이 그림과 글로만 넘겨 보는 ‘읽어 보기’. meta.js 다음, ui.js 앞에 불러온다
// 고른 길마다 다른 이야기로 남는다. 길 이름은 ‘첫 고르기/둘째 고르기’
let PATHS = { 'right/right': '하늘로 올라간 오누이', 'right/mine': '우물 속의 셋째 얼굴', 'mine/right': '설거지하는 호랑이', 'mine/mine': '떡값을 갚은 호랑이' };
const endOfPath = p => { const [a, b] = p.split('/'); return a === b ? a : a === 'mine' ? 'wash' : 'face'; };
// 이야기 넷에 결말도 넷이다. 본 결말의 이야기는 언제든 다시 읽는다
const readsOf = (s, t = TID()) => { const E = endsOf(s, t), o = Object.assign({}, (s.reads || {})[t]); if (E.right) o['right/right'] = 1; if (E.mine) o['mine/mine'] = 1; if (E.wash) o['mine/right'] = 1; if (E.face) o['right/mine'] = 1; return o; };
const readKeep = (s, p, t = TID()) => { if (p && p.a && p.b) s.lastR = p.a + '/' + p.b; if (p && p.a && p.b) s.reads = Object.assign({}, s.reads, { [t]: Object.assign({}, (s.reads || {})[t], { [p.a + '/' + p.b]: 1 }) }); };

for (const n of ['well', 'sot', 'dish', 'doorh', 'axe', 'wface']) LAZYP['r_' + n] = g => pile(g, [n]);
for (const n of ['doorh0', 'dishes']) LAZYP[n] = g => pile(g, [n]);
// 문밖에 선 누군가의 그림자: 광주리를 인 어머니 같기도 하고, 아닌 것 같기도 하다
LAZYP.doorm = g => { pile(g, ['doorh0']); const c = document.createElement('canvas'), a = c.getContext('2d'); c.width = c.height = 512; a.drawImage(PAPER.mom, 0, 0); a.globalCompositeOperation = 'source-in'; a.fillStyle = '#3a2440'; a.fillRect(0, 0, 512, 512); g.save(); g.beginPath(); g.rect(152, 262, 208, 176); g.clip(); g.globalAlpha = .58; g.drawImage(c, 150, 246, 212, 212); g.restore(); };
// 읽어 보기의 쪽: 문장, 서는 그림(book.js 의 SPREAD 와 같은 꼴), 한마디 [누구, 어느 말, 몇 번째]
let READP = {
  p1: { L: [['hills', 20, 6, 32], ['hills', 82, 4, 36, { f: 1 }], ['pine', 90, 28, 16], ['cairn', 9, 40, 9], ['mom', -8, 54, 17, { m: 'hop' }], ['kidp', -2, 57, 13, { m: 'hop' }]], say: ['mom', 'v_m1', 2] },
  p2: { L: [['hills', 50, 4, 42], ['pine', 8, 24, 17], ['pine', 91, 30, 19], ['mom', 34, 54, 15, { m: 'sw' }], ['ttkp', 46, 50, 6, { up: 4, m: 'fl' }], ['tiger', 116, 56, 24, { f: 1, m: 'prowl' }]], say: ['tiger', 'v_tg2', 0] },
  p2n: { t: 'r_p2n', L: [['hills', 50, 4, 42], ['pine', 8, 24, 17], ['mom', 30, 54, 15, { m: 'shiver' }], ['tiger', 72, 56, 24, { f: 1, m: 'prowl' }], ['kidp', 12, 60, 12, { m: 'shiver' }]], say: ['kidp', 'v_er3', 0] },
  p3: { L: [['hills', 82, 4, 34, { f: 1 }], ['r_doorh', 34, 40, 25], ['tigerM', 116, 56, 21, { f: 1, m: 'sw' }]], say: ['tigerM', 'v_kn1', 0] },
  p3n: { t: 'r_p3n', L: [['r_doorh', 28, 36, 23], ['sibs', 36, 56, 13, { m: 'shiver' }], ['tigerM', 72, 57, 23, { f: 1, m: 'prowl' }]], say: ['sibs', 'v_kn3s', 0] },
  a_right: { L: [['r_doorh', 34, 40, 25], ['sibs', 24, 57, 13, { m: 'hop' }], ['tigerH', 58, 56, 21, { f: 1, m: 'shiver' }]], say: ['tigerH', 'v_mom', 0] },
  a_mine: { L: [['r_doorh', 18, 32, 21], ['r_sot', 88, 38, 13], ['c_am', 58, 56, 23, { m: 'sw' }], ['sibs', 28, 57, 12, { m: 'hop' }]], say: ['c_am', 'v_k1', 0] },
  p4r: { L: [['hills', 24, 4, 34], ['r_doorh', 30, 38, 23], ['sibs', 38, 57, 13, { m: 'hop' }], ['tiger', -14, 56, 20, { f: 0, m: 'prowl' }]], say: ['tiger', 'v_out', 0] },
  w1: { t: 'r_w1', L: [['hills', 24, 4, 34], ['pine', 92, 24, 15], ['r_well', 50, 48, 17], ['r_wface', 50, 45, 13, { up: 1, m: 'fl' }], ['sibs', 8, 56, 13, { m: 'hop' }]], say: ['sibs', 'v_o4b', 0] },
  w2: { t: 'r_w2', L: [['hills', 24, 4, 34], ['pine', 92, 24, 15], ['r_well', 50, 48, 17], ['sibs', 14, 56, 13, { m: 'shiver' }], ['tiger', 116, 56, 20, { f: 1, m: 'prowl' }]], say: ['sibs', 'v_w2', 0] },
  k1: { t: 'r_k1', L: [['r_doorh', 24, 34, 22], ['hills', 84, 4, 32, { f: 1 }], ['c_am', 112, 55, 22, { m: 'shiver' }], ['sibs', 26, 57, 13, { m: 'hop' }]], say: ['', '', 0] },
  p4m: { L: [['r_sot', 14, 34, 14], ['r_dish', 42, 40, 7, { id: 'd1', up: 2, m: 'fl' }], ['r_dish', 76, 38, 6, { id: 'd2', up: 2, m: 'fl' }], ['c_am', 58, 56, 23, { m: 'shiver' }], ['sibs', 24, 57, 12]], say: ['sibs', 'v_k2', 0] },
  k2: { t: 'r_k2', L: [['r_sot', 88, 34, 14], ['dishes', 74, 56, 13], ['c_am', 54, 56, 22, { m: 'sw' }], ['sibs', 18, 57, 13, { m: 'hop' }]], say: ['c_am', 'v_e4p', 0] },
  p5: { L: [['hills', 20, 4, 32], ['pine', 92, 22, 15], ['sibt0', 36, 48, 25, { m: 'sw' }], ['sibs', -6, 56, 12, { m: 'hop' }], ['tiger', 118, 57, 20, { f: 1, m: 'prowl' }]], say: ['tiger', 'v_ask', 0] },
  p5s: { t: 'r_p5s', L: [['hills', 80, 4, 34, { f: 1 }], ['sibt', 38, 48, 26, { m: 'sw' }], ['tiger', 78, 57, 20, { f: 1, m: 'prowl' }]], say: ['sibt', 'v_laugh', 0] },
  b_right: { L: [['hills', 82, 4, 34, { f: 1 }], ['sibt', 30, 46, 24, { m: 'shiver' }], ['c_br', 74, 57, 23, { f: 1, m: 'prowl' }]], say: ['c_br', 'v_axe', 0] },
  b_mine: { L: [['hills', 82, 4, 34, { f: 1 }], ['sibt', 26, 44, 23, { m: 'sw' }], ['kidp', 45, 58, 12, { m: 'hop' }], ['c_bm', 73, 57, 23, { f: 1, m: 'sw' }]], say: ['c_bm', 'v_diz', 0] },
  pray: { t: 'r_pray', L: [['hills', 24, 4, 34], ['sibt', 34, 48, 25, { m: 'sw' }], ['ropeS', 66, 50, 5, { h: 24, up: 26 }], ['kidp', 80, 58, 12, { m: 'sw' }]], say: ['kidp', 'v_r5d', 0] },
  p6: { L: [['sorg', 8, 28, 14], ['sorg', 92, 26, 15, { f: 1 }], ['sorg', 76, 40, 12], ['ropeS', 40, 44, 5, { h: 24 }], ['sibs', 18, 56, 12, { m: 'hop' }], ['kidp', 60, 58, 12, { m: 'hop' }]], say: ['sibs', 'v_o6a', 0] },
  why: { t: 'r_why', L: [['sorg', 9, 30, 15], ['sorg', 90, 30, 15, { f: 1 }], ['sorg', 74, 22, 12], ['kidp', 24, 58, 12, { m: 'sw' }], ['tiger', 104, 56, 25, { f: 1, m: 'prowl' }]], say: ['tiger', 'v_bs2', 0] },
  p6b: { L: [['sorg', 9, 30, 15], ['sorg', 90, 30, 15, { f: 1 }], ['sorg', 24, 46, 11], ['ropeR', 58, 46, 5, { h: 24 }], ['tigerH', 88, 56, 18, { f: 1, m: 'shiver' }]], say: ['tigerH', 'v_last', 0] },
};
// 갈래마다 다른 말을 고른다: 온 길 전부, 첫째 길, 그냥 순서로 찾는다
const wayLN = (id, a, b, y) => { for (const k of [b && id + '_' + a[0] + b[0], id + '_' + a[0], id]) { const L = k && LN(k); if (L && L.length) return L; } return []; };
const readPages = p => {
  const [a, b] = p.split('/'), f = endOfPath(p), M = a === 'mine', v = TID() + '_', old = v === 't1_', K = READK(a, b, M), after = K.indexOf('b_' + b);
  return [...K.map((k, i) => { const q = READP[k], full = i >= after ? b : ''; return { k, t: wayLN(v + (q.t || k), a, k[0] === 'b' ? '' : full)[0] || '', L: old && M && b === 'right' && /^(b_right|why|p6b)$/.test(k) ? q.L.map(d => d[0] === 'c_br' ? ['c_brm', ...d.slice(1)].concat(d[4] ? [] : []) : d) : q.L, say: q.say[0] ? [old && q.say[0] === 'c_br' && M ? 'c_brm' : q.say[0], q.say[1], wayLN(v + q.say[1], a, full)[q.say[2]] || wayLN(v + q.say[1], a, full)[0] || ''].concat(q.say[3] || 0) : null, act: READACT[k] }; }),
    ...LNS(v + 'end_' + f, APP.s.name).map((t, i) => ({ t, L: SPREAD[v + 'end_' + f][Math.min(i, 2)], act: ENDACT[f][Math.min(i, 2)] }))];
};
let READK = (a, b, M) => ['p1', 'p2', 'p2n', 'p3', 'p3n', 'a_' + a, ...(M ? ['k1', 'p4m', 'k2'] : ['p4r', 'w1', 'w2']), 'p5', 'p5s', 'b_' + b, 'pray', 'p6', 'why', 'p6b'], BIGSAY = /^(ti|c_)/;
// 쪽 위의 한마디. 뒤집힌 그림 위에서도 글은 바로 선다
const popSay = (id, t, up) => { const e = BK.pops.querySelector(`[data-id=${id}]`); if (!e || !t) return; const q = h('q', { cls: 'say ' + (BIGSAY.test(id) ? 'tg' : ''), css: up ? `bottom:${up}%` : '', text: t }); e.append(q); sayIn(q); pageBusy(.8 + t.length * .06); SND.play('popup'); };
// 말풍선이 화면 밖으로 나가면 그만큼 안으로 당긴다. 인형이 움직이는 동안 계속 본다
// 말풍선은 종이 인형들보다 앞에 떠 있으므로, 인형 머리 위의 보이지 않는 못(sa)을 보며 자리를 맞춘다
function sayIn(q, dx = 0, dy = 0) {
  if (!q.isConnected) { if (q.sa) q.sa.remove(); return; } const pop = q.parentNode; if (!q.sa && pop.classList.contains('pop')) { q.sa = h('i', { cls: 'sa', css: q.style.cssText }); q.before(q.sa); } if (q.sa) q.sa.style.marginBottom = q.sky ? 'calc(var(--up)*-.87)' : '';
  const r = q.getBoundingClientRect(), m = 14, k = r.width / (q.offsetWidth || 1), sg = q.closest('.pop.f') ? -1 : 1;
  if (k > .3) { const cx = r.left + r.width / 2 - dx * k * sg, by = r.bottom - dy * k, A = q.sa && q.sa.getBoundingClientRect(), tx = A ? A.left : cx, ty = A ? A.bottom : by, l = tx - r.width / 2, t = ty - r.height, x = l < m ? m - l : l + r.width > CW - m ? CW - m - l - r.width : 0, y = t < m ? m - t : 0; dx = (tx + x - cx) / k * sg; dy = (ty + y - by) / k; q.style.marginLeft = dx ? dx.toFixed(1) + 'px' : ''; q.style.marginBottom = dy ? (-dy).toFixed(1) + 'px' : ''; }
  setTimeout(() => sayIn(q, dx, dy), 90);
}

// 목차의 도장을 누르면 가장 최근에 읽은 이야기를 그 장부터 넘겨 본다
let CHP = { 1: 'p1', 2: 'p2', 3: 'p3', 4: 'p4r k1', 5: 'p5', 6: 'p6' }; const readFrom = n => { const R = readsOf(APP.s), p = R[APP.s.lastR] ? APP.s.lastR : Object.keys(PATHS).find(k => R[k]); if (p) readBook(p, n); };
function readBook(p, ch) {
  const s = APP.s, L = readPages(p); let at = ch ? Math.max(0, L.findIndex(q => q.k && CHP[ch].split(' ').includes(q.k))) - 1 : -1; const back = ch ? () => toc() : readList; atticStage({ glow: .4 }); W.showHero = 0; const no = h('span', { cls: 'pno' }), prev = h('button', { cls: 'btn lite pv', disabled: true, onclick: e => { e.stopPropagation(); if (at > 0 && !(performance.now() < BK.lock)) { SND.wake(); BK.lock = performance.now() + 500; at -= 2; step(); } } }, '앞 장으로'); bookDom('read', h('b', { cls: 'rtt', text: PATHS[p] }), h('div', { cls: 'rnav' }, prev, no), moreTag(), h('button', { cls: 'btn lite skip', onclick: e => { e.stopPropagation(); SND.wake(); SND.play('sel'); BK.n++; APP.next = null; veil(back); } }, '그만 읽기')); SND.music('hub'); APP.scr = 'tale';
  const step = () => { at++; const P = L[at], n = at; no.textContent = `${at + 1} / ${L.length}`; prev.disabled = !at; BK.el.querySelector('.nx b').textContent = at === L.length - 1 ? '책 덮기' : '다음 장'; turnTo(P.L, P.t, () => { if (P.say && at === n) popSay(P.say[0], P.say[2], P.say[3] ? P.say[3] : BIGSAY.test(P.say[0]) ? 88 : P.say[0] === 'sibt' ? 74 : 0); }, at ? 0 : 350, P.act || []); };
  const next = () => { const now = performance.now(); if (now < BK.lock) return; BK.lock = now + 240; if (BK.wr) { BK.wr(); return; } if (at >= L.length - 1) { APP.next = null; BK.n++; return veil(back); } step(); }; APP.next = next; APP.skipAll = () => { BK.n++; APP.next = APP.skipAll = null; veil(back); }; BK.el.onclick = e => { if (!e.target.closest('button')) next(); }; BK.lock = 0; BK.wr = null; next();
}
// 어느 이야기를 읽을지 고르는 쪽
function readList() {
  const s = APP.s; if (!s) return title(); atticStage({ x0: .75, glow: .5 }); W.showHero = 0; APP.next = null; const R = readsOf(s), n = Object.keys(PATHS).filter(k => R[k]).length, back = () => { BK.n++; veil(() => toc()); };
  bookDom('toc reads', h('div', { cls: 'row foot' }, btn('차례로 돌아가기', back, n ? '' : 'go'))); APP.scr = 'toc'; APP.tocOut = back; const go = f => ui(() => { BK.n++; veil(f); });
  BK.flat.append(h('div', { cls: 'in l' }, h('h2', {}, '읽어 보기', h('small', { text: '싸움 없이 그림과 글만 넘겨 본다' })), h('div', { cls: 'who' }, paper(n ? { t2: 'nmk', t3: 'norHJ', t4: 'syJ', t5: 'hn3J' }[TID()] || 'sibs' : 'kidp')), h('p', { text: n > 3 ? '네 가지 이야기를 모두 찾았다' : `고른 길이 다르면 다른 이야기가 된다. ${4 - n}개를 더 찾을 수 있다` })),
    h('div', { cls: 'in r' }, h('ol', {}, h('li', { cls: 'rd' }, h('button', { onclick: go(() => bookIntro(() => veil(readList))) }, h('b', { text: '맨 처음, 할머니 곁에서' }), h('span', { text: '옛날얘기를 듣던 밤' }))), (s.hid || {})[TID()] ? h('li', { cls: 'rd' }, h('button', { onclick: go(() => dreamOn(TID(), 'hid', () => readList())) }, h('b', { text: HIDN[TID()] }), h('span', { text: '숨은 결말' }))) : null, Object.keys(PATHS).map(k => h('li', { cls: 'rd' + (R[k] ? '' : ' no') }, h('button', { onclick: R[k] ? go(() => readBook(k)) : ui(() => clueSheet(endOfPath(k))) }, h('b', { text: R[k] ? PATHS[k] : '아직 못 읽은 이야기' }), h('span', { text: ENDN[endOfPath(k)][2] + (R[k] ? '' : '. 눌러서 귀띔 듣기') })))))));
  const f = BK.el.querySelector('.rd:not(.no) button'); if (f) f.focus({ preventScroll: true }); SND.music('hub');
}

// ── 쉼터 아래의 책꽂이. 꿈속 밤길(옛 다섯 밤)은 결말을 둘 본 뒤에 열린다. 전에 밤을 넘겨 본 저장은 처음부터 열려 있다
const nEnd = (s, t) => Object.keys(endsOf(s, t)).length, allEnd = s => ['t1', 't2', 't3', 't4', 't5', 't6'].some(t => nEnd(s, t) > 3);
const taleGoal = s => { const a = nEnd(s, 't1'), b = nEnd(s, 't2'), T = VOL.filter(v => v.id && taleOpen(s, v.id)), left = T.reduce((n, v) => n + 4 - nEnd(s, v.id), 0); return !a ? '책 속에서 누군가 부르고 있다' : !b ? '둘째 책이 덜컹거리고 있다' : taleOpen(s, 't3') && !nEnd(s, 't3') ? '셋째 책이 너무 조용하다' : !nEnd(s, 't4') ? '넷째 책이 젖어 있다' : !nEnd(s, 't5') ? '다섯째 책의 마지막 그림이 찢어져 있다' : !nEnd(s, 't6') ? '여섯째 책의 마지막 그림이 새까맣다' : left ? `아직 못 본 결말 ${left}개` : ['', '한', '두', '세', '네', '다섯', '여섯'][T.length] + ' 이야기를 모두 읽었다'; };
const dreamOpen = s => Object.keys(endsOf(s, 't1')).length > 1 || s.cleared > 0;
// ── 책꽂이 쉼터. 가운데에는 쌓은 만큼 실제로 높아지는 소원 돌탑, 왼쪽에는 읽은 자취, 아래에는 책꽂이
const hubSay = s => { const say = t => { const E = endsOf(s, t), n = nEnd(s, t), H = t + (t === 't1' ? '_hub_' : '_v_hub_'); return n ? [...Object.keys(ENDN).filter(k => E[k]).flatMap(k => LN(H + k)), ...(n > 3 ? LN(H + 'all') : [])] : LN(H + ((s.far || {})[t] > 5 ? 'far' : 'new')); }, L = !taleOpen(s, 't2') ? say('t1') : !nEnd(s, 't2') ? say('t2') : !taleOpen(s, 't3') ? [...say('t2'), ...say('t1')] : !nEnd(s, 't3') && !nEnd(s, 't4') ? [...say('t3'), ...say('t4')] : !nEnd(s, 't4') ? say('t4') : !nEnd(s, 't5') ? say('t5') : !nEnd(s, 't6') ? say('t6') : [...say('t6'), ...say('t5'), ...say('t4'), ...say('t3'), ...say('t2'), ...say('t1')]; return L[s.plays % Math.max(1, L.length)] || '…'; };
function bookRest() {
  const s = APP.s, got = foldTree(s); bookOff(); APP.scr = 'rest'; APP.dream = 0; dressUp(wearOf(s)); setPool(.5); VIEW.amb = [.64, .6, .86]; const nar = clamp(1.6 * CH / CW, 1, 1.3), n = stones(s), H = CONE.length, HT = 5.9, TZ = .35, can = canStone(s) || canReborn(s), top = (508 - coneTop(Math.min(H, n))) / 512 * HT; towerArt(n);
  stage0(s.form, { x: .1, z: -.9, dist: 17.4 * nar }, t => { LAMP(-8.4, 2.2, t); LAMP(8.8, 2.4, t); sha(0, TZ, 6.4, .85); put('under', 'rune', 0, .03, TZ + .1, 7.6, 7.6, { m: 1, add: 1, rot: t * .1, c: [1, .86, .5], a: can ? .34 + Math.sin(t * 2.4) * .1 : .2 }); put('stand', 'tower', 0, 0, TZ, HT, HT, { lit: 1 }); lights.push({ x: 0, z: TZ + 1.6, r: 10, p: .75, c: [1, .88, .66] }); const Y = top * Math.cos(VIEW.pitch), Z = TZ - top * Math.sin(VIEW.pitch); if (can && !n) stoneSpot(0, TZ, HT, t); else if (can) put('over', 'glow', 0, Y, Z, 2.6, 2.6, { m: 2, add: 1, c: [1, .86, .46], a: .3 + Math.sin(t * 2.4) * .14 });
    for (let i = 0; i < (s.star || 0); i++) { const a = t * .5 + i / s.star * TAU, x = Math.cos(a) * 1.9, y = HT * .92 + Math.sin(t * 1.4 + i) * .12; put('over', 'glow', x, y * Math.cos(VIEW.pitch), TZ + Math.sin(a) * .6 - y * Math.sin(VIEW.pitch), 1.6, 1.6, { m: 2, add: 1, c: [1, .86, .46], a: .7 }); } });
  W.showHero = 1; W.bare = { x: 0, z: 0, r: 5 }; W.hero.x = -4.3; W.hero.z = 1.3; W.hero.an.ft = W.hero.an.f = 1; W.draw(0);
  const TL2 = VOL.filter(v => v.id && taleOpen(s, v.id)).map(v => v.id), nE = nEnd(s, 't1'), far = (s.far || {}).t1, prog = t => { const E = endsOf(s, t), N = BOOKS[t].ENDN, dn = (s.diff || {})[t] || 0; return [h('dt', { text: TL2.length > 1 ? BOOKS[t].short : '본 결말' }), h('dd', {}, h('b', { text: nEnd(s, t) + ' / 4' }), h('span', { cls: 'md' }, Object.keys(N).map(k => h('button', { cls: k + (E[k] ? ' on' : ''), title: E[k] ? N[k][0] : '아직 못 본 결말. 눌러서 귀띔 듣기', 'aria-label': E[k] ? N[k][0] : '아직 못 본 결말, 귀띔 듣기', onclick: ui(() => { useTale(t); E[k] ? veil(() => toc()) : clueSheet(k); }) }, E[k] ? paper(N[k][1]) : '?'))), TL2.length > 1 ? h('span', { cls: 'dd', title: '넘긴 난이도: ' + (dn ? DB.diff[DIFF[dn - 1]].name : '아직 없음') }, DIFF.map((d, i) => h('i', { cls: i < dn ? 'on' : '', css: '--d:' + DB.diff[d].c }))) : null), TL2.length > 1 ? null : [h('dt', { text: '넘긴 난이도' }), h('dd', {}, h('b', { text: dn ? DB.diff[DIFF[dn - 1]].name : '아직 없음' }), h('span', { cls: 'dd' }, DIFF.map((d, i) => h('i', { cls: i < dn ? 'on' : '', css: '--d:' + DB.diff[d].c }))))]]; }, base = toScreen(0, 0, TZ + 1.1), up = toScreen(0, 0, TZ - HT * 1.02), wd = toScreen(2.8, 0, TZ)[0] - toScreen(-2.8, 0, TZ)[0], open = ui(() => veil(() => tower()));
  scr(h('div', { cls: 'rest shelfr' }, h('div', { cls: 'who' }, h('h2', { text: s.name }), h('p', { cls: 'say', text: '“' + hubSay(s) + '”' }),
      h('dl', { cls: 'prog' }, TL2.map(prog), !nE && far ? [h('dt', { text: '멀리 읽은 곳' }), h('dd', {}, h('b', { text: far + '%' }))] : null), h('p', { cls: 'to', text: taleGoal(s) })),
    h('button', { cls: 'bigtw' + (can ? ' lit' : ''), 'aria-label': '소원 돌탑', css: `left:${base[0]}px;top:${up[1]}px;width:${wd}px;height:${base[1] - up[1]}px`, onclick: open }, h('span', {}, h('b', { text: '소원 돌탑' }), h('em', { text: canReborn(s) ? '환생할 수 있다' : can ? '돌을 더 쌓을 수 있다' : n ? `돌 ${n}개를 쌓았다` : '금화로 돌을 쌓으면 늘 강해진다' }), coinN(s.gold || 0, 22))),
    h('div', { cls: 'note' }, h('button', { cls: 'btn', onclick: ui(() => guideBook()) }, '설명서'), h('button', { cls: 'btn lite', onclick: ui(() => options()) }, '설정'), h('button', { cls: 'btn lite', onclick: ui(() => veil(title)) }, '첫 화면으로')), nE ? granNap(s) : null, shelfRow(s))); SND.music('hub');
  if (got) { SND.play('take'); const d = sheet(h('h2', { text: '달의 스킬이 돌탑으로 옮겨졌다' }), h('p', { text: [got.n ? `배워 둔 스킬은 돌 ${got.n}개가 되었다.` : '', got.gold ? `남은 점은 금화 ${got.gold.toLocaleString('ko-KR')}닢으로 바꾸었다.` : '', '이제 이야기에서 쓰는 힘은 모두 돌탑에서 기른다.'].filter(Boolean).join(' ') }), h('div', { cls: 'row' }, btn('알겠어', () => d.remove(), 'go'))); d.querySelector('.go').focus(); }
}
addEventListener('resize', () => { if (APP.scr === 'rest' && $('.shelfr') && !$('.dim')) requestAnimationFrame(() => APP.scr === 'rest' && $('.shelfr') && bookRest()); });
