'use strict';
/* 게임 좌표: x=앞(진행 방향, 0~854), y=옆(0~480). 종스크롤은 세계를 통째로 돌려 그리므로 규칙은 하나만 둔다. */
/* LW, SH는 화면 기준 크기. L, S는 카메라 배율에 따라 달라지는 전장 크기 */
const LW=854,SH=480;let L=LW,S=SH;const cv=document.getElementById('cv'),ctx=cv.getContext('2d');
const G={mode:'battle',vert:false,who:'plane',subj:'plane',target:null,waves:true,auto:true,autofire:true,immortal:false,endless:true,freeBomb:false,peace:false,showHit:false,speed:1,repeat:true};
let P=window.PARAM={...REC};
let time=0,scroll=0,stop=0,slow=0,flash=0,shake=0,shA=0,cam=1,punch=0,red=0,hits=0,kills=0;
let player=null,pod=null,enemies=[],shots=[],bullets=[],parts=[],cut=null,beam=null,siren=null,queue=[],spawnT=.8,waveN=0,respawnT=0;
const keys=new Set(),drag={on:false,x:0,y:0},hold={mx:0,my:0,weave:false};
let view={act:'idle',t:0,n:0};
const live=o=>!o.dead,jolt=v=>shake=Math.min(34,Math.max(shake,v)),halt=m=>{// 작은 멈칫은 1초에 0.12초까지만. 연달아 터뜨려도 화면이 끊겨 보이지 않는다
 if(m<P.stopBig*.6){if(stopSum>.12||!(m>0))return;stopSum+=Math.max(0,m/1000-stop)}stop=Math.max(stop,m/1000)};let stopSum=0;
const isPl=id=>PLAYERS.includes(id),fallDir=()=>G.vert?[-1,0]:[0,1];

/* ---------- 배우(기체·캐릭터·적) 공통 ---------- */
const actor=(id,x,y,o={})=>({id,x,y,pose:POSE(),lxv:0,lyv:0,sq:0,sqv:0,rot:0,kx:0,ky:0,jit:0,fl:0,alpha:1,...o});
function secondary(a,dt,mx,my){
 const p=a.pose,e=1-Math.exp(-dt*P.ease);p.t+=dt;p.mx+=(mx-p.mx)*e;p.my+=(my-p.my)*e;
 // 늦게 따라오다 살짝 지나치는 용수철
 a.lxv+=((mx-p.lx)*75-a.lxv*7)*dt;a.lyv+=((my-p.ly)*75-a.lyv*7)*dt;p.lx+=a.lxv*dt;p.ly+=a.lyv*dt;
 a.sqv+=(-a.sq*420-a.sqv*15)*dt;a.sq+=a.sqv*dt;
 a.kx*=Math.exp(-dt*12);a.ky*=Math.exp(-dt*12);a.jit=Math.max(0,a.jit-dt);a.fl=Math.max(0,a.fl-dt);
 p.fire*=Math.exp(-dt*16);if(p.fire<.02)p.fire=0}
const poke=(a,v)=>a.sqv+=v*P.stretch;
function drawActor(c,a,opt={}){
 const p=a.pose,pl=isPl(a.id),j=a.jit>0?P.jitter*Math.min(1,a.jit*12):0,sx=p.lx,sy=p.ly;
 p.lx*=P.soft;p.ly*=P.soft;p.flame=P.flame*(a.noflame?0:1);p.top=G.vert&&pl;
 const bob=a.id==='turret'?0:Math.sin(p.t*2.6*P.bobSpd)*P.bob*(pl?1:.6),st=clamp(a.sq+(pl?p.mx*.05*P.stretch:0),-.35,.35),[fx0,fy0]=G.vert?[bob*.4,bob*.6]:[0,bob];
 c.save();c.translate(a.x+a.kx+fx0+rand(-j,j),a.y+a.ky+fy0+rand(-j,j));if(a.rot)c.rotate(a.rot);c.scale((1+st)*(a.flipX?-1:1),(1-st)*(a.flipY?-1:1));const ax=p.aimx,ay=p.aimy;if(a.flipX)p.aimx=-ax;if(a.flipY)p.aimy=-ay;c.globalAlpha*=a.alpha*(opt.alpha??1);
 drawRig(c,a.id,p,(a.scale||1)*size(a),{rim:opt.rim??0,fl:Math.max(opt.fl||0,a.fl>0?P.hitFlash*(KIND[a.id].big>=1&&!a.hv?.17:1):0),flc:opt.flc});
 c.restore();p.lx=sx;p.ly=sy;p.aimx=ax;p.aimy=ay}

/* ---------- 입자 ---------- */
const add=o=>{if(parts.length<1100)parts.push({t:0,vx:0,vy:0,drag:0,rot:0,spin:0,gx:0,gy:0,delay:0,...o})};
const cnt=n=>Math.floor(n)+(Math.random()<n%1?1:0);
function sparks(x,y,n,v,c,dir=null,sp=TAU){n=cnt(n);for(let i=0;i<n;i++){const a=dir===null?rand(0,TAU):dir+rand(-sp,sp)/2,s=rand(.3,1)*v;add({k:'spark',x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,drag:4.5,w:rand(1.5,3.6),life:rand(.15,.42),c})}}
function smoke(x,y,n,s,delay=0){n=cnt(n*P.smoke);for(let i=0;i<n;i++){const a=rand(0,TAU),d=rand(0,.6)*s;add({k:'smoke',x:x+Math.cos(a)*d,y:y+Math.sin(a)*d,vx:Math.cos(a)*s*.5-40,vy:Math.sin(a)*s*.5,drag:2.4,s:s*rand(.28,.55),life:rand(.5,1),delay:delay+rand(0,.12)})}}
function debris(x,y,n,v,cols,size=9){
 n=cnt(n*P.debris);const [gx,gy]=fallDir();
 for(let i=0;i<n;i++){const a=rand(0,TAU),s=rand(.25,1)*v,m=3+(Math.random()*3|0),r=size*rand(.5,1.25),pts=[];
  for(let k=0;k<m;k++){const b=(k+rand(-.25,.25))/m*TAU;pts.push([Math.cos(b)*r*rand(.6,1.2),Math.sin(b)*r*rand(.45,.9)])}
  add({k:'shard',x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,gx:gx*P.gravity,gy:gy*P.gravity,drag:.7,rot:a,spin:rand(-14,14),life:rand(.6,1.3),size:r,n:Math.random()*12|0,pts:poly(pts),c:cols[i%cols.length]})}}
/* 만화식 폭발: 둥근 덩어리들이 흰색 → 노랑 → 주황 → 연기로 식는다 */
function boom(x,y,s,o={}){
 s*=P.boomSize;const n=s>220?20:s>120?13:s>60?8:6,z=s>220?.72:s>120?.88:1,b=[];
 for(let i=0;i<n;i++){const a=i/n*TAU+rand(-.3,.3),d=i%3?rand(.22,.42):rand(.05,.2);b.push([Math.cos(a)*d,Math.sin(a)*d,rand(.2,.34)*z,rand(0,.2)])}
 add({k:'boom',x,y,s,b,life:o.life||clamp(.34+s/700,.34,.85)*(fxArt()?1.3:1),delay:o.delay||0,vx:-20})}
const ring=(x,y,s,o={})=>{if(P.ring>0)add({k:'ring',x,y,s:s*P.ring,life:.35,w:6,c:'#ffffff',...o})};
const star=(x,y,s,o={})=>add({k:'star',x,y,s,life:.09,rot:rand(0,TAU),c:'#fff3b0',...o});

