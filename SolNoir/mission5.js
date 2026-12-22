'use strict';
/* ---------- 5스테이지 "생체 핵" (마지막) ----------
   심장 박동에 맞춰 벽이 뛰고, 세포막은 뚫어도 다시 자란다. 혈류를 타고 들어가 핵을 부순다. */
const PLASM='#cdb6d6',PLASM2='#8f6fa6',NUC='#5e2f7a',CLOT='#e0a24a',CLOT2='#9a5f2a',VEIN='#7a2036',VEIN2='#4a1224';

/* ---------- 심장 박동 ---------- */
/* v는 지금 얼마나 뛰는지(0~1), n은 몇 번째 박동인지 */
const BT={ph:0,rate:.75,v:0,n:0,amp:6};
function beatTick(dt){const w=BT.ph;BT.ph+=dt*BT.rate;const u=BT.ph%1,k=(c,s)=>Math.exp(-(((u-c)/s)**2));BT.v=k(.1,.055)+.55*k(.32,.06);if(Math.floor(BT.ph)>Math.floor(w)){BT.n++;return true}return false}
/* 벽이 안쪽으로 밀려 나온 양. 박동 + 조이는 구간의 물결 */
function squeeze(x,k){const m=MS.m;if(!m.core)return 0;let s=BT.v*BT.amp;const b=m.bulge,u=wU(x);if(u>b[0]&&u<b[1]){const a=seg(u,b[0],b[0]+500)*(1-seg(u,b[1]-500,b[1])),q=Math.max(0,Math.sin(u*TAU/560+time*.55+(k===1?0:Math.PI*.8)));s+=a*S*.2*q*q}return s}
const flowAt=d=>{const f=MS.m.flow;let i=0;while(i<f.length-2&&d>f[i+1][0])i++;return lerp(f[i][1],f[i+1][1],clamp((d-f[i][0])/(f[i+1][0]-f[i][0]),0,1))};

/* ---------- 세포막: 쏘면 터지고, 두면 다시 자란다 ---------- */
const cellPath=(e,dt)=>{e.nofire=true;const m=e.mem;e.x=wX(m.d)+e.col*36*size(e);const a=ceilY(e.x)+15,b=floorY(e.x)-15;e.y=lerp(a,b,(e.row+(e.col%2)*.5)/(m.rows-.5));e.pose.row=e.row;e.scale=.3+.7*outBack(Math.min(1,e.age/.7));e.shut=e.age<.3;if(e.x<-60)e.dead=true;return 0};
/* 한 칸이 터지면 위아래 칸도 함께 터져 길이 열린다 */
function cellPop(e){if(e.mem)for(const c of enemies)if(c!==e&&c.mem===e.mem&&!c.dead&&Math.abs(c.row-e.row)===1&&Math.abs(c.col-e.col)<2){c.hp=1;finish(c)}}
function memTick(dt){
 for(const m of MS.mem){m.out=wX(m.d)<-120;for(const s of m.slots){if(s.e&&!s.e.dead)continue;s.t-=dt;if(s.t>0||m.out)continue;const x=wX(m.d)+s.col*36,near=player&&x<player.x+280;if(near&&s.e)continue;
   s.e=mkEnemy('cell',x,S/2,{mem:m,col:s.col,row:s.row,path:cellPath,nofire:true});s.t=3.2*DF().tele;enemies.push(s.e)}}
 MS.mem=MS.mem.filter(m=>!m.out)}
function coreTick(dt){
 if(!MS.m.core)return;const e=enemies.find(e=>e.id==='nucleus');BT.rate=e?(e.ph3?1.25:e.phs===2?.95:.8):.75;BT.amp+=((e&&e.phs>1?11:6)-BT.amp)*Math.min(1,dt);
 if(beatTick(dt)){Snd.play('beat',e?1:.6);if(e)jolt(P.shakeBig*.1)}
 if(MS.hold)MS.mem=[];else memTick(dt)}

