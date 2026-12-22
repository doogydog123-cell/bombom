'use strict';
/* ---------- 원화 그리기 ----------
   art-*.js 의 부품 그림을 도형 부품과 똑같이 쓴다. 밝은 테두리, 하얗게 번쩍임, 물들이기도 함께 된다.
   그림이 준비되기 전이거나 원화를 끄면 원래 도형을 그린다. */
const SPR={},SPIC={},SFX={},SBG={};
const sprCv=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,w);c.height=Math.max(1,h);return c};
/* 작게 그릴 때 깨지지 않도록 절반씩 줄인 그림을 미리 만들어 둔다 */
function sprMips(img){const L=[];let s=img,w=img.naturalWidth,h=img.naturalHeight;for(let i=0;i<5&&w>3&&h>3;i++){const c=sprCv(Math.round(w),Math.round(h)),x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(s,0,0,c.width,c.height);L.push({c,tint:new Map()});s=c;w/=2;h/=2}return L}
function sprTint(m,color){let t=m.tint.get(color);if(!t){if(m.tint.size>7)m.tint.clear();t=sprCv(m.c.width,m.c.height);const x=t.getContext('2d');x.drawImage(m.c,0,0);x.globalCompositeOperation='source-in';x.fillStyle=color;x.fillRect(0,0,t.width,t.height);m.tint.set(color,t)}return t}
const sprReady=id=>!!SPIC[id]?.ok;
const sprImg=async s=>{const i=new Image();i.src=s;await i.decode();return i};
/* 총알·섬광·파편 조각. 기준점을 지금 원점에 맞춰 그린다. sx, sy는 원본 1px의 크기 */
const BIT={};
function bit(k,sx,sy=sx,c=ctx,mul=null){
 const b=BIT[k];if(!b)return;const t=c.getTransform(),px=Math.hypot(t.a,t.b)*b.w*Math.abs(sx);let l=0;while(l<b.m.length-1&&b.m[l+1].c.width>=px)l++;
 let im=b.m[l].c;if(mul){const id=mul+l;let v=b.mul.get(id);if(!v){if(b.mul.size>40)b.mul.clear();v=sprCv(im.width,im.height);const x=v.getContext('2d');x.drawImage(im,0,0);x.globalCompositeOperation='color';x.fillStyle=mul;x.fillRect(0,0,v.width,v.height);x.globalCompositeOperation='destination-in';x.drawImage(im,0,0);b.mul.set(id,v)}im=v}
 c.drawImage(im,-b.ax*sx,-b.ay*sy,b.w*sx,b.h*sy)}
/* 파편 색에 맞는 재질을 고른다: 뼈, 붉은 껍질, 강철. 그 밖의 색은 강철을 물들인다 */
const matC=new Map();function shardMat(c){let v=matC.get(c);if(!v){const [r,g2,b]=hex(c);v=r>g2*1.55&&r>b*1.25?['re',4,null]:r>185&&g2>165&&b>120&&r-b>18?['bo',6,null]:Math.max(r,g2,b)-Math.min(r,g2,b)<42?['st',6,null]:['st',6,c];matC.set(c,v)}return v}
/* 폭발 장면과 배경 */
async function fxLoad(){try{await Promise.all(Object.entries(SFX.bits||{}).map(async([k,[ax,ay,w,h,s]])=>{BIT[k]={ax,ay,w,h,m:sprMips(await sprImg(s)),mul:new Map()}}));for(const [k,L] of Object.entries(SFX.src||{}))SFX[k]=(await Promise.all(L.map(sprImg))).map(sprMips);for(const [k,s] of Object.entries(SBG.src||{}))SBG[k]=sprMips(await sprImg(s))[0].c;SFX.ok=!!SFX.small;if(SFX.cut){SFX.cutPlane=await sprImg(SFX.cut.plane);if(SFX.cut.pilot)SFX.cutPilot=await sprImg(SFX.cut.pilot)}SBG.ok=true;await pilotLoad()}catch(e){console.warn('이펙트 그림을 읽지 못해 도형으로 그립니다',e)}}
const fxArt=()=>P.heroArt&&P.look!=='bright'&&SFX.ok,bgArt=k=>P.heroArt&&P.look!=='bright'&&SBG.ok&&SBG[k];
/* 처음 섬광은 짧게, 연기는 길게 보여 준다 */
const FXT={small:[.07,.17,.36,.56,.79,1],big:[.04,.09,.15,.22,.3,.4,.5,.6,.7,.8,.91,1]};
function boomArt(p,u){
 const big=p.s>=90,F=big?[...SFX.bigA,...SFX.bigB]:SFX.small,i=Math.min(F.length-1,FXT[big?'big':'small'].findIndex(t=>u<=t)),q=p.s>170?170+(p.s-170)*.38:p.s,D=q*(big?2.15:2.3)*(1+.1*u);/* 아주 큰 폭발도 비행기를 덮지 않게 */
 if(i<0)return;p.r??=[rand(0,TAU),Math.random()<.5?-1:1];const M=F[i],t=ctx.getTransform(),px=Math.hypot(t.a,t.b)*D;let l=0;while(l<M.length-1&&M[l+1].c.width>=px)l++;
 ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.r[0]);ctx.scale(p.r[1],1);if(u>.85)ctx.globalAlpha*=(1-u)/.15;ctx.imageSmoothingQuality='high';ctx.drawImage(M[l].c,-D/2,-D*.485,D,D);ctx.restore()}
