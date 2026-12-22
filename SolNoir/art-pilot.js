'use strict';
/* ---------- 파일럿 ----------
   받은 그림 한 장을 시작할 때 조금씩 휘어 한 바퀴짜리 장면(PF장)으로 만들어 둔다.
   좌표는 원본 그림의 px. 원점(OX, OY)은 가슴이고, 화면에서는 U배로 그린다. */
const PF=36,PU=.295,POX=640,POY=558,PBS=.45,PCUT=738;
/* 원본 (x,y)가 위아래로 얼마나 움직이는가. ph는 0~1 */
function pilotWave(x,y,ph){
 const w=ph*TAU,far=clamp((600-x)/600,0,1);if(!far)return 0;const sm=(a,b,v)=>{v=clamp((v-a)/(b-a),0,1);return v*v*(3-2*v)};
 if(y>745)return Math.sin(w-.6)*13*far*sm(745,900,y);
 const wing=1-sm(-15,85,y-(330+(x-200)*.42)),
  // 뒤로 뻗은 팔은 거의 가만히 있는다
  t=clamp(((x-600)*-220+(y-540)*160)/74000,0,1),arm=sm(42,100,Math.hypot(x-(600-220*t),y-(540+160*t))),
  tail=(30*far**1.15*Math.sin(w+x*.0125-y*.004)+7*far*Math.sin(2*w+x*.022))*(.12+.88*arm)*(1-sm(700,745,y)),flap=Math.sin(w+1)*9*far;
 return tail*(1-wing)+flap*wing}
/* 뒷모습(종스크롤). 그림을 눕혀 두어서 x가 커질수록 머리 쪽이다 */
function pilotWaveTop(x,y,ph){
 const w=ph*TAU,far=clamp((860-x)/860,0,1);if(!far)return 0;const sm=(a,b,v)=>{v=clamp((v-a)/(b-a),0,1);return v*v*(3-2*v)},d=y-505,k=x<720?sm(75,175,Math.abs(d)):0;
 return (44*far**1.1*Math.sin(w+x*.0105+(d>0?.7:0))+8*far*Math.sin(2*w+x*.02))*k+13*far*Math.sin(w-.5+x*.004)*(1-k)}
/* w, h: 그림 크기, x0: 총을 뺀 몸 그림의 끝, u: 화면 배율, ref: 여기부터 뒤쪽이 흔들린다 */
const PV={side:{id:'pilot',w:PCUT,h:1060,y0:170,ox:POX,oy:POY,u:PU,bs:PBS,ref:600,lag:46,wave:pilotWave},top:{id:'pilotTop',w:1240,h:1024,y0:0,ox:916,oy:550,u:.2,bs:.36,ref:860,lag:90,wave:pilotWaveTop}};
const pilotLag=(V,x,ly)=>-ly*V.lag*clamp((V.ref-x)/V.ref,0,1)**1.5;
async function pilotBake(V,img,sw,gun,gx,gw,gy,gh){
 const {w,h,y0,ox,oy,u,bs}=V,o={ok:false},W=Math.round(w*bs),H=Math.round(h*bs),c=sprCv(W,H),x=c.getContext('2d',{willReadFrequently:true});x.imageSmoothingQuality='high';x.drawImage(img,0,0,sw,img.naturalHeight,0,0,W,H);
 const A=x.getImageData(0,0,W,H).data,mk=(cv,x0,y,w,h)=>{const b=sprCv(cv.width/2|0,cv.height/2|0),q=b.getContext('2d');q.imageSmoothingQuality='high';q.drawImage(cv,0,0,b.width,b.height);return {x:(x0-ox)*u,y:(y-oy)*u,w:w*u,h:h*u,m:[cv,b].map(c=>({c,tint:new Map()}))}};
 // 위아래로만 움직이므로 세로 줄마다 두 점을 섞는다
 for(let f=0;f<PF;f++){const cv=sprCv(W,H),q=cv.getContext('2d'),I=q.createImageData(W,H),B=I.data;
  for(let X=0;X<W;X++){const sx=X/bs;for(let Y=0;Y<H;Y++){const v=Y-V.wave(sx,Y/bs+y0,f/PF)*bs;if(v<0||v>=H-1)continue;const r=v|0,t=v-r,a=(r*W+X)*4,b=a+W*4,a0=A[a+3]*(1-t),a1=A[b+3]*t,al=a0+a1;if(al<1)continue;const d=(Y*W+X)*4;for(let i=0;i<3;i++)B[d+i]=(A[a+i]*a0+A[b+i]*a1)/al;B[d+3]=al}}
  q.putImageData(I,0,0);o['f'+f]=mk(cv,0,y0,w,h);if(f%3===2)await new Promise(r=>setTimeout(r))}
 const gc=sprCv(Math.round(gw*bs),Math.round(gh*bs)),q=gc.getContext('2d');q.imageSmoothingQuality='high';q.drawImage(gun,...(gun===img?[gx*.8,0,gw*.8,img.naturalHeight]:[0,0,gun.naturalWidth,gun.naturalHeight]),0,0,gc.width,gc.height);o.gun=mk(gc,gx,gy,gw,gh);o.ok=true;SPIC[V.id]=o}