/* ---------- 때리기 · 격추 ---------- */
const OPENB=new Set(['mother','nest','citadel','triad','nucleus']);
const zz=e=>size(e)*(e.scale||1)*KIND[e.id].k;
let targets=e=>{if(e.id==='nucleus')return nucTargets(e);if(e.pose.seg&&(e.id==='aorta'||e.id==='tendril')){const z=zz(e),n=e.pose.seg.length,[a,b,c]=e.id==='aorta'?[30,22,11]:[16,11,7];return [[e.x,e.y,a*z],...e.pose.seg.map(([x,y],i)=>[e.x+x,e.y+y,lerp(b,c,i/n)*z])]}const k=size(e)*(e.id==='mother'?1:e.scale||1);if(e.id==='nest'){const z=zz(e);return (artOn('nest')?NESTHIT:[[0,0,32],[165,125,146],[120,276,62],[140,-46,58]]).map(([x,y,r])=>[e.x+x*z,e.y+y*z,r*z])}if(e.id==='car'&&e.pose.lead&&artOn('car')){const z=zz(e),c=Math.cos(e.rot),s=Math.sin(e.rot);return [0,-44,-80].map((d,i)=>[e.x+c*d*z,e.y+s*d*z,[26,22,16][i]*z])}if(e.id==='rover'&&artOn('rover')){const z=zz(e),d=e.flipY?-1:1;return ROVHIT.map(([x,y,r])=>[e.x+x*z,e.y+y*d*z,r*z])}if(e.id==='triad'&&e.pose.q){const z=zz(e);return e.pose.q.filter(q=>q[3]>0).map(q=>[e.x+q[0],e.y+q[1],40*z])}if(e.id==='citadel'){const z=zz(e);return (artOn('citadel')?CITHIT:[[0,0,30],[92,-52,84],[96,66,72],[-6,-96,24],[-6,66,24],[250,20,90]]).map(([x,y,r])=>[e.x+x*z,e.y+y*z,r*z])}return e.id==='mother'?[[0,0,30],[60,0,74],[30,-134,52],[-30,-126,26],[70,120,56],[190,0,150]].map(([x,y,r])=>[e.x+x*.92*k,e.y+y*.92*k,r*.92*k]):e.id==='worm'?[[e.x,e.y,20*k],...[1,2,3,4,5,6,7].map(i=>[e.x+i*18*k,e.y+.86*k*e.pose.wamp*(Math.sin(e.pose.wph-i*.62)-Math.sin(e.pose.wph)),14*k])]:[[e.x,e.y,KIND[e.id].r*k]]};
const touch=(e,x,y,r)=>targets(e).some(([a,b,c])=>(a-x)**2+(b-y)**2<(c+r)**2);
function damage(e,d,x,y,heavy=0){
 if(!(d>0)||e.shut||e.dead||e.dying||e.falling)return;
 if(e.gens&&bxShield(e,x,y))return;if(e.core&&(heavy>=1||beam||well||cut))d=e.hp;
 if((OPENB.has(e.id)||GUARD[e.id])&&battle()&&!(d=(GUARD[e.id]||(e.id==='triad'?triGuard:motherGuard))(e,d,x,y,heavy)))return;
 const role=bossRole(e);if(role&&battle())d*=1-P[role+'Def'];
 const big=KIND[e.id].big,lg=big>=1;hits++;
 if(heavy||e.fl<=0)e.hv=heavy>0;e.fl=Math.max(e.fl,P.flashMs/1000*(heavy?1.6:1));e.jit=Math.max(e.jit,.09+heavy*.1);
 e.kx=Math.min(P.knock*3,e.kx+P.knock*(lg?.25:.7)*(1+heavy*2));poke(e,(lg?-.5:-1.5)*(1+heavy));e.lxv+=(1+heavy*4)*(lg?.3:1);
 if(P.hitSize>0)star(x,y,(big?30:24)*P.hitSize*(1+heavy*1.3));
 sparks(x,y,(2+heavy*9)*P.sparks,260+heavy*260,heavy?'#8ffff0':'#ffe08a',Math.PI,2);
 if(P.dmgNum)add({k:'num',x:x+rand(-8,8),y:y-10,vx:G.vert?60:rand(-15,15),vy:G.vert?0:-70,drag:2,life:.6,txt:Math.round(d),s:heavy?26:15});
 if(heavy){halt(P.chStop*heavy);jolt(P.chShake*heavy)}else{halt(P.stopHit);jolt(P.shakeHit)}
 if(heavy)Snd.play('hitbig',1.35,.8,true);else Snd.play('hit',1,big?.72:1);
 if(!G.immortal||e.boss||e.mid){hitScore(e,Math.min(d,e.hp),x,y);e.hp-=d;e.pose.hp=clamp(e.hp/e.max,0,1)}
 if((e.boss||e.mid)&&ST.combo)ST.comboT=Math.max(ST.comboT,1);// 보스를 때리는 동안은 콤보가 이어진다
 if(e.hp<=0)kill(e)}
function kill(e){
 if(e.dead||e.dying||e.falling)return;
 const K=KIND[e.id],big=K.big;kills++;gain(e);revenge(e);e.hp=0;e.pose.hp=0;e.pose.charge=0;
 let st=P.deathStyle;if(st==='auto')st=e.id==='drone'||e.id==='turret'?'shatter':e.id==='gunner'?'fall':'boom';
 if(big>=1&&st!=='shatter'){e.dying=OPENB.has(e.id)?3:big>=2?1.7:.75;e.next=0;halt(P.stopBig*(big>=2?1.5:.7));slow=Math.max(slow,P.slowBig*big);jolt(P.shakeBig*.5);Snd.play('kill');return}
 if(e.lead)trainBreak(e);
 if(st==='fall'&&big<1){e.falling=.001;e.vf=-90;e.rotv=rand(3,6)*(Math.random()<.5?-1:1);halt(P.stopKill);boom(e.x,e.y,rad(e)*1.6);debris(e.x,e.y,4,240,K.cols);Snd.play('fall');Snd.play('kill',.7);return}
 finish(e,st)}
function finish(e,st='boom'){
 const K=KIND[e.id],b=K.big,r=rad(e),lg=b>=1;e.dead=true;if(e.id==='rock'&&e.hp<=0)rockSplit(e);if(e.id==='leuko'&&e.hp<=0&&battle())leukoSplit(e);if(e.id==='cell'&&e.hp<=0)cellPop(e);const pts=e.id==='worm'||e.pose.seg?targets(e):null;
 if(pts)pts.forEach(([x,y],i)=>{boom(x,y,62,{delay:i*.055});debris(x,y,2.5,230,K.cols,8)});
 if(st==='shatter'){boom(e.x,e.y,r*1.7);star(e.x,e.y,r*3.4,{life:.13});debris(e.x,e.y,lg?46:14,lg?520:380,K.cols,lg?16:9);Snd.play('shatter')}
 else{if(!pts&&!e.fin)boom(e.x,e.y,r*(lg?4.2:3.1));debris(e.x,e.y,lg?34:7,lg?520:310,K.cols,lg?15:8)}
 sparks(e.x,e.y,(lg?46:12)*P.sparks,lg?760:430,'#ffd06a');smoke(e.x,e.y,lg?14:4,r*1.5,.08);
 ring(e.x,e.y,r*(lg?9:4.6),{life:lg?.6:.32,w:lg?16:7});if(lg)ring(e.x,e.y,r*6,{life:.7,delay:.1,c:'#ffb35a',w:10});
 if(lg){halt(P.stopBig);jolt(P.shakeBig*(b>=2?1.4:1));flash=Math.max(flash,P.flash*(b>=2?1:.5));punch=P.zoom*(b>=2?1.6:1);slow=Math.max(slow,P.slowBig);Snd.play(b>=2?'bosskill':'killbig')}
 else{halt(P.stopKill*(b?1.5:1));jolt(P.shakeKill*(b?1.6:1));punch=Math.max(punch,P.zoom*.12);Snd.play('kill',1,1+Math.min(ST.combo,20)*.012)}
 for(const s of bullets)if((s.x-e.x)**2+(s.y-e.y)**2<(r*2.2)**2)s.dead=true}
