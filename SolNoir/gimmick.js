'use strict';
/* ---------- 보스 기믹 ----------
   boss.js의 EXTRA에 더한다. 화면 전체를 덮는 공격, 부숴야 하는 암석, 받아치는 광선처럼 규칙이 있는 공격이다.
   규칙: 반드시 먼저 예고하고, 갈 수 있는 거리 안에 안전한 자리를 둔다. "무작위"라고 적힌 것만 매번 자리가 다르다 */
let ZONES=[];
const bxAim=(x,y)=>Math.atan2((player?.y??y)-y,(player?.x??0)-x);
/* 보스가 살아 있는 동안만 남는 광선 자리 */
const bxSrc=(e,x,y)=>({by:e,kx:0,ky:0,pose:{},x,y,get dead(){return e.dead||e.dying}});
const bxHint=(e,k,t)=>{const h=e.hint??={};if((h[k]=(h[k]||0)+1)<=2)say(t,'#ffc83d',1.8)};
/* 예고 시간 안에 닿을 수 있는 거리. 몸을 돌릴 틈을 빼고 넉넉히 잡는다 */
const bxReach=t=>Math.max(60,(t-.45)*P.speed*pwSpd()*.8);
/* 안전지대. type h 가로줄, v 세로줄, c 원. u는 0~1 사이 자리(위→아래, 왼쪽→오른쪽) */
function zoneAdd(e,type,u,u2=.5){
 const [a,b]=openSpan(),t0=[1.9,1.7,1.7,1.7][MS.on?MS.diff:1]*Math.max(.85,DF().tele),R=bxReach(t0),p=player,k=MS.on?MS.diff:1,right=Math.min(L*.5,Math.max(L*.3,e.x-rad(e)-60));
 const z={e,type,t:0,t0,dur:.55,x:0,y:0,w:0};
 if(type==='h'){z.w=Math.min((b-a)*.62,[190,165,150,138][k]);z.y=clamp(clamp(lerp(a,b,u),p.y-R,p.y+R),a+z.w/2,b-z.w/2)}
 else if(type==='v'){z.w=[260,230,210,195][k];z.x=clamp(clamp(lerp(0,right,u),p.x-R,p.x+R),z.w/2+10,Math.max(z.w/2+20,right-z.w/2))}
 else if(type==='g'){// 바둑판. 한 칸만 옮기면 되므로 예고가 짧다
  z.t0=[1.7,1.45,1.35,1.3][k];z.dur=.42;z.a=a;z.n=Math.max(1,Math.min(3,Math.floor((b-a)/125)));z.ch=(b-a)/z.n;z.cw=L/Math.max(3,Math.round(L/185));z.par=u}
 else{z.w=[250,220,205,190][k];const A=Math.min(z.w/2,(b-a)/2);let x=clamp(lerp(0,right,u),z.w/2+10,Math.max(z.w/2+20,right-z.w/2)),y=clamp(lerp(a,b,u2),a+A,b-A),d=Math.hypot(x-p.x,y-p.y);if(d>R){x=p.x+(x-p.x)*R/d;y=p.y+(y-p.y)*R/d}z.x=Math.max(z.w/2+10,x);z.y=clamp(y,a+A,b-A)}
 ZONES.push(z);Snd.play('charge');Snd.play('siren',.35);return z}
const gridRow=(z,y)=>clamp(Math.floor((y-z.a)/z.ch),0,z.n-1),gridCells=z=>{const o=[];for(let c=0;c*z.cw<L-1;c++)for(let r=0;r<z.n;r++)if((c+r)%2===z.par){const y0=r?z.a+r*z.ch:-60,y1=r<z.n-1?z.a+(r+1)*z.ch:S+60;o.push([c*z.cw,y0,z.cw,y1-y0])}return o};
const zoneSafe=(z,x,y)=>z.type==='g'?(Math.floor(x/z.cw)+gridRow(z,y))%2===z.par:z.type==='h'?Math.abs(y-z.y)<z.w/2:z.type==='v'?Math.abs(x-z.x)<z.w/2:Math.hypot(x-z.x,y-z.y)<z.w/2;
const zonesOf=e=>ZONES.some(z=>z.e===e&&z.t<z.t0+z.dur);
/* 여러 번 이어지는 안전지대. pick(i)는 [종류, 자리, 자리2] */
const zoneRun=(e,r,n,pick)=>{if(zonesOf(e))return false;if(r.q>=n)return true;if(r.q===0)bxHint(e,'zone','표시된 곳으로 피하라!');const [t,u,u2]=pick(r.q);zoneAdd(e,t,u,u2);r.q++;return false};
function zoneTick(dt){
 for(const z of ZONES){const was=z.t;z.t+=dt;if(z.e.dead||z.e.dying){z.dead=true;continue}if(z.t>z.t0+z.dur+.25)z.dead=true;
  for(const k of [.95,.55,.22])if(was<z.t0-k&&z.t>=z.t0-k)warnBeep(1.7-k*.7);if(was<z.t0&&z.t>=z.t0){flash=Math.max(flash,P.flash*.35);jolt(P.shakeBig*.8);Snd.play('beam',.8);Snd.play('burst',.5)}
  // 판정은 기체 한가운데 한 점. 눈에 보이는 것보다 너그럽다
  const u=z.t-z.t0;if(u>=.03&&u<z.dur-.06&&player&&!player.dying&&!zoneSafe(z,player.x,player.y))takeHit()}
 ZONES=ZONES.filter(live)}
