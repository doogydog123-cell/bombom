'use strict';
/* ---------- 4스테이지 "고속 협곡" ----------
   빠르게 흐르는 협곡. 갈림길 바위섬, 오르내리는 압착문, 뒤에서 쫓아오는 산사태가 지형이 된다. */
const SAND='#b07a56',SAND2='#6f4734',TEAL='#6f8f98',TEAL2='#43606b',TEAL3='#c4dde2';

/* ---------- 지형: 바위섬과 압착문 ---------- */
/* 그 자리(x)를 막고 있는 구간들 [위, 아래]. dt를 주면 조금 뒤의 모습 */
const isleH=(q,u)=>q[3]*Math.pow(Math.sin(Math.PI*clamp(u,0,1)),.55);
const gateY=(q,dt=0)=>S*(q.y+q.osc*Math.sin((time+dt)*q.sp+q.ph));
function blocks(x,dt=0){
 const out=[];if(!MS.on||!MS.m.isles)return out;const X=(MS.hold?0:scv*dt)+x,D=wU(X);
 for(const q of MS.m.isles)if(D>q[0]&&D<q[1]){const h=isleH(q,(D-q[0])/(q[1]-q[0]));out.push([S*q[2]-h,S*q[2]+h])}
 for(const q of MS.gates)if(X>wX(q.d)&&X<wX(q.d)+q.w){const y=gateY(q,dt),g=gateGap(q,dt);out.push([-60,y-g/2],[y+g/2,S+60])}
 return out}
/* 전함, 바위섬, 압착문을 한 번에 본다. 막혔으면 가까운 출구 쪽(-1 위, 1 아래) */
function solid(x,y,pad=0){const h=MS.ship?inHull(x,y,pad):0;if(h)return h;if(!MS.on||!MS.m.isles)return 0;for(const [a,b] of blocks(x))if(y>a+pad&&y<b-pad)return a<0?1:b>S?-1:y-a<b-y?-1:1;return 0}
function terrCheck(p,dt){
 if(!MS.on||!MS.m.isles||p.dying)return;const r=15*size(p);
 for(const [a,b] of blocks(p.x)){if(p.y<=a-r||p.y>=b+r)continue;const side=a<0?1:b>S?-1:p.y-a<b-p.y?-1:1,Y=side<0?a-r:b+r;p.y+=clamp(Y-p.y,-900*dt,900*dt);crash(p,side,dt);return}
 const v=MS.ava;if(v&&p.x<v.x+18){p.x=Math.min(L-70,p.x+Math.min(500*dt,v.x+18-p.x));crash(p,p.y<S/2?1:-1,dt)}}
function canyonTick(dt){
 if(!MS.m.isles)return;MS.gates=MS.gates.filter(q=>wX(q.d)+q.w>-60);
 const v=MS.ava;MS.boost=MS.m.flow?flowAt(MS.d):v&&!v.out?1.6:1;if(!v)return;
 v.t+=dt;v.out=MS.d>v.end;v.x+=((v.out?-420:L*(.11+.035*Math.sin(v.t*1.1))*Math.min(1,v.t/2.2)-(1-Math.min(1,v.t/2.2))*160)-v.x)*Math.min(1,dt*(v.out?1.4:2.2));shake=Math.max(shake,P.shakeBig*.09);
 if(Math.random()<dt*22)debris(v.x+rand(-30,20),rand(30,S-30),1,320,[SAND,SAND2,'#8a6550'],10);if(Math.random()<dt*26)smoke(v.x+rand(-40,30),rand(20,S-20),1,60);
 v.n=(v.n??1.6)-dt*DF().w;if(!v.out&&v.n<=0&&v.t>2.5){v.n=er(v,1.05,1.65);const y=er(v,S*.25,S*.75),z0=er(v,.7,1.1);const w=1*DF().tele;MS.warn={t:w+.05,y:y/S};queue.push({t:w,f:()=>mkEnemy('rock',-50,y,{path:flingPath,scale:z0,flung:true,nofire:true})});Snd.play('missile',.5)}
 if(v.out&&v.x<-380)MS.ava=null}
