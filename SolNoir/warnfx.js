'use strict';
/* ---------- 경고와 화면을 덮는 공격 ----------
   경고는 빛나지 않는 반투명 칠과 얇은 선. 붉은 공격은 붉게, 노란 번개(volt)는 옅은 노랑으로 칠한다.
   빛나는 선과 전류는 실제로 맞는 동안에만 쓴다.
   맞는 폭과 시간은 바꾸지 않는다 */
const BEAMY=['#6b3200','#ff8e10','#ffc040','#fff4cc'],BEAMR=['#6e0614','#ff2430','#ffb09a','#ffffff'];
const warnArt=()=>fxArt()&&!!BIT.bm;
/* 네온 선: 넓고 옅은 빛부터 가는 흰 심지까지 겹친다. path는 길만 그린다 */
function beamLine(path,w,C=BEAMY){const A=ctx.globalAlpha,[,b,c,d]=C;ctx.save();ctx.lineCap='butt';ctx.lineJoin='round';ctx.globalCompositeOperation='lighter';ctx.beginPath();path();for(const [q,k,al] of [[b,4.6,.13],[b,2.5,.26],[b,1.2,.95],[c,.7,.9],[d,.32,1]]){ctx.globalAlpha=A*al;ctx.strokeStyle=q;ctx.lineWidth=w*k;ctx.stroke()}ctx.restore()}
/* 전류 한 가닥: x 방향으로 len만큼. at(x)는 기준 높이, amp는 흔들리는 폭. 초당 14번 모양이 바뀐다 */
function wisp(len,amp,sd){const g=time*1.7+sd*2.1;for(let x=0;x<=len+12;x+=12){const y=amp*(.6*Math.sin(x*.0085+g)+.4*Math.sin(x*.019-g*1.6+sd));x?ctx.lineTo(x,y):ctx.moveTo(0,y)}}
function volt(len,at,amp,sd,step=26){const f=Math.floor(time*14)+sd*131,g=time*2.4+sd;for(let i=0,x=0;x<len+step;i++,x+=step){const n=hash(i*5+f)-.5,y=at+amp*(.62*Math.sin(x*.021+g*3+sd*2)+.38*Math.sin(x*.047-g*5)+n*.75);i?ctx.lineTo(Math.min(x,len),y):ctx.moveTo(0,y)}}
const WARNR=['#c4142f','#ff6a72',.3,.16],WARNY=['#ffd84a','#ffe58a',.1,.08];
rayWarn=function(r,len=r.len){
 const left=r.t0-r.t,u=clamp(r.t/r.t0,0,1),h=r.w*(r.jet?.55:.5),[c,l,a,b]=r.volt?WARNY:WARNR;
 // 겹쳐 떨어지는 기둥은 먼저 터질 것만 또렷하게
 const K=(rays.some(k=>k!==r&&k.t<k.t0&&!k.jet&&k.t0-k.t<left-.15&&Math.abs((k.a||0)-(r.a||0))<.01)?.5:1)*(left<.3?.75+.25*Math.sin(left*63):1);
 if(r.a1!==undefined&&!r.clk){ctx.save();ctx.rotate(-rayPos(r)[2]);ctx.globalAlpha=a*.4;ctx.fillStyle=c;ctx.beginPath();ctx.moveTo(0,0);ctx.arc(0,0,len,Math.min(r.a,r.a1),Math.max(r.a,r.a1));ctx.fill();ctx.restore()}
 // 맞는 폭 전체를 칠하고, 양 끝에서 한 겹 더 차올라 다 닫히면 쏜다
 ctx.fillStyle=c;ctx.globalAlpha=K*a;ctx.fillRect(0,-h,len,h*2);ctx.globalAlpha=K*b;ctx.fillRect(0,-h,len,h*u);ctx.fillRect(0,h-h*u,len,h*u);
 ctx.fillStyle=l;ctx.globalAlpha=K*(r.volt?.38:.6);for(const s of [-1,1])ctx.fillRect(0,s*h-.8,len,1.6);ctx.globalAlpha=1};
