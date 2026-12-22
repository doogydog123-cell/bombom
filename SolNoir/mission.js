'use strict';
/* ---------- 1스테이지: 거리(d)에 따라 지형과 적이 나온다 ----------
   ROUTE 한 줄 = [거리, 적 종류, 값]. 거리나 줄을 바꾸면 구성이 바뀐다. */
const MISSIONS=[];
const MS={diff:1,ship:null,gates:[],mem:[],endT:0,ava:null,boost:1,n:0,m:null,on:false,state:'title',d:0,i:0,hold:null,cp:0,t:0,back:0,tally:0,kill0:0,seen:0,deaths:0,ring:null,pause:false,fade:0,keep:null,hint:{}};
const ROUTE1=[
 // ① 넓은 입구: 약한 떼로 몸풀기
 [30,'vee',{y:.5,n:5}],[115,'cross',{y:.45,n:6}],[200,'wave',{y:.3,n:5}],[310,'stair',{y:.28,dir:1,n:6}],[420,'cross',{n:8}],[495,'stair',{y:.66,dir:-1,n:5}],[530,'carrier',{item:'red'}],[570,'circle',{y:.42,n:6}],
 // ② 열린 하늘: 천장이 없다. 위에서 내리꽂고 바닥 언덕에서 쏜다
 [630,'vee',{y:.6,n:5}],[690,'turret',{}],[740,'swoop',{n:5}],[860,'snake',{y:.36,n:8}],[950,'turret',{}],[990,'crab',{y:.35}],[1025,'stair',{y:.5,dir:-1,n:6}],[1060,'swoop',{n:6,x:.76}],[1140,'carrier',{item:'blue'}],
 [1170,'vee',{y:.3,n:7}],[1260,'turret',{}],[1300,'gunner',{y:.35}],[1380,'wave',{y:.4,n:6}],[1450,'carrier',{item:'speed'}],
 // ③ 좁은 목: 위아래 벽이 함께 다가온다
 [1500,'check',{}],[1540,'crab',{y:.5}],[1620,'hatch',{}],[1660,'cross',{n:6}],[1690,'stair',{y:.38,dir:1,n:5}],[1770,'turret',{top:1}],[1810,'wave',{y:.5,n:6}],[1910,'circle',{y:.5,n:7}],
 [1965,'stair',{y:.6,dir:-1,n:5}],[2000,'carrier',{item:'red'}],[2040,'cross',{n:8}],[2140,'snake',{y:.5,n:8}],
 // ④ 회전 포탑 고리: 빈틈으로 들어가 심장을 부순다
 [2215,'vee',{y:.42,n:5}],[2250,'check',{}],[2290,'ring',{}],[2320,'circle',{y:.5,n:6}],[2480,'vee',{y:.22,n:5}],[2610,'stair',{y:.82,dir:-1,n:6}],[2740,'wave',{y:.3,n:5}],
 // ⑤ 바닥 없는 다리: 아래에서 솟구치고, 앞뒤에서 함께 온다
 [2840,'behind',{y:.62,n:4}],[2870,'vee',{y:.35,n:5}],[2960,'turret',{top:1}],[2990,'swoop',{n:5,low:1}],[3080,'pod',{item:'missile',y:.5}],[3120,'crab',{y:.5}],[3160,'turret',{top:1}],
 [3220,'swoop',{n:6,low:1,x:.76}],[3310,'gunner',{y:.65}],[3340,'behind',{y:.4,n:4}],[3430,'cross',{n:8}],[3510,'pod',{item:'hp',y:.5}],
 // 중간 보스
 [3620,'mid',{}],[3640,'check',{}],[3670,'pod',{item:'red',y:.5}],[3695,'swoop',{n:5,low:1}],[3720,'vee',{y:.4,n:7}],
 // ⑥ 굽이치는 길: 위로 아래로 길이 휜다
 [3765,'snake',{y:.4,n:7}],[3790,'carrier',{item:'blue'}],[3840,'stair',{y:.3,dir:1,n:7}],[3930,'hatch',{}],[3990,'crab',{y:.5}],[4050,'turret',{top:1}],[4090,'snake',{y:.5,n:8}],[4190,'circle',{y:.55,n:6}],
 [4235,'cross',{n:6}],[4270,'hatch',{top:1}],[4320,'worm',{y:.5}],[4350,'vee',{y:.45,n:6}],[4410,'wave',{y:.5,n:6}],[4470,'carrier',{item:'bit'}],[4490,'vee',{y:.5,n:5}],[4520,'turret',{}],[4550,'turret',{top:1}],[4575,'stair',{y:.36,dir:1,n:6}],[4610,'behind',{y:.5,n:5}],
 [4680,'carrier',{item:'missile'}],[4710,'cross',{n:8}],[4790,'crab',{y:.4}],[4820,'crab',{y:.6}],[4890,'stair',{y:.7,dir:-1,n:6}],[4980,'hatch',{}],[5010,'hatch',{top:1}],[5045,'vee',{y:.5,n:5}],[5080,'carrier',{item:'bit'}],[5120,'wave',{y:.5,n:6}],
 // ⑦ 마지막 공습: 다시 하늘이 열린다
 [5200,'check',{}],[5215,'vee',{y:.36,n:5}],[5230,'carrier',{item:'yellow'}],[5255,'snake',{y:.55,n:7}],[5290,'swoop',{n:6}],[5380,'gunner',{y:.32}],[5410,'turret',{}],[5470,'snake',{y:.36,n:9}],[5560,'carrier',{item:'hp'}],[5600,'swoop',{n:7,x:.74}],
 [5690,'vee',{y:.5,n:7}],[5720,'behind',{y:.25,n:4}],[5800,'circle',{y:.4,n:8}],[5880,'carrier',{item:'red'}],[5910,'cross',{n:10}],[6000,'stair',{y:.25,dir:1,n:8}],[6100,'wave',{y:.36,n:6}],[6170,'carrier',{item:'blue'}],[6225,'vee',{y:.6,n:5}],[6300,'swoop',{n:5}],
 [6500,'boss',{}]];
