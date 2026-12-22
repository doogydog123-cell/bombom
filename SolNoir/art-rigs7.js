'use strict';
/* ---------- 마지막 원화 끼우기 ----------
   기믹 장치, 꽃봉오리, 압착문과 판막, 고리, 검은 태양, 화살표, 표시판. 그림은 art-last.js, 그림이 없으면 예전 도형을 그린다 */
/* 그리는 배우를 자세에서도 볼 수 있게 한다 (같은 적을 기믹에서 다른 모습으로 쓰므로) */
{const D=drawActor;drawActor=function(c,a,o){a.pose.src=a;D(c,a,o)}}
{const on=(id,art,f)=>{const o=RIG[id];RIG[id]=p=>{if(!artOn(art)||!f(p,p.src||{}))o(p)}};
 on('rock','gad',(p,a)=>{if(!a.core)return false;const u=clamp(a.cr/a.fuse,0,1),z=1+(u>.6?.035*Math.sin(p.t*(18+u*26)):0);at(0,0,0,z,z,()=>{pic('gad','rock');if(R.pass&&u>.15){g.save();g.globalAlpha*=Math.min(1,(u-.15)/.6);pic('gad','hot');g.restore()}});return true});
 on('mine','gad',(p,a)=>{if(a.gi===undefined)return false;at(0,0,Math.sin(p.t*1.6+a.gi)*.09,1,1,()=>{pic('gad','gen');if(R.pass)glow(0,0,20+4*Math.sin(p.t*7),'#a08aff',.4)});return true});
 on('carrier','gad',(p,a)=>{if(a.path!==giftPath)return false;at(0,0,Math.sin(p.t*2)*.05,1,1,()=>{pic('gad','drone');if(R.pass){
   for(const x of [-30.6,36.4]){g.save();g.globalAlpha*=.5;g.strokeStyle='#dffcff';g.lineWidth=2;g.beginPath();const c=Math.cos(p.t*31),s=Math.sin(p.t*31)*.22;g.moveTo(x-c*17,-24.3-s*17);g.lineTo(x+c*17,-24.3+s*17);g.stroke();g.restore()}
   const k=a.item;if(SPIC.item?.[k])at(0,24,0,.62,.62,()=>pic('item',k))}});return true});
 /* 닫힌 봉오리는 맞을수록 벌어진다 */
 on('bud','tiny',p=>{glow(0,0,48+5*Math.sin(p.t*4),'#ffd88a',.5);at(0,0,Math.sin(p.t*1.7)*.12,1,1,()=>pic('tiny',p.hp<.65?'budB':'budA'));if(R.pass&&p.hp<.65)glow(0,0,17+3*Math.sin(p.t*6),'#ffc24a',.6);return true})}
/* 도형 대신 그림 한 조각. 테두리 색을 주면 그 색 테두리만 그린다 */
function putArt(s,x,y,rim){const t=ctx.getTransform(),px=Math.hypot(t.a,t.b)*s.w;let i=0;while(i<s.m.length-1&&s.m[i+1].c.width>=px)i++;const m=s.m[i],e=s.w/m.c.width;ctx.imageSmoothingQuality='high';if(rim){const o=sprRim(m,2.4/e,rim);ctx.drawImage(o.c,x+s.x-o.pad*e,y+s.y-o.pad*e,o.c.width*e,o.c.height*e)}else ctx.drawImage(m.c,x+s.x,y+s.y,s.w,s.h)}
/* 압착문과 판막: 벽이 부풀어 터진 구멍 속에서 기둥이 미끄러져 나온다. 벽 속에 있는 부분은 가린다.
   테두리 턱은 벽에서 16 안쪽이라 비행기가 원래 닿는 벽 판정을 넘지 않는다 */
function wallSkin(top,line){
 const s0=STAGES[stage],b=P.bgLight,kd=s0.kind,wim=bgArt(kd+'Wall');ctx.save();ctx.clip();ctx.fillStyle=shade(s0.c.wall,b);ctx.fillRect(-60,-70,L+120,S+140);
 if(wim){const H=kd==='space'?430:300,w=wim.width*H/wim.height;tiles(scroll,w,60,X=>ctx.drawImage(wim,X,top?-60:S+60-H,w+1,H));ctx.fillStyle=`rgba(8,14,18,${clamp(.5-b*.45,0,.8)})`;ctx.fillRect(-60,-70,L+120,S+140)}
 for(const [q,a] of [[20,.14],[11,.2]]){ctx.strokeStyle=`rgba(6,11,15,${a})`;ctx.lineWidth=q*2;line();ctx.stroke()}ctx.restore()}