const nose=()=>{const k=size(player),d=P.look==='dark';if(G.who==='pilot'&&pilotOn())return [player.x+62*k,player.y+(G.vert&&sprReady('pilotTop')?4.3:-3)*k];const pl=G.who==='plane',[x,y]=d?(pl?[60,2]:G.vert?[52,3]:[62,-3]):pl||G.vert?[54,2]:[44,6];return [player.x+x*k,player.y+y*k]};
function hurtPlayer(force){
 const p=player;if(!p||p.dying||(!force&&invul(p)))return;
 p.inv=P.invTime;p.hurt=P.hurtTime;p.kx-=P.hurtKnock;p.spinH=P.hurtSpin*DEG;p.fl=.09;p.jit=.25;p.charge=0;p.chHold=0;poke(p,-4);p.lxv-=9;p.lyv+=rand(-6,6);
 halt(P.stopHurt);jolt(P.shakeHurt);red=P.redEdge;slow=Math.max(slow,P.hurtSlow);
 star(p.x+10,p.y,80,{life:.16,c:'#ffb0b0'});ring(p.x,p.y,170,{c:'#ff5a6a',w:9});sparks(p.x,p.y,18*P.sparks,430,'#ff8a8a');
 if(G.who==='plane')debris(p.x,p.y,4,260,['#f3f6fa','#e8413c'],6);
 if(P.clearR>0)for(const b of bullets)if((b.x-p.x)**2+(b.y-p.y)**2<P.clearR**2){b.dead=true;star(b.x,b.y,18,{life:.14})}
 Snd.play('hurt')}
function killPlayer(){
 const p=player;if(!p||p.dying||bossDown())return;cut=null;p.pend=0;p.dying=.001;p.vf=-120;p.charge=0;p.chHold=0;beam=null;
 halt(P.stopHurt*1.4);jolt(P.shakeBig);red=P.redEdge;slow=Math.max(slow,P.slowBig*1.4);p.fl=.12;boom(p.x,p.y,70);sparks(p.x,p.y,26*P.sparks,520,'#ffd06a');Snd.play('hurt');Snd.play('fall')}
function doRoll(){const p=player;if(!p||p.rolling||p.dying)return;p.rolling=.001;p.rd=p.pose.my<-.2?-1:1;p.inv=Math.max(p.inv,.4);Snd.play('roll')}
function enter(a){a.enter=.001;Snd.play('enter')}

/* ---------- 무기 ---------- */
function shootGun(){
 const p=player,[x,y]=nose();p.pose.fire=P.recoil;
 for(const o of [-6,5])shots.push({k:'gun',x,y:y+o,vx:980,vy:0,d:5,r:5});
 if(P.muzzle>0)add({k:'muzzle',x:x+4,y,s:26*P.muzzle,life:.05});
 if(P.shells){const [gx,gy]=fallDir();add({k:'shell',x:x-34,y:y+4,vx:rand(-190,-110),vy:G.vert?rand(60,120):rand(-150,-70),gx:gx*700,gy:gy*700,spin:rand(-20,20),life:.6})}
 if(podOut())for(const q of [-1,1])shots.push({k:'pod',x:pod.x+pod.side*16,y:pod.y,vx:pod.side*860,vy:90*q,d:(PW.lv>1?3:2)*podWk(),r:5});
 pwFire();Snd.play('gun')}
function wave(lv){
 const [x,y]=nose(),p=player;lv=clamp(lv,.15,1);p.charge=0;p.kx-=P.chRecoil*lv;p.pose.fire=1.6*lv*P.recoil;poke(p,-3*lv);jolt(P.chShake*lv*.8);
 const s=(14+44*lv)*P.chSize;shots.push({k:'wave',x:x+s*.4,y,vx:900,vy:0,d:40+230*lv,r:s*.8,s,lv,seen:new Set(),trail:0});
 star(x,y,s*3,{life:.12,c:'#b8fff4'});ring(x,y,s*4,{c:'#6ff0dc',w:9*lv+2});sparks(x,y,16*lv*P.sparks,640,'#8ffff0',0,1.5);
 if(lv>.8)flash=Math.max(flash,P.flash*.25);Snd.play('slam',.5+lv*.5);Snd.play('laser')}
function podToggle(){
 if(!pod||!player||player.dying||pod.mode==='flip'||pod.first)return;
 if(pod.side<0||pod.want<0)return;// 뒤에 있을 때는 늘 코앞에 붙어 있다
 podStep=(podStep+1)%4;pod.want=0;pod.mode=podStep?'go':'back';ring(pod.x,pod.y,60+podStep*14,{c:'#6ff0dc'});Snd.play('roll',1,.85+podStep*.12)}
/* 포드 거리: 1 코앞, 2 조금 앞, 3 더 앞, 4 멀리. 화면 끝이 가까우면 남은 자리를 나눠 쓴다.
   코앞(1)에서만 쏜다. 멀리 보내면 쏘지 않고 총알을 막고 부딪히기만 한다 */
let podStep=0;const podOut=()=>pod&&pod.mode==='on';
/* 포드 레벨 1~4: 막은 뒤 다시 막기까지 걸리는 시간, 부딪히는 피해, 크기 */
const PODLV=()=>clamp(PW.lv,1,4)-1,podRest=()=>[1.2,.7,.45,.25][PODLV()],podHit=()=>[3,5,8,8][PODLV()],podBig=()=>[.8,.9,1,1.1][PODLV()];
const podGap=(p,s)=>{const near=(s>0?94:86)*size(p),room=Math.max(near,s>0?L-120-p.x:p.x-40);return podStep?Math.max(near,Math.min(room*podStep/3,L*[0,.17,.34,.52][podStep])):near};
/* 앞뒤 바꾸기: 거리는 늘 코앞으로 돌아간다. 붙어 있으면 몸을 돌아, 떨어져 있으면 날아와서 반대편에 붙는다 */
function podFlip(){if(!pod||!player||player.dying||pod.mode==='flip')return;Snd.play('roll');const far=podStep;podStep=0;if(pod.mode==='on'&&!far){pod.mode='flip';pod.ft=0}else{pod.want=-(pod.want||pod.side);pod.mode='back'}}
function updatePod(dt){
 if(!podHave()||!player){pod=null;return}
 if(!pod)pod=actor('pod',MS.on?-30:player.x+320,player.y,{mode:'back',side:1,v:0,tick:0,first:true});
 const d=pod,p=player,ax=()=>p.x+p.kx+d.side*(d.side>0?94:86)*size(p);
 secondary(d,dt,0,0);d.scale=P.podSize*podBig();d.rest=Math.max(0,(d.rest||0)-dt);d.pose.power=d.mode==='on'?0:1;d.tick-=dt;
 if(d.mode==='on'){d.x=ax();d.y=p.y+p.ky+2}
 else if(d.mode==='flip'){d.ft+=dt/.2;const u=Math.min(1,d.ft),a=u*Math.PI,R0=90*size(p);d.x=p.x+p.kx+Math.cos(a)*d.side*R0;d.y=p.y+p.ky+2-Math.sin(a)*R0*.62;if(u>=1){d.side*=-1;d.mode=podStep?'go':'on';poke(d,-3);star(d.x,d.y,50,{c:'#b8fff4'});Snd.play('hitbig',.6)}}
 else if(d.mode==='go'){const X=p.x+d.side*podGap(p,d.side),v=P.podSpd*1.3*dt;d.x+=clamp((X-d.x)*Math.min(1,dt*12),-v,v);d.y+=(p.y+2-d.y)*Math.min(1,dt*[0,14,9,6][podStep])}
 else{if(d.want)d.side=d.want;else if(!d.first)d.side=d.x>p.x?1:-1;const dx=ax()-d.x,dy=p.y-d.y,m=Math.hypot(dx,dy),v=P.podSpd*1.2*dt;
  if(m<=v+4){d.mode=podStep?'go':'on';d.first=false;d.want=0;poke(d,-3);poke(p,-1.5);star(d.x,d.y,50,{c:'#b8fff4'});ring(d.x,d.y,80,{c:'#6ff0dc'});Snd.play('hitbig')}else{d.x+=dx/m*v;d.y+=dy/m*v}}
 const r=19*d.scale*size(d);
 podTick(dt);if(P.podGuard)for(const b of bullets)if(!b.dead&&!b.pierce&&(b.x-d.x)**2+(b.y-d.y)**2<(r+b.r+3)**2&&podBlock(d)){b.dead=true;star(b.x,b.y,22,{c:'#b8fff4'});sparks(b.x,b.y,2*P.sparks,200,'#8ffff0');poke(d,-1)}
 if(d.tick<=0){d.tick=.08;for(const e of enemies)if(touch(e,d.x,d.y,r))damage(e,podHit()*podWk(),d.x+10,d.y)}
 if(d.mode!=='on'&&Math.random()<dt*40)add({k:'glow',x:d.x,y:d.y,s:44,life:.25,c:'#36e0c0'})}