function zoneShape(z){ctx.beginPath();ctx.rect(-60,-60,L+120,S+120);if(z.type==='g')for(const q of gridCells(z))ctx.rect(...q);else if(z.type==='h')ctx.rect(-60,z.y-z.w/2,L+120,z.w);else if(z.type==='v')ctx.rect(z.x-z.w/2,-60,z.w,S+120);else{ctx.moveTo(z.x+z.w/2,z.y);ctx.arc(z.x,z.y,z.w/2,0,TAU)}}
/* 노란색은 경고, 붉은색은 맞는 동안. 노란색이 화면 끝에서 안전한 자리 쪽으로 차오르다 선에 닿으면 터진다 */
function zoneFill(z,u){ctx.beginPath();
 if(z.type==='h'){const a=z.y-z.w/2,b=z.y+z.w/2;ctx.rect(-60,-60,L+120,(a+60)*u);ctx.rect(-60,S+60-(S+60-b)*u,L+120,(S+60-b)*u)}
 else if(z.type==='v'){const a=z.x-z.w/2,b=z.x+z.w/2;ctx.rect(-60,-60,(a+60)*u,S+120);ctx.rect(L+60-(L+60-b)*u,-60,(L+60-b)*u,S+120)}
 else if(z.type==='g')for(const [x,y,w,h] of gridCells({...z,par:1-z.par})){const k=1-u;ctx.rect(x,y,w,h);ctx.rect(x+w*(1-k)/2,y+h*(1-k)/2,w*k,h*k)}
 else{const R=Math.hypot(Math.max(z.x,L-z.x),Math.max(z.y,S-z.y));ctx.rect(-60,-60,L+120,S+120);ctx.moveTo(z.x+lerp(R,z.w/2,u),z.y);ctx.arc(z.x,z.y,lerp(R,z.w/2,u),0,TAU)}
 ctx.fill('evenodd')}