/* 지형 [거리, 천장 두께, 바닥 두께]. 음수면 그쪽 벽이 없다. 매번 똑같다 */
const LAND1=[[0,30,38],[1250,30,40],[1480,-40,62],[1700,-40,92],[1920,-40,54],[2130,-40,94],[2290,-40,80],[2440,96,102],[2560,122,116],[2700,122,116],[2880,22,28],[3560,22,28],[3740,64,-40],[3950,96,-40],[4130,52,-40],[4310,34,-40],[4540,34,-40],[4700,36,44],
 [4930,116,48],[5170,50,124],[5410,128,54],[5650,54,130],[5850,104,102],[6000,104,102],[6150,-40,56],[6420,-40,62],[6580,34,42],[9999,34,42]];
const land=(u,k)=>{let i=0;while(i<MS.m.land.length-2&&u>MS.m.land[i+1][0])i++;const a=MS.m.land[i],b=MS.m.land[i+1],t=clamp((u-a[0])/(b[0]-a[0]),0,1);return lerp(a[k],b[k],t*t*(3-2*t))};
/* 스크롤(배경과 벽이 흐르는 속도)과 진행(적이 나오는 순서)은 따로 간다. wK배만큼 벽을 옆으로 늘려, 벽은 스크롤 속도로 흐르고 진행은 P.pace를 따른다.
   화면 오른쪽 끝(적이 나오는 자리)을 기준으로 늘리므로 포대는 늘 제 벽에 붙는다. wU: 화면 x → 진행 거리, wX: 진행 거리 → 화면 x */
const wK=()=>MS.m.rate?1:Math.max(20,P.scroll)/Math.max(5,P.pace),wU=x=>MS.d+L+60+(x-L-60)/wK(),wX=d=>L+60+(d-MS.d-L-60)*wK();
const msCeil=x=>(land(wU(x),1)+8*bump(x+scroll,1.7))*P.wall/1.25+squeeze(x,1),msFloor=x=>S-(land(wU(x),2)+8*bump(x+scroll,4.2))*P.wall/1.25-squeeze(x,2);

MISSIONS.push({route:ROUTE1,land:LAND1,title:'생체 통로',end:6500,marks:[3620,6500],par:210,music:['stage','boss'],mid:()=>mkMid(),boss:()=>mkMother(),
 jumps:[['열린 하늘',690,1],['좁은 목',1500,2],['포탑 고리',2250,2],['바닥 없는 다리',2840,2],['중간 보스',3620,2],['굽이치는 길',3790,2],['마지막 공습',5200,3],['보스',6500,3]]});MS.m=MISSIONS[0];