/* ---------- 필살기 ---------- */
function bomb(){
 const p=player;if(cut||beam||well||!p||p.dying||ST.over>0)return;
 if(battle()&&!G.freeBomb){if(ST.bombs<=0){ST.deny=1;Snd.play('deny');return}ST.bombs--;shardCash()}
 const len=P.cutLen*(P.bombShort&&ST.used>0?.5:1);ST.used++;p.pend=0;p.charge=0;p.chHold=0;
 cut={t:0,fired:0,len,ln:Array.from({length:44},()=>[Math.random(),Math.random(),rand(.15,.6),rand(1,3.4)])};Snd.play('charge')}
/* 폭탄이 적에게 주는 피해. 보스급은 따로 배율을 둔다 */
const bombDmg=(e,d)=>e.ship&&(e.x<-30||e.x>L+30)?0:d*(e.boss||e.mid?P.bombBoss:1);
function bombGo(){
 flash=Math.max(flash,P.flash);jolt(P.shakeBig*1.2);const dur=G.who==='plane'?P.beamT:P.look==='dark'?WELL()+.35:.9;if(P.bombInv==='fire'||P.bombInv==='after')player.binv=player.binvMax=dur+(P.bombInv==='after'?P.bombAfter:0);const [x,y]=nose();
 if(G.who==='pilot'&&P.look==='dark'){wellGo();return}
 if(P.bombClear==='all')for(const b of bullets){b.dead=true;star(b.x,b.y,20)}
 if(G.who==='plane'){beam={t:0,tick:0};if(fxArt())add({k:'nova',x,y,s:520,life:.4});else ring(x,y,420,{c:'#8fe6ff',w:22,life:.5});Snd.play('beam');Snd.play('burst',.6);return}
 const cx=Math.min(L-200,player.x+230),cy=S/2;
 for(let i=0;i<3;i++)ring(cx,cy,980-i*190,{life:.8+i*.12,delay:i*.09,c:['#ffffff','#ffc83d','#ff7a4a'][i],w:24-i*5});
 add({k:'burst',x:cx,y:cy,s:420,life:1.1});sparks(cx,cy,60*P.sparks,980,'#ffe08a');
 for(let i=0;i<34;i++){const a=rand(0,TAU),v=rand(200,760);add({k:'star5',x:cx,y:cy,vx:Math.cos(a)*v,vy:Math.sin(a)*v,drag:1.7,s:rand(9,20),spin:rand(-6,6),life:rand(.8,1.6),c:i%3?'#ffc83d':'#ffffff'})}
 for(const b of bullets)if(P.bombClear==='all'||P.bombClear==='near'&&Math.hypot(b.x-cx,b.y-cy)<250){b.dead=true;add({k:'star5',x:b.x,y:b.y,vx:rand(40,200),vy:rand(-80,80),s:9,spin:4,life:.8,c:'#ffc83d'})}
 for(const e of enemies)damage(e,bombDmg(e,e.id==='boss'?420:320),e.x,e.y,1);
 slow=Math.max(slow,P.afterSlow);Snd.play('burst')}
const beamH=()=>beam?62*P.beamW*Math.min(1,beam.t*9)*clamp((P.beamT-beam.t)/.22,0,1)*(1+.05*Math.sin(beam.t*70)):0;
/* 빛줄기가 닿은 곳의 십자 섬광 */
function novaHit(x,y){if(fxArt()&&Math.random()<.45&&x<L+40)add({k:'nova',x:x+rand(-14,14),y:y+rand(-26,26),s:rand(90,170),life:.26})}
function updateBeam(dt){
 beam.t+=dt;beam.tick-=dt;const h=beamH(),[x,y]=nose();player.pose.fire=.8*P.recoil;player.kx=Math.max(player.kx-dt*180,-16);shake=Math.max(shake,P.shakeBig*.38);
 if(P.bombClear!=='none')for(const b of bullets)if(b.x>x&&Math.abs(b.y-y)<h+10){b.dead=true;star(b.x,b.y,20)}
 if(beam.tick<=0){beam.tick=.05;for(const e of enemies)if(e.id==='triad'){const t=targets(e).filter(([a,b,c])=>a>x&&Math.abs(b-y)<h+c).sort((a,b)=>a[0]-b[0])[0];if(t)damage(e,bombDmg(e,24*.95/(P.beamT-.35)),t[0]-20,t[1]),novaHit(t[0],t[1])}else if(e.x>x&&Math.abs(e.y-y)<h+rad(e)){damage(e,bombDmg(e,24*.95/(P.beamT-.35)),e.x-rad(e)*.7,clamp(y+rand(-h,h)*.8,e.y-20,e.y+20));novaHit(e.x-rad(e)*.5,clamp(y,e.y-rad(e)*.6,e.y+rad(e)*.6))}sparks(x+rand(0,L-x),y+(Math.random()<.5?-h:h),2*P.sparks,260,'#8fe6ff')}
 if(beam.t>=P.beamT){beam=null;slow=Math.max(slow,P.afterSlow)}}

