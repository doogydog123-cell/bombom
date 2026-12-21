import { session, scripts } from './checkpoint.js';
const game = location.pathname
  .split('/')
  .filter((x) => x && x !== 'index.html')
  .pop();
const $ = (id) => document.getElementById(id);
const hide = (...ids) =>
  ids.forEach((id) => {
    if ($(id)) $(id).style.display = 'none';
  });
const bind = (id, fn) => {
  if ($(id)) {
    $(id).disabled = false;
    $(id).onclick = fn;
  }
};
const json = JSON.stringify;
const classic = async (src) =>
  new Promise((ok, no) => {
    const s = document.createElement('script');
    s.onload = ok;
    s.onerror = no;
    s.src = src;
    document.body.append(s);
  });
async function boot() {
  const legacy = game + '-profile-v1';
  if (['deepmine1', 'deepmine2', 'ForgeKnight', 'wanderer'].includes(game)) {
    const mine = game.startsWith('deep'),
      forge = game === 'ForgeKnight';
    const field = {
      deepmine1: 'deepvein_benchmark_v1',
      deepmine2: 'deepvein_worlds_v01',
      ForgeKnight: 'forge_knight_original_v01',
      wanderer: 'wanderer_nomad_v01',
    }[game];
    const api = await session({
      legacy,
      field,
      exitSync: !mine && !forge,
      valid: (v) =>
        mine
          ? Array.isArray(v.bars) && v.version === Number(game.at(-1))
          : forge
            ? Number.isFinite(v.gold)
            : v.v === 1 && !!v.region && Array.isArray(v.stats),
      summary: (v) =>
        mine
          ? '채굴 세계 ' + (v.world || 1)
          : forge
            ? '도달 방 ' + v.unlockedRoom
            : v.region + ' · 레벨 ' + v.level + ' · 환생 ' + v.asc.count,
      hold: (x) => (forge ? window.forgeHold(x) : window.wandererHold?.(x)),
      settle: () => window.bbSettle?.(),
    });
    window.bb = api;
    if (!mine && !forge) {
      let lastArea = JSON.parse(api.initial || '{}').region;
      setInterval(() => {
        const region = window.game?.s.region;
        if (region && region !== lastArea) {
          if (lastArea) api.queue();
          lastArea = region;
        }
      }, 5000);
    }
    window[mine ? 'DeepVeinSave' : forge ? 'ForgeSave' : 'WandererSave'] = {
      initial: () => api.initial,
      manual: api.manual,
      replace: api.replace,
      hasBackup: () => false,
      status: () => (api.guest ? '기기 저장' : '저장 관리'),
    };
    await scripts();
    api.start(mine ? window.deepVeinSnapshot : forge ? window.forgeSnapshot : window.wandererSnapshot);
    for (const id of ['dvManualSave', 'forgeSaveBtn', 'saveBtn', 'wandererSettingsSave'])
      bind(id, api.manual);
    bind('wandererHome', api.exit);
    hide('dvSaveStatus', 'wandererSaveStatus');
    return;
  }
  if (game === 'onsen') {
    const keys = ['onsen-town-v010', 'onsen-town-v010-previous'];
    const api = await session({
      legacy,
      valid: (v) => keys[0] in v,
      hold: () => document.querySelector('[data-speed="0"]')?.click(),
    });
    const p = Storage.prototype,
      get = p.getItem,
      set = p.setItem,
      remove = p.removeItem;
    const data = JSON.parse(api.initial || '{}');
    const own = (k) =>
      keys.includes(k) ||
      ['onsen-town-settings-v1', 'onsen-ui-favorites-v1', 'onsen-updates-seen-v1.0.11'].includes(k);
    p.getItem = function (k) {
      return own(k) ? (data[k] ?? null) : get.call(this, k);
    };
    p.setItem = function (k, v) {
      if (!own(k)) return set.call(this, k, v);
      if (data[k] === String(v)) return;
      data[k] = String(v);
      queueMicrotask(api.save);
    };
    p.removeItem = function (k) {
      if (!own(k)) return remove.call(this, k);
      data[k] = null;
    };
    await scripts();
    api.start(() => {
      if (window.__onsen?.save(false) === false) throw Error('온천 저장 중단');
      return json({ ...Object.fromEntries(keys.map((k) => [k, null])), ...data });
    });
    document.addEventListener(
      'click',
      (e) => {
        if (e.target.closest?.('#save,#manualSave35')) {
          e.stopImmediatePropagation();
          api.manual();
        }
      },
      true,
    );
    hide('saveStatus35');
    return;
  }
  if (game === 'kingdomfactory') {
    const api = await session({
      legacy,
      valid: (v) => Number.isFinite(v.wave),
      hold: (v) => window.kingdomFactory.cloudHold(v),
      summary: (v) => v.wave + ' 웨이브 · ' + v.gold + ' G',
    });
    const key = api.key + ':engine';
    window.KF_ACCOUNT_STORE = key;
    window.KF_ACCOUNT_MANUAL = api.manual;
    window.KF_ACCOUNT_HOME = api.exit;
    if (api.initial) localStorage.setItem(key, api.initial);
    else localStorage.removeItem(key);
    const { loadEngine } = await import('./kingdomfactory/js/save-policy.js?v=3');
    await loadEngine('js/game.js?v=3');
    for (let i = 0; i < 100 && !window.kingdomFactory?.cloudReady; i++)
      await new Promise((r) => setTimeout(r, 40));
    hide('kfGate');
    document.addEventListener('click', () => queueMicrotask(api.save));
    api.start(() => {
      const s = JSON.parse(window.kingdomFactory.accountSnapshot());
      delete s.savedAt54;
      delete s.settledThrough158;
      return json(s);
    });
    return;
  }
  if (game === 'oneline') {
    const api = await session({
      legacy: game,
      convert: (m) => m.progress,
      exitSync: true,
      summary: (v) => v.cleared + '개 해결',
      valid: (v) =>
        v.version === 1 &&
        Number.isInteger(v.cleared) &&
        v.cleared >= 0 &&
        v.cleared <= 1000 &&
        v.used &&
        Number.isInteger(v.hints) &&
        v.hints >= 0 &&
        v.hints <= 5 + Math.floor(v.cleared / 5) &&
        Number.isInteger(v.current) &&
        v.current >= 1 &&
        v.current <= Math.min(1000, v.cleared + 1),
    });
    let state = JSON.parse(api.initial || 'null') || {
        version: 1,
        cleared: 0,
        hints: 5,
        current: 1,
        used: {},
      },
      base = state.cleared;
    window.BombomOneLine = {
      read: () => json(state),
      save(p) {
        const old = state.cleared;
        state = structuredClone(p);
        api.save();
        if (state.cleared > old) {
          const score = state.cleared,
            regions = Math.min(10, Math.floor(score / 100) + 1);
          api.rank(['oneLineRankings'], { score, regions, rankKey: regions * 1000000000 + score });
          if (score - base >= 5 || score === 1000)
            api.sync().then((ok) => {
              if (ok) base = score;
            });
        }
      },
    };
    window.startOneLineGame();
    hide('olGate', 'olRankBtn', 'olCloud');
    api.start(() => json(state));
    bind('olSaveBtn', api.manual);
    return;
  }
  if (game === 'hyperolympic') {
    const g = window.HyperOlympic,
      api = await session({
        active: g.inProgress,
        hold: (v) => {
          if (v) g.pauseForHome?.();
        },
        legacy: game,
        convert: (m) => json(m.records),
      });
    let records = JSON.parse(api.initial || '{}');
    g.adopt({ ...records });
    g.onSave = (r) => {
      const next = { ...r };
      let changed = false;
      for (const e of g.events) {
        const v = next[e.id];
        if (v == null || (records[e.id] != null && (e.low ? v >= records[e.id] : v <= records[e.id])))
          continue;
        records[e.id] = v;
        changed = true;
        const score = Math.round(v * (['m', 's'].includes(e.unit) ? 100 : 1));
        api.rank(['hyperOlympicRankings', e.id, 'players'], {
          score,
          rankKey: e.low ? 100000 - score : score,
        });
      }
      if (changed) {
        $('onlineStatus').textContent = '개인 신기록 · ' + Object.keys(records).length + '/13';
        const score = g.events.reduce((a, e) => a + g.points(e, records[e.id]), 0);
        api.rank(['hyperOlympicRankings', 'total', 'players'], { score, rankKey: score });
        api.queue();
      }
      return true;
    };
    hide('gateOlympic', 'rank', 'saveState');
    $('onlineStatus').textContent = '개인 기록 · ' + Object.keys(records).length + '/13';
    $('main').inert = false;
    $('accountOlympic').textContent = api.guest ? '게스트' : '개인 기록';
    api.start(() => json(records));
    bind('manualSave', api.manual);
    bind('manualSaveGame', api.manual);
    return;
  }
  if (game === 'suika') {
    const api = await session({
      legacy: game,
      convert: (m) => json({ classic: m.classic, endless: m.endless, rtaMs: m.rtaMs, unlocked: m.unlocked }),
      active: () => window.orchardActiveRun?.(),
    });
    let p = JSON.parse(api.initial || 'null') || { classic: 0, endless: 0, rtaMs: 0, unlocked: false };
    window.orchardAccount = {
      profile: p,
      save(v) {
        let unlock = !p.unlocked && v.unlocked;
        p = { ...p, ...v };
        api.save();
        if (unlock) api.sync();
      },
    };
    window.bbFruit = (mode, score, n, time) => {
      const value = mode === 'classic' ? score : mode === 'endless' ? n : time,
        extra = mode === 'classic' ? n : mode === 'endless' ? score : 0;
      if (!value) return;
      const k =
        mode === 'classic'
          ? value * 100000 + extra
          : mode === 'endless'
            ? value * 1e9 + extra
            : 86400001 - value;
      if (k > (p[mode + 'Key'] || 0)) {
        p[mode + 'Key'] = k;
        api.season('suika-' + mode, value, extra, k);
        api.sync();
      }
    };
    await scripts();
    window.startOrchard();
    hide('orchardGate', 'orchardRank', 'orchardStatus');
    api.start(() => json(p));
    bind('orchardManualSave', api.manual);
    return;
  }
  if (game === 'minesweeper') {
    const api = await session({
      legacy: game,
      convert: (m) => json({ prefs: m.preferences }),
      exitSync: true,
    });
    const old = JSON.parse(api.initial || '{}');
    window.minesInitialPreferences = old.prefs;
    const g = window.startMinesweeper(),
      props =
        'worldSeed score flaggedCount clearedRegionsCount reviveCount hintCount pendingBoomCell isGameOver cellSize camX camY'.split(
          ' ',
        );
    // Each chunk has a deterministic tile order; one base64 symbol holds all six mutable flags.
    const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
    const flags = ['isMine', 'hasGem', 'gemCollected', 'revealed', 'flagged', 'exploded'];
    function tiles(chunk, visit) {
      const n = g.CHUNK_SIZE;
      for (let y = 0; y < n; y++)
        for (let x = 0; x < n; x++)
          visit(g.cells.get(chunk.cx * n + x + ',' + (chunk.cy * n + y)), y * n + x);
    }
    function packed() {
      const result = [];
      for (const [id, c] of g.chunks) {
        let bits = '';
        tiles(c, (cell) => {
          let code = 0;
          flags.forEach((k, i) => {
            if (cell[k]) code |= 1 << i;
          });
          bits += alphabet[code];
        });
        result.push([id, c, bits]);
      }
      return result;
    }
    if (old.map) {
      Object.assign(g, old.map);
      g.chunks.clear();
      g.cells.clear();
      if (old.cells) {
        g.cells = new Map(old.cells);
        g.chunks = new Map(old.chunks);
      } else
        for (const [id, chunk, bits] of old.chunks) {
          g.ensureChunk(chunk.cx, chunk.cy);
          g.chunks.set(id, chunk);
          tiles(chunk, (cell, i) => {
            const code = alphabet.indexOf(bits[i]);
            if (code < 0) throw Error('타일 복원 오류');
            flags.forEach((k, j) => (cell[k] = !!(code & (1 << j))));
          });
        }
      g.updateHud();
      if (g.isGameOver) {
        $('modalScoreText').textContent = g.score;
        $('modalGemText').textContent = g.gems;
        $('reviveCostText').textContent = 15 + g.reviveCount * 10;
        $('gameOverModal').classList.remove('hidden');
      }
    }
    let saveFrame = 0;
    g.savePersistentData = () => {
      if (!saveFrame)
        saveFrame = requestAnimationFrame(() => {
          saveFrame = 0;
          api.save();
        });
      return true;
    };
    const reset = g.initNewWorld.bind(g);
    function result() {
      const regions = g.clearedRegionsCount,
        score = g.score;
      if (score > 0) api.rank(['minesweeperRankings'], { regions, score, rankKey: regions * 1e9 + score });
    }
    g.initNewWorld = () => {
      if (g.isGameOver) result();
      reset();
      api.queue();
    };
    let boom = g.isGameOver;
    const update = g.updateHud.bind(g);
    g.updateHud = () => {
      update();
      if (g.isGameOver && !boom) {
        result();
        api.queue();
      }
      boom = g.isGameOver;
    };
    hide('loginOverlay', 'rankBtn', 'minesSaveStatus');
    bind('minesHomeBtn', api.exit);
    bind('minesSaveBtn', api.manual);
    api.start(() =>
      json({
        prefs: g.persistentSnapshot(),
        map: Object.fromEntries(props.map((k) => [k, g[k]])),
        chunks: packed(),
      }),
    );
    return;
  }
  if (game === 'bulletqueen') {
    const api = await session({
      legacy: 'bulletqueen-profile-v2',
      convert: (m) => json(m.account),
      valid: (v) => v.schema === 2 && v.profiles,
    });
    let raw = api.initial;
    window.BQPortal = { uid: api.uid };
    const main = 'bulletqueen_profiles_v2';
    window.BQStorage = {
      getItem: (k) => (k === main ? raw : localStorage.getItem(api.key + ':' + k)),
      setItem(k, v) {
        if (k !== main) return localStorage.setItem(api.key + ':' + k, v);
        raw = v;
        api.save();
      },
      removeItem: (k) => {
        if (k !== main) localStorage.removeItem(api.key + ':' + k);
      },
    };
    window.bbFinal = (d, score, stage) => {
      if (score > 0) {
        const weighted = Math.round(score * ({ easy: 1, normal: 1.3, hard: 1.7, hell: 2.2 }[d] || 1));
        api.season(game, weighted, stage, weighted);
      }
      queueMicrotask(() => {
        api.queue();
      });
    };
    await classic('sfx.js');
    await classic('game.js');
    hide('bqGate', 'bqRankOpen', 'bqCloudStatus');
    api.start(() => raw);
    bind('bqSync', api.manual);
    return;
  }
  if (game === 'fishbun') {
    const g = window.FishbunGame;
    const api = await session({
      legacy: game,
      convert: (m) => m.snapshot,
      hold: (v) => {
        if (v) g.pauseForHome();
      },
      valid: (v) => v.version === 2 && v.profile,
    });
    window.FishbunOnline = {
      queueSave: () => api.save(),
      checkpoint: api.sync,
      openRank() {
        if (api.guest) alert('로그인 후 이용 가능합니다.');
        else window.open('../index.html?ranking=fishbun', '_blank', 'noopener');
      },
      record(r) {
        if (r.tutorial || r.rankAccount !== api.uid || !r.over) return;
        if (r.score > 0)
          api.rank(['fishbunRankings', ['normal', 'burning', 'rush'][r.mode], 'players'], {
            score: r.score,
            stage: 0,
            rankKey: r.score,
          });
        queueMicrotask(() => api.queue());
      },
    };
    g.activate(api.uid, JSON.parse(api.initial));
    api.start(g.snapshot);
    return;
  }
  if (game === 'sweetcrush') {
    const k = 'sweet-crush-campaign-v1',
      api = await session({ legacy, exitSync: true, valid: (v) => k in v });
    let data = JSON.parse(api.initial || '{}')[k] ?? null;
    const measure = () => {
      const obj = JSON.parse(data || '{}'),
        entries = Object.entries(obj.cleared || {}).filter(
          ([id, v]) => +id >= 1 && +id <= 1000 && Number.isFinite(v.score),
        );
      const stage = entries.length,
        score = Math.min(
          999999999,
          entries.reduce((a, [, v]) => a + Math.max(0, Math.floor(v.score)), 0),
        );
      let endless = 0;
      if (data && window.R2Save) {
        const cleared = R2Save.unpack(data, Date.now()).legacy.cleared;
        for (const id in cleared) if (+id > 1000) endless = Math.max(+id, endless);
      }
      return { score, stage, endless };
    };
    let base = null;
    function mark() {
      if (base === null) return;
      api.save();
      const { stage, score, endless } = measure();
      if (stage) api.rank(['sweetCrushRankings'], { stage, score, rankKey: stage * 1e9 + score });
      if (endless) api.rank(['sweetCrushEndlessRankings'], { stage: endless, rankKey: endless });
      const count = endless || stage;
      if (count >= base + 3) {
        base = count;
        api.sync();
      }
    }
    const p = Storage.prototype,
      get = p.getItem,
      set = p.setItem,
      remove = p.removeItem;
    p.getItem = function (id) {
      return id === k ? data : get.call(this, id);
    };
    p.setItem = function (id, v) {
      if (id !== k) return set.call(this, id, v);
      data = String(v);
      queueMicrotask(mark);
    };
    p.removeItem = function (id) {
      if (id !== k) return remove.call(this, id);
      data = null;
    };
    await scripts();
    if (!window.R2_BOOT_COMPLETE) throw Error('게임 초기화 실패');
    hide('sweet-rank', 'sweet-rank-game', 'save-status', 'sweet-old-pending');
    for (const id of ['sweet-manual-save', 'sweet-manual-save-game']) bind(id, api.manual);
    const m = measure();
    base = m.endless || m.stage;
    api.start(() => json({ [k]: data }));
    return;
  }
  if (game === 'runstyle') {
    const api = await session({
      exitSync: true,
      active: () => window.bbRunning?.(),
      valid: (v) => typeof v.profile === 'string' && Number.isFinite(v.best),
    });
    window.bb = api;
    const before = JSON.parse(api.initial || 'null');
    const p = Storage.prototype,
      get = p.getItem;
    p.getItem = function (k) {
      if (k === 'temple_runner_best') return String(before?.best || 0);
      if (k === 'temple_cartoon_cosmetics_v1') return before?.profile || null;
      return get.call(this, k);
    };
    if (
      !before &&
      !api.guest &&
      get.call(localStorage, 'temple_cartoon_cosmetics_v1') &&
      confirm('이 기기의 기존 코스튬과 골드를 현재 계정으로 가져올까요?')
    )
      p.getItem = get;
    await classic('./game.js?v=3');
    p.getItem = get;
    return;
  }
}
boot().catch((e) => {
  console.error(e);
  alert('게임 시작 중단 · ' + e.message + '\n기존 저장을 유지합니다.');
});
