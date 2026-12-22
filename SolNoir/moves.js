'use strict';
/* ---------- 대쉬, 차지포 단계, 모으는 빛, 되살기 표시 ---------- */
const dfi=()=>MS.on?MS.diff:1;
/* 맞은 순간 폭탄으로 살아날 수 있는 시간. 난이도마다 다르다 */
const dbT=()=>[P.dbE,P.dbN,P.dbH,P.dbX][dfi()];

/* 대쉬: 누르는 방향, 멈춰 있으면 마지막 방향. 일반 총알과 일반 적만 통과한다.
   포드가 못 막는 붉은 탄, 광선, 기믹, 보스, 벽은 그대로 맞는다 */
const dashing=p=>p.dsi>0;
const dashThru=e=>!(e.boss||e.mid||e.core||e.giant||e.id==='echo'||e.path===rushPath);
function dashOk(p,x,y,dx=0){const m=size(p),r=15*m+5,lo=P.wall>0&&!(MS.on&&MS.m.rate)?Math.max(ceilY(x)+20*m+3,26*m):26*m,hi=P.wall>0&&!(MS.on&&MS.m.rate)?Math.min(floorY(x)-22*m-3,S-26*m):S-26*m;return x>=48&&x<=L-70&&y>=lo&&y<=hi&&!solid(x,y,-r)&&!(dx&&solid(x+dx*48*m,y,-r))}
doRoll=function(){
 const p=player;if(!p||p.dying||p.enter||p.dsh>0)return;const v=G.mode==='view';
 if(!v&&p.dcd>0){p.dno=.3;Snd.play('deny',.35);return}
 let [x,y]=v?[1,0]:input();const l=Math.hypot(x,y);if(l>.15){x/=l;y/=l}else [x,y]=p.ld||[1,0];
 p.dd=[x,y];p.dsh=.15;p.dsi=.15+P.dshInv;p.dcm=p.dcd=P.dshCool;p.gho=[];p.gt=0;p.rolling=.001;p.rd=y<-.2?-1:1;p.vx=p.vy=0;
 Snd.play('roll',1.2,1.15);ring(p.x,p.y,110,{c:'#8ffff0',w:6,life:.25});sparks(p.x,p.y,8*P.sparks,380,'#8ffff0',Math.atan2(-y,-x),.9)};
/* 벽 앞에서 멈춘다. 비스듬히 닿으면 벽을 따라 미끄러진다 */
function dashMove(p,dt){
 const t=Math.min(dt,p.dsh),d=P.dshLen*120*size(p)/.15*t,n=Math.max(1,Math.ceil(d/6)),[dx,dy]=p.dd;p.dsh-=dt;
 for(let i=0;i<n;i++){const x=p.x+dx*d/n,y=p.y+dy*d/n;if(dashOk(p,x,y,Math.sign(dx)*(Math.abs(dx)>.2)))p.x=x,p.y=y;else if(Math.abs(dy)>.2&&dashOk(p,p.x,y))p.y=y;else if(Math.abs(dx)>.2&&dashOk(p,x,p.y,Math.sign(dx)))p.x=x;else break}}
function dashTick(p,dt,mx,my){
 const i=input();if(Math.hypot(...i)>.15){const l=Math.hypot(...i);p.ld=[i[0]/l,i[1]/l]}else if(drag.on&&!(p.dsh>0)&&Math.hypot(mx,my)>.3){const l=Math.hypot(mx,my);p.ld=[mx/l,my/l]}
 if(p.dsi>0){p.dsi-=dt;p.gt-=dt;if(p.dsh>-.03&&p.gt<=0){p.gt=.022;p.gho.push([p.x+p.kx,p.y,p.rot,time])}}
 if(p.dcd>0&&(p.dcd-=dt)<=0){p.dcd=0;p.drd=.45;Snd.play('ready',.5,1.3)}p.drd=Math.max(0,(p.drd||0)-dt);p.dno=Math.max(0,(p.dno||0)-dt)}
/* 지나간 자리에 남는 그림자 */
function drawGhosts(p){
 if(!p.gho?.length)return;p.gho=p.gho.filter(q=>time-q[3]<.38);const k=[p.x,p.y,p.rot,p.kx,p.ky];p.kx=p.ky=0;
 for(const [x,y,r,t] of p.gho){p.x=x;p.y=y;p.rot=r;drawActor(ctx,p,{alpha:.5*(1-(time-t)/.38),fl:.85,flc:[90,220,255]})}[p.x,p.y,p.rot,p.kx,p.ky]=k}
