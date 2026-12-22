'use strict';
/* ---------- 파워업: 포드 단계, 크리스털 레이저 3종, 비트, 유도탄, 가속 ---------- */
const PW={lv:1,laser:null,bits:0,missile:0,speed:0,lt:0,mt:0};let bits=[];
const pwReset=()=>{podStep=0;Object.assign(PW,{lv:MS.on?0:1,laser:null,bits:0,missile:0,speed:0,lt:0,mt:0});bits=[];if(MS.on)pod=null;podFill();PE.get=0};
/* 격추됐을 때: 한 단계씩만 잃는다(쉬움은 안 잃음) */
function pwLose(){if(P.loseMode==='none'||DF().soft)return;if(P.loseMode==='all'){pwReset();return}PW.lv=Math.max(Math.min(1,PW.lv),PW.lv-1);for(const k of ['bits','missile','speed'])PW[k]=Math.max(0,PW[k]-1)}
/* 넓은 전장에서는 화면에서 느껴지는 속도가 줄지 않게 조금 더 빨라진다 */
const pwSpd=()=>(1+PW.speed*.16)*(MS.on&&fieldZ<1?fieldZ**-.5:1),podHave=()=>MS.on?PW.lv>0:P.podOn;
const ITEM={bomb:'#ffc83d',hp:'#58d67c',red:'#ff5a4a',blue:'#4fa8ff',yellow:'#ffd23d',bit:'#8ffff0',missile:'#ff9a3a',speed:'#c9a2ff',energy:'#36e0c0'};
if(SPR.item?.hp)ITEM.hp='#ff7ac0';// 심장 캡슐에 맞춰 분홍빛
const LNAME={red:'나선 레이저',blue:'반사 레이저',yellow:'지형 레이저'};
function pwGet(k){
 if(LNAME[k]){const had=PW.lv;PW.lv=Math.min(4,PW.lv+1);if(had===4&&PW.laser===k){ST.score+=3000;say('+3,000',ITEM[k]);return}
  PW.laser=k;if(!had){say(`포드! ${kn('podD')} 거리 · ${kn('podF')} 앞뒤 바꾸기`,'#8ffff0',2.4);return}say('포드 '+(PW.lv===4?'최대':'레벨 '+PW.lv)+' · '+LNAME[k],ITEM[k],1.5);return}
 if(k==='bit'){if(PW.bits<2){PW.bits++;say('비트 +1',ITEM.bit)}else ST.score+=3000}
 if(k==='missile'){if(PW.missile<3){PW.missile++;say(['','유도탄 2발','유도탄 4발','유도탄 최대 · 더 자주'][PW.missile],ITEM.missile)}else ST.score+=3000}
 if(k==='speed'){if(PW.speed<2){PW.speed++;say('가속',ITEM.speed)}else ST.score+=3000}}
/* 레이저는 포드가 레벨 2부터, 코앞에 붙어 있을 때 포드가 향한 쪽으로 나간다 */
function pwFire(){
 const p=player,z=PW.lv>=4?1.45:PW.lv>=3?1:.7,w=podWk();
 if(PW.laser&&PW.lv>=2&&podOut()&&PW.lt<=0){
  const s=pod.side,x=pod.x+s*20,y=pod.y;
  if(PW.laser==='red'){PW.lt=.06;PW.ph=(PW.ph||0)+.85;for(const q of [0,Math.PI])shots.push({k:'helix',x,y,y0:y,ph:PW.ph+q,t:0,vx:s*800,vy:0,d:3.6*z*w,r:7*z,A:25*z,q:q?1:0,up:helix})}
  if(PW.laser==='blue'){PW.lt=.24;for(const a of [0,-.72,.72])shots.push({k:'bolt',x,y,vx:s*760*Math.cos(a),vy:760*Math.sin(a),d:12*z*w,r:7*z,z,t:0,nw:true,up:bolt})}
  if(PW.laser==='yellow'){PW.lt=.3;for(const q of [-1,1])shots.push({k:'crawl',x,y,vx:0,vy:q*640,s,q,d:19*z*w,r:11*z,z,t:0,nw:true,up:crawl})}
  Snd.play('laser',.6)}
 if(PW.missile&&PW.mt<=0){PW.mt=PW.missile>=3?.52:.85;for(const q of PW.missile>=2?[-1,1,-1.9,1.9]:[-1,1])shots.push({k:'miss',x:p.x-6-(Math.abs(q)>1?14:0),y:p.y+q*12,vx:120,vy:q*190,d:24,r:8,t:0,up:homing});Snd.play('missile',.5)}
 for(const b of bits)shots.push({k:'pod',x:b.x+12,y:b.y,vx:900,vy:0,d:2.5,r:5})}
