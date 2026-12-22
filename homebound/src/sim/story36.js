'use strict';
// YAR36: authored chapter mode; the legacy ExploreWorld sandbox is kept intact.
HB.STORY_SAVE_KEY='homebound-story-v1';
HB.WEAPONS[2].auto=true; // held input, still gated by cooldown and pump completion
const S36=HB.CH1;
const distance36=(p,o)=>Math.hypot(p.x-o.x,p.y-o.y);
const enemy36=(id,x,y,kind='walker',hp=65)=>({id,x,y,r:kind==='runner'?10:13,kind,hp,max:hp,speed:kind==='runner'?122:66,active:false,attack:0,flash:0,aim:0});
HB.storyMap36=function(key,seed=42){
 const specs={hotel:[1152,768,'호텔 3F · 객실 및 복도'],stairs:[576,480,'비상계단 · 3F → 1F'],lobby:[960,672,'호텔 1F · 로비'],garage:[1152,768,'호텔 B1 · 지하 주차장'],street:[1440,672,'붕괴한 시내 · 외곽 도로']};
 const [w,h,name]=specs[key],rng=HB.rng(seed),m={seed,w,h,name,storyKey:key,interior:key!=='street',district:key==='street',buildings:[],blocks:[],rooms:[],containers:[],lamps:[],portals:[],tiles:Array.from({length:h/48},(_,y)=>Array.from({length:w/48},(_,x)=>({kind:key==='street'?(y>=4&&y<=10?'road':'ground'):'interior',shade:Math.floor(rng()*5)}))),director34:{pressure:0,cool:0,budget:0,spawned:0}};
 const b=(x,y,w,h,kind='wall',id,style)=>m.blocks.push({x,y,w,h,kind,id,style});
 const room=(x,y,w,h,name)=>m.rooms.push({x,y,w,h,name});
 const lamp=(x,y)=>m.lamps.push({x,y});
 const portal=(id,x,y,label)=>m.portals.push({id,x,y,kind:'story',label});
 const box=(id,x,y,name,items)=>{const c={id,x,y,w:48,h:30,kind:'furniture',name,items:items.map(kind=>({kind,rarity:'common'})),searched:false,hold:.65};m.containers.push(c);m.blocks.push(c);};
 b(0,0,w,14);b(0,h-14,w,14);b(0,0,14,h);b(w-14,0,14,h);
 if(key==='hotel'){
  // The corridor runs horizontally; each room has an actual gap in its collision wall.
  for(const x of [360,720]){b(x,14,14,286);b(x,468,14,286);}
  for(const [a,z] of [[14,170],[256,530],[616,890],[976,1138]])b(a,300,z-a,14);
  for(const [a,z] of [[14,170],[256,530],[616,890],[976,1138]])b(a,454,z-a,14);
  b(170,300,86,14,'wall','startGate','door');b(530,300,86,14,'wall','injuredGate','door');
  b(890,454,86,14,'wall','stairGate','door');
  room(14,14,346,286,'301 · 시작 객실');room(374,14,346,286,'302 · 구조 요청');room(734,14,404,286,'303 · 빈 객실');
  room(14,468,346,286,'304');room(374,468,346,286,'305');room(734,468,404,286,'비상계단 앞');
  room(14,314,1124,140,'호텔 복도');
  b(48,55,105,62,'furniture',null,'bed');b(285,54,48,40,'furniture',null,'desk');b(425,50,100,62,'furniture',null,'bed');b(790,58,96,62,'furniture',null,'bed');
  b(60,560,105,62,'furniture',null,'bed');b(425,560,105,62,'furniture',null,'bed');
  box('hotel-med',795,160,'객실 서랍',['med','pistolAmmo']);box('hotel-food',450,660,'여행 가방',['food']);
  for(const pos of [[210,170],[580,175],[930,180],[220,380],[575,380],[930,380],[220,610],[570,610],[930,610]])lamp(...pos);
  portal('startDoor',213,270,'객실 문 열기');portal('injured',580,190,'부상자와 대화');portal('stairs',933,690,'비상계단으로');
 }else if(key==='stairs'){
  room(14,14,548,452,'비상계단 · 하강 통로');b(190,110,196,38,'furniture',null,'stairs');b(190,210,196,38,'furniture',null,'stairs');b(190,310,196,38,'furniture',null,'stairs');
  lamp(110,110);lamp(460,360);portal('lobby',468,410,'1층 로비로');box('stairs-supply',50,340,'비상 보급함',['med','pistolAmmo']);
 }else if(key==='lobby'){
  room(14,14,932,644,'호텔 로비');b(290,96,310,60,'furniture',null,'desk');b(210,380,135,48,'furniture',null,'sofa');b(620,380,135,48,'furniture',null,'sofa');b(453,265,54,54,'wall');
  box('lobby-med',85,220,'프런트 보급함',['med','pistolAmmo']);lamp(140,130);lamp(480,180);lamp(820,130);lamp(480,510);
  portal('elder',760,230,'생존자와 대화');portal('midRest',150,500,'중간 안전 구역');portal('garage',820,590,'지하 주차장으로');
 }else if(key==='garage'){
  room(14,14,1124,740,'지하 주차장');for(const x of [260,760])for(const y of [105,555])b(x,y,190,80,'car');for(const x of [320,780])b(x,390,35,35,'wall');
  b(1010,14,20,276);b(1010,440,20,314);b(1010,290,20,150,'wall','breach','cracked');
  lamp(150,360);lamp(560,220);lamp(560,530);lamp(900,365);
  portal('carChoice',170,220,'차량 키 확보 · 선택');portal('street',1085,365,'파괴된 출구로');
 }else{
  for(const x of [80,470,860,1200]){b(x,25,180,120,'building');b(x,530,180,100,'building');}
  for(const [x,y] of [[300,225],[650,420],[1020,220]])b(x,y,110,48,'car');
  for(const x of [120,550,950,1320])lamp(x,350);
  portal('endRest',1320,350,'도시 외곽 캠프');
 }
 return m;
};
HB.storySpawn36={hotel:[210,180],stairs:[110,80],lobby:[110,100],garage:[110,360],street:[100,350]};
HB.storyHas36=(p,k)=>!!p.bag.equip[k]||p.bag.items.some(i=>HB.ITEMS[i.kind]?.slot===k);
HB.storyUnarmed36=p=>!!p.story36&&!p.unlocked.length;
HB.StoryWorld=class extends HB.ExploreWorld{
 constructor(seed=42){super(seed,1);this.storyMode=true;this.chapter=1;this.story={phase:'bat',flags:{},history:[],scene:'hotel',complete:false,choice:null};this.storyClock=0;this.bark=null;this.storyMaps=new Map();this.players.forEach(p=>{p.story36=true;p.bag=new HB.Inventory();p.unlocked=[];p.slot=4;p.grenadeCount=0;for(const a of Object.values(p.ammo)){a.mag=0;a.reserve=0;}});this.enterStory('hotel');this.say('start',7);}
 say(id,seconds=5){const line=S36.lines[id];if(!line)return;this.bark={speaker:line[0],text:line[1],until:this.storyClock+seconds};this.story.history.push({id,tick:this.tick});}
 objective(){const f=this.story.flags,s=this.story.phase;if(this.phase==='lost')return '작전 실패 · 저장 불러오기 또는 맵 재시작';if(this.rest)return this.story.complete?'CH.1 완료 · 도시 외곽 캠프':'중간 안전 구역 · 정비 및 저장';if(s==='first'&&!f.doorOpened)return '객실 문에서 F · 복도로 이동';return ({
 bat:'방망이 획득 · 가까이에서 F',bag:'I로 인벤토리 확인',equipBat:'방망이 선택 → 사용 / 장착',swing:'좌클릭으로 방망이 휘두르기',first:'복도의 감염체 한 마리 처치',help:'구조 요청이 들린 302호로 이동 · F',pistol:'권총 획득 · F',equipPistol:'I → 권총 장착',injuredChoice:'부상자에게 F · 선택',mercy:'부상자의 부탁 · 좌클릭으로 장면 진행',gun:'복도 감염체 처치 · 권총 사용',reload:'R로 재장전',stairs:'비상계단으로 이동',lobby:'로비 탐색 · 생존자와 대화',garage:'주차장으로 이동',car:'차량 키 확보 및 차량 선택',tank:'괴수의 돌진을 막힌 출구로 유도 · 처치 불필요',escape:'벽이 무너졌다! 출구로 이동',street:'시내를 벗어나 도시 외곽 캠프로 이동',done:'CH.1 완료'
 })[s]||'탐색';}
 setPhase(s){this.story.phase=s;}
 removeGate(id){const n=this.map.blocks.length;this.map.blocks=this.map.blocks.filter(b=>b.id!==id);if(this.map.blocks.length!==n){this.nav=null;this.navTick=-100;this.memoryMap=null;}}
 addDrop(id,kind,x,y,extra={}){if(this.itemDrops.some(d=>d.storyId===id))return;this.itemDrops.push({storyId:id,x,y,item:{kind,rarity:'common',...extra}});}
 enterStory(key){
  if(this.map?.storyKey)this.storyMaps.set(this.map.storyKey,{map:this.map,enemies:this.enemies,corpses:this.corpses,loot:this.loot,itemDrops:this.itemDrops});
  const saved=this.storyMaps.get(key),pos=HB.storySpawn36[key];this.map=saved?.map||HB.storyMap36(key,this.district.seed);this.scene='story:'+key;this.story.scene=key;
  this.enemies=saved?.enemies||[];this.corpses=saved?.corpses||[];this.loot=saved?.loot||[];this.itemDrops=saved?.itemDrops||[];
  this.shots=[];this.fx=[];this.marks=[];this.grenades=[];this.areas34=[];this.areaMap34=this.map;this.tokenWait={};this.tokenSlots={};this.nav=null;this.navTick=-100;this.memoryMap=null;
  for(const e of this.enemies)e.token=null;for(const q of this.players){Object.assign(q,{x:pos[0],y:pos[1],search:null,interactHeld:true,dashTime:0,walking:false,invuln:.8,fireTime:0,reload:0,cycleAction:null,triggerHeld:false,grenadeHeld:false,throwPending:null});}
  if(saved)return;
  if(key==='hotel')this.addDrop('bat','bat',252,180);
  if(key==='stairs'){this.enemies=[enemy36(10,470,100,'walker',50)];this.setPhase('stairs');}
  if(key==='lobby'){this.enemies=[enemy36(20,510,310),enemy36(21,820,520),enemy36(22,690,160,'walker',55)];this.setPhase('lobby');this.say('staff');}
  if(key==='garage'){this.setPhase('car');this.say('garage');this.enemies=[enemy36(30,580,120,'walker',55),enemy36(31,580,650,'walker',55)];}
  if(key==='street'){this.setPhase('street');this.say('street',7);this.enemies=[enemy36(40,500,310),enemy36(41,840,365,'runner',42),enemy36(42,1090,430)];}
 }
 near(p){if(this.rest)return super.near(p);const allowed=this.map.portals.filter(o=>this.portalAllowed(o.id));const point=o=>{if(o.kind!=='furniture')return o;const x=HB.clamp(p.x,o.x,o.x+o.w),y=HB.clamp(p.y,o.y,o.y+o.h),dx=p.x-x,dy=p.y-y,d=Math.hypot(dx,dy);return d>0?{x:x+dx/d*2,y:y+dy/d*2}:{x,y};};const dist=o=>{const v=point(o);return Math.hypot(p.x-v.x,p.y-v.y);};return [...allowed,...this.map.containers.filter(c=>!c.searched),...this.itemDrops.map(d=>({...d,kind:'pickup',drop:d,label:HB.ITEMS[d.item.kind].name}))].filter(o=>{const v=point(o);return dist(o)<(o.kind==='furniture'?62:58)&&this.lineClear(p.x,p.y,v.x,v.y);}).sort((a,b)=>dist(a)-dist(b))[0];}
 portalAllowed(id){const s=this.story.phase,f=this.story.flags;return ({startDoor:s==='first'&&!f.doorOpened,injured:['help','injuredChoice'].includes(s),stairs:s==='stairs'&&this.story.scene==='hotel',lobby:this.story.scene==='stairs',elder:s==='lobby'&&!f.elder,midRest:!!f.elder&&this.enemies.length===0,garage:s==='garage',carChoice:s==='car',street:s==='escape',endRest:s==='street'})[id]||false;}
 pickup(p,d){
  if(d.storyId==='bat'||d.storyId==='pistol'){if(!this.itemDrops.includes(d)||!p.bag.add(d.item))return false;this.itemDrops=this.itemDrops.filter(x=>x!==d);this.setPhase(d.storyId==='bat'?'bag':'equipPistol');return true;}
  return super.pickup(p,d);
 }
 bagOpened(){if(this.story.phase==='bag')this.setPhase('equipBat');}
 use(p,id){const i=p.bag.items.find(q=>q.id===id),k=HB.ITEMS[i?.kind]?.slot;
  if(k){if(!p.bag.equipItem(i))return false;if(!p.unlocked.includes(k))p.unlocked.push(k);p.slot=k;p.reload=0;p.fireTime=0;if(k===4&&['bag','equipBat'].includes(this.story.phase))this.setPhase('swing');if(k===3&&this.story.phase==='equipPistol'){p.ammo[3].mag=3;p.ammo[3].reserve=Math.max(p.ammo[3].reserve,12);this.setPhase('injuredChoice');}return true;}
  return super.use(p,id);
 }
 drop(p,id){const i=p.bag.items.find(q=>q.id===id);if(i&&['bat','pistol'].includes(i.kind)&&!this.story.complete){this.notice='이 챕터의 필수 무기는 버릴 수 없습니다.';return false;}return super.drop(p,id);}
 requestChoice(id){if(!this.story.choice){this.story.choice=id;this.story.history.push({id:'choice:'+id,tick:this.tick});}return true;}
 choose(value){const id=this.story.choice,def=S36.choices[id];if(!def||!def.options.some(([k])=>k===value))return false;this.story.choice=null;this.story.flags[id]=value;this.story.history.push({id:'choice:'+id+':'+value,tick:this.tick});
  if(id==='injured'){if(value==='mercy')this.setPhase('mercy');else{this.say(value);this.startGun(value==='wait');}}
  if(id==='elder'){this.story.flags.survivors=value==='help'?2:0;this.setPhase('garage');this.say('comic');}
  if(id==='car'){this.story.flags.vehicle=value;this.story.flags.passengers=Math.min(this.story.flags.survivors||0,value==='van'?5:1);this.story.flags.survivorStatus={elder:this.story.flags.passengers>=1?'aboard':'leftBehind',guest:this.story.flags.passengers>=2?'aboard':'leftBehind'};this.setPhase('tank');const e=HB.makeSpecial(enemy36(32,850,365),'tank');e.specialCD=0;this.enemies.push(e);this.say('tank',7);}
  return true;
 }
 startGun(transform=false){this.story.flags.injuredResolved=true;this.enemies.push(enemy36(2,680,380,'walker',32));if(transform)this.enemies.push(enemy36(3,600,200,'walker',30));this.setPhase('gun');}
 transition(p,o){
  if(this.rest)return super.transition(p,o);if(o.kind!=='story'||!this.portalAllowed(o.id))return false;
  if(o.id==='startDoor'){this.removeGate('startGate');this.story.flags.doorOpened=true;this.enemies.push(enemy36(1,310,380,'walker',45));return true;}
  if(o.id==='injured'){if(this.story.phase==='help'){this.say('injured',8);this.addDrop('pistol','pistol',610,190);this.setPhase('pistol');return true;}return this.requestChoice('injured');}
  if(o.id==='stairs'){this.enterStory('stairs');return true;}
  if(o.id==='lobby'){this.enterStory('lobby');return true;}
  if(o.id==='elder')return this.requestChoice('elder');
  if(o.id==='midRest'||o.id==='endRest'){if(this.enemies.some(e=>e.hp>0&&distance36(p,e)<140))return false;return this.storyRest(o.id==='endRest'?'end':'mid',o);}
  if(o.id==='garage'){this.enterStory('garage');return true;}
  if(o.id==='carChoice')return this.requestChoice('car');
  if(o.id==='street'){this.enterStory('street');return true;}
  return false;
 }
 storyRest(type,o){if(this.grenades.length||this.players.some(p=>p.throwPending||p.grenadeHeld||p.hp<=0))return false;const scene=this.story.scene;this.story.returnScene=scene;this.story.returnPos={x:o.x,y:o.y};if(type==='end'){this.story.complete=true;this.setPhase('done');this.say(this.chapter===2?'end2':'end',9);}
  // Reuse the validated rest/save contract: street snapshot may be an authored indoor scene.
  this.scene='street';if(!HB.enterRest(this,{x:o.x,y:o.y,restType:type},true)){this.scene='story:'+scene;return false;}
  if(type==='end')this.map=HB.camp36(this.story.flags);else this.map.name='로비 안전 구역 · 중간 휴식';this.safeRequested=1;return true;
 }
 step(actions,dt=HB.STEP){if(this.story.choice)return;const p=this.players[0],a={...(actions[0]||{})},s=this.story.phase;this.storyClock+=dt;
  if(this.rest){super.step([a],dt);if(!this.rest){this.scene='story:'+this.story.scene;this.map.storyKey=this.story.scene;}return;}
  // No firing with the placeholder unarmed slot. Do not synthesize tutorial progress from UI alone.
  if(!p.unlocked.length){a.fire=a.melee=a.reload=a.grenade=false;a.slot=0;}
  if(['pistol','equipPistol','injuredChoice'].includes(s)&&p.slot===3)a.fire=false;
  if(s==='mercy'&&p.slot===3&&a.fire&&!p.triggerHeld&&p.ammo[3].mag>0&&distance36(p,{x:580,y:190})<110){
   p.ammo[3].mag--;this.story.flags.firstGunFired=true;this.events.push('shot:3');this.say('mercy');this.startGun();a.fire=false;p.triggerHeld=true;
  }
  const before=p.meleeTime,mag=p.ammo[3].mag,shot=p.lastShot,boss=this.enemies.find(e=>e.role==='tank'),wasCharge=boss?.pattern==='charge';
  super.step([a],dt);
  if(this.phase==='lost')return;
  if(s==='swing'&&p.meleeTime>before){this.setPhase('first');this.say('swing');}
  if(s==='first'&&this.story.flags.doorOpened&&!this.enemies.some(e=>e.id===1)){this.removeGate('injuredGate');this.setPhase('help');this.say('help',8);}
  if(s==='gun'&&!p.ammo[3].mag&&!p.ammo[3].reserve&&!this.story.flags.firstGunFired)p.ammo[3].reserve=3;
  if(s==='gun'&&p.slot===3&&p.lastShot!==shot)this.story.flags.firstGunFired=true;
  if(s==='gun'&&this.story.flags.firstGunFired&&!this.enemies.some(e=>e.id===2||e.id===3)){if(!p.ammo[3].reserve&&p.ammo[3].mag<HB.modifiedWeapon(p,3).mag)p.ammo[3].reserve=3;this.setPhase('reload');}
  if(s==='reload'&&(p.ammo[3].mag>mag||(a.reload&&p.ammo[3].mag===HB.modifiedWeapon(p,3).mag))){this.removeGate('stairGate');this.setPhase('stairs');}
  if(s==='tank'){
   // A real charge must reach the breakable wall. Killing the boss is an alternative.
   const b=this.map.blocks.find(b=>b.id==='breach');
   if(!boss||boss.hp<=0||(b&&wasCharge&&boss.pattern==='stunned'&&boss.x+boss.r>=b.x-5&&boss.y>=b.y-8&&boss.y<=b.y+b.h+8&&Math.cos(boss.chargeAngle)>.4)){
    this.removeGate('breach');this.story.flags.breach=boss&&boss.hp>0?'charge':'defeated';this.setPhase('escape');this.events.push('blast');this.notice='탈출로 확보';
   }
  }
 }
};
// Explicit authored rest state is serialized alongside the existing player/inventory format.
const save36=HB.saveData,restore36=HB.restoreData,leave36=HB.leaveRest,next36=HB.nextChapter;
HB.saveData=w=>{const d=save36(w);if(w.storyMode){d.story36={story:JSON.parse(JSON.stringify(w.story)),maps:[...w.storyMaps],returnMap:w.scenes.get('street'),clock:w.storyClock};}return d;};
HB.restoreData=d=>{if(d?.version==='0.0.35-beta1')d={...d,version:HB.VERSION};const st=d?.story36;if(!st)return restore36(d);if(!st.story||!Array.isArray(st.maps)||!st.returnMap?.map?.storyKey||!['start','mid','end'].includes(d.rest?.type))throw Error('스토리 저장 데이터 오류');
 const restored=restore36(d),w=new HB.StoryWorld(d.seed);Object.assign(w,restored);w.storyMode=true;w.story=st.story;w.storyMaps=new Map(st.maps);w.storyClock=st.clock||0;w.bark=null;const fix=v=>{const cs=new Map((v.map.containers||[]).map(c=>[c.id,c]));v.map.blocks=v.map.blocks.map(b=>cs.get(b.id)||b);for(const e of v.enemies||[])e.token=null;return v;};w.storyMaps=new Map(st.maps.map(([k,v])=>[k,fix(v)]));w.scenes.set('street',fix(st.returnMap));w.players.forEach(p=>p.story36=true);if(w.story.complete)w.map=HB.camp36(w.story.flags);else w.map.name='로비 안전 구역 · 중간 휴식';return w;};