/* ---------- 적 움직임 ---------- */
const X0=()=>L+60;
const keepIn=(e,y)=>clamp(y,Math.max(26,ceilY(e.x)+26),Math.min(S-26,floorY(e.x)-26));
/* 약한 떼: 쏘지 않고 한두 번에 터진다. 콤보를 잇는 재료 */
const SKIN=[{},{vee:'ray',circle:'squid',swoop:'ray'},{vee:'fighter',stair:'fighter'},{vee:'hornet',cross:'hornet',swoop:'hornet'},{vee:'plate',cross:'plate',circle:'leuk2',stair:'leuk2',swoop:'antib',snake:'leuk2'}],skin=(k,d)=>(MS.m.skins||SKIN[MS.n])?.[k]||d,wide=()=>clamp(L/854,.9,1.7);
const weak=(id,x,y,path,o={})=>mkEnemy(id,x,y,{path,by:y,nofire:true,...(id==='dart'?{hp:12,max:12}:{hp:8,max:8}),...o});
/* 떼 가운데 몇 마리는 쏜다. 맷집은 원래대로 */
const SHOOT=w=>({nofire:false,wait:w,hp:14,max:14,simple:true});
const veePath=(e,dt)=>{e.x-=dt*150*wide();const y=keepIn(e,e.by+Math.sin(e.age*2.2)*16),m=(y-e.y)/dt/160;e.y=y;return m};
const crossPath=(e,dt)=>{e.x-=dt*155*wide();const y=keepIn(e,e.by+e.sg*S*.25*Math.cos(e.age*1.9)),m=(y-e.y)/dt/200;e.y=y;return m};
const orbPath=(e,dt)=>{const a=e.a0+e.age*1.7,R0=66*wide(),y=keepIn(e,e.by+Math.sin(a)*R0),m=(y-e.y)/dt/200;e.x=e.x0-e.age*118*wide()+Math.cos(a)*R0;e.y=y;return m};
const stairPath=(e,dt)=>{e.x-=dt*195*wide();e.y=keepIn(e,e.by);return 0};
/* 벽이 없는 쪽에서 내려왔다가(올라왔다가) 되돌아간다 */
const swoopPath=(e,dt)=>{const u=e.age/2.7,h=Math.sin(Math.min(1,u)*Math.PI)*S*(e.dp||.62),y=e.sg>0?h-30:S+30-h,m=(y-e.y)/dt/260;e.x=e.x0-(e.age*70+e.age*e.age*36)*wide();e.y=y;e.rot=-clamp(m*.35,-.8,.8);if(u>=1)e.dead=true;return m};
const wavePath=(e,dt)=>{e.x-=dt*135;const y=keepIn(e,e.by+Math.sin(e.x*.012+(e.ph||0))*S*.13),m=(y-e.y)/dt/160;e.y=y;return m};
const snakePath=(e,dt)=>{e.x-=dt*175;const y=e.by+Math.sin(e.age*2.1)*S*.27,m=(y-e.y)/dt/180;e.y=clamp(y,ceilY(e.x)+24,floorY(e.x)-24);e.rot=-clamp(m*.28,-.6,.6);return m};
const behindPath=(e,dt)=>{e.x+=dt*(e.age<1?95:215);const y=keepIn(e,e.by+Math.sin(e.age*3+(e.ph||0))*34),m=(y-e.y)/dt/160;e.y=y;if(e.x>L+80)e.dead=true;return m};
const crabPath=(e,dt)=>{const go=e.age<8;if(e.x>L*.62)e.x-=dt*100;else e.x-=dt*(go?26:150);const y=go&&player?clamp(player.y-e.y,-46*dt,46*dt):0;e.y=clamp(e.y+y+Math.sin(e.age*4)*22*dt,ceilY(e.x)+28,floorY(e.x)-30);return y/dt/60};
const hopPath=(e,dt)=>{e.x-=dt*(e.age<6?78:140);const h=Math.abs(Math.sin(e.age*2.7)),y=floorY(e.x)-29-h*74,m=(y-e.y)/dt/200;e.y=y;return m};
const wallPath=(e,dt)=>{e.x-=dt*scv;e.y=e.flipY?ceilY(e.x)+22*size(e):floorY(e.x)-22*size(e);return 0};
const hatchPath=(e,dt)=>{wallPath(e,dt);e.gen=(e.gen??1)-dt;e.pose.charge=clamp(1-e.gen/.6,0,1);if(e.gen<=0&&e.x>L*.25&&e.x<L){e.gen=1.5;e.n++;if(e.n<=5){const d=e.flipY?1:-1,q=mkEnemy('drone',e.x,e.y+d*14,{by:e.y+d*(80+e.n%2*46),ph:e.n,path:riseP,wait:2.2});enemies.push(q);Snd.play('roll',.5)}}return 0};
const riseP=(e,dt)=>{const u=Math.min(1,e.age/.8);e.x-=dt*(60+90*u);const y=e.y+(e.by-e.y)*Math.min(1,dt*4)+Math.sin(e.age*4+e.ph)*30*dt,m=(y-e.y)/dt/120;e.y=y;return m};
/* 고리: 12칸 중 3칸이 비어 있고 그 틈이 돌아간다 */
const ringPath=(e,dt)=>{const r=MS.ring;if(!r){e.dead=true;return 0}if(e.id==='heart'){e.x=r.x;e.y=r.y;return 0}const a=r.a+e.slot*TAU/12;e.x=r.x+Math.cos(a)*r.r;e.y=r.y+Math.sin(a)*r.r;return 0};
function ringStart(){MS.ring={x:L+210,y:S/2,a:Math.PI*.25,r:138,t:0};enemies.push(mkEnemy('heart',L+210,S/2,{path:ringPath,wait:4,core:true}));for(let i=0;i<9;i++)enemies.push(mkEnemy('node',L+300,S/2,{path:ringPath,slot:i,wait:2+((i*4)%9)*.42}))}
function ringTick(dt){const r=MS.ring;if(!r)return;r.t+=dt;r.a+=dt*.62;r.x-=dt*(r.x>L*.62?95:r.t<17?20:120);
 if(!enemies.some(e=>e.id==='heart'&&!e.dying)){const q=enemies.filter(e=>e.id==='node'&&!e.dead);q.forEach((e,i)=>{gain(e);finish(e);});jolt(P.shakeBig*.7);ring(r.x,r.y,520,{w:14,life:.5,c:'#ffb35a'});say('고리 붕괴!','#ffc83d');Snd.play('killbig');MS.ring=null;return}
 if(r.x<-220){enemies.forEach(e=>{if(e.path===ringPath)e.dead=true});MS.ring=null}}