const helix=(s,dt)=>{s.t+=dt;s.y0+=0;s.y=s.y0+Math.sin(s.ph-s.t*17)*s.A*Math.min(1,s.t*7)};
const bolt=(s,dt)=>{s.t+=dt;if(s.t>2)s.dead=true;const c=Math.max(6,ceilY(s.x)+5),f=Math.min(S-6,floorY(s.x)-5);if(s.y<c&&s.vy<0||s.y>f&&s.vy>0){s.vy*=-1;s.y=clamp(s.y,c,f);star(s.x,s.y,24,{c:'#a8d8ff'})}};
const crawl=(s,dt)=>{s.t+=dt;if(s.t>3||s.leap&&(s.y<-20||s.y>S+20))s.dead=true;const c=Math.max(12,ceilY(s.x)+9),f=Math.min(S-12,floorY(s.x)-9);if(s.vx===0){if(s.y<c||s.y>f||P.wall<=0&&(s.y<20||s.y>S-20)){s.vx=s.s*560;s.vy=0}}else if(!s.leap){s.y=s.q<0?c:f;
  // 벽을 타다가 보스 옆에 오면 뛰어올라 문다
  const e=enemies.find(e=>(e.boss||e.mid)&&!e.dying&&!e.dead&&(e.x-s.x)*s.s>-26&&Math.abs(e.x-s.x)<Math.max(26,Math.abs(e.y-s.y)*1.25));if(e){s.leap=true;const a=Math.atan2(e.y-s.y,e.x-s.x);s.vx=Math.cos(a)*760;s.vy=Math.sin(a)*760}}if(Math.random()<dt*24)add({k:'glow',x:s.x,y:s.y,s:26,life:.2,c:'#ffb02e'})};
const homing=(s,dt)=>{s.t+=dt;if(s.t>2.6)s.dead=true;let b=null,m=1e9;for(const e of enemies)if(!e.dead&&!e.dying&&!e.falling&&e.x<L+10&&e.x>0){const d=Math.hypot(e.x-s.x,e.y-s.y);if(d<m){m=d;b=e}}
 const a=Math.atan2(s.vy,s.vx),w=b?Math.atan2(b.y-s.y,b.x-s.x):0,da=Math.atan2(Math.sin(w-a),Math.cos(w-a)),v=Math.min(640,220+s.t*620),n=a+clamp(da,-7*dt,7*dt);s.vx=Math.cos(n)*v;s.vy=Math.sin(n)*v;if(Math.random()<dt*45)add({k:'smoke',x:s.x,y:s.y,s:7,life:.3})};
function pwUpdate(dt){
 PW.lt-=dt;PW.mt-=dt;if(!player||player.dying||!PW.bits){bits=[];return}
 while(bits.length<PW.bits)bits.push({x:player.x-60,y:player.y,tick:0});
 bits.forEach((b,i)=>{const z=size(player),q=i?1:-1;b.x+=(player.x+player.kx-4*z-b.x)*Math.min(1,dt*13);b.y+=(player.y+q*50*z-b.y)*Math.min(1,dt*13);b.tick-=dt;b.rest=Math.max(0,(b.rest||0)-dt);
  for(const s of bullets)if(!(b.rest>0)&&!s.dead&&!s.pierce&&(s.x-b.x)**2+(s.y-b.y)**2<(13+s.r)**2){s.dead=true;b.rest=.5;star(s.x,s.y,20,{c:'#b8fff4'})}
  if(b.tick<=0){b.tick=.1;for(const e of enemies)if(touch(e,b.x,b.y,12))damage(e,9,b.x+8,b.y)}})}