function drawZones(){
 for(const z of ZONES){ctx.save();const u=clamp(z.t/z.t0,0,1),on=z.t>=z.t0,f=on?clamp(1-(z.t-z.t0-z.dur+.08)/.05,0,1):0,v=z.type==='v';
  ctx.save();zoneShape(z);ctx.clip('evenodd');
  if(!on&&warnArt())zoneWarn(z,u);else if(!on){ctx.fillStyle='#ffd23d';ctx.globalAlpha=.09+.04*Math.sin(time*9);ctx.fillRect(-60,-60,L+120,S+120);ctx.globalAlpha=.3;zoneFill(z,u);if(z.t0-z.t<.1){ctx.globalAlpha=.6;ctx.fillStyle='#ffffff';ctx.fillRect(-60,-60,L+120,S+120)}}
  else if(warnArt())zoneBurst(z,f);
  else{ctx.globalAlpha=f;ctx.fillStyle='#d3122c';ctx.fillRect(-60,-60,L+120,S+120);
   for(let i=0;i<46;i++){const h=hash(i*3+1),q=hash(i*7+2),l=180+hash(i)*420,s=mod(q*1.7-time*(2.2+h*2.4),1.7)-.35;ctx.globalAlpha=f*(.35+.6*hash(i+5));ctx.fillStyle=i%3?'#ffb08a':'#ffffff';const T=3+hash(i+9)*13;if(v)ctx.fillRect(h*L,(1-s)*S-l/2,T,l);else ctx.fillRect(s*L-l/2,h*S,l,T)}}
  ctx.restore();
  // 안전한 자리의 테두리와 안쪽을 가리키는 화살표
  const c=on?'#ffffff':'#7dffb0';ctx.globalAlpha=on?f:.55+.45*Math.sin(time*14);if(!on&&warnArt()){ctx.globalAlpha=.8+.2*Math.sin(time*14);safeEdge(z)}else if(warnArt())beamLine(()=>zoneEdge(z),7*(1+.1*Math.sin(time*70)),BEAMR);else{ctx.strokeStyle=c;ctx.lineWidth=on?6:3.5;ctx.beginPath();
  if(z.type==='g')for(const q of gridCells(z))ctx.rect(...q);else if(z.type==='h'){for(const s of [-1,1]){ctx.moveTo(-60,z.y+s*z.w/2);ctx.lineTo(L+60,z.y+s*z.w/2)}}else if(v){for(const s of [-1,1]){ctx.moveTo(z.x+s*z.w/2,-60);ctx.lineTo(z.x+s*z.w/2,S+60)}}else ctx.arc(z.x,z.y,z.w/2,0,TAU);ctx.stroke()}
  if(!on){ctx.fillStyle=c;const b=8*Math.sin(time*10),tri=(x,y,a)=>{ctx.save();ctx.translate(x,y);ctx.rotate(a);if(uiArt()){bit('z_safe',22);ctx.restore();return}ctx.beginPath();ctx.moveTo(16,0);ctx.lineTo(-8,-13);ctx.lineTo(-8,13);ctx.fill();ctx.restore()};
   if(z.type==='g');else if(z.type==='h')for(let x=80;x<L;x+=170){tri(x,z.y-z.w/2-26+b,Math.PI/2);tri(x,z.y+z.w/2+26-b,-Math.PI/2)}
   else if(v)for(let y=70;y<S;y+=130){tri(z.x-z.w/2-26+b,y,0);tri(z.x+z.w/2+26-b,y,Math.PI)}
   else for(let i=0;i<8;i++){const a=i*TAU/8,r=z.w/2+28-b;tri(z.x+Math.cos(a)*r,z.y+Math.sin(a)*r,a+Math.PI)}
   ctx.globalAlpha=.09;ctx.fillStyle='#7dffb0';if(z.type==='g')for(const q of gridCells(z))ctx.fillRect(...q);else if(z.type==='h')ctx.fillRect(-60,z.y-z.w/2,L+120,z.w);else if(v)ctx.fillRect(z.x-z.w/2,-60,z.w,S+120);else disc(z.x,z.y,z.w/2)}
  ctx.restore()}
 for(const r of rays)if(r.clk&&r.t<r.t0){const [x,y,a]=rayPos(r);ctx.save();ctx.strokeStyle=ctx.fillStyle='#ffc83d';ctx.globalAlpha=.55+.4*Math.sin(time*14);for(const [C,W,K] of [[INK,17,1.35],['#ffd84a',9,1]])for(const R of [100,190]){const z=a+r.clk*.8;ctx.strokeStyle=ctx.fillStyle=C;ctx.lineWidth=W;ctx.beginPath();ctx.arc(x,y,R,a,z,r.clk<0);ctx.stroke();ctx.save();ctx.translate(x+Math.cos(z)*R,y+Math.sin(z)*R);ctx.rotate(z+r.clk*Math.PI/2);if(uiArt()){if(K===1){ctx.globalAlpha=.95;bit('z_spin',27)}ctx.restore();continue}ctx.scale(K,K);ctx.beginPath();ctx.moveTo(30,0);ctx.lineTo(-10,-21);ctx.lineTo(-10,21);ctx.fill();ctx.restore()}ctx.restore()}
 for(const e of enemies){if(e.dead||e.dying)continue;
  if(e.id==='nest'&&battle()&&!e.hush&&e.et){// 장어가 지나갈 길
   const W=LEG+GAP,n=Math.floor(e.et/W),u=e.et-n*W,[a,b,c,d]=LEGS[n%LEGS.length],t0=u<GAP?0:(u-GAP)/LEG,al=u<GAP?clamp(u/GAP*1.6,0,1):1-t0,z=zz(e);ctx.save();
   for(let i=0;i<30;i++){const t=(i+mod(time*2.5,1))/30;if(t<t0)continue;const q=bez(HOLES[a],b,c,HOLES[d],t),X=e.x+e.kx+q[0]*z,Y=e.y+q[1]*z;ctx.globalAlpha=al*.35;ctx.fillStyle=INK;disc(X,Y,9);ctx.globalAlpha=al*.9;ctx.fillStyle='#ff9a6a';disc(X,Y,5.5)}ctx.restore()}
  if(e.core){const u=clamp(e.cr/e.fuse,0,1),r=rad(e)+14,hot=u>.6&&Math.sin(time*(18+u*30))>0;ctx.save();ctx.globalAlpha=.35+.5*u;ctx.fillStyle='#ff2a3a';ctx.globalCompositeOperation='lighter';if(!artOn('gad'))disc(e.x,e.y,rad(e)*(.35+.4*u+(hot?.12:0)));ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;ctx.lineWidth=9;ctx.strokeStyle=INK;ctx.beginPath();ctx.arc(e.x,e.y,r,0,TAU);ctx.stroke();ctx.lineWidth=5;ctx.strokeStyle=hot?'#ffffff':u>.6?'#ff3a4a':'#ffb02e';ctx.beginPath();ctx.arc(e.x,e.y,r,-Math.PI/2,-Math.PI/2+TAU*(1-u));ctx.stroke();ctx.restore()}
  const g=e.gens?.filter(q=>!q.dead&&!q.dying);if(g?.length){ctx.save();ctx.globalAlpha=.4+.2*Math.sin(time*12);ctx.strokeStyle='#8a7aff';ctx.lineWidth=4;for(const q of g){ctx.beginPath();ctx.moveTo(e.x,e.y);ctx.quadraticCurveTo((e.x+q.x)/2,(e.y+q.y)/2+30*Math.sin(time*5+q.gi),q.x,q.y);ctx.stroke()}ctx.globalAlpha=.16+.06*Math.sin(time*9);ctx.fillStyle='#8a7aff';disc(e.x,e.y,Math.min(S*.42,rad(e)*1.25));ctx.restore()}}}
