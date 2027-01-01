// 책 속 종이 인형의 몸짓: 걸어 들어오고, 줄을 타고, 짚더미에 푹 떨어진다. 결말과 읽어 보기가 함께 쓴다. shelf.js 다음에 불러온다
const DOLL = id => BK.pops && BK.pops.querySelector(`[data-id=${id}]`);
// 인형 하나를 옮긴다: x y 자리(%), up 높이(em), s 걸리는 시간(초), m 다 간 뒤의 몸짓, f 뒤집기
function dollGo(id, o) {
  const e = DOLL(id); if (!e) return; const c = e.querySelector('canvas'), s = BK.fast ? 0 : o.s === undefined ? 1.4 : o.s, ez = o.e || 'ease-in-out', sh = e.previousElementSibling && e.previousElementSibling.classList.contains('sh') ? e.previousElementSibling : null, n = BK.pgn; for (const q of [e, sh]) if (q) { q.style.transition = `left ${s}s ${ez},top ${s}s ${ez}`; if (o.x !== undefined) q.style.left = o.x + '%'; if (o.y !== undefined) q.style.top = o.y + '%'; }
  if (o.f !== undefined) e.classList.toggle('f', !!o.f); if (o.up !== undefined) { c.style.transition = `margin-top ${s}s ${ez},rotate .4s`; e.style.setProperty('--up', -o.up + 'em'); if (sh) sh.style.opacity = o.up > 3 ? 0 : 1; } if (o.r !== undefined) c.style.rotate = o.r + 'deg'; if (o.x !== undefined || o.m2) c.className = o.m2 || 'step'; const fin = () => { const i = BK.fin.indexOf(fin); if (i >= 0) BK.fin.splice(i, 1); if (BK.pgn === n && e.isConnected && e._go === fin) { const k = e.querySelector('canvas'); if (k) k.className = o.m || ''; } }; e._go = fin; if (BK.fast) return fin(); pageBusy(s + .15); BK.fin.push(fin); setTimeout(() => BK.fin.includes(fin) && fin(), s * 1000);
}
const dollOut = (id, cls) => { const e = DOLL(id); if (!e) return; const sh = e.previousElementSibling; e.classList.add(cls || 'gone2'); if (sh && sh.classList.contains('sh')) sh.style.opacity = 0; }, dollSay = (id, t, up) => { const e = DOLL(id), s = LN(TID() + '_' + t)[0]; if (!e || !s) return; const o = e.querySelector('.say'); if (o) o.remove(); popSay(id, s, up); };
const dollSwap = (id, n) => { const e = DOLL(id); if (!e) return; const k = e.querySelector('canvas'), c = paper(n); c.className = 'sw'; k.replaceWith(c); }, dollPuff = (x, y, c) => { const p = h('i', { cls: 'puff', css: `left:${x}%;top:${y}%;--c:${c || '#f6d873'}` }); BK.pops.append(p); setTimeout(() => p.remove(), 900); }, knock3 = id => { if (BK.fast) return; pageBusy(1.1); for (let i = 0; i < 3; i++) setTimeout(() => { const e = DOLL(id); if (!e || BK.pgn !== knock3.n) return; SND.play('ttuk'); const c = e.querySelector('canvas'); c.className = ''; c.offsetWidth; c.className = 'knock'; }, i * 330); knock3.n = BK.pgn; }, snd = n => SND.play(n);
const momIn = (x, y, s, from) => () => dollGo('mom', { x, y, s: s || 2, m: 'hop' });

