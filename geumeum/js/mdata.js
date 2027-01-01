// 변신의 처음 값: 카드마다의 빛과 어둠, 변신 규칙, 모습마다의 회피 공격, 고유 기술 12가지, 그 효과와 말
for (const [k, v] of Object.entries({ bell: 'l', crane: 'l', lantern: 'l', meteor: 'l', fan: 'd', drum: 'd', brush: 'd', beads: 'd' })) DEF.skills[k].al = v;
for (const [k, v] of Object.entries({ norigae: 'l', pouch: 'l', shoe: 'd', yakgwa: 'd', lens: 'b', glass: 'b' })) DEF.passives[k].al = v;
// need 변신까지 채울 달, need2 다시 각성까지, grow 어린이가 소녀로 자라는 때, feast 변신 직후 몰려오는 시간, n1·n2 변신 뒤와 다시 각성한 뒤 적의 수, h1·h2 그때 적의 체력
// back 회피 공격으로 이만큼 쓰러뜨리면 회피가 바로 찬다, heal 이만큼이면 하트 반 칸
DEF.morph = {
  rule: { name: '변신 규칙', need: 6, need2: 5, grow: 3, feast: 9, feastN: 2.6, wave: 40, xp0: 1.5, xp1: 1, xp2: 5, n1: 2.2, n2: 2.7, h1: 1.1, h2: 1.4, back: 8, heal: 25 },
  angel: { name: '천사화', word: '새벽의 날개', side: 'g', move: '활공', icon: 'glide', t: '회피로 지나간 적에게 빛 표식이 붙고, 내려앉으면 한꺼번에 터진다', r: 2.3, dmg: 75, up: .025, max: 1.2, sp: 1.2, big: 2 },
  devil: { name: '악마화', word: '밤의 여왕', side: 'e', move: '그림자 덮치기', icon: 'drag', t: '회피로 지나간 적을 끌고 가, 멈춘 자리에서 터뜨린다', r: 2.6, dmg: 70, up: .035, max: 1.4, br: 3.3, big: 1.4 },
  neutral: { name: '각성', word: '낮과 밤의 사이', side: 'n', move: '잔상 베기', icon: 'trace', t: '회피한 자리에 잔상이 남고, 잔상 셋이 이어지면 그 안을 모두 벤다', r: 1.3, dmg: 75, in: 120, life: 3.4, big: 1.1 },
};
// 고유 기술: 모습마다 넷. 변신할 때 하나, 다시 각성할 때 하나를 고르고, 카드로 3단계까지 키운다
DEF.sigs = {
  spear: { f: 'angel', name: '빛의 창 비', icon: 'spear', kb: 3, lv: [
    { dmg: 42, bm: 0.7, cool: 2.8, n: 7, r: 1.35, after: 0, t: '하늘에서 빛의 창 일곱 자루가 쏟아져 꽂힌다' },
    { dmg: 46, bm: 0.62, cool: 2.6, n: 11, r: 1.45, after: 0, t: '창이 열한 자루로 늘어난다' },
    { dmg: 50, bm: 0.36, cool: 2.5, n: 15, r: 1.55, after: 44, t: '꽂힌 창들이 한 번 더 터진다' }] },
  plume: { f: 'angel', name: '깃털 폭풍', icon: 'plume', kb: 2, lv: [
    { dmg: 13, bm: 0.98, cool: 1.5, on: 2.2, arm: 2, gap: .075, far: 7.5, t: '날개깃이 소용돌이치며 사방으로 쏟아진다' },
    { dmg: 13, bm: 0.91, cool: 1.2, on: 2.6, arm: 3, gap: .075, far: 8.5, t: '소용돌이가 세 갈래로 늘어난다' },
    { dmg: 14, bm: 0.85, cool: .8, on: 3, arm: 4, gap: .07, far: 9.5, t: '네 갈래로 쉬지 않고 휘몰아친다' }] },
  halo: { f: 'angel', name: '달고리', icon: 'halo', kb: 2.4, lv: [
    { dmg: 29, bm: 1.49, cool: 2.5, n: 1, r: 1.5, far: 7.5, t: '빛나는 고리가 적을 썰며 날아갔다가 돌아온다' },
    { dmg: 31, bm: 1.23, cool: 2.4, n: 2, r: 1.65, far: 8, t: '고리가 두 개로 늘어난다' },
    { dmg: 33, bm: 1.1, cool: 2.3, n: 3, r: 1.85, far: 8.5, t: '고리가 세 개로 늘고 더 커진다' }] },
  wish: { f: 'angel', name: '소원 별', icon: 'wish', kb: 9, lv: [
    { dmg: 83, bm: 3.2, cool: 9, r: 4.6, heal: .5, t: '별이 내려와 둘레를 터뜨린다. 하트 반 칸을 회복하고 적의 탄을 지운다' },
    { dmg: 112, bm: 3.4, cool: 7.5, r: 5.4, heal: .5, t: '별이 더 자주, 더 크게 터진다' },
    { dmg: 144, bm: 3.6, cool: 6.5, r: 6.2, heal: 1, t: '하트 한 칸을 회복하고 훨씬 넓게 터진다' }] },
  legion: { f: 'devil', name: '그림자 군대', icon: 'legion', kb: 2, lv: [
    { dmg: 24, bm: 0.45, max: 8, every: 5, life: 7, pop: 35, t: '쓰러뜨린 적이 내 그림자 부하로 일어나 함께 싸운다' },
    { dmg: 29, bm: 0.41, max: 13, every: 4, life: 8, pop: 44, t: '부하가 열셋까지 늘어난다' },
    { dmg: 33, bm: 0.36, max: 20, every: 3, life: 9, pop: 57, t: '부하가 스물까지 늘고 사라질 때 크게 터진다' }] },
  hands: { f: 'devil', name: '심연의 손', icon: 'hands', kb: 5, lv: [
    { dmg: 64, bm: 0.98, cool: 2.9, n: 3, r: 2, t: '땅에서 거대한 손이 솟아 적을 움켜쥐고 으스러뜨린다' },
    { dmg: 70, bm: 0.86, cool: 2.7, n: 5, r: 2.1, t: '손이 다섯으로 늘어난다' },
    { dmg: 80, bm: 0.75, cool: 2.5, n: 7, r: 2.3, t: '손이 일곱으로 늘고 더 커진다' }] },
  scythe: { f: 'devil', name: '그믐 낫', icon: 'scythe', kb: 3, lv: [
    { dmg: 29, bm: 3, cool: 2.3, n: 1, r: 1.5, far: 6.5, ex: .3, t: '거대한 초승달이 둘레를 휩쓴다. 약해진 적은 바로 쓰러진다' },
    { dmg: 32, bm: 2.4, cool: 2.2, n: 2, r: 1.6, far: 7.2, ex: .35, t: '초승달 두 개가 엇갈려 돈다' },
    { dmg: 35, bm: 2.2, cool: 2.1, n: 3, r: 1.75, far: 8, ex: .45, t: '초승달이 세 개로 늘고 더 넓게 휩쓴다' }] },
  blackm: { f: 'devil', name: '검은 달', icon: 'blackm', kb: 9, lv: [
    { dmg: 7.5, end: 93, bm: 1.95, cool: 6, n: 1, r: 5, hold: 2, er: 3.6, t: '검은 달이 떠올라 적을 모조리 빨아들이고 터진다' },
    { dmg: 9, end: 114, bm: 1.95, cool: 5.2, n: 1, r: 6, hold: 2.2, er: 4.3, t: '더 넓게 빨아들이고 더 크게 터진다' },
    { dmg: 10.5, end: 126, bm: 1.43, cool: 4.8, n: 2, r: 6, hold: 2.2, er: 4.3, t: '검은 달이 두 개 떠오른다' }] },
  cross: { f: 'neutral', name: '낮과 밤의 검', icon: 'cross', kb: 4, lv: [
    { dmg: 42, bm: 1.43, cool: 1.9, n: 2, len: 13, w: 1, t: '낮의 검과 밤의 검이 화면을 십자로 가른다' },
    { dmg: 45, bm: 1.26, cool: 1.8, n: 3, len: 14, w: 1.1, t: '세 번 가른다' },
    { dmg: 47, bm: 1.1, cool: 1.7, n: 5, len: 15, w: 1.15, t: '엇갈리며 다섯 번 가른다' }] },
  twin: { f: 'neutral', name: '거울 분신', icon: 'twin', kb: 4, lv: [
    { dmg: 38, bm: 1.32, cool: .75, n: 1, r: 2.7, t: '또 하나의 내가 나타나 적을 베고 다닌다' },
    { dmg: 40, bm: 1.21, cool: .68, n: 2, r: 2.8, t: '분신이 둘로 늘어난다' },
    { dmg: 43, bm: 1.1, cool: .6, n: 3, r: 3, t: '분신이 셋으로 늘어난다' }] },
  clock: { f: 'neutral', name: '멈춘 시계', icon: 'clock', kb: 8, lv: [
    { dmg: 54, bm: 2.6, cool: 5.6, r: 4.8, stun: 1.6, t: '발밑에 시계가 펼쳐져 적과 탄을 멈추고, 바늘이 한 바퀴 베고 지나간다' },
    { dmg: 67, bm: 2.6, cool: 5, r: 5.7, stun: 1.9, t: '시계가 더 커지고 더 자주 펼쳐진다' },
    { dmg: 83, bm: 2.6, cool: 4.4, r: 6.6, stun: 2.2, t: '시계가 화면을 덮을 만큼 커진다' }] },
  sunmoon: { f: 'neutral', name: '해와 달', icon: 'sunmoon', kb: 3, lv: [
    { dmg: 18, end: 51, bm: 1.35, r: 3.1, er: 2.3, sp: 2.5, t: '해와 달이 엇갈려 돌다가, 겹칠 때마다 폭발한다' },
    { dmg: 19, end: 61, bm: 1.35, r: 3.5, er: 2.8, sp: 2.8, t: '더 빨리 돌고 더 크게 터진다' },
    { dmg: 21, end: 70, bm: 1.4, r: 4, er: 3.4, sp: 3.2, t: '훨씬 넓게 돌며 쉴 새 없이 터진다' }] },
};

