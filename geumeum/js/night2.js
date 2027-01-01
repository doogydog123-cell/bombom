// 밤새 읽기(무한 모드)의 전용 규칙: 경험치와 각성 궤, 구슬 합치기, 적을 조절하는 디렉터, 전용 적 여섯, 전용 몰이 여섯. night.js 다음에 불러온다
// 여기 있는 것은 모두 GM.night 일 때만 움직인다. 이야기 모드의 값은 건드리지 않는다
Object.assign(DEF.rule.night, {
  need: [2.2, 1.8, .3], tired: 130,
  hp: [[0, 9], [60, 17], [180, 50], [300, 120], [420, 300], [600, 720], [900, 1500], [1200, 2500], [1500, 3800], [1800, 5600]],
  boss: [[0, 2000], [240, 4400], [540, 16000], [840, 34000], [1140, 60000], [1440, 95000], [1740, 150000]],
  rate: [[0, 42], [60, 80], [300, 195], [600, 286], [900, 370], [1200, 448], [1500, 520], [1800, 598]],
  max: [[0, 14], [50, 28], [150, 56], [300, 95], [600, 140], [900, 165], [1200, 185], [1500, 205], [1800, 229]],
  min: [[0, 7], [50, 14], [150, 28], [300, 52], [600, 75], [900, 101], [1200, 127], [1500, 153], [1800, 177]],
  all: 260, gems: 120, gap: [1.15, 1, .95, .85, .8, .7],
  // 경마다 다른 때에 대장과 떼가 온다. 큰 적만 늘 4분 무렵
  capT: [[75], [50, 155], [95, 175], [60, 145], [80, 185], [35, 130]], rushT: [122, 100, 140, 112, 130, 160], capN: [1, 1, 2, 2, 3, 3],
  // 디렉터: 조이기 초, 숨 돌리기 초, 곁에 몇 마리를 바라나(3칸), 가장 많이 몰아칠 때의 곱
  dir: { /* tok: 한꺼번에 달려들 수 있는 졸개 수 */ tok: [2, 2, 3, 3, 4, 5], push: [1, .95, .72, .54, .42, .34], on: 40, off: 9, near: [1.2, 2, 2.4, 2.6, 2.8, 3], lo: .6, top: 2.4, calm: 11, more: 5, eN: [2, 3, 4, 4, 4, 6], eT: [24, 19, 17, 15, 14, 11] },
  // 경마다 새로 나오는 전용 적과 전용 몰이. 앞에서 나온 것도 가끔 섞인다
  foe: [['dar'], ['bgj', 'ddc'], ['byp'], ['jing'], ['byr'], ['dar', 'bgj', 'ddc', 'byp', 'jing', 'byr']],
  raid: [['tidz'], ['hoop'], ['duri'], ['damp'], ['inkf'], ['pagw', 'duri', 'hoop', 'inkf', 'damp', 'tidz']],
  // 무기 곱. [5단계, 완성형]: 각성하면 꼭 두 배 가까이 세지고, 완성형끼리는 크게 차이 나지 않게. 도깨비방망이는 그대로
  arm: { bell: [1.1, 1.24], fan: [1, 1.33], crane: [.82, 1.15], drum: [1, 1.32], brush: [.84, 1.62], lantern: [.87, 1.2], beads: [1.3, 1.27], meteor: [1.05, .9], paeng: [1, .75], yeop: [.89, 1.33], mogi: [1.2, 1.09], gaeam: [1.25, 1.38], sangmo: [1.15, 1.28], dure: [.86, .9], nongw: [.95, 1.57], yeon: [.95, 1.55] },
  ink: .62,
});

// ── 전용 적 여섯
Object.assign(RIGS, {
  dar: { name: '볼주머니 다람쥐', skins: ['', 'f'], faces: { n: 'f_dr', h: 'f_drH' }, parts: [['tail', 'dr_t', 'body', 318, 420, { sp: [90, 7, .7, .3], pin: 'bot' }], ['foot', 'dr_f', 'root', 256, 490], ['body', 'dr_b', 'root', 256, 466, { sp: [160, 10, .3, .12], pin: 'bot' }], ['cheek', 'dr_c', 'body', 256, 300, { skin: 'f' }], ['face', '%', 'body', 256, 280]] },
  bgj: { name: '발자국 그림자', faces: { n: 'f_bg', h: 'f_bgH' }, parts: [['foot', 'bg_f', 'root', 256, 480], ['body', 'bg_b', 'root', 256, 470, { sp: [60, 6, .9, .5], pin: 'bot' }], ['face', '%', 'body', 256, 190]] },
  ddc: { name: '대나무 딱총', faces: { n: 'f_dc', h: 'f_dcH' }, parts: [['foot', 'dc_f', 'root', 256, 486], ['plug', 'dc_p', 'body', 150, 282], ['leaf', 'dc_l', 'body', 256, 222, { sp: [90, 7, .9, .3], pin: 'bot' }], ['body', 'dc_b', 'root', 256, 450], ['face', '%', 'body', 280, 280]] },
  byp: { name: '병풍 할아범', skins: ['s', ''], faces: { n: 'f_by', h: 'f_byH' }, parts: [['man', 'by_m', 'root', 256, 486], ['face', '%', 'man', 256, 168], ['scr', 'by_s', 'root', 256, 488, { skin: 's', sp: [200, 13, .15, .04], pin: 'bot' }], ['rag', 'by_k', 'root', 256, 480, { skin: '' }]] },
  jing: { name: '놋쇠 징잡이', faces: { n: 'f_jn', h: 'f_jnH' }, parts: [['foot', 'jn_f', 'root', 256, 486], ['body', 'jn_b', 'root', 256, 450, { sp: [150, 9, .3, .1], pin: 'bot' }], ['face', '%', 'body', 256, 288], ['arm', 'jn_h', 'body', 372, 336]] },
  byr: { name: '벼루 거북', faces: { n: 'f_br', h: 'f_brH' }, parts: [['foot', 'br_f', 'root', 256, 488], ['head', 'br_h', 'body', 400, 400, { sp: [110, 8, .5, .1], pin: 'bot' }], ['face', '%', 'head', 440, 330], ['body', 'br_b', 'root', 238, 450]] },
});
Object.assign(DEF.motions, {
  dar: { idle: M('오물오물', .7, 1, { root: '0 h1 w1 | .18 h.96 w1.03 | .36 h1 w1 | .54 h.96 w1.03', tail: '0 r-5 | .35 r5' }), walk: M('쪼르르', .34, 1, { root: '0 r-5 y0 | .09 y14 | .17 r5 y0 | .26 y14', tail: '0 r-12 | .17 r12' }), ready: M('움찔', .4, 0, { root: '0 | .4 h.84 w1.12' }), atk: M('폴짝', .4, 0, { root: '0 h.84 w1.12 snap | .1 h1.14 y26 | .4' }) },
  bgj: { idle: M('일렁일렁', 1.4, 1, { root: '0 w1 r-3 | .35 w.92 | .7 w1.04 r3 | 1.05 w.94' }), walk: M('스르르 밟기', .84, 1, { root: '0 r-8 w1.02 y0 | .21 w.9 y8 | .42 r8 w1.02 y0 | .63 w.9 y8' }), ready: M('솟기', .5, 0, { root: '0 h.3 w1.4 | .5' }), atk: M('덮기', .4, 0, { root: '0 | .12 w1.2 h.9 | .4' }) },
  ddc: { idle: M('두리번', 1.5, 1, { root: '0 r-2 | .75 r3', plug: '0 x0 | .75 x6' }), walk: M('깡충깡충', .5, 1, { root: '0 h.9 w1.06 | .12 y22 h1.05 r-4 | .25 h.9 w1.06 | .37 y22 h1.05 r4' }), ready: M('겨누기', .8, 0, { root: '0 | .3 r-5 h.95 | .8 r-9 w1.06 h.9', plug: '0 | .8 x-44' }), atk: M('딱!', .4, 0, { root: '0 r-9 w1.06 h.9 snap | .06 r7 x-16 | .4', plug: '0 x-44 snap | .05 x26 | .4' }) },
  byp: { idle: M('헛기침', 1.8, 1, { man: '0 y0 | .9 y10', scr: '0 r-1 | .9 r1' }), walk: M('뒤뚱뒤뚱', 1, 1, { root: '0 r-3 | .25 y8 | .5 r3 | .75 y8', man: '0 y6 | .5 y0' }), ready: M('펼치기', .6, 0, { scr: '0 w1 | .6 w1.1' }), atk: M('쿵', .4, 0, { root: '0 | .1 h.92 | .4' }) },
  jing: { idle: M('흔들흔들', 1.2, 1, { root: '0 r-4 | .6 r4', arm: '0 r0 | .6 r8' }), walk: M('둥실둥실', .6, 1, { root: '0 r-7 y0 | .15 y16 | .3 r7 y0 | .45 y16', arm: '0 r-8 | .3 r12' }), ready: M('채 들기', .9, 0, { root: '0 | .9 r-8 h1.05', arm: '0 | .9 r46' }), atk: M('지잉', .6, 0, { root: '0 r-8 snap | .08 r5 w1.12 | .16 w.95 | .26 w1.06 | .6', arm: '0 r46 snap | .07 r-46 | .3 r-20 | .6' }) },
  byr: { idle: M('깜빡깜빡', 2, 1, { head: '0 x0 | 1 x-10 r-4', body: '0 | 1 h1.02' }), walk: M('엉금엉금', 1, 1, { root: '0 r-2 | .25 y5 | .5 r2 | .75 y5', head: '0 x0 | .5 x14', foot: '0 x-9 | .5 x9' }), ready: M('웅크리기', .5, 0, { head: '0 | .5 x-46' }), atk: M('쭉', .4, 0, { head: '0 x-46 snap | .1 x24 | .4' }) },
});
Object.assign(DEF.patterns, {
  dc_pop: PT('norm', '콩 쏘기', 1.7, { far: 11.5, near: 1.6, cool: 2.4 }, { k: 'mo', t: 0, m: 'ready' }, { k: 'shot', t: 0, art: 'dc_k', n: 1, sp: 6.4, life: 2.3, size: .7, warn: 1, line: 1, spin: 420 }, { k: 'mo', t: 1, m: 'atk' }),
  nt_roll: PT('norm', '짧게 굴러오기', 1.4, { far: 5.4, near: 1.8, cool: 4.5 }, { k: 'mo', t: 0, m: 'ready' }, { k: 'dash', t: 0, warn: .8, dist: 3.8, time: .46, hw: .5 }),
});
{
  const E = DEF.enemies, N = (id, name, size, speed, r, wt, ai, pats, dieFx, o) => E[id] = Object.assign({ name, grade: 'norm', rig: id, size, hue: 0, hp: 20, dmg: 1, speed, r, wt, ai, touch: 1, pats, die: 'fly', dieFx, nt: 1 }, o);
  N('dar', '볼주머니 다람쥐', 1.5, 2.9, .45, 1.2, 'chase', [], 'crumbs', { touch: 0 }); N('bgj', '발자국 그림자', 1.9, 3, .42, 3, 'chase', [], 'pop_s', { die: 'fade' }); N('ddc', '대나무 딱총', 1.6, 1.7, .46, 1.4, 'keep', ['dc_pop'], 'leafpop', { keep: 6.2 });
  N('byp', '병풍 할아범', 2.5, .95, .74, 6, 'chase', [], 'paperrip', { skin: 's' }); N('jing', '놋쇠 징잡이', 1.9, 1.5, .55, 3, 'keep', [], 'coin_get', { keep: 5 }); N('byr', '벼루 거북', 1.8, 1, .62, 5, 'chase', [], 'crumbs');
  Object.assign(ETYPE, { dar: { hp: 2, xp: 3 }, bgj: { hp: 2.6, xp: 1.5 }, ddc: { hp: 1.8, xp: 3 }, byp: { hp: 3.4, xp: 8 }, jing: { hp: 5, xp: 10 }, byr: { hp: 6.5, xp: 8 } });
  Object.assign(ETAG, { dar: '구슬을 주워 먹는다. 잡으면 더 많이 뱉는다', bgj: '내가 걸어온 발자국을 밟으며 온다. 계속 걸으면 못 잡는다', ddc: '줄이 보이면 콩이 날아온다. 옆으로 비키자', byp: '앞은 병풍이 막아 준다. 옆이나 뒤로 돌아가자', jing: '징을 울려 둘레에 종이옷을 입힌다. 먼저 잡자', byr: '먹물 자국을 밟으면 느려진다' });
  for (const k of ['dar', 'bgj', 'ddc', 'byp', 'jing', 'byr']) GUIDE.splice(GUIDE.findIndex(q => q[0].startsWith('r_')), 0, [k, 'foe', '', 'f:' + k]);
}