/* 번개 기둥(bolt)에는 붉은 전류를 감고, 노란 번개(volt)는 통째로 전기로 그린다. 다른 붉은 광선은 원래 그림 그대로 */
function voltRay(r,len){
 const w=rayW(r),h=w/2,A=clamp(w/r.w,0,1);if(w<2)return;ctx.save();ctx.globalAlpha=A*.3;ctx.fillStyle='#ff9a1a';ctx.fillRect(0,-h,len,w);ctx.globalAlpha=A;
 beamLine(()=>{ctx.moveTo(0,0);ctx.lineTo(len,0)},w*.2);for(const s of [-1,1])beamLine(()=>volt(len,s*h*.42,h*.5,s+3,20),clamp(w*.07,1.6,4));beamLine(()=>volt(len,0,h*.85,9,32),clamp(w*.05,1.3,3));
 ctx.globalCompositeOperation='lighter';for(const x of [0,len])for(const [c,k,al] of [['#ff8e10',1.5,.25],['#ffc040',.95,.5],['#fff4cc',.5,1]]){ctx.globalAlpha=A*al;ctx.fillStyle=c;disc(x,0,h*k*(1+.15*Math.sin(time*60)))}ctx.restore()}
{const old=drawRays;drawRays=function(){const all=rays,hot=r=>r.volt&&r.t>=r.t0;try{rays=all.filter(r=>!hot(r));old()}finally{rays=all}
 for(const r of rays){if(r.t<r.t0||!r.volt&&!(r.bolt&&warnArt()))continue;const [x,y,a]=rayPos(r),[len]=rayEnd(x,y,a,r.len);ctx.save();ctx.translate(x,y);ctx.rotate(a);if(r.volt)voltRay(r,len);else{const w=rayW(r);ctx.globalAlpha=.9;if(w>=3)for(let i=0;i<2;i++)beamLine(()=>volt(len,0,w*.62,i*4+2,i?19:30),clamp(w*.055,1.3,3.4),BEAMR)}ctx.restore()}ctx.globalAlpha=1}}
/* 화면을 덮는 경고: 반투명 붉은 칠이 화면 끝에서 안전한 자리로 밀려온다. 앞머리는 얇은 선 */
function zoneWarn(z,u){
 const r=z.w/2,left=z.t0-z.t,K=left<.3?.8+.2*Math.sin(left*63):1;ctx.fillStyle=WARNR[0];ctx.globalAlpha=.13*K;ctx.fillRect(-60,-60,L+120,S+120);ctx.globalAlpha=.24*K;if(z.type==='g')for(const [x,y,w,h] of gridCells({...z,par:1-z.par})){ctx.fillRect(x,y,w,h);ctx.fillRect(x,y,w,h*u)}else zoneFill(z,u);
 ctx.globalAlpha=.7*K;ctx.strokeStyle=WARNR[1];ctx.lineWidth=2;ctx.beginPath();
 if(z.type==='h')for(const y of [lerp(-60,z.y-r,u),lerp(S+60,z.y+r,u)]){ctx.moveTo(-60,y);ctx.lineTo(L+60,y)}
 else if(z.type==='v')for(const x of [lerp(-60,z.x-r,u),lerp(L+60,z.x+r,u)]){ctx.moveTo(x,-60);ctx.lineTo(x,S+60)}
 else if(z.type==='c')ctx.arc(z.x,z.y,lerp(Math.hypot(Math.max(z.x,L-z.x),Math.max(z.y,S-z.y)),r,u),0,TAU);
 ctx.stroke();ctx.globalAlpha=1}