/* ---------- 그림 ---------- */
/* 울퉁불퉁한 덩어리 */
function blob(r,t,k=.09,n=11,sy=1){const p=new Path2D(),a=[];for(let i=0;i<n;i++){const u=i/n*TAU,q=r*(1+k*Math.sin(t*2.3+i*2.4)+k*.6*Math.sin(t*3.7-i*1.7));a.push([Math.cos(u)*q,Math.sin(u)*q*sy])}p.moveTo((a[0][0]+a[n-1][0])/2,(a[0][1]+a[n-1][1])/2);for(let i=0;i<n;i++){const b=a[(i+1)%n];p.quadraticCurveTo(a[i][0],a[i][1],(a[i][0]+b[0])/2,(a[i][1]+b[1])/2)}return p}
/* 마디 사슬. s는 원점 기준 [x,y] 목록, r0→r1 굵기 */
function chain(s,k,r0,r1,f){for(let i=s.length-1;i>=0;i--){const [x,y]=s[i],[a,b]=i?s[i-1]:[0,0];at(x/k,y/k,Math.atan2(b-y,a-x),1,1,()=>f(i,lerp(r0,r1,i/s.length)))}}
Object.assign(RIG,{
/* 세포막 한 칸 */
cell(p){part(blob(19,p.t,.05,9),'#b8566a','M-30,4 C-10,12 10,12 30,2 L30,30 L-30,30Z','#83324a','M-12,-12 C-4,-17 6,-16 12,-10 C4,-13 -4,-13 -9,-8Z','#f0a0a8');mark(circ(1,1,7.5),'#5c1f38');mark(circ(-1.5,-1.5,3.2),'#ffb08a')},
/* 백혈구 */
leuko(p){for(let i=0;i<5;i++){const a=i/5*TAU+p.t*.4,l=30+5*Math.sin(p.t*3+i*2);at(Math.cos(a)*l*.72,Math.sin(a)*l*.72,a,1,1,()=>part('M-8,-8 C6,-9 16,-4 18,0 C16,4 6,9 -8,8Z',PLASM2))}
 part(blob(30,p.t,.08),PLASM,'M-50,8 C-20,18 20,18 50,4 L50,50 L-50,50Z',PLASM2,'M-20,-18 C-8,-27 10,-26 20,-16 C8,-21 -6,-21 -15,-12Z','#f4e8f8');for(const [x,y,r] of [[13,-9,3.4],[15,8,2.6],[-2,17,3]])mark(circ(x,y,r),'#f4e8f8');
 part(circ(-3,0,14,12.5),NUC,'M-30,4 L30,4 L30,30 L-30,30Z','#3a1a50');core(-6,-1,6.5,p);cracks(p.hp,['M8,-22 L4,-10 L14,-2'])},
leuk2(p){part(blob(16,p.t*1.4,.12,8),PLASM,'M-30,4 C-10,9 10,9 30,2 L30,30 L-30,30Z',PLASM2,'M-9,-9 C-3,-14 6,-13 10,-8 C3,-10 -3,-10 -7,-5Z','#f4e8f8');mark(circ(-2,0,7),NUC);mark(circ(-4,-1,3.4),'#ff5a4a')},
/* 항체: Y 모양. 왼쪽으로 벌어진 두 갈래가 앞 */
antib(p){const o=p.charge;flame(24,0,0,16+26*o,9,'#ff5a1f','#ffc14a');for(const s of [-1,1]){part(`M-2,${s*2} C-10,${s*6} -18,${s*(14-o*5)} -32,${s*(17-o*8)} L-34,${s*(8-o*6)} C-22,${s*5} -12,${s*-2} -2,${s*-4}Z`,CLOT,null,null);part(circ(-31,s*(13-o*7),5.5),BONE)}part('M-6,-6 L22,-5 L26,0 L22,5 L-6,6Z',CLOT,'M-10,1 L30,1 L30,12 L-10,12Z',CLOT2);core(0,0,5,p)},
/* 혈소판: 혈류를 타고 온다 */
plate(p){at(0,0,-p.t*5,1,1,()=>{for(let i=0;i<7;i++)at(0,0,i/7*TAU,1,1,()=>part('M10,-6 L25,0 L10,6Z',BONE,'M8,1 L28,0 L10,8Z',BONE2));part(circ(0,0,14),'#d8505e','M-20,3 L20,3 L20,20 L-20,20Z','#8f2a40');mark(circ(0,0,6),'#5c1428')});mark(circ(-4,-4,3),'#ffd0c8')},
/* 벽 촉수: 원점이 벽에 붙은 밑동 */
tendril(p){const k=p.sk||1,s=p.seg||[[-4,-24],[-10,-46],[-18,-66],[-28,-84],[-40,-98]],n=s.length;
 chain(s,k,13,7,(i,r)=>{if(i===n-1){part(`M-6,${-r-3} C-20,${-r-4} -30,-6 -34,0 C-30,6 -20,${r+4} -6,${r+3}Z`,BONE,'M-40,3 L0,3 L0,20 L-40,20Z',BONE2);if(p.charge>0)glow(-30,0,30*p.charge,'#ff8a3a')}part(circ(0,0,r+2,r),i%2?FLESH:'#a83850',`M-20,${r*.2} L20,${r*.2} L20,20 L-20,20Z`,FLESH2)});part(blob(18,p.t,.06,9),FLESH2);core(0,0,7,p)},
/* 그림자 기체: 내 기체를 뒤집어 붉게 물들인다 */
echo(p){const f=R.fl,c=R.flc,v=G.vert;R.fl=Math.max(.62,f);if(f<.3)R.flc=[96,14,44];G.vert=false;const top=p.top;p.top=false;at(0,G.who==='plane'?0:6,0,-1,1,()=>{at(0,0,0,G.who==='plane'?.86:1,G.who==='plane'?.86:1,()=>RIG[G.who]({...p,mx:.2,fire:p.fire}))});p.top=top;G.vert=v;R.fl=f;R.flc=c;if(p.charge>0)glow(-58,0,34*p.charge,'#ff4a5a')},
/* 중간 보스: 대동맥 벌레. seg는 전장 단위 */
aorta(p){const k=p.sk||1,s=p.seg||Array.from({length:11},(_,i)=>[(i+1)*24*k,Math.sin(i*.8)*22*k]),n=s.length;
 chain(s,k,29,13,(i,r)=>{const hot=p.rip!==undefined&&Math.abs(p.rip-i)<1.2;if(i===n-1)part('M4,-10 L-26,0 L4,10Z',BONE);else if(i%3===1)for(const q of [-1,1])part(`M-8,${q*(r-3)} L2,${q*(r+15)} L10,${q*(r-3)}Z`,BONE,null,null);part(circ(0,0,r*.92,r),i%2?FLESH:'#a83850',`M-40,${r*.25} L40,${r*.25} L40,40 L-40,40Z`,FLESH2);mark(circ(0,-r*.1,r*.3),hot?'#ffe98a':'#ff8a5a')});
 const j=.12+p.open*.4;for(const q of [-1,1])at(-14,q*9,q*-j,1,q,()=>part('M8,-4 C-10,-10 -34,-6 -52,8 C-34,12 -8,16 10,14Z',BONE,'M10,6 C-14,6 -34,4 -54,10 L-54,26 L12,26Z',BONE2));if(p.open>.1||p.charge>0)glow(-26,0,20+40*Math.max(p.open,p.charge),'#ff7a3a',.9);
 part('M-24,-14 C-14,-38 22,-38 36,-20 L36,20 C22,38 -14,38 -24,14 C-30,6 -30,-6 -24,-14Z',FLESH,'M-60,8 L60,6 L60,60 L-60,60Z',FLESH2,'M-12,-24 C0,-34 18,-32 28,-22 C14,-27 0,-25 -8,-16Z','#f08a94');for(const q of [-1,1])mark(circ(4,q*20,4),'#ffe98a');core(-4,0,12,p);cracks(p.hp,['M20,-28 L12,-14 L24,-4','M22,26 L12,14 L22,4'])},
/* 최종 보스: 생체 핵 */
nucleus(p){const t=p.t,b=p.beat??Math.max(0,Math.sin(t*4))*.5,f=p.phs||1,z=1+b*.09;
 if(f<3)for(let i=0;i<7;i++)ribbon(40,-54+i*18,(i-3)*.2,9,26,24-Math.abs(i-3)*2,40,i%2?VEIN:FLESH2,VEIN2,(u,j)=>Math.sin(t*1.3-j*.5+i*1.3)*.2*u);
 else for(let i=0;i<8;i++){const a=i/8*TAU+t*.25;ribbon(Math.cos(a)*40,Math.sin(a)*40,a,7,13,17,3,i%2?FLESH:FLESH2,VEIN2,(u,j)=>Math.sin(t*4-j*.7+i)*.42*u)}
 at(0,0,0,z,2-z,()=>{
  part(blob(f===3?56:68,t*.8,.035,13),f===3?'#d8485a':FLESH,'M-100,18 C-40,38 40,36 100,8 L100,100 L-100,100Z',FLESH2,'M-46,-40 C-24,-62 18,-62 42,-44 C16,-54 -14,-52 -36,-30Z','#f08a94');
  for(const [d,w] of [['M-40,-44 C-20,-30 -26,-10 -44,2',5],['M-14,-62 C0,-44 24,-44 40,-52',5],['M58,-18 C40,-10 36,10 50,26',6],['M-30,50 C-10,36 16,40 28,58',5],['M44,38 C34,26 30,20 34,8',4]])line(d,VEIN,w);
  for(let i=0;i<4;i++)mark(circ(34*Math.cos(i*1.4+.6),40*Math.sin(i*1.4+.6),4+b*2),'#ffb45e');
  const o=f===3?1:.55+.25*b;part(circ(-14,0,34,33),VEIN2);for(let i=0;i<8;i++)at(-14,0,i/8*TAU+.2,1,1,()=>part(`M${26+o*7},-9 L${15+o*13},0 L${26+o*7},9 L36,0Z`,BONE));core(-14,0,21+b*3,p,f===3?'#ffb02e':'#ff4a4a')});
 if(p.charge>0||f===3)glow(-14,0,60+40*Math.max(p.charge,b),f===3?'#ff9a3a':'#ff5a4a',.75);
 cracks(p.hp,['M20,-60 L10,-40 L28,-30 L18,-16','M30,56 L22,40 L36,30','M-36,48 L-30,32 L-44,24']);if(p.hp<.3)for(const [x,y] of [[30,-30],[34,30]])glow(x,y,22+8*Math.sin(t*28+x),'#ff8a2a',.9);
 for(const q of p.pl||[]){if(q.h<=0)continue;const a=q.a+(p.spin||0);at(Math.cos(a)*96,Math.sin(a)*96,a,q.g,q.g,()=>{part('M-15,-30 C2,-36 14,-22 17,0 C14,22 2,36 -15,30 C-8,12 -8,-12 -15,-30Z',BONE,'M0,-40 L30,-40 L30,40 L4,40 C10,14 10,-14 0,-40Z',BONE2,'M-10,-25 C-2,-28 2,-22 5,-14 C0,-18 -5,-19 -9,-18Z','#fff4d9');if(q.h<.55)line('M-6,-16 L4,-4 L-6,6 L6,16',INK,3)})}}
});
Object.assign(KIND,{
 cell:{name:'세포막',k:.9,r:15,hp:30,big:0,z:3.2,cols:['#b8566a','#83324a','#ffb08a']},
 leuko:{name:'백혈구',k:.85,r:29,hp:85,big:0,z:2.6,cols:[PLASM,PLASM2,NUC]},
 leuk2:{name:'작은 백혈구',k:.9,r:15,hp:20,big:0,z:3.4,cols:[PLASM,PLASM2,NUC]},
 antib:{name:'항체',k:.85,r:17,hp:24,big:0,z:3,cols:[CLOT,CLOT2,BONE]},
 plate:{name:'혈소판',k:.8,r:18,hp:26,big:0,z:3.2,cols:['#d8505e','#8f2a40',BONE]},
 tendril:{name:'벽 촉수',k:.85,r:16,hp:80,big:0,z:2,cols:[FLESH,FLESH2,BONE]},
 echo:{name:'그림자 기체',k:.55,r:22,hp:360,big:.5,z:1.7,cols:['#60102c','#a83850','#2b343d']},
 aorta:{name:'대동맥 벌레',k:.9,r:30,hp:430,big:1,z:1.4,cols:[FLESH,FLESH2,BONE,'#ff8a5a']},
 nucleus:{name:'생체 핵',k:1,r:62,hp:3500,big:2,z:1.05,cols:[FLESH,FLESH2,BONE,'#ffb45e']}});