/* 보호막: 발생기가 하나라도 남아 있으면 보스가 피해를 안 받는다 */
function bxShield(e,x,y){if(!e.gens.some(q=>!q.dead&&!q.dying)){e.gens=null;return false}if(Math.random()<.4){star(x,y,26,{c:'#b0a4ff'});sparks(x,y,2*P.sparks,240,'#b0a4ff',Math.PI,1)}return true}
const genPath=(e,dt)=>{e.nofire=true;const b=e.own2;if(b.dead||b.dying||e.age>13){finish(e);return 0}e.x+=(e.gx-e.x)*Math.min(1,dt*2.4);e.y+=(e.gy+Math.sin(e.age*1.8+e.gi*2)*26-e.y)*Math.min(1,dt*2.4);return 0};
/* 큰 암석: 둥둥 떠다니는 시한폭탄. 크기는 무작위(난이도가 높고 보스 체력이 적을수록 큰 것이 잘 나온다). 풀차지와 폭탄에는 한 방 */
const CORES=[{scale:1.6,hp:.5,n:50},{scale:2.15,hp:.75,n:90},{scale:2.7,hp:1,n:130}];
const corePath=(e,dt)=>{e.nofire=true;const b=e.own2;if(b.dead||b.dying||beam||well||cut?.fired){e.hp=0;finish(e);return 0}e.cr+=dt;
 const [a,c]=openSpan(),r=Math.min(rad(e),(c-a)/2-12),x0=L*.42,x1=Math.max(x0+60,Math.min(L*.72,b.x-90-r));
 if(!(e.wp>0)||Math.hypot(e.gx-e.x,e.gy-e.y)<30){e.wp=rand(1.4,2.6);e.gx=rand(x0,x1);e.gy=rand(a+r,c-r)}e.wp-=dt;const d=Math.max(1,Math.hypot(e.gx-e.x,e.gy-e.y)),v=e.x>x1+40?230:78,k=Math.min(1,dt*(e.x>x1+40?3:1.3));
 e.ux=(e.ux||0)+((e.gx-e.x)/d*v-(e.ux||0))*k;e.uy=(e.uy||0)+((e.gy-e.y)/d*v-(e.uy||0))*k;if(e.y<=a+r&&e.uy<0||e.y>=c-r&&e.uy>0)e.uy*=-.6;
 e.x+=e.ux*dt;e.y=clamp(e.y+(e.uy+Math.sin(e.cr*2.6)*14)*dt,a+r,c-r);e.rot+=dt*(.25+e.cr*.12);
 if(e.cr>e.fuse-1.6&&!e.wrn){e.wrn=1;Snd.play('siren',.6)}if(e.cr>e.fuse*.6)e.jit=Math.max(e.jit,.06);
 if(e.cr>=e.fuse){e.dead=true;boom(e.x,e.y,rad(e)*2.4);ring(e.x,e.y,rad(e)*6,{w:20,life:.6,c:'#ff3a4a'});debris(e.x,e.y,10+e.nb*.12,520,KIND.rock.cols,14);flash=Math.max(flash,P.flash*.4);jolt(P.shakeBig*1.2);Snd.play('killbig');bxBurst.push({x:e.x,y:e.y,t:0,q:0,nb:e.nb})}return 0};
let bxBurst=[];
function burstTick(dt){for(const b of bxBurst){b.t+=dt;while(b.q<5&&b.t>=b.q*.22){b.q++;const n=Math.round(b.nb/5*Math.min(1.5,Math.max(.7,DF().n)));for(let i=0;i<n;i++){foe(b.x,b.y,Math.random()*TAU,130+Math.random()*190,Math.random()<.3?'big':'orb');bullets[bullets.length-1].pierce=dfi()>1||i%5>1/* 쉬움·보통은 열에 넷이 막을 수 있는 탄 */}Snd.play('missile')}if(b.q>=5)b.dead=true}bxBurst=bxBurst.filter(live)}
/* 그림자가 따라오는 길. 처음에는 왼쪽 밖에서 들어온다 */
const shadowPath=(e,dt)=>{e.nofire=true;const h=e.run.h,b=e.own2;if(b.dead||b.dying||e.run.t>7.6||!player||player.dying){e.dead=true;ring(e.x,e.y,120,{c:'#ff4a6a',w:5});return 0}
 const q=h[Math.max(0,h.length-1-Math.round(e.lag/Math.max(dt,.004)))];if(!q)return 0;const u=clamp(e.age/e.lag,0,1);e.x=lerp(-40,q[0],u*u);e.y=q[1];if(Math.random()<dt*22)add({k:'glow',x:e.x,y:e.y,s:34,life:.4,c:'#ff2a4a'});return 0};
/* 줄지어 달려드는 암석: 앞에 멈춰 높이를 맞춘 뒤 돌진한다 */
const rushPath=(e,dt)=>{e.nofire=true;const w=.75*DF().tele;if(e.age<.9){e.x+=(L*.86-e.x)*Math.min(1,dt*4);if(player)e.y+=(clamp(player.y+e.of,30,S-30)-e.y)*Math.min(1,dt*5)}else if(e.age<.9+w){e.jit=.08;if(!e.lk){e.lk=1;addRay(bxSrc(e,e.x,e.y),{w:rad(e)*1.7,t0:w/DF().tele,dur:.01,len:L})}}else e.x-=620*Math.min(1,(e.age-.9-w)*4+.2)*dt;e.rot-=dt*(e.lk?9:2);return 0};
/* 받아치는 광선. 끝까지 모은 차지포를 광선에 쏘면 되돌려 보낸다 */
function duelTick(e,r){const q=r.ray;if(!q||q.dead)return;if(player)player.ccd=0;/* 꼭 필요한 무기라 바로 쓸 수 있게 한다 */const [x,y]=rayPos(q);for(const s of shots)if(s.k==='wave'&&!s.dead&&s.lv>=.7&&Math.abs(s.y-y)<q.w/2+s.r*.6&&s.x>player.x+60&&q.t>.25){
  s.dead=true;q.dead=true;rays=rays.filter(k=>k!==q);const d=Math.min(e.hp-1,e.max*.07);if(d>0){hitScore(e,d,x,y);e.hp-=d;e.pose.hp=clamp(e.hp/e.max,0,1)}e.fl=.2;e.hv=true;ST.score+=5000;
  add({k:'nova',x:s.x,y,s:420,life:.4});ring(s.x,y,520,{w:20,life:.5,c:'#b8fff4'});sparks(s.x,y,50*P.sparks,820,'#8ffff0',0,1.2);boom(x,y,130);halt(P.stopBig);jolt(P.shakeBig*1.2);flash=Math.max(flash,P.flash*.6);slow=Math.max(slow,.25);Snd.play('killbig');Snd.play('slam');say('받아쳤다! +5,000','#8ffff0',1.6);for(const b of bullets){b.dead=true;star(b.x,b.y,20)}return}}
