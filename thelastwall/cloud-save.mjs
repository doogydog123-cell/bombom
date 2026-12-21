const gate = document.getElementById('lastwallCloudGate'),
  msg = document.getElementById('lastwallCloudMessage'),
  login = document.getElementById('lastwallCloudLogin'),
  reload = document.getElementById('lastwallCloudReload');
const status = document.getElementById('lastwallCloudStatus');
// Identify the deployed package separately from the actually initialized UX.
const build = '0.99.118',
  diagnostic = { build, phase: 'auth-loading', ui: null };
window.__LASTWALL_BUILD__ = diagnostic;
document.title = '최후의 방벽 | THE LAST WALL · v' + build;
const gateBuild = document.createElement('p');
gateBuild.id = 'lastwallBuildGate';
gateBuild.textContent = '빌드 v' + build + ' · 로그인 후 게임 초기화';
gate.querySelector('h2')?.after(gateBuild);
for (const e of document.querySelectorAll('#battle > .foot,#lobby > .foot')) {
  if (e.textContent.includes('가설 또는 프로토타입 설정입니다. 로컬 저장만 사용합니다.'))
    e.textContent = e.textContent.replace(
      '원본과 동일한 스폰 데이터, 능력치 원값 및 배율을 사용하되 실제 런타임 공식·좌표·경제/AI는 가설 또는 프로토타입 설정입니다. 로컬 저장만 사용합니다.',
      'Google 계정 저장 상태는 동기화 안내에서 확인할 수 있습니다.',
    );
  if (e.textContent.includes('일부 판정은 임시 구현'))
    e.textContent = '메인 챕터 · 극한 도전 · 상점 · 영웅 보급 · 순찰';
}
const cfg = {
  apiKey: 'AIzaSyCZt_8RUuoGWoZ0oB7wXxGAZIb5M5N_aKw',
  authDomain: 'bombom-games.firebaseapp.com',
  projectId: 'bombom-games',
  storageBucket: 'bombom-games.firebasestorage.app',
  messagingSenderId: '906260317001',
  appId: '1:906260317001:web:e289435785ec4ec0c55098',
};
const sdk = 'https://www.gstatic.com/firebasejs/11.10.0/';
const limit = 900000;
// Same shape/range checks as validSave96, before the game is initialized.
// META.levels currently has 500 rows (checked by QA/cloud89.mjs).
function valid(raw) {
  try {
    const a = JSON.parse(raw),
      obj = (v) => v && typeof v === 'object' && !Array.isArray(v);
    return !!(
      obj(a) &&
      a.version === 3 &&
      obj(a.bag) &&
      obj(a.cleared) &&
      obj(a.attempted) &&
      Array.isArray(a.unlocked) &&
      a.unlocked.every(Number.isSafeInteger) &&
      Number.isInteger(a.level) &&
      a.level >= 1 &&
      a.level <= 500 &&
      Number.isFinite(a.exp) &&
      a.exp >= 0 &&
      Number.isFinite(a.updated) &&
      a.updated >= 0 &&
      Object.values(a.bag).every((n) => Number.isSafeInteger(n) && n >= 0) &&
      new TextEncoder().encode(raw).length < limit
    );
  } catch {
    return false;
  }
}
function incompatible(raw) {
  try {
    const a = JSON.parse(raw);
    return !!(a && typeof a === 'object' && a.version !== undefined && a.version !== 3);
  } catch {
    return false;
  }
}
function archive(k, raw) {
  if (raw === null) return;
  let target = k,
    i = 0;
  while (read(target) !== null && read(target) !== raw) {
    target = k + '.' + ++i;
  }
  put(target, raw);
}
function fail(t) {
  diagnostic.phase = 'error';
  msg.textContent = t;
  gate.hidden = false;
  reload.hidden = false;
  login.hidden = true;
  document.body.classList.add('lastwall-cloud-locked');
}
// Native device storage is used only for reads at boot and acknowledged checkpoints.
const storage = window.localStorage,
  P = Storage.prototype,
  nativeGet = P.getItem,
  nativeSet = P.setItem,
  nativeRemove = P.removeItem;
function read(k) {
  return nativeGet.call(storage, k);
}
function put(k, v) {
  nativeSet.call(storage, k, v);
  if (read(k) !== v) throw Error('기기 저장 확인 실패');
}
const ram = new Map(),
  baseline = new Map();
const scoped = (k) => /^wasteland(?:03|[._])|^lastwall\./.test(k);
function hydrate(k, v) {
  ram.set(k, v);
  baseline.set(k, v);
}
function ramRead(k) {
  if (!ram.has(k)) hydrate(k, read(k));
  return ram.get(k);
}
function installMemory() {
  P.getItem = function (k) {
    k = String(k);
    return this === storage && scoped(k) ? ramRead(k) : nativeGet.call(this, k);
  };
  P.setItem = function (k, v) {
    k = String(k);
    if (this !== storage || !scoped(k)) return nativeSet.call(this, k, v);
    ramRead(k);
    ram.set(k, String(v));
  };
  P.removeItem = function (k) {
    k = String(k);
    if (this !== storage || !scoped(k)) return nativeRemove.call(this, k);
    ramRead(k);
    ram.set(k, null);
  };
}
function downloadBackup(data) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([JSON.stringify(data)], { type: 'application/json' }));
  a.download = 'lastwall-save-backup.json';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
