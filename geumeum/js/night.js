// 밤새 읽기: 한 번 끝까지 읽은 편을 30분 동안 버티는 모드. 이야기의 틀(story.js 의 TL)에 진행만 갈아 끼운다. talks3.js 다음에 불러온다
// 밤을 여섯으로 나누어 5분마다 책장이 넘어간다. 배경과 적과 큰 적은 그 편에서 본 길의 것만 나오고, 세기는 시간만 따른다
DEF.rule.night = {
  name: '밤새 읽기', len: 300, xp: 4.4, need: [1, .8, .15], drop: .5, rich: .5, prize: 3, mercy: 35,
  // [초, 값]: 사이는 고르게 이어진다
  hp: [[0, 9], [300, 24], [600, 66], [900, 170], [1200, 420], [1500, 900], [1800, 1700]],
  rate: [[0, 62], [300, 150], [600, 220], [900, 285], [1200, 345], [1500, 400], [1800, 460]],
  max: [[0, 30], [300, 64], [600, 92], [900, 116], [1200, 138], [1500, 158], [1800, 176]],
  min: [[0, 15], [300, 38], [600, 58], [900, 78], [1200, 98], [1500, 118], [1800, 136]],
  spd: [[0, .88], [600, 1.06], [1200, 1.2], [1800, 1.32]], gap: [.9, .8, .75, .65, .6, .5],
  boss: [[0, 2000], [240, 4800], [540, 22000], [840, 56000], [1140, 104000], [1440, 175000], [1740, 270000]], two: .6, king: 1.3, tired: 70,
  // 대장이 나오는 때, 몰이, 뜻밖의 일, 큰 적이 나오는 때(그 경의 몇 초)
  cap: [70, 165], rush: 118, ev: [30, 200], at: [[238], [238], [238], [232], [228], [80, 222]], cnt: [[1], [1], [1], [2], [2], [1, 2]],
  capN: [1, 1, 2, 2, 3, 3], caph: 15, pt: { cap: 1, boss: 2, d1: 0, d2: 2, d3: 4 }, light: .06,
  tteok: 18, nut: 30, hat: 12, club: 40, sp: 2,
};
// 두 편의 재료. [큰 적, 언제 보는가]: 둘 다 '' 이면 어느 길에서나, a·b 는 첫째·둘째 고르기
const NTB = {
  t1: [['tiger'], ['tgmom', 'a', 'right'], ['tgwet', 'a', 'right'], ['tgapr', 'a', 'mine'], ['tgdish', 'a', 'mine'], ['tgaxe', 'b', 'right'], ['tgdiz', 'b', 'mine'], ['tgking']],
  t2: [['wbam'], ['eoduk'], ['dkb'], ['choe', 'a', 'right'], ['bott', 'a', 'mine'], ['clubH'], ['clubS', 'b', 'right'], ['clubJ', 'b', 'mine'], ['clubK']],
};
// 밤의 시각: 옛날에는 밤을 다섯 경으로 나누어 북을 쳤다. 여섯째는 동트기 전
const NTW = [['초경', '저녁 7시', '#7f86c4'], ['이경', '밤 9시', '#6f78bc'], ['삼경', '밤 11시', '#646cb4'], ['사경', '새벽 1시', '#6a70b0'], ['오경', '새벽 3시', '#8484b8'], ['새벽', '새벽 5시', '#c0a0b4']];
const NTST = { tiger: 'leap', tgmom: 'hide', tgapr: 'hide', tgwet: 'leap', tgdish: 'plates', tgaxe: 'crack', tgdiz: 'roll', wbam: 'doze', eoduk: 'night', dkb: 'drag', choe: 'gold', bott: 'order', clubH: 'tumble', clubS: 'toss', clubJ: 'skip' };
// 달판의 특별한 칸: 편마다 셋. 셋 다 두 점
DEF.nightsp = {
  t1: { s1: { name: '떡메', icon: 'ttk', t: '18초마다 큰 떡이 날아가 가장 센 적의 얼굴에 철썩 붙는다' }, s2: { name: '참기름', icon: 'oil', t: '대쉬한 자리에 참기름이 흘러 적이 미끄러진다' }, s3: { name: '동아줄', icon: 'ropeI', t: '쓰러지는 순간 동아줄이 내려와 한 번 건져 준다. 하트 두 칸' } },
  t2: { s1: { name: '방망이', icon: 'club', t: '마흔을 쓰러뜨릴 때마다 뚝딱! 큰 방망이가 내려치고 금화가 나온다' }, s2: { name: '개암', icon: 'gaeam', t: '하트가 하나만 남으면 개암이 딱! 둘레의 적이 모두 놀라 넘어진다' }, s3: { name: '감투', icon: 'gamtu', t: '맞으면 감투가 3초 동안 숨겨 준다. 12초마다 한 번' } },
};
// 달빛에 걸리는 세 칸은 밤새 읽기에서 하는 일이 다르다
const NTT = {
  g10: '달빛을 빌리면 하트 한 칸을 회복하고 달빛이 절반 더 오래간다', e10: '달빛을 빌리는 순간 둘레의 적이 한꺼번에 크게 다친다', n10: '달빛을 빌리면 3초 동안 적이 모두 멈춘다',
  c6: '달빛이 25% 빨리 찬다', g9: '달빛이 20% 빨리 찬다', e9: '달빛이 20% 빨리 찬다', c5: '대쉬가 20% 빨리 찬다', e4: '대쉬로 지나간 적이 다치고 대쉬가 빨리 찬다', n4: '대쉬를 한 번 더 이어서 할 수 있다', n9: '대쉬한 뒤 2초 동안 공격이 훨씬 빨라진다',
};
for (const [k, n, l] of [['g_night', '밤새 읽기', ['한 번 끝까지 읽은 책으로 30분을 버티는 놀이다. 5분마다 책장이 넘어가고, 본 길에서 만난 적과 큰 적만 나온다.', '무기와 보조는 어느 이야기에서 만났든 모두 나온다. 중간에 쓰러져도 금화는 가져간다.']], ['g_board', '달판', ['밤새 읽기에서만 쓴다. 큰 적과 대장을 이기면 점이 생기고, 점 하나로 칸 하나를 켠다. Q를 누르면 열린다.', '이야기마다 특별한 힘이 셋씩 있다. 새 밤이 시작되면 판은 다시 비어 있다.']]]) DEF.text['t1_' + k] = { g: '설명서', name: n, k, form: '', l };
DB = clone(DEF);
const NT = {
  cur(L, t) { let i = 0; while (i < L.length - 1 && L[i + 1][0] <= t) i++; const a = L[i], b = L[i + 1]; return b ? lerp(a[1], b[1], (t - a[0]) / (b[0] - a[0])) : a[1]; },
  // 읽은 길(예: ['right/right'])에서 만난 큰 적과 장
  bigs(t, R) { return NTB[t].filter(([, q, v]) => !q || R.some(r => r.split('/')[q === 'a' ? 0 : 1] === v)).map(b => b[0]); },
  txt(k) { const S = GM.nt && GM.nt.sp && GM.nt.sp[k]; return S ? S.t : NTT[k] || DB.tree[k].t; },
  // 30분짜리 판을 그 편의 장으로 짠다. 뒤로 갈수록 앞에서 만난 적이 섞이고 몰려오는 방법도 늘어난다
  stage(t, o) {
    const R = DB.rule.night, B = DB.stages[t], P = B.pages, rd = o.reads && o.reads.length ? o.reads : ['right/right'], p0 = NTPG[t], f4 = ['r', 'm'].filter(k => rd.some(r => r.startsWith(k === 'r' ? 'right' : 'mine'))), four = f4[Math.floor(Math.random() * f4.length)] || 'r', all = {}, tab = [];
    const pages = [1, 2, 3, '4' + four, 5, 6].map((n, i) => {
      const S = P.find(p => p.id === p0 + n), t0 = i * R.len, two = k => [NT.cur(R[k], t0), NT.cur(R[k], t0 + R.len)], W0 = DB.rule.wave.tab[S.id] || {}, own = {}; for (const [, m] of S.mix) for (const k in m) own[k] = Math.max(own[k] || 0, m[k]);
      const mix = Object.assign({}, own); if (i > 1) for (const k in all) mix[k] = (mix[k] || 0) + all[k] * (.1 + i * .07); for (const k in own) all[k] = Math.max(all[k] || 0, own[k]); tab.push(...(W0.d1 || []), ...(i > 1 ? W0.d2 || [] : []), ...(i > 3 ? W0.d3 || [] : []));
      return Object.assign({}, S, { no: i + 1, nt: i, name: NTW[i][0], hour: NTW[i][1], len: R.len, ev: [], amb: mixC(S.amb, NTW[i][2], .5), hp: two('hp'), rate: two('rate'), max: two('max'), min: two('min'), spd: two('spd'), thp: NT.cur(R.boss, t0 + 240), mix: [[0, own], [.35, mix]], tab: [...new Set(tab)].slice(-9) });
    });
    return Object.assign({}, B, { pages, time: R.len * 6, xp: R.xp, need: R.need, drop: R.drop, rich: R.rich, mid: null, caps: null, mix: [[0, pages[5].mix[1][1]]] });
  },
  // 판이 시작될 때 이야기의 틀 위에 밤새 읽기의 진행을 얹는다. 다음 이야기를 펼치면 useTale 이 저절로 되돌린다
  lay() {
    const o = GM.o.night, R = DB.rule.night, t = TL.tid, dn = +String(GM.o.diff || 'd1').slice(1); GM.nt = { t, w: 0, L: [], q: [], pts: R.pt['d' + dn] || 0, got: 0, sp: DB.nightsp[t], bigs: NT.bigs(t, o.reads && o.reads.length ? o.reads : ['right/right']), used: [], evs: [], kn: 0, won: 0, cd: { s1: 6, s2: 0, s3: 0 }, C: {}, hk: 1 }; ND.lay(); SK.plus = {};
    NT.b = {}; for (const k in NTX) { NT.b[k] = TL[k]; if (!(k in TL.old0)) TL.old0[k] = TL[k]; TL[k] = NTX[k]; } for (const k of o.leave || []) GM.ban[k] = 1;
  },

  // ── 달판
  prev: k => +k.slice(1) > 1 && k[0] !== 's' ? k[0] + (k.slice(1) - 1) : null,
  cost: k => k[0] === 's' ? DB.rule.night.sp : 1,
  can(k) { const n = GM.nt, p = NT.prev(k); return !SK.tree[k] && n.pts >= NT.cost(k) && (!p || !!SK.tree[p]); },
  learn(k) {
    const n = GM.nt, h = W.hero; if (!NT.can(k)) return 0; n.pts -= NT.cost(k); SK.tree[k] = 1; n.got++; GM.log.push([Math.round(GM.T), '달판 ' + k]); if (k === 'c2' || k === 'g4') { h.mhp++; GM.heal(1); } if (k === 'c3') GM.rerolls++; SK.mods(); return 1;
  },
  point(n) { GM.nt.pts += n; GM.tell('ntpt', n); },
  left: () => ['c', 'g', 'e', 'n', 's'].some(q => Object.keys(DB.tree).concat('s1', 's2', 's3').some(k => k[0] === q && NT.can(k))),

  // ── 경마다 벌어질 일을 시간표에 적어 둔다
  plan(w) {
    const R = DB.rule.night, q = []; R.capT[w].forEach((t, i) => q.push([t, () => NT.caps(R.capN[w] - (i ? 0 : w > 3 ? 1 : 0))])); q.push([R.rushT[w], h => { if (!GM.nt.L.length && !WV.on.some(k => ND.SUR.test(k.id))) TL.wave(h); }]); R.ev.forEach((t, i) => { if (w || i) q.push([t, () => NT.ev()]); }); R.at[w].forEach((t, i) => q.push([t, () => NT.boss(R.cnt[w][i], w === 5 && !i)])); return q.sort((a, b) => a[0] - b[0]);
  },
  // 뜻밖의 일: 부적 궤, 도깨비불 사당, 달빛 제단, 봉인 석등, 복항아리가 돌아가며 나온다
  ev() {
    const n = GM.nt, h = W.hero; if (GM.seal || GM.wisp || GM.altar || GM.luck) return; if (!n.evs.length) { n.evs = ['vault', 'wisp', 'altar', 'seal', 'luck']; for (let i = 4; i > 0; i--) { const j = Math.floor(rr() * (i + 1)); [n.evs[i], n.evs[j]] = [n.evs[j], n.evs[i]]; } } const k = n.evs.shift(), R = DB.rule.hunt, [x, z] = GM.spot(k === 'wisp' ? 5 : k === 'luck' ? 6 : 8), on = (c, s) => fx('buff_on', x, 0, z, { c, s });
    if (k === 'vault') { GM.seal = { x, z, r: 2.7 * Math.sqrt(GM.cr), p: 0, need: R.need, k: 'chest' }; on([1, .82, .35], 1.5); } if (k === 'seal') { GM.seal = { x, z, r: 2.7 * Math.sqrt(GM.cr), p: 0, need: 8 }; on(JADE, 1.4); } if (k === 'luck') { GM.luck = GM.thing('luck', x, z, { hp: 40 + GM.T * .5, pri: 2.2, r: .62, life: 12, brk: 'luck_break', size: 1.7 }); on([1, .82, .35], 1.2); }
    if (k === 'wisp') { const a = Math.atan2(z - h.z, x - h.x) + (rr() < .5 ? 1 : -1) * (1.9 + rr() * .8), D = 21 * GM.cr; GM.wisp = { x, z, t: 0, life: 50, on: 0, hx: h.x + Math.cos(a) * D, hz: h.z + Math.sin(a) * D * .85 }; on(JADE, 1.2); W.clr.push({ x: GM.wisp.hx, z: GM.wisp.hz, r: 4 }); } if (k === 'altar') { GM.altar = { x, z, r: 2.3, st: 'wait', L: [], t: 0 }; on([1, .86, .5], 1.4); W.clr.push({ x, z, r: 3.4 }); }
    GM.tell(k); sfx('chime');
  },
  // 대장: 금관을 쓴 큰 녀석이 졸개를 거느리고 온다. 모두 잡으면 달판의 점과 보물 궤
  caps(n) {
    const h = W.hero, R = DB.rule.night, L = []; if (GM.nt.L.length || GM.capsOn().length) return; const ids = Object.keys(TL.P.mix[1][1]).filter(k => !/^(song|bam|siru)$/.test(k) && k !== TL.as('song') && k !== TL.S.base), sd = h.vx > 0 ? 1 : 3; GM.caps = GM.caps.filter(e => !e.dead && !e.gone);
    for (let i = 0; i < n; i++) { const id = ids[Math.floor(rr() * ids.length)] || 'song', [x, z] = GM.rim(i ? (sd + 2 * i) % 4 : sd), e = TL.one(id || 'gwang', h.x + (x - h.x) * .75, h.z + (z - h.z) * .6, { hp: R.caph * (n > 1 ? .7 : 1), s: 1.75, set: { el: 1, cap: 1, xp: 0, at: GM.T } }); if (!e) continue; L.push(e); GM.caps.push(e); fx('cap_in', e.x, 0, e.z, { s: e.s / 3.6 }); for (let j = 0; j < 6; j++) { const a = j / 6 * TAU; TL.one('song', e.x + Math.cos(a) * 2.4, e.z + Math.sin(a) * 2, GM.WEAK); } } if (L.length) { sfx('cap_in'); GM.tell('cap', L); }
  },
  // 큰 적: 본 것 가운데 아직 안 나온 것부터. 마지막 큰 적은 새벽에만 온다
  pickBig() { const n = GM.nt, king = NTB[n.t][NTB[n.t].length - 1][0]; let A = n.bigs.filter(b => b !== king && !n.used.includes(b)); if (!A.length) { const last = n.used[n.used.length - 1]; n.used = []; A = n.bigs.filter(b => b !== king && b !== last); } const e = n.w < 1 ? A[0] : A[Math.floor(rr() * A.length)]; n.used.push(e); return e; },
  boss(c, king) {
    const n = GM.nt, h = W.hero, R = DB.rule.night, hp = NT.cur(R.boss, GM.T) * Math.pow(GM.df.boss || 1, .65), K = NTB[n.t][NTB[n.t].length - 1][0]; WV.free(); GM.caps.forEach(e => e.cap = 0); GM.caps = [];
    for (let i = 0; i < c; i++) { const id = king ? K : NT.pickBig(), [x] = GM.rim(i ? (h.vx > 0 ? 3 : 1) : h.vx > 0 ? 1 : 3), e = TL.beast(id, h.x + (x - h.x) * .7, h.z - 2.4 + i * 2, hp * (c > 1 ? R.two : king ? R.king : 1), 0, { lo: 0, res: 1, nb: 1, at: GM.T, sw: 4 + i * 6 }); if (!e) continue; e.cool = 1.4 + i; n.L.push(e); if (id === 'tgaxe') TL.duel = { e, t: 0 }; if (id === 'clubK') e.res = 1; if (n.won >= n.bigs.length - 1 && !king) { e.tint = [1.12, .94, .58]; e.gold = 1; } }
    if (n.L.some(e => e.gold)) { const A = DB.rule.night.foe[n.w] || [], k = A[Math.floor(rr() * A.length)]; if (k) ND.send(k, k === 'byp' || k === 'jing' ? 1 : 2); } /* 다시 만난 큰 적은 금빛이 돌고 전용 적을 데려온다 */
    GM.tell('ntboss', n.L); sfx('horn'); TL.quiet = 1;
  },
  down(e) {
    const n = GM.nt, R = DB.rule.night; n.L = n.L.filter(b => b !== e); n.won++; (GM.did.nb = GM.did.nb || []).push(e.id + ' ' + Math.round(GM.T - e.at)); if (TL.duel && TL.duel.e === e) TL.duel = null; GM.mid = n.L[0] || null; GM.picks++; GM.sure = Math.max(GM.sure, 1); for (let i = 0; i < 24; i++) GM.drop(e.x, e.z, GM.need / 44, 1); GM.items.push({ k: 'cake', x: e.x, z: e.z, t: -.6 }); GM.spill(e.x, e.z, DB.rule.hunt.mid * .6); { const q = GM.items.length; TL.prize(e, 1); for (const i of GM.items.slice(q)) i.ev = 1; } NT.point(R.pt.boss); NTSP.won(n); sfx('win1'); GM.log.push([Math.round(GM.T), '큰 적 ' + e.id]); GM.tell('ntwin', e);
  },
  // 너무 오래 끌면 제풀에 지쳐 달아난다. 밤은 멈추지 않는다
  tired(e) { const n = GM.nt; n.L = n.L.filter(b => b !== e); if (TL.duel && TL.duel.e === e) TL.duel = null; if (TL.st && TL.st.e === e) TL.stormEnd(1); TL.flee(e); GM.mid = n.L[0] || null; GM.tell('ntflee', e); },

  // ── 특별한 칸이 하는 일
  tough() { const h = W.hero; let b = null, v = 0; for (const e of W.en) { if (e.dead || e.gone || e.off || e.inv || e.born > 0 || hyp(e.x - h.x, e.z - h.z) > 9.5) continue; const s = (e.big ? 1e7 : e.cap ? 1e6 : 0) + e.hp; if (s > v) { v = s; b = e; } } return b; },
  special(dt, h) {
    const n = GM.nt, R = DB.rule.night, T = SK.tree, C = n.cd, t1 = n.t === 't1', t2 = n.t === 't2', pow = W.mod.pow; for (const k in C) C[k] -= dt;
    if (T.s1 && t1) { if (C.s1 <= 0 && !n.C.fly) { const e = NT.tough(); if (e) { C.s1 = R.tteok; n.C.fly = { t: 0, e, x0: h.x, z0: h.z - .3 }; sfx('throw'); } else C.s1 = 1; } const F = n.C.fly; if (F && (F.t += dt / .6) >= 1) { const e = F.e; n.C.fly = null; const x = e.x, z = e.z; fx('ttkhit', x, 0, z, { s: 1 }); sfx('heavy'); sfx('munch'); GM.did.sp = (GM.did.sp || 0) + 1; for (const q of [...W.en]) if (q !== e && !q.dead && !q.big && hyp(q.x - x, q.z - z) < 2.6) { q.hold = Math.max(q.hold || 0, 1.4); hitEn(q, 34 * pow, q.x - x, q.z - z, 8, 'hit_s', 'item'); } if (!e.dead && !e.gone && e.st !== 'leave' && e.st !== 'act') { if (e.big) { hitEn(e, 60 * pow, 0, 1, 0, 'hit', 'item'); if (!e.dead && !e.jump && !e.dash) { cancel(e); e.ttk = 1; stun(e, 2.4, 1.6); } } else hitEn(e, 220 * pow, 0, 1, 6, 'hit', 'item'); } } }
    if (T.s2 && t1 && h.roll && (n.C.oil = (n.C.oil || 0) - dt) <= 0) { n.C.oil = .09; const L = W.pud.filter(p => p.kind === 'oil'); if (L.length < 16) W.pud.push({ x: h.x, z: h.z, r: 1.5, kind: 'oil', l: 6, m: 6, rot: rr() * 6, why: { who: '', pat: '' } }); if (!n.C.oilS) sfx('jar'); n.C.oilS = 1; } if (!h.roll) n.C.oilS = 0;
    if (T.s1 && t2 && n.kn >= R.club) { n.kn = 0; const L = DB.skills.club.lv[5], t = NT.tough() || { x: h.x + 2, z: h.z }; GM.did.sp = (GM.did.sp || 0) + 1; SK.clubs.push({ t: 0, T: .62, x: t.x, z: t.z, e: t.d ? t : null, L: Object.assign({}, L, { dmg: 60, coin: 0, wave: 0 }), ev: 1, r: 3.4, f: t.x < h.x ? -1 : 1 }); if (rr() < .5) GM.spill(t.x, t.z, 1); if (rr() < .14) GM.items.push({ k: 'cake', x: t.x, z: t.z, t: -.6 }); }
    if (T.s2 && t2 && h.hp <= 1 && C.s2 <= 0 && h.down <= 0) { C.s2 = R.nut; GM.did.sp = (GM.did.sp || 0) + 1; SK.nuts.push({ x0: h.x, z0: h.z, x: h.x, z: h.z, t: 0, T: .05, W: .22, big: 1, L: Object.assign({}, DB.skills.gaeam.lv[4], { dmg: 40, bd: 1.4, hold: 1.8, fear: 1.6 }), r: 7.4, ph: 0 }); h.inv = Math.max(h.inv, 1.4); W.msg = { text: '딱! 모두 놀라 넘어졌다', t: 1.4, good: 1 }; }
    if (n.C.rope && (n.C.rope.t += dt) > 2.2) n.C.rope = null; if (NTSP[n.t]) NTSP[n.t](dt, h, n, T, C);
  },
  hurt(h) { const n = GM.nt; ND.hurt(); NTSP.hurt(h, n); if (SK.tree.s3 && n.t === 't2' && n.cd.s3 <= 0 && h.down <= 0) { n.cd.s3 = DB.rule.night.hat; SK.hat = { x: h.x, z: h.z, hid: 1 }; SK.hatT = 3; SK.hatN = 1; sfx('gamtu'); fx('pop', h.x, .2, h.z, { s: 1.1 }); GM.did.sp = (GM.did.sp || 0) + 1; } },
  moon(id) {
    const h = W.hero, T = SK.tree; if (T.g10) { GM.heal(1); if (SK.buff[id] > 0) SK.buff[id] *= 1.5; if (id === 'm_quilt') SK.buff.guard *= 1.5; } if (T.e10) { fx('slam', h.x, 0, h.z, { s: 2.4 }); for (const e of [...W.en]) { const x = e.x - h.x, z = e.z - h.z; if (!e.dead && hyp(x, z) < 7.5) hitEn(e, (e.big ? 160 : 90) * W.mod.pow, x, z, 9, 'hit', 'item'); } } if (T.n10) { W.still = Math.max(W.still, 3); W.stillAt = [h.x, h.z]; sfx('still'); }
  },

  // ── 해가 뜬다: 닭이 울면 남은 적이 모두 스르르 사라진다
  dawn(h) { const n = GM.nt; n.sun = 1; for (const e of n.L) { e.lo = 0; e.gone = 1; fx('pop', e.x, .5, e.z, { s: 2.4 }); } n.L = []; GM.mid = null; if (TL.st) TL.stormEnd(1); TL.sweep('melt'); W.pud.length = 0; GM.seal = GM.luck = GM.wisp = GM.altar = null; GM.caps = []; GM.pullAll(); W.opt.hold = 1; SK.clear(); GM.st = 'clear'; GM.wait = 7.5; GM.log.push([Math.round(GM.T), '해가 떴다']); sfx('crow'); GM.tell('dawn'); },
  day(dt) { const c = hex('#ffe9c8'), q = 1 - Math.exp(-dt * .8); TL.amb = (TL.amb || c).map((v, i) => v + (c[i] - v) * q); VIEW.amb = TL.amb; W.hero.inv = 1; },
};
const mixC = (a, b, k) => { const p = hex(a), q = hex(b); return '#' + p.map((v, i) => Math.round(clamp(lerp(v, q[i], k), 0, 1) * 255).toString(16).padStart(2, '0')).join(''); };

