// 동화책 1편 「해와 달이 된 오누이」의 자료: 떡고개의 적 네 종류, 호랑이(습격, 어머니 옷, 보스), 새 이펙트, 스테이지 t1. ch2.js 다음, lines.js 앞에 불러온다
Object.assign(RIGS, {
  song: { name: '송편', faces: { n: 'f_sp', h: 'f_hurt' }, parts: [['pin', 'sp_n', 'body', 256, 214, { sp: [130, 7, 1.1, .5], pin: 'bot' }], ['body', 'sp_b', 'root', 256, 486, { sp: [160, 9, .45, .25], pin: 'bot' }], ['face', '%', 'body', 256, 350]] },
  gwang: { name: '떡 광주리', faces: { n: 'f_gw', h: 'f_hurt' }, parts: [['footL', 'gw_f', 'root', 196, 440], ['footR', 'gw_f', 'root', 314, 440, { dx: 118 }], ['cakes', 'gw_c', 'body', 256, 226, { sp: [140, 8, .7, .2], pin: 'bot' }], ['body', 'gw_b', 'root', 256, 448, { sp: [180, 11, .35, .12], pin: 'bot' }], ['face', '%', 'body', 256, 340]] },
  kkachi: { name: '종이 까치', faces: { n: 'f_kc', h: 'f_kcH', m: 'f_kcM' }, parts: [['tail', 'kc_t', 'body', 152, 276, { sp: [80, 7, .8, .2] }], ['body', 'kc_b', 'root', 256, 276], ['face', '%', 'body', 314, 244], ['wing', 'kc_w', 'body', 300, 246]] },
  susu: { name: '수숫대', faces: { n: 'f_ss', h: 'f_hurt' }, parts: [['leafB', 'ss_l', 'body', 288, 300, { mir: 1, sp: [90, 7, .9, .5] }], ['leafF', 'ss_l', 'body', 288, 296, { sp: [90, 7, .9, .5] }], ['body', 'ss_b', 'root', 256, 486, { sp: [120, 9, .5, .4], pin: 'bot' }], ['ear', 'ss_h', 'body', 256, 226, { sp: [100, 8, .8, .3], pin: 'bot' }], ['face', '%', 'body', 256, 370, { dy: 20 }]] },
  tiger: { name: '호랑이', skins: ['', 'mom'], faces: { n: 'f_tgN', h: 'f_tgH', s: 'f_tgS', l: 'f_tgL', o: 'f_tgO', w: 'f_tgW', b: 'f_tgB' }, parts: [
    ['tail', 'tg_tail', 'body', 150, 332, { sp: [60, 7, .7, .3], pin: 'bot' }], ['legB2', 'tg_lb', 'root', 190, 350, { dx: 36 }], ['legF2', 'tg_lf', 'root', 298, 350, { dx: -38 }], ['legB', 'tg_lb', 'root', 156, 346], ['body', 'tg_b', 'root', 250, 420, { sp: [200, 13, .2, .06], pin: 'bot' }],
    ['legF', 'tg_lf', 'root', 336, 346], ['dress', 'tg_drs', 'body', 250, 236, { skin: 'mom', sp: [80, 9, .3, .14], pin: 'top' }], ['head', 'tg_h', 'body', 338, 262, { sp: [160, 13, .3, .04], pin: 'bot' }], ['jaw', 'tg_j', 'head', 356, 272], ['face', '%', 'head', 356, 190], ['scarf', 'tg_scf', 'head', 356, 130, { skin: 'mom', sp: [150, 10, .35, .05], pin: 'bot' }]] },
});