Object.assign(DEF.vfx, {
  mor_in: X('변신', '힘이 모임', 1.3, { name: '모이는 빛', art: 'star', cnt: 60, every: .016, life: .55, lifeR: .3, dir: 'in', y: 1.2, r: 6, sp: 9, s0: .8, s1: .1, add: 1, fi: .3 }, { name: '빨려드는 줄기', art: 'streak', cnt: 34, every: .028, life: .4, lifeR: .2, dir: 'in', y: 1.1, r: 7, sp: 15, s0: 2.6, s1: .5, asp: 1, align: 1, a: .8, add: 1, fi: .3 }, { name: '조이는 고리', art: 'wave', pos: 'ground', y: .1, cnt: 4, every: .24, life: .4, s0: 9, s1: 1, sz: 'in', a: .8, add: 1, fi: .3, fo: .2 }, { name: '바닥 무늬', art: 'rune', pos: 'ground', y: .05, life: 1.25, s0: 2, s1: 6, spin: 200, a: .9, add: 1, fi: .3, fo: .1 }),
  mor_angel: X('변신', '천사화', 2.4, { name: '하얗게', kind: 'flash', life: .5, c0: '#fff8e0', a: .95 }, { name: '새벽 기둥', art: 'beam', pos: 'stand', life: 1.3, s0: 13, s1: 17, asp: .3, c0: '#fffdf2', c1: '#ffdc8a', a: .8, add: 1, fo: .7 }, { name: '퍼지는 고리', art: 'wave', pos: 'ground', y: .1, cnt: 4, every: .09, life: .8, s0: 1, s1: 20, c0: '#fffdf0', c1: '#ffcf6a', add: 1, fo: .8 }, { name: '하늘빛 고리', art: 'ring', pos: 'ground', y: .08, t: .1, life: .9, s0: 1, s1: 15, c0: '#e8f8ff', c1: '#7fd0ff', a: .8, add: 1, fo: .8 }, { name: '흩날리는 깃', art: 'feather', cnt: 46, life: 2, lifeR: .35, y: 1.6, r: .8, sp: 6, spR: .7, vy: 5, vyR: .6, g: 3.6, drag: 1.3, s0: .55, s1: .34, rotR: 180, spin: 170, dis: .3 }, { name: '빛가루', art: 'star', cnt: 30, ring: 1, life: 1.1, lifeR: .4, y: 1.2, r: 1, sp: 7, vy: 3, drag: 2, s0: .8, s1: .1, c0: '#ffffff', c1: '#ffe08a', add: 1 }, { name: '일그러짐', kind: 'warp', life: .8, s0: .5, s1: 12, p: 1.6 }, { name: '비춤', kind: 'light', life: 1.8, s0: 7, s1: 9, c0: '#ffe9b0', p: 1.7 }, { name: '흔들림', kind: 'shake', p: .6 }),
  mor_devil: X('변신', '악마화', 2.4, { name: '보랏빛으로', kind: 'flash', life: .5, c0: '#c98cff', a: .9 }, { name: '솟는 어둠', art: 'beam', pos: 'stand', life: 1.2, s0: 13, s1: 16, asp: .34, c0: '#f0d8ff', c1: '#8a35f0', a: .75, add: 1, fo: .7 }, { name: '퍼지는 고리', art: 'wave', pos: 'ground', y: .1, cnt: 4, every: .09, life: .8, s0: 1, s1: 20, c0: '#f6e4ff', c1: '#8a3cf0', add: 1, fo: .8 }, { name: '어둠의 물결', art: 'swirl', pos: 'ground', y: .06, life: 1.2, s0: 3, s1: 17, spin: 380, c0: '#b46aff', c1: '#3a1470', a: .8, add: .6, fo: .6 }, { name: '타오르는 불꽃', art: 'flame', cnt: 34, ring: 1, life: 1.1, lifeR: .4, y: .5, r: 1.2, sp: 6, spR: .5, vy: 3.4, drag: 2.4, s0: 1.5, s1: .5, dis: .5, add: .3 }, { name: '검은 조각', art: 'shard2', cnt: 26, life: 1.3, lifeR: .3, y: 1.2, sp: 7, vy: 6, g: 10, drag: 1, s0: .5, s1: .2, rotR: 180, spin: 420, c0: '#4a2580', c1: '#150a28' }, { name: '일그러짐', kind: 'warp', life: .8, s0: .5, s1: 12, p: 1.9 }, { name: '비춤', kind: 'light', life: 1.8, s0: 7, s1: 9, c0: '#b46aff', p: 1.8 }, { name: '흔들림', kind: 'shake', p: .7 }),
  mor_neutral: X('변신', '각성', 2.4, { name: '은빛으로', kind: 'flash', life: .45, c0: '#eef3ff', a: .95 }, { name: '낮의 칼금', art: 'cut', life: .8, y: 1.3, rot: 34, s0: 16, s1: 24, c0: '#ffffff', c1: '#fff0c0', add: .8, fo: .5, hot: .4 }, { name: '밤의 칼금', art: 'cut', t: .1, life: .8, y: 1.3, rot: -34, s0: 16, s1: 24, c0: '#cdd8ff', c1: '#6f86f0', add: .7, fo: .5, hot: .3 }, { name: '시계 무늬', art: 'clock', pos: 'ground', y: .06, life: 1.5, s0: 4, s1: 13, spin: -120, c0: '#ffffff', c1: '#8fa4e0', a: .9, add: 1, fo: .6 }, { name: '퍼지는 고리', art: 'wave', pos: 'ground', y: .1, cnt: 3, every: .1, life: .8, s0: 1, s1: 20, c0: '#ffffff', c1: '#8fa4e0', add: 1, fo: .8 }, { name: '흩어지는 유리', art: 'shard2', cnt: 44, ring: 1, life: 1.3, lifeR: .35, y: 1.4, r: 1, sp: 9, spR: .6, vy: 4, g: 7, drag: 1.4, s0: .55, s1: .2, rotR: 180, spin: 460, c0: '#ffffff', c1: '#6f86d8', add: .35 }, { name: '일그러짐', kind: 'warp', life: .8, s0: .5, s1: 12, p: 1.6 }, { name: '비춤', kind: 'light', life: 1.8, s0: 7, s1: 9, c0: '#dfe8ff', p: 1.6 }, { name: '흔들림', kind: 'shake', p: .6 }),
  mor_girl: X('변신', '소녀로 자람', 1.4, { name: '물듦', kind: 'flash', life: .3, c0: '#c8fff0', a: .7 }, { name: '빛기둥', art: 'beam', pos: 'stand', life: .8, s0: 8, s1: 11, asp: .28, c0: '#f0fffa', c1: '#7fe8d4', a: .8, add: 1, fo: .7 }, { name: '고리', art: 'wave', pos: 'ground', y: .1, cnt: 3, every: .1, life: .7, s0: 1, s1: 12, c0: '#f4fffc', c1: '#5fd8c0', add: 1, fo: .8 }, { name: '별', art: 'star', cnt: 22, ring: 1, life: .9, lifeR: .3, y: 1, r: .7, sp: 5, vy: 3, drag: 2, s0: .8, s1: .1, c0: '#fffbe0', c1: '#7fe8d4', add: 1 }, { name: '꽃잎', art: 'petal', cnt: 18, life: 1.3, lifeR: .3, y: 1.2, sp: 4, vy: 4, g: 4, drag: 1.2, s0: .4, s1: .26, rotR: 180, spin: 160 }, { name: '일그러짐', kind: 'warp', life: .6, s0: .5, s1: 8, p: 1 }, { name: '흔들림', kind: 'shake', p: .3 }),
  mor_wave: X('변신', '변신의 파동', 1, { name: '큰 고리', art: 'wave', pos: 'ground', y: .12, cnt: 2, every: .06, life: .7, sz: 'line', s0: 2, s1: 34, c0: '#ffffff', c1: '#ffffff', add: 1, fo: .5 }, { name: '뒤따르는 빛', art: 'glow', pos: 'ground', y: .06, life: .6, s0: 6, s1: 30, a: .6, add: 1 }, { name: '일그러짐', kind: 'warp', life: .6, s0: 1, s1: 15, p: 2 }, { name: '번쩍', kind: 'flash', life: .2, c0: '#ffffff', a: .4 }, { name: '흔들림', kind: 'shake', p: .7 }),
  // 회피 공격
  g_mark: X('회피 공격', '빛 표식이 붙음 (천사)', .3, { name: '표식', art: 'sigil', y: .9, life: .2, s0: 2, s1: .9, c0: '#ffffff', c1: '#ffe08a', add: 1 }),
  g_pillar: X('회피 공격', '표식이 터짐 (천사)', .5, { name: '빛기둥', art: 'beam', pos: 'stand', life: .26, s0: 8, s1: 9, asp: .13, c0: '#ffffff', c1: '#ffd977', a: .9, add: 1, fo: .7 }, { name: '바닥 빛', art: 'star', pos: 'ground', y: .08, life: .26, s0: 1, s1: 3.6, c0: '#fffdf0', c1: '#ffcf6a', add: 1 }, { name: '빛가루', art: 'spark', cnt: 4, life: .34, y: .6, sp: 6, vy: 5, g: 12, s0: .7, s1: .2, asp: 1.6, align: 1, c0: '#fff', c1: '#ffd977', add: 1 }),
  g_land: X('회피 공격', '내려앉음 (천사)', .6, { name: '고리', art: 'wave', pos: 'ground', y: .1, life: .34, s0: .6, s1: 6, c0: '#fffdf0', c1: '#ffd977', a: .8, add: 1, fo: .8 }, { name: '깃', art: 'feather', cnt: 7, life: .6, lifeR: .3, y: .5, sp: 4, vy: 3, g: 6, drag: 2, s0: .34, s1: .2, rotR: 180, spin: 200 }, { name: '흔들림', kind: 'shake', p: .1 }),
  d_burst: X('회피 공격', '그림자 폭발 (악마)', .8, { name: '번쩍', art: 'glow', y: .6, life: .2, s0: 3, s1: 8, c0: '#f6e0ff', c1: '#a04cff', add: 1 }, { name: '솟는 어둠', art: 'spike', cnt: 11, ring: 1, pos: 'stand', life: .34, r: 1.7, y: 0, s0: .6, s1: 2.6, c0: '#c98cff', c1: '#3a1470', dis: .5 }, { name: '충격 고리', art: 'wave', pos: 'ground', y: .1, cnt: 2, every: .05, life: .34, s0: .8, s1: 7.4, c0: '#f4e0ff', c1: '#8a3cf0', add: 1, fo: .7 }, { name: '보랏빛 불길', art: 'flame', cnt: 12, ring: 1, life: .5, lifeR: .3, y: .3, r: .6, sp: 7, vy: 2.4, drag: 3, s0: 1, s1: 1.7, add: .3, dis: .7 }, { name: '일그러짐', kind: 'warp', life: .34, s0: .4, s1: 4.6, p: 1.2 }, { name: '비춤', kind: 'light', life: .4, s0: 4, s1: 5, c0: '#b46aff', p: 1.3 }, { name: '흔들림', kind: 'shake', p: .2 }),
  d_trail: X('회피 공격', '그림자가 지나감 (악마)', .5, { name: '검은 자락', art: 'smoke', cnt: 2, life: .4, y: .5, r: .5, sp: 1, vy: .8, s0: 1.2, s1: 2.2, rotR: 180, c0: '#7b3fc4', c1: '#1d0f38', a: .75, dis: .5 }, { name: '바닥 빛', art: 'glow', pos: 'ground', y: .06, life: .34, s0: 2.4, s1: 3.4, c0: '#b46aff', c1: '#4a1f90', a: .6, add: 1 }),
  n_cut: X('회피 공격', '잔상 사이를 벰 (각성)', .4, { name: '튀는 유리', art: 'shard2', cnt: 6, life: .45, lifeR: .3, y: .7, sp: 5, vy: 3, g: 9, s0: .34, s1: .12, rotR: 180, spin: 460, c0: '#ffffff', c1: '#8fa4e0', add: .4 }),
  n_close: X('회피 공격', '이어진 안쪽을 모두 벰 (각성)', .8, { name: '시계 무늬', art: 'clock', pos: 'ground', y: .08, life: .4, s0: 3, s1: 6.4, spin: 160, c0: '#ffffff', c1: '#9fb4f4', add: 1, fo: .6 }, { name: '낮의 베기', art: 'cut', life: .34, y: .8, rot: 38, s0: 5, s1: 9, c0: '#ffffff', c1: '#ffefc0', add: .8, fo: .5 }, { name: '밤의 베기', art: 'cut', t: .05, life: .34, y: .8, rot: -30, s0: 5, s1: 9, c0: '#cdd8ff', c1: '#6f86f0', add: .7, fo: .5 }, { name: '유리 조각', art: 'shard2', cnt: 16, ring: 1, life: .6, lifeR: .3, y: .9, r: 1, sp: 6, vy: 4, g: 9, s0: .44, s1: .14, rotR: 180, spin: 460, c0: '#ffffff', c1: '#7f92e8', add: .3 }, { name: '일그러짐', kind: 'warp', life: .34, s0: .4, s1: 5, p: 1 }, { name: '흔들림', kind: 'shake', p: .22 }),
  // 고유 기술
  spear_hit: X('고유 기술', '빛의 창이 꽂힘 (천사)', .6, { name: '번쩍', art: 'star', life: .18, y: .5, s0: 1, s1: 3.6, rotR: 40, c0: '#ffffff', c1: '#ffd977', add: 1 }, { name: '고리', art: 'wave', pos: 'ground', y: .1, life: .26, s0: .5, s1: 3.6, c0: '#fffdf0', c1: '#ffcf6a', add: 1, fo: .8 }, { name: '빛 튐', art: 'spark', cnt: 6, life: .34, y: .3, sp: 6, vy: 6, g: 14, s0: .8, s1: .2, asp: 1.6, align: 1, c0: '#fff', c1: '#ffd060', add: 1 }, { name: '흔들림', kind: 'shake', p: .06 }),
  spear_pop: X('고유 기술', '꽂힌 창이 터짐 (천사)', .6, { name: '빛기둥', art: 'beam', pos: 'stand', life: .3, s0: 9, s1: 11, asp: .2, c0: '#ffffff', c1: '#ffe08a', a: .9, add: 1, fo: .7 }, { name: '고리', art: 'wave', pos: 'ground', y: .1, life: .3, s0: .6, s1: 5, c0: '#fffdf0', c1: '#7fd0ff', add: 1, fo: .8 }, { name: '흔들림', kind: 'shake', p: .1 }),
  plume_hit: X('고유 기술', '깃에 맞음 (천사)', .24, { name: '깃 빛', art: 'star', life: .14, y: .6, s0: .5, s1: 1.6, rotR: 60, c0: '#ffffff', c1: '#bfe8ff', add: 1 }),
  halo_hit: X('고유 기술', '고리에 썰림 (천사)', .3, { name: '금빛 날', art: 'slash', life: .16, y: .5, s0: .9, s1: 2.1, rotR: 180, c0: '#ffffff', c1: '#ffcf6a', add: .7, dis: .6 }, { name: '불똥', art: 'spark', cnt: 2, life: .24, y: .5, sp: 8, s0: .6, s1: .2, asp: 1.7, align: 1, c0: '#fff', c1: '#ffcf6a', add: 1 }),
  wish_on: X('고유 기술', '소원 별이 터짐 (천사)', 1.2, { name: '별빛', art: 'comet', life: .3, y: 1, s0: 2, s1: 5, spin: 200, c0: '#ffffff', c1: '#fff0c0', a: .9, add: .7 }, { name: '빛기둥', art: 'beam', pos: 'stand', life: .6, s0: 10, s1: 13, asp: .3, c0: '#fffdf2', c1: '#ffe08a', a: .8, add: 1, fo: .7 }, { name: '고리', art: 'wave', pos: 'ground', y: .1, cnt: 3, every: .07, life: .5, s0: 1, s1: 10.4, c0: '#fffdf0', c1: '#7fd0ff', add: 1, fo: .8 }, { name: '별', art: 'comet', cnt: 14, ring: 1, life: .8, lifeR: .3, y: .9, r: .8, sp: 8, vy: 4, g: 8, drag: 1.4, s0: .5, s1: .16, rotR: 180, spin: 420 }, { name: '일그러짐', kind: 'warp', life: .45, s0: .5, s1: 6, p: 1.1 }, { name: '비춤', kind: 'light', life: .7, s0: 6, s1: 8, c0: '#ffe9b0', p: 1.4 }, { name: '흔들림', kind: 'shake', p: .26 }),
  rise: X('고유 기술', '그림자가 일어남 (악마)', .7, { name: '솟는 그림자', art: 'flame', cnt: 5, ring: 1, life: .45, y: .3, r: .4, sp: 1, vy: 3, s0: .8, s1: .3, dis: .5 }, { name: '바닥 무늬', art: 'rune', pos: 'ground', y: .06, life: .5, s0: .6, s1: 2.6, spin: 200, c0: '#e0a8ff', c1: '#7a34d8', add: 1 }),
  bite: X('고유 기술', '그림자가 물어뜯음 (악마)', .24, { name: '발톱', art: 'slash', life: .15, y: .5, s0: .8, s1: 1.8, rotR: 180, c0: '#f0d6ff', c1: '#8a3cf0', add: .6, dis: .6 }),
  hand_up: X('고유 기술', '손이 솟음 (악마)', .7, { name: '갈라지는 땅', art: 'crack', pos: 'ground', y: .04, life: .7, s0: 1.4, s1: 3.6, rotR: 180, c0: '#c98cff', c1: '#3a1470', add: .5 }, { name: '어두운 웅덩이', art: 'disc', pos: 'ground', y: .035, life: .7, s0: 1, s1: 3.4, c0: '#1d0f38', c1: '#3a1470', a: .8, fi: .1 }, { name: '튀는 흙', art: 'shard2', cnt: 6, life: .5, y: .3, sp: 4, vy: 6, g: 16, s0: .34, s1: .14, rotR: 180, spin: 420, c0: '#5a2899', c1: '#1d0f38' }),
  hand_hit: X('고유 기술', '손이 으스러뜨림 (악마)', .5, { name: '번쩍', art: 'star', life: .18, y: 1, s0: 1.6, s1: 4.6, rotR: 40, c0: '#ffffff', c1: '#c98cff', add: 1 }, { name: '고리', art: 'wave', pos: 'ground', y: .1, life: .28, s0: .8, s1: 5, c0: '#f4e0ff', c1: '#8a3cf0', add: 1, fo: .8 }, { name: '불티', art: 'spark', cnt: 9, ring: 1, life: .4, y: .8, sp: 8, vy: 3, g: 10, s0: .9, s1: .2, asp: 1.6, align: 1, c0: '#fff', c1: '#b46aff', add: 1 }, { name: '흔들림', kind: 'shake', p: .12 }),
  reap: X('고유 기술', '낫에 베임 (악마)', .3, { name: '초승달 자국', art: 'slash', life: .2, y: .6, s0: 1.4, s1: 3, rotR: 180, c0: '#ffffff', c1: '#a04cff', add: .6, dis: .6 }),
  reap_x: X('고유 기술', '낫에 쓰러짐 (악마)', .5, { name: '초승달 자국', art: 'slash', life: .24, y: .7, s0: 2, s1: 4.4, rotR: 180, c0: '#ffffff', c1: '#c98cff', add: .8, dis: .6 }, { name: '빠져나가는 넋', art: 'puff', cnt: 3, life: .5, y: .8, sp: 1, vy: 3, s0: .4, s1: 1, c0: '#e0b8ff', c1: '#5a2899', a: .8, dis: .5 }),
  hole_on: X('고유 기술', '검은 달이 뜸 (악마)', .8, { name: '조이는 고리', art: 'wave', pos: 'ground', y: .1, cnt: 2, every: .12, life: .45, s0: 13, s1: 1, sz: 'in', c0: '#c98cff', c1: '#6a2fb5', add: 1, fi: .3, fo: .2 }, { name: '일그러짐', kind: 'warp', life: .5, s0: 6, s1: 1, p: -1 }),
  hole_end: X('고유 기술', '검은 달이 터짐 (악마)', 1, { name: '번쩍', art: 'glow', y: .8, life: .24, s0: 4, s1: 12, c0: '#ffffff', c1: '#a04cff', add: 1 }, { name: '고리', art: 'wave', pos: 'ground', y: .1, cnt: 3, every: .06, life: .45, s0: 1, s1: 10, c0: '#f6e4ff', c1: '#7a34d8', add: 1, fo: .7 }, { name: '검은 조각', art: 'shard2', cnt: 20, ring: 1, life: .8, lifeR: .3, y: .8, r: .6, sp: 10, vy: 5, g: 13, drag: 1, s0: .6, s1: .2, rotR: 180, spin: 520, c0: '#5a2899', c1: '#150a28' }, { name: '불길', art: 'flame', cnt: 14, ring: 1, life: .6, lifeR: .3, y: .4, r: .8, sp: 7, vy: 2.4, drag: 2.4, s0: 1.2, s1: 1.9, add: .3, dis: .7 }, { name: '일그러짐', kind: 'warp', life: .5, s0: .5, s1: 7, p: 1.8 }, { name: '비춤', kind: 'light', life: .6, s0: 6, s1: 8, c0: '#b46aff', p: 1.6 }, { name: '흔들림', kind: 'shake', p: .34 }),
  clock_on: X('고유 기술', '시계가 펼쳐짐 (각성)', .8, { name: '멎는 고리', art: 'wave', pos: 'ground', y: .1, life: .34, s0: .8, s1: 11, c0: '#ffffff', c1: '#8fa4e0', add: 1, fo: .6 }, { name: '물듦', kind: 'flash', life: .18, c0: '#8fa4e0', a: .22 }),
  clock_end: X('고유 기술', '시계가 깨짐 (각성)', .9, { name: '깨지는 유리', art: 'shard2', cnt: 26, ring: 1, life: .7, lifeR: .3, y: .6, r: 3.4, sp: 6, spR: .6, vy: 5, g: 13, s0: .5, s1: .18, rotR: 180, spin: 500, c0: '#ffffff', c1: '#7f92e8', add: .3 }, { name: '고리', art: 'wave', pos: 'ground', y: .1, cnt: 2, every: .07, life: .4, s0: 3, s1: 12, c0: '#ffffff', c1: '#8fa4e0', add: 1, fo: .7 }, { name: '흔들림', kind: 'shake', p: .2 }),
  eclipse: X('고유 기술', '해와 달이 겹침 (각성)', .8, { name: '금빛 테', art: 'ring', y: .9, life: .3, s0: 1.4, s1: 4.6, c0: '#fff6d0', c1: '#ffb43a', add: 1 }, { name: '은빛 고리', art: 'wave', pos: 'ground', y: .1, cnt: 2, every: .05, life: .32, s0: .6, s1: 5.6, c0: '#ffffff', c1: '#8fa4e0', add: 1, fo: .7 }, { name: '번쩍', art: 'star', life: .2, y: .9, s0: 2, s1: 6, rotR: 40, c0: '#ffffff', c1: '#ffd977', add: 1 }, { name: '일그러짐', kind: 'warp', life: .3, s0: .4, s1: 3.6, p: 1 }, { name: '흔들림', kind: 'shake', p: .14 }),
  twin_cut: X('고유 기술', '분신의 베기 (각성)', .4, { name: '은빛 칼날', art: 'slash', pos: 'ground', y: .6, life: .24, turn: 1, rot: 50, spin: -230, s0: 4.6, s1: 5.8, c0: '#ffffff', c1: '#9fb4f4', add: .5, hot: .6, dis: .75, fo: .2 }),
});

