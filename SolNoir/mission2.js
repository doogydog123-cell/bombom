'use strict';
/* ---------- 2스테이지 "광활한 우주": 적 그림, 움직임, 구간, 보스 ---------- */
const VIO='#7a6fa0',VIO2='#4b4270',VIO3='#c3b8e6',ROCK='#6f7685',ROCK2='#454c5c',ROCK3='#a9b2c2';
const rockShape=[...Array(8)].map((_,s)=>{const p=[];for(let j=0;j<10;j++){const a=j/10*TAU,q=34*(.78+hash(s*17+j)*.34);p.push([Math.cos(a)*q,Math.sin(a)*q])}return poly(p)});
Object.assign(RIG,{
/* 소행성 */
rock(p){const s=(p.seed||0)%8;part(rockShape[s],ROCK,'M-50,8 C-10,20 20,14 50,-4 L50,50 L-50,50Z',ROCK2,'M-26,-20 C-12,-34 12,-34 22,-24 C6,-28 -10,-24 -22,-12Z',ROCK3);for(const [x,y,r] of [[-12,2,7],[10,-10,5],[8,14,6]]){mark(circ(x,y,r),ROCK2);mark(circ(x+1.5,y+1.5,r*.65),'#363c4a')}cracks(p.hp,['M-4,-30 L4,-12 L-8,2 L4,18','M20,-14 L10,-2'])},
/* 우주 해파리: 오므렸다 펴면서 나아간다 */
squid(p){const q=Math.sin(p.t*4.2),o=.5+.5*q;for(let i=0;i<5;i++)ribbon(12,(i-2)*9,(i-2)*.16*(1+o)+p.ly*.2,7,8+o*3,8,2,i%2?FLESH:VIO,null,(u,j)=>Math.sin(p.t*5-j*.7+i)*.4*u);
 at(0,0,0,1+q*.07,1-q*.1,()=>{part('M16,-26 C-10,-36 -38,-22 -40,0 C-38,22 -10,36 16,26 C24,14 24,-14 16,-26Z',VIO,'M-50,8 C-20,18 10,16 30,6 L30,40 L-50,40Z',VIO2,'M-28,-16 C-18,-27 0,-29 10,-24 C-4,-24 -16,-18 -24,-8Z',VIO3);for(const s of [-1,1])line(`M8,${s*24} C-2,${s*18} -6,${s*10} -6,${s*3}`,VIO2,3);core(-16,0,10,p)});cracks(p.hp,['M4,-26 L-4,-12 L6,-4'])},
/* 가오리: 편대로 와서 한 바퀴 돌아 나간다 */
ray(p){const f=Math.sin(p.t*8)*.12;ribbon(24,0,p.ly*.3,6,9,7,2,VIO2,null,(u,j)=>Math.sin(p.t*7-j*.7)*.3*u);
 for(const s of [-1,1])at(0,0,0,1,s*(1+f),()=>part('M-22,2 C-14,18 4,44 34,50 C24,34 26,18 26,4Z','#5f86a8','M-6,20 C4,36 20,46 36,52 L50,10 L20,8Z','#3a5876'));
 part('M-36,0 C-28,-13 6,-15 28,-6 L28,6 C6,15 -28,13 -36,0Z','#7fa8c8','M-40,3 L40,2 L40,20 L-40,20Z','#4d7294','M-24,-6 C-10,-11 8,-10 20,-5 C6,-6 -10,-5 -22,-2Z','#d6ecfa');for(const s of [-1,1])mark(circ(-20,s*4.5,3),p.charge>.05?'#ffe98a':'#ff4a4a')},
/* 기뢰: 가까이 가면 부풀다가 터진다 */
mine(p){const c=p.charge,r=1+c*.35+.04*Math.sin(p.t*5);for(let i=0;i<8;i++)at(0,0,i*TAU/8+p.t*.4,r,r,()=>part('M12,-5 L30,0 L12,5Z',BONE));at(0,0,0,r,r,()=>{part(circ(0,0,19),c>0&&Math.sin(p.t*40)>0?'#ff8a7a':FLESH2,'M-24,4 L24,4 L24,24 L-24,24Z','#4d1a2a','M-10,-12 C-3,-17 6,-16 11,-12 C4,-13 -3,-12 -9,-8Z','#e58a98');core(0,0,8,p)})},
/* 수송 열차 */
car(p){const L0=p.lead;for(const s of [-1,1])line(`M34,${s*8} L46,${s*8}`,'#3a4452',5);
 if(L0)part('M-52,0 L-34,-22 L34,-22 L36,22 L-34,22Z','#b0563f','M-60,5 L50,5 L50,40 L-60,40Z','#6e3530','M-32,-18 L28,-18 L28,-12 L-36,-12Z','#eaa27c');else part('M-36,-20 L36,-20 L38,20 L-38,20Z',STEEL,'M-50,5 L50,5 L50,40 L-50,40Z',STEEL2,'M-32,-17 L30,-17 L30,-11 L-34,-11Z','#d3dde2');
 for(const x of [-22,22])line(`M${x},-18 L${x},18`,'#4a5661',3);if(L0){core(-24,0,8,p);for(const s of [-1,1])part(`M-46,${s*10} L-66,${s*16} L-44,${s*20}Z`,BONE)}else{const a=Math.atan2(p.aimy,p.aimx);at(0,0,a,1,1,()=>part('M4,-5 L30,-4 L30,4 L4,5Z','#5b6780'));core(0,0,8,p)}cracks(p.hp,['M12,-18 L6,-4 L16,6'])},
/* 2스테이지 보스. 원점은 약점인 눈, 몸은 오른쪽 아래로 뻗는다. */
nest(p){const o=p.open||0,t=p.t,b=Math.sin(t*1.3);
 for(let i=0;i<8;i++)ribbon(230+Math.cos(i*.7)*20,-40+i*48,-.5+i*.15,7,24,26,8,i%2?VIO2:FLESH2,null,(u,j)=>Math.sin(t*1.8-j*.5+i)*.3*u);
 part('M34,-60 C70,-116 190,-118 262,-62 C330,0 338,150 296,252 C250,340 120,350 50,306 C-6,268 -28,214 -24,150 C-22,96 -14,60 -4,40 C24,24 28,-24 34,-60Z',ROCK,'M-60,170 C60,220 220,200 360,90 L360,380 L-60,380Z',ROCK2,'M60,-70 C100,-106 180,-102 232,-62 C180,-84 110,-78 62,-40Z',ROCK3);
 for(const [x,y,r] of [[210,-30,22],[262,60,28],[180,60,17],[250,190,24],[150,250,20],[120,-50,14],[110,140,13]]){mark(circ(x,y,r),ROCK2);mark(circ(x+4,y+4,r*.7),'#363c4a')}
 // 살이 드러난 틈
 for(const d of ['M60,10 C110,30 120,70 170,96 C200,110 220,120 232,150','M20,130 C60,150 80,190 130,196','M80,300 C110,270 150,290 190,270'])line(d,FLESH2,13),line(d,FLESH,5);
 // 뱀이 드나드는 구멍
 HOLES.forEach(([x,y,a],i)=>at(x,y,a,1,1,()=>{const g0=p.hole?.[i]||0;for(let k=0;k<9;k++)at(0,0,k*TAU/9,1,1,()=>part('M24,-8 L43,0 L24,8Z',BONE,'M20,2 L46,2 L46,12 L20,12Z',BONE2));part(circ(0,0,31),FLESH2);mark(circ(0,0,24),'#12060c');if(g0>0)glow(0,0,60*g0,'#ff5a4a',.9)}));
 // 눈
 part(circ(6,0,45,43),VIO2);mark(circ(2,0,36),'#1c0b12');at(-3,0,0,1,1,()=>core(0,0,25+b,p,'#ffb23a'));if(o>.05||p.charge>0)glow(-6,0,(44+50*p.charge)*Math.max(o,.2),'#ffb23a',.8);
 for(const s of [-1,1])at(20,0,s*o*.95,1,s,()=>part('M22,2 C10,-46 -34,-46 -44,2Z',VIO,'M30,4 C10,-24 -30,-26 -50,4 L-50,10 L30,10Z',VIO2,'M-22,-24 C-12,-33 0,-32 8,-24 C-2,-27 -12,-25 -18,-17Z',VIO3));
 // 구멍 밖으로 나온 뱀
 const E=p.eel;if(E)for(let i=E.length-1;i>=0;i--){const s=E[i];if(!s)continue;const r=lerp(22,9,i/E.length);at(s[0],s[1],s[2],1,1,()=>{if(i===0){for(const k of [-1,1])at(6,k*6,k*(.18+.22*Math.sin(t*8)),1,k,()=>part('M-6,-8 C16,-12 34,-8 46,2 C30,4 12,8 -6,9Z',BONE,'M-10,3 L50,2 L50,20 L-10,20Z',BONE2));part('M-18,-18 C4,-26 22,-18 28,0 C22,18 4,26 -18,18Z','#8fb0a0','M-30,4 L40,4 L40,30 L-30,30Z','#4f7365','M-8,-17 C4,-21 14,-15 19,-7 C10,-13 0,-14 -8,-12Z','#dff5ea');for(const k of [-1,1])mark(circ(10,k*10,4.4),'#ff4a4a')}
  else{for(const k of [-1,1])part(`M-5,${k*r*.8} L-14,${k*(r+11)} L6,${k*r*.8}Z`,BONE2);part(circ(0,0,r*.85,r),i%3?'#8fb0a0':FLESH,`M-40,${r*.25} L40,${r*.25} L40,40 L-40,40Z`,i%3?'#4f7365':FLESH2)}})}
 cracks(p.hp,['M120,-90 L104,-60 L126,-40 L108,-14','M290,80 L264,96 L282,124','M60,220 L84,236 L70,262','M180,300 L196,270 L180,250','M200,20 L184,44 L206,64']);if(p.hp<.4)glow(170,40,40+9*Math.sin(t*31),'#ff8a2a',.9);if(p.hp<.2)glow(120,220,36+9*Math.sin(t*27),'#ff8a2a',.9)}
});
Object.assign(KIND,{
 rock:{name:'소행성',k:.9,r:30,hp:70,big:0,z:2.8,cols:[ROCK,ROCK2,ROCK3]},
 squid:{name:'우주 해파리',k:.85,r:27,hp:34,big:0,z:2.8,cols:[VIO,VIO2,FLESH]},
 ray:{name:'가오리',k:.85,r:24,hp:16,big:0,z:2.6,cols:['#7fa8c8','#3a5876','#d6ecfa']},
 mine:{name:'기뢰',k:.85,r:20,hp:22,big:0,z:3.2,cols:[FLESH2,BONE,'#4d1a2a']},
 car:{name:'수송 열차',k:.95,r:30,hp:85,big:.5,z:2.6,cols:[STEEL,STEEL2,'#b0563f']},
 nest:{name:'별을 먹는 둥지',k:.92,r:120,hp:2300,big:2,z:.86,cols:[ROCK,ROCK2,FLESH2,VIO]}});
