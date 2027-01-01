// 이야기 장면 넘기기: 톡 누르면 다음 대목, 꾹 1초 누르면 모두 건너뛴다. 스페이스와 화면 아무 데나 똑같다. 그리고 장 이름 책갈피, 흩어지는 글자. pageui.js 다음에 불러온다
const SKIP = { on: 0, t: 0, vis: '' };
const skipKind = () => APP.scr === 'tale' ? (APP.next ? 'tale' : '') : APP.scr === 'play' && !APP.pause && !APP.kit && !GM.ask && GM.book && (MEET.on || TL.mv || TL.lull && TL.aft && !TL.aft.ok && TL.dq.length || TL.turn && TL.turn.back && TL.turn.t > .7 || TL.rest || TL.seal && TL.seal.st > 0) ? 'mv' : '';
const skipAll = k => k === 'mv' ? MEET.on ? MEET.skip(1) : TL.mvSkip() : APP.skipAll && APP.skipAll();
// 누르기 시작. 싸우다가 누르고 있던 것은 세지 않는다: 장면이 흐르는 동안 새로 눌러야 한다
function skipDown(how, x, y) { const k = skipKind(); if (!k) return 0; if (!SKIP.on) Object.assign(SKIP, { on: 1, k, how, x, y, t: performance.now(), eat: 0 }); return 1; }
function skipUp(how) { if (!SKIP.on || SKIP.how !== how) return; const q = performance.now() - SKIP.t, k = SKIP.k; SKIP.on = 0; if (k !== skipKind()) return; const all = k === 'mv' || APP.skipAll; if (all && q > 380) { SKIP.eat = how === 'mouse' ? 1 : 0; return; } if (k === 'mv') MEET.on ? MEET.skip() : TL.mvNext(); else if (how !== 'mouse' && APP.next) APP.next(); }
// 마우스를 누른 채 걷는 사람은 걷는 중에 장면이 넘어가면 안 되니, 꾹 누르기는 스페이스로만 받는다
function skipMove(x, y) { if (SKIP.on && SKIP.how === 'mouse' && hyp(x - SKIP.x, y - SKIP.y) > 26) SKIP.on = 0; }
addEventListener('click', e => { if (SKIP.eat) { SKIP.eat = 0; e.stopPropagation(); e.preventDefault(); } }, true); addEventListener('blur', () => SKIP.on = 0);
function skipTick() {
  const e = $('#skip'), k = skipKind(), all = k === 'mv' || k && APP.skipAll; if (k !== 'mv' && MOUSE.on && APP.scr === 'play') { SKIP.mw = (SKIP.mw || 0) + 1; if (SKIP.mw > 60) SKIP.steer = 1; } else if (!MOUSE.on) SKIP.mw = 0;
  if (SKIP.on && (SKIP.k !== k || SKIP.how === 'mouse' && k === 'mv' && SKIP.steer && performance.now() - SKIP.t > 380)) SKIP.on = 0; const q = SKIP.on && all ? clamp((performance.now() - SKIP.t - 160) / 840, 0, 1) : 0;
  const v = all ? k + (((APP.s || {}).seen || {}).skips > 5 ? ' few' : '') : ''; if (v !== SKIP.vis) { SKIP.vis = v; e.className = v ? 'on ' + v.replace('tale', 'intale') : ''; document.body.classList.toggle('mv', k === 'mv'); if (v && !e.firstChild) { e.innerHTML = '<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="19"/><circle class="f" cx="24" cy="24" r="19" pathLength="100"/><path d="M16 16l9 8-9 8zM27 16l9 8-9 8z"/></svg><span></span>'; } if (v) e.querySelector('span').replaceChildren(h('b', { text: '톡' }), ' 다음', h('b', { text: '꾹' }), ' 건너뛰기'); }
  if (v) { e.querySelector('.f').style.strokeDashoffset = 100 - q * 100; e.classList.toggle('hold', q > 0); }
  if (q >= 1) { SKIP.on = 0; SKIP.eat = SKIP.how === 'mouse' ? 1 : 0; SND.play('page'); skipAll(SKIP.k); }
}
// 장면이 열릴 때: 본 적이 있고 설정을 켜 두었으면 저절로 건너뛴다
function mvSeen(M) { const s = APP.s; if (!s || GM.auto) return; const D = s.mvs = s.mvs || {}, was = D[M.k]; D[M.k] = 1; if (!M.talk) s.seen.skips = (s.seen.skips || 0) + 1; store(); if (was && SAVE.opt.again && M.k !== 'arm') M.auto = 1; }

// ── 장 이름: 한가운데에 섰다가 작아지며 하트 아래 책갈피로 들어간다
function bmSet(P, show) { const e = $('#bm'); if (!GM.book || !P) { e.className = ''; return; } e.replaceChildren(h('small', { text: GM.S.name }), h('b', { text: `${P.no}장 ${P.name}` })); if (show) e.className = 'on'; }
function chapIn() {
  APP.chapE = 0; const e = $('#chap'), b = e.querySelector('.t>b'), m = $('#bm'); bmSet(TL.P); if (!b || !e.classList.contains('open')) return bmSet(TL.P, 1); m.className = 'pre'; const a = b.getBoundingClientRect(), c = m.querySelector('b').getBoundingClientRect(); e.classList.add('go'); b.style.transformOrigin = '0 0';
  if (b.animate && !matchMedia('(prefers-reduced-motion:reduce)').matches) b.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${c.left - a.left}px,${c.top - a.top}px) scale(${c.width / a.width},${c.height / a.height})`, opacity: .85 }], { duration: 480, easing: 'cubic-bezier(.55,0,.25,1)', fill: 'forwards' }); APP.chapT = setTimeout(() => { chapOff(); if (APP.scr === 'play') m.className = 'on'; }, 470);
}
const chapTick = () => { if (APP.chapE && (W.t > APP.chapE || !TL.on)) chapIn(); };

// ── 또렷하던 문장이 와르르 흩어진다. 흐려진 자국만 남고, 그것을 되살리는 것이 이 장에서 할 일이다
function lineScatter() {
  const e = $('#line'), A = LINE.A; if (!A.length || !e.animate || matchMedia('(prefers-reduced-motion:reduce)').matches) return; const o = e.getBoundingClientRect(), R = seedR(LINE.n + 3);
  A.forEach((q, i) => { if (!q.textContent.trim()) return; const r = q.getBoundingClientRect(), f = h('i', { cls: 'fly', text: q.textContent, css: `left:${r.left - o.left}px;top:${r.top - o.top}px` }); e.append(f); const x = (R() - .5) * 26, y = -(5 + R() * 11), a = (R() - .5) * 700, T = 1000 + R() * 700; f.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${x * .5}em,${y}em) rotate(${a * .5}deg) scale(1.25)`, opacity: 1, offset: .42, easing: 'cubic-bezier(.5,0,.9,.6)' }, { transform: `translate(${x}em,${y * .3 + 2}em) rotate(${a}deg) scale(.6)`, opacity: 0 }], { duration: T, delay: i * 9, easing: 'cubic-bezier(.1,.7,.4,1)', fill: 'both' }).onfinish = () => f.remove(); });
}