ENEMIES.push('cell','leuko','leuk2','antib','plate','tendril','echo','aorta','nucleus');
Object.assign(FIRE,{cell:99,leuko:2.6,leuk2:99,antib:99,plate:99,tendril:2.4,echo:1.5,aorta:1.7,nucleus:3});

/* ---------- 움직임 ---------- */
/* 백혈구: 천천히 따라오다 터지면 둘로 갈라진다 */
const leukoPath=(e,dt)=>{e.x-=dt*(e.x>L*.75?95:58);if(player&&e.x>player.x)e.y+=clamp(player.y-e.y,-34*dt,34*dt);e.y=clamp(e.y+Math.sin(e.age*1.6)*16*dt,ceilY(e.x)+34,floorY(e.x)-34);return 0};
const leuk2Path=(e,dt)=>{e.nofire=true;e.vx+=(-105*DF().v-e.vx)*Math.min(1,dt*1.8);e.vy*=Math.exp(-dt*1.6);if(player&&e.x>player.x+30)e.vy+=clamp(player.y-e.y,-60,60)*dt*1.6;e.x+=e.vx*dt;e.y=clamp(e.y+e.vy*dt,ceilY(e.x)+18,floorY(e.x)-18);return clamp(e.vy/120,-1,1)};
function leukoSplit(e){for(const s of [-1,1])enemies.push(mkEnemy('leuk2',e.x,e.y+s*12,{path:leuk2Path,vx:90,vy:s*150,nofire:true}))}
/* 항체: 떠오다가 갈래를 오므리고(예고) 곧장 돌진한다 */
const antibPath=(e,dt)=>{e.nofire=true;const T=L*(e.at??.76);if(!e.go){if(e.x>T)e.x-=dt*165;else e.x-=dt*12;e.y=clamp(e.y+Math.cos(e.age*3+(e.ph||0))*30*dt,ceilY(e.x)+20,floorY(e.x)-20);e.lock=(e.lock??(1+(e.i||0)*.35))-(e.x<=T+4?dt:0);const w=.6*DF().tele;if(e.lock<w){e.pose.charge=1-Math.max(0,e.lock)/w;if(player&&e.lock>w*.25)e.dir=Math.atan2(player.y-e.y,Math.min(-40,player.x-e.x));const r=(e.dir??Math.PI)-Math.PI,q=Math.atan2(Math.sin(r),Math.cos(r));e.rot+=(q-e.rot)*Math.min(1,dt*12)}if(e.lock<=0){e.go=1;e.dir??=Math.PI;poke(e,3);Snd.play('roll',.6)}return 0}
 const v=390*DF().v;e.pose.charge=1;e.x+=Math.cos(e.dir)*v*dt;e.y+=Math.sin(e.dir)*v*dt;if(e.y<ceilY(e.x)+6||e.y>floorY(e.x)-6)finish(e);return 0};
const platePath=(e,dt)=>{e.nofire=true;e.x-=dt*330*Math.min(1.15,DF().v);const y=e.by+Math.sin(e.x*.0085+(e.ph||0))*S*.16;e.y=clamp(y,ceilY(e.x)+20,floorY(e.x)-20);return 0};
/* 벽 촉수: 끝이 천천히 나를 따라 휘고, 끝에서 쏜다 */
const tendPath=(e,dt)=>{const s=e.top?1:-1,k=zz(e),p=e.pose;p.sk=k;e.x-=dt*scv;e.y=e.top?ceilY(e.x)+4:floorY(e.x)-4;const tx=player?clamp((player.x-e.x)/260,-1,.6):-.4;e.ln=(e.ln??tx)+(tx-(e.ln??tx))*Math.min(1,dt*1.1);const g=Math.min(1,e.age/1.2),N=5;let x=0,y=0,a=s*Math.PI/2;p.seg=[];for(let i=0;i<N;i++){a+=-s*e.ln*.2+Math.sin(e.age*2.1-i*.6)*.07;x+=Math.cos(a)*18*k*g;y+=Math.sin(a)*18*k*g;p.seg.push([x,y])}return 0};
/* 그림자 기체: 하나는 나를 따라, 하나는 거울처럼 움직인다 */
const echoPath=(e,dt)=>{e.hist=e.hist||[];if(player){e.hist.push(player.y/S);if(e.hist.length>34)e.hist.shift()}const out=e.age>13,u=e.hist[0]??.5,ty=S*(e.mir?1-u:u),y0=e.y;e.x+=out?dt*Math.min(500,(e.age-13)*340):(L*(e.mir?.88:.8)-e.x)*Math.min(1,dt*2.2);if(e.x>L+90)e.dead=true;e.y+=clamp(ty-e.y,-250*dt,250*dt);e.y=clamp(e.y,ceilY(e.x)+26,floorY(e.x)-26);
 if(e.burst>0){e.bt-=dt;if(e.bt<=0){e.bt=.1;e.burst--;foe(e.x-30,e.y,Math.PI,270);e.pose.fire=.7;Snd.play('missile',.35)}}return clamp((e.y-y0)/dt/250,-1,1)};
