// 2장 '달 없는 연못'의 자료: 적 네 종류, 중간 보스 물동이와 강화판, 두꺼비의 새 기믹, 넷째·다섯째 밤
Object.assign(RIGS, {
  tad: { name: '물방울 올챙이', faces: { n: 'f_tad', h: 'f_hurt' }, parts: [['tail', 'tad_t', 'body', 168, 372, { sp: [70, 6, 1.3, .9] }], ['body', 'tad_b', 'root', 256, 482, { sp: [150, 9, .5, .3], pin: 'bot' }], ['face', '%', 'body', 256, 320, { dy: 24 }]] },
  leafy: { name: '연잎 우산', skins: ['u', ''], faces: { n: 'f_leafy', h: 'f_leafyH' }, parts: [['body', 'lf_b', 'root', 256, 486], ['face', '%', 'body', 256, 330], ['umb', 'lf_u', 'body', 256, 306, { skin: 'u', sp: [110, 8, .7, .1], pin: 'bot' }]] },
  finch: { name: '백자 물총새', faces: { n: 'f_finch', h: 'f_finchH' }, parts: [['tail', 'kf_t', 'body', 148, 300, { sp: [80, 7, .8, .2] }], ['body', 'kf_b', 'root', 256, 300], ['face', '%', 'body', 256, 200], ['wing', 'kf_w', 'body', 296, 250]] },
  pot: { name: '물동이', skins: ['', 'king'], parts: [['armL', 'pot_arm', 'body', 112, 246, { sp: [120, 9, .3, .1] }], ['armR', 'pot_arm', 'body', 400, 246, { mir: 1, sp: [120, 9, .3, .1] }], ['legL', 'pot_leg', 'root', 186, 440], ['legR', 'pot_leg', 'root', 326, 440, { mir: 1 }], ['body', 'pot_b', 'root', 256, 478, { sp: [210, 13, .22, .06], pin: 'bot' }], ['rim', 'pot_rim', 'body', 256, 120], ['wat', 'pot_w', 'body', 256, 112, { sp: [120, 6, 1.3, .6], pin: 'bot' }], ['crown', 'pot_king', 'body', 256, 92, { skin: 'king', sp: [90, 8, .7, .1], pin: 'bot' }], ['face', 'pot_face', 'body', 256, 242], ['mouth', 'pot_m', 'body', 256, 330]] },
});

