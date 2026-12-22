from harness import open_game
from pathlib import Path
from playwright.sync_api import sync_playwright
import json, shutil, os
root=Path(__file__).resolve().parents[1]; results={}
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ.get('CHROME_PATH') or shutil.which('chromium') or None,headless=True,args=['--no-sandbox']); page=b.new_page(viewport={'width':1280,'height':900}); errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 open_game(page,root,canvas=True,timeout=30000);page.wait_for_function('window.__HB?.snapshot()?.tick>2',timeout=30000)
 results['Canvas HTML boots']=page.evaluate("__HB.snapshot().scene==='street'&&__HB.snapshot().combat.atlasReady")
 page.locator('#light').uncheck();page.screenshot(path=str(root/'docs'/'YAR16_street.png'));cv=page.locator('#stage canvas');cv.focus();page.keyboard.press('i');results['bag opens']=page.locator('#bag').is_visible();page.keyboard.press('Escape');results['bag closes']=not page.locator('#bag').is_visible()
 results.update(page.evaluate('''()=>{const R={},test=(k,f)=>{try{R[k]=!!f()}catch(e){R[k]=false;console.error(k,e)}};const mk=()=>new HB.ExploreWorld(42,1),arena=()=>{const w=new HB.World(42);w.initCombat();w.map.blocks=[];w.enemies=[];return w},enemy=(x,y)=>({id:1,x,y,r:13,hp:1000,max:1000,kind:'walker',speed:0,active:false,aim:0,attack:99,flash:0});const at=(w,p,o)=>{p.x=o.x;p.y=o.y;w.step([{}]);w.step([{interact:true}])},enter=w=>{const p=w.players[0];at(w,p,w.map.portals[0]);return p};
 test('deterministic buildings',()=>JSON.stringify(HB.makeDistrict(42))===JSON.stringify(HB.makeDistrict(42))&&mk().map.buildings.length===6);
 test('car scale',()=>mk().map.blocks.filter(b=>b.kind==='car').every(b=>b.w===216));
 test('enter exit',()=>{const w=mk(),p=enter(w);if(w.scene!=='b0:1')return false;at(w,p,w.map.portals[0]);return w.scene==='street'&&!w.blocked(p.x,p.y,p.r)});
 test('floor state',()=>{const w=mk(),p=enter(w);w.map.containers[0].searched=true;w.enemies=[];w.itemDrops.push({x:100,y:100,item:{kind:'med'}});at(w,p,w.map.portals[1]);if(w.scene!=='b0:2')return false;at(w,p,w.map.portals[0]);return w.scene==='b0:1'&&w.map.containers[0].searched&&w.enemies.length===0&&w.itemDrops.length===1});
 test('room and stair reachability',()=>{for(const b of mk().district.buildings)for(let f=1;f<=b.floors;f++){const w=mk();w.map=HB.makeFloor(b,f);const o=w.map.portals[0];Object.assign(w.players[0],{x:o.x,y:o.y});w.flow();if([...w.map.portals,...w.map.rooms.map(r=>({x:r.x+r.w/2,y:r.y+r.h/2}))].some(q=>w.nav.dist[w.nav.cell(q.x,q.y)]<0))return false;}return true});
 test('search once',()=>{const w=mk(),p=enter(w),c=w.map.containers[0];w.enemies=[];c.items=[{kind:'med',rarity:'common'}];p.x=c.x+c.w/2;p.y=c.y+c.h+15;w.step([{}]);w.step([{interact:true}]);if(c.searched)return false;for(let i=0;i<100;i++)w.step([{interact:true}]);return c.searched&&w.itemDrops.length===1});
 test('pickup and use',()=>{const w=mk(),p=w.players[0],d={x:p.x,y:p.y,item:{kind:'shell'}};w.itemDrops.push(d);w.step([{interact:true}]);const i=p.bag.items.find(i=>i.kind==='shell'),n=p.ammo[2].reserve;return i&&w.itemDrops.length===0&&w.use(p,i.id)&&p.ammo[2].reserve===n+8});
 test('full bag preserves loot',()=>{const w=mk(),p=w.players[0];while(p.bag.add({kind:'ammo'})){}const d={x:p.x,y:p.y,item:{kind:'med'}};w.itemDrops.push(d);return !w.pickup(p,d)&&w.itemDrops.includes(d)});
 test('equipment',()=>{const w=mk(),p=w.players[0];p.bag.add({kind:'rifle'});p.bag.add({kind:'armor'});return w.use(p,p.bag.items.find(i=>i.kind==='rifle').id)&&w.use(p,p.bag.items.find(i=>i.kind==='armor').id)&&HB.equipDamage(p,1,100)===120&&HB.armorDamage(p,100)===80});
 test('coop transition restriction',()=>{const w=new HB.ExploreWorld(42,2),o=w.map.portals[0],p=w.players[0];p.x=o.x;p.y=o.y;w.players[1].x=p.x+400;return !w.transition(p,o)&&w.scene==='street'});
 test('corpse fade and expiry',()=>{const w=arena(),p=w.players[0],e=enemy(600,620);e.hp=1;w.hurt(e,2,p);const c=w.corpses[0];w.tick=120;if(HB.corpseAlpha(c,w.tick)!==1)return false;w.tick=150;if(!(HB.corpseAlpha(c,w.tick)<1&&HB.corpseAlpha(c,w.tick)>0))return false;w.tick=166;w.pruneCorpses();return w.corpses.length===0&&w.kills===1});
 test('corpse cap and offscreen expiry',()=>{const w=mk(),p=w.players[0];for(let i=0;i<70;i++){const e=enemy(700,600);e.hp=1;w.hurt(e,2,p)}if(w.corpses.length!==64)return false;enter(w);w.tick=180;w.pruneCorpses();return w.scenes.get('street').corpses.length===0});
 test('blood exact impact',()=>{const w=arena(),p=w.players[0],e=enemy(610,620);w.enemies=[e];const x=590,y=600,dx=1100/60,t=HB.bodyHit(x,y,dx,0,e);w.shots=[{x,y,angle:0,remaining:100,damage:26,slot:1,p}];w.step([{}]);const f=w.fx.find(f=>f.kind==='blood');return Number.isFinite(t)&&f&&Math.abs(f.x-(x+dx*t))<1e-6&&f.y===y&&e.hp===974});
 test('weapon blood profiles',()=>{const w=arena();w.bloodAt(1,2,0,3,34);w.bloodAt(1,2,0,1,26);w.bloodAt(1,2,0,2,15);const [a,b,c,d]=w.fx;return w.fx.length===4&&a.width<b.width&&b.width<c.width&&d.delay>0});
 test('blood cap expiry',()=>{const w=arena();for(let i=0;i<100;i++)w.bloodAt(i,2,0,2,15);if(w.fx.length!==HB.BLOOD.cap)return false;w.fadeFx(1);return w.fx.length===0});
 test('no blood on wall',()=>{const w=arena(),p=w.players[0],e=enemy(620,620);w.enemies=[e];w.map.blocks=[{x:600,y:560,w:8,h:100,kind:'wall'}];w.shots=[{x:590,y:600,angle:0,remaining:100,damage:26,slot:1,p}];w.step([{}]);return e.hp===1000&&w.fx.some(f=>f.kind==='impact')&&!w.fx.some(f=>f.kind==='blood')});
 test('moving throw split',()=>{const w=arena(),p=w.players[0];for(let i=0;i<40;i++)w.step([{moveX:1,grenade:true,aim:0,target:{x:900,y:620}}]);w.step([{moveX:1,aim:0,target:{x:900,y:620}}]);const r=HB.pose(p);return p.walking&&r.key==='GrenadeThrow'&&!!r.split});
 test('self blast',()=>{const w=arena(),p=w.players[0];w.blast(p.x,p.y,p);return p.hp===35});return R}'''))
 results['no page errors']=not errors
 b.close()
(root/'docs'/'YAR16_QA_results.json').write_text(json.dumps(results,ensure_ascii=False,indent=2),encoding='utf8');print(json.dumps(results,ensure_ascii=False,indent=2));print(sum(results.values()),'/',len(results));assert all(results.values())