// ── 이야기 대신 들어가는 진행
const NTX = {
  open(id, first) {
    const h = W.hero, n = GM.nt, P = TL.P = TL.S.pages[n.w]; W.hold = null; W.showHero = 1; W.look = null; Object.assign(TL, { mv: null, ht: null, axe: null, dl: {}, trk: [], hides: [], scrib: null, k: 0, ei: 0, pt: 0, hurry: 0, rs: 0, aft: null, lull: 0, pops: [], quiet: first ? 2 : 1.6, seal: null, rest: null, soft: 1, kids: null, mom: null, gifts: [], roll: null, wind: 0, tg: null, duel: null, anvil: null, fly: null, toss: null, jars: [], lids: [], ropes: [], cast: {}, dq: [], door: null, well: null, sot: null, tree: null, rise: first ? W.t - 9 : W.t + .75, cx: h.x, cz: h.z, red: 0, gap: 0, began: 0, go: null, tied: 0, line: null, st: null, halt: 0 });
    if (n.t === 't2') Object.assign(TL, { nut: null, nutT: 0, nfly: null, lamps: [], wisps: [], heap: null, bangs: [], junk: [], rain: null, wet: 0, base: null, wk: 0, gcl: null, lcl: null, attic: null });
    const J = { t3: { pads: [], padI: 0, padT: 0, padW: 0, bells: [], pots: [], potT: 0, ecs: [], cus: [], rocks: [], trl: [], trT: 0, snds: [], hae: null }, t4: { shg: undefined, ebb: 0, scr4: null, thk4: null, mph4: 0, sea4: null, spl4: null, hp4: null, wood4: [], moon4: [], pad4: [], clo4: 0, gone4: 0, dur4: null, rnf4: [], cld4: [], gst4: null, qz4: null, pen4: null, op5: 0, hol4: [], cot4: [], gat4: null, brz4: [], juk4: null, wip4: null, tdT: 0 }, t5: { rod5: null, rds5: [], bem5: null, sr5: 0, byo5: [], mot5: null, hrs5: null, bel5: null, rok5: [], swy5: null, dan5: null, gap5: null, eye5: 0, snw5: n.w === 5 ? 1 : 0, pil5: null }, t6: { snd6: [], dk6: null, dkT: 0, rol6: 0, rolT: 0, sh6: null, meg6: null, ssm6: null, jim6: [], til6: null, big6: null, tie6: 0, gid6: null, arm6: null, bub6: null, spt6: null, mae6: null, sgn6: null, op6: 0, wav6: null, sfl6: null, ptl6: null, hid6: null, dro6: null, free6: 0, run6: null, gf6: null, raf6: 0, str6: null, hc6: 0, ost6: '' } }[n.t]; if (J) Object.assign(TL, { wps: [], wpT: 0, sky3: null, skA: null, base: null, sc4: '', shz: undefined, shy: 9999 }, J);
    if (NTLD[P.id] !== undefined) W.land = NTLD[P.id]; ND.open(); if (!first) warmQ.push(...NTART(n.t, n.w)); n.wm = 0;
    TL.dimN = 0; WV.reset(first ? 27 : 10); WV.p2 = 1; W.clr = [{ x: h.x, z: h.z, r: 2.4 }]; W.pud.length = 0; for (const o of W.extra) o.hp = -9; GM.luck = GM.seal = GM.wisp = GM.altar = null; GM.mid = null; GM.log.push([Math.round(GM.T), P.name]); n.q = NT.plan(n.w); n.ov = 0; n.go = 0; TL.after(first ? .15 : .7, () => GM.tell('watch', P)); if (!first) { GM.heal(1); TL.after(2.2, () => GM.tell('ntrest')); }
  },
  at() { return TL.k; },
  busy() { return 1; }, last() { return 0; }, inkUp() { }, hintStep() { }, react() { }, idle() { }, help() { }, near1(k, h) { return { x: h.x, z: h.z }; }, write() { }, voice() { }, duo() { return 0; }, chat(id, h, o) { if (o && o.end) o.end(h, { L: [] }); },
  pct() { return Math.min(100, Math.floor(GM.T / GM.S.time * 100)); },
  run(dt, S, h) {
    const n = GM.nt, R = DB.rule.night; TL.tick(dt, h); if (GM.T >= S.time) return NT.dawn(h); if (TL.turn) { warmStep(3); return TL.turning(dt, h); } const t = GM.T - n.w * R.len; TL.pt += dt; TL.k = clamp(t / R.len, 0, 1); NT.special(dt, h);
    while (n.q.length && t >= n.q[0][0]) n.q.shift()[1](h); n.L = n.L.filter(e => !e.gone && !(e.dead)); ND.step(dt, h); if (!n.wm && TL.k > .6 && n.w < 5) { n.wm = 1; warmQ.push(...NTART(n.t, n.w + 1)); }
    n.L.forEach((e, i) => { if (!e.inv) TL.reel(e, h); TL.stormy(e, dt, NTK[e.id] ? NTK[e.id][e.ph || 0] : NTST[e.id]); if (GM.T - e.at > R.tired + (n.w > 2 ? 25 : 0) && e.st === 'move' && !e.run && !e.jump && !e.dash && !(TL.st && TL.st.e === e)) NT.tired(e); });
    if (n.L.length && h.hp <= Math.max(1, h.mhp * (GM.df.stV > 1 ? .25 : [.7, .5][n.w] || .25)) && h.down <= 0 && GM.T >= (n.mc || 0) && !GM.items.some(i => i.k === 'cake')) { n.mc = GM.T + R.mercy * (GM.df.stV > 1 ? 1.8 : 1); const [x, z] = GM.spot(4.5); GM.items.push({ k: 'cake', x, z, t: -.6 }); }
    TL.feed(dt, S, h); WV.step(dt, h);
    if (t >= R.len && n.w < 5 && !n.go && !n.L.length) { n.go = 1; for (const e of GM.caps) e.cap = 0; GM.caps = []; TL.lullOn(); TL.after(1.5, () => { n.w++; GM.pullAll(); TL.turn = { t: 0, sw: 0, back: 0, to: TL.S.pages[n.w].id, k: 0 }; TL.halt = 1; sfx('page'); GM.tell('turn', { text: '', no: n.w + 1 }); for (const i of GM.items) if (i.k === 'chest') { i.x = h.x + rr() - .5; i.z = h.z + 1; } }); }
  },
  again(h) { const n = GM.nt; if (!SK.tree.s3 || n.t !== 't1' || n.rope) return 0; n.rope = 1; n.C.rope = { x: h.x, z: h.z, t: 0 }; h.hp = Math.min(2, h.mhp); h.inv = h.inT = 3; h.roll = null; sfx('ropein'); fx('doll_save', h.x, 0, h.z); W.slow = .3; W.slowT = .5; W.msg = { text: '동아줄이 내려와 건져 주었다!', t: 1.9, good: 1 }; for (const e of [...W.en]) if (!e.dead && !e.big && hyp(e.x - h.x, e.z - h.z) < 6) hitEn(e, 9999, e.x - h.x, e.z - h.z, 14, 'hit_s', 'item'); GM.tell('up', 'rope'); return 1; },
  lidFoe() { return GM.nt.L.find(e => (e.id === 'tgdish' || e.id === 'bott') && !e.dead) || null; },
  marks() { const L = []; for (const w of WV.on) if (w.c && WV.live(w.c)) L.push([w.c, 'chest', '#f4c552', 1.2]); for (const l of TL.lids) if (!l.fly) L.push([l, 'lidp', '#74dcc4', .3]); for (const e of GM.nt.L) if (!e.hid) L.push([e, 'raid', '#ffa56b', 2]); return L; },
  goal(h) { const Q = TL.st, by = L => L.slice().sort((a, b) => hyp(a.x - h.x, a.z - h.z) - hyp(b.x - h.x, b.z - h.z))[0]; if (TL.turn) return null; if (Q && Q.k === 'hide' && Q.in === 'peek') return { x: Q.tx, z: Q.tz, r: .5, w: 1.6 }; if (GM.items.some(i => i.k === 'chest')) return null; const l = TL.lidFoe() && by(TL.lids.filter(q => !q.fly)); if (l) return { x: l.x, z: l.z, r: .2, w: 1.4 }; const e = GM.nt.L.length && by(GM.nt.L.filter(e => !e.off)); return e ? { x: e.x, z: e.z, r: e.d.r + 2.6, w: .7 } : null; },
  cb(k, d) {
    const n = GM.nt; if (k === 'land') { if (d.nb) d.landT = W.t + .12; return 1; } if (k === 'drop') { TL.dropped(d); return 1; } if (k === 'bossDie') { if (d.nb) NT.down(d); return 1; } if (k === 'phase') return 0;
    if (k === 'kill') { n.kn++; if (d.d && d.d.oil && W.pud.length < 14) W.pud.push({ x: d.x, z: d.z, r: 1.9, kind: 'oil', l: 7, m: 7, rot: rr() * 6, why: { who: '', pat: '' } }); if (d.cap && GM.st === 'run' && !GM.caps.some(q => q !== d && !q.dead && !q.gone)) NT.point(DB.rule.night.pt.cap); } if (k === 'hurt') NT.hurt(W.hero); return 0;
  },
  draw(t) {
    const n = GM.nt, h = W.hero, UP = v => [v * Math.cos(VIEW.pitch), -v * Math.sin(VIEW.pitch)], F = n.C.fly, P = n.C.rope; NT.b.draw.call(TL, t); ND.draw(t); NTSP.draw(t, h, n.C); warmStep(1);
    if (F) { const k = clamp(F.t, 0, 1), x = lerp(F.x0, F.e.x, k), z = lerp(F.z0, F.e.z, k), q = UP(Math.sin(k * Math.PI) * 2.6 + .8); sha(x, z, 1.8, .5); put('top', 'ttk', x, q[0], z + q[1], 2, 2, { m: 2, rot: k * 8 }); }
    if (P) { const k = clamp(P.t * 3, 0, 1) * clamp((2.2 - P.t) * 2, 0, 1), L = 14, up = (1 - k * (2 - k)) * L; put('under', 'ring', P.x, .04, P.z, 3.2, 3.2, { m: 1, c: [1, .84, .42], a: .6 * k }); for (let i = 0; i < 3; i++) { const q = UP(i * L / 3 + up); put('over', 'ropeS', P.x, q[0], P.z + q[1] - .1, 4.2, L / 3 * 1.02, { k: P.z - .1 }); } }
  },
};
{
  const step0 = GM.step, lend0 = MEET.lend, rich0 = GM.rich;
  GM.step = function (dt) { step0.call(GM, dt); if (GM.night && GM.st === 'clear') NT.day(dt); };
  MEET.lend = function (id) { lend0.call(MEET, id); if (GM.night) NT.moon(id); };
  GM.rich = function () { return rich0.call(GM) * (GM.night ? 1 + DB.rule.night.light * ((GM.o.night || {}).light || 0) : 1); };
}