{
  const T = DEF.text, one = (id, g, name, k, form, ...l) => T[id] = { g, name, k, form, l };
  for (const f of ['angel', 'neutral', 'devil']) { delete T['to_' + f]; delete T['is_' + f]; delete T['hub_' + f]; }
  T.to_girl.name = '첫째 밤을 넘긴 새벽'; T.to_girl.form = 'neutral'; T.to_girl.l = ['새벽이 오자, 밤새 빌린 모습이 빛가루로 흩어졌다.', '하지만 작은 아이로 돌아가지는 않았다.'];
  T.is_girl.l = ['{은} 소녀가 되어 있었다. 팔이 길어지고 걸음이 빨라졌다.', '달조각을 모으면 밤마다 다시 어른이 될 수 있다. 어떤 어른일지는, 그날 밤에 고른다.'];
  one('mor_girl', '변신의 말', '소녀로 자랄 때', 'big', 'girl', '달빛을 머금고 한 뼘 자랐다');
  one('mor_angel', '변신의 말', '천사화', 'big', 'angel', '길을 잃었다면, 나를 봐.'); one('mor_devil', '변신의 말', '악마화', 'big', 'devil', '고개 숙여. 밤의 주인이 왔으니까.'); one('mor_neutral', '변신의 말', '각성', 'big', 'neutral', '낮도 밤도, 내가 정해.');
  one('mor2_angel', '변신의 말', '천사화, 다시 각성', 'big', 'angel', '날개가 하나 더 펼쳐진다.'); one('mor2_devil', '변신의 말', '악마화, 다시 각성', 'big', 'devil', '이제부터가 진짜 밤이야.'); one('mor2_neutral', '변신의 말', '각성, 다시', 'big', 'neutral', '아직 다 보여 준 거 아니거든.');
  T.hub_girl.l = ['오늘 밤은 어떤 내가 될까.', '어느 쪽이든, 내가 고른 거니까.', '날개, 생각보다 무거워.'];
}
{
  const add = (g, L) => L.forEach(([id, name, gap]) => DEF.snd[id] = { g, name, v: 1, p: 0, gap: gap || .03 });
  add('변신', [['mor_in', '힘이 모임'], ['mor_girl', '소녀로 자람'], ['mor_angel', '천사화'], ['mor_devil', '악마화'], ['mor_neutral', '각성'], ['sig', '고유 기술 카드가 뜸'], ['sig_pick', '고유 기술을 고름'], ['wave', '변신의 파동'], ['moon', '달이 하나 참'], ['mark', '빛 표식', .02], ['pillar', '표식이 터짐', .028], ['dburst', '그림자 폭발'], ['ncut', '잔상 베기'], ['nclose', '안쪽을 모두 벰'], ['many', '한 번에 많이 쓰러뜨림']]);
  add('고유 기술', [['spear', '빛의 창', .05], ['plume', '깃털 폭풍', .09], ['halo', '달고리'], ['wish', '소원 별'], ['rise', '그림자가 일어남', .08], ['hand', '손이 솟음'], ['crush', '손이 으스러뜨림', .06], ['scythe', '그믐 낫'], ['hole', '검은 달'], ['holeend', '검은 달이 터짐'], ['cross', '낮과 밤의 검', .05], ['twin', '분신의 베기', .1], ['clockon', '시계가 펼쳐짐'], ['clockend', '시계가 깨짐'], ['eclipse', '해와 달이 겹침', .1]]);
  DEF.snd.mor_devil.v = .8; DEF.snd.mor_neutral.v = .78; DEF.snd.mark.v = 1.8;
}
DB = clone(DEF);