// ── 전용 몰이 여섯
Object.assign(DEF.raid, {
  tidz: { name: '밀물 삼단', icon: 'raid', n: 20, sp: 2.5, hp: .9, warn: 1, len: 15, t: '세 쪽에서 차례로 밀려온다. 한쪽은 늘 비어 있다', say: '세 쪽에서 밀려온다! 빈 쪽으로 빠져나가자' },
  hoop: { name: '굴렁쇠 길', icon: 'raid', n: 5, sp: 9, hp: 1, warn: 1.15, len: 9, r: 2.3, t: '나란한 다섯 길로 굴렁쇠가 박자를 맞춰 번갈아 굴러온다', say: '굴렁쇠가 박자 맞춰 굴러온다! 빈 길로 옮겨 가자' },
  duri: { name: '겹 강강술래', icon: 'raid', n: 20, sp: 3.4, hp: 2.4, warn: 1.1, len: 15, r: 7.4, r1: 3.4, t: '안팎 두 겹이 서로 반대로 돈다. 두 겹의 빈틈이 만날 때 빠져나간다', say: '두 겹 강강술래! 빈틈이 만날 때 빠져나가자' },
  damp: { name: '꺼지는 등불', icon: 'raid', n: 26, sp: 1, hp: 1, warn: 1.2, len: 20, r: 3.6, t: '사방이 깜깜해지고 등불 셋이 하나씩 꺼진다. 등불 곁에서는 적이 눈이 부셔 느려진다', say: '등불이 꺼져 간다! 밝은 등불 곁으로 가자' },
  inkf: { name: '번지는 먹물', icon: 'raid', n: 1, sp: 1.5, hp: 1, warn: 1.4, len: 15, r: 3.3, t: '바닥에 먹물이 번진다. 하얀 종이 위에 있으면 먹물이 튀지 않는다', say: '먹물이 번진다! 하얀 종이 위로 올라가자' },
  pagw: { name: '책장 바람', icon: 'raid', n: 3, sp: 3.5, hp: 1, warn: 1.3, len: 16, r: 1.95, t: '커다란 책장이 줄지어 넘어온다. 찢어진 구멍으로 지나간다', say: '책장이 넘어온다! 구멍으로 빠져나가자' },
});
for (const k of ['tidz', 'hoop', 'duri', 'damp', 'inkf', 'pagw']) GUIDE.splice(GUIDE.findIndex(q => q[0] === 'r_tide') + 1, 0, ['r_' + k, 'foe', '', { tidz: 'f:song', hoop: 'i:hoopn', duri: 'f:song', damp: 'i:lamp2', inkf: 'f:byr', pagw: 'i:pgsh' }[k]]);
Object.assign(DEF.vfx, {
  jingw: X('밤', '징 소리', 1, { name: '놋쇠 고리', art: 'wave', pos: 'ground', y: .1, life: .7, s0: 1, s1: 11, c0: '#ffe79a', c1: '#f2b53a', a: .8, fo: .5 }, { name: '놋쇠 조각', art: 'bit', cnt: 10, ring: 1, life: .6, y: 1, r: .5, sp: 5, vy: 2.5, g: 9, s0: .3, s1: .2, c0: '#ffe79a', c1: '#d6a32c' }),
  inkup: X('밤', '먹물 튀기', .7, { name: '먹물', art: 'splash', cnt: 1, pos: 'ground', y: .1, life: .55, s0: 1.6, s1: 3.6, c0: '#2a3358', c1: '#1a2040', a: .9, fo: .4 }, { name: '방울', art: 'drop', cnt: 9, ring: 1, life: .6, y: .3, r: .4, sp: 2.6, vy: 5.5, g: 14, s0: .42, s1: .2, c0: '#3a4678', c1: '#1a2040' }),
  gemup: X('밤', '구슬 합치기', .4, { name: '빛', art: 'ring', pos: 'ground', y: .1, life: .32, s0: .4, s1: 1.5, c0: '#ffffff', c1: '#9fd8ff', a: .55, fo: .6 }),
});
DB = clone(DEF); PUD.ink = [[.2, .24, .44], [.13, .16, .34]];

