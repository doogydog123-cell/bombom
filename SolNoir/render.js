'use strict';
/* ---------- 입자 그리기 ---------- */
/* 색, 크기 비율, 식기 시작하는 때 */
const BOOM=[['#5a1f22',1,.42],['#e8502a',1,.42],['#ffb02e',.8,.34],['#fff0a0',.55,.2]];
const at2=(p,f)=>{ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.rot);f();ctx.restore()};
const disc=(x,y,r)=>{if(r>0){ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fill()}};
function spike(R1,r,n){if(R1<=0)return;ctx.beginPath();for(let i=0;i<n*2;i++){const a=i*Math.PI/n,q=i%2?r:R1;ctx.lineTo(Math.cos(a)*q,Math.sin(a)*q)}ctx.fill()}
const DRAW={
 smoke(p,u){if(fxArt()){p.n??=[Math.random()*4|0,rand(0,TAU)];ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.n[1]+u*.5);ctx.globalAlpha=.62*(1-u)**1.2;bit('sm'+p.n[0],p.s*(.6+u*.9)*2.3/330);ctx.restore();return}ctx.globalAlpha=.55*(1-u);ctx.fillStyle='#3a434b';disc(p.x,p.y,p.s*(.6+u*.9))},
 glow(p,u){ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.6*(1-u);ctx.fillStyle=p.c;disc(p.x,p.y,p.s*.5*(1-u*.6));ctx.globalCompositeOperation='source-over'},
 boom(p,u){if(fxArt())return boomArt(p,u);const gr=outCubic(u*1.8),q=p.s*(.5+gr*.75);
  for(const [c,k,cool] of BOOM){ctx.fillStyle=c;ctx.beginPath();
   for(const [x,y,r,d] of p.b){const rr=p.s*r*k*clamp(gr-d,0,1)*(1-seg(u,cool-d,cool-d+.5));if(rr>1){const R2=c===BOOM[0][0]?rr+2.5:rr,X=p.x+x*q,Y=p.y+y*q;ctx.moveTo(X+R2,Y);ctx.arc(X,Y,R2,0,TAU)}}ctx.fill()}
  if(u<.13){ctx.fillStyle='#ffffff';disc(p.x,p.y,p.s*.42)}},
 spark(p,u){const k=.04*(1-u*.5);ctx.strokeStyle=p.c;ctx.lineCap='round';ctx.lineWidth=p.w*(1-u*.7);ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(p.x-p.vx*k,p.y-p.vy*k);ctx.stroke()},
 ring(p,u){const w=p.w*(1-u)**1.4;if(w<=.2)return;ctx.strokeStyle=p.c;ctx.lineWidth=w;ctx.beginPath();ctx.arc(p.x,p.y,p.s/2*outCubic(u),0,TAU);ctx.stroke()},
 star(p,u){if(fxArt()){const [r,,b]=hex(p.c);at2(p,()=>bit((b>=r?'hitC':'hit')+Math.min(2,u*3|0),p.s*.0052));return}at2(p,()=>{const s=p.s*(1-u*.5)/2;ctx.fillStyle=p.c;spike(s*1.25,s*.36,4);ctx.fillStyle='#ffffff';spike(s*.8,s*.26,4)})},
 star5(p,u){ctx.globalAlpha=Math.min(1,(1-u)*2.5);at2(p,()=>{ctx.fillStyle=INK;spike(p.s+2.5,p.s*.5+2,5);ctx.fillStyle=p.c;spike(p.s,p.s*.48,5)})},
 burst(p,u){at2(p,()=>{const s=p.s*outCubic(u*1.5),k=1-seg(u,.45,1);ctx.rotate(p.t*.6);for(const [c,z] of [['#ff7a4a',1],['#ffc83d',.78],['#fff6cf',.5]]){ctx.fillStyle=c;spike(s*z*k,s*z*.42*k,12)}})},
 muzzle(p,u){if(fxArt()){at2(p,()=>bit('mz'+Math.min(2,u*3|0),p.s*.0044));return}at2(p,()=>{ctx.fillStyle='#ffb02e';ctx.beginPath();ctx.moveTo(-4,-p.s*.3);ctx.lineTo(p.s*1.2,0);ctx.lineTo(-4,p.s*.3);ctx.fill();ctx.fillStyle='#ffffff';disc(2,0,p.s*.26)})},
 shard(p,u){if(fxArt()){if(u<.09)return;ctx.globalAlpha=1-seg(u,.75,1);const [k,n,c]=shardMat(p.c),q=k+p.n%n,b=BIT[q],z=p.size*2.7/Math.max(b.w,b.h);at2(p,()=>bit(q,z,z,ctx,c));return}ctx.globalAlpha=1-seg(u,.75,1);at2(p,()=>{ctx.lineJoin='round';ctx.strokeStyle=INK;ctx.lineWidth=3;ctx.stroke(p.pts);ctx.fillStyle=p.c;ctx.fill(p.pts)})},
 shell(p){at2(p,()=>{ctx.fillStyle='#ffc83d';ctx.fillRect(-3.5,-1.5,7,3)})},
 gather(p,u){if(!player)return;const e=1-u*u;ctx.fillStyle=u>.6?'#ffffff':'#6ff0dc';disc(player.x+player.kx+p.tx+p.sx*e,player.y+p.ty+p.sy*e,p.s*(1-u*.4))},
 fallin(p,u){const r=p.r*(1-u*u),a=p.a+u*2.4,x=p.x+Math.cos(a)*r,y=p.y+Math.sin(a)*r;ctx.strokeStyle=p.c;ctx.lineCap='round';ctx.lineWidth=3*(1-u*.5);ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(p.x+Math.cos(a-.16)*(r+24),p.y+Math.sin(a-.16)*(r+24));ctx.stroke()},
 num(p,u){at2(p,()=>{if(G.vert)ctx.rotate(Math.PI/2);ctx.globalAlpha=1-seg(u,.6,1);const z=1+.6*(1-seg(u,0,.15));ctx.font=`800 ${p.s*z}px system-ui`;ctx.textAlign='center';ctx.lineWidth=4;ctx.lineJoin='round';ctx.strokeStyle=INK;ctx.strokeText(p.txt,0,0);ctx.fillStyle=p.s>20?'#8ffff0':'#fff0a0';ctx.fillText(p.txt,0,0)})}
};
function drawParts(top){for(const p of parts){if(p.delay>0||(p.k!=='smoke'&&p.k!=='glow')!==top)continue;ctx.globalAlpha=1;DRAW[p.k](p,p.t/p.life)}ctx.globalAlpha=1}

