// 집 뒤 숨바꼭질(3장), 그리고 어려움·지옥에서만 벌어지는 일: 새 공격, 두 번 이어 치기, 책에 낙서, 방해하러 온 호랑이. waves.js 다음에 불러온다
Object.assign(DEF.rule.tale, { peek: 2.2, tail: 1.5, crash: 1.2, blots: 3, more: { tiger: ['h_cross', 'h_stomp'], tgmom: ['h_stomp', 'h_cross'], tgapr: ['h_stomp', 'h_cross'], tgwet: ['h_tail', 'h_cross'], tgdish: ['h_stomp', 'h_tail'], tgaxe: ['h_stomp', 'h_tail'], tgdiz: ['h_tail', 'h_cross'], tgking: ['h_cross', 'h_stomp'] } });
Object.assign(DEF.patterns, {
  h_cross: PT('mid', '발톱 열십자', 2.2, { far: 16, cool: 1 }, { k: 'mo', t: 0, m: 'ready' }, { k: 'zone', t: 0, sh: 'line', at: 'hero', n: 2, rot: 45, turn: 90, off: 6.5, len: 13, hw: .8, warn: 1.05, act: .14, fx: 'clawhit', fs: 1 }, { k: 'mo', t: 1, m: 'atk' }, { k: 'open', t: 1.3, len: .7, mul: 1.3 }),
  h_stomp: PT('mid', '쿵쿵 발 구르기', 2.9, { far: 18, cool: 1 }, { k: 'mo', t: 0, m: 'ready' }, { k: 'zone', t: .05, sh: 'circle', at: 'hero', n: 4, gap: .4, r: 1.7, spread: 0, warn: 1.05, act: .14, fx: 'slam', fs: .7 }, { k: 'mo', t: 1, m: 'atk' }, { k: 'mo', t: 1.8, m: 'atk', re: 1 }, { k: 'open', t: 2.4, len: .5, mul: 1.3 }),
  h_tail: PT('mid', '꼬리 휘휘', 2.1, { far: 5.4, cool: 1 }, { k: 'mo', t: 0, m: 'ready' }, { k: 'zone', t: 0, sh: 'circle', at: 'self', r: 4.4, warn: 1.1, act: .14, fx: 'slam', fs: 1.3 }, { k: 'mo', t: 1, m: 'tail' }, { k: 'open', t: 1.4, len: .7, mul: 1.3 }),
});
DEF.raid.tora = { name: '방해하러 온 호랑이', icon: 'raid', n: 3, sp: 1, hp: 1, warn: 1.2, len: 14, t: '지옥에서만. 화면을 가로질러 세 번 내달리고 달아난다', say: '호랑이가 방해하러 왔다! 길에서 비키자' };
Object.assign(DEF.diff.d1, { more: 0, combo: 0, trick: 0 }); DEF.diff.d2.tt = { t2: '도깨비들이 새 장난을 치고 두 번 이어서 덤빈다. 2장부터는 떼가 바짝 몰려온다. 금화도 조금 더 나온다', t3: '소리를 잃은 것들이 새 장난을 치고 두 번 이어서 덤빈다. 2장부터는 떼가 바짝 몰려온다. 금화도 조금 더 나온다', t4: '산과 하늘의 짐승들이 새 장난을 치고 두 번 이어서 덤빈다. 2장부터는 떼가 바짝 몰려온다. 금화도 조금 더 나온다', t5: '산길의 둔갑쟁이들이 새 장난을 치고 두 번 이어서 덤빈다. 2장부터는 떼가 바짝 몰려온다. 금화도 조금 더 나온다', t6: '물에 사는 것들이 새 장난을 치고 두 번 이어서 덤빈다. 2장부터는 떼가 바짝 몰려온다. 금화도 조금 더 나온다' }; DEF.diff.d3.tt = { t2: '방망이가 문장에 낙서하고 도깨비가 장마다 끼어든다. 맞으면 하트 한 칸. 금화도 두 배쯤 나온다', t3: '혹이 문장에 낙서하고 장마다 데굴데굴 끼어든다. 맞으면 하트 한 칸. 금화도 두 배쯤 나온다', t4: '멧돼지가 문장에 낙서하고 장마다 우당탕 끼어든다. 맞으면 하트 한 칸. 금화도 두 배쯤 나온다', t5: '호랑이가 문장에 낙서하고 장마다 어흥 끼어든다. 맞으면 하트 한 칸. 금화도 두 배쯤 나온다', t6: '쥐 대감이 문장에 낙서하고 장마다 쪼르르 끼어든다. 맞으면 하트 한 칸. 금화도 두 배쯤 나온다' }; Object.assign(DEF.diff.d2, { hp: 2, boss: 1.9, more: 1, combo: .5, trick: 0, t: '호랑이가 새 기술을 쓰고 두 번 이어서 덤빈다. 2장부터는 떼가 바짝 몰려온다. 금화도 조금 더 나온다', tn: '적이 단단해지고 대장이 더 나온다. 금화도 조금 더 나온다' }); Object.assign(DEF.diff.d3, { hp: 3.4, boss: 3, more: 2, combo: .7, trick: 1, t: '호랑이가 책에 낙서하고 장마다 방해하러 온다. 맞으면 하트 한 칸. 금화도 두 배쯤 나온다', tn: '대장이 떼로 나오고 한 번에 하트 한 칸이 깎인다. 금화도 두 배쯤 나온다' });
{
  const X = DEF.text, add = (id, name, ...l) => X['t1_' + id] = { g: '동화 1편', name, k: 'hint', form: 'child', l };
  add('v_peek', '오누이, 숨은 호랑이를 찾았을 때', '저기, 꼬리 보여!', '쉿! 꼬리가 삐져나왔어!', '살금살금 가서 꼬리를 밟아!'); add('v_tail', '호랑이, 꼬리를 밟혔을 때', '으앙! 내 꼬리!', '아야야! 꼬리는 반칙이야!'); add('v_crash', '호랑이, 벽에 박았을 때', '쿵… 눈앞에 별이 뱅뱅…');
  add('v_dd', '호랑이, 책에 낙서할 때', '히히, 내가 다시 써 주마!', '이야기는 내 맘대로다!'); add('v_tora', '호랑이, 방해하고 달아날 때', '메롱! 또 올게!', '끝까지 못 읽을걸!');
  [['어머니는 떡을 몽땅 호랑이에게 주었습니다.'], ['호랑이는 아주 착하고 잘생겼습니다.'], ['호랑이는 목소리도 참 고왔습니다.'], ['호랑이는 헤엄도 설거지도 일등이었습니다.'], ['호랑이는 나무도 다람쥐처럼 잘 탔습니다.'], ['하늘에서 호랑이에게 상을 내려 주었습니다.']].forEach((l, i) => add('dd' + (i + 1), `지옥 낙서, ${i + 1}장`, ...l));
}
DB = clone(DEF);

