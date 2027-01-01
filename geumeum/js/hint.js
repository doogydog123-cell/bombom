// 곁의 인물이 알려 주는 법: 먼저 말로, 그래도 모르면 그 옆으로 가서 폴짝폴짝 가리키고, 그래도 모르면 직접 한 번 해 보인다. scene.js 다음에 불러온다
Object.assign(TL, {
  ht: null, know: {},
  // 지금 쓸 수 있는 이야기 속 방법
  trick() {
    const T = TL.tg, h = W.hero, near = L => L.sort((a, b) => hyp(a.x - h.x, a.z - h.z) - hyp(b.x - h.x, b.z - h.z))[0], B = TL.bs;
    if (T && T.k === 'kitchen4') { const l = near(TL.lids.filter(q => !q.fly && q.t > .35)); return l ? { id: 'lid', o: l } : null; }
    if (T && T.k === 'tteok') { const A = TL.anvil; return A && !A.done && !A.mv ? { id: 'anvil', o: A } : null; }
    if (T && T.k === 'climb5') { const j = near(TL.jars.filter(q => q.hot)); return j ? { id: 'jar', o: j } : null; }
    if (T && T.k === 'well4') return T.st === 'fight' ? { id: 'wet', o: T.e } : null;
    if (TL.duel && !TL.duel.end && TL.P.no === 5) { const j = near(TL.jars.filter(q => !(q.cd > 0))); return j ? { id: 'lure', o: j } : null; }
    if (B && B.gt >= 0 && GM.bosses[0] && !GM.bosses[0].dead) return { id: 'b' + B.s, o: B }; return null;
  },
  HTAT: { lid: [.5, 6, 11.5], anvil: [99, 8, 15], jar: [99, 1.6, 4.2], wet: [.2, 99, 99], lure: [6, 20, 99], b0: [1.2, 9, 99], b1: [1.2, 9, 99], b2: [99, 99, 99] }, // b2: 줄을 고르는 동안에는 “우리 줄 앞을 막아 줘!”가 알려 준다
  used(id) { return id === 'lid' ? GM.did.lid || 0 : id === 'jar' || id === 'lure' ? GM.did.slip || 0 : id === 'anvil' ? GM.did.fly || 0 : id[0] === 'b' ? GM.did.trick || 0 : 0; },
  hintStep(dt, h) {
    if (TL.mv || TL.turn || TL.seal || TL.rest) { if (TL.ht) TL.hintEnd(); return; } let H = TL.ht; const q = TL.trick();
    if (H && TL.used(H.id) > H.n) { TL.know[H.id] = 1; if (!H.demo) GM.tell('know', H.id); return TL.hintEnd(); } if (!q) { if (H && (H.off += dt) > (H.id === 'lid' ? 9 : 2.5)) TL.hintEnd(); else if (H) TL.kidBack(); return; }
    if (!H || H.id !== q.id) { if (H) TL.hintEnd(); H = TL.ht = { id: q.id, t: 0, lv: 0, off: 0, n: TL.used(q.id) }; GM.tell('learn', q.id); } H.off = 0; if (H.o !== q.o) { H.o = q.o; if (H.lv > 1) H.lv = 1; } if (H.id === 'anvil' && q.o.on && !q.o.help) return; H.t += dt;
    const A = TL.HTAT[H.id], kn = TL.know[H.id], at = kn ? H.id === 'jar' ? A[H.lv] * 1.6 : [Math.max(8, A[0]), 16, 24][H.lv] : A[H.lv]; if (!(W.t < TL.sayT && TL.sayP > 2) && (H.lv < 3 && H.t >= at && A[H.lv] < 99 || H.lv === 0 && A[0] === 99 && H.t >= A[1] * (kn ? 2 : 1) && (H.lv = 1))) { H.lv++; TL.hintDo(H, h); } if (H.demo && H.lv === 3) TL.hintDemo(H, h);
  },
  // 하늘에 있는 동생은 위쪽에서 말한다
  sky() { const A = W.arena, p = TL.ropes.find(q => q.kind === 'S'); return p ? { x: p.x, z: p.z, h: 6 } : { x: A.x, z: A.z - A.r * .7, h: 5 }; },
  hintDo(H, h) {
    const o = H.o, id = H.id, lv = H.lv, K = TL.kids, say = (who, at) => TL.say(who, 'h_' + id + lv, { pri: 3, sec: 2.8, at });
    if (id === 'anvil') { const m = TL.mom; if (!m || m.stay || m.era) return; if (lv === 2) { m.go = { x: o.x - 2.2, z: o.z - .1, sp: 6.5 }; m.jump = 2.6; say('mom'); } if (lv === 3) { m.go = { x: o.x, z: o.z - .2, sp: 6.5 }; say('mom'); H.demo = 1; } H.mom = 1; return; }
    if (id[0] === 'b') return say('sis', TL.sky()); if (!K) return; const s = K.sis, b = K.bro;
    if (id === 'lid') { if (lv === 2) { s.go = { x: o.x - 1.15, z: o.z - .05 }; s.jump = 5; say('sis'); } else if (lv === 3) { b.go = { x: o.x, z: o.z + .02 }; H.demo = 1; say('bro'); } else { say('sis'); s.jump = 1.2; } return; }
    if (id === 'jar') { K.hug = 0; if (lv === 2) { s.jump = b.jump = 2.4; say('sis'); } if (lv === 3) { say('bro'); H.demo = 1; const T = TL.tree; TL.dl.gam = { art: 'gam', x: T.x - .6, z: T.z + .4, s: .95, y: 3.4, y0: 3.4, x0: T.x - .6, z0: T.z + .4, fly: { t: 0, T: .55, o } }; sfx('throw'); } return; } say(id === 'wet' ? 'bro' : 'sis');
  },
  // 직접 해 보이기: 오빠가 솥뚜껑을 밟고, 어머니가 떡메를 세 번 친다
  hintDemo(H, h) {
    const o = H.o; if (H.id === 'lid') { const b = TL.kids && TL.kids.bro; if (b && b.go && hyp(b.x - o.x, b.z - o.z) < .25 && !o.fly && TL.tg) { o.fly = { t: 0, e: TL.tg.e, x0: o.x, z0: o.z }; b.jump = 1; sfx('tophit'); fx('ttkpop', o.x, 0, o.z); H.demo = 2; TL.kidBack(1.2); H.lv = 4; } }
    if (H.id === 'anvil') { const m = TL.mom; if (m && hyp(m.x - o.x, m.z - o.z) < .7) o.help = 1; }
  },
  hintEnd() { const H = TL.ht; TL.ht = null; if (H && H.mom && TL.mom) { TL.mom.go = null; if (H.o) H.o.help = 0; } TL.kidBack(.8); },
  kidBack(t) { const K = TL.kids; if (K && K.at !== 'free') for (const k of ['bro', 'sis']) { const q = K[k]; if (q.go && !q.go.back) q.go.back = W.t + (t || 0); } },
  // 잠깐 자리를 떠난 아이: 알려 줄 곳까지 달려갔다가 제자리로 돌아온다
  kidRun(q, T, dt) { const g = q.go, bk = g.back && W.t > g.back, x = (bk ? T.x + q.dx : g.x) - q.x, z = (bk ? T.z + q.dz : g.z) - q.z, d = hyp(x, z), v = Math.min(d, 7.5 * dt); if (d > .02) { q.x += x / d * v; q.z += z / d * v; if (Math.abs(x) > .15) q.f = x < 0 ? -1 : 1; } if (d < .08 && !(q.jump > 0) && !bk) q.f = 1; q.hop = d > .1 || q.jump > 0 ? q.hop + dt * 11 : 0; if (q.jump > 0) q.jump -= dt; q.y = Math.abs(Math.sin(q.hop)) * (q.jump > 0 && d < .1 ? .7 : .28); if (bk && d < .1) { q.go = null; q.f = 1; } },
});