ENEMIES.push('rock','squid','ray','mine','car','nest');
Object.assign(FIRE,{rock:99,squid:3.2,ray:2.4,mine:99,car:3,nest:3});

/* ---------- 움직임 ---------- */
const spaceEdge=e=>{e.y=keepIn(e,e.y)};
const rockPath=(e,dt)=>{if(e.vx===undefined){e.vx=-er(e,150,260);e.vy=er(e,-38,38);e.sp=er(e,-1.4,1.4);e.nofire=true;e.pose.seed=er(e,0,8)|0}e.x+=e.vx*dt;e.y+=e.vy*dt;e.rot+=e.sp*dt;const c=Math.max(20,ceilY(e.x)+20),f=Math.min(S-20,floorY(e.x)-20);if(e.y<c&&e.vy<0||e.y>f&&e.vy>0)e.vy*=-1;if(c>20||f<S-20)e.y=clamp(e.y,c,f);return 0};
/* 큰 소행성은 둘로 쪼개진다 */
function rockSplit(e){if(e.core||!(e.scale>1.3))return;for(const s of [-1,1]){const n=mkEnemy('rock',e.x,e.y+s*22,{scale:.85,hp:22,max:22,vx:e.vx*er(e,.8,1.15),vy:s*er(e,60,120),sp:s*3,nofire:true,path:rockPath});n.pose.seed=er(e,0,8)|0;enemies.push(n)}}
const squidPath=(e,dt)=>{const q=Math.max(0,Math.sin(e.pose.t*4.2)),a=player?Math.atan2(player.y-e.y,player.x-e.x):Math.PI,far=e.age>7;e.x-=dt*(48+(far?120:0)+q*150);if(!far)e.y+=Math.sin(a)*q*135*dt;spaceEdge(e);return Math.sin(a)*q};
const rayPath=(e,dt)=>{const v=350;e.h??=Math.PI;if(e.x<L*.36)e.turn=1;if(e.turn&&(e.d0??0)<Math.PI){const r=2.5*dt;e.d0=(e.d0||0)+r;e.h+=r*(e.dir||1)}e.x+=Math.cos(e.h)*v*dt;e.y=keepIn(e,e.y+Math.sin(e.h)*v*dt);e.rot=e.h-Math.PI;if(e.x>L+90)e.dead=true;return 0};
const minePath=(e,dt)=>{e.nofire=true;e.x-=dt*(e.arm?40:scv*.62+20);e.y=keepIn(e,e.y+Math.sin(e.age*1.4+(e.ph||0))*16*dt);const p=player;if(!e.arm&&p&&!p.dying&&Math.hypot(p.x-e.x,p.y-e.y)<175&&e.x<L-30)e.arm=.001;
 if(e.arm){e.arm+=dt;e.pose.charge=clamp(e.arm/.8,.01,1);if(e.arm>.8){for(let i=0;i<10;i++)foe(e.x,e.y,i*TAU/10+.3,165);finish(e)}}return 0};