const bxHat=(i,k=.37,o=.2)=>(o+i*k)%1;
Object.assign(EXTRA,{
 zoneH(e,r){return zoneRun(e,r,3,q=>['h',[.12,.88,.5,.88,.12,.3][(r.i*3+q)%6]])},
 zoneV(e,r){return zoneRun(e,r,3,q=>['v',[.1,.95,.45,.95,.1,.6][(r.i*3+q)%6]])},
 zoneR(e,r){return zoneRun(e,r,3,()=>[Math.random()<.5?'h':'v',Math.random()])},
 zoneC(e,r){return zoneRun(e,r,3,()=>['c',Math.random(),Math.random()])},
 grid(e,r){return zoneRun(e,r,MS.on&&MS.diff>1?5:4,q=>['g',(q+r.i)%2])},
 // 시계 바늘: 가운데를 축으로 도는 두 줄 광선. 바늘을 따라 돌면 안 맞는다
 clock(e,r){if(!r.o){r.o=1;const [a,b]=openSpan(),X=L*.35,Y=(a+b)/2,p=player,s=r.i%2?-1:1,A=Math.atan2(p.y-Y,p.x-X)-s*.9;for(const k of [0,Math.PI])addRay(bxSrc(e,X,Y),{a:A+k,a1:A+k+s*2.9,w:20,t0:1.5,dur:5.2,clk:s});bxHint(e,'clock','바늘을 따라 돌아라!')}
  return bxEvery(r,1.15,5,q=>{if(q<2)return;const [x,y]=bxMuz(e);foe(x,y,bxAim(x,y),170)})&&r.t>7},
 // 그림자: 내가 지나온 길을 그대로 따라온다. 멈추면 따라잡힌다
 shadow(e,r){if(!r.o){r.o=[];r.h=[];for(let i=0;i<(MS.on&&MS.diff===3?2:1);i++){const q=mkEnemy('echo',-40,player.y,{path:shadowPath,own2:e,run:r,lag:1.25+i*.95,flipX:true,nofire:true});r.o.push(q);enemies.push(q)}bxHint(e,'shadow','그림자가 쫓아온다! 계속 움직여라');Snd.play('charge')}
  r.h.push([player.x,player.y]);return r.t>8},
 core(e,r){if(!r.o){const v=Math.random()+(dfi()-1)*.12+(e.sun?0:bxPhase(e)*.15),z=CORES[bxSoft(e)||v<.42?0:v<.85?1:2];r.o=mkEnemy('rock',Math.min(L+40,e.x-20),e.y,{path:corePath,core:true,own2:e,cr:0,fuse:[9,8,7.5,7][dfi()],scale:z.scale,nb:z.n,nofire:true,rot:0});r.o.hp=r.o.max=COREHP*z.hp*DF().hp;enemies.push(r.o);bxHint(e,'core','암석을 부숴라! 풀차지나 폭탄은 한 방');Snd.play('charge')}return r.o.dead||r.o.dying||!enemies.includes(r.o)},
 duel(e,r){if(!r.o){r.o=1;const [a,b]=openSpan(),w=Math.min(S*.36,(b-a)*.38),y=clamp(player.y,a+w*.5,b-w*.5);addRay(bxSrc(e,e.x-20,y),{w,t0:clamp(2.3*DF().tele,1.9,2.7)/DF().tele,dur:1.5,duel:true});r.ray=rays[rays.length-1];bxHint(e,'duel','차지포를 크게 모아 받아쳐라!')}duelTick(e,r);return r.ray.dead||!rays.includes(r.ray)},
 cage(e,r){if(!r.o){r.o=1;const p=player,[a,b]=openSpan(),h=Math.min(135,(b-a)/2-14),x=clamp(p.x,190,L*.5),y=clamp(p.y,a+h,b-h);for(const s of [-1,1]){addRay(bxSrc(e,L+20,y+s*h),{w:20,t0:1.05,dur:3.4});if(x+s*170>30)addRay(bxSrc(e,x+s*170,-20),{a:Math.PI/2,w:20,t0:1.05,dur:3.4,len:S+60})}bxHint(e,'cage','갇혔다! 안에서 피하라')}
  return bxEvery(r,.62,6,q=>{if(q<2)return;const [x,y]=bxMuz(e),a=bxAim(x,y);for(const s of q%2?[0]:[-.05,.05]){foe(x,y,a+s,185);bullets[bullets.length-1].pierce=true}Snd.play('missile',.6)})&&r.t>4.5},
 squeeze(e,r){return bxEvery(r,1,1,()=>{for(const s of [-1,1])addRay(e,{ox:-20*size(e),a:Math.PI+s*1.02,a1:Math.PI+s*.24,w:34,t0:1.1,dur:1.6})})},
 pillar(e,r){const k=dfi();return bxEvery(r,[.7,.55,.42,.42][k],bxSoft(e)?3:5,()=>addRay(bxSrc(e,clamp(player.x,60,L*.6),-20),{a:Math.PI/2,w:52,bolt:true,t0:[1.5,1.25,1,1][k]/DF().tele,dur:.35,len:S+60}))},
// 노란 번개: 세로줄이 하나 건너 하나씩 번갈아 친다. 옆 칸으로 옮겨 다니면 안 맞는다. 어려움부터 가로줄이 섞인다
 volt(e,r){const k=dfi(),T=[1.5,1.3,1.1,1][k],N=bxSoft(e)?2:[2,3,3,4][k];if(!r.o){r.o=1;bxHint(e,'volt','노란 줄 사이로 피하라!')}
  return bxEvery(r,T+.12,N,q=>{const m=k>2?q>>1:q,o={volt:true,t0:T/DF().tele,dur:.4};if(k>1&&q%2===(k>2?1:0)&&q){const [a,b]=openSpan(),n=Math.max(4,Math.round((b-a)/105)),g=(b-a)/n;for(let i=(m+r.i)%2;i<n;i+=2)addRay(bxSrc(e,L+20,a+g*(i+.5)),{...o,w:Math.min(50,g*.5)});return}
   for(let i=(m+r.i)%2,x;(x=65+i*130)<L*.8;i+=2)addRay(bxSrc(e,x,-20),{...o,a:Math.PI/2,w:62,len:S+60})})&&r.t>(T+.12)*N+.5},
 homing(e,r){return bxEvery(r,.3,Math.min(8,bxCnt(4)),q=>{const [x,y]=bxMuz(e);enemies.push(mkEnemy('misl',x,y,{h:Math.PI+[-1.1,1.1,-.6,.6][q%4],path:mislPath}));Snd.play('missile',.7)})},
 stop(e,r){return bxEvery(r,1.1,2,q=>{const [X,Y]=bxAt(e),n=bxCnt(16);for(let i=0;i<n;i++){foe(X,Y,(i+q*.5)*TAU/n,260);const b=bullets[bullets.length-1],V=Math.hypot(b.vx,b.vy),A=Math.atan2(b.vy,b.vx);b.up=(b,dt)=>{b.st=(b.st||0)+dt;if(b.st<.75){const k=Math.pow(.06,dt);b.vx*=k;b.vy*=k}else if(b.st>1.35&&!b.go){b.go=1;const a=player&&Math.hypot(b.x-player.x,b.y-player.y)<170?A:bxAim(b.x,b.y);// 코앞에 멈춘 탄은 가던 길로 간다
    b.vx=Math.cos(a)*V*.85;b.vy=Math.sin(a)*V*.85;star(b.x,b.y,18,{c:'#ffd38a'})}}}ring(X,Y,130,{c:'#ffb38a',w:5});Snd.play('missile')})},
 bounce(e,r){return bxEvery(r,.75,3,q=>{const [x,y]=bxMuz(e),n=bxCnt(7);for(let i=0;i<n;i++)bounceShot(x,y,Math.PI+(i-(n-1)/2)*.25+(q%2)*.12,190);star(x,y,60,{c:'#ffd38a'});Snd.play('missile')})},
 split(e,r){return bxEvery(r,.9,3,q=>{const [x,y]=bxMuz(e);for(const s of q%2?[-.35,.35]:[-.6,0,.6])splitShot(x,y,Math.PI+s,225,Math.max(5,bxCnt(7)),.95);star(x,y,60,{c:'#ffb38a'});Snd.play('missile')})},
 pull(e,r){if(!r.o){r.o=1;bxHint(e,'pull','빨려 들어간다! 뒤도 조심');Snd.play('gravity')}const p=player,dt=r.dt||0;if(p&&!p.dying){p.x+=clamp(e.x-p.x,-1,1)*100*dt;p.y+=clamp((e.y-p.y)/200,-1,1)*45*dt}
  if(p&&Math.random()<dt*70){const y=Math.random()*S,x=Math.random()*L*.6;add({k:'gather',x:e.x,y:e.y,tx:e.x-p.x,ty:e.y-p.y,sx:x-e.x,sy:y-e.y,life:.5,s:4})}
  return bxEvery(r,.5,8,q=>{for(let j=0;j<2;j++){const y=S*(.06+.88*bxHat(q+j*3+r.i,.29,.13));for(let k=0;k<3;k++)add({k:'glow',x:8+k*14,y,s:44-k*10,life:.55,c:'#ff5a3a'});late(e,.55,()=>foe(-14,y,Math.atan2(e.y-y,e.x)*.7,165))}})&&r.t>4.2},
 tunnel(e,r){if(!r.o){r.o=1;const [a,b]=openSpan();r.a=a;r.b=b;r.X=Math.min(e.x-60,L*.74)}const G0=[205,188,176,164][MS.on?MS.diff:1],m=(r.a+r.b)/2,A=Math.max(0,Math.min(95,(r.b-r.a-G0)/2-12));
  return bxEvery(r,.13,36,q=>{const t=q*.13,g=lerp((r.b-r.a)*.9,G0,clamp(t/1.1,0,1)),c=m+Math.sin(Math.max(0,t-.9)*1.9)*A*(r.i%2?-1:1);for(const s of [-1,1])for(const k of [0,42]){const y=c+s*(g/2+k);if(y>r.a-10&&y<r.b+10){foe(r.X,y,Math.PI,205,'big');bullets[bullets.length-1].pierce=true}}if(q%4===0)Snd.play('missile',.4)})&&r.t>7},
 rush(e,r){return bxEvery(r,.55,Math.min(9,bxCnt(5)),q=>{const k=mkEnemy('rock',L+50,S*bxHat(q),{path:rushPath,scale:1.15,of:[0,-60,60][q%3],nofire:true});k.hp=k.max=60*DF().hp;enemies.push(k);Snd.play('missile',.5)})},
 shield(e,r){if(!r.o){r.o=1;const [a,b]=openSpan();e.gens=[.16,.5,.84].map((u,i)=>{const g=mkEnemy('mine',e.x-40,e.y,{path:genPath,own2:e,gi:i,gx:L*(i===1?.52:.62),gy:lerp(a,b,u),scale:1.5,nofire:true});g.hp=g.max=GENHP*DF().hp;enemies.push(g);return g});bxHint(e,'shield','보호막! 발생기부터 부숴라');Snd.play('charge')}return r.t>2.5},
 stream(e,r){return bxEvery(r,.11,7,()=>{const [x,y]=bxMuz(e);foe(x,y,bxAim(x,y),215);Snd.play('missile',.35)})},
 petal(e,r){return bxEvery(r,.75,bxSoft(e)?2:3,q=>{const [x,y]=bxAt(e),n=bxCnt(24);for(let i=0;i<n;i++){const a=i*TAU/n+q*.2;foe(x,y,a,105+95*Math.abs(Math.sin(a*3+q)))}ring(x,y,120,{c:'#ff9ac0',w:5});Snd.play('missile')})},
 double(e,r){return bxEvery(r,.24,14,q=>{const [x,y]=bxAt(e),n=bxCnt(3);for(const s of [-1,1])for(let i=0;i<n;i++){foe(x,y,s*q*.21+i*TAU/n,160);bullets[bullets.length-1].up=(b,dt)=>{if((b.cv=(b.cv||0)+dt)>2.2)return;const c=Math.cos(s*.45*dt),k=Math.sin(s*.45*dt),v=b.vx;b.vx=v*c-b.vy*k;b.vy=v*k+b.vy*c}}if(q%3===0)Snd.play('missile',.4)})}
});
const COREHP=1250,GENHP=260;
/* 이 공격을 하는 동안 보스의 평소 공격은 쉰다 */
const BXQUIET=new Set(['zoneH','zoneV','zoneR','zoneC','grid','clock','cage','tunnel','duel','pull','volt']);
{const T=rayTick;rayTick=function(dt){T(dt);zoneTick(dt);burstTick(dt)}
 const D=drawRays;drawRays=function(){drawZones();D()}
 const C=clearWorld;clearWorld=function(){ZONES=[];bxBurst=[];C()}}

