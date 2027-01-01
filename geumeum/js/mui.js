// 변신의 화면: 달 여섯 개 칸, 카드의 빛과 어둠 표시, 변신 글자, 고유 기술 팝업, 한 번에 몇 마리
const ALN = { l: ['lt', '빛'], d: ['dk', '어둠'], b: ['bt', '빛과 어둠'] }, DUE = { girl: '고르면 소녀로 자란다', angel: '고르면 천사로 변신!', devil: '고르면 악마로 변신!', neutral: '고르면 각성!', second: '고르면 다시 각성!' }, NUMK = ['', '한', '두', '세', '네', '다섯', '여섯'];
const alTag = id => { if (GM.book) return null; const a = ALN[sideOf(id)]; return a ? h('span', { cls: 'al ' + sideOf(id) }, ico(a[0], 22), a[1]) : null; };
const dueTag = o => { if (GM.book) return null; const k = MO.peek(o).due; return k ? h('strong', { cls: 'due ' + k, text: DUE[k] }) : null; };
// 카드 화면의 작은 글: 지금 달이 얼마나 찼는지
function moonSay() { if (GM.book) return ''; const R = DB.morph.rule, n = R.need - MO.row.length, m = R.need2 - MO.pt; if (!MO.lv) return n > 0 ? `빛 ${MO.li}, 어둠 ${MO.dk}. ${NUMK[n]} 칸 더 채우면 변신한다` : ''; return MO.lv === 1 && m > 0 ? `${NUMK[m]} 칸 더 채우면 다시 각성한다` : ''; }
// 필살기 달을 감싼 달 칸
function moonBar() {
  if (GM.book) { $('#moon').hidden = true; return; }
  const R = DB.morph.rule, first = !MO.lv, n = first ? R.need : R.need2, row = first ? MO.row.slice(0, n) : Array(Math.min(n, MO.pt)).fill({ angel: 'l', devil: 'd', neutral: 'n' }[MO.form]);
  HUD.set('moon', MO.lv + row.join(''), () => { const box = $('#moon'), was = +box.dataset.n || 0; box.hidden = MO.lv > 1; box.dataset.n = row.length; box.replaceChildren(...Array.from({ length: n }, (_, i) => h('i', { cls: (row[i] || '') + (i >= was && row[i] ? ' new' : ''), css: `--a:${lerp(-158, -22, i / (n - 1))}deg` })), h('em', { text: n - row.length > 0 ? `${first ? '변신' : '다시 각성'}까지 ${n - row.length}` : '' })); });
}
const cine = on => { document.body.classList.toggle('cine', !!on); if (!on) { const m = $('#mor'); m.className = ''; } };
// 변신 글자: 왼쪽에 큰 세로글씨, 오른쪽에 한마디
function morTitle(m) { const e = $('#mor'), D = DB.morph[m.to]; e.className = ''; e.replaceChildren(h('b', {}, m.k === 'second' ? '다시 각성' : D.name), h('span', { text: (LN((m.k === 'second' ? 'mor2_' : 'mor_') + m.to)[0] || D.word).replace(/[.,]/g, '') })); e.offsetWidth; e.className = 'on ' + m.to; }
// 고유 기술 팝업
function chooseSig() {
  const a = GM.ask; APP.asked = a; APP.sel = -1; APP.lock = performance.now() + 900; const em = parseFloat(getComputedStyle(document.documentElement).fontSize), px = Math.round(em * 8.2), D = DB.morph[MO.form]; SND.play('sig');
  scr(h('div', { cls: 'sig ' + MO.form, role: 'dialog', 'aria-modal': true, 'aria-label': '고유 기술 고르기' }, h('h2', {}, a.k === 'second' ? '두 번째 고유 기술' : `${D.name}의 고유 기술`), h('div', { cls: 'cards' }, a.list.map((o, i) => { const s = DB.sigs[o.id]; return h('button', { cls: 'card', css: `--i:${i}`, onclick: () => sigPick(i), onmouseenter: () => mark(i) }, h('u', {}, ico(s.icon, px)), h('b', { text: s.name }), h('p', { text: s.lv[0].t })); })), h('div', { cls: 'keys' }, h('span', {}, a.list.map((_, i) => h('kbd', { text: i + 1 })), '하나만 고를 수 있다'))));
}
function sigPick(i) {
  const a = GM.ask; if (!a || a.kind !== 'sig' || performance.now() < APP.lock || !a.list[i]) return; APP.lock = performance.now() + 1200; SND.wake(); const C = document.querySelectorAll('.sig .card'); C.forEach((c, k) => c.classList.add(k === i ? 'took' : 'left')); $('.sig').classList.add('done'); fx('evo', W.hero.x, 0, W.hero.z, { s: W.hero.d.size / 2.6, own: W.hero });
  setTimeout(() => { if (GM.ask !== a) return; GM.hold = 0; GM.pick(i); scr(); APP.asked = null; W.inp.roll = 0; }, 460);
}
let manyT; function many(n, w) { const e = $('#many'), now = performance.now(); if (w && now < (e.t0 || 0)) return; e.t0 = now + (w ? 2600 : 1300); e.className = ''; e.replaceChildren(h('small', { text: w || '한 번에' }), h('b', { text: n }), h('small', { text: '마리!' })); e.style.setProperty('--s', clamp(.8 + n / 60, .9, 1.7)); e.offsetWidth; e.className = 'on ' + (MO.form || ''); clearTimeout(manyT); manyT = setTimeout(() => e.className = '', 1300); }
// 변신과 얽힌 일이 생겼을 때. 처리했으면 1
function saidMor(k, d) {
  if (k === 'morIn') { cine(1); for (const q of ['#talk', '#hint', '#many']) $(q).classList.remove('on'); $('#big').replaceChildren(); W.msg = null; SND.duck(1); return 1; }
  if (k === 'morph') { if (d.k === 'girl') big('소녀로 자랐다', LN('mor_girl')[0], 'girl'); else { morTitle(d); if (d.k === 'morph' && APP.s) { const s = APP.s; s.met = Object.assign({}, s.met, { [d.to]: ((s.met || {})[d.to] || 0) + 1 }); s.last = d.to; store(); } } return 1; }
  if (k === 'morEnd') { cine(0); SND.duck(0); if (d.k === 'girl') { if (!seen('girl')) setTimeout(() => APP.scr === 'play' && hint('달 여섯 칸이 차면 변신한다. 빛이 많으면 천사, 어둠이 많으면 악마', 7), 900); return 1; } const D = DB.morph[MO.form]; if (d.k === 'morph' && !seen('dash_' + MO.form)) setTimeout(() => APP.scr === 'play' && !GM.mor && hint([h('kbd', { text: '스페이스' }), `  ${D.move}. ${D.t}`], 9), 1500); return 1; }
  if (k === 'feast') { W.msg = { text: '쓸어버리자!', t: 1.6, good: 1 }; return 1; }
  if (k === 'many') { many(d); return 1; }
  if (k === 'chain') { if (!(TL.on && TL.lull)) many(d, '연달아'); return 1; }
  return k === 'sig' ? 1 : 0;
}
