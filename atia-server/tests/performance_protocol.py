"""Delta correctness and payload measurement on actual local sockets; no Firebase credentials."""
import asyncio,sys,os,json
from pathlib import Path
from aiohttp import web,ClientSession
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
import engine
from public_protocol import Memory,verify
async def main():
    origin='https://example.invalid';os.environ['ATIA_PUBLIC_ORIGIN']=origin
    app=engine.make_app('firebase',firebase_config={'projectId':'mock'},test_backend=(Memory(),verify));r=web.AppRunner(app);await r.setup();site=web.TCPSite(r,'127.0.0.1',0);await site.start();base='http://127.0.0.1:'+str(site._server.sockets[0].getsockname()[1]);checks=[]
    def ok(n):checks.append(n);print('PASS',n,flush=True)
    def merge(state,d):
        state.update(d['changes'],tick=d['tick'])
        for k,v in d['lists'].items():
            a={x['id']:x for x in state[k]}
            for i in v['remove']:a.pop(i,None)
            for x in v['put']:a[x['id']]=x
            state[k]=list(a.values())
    try:
        async with ClientSession() as s:
            w=await s.ws_connect(base+'/ws',origin=origin);await w.send_json(dict(type='join',token='test-a',room='world-1',slot=1,job='기사',compact=True))
            async def receive(kind):
                while True:
                    msg=await w.receive(timeout=4);d=json.loads(msg.data)
                    if d['type']==kind:return d,len(msg.data.encode())
            await receive('joined');state,full=await receive('state');assert state['worldSize']==[16384,16384] and state['perf']['intervalMs']==100;ok('full initial state and interval')
            b,small=await receive('delta');assert b['baseTick']==state['tick'] and 'walls' not in b['changes'] and 'shop' not in b['changes'];merge(state,b);ok('compact static data omitted and base tick matches')
            await w.send_json(dict(type='move',seq=1,x=1300,y=1304));await w.send_json(dict(type='ping'))
            moved=False;pong=False;received=[];baseline=[]
            for _ in range(25):
                msg=await w.receive(timeout=4);d=json.loads(msg.data)
                if d['type']=='pong':pong=True
                if d['type']=='delta':
                    assert d['baseTick']==state['tick'];merge(state,d);received.append(len(msg.data.encode()));baseline.append(len(json.dumps(state,ensure_ascii=False,separators=(',',':')).encode()));moved=state['players'][0]['x']>1150
                if moved and pong and len(received)>=10:break
            assert moved and pong and len(received)>=10;ok('movement reconstructs and ping replies')
            assert sum(received)<sum(baseline)*.5;ok('delta bytes below half of equivalent full packets')
            print('initial full bytes',full,'first delta bytes',small,'movement total delta/full bytes',sum(received),sum(baseline),flush=True)
            await w.close();await asyncio.sleep(.15);w=await s.ws_connect(base+'/ws',origin=origin);await w.send_json(dict(type='join',token='test-a',room='world-1',slot=1,job='기사',compact=True));await receive('joined');new,_=await receive('state');d,_=await receive('delta');assert d['baseTick']==new['tick'] and new['players'][0]['x']>1150;ok('reconnect receives full baseline');await w.close()
    finally:await r.cleanup()
    print(len(checks),'checks passed')
if __name__=='__main__':asyncio.run(main())
