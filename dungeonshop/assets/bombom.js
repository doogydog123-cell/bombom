/* ---------- 봄봄게임즈 연결 ----------
   공용 checkpoint.js 에 붙어서 구글 로그인 저장, 게스트 저장, 홈 버튼을 맡고 나서 게임을 켠다. 랭킹은 없다.
   서버 저장은 세 때뿐: [수동 저장], 홈으로 나갈 때, 10분마다. 기기에는 사이트 공통 방식대로 5초마다 남는다.
   이 파일의 원본은 던전앞가게/tools/bombom.js 이고 tools/bombom.mjs 가 복사한다. */
const KEY = 'dungeon-shop-4', OLD = 'dungeon-shop-3';
const query = new URLSearchParams(location.search).get('guest') === '1' ? '?guest=1' : '';
const make = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
const wait = document.getElementById('siteWait');

function notice(title, text, ...buttons) {
  wait.replaceChildren(make('b', { textContent: title }), make('p', { textContent: text }), ...buttons);
  wait.hidden = false;
}

async function join() {
  const site = await import('../../checkpoint.js?v=dungeonshop2');
  const api = await site.session({
    valid: v => v.v === 1 && (v.d === null || (typeof v.d === 'string' && JSON.parse(v.d).v > 0)),
    summary: v => { try { const d = JSON.parse(v.d); return '지하 ' + (d.end ? 1000 : d.dp?.f || 0) + '층 · ' + Math.floor(d.gold).toLocaleString('ko-KR') + '원'; } catch { return '던전 앞 가게 기록'; } },
    settle: () => { try { save(); } catch {} }
  });

  /* 게임이 쓰는 저장 이름 하나만 가로채서 계정 기록에 담는다 */
  let data = JSON.parse(api.initial || 'null')?.d ?? null, reset = false;
  const P = Storage.prototype, { getItem, setItem, removeItem } = P;
  P.getItem = function (k) { return k === KEY ? data : k === OLD ? null : getItem.call(this, k); };
  P.setItem = function (k, v) { if (k === KEY) data = String(v); else setItem.call(this, k, v); };
  P.removeItem = function (k) { if (k === KEY) { data = null; reset = true; } else removeItem.call(this, k); };

  /* 안내 창이 떠 있는 동안에는 키가 게임으로 새지 않게 막는다 */
  for (const t of ['keydown', 'keyup']) window.addEventListener(t, e => { if (document.querySelector('dialog[data-bb-dialog]')) e.stopImmediatePropagation(); }, true);
  /* "처음부터 다시"는 게임이 이미 두 번 물었으니 나갈 때 또 묻지 않는다 */
  window.addEventListener('beforeunload', e => { if (reset) { api.save(); e.stopImmediatePropagation(); } });

  /* 그림을 다 받은 뒤에 켠다. 하나라도 못 받으면 안내 화면이 뜬다 */
  await Promise.all([...document.querySelectorAll('link[rel=preload][as=image]')].map(l => new Promise((ok, no) => {
    const i = new Image(); i.onload = ok; i.onerror = () => no(Error('그림을 받지 못했어요. 인터넷 연결을 확인해 주세요.')); i.src = l.href;
  })));
  await site.scripts();
  wait.hidden = true;
  api.start(() => { if (!reset) try { save(); } catch {} return JSON.stringify({ v: 1, d: data }); });

  /* 홈·저장 버튼: 마을이나 가게 거리를 볼 때만, 오른쪽 빈자리에 작게 */
  const tray = document.querySelector('[data-bb-tray]');
  tray.addEventListener('click', e => e.target.blur?.());
  setInterval(() => {
    const k = K / (devicePixelRatio || 1);
    tray.classList.toggle('bb-phone', PT);
    tray.style.top = (PT ? BBY : 146) * k + 'px';
    tray.hidden = !(scene === 'town' || scene === 'vil') || !!(ui || bm || END || SCN || big || tool);
  }, 150);
}

join().catch(e => {
  console.warn('봄봄게임즈 연결', e);
  const again = make('button', { textContent: '다시 시도', onclick: () => location.reload() });
  notice('가게 문을 열지 못했어요', e?.message || String(e), again, make('a', { textContent: '봄봄게임즈로', href: '../index.html' + query }));
});