/* ---------- 배경 ---------- */
const shadeC=new Map(),shade=(c,k)=>{k=Math.round(k*20)/20;const id=c+k;let v=shadeC.get(id);if(!v)shadeC.set(id,v='rgb('+hex(c).map(x=>Math.round(clamp(x*k,0,255)))+')');return v};
/* ---------- 총알 ---------- */
function drawShots(){
 for(const s of shots){ctx.globalAlpha=P.shotAlpha;ctx.save();ctx.translate(s.x,s.y);ctx.rotate(Math.atan2(s.vy,s.vx));if(s.k!=='wave'){const z=bulletK();ctx.scale(z,z)}
  if(s.k==='wave'&&fxArt()){const w=1+Math.sin(time*50)*.05;bit('wave',s.s*w*.0052,s.s*w*.0068)}
  else if(s.k==='wave'){const z=s.s,w=1+Math.sin(time*50)*.06;
   for(const [c,k] of [['#0c4a4a',1.12],['#24b8a0',1],['#8ffff0',.74],['#ffffff',.45]]){const r=z*k*w;ctx.fillStyle=c;ctx.beginPath();ctx.moveTo(-r*2.6,0);ctx.bezierCurveTo(-r*1.2,-r*.5,-r*.6,-r,r*.15,-r);ctx.bezierCurveTo(r*1.1,-r,r*1.1,r,r*.15,r);ctx.bezierCurveTo(-r*.6,r,-r*1.2,r*.5,-r*2.6,0);ctx.fill()}
   ctx.strokeStyle='#8ffff0';ctx.lineWidth=2.4;for(const i of [0,1]){const u=(time*5+i*.5)%1;ctx.globalAlpha=(1-u)*P.shotAlpha;ctx.beginPath();ctx.ellipse(-z*u*2,0,z*.28,z*(1.35-u*.7),0,0,TAU);ctx.stroke()}}
  else if(SHOT[s.k])SHOT[s.k](s);
  else if(fxArt())s.k==='pod'?bit('pod',.125,.19):bit('gun',.15,.22);
  else{const c=s.k==='pod'?['#127a70','#8ffff0']:['#c25a10','#ffd76a'];ctx.lineCap='round';for(const [cc,w,l] of [[c[0],7,13],[c[1],4.6,12],['#ffffff',2,8]]){ctx.strokeStyle=cc;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(-l,0);ctx.lineTo(l*.6,0);ctx.stroke()}}
  ctx.restore()}ctx.globalAlpha=1}
