'use strict';
// CH4 group evacuation: no individual child combat AI or mandatory casualties.
const P40=HB.StoryWorld.prototype,C40=HB.CH4;
const map40=HB.storyMap36;
HB.storyMap36=(key,seed=42)=>{
 const d=C40.maps[key];if(!d)return map40(key,seed);
 const [w,h]=d.size,rng=HB.rng(seed),m={seed,w,h,name:d.name,storyKey:key,interior:!d.out,district:!!d.out,buildings:[],blocks:[],rooms:[],containers:[],lamps:[],portals:[],tiles:Array.from({length:h/48},(_,y)=>Array.from({length:w/48},()=>({kind:d.out?(y>=6&&y<=11?'road':'ground'):'interior',shade:Math.floor(rng()*5)}))),director34:{pressure:0,cool:0,budget:0,spawned:0}};
 for(const a of [[0,0,w,14],[0,h-14,w,14],[0,0,14,h],[w-14,0,14,h],...d.blocks]){const [x,y,w,h,kind='wall',style,id]=a;m.blocks.push({x,y,w,h,kind,style,id});}
 for(const [x,y,w,h,name] of d.rooms||[])m.rooms.push({x,y,w,h,name});if(!d.out&&!m.rooms.length)m.rooms.push({x:14,y:14,w:w-28,h:h-28,name:d.name});
 for(const [id,x,y,name,items] of d.boxes||[]){const c={id,x,y,w:48,h:30,kind:'furniture',name,items:items.map(kind=>({kind,rarity:'common'})),searched:false,hold:.65};m.containers.push(c);m.blocks.push(c);}
 for(const [id,x,y,label] of d.portals)m.portals.push({id,x,y,label,kind:'story'});
 for(let x=120;x<w-60;x+=300)m.lamps.push({x,y:h/2});return m;
};
for(const [key,d] of Object.entries(C40.maps))HB.storySpawn36[key]=d.spawn;
HB.SPECIAL.gymCrawler4={name:'체육관 감염체 · 임시',hp:480,speed:76,r:28,color:'#c6a0a2',scale:1.5};
const make40=([id,x,y,kind,hp,role])=>{const e={id,x,y,r:kind==='runner'?10:13,kind,hp,max:hp,speed:kind==='runner'?122:66,active:false,attack:0,flash:0,aim:0};return role?HB.makeSpecial(e,role):e;};
const enter40=P40.enterStory;
P40.enterStory=function(key){
 const already=this.storyMaps.has(key);enter40.call(this,key);if(!C40.maps[key])return;
 this.chapter=4;const d=C40.maps[key];if(!already)this.enemies=d.enemies.map(make40);
 this.setPhase(({school:'school4',gymShelter:'shelter4',residential4:'escort4',gymDefense:'defense4'})[key]);
 if(!already&&key==='school')this.say('approach4',7);
 if(!already&&key==='gymDefense')this.say('gym4',7);
};
const say40=P40.say;
P40.say=function(id,seconds=5){const key=id==='end'&&this.chapter===4?'end4':id,l=C40.lines[key];if(!l)return say40.call(this,id,seconds);this.bark={speaker:l[0],text:l[1],until:this.storyClock+seconds};this.story.history.push({id:key,tick:this.tick});};
const clear40=w=>!w.enemies.some(e=>e.hp>0);
const sector40=(w,limit)=>!w.enemies.some(e=>e.hp>0&&e.x<limit);
const group40=f=>f.schoolGroup4??={students:68,stage:'gym',residents:0,evacuated:0};
const allowed40=P40.portalAllowed;
P40.portalAllowed=function(id){
 if(this.chapter!==4)return allowed40.call(this,id);if(this.rest||this.story.choice||this.phase==='lost')return false;
 const f=this.story.flags,k=this.story.scene,clear=clear40(this);
 return !!({
 bear4:k==='school'&&!f.bear4,trace4:k==='school'&&f.bear4&&!f.trace4,gym4:k==='school'&&f.trace4&&clear,
 reunion4:k==='gymShelter'&&!f.childFound4,teacher4:k==='gymShelter'&&f.childFound4&&!f.teacher4,
 midRest4:k==='gymShelter'&&f.teacher4&&clear,residential4:k==='gymShelter'&&f.teacher4,
 route4a:k==='residential4'&&!f.route4a&&sector40(this,660),route4b:k==='residential4'&&f.route4a&&!f.route4b&&sector40(this,1070),
 resident4:k==='residential4'&&f.route4b&&!f.resident4&&clear,returnGym4:k==='residential4'&&f.resident4&&clear,
 defense4:k==='gymDefense'&&!f.defenseStarted4&&!f.defenseDone4,decoy4:k==='gymDefense'&&f.defenseStarted4&&!f.defenseDone4&&!f.decoy4,
 exitGym4:k==='gymDefense'&&f.defenseDone4&&!f.exitGym4,sos4:k==='gymDefense'&&f.exitGym4&&!f.sos4,endRest4:k==='gymDefense'&&f.sos4
 })[id];
};
const obj40=P40.objective;
P40.objective=function(){
 if(this.chapter!==4)return obj40.call(this);if(this.phase==='lost')return '작전 실패 · 마지막 휴식처 불러오기';
 if(this.rest)return this.story.complete?'CH.4 완료 · 학생 대피 캠프':this.rest.type==='start'?'CH.4 시작 · 학교 진입 준비':'체육관 안전 구역 · 정비 및 저장';
 const f=this.story.flags;
 switch(this.story.scene){
 case 'school':return !f.bear4?'교실에서 곰인형 찾기':!f.trace4?'복도의 대피 흔적 확인':'감염체 정리 · 체육관으로';
 case 'gymShelter':return !f.childFound4?'아이와 재회':!f.teacher4?'교사와 대화':'휴식 또는 주택가 진입';
 case 'residential4':return !f.route4a?'첫 골목의 감염체 정리':!f.route4b?'두 번째 골목의 감염체 정리':!f.resident4?'주변 정리 · 고립 주민과 대화':'체육관 복귀';
 case 'gymDefense':return f.sos4?'학생 대피 캠프로':f.exitGym4?'회사 건물 SOS 확인':f.defenseDone4?'열린 통로로 학생 대피 확인':f.defenseStarted4?'대피 방어 · 남은 '+Math.ceil(f.defenseTime4)+'초 · 대피 '+group40(f).evacuated+'/'+(group40(f).students+group40(f).residents)+' · 방송 유도 또는 적 소탕':'대피 방송 시작';
 }return '학교 탐색';
};
const choose40=P40.choose;
P40.choose=function(value){
 const id=this.story.choice;if(id!=='resident4')return choose40.call(this,value);
 if(!C40.choices[id].options.some(([k])=>k===value))return false;
 this.story.choice=null;const f=this.story.flags,g=group40(f);f.resident4=value;g.residents=value==='escort'?3:2;f.residentStayed4=value==='respect';f.residentInvited4=value==='escort';g.stage='returning';this.story.history.push({id:'choice:'+id+':'+value,tick:this.tick});this.say('resident4');return true;
};
const trans40=P40.transition;
P40.transition=function(p,o){
 if(this.chapter!==4||this.rest||o.kind!=='story')return trans40.call(this,p,o);if(!this.portalAllowed(o.id))return false;
 const f=this.story.flags,g=group40(f);
 switch(o.id){
 case 'bear4':case 'trace4':f[o.id]=true;this.say(o.id,7);return true;
 case 'gym4':this.enterStory('gymShelter');return true;
 case 'reunion4':f.childFound4=true;f.childStatus='teacherCare';this.say('reunion4',9);return true;
 case 'teacher4':f.teacher4=true;this.say('teacher4',7);return true;
 case 'midRest4':return this.storyRest('mid',o);
 case 'residential4':this.enterStory('residential4');return true;
 case 'route4a':case 'route4b':f[o.id]=true;g.stage=o.id==='route4a'?'alleyA':'alleyB';this.say('route4');return true;
 case 'resident4':return this.requestChoice(o.id);
 case 'returnGym4':this.enterStory('gymDefense');return true;
 case 'defense4':f.defenseStarted4=true;f.defenseTime4=30;g.stage='evacuating';g.evacuated=0;this.say('gym4');return true;
 case 'decoy4':{f.decoy4=true;const e=this.enemies.find(e=>e.role==='gymCrawler4'&&e.hp>0);if(e){e.pattern='lure4';e.patternTime=5;e.targetX=760;e.targetY=140;}this.notice='방송으로 감염체의 시선을 돌렸습니다.';return true;}
 case 'exitGym4':f.exitGym4=true;g.stage='safe';g.evacuated=g.students+g.residents;f.childStatus='evacuated';this.say('evac4');return true;
 case 'sos4':f.sos4=true;f.spouseSignal='unconfirmed';this.say('sos4',9);return true;
 case 'endRest4':return this.storyRest('end',o);
 }return false;
};
const special40=HB.specialStep34;
HB.specialStep34=(w,e,p,visible,dt)=>{
 if(e.role!=='gymCrawler4')return special40(w,e,p,visible,dt);
 if(w.story?.flags.defenseDone4){e.moving=false;return true;}
 e.specialCD=Math.max(0,(e.specialCD||0)-dt);
 if(e.pattern==='lure4'){const t=HB.investigate(w,e,{x:e.targetX,y:e.targetY}),dx=t.x-e.x,dy=t.y-e.y,n=Math.hypot(dx,dy);if(n>1){w.slide(e,dx/n*Math.min(n,140*dt),dy/n*Math.min(n,140*dt));e.moving=true;}e.patternTime-=dt;if(e.patternTime<=0){e.pattern='idle';e.specialCD=1.5;}return true;}
 if(e.pattern==='windup'){e.moving=false;e.patternTime-=dt;if(e.patternTime<=0){HB.area34(w,e.targetX,e.targetY,82,'acid',2.5);e.pattern='idle';e.specialCD=3.5;w.events.push('specialBlast');}return true;}
 if(visible&&e.specialCD<=0&&Math.hypot(p.x-e.x,p.y-e.y)<300){e.pattern='windup';e.patternTime=1.4;e.targetX=p.x;e.targetY=p.y;HB.releaseToken(w,e);w.events.push('warning');return true;}return false;
};
const step40=P40.step;
P40.step=function(actions,dt=HB.STEP){
 const old=this.map,rest=this.rest,choice=this.story.choice;step40.call(this,actions,dt);
 if(this.chapter!==4||old!==this.map||rest||choice||this.rest||this.story.choice||this.phase==='lost'||this.story.scene!=='gymDefense')return;
 const f=this.story.flags;if(!f.defenseStarted4||f.defenseDone4)return;
 f.defenseTime4=Math.max(0,f.defenseTime4-dt);const g=group40(f);g.evacuated=Math.floor((g.students+g.residents)*Math.min(3,Math.floor((30-f.defenseTime4+1e-6)/10))/3);
 if(f.defenseTime4<=0||clear40(this)){f.defenseDone4=true;f.defenseOutcome4=clear40(this)?'cleared':'held';f.defenseTime4=0;g.evacuated=g.students+g.residents;this.removeGate('gymGate4');this.notice='대피 통로 확보';}
};
const rest40=P40.storyRest;
P40.storyRest=function(type,o){const ok=rest40.call(this,type,o);if(ok&&this.chapter===4)this.map.name=type==='end'?'학생 대피 캠프 · CH.4 완료':type==='start'?'CH.4 · 학교 진입 준비':'체육관 안전 구역 · 중간 휴식';return ok;};
const next40=HB.nextChapter;
HB.nextChapter=w=>{
 if(!w.storyMode||w.chapter!==3)return next40(w);
 if(!HB.safe(w)||!w.story.complete||w.rest.type!=='end')return null;
 const old=w.scenes.get('street');if(!old?.map?.storyKey)return null;
 Object.assign(w,{map:old.map,enemies:old.enemies,corpses:old.corpses,loot:old.loot,itemDrops:old.itemDrops,rest:null,chapter:4});
 w.story.complete=false;w.story.choice=null;w.story.flags.chapter40=4;w.story.history.push({id:'chapter:4',tick:w.tick});w.enterStory('school');
 if(!w.storyRest('start',{x:100,y:380}))throw Error('CH.4 시작 휴식처 진입 실패');w.safeRequested=null;return w;
};
const restore40=HB.restoreData;
HB.restoreData=d=>{if(d?.version==='0.0.39-beta1')d={...d,version:HB.VERSION};const w=restore40(d);if(w.storyMode&&w.chapter===4)w.map.name=w.story.complete?'학생 대피 캠프 · CH.4 완료':w.rest?.type==='start'?'CH.4 · 학교 진입 준비':'체육관 안전 구역 · 중간 휴식';return w;};
const draw40=HB.drawStory36;
HB.drawStory36=(c,w)=>{draw40(c,w);if(w.chapter!==4||w.rest)return;const f=w.story.flags,k=w.story.scene,g=f.schoolGroup4;
 if(k==='gymShelter'){HB.drawPerson36(c,780,400,'#849c86');HB.drawPerson36(c,780,290,'#cb9a75',true);for(let i=0;i<8;i++)HB.drawPerson36(c,550+i%4*52,270+Math.floor(i/4)*55,'#a4a69d',true);}
 if(k==='residential4'&&!f.resident4)for(let i=0;i<3;i++)HB.drawPerson36(c,1130+i*30,310,'#ac9a83',true);
 if(k==='residential4'&&g){const x=g.stage==='alleyA'?425:g.stage==='alleyB'?820:g.stage==='returning'?1150:115;for(let i=0;i<4;i++)HB.drawPerson36(c,x-25+i*17,560,'#a4a69d',true);}
 if(k==='gymDefense'&&f.defenseStarted4&&g){const count=Math.ceil(6*g.evacuated/(g.students+g.residents));for(let i=0;i<count;i++)HB.drawPerson36(c,1250+i%3*45,215+Math.floor(i/3)*50,'#a4a69d',true);}
 if(g){c.save();c.fillStyle='#d8e0d3';c.font='bold 12px sans-serif';c.fillText('대피 집단 · '+g.students+'명 + 주민 '+g.residents+'명',80,44);c.restore();}
};
const campMap40=HB.camp36;
HB.camp36=f=>{const m=campMap40(f);if(f.chapter40!==4)return m;m.name='학생 대피 캠프 · CH.4 완료';m.interior=false;m.district=true;m.tiles=m.tiles.map(row=>row.map(v=>({...v,kind:'ground'})));m.blocks=[...m.blocks.filter(b=>b.kind==='wall'),{x:75,y:75,w:125,h:55,kind:'furniture',style:'sofa'},{x:445,y:80,w:125,h:48,kind:'furniture',style:'desk'},{x:435,y:280,w:125,h:55,kind:'car'}];return m;};
const campDraw40=HB.drawCamp36;HB.drawCamp36=(c,w)=>{campDraw40(c,w);if(w.chapter===4&&w.story.flags.childFound4){HB.drawPerson36(c,245,230,'#cb9a75',true);HB.drawPerson36(c,285,220,'#849c86',true);for(let i=0;i<5;i++)HB.drawPerson36(c,405+i%3*48,205+Math.floor(i/3)*46,'#a4a69d',true);}};
const areas40=HB.drawAreas34;
HB.drawAreas34=(c,w)=>{areas40(c,w);if(w.story?.scene!=='gymDefense'||w.rest)return;for(const e of w.enemies.filter(e=>e.role==='gymCrawler4'&&e.hp>0&&e.pattern==='windup')){c.save();c.strokeStyle='#e29a7c';c.fillStyle='#e29a7c33';c.beginPath();c.arc(e.targetX,e.targetY,82,0,Math.PI*2);c.fill();c.stroke();c.restore();}};
