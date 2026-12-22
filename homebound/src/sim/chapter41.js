'use strict';
// CH5 authored story, branching investigation and hazards.
const P41=HB.StoryWorld.prototype,C41=HB.CH5;
const map41=HB.storyMap36;
HB.storyMap36=(key,seed=42)=>{
 const d=C41.maps[key];if(!d)return map41(key,seed);
 const [w,h]=d.size,rng=HB.rng(seed),m={seed,w,h,name:d.name,storyKey:key,interior:!d.out,district:!!d.out,buildings:[],blocks:[],rooms:[],containers:[],lamps:[],portals:[],tiles:Array.from({length:h/48},(_,y)=>Array.from({length:w/48},()=>({kind:d.out?(y>=6&&y<=11?'road':'ground'):'interior',shade:Math.floor(rng()*5)}))),director34:{pressure:0,cool:0,budget:0,spawned:0}};
 for(const a of [[0,0,w,14],[0,h-14,w,14],[0,0,14,h],[w-14,0,14,h],...d.blocks]){const [x,y,w,h,kind='wall',style,id]=a;m.blocks.push({x,y,w,h,kind,style,id});}
 for(const [x,y,w,h,name] of d.rooms||[])m.rooms.push({x,y,w,h,name});if(!d.out&&!m.rooms.length)m.rooms.push({x:14,y:14,w:w-28,h:h-28,name:d.name});
 for(const [id,x,y,name,items] of d.boxes||[]){const c={id,x,y,w:48,h:30,kind:'furniture',name,items:items.map(kind=>({kind,rarity:'common'})),searched:false,hold:.65};m.containers.push(c);m.blocks.push(c);}
 for(const [id,x,y,label] of d.portals)m.portals.push({id,x,y,label,kind:'story'});
 for(let x=120;x<w-60;x+=300)m.lamps.push({x,y:h/2});return m;
};
for(const [key,d] of Object.entries(C41.maps))HB.storySpawn36[key]=d.spawn;