HB.leaveRest=w=>{if(w.storyMode&&w.story.complete)return false;const ok=leave36(w);if(ok&&w.storyMode){w.scene='story:'+w.story.scene;w.map.storyKey=w.story.scene;}return ok;};
HB.nextChapter=w=>w.storyMode?null:next36(w);

// Greybox-only NPC and goal markers; replace with authored sprites later.
HB.drawPerson36=(c,x,y,color,seated=false)=>{c.save();c.translate(x,y);c.fillStyle='#18212677';c.beginPath();c.ellipse(0,0,13,6,0,0,Math.PI*2);c.fill();c.strokeStyle='#292f33';c.lineWidth=6;c.lineCap='round';c.beginPath();c.moveTo(-5,-8);c.lineTo(-6,seated?-2:0);c.moveTo(5,-8);c.lineTo(7,seated?-2:0);c.stroke();c.fillStyle=color;c.beginPath();c.ellipse(0,seated?-13:-18,10,12,0,0,Math.PI*2);c.fill();c.fillStyle='#c6aa90';c.beginPath();c.arc(0,seated?-25:-32,7,0,Math.PI*2);c.fill();c.restore();};
HB.drawStory36=(c,w)=>{const s=w.story.phase,f=w.story.flags,key=w.story.scene;
 const npc=(x,y,name,color,seated=false)=>{HB.drawPerson36(c,x,y,color,seated);c.save();c.fillStyle='#d8e1d9';c.font='11px sans-serif';c.textAlign='center';c.fillText(name,x,y-44);c.restore();};
 if(key==='hotel'&&!f.injuredResolved&&['help','pistol','equipPistol','injuredChoice','mercy'].includes(s))npc(580,162,'부상자','#746e63',true);
 if(key==='lobby'&&!f.elder){npc(750,198,'다친 투숙객','#7a7764',true);npc(790,198,'투숙객','#746c8b');}

};