/* ---------- 구간 실행 ---------- */
const later=(n,gap,f)=>{for(let i=0;i<n;i++)queue.push({t:.01+i*gap,f:()=>f(i)})};
const DO={
 vee:o=>{const c=(o.n-1)/2;for(let i=0;i<o.n;i++)queue.push({t:.01+Math.abs(i-c)*.17,f:()=>weak(skin('vee','drone'),X0(),S*o.y+(i-c)*(o.s||34)*wide(),veePath,i===Math.floor(c)?SHOOT(1.3):{})})},
 cross:o=>later(o.n,.15,i=>weak(skin('cross','drone'),X0(),S*(o.y??.5),crossPath,{sg:i%2?1:-1,...(i%4===1?SHOOT(1.4):{})})),
 circle:o=>{for(let i=0;i<o.n;i++)queue.push({t:.01,f:()=>weak(skin('circle','drone'),X0()+90*wide(),S*o.y,orbPath,{x0:X0()+80*wide(),a0:i/o.n*TAU,...(i%3?{}:SHOOT(1.6+i*.3))})})},
 stair:o=>later(o.n,.17,i=>weak(skin('stair','dart'),X0(),S*(o.y+o.dir*i*.058),stairPath)),
 swoop:o=>{MS.dive={t:.75,x:(o.x??.92)-.12,low:!!o.low};for(let i=0;i<o.n;i++)queue.push({t:.6+i*.2,f:()=>weak(skin('swoop','dart'),L*(o.x??.92),o.low?S+30:-30,swoopPath,{x0:L*(o.x??.92),sg:o.low?-1:1,dp:o.h})})},
 wave:o=>later(o.n,.3,i=>mkEnemy('drone',X0(),S*o.y,{path:wavePath,ph:0,by:S*o.y,wait:gr(1.4,4)})),
 snake:o=>later(o.n,.17,()=>mkEnemy(skin('snake','dart'),X0(),S*o.y,{path:snakePath,by:S*o.y,nofire:true})),
 behind:o=>{if(!MS.hint.rear&&PW.lv){MS.hint.rear=1;say('뒤에서 온다! F로 포드를 뒤로','#ffc83d',2.6)}MS.warn={t:1.6,y:o.y};later(o.n,.35,i=>mkEnemy('drone',-60,S*o.y,{path:behindPath,by:S*o.y,ph:i*.7,flipX:true,wait:gr(1.8,3)}))},
 turret:o=>enemies.push(mkEnemy('turret',X0(),0,{path:wallPath,flipY:!!o.top,wait:1.7})),
 hatch:o=>enemies.push(mkEnemy('hatch',X0()+10,0,{path:hatchPath,flipY:!!o.top,nofire:true})),
 crab:o=>enemies.push(mkEnemy('crab',X0(),S*o.y,{path:crabPath})),
 gunner:o=>enemies.push(mkEnemy('gunner',X0(),S*o.y,{stay:L*.74})),
 worm:o=>enemies.push(mkEnemy('worm',X0(),S*o.y)),
 carrier:o=>enemies.push(mkEnemy('carrier',X0(),S*.8,{path:hopPath,item:o.item,nofire:true})),
 ring:ringStart,
 mid(){if(cut||siren)return false;MS.hold='mid';enemies.forEach(e=>{if(!e.dying&&!e.falling)finish(e)});queue=[];siren={t:0,mid:true};Snd.play('deny')},
 check(){if(MS.cp<MS.now){MS.cp=MS.now;say('체크포인트','#8ffff0',1.4);Snd.play('check')}},
 boss(){if(cut||siren)return false;MS.hold='boss';enemies.forEach(e=>{if(e.ship&&(e.x<-40||e.x>L+40))e.dead=true;else if(!e.dying&&!e.falling)finish(e)});queue=[];siren={t:0,mother:true};Snd.play('siren');Bgm.play(MS.m.music[1])}};