/* ---------- 패턴 목록 ----------
   한 줄 글로 저장한다: "ray:3,wall:4:1" = 광선을 쓰고 3초 쉬고, 총알 벽을 쓰고 4초 쉬고, 처음부터 다시.
   셋째 숫자는 언제부터 쓰는지: 없으면 처음부터, 1 체력 2/3부터, 2 체력 1/3부터
   넷째 숫자는 나오는 난이도: 없으면 언제나, 1 보통부터, 2 어려움부터, 3 지옥만
   "petal+aim:2"처럼 쓰면 두 패턴을 겹쳐 쓴다. 화면 전체를 쓰는 기믹(BXQUIET)은 겹치지 않는다 */
const PATMAX=16,patParse=s=>String(s||'').split(',').map(q=>{const [k,...r]=q.split(':'),[a,c]=k.split('+');return [a,c,...r]}).filter(([k])=>Object.hasOwn(EXTRA,k)).slice(0,PATMAX).map(([k,c,t,p,d])=>[k,Number.isFinite(+t)&&+t>0?clamp(+t,.5,20):3,p==='1'?1:p==='2'?2:0,'123'.includes(d||'x')?+d:0,patCo(k,c)?c:'']);
/* 겹칠 수 있는 짝인지 */
function patCo(k,c){return !!c&&c!==k&&Object.hasOwn(EXTRA,c)&&!BXQUIET.has(k)&&!BXQUIET.has(c)}
const PATLV=['','보통부터','어려움부터','지옥만'];
const patStr=a=>a.map(([k,t,p,d,c])=>k+(patCo(k,c)?'+'+c:'')+':'+ +(+t).toFixed(1)+(p||d?':'+(p||0):'')+(d?':'+d:'')).join(','),patFix=s=>patStr(patParse(s));
const patName=k=>PATS.flatMap(q=>q[1]).find(q=>q[0]===k)?.[1]||k,patText=s=>patParse(s).map(([k,t,p,d,c])=>patName(k)+(c?' + '+patName(c):'')+'('+t+'초'+(p?p===1?', 중반부터':', 막판':'')+(d?', '+PATLV[d]:'')+')').join(' → ')||'없음';
/* 예전 방식(패턴 1, 2와 공통 간격)으로 저장한 값을 목록으로 옮긴다. 처음 값 그대로였으면 새 처음 값을 쓴다 */
function patOld(q,i){if(q)for(const s of 'mb'){if(q[s+'Pat']!==undefined||q[s+'P1']===undefined&&q[s+'P2']===undefined&&q[s+'PT']===undefined)continue;const d=s==='b'&&i===0?['ray','wall',3.2]:['none','none',5],p=[q[s+'P1']??d[0],q[s+'P2']??d[1],q[s+'PT']??d[2]];if(p.every((v,j)=>v===d[j]))continue;q[s+'Pat']=patStr(p.slice(0,2).filter(k=>Object.hasOwn(EXTRA,k)).map(k=>[k,p[2]]))}return q}
/* 포드가 총알을 막은 뒤 다시 준비되는 동안 고리가 차오른다 */
function drawPodRest(){const m=podRest();if(!P.podGuard||!(pod.rest>0)||m<.2)return;ctx.save();ctx.lineWidth=3;ctx.strokeStyle='#8ffff0';ctx.globalAlpha=.8;ctx.beginPath();ctx.arc(pod.x,pod.y,27*pod.scale*size(pod),-Math.PI/2,-Math.PI/2+TAU*(1-pod.rest/m));ctx.stroke();ctx.restore()}