/* ---------- 적 ---------- */
const FIRE={gunner:1.7,worm:2.4,turret:1.6,armor:2.2,boss:1.4,drone:3.4,dart:9};
/* 정해진 난수. 암기 게임이라 적의 자리와 쏘는 때는 매번 같아야 한다. er은 적마다 따로 이어지는 순서 */
let GS=1;const gs=()=>GS=(Math.imul(GS,1664525)+1013904223)>>>0,gr=(a,b)=>a+(b-a)*(gs()/4294967296),setSeed=n=>{GS=Math.imul(n+1,2654435761)>>>0;gs();gs()},er=(e,a,b)=>{const o=GS;GS=e.sd??=7;const v=gr(a,b);e.sd=GS;GS=o;return v};
const mkEnemy=(id,x,y,o={})=>{const e=actor(id,x,y,{by:y,hp:KIND[id].hp,max:KIND[id].hp,wait:FIRE[id]*gr(.45,.9),sd:gs(),age:0,n:0,...o});e.pose.t=gr(0,3);e.pose.mx=1;if(!e.boss&&!e.mid){const q=DF().hp*P.foeHp;e.hp*=q;e.max*=q}return e};
let BOSSK=null;// 지금 움직이는 것이 보스(b)인지 중간 보스(m)인지. 총알 속도와 수에 쓴다
const foe=(x,y,a,v,k='orb')=>{v*=DF().v*P.shotSpd*(BOSSK?P[BOSSK+'Shot']:1);if(MS.on&&fieldZ<1)v*=fieldZ**-.5;if(bullets.length<700)bullets.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,r:k==='big'?8:5,k,t:rand(0,9)})};
const aimAt=e=>{const [x,y]=G.mode==='view'||!player?[e.x-300,e.y]:[player.x,player.y];return Math.atan2(y-e.y,x-e.x)};
function attack(e){
 const n=k=>Math.max(1,Math.round(k*dens())),a=aimAt(e),r=rad(e),z=size(e),mx=e.x+Math.cos(a)*r*1.6,my=e.y+Math.sin(a)*r*1.6;
 const fan=(x,y,k,w,v,t)=>{for(let i=0;i<k;i++)foe(x,y,a+(i-(k-1)/2)*w,v,t)};
 e.pose.fire=1;poke(e,1.4);if(e.id==='dart'){e.rush=1;Snd.play('roll');return}
 Snd.play('missile',.5);if(e.id!=='boss')star(mx,my,34,{c:'#ffb38a'});
 if(e.simple){foe(e.x-18,e.y,a,170);return}
 if(e.id==='drone')foe(e.x-18,e.y,a,170);
 if(e.id==='gunner')fan(mx,my,n(3),.15,205);
 if(e.id==='worm')fan(e.x-28*z,e.y,n(5),.2,165);
 if(e.id==='turret')fan(mx,my,n(2),.09,190);
 if(e.id==='squid'){if(e.mid){const k=n(14);for(let i=0;i<k;i++)foe(e.x-50,e.y,a+i*TAU/k,150);fan(e.x-70,e.y,n(3),.18,215)}else foe(e.x-22,e.y,a,170)}
 if('fighter lasr jet frig citadel'.includes(e.id))attack3(e,a,n,fan,mx,my);
 if('leuko tendril echo aorta'.includes(e.id))attack5(e,a,n,fan);
 if('hornet bike rover'.includes(e.id))attack4(e,a,n,fan);
 if(e.id==='ray')foe(e.x,e.y,a,200);
 if(e.id==='car')fan(mx,my,n(2),.14,185);
 if(e.id==='nest'){const k=n(13);for(let i=0;i<k;i++)foe(e.x-20,e.y,Math.PI-.4+(i-k/2)*.17,140)}
 if(e.id==='crab')fan(e.x-20,e.y,n(2),.16,185);
 if(e.id==='node')foe(mx,my,a,165);
 if(e.id==='heart'){const k=n(8);for(let i=0;i<k;i++)foe(e.x,e.y,a+i*TAU/k,120)}
 if(e.id==='mother'){fan(e.x-60,e.y-124,n(5),.2,190);for(let i=0;i<n(11);i++)foe(e.x-20,e.y,Math.PI+(i-5)*.19,140)}
 if(e.id==='armor'){fan(e.x-78*z,e.y,n(5),.17,185);foe(e.x-78*z,e.y,a,140,'big')}
 if(e.id==='boss'){const m=e.n++%3;
  if(m===0){const k=n(16);for(let i=0;i<k;i++)foe(e.x-14*z,e.y,Math.PI+(i-(k-1)/2)*.13,150)}
  else if(m===1)for(const s of [-1,1]){const x=e.x-90*z,y=e.y+s*96*z,k=n(4),b=Math.atan2((player?.y??e.y)-y,(player?.x??x-300)-x);star(x,y,40,{c:'#ffb38a'});for(let i=0;i<k;i++)foe(x,y,b+(i-(k-1)/2)*.12,215)}
  else fan(e.x-40*z,e.y,n(3),.24,130,'big')}}
/* 억울하지 않게: 코앞에서는 쏘지 않고, 되살아난 직후에도 잠깐 참고, 한꺼번에 쏘는 적의 수에 한도를 둔다 */
let FIRED=[];
function holdFire(e){const p=player;if(e.boss||e.mid||!p||p.dying)return false;const d=Math.hypot(e.x-p.x,e.y-p.y);if(d<P.nearHold||p.inv>0&&p.inv<.7&&d<P.nearHold*2.2)return true;
 FIRED=FIRED.filter(t=>t<=time&&time-t<.9);return FIRED.length>=Math.max(1,Math.round(P.fireCap*DF().cap))}