Object.assign(DEF.motions, {
  song: {
    idle: M('말랑말랑', 1.4, 1, { body: '0 w1.04 h.96 | .7 w.97 h1.04', pin: '0 r-8 | .35 r8 | .7 r-8 | 1.05 r8' }),
    walk: M('통통 튀기', .6, 1, { root: '0 w1.2 h.78 | .09 w.88 h1.16 | .28 y44 r8 w.95 h1.06 | .47 y4 r-4 w.9 h1.12 | .54 w1.16 h.82', pin: '0 r-20 | .3 r24' }),
    ready: M('웅크리기', .5, 0, { root: '0 | .5 w1.25 h.72' }), atk: M('튀어 오르기', .4, 0, { root: '0 w1.25 h.72 snap | .1 w.84 h1.2 y20 | .4' }),
  },
  gwang: {
    idle: M('들썩들썩', 1.2, 1, { body: '0 r-2 | .6 r2', cakes: '0 y0 | .3 y6 | .6 y0 | .9 y6' }),
    walk: M('뒤뚱뒤뚱', .5, 1, { root: '0 r-7 | .12 y10 | .25 r7 | .37 y10', footL: '0 y0 r-10 | .12 y0 | .25 y22 r20', footR: '0 y22 r20 | .25 y0 r-10 | .37 y0', cakes: '0 r5 y-3 | .12 y9 | .25 r-5 y-3 | .37 y9' }),
    ready: M('몸 부풀리기', .7, 0, { root: '0 | .3 h.86 w1.1 | .45 h.84 w1.12 x-5 | .55 h.84 w1.12 x5 | .7 h.78 w1.16', cakes: '0 | .7 y-14' }),
    atk: M('떡 던지기', .5, 0, { root: '0 h.78 w1.16 snap | .08 h1.18 w.9 y22 | .24 h.96 w1.03 | .5', cakes: '0 y-14 snap | .08 y46 h1.2 | .24 y-4 | .5', footL: '0 | .08 r30 | .24', footR: '0 | .08 r-30 | .24' }),
  },
  kkachi: {
    idle: M('떠 있기', .5, 1, { root: '0 y90 | .25 y104', wing: '0 r-30 h1.1 | .12 r52 h.7 | .25 r-30 h1.1 | .37 r52 h.7', tail: '0 r-5 | .25 r6' }),
    walk: M('파닥파닥', .4, 1, { root: '0 y90 r5 | .2 y108 r3', wing: '0 r-40 h1.14 | .1 r60 h.66 | .2 r-40 h1.14 | .3 r60 h.66', tail: '0 r-8 | .2 r8' }),
    ready: M('높이 오르기', .7, 0, { root: '0 y92 | .7 y168 r-26 x-20', wing: '0 | .15 r50 | .3 r-46 | .45 r50 | .7 r-56 h1.2', tail: '0 | .7 r20' }),
    atk: M('내리꽂기', .45, 0, { root: '0 y168 r-26 snap | .1 y40 r26 w1.14 h.9 | .28 y46 r10 | .45 y84', wing: '0 r-56 h1.2 snap | .08 r-80 h.8 | .28 r-70 h.8 | .45 r-30', tail: '0 r20 | .1 r-14 | .45' }),
  },
  susu: {
    idle: M('바람에 흔들', 2, 1, { body: '0 r-3 | 1 r3', ear: '0 r-5 | 1 r5' }),
    walk: M('껑충껑충', .7, 1, { root: '0 h.94 w1.04 | .1 h1.06 w.96 | .32 y34 r5 | .52 y2 h1.05 | .6 h.92 w1.05', ear: '0 r14 | .32 r-14', leafF: '0 r14 | .32 r-26', leafB: '0 r-14 | .32 r26' }),
    ready: M('뒤로 젖히기', .8, 0, { root: '0 | .8 h.94 w1.03', body: '0 | .3 r-12 | .8 r-25', ear: '0 | .8 r-26', leafF: '0 | .8 r-40', leafB: '0 | .8 r40' }),
    atk: M('이삭 휘두르기', .7, 0, { root: '0 h.94 snap | .08 h1.04 w.97 x12 | .7', body: '0 r-25 snap | .09 r44 | .26 r36 | .7', ear: '0 r-26 snap | .1 r46 | .26 r24 | .45 r-8 | .7', leafF: '0 r-40 | .1 r40 | .7', leafB: '0 r40 | .1 r-40 | .7' }),
  },
  tiger: {
    idle: M('숨 고르기', 1.8, 1, { root: '0 | .9 h1.02 w.99', body: '0 | .9 y3', head: '0 r-1 | .9 r2 y5', tail: '0 r-8 | .45 r7 | .9 r-6 | 1.35 r10', jaw: '0 h0' }),
    walk: M('어슬렁어슬렁', .8, 1, { root: '0 y0 | .2 y9 | .4 y0 | .6 y9', legB: '0 r22 | .4 r-22', legB2: '0 r-22 | .4 r22', legF: '0 r-22 | .4 r22', legF2: '0 r22 | .4 r-22', head: '0 r-3 y3 | .4 r3 y-3', body: '0 r-1.5 | .4 r1.5', tail: '0 r12 | .4 r-14', jaw: '0 h0' }, { ev: [{ t: .02, fx: 'step_big' }, { t: .42, fx: 'step_big' }] }),
    ready: M('몸 낮추기', .8, 0, { root: '0 | .3 h.88 w1.05 x-10 | .8 h.82 w1.09 x-24', head: '0 | .8 r9 y-14 x-8', tail: '0 | .28 r22 | .54 r-16 | .8 r26', legB: '0 | .8 r16', legB2: '0 | .8 r10', legF: '0 | .8 r-14', legF2: '0 | .8 r-8', jaw: '0 h0' }),
    atk: M('앞발 후리기', .62, 0, { root: '0 h.82 w1.09 x-24 snap | .08 h1.08 w.96 x26 y12 r-7 | .26 x14 r2 | .62', legF: '0 r-14 | .05 r-104 y26 | .14 r34 x24 y6 | .32 r18 | .62', legF2: '0 r-8 | .08 r16 | .62', legB: '0 r16 | .08 r28 | .62', head: '0 r9 y-14 | .08 r-9 y12 | .62', jaw: '0 h0 | .06 h1.25 | .42 h.9 | .62 h0', tail: '0 r26 | .1 r-34 | .62' }),
    dash: M('덮쳐 달리기', .44, 1, { root: '0 y26 r-9 w1.16 h.92 | .22 y40 r-4 w1.18 h.9', legF: '0 r-66 | .22 r-40', legF2: '0 r-54 | .22 r-28', legB: '0 r62 | .22 r34', legB2: '0 r50 | .22 r24', head: '0 r8 | .22 r3', jaw: '0 h1.15', tail: '0 r32 | .22 r44' }),
    jump_r: M('도약 준비', .8, 0, { root: '0 | .5 h.76 w1.14 | .8 h.7 w1.18', head: '0 | .8 r-8 y-18', tail: '0 | .4 r30 | .8 r-20', legB: '0 | .8 r18', legF: '0 | .8 r-18', jaw: '0 h0' }),
    jump: M('솟구치기', 1, 0, { root: '0 r-20 w.94 h1.12 | .45 r2 w1.05 | 1 r22 w1.02', legF: '0 r-60 | .5 r-80 | 1 r-20', legF2: '0 r-48 | .5 r-66 | 1 r-10', legB: '0 r50 | .5 r26 | 1 r-20', legB2: '0 r40 | .5 r16 | 1 r-26', jaw: '0 h.5 | .6 h1.2', tail: '0 r-30 | 1 r36' }),
    land: M('착지', .5, 0, { root: '0 h.62 w1.24 out | .16 h1.08 w.95 | .3 h.97 | .5', head: '0 r14 y-20 | .2 y6 | .5', tail: '0 r-42 | .3 r12 | .5', legF: '0 r-24 | .2', legB: '0 r24 | .2', jaw: '0 h0' }),
    tail: M('꼬리 휘돌리기', .74, 0, { root: '0 w1 snap | .14 w-1.06 h.96 | .3 w1.06 y8 | .46 w-1 | .74 w1', tail: '0 r26 | .1 r-64 | .28 r58 | .46 r-50 | .74', head: '0 r-6 | .4 r8 | .74', jaw: '0 h.7 | .5 h0' }),
    roar: M('어흥', 1.4, 0, { root: '0 | .35 h.9 w1.06 x-14 | .5 h1.08 w1 x12 | .62 x8 | .7 x15 | .8 x8 | .9 x15 | 1.4', head: '0 | .35 r14 y-16 | .5 r-17 y18 | .98 r-14 y14 | 1.4', jaw: '0 h0 | .35 h.2 | .5 h1.75 w1.16 | 1 h1.55 w1.1 | 1.4 h0', tail: '0 | .5 r-38 | 1 r-26 | 1.4', legF: '0 | .5 r-12 | 1.4', legB: '0 | .5 r14 | 1.4' }),
    count: M('노려보기', 2, 0, { root: '0 | 2 h.94', jaw: '0 h0' }), watch: M('번쩍', .5, 0, { root: '0 h1.08 | .5', jaw: '0 h1 | .5 h0' }),
    stun: M('어질어질', 1.2, 1, { root: '0 h.86 w1.05 r-2 | .6 h.88 w1.04 r3', head: '0 r-15 y-16 | .6 r15 y-16', jaw: '0 h.5 | .6 h.75', tail: '0 r-4 | .6 r12', legF: '0 r-28', legF2: '0 r-14', legB: '0 r26', legB2: '0 r14' }),
    eat: M('떡 먹기', .5, 1, { root: '0 h.95 | .25 h.98', head: '0 r16 y-36 x6 | .25 r21 y-46 x6', jaw: '0 h.95 | .12 h.1 | .25 h.95 | .37 h.1', tail: '0 r-16 | .25 r18', legF: '0 r-10' }),
    climb: M('줄 타기', .44, 1, { root: '0 r-76 y20 | .22 r-82 y34', legF: '0 r-50 | .22 r-10', legF2: '0 r-6 | .22 r-48', legB: '0 r26 | .22 r-14', legB2: '0 r-12 | .22 r24', jaw: '0 h0', tail: '0 r-20 | .22 r10' }),
    fall: M('거꾸로 떨어지기', .4, 1, { root: '0 r162 y60 | .2 r198 y60', legF: '0 r-40 | .2 r30', legF2: '0 r30 | .2 r-40', legB: '0 r36 | .2 r-30', legB2: '0 r-30 | .2 r36', jaw: '0 h1.5', tail: '0 r-40 | .2 r30' }),
    die: M('두 손 두 발', 2, 0, { root: '0 | .14 x9 | .28 x-9 | .42 x7 | .56 x-7 | .8 h1.05 | 1.15 h.8 w1.12 | 2 h.76 w1.15', head: '0 | .3 r-13 | .7 r11 y8 | 1.2 r18 y-52 | 2 r20 y-58', jaw: '0 h1.2 | .9 h.6 | 1.3 h0', legF: '0 | .8 | 1.15 r-62 y-28 | 2 r-66 y-32', legF2: '0 | .8 | 1.15 r-54 y-26 | 2 r-58 y-30', legB: '0 | .8 | 1.15 r40 y-24 | 2 r44 y-26', tail: '0 r-20 | .8 r30 | 1.3 r-46 | 2 r-50' }),
  },
});

