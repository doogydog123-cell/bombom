'use strict';
/* ---------- 제목 로고: 시작 화면이 나올 때마다 다른 로고가 일식에서 피어난다 ----------
   고리가 그려진다(0~0.6초) → 섬광과 꽃잎 → 태양에서 번지며 글자가 드러난다(~1.7초) → 메뉴 */
const LOGO={c:null,n:0,at:-9,t0:0,key:'',snd:false,buf:null};
const LOGO_T={flash:.62,show:1.05,menu:1.35};
for(const a of LOGOS)a.pic=null,sprImg(a[5]).then(i=>a.pic=sprMips(i)).catch(()=>a.bad=true);
{const old=render;render=function(){LOGO.n++;old()}}
/* 열두 장을 섞어 한 번씩 다 보여 준 뒤 다시 섞는다. 바로 앞의 것은 잇달아 나오지 않는다 */
function logoRoll(){
 let bag=[];try{bag=JSON.parse(localStorage.logoBag||'[]').filter(i=>LOGOS[i])}catch{}
 if(!bag.length){bag=LOGOS.map((_,i)=>i);for(let i=bag.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[bag[i],bag[j]]=[bag[j],bag[i]]}if(LOGO.c&&LOGOS[bag[bag.length-1]]===LOGO.c)bag.unshift(bag.pop())}
 LOGO.c=LOGOS[bag.pop()];try{localStorage.logoBag=JSON.stringify(bag)}catch{}
 LOGO.t0=0;LOGO.snd=false}
/* 이번 프레임에 쓸 로고를 정한다. 바로 앞 프레임에 시작 화면이 없었으면 새로 고른다 */
function logoTick(){
 const key=MS.n+'/'+MS.diff,now=performance.now();
 if(LOGO.n-LOGO.at>1)logoRoll();else if(key!==LOGO.key&&LOGO.t0)LOGO.t0=Math.min(LOGO.t0,now-4000);// 고르기 시작하면 연출을 마친다
 LOGO.at=LOGO.n;LOGO.key=key;if(!LOGO.t0&&(LOGO.c.pic||LOGO.c.bad))LOGO.t0=now;
 LOGO.t=LOGO.t0?(now-LOGO.t0)/1000:0;return LOGO.c}