/* ---------- 검은 태양의 공격 ----------
   히든 스테이지 도중에 보스 없이 기믹이 나온다. 구간표에 [거리,'sun',{k:패턴}]으로 적는다.
   화면 전체를 쓰는 기믹이면 끝날 때까지 새 적이 안 나오고, 남은 적도 쏘지 않는다 */
DO.sun=o=>{MS.sun={k:o.k,q:BXQUIET.has(o.k),t:o.w??1.5,r:null,ok:MS.deaths,hp:ST.hp,e:{id:'rock',sun:1,x:L+30,y:S/2,kx:0,ky:0,hp:1,max:1,scale:1,age:9,pose:{},hint:{}}};say('검은 태양이 눈을 뜬다','#ffd06a',1.8);Snd.play('siren',.6);ring(L*.7,S*.4,520,{c:'#ffb83a',w:10,life:.8})};
function sunTick(dt){
 const s=MS.sun;if(!s)return;if(MS.state!=='play'||!player||player.dying||MS.hold){s.e.dead=true;MS.sun=null;return}
 s.e.x=L+30;if(!s.r){s.t-=dt;if(s.t<=0&&bxCalm(s,dt,s.k)){s.n=MS.i;s.r={k:s.k,t:0,q:0,i:s.n%6};}return}
 s.r.t+=dt;s.r.dt=dt;if(!EXTRA[s.k](s.e,s.r))return;MS.sun=null;if(MS.deaths===s.ok&&ST.hp>=s.hp){const v=Math.round(5000*DF().score/10)*10;ST.score+=v;say('일식 돌파! +'+v.toLocaleString(),'#8ffff0',1.4);Snd.play('check')}}
{const M=msTick;msTick=function(dt){M(dt);sunTick(dt)};const C=clearWorld;clearWorld=function(){MS.sun=null;C()};
 const U=updateEnemy;updateEnemy=function(e,dt){if(!MS.sun?.q||bossRole(e))return U(e,dt);const o=G.peace;G.peace=true;try{U(e,dt)}finally{G.peace=o}}}