Object.assign(DEF.motions, {
  tad: {
    idle: M('말랑말랑', 1.3, 1, { body: '0 w1.05 h.95 | .65 w.96 h1.05', tail: '0 r-10 | .33 r12 | .65 r-10 | .98 r12' }),
    walk: M('퐁퐁 뛰기', .56, 1, { root: '0 w1.22 h.76 | .08 w.86 h1.18 | .26 y42 r6 w.95 h1.06 | .44 y4 r-3 w.9 h1.12 | .5 w1.16 h.82', tail: '0 r-22 | .28 r26' }),
    ready: M('웅크리기', .5, 0, { root: '0 | .5 w1.25 h.72' }), atk: M('튀기', .4, 0, { root: '0 w1.25 h.72 snap | .1 w.84 h1.2 y20 | .4' }),
  },
  leafy: {
    idle: M('갸웃', 2, 1, { root: '0 r-2 | 1 r2', umb: '0 r-5 | 1 r5', body: '0 h1 | 1 h.97 w1.03' }),
    walk: M('총총걸음', .52, 1, { root: '0 r-6 | .13 y12 | .26 r6 | .39 y12', umb: '0 r5 y-3 | .26 r-5 y-3 | .13 y4 | .39 y4' }),
    ready: M('우산 움츠리기', .7, 0, { root: '0 | .7 h.9 w1.08', umb: '0 | .3 w.72 h1.16 y-6 | .42 w.68 h1.18 r-4 | .54 w.7 h1.17 r4 | .7 w.6 h1.24 y-10' }),
    atk: M('우산 휘돌리기', .6, 0, { root: '0 h.9 w1.08 snap | .08 h1.12 w.94 y8 | .6', umb: '0 w.6 h1.24 y-10 snap | .07 w1.32 h.84 y6 | .15 w-1.28 h.88 | .24 w1.24 h.9 | .33 w-1.16 h.94 | .43 w1.1 | .6' }),
  },
  finch: {
    idle: M('떠 있기', .5, 1, { root: '0 y66 | .25 y80', wing: '0 r-34 h1.1 | .12 r38 h.8 | .25 r-34 h1.1 | .37 r38 h.8', tail: '0 r-5 | .25 r6' }),
    walk: M('파닥파닥', .42, 1, { root: '0 y66 r7 | .21 y84 r5', wing: '0 r-44 h1.14 | .1 r46 h.74 | .21 r-44 h1.14 | .31 r46 h.74', tail: '0 r-8 | .21 r8' }),
    ready: M('물 머금기', .6, 0, { root: '0 y72 | .25 y92 r-16 x-14 | .6 y98 r-22 x-20 w1.08', wing: '0 | .3 r-50 h1.16 | .42 r-42 | .5 r-52 | .6 r-56 h1.2', tail: '0 | .6 r18' }),
    atk: M('물총 쏘기', .42, 0, { root: '0 y98 r-22 x-20 w1.08 snap | .08 y66 r20 x26 w.94 h1.06 | .24 y70 r8 | .42 y70', wing: '0 r-56 h1.2 snap | .08 r50 h.7 | .24 r-20 | .42 r-34' }),
  },
  pot: {
    idle: M('출렁출렁', 2, 1, { root: '0 | 1 w1.015 h.985', wat: '0 w1 h1 | .5 w1.06 h1.2 r4 | 1 w1 h.94 | 1.5 w1.06 h1.18 r-4', armL: '0 | 1 r7', armR: '0 | 1 r-7', face: '0 | 1 y-3', mouth: '0 | 1 y-4 h.96', crown: '0 r-2 | 1 r2 y4' }),
    walk: M('뒤뚱뒤뚱', .9, 1, { root: '0 r-6 | .22 y14 r-1 | .45 r6 | .67 y14 r1', legL: '0 | .22 y-6 | .45 y22 r-16 | .67 y-6', legR: '0 y22 r16 | .22 y-6 | .45 | .67 y-6', armL: '0 r-14 | .45 r14', armR: '0 r-14 | .45 r14', wat: '0 r9 h1.1 | .45 r-9 h1.1' }, { ev: [{ t: .02, fx: 'step_big' }, { t: .47, fx: 'step_big' }] }),
    ready: M('볼 부풀리기', .9, 0, { root: '0 | .4 h1.06 r-5 | .9 h1.09 w1.05 r-9', body: '0 | .9 w1.12 h1.04', mouth: '0 | .5 h.7 w.8 | .9 h.6 w.66', face: '0 | .9 h.82 y6', armL: '0 | .9 r-26', armR: '0 | .9 r26' }),
    atk: M('뿜어내기', .8, 0, { root: '0 h1.09 w1.05 r-9 snap | .09 h.92 w1.07 r12 x16 | .3 r8 x12 | .8', body: '0 w1.12 h1.04 | .09 w.92 | .8', mouth: '0 h.6 w.66 snap | .08 h1.5 w1.12 | .35 h1.4 w1.08 | .8', face: '0 h.82 | .08 h1.15 | .8', wat: '0 | .1 h1.5 | .4 h.8 | .8', armL: '0 r-26 | .1 r34 | .8', armR: '0 r26 | .1 r-34 | .8' }),
    suck: M('들이켜기', .5, 1, { root: '0 r-3 h1.04 x-3 | .25 r-4 h1.07 x3', body: '0 w1.05 | .25 w1.1', mouth: '0 h1.7 w1.16 | .25 h1.86 w1.2', face: '0 h.6 y8 | .25 h.55 y9', armL: '0 r30 | .25 r38', armR: '0 r-30 | .25 r-38', wat: '0 r8 h1.2 | .25 r-8 h1.3' }),
    roll: M('데굴데굴', .42, 1, { root: '0 r0 y-6 w1.04 | .21 r180 y120 | .42 r360 y-6', legL: '0 y30', legR: '0 y30', armL: '0 r40 w.7', armR: '0 r-40 w.7' }),
    roar: M('물보라 호령', 1.3, 0, { root: '0 | .3 h.88 w1.1 | .48 h1.1 w.97 y6 | .6 x4 | .7 x-4 | .8 x4 | .9 x-4 h1.06 | 1.3', mouth: '0 | .3 h.6 | .48 h1.8 w1.1 | 1 h1.7 w1.1 | 1.3', wat: '0 | .48 h1.9 w1.1 | .8 h1.5 | 1.3', armL: '0 | .3 r-20 | .48 r80 | 1 r70 | 1.3', armR: '0 | .3 r20 | .48 r-80 | 1 r-70 | 1.3', crown: '0 | .48 y30 | 1 y20 | 1.3' }),
    stun: M('사레들림', 1.1, 1, { root: '0 r-6 h.94 | .55 r6 h.94', face: '0 h.5 x-4 | .55 h.6 x4', mouth: '0 h1.3 x-4 | .55 h1.1 x4', wat: '0 r14 h.7 | .55 r-14 h.7', armL: '0 r20 | .55 r-4', armR: '0 r4 | .55 r-20', crown: '0 r-10 | .55 r10' }),
    die: M('깨어짐', 1.8, 0, { root: '0 | .15 x8 | .3 x-8 | .45 x8 | .6 x-8 | .75 x7 | .9 x-6 h1.05 | 1.3 h.86 w1.1 r-6 | 1.8 h.7 w1.2 r-12', mouth: '0 | .5 h1.8 | 1.8 h.8', wat: '0 | .6 h2 | 1.2 h.4 | 1.8 h.1', face: '0 | .5 h1.2 | 1.4 h.3', crown: '0 | .9 y24 r-8 | 1.8 y-30 r-30' }),
  },
});