function drawBullets(){for(const b of bullets){const r=b.r*P.bulletSize*bulletK()*(1+.1*Math.sin(b.t*16));if(b.pierce){if(fxArt()&&BIT.z_red){ctx.fillStyle='#ff2a4a44';disc(b.x,b.y,r*2.6);ctx.save();ctx.translate(b.x,b.y);ctx.rotate(b.t*2.2);bit('z_red',r*1.9);ctx.restore();continue}// 포드를 뚫는 탄은 붉은색
  for(const [c,k] of [['#ff2a4a44',2.5],[INK,1.9],['#e0122f',1.6],['#ff6a7c',1.05],['#ffffff',.5]]){ctx.fillStyle=c;disc(b.x,b.y,r*k)}continue}if(fxArt()){const v=Math.hypot(b.vx,b.vy),far=b.k!=='big'&&v>235;ctx.fillStyle=INK;if(!far)disc(b.x,b.y,r*1.75);ctx.save();ctx.translate(b.x,b.y);if(far){ctx.rotate(Math.atan2(b.vy,b.vx)+Math.PI);bit('eL',r*.0215,r*.026)}else if(b.k==='big'){const c=STAGES[stage].kind==='core';ctx.rotate(c?0:b.t*7);bit(c?'eP':'eB',r*(c?.0145:.0083))}else bit('eS',r*.0212);ctx.restore();continue}for(const [c,k] of [[INK,1.65],[b.k==='big'?'#ff4a5a':'#ff7a3a',1.35],['#ffe08a',.92],['#ffffff',.52]]){ctx.fillStyle=c;disc(b.x,b.y,r*k)}}}
function drawBeam(){
 if(!beam||!player)return;const [x,y]=nose(),h=beamH(),X=x+player.kx-6;if(fxArt()&&BIT.nvL)return beamArt(X,y,h);
 for(const [c,k] of [['#123a78',1.18],['#2f8dff',1],['#8fe6ff',.72],['#ffffff',.42]]){ctx.fillStyle=c;ctx.beginPath();ctx.moveTo(X,y-h*k*.3);
  const w=(i,f,o)=>h*k*(1+.07*Math.sin(i*1.7*f-time*46+o)+.04*Math.sin(i*4-time*70))*Math.min(1,.55+i*.2);
  const n=Math.ceil((L+60-X)/36);for(let i=0;i<=n;i++)ctx.lineTo(X+30+i*36,y-w(i,1,0));for(let i=n;i>=0;i--)ctx.lineTo(X+30+i*36,y+w(i,1.1,2));ctx.lineTo(X,y+h*k*.3);ctx.fill()}
 ctx.strokeStyle='#d8f6ff';for(let i=0;i<4;i++){const u=(time*2.4+i/4)%1;ctx.lineWidth=5*(1-u);ctx.beginPath();ctx.ellipse(X+30+u*520,y,h*.3,h*(1.15+u*.35),0,0,TAU);ctx.stroke()}
 ctx.fillStyle='#ffffff';disc(X+8,y,h*(.62+.08*Math.sin(time*60)))}