/* 중간 보스: 전장을 크게 휘감으며 난다 */
const aortaPath=(e,dt)=>{
 const p=e.pose,k=zz(e);p.sk=k;e.u=(e.u||0)+dt*(e.age<2?.4:.62);const a=e.u;let tx=L*(.63+.23*Math.cos(a*1.1)),ty=S*(.5+.3*Math.sin(a*2.2));
 // 가끔 화면을 가로질러 훑고 지나간다
 e.dash=(e.dash??8)-dt;if(e.dash<1.1&&!e.dy){e.dy=player?clamp(player.y/S,.22,.78):.5;Snd.play('charge');say('돌진!','#ff7a6a',.9)}
 if(e.dy){p.charge=Math.max(p.charge,.8);if(e.dash>0){tx=L*.9;ty=S*e.dy}else{tx=-L*.4;ty=S*e.dy;if(e.x<L*.12||e.dash<-2.2){e.dy=0;e.dash=9/DF().w}}}
 const dx=tx-e.x,dy=ty-e.y,m=Math.hypot(dx,dy)||1,v=(e.dy&&e.dash<0?470*Math.min(1.15,DF().v):e.dy?300:e.age<2?260:190)*(S/480);e.vx=(e.vx??-200)+(dx/m*v*Math.min(1,m/60)-(e.vx??-200))*Math.min(1,dt*3.2);e.vy=(e.vy??0)+(dy/m*v*Math.min(1,m/60)-(e.vy??0))*Math.min(1,dt*3.2);e.x+=e.vx*dt;e.y=clamp(e.y+e.vy*dt,ceilY(e.x)+34*k,floorY(e.x)-34*k);
 const f=player&&!e.dy?Math.atan2(player.y-e.y,player.x-e.x):Math.atan2(e.vy,e.vx),q=clamp(Math.atan2(Math.sin(f-Math.PI),Math.cos(f-Math.PI)),-.9,.9);e.rot=0;p.look=q;
 const w=e.w=e.w||Array.from({length:11},(_,i)=>[e.x+(i+1)*25*k,e.y]);let [X,Y]=[e.x+16*k,e.y];for(const s of w){const a=Math.atan2(s[1]-Y,s[0]-X),d=25*k;if(Math.hypot(s[0]-X,s[1]-Y)>d){s[0]=X+Math.cos(a)*d;s[1]=Y+Math.sin(a)*d}s[1]=clamp(s[1],ceilY(s[0])+10,floorY(s[0])-10);[X,Y]=s}p.seg=w.map(([x,y])=>[x-e.x,y-e.y]);{const q=(w[1][0]-e.x)/k;p.fd=artOn('aorta')?q<-14?-1:q>14?1:p.fd||1:1}// 몸이 왼쪽에 있으면 머리는 오른쪽을 본다
 p.open=Math.max(0,(p.open||0)-dt*1.6);if(e.rip!==undefined){const o=e.rip|0;e.rip+=dt*9;p.rip=e.rip;if((e.rip|0)!==o&&o<11&&o%(DF().n<1?3:2)===0){const [x,y]=w[o];foe(x,y,Math.atan2((player?.y??y)-y,(player?.x??0)-x),185);Snd.play('missile',.35)}if(e.rip>12)e.rip=p.rip=undefined}return 0};
const mkAorta=()=>{const h=1900*P.midHp*DF().boss;return mkEnemy('aorta',L+120,S/2,{mid:true,name:'대동맥 벌레',hp:h,max:h,base:1900,path:aortaPath,wait:2})};
Object.assign(SELF,{leuko:leukoPath,leuk2:(e,dt)=>{e.vx??=-60;e.vy??=0;return leuk2Path(e,dt)},antib:antibPath,plate:platePath,tendril:tendPath,echo:echoPath,aorta:aortaPath,cell:(e,dt)=>{e.nofire=true;e.x-=dt*60;return 0}});
function attack5(e,a,n,fan){
 const z=zz(e);
 if(e.id==='leuko')fan(e.x-20*z,e.y,n(2),.22,150);
 if(e.id==='tendril'){const s=e.pose.seg?.at(-1);if(s){const x=e.x+s[0],y=e.y+s[1];foe(x,y,Math.atan2((player?.y??y)-y,(player?.x??0)-x),195)}}
 if(e.id==='echo'){if(e.n++%3===2&&!e.mir)addRay(e,{ox:-34,w:22,t0:1.05,dur:.45});else{e.burst=n(3);e.bt=0}}
 if(e.id==='aorta'){const m=e.n++%3;if(m===0){e.pose.open=1;fan(e.x-44*z*(e.pose.fd||1),e.y,n(5),.2,185)}else if(m===1)e.rip=0;else{e.pose.open=1;for(const s of [-1,1])enemies.push(mkEnemy('leuk2',e.x-30*z*(e.pose.fd||1),e.y,{path:leuk2Path,vx:-120,vy:s*130,nofire:true}))}}}

/* 몸통은 단단하고 머리가 약점 */
function aortaGuard(e,d,x,y,heavy){if(x===e.x&&y===e.y)return d;const [h,...s]=targets(e),q=t=>Math.hypot(t[0]-x,t[1]-y)-t[2];const a=q(h);return s.some(t=>q(t)<a-4)?d*(heavy?.7:.3):d}

/* ---------- 최종 보스 ---------- */
const PET=['#f2ece4','#e8b04a'],nucX=()=>artOn('nucleus')?-32:-16;// 포구는 검은 태양 한가운데
const newPlates=(n,k=1)=>Array.from({length:n},(_,i)=>({a:i/n*TAU,h:k,g:1,t:0}));
function nucPose(e,dt){const p=e.pose;p.phs=e.phs||1;p.sft=e.sft||0;p.pl=e.pl||(p.pl??=newPlates(8));if(!battle())p.spin=(p.spin||0)+dt*.5;else p.beat=MS.on?BT.v:Math.max(0,Math.sin(time*5));for(const r of rays)if(r.src===e)p.charge=Math.max(p.charge,Math.min(1,r.t/r.t0))}
function nucTargets(e){const z=zz(e),o=[[e.x-8*z,e.y,(e.phs===3?46:56)*z]];if(!(e.dying))for(const q of e.pl||[])if(q.h>0&&q.g>.5){const a=q.a+(e.pose.spin||0);o.push([e.x+Math.cos(a)*96*z,e.y+Math.sin(a)*96*z,25*z])}return o}
function nucGuard(e,d,x,y,heavy){
 if(e.sft>0||(e.in||0)<1)return 0;if(x===e.x&&y===e.y)return d;const z=zz(e);let b=null,bd=Math.hypot(e.x-8*z-x,e.y-y)-56*z;
 for(const q of e.pl||[]){if(q.h<=0||q.g<=.5)continue;const a=q.a+(e.pose.spin||0),v=Math.hypot(e.x+Math.cos(a)*96*z-x,e.y+Math.sin(a)*96*z-y)-25*z;if(v<bd){bd=v;b=q}}
 if(!b)return d;b.h-=d/(e.max*.035);if(b.h<=0){b.h=0;b.t=7;const a=b.a+(e.pose.spin||0),X=e.x+Math.cos(a)*96*z,Y=e.y+Math.sin(a)*96*z;boom(X,Y,70);debris(X,Y,9,360,artOn('nucleus')?PET:[BONE,BONE2],10);jolt(P.shakeBig*.3);Snd.play('shatter');ST.score+=Math.round(500*DF().score/10)*10}
 else if((e.ping||0)<time){e.ping=time+.07;star(x,y,22,{c:'#fff0c8'});sparks(x,y,2,240,'#fff0c8',Math.PI,1.8);Snd.play('hit',.5)}
 return heavy?d*.5:0}
