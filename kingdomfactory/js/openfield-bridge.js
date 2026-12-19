/* Kingdom Factory v0.11 — open-field battle bridge for the live game.
 * Replaces only Game.prototype.battleFrame (the old side-scrolling battle) while the open-field mode is ON.
 * Growth, economy, rewards (Game.reward / dropItem), wave clear (Game.advance), saves, ranking and UI stay the game's own.
 * Toggle: "전장" button in the battle tools (stored in localStorage key kf.openfield.v011, not in the game save).
 */
(function () {
  'use strict';
  if (!window.OF || !window.OFRender) return;
  const PREF = 'kf.openfield.v011';
  const $ = id => document.getElementById(id);
  let on = true; // OF-7: the old side-scroller battle was removed, open field is always on
  let mode = 'auto'; try { mode = localStorage.getItem('kf.openfield.mode') === 'manual' ? 'manual' : 'auto'; } catch (e) { }
  let installed = false, game = null;
  const S = { battle: null, terrain: null, terrainImg: null, layerImg: null, miniImg: null, carry: [], rewarded: 0, lastWave: 0, restartAt: 0, cam: { x: 0, y: 0 }, keys: {}, sel: new Set(), groups: {}, markers: [], amode: false, drag: null, mini: null, lastNow: 0, VW: 0, VH: 0, dpr: 1, retry: 0, notice: null };

  /* ---------- helpers bound to game globals (game.js is a classic script) ---------- */
  const G = () => window.kingdomFactory && window.kingdomFactory.game;
  const K = () => (window.kingdomFactory && window.kingdomFactory.KF) || {};
  const rnd = x => Math.round(x);
  const rs = w => (K().rewardScale ? K().rewardScale(w) : 1);
  const battleView = () => (typeof isBattleView112 === 'function' ? isBattleView112() : true);

  function allyPlan(g) {
    const classes = [];
    for (let i = 0; i < 8; i++) {
      if (!g.unlocked(i)) continue;
      const s = K().stats(i, g.f[i]);
      classes.push({ idx: i, name: K().F[i][1], interval: Math.max(0.6, s.interval), atk: s.atk, hp: s.hp, armor: s.armor || 0, haste: s.haste || 1, speed: Math.max(48, s.speed || 60), range: Math.max(24, s.range || 28), skill: (g.skills && g.skills[i]) || 0, special: s.special || 0 });
    }
    return { classes, cap: Math.max(1, Math.min(100, g.capacity())), startUnits: 0 };
  }
  function gearFor(g, i) {
    const f = g.f[i];
    return { armor: Math.min(8, f.tier + Math.floor(f.gear[1] / 3) + Math.round((f.bonus[1] || 0) * 3)), helmet: Math.min(8, f.tier + Math.floor(f.gear[2] / 3) + Math.round((f.bonus[2] || 0) * 3)), weapon: Math.min(8, f.tier + Math.floor(f.gear[0] / 3) + Math.round((f.bonus[0] || 0) * 3)), shield: Math.min(8, f.tier + Math.floor(f.gear[3] / 3) + Math.round((f.bonus[3] || 0) * 3)) };
  }

  /* ---------- battle lifecycle ---------- */
  function clearOld(g) {
    try {
      for (const e of g.enemies) g.grid.remove(e);
      for (const u of g.units) g.grid.remove(u);
    } catch (e) { }
    g.enemies = []; g.units = []; g.shots = []; g.bossPending = false;
  }
  function newBattle(g) {
    const w = g.wave, grp = OF.groupOf(w);
    if (!S.terrain || S.terrain.group !== grp) {
      const pre = S.pre && S.pre.terrain.group === grp ? S.pre : null;
      S.terrain = pre ? pre.terrain : OF.genTerrain(grp);
      S.terrainImg = pre ? pre.img : OFRender.renderTerrain(S.terrain);
      S.miniImg = pre ? pre.mini : OFRender.renderMini(S.terrain);
      S.pre = null;
    }
    if (OF.stageOf(w) === 5) { // HELL: prepare the next region in idle time so the switch does not hitch
      const next = grp + 1;
      setTimeout(() => { if (!S.pre || S.pre.terrain.group !== next) { const t = OF.genTerrain(next); S.pre = { terrain: t, img: OFRender.renderTerrain(t), mini: OFRender.renderMini(t) }; } }, 2500);
    }
    const hpS = K().waveScale ? K().waveScale(w) : Math.pow(1.15, w - 1);
    const atkS = K().enemyAtk80 ? K().enemyAtk80(w) : Math.pow(1.15, w - 1);
    const b = new OF.Battle(w, {
      terrain: S.terrain, allyPlan: allyPlan(g),
      enemyHp: hpS * 65 / 60, enemyAtk: atkS * 7.8 / 7, structHp: hpS * 0.45,
      enemyPop: allyPlan(g).cap / (8 + 2 * OF.stageOf(w) + OF.groupOf(w)) * (OF.stageOf(w) === 5 ? 1 : 0.8), // normal waves lighter than HELL
      mode,
      hooks: { kill: onKill, structure: onStruct, loss: () => { g.losses++; }, attack: onAttack, hit: onHit, capture: onCapture, skill: onSkill }
    });
    // carry over surviving army (same classes), else 3 starters
    const roster = S.carry.length ? S.carry : [0, 0, 0];
    const plan = b.ally.classes;
    for (const idx of roster.slice(0, b.ally.cap)) { const c = plan.find(p => p.idx === idx) || plan[0]; if (c) b.spawnAlly(c); }
    S.carry = [];
    S.classStats = {}; for (const c of b.ally.classes) S.classStats[c.idx] = { atk: c.atk, hp: c.hp };
    S.battle = b; S.rewarded = 0; S.lastWave = w; try { OFFX.reset(); } catch (e) { } S.sel.clear(); S.groups = {}; S.amode = false;
    S.layerImg = OFRender.renderLayer(b, S.terrainImg);
    S.planAt = b.t;
    centerOn(b.allyHQ.cx + (b.enemyHQ.cx - b.allyHQ.cx) * 0.2, b.allyHQ.cy + (b.enemyHQ.cy - b.allyHQ.cy) * 0.2);
    flash(`W${w} ${b.hell ? 'HELL · ' : ''}제${b.group}전장 ${b.map.themeName}`);
    try { if (window.KF_HERO) KF_HERO.onBattle(g, b); } catch (e) { console.warn('[openfield] hero', e); }
    return b;
  }
  /* ---------- sound: reuse the game's battle sound queue (coalesced, max concurrency in AssetAudio53) ---------- */
  const audible = () => { try { return audible129(); } catch (e) { return false; } };
  function onAttack(u, t, b) {
    if (u.team !== 0 || b !== S.battle || !audible()) return;
    const g = G(); try { BattleSound129.runAttack(g, u.cls, () => { g.shots.push(0); }); } catch (e) { } g.shots.length = 0;
  }
  function onHit(t, before, src, b) { if (b === S.battle && audible()) (S.hitQ || (S.hitQ = [])).push([t, before, src]); }
  const newSfx = () => { try { return window.OFFX && OFFX.stats.sounds >= 20; } catch (e) { return false; } };
  function flushHits(g) {
    const q = S.hitQ; if (!q || !q.length) return;
    if (newSfx()) { q.length = 0; return; } // OF-6 impact sounds replace the classic impact queue
    try { for (const [t, before, src] of q) { if (!(before > t.hp)) continue; BattleSound129.impact(g, { hp: Math.max(0, t.hp), shield: 0, structure: !!t.w }, before, 0, true, src && src.team === 0 && src.cls != null ? src.cls : -1); } } catch (e) { }
    q.length = 0;
  }
  // growth bought anywhere applies right away: new spawns use the new stats, living units are scaled too
  function syncGrowth(force) {
    const g = G(), b = S.battle; if (!g || !b) return [];
    if (!force && b.t - S.planAt <= 2) return [];
    S.planAt = b.t;
    const p = allyPlan(g), old = b.ally.classes, changed = [];
    p.classes.forEach(c => { if (!old.some(o => o.idx === c.idx)) b.prodTimers.push(c.interval * 0.3); });
    b.prodTimers.length = p.classes.length; b.ally = p;
    for (const c of p.classes) {
      const prev = S.classStats[c.idx];
      if (prev && (Math.abs(prev.atk - c.atk) > 1e-9 || Math.abs(prev.hp - c.hp) > 1e-9)) {
        const ka = c.atk / Math.max(1e-9, prev.atk), kh = c.hp / Math.max(1e-9, prev.hp);
        for (const u of b.units) if (!u.dead && u.team === 0 && u.cls === c.idx && !u.isHero) { u.atk *= ka; u.maxHp *= kh; u.hp *= kh; u.armor = c.armor; u.haste = c.haste; u.upFlash = performance.now(); }
        changed.push(c.idx);
      }
      S.classStats[c.idx] = { atk: c.atk, hp: c.hp };
    }
    return changed;
  }
  function setMode(m) {
    mode = m === 'manual' ? 'manual' : 'auto'; try { localStorage.setItem('kf.openfield.mode', mode); } catch (e) { }
    if (S.battle) S.battle.mode = mode;
    const bt = $('of11Mode'); if (bt) { bt.textContent = mode === 'auto' ? '전투: 자동' : '전투: 수동'; bt.classList.toggle('manual', mode === 'manual'); bt.title = mode === 'auto' ? '새 병력이 자동으로 집결·진격 (누르면 수동)' : '새 병력이 본진 앞에서 대기 · 직접 지휘 (누르면 자동)'; }
    flash(mode === 'auto' ? '전투 모드: 자동' : '전투 모드: 수동 (새 병력 대기)');
  }

  function rewardCap(b) { return Math.round((24 + b.wave) * (b.hell ? 1.5 : 1)); }
  function onKill(u, b) {
    const g = G(); if (!g || b !== S.battle) return;
    g.kills++; g.waveKills++;
    const w = b.wave;
    if (u.kind === 'commander') {
      if (!g.farmMode) g.bossKills++;
      g.logEvent('적 지휘관 격파!', 'boss');
      g.reward({ relic: w < 40 ? 1 : w <= 100 ? 2 : Math.min(6, 2 + Math.floor((w - 101) / 50)), gold: rnd(180 * rs(w)), stone: 4, seal: 2 });
      try { g.dropItem({ id: u.id }, true); } catch (e) { }
      return;
    }
    const over = S.rewarded >= rewardCap(b); // past the per-wave cap: 30% gold, no materials (keeps growth going without farm abuse)
    S.rewarded++;
    const gold = 7 * rs(w) * (u.kind === 'brute' ? 1.5 : 1) * (over ? 0.3 : 1);
    if (over) { S.goldCarry = (S.goldCarry || 0) + gold; const gg = Math.floor(S.goldCarry); S.goldCarry -= gg; if (gg > 0) g.reward({ gold: gg }); return; }
    g.reward({ gold: rnd(gold), ore: u.id % 3 === 0 ? 1 : 0, stone: u.kind === 'caster' && u.id % 2 === 0 ? 1 : 0 });
    try { g.dropItem({ id: u.id }, false); } catch (e) { }
  }
  function onStruct(s, b) {
    const g = G(); if (!g || b !== S.battle) return;
    const big = s.kind === 'hq', notable = big || s.kind === 'tower' || OF.PRODUCTION[s.kind];
    if (!notable) return;
    g.logEvent(s.name + ' 파괴', 'event');
    g.reward({ gold: rnd((big ? 140 : 55) * rs(b.wave)), ore: big ? 5 : 2, stone: big ? 1 : 0 });
  }
  function onCapture(o, b) {
    const g = G(); if (!g || b !== S.battle) return;
    g.logEvent('전방 거점 점령 · 집결지 전진', 'event');
    g.reward({ gold: rnd(90 * rs(b.wave)), ore: 3, stone: 1 });
    flash('거점 점령! 집결지가 전진합니다');
    try { OFFX.sfx('coin', 0.8); } catch (e) { }
  }
  function onSkill(u, b) { const g = G(); if (g && b === S.battle && g.skillProcs) g.skillProcs[u.cls] = (g.skillProcs[u.cls] || 0) + 1; }
  // presentation events from the engine → particles, shake, positional sound
  function drainFx(b) {
    const q = b.fxq; if (!q || !q.length) return;
    if (!window.OFFX || !battleView() || document.hidden) { q.length = 0; return; }
    try { for (const e of q) OFFX.emit(e); } catch (e) { if (!S.fxErr) { S.fxErr = true; console.warn('[openfield] fx', e); } }
    q.length = 0;
  }
  function finishWin(g, b) {
    S.carry = b.units.filter(u => !u.dead && u.team === 0 && !u.isHero).map(u => u.cls);
    try { if (window.KF_HERO) KF_HERO.onEnd(g, b, true); } catch (e) { }
    clearOld(g);
    g.advance();          // original wave-clear: history, cleared/wave++, clear reward, next wave build
    clearOld(g);          // drop the side-scroller enemies built by buildWave
    S.battle = null;
  }
  function finishLose(g, b) {
    g.logEvent(`W${b.wave} 오픈필드 공략 실패 · 재도전`, 'event');
    try { if (window.KF_HERO) KF_HERO.onEnd(g, b, false); } catch (e) { }
    S.carry = []; S.battle = null; S.retry++;
  }

  function ofFrame(g, d) {
    let b = S.battle;
    if (!b || b.wave !== g.wave) { clearOld(g); b = newBattle(g); }
    if (g.enemies.length || g.units.length) clearOld(g);
    // apply growth bought during the battle to new spawns (stats refresh every 2s of game time)
    syncGrowth(false);
    b.step(d);
    flushHits(g);
    drainFx(b);
    if (b.result) { if (b.result.win) finishWin(g, b); else finishLose(g, b); }
  }

  /* ---------- install ---------- */
  function install() {
    if (installed) return; installed = true;
    const proto = K().Game.prototype, orig = proto.battleFrame;
    proto.battleFrame = function (d) {
      if (!on || this !== G()) return orig.call(this, d);
      ofFrame(this, d);
    };
    buildDom();
    requestAnimationFrame(frame);
  }
  const poll = setInterval(() => {
    const g = G();
    if (g && K().Game && K().stats && document.getElementById('battleStage')) { clearInterval(poll); try { install(); } catch (e) { console.error('[openfield] install failed', e); } }
  }, 300);

  /* ---------- DOM overlay inside #battleStage ---------- */
  let stage, cv, cx, mm, hud, cmd, toggleBtn;
  function buildDom() {
    stage = $('battleStage');
    const css = document.createElement('style');
    css.textContent = `
      #of11{position:absolute;inset:0;z-index:3;display:none}
      #of11.on{display:block}
      #of11 canvas.view{position:absolute;inset:0;width:100%;height:100%;cursor:crosshair;touch-action:none}
      #of11w{position:absolute;right:8px;top:8px;z-index:5;display:flex;flex-direction:column;align-items:flex-end;gap:5px;max-width:min(360px,55%)}
      #of11w .chip{position:relative;display:none;background:#14232ddd;border:1px solid #72867b88;border-radius:8px;padding:5px 9px;font-size:12px;color:#e9efea;pointer-events:none;line-height:1.35}
      body.of11-on #of11w .chip{display:block}
      #of11w #of11Toggle{font-size:11px!important;padding:3px 8px!important;min-height:26px!important;height:auto!important;width:auto!important;line-height:1.2!important;background:#263e49ee;border:1px solid #6d8f8a;border-radius:6px;color:#eef4ea;cursor:pointer}
      #of11w #of11Shake{display:none;font-size:10px!important;padding:2px 7px!important;min-height:22px!important;height:auto!important;width:auto!important;line-height:1.2!important;background:#263e49cc;border:1px solid #6d8f8a;border-radius:6px;color:#dfe9e3;cursor:pointer}
      body.of11-on #of11w #of11Shake{display:block} #of11w #of11Shake.off{opacity:.65}
      #of11w .chip b{color:#f0e1b1;font-size:13px} #of11w .hell{background:#a3271f;color:#fff;border-radius:4px;padding:0 5px;margin-left:4px;font-size:11px}
      #of11w .hpT{height:7px;background:#3a2a24;border-radius:4px;overflow:hidden;margin-top:3px;border:1px solid #6a4a3a} #of11w .hpB{height:100%;background:linear-gradient(90deg,#d9482f,#ff7a4a)}
      #of11 .mm{position:absolute;left:auto;bottom:auto;right:8px;top:8px;width:min(200px,30%);height:min(144px,36%);border:1px solid #72867b;border-radius:7px;background:#111;cursor:pointer;touch-action:none}
      #of11 .cmd{position:absolute;left:8px;bottom:8px;display:flex;gap:4px;flex-wrap:wrap;max-width:calc(100% - 16px)}
      #of11 .cmd button{font-size:12px;padding:6px 8px;min-height:34px;background:#263e49ee;border:1px solid #6d8f8a;border-radius:6px;color:#eef4ea}
      #of11 .cmd button.act{background:#7a3a2e;border-color:#ff9a7a}
      #of11 .sel{position:absolute;left:8px;bottom:50px;font-size:11px;color:#dce9dc;background:#172b26cc;padding:3px 8px;border-radius:5px;pointer-events:none}
      #of11 .flash{position:absolute;left:50%;top:38%;transform:translate(-50%,-50%);font-size:22px;font-weight:800;color:#ffe9b0;text-shadow:0 2px 8px #000;pointer-events:none;transition:opacity .6s;white-space:nowrap}
      .of11-hide-old canvas:not(#of11 canvas):not(#ofg-strip canvas){visibility:hidden}
      .of11-hide-old .battleHint{display:none}
      .battleLog{z-index:4}
      .of11-hide-old .observe61{display:none!important}
      body.of11-on #miniCanvas1005,body.of11-on #rtsMini1005 .miniLinks1005{display:none!important}
      #rtsMini1005 canvas.mm.docked{display:none;width:100%;height:100%;min-height:84px;border:1px solid #72867b;border-radius:6px;background:#111;cursor:pointer;touch-action:none}
      body.of11-on #rtsMini1005 canvas.mm.docked{display:block}
      body.of11-on #rtsMini1005{display:flex;flex-direction:column;min-height:0}
      body.of11-on.of11-dock #of11 .cmd,body.of11-on.of11-dock #of11 .sel{display:none}
      body.of11-on #rts1003 button[aria-pressed=true]{outline:2px solid #ffb07a}
      body.of11-on #rosterText1005{display:none!important}
      #of11Sel{display:none;flex-direction:column;gap:4px;height:100%;min-height:0}
      body.of11-on #of11Sel{display:flex} body.of11-on #rtsRoster1005{display:flex;flex-direction:column;min-height:0}
      #of11Sel .ic{flex:1;min-height:34px;display:flex;flex-wrap:wrap;align-content:flex-start;gap:3px;overflow:hidden}
      #of11Sel .hint{font-size:11px;color:#a9bdbf;padding:2px}
      #of11Sel .u{position:relative;width:30px!important;height:34px!important;min-height:0!important;padding:0!important;border-radius:5px;border:1px solid #5d7b80;background:#1d3138;cursor:pointer}
      #of11Sel .u.g{width:52px!important}
      #of11Sel .u canvas{position:absolute;left:1px;top:0;width:28px;height:30px;visibility:visible!important}
      #of11Sel .u i{position:absolute;left:2px;bottom:2px;height:3px;border-radius:2px;max-width:calc(100% - 4px)}
      #of11Sel .u b{position:absolute;right:3px;top:9px;font-size:11px;color:#ffe9a8;text-shadow:0 1px 2px #000}
      #of11Sel .u:hover{border-color:#9be08a}
      #of11Sel .grp{display:flex;gap:4px;flex-wrap:wrap;min-height:24px}
      #of11Sel .grp button{min-height:0!important;height:24px!important;padding:0 6px!important;border-radius:5px;border:1px solid #5d7b80;background:#263e49;color:#eef4ea;font-size:12px;display:flex;align-items:center;gap:3px;cursor:pointer}
      #of11Sel .grp button small{font-size:9px;color:#a9bdbf} #of11Sel .grp button.on{background:#477569;border-color:#9be08a}
      #of11Mode{display:none;font-size:11px!important;padding:2px 8px!important;min-height:22px!important;height:auto!important;width:auto!important;border-radius:6px;background:#2f5a4c;border:1px solid #7fbfa5;color:#eafff4;margin:0 6px;cursor:pointer}
      #of11Mode.manual{background:#5a3f2a;border-color:#e0a36a;color:#fff1de}
      body.of11-on #of11Mode{display:inline-block}
      @media(max-width:570px){#of11 .mm{width:132px;height:96px}#of11w .chip{font-size:11px}#of11 .cmd button{font-size:11px;padding:5px 6px}}
    `;
    document.head.append(css);
    const root = document.createElement('div'); root.id = 'of11';
    root.innerHTML = `<canvas class="view"></canvas><canvas class="mm"></canvas><div class="sel"></div>
      <div class="cmd"><button data-c="all" title="F">전체 선택</button><button data-c="amove" title="A">공격 이동</button><button data-c="hold" title="H">정지</button><button data-c="auto" title="U">자동</button><button data-c="home" title="Space">본진</button><button data-c="enemy" title="T">적진</button></div>
      <div class="flash" style="opacity:0"></div>`;
    stage.append(root);
    cv = root.querySelector('canvas.view'); cx = cv.getContext('2d'); mm = root.querySelector('canvas.mm');
    const wrap = document.createElement('div'); wrap.id = 'of11w'; wrap.innerHTML = '<div class="chip"></div>'; stage.append(wrap);
    hud = wrap.querySelector('.chip'); cmd = root.querySelector('.cmd');
    S.root = root; S.flashEl = root.querySelector('.flash'); S.selEl = root.querySelector('.sel');
    cmd.addEventListener('click', e => { const c = e.target.closest('button'); if (c) command(c.dataset.c); });
    // toggle button in the existing battle tools
    toggleBtn = document.createElement('button'); toggleBtn.type = 'button'; toggleBtn.id = 'of11Toggle';
    toggleBtn.onclick = () => { }; // kept detached: the old battle toggle was removed in OF-7
    const shakeBtn = document.createElement('button'); shakeBtn.type = 'button'; shakeBtn.id = 'of11Shake';
    const shTxt = () => { const v = window.OFFX ? OFFX.shakeOn : true; shakeBtn.textContent = v ? '화면 흔들림 켬' : '화면 흔들림 끔'; shakeBtn.classList.toggle('off', !v); };
    shakeBtn.onclick = () => { if (window.OFFX) { OFFX.setShake(!OFFX.shakeOn); shTxt(); if (OFFX.shakeOn) OFFX.kick(4, 0.25); } };
    shTxt(); wrap.append(shakeBtn);
    if (window.OFFX) OFFX.setGate(() => on && audible());
    const miniBox = $('rtsMini1005');
    if (miniBox) { mm.classList.add('docked'); miniBox.append(mm); }
    bindInput();
    bindDock();
    setOn(on, true);
  }
  /* existing 6G bottom dock (#rts1003 commands, #rtsMini1005 links) drive the open-field battle while ON */
  function own(el, text) { if (el && el.textContent !== text) el.textContent = text; }
  function bindDock() {
    const dock = $('rts1003');
    document.body.classList.toggle('of11-dock', !!dock);
    const head = dock && dock.querySelector('.rts-head');
    const mb = document.createElement('button'); mb.type = 'button'; mb.id = 'of11Mode'; mb.onclick = e => { e.stopPropagation(); setMode(mode === 'auto' ? 'manual' : 'auto'); };
    if (head) head.insertBefore(mb, head.lastChild); else S.root.querySelector('.cmd').append(mb);
    setMode(mode);
    document.addEventListener('click', e => {
      if (!on || !S.battle) return;
      const bt = e.target.closest && e.target.closest('#rts1003 button[data-c], #rtsMini1005 [data-map]');
      if (!bt) return;
      e.preventDefault(); e.stopImmediatePropagation();
      const c = bt.dataset.c, m = bt.dataset.map, b = S.battle;
      if (m === 'home') command('home');
      else if (m === 'enemy') command('enemy');
      else if (m === 'follow') follow();
      else if (c === 'all') command('all');
      else if (c === 'attack') { S.mmode = false; S.amode = S.sel.size ? !S.amode : false; }
      else if (c === 'move') { S.amode = false; S.mmode = S.sel.size ? !S.mmode : false; }
      else if (c === 'hold') b.order(selected(), { type: 'hold' });
      else if (c === 'auto') b.order(selected(), { type: 'auto' });
      else if (c === 'group') recall('1');
      else if (c === 'savegroup') { S.groups['1'] = selected(); flash(`부대 1 지정 · ${S.groups['1'].length}기`); }
    }, true);
    // keep the dock usable and its labels truthful (the game rewrites them every 250ms)
    const sync = () => {
      if (!on || !S.battle) return;
      const mbt = $('of11Mode'); if (mbt && mbt.disabled) mbt.disabled = false;
      if (dock) for (const bt of dock.querySelectorAll('button[data-c]')) { if (bt.disabled) bt.disabled = false; const p = String(bt.dataset.c === 'attack' ? S.amode : bt.dataset.c === 'move' ? !!S.mmode : false); if (bt.getAttribute('aria-pressed') !== p) bt.setAttribute('aria-pressed', p); }
      const sel = selected(), b = S.battle;
      own($('rtsCount1003'), `선택 ${sel.length}기`);
      renderSel(sel);
      let ally = 0; for (const u of b.units) if (!u.dead && u.team === 0) ally++;
      own($('rArmy112'), `${ally}/${b.ally.cap}`);
    };
    buildSel();
    S.syncDock = sync;
    const mo = new MutationObserver(sync);
    for (const id of ['rts1003', 'rtsCount1003', 'rArmy112']) { const el = $(id); if (el) mo.observe(el, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['disabled', 'aria-pressed'] }); }
  }
  function sameSel(g) { const live = [...S.sel].filter(u => !u.dead); return live.length === g.length && g.every(u => S.sel.has(u)); }
  /* ---------- selected units as icons (StarCraft-like) + group numbers ---------- */
  let selEl = null, icEl = null, grpEl = null, selKey = '', grpKey = '';
  function buildSel() {
    const box = $('rtsRoster1005'); if (!box) return;
    selEl = document.createElement('div'); selEl.id = 'of11Sel';
    selEl.innerHTML = '<div class="ic"></div><div class="grp"></div>';
    box.append(selEl); icEl = selEl.querySelector('.ic'); grpEl = selEl.querySelector('.grp');
    icEl.addEventListener('click', e => {
      const bt = e.target.closest('.u'); if (!bt || !S.battle) return; e.stopPropagation();
      const b = S.battle, id = +bt.dataset.id, cls = bt.dataset.cls != null && bt.dataset.cls !== '' ? +bt.dataset.cls : null;
      const pool = id ? b.units.filter(u => u.id === id && !u.dead) : selected().filter(u => u.cls === cls);
      if (!pool.length) return;
      if (e.shiftKey) { for (const u of pool) S.sel.delete(u); return; } // remove from selection
      const u = id ? pool[0] : pool[Math.floor(Math.random() * pool.length)];
      centerOn(u.x, u.y); // camera jumps, does not follow; selection unchanged
    });
    icEl.addEventListener('dblclick', e => {
      const bt = e.target.closest('.u'); if (!bt || !S.battle) return; e.stopPropagation();
      const id = +bt.dataset.id, cls = bt.dataset.cls !== '' ? +bt.dataset.cls : null;
      S.sel = new Set(id ? S.battle.units.filter(u => u.id === id && !u.dead) : selected().filter(u => u.cls === cls));
    });
    grpEl.addEventListener('click', e => { const bt = e.target.closest('[data-g]'); if (!bt) return; e.stopPropagation(); recall(bt.dataset.g); });
  }
  function icon(cls) { try { return window.KF_OPENFIELD_GROWTH.portrait(cls); } catch (e) { return null; } }
  function renderSel(sel) {
    if (!icEl) return;
    const w = icEl.clientWidth || 200, h = icEl.clientHeight || 60, cols = Math.max(1, Math.floor((w + 3) / 33)), rows = Math.max(1, Math.floor((h + 3) / 37));
    sel = sel.slice().sort((a, c) => a.cls - c.cls || a.id - c.id);
    const grouped = sel.length > cols * rows;
    let items;
    if (grouped) { const m = new Map(); for (const u of sel) { let g = m.get(u.cls); if (!g) m.set(u.cls, g = { cls: u.cls, n: 0, hp: 0, max: 0 }); g.n++; g.hp += u.hp; g.max += u.maxHp; } items = [...m.values()]; }
    else items = sel.map(u => ({ id: u.id, cls: u.cls, n: 1, hp: u.hp, max: u.maxHp }));
    const key = (grouped ? 'g' : 'u') + items.map(i => (i.id || 'c' + i.cls) + ':' + i.n).join(',');
    if (key !== selKey) {
      selKey = key;
      if (!items.length) icEl.innerHTML = '<span class="hint">드래그로 병력 선택 · 우클릭 이동/공격 · Ctrl 추가</span>';
      else {
        icEl.innerHTML = items.map(i => `<button type="button" class="u${grouped ? ' g' : ''}" data-id="${i.id || ''}" data-cls="${grouped ? i.cls : ''}" title="${grouped ? '클릭: 아무 병사로 이동 · 더블클릭: 이 병과만 선택 · Shift: 빼기' : '클릭: 이 병사로 이동 · 더블클릭: 이 병사만 선택 · Shift: 빼기'}"><canvas width="28" height="30"></canvas><i></i>${grouped ? `<b>×${i.n}</b>` : ''}</button>`).join('');
        icEl.querySelectorAll('.u').forEach((bt, k) => { const src = icon(items[k].cls); if (src) bt.querySelector('canvas').getContext('2d').drawImage(src, 0, 0, 72, 76, 0, 0, 28, 30); });
      }
    }
    icEl.querySelectorAll('.u').forEach((bt, k) => { const i = items[k]; if (!i) return; const f = Math.max(0, Math.min(1, i.hp / i.max)); const bar = bt.querySelector('i'); bar.style.width = (f * 100).toFixed(0) + '%'; bar.style.background = f > 0.6 ? '#6fdc6f' : f > 0.3 ? '#e8c44a' : '#e85a4a'; });
    // group numbers (only existing groups; wiped groups disappear)
    const gs = []; for (const n of ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0']) { const g = (S.groups[n] || []).filter(u => !u.dead); if (g.length) gs.push([n, g.length, sameSel(g)]); }
    const gk = gs.map(g => g.join(':')).join(',');
    if (gk !== grpKey) { grpKey = gk; grpEl.innerHTML = gs.map(([n, c, a]) => `<button type="button" data-g="${n}" class="${a ? 'on' : ''}" title="부대 ${n} · ${c}기 (숫자키 ${n}: 선택, 한 번 더: 카메라)"><b>${n}</b><small>${c}</small></button>`).join(''); }
  }
  function recall(n) {
    const g = (S.groups[n] || []).filter(u => !u.dead); S.groups[n] = g; if (!g.length) return;
    if (sameSel(g)) { const b = S.battle, e = b.enemyHQ; let best = g[0]; for (const u of g) if (Math.hypot(u.x - e.cx, u.y - e.cy) < Math.hypot(best.x - e.cx, best.y - e.cy)) best = u; centerOn(best.x, best.y); }
    else S.sel = new Set(g);
  }
  function follow() { const b = S.battle; let best = null; for (const u of b.units) if (!u.dead && u.team === 0 && (!best || Math.hypot(u.x - b.enemyHQ.cx, u.y - b.enemyHQ.cy) < Math.hypot(best.x - b.enemyHQ.cx, best.y - b.enemyHQ.cy))) best = u; if (best) centerOn(best.x, best.y); }
  function setOn(v, silent) {
    const g = G();
    on = v; try { localStorage.setItem(PREF, v ? 'on' : 'off'); } catch (e) { }
    S.root.classList.toggle('on', v); stage.classList.toggle('of11-hide-old', v); document.body.classList.toggle('of11-on', v);
    toggleBtn.textContent = v ? '⇄ 기존 전투로' : '⇄ 오픈필드 전장 켜기';
    toggleBtn.title = v ? '기존 횡스크롤 전투로 전환' : '오픈필드 전장으로 전환';
    if (g) {
      if (v) { clearOld(g); S.battle = null; }
      else { S.battle = null; try { clearOld(g); g.buildWave(); } catch (e) { } }
    }
    if (!silent) flash(v ? '오픈필드 전장' : '기존 전장');
  }
  function flash(t) { if (!S.flashEl) return; S.flashEl.textContent = t; S.flashEl.style.opacity = 1; clearTimeout(S.flashT); S.flashT = setTimeout(() => S.flashEl.style.opacity = 0, 1800); }

  /* ---------- camera ---------- */
  function resize() {
    S.dpr = Math.min(2, window.devicePixelRatio || 1);
    S.VW = cv.clientWidth; S.VH = cv.clientHeight;
    if (cv.width !== Math.round(S.VW * S.dpr) || cv.height !== Math.round(S.VH * S.dpr)) { cv.width = Math.round(S.VW * S.dpr); cv.height = Math.round(S.VH * S.dpr); }
  }
  function clampCam() { const b = S.battle; if (!b) return; S.cam.x = b.W <= S.VW ? (b.W - S.VW) / 2 : Math.max(0, Math.min(b.W - S.VW, S.cam.x)); S.cam.y = b.H <= S.VH ? (b.H - S.VH) / 2 : Math.max(0, Math.min(b.H - S.VH, S.cam.y)); }
  function centerOn(x, y) { if (cv) resize(); S.cam.x = x - S.VW / 2; S.cam.y = y - S.VH / 2; clampCam(); }
  const toWorld = (sx, sy) => ({ x: sx + S.cam.x, y: sy + S.cam.y });

  /* ---------- art adapters (existing game art) ---------- */
  function actorList() { try { return [Bomber191, Gunner190, Lancer189, Axe188, Dual187, Mage186, Archer184, Knight183]; } catch (e) { return []; } }
  let frameDt = 0;
  function drawUnit(c, u, b, now) {
    const g = G();
    try {
      if (u.isHero && window.KF_HERO && KF_HERO.drawHero(c, u, b, now)) return true;
      if (u.team === 0) {
        if (!u.a) { u.a = new Motion17(u.cls, u.id % 1000000); u.a.gear = gearFor(g, u.cls); u.lastAtk = -1; }
        const a = u.a;
        a.flip = u.face >= 0 ? 1 : -1;
        if (u.dead) a.play('die');
        else if (u.atkAnim && u.atkAnim !== u.lastAtk) { u.lastAtk = u.atkAnim; a.clip = 'idle'; a.play('attack'); }
        else if (a.clip !== 'attack' || a.t >= a.d.attack - 1e-6) a.play(u.moving ? 'move' : 'idle');
        a.step(Math.min(0.1, frameDt));
        c.save();
        if (u.dead) c.globalAlpha = Math.max(0, 1 - (u.deadT || 0) / 1.1);
        c.fillStyle = '#10282077'; c.beginPath(); c.ellipse(u.x, u.y + 2, 11, 4, 0, 0, Math.PI * 2); c.fill();
        const x = u.x, y = u.y + 6;
        let done = false;
        for (const A of actorList()) { if (A && A.actor && A.actor(c, a, x, y, u.id)) { done = true; break; } }
        if (!done) OwnRender26.draw(c, a, x, y, u.id);
        c.restore();
        return true;
      }
      // enemies through MonsterArt
      if (!u.p) u.p = { id: u.id, type: { goblin: 'goblin', brute: 'brute', archer: 'goblin', caster: 'caster', healer: 'caster', commander: 'warden' }[u.kind] || 'goblin', boss: u.kind === 'commander', windupMax: 0.32, variant72: null };
      const p = u.p;
      p.dead = u.dead; p.life = u.dead ? Math.max(0, 0.7 - (u.deadT || 0)) : 0.7; p.flash = u.hitFlash > 0 ? u.hitFlash : 0; p.facing = u.face;
      const since = u.atkAnim ? b.t - u.atkAnim : 9;
      if (since < 0.32) { p.phase = 'attack'; p.windup = Math.max(0.001, 0.32 - since); } else { p.phase = u.moving ? 'walk' : 'idle'; p.windup = 0; }
      c.save();
      c.fillStyle = '#14281c88'; c.beginPath(); c.ellipse(u.x, u.y + 3, u.r + 3, 4, 0, 0, Math.PI * 2); c.fill();
      MonsterArt.draw(c, p, u.x, u.y + 6, b.t, typeof WorldArt51 !== 'undefined' ? WorldArt51.region(b.wave) : 0, p.boss ? 'classic' : '');
      if (u.kind === 'healer') { c.fillStyle = '#8eea8e'; c.font = 'bold 11px sans-serif'; c.textAlign = 'center'; c.fillText('✚', u.x, u.y - 34); }
      if (u.kind === 'archer') { c.strokeStyle = '#5a3a20'; c.lineWidth = 2; c.beginPath(); c.arc(u.x + 8 * u.face, u.y - 8, 7, -1.2, 1.2); c.stroke(); }
      c.restore();
      return true;
    } catch (e) { if (!S.artErr) { S.artErr = true; console.warn('[openfield] art fallback', e); } return false; }
  }
  function drawStruct(c, s, b) {
    if (!(s.kind === 'hq' || s.kind === 'tower' || OF.PRODUCTION[s.kind]) || typeof WorldArt51 === 'undefined') return false;
    try {
      if (!s.p) s.p = { type: s.kind === 'hq' ? 'base' : s.kind === 'tower' ? 'tower' : 'spawn', r: s.kind === 'hq' ? 30 : s.kind === 'tower' ? 16 : 22 };
      s.p.hp = s.hp; s.p.maxHp = s.maxHp; s.p.dead = false;
      c.save(); WorldArt51.building(c, s.p, s.cx, s.cy + s.h * 32 * 0.32, b.wave); c.restore();
      if (s.flash > 0) { c.fillStyle = 'rgba(255,255,255,0.25)'; c.fillRect(s.x * 32, s.y * 32, s.w * 32, s.h * 32); }
      return true;
    } catch (e) { return false; }
  }

  // red marker on the focused target (unit or structure) while selected units keep the order
  function drawFocus(c, b, now) {
    drawOutposts(c, b, now);
    for (const u of b.units) { // growth feedback: golden rising sparks on upgraded units
      if (u.dead || !u.upFlash) continue; const k = (now - u.upFlash) / 900; if (k > 1) { u.upFlash = 0; continue; }
      c.save(); c.globalAlpha = 1 - k; c.strokeStyle = '#ffd56a'; c.lineWidth = 2; c.beginPath(); c.ellipse(u.x, u.y + 3, 14 + k * 8, 6 + k * 3, 0, 0, Math.PI * 2); c.stroke();
      c.fillStyle = '#ffe9a0'; for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(u.x - 8 + i * 8, u.y - 10 - k * 34 - i * 5, 2, 0, Math.PI * 2); c.fill(); } c.restore();
    }
    const f = S.focus; if (!f) return;
    const t = f.t; if (!t || t.dead) { S.focus = null; return; }
    const still = [...S.sel].some(u => !u.dead && u.order && u.order.type === 'attack' && u.order.target === t);
    const age = now - f.at; if (!still && age > 700) { S.focus = null; return; }
    const pulse = 0.5 + 0.5 * Math.sin(now / 110), k = Math.min(1, age / 250);
    c.save(); c.strokeStyle = `rgba(255,70,50,${0.55 + 0.45 * pulse})`; c.lineWidth = 2.5;
    if (t.w) { const x = t.x * 32, y = t.y * 32, w = t.w * 32, h = t.h * 32, g = 6 + (1 - k) * 10; c.strokeRect(x - g, y - g, w + g * 2, h + g * 2); }
    else { const r = (t.r + 8) + (1 - k) * 12; c.beginPath(); c.ellipse(t.x, t.y + 3, r, r * 0.45, 0, 0, Math.PI * 2); c.stroke(); c.beginPath(); c.moveTo(t.x, t.y - 52); c.lineTo(t.x - 5, t.y - 60); c.lineTo(t.x + 5, t.y - 60); c.closePath(); c.fillStyle = c.strokeStyle; c.fill(); }
    c.restore();
  }

  const FX_G = (c, vis) => { if (window.KF_HERO && S.battle) KF_HERO.drawGround(c, S.battle, vis); if (window.OFFX) OFFX.draw(c, 0, vis); };
  const FX_T = (c, vis) => { if (window.OFFX) OFFX.draw(c, 1, vis); if (window.KF_HERO && S.battle) KF_HERO.drawTop(c, S.battle, vis); };
  const NEWFX = { die: 1, collapse: 1, boom: 1, burst: 1, spike: 1 };
  // outpost banners: red = enemy camp, blue = captured (forward rally point)
  function drawFlag(c, x, y, col, now, label) {
    c.save(); c.strokeStyle = '#3a2a1a'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - 46); c.stroke();
    const w = Math.sin(now / 260 + x) * 3;
    c.fillStyle = col; c.beginPath(); c.moveTo(x, y - 46); c.quadraticCurveTo(x + 12, y - 44 + w, x + 24, y - 40); c.lineTo(x, y - 32); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(0,0,0,0.35)'; c.lineWidth = 1; c.stroke();
    if (label) { c.font = 'bold 11px sans-serif'; c.textAlign = 'center'; c.lineWidth = 3; c.strokeStyle = 'rgba(0,0,0,0.6)'; c.strokeText(label, x + 2, y - 52); c.fillStyle = '#e9f4ff'; c.fillText(label, x + 2, y - 52); }
    c.restore();
  }
  function drawOutposts(c, b, now) {
    for (const o of b.outposts || []) drawFlag(c, o.cx - 18, o.cy + 18, o.captured ? '#3d7fd1' : '#c8463c', now, o.captured ? '점령' : '');
  }
  function miniFlags(b, m) {
    const x = mm.getContext('2d');
    for (const o of b.outposts) { const px = m.ox + o.cx * m.sc, py = m.oy + o.cy * m.sc; x.fillStyle = o.captured ? '#7dc3ff' : '#ff8a5a'; x.strokeStyle = '#000'; x.lineWidth = 1; x.beginPath(); x.moveTo(px, py - 6); x.lineTo(px + 5, py - 3.5); x.lineTo(px, py - 1); x.closePath(); x.fill(); x.stroke(); x.fillRect(px - 0.5, py - 6, 1, 7); }
  }

  /* ---------- render loop ---------- */
  function frame(now) {
    requestAnimationFrame(frame);
    frameDt = S.lastNow ? (now - S.lastNow) / 1000 : 0; S.lastNow = now;
    if (!on || !S.battle || !battleView() || document.hidden) return;
    resize();
    if (!mm.classList.contains('docked')) { const want = Math.round(Math.min(stage.clientHeight * 0.36, mm.clientWidth * S.battle.H / S.battle.W)) + 'px'; if (mm.style.height !== want) mm.style.height = want; }
    const kx = (S.keys.ArrowRight ? 1 : 0) - (S.keys.ArrowLeft ? 1 : 0), ky = (S.keys.ArrowDown ? 1 : 0) - (S.keys.ArrowUp ? 1 : 0);
    let ex = 0, ey = 0; // edge scroll: mouse at the edge of the whole browser window
    if (!S.pan && !S.miniDrag && document.hasFocus()) {
      if (S.edge && S.edge.in) { const m = 20, W = window.innerWidth, H = window.innerHeight; ex = S.edge.x <= m ? -1 : S.edge.x >= W - 1 - m ? 1 : 0; ey = S.edge.y <= m ? -1 : S.edge.y >= H - 1 - m ? 1 : 0; }
      else if (S.edgeOut) { ex = S.edgeOut.dx; ey = S.edgeOut.dy; }
    }
    const tx = Math.max(-1, Math.min(1, kx + ex)), ty = Math.max(-1, Math.min(1, ky + ey));
    if (tx || ty) { const l = Math.hypot(tx, ty); S.cam.x += tx / l * 760 * Math.min(0.1, frameDt); S.cam.y += ty / l * 760 * Math.min(0.1, frameDt); }
    clampCam();
    const b = S.battle;
    let cam = S.cam;
    if (window.OFFX) { OFFX.update(frameDt); OFFX.setView(S.cam.x, S.cam.y, S.VW, S.VH); const o = OFFX.offset(); if (o.x || o.y) cam = { x: S.cam.x + o.x, y: S.cam.y + o.y }; }
    const view = { now, dpr: S.dpr, VW: S.VW, VH: S.VH, cam, sel: S.sel, markers: S.markers, amode: S.amode || S.mmode, amodeText: S.mmode ? '이동: 목표 지점을 클릭하세요 (Esc 취소)' : null, drag: S.drag, layerImg: S.layerImg, miniImg: S.miniImg };
    OFRender.drawWorld(cx, b, view, { drawUnit, drawStruct, overlay: drawFocus, fxGround: FX_G, fxTop: FX_T, newFx: window.OFFX && OFFX.stats.images ? NEWFX : null });
    S.markers = view.markers;
    view.cam = S.cam;
    S.mini = OFRender.drawMini(mm, b, view) || S.mini;
    if (S.mini && b.outposts) miniFlags(b, S.mini);
    if (now - (S.hudAt || 0) > 200) { S.hudAt = now; updateHud(b); if (S.syncDock) S.syncDock(); }
  }
  function updateHud(b) {
    const s = b.summary(), f = s.hqMax ? s.hqHp / s.hqMax : 0;
    hud.innerHTML = `<b>W${b.wave}</b>${b.hell ? '<span class="hell">HELL</span>' : ''} · 제${b.group}전장 ${b.map.themeName} (${b.stage}/5)<br>` +
      `아군 ${s.ally}/${b.ally.cap} · 적 ${s.enemy} · 생산시설 ${s.prod}${b.hell ? ' · 지휘관 ' + (b.commander && !b.commander.dead ? '생존' : '처치') : ''}<br>` +
      `적 본진 ${s.hqHp > 0 ? Math.ceil(s.hqHp).toLocaleString() : (b.enemyLeft ? '파괴 · 잔존 ' + b.enemyLeft : '파괴')}<div class="hpT"><div class="hpB" style="width:${(f * 100).toFixed(1)}%"></div></div>` +
      `<small>자동 군단: ${b.army.state === 'gather' ? `집결 ${b.army.auto || 0}/${b.army.threshold || 0}` : '진격'}</small>`;
    const sel = [...S.sel].filter(u => !u.dead); if (sel.length !== S.sel.size) S.sel = new Set(sel);
    S.selEl.textContent = sel.length ? `선택 ${sel.length}기` : '드래그로 선택 · 우클릭 이동/공격';
    cmd.querySelector('[data-c=amove]').classList.toggle('act', S.amode);
  }

  /* ---------- input ---------- */
  const selected = () => [...S.sel].filter(u => !u.dead);
  // click boxes follow the drawn art (feet at u.y, body/head above), not just the small collision circle
  function unitAt(sx, sy, team) {
    const p = toWorld(sx, sy); let best = null, bd = Infinity;
    for (const u of S.battle.units) {
      if (u.dead || u.team !== team) continue;
      const big = u.kind === 'commander' || u.kind === 'brute', hw = big ? 20 : 14, top = big ? 62 : 46;
      if (p.x < u.x - hw || p.x > u.x + hw || p.y < u.y - top || p.y > u.y + 12) continue;
      const d = (u.x - p.x) ** 2 + (u.y - 18 - p.y) ** 2; if (d < bd) { bd = d; best = u; }
    }
    return best;
  }
  function structAt(sx, sy) {
    const p = toWorld(sx, sy); let best = null;
    for (const s of S.battle.structs) {
      if (s.dead || s.team !== 1 || s.invul) continue;
      const up = s.kind === 'hq' ? 80 : s.kind === 'tower' ? 56 : OF.PRODUCTION[s.kind] ? 46 : 16;
      if (p.x >= s.x * 32 && p.x <= (s.x + s.w) * 32 && p.y >= s.y * 32 - up && p.y <= (s.y + s.h) * 32 + 4) { if (!best || s.y + s.h > best.y + best.h) best = s; }
    }
    return best;
  }
  function commandAt(sx, sy, amove) {
    const units = selected(); if (!units.length) return; const b = S.battle, p = toWorld(sx, sy);
    const eu = unitAt(sx, sy, 1), es = !eu && structAt(sx, sy);
    if (!amove && (eu || es)) { const t = eu || es; b.order(units, { type: 'attack', target: t }); S.focus = { t, at: performance.now() }; return; }
    b.order(units, { type: amove ? 'amove' : 'move', x: p.x, y: p.y }); S.markers.push({ x: p.x, y: p.y, t: performance.now(), c: amove ? '#ff8a4a' : '#7dff8a' });
  }
  function command(c) {
    const b = S.battle; if (!b) return;
    if (c === 'all') S.sel = new Set(b.units.filter(u => !u.dead && u.team === 0));
    else if (c === 'amove') { if (S.sel.size) S.amode = !S.amode; }
    else if (c === 'hold') b.order(selected(), { type: 'hold' });
    else if (c === 'auto') b.order(selected(), { type: 'auto' });
    else if (c === 'home') centerOn(b.allyHQ.cx, b.allyHQ.cy);
    else if (c === 'enemy') centerOn(b.enemyHQ.cx, b.enemyHQ.cy);
  }
  function bindInput() {
    const pos = e => { const r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
    cv.addEventListener('contextmenu', e => e.preventDefault());
    cv.addEventListener('mousedown', e => {
      if (!S.battle) return; const p = pos(e);
      if (e.button === 1) { e.preventDefault(); S.pan = { x: e.clientX, y: e.clientY, cx: S.cam.x, cy: S.cam.y }; cv.style.cursor = 'grabbing'; return; }
      if (e.button === 2) { if (S.amode) { S.amode = false; return; } commandAt(p.x, p.y, false); return; }
      if (e.button !== 0) return;
      if (S.amode) { commandAt(p.x, p.y, true); S.amode = false; return; }
      if (S.mmode) { const u = selected(); if (u.length) { const w = toWorld(p.x, p.y); S.battle.order(u, { type: 'move', x: w.x, y: w.y }); S.markers.push({ x: w.x, y: w.y, t: performance.now(), c: '#7dff8a' }); } S.mmode = false; return; }
      S.drag = { x0: p.x, y0: p.y, x1: p.x, y1: p.y, box: false, add: e.shiftKey || e.ctrlKey || e.metaKey };
    });
    const ATTACK_CUR = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='28' height='28'%3E%3Ccircle cx='14' cy='14' r='9' fill='none' stroke='%23ff4a3a' stroke-width='2.5'/%3E%3Cpath d='M14 1v8M14 19v8M1 14h8M19 14h8' stroke='%23ff4a3a' stroke-width='2.5'/%3E%3C/svg%3E\") 14 14, crosshair";
    document.addEventListener('mousemove', e => { S.edge = { x: e.clientX, y: e.clientY, in: true }; S.edgeOut = null; if (S.pan) { S.cam.x = S.pan.cx - (e.clientX - S.pan.x); S.cam.y = S.pan.cy - (e.clientY - S.pan.y); clampCam(); } });
    // mouse left the page through an edge (into the tab/address bar or off a non-maximised window): keep scrolling that way until it returns
    document.documentElement.addEventListener('mouseleave', e => {
      if (!S.edge) return; S.edge.in = false;
      const m = 40, W = window.innerWidth, H = window.innerHeight, x = e.clientX, y = e.clientY;
      const dx = x <= m ? -1 : x >= W - m ? 1 : 0, dy = y <= m ? -1 : y >= H - m ? 1 : 0;
      S.edgeOut = (dx || dy) && !e.buttons ? { dx, dy } : null;
    });
    document.documentElement.addEventListener('mouseenter', () => { S.edgeOut = null; });
    window.addEventListener('blur', () => { if (S.edge) S.edge.in = false; S.edgeOut = null; }); // clicking outside the page stops it
    window.addEventListener('mouseup', e => { if (e.button === 1 && S.pan) { S.pan = null; cv.style.cursor = 'crosshair'; } });
    cv.addEventListener('auxclick', e => { if (e.button === 1) e.preventDefault(); });
    cv.addEventListener('mousemove', e => {
      if (!S.battle || S.drag) return; const p = pos(e);
      const hot = (S.sel.size && (unitAt(p.x, p.y, 1) || structAt(p.x, p.y))) || S.amode;
      const want = hot ? ATTACK_CUR : 'crosshair'; if (cv.style.cursor !== want) cv.style.cursor = want;
    });
    window.addEventListener('mousemove', e => { if (!S.drag) return; const p = pos(e); S.drag.x1 = p.x; S.drag.y1 = p.y; if (Math.abs(p.x - S.drag.x0) + Math.abs(p.y - S.drag.y0) > 6) S.drag.box = true; });
    window.addEventListener('mouseup', e => {
      const d = S.drag; if (!d || e.button !== 0) return; S.drag = null; const b = S.battle; if (!b) return;
      if (d.box) {
        const a = toWorld(Math.min(d.x0, d.x1), Math.min(d.y0, d.y1)), c = toWorld(Math.max(d.x0, d.x1), Math.max(d.y0, d.y1));
        if (!d.add) S.sel.clear();
        for (const u of b.units) if (!u.dead && u.team === 0 && u.x >= a.x - 8 && u.x <= c.x + 8 && u.y >= a.y - 20 && u.y <= c.y + 8) S.sel.add(u);
        return;
      }
      const u = unitAt(d.x0, d.y0, 0), now = performance.now();
      if (u) {
        if (!d.add && S.lastClick && now - S.lastClick.t < 320 && S.lastClick.u === u) { S.sel.clear(); for (const v of b.units) if (!v.dead && v.team === 0 && v.cls === u.cls) S.sel.add(v); }
        else if (d.add) { S.sel.has(u) ? S.sel.delete(u) : S.sel.add(u); }
        else { S.sel.clear(); S.sel.add(u); }
        S.lastClick = { t: now, u };
      } else if (!d.add) S.sel.clear();
    });
    // touch
    cv.addEventListener('touchstart', e => { e.preventDefault(); const t = e.touches[0], r = cv.getBoundingClientRect(); S.touch = { x: t.clientX - r.left, y: t.clientY - r.top, sx: t.clientX, sy: t.clientY, cx: S.cam.x, cy: S.cam.y, moved: false }; }, { passive: false });
    cv.addEventListener('touchmove', e => { e.preventDefault(); const t = e.touches[0], d = S.touch; if (!d) return; const dx = t.clientX - d.sx, dy = t.clientY - d.sy; if (Math.abs(dx) + Math.abs(dy) > 8) d.moved = true; if (d.moved) { S.cam.x = d.cx - dx; S.cam.y = d.cy - dy; clampCam(); } }, { passive: false });
    cv.addEventListener('touchend', e => {
      e.preventDefault(); const d = S.touch; S.touch = null; if (!d || d.moved || !S.battle) return;
      if (S.amode) { commandAt(d.x, d.y, true); S.amode = false; return; }
      if (S.mmode) { const w = toWorld(d.x, d.y); S.battle.order(selected(), { type: 'move', x: w.x, y: w.y }); S.mmode = false; return; }
      const u = unitAt(d.x, d.y, 0); if (u) { S.sel.has(u) ? S.sel.delete(u) : S.sel.add(u); return; }
      if (S.sel.size) commandAt(d.x, d.y, false);
    }, { passive: false });
    // minimap
    const mini = e => { const r = mm.getBoundingClientRect(), m = S.mini; const t = e.touches ? e.touches[0] : e; return { x: (t.clientX - r.left - m.ox) / m.sc, y: (t.clientY - r.top - m.oy) / m.sc }; };
    let md = false;
    mm.addEventListener('contextmenu', e => e.preventDefault());
    mm.addEventListener('mousedown', e => { if (!S.mini || e.button === 0 && false) return; const p = mini(e); if (e.button === 2) { const u = selected(); if (u.length) { S.battle.order(u, { type: 'move', x: p.x, y: p.y }); S.markers.push({ x: p.x, y: p.y, t: performance.now(), c: '#7dff8a' }); } return; } md = true; S.miniDrag = true; centerOn(p.x, p.y); });
    window.addEventListener('mousemove', e => { if (md && S.mini) { const p = mini(e); centerOn(p.x, p.y); } });
    window.addEventListener('mouseup', () => { md = false; S.miniDrag = false; });
    mm.addEventListener('touchstart', e => { e.preventDefault(); if (S.mini) { const p = mini(e); centerOn(p.x, p.y); } }, { passive: false });
    mm.addEventListener('touchmove', e => { e.preventDefault(); if (S.mini) { const p = mini(e); centerOn(p.x, p.y); } }, { passive: false });
    // keyboard (capture phase, only while the open-field battle is visible)
    const ARW = { ArrowUp: 1, ArrowDown: 1, ArrowLeft: 1, ArrowRight: 1 };
    const active = e => on && S.battle && battleView() && !(e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) && !document.querySelector('dialog[open], #ofh-win.open');
    window.addEventListener('keydown', e => {
      if (!active(e)) return;
      const b = S.battle, k = e.key.toLowerCase();
      let used = true;
      if (window.KF_HERO && KF_HERO.key(e, k)) { }
      else if (ARW[e.key]) S.keys[e.key] = true;
      else if (e.code && /^Digit[0-9]$/.test(e.code)) {
        const n = e.code.slice(5);
        if (e.shiftKey && !e.altKey && !e.ctrlKey && !e.metaKey) { const i = +n - 1; if (i >= 0 && i < 8 && window.KF_OPENFIELD_GROWTH) window.KF_OPENFIELD_GROWTH.act(i, 'one'); else used = false; }
        else if (e.altKey || e.ctrlKey || e.metaKey) { S.groups[n] = selected(); flash(`부대 ${n} 지정 · ${S.groups[n].length}기`); }
        else { if ((S.groups[n] || []).some(u => !u.dead)) recall(n); else used = false; }
      }
      else if (k === 'a' && S.sel.size) { S.amode = true; S.mmode = false; }
      else if (k === 'm' && S.sel.size) { S.mmode = true; S.amode = false; }
      else if (k === 'h') b.order(selected(), { type: 'hold' });
      else if (k === 'u') b.order(selected(), { type: 'auto' });
      else if (k === 'f') command('all');
      else if (k === 't') command('enemy');
      else if (e.key === ' ') command('home');
      else if (k === 'escape' && (S.amode || S.mmode || S.sel.size)) { S.amode = false; S.mmode = false; S.sel.clear(); }
      else used = false;
      if (used) { e.preventDefault(); e.stopImmediatePropagation(); }
    }, true);
    window.addEventListener('keyup', e => { if (ARW[e.key]) { S.keys[e.key] = false; } }, true);
    window.addEventListener('blur', () => { S.keys = {}; });
  }

  window.KF_OPENFIELD_BRIDGE = { S, get cv() { return cv; }, toWorld, battleView: () => battleView(), selected: () => selected(), setOn: v => setOn(v), get on() { return on; }, centerOn, syncGrowth, setMode, get mode() { return mode; }, flash };
})();
