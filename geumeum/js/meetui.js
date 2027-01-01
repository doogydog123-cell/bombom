// 처음 만난 물건의 화면: 글자가 모여 낱말이 되고, 낱말이 물건이 된다. 달 단추와 첫 무기의 이름표도 여기서 그린다. take.js 다음에 불러온다
const MU = { el: null, at: null, tags: [], id: '' };
const meetOpt = s => { const K = Object.assign({}, s.known); return { knew: K, arms: K.arm ? armsOf(s) : ['bell'], sibs: Object.keys((s.tales || {}).t1 || {}).length }; };
const knewSave = k => { const s = APP.s; if (!s || GM.auto) return; if (GI[k] && !knows(k)) return gLearn(k); s.known = Object.assign({}, s.known, { [k]: 1 }); store(); };
// 낱말을 자모로 푼다: 팽이 → ㅍ ㅐ ㅇ ㅇ ㅣ
const MUJ = [[...'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ'], [...'ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ'], ['', ...'ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ']];
const jamoOf = t => [...t].flatMap(c => { const n = c.charCodeAt(0) - 44032; return n < 0 || n > 11171 ? [] : [MUJ[0][Math.floor(n / 588)], MUJ[1][Math.floor(n % 588 / 28)], MUJ[2][n % 28]].filter(Boolean); });
const meetOff = () => { if (MU.el) MU.el.remove(); MU.el = null; MU.id = ''; };
function meetSaid(k, d) {
  if (k === 'knew') { knewSave(d); return 1; }
  if (k === 'got') { const s = APP.s; if (s) { gotOf(s)[d] = 1; store(); } return 1; }
  if (k === 'armtag') { MU.tags.forEach(q => q.el.remove()); MU.tags = (d || []).map(o => { const el = h('div', { cls: 'armt', text: o.text }); $('#says').append(el); return Object.assign({ el }, o); }); return 1; }
  if (k === 'moon') { const e = $('#ult'); e.classList.remove('lent'); e.offsetWidth; e.classList.add('lent'); meetOff(); MU.el = h('div', { cls: 'mtw pop mn' }, h('b', { text: DB.moons[d].name }), ico(d, 78)); $('#says').append(MU.el); { const q = MU.el; setTimeout(() => { if (MU.el === q && !MEET.on) meetOff(); }, 1700); } meetTick(); return 1; }
  if (k !== 'newit') return 0;
  const S = DB.skills[d.id], P = DB.passives[d.id], name = (S || P || DB.moons[d.id] || {}).name || '';
  if (d.p === 'end') { const c = MU.el && MU.el.querySelector('canvas'); if (c && S && SK.have[d.id]) { kitDraw(); takeFly({ id: d.id }, c.getBoundingClientRect()); } meetOff(); return 1; }
  if (d.p === 'in' || d.p === 'sup') {
    meetOff(); const J = jamoOf(name); MU.id = d.id; MU.from = d.from ? { x: d.from.x, z: d.from.z, t: W.t } : null; MU.el = h('div', { cls: 'mtw' }, h('div', { cls: 'jm', 'aria-hidden': 'true' }, J.map((c, i) => { const a = i / J.length * TAU - 1.2, r = 5 + (i % 2) * 1.6; return h('i', { text: c, css: `--x:${(Math.cos(a) * r).toFixed(2)}em;--y:${(Math.sin(a) * r * .7).toFixed(2)}em;--i:${i}` }); })), h('b', { text: name }));
    $('#says').append(MU.el); SND.play('quill'); if (d.p === 'sup') { const e = MU.el, id = d.id; setTimeout(() => { if (MU.el === e) meetPop(id); }, 620); setTimeout(() => { if (MU.el === e) meetOff(); }, 2900); }
  } else if (d.p === 'pop') meetPop(d.id);
  meetTick(); return 1;
}
function meetPop(id) { const e = MU.el; if (!e) return; e.classList.add('pop'); e.append(ico((DB.skills[id] || DB.passives[id]).icon, 92)); SND.play('take'); SND.play('chime'); const r = e.getBoundingClientRect(); takeBits(r.left + r.width / 2, r.top + r.height / 2); }
// 소녀를 따라다닌다. 말풍선이 머리 위에 뜨므로 물건은 옆에 둔다
function meetTick() {
  for (const q of MU.tags) { const p = toScreen(q.x, 0, q.z); q.el.style.transform = `translate(${Math.round(p[0])}px,${Math.round(p[1] + p[2] * .32)}px) translateX(-50%)`; }
  const e = MU.el; if (!e) return; const H = W.hero; let x = H.x, z = H.z, u = 1; if (MU.from) { u = clamp((W.t - MU.from.t) / .9, 0, 1); x = lerp(MU.from.x, H.x, u); z = lerp(MU.from.z, H.z, u); if (u >= 1) MU.from = null; } const p = toScreen(x, 0, z), s = p[0] > CW * .62 ? -1 : 1; e.style.transform = `translate(${Math.round(p[0] + s * p[2] * 1.75 * u)}px,${Math.round(p[1] - p[2] * (H.d.size * .55 + Math.sin(u * Math.PI) * 1.2))}px) translate(-50%,-50%)`;
}
// 달 단추: 다음에 뜰 달이 아래부터 차오른다
function moonDraw(k) {
  const c = $('#ult canvas'), g = c.getContext('2d'), m = GM.moon || 'm_wind'; g.clearRect(0, 0, 152, 152); g.beginPath(); g.arc(76, 76, 64, 0, 7); g.fillStyle = '#14162fd0'; g.fill(); const q = ico(m, 152); g.save(); g.globalAlpha = .3; g.drawImage(q, 2, 2, 148, 148); g.restore(); g.save(); g.beginPath(); g.rect(0, 140 - 128 * k, 152, 152); g.clip(); g.drawImage(q, 2, 2, 148, 148); g.restore();
  g.lineWidth = 5; g.strokeStyle = k >= 1 ? '#fff' : '#8a90c8'; g.beginPath(); g.arc(76, 76, 64, 0, 7); g.stroke(); $('#ult').classList.toggle('on', k >= 1); $('#ult').title = DB.moons[m].name + ': ' + DB.moons[m].t;
}
// ── 둘째 편 결말의 선물. 시켜서가 아니라 제가 하고 싶어서 한 첫 번째 뚝딱
const giftOf = (s, v) => { if (v !== 't2') return 0; gotOf(s).club = 1; store(); return !s.seen.giftc; };
function giftTurn(f) {
  APP.s.seen.giftc = 1; store(); const far = f === 'face', L = [['hills', 20, 6, 32], ['hills', 82, 4, 36, { f: 1 }], ...(far ? [['k_shell', 43, 61, 8]] : f === 'right' ? [['k_sang', 50, 60, 15]] : []), ...(far ? [] : [[f === 'right' ? 'clubO' : f === 'mine' ? 'clubj' : 'clubz', 24, 55, 17, { id: 'cl', m: 'sw' }]]), ['clubp', f === 'right' ? 63 : far ? 54 : 50, f === 'right' ? 62 : 57, 8, { id: 'gf', up: 34, m: 'hop' }], [WEARS[wearOf(APP.s)][1] + 'j', 76, 58, 14, { id: 'me', m: 'sw' }]];
  turnTo(L, LN('t2_gift_' + f)[0], null, 0, [[1.1, () => { snd('ttuk'); snd('wish'); if (!far) dollPuff(24, 38, '#fff2b0'); }], [1.5, () => { dollGo('gf', { up: 0, s: .7, e: 'cubic-bezier(.4,0,.8,1)', m2: 'fl', m: 'hop' }); }], [2.25, () => { snd('plop'); dollPuff(f === 'right' ? 63 : far ? 54 : 50, 50, '#ffe9a0'); }], [3.1, () => dollSay('me', 'v_gift_me', 88)], [4.4, () => { snd('take'); const e = h('div', { cls: 'giftc' }, ico('club', 54), h('span', {}, '이제 ', h('b', { text: '도깨비방망이' }), '가 카드에 나온다')); BK.el.append(e); pageBusy(1.4); setTimeout(() => e.remove(), 5200); }]]);
}