// ── 결말 넷: 쪽마다 [몇 초 뒤, 할 일]
let ENDACT = {
  right: [
    [[.9, () => dollGo('sibs', { x: 35, y: 48, s: 1.5, m: 'hop' })], [2.5, () => { snd('climb'); dollGo('sibs', { up: 24, s: 4.4, e: 'cubic-bezier(.4,0,.8,.7)', m2: 'climbs', m: 'climbs' }); }], [3.2, () => dollGo('kidp', { x: 50, s: 1, m: 'hop' })]],
    [[.7, () => { snd('chime'); dollGo('psun', { up: 11, s: 2.2, m: 'fl', m2: 'fl' }); }], [1.4, () => dollGo('pmoon', { up: 11.5, s: 2.2, m: 'fl', m2: 'fl' })], [2.6, momIn(41, 56, 2.2)], [4.8, () => momSay(LN('t1_v_home')[0])]],
    [[1.5, () => { snd('snap'); dollGo('tf', { up: 3, s: .75, e: 'cubic-bezier(.6,0,1,.6)', r: 170, m2: 'stare', m: 'stare' }); }], [2.25, () => { dollOut('tf'); dollSwap('hay', 'hayT'); dollPuff(55, 50); snd('heavy'); }], [3.7, () => dollSay('hay', 'n_r1', 78)], [3.9, () => dollGo('kidp', { x: 33, s: 1, m: 'hop' })]]],
  mine: [
    [[.8, () => dollGo('tgB', { x: 60, s: 2.4, m: 'prowl' })], [3.4, () => { snd('munch'); dollSay('tgB', 'n_m1', 86); }], [5.2, () => dollSay('mom', 'n_m2')]],
    [[.7, () => { snd('chime'); dollGo('csun', { up: 10, r: -14, s: 1.7, m: 'fl', m2: 'fl' }); }], [1.3, () => dollGo('cmoon', { up: 11, s: 1.7, m: 'fl', m2: 'fl' })], [1.1, () => { snd('ropein'); dollGo('sibs', { up: 0, s: 1.5, m: 'hop', m2: 'climbs' }); }], [3.1, () => dollSay('kidp', 'n_m3')], [4.9, () => dollSay('sibs', 'n_m4')]],
    [[.9, momIn(24, 50, 2)], [3, () => momSay(LN('t1_v_home_mine')[0])], [4.6, () => { snd('growl_s'); dollSay('c_am', 'n_m5', 88); }]]],
  wash: [
    [[.7, () => { snd('chime'); dollGo('psun', { up: 13, s: 2.4, m: 'fl', m2: 'fl' }); }], [1.2, () => dollGo('pmoon', { up: 13, s: 2.4, m: 'fl', m2: 'fl' })], [2.7, () => { BK.pops.append(h('i', { cls: 'ray', css: 'left:50%;top:60%' })); snd('wish'); }], [4, () => dollSay('hayT', 'n_w1', 78)]],
    [[1, () => { snd('popup'); dollPuff(45, 60, '#ffffff'); }], [1.6, () => dollSay('c_am', 'n_w2', 88)], [3.1, () => dollGo('c_am', { x: 118, s: 3.6, f: 0, m: '' })]],
    [[.6, () => dollSay('tgR', 'n_w3', 88)], [1.3, () => { snd('climb'); dollGo('sibs', { up: 0, s: 2.6, m: 'hop', m2: 'climbs' }); }], [3.2, momIn(80, 54, 2)], [4, () => dollGo('sibs', { x: 47, y: 52, s: 1, m: 'hop' })], [5.4, () => momSay(LN('t1_v_home_wash')[0])]]],
  face: [
    [[.8, () => dollGo('sibs', { x: 30, s: 1.1, m: 'shiver' })], [2, () => { snd('splash'); dollGo('r_wface', { up: 12, s: 1, m: 'fl', m2: 'fl' }); }], [3.2, () => dollGo('kidp', { x: 70, y: 57, s: 1.6, m: 'hop' })], [5, () => dollSay('sibs', 'n_f1')]],
    [[.2, () => { snd('climb'); dollGo('sibs', { up: 0, s: 1.4, m2: 'climbs', m: 'hop' }); }], [1.7, () => { BK.el.classList.add('nightb'); dollOut('rp'); }], [2.8, () => knock3('doorm')], [4.4, () => { dollGo('sibs', { x: 32, s: .8, m: 'shiver' }); }]],
    [[.5, () => BK.el.classList.remove('nightb')], [1, () => { snd('take'); dollPuff(34, 58, '#ffffff'); }], [1.5, momIn(47, 57, 1.8)], [2.4, () => dollGo('sibs', { x: 62, y: 57, s: 1, m: 'hop' })], [3.6, () => momSay(LN('t1_v_home_face')[0])], [5.2, () => { dollGo('tiger', { x: 90, s: 1.2, m: 'shiver' }); }], [6.5, () => dollSay('tiger', 'n_f2', 88)]]],
};
// 읽어 보기의 몸짓. 한마디(say)는 문장이 다 써진 뒤에 따로 나온다
const tigerOffR = [1, () => dollGo('tiger', { x: 122, s: 2.4, f: 0 })];
let READACT = {
  p1: [[.8, () => dollGo('mom', { x: 44, s: 3, m: 'hop' })], [1.2, () => dollGo('kidp', { x: 63, s: 2.6, m: 'hop' })]],
  p2: [[.9, () => { snd('growl_s'); dollGo('tiger', { x: 70, s: 1.3, m: 'prowl' }); dollGo('mom', { x: 25, s: .8, m: 'shiver' }); }], [2.4, () => { snd('throw'); dollGo('ttkp', { x: 62, up: 9, s: .5, m: '', m2: '' }); }], [2.9, () => { dollGo('ttkp', { x: 68, up: 6, s: .3, m: '', m2: '' }); }], [3.2, () => { dollOut('ttkp'); snd('munch'); }]],
  p2n: [[1, () => { snd('gust'); dollGo('tiger', { x: 58, s: .7, m: 'shiver' }); }], [1.9, () => { snd('inkin'); dollOut('mom', 'melt'); }], [3.8, () => { snd('take'); dollPuff(58, 48, '#e9dcff'); dollSwap('tiger', 'tigerM'); }], [4.9, () => dollGo('tiger', { x: 122, s: 3, f: 0 })]],
  p3: [[.8, () => dollGo('tigerM', { x: 60, s: 2.2, f: 1, m: 'sw' })], [3.1, () => knock3('r_doorh')]],
  p3n: [[1.6, () => dollGo('sibs', { x: 25, s: .7, m: 'shiver' })]],
  a_right: [[.8, () => dollGo('sibs', { x: 33, s: .6, m: 'hop' })], [1.4, () => { snd('ttuk'); knock3('r_doorh'); dollGo('tigerH', { x: 80, s: .5, r: 14, m2: 'stare', m: 'shiver' }); }]],
  a_mine: [[1, () => { snd('take'); dollPuff(58, 44, '#fffaf0'); }]],
  p4r: [[.7, () => { snd('dash'); dollGo('sibs', { x: 112, s: 3.4 }); }], [2.6, () => dollGo('tiger', { x: 70, s: 2.6, f: 0, m: 'prowl' })]],
  w1: [[.8, () => dollGo('sibs', { x: 30, s: 1.6, m: 'shiver' })], [2.6, () => { snd('splash'); dollGo('r_wface', { up: 12, s: 1, m: 'fl', m2: 'fl' }); }]],
  w2: [[.9, () => dollGo('tiger', { x: 66, s: 1.6, m: 'prowl' })], [3, () => { dollGo('tiger', { x: 50, y: 48, up: 12, s: .5, m2: 'stare', m: 'stare' }); }], [3.5, () => dollGo('tiger', { up: -4, r: -150, s: .35, e: 'ease-in', m2: 'stare', m: 'stare' })], [3.85, () => { dollOut('tiger'); snd('splash'); dollPuff(50, 42, '#bfe6ff'); dollGo('sibs', { x: 18, s: .3, m: 'hop' }); }]],
  k1: [[.8, () => dollGo('c_am', { x: 60, s: 1.8, m: 'shiver' })], [2.6, () => { dollGo('sibs', { x: 40, s: .7, m: 'hop' }); }], [4.2, () => { snd('slip'); dollGo('sibs', { x: 98, s: 3 }); dollGo('c_am', { x: 120, s: 3, m2: 'shiver' }); }]],
  p4m: [[1, () => { snd('jar'); dollGo('d1', { up: 11, r: -40, s: .5, m: 'fl', m2: '' }); }], [1.5, () => { snd('jar'); dollGo('d2', { up: 13, r: 50, s: .5, m: 'fl', m2: '' }); }]],
  k2: [[1, () => dollGo('sibs', { x: 30, s: 1.2, m: 'sw' })]],
  p5: [[.5, () => dollGo('sibs', { x: 34, s: 1.4, m: 'hop' })], [2, () => { snd('climb'); dollGo('sibs', { x: 36, up: 10, s: 1.5, m2: 'climbs', m: '' }); }], [3.5, () => { dollOut('sibs'); dollSwap('sibt0', 'sibt'); snd('popup'); }], [3.8, () => dollGo('tiger', { x: 72, s: 1.4, m: 'prowl' })], [5, () => 0]],
  p5s: [[.8, () => dollGo('tiger', { x: 44, y: 53, s: 1.4, m: 'sw' })], [2.3, () => { snd('climb'); dollGo('tiger', { up: 9, s: 1.3, m2: 'climbs', m: 'climbs' }); }], [3.7, () => { snd('slip'); dollGo('tiger', { up: 0, s: .4, r: 24, e: 'ease-in', m2: 'stare', m: 'shiver' }); }], [4.1, () => { dollPuff(46, 55, '#f0d27a'); snd('heavy'); }]],
  b_right: [[1, () => { snd('swipe'); dollGo('c_br', { x: 60, s: .6, m: 'prowl' }); }], [1.8, () => { snd('ttuk'); knock3('sibt'); }]],
  b_mine: [[1, () => { snd('swipe'); const c = DOLL('c_bm'); if (c) c.querySelector('canvas').className = 'spinr'; }], [3.4, () => { const c = DOLL('c_bm'); if (c) c.querySelector('canvas').className = 'shiver'; }]],
  pray: [[1.8, () => { snd('wish'); }], [2.6, () => { snd('ropein'); dollGo('ropeS', { up: 0, s: 1.3, m2: '', m: 'sw' }); }]],
  p6: [[1, () => dollGo('sibs', { x: 40, y: 50, s: 1.1, m: 'hop' })], [2.4, () => { snd('climb'); dollGo('sibs', { up: 24, s: 4.2, m2: 'climbs', m: 'climbs' }); }]],
  why: [[.8, () => { snd('growl'); dollGo('tiger', { x: 60, s: 1.4, m: 'prowl' }); }]],
  p6b: [[.8, () => dollGo('tigerH', { x: 58, y: 50, s: 1, m: 'hop' })], [2, () => { snd('climb'); dollGo('tigerH', { up: 15, s: 1.8, m2: 'climbs', m: 'climbs' }); }], [3.9, () => { snd('snap'); dollOut('ropeR', 'melt'); dollGo('tigerH', { up: 0, r: 160, s: .5, e: 'ease-in', m2: 'stare', m: 'shiver' }); }], [4.4, () => { snd('heavy'); dollPuff(58, 52, '#d9a06a'); }]],
};
// 마지막 도장: 돌아온 어머니가 책 옆으로 걸어와 둘째 장에 떡 무늬 도장을 쾅 찍는다
function endSeal(f) {
  if (TID() === 't2') return endSeal2(f); if (TID() === 't3') return endSeal3(f); if (TID() === 't4') return endSeal4(f); if (TID() === 't5') return endSeal5(f); if (TID() === 't6') return endSeal6(f);
  dollOut('mom'); const e = h('div', { cls: 'fin ' + f }, h('small', { text: DB.stages.t1.name }), sixRow({ 1: 1, 3: 1, 4: 1, 5: 1, 6: 1 }, 2), h('b', { text: '이야기 완성!' }), h('span', { text: ENDN[f][0] }), h('small', { cls: 'fl2', text: ENDN[f][2] }), h('div', { cls: 'mm' }, paper('mom'))); BK.el.append(e);
  pageOff(); cue(() => snd('drum'), 1250); cue(() => { snd('stamp'); snd('ttuk'); BK.el.classList.add('shake1'); }, 1640); cue(() => snd('chime'), 2300); pageBusy(2.9); BK.el.classList.remove('fast'); pageWait(); BK.el.querySelector('.nx b').textContent = '책 덮기'; snd(f === 'mine' ? 'growl_s' : 'inkfix');
}