const TTK = ['#fffaf0', '#e8cfae'], INKP = ['#8a6cd0', '#2f2352']; Object.assign(DEF.vfx, {
  crumbs: X('처치', '떡고물이 흩날림', .6, { name: '떡 조각', art: 'puff', cnt: 5, ring: 1, life: .4, lifeR: .3, y: .5, sp: 2.4, vy: 2, g: 5, s0: .7, s1: 1.2, c0: '#f3ffe4', c1: '#b9dca4', a: .85, dis: .5 }, { name: '고물', art: 'bit', cnt: 7, life: .5, lifeR: .3, y: .5, sp: 3.6, vy: 4.4, g: 14, s0: .26, s1: .12, sR: .4, rotR: 180, c0: '#ffe9b0', c1: '#c9984e' }),
  basket: X('처치', '광주리가 터짐', .8, { name: '대나무 조각', art: 'streak', cnt: 11, ring: 1, life: .65, lifeR: .3, y: .7, sp: 5, spR: .5, vy: 4.4, g: 13, s0: .8, s1: .5, asp: .22, rotR: 180, spin: 520, c0: '#f0c98a', c1: '#a8703a' }, { name: '쏟아진 떡', art: 'ttk', cnt: 4, life: .8, lifeR: .2, y: .8, sp: 3, vy: 5, g: 14, s0: .55, s1: .45, rotR: 120, spin: 240 }, { name: '번쩍', art: 'star', life: .16, y: .6, s0: .8, s1: 2.6, rotR: 45, c0: '#ffffff', c1: '#ffd38a', add: 1 }),
  paperrip: X('처치', '종이가 찢김', .8, { name: '종잇조각', art: 'scrap', cnt: 10, ring: 1, life: .8, lifeR: .3, y: .9, sp: 3.4, spR: .5, vy: 3, g: 5, drag: 2, s0: .42, s1: .26, sR: .5, rotR: 180, spin: 420, c0: '#ffffff', c1: '#8fb0f0' }, { name: '번쩍', art: 'star', life: .15, y: .9, s0: .6, s1: 2, rotR: 45, c0: '#ffffff', c1: '#9db8ff', add: 1 }),
  grains: X('처치', '낱알이 쏟아짐', .8, { name: '낱알', art: 'orb', cnt: 16, ring: 1, life: .7, lifeR: .3, y: 1.2, sp: 4, spR: .6, vy: 5, g: 15, s0: .22, s1: .16, sR: .4, c0: '#e08a5a', c1: '#8a4034' }, { name: '잎', art: 'leaf', cnt: 4, life: .8, y: .8, sp: 2.4, vy: 3, g: 5, drag: 1.5, s0: .6, s1: .4, rotR: 180, spin: 200, c0: '#c8e08a', c1: '#6f9448' }),
  clawhit: X('보스', '발톱 자국', .5, { name: '발톱', art: 'claw', pos: 'ground', y: .1, turn: 1, fwd: .6, life: .24, s0: 2, s1: 5.4, c0: '#fffdf4', c1: '#ffb45a', add: 1 }, { name: '흙먼지', art: 'puff', cnt: 7, ring: 1, life: .5, lifeR: .3, y: .2, sp: 4, vy: 1.4, drag: 2, s0: .7, s1: 1.6, c0: '#f2dcc0', c1: '#b8917a', a: .7, dis: .5 }, { name: '흔들림', kind: 'shake', p: .24 }),
  inkfix: X('기믹', '잉크가 걷힘', 1.3, { name: '걷히는 잉크', art: 'blot', pos: 'ground', y: .05, life: .8, s0: 7, s1: 1, c0: INKP[0], c1: INKP[1], a: .8 }, { name: '금빛 글자', art: 'spark', cnt: 22, every: .02, life: 1, lifeR: .4, y: .4, r: 2.4, sp: .6, vy: 3.2, s0: .34, s1: .1, sR: .5, c0: '#fff6d0', c1: '#ffc858', add: 1 }, { name: '물결', art: 'wave', pos: 'ground', y: .07, life: .6, s0: 1, s1: 11, c0: '#fff6d8', c1: '#ffcf6a', a: .8, add: 1 }, { name: '흔들림', kind: 'shake', p: .22 }),
  inkin: X('기믹', '잉크가 번짐', 1, { name: '번지는 잉크', art: 'blot', pos: 'ground', y: .05, life: 1, s0: .6, s1: 7, sz: 'out', c0: INKP[0], c1: INKP[1], a: .75, fo: .6 }, { name: '튀는 잉크', art: 'orb', cnt: 12, ring: 1, life: .6, y: .4, sp: 4, vy: 4, g: 13, s0: .4, s1: .14, sR: .5, c0: INKP[0], c1: INKP[1] }),
  ropesnap: X('기믹', '썩은 줄이 끊어짐', .9, { name: '실오라기', art: 'streak', cnt: 18, life: .8, lifeR: .3, y: 4, r: .5, sp: 3, spR: .6, vy: 2, g: 9, s0: .9, s1: .5, asp: .14, rotR: 180, spin: 500, c0: '#c9bc9a', c1: '#6f6452' }, { name: '번쩍', art: 'star', life: .2, y: 4, s0: 1, s1: 4, rotR: 45, c0: '#ffffff', c1: '#ffe2a0', add: 1 }),
  ttkpop: X('기믹', '떡이 떨어짐', .5, { name: '김', art: 'puff', cnt: 4, life: .5, y: .3, sp: 1, vy: 1.6, s0: .5, s1: 1.2, c0: '#ffffff', c1: '#ffe8d0', a: .6 }, { name: '물결', art: 'wave', pos: 'ground', y: .06, life: .35, s0: .4, s1: 2.6, c0: '#fff6e0', c1: '#ffc87a', a: .8, add: 1 }),
});