const flingPath=(e,dt)=>{e.vx??=er(e,290,370);e.vy??=er(e,-50,50);e.sp??=er(e,3,6);e.nofire=true;e.x+=e.vx*dt;e.y+=e.vy*dt;e.rot+=e.sp*dt;if(e.x>L+70||solid(e.x,e.y,6))e.x>L+70?e.dead=true:finish(e);return 0};
function drawCanyon(){
 if(!MS.on||!MS.m.isles)return;const c=STAGES[3].c,b=P.bgLight,C=q=>shade(q,b),rim=P.wallTint&&wallNow()!=='safe'?WALLC[wallNow()]:C(c.hi);
 for(const q of MS.m.isles){const x0=wX(q[0]),x1=wX(q[1]);if(x1<-40||x0>L+40)continue;const y=S*q[2],N=Math.ceil((x1-x0)/26),top=[],bot=[];
  for(let i=0;i<=N;i++){const x=lerp(x0,x1,i/N),h=isleH(q,i/N);top.push([x,y-h]);bot.push([x,y+h])}
  const pa=poly([...top,...bot.slice().reverse()]);ctx.lineJoin='round';ctx.strokeStyle=INK;ctx.lineWidth=9;ctx.stroke(pa);ctx.fillStyle=C(c.wall);ctx.fill(pa);const W=bgArt('canyonWall');ctx.save();ctx.clip(pa);if(W){/* 절벽 원화를 입힌다 */const H=q[3]*3.4,w=W.width*H/W.height;for(let X=x0-40;X<x1;X+=w)if(X<L+60&&X+w>-60)ctx.drawImage(W,X,y-H*.5,w+1,H);ctx.globalAlpha=.42;ctx.fillStyle=INK;ctx.fillRect(x0,y+q[3]*.35,x1-x0,q[3]);ctx.globalAlpha=1;ctx.restore();ctx.strokeStyle=rim;ctx.lineWidth=2.6;ctx.stroke(pa);continue}ctx.fillStyle=C(c.dk);ctx.fillRect(x0,y+q[3]*.25,x1-x0,q[3]);
  for(let i=1;i<N;i+=2){const [x,t]=top[i];ctx.fillStyle=C(i%4===1?c.dk:c.hi);ctx.beginPath();ctx.moveTo(x-14,t+10);ctx.lineTo(x+26,t+13);ctx.lineTo(x+14,t+22);ctx.lineTo(x-8,t+20);ctx.fill();ctx.strokeStyle=C(c.dk);ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(x,t);ctx.lineTo(x+10*(hash(i)-.3),t+24);ctx.lineTo(x-8,t+52);ctx.stroke()}ctx.restore();
  ctx.strokeStyle=rim;ctx.lineWidth=2.6;ctx.stroke(pa)}
 for(const q of MS.gates){const x=wX(q.d);if(x>L+60||x<-q.w-40)continue;const y=gateY(q);if(gateArt(q,x,y))continue;if(q.flesh){drawValve(q,x,y,gateGap(q));continue}
  for(const s of [-1,1]){const e=y+s*q.gap/2,end=s<0?-70:S+70,h=Math.abs(end-e),t=Math.min(e,end);ctx.fillStyle=INK;ctx.fillRect(x+8,t,q.w-16,h);ctx.fillStyle=C('#6b5a55');ctx.fillRect(x+13,t,q.w-26,h);ctx.fillStyle=C('#4a3c3a');ctx.fillRect(x+q.w*.55,t,q.w*.45-13,h);
   for(let k=0;k*34<h;k++){ctx.fillStyle=C('#8f7a70');ctx.fillRect(x+18,e+s*(48+k*34),q.w-36,4)}
   const H=34,f=s<0?e-H:e;ctx.fillStyle=INK;ctx.fillRect(x-5,f-4,q.w+10,H+8);ctx.fillStyle='#d9a53a';ctx.fillRect(x-1,f,q.w+2,H);ctx.save();ctx.beginPath();ctx.rect(x-1,f,q.w+2,H);ctx.clip();ctx.fillStyle='#2b2422';for(let k=-1;k<6;k++){ctx.beginPath();ctx.moveTo(x+k*26,f+H);ctx.lineTo(x+k*26+13,f+H);ctx.lineTo(x+k*26+31,f);ctx.lineTo(x+k*26+18,f);ctx.fill()}ctx.restore();
   ctx.fillStyle=Math.sin(time*9)>0?'#ff5a3a':'#7a2a1a';disc(x+q.w/2,s<0?e-H-9:e+H+9,6)}}
 // 속도선과 산사태
 const k=clamp(MS.boost-1,0,1)||0,sp=clamp((scv/Math.max(60,P.scroll)-1)/.6,0,1);if(sp>.05){ctx.strokeStyle='#f0cfa8';ctx.lineCap='round';for(let i=0;i<22;i++){const u=mod(hash(i)*L*1.4-time*(1500+hash(i+4)*900),L*1.4)-L*.2;ctx.globalAlpha=sp*(.12+.2*hash(i+9));ctx.lineWidth=1+hash(i+2)*2.4;ctx.beginPath();ctx.moveTo(u,hash(i+20)*S);ctx.lineTo(u+90+hash(i+7)*130,hash(i+20)*S);ctx.stroke()}ctx.globalAlpha=1}
 const v=MS.ava;if(v)for(const [col,o,r] of [[INK,6,66],['#4a3126',0,64],[SAND2,-16,54],['#8a6550',-34,40]]){ctx.fillStyle=col;ctx.beginPath();for(let i=0;i<9;i++){const y=(i+.5)/9*S,x=v.x+o-r+Math.sin(time*5+i*2.1)*9+hash(i+3)*18,R0=r*(.85+.3*hash(i));ctx.moveTo(x+R0,y);ctx.arc(x,y,R0,0,TAU)}ctx.rect(-60,-60,Math.max(0,v.x+o-r+60),S+120);ctx.fill();
  const wim=col==='#4a3126'&&bgArt('canyonWall');if(wim){// 절벽과 같은 바위가 구르며 밀려온다
   ctx.save();ctx.clip();const H=S+40,w=wim.width*H/wim.height,X=v.x+90-mod(-time*70,w);ctx.globalCompositeOperation='lighter';for(let q=X;q>-w-60;q-=w)ctx.drawImage(wim,q,-20,w+1,H);ctx.globalCompositeOperation='source-over';
   const sh=ctx.createLinearGradient(v.x-150,0,v.x+70,0);sh.addColorStop(0,'rgba(12,6,10,.75)');sh.addColorStop(.75,'rgba(12,6,10,0)');sh.addColorStop(1,'rgba(240,190,140,.22)');ctx.fillStyle=sh;ctx.fillRect(-60,-60,L+120,S+120);ctx.restore();break}}}