/* "적 등장 수"를 플레이에도 적용한다. 1배 기준은 구간을 짤 때 쓴 값이다.
   간격이 정해진 무리(소행성, 기뢰 등)는 촘촘해지고, 편대는 같은 모양이 뒤이어 더 온다 */
const SWARM0=[1,2,1.4,1.2,.8,1,1],FIXED=new Set(['drill','fall','weaver','train']);// FIXED: 많아지면 피할 길이 없어지는 것은 난이도로 늘리지 않는다
/* 줄마다 정해진 난수를 심고, 늘어난 몫(원래 수를 넘는 적)은 쏘지 않게 한다 */
function spawnRow(k,o){
 setSeed(MS.n*1009+MS.i*31);const old=new Set(queue),res=spawnGroup(k,o);let j=0;
 for(const q of queue)if(!old.has(q)){const n=++j,sd=MS.n*1009+MS.i*31+n*7919,f=q.f;q.f=()=>{setSeed(sd);const e=f();if(o.n&&n>o.n){e.extra=true;e.nofire=true}return e}}
 return res}
function spawnGroup(k,o){
 const r=P.swarm/SWARM0[MS.n]*(FIXED.has(k)?1:DF().m);if(!o.n||Math.abs(r-1)<.02)return DO[k](o);const N=Math.max(1,Math.round(o.n*r));
 if(o.gap&&o.n>2)return DO[k]({...o,n:N,gap:o.gap*o.n/N});
 let left=N,shift=0;while(left>0){const n=Math.min(left,o.n),old=new Set(queue);DO[k]({...o,n});let end=0;for(const q of queue)if(!old.has(q)){q.t+=shift;end=Math.max(end,q.t)}left-=n;shift=end+(n>1?Math.max(.2,(end-shift)/(n-1)):.8)}}
function msTick(dt){// 적 등장. waves() 대신 불린다
 for(const q of queue)q.t-=dt;queue=queue.filter(q=>q.t>0||(enemies.push(q.f()),false));
 if(MS.warn&&(MS.warn.t-=dt)<=0)MS.warn=null;if(MS.dive&&(MS.dive.t-=dt)<=0)MS.dive=null;
 shipTick(dt);
 if(MS.state==='play'&&!(MS.back>0)){canyonTick(dt);coreTick(dt)}
 if(MS.state==='ending')MS.endT+=dt;
 if(MS.state!=='play')return;
 if(MS.back>0){MS.back-=dt;MS.fade=1-clamp(MS.back/.5,0,1);if(MS.back<=0)msFrom(MS.cp,0,{...PW});return}
 MS.fade=Math.max(0,MS.fade-dt*2.5);MS.t+=dt;ringTick(dt);
 if(MS.hold){if(siren)return;const b=enemies.some(e=>e.boss||e.mid);if(b)return;if(MS.hold==='mid'&&MS.chain?.length){const e=MS.chain.shift()();enemies.push(e);say(e.name||KIND[e.id].name,'#ff9a7a',1.4);Snd.play('deny');return}
  if(MS.hold==='boss'){MS.hold='end';MS.state='clear';if(MS.ship)MS.ship.dead=.01;MS.tally=0;enemies.forEach(e=>finish(e));for(const b of bullets){b.dead=true;star(b.x,b.y,20)}queue=[];MS.time=MS.t;MS.kills=kills-MS.kill0;msRecord();Bgm.play('clear');return}
  if(MS.hold==='end')return;MS.hold=null}
 if(!player&&MS.i>0||MS.sun?.q)return;
 MS.d+=(MS.m.rate?P.pace:Math.max(20,scv)/wK())*dt;
 budTick();
 while(MS.i<MS.m.route.length&&MS.m.route[MS.i][0]<=MS.d){const [d,k,o]=MS.m.route[MS.i];MS.now=d;if(spawnRow(k,o)===false)break;MS.i++;if(MS.hold)break}}
/* 체크포인트나 구간에서 다시 시작 */
function msFrom(d,lv=0,carry=null){
 clearWorld();MS.d=Math.max(0,d-1);MS.i=MS.m.route.findIndex(r=>r[0]>=d);if(MS.i<0)MS.i=MS.m.route.length-1;MS.ship=null;MS.gates=[];MS.mem=[];MS.ava=null;MS.chain=null;MS.budUp=d>(MS.m.bud?.[0]??1e9);MS.boost=1;if(MS.m.shipFrom&&d>MS.m.shipFrom+10)shipStart();MS.hold=null;MS.ring=MS.warn=MS.dive=null;MS.back=0;MS.fade=1;pwReset();if(carry)Object.assign(PW,carry);if(lv){PW.lv=Math.min(4,lv+1);PW.laser='red';PW.speed=1}
 Bgm.play(MS.m.music[0]);scroll=MS.d;setSeed(MS.d|0);
 // 압착문·판막·심장 박동도 다시 시작할 때마다 같은 박자로
 time=100;stopSum=0;FIRED=[];Object.assign(BT,{ph:0,v:0,n:0,amp:6});Object.assign(PW,{ph:0,lt:0,mt:0});newPlayer();player.inv=2.2}