Object.assign(DEF.patterns, {
  gw_toss: PT('norm', '떡 던지기', 1.9, { far: 9, cool: 3.4 }, { k: 'mo', t: 0, m: 'ready' }, { k: 'mo', t: .7, m: 'atk' }, { k: 'lob', t: .74, art: 'ttk', n: 1, r: 1.15, air: 1, size: .8, high: 3.6, fx: 'crumbs', leave: 'sticky', leaveT: 3 }),
  kc_dive: PT('norm', '내리꽂기', 1.7, { far: 7, cool: 3 }, { k: 'mo', t: 0, m: 'ready' }, { k: 'dash', t: 0, warn: .75, dist: 6.4, time: .34, hw: .42, fx: 'dash' }, { k: 'mo', t: .74, m: 'atk' }),
  ss_whip: PT('norm', '이삭 휘두르기', 1.9, { far: 2.6, cool: 2.8 }, { k: 'mo', t: 0, m: 'ready' }, { k: 'zone', t: 0, sh: 'line', at: 'self', len: 3.4, hw: .6, warn: .85, act: .12, fx: 'slam', fs: .5 }, { k: 'mo', t: .8, m: 'atk' }),
  tg_pounce: PT('mid', '덮치기', 2.5, { far: 40, cool: .7 }, { k: 'mo', t: 0, m: 'ready' }, { k: 'dash', t: 0, warn: 1.05, dist: 11, time: .6, hw: 1.15, fx: 'dash' }, { k: 'mo', t: 1.04, m: 'dash' }, { k: 'mo', t: 1.7, m: 'land' }),
  mm_hug: PT('mid', '이리 온, 아가', 3.6, { far: 6, cool: .9 }, { k: 'mo', t: 0, m: 'ready' }, { k: 'zone', t: 0, sh: 'cone', at: 'self', r: 5, arc: 120, warn: .95, act: .14, fx: 'clawhit', fs: 1 }, { k: 'mo', t: .9, m: 'atk' }, { k: 'mo', t: 1.55, m: 'ready' }, { k: 'zone', t: 1.55, sh: 'cone', at: 'self', r: 5, arc: 120, warn: .85, act: .14, fx: 'clawhit', fs: 1 }, { k: 'mo', t: 2.35, m: 'atk' }, { k: 'open', t: 2.6, len: 1, mul: 1.4 }),
  mm_ttk: PT('mid', '떡 하나 줄게', 3.4, { far: 14, cool: .9 }, { k: 'mo', t: 0, m: 'jump_r' }, { k: 'mo', t: .7, m: 'atk' }, { k: 'lob', t: .7, art: 'ttk', n: 5, r: 1.35, spread: 4, air: 1.15, size: 1, high: 4.4, fx: 'crumbs', leave: 'sticky', leaveT: 4.5 }, { k: 'open', t: 1.6, len: 1.4, mul: 1.4 }, { k: 'mo', t: 1.6, m: 'idle' }),
  mm_door: PT('mid', '[기믹] 엄마다, 문 열어 다오', 3.6, { far: 9, cool: 1.1 }, { k: 'say', t: 0, text: '“엄마다. 손 좀 만져 보렴.”' }, { k: 'mo', t: 0, m: 'count' }, { k: 'gim', t: .1, g: 'counter', lead: 1.15, len: .7, r: 4.4, stun: 3.6, mul: 2, fx: 'counter' }, { k: 'zone', t: 2, sh: 'circle', at: 'self', r: 4.4, warn: .8, act: .14, fx: 'clawhit', fs: 1.2 }, { k: 'mo', t: 2.7, m: 'tail' }),
  k_claw: PT('boss', '세 번 할퀴기', 4.6, { far: 8, cool: .9 }, { k: 'mo', t: 0, m: 'ready' }, { k: 'zone', t: 0, sh: 'cone', at: 'self', r: 6.6, arc: 90, warn: .95, act: .14, fx: 'clawhit', fs: 1.25 }, { k: 'mo', t: .9, m: 'atk' }, { k: 'mo', t: 1.4, m: 'ready' }, { k: 'zone', t: 1.4, sh: 'cone', at: 'self', r: 6.6, arc: 90, warn: .8, act: .14, fx: 'clawhit', fs: 1.25 }, { k: 'mo', t: 2.15, m: 'atk' }, { k: 'mo', t: 2.6, m: 'jump_r' }, { k: 'zone', t: 2.6, sh: 'cone', at: 'self', r: 7.4, arc: 170, warn: .95, act: .14, fx: 'clawhit', fs: 1.6 }, { k: 'mo', t: 3.5, m: 'atk' }, { k: 'open', t: 3.7, len: 1.4, mul: 1.5 }),
  k_leap: PT('boss', '높이 뛰어 덮치기', 4.6, { far: 30, cool: .9 }, { k: 'mo', t: 0, m: 'jump_r' }, { k: 'jump', t: .8, air: 1.2, high: 8, r: 3, fx: 'slam', fs: 1.25 }, { k: 'zone', t: 2.02, sh: 'ring', at: 'self', r: 9, hw: .42, warn: .02, act: 1.3, fx: '' }, { k: 'open', t: 2.5, len: 1.6, mul: 1.5 }),
  k_tail: PT('boss', '꼬리 휘돌리기', 3.8, { far: 8, cool: .9 }, { k: 'mo', t: 0, m: 'ready' }, { k: 'zone', t: 0, sh: 'circle', at: 'self', r: 4.4, warn: 1, act: .14, fx: 'swipe', fs: 1.7 }, { k: 'mo', t: .95, m: 'tail' }, { k: 'zone', t: 1.5, sh: 'donut', at: 'self', r: 9, r2: 4.2, warn: 1, act: .14, fx: 'slam', fs: 1.2 }, { k: 'mo', t: 2.4, m: 'tail' }, { k: 'open', t: 2.7, len: 1.1, mul: 1.4 }),
  k_run: PT('boss', '세 고개 달리기', 5.6, { far: 30, cool: 1 }, { k: 'mo', t: 0, m: 'ready' }, { k: 'dash', t: 0, warn: .95, dist: 13, time: .62, hw: 1.5, fx: 'dash' }, { k: 'mo', t: .94, m: 'dash' }, { k: 'mo', t: 1.62, m: 'ready' }, { k: 'dash', t: 1.65, warn: .8, dist: 13, time: .6, hw: 1.5, fx: 'dash' }, { k: 'mo', t: 2.44, m: 'dash' }, { k: 'mo', t: 3.12, m: 'ready' }, { k: 'dash', t: 3.15, warn: .8, dist: 13, time: .6, hw: 1.5, fx: 'dash' }, { k: 'mo', t: 3.94, m: 'dash' }, { k: 'mo', t: 4.56, m: 'land' }, { k: 'open', t: 4.6, len: 1.4, mul: 1.5 }),
  k_roar: PT('boss', '[기믹] 산이 울리는 울음', 6, { far: 40, cool: 1.2 }, { k: 'say', t: 0, text: '튼튼한 동아줄을 잡자!' }, { k: 'mo', t: 0, m: 'jump_r' }, { k: 'fx', t: .2, fx: 'charge', s: 1.6 }, { k: 'zone', t: .3, sh: 'safe', at: 'rand', rope: 1, n: 1, r: 2.6, spread: 5, warn: 3.5, act: .26, fx: 'slam', fs: 1 }, { k: 'mo', t: 3.3, m: 'roar' }, { k: 'fx', t: 3.8, fx: 'roar', s: 1.6 }, { k: 'shake', t: 3.8, p: .6 }, { k: 'open', t: 4.1, len: 2, mul: 1.5 }),
  k_rain: PT('boss', '떡 비', 4.4, { far: 30, cool: 1 }, { k: 'mo', t: 0, m: 'jump_r' }, { k: 'mo', t: .7, m: 'roar' }, { k: 'lob', t: .8, art: 'ttk', n: 6, r: 1.5, spread: 5.5, air: 1.25, size: 1.1, high: 6, fx: 'crumbs', leave: 'sticky', leaveT: 4 }, { k: 'lob', t: 1.9, art: 'ttk', n: 5, r: 1.5, spread: 4.5, air: 1.2, size: 1.1, high: 6, fx: 'crumbs', leave: 'sticky', leaveT: 4 }, { k: 'open', t: 3, len: 1.2, mul: 1.4 }),
});