/* ---------- 그림 ---------- */
Object.assign(RIG,{
/* 협곡 말벌 */
hornet(p){const w=Math.sin(p.t*46);for(const s of [-1,1])at(6,-10,-.5+s*.35+w*.3,1,1,()=>{if(R.pass){g.save();g.globalAlpha*=.6;mark('M0,0 C10,-34 34,-46 46,-40 C44,-22 24,-4 0,0Z','#e8f4f6');g.restore()}});
 for(let i=3;i>=0;i--)at(12+i*11,4+i*i*1.6,.2*i,1-i*.14,1-i*.14,()=>part(circ(0,0,11,12),i%2?'#d9a53a':'#3a2c26','M-20,4 L20,4 L20,20 L-20,20Z',i%2?'#8d6426':'#231a17'));part('M44,16 L64,28 L46,24Z',BONE);
 part('M-34,2 C-30,-14 -6,-19 10,-10 L10,10 C-6,17 -28,14 -34,2Z','#d9a53a','M-44,5 L20,4 L20,30 L-44,30Z','#8d6426','M-24,-9 C-14,-15 -4,-14 6,-9 C-6,-11 -14,-9 -20,-5Z','#ffe6a0');for(const s of [-1,1])part(`M-32,${3+s*3} L-50,${3+s*8} L-34,${3+s*9}Z`,BONE);core(-16,-2,7,p)},
/* 주행포 */
bike(p){for(const x of [-24,24]){part(circ(x,14,14),'#2f3438');mark(circ(x,14,7),STEEL);at(x,14,-p.t*14,1,1,()=>line('M-9,0 L9,0 M0,-9 L0,9','#2f3438',3))}flame(42,-2,.1,24*(1+.2*Math.sin(p.t*40)),12,'#ff5a1f','#ffc14a');
 part('M-46,8 L-34,-10 L10,-16 L38,-10 L44,8 L24,12 L-26,12Z',SAND,'M-60,0 L60,0 L60,30 L-60,30Z',SAND2,'M-30,-9 L8,-14 L32,-9 L8,-10Z','#f0c8a0');
 at(0,-14,Math.atan2(p.aimy,p.aimx),1,1,()=>{at(-p.fire*8,0,0,1,1,()=>part('M4,-6 L38,-5 L38,5 L4,6Z','#5b6780'));if(p.charge>0)glow(42,0,24*p.charge,'#ff8a3a')});part(circ(0,-15,12),TEAL2);core(0,-15,5,p);cracks(p.hp,['M-20,-8 L-14,2 L-22,8','M20,-10 L14,0'])},
/* 굴착 벌레: 왼쪽이 날 */
drill(p){for(let i=4;i>0;i--)at(18+i*17,0,0,1-i*.06,1-i*.06,()=>{for(const s of [-1,1])part(`M-6,${s*14} L2,${s*26} L8,${s*14}Z`,BONE2);part(circ(0,0,12,18),i%2?SAND2:SAND,'M-20,5 L20,5 L20,30 L-20,30Z','#4a2f24')});
 part('M-10,-22 L26,-20 L26,20 L-10,22Z',TEAL2,'M-20,5 L40,5 L40,40 L-20,40Z','#2c424b');part('M-58,0 L-8,-24 L-8,24Z',TEAL,'M-60,4 L0,4 L0,30 L-60,30Z',TEAL2,'M-46,-5 L-12,-20 L-12,-14Z',TEAL3);for(let i=0;i<4;i++){const u=mod(i/4+p.t*3,1),x=lerp(-54,-10,u),h=u*22;line(`M${x},${-h} L${x+7},${h}`,'#22343c',3)}core(10,0,8,p);cracks(p.hp,['M0,-20 L8,-8 L0,4'])},
/* 실벌레 */
weaver(p){for(const s of [-1,1])for(let i=0;i<3;i++)limb(-6+i*12,s*10,Math.PI*(s>0?0:1)+(i-1)*.5+Math.sin(p.t*9+i*2)*.25,15,Math.PI*(s>0?0:1)+(i-1)*.9,16,5,BONE2);
 part('M4,0 C8,-26 46,-26 50,0 C46,26 8,26 4,0Z','#7f9a5a','M0,5 L60,5 L60,40 L0,40Z','#4f6538','M14,-14 C22,-22 34,-21 40,-15 C32,-18 22,-16 17,-9Z','#d5e8a8');part('M-26,0 C-22,-15 0,-17 12,-10 L12,10 C0,17 -22,15 -26,0Z',SAND2,'M-40,4 L20,4 L20,30 L-40,30Z','#4a2f24');core(-10,0,7,p);for(const s of [-1,1])mark(circ(-20,s*7,2.6),'#ffe98a')},
/* 끈끈한 실뭉치 */
web(p){const k=1+.06*Math.sin(p.t*4);at(0,0,p.t*.3,k,k,()=>{for(let i=0;i<4;i++)line(`M${Math.cos(i*.785)*22},${Math.sin(i*.785)*22} L${-Math.cos(i*.785)*22},${-Math.sin(i*.785)*22}`,'#d5e8a8',3);part(circ(0,0,13),'#a9c47a','M-20,3 L20,3 L20,20 L-20,20Z','#7f9a5a');line(circ(0,0,18),'#d5e8a8',2)});mark(circ(-4,-4,3.4),'#ffffff')},
/* 중간 보스: 협곡 장갑차 */
rover(p){for(const x of [-52,-18,18,52]){part(circ(x,30,17),'#2f3438');mark(circ(x,30,9),STEEL);at(x,30,-p.t*10,1,1,()=>line('M-11,0 L11,0 M0,-11 L0,11','#2f3438',4))}
 for(const s of [0,1])flame(82,2+s*14,.05,(40+8*Math.sin(p.t*33+s))*p.flame,16,'#ff5a1f','#ffc14a');
 part('M-86,22 L-70,-10 L-30,-24 L60,-24 L84,-6 L84,22 L60,28 L-64,28Z',SAND,'M-100,6 L100,6 L100,40 L-100,40Z',SAND2,'M-64,-9 L-28,-21 L58,-21 L64,-15 L-24,-14Z','#f0c8a0');
 for(const x of [-34,4,42])line(`M${x},-23 L${x+3},26`,'#5a3828',3);part('M-86,22 L-104,14 L-78,4 L-66,26Z',BONE,'M-110,16 L-60,14 L-60,40 L-110,40Z',BONE2);
 part('M8,-24 L16,-44 L56,-44 L66,-24Z',TEAL2,'M0,-32 L80,-32 L80,-10 L0,-10Z','#2c424b');for(let i=0;i<3;i++)mark(circ(24+i*13,-36,4),p.mis>0?'#ffe98a':'#1b2a30');
 at(-22,-28,Math.atan2(p.aimy,p.aimx),1,1,()=>{at(-p.fire*9,0,0,1,1,()=>{part('M4,-10 L60,-7 L60,7 L4,10Z','#5b6780','M0,1 L70,1 L70,20 L0,20Z','#3d475d');part('M56,-11 L66,-11 L66,11 L56,11Z',BONE)});if(p.charge>0)glow(70,0,34*p.charge,'#ff8a3a')});part(circ(-22,-28,18),TEAL,'M-50,-24 L0,-24 L0,0 L-50,0Z',TEAL2);core(-22,-28,8,p);
 cracks(p.hp,['M20,-22 L14,-6 L26,6 L18,22','M56,-20 L48,-4 L60,12','M-50,-14 L-42,2 L-54,16']);if(p.hp<.35)glow(34,-6,24+7*Math.sin(p.t*30),'#ff8a2a',.9)},
/* 보스: 세 대가 합쳐진 기체. q = 부분마다 [x, y, 기울기, 남은 체력, 번쩍] (전장 단위), sk = 그림 배율 */
triad(p){const k=p.sk||1,q=p.q||[[-92,0,0,1,0],[0,0,0,1,0],[92,0,0,1,0]];
 for(let i=0;i<2;i++)if(p.join>.6&&q[i][3]>0&&q[i+1][3]>0){const [a,b]=[q[i],q[i+1]];line(`M${a[0]/k},${a[1]/k} L${b[0]/k},${b[1]/k}`,INK,30);line(`M${a[0]/k},${a[1]/k} L${b[0]/k},${b[1]/k}`,TEAL2,22);line(`M${a[0]/k},${a[1]/k} L${b[0]/k},${b[1]/k}`,p.charge>.05?'#ffe98a':'#ff8a3a',5)}
 q.forEach(([x,y,a,f],i)=>{if(f<=0)return;at(x/k,y/k,a,1,1,()=>{const t=p.t+i*2,br=Math.sin(t*2);
  flame(48,-14,.05,34*(1+.2*Math.sin(t*37)),15,'#ff5a1f','#ffc14a');flame(48,14,-.05,34*(1+.2*Math.sin(t*33)),15,'#ff5a1f','#ffc14a');
  if(i===1)for(const s of [-1,1])part(`M-14,${s*26} L20,${s*66} L44,${s*62} L30,${s*24}Z`,TEAL2,`M4,${s*44} L20,${s*80} L60,${s*62} L40,${s*30}Z`,'#2c424b');
  if(i===2)for(const s of [-1,1])for(const x0 of [-20,4,28])part(`M${x0},${s*30} L${x0+12},${s*58} L${x0+16},${s*28}Z`,BONE);
  part('M-48,-10 C-44,-40 -6,-46 34,-36 L52,-18 L52,18 L34,36 C-6,46 -44,40 -48,10Z',TEAL,'M-70,10 L70,8 L70,60 L-70,60Z',TEAL2,'M-32,-26 C-12,-39 12,-39 32,-31 C10,-33 -12,-30 -28,-18Z',TEAL3);
  line('M14,-40 C24,-14 24,14 14,40','#2c424b',4);if(i===0)for(const s of [-1,1])at(-34,s*18,s*(.16+br*.06),1,s,()=>part('M10,-8 C-14,-14 -40,-8 -56,10 C-34,8 -14,14 8,12Z',BONE,'M16,4 C-20,2 -40,2 -62,12 L-62,30 L16,30Z',BONE2));
  part(circ(-14,0,23),FLESH2);const c0={...p,charge:Math.max(p.charge,(p.qc&&p.qc[i])||0)};core(-16,0,13+br,c0,'#ff5a3a');if(c0.charge>.05)glow(-20,0,54*c0.charge,'#ffb23a',.9);
  cracks(f,['M30,-34 L20,-16 L34,-4 L22,14','M-4,38 L4,22 L-8,14','M44,-12 L34,4 L46,14']);if(f<.35)glow(22,-10,24+7*Math.sin(t*31),'#ff8a2a',.9)})})}
});
Object.assign(KIND,{
 hornet:{name:'협곡 말벌',k:.8,r:22,hp:20,big:0,z:2.8,cols:['#d9a53a','#3a2c26','#e8f4f6']},
 bike:{name:'주행포',k:.85,r:26,hp:58,big:0,z:2.8,cols:[SAND,SAND2,TEAL]},
 drill:{name:'굴착 벌레',k:.85,r:26,hp:62,big:0,z:2.2,cols:[TEAL,SAND,BONE]},
 weaver:{name:'실벌레',k:.85,r:25,hp:48,big:0,z:2.8,cols:['#7f9a5a',SAND2,BONE]},
 web:{name:'실뭉치',k:.9,r:16,hp:15,big:0,z:3.2,cols:['#d5e8a8','#7f9a5a']},
 rover:{name:'협곡 장갑차',k:.9,r:50,hp:420,big:1,z:1.5,cols:[SAND,SAND2,TEAL,BONE]},
 triad:{name:'삼위일체',k:.95,r:46,hp:2700,big:2,z:.95,cols:[TEAL,TEAL2,BONE,FLESH2]}});
