'use strict';
/* ---------- 마무리 그림 쓰기: 보스 폭발, 격추, 광선, 타이틀, 엔딩 ---------- */
function frameArt(L,i,p,D,al=1){const M=L[i],t=ctx.getTransform(),px=Math.hypot(t.a,t.b)*D;let l=0;while(l<M.length-1&&M[l+1].c.width>=px)l++;ctx.save();ctx.translate(p.x,p.y);ctx.globalAlpha*=al;ctx.imageSmoothingQuality='high';ctx.drawImage(M[l].c,-D/2,-D/2,D,D);ctx.restore()}
/* 빛이 샌다 → 빨려 든다 → 섬광 → 거대한 불덩이 → 흩어짐 → 재 */
DRAW.bossboom=(p,u)=>{const T=[.12,.25,.32,.48,.72,1.01],i=T.findIndex(q=>u<q),a=i?T[i-1]:0,k=(u-a)/(T[i]-a);frameArt(SFX.boss,i,p,p.s*[.34+.12*k,.46-.22*k,.75+.35*k,.72+.2*outCubic(k),.95+.12*k,1.08+.1*k][i],i===5?1-k:i===0?Math.min(1,k*3):1)};
DRAW.down=(p,u)=>{const T=[.08,.2,.36,.55,.77,1.01],i=T.findIndex(q=>u<q),a=i?T[i-1]:0,k=(u-a)/(T[i]-a);frameArt(SFX.down,i,p,p.s*[.8+.3*k,.72+.12*k,.92+.06*k,1+.05*k,1.06+.05*k,1.12+.06*k][i],i===5?1-k:1)};
/* 광선이 끝나는 곳: 전장 안쪽을 마지막으로 벗어나는 벽 */
function rayEnd(x,y,a,len){const c=Math.cos(a),s=Math.sin(a),out=f=>{const X=x+c*f,Y=y+s*f;return X<-30||X>L+30?2:Y<ceilY(X)||Y>floorY(X)?1:0};let f=len;while(f>40&&out(f))f-=26;if(f>=len)return [len,false];let lo=f,hi=f+26;for(let i=0;i<5;i++){const m=(lo+hi)/2;out(m)?hi=m:lo=m}return out(hi)===1?[hi+4,true]:[len,false]}
{const old=drawRays;drawRays=function(){
 if(!fxArt()||!BIT.bm)return old();const all=rays;rays=all.filter(r=>r.jet);old();rays=all;
 for(const r of all){if(r.jet)continue;const [x,y,a]=rayPos(r),[len,hit]=rayEnd(x,y,a,r.len);ctx.save();ctx.translate(x,y);ctx.rotate(a);
  if(r.t<r.t0){const u=r.t/r.t0;if(r.a1!==undefined){ctx.save();ctx.rotate(-a);ctx.globalAlpha=.1+.08*Math.sin(time*18);ctx.fillStyle='#ff4a3a';ctx.beginPath();ctx.moveTo(0,0);ctx.arc(0,0,r.len,Math.min(r.a,r.a1),Math.max(r.a,r.a1));ctx.fill();ctx.restore()}
   ctx.globalAlpha=.3+.5*u*(Math.sin(time*50)>0?1:.5);bit('bl',len/64,(5+5*u)/28);ctx.globalAlpha=1;for(const [c,k] of [['#5c0a18',.58],['#ff3a3a',.46],['#ffb08a',.34],['#ffffff',.24]]){ctx.fillStyle=c;disc(0,0,r.w*k*u)}}
  else{const w=rayW(r)*(1+.07*Math.sin(time*70)),k=w*1.35/88;if(w>.5){bit('bm',len/64,k);if(hit){ctx.save();ctx.translate(len,0);const q=k;bit('bt',q*(1+.12*Math.sin(time*55)),q*(Math.sin(time*31)>0?1:-1));ctx.restore()}bit('bh',k*88/74)}}
  ctx.restore()}ctx.globalAlpha=1}}