/* 위험한 자리 안을 흐르는 옅은 전류. 앞머리(u=1이면 안전선)에는 굵게 붙는다 */
function zoneVolt(z,u,C,al){
 const r=z.w/2,line=(x,y,a,len,at,am,sd,w)=>{ctx.save();ctx.translate(x,y);ctx.rotate(a);beamLine(()=>at?wisp(len,am,sd):volt(len,0,am,sd,22),w,C);ctx.restore()};
 if(z.type==='h'||z.type==='v'){const v=z.type==='v',c=v?z.x:z.y,M=v?L:S,N=v?S:L,p=[lerp(-60,c-r,u),lerp(M+60,c+r,u)];
  for(const i of [0,1]){const s=i?1:-1,put=(d,am,sd,w,m=0)=>v?line(p[i]+s*d,S+60,-Math.PI/2,N+120,m,am,sd,w):line(-60,p[i]+s*d,0,N+120,m,am,sd,w);ctx.globalAlpha=.9;put(9,9,i+2,2.6);ctx.globalAlpha=al;for(let k=1;k<5;k++){const d=30+k*78+hash(k*3+i)*46;if(i?p[1]+d<M+30:p[0]-d>-30)put(d,40,i+k*3,1.2,1)}}}
 else if(z.type==='c'){const R=lerp(Math.hypot(Math.max(z.x,L-z.x),Math.max(z.y,S-z.y)),r,u),f=Math.floor(time*14);for(const [d,am,w,A] of [[9,9,2.6,.9],[105,30,1.2,al],[215,34,1.2,al]]){ctx.globalAlpha=A;const near=d<10,n=near?Math.max(34,Math.round((R+d)*TAU/22)):90;beamLine(()=>{for(let i=0;i<=n;i++){const j=i%n,a=j*TAU/n,q=R+d+am*(near?.5*Math.sin(a*7+time*5)+(hash(j*5+f)-.5)*.8:.6*Math.sin(a*3+time*1.7+d)+.4*Math.sin(a*5-time*2.3+d));ctx.lineTo(z.x+Math.cos(a)*q,z.y+Math.sin(a)*q)}},w,C)}}
 else gridCells({...z,par:1-z.par}).forEach(([x,y,w,h],i)=>{ctx.globalAlpha=al*1.6;line(x+6,y+h/2,0,w-12,1,h*.13,i+2,1.2)})}
/* 안전한 자리의 모양 */
function zoneEdge(z){const r=z.w/2;if(z.type==='g')for(const q of gridCells(z))ctx.rect(...q);else if(z.type==='h')for(const s of [-1,1]){ctx.moveTo(-60,z.y+s*r);ctx.lineTo(L+60,z.y+s*r)}else if(z.type==='v')for(const s of [-1,1]){ctx.moveTo(z.x+s*r,-60);ctx.lineTo(z.x+s*r,S+60)}else{ctx.moveTo(z.x+r,z.y);ctx.arc(z.x,z.y,r,0,TAU)}}
/* 터지는 동안: 붉게 비치는 바탕과, 안전한 자리를 두르는 붉은 광선. 뒤의 보스와 총알이 보인다 */
function zoneBurst(z,f){
 const q=z.t-z.t0;ctx.globalAlpha=f*.62;ctx.fillStyle='#a80a1e';ctx.fillRect(-60,-60,L+120,S+120);
 zoneVolt(z,1,BEAMR,f*.6);
 if(q<.09){ctx.globalAlpha=f*.6;ctx.fillStyle='#fff3e0';ctx.fillRect(-60,-60,L+120,S+120)}}
/* 안전한 자리의 테두리: 초록 띠와 마름모 */
function safeEdge(z){
 const M=[],r=z.w/2;for(const [c,w] of [['#0b3a24',8],['#19b04c',5],['#f4fff6',2]]){ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();zoneEdge(z);ctx.stroke()}
 if(z.type==='g')for(const [x,y,w,h] of gridCells(z))M.push([x,y],[x+w,y],[x,y+h],[x+w,y+h]);
 else if(z.type==='h')for(let x=38;x<L;x+=85)M.push([x,z.y-r],[x,z.y+r]);
 else if(z.type==='v')for(let y=38;y<S;y+=85)M.push([z.x-r,y],[z.x+r,y]);
 else for(let i=0;i<8;i++)M.push([z.x+Math.cos((i+.5)*TAU/8)*r,z.y+Math.sin((i+.5)*TAU/8)*r]);
 if(BIT.wd)for(const [x,y] of M){ctx.save();ctx.translate(x,y);bit('wd',.24);ctx.restore()}}
