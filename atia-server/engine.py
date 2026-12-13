import asyncio, json, math, os, secrets, sqlite3, time, uuid, copy, hashlib
from pathlib import Path
from aiohttp import web, WSMsgType
import world, growth, skills
BASE=Path(__file__).resolve().parent
CAT=json.loads((BASE/'data/content_catalog.json').read_text(encoding='utf-8'))
ITEMS=growth.catalog(CAT)
PUBLIC_FIXTURES=CAT.get("public_fixtures") is True
VERSION="0.2.2"
CLASSES=[x['class_label'] for x in CAT['class_skill_candidates']]
# All combat numbers are isolated synthetic fixtures, NOT recovered original values.
W,H=960,560
CAP=6; TICK=.10; GRACE=30; ATTACK_RANGE=120; SPEED=170
class Reject(Exception): pass

def fresh(job):
    return dict(job=job,x=90.,y=280.,xp=0,gold=0,inventory={},quest='none',kills=0,boss=False,party=False,rev=0)
class Store:
    def __init__(self,path):
        self.db=sqlite3.connect(path)
        self.db.execute('CREATE TABLE IF NOT EXISTS characters(uid TEXT, slot INTEGER, body TEXT, PRIMARY KEY(uid,slot))')
        self.db.execute('CREATE TABLE IF NOT EXISTS guests(hash TEXT PRIMARY KEY, uid TEXT NOT NULL)')
    def issue_guest(self):
        token=secrets.token_urlsafe(32); uid='guest-'+uuid.uuid4().hex
        with self.db: self.db.execute('INSERT INTO guests VALUES(?,?)',(hashlib.sha256(token.encode()).hexdigest(),uid))
        return token
    def guest_uid(self,token):
        r=self.db.execute('SELECT uid FROM guests WHERE hash=?',(hashlib.sha256(token.encode()).hexdigest(),)).fetchone(); return r[0] if r else None
    def load(self,uid,slot):
        r=self.db.execute('SELECT body FROM characters WHERE uid=? AND slot=?',(uid,slot)).fetchone(); return json.loads(r[0]) if r else None
    def save(self,uid,slot,c): self.save_many([(uid,slot,c)])
    def save_many(self,rows):
        staged=[]
        with self.db:
            for uid,slot,c in rows:
                old=self.load(uid,slot); rev=old['rev'] if old else 0
                if rev!=c['rev']: raise Reject('save_conflict')
                n=copy.deepcopy(c); n['rev']+=1; staged.append((uid,slot,c,n))
            for uid,slot,c,n in staged:
                self.db.execute('INSERT INTO characters VALUES(?,?,?) ON CONFLICT(uid,slot) DO UPDATE SET body=excluded.body',(uid,slot,json.dumps(n,ensure_ascii=False)))
        for uid,slot,c,n in staged: c['rev']=n['rev']
class CloudStore:
    def __init__(self,db): self.db=db
    def ref(self,uid,slot): return self.db.collection('atiaEngineUsers').document(uid).collection('characters').document(str(slot))
    def load(self,uid,slot):
        d=self.ref(uid,slot).get(); return d.to_dict() if d.exists else None
    def readiness(self):
        # Read-only probe; missing sentinel is acceptable. Never write or expose credentials.
        self.db.collection("atiaEngineHealth").document("readiness").get(timeout=4)
    def save(self,uid,slot,c): self.save_many([(uid,slot,c)])
    def save_many(self,rows):
        from firebase_admin import firestore
        staged=[]
        for uid,slot,c in rows:
            n=copy.deepcopy(c); n['rev']+=1; staged.append((self.ref(uid,slot),c,n))
        @firestore.transactional
        def commit(tx):
            for ref,c,n in staged:
                d=ref.get(transaction=tx); rev=d.to_dict()['rev'] if d.exists else 0
                if rev!=c['rev']: raise Reject('save_conflict')
            for ref,c,n in staged: tx.set(ref,n)
        commit(self.db.transaction())
        for ref,c,n in staged: c['rev']=n['rev']