/* 흩날리는 하얀 꽃잎 */
function petals(w,h,n,sp,al){const s=SPIC.nucleus?.petal;if(!s)return;for(let i=0;i<n;i++){const q=.35+hash(i+60)*.75,X=mod(hash(i)*w*1.2-time*sp*q,w*1.2)-w*.1,Y=mod(hash(i+20)*h+Math.sin(time*.5+i*2)*18+time*sp*.22*q,h*1.1)-h*.05,m=s.m[Math.min(s.m.length-1,q>.8?1:2)],z=q*.42*Math.min(w,h)/540;ctx.save();ctx.globalAlpha=al*(.5+.5*q);ctx.translate(X,Y);ctx.rotate(time*.35*(i%2?1:-1)*q+i*1.7);ctx.scale(z,z*(.55+.45*Math.sin(time*.9*q+i)));ctx.drawImage(m.c,s.x,s.y,s.w,s.h);ctx.restore()}ctx.globalAlpha=1}
/* 타이틀: 검은 태양의 고리가 숨 쉬듯 빛난다 */
function titleArt(w,h){
 const im=bgArt('title');if(!im)return false;const v=G.vert,z=1+.008*Math.sin(time*.5),W=(v?h*.52*16/9:Math.max(w*1.28,h*16/9*1.02))*z,H=W*im.height/im.width,X=v?w/2-W*.498:Math.min(0,w*.64-W*.498),Y=v?0:(h-H)*.62;
 ctx.fillStyle='#0b0a1b';ctx.fillRect(0,0,w,h);ctx.imageSmoothingQuality='high';ctx.drawImage(im,X,Y,W,H);
 const cx=X+W*.498,cy=Y+H*.6,R=W*.084,b=.5+.5*Math.sin(time*1.4);ctx.save();ctx.globalCompositeOperation='lighter';ctx.beginPath();ctx.arc(cx,cy,R*2.6,0,TAU);ctx.arc(cx,cy,R*.97,0,TAU,true);const g0=ctx.createRadialGradient(cx,cy,R*.9,cx,cy,R*2.6);g0.addColorStop(0,'#ffcf6a');g0.addColorStop(.18,'#c8842e');g0.addColorStop(1,'#00000000');ctx.globalAlpha=.16+.26*b;ctx.fillStyle=g0;ctx.fill();ctx.restore();
 petals(w,v?h*.5:h,v?7:10,22,.85);
 const q=v?ctx.createLinearGradient(0,h*.34,0,h*.52):ctx.createLinearGradient(0,0,w*.52,0);if(v){q.addColorStop(0,'#0b0a1b00');q.addColorStop(.75,'#0b0a1be8');q.addColorStop(1,'#0b0a1b')}else{q.addColorStop(0,'#0b0a1be0');q.addColorStop(.55,'#0b0a1ba8');q.addColorStop(1,'#0b0a1b00')}ctx.fillStyle=q;ctx.fillRect(0,v?h*.34:0,w,h);return true}
/* 엔딩: 하얀 섬광이 걷히면 새벽 하늘이 천천히 다가온다 */
function endArt(w,h,t){
 const day=MS.n===6&&bgArt('dawn'),im=day||bgArt('ending');if(!im)return false;const v=G.vert,bk=day?'#1a5fbe':'#4a2a5a',u=outCubic(clamp(t/14,0,1)),W=(v?w*1.32:Math.max(w,h*16/9))*(1.08-.06*u),H=W*im.height/im.width,X=v?-(W-w)*(day?1:.72-.12*u):-(W-w)*.5,Y=v?0:-(H-h)*.5;
 ctx.fillStyle=bk;ctx.fillRect(0,0,w,h);ctx.imageSmoothingQuality='high';ctx.drawImage(im,X,Y,W,H);if(v){let q=ctx.createLinearGradient(0,H*.8,0,H);q.addColorStop(0,bk+'00');q.addColorStop(1,bk);ctx.fillStyle=q;ctx.fillRect(0,H*.8,w,h)}
 petals(w,v?H:h,12,34,.95);if(!v){const q=ctx.createLinearGradient(0,0,w*.55,0);const cc=day?'10,50,120':'74,26,78';q.addColorStop(0,`rgba(${cc},.5)`);q.addColorStop(1,`rgba(${cc},0)`);ctx.globalAlpha=seg(t,1.6,2.6);ctx.fillStyle=q;ctx.fillRect(0,0,w,h);ctx.globalAlpha=1}
 if(t<2){ctx.fillStyle='#fff6e6';ctx.globalAlpha=1-seg(t,.3,2);ctx.fillRect(0,0,w,h);ctx.globalAlpha=1}return true}
if(SPR.item?.hp)ITEM.hp='#ff7ac0';// 심장 캡슐에 맞춰 분홍빛
