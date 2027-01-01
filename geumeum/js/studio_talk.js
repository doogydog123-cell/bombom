// 스튜디오의 '이야기'와 '소리' 방
for (const [k, v] of Object.entries({ tx: 'open', txi: 0, so: 'pop', snd: 1 })) if (ST[k] === undefined) ST[k] = v;
W.snd = (id, v) => { if (ST.snd) SND.play(id, v); }; fxHook = id => { if (ST.snd) SND.hook(id); }; SND.vol(.5, .55);
for (const ev of ['pointerdown', 'keydown']) addEventListener(ev, () => SND.wake(), true);
$('#snd').onclick = () => { ST.snd = ST.snd ? 0 : 1; $('#snd').setAttribute('aria-pressed', !!ST.snd); if (!ST.snd) SND.music('none'); saveUI(); };

// ── 이야기: 글을 고치면 가운데 화면에 게임과 같은 자리로 보인다
const NAME0 = '달래';
ROOMS.text = {
  name: '이야기', form: 0,
  open() { const d = DB.text[ST.tx] || DB.text[ST.tx = Object.keys(DB.text)[0]]; ST.txi = clamp(ST.txi, 0, Math.max(0, d.l.length - 1)); W.reset(d.form || 'girl'); W.opt.atk = 0; W.opt.inv = 1; W.opt.clear = 5; W.focus = { x: 0, z: -.8, dist: d.k === 'tale' ? 12 : d.k === 'talk' ? 11 : 17 + (d.k === 'big' && DB.enemies[d.boss] ? DB.enemies[d.boss].size : 0) }; W.land = /^t[1234]_(attic|book|kid|back)/.test(ST.tx) ? 3 : /^t[1234]_/.test(ST.tx) || /^(tiger|tg)/.test(d.boss || '') ? 2 : /end_|bridge/.test(ST.tx) || /pot|toad/.test(d.boss || '') ? 1 : 0; if (d.k === 'big') { const id = d.boss === 'duo' ? 'grandpa' : d.boss; if (DB.enemies[id]) { W.opt.still = 1; place(id, 3 + DB.enemies[id].r * 1.2); if (d.boss === 'duo') place('grandma', -5); } } this.show(); },
  show() { const d = DB.text[ST.tx], v = $('#sayv'), t = jos(d.l[ST.txi] || '', NAME0); v.hidden = false; v.className = d.k; v.replaceChildren(...(d.k === 'big' ? [h('b', { text: d.boss === 'duo' ? '장승 부부' : /^mor/.test(ST.tx) ? (ST.tx === 'mor_girl' ? '소녀로 자랐다' : ST.tx.startsWith('mor2') ? '다시 각성' : DB.morph[d.form].name) : (DB.enemies[d.boss] || { name: '' }).name }), h('span', { text: t })] : [h('span', { text: t })])); },
  tick() { W.inp.x = W.inp.z = 0; W.hero.an.f = W.hero.an.ft = 1; },
  acts() { return [act('다음 줄', () => { const n = DB.text[ST.tx].l.length; ST.txi = (ST.txi + 1) % Math.max(1, n); this.show(); panel(); })]; },
  list() { const G = {}; for (const k in DB.text) (G[DB.text[k].g] = G[DB.text[k].g] || []).push(k); return Object.keys(G).map(g => [h('h2', { text: g }), G[g].map(k => item(k === ST.tx, null, DB.text[k].name, jos(DB.text[k].l[0] || '(빈 글)', NAME0).slice(0, 26), () => { ST.tx = k; ST.txi = 0; enter(); }))]); },
  panel() {
    const d = DB.text[ST.tx], b = DEF.text[ST.tx], tag = 'tx' + ST.tx, one1 = d.k === 'big' || d.k === 'hint', re = () => { ST.txi = clamp(ST.txi, 0, Math.max(0, d.l.length - 1)); this.show(); panel(); side(); };
    return [h('h2', { text: d.g + ', ' + d.name }), h('p', { text: d.k === 'tale' ? '위에서 아래로 한 줄씩 넘어갑니다. {이름} {은} {이} {을} {의} 를 쓰면 아이의 이름과 조사가 들어갑니다.' : one1 ? '한 줄만 씁니다.' : '여러 줄이면 그때그때 하나를 골라 말합니다.' }),
      d.l.map((t, i) => { const a = h('textarea', { rows: 2, 'aria-label': i + 1 + '번째 줄' }); a.value = t; a.onfocus = () => { ST.txi = i; this.show(); }; a.oninput = () => { edit(tag + i, () => d.l[i] = a.value); this.show(); }; a.onchange = side; a.onkeydown = e => e.stopPropagation(); return h('div', { cls: 'ph' + (i === ST.txi ? ' now' : '') }, a, one1 ? null : h('div', { cls: 'pr' }, h('span', { text: i + 1 + '번째 줄' }), act('▲', () => { if (i) { edit(tag, () => d.l.splice(i - 1, 0, d.l.splice(i, 1)[0])); re(); } }, { 'aria-label': '위로' }), act('빼기', () => { if (d.l.length < 2) return toast('한 줄은 있어야 합니다'); edit(tag, () => d.l.splice(i, 1)); re(); }))); }),
      h('div', { cls: 'row' }, one1 ? null : act('+ 줄 더하기', () => { edit(tag, () => d.l.push('')); ST.txi = d.l.length - 1; re(); }, { cls: 'pri' }), act('처음 글로', () => { edit(tag, () => d.l = clone(b.l)); re(); }, { disabled: eq(d.l, b.l) || undefined }))];
  },
};

