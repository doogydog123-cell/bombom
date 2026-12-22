'use strict';
// YAR43: first-chapter authored side episode, lobby siege and non-modal exploration HUD.
const P43=HB.StoryWorld.prototype;
const Q43=w=>w.story.flags.side43??={accepted:false,done:false,parts:[0,0,0,0]};
const L43=w=>w.story.flags.lobby43??={stage:'prep',wave:0,time:0,cut:false};
const track43=w=>w.story.flags.track43??={maps:{},rooms:{},found:{},searched:{},hints:0};
const say43=(w,speaker,text,seconds=7)=>{w.bark={speaker,text,until:w.storyClock+seconds};w.notice=text;};
const port43=(m,id,x,y,label,secret=false)=>m.portals.push({id,x,y,label,kind:'story',secret43:secret});
const box43=(m,id,x,y,name,kinds)=>{const b={id,x,y,w:48,h:30,kind:'furniture',name,items:kinds.map(k=>typeof k==='string'?{kind:k,rarity:'common'}:{rarity:'common',...k}),searched:false,hold:.55};m.blocks.push(b);m.containers.push(b);};
const block43=(m,x,y,w,h,kind='wall',id=null,style=null)=>m.blocks.push({x,y,w,h,kind,id,style});
const branch43={gun1:[105,610],gun2:[105,610],gun3:[105,610]};
Object.assign(HB.storySpawn36,branch43);
const lost43=[['gun2',160,115],['gun2',765,460],['gun3',760,120],['gun3',180,460],['gun1',775,480]];
HB.lostPart43=seed=>lost43[Math.floor(HB.rng((seed>>>0)^0x435eed)()*lost43.length)];
const map43=HB.storyMap36;
HB.storyMap36=(key,seed=42)=>{
 if(!(key in branch43)){
  const m=map43(key,seed);
  if(key==='lobby'){
   m.siege43=true;port43(m,'security43',105,320,'호텔 보안실');port43(m,'lobbyStart43',485,530,'셔터 작동');
   port43(m,'lobbyCut43',890,220,'경보 차단');port43(m,'lobbySupply43',125,555,'예비 탄약');
   port43(m,'lobbyBarr43',470,395,'임시 바리케이드');
   box43(m,'lobby-kit43',70,150,'보안 장비함',['shell','shell','pistolAmmo','med']);
  }
  if(key==='street')port43(m,'gun1',560,172,'총기 정비점');
  if(key==='hotel'){port43(m,'secret43',1075,220,'투숙객의 숨겨진 기록',true);box43(m,'hotel-30543',630,545,'침대 옆 서랍',['food','metal']);}
  return m;
 }
 const W=960,H=672,rng=HB.rng(seed);
 const m={seed,w:W,h:H,name:'총기 정비점 · '+key.slice(-1)+'F',storyKey:key,interior:true,district:false,buildings:[],blocks:[],rooms:[],containers:[],lamps:[],portals:[],tiles:Array.from({length:14},()=>Array.from({length:20},()=>({kind:'interior',shade:Math.floor(rng()*5)}))),director34:{pressure:0,cool:0,budget:0,spawned:0}};
 const b=(...a)=>block43(m,...a),pt=(...a)=>port43(m,...a),box=(...a)=>box43(m,...a);
 b(0,0,W,14);b(0,H-14,W,14);b(0,0,14,H);b(W-14,0,14,H);
 // Public corridor on left; real door gaps to two rooms, independent up/down stairs.
 b(300,14,14,105);b(300,215,14,220);b(300,535,14,123);
 b(314,335,632,14);
 m.rooms.push({x:14,y:14,w:286,h:644,name:'계단 및 복도'},{x:314,y:14,w:632,h:321,name:key==='gun1'?'정비 매장':key==='gun2'?'직원 사무실':'부품 창고'},{x:314,y:349,w:632,h:309,name:key==='gun1'?'작업대':key==='gun2'?'물류 휴게실':'잠긴 보관실'});
 b(370,70,120,38,'furniture',null,'desk');b(575,380,100,38,'furniture',null,'desk');
 pt(key==='gun1'?'gunExit43':'gunDown43',105,630,'아래층 / 출구');
 if(key!=='gun3')pt('gunUp43',105,60,'위층 계단');
 if(key==='gun1'){pt('tech43',430,185,'정비 기술자');pt('work43',455,480,'정비 작업대');box('gun1-food43',865,235,'매장 서랍',['food']);}
 if(key==='gun2'){box('gun2-office43',470,110,'사무실 캐비닛',['pistolAmmo','metal','food']);box('gun2-stock43',810,520,'물류 선반',['shell','med','spring']);pt('gunClue43',420,475,'떨어진 공구 흔적');}
 if(key==='gun3'){
  pt('metal43',460,170,'금속 부품 ×3');pt('precision43',765,220,'정밀 부품 ×2');pt('tool43',780,540,'잠긴 보관함');pt('toolKey43',450,485,'창고 보관함 열쇠');
  box('gun3-stock43',825,85,'창고 보급함',['pistolAmmo','shell','med']);
 }
 const [lost,x,y]=HB.lostPart43(seed);if(key===lost)pt('lostPart43',x,y,'분실 부품 상자',true);
 for(let x=120;x<W;x+=260)for(let y=105;y<H;y+=220)m.lamps.push({x,y});
 return m;
};
const enter43=P43.enterStory;
P43.enterStory=function(key){
 const old=this.story?.scene,saved=this.storyMaps.has(key);enter43.call(this,key);
 if(this.chapter!==1)return;
 if(key in branch43){
  this.setPhase('gunQuest43');
  if(!saved&&key!=='gun1')this.enemies=(key==='gun2'?[[4501,650,180,'walker',45],[4502,630,500,'runner',35]]:[[4511,650,180,'walker',50],[4512,620,510,'walker',45],[4513,850,430,'runner',38]]).map(a=>enemy36(...a));
  if(old in branch43&&Number(old.slice(-1))>Number(key.slice(-1))){const p=this.players[0];p.x=105;p.y=105;}
 }else if(key==='street'&&old in branch43){this.setPhase('street');const p=this.players[0];p.x=560;p.y=202;for(const [i,q] of HB.party37(this).entries()){if(q.status==='active'){q.x=560+(i%2?1:-1)*(35+i*12);q.y=240;q.order='follow';}}}
 track43(this).maps[key]=true;
};
HB.quest43=w=>{
 if(!w?.storyMode||w.chapter!==1)return null;
 const q=Q43(w);if(!q.accepted||q.done)return null;
 const req=[3,2,1,1],names=['금속 부품','정밀 부품','개조용 공구','분실 부품 상자'];
 return {title:'용케 살아남았군',lines:q.parts.every((v,i)=>v>=req[i])?['1층 정비 기술자에게 돌아가기']:names.map((n,i)=>`${q.parts[i]>=req[i]?'✓ ':'· '}${n} ${q.parts[i]}/${req[i]}`)};
};
const allow43=P43.portalAllowed;
P43.portalAllowed=function(id){
 if(this.chapter!==1||this.rest||this.story.choice||this.phase==='lost')return allow43.call(this,id);
 const key=this.story.scene,f=this.story.flags,q=Q43(this);
 if(key==='hotel'&&id==='secret43')return !f.secret43&&['stairs','gun','reload'].includes(this.story.phase);
 if(key==='lobby'&&this.map.siege43){
  const l=L43(this);
  if(id==='security43')return !l.security;
  if(id==='lobbyStart43')return l.security&&l.stage==='prep'&&!!f.elder;
  if(id==='lobbyCut43')return l.stage==='fight'&&!l.cut;
  if(id==='lobbySupply43')return l.stage==='fight'&&!l.supply;
  if(id==='lobbyBarr43')return l.stage==='prep'&&!l.barr;
  if(id==='garage'&&l.stage!=='done')return false;
  if(id==='midRest'&&l.stage==='fight')return false;
 }
 if(key==='street'&&id==='gun1')return true;
 if(key in branch43){
  if(id==='gunExit43'||id==='gunDown43'||id==='gunUp43')return true;
  if(id==='tech43')return !q.accepted||!q.done;
  if(id==='work43')return q.accepted&&!q.done&&q.parts.every((v,i)=>v>=[3,2,1,1][i]);
  return q.accepted&&!q.done&&({metal43:q.parts[0]===0,precision43:q.parts[1]===0,toolKey43:!q.key,tool43:!!q.key&&q.parts[2]===0,lostPart43:q.parts[3]===0,gunClue43:!q.clue})[id]===true;
 }
 return allow43.call(this,id);
};
HB.CH1.choices.mod43={title:'권총 첫 개조',text:'재료는 충분해. 어떤 부분부터 손볼까? 첫 개조는 무료다.',options:[['mag','탄창 · +1발'],['noise','소음 · 감소'],['stability','안정성 · 개선']]};
const choose43=P43.choose;
P43.choose=function(value){
 if(this.story.choice==='mod43'){
  const q=Q43(this),p=this.players[0];
  if(!['mag','noise','stability'].includes(value)||q.done||!q.parts.every((n,i)=>n>=[3,2,1,1][i])||!p.unlocked.includes(3))return false;
  p.upgrades??={};p.upgrades[3]??={};p.upgrades[3][value]=HB.modLevel(p,3,value)+1;
  q.done=true;q.mod=value;this.story.choice=null;this.story.history.push({id:'choice:mod43:'+value,tick:this.tick});
  this.questToast43={text:'용케 살아남았군 · 권총 개조 완료',until:this.storyClock+4};this.events.push('questClear43');
  say43(this,'정비 기술자','잘 됐어. 이제 이 총도 조금 더 믿을 만하겠군.');return true;
 }
 return choose43.call(this,value);
};
const supply43=(p,pistol,shell)=>{p.ammo[3].reserve=Math.max(p.ammo[3].reserve,pistol);if(p.unlocked.includes(2))p.ammo[2].reserve=Math.max(p.ammo[2].reserve,shell);};
const wave43=(w,l)=>{
 const p=w.players[0],spots=[[890,70],[70,70],[890,480],[70,620],[590,235],[360,580]],legal=spots.filter(([x,y])=>Math.hypot(x-p.x,y-p.y)>110&&!w.blocked(x,y,13)&&w.enemies.every(e=>Math.hypot(x-e.x,y-e.y)>40));
 if(!legal.length)return false;
 for(let i=0;i<Math.min(3+l.wave,legal.length);i++){
  const [x,y]=legal[i],e=enemy36(4600+l.wave*10+i,x,y,i===2&&l.wave?'runner':'walker',i===2&&l.wave?35:45);
  e.active=true;e.lastKnown={x:p.x,y:p.y};e.alert=6;e.siege43=true;w.enemies.push(e);
 }
 l.wave++;return true;
};
const trans43=P43.transition;
P43.transition=function(p,o){
 if(!this.rest&&this.chapter===1&&o.kind==='story'&&this.portalAllowed(o.id)){
  const q=Q43(this),f=this.story.flags,l=L43(this),key=this.story.scene;
  switch(o.id){
   case 'secret43':f.secret43=true;say43(this,'객실 메모','대피 차량은 항구로 향한다. 가족을 기다리다가 결국 떠난다.');return true;
   case 'security43':
    if(this.enemies.some(e=>e.hp>0&&Math.hypot(e.x-p.x,e.y-p.y)<85)){this.notice='보안함 주변부터 안전하게 확보하세요.';return false;}
    l.security=true;HB.unlock(p,2);supply43(p,48,16);say43(this,'호텔 직원','보안용 산탄총과 탄약이 남아 있습니다. [2]로 바꾸고 R로 장전하세요.');return true;
   case 'lobbyBarr43':
    l.barr=true;block43(this.map,435,440,90,20,'furniture','barr43','desk');this.nav=null;this.navTick=-100;this.memoryMap=null;this.notice='임시 바리케이드 설치';return true;
   case 'lobbyStart43':
    l.stage='fight';l.time=0;supply43(p,48,16);wave43(this,l);say43(this,'호텔 직원','셔터를 열고 있어요! 버티거나 저쪽 경보 제어반을 끄세요!');this.events.push('warning');return true;
   case 'lobbyCut43':l.cut=true;this.notice='경보 차단 · 남은 습격 감염체 정리';return true;
   case 'lobbySupply43':l.supply=true;supply43(p,30,8);this.notice='예비 보급 · 한 번만 이용 가능';return true;
   case 'gun1':this.enterStory('gun1');return true;
   case 'gunExit43':this.enterStory('street');return true;
   case 'gunUp43':this.enterStory('gun'+(Number(key.slice(-1))+1));return true;
   case 'gunDown43':this.enterStory('gun'+(Number(key.slice(-1))-1));return true;
   case 'tech43':
    if(!q.accepted){q.accepted=true;say43(this,'정비 기술자','그 권총으로 지금까지 버텼다고? 3층 창고에서 금속 3개, 정밀 부품 2개, 공구 1개를 찾아줘. 도망치다 전용 부품 상자를 떨어뜨렸어. 위치는 기억이 안 나네.',15);return true;}
    if(q.parts.every((n,i)=>n>=[3,2,1,1][i]))return this.requestChoice('mod43');
    say43(this,'정비 기술자','2층은 그냥 지나가도 돼. 하지만 잃어버린 상자는 어딘가에 있을 거야.');return true;
   case 'gunClue43':q.clue=true;say43(this,'공구 흔적','떨어진 공구에 붙은 먼지를 보니 '+({gun1:'1층 작업대 주변',gun2:'2층 복도와 물류 휴게실',gun3:'3층 창고 주변'}[HB.lostPart43(this.district.seed)[0]])+'에서 도망친 흔적 같다.');return true;
   case 'metal43':q.parts[0]=3;this.notice='금속 부품 3개 확보';return true;
   case 'precision43':q.parts[1]=2;this.notice='정밀 부품 2개 확보';return true;
   case 'toolKey43':q.key=true;this.notice='창고 열쇠 확보';return true;
   case 'tool43':q.parts[2]=1;this.notice='개조용 공구 확보';return true;
   case 'lostPart43':q.parts[3]=1;this.notice='분실 부품 상자 발견';return true;
   case 'work43':return this.requestChoice('mod43');
  }
 }
 return trans43.call(this,p,o);
};
const step43=P43.step;
P43.step=function(actions,dt=HB.STEP){
 const old=this.map,wasRest=this.rest,wasChoice=this.story.choice;step43.call(this,actions,dt);
 if(this.chapter!==1||this.rest||wasRest||this.story.choice||wasChoice||this.phase==='lost')return;
 const p=this.players[0],t=track43(this),key=this.story.scene;
 t.maps[key]=true;for(const [i,r] of this.map.rooms.entries())if(p.x>=r.x&&p.x<=r.x+r.w&&p.y>=r.y&&p.y<=r.y+r.h)t.rooms[key+':'+i]=true;
 for(const b of this.map.containers)if(b.searched)t.searched[key+':'+b.id]=true;
 if(this.map!==old)return;
 if(key==='service42'){
  const e=HB.encounter42(this);if(e.stage==='defense'&&!e.supply43){e.supply43=true;supply43(p,36,0);}
 }
 if(key==='lobby'&&this.map.siege43){
  const l=L43(this);if(l.stage!=='fight')return;l.time+=dt;
  if(!l.cut&&l.wave<3&&l.time>=l.wave*11)wave43(this,l);
  if((l.cut||l.wave===3&&l.time>=33)&&!this.enemies.some(e=>e.siege43&&e.hp>0)){l.stage='done';this.events.push('questClear43');this.notice='로비 방어 성공 · 지하 주차장으로 이동';}
 }
};
const objective43=P43.objective;
P43.objective=function(){
 if(this.chapter===1&&!this.rest&&this.phase!=='lost'){
  const key=this.story.scene;
  if(key in branch43)return '도시 외곽 캠프로 이동 · 정비점 탐색 중 (선택)';
  if(key==='lobby'&&this.map.siege43){
   const l=L43(this);
   if(!this.story.flags.elder)return '로비 생존자와 대화';
   if(!l.security)return '보안실에서 샷건 및 탄약 확보';
   if(l.stage==='prep')return '셔터 작동 · 바리케이드 준비 (선택)';
   if(l.stage==='fight')return l.cut?'경보 차단 · 남은 감염체 처치':`로비 습격 ${l.wave}/3 · ${Math.min(33,Math.floor(l.time))}/33초 · 방어 또는 경보 차단`;
  }
 }
 return objective43.call(this);
};
// Evaluation measures authored fixed content; branch alternatives and repeatable loot excluded.
HB.rank43=w=>{
 const f=w.story.flags,t=track43(w),q=Q43(w),l=L43(w),maps=['hotel','stairs','hotel2F41b','service42','lobby','garage','street','shop41b','clinic41b','gun1','gun2','gun3'];
 const required=['doorOpened','injuredResolved','serviceDone42','detourOpen41b','elder','breach'];
 const main=(required.filter(k=>!!f[k]).length+Number(l.stage==='done')+Number(w.story.complete))/8;
 const visited=maps.filter(k=>t.maps[k]).length;
 // Count searchable containers from canonical map definitions; don't reveal secret positions.
 const allBoxes=maps.flatMap(k=>HB.storyMap36(k,w.district.seed).containers.map(b=>k+':'+b.id));
 const searched=allBoxes.filter(k=>t.searched[k]).length;
 const rows=[['메인 사건',main*8,8,35],['서브 퀘스트',Number(q.done),1,20],['구역 방문',visited,maps.length,15],['보관함 조사',searched,allBoxes.length,15],['개조 재료',q.parts.reduce((a,b)=>a+b,0),7,10],['히든 기록',Number(!!f.secret43),1,5]];
 const score=Math.round(rows.reduce((n,[,v,max,weight])=>n+weight*Math.min(1,v/max),0)*10);
 const all=rows.every(([,n,max])=>n===max);
 return {rows,score,rank:all&&!t.hints?'SSS+':score>=950?'SSS':score>=850?'SS':score>=750?'S':score>=600?'A':score>=450?'B':'C',provisional:true};
};
const rest43=P43.storyRest;
P43.storyRest=function(type,o){
 const ok=rest43.call(this,type,o);
 if(ok&&type==='end'&&this.chapter===1)delete this.story.flags.result43; // YAR46: scoring deferred
 return ok;
};
const restore43=HB.restoreData;
HB.restoreData=d=>restore43(d?.version==='0.0.42-beta1'?{...d,version:HB.VERSION}:d);
HB.drawMap43=(c,w,W,H)=>{
 const m=w.map,p=w.players[0],s=Math.min((W-12)/m.w,(H-12)/m.h),ox=(W-m.w*s)/2,oy=(H-m.h*s)/2;
 c.clearRect(0,0,W,H);c.fillStyle='#10191b';c.fillRect(0,0,W,H);
 const rect=(x,y,a,b)=>c.fillRect(ox+x*s,oy+y*s,Math.max(.6,a*s),Math.max(.6,b*s));
 c.fillStyle='#30413e';rect(0,0,m.w,m.h);
 const visited=w.storyMode?track43(w).rooms:{};
 for(const [i,r] of (m.rooms||[]).entries()){c.fillStyle=visited[w.story.scene+':'+i]?'#455d54':'#293536';rect(r.x,r.y,r.w,r.h);}
 for(const b of m.blocks){c.fillStyle=b.kind==='wall'?(b.id?'#b39870':'#91a29a'):b.kind==='building'?'#59676a':'#47514e';rect(b.x,b.y,b.w,b.h);}
 for(const o of m.portals){if(o.secret43)continue; // no enemies, item dots or hidden objectives
  if(w.storyMode&&!w.rest&&!w.portalAllowed(o.id))continue;
  if(!/exit|up|down|lobby|stairs|garage|street|rest|camp|gun[123]|service42|shop41b|clinic41b|depart|short44|yard44|police45|home45|exit45|finalExit45|finalRest45|backStreet44|return44|endRest|kitchen44|kitchenExit44/i.test(o.id))continue;
  c.fillStyle='#dbc390';rect(o.x-7,o.y-7,14,14);
 }
 // YAR68: distinguish the staff-room objective, locked exit, and visible circuit controls.
 if(w.storyMode&&!w.rest&&w.chapter===1&&['hotel2F41b','service42'].includes(w.story.scene)){
  const labels=w.story.scene==='hotel2F41b'?{service42:'전력실',door41b:'비상문',key41b:'열쇠',lobby41b:'1층'}:{note42:'메모',switchA42:'A',switchB42:'B',switchC42:'C',startTrap42:'셔터',alarm42:'경보',vent42:'밸브',serviceDone42:'출구'};
  for(const o of m.portals){
   const label=labels[o.id];if(!label||o.secret43)continue;
   const allowed=w.portalAllowed(o.id),locked=o.id==='door41b'&&!allowed&&!w.story.flags.detourOpen41b;
   if(!allowed&&!locked)continue;
   // Avoid exposing a hidden key before the route makes it relevant.
   if(o.id==='key41b'&&!w.story.flags.serviceDone42)continue;
   const x=ox+o.x*s,y=oy+o.y*s;c.save();c.font='bold 10px sans-serif';c.textAlign='center';c.textBaseline='middle';
   c.fillStyle=locked?'#782f31':'#263939';c.strokeStyle=locked?'#f19b91':'#f0d19a';c.lineWidth=1.5;
   const tw=c.measureText(label).width+8,tx=Math.max(tw/2+1,Math.min(W-tw/2-1,x));c.fillRect(tx-tw/2,y-7,tw,14);c.strokeRect(tx-tw/2,y-7,tw,14);c.fillStyle='#fff3db';c.fillText(label,tx,y);c.restore();
  }
 }
 c.save();c.translate(ox+p.x*s,oy+p.y*s);c.rotate(p.aim||0);c.fillStyle='#92e0df';c.beginPath();c.moveTo(5,0);c.lineTo(-3,-3);c.lineTo(-3,3);c.closePath();c.fill();c.restore();
};

const draw43=HB.drawStory36;
HB.drawStory36=(c,w)=>{
 draw43(c,w);if(w.rest||w.chapter!==1)return;
 if(w.story.scene==='gun1')HB.drawPerson36(c,430,152,'#827d67');
 if(w.story.scene==='service42'){
  c.save();c.font='bold 12px sans-serif';c.textAlign='center';
  for(const o of w.map.portals.filter(o=>/^switch[ABC]42$/.test(o.id))){
   c.fillStyle='#35464b';c.fillRect(o.x-10,o.y-7,20,14);c.fillStyle='#ece0bd';c.fillText(o.id[6],o.x,o.y+4);
  }c.restore();
 }
};
