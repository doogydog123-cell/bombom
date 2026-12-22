'use strict';
// CH3 hospital. All flags persist via the story save; no final economy or growth changes.
const P39=HB.StoryWorld.prototype,C39=HB.CH3;
const map39=HB.storyMap36;
HB.storyMap36=(key,seed=42)=>{
 const d=C39.maps[key];if(!d)return map39(key,seed);
 const [w,h]=d.size,rng=HB.rng(seed),m={seed,w,h,name:d.name,storyKey:key,interior:!d.out,district:!!d.out,buildings:[],blocks:[],rooms:[],containers:[],lamps:[],portals:[],tiles:Array.from({length:h/48},(_,y)=>Array.from({length:w/48},()=>({kind:d.out?(y>=4&&y<=10?'road':'ground'):'interior',shade:Math.floor(rng()*5)}))),director34:{pressure:0,cool:0,budget:0,spawned:0}};
 const b=(x,y,w,h,kind='wall',style,id)=>m.blocks.push({x,y,w,h,kind,style,id});
 b(0,0,w,14);b(0,h-14,w,14);b(0,0,14,h);b(w-14,0,14,h);for(const a of d.blocks||[])b(...a);
 for(const [x,y,w,h,name] of d.rooms||[])m.rooms.push({x,y,w,h,name});if(!d.out&&!m.rooms.length)m.rooms.push({x:14,y:14,w:w-28,h:h-28,name:d.name});
 for(const [id,x,y,name,items] of d.boxes||[]){const c={id,x,y,w:48,h:30,kind:'furniture',name,items:items.map(kind=>({kind,rarity:'common'})),searched:false,hold:.65};m.containers.push(c);m.blocks.push(c);}
 for(const [id,x,y,label] of d.portals)m.portals.push({id,x,y,label,kind:'story'});
 // Emergency lamps only; the ward gets extra light when the circuit is restored.
 for(let x=120;x<w-60;x+=360)m.lamps.push({x,y:h/2});return m;
};
for(const [key,d] of Object.entries(C39.maps))HB.storySpawn36[key]=d.spawn;
HB.PARTY37.father={name:'아버지',color:'#a8acb3',hp:75,speed:135,armed:false};
HB.SPECIAL.experiment3={name:'격리 실험체 · 임시',hp:430,speed:55,r:25,color:'#c5a1dc',scale:1.45};
const power39=f=>Number(!!f.genB3)+Number(!!f.genA3)+Number(!!f.genR3);
const clear39=w=>!w.enemies.some(e=>e.hp>0);
const raiders39=w=>w.enemies.some(e=>e.hp>0&&e.human39);
const make39=([id,x,y,kind,hp,role])=>{const e={id,x,y,r:kind==='runner'?10:13,kind,hp,max:hp,speed:kind==='runner'?122:66,active:false,attack:0,flash:0,aim:0};return role?HB.makeSpecial(e,role):e;};
const enter39=P39.enterStory;
P39.enterStory=function(key){
 const already=this.storyMaps.has(key);enter39.call(this,key);if(!C39.maps[key])return;
 this.chapter=3;const d=C39.maps[key];if(!already)this.enemies=d.enemies.map(make39);
 this.setPhase(({hospitalGate:'gate3',hospitalMain:'main3',hospitalBasement:'basement3',hospitalAnnex:'annex3',hospitalRoof:'roof3',hospitalWard:'ward3'})[key]);
 if(!already&&key==='hospitalGate')this.say('approach3',7);
 if(!already&&key==='hospitalWard')this.say('ward3',8);
};
const say39=P39.say;
P39.say=function(id,seconds=5){const l=C39.lines[id==='end'&&this.chapter===3?'end3':id];if(!l)return say39.call(this,id,seconds);this.bark={speaker:l[0],text:l[1],until:this.storyClock+seconds};this.story.history.push({id:id==='end'?'end3':id,tick:this.tick});};
const allowed39=P39.portalAllowed;
P39.portalAllowed=function(id){
 if(this.chapter!==3)return allowed39.call(this,id);if(this.rest||this.story.choice||this.phase==='lost')return false;
 const f=this.story.flags,k=this.story.scene,clear=clear39(this);
 const boss=this.enemies.find(e=>e.role==='experiment3'&&e.hp>0);
 return !!({
 hospitalGuard:k==='hospitalGate'&&!f.guard3&&clear,hospitalMain:k==='hospitalGate'&&f.guard3,
 research3:k==='hospitalMain'&&!f.record3,
 raider3:k==='hospitalMain'&&!f.raider3&&clear,keycard3:k==='hospitalMain'&&f.raider3&&!f.keycard3&&!raiders39(this),
 basement3:k==='hospitalMain',annex3:k==='hospitalMain',roof3:k==='hospitalMain',
 ward3:k==='hospitalMain'&&power39(f)===3&&f.keycard3&&clear,
 midRest3:k==='hospitalMain'&&clear,
 fuel3:k==='hospitalBasement'&&!f.fuel3,genB3:k==='hospitalBasement'&&f.fuel3&&!f.genB3&&clear,backB3:k==='hospitalBasement',
 fuse3:k==='hospitalAnnex'&&!f.fuse3,genA3:k==='hospitalAnnex'&&f.fuse3&&!f.genA3&&clear,backA3:k==='hospitalAnnex',
 relay3a:k==='hospitalRoof'&&!f.relay3a,relay3b:k==='hospitalRoof'&&!f.relay3b,genR3:k==='hospitalRoof'&&f.relay3a&&f.relay3b&&!f.genR3&&clear,backR3:k==='hospitalRoof',
 light3:k==='hospitalWard'&&!f.light3,sound3:k==='hospitalWard'&&f.light3&&!!boss&&!f.evacuate3,
 evacuate3:k==='hospitalWard'&&!f.evacuate3&&(!boss||(f.light3&&boss.pattern==='lured'))&&!this.enemies.some(e=>e.hp>0&&e.role!=='experiment3'),
 father3:k==='hospitalWard'&&f.evacuate3&&!f.father3,
 patient3:k==='hospitalWard'&&f.father3&&!f.patient3,
 endRest3:k==='hospitalWard'&&f.patient3&&f.evacuate3
 })[id];
};
const obj39=P39.objective;
P39.objective=function(){
 if(this.chapter!==3)return obj39.call(this);if(this.phase==='lost')return '작전 실패 · 마지막 휴식처 불러오기';
 if(this.rest)return this.story.complete?'CH.3 완료 · 병원 옥상 휴식처':this.rest.type==='start'?'CH.3 시작 · 병원 진입 준비':'본관 안전 구역 · 정비 및 저장';
 const f=this.story.flags;
 switch(this.story.scene){
 case 'hospitalGate':return f.guard3?'병원 본관으로 이동':'감염체 정리 · 병원 청년과 대화';
 case 'hospitalMain':return '발전기 '+power39(f)+'/3 · 키카드 '+(f.keycard3?'확보':raiders39(this)?'약탈자 제압':f.raider3?'수령 가능':'미확보')+(power39(f)===3&&f.keycard3?' · 격리 병동으로':' · 지하/별관/옥상 탐색');
 case 'hospitalBasement':return f.genB3?'본관 복귀':f.fuel3?'주변 적 정리 · 지하 발전기 가동':'연료 확보';
 case 'hospitalAnnex':return f.genA3?'본관 복귀':f.fuse3?'주변 적 정리 · 배전반 복구':'예비 퓨즈 확보';
 case 'hospitalRoof':return f.genR3?'본관 복귀':'차단기 '+(Number(!!f.relay3a)+Number(!!f.relay3b))+'/2 · 중계 전원 복구';
 case 'hospitalWard':return f.patient3?'병원 옥상 휴식처로':f.father3?'남은 환자의 의약품 결정':f.evacuate3?'아버지와 대화':'주변 감염체 정리 · 조명/방송으로 실험체 유인 또는 처치 · 환자 통로 확보';
 }return '병원 탐색';
};
const choose39=P39.choose;
P39.choose=function(value){
 const id=this.story.choice,def=C39.choices[id];if(!def)return choose39.call(this,value);
 if(!def.options.some(([k])=>k===value))return false;
 this.story.choice=null;const f=this.story.flags;f[id]=value;this.story.history.push({id:'choice:'+id+':'+value,tick:this.tick});
 if(id==='raider3'){
  if(value==='fight'){for(const [i,x,y] of [[0,590,160],[1,770,115]]){const e=make39([391+i,x,y,'walker',65]);e.human39=true;e.active=true;this.enemies.push(e);}this.say('fight3');}
  else{f.hospitalAid3='shared';this.say('trade3');}
 }
 if(id==='father3'){
  f.fatherJoined=value==='join';f.fatherStatus=value==='join'?'withParty':'hospital';f.patientsTransferred=3;
  if(value==='join'&&!HB.party37(this).some(q=>q.id==='father'))HB.party37(this).push({id:'father',x:1300,y:310,r:11,hp:75,status:'active',order:'follow',cool:0,down:false});
  this.say(value==='join'?'join3':'stay3',7);
 }
 if(id==='patient3'){
  f.patientAid3=value==='share'?'leftAtHospital':'carried';if(value==='carry')this.addDrop('hospitalCarry3','med',1320,475);this.notice=value==='share'?'의약품을 병원에 남겼습니다.':'이동 일행용 의약품을 확보했습니다.';
 }
 return true;
};
const trans39=P39.transition;
P39.transition=function(p,o){
 if(this.chapter!==3||this.rest||o.kind!=='story')return trans39.call(this,p,o);if(!this.portalAllowed(o.id))return false;
 const f=this.story.flags;
 switch(o.id){
 case 'hospitalGuard':f.guard3=true;this.say('camp3',8);return true;
 case 'hospitalMain':this.enterStory('hospitalMain');return true;
 case 'basement3':this.enterStory('hospitalBasement');return true;
 case 'annex3':this.enterStory('hospitalAnnex');return true;
 case 'roof3':this.enterStory('hospitalRoof');return true;
 case 'backB3':case 'backA3':case 'backR3':this.enterStory('hospitalMain');return true;
 case 'raider3':case 'father3':case 'patient3':return this.requestChoice(o.id);
 case 'research3':f.record3=true;this.say('record3',8);return true;
 case 'keycard3':f.keycard3=true;if(f.raider3==='fight'){f.hospitalAid3='seized';this.addDrop('hospitalSeized3','med',710,145);}this.notice='격리 병동 키카드 확보';return true;
 case 'fuel3':case 'fuse3':case 'relay3a':case 'relay3b':f[o.id]=true;this.notice=o.label+' 완료';return true;
 case 'genB3':case 'genA3':case 'genR3':f[o.id]=true;this.notice='전력 복구 '+power39(f)+'/3';if(power39(f)===3)this.say('power3');return true;
 case 'midRest3':return this.storyRest('mid',o);
 case 'ward3':this.enterStory('hospitalWard');return true;
 case 'light3':f.light3=true;this.map.lamps.push({x:390,y:185},{x:790,y:610},{x:1000,y:380});{const e=this.enemies.find(e=>e.role==='experiment3'&&e.hp>0);if(e){e.pattern='stunned';e.patternTime=2.5;}}this.say('light3');return true;
 case 'sound3':{const e=this.enemies.find(e=>e.role==='experiment3'&&e.hp>0);if(!e)return false;e.pattern='lureMove';e.targetX=790;e.targetY=610;e.patternTime=12;f.sound3=(f.sound3||0)+1;this.say('sound3');return true;}
 case 'evacuate3':f.evacuate3=true;f.experimentOutcome3=this.enemies.some(e=>e.role==='experiment3'&&e.hp>0)?'lured':'defeated';this.removeGate('patientGate3');this.notice='환자 통로 확보 · 안전 병동으로';return true;
 case 'endRest3':return this.storyRest('end',o);
 }
 return false;
};
const special39=HB.specialStep34;
HB.specialStep34=(w,e,p,visible,dt)=>{
 if(e.role!=='experiment3')return special39(w,e,p,visible,dt);
 const f=w.story?.flags||{};e.specialCD=Math.max(0,(e.specialCD||0)-dt);
 if(e.pattern==='lureMove'){
  const target={x:e.targetX,y:e.targetY},d=Math.hypot(e.x-target.x,e.y-target.y);e.patternTime-=dt;
  if(d<30){e.pattern='lured';e.patternTime=12;e.moving=false;return true;}
  if(e.patternTime<=0){e.pattern='idle';return true;}
  const t=HB.investigate(w,e,target),dx=t.x-e.x,dy=t.y-e.y,n=Math.hypot(dx,dy);if(n>1){w.slide(e,dx/n*Math.min(n,160*dt),dy/n*Math.min(n,160*dt));e.aim=Math.atan2(dy,dx);e.moving=true;}return true;
 }
 if(e.pattern==='lured'||e.pattern==='stunned'){e.moving=false;e.patternTime-=dt;if(e.patternTime<=0){e.pattern='idle';e.specialCD=2;}return true;}
 if(f.evacuate3){e.moving=false;return true;} // contained by the isolation control after safe route opens
 if(e.pattern==='windup'){e.moving=false;e.patternTime-=dt;if(e.patternTime<=0){HB.area34(w,e.targetX,e.targetY,f.light3?68:88,'acid',3);e.pattern='idle';e.specialCD=4;w.events.push('specialBlast');}return true;}
 if(visible&&e.specialCD<=0&&Math.hypot(e.x-p.x,e.y-p.y)<260){e.pattern='windup';e.patternTime=f.light3?1.4:.9;e.targetX=p.x;e.targetY=p.y;HB.releaseToken(w,e);w.events.push('warning');return true;}return false;
};
const rest39=P39.storyRest;
P39.storyRest=function(type,o){const ok=rest39.call(this,type,o);if(ok&&this.chapter===3)this.map.name=type==='end'?'병원 옥상 캠프 · CH.3 완료':type==='start'?'CH.3 · 병원 진입 준비':'본관 안전 구역 · 중간 휴식';return ok;};
const next39=HB.nextChapter;
HB.nextChapter=w=>{
 if(!w.storyMode||w.chapter!==2)return next39(w);
 if(!HB.safe(w)||!w.story.complete||w.rest.type!=='end')return null;
 const old=w.scenes.get('street');if(!old?.map?.storyKey)return null;
 Object.assign(w,{map:old.map,enemies:old.enemies,corpses:old.corpses,loot:old.loot,itemDrops:old.itemDrops,rest:null,chapter:3});
 w.story.complete=false;w.story.choice=null;w.story.flags.chapter39=3;w.story.history.push({id:'chapter:3',tick:w.tick});w.enterStory('hospitalGate');
 if(!w.storyRest('start',{x:100,y:350}))throw Error('CH.3 시작 휴식처 진입 실패');w.safeRequested=null;return w;
};
const restore39=HB.restoreData;
HB.restoreData=d=>{if(d?.version==='0.0.38-beta1')d={...d,version:HB.VERSION};const w=restore39(d);if(w.storyMode&&w.chapter===3)w.map.name=w.story.complete?'병원 옥상 캠프 · CH.3 완료':w.rest?.type==='start'?'CH.3 · 병원 진입 준비':'본관 안전 구역 · 중간 휴식';return w;};
const draw39=HB.drawStory36;
HB.drawStory36=(c,w)=>{draw39(c,w);if(w.chapter!==3||w.rest)return;const f=w.story.flags,k=w.story.scene;
 if(k==='hospitalGate')HB.drawPerson36(c,900,305,'#7a858d');
 if(k==='hospitalMain'&&!f.raider3)HB.drawPerson36(c,735,140,'#8b735c');
 if(k==='hospitalWard'){if(!f.father3||f.father3==='stay')HB.drawPerson36(c,1300,310,'#a8acb3');if(!f.father3)for(const x of [1230,1345,1390])HB.drawPerson36(c,x,500,'#8c928b',true);}
 for(const e of w.enemies.filter(e=>e.human39&&e.hp>0)){c.save();c.fillStyle='#f0b595';c.font='bold 11px sans-serif';c.textAlign='center';c.fillText('약탈자 · 임시',e.x,e.y-65);c.restore();}
};
const camp39=HB.drawCamp36;HB.drawCamp36=(c,w)=>{camp39(c,w);if(w.chapter===3&&w.story.flags.fatherJoined)HB.drawPerson36(c,270,220,'#a8acb3',true);};