ENEMIES.push('hornet','bike','drill','weaver','web','rover','triad');
Object.assign(FIRE,{hornet:2,bike:1.9,drill:99,weaver:99,web:99,rover:2.3,triad:3});

/* ---------- 움직임 ---------- */
/* 말벌: 앞에서 오거나, 뒤에서 앞질러 간 뒤 돌아선다 */
const hornetPath=(e,dt)=>{e.y0??=e.y;const T=L*(e.at??.72);if(e.rear&&!e.turned){e.flipX=true;e.nofire=true;e.x+=dt*(e.x<60?170:300*DF().v);if(e.x>T){e.turned=1;e.flipX=false;e.nofire=false;e.age=0;poke(e,3)}}else if(e.age<2.8)e.x+=(T-e.x)*Math.min(1,dt*2.4);else e.x-=dt*Math.min(520,(e.age-2.8)*620);
 let y=e.y0+Math.sin(e.age*3.4+(e.ph||0))*24;y=clamp(y,ceilY(e.x)+26,floorY(e.x)-26);const m=(y-e.y)/dt/150;e.y+=(y-e.y)*Math.min(1,dt*9);return clamp(m,-1,1)};
/* 주행포: 벽을 타고 달리며 쏜다 */
const bikePath=(e,dt)=>{const T=L*(e.at??.62),out=e.age>7.5;if(out)e.x+=dt*Math.min(420,(e.age-7.5)*300);else e.x+=clamp(T+Math.sin(e.age*1.3)*50-e.x,-230*dt,230*dt);const f=e.flipY?ceilY:floorY,s=e.flipY?1:-1,h=24*size(e);e.y=f(e.x)+s*h;e.rot=Math.atan2(f(e.x+16)-f(e.x-16),32);if(Math.random()<dt*14)add({k:'smoke',x:e.x+30,y:f(e.x),s:9,life:.4,vx:-90});if(e.x>L+80)e.dead=true;return 0};
/* 굴착 벌레: 벽이 갈라진 뒤 튀어나와 반대편 벽으로 파고든다 */
const drillPath=(e,dt)=>{const s=e.top?1:-1,W=1.26*DF().tele,f=e.top?ceilY:floorY;e.x-=dt*scv*.35;e.rot=s<0?Math.PI/2:-Math.PI/2;if(e.age<W){e.y=f(e.x)-s*(38+Math.sin(e.age*50)*1.5);e.shut=true;if(Math.random()<dt*50){debris(e.x+rand(-22,22),f(e.x),1,170,[SAND,SAND2],7)}if(Math.random()<dt*24)smoke(e.x+rand(-20,20),f(e.x),1,30);return 0}
 if(e.shut){e.shut=false;jolt(P.shakeBig*.25);debris(e.x,f(e.x),9,380,[SAND,SAND2,'#8a6550'],10);Snd.play('shatter',.8)}e.y+=s*dt*(330+90*DF().v);const g0=e.top?floorY(e.x):ceilY(e.x);if(s<0?e.y<g0-150:e.y>g0+150){e.dead=true}else if(!e.hit&&(s<0?e.y<g0+16:e.y>g0-16)){e.hit=1;debris(e.x,g0,7,300,[SAND,SAND2],9);jolt(P.shakeBig*.18)}return 0};