const NE = ['dar', 'bgj', 'ddc', 'byp', 'jing', 'byr'];
// ── 디렉터: 곁의 적과 맞은 횟수를 보고 조이고 풀어 준다. 적의 체력과 걸음은 건드리지 않고 수와 때만 바꾼다
const ND = {
  lay() { GM.nt.D = { k: 1, t: 0, st: 'on', near: 0, H: [], eT: 10, eN: 0, trk: [], trT: 0, mg: 0, mgT: 0, tg: 0, ev: [] }; GM.helpN = 1; },
  open() { const D = GM.nt.D; D.t = 0; D.st = 'on'; D.eT = 11; D.eN = 0; D.mg = 0; D.mgT = 70; D.H = []; D.k = Math.min(D.k, 1.3); },
  near(h) { let n = 0; for (const e of W.en) if (!e.big && !e.dead && !e.gone && hyp(e.x - h.x, e.z - h.z) < 3) n++; return n; },
  // 숨 돌리기: 10초 안에 두 번 맞거나 하트가 하나뿐일 때, 그리고 조이기 40초마다 한 번
  // 이 순간의 수: 표에서 지금 시각의 값을 읽고 난이도를 곱한다. 한가하면 디렉터가 더 많이 세운다
  vals() { const P = TL.P, R = DB.rule.night, d = GM.df || {}, t = GM.T, k = GM.nt.D.k, a = NT.cur(R.min, t) * (d.mn || 1), b = Math.min(R.all, NT.cur(R.max, t) * (d.mn || 1) * (k > 1 ? 1 + (k - 1) * .55 : 1)), c = NT.cur(R.rate, t) * (d.n || 1); P.min = [a, a]; P.max = [b, b]; P.rate = [c, c]; P.push = R.dir.push[GM.nt.w]; GM.nt.hk = d.hp || 1; W.opt.tokens = Math.max(1, R.dir.tok[GM.nt.w] - (GM.nt.t === 't6' && GM.nt.w < 3 ? 1 : 0)) + (d.more || 0); },
  step(dt, h) {
    const n = GM.nt, D = n.D, R = DB.rule.night.dir, w = n.w; ND.vals(); D.t += dt; if ((D.trT -= dt) <= 0) { D.trT = .1; D.trk.push([h.x, h.z]); if (D.trk.length > 80) D.trk.shift(); } if ((D.tg -= dt) <= 0) { D.tg = .25; D.near += (ND.near(h) - D.near) * .09; }
    const big = n.L.length > 0; if (D.st === 'on') { const want = R.near[w]; D.k = clamp(D.k + dt * (D.near < want * .6 ? .05 : D.near > want * 1.5 ? -.16 : D.near > want ? -.04 : .015), R.lo, R.top); if (D.t > R.on && !big && !WV.on.length) { D.st = 'off'; D.t = 0; D.T = R.off; } } else if (D.t > D.T) { D.st = 'on'; D.t = 0; if (D.eT < 1) D.eT = 1; }
    TL.soft = D.st === 'off' ? .22 : big ? (w > 2 ? .8 : .55) * Math.min(1.2, D.k) : D.k; ND.elite(dt, h); ND.raid(dt, h); ND.mag(dt, h);
  },
  hurt() { const D = GM.nt.D, R = DB.rule.night.dir, h = W.hero; D.H.push(GM.T); D.H = D.H.filter(t => GM.T - t < 10); D.k = Math.max(R.lo, D.k - .22); if (D.H.length > 1 || h.hp <= 1) { D.st = 'off'; D.t = 0; D.T = R.calm; D.H = []; } },
  live: () => W.en.filter(e => e.ntx && !e.dead && !e.gone),
  // 전용 적: 조이는 동안에만, 한꺼번에 정해진 수까지
  elite(dt, h) {
    const n = GM.nt, D = n.D, N = DB.rule.night, R = N.dir, w = n.w; if (D.st === 'off' || TL.turn || n.go || (D.eT -= dt) > 0) return; const L = ND.live(), cap = R.eN[w]; if (L.length >= cap || WV.on.some(q => q.id === 'damp' || q.id === 'inkf')) { D.eT = 2; return; }
    const own = N.foe[w], old = w ? N.foe.slice(0, w).flat() : [], pick = () => !D.eN || rr() < .68 || !old.length ? own[D.eN % own.length] : old[Math.floor(rr() * old.length)]; let id = D.nx && D.nw === w ? D.nx : pick(); if ((id === 'byp' || id === 'jing') && L.some(e => e.id === id)) id = 'ddc'; D.eN++; ND.send(id, Math.min(cap - L.length, { dar: 2, bgj: 3, ddc: 2, byp: 1, jing: 1, byr: 2 }[id])); D.nx = pick(); D.nw = w; warmQ.push(...rigArts(D.nx)); /* 다음에 올 것을 미리 골라, 나오기 전에 그림을 한 장씩 올려 둔다 */ D.eT = R.eT[w] * (D.near < R.near[w] * .5 ? .7 : 1) / (n.L.length ? .6 : 1);
  },
  send(id, k) {
    const h = W.hero, [x0, z0] = GM.rim(); for (let i = 0; i < k; i++) { const a = i / Math.max(1, k) * TAU, e = id === 'bgj' ? ND.shadow(i) : TL.one(id, x0 + (k > 1 ? Math.cos(a) * 1.5 : 0), z0 + (k > 1 ? Math.sin(a) * 1.5 : 0)); if (!e) continue; e.ntx = id; e.at = GM.T; ND[id + 'On'] && ND[id + 'On'](e, h); }
    if (id === 'byp' || id === 'jing') { const n = id === 'byp' ? 9 : 7; for (let i = 0; i < n; i++) { const a = Math.atan2(z0 - h.z, x0 - h.x) + (i - n / 2) * .18, r = hyp(x0 - h.x, z0 - h.z) + 1.6 + i % 2; TL.one(TL.S.base, h.x + Math.cos(a) * r, h.z + Math.sin(a) * r); } } (GM.did.nx = GM.did.nx || {})[id] = (GM.did.nx[id] || 0) + k;
  },
  // 1. 다람쥐: 가까운 구슬로 달려가 주워 먹는다. 볼이 차면 달아난다
  darOn(e, h) {
    e.bag = 0; e.nb = 0; e.soft = 1; e.wf = (q, dt) => {
      const out = GM.T - e.at > 24; if (!out && e.nb < 26) { if (!e.g || e.g.got || e.g.pull || (e.gT = (e.gT || 0) - dt) <= 0) { e.gT = .5; let b = null, m = 1e9; for (const g of GM.gems) { if (g.c || g.pull || g.got) continue; const d = hyp(g.x - e.x, g.z - e.z) + (hyp(g.x - h.x, g.z - h.z) < 2 ? 6 : 0); if (d < m) { m = d; b = g; } } e.g = b; } const g = e.g; if (g) { if (hyp(g.x - e.x, g.z - e.z) < .5) { g.got = 1; e.bag += g.v; e.nb += g.n || 1; e.g = null; punch(e.an, 4, 0); e.s = e.s0 * (1 + Math.min(.45, e.nb * .02)); if (e.nb > 4) e.an.skin = 'f'; sfx('munch'); return [0, 0]; } return WV.to(e, g.x, g.z, 3.1); } }
      const x = e.x - h.x, z = e.z - h.z, d = hyp(x, z) || 1; if (d > hyp(GM.ext.xt, GM.ext.b) * 1.2 && out) e.gone = 1; const s = Math.sin(W.t * 2 + e.ph0) * .7; return [(x / d - z / d * s) * 3, (z / d + x / d * s) * 3];
    }; e.s0 = e.s;
  },
  // 2. 그림자: 소녀가 몇 초 전에 있던 자리를 그대로 밟는다
  shadow(i) { const T = GM.nt.D.trk, lag = 34 + i * 9, p = T[Math.max(0, T.length - lag)] || [W.hero.x, W.hero.z]; const h = W.hero; if (hyp(p[0] - h.x, p[1] - h.z) < 2.6) return TL.one('bgj', ...GM.rim()); const e = TL.one('bgj', p[0], p[1]); if (e) { e.born = e.bt = .9; } return e; },
  bgjOn(e) { e.lag = 34 + (GM.did.sh = ((GM.did.sh || 0) + 1) % 3) * 9; e.res = .45; e.wf = () => { if (GM.T - e.at > 12) { e.gone = 1; fx('pop_s', e.x, .4, e.z); return [0, 0]; } const T = GM.nt.D.trk, p = T[Math.max(0, T.length - e.lag)], h = W.hero, d = p && hyp(p[0] - e.x, p[1] - e.z); if (!p) return WV.to(e, h.x, h.z, 3); return WV.to(e, p[0], p[1], d > 3 ? 4.6 : 4); }; },
  // 4. 병풍: 앞에서 온 공격은 병풍이 막고, 뒤에 선 졸개는 덜 다친다. 아주 천천히 돌아선다
  bypOn(e, h) {
    e.fa = Math.atan2(h.z - e.z, h.x - e.x); e.shp = e.mhp * 1.5; e.an.skin = 's'; e.bh = []; e.wf = (q, dt) => {
      const a = Math.atan2(h.z - e.z, h.x - e.x), d = hyp(h.x - e.x, h.z - e.z); if (e.shp > 0) { if (e.fr) { if (e.sh <= 0) { e.shp = 0; e.cry = W.t; W.msg = { text: '병풍이 찢어졌다!', t: 1.3, good: 1 }; } else e.shp = e.sh; } e.fa += clamp(angd(e.fa, a), -dt * .62, dt * .62); e.fr = Math.abs(angd(e.fa, a)) < 1.05 && e.shp > 0; e.sh = e.fr ? e.shp : 0; }
      for (const o of e.bh) o.res = o.res0; e.bh = []; if (e.shp > 0) for (const o of W.en) { if (o === e || o.big || o.dead || o.ntx || o.cap) continue; const x = o.x - e.x, z = o.z - e.z, l = hyp(x, z); if (l < 3.6 && -(x * Math.cos(e.fa) + z * Math.sin(e.fa)) > l * .45) { o.res0 = o.res; o.res = .35; e.bh.push(o); } }
      const v = (e.shp > 0 ? 1.15 : 1.9) * (e.hurtT > 0 && !(e.shp > 0) ? .3 : 1); return d < e.d.r + .5 ? [0, 0] : [Math.cos(a) * v, Math.sin(a) * v];
    };
  },
  // 5. 징잡이: 6초마다 징을 울려 둘레의 적에게 한 대 막는 종이옷을 입힌다
  jingOn(e, h) {
    e.jt = 3.2; e.wf = (q, dt) => {
      e.jt -= dt; if (e.jt < .9 && !e.jr) { e.jr = 1; play(e.an, 'ready', 1, .08, 1); } if (e.jt <= 0) { e.jt = 6; e.jr = 0; play(e.an, 'atk', 1, .03, 1); fx('jingw', e.x, 0, e.z); sfx('chime'); let n = 0; for (const o of W.en) if (o !== e && !o.big && !o.dead && !o.pa && !o.ntx && hyp(o.x - e.x, o.z - e.z) < 5.4) { o.pa = 1; n++; } if (n) GM.did.pa = (GM.did.pa || 0) + n; }
      if (e.jr) return [0, 0]; const x = h.x - e.x, z = h.z - e.z, d = hyp(x, z) || 1, g = d > 5.8 ? 1 : d < 4.2 ? -.8 : 0, v = 1.9 * (e.hurtT > 0 ? .4 : 1); return [(x / d * g - z / d * .4) * v, (z / d * g + x / d * .4) * v];
    };
  },
  // 6. 거북: 지나간 자리에 먹물이 남는다
  byrOn(e) { e.it = 1; const w0 = e.d.speed * 1.35; e.wf = (q, dt) => { const h = W.hero, x = h.x - e.x, z = h.z - e.z, d = hyp(x, z) || 1; if ((e.it -= dt) <= 0) { e.it = 1.15; ND.blot(e.x, e.z, 1.25, 8); } const v = d < e.d.r + .4 ? 0 : w0 * (e.hurtT > 0 ? .45 : 1); return [x / d * v, z / d * v]; }; },
  blot(x, z, r, l) { const L = W.pud.filter(p => p.kind === 'ink'); if (L.length > 15) L[0].l = Math.min(L[0].l, .2); W.pud.push({ x, z, r, kind: 'ink', l, m: l, rot: rr() * 6, why: { who: '벼루 거북', pat: '먹물' } }); },

  // ── 몰이를 언제 부르나. 전용 몰이는 그 경에서 먼저 나온다. 삼경부터는 둘이 겹치되, 둘러싸는 것끼리는 겹치지 않는다
  SUR: /^(ring|duri|fence|damp|inkf|pagw|tidz|hoop)$/,
  raid(dt, h) {
    const n = GM.nt, D = n.D, N = DB.rule.night, w = n.w, big = n.L.length > 0; if (D.st === 'off' || TL.turn || n.go) return; WV.cd -= dt * (D.near < 1 ? 1.35 : 1); if (WV.cd > 0) return; if (TL.st || GM.ask || TL.quiet > 0 || WV.on.length >= (w > 1 && !big ? 2 : 1) || big && w < 2) { WV.cd = 1.2; return; } const t = GM.T - w * N.len; if (t > N.len - 14) { WV.cd = 2; return; }
    const own = N.raid[w], sur = WV.on.some(q => ND.SUR.test(q.id)), pool = [...own, ...(w > 1 ? N.raid[w - 1].concat(N.raid[w - 2]) : w ? N.raid[0] : []), ...TL.P.tab].filter((k, i, A) => A.indexOf(k) === i), ok = k => !(sur || big) || !k.split('+').some(q => ND.SUR.test(q.replace(/\d/g, ''))); let id = !sur && !big && !WV.used.includes(own[0]) ? own[0] : null; if (!id) { let L = pool.filter(k => ok(k) && k !== WV.last && !WV.used.includes(k)); if (!L.length) { WV.used = WV.used.filter(k => /cart/.test(k)); L = pool.filter(k => ok(k) && k !== WV.last && !/cart/.test(k)); } id = L[Math.floor(rr() * L.length)]; } if (!id) { WV.cd = 3; return; }
    WV.used.push(id); WV.last = id; WV.start(WV.side(id)); WV.cd = DB.rule.wave.gap * (n.gap || 1) * N.gap[w] * (w > 1 ? .62 : 1);
  },
  // 자석: 경마다 두 번, 떼가 지나간 바로 뒤에 화면 가장자리에 놓인다. 화살표가 가리킨다
  mag(dt, h) { const D = GM.nt.D; D.mgT -= dt; const t = GM.T - GM.nt.w * 300; if (D.mg < 2 && D.mgT <= 0 && !TL.turn && (D.rd || t > (D.mg ? 272 : 165))) { D.rd = 0; D.mg++; D.mgT = 90; const a = D.ma === undefined ? rr() * TAU : D.ma, x = h.x + Math.cos(a) * GM.ext.x * .82, z = h.z + Math.sin(a) * (Math.sin(a) < 0 ? GM.ext.t : GM.ext.b) * .72; GM.items.push({ k: 'mag', x, z, t: -.5, nt: 1 }); fx('buff_on', x, 0, z, { c: [.8, .66, 1], s: 1.2 }); sfx('chime'); } D.rd = 0; },
  done(w) { const D = GM.nt && GM.nt.D; if (!D) return; D.rd = 1; if (w.a !== undefined) D.ma = w.a; },
  // 새 짓: 10분부터 가장 흔한 졸개 몇이 짧게 굴러온다
  // 수가 많으므로 달려들기 같은 짓은 몇몇만 한다. 한꺼번에 다 하면 걸어서 피할 수 없다
  trick(id, e) { const w = GM.nt.w, b = id === TL.S.base; if (e.big || e.ntx || e.d.nt) return; if (w > 1 && b && !e.wv && rr() < .13) { e.pats = ['nt_roll']; return; } if ((e.d.pats || []).length && rr() > (id === 'salo' ? .05 + w * .02 : b ? .14 + w * .04 : .5 + w * .08)) e.pats = []; if (id === 'deuj' || id === 'salo') e.spd *= .84; },

  // ── 그리기: 그림자의 발자국, 병풍의 그늘, 종이옷, 징 고리
  draw(t) {
    const n = GM.nt, D = n.D; for (const e of W.en) {
      if (e.dead || e.gone) continue; if (e.pa && !e.big) put('stand', 'pa_o', e.x, .02, e.z + .04, e.s * .92, e.s * .86, { lit: 1, a: .88, k: e.z + .04 });
      if (!e.ntx) continue; if (e.ntx === 'bgj') { const T = D.trk, i0 = Math.max(0, T.length - e.lag); for (let i = i0; i < T.length - 4; i += 5) { const q = T[i], r = T[i + 1] || q, a = Math.atan2(r[1] - q[1], r[0] - q[0]), s = (i / 5 | 0) % 2 ? .16 : -.16; put('under', 'disc', q[0] - Math.sin(a) * s, .035, q[1] + Math.cos(a) * s, .46, .24, { m: 1, rot: -a, c: [.56, .64, .96], a: .7 }); } }
      else if (e.ntx === 'byp' && e.shp > 0) { const c = Math.cos(e.fa), s = Math.sin(e.fa); tele({ sh: 2, x: e.x, z: e.z, r: 3.6, dir: e.fa + Math.PI, arc: 2.1, p: 0, a: .34, c: [.5, .62, .62] }); put('under', 'streak', e.x + c * 1.1, .05, e.z + s * 1.1, 2.6, .5, { m: 1, rot: -e.fa + Math.PI / 2, c: [.98, .92, .76], a: .85 }); }
      else if (e.ntx === 'jing') { const k = clamp(1 - e.jt / 6, 0, 1); tele({ sh: 4, x: e.x, z: e.z, r: 5.4, hw: .05, a: .25 + .5 * k, c: [1, .84, .36] }); tele({ sh: 4, x: e.x, z: e.z, r: 5.4 * k, hw: .07, a: .5 * k, c: [1, .84, .36] }); }
      else if (e.ntx === 'dar' && e.nb) lights.push({ x: e.x, z: e.z, r: 2.4, p: .5, c: [.62, 1, .9] });
    }
  },
};

