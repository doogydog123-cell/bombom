/* 랭킹과 서버 저장 연결부. 게임은 아래 네 가지만 부릅니다.
   ready        : 연결됐는가 (false면 이 기기 기록만 표시)
   submit(rec)  : 내 기록 올리기. rec = {id, nick, stars, score, floor, rebirth, ver}
   list(n)      : 상위 n명. [{nick, stars, score, floor, rebirth, me}] 를 돌려줌
   save(code), load() : 선택. 로그인한 사용자의 세이브 코드를 서버에 두고 싶을 때만 추가
   부르는 때는 저장 버튼, 홈 버튼, 층을 깬 직후 한 번뿐입니다.
   rec.id 는 이 기기의 비밀번호 역할을 합니다. list 결과에 다른 사람의 id를 넣지 마세요. */
(() => {
  const url = (window.WIPEOUT_CONFIG || {}).rankUrl || '';
  const idOf = () => { try { return JSON.parse(localStorage.getItem('wipeout_me')).id; } catch (e) { return ''; } };
  async function call(body) {
    const stop = new AbortController(), t = setTimeout(() => stop.abort(), 8000);
    try {
      /* text/plain 이라야 앱스 스크립트에서 CORS 사전 요청이 생기지 않습니다 */
      const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(body), signal: stop.signal });
      if (!r.ok) throw new Error('http ' + r.status);
      const j = await r.json();
      if (!j.ok) throw new Error(j.error || 'refused');
      return j;
    } finally { clearTimeout(t); }
  }
  window.WIPEOUT_ONLINE = {
    ready: !!url,
    submit: rec => call({ action: 'submit', rec }),
    list: n => call({ action: 'list', n, id: idOf() }).then(j => j.rows)
  };
})();