const weaverPath=(e,dt)=>{e.nofire=true;e.x-=dt*150;const y=e.by+Math.sin(e.age*2.5+(e.ph||0))*S*.21,m=(y-e.y)/dt/200;e.y=clamp(y,ceilY(e.x)+28,floorY(e.x)-28);e.spin=(e.spin??.5)-dt;if(e.spin<=0&&e.x<L-20&&e.x>L*.2){e.spin=.34;if(enemies.length<70)enemies.push(mkEnemy('web',e.x+34,e.y,{path:webPath,nofire:true}));poke(e,1.2)}return m};
const webPath=(e,dt)=>{e.nofire=true;e.x-=dt*(e.age<.3?60:118);e.y+=Math.sin(e.age*1.6+e.x*.01)*8*dt;return 0};
/* 낙석: 천장에서 먼지를 날리며 흔들린 뒤 떨어진다 */
const fallPath=(e,dt)=>{e.nofire=true;const W=1.05*DF().tele;if(e.age<W){e.x-=dt*scv*.3;e.y=ceilY(e.x)+12;e.rot=Math.sin(e.age*38)*.14*(e.age/W);if(Math.random()<dt*30)debris(e.x+rand(-20,20),ceilY(e.x)+8,1,90,[SAND,SAND2],6);if(Math.random()<dt*12)smoke(e.x+rand(-14,14),ceilY(e.x)+14,1,22);return 0}
 if(!e.fell){e.fell=1;Snd.play('shatter',.5);smoke(e.x,e.y,3,40)}e.vy=(e.vy??20)+dt*280;e.x-=dt*scv*.35;e.y+=e.vy*dt;e.rot+=(e.sp??=rand(-3,3))*dt;if(e.y>floorY(e.x)-22){if(!e.bn){e.bn=1;e.vy=-190;smoke(e.x,e.y+18,2,30)}else finish(e)}return 0};
/* 중간 보스: 바닥과 천장을 오가며 달린다 */
const roverPath=(e,dt)=>{
 e.cyc=(e.cyc||0)+dt;const J=8.5;if(e.cyc>J&&!e.leap&&!rays.some(r=>r.src===e)){e.leap=.001;Snd.play('roll')}
 if(e.leap){e.leap+=dt/.8;if(e.leap>=.5&&!e.turned){e.turned=1;e.flipY=!e.flipY}if(e.leap>=1){e.leap=0;e.turned=0;e.cyc=0;jolt(P.shakeBig*.35);smoke(e.x,e.y+(e.flipY?-50:50),8,50);Snd.play('hitbig',1,.7);poke(e,-3)}}
 const T=L*.72+Math.sin(e.age*.7)*L*.1;e.x+=(T-e.x)*Math.min(1,dt*1.3);const h=46*KIND.rover.k*size(e)*(e.scale||1),a=floorY(e.x)-h,b=ceilY(e.x)+h,top=e.flipY?1:0;let u=top;if(e.leap){const v=e.leap;u=e.turned?(top?v:1-v):(top?1-v:v);u=u*u*(3-2*u)}e.y=lerp(a,b,u);e.rot=e.leap?Math.sin(e.leap*Math.PI)*.35*(e.flipY?-1:1):0;
 if(e.burst>0){e.bt=(e.bt||0)-dt;if(e.bt<=0){e.bt=.085;e.burst--;const q=e.burst/14,d=e.flipY?-1:1,z=zz(e);foe(e.x-30*z,e.y-28*d*z,Math.PI+d*(.1+q*.75),230);e.pose.fire=.7;Snd.play('missile',.35)}}
 const jr=rays.find(r=>r.src===e);e.pose.jaw=jr?Math.min(1,jr.t/jr.t0):Math.max(0,(e.pose.jaw||0)-dt*4);e.pose.mis=Math.max(0,(e.pose.mis||0)-dt);return 0};
const mkRover=()=>{const h=1750*P.midHp*DF().boss;return mkEnemy('rover',L+170,S*.7,{mid:true,name:'협곡 장갑차',scale:1.55,hp:h,max:h,base:1750,path:roverPath,wait:2.1})};
Object.assign(SELF,{hornet:hornetPath,bike:bikePath,drill:drillPath,weaver:weaverPath,web:webPath,rover:roverPath});
function attack4(e,a,n,fan){
 const z=zz(e);
 if(e.id==='hornet')foe(e.x-20,e.y,a,215);
 if(e.id==='bike'){const h=(artOn('bike')?24:14)*(e.flipY?-1:1);fan(e.x+Math.cos(a)*36*z,e.y-h*z+Math.sin(a)*36*z,n(2),.13,200)}
 if(e.id!=='rover')return;const d=e.flipY?-1:1,m=e.n++%4,x=e.x-22*z,y=e.y-(artOn('rover')?33:28)*d*z;
 if(m===0)fan(x-40*z,y,n(5),.17,200);else if(m===1)e.burst=n(14);
 else if(m===2){e.pose.mis=.5;for(let i=0;i<3;i++)enemies.push(mkEnemy('misl',e.x+(24+i*13)*z,e.y-44*d*z,{h:-d*Math.PI*(.5+i*.07),path:mislPath}));Snd.play('roll')}
 else addRay(e,{ox:-74*z,oy:(artOn('rover')?9:-4)*d*z,w:38,t0:.95,dur:.85})}

/* ---------- 보스: 삼위일체 ---------- */
const triMax=e=>e.max/3,triAlive=e=>e.pose.q.filter(q=>q[3]>0).length;
function triPose(e,dt){// 세 부분의 자리. k=0 합체, k=1 분리
 const p=e.pose;p.sk=zz(e);p.qc??=[0,0,0];p.qc=p.qc.map(v=>Math.max(0,v-dt*2.5));if(!p.q)p.q=[[-92,0,0,1,0],[0,0,0,1,0],[92,0,0,1,0]];if(!battle()){p.join=1;return}
 for(const r of rays)if(r.src===e&&r.part!==undefined)p.qc[r.part]=Math.max(p.qc[r.part],Math.min(1,r.t/r.t0));p.join=1-(e.k||0)}
