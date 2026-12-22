'use strict';
/* ---------- 5스테이지 적 (원화) ---------- */
/* 곧은 줄기 그림을 점들을 잇는 곡선 위에 휘어 그린다 */
function picPath(id,k,pts,n){
 const s=SPIC[id][k],m=sprLv(s),e=s.w/m.c.width,rim=R.pass===0,o=rim?sprRim(m,R.rim/R.k/e,R.rimc):null,pad=o?o.pad:0,N=pts.length-1,P0=u=>{const v=u*N,i=Math.min(N-1,v|0),f=v-i,[a,b,c,d]=[pts[Math.max(0,i-1)],pts[i],pts[i+1],pts[Math.min(N,i+2)]];return [0,1].map(q=>.5*(2*b[q]+(c[q]-a[q])*f+(2*a[q]-5*b[q]+4*c[q]-d[q])*f*f+(3*b[q]-a[q]-3*c[q]+d[q])*f*f*f))},P=Array.from({length:n+1},(_,i)=>P0(i/n));
 const lay=(im,ov=.22)=>{const w=m.c.width/n,h=im.height*e;for(let i=0;i<n;i++){const [a,b]=[P[i],P[i+1]],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(l<.05)continue;const q=i<n-1?w*ov:0;g.save();g.translate(a[0],a[1]);g.rotate(Math.atan2(b[1]-a[1],b[0]-a[0]));g.drawImage(im,pad+w*i,0,w+q,im.height,0,-h/2,l*(1+q/w),h);g.restore()}};
 lay(o?o.c:m.c);if(!rim&&R.fl>0){g.save();g.globalAlpha*=Math.min(1,R.fl);lay(sprTint(m,`rgb(${R.flc})`),.01);g.restore()}}
/* 세포: 말랑하게 출렁인다. 막에서는 오목한 칸과 둥근 칸이 서로 끼워진다 */
artRig('cell',(p,w)=>{const q=Math.sin(p.t*3.1)*.05,r=p.row;if(r===undefined)at(0,0,q,1+q,1-q,()=>w('a'));else if(r%2)at(0,0,Math.PI/2,1.12+q,1.05-q,()=>w('b'));else at(1,0,q*1.4,.94-q,.94+q,()=>w('a'))});
/* 큰 백혈구: 부풀었다 줄며 구르고, 쏠 때 입이 빛난다 */
artRig('leuko',(p,w)=>{const t=p.t,q=.035*Math.sin(t*2.6)+p.charge*.05,s=.03*Math.sin(t*1.9);at(0,0,.13*Math.sin(t*1.1),1+q+s,1+q-s,()=>w('body'));if(p.charge>0)glow(-8.5,1.5,24*p.charge,'#ffb24a',.9);rift(p.hp,['M6,-24 L2,-14 L12,-8','M16,6 L8,14 L18,22'])});
artRig('leuk2',(p,w)=>{const s=Math.sin(p.t*11);at(0,0,s*.13+p.ly*.35,1+s*.05,1-s*.05,()=>w('body'))});
artRig('plate',(p,w)=>at(0,0,-p.t*4,1,1,()=>w('body')));
/* 항체: 두 갈래를 오므리며 구슬이 밝아지면 돌진한다 */
artRig('antib',(p,w)=>{const c=p.charge,o=.05*Math.sin(p.t*5);if(c>.95)flame(23,0,0,44,11,'#ff5a1f','#ffc14a');w('rod');at(0,0,-c*.24+o,1,1,()=>w('up'));at(0,0,c*.24-o,1,1,()=>w('dn'));const k=1+.08*Math.sin(p.t*7)+c*.25;at(-24.5,0,0,k,k,()=>w('orb'));if(c>0)glow(-24.5,0,26*c,'#ffb24a',.95)});
/* 벽 촉수: 뿌리는 벽에 붙고 줄기가 휘며, 봉오리가 부풀며 구슬이 빛난다 */
artRig('tendril',(p,w)=>{const k=p.sk||1,s=(p.seg||[[-4,-24],[-10,-46],[-18,-66],[-28,-84],[-40,-98]]).map(([x,y])=>[x/k,y/k]),[a,b]=[s[3],s[4]],r=Math.atan2(b[1]-a[1],b[0]-a[0]),r0=Math.atan2(s[0][1],s[0][0]),c=p.charge,z=1+.03*Math.sin(p.t*2.7);
 at(0,0,r0-Math.PI,.95,.95,()=>w('root'));const g0=[Math.cos(r0)*8,Math.sin(r0)*8];picPath('tendril','seg',[g0,s[0],s[1],s[2],s[3]],14);
 at(a[0],a[1],r-Math.PI,.86*z,(.86+c*.16)*z,()=>{w('bud');glow(-32,0,16+26*c,c>.05?'#ffb24a':'#f4e8ff',.4+.5*c)})});