const WCOL = ['#e6fbff', '#58b8dc']; Object.assign(DEF.vfx, {
  bluedrip: X('처치', '물방울이 터짐', .6, { name: '물보라', art: 'splash', pos: 'ground', y: .06, life: .4, s0: .6, s1: 2.2, rotR: 180, c0: WCOL[0], c1: WCOL[1], a: .85, dis: .6 }, { name: '방울', art: 'drop', cnt: 7, life: .5, lifeR: .3, sp: 3.4, vy: 4.6, g: 14, s0: .3, s1: .12, sR: .4 }),
  leafpop: X('처치', '연잎이 찢김', .7, { name: '잎 조각', art: 'petal', cnt: 9, ring: 1, life: .7, lifeR: .3, y: .6, sp: 4, spR: .5, vy: 3.4, g: 8, drag: 2, s0: .42, s1: .22, rotR: 180, spin: 320, c0: '#a8e88a', c1: '#3f8a62' }, { name: '물결', art: 'wave', pos: 'ground', y: .08, life: .3, s0: .4, s1: 2.4, c0: '#dcffc8', c1: '#6fc07a', a: .7, add: 1 }),
  porcelain: X('처치', '도자기가 깨짐', .7, { name: '흰 조각', art: 'shard2', cnt: 11, ring: 1, life: .6, lifeR: .3, y: .5, sp: 5, spR: .5, vy: 4, g: 14, s0: .42, s1: .2, rotR: 180, spin: 480, c0: '#ffffff', c1: '#c8d6f4' }, { name: '번쩍', art: 'star', life: .16, y: .5, s0: .8, s1: 2.6, rotR: 45, c0: '#ffffff', c1: '#9db8ff', add: 1 }),
  tink: X('타격', '우산에 막힘', .26, { name: '물결', art: 'wave', life: .2, s0: .5, s1: 1.8, c0: '#e8ffd8', c1: '#7fd08a', a: .8, add: 1 }, { name: '튀는 물', art: 'drop', cnt: 3, life: .3, dir: 'fwd', arc: 120, sp: 4, vy: 2.4, g: 12, s0: .2, s1: .08 }),
  gulp: X('기믹', '꿀꺽', .5, { name: '빨려드는 물', art: 'drop', cnt: 8, dir: 'in', life: .34, y: .6, r: 1.6, sp: 5, s0: .4, s1: .1 }, { name: '고리', art: 'wave', life: .24, s0: 2.4, s1: .4, c0: '#ffffff', c1: '#58b8dc', add: 1, sz: 'in' }),
  bigwave: X('기믹', '넘치는 물', 1.1, { name: '물마루', art: 'wave', pos: 'ground', y: .12, cnt: 3, every: .12, life: .8, s0: 3, s1: 30, c0: '#eaffff', c1: '#3f9fc4', a: .8, add: .8, fo: .7 }, { name: '물기둥', art: 'drop', cnt: 40, ring: 1, life: .9, lifeR: .3, y: .2, r: 5, sp: 5, spR: .6, vy: 8, g: 15, s0: .7, s1: .25, sR: .5 }, { name: '일그러짐', kind: 'warp', life: .7, s0: 1, s1: 14, p: 1.2 }, { name: '흔들림', kind: 'shake', p: .5 }),
  ripple: X('움직임', '물을 밟음', .7, { name: '물둘레', art: 'ring', pos: 'ground', y: .035, life: .7, s0: .4, s1: 1.9, c0: '#dffcff', c1: '#7fd8dc', a: .5, add: 1, fo: .8 }),
  belly: X('기믹', '배탈이 남', 1.4, { name: '초록 거품', art: 'bubble', cnt: 16, every: .05, life: .8, lifeR: .3, y: 2.6, r: 1.6, sp: 1, vy: 2.6, s0: .5, s1: 1.3, sR: .5, c0: '#e6ffc8', c1: '#8ccf6a', a: .8 }, { name: '도자기 조각', art: 'shard2', cnt: 16, ring: 1, life: .8, y: 1.6, sp: 6, vy: 6, g: 14, s0: .5, s1: .2, rotR: 180, spin: 420, c0: '#d8fff0', c1: '#5fa39c' }, { name: '흔들림', kind: 'shake', p: .4 }),
  altar_on: X('기믹', '제단이 깨어남', 1.2, { name: '달기둥', art: 'beam', pos: 'stand', life: .9, rot: 90, s0: 9, s1: 11, asp: .28, c0: '#fff8dc', c1: '#ffd878', a: .6, add: 1, fo: .6 }, { name: '문양', art: 'rune', pos: 'ground', y: .06, life: 1.1, s0: 2, s1: 9, spin: 120, c0: '#fff0b8', c1: '#ffb84a', add: 1 }, { name: '흔들림', kind: 'shake', p: .25 }),
});

