// 소원 돌탑의 돌을 내려 주는 도깨비: 투덜대며 돌을 내리고, 품삯을 챙겨 폴짝 사라진다. meta.js 다음에 불러온다
// 셈은 부르는 쪽(meta.js)에서 먼저 끝내고 저장한다. 여기는 보여 주기만 하므로 언제 넘겨도 금화가 달라지지 않는다
const GOB = { on: null };
const gobTalk = n => n < 6 ? ['w0', '에게, 고작 이거 내리려고 불렀어?', '그래도 와 줘서 고마워!'] : n < 30 ? ['w1', '뭐 이렇게 소원을 많이 빌었어! 투덜투덜…', '하나하나 다 소중하단 말이야!'] : ['w2', '헉, 헉… 이걸 언제 다 쌓은 거야!', '나도 세어 보다가 잠들었어…'];
const gobUp = (x, y, z) => toScreen(x, y * Math.cos(VIEW.pitch), z - y * Math.sin(VIEW.pitch)); // 서 있는 그림에서 발끝부터 y만큼 위
function gobSay(who, text, sec, x, y, z) { const G = GOB.on; for (const b of G.B) if (b.who === who) b.t = 0; const el = h('div', { cls: 'sy talk gobs ' + who, text }); $('#scr').append(el); G.B.push({ who, el, t: sec, x, y, z }); }
// o: { n 돌의 수, fee 품삯, x 탑의 자리, H 탑의 높이, art(k) 돌 k개짜리 탑을 그리기, end() }
function gobRun(o) {
  const G = GOB.on = Object.assign({ t: 0, B: [], C: [], k: o.n, gx: o.x - 6.4, gy: 0, f: 1, face: 'dk_n', hit: 0, i: 0, a: 1 }, o), T = gobTalk(o.n), many = Math.min(1, o.n / 40), work = 1.5 + many * 1.6, t0 = 3.1, t1 = t0 + work; APP.busy = 1; $('.tower').classList.add('gob');
  G.E = [[.1, () => SND.play('popup')], [.95, () => { SND.play('ttuk'); fx('step_big', G.gx, 0, 1.2, { s: .8 }); }], [1.05, () => gobSay('gob', T[1], 2.1, () => G.gx, 3.4, 1.2)], [2.2, () => { gobSay('hero', T[2], 1.7, () => W.hero.x, 1.9, W.hero.z); play(W.hero.an, 'talk' in (DB.motions.child || {}) ? 'talk' : 'wave', 1, .1, 1); }], [t1 + .3, () => { G.face = 'dk_g'; gobSay('gob', '에헴, 품삯은 받아야지!', 2, () => G.gx, 3.4, 1.2); }], [t1 + .8, () => { for (let i = 0; i < 12; i++) G.C.push({ t: -i * .07, x: o.x + Math.random() - .5, y: .6 + Math.random() }); const e = h('div', { cls: 'gobf' }, `품삯 ${o.fee.toLocaleString('ko-KR')}닢`), p = gobUp(G.gx, 4.75, 1.2); e.style.cssText = `left:${p[0]}px;top:${p[1]}px`; $('#scr').append(e); G.F = e; }], [t1 + 2.5, () => { G.out = 0; SND.play('swipe'); }], [t1 + 3.3, () => gobEnd()]];
  G.t0 = t0; G.t1 = t1; G.key = e => { if (['Space', 'Enter', 'Escape', 'KeyS'].includes(e.code) || e.type === 'pointerdown') { e.preventDefault(); e.stopImmediatePropagation(); if (G.t > .35) gobEnd(); } }; addEventListener('keydown', G.key, true); addEventListener('pointerdown', G.key, true);
}
function gobEnd() { const G = GOB.on; if (!G) return; GOB.on = null; removeEventListener('keydown', G.key, true); removeEventListener('pointerdown', G.key, true); for (const b of G.B) b.el.remove(); if (G.F) G.F.remove(); APP.busy = 0; const e = $('.tower'); if (e) e.classList.remove('gob'); G.art(0); if (G.end && APP.scr === 'tower') G.end(); }
function gobStep(dt) {
  const G = GOB.on, fo = W.focus; if (APP.scr !== 'tower') return G ? gobEnd() : 0;
  // 도깨비가 있는 동안에는 탑을 화면 가운데에 두고, 떠나면 제자리로 돌아온다
  if (fo) { if (fo.x0 === undefined) { fo.x0 = fo.x; GOB.c = 0; } GOB.c = clamp(GOB.c + (G ? dt : -dt) / .6, 0, 1); if (G) GOB.x = G.x - .5; if (GOB.x !== undefined) fo.x = lerp(fo.x0, GOB.x, GOB.c * GOB.c * (3 - 2 * GOB.c)); }
  if (!G) return; G.t += dt; while (G.i < G.E.length && G.t >= G.E[G.i][0]) { G.E[G.i++][1](); if (!GOB.on) return; }
  // 폴짝폴짝 들어와서, 방망이로 톡톡 치며 돌을 내리고, 금화를 챙겨 폴짝 사라진다
  const home = G.x - 2.75; if (G.t < 1) { const q = Math.min(1, G.t / .95); G.gx = lerp(G.x - 6.4, home, q); G.gy = Math.abs(Math.sin(q * Math.PI * 2)) * 1.1; } else if (G.out === undefined) { G.gx = home; G.gy = G.t > G.t1 + .3 ? Math.abs(Math.sin((G.t - G.t1) * 7)) * .18 : 0; } else { G.out += dt / .75; const q = Math.min(1, G.out); G.gx = home - q * 1.2; G.gy = Math.sin(q * Math.PI) * 2.2; G.a = 1 - Math.max(0, q - .75) * 4; if (q >= 1 && !G.pf) { G.pf = 1; fx('pop', G.gx, 0, 1.2, { s: 1.5 }); SND.play('pop'); } }
  if (G.t > G.t0 && G.k > 0) { const k = Math.max(0, Math.round(G.n * (1 - (G.t - G.t0) / (G.t1 - G.t0)))); G.hit -= dt * 5; if (k < G.k && (G.w = (G.w || 0) - dt) <= 0) { G.w = .17; G.k = k; G.hit = 1; G.art(k); SND.play('stone', Math.min(11, Math.floor(k / 5))); const y = (508 - coneTop(Math.max(1, k))) / 512 * G.H; fx('ttkpop', G.x + (Math.random() - .5) * 1.4, y, .4, { s: .6 }); fx('step_big', G.x + (Math.random() < .5 ? -1 : 1) * (1.4 + Math.random()), 0, .6, { s: .5 }); } } else G.hit = Math.max(0, G.hit - dt * 5);
  if (G.t >= G.t1 && G.k) { G.k = 0; G.art(0); } G.face = G.t > G.t1 + .3 ? 'dk_g' : G.n >= 30 && G.t > 1 ? 'dk_w' : 'dk_n';
  for (const c of G.C) { const o = c.t; c.t += dt / .6; if (o < 1 && c.t >= 1) SND.play('coin'); } G.C = G.C.filter(c => c.t < 1);
  for (const b of G.B) { b.t -= dt; const p = gobUp(b.x(), b.y, b.z), w = b.el.offsetWidth, H = b.el.offsetHeight; b.el.style.transform = `translate(${clamp(p[0] - w / 2, 8, CW - w - 8)}px,${Math.max(8, p[1] - H - 8)}px)`; if (b.t <= 0) b.el.remove(); } G.B = G.B.filter(b => b.t > 0);
}
function gobDraw(t) {
  const G = GOB.on; if (!G || G.pf) return; const c = Math.cos(VIEW.pitch), s = Math.sin(VIEW.pitch), z = 1.2, w = Math.sin(t * 6) * .02 + (G.t > G.t0 && G.t < G.t1 ? Math.max(0, G.hit) * .24 : 0), S = 3.5; sha(G.gx, z, 2.1 * (1 - G.gy * .12), .7); put('stand', G.face, G.gx, G.gy * c, z - G.gy * s, S, S, { lit: 1, rot: -w, k: z, a: G.a }); put('over', 'glow', G.gx - .1, (G.gy + 3.1) * c, z - (G.gy + 3.1) * s, 1.2, 1.2, { m: 2, add: 1, c: [.4, .85, 1], a: .55 * G.a });
  for (const q of G.C) if (q.t > 0) { const x = lerp(q.x, G.gx + .4, q.t), y = lerp(q.y, 1.2, q.t) + Math.sin(q.t * Math.PI) * 1.8; put('over', 'coin', x, y * c, z - y * s, .6, .6, { m: 2, rot: q.t * 9 }); }
}