function drawDash(p){
 if(!battle()||p.dying)return;ctx.save();
 if(p.dsi>0){const z=size(p);ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.22+.1*Math.sin(time*40);ctx.fillStyle='#6ff0ff';disc(p.x+p.kx,p.y,56*z);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';ctx.strokeStyle='#d8fff8';ctx.lineWidth=2.5;ctx.beginPath();ctx.arc(p.x+p.kx,p.y,56*z,-Math.PI/2,-Math.PI/2+TAU*clamp(p.dsi/(.15+P.dshInv),0,1));ctx.stroke()}
 if(p.dcd>0||p.drd>0){const x=p.x+p.kx-52*size(p),y=p.y+44*size(p),u=p.dcd>0?1-p.dcd/p.dcm:1,on=!(p.dcd>0),no=p.dno>0;ctx.lineWidth=7;ctx.strokeStyle=INK;ctx.beginPath();ctx.arc(x,y,9,0,TAU);ctx.stroke();ctx.lineWidth=3.6;ctx.strokeStyle=no?'#ff5a4a':'#3a4d55';ctx.beginPath();ctx.arc(x,y,9,0,TAU);ctx.stroke();
  ctx.strokeStyle=on?'#ffffff':'#8ffff0';ctx.beginPath();ctx.arc(x,y,9,-Math.PI/2,-Math.PI/2+TAU*u);ctx.stroke();if(on){ctx.globalAlpha=p.drd/.45;ctx.strokeStyle='#8ffff0';ctx.beginPath();ctx.arc(x,y,9+(1-p.drd/.45)*22,0,TAU);ctx.stroke()}}
 /* 폭탄으로 살아날 수 있는 동안: 붉은 고리가 다 닫히면 끝 */
 if(p.pend>0){const u=clamp(p.pend/(p.pmx||.2),0,1),r=20+92*u;ctx.globalAlpha=1;for(const [c,w] of [[INK,13],['#ff2a3a',7],['#ffd0c8',2]]){ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.arc(p.x+p.kx,p.y,r,0,TAU);ctx.stroke()}}
 ctx.restore()}

/* ---------- 차지포 단계 ----------
   막대의 눈금: 첫 칸은 안 나가고, 둘째~넷째 칸은 점점 큰 포, 끝까지 모으면 작은 폭탄. 큰 것을 쏠수록 오래 쉰다 */
const CHT=[.13,.4,.8,1],chStep=c=>c>=1?4:c>=CHT[2]?3:c>=CHT[1]?2:c>=CHT[0]?1:0;
wave=function(k){
 const [x,y]=nose(),p=player,lv=[.25,.5,.8,1][k-1],s=[22,34,48,64][k-1]*P.chSize,full=k===4;p.charge=0;p.kx-=P.chRecoil*lv;p.pose.fire=1.6*lv*P.recoil;poke(p,-3*lv);jolt(P.chShake*lv*(full?1.2:.8));
 if(G.mode!=='view')p.ccm=p.ccd=P['chC'+k];
 shots.push({k:'wave',x:x+s*.4,y,vx:900,vy:0,d:P['chD'+k],r:s*.8,s,lv,full,seen:new Set(),trail:0});
 star(x,y,s*3,{life:.12,c:'#b8fff4'});ring(x,y,s*4,{c:'#6ff0dc',w:9*lv+2});sparks(x,y,16*lv*P.sparks,640,'#8ffff0',0,1.5);
 if(full){flash=Math.max(flash,P.flash*.35);ring(x,y,520,{c:'#ffffff',w:16,life:.45});if(fxArt()&&BIT.nvS)add({k:'nova',x:x+30,y,s:260,life:.3});Snd.play('burst',.45,1.25)}Snd.play('slam',.5+lv*.5);Snd.play('laser')};
/* 풀차지가 지나간 자리: 둘레의 일반 총알만 지운다 */
function waveSweep(s){for(const b of bullets)if(!b.pierce&&!b.dead&&Math.hypot(b.x-s.x,b.y-s.y)<s.r*2+b.r){b.dead=true;star(b.x,b.y,20,{c:'#b8fff4'})}}
/* 모으는 빛: 보이는 크기가 곧 맞는 범위. 일반 적에게는 연사 무기만큼, 보스에게는 절반만 */
const glowR=(p,c)=>lerp(17,62,c)*P.chRange*size(p),glowAt=(p,c)=>{const [x,y]=nose();return [x+p.kx+glowR(p,c)*.55,y]};
function glowTick(p,dt){
 const n=chStep(p.charge);if(n>(p.chn||0)){const [x,y]=glowAt(p,p.charge);ring(x,y,50+n*26,{c:n>3?'#ffffff':'#8ffff0',w:4+n,life:.22});Snd.play('tick',.9,.8+n*.25);p.chp=.16}p.chn=n;p.chp=Math.max(0,(p.chp||0)-dt);
 if(!battle()||(p.cht=(p.cht||0)-dt)>0)return;p.cht=.1;const [x,y]=glowAt(p,p.charge),r=glowR(p,p.charge),d=11.8*P.chMel*(.7+.6*p.charge);
 for(const e of enemies){if(e.dead||e.dying||e.falling||e.x>L+4&&!e.boss&&!e.mid||!touch(e,x,y,r))continue;const a=Math.atan2(e.y-y,e.x-x),q=Math.min(r,Math.hypot(e.x-x,e.y-y));damage(e,d*(e.boss||e.mid?.5:1),x+Math.cos(a)*q,y+Math.sin(a)*q)}}
function drawGlow(p){
 const c=p.charge,n=chStep(c),[x,y]=glowAt(p,c),r=glowR(p,c)*(1+(n>3?.05*Math.sin(time*22):0)+(p.chp>0?p.chp*.9:0)),q=ctx.createRadialGradient(x,y,0,x,y,r);
 q.addColorStop(0,'rgba(255,255,255,.95)');q.addColorStop(.22,n>3?'rgba(235,255,252,.85)':'rgba(143,255,240,.75)');q.addColorStop(.55,'rgba(54,224,192,.3)');q.addColorStop(1,'rgba(54,224,192,.05)');
 ctx.save();ctx.globalAlpha=n?1:.55+.3*Math.sin(time*40);ctx.globalCompositeOperation='lighter';ctx.fillStyle=q;disc(x,y,r);ctx.globalCompositeOperation='source-over';ctx.globalAlpha=n?.75:.4;ctx.strokeStyle=n>3?'#ffffff':'#8ffff0';ctx.lineWidth=n>3?3:1.8;ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.stroke();
 if(n>1){ctx.globalAlpha=.9;ctx.lineWidth=2;ctx.lineJoin='round';const f=Math.floor(time*18);for(let i=0;i<n+1;i++){const a=hash(f*7+i)*TAU;ctx.beginPath();for(let j=0;j<4;j++){const z=a+j*.24,k=r*(.86+.26*hash(f+i*5+j));ctx.lineTo(x+Math.cos(z)*k,y+Math.sin(z)*k)}ctx.stroke()}}
 ctx.restore()}

/* 큰 기믹을 시작하기 전에 날던 총알이 빠져나가기를 기다린다. 그동안 보스는 쏘지 않는다 */
function bxCalm(X,dt,k){if(!BXQUIET.has(k)&&k!=='shadow')return true;X.calm=(X.calm||0)+dt;if(bullets.length+enemies.filter(e=>e.id==='misl'&&!e.dying).length<=5||X.calm>3){X.calm=0;return true}return false}
/* 거세지기를 켠 보스: 패턴은 한 번에 하나, 체력이 줄면 덜 쉬고 총알이 는다. 중간 보스는 같은 패턴을 약하게 쓴다 */
const rageOn=e=>!!(e.boss?P.bRage:e.mid&&P.mRage),bxSoft=e=>!!(e.mid&&P.mRage),rageN=e=>rageOn(e)?(e.mid?.8:1)*[1,1.15,1.3][bxPhase(e)]:1,rageRest=e=>rageOn(e)?[1,.8,.6][bxPhase(e)]:1;
const hasRay=e=>rays.some(r=>r.src===e||r.src.by===e);

/* 차지 막대 옆의 동그란 대쉬 표시: 쉬는 동안 테두리가 차오르고 남은 초가 보인다. 다 차면 빛난다 */
function dashHud(x,y,s){
 const p=player,cd=p?.dcd>0?p.dcd:0,u=cd?1-cd/p.dcm:1,on=!!p&&!p.dying&&!cd,no=p?.dno>0,pop=p?.drd>0?p.drd/.45:0,r=17,A=ctx.globalAlpha;
 ctx.save();ctx.translate(x+(no?rand(-2,2):0),y);ctx.scale(s,s);
 if(on){ctx.globalAlpha=A*(.16+.07*Math.sin(time*5)+pop*.5);ctx.fillStyle='#8ffff0';disc(0,0,r+7+pop*9);ctx.globalAlpha=A}
 ctx.fillStyle=INK;disc(0,0,r+3);ctx.fillStyle=no?'#5a2020':on?'#12463f':'#1c272c';disc(0,0,r);
 if(!on){ctx.fillStyle='#35525a';ctx.beginPath();ctx.moveTo(0,0);ctx.arc(0,0,r-3,-Math.PI/2,-Math.PI/2+TAU*u);ctx.fill()}
 ctx.lineWidth=3.4;ctx.strokeStyle='#3a4a50';ctx.beginPath();ctx.arc(0,0,r-1.6,0,TAU);ctx.stroke();ctx.strokeStyle=no?'#ff5a4a':on?'#8ffff0':'#c3d2d5';ctx.beginPath();ctx.arc(0,0,r-1.6,-Math.PI/2,-Math.PI/2+TAU*u);ctx.stroke();
 if(cd)txt(Math.ceil(cd),0,6.5,18,no?'#ffb0a0':'#ffffff','center',900);
 else{ctx.lineWidth=3.2;ctx.lineCap=ctx.lineJoin='round';ctx.strokeStyle='#ffffff';if(G.vert)ctx.rotate(-Math.PI/2);for(const q of [-5,2.5]){ctx.beginPath();ctx.moveTo(q-1.5,-6);ctx.lineTo(q+4,0);ctx.lineTo(q-1.5,6);ctx.stroke()}if(G.vert)ctx.rotate(Math.PI/2)}
 txt(on?'대쉬 가능':'쿨타임',0,-r-8,11,no?'#ff7a6a':on?'#8ffff0':'#9fb0b4','center');ctx.restore()}
