// 아직 못 찾은 것의 귀띔과, 아직 잠긴 놀이의 소개. shelf.js 다음에 불러온다
// 귀띔은 세 번에 나누어 들려준다: 소녀의 수수께끼, 갈라지는 곳, 하는 법 그대로. 새 결말을 찾지 못한 채 두 판이 지날 때마다 한 번 더 물어볼 수 있다
let CLUE = {
  right: ['할머니가 들려주신 그대로 읽으면, 오누이는 어디까지 올라갈까?', '3장과 5장에서 무엇을 고르느냐에 따라 갈라진다.', '3장에서도 5장에서도 ‘제대로’를 고른다.'],
  mine: ['처음부터 끝까지 내 맘대로 읽으면, 호랑이는 뭘 하고 있을까?', '3장과 5장에서 무엇을 고르느냐에 따라 갈라진다.', '3장에서도 5장에서도 ‘맘대로’를 고른다.'],
  wash: ['맘대로 시작해 놓고, 끝에서만 제대로 읽으면…?', '3장과 5장에서 서로 다르게 골라야 나온다.', '3장에서는 ‘맘대로’, 5장에서는 ‘제대로’를 고른다.'],
  face: ['얌전히 읽다가, 딱 한 번 딴생각을 하면…?', '3장과 5장에서 서로 다르게 골라야 나온다.', '3장에서는 ‘제대로’, 5장에서는 ‘맘대로’를 고른다.'],
  bam: ['밤하늘을 옷으로 입은 아이가 있었대. 제일 캄캄한 이야기를 끝까지 읽었다나 봐.', '어느 난이도로 읽느냐에 달렸다.', '지옥으로 이야기를 끝까지 읽으면 얻는다.'],
};
// 마지막으로 새것을 찾은 뒤로 몇 판을 읽었는지로 어디까지 들려줄지 정한다
const clueMax = s => { if (s.found === undefined) { s.found = s.plays || 0; store(); } return Math.min(3, 1 + Math.floor(((s.plays || 0) - s.found) / 2)); };
const clueNew = s => { s.found = s.plays || 0; s.clue = {}; };
function clueSheet(k) {
  const s = APP.s, L = CLUE[k], any = nEnd(s, TID()) || k === 'bam', box = h('div', { cls: 'clue' }), top = clueMax(s), cl = s.clue = s.clue || {}, ck = TID() === 't1' || k === 'bam' ? k : TID() + k; let n = Math.min(top, cl[ck] || 1);
  const pic = h('div', { cls: 'cpic' }, paper(k === 'bam' ? 'kidb' : ENDN[k][1])), more = btn('조금 더 알려 줘', () => { n++; draw(1); }), d = sheet(h('h2', { text: k === 'bam' ? '아직 아무도 못 입어 본 옷' : ENDN[k][2] }), pic, box, h('div', { cls: 'row' }, more, btn('알겠어', () => d.remove(), 'go')));
  const draw = snd => { cl[ck] = n; store(); if (snd) SND.play('page'); more.hidden = !any || n >= top; box.replaceChildren(...(any ? [h('p', { cls: 'q', text: '“' + L[0] + '”' }), ...L.slice(1, n).map(t => h('p', { cls: 'a', text: t })), n < 3 && n >= top ? h('small', { text: '두 판을 더 읽어도 못 찾으면 그때 더 알려 준다' }) : null].filter(Boolean) : [h('p', { cls: 'q', text: '“끝까지 읽어 보기 전에는 아무도 몰라!”' }), h('small', { text: '이야기를 한 번 끝까지 읽으면 귀띔을 들을 수 있다' })])); };
  draw(); d.querySelector('.go').focus(); return d;
}
// 결말을 본 뒤에는 책 속 소녀가 웃는다
for (const [n, c] of [['kidp', ''], ['kids', 'saek'], ['kidb', 'bam'], ['kidd', 'dok'], ['kidg', 'pung']]) LAZYP[n + 'j'] = g => { pile(g, kidParts(c ? clothArt(c) : undefined, 'ch_fj')); if (c === 'pung') pungHat(g, 262, 112, 104, 96); };