const triAct=(e,dt)=>{
 const p=e.pose,q=p.q,z=S/545,al=triAlive(e),lone=al===1,D=DF();e.in=Math.min(1,(e.in||0)+dt/1.6);
 e.ct=(e.ct||0)+dt;const C=lone?1e9:13.4,u=e.ct,split=!e.hush&&(lone||u>3.6&&u<10.6),was=e.k||0;e.k=clamp(was+(split?dt/.9:-dt/.9),0,1);
 if(split&&was===0){for(const s of q)if(s[3]>0)ring(e.x+s[0],e.y+s[1],150,{c:'#ffd38a'});jolt(P.shakeBig*.4);Snd.play('slash')}
 if(!split&&was>0&&e.k===0){jolt(P.shakeBig*.5);Snd.play('hitbig',1.2,.7,true);flash=Math.max(flash,P.flash*.2)}
 p.open=split?1:0;const k=e.k*e.k*(3-2*e.k);e.oa=(e.oa||0)+dt*(al===3?.62:al===2?.72:.8)*k;
 const jx=L*.74+(1-outCubic(e.in))*L*.6,jy=S/2+Math.sin(e.age*1.1)*S*.17,W=[];let n=0;
 q.forEach((s,i)=>{const o=s[3]>0?n++:0,a=e.oa+Math.PI*.05+i*TAU/3,ox=L*.55+Math.cos(a)*L*.33,oy=S/2+Math.sin(a)*S*.27;const X=lerp(jx+(o-(al-1)/2)*(artOn('triad')?104:96)*z,ox,k),Y=lerp(jy+Math.sin(e.age*1.1-o*.35)*6,oy,k);W.push([X,Y]);
  const face=player?Math.atan2(player.y-Y,player.x-X):Math.PI,t=k>.5?Math.atan2(Math.sin(face-Math.PI),Math.cos(face-Math.PI)):0;s[2]+=Math.atan2(Math.sin(t-s[2]),Math.cos(t-s[2]))*Math.min(1,dt*3.5)});
 const A=W.filter((_,i)=>q[i][3]>0);if(!A.length)return 0;e.x=A.reduce((s,v)=>s+v[0],0)/A.length;e.y=A.reduce((s,v)=>s+v[1],0)/A.length;q.forEach((s,i)=>{if(s[3]>0){s[0]=W[i][0]-e.x;s[1]=W[i][1]-e.y}});
 if(G.peace||e.in<1)return 0;
 const at0=(t,f)=>{if(u>=t&&u-dt<t)f()},cnt0=v=>Math.max(1,Math.round(v*dens())),aim=(x,y)=>Math.atan2((player?.y??y)-y,(player?.x??0)-x),muz=i=>{const [X,Y]=W[i],a=s2(q[i][2]);return [X+Math.cos(a)*46*z,Y+Math.sin(a)*46*z]},s2=r=>r+Math.PI;
 const fan=(i,v,w,sp,kd)=>{const [x,y]=muz(i),a=aim(x,y),m=cnt0(v);for(let j=0;j<m;j++)foe(x,y,a+(j-(m-1)/2)*w,sp,kd);star(x,y,46,{c:'#ffd38a'});p.qc[i]=1;Snd.play('missile',.7)};
 const L1=[0,1,2].filter(i=>q[i][3]>0),head=L1[0];
 if(!split){// 합체: 맨 앞만 약점이 드러난다
  at0(.7,()=>fan(head,5,.17,200));at0(1.5,()=>addRay(e,{part:head,w:46*z,t0:.9,dur:.9}));at0(11.9,()=>fan(head,7,.2,180));at0(12.7,()=>fan(head,3,.28,160,'big'))}
 else if(e.k>.9){// 분리: 차례로 쏜다
  e.sh=(e.sh??.4)-dt*D.w;if(e.sh<=0){e.sh=al===3?1:al===2?.95:.8;const i=L1[(e.si=(e.si||0)+1)%L1.length],m=(e.sk=(e.sk||0)+1)%4;
   if(m===3){const [x,y]=muz(i),c=cnt0(10);for(let j=0;j<c;j++)foe(x,y,j*TAU/c+e.age,140);p.qc[i]=1;Snd.play('missile')}
   else if(m===2&&al<3){if(lone)addRay(e,{part:i,w:34*z,t0:.85,dur:.6});else{const [x,y]=muz(i);enemies.push(mkEnemy('misl',x,y,{h:aim(x,y)+.7,path:mislPath}));p.qc[i]=1}}
   else fan(i,3,.16,195)}}
 if(u>C)e.ct=0;return 0};
/* 맞은 자리에서 가장 가까운 부분의 체력을 깎는다. 합체 중에는 맨 앞만 통한다 */
function triGuard(e,d,x,y,heavy){
 const p=e.pose,q=p.q,L1=[0,1,2].filter(i=>q[i][3]>0),m=triMax(e);if(!L1.length)return 0;
 const hurt=(i,v)=>{const s=q[i],r=Math.min(v,s[3]*m);s[3]-=v/m;if(s[3]<=1e-4){s[3]=0;if(L1.length>1&&q.some(o=>o[3]>0))triBreak(e,i)}return r};
 if(x===e.x&&y===e.y){let r=0;for(const i of L1)r+=hurt(i,d/L1.length);return q.some(s=>s[3]>0)?Math.min(r,e.hp-1e-3):e.hp+1}
 let b=L1[0],bd=1e18;for(const i of L1){const v=(e.x+q[i][0]-x)**2+(e.y+q[i][1]-y)**2;if(v<bd){bd=v;b=i}}
 if((e.k||0)<.5&&b!==L1[0]){if((e.ping||0)<time){e.ping=time+.07;star(x,y,22,{c:'#dfe9ee'});sparks(x,y,2,240,'#dfe9ee',Math.PI,1.8);Snd.play('hit',.45)}return 0}
 const r=hurt(b,d*(heavy?1.15:1));return q.some(s=>s[3]>0)?Math.min(r,e.hp-1e-3):e.hp+1}
