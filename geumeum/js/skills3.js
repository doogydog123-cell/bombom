// 새 공격 4종(팽이, 엽전, 도깨비방망이, 모깃불)과 새 보조의 셈. skills2.js 다음에 불러온다
Object.assign(SK, {
  tops: [], coins: [], clubs: [], bumps: [], fires: [],
  // 무기의 네 종류: 같은 종류를 모으면 덤이 붙고, 종류마다 전용 보조가 있다. kc 종류마다 몇 가지, kv 바뀔 때마다 오르는 번호
  LC: {}, kc: {}, kv: 0,
  count() { const c = { thr: 0, swi: 0, put: 0, aro: 0 }; for (const id in SK.have) { const t = DB.skills[id] && DB.skills[id].ty; if (t) c[t]++; } c.all = c.thr && c.swi && c.put && c.aro ? 1 : 0; SK.kc = c; SK.kv++; },
  // 이 무기를 들면 새로 붙는 덤을 말로. 아직 안 들었으면 들었다고 치고 센다
  bonusOf(id) { const t = DB.skills[id].ty, K = KINDS[t]; if (!K) return ''; const own = SK.have[id] ? 0 : 1, n = (SK.kc[t] || 0) + own, all = Object.keys(KINDS).every(k => (SK.kc[k] || 0) + (k === t ? own : 0) > 0); return n > 2 ? `${K.name} 셋! ${K.three}` : n === 2 ? `${K.name} 둘! ${K.two}` : all ? '네 종류를 다 모았다! 이따금 맞는 것을 막아 준다' : ''; },
  L(id) {
    const n = SK.have[id]; if (!n) return null; const d = DB.skills[id], L = d.lv[n - 1], c = SK.LC[id]; if (c && c.o === L && c.k === SK.kv) return c.v;
    const v = Object.assign({}, L), K = DB.rule.kind, t = d.ty, q = SK.kc[t] || 0, more = SK.meta.perm.more || 0; let m = 1 + (q > 1 ? K.two : 0); v.lm = 1;
    if (t === 'thr') v.n = L.n + Math.round(SK.P('rings')) + (q > 2 ? K.more : 0) + more; else if (t === 'swi') m *= 1 + SK.P('tosi'); else if (t === 'aro') { v.r = L.r * (1 + SK.P('dalmuri')); m *= 1 + SK.P('dalmuri') * .8; }
    else if (t === 'put') { v.lm = (1 + SK.P('simji')) * (1 + SK.PM('ink')); m *= 1 + SK.P('simji') * .4; if (L.life) v.life = L.life * v.lm; if (more) { if (L.n) v.n = L.n + 1; else v.w = L.w * 1.2; } }
    if (m !== 1) for (const k of ['dmg', 'td', 'burst', 'tip', 'gd', 'wave', 'link', 'zap', 'burn']) if (L[k]) v[k] = L[k] * m; SK.LC[id] = { o: L, k: SK.kv, v }; return v;
  },
  // 한 무기를 한 박자 돌린다. 휘두르기는 토시를 끼면 가끔 이어서 한 번 더, 셋을 모으면 네 번째마다 크게
  use(id, dt) {
    const s = SK.s[id], ev = SK.have[id] === 6; let L = SK.L(id); if (DB.skills[id].ty !== 'swi') return SK[id](L, dt, s, ev); const K = DB.rule.kind, big = SK.kc.swi > 2 && (s.sn || 0) % K.every === K.every - 1, c = s.cd; if (big) L = Object.assign({}, L, { r: L.r * K.big, dmg: L.dmg * K.bigD });
    SK[id](L, dt, s, ev); if (c > dt / W.mod.cool + 1e-6 || s.cd < L.cool - .01) return; if (s.re) { s.re = 0; s.cd = Math.max(.2, s.cd - .26); } else { s.sn = (s.sn || 0) + 1; if (SK.ps.tosi && rr() < SK.ps.tosi * K.again) { s.re = 1; s.cd = .26; } }
  },
  // 놓기 셋: 놓은 것이 사라질 때 터진다
  bang(x, z, r, d, src) { fx('topzap', x, 0, z, { s: r / 1.5, dim: 1 }); let n = 0; for (const e of SK.F) if (!e.dead && e.hp > 0 && hyp(e.x - x, e.z - z) < r + e.d.r) n += SK.hit(e, d, e.x - x, e.z - z, 5, 'hit', src); SK.heavy(n); },
  // 돼지 저금통: 이번 판에서 모은 금화 100닢마다 3%, 단계마다 9%까지
  piggy() { const n = SK.ps.piggy || 0; return n ? Math.min(n * .09, (GM.gold || 0) / 100 * .03 * n) : 0; },
  coatGap() { const n = SK.ps.coat || 0, a = n ? DB.passives.coat.v - (n - 1) * 6 : 0, b = SK.kc.all ? DB.rule.kind.guard : 0; return a && b ? a * b / (a + b) : a || b; },
  honeyGap() { const n = SK.ps.honey || 0, a = n ? DB.passives.honey.v - (n - 1) * 7 : 0, p = SK.meta.perm.heal || 0, b = p ? 120 - p * 20 : 0; return a && b ? a * b / (a + b) : a || b; },
  slowly(dt) { // 천천히 도는 보조: 누비저고리와 꿀단지
    const c = SK.coatGap(), y = SK.honeyGap(), h = W.hero; if (c && SK.shield < 1 && (SK.coatT = (SK.coatT || 0) + dt) >= c) { SK.shield = 1; SK.coatT = 0; fx('buff_on', h.x, 0, h.z, { own: h, c: [1, .92, .66], s: .7 }); }
    if (y && (SK.honT = (SK.honT || 0) + dt) >= y) { SK.honT = 0; if (SK.heal) SK.heal(.5); }
    if (SK.ps.piggy) { const v = Math.floor(SK.piggy() * 100); if (v !== SK.pgV) { SK.pgV = v; SK.mods(); } }
  },

  // ── 팽이: 적 사이를 뚫고 돌아다닌다. 완성형은 적을 끌어들이는 커다란 오색 팽이
  paeng(L, dt, s, ev) {
    if ((s.cd -= dt / W.mod.cool) > 0) return; const h = W.hero, T = SK.near(h.x, h.z, DB.skills.paeng.far, L.n); if (!T.length) { s.cd = .1; return; } s.cd = L.cool; SK.swing(T[0]); sfx('top');
    for (let i = 0; i < L.n; i++) { const t = T[i % T.length], a = Math.atan2(t.z - h.z, t.x - h.x) + (i >= T.length ? (i - T.length / 2) * .8 : 0); SK.tops.push({ x: h.x + Math.cos(a) * 1.15, z: h.z + Math.sin(a) * 1.15, vx: Math.cos(a) * L.v, vz: Math.sin(a) * L.v, l: L.life, m: L.life, L, ev, hit: new Map(), r: L.r * W.mod.area, ph: rr() * 6, aim: .5, zt: 0, c: i % 4 }); } while (SK.tops.length > 20) SK.tops.shift();
  },
  moveTops(dt) {
    const h = W.hero, S = DB.skills.paeng, far = 7.4 * (GM.cr || 1);
    for (const p of SK.tops) { const L = p.L; p.l -= dt; p.x += p.vx * dt; p.z += p.vz * dt; p.aim -= dt; p.zt -= dt; const dx = p.x - h.x, dz = p.z - h.z, out = hyp(dx, dz * 1.35) > far && dx * p.vx + dz * p.vz > 0;
      if (out || p.aim <= 0) { let t = null; if (SK.F.length) { const T = SK.near(p.x, p.z, 5.5, 9).filter(e => hyp(e.x - h.x, (e.z - h.z) * 1.35) < far); if (T.length) t = T[Math.floor(rr() * T.length)]; } const a = t ? Math.atan2(t.z - p.z, t.x - p.x) : Math.atan2(-dz, -dx) + (rr() - .5) * 1.1; p.vx = Math.cos(a) * L.v; p.vz = Math.sin(a) * L.v; p.aim = .55 + rr() * .5; if (out) fx('tophit', p.x, .2, p.z, { dim: 1 }); }
      let n = 0; for (const e of SK.F) { if (e.dead || e.hp <= 0) continue; const x = e.x - p.x, z = e.z - p.z, d = hyp(x, z) || 1; if (L.pull && !e.big && !e.orb && d < p.r * 2.4) { const q = L.pull / Math.max(1, e.d.wt || 1) * dt; e.x -= x / d * q; e.z -= z / d * q; } if (d > p.r + e.d.r || W.t < (p.hit.get(e) || 0)) continue; p.hit.set(e, W.t + (e.big ? .38 : .3)); SK.hit(e, L.dmg, x / d + p.vx / L.v, z / d + p.vz / L.v, S.kb, 'tophit', 'paeng'); n++; }
      if (n) { sfx('tophit'); if (L.zap && p.zt <= 0) { p.zt = .55; const R = p.r + .7 * W.mod.area; fx('topzap', p.x, 0, p.z, { s: R / 1.5, dim: 1 }); let k = 0; for (const e of SK.F) if (!e.dead && e.hp > 0 && hyp(e.x - p.x, e.z - p.z) < R + e.d.r) k += SK.hit(e, L.zap, e.x - p.x, e.z - p.z, 3, 'hit_s', 'paeng'); SK.heavy(k); } }
      if (p.l <= 0) { fx('topend', p.x, 0, p.z, { dim: 1, s: p.r * 1.4 }); if (SK.kc.put > 2) SK.bang(p.x, p.z, p.r + 1.2, L.dmg * DB.rule.kind.bang * 1.6, 'paeng'); } }
    SK.tops = SK.tops.filter(p => p.l > 0);
  },

  // ── 엽전: 뚫고 나갔다가 되돌아온다. 완성형은 꿰미가 풀리듯 소용돌이친다
  yeop(L, dt, s, ev) {
    if ((s.cd -= dt / W.mod.cool) > 0) return; const h = W.hero, T = SK.near(h.x, h.z, DB.skills.yeop.far, 1); if (!T.length) { s.cd = .1; return; } s.cd = L.cool; SK.swing(T[0]); sfx(ev ? 'coinspin' : 'coinfly'); const a0 = Math.atan2(T[0].z - h.z, T[0].x - h.x); if (ev) { fx('coinspin', h.x, 0, h.z, { own: h, dim: 1, s: L.out / 7 * W.mod.area }); s.ph ^= 1; }
    for (let i = 0; i < L.n; i++) SK.coins.push({ a: ev ? a0 + i / L.n * TAU : a0 + (i - (L.n - 1) / 2) * .34, x: h.x, z: h.z, ox: h.x, oz: h.z, t: 0, T: L.out / 13, L, ev, sg: s.ph ? 1 : -1, r: L.r * W.mod.area, hit: new Set(), b: 0, ph: rr() * 6, tr: [] });
  },
  moveCoins(dt) {
    const h = W.hero, S = DB.skills.yeop;
    for (const c of SK.coins) { const L = c.L, x0 = c.x, z0 = c.z; c.t += dt; c.tr.push(c.x, c.z); if (c.tr.length > 14) c.tr.splice(0, 2);
      if (!c.b) { const k = Math.min(1, c.t / (c.T * (c.ev ? 1.7 : 1.15))), R = L.out * Math.sqrt(W.mod.area) * (1 - (1 - k) ** 2), a = c.a + (c.ev ? c.sg * k * 2.5 : 0); if (c.ev) { c.ox += (h.x - c.ox) * Math.min(1, dt * 6); c.oz += (h.z - c.oz) * Math.min(1, dt * 6); } c.x = c.ox + Math.cos(a) * R; c.z = c.oz + Math.sin(a) * R; if (k >= 1) { c.b = 1; c.hit.clear(); c.sp = 5; } }
      else { const dx = h.x - c.x, dz = h.z - c.z, d = hyp(dx, dz) || 1; c.sp = Math.min(24, c.sp + 34 * dt); const v = Math.min(d, c.sp * dt); c.x += dx / d * v; c.z += dz / d * v; if (d < .6 || c.t > 4) c.gone = 1; }
      let vx = c.x - x0, vz = c.z - z0; for (const e of SK.F) if (!e.dead && e.hp > 0 && !c.hit.has(e) && hyp(e.x - c.x, e.z - c.z) < c.r + e.d.r) { c.hit.add(e); SK.hit(e, L.dmg, vx, vz, c.b ? -S.kb * .5 : S.kb, 'coinhit', 'yeop'); sfx('coinhit'); } }
    SK.coins = SK.coins.filter(c => !c.gone);
  },

  // ── 도깨비방망이: 가장 붐비는 곳을 내리친다. 완성형은 세 번 치고 금화가 튀어나온다
  crowded(far, skip) { const h = W.hero, T = SK.near(h.x, h.z, far, 44); if (!T.length) return null; let b = T[0], bn = -1; for (let i = 0; i < T.length; i += Math.max(1, Math.floor(T.length / 14))) { const e = T[i]; if (skip && skip.some(q => hyp(q.x - e.x, q.z - e.z) < 1.8)) continue; let n = e.big ? 7 : 0; for (const o of T) if (hyp(o.x - e.x, o.z - e.z) < 2.2) n++; if (n > bn) { bn = n; b = e; } } return b; },
  club(L, dt, s, ev) {
    if ((s.cd -= dt / W.mod.cool) > 0) return; const past = []; for (let i = 0; i < L.n; i++) { const t = SK.crowded(DB.skills.club.far, past); if (!t) { if (!i) { s.cd = .1; return; } break; } if (!i) SK.swing(t); past.push({ x: t.x, z: t.z }); SK.clubs.push({ t: -i * .24, T: .62, x: t.x, z: t.z, e: t, L, ev, r: L.r * W.mod.area, f: t.x < W.hero.x ? -1 : 1 }); } s.cd = L.cool;
  },
  moveClubs(dt) {
    const S = DB.skills.club; for (const c of SK.clubs) { c.t += dt; if (c.on || c.t < 0) continue; if (c.t < c.T * .7 && c.e && !c.e.dead) { c.x = c.e.x; c.z = c.e.z; } if (c.t < c.T) continue; c.on = 1; fx(c.ev ? 'ttuk_e' : 'ttuk', c.x, 0, c.z, { s: c.r / 2.2, dim: 1 }); sfx(c.ev ? 'ttuk_e' : 'ttuk'); let n = 0, g = 0; for (const e of SK.F) { if (e.dead || e.hp <= 0 || hyp(e.x - c.x, e.z - c.z) > c.r + e.d.r) continue; n += SK.hit(e, c.L.dmg, e.x - c.x, e.z - c.z, S.kb, 'hit', 'club'); if (c.L.coin && g < 3 && GM.coin && rr() < c.L.coin) { g++; GM.coin(e.x, e.z, 1); } } SK.heavy(n); if (c.L.wave) SK.bumps.push({ x: c.x, z: c.z, r: c.r * .5, R: c.r * 1.9, d: c.L.wave, src: 'club', kb: 5, hit: new Set(), c: [1, .74, .36] }); }
    SK.clubs = SK.clubs.filter(c => c.t < c.T + .26);
    // 바깥으로 번지는 울림(방망이)과 불길(모깃불)
    for (const b of SK.bumps) { b.r += dt * (b.v || 13); let n = 0; const x0 = b.own ? b.own.x : b.x, z0 = b.own ? b.own.z : b.z; for (const e of SK.F) { if (e.dead || e.hp <= 0 || b.hit.has(e)) continue; const dx = e.x - x0, dz = e.z - z0; if (hyp(dx, dz) > b.r + e.d.r) continue; b.hit.add(e); n += SK.hit(e, b.d, dx, dz, b.kb, b.src === 'mogi' ? 'burnt' : 'hit_s', b.src); } SK.heavy(n); } SK.bumps = SK.bumps.filter(b => b.r < b.R);
  },

  // ── 모깃불: 둘레를 태우고 느리게 한다. 4단계부터 불길이 번지고, 완성형은 달집이 타오른다
  mogi(L, dt, s, ev) {
    const h = W.hero, R = L.r * W.mod.area; s.on = Math.min(1, (s.on || 0) + dt * 2); SK.fire = { r: R * s.on, ev, L }; for (const e of SK.F) if (!e.big && !e.orb && !e.dead && hyp(e.x - h.x, e.z - h.z) < R + e.d.r) { e.x -= e.vx * L.slow * dt; e.z -= e.vz * L.slow * dt; }
    if ((s.cd -= dt / W.mod.cool) <= 0) { s.cd = L.cool; let n = 0; for (const e of SK.F) if (!e.dead && e.hp > 0 && hyp(e.x - h.x, e.z - h.z) < R + e.d.r) n += SK.hit(e, L.dmg, e.x - h.x, e.z - h.z, DB.skills.mogi.kb, 'burnt', 'mogi'); if (n) sfx('burn'); }
    if (L.wave && (s.big -= dt / W.mod.cool) <= 0) { if (!SK.near(h.x, h.z, R * 2, 1).length) { s.big = .2; return; } s.big = L.gap; SK.swing(null); fx(ev ? 'moonfire' : 'mogiwave', h.x, 0, h.z, { own: h, dim: 1, s: ev ? R / 3.4 : R / 2.4 }); sfx(ev ? 'moonfire' : 'mogiwave'); SK.bumps.push({ own: h, r: R * .5, R: R * (ev ? 2.5 : 2.2), v: ev ? 17 : 13, d: L.wave, src: 'mogi', kb: ev ? 7 : 4, hit: new Set(), c: [1, .6, .3], fire: 1 }); }
  },

  draw3(t) {
    const D = fxDim, h = W.hero, TC = [[1, .62, .5], [.5, 1, .86], [1, .84, .42], [.72, .7, 1]];
    if (SK.have.mogi && SK.fire && h.down <= 0 && !(TL.on && TL.mute())) { const F = SK.fire, r = F.r, n = F.ev ? 16 : Math.round(7 + r * 1.6); put('under', 'glow', h.x, .025, h.z, r * 3, r * 3, { m: 1, add: 1, c: [1, .55, .2], a: (F.ev ? .15 : .1) * D }); put('under', 'swirl', h.x, .03, h.z, r * 2.2, r * 2.2, { m: 1, rot: -t * 1.6, add: 1, c: [1, .6, .24], a: (F.ev ? .1 : .05) * D }); put('under', 'ring', h.x, .035, h.z, r * 2.12, r * 2.12, { m: 1, add: 1, c: [1, .62, .26], a: .8 * D });
      for (let i = 0; i < n; i++) { const a = i / n * TAU + t * .5, x = h.x + Math.cos(a) * r, z = h.z + Math.sin(a) * r, k = .8 + .3 * Math.sin(t * 11 + i * 2.3), S = (F.ev ? 1.8 : 1.3) * k; put('stand', 'fire', x, 0, z, S * .8 * (i % 2 ? 1 : -1), S * 1.15, { a: 1, c: [1, 1, 1], k: z, lean: Math.sin(t * 7 + i) * .12 }); } if (F.ev) for (let i = 0; i < 9; i++) { const a = i / 9 * TAU - t * .8, x = h.x + Math.cos(a) * r * .62, z = h.z + Math.sin(a) * r * .62; put('stand', 'fire', x, 0, z, (i % 2 ? 1 : -1) * .8, 1.1 + .3 * Math.sin(t * 13 + i), { add: .15, a: .8 * D, c: [1, 1, 1], k: z }); } lights.push({ x: h.x, z: h.z, r: r * 2.4, p: .7, c: [1, .66, .36] }); if (Math.random() < .3) { const a = Math.random() * TAU; fx('lampfire', h.x + Math.cos(a) * r, .2, h.z + Math.sin(a) * r, { dim: 1 }); } }
    for (const p of SK.tops) { const nr = clamp((hyp(p.x - h.x, (p.z - h.z) * 1.2) - .5) / 1.2, 0, 1), a = clamp(p.l * 3, 0, 1) * (.3 + .7 * nr), S = p.r * (p.ev ? 1.9 : 2.3), q = Math.cos(t * 26 + p.ph), tilt = Math.sin(t * 5 + p.ph) * .13 + (p.l < .5 ? Math.sin(t * 22) * .35 * (1 - p.l * 2) : 0), c = TC[p.c]; sha(p.x, p.z, S, .7 * a); put('under', 'swirl', p.x, .04, p.z, p.r * (p.ev ? 5 : 3.4), p.r * (p.ev ? 5 : 3.4), { m: 1, rot: -t * 13, add: .9, c, a: (p.ev ? .36 : .42) * a * D }); for (let k = 1; k < 4; k++) put('over', 'glow', p.x - p.vx * .03 * k, .5, p.z - p.vz * .03 * k, S * (1.2 - k * .2), S * (1.2 - k * .2), { m: 2, add: 1, c, a: (.26 - k * .06) * a * D }); put('stand', 'paeng', p.x, .02, p.z, S * (.88 + .12 * Math.abs(q)) * (q < 0 ? -1 : 1), S, { a, rot: tilt, k: p.z, fl: .06 }); if (p.ev) { put('over', 'ring', p.x, S * .62, p.z, S * 1.5, S * .5, { m: 2, add: 1, c, a: .5 * a * D }); lights.push({ x: p.x, z: p.z, r: 3.6, p: .5 * a, c }); } }
    for (const c of SK.coins) { const S = c.r * (c.ev ? 1.35 : 1.75), n = c.tr.length; for (let i = 0; i + 3 < n; i += 2) SK.bar('over', 'streak', c.tr[i], .7, c.tr[i + 1], c.tr[i + 2], .7, c.tr[i + 3], .25 + i / n * .5, { c: [1, .78, .32], a: i / n * .85 * D, add: 1, k: 1.3 }); put('over', 'glow', c.x, .7, c.z, S * 2, S * 2, { m: 2, add: 1, c: [1, .74, .3], a: .5 * D }); put('over', 'yeop', c.x, .7, c.z, S * (.45 + .55 * Math.abs(Math.cos(t * 13 + c.ph))), S, { m: 2, rot: t * 17 + c.ph }); }
    for (const c of SK.clubs) { if (c.t < 0) continue; const k = clamp(c.t / c.T, 0, 1), up = Math.min(1, k / .6), dn = k < .74 ? 0 : ((k - .74) / .26) ** 2, H = c.r * (c.ev ? 1.6 : 1.5), a = c.on ? clamp((c.T + .26 - c.t) * 5, 0, 1) : clamp(k * 6, 0, 1), sh = k > .5 && k < .74 ? Math.sin(t * 60) * .04 : 0, rot = (lerp(-.35 + 1.1 * (1 - (1 - up) ** 2), -1.5, dn) + sh) * c.f, x = c.x - c.f * H * .78, y = H * (.15 + .5 * up) * (1 - dn); if (!c.on) put('under', 'glow', c.x, .03, c.z, c.r * 2.6, c.r * 2.6, { m: 1, add: 1, c: [1, .78, .4], a: .3 * k * D }); put('over', 'glow', c.x - c.f * H * .3 * (1 - dn), y + H * .5 * (1 - dn) + .4, c.z, H * 1.2, H * 1.2, { m: 2, add: 1, c: [1, .7, .3], a: .26 * a * D }); put('over', 'club', x, y, c.z + .1, H * .92 * c.f, H, { rot, a, hot: c.on ? .25 : 0, k: c.z }); }
    for (const b of SK.bumps) { const x = b.own ? b.own.x : b.x, z = b.own ? b.own.z : b.z, k = b.r / b.R, a = clamp((1 - k) * 2.2, 0, 1) * D; put('under', 'wave', x, .06, z, b.r * 2.15, b.r * 2.15, { m: 1, add: 1, c: b.c, a: (b.fire ? .34 : .7) * a }); if (!b.fire) put('under', 'ring', x, .05, z, b.r * 2, b.r * 2, { m: 1, add: 1, c: [1, .92, .7], a: .4 * a }); }
  },
});
SK.MV.push('moveTops', 'moveCoins', 'moveClubs', 'slowly'); SK.LISTS.push('tops', 'coins', 'clubs', 'bumps', 'fires');
{ const d2 = SK.draw2, rs = SK.reset; SK.draw2 = t => { d2(t); SK.draw3(t); }; SK.reset = () => { rs(); SK.LC = {}; SK.meta = { perm: {}, star: 0 }; SK.count(); for (const k in SK.s) SK.s[k].sn = SK.s[k].re = 0; SK.meta = { perm: {}, star: 0 }; SK.fire = null; SK.coatT = SK.honT = SK.pgV = 0; }; }
