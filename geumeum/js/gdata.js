// 게임 본편의 처음 값: 기본 공격, 보조, 버프, 스킬트리, 스테이지, 성장. 스튜디오의 '게임' 화면에서 고칠 수 있다
// 기본 공격: lv[0]~lv[4]가 1~5단계, lv[5]가 완성형. dmg는 어린이 기준(자랄수록 곱해진다)
DEF.skills = {
  bell: { name: '방울', evo: '방울비', pair: 'norigae', icon: 'bell', far: 6.6, kb: 3, lv: [
    { dmg: 14.5, bm: 0.48, cool: 0.66, n: 1, hop: 1, split: 0, t: '방울이 가까운 적을 맞히고 한 번 튕긴다' },
    { dmg: 13, bm: 0.53, cool: 0.9, n: 2, hop: 1, split: 0, t: '방울을 두 개씩 던진다' },
    { dmg: 13, bm: 0.61, cool: 0.76, n: 2, hop: 3, split: 0, t: '방울이 적 사이를 세 번 튕긴다' },
    { dmg: 14, bm: 0.6, cool: 0.8, n: 3, hop: 3, split: 0, t: '방울이 세 개로 늘어난다' },
    { dmg: 14, bm: 0.68, cool: 0.74, n: 3, hop: 4, split: 1, t: '부딪힌 방울이 둘로 갈라진다' },
    { dmg: 18, bm: 0.36, cool: .52, n: 5, hop: 7, split: 1, t: '금빛 방울 수십 개가 적 사이를 튕기며 노래한다' }] },
  fan: { name: '부채', evo: '큰바람', pair: 'shoe', icon: 'fan', far: 3.4, kb: 7, lv: [
    { dmg: 12, bm: 1.3, cool: 1.05, r: 3.1, arc: 120, both: 0, gust: 0, t: '가까운 적 쪽을 크게 휩쓴다' },
    { dmg: 14, bm: 1.4, cool: 1, r: 3.5, arc: 130, both: 0, gust: 0, t: '더 넓고 세게 휩쓴다' },
    { dmg: 26, bm: 1.39, cool: 1.06, r: 3.9, arc: 140, both: 1, gust: 0, t: '앞과 뒤를 함께 휩쓴다' },
    { dmg: 23, bm: 1.74, cool: .9, r: 4, arc: 150, both: 1, gust: 0, t: '더 넓고 세게 휩쓴다' },
    { dmg: 21, bm: 1.25, cool: .86, r: 4.2, arc: 150, both: 1, gust: 1, gr: 1.15, gd: 6, gl: 1.5, pull: 4, t: '회오리가 앞으로 나아간다' },
    { dmg: 27, bm: 2.3, cool: .8, r: 4.6, arc: 170, both: 1, gust: 2, gr: 2.1, gd: 9, gl: 2.6, pull: 9, t: '큰 회오리 두 개가 적을 빨아들이며 가로지른다' }] },
  crane: { name: '종이학', evo: '천 마리 학', pair: 'dalmuri', icon: 'crane', far: 2.4, kb: 2.4, lv: [
    { dmg: 9, bm: 0.86, n: 2, r: 2.2, spin: 2.7, fly: 0, out: 0, t: '종이학 두 마리가 둘레를 돈다' },
    { dmg: 7.5, bm: 1.07, n: 3, r: 2.3, spin: 2.8, fly: 0, out: 0, t: '종이학이 세 마리로 늘어난다' },
    { dmg: 12.5, bm: 0.33, n: 4, r: 2.4, spin: 2.9, fly: 1.8, out: 6, t: '학이 적에게 날아갔다가 돌아온다' },
    { dmg: 14, bm: 0.36, n: 5, r: 2.5, spin: 3, fly: 1.75, out: 6.5, t: '종이학이 다섯 마리로 늘어난다' },
    { dmg: 17, bm: 0.31, n: 8, r: 2.7, spin: 3.1, fly: 2, out: 7, t: '학 떼가 되어 한꺼번에 날아간다' },
    { dmg: 13, bm: 1, n: 22, r: 3.1, spin: 2.6, fly: 2.8, out: 9.5, t: '흰 학 떼가 띠처럼 돌다가 사방으로 날아간다' }] },
  drum: { name: '북', evo: '천둥북', pair: 'yakgwa', icon: 'drum', far: 3.4, kb: 5, lv: [
    { dmg: 19, bm: 1.54, cool: 2.2, r: 3.15, beat: 1, stun: 0, bolt: 0, t: '북소리가 둥글게 퍼진다' },
    { dmg: 18, bm: 2.03, cool: 2.2, r: 3.45, beat: 1, stun: 0, bolt: 0, t: '북소리가 더 멀리 퍼진다' },
    { dmg: 27, bm: 1.22, cool: 2.2, r: 3.8, beat: 2, stun: 0, bolt: 0, t: '북이 두 번 울린다' },
    { dmg: 26, bm: 1.58, cool: 2.1, r: 4.1, beat: 2, stun: 0, bolt: 0, t: '북소리가 더 크고 세진다' },
    { dmg: 31, bm: 1.85, cool: 2.1, r: 4.4, beat: 2, stun: .8, bolt: 0, t: '맞은 적이 잠깐 멈춘다' },
    { dmg: 22, bm: 1, cool: 2.2, r: 5.6, beat: 3, stun: .9, bolt: 4, t: '북소리마다 푸른 번개가 내리친다' }] },
  brush: { name: '먹붓', evo: '산수화', pair: 'lens', icon: 'brush', far: 5, kb: 3, lv: [
    { dmg: 11, td: 3.5, bm: 0.8, cool: 1.3, len: 4.4, w: .55, life: 1.4, burst: 0, cross: 0, t: '바닥에 먹선을 그어 밟은 적을 다치게 한다' },
    { dmg: 11.5, td: 4, bm: 0.87, cool: 1.25, len: 5.2, w: .65, life: 1.6, burst: 0, cross: 0, t: '먹선이 더 길고 굵어진다' },
    { dmg: 20, td: 7, bm: 0.48, cool: 1.05, len: 5.6, w: .72, life: 1.3, burst: 28, cross: 0, t: '먹선이 마르면서 터진다' },
    { dmg: 22, td: 8, bm: 0.63, cool: 1.15, len: 6.4, w: .86, life: 1.3, burst: 33, cross: 0, t: '먹선이 더 길고 굵어진다' },
    { dmg: 18, td: 6.5, bm: 0.58, cool: 1.15, len: 6.4, w: .86, life: 1.2, burst: 28, cross: 1, t: '먹선을 십자로 긋는다' },
    { dmg: 19.5, td: 7.5, bm: 2.88, cool: 1.7, len: 8, w: 1.15, life: .8, burst: 48.5, cross: 0, t: '먹으로 산이 솟고 폭포가 쏟아진다' }] },
  lantern: { name: '연등', evo: '연등제', pair: 'glass', icon: 'lantern', far: 6, kb: 2, lv: [
    { dmg: 12.5, bm: 0.84, cool: 5, n: 1, ring: 0, shot: .6, rng: 6.5, sp: .85, link: 0, t: '연꽃등을 띄운다. 등이 제자리에서 빛을 쏜다' },
    { dmg: 19.5, bm: 0.58, cool: 5, n: 1, ring: 0, shot: .48, rng: 7, sp: .95, link: 0, t: '등이 더 빨리 쏜다' },
    { dmg: 14.5, bm: 0.73, cool: 5, n: 2, ring: 1.9, shot: 0.56, rng: 7, sp: 1.35, link: 0, t: '등을 두 개 띄운다' },
    { dmg: 16, bm: 0.65, cool: 5, n: 2, ring: 2.1, shot: .38, rng: 7.5, sp: 1.45, link: 0, t: '등이 더 빨리 쏜다' },
    { dmg: 15.5, bm: 0.49, cool: 5, n: 3, ring: 2.5, shot: .4, rng: 7.5, sp: 1.5, link: 9, t: '등을 세 개 띄우고 빛줄기로 잇는다' },
    { dmg: 12, bm: 0.67, cool: 4.6, n: 6, ring: 3.9, shot: .42, rng: 8.5, sp: 1.7, link: 15, t: '등불이 그물처럼 이어지고 닿은 적이 타오른다' }] },
  beads: { name: '구슬실', evo: '은하수', pair: 'tosi', icon: 'beads', far: 4.6, kb: 3.5, lv: [
    { dmg: 8.5, bm: 2.3, cool: 1.2, r: 4.4, arc: 100, tip: 0, spin: 0, t: '구슬실을 길게 휘두른다' },
    { dmg: 9, bm: 2.92, cool: 1.15, r: 4.8, arc: 115, tip: 0, spin: 0, t: '더 길고 넓게 휘두른다' },
    { dmg: 10.5, bm: 3.89, cool: 1.1, r: 5, arc: 125, tip: 8, spin: 0, t: '실 끝에서 구슬이 터진다' },
    { dmg: 13, bm: 3.88, cool: 1.05, r: 5.3, arc: 140, tip: 9.5, spin: 0, t: '더 길고 넓게 휘두른다' },
    { dmg: 12.5, bm: 6.94, cool: 1.25, r: 5.4, arc: 360, tip: 9.5, spin: 1, t: '구슬실이 한 바퀴를 돈다' },
    { dmg: 13, bm: 4.69, cool: 1.7, r: 6.3, arc: 360, tip: 12, spin: 2, t: '구슬실이 별의 강이 되어 두 갈래로 휘감는다' }] },
  meteor: { name: '별똥별', evo: '유성우', pair: 'rings', icon: 'meteor', far: 8, kb: 5, lv: [
    { dmg: 33, bm: 0.46, cool: 3.1, n: 3, r: .5, burn: 0, bt: 0, t: '작은 별 셋이 톡톡. 별 하나가 적 하나만 맞힌다' },
    { dmg: 36, bm: 0.32, cool: 3.1, n: 6, r: .6, burn: 0, bt: 0, t: '별이 여섯 개로 늘어난다. 저마다 다른 적에게' },
    { dmg: 36, bm: 0.34, cool: 3.1, n: 8, r: .8, burn: 0, bt: 0, t: '별이 여덟 개로 늘고 조금 커진다' },
    { dmg: 32, bm: 0.55, cool: 3.1, n: 8, r: 1.25, burn: 0, bt: 0, t: '떨어진 별이 터져서 곁의 적도 함께 맞는다' },
    { dmg: 26, bm: 0.52, cool: 3.1, n: 9, r: 1.42, burn: 4, bt: 1.8, t: '별 아홉이 떨어지고 그 자리가 푸르게 탄다' },
    { dmg: 44, bm: 0.23, cool: 3.2, n: 9, wv: 3, r: 1.55, br: 3.1, bd: 110, burn: 7.5, bt: 2, t: '별이 세 번 쏟아지고, 마지막에 큰 별이 가장 몰린 곳에 쿵 떨어진다' }] },
};
DEF.passives = {
  norigae: { name: '노리개', icon: 'norigae', k: 'crit', v: .09, t: '치명타가 더 자주 터진다' },
  shoe: { name: '꽃신', icon: 'shoe', k: 'spd', v: .08, t: '발이 더 빨라진다' },
  pouch: { name: '복주머니', icon: 'pouch', k: 'mag', v: .4, t: '떨어진 것을 더 멀리서 줍고 더 빨리 자란다' },
  lens: { name: '돋보기', icon: 'lens', k: 'area', v: .1, t: '모든 공격이 더 커진다' },
  glass: { name: '모래시계', icon: 'glass', k: 'cool', v: .07, t: '모든 공격이 더 자주 나간다' },
  yakgwa: { name: '약과', icon: 'yakgwa', k: 'hp', v: 1, t: '하트가 한 칸 늘고 그만큼 회복한다' },
};
DEF.buffs = {
  giant: { name: '거인의 달', icon: 'giant', dur: 20, v: .5, t: '공격이 절반 더 커진다', c: '#ffe9b0' },
  wind: { name: '바람의 달', icon: 'wind', dur: 20, v: .3, t: '이동과 공격이 빨라진다', c: '#8ff0dc' },
  guard: { name: '수호의 달', icon: 'guard', dur: 20, v: 2, t: '맞는 것을 두 번 막아 준다', c: '#fff0c8' },
  gold: { name: '황금의 달', icon: 'gold', dur: 20, v: 2, t: '달조각이 두 배로 나오고 저절로 모인다', c: '#ffcf5a' },
};
// 스킬트리: g 선 · n 중립 · e 악 · c 공통. 가지마다 앞에서부터 차례로 열린다. 3·6·10번째가 큰 변화
DEF.tree = {
  c1: { b: 'c', name: '가벼운 발', icon: 'shoe', v: .1, t: '이동이 10% 빨라진다' },
  c2: { b: 'c', name: '튼튼한 몸', icon: 'c2', v: 1, t: '하트가 한 칸 늘어난다' },
  c3: { b: 'c', name: '한 번 더', icon: 'c3', v: 1, t: '다시 뽑기가 한 번 늘어난다' },
  c4: { b: 'c', name: '넓은 손길', icon: 'c4', v: .5, t: '달조각을 절반 더 멀리서 줍는다' },
  c5: { b: 'c', name: '가뿐한 구르기', icon: 'c5', v: .8, t: '구르기가 20% 빨리 찬다' },
  c6: { b: 'c', name: '차오르는 달', icon: 'c6', v: .25, t: '필살기가 25% 빨리 찬다' },
  g1: { b: 'g', name: '따뜻한 손', icon: 'g1', v: 60, t: '적을 60마리 쓰러뜨릴 때마다 하트 반 칸을 회복한다' },
  g2: { b: 'g', name: '넓은 빛', icon: 'g2', v: .08, t: '모든 공격이 8% 커진다' },
  g3: { b: 'g', name: '빛 자국', icon: 'g3', v: .17, t: '맞힌 자리에 빛이 남아 적을 태운다', big: 1 },
  g4: { b: 'g', name: '환한 마음', icon: 'g4', v: 1, t: '하트가 한 칸 늘어난다' },
  g5: { b: 'g', name: '달의 품', icon: 'g5', v: 22, t: '22초마다 맞는 것을 한 번 막아 준다' },
  g6: { b: 'g', name: '번지는 빛', icon: 'g6', v: 1.45, t: '빛 자국이 훨씬 넓어지고 오래 남는다', big: 1 },
  g7: { b: 'g', name: '깃털 옷', icon: 'g7', v: .6, t: '맞은 뒤 다치지 않는 시간이 0.6초 길어진다' },
  g8: { b: 'g', name: '눈부신 자리', icon: 'g8', v: 1.6, t: '빛 자국의 피해가 60% 늘어난다' },
  g9: { b: 'g', name: '이른 새벽', icon: 'g9', v: .2, t: '필살기가 20% 빨리 찬다' },
  g10: { b: 'g', name: '새벽을 여는 자', icon: 'g10', v: 1.6, t: '필살기가 훨씬 강해지고 하트를 한 칸 회복한다', big: 1 },
  e1: { b: 'e', name: '사나움', icon: 'e1', v: .1, t: '주는 피해가 10% 늘어난다' },
  e2: { b: 'e', name: '노려보기', icon: 'e2', v: .06, t: '치명타가 더 자주 터진다' },
  e3: { b: 'e', name: '보랏빛 불씨', icon: 'e3', v: .2, t: '쓰러진 적이 이따금 폭발한다', big: 1 },
  e4: { b: 'e', name: '그림자 걸음', icon: 'e4', v: 16, t: '구르기로 지나간 적이 다치고 구르기가 빨리 찬다' },
  e5: { b: 'e', name: '날 선 별', icon: 'e5', v: .4, t: '치명타의 피해가 크게 늘어난다' },
  e6: { b: 'e', name: '번지는 불', icon: 'e6', v: .4, t: '폭발이 두 배로 자주 일어나고 더 넓어진다', big: 1 },
  e7: { b: 'e', name: '궁지의 불꽃', icon: 'e7', v: .2, t: '하트가 절반 이하이면 피해가 20% 늘어난다' },
  e8: { b: 'e', name: '큰 것부터', icon: 'e8', v: .15, t: '중간 보스와 보스에게 주는 피해가 15% 늘어난다' },
  e9: { b: 'e', name: '깊은 밤', icon: 'e9', v: .2, t: '필살기가 20% 빨리 찬다' },
  e10: { b: 'e', name: '밤의 여왕', icon: 'e10', v: 1.6, t: '필살기가 훨씬 강해지고 더 넓게 끌어모은다', big: 1 },
  n1: { b: 'n', name: '바람결', icon: 'n1', v: .08, t: '이동이 8% 빨라진다' },
  n2: { b: 'n', name: '빠른 손', icon: 'n2', v: .06, t: '모든 공격이 6% 자주 나간다' },
  n3: { b: 'n', name: '두 번째 칼날', icon: 'n3', v: .55, t: '맞힌 공격이 칼날이 되어 가까운 적 둘에게 튄다', big: 1 },
  n4: { b: 'n', name: '잔상', icon: 'n4', v: 1, t: '구르기를 한 번 더 이어서 할 수 있다' },
  n5: { b: 'n', name: '되감기', icon: 'n5', v: 2, t: '밤마다 한 번, 쓰러질 때 시간을 되감아 하트 두 칸으로 일어난다' },
  n6: { b: 'n', name: '끝없는 칼날', icon: 'n6', v: .65, t: '칼날이 더 자주 나타나 셋까지 이어서 튄다', big: 1 },
  n7: { b: 'n', name: '빨라진 시계', icon: 'n7', v: .08, t: '모든 공격이 8% 자주 나간다' },
  n8: { b: 'n', name: '낮과 밤의 눈', icon: 'n8', v: .08, t: '치명타가 더 자주 터진다' },
  n9: { b: 'n', name: '스치는 바람', icon: 'n9', v: .3, t: '구른 뒤 2초 동안 공격이 훨씬 빨라진다' },
  n10: { b: 'n', name: '찰나', icon: 'n10', v: 1.6, t: '필살기가 훨씬 강해지고 시간이 더 오래 멈춘다', big: 1 },
};
DEF.grow = { child: { pow: 1, tok: 3 }, girl: { pow: 1.6, tok: 4 }, angel: { pow: 2.65, tok: 5 }, devil: { pow: 2.5, tok: 5 }, neutral: { pow: 2.5, tok: 5 } };
// 스테이지: rate 분당 등장(시작→끝), hp 짚뭉치 체력(시작→끝), mix [시각, {적: 비중}]
DEF.stages = {
  s1: { name: '첫째 밤', place: '버려진 장터', time: 150, rate: [105, 290], hp: [12, 42], spd: [1, 1.25], xp: 4.4, max: 170, amb: '#d8b0bc', mid: { id: 'mallet', t: 75, hp: 2600 }, boss: { ids: ['grandpa'], hp: 24000 }, tempo: .72, seal: 35, luck: 115, mix: [[0, { straw: 1 }], [42, { straw: 6, broom: 1 }], [85, { straw: 6, broom: 1.3, kite: .7 }]] },
  s2: { name: '둘째 밤', place: '등불 꺼진 골목', time: 150, rate: [130, 480], hp: [16, 60], spd: [1.15, 1.55], xp: 7.2, max: 270, amb: '#a8a8dc', mid: { id: 'mallet', t: 75, hp: 4200 }, boss: { ids: ['grandma'], hp: 36000 }, tempo: .82, seal: 35, luck: 115, mix: [[0, { straw: 6, broom: 1 }], [35, { straw: 7, broom: 1.4, kite: 1 }], [90, { straw: 7, broom: 1.5, kite: 1, gourd: 1 }]] },
  s3: { name: '셋째 밤', place: '달이 떨어진 마당', time: 150, rate: [145, 600], hp: [15, 64], spd: [1.22, 1.7], xp: 7.8, max: 330, amb: '#a092cc', mid: { id: 'mallet', t: 75, hp: 5400 }, boss: { ids: ['grandpa', 'grandma'], hp: 56000 }, tempo: .78, seal: 35, luck: 115, mix: [[0, { straw: 6, broom: 1.2, kite: .6 }], [40, { straw: 8, broom: 1.5, kite: 1, gourd: 1 }], [95, { straw: 9, broom: 2, kite: 1, gourd: 1.4 }]] },
};
const ETYPE = { straw: { hp: 1, xp: 1 }, broom: { hp: 1.5, xp: 2 }, kite: { hp: 1.15, xp: 2 }, gourd: { hp: 2.3, xp: 3 } };

