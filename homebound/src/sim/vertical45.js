'use strict';
// CH1 onboarding completion: optional lessons, finite supplies and a forgiving final trial.
const P45=HB.StoryWorld.prototype;
const F45=w=>w.story.flags.lesson45??={clinic:0,police:0,home:0,shop:0,final:'prep',wave:0,time:0};
const starts45={police45:[105,350],home45:[105,350],checkpoint45:[95,350]};Object.assign(HB.storySpawn36,starts45);
const map45=HB.storyMap36;
const add45=(m,id,x,y,label,secret=false)=>{if(!m.portals.some(o=>o.id===id))port43(m,id,x,y,label,secret);};
const decorate45=(m,k)=>{
 if(k==='street'){add45(m,'police45',390,495,'경찰 초소');add45(m,'home45',1130,495,'주택');}
 if(k==='clinic41b'){const wall=m.blocks.find(b=>b.x===300&&b.y===270&&b.w===454);if(wall){wall.w=205;block43(m,610,270,144,14);}add45(m,'patient45',155,350,'부상자');add45(m,'cloth45',345,150,'멸균 재료');add45(m,'craft45',585,195,'응급 처치 준비');}
 if(k==='shop41b')add45(m,'comic45',100,175,'진열대 뒤 목소리');
 if(k==='flood44'){const o=m.portals.find(o=>o.id==='camp44');if(o)o.label='도시 검문소 방향';}
 return m;
};
HB.storyMap36=(k,seed=42)=>{
 if(!Object.hasOwn(starts45,k))return decorate45(map45(k,seed),k);
 const W=960,H=576,rng=HB.rng(seed),m={seed,w:W,h:H,name:{police45:'시내 · 경찰 초소',home45:'시내 · 일반 주택',checkpoint45:'도시 검문소 · 최종 실전'}[k],storyKey:k,interior:k!=='checkpoint45',district:false,buildings:[],blocks:[],rooms:[],containers:[],lamps:[],portals:[],tiles:Array.from({length:12},(_,y)=>Array.from({length:20},()=>({kind:k==='checkpoint45'?'road':'interior',shade:Math.floor(rng()*5)}))),director34:{pressure:0,cool:0,budget:0,spawned:0}};
 const b=(...a)=>block43(m,...a),pt=(...a)=>port43(m,...a),box=(...a)=>box43(m,...a);
 b(0,0,W,14);b(0,H-14,W,14);b(0,0,14,H);b(W-14,0,14,H);
 if(k==='police45'){
  b(420,14,14,205);b(420,357,14,205);b(420,219,14,138,'wall','policeGate45','door');b(100,90,135,45,'furniture',null,'desk');b(645,80,100,40,'furniture',null,'desk');
  m.rooms.push({x:14,y:14,w:406,h:548,name:'민원실'},{x:434,y:14,w:512,h:548,name:'보관실'});
  pt('exit45',75,495,'도로 복귀');pt('policeKit45',190,180,'비상 장비함');pt('policeSwitch45',350,290,'보안 경보 차단 및 감염체 경직');pt('policeGate45',380,290,'보관실 개방');pt('policeReport45',810,300,'보관실 확인');
  box('police45-loot',780,120,'보호 장비',['armor','pistolAmmo','shell']);box('police45-tools',700,440,'비상 물자',['flash','grenade','metal']);
 }else if(k==='home45'){
  b(440,14,14,205);b(440,357,14,205);b(120,120,110,50,'furniture',null,'sofa');b(625,95,110,55,'furniture',null,'bed');b(670,390,120,42,'furniture',null,'desk');
  m.rooms.push({x:14,y:14,w:426,h:548,name:'거실'},{x:454,y:14,w:492,h:548,name:'침실'});pt('exit45',75,495,'도로 복귀');pt('letter45',710,175,'가족의 편지',true);pt('homeHelp45',790,350,'숨어 있는 생존자');box('home45-food',230,400,'생활용품',['food','med']);box('home45-bag',550,420,'여행 가방',['pistolAmmo','scrap']);
 }else{
  b(740,14,16,205);b(740,357,16,205);b(740,219,16,138,'wall','finalGate45','gate');b(260,100,120,45,'car');b(270,445,120,45,'car');b(490,150,65,60,'wall');b(490,390,65,60,'wall');
  m.rooms.push({x:14,y:14,w:726,h:548,name:'검문소 방어 구역'},{x:756,y:14,w:190,h:548,name:'외곽 출구'});
  pt('finalRest45',80,500,'검문소 임시 휴식처');pt('finalKey45',180,90,'관리실 열쇠');pt('finalBarr45',315,290,'임시 바리케이드');pt('finalStart45',370,180,'셔터 전원 작동');pt('finalCut45',665,110,'경보 차단');pt('finalSupply45',135,430,'긴급 보급');pt('finalExit45',860,290,'외곽 쉼터');box('final45-kit',140,220,'비상 장비함',['med','pistolAmmo','shell','flash']);
 }
 for(let x=100;x<W;x+=240)for(let y=100;y<H;y+=200)m.lamps.push({x,y});return m;
};
const enter45=P45.enterStory;
P45.enterStory=function(k){const old=this.story?.scene,saved=this.storyMaps.has(k);enter45.call(this,k);if(this.chapter!==1)return;const f=F45(this),p=this.players[0];decorate45(this.map,k);
 if(Object.hasOwn(starts45,k)){
  this.setPhase(k);track43(this).maps[k]=true;
  if(!saved){if(k==='police45')this.enemies=[[45180,575,250],[45181,635,280],[45182,590,335]].map(([id,x,y])=>enemy36(id,x,y,'walker',34));if(k==='home45')this.enemies=[enemy36(45190,310,210,'walker',30)];if(k==='checkpoint45'){this.enemies=[];supply43(p,60,24);say43(this,'주인공','마지막 검문소야. 먼저 쉬고 탄약과 장비를 확인하자.');}}
  if(k==='checkpoint45'&&f.final==='done')this.removeGate('finalGate45');
 }
 if(k==='street'&&['police45','home45'].includes(old)){const o=this.map.portals.find(q=>q.id===old);p.x=o.x;p.y=o.y-25;for(const [i,q] of HB.party37(this).entries()){if(q.status==='active'){const x=p.x+35+i*20;if(!this.blocked(x,p.y,q.r)){q.x=x;q.y=p.y;}}}this.setPhase('street');}
};
const allow45=P45.portalAllowed;
P45.portalAllowed=function(id){if(this.chapter!==1||this.rest||this.story.choice||this.phase==='lost')return allow45.call(this,id);const k=this.story.scene,f=F45(this);
 if(k==='street'&&['police45','home45'].includes(id))return true;
 if(k==='clinic41b'&&['patient45','cloth45','craft45'].includes(id))return id==='patient45'?(f.clinic===0||f.clinic===2):id==='cloth45'?f.clinic===1&&!f.cloth:f.clinic===1&&f.cloth;
 if(k==='shop41b'&&id==='comic45')return !f.shop;
 if(k==='police45')return !!({exit45:true,policeKit45:!f.police,policeSwitch45:f.police===1&&f.policeOpen&&!f.policeCut,policeGate45:f.police===1&&!f.policeOpen,policeReport45:f.police===1&&f.policeOpen&&!this.enemies.some(e=>e.hp>0)})[id];
 if(k==='home45')return !!({exit45:true,letter45:!f.letter,homeHelp45:!f.home})[id];
 if(k==='checkpoint45')return !!({finalRest45:f.final==='prep',finalKey45:f.final==='prep'&&!f.key,finalBarr45:f.final==='prep'&&!f.barr,finalStart45:f.final==='prep'&&f.key,finalCut45:f.final==='fight'&&f.wave>0&&!f.cut,finalSupply45:f.final==='fight'&&!f.supply,finalExit45:f.final==='done'})[id];
 return allow45.call(this,id);
};
const clear45=(w,text)=>{w.questToast43={text,until:w.storyClock+4};w.events.push('questClear43');w.notice=text;};
const heal45=(p,n)=>{p.hp=Math.min(HB.maxHP(p),p.hp+n);};
const trans45=P45.transition;
P45.transition=function(p,o){if(!this.rest&&this.chapter===1&&o.kind==='story'&&this.portalAllowed(o.id)){const f=F45(this),k=this.story.scene;
 switch(o.id){
 case 'police45':case 'home45':this.enterStory(o.id);return true;
 case 'exit45':this.enterStory('street');return true;
 case 'patient45':if(!safe44(this,p.x,p.y,100))return false;if(!f.clinic){f.clinic=1;say43(this,'부상자','진료실에 멸균 재료가 있어요. 처치실에서 응급 키트를 만들 수 있어요.');return true;}if(f.clinic!==2){this.notice='멸균 재료를 찾아 처치실로 가세요.';return false;} {if(!f.questKit)return false;f.questKit=false;f.clinic=3;heal45(p,35);if(!HB.receive(p,{kind:'med',rarity:'common'}))this.addDrop('clinicReward45','med',p.x,p.y);clear45(this,'응급 처치 완료 · Q/E 또는 가방에서 치료제 사용');return true;}
 case 'cloth45':f.cloth=true;this.notice='멸균 재료 확보';return true;
 case 'craft45':if(!safe44(this,p.x,p.y,100))return false;f.questKit=true;f.cloth=false;f.clinic=2;this.notice='응급 키트 제작 완료 · 부상자에게 돌아가기';return true;
 case 'comic45':if(!safe44(this,p.x,p.y,90))return false;f.shop=1;say43(this,'생존자','앗, 과자 먹는 소리였어요. 하나 가져가세요.');this.addDrop('comicFood45','food',p.x,p.y);clear45(this,'편의점의 작은 소동');return true;
 case 'policeKit45':f.police=1;supply43(p,36,12);HB.receive(p,{kind:'flash'});HB.receive(p,{kind:'grenade'});say43(this,'주인공','B로 투척물 선택, G 또는 우클릭을 눌렀다가 놓아 투척. 직접 전투로도 해결할 수 있어.');return true;
 case 'policeSwitch45':f.policeCut=true;for(const e of this.enemies)if(e.hp>0){e.stun=4;e.active=true;}this.events.push('stagger');this.notice='보안 설비 작동 · 감염체 일시 경직';return true;
 case 'policeGate45':f.policeOpen=true;this.removeGate('policeGate45');return true;
 case 'policeReport45':f.police=2;clear45(this,'경찰 초소 보급 완료');return true;
 case 'letter45':f.letter=true;say43(this,'남겨진 편지','혹시 늦더라도 항구에서 만나자. 우리 꼭 다시 만나.');return true;
 case 'homeHelp45':if(!safe44(this,p.x,p.y,120))return false;f.home=1;say43(this,'생존자','항구로 갈 거예요. 알려줘서 고마워요.');clear45(this,'주택 생존자 발견');return true;
 case 'camp44':{const q=F44(this);if(!safe44(this,p.x,p.y,140)||q.locals?.some(a=>Math.hypot(a.x-p.x,a.y-p.y)>145)){this.notice='동료가 도착할 때까지 기다리세요.';return false;}this.enterStory('checkpoint45');return true;}
 case 'finalRest45':{const ok=this.storyRest('mid',o);if(ok)this.map.name='검문소 안전 구역 · 중간 휴식';return ok;}
 case 'finalKey45':f.key=true;this.notice='검문소 관리실 열쇠 확보';return true;
 case 'finalBarr45':f.barr=100;block43(this.map,385,245,15,90,'furniture','finalBarr45','desk');this.nav=null;this.navTick=-100;this.notice='임시 바리케이드 설치';return true;
 case 'finalStart45':f.final='fight';f.time=0;supply43(p,60,24);p.hp=Math.max(p.hp,Math.ceil(HB.maxHP(p)*.8));if(!p.bag.items.some(i=>i.kind==='med')){if(!HB.receive(p,{kind:'med',rarity:'common'}))this.addDrop('finalMed45','med',p.x,p.y);}HB.receive(p,{kind:'flash'});say43(this,'주인공','셔터가 열릴 때까지 버티거나 경보를 끄자.');return true;
 case 'finalCut45':f.cut=true;this.notice='경보 차단 · 추가 증원 중단';return true;
 case 'finalSupply45':f.supply=true;supply43(p,36,12);heal45(p,20);this.notice='긴급 보급 완료';return true;
 case 'finalExit45':return this.storyRest('end',o);
 }
 }return trans45.call(this,p,o);};