async function pilotLoad(){
 if(!SFX.pilotSrc)return;const img=await sprImg(SFX.pilotSrc);SFX.pilotBig=img;await pilotBake(PV.side,img,PCUT*.8,img,700,380,170,1060);
 if(SFX.pilotTop){const t=await sprImg(SFX.pilotTop);await pilotBake(PV.top,t,t.naturalWidth,await sprImg(SFX.pilotTopGun),1090,446,540,110)}}
const pilotOn=()=>P.heroArt&&P.look!=='bright'&&sprReady('pilot');
/* 방향을 바꾸면 뒤쪽(머리카락, 스카프, 다리)이 늦게 따라온다: 세로 띠를 비스듬히 이어 그린다 */
function pilotBody(p,V){
 const s=SPIC[V.id]['f'+(Math.floor(p.t*24)%PF+PF)%PF],m=sprLv(s),rim=R.pass===0,e=s.w/m.c.width,o=rim?sprRim(m,R.rim/R.k/e,R.rimc):null,pad=o?o.pad:0,U=V.u;
 const lay=im=>{const N=Math.abs(p.ly)<.02?1:12,xs=[0];for(let i=1;i<N;i++)xs.push(V.ref*i/N);xs.push(V.w);
  for(let i=0;i<xs.length-1;i++){const a=xs[i],b=xs[i+1],end=i===xs.length-2,k=im.width-pad*2,x0=i?a/V.w*k+pad:0,x1=end?im.width:b/V.w*k+pad,ya=N>1?pilotLag(V,a,p.ly)*U:0,yb=N>1?pilotLag(V,b,p.ly)*U:0,X=s.x+(x0-pad)*e,q=(yb-ya)/((b-a)*U);
   g.save();g.transform(1,q,0,1,0,0);g.translate(X,s.y-pad*e+ya-q*(s.x+a*U));const w=x1-x0,ov=end?0:.6;g.drawImage(im,x0,0,w+ov,im.height,0,0,(w+ov)*e,im.height*e);g.restore()}};
 lay(o?o.c:m.c);if(!rim&&R.fl>0){g.save();g.globalAlpha*=Math.min(1,R.fl);lay(sprTint(m,`rgb(${R.flc})`));g.restore()}}