Object.assign(DEF.enemies, {
  song: { name: '심술 송편', grade: 'norm', rig: 'song', size: 1.12, hue: 0, hues: [0, 0, -58, -128], hp: 20, dmg: 1, speed: 1.6, r: .43, wt: 1, ai: 'chase', touch: 1, pats: [], die: 'fly', dieFx: 'crumbs' },
  gwang: { name: '떡 광주리', grade: 'norm', rig: 'gwang', size: 1.5, hue: 0, hp: 30, dmg: 1, speed: 1.5, r: .5, wt: 1.4, ai: 'keep', keep: 5.6, touch: 1, pats: ['gw_toss'], die: 'fly', dieFx: 'basket' },
  kkachi: { name: '종이 까치', grade: 'norm', rig: 'kkachi', size: 1.5, hue: 0, hp: 22, dmg: 1, speed: 2.1, r: .42, wt: .7, ai: 'keep', keep: 4.6, touch: 0, pats: ['kc_dive'], die: 'fly', dieFx: 'paperrip' },
  susu: { name: '키다리 수숫대', grade: 'norm', rig: 'susu', size: 2.1, hue: 0, hp: 46, dmg: 1, speed: 1.35, r: .5, wt: 1.9, ai: 'chase', touch: 1, pats: ['ss_whip'], die: 'fly', dieFx: 'grains' },
  tiger: { name: '배고픈 호랑이', grade: 'mid', rig: 'tiger', flk: .36, size: 4.6, hue: 0, hp: 12000, dmg: 1, speed: 2.2, r: 1.3, wt: 20, ai: 'chase', touch: 1, phases: [{ hp: 1, mode: 'order', pats: ['tg_pounce'] }], die: 'boss', dieFx: 'boss_die' },
  tgmom: { name: '어머니 옷을 입은 호랑이', grade: 'mid', rig: 'tiger', flk: .36, skin: 'mom', size: 4.8, hue: 0, hp: 3000, dmg: 1, speed: 1.8, r: 1.3, wt: 14, ai: 'chase', touch: 1, phases: [{ hp: 1, mode: 'order', pats: ['mm_hug', 'mm_ttk', 'mm_door'] }], die: 'boss', dieFx: 'boss_die' },
  tgking: { name: '떡고개 호랑이', grade: 'boss', rig: 'tiger', flk: .36, size: 6.6, hue: 0, hp: 44000, dmg: 1, speed: 1.9, r: 1.8, wt: 60, ai: 'chase', touch: 1, phases: [{ hp: 1, mode: 'order', pats: ['k_leap', 'k_claw', 'k_leap', 'k_tail'] }, { hp: .68, mode: 'order', pats: ['k_roar', 'k_leap', 'k_run', 'k_claw', 'k_leap'] }, { hp: .34, mode: 'order', pats: ['k_roar', 'k_run', 'k_leap', 'k_rain', 'k_leap', 'k_tail'] }], die: 'boss', dieFx: 'boss_die' },
});
Object.assign(ETYPE, { song: { hp: 1, xp: 1 }, gwang: { hp: 1.5, xp: 2.2 }, kkachi: { hp: 1.05, xp: 2 }, susu: { hp: 2.2, xp: 3 } });