function pwDraw(){for(const b of bits){ctx.save();ctx.translate(b.x,b.y);const z=size(player||{id:'plane'});ctx.scale(z,z);if(artOn('item')){ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.2;ctx.fillStyle='#36e0c0';disc(0,0,21+2*Math.sin(time*9));ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';ctx.rotate(time*3.2);icon('bit');ctx.restore();continue}ctx.fillStyle=INK;disc(0,0,13);ctx.fillStyle='#8794a0';disc(0,0,11);ctx.fillStyle='#24b8a0';disc(0,0,7);ctx.fillStyle='#c8fff0';disc(-1.5,-1.5,3.4);ctx.rotate(time*5);ctx.strokeStyle='#8ffff0';ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,0,16,0,1.4);ctx.stroke();ctx.beginPath();ctx.arc(0,0,16,3.1,4.5);ctx.stroke();ctx.restore()}}
const streak=(l,list)=>{ctx.lineCap='round';for(const [c,w] of list){ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(-l,0);ctx.lineTo(l*.7,0);ctx.stroke()}};
const SHOT={
 helix(s){if(fxArt())return bit(s.q?'helixB':'helixR',s.r*.021);const c=s.q?['#1c4fae','#6fb8ff']:['#9c1f2a','#ff7a6a'],r=s.r;ctx.fillStyle=c[0];disc(0,0,r+2);ctx.fillStyle=c[1];disc(0,0,r);ctx.fillStyle='#ffffff';disc(0,0,r*.45);streak(26,[[c[1],3.4]])},
 bolt(s){if(fxArt())return bit('bolt',s.z*.15,s.z*.19);streak(25*s.z,[['#1c4fae',10*s.z],['#6fb8ff',6.4*s.z],['#ffffff',2.6*s.z]])},
 crawl(s){if(fxArt())return bit('crawl',s.r*(1+.08*Math.sin(time*50))*.0155);const r=s.r*(1+.12*Math.sin(time*50));ctx.fillStyle='#b3540f';disc(0,0,r*1.25);ctx.fillStyle='#ffb02e';disc(0,0,r);ctx.fillStyle='#fff3b0';disc(r*.2,0,r*.55);streak(20*s.z,[['#ffd23d',4]])},
 miss(){if(fxArt()){ctx.save();ctx.translate(-8,0);bit('eh'+(Math.floor(time*24)%6),.07,.07);ctx.restore();if(BIT.z_miss){bit('z_miss',1);return}}ctx.fillStyle=fxArt()?'transparent':'#ff9a3a';ctx.beginPath();ctx.moveTo(-8,-3);ctx.lineTo(-20-rand(0,8),0);ctx.lineTo(-8,3);ctx.fill();ctx.strokeStyle=INK;ctx.lineWidth=2;ctx.fillStyle='#dfe7ea';ctx.beginPath();ctx.moveTo(-9,-4);ctx.lineTo(5,-4);ctx.lineTo(11,0);ctx.lineTo(5,4);ctx.lineTo(-9,4);ctx.closePath();ctx.stroke();ctx.fill();ctx.fillStyle='#b83f3a';ctx.fillRect(-9,-4,4,8)}
};
/* 아이템 모양 */
function drawGem(k){
 if(SPR.item[k]&&artOn('item')){icon(k,k==='bit'?1.1:1);return}
 if(LNAME[k]){ctx.fillStyle=INK;ctx.beginPath();for(const [x,y] of [[0,-18],[13,-6],[13,7],[0,18],[-13,7],[-13,-6]])ctx.lineTo(x,y);ctx.fill();ctx.fillStyle=ITEM[k];ctx.beginPath();for(const [x,y] of [[0,-15],[10.5,-5],[10.5,6],[0,15],[-10.5,6],[-10.5,-5]])ctx.lineTo(x,y);ctx.fill();ctx.fillStyle='rgba(255,255,255,.75)';ctx.beginPath();for(const [x,y] of [[0,-15],[-10.5,-5],[-3,-2],[0,-7]])ctx.lineTo(x,y);ctx.fill();return}
 ctx.fillStyle=INK;disc(0,0,18);ctx.fillStyle=ITEM[k];disc(0,0,15.5);ctx.fillStyle='#17242b';disc(0,0,11.5);ctx.fillStyle=ITEM[k];ctx.beginPath();
 if(k==='bit'){disc(0,-5,3.6);disc(0,5,3.6)}else if(k==='missile'){for(const [x,y] of [[8,0],[2,-4],[-7,-4],[-7,4],[2,4]])ctx.lineTo(x,y);ctx.fill()}else if(k==='energy'){for(const X of [-6,0,6]){ctx.beginPath();ctx.moveTo(X,-5);ctx.lineTo(X+4,-5);ctx.lineTo(X,5);ctx.lineTo(X-4,5);ctx.fill()}}else for(const d of [-6,1]){ctx.beginPath();ctx.moveTo(d,-6);ctx.lineTo(d+6,0);ctx.lineTo(d,6);ctx.fill()}}