/* 스테이지별 적 움직임 속도. 보스와 지형에 붙은 것은 그대로 둔다 */
const PINNED=new Set(['turret','hatch','tendril','lasr','bay','jet','node','heart']),foeK=e=>G.mode==='view'||e.boss||e.mid||e.ship||OPENB.has(e.id)||PINNED.has(e.id)?1:P.foeSpd;
function updateEnemy(e,dt){
 const DT=dt,fk=foeK(e);e.age+=dt*fk;const v=G.mode==='view',p=e.pose,K=KIND[e.id];let mx=1,my=0;
 if(e.dying){e.dying-=dt;e.next-=dt;e.jit=.1;if(!v)e.x-=dt*8;
  if(!e.fin&&e.dying<.55&&(e.boss||e.mid)&&!v&&fxArt()&&SFX.boss){e.fin=1;add({k:'bossboom',x:e.x,y:e.y,vx:-8,s:S*(e.boss?1.3:.85),life:2.2});Snd.play('charge')}// 빛이 새고 빨려 들었다가 터진다
  if(e.next<=0&&!e.fin){e.next=.09;const r=rad(e),x=e.x+rand(-r,r),y=e.y+rand(-r,r)*.8;boom(x,y,rand(46,84));sparks(x,y,5*P.sparks,380,'#ffd06a');debris(x,y,1.5,260,K.cols);jolt(P.shakeBig*.35);Snd.play('kill',.7)}
  secondary(e,dt,1,0);if(e.dying<=0)finish(e);return}
 if(e.falling){e.falling+=dt;const [gx,gy]=fallDir();e.vf+=dt*620;e.x+=(gx*e.vf-40)*dt;e.y+=gy*e.vf*dt;e.rot+=e.rotv*dt;e.noflame=true;
  if(Math.random()<dt*34)smoke(e.x,e.y,1,26);if(Math.random()<dt*20)boom(e.x+rand(-10,10),e.y+rand(-10,10),22);
  secondary(e,dt,0,1);if(e.falling>(v?.5:.85)||(e.falling>.2&&!v&&(e.y>floorY(e.x)-10||e.x<20)))finish(e);return}
 if(e.enter){e.enter+=dt;e.kx=(1-outBack(e.enter/.55))*260;if(e.enter>=.55){e.enter=0;e.kx=0;poke(e,-1.5)}}
 if(e.id==='worm'){p.wph=p.t*2.6;p.wamp=v?22:30}
 if(OPENB.has(e.id)){({nest:nestPose,mother:motherPose,citadel:citaPose,triad:triPose,nucleus:nucPose})[e.id](e,dt);if(!v&&!e.dying){const o=(p.open||0)>.4;if(o&&!e.wasOpen){Snd.play('open');ring(e.x,e.y,190,{c:'#ffd38a',w:7})}e.wasOpen=o}if(v)p.open=clamp((p.open||0)+(view.act==='aim'||e.shot?dt*3:-dt*2),0,1)}
 if(v){e.x=L/2+(e.id==='worm'?-55:e.id==='mother'?-40:e.id==='nest'?-20:e.id==='citadel'?-60:0);e.y=S/2+(e.id==='nest'?-108:0)+(e.id==='worm'?.86*22*Math.sin(p.wph):0);mx=hold.mx||1;my=hold.my}
 else if(e.path){my=e.path(e,dt*fk)||0;if(e.x<-190&&!e.ship)e.dead=true}
 else{const dt=DT*fk;
  if(e.id==='mother')motherAct(e,dt);
  if(SELF[e.id])my=SELF[e.id](e,dt)||0;
  if(e.id==='crab')my=crabPath(e,dt);
  if(e.id==='carrier'){my=hopPath(e,dt);e.nofire=true}
  if(e.id==='hatch'){my=hatchPath(e,dt);e.nofire=true}
  if(e.id==='drone'){e.x-=dt*120;const ny=e.by+Math.sin(e.age*2.6+(e.ph||0))*44;my=(ny-e.y)/dt/150;e.y=ny}
  if(e.id==='dart'){e.x-=dt*(e.rush?620:70);mx=e.rush?2:.4;if(!e.rush&&player)e.y+=clamp(player.y-e.y,-60*dt,60*dt)}
  if(e.id==='gunner'){if(e.age>=9&&!e.hold)e.x-=dt*80;else if(e.x>(e.stay??L*.71))e.x-=dt*110;const ny=e.by+Math.sin(e.age*1.3)*34;my=(ny-e.y)/dt/90;e.y=ny}
  if(e.id==='worm'){if(!e.hold||e.x>e.hold)e.x-=dt*85;e.y=e.by+.86*30*Math.sin(p.wph)}
  if(e.id==='turret'){if(!e.hold)e.x-=dt*scv;e.y=floorY(e.x)-22*size(e)}
  if(e.id==='armor'){if(e.x>(e.hold||L*.75))e.x-=dt*60;else if(!e.hold&&e.age>16)e.x-=dt*40;e.y=e.by+Math.sin(e.age*.8)*22}
  if(e.id==='boss'){e.x+=(L*.8-e.x)*Math.min(1,dt*1.3);e.y=S/2+Math.sin(e.age*.55)*S*.075}
  if(e.hold&&e.x<e.hold){if(e.rush&&e.x<120)e.rush=0;if(!e.rush)e.x=Math.min(e.hold,e.x+dt*(e.id==='dart'?500:400))}
  if(e.x<-190)e.dead=true}
 if(e.id==='dart'&&e.rush&&v){e.rushT=(e.rushT||0)+dt;e.kx=-Math.sin(Math.min(1,e.rushT/.5)*Math.PI)*130;if(e.rushT>.5){e.rush=0;e.rushT=0;e.kx=0}}
 // 예고 → 발사
 const a=aimAt(e);p.aimx+=(Math.cos(a)-p.aimx)*Math.min(1,dt*6);p.aimy+=(Math.sin(a)-p.aimy)*Math.min(1,dt*6);
 if(v?e.shot:(!G.peace&&!e.nofire&&e.x<L-20&&e.x>(e.flipX?20:140)&&!e.rush)){e.wait-=dt*(v?1:DF().w);p.charge=clamp(1-e.wait/P.teleg,0,1);
  if(e.wait<=0&&!v&&holdFire(e))e.wait=.2;else if(e.wait<=0){p.charge=0;attack(e);if(!v)FIRED.push(time);e.wait=(e.hold&&e.id==='dart'?2.2:FIRE[e.id])*er(e,.85,1.2);if(v)e.shot=0}}
 else p.charge=v&&view.act==='aim'?.55+.45*Math.sin(time*5):Math.max(0,p.charge-dt*4);
 secondary(e,dt,mx,clamp(my,-1.4,1.4));
 if(!v&&!e.enter)bodyHit(e,dt)}
/* 적 등장 순서 */
function waves(dt){
 for(const q of queue)q.t-=dt;queue=queue.filter(q=>q.t>0||(enemies.push(q.f()),false));
 if(siren||enemies.some(e=>e.boss||e.mid))return;spawnT-=dt;if(spawnT>0)return;
 const w=waveN++%7,y=rand(S*.31,S*.69),X=L+60,num=n=>Math.max(1,Math.round(n*P.swarm)),push=(n0,gap,f)=>{const n=num(n0);for(let i=0;i<n;i++)queue.push({t:.01+i*gap*n0/n,f:()=>f(i,n)})},lane=(i,n)=>S*(n<2?.5:.27+.46*i/(n-1));
 if(w===0)push(6,.28,i=>mkEnemy('drone',X,y,{ph:i*-.2}));
 if(w===1)push(2,.7,(i,n)=>mkEnemy('gunner',X,lane(i,n),{stay:L*(.68+.08*(i%3))}));
 if(w===2)push(5,.35,(i,n)=>mkEnemy('dart',X,lane(i,n),{wait:1.1}));
 if(w===3)push(3,1.1,()=>mkEnemy('turret',X+20,S-70));
 if(w===4)push(1,0,()=>mkEnemy('worm',X,S/2));
 if(w===5){queue.push({t:.01,f:()=>mkMid()});push(4,.5,i=>mkEnemy('drone',X,S*(i%2?.27:.73),{ph:i}))}
 if(w===6){push(2,.9,()=>mkEnemy('turret',X+20,S-70));push(5,.3,i=>mkEnemy('drone',X,y,{ph:i*-.2}))}
 spawnT=[3,3.6,3.2,4,4.5,7,3.6][w]}
const mkBoss=(x=L+160)=>{const h=KIND.boss.hp*P.bossHp*DF().boss;return mkEnemy('boss',x,S/2,{boss:true,hp:h,max:h})};
const mkMid=(x=L+90)=>{const h=1300*P.midHp*DF().boss;return mkEnemy('armor',x,S/2,{mid:true,hold:L*.73,hp:h,max:h})};
function bossIn(mid=false){if(siren||cut||enemies.some(e=>e.boss||mid&&e.mid))return;queue=[];enemies.forEach(e=>{if(!e.dying&&!e.falling)finish(e)});siren={t:0,mid};Snd.play(mid?'deny':'siren')}
function spawnTarget(){const id=G.target;if(OPENB.has(id)){enemies.push({nest:mkNest,mother:mkMother,citadel:mkCitadel,triad:mkTriad,nucleus:mkNucleus}[id]());return}if(SELF[id]){enemies.push(mkEnemy(id,L+50,S*rand(.3,.7),{lead:id==='car',scale:id==='rock'?1.7:1}));return}const x=L*(id==='worm'?.65:.71),e=mkEnemy(id,x,S/2,{hold:id==='boss'?0:x,stay:x});if(id==='turret')e.y=floorY(x)-22;enemies.push(e);enter(e)}

/* ---------- 통로 ---------- */
const bump=(u,k)=>Math.sin(u*.0061+k)*.5+Math.sin(u*.0137+k*2.3)*.3+Math.sin(u*.031+k*5)*.2;
const ceilY=x=>MS.on?msCeil(x):STAGES[stage].kind==='space'?-60:(30+20*(bump(x+scroll,1.7)+1))*P.wall,floorY=x=>MS.on?msFloor(x):STAGES[stage].kind==='space'?S+60:S-(34+24*(bump(x+scroll,4.2)+1))*P.wall;

