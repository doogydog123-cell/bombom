/* ---------- 봄봄게임즈 연결 ----------
   공용 checkpoint.js 에 붙어서 구글 로그인 저장과 게스트 저장을 맡고 나서 게임을 켠다. 랭킹, 홈 단추, 수동 저장 단추는 없다.
   계정에 올리는 때: 이야기를 끝까지 읽었을 때(난이도 상관없이), 결말을 다 보고 책을 덮었을 때, 밤새 읽기 한 판이 끝났을 때.
   그 사이의 기록(돌탑 쌓기, 설정)은 사이트 공통 방식대로 이 기기에 5초마다 남았다가 다음 저장 때 함께 올라간다.
   원본은 그믐아이/봄봄/bombom.js 이고 담기.mjs 가 복사한다. */
const KEY = 'geumeum-game-1', FILES = JSON.parse(document.getElementById('siteFiles').textContent);
const query = new URLSearchParams(location.search).get('guest') === '1' ? '?guest=1' : '';
const make = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
const wait = document.getElementById('siteWait'), line = wait.querySelector('span'), bar = wait.querySelector('u');
const home = () => make('a', { textContent: '봄봄게임즈로', href: '../index.html' + query });

function notice(title, text, ...buttons) {
  const box = make('div', { id: 'siteNote' }, make('h2', { textContent: title }), make('p', { textContent: text }), make('div', {}, ...buttons));
  document.getElementById('siteNote')?.remove(); document.body.append(box); buttons[0].focus?.(); return box;
}

/* 키보드와 마우스로 하는 게임이라, 손가락만 있는 기기에서는 먼저 알려 준다 */
function pcOnly() {
  if (!matchMedia('(pointer:coarse)').matches || matchMedia('(any-pointer:fine)').matches) return Promise.resolve();
  return new Promise(ok => {
    const go = make('button', { textContent: '그래도 열기' }), box = notice('컴퓨터에서 해 주세요', '그믐아이는 키보드와 마우스, 또는 게임패드로 하는 게임입니다.', home(), go);
    go.onclick = () => { box.remove(); ok(); };
  });
}

/* 바탕체가 없는 컴퓨터(맥, 크롬북)에서만 함께 담은 글꼴을 먼저 받는다 */
async function font() {
  const g = document.createElement('canvas').getContext('2d'), wide = f => { g.font = '40px ' + f; return g.measureText('옛이야기 책').width; };
  if (wide('Batang,monospace') !== wide('monospace') || wide('Batang,cursive') !== wide('cursive')) return;
  await Promise.race([Promise.all(['400', '900'].map(w => document.fonts.load(w + ' 20px Gmibook', '가'))), new Promise(ok => setTimeout(ok, 5000))]).catch(() => { });
}

/* 코드는 한꺼번에 받되 적힌 차례대로 켠다 */
function load() {
  let n = 0;
  return Promise.all(FILES.map(f => new Promise((ok, no) => {
    const s = document.createElement('script'); s.async = false; s.src = f;
    s.onload = () => { bar.style.width = ++n / FILES.length * 100 + '%'; ok(); };
    s.onerror = () => no(Error('책장 몇 장을 못 가져왔어요. 인터넷 연결을 확인해 주세요.'));
    document.body.append(s);
  })));
}

/* 무엇을 끝냈는지만 뽑는다. 이 값이 달라질 때만 계정에 올린다. 아직 끝낸 것이 없는 자리는 빈 자리와 같게 본다 */
const done = raw => {
  try {
    return JSON.stringify(JSON.parse(raw).slots.map(s => {
      const night = Object.values(s?.night || {}).map(q => q.n);
      return s && (Object.keys(s.tales || {}).length || s.cleared || night.length) ? [s.tales, s.due, s.cleared, night] : 0;
    }));
  } catch { return '[0,0,0]'; }
};

let tag, tagT;
function say(text, bad) {
  tag ||= document.body.appendChild(make('div', { id: 'siteSay', role: 'status' }));
  tag.textContent = text; tag.className = bad ? 'on bad' : 'on'; clearTimeout(tagT); tagT = setTimeout(() => tag.className = '', bad ? 6000 : 2600);
}

async function join() {
  const site = await import('../../checkpoint.js?v=geumeum1');
  const api = await site.session({
    quiet: true,
    valid: v => Array.isArray(v.slots) && !!v.opt && typeof v.opt === 'object',
    summary: v => v.slots.filter(Boolean).map(s => s.name + ': 본 결말 ' + Object.values(s.tales || {}).reduce((a, t) => a + Object.keys(t).length, 0) + '개').join('\n') || '그믐아이 기록'
  });

  /* 게임이 쓰는 저장 이름 하나만 가로채서 계정 기록에 담는다 */
  let data = api.initial ?? null, sent = done(data), timer = 0, left = 0;
  const P = Storage.prototype, { getItem, setItem, removeItem } = P;
  const send = async () => {
    timer = 0; if (api.guest) return; const now = done(data);
    if (await api.sync('clear')) { sent = now; left = 0; say('계정에 저장했습니다'); return; }
    if (!left++) say('계정에 아직 저장하지 못했습니다. 이 기기에는 남아 있고, 곧 다시 시도합니다', 1);
    if (left < 6) timer = setTimeout(send, 20000 * left);
  };
  P.getItem = function (k) { return k === KEY ? data : getItem.call(this, k); };
  P.setItem = function (k, v) {
    if (k !== KEY) return setItem.call(this, k, v);
    data = String(v); if (done(data) === sent || timer && !left) return;
    clearTimeout(timer); left = 0; timer = setTimeout(send, 1200);
  };
  P.removeItem = function (k) { if (k === KEY) data = null; else removeItem.call(this, k); };

  line.textContent = '책을 꺼내는 중'; await font(); await load();
  api.start(() => data); wait.remove();
}

pcOnly().then(join).catch(e => {
  console.warn('봄봄게임즈 연결', e);
  notice('책을 펴지 못했어요', e?.message || String(e), make('button', { textContent: '다시 시도', onclick: () => location.reload() }), home());
});