/* 열차: 같은 선로를 따라 줄지어 간다. 기관차를 부수면 전부 폭발한다 */
const railY=(x,by)=>by+Math.sin(x*.0052)*S*.17,carPath=(e,dt)=>{e.x-=dt*165;const y=railY(e.x,e.by);e.y=y;e.rot=Math.atan2(railY(e.x+8,e.by)-railY(e.x-8,e.by),16);e.pose.lead=e.lead;return 0};
const floatPath=(e,dt)=>{const y=floatPath0(e,dt),c=ceilY(e.x)+30,f=floorY(e.x)-30;if(f>c)e.y=clamp(e.y,c,f);return y};/* 벽 속에 묻히지 않게 한다 */
const floatPath0=(e,dt)=>{e.x-=dt*(e.age<9?115:190);const y=e.by+Math.sin(e.age*1.7)*S*.13,m=(y-e.y)/dt/150;e.y=y;return m};
/* 중간 보스: 여왕 해파리 */
const queenPath=(e,dt)=>{e.x+=(L*.73-e.x)*Math.min(1,dt*1.1);const y=S/2+Math.sin(e.age*.8)*S*.27,m=(y-e.y)/dt/160;e.y=y;e.kid=(e.kid??3)-dt;if(e.kid<=0&&e.x<L*.85){e.kid=5;for(const s of [-1,1])enemies.push(mkEnemy('squid',e.x-40,e.y+s*70,{path:squidPath,hp:20,max:20,scale:.8}))}return m};
const mkQueen=()=>{const h=1500*P.midHp*DF().boss;return mkEnemy('squid',L+140,S/2,{mid:true,name:'여왕 오징어',scale:2.7,hp:h,max:h,path:queenPath,wait:2.4})};
/* 전투 시험에서 직접 고를 때도 스스로 움직이게 한다 */
const SELF={rock:rockPath,squid:squidPath,ray:rayPath,mine:minePath,car:carPath};

