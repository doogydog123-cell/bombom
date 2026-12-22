'use strict';
// YAR41 beta2 — player QA hotfix. No progression balance changes.
HB.canAdvance41b=w=>!!(w?.storyMode&&HB.safe(w)&&w.story.complete&&w.rest.type==='end'&&w.chapter<5);
const camp41b=HB.camp36;
HB.camp36=f=>{const m=camp41b(f);m.portals.push({x:560,y:365,id:'depart41b',kind:'restMenu',label:'다음 챕터 출발 · F'});return m;};
const rest41b=HB.StoryWorld.prototype.storyRest;
HB.StoryWorld.prototype.storyRest=function(type,o){const ok=rest41b.call(this,type,o);if(ok&&type==='end'&&this.chapter>=5)this.map.portals=this.map.portals.filter(x=>x.id!=='depart41b');return ok;};
const restore41b=HB.restoreData;
HB.restoreData=d=>{if(d?.version==='0.0.41-beta1')d={...d,version:HB.VERSION};const w=restore41b(d);if(w.storyMode&&w.chapter>=5&&w.rest?.type==='end')w.map.portals=w.map.portals.filter(x=>x.id!=='depart41b');return w;};
const obj41b=HB.StoryWorld.prototype.objective;
HB.StoryWorld.prototype.objective=function(){if(HB.canAdvance41b(this))return 'CH.'+this.chapter+' 완료 · 오른쪽 아래 출발 지점 F 또는 [CH.'+(this.chapter+1)+' 출발]';return obj41b.call(this);};
// Spitter death: seeded scatter, floor-only, one application per enemy. Uses existing acid effects/damage.
const hurt41b=HB.World.prototype.hurt;
HB.World.prototype.hurt=function(e,n,p,a=0,knock=0,contact=null){
 const alive=e.hp>0;hurt41b.call(this,e,n,p,a,knock,contact);
 if(!alive||e.hp>0||e.role!=='spitter')return;
 HB.area34(this,e.x,e.y,22,'acid',9);
 const count=3+Math.floor(this.random()*3);
 for(let i=0;i<count;i++){
  for(let j=0;j<12;j++){const angle=this.random()*Math.PI*2,d=34+this.random()*60,x=e.x+Math.cos(angle)*d,y=e.y+Math.sin(angle)*d,r=14+this.random()*12;
   if(this.blocked(x,y,r)||!this.lineClear(e.x,e.y,x,y))continue;
   HB.area34(this,x,y,r,'acid',8+this.random()*4);break;
  }
 }
};
// Tank: use circular swept clearance, not center-only line-of-sight, around static geometry.
// A bounded BFS route is recomputed when goal/map changes. No teleporting or collision bypass.
const tankClear41b=(w,x,y,xx,yy,r)=>{
 const n=Math.max(1,Math.ceil(Math.hypot(xx-x,yy-y)/4));
 for(let i=1;i<=n;i++)if(w.blocked(x+(xx-x)*i/n,y+(yy-y)*i/n,r))return false;
 return true;
};
HB.tankRoute41b=(w,e,p)=>{
 const size=16,C=Math.ceil(w.map.w/size),R=Math.ceil(w.map.h/size),r=e.r;
 const point=i=>({x:(i%C+.5)*size,y:(Math.floor(i/C)+.5)*size});
 const near=(x,y,from)=>{const cx=Math.floor(x/size),cy=Math.floor(y/size),out=[];for(let dy=-4;dy<=4;dy++)for(let dx=-4;dx<=4;dx++){const X=cx+dx,Y=cy+dy;if(X<0||X>=C||Y<0||Y>=R)continue;const i=Y*C+X,v=point(i);if(w.blocked(v.x,v.y,r))continue;if(from&&!tankClear41b(w,from.x,from.y,v.x,v.y,r))continue;out.push([i,Math.hypot(v.x-x,v.y-y)]);}return out.sort((a,b)=>a[1]-b[1]).map(a=>a[0]);};
 const start=near(e.x,e.y,e)[0],goals=near(p.x,p.y,null);
 if(start==null||!goals.length)return [];
 // Prefer reachable cells near player, even if player is in a gap too small for boss.
 const pred=new Int32Array(C*R).fill(-1),queue=[start];pred[start]=start;
 const goalSet=new Set(goals.slice(0,12));let end=-1;
 for(let i=0;i<queue.length;i++){
  const k=queue[i],v=point(k);if(goalSet.has(k)){end=k;break;}
  for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const X=k%C+dx,Y=Math.floor(k/C)+dy;if(X<0||X>=C||Y<0||Y>=R)continue;const n=Y*C+X;if(pred[n]>=0)continue;const t=point(n);if(w.blocked(t.x,t.y,r)||!tankClear41b(w,v.x,v.y,t.x,t.y,r))continue;pred[n]=k;queue.push(n);}
 }
 if(end<0)return [];
 const path=[];for(let i=end;;i=pred[i]){path.push(point(i));if(i===start)break;}return path.reverse();
};
const special41b=HB.specialStep34;
HB.specialStep34=(w,e,p,visible,dt)=>{
 if(e.role!=='tank'||!w.storyMode||w.story.scene!=='garage'||e.pattern!=='idle')return special41b(w,e,p,visible,dt);
 const d=Math.hypot(p.x-e.x,p.y-e.y),stop=e.r+p.r+4,ratio=Math.max(0,(d-stop)/Math.max(1,d)),tx=e.x+(p.x-e.x)*ratio,ty=e.y+(p.y-e.y)*ratio;
 const clear=tankClear41b(w,e.x,e.y,tx,ty,e.r);
 if(clear){e.route41b=null;return special41b(w,e,p,visible,dt);}
 // Do not wind up a charge into a pillar simply because the narrow ray can see the player.
 special41b(w,e,p,false,dt);
 if(!e.active&&!visible&&d>520)return false;
 let route=e.route41b;
 if(!route||route.map!==w.map.storyKey||Math.hypot(route.tx-p.x,route.ty-p.y)>48||!route.points.length){if(route?.retry>w.tick)return true;route=e.route41b={map:w.map.storyKey,tx:p.x,ty:p.y,points:HB.tankRoute41b(w,e,p),retry:w.tick+30};}
 while(route.points.length&&Math.hypot(e.x-route.points[0].x,e.y-route.points[0].y)<3)route.points.shift();
 const v=route.points[0];if(!v){e.moving=false;return true;}
 const dx=v.x-e.x,dy=v.y-e.y,n=Math.hypot(dx,dy),s=Math.min(n,e.speed*dt);e.aim=Math.atan2(dy,dx);w.slide(e,dx/n*s,dy/n*s);e.moving=true;
 if(!tankClear41b(w,e.x,e.y,v.x,v.y,e.r))e.route41b=null;
 return true;
};

