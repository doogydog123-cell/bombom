'use strict';
// CH1 flood detour: persistent authored encounter, two mutually exclusive routes.
const P44=HB.StoryWorld.prototype;
const F44=w=>w.story.flags.flood44??={stage:'arrival',route:null,barr:0,power:false,joined:false,wave:0,time:0,work:0};
const routes44={flood44:[105,350],short44:[95,350],yard44:[95,350]};
HB.storySpawn36.kitchen44=[100,350];
Object.assign(HB.storySpawn36,routes44);
const in44=k=>Object.hasOwn(routes44,k);
const map44=HB.storyMap36;
HB.storyMap36=(key,seed=42)=>{
 if(key==='kitchen44'){const W=768,H=576,rng=HB.rng(seed),m={seed,w:W,h:H,name:'호텔 1F · 주방과 식료품 창고',storyKey:key,interior:true,district:false,buildings:[],blocks:[],rooms:[],containers:[],lamps:[],portals:[],tiles:Array.from({length:12},()=>Array.from({length:16},()=>({kind:'interior',shade:Math.floor(rng()*5)}))),director34:{pressure:0,cool:0,budget:0,spawned:0}};for(const a of [[0,0,W,14],[0,H-14,W,14],[0,0,14,H],[W-14,0,14,H],[465,14,14,232],[465,350,14,212],[465,246,14,104,'wall','pantry44','door'],[185,90,145,45,'furniture',null,'desk'],[185,435,145,45,'furniture',null,'desk']])block43(m,...a);m.rooms.push({x:14,y:14,w:451,h:548,name:'주방'},{x:479,y:14,w:275,h:548,name:'식료품 창고'});port43(m,'kitchenExit44',85,500,'로비 복귀');port43(m,'kitchenKey44',345,155,'조리실 열쇠');port43(m,'pantry44',420,300,'창고 문');port43(m,'kitchenNote44',120,195,'직원의 메모');box43(m,'kitchen44-food',260,210,'조리대',['food','food']);box43(m,'kitchen44-stock',625,100,'비상 식량',['food','food','med']);box43(m,'kitchen44-box',620,410,'물류 상자',['pistolAmmo','shell']);m.lamps=[{x:100,y:100},{x:350,y:350},{x:640,y:300}];return m;}
 if(!in44(key)){
  const m=map44(key,seed);
  if(key==='street'){const o=m.portals.find(o=>o.id==='endRest');if(o)o.label='침수 도로 방향';}
  if(key==='lobby')port43(m,'kitchen44',100,420,'주방 탐색');
  if(key==='hotel'){box43(m,'hotel-luggage44',1030,550,'여행 가방',['food','pistolAmmo']);}
  return m;
 }
 const W=key==='short44'?960:1200,H=720,rng=HB.rng(seed),m={seed,w:W,h:H,name:{flood44:'시내 · 침수 도로와 대피 건물',short44:'시내 · 좁은 설비 통로',yard44:'시내 · 공사장 우회로'}[key],storyKey:key,interior:key==='short44',district:key!=='short44',buildings:[],blocks:[],rooms:[],containers:[],lamps:[],portals:[],tiles:Array.from({length:15},(_,y)=>Array.from({length:W/48},()=>({kind:key==='short44'?'interior':y>=5&&y<=9?'road':'ground',shade:Math.floor(rng()*5)}))),director34:{pressure:0,cool:0,budget:0,spawned:0}};
 const b=(...a)=>block43(m,...a),pt=(...a)=>port43(m,...a),box=(...a)=>box43(m,...a),room=(x,y,w,h,name)=>m.rooms.push({x,y,w,h,name});
 b(0,0,W,14);b(0,H-14,W,14);b(0,0,14,H);b(W-14,0,14,H);
 if(key==='flood44'){
  b(640,14,16,230);b(640,476,16,230);b(640,244,16,232,'wall','liveRoad44','gate');
  b(80,70,300,14);b(80,70,14,210);b(366,70,14,210);b(80,266,105,14);b(265,266,115,14);
  b(120,110,65,42,'furniture',null,'sofa');b(290,110,44,48,'furniture',null,'desk');
  b(390,460,125,48,'car');b(805,170,160,100,'building');b(930,510,155,105,'building');
  room(94,84,272,182,'대피 건물');room(14,280,610,426,'침수 도로 서쪽');room(656,14,530,692,'전력 차단 후 통과');
  pt('backStreet44',80,590,'시내로 복귀');pt('rescue44',220,155,'고립된 노인과 꼬마');pt('barr44',225,305,'바리케이드 설치 / 보수');pt('route44',445,305,'우회 방법 선택');
  pt('short44',550,130,'설비 통로');pt('yard44',530,610,'공사장');pt('rejoin44',225,305,'동료 재합류');pt('camp44',1120,350,'도시 외곽 캠프');
  box('shelter44-kit',105,192,'대피소 보급함',['med','food','pistolAmmo']);box('flood44-bag',465,80,'버려진 배낭',['shell','metal']);
 }else if(key==='short44'){
  // 16px crawl opening for the small NPC only; normal doorway remains blocked until latch opens.
  b(435,14,16,306);b(435,336,16,54);b(435,480,16,226);b(435,390,16,90,'wall','latch44','door');
  b(140,90,110,45,'furniture',null,'desk');b(210,540,120,40,'furniture',null,'desk');b(680,95,110,50,'furniture',null,'desk');
  room(14,14,421,692,'좁은 설비 통로');room(451,14,495,692,'배전반 구역');
  pt('latch44',398,328,'꼬마에게 잠금 해제 부탁');pt('cutShort44',805,350,'배전반 전력 차단');pt('return44',85,605,'대피 건물 복귀');
  box('short44-kit',75,175,'설비 보급함',['pistolAmmo','med']);
 }else{
  b(395,14,16,250);b(395,435,16,271);b(735,14,16,240);b(735,445,16,261);b(735,254,16,191,'wall','yardGate44','door');
  b(125,100,130,60,'furniture',null,'desk');b(525,110,90,100,'wall');b(550,520,130,52,'car');b(905,530,140,60,'car');
  room(14,14,381,692,'공사장 입구');room(411,14,324,692,'중간 보스 구역');room(751,14,435,692,'전력 제어 구역');
  pt('yardKey44',260,570,'관리실 열쇠');pt('yardValve44',510,345,'압력 밸브');pt('yardGate44',690,350,'공사장 잠금문');pt('cutYard44',1050,350,'배전반 전력 차단');pt('return44',85,605,'대피 건물 복귀');
  box('yard44-kit',85,175,'공사장 보급함',['pistolAmmo','shell','med']);box('yard44-extra',980,120,'정비 공구함',['metal','spring','shell']);
 }
 for(let y=100;y<H;y+=220)for(let x=130;x<W;x+=270)m.lamps.push({x,y});return m;
};
const enter44=P44.enterStory;
P44.enterStory=function(key){
 const old=this.story?.scene,saved=this.storyMaps.has(key);enter44.call(this,key);if(this.chapter!==1)return;
 if(key==='kitchen44'){this.setPhase('kitchen44');if(!saved)this.enemies=[enemy36(4860,350,225,'walker',42),enemy36(4861,620,300,'runner',36)];if(this.story.flags.pantry44)this.removeGate('pantry44');return;}
 if(!in44(key)){if(key==='lobby'&&old==='kitchen44'){this.setPhase(this.story.flags.elder?'garage':'lobby');this.players[0].x=100;this.players[0].y=440;}if(key==='street'&&old==='flood44'){this.setPhase('street');this.players[0].x=1280;this.players[0].y=350;}return;}
 const f=F44(this),p=this.players[0];this.setPhase('flood44');
 if(!saved){const rows=key==='flood44'?[[4800,220,205,'walker',45],[4801,480,390,'walker',45],[4802,505,160,'runner',35]]:key==='short44'?[[4810,290,170,'walker',42]]:[[4820,280,390,'walker',48],[4821,590,350,'walker',60],[4822,970,400,'runner',42]];this.enemies=rows.map(a=>enemy36(...a));if(key==='yard44'){const e=HB.makeSpecial(this.enemies[1],'brute');e.hp=e.max=180;e.boss44=true;}}
 if(key==='flood44'){
  if(f.power)this.removeGate('liveRoad44');
  if(f.barr>0&&!f.joined&&!this.map.blocks.some(b=>b.id==='barr44'))block43(this.map,185,266,80,14,'furniture','barr44','desk');
  if(old==='short44'||old==='yard44'){p.x=445;p.y=305;f.child=null;}
  if(f.joined){this.removeGate('barr44');if(old==='street')f.locals=[{x:145,y:350,r:11,kind:'elder'},{x:155,y:380,r:6,kind:'child'}];}
 }else if(key==='short44'){
  if(f.latchDone)this.removeGate('latch44');
  f.child={x:p.x+30,y:p.y,r:6,mode:f.latchDone?'follow':'follow'};
 }
 if(!saved&&key!=='flood44')supply43(p,48,key==='yard44'?16:8);
 track43(this).maps[key]=true;
};
const safe44=(w,x,y,r=100)=>!w.enemies.some(e=>e.hp>0&&Math.hypot(e.x-x,e.y-y)<r&&w.lineClear(e.x,e.y,x,y));
const allow44=P44.portalAllowed;
P44.portalAllowed=function(id){
 if(this.chapter!==1||this.rest||this.story.choice||this.phase==='lost')return allow44.call(this,id);
 const k=this.story.scene;if(k==='lobby'&&id==='kitchen44')return L43(this).stage!=='fight';if(k==='kitchen44'){const f=this.story.flags;return !!({kitchenExit44:true,kitchenKey44:!f.kitchenKey44,pantry44:!!f.kitchenKey44&&!f.pantry44,kitchenNote44:!f.kitchenNote44})[id];}if(k==='street'&&id==='endRest')return true;
 if(!in44(k))return allow44.call(this,id);
 const f=F44(this);
 if(k==='flood44')return !!({backStreet44:!f.route||f.joined,rescue44:f.stage==='arrival',barr44:f.stage!=='arrival'&&!f.joined&&f.barr<100,route44:f.stage==='rescued'&&f.barr>0&&!f.route,short44:f.route==='child'&&!f.power&&f.barr>0,yard44:f.route==='solo'&&!f.power&&f.barr>0,rejoin44:f.power&&!f.joined,camp44:f.power&&f.joined})[id];
 if(k==='short44')return !!({latch44:!f.latchStarted&&!f.latchDone,cutShort44:f.latchDone&&!f.power,return44:f.power&&f.child&&Math.hypot(f.child.x-this.players[0].x,f.child.y-this.players[0].y)<100})[id];
 return !!({yardKey44:!f.key,yardValve44:!f.valve,yardGate44:f.key&&!f.yardOpen&&!this.enemies.some(e=>e.boss44&&e.hp>0),cutYard44:f.yardOpen&&!f.power,return44:f.power})[id];
};
HB.CH1.choices.floodRoute44={title:'침수 도로 · 전력 차단',text:'노인은 이곳에서 기다려야 한다. 꼬마가 좁은 설비 통로를 알고 있다. 함께 가면 보호해야 하고, 혼자 가면 공사장을 크게 돌아야 한다.',options:[['child','꼬마와 동행 · 짧은 길 / 보호'],['solo','혼자 간다 · 공사장 / 중간 보스']]};
const choose44=P44.choose;
P44.choose=function(value){if(this.story.choice!=='floodRoute44')return choose44.call(this,value);const f=F44(this);if(!['child','solo'].includes(value)||f.route||!f.barr)return false;f.route=value;this.story.choice=null;this.story.history.push({id:'choice:floodRoute44:'+value,tick:this.tick});say43(this,'주인공',value==='child'?'내 뒤에 있어. 안전할 때만 움직이자.':'여기서 기다려. 전력을 끊고 돌아올게.');return true;};
const trans44=P44.transition;
P44.transition=function(p,o){
 if(!this.rest&&this.chapter===1&&o.kind==='story'&&this.portalAllowed(o.id)){
  const k=this.story.scene;
  if(k==='lobby'&&o.id==='kitchen44'){this.enterStory('kitchen44');return true;}
  if(k==='kitchen44'){const f=this.story.flags;switch(o.id){case 'kitchenExit44':this.enterStory('lobby');return true;case 'kitchenKey44':f.kitchenKey44=true;this.notice='식료품 창고 열쇠 확보';return true;case 'pantry44':f.pantry44=true;this.removeGate('pantry44');this.notice='식료품 창고 개방';return true;case 'kitchenNote44':f.kitchenNote44=true;say43(this,'직원의 메모','식량은 창고에 남겼다. 로비의 셔터를 열면 지하 주차장으로 대피할 수 있다.');return true;}}
  if(k==='street'&&o.id==='endRest'){if(!safe44(this,p.x,p.y,140))return false;this.enterStory('flood44');return true;}
  if(in44(k)){const f=F44(this);switch(o.id){
   case 'backStreet44':this.enterStory('street');return true;
   case 'rescue44':if(this.enemies.some(e=>e.hp>0&&e.x>94&&e.x<366&&e.y>84&&e.y<266)||!safe44(this,220,155,125)){this.notice='대피 건물 주변을 먼저 정리하세요.';return false;}f.stage='rescued';say43(this,'노인','다리가 말을 안 듣는구나. 저 아이는 좁은 설비 통로를 알고 있어.');return true;
   case 'barr44':if(!safe44(this,225,235,85)){this.notice='주변 감염체를 먼저 정리하세요.';return false;}f.barr=100;if(!this.map.blocks.some(b=>b.id==='barr44'))block43(this.map,185,266,80,14,'furniture','barr44','desk');this.nav=null;this.navTick=-100;this.notice='바리케이드 설치 · 안전 확보';return true;
   case 'route44':return this.requestChoice('floodRoute44');
   case 'short44':case 'yard44':{
    const elder=HB.party37(this).find(q=>q.id==='elder'&&q.status==='active');if(elder){f.heldElder=true;elder.status='leftBehind';elder.order='wait';elder.x=220;elder.y=155;}
    this.enterStory(o.id);return true;}
   case 'latch44':if(!f.child||Math.hypot(f.child.x-p.x,f.child.y-p.y)>100){this.notice='꼬마가 따라올 때까지 기다리세요.';return false;}f.latchStarted=true;f.time=0;f.work=0;f.wave=0;f.child.mode='crawl';f.child.path=0;say43(this,'꼬마','저 틈으로 가면 안쪽 잠금장치를 열 수 있어!');return true;
   case 'yardKey44':f.key=true;this.notice='공사장 열쇠 획득';return true;
   case 'yardValve44':{f.valve=true;const e=this.enemies.find(e=>e.boss44&&e.hp>0);if(e){e.pattern='stunned';e.patternTime=4;e.specialCD=4;e.stun=4;}this.events.push('stagger');this.notice='압력 해제 · 브루트 경직';return true;}
   case 'yardGate44':f.yardOpen=true;this.removeGate('yardGate44');return true;
   case 'cutShort44':case 'cutYard44':if(!safe44(this,p.x,p.y,100)){this.notice='배전반 주변을 먼저 정리하세요.';return false;}f.power=true;this.events.push('questClear43');say43(this,'주인공','전력을 끊었다. 노인에게 돌아가자.');return true;
   case 'return44':this.enterStory('flood44');return true;
   case 'rejoin44':if(!safe44(this,220,155,125))return false;f.joined=true;f.stage='done';this.removeGate('barr44');f.locals=[{x:220,y:155,r:11,kind:'elder'},{x:255,y:163,r:6,kind:'child'}];const e=HB.party37(this).find(q=>q.id==='elder');if(f.heldElder&&e){e.status='active';e.order='follow';e.x=220;e.y=155;f.heldElder=false;}this.questToast43={text:'침수 도로 · 생존자 구조 완료',until:this.storyClock+4};this.events.push('questClear43');say43(this,'노인','돌아왔구나. 이제 같이 건너갈 수 있겠어.');return true;
   case 'camp44':if(!safe44(this,p.x,p.y,140)||f.locals?.some(q=>Math.hypot(q.x-p.x,q.y-p.y)>145)){this.notice='동료들이 안전하게 도착할 때까지 기다리세요.';return false;}return this.storyRest('end',o);
  }}
 }
 return trans44.call(this,p,o);
};
const move44=(w,q,target,dt,speed=125)=>{const dx=target.x-q.x,dy=target.y-q.y,d=Math.hypot(dx,dy);if(d<2)return true;const s=Math.min(d,speed*dt);w.slide(q,dx/d*s,dy/d*s);return Math.hypot(target.x-q.x,target.y-q.y)<3;};
const spawn44=(w,f)=>{const p=w.players[0],spots=[[75,270],[330,75],[90,470],[340,650],[180,410],[330,230]].filter(([x,y])=>Math.hypot(x-p.x,y-p.y)>100&&!w.blocked(x,y,13)&&w.enemies.every(e=>Math.hypot(x-e.x,y-e.y)>35));if(spots.length<2)return false;for(const [i,[x,y]] of spots.slice(0,2).entries()){const e=enemy36(4850+f.wave*10+i,x,y,i===1?'runner':'walker',i===1?34:42);e.active=true;e.lastKnown={x:p.x,y:p.y};e.alert=5;e.wave44=true;w.enemies.push(e);}f.wave++;return true;};
const step44=P44.step;
P44.step=function(actions,dt=HB.STEP){const old=this.map,paused=this.rest||this.story.choice;step44.call(this,actions,dt);if(this.chapter!==1||paused||this.rest||this.story.choice||this.map!==old||this.phase==='lost'||!in44(this.story.scene))return;const f=F44(this),p=this.players[0],k=this.story.scene;
 if(k==='flood44'){
  if(!f.power&&p.x>=565&&p.x<=640&&p.y>=244&&p.y<=476){f.shockCD=Math.max(0,(f.shockCD||0)-dt);if(f.shockCD===0){HB.hurtPlayer34(this,p,8);p.slow34=.7;f.shockCD=.7;this.notice='감전 위험 · 전력부터 차단하세요.';}}
  if(f.joined)for(const [i,q] of (f.locals||[]).entries()){if(HB.followNeeded48?HB.followNeeded48(this,q,p,50+i*18):Math.hypot(q.x-p.x,q.y-p.y)>50+i*18){const v=HB.followTarget48?HB.followTarget48(this,q,p):HB.investigate(this,q,p);move44(this,q,v,dt,q.kind==='elder'?105:140);}}
  if(f.barr>0&&!f.joined){const attackers=this.enemies.filter(e=>e.hp>0&&Math.hypot(e.x-225,e.y-275)<48);if(attackers.length){f.barr=Math.max(0,f.barr-dt*attackers.length*9);if(!f.barr){this.removeGate('barr44');say43(this,'주인공','바리케이드가 무너졌다. 다시 설치해야 해.');}}}
 }
 if(k==='short44'&&f.child){const q=f.child;
  if(q.mode==='follow'){if(Math.hypot(q.x-p.x,q.y-p.y)>48){const v=HB.investigate(this,q,p);move44(this,q,v,dt);}}
  if(f.latchStarted&&!f.latchDone){f.time+=dt;if(f.wave<2&&f.time>=f.wave*7)spawn44(this,f);
   // Child moves through an actual 16px aperture while player cannot. Wait if threatened on the near side.
   const path=[{x:410,y:328},{x:443,y:328},{x:470,y:328}];
   if(q.mode==='crawl'&&safe44(this,q.x,q.y,65)&&move44(this,q,(q.path||0)===0?HB.investigate(this,q,path[0]):path[q.path],dt)&&Math.hypot(q.x-path[q.path||0].x,q.y-path[q.path||0].y)<3){q.path=(q.path||0)+1;if(q.path===path.length)q.mode='work';}
   if(q.mode==='work'&&safe44(this,q.x,q.y,85)&&!this.enemies.some(e=>e.wave44&&e.hp>0)&&f.wave===2)f.work+=dt;
   if(f.work>=3){f.latchDone=true;this.removeGate('latch44');q.mode='follow';this.enemies.push(enemy36(4811,655,330,'walker',45));this.events.push('questClear43');say43(this,'꼬마','열었어! 이제 배전반으로 가자.');}
  }
 }
};
const obj44=P44.objective;
P44.objective=function(){if(this.chapter===1&&!this.rest&&this.story.scene==='street'&&this.phase!=='lost')return this.story.flags.flood44?.joined?'침수 도로를 지나 외곽 캠프로 이동':'도시 외곽 방향으로 이동 · 침수 도로 확인';if(this.chapter===1&&!this.rest&&this.story.scene==='kitchen44'&&this.phase!=='lost')return '호텔 탈출 · 주방 보급품 탐색 중 (선택)';if(this.chapter!==1||this.rest||!in44(this.story.scene)||this.phase==='lost')return obj44.call(this);const f=F44(this),k=this.story.scene;
 if(k==='flood44')return f.joined?'전력이 차단된 도로를 건너 외곽 캠프로 이동':f.power?'대피 건물로 돌아가 노인과 재합류':f.stage==='arrival'?'대피 건물의 감염체 정리 · 노인과 꼬마 구조':!f.barr?'출입문 바리케이드 설치 / 보수':!f.route?'우회 방법 선택':f.route==='child'?'꼬마와 설비 통로로 이동':'공사장 우회로로 이동';
 if(k==='short44')return f.power?'꼬마와 함께 입구로 돌아가기':f.latchDone?'배전반 전력 차단':f.latchStarted?`꼬마 보호 · 습격 ${f.wave}/2 · 잠금 해제 ${Math.floor(Math.min(3,f.work))}/3초`:'좁은 틈 근처에서 꼬마에게 잠금 해제 부탁';
 return f.power?'대피 건물로 복귀':f.yardOpen?'배전반 전력 차단':!f.key?'공사장 관리실 열쇠 확보':'브루트 제압 · 압력 밸브 사용 가능 · 잠금문 열기';
};
// Preserve optional side quest, score only the chosen branch, not the mutually exclusive path.
const rank44=HB.rank43;
HB.rank43=w=>{const r=rank44(w),f=w.story.flags.flood44;if(!f)return r;const t=track43(w),maps=['kitchen44','flood44',...(f.route?[f.route==='child'?'short44':'yard44']:[])],boxes=maps.flatMap(k=>HB.storyMap36(k,w.district.seed).containers.map(b=>k+':'+b.id));r.rows[0][1]+=Number(f.joined);r.rows[0][2]++;r.rows[2][1]+=maps.filter(k=>t.maps[k]).length;r.rows[2][2]+=maps.length;r.rows[3][1]+=boxes.filter(k=>t.searched[k]).length;r.rows[3][2]+=boxes.length;r.score=Math.round(r.rows.reduce((n,[,v,max,weight])=>n+weight*Math.min(1,v/max),0)*10);r.rank=r.rows.every(([,v,max])=>v===max)&&!t.hints?'SSS+':r.score>=950?'SSS':r.score>=850?'SS':r.score>=750?'S':r.score>=600?'A':r.score>=450?'B':'C';return r;};
const restore44=HB.restoreData;HB.restoreData=d=>restore44(d?.version==='0.0.43-beta1'?{...d,version:HB.VERSION}:d);
const draw44=HB.drawStory36;
HB.drawStory36=(c,w)=>{draw44(c,w);if(w.rest||w.chapter!==1||!in44(w.story.scene))return;const f=F44(w),k=w.story.scene;c.save();
 if(k==='flood44'){
  c.fillStyle=f.power?'#537d8b44':'#477d9f66';c.fillRect(565,244,155,232);c.strokeStyle=f.power?'#92bab7':'#e2ce7f';c.lineWidth=2;c.beginPath();c.moveTo(625,247);c.lineTo(680,466);c.stroke();
  if(!f.power){c.fillStyle='#eadb90';c.font='bold 12px sans-serif';c.fillText('감전 위험',565,238);}
  if(!f.joined){HB.drawPerson36(c,220,155,'#79725e',true);if(!f.route||f.route==='solo'||f.power)HB.drawPerson36(c,255,163,'#b58f6c');}
  else for(const q of f.locals||[])HB.drawPerson36(c,q.x,q.y,q.kind==='elder'?'#79725e':'#b58f6c');
  if(f.barr>0&&!f.joined){c.fillStyle='#26312e';c.fillRect(185,252,80,5);c.fillStyle='#8cc3a2';c.fillRect(185,252,.8*f.barr,5);}
 }else if(k==='short44'&&f.child){HB.drawPerson36(c,f.child.x,f.child.y,'#b58f6c');c.fillStyle='#e7d0a0';c.font='10px sans-serif';c.textAlign='center';c.fillText('꼬마 · '+(f.child.mode==='work'?'작업 중':f.child.mode==='crawl'?'좁은 틈 통과':'동행'),f.child.x,f.child.y-40);}
 c.restore();};

const campDraw44=HB.drawCamp36;HB.drawCamp36=(c,w)=>{campDraw44(c,w);if(w.chapter===1&&w.story.flags.flood44?.joined){HB.drawPerson36(c,265,215,'#79725e',true);HB.drawPerson36(c,280,245,'#b58f6c');}};