// ── 밤의 성장: 구슬은 가까이 떨어지면 합쳐지고, 각성은 큰 적이 떨군 궤에서만 나온다
const NG = {
  tier: g => { const u = g.v / (GM.need || 1); return u > .09 ? 2 : u > .025 ? 1 : 0; },
  drop(x, z, v, burst) {
    const L = GM.gems, n = L.length; if (n > 24) { const R = n > 110 ? 99 : n > 80 ? 2.6 : n > 50 ? 1.7 : 1.1; let b = null, m = R; for (const g of L) { if (g.c || g.pull || g.got) continue; const d = hyp(g.x - x, g.z - z); if (d < m) { m = d; b = g; } } if (b) { const a = NG.tier(b); b.v += v; b.n = (b.n || 1) + 1; b.pop = W.t; if (NG.tier(b) > a) fx('gemup', b.x, 0, b.z, { s: 1 + a * .4 }); return 1; } } return 0;
  },
  ready: () => Object.keys(SK.have).filter(k => SK.have[k] === 5 && SK.ps[DB.skills[k].pair]),
  lone: () => Object.keys(SK.have).filter(k => SK.have[k] === 5 && !SK.ps[DB.skills[k].pair]),
  evos: () => Object.keys(SK.have).filter(k => SK.have[k] > 5),
  // 각성 궤를 연다: 준비된 각성 → 모자란 짝 → 가진 것 한 단계 → 완성형을 더 세게
  list() {
    const R = NG.ready(); if (R.length) return R.slice(0, 3).map(id => ({ id, evo: 1, lv: 6 })); const L = NG.lone().filter(k => !GM.ban[DB.skills[k].pair]); if (L.length) return [...new Set(L.map(k => DB.skills[k].pair))].slice(0, 3).map(id => ({ id, lv: 1, mate: 1 }));
    const A = GM.loot3().filter(q => q.id !== 'spice'); for (const id of NG.evos()) if (A.length < 3) A.push({ id, up: 1, lv: 6 }); while (A.length < 3) A.push({ id: 'spice', lv: 1 }); return A.slice(0, 3);
  },
  // 보조 칸이 꽉 찼으면 짝이 아닌 것 가운데 가장 낮은 것과 바꾼다
  out(id) { const P = Object.keys(SK.ps); if (SK.ps[id] || P.length < GM.PS) return null; const need = Object.keys(SK.have).map(k => DB.skills[k].pair), L = P.filter(k => !need.includes(k) && k !== 'yakgwa').sort((a, b) => SK.ps[a] - SK.ps[b]); return L[0] || P.filter(k => k !== 'yakgwa').sort((a, b) => SK.ps[a] - SK.ps[b])[0] || null; },
  swap(id) { const o = NG.out(id); if (!o) return; delete SK.ps[o]; W.msg = { text: `${pro2(DB.passives[o].name)} 두고 ${pro2(DB.passives[id].name)} 넣었다`, t: 2.4, good: 1 }; },
  mul(src) { const A = DB.rule.night.arm[src], n = SK.have[src] || 0; if (!A) return 1 + (SK.plus && SK.plus[src] || 0); return (n > 5 ? A[1] : 1 + (A[0] - 1) * n / 5) * (1 + (SK.plus && SK.plus[src] || 0)); },
};
const pro2 = s => { const c = s.charCodeAt(s.length - 1) - 44032; return s + (c >= 0 && c < 11172 && c % 28 ? '을' : '를'); };
{
  const w = (o, k, f) => { const a = o[k]; o[k] = function (...q) { return f.call(this, a, ...q); }; };
  w(GM, 'drop', (f, x, z, v, b) => { if (GM.night && GM.nt && NG.drop(x, z, v, b)) return; return f.call(GM, x, z, v, b); });
  w(GM, 'mob', (f, id, x, z, o) => { if (!GM.night || !GM.nt || !TL.P) return f.call(GM, id, x, z, o); const S = TL.P, a = S.hp; S.hp = [NT.cur(DB.rule.night.hp, GM.T) * (GM.nt.hk || 1)]; S.hp[1] = S.hp[0]; const e = f.call(GM, id, x, z, o); S.hp = a; if (e) ND.trick(id, e); return e; });
  w(GM, 'offer', (f, re) => { if (!GM.night) return f.call(GM, re); const B = NG.ready().filter(k => !GM.ban[k]); for (const k of B) GM.ban[k] = 1; f.call(GM, re); for (const k of B) delete GM.ban[k]; });
  w(GM, 'broke', (f, o) => { const n = GM.items.length; f.call(GM, o); if (GM.night && o.art !== 'luck') for (const i of GM.items.slice(n)) if (i.k === 'mag') i.k = 'cracker'; });
  w(GM, 'aid', (f, h) => { if (GM.night) GM.helpN = 1; f.call(GM, h); });
  w(GM, 'open', (f, i) => {
    if (!GM.night) return f.call(GM, i); const h = W.hero; i.got = 1; GM.did.chest = (GM.did.chest || 0) + 1; fx('chest_open', i.x, 0, i.z); sfx('chest'); const gold = Math.round(GM.earn(i.g || DB.rule.hunt.cap)); h.inv = Math.max(h.inv, .8); if (!i.ev) { for (let k = 0; k < 14; k++) GM.drop(i.x, i.z, GM.need * .4 / 14, 1); W.msg = { text: `금화 ${gold}냥과 글자가 쏟아졌다`, t: 1.8, good: 1 }; return; }
    const list = NG.list(), evo = list[0].evo || list[0].mate; GM.did.evBox = [...(GM.did.evBox || []), Math.round(GM.T) + (list[0].evo ? '★' : list[0].mate ? '짝' : '')]; GM.ask = { kind: 'chest', list, gold, jack: !evo && rr() < DB.rule.hunt.jack * .6 ? 1 : 0, nt: list[0].evo ? 'evo' : list[0].mate ? 'mate' : 'lv' }; if (GM.ui) GM.ui('ask');
  });
  w(GM, 'pick', (f, i) => { const a = GM.ask; if (GM.night && a && a.kind === 'chest' && a.list[i]) { const L = a.jack ? a.list : [a.list[i]]; for (const q of L) { if (q.mate) NG.swap(q.id); if (q.up) { SK.plus = SK.plus || {}; SK.plus[q.id] = (SK.plus[q.id] || 0) + .1; } } if (L.some(q => q.up)) { a.list = a.list.map(q => q.up && L.includes(q) ? { id: 'spice', lv: 1, was: q.id } : q); } } return f.call(GM, i); });
  w(SK, 'hit', (f, e, dmg, ...q) => { if (GM.night && GM.nt) dmg *= NG.mul(q[q.length > 3 ? 4 : 99]); return f.call(SK, e, dmg, ...q); });
  w(WV, 'plan', (f, dt, h) => GM.night ? 0 : f.call(WV, dt, h)); w(WV, 'off', (f, k) => { f.call(WV, k); if (GM.night && GM.nt && GM.nt.D) ND.done(k); });
}