HB.SPECIAL.roofGiant5={name:'옥상 거인 · 임시',hp:520,speed:65,r:28,color:'#b68d78',scale:1.6};
const make41=([id,x,y,kind,hp,role])=>{const e={id,x,y,r:kind==='runner'?10:13,kind,hp,max:hp,speed:kind==='runner'?122:66,active:false,attack:0,flash:0,aim:0};return role?HB.makeSpecial(e,role):e;};
const enter41=P41.enterStory;
P41.enterStory=function(key){
 const already=this.storyMaps.has(key);enter41.call(this,key);if(!C41.maps[key])return;
 this.chapter=5;const d=C41.maps[key];if(!already)this.enemies=d.enemies.map(make41);
 this.setPhase('ch5:'+key);
 if(!already&&key==='suburb5')this.say('approach5',7);
 if(!already&&key==='roof5')this.say('roof5',7);
};
const say41=P41.say;
P41.say=function(id,seconds=5){const k=id==='end'&&this.chapter===5?'end5':id,l=C41.lines[k];if(!l)return say41.call(this,id,seconds);this.bark={speaker:l[0],text:l[1],until:this.storyClock+seconds};this.story.history.push({id:k,tick:this.tick});};
const clear41=w=>!w.enemies.some(e=>e.hp>0);
const boss41=w=>w.enemies.find(e=>e.role==='roofGiant5'&&e.hp>0);
const others41=w=>!w.enemies.some(e=>e.hp>0&&e.role!=='roofGiant5');
// Fixed at chapter entry using earlier relationships, not changed by investigation.
HB.incident41=f=>f.raider3==='fight'?'collusion':f.patientAid3==='carried'?'concealment':'theft';
const evidence41={theft:'clue5a',collusion:'clue5b',concealment:'clue5c'};
const incidentName41={theft:'물자 탈취',collusion:'외부 세력 내통',concealment:'감염 은폐'};
const allowed41=P41.portalAllowed;
P41.portalAllowed=function(id){
 if(this.chapter!==5)return allowed41.call(this,id);if(this.rest||this.story.choice||this.phase==='lost')return false;
 const f=this.story.flags,k=this.story.scene,clear=clear41(this),boss=boss41(this);
 return !!({
 care5:k==='suburb5'&&!f.care5,shelter5:k==='suburb5'&&f.care5&&clear,
 leader5:k==='shelter5'&&!f.leader5,clue5a:k==='shelter5'&&f.leader5&&!f.betrayal5&&!f.clue5a,clue5b:k==='shelter5'&&f.leader5&&!f.betrayal5&&!f.clue5b,clue5c:k==='shelter5'&&f.leader5&&!f.betrayal5&&!f.clue5c,
 midRest5:k==='shelter5'&&f.leader5&&clear&&!f.betrayal5,betrayal5:k==='shelter5'&&f.leader5&&!f.betrayal5,
 route5:k==='shelter5'&&f.betrayal5&&clear&&!f.route5,
 hose5:k==='street5'&&!f.hose5,pump5:k==='sewer5'&&!f.pump5,
 office5:((k==='street5'&&f.hose5)||(k==='sewer5'&&f.pump5))&&clear,
 vent5:k==='office5'&&!f.vent5,note5:k==='office5'&&!f.note5,debris5:k==='office5'&&f.vent5&&f.note5&&!f.debris5&&clear,
 roof5:k==='office5'&&f.debris5,craneA5:k==='roof5'&&!f.craneA5,craneB5:k==='roof5'&&f.craneA5&&!!boss&&!f.escape5,
 escape5:k==='roof5'&&!f.escape5&&others41(this)&&(!boss||boss.pattern==='bound5'),
 antenna5:k==='roof5'&&f.escape5&&!f.radio5&&!f.antenna5,radio5:k==='roof5'&&f.escape5&&!f.radio5,endRest5:k==='roof5'&&f.radio5
 })[id];
};
const objective41=P41.objective;
P41.objective=function(){
 if(this.chapter!==5)return objective41.call(this);if(this.phase==='lost')return '작전 실패 · 마지막 휴식처 불러오기';
 if(this.rest)return this.story.complete?'CH.5 완료 · 도심 외곽 캠프':this.rest.type==='start'?'CH.5 시작 · 도심 진입 준비':'생존자 거점 · 정비 및 저장';
 const f=this.story.flags;
 switch(this.story.scene){
 case 'suburb5':return f.care5?'주변 감염체 정리 · 생존자 거점으로':'아이와 학생의 대피 계획 결정';
 case 'shelter5':return !f.leader5?'거점 책임자와 대화':!f.betrayal5?'창고/무전/격리 기록 조사 (선택) · 탈출 회의': '대체 경로 선택';
 case 'street5':return f.hose5?'감염체 정리 · 회사 진입':'화재 도로 · 소방 밸브 작동';
 case 'sewer5':return f.pump5?'감염체 정리 · 회사 진입':'배수 펌프 작동';
 case 'office5':return f.debris5?'옥상 비상계단으로': '환기 제어 · 배우자 흔적 · 감염체 정리 · 잔해 제거';
 case 'roof5':return f.radio5?'도심 외곽 캠프로':f.escape5?'중계 안테나 복구 (선택) · 옥상 무전기 조사':'크레인 전원/케이블로 거인 유도 또는 처치 · 탈출로 확보';
 }return '도심 탐색';
};
const choose41=P41.choose;
P41.choose=function(value){
 const id=this.story.choice,def=C41.choices[id];if(!def)return choose41.call(this,value);
 if(!def.options.some(([k])=>k===value))return false;
 const f=this.story.flags;this.story.choice=null;f[id]=value;this.story.history.push({id:'choice:'+id+':'+value,tick:this.tick});
 if(id==='care5'){f.childStatus='teacherCare';f.schoolGroup5=value==='teacher'?'harborConvoy':'outerShelter';this.notice='아이는 교사와 안전 구역에 남습니다.';}
 if(id==='betrayal5'){
  const incident=f.incident5??=HB.incident41(f);f.betrayalPrevented5=value==='intervene'&&!!f[evidence41[incident]];
  f.truckFailure5=f.betrayalPrevented5?'roadCollapse':incident;
  f.convoyRisk5=f.betrayalPrevented5?'lower':'elevated';
  f.suppliesSecured5=f.betrayalPrevented5;
  if(f.betrayalPrevented5)this.addDrop('supplies5','med',1100,440);
  else this.notice=incidentName41[incident]+' 발생 · 탈출 계획 변경';
  this.say(f.betrayalPrevented5?'prevent5':'failure5',8);
 }
 if(id==='route5')this.enterStory(value==='street'?'street5':'sewer5');
 return true;
};
const trans41=P41.transition;
P41.transition=function(p,o){
 if(this.chapter!==5||this.rest||o.kind!=='story')return trans41.call(this,p,o);if(!this.portalAllowed(o.id))return false;
 const f=this.story.flags;
 switch(o.id){
 case 'care5':case 'betrayal5':case 'route5':return this.requestChoice(o.id);
 case 'shelter5':this.enterStory('shelter5');return true;
 case 'leader5':f.leader5=true;this.say('shelter5',8);return true;
 case 'clue5a':case 'clue5b':case 'clue5c':{f[o.id]=true;const incident=f.incident5??=HB.incident41(f);if(evidence41[incident]===o.id){this.say(o.id,7);this.notice='사건과 연결되는 증거 확보';}else{this.bark={speaker:'주인공',text:'이 기록에는 당장 확인할 수 있는 이상이 없다.',until:this.storyClock+5};this.story.history.push({id:o.id+':checked',tick:this.tick});}return true;}
 case 'midRest5':return this.storyRest('mid',o);
 case 'hose5':case 'pump5':case 'vent5':f[o.id]=true;this.notice=o.label+' 완료';return true;
 case 'office5':this.enterStory('office5');return true;
 case 'note5':f.note5=true;this.say('note5',8);return true;
 case 'debris5':f.debris5=true;this.removeGate('debris5');return true;
 case 'roof5':this.enterStory('roof5');return true;
 case 'craneA5':f.craneA5=true;this.notice='크레인 전원 복구';return true;
 case 'craneB5':{const e=boss41(this);if(!e)return false;f.craneB5=true;e.pattern='lure5';e.targetX=780;e.targetY=430;e.patternTime=10;this.notice='케이블 구역으로 거인을 유도합니다.';return true;}
 case 'escape5':f.escape5=true;f.giantOutcome5=boss41(this)?'bound':'defeated';this.removeGate('craneGate5');this.notice='옥상 탈출 통로 확보';return true;
 case 'antenna5':f.antenna5=true;this.notice='중계 안테나 복구 · 수신 상태 개선';return true;
 case 'radio5':f.radio5=true;f.spouseSignal=f.antenna5&&f.note5?'confirmed':'unconfirmed';this.say(f.spouseSignal==='confirmed'?'signal5':'static5',9);return true;
 case 'endRest5':return this.storyRest('end',o);
 }return false;
};
const special41=HB.specialStep34;
HB.specialStep34=(w,e,p,visible,dt)=>{
 if(e.role!=='roofGiant5')return special41(w,e,p,visible,dt);
 if(w.story?.flags.escape5){e.moving=false;return true;}
 e.specialCD=Math.max(0,(e.specialCD||0)-dt);
 if(e.pattern==='lure5'){const d=Math.hypot(e.x-e.targetX,e.y-e.targetY);e.patternTime-=dt;
  if(d<28){e.pattern='bound5';e.patternTime=12;e.moving=false;return true;}
  if(e.patternTime<=0){e.pattern='idle';return true;}
  const t=HB.investigate(w,e,{x:e.targetX,y:e.targetY}),dx=t.x-e.x,dy=t.y-e.y,n=Math.hypot(dx,dy);if(n>1){w.slide(e,dx/n*Math.min(n,150*dt),dy/n*Math.min(n,150*dt));e.moving=true;}return true;
 }
 if(e.pattern==='bound5'){e.moving=false;e.patternTime-=dt;if(e.patternTime<=0){e.pattern='idle';e.specialCD=2;}return true;}
 if(e.pattern==='windup'){e.moving=false;e.patternTime-=dt;if(e.patternTime<=0){HB.area34(w,e.targetX,e.targetY,90,'acid',2);e.pattern='idle';e.specialCD=4;w.events.push('specialBlast');}return true;}
 if(visible&&e.specialCD<=0&&Math.hypot(p.x-e.x,p.y-e.y)<290){e.pattern='windup';e.patternTime=1.3;e.targetX=p.x;e.targetY=p.y;HB.releaseToken(w,e);w.events.push('warning');return true;}return false;
};
HB.hazards41=w=>{const f=w.story?.flags||{},k=w.story?.scene;if(w.rest||k==='street5'&&f.hose5||k==='office5'&&f.vent5)return [];return C41.hazards[k]||[];};
const step41=P41.step;
P41.step=function(actions,dt=HB.STEP){
 const old=this.map,rest=this.rest,choice=this.story.choice;step41.call(this,actions,dt);
 if(this.chapter!==5||old!==this.map||rest||choice||this.rest||this.story.choice||this.phase==='lost')return;
 for(const p of this.players){p.hazardCD41=Math.max(0,(p.hazardCD41||0)-dt);if(p.hazardCD41===0&&HB.hazards41(this).some(a=>Math.hypot(p.x-a.x,p.y-a.y)<a.r)){if(HB.hurtPlayer34(this,p,6)){p.hazardCD41=.8;this.notice='화재 위험 구역 · 벗어나세요';}}}
};
const rest41=P41.storyRest;
P41.storyRest=function(type,o){const ok=rest41.call(this,type,o);if(ok&&this.chapter===5)this.map.name=type==='end'?'도심 외곽 캠프 · CH.5 완료':type==='start'?'CH.5 · 도심 진입 준비':'생존자 거점 · 중간 휴식';return ok;};
const next41=HB.nextChapter;
HB.nextChapter=w=>{
 if(!w.storyMode||w.chapter!==4)return next41(w);
 if(!HB.safe(w)||!w.story.complete||w.rest.type!=='end')return null;
 const old=w.scenes.get('street');if(!old?.map?.storyKey)return null;
 Object.assign(w,{map:old.map,enemies:old.enemies,corpses:old.corpses,loot:old.loot,itemDrops:old.itemDrops,rest:null,chapter:5});
 w.story.complete=false;w.story.choice=null;w.story.flags.chapter41=5;w.story.flags.incident5=HB.incident41(w.story.flags);w.story.history.push({id:'chapter:5',tick:w.tick});w.enterStory('suburb5');
 if(!w.storyRest('start',{x:100,y:380}))throw Error('CH.5 시작 휴식처 진입 실패');w.safeRequested=null;return w;
};
const restore41=HB.restoreData;
HB.restoreData=d=>{if(d?.version==='0.0.40-beta1')d={...d,version:HB.VERSION};const w=restore41(d);if(w.storyMode&&w.chapter===5)w.map.name=w.story.complete?'도심 외곽 캠프 · CH.5 완료':w.rest?.type==='start'?'CH.5 · 도심 진입 준비':'생존자 거점 · 중간 휴식';return w;};
const draw41=HB.drawStory36;
HB.drawStory36=(c,w)=>{draw41(c,w);if(w.chapter!==5||w.rest)return;const f=w.story.flags,k=w.story.scene;
 if(k==='suburb5'&&!f.care5){HB.drawPerson36(c,290,330,'#849c86');HB.drawPerson36(c,325,330,'#cb9a75',true);}
 if(k==='shelter5'){HB.drawPerson36(c,230,325,'#9e8276');HB.drawPerson36(c,740,325,'#746c8b');HB.drawPerson36(c,1010,240,'#a8acb3');}
 for(const a of HB.hazards41(w)){c.save();c.fillStyle='#da5b2944';c.strokeStyle='#e6a164';c.setLineDash([6,5]);c.beginPath();c.arc(a.x,a.y,a.r,0,Math.PI*2);c.fill();c.stroke();c.restore();}
 if(k==='roof5'){c.save();c.strokeStyle='#b8a080';c.lineWidth=5;c.beginPath();c.moveTo(650,70);c.lineTo(780,430);c.stroke();c.restore();}
};
const campMap41=HB.camp36;
HB.camp36=f=>{const m=campMap41(f);if(f.chapter41!==5)return m;m.name='도심 외곽 캠프 · CH.5 완료';m.interior=false;m.district=true;m.tiles=m.tiles.map(row=>row.map(v=>({...v,kind:'ground'})));m.blocks=[...m.blocks.filter(b=>b.kind==='wall'),{x:80,y:75,w:125,h:55,kind:'furniture',style:'sofa'},{x:435,y:80,w:125,h:48,kind:'furniture',style:'desk'},{x:435,y:280,w:125,h:55,kind:'car'}];return m;};
const campDraw41=HB.drawCamp36;HB.drawCamp36=(c,w)=>{campDraw41(c,w);if(w.chapter===5&&w.story.flags.schoolGroup5==='outerShelter'){HB.drawPerson36(c,270,220,'#849c86',true);HB.drawPerson36(c,300,220,'#cb9a75',true);}};
const areas41=HB.drawAreas34;
HB.drawAreas34=(c,w)=>{areas41(c,w);if(w.story?.scene!=='roof5'||w.rest)return;for(const e of w.enemies.filter(e=>e.role==='roofGiant5'&&e.hp>0&&e.pattern==='windup')){c.save();c.strokeStyle='#e29a7c';c.fillStyle='#e29a7c33';c.beginPath();c.arc(e.targetX,e.targetY,90,0,Math.PI*2);c.fill();c.stroke();c.restore();}};