const logoTall=()=>LOGO.c[1]>1.2,logoMenu=()=>Math.max(.001,seg(LOGO.t,LOGO_T.menu,LOGO_T.menu+.45));
function logoPic(a,W){const t=ctx.getTransform(),px=W*Math.hypot(t.a,t.b),M=a.pic;let l=0;while(l<M.length-1&&M[l+1].c.width>=px)l++;return M[l].c}
function logoStar(x,y,R,al){if(R<.5||al<=0)return;ctx.globalCompositeOperation='lighter';ctx.globalAlpha=al;const g=ctx.createRadialGradient(x,y,0,x,y,R);g.addColorStop(0,'#ffe2a0bb');g.addColorStop(1,'#ffb84a00');ctx.fillStyle=g;disc(x,y,R);ctx.fillStyle='#fff6dc';ctx.beginPath();for(let i=0;i<8;i++){const a=i*Math.PI/4,z=i%2?R*.1:i%4?R*.62:R;ctx.lineTo(x+Math.sin(a)*z,y+Math.cos(a)*z)}ctx.fill();ctx.globalCompositeOperation='source-over'}
/* 높이 H에 맞춰 그린다. al이 center면 x가 가운데. w, h는 화면 크기 */
function drawLogo(x,y,H,al,w,h){
 const a=LOGO.c,t=LOGO.t,F=LOGO_T.flash,W=H/a[1];if(al==='center')x-=W/2;
 if(a.bad){txt('흑양',x,y+H*.62,H*.45,'#fff0d8','left',900);txt('SOL NOIR',x,y+H*.92,H*.16,'#fff0d8','left',900);return}
 const X=x+W*a[2],Y=y+W*a[3],r=W*a[4],far=Math.max(Math.hypot(X-x,Y-y),Math.hypot(x+W-X,Y-y),Math.hypot(X-x,y+H-Y),Math.hypot(x+W-X,y+H-Y));
 ctx.save();ctx.imageSmoothingQuality='high';
 // 하늘은 어둠에서 시작해 섬광과 함께 밝아진다
 const dark=.86*(1-seg(t,F,F+.75));if(dark>0){ctx.globalAlpha=dark;ctx.fillStyle='#04030c';ctx.fillRect(0,0,w,h)}
 if(!a.pic){ctx.restore();return}
 const breathe=.5+.5*Math.sin(time*1.4),lit=seg(t,F-.1,F+.5);
 let g=ctx.createRadialGradient(X,Y,r,X,Y,r*2.1);g.addColorStop(0,'#ffb84a');g.addColorStop(1,'#ff9a2a00');ctx.globalAlpha=lit*(.12+.2*breathe+.6*(1-seg(t,F,F+1)));ctx.fillStyle=g;disc(X,Y,r*2.1);
 // 고리가 한 바퀴 그려진다
 if(t<LOGO_T.show+.7){const u=outCubic(seg(t,.08,F)),k=1-seg(t,LOGO_T.show,LOGO_T.show+.6);ctx.globalAlpha=seg(t,0,.25)*k;ctx.fillStyle='#050409';disc(X,Y,r);ctx.globalAlpha=k;ctx.lineCap='round';if(u>0)for(const [c,q] of [['#ff9a2a55',.3],['#e9b440',.12],['#fff0c0',.045]]){ctx.strokeStyle=c;ctx.lineWidth=r*q;ctx.beginPath();ctx.arc(X,Y,r*1.05,-Math.PI/2,-Math.PI/2+TAU*u);ctx.stroke()}
  if(u>0&&t<F){const q=-Math.PI/2+TAU*u;logoStar(X+Math.cos(q)*r*1.05,Y+Math.sin(q)*r*1.05,r*.55,.9)}}
 if(t>=F){
  if(!LOGO.snd){LOGO.snd=true;if(t<F+.3)Snd.play('check',.7)}
  const v=(t-F)/1.05,ease=v<1?1-(1-v)**2:1,img=logoPic(a,W),sheen=seg(t,1.75,2.55);
  if(v>=1&&(sheen<=0||sheen>=1)){ctx.globalAlpha=1;ctx.drawImage(img,x,y,W,H)}
  else{// 태양에서 번져 나가는 경계만 금빛으로 달군다
   const B=LOGO.buf||(LOGO.buf=document.createElement('canvas')),K=img.width/W;if(B.width!==img.width||B.height!==img.height){B.width=img.width;B.height=img.height}const o=B.getContext('2d');o.globalCompositeOperation='source-over';o.clearRect(0,0,B.width,B.height);o.drawImage(img,0,0);const cx=(X-x)*K,cy=(Y-y)*K;
   if(v<1){const soft=far*.34*K,R1=(r*.9+(far*1.36-r*.9)*ease)*K,R0=Math.max(0,R1-soft);
    let q=o.createRadialGradient(cx,cy,R0,cx,cy,R1);q.addColorStop(0,'#ffc24a00');q.addColorStop(.45,'#ffc24aee');q.addColorStop(1,'#ffffff');o.globalCompositeOperation='source-atop';o.fillStyle=q;o.fillRect(0,0,B.width,B.height);
    q=o.createRadialGradient(cx,cy,R0,cx,cy,R1);q.addColorStop(0,'#000');q.addColorStop(.55,'#000');q.addColorStop(1,'#0000');o.globalCompositeOperation='destination-in';o.fillStyle=q;o.fillRect(0,0,B.width,B.height)}
   else{const p=(-.3+1.6*sheen)*B.width,d=B.width*.13,q=o.createLinearGradient(p-d,0,p+d,d*.9);q.addColorStop(0,'#ffd06a00');q.addColorStop(.5,'#ffc850dd');q.addColorStop(1,'#ffd06a00');o.globalCompositeOperation='source-atop';o.fillStyle=q;o.fillRect(0,0,B.width,B.height)}
   ctx.globalAlpha=1;ctx.drawImage(B,x,y,W,H)}
  // 섬광, 퍼지는 빛 고리, 흩날리는 꽃잎
  const s=(t-F)/.75;if(s<1){ctx.globalCompositeOperation='lighter';const Q=Math.max(w,h)*(.3+.5*s);g=ctx.createRadialGradient(X,Y,0,X,Y,Q);g.addColorStop(0,'#ffd98a');g.addColorStop(.35,'#c8842e88');g.addColorStop(1,'#4a2a6a00');ctx.globalAlpha=.6*(1-s)**2;ctx.fillStyle=g;ctx.fillRect(0,0,w,h);ctx.globalAlpha=(1-s)*.8;ctx.strokeStyle='#ffd98a';ctx.lineWidth=1+5*(1-s);ctx.beginPath();ctx.arc(X,Y,r+Math.max(w,h)*.55*outCubic(s),0,TAU);ctx.stroke();ctx.globalCompositeOperation='source-over';logoStar(X,Y-r*1.05,r*2.6*(1-s*.6),(1-s)**.7)}
  const pl=SPIC.nucleus?.petal,p=(t-F)/2.3;if(pl&&p<1)for(let i=0;i<16;i++){const q=hash(i+7),an=i/16*TAU+q*.5,D=(r+(90+210*hash(i+31))*(1-(1-p)**3)),z=(.1+.13*q)*(1-p*.35),m=pl.m[Math.min(2,pl.m.length-1)];ctx.save();ctx.globalAlpha=Math.min(1,p*9)*(1-p)**.8;ctx.translate(X+Math.cos(an)*D-p*p*50,Y+Math.sin(an)*D*.8+p*p*70);ctx.rotate(an+p*(i%2?5:-5));ctx.scale(z,z*(.55+.45*Math.sin(t*5+i)));ctx.drawImage(m.c,pl.x,pl.y,pl.w,pl.h);ctx.restore()}
  // 다 나온 뒤에는 4초마다 고리 위 한 점이 반짝인다
  const u=((t-F-3)%4)/.9;if(t>F+3&&u<1){const q=Math.sin(u*Math.PI);logoStar(X,Y-r*1.05,r*.8*q,q)}}
 ctx.restore()}