function nucShift(e,f){// 단계가 바뀌는 순간
 e.phs=f;e.ph3=f===3;e.sft=1.6;e.bc=0;rays=rays.filter(r=>r.src!==e);for(const b of bullets){b.dead=true;star(b.x,b.y,18)}for(const q of enemies)if(q!==e&&!q.dying&&!q.falling)finish(q);
 for(const q of e.pl)if(q.h>0){const a=q.a+(e.pose.spin||0);debris(e.x+Math.cos(a)*96,e.y+Math.sin(a)*96,7,420,artOn('nucleus')?PET:[BONE,BONE2],11)}e.pl=f===2?newPlates(5):[];for(const q of e.pl)q.g=0;
 halt(P.stopBig);jolt(P.shakeBig);punch=Math.max(punch,P.zoom);slow=Math.max(slow,P.slowBig);boom(e.x,e.y,240);ring(e.x,e.y,620,{w:16,life:.65,c:artOn('nucleus')?'#ffd06a':'#ff8a6a'});Snd.play('killbig');Snd.play('siren');say(f===2?'일식이 풀린다':'태양이 드러났다!','#ffd06a',1.8)}
const nucAct=(e,dt)=>{
 const p=e.pose,z=S/556,D=DF();e.phs??=1;e.pl??=newPlates(8);e.scale=z/size(e)*1.08;if(!MS.on)beatTick(dt);e.in=Math.min(1,(e.in||0)+dt/1.8);e.sft=Math.max(0,(e.sft||0)-dt);const h=e.hp/e.max;
 if(e.in>=1&&e.sft<=0){if(e.phs===1&&h<.67)nucShift(e,2);else if(e.phs===2&&h<.34)nucShift(e,3)}
 p.spin=(p.spin||0)+dt*(e.phs===1?.55:-.95);for(const q of e.pl){if(q.h<=0){q.t-=dt;if(q.t<=0){q.h=1;q.g=0}}q.g=Math.min(1,q.g+dt*1.4)}
 const t=e.age,I=1-outCubic(e.in),tx=e.phs===3?L*(.7+.13*Math.sin(t*.83)):L*.75,ty=S*(.5+(e.phs===1?.07:e.phs===2?.13:.25)*Math.sin(t*(e.phs===3?1.27:.8)));
 // 3단계 돌진: 붉은 줄로 예고한 뒤 내 높이로 덮친다
 let gx=tx,gy=ty,gk=2.6;if(e.rs>0){e.rs-=dt;const go=e.rs<1.75;if(!go&&player)e.ry+=(player.y-e.ry)*Math.min(1,dt*6)*(e.rs>2.05?1:0);p.charge=Math.max(p.charge,go?.6:1);gy=clamp(e.ry,S*.2,S*.8);gx=go&&e.rs>.75?L*.2:L*.82;gk=go&&e.rs>.75?4.4*Math.min(1.15,D.v):4;if(go&&!e.rg){e.rg=1;Snd.play('slash');jolt(P.shakeBig*.4)}if(go&&Math.random()<dt*40)smoke(e.x+50,e.y+rand(-40,40),1,40)}
 if(e.phs===3)e.x+=(gx-e.x)*Math.min(1,dt*gk),e.y+=(gy-e.y)*Math.min(1,dt*gk);else e.x+=(tx+I*L*.6-e.x)*Math.min(1,dt*(e.in<1?9:2.6));if(e.phs!==3)e.y+=(ty-e.y)*Math.min(1,dt*2.6);
 p.open=e.phs===3&&e.sft<=0?1:0;if(G.peace||e.in<1||e.sft>0||!player)return 0;
 const c=v=>Math.max(1,Math.round(v*dens())),X=e.x+nucX()*z,Y=e.y,aim=()=>Math.atan2((player?.y??Y)-Y,(player?.x??0)-X);
 const ringB=(n,v,gap,off=0)=>{const N=c(n),m=aim(),g=m+er(e,-.45,.45);for(let i=0;i<N;i++){const a=m+(i-(N-1)/2)*2.5/N+(off%.3)*.3,q=Math.abs(Math.atan2(Math.sin(a-g),Math.cos(a-g)));if(q<gap)continue;foe(X,Y,a,v)}ring(X,Y,200,{c:'#ff9a7a',w:6});Snd.play('missile')};
 const fan=(n,w,v,k)=>{const N=c(n),a=aim();for(let i=0;i<N;i++)foe(X,Y,a+(i-(N-1)/2)*w,v,k);star(X-20*z,Y,50,{c:'#ffb38a'});p.fire=1;Snd.play('missile',.7)};
 const spawn=(id,n)=>{for(let i=0;i<n;i++){const s=i%2?1:-1;enemies.push(id==='antib'?mkEnemy('antib',e.x-20*z,e.y+s*50*z,{path:antibPath,i:i*1.2,at:.6-.04*i}):mkEnemy('leuk2',e.x-30*z,e.y+s*40*z,{path:leuk2Path,vx:40,vy:s*170,nofire:true}))}Snd.play('roll')};
 // 박동 간격으로 공격한다
 e.bw=(e.bw??.6)-dt*Math.pow(D.w,.6);
 if(e.phs===3){// 소용돌이는 쉬지 않고, 몇 박마다 쉬어 간다
  e.sp=(e.sp||0)-dt;const on=(e.bc||0)%7<5;if(on&&e.sp<=0){e.sp=.12/Math.sqrt(D.n);e.sa=(e.sa||0)+.23;for(const s of [0,TAU/3,-TAU/3])foe(X,Y,e.sa+s,185)}}
 if(e.bw>0||e.rs>0)return 0;const b=e.bc=(e.bc||0)+1;e.bw=e.phs===1?.92:e.phs===2?.82:.85;poke(e,2);
 if(e.phs===1){const m=b%8;if(m===1||m===2)ringB(19,178,.19,m*.17);else if(m===4)fan(5,.16,240);else if(m===5)fan(3,.26,185,'big');else if(m===6)ringB(16,200,.2);else if(m===7)spawn('antib',2)}
 else if(e.phs===2){const m=b%10,A=Math.PI;if(m===1){for(const s of [-1,1])addRay(e,{ox:nucX()*z,a:A+s*1.02,a1:A+s*.2,w:34*z,t0:1.05,dur:1.5})}else if(m===2||m===4)fan(3,.24,215);else if(m===5)addRay(e,{ox:nucX()*z,a:aim(),w:44*z,t0:.95,dur:.7});else if(m===7)ringB(21,185,.17);else if(m===8)spawn('leuk2',2);else if(m===9||m===0)fan(5,.15,230)}
 else if(b%9===8){e.rs=2.7;e.rg=0;e.ry=player.y;say('덮친다!','#ff7a6a',.9);Snd.play('charge')}
 else{const m=b%6;if(m===0||m===2)fan(3,.24,190,m?'orb':'big');else if(m===4)addRay(e,{ox:nucX()*z,a:aim(),w:40*z,t0:.8,dur:.6});else if(m===5&&b%12===5)spawn('leuk2',2)}
 return 0};
