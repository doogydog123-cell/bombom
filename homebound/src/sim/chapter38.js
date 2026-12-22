'use strict';
// YAR38: authored CH2 greybox, reusable map data and event graph. Existing stats unchanged.
const P38=HB.StoryWorld.prototype,C38=HB.CH2;
const map38=HB.storyMap36;
Object.assign(HB.CH1.lines,{hotelNote38:['주인공','투숙객의 짐이 그대로 남아 있다. 급하게 떠난 모양이다.'],streetRadio38:['라디오','…항구 대피소로 이동하십시오. 통제 구역의 도로 상황을 확인하십시오…']});
HB.storyMap36=(key,seed=42)=>{
 const d=C38.maps[key];
 if(!d){
  const m=map38(key,seed);
  // Additional optional exploration, never in the tutorial path.
  const box=(id,x,y,name,items)=>{const c={id,x,y,w:48,h:30,kind:'furniture',name,items:items.map(kind=>({kind,rarity:'common'})),searched:false,hold:.65};m.containers.push(c);m.blocks.push(c);};
  if(key==='hotel'){box('hotel-luggage38',970,165,'여행 가방',['food']);box('hotel-housekeeping38',270,635,'객실 정리함',['scrap','med']);m.lamps.push({x:1030,y:380});m.portals.push({id:'hotelNote38',x:100,y:690,label:'남겨진 여행 짐',kind:'story'});}
  if(key==='lobby'){box('lobby-lost38',660,90,'분실물 보관함',['scrap','food']);m.blocks.push({x:720,y:90,w:90,h:35,kind:'furniture',style:'desk'});}
  if(key==='garage'){box('garage-tools38',465,650,'정비 도구함',['scrap','pistolAmmo']);}
  if(key==='street'){box('street-aid38',1160,470,'버려진 구급 상자',['med']);m.portals.push({id:'streetRadio38',x:1190,y:350,label:'차량 라디오',kind:'story'});}
  return m;
 }
 const [w,h]=d.size,rng=HB.rng(seed),m={seed,w,h,name:d.name,storyKey:key,interior:!d.out,district:!!d.out,buildings:[],blocks:[],rooms:[],containers:[],lamps:[],portals:[],tiles:Array.from({length:h/48},(_,y)=>Array.from({length:w/48},()=>({kind:d.out?(y>=4&&y<=10?'road':'ground'):'interior',shade:Math.floor(rng()*5)}))),director34:{pressure:0,cool:0,budget:0,spawned:0}};
 const b=(x,y,w,h,kind='wall',style,id)=>m.blocks.push({x,y,w,h,kind,style,id});
 b(0,0,w,14);b(0,h-14,w,14);b(0,0,14,h);b(w-14,0,14,h);
 for(const a of d.blocks||[])b(...a);
 for(const [x,y,w,h,name] of d.rooms||[])m.rooms.push({x,y,w,h,name});
 if(!d.out&&!m.rooms.length)m.rooms.push({x:14,y:14,w:w-28,h:h-28,name:d.name});
 for(const [id,x,y,name,items] of d.boxes||[]){const c={id,x,y,w:48,h:30,kind:'furniture',name,items:items.map(kind=>({kind,rarity:'common'})),searched:false,hold:.65};m.containers.push(c);m.blocks.push(c);}
 for(const [id,x,y,label] of d.portals)m.portals.push({id,x,y,label,kind:'story'});
 for(let x=120;x<w-60;x+=280)m.lamps.push({x,y:h/2});
 return m;
};
for(const [key,d] of Object.entries(C38.maps))HB.storySpawn36[key]=d.spawn;
HB.PARTY37.brother={name:'정비공 동생',color:'#527d82',hp:100,speed:155,armed:true};
HB.SPECIAL.nestQueen={name:'둥지 여왕 · 임시',hp:360,speed:0,r:30,color:'#d4a5ba',scale:1.65};
const special38=HB.specialStep34;
HB.specialStep34=(w,e,p,visible,dt)=>{
 if(e.role!=='nestQueen')return special38(w,e,p,visible,dt);
 e.moving=false;e.specialCD=Math.max(0,(e.specialCD||0)-dt);
 if(e.pattern==='windup'){e.patternTime-=dt;if(e.patternTime<=0){const count=Math.min(2,6-(e.calls||0));for(let i=0;i<count;i++)if(HB.spawnExtra34(w,e,'runner',90,155))e.calls=(e.calls||0)+1;e.pattern='idle';e.specialCD=5;w.events.push('warning');}return true;}
 if(visible&&Math.hypot(p.x-e.x,p.y-e.y)<320&&e.specialCD<=0&&(e.calls||0)<6&&!w.story?.flags?.nestBypass){e.pattern='windup';e.patternTime=1.3;e.targetX=e.x;e.targetY=e.y;w.events.push('warning');}
 return true;
};
const enter38=P38.enterStory;
P38.enterStory=function(key){
 const already=this.storyMaps.has(key);enter38.call(this,key);
 if(!C38.maps[key])return;
 this.chapter=2;
 if(already)return;
 const d=C38.maps[key];this.enemies=d.enemies.map(([id,x,y,kind,hp,role])=>{const e={id,x,y,r:kind==='runner'?10:13,kind,hp,max:hp,speed:kind==='runner'?122:66,active:false,attack:0,flash:0,aim:0};return role?HB.makeSpecial(e,role):e;});
 this.setPhase(({highway:'fuel',restStop:'reunion',town:'town2',tunnel:'nest2',tower:'tower2'})[key]);
 if(key==='highway')this.say('highway',7);
 if(key==='town')this.say('town');
 if(key==='tunnel')this.say('nest',8);
};
const say38=P38.say;
P38.say=function(id,seconds=5){const l=C38.lines[id];if(!l)return say38.call(this,id,seconds);this.bark={speaker:l[0],text:l[1],until:this.storyClock+seconds};this.story.history.push({id,tick:this.tick});};
const allowed38=P38.portalAllowed;
P38.portalAllowed=function(id){
 if(this.chapter!==2){if(id==='hotelNote38')return this.story.scene==='hotel'&&this.story.flags.doorOpened&&!this.story.flags[id];if(id==='streetRadio38')return this.story.scene==='street'&&!this.story.flags[id];return allowed38.call(this,id);}
 const f=this.story.flags,s=this.story.phase,clear=!this.enemies.some(e=>e.hp>0);
 if(this.rest||this.story.choice||this.phase==='lost')return false;
 return ({fuelWarning:s==='fuel',restStop:s==='road2',brother:s==='reunion',fuelCan:s==='repair2'&&!f.fuel2,radioPart:s==='repair2'&&!f.radio2,repair:s==='repair2'&&f.fuel2&&f.radio2,vending:['repair2','group2','depart2'].includes(s)&&!f.vending,restGroup:s==='group2'&&clear,restMid2:s==='depart2'&&clear,town:s==='depart2',tunnel:s==='town2',relayA:s==='nest2'&&!f.relayA,relayB:s==='nest2'&&!f.relayB,tower:s==='nestExit2',transmit:s==='tower2'&&clear,endRest2:s==='camp2'&&clear})[id]||false;
};
const obj38=P38.objective;
P38.objective=function(){
 if(this.chapter!==2)return obj38.call(this);
 if(this.phase==='lost')return '작전 실패 · 마지막 휴식처 불러오기';
 if(this.rest)return this.story.complete?'CH.2 완료 · 무전탑 외곽 캠프':this.rest.type==='start'?'CH.2 시작 · 출발 준비':'휴게소 안전 구역 · 정비 및 저장';
 const f=this.story.flags;
 return ({fuel:'계기판 확인 · F',road2:'휴게소로 이동',reunion:'정비소에서 동생과 대화',repair2:'연료·무전기 부품 확보 ('+(Number(!!f.fuel2)+Number(!!f.radio2))+'/2) · 정비소',group2:'주변 감염체 정리 · 생존자와 대화',depart2:'휴식처 또는 소도시로 이동',town2:'소도시 통과 · 터널 입구 찾기',nest2:'제어반 2개 ('+(Number(!!f.relayA)+Number(!!f.relayB))+'/2) 또는 둥지 여왕 처치',nestExit2:'열린 통로로 이동',tower2:'주변 감염체 정리 · 무전 송수신',camp2:'무전탑 외곽 캠프로 이동',done:'CH.2 완료'})[this.story.phase]||'탐색';
};
const choose38=P38.choose;
P38.choose=function(value){
 if(this.story.choice!=='restGroup')return choose38.call(this,value);
 if(!C38.choices.restGroup.options.some(([k])=>k===value))return false;
 this.story.choice=null;const f=this.story.flags;f.restGroup=value;f.restSupport=value==='support';
 // Carry forward CH1 vehicle capacity without inventing extra combat companions.
 const occupied=1+HB.party37(this).filter(q=>q.status==='active').length;
 f.restEvacuees=value==='support'?Math.max(0,Math.min(2,(f.vehicle==='van'?6:2)-occupied)):0;
 f.restAid=value==='support'?'shared':'retained';
 this.story.history.push({id:'choice:restGroup:'+value,tick:this.tick});
 this.setPhase('depart2');this.say('leave2');return true;
};
const transition38=P38.transition;
P38.transition=function(p,o){
 if(!this.rest&&this.chapter===1&&['hotelNote38','streetRadio38'].includes(o.id)&&this.portalAllowed(o.id)){this.story.flags[o.id]=true;this.say(o.id);return true;}
 if(this.chapter!==2||this.rest||o.kind!=='story')return transition38.call(this,p,o);
 if(!this.portalAllowed(o.id))return false;
 const f=this.story.flags;
 switch(o.id){
  case 'fuelWarning': f.fuelWarning=true;this.setPhase('road2');this.say('highway');return true;
  case 'restStop':case 'town':case 'tunnel':case 'tower':this.enterStory(o.id);return true;
  case 'brother':{f.brotherJoined=true;const party=HB.party37(this);if(!party.some(q=>q.id==='brother'))party.push({id:'brother',x:770,y:240,r:11,hp:100,status:'active',order:'follow',cool:0,down:false});this.setPhase('repair2');this.say('arrival');return true;}
  case 'fuelCan':f.fuel2=true;this.notice='연료 확보';return true;
  case 'radioPart':f.radio2=true;this.notice='무전기 부품 확보';return true;
  case 'repair':f.radioFixed=true;this.setPhase('group2');this.say('radio',7);return true;
  case 'vending':f.vending=true;this.say('comic2');return true;
  case 'restGroup':return this.requestChoice('restGroup');
  case 'restMid2':return this.storyRest('mid',o);
  case 'relayA':case 'relayB':f[o.id]=true;this.notice='제어반 작동';if(f.relayA&&f.relayB){f.nestBypass=true;this.removeGate('nestGate');this.setPhase('nestExit2');this.say('bypass');}return true;
  case 'transmit':f.fatherSignal=true;this.setPhase('camp2');this.say('tower',10);return true;
  case 'endRest2':return this.storyRest('end',o);
 }
 return false;
};
const step38=P38.step;
P38.step=function(actions,dt=HB.STEP){
 const old=this.map;step38.call(this,actions,dt);
 if(this.chapter!==2||this.rest||this.story.choice||this.phase==='lost'||this.map!==old)return;
 if(this.story.phase==='nest2'&&!this.enemies.some(e=>e.role==='nestQueen'&&e.hp>0)){this.removeGate('nestGate');this.story.flags.nestDefeated=true;this.setPhase('nestExit2');}
};
// Camp and restore naming, never reset carried inventory, skills, storage or party.
const rest38=P38.storyRest;
P38.storyRest=function(type,o){
 const ok=rest38.call(this,type,o);
 if(ok&&this.chapter===2){
  if(type==='end'){this.map.name='무전탑 외곽 캠프 · CH.2 완료';}
  else this.map.name=type==='start'?'CH.2 · 출발 준비 캠프':'휴게소 안전 구역 · 중간 휴식';
 }
 return ok;
};
const next38=HB.nextChapter;
HB.nextChapter=w=>{
 if(!w.storyMode)return next38(w);
 if(!HB.safe(w)||w.chapter!==1||!w.story.complete||w.rest.type!=='end')return null;
 const old=w.scenes.get('street');if(!old?.map?.storyKey)return null;
 // Same instance: every player and storage field remains intact, no new-game grant.
 w.map=old.map;w.enemies=old.enemies;w.corpses=old.corpses;w.loot=old.loot;w.itemDrops=old.itemDrops;
 w.rest=null;w.story.complete=false;w.story.choice=null;w.chapter=2;w.story.flags.chapter38=2;
 w.story.history.push({id:'chapter:2',tick:w.tick});w.enterStory('highway');
 if(!w.storyRest('start',{x:100,y:350}))throw Error('CH.2 시작 휴식처 진입 실패');
 w.safeRequested=null;return w;
};
const restore38=HB.restoreData;
HB.restoreData=d=>{
 if(d?.version==='0.0.37-beta1')d={...d,version:HB.VERSION};
 const w=restore38(d);
 if(w.storyMode&&w.chapter===2){w.map.name=w.story.complete?'무전탑 외곽 캠프 · CH.2 완료':w.rest?.type==='start'?'CH.2 · 출발 준비 캠프':'휴게소 안전 구역 · 중간 휴식';}
 return w;
};
const draw38=HB.drawStory36;
HB.drawStory36=(c,w)=>{draw38(c,w);if(w.chapter!==2||w.rest)return;const f=w.story.flags;if(w.story.scene==='restStop'&&!f.brotherJoined)HB.drawPerson36(c,770,210,'#527d82');};
const campDraw38=HB.drawCamp36;
HB.drawCamp36=(c,w)=>{campDraw38(c,w);if(w.chapter===2&&w.story.flags.brotherJoined)HB.drawPerson36(c,230,220,'#527d82',true);};