// ── 소리: 크기와 높이를 바꾸거나 소리 파일로 갈아 끼운다
ROOMS.sound = {
  name: '소리', t: 0, on: 0, wv: null,
  isM: () => ST.so.startsWith('m_'), dur() { return this.isM() ? 6 : 2; },
  open() { if (!DB.snd[ST.so]) ST.so = 'pop'; W.reset('girl'); W.opt.atk = 0; W.opt.inv = 1; W.opt.clear = 6; W.focus = { x: 0, z: -.8, dist: 15 }; this.on = 0; this.wv = null; if (!this.isM()) SND.music('none'); else SND.music(ST.so.slice(2), 1); this.wave(); },
  hear() { SND.wake(); this.t = 0; this.on = 1; if (this.isM()) { SND.music('none'); SND.music(ST.so.slice(2), 1); } else { SND.play(ST.so, ST.so === 'ult' ? ST.form : 0); const k = Object.keys(DB.vfx).find(q => (DB.vfx[q].snd || SND.HOOK[q]) === ST.so); const keep = fxHook; fxHook = null; fx(k || 'levelup', k ? 3 : W.hero.x, 0, 0, { s: k ? 1 : .7 }); fxHook = keep; if (!k) play(W.hero.an, 'cast', 1, .06, 1); } },
  tick(dt) { W.inp.x = W.inp.z = 0; if (this.on) { this.t += dt; if (this.t > this.dur()) this.on = 0; } head(Math.min(this.t, this.dur())); },
  async wave() { const id = ST.so, tok = this.tok = (this.tok || 0) + 1, m = this.isM(); clearTimeout(this.wT); this.wT = setTimeout(async () => { try { const d = await SND.test(id, m ? 6 : 2, id === 'ult' ? ST.form : 0, m ? id.slice(2) : null, 1, 1); if (tok !== this.tok || ST.room !== 'sound') return; this.wv = d; this.time(); } catch (e) { } }, 90); },
  acts() { return [act('듣기', () => this.hear(), { cls: 'pri' }), act('멈추기', () => { SND.music('none'); this.on = 0; })]; },
  list() { const G = {}; for (const k in DB.snd) (G[DB.snd[k].g] = G[DB.snd[k].g] || []).push(k); return Object.keys(G).map(g => [h('h2', { text: g }), G[g].map(k => item(k === ST.so, null, DB.snd[k].name, SNDF[k] ? '파일: ' + SNDF[k].name : '', () => { ST.so = k; enter(); this.hear(); }))]); },
  panel() {
    const d = DB.snd[ST.so], b = DEF.snd[ST.so], m = this.isM(), F = SNDF[ST.so], uses = Object.keys(DB.vfx).filter(q => (DB.vfx[q].snd || SND.HOOK[q]) === ST.so).map(q => DB.vfx[q].name), re = () => { this.wave(); clearTimeout(this.hT); if (!m) this.hT = setTimeout(() => this.hear(), 160); };
    return [h('h2', { text: d.name }), fields(d, m ? [N('v', '크기', 0, 2.5, .05, '배'), N('p', '높이', -12, 12, 1, '반음'), N('sp', '빠르기', .5, 1.6, .02, '배')] : [N('v', '크기', 0, 3, .05, '배'), N('p', '높이', -18, 18, 1, '반음'), N('gap', '다시 나기까지', 0, .5, .005, '초')], b, 'so' + ST.so, re),
      h('h2', { text: '소리 파일' }), h('p', { text: F ? '지금은 넣어 둔 파일 ‘' + F.name + '’로 나옵니다.' : '지금은 코드로 만든 임시 소리입니다. 녹음한 파일이나 만든 파일(mp3, wav, ogg)을 넣으면 그 소리로 바뀝니다.' }),
      h('div', { cls: 'row' }, act('파일 넣기', () => { const f = $('#sfile'); f.value = ''; f.onchange = () => { const q = f.files[0]; if (!q) return; if (q.size > 12e6) return toast('12MB보다 작은 파일을 넣어 주세요'); const r = new FileReader(); r.onload = () => { putSnd(ST.so, r.result, q.name); toast('소리를 바꿨습니다'); side(); panel(); setTimeout(() => { SND.play(ST.so); setTimeout(() => { this.hear(); this.wave(); }, 500); }, 50); }; r.readAsDataURL(q); }; f.click(); }, { cls: 'pri' }), act('처음 소리로', () => { dropSnd(ST.so); side(); panel(); this.wave(); this.hear(); }, { disabled: !F || undefined })),
      uses.length ? [h('h2', { text: '함께 나는 효과' }), h('p', { text: uses.join(', ') + '. 효과마다 다른 소리를 고르려면 ‘효과’ 방의 ‘함께 나는 소리’를 바꾸세요.' })] : null];
  },
  time() { const box = thead(DB.snd[ST.so].name, act('듣기', () => this.hear()), h('span', { cls: 'dim', text: '소리의 크기가 시간에 따라 어떻게 바뀌는지 보여 줍니다' })); const L = this.dur(); axis(box, L, L, 0); const ti = box.querySelector('#ti'), c = h('canvas', { css: `position:absolute;left:0;top:26px;width:${L * pxs}px;height:130px` }); c.width = Math.round(L * pxs); c.height = 130; ti.append(c); if (this.wv) { const g = c.getContext('2d'), d = this.wv, n = c.width, st = d.length / n; g.fillStyle = '#74dcc4'; for (let i = 0; i < n; i++) { let p = 0; for (let j = Math.floor(i * st), e = Math.floor((i + 1) * st); j < e; j += 4) p = Math.max(p, Math.abs(d[j])); const y = Math.min(1, Math.sqrt(p)) * 62; g.fillRect(i, 65 - y, 1, y * 2 + .6); } } },
};
const sndOpts = () => Object.assign({ '': '처음대로 (' + ((DB.snd[SND.HOOK[ST.vfx]] || { name: '없음' }).name) + ')', none: '없음' }, Object.fromEntries(Object.keys(DB.snd).filter(k => !k.startsWith('m_')).map(k => [k, DB.snd[k].g + ' · ' + DB.snd[k].name])));