class Player:
    def __init__(self,uid,slot,c,room):
        self.uid,self.slot,self.c,self.room=uid,slot,c,room
        self.storage_uid=uid+":world-test" if room.world else uid
        if room.world: growth.migrate(c)
        self.path=[]; self.path_goal=None; self.mp=100.; self.skill_until=0.; self.skill_serial=0; self.e_until=0.; self.guard_until=0.; self.potion_until=0.
        self.id=uuid.uuid4().hex[:10]; self.ws=None; self.target=None; self.attack_target=None; self.last_attack=-100.; self.until=0; self.last_seq=0; self.hp=100; self.respawn=0; self.attack_serial=0; self.attack_point=None; self.compact=False; self.last_snapshot=None; self.snapshot_ready=False
    def build(self):
        return growth.view(self.c,ITEMS) if self.room.world else dict(attack=20,spell=30,defense=0,maxHp=100,maxMp=100)
    def public(self): return dict(maxHp=self.build()['maxHp'],maxMp=self.build()['maxMp'],id=self.id,job=self.c['job'],x=round(self.c['x'],2),y=round(self.c['y'],2),online=self.ws is not None,hp=self.hp,attackTarget=self.attack_target,attackSerial=self.attack_serial,attackPoint=self.attack_point,mp=round(self.mp,1),skillSerial=self.skill_serial)
class Room:
    def __init__(self,name):
        self.name=name; self.players={}; self.drops={}; self.tick=0
        self.world=name.startswith("world-"); self.offset=world.OFFSET if self.world else 0
        self.npc=(90+self.offset,280+self.offset)
        self.monsters={k:dict(id=k,name=n,x=x+self.offset,y=y+self.offset,hp=h,maxHp=h,respawn=0,boss=b,hitSerial=0,lastDamage=0,last_hit=0,homeX=x+self.offset,homeY=y+self.offset,ai='idle') for k,n,x,y,h,b in [('m1','훈련 늑대',330,250,60,False),('m2','훈련 늑대',480,360,60,False),('b1','훈련 우두머리',760,280,120,True)]}
        if self.world:
            for k,n,x,y,h,b in world.EXTRA_MONSTERS:
                self.monsters[k]=dict(id=k,name=n,x=x,y=y,hp=h,maxHp=h,respawn=0,boss=b,hitSerial=0,lastDamage=0,last_hit=0,homeX=x,homeY=y,ai='idle')
    def snapshot(self,p):
        return dict(type='state',room=self.name,world=self.world,worldSize=[world.SIZE,world.SIZE] if self.world else [W,H],npc=list(self.npc),walls=world.WALLS if self.world else [],regions=world.REGIONS if self.world else [],tileSize=world.TILE_SIZE,sourceTiles=0 if PUBLIC_FIXTURES else world.SOURCE_TILES,skillReady=max(0,round(p.skill_until-time.monotonic(),2)),extraSkill=skills.E[p.c['job']] if self.world else None,extraReady=max(0,round(p.e_until-time.monotonic(),2)),guardReady=max(0,round(p.guard_until-time.monotonic(),2)),shop=growth.shop(p.c['job'],ITEMS) if self.world else [],potionReady=max(0,round(p.potion_until-time.monotonic(),2)),tick=self.tick,you=p.id,players=[v.public() for v in self.players.values()],monsters=[{k:v for k,v in m.items() if k not in ('last_hit','homeX','homeY','respawn','route_path','route_goal','route_at')} for m in self.monsters.values()],drops=[dict(id=d['id'],x=d['x'],y=d['y'],name=d['name'],mine=d['owner']==p.id) for d in self.drops.values()],personal=copy.deepcopy(p.c),growth=p.build() if self.world else None)