// 이야기 순서: raid 첫 습격, mid 어머니 옷, tree 나무 지키기, time 보스
DEF.stages.t1 = { name: '해와 달이 된 오누이', place: '떡고개', tale: 'sun', land: 'pass', form: 'child', base: 'song', open: 9, adds: { id: 'song', cap: 4, gap: 4.4, n: 1 }, time: 150, rate: [74, 340], hp: [10, 46], spd: [.82, 1.3], xp: 4.4, max: 190, amb: '#dcb6a6', raid: 25, mid: { id: 'tgmom', t: 80, hp: 3000 }, tree: 112, boss: { ids: ['tgking'], hp: 44000 }, tempo: .76, ease: .8, mix: [[0, { song: 1 }], [34, { song: 6, gwang: 1 }], [58, { song: 6, gwang: 1, kkachi: .9 }], [95, { song: 6, gwang: 1.2, kkachi: 1, susu: .9 }]] };
Object.assign(BOSSAY, { tiger: '떡 하나 주면 안 잡아먹지!', tgmom: '얘들아, 엄마 왔다. 문 열어 다오.', tgking: '어흥! 나도 하늘에 올라갈 테다!' });
Object.assign(TIP, { t1: '호랑이가 뛰어오르면 너덜너덜한 썩은 줄 곁에 있다가 비키자. 호랑이가 줄을 타다 떨어진다.' });
DB = clone(DEF);