// ── 몰이의 움직임
// 밀물 삼단: 세 쪽에서 1.4초 간격으로. 남은 한쪽은 옥색 빛이 가리킨다
WV.tidz = {
  warn(w, h) { const open = Math.floor(rr() * 4); w.a = [-Math.PI / 2, 0, Math.PI / 2, Math.PI][open]; w.S = [0, 1, 2, 3].filter(s => s !== open).map((s, i) => ({ id: 'tide', P: Object.assign({}, w.P, { len: 99 }), s, a: [Math.PI / 2, Math.PI, -Math.PI / 2, 0][s], E: [], t: -i * 1.4, st: 0 })); w.more = 1; sfx('rush'); },
  go() { }, step(w, dt, h) { let on = 0; for (const q of w.S) { if (q.st) { const c = Math.cos(q.a), s = Math.sin(q.a); for (const e of q.E) if (e.wf && (e.x - h.x) * c + (e.z - h.z) * s > 1.2) e.wf = e.wv = null; } else { on = 1; if (q.t >= w.P.warn) { q.st = 1; WV.tide.go(q, h); w.E.push(...q.E); } } } if (!on) { w.more = 0; if (!w.S.some(q => q.E.some(e => e.wf && WV.live(e)))) w.end = 1; } },
  off(w) { for (const q of w.S) for (const e of q.E) if (e.wv === q) e.wv = e.wf = null; },
  tick(w, dt) { for (const q of w.S) q.t += dt; },
  draw(w, t) { for (const q of w.S) if (q.t >= 0 && !q.st) WV.tide.draw(q, t); if (w.t < 6) { const h = W.hero, c = Math.cos(w.a), s = Math.sin(w.a); for (let i = 0; i < 5; i++) { const u = ((t * .7 + i / 5) % 1) * 6 + 1.6; put('under', 'streak', h.x + c * u, .06, h.z + s * u, 1.5, .5, { m: 1, add: 1, rot: -w.a, c: JADE, a: .75 * Math.sin((u - 1.6) / 6 * Math.PI) }); } } },
};
// 굴렁쇠 길: 다섯 길 가운데 1·3·5, 2·4 가 번갈아 네 번
WV.hoop = {
  warn(w, h) { w.a = rr() < .5 ? 0 : Math.PI; w.a += (rr() - .5) * .5; w.ox = h.x; w.oz = h.z; w.k = 0; w.more = 1; w.R = WV.edge(w.a) + 1; this.row(w); sfx('jar'); },
  row(w) { const c = Math.cos(w.a), s = Math.sin(w.a), g = w.P.r, L = w.k % 2 ? [-1, 1] : [-2, 0, 2]; w.L = (w.L || []).concat(L.map(i => { const u = i * g, x = w.ox - c * w.R - s * u, z = w.oz - s * w.R + c * u; WV.lane('굴렁쇠', x, z, w.a, w.R * 2, .55, w.P.warn); return { x, z, t: w.P.warn }; })); w.k++; w.nx = 1.25; },
  go() { }, step(w, dt) { w.nx -= dt; if (w.k < 4 && w.nx <= 0) this.row(w); for (const o of w.L) { if (o.on || (o.t -= dt) > 0) continue; o.on = 1; W.shots.push({ x: o.x, z: o.z, y: .78, a: w.a, sp: w.P.sp, l: w.R * 2 / w.P.sp, t: 0, size: 1.55, rot: 0, spin: w.P.sp * 1.3 * (Math.cos(w.a) < 0 ? -1 : 1), art: 'hoopn', own: WV.who, why: { who: '굴렁쇠', pat: '데굴데굴' }, v: { dmg: 1 } }); sfx('swipe'); } if (w.k > 3 && w.L.every(o => o.on)) { w.more = 0; if (w.t > w.P.warn + 7) w.end = 1; } },
  draw(w, t) { const c = Math.cos(w.a), s = Math.sin(w.a); for (const o of w.L) if (!o.on) for (let i = 0; i < 5; i++) { const q = ((i / 5 + t * .5) % 1) * w.R * 2; put('under', 'streak', o.x + c * q, .06, o.z + s * q, 1.9, .4, { m: 1, rot: -w.a, add: 1, c: [1, .8, .42], a: .55 }); } },
};
// 겹 강강술래: 두 겹이 반대로 돈다. 겹마다 틈이 하나씩, 두 틈이 만나는 때가 온다
WV.duri = {
  G: [.72, .62], R: (w, q) => w.r + q * 2.5,
  warn(w, h) { w.x = h.x; w.z = h.z; w.r = w.P.r * GM.cr; w.g0 = rr() * TAU; w.rot = [0, 0]; sfx('chime'); },
  go(w, h) { w.x = h.x; w.z = h.z; for (let q = 0; q < 2; q++) { const n = Math.min(w.P.n + q * 7, WV.room()), G = this.G[q]; for (let i = 0; i < n; i++) { const a = G + i / (n - 1) * (TAU - 2 * G), R = this.R(w, q); const b = w.g0 + q * 2.4 + a, e = WV.add(w, 'song', w.x + Math.cos(b) * (R + 1.2), w.z + Math.sin(b) * (R + 1.2)); if (e) { e.q = q; e.born = e.bt = .5; e.wf = () => { const k = b + w.rot[q], r = this.R(w, q); return WV.to(e, w.x + Math.cos(k) * r, w.z + Math.sin(k) * r, 7); }; } } } w.n0 = w.E.length; },
  gap: (w, q) => w.g0 + q * 2.4 + w.rot[q],
  step(w, dt, h) { const P = w.P, k = clamp((w.t - P.warn - 1.5) / (P.len - 4), 0, 1), d = hyp(h.x - w.x, h.z - w.z) || 1; w.r = lerp(P.r, P.r1, k) * GM.cr; w.rot[0] += dt * P.sp / Math.max(3, w.r) * .5; w.rot[1] -= dt * P.sp / Math.max(3, w.r + 2.5) * .62; const L = w.E.filter(WV.live); if (L.length < w.n0 * .5 || d > this.R(w, 1) + 2.2) { w.end = 1; if (L.length) { W.msg = { text: '빠져나왔다! 와르르 흩어진다', t: 1.5, good: 1 }; for (const e of L) { const x = e.x - w.x, z = e.z - w.z, q = hyp(x, z) || 1; e.kx = x / q * 9; e.kz = z / q * 9; } } } },
  draw(w, t) { if (!w.st) { const k = clamp(w.t / w.P.warn, 0, 1); for (const q of [0, 1]) tele({ sh: 4, x: w.x, z: w.z, r: this.R(w, q), hw: .07, a: .9 * k, c: [1, .76, .42] }); } else for (const q of [0, 1]) { const L = w.E.filter(e => e.q === q); for (let i = 0; i < L.length - 1; i++) { const a = L[i], b = L[i + 1]; if (WV.live(a) && WV.live(b) && hyp(a.x - b.x, a.z - b.z) < 3.2) SK.bar('stand', 'streak', a.x, .62, a.z, b.x, .62, b.z, .3, { c: [1, .9, .82], a: .9, k: 1.1 }); } } for (const q of [0, 1]) { const a = this.gap(w, q), R = this.R(w, q), x = w.x + Math.cos(a) * R, z = w.z + Math.sin(a) * R, s = 2.3 + .2 * Math.sin(t * 8); put('under', 'ring', x, .06, z, s, s, { m: 1, add: 1, c: JADE, a: .9 }); put('under', 'glow', x, .05, z, s * 1.5, s * 1.3, { m: 1, add: 1, c: JADE, a: .5 }); } },
};
// 꺼지는 등불: 깜깜해지고 등불 셋이 7초마다 하나씩 꺼진다. 불빛 안의 적은 눈이 부셔 느려진다
WV.damp = {
  warn(w, h) { const a = rr() * TAU; w.B = [0, 1, 2].map(i => ({ x: h.x + Math.cos(a + i * 2.09) * 5.2, z: h.z + Math.sin(a + i * 2.09) * 4.2, k: 0, T: w.P.warn + 7 + i * 6 })); w.k = 0; w.more = 1; W.clr.push(...w.B.map(b => ({ x: b.x, z: b.z, r: 3.2 }))); sfx('still'); },
  go(w, h) { const n = Math.min(w.P.n, WV.room()); for (let i = 0; i < n; i++) { const e = TL.one(TL.mix(.5), ...GM.rim(i % 4)); if (e) { w.E.push(e); e.wv = null; } } },
  step(w, dt) { const on = b => w.t < b.T; for (const b of w.B) { if (!on(b) && !b.x0) { b.x0 = 1; fx('pop_s', b.x, 1.2, b.z); sfx('hush'); } } const L = w.B.filter(on); for (const e of W.en) { if (e.big || e.dead || e.ntx || e.pc === undefined && e.pace) continue; const in1 = L.some(b => hyp(e.x - b.x, e.z - b.z) < w.P.r); if (in1) { e.pc = 1; e.pace = .55; } else if (e.pc) { e.pace = undefined; e.pc = undefined; } } if (!L.length) { w.more = 0; w.end = 1; } },
  off(w) { for (const e of W.en) if (e.pc) { e.pace = undefined; e.pc = undefined; } TL.dimN = 0; w.off = 1; },
  draw(w, t) { const h = W.hero, last = Math.max(...w.B.map(b => b.T)), k = clamp(w.t / w.P.warn, 0, 1) * clamp((last - w.t) * 1.2, 0, 1); for (const b of w.B) { const a = w.t < b.T ? clamp(w.t * 2, 0, 1) * (b.T - w.t < 1.6 ? .55 + .45 * Math.sin(t * 26) : 1) : 0; sha(b.x, b.z, 1.1, .7); put('stand', 'lamp2', b.x, 0, b.z, 1.7, 2.1, { lit: 1, a: 1, c: a ? [1, 1, 1] : [.5, .5, .6] }); if (a > 0) { lights.push({ x: b.x, z: b.z, r: 6.2 + .2 * Math.sin(t * 7 + b.x), p: 1.35 * a, c: [1, .82, .5] }); put('under', 'glow', b.x, .04, b.z, w.P.r * 2.3, w.P.r * 2, { m: 1, add: 1, c: [1, .84, .46], a: .5 * a }); tele({ sh: 4, x: b.x, z: b.z, r: w.P.r, hw: .05, a: .7 * a, c: [1, .84, .46] }); } } lights.push({ x: h.x, z: h.z, r: 3.4, p: .55 * k, c: [1, .9, .7] }); for (const e of GM.nt.L) if (!e.dead) lights.push({ x: e.x, z: e.z, r: 3.4, p: .6 * k, c: [1, .7, .6] }); TL.dimN = 1 - .7 * k; },
};
// 번지는 먹물: 하얀 종이 섬만 마른 땅이다. 섬은 천천히 흘러가고, 먹물에 오래 서 있으면 먹물이 튄다
WV.inkf = {
  warn(w, h) { const a = rr() * TAU; w.a = a; w.x = h.x + Math.cos(a) * 2.6; w.z = h.z + Math.sin(a) * 2.2; w.sp = 1.6; w.more = 1; w.cv = rr() < .5 ? 1 : -1; W.clr.push({ x: w.x, z: w.z, r: w.P.r + 1.4 }); sfx('splash'); },
  go() { }, step(w, dt, h) { w.a += w.cv * dt * .22; w.x += Math.cos(w.a) * w.P.sp * dt; w.z += Math.sin(w.a) * w.P.sp * dt; const on = hyp(h.x - w.x, h.z - w.z) < w.P.r * .92; if (!on) { W.heavy = Math.max(W.heavy || 0, W.t + .08); if ((w.sp -= dt) <= 0) { w.sp = 1.5; mkZone(WV.who, null, { k: 'zone', sh: 'circle', fx: 'inkup', fs: .9 }, { x: h.x + h.vx * .4, z: h.z + h.vz * .4, r: 1.5, warn: 1.05, act: .12, dmg: 1, why: { who: '번지는 먹물', pat: '먹물 튀기' } }); } } else w.sp = Math.max(w.sp, .8); if (w.t > w.P.warn + w.P.len - .1) { w.more = 0; w.end = 1; } },
  draw(w, t) { const k = clamp(w.t / w.P.warn, 0, 1) * clamp((w.P.warn + w.P.len - w.t) * 1.1, 0, 1), s = w.P.r * 2 * (.4 + .6 * k); put('under', 'disc', w.x, .018, w.z, 54 * k, 54 * k, { m: 1, c: [.13, .16, .34], a: .72 * k }); for (let i = 0; i < 9; i++) { const a = i * 2.4, r = 4.6 + (i * 1.7) % 7, q = .9 + .1 * Math.sin(t * 1.4 + i); put('under', 'splash', w.x + Math.cos(a) * r, .022, w.z + Math.sin(a) * r, 4.4 * q * k, 4.4 * q * k, { m: 1, rot: i, c: [.2, .24, .46], a: .8 * k }); } put('under', 'glow', w.x, .025, w.z, s * 1.7, s * 1.6, { m: 1, add: 1, c: [1, .95, .8], a: .35 * k }); put('under', 'isl', w.x, .03, w.z, s * 1.12, s * 1.12, { m: 1, rot: Math.sin(t * .5) * .1, a: k, c: [.95, .92, .86] }); lights.push({ x: w.x, z: w.z, r: w.P.r * 1.5, p: .6 * k, c: [1, .95, .84] }); for (let i = 0; i < 3; i++) { const u = ((t * .6 + i / 3) % 1) * 2.2; put('under', 'streak', w.x + Math.cos(w.a) * (w.P.r * .2 + u), .05, w.z + Math.sin(w.a) * (w.P.r * .2 + u), 1, .32, { m: 1, rot: -w.a, c: [.86, .44, .34], a: .6 * Math.sin(u / 2.2 * Math.PI) * k }); } },
};
// 책장 바람: 책장이 줄지어 넘어온다. 옥색으로 빛나는 구멍이 지나갈 자리다
WV.pagw = {
  warn(w, h) { w.d = rr() < .5 ? 1 : -1; w.a = w.d > 0 ? 0 : Math.PI; w.k = 0; w.L = []; w.more = 1; w.nx = 0; w.g = 0; sfx('page'); },
  go() { }, step(w, dt, h) { if (w.k < w.P.n && (w.nx -= dt) <= 0) { w.nx = 3.5; w.k++; const D = GM.ext.x + 1.4, x = h.x - w.d * D, H = GM.ext.t + GM.ext.b, g = clamp((rr() - .5) * 6.4, -3, 3), st = 1.28, n = Math.ceil(H / st) + 2, z0 = h.z + (GM.ext.b - GM.ext.t) / 2, o = { x, z: h.z + g, t: 0, T: D * 2 / w.P.sp }; w.L.push(o); sfx('page'); for (let i = 0; i < n; i++) { const z = z0 + (i - (n - 1) / 2) * st; if (Math.abs(z - o.z) < w.P.r) continue; W.shots.push({ x, z, y: .95, a: w.a, sp: w.P.sp, l: o.T, t: 0, size: 2, rot: 0, spin: 0, art: 'pgsh', own: WV.who, why: { who: '책장 바람', pat: '넘어오는 책장' }, v: { dmg: 1 }, pg: 1 }); } } for (const o of w.L) { o.t += dt; o.x += w.d * w.P.sp * dt; } w.L = w.L.filter(o => o.t < o.T); if (w.k >= w.P.n) { w.more = 0; if (!w.L.length) w.end = 1; } },
  draw(w, t) { for (const o of w.L) { const s = 1.5 + .15 * Math.sin(t * 8); for (let i = 0; i < 4; i++) put('under', 'streak', o.x + w.d * (i * 1.5 - .6 + (t * 2 % 1.5)), .06, o.z, 1.6, w.P.r * .9, { m: 1, add: 1, c: JADE, a: .5 - i * .1 }); put('under', 'ring', o.x, .07, o.z, s * 1.7, s * 1.7, { m: 1, add: 1, c: JADE, a: .9 }); } if (!w.st) { const h = W.hero; for (let i = 0; i < 6; i++) put('over', 'pgsh', h.x - w.d * GM.ext.x * (.96 - w.t * .03), .9, h.z + (i - 2.5) * 2, 1.7, 1.7, { m: 2, a: .5 * clamp(w.t * 2, 0, 1), rot: Math.sin(t * 9 + i) * .2 }); } },
};
{ const s0 = WV.step; WV.step = function (dt, h) { for (const w of WV.on) if (w.id === 'tidz') WV.tidz.tick(w, dt); return s0.call(WV, dt, h); }; }