class Engine:
    def __init__(self,store,mode='local',verify=None): self.store=store; self.mode=mode; self.verify=verify; self.rooms={}; self.active={}; self.tokens={}; self.lock=asyncio.Lock(); self.task=None; self.stopping=False; self.world_enabled=mode=='local' or PUBLIC_FIXTURES; self.last_tick_ms=0.; self.last_save_ms=0.
    async def save(self,p):
        start=time.monotonic()
        try:
            if self.mode=='firebase': await asyncio.to_thread(self.store.save,p.storage_uid,p.slot,p.c)
            else: self.store.save(p.storage_uid,p.slot,p.c)
        finally: self.last_save_ms=round((time.monotonic()-start)*1000,1)
    def packet(self,p,full=False):
        snap=p.room.snapshot(p)
        snap['perf']={'tickMs':self.last_tick_ms,'saveMs':self.last_save_ms,'intervalMs':round(TICK*1000)}
        if not p.compact:return snap
        prev=p.last_snapshot
        p.last_snapshot=copy.deepcopy(snap)
        if full or prev is None:return snap
        changes={k:v for k,v in snap.items() if k not in ('type','tick') and prev.get(k)!=v}
        lists={}
        for key in ('players','monsters','drops'):
            if key not in changes:continue
            before={v['id']:v for v in prev[key]}; after={v['id']:v for v in snap[key]}
            lists[key]={'put':[v for k,v in after.items() if before.get(k)!=v],'remove':[k for k in before if k not in after]}
            del changes[key]
        return dict(type='delta',baseTick=prev['tick'],tick=snap['tick'],changes=changes,lists=lists)
    async def load(self,uid,slot): return await asyncio.to_thread(self.store.load,uid,slot) if self.mode=='firebase' else self.store.load(uid,slot)
    async def auth(self,t):
        if not isinstance(t,str) or len(t)>8192: raise Reject('invalid_token')
        if self.mode=='local':
            uid=self.store.guest_uid(t)
            if not uid: raise Reject('invalid_token')
            return uid
        try: return (await asyncio.to_thread(self.verify,t))['uid']
        except Exception: raise Reject('invalid_token')
    async def join(self,uid,msg,ws):
        room=msg.get('room','channel-1'); slot=msg.get('slot',1); job=msg.get('job')
        if room not in (('channel-1','channel-2','channel-3','world-1','world-2','world-3') if self.world_enabled else ('channel-1','channel-2','channel-3')) or type(slot)!=int or not 1<=slot<=3 or job not in CLASSES: raise Reject('invalid_join')
        async with self.lock:
            now=time.monotonic(); p=self.active.get(uid)
            if p:
                if p.ws is not None: raise Reject('already_online')
                if p.room.name!=room or p.slot!=slot: raise Reject('reconnect_original_slot')
                if p.until<=now: raise Reject('reconnect_expired_retry')
                p.ws=ws; p.until=0; p.last_seq=0; p.snapshot_ready=False; return p
            r=self.rooms.get(room)
            if r is None:r=Room(room);self.rooms[room]=r
            if len(r.players)>=CAP: raise Reject('channel_full')
            c=await self.load(uid+":world-test" if r.world else uid,slot)
            if c is None:
                c=fresh(job)
                if r.world:c.update(x=float(r.npc[0]),y=float(r.npc[1]))
            if r.world and not world.valid(c["x"],c["y"]):c.update(x=float(r.npc[0]),y=float(r.npc[1]))
            p=Player(uid,slot,c,r); await self.save(p); p.ws=ws; r.players[p.id]=p; self.active[uid]=p; return p
    async def disconnect(self,p,ws,leave=False):
        async with self.lock:
            if p.ws is not ws: return
            p.ws=None; p.target=None; p.attack_target=None; p.path=[]; p.path_goal=None; p.until=time.monotonic()+(0 if leave else GRACE)
            try: await self.save(p)
            except Exception: pass # periodic cleanup retries; never admit same UID while retained
    @staticmethod
    def distance(p,x,y): return math.hypot(p.c['x']-x,p.c['y']-y)
    def plan(self,p,x,y):
        if not p.room.world:return True
        path=world.route((p.c["x"],p.c["y"]),(x,y))
        if path is None:return False
        p.path=path;p.path_goal=(x,y);return True
    def los(self,p,m):
        return not p.room.world or world.clear((p.c["x"],p.c["y"]),(m["x"],m["y"]))
    async def change(self,p,fn):
        old=copy.deepcopy(p.c)
        try: fn(); await self.save(p)
        except Exception: p.c=old; raise
    async def command(self,p,m):
        async with self.lock:
            seq=m.get('seq'); t=m.get('type'); now=time.monotonic(); r=p.room
            if type(seq)!=int or seq<=p.last_seq or seq>2**53-1: raise Reject('stale_sequence')
            p.last_seq=seq
            if p.hp<=0 and t not in ('leave','stop'): raise Reject('dead')
            if t=='move':
                x,y=m.get('x'),m.get('y')
                if type(x) not in (float,int) or type(y) not in (float,int) or not math.isfinite(x) or not math.isfinite(y) or not (20<=x<=(world.SIZE if r.world else W)-20 and 20<=y<=(world.SIZE if r.world else H)-20): raise Reject('invalid_target')
                if not self.plan(p,x,y):raise Reject("blocked_target")
                p.target=(x,y); p.attack_target=None
            elif t=='accept':
                if self.distance(p,*r.npc)>100 or p.c['quest']!='none': raise Reject('quest_not_available')
                await self.change(p,lambda:p.c.update(quest='active'))
            elif t=='report':
                if self.distance(p,*r.npc)>100 or p.c['quest']!='active' or p.c['kills']<2: raise Reject('quest_not_ready')
                await self.change(p,lambda:p.c.update(quest='complete',gold=p.c['gold']+25))
            elif t in ('claim_kit','equip','unequip','allocate'):
                if not r.world:raise Reject('world_only')
                g=p.c['growth']
                if t=='claim_kit':
                    if self.distance(p,*r.npc)>100:raise Reject('out_of_range')
                    if g['kit']:raise Reject('kit_claimed')
                    await self.change(p,lambda:g.update(kit=True,owned=list(dict.fromkeys(g['owned']+[str(i) for i in growth.KITS[p.c['job']]]))))
                elif t=='equip':
                    i=m.get('id')
                    if not isinstance(i,str) or i not in g['owned'] or i not in ITEMS:raise Reject('not_owned')
                    await self.change(p,lambda:g['equipped'].update({ITEMS[i]['slot']:i}))
                elif t=='unequip':
                    slot=m.get('slot')
                    if not isinstance(slot,str) or slot not in g['equipped']:raise Reject('invalid_equipment')
                    await self.change(p,lambda:g['equipped'].pop(slot))
                else:
                    stat=m.get('stat')
                    if stat not in growth.STATS:raise Reject('invalid_stat')
                    if p.build()['points']<=0:raise Reject('no_stat_points')
                    await self.change(p,lambda:g['stats'].__setitem__(stat,g['stats'][stat]+1))
                p.hp=min(p.hp,p.build()['maxHp']);p.mp=min(p.mp,p.build()['maxMp'])
            elif t=='buy_potion':
                if not r.world:raise Reject('world_only')
                if self.distance(p,*r.npc)>100 or not world.clear((p.c['x'],p.c['y']),r.npc):raise Reject('out_of_range')
                if p.c['gold']<10:raise Reject('no_gold')
                if sum(p.c['inventory'].values())>=20:raise Reject('bag_full')
                def purchase_potion():
                    p.c['gold']-=10
                    p.c['inventory']['빨간물약']=p.c['inventory'].get('빨간물약',0)+1
                await self.change(p,purchase_potion)
            elif t=='use_potion':
                if not r.world:raise Reject('world_only')
                if now<p.potion_until:raise Reject('cooldown')
                if p.hp>=p.build()['maxHp']:raise Reject('full_health')
                if p.c['inventory'].get('빨간물약',0)<=0:raise Reject('no_potion')
                def consume_potion():
                    n=p.c['inventory']['빨간물약']-1
                    if n:p.c['inventory']['빨간물약']=n
                    else:del p.c['inventory']['빨간물약']
                await self.change(p,consume_potion)
                p.hp=min(p.build()['maxHp'],p.hp+40);p.potion_until=now+4
            elif t=='buy':
                if not r.world:raise Reject('world_only')
                if self.distance(p,*r.npc)>100 or not world.clear((p.c['x'],p.c['y']),r.npc):raise Reject('out_of_range')
                i=m.get('id'); offer=next((v for v in growth.shop(p.c['job'],ITEMS) if v['id']==i),None)
                if not offer:raise Reject('invalid_offer')
                g=p.c['growth']
                if i in g['owned']:raise Reject('already_owned')
                if p.c['gold']<offer['price']:raise Reject('no_gold')
                def buy():
                    p.c['gold']-=offer['price'];g['owned'].append(i)
                await self.change(p,buy)
            elif t=='talk':
                if self.distance(p,*r.npc)>100:raise Reject('out_of_range')
                return dict(type='dialog',npc='훈련 NPC',quest=p.c['quest'],kills=p.c['kills'])
            elif t=='skill':
                if not r.world:raise Reject('world_only')
                if m.get('key')=='E':
                    spec=skills.E[p.c['job']]
                    if now<p.e_until:raise Reject('cooldown')
                    if p.mp<spec['mana']:raise Reject('no_mana')
                    if spec['kind']=='guard':p.guard_until=now+spec['duration']
                    elif spec['kind']=='heal':
                        targets=[v for v in r.players.values() if v.ws is not None and v.hp>0 and v.hp<v.build()['maxHp'] and (v is p or (p.c['party'] and v.c['party'] and self.distance(p,v.c['x'],v.c['y'])<=spec['range'] and self.los(p,v.c))) ]
                        if not targets:raise Reject('full_health')
                        for v in targets:v.hp=min(v.build()['maxHp'],v.hp+spec['base']+p.c['growth']['stats']['INT'])
                    else:
                        mid=m.get('id'); monster=r.monsters.get(mid) if isinstance(mid,str) else None
                        if not monster or monster['hp']<=0:raise Reject('invalid_monster')
                        if self.distance(p,monster['x'],monster['y'])>spec['range'] or not self.los(p,monster):raise Reject('out_of_range')
                        await self.hit(p,monster,now,damage=spec['base']+p.build()[spec['stat']]//2)
                    p.mp-=spec['mana'];p.e_until=now+spec['cooldown'];p.skill_serial+=1
                    return
                if m.get('key')!='Q':raise Reject('invalid_skill')
                if now<p.skill_until:raise Reject('cooldown')
                if p.mp<10:raise Reject('no_mana')
                mid=m.get('id'); monster=r.monsters.get(mid) if isinstance(mid,str) else None
                if p.c['job']=='사제':
                    if p.hp>=p.build()['maxHp']:raise Reject('full_health')
                    p.hp=min(p.build()['maxHp'],p.hp+25+p.c['growth']['stats']['INT'])
                else:
                    if not monster or monster['hp']<=0:raise Reject('invalid_monster')
                    if self.distance(p,monster['x'],monster['y'])>180 or not self.los(p,monster):raise Reject('out_of_range')
                    await self.hit(p,monster,now,damage=p.build()['spell'])
                p.mp-=10;p.skill_until=now+3;p.skill_serial+=1
            elif t=='party':
                if type(m.get('enabled'))!=bool: raise Reject('invalid_party')
                await self.change(p,lambda:p.c.update(party=m['enabled']))
            elif t in ('attack','attack_order'):
                mid=m.get('id'); monster=r.monsters.get(mid) if isinstance(mid,str) else None
                if not monster or monster['hp']<=0: raise Reject('invalid_monster')
                if t=='attack_order':
                    p.attack_target=mid; p.target=None; p.path=[];p.path_goal=None
                else:
                    if self.distance(p,monster['x'],monster['y'])>ATTACK_RANGE or not self.los(p,monster): raise Reject('out_of_range')
                    if now-p.last_attack<.45: raise Reject('cooldown')
                    await self.hit(p,monster,now)
            elif t=='stop':
                p.target=None; p.attack_target=None;p.path=[];p.path_goal=None
            elif t=='pickup':
                did=m.get('id'); d=r.drops.get(did) if isinstance(did,str) else None
                if not d or d['expires']<=now: raise Reject('no_drop')
                if d['owner']!=p.id: raise Reject('not_owner')
                if self.distance(p,d['x'],d['y'])>90 or not self.los(p,d): raise Reject('out_of_range')
                if sum(p.c['inventory'].values())>=20: raise Reject('bag_full')
                def grant(): p.c['inventory'][d['name']]=p.c['inventory'].get(d['name'],0)+1
                await self.change(p,grant); del r.drops[did]
            elif t=='leave': return 'leave'
            else: raise Reject('unknown_command')
    async def hit(self,p,monster,now,damage=None):
        if damage is None:damage=p.build()['attack']
        r=p.room
        actual=min(monster['hp'],damage)
        if monster['hp']>damage:
            p.last_attack=now; monster['hp']-=damage; monster['hitSerial']+=1
        else:
            recipients=[v for v in r.players.values() if v.ws is not None and (v is p or (p.c['party'] and v.c['party'] and self.distance(v,monster['x'],monster['y'])<=180))]
            boss_players=[v for v in r.players.values() if monster['boss'] and v.ws is not None and v.c['quest']=='active' and v.c['x']>=640+r.offset and (not r.world or (v.c['x']<=r.offset+900 and r.offset+150<=v.c['y']<=r.offset+430)) and not v.c['boss']]
            affected=set(recipients+boss_players); old={v:copy.deepcopy(v.c) for v in affected}
            try:
                for v in recipients:
                    v.c['xp']+=10
                    if v.c['quest']=='active' and not monster['boss']: v.c['kills']=min(2,v.c['kills']+1)
                for v in boss_players: v.c['boss']=True
                rows=[(v.storage_uid,v.slot,v.c) for v in affected]
                started=time.monotonic()
                try:
                    if self.mode=='firebase': await asyncio.to_thread(self.store.save_many,rows)
                    else: self.store.save_many(rows)
                finally: self.last_save_ms=round((time.monotonic()-started)*1000,1)
            except Exception:
                for v,c in old.items(): v.c=c
                raise
            p.last_attack=now; monster['hp']=0; monster['hitSerial']+=1; monster['respawn']=now+8
            d=dict(id=uuid.uuid4().hex,x=monster['x'],y=monster['y'],name='훈련 조각',owner=p.id,expires=now+60); r.drops[d['id']]=d
        monster['lastDamage']=actual
        p.attack_serial+=1; p.attack_point=[monster['x'],monster['y']]
        if monster['hp']==0:
            for v in r.players.values():
                if v.attack_target==monster['id']: v.attack_target=None; v.target=None;v.path=[];v.path_goal=None
    async def tick(self):
        last=time.monotonic(); deadline=last+TICK
        while not self.stopping:
            await asyncio.sleep(max(0,deadline-time.monotonic())); now=time.monotonic()
            dt=min(.20,max(0,now-last)); last=now; deadline=max(deadline+TICK,now+TICK*.25)
            started=now
            sends=[]
            async with self.lock:
                for r in self.rooms.values():
                    if not r.players: continue
                    r.tick+=1
                    for p in list(r.players.values()):
                        if p.ws is None and p.until<=now:
                            try: await self.save(p)
                            except Exception: continue
                            del r.players[p.id]; self.active.pop(p.uid,None); continue
                        if p.ws is None: continue
                        if p.hp<=0 and now>=p.respawn: p.hp=p.build()['maxHp']; p.mp=p.build()['maxMp']; p.c.update(x=float(r.npc[0]),y=float(r.npc[1])); p.target=None; p.attack_target=None;p.path=[];p.path_goal=None
                        if p.hp>0:p.mp=min(p.build()['maxMp'],p.mp+dt*2)
                        if p.attack_target and p.hp>0:
                            m=r.monsters.get(p.attack_target)
                            if not m or m['hp']<=0: p.attack_target=None; p.target=None
                            elif self.distance(p,m['x'],m['y'])>ATTACK_RANGE or not self.los(p,m):
                                goal=(m['x'],m['y'])
                                if not r.world or p.path_goal is None or math.dist(p.path_goal,goal)>24 or not p.path:
                                    if self.plan(p,*goal):p.target=goal
                                    else:p.target=None;p.attack_target=None;p.path=[];p.path_goal=None
                            else:
                                p.target=None;p.path=[];p.path_goal=None
                                if now-p.last_attack>=.45:
                                    try: await self.hit(p,m,now)
                                    except Exception:
                                        p.attack_target=None; p.target=None
                                        # Stop this order on persistence failure; do not crash the world.
                        if p.target and p.hp>0:
                            x,y=p.target; dist=self.distance(p,x,y); step=SPEED*dt
                            if r.world:
                                nx,ny=world.step((p.c["x"],p.c["y"]),p.path,step);p.c.update(x=nx,y=ny)
                                if not p.path:p.target=None;p.path_goal=None
                            elif dist<=step: p.c.update(x=x,y=y); p.target=None
                            else: p.c['x']+=(x-p.c['x'])*step/dist; p.c['y']+=(y-p.c['y'])*step/dist
                    if not any(p.ws is not None for p in r.players.values()): continue
                    live=[p for p in r.players.values() if p.ws is not None and p.hp>0]
                    for m in r.monsters.values():
                        if m['hp']==0 and now>=m['respawn']: m.update(hp=m['maxHp'],respawn=0,x=m['homeX'],y=m['homeY'],ai='idle',route_path=[],route_goal=None,route_at=0)
                        if m['hp']<=0: continue
                        if r.world:
                            home=(m['homeX'],m['homeY']); pos=(m['x'],m['y'])
                            candidates=[p for p in live if self.distance(p,*pos)<=200 and self.distance(p,*home)<=320]
                            target=min(candidates,key=lambda p:self.distance(p,*pos),default=None)
                            if math.dist(pos,home)>340 or m['ai']=='return':target=None
                            if target and self.distance(target,*pos)<=46 and self.los(target,m):m['ai']='attack'
                            else:
                                goal=(target.c['x'],target.c['y']) if target else home
                                m['ai']='chase' if target else ('return' if math.dist(pos,home)>1 else 'idle')
                                if m['ai']!='idle':
                                    # Reuse a route until the destination changes materially.
                                    path=m.get('route_path',[]); old_goal=m.get('route_goal')
                                    if not path or old_goal is None or math.dist(old_goal,goal)>24 or now>=m.get('route_at',0):
                                        path=world.route(pos,goal) or []; m.update(route_path=path,route_goal=goal,route_at=now+.35)
                                    if path:m['x'],m['y']=world.step(pos,path,75*dt)
                                    if not target and math.dist((m['x'],m['y']),home)<=1:m.update(ai='idle',hp=m['maxHp'])
                        nearby=[p for p in live if p.hp>0 and self.distance(p,m['x'],m['y'])<=55 and self.los(p,m) and (not r.world or m['ai']!='return')]
                        if nearby and now-m['last_hit']>=1.3:
                            v=min(nearby,key=lambda p:self.distance(p,m['x'],m['y'])); m['last_hit']=now; v.hp=max(0,v.hp-max(1,(5-v.build()['defense']//5)//(2 if now<v.guard_until else 1)))
                            if not v.hp: v.guard_until=0; v.respawn=now+3; v.target=None; v.attack_target=None;v.path=[];v.path_goal=None
                    for k,d in list(r.drops.items()):
                        if now>=d['expires']: del r.drops[k]
                    for p in r.players.values():
                        if p.ws is not None and p.snapshot_ready: sends.append((p.ws,self.packet(p)))
            self.last_tick_ms=round((time.monotonic()-started)*1000,1)
            # bounded send; no slow client can hold simulation lock
            async def push(ws,payload):
                try: await asyncio.wait_for(ws.send_json(payload,dumps=lambda v:json.dumps(v,ensure_ascii=False,separators=(',',':'))),.2)
                except Exception: await ws.close()
            if sends: await asyncio.gather(*(push(*s) for s in sends),return_exceptions=True)

def make_app(mode='local',dbpath='atia_local.sqlite3',firebase_config=None, *, test_backend=None):
    verify=None
    if test_backend is not None:
        if mode!='firebase': raise ValueError('test backend is only for Firebase protocol tests')
        store,verify=test_backend
    elif mode=='firebase':
        import firebase_admin
        from firebase_admin import auth, firestore
        if not firebase_admin._apps: firebase_admin.initialize_app(options={'projectId':os.environ['FIREBASE_PROJECT_ID']})
        store=CloudStore(firestore.client()); verify=lambda t:auth.verify_id_token(t,check_revoked=True)
    else: store=Store(dbpath)
    e=Engine(store,mode,verify); app=web.Application(client_max_size=16384); app['engine']=e
    async def start(a): e.task=asyncio.create_task(e.tick())
    async def stop(a):
        # Finish the in-flight tick before saving: cancelling a thread-backed
        # transaction could commit after the shutdown save and conflict.
        e.stopping=True
        await asyncio.gather(e.task,return_exceptions=True)
        for p in list(e.active.values()):
            try: await e.save(p)
            except Exception: pass
    app.on_startup.append(start); app.on_cleanup.append(stop)
    async def config(req):
        allowed=os.getenv("ATIA_ALLOWED_ORIGIN")
        origin=req.headers.get("Origin")
        headers={"Vary":"Origin"}
        if mode=="firebase" and allowed and origin==allowed:headers["Access-Control-Allow-Origin"]=allowed
        return web.json_response(dict(version=VERSION,mode=mode,publicFixtures=PUBLIC_FIXTURES,classes=CLASSES,worldTest=e.world_enabled,worldSize=[world.SIZE,world.SIZE],questPreview=[dict(title=q['title']['text'],objective=q['short_objective']['text']) for q in CAT['main_quests'] if q['title'] and q['short_objective']] if mode=='local' and not PUBLIC_FIXTURES else [],skillCandidates={x['class_label']:[v['name']['text'] for v in x['skill_slots'] if v['name']][:5] for x in CAT['class_skill_candidates']} if mode=='local' and not PUBLIC_FIXTURES else {},capacity=CAP,firebase=firebase_config if mode=='firebase' else None,sourceCounts={'items':len(CAT['items']),'quests':len(CAT['main_quests']),'classes':len(CLASSES)}),headers=headers)
    async def guest(req):
        if mode!='local': raise web.HTTPNotFound()
        if req.remote not in ('127.0.0.1','::1'): raise web.HTTPForbidden()
        return web.json_response({'token':e.store.issue_guest()})
    async def ws_handler(req):
        origin=req.headers.get('Origin'); allowed=os.getenv('ATIA_ALLOWED_ORIGIN'); own=os.getenv('ATIA_PUBLIC_ORIGIN')
        origins={v for v in (allowed,own) if v} if mode=='firebase' else {f'http://{req.host}',f'https://{req.host}'}
        if origin and origin not in origins: raise web.HTTPForbidden()
        if mode=='firebase' and not origin: raise web.HTTPForbidden()
        ws=web.WebSocketResponse(heartbeat=20,max_msg_size=8192); await ws.prepare(req); p=None; leave=False; expiry=None
        try:
            msg=await ws.receive(timeout=8)
            if msg.type!=WSMsgType.TEXT: raise Reject('join_required')
            m=json.loads(msg.data)
            if not isinstance(m,dict) or m.get('type')!='join': raise Reject('join_required')
            uid=await e.auth(m.get('token')); p=await e.join(uid,m,ws); p.compact=m.get('compact') is True; p.last_snapshot=None; await ws.send_json(dict(type='joined',you=p.id,room=p.room.name)); await ws.send_json(e.packet(p,full=True)); p.snapshot_ready=True
            times=[]
            async def session_expiry():
                await asyncio.sleep(45*60)
                await ws.close(code=1008,message=b'reauthenticate')
            expiry=asyncio.create_task(session_expiry()) if mode=='firebase' else None
            async for msg in ws:
                if msg.type!=WSMsgType.TEXT: continue
                now=time.monotonic(); times=[x for x in times if now-x<1]
                if len(times)>=35: await ws.close(code=1008,message=b'rate limit'); break
                times.append(now)
                try:
                    m=json.loads(msg.data)
                    if not isinstance(m,dict): raise Reject('bad_command')
                    if m.get('type')=='ping':
                        await ws.send_json(dict(type='pong')); continue
                    result=await e.command(p,m); await ws.send_json(dict(type='ack',seq=m.get('seq')))
                    if isinstance(result,dict):await ws.send_json(result)
                    if result=='leave': leave=True; break
                except Reject as ex: await ws.send_json(dict(type='error',code=str(ex),seq=m.get('seq') if isinstance(m,dict) else None))
                except (ValueError,TypeError): await ws.send_json(dict(type='error',code='bad_command'))
                except Exception: await ws.send_json(dict(type='error',code='server_error')); await ws.close(code=1011); break
        except (Reject,ValueError,asyncio.TimeoutError) as ex: await ws.send_json(dict(type='error',code=str(ex) if isinstance(ex,Reject) else 'bad_join'))
        finally:
            if expiry: expiry.cancel()
            if p: await e.disconnect(p,ws,leave)
            await ws.close()
        return ws
    async def index(req): return web.FileResponse(BASE/'web/index.html')
    if mode=='local' and not PUBLIC_FIXTURES:
        app.router.add_static('/local-audio',BASE/'local_audio')
        app.router.add_static('/local-map',BASE/'local_map')
    async def health(req): return web.json_response({'status':'ok','version':VERSION,'mode':mode,'publicFixtures':PUBLIC_FIXTURES,'worldEnabled':e.world_enabled})
    readiness_cache={'until':0.,'ok':False}
    readiness_lock=asyncio.Lock()
    async def ready(req):
        async with readiness_lock:
            now=time.monotonic()
            if now>=readiness_cache['until']:
                try:
                    if mode=='firebase':
                        if not hasattr(e.store,'readiness'): raise RuntimeError('readiness unavailable')
                        await asyncio.wait_for(asyncio.to_thread(e.store.readiness),timeout=5)
                    else: e.store.db.execute('SELECT 1').fetchone()
                    readiness_cache.update(ok=not e.stopping,until=now+30)
                except Exception: readiness_cache.update(ok=False,until=now+10)
        ok=readiness_cache['ok'] and not e.stopping
        return web.json_response({'status':'ready' if ok else 'not_ready','version':VERSION,'mode':mode},status=200 if ok else 503,headers={'Cache-Control':'no-store'})
    app.router.add_get('/readyz',ready); app.router.add_get('/healthz',health); app.router.add_get('/',index); app.router.add_get('/config',config); app.router.add_post('/guest',guest); app.router.add_get('/ws',ws_handler); app.router.add_static('/assets',BASE/'web')
    return app
if __name__=='__main__':
    mode=os.getenv('ATIA_MODE','local'); host=os.getenv('HOST','127.0.0.1'); port=int(os.getenv('PORT','8765'))
    if mode not in ('local','firebase') or (mode=='local' and host not in ('127.0.0.1','::1')): raise SystemExit('Local guest mode must bind loopback only; use firebase mode for deployment.')
    if mode=='firebase':
        from urllib.parse import urlsplit
        origin=os.environ.get('ATIA_PUBLIC_ORIGIN',''); u=urlsplit(origin)
        if u.scheme!='https' or not u.hostname or u.username or u.password or u.path or u.query or u.fragment: raise SystemExit('ATIA_PUBLIC_ORIGIN must be an HTTPS origin without trailing slash')
        if not PUBLIC_FIXTURES: raise SystemExit('Use the clean public deployment package for Firebase hosting')
    cfg=json.loads(os.environ['FIREBASE_WEB_CONFIG']) if mode=='firebase' else None
    if cfg and cfg.get('projectId')!=os.environ.get('FIREBASE_PROJECT_ID'): raise SystemExit('Firebase project mismatch')
    web.run_app(make_app(mode,os.getenv('ATIA_DB','atia_local.sqlite3'),cfg),host=host,port=port)