const PILOT0=RIG.pilot;
RIG.pilot=p=>{
 if(!pilotOn())return PILOT0(p);
 const top=p.top&&sprReady('pilotTop'),V=PV[top?'top':'side'],U=V.u;g.save();g.translate(-4,-34);if(p.top)g.rotate(-Math.PI/2);
 g.rotate((top?p.my*.16:p.mx*.1+p.my*.13)+p.roll-p.hurt*.5-(p.power>0?.05:0));
 const f=(46+34*Math.max(0,p.mx)-26*Math.max(0,-p.mx))*p.flame*(1+.14*Math.sin(p.t*31)+.08*Math.sin(p.t*71)),ph=(p.t*24/PF)%1,pt=(x,y)=>[(x-V.ox)*U,(y-V.oy+V.wave(x,y,ph)+pilotLag(V,x,p.ly))*U];
 for(const [x,y,k,w] of top?[[44,515,1,16],[124,465,.85,14]]:[[90,1192,1,17],[156,1000,.8,14]]){const [a,b]=pt(x,y);flame(a,b,(top?Math.PI:2.12)-p.ly*.2,f*k,w,FL1,FL2)}
 at(p.fire*-9,0,0,1,1,()=>pic(V.id,'gun'));pilotBody(p,V);
 if(R.pass){for(const [x,y] of top?[[934,205],[934,825]]:[[340,362]]){const [a,b]=pt(x,y);glow(a,b,(top?9:13)+f*.1,'#36e0c0',.5)}
  if(!top)glow((686-POX)*PU,0,12+3*Math.sin(p.t*5)+p.power*10,'#36e0c0',.45);
  if(p.fire>.35)glow(124,top?8.6:-5,18*p.fire,'#ffb24a',.8);if(p.hp<.5)glow(-30,top?0:40,14+4*Math.sin(p.t*40),'#ff8a2a',.7)}
 g.restore()};

/* ---------- 노바 캐논 빛줄기 ---------- */
function beamArt(X,y,h){
 const z=h/62,sy=z*.94,front=Math.min(L+500,X+beam.t*5200),Z=BIT.nvL.w*.62;ctx.save();ctx.translate(X,y+Math.sin(time*83)*1.5);
 ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.3;const q=ctx.createLinearGradient(0,-h*2.2,0,h*2.2);q.addColorStop(0,'rgba(47,141,255,0)');q.addColorStop(.5,'#2f8dff');q.addColorStop(1,'rgba(47,141,255,0)');ctx.fillStyle=q;ctx.fillRect(0,-h*2.2,Math.max(0,front-X-(front<L+400?170:0)),h*4.4);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';
 ctx.save();ctx.beginPath();ctx.rect(30*z,-400,Math.max(0,front-X-(front<L+400?190:0)-30*z),800);ctx.clip();
 // 두 겹을 다른 빠르기로 흘려 살아 있는 빛처럼 보이게 한다
 for(const [v,a,k] of [[1500,1,1],[2700,.55,1.16]]){ctx.globalAlpha=a;for(let x=(time*v)%Z-Z;x<front-X;x+=Z-1){ctx.save();ctx.translate(x,0);bit('nvL',.62,sy*k*(1+.05*Math.sin(time*61)));ctx.restore()}}ctx.restore();ctx.globalAlpha=1;
 if(front<L+400){ctx.save();ctx.translate(front-X,0);bit('nvE',.6,sy);ctx.restore()}
 const w=1+.08*Math.sin(time*57);bit('nvS',.62*z*w,sy*w);
 ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.5;bit('nvI'+(1+Math.floor(time*18)%2),z*.62*w);ctx.restore()}
DRAW.nova=(p,u)=>{at2(p,()=>{ctx.globalCompositeOperation='lighter';bit('nvI'+Math.min(5,u*6|0),p.s/300)})};

