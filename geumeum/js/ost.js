// 노래: 장면을 보고 어느 곡의 어느 마디를 틀지 정한다. sound.js 다음에 불러온다
// 파일은 music/s00.js 처럼 글자로 담긴 노래라, 필요할 때 하나씩 불러와 푼다. 못 불러오면 전처럼 sound.js 가 만든 음악이 나온다
const OSTD = {};
const OST = (() => {
  // bpm 빠르기, n 되풀이할 마디 수(가락이 맞아떨어지는 곳에서 자른다), g 크기. sec 은 한 곡을 나누어 쓸 때 [처음 마디, 끝 마디, 크기]
  const S = {
    s00: { name: '할머니의 책', bpm: 80, n: 16, g: .32 }, s01: { name: '첫 고개', bpm: 104, n: 16, g: .62 }, s02: { name: '호랑이의 욕심', bpm: 120, n: 16, g: .64 }, s03: { name: '문 앞 그림자', bpm: 132, n: 32, g: .64 },
    s04a: { name: '달빛 우물', bpm: 112, n: 16, g: .64 }, s04b: { name: '부엌 소동', bpm: 128, n: 32, g: .64 }, s05: { name: '하늘로', bpm: 144, n: 32, g: .64 },
    s06: { name: '마지막 싸움', bpm: 152, n: 32, g: .6, sec: { a: [0, 8, 1.1], b: [8, 24, .6], c: [24, 32, 1] } }, s07: { name: '해와 달', bpm: 84, n: 16, g: .62 },
    // 둘째 편. 원래 소리가 첫 편보다 작게 만들어져 있어 크기를 올려 맞춘다
    s11: { name: '개암 한 알, 딱!', bpm: 100, n: 32, g: 1.08 }, s12: { name: '빈집에 누가 왔다', bpm: 96, n: 24, g: 1.02 }, s13: { name: '뚝딱! 도깨비 잔치', bpm: 132, n: 32, g: 1.06 }, s14a: { name: '금이 너무 많은 마을', bpm: 108, n: 32, g: 1.05 }, s14b: { name: '뭐든지 뚝딱 가게', bpm: 124, n: 32, g: 1.08 }, s15: { name: '달아난 방망이', bpm: 140, n: 32, g: 1.06 }, s16: { name: '책이 안 덮이는 밤', bpm: 120, n: 32, g: 1.08 },
    s17a: { name: '방망이의 속마음', bpm: 150, n: 16, g: .95 }, s17b: { name: '내 소원은 누가 들어주지?', bpm: 150, n: 32, g: 1.42 }, s17c: { name: '네 소원은 무엇이니?', bpm: 75, n: 16, g: 1.02 }, s18: { name: '방망이에게 주는 콩떡', bpm: 80, n: 16, g: .98 },
    // 여섯째 편. 크기는 둘째 편과 같게 만들어져 있다. s53a 의 b 는 청이의 콧노래가 나오는 뒤쪽 여덟 마디. env 는 [처음 크기, [마디, 크기]…]: s58 은 거문고 하나로 시작하는 앞 네 마디가 너무 작아서 올린다
    s51: { name: '언 개천', bpm: 84, n: 20, g: 1.04 }, s52: { name: '쌀 삼백 석', bpm: 96, n: 24, g: 1.05 }, s53a: { name: '떠나는 새벽', bpm: 66, n: 16, g: 1, sec: { b: [8, 16, 1] } }, s53b: { name: '기우는 배', bpm: 132, n: 32, g: 1.12 }, s54a: { name: '용궁', bpm: 88, n: 20, g: 1.05 }, s54b: { name: '고래 등', bpm: 116, n: 28, g: 1.06 }, s55: { name: '황성 가는 길', bpm: 104, n: 24, g: 1.06 }, s56: { name: '연등 잔치', bpm: 108, n: 28, g: 1.06 },
    s57a: { name: '인당수와 이야기', bpm: 72, n: 16, g: .95 }, s57b: { name: '인당수와 싸움', bpm: 140, n: 36, g: 1.42 }, s57c: { name: '깜깜한 북소리', bpm: 100, n: 20, g: 1.25 }, s58: { name: '눈을 뜨다', bpm: 72, n: 16, g: 1, env: [2, [1, 2], [3.5, 2], [4, 1.25], [8, 1.1], [12, 1]] },
  }, PAGE = { v1: 's51', v2: 's52', v3: 's53b', v4r: 's54a', v4m: 's54b', v5: 's55', v6: 's56', q1: 's11', q2: 's12', q3: 's13', q4r: 's14a', q4m: 's14b', q5: 's15', q6: 's16', p1: 's01', p2: 's02', p3: 's03', p4r: 's04a', p4m: 's04b', p5: 's05', p6: 's03' }, NEXT = { s00: ['s01'], s01: ['s02'], s02: ['s03'], s04a: ['s05'], s04b: ['s05'], s05: ['s03', 's06'], s06: ['s07'] };
  // 여섯째 편: 결말마다의 노래와, 미리 불러 둘 다음 노래(길에 따라 다르다)
  const ENDS6 = { right: 's58', face: 's58', wash: 's54b', mine: 's54b' }, whale = () => TL.path && TL.path.a === 'mine', page6 = n => TL.P && TL.P.no === n;
  const NEXT6 = { s00: () => ['s51'], s51: () => ['s52'], s52: () => ['s53a'], s53a: () => page6(3) ? ['s54a'] : ['s53b'], s53b: () => page6(6) ? ['s57a', 's57b'] : ['s53a', 's54a'], s54a: () => [whale() ? 's54b' : 's56', 's55'], s54b: () => ['s56', 's55'], s55: () => ['s56'], s56: () => page6(6) ? ['s53b', 's57a'] : ['s55'], s57a: () => ['s57b'], s57b: () => ['s57c', 's57a'], s57c: () => ['s57b', ENDS6[TL.endOf()] || 's58'] };
  const ENDS = { right: 's07', wash: 's07', mine: 's04b', face: 's04a' }, ENDS2 = { right: 's18', wash: 's12', mine: 's13', face: 's18' }, NEXT2 = { s00: ['s11'], s11: ['s12'], s12: ['s13'], s13: ['s14a', 's14b'], s14a: ['s15'], s14b: ['s15'], s15: ['s16'], s16: ['s17a', 's17b'], s17b: ['s17c'], s17c: ['s18'] }, two = () => typeof APP !== 'undefined' && APP.tale === 't2', three = () => typeof APP !== 'undefined' && ['t3', 't4', 't5'].includes(APP.tale), six = () => typeof APP !== 'undefined' && APP.tale === 't6', BUF = {}, st = {}, used = []; let ac = null, cur = null, lv = 0;
  // 지금 틀 곡. null 이면 옛 음악에 맡기고, 0 이면 조용히 한다
  function want(mode) {
    if (S[mode]) return [mode]; if (mode === 'title') return ['s00']; if (mode.startsWith('end_')) return three() ? null : [(two() ? ENDS2 : six() ? ENDS6 : ENDS)[mode.slice(4)] || (six() ? 's58' : 's07')]; if (typeof APP === 'undefined') return null; if (mode === 'hub') return APP.dream ? null : ['s00'];
    if (!GM.book || APP.scr !== 'play') return mode === 'none' ? 0 : null; if (GM.st === 'dead' || TL.turn && TL.turn.back) return 0; // 되감는 동안에는 책장 넘어가는 소리만 들린다
    if (three()) return GM.st === 'clear' && mode === 'none' ? 0 : null; // 셋째, 넷째, 다섯째 편은 받은 노래가 아직 없어 sound.js 의 '영감의 노래', '두레박 노래'가 나온다
    if (six()) return want6();
    const M = TL.mv, P = TL.P && TL.P.id; if (GM.night) return GM.st === 'clear' ? 0 : GM.nt && GM.nt.L.some(e => e.id === 'tgking' || e.id === 'clubK') ? two() ? ['s17b'] : ['s06', 'b'] : PAGE[P] ? [PAGE[P]] : null;
    // 둘째 편의 마지막 싸움: 대화는 쓸쓸하게, 싸움은 거세게, 말을 해 주고 나면 같은 가락이 자장가로 풀린다
    if (two()) { const B = TL.bs, S = B && B.say; if (M && M.k === 'boss') return [M.aw ? 's17b' : 's17a']; if (GM.st === 'clear') return cur && cur.id.startsWith('s17') ? ['s17c'] : 0; if (B || GM.st === 'boss' || GM.st === 'enter') return [S ? S.end ? 's17c' : 's17a' : 's17b']; return PAGE[P] ? [PAGE[P]] : null; }
    if (M && M.k === 'boss') return ['s06', M.aw ? 'b' : 'a']; if (TL.bs || GM.st === 'boss' || GM.st === 'enter') return GM.st === 'clear' || TL.bs && TL.bs.ost ? ['s06', 'c'] : ['s06', 'b']; if (GM.st === 'clear') return cur && cur.id === 's06' ? ['s06', 'c'] : 0; return PAGE[P] ? [PAGE[P]] : null;
  }
  // 여섯째 편: 장면이 적어 둔 노래(TL.ost6)가 먼저다. 마지막 싸움은 싸움, 깜깜한 북소리, 싸움, 물결 놀이와 이야기 차례로 바뀐다
  function want6() {
    const B = TL.bs, P = TL.P && TL.P.id; if (GM.st === 'clear') return cur && cur.id.startsWith('s57') ? ['s57a'] : 0; if (GM.night) return GM.nt && GM.nt.L.some(e => e.id === 'indang') ? ['s57b'] : PAGE[P] ? [PAGE[P]] : null;
    if (B) return [B.say ? 's57a' : B.s === 1 ? 's57c' : 's57b']; if (GM.st === 'boss' || GM.st === 'enter') return ['s57b']; if (TL.ost6) return TL.ost6.split(':'); return PAGE[P] ? [PAGE[P]] : null;
  }
  function load(id) {
    if (st[id]) return; st[id] = 1; const fin = () => { const d = OSTD[id]; if (!d) { st[id] = -1; return; } delete OSTD[id]; const s = atob(d), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); ac.decodeAudioData(u.buffer).then(b => { BUF[id] = b; st[id] = 2; }, () => st[id] = -1); };
    if (OSTD[id]) return fin(); const e = document.createElement('script'); e.src = `music/${id}.js`; e.onload = () => { e.remove(); fin(); }; e.onerror = () => { e.remove(); st[id] = -1; }; document.head.append(e);
  }
  // 풀어 둔 노래는 자리를 많이 차지하므로 최근에 쓴 넷만 남긴다
  const touch = id => { const i = used.indexOf(id); if (i >= 0) used.splice(i, 1); used.push(id); while (used.length > 4) { const o = used.shift(); delete BUF[o]; delete st[o]; } };
  const fade = (c, sec) => { if (!c) return; const t = ac.currentTime; c.gain.gain.cancelScheduledValues(t); c.gain.gain.setTargetAtTime(0, t, sec / 3); for (const s of c.src) try { s.stop(t + sec * 1.6); } catch (e) { } };
  function begin(id, sec, out) {
    const q = S[id], bar = 240 / q.bpm, [a, b, g] = sec ? q.sec[sec] : [0, q.n, q.g], C = (DB.snd && DB.snd['m_' + id]) || {}, rate = (C.sp || 1) * 2 ** ((C.p || 0) / 12), same = cur && cur.id === id, t = ac.currentTime + .03; fade(cur, same ? .06 : .9);
    const e = ac.createGain(), v = Math.max(.0001, g * (C.v === undefined ? 1 : C.v)); e.gain.setValueAtTime(cur && !same ? .0001 : v, t); if (cur && !same) e.gain.linearRampToValueAtTime(v, t + .5); e.connect(out);
    cur = { id, sec, key: id + (sec || ''), gain: e, src: [], from: a * bar, len: (b - a) * bar / rate, rate, next: t, beat: 0, t0: t, eighth: bar / 8 / rate, once: sec === 'c', n: 0 }; touch(id); for (const k of (six() ? NEXT6[id] && NEXT6[id]() : (two() ? NEXT2 : three() ? {} : NEXT)[id]) || []) if (!st[k]) setTimeout(() => ac && load(k), 1500);
  }
  // 한 바퀴씩 이어 붙인다. 앞 바퀴의 끝을 아주 짧게 겹쳐 튀는 소리를 막는다
  function lap() { const c = cur, s = ac.createBufferSource(), g = ac.createGain(), t = c.next, e = t + c.len, V = !c.sec && S[c.id].env || [1]; s.buffer = BUF[c.id]; s.playbackRate.value = c.rate; g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(c.n ? 1 : V[0], t + .005); for (const [b, v] of V.slice(1)) g.gain.linearRampToValueAtTime(v, t + b * c.eighth * 8); g.gain.setValueAtTime(1, e - .005); g.gain.linearRampToValueAtTime(0, e + .04); s.connect(g); g.connect(c.gain); s.start(t, c.from); s.stop(e + .06); c.src = c.src.slice(-1).concat(s); c.next = c.once ? Infinity : e; c.n++; }
  // 위험이 커지면 곡 위에 북을 얹는다. 북은 늘 곡의 박자에 맞고, 세기는 마디가 바뀔 때만 달라진다
  const danger = () => typeof GM === 'undefined' || !GM.book || GM.st !== 'run' && GM.st !== 'boss' || TL.halt || GM.ask ? 0 : W.hero.hp <= 1 || TL.duel || (typeof WV !== 'undefined' && WV.on.length > 1) ? 2 : W.en.length > 28 || (typeof WV !== 'undefined' && WV.on.length) ? 1 : 0;
  const HUSH = ['s17a', 's17c', 's53a', 's57a', 's57c', 's58']; // 조용해야 하거나 제 북이 또렷해야 하는 곡에는 얹지 않는다
  function drums(out, D) {
    const c = cur; while (c.t0 + c.beat * c.eighth < ac.currentTime + .28) {
      const i = c.beat % 8, t = c.t0 + c.beat++ * c.eighth; if (t < ac.currentTime - .02) continue; if (c.once && t > c.t0 + c.len) break; if (i === 0) lv = HUSH.includes(c.id) ? 0 : danger();
      if (c.sec === 'a') { const w = Math.floor((c.beat - 1) / 8) % 4; if (i === 0) D.kung(t, .3, out); if (i === 3) D.kung(t, .17, out); if (i === 4) D.deok(t, .08, out); if (w === 3 && i > 4) D.kung(t, .12 + (i - 4) * .05, out); } else if (c.sec === 'c') { if (i === 0 || i === 4) D.kung(t, .26, out); }
      else if (lv) { if (i === 0 || i === 4 || lv > 1 && i === 3) D.kung(t, .12 + lv * .05, out); if (i === 2 || i === 6) D.deok(t, .04 + lv * .02, out); if (lv > 1 && i % 2) D.deok(t, .03, out); }
    }
  }
  return {
    S, get cur() { return cur && { key: cur.key, laps: cur.n, lv }; }, st, load, want, peek: id => BUF[id],
    // 지금 나오는 곡이 id 이면, 팔분음표 k개를 한 박자로 세어 몇째 박자인지(n)와 그 박자가 시작된 뒤 지난 때(t, 초). 그 곡이 아니면 null
    beat(id, k) { const x = cur && cur.id === id && ac && ac.state === 'running' ? ac.currentTime - cur.t0 : -1, L = x < 0 ? 1 : cur.eighth * k; return x < 0 ? null : { n: Math.floor(x / L), t: x % L }; },
    // sound.js 가 0.06초마다 부른다. 1을 돌려주면 옛 음악은 쉰다
    tick(c, out, mode, D) {
      if (ac !== c) { ac = c; cur = null; } const w = want(mode); if (w === null) { fade(cur, .5); cur = null; return 0; } if (!w) { if (cur) fade(cur, 1.2); cur = null; return 1; }
      const [id, sec] = w; load(id); if (st[id] < 0) { fade(cur, .5); cur = null; return mode === id ? 1 : 0; } if (!BUF[id]) return 1; if (!cur || cur.key !== id + (sec || '')) begin(id, sec, out); while (cur.next < ac.currentTime + .3) lap(); drums(out, D); return 1;
    },
  };
})();
