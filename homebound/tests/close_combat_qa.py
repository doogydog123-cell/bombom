from harness import open_game
"""Point-blank shots and player/enemy body collision. Run: python tests/close_combat_qa.py"""
from pathlib import Path
import os, shutil
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
JS='''()=>{const R={};const mk=(d,a=0,hp=1000,blocks=[])=>{const w=new HB.World(1);w.initCombat();w.map.blocks=blocks;const q=w.players[0];q.invuln=99;const e={id:1,x:q.x+d*Math.cos(a),y:q.y+d*Math.sin(a),r:13,hp,max:hp,active:false,kind:'walker',speed:0,attack:9,flash:0,aim:0};w.enemies=[e];return {w,q,e}};
const fire=(o,slot,tx,ty,n=20)=>{const {w,q}=o,t={x:tx,y:ty},aim=Math.atan2(ty-(q.y-23),tx-q.x);q.slot=slot;w.step([{fire:true,target:t,aim}]);for(let i=0;i<n;i++)w.step([{target:t,aim}])};
for(const s of [1,2,3]){const sp=HB.WEAPONS[s].spread;HB.WEAPONS[s].spread=0;let ok=true;for(const d of [5,15,25,28,33,40,50,60,80])for(let k=0;k<32;k++)for(const h of [12,23,32]){const o=mk(d,k*Math.PI/16);if((d<25&&h!==23)||(d>40&&h!==12))continue;fire(o,s,o.e.x,o.e.y-h);if(!(o.e.hp<1000)){ok=false;(R.miss??=[]).push([s,d,k,h])}}HB.WEAPONS[s].spread=sp;R['weapon '+s+' hits adjacent enemies in 32 directions']=ok}
for(const kind of ['walker','runner']){const sp=HB.WEAPONS[1].spread;HB.WEAPONS[1].spread=0;let ok=true,clean=true;for(const d of [70,150,300])for(let k=0;k<32;k++)for(let f=0;f<8;f++){
 for(const u of [0,.5,1]){const o=mk(d,k*Math.PI/16);Object.assign(o.e,{kind,r:kind==='runner'?10:13});Object.defineProperty(o.e,'aim',{get:()=>f*Math.PI/4,set(){}});const h=HB.enemyHead(o.e);fire(o,1,o.e.x+(h.x-o.e.x)*u,o.e.y-5+(h.y-o.e.y+5)*u,30);if(!(o.e.hp<1000))ok=false}
 if(k%16===0){const o=mk(d,k*Math.PI/16);Object.assign(o.e,{kind,aim:f*Math.PI/4});fire(o,1,o.e.x,o.e.y-80,30);if(o.e.hp<1000)clean=false}}
 HB.WEAPONS[1].spread=sp;R[kind+': feet, torso and head hit at 70/150/300px']=ok;R[kind+': shot over the head misses']=clean}
{let o=mk(28);fire(o,1,o.q.x-200,o.q.y-23);R['enemy behind is not hit']=o.e.hp===1000}
{let o=mk(28,Math.PI/2);fire(o,1,o.q.x+200,o.q.y-23);R['enemy at side is not hit']=o.e.hp===1000}
{let o=mk(40,0,1000,[]);o.w.map.blocks=[{x:o.q.x+14,y:o.q.y-60,w:6,h:120,kind:'building'}];fire(o,1,o.e.x,o.e.y-23);R['wall still protects']=o.e.hp===1000}
{let o=mk(28);const a=o.q.ammo[1].mag;fire(o,1,o.e.x,o.e.y-23);R['one round, one hit']=o.q.ammo[1].mag===a-1&&o.e.hp===1000-26}
{let o=mk(28,0,1);const f={...o.e,id:2,x:o.q.x+90,hp:1000};o.w.enemies.push(f);fire(o,2,o.e.x,o.e.y-23);R['shotgun pellets pass on after a kill']=o.w.kills===1&&f.hp<1000}
{let o=mk(60),m=99;for(let i=0;i<60;i++){o.w.step([{moveX:1}]);m=Math.min(m,Math.hypot(o.e.x-o.q.x,o.e.y-o.q.y))}R['cannot walk through enemy']=m>=24.9&&o.e.x>o.q.x;R['pushing slows player']=o.q.x-480<150&&o.q.x-480>60}
{let o=mk(60);o.w.map.blocks=[{x:o.e.x+13.5,y:o.q.y-200,w:40,h:400,kind:'building'}];let m=99;for(let i=0;i<60;i++){o.w.step([{moveX:1}]);m=Math.min(m,Math.hypot(o.e.x-o.q.x,o.e.y-o.q.y))}R['pinned enemy stops player, no wall clip']=m>=20&&!o.w.blocked(o.e.x,o.e.y,13)&&!o.w.blocked(o.q.x,o.q.y,12);R.pinned=m}
{let o=mk(40);const E=[];for(let i=0;i<24;i++)E.push({...o.e,id:i+1,x:o.q.x+70*Math.cos(i*Math.PI/12),y:o.q.y+70*Math.sin(i*Math.PI/12),speed:66,active:true,attack:0});o.w.enemies=E;const x=o.q.x,y=o.q.y;for(let i=0;i<240;i++)o.w.step([{}]);R['crowd never shoves standing player']=o.q.x===x&&o.q.y===y;const m=Math.min(...o.w.enemies.map(e=>Math.hypot(e.x-x,e.y-y)));R['crowd stays outside body']=m>22;R.crowd=m;o.q.invuln=0;o.q.hp=100;for(let i=0;i<60;i++)o.w.step([{}]);R['enemies still attack']=o.q.hp<100}
{let o=mk(40);const x=o.q.x;o.w.step([{moveX:1,dash:true}]);for(let i=0;i<11;i++)o.w.step([{moveX:1}]);R['dash passes through']=o.q.x>o.e.x}
return R}'''
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=os.environ.get('CHROME_PATH') or shutil.which('chromium') or None,headless=True,args=['--no-sandbox'])
    g=b.new_page();open_game(g,root,canvas=True);g.wait_for_function('window.__HB?.snapshot()?.tick>2')
    r=g.evaluate(JS);b.close()
bad=[k for k,v in r.items() if v is False]
for k,v in r.items():print('PASS' if v is True else 'FAIL' if v is False else 'INFO',k,'' if isinstance(v,bool) else str(v)[:300])
raise SystemExit(bool(bad))
