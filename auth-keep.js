// 로그인 정보를 한 자리(localStorage)에 둔다.
// 게임마다 파이어베이스를 켜는 방식이 달라서, 어떤 게임은 켜지면서 로그인 정보를 IndexedDB로 옮기고 localStorage를 비운다.
// 그러면 열려 있던 다른 탭은 로그아웃된 줄 안다. 여기서는 옮겨진 것인지 정말 로그아웃한 것인지 가려서, 옮겨진 것이면 되돌린다.
const keyOf = (config) => `firebase:authUser:${config.apiKey}:[DEFAULT]`;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
// 파이어베이스가 쓰는 IndexedDB 칸. 없으면 만들지 않고 그냥 둔다
function idb(mode, run) {
  return new Promise((resolve) => {
    let open;
    try {
      open = indexedDB.open('firebaseLocalStorageDb');
    } catch {
      return resolve(null);
    }
    open.onupgradeneeded = () => open.transaction.abort();
    open.onerror = open.onblocked = () => resolve(null);
    open.onsuccess = () => {
      const db = open.result;
      try {
        const tx = db.transaction('firebaseLocalStorage', mode),
          q = run(tx.objectStore('firebaseLocalStorage'));
        tx.oncomplete = () => (db.close(), resolve(q.result ?? null));
        tx.onerror = tx.onabort = () => (db.close(), resolve(null));
      } catch {
        db.close();
        resolve(null);
      }
    };
  });
}
const moved = async (key) => (await idb('readonly', (s) => s.get(key)))?.value ?? null;
const here = (key) => {
  try {
    return JSON.parse(localStorage.getItem(key));
  } catch {
    return null;
  }
};
export const forget = (config) => idb('readwrite', (s) => s.delete(keyOf(config)));
// getAuth 대신 쓴다. IndexedDB에만 있으면 옮기지 않고 베껴 온다(그쪽을 쓰는 게임이 열려 있을 수 있다)
export async function openAuth(a, app, config) {
  const key = keyOf(config);
  if (!here(key)) {
    const user = await moved(key);
    if (user)
      try {
        localStorage.setItem(key, JSON.stringify(user));
      } catch {}
  }
  return a.initializeAuth(app, {
    persistence: [a.browserLocalPersistence, a.inMemoryPersistence],
    popupRedirectResolver: a.browserPopupRedirectResolver,
  });
}
// onAuthStateChanged 대신 쓴다. 잠깐 옮겨진 것은 되돌리고, 정말 로그아웃했을 때만 null을 알린다
export function watchAuth(a, auth, config, tell, fail) {
  const key = keyOf(config);
  let last = null,
    turn = 0;
  return a.onAuthStateChanged(
    auth,
    async (user) => {
      const n = ++turn;
      if (user || !last) {
        last = user;
        return tell(user);
      }
      // 뒤로 간 탭은 타이머가 느려져서 횟수가 아니라 시각으로 끝낸다
      for (const end = Date.now() + 1200; n === turn && Date.now() < end; ) {
        const uid = (here(key) || (await moved(key)))?.uid;
        if (n !== turn) return;
        if (uid === last.uid) {
          await a.updateCurrentUser(auth, last).catch(() => {});
          if (auth.currentUser) return;
        } else if (uid) break;
        await wait(200);
      }
      if (n !== turn) return;
      last = null;
      tell(null);
    },
    fail,
  );
}