/* ---------- 컷인 그림 ---------- */
const cutArt=()=>fxArt()&&(G.who==='plane'?SFX.cutPlane:pilotOn()&&(SFX.cutPilot||SFX.pilotBig));
function cutPic(c,u,w,h,bh,A,v){
 const im=cutArt(),inn=1-outBack(u/.2),push=1+u*.07,jx=Math.sin(c.t*90)*2.2,jy=Math.cos(c.t*77)*1.8;ctx.save();
 if(A){// 원본에서 (620,395)가 비행기의 가운데다
  const k=(v?bh*1.4/941:Math.max(w*1.13/1672,bh*1.38/941))*push*P.cutZoom,cx=v?-w*.13:-w*.18;ctx.translate(cx-inn*w*.8+u*20+jx,jy);ctx.scale(k,k);ctx.drawImage(im,-620,-430);
  ctx.globalCompositeOperation='lighter';ctx.translate(1155-620,645-430);const r=.8+u*1.7+.18*Math.sin(c.t*70);ctx.globalAlpha=clamp(u*2,0,1);bit('nvI'+(1+Math.floor(c.t*20)%2),r);
 }else if(im===SFX.cutPilot){// (1222,265)가 포의 한가운데
  const k=Math.max(bh*1.12/667,v?0:w*1.16/2000)*push*P.cutZoom,ax=v?930:1040;ctx.translate(-inn*w*.8+u*22+jx,jy);ctx.scale(k,k);ctx.drawImage(im,-ax,-333);
  ctx.globalCompositeOperation='lighter';ctx.translate(1222-ax,265-333);ctx.globalAlpha=clamp(u*2,0,1);bit('nvI'+(1+Math.floor(c.t*20)%2),.5+u*1.1+.12*Math.sin(c.t*70));
 }else{const k=bh/(v?470:430)*push*P.cutZoom,N=30;ctx.translate(w*(v?-.07:-.1)-inn*w*.8+u*26+jx,jy+bh*.06);ctx.scale(k,k);
  const sw=im.naturalWidth,sh=im.naturalHeight;for(let i=0;i<N;i++){const x=i/N*1080,f=x=>30*clamp((560-x)/560,0,1)**1.2*Math.sin(c.t*11+x*.011),a=f(x),b=f(x+1080/N),q=(b-a)/(1080/N);ctx.save();ctx.transform(1,q,0,1,0,a-q*(x-POX));ctx.drawImage(im,x*.8,0,sw/N+1,sh,x-POX,170-520,1080/N+1.2,1060);ctx.restore()}
  ctx.globalCompositeOperation='lighter';ctx.translate(1062-POX,538-520);ctx.globalAlpha=clamp(u*2,0,1);bit('nvI'+(1+Math.floor(c.t*20)%2),.3+u*.55+.08*Math.sin(c.t*70))}
 ctx.restore()}

/* ---------- 블랙홀 ---------- */
function wellArt(w){
 const u=w.t/WELL(),r=Math.max(0,w.r),z=k=>r/k;ctx.save();ctx.translate(w.x,w.y);
 const q=ctx.createRadialGradient(0,0,r*.8,0,0,r*3+1);q.addColorStop(0,'rgba(3,6,10,.72)');q.addColorStop(1,'rgba(3,6,10,0)');ctx.fillStyle=q;disc(0,0,r*3);
 // 소용돌이는 안쪽으로 감기며 점점 빨라진다
 ctx.rotate(-(w.t*3+w.t*w.t*5));
 if(u<.07)bit('gr0',1.6);else if(u<.2)bit('gr1',z(71));else if(u<.84){const f=(w.t*7)%1;bit('gr2',z(154));ctx.globalAlpha=.5-.5*Math.cos(f*TAU);ctx.rotate(-1.1);bit('gr3',z(152));ctx.globalAlpha=1}
 else if(u<.95)bit('gr4',.35+r/96*.5);else{ctx.rotate(w.t*3+w.t*w.t*5);bit('gr5',1.5)}
 ctx.restore()}
DRAW.gburst=(p,u)=>{const i=[.08,.2,.36,.54,.78,1.01].findIndex(t=>u<t);at2(p,()=>{if(u>.88)ctx.globalAlpha=(1-u)/.12;bit('gb'+i,p.s/512*(.9+.28*outCubic(u)))})};
