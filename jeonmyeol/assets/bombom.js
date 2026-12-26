/* ---------- 봄봄게임즈 연결 (일반판 index.html 전용) ----------
   공용 checkpoint.js 에 붙어서 구글 로그인 저장, 게스트 저장, 랭킹, 홈 버튼을 맡고 나서 game.js 를 켭니다.
   진행(층, 기록, 환생, 스킨)은 계정마다 따로 두고, 소리와 키 설정은 이 기기에만 둡니다.
   랭킹: seasonRecords/jeonmyeol  value = 별 총개수, extra = 총점, rankKey = 별*10억 + 총점 */
const ID = 'jeonmyeol', V = new URL(import.meta.url).searchParams.get('v') || '1';
const KEYS = new Set(['wipeout3_run', 'wipeout_rec', 'wipeout3_best', 'wipeout_meta', 'wipeout_tips', 'wipeout_skin']);
const POP = 'jeonmyeol_popup_off';
const query = new URLSearchParams(location.search).get('guest') === '1' ? '?guest=1' : '';
const make = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };

function notice(title, text, ...buttons) {
  document.getElementById('siteNote')?.remove();
  const box = make('div', { id: 'siteNote' }, make('h1', { textContent: title }), make('p', { textContent: text }), make('div', {}, ...buttons));
  document.body.append(box);
  return box;
}
const homeLink = () => make('a', { textContent: '봄봄게임즈로', href: '../index.html' + query });

/* 손가락만 있는 기기에서는 조작할 수 없으므로 먼저 알려 줍니다 */
function pcOnly() {
  if (!matchMedia('(pointer:coarse)').matches || matchMedia('(any-pointer:fine)').matches) return Promise.resolve();
  return new Promise(ok => {
    const go = make('button', { textContent: '그래도 열기' });
    const box = notice('PC에서 해 주세요', '전멸전은 키보드와 마우스, 또는 게임패드로 하는 게임입니다.', homeLink(), go);
    go.onclick = () => { box.remove(); ok(); };
  });
}

function popup() {
  try { if (localStorage.getItem(POP)) return; } catch (e) {}
  const check = make('input', { type: 'checkbox' });
  check.onchange = () => { try { check.checked ? localStorage.setItem(POP, '1') : localStorage.removeItem(POP); } catch (e) {} };
  document.getElementById('layerSlot').append(
    make('img', { src: 'popup.webp', width: 800, height: 420, alt: '전멸전. 한 층, 한 마리도 남기지 마라. 이동 WASD, 사격 좌클릭, 대쉬 Space, 메뉴 Esc' }),
    make('label', {}, check, ' 다시 보지 않기'));
}

async function join() {
  const site = await import('../../checkpoint.js?v=jeonmyeol1');
  let playing = false;
  const api = await site.session({
    valid: v => v.v === 1 && !!v.d && typeof v.d === 'object' && Object.entries(v.d).every(([k, x]) => KEYS.has(k) && typeof x === 'string'),
    summary: v => { try { return JSON.parse(v.d.wipeout3_run).run.top + '층 진행 중'; } catch (e) { return '전멸전 기록'; } },
    active: () => playing
  });

  const data = { ...(JSON.parse(api.initial || 'null')?.d) };
  const P = Storage.prototype, { getItem, setItem, removeItem } = P;
  P.getItem = function (k) { return KEYS.has(k) ? data[k] ?? null : getItem.call(this, k); };
  P.setItem = function (k, v) {
    if (!KEYS.has(k)) return setItem.call(this, k, v);
    if (data[k] === String(v)) return;
    data[k] = String(v); queueMicrotask(api.save);
  };
  P.removeItem = function (k) {
    if (!KEYS.has(k)) return removeItem.call(this, k);
    delete data[k]; queueMicrotask(api.save);
  };

  let rows = null, rowsAt = 0, link = null;
  window.WIPEOUT_ONLINE = {
    ready: !api.guest,
    guest: api.guest,
    note: '게스트 기록은 이 기기에만 저장됩니다. 랭킹은 봄봄게임즈에서 Google 로그인을 하면 볼 수 있습니다.',
    exit: api.exit,
    /* 계정에 저장하고 기록이 있으면 랭킹에도 올립니다. 화면에 보여 줄 말을 돌려줍니다 */
    async site(rec) {
      const score = rec && Math.min(999999999, Math.round(rec.score));
      const up = rec && rec.stars > 0 ? api.rank(['seasonRecords', ID, 'players'], { value: rec.stars, extra: score, rankKey: rec.stars * 1e9 + score, floor: rec.floor, rebirth: rec.rebirth }) : null;
      if (!await api.sync('game')) throw Error('sync');
      if (up) rows = null;
      return up === false ? '계정에 저장했습니다. 가져온 기록은 랭킹에 올리지 않습니다' : up === null ? '계정에 저장했습니다' : '계정에 저장하고 랭킹에 올렸습니다';
    },
    async list(n) {
      if (rows && Date.now() - rowsAt < 60000) return rows;
      link ||= await site.connect();
      const { f, db, uid } = link;
      const s = await f.getDocsFromServer(f.query(f.collection(db, 'seasonRecords', ID, 'players'), f.orderBy('rankKey', 'desc'), f.limit(n)));
      rowsAt = Date.now();
      return rows = s.docs.map(d => { const v = d.data(); return { nick: v.nickname, stars: v.value, score: v.extra, floor: v.floor, rebirth: v.rebirth, me: d.id === uid }; });
    }
  };

  /* 안내 창이 떠 있는 동안에는 키가 게임으로 새지 않게 막습니다 */
  for (const t of ['keydown', 'keyup']) window.addEventListener(t, e => { if (document.querySelector('dialog[data-bb-dialog]')) e.stopImmediatePropagation(); }, true);

  popup();
  /* 홈·저장 버튼: 전투 중에는 흐리게만 보이고 눌리지 않습니다. Esc 를 누르면 다시 눌립니다 */
  const dim = () => {
    const tray = document.querySelector('[data-bb-tray]');
    if (tray) tray.inert = playing;
    if (playing) document.activeElement?.blur?.();
  };
  window.addEventListener('wipeout:screen', e => { playing = e.detail.screen === 'play'; dim(); });
  await new Promise((ok, no) => { const s = make('script', { src: 'assets/game.js?v=' + V, onload: ok, onerror: () => no(Error('게임 파일을 불러오지 못했습니다.')) }); document.body.append(s); });
  api.start(() => data.wipeout3_run || data.wipeout_rec ? JSON.stringify({ v: 1, d: data }) : null);
  dim();
}

pcOnly().then(join).catch(e => {
  console.warn('봄봄게임즈 연결', e);
  const again = make('button', { textContent: '다시 시도' });
  again.onclick = () => location.reload();
  notice('게임을 시작하지 못했습니다', e?.message || String(e), again, homeLink());
});