function msStart(next){const carry=next?{lv:PW.lv,laser:PW.laser,bits:PW.bits,missile:PW.missile,speed:PW.speed}:null,was=MS.test;if(!next)resetRun();MS.state='play';MS.t=0;MS.cp=0;MS.deaths=0;if(!next)MS.sum={t:0,deaths:0,kills:0,from:MS.n};MS.kill0=kills;MS.hint={};MS.test=next?was:hidLocked()||!!MS.force&&!hidOpen(MS.n);MS.pause=window.MSPAUSE=false;scroll=0;msFrom(0,!next&&MS.m.hid?2:0,carry);MS.fade=0;Snd.play('get');say(`${MS.m.hid?'히든':MS.n+1} ${MS.m.title}`,'#ffffff',2)}
const msPick=(i,force=false)=>{MS.force=force;MS.n=clamp(i,0,force?MISSIONS.length-1:Math.min(MISSIONS.length-1,lastPick()));MS.m=MISSIONS[MS.n];setStage(MS.n);resetRun();msTitle();panel();sync();Snd.play('tick')};
function msNext(){MS.n=nextStage();MS.m=MISSIONS[MS.n];setStage(MS.n);msStart(true);panel();sync()}
function msTitle(){MS.ship=null;MS.gates=[];MS.mem=[];MS.ava=null;MS.boost=1;MS.state='title';MS.d=0;MS.i=0;MS.hold=MS.ring=MS.warn=null;MS.fade=0;MS.back=0;clearWorld();pwReset();Bgm.play('title')}
function msDeath(over){MS.deaths++;pwLose();if(!over&&P.checkpoint){MS.back=1.7;respawnT=99}}
function msEnter(){MS.on=true;MS.keep={auto:G.auto,stage,target:G.target};G.mode='battle';G.auto=false;G.target=null;MS.n=clamp(stage,0,MISSIONS.length-1);MS.m=MISSIONS[MS.n];setStage(MS.n);keys.clear();resetRun();msTitle()}
function msLeave(){MS.on=false;MS.ship=null;MS.gates=[];MS.mem=[];MS.ava=null;window.MSPAUSE=false;MS.pause=false;G.auto=MS.keep.auto;setStage(MS.keep.stage);clearWorld();resetRun();pwReset();Bgm.stop()}
function msRecord(){hidClear();const Q=MS.sum;Q.t+=MS.time;Q.deaths+=MS.deaths;Q.kills+=MS.kills;let b=ST.bombs*3000+Math.max(0,240-MS.time|0)*50+(MS.deaths?0:20000);b=Math.round(b*DF().score/10)*10;MS.bonus=b;ST.score+=b;const r=MS.deaths===0?(MS.time<MS.m.par?'S':'A'):MS.deaths<=2?'B':'C';MS.rank=r;MS.fresh=false;MS.best=0;if(MS.test||G.god||G.freeBomb||G.auto)return;try{const o=bestOf();MS.best=Math.max(o,ST.score);MS.fresh=ST.score>o;localStorage.setItem(recKey(),MS.best)}catch{MS.best=ST.score}}
const msKey=()=>{if(!MS.on)return false;if(MS.state==='title'){if(hidLocked())Snd.play('deny');else msStart();return true}if(MS.state==='clear'&&MS.tally>4.2){if(nextStage()>=0)msNext();else msEnding();return true}if(MS.state==='ending'&&MS.endT>7){msPick(0);return true}return false};
const msPause=v=>{if(MS.on&&MS.state==='play'){MS.pause=v??!MS.pause;window.MSPAUSE=MS.pause;keys.clear();Snd.play('tick')}};

/* ---------- 화면 ---------- */
function msDraw(){// 고리를 잇는 뼈대
 const r=MS.ring;if(!r)return;ctx.lineCap='round';if(!ringArt(r))for(const [c,w] of [[INK,15],['#5f6c79',9],['#8794a0',3]]){ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.arc(r.x,r.y,r.r,r.a-.1,r.a+8*TAU/12+.1);ctx.stroke()}
 ctx.strokeStyle='#5c1f31';ctx.lineWidth=5;for(let i=0;i<9;i+=2){const a=r.a+i*TAU/12;ctx.beginPath();ctx.moveTo(r.x+Math.cos(a)*r.r,r.y+Math.sin(a)*r.r);ctx.quadraticCurveTo(r.x+Math.cos(a+.5)*r.r*.5,r.y+Math.sin(a+.5)*r.r*.5,r.x,r.y);ctx.stroke()}}
