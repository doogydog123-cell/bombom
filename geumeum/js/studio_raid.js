// 스튜디오의 ‘적 나오기’ 방: 패턴 하나를 되풀이해 보며 수와 빠르기를 고치고, 어느 장 어느 난이도에서 나올지 표에 넣고 뺀다
for (const [k, v] of Object.entries({ rd: 'tide', rp: 'p1', rm: '1', rf: 0, rt: 't1' })) if (ST[k] === undefined) ST[k] = v;
const RAIDF = { // 패턴마다 뜻이 다른 값의 이름
  n: { tora: '달려드는 횟수', cart: '행렬의 수', brute: '졸개의 수' }, r: { ring: '처음 크기', fence: '틈의 너비', roll: '길 사이의 너비', cart: '나란히 걷는 거리', brute: '덩치의 크기', puff: '터지는 크기', leaf: '솟는 자리의 크기' }, r1: { ring: '가장 조였을 때' },
}, DNAME = { d1: '보통부터', d2: '어려움부터', d3: '지옥부터' };
const RAIDW = { tide: 'song', kka: 'kkachi', kkb: 'kkachi', ring: 'song', fence: 'susu', roll: 'danji', tail: 'song', brute: 'gwang', puff: 'song', leaf: 'susu', tora: 'tiger' };
const RPG = () => DB.stages[ST.rt].pages, RPN = p => p.no + '장' + ({ p4m: ' 부엌', p4r: ' 우물', q4m: ' 장터', q4r: ' 마을' }[p.id] || '');
const raidName = id => { const m = /^([a-z]+)(\d*)$/.exec(id); return id.includes('+') ? id.split('+').map(raidName).join(' + ') : m && DB.raid[m[1]] ? DB.raid[m[1]].name + (m[2] ? ' ' + m[2] + '번' : '') : id; };
ROOMS.raid = {
  name: '적 나오기', hud: 1, bot: 1, wait: 0,
  id: () => ST.rd === 'scrib' ? 'scrib' : ST.rd === 'tora' ? 'tora' : ST.rm === '1' ? ST.rd : ST.rd + ST.rm,
  open() {
    GM.ui = null; if (!RPG().some(p => p.id === ST.rp)) ST.rp = RPG()[0].id; const hard = ['tora', 'scrib'].includes(ST.rd); GM.start(ST.rt, 'child', { bot: ST.bot, seed: 1 + Math.floor(Math.random() * 9999), tree: [], diff: hard ? 'd3' : ST.df, path: { a: /4m$/.test(ST.rp) ? 'mine' : 'right', b: 'right' } }); GM.auto = 'smart'; if (GM.ask) GM.play(W.hero); if (!/1$/.test(ST.rp)) TL.jump(ST.rp, .3); GM.ask = null; GM.picks = 0;
    for (const w of ['bell', 'crane']) for (let i = 0; i < 3; i++) SK.add(w); SK.mods(); W.opt.inv = ST.inv; W.slowT = 0; clearFx(); W.en.length = 0; WV.reset(99); this.wait = .9; this.k = 0; this.at = TL.k = Math.max(.02, TL.k);
  },
  // 이야기는 그 자리에 멈춰 두고 고른 패턴만 되풀이한다
  tick(dt) {
    GM.auto = null; GM.ask = null; GM.picks = 0; GM.xp = 0; if (GM.over() || !TL.on) { enter(); return; } TL.k = this.at; TL.seq = []; WV.cd = 99; WV.p1 = WV.p2 = 1; if (W.hero.hp < 1.5) W.hero.hp = W.hero.mhp; if (!ST.rf) TL.quiet = .5;
    if (!WV.on.length && !TL.scrib && (this.wait -= dt) <= 0) { this.wait = 1.6; if (ST.rd === 'scrib') TL.scribOn(W.hero); else WV.start(this.id()); }
    if ((this.k = (this.k || 0) + 1) % 15) return; const e = $('#gst'); if (e) e.replaceChildren(h('table', {}, [['화면에 보이는 적', WV.seen(W.hero) + '마리'], ['처치', W.stat.kill + '마리'], ['맞은 횟수', W.stat.hit + '번'], ['지금', TL.scrib ? '낙서' : WV.on.map(w => w.P.name).join(', ') || '쉬는 중']].map(r => h('tr', {}, r.map(t => h('td', { text: t }))))));
  },
  acts() { return [act('다시 부르기', () => { WV.free(); TL.scrib = null; W.en.length = 0; this.wait = 0; }, { cls: 'pri' }), ...[['한 번', '1'], ['두 번', '2'], ['세 번', '3']].map(([t, v]) => act(t, () => { ST.rm = v; enter(); }, { 'aria-pressed': ST.rm === v })), act('보통 적도 함께', () => { ST.rf = ST.rf ? 0 : 1; enter(); }, { 'aria-pressed': !!ST.rf }), ...['t1', 't2', 't3', 't4', 't5', 't6'].map(t => act(DB.stages[t].name, () => { ST.rt = t; ST.rp = RPG()[0].id; enter(); }, { 'aria-pressed': ST.rt === t })), ...RPG().map(p => act(RPN(p), () => { ST.rp = p.id; enter(); }, { 'aria-pressed': ST.rp === p.id }))]; },
  list() { const it = (k, name, sub) => item(ST.rd === k, k === 'cart' ? ico('chest', 34) : k === 'scrib' ? ico('p_ink', 34) : face0(DB.enemies[RAIDW[k]] || DB.enemies.song), name, sub, () => { ST.rd = k; enter(); }), R = DB.raid; return [h('h2', { text: '적이 나오는 패턴' }), Object.keys(R).filter(k => k !== 'tora').map(k => it(k, R[k].name, R[k].t)), h('h2', { text: '지옥에서만 하는 장난' }), R.tora ? it('tora', R.tora.name, R.tora.t) : null, it('scrib', '낙서', '문장을 엉뚱하게 바꾼다. 얼룩을 밟아 지운다'), h('h2', { text: '지금 이 판' }), h('div', { id: 'gst' })]; },
  // 장마다, 난이도마다 무엇이 나오나. 어려운 난이도에서는 앞 칸의 것도 함께 나온다
  table() {
    const W0 = DB.rule.wave.tab, base = DEF.rule.wave.tab, put = (p, d, f) => { edit('rwt' + p + d, () => { const T = W0[p] = W0[p] || {}; T[d] = f(T[d] || []); }); panel(); }, me = this.id(), can = DB.raid[ST.rd] && ST.rd !== 'tora';
    return [h('h2', { text: '어디에서 나오나요' }), h('p', { text: can ? `이름을 누르면 빠지고, + 를 누르면 지금 고른 ‘${raidName(me)}’ 패턴이 들어갑니다. 장마다 첫째 것은 꼭 나오고, 나머지는 섞여 나옵니다.` : '이름을 누르면 빠집니다. 왼쪽에서 패턴을 고르면 여기에 넣을 수 있습니다.' }), h('div', { cls: 'rtab' }, RPG().map(p => h('div', { cls: 'rrow' + (ST.rp === p.id ? ' on' : '') }, h('b', { text: RPN(p) }), ['d1', 'd2', 'd3'].map(d => { const L = (W0[p.id] || {})[d] || []; return h('div', { cls: 'rc ' + d + (eq(L, (base[p.id] || {})[d] || []) ? '' : ' ch') }, h('small', { text: DNAME[d] }), L.map((q, i) => h('button', { title: '빼기', onclick: () => put(p.id, d, A => A.filter((_, j) => j !== i)) }, raidName(q))), can ? h('button', { cls: 'add', 'aria-label': `${p.no}장 ${DNAME[d]} ${raidName(me)} 넣기`, title: raidName(me) + ' 넣기', onclick: () => put(p.id, d, A => [...A, me]) }, '+') : null); })))), h('div', { cls: 'row' }, act('표를 처음 값으로', () => { edit('rwt0', () => { DB.rule.wave.tab = clone(base); }); panel(); }))];
  },
  panel() {
    const k = ST.rd, P = DB.raid[k], D = DEF.raid[k] || P, R = DB.rule.wave, D0 = DEF.rule.wave, T0 = DB.rule.tale, live = q => { if (q === 'name' || q === 't') side(); }, nm = (f, d) => (RAIDF[f] || {})[k] || d;
    return [P ? [fields(P, [T('name', '이름'), T('t', '설명'), T('say', '나올 때 알리는 말'), N('n', nm('n', '몇 마리'), 1, 60, 1, ''), P.sp !== undefined ? N('sp', '빠르기', .3, 16, .1, '칸/초') : null, P.hp !== undefined && k !== 'tora' ? N('hp', '체력', .1, 40, .1, '그 장 보통 적의 몇 배') : null, N('warn', '미리 보여 주는 시간', .6, 4, .05, '초. 0.6초 아래로는 내리지 않습니다'), N('len', '길어야 이만큼', 1, 60, 1, '초'), P.r !== undefined ? N('r', nm('r', '크기'), .5, 14, .05, '칸') : null, P.r1 !== undefined ? N('r1', nm('r1', '끝 크기'), .5, 8, .05, '칸') : null].filter(Boolean), D, 'rd' + k, live), h('p', { text: '바꾼 값은 다음에 나올 때부터 들어갑니다. 바로 보려면 ‘다시 부르기’를 누르세요.' })] : fields(T0, [Q('낙서'), N('blots', '지울 얼룩', 1, 8, 1, '개')], DEF.rule.tale, 'tale'),
      this.table(),
      h('h2', { text: '얼마나 자주' }), fields(R, [N('first', '장이 열리고 첫 패턴까지', 2, 60, 1, '초'), N('gap', '다음 패턴까지', 5, 90, 1, '초. 어려움은 85%, 지옥은 70%'), N('rest', '하나가 끝난 뒤 쉬는 시간', 0, 30, 1, '초'), N('low', '하트가 하나일 때 미루기', 0, 30, 1, '초'), Q('화면이 비지 않게'), N('fill', '모자랄 때 채우는 빠르기', 0, 60, 1, '1초에 몇 마리까지'), N('pace', '적의 걸음', .5, 3, .05, '배. 멀거나 가깝거나 늘 같습니다'), N('all', '통틀어 가장 많을 때', 60, 400, 10, '마리'), Q('얻는 것'), N('xp', '패턴 적의 글자 조각', 0, 2, .05, '배'), N('fxp', '채워 넣은 적의 글자 조각', 0, 1, .02, '배')], D0, 'rwv'),
      h('h2', { text: '화면에 늘 있어야 할 적' }), RPG().map((p, i) => { const q = DEF.stages[ST.rt].pages[i] || p; return p.min ? fields(p.min, [N(0, RPN(p) + ' 첫머리', 0, 150, 1, '마리'), N(1, '끝 무렵', 0, 150, 1, '마리')], q.min || p.min, 'rmn' + ST.rt + i) : null; })];
  },
};
boot();