Object.assign(DEF.patterns, {
  u_spin: PT('norm', '우산 휘돌리기', 1.8, { far: 2.3, cool: 2.8 }, { k: 'mo', t: 0, m: 'ready' }, { k: 'zone', t: 0, sh: 'circle', at: 'self', r: 2, warn: .8, act: .12, fx: 'splash', fs: .62 }, { k: 'mo', t: .74, m: 'atk' }),
  f_shoot: PT('norm', '물총 두 방', 1.8, { far: 9, cool: 3.2 }, { k: 'mo', t: 0, m: 'ready' }, { k: 'fx', t: 0, fx: 'charge', s: .45 }, { k: 'mo', t: .64, m: 'atk' }, { k: 'shot', t: .04, art: 'drop', n: 2, arc: 20, sp: 6, size: .52, look: 90, warn: .66, line: 1, hit: 'bubble' }),
  p_hose: PT('mid', '물대포', 4, { far: 13, cool: .9 }, { k: 'mo', t: 0, m: 'ready' }, { k: 'zone', t: .05, sh: 'line', at: 'self', len: 13, hw: .8, warn: .95, act: .16, fx: 'splash', fs: .85 }, { k: 'mo', t: .94, m: 'atk' }, { k: 'mo', t: 1.6, m: 'ready' }, { k: 'zone', t: 1.65, sh: 'line', at: 'self', len: 13, hw: .8, n: 3, turn: 28, warn: .95, act: .16, fx: 'splash', fs: .85 }, { k: 'mo', t: 2.54, m: 'atk' }, { k: 'open', t: 2.8, len: 1.2, mul: 1.4 }),
  p_roll: PT('mid', '데굴데굴', 4.6, { near: 1.5, far: 13, cool: .9 }, { k: 'mo', t: 0, m: 'ready' }, { k: 'dash', t: 0, warn: .95, dist: 9.5, time: .72, hw: 1.3, fx: 'dash' }, { k: 'mo', t: .94, m: 'roll' }, { k: 'mo', t: 1.72, m: 'ready' }, { k: 'dash', t: 1.8, warn: .8, dist: 9.5, time: .72, hw: 1.3, fx: 'dash' }, { k: 'mo', t: 2.6, m: 'roll' }, { k: 'mo', t: 3.38, m: 'stun' }, { k: 'open', t: 3.38, len: 1.4, mul: 1.5 }),
  p_gulp: PT('mid', '[기믹] 꿀꺽 삼키기', 5.4, { far: 20, cool: 1.1 }, { k: 'mo', t: 0, m: 'suck' }, { k: 'gim', t: .1, g: 'gulp', r: 7, len: 3, need: 5.5, stun: 3.4, mul: 2, fx: 'splash', zr: 1.5 }),
  k_geyser: PT('boss', '[기믹] 물길 열기', 7.2, { far: 30, cool: 1.2 }, { k: 'say', t: 0, text: '물길 사이의 빈 곳으로!' }, { k: 'mo', t: 0, m: 'roar' }, { k: 'zone', t: .4, sh: 'line', at: 'hero', off: 11, len: 22, hw: .95, n: 5, row: 3.7, warn: 1.35, act: .18, fx: 'splash', fs: .9 }, { k: 'zone', t: 2.3, sh: 'line', at: 'hero', off: 11, rot: 90, len: 22, hw: .95, n: 5, row: 3.7, warn: 1.3, act: .18, fx: 'splash', fs: .9 }, { k: 'mo', t: 2.2, m: 'roar' }, { k: 'zone', t: 4.2, sh: 'line', at: 'hero', off: 11, rot: 45, len: 22, hw: .95, n: 5, row: 3.9, warn: 1.25, act: .18, fx: 'splash', fs: .9 }, { k: 'mo', t: 4.1, m: 'ready' }, { k: 'mo', t: 5.4, m: 'atk' }, { k: 'open', t: 5.6, len: 1.8, mul: 1.5 }),
  k_rain: PT('boss', '소나기', 4.4, { far: 30, cool: 1 }, { k: 'mo', t: 0, m: 'ready' }, { k: 'mo', t: .7, m: 'atk' }, { k: 'zone', t: .4, sh: 'circle', at: 'rand', n: 9, gap: .24, r: 1.7, spread: 6.5, warn: 1.05, act: .12, fx: 'splash', fs: .85 }, { k: 'zone', t: .8, sh: 'circle', at: 'hero', n: 3, gap: .85, r: 1.8, warn: 1, act: .12, fx: 'splash', fs: .95 }),
  t_flood: PT('big', '[기믹] 넘치는 연못', 7.4, { far: 30, cool: 1.4 }, { k: 'say', t: 0, text: '물이 차오른다. 연잎 위로!' }, { k: 'mo', t: 0, m: 'roar' }, { k: 'zone', t: .4, sh: 'safe', at: 'rand', pad: 1, n: 3, r: 1.8, spread: 6.5, warn: 2.8, act: .26, fx: 'splash', fs: 1.5 }, { k: 'fx', t: 3.1, fx: 'bigwave', s: 1 }, { k: 'mo', t: 3.4, m: 'roar' }, { k: 'zone', t: 3.7, sh: 'safe', at: 'rand', pad: 1, n: 2, r: 1.7, spread: 5.5, warn: 2.4, act: .26, fx: 'splash', fs: 1.5 }, { k: 'fx', t: 6, fx: 'bigwave', s: 1 }, { k: 'open', t: 6.2, len: 2.2, mul: 1.5 }),
});