const mkNucleus=()=>{const h=KIND.nucleus.hp*P.bossHp*DF().boss;return mkEnemy('nucleus',L*1.35,S/2,{boss:true,name:KIND.nucleus.name,nofire:true,hp:h,max:h,path:nucAct})};
const GUARD={aorta:aortaGuard,nucleus:nucGuard};

/* ---------- 구간 ---------- */
Object.assign(DO,{
 leuko:o=>later(o.n||1,.9,i=>mkEnemy('leuko',X0(),S*(o.y+(i%2?.2:0)-(o.n>1?.1:0)),{path:leukoPath})),
 antib:o=>later(o.n,.22,i=>mkEnemy('antib',X0(),S*(o.y+(i-(o.n-1)/2)*.12),{path:antibPath,i,ph:i,at:.8-(i%2)*.08})),
 plates:o=>later(o.n,.19,i=>mkEnemy('plate',X0(),S*o.y,{by:S*o.y,path:platePath,ph:o.ph||0})),
 tend:o=>enemies.push(mkEnemy('tendril',X0(),0,{path:tendPath,top:!!o.top,wait:2})),
 mem:o=>{const rows=Math.max(4,Math.round((floorY(L)-ceilY(L))/38)),m={d:MS.d+L+40,rows,slots:[]};for(let c=0;c<(o.cols||1);c++)for(let r=0;r<rows;r++)m.slots.push({col:c,row:r,t:0,e:null});MS.mem.push(m)},
 valve:o=>{MS.gates.push({d:MS.d+L+60,w:58,y:o.y??.5,gap:S*.47/Math.pow(DF().v,.4),osc:.05,sp:.9,ph:o.ph||0,vs:2.6,vp:o.vp||0,flesh:true})},
 echo:()=>{say('그림자 기체','#ff7a9a',1.6);for(const m of [0,1])enemies.push(mkEnemy('echo',X0()+m*60,S*(m?.7:.3),{mir:!!m,path:echoPath,wait:2+m*.7}))}
});
const ROUTE5=[
 // ① 혈관 진입: 갈수록 좁아진다
 [30,'vee',{y:.5,n:5}],[120,'leuko',{y:.45,n:2}],[230,'stair',{y:.3,dir:1,n:5}],[330,'cross',{n:6}],[430,'antib',{y:.4,n:4}],[540,'circle',{y:.5,n:5}],[640,'pod',{item:'red',y:.5}],[680,'snake',{y:.5,n:6}],[760,'tend',{}],[840,'vee',{y:.5,n:5}],[900,'tend',{top:1}],[970,'wave',{y:.45,n:5}],
 [1060,'leuko',{y:.6,n:2}],[1160,'stair',{y:.6,dir:-1,n:5}],[1250,'circle',{y:.5,n:5}],[1340,'antib',{y:.55,n:4}],[1450,'pod',{item:'speed',y:.4}],[1480,'cross',{n:6}],[1560,'tend',{}],[1620,'turret',{top:1}],[1700,'vee',{y:.5,n:5}],[1790,'snake',{y:.5,n:6}],
 // ② 넓은 방: 세포막을 뚫고 지나간다
 [1900,'check',{}],[1930,'pod',{item:'red',y:.5}],[1980,'stair',{y:.3,dir:1,n:6}],[2100,'mem',{}],[2280,'cross',{n:6}],[2380,'leuko',{y:.4,n:1}],[2470,'circle',{y:.5,n:6}],[2560,'mem',{}],[2720,'stair',{y:.66,dir:-1,n:6}],[2820,'pod',{item:'blue',y:.6}],[2900,'tend',{top:1}],[2960,'wave',{y:.5,n:5}],
 [3040,'mem',{cols:2}],[3180,'snake',{y:.5,n:6}],[3270,'antib',{y:.5,n:4}],[3360,'vee',{y:.4,n:5}],[3420,'pod',{item:'missile',y:.4}],[3520,'cross',{n:6}],[3620,'circle',{y:.5,n:6}],[3650,'pod',{item:'hp',y:.5}],[3740,'stair',{y:.35,dir:1,n:6}],
 // ③ 혈류: 빠르게 떠내려가며 판막을 지난다
 [3860,'check',{}],[3890,'pod',{item:'red',y:.5}],[4020,'vee',{y:.5,n:5}],[4300,'plates',{y:.4,n:5}],[4500,'stair',{y:.5,dir:0,n:5}],[4700,'valve',{}],[4870,'circle',{y:.5,n:5}],[5050,'plates',{y:.62,n:5,ph:2}],[5230,'vee',{y:.5,n:5,s:20}],[5400,'valve',{y:.45,vp:1}],[5620,'stair',{y:.5,dir:0,n:5}],[5740,'cross',{n:5}],
 [5850,'valve',{y:.55,vp:2.2}],[6050,'plates',{y:.5,n:6}],[6280,'circle',{y:.5,n:5}],[6500,'valve',{y:.5,vp:.5}],[6670,'vee',{y:.5,n:5,s:20}],[6850,'valve',{y:.44,vp:1.8}],[7050,'plates',{y:.45,n:5,ph:3}],[7300,'valve',{y:.55,vp:3}],[7460,'cross',{n:6}],[7600,'pod',{item:'bit',y:.5}],[7700,'snake',{y:.5,n:6}],[7900,'vee',{y:.4,n:5}],
 // ④ 중간 보스
 [8300,'mid',{}],[8315,'vee',{y:.5,n:5}],[8340,'check',{}],[8360,'pod',{item:'red',y:.5}],[8380,'stair',{y:.3,dir:1,n:6}],[8480,'pod',{item:'yellow',y:.4}],[8510,'cross',{n:8}],[8630,'circle',{y:.5,n:6}],
 // ⑤ 조여 오는 벽
 [8720,'vee',{y:.5,n:5}],[8820,'antib',{y:.5,n:5}],[8960,'snake',{y:.5,n:6}],[9080,'tend',{}],[9140,'stair',{y:.5,dir:0,n:5}],[9180,'pod',{item:'missile',y:.5}],[9260,'leuko',{y:.5,n:2}],[9360,'wave',{y:.5,n:5}],[9460,'circle',{y:.5,n:5}],[9560,'cross',{n:6}],[9620,'tend',{top:1}],[9720,'vee',{y:.5,n:5}],
 [9820,'antib',{y:.45,n:4}],[9950,'pod',{item:'bit',y:.5}],[9980,'snake',{y:.5,n:6}],[10090,'leuko',{y:.5,n:2}],[10200,'stair',{y:.4,dir:1,n:5}],[10300,'circle',{y:.5,n:5}],[10390,'tend',{}],[10440,'turret',{}],[10500,'vee',{y:.5,n:5}],[10600,'cross',{n:6}],[10700,'wave',{y:.5,n:5}],
 // ⑥ 핵 앞: 천장이 트인 빈 공간, 막, 그리고 그림자 기체
 [10800,'check',{}],[10830,'pod',{item:'red',y:.5}],[10900,'stair',{y:.62,dir:-1,n:6}],[11000,'mem',{cols:2}],[11120,'swoop',{n:5}],[11230,'circle',{y:.5,n:6}],[11300,'pod',{item:'speed',y:.5}],[11380,'swoop',{n:6,x:.76}],[11500,'vee',{y:.4,n:5}],[11650,'echo',{}],[11780,'stair',{y:.5,dir:0,n:6}],[11900,'cross',{n:6}],
 [12000,'pod',{item:'hp',y:.55}],[12070,'wave',{y:.5,n:5}],[12180,'vee',{y:.6,n:5}],[12250,'pod',{item:'red',y:.4}],[12300,'snake',{y:.5,n:6}],[12400,'antib',{y:.5,n:5}],[12530,'circle',{y:.5,n:6}],[12650,'pod',{item:'bit',y:.6}],[12690,'stair',{y:.3,dir:1,n:6}],[12800,'pod',{item:'red',y:.5}],[12830,'cross',{n:8}],[12930,'vee',{y:.5,n:7}],
 [13150,'check',{}],[13200,'boss',{}]];
