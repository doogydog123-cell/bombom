"""Actual sockets + persistent test DB, never live Firebase credentials."""
import asyncio, os, sqlite3, sys, tempfile
from pathlib import Path
from aiohttp import web, ClientSession
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
import engine
ORIGIN='https://atia.example.invalid'
class DiskMock(engine.Store):
    def __init__(self,path):
        super().__init__(path);self.db.close();self.db=sqlite3.connect(path,check_same_thread=False);self.available=True
    def readiness(self):
        if not self.available:raise RuntimeError('mock datastore down')
        self.db.execute('SELECT 1').fetchone()
def verify(token):
    if token not in {f'account-{n}' for n in range(8)}:raise ValueError('invalid mock token')
    return {'uid':token}
async def launch(path,available=True):
    store=DiskMock(path);store.available=available
    app=engine.make_app('firebase',firebase_config={'projectId':'mock'},test_backend=(store,verify))
    r=web.AppRunner(app);await r.setup();site=web.TCPSite(r,'127.0.0.1',0);await site.start()
    return r,store,'http://127.0.0.1:'+str(site._server.sockets[0].getsockname()[1])
async def recv(w,kind,p=lambda d:True):
    async with asyncio.timeout(8):
        while True:
            d=await w.receive_json();
            if d['type']==kind and p(d):return d
async def join(s,url,n,room='world-1',slot=1,expected='joined'):
    w=await s.ws_connect(url+'/ws',origin=ORIGIN);await w.send_json(dict(type='join',token=f'account-{n}',room=room,slot=slot,job='기사'))
    d=await recv(w,expected);return w,d
async def main():
    os.environ.update(ATIA_PUBLIC_ORIGIN=ORIGIN,ATIA_ALLOWED_ORIGIN='https://doogydog123-cell.github.io')
    checks=[]
    def ok(n):checks.append(n);print('PASS',n,flush=True)
    with tempfile.TemporaryDirectory() as tmp:
        path=Path(tmp)/'test.sqlite3'
        r,store,url=await launch(path)
        try:
            async with ClientSession() as s:
                async with s.get(url+'/readyz') as q:assert q.status==200 and (await q.json())['status']=='ready'
                ok('readiness successful with mock datastore')
                pairs=[await join(s,url,n) for n in range(6)]
                players=[w for w,d in pairs]; ids=[d['you'] for w,d in pairs]
                for w in players:
                    state=await recv(w,'state',lambda d:len(d['players'])==6);assert {p['id'] for p in state['players']}==set(ids)
                ok('6 distinct accounts share identical channel membership')
                full,d=await join(s,url,6,expected='error');assert d['code']=='channel_full';await full.close();ok('7th account rejected from full channel')
                other,od=await join(s,url,6,'world-2');state=await recv(other,'state');assert {p['id'] for p in state['players']}=={od['you']};ok('second channel isolated')
                a=players[0];await a.send_json(dict(type='accept',seq=1));await recv(a,'ack',lambda d:d['seq']==1);await recv(a,'state',lambda d:d['personal']['quest']=='active')
                for w in players[1:]:assert (await recv(w,'state'))['personal']['quest']=='none'
                ok('quest personal across all six clients')
                await a.close();await recv(players[1],'state',lambda d:any(p['id']==ids[0] and not p['online'] for p in d['players']))
                full,d=await join(s,url,7,expected='error');assert d['code']=='channel_full';await full.close();ok('grace period reserves disconnected player slot')
                a,d=await join(s,url,0);assert d['you']==ids[0];players[0]=a;assert (await recv(a,'state'))['personal']['quest']=='active';ok('rejoin same identity and quest')
                await a.send_json(dict(type='move',seq=1,x=1200,y=1304));await recv(a,'ack',lambda d:d['seq']==1)
                state=await recv(players[5],'state',lambda d:any(p['id']==ids[0] and p['x']>1150 for p in d['players']));assert state['worldSize']==[16384,16384];ok('movement received by sixth client')
                await a.send_json(dict(type='accept',seq=1));err=await recv(a,'error');assert err['code']=='stale_sequence';ok('replayed sequence rejected')
                for w in players+[other]:await w.close()
        finally:await r.cleanup();store.db.close()
        r,store,url=await launch(path,False)
        try:
            async with ClientSession() as s:
                async with s.get(url+'/readyz') as q:assert q.status==503 and (await q.json())['status']=='not_ready'
                async with s.get(url+'/healthz') as q:assert q.status==200
                ok('readiness failure is distinct from process health')
                a,d=await join(s,url,0);state=await recv(a,'state');assert state['personal']['quest']=='active' and state['personal']['x']>1150;ok('persistent quest and position after restart')
                await a.close();await asyncio.sleep(.15)
                # A different account can select the same slot without seeing first account's quest.
                b,d=await join(s,url,1);assert (await recv(b,'state'))['personal']['quest']=='none';await b.close();ok('persistent account separation')
        finally:await r.cleanup();store.db.close()
    print(f'{len(checks)} checks passed (mock verifier, SQLite persistence)')
if __name__=='__main__':asyncio.run(main())