const step45=P45.step;
P45.step=function(actions,dt=HB.STEP){const old=this.map,paused=this.rest||this.story.choice;step45.call(this,actions,dt);if(this.chapter!==1||paused||this.rest||this.story.choice||this.phase==='lost'||this.map!==old||this.story.scene!=='checkpoint45')return;const f=F45(this),p=this.players[0];if(f.final!=='fight')return;f.time+=dt;
 if(f.barr>0){f.barr=Math.max(0,f.barr-dt*7*this.enemies.filter(e=>e.hp>0&&Math.hypot(e.x-392,e.y-290)<55).length);if(!f.barr)this.removeGate('finalBarr45');}
 if(!f.cut&&f.wave<2&&f.time>=f.wave*10){const spots=[[630,490],[650,210],[125,110],[580,65],[95,375]].filter(([x,y])=>!this.blocked(x,y,13)&&Math.hypot(x-p.x,y-p.y)>115&&this.enemies.every(e=>Math.hypot(e.x-x,e.y-y)>35));if(spots.length>=3){for(const [i,[x,y]] of spots.slice(0,3).entries()){const e=enemy36(45200+f.wave*10+i,x,y,'walker',32);e.active=true;e.lastKnown={x:p.x,y:p.y};e.alert=6;this.enemies.push(e);}f.wave++;this.events.push('wave');}}
 if((f.cut||f.wave===2&&f.time>=20)&&!this.enemies.some(e=>e.hp>0)){f.final='done';this.removeGate('finalGate45');clear45(this,'최종 실전 테스트 완료');}
};
const objective45=P45.objective;P45.objective=function(){if(this.chapter===1&&!this.rest&&this.phase!=='lost'){const f=F45(this),k=this.story.scene;if(k==='checkpoint45')return f.final==='done'?'열린 검문소를 통과해 외곽 쉼터로 이동':f.final==='fight'?f.cut?'경보 차단 · 남은 적 정리':`최종 실전 · 습격 ${f.wave}/2 · 방어 또는 경보 차단`:'검문소 준비 · 휴식/정비 가능 · '+(f.key?'셔터 전원 작동':'관리실 열쇠 확보');if(['police45','home45'].includes(k))return '도시 외곽 방향으로 이동 · 선택 구역 탐색 중';}return objective45.call(this);};
const quest45=HB.quest43;HB.quest43=w=>{if(w?.storyMode&&w.chapter===1){const f=F45(w);if(w.story.scene==='clinic41b'&&f.clinic>0&&f.clinic<3)return {title:'작은 의원의 부탁',lines:[f.clinic===2?'부상자에게 응급 키트 전달':f.cloth?'처치실에서 응급 키트 제작':'진료실의 멸균 재료 확보']};if(w.story.scene==='police45'&&f.police===1)return {title:'비상 장비',lines:[f.policeOpen?'감염체 정리 후 보관실 확인':'보관실 개방 · 투척물 또는 일반 전투']};}return quest45(w);};
const rank45=HB.rank43;HB.rank43=w=>{const r=rank45(w),f=w.story.flags.lesson45;if(!f)return r;const t=track43(w),maps=['police45','home45','checkpoint45'],boxes=maps.flatMap(k=>HB.storyMap36(k,w.district.seed).containers.map(b=>k+':'+b.id));r.rows[0][1]+=Number(f.final==='done');r.rows[0][2]++;r.rows[1][1]+=Number(f.clinic===3)+Number(f.police===2)+Number(!!f.home)+Number(!!f.shop);r.rows[1][2]+=4;r.rows[2][1]+=maps.filter(k=>t.maps[k]).length;r.rows[2][2]+=maps.length;r.rows[3][1]+=boxes.filter(k=>t.searched[k]).length;r.rows[3][2]+=boxes.length;r.rows[5][1]+=Number(!!f.letter);r.rows[5][2]++;r.score=Math.round(r.rows.reduce((n,[,v,max,weight])=>n+weight*Math.min(1,v/max),0)*10);r.rank=r.rows.every(([,v,max])=>v===max)&&!t.hints?'SSS+':r.score>=950?'SSS':r.score>=850?'SS':r.score>=750?'S':r.score>=600?'A':r.score>=450?'B':'C';return r;};
const restore45=HB.restoreData;HB.restoreData=d=>{const w=restore45(d?.version==='0.0.44-beta1'?{...d,version:HB.VERSION}:d);if(w.storyMode&&w.chapter===1&&w.rest?.type==='mid'&&w.story.scene==='checkpoint45')w.map.name='검문소 안전 구역 · 중간 휴식';return w;};
const draw45=HB.drawStory36;HB.drawStory36=(c,w)=>{draw45(c,w);if(w.rest||w.chapter!==1)return;const f=F45(w);if(w.story.scene==='clinic41b'&&f.clinic!==3)HB.drawPerson36(c,155,315,'#867b6a',true);if(w.story.scene==='home45')HB.drawPerson36(c,790,320,'#8a826f');if(w.story.scene==='shop41b')HB.drawPerson36(c,100,155,'#9b8977');if(w.story.scene==='checkpoint45'&&w.story.flags.flood44?.joined){HB.drawPerson36(c,48,500,'#79725e',true);HB.drawPerson36(c,48,460,'#b58f6c');}};

// CH1 accessibility: reduce incoming damage on normal/easy; hard and other chapters retain original rules.
const armor45=HB.armorDamage;HB.armorDamage=(p,n)=>armor45(p,n*(p.lessonScale45||1));
const stepEase45=P45.step;P45.step=function(actions,dt=HB.STEP){for(const p of this.players)p.lessonScale45=this.chapter===1?(this.difficulty==='hard'?1:this.difficulty==='easy'?.6:.75):1;return stepEase45.call(this,actions,dt);};
const token45=HB.requestToken;HB.requestToken=(w,e,p)=>{if(w.storyMode&&w.chapter===1&&w.difficulty!=='hard'&&w.enemies.filter(q=>q.hp>0&&q.token?.target===p.id).length>=2)return false;return token45(w,e,p);};
