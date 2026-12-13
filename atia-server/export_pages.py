"""Generate a static GitHub Pages client; no original assets or server data included."""
import argparse, json
from pathlib import Path
from urllib.parse import urlsplit
BASE=Path(__file__).resolve().parent

def export(origin, dest):
    u=urlsplit(origin)
    if u.scheme!='https' or not u.hostname or u.username or u.password or u.path not in ('','/') or u.query or u.fragment:
        raise ValueError('Use an HTTPS server origin, e.g. https://game.example.com (no path).')
    origin=f'https://{u.netloc}'
    dest=Path(dest);dest.mkdir(parents=True,exist_ok=True)
    if any(dest.iterdir()):raise ValueError('Choose an empty output directory.')
    index=(BASE/'web/index.html').read_text(encoding='utf-8').replace('src="/assets/','src="./')
    (dest/'index.html').write_text(index,encoding='utf-8')
    for name in ('art.js','world-view.js','map-view.js'):
        (dest/name).write_bytes((BASE/'web'/name).read_bytes())
    client=(BASE/'web/client.js').read_text(encoding='utf-8')
    assert "fetch('/config')" in client and "new URL('/ws',location.href);u.protocol=location.protocol==='https:'?'wss:':'ws:'" in client
    client=client.replace("fetch('/config').then(r=>r.json())", "fetch(new URL('/config',SERVER_ORIGIN)).then(r=>{if(!r.ok)throw Error('서버 설정 불러오기 실패');return r.json()})")
    client=client.replace("for(const j of cfg.classes)","if(cfg.mode!=='firebase')throw Error('공개 클라이언트에는 Firebase 모드 서버가 필요합니다.');for(const j of cfg.classes)",1)
    client=client.replace("new URL('/ws',location.href);u.protocol=location.protocol==='https:'?'wss:':'ws:'","new URL('/ws',SERVER_ORIGIN);u.protocol='wss:'")
    (dest/'client.js').write_text('const SERVER_ORIGIN='+json.dumps(origin)+';\n'+client,encoding='utf-8')
    (dest/'.nojekyll').touch()

if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__);p.add_argument('server_origin');p.add_argument('out');a=p.parse_args();export(a.server_origin,a.out)
