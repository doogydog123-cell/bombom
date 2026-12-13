import asyncio, copy, os, sys
from pathlib import Path
from aiohttp import web, ClientSession, WSServerHandshakeError
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
import engine
class Memory:
    def __init__(self):self.rows={}
    def load(self,u,s):return copy.deepcopy(self.rows.get((u,s)))
    def save(self,u,s,c):self.save_many([(u,s,c)])
    def save_many(self,rows):
        for u,s,c in rows:
            if self.rows.get((u,s),{'rev':0})['rev']!=c['rev']:raise engine.Reject('save_conflict')
        for u,s,c in rows:c['rev']+=1;self.rows[u,s]=copy.deepcopy(c)
def verify(t):
    if t not in ('test-a','test-b'):raise ValueError('mock token')
    return {'uid':t}
async def main():
    origin='https://example.invalid';pages='https://doogydog123-cell.github.io';os.environ.update(ATIA_PUBLIC_ORIGIN=origin,ATIA_ALLOWED_ORIGIN=pages)
    store=Memory();app=engine.make_app('firebase',firebase_config={'projectId':'mock'},test_backend=(store,verify));r=web.AppRunner(app);await r.setup();site=web.TCPSite(r,'127.0.0.1',0);await site.start();base='http://127.0.0.1:'+str(site._server.sockets[0].getsockname()[1]); checks=[]
    def ok(x):checks.append(x);print('PASS',x,flush=True)
    async with ClientSession() as s:
        async with s.get(base+'/healthz') as h: assert (await h.json())['worldEnabled'];ok('health + public world enabled')
        async with s.get(base+'/config',headers={'Origin':pages}) as q:
            c=await q.json();assert c['publicFixtures'] and c['worldTest'] and not c['questPreview'] and q.headers['Access-Control-Allow-Origin']==pages;ok('public config and Pages CORS')
        for path in ['/local-map/tiles.bin','/local-audio/hit.ogg','/data/content_catalog.json']:
            async with s.get(base+path) as q:assert q.status==404
        async with s.post(base+'/guest') as q:assert q.status==404
        ok('raw assets and guest access unavailable')
        for o in [None,'https://evil.invalid']:
            try:await s.ws_connect(base+'/ws',origin=o);raise AssertionError('unexpected origin accepted')
            except WSServerHandshakeError as exc:assert exc.status==403
        ok('missing / hostile Origin blocked')
        async def recv(w,k,p=lambda x:True):
            for _ in range(100):
                d=await w.receive_json(timeout=5)
                if d['type']==k and p(d):return d
            raise AssertionError(k)
        async def join(token,origin,expect='joined'):
            w=await s.ws_connect(base+'/ws',origin=origin);await w.send_json(dict(type='join',token=token,room='world-1',slot=1,job='기사'));d=await recv(w,expect);return w,d
        bad,b=await join('bad',origin,'error');assert b['code']=='invalid_token';await bad.close();ok('mock invalid token rejected')
        a,ja=await join('test-a',origin);b,jb=await join('test-b',pages);sa=await recv(a,'state',lambda d:len(d['players'])==2);assert sa['sourceTiles']==0 and sa['worldSize']==[16384,16384];ok('two authenticated mock accounts on expanded shared world')
        d,err=await join('test-a',origin,'error');assert err['code']=='already_online';await d.close();ok('duplicate UID rejected')
        await a.send_json(dict(type='accept',seq=1));await recv(a,'ack');await recv(a,'state',lambda d:d['personal']['quest']=='active');await recv(b,'state',lambda d:d['personal']['quest']=='none');ok('personal quest isolation')
        await a.send_json(dict(type='move',seq=2,x=1200,y=1304));await recv(a,'ack');await recv(b,'state',lambda d:any(v['id']==ja['you'] and v['x']>1130 for v in d['players']));ok('remote movement synchronization')
        await a.close();await asyncio.sleep(.15);a,j=await join('test-a',origin);assert j['you']==ja['you'];assert (await recv(a,'state'))['personal']['quest']=='active';ok('mid-session reconnect and saved progress')
        await a.close();await b.close()
    await r.cleanup(); print(f'{len(checks)} checks passed (mock verifier/store, NOT live Firebase)')
if __name__=='__main__':asyncio.run(main())