/* ---------- 플레이어 ---------- */
function newPlayer(ent=true){player=actor(G.who,G.mode==='view'?L/2:L*.23,S/2,{inv:0,binv:0,pend:0,hurt:0,charge:0,vx:0,vy:0,wait:0,trail:[],autoT:rand(2,3.5)});if(ent)enter(player)}
function input(){const k=a=>BIND.kb[a].some(c=>c&&keys.has(c))?1:0;let ix=k('right')-k('left'),iy=k('down')-k('up');if(!ix&&!iy&&PAD.on){ix=PAD.vx;iy=PAD.vy}return G.vert?[-iy,ix]:[ix,iy]}
function updatePlayer(dt){
 const p=player,o=p.pose,v=G.mode==='view';
 if(p.dying){
  p.dying+=dt;const [gx,gy]=fallDir();p.vf+=dt*520;p.x+=gx*p.vf*dt;p.y+=gy*p.vf*dt;p.rot+=dt*(G.who==='plane'?2.6:7);o.hurt=1;o.hp=0;p.noflame=true;
  if(Math.random()<dt*40)smoke(p.x,p.y,1,24);if(Math.random()<dt*16)boom(p.x+rand(-14,14),p.y+rand(-8,8),20);secondary(p,dt,-.4,1);
  if(p.dying>.8){if(fxArt()&&SFX.down&&G.who==='plane')add({k:'down',x:p.x,y:p.y,s:250,life:1.15});else boom(p.x,p.y,130);star(p.x,p.y,190,{life:.16});ring(p.x,p.y,340,{w:14,life:.5});debris(p.x,p.y,G.who==='plane'?22:7,420,G.who==='plane'?['#f3f6fa','#e8413c','#67738c','#37aee6']:['#e8413c','#f3f6fa','#4a566f'],G.who==='plane'?11:6);smoke(p.x,p.y,9,60);jolt(P.shakeBig);flash=Math.max(flash,P.flash*.5);Snd.play('killbig');player=null;pod=null;respawnT=1.1;lostLife()}
  return}
 let [mx,my]=v?[hold.weave?Math.sin(time*2.1)*.5:hold.mx,hold.weave?Math.sin(time*4.2):hold.my]:input();
 const foc=held('focus'),ox=p.x,oy=p.y;
 if(v){p.x=L/2;p.y=S/2}
 else{
  if(p.dsh>0)dashMove(p,dt);else if(G.auto){let ty=S/2+Math.sin(time*.9)*S*.2+Math.sin(time*2.1)*18;const t=enemies.find(e=>e.x>p.x+80);if(t&&time%7>3.2)ty=t.y;const tx=L*(.22+Math.sin(time*.6)*.06),m=P.speed*.8*dt;p.x+=clamp(tx-p.x,-m,m);p.y+=clamp((ty-p.y)*dt*4,-m,m)}
  else if(drag.on){const d=Math.hypot(drag.x-p.x,drag.y-p.y);if(d>1){const k=Math.min(1,P.speed*pwSpd()*2.2*dt/d);p.x+=(drag.x-p.x)*k;p.y+=(drag.y-p.y)*k}}
  else{const l=Math.max(1,Math.hypot(mx,my)),s=P.speed*pwSpd()*(foc?P.focus:1),k=P.inertia>0?Math.min(1,dt/(P.inertia/1000)*2.3):1;p.vx+=(mx/l*s-p.vx)*k;p.vy+=(my/l*s-p.vy)*k;p.x+=p.vx*dt;p.y+=p.vy*dt}
  if(p.bv){p.y+=p.bv*dt;p.bv*=Math.exp(-dt*7);if(Math.abs(p.bv)<8)p.bv=0}
  p.x=clamp(p.x,48,L-70);wallCheck(p,dt);if(!p.dying)hullCheck(p,dt);if(!p.dying)terrCheck(p,dt);if(p.dying)return;mx=clamp((p.x-ox)/dt/P.speed,-1,1);my=clamp((p.y-oy)/dt/P.speed,-1,1);dashTick(p,dt,mx,my)}
 p.inv=Math.max(0,p.inv-dt);p.binv=Math.max(0,p.binv-dt);if(p.pend>0){p.pend-=dt;if(p.pend<=0){applyHit();if(p.dying)return}}p.hurt=Math.max(0,p.hurt-dt);const hu=clamp(p.hurt/Math.max(.05,P.hurtTime),0,1);o.hurt=Math.min(1,hu*2);
 p.rot=(G.vert?0:o.my*P.tilt*DEG)-o.hurt*.22-(p.spinH||0)*(1-hu)*(hu>0?1:0);
 if(p.rolling){p.rolling+=dt;const u=clamp(p.rolling/.32,0,1),a=(1-(1-u)**2)*TAU*p.rd;if(G.who==='plane')o.roll=a;else p.rot+=a;if(u>=1){p.rolling=0;o.roll=0;poke(p,1)}}
 if(p.enter){p.enter+=dt;const u=outBack(p.enter/.6);p.kx=(u-1)*300;mx=1;if(p.enter>=.6){p.enter=0;p.kx=0}}
 o.power=(v&&view.act==='power')||beam||well?1:0;
 // 사격과 차지
 if(!v&&G.auto&&!siren){p.autoT-=dt;if(p.autoT<0&&!(p.chHold>0)){p.chHold=P.chTime+.15;p.autoT=rand(5,7)}}
 p.ccd=Math.max(0,(p.ccd||0)-dt);const charging=!(p.ccd>0)&&(p.chHold>0||(!v&&held('charge')));if(p.chHold>0)p.chHold-=dt;
 if(charging&&p.hurt<=0&&!beam&&!cut){
  const was=p.charge;p.charge=Math.min(1,p.charge+dt/P.chTime);if(was===0)Snd.play('charge',.7);const [x,y]=nose();
  glowTick(p,dt);if(was<1&&p.charge>=1){ring(x,y,120,{c:'#8ffff0'});star(x,y,70,{c:'#b8fff4',life:.14});Snd.play('ready')}
  if(Math.random()<dt*50*P.chGather){const a=rand(0,TAU),r=rand(40,90);add({k:'gather',x,y,tx:x-p.x,ty:y-p.y,sx:Math.cos(a)*r,sy:Math.sin(a)*r,life:rand(.18,.34),s:rand(2,4.5)})}}
 else if(p.charge>0){const n=chStep(p.charge);if(n&&p.hurt<=0)wave(n);p.charge=0;p.chn=0}
 p.wait-=dt;const fire=v?view.act==='fire':(G.autofire||held('fire'))&&!charging;
 if(fire&&p.wait<=0&&p.hurt<=0&&!beam&&!well&&!cut&&!p.enter){p.wait=.085;shootGun()}
 secondary(p,dt,mx,my);p.trail.unshift([p.x+p.kx,p.y,p.rot]);p.trail.length=Math.min(16,p.trail.length)}