/* ---------- 배우 ---------- */
function drawPlayer(){
 const p=player;if(!p)return;const gh=p.rolling?Math.max(P.ghost,.6):P.ghost*clamp((Math.abs(p.pose.mx)+Math.abs(p.pose.my))*1.4,0,1);
 drawGhosts(p);if(gh>0&&!p.dying&&!p.rolling)for(const i of [10,5])if(p.trail[i]){const k=[p.x,p.y,p.rot],[a,b,c]=p.trail[i];p.x=a-p.kx-i*2.2;p.y=b;p.rot=c;drawActor(ctx,p,{alpha:gh*(i>5?.22:.38),fl:.8,flc:[90,200,255]});[p.x,p.y,p.rot]=k}
 const blinkOff=p.inv>0&&P.blink>0&&!p.dying&&!p.enter&&p.hurt<=0&&!p.rolling&&!(p.binv>0)&&Math.sin(time*P.blink*TAU/2)>.2,full=p.charge>=1&&p.fl<=0;
 // 원화는 어두운 부분이 배경에 묻히지 않게 옅은 청록 테두리를 두른다
 const rc=R.rimc,art=G.who==='plane'?P.heroArt&&P.look!=='bright'&&sprReady(G.vert?'planeTop':'plane'):pilotOn();R.rimc='#b9e6ea';
 drawActor(ctx,p,{rim:art?P.rim*.75:0,alpha:blinkOff?.35:1,fl:full?.18+.16*Math.sin(time*34):0,flc:full?[143,255,240]:undefined});R.rimc=rc;
 if(p.charge>0)drawGlow(p);drawDash(p);
 if(G.showHit&&battle()){ctx.strokeStyle=WALLC[wallNow()];ctx.lineWidth=1.5;ctx.setLineDash([6,5]);for(const f of [x=>ceilY(x)+20*size(p),x=>floorY(x)-22*size(p)]){ctx.beginPath();for(let x=0;x<=L;x+=14)ctx.lineTo(x,f(x));ctx.stroke()}ctx.setLineDash([])}
 if(G.showHit){ctx.fillStyle='#ff2a4a';ctx.globalAlpha=.5;ctx.beginPath();for(const [x,y,r] of hullOf(p)){ctx.moveTo(x+r,y);ctx.arc(x,y,r,0,TAU)}ctx.fill();ctx.globalAlpha=1}}
function world(){
 background();walls();drawShip();drawCanyon();drawRush();drawSig();msDraw();drawParts(false);
 for(const e of enemies){const K=KIND[e.id],dig=e.id==='drill'&&MS.on;if(dig){/* 벽 속에 있는 부분은 가린다 */ctx.save();ctx.beginPath();for(let q=-130;q<=130;q+=20)ctx.lineTo(e.x+q,ceilY(e.x+q));for(let q=130;q>=-130;q-=20)ctx.lineTo(e.x+q,floorY(e.x+q));ctx.clip()}
  drawActor(ctx,e,{rim:P.rim,fl:e.dying?.3+.3*Math.sin(time*40):0});if(dig)ctx.restore();
  if(G.showHit){ctx.strokeStyle='#7dff9a';ctx.lineWidth=1.5;for(const [x,y,r] of targets(e)){ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.stroke()}}
  if(G.mode==='battle'&&P.miniHp&&K.big&&!e.boss&&!e.mid&&e.hp<e.max&&e.hp>0){const w=rad(e)*1.3;ctx.save();ctx.translate(e.x,e.y);if(G.vert)ctx.rotate(Math.PI/2);ctx.translate(0,-rad(e)-22);ctx.fillStyle=INK;ctx.fillRect(-w/2-2,-2,w+4,8);ctx.fillStyle='#ffc83d';ctx.fillRect(-w/2,0,w*e.pose.hp,4);ctx.restore()}}
 drawShots();if(pod){drawActor(ctx,pod);drawPodState()}pwDraw();drawItems();drawPlayer();if(player)drawGuard(player);drawBeam();drawWell();drawRays();drawParts(true);drawBullets()}