// ── 3~6편도 밤새 읽기를 연다: 본 길의 큰 적, 그 적의 폭풍, 이야기의 물건으로 만든 특별한 힘 셋
Object.assign(NTB, {
  t3: [['suttak'], ['jseung'], ['sangs'], ['ssh', 'a', 'right'], ['mjudge', 'a', 'mine'], ['echo3'], ['hokK']],
  t4: [['metdoe'], ['inga'], ['saja'], ['meokg', 'a', 'right'], ['dolgae', 'a', 'mine'], ['hakhun'], ['yongma']],
  t5: [['jips'], ['neog'], ['yeoh'], ['dung'], ['hor1'], ['hor2'], ['hor3'], ['hor4'], ['mudong']],
  t6: [['megi'], ['jwid'], ['mulg'], ['muno', 'a', 'right'], ['ttag', 'a', 'mine'], ['boty'], ['indang']],
});
Object.assign(NTST, {
  suttak: 'flap', jseung: 'stomp', sangs: 'samo', ssh: 'twin', mjudge: 'moo', echo3: 'step3', metdoe: 'rush4', inga: 'tide4', saja: 'weave4', meokg: 'rain4', dolgae: 'whirl4', hakhun: 'brush4',
  jips: 'stomp5', neog: 'spin5', yeoh: 'fire5', dung: 'beam5', hor1: 'ram5', hor2: 'gust5', hor3: 'stomp5', hor4: 'stomp5', megi: 'ice6', jwid: 'roll6', mulg: 'salt6', muno: 'tear6', ttag: 'shell6', boty: 'junk6',
});
// 밤의 왕은 기운이 줄 때마다 폭풍이 바뀐다
const NTK = { tgking: ['leap', 'rush', 'crack'], clubK: ['thud', 'pour', 'tumble'], hokK: ['mask3', 'again3', 'loud3'], yongma: ['gal4', 'whirl4', 'spark4'], mudong: ['snow5', 'ram5', 'gust5'], indang: ['spout6', 'wave6', 'spout6'] };
const NTPG = { t1: 'p', t2: 'q', t3: 'r', t4: 'f', t5: 'g', t6: 'v' };
// 땅: 4편부터는 장마다 땅이 다르다
const NTLD = { f1: 2, f2: 1, f3: 2, f4r: 4, f4m: 4, f5: 4, f6: 2, g1: 2, g2: 2, g3: 2, g4r: 2, g4m: 2, g5: 2, g6: 5, v1: 6, v2: 1, v3: 7, v4r: 8, v4m: 9, v5: 2, v6: 10 };
Object.assign(DEF.nightsp, {
  t3: { s1: { name: '워낭', icon: 'n_wn', t: '16초마다 워낭이 딸랑! 둘레의 졸개가 소리 난 데로 몰려가 한데 뭉치고, 뭉친 자리에서 펑 터진다' }, s2: { name: '북장단', icon: 'n_buk', t: '대쉬할 때마다 북이 둥! 둘레의 적이 밀려나며 다친다' }, s3: { name: '노래 주머니', icon: 'n_nor', t: '하트가 하나만 남으면 노래가 흘러나와 4초 동안 적이 모두 멈춰 듣는다. 35초마다 한 번' } },
  t4: { s1: { name: '달빛 연못', icon: 'n_moonp', t: '18초마다 적이 많은 데에 달빛 연못이 생긴다. 6초 동안 그 안의 적이 느려지고 다친다' }, s2: { name: '날개옷', icon: 'n_wing', t: '대쉬가 절반 더 멀리 나가고, 내려서는 자리에 바람이 분다' }, s3: { name: '새벽 수탉', icon: 'n_ck', t: '50초마다 꼬끼오! 화면의 졸개가 모두 크게 다치고 1초 동안 얼어붙는다' } },
  t5: { s1: { name: '첫째의 지팡이', icon: 'n_jip', t: '15초마다 지팡이가 쿵! 달리는 쪽으로 길이 나며 적이 양쪽으로 밀려난다' }, s2: { name: '둘째의 농짝', icon: 'n_nong', t: '맞으면 농짝이 툭 떨어져 2초 동안 안 다치게 막아 준다. 14초마다 한 번' }, s3: { name: '막내의 방울', icon: 'n_bang', t: '마흔을 쓰러뜨릴 때마다 방울이 울려 둘레의 적이 3초 동안 덩실덩실 춤춘다. 춤추는 동안 두 배로 다친다' } },
  t6: { s1: { name: '연꽃', icon: 'n_yeon', t: '28초마다 곁에 연꽃이 핀다. 그 안에 3초 서 있으면 하트 반 칸을 회복한다' }, s2: { name: '바닷길', icon: 'n_mul', t: '대쉬한 길을 따라 물결이 일어 적을 쓸어 간다' }, s3: { name: '눈뜨기', icon: 'n_nun', t: '큰 적이나 대장을 이기면 온 세상이 환해져 12초 동안 공격이 4할 세진다' } },
});
DB = clone(DEF);
const NTSP = {
  hit(x, z, r, d, kb, big) { for (const e of [...W.en]) if (!e.dead && !e.off && (big || !e.big) && hyp(e.x - x, e.z - z) < r + e.d.r) hitEn(e, d * W.mod.pow * (e.big ? .5 : 1), e.x - x, e.z - z, kb, 'hit_s', 'item'); GM.did.sp = (GM.did.sp || 0) + 1; },
  // 둘레 R 안에서 적이 가장 많이 모인 자리
  crowd(h, R) { let b = null, m = 2; const L = W.en.filter(e => !e.dead && !e.big && !e.off && hyp(e.x - h.x, e.z - h.z) < R); for (let i = 0; i < 9 && L.length; i++) { const e = L[Math.floor(rr() * L.length)], n = L.filter(q => hyp(q.x - e.x, q.z - e.z) < 2.6).length; if (n > m) { m = n; b = e; } } return b; },
  // 대쉬가 시작된 순간과 끝난 순간을 알려 준다
  roll(n, h) { const r = h.roll, q = n.C.rl; n.C.rl = r; return r && !q ? 1 : !r && q ? 2 : 0; },
  t3(dt, h, n, T, C) {
    const V = n.C; if (T.s1) { if (C.s1 <= 0 && !V.wn) { const a = NTSP.crowd(h, 8); if (a) { const d = hyp(a.x - h.x, a.z - h.z) || 1, k = Math.max(4.2, Math.min(7, d)); V.wn = { x: h.x + (a.x - h.x) / d * k, z: h.z + (a.z - h.z) / d * k, t: 0, E: [] }; C.s1 = 16; sfx('bell'); for (const e of W.en) if (!e.big && !e.dead && !e.wv && !e.ntx && !e.cap && hyp(e.x - V.wn.x, e.z - V.wn.z) < 7.5) { e.tgt = V.wn; V.wn.E.push(e); } } else C.s1 = 1; } const w = V.wn; if (w) { const t0 = w.t; w.t += dt; if (Math.floor(t0 / .6) !== Math.floor(w.t / .6)) { sfx('bell'); fx('drum', w.x, 0, w.z, { s: .5, dim: 1 }); } for (const e of w.E) if (!e.dead) { const x = w.x - e.x, z = w.z - e.z, d = hyp(x, z) || 1; if (d > .8) { e.x += x / d * 2.4 * dt; e.z += z / d * 2.4 * dt; } } if (w.t > 2.1) { for (const e of w.E) if (e.tgt === w) e.tgt = null; fx('ttkpop', w.x, .4, w.z, { s: 2 }); sfx('pop'); NTSP.hit(w.x, w.z, 2.8, 70, 9, 1); V.wn = null; } } }
    const r = NTSP.roll(n, h); if (T.s2 && r === 1) { fx('drum', h.x, 0, h.z, { s: 1.15 }); sfx('drum'); NTSP.hit(h.x, h.z, 3.5, 30, 15); }
    if (T.s3 && h.hp <= 1 && C.s3 <= 0 && h.down <= 0) { C.s3 = 35; for (const e of W.en) if (!e.big && !e.dead && hyp(e.x - h.x, e.z - h.z) < 11) { e.hold = Math.max(e.hold || 0, 4); cancel(e); } W.shots.length = 0; h.inv = Math.max(h.inv, 1.2); fx('goldwave', h.x, 0, h.z, { s: 1.6 }); sfx('chime'); W.msg = { text: '노래가 흐른다. 모두 멈춰 듣는다', t: 1.8, good: 1 }; GM.did.sp = (GM.did.sp || 0) + 1; }
  },
  t4(dt, h, n, T, C) {
    const V = n.C; if (T.s1) { if (C.s1 <= 0) { const a = NTSP.crowd(h, 8.5); if (a) { V.mp = { x: a.x, z: a.z, t: 0, k: 0 }; C.s1 = 18; sfx('splash'); fx('splash', a.x, 0, a.z, { s: 1.6 }); } else C.s1 = 1; } const m = V.mp; if (m) { m.t += dt; if ((m.k -= dt) <= 0) { m.k = .5; NTSP.hit(m.x, m.z, 3, 13, .4); } for (const e of W.en) if (!e.dead && !e.big && hyp(e.x - m.x, e.z - m.z) < 3) e.hurtT = Math.max(e.hurtT, .12); if (m.t > 6) V.mp = null; } }
    const r = NTSP.roll(n, h); if (T.s2) { if (h.roll) { const k = h.d.roll.dist * .5 / h.d.roll.time * dt; h.x += h.roll.dx * k; h.z += h.roll.dz * k; } if (r === 2) { fx('gust', h.x, 0, h.z, { s: 1 }); sfx('gust'); NTSP.hit(h.x, h.z, 3.2, 26, 16); } }
    if (T.s3 && C.s3 <= 0 && GM.count() > 12) { C.s3 = 50; sfx('crow'); fx('goldwave', h.x, 0, h.z, { s: 2 }); W.msg = { text: '꼬끼오오!', t: 1.3, good: 1 }; for (const e of [...W.en]) if (!e.dead && !e.big && onScreen(e)) { e.hold = Math.max(e.hold || 0, 1); hitEn(e, 110 * W.mod.pow, e.x - h.x, e.z - h.z, 3, 'hit_s', 'item'); } GM.did.sp = (GM.did.sp || 0) + 1; }
  },
  t5(dt, h, n, T, C) {
    const V = n.C; if (T.s1 && C.s1 <= 0 && h.down <= 0) { C.s1 = 15; const v = hyp(h.vx, h.vz), a = V.jp = { x: h.x, z: h.z, a: v > .6 ? Math.atan2(h.vz, h.vx) : h.an.ft < 0 ? Math.PI : 0, t: 0 }; fx('slam', h.x, 0, h.z, { s: 1.5 }); sfx('heavy'); const c = Math.cos(a.a), s = Math.sin(a.a); for (const e of [...W.en]) { if (e.dead || e.off) continue; const x = e.x - h.x, z = e.z - h.z, k = x * c + z * s, u = -x * s + z * c; if (k < -1 || k > 12 || Math.abs(u) > 1.9 + e.d.r) continue; const q = u < 0 ? -1 : 1; hitEn(e, 62 * W.mod.pow * (e.big ? .6 : 1), -s * q + c * .3, c * q + s * .3, 17, 'hit', 'item'); } GM.did.sp = (GM.did.sp || 0) + 1; } if (V.jp && (V.jp.t += dt) > 1.1) V.jp = null;
    if (V.nj && (V.nj.t += dt) > 2.4) { fx('pop', V.nj.x, .4, V.nj.z, { s: 1.2 }); V.nj = null; }
    if (T.s3 && n.kn >= 40) { n.kn = 0; sfx('bell'); fx('goldwave', h.x, 0, h.z, { s: 1.3 }); for (const e of W.en) if (!e.dead && !e.big && hyp(e.x - h.x, e.z - h.z) < 8) { e.hold = Math.max(e.hold || 0, 3); e.dnT = W.t + 3; cancel(e); } W.msg = { text: '딸랑! 덩실덩실 춤을 춘다', t: 1.3, good: 1 }; GM.did.sp = (GM.did.sp || 0) + 1; } if (T.s3) for (const e of W.en) if (e.dnT > W.t && !e.dead) { e.an.ln = Math.sin(W.t * 11 + e.ph0) * 20; e.y = Math.abs(Math.sin(W.t * 5.5 + e.ph0)) * .35; } else if (e.dnT) { e.dnT = 0; e.y = 0; }
  },
  t6(dt, h, n, T, C) {
    const V = n.C; if (T.s1) { if (C.s1 <= 0 && !V.ye && h.hp < h.mhp) { const [x, z] = GM.spot(4); V.ye = { x, z, t: 0, p: 0 }; C.s1 = 28; fx('buff_on', x, 0, z, { c: [1, .76, .86], s: 1.3 }); sfx('chime'); } const y = V.ye; if (y) { y.t += dt; y.on = hyp(h.x - y.x, h.z - y.z) < 1.9; if (y.on) y.p += dt; if (y.p >= 3) { GM.heal(.5); V.ye = null; fx('heal', h.x, 0, h.z, { own: h }); GM.did.sp = (GM.did.sp || 0) + 1; } else if (y.t > 16) V.ye = null; } }
    const r = NTSP.roll(n, h); if (T.s2) { if (r === 1) V.ml = { x: h.x, z: h.z, a: Math.atan2(h.roll.dz, h.roll.dx), t: 0, H: new Set() }; const m = V.ml; if (m) { m.t += dt; const c = Math.cos(m.a), s = Math.sin(m.a), f = m.t * 15 - 1; if (Math.random() < .5) fx('splash', m.x + c * f, 0, m.z + s * f, { s: .7, dim: 1 }); for (const e of [...W.en]) { if (e.dead || e.off || m.H.has(e)) continue; const x = e.x - m.x, z = e.z - m.z, k = x * c + z * s, u = -x * s + z * c; if (Math.abs(k - f) < 1.3 && Math.abs(u) < 1.9 + e.d.r) { m.H.add(e); hitEn(e, 34 * W.mod.pow * (e.big ? .6 : 1), c, s, 18, 'hit_s', 'item'); } } if (m.t > .8) V.ml = null; if (!r || r === 1) { if (m.t < dt * 1.5) sfx('wave'); } } }
  },
  hurt(h, n) { if (n.t === 't5' && SK.tree.s2 && n.cd.s2 <= 0 && h.down <= 0) { n.cd.s2 = 14; h.inv = Math.max(h.inv, 2.4); h.inT = 2.4; n.C.nj = { x: h.x, z: h.z, t: 0 }; sfx('heavy'); fx('slam', h.x, 0, h.z, { s: 1 }); for (const e of W.en) if (!e.dead && !e.big && hyp(e.x - h.x, e.z - h.z) < 2.6) { e.kx += (e.x - h.x) * 5; e.kz += (e.z - h.z) * 5; } GM.did.sp = (GM.did.sp || 0) + 1; } },
  won(n) { if (n.t === 't6' && SK.tree.s3) { n.C.eye = W.t + 12; fx('goldwave', W.hero.x, 0, W.hero.z, { s: 1.8 }); W.msg = { text: '번쩍! 온 세상이 환하게 보인다', t: 1.8, good: 1 }; GM.did.sp = (GM.did.sp || 0) + 1; } },
  draw(t, h, V) {
    if (V.wn) { const k = clamp(V.wn.t / 2.1, 0, 1); tele({ sh: 4, x: V.wn.x, z: V.wn.z, r: 2.8, hw: .07, a: .8, c: [1, .84, .4] }); tele({ sh: 4, x: V.wn.x, z: V.wn.z, r: 2.8 * (1 - k), hw: .06, a: .9, c: [1, .84, .4] }); put('over', 'bell', V.wn.x, 1.5 + Math.abs(Math.sin(t * 9)) * .16, V.wn.z, 1.5, 1.5, { m: 2, rot: Math.sin(t * 18) * .4 }); lights.push({ x: V.wn.x, z: V.wn.z, r: 4, p: .7, c: [1, .84, .4] }); }
    if (V.mp) { const k = clamp(V.mp.t * 3, 0, 1) * clamp((6 - V.mp.t) * 2, 0, 1); put('under', 'disc', V.mp.x, .03, V.mp.z, 6 * k, 6 * k, { m: 1, c: [.62, .8, 1], a: .55 }); put('under', 'ring', V.mp.x, .04, V.mp.z, 6.2 * k, 6.2 * k, { m: 1, c: [.9, .96, 1], a: .8 }); put('under', 'disc', V.mp.x + .5, .05, V.mp.z - .3, 1.9 * k, 1.9 * k, { m: 1, c: [1, .95, .7], a: .9, add: .4 }); for (let i = 0; i < 2; i++) { const q = (t * .5 + i / 2) % 1; tele({ sh: 4, x: V.mp.x, z: V.mp.z, r: 3 * q * k, hw: .04, a: (1 - q) * .7, c: [.9, .97, 1] }); } lights.push({ x: V.mp.x, z: V.mp.z, r: 6, p: .8 * k, c: [.8, .9, 1] }); }
    if (V.jp) { const k = clamp((1.1 - V.jp.t) * 2, 0, 1), c = Math.cos(V.jp.a), s = Math.sin(V.jp.a); for (let i = 0; i < 9; i++) if (V.jp.t * 26 > i) put('under', 'disc', V.jp.x + c * (i * 1.35 + .6), .03, V.jp.z + s * (i * 1.35 + .6), 2.9, 2.1, { m: 1, rot: -V.jp.a, c: [.93, .8, .55], a: .62 * k }); }
    if (V.nj) { const k = clamp(V.nj.t * 6, 0, 1), y = (1 - k) * 5, a = clamp((2.4 - V.nj.t) * 4, 0, 1); put('over', 'nongj', h.x, y * .6, h.z + .25 - y * .8, 2.5, 2.5, { k: h.z + .3, lit: 1, a: .55 * a }); tele({ sh: 4, x: h.x, z: h.z, r: 1.3, hw: .08, a: .9 * a, c: [1, .84, .46] }); }
    if (V.ye) { const y = V.ye, k = clamp(y.t * 3, 0, 1) * clamp((16 - y.t) * 2, 0, 1); put('under', 'ypad', y.x, .03, y.z, 4.4 * k, 4.4 * k, { m: 1, lit: 1 }); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + t * .3; put('under', 'petal', y.x + Math.cos(a) * 1.5, .05, y.z + Math.sin(a) * 1.5, 1, 1, { m: 1, rot: -a, c: [1, .72, .82], a: .95 * k }); } tele({ sh: 0, x: y.x, z: y.z, r: 1.9, p: y.p / 3, a: y.on ? .6 : .35, c: [1, .6, .74] }); lights.push({ x: y.x, z: y.z, r: 4, p: .7 * k, c: [1, .76, .86] }); }
    if (V.eye > W.t) put('under', 'glow', h.x, .03, h.z, 7, 6, { m: 1, add: 1, c: [1, .9, .6], a: .4 + .1 * Math.sin(t * 6) });
  },
};