function pwHud(w,h){// 오른쪽 위: 진행도와 파워업
 ctx.save();ctx.globalAlpha=P.uiAlpha;ctx.translate(w,0);ctx.scale(P.uiScale,P.uiScale);ctx.translate(-w,0);
 const x=w-16,n=(G.vert?96:150)/Math.max(1,P.uiScale),u=clamp(MS.d/MS.m.end,0,1);if(MS.on){ctx.fillStyle=INK;ctx.fillRect(x-n-2,12,n+4,9);ctx.fillStyle='#26343a';ctx.fillRect(x-n,14,n,5);ctx.fillStyle='#8fd8cc';ctx.fillRect(x-n,14,n*u,5);for(const d of MS.m.marks){ctx.fillStyle='#ff5a4a';ctx.fillRect(x-n+n*d/MS.m.end-2,11,4,11)}ctx.fillStyle='#ffffff';disc(x-n+n*u,16.5,5)}
 let X=x-9;const ic=(k,t)=>{ctx.save();ctx.translate(X,MS.on?40:22);ctx.scale(.58,.58);drawGem(k);ctx.restore();if(t){txt(t,X-12,(MS.on?45:27),12,'#ffffff','right');X-=t.length*13}X-=27};
 if(PW.lv&&PW.laser)ic(PW.laser,PW.lv===4?'최대':String(PW.lv));if(PW.bits)ic('bit',PW.bits>1?'2':'');if(PW.missile)ic('missile',PW.missile>2?'최대':PW.missile>1?'2':'');if(PW.speed)ic('speed',PW.speed>1?'2':'');ctx.restore()}
