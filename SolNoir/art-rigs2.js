'use strict';
/* ---------- 2스테이지 적과 보스 (원화) ---------- */
/* 그림을 세로 띠로 나눠 물결치게 한다. x0보다 오른쪽만 움직이고 sx만큼 늘어나거나 줄어든다. f(u)는 위아래 밀림 */
function picWave(id,k,x0,n,sx,f){
 const s=SPIC[id][k],m=sprLv(s),e=s.w/m.c.width,rim=R.pass===0,o=rim?sprRim(m,R.rim/R.k/e,R.rimc):null,pad=o?o.pad:0,x1=s.x+s.w,W=x1-x0,X=x=>x<=x0?x:x0+(x-x0)*sx;
 const lay=im=>{for(let i=-1;i<n;i++){const a=i<0?s.x:x0+W*i/n,b=i<0?x0:x0+W*(i+1)/n;if(b<=a)continue;const ya=i<0?0:f(i/n),yb=i<0?0:f((i+1)/n),A=X(a),B=X(b),q=(yb-ya)/(B-A),p0=i<0?0:(a-s.x)/e+pad,p1=i===n-1?im.width:(b-s.x)/e+pad,z=i<0?1:sx,ov=i===n-1?0:.7;
  g.save();g.transform(1,q,0,1,0,ya-q*A);g.drawImage(im,p0,0,p1-p0+ov,im.height,A-(i<0?pad*e:0),s.y-pad*e,(p1-p0+ov)*e*z,im.height*e);g.restore()}};
 lay(o?o.c:m.c);if(!rim&&R.fl>0){g.save();g.globalAlpha*=Math.min(1,R.fl);lay(sprTint(m,`rgb(${R.flc})`));g.restore()}}
artRig('rock',(p,w)=>{w('r'+(p.seed||0)%4);rift(p.hp,['M-4,-24 L4,-10 L-8,2 L4,18','M20,-14 L10,-2'])});
artRig('mine',(p,w)=>{const c=p.charge,hot=c>0&&Math.sin(p.t*(24+c*30))>-.2,r=1+c*.35+.03*Math.sin(p.t*5)+(hot?.05:0);if(c>0)glow(0,0,(26+30*c)*r,'#ff4a2a',.35+.4*c);
 at(c>0?rand(-1.6,1.6)*c:0,c>0?rand(-1.6,1.6)*c:0,Math.sin(p.t*1.1)*.28,r,r,()=>{w(hot?'m1':'m0');if(R.pass)glow(-7,0,10+1.5*Math.sin(p.t*6)+9*c,c>0?'#ff5a3a':'#ffb23a',.45)})});
/* 날개를 위아래로 친다. 두 그림을 눌러 가며 이어서 중간 동작을 만든다 */
artRig('ray',(p,w)=>{const q=Math.sin(p.t*8.5),up=q>0,k=Math.abs(q)**.7;at(0,-q*2.5,p.ly*.16,1,up?.62+.42*k:.72+.34*k,()=>w(up?'up':'dn'));eyeGlow(up?-21.5:-22,up?2.4-q*2.5:3.4-q*2.5,9,p)});
/* 다리를 오므렸다가 확 펴면서 나아간다 */
artRig('squid',(p,w)=>{const q=Math.sin(p.t*4.2),z=.86-.2*q,t=p.t;
 at(0,0,0,1,1+q*.1,()=>picWave('squid','arms',24,12,z,u=>(Math.sin(t*5.2-u*4.6)*9-p.ly*13)*u**1.3));
 at(0,0,0,1+q*.045,1-q*.045,()=>w('head'));eyeGlow(-11.6,3.6,13,p);if(p.charge>.05)glow(-20,12,24*p.charge,'#ff6a4a');rift(p.hp,['M4,-22 L-2,-12 L8,-6','M18,-10 L12,0'])});
artRig('car',(p,w)=>{const b=Math.sin(p.t*17)*.35;
 if(p.lead){for(const y of [-11,3])flame(49,y,0,(30+4*Math.sin(p.t*31+y)),11,'#ff5a1f','#ffc14a');at(0,b,0,1,1,()=>w('eng'));eyeGlow(-79,-2,14,p)}
 else{at(0,b,0,1,1,()=>{w('wag');at(3.8,-13.5,0,1,1,()=>{aimGun(0,-13,p,()=>at(p.fire*4,0,0,1,1,()=>{w('gun');if(p.charge>0)glow(-34,-1.5,18*p.charge,'#ff8a3a')}));w('base')})})}
 rift(p.hp,['M12,-14 L6,-4 L16,6','M-22,-10 L-14,0'])});