/* ---------- 보스 ---------- */
const HOLES=[[-14,104,.1],[-18,206,-.1],[36,292,-.6],[92,-86,.9]];
const bez=(a,b,c,d,t)=>{const u=1-t;return [0,1].map(i=>u*u*u*a[i]+3*u*u*t*b[i]+3*u*t*t*c[i]+t*t*t*d[i])};
/* 뱀의 길: 나오는 구멍, 굽이 두 점, 들어가는 구멍 */
const LEGS=[[0,[-330,40],[-350,340],2],[1,[-470,250],[-330,-150],3],[2,[-420,420],[-360,60],0],[3,[-120,-190],[-430,60],1]],LEG=2.7,GAP=1.15,EELN=17;
function eelAt(T){if(T<0)return null;const n=Math.floor(T/(LEG+GAP)),u=(T-n*(LEG+GAP)-GAP)/LEG;if(u<0||u>1)return null;const [a,b,c,d]=LEGS[n%LEGS.length],p=bez(HOLES[a],b,c,HOLES[d],u),q=bez(HOLES[a],b,c,HOLES[d],Math.min(1,u+.01)),r=bez(HOLES[a],b,c,HOLES[d],Math.max(0,u-.01));return [p[0],p[1],Math.atan2(q[1]-r[1],q[0]-r[0])]}
function nestPose(e,dt){
 const p=e.pose,h=e.hp/e.max,live=!e.dying;/* 화면을 덮는 기믹을 쓸 때는 구멍 속에서 기다린다 */const hu=(e.et||0)%(LEG+GAP),hush=e.hush&&hu>GAP*.9&&hu<GAP;e.hx=hush?(e.hx||0)+dt:0;if(live&&!hush)e.et=(e.et||0)+dt*(h>.67?.85:h>.34?1.05:1.25)*(MS.on?[.76,.88,1,1][MS.diff]:1);const T=e.et||0;p.eel=[];for(let i=0;i<EELN;i++)p.eel.push(eelAt(Math.min(T,T-i*.088+e.hx)));
 const n=Math.floor(T/(LEG+GAP)),u=T-n*(LEG+GAP);p.hole=[0,0,0,0];if(u<GAP+.3)p.hole[LEGS[n%4][0]]=clamp(u/GAP,0,1);
 if(battle()&&u>=GAP&&u-dt*1.3<GAP&&live)Snd.play('slash',.7);
 if(battle()&&player&&!player.dying&&live&&P.bodyRule!=='safe'&&!invul(player)){const z=zz(e);for(let i=0;i<EELN;i++){const s=p.eel[i];if(s&&hitMe(e.x+e.kx+s[0]*z,e.y+s[1]*z,lerp(20,9,i/EELN)*z*.9)){bodyTouch(e);break}}}}
