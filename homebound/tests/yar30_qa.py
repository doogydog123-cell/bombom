from harness import open_game
from pathlib import Path
from playwright.sync_api import sync_playwright
import json,shutil
r=Path(__file__).resolve().parents[1]
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=shutil.which('chromium'),headless=True,args=['--no-sandbox']);page=b.new_page(viewport={'width':1440,'height':1000});err=[];page.on('pageerror',lambda e:err.append(str(e)))
 open_game(page,r,canvas=True,timeout=60000);page.wait_for_function('window.__HB?.snapshot()?.tick>2',timeout=60000)
 results=page.evaluate('''()=>{const R={},t=(k,f)=>{try{R[k]=!!f()}catch(e){R[k]=false;console.error(k,e)}};const mk=()=>{const w=new HB.ExploreWorld(42,1);w.enemies=[];return w},run=(w,a,n)=>{for(let i=0;i<n;i++)w.step([a])};const enemy=(x,y,aim=0)=>({id:1,x,y,r:13,kind:'walker',hp:100,max:100,aim,speed:0,attack:99,flash:0});
 t('pistol only start',()=>{const p=mk().players[0];return p.slot===3&&p.unlocked.join()==='3'&&p.ammo[3].reserve===48&&p.bag.items.every(i=>!HB.AMMO[i.kind])});
 t('locked weapons cannot switch',()=>{const w=mk(),p=w.players[0];run(w,{slot:1},2);return p.slot===3});
 t('finite pistol reload',()=>{const w=mk(),p=w.players[0];p.ammo[3]={mag:0,reserve:3};run(w,{reload:true},90);return p.ammo[3].mag===3&&p.ammo[3].reserve===0&&p.reload===0});
 t('shotgun shell by shell',()=>{const w=mk(),p=w.players[0];HB.unlock(p,2);p.slot=2;p.ammo[2]={mag:0,reserve:4};run(w,{reload:true},35);if(p.ammo[2].mag!==1||p.ammo[2].reserve!==3)return false;run(w,{},34);return p.ammo[2].mag===2&&p.ammo[2].reserve===2});
 t('shotgun interrupt shoot',()=>{const w=mk(),p=w.players[0];HB.unlock(p,2);p.slot=2;p.ammo[2]={mag:1,reserve:4};run(w,{reload:true},10);run(w,{fire:true,aim:0},1);return p.ammo[2].mag===0&&p.reload===0&&p.ammo[2].reserve===4});
 t('ammo auto reserve cap, no bag',()=>{const w=mk(),p=w.players[0],n=p.bag.items.length;p.ammo[3].reserve=175;const d={item:{kind:'pistolAmmo'}};w.itemDrops.push(d);return w.pickup(p,d)&&p.ammo[3].reserve===180&&p.bag.items.length===n&&!w.pickup(p,d)});
 t('material upgrades cost no gold and cap',()=>{const w=mk(),p=w.players[0];p.materials={metal:100,spring:100,circuit:100};w.gold=100;for(let i=0;i<3;i++)if(!HB.upgrade(w,p,3,'mag'))return false;return !HB.upgrade(w,p,3,'mag')&&HB.modifiedWeapon(p,3).mag===15&&w.gold===100&&p.materials.metal===91&&!HB.upgrade(w,p,3,'pen')});
 t('expensive ammo shop',()=>{const w=mk(),p=w.players[0];w.gold=64;if(HB.buy(w,p,'pistolAmmo'))return false;w.gold=65;return HB.buy(w,p,'pistolAmmo')&&w.gold===0&&p.ammo[3].reserve===72&&!HB.buy(w,p,'rifle')});
 t('special facility guarantee',()=>{const w=mk(),b=w.district.buildings.find(b=>b.name==='전파소');return HB.makeFloor(b,1).containers[0].items.some(i=>i.kind==='circuit'&&i.qty===3)});
 t('fixed police unlock',()=>{const w=mk(),p=w.players[0],b=w.district.buildings.find(b=>b.name==='경찰서'),i=HB.makeFloor(b,1).containers[0].items.find(i=>i.kind==='rifle');return i&&HB.receive(p,i)&&p.unlocked.includes(1)&&p.bag.equip[1].kind==='rifle'});
 t('walk and crouch recovery',()=>{const w=mk(),p=w.players[0];p.stamina=30;run(w,{},60);if(Math.abs(p.stamina-40)>.01)return false;run(w,{crouchToggle:true},1);run(w,{},59);return Math.abs(p.stamina-60)<.01});
 t('run toggle and consumption',()=>{const w=mk(),p=w.players[0];run(w,{runToggle:true,moveX:1},1);run(w,{moveX:1},59);return p.runMode&&Math.abs(p.stamina-92)<.01});
 t('crouched firing locks move',()=>{const w=mk(),p=w.players[0],x=p.x;run(w,{crouchToggle:true,moveX:1,fire:true},1);return p.x===x&&HB.weaponStats(p,3).damage>34});
 t('dodge cost and blocked shooting',()=>{const w=mk(),p=w.players[0],m=p.ammo[3].mag;run(w,{dash:true,fire:true},1);return p.stamina===75&&p.dashTime>0&&p.ammo[3].mag===m});
 t('vision front not rear and walls',()=>{const w=mk(),e=enemy(100,100),p=w.players[0];w.map.blocks=[];Object.assign(p,{x:50,y:100});if(HB.sense(w,e,[p],.016))return false;p.x=200;if(!HB.sense(w,e,[p],.016)?.visible)return false;e.alert=0;e.lastKnown=null;w.map.blocks=[{x:145,y:50,w:10,h:100}];return !HB.sense(w,e,[p],.016)});
 t('noise memory not omniscient',()=>{const w=mk(),e=enemy(100,100,Math.PI),p=w.players[0];w.map.blocks=[];w.enemies=[e];Object.assign(p,{x:200,y:100});HB.noise(w,p,135);p.x=230;const q=HB.sense(w,e,[p],.016);return q.x===200&&!q.visible});
 t('save roundtrip materials and unlocks',()=>{const w=mk(),p=w.players[0];HB.unlock(p,1);p.materials.metal=12;const v=HB.restoreData(JSON.parse(JSON.stringify(HB.saveData(w))));return v.players[0].materials.metal===12&&v.players[0].unlocked.includes(1)});
 t('2.2 mapped image data',()=>Object.keys(HB.ITEM_ART.detail).length===12&&HB.ITEM_ART.grid.pistol.startsWith('data:image/webp'));
 return R}''')
 page.locator('#debug').check();page.locator('#qaKit').click();page.locator('#bagBtn').click();results['inventory UI renders']=page.locator('#equipGrid button').count()==5 and page.locator('#equipGrid img').count()>=4
 results['mod UI material display']=page.locator('#modPanel').is_visible() and '금속' in page.locator('#modPanel').inner_text()
 if results['mod UI material display']:
  page.locator('#shopUpgrade').click();results['actual UI upgrade']=page.evaluate('__HB.snapshot().players[0].upgrades[3]?.damage===1')
 page.screenshot(path=str(r/'docs/YAR30_upgrade.png'));page.locator('#bag').evaluate('(el)=>el.scrollTop=0');page.screenshot(path=str(r/'docs/YAR30_inventory.png'));results['no page runtime errors']=not err;b.close()
 print(json.dumps(results,ensure_ascii=False,indent=2));print('errors:',err);(r/'docs/YAR30_QA.json').write_text(json.dumps({'tests':results,'runtimeErrors':err},ensure_ascii=False,indent=2));print(sum(results.values()),'/',len(results))