function msHud(w,h){
 if(MS.state==='ending'){drawEnding(w,h);return}
 shipGuide(w,h);
 if(MS.warn){const y=G.vert?h-70:h*MS.warn.y,a=.5+.5*Math.sin(time*16);ctx.globalAlpha=a;ctx.fillStyle='#ff5a4a';ctx.beginPath();if(G.vert){const X=w*MS.warn.y;ctx.moveTo(X-16,y+26);ctx.lineTo(X,y);ctx.lineTo(X+16,y+26)}else{ctx.moveTo(12,y-18);ctx.lineTo(40,y);ctx.lineTo(12,y+18)}ctx.fill();ctx.globalAlpha=1}
 if(MS.dive){// 위아래에서 뛰어드는 곳을 미리 알린다
  const q=MS.dive,s=q.low?-1:1;ctx.globalAlpha=.5+.5*Math.sin(time*16);ctx.fillStyle='#ff5a4a';ctx.beginPath();if(G.vert){const X=q.low?w-12:12,Y=h*(1-q.x);ctx.moveTo(X,Y-18);ctx.lineTo(X+s*28,Y);ctx.lineTo(X,Y+18)}else{const X=w*q.x,Y=q.low?h-12:12;ctx.moveTo(X-18,Y);ctx.lineTo(X,Y+s*28);ctx.lineTo(X+18,Y)}ctx.fill();ctx.globalAlpha=1}
 if(MS.fade>0){ctx.fillStyle=`rgba(5,8,12,${MS.fade})`;ctx.fillRect(0,0,w,h)}
 const v=G.vert,c=w/2;
 if(MS.pause){ctx.fillStyle='rgba(5,8,12,.7)';ctx.fillRect(0,0,w,h);txt('일시정지',c,h/2,40,'#ffffff','center',900);txt('계속하기: '+(DEV==='pad'?okN():kn('pause')),c,h/2+34,16,'#8fd8cc','center');if(DEV==='pad')txt(btnName(1)+' 길게: 처음 화면'+'.'.repeat(Math.min(3,PAD.back*4|0)),c,h/2+60,14,'#dfe9ea','center')}
 if(MS.state==='title'){
  const ta=titleArt(w,h);if(!ta){ctx.fillStyle='rgba(5,9,13,.62)';ctx.fillRect(0,0,w,h)}ctx.save();G.vert=false;ctx.translate(v?c+10:w*.75,v?h*.33:h*.5+Math.sin(time*1.6)*7);if(!ta||G.who!=='plane'&&(ctx.translate(v?-w*.28:w*.14,v?-h*.03:h*.2),ctx.scale(.62,.62),1))drawRig(ctx,G.who,{...POSE(),t:time,mx:.2,ly:Math.sin(time*2)*.3},G.who==='plane'?(v?2.1:2.7):(v?2:2.7),{rim:1});G.vert=v;ctx.restore();
  const x=v?c:w*.07,al=v?'center':'left',y=v?h*.468:h*.452;logoTick();const tall=logoTall()&&!v,sx=tall?x+8+238/LOGO.c[1]:x;drawLogo(v?c:x-8,v?6:10,v?(logoTall()?184:168):tall?238:172,al,w,h);ctx.globalAlpha=logoMenu();const lock=hidLocked();txt(`◀  ${stgName(MS.n)}  ▶`,sx,y,20,MS.m.hid?'#ffd06a':'#8fd8cc',al,900);txt(lock?'???':MS.m.title,sx,y+(v?40:35),v?36:34,'#ffffff',al,900);
  const cw=v?96:74,gp=6,X1=v?c-(cw*4+gp*3)/2:x,cy=y+(v?56:47),pr=MS.diff>=2?24:0;if(pr)petRow(x,cy+68,al);diffChips(X1,cy,cw,gp);stgArrows(`◀  ${stgName(MS.n)}  ▶`,sx,y,al);txt((P.lifeMode==='hp'?`체력 ${hpMax()}칸 · `:'')+DIFF[MS.diff].d,x,cy+48,13,DIFF[MS.diff].c,al,700);
  const bs=bestOf(),Y=cy+(v?84:78)+pr;if(bs)txt('최고 '+bs.toLocaleString(),ta&&!v?w*.64:v?c:w*.75,v?h*.95:h*(ta?.97:.8),15,'#ffc83d','center');
  if(lock){const q=lockText();txt('여는 조건',x,Y,v?16:17,'#ffc83d',al);q.forEach((s,i)=>txt(s,x,Y+24+i*22,v?15:16,'#e8d8ff',al))}else txt(Math.sin(time*5)>-.4?okN()+' 또는 화면을 눌러 출격':'',x,Y,v?18:20,'#ffc83d',al);if(!lock)
  [['← →','스테이지 고르기'],['↑ ↓','난이도 고르기'],[mvN(),'이동'],[kn('charge'),'모았다 떼면 차지포'],[kn('bomb'),'폭탄'],[kn('roll'),'대쉬'],[kn('podD'),'포드 거리'],[kn('podF'),'포드 앞뒤 바꾸기'],[kn('pause'),'일시정지']].forEach(([a,b],i)=>{const q=Y+(v?32+i*20:24+(i%5)*17),kx=v?w*.27:x+(i>4?172:0);txt(a,kx,q,v?13:12,'#8ffff0');txt(b,kx+Math.max(v?62:50,ctx.measureText(a).width+9),q,v?13:12,'#dfe9ea')});ctx.globalAlpha=1}
 if(MS.state==='clear'){const t=MS.tally;ctx.fillStyle=`rgba(5,9,13,${.72*seg(t,1.6,2.2)})`;ctx.fillRect(0,0,w,h);const z=1+.6*(1-outCubic(seg(t,.6,.95)));if(t>.6)txt(`${stgName(MS.n)} CLEAR`,c,h*.27,(v?38:58)*z,'#ffffff','center',900);
  const m=MS.time||0,row=[['난이도',DIFF[MS.diff].name],['걸린 시간',`${m/60|0}분 ${String(m%60|0).padStart(2,'0')}초`],['격추',`${MS.kills}기`],['당한 횟수',`${MS.deaths}번`],['보너스',MS.bonus.toLocaleString()],['점수',ST.score.toLocaleString()]],X=v?w*.12:w*.27,R=v?w*.88:w*.6;
  row.forEach(([a,b],i)=>{if(t<2.1+i*.24)return;const y=h*.37+i*31;txt(a,X,y,18,'#8fd8cc');txt(b,R,y,20,i===5?'#ffc83d':'#ffffff','right')});
  if(t>3.7){const k=1+1.4*(1-outCubic(seg(t,3.7,3.95)));txt(MS.rank,v?c:w*.75,v?h*.8:h*.6,130*k,{S:'#ffc83d',A:'#ff7a6a',B:'#6fb8ff',C:'#b9c6c9'}[MS.rank],'center',900);if(MS.fresh||!MS.best)txt(MS.fresh?'최고 기록!':'시험 플레이(기록 안 함)',v?c:w*.75,v?h*.86:h*.7,18,'#8ffff0','center')}
  if(t>3.9&&MS.note)txt(MS.note[0],c,h*.885,v?14:18,MS.note[1],'center');if(t>4.2&&Math.sin(time*5)>-.4)txt(nextStage()>4?okN()+' 또는 화면을 누르면 히든 스테이지로!':nextStage()>=0?okN()+' 또는 화면을 누르면 다음 스테이지':okN()+' 또는 화면을 눌러 계속',c,h*.94,16,'#dfe9ea','center')}}