function triBreak(e,i){const s=e.pose.q[i],x=e.x+s[0],y=e.y+s[1];boom(x,y,190);debris(x,y,26,520,KIND.triad.cols,14);ring(x,y,480,{w:15,life:.6,c:'#ffb35a'});smoke(x,y,10,80,.08);halt(P.stopBig);jolt(P.shakeBig);punch=Math.max(punch,P.zoom);slow=Math.max(slow,P.slowBig);Snd.play('killbig');rays=rays.filter(r=>r.src!==e||r.part!==i);ST.score+=Math.round(8000*DF().score/10)*10;const l=triAlive(e);say(l===1?'마지막 하나!':'하나 격파!','#ffc83d',1.5);if(!l)return;if(l===1)e.ct=3.7}
const mkTriad=()=>{const h=KIND.triad.hp*P.bossHp*DF().boss,e=mkEnemy('triad',L*1.34,S/2,{boss:true,giant:true,name:KIND.triad.name,nofire:true,hp:h,max:h,path:triAct});e.pose.q=[[-92,0,0,1,0],[0,0,0,1,0],[92,0,0,1,0]];return e};

/* ---------- 구간 (거리 260이 약 1초) ---------- */
Object.assign(DO,{
 hornets:o=>{const w=o.rear?DF().tele:0;if(w)MS.warn={t:.5+w,y:o.y};for(let i=0;i<o.n;i++)queue.push({t:.01+w+i*.16,f:()=>mkEnemy('hornet',o.rear?-50:X0(),S*o.y,{y0:S*(o.y+(i-(o.n-1)/2)*.075),rear:!!o.rear,at:(o.at??.74)-(i%2)*.07,path:hornetPath,ph:i*.6,wait:rand(.6,1.5)})})},
 bike:o=>enemies.push(mkEnemy('bike',o.front?X0():-50,S*.8,{flipY:!!o.top,at:o.at,path:bikePath,wait:1.2})),
 drill:o=>later(o.n||1,o.gap??.55,i=>mkEnemy('drill',L*Math.max(.56,(o.x??.8)-i*(o.dx??.13)),S,{top:o.alt?i%2===1:!!o.top,path:drillPath,nofire:true})),
 weaver:o=>later(o.n,.8,i=>mkEnemy('weaver',X0(),S*(o.y??.5),{by:S*(o.y??.5),ph:i*2.1,path:weaverPath})),
 fall:o=>later(Math.max(2,Math.round(o.n*DF().n)),o.gap??.4,i=>mkEnemy('rock',L*(.45+.55*hash(i*3+MS.i)),-20,{path:fallPath,scale:gr(.8,1.3)*.98})),
 gate:o=>{MS.gates.push({d:MS.d+L+70,w:84,y:o.y??.5,gap:(o.gap??205)*S/545/Math.pow(DF().v,.5),osc:o.osc??.13,sp:o.sp??1.15,ph:o.ph??0})},
 ava:o=>{MS.ava={x:-220,t:0,end:o.end};say('협곡이 무너진다! 앞으로!','#ff7a6a',2.4);Snd.play('siren');jolt(P.shakeBig*.7)},
 gun:o=>enemies.push(mkEnemy('turret',X0(),0,{path:wallPath,flipY:!!o.top,wait:.8}))
});
const ROUTE4=[
 // ① 진입: 곧 천장이 걷히고 언덕 위를 난다
 [60,'vee',{y:.5,n:5}],[280,'hornets',{y:.35,n:5}],[600,'stair',{y:.7,dir:-1,n:6}],[860,'cross',{n:8}],[1150,'hornets',{y:.65,n:5}],[1400,'circle',{y:.4,n:6}],[1500,'pod',{item:'red',y:.5}],[1650,'gun',{}],[1900,'bike',{at:.66}],[2050,'swoop',{n:6}],
 [2300,'hornets',{y:.35,n:4,rear:1}],[2580,'snake',{y:.35,n:8}],[2780,'swoop',{n:7,x:.76}],[2900,'pod',{item:'speed',y:.45}],[3020,'vee',{y:.4,n:7}],[3200,'gun',{}],[3450,'gun',{top:1}],[3550,'wave',{y:.5,n:6}],[3800,'circle',{y:.45,n:7}],[4000,'bike',{top:1,at:.7}],
 // ② 굽이치는 절벽과 굴착 벌레, 첫 갈림길
 [4200,'check',{}],[4230,'pod',{item:'red',y:.5}],[4330,'cross',{n:8}],[4500,'drill',{x:.8}],[4800,'gun',{}],[4900,'stair',{y:.35,dir:1,n:6}],[5100,'pod',{item:'blue',y:.5}],[5200,'vee',{y:.5,n:5}],[5400,'drill',{x:.8,n:2,alt:1}],[5680,'snake',{y:.5,n:8}],[5900,'hornets',{y:.45,n:5}],
 [6150,'circle',{y:.5,n:7}],[6300,'gun',{top:1}],[6500,'wave',{y:.5,n:6}],[6700,'gun',{}],[6880,'vee',{y:.25,n:5,s:20}],[7000,'pod',{item:'missile',y:.25}],[7180,'stair',{y:.78,dir:0,n:6}],[7300,'gun',{}],[7500,'vee',{y:.2,n:5,s:20}],[7650,'hornets',{y:.75,n:3}],[7950,'stair',{y:.2,dir:0,n:6}],
 [8200,'cross',{n:8}],[8400,'drill',{x:.88,n:3,alt:1,gap:.7}],[8800,'snake',{y:.5,n:8}],
 // ③ 바닥 없는 골짜기: 아래에서 솟구치고 실벌레가 길을 막는다
 [9100,'swoop',{n:6,low:1}],[9300,'vee',{y:.4,n:7}],[9500,'check',{}],[9540,'pod',{item:'red',y:.5}],[9620,'gun',{top:1}],[9900,'weaver',{n:2,y:.5}],[10250,'swoop',{n:6,low:1}],[10480,'stair',{y:.35,dir:1,n:7}],[10700,'gun',{top:1}],[10900,'weaver',{n:2,y:.45}],[11150,'circle',{y:.55,n:7}],
 [11300,'pod',{item:'bit',y:.55}],[11450,'swoop',{n:7,low:1,x:.76}],[11700,'hornets',{y:.5,n:4,rear:1}],[12000,'weaver',{n:2,y:.5}],[12280,'cross',{n:8}],[12560,'vee',{y:.5,n:7}],[12700,'pod',{item:'hp',y:.5}],[12880,'wave',{y:.5,n:6}],
 // ④ 압착문
 [13200,'check',{}],[13230,'pod',{item:'red',y:.5}],[13500,'gate',{y:.5,osc:.08}],[13700,'vee',{y:.5,n:5,s:20}],[14100,'gate',{y:.42,osc:.12,ph:1}],[14280,'stair',{y:.5,dir:0,n:5}],[14500,'gate',{y:.58,osc:.12,ph:2.4}],[14700,'hornets',{y:.5,n:3}],[14950,'vee',{y:.5,n:5,s:20}],
 [15100,'gate',{y:.5,osc:.15,ph:.5}],[15280,'stair',{y:.5,dir:0,n:5}],[15450,'gate',{y:.5,osc:.15,ph:1.6}],[15630,'vee',{y:.5,n:5,s:20}],[15800,'gate',{y:.5,osc:.15,ph:2.7}],[16000,'pod',{item:'blue',y:.5}],[16080,'cross',{n:8}],[16300,'fall',{n:5}],[16520,'snake',{y:.5,n:8}],[16780,'circle',{y:.5,n:7}],[17000,'hornets',{y:.4,n:4}],
 // ⑤ 중간 보스
 [17600,'mid',{}],[17640,'check',{}],[17680,'pod',{item:'red',y:.5}],[17720,'vee',{y:.5,n:7}],[17950,'stair',{y:.35,dir:1,n:7}],[18000,'pod',{item:'yellow',y:.4}],[18200,'pod',{item:'missile',y:.55}],[18260,'cross',{n:8}],[18500,'hornets',{y:.5,n:5}],[18800,'circle',{y:.5,n:7}],
 // ⑥ 산사태에서 달아나기
 [19100,'ava',{end:24300}],[19500,'snake',{y:.5,n:8}],[19850,'vee',{y:.5,n:5}],[20100,'wave',{y:.5,n:6}],[20400,'drill',{x:.85}],[20700,'circle',{y:.5,n:6}],[21000,'gun',{top:1}],[21300,'stair',{y:.5,dir:0,n:6}],[21600,'drill',{x:.85,top:1}],[21900,'vee',{y:.5,n:5}],[22200,'gun',{}],
 [22420,'cross',{n:8}],[22700,'pod',{item:'bit',y:.5}],[22900,'snake',{y:.5,n:8}],[23200,'drill',{x:.88,n:2,alt:1,gap:.7}],[23550,'wave',{y:.5,n:6}],[23900,'vee',{y:.5,n:7}],[24250,'hornets',{y:.5,n:5}],[24600,'pod',{item:'hp',y:.5}],[24660,'stair',{y:.62,dir:-1,n:7}],
 // ⑦ 하늘이 열린 갈림길, 앞뒤 협공
 [24900,'check',{}],[24940,'pod',{item:'red',y:.5}],[25000,'swoop',{n:6}],[25300,'hornets',{y:.25,n:4,rear:1}],[25550,'vee',{y:.22,n:5,s:20}],[25800,'gun',{}],[26000,'bike',{at:.7}],[26200,'swoop',{n:6,x:.76,h:.3}],[26400,'pod',{item:'speed',y:.75}],[26600,'stair',{y:.78,dir:0,n:6}],[26950,'vee',{y:.2,n:5,s:20}],
 [27250,'stair',{y:.22,dir:0,n:6}],[27500,'hornets',{y:.72,n:4,rear:1}],[27780,'vee',{y:.78,n:5,s:20}],[28000,'bike',{top:1,at:.68}],[28100,'gun',{}],[28380,'stair',{y:.22,dir:0,n:6}],[28650,'vee',{y:.78,n:5,s:20}],[28900,'weaver',{n:2,y:.5}],[29220,'snake',{y:.5,n:8}],[29500,'gate',{y:.5,osc:.1}],
 [29680,'vee',{y:.5,n:5,s:20}],[29900,'gate',{y:.5,osc:.1,ph:2}],[30060,'stair',{y:.5,dir:0,n:5}],[30200,'drill',{x:.86,n:3,alt:1,gap:.65}],[30600,'circle',{y:.5,n:7}],[30880,'cross',{n:8}],[31100,'swoop',{n:7}],
 // ⑧ 보스
 [31300,'check',{}],[31330,'pod',{item:'red',y:.5}],[31440,'vee',{y:.4,n:7}],[31700,'pod',{item:'blue',y:.4}],[31740,'snake',{y:.35,n:8}],[31950,'swoop',{n:6,x:.7}],[32150,'hornets',{y:.5,n:6}],[32400,'circle',{y:.5,n:7}],[32500,'pod',{item:'red',y:.6}],[32650,'cross',{n:8}],[33300,'boss',{}]];