const LAND5=[[0,38,42],[600,66,68],[1250,86,88],[1700,84,84],[1980,20,22],[2650,20,22],[2950,44,44],[3700,44,44],[4100,50,50],[5000,50,50],[5500,28,84],[6100,84,28],[6700,50,50],[7800,50,50],[8200,22,22],[8700,22,22],[9000,38,38],[10500,38,38],[10950,-40,32],[12000,-40,34],[12350,30,30],[13000,30,30],[99999,30,30]];
MISSIONS.push({route:ROUTE5,land:LAND5,isles:[],core:true,bulge:[8900,10900],flow:[[0,2.4],[3700,2.4],[4150,7],[7700,7],[8200,2.4],[99999,2.4]],title:'생체 핵',end:13200,marks:[8300,13200],par:240,music:['stage5','boss5'],mid:mkAorta,boss:mkNucleus,
 jumps:[['넓은 방',1900,2],['혈류',3860,2],['중간 보스',8300,2],['조이는 벽',8700,2],['그림자 기체',11400,2],['최종 보스',13200,3]]});

/* 판막: 위아래에서 여닫히는 살 */
const gateGap=(q,dt=0)=>q.vs?q.gap*(.53+.47*(.5+.5*Math.cos((time+dt)*q.vs+q.vp))):q.gap;
function drawValve(q,x,y,g){
 const b=P.bgLight,W=bgArt('coreWall'),C=c=>shade(W?({'#b5485c':'#5d4590','#7c2a40':'#33255c','#e88a90':'#8a70c0','#f0a0a8':'#b8a0e8'})[c]||c:c,b*1.1);for(const s of [-1,1]){const e=y+s*g/2,end=s<0?-70:S+70,w=q.w,pa=new Path2D();pa.moveTo(x-26,end);pa.bezierCurveTo(x-10,lerp(end,e,.55),x-2,e+s*46,x,e+s*24);pa.quadraticCurveTo(x+2,e,x+w/2,e);pa.quadraticCurveTo(x+w-2,e,x+w,e+s*24);pa.bezierCurveTo(x+w+2,e+s*46,x+w+10,lerp(end,e,.55),x+w+26,end);pa.closePath();
  ctx.lineJoin='round';ctx.strokeStyle=INK;ctx.lineWidth=8;ctx.stroke(pa);ctx.fillStyle=C('#b5485c');ctx.fill(pa);ctx.save();ctx.clip(pa);if(W){const h=300,ww=W.width*h/W.height;ctx.drawImage(W,x-120,s<0?e-h:e,ww,h);ctx.globalAlpha=.55}ctx.fillStyle=C('#7c2a40');ctx.fillRect(x+w*.58,Math.min(e,end),w,Math.abs(end-e));ctx.strokeStyle=C('#e88a90');ctx.lineWidth=4;for(let i=1;i<6;i++){ctx.beginPath();ctx.moveTo(x-20,e+s*(i*34));ctx.quadraticCurveTo(x+w/2,e+s*(i*34-16),x+w+20,e+s*(i*34));ctx.stroke()}ctx.restore();
  ctx.strokeStyle=P.wallTint&&wallNow()!=='safe'?WALLC[wallNow()]:C('#f0a0a8');ctx.lineWidth=2.6;ctx.stroke(pa);const go=Math.cos(time*q.vs+q.vp)<0;if(W){ctx.fillStyle=INK;ctx.beginPath();ctx.ellipse(x+w/2,e+s*18,15,7,0,0,TAU);ctx.fill();ctx.fillStyle=go?'#b8f0dc':'#c04a78';ctx.beginPath();ctx.ellipse(x+w/2,e+s*18,12,4.5,0,0,TAU);ctx.fill()}else{ctx.fillStyle=go?'#ffe98a':'#ff7a5a';disc(x+w/2,e+s*17,6)}}}
/* 배경: 멀리 핏줄이 뛰고 적혈구가 흐른다 */
function drawRush(){const e=enemies.find(e=>e.id==='nucleus'&&e.rs>1.75&&!e.dying);if(!e)return;const h=52*zz(e),y=clamp(e.ry,S*.2,S*.8);ctx.globalAlpha=.13+.09*Math.sin(time*26);ctx.fillStyle='#ff4a3a';ctx.fillRect(0,y-h,e.x,h*2);ctx.globalAlpha=.7;ctx.fillRect(0,y-h,e.x,2.5);ctx.fillRect(0,y+h-2.5,e.x,2.5);ctx.globalAlpha=1}
BG.core=(c,b)=>{
 const im=bgArt('core');if(im){// 심해 같은 몸속. 박동에 맞춰 은은하게 밝아지고, 가까이에는 빛나는 알갱이가 흐른다
  const H=S+60,w=im.width*H/im.height,lay=()=>tiles(sFar*1.2,w,60,X=>ctx.drawImage(im,X,-30,w+1,H));ctx.imageSmoothingQuality='high';lay();if(BT.v>.04){ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=BT.v*.3;lay();ctx.restore()}
  const fast=clamp(scv/230,0,1);tiles(sNear*2.1,120,60,(X,i)=>{const y=S*(.1+hash(i+2)*.8)+Math.sin(time*.9+i)*9,r=5+hash(i+7)*8;ctx.save();ctx.translate(X+hash(i)*90,y);ctx.globalAlpha=.34;ctx.fillStyle=shade('#2f7f86',b);ctx.beginPath();ctx.ellipse(0,0,r*(1+fast*2.4),r*(1-fast*.45),0,0,TAU);ctx.fill();ctx.globalAlpha=.3;ctx.fillStyle=shade('#7fd0cc',b);ctx.beginPath();ctx.ellipse(-r*.25,-r*.3,r*.4*(1+fast*2),r*.22,0,0,TAU);ctx.fill();ctx.restore()});
  if(b<.85){ctx.fillStyle=`rgba(3,9,11,${1-b/.85})`;ctx.fillRect(-90,-90,L+180,S+180)}return}
 for(const [o,gap,col,w,k] of [[sFar,210,c.far,46,.5],[sNear,300,c.near,26,1]]){ctx.lineCap='round';tiles(o,gap,220,(X,i)=>{const y0=S*(.1+hash(i)*.8),y1=S*(.1+hash(i+1)*.8),q=1+BT.v*.22*k;for(const [cc,ww] of [[shade(col,b),w*q],[shade(c.dk,b*(.9+.5*BT.v)),w*.4*q]]){ctx.strokeStyle=cc;ctx.lineWidth=ww;ctx.beginPath();ctx.moveTo(X,y0);ctx.bezierCurveTo(X+gap*.4,y0,X+gap*.6,y1,X+gap,y1);if(ww>w*.5){ctx.moveTo(X+gap*.5,(y0+y1)/2);ctx.quadraticCurveTo(X+gap*.55,S*.5,X+gap*.7,hash(i+4)>.5?-30:S+30)}ctx.stroke()}})}
 const fast=clamp(scv/230,0,1);tiles(sNear*2.1,120,40,(X,i)=>{const y=S*(.12+hash(i+2)*.76)+Math.sin(time*.9+i)*9,r=9+hash(i+7)*9;ctx.save();ctx.translate(X+hash(i)*90,y);ctx.rotate(hash(i+3)*3+time*.25);ctx.globalAlpha=.75;ctx.fillStyle=shade('#8a2438',b);ctx.beginPath();ctx.ellipse(0,0,r*(1+fast*.5),r*.62,0,0,TAU);ctx.fill();ctx.fillStyle=shade('#5c1426',b);ctx.beginPath();ctx.ellipse(0,0,r*.5,r*.26,0,0,TAU);ctx.fill();ctx.restore()})};

