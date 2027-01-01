// 5장 빨랫방망이 숨바꼭질. 곁에 0.7초 서면 똑똑 두드리고, 틀리면 놀리며 이야기 물건으로 벌을 준다. 한 판에 두 번 틀리면 하늘에서 물건이 와르르 쏟아진다(빨랫줄 아래만 안전)
// 벌에는 하트가 깎이지 않는다. story2.js 다음에 불러온다
{
  const X = TALEX.t2, pick = L => L[Math.floor(rr() * L.length)], U = v => [v * Math.cos(VIEW.pitch), -v * Math.sin(VIEW.pitch)], KNOCK = .7, D0 = X.draw;
  const club = (id, sec, at) => { const L = TL.words(id); if (!L.length || !at) return; TL.sayT = W.t + sec; TL.sayP = 2; GM.tell('voice', { who: 'club', text: pick(L), t: sec, at }); };
  // 벌 네 가지: [떨어지는 글자, 알림, 걸리는 시간, 하는 일]
  const PEN = {
    shoe: ['신', '커다란 나막신! 5초 동안 걸음이 느려진다', 5, () => { W.heavy = W.t + 5; sfx('ttuk'); }],
    soft: ['솜', '솜방망이! 6초 동안 공격이 말랑말랑하다', 6, () => { W.cotton = W.t + 6; sfx('plop'); }],
    snack: ['떡', '콩떡 꿀꺽! 방망이가 기운을 차렸다', 2, R => { const e = R.e; e.hp = Math.min(e.mhp, e.hp + e.mhp * .1); sfx('chime'); const b = TL.base; if (b) fx('sparkup', b.x, 0, b.z + .6, { s: 1.2 }); }],
    play: ['탈', '“얘들아, 놀자!” 탈과 꽃신이 우르르 몰려온다', 10, () => { sfx('horn'); }],
  };
  Object.assign(X, {
    pen: null, line2: null,
    hideOn(h) { const e = TL.beast('clubH', h.x, h.z - 4, TL.P.thp, 1, { st: 'act', off: 1, soft: 1, hid: 1 }); GM.mid = null; const R = TL.tg = { k: 'hide5', e, st: 'hid', t: 0, got: 0, need: 3, star: 0 }; TL.pen = TL.line2 = null; TL.dlOff('b0', 'b1', 'b2', 'b3', 'b4'); TL.floor(R); TL.bangOn(h, R); TL.chat('hide', h, { e, keep: 1, turn: 1, end: () => { R.on = 1; R.t = 0; TL.after(.5, () => GM.tell('teach', 'bang')); } }); },
    bangOn(h, R) {
      const n = 5, a0 = rr() * TAU, r = Math.floor(rr() * n), f = (r + 1 + Math.floor(rr() * (n - 1))) % n; TL.bangs = Array.from({ length: n }, (_, i) => { const a = a0 + i / n * TAU, o = { x: h.x + Math.cos(a) * 5.8 * GM.cr, z: h.z + Math.sin(a) * 4.1 * GM.cr, up: W.t + i * .09, kn: 0, real: i === r ? 1 : 0, wind: R.got > 1 && i === f ? 1 : 0 }; W.clr.push({ x: o.x, z: o.z, r: 1.7 }); fx('ttkpop', o.x, .2, o.z); return o; });
      const b = TL.bangs[r]; R.e.x = b.x; R.e.z = b.z; R.st = 'hid'; R.t = 0; R.miss = 0; sfx('popup');
    },
    hide5(dt, h, R) {
      const e = R.e, T = DB.rule.tale; R.t += dt; if (e.gone) { TL.bangs = []; TL.line2 = null; return TL.ended(); } if (e.st === 'leave') return; TL.penStep(dt, h);
      if (R.st === 'hail') return TL.hailStep(dt, h, R);
      if (R.st === 'hid') {
        if (!R.on) return; const b = TL.bangs.find(q => q.real); if (!b || hyp(b.x - h.x, b.z - h.z) > 15) { const m = R.miss; TL.bangOn(h, R); R.miss = m; return; } if (R.t > 20) return TL.bangHit(b, R, 1);
        if (R.t > .5 && h.down <= 0) for (const q of TL.bangs) if (!q.dn) {
          const near = hyp(h.x - q.x, h.z - q.z) < 1.7, k0 = q.kn; q.kn = near ? q.kn + dt : Math.max(0, q.kn - dt * .4); if (!near) continue;
          if (k0 < .12 && q.kn >= .12 || k0 < .42 && q.kn >= .42) { sfx('ttuk'); fx('hit', q.x, 1, q.z, { s: .7 }); q.tap = W.t; } if (q.kn >= KNOCK) return q.real ? TL.bangHit(q, R) : TL.bangNo(q, R);
        } return;
      }
      if (R.st === 'dash') { const k = Math.min(1, R.t / .5); e.x = R.x + (R.x1 - R.x) * k; e.z = R.z + (R.z1 - R.z) * k; if (k >= 1) { e.hid = 1; R.slip = 0; TL.bangOn(h, R); } return; }
      TL.reel(e, h); if (e.st === 'stun') return; if (R.got >= R.need) { TL.prize(e, R.star >= R.need ? GM.chestN() + 1 : 0); return TL.flee(e); }
      if (R.t > T.open + 3 && e.st === 'move' && !e.run && !e.jump && !e.dash) { cancel(e); e.st = 'act'; e.off = e.soft = 1; e.open = null; GM.mid = null; TL.floor(R); club('again', 2, e); R.st = 'dash'; R.t = 0; R.x = e.x; R.z = e.z; const a = Math.atan2(e.z - h.z, e.x - h.x); R.x1 = e.x + Math.cos(a) * 6; R.z1 = e.z + Math.sin(a) * 4; play(e.an, 'dash', 1, .06); sfx('slip'); }
    },
    // 찾았다. 그 판에서 한 번도 안 틀렸으면 빈틈이 더 길다
    bangHit(b, R, self) {
      const e = R.e, T = DB.rule.tale, one = !self && !R.slip; for (const q of TL.bangs) q.dn = W.t; e.hid = 0; e.off = e.soft = 0; e.x = b.x; e.z = b.z; e.st = 'move'; GM.mid = e; GM.tell('mid', e); R.got++; R.st = 'out'; R.t = 0; e.lo = R.got >= R.need ? 1 : Math.max(1, Math.round(e.mhp * (1 - R.got / 3.3)));
      if (!self) { GM.did.bang = (GM.did.bang || 0) + 1; GM.did.bait = (GM.did.bait || 0) + 1; TL.hurt(e, .08); } if (one) { R.star++; GM.did.star = (GM.did.star || 0) + 1; }
      fx('ttkpop', e.x, .4, e.z, { s: 2 }); fx('hit_big', e.x, .8, e.z, { s: 1.1 }); sfx('heavy'); const all = one && R.star >= R.need; TL.fall(e, T.open * (self ? .6 : one ? 1.35 : 1), self ? '에취! 방망이가 재채기했다' : all ? '세 번 다 단번에 찾았다! 덤이다!' : one ? '단번에 찾았다! 더 오래 비틀거린다' : '찾았다! 지금이다!');
      if (all) { GM.spill(e.x, e.z, DB.rule.hunt.cap * .5); GM.heal(1); fx('confetti', e.x, 0, e.z, { s: 1 }); sfx('chime'); } TL.after(.3, () => club(R.got >= R.need ? 'once' : 'found', 2.2, e));
    },
    // 땡! 첫 번째는 놀림과 작은 벌, 같은 판에서 두 번째는 와르르
    bangNo(q, R) {
      const h = W.hero, x = h.x - q.x, z = h.z - q.z, d = hyp(x, z) || 1; q.dn = W.t; h.kx = x / d * 9; h.kz = z / d * 9; fx('soappop', q.x, 0, q.z, { s: 1.6 }); sfx('plop'); GM.did.wrong = (GM.did.wrong || 0) + 1; R.slip = 1; R.miss = (R.miss || 0) + 1; R.t = Math.min(R.t, 9);
      if (R.miss > 1) return TL.hailOn(h, R); const at = { x: q.x, z: q.z, h: 2.2 }; club('tease', 2.3, at); TL.after(1.1, () => TL.penOn(h, R)); TL.after(2.7, () => { if (R.st === 'hid') TL.say('sis', 'wrong', { pri: 3, sec: 2 }); });
    },
    penOn(h, R) {
      if (R.st !== 'hid' || TL.tg !== R) return; const L = Object.keys(PEN).filter(k => k !== TL.penK && (k !== 'snack' || R.e.hp < R.e.mhp * .97)), k = TL.penK = pick(L), P = PEN[k], o = k === 'snack' && TL.base ? TL.base : h; TL.pen = { k, t: 0, len: P[2], g: 0, o, x: o.x, z: o.z, fall: .55 }; W.msg = { text: P[1], t: 2.6 }; sfx('popup'); GM.did['pen_' + k] = 1;
    },
    penStep(dt, h) {
      const Q = TL.pen; if (!Q) return; const R = TL.tg; if (Q.fall > 0) { if (Q.o === h) { Q.x = h.x; Q.z = h.z; } if ((Q.fall -= dt) > 0) return; fx('wordland', Q.x, 0, Q.z, { s: 1.1 }); PEN[Q.k][3](R); return; }
      Q.t += dt; if (Q.t > Q.len) { TL.pen = null; return; } if (Q.k === 'shoe' && hyp(h.vx, h.vz) > 1 && (Q.g -= dt) <= 0) { Q.g = .42; sfx('ttuk'); fx('step', h.x, 0, h.z, { s: 1.4 }); }
      if (Q.k === 'play' && (Q.g -= dt) <= 0) { Q.g = .55; for (let i = 0; i < 3; i++) { const a = rr() * TAU, r = WV.edge(a), hard = (GM.df.more || 0) > 0 ? 1.3 : 1; if (!WV.room()) break; const e = TL.one(i % 2 ? 'tal' : 'kkot', h.x + Math.cos(a) * r, h.z + Math.sin(a) * r, { hp: hard }); if (e) e.xp = (e.xp || 1) * 1.6; } }
    },
    // 하늘에서 낱말이 와르르. 걸어서 닿는 곳에 빨랫줄이 하나 내려오고, 그 아래만 안전하다
    hailOn(h, R) {
      R.st = 'hail'; R.hl = { t: 0, i: 0, n: 2 + (GM.df.more || 0), g: 1.05 }; TL.pen = null; W.heavy = 0; for (const q of TL.bangs) q.dn = q.dn || W.t; const b = TL.base, a = b && hyp(b.x - h.x, b.z - h.z) > 5 ? Math.atan2(b.z - h.z, b.x - h.x) : (rr() < .5 ? 0 : Math.PI) + (rr() - .5) * .8, S = TL.line2 = { x: h.x + Math.cos(a) * 4.3, z: h.z + Math.sin(a) * 3.3, r: 2.35, up: W.t, dn: 0 }; W.clr.push({ x: S.x, z: S.z, r: 3 });
      sfx('horn'); club('hail', 2.2, { x: S.x + (S.x > h.x ? -7 : 7), z: S.z - 2.4, h: 2.4 }); W.msg = { text: '두 번 틀렸다! 빨랫줄 아래로 피하자', t: 2.6 }; TL.after(.7, () => TL.say('sis', 'under', { pri: 3, sec: 2.2 })); GM.did.hail = (GM.did.hail || 0) + 1;
    },
    hailStep(dt, h, R) {
      const H = R.hl, S = TL.line2, L = ['솥', '독', '배', '멍석', '금', '쌀', '벌', '눈']; H.t += dt; for (const e of W.en) if (!e.big && !e.dead) { const x = e.x - S.x, z = e.z - S.z, d = hyp(x, z) || .1; if (d < S.r + .9) { e.x = S.x + x / d * Math.min(S.r + .9, d + dt * 9); e.z = S.z + z / d * Math.min(S.r + .9, d + dt * 9); } } if (H.i < H.n && (H.g -= dt) <= 0) {
        const w = H.i ? 1.5 / (GM.df.stV || 1) : Math.max(1.9, TL.lead(1.9, 2.4)), X0 = (h.x + S.x) / 2, Z0 = (h.z + S.z) / 2, off = H.i % 2 * 1.4; for (let r = -2; r <= 2; r++) for (let c = -4; c <= 4; c++) { const x = X0 + c * 2.75 + off + (r % 2 ? 1.3 : 0), z = Z0 + r * 2.5; if (hyp(x - S.x, z - S.z) < S.r + 1.35) continue; const q = TL.wordAt(R.e, x, z, L[(r + 2 + (c + 4) * 3 + H.i) % L.length], 0, w + (Math.abs(c) + Math.abs(r)) * .03); q.r = 1.35; } H.i++; H.g = w + .35; if (H.i === H.n) H.end = H.t + w + .7;
      }
      if (H.end && H.t > H.end) { S.dn = W.t; R.st = 'wait'; W.msg = { text: '방망이들이 다시 섞인다!', t: 1.6, good: 1 }; TL.after(.6, () => { TL.line2 = null; if (TL.tg === R && !R.e.gone) TL.bangOn(W.hero, R); }); }
    },
    draw(t) {
      D0.call(TL, t); const h = W.hero, S = TL.line2, Q = TL.pen; if (TL.tg && TL.tg.k === 'hide5' && TL.tg.st === 'hid') for (const q of TL.bangs) if (!q.dn && q.kn > .02) tele({ sh: 0, x: q.x, z: q.z, r: 1.7, p: clamp(q.kn / KNOCK, 0, 1), a: .7, c: [.16, .62, .54] });
      if (S) { const f = S.dn ? clamp(1 - (W.t - S.dn) / .4, 0, 1) : 1, s = TL.up(S, 4.4) * f, on = hyp(h.x - S.x, h.z - S.z) < S.r; sha(S.x, S.z, 4, .7 * f); tele({ sh: 0, x: S.x, z: S.z, r: S.r, p: on ? 1 : .35 + .35 * Math.sin(t * 6), a: .75 * f, c: [.16, .62, .54] }); put('stand', 'line', S.x, 0, S.z - 1.1, 4.4, s, { lit: 1, lean: Math.sin(t * 7) * .02 }); if (!on && f === 1) { const c = U(4.2 + Math.abs(Math.sin(t * 4)) * .5); put('top', 'chev', S.x, c[0], S.z + c[1], 1.2, 1.2, { m: 2, rot: Math.PI / 2, c: [.55, 1, .84] }); } }
      if (!Q) return; if (Q.fall > 0) { const k = Q.fall / .55, c = U(1.4 + k * 5); put('top', 'w_' + PEN[Q.k][0], Q.x, c[0], Q.z + c[1], 1.9, 1.9, { m: 2 }); return; }
      const left = clamp((Q.len - Q.t) * 2, 0, 1); if (Q.k === 'shoe') { const st = Math.sin(h.an.t * 14) * (hyp(h.vx, h.vz) > 1 ? .12 : 0); put('stand', 'namak', h.x, Math.max(0, st), h.z + .12, 1.5, 1.5 * left, { lit: 1 }); }
      if (Q.k === 'soft') for (let i = 0; i < 3; i++) { const a = t * 2.4 + i * TAU / 3, c = U(h.d.size * .55 + Math.sin(t * 3 + i) * .12); put('top', 'cotton', h.x + Math.cos(a) * 1.25, c[0], h.z + Math.sin(a) * .55 + c[1], .85 * left, .85 * left, { m: 2 }); }
    },
  });
}