Object.assign(KIND.cell,{cols:['#f0706a','#b8434c','#ffc0b4']});Object.assign(KIND.leuko,{cols:['#f0ecf4','#b9a4dc','#7a2a5c']});Object.assign(KIND.leuk2,{cols:['#e8d0ec','#b890c4','#3a2430']});
Object.assign(KIND.antib,{cols:['#f0c04a','#b07a20','#f4ece0']});Object.assign(KIND.plate,{cols:['#d8305c','#8a1838','#f8a0b8']});Object.assign(KIND.tendril,{cols:['#a03ab0','#5c2478','#e6d8bc']});
/* 대동맥 벌레: 젤리 마디가 등불처럼 차례로 밝아지고, 더듬이의 등불이 공격을 미리 알린다 */
artRig('aorta',(p,w)=>{const k=p.sk||1,t=p.t,s=(p.seg||Array.from({length:11},(_,i)=>[(i+1)*24*k,Math.sin(i*.8+t*2)*22*k])).map(([x,y])=>[x/k,y/k]),n=s.length,c=Math.max(p.open||0,p.charge),lk=(p.fd||1)<0?0:(p.look||0)*.35;
 for(let i=n-1;i>=0;i--){const [x,y]=s[i],[a,b]=i?s[i-1]:[0,0],r=lerp(1.02,.5,i/(n-1)),q=1+.04*Math.sin(t*5-i*.9),hot=p.rip!==undefined&&Math.abs(p.rip-i)<1.2;
  at(x,y,Math.atan2(y-b,x-a),1,1,()=>{if(i===n-1){at(-14,0,.22*Math.sin(t*6),.95,.95+.12*Math.sin(t*6),()=>w('tail'));return}
   if(i%2)at(0,0,0,Math.max(.92,r*1.12),r*1.08*q,()=>w('ring'));else{at(0,0,0,Math.max(.62,r*.72),r*1.02*q,()=>w('jel'));glow(0,0,(hot?46:26+5*Math.sin(t*3-i*.8))*r,hot?'#ffe98a':'#ffa83a',hot?.95:.28)}})}
 at(0,0,lk,p.fd||1,1,()=>{const z=1+c*.05;at(0,0,0,z,z,()=>w('head'));glow(-27,1.5,18+40*c,c>.05?'#ffb24a':'#ff8a3a',.25+.65*c);
  at(-6,-33,.34+.12*Math.sin(t*2.3)-c*.18,.92,.92,()=>{w('lure');glow(-51,12,18+34*c,c>.05?'#ffd06a':'#ffe8f4',.55+.4*c)});
  rift(p.hp,['M4,-26 L-2,-12 L10,-4','M22,20 L12,10 L24,2','M30,-18 L22,-8 L32,0'])});if(p.hp<.3)glow(16,-6,22+7*Math.sin(t*30),'#ff8a2a',.9)});