function gateArt(q,x,y){
 if(!artOn('gate'))return false;const A=SPIC.gate,h=gateGap(q),col=P.wallTint&&wallNow()!=='safe'?WALLC[wallNow()]:null,rim=col||shade(STAGES[stage].c.hi,P.bgLight*1.6),cx=x+q.w/2,W=q.w/2+(q.flesh?16:8),N=q.d|0;
 for(const s of [-1,1]){const top=s<0,fn=top?ceilY:floorY,e=y+s*h/2,end=top?-70:S+70,X0=cx-W-52,X1=cx+W+52;
  /* 벽 표면에서 안쪽으로 얼마나 솟았나. 바위는 들쭉날쭉, 살은 매끈하다 */
  const rag=X=>q.flesh?0:(hash(N+Math.round((X-cx)/13)*7+(top?3:0))-.5)*7;
  const back=X=>{const d=Math.abs(X-cx),u=d<W+6?1:Math.max(0,1-(d-W-6)/44);return 16*u*u*(3-2*u)+rag(X)*u},lip=X=>{const u=clamp((X-cx)/W,-1,1);return 16-18*(1-u*u)+rag(X)};
  const run=(f,a,b,d=0)=>{for(let X=a;X<=b+.1;X+=(b-a)/18)ctx.lineTo(X,fn(X)-s*(f(X)+d))};
  /* 부푼 벽 */
  ctx.lineJoin='round';ctx.lineCap='round';ctx.beginPath();run(back,X0,X1);ctx.lineTo(X1,end);ctx.lineTo(X0,end);ctx.closePath();wallSkin(top,()=>{ctx.beginPath();run(back,X0,X1)});
  ctx.strokeStyle=INK;ctx.lineWidth=6;ctx.beginPath();run(back,X0,X1);ctx.stroke();ctx.strokeStyle=rim;ctx.lineWidth=2.4;ctx.beginPath();run(back,X0,cx-W,-3);ctx.stroke();ctx.beginPath();run(back,cx+W,X1,-3);ctx.stroke();
  /* 어두운 구멍 */
  ctx.fillStyle=q.flesh?'#160a20':'#120c0c';ctx.beginPath();run(X=>back(X)-3,cx-W,cx+W);for(let k=18;k>=0;k--){const X=cx-W+k*W/9;ctx.lineTo(X,fn(X)-s*lip(X))}ctx.closePath();ctx.fill();
  /* 구멍 밖으로 나온 기둥만 그린다 */
  ctx.save();ctx.beginPath();ctx.moveTo(cx-W-30,S/2-s*S);ctx.lineTo(cx-W-30,fn(cx-W)-s*16);run(lip,cx-W,cx+W);ctx.lineTo(cx+W+30,fn(cx+W)-s*16);ctx.lineTo(cx+W+30,S/2-s*S);ctx.closePath();ctx.clip();
  ctx.save();ctx.translate(cx,e);ctx.scale(1,s);const len=Math.abs(end-e);
  if(q.flesh){const go=Math.cos(time*q.vs+q.vp)<0,K=Math.max(1.35,(Math.abs(fn(cx)-e)+30)/(A.valve.h*.97));ctx.scale(1,K);if(col)putArt(A.valve,0,0,col);putArt(A.valve,0,0);ctx.scale(1,1/K);ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.3+.12*Math.sin(time*8);ctx.fillStyle=go?'#5ff0c0':'#ff3a7a';ctx.beginPath();ctx.ellipse(0,15,30,11,0,0,TAU);ctx.fill()}
  else{const n=[];for(let Y=A.gateCap.h+A.gateCap.y-1;Y<len;Y+=A.gateMid.h-.6)n.push(Y);if(col){for(const Y of n)putArt(A.gateMid,0,Y,col);putArt(A.gateCap,0,0,col)}for(const Y of n)putArt(A.gateMid,0,Y);putArt(A.gateCap,0,0);
   ctx.globalCompositeOperation='lighter';ctx.globalAlpha=Math.sin(time*9)>0?.75:.15;ctx.fillStyle='#ff8a2a';ctx.beginPath();ctx.ellipse(0,18.5,13,6,0,0,TAU);ctx.fill()}
  ctx.restore();
  /* 구멍 가까이는 그늘진다 */
  const yy=fn(cx),gr=ctx.createLinearGradient(0,yy+s*4,0,yy-s*52);gr.addColorStop(0,'rgba(8,6,14,.85)');gr.addColorStop(.35,'rgba(8,6,14,.45)');gr.addColorStop(1,'rgba(8,6,14,0)');ctx.fillStyle=gr;const out=Math.min(52,(yy-e)*s-6),hw=q.flesh?36:32;if(out>0)ctx.fillRect(cx-hw,Math.min(yy+s*8,yy-s*out),hw*2,out+8);ctx.restore();
  /* 앞쪽 입술과 갈라진 틈 */
  ctx.strokeStyle=INK;ctx.lineWidth=6;ctx.beginPath();run(lip,cx-W,cx+W);ctx.stroke();ctx.strokeStyle=rim;ctx.lineWidth=2;ctx.beginPath();run(lip,cx-W,cx+W,-3);ctx.stroke();
  ctx.strokeStyle=q.flesh?'rgba(8,6,12,.45)':'rgba(8,6,12,.75)';for(let k=-3;k<=3;k++){const X=cx+k*W*.36,r=hash(N+k*5+(top?9:0)),Y=fn(X)-s*(lip(X)-5),l=(18+r*24)*(q.flesh?.7:1);ctx.lineWidth=q.flesh?4:3;ctx.beginPath();ctx.moveTo(X,Y);if(q.flesh)ctx.quadraticCurveTo(X+k*3,Y+s*l*.6,X+k*9,Y+s*l);else{ctx.lineTo(X+k*4+(r-.5)*12,Y+s*l*.5);ctx.lineTo(X+k*9,Y+s*l)}ctx.stroke()}}
 return true}