Object.assign(DEF.enemies, {
  tad: { name: '물방울 올챙이', grade: 'norm', rig: 'tad', size: 1.12, hue: 0, hp: 20, dmg: 1, speed: 1.7, r: .44, wt: .9, ai: 'chase', touch: 1, pats: [], split: 'tad2', splitN: 2, die: 'fly', dieFx: 'bluedrip' },
  tad2: { name: '새끼 올챙이', grade: 'norm', rig: 'tad', size: .72, hue: -14, hp: 8, dmg: 1, speed: 2.1, r: .3, wt: .6, ai: 'chase', touch: 1, pats: [], die: 'fly', dieFx: 'bluedrip' },
  leafy: { name: '연잎 우산', grade: 'norm', rig: 'leafy', skin: 'u', size: 1.5, hue: 0, hp: 34, dmg: 1, speed: 1.45, r: .5, wt: 1.5, ai: 'chase', touch: 1, shield: .7, pats: ['u_spin'], die: 'fly', dieFx: 'leafpop' },
  finch: { name: '백자 물총새', grade: 'norm', rig: 'finch', size: 1.35, hue: 0, hp: 24, dmg: 1, speed: 2, r: .42, wt: .8, ai: 'keep', keep: 6.2, touch: 0, pats: ['f_shoot'], die: 'fly', dieFx: 'porcelain' },
  pot: { name: '배불뚝이 물동이', grade: 'mid', rig: 'pot', size: 4.3, hue: 0, hp: 4000, dmg: 1, speed: 1.6, r: 1.25, wt: 14, ai: 'chase', touch: 1, phases: [{ hp: 1, mode: 'order', pats: ['p_hose', 'p_gulp', 'p_roll'] }], die: 'boss', dieFx: 'boss_die' },
  potking: { name: '연꽃 물동이', grade: 'boss', rig: 'pot', skin: 'king', size: 6.1, hue: 0, hp: 50000, dmg: 1, speed: 1.6, r: 1.8, wt: 40, ai: 'chase', touch: 1, phases: [{ hp: 1, mode: 'order', pats: ['p_hose', 'p_gulp', 'p_roll'] }, { hp: .6, mode: 'order', pats: ['k_geyser', 'p_roll', 'p_gulp', 'k_rain', 'p_hose'] }], die: 'boss', dieFx: 'boss_die' },
});
DEF.enemies.toad.phases = [{ hp: 1, mode: 'order', pats: ['t_tongue', 't_leap', 't_suck', 't_bubble'] }, { hp: .7, mode: 'order', pats: ['t_seal', 't_leap', 't_suck', 't_moon', 't_tongue'] }, { hp: .35, mode: 'order', pats: ['t_flood', 't_counter', 't_suck', 't_bubble', 't_leap'] }];