HB.camp36=f=>{const m=HB.restMap();m.name='도시 외곽 캠프 · CH.1 완료';m.storyCamp=true;m.interior=false;m.district=true;m.rooms=[];m.tiles=m.tiles.map((row,y)=>row.map((v,x)=>({...v,kind:y>=6?'road':'ground'})));m.blocks=[...m.blocks.filter(b=>b.kind==='wall'),{x:435,y:265,w:f.vehicle==='van'?164:120,h:56,kind:'car'},{x:85,y:100,w:125,h:58,kind:'furniture',style:'sofa'},{x:410,y:82,w:120,h:48,kind:'furniture',style:'desk'}];m.lamps=[{x:336,y:170},{x:145,y:200}];m.portals=[{x:336,y:110,id:'workbench',kind:'restMenu',label:'정비 · 보급 · 저장 · F'}];return m;};
HB.drawCamp36=(c,w)=>{c.save();const x=145,y=200;c.fillStyle='#4d3b2d';c.beginPath();c.ellipse(x,y,24,13,0,0,Math.PI*2);c.fill();c.fillStyle='#dd9053';c.beginPath();c.moveTo(x-10,y);c.quadraticCurveTo(x-16,y-10,x,y-31);c.quadraticCurveTo(x+19,y-9,x+10,y);c.closePath();c.fill();c.fillStyle='#ffe1a1';c.beginPath();c.moveTo(x-4,y);c.lineTo(x+1,y-16);c.lineTo(x+6,y);c.fill();c.restore();if(w.story.flags.passengers>=1)HB.drawPerson36(c,105,220,'#7a7764',true);if(w.story.flags.passengers>=2)HB.drawPerson36(c,190,235,'#746c8b',true);};