// ── 그림 미리 올리기: 그 경에 나올 적과 공격의 그림을 책장이 넘어가는 동안, 또 조금씩 나누어 올린다
const rigArts = id => { const e = DB.enemies[id], R = e && (RIGS[e.rig] || null); if (!R) return []; const out = []; for (const p of R.parts) { const a = p[1], o = p[5] || {}; if (!a) continue; if (o.skin && e.skin !== undefined && R.skins && R.skins.length > 4 && o.skin !== e.skin) continue; if (a === '%') out.push(...Object.values(R.faces || {})); else if (a[0] === '@') out.push((e.skin || '') + a.slice(1)); else out.push(a); } const P = [...(e.pats || []), ...(e.phases || []).flatMap(q => q.pats || [])]; for (const k of P) for (const v of (DB.patterns[k] || { ev: [] }).ev) if (v.art) out.push(...[].concat(v.art)); return [...new Set(out)].filter(n => ARTF[n]); };
const NTWAVE = { tidz: [], hoop: ['hoopn'], duri: [], damp: ['lamp2'], inkf: ['isl', 'splash', 'inkup'], pagw: ['pgsh'] };
function NTART(t, i) { const B = DB.stages[t], P = (GM.nt && GM.nt.t === t && TL.S && TL.S.pages && TL.S.pages[i]) || B.pages.find(p => p.id === NTPG[t] + (i + 1)) || B.pages[Math.min(i, B.pages.length - 1)], as = P.as || {}, E = new Set([...P.mix.flatMap(m => Object.keys(m[1])), ...Object.values(as), ...DB.rule.night.foe[i], ...(i ? DB.rule.night.foe[i - 1] : [])]); return [...new Set([...E].flatMap(k => rigArts(as[k] || k)).concat(NTWAVE[DB.rule.night.raid[i][0]] || [], ['pa_o', 'splash', 'chest', 'beam', 'rune', 'mag']))].filter(n => ARTF[n]); }
{
  const w = (o, k, f) => { const a = o[k]; o[k] = function (...q) { return f.call(this, a, ...q); }; };
  w(SK, 'hit', (f, e, dmg, ...q) => { if (GM.night && GM.nt) { if (e.dnT > W.t) dmg *= 2; if (GM.nt.C.eye > W.t) dmg *= 1.4; } return f.call(SK, e, dmg, ...q); });
  // 대장은 궤 대신 금화와 달판의 점을 준다
  w(GM, 'capDie', (f, e) => { const n = GM.items.length; f.call(GM, e); if (!GM.night) return; GM.items = GM.items.filter((i, k) => k < n || i.k !== 'chest'); if (!GM.caps.some(q => q !== e && !q.dead && !q.gone)) { GM.spill(e.x, e.z, DB.rule.hunt.cap * 1.5); NTSP.won(GM.nt); } });
}