/* ---------- 컷인(화면 좌표) ---------- */
function drawCut(w,h){
 const c=cut;if(!c)return;const u=c.t/c.len,o=seg(u,.76,1),v=G.vert,pa=cutArt(),bh=h*P.cutH*outCubic(u/.16)*(v?.62:1)*(pa?1.16:1),A=G.who==='plane',dk=P.look==='dark',C=dk?(A||pa===SFX.cutPilot?['#0c2129','#1c6472','#8ffff0']:['#1c0c14','#7d2436','#ff9a8a']):A?['#1d4fae','#2f8dff','#8fe6ff']:['#b3323a','#ff7a3a','#ffd76a'],D0=Math.hypot(w,h);
 ctx.fillStyle=`rgba(6,10,16,${P.cutDim*Math.min(1,u/.1)*(1-o*.6)})`;ctx.fillRect(0,0,w,h);
 for(const half of o>0?[0,1]:[0]){
  ctx.save();ctx.translate(w/2,h/2);ctx.rotate(-P.cutAngle*DEG);
  if(o>0){ctx.translate(outCubic(o)*D0*.75*(half?1:-1),(half?1:-1)*o*26);const e=half?D0:-D0;ctx.beginPath();ctx.moveTo(-D0,D0*.22);ctx.lineTo(D0,-D0*.22);ctx.lineTo(D0,e);ctx.lineTo(-D0,e);ctx.clip()}
  ctx.beginPath();ctx.rect(-D0,-bh/2,D0*2,bh);ctx.clip();
  const q=ctx.createLinearGradient(0,-bh/2,0,bh/2);q.addColorStop(0,C[0]);q.addColorStop(.55,C[1]);q.addColorStop(1,C[0]);ctx.fillStyle=q;ctx.fillRect(-D0,-bh/2,D0*2,bh);
  ctx.fillStyle=C[2];ctx.globalAlpha=.55;for(const [a,b,l,t] of c.ln.slice(0,Math.round(22*P.lines))){const x=((a-c.t*(1.4+b*1.6))%1.3+1.3)%1.3*D0-D0*.75;ctx.fillRect(x,(b-.5)*bh,l*D0*.4,t)}ctx.globalAlpha=1;
  const z=(A?(v?2.6:dk?3.3:3.7):(v?(dk?3:3.6):dk?4:4.4))*P.cutZoom*Math.max(.6,P.cutH/.55),p={...POSE(),t:time+c.t*1.1,power:1,mx:.35,my:A?-.35:0,ly:Math.sin(c.t*9)*.35*P.soft,flame:1.3};
  if(pa)cutPic(c,u,w,h,h*P.cutH*(v?.62:1)*1.16,A,v);else{ctx.save();ctx.translate(w*(v?(A?-.12:-.24):-.19)-(1-outBack(u/.24))*w*.7+u*26,A?8:z*(dk?17:13));if(A)ctx.rotate(-.1);G.vert=false;drawRig(ctx,G.who,p,z,{rim:1.1,out:1});G.vert=v;ctx.restore()}
  const tx=(1-outCubic(seg(u,.1,.32)))*w*.7,fs=v?34:52;ctx.textAlign='right';ctx.lineJoin='round';ctx.font=`900 ${fs}px "Malgun Gothic",system-ui`;
  (A?['노바','캐논']:dk?['그래비티','폴']:['스타','브레이커']).forEach((s,k)=>{const x=w*.45+tx*(1+k*.4),y=(k?1:-.12)*fs*1.05+fs*.1-(pa?v?A||pa!==SFX.cutPilot?fs*1.7:fs*-2.3:A||pa===SFX.cutPilot?0:fs*.75:0);ctx.lineWidth=11;ctx.strokeStyle=INK;ctx.strokeText(s,x,y);ctx.fillStyle='#ffffff';ctx.fillText(s,x,y)});
  ctx.fillStyle='#ffffff';ctx.fillRect(-D0,-bh/2,D0*2,5);ctx.fillRect(-D0,bh/2-5,D0*2,5);
  if(o>0&&o<.5){ctx.strokeStyle='#ffffff';ctx.lineWidth=14*(1-o*2);ctx.beginPath();ctx.moveTo(-D0,D0*.22);ctx.lineTo(D0,-D0*.22);ctx.stroke()}
  ctx.restore()}
 if(u<.1){ctx.fillStyle=`rgba(255,255,255,${P.flash*(1-u/.1)})`;ctx.fillRect(0,0,w,h)}}
function render(){
 const w=G.vert?SH:LW,h=G.vert?LW:SH,k=cv.width/w;ctx.setTransform(k,0,0,k,0,0);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';
 const z0=G.mode==='view'?KIND[G.subj].z:1;cam+=(z0-cam)*.18;const z=cam*(1+punch),sh=shake;
 ctx.save();ctx.translate(w/2+Math.cos(shA)*sh,h/2+Math.sin(shA)*sh*.8);ctx.scale(z,z);ctx.translate(-w/2,-h/2);ctx.scale(fieldZ,fieldZ);if(G.vert)ctx.transform(0,-1,1,0,0,L);world();ctx.restore();
 drawCut(w,h);
 if(red>0){const q=ctx.createRadialGradient(w/2,h/2,Math.min(w,h)*.35,w/2,h/2,Math.max(w,h)*.62);q.addColorStop(0,'rgba(255,30,50,0)');q.addColorStop(1,`rgba(255,30,50,${Math.min(1,red)})`);ctx.fillStyle=q;ctx.fillRect(0,0,w,h)}
 if(flash>0){ctx.fillStyle=`rgba(255,255,255,${Math.min(.95,flash)})`;ctx.fillRect(0,0,w,h)}
 hud(w,h)}
