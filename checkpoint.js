// Game-specific clients provide JSON snapshots. Public rankings never contain a save.
const game = location.pathname
  .split('/')
  .filter(Boolean)
  .filter((x) => !x.endsWith('.html'))
  .pop();
const params = new URLSearchParams(location.search),
  qa = ['qa', 'test', 'dev', 'debug', 'economy'].some((k) => params.has(k)),
  guest = qa || params.get('guest') === '1';
const home = '../index.html' + (guest ? '?guest=1' : '');
// 로그인 화면을 거친 뒤 메인이 이 게임으로 다시 보내 준다
const login = '../index.html?next=' + encodeURIComponent(game);
const $ = (id) => document.getElementById(id);
const minute = 60000,
  clock = (t) => (t ? new Date(t).toLocaleTimeString('ko-KR') : '없음');
const policy = {
  deepmine1: [0, '채굴 귀환·정산 및 엔딩'],
  deepmine2: [0, '채굴 귀환·정산 및 엔딩'],
  ForgeKnight: [0, '원정 정산·엔딩'],
  wanderer: [20, '환생·엔딩'],
  onsen: [5, '온천 경영 기록'],
  kingdomfactory: [30, '왕국 진행 기록 · 오프라인 보상 없음'],
  suika: [0, '신기록·모드 해금 · 진행 중인 판은 복원 불가'],
  hyperolympic: [0, '종목 신기록을 5분 단위로 모아 저장'],
  oneline: [10, '5개 추가 해결 시 저장'],
  minesweeper: [10, '최종 정산 및 맵 보존'],
  bulletqueen: [0, '한 판 종료 시 정산'],
  SolNoir: [0, '스테이지 클리어 및 게임 오버 시 저장 · 진행 중인 판은 복원 불가'],
  claw: [0, '자리에서 일어날 때 누적 점수 저장 · 기계 속 인형은 이 기기에만 보관'],
  jeonmyeol: [10, '층을 깰 때와 저장 버튼을 누를 때 저장 · 전투 도중에 나가면 그 층은 처음부터'],
  dungeonshop: [10, '수동 저장을 누를 때와 홈으로 나갈 때 저장'],
  Emberwatch: [0, '수동 저장, 스테이지 클리어, 패배 및 홈으로 나갈 때 저장 · 진행 중인 전투는 복원되지 않습니다.'],
  geumeum: [0, '이야기를 끝까지 읽거나 밤새 읽기 한 판이 끝나면 계정에 자동 저장'],
  'naruto-rd': [0, '한 판 최고 기록만 등록 · 이어하기 없음'],
  ordr: [0, '한 판 최고 기록만 등록 · 이어하기 없음'],
  sweetcrush: [10, '3개 추가 해결 시 저장'],
  fishbun: [0, '영업 종료 정산'],
  runstyle: [10, '구매 후 30초 · 신기록 등록'],
  thelastwall: [15, '3스테이지 및 챕터 완료'],
  apartment: [5, '경영 기록'],
  arrowmaster: [5, '성장 기록'],
  aura: [5, '캠페인 및 서바이벌'],
};
const [minutes, detail] = policy[game] || [0, ''];
const ranked = [
  'naruto-rd',
  'ordr',
  'oneline',
  'minesweeper',
  'hyperolympic',
  'suika',
  'bulletqueen',
  'SolNoir',
  'claw',
  'jeonmyeol',
  'fishbun',
  'runstyle',
  'sweetcrush',
  'aura',
  'arrowmaster',
].includes(game);
const only = ['naruto-rd', 'ordr'].includes(game);
function ask(title, body, choices, remember) {
  return new Promise((resolve) => {
    const el = document.createElement('dialog');
    el.style.cssText =
      'width:min(380px,88vw);padding:22px;border:1px solid #677187;border-radius:17px;background:#151e31;color:#fff;box-shadow:0 10px 80px #0009;font:15px/1.65 system-ui;white-space:pre-line;text-align:left;position:fixed;inset:0;margin:auto;max-height:90dvh;overflow:auto';
    const h = document.createElement('strong');
    h.textContent = title;
    h.style.cssText = 'font-size:19px;color:#ffdc8a';
    el.append(h, '\n' + body + '\n');
    el.style.setProperty('visibility', 'visible', 'important');
    el.style.setProperty('pointer-events', 'auto', 'important');
    const check = document.createElement('input');
    check.type = 'checkbox';
    if (remember) {
      const label = document.createElement('label');
      label.append(check, ' 다시 보지 않기');
      el.append(label, '\n');
    }
    choices.forEach((text, i) => {
      const b = document.createElement('button');
      b.textContent = text;
      b.style.cssText =
        'display:block;width:100%;padding:10px;margin:9px 0 0;border:0;border-radius:9px;font:bold 14px system-ui;cursor:pointer;background:' +
        (i ? '#344158;color:white' : '#ffdc8a;color:#182033');
      b.onclick = () => {
        if (check.checked)
          try {
            localStorage.setItem(remember, '1');
          } catch {}
        el.close();
        el.remove();
        resolve(i);
      };
      el.append(b);
    });
    el.oncancel = (e) => e.preventDefault();
    el.setAttribute('data-bb-dialog', '');
    document.body.append(el);
    el.showModal();
  });
}
export async function intro(quiet) {
  const key = 'bb:notice:3:' + game + ':' + (qa ? 'test' : guest ? 'guest' : 'user');
  if (localStorage.getItem(key)) return;
  const text = guest
    ? (only
        ? '진행 중인 판은 저장되지 않습니다.'
        : '이 브라우저에만 저장됩니다. 다른 기기에서 이어할 수 없으며 브라우저 데이터를 지우면 기록이 사라집니다.') +
      (ranked ? '\n랭킹 조회와 등록은 Google 로그인이 필요합니다.' : '')
    : detail +
      (minutes ? '\n변경 시 현실 시간 ' + minutes + '분마다 자동 저장' : '') +
      (only
        ? ''
        : quiet
          ? '\n그 사이에 바뀐 것은 이 기기에 남아 있다가 다음 자동 저장 때 함께 올라갑니다.'
          : '\n기기를 바꾸기 전 저장 후 나가기를 이용하세요. 강제 종료하면 서버에 최신 기록이 없을 수 있습니다.');
  const i = await ask(
    guest ? '게스트 플레이 안내' : '게임 저장 안내',
    text,
    guest && !qa ? ['게스트로 시작', 'Google 로그인'] : ['확인 후 시작'],
    key,
  );
  if (i) {
    location.href = login;
    await new Promise(() => {});
  }
}
export async function restoreNotice(info) {
  const i = await ask(
    '클라우드 기록 발견',
    '현재 기기에 이 계정의 기록이 없습니다.\n' +
      info +
      '\n다른 기기의 미저장 진행은 포함되지 않습니다. 이전 기기에서 먼저 저장하면 충돌을 피할 수 있습니다.',
    ['불러오기', '이전 기기에서 저장 후 다시 확인', '홈으로 돌아가기'],
  );
  if (i) {
    if (i === 1) location.reload();
    else location.href = home;
    await new Promise(() => {});
  }
}
const config = {
  apiKey: 'AIzaSyCZt_8RUuoGWoZ0oB7wXxGAZIb5M5N_aKw',
  authDomain: 'bombom-games.firebaseapp.com',
  projectId: 'bombom-games',
  storageBucket: 'bombom-games.firebasestorage.app',
  messagingSenderId: '906260317001',
  appId: '1:906260317001:web:e289435785ec4ec0c55098',
};
const sdk = 'https://www.gstatic.com/firebasejs/11.10.0/';
export async function connect() {
  if (guest) return { uid: qa ? 'qa' : 'guest', check: () => {} };
  const [app, a, f] = await Promise.all(
    ['app', 'auth', 'firestore'].map((n) => import(sdk + 'firebase-' + n + '.js')),
  );
  // 기본 getAuth는 로그인 정보를 IndexedDB로 옮겨서 열려 있던 봄봄 메인을 로그아웃시킨다
  const keep = await import('./auth-keep.js');
  const first = !app.getApps().length,
    instance = first ? app.initializeApp(config) : app.getApp(),
    auth = first ? await keep.openAuth(a, instance, config) : a.getAuth(instance);
  await auth.authStateReady();
  const u = auth.currentUser;
  if (!u || u.isAnonymous) {
    location.replace(login);
    throw Error('Google 로그인 필요');
  }
  const uid = u.uid,
    db = f.getFirestore(instance);
  function check() {
    if (auth.currentUser?.uid !== uid) throw Error('계정 변경');
  }
  keep.watchAuth(a, auth, config, (v) => {
    if (v?.uid !== uid) {
      document.body.inert = true;
      location.replace(home);
    }
  });
  return { uid, db, f, check };
}
async function codec(bytes, decode) {
  const stream = decode ? new DecompressionStream('gzip') : new CompressionStream('gzip');
  return new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(stream)).arrayBuffer());
}
export async function session(opts = {}) {
  await intro(opts.quiet);
  const { uid, f, db, check } = await connect(),
    key = 'bb:3:' + game + ':' + uid;
  if (navigator.locks)
    await new Promise((ok, no) =>
      navigator.locks
        .request(key, { ifAvailable: true }, (lock) => {
          if (!lock) {
            no(Error('이미 열려 있는 게임 탭을 닫아 주세요.'));
            return;
          }
          ok();
          return new Promise(() => {});
        })
        .catch(no),
    );
  const parse = (raw) => {
    const v = JSON.parse(raw);
    if (!v || typeof v !== 'object' || Array.isArray(v) || (opts.valid && !opts.valid(v)))
      throw Error('저장 형식 오류');
    return v;
  };
  const read = async (path) => (await f.getDocFromServer(f.doc(db, ...path))).data();
  let serverStamp = 0;
  let local = only ? null : JSON.parse(localStorage.getItem(key)),
    remote,
    ref,
    revision = 0,
    ack = null,
    practice = false;
  if (local) parse(local.raw);
  if (f && !only) {
    ref = f.doc(db, 'users', uid, 'checkpoints', game);
    const d = (await f.getDocFromServer(ref)).data();
    if (d) {
      const bytes = d.bytes.toUint8Array();
      remote = new TextDecoder('utf8', { fatal: true }).decode(
        d.encoding === 'gzip' ? await codec(bytes, true) : bytes,
      );
      revision = d.revision;
      serverStamp = d.updatedAt?.toMillis() || 0;
      practice = d.practice;
    } else if (opts.legacy) {
      const path = ['users', uid, 'saves', opts.legacy],
        m = await read(path);
      if (m) {
        if (m.chunks) {
          if (!Number.isInteger(m.chunks) || m.chunks > 16 || m.chunks < 1) throw Error('분할 기록 오류');
          const parts = await Promise.all(
            Array.from({ length: m.chunks }, (_, i) =>
              read([...path.slice(0, -1), opts.legacy + '-part-' + i]),
            ),
          );
          if (parts.some((x) => x?.revision !== m.revision)) throw Error('저장 중 변경 감지');
          remote = await new Blob(parts.map((x) => x.bytes.toUint8Array())).text();
          if (opts.field) remote = JSON.parse(remote)[opts.field];
        } else remote = opts.convert ? opts.convert(m) : m.raw;
        if (typeof remote !== 'string') throw Error('기존 기록 확인 필요');
      }
    }
    if (remote) {
      const v = parse(remote);
      ack = remote;
      if (!local)
        await restoreNotice(
          (opts.summary?.(v) || game) +
            '\n저장 시각 ' +
            (d?.updatedAt?.toDate().toLocaleString('ko-KR') || '이전 버전'),
        );
      if (local && local.rev !== revision && local.raw !== remote && local.dirty) {
        const i = await ask(
          '기기 간 저장 충돌',
          '이 기기와 서버에서 각각 진행했습니다. 선택 전에 두 기록을 기기에 백업합니다.',
          ['서버 기록 사용', '이 기기 기록 유지', '취소'],
        );
        if (i === 2) throw Error('복원 취소');
        localStorage.setItem(key + ':conflict', JSON.stringify({ remote, local }));
        if (!i) local = null;
      } else if (local && !local.dirty && local.rev !== revision) local = null;
    } else if (local?.rev) throw Error('기존 서버 기록을 찾지 못했습니다. 로컬 기록 보호 중');
    if (!local && !remote) {
      const g = JSON.parse(localStorage.getItem('bb:3:' + game + ':guest'));
      if (
        g &&
        confirm('게스트 기록을 계정으로 복사할까요?'+
          (ranked?' 이후 이 게임의 계정 기록은 계속 랭킹에서 제외됩니다.':''))
      ) {
        parse(g.raw);
        local = { ...g, rev: -1, practice: true, dirty: true };
      }
    }
  }
  check();
  practice = practice || !!local?.practice;
  let cloudAt = serverStamp || local?.cloudAt || 0;
  let raw = local?.raw ?? remote ?? null,
    capture = () => raw,
    leaving = false,
    busy = null,
    started = false,
    manualAt = 0,
    autoAt = Date.now(),
    error = '',
    last = local?.time || 0;
  const tray = document.createElement('div');
  tray.style.cssText =
    'position:fixed;right:5px;bottom:max(5px,env(safe-area-inset-bottom));z-index:2147483646;display:flex;gap:3px;background:#101a2be8;border:1px solid #ffffff42;border-radius:12px;padding:3px;max-width:96vw';
  const btn = (txt, fn) => {
    let b = document.createElement('button');
    b.textContent = txt;
    b.onclick = fn;
    b.style.cssText =
      'font:bold 12px system-ui;color:white;background:#32445f;border:0;border-radius:8px;cursor:pointer;padding:7px;min-height:30px';
    tray.append(b);
    return b;
  };
  const status = () =>
    error || (guest ? '기기 전용' : busy ? '저장 중' : raw !== ack ? '서버 대기' : '동기화됨');
  function persist(next, force = false) {
    if (only || !next) return;
    if (!force && next === raw && local && local.rev === revision && local.dirty === (!guest && next !== ack))
      return;
    parse(next);
    const prev = localStorage.getItem(key);
    if (
      prev &&
      JSON.parse(prev).raw !== next &&
      (!last || Date.now() - Number(localStorage.getItem(key + ':rotated')) > 60000)
    ) {
      const i = (Number(localStorage.getItem(key + ':slot')) + 1) % 3;
      localStorage.setItem(key + ':slot', i);
      localStorage.setItem(key + ':backup' + i, prev);
      localStorage.setItem(key + ':rotated', Date.now());
    }
    const entry = {
      cloudAt,
      raw: next,
      rev: revision,
      dirty: !guest && next !== ack,
      time: Date.now(),
      practice,
    };
    localStorage.setItem(key, JSON.stringify(entry));
    local = entry;
    raw = next;
    last = entry.time;
  }
  function save() {
    try {
      if (started) persist(capture());
      return true;
    } catch (e) {
      error = '기기 저장 실패';
      return false;
    }
  }
  const pending = JSON.parse(localStorage.getItem(key + ':pending') || '{}');
  let nickname;
  async function submit() {
    if (!f || practice || !Object.keys(pending).length) return;
    check();
    const names = await import('./shared-nickname.js');
    if (!nickname) nickname = await names.sharedName(db, uid);
    if (!names.validName(nickname)) {
      const n = prompt('랭킹 닉네임 (한글·영문·숫자 1~8자)');
      if (!names.validName(n)) throw Error('닉네임 필요');
      nickname = await names.claimName(db, uid, n);
    }
    for (const [board, entry] of Object.entries(pending)) {
      if (game === 'oneline' && entry.fields.score !== parse(ack).cleared) continue;
      const { path, fields } = entry,
        r = f.doc(db, ...path, uid);
      await f.runTransaction(db, async (tx) => {
        check();
        const old = (await tx.get(r)).data();
        check();
        const oldKey = old?.rankKey ?? old?.stage;
        if (!old || fields.rankKey > oldKey || (fields.rankKey === oldKey && (fields.tries || 0) > (old.tries || 0))) {
          const record = { ...fields, nickname, updatedAt: f.serverTimestamp() };
          if (path[0] === 'sweetCrushEndlessRankings') delete record.rankKey;
          tx.set(r, record);
        }
      });
      if (pending[board] === entry) delete pending[board];
      localStorage.setItem(key + ':pending', JSON.stringify(pending));
    }
  }
  function rank(path, fields) {
    if (!f || practice || !Number.isSafeInteger(fields.rankKey)) return false;
    const id = path.join('/'),
      best = key + ':best:' + id;
    const last = Number(localStorage.getItem(best) || -1),
      tries = fields.tries || 0;
    if (last > fields.rankKey || (last === fields.rankKey && Number(localStorage.getItem(best + ':tries') || 0) >= tries))
      return;
    pending[id] = { path, fields };
    localStorage.setItem(key + ':pending', JSON.stringify(pending));
    localStorage.setItem(best, fields.rankKey);
    if (tries) localStorage.setItem(best + ':tries', tries);
    return true;
  }
  function season(board, value, extra, rankKey, more) {
    rank(['seasonRecords', board, 'players'], { value, extra, rankKey, ...more });
  }
  async function flush(reason = 'auto') {
    while (busy) {
      await busy;
      if (reason === 'auto') {
        if (Object.keys(pending).length) queue();
        return;
      }
    }
    if (reason === 'manual' && !guest && Date.now() - manualAt < minute)
      throw Error('수동 저장은 60초 간격입니다.');
    if (!save()) throw Error(error);
    if (guest) return;
    const next = raw;
    autoAt = Date.now();
    busy = (async () => {
      check();
      if (!only && next && ack !== next) {
        let bytes = new TextEncoder().encode(next),
          encoding = 'json';
        if (bytes.length > 6 * 1024 * 1024) throw Error('저장 용량 초과');
        if (bytes.length > 300000 && window.CompressionStream) {
          bytes = await codec(bytes, false);
          encoding = 'gzip';
        }
        if (bytes.length > 921600) throw Error('저장 용량 초과 · JSON 백업 필요');
        await f.runTransaction(db, async (tx) => {
          check();
          const old = (await tx.get(ref)).data();
          check();
          if ((old?.revision || 0) !== revision) throw Error('저장 충돌 · 기기 기록 보존 중');
          tx.set(ref, {
            ...(game === 'oneline' ? { cleared: parse(next).cleared } : {}),
            revision: revision + 1,
            bytes: f.Bytes.fromUint8Array(bytes),
            encoding,
            practice,
            updatedAt: f.serverTimestamp(),
          });
        });
        revision++;
        cloudAt = Date.now();
        ack = next;
        persist(raw, true);
        if (reason === 'manual') manualAt = Date.now();
      }
      await submit();
      error = '';
      autoAt = Date.now();
    })();
    try {
      await busy;
    } catch (e) {
      error = e.message;
      throw e;
    } finally {
      busy = null;
    }
  }
  const sync = (reason) =>
    flush(reason).then(
      () => true,
      (e) => {
        error = e.message;
        return false;
      },
    );
  const manual = async () => {
    if (!only && !capture()) {
      alert('아직 저장할 기록이 없습니다.');
      return false;
    }
    const ok = await sync('manual');
    alert(ok ? '저장 완료' : error);
    return ok;
  };
  async function exit() {
    const i = await ask(
      '홈으로 이동',
      only ? '진행 중인 판은 종료됩니다.' : '다른 기기에서 이어하려면 서버 저장을 완료하세요.',
      only || guest ? ['나가기', '계속하기'] : ['저장 후 나가기', '서버에 저장하지 않고 나가기', '계속하기'],
    );
    if (i === (only || guest ? 1 : 2)) return;
    try {
      opts.hold?.(true);
      opts.settle?.();
      if (!save()) throw Error(error);
      if (!i && !guest && !(await sync('home'))) throw Error(error);
      leaving = true;
      location.href = home;
    } catch (e) {
      opts.hold?.(false);
      alert(e.message + ' · 다시 시도하거나 기기 기록으로 나가세요.');
    }
  }
  async function menu() {
    const i = await ask(
      '저장 관리',
      '기기 ' +
        clock(last) +
        (guest ? '' : ' · 서버 ' + clock(cloudAt)) +
        ' · ' +
        status() +
        '\n' +
        detail +
        (minutes && !guest
          ? '\n다음 자동 저장까지 ' +
            Math.max(0, Math.ceil((autoAt + minutes * minute - Date.now()) / 1000)) +
            '초'
          : ''),
      ['JSON 내보내기', 'JSON 가져오기', '이용 안내', '닫기'],
    );
    if (!i) {
      save();
      const a = document.createElement('a');
      a.href = URL.createObjectURL(
        new Blob([JSON.stringify({ game, uid, raw })], { type: 'application/json' }),
      );
      a.download = game + '.json';
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    }
    if (i === 1) {
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = '.json';
      input.onchange = async () => {
        try {
          const v = JSON.parse(await input.files[0].text());
          if (v.game !== game || v.uid !== uid) throw Error('다른 게임 또는 계정');
          parse(v.raw);
          if (confirm('현재 기록 백업 후 복원할까요? 이후 이 게임의 기록은 계속 랭킹에서 제외됩니다.')) {
            localStorage.setItem(key + ':beforeImport', JSON.stringify(local));
            practice = true;
            persist(v.raw, true);
            leaving = true;
            location.reload();
          }
        } catch (e) {
          alert(e.message);
        }
      };
      input.click();
    }
    if (i === 2)
      await ask(
        '게임 안내',
        detail + '\n' + (guest ? '이 기기에서만 이용 가능' : '기기 변경 전 저장하세요.'),
        ['닫기'],
      );
  }
  function start(get) {
    capture = get || capture;
    started = true;
    if (!only && !save()) throw Error(error);
    if (opts.quiet) return hush();
    tray.dataset.bbTray = '';
    document.body.append(tray);
    for (const link of document.querySelectorAll('a[href="../"],a[href="../index.html"]'))
      link.addEventListener('click', (e) => {
        e.preventDefault();
        exit();
      });
    btn('홈', exit);
    if (!only) {
      btn(guest ? '기기 저장' : '수동 저장', manual);
      const info = btn('저장 정보', menu);
      setInterval(() => {
        info.textContent = status().slice(0, 14) + ' ⋯';
      }, 1000);
      setInterval(() => {
        save();
        if (minutes && !guest && !document.hidden && !error && Date.now() - autoAt >= minutes * minute)
          void sync();
      }, 5000);
    }
    if (ranked && !guest)
      btn('랭킹', () => {
        save();
        window.open('../index.html?ranking=' + encodeURIComponent(game), '_blank', 'noopener');
      });
    window.addEventListener('beforeunload', (e) => {
      if (leaving) return;
      if (
        !save() ||
        busy ||
        (!guest && !only && raw !== ack) ||
        opts.active?.() ||
        Object.keys(pending).length
      ) {
        e.preventDefault();
        e.returnValue = '';
      }
    });
    window.addEventListener('pagehide', () => {
      if (!leaving) save();
    });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden && !leaving) {
        save();
        if (
          opts.exitSync &&
          !guest &&
          !error &&
          raw !== ack &&
          (game === 'oneline' || game === 'sweetcrush' || Date.now() - autoAt >= 5 * minute)
        )
          void sync();
      }
    });
    if (!guest && Object.keys(pending).length && !practice) queue();
  }
  // 단추 없이 게임이 정한 때에만 서버에 올리는 방식. 기기에는 똑같이 5초마다 남긴다
  function hush() {
    setInterval(save, 5000);
    window.addEventListener('beforeunload', (e) => {
      if (save() && !busy) return;
      e.preventDefault();
      e.returnValue = '';
    });
    window.addEventListener('pagehide', save);
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) save();
    });
  }
  let timer;
  function queue(delay = 300000) {
    save();
    if (guest || timer || error) return;
    timer = setTimeout(() => {
      timer = null;
      void sync();
    }, delay);
  }
  return {
    start,
    save,
    manual,
    sync,
    queue,
    rank,
    season,
    exit,
    uid,
    key,
    guest,
    error: () => error,
    initial: raw,
    backup() {
      save();
      if (local) localStorage.setItem(key + ':protected', JSON.stringify(local));
    },
    replace(v) {
      persist(v, true);
      capture = () => v;
      return sync('manual');
    },
  };
}
export async function scripts() {
  for (const old of document.querySelectorAll('script[type="application/x-bombom-game"]')) {
    const s = document.createElement('script');
    if (old.dataset.src) {
      s.src = old.dataset.src;
      await new Promise((ok, no) => {
        s.onload = ok;
        s.onerror = no;
        old.replaceWith(s);
      });
      continue;
    }
    if (old.dataset.parts)
      s.textContent = (
        await Promise.all(
          old.dataset.parts.split(',').map(async (p) => {
            const r = await fetch(p);
            if (!r.ok) throw Error(p);
            return r.text();
          }),
        )
      ).join('');
    else s.textContent = old.textContent;
    old.replaceWith(s);
  }
}