reload.onclick = () => location.reload();
import { session } from '../checkpoint.js';
try {
  const client = await session({
    legacy: 'thelastwall',
    valid: (v) => valid(JSON.stringify(v)),
    summary: (v) => Object.keys(v.cleared).length + '개 챕터 완료',
    hold: (x) => {
      paused13 = x;
    },
  });
  const key = 'wasteland03:' + client.uid,
    initial = client.initial;
  hydrate(key, initial);
  hydrate(key + '.mirror96', initial);
  window.__lastwallStorageKey = key;
  installMemory();
  // Run original classic scripts in source order only after auth and hydration.
  let bootError = null;
  const onError = (e) => {
    bootError = e.error || Error(e.message);
  };
  const gameScripts = Array.from(document.querySelectorAll('script[data-lastwall-game]'));
  let gameSources = gameScripts.map((script) => script.textContent);
  const { installMonsterCore58 } = await import('./monster-combat-09958.mjs?v=09958');
  installMonsterCore58();
  diagnostic.monsterCore = '0.99.58';
  const { installMonsterSkills59 } = await import('./monster-skills-09959.mjs?v=09959');
  installMonsterSkills59();
  diagnostic.monsterSkills = '0.99.59';
  const { installBoss60 } = await import('./boss-combat-09960.mjs?v=09987');
  installBoss60();
  diagnostic.bossCombat = '0.99.60';
  const { installLife61 } = await import('./monster-life-09961.mjs?v=09961');
  installLife61();
  diagnostic.monsterLife = '0.99.61';
  const { installSpecial62 } = await import('./monster-special-09962.mjs?v=09963');
  installSpecial62();
  diagnostic.monsterSpecial = '0.99.62';
  const { prepare } = await import('./perf-0939.mjs?v=099118');
  gameSources = prepare(gameSources);
  diagnostic.lifecycle = '0.93.9';
  window.addEventListener('error', onError);
  try {
    for (let i = 0; i < gameScripts.length; i++) {
      const old = gameScripts[i],
        script = document.createElement('script');
      if (old.id) {
        script.id = old.id;
        old.removeAttribute('id');
      }
      script.textContent = gameSources[i];
      old.replaceWith(script);
      if (bootError) throw bootError;
    }
  } finally {
    window.removeEventListener('error', onError);
  }
  if (typeof saveAccount !== 'function' || typeof validSave96 !== 'function' || !account || saveBlocked96)
    throw Error('게임 저장 초기화 실패');
  // Explicit QA opt-in only; normal operating game remains unchanged.
  if (new URLSearchParams(location.search).get('economy') === 'trial') {
    try {
      const { dawnLimit } = await import('./economy-0940.mjs?v=0940');
      const previous = prepareStage;
      prepareStage = function (...args) {
        const before = gold,
          run = activeRun,
          chapter = run?.chapter,
          round = si + 1;
        const natural =
          run && !run.mode && round > 1
            ? (base?.lv ? SB[base.id]?.income || 0 : 0) +
              buildings.reduce((n, b) => n + (b.hp > 0 ? SB[b.id]?.income || 0 : 0), 0)
            : 0;
        const result = previous.apply(this, args);
        if (
          run &&
          !run.mode &&
          !run.settled &&
          phase === 'day' &&
          chapter >= 1 &&
          chapter <= 15 &&
          Number.isFinite(before) &&
          Number.isFinite(gold)
        ) {
          const raw = gold - before,
            gem = Math.max(0, sumSpecial14([30]) * 100);
          const grant = dawnLimit(chapter, round, DATA.chapters[ci].stages.length, raw, gem, natural);
          if (Number.isFinite(grant) && grant < raw) {
            gold = before + grant;
            note('경제 검수 · 이번 낮 보급 ' + grant + 'G (기존 ' + raw + 'G)');
          }
          diagnostic.economyLast = { chapter, round, raw, grant, natural };
        }
        return result;
      };
      diagnostic.economy = 'trial-0.94.0';
      gateBuild.textContent += ' · 경제 검수 모드';
    } catch (e) {
      diagnostic.economy = 'fallback';
      console.warn('Economy trial unavailable', e);
    }
  }
  diagnostic.phase = 'ui-loading';
  await import('./ui-ux-09948.js?v=099117');
  diagnostic.ui = '0.99.48';
  await import('./perf-nav-09940.mjs?v=09940');
  const { installProductionRender } = await import('./production-render-09949.mjs?v=099117');
  installProductionRender();
  const { installRemasterUI } = await import('./ui-remaster-09930.mjs');
  installRemasterUI();
  diagnostic.productionRender = '0.99.117';
  diagnostic.remasterUI = '0.99.30';
  const { installSkillUI } = await import('./ui-skills-09931.mjs');
  installSkillUI();
  diagnostic.skillUI = '0.99.31';
  const { installCombatLive } = await import('./combat-live-09932.mjs');
  installCombatLive();
  diagnostic.combatFX = '0.99.32';
  const { installCombatDetail } = await import('./combat-detail-09934.mjs');
  installCombatDetail();
  diagnostic.detail = '0.99.34';
  const { installVisualUI36 } = await import('./ui-visual-09936.mjs?v=099117');
  installVisualUI36();
  diagnostic.visual = '0.99.36';
  const { installRestore37 } = await import('./ui-restore-09940.mjs?v=09940');
  installRestore37();
  diagnostic.restore = '0.99.40';
  const { installRoute40 } = await import('./ai-route-09940.mjs?v=09958');
  installRoute40();
  diagnostic.route = '0.99.58';
  const { installFlow43 } = await import('./ui-flow-09946.mjs?v=09952');
  installFlow43();
  diagnostic.flow = '0.99.46';
  await import('./team950.mjs?v=099117');
  await import('./growth-ui-099113.mjs');
  diagnostic.growthUI = '0.99.113';
  await import('./supply-ui-099114.mjs');
  diagnostic.supplyUI = '0.99.114';
  await import('./challenge-ui-099115.mjs');
  diagnostic.challengeUI = '0.99.115';
  diagnostic.team = '0.99.50';
  const save = saveAccount;
  saveAccount = function (...args) {
    const ok = save(...args);
    if (ok !== false) queueMicrotask(client.save);
    return ok;
  };
  if (saveAccount() === false) throw Error('기기 저장 실패');
  client.start(() => ram.get(key));
  const startStage = nextDay;
  nextDay = function (...args) {
    const old = si,
      main = mainRun77(activeRun) && phase === 'night';
    const result = startStage(...args);
    if (main && phase === 'day' && si === old + 1 && !activeRun.settled) {
      const point = {
        chapter: activeRun.chapter,
        si,
        hero,
        base,
        buildings,
        slots: slots.map((s) => (s.b ? buildings.indexOf(s.b) : -1)),
        gold,
        kills,
        xp,
        lv,
        energy,
        learned,
        cardModifiers,
        dmgBonus,
        rangeBonus,
        atkSpeed,
      };
      account.resumeBB = JSON.parse(JSON.stringify(point));
      saveAccount();
      if (si % 3 === 0) client.sync();
    }
    return result;
  };
  const end = finish;
  finish = function (ok, ...args) {
    const main = mainRun77(activeRun) && !activeRun.settled,
      first = main && !account.cleared[activeRun.chapter],
      tower = isTower70();
    if (main && ok && activeRun.chapter === 15) client.backup();
    const result = end(ok, ...args);
    if (main) {
      delete account.resumeBB;
      saveAccount();
      if (ok && first) client.sync();
    }
    if (tower && ok && account.tower70.best % 5 === 0) client.queue();
    return result;
  };
  const enter = enterBattle;
  enterBattle = function () {
    const point = account.resumeBB;
    if (!point) return enter();
    if (currentChapter().ID !== point.chapter) {
      if (!confirm(point.chapter + '장 ' + (point.si + 1) + '단계 기록을 포기하고 새 전투를 시작할까요?'))
        return false;
      delete account.resumeBB;
      saveAccount();
      return enter();
    }
    if (activeRun || saveBlocked96) return false;
    const power = account.bag[10003];
    account.bag[10003] += powerCost74(currentChapter());
    let ok;
    try {
      ok = enter();
    } finally {
      account.bag[10003] = power;
      saveAccount();
    }
    if (!ok) return false;
    const v = structuredClone(point);
    si = v.si;
    phase = 'day';
    enemy = [];
    queue = [];
    elapsed = 0;
    units = [];
    fx = [];
    sourceStage = stage().id;
    dayOffer = DATA.hammerPools[stage().hammer] || [];
    hammerUsed = false;
    Object.assign(hero, v.hero);
    Object.assign(base, v.base);
    buildings = v.buildings;
    slots.forEach((s, i) => (s.b = i ? buildings[v.slots[i]] || null : base));
    gold = v.gold;
    kills = v.kills;
    xp = v.xp;
    lv = v.lv;
    energy = v.energy;
    learned = v.learned;
    cardModifiers = v.cardModifiers;
    dmgBonus = v.dmgBonus;
    rangeBonus = v.rangeBonus;
    atkSpeed = v.atkSpeed;
    ui();
    return true;
  };
  window.__lastwallManualSave = client.manual;
  diagnostic.phase = 'ready';
  gate.hidden = true;
  document.body.classList.remove('lastwall-cloud-locked');
  status.hidden = true;
  if (account.resumeBB) {
    const p = account.resumeBB;
    chooseChapter(CATALOG.findIndex((x) => x.ID === p.chapter));
    alert(p.chapter + '장 ' + (p.si + 1) + '단계부터 출전할 수 있습니다.');
  }
} catch (e) {
  console.error(e);
  fail('시작 중단 · ' + e.message);
}