const nestAct=(e,dt)=>{
 const p=e.pose,h=e.hp/e.max,ph=h>.67?0:h>.34?1:2,z=zz(e);e.x+=(L-(nestSync()?330:190)*z-e.x)*Math.min(1,dt*1.2);e.y=S/2+(nestMode==='a'?6:-118)*z+Math.sin(e.age*.5)*14;if(e.x>L-90*z)return 0;
 e.ct=(e.ct||0)+dt;const u=e.ct,O=1.7,X=4.7,at0=(t,f)=>{if(u>=t&&u-dt<t)f()};p.open=clamp((p.open||0)+(u>O&&u<X?dt*2.6:-dt*3),0,1);p.charge=u>O-.5&&u<O+.25?seg(u,O-.5,O+.25):Math.max(0,p.charge-dt*4);
 const fan=(x,y,n,w,v,k)=>{const a=Math.atan2((player?.y??y)-y,(player?.x??0)-x);n=Math.max(1,Math.round(n*dens()));for(let i=0;i<n;i++)foe(x,y,a+(i-(n-1)/2)*w,v,k);star(x,y,50,{c:'#ffd38a'});Snd.play('missile',.7)};
 if(!G.peace){
  at0(.6,()=>fan(e.x+HOLES[1][0]*z,e.y+HOLES[1][1]*z,ph?6:4,.17,190));at0(1.1,()=>fan(e.x+HOLES[2][0]*z,e.y+HOLES[2][1]*z,ph?6:4,.17,190));
  at0(O+.5,()=>{const n=Math.max(6,Math.round((ph===2?18:14)*dens()));for(let i=0;i<n;i++)foe(e.x-20*z,e.y,Math.PI-.5+(i-(n-1)/2)*.16,140);Snd.play('missile')});
  at0(O+1.6,()=>{if(ph===0)fan(e.x-20*z,e.y,1,0,155,'big');else if(enemies.length<7)for(let i=0;i<(ph===2?3:2);i++)enemies.push(mkEnemy('rock',L+60,er(e,S*.15,S*.9),{path:rockPath,scale:er(e,.9,1.6),nofire:true}))});
  at0(O+2.4,()=>{if(ph===2)fan(e.x-20*z,e.y,3,.3,165,'big')})}
 if(u>X+.6)e.ct=0;return 0};
const mkNest=()=>{const h=KIND.nest.hp*P.bossHp*DF().boss*(MS.on&&MS.diff<2?.85:1);return mkEnemy('nest',L+300,S/2,{boss:true,giant:true,name:KIND.nest.name,nofire:true,hp:h,max:h,scale:S/480,path:nestAct})};