/* 고리: 마디 열두 개가 포탑 자리와 맞물린다. 빈 세 칸은 가려서 틈을 낸다 */
function ringArt(r){if(!artOn('loop'))return false;ctx.save();ctx.translate(r.x,r.y);ctx.rotate(r.a);ctx.beginPath();ctx.moveTo(0,0);ctx.arc(0,0,r.r*1.4,-.17,8*TAU/12+.17);ctx.closePath();ctx.clip();ctx.scale(r.r,r.r);putArt(SPIC.loop.ring,0,0);ctx.restore();return true}
/* 검은 태양: 불꽃이 천천히 돈다. 배경이므로 적과 총알을 가리지 않게 불꽃은 은은하게, 원반은 또렷하게 */
function sunArt(x,y,r,al){if(!artOn('bsun'))return false;const s=SPIC.bsun.sun,k=r*(1+.012*Math.sin(time*1.3));ctx.save();ctx.translate(x,y);
 ctx.globalAlpha=Math.min(1,al*1.45);ctx.fillStyle='#07060f';disc(0,0,k);ctx.globalAlpha=al*(.74+.08*Math.sin(time*2.1));ctx.scale(k,k);ctx.rotate(-time*.05);putArt(s,0,0);ctx.restore();return true}
/* 길이가 바뀌는 막대 틀. x,y,w,h는 안쪽 칸. 양 끝과 가운데 장식은 그대로 두고 사이만 늘인다 */
const BARS={b:[86,113,206,128,190],c:[89,200,123,196,120]};
function barArt(k,x,y,w,h){const [H,l,c,r,m]=BARS[k],q=h/H,Y=y+h/2,mid=x+w/2,b=(n,X,sx=q)=>{ctx.save();ctx.translate(X,Y);bit('z_'+k+n,sx,q);ctx.restore()},span=(a,z)=>{if(z>a)b('M',a,(z-a)/m)};
 span(x+l*q,mid-c*q);span(mid+c*q,x+w-r*q);b('L',x);b('R',x+w);if(w/2>(c+l)*q)b('C',mid)}
const barClip=(x,y,w,h)=>{const c=h*.38;ctx.beginPath();for(const [X,Y] of [[x+c,y],[x+w-c,y],[x+w,y+h/2],[x+w-c,y+h],[x+c,y+h],[x,y+h/2]])ctx.lineTo(X,Y);ctx.closePath();ctx.clip()};
const uiArt=()=>fxArt()&&!!BIT.z_bL;
/* 빈 폭탄 칸: 폭탄 그림을 어둡게 식혀 쓴다 */
{let off=null;const B=bombIcon;bombIcon=function(x,y,r,on,z=1){const s=SPIC.item?.bomb;if(on||!artOn('item')||!s)return B(x,y,r,on,z);if(!off){const m=s.m[0].c;off=sprCv(m.width,m.height);const c=off.getContext('2d');c.filter='grayscale(1) brightness(.42)';c.drawImage(m,0,0)}
 const k=r/18*1.1*z;ctx.save();ctx.translate(x,y);ctx.scale(k,k);ctx.globalAlpha*=.85;ctx.imageSmoothingQuality='high';ctx.drawImage(off,s.x,s.y,s.w,s.h);ctx.restore()}}