// ── 부부 보스가 함께 쓰는 돌진과, 본편에서만 쓰는 모션·효과
DEF.patterns.duo_dash = PT('boss', '[기믹] 마주 보기', 3, { far: 40, cool: 1.2 }, { k: 'mo', t: 0, m: 'ready' }, { k: 'dash', t: .2, warn: 1.5, dist: 13, time: .75, hw: 1.15, fx: 'dash' }, { k: 'mo', t: 1.7, m: 'atk' });
DEF.motions.child.win = M('만세', 1.5, 0, { root: '0 | .14 h.84 w1.12 | .34 y64 h1.12 w.93 | .54 h.88 w1.1 | .68 | .84 y36 h1.06 | 1 h.95 w1.04 | 1.12 | 1.5', armL: '0 | .14 r-20 | .34 r118 | .9 r104 | 1.1 r116 | 1.5 r108', armR: '0 | .14 r20 | .34 r-118 | .9 r-104 | 1.1 r-116 | 1.5 r-108', head: '0 | .14 r6 | .34 r-8 y4 | .7 r5 | 1.1 r-4 y3 | 1.5', legL: '0 | .34 r22 | .54 | .84 r14 | 1', legR: '0 | .34 r-22 | .54 | .84 r-14 | 1' });
DEF.motions.adult.win = M('의젓하게', 1.8, 0, { root: '0 | .2 h.97 w1.02 | .5 h1.02 y4 | 1.8', body: '0 | .2 r5 | .55 r-5 | 1.8 r-4', head: '0 | .2 r6 | .6 r-7 y4 | 1.8 r-5 y3', armR: '0 | .2 r14 | .55 r-96 back | 1.8 r-88', armL: '0 | .55 r14 | 1.8 r10' });
Object.assign(DEF.vfx, {
  hit_big: X('타격', '보스에게 크게 들어감', .5, { name: '큰 번쩍', art: 'star', life: .18, s0: 1.6, s1: 5.4, rotR: 40, c0: '#ffffff', c1: '#ffc85a', add: 1, hot: .5 }, { name: '갈라지는 칼빛', art: 'slash', life: .2, s0: 2.4, s1: 4.2, rotR: 180, c0: '#fffbe8', c1: '#ffb04a', add: .7, dis: .6 }, { name: '울림', art: 'wave', life: .28, s0: .8, s1: 5, c0: '#fff4d0', c1: '#ffb23a', a: .8, add: 1, fo: .8 }, { name: '튀는 불똥', art: 'spark', cnt: 14, life: .4, lifeR: .4, dir: 'fwd', arc: 200, sp: 12, spR: .5, vy: 4, g: 16, drag: 2, s0: 1.1, s1: .2, asp: 1.7, align: 1, c0: '#ffffff', c1: '#ffb03a', add: 1, hot: .7 }, { name: '흔들림', kind: 'shake', p: .13 }),
  hit_s: X('타격', '작은 타격 (한꺼번에 많이 맞을 때)', .2, { name: '번쩍', art: 'star', life: .13, s0: .6, s1: 1.5, rotR: 60, c0: '#fff3c4', c1: '#ffb84a', add: 1, fo: .6 }),
  pop_s: X('처치', '작게 터짐 (한꺼번에 많이 쓰러질 때)', .4, { name: '연기', art: 'puff', cnt: 2, life: .34, lifeR: .3, y: .5, sp: 1.6, vy: 1, drag: 3, s0: .6, s1: 1.4, c0: '#fff0d8', c1: '#a08ab0', a: .8, dis: .5, z: 'stand' }, { name: '조각', art: 'shard2', cnt: 2, life: .45, y: .5, sp: 4, vy: 4, g: 14, s0: .24, s1: .1, rotR: 180, spin: 400, c0: '#f4d58a', c1: '#b98a4a', lit: 1, z: 'stand' }),
  bell: X('기본 공격', '방울 부딪힘', .4, { name: '번쩍', art: 'star', life: .16, s0: .6, s1: 2, rotR: 60, c0: '#fff8d8', c1: '#ffc04a', add: 1 }, { name: '울림 고리', art: 'wave', life: .26, s0: .3, s1: 2, c0: '#fff0b8', c1: '#ffb43a', a: .85, add: 1, fo: .8 }, { name: '금가루', art: 'spark', cnt: 4, life: .26, lifeR: .4, sp: 6, spR: .5, vy: 2, drag: 5, s0: .6, s1: .2, asp: 1.6, align: 1, c0: '#fff6d8', c1: '#ffae3c', add: 1, hot: .6 }),
  bell_rain: X('기본 공격', '방울비 (완성형)', .8, { name: '금빛 고리', art: 'wave', pos: 'ground', y: .1, life: .45, s0: .6, s1: 6, c0: '#fff4c8', c1: '#ffae30', add: 1, fo: .8 }, { name: '솟는 빛', art: 'spark', cnt: 14, ring: 1, life: .5, lifeR: .3, y: .8, r: .4, sp: 7, vy: 4, g: 9, drag: 1, s0: .9, s1: .2, asp: 1.5, align: 1, c0: '#fff8dc', c1: '#ffb83a', add: 1, hot: .6 }, { name: '비춤', kind: 'light', life: .4, s0: 3, s1: 4, c0: '#ffd070', p: 1 }),
  fan: X('기본 공격', '부채 휩쓸기', .5, { name: '바람 자락', art: 'slash', pos: 'ground', y: .4, life: .3, turn: 1, rot: 62, spin: -210, s0: 5.6, s1: 7, c0: '#49c4b0', c1: '#1f7f8a', a: .5, add: .45, dis: .7, fo: .4 }, { name: '바람날', art: 'slash', pos: 'ground', y: .55, life: .25, turn: 1, rot: 56, spin: -230, s0: 5.2, s1: 6.6, c0: '#c4f4e6', c1: '#6fd8c2', a: .78, add: .26, hot: .4, dis: .75, fo: .3 }, { name: '날리는 잎', art: 'leaf', cnt: 6, t: .02, life: .55, lifeR: .4, dir: 'fwd', arc: 130, fwd: 1.6, sp: 7, spR: .5, vy: 1.6, drag: 3, s0: .32, s1: .18, rotR: 180, spin: 360 }, { name: '바람 줄기', art: 'streak', pos: 'ground', cnt: 5, life: .28, dir: 'fwd', arc: 120, fwd: 1.4, y: .4, sp: 8, drag: 4, s0: 1.6, s1: 2.8, align: 1, c0: '#e4fff8', c1: '#66d8c4', add: 1 }),
  gust: X('기본 공격', '회오리 일어남', .5, { name: '도는 바람', art: 'swirl', pos: 'ground', y: .1, life: .4, s0: 1, s1: 5, spin: 500, c0: '#d8fff4', c1: '#4fc8b4', add: .8 }, { name: '먼지', art: 'puff', cnt: 8, ring: 1, life: .4, y: .2, r: .6, sp: 3.4, drag: 3, s0: .4, s1: 1, c0: '#effff8', c1: '#8fb8b4', a: .7, z: 'stand' }),
  drum: X('기본 공격', '북 울림', .7, { name: '소리 고리', art: 'wave', pos: 'ground', y: .08, life: .34, s0: .8, s1: 7.4, c0: '#ffffff', c1: '#8fb8f4', a: .95, add: .8, fo: .7 }, { name: '뒤따르는 고리', art: 'ring', pos: 'ground', y: .06, t: .07, life: .34, s0: .6, s1: 6.4, c0: '#dce8ff', c1: '#5a78d8', a: .6, add: .8, fo: .8 }, { name: '튀는 먼지', art: 'puff', cnt: 12, ring: 1, t: .05, life: .42, lifeR: .3, y: .15, r: 2.2, sp: 3, drag: 4, vy: .9, s0: .4, s1: 1, c0: '#f4ecf4', c1: '#9a8ab0', a: .7, z: 'stand' }, { name: '일그러짐', kind: 'warp', life: .3, s0: .3, s1: 3.8, p: .5 }, { name: '흔들림', kind: 'shake', p: .08 }),
  thunder: X('기본 공격', '천둥북 (완성형)', .8, { name: '푸른 충격', art: 'wave', pos: 'ground', y: .1, life: .42, s0: 1, s1: 7.8, c0: '#f0f8ff', c1: '#3f7cf0', add: 1, fo: .7 }, { name: '빛 무늬', art: 'rune', pos: 'ground', y: .05, life: .5, s0: 3, s1: 6.4, spin: 70, c0: '#bcd8ff', c1: '#3a5ae0', a: .7, add: 1 }, { name: '튀는 번개', art: 'spark', cnt: 16, ring: 1, life: .3, lifeR: .4, y: .4, r: 1.6, sp: 12, vy: 1.6, drag: 4, s0: 1.1, s1: .3, asp: 1.7, align: 1, c0: '#ffffff', c1: '#6aa0ff', add: 1, hot: .8 }, { name: '일그러짐', kind: 'warp', life: .36, s0: .4, s1: 5, p: .9 }, { name: '비춤', kind: 'light', life: .35, s0: 4, s1: 5, c0: '#7fa8ff', p: 1.2 }, { name: '흔들림', kind: 'shake', p: .18 }),
  bolt_b: X('기본 공격', '푸른 번개', .5, { name: '번개', art: 'bolt', pos: 'stand', life: .17, s0: 8, s1: 8.6, asp: .42, rotR: 6, c0: '#ffffff', c1: '#8fbcff', add: 1, fo: .5 }, { name: '바닥 빛', art: 'glow', pos: 'ground', y: .05, life: .3, s0: 2, s1: 4, c0: '#dcecff', c1: '#4a80ff', add: 1 }, { name: '불똥', art: 'spark', cnt: 6, life: .3, y: .3, sp: 6, vy: 3, g: 12, s0: .6, s1: .2, asp: 1.5, align: 1, c0: '#fff', c1: '#7fb0ff', add: 1 }),
  ink: X('기본 공격', '먹붓 긋기', .5, { name: '먹 방울', art: 'puff', cnt: 7, life: .4, lifeR: .3, dir: 'fwd', arc: 50, y: .2, sp: 7, spR: .7, vy: 1.6, drag: 4, s0: .3, s1: .1, c0: '#2b2a50', c1: '#4a5288', a: .9 }, { name: '붓이 지나간 빛', art: 'streak', pos: 'ground', y: .1, life: .2, dir: 'fwd', arc: 1, sp: 6, s0: 2.4, s1: 4.6, asp: 1.2, align: 1, c0: '#f0f5ff', c1: '#8fa4e0', add: 1 }),
  inkpop: X('기본 공격', '먹선이 터짐', .5, { name: '먹 번짐', art: 'splash', pos: 'ground', y: .06, life: .34, s0: .8, s1: 3, rotR: 180, c0: '#39426e', c1: '#2b2a50', a: .85 }, { name: '은빛 고리', art: 'wave', pos: 'ground', y: .1, life: .24, s0: .4, s1: 2.8, c0: '#ffffff', c1: '#8fa8f0', add: 1, fo: .8 }, { name: '튀는 먹', art: 'puff', cnt: 5, ring: 1, life: .36, y: .3, sp: 5, vy: 3, g: 14, drag: 2, s0: .3, s1: .1, c0: '#2b2a50', c1: '#5a66a0' }),
  mount: X('기본 공격', '산수화 (완성형)', 1, { name: '솟는 물안개', art: 'cloud', cnt: 4, ring: 1, life: .7, y: .3, r: .8, sp: 2.4, vy: .8, drag: 2, s0: 1, s1: 2.4, c0: '#f4f8ff', c1: '#a8bce8', a: .5 }, { name: '바닥 울림', art: 'wave', pos: 'ground', y: .1, life: .34, s0: .8, s1: 5, c0: '#ffffff', c1: '#7f96e0', add: 1, fo: .8 }, { name: '바위 조각', art: 'shard2', cnt: 6, life: .6, y: .4, sp: 4.4, vy: 6, g: 16, s0: .34, s1: .16, rotR: 180, spin: 400, c0: '#5a66a0', c1: '#2b2a50' }, { name: '흔들림', kind: 'shake', p: .1 }),
  inked: X('기본 공격', '먹에 베임', .3, { name: '먹 칼빛', art: 'slash', life: .18, s0: .9, s1: 2, rotR: 180, c0: '#e6edff', c1: '#4a5288', add: .4, dis: .6 }, { name: '먹 튐', art: 'puff', cnt: 2, life: .28, sp: 4, vy: 2, g: 9, s0: .26, s1: .08, c0: '#2b2a50', c1: '#4a5288' }),
  lampon: X('기본 공격', '연등을 띄움', .6, { name: '분홍 고리', art: 'wave', pos: 'ground', y: .08, life: .35, s0: .3, s1: 2.6, c0: '#fff0e6', c1: '#ff9a7a', add: 1, fo: .8 }, { name: '꽃잎', art: 'petal', cnt: 5, ring: 1, life: .6, y: .8, r: .2, sp: 2, vy: 1.6, g: 3, s0: .3, s1: .16, rotR: 180, spin: 160 }),
  lampshot: X('기본 공격', '연등 빛이 터짐', .3, { name: '번쩍', art: 'star', life: .14, s0: .6, s1: 2.1, rotR: 60, c0: '#fff8e8', c1: '#ffab6a', add: 1 }, { name: '고리', art: 'wave', life: .2, s0: .3, s1: 2, c0: '#ffe6c8', c1: '#ff9460', a: .8, add: 1, fo: .8 }),
  lampfire: X('기본 공격', '이어진 등불의 불티', .5, { name: '불티', art: 'spark', cnt: 2, life: .45, sp: 1.2, vy: 2.4, s0: .5, s1: .1, asp: 1.3, align: 1, c0: '#fff0c8', c1: '#ff8a50', add: 1 }),
  beaded: X('기본 공격', '구슬에 맞음', .3, { name: '구슬빛', art: 'star', life: .15, s0: .4, s1: 1.4, rotR: 60, c0: '#eafff8', c1: '#6fe0cc', a: .8, add: 1 }, { name: '작은 구슬', art: 'orb', cnt: 2, life: .34, sp: 4, vy: 3, g: 13, s0: .2, s1: .1, c0: '#ffe9b0', c1: '#a8c4ff' }),
  beadpop: X('기본 공격', '구슬이 터짐', .4, { name: '터지는 빛', art: 'bubble', life: .22, s0: .6, s1: 2.3, c0: '#dff4ff', c1: '#8fc4ff', a: .55, add: .5 }, { name: '구슬 조각', art: 'orb', cnt: 6, ring: 1, life: .36, sp: 6, vy: 2, g: 9, drag: 2, s0: .24, s1: .08, c0: '#fff0c8', c1: '#c79bff' }, { name: '번쩍', art: 'star', life: .16, s0: .7, s1: 2.1, rotR: 50, c0: '#fff6d8', c1: '#b8a0ff', a: .8, add: 1 }),
  galaxy: X('기본 공격', '은하수 (완성형)', 1.2, { name: '별의 소용돌이', art: 'swirl', pos: 'ground', y: .05, life: .95, s0: 5, s1: 14, spin: 260, c0: '#b8c4ff', c1: '#6f78e8', a: .38, add: 1, fi: .15, fo: .5, follow: 1 }, { name: '별가루', art: 'star', cnt: 26, every: .03, ring: 1, life: .6, lifeR: .4, y: .6, r: 4, sp: .8, vy: 1.6, s0: .6, s1: .1, c0: '#ffffff', c1: '#a8c0ff', add: 1, follow: 1 }, { name: '비춤', kind: 'light', life: .9, s0: 6, s1: 7, c0: '#a8b8ff', p: .9 }),
  starhit: X('기본 공격', '별이 떨어짐', .6, { name: '번쩍', art: 'star', life: .2, y: .4, s0: 1, s1: 3, rotR: 40, c0: '#dcebff', c1: '#8fc0ff', a: .8, add: 1 }, { name: '고리', art: 'wave', pos: 'ground', y: .1, life: .28, s0: .5, s1: 3.6, c0: '#f0f6ff', c1: '#6a96f8', add: 1, fo: .8 }, { name: '별 조각', art: 'comet', cnt: 5, ring: 1, life: .45, y: .4, sp: 5, vy: 5, g: 15, s0: .34, s1: .12, rotR: 180, spin: 500 }, { name: '흔들림', kind: 'shake', p: .05 }),
  starhit_e: X('기본 공격', '유성우 (완성형)', .7, { name: '번쩍', art: 'star', life: .2, y: .4, s0: 1.1, s1: 3.2, rotR: 40, c0: '#e4dcff', c1: '#b8a0ff', a: .7, add: 1 }, { name: '빛기둥', art: 'beam', pos: 'stand', life: .24, s0: 4, s1: 5.2, asp: .13, c0: '#e4e0ff', c1: '#8fa0ff', a: .4, add: 1, fo: .8 }, { name: '고리', art: 'wave', pos: 'ground', y: .1, life: .3, s0: .5, s1: 4.2, c0: '#f4f0ff', c1: '#7f7af8', add: 1, fo: .8 }, { name: '별 조각', art: 'comet', cnt: 4, ring: 1, life: .5, y: .4, sp: 6, vy: 5, g: 15, s0: .36, s1: .12, rotR: 180, spin: 500 }, { name: '비춤', kind: 'light', life: .3, s0: 3, s1: 4, c0: '#a8a8ff', p: .9 }, { name: '흔들림', kind: 'shake', p: .08 }),
  starfire: X('기본 공격', '별 자국이 탐', .6, { name: '푸른 불티', art: 'spark', cnt: 1, life: .5, y: .1, sp: .6, vy: 2.4, s0: .6, s1: .1, asp: 1.2, align: 1, c0: '#f0f6ff', c1: '#7fa0ff', add: 1 }),
  echo_d: X('성향', '두 번째 칼날, 낮 (중립)', .3, { name: '은빛 칼날', art: 'slash', pos: 'ground', y: .5, life: .2, turn: 1, rot: 0, spin: -160, s0: 1.8, s1: 3.2, c0: '#ffffff', c1: '#cdd8f4', add: .6, hot: .5, dis: .6 }, { name: '스치는 선', art: 'streak', pos: 'ground', y: .5, life: .14, dir: 'fwd', arc: 1, sp: 4, s0: 1.8, s1: 3, asp: 1, align: 1, c0: '#ffffff', c1: '#dfe8ff', add: 1 }),
  echo_n: X('성향', '두 번째 칼날, 밤 (중립)', .3, { name: '먹빛 칼날', art: 'slash', pos: 'ground', y: .5, life: .24, turn: 1, rot: 0, spin: 160, s0: 1.8, s1: 3.2, c0: '#5c6cac', c1: '#232a4a', dis: .6 }, { name: '스치는 선', art: 'streak', pos: 'ground', y: .5, life: .16, dir: 'fwd', arc: 1, sp: 4, s0: 1.8, s1: 3, asp: 1, align: 1, c0: '#8fa4e0', c1: '#39426e', add: .5 }),
  slash_n: X('타격', '은빛과 먹빛 베기 (중립)', .5, { name: '먹빛 뒤자락', art: 'slash', pos: 'ground', y: .45, life: .32, turn: 1, rot: 60, spin: -200, s0: 6.2, s1: 7.6, c0: '#4a5684', c1: '#1b2138', a: .85, dis: .7, fo: .4 }, { name: '은빛 칼날', art: 'slash', pos: 'ground', y: .6, life: .24, turn: 1, rot: 50, spin: -230, s0: 5.8, s1: 7, c0: '#ffffff', c1: '#cdd8f4', add: .45, hot: .8, dis: .75, fo: .2 }, { name: '스치는 빛', art: 'spark', cnt: 9, t: .02, life: .24, lifeR: .4, dir: 'fwd', arc: 120, fwd: 1.6, sp: 10, spR: .5, drag: 5, s0: .9, s1: .2, asp: 1.8, align: 1, c0: '#ffffff', c1: '#a8bcf0', add: 1, hot: .6 }),
  chalna: X('필살기', '찰나 (각성)', 1.5, { name: '멎는 고리', art: 'wave', pos: 'ground', y: .1, life: .45, s0: 26, s1: 2, sz: 'in', c0: '#8fa4e0', c1: '#ffffff', a: .8, add: 1, fi: .2, fo: .3 }, { name: '시계 무늬', art: 'rune', pos: 'ground', y: .06, life: 1.3, s0: 9, s1: 11, spin: -50, c0: '#dfe8ff', c1: '#8fa4e0', a: .6, add: 1, fi: .2 }, { name: '모이는 빛', art: 'spark', cnt: 30, dir: 'in', life: .5, lifeR: .2, y: 1.2, r: 10, sp: 14, s0: 1.4, s1: .3, asp: 2, align: 1, c0: '#ffffff', c1: '#8fa4e0', add: 1, fi: .3 }, { name: '첫 베기 번쩍', kind: 'flash', t: .5, life: .16, c0: '#ffffff', a: .5 }, { name: '첫 베기, 낮', art: 'cut', t: .5, life: .95, y: .9, rot: 27, s0: 25, s1: 30, c0: '#ffffff', c1: '#fff0c0', add: .7, fo: .35, hot: .4 }, { name: '둘째 베기 번쩍', kind: 'flash', t: .68, life: .18, c0: '#dfe6ff', a: .5 }, { name: '둘째 베기, 밤', art: 'cut', t: .68, life: .8, y: .9, rot: -27, s0: 25, s1: 30, c0: '#cdd8ff', c1: '#7f92e8', add: .7, fo: .35, hot: .3 }, { name: '베인 조각', art: 'shard2', cnt: 26, t: .52, life: .8, lifeR: .3, y: 1, r: 6, sp: 2, vy: .4, s0: .5, s1: .2, rotR: 180, spin: 60, c0: '#ffffff', c1: '#8fa4e0', add: .3 }, { name: '일그러짐', kind: 'warp', t: .5, life: .5, s0: .5, s1: 12, p: 1 }, { name: '흔들림', kind: 'shake', t: .5, p: .3 }, { name: '흔들림 둘', kind: 'shake', t: .68, p: .4 }, { name: '비춤', kind: 'light', t: .3, life: 1, s0: 8, s1: 10, c0: '#c8d4ff', p: 1.3 }),
  chalna_end: X('필살기', '찰나가 풀림', .8, { name: '터지는 고리', art: 'wave', pos: 'ground', y: .1, cnt: 2, every: .07, life: .5, s0: 2, s1: 27, c0: '#ffffff', c1: '#8fa4e0', add: 1, fo: .7 }, { name: '깨지는 유리', art: 'shard2', cnt: 40, ring: 1, life: .8, lifeR: .3, y: 1, r: 3, sp: 14, spR: .6, vy: 5, g: 13, drag: 1.5, s0: .55, s1: .2, rotR: 180, spin: 500, c0: '#ffffff', c1: '#7f92e8', add: .3 }, { name: '일그러짐', kind: 'warp', life: .5, s0: 1, s1: 13, p: 1.6 }, { name: '물듦', kind: 'flash', life: .2, c0: '#ffffff', a: .3 }, { name: '흔들림', kind: 'shake', p: .5 }),
  glow_mark: X('성향', '빛 자국 (선)', .6, { name: '피는 빛', art: 'star', pos: 'ground', y: .08, life: .3, s0: .6, s1: 3, c0: '#fffbe4', c1: '#ffd66a', add: 1 }, { name: '빛기둥', art: 'beam', pos: 'stand', life: .3, s0: 2.6, s1: 3.6, asp: .2, rot: 0, c0: '#fff6cc', c1: '#ffd890', a: .6, add: 1, fo: .8 }),
  ember: X('성향', '보랏빛 폭발 (악)', .6, { name: '번쩍', art: 'glow', y: .5, life: .16, s0: 2, s1: 4.4, c0: '#f4dcff', c1: '#a050ff', add: 1 }, { name: '불길', art: 'flame', cnt: 7, ring: 1, life: .42, lifeR: .3, y: .3, r: .3, sp: 4, vy: 2, drag: 3, s0: .7, s1: 1.3, add: .25, dis: .7 }, { name: '고리', art: 'wave', pos: 'ground', y: .08, life: .26, s0: .5, s1: 4, c0: '#ecccff', c1: '#7a34d8', add: 1, fo: .8 }),
  shade: X('성향', '그림자 걸음 (악)', .4, { name: '검은 자락', art: 'slash', life: .22, s0: 1.4, s1: 2.6, rotR: 180, c0: '#d8b0ff', c1: '#6a2fc0', add: .5, dis: .7 }),
  levelup: X('성장', '한 뼘 자람', 1, { name: '달 고리', art: 'wave', pos: 'ground', y: .08, cnt: 2, every: .12, life: .55, s0: .5, s1: 6, c0: '#f4fff8', c1: '#6fe0c8', add: 1, fo: .8 }, { name: '솟는 빛', art: 'beam', pos: 'stand', life: .6, s0: 5, s1: 7, asp: .26, c0: '#a4ecd8', c1: '#6fd8c0', a: .36, add: 1, fo: .8 }, { name: '달조각', art: 'star', cnt: 12, ring: 1, life: .7, lifeR: .3, y: .3, r: .8, sp: .8, vy: 4.4, drag: 2, s0: .5, s1: .08, c0: '#fffbe0', c1: '#7fe8d4', add: 1 }, { name: '비춤', kind: 'light', life: .7, s0: 3, s1: 4, c0: '#9ff0dc', p: 1 }),
  evo: X('성장', '완성형 얻음', 1.6, { name: '금빛 기둥', art: 'beam', pos: 'stand', life: .9, s0: 10, s1: 13, asp: .24, c0: '#ffd978', c1: '#f0ac3a', a: .42, add: 1, fo: .7 }, { name: '달무늬', art: 'rune', pos: 'ground', y: .06, life: 1.1, s0: 1.5, s1: 7, spin: 120, c0: '#fff2b8', c1: '#ffae3a', add: 1, fo: .6 }, { name: '큰 고리', art: 'wave', pos: 'ground', y: .1, cnt: 3, every: .12, life: .7, s0: .8, s1: 11, c0: '#ffd978', c1: '#f0a636', a: .6, add: .8, fo: .8 }, { name: '금가루', art: 'spark', cnt: 34, ring: 1, life: .9, lifeR: .4, y: .6, r: .6, sp: 8, spR: .5, vy: 5, vyR: .6, g: 8, drag: 1.4, s0: 1, s1: .2, asp: 1.5, align: 1, c0: '#fffbe4', c1: '#ffb63a', add: 1, hot: .6 }, { name: '일그러짐', kind: 'warp', life: .6, s0: .5, s1: 9, p: 1.2 }, { name: '물듦', kind: 'flash', life: .3, c0: '#ffe9a8', a: .32 }, { name: '비춤', kind: 'light', life: 1, s0: 5, s1: 7, c0: '#ffd46a', p: 1.4 }, { name: '흔들림', kind: 'shake', p: .3 }),
  unseal: X('사건', '봉인이 풀림', 1.6, { name: '옥빛 기둥', art: 'beam', pos: 'stand', life: 1, s0: 11, s1: 15, asp: .22, c0: '#f0fffa', c1: '#5fe0c4', a: .85, add: 1, fo: .7 }, { name: '퍼지는 빛', art: 'wave', pos: 'ground', y: .1, cnt: 3, every: .09, life: .7, s0: 1, s1: 18, c0: '#f4fffc', c1: '#46cdb0', add: 1, fo: .7 }, { name: '바닥 빛', art: 'glow', pos: 'ground', y: .05, life: .6, s0: 5, s1: 20, c0: '#c8fff0', c1: '#3fc0a8', a: .8, add: 1 }, { name: '날리는 부적', art: 'rag', cnt: 14, ring: 1, life: 1, lifeR: .3, y: 1, r: .6, sp: 6, vy: 5, g: 6, drag: 1.4, s0: .4, s1: .2, rotR: 180, spin: 420, c0: '#fff', c1: '#b8fff0' }, { name: '일그러짐', kind: 'warp', life: .6, s0: .6, s1: 11, p: 1.4 }, { name: '물듦', kind: 'flash', life: .26, c0: '#b8fff0', a: .34 }, { name: '비춤', kind: 'light', life: 1, s0: 7, s1: 10, c0: '#7ff0d8', p: 1.5 }, { name: '흔들림', kind: 'shake', p: .35 }),
  jar_break: X('사건', '항아리 깨짐', .7, { name: '흙 조각', art: 'shard2', cnt: 9, life: .6, lifeR: .3, y: .5, sp: 4.4, vy: 5, vyR: .5, g: 16, s0: .4, s1: .2, rotR: 180, spin: 420, c0: '#c98d6a', c1: '#8a5a52', lit: 1, z: 'stand' }, { name: '먼지', art: 'puff', cnt: 5, life: .4, y: .3, sp: 2, drag: 3, vy: .8, s0: .5, s1: 1.2, c0: '#f0dccc', c1: '#a08a9a', a: .75, z: 'stand' }, { name: '옥빛', art: 'star', life: .24, y: .6, s0: .8, s1: 2.8, c0: '#e8fff8', c1: '#6fe0c8', add: 1 }),
  luck_break: X('사건', '복항아리 깨짐', 1.2, { name: '금 조각', art: 'shard2', cnt: 22, life: .9, lifeR: .3, y: .8, sp: 7, vy: 7, vyR: .5, g: 16, s0: .5, s1: .24, rotR: 180, spin: 520, c0: '#ffe48a', c1: '#d08a28', z: 'stand' }, { name: '금빛 고리', art: 'wave', pos: 'ground', y: .1, cnt: 2, every: .08, life: .5, s0: .8, s1: 9, c0: '#fff6d0', c1: '#ffb43a', add: 1, fo: .8 }, { name: '번쩍', art: 'star', life: .3, y: .8, s0: 2, s1: 7, c0: '#fffbe8', c1: '#ffc85a', add: 1 }, { name: '일그러짐', kind: 'warp', life: .4, s0: .4, s1: 6, p: 1 }, { name: '흔들림', kind: 'shake', p: .3 }),
  cracker: X('사건', '폭죽', 1.4, { name: '불꽃 한 겹', art: 'spark', cnt: 30, ring: 1, life: .8, lifeR: .3, y: 1.6, r: .4, sp: 15, spR: .25, vy: 3, g: 5, drag: 2.4, s0: 1.4, s1: .3, asp: 1.6, align: 1, c0: '#fff8d8', c1: '#ffb23a', add: 1, hot: .6 }, { name: '불꽃 두 겹', art: 'spark', cnt: 26, ring: 1, t: .12, life: .8, lifeR: .3, y: 1.8, r: .4, sp: 11, spR: .25, vy: 5, g: 6, drag: 2.2, s0: 1.2, s1: .3, asp: 1.6, align: 1, c0: '#e8fff8', c1: '#4fd8c0', add: 1, hot: .6 }, { name: '불꽃 세 겹', art: 'spark', cnt: 22, ring: 1, t: .24, life: .8, lifeR: .3, y: 2, r: .4, sp: 8, vy: 6, g: 6, drag: 2, s0: 1.1, s1: .3, asp: 1.6, align: 1, c0: '#f8ecff', c1: '#a070f0', add: 1, hot: .6 }, { name: '일그러짐', kind: 'warp', life: .6, s0: .5, s1: 12, p: 1.2 }, { name: '물듦', kind: 'flash', life: .2, c0: '#fff0c0', a: .3 }, { name: '흔들림', kind: 'shake', p: .4 }),
  heal: X('사건', '하트 회복', .9, { name: '분홍 빛', art: 'glow', y: .8, life: .5, s0: 2, s1: 4, c0: '#ffd8e4', c1: '#ff9ab8', a: .7, add: 1 }, { name: '꽃잎', art: 'petal', cnt: 8, life: .9, lifeR: .3, y: .4, r: .6, sp: 1, vy: 2.6, drag: 1, s0: .3, s1: .2, rotR: 180, spin: 120 }),
  buff_on: X('사건', '버프 얻음', 1, { name: '고리', art: 'wave', pos: 'ground', y: .1, cnt: 2, every: .1, life: .5, s0: 5, s1: .6, c0: '#ffffff', c1: '#ffffff', add: 1, fo: .5 }, { name: '빛', art: 'glow', y: .9, life: .5, s0: 1, s1: 5, add: 1, a: .8 }, { name: '별', art: 'star', cnt: 10, ring: 1, life: .6, y: .9, r: .5, sp: 3.4, vy: 2, drag: 2, s0: .6, s1: .1, add: 1 }),
  block: X('사건', '막아 냄', .6, { name: '달 방패', art: 'orb', y: .9, life: .3, s0: 1.6, s1: 3.4, c0: '#fff6d8', c1: '#ffd88a', a: .7, add: .7 }, { name: '조각', art: 'shard2', cnt: 10, life: .5, y: .9, sp: 6, vy: 3, g: 12, s0: .3, s1: .1, rotR: 180, spin: 500, c0: '#fffbe8', c1: '#ffd070' }, { name: '고리', art: 'wave', life: .3, y: .9, s0: .8, s1: 4.4, c0: '#fff8e0', c1: '#ffd070', add: 1 }),
  grow: X('성장', '자라나는 순간', 3, { name: '모이는 달빛', art: 'star', cnt: 70, every: .025, life: .7, lifeR: .3, dir: 'in', y: 1, r: 5, sp: 6, s0: .7, s1: .1, c0: '#eafff8', c1: '#ffe9a8', add: 1, fi: .3 }, { name: '달 고치', art: 'orb', y: 1.2, t: .5, life: 1.5, s0: .6, s1: 4.6, c0: '#fffbe6', c1: '#ffe6a0', a: .75, add: .6, fi: .4, fo: .1 }, { name: '빛기둥', art: 'beam', pos: 'stand', t: 1.2, life: 1.5, s0: 9, s1: 15, asp: .3, c0: '#fffdf0', c1: '#ffe09a', a: .9, add: 1, fi: .4, fo: .5 }, { name: '하얗게', kind: 'flash', t: 1.95, life: .7, c0: '#fffdf4', a: .95 }, { name: '퍼지는 고리', art: 'wave', pos: 'ground', t: 1.98, y: .1, cnt: 4, every: .12, life: .9, s0: 1, s1: 14, c0: '#fffbe8', c1: '#ffcf70', add: 1, fo: .8 }, { name: '깃 조각', art: 'feather', cnt: 22, t: 2, life: 1.6, lifeR: .3, y: 1.4, sp: 4, vy: 4, g: 3.4, drag: 1.2, s0: .4, s1: .26, rotR: 180, spin: 160, dis: .4 }, { name: '일그러짐', kind: 'warp', t: 1.98, life: .8, s0: .5, s1: 10, p: 1.4 }, { name: '비춤', kind: 'light', t: .4, life: 2.4, s0: 5, s1: 7, c0: '#ffe9b0', p: 1.4 }, { name: '흔들림', kind: 'shake', t: 1.98, p: .5 }),
  clear: X('성장', '밤을 넘김', 2, { name: '떠오르는 달조각', art: 'bit', cnt: 26, every: .04, life: 1.4, lifeR: .3, y: .3, r: 5, sp: .4, vy: 4, drag: .4, s0: .5, s1: .2, rotR: 180, spin: 160, c0: '#f0fff8', c1: '#ffe9a0', add: .4 }, { name: '달빛', art: 'glow', pos: 'ground', y: .05, life: 1.4, s0: 4, s1: 20, c0: '#ffeec0', c1: '#7fd8c8', a: .7, add: 1 }),
  node: X('성장', '스킬을 찍음', .9, { name: '물결', art: 'wave', pos: 'ground', y: .1, cnt: 3, every: .1, life: .8, s0: .3, s1: 4, c0: '#fff8e0', c1: '#a8c8ff', a: .8, add: 1, fo: .8 }, { name: '물방울', art: 'spark', cnt: 9, ring: 1, life: .5, y: .1, r: .2, sp: 2, vy: 4, g: 11, s0: .4, s1: .2, align: 1, c0: '#fff', c1: '#ffe0a0', add: 1 }),
});
DB = clone(DEF);