/* 보스 "별을 먹는 둥지": 구멍 자리와 뱀의 길을 그림에 맞춘다 */
const NESTV={h:HOLES.map(a=>[...a]),l:LEGS.map(a=>[...a])},NESTA={h:[[-59,-75,0],[151,-57,0],[-69,91,0],[127,91,0]],l:[[0,[-250,-230],[-390,150],2],[1,[20,-330],[-460,-60],0],[2,[-260,250],[-420,-110],1],[3,[-40,330],[-440,90],0]]};
let nestMode='v';
function nestSync(){const a=artOn('nest'),m=a?'a':'v';if(m===nestMode)return a;nestMode=m;const s=a?NESTA:NESTV;s.h.forEach((q,i)=>HOLES[i]=q);s.l.forEach((q,i)=>LEGS[i]=q);return a}
const NESTHIT=[[0,0,32],[168,6,96],[-60,-76,35],[-68,92,35],[70,112,52],[70,-104,48],[190,-90,60],[190,100,60]];
artRig('nest',(p,w)=>{const o=p.open||0,t=p.t,br=Math.sin(t*1.3),c=p.charge;nestSync();
 // 몸 뒤에서 흔들리는 촉수
 [[-6,-120,-2.35,.6],[60,-150,-1.9,.75],[250,-120,-1.1,.9],[-20,140,2.5,.55],[60,150,2.1,.7],[200,150,1.1,.75]].forEach(([x,y,a,k],i)=>at(x,y,0,k,k,()=>picBend('nest','tail',0,0,a,9,(u,j)=>Math.sin(t*2-j*.55+i*1.3)*.5*u+(y<0?-1:1)*(x<100?-1:1)*-.5*u)));
 at(80,0,0,1+br*.006,1+br*.011,()=>{g.translate(-80,0);
  [['t1',158.4,-158],['t3',260,-130.8],['t4',344,-114.8],['t5',373.2,-66]].forEach(([k,x,y],i)=>at(x,y,Math.sin(t*2.3+i*1.4)*.13,1,1,()=>w(k)));
  w('body');if(R.pass===0)return;
  // 뱀이 나올 구멍이 먼저 달아오른다
  HOLES.forEach(([x,y],i)=>{const q=p.hole?.[i]||0;if(q>0)glow(x,y,58*q*(1+.1*Math.sin(t*40)),'#ff3a2a',.95)});
  // 감긴 눈은 가끔 실눈을 뜬다
  const peek=o<.02&&Math.sin(t*.9)>.93?1:0,i=o>=.92?-1:Math.min(4,Math.max(peek,Math.floor(o*5)));if(i>=0)w('lid'+i);
  if(o>.05||c>0)glow(-3+Math.sin(t*50)*c*2,0,(40+60*c)*Math.max(o,.25)*(1+.06*Math.sin(t*7)),'#ffb23a',.5+.35*c)});
 const E=p.eel;if(E)for(let i=E.length-1;i>=0;i--){const s=E[i];if(!s)continue;const k=lerp(1.12,.5,i/E.length),fy=Math.cos(s[2])>0?-1:1;
  at(s[0],s[1],s[2]-Math.PI,i?k:1.02,(i?k:1.02)*fy,()=>{if(i){w(i%3===2?'s2':'s1');return}w(s[0]<-130?'h1':'h0');glow(s[0]<-130?-28:-32,s[0]<-130?-16:-4.5,12,'#ff3a2a',.55)})}
 rift(p.hp,['M120,-70 L104,-44 L126,-24 L108,2','M230,60 L204,76 L222,104','M40,120 L64,136 L50,160','M200,20 L184,44 L206,64','M-130,0 L-112,14 L-124,30']);
 if(p.hp<.4)glow(150,30,40+9*Math.sin(t*31),'#ff8a2a',.9);if(p.hp<.2)glow(40,120,36+9*Math.sin(t*27),'#ff8a2a',.9)});
KIND.squid.name='우주 오징어';