const LAND4=[[0,40,50],[2000,40,50],[2500,-40,90],[3100,-40,150],[3700,-40,70],[3900,-40,80],[4250,90,85],[4700,130,60],[5500,50,135],[6300,115,105],[7000,50,55],[8600,50,55],[9100,110,110],[9750,60,-40],[10400,130,-40],[11100,70,-40],[11700,140,-40],[12300,50,-40],[12900,50,55],[13300,40,50],
 [17000,40,50],[17400,36,46],[18700,36,46],[19300,60,60],[20300,140,55],[21300,55,150],[22300,140,80],[23300,65,140],[24200,100,100],[24900,44,50],[25400,-40,60],[27600,-40,60],[28000,44,50],[28900,44,50],[29500,50,60],[30300,110,110],[31100,50,60],[31500,-40,110],[32100,-40,60],[32500,-40,60],[32900,34,44],[99999,34,44]];
MISSIONS.push({route:ROUTE4,land:LAND4,isles:[[7700,9000,.5,46],[26000,27300,.5,48],[28000,29100,.52,44]],title:'고속 협곡',end:33300,marks:[17600,33300],par:215,music:['stage4','boss4'],mid:mkRover,boss:mkTriad,
 jumps:[['갈림길',6900,2],['바닥 없는 골짜기',9050,2],['압착문',13250,2],['중간 보스',17600,2],['산사태',19000,2],['앞뒤 협공',24900,2],['보스',33300,3]]});