// CH1 content expansion: a real 2F service-route detour and two optional street interiors.
const extraMaps41b={
 hotel2F41b:{size:[1152,768],name:'호텔 2F · 직원 통로',spawn:[100,640],
 blocks:[[14,470,910,14],[14,260,66,14],[220,260,918,14],[80,260,140,14,'wall','detourGate41b','door'],[340,600,14,154],[680,600,14,154],[350,14,14,135],[700,14,14,135],[14,165,120,14],[220,165,245,14],[550,165,240,14],[875,165,263,14],[870,300,110,32,'furniture',null,'desk'],[70,695,100,40,'furniture',null,'sofa'],[460,675,100,42,'furniture',null,'desk']],
 rooms:[[14,484,1124,270,'2층 하강 통로'],[14,274,1124,196,'직원용 복도'],[14,14,336,151,'사무실'],[364,14,336,151,'세탁실'],[714,14,424,151,'비상계단 입구'],[14,179,1124,81,'출구 복도']],
 portals:[['key41b',842,350,'직원용 비상문 열쇠 · F'],['door41b',150,310,'잠긴 비상문 · F'],['lobby41b',1040,115,'1층 계단으로 · F'],['staff41b',230,550,'호텔 직원의 무전기 · F']],
 boxes:[['2f-med',400,100,'응급 보급함',['med','pistolAmmo']],['2f-tools',535,615,'정비 가방',['scrap','food']],['2f-linen',940,660,'비상 식량',['food','pistolAmmo']]],
 enemies:[[411,490,540,'walker',48],[412,1000,610,'walker',45],[413,610,370,'runner',38],[414,665,215,'walker',48]]},
 shop41b:{size:[672,480],name:'시내 · 편의점',spawn:[330,410],blocks:[[75,80,120,38,'furniture',null,'desk'],[130,220,120,38,'furniture'],[420,220,120,38,'furniture'],[330,14,14,126]],
 rooms:[[14,14,644,452,'편의점 매장']],portals:[['shopExit41b',330,435,'도로로 돌아가기 · F']],
 boxes:[['shop-food41b',70,300,'식품 진열대',['food','food']],['shop-ammo41b',490,85,'버려진 가방',['pistolAmmo','scrap']]],enemies:[[421,400,115,'walker',42],[422,175,155,'runner',35]]},
 clinic41b:{size:[768,576],name:'시내 · 작은 의원',spawn:[105,505],blocks:[[14,270,190,14],[300,270,454,14],[385,14,14,256],[14,445,430,14],[530,445,224,14],[70,75,120,62,'furniture',null,'bed'],[510,85,110,62,'furniture',null,'bed']],
 rooms:[[14,14,371,256,'진료실'],[399,14,355,256,'처치실'],[14,284,740,161,'대기실'],[14,459,740,103,'현관']],
 portals:[['clinicExit41b',105,530,'도로로 돌아가기 · F']],boxes:[['clinic-med41b',260,90,'의약품 보관함',['med','med']],['clinic-kit41b',620,345,'구급 가방',['med','pistolAmmo']]],enemies:[[431,625,390,'walker',52],[432,320,195,'walker',45]]}
};
const entrances41b={shop41b:{id:'shop41b',x:170,y:176,label:'편의점 들어가기 · F'},clinic41b:{id:'clinic41b',x:950,y:176,label:'의원 들어가기 · F'}};
for(const [key,d] of Object.entries(extraMaps41b))HB.storySpawn36[key]=d.spawn;
const map41b=HB.storyMap36;
HB.storyMap36=(key,seed=42)=>{
 const d=extraMaps41b[key];if(!d){
  const m=map41b(key,seed);
  if(key==='stairs'){m.name='비상계단 · 3F → 2F';const o=m.portals.find(v=>v.id==='lobby');if(o)o.label='막힌 계단 · 2층 우회로';}
  if(key==='street')for(const o of Object.values(entrances41b))m.portals.push({...o,kind:'story'});
  return m;
 }
 const [w,h]=d.size,rng=HB.rng(seed),m={seed,w,h,name:d.name,storyKey:key,interior:true,district:false,buildings:[],blocks:[],rooms:[],containers:[],lamps:[],portals:[],tiles:Array.from({length:h/48},()=>Array.from({length:w/48},()=>({kind:'interior',shade:Math.floor(rng()*5)}))),director34:{pressure:0,cool:0,budget:0,spawned:0}};
 for(const [x,y,bw,bh,kind='wall',id,style] of [[0,0,w,14],[0,h-14,w,14],[0,0,14,h],[w-14,0,14,h],...d.blocks])m.blocks.push({x,y,w:bw,h:bh,kind,id,style});
 for(const [x,y,w,h,name] of d.rooms)m.rooms.push({x,y,w,h,name});
 for(const [id,x,y,name,items] of d.boxes){const c={id,x,y,w:48,h:30,kind:'furniture',name,items:items.map(kind=>({kind,rarity:'common'})),searched:false,hold:.65};m.containers.push(c);m.blocks.push(c);}
 for(const [id,x,y,label] of d.portals)m.portals.push({id,x,y,label,kind:'story'});
 for(let y=100;y<h;y+=200)for(let x=120;x<w;x+=300)m.lamps.push({x,y});return m;
};
const enter41b=HB.StoryWorld.prototype.enterStory;
HB.StoryWorld.prototype.enterStory=function(key){
 const oldKey=this.story?.scene,saved=this.storyMaps.has(key);enter41b.call(this,key);
 const d=extraMaps41b[key];if(d){
  if(!saved)this.enemies=d.enemies.map(([id,x,y,k,h])=>enemy36(id,x,y,k,h));
  this.setPhase(key==='hotel2F41b'?'stairs2F41b':'explore41b');
  if(key==='hotel2F41b'&&!saved){this.notice='계단이 무너졌다. 직원용 통로를 찾아야 한다.';this.bark={speaker:'주인공',text:'아래층 계단이 막혔어. 직원용 출입문을 찾아보자.',until:this.storyClock+5};}
 }else if(key==='street'&&entrances41b[oldKey]){
  this.setPhase('street');const o=entrances41b[oldKey];this.players[0].x=o.x;this.players[0].y=o.y+25;
  HB.party37(this).filter(v=>v.status==='active').forEach((v,i)=>{const x=o.x+(i%2?1:-1)*(35+20*i),y=o.y+50;if(!this.blocked(x,y,v.r)){v.x=x;v.y=y;}});
 }
};
const allowed41b=HB.StoryWorld.prototype.portalAllowed;
HB.StoryWorld.prototype.portalAllowed=function(id){
 if(this.chapter!==1||this.rest||this.story.choice||this.phase==='lost')return allowed41b.call(this,id);
 const k=this.story.scene,f=this.story.flags;
 if(k==='hotel2F41b')return !!({key41b:!f.staffKey41b,door41b:f.staffKey41b&&!f.detourOpen41b,lobby41b:f.detourOpen41b,staff41b:!f.staffBark41b})[id];
 if(k==='street'&&entrances41b[id])return true;
 if(k==='shop41b')return id==='shopExit41b';
 if(k==='clinic41b')return id==='clinicExit41b';
 return allowed41b.call(this,id);
};
const trans41b=HB.StoryWorld.prototype.transition;
HB.StoryWorld.prototype.transition=function(p,o){
 if(!this.rest&&this.chapter===1&&o.kind==='story'&&this.portalAllowed(o.id)){
  const f=this.story.flags;
  switch(o.id){
   case 'lobby':if(this.story.scene==='stairs'){this.enterStory('hotel2F41b');return true;}break;
   case 'staff41b':f.staffBark41b=true;this.bark={speaker:'호텔 무전기',text:'2층 비상문 열쇠는 직원용 데스크 근처에 있습니다. 정문 쪽은 위험합니다…',until:this.storyClock+6};return true;
   case 'key41b':f.staffKey41b=true;this.notice='직원용 비상문 열쇠 확보';return true;
   case 'door41b':f.detourOpen41b=true;this.removeGate('detourGate41b');this.notice='비상문 개방';return true;
   case 'lobby41b':this.enterStory('lobby');return true;
   case 'shop41b':case 'clinic41b':this.enterStory(o.id);return true;
   case 'shopExit41b':case 'clinicExit41b':this.enterStory('street');return true;
  }
 }
 return trans41b.call(this,p,o);
};
const objDetour41b=HB.StoryWorld.prototype.objective;
HB.StoryWorld.prototype.objective=function(){
 if(this.chapter===1&&!this.rest&&this.phase!=='lost'){
  if(this.story.scene==='hotel2F41b')return !this.story.flags.staffKey41b?'2층 우회 · 직원용 열쇠를 찾으세요':!this.story.flags.detourOpen41b?'직원용 비상문을 여세요':'1층 로비로 이동';
  if(entrances41b[this.story.scene])return '건물 탐색 · 보급품 확보 후 도로로 복귀';
  if(this.story.scene==='street')return '도시 외곽 캠프로 · 편의점/의원 탐색 가능 (선택)';
 }
 return objDetour41b.call(this);
};
