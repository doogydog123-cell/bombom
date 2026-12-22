'use strict';
// YAR42: chapter-one vertical slice, reusable encounter state and ordered circuit.
const P42=HB.StoryWorld.prototype, D42=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
HB.CIRCUIT42={order:['C','A','B'],names:{A:'조명',B:'비상문',C:'주전원'}};
HB.circuit42=(state,k,order=HB.CIRCUIT42.order)=>{
 if(state.done||!order.includes(k))return false;
 if(k!==order[state.index||0]){state.index=0;state.errors=(state.errors||0)+1;return false;}
 state.index=(state.index||0)+1;state.done=state.index===order.length;return true;
};
HB.storySpawn36.service42=[105,745];
const map42=HB.storyMap36;
HB.storyMap36=(key,seed=42)=>{
 if(key!=='service42'){
  const m=map42(key,seed);
  if(key==='hotel2F41b')m.portals.push({id:'service42',x:940,y:410,kind:'story',label:'전력실 / 세탁실 조사 · F'});
  if(key==='hotel'){
   // Optional, physically searchable furniture; no changes to the initial room or tutorial gates.
   for(const [id,x,y,name,items] of [['h42a',105,655,'304호 여행 가방',['food','scrap']],['h42b',905,230,'303호 손님 서랍',['pistolAmmo']],['h42c',820,625,'비상계단 앞 캐비닛',['med']]]){
    const c={id,x,y,w:48,h:30,kind:'furniture',name,items:items.map(kind=>({kind,rarity:'common'})),searched:false,hold:.8};m.containers.push(c);m.blocks.push(c);
   }
  }
  return m;
 }
 const W=1536,H=960,rng=HB.rng(seed),m={seed,w:W,h:H,name:'호텔 2F · 전력실과 세탁실',storyKey:key,interior:true,district:false,buildings:[],blocks:[],rooms:[],containers:[],lamps:[],portals:[],tiles:Array.from({length:20},()=>Array.from({length:32},()=>({kind:'interior',shade:Math.floor(rng()*5)}))),director34:{pressure:0,cool:0,budget:0,spawned:0}};
 const b=(x,y,w,h,kind='wall',id,style)=>m.blocks.push({x,y,w,h,kind,id,style});
 const room=(x,y,w,h,name)=>m.rooms.push({x,y,w,h,name});
 const pt=(id,x,y,label)=>m.portals.push({id,x,y,kind:'story',label});
 const box=(id,x,y,name,items)=>{const c={id,x,y,w:48,h:30,kind:'furniture',name,items:items.map(kind=>({kind,rarity:'common'})),searched:false,hold:.75};m.containers.push(c);m.blocks.push(c);};
 b(0,0,W,14);b(0,H-14,W,14);b(0,0,14,H);b(W-14,0,14,H);
 for(const x of [480,1000]){b(x,14,16,416);b(x,540,16,406);}
 b(480,430,16,110,'wall','circuitGate42','door');b(1000,430,16,110,'wall','arenaGate42','door');
 // Workstations and shelving make alternate cover lanes, with no blind dead ends.
 b(105,230,110,48,'furniture',null,'desk');b(260,370,110,45,'furniture',null,'sofa');
 b(95,445,110,35,'furniture',null,'desk');b(645,180,105,50,'furniture',null,'desk');
 b(780,560,108,42,'furniture',null,'sofa');b(630,740,110,45,'furniture',null,'desk');
 b(1120,210,125,48,'furniture',null,'desk');b(1320,660,110,48,'furniture',null,'sofa');
 room(14,14,466,932,'직원 휴게실 · 잠입 / 전력');room(496,14,504,932,'자동 셔터 · 방어 / 경보 차단');room(1016,14,506,932,'세탁실 · 중간 보스');
 pt('note42',95,590,'전기 기사 메모 · F');pt('switchC42',375,805,'C 주전원 · F');pt('switchA42',385,190,'A 조명 · F');pt('switchB42',90,120,'B 비상문 · F');
 pt('startTrap42',590,480,'자동 셔터 지나기 · F');pt('alarm42',925,160,'경보 제어반 · F');
 pt('vent42',1100,785,'냉각 밸브 · F');pt('serviceDone42',1440,485,'전력실 우회 출구 · F');pt('back42',100,865,'직원 복도 복귀 · F');
 box('service-food42',275,110,'직원 사물함',['food','scrap']);box('service-ammo42',65,680,'보안 가방',['pistolAmmo','pistolAmmo','med']);
 box('service-med42',865,830,'소방 보급함',['med','pistolAmmo']);box('service-reward42',1390,120,'세탁실 공구함',['scrap','med','pistolAmmo']);
 for(let y=100;y<H;y+=220)for(let x=100;x<W;x+=270)m.lamps.push({x,y});
 return m;
};
HB.encounter42=w=>w.story.flags.serviceEncounter42??={stage:'circuit',circuit:{index:0,errors:0,done:false},wave:0,time:0,spawned:0,alarmOff:false,awake:false};
const enter42=P42.enterStory;
P42.enterStory=function(key){
 const previous=this.story?.scene,saved=this.storyMaps.has(key);enter42.call(this,key);
 if(key==='service42'){
  const e=HB.encounter42(this);
  this.setPhase('service42');
  if(!saved){this.enemies=[[4201,320,570,0],[4202,240,180,-Math.PI/2],[4203,345,300,0]].map(([id,x,y,aim])=>({...enemy36(id,x,y,'walker',40),aim,sleep42:true}));}
  this.notice='전력실 · 앉아서 이동하면 잠든 감염체를 피할 수 있다.';
  this.bark={speaker:'주인공',text:'비상문 전력이 끊겼어. 직원용 전력실을 확인하자.',until:this.storyClock+6};
 }else if(key==='hotel2F41b'&&previous==='service42'){
  this.setPhase('stairs2F41b');const p=this.players[0];p.x=940;p.y=445;
 }
};
const allowed42=P42.portalAllowed;
P42.portalAllowed=function(id){
 if(this.chapter!==1||this.rest||this.story.choice||this.phase==='lost')return allowed42.call(this,id);
 const k=this.story.scene,f=this.story.flags;
 if(k==='hotel2F41b'){
  if(id==='service42')return !f.serviceDone42;
  if(id==='door41b'&&!f.serviceDone42&&!f.detourOpen41b)return false;
 }
 if(k==='service42'){
  const e=HB.encounter42(this);
  return !!({note42:e.stage==='circuit',switchA42:e.stage==='circuit',switchB42:e.stage==='circuit',switchC42:e.stage==='circuit',startTrap42:e.stage==='ready',alarm42:e.stage==='defense'&&!e.alarmOff,vent42:e.stage==='boss'&&!e.vent,serviceDone42:e.stage==='done',back42:['circuit','ready'].includes(e.stage)})[id];
 }
 return allowed42.call(this,id);
};
const waveSpots42=[[555,115],[930,300],[565,850],[945,710],[775,125],[775,875]];
HB.wave42=(w,e)=>{
 const p=w.players[0],n=e.wave;
 // All authored candidates are in the arena. No teleporting enemies onto the player.
 const spots=waveSpots42.filter(([x,y])=>!w.blocked(x,y,13)&&D42(p,{x,y})>95&&w.enemies.every(q=>q.hp<=0||D42(q,{x,y})>32));
 let count=0;
 for(let j=0;j<2&&j<spots.length;j++){const [x,y]=spots[(j+n)%spots.length],q=enemy36(4300+n*10+j,x,y,n>0&&j===1?'runner':'walker',n>0&&j===1?30:42);q.active=true;q.lastKnown={x:p.x,y:p.y};q.alert=6;q.aim=Math.atan2(p.y-y,p.x-x);q.wave42=true;w.enemies.push(q);count++;}
 if(!count)return false;e.spawned+=count;e.wave++;return true;
};
const trans42=P42.transition;
P42.transition=function(p,o){
 if(!this.rest&&this.chapter===1&&o.kind==='story'&&this.portalAllowed(o.id)){
  const f=this.story.flags,k=this.story.scene;
  if(k==='hotel2F41b'&&o.id==='service42'){this.enterStory('service42');return true;}
  if(k==='service42'){
   const e=HB.encounter42(this),id=o.id;
   if(id==='note42'){e.clue=true;this.bark={speaker:'전기 기사 메모',text:'복구 순서: 주전원(C) → 조명(A) → 비상문(B). 역순은 차단기를 내린다.',until:this.storyClock+12};this.notice='복구 순서 확인 · C → A → B';return true;}
   if(/^switch[ABC]42$/.test(id)){const a=id[6],ok=HB.circuit42(e.circuit,a);this.notice=ok?'전력 회로 '+e.circuit.index+'/3':'순서 오류 · 회로 초기화, 메모를 확인하세요';if(e.circuit.done){e.stage='ready';this.removeGate('circuitGate42');f.stealth42=!e.awake;this.notice='회로 복구 · 자동 셔터를 지나 세탁실로';}return true;}
   if(id==='startTrap42'){
    // Only close after the player has physically passed the gate.
    if(p.x<550)return false;
    e.stage='defense';e.time=0;e.wave=0;e.spawned=0;
    this.map.blocks.push({x:480,y:430,w:16,h:110,kind:'wall',id:'trapGate42',style:'door'});this.nav=null;this.navTick=-100;this.memoryMap=null;
    HB.wave42(this,e);this.events.push('warning');this.bark={speaker:'비상 방송',text:'화재 감지. 자동 셔터 폐쇄. 경보 작동 중!',until:this.storyClock+5};return true;
   }
   if(id==='alarm42'){e.alarmOff=true;f.defenseRoute42='offense';this.notice='경보 차단 · 남은 감염체를 정리하세요.';return true;}
   if(id==='vent42'){e.vent=true;const boss=this.enemies.find(q=>q.id===4400&&q.hp>0);if(boss){boss.pattern='stunned';boss.patternTime=4;boss.specialCD=4;}this.notice='냉각 밸브 개방 · 중간 보스 일시 경직';return true;}
   if(id==='serviceDone42'){f.serviceDone42=true;this.enterStory('hotel2F41b');this.notice='전력 복구 완료 · 비상문 열쇠를 사용하세요.';return true;}
   if(id==='back42'){this.enterStory('hotel2F41b');return true;}
  }
 }
 return trans42.call(this,p,o);
};
const wander42=HB.wander;
HB.wander=(w,e,dt)=>{if(w.storyMode&&w.story.scene==='service42'&&e.sleep42&&!e.active){e.moving=false;return;}return wander42(w,e,dt);};
const sense42=HB.sense;
HB.sense=(w,e,live,dt)=>{
 if(w.storyMode&&w.story.scene==='service42'&&e.sleep42){
  if(!e.active&&!live.some(p=>D42(e,p)<(p.crouch?30:55)&&w.lineClear(e.x,e.y,p.x,p.y)))return null;
  e.sleep42=false;HB.encounter42(w).awake=true;e.active=true;const p=live.find(p=>D42(e,p)<55&&w.lineClear(e.x,e.y,p.x,p.y));if(p){e.lastKnown={x:p.x,y:p.y};e.alert=6;e.aim=Math.atan2(p.y-e.y,p.x-e.x);}
 }
 return sense42(w,e,live,dt);
};
const step42=P42.step;
P42.step=function(actions,dt=HB.STEP){
 const old=this.map,rest=this.rest,choice=this.story.choice;step42.call(this,actions,dt);
 if(this.chapter!==1||this.story.scene!=='service42'||old!==this.map||rest||choice||this.rest||this.story.choice||this.phase==='lost')return;
 const e=HB.encounter42(this);
 // HB.noise may wake an enemy before sense is called.
 if(this.enemies.some(q=>q.id>=4201&&q.id<=4203&&(!q.sleep42||q.active)))e.awake=true;
 if(e.stage==='defense'){
  e.time+=dt;
  if(!e.alarmOff&&e.wave<3&&e.time>=e.wave*8)HB.wave42(this,e);
  if((e.alarmOff||e.wave===3&&e.time>=24)&&!this.enemies.some(q=>q.wave42&&q.hp>0)){
   if(!e.alarmOff)this.story.flags.defenseRoute42='defense';e.stage='boss';this.removeGate('arenaGate42');
   const q=HB.makeSpecial(enemy36(4400,1280,480,'walker',145),'bloater');q.hp=q.max=145;q.active=true;this.enemies.push(q);
   this.notice='셔터 개방 · 세탁실의 감염체를 조심하세요.';
  }
 }
 if(e.stage==='boss'&&!this.enemies.some(q=>q.id===4400&&q.hp>0)){e.stage='done';this.notice='중간 보스 처치 · 우회 출구로 이동';}
};
const obj42=P42.objective;
P42.objective=function(){
 if(this.chapter===1&&!this.rest&&this.phase!=='lost'){
  const k=this.story.scene,f=this.story.flags;
  if(k==='hotel2F41b'&&!f.serviceDone42&&!f.detourOpen41b)return '직원 통로 · 전력실/세탁실 조사 후 비상문 열쇠 확보';
  if(k==='service42'){
   const e=HB.encounter42(this);
   if(e.stage==='circuit')return '전력 회로 '+e.circuit.index+'/3 · '+(e.clue?'C → A → B':'전기 기사 메모 탐색')+' · Ctrl 잠입';
   if(e.stage==='ready')return '회로 복구 완료 · 자동 셔터 통과';
   if(e.stage==='defense')return e.alarmOff?'경보 차단 · 남은 습격 감염체 처치':'습격 '+e.wave+'/3 · '+Math.min(24,Math.floor(e.time))+'/24초 · 방어 또는 경보 차단';
   if(e.stage==='boss')return '세탁실 중간 보스 · 산성 공격 회피 / 냉각 밸브';
   return '중간 보스 처치 · 우회 출구로 복귀';
  }
 }
 return obj42.call(this);
};
const restore42=HB.restoreData;
HB.restoreData=d=>restore42(d?.version==='0.0.41-beta2'?{...d,version:HB.VERSION}:d);
const draw42=HB.drawStory36;
HB.drawStory36=(c,w)=>{
 draw42(c,w);if(w.rest||w.story?.scene!=='service42')return;
 c.save();c.font='11px sans-serif';c.textAlign='center';
 for(const q of w.enemies.filter(q=>q.sleep42&&q.hp>0)){c.fillStyle='#94b9bf';c.fillText('잠듦',q.x,q.y-48);}
 c.restore();
};