// ── 말: 짧게, 한 번에 한 줄
const SAY = {
  child: { start: ['무서워도… 해 볼래.', '달이 없으니까 너무 깜깜해.'], up: ['어? 조금 커진 것 같아!', '이렇게 하는 거구나.'], boss: ['크, 크다…!'], ult: ['으아아앙!'], hurt: ['아야!', '이, 이 정도는…!'], win: ['내가… 이긴 거야?'], down: ['다시… 해 볼래.'], evo: ['우와! 이게 내 힘이야?'] },
  girl: { start: ['이제 혼자서도 괜찮아.', '길은 내가 정할 거야.'], up: ['좋아, 이 느낌이야.', '더 할 수 있어.'], boss: ['비켜 줄 생각은 없나 보네.'], ult: ['저리 가!'], hurt: ['윽… 방심했네.'], win: ['봤지? 나도 한다니까.'], down: ['잠깐 쉬는 것뿐이야.'], evo: ['이거야. 딱 이거.'] },
  angel: { start: ['괜찮아, 이제 집에 가자.', '길을 밝혀 줄게.'], up: ['빛이 더 멀리 닿아.', '고마워, 힘이 돼.'], boss: ['많이 외로웠지? 이제 끝내 줄게.'], ult: ['새벽이 온다.'], hurt: ['이 정도는 견딜 수 있어.'], win: ['편히 쉬어.'], down: ['미안… 조금만 기다려 줘.'], evo: ['함께 노래하자.'] },
  neutral: { start: ['딱히 널 구하려던 건 아니야. 지나가던 길이지.', '비켜. 바쁘니까.'], up: ['흥, 당연하지.', '…조금은 마음에 들어.'], boss: ['오래 안 걸려. 저녁 약속이 있거든.'], ult: ['멈춰.', '눈 한 번 깜빡할 사이야.'], hurt: ['…못 본 걸로 해.', '안 아파. 진짜로.'], win: ['걱정한 거 아니거든. 그냥 확인한 거야.'], down: ['…시계가 틀린 거야. 다시.'], evo: ['뭐, 나쁘지 않네.'] },
  devil: { start: ['무릎 꿇을 시간은 줄게.', '이 밤은 내 거야.'], up: ['당연한 결과야.', '흥, 이제 좀 볼만하네.'], boss: ['둘이서 하나를 못 이기면 창피할 텐데.'], ult: ['밤을 섬겨라.'], hurt: ['…감히.'], win: ['다음엔 절부터 하렴.'], down: ['오늘은 봐준 거야.'], evo: ['이제야 내 격에 맞네.'] },
};
const BOSSAY = { mallet: '떡 떼러 왔느냐? 네가 떡이 될 게다!', grandpa: '요 녀석, 밤에 어딜 쏘다니느냐!', grandma: '아가, 실뜨기나 하고 가렴.', duo: '임자, 저 녀석일세. / 영감, 이번엔 같이 해요.' };
const TIP = { s1: '할아범은 뛰어오른 뒤 잠깐 주저앉는다. 뛸 때 항아리 더미 옆에 서 있다가 비키면 박혀서 못 움직인다.', s2: '할멈이 실을 걸면 옥색 고리 밖으로 달려 끊자. “멈춰!”가 뜨면 손을 떼고 가만히 있으면 된다.', s3: '둘이 마주 보고 달려올 때 가운데 서 있다가 비키면, 둘이 부딪혀 함께 쓰러진다.' };