/* ---------- 구간 (거리 150이 약 1초) ---------- */
Object.assign(DO,{
 rays:o=>later(o.n,.2,()=>mkEnemy('ray',X0(),S*o.y,{path:rayPath,dir:o.dir,wait:gr(1.2,3)})),
 squids:o=>later(o.n,o.gap||.7,i=>mkEnemy('squid',X0(),S*(o.y??(.2+.6*hash(i*3+MS.i))),{path:squidPath})),
 belt:o=>later(o.n,o.gap,()=>mkEnemy('rock',X0()+20,gr(S*.06,S*.94),{path:rockPath,...(gr(0,1)<.42?{scale:gr(1.5,2.1),hp:130,max:130}:{scale:gr(.8,1.15)})})),
 mines:o=>later(o.n,o.gap,i=>mkEnemy('mine',X0(),S*(.1+.8*hash(i*7+MS.i)),{path:minePath,ph:i})),
 train:o=>later(o.n,artOn('car')?.6:.47,i=>mkEnemy('car',X0()+20,S*o.y,{path:carPath,by:S*o.y,lead:i===0,tid:MS.i,nofire:i===0,wait:1.4+i*.3,...(i===0?{hp:190,max:190}:{})})),
 heavy:o=>enemies.push(mkEnemy('armor',L+110,S*o.y,{stay:0})),
 pod:o=>enemies.push(mkEnemy('carrier',X0(),S*(o.y??.5),{path:floatPath,by:S*(o.y??.5),item:o.item,nofire:true}))
});
const trainBreak=e=>enemies.filter(q=>q.id==='car'&&q!==e&&q.tid===e.tid&&!q.dead).forEach((q,i)=>{gain(q);finish(q)});
const ROUTE2=[
 // ① 진입: 한 바퀴 돌아 나가는 가오리 편대
 [60,'vee',{y:.5,n:7}],[260,'rays',{y:.25,n:6,dir:-1}],[480,'stair',{y:.7,dir:-1,n:7}],[720,'rays',{y:.75,n:6,dir:1}],[930,'circle',{y:.4,n:8}],[1150,'pod',{item:'red',y:.5}],[1200,'cross',{n:10}],[1420,'squids',{n:4}],[1680,'vee',{y:.25,n:7}],
 [1850,'rays',{y:.35,n:6,dir:1}],[1920,'snake',{y:.6,n:9}],[2150,'pod',{item:'speed',y:.4}],[2300,'stair',{y:.25,dir:1,n:7}],
 // ② 소행성 지대: 아래에만 거대한 소행성이 솟는다
 [2500,'belt',{n:20,gap:.42}],[2670,'turret',{}],[2900,'swoop',{n:6}],[3140,'vee',{y:.3,n:7}],[3300,'pod',{item:'blue',y:.35}],[3370,'turret',{}],[3540,'behind',{y:.3,n:5}],[3780,'squids',{n:4,gap:.7}],[4040,'circle',{y:.4,n:8}],
 [4300,'pod',{item:'missile',y:.35}],[4340,'rays',{y:.6,n:6,dir:1}],[4560,'cross',{n:10}],[4800,'swoop',{n:7,low:1}],
 // ③ 수송 열차: 이번에는 위쪽 소행성 아래를 지난다
 [5100,'check',{}],[5130,'pod',{item:'red',y:.5}],[5180,'gunner',{y:.4}],[5317,'turret',{top:1}],[5360,'train',{n:8,y:.62}],[5600,'stair',{y:.36,dir:1,n:7}],[5820,'vee',{y:.8,n:7}],[6017,'turret',{top:1}],[6080,'rays',{y:.7,n:6,dir:-1}],[6300,'squids',{n:4}],
 [6500,'train',{n:8,y:.7}],[6680,'circle',{y:.4,n:8}],[6790,'turret',{}],[6830,'turret',{top:1}],[6900,'pod',{item:'blue',y:.5}],
 // ④ 소행성 틈: 위아래가 함께 좁아지고 앞뒤에서 온다
 [7060,'cross',{n:10}],[7230,'snake',{y:.5,n:9}],[7420,'behind',{y:.38,n:6}],[7600,'squids',{n:5,gap:.5}],[7760,'vee',{y:.4,n:7}],[7920,'behind',{y:.62,n:6}],[8080,'stair',{y:.65,dir:-1,n:7}],[8240,'rays',{y:.5,n:7,dir:1}],[8450,'pod',{item:'bit',y:.6}],[8500,'circle',{y:.5,n:8}],
 [8650,'pod',{item:'hp',y:.4}],[8720,'swoop',{n:6}],
 // ⑤ 중간 보스
 [9000,'mid',{}],[9050,'check',{}],[9080,'pod',{item:'red',y:.45}],[9100,'vee',{y:.4,n:9}],[9280,'stair',{y:.3,dir:1,n:7}],[9420,'rays',{y:.7,n:5,dir:1}],[9550,'pod',{item:'yellow',y:.55}],[9640,'cross',{n:10}],
 // ⑥ 기뢰밭: 위 소행성, 곧이어 아래 소행성
 [9850,'mines',{n:20,gap:.55}],[10060,'snake',{y:.5,n:9}],[10270,'turret',{top:1}],[10400,'swoop',{n:6,low:1}],[10620,'vee',{y:.6,n:7}],[10820,'wave',{y:.45,n:8}],[11020,'turret',{}],[11100,'pod',{item:'bit',y:.5}],[11200,'circle',{y:.4,n:8}],[11400,'behind',{y:.4,n:6}],
 [11600,'wave',{y:.6,n:8}],[11780,'stair',{y:.3,dir:1,n:7}],[11950,'rays',{y:.35,n:6,dir:-1}],[12100,'pod',{item:'missile',y:.5}],[12150,'cross',{n:10}],
 // ⑦ 함대 돌파
 [12300,'heavy',{y:.3}],[12450,'vee',{y:.7,n:7}],[12600,'gunner',{y:.72}],[12720,'squids',{n:4}],[12900,'behind',{y:.5,n:6}],[13100,'swoop',{n:7}],[13300,'heavy',{y:.65}],[13330,'turret',{}],[13480,'gunner',{y:.3}],[13580,'snake',{y:.45,n:9}],[13720,'turret',{top:1}],[13790,'circle',{y:.5,n:8}],
 [13920,'train',{n:9,y:.5}],[14120,'turret',{}],[14200,'vee',{y:.4,n:7}],[14400,'rays',{y:.5,n:6,dir:-1}],[14600,'pod',{item:'hp',y:.5}],[14700,'cross',{n:10}],
 // ⑧ 보스 직전
 [14900,'check',{}],[14940,'pod',{item:'red',y:.5}],[15000,'stair',{y:.66,dir:-1,n:7}],[15180,'belt',{n:12,gap:.45}],[15450,'pod',{item:'blue',y:.4}],[15560,'swoop',{n:7,low:1}],[15800,'rays',{y:.3,n:6,dir:-1}],[15950,'vee',{y:.6,n:9}],[16100,'behind',{y:.4,n:6}],[16200,'pod',{item:'red',y:.6}],
 [16300,'circle',{y:.5,n:9}],[16460,'cross',{n:10}],
 [17300,'boss',{}]];