Object.assign(ETYPE, { tad: { hp: .8, xp: .8 }, tad2: { hp: .3, xp: .3 }, leafy: { hp: 1.5, xp: 2.4 }, finch: { hp: 1.1, xp: 2 } });
for (const [k, v] of Object.entries({ s1: { base: 'straw', open: 7, adds: { id: 'straw', cap: 3, gap: 5, n: 1 } }, s2: { base: 'straw', open: 12, adds: { id: 'straw', cap: 5, gap: 3.6, n: 1 } }, s3: { base: 'straw', open: 18, adds: { id: 'straw', cap: 7, gap: 2.4, n: 2 } } })) Object.assign(DEF.stages[k], v);
Object.assign(DEF.stages, {
  s4: { name: '넷째 밤', place: '달 없는 연못', land: 'pond', flow: 1, base: 'tad', open: 22, adds: { id: 'tad', cap: 9, gap: 2.4, n: 2 }, time: 165, rate: [165, 470], hp: [18, 86], spd: [1.2, 1.75], xp: 12, max: 330, amb: '#a4c6cc', mid: { id: 'pot', t: 80, hp: 6500 }, boss: { ids: ['potking'], hp: 76000 }, tempo: .9, wisp: 32, altar: 122, mix: [[0, { tad: 6, leafy: .8 }], [45, { tad: 7, leafy: 1.4, finch: .7 }], [100, { tad: 8, leafy: 2, finch: 1.1 }]] },
  s5: { name: '다섯째 밤', place: '연못 한가운데', land: 'pond', flow: 1.25, base: 'tad', open: 26, adds: { id: 'tad', cap: 10, gap: 2.4, n: 2 }, time: 165, rate: [180, 540], hp: [20, 100], spd: [1.3, 1.9], xp: 13.5, max: 350, amb: '#8fb2c8', mid: { id: 'pot', t: 80, hp: 8500 }, boss: { ids: ['toad'], hp: 94000 }, tempo: .92, seal: 32, luck: 122, mix: [[0, { tad: 6, leafy: 1, finch: .6 }], [45, { tad: 7, leafy: 1.8, finch: 1 }], [100, { tad: 8, leafy: 2.4, finch: 1.5 }]] },
});
Object.assign(DEF.stages.s3, { seal: 0, altar: 35 });
Object.assign(BOSSAY, { pot: '꿀꺽. 너도 마셔 줄까?', potking: '이번엔 연못째로 마셔 주마!', toad: '달은… 달았다. 개굴.' });
Object.assign(TIP, { s4: '물동이가 입을 벌리고 들이켤 때가 기회다. 그때 몰아쳐서 때리면 사레들려 멈춘다.', s5: '두꺼비가 숨을 들이켜면 옥색 고리의 항아리로 달려가자. 항아리가 빨려 들어가 배탈이 난다.' });
for (const id in DEF.stages) if (DEF.stages[id].ease === undefined) DEF.stages[id].ease = .8;
DB = clone(DEF);