// Rooftop rest is a separate greybox layout, reused on save restore.
const campMap39=HB.camp36;
HB.camp36=f=>{const m=campMap39(f);if(f.chapter39!==3)return m;
 m.name='병원 옥상 캠프 · CH.3 완료';m.tiles=m.tiles.map(row=>row.map(v=>({...v,kind:'interior'})));
 m.blocks=[...m.blocks.filter(b=>b.kind==='wall'),{x:85,y:65,w:130,h:60,kind:'building'},{x:425,y:260,w:128,h:72,kind:'building'},{x:420,y:82,w:125,h:48,kind:'furniture',style:'desk'},{x:75,y:285,w:95,h:40,kind:'furniture',style:'bed'}];
 m.lamps=[{x:336,y:170},{x:145,y:200},{x:605,y:85}];return m;
};
// Keep hostile human proxies visibly distinct from infected even before dedicated art exists.
const enemyArt39=HB.Art.enemy;
HB.Art.enemy=function(c,e,t,dead=false){
 if(!e.human39)return enemyArt39.call(this,c,e,t,dead);
 if(dead){c.save();c.translate(e.x,e.y);c.rotate(.85);HB.drawPerson36(c,0,0,'#725b4d',true);c.restore();return true;}
 HB.drawPerson36(c,e.x,e.y,'#a16c4e');c.save();c.fillStyle='#e7b091';c.fillRect(e.x-14,e.y-45,28*HB.clamp(e.hp/e.max,0,1),3);c.restore();return true;
};
const areaDraw39=HB.drawAreas34;
HB.drawAreas34=(c,w)=>{areaDraw39(c,w);if(w.story?.scene!=='hospitalWard'||w.rest)return;
 for(const e of w.enemies.filter(e=>e.role==='experiment3'&&e.hp>0)){
  c.save();c.textAlign='center';c.font='bold 11px sans-serif';
  if(e.pattern==='lureMove'||e.pattern==='lured'){c.strokeStyle='#a8c9da';c.setLineDash([5,5]);c.beginPath();c.moveTo(e.x,e.y);c.lineTo(790,610);c.stroke();c.fillStyle='#b9e0ef';c.fillText(e.pattern==='lured'?'유인 성공 · 환자 통로 확보':'방송 소리로 이동 중',e.x,e.y-105);}
  if(e.pattern==='windup'){c.strokeStyle='#e29a7c';c.fillStyle='#e29a7c33';c.beginPath();c.arc(e.targetX,e.targetY,w.story.flags.light3?68:88,0,Math.PI*2);c.fill();c.stroke();}
  c.restore();
 }
};