/* ---------- 엔딩 ---------- */
MS.sum={t:0,deaths:0,kills:0,from:0};
function msEnding(){clearWorld();MS.state='ending';MS.endT=0;Bgm.play('ending');Snd.play('burst',.6)}
function drawEnding(w,h){
 const t=MS.endT||0,v=G.vert,ea=endArt(w,h,t);if(!ea){const q=ctx.createLinearGradient(0,0,0,h);q.addColorStop(0,'#060a18');q.addColorStop(.55,'#1a2346');q.addColorStop(1,'#7a4560');ctx.fillStyle=q;ctx.fillRect(0,0,w,h);
 ctx.fillStyle='#dfe9ff';for(let i=0;i<90;i++){const s=.4+hash(i)*1.6,x=mod(hash(i+3)*w-t*s*14,w);ctx.globalAlpha=.35+.5*hash(i+9);ctx.fillRect(x,hash(i+20)*h*.85,s+1,s)}ctx.globalAlpha=1;
 // 무너지는 핵
 const X=w*(v?.5:.8),Y=h*(v?.2:.3),u=seg(t,0,4.5);if(t<6){const r=26+outCubic(u)*w*.3,a=1-seg(t,2.4,6);ctx.save();ctx.globalCompositeOperation='lighter';const gl=ctx.createRadialGradient(X,Y,0,X,Y,r);gl.addColorStop(0,'#ffffff');gl.addColorStop(.25,'#ffb45e');gl.addColorStop(.6,'#6a44b0');gl.addColorStop(1,'#6a44b000');ctx.globalAlpha=a;ctx.fillStyle=gl;ctx.fillRect(X-r,Y-r,r*2,r*2);ctx.restore();ctx.strokeStyle='#ffd8a8';for(const d of [0,.5]){const k=seg(t,d,d+3);if(k>0&&k<1){ctx.globalAlpha=1-k;ctx.lineWidth=10*(1-k)+1;ctx.beginPath();ctx.ellipse(X,Y,k*w*.7,k*w*.2,-.2,0,TAU);ctx.stroke()}}ctx.globalAlpha=1}
 // 떠오르는 별
 const pr=w*(v?1.3:1.1),py=pr+h*(.98-.14*outCubic(seg(t,0,7)));ctx.fillStyle='#ffd8a8';ctx.globalAlpha=.16;disc(w*.4,py,pr*1.05);ctx.globalAlpha=.3;disc(w*.4,py,pr*1.02);ctx.globalAlpha=1;ctx.fillStyle='#2c5a78';disc(w*.4,py,pr);ctx.save();ctx.beginPath();ctx.arc(w*.4,py,pr,0,TAU);ctx.clip();ctx.fillStyle='#173648';disc(w*.4+pr*.18,py+pr*.14,pr*1.02);ctx.fillStyle='#6f9ab0';ctx.globalAlpha=.5;for(let i=0;i<9;i++){ctx.beginPath();ctx.ellipse(mod(hash(i)*w*1.3-t*5,w*1.3)-w*.1,py-pr*(.965-hash(i+5)*.17),50+hash(i+2)*90,5+hash(i+4)*6,.04,0,TAU);ctx.fill()}ctx.restore();ctx.globalAlpha=1;
 // 돌아가는 기체
 const s=outCubic(seg(t,.8,4.2));ctx.save();G.vert=false;ctx.translate(lerp(w*1.15,w*(v?.5:.74),s),lerp(h*.2,h*(v?.4:.56),s)+Math.sin(t*1.5)*6);ctx.scale(-1,1);ctx.rotate(-.06);drawRig(ctx,G.who,{...POSE(),t:time,mx:.4,ly:Math.sin(t*2)*.3,flame:1.2},(G.who==='plane'?1.7:1.8)*(v?.9:1),{rim:1});G.vert=v;ctx.restore()}
 const x=v?w/2:w*.07,al=v?'center':'left',o=(a,f)=>{const k=seg(t,a,a+.7);if(k<=0)return;ctx.globalAlpha=k;f((1-outCubic(k))*16);ctx.globalAlpha=1},y=v?h*.5:h*(ea?.15:.24),R=MS.sum,wide=ea&&!v,EX=wide?w*.66:x,EY=wide?h*.84:y+262,EL=wide?'center':al,full=R.from===0&&!MS.test;
 o(2,d=>txt('작전 완료',x,y+d,v?48:60,'#ffffff',al,900));o(3,d=>txt(MS.m.ending||'생체 핵이 멈췄다. 이제 돌아갈 시간이다.',x,y+34+d,v?15:17,'#ffd8a8',al,700));
 [['난이도',DIFF[MS.diff].name],['지나온 스테이지',R.from===MS.n?stgName(MS.n):`${R.from<5?R.from+1:stgName(R.from)} → ${MS.n<5?MS.n+1:'히든 '+(MS.n-4)}`],['전체 시간',`${R.t/60|0}분 ${String(R.t%60|0).padStart(2,'0')}초`],['격추',`${R.kills}기`],['당한 횟수',`${R.deaths}번`],['최종 점수',ST.score.toLocaleString()]].forEach(([a,b],i)=>o(4+i*.28,d=>{const Y=y+80+i*27+d,k=v?w*.16:x;txt(a,k,Y,16,ea?'#ffe3ee':'#8fd8cc');txt(b,v?w*.84:x+300,Y,18,i===5?'#ffc83d':'#ffffff','right')}));
 o(6.2,()=>txt(MS.test?'시험 플레이':full&&!R.deaths?'한 번도 당하지 않고 완주! 전설이다':full?'1스테이지부터 완주!':'1스테이지부터 이어서 완주에 도전해 보자',EX,EY,17,'#8ffff0',EL));if(MS.diff<3)o(6.8,()=>txt(`다음 도전: ${DIFF[MS.diff+1].name}`,EX,EY+25,15,DIFF[MS.diff+1].c,EL));
 if(t>7&&Math.sin(time*5)>-.4)txt(okN()+' 또는 화면을 누르면 처음으로',w/2,h*.965,15,'#ffffff','center');
 if(t<1){ctx.fillStyle=`rgba(255,255,255,${1-t})`;ctx.fillRect(0,0,w,h)}}