Object.assign(KIND.aorta,{cols:['#e6d8bc','#f0a030','#a02a68','#ffb24a']});
/* 최종 보스 생체 핵: 검은 태양. 1단계는 줄기로 벽에 이어진 완전한 일식, 2단계는 줄기가 끊기고 빛이 새는 일식, 3단계는 드러난 태양 */
const SUNX=-32;
artRig('nucleus',(p,w)=>{const t=p.t,b=p.beat??Math.max(0,Math.sin(t*4))*.5,f=p.phs||1,c=p.charge,sf=clamp((p.sft||0)/1.6,0,1),z=1+b*.045,
 arm=(id,x,y,a,l,q,sp,n=7)=>{const P=[[x,y]];let X=x,Y=y;for(let i=0;i<n;i++){const u=(i+1)/n,k=a+Math.sin(t*sp-i*.75+x+y*.07)*q*u;X+=Math.cos(k)*l/n;Y+=Math.sin(k)*l/n;P.push([X,Y])}picPath('nucleus',id,P,18)};
 if(f===3)for(let i=0;i<8;i++){const a=(i+.5)/8*TAU+t*.22;arm('fire',-8+Math.cos(a)*34,Math.sin(a)*34,a,128*(1-sf*.75),.5,3.6)}
 else{if(f===1||sf>.35)for(let i=0;i<5;i++)arm('stem',34,(i-2)*17,(i-2)*.24,f===1?330:330*sf,.1,1.2);if(f===2)for(let i=0;i<6;i++)arm('tent',30,(i-2.5)*16,(i-2.5)*.3,205*(1-sf*.8),.42,2.3)}
 // 꽃잎 뒤로 새는 빛
 if(R.pass&&f>1)glow(SUNX,0,(f===3?120:92)*(1+b*.12),'#ffb83a',f===3?.4:.3);
 at(0,0,0,z,2-z,()=>{
  if(f===3){at(0,0,0,.87,.87,()=>w('sun'));glow(SUNX*.87,0,40+10*b+34*c,'#ffc24a',.8);if(sf>0&&R.pass){g.save();g.globalAlpha*=sf;at((1-sf)*46,-(1-sf)*30,0,1,1,()=>w('orb'));g.restore()}}
  else{w('body');if(R.pass){// 일식: 공격할 때마다 검은 구슬이 비켜나며 빛이 새어 나온다
   const o=clamp((f===2?.34:0)+c*.55+b*.12+(p.fire||0)*.2+sf*.3,0,1),a=-.7+t*.35;g.save();g.beginPath();g.arc(SUNX,0,37.5,0,TAU);g.clip();if(o>.02){g.fillStyle='#ffb52e';g.fillRect(SUNX-40,-40,80,80);g.fillStyle='#fff3cf';g.beginPath();g.arc(SUNX,0,34,0,TAU);g.fill()}
   at(SUNX-Math.cos(a)*o*17,-Math.sin(a)*o*17,0,.985,.985,()=>{const fl=R.fl;R.fl=fl*.25;w('orb');R.fl=fl});g.restore();if(o>.08)glow(SUNX+Math.cos(a)*30,Math.sin(a)*30,20+46*o,'#ffc24a',.35+.5*o)}}});
 if(c>0)glow(SUNX,0,40+62*c,'#ffc24a',.7*c);
 rift(p.hp,['M4,-46 L-2,-32 L12,-24 L6,-12','M22,44 L14,30 L28,20','M46,-26 L36,-14 L48,-4']);if(p.hp<.2)for(const [x,y] of [[24,-26],[30,24]])glow(x,y,22+8*Math.sin(t*28+x),'#ffd06a',.9);
 for(const q of p.pl||[]){if(q.h<=0)continue;const a=q.a+(p.spin||0);at(Math.cos(a)*96,Math.sin(a)*96,a+2.02+(1-q.g)*1.4,q.g,q.g,()=>w(q.h<.55?'crack':'petal'))}});
Object.assign(KIND.nucleus,{cols:['#5b3690','#33205c','#f2ece4','#e8b04a']});