function sprLoad(){return Promise.all([fxLoad(),...Object.entries(SPR).map(async([id,parts])=>{const o=SPIC[id]={ok:false};
 try{await Promise.all(Object.entries(parts).map(async([k,[x,y,w,h,src]])=>{const i=new Image();i.src=src;await i.decode();o[k]={x,y,w,h,m:sprMips(i)}}));o.ok=true}catch(e){console.warn('원화를 읽지 못해 도형으로 그립니다:',id,e)}})])}
const RIMDIR=[...Array(12)].map((_,i)=>[Math.cos(i*TAU/12),Math.sin(i*TAU/12)]);
/* 밝은 테두리: 굵기마다 한 번만 만들어 두고 다시 쓴다 */
function sprRim(m,r,color){
 const q=Math.max(.5,Math.round(r*2)/2),key=color+q;m.rim??=new Map();let o=m.rim.get(key);
 if(!o){if(m.rim.size>9)m.rim.clear();const pad=Math.ceil(q)+1,c=sprCv(m.c.width+pad*2,m.c.height+pad*2),x=c.getContext('2d'),t=sprTint(m,color);for(const [a,b] of RIMDIR)x.drawImage(t,pad+a*q,pad+b*q);m.rim.set(key,o={c,pad})}
 return o}
function sprLv(s){const t=g.getTransform(),px=Math.max(Math.hypot(t.a,t.b),Math.hypot(t.c,t.d)*.5)*s.w;let i=0;while(i<s.m.length-1&&s.m[i+1].c.width>=px)i++;g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';return s.m[i]}
function pic(id,k){
 const s=SPIC[id][k],m=sprLv(s),e=s.w/m.c.width;
 if(R.pass===0){const o=sprRim(m,R.rim/R.k/e,R.rimc);g.drawImage(o.c,s.x-o.pad*e,s.y-o.pad*e,o.c.width*e,o.c.height*e);return}
 g.drawImage(m.c,s.x,s.y,s.w,s.h);
 if(R.fl>0){g.save();g.globalAlpha*=Math.min(1,R.fl);g.drawImage(sprTint(m,`rgb(${R.flc})`),s.x,s.y,s.w,s.h);g.restore()}}
/* 곧게 그린 그림을 마디로 나눠 휘어 그린다(촉수, 꼬리, 머리카락). 왼쪽이 뿌리, a는 뻗는 방향, bend는 ribbon과 같다 */
function picBend(id,k,x,y,a,n,bend){
 const s=SPIC[id][k],m=sprLv(s),e=s.w/m.c.width,rim=R.pass===0,o=rim?sprRim(m,R.rim/R.k/e,R.rimc):null,src=o?o.c:m.c,pad=o?o.pad:0,W=m.c.width/n,len=s.w/n,H=src.height*e,Y=s.y-pad*e,over=Math.max(1,W*.16);
 const layer=im=>{let cx=x,cy=y;for(let i=0;i<n;i++){const q=a+bend((i+.5)/n,i),c=Math.cos(q),d=Math.sin(q),x0=i?i*W+pad:0,x1=i===n-1?im.width:Math.min(im.width,(i+1)*W+pad+over);
  g.save();g.translate(cx,cy);g.rotate(q);g.drawImage(im,x0,0,x1-x0,im.height,i?0:-pad*e,Y,(x1-x0)*e,H);g.restore();cx+=c*len;cy+=d*len}};
 layer(src);if(!rim&&R.fl>0){g.save();g.globalAlpha*=Math.min(1,R.fl);layer(sprTint(m,`rgb(${R.flc})`));g.restore()}}

/* ---------- 비행기 (옆모습) ---------- */
const PLANE0=RIG.plane;
RIG.plane=p=>{
 if(!P.heroArt||P.look==='bright'||!sprReady('plane'))return PLANE0(p);
 const w=k=>pic('plane',k),t=p.t,bank=p.my*.62,cr=Math.cos(p.roll),
  f=(74+44*Math.max(0,p.mx)-40*Math.max(0,-p.mx))*p.flame*(1+.11*Math.sin(t*31)+.07*Math.sin(t*71)),buzz=p.flame>0?Math.sin(t*63)*.35:0,
  // 오르내릴 때 한쪽 날개는 펴지고 다른 쪽은 접힌다. 구르면 한 바퀴 돌며 뒤집힌다
  flip=v=>Math.abs(v)<.06?.06*(v<0?-1:1):v,up=flip((1+bank*.55)*cr),dn=flip((1-bank*.55)*cr),
  hinge=(y,sy,r,k)=>at(-20,y,r,1,sy,()=>{g.translate(20,-y);w(k)});
 // 엔진 불꽃
 flame(-118,3,Math.PI+p.ly*.2,f,31,FL1,FL2);flame(-116,-13,Math.PI+p.ly*.24+.05,f*.5,9,FL1,FL2);flame(-116,18,Math.PI+p.ly*.16-.05,f*.5,9,FL1,FL2);
 const back=cr<0;
 hinge(-10,flip((1+bank*.3)*cr),0,'fin');
 at(p.fire*-15,0,0,1,1,()=>w('gun'));
 if(back)hinge(-8,up,0,'wu');
 hinge(6,dn,p.ly*.035,'wd');
 w('body');at(p.fire*-3.5,0,0,1,1,()=>w('pod'));
 at(buzz-Math.max(0,p.mx)*1.5,0,0,1,1,()=>w('eng'));w('scoop');
 if(p.flame>0)glow(-121,3,(17+f*.1)*(1+.08*Math.sin(t*50)),'#36e0c0',.75);
 w('glass');
 if(!back)hinge(-8,up,p.ly*-.035,'wu');
 if(R.pass&&p.fire>.35)glow(114,18.5,20*p.fire,'#ffb24a',.8);
 if(R.pass&&p.hp<.5)glow(-40,-6,16+4*Math.sin(t*40),'#ff8a2a',.8)};

/* ---------- 비행기 (위에서 본 모습, 종스크롤용) ---------- */
const PLANETOP0=RIG.planeTop;
RIG.planeTop=p=>{
 if(!P.heroArt||P.look==='bright'||!sprReady('planeTop'))return PLANETOP0(p);
 const w=k=>pic('planeTop',k),t=p.t,k0=Math.cos(clamp(p.my*.6,-1,1)+p.roll),k=Math.abs(k0)<.08?.08*(k0<0?-1:1):k0,
  f=(66+42*Math.max(0,p.mx)-38*Math.max(0,-p.mx))*p.flame*(1+.12*Math.sin(t*31)+.07*Math.sin(t*71)),
  // 기울면 내려간 쪽 날개는 넓게, 올라간 쪽은 좁게 보인다
  two=f=>{for(const s of [-1,1])at(0,0,0,1,s*(1-s*p.my*.12),()=>f(s))};
 flame(-114,0,Math.PI+p.ly*.2,f,30,FL1,FL2);
 at(0,0,0,1,k,()=>{
  two(()=>w('tail'));
  two(()=>{at(p.fire*-12,0,0,1,1,()=>w('gun'));at(p.fire*-3,0,0,1,1,()=>w('pod'));w('wing');if(R.pass&&p.fire>.35)glow(77,-47.6,15*p.fire,'#ffb24a',.8)})});
 at(0,0,0,1,lerp(.8,1,Math.abs(k))*(k<0?-1:1),()=>{at(p.flame>0?Math.sin(t*63)*.35:0,0,0,1,1,()=>w('eng'));w('body');w('glass')});
 if(p.flame>0)glow(-118,0,(15+f*.1)*(1+.08*Math.sin(t*50)),'#36e0c0',.75);
 if(R.pass&&p.hp<.5)glow(-40,-6,16+4*Math.sin(t*40),'#ff8a2a',.8)};

/* ---------- 포드, 비트, 아이템 ---------- */
const artOn=id=>P.heroArt&&P.look!=='bright'&&sprReady(id);
/* 기체가 아닌 것을 게임 화면에 바로 그릴 때 쓴다 */
function icon(k,z=1,tint){const o=g;g=ctx;R.pass=1;R.fl=0;ctx.save();ctx.scale(z,z);if(tint){const s=SPIC.item[k],m=s.m[Math.min(2,s.m.length-1)];ctx.drawImage(sprTint(m,tint),s.x,s.y,s.w,s.h)}else pic('item',k);ctx.restore();g=o}
const POD0=RIG.pod;
RIG.pod=p=>{
 if(!artOn('pod'))return POD0(p);
 const w=k=>pic('pod',k),r=p.t*(2.4+p.power*10),o=p.power*5+Math.sin(p.t*4)*.8;
 if(R.pass)glow(0,0,52+4*Math.sin(p.t*9),'#36e0c0',.5);
 for(let i=0;i<4;i++)at(0,0,r+i*TAU/4,1,1,()=>at(15+o,2,p.power*-.25,1,1,()=>w('claw')));
 w('core');glow(1.7,1,13+2.5*Math.sin(p.t*8)+p.power*9,'#36e0c0',.55+.35*p.power)};