const PAT7='pull:2,petal+stream:1.8,rush:2,double:1.8,core:2:1,zoneC:2:1,spiral+pillar:1.8:1:2,stop+aim:1.8:2,squeeze:1.8:2,clock:2:2:3,rush+homing:1.8:2:2';
/* 처음 값이 바뀐 패턴: 예전 처음 값 그대로 저장돼 있으면 새 값으로 넘어온다 */
/* 노란 번개(volt)를 넣기 전의 보스 목록. 저장된 값이 이것과 같으면 새 처음 값을 쓴다 */
const PAT9={0:'ray:2.5,wall:2.5,pillar:2.5,core:2.5:0:1,petal:2.5:0:2,zoneH:2.5:0:2,duel:2.5:0:3,cage:2.5:0:3',3:'bounce+homing:2,zoneV:2,rush:2,fan+pillar:1.8,cage:2:1,petal+aim:1.8:1,tunnel:2:1,spiral+ray:1.8:1:2,duel:2:2,squeeze+stream:1.8:2,grid:2:2:3',4:'petal:2,core:2.2,double+pillar:1.8,zoneC:2:1,shield:2:1,cage:2:1,spiral+aim:1.8:1:2,stop+homing:1.8:2,zoneR:2:2,ring+ray:1.8:2:2,shadow:2:2:3',5:'ray+fan:1.6,shadow+petal:1.8,wall:1.8,pull:1.8,rush+homing:1.6,grid:1.8:1,shield+pillar:1.8:1,bounce+aim:1.6:1,tunnel:1.8:1,shadow+stop:1.8:1:3,duel:1.8:2,core+pillar:1.8:2,zoneC:1.8:2,squeeze+homing:1.6:2,clock:1.8:2:3'};
const PAT6=[['fan:2.2,pillar:2.4,homing:2.8,stop:2.4:1','ray:1.8,wall:2.4,core:2,petal:1.8,zoneH:2:1,stop:2:1,duel:2:1,squeeze:1.8:2,rush:2:2'],['spiral:2.4,stop:2.4,double:2.6:1','pull:2,petal:1.8,rush:2.2,core:2:1,zoneC:2:1,double:2:1,stop:1.8:2,squeeze:2:2'],['aim:2.2,homing:2.6,split:2.6:1','homing:2.4,pillar:2,stream:1.8,duel:2.2:1,shield:2.4:1,zoneV:2.4:2,bounce:2:2'],['pillar:2.4,split:2.4,bounce:2.6:1','bounce:2,zoneV:2,rush:2.2,cage:2:1,petal:2:1,tunnel:2:1,duel:2:2,squeeze:1.8:2'],['ring:3,stop:3.2,petal:3.4:1','petal:2,shield:2.2,pillar:2,zoneC:2:1,core:2:1,cage:2:1,zoneR:2:2,double:1.8:2'],['homing:2.4,split:2.4','pull:2,duel:2,petal:1.8,zoneR:2:1,tunnel:2:1,shield:2.2:1,core:2:2,double:1.8:2'],['stop:2.4,wall:2.6','petal:1.8,zoneC:2,cage:2,duel:2:1,tunnel:2:1,double:1.8:1,zoneR:2:2,core:2:2']];
const patNew=(q,i)=>{if(q)['mPat','bPat'].forEach((k,j)=>{if(typeof q[k]==='string'&&patFix(q[k])===PAT6[i]?.[j])delete q[k]})};