/* ---------- 한 걸음 ---------- */
function update(dt){
 if(MS.on&&MS.pause)return;time+=dt;camera(dt);const battle=G.mode==='battle';
 if(MS.on&&MS.state==='clear'){MS.tally+=dt/(slow>0?.35:1);if(player&&MS.tally>1.2){player.inv=2;player.x+=dt*Math.min(900,(MS.tally-1.2)*900);secondary(player,dt,1,0);if(player.x>L+200){player=pod=null}}}
 if(MS.on&&MS.state!=='play'){if(player&&!(MS.state==='clear'&&MS.tally>1.2))updatePlayer(dt)}
 else if(player)updatePlayer(dt);else if(battle||isPl(G.subj)){respawnT-=dt;if(respawnT<=0){newPlayer();player.inv=battle?2.2:0}}
 if(player&&battle){updatePod(dt);pwUpdate(dt)}else{pod=null;bits=[]}
 if(beam){if(player)updateBeam(dt);else beam=null}
 if(well)updateWell(dt);
 if(battle){
  if(siren){siren.t+=dt;if(siren.t>(siren.mid?1.1:1.8)){const {mid,mother}=siren;siren=null;enemies.push(mother?(MS.on?MS.m.boss():mkMother()):mid?(MS.on?MS.m.mid():mkMid()):mkBoss())}if(MS.on)msTick(dt)}
  else if(MS.on)msTick(dt);
  else if(G.target){if(!enemies.length){spawnT-=dt;if(spawnT<=0){spawnTarget();spawnT=.7}}}
  else if(G.waves)waves(dt)}
 for(const e of enemies)updateEnemy(e,dt);lateTick(dt);rayTick(dt);if(battle)updateItems(dt);
 for(const s of shots){
  s.up?.(s,dt);if(s.dead)continue;s.x+=s.vx*dt;s.y+=s.vy*dt;const w=s.k==='wave';
  if(s.x>L+90||s.x<-60){s.dead=true;continue}
  if(battle&&!w&&!s.nw&&(s.y<ceilY(s.x)||s.y>floorY(s.x))){s.dead=true;star(s.x,s.y,16);sparks(s.x,s.y,1.5*P.sparks,180,'#ffe08a',Math.PI,2);continue}
  if(w){s.trail-=dt;if(s.trail<=0){s.trail=.035;add({k:'glow',x:s.x-s.s*.6,y:s.y+rand(-.4,.4)*s.s,s:s.s*1.7,life:.26,c:'#36e0c0'})}
   if(s.full)waveSweep(s)}
  for(const e of enemies){if(e.dead||e.dying||e.falling||e.x>L+4&&!e.boss&&!e.mid||!touch(e,s.x,s.y,s.r*(s.full?1.3:1)))continue;// 화면에 들어온 적만 맞는다
   if(w){if(s.seen.has(e))continue;s.seen.add(e);damage(e,s.d,s.x,s.y,s.lv)}else{s.dead=true;damage(e,s.d,s.x+4,s.y);break}}
  if(!w&&!s.dead&&solid(s.x,s.y,6)){s.dead=true;star(s.x,s.y,16);sparks(s.x,s.y,1.5*P.sparks,180,'#ffe08a',Math.PI,2)}}
 for(const b of bullets){
  b.t+=dt;b.up?.(b,dt);b.x+=b.vx*dt;b.y+=b.vy*dt;
  if(b.x<-20||b.x>L+20||b.y<-20||b.y>S+20||(battle&&(b.y<ceilY(b.x)-4||b.y>floorY(b.x)+4||solid(b.x,b.y,16))))b.dead=true;
  else if(!b.dead&&player&&!player.dying&&!invul(player)&&(b.pierce||!dashing(player))&&hitMe(b.x,b.y,b.r*.8)){b.dead=true;takeHit()}}
 enemies=enemies.filter(live);shots=shots.filter(live);bullets=bullets.filter(live);
 if(!battle)viewTick(dt)}
function fx(dt){for(const p of parts){if(p.delay>0){p.delay-=dt;continue}p.t+=dt;const f=Math.exp(-p.drag*dt);p.vx=p.vx*f+p.gx*dt;p.vy=p.vy*f+p.gy*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.rot+=p.spin*dt}parts=parts.filter(p=>p.t<p.life)}
function tick(dt){
 stopSum=Math.max(0,stopSum-dt*.12);
 updateHud(stop>0?0:dt,dt);
 flash=Math.max(0,flash-dt*2.4);red=Math.max(0,red-dt*1.3);punch*=Math.exp(-dt*7);shake*=Math.exp(-dt*7.5);if(shake<.05)shake=0;shA=rand(0,TAU);
 if(cut){cut.t+=dt;const u=cut.t/cut.len;if(cut.fired<1&&u>=.14){cut.fired=1;jolt(P.shakeBig*.4);Snd.play('slam')}if(cut.fired<2&&u>=.76){cut.fired=2;Snd.play('slash')}if(u>=1){cut=null;if(player&&!player.dying)bombGo()}
  // 컷인 동안 전투: 완전 정지 / 느리게 / 그대로
  const k={stop:0,slow:P.cutSlow,run:1}[P.bombTime];if(k>0&&cut){update(dt*k);fx(dt*k)}return}
 if(stop>0){stop-=dt;return}
 let q=dt;if(slow>0){slow-=dt;q*=.35}q=Math.max(1e-4,q);update(q);fx(q)}

/* ---------- 모션 보기 ---------- */
const VIEW_ACTS={player:[['idle','대기'],['up','위로'],['down','아래로'],['fwd','앞으로'],['back','뒤로'],['weave','흔들기'],['fire','발사'],['charge','차지포'],['roll','대쉬'],['hurt','피격'],['power','필살 자세'],['die','격추'],['enter','등장']],
 enemy:[['idle','대기'],['up','위로'],['down','아래로'],['aim','쏘기 예고'],['shoot','공격'],['hurt','피격'],['multi','연속 피격'],['heavy','차지포 맞기'],['half','반쯤 부서짐'],['die','격추'],['enter','등장']]};
const EVERY={roll:1,hurt:1.4,die:2.9,enter:1.5,shoot:1.6,multi:1.9,heavy:1.3};
function clearWorld(){enemies=[];rays=[];shots=[];bullets=[];parts=[];queue=[];cut=beam=siren=pod=player=bar=well=null;items=[];stageReset();stop=slow=flash=red=shake=0;spawnT=.4;respawnT=0}
function viewReset(){clearWorld();if(isPl(G.subj)){G.who=G.subj;newPlayer(false)}else enemies.push(mkEnemy(G.subj,L/2,S/2))}
function viewAct(a){
 if(!player&&!enemies.length||player?.dying||enemies[0]?.dying||enemies[0]?.falling)viewReset();
 view={act:a,t:0,n:0,g:0};Object.assign(hold,{mx:{fwd:1,back:-1}[a]||0,my:{up:-1,down:1}[a]||0,weave:a==='weave'});
 if(player){player.rolling=0;player.pose.roll=0;player.chHold=0;player.charge=0}const e=enemies[0];if(e){e.hp=e.max*(a==='half'?.24:1);e.pose.hp=e.hp/e.max;e.shot=0}
 viewFire()}
function viewFire(){
 const a=view.act,p=player,e=enemies[0];
 if(p){if(a==='roll')doRoll();if(a==='hurt')hurtPlayer(true);if(a==='die')killPlayer();if(a==='enter')enter(p);if(a==='charge')p.chHold=P.chTime+.12}
 else if(e){const r=KIND[e.id].r;if(a==='hurt')damage(e,1,e.x-r*.8,e.y+rand(-8,8));if(a==='multi')view.n=10;if(a==='heavy')damage(e,1,e.x-r*.6,e.y,1);if(a==='die')kill(e);if(a==='enter')enter(e);if(a==='shoot'){e.shot=1;e.wait=P.teleg}}}
function viewTick(dt){
 view.t+=dt;const e=enemies[0];
 if(e&&!e.dying&&!e.falling&&view.act!=='half'){e.hp=e.max;e.pose.hp=1}
 if(view.act==='multi'&&view.n>0&&e){view.g-=dt;if(view.g<=0){view.g=.085;view.n--;damage(e,1,e.x-KIND[e.id].r*.8,e.y+rand(-12,12))}}
 if(!e&&!isPl(G.subj)&&!parts.some(p=>p.k==='boom'||p.k==='shard')){const n=mkEnemy(G.subj,L/2,S/2);enemies.push(n);enter(n);view.t=0}
 const ev=view.act==='charge'?P.chTime+.9:EVERY[view.act];
 if(G.repeat&&ev&&view.t>=ev&&(player?!player.dying:e&&!e.dying&&!e.falling)){view.t=0;viewFire()}}