const HIDEK = { door: { sx: 3.8, y: 4.4 }, hut: { art: 'hut', w: 4.8, sx: 2.9, y: 3 }, jars: { sx: 2.5, y: 1.6 }, sorg: { sx: 2.5, y: 2.2 } };
Object.assign(TL, {
  hides: [], scrib: null,
  // ── 숨바꼭질. 집과 장독대, 수숫단 뒤에만 숨는다. 꼬리가 먼저 삐져나오고, 밟으면 끌려 나온다
  hideSet(h) {
    const L = TL.hides = [], D = TL.door; if (D && hyp(D.x - h.x, D.z - h.z) < 12) L.push({ k: 'door', x: D.x, z: D.z, up: -9 }); const K = ['jars', 'hut', 'sorg', 'jars'];
    [-.62, -2.52, 2.95, .2].forEach((a, i) => { const x = h.x + Math.cos(a) * 6 * GM.cr, z = h.z + Math.sin(a) * 4.3 * GM.cr; if (L.some(o => hyp(o.x - x, (o.z - z) * 1.3) < 4.6) || L.length > 3) return; L.push({ k: K[i], x, z, up: W.t + .12 * i }); W.clr.push({ x, z, r: 2.6, k: 'hide' }); fx('ttkpop', x, .2, z, { s: 1.3 }); }); sfx('popup');
  },
  hideOff() { for (const o of TL.hides) if (!o.dn) o.dn = W.t; W.clr = W.clr.filter(q => q.k !== 'hide'); },
  hideNext(S, e, h) { const L = TL.hides.filter(o => !o.dn && o !== S.o && !o.wall), far = L.filter(o => hyp(o.x - h.x, o.z - h.z) > 2.6), q = far.length ? far : L; S.o = q[Math.floor(rr() * q.length)] || TL.hides[0]; S.x0 = e.x; S.z0 = e.z; S.q = 0; S.in = 'run'; e.off = e.soft = 1; e.hid = 0; play(e.an, 'dash', 1, .08); sfx('swipe'); },
  st_hide(dt, h, S, e) {
    const R = DB.rule.tale, v = GM.df.stV || 1;
    if (!S.in) { TL.hideSet(h); S.n = clamp(S.n - 1, 3, 5); return TL.hideNext(S, e, h); } const o = S.o, K = HIDEK[o.k];
    if (S.in === 'run') { S.q += dt / .5; const k = Math.min(1, S.q); e.x = lerp(S.x0, o.x, k); e.z = lerp(S.z0, o.z - .8, k); e.an.ft = o.x < S.x0 ? -1 : 1; if (k < 1) return; e.hid = 1; S.in = 'peek'; S.p = 0; S.s = h.x < o.x ? -1 : 1; S.tx = o.x + S.s * K.sx; S.tz = o.z + .1; S.pk = Math.max(1.1, R.peek * (S.i ? .85 : 1.15) / v); S.fk = WV.dn() > 1 ? TL.hides.find(q => q !== o && !q.dn) : null; sfx('leaf'); if (!S.i || S.i === 2) TL.say('sis', 'peek', { pri: 3, at: TL.door || undefined, wait: 1.8, ok: () => ['peek', 'aim'].includes(S.in) }); if (!GM.did.tail && !S.i) W.msg = { text: '삐져나온 꼬리를 밟자!', t: 2, good: 1 }; return; }
    // 꼬리가 보이는 동안에는 언제든 밟을 수 있다
    if ((S.in === 'peek' || S.in === 'aim' && !S.roof) && S.p > .3 && h.down <= 0 && hyp(h.x - S.tx, h.z - S.tz) < R.tail) return TL.tailOut(S, e, h); S.p += dt;
    if (S.in === 'peek') {
      if (S.p < S.pk) return; const last = S.i >= S.n - 1; S.roof = !last && S.i % 2 && K.y > 2.5 ? 1 : 0; S.wall = null; S.in = 'aim'; sfx('growl_s');
      if (S.roof) { const w = S.wn = TL.lead(1.2, 2.4) + .15; e.hid = 0; e.x = o.x; e.z = o.z + .06; e.y = K.y; play(e.an, 'ready', 1, .05, 1); fx('leafpop', o.x, K.y * .7, o.z, { s: 1.2 }); S.zn = TL.zone(e, '지붕에서 뛰어내리기', { sh: 'circle', r: 2.4, warn: w, fx: 'slam', fs: 1.1 }, h.x + h.vx * .45, h.z + h.vz * .45); S.lp = 0; return; }
      const x = e.x = o.x + S.s * .9, z = e.z = o.z + .1, w = S.wn = TL.lead(1.05, 1.3) + .15, L = S.L = last ? hyp(h.x - x, h.z - z) + 5.2 : 13; e.dir = Math.atan2(h.z - z, h.x - x); S.zn = TL.zone(e, last ? '있는 힘껏 돌진' : '숨었다가 튀어나오기', { sh: 'line', len: L, hw: 1.25, warn: w, act: 0 }, x, z, { show: 1, dir: e.dir, re: last ? undefined : q => { q.dir = Math.atan2(h.z + h.vz * .3 - q.z, h.x + h.vx * .3 - q.x); e.dir = q.dir; } });
      if (last) { S.wall = { k: 'jars', wall: 1, x: x + Math.cos(e.dir) * (L + .5), z: z + Math.sin(e.dir) * (L + .5), up: W.t }; TL.hides.push(S.wall); fx('ttkpop', S.wall.x, .2, S.wall.z, { s: 1.3 }); } return;
    }
    if (S.in === 'aim') {
      e.an.ft = h.x < e.x ? -1 : 1; const left = S.zn.dead ? 0 : S.wn - S.zn.t;
      if (S.roof) { if (left > .5) return; if (!S.lp) { S.lp = 1e-6; S.lx = e.x; S.lz = e.z; S.ly = e.y; play(e.an, 'jump', 1, .05, 1); } S.lp = Math.min(1, S.lp + dt / .5); const k = S.lp; e.x = lerp(S.lx, S.zn.x, k); e.z = lerp(S.lz, S.zn.z, k); e.y = lerp(S.ly, 0, k * k) + Math.sin(k * Math.PI) * 1.4; if (k < 1) return; e.y = 0; e.off = e.soft = 0; play(e.an, 'land', 1, .02, 1); punch(e.an, 5, 0); sfx('heavy'); S.in = 'out'; S.w = .55; return; }
      if (left > 0) return; e.hid = 0; e.off = e.soft = 0; S.in = 'out'; e.dash = { t: 0, T: S.wall ? .5 : .55, v: { dist: S.L, hw: 1.25, fx: 'dash' }, z: S.zn, r: { p: { name: '숨었다가 튀어나오기' } }, hit: 0 }; play(e.an, 'dash', 1, .04); sfx('dash'); return;
    }
    if (S.in === 'out' && !e.dash) {
      S.i++; if (S.wall) { const w = S.wall; w.dn = W.t; for (let i = 0; i < 3; i++) fx('jar_break', w.x + (i - 1) * .9, .5, w.z, { s: 1.2 }); fx('slam', w.x, 0, w.z, { s: 1.3 }); fxShake = Math.max(fxShake, .5); sfx('jar'); TL.stormEnd(); if (e.st === 'stun') { e.stT *= R.crash; if (e.open) e.open.t = e.stT; } TL.voice('tiger', 'crash', 2, e); W.msg = { text: '쿵! 머리를 박았다. 지금이다!', t: 1.8, good: 1 }; return; }
      if (S.i >= S.n) return TL.stormEnd(); TL.hideNext(S, e, h);
    }
  },
  tailOut(S, e, h) {
    const T = DB.rule.tale; for (const z of W.zones) if (z.own === e) z.dead = 1; TL.st = null; TL.hideOff(); e.hid = 0; e.off = e.soft = 0; e.y = 0; e.x = S.tx + S.s * .6; e.z = S.tz + .5; e.sw = T.gap; e.kx = S.s * 9; e.kz = 3; stun(e, T.pant * 1.55, T.mul * 1.15); GM.did.tail = (GM.did.tail || 0) + 1; TL.hurt(e, .05);
    fx('ttkpop', S.tx, .6, S.tz, { s: 2 }); fx('hit_big', S.tx, .8, S.tz, { s: 1.2 }); sfx('heavy'); sfx('slip'); W.slow = .35; W.slowT = .3; fxShake = Math.max(fxShake, .4); TL.voice('tiger', 'tail', 2.2, e); W.msg = { text: '꼬리를 밟았다! 지금이다!', t: 2, good: 1 }; if (TL.kids) TL.kids.bro.jump = TL.kids.sis.jump = 1.5;
  },
  drawSeek(t) {
    const h = W.hero, S = TL.st && TL.st.k === 'hide' ? TL.st : null; if (TL.hides.length && TL.hides.every(o => o.dn && W.t - o.dn > .5)) TL.hides = [];
    for (const o of TL.hides) {
      const f = o.dn ? clamp(1 - (W.t - o.dn) / .4, 0, 1) : 1, here = S && S.o === o && ['peek', 'aim'].includes(S.in), sh = here || S && S.in === 'peek' && S.fk === o && S.p > .5 ? Math.sin(t * 42) * .07 : 0, a = o.z > h.z && o.z - h.z < 4 && Math.abs(o.x - h.x) < 2.4 ? .5 : 1; if (o.k === 'door') { if (sh && Math.random() < .2) fx('leafpop', o.x + (Math.random() - .5) * 4, 3.4, o.z, { s: .7 }); continue; } if (!f) continue;
      const P = (art, dx, dz, s) => { const H = TL.up(o, s) * f; if (H) put('stand', art, o.x + dx + sh, 0, o.z + dz, s, H, { lit: 1, a, lean: sh * .5 }); }; sha(o.x, o.z, 4.4 * f, .75); if (o.k === 'hut') P('hut', 0, 0, 4.8); else if (o.k === 'jars') { P('jar', -.75, -.1, 2.7); P('jar', .8, -.05, 2.5); P('jar', .05, .35, 1.9); } else for (const [dx, dz, s] of [[-.8, -.1, 3.3], [.75, -.1, 3.2], [0, .2, 2.9]]) P('sorg', dx, dz, s); if (here && Math.random() < .12) fx('step', o.x + (Math.random() - .5) * 2.4, 0, o.z + .4, { s: 1.4 });
    }
    if (!S || !['peek', 'aim'].includes(S.in) || S.roof && S.in === 'aim') return; const k = clamp(S.p * 3.5, 0, 1); put('stand', 'tg_tail', S.tx - S.s * .35, .1, S.o.z - .2, -S.s * 3, 3 * k, { lit: 1, lean: Math.sin(t * 10) * .22, k: S.o.z - .2 }); put('under', 'ring', S.tx, .05, S.tz, 2.8, 2.8, { m: 1, add: 1, c: JADE, a: (.65 + .3 * Math.sin(t * 11)) * k }); put('under', 'glow', S.tx, .04, S.tz, 3.8, 3.8, { m: 1, add: 1, c: JADE, a: .5 * k }); lights.push({ x: S.tx, z: S.tz, r: 3.6, p: .8 * k, c: JADE });
  },

  // ── 지옥: 호랑이가 책에 낙서한다. 먹물 얼룩을 다 밟아 지워야 진짜 문장이 돌아온다
  scribOn(h) {
    const no = TL.P.no, n = DB.rule.tale.blots, a0 = rr() * TAU; GM.tell('scrib'); TL.scrib = { old: TL.line, t: 0, L: Array.from({ length: n }, (_, i) => { const a = a0 + i / n * TAU; return { x: h.x + Math.cos(a) * 6.8 * GM.cr, z: h.z + Math.sin(a) * 4.8 * GM.cr, up: W.t + .3 + i * .15, r: rr() * 6 }; }) }; TL.write(TL.pre + 'dd' + no, { wrong: 1, auto: 1.3 }); sfx('inkin'); TL.voice('tiger', 'dd', 2.6, { x: h.x + 4.4, z: h.z - 3.4, h: 2 }); W.msg = { text: (TL.FOE || '호랑이가') + ' 책에 낙서했다! 얼룩을 밟아 지우자', t: 2.8, bad: 1 }; for (const o of TL.scrib.L) fx('inkin', o.x, 0, o.z, { s: .7 });
  },
  scribStep(dt, h) {
    const S = TL.scrib; S.t += dt; for (const o of S.L) if (!o.ok && W.t > o.up + .4 && hyp(o.x - h.x, o.z - h.z) < 1.5) { o.ok = 1; fx('ttkpop', o.x, .2, o.z, { s: 1.3 }); sfx('inkfix'); } const left = S.L.filter(o => !o.ok).length; if (left && S.t < 45) return;
    TL.scrib = null; TL.line = Object.assign(S.old, { n: ++TL.ln }); GM.tell('line', TL.line); GM.did.scrib = (GM.did.scrib || 0) + 1; fx('goldwave', h.x, 0, h.z, { own: h }); sfx('chime'); W.msg = { text: '진짜 문장이 돌아왔다!', t: 2, good: 1 }; for (const e of W.en) if (!e.big && !e.dead) { const x = e.x - h.x, z = e.z - h.z, d = hyp(x, z) || 1; if (d < 9) { e.kx = x / d * 11; e.kz = z / d * 11; hitEn(e, 30 * W.mod.pow, x, z, 6, 'hit_s', 'item'); } }
  },
  drawScrib(t) { const S = TL.scrib; if (!S) return; for (const o of S.L) { if (o.ok) continue; const k = TL.up(o, 1); if (!k) continue; put('under', 'blot', o.x, .05, o.z, 4 * k, 4 * k, { m: 1, rot: o.r + Math.sin(t * 2) * .06, a: .96, c: [.13, .1, .25] }); put('under', 'ring', o.x, .06, o.z, 3.8, 3.8, { m: 1, add: 1, c: JADE, a: .6 + .3 * Math.sin(t * 8) }); lights.push({ x: o.x, z: o.z, r: 3, p: .35, c: JADE }); } },
});
// 어려움부터 호랑이가 한두 가지를 더 쓴다. 보통에서 쓰는 순서는 그대로 두고 끝에 붙인다
const tgMore = (e, ps) => { const n = TL.on && GM.df.more, L = n && DB.rule.tale.more[e.id]; if (!L) return ps; const c = e.px = e.px || {}; return c[e.ph] = c[e.ph] || [...ps, ...L.slice(0, n)]; };
// 화면을 가로질러 내달리는 불청객. 때릴 수 없고 비켜서면 그만이다
WV.tora = {
  aim(w, h) { const a = w.a = w.k ? w.a + 1.9 + rr() * 1.2 : rr() * TAU; w.k = (w.k || 0) + 1; w.R = WV.edge(a) + 1.5; w.x = h.x + h.vx * .3 - Math.cos(a) * w.R; w.z = h.z + h.vz * .3 - Math.sin(a) * w.R; w.zn = WV.lane(TL.PEST ? TL.PEST[1] : '방해하러 온 호랑이', w.x, w.z, a, w.R * 2 + 3, 1.3, w.P.warn); sfx('growl_s'); },
  warn(w, h) { w.more = 1; this.aim(w, h); },
  go(w, h) { let e = w.c1; if (!e) { e = w.c1 = W.spawn(TL.PEST ? TL.PEST[0] : 'tiger', w.x, w.z, 1, { set: { inv: 1, off: 1, soft: 1, td: GM.td } }); if (!e) { w.end = 1; return; } e.wv = w; w.E.push(e); } e.st = 'act'; e.x = w.x; e.z = w.z; e.dir = w.a; e.an.ft = Math.cos(w.a) < 0 ? -1 : 1; e.dash = { t: 0, T: 1.05, v: { dist: w.R * 2 + 2, hw: 1.3, fx: 'dash' }, z: w.zn, r: { p: { name: TL.PEST ? TL.PEST[1] : '방해하러 온 호랑이' } }, hit: 0 }; play(e.an, 'dash', 1, .04); sfx('dash'); },
  step(w, dt, h) { const e = w.c1; if (!e || e.dash) return; if (w.k < w.P.n) { this.aim(w, h); w.t = 0; w.st = 0; } else { w.end = 1; } },
  off(w) { const e = w.c1; if (!e || e.gone) return; e.dash = null; e.wv = null; e.st = 'leave'; e.lt = 0; e.la = w.a; TL.voice('tiger', 'tora', 2, e); },
};