/* 지형 [거리, 위, 아래]. 음수면 벽이 없다. 대부분 열린 우주이고 소행성이 한쪽씩 다가온다 */
const LAND2=[[0,-40,-40],[3900,-40,-40],[4150,-40,150],[4500,-40,90],[4850,-40,215],[5200,-40,110],[5480,-40,-40],[6450,-40,-40],[6780,175,-40],[7150,95,-40],[7500,205,-40],[7780,-40,-40],[7950,-40,-40],[8250,190,200],[8700,190,200],[8980,-40,-40],
 [11450,-40,-40],[11750,190,-40],[12050,120,-40],[12300,-40,-40],[12500,-40,180],[12850,-40,110],[13100,-40,-40],[14500,-40,-40],[14800,130,200],[15200,230,110],[15600,110,230],[15950,180,180],[16350,-40,-40],[99999,-40,-40]];
MISSIONS.push({route:ROUTE2,land:LAND2,title:'광활한 우주',end:17300,marks:[9000,17300],par:200,music:['stage2','boss2'],mid:mkQueen,boss:mkNest,
 jumps:[['소행성',2450,1],['수송 열차',5350,2],['소행성 틈',7000,2],['중간 보스',9000,2],['기뢰밭',9900,2],['함대 돌파',12300,3],['보스',17300,3]]});
