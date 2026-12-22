'use strict';
/* ---------- 4스테이지 적 (원화) ---------- */
/* 협곡 말벌: 날개는 빠르게 떨고, 배는 숨 쉬듯 말렸다가 쏠 때 침을 앞으로 세운다 */
artRig('hornet',(p,w)=>{const t=p.t,c=p.charge,f=Math.sin(t*46),b=Math.sin(t*4.2);
 const wing=(x,r,a)=>{g.save();g.globalAlpha*=a;at(x,-11,r,1,1,()=>w('wing'));g.restore()};
 if(R.pass){wing(4,-1.02+f*.3,.35);wing(4,-.86-f*.3,.45)}
 at(18,1,.3+b*.07+p.ly*.3+c*.35,1,1,()=>{at(32,-1,.42+b*.1+c*.5,1,1,()=>w('tail'));w('ab')});
 at(-15,9,-.28+c*.4+b*.05,1,1,()=>w('jaw'));w('body');
 wing(7,-.72+f*.3,.9);
 eyeGlow(-20,.8,10,p);if(c>0)glow(-30,8,20*c,'#ffb24a');rift(p.hp,['M4,-12 L-2,-2 L8,6','M16,-8 L10,4'])});
/* 주행포: 차체는 덜컹이고, 포는 겨눈 쪽으로 돌고, 쏘면 뒤로 밀린다 */
artRig('bike',(p,w)=>{const t=p.t,j=Math.sin(t*23)*.7+Math.sin(t*37)*.4;
 flame(39,-1,.06,(26+p.fire*10)*(1+.2*Math.sin(t*40)),12,'#ff5a1f','#ffc14a');
 at(0,j,0,1,1,()=>{aimGun(5,-24,p,()=>{at(p.fire*8,0,0,1,1,()=>w('gun'));if(p.charge>0)glow(-40,0,24*p.charge,'#ff8a3a')});
  at(5,-24,0,p.aimx>.2?-1:1,1,()=>{w('tur');eyeGlow(-9.5,1,9,p)});w('body')});
 for(const x of [-23,24])at(x,14,-t*13,1,1,()=>w('wheel'));
 rift(p.hp,['M-20,-6 L-12,2 L-22,8','M20,-8 L14,2 L24,8'])});
/* 굴착 벌레: 날은 나사처럼 돌고, 마디가 뒤따라 꿈틀거린다 */
const CONE=new Path2D('M-57,0 L-27,-13 L-27,13Z');
artRig('drill',(p,w)=>{const t=p.t,s=i=>Math.sin(t*9-i*1.1)*.09;
 at(9,0,s(1),1,1,()=>{at(46,0,s(2),.86,.86,()=>{at(47,0,s(3),1,1,()=>w('tail'));w('seg')});w('seg')});
 at(0,Math.sin(t*61)*.5,0,1,1,()=>{w('head');if(R.pass){g.save();g.clip(CONE);for(let i=0;i<5;i++){const u=mod(i/5+t*3.2,1),x=lerp(-58,-24,u),h=u*14;g.globalAlpha=.5;line(`M${x+3},${-h} L${x-3},${h}`,'#e6dfe0',1.8);line(`M${x+6},${-h} L${x},${h}`,'#1b161c',1.8)}g.restore()}});
 eyeGlow(-19,-1.5,12,p);rift(p.hp,['M-2,-14 L4,-4 L-4,4','M30,-10 L24,2 L34,8'])});
/* 실벌레: 여섯 다리로 허공의 실을 타고, 실을 뱉을 때 배가 부푼다 */
artRig('weaver',(p,w)=>{const t=p.t,k=1+.03*Math.sin(t*5)+p.charge*.06+p.fire*.05;
 const leg=(i,far)=>{const q=Math.sin(t*9+i*2.1+(far?1.6:0))*.2,x=[2,17,33][i]+(far?7:0),a=[-1.15,.35,1.75][i]+q,b=[.12,-.12,.3][i]-q*.7-p.charge*.25,e=bone(w,'l1',x,far?4:9,-.094,a,27);bone(w,'l2',e[0],e[1],-.027,b,34)};
 for(let i=0;i<3;i++)leg(i,true);
 at(1,-1,.05*Math.sin(t*3)+.08,k,k,()=>w('ab'));at(2,0,-.04+.06*Math.sin(t*3.7),1,1,()=>{w('head');eyeGlow(-19,-1.4,10,p)});
 for(let i=0;i<3;i++)leg(i,false);
 rift(p.hp,['M20,-16 L28,-4 L18,6','M38,-10 L32,2 L42,8'])});
artRig('web',(p,w)=>{const k=1+.06*Math.sin(p.t*4);at(0,0,p.t*.6,k,k,()=>w('body'))});
Object.assign(KIND.weaver,{cols:['#c9862a','#9c8f86',BONE]});Object.assign(KIND.web,{cols:['#e2ad48','#a8742a']});
/* 협곡 장갑차: 바퀴가 구르고 차체가 덜컹인다. 포탑이 겨누고, 미사일함은 쏠 때 위로 들리며, 광선은 뼈 아가리에서 나온다 */
const ROVHIT=[[-52,4,30],[0,2,36],[50,2,32],[-22,-30,20]];
artRig('rover',(p,w)=>{const t=p.t,j=Math.sin(t*19)*.8+Math.sin(t*31)*.5,m=Math.min(1,(p.mis||0)*3);
 for(const s of [0,1])flame(84,2+s*14+j,.05,(40+8*Math.sin(t*33+s))*p.flame,16,'#ff5a1f','#ffc14a');
 at(0,j,.006*Math.sin(t*13),1,1,()=>{
  at(56,-20,m*.95,1,1,()=>{w('pod');if(m>0)glow(-26,-16,26*m,'#ff8a3a',.8)});
  aimGun(-22,-33,p,()=>{at(p.fire*9,0,0,1,1,()=>w('gun'));if(p.charge>0)glow(-66,0,34*p.charge,'#ff8a3a')});
  at(-22,-33,0,p.aimx>.25?-1:1,1,()=>{w('tur');eyeGlow(-11,0,17,p)});
  w('body');if(p.jaw>0)glow(-74,9,58*p.jaw*(1+.08*Math.sin(t*50)),'#ffb23a',.95)});
 for(const x of [-42,-6,30,66])at(x,30,-t*9+x,1,1,()=>w('wheel'));
 rift(p.hp,['M20,-20 L14,-4 L26,8 L18,20','M56,-18 L48,-2 L60,12','M-34,-12 L-26,4 L-38,16']);if(p.hp<.35)glow(34,-6,24+7*Math.sin(t*30),'#ff8a2a',.9)});
/* 삼위일체: 합체 중에는 맨 앞만 눈을 뜨고, 갈라지면 셋 다 눈을 뜬다. 사냥꾼은 집게, 매는 날개, 요새는 등가시 */
const TRIEYE=[[-22.3,-.9,11.5,8.8],[-24.5,1,11,8.6],[-31,-1.6,10,9.4]];
const triLid=([x,y,a,b],o,t)=>{// 감긴 눈꺼풀. o=1이면 다 열린다
 if(o>=.98||R.pass===0)return;const m=y-b+b*1.35*(1-o),n=y+b-b*.65*(1-o);g.save();g.beginPath();g.ellipse(x,y,a,b,0,0,TAU);g.clip();
 const lid=(y0,y1,q,c)=>{g.beginPath();g.moveTo(x-a-1,y0);g.lineTo(x+a+1,y0);g.lineTo(x+a+1,y1);g.quadraticCurveTo(x,y1+q,x-a-1,y1);g.closePath();g.fillStyle=c;g.fill();g.strokeStyle=INK;g.lineWidth=1.5;g.stroke()};
 lid(y+b+2,n-2,4,'#5a1a22');lid(y-b-2,m-2,4,'#7a2430');g.strokeStyle='rgba(240,140,130,.35)';g.lineWidth=1.2;g.beginPath();g.moveTo(x-a*.7,y-b*.45);g.quadraticCurveTo(x,y-b*.15,x+a*.7,y-b*.45);g.stroke();g.restore()};
artRig('triad',(p,w)=>{const k=p.sk||1,q=p.q||[[-92,0,0,1,0],[0,0,0,1,0],[92,0,0,1,0]],join=p.join??1,L1=[0,1,2].filter(i=>q[i][3]>0),sp=1-join;
 // 잇는 마디: 멀어지면 끊어진다
 if(join>.5)for(let n=0;n<L1.length-1;n++){const a=q[L1[n]],b=q[L1[n+1]],dx=(b[0]-a[0])/k,dy=(b[1]-a[1])/k;at((a[0]+b[0])/2/k,(a[1]+b[1])/2/k,Math.atan2(dy,dx),1.05,1.05,()=>{w('link');glow(0,0,26+20*p.charge,p.charge>.05?'#ffe98a':'#ff5a3a',.4+.4*p.charge)})}
 [2,1,0].forEach(i=>{const [x,y,a,f]=q[i];if(f<=0)return;const t=p.t+i*2,br=Math.sin(t*2),c=Math.max(i===L1[0]||sp>.5?p.charge*.5:0,(p.qc&&p.qc[i])||0),sy=Math.cos(a)<0?-1:1;
  at(x/k,y/k,a,1,sy,()=>{
   if(sp>.4||i===L1[L1.length-1])for(const s of [-1,1])flame(48,s*11,-s*.05,34*(1+.2*Math.sin(t*(35+s*2))),14,'#ff5a1f','#ffc14a');
   if(i===0)for(const s of [-1,1])at(c*5-2,s*17,-s*(.1+br*.05+c*.3+sp*.1),1,1,()=>w(s<0?'cu':'cl'));
   if(i===1)for(const s of [-1,1])at(13,s*15,s*(.62+sp*.62+br*.05-c*.25),-1,-s,()=>w('wing'));
   const z=i===2?1+.015*br+c*.03:1;at(0,0,0,z,z,()=>w('b'+i));
   const E=TRIEYE[i],o=i===L1[0]?1:clamp(sp*2.2-.3,0,1);triLid(E,o,t);if(o>.5)eyeGlow(E[0],E[1],19,{t,charge:c});if(c>.05)glow(-50,i===0?14:2,54*c,'#ffb23a',.9);
   rift(f,['M30,-20 L20,-8 L34,2 L22,14','M-4,22 L4,10 L-8,4','M44,-10 L34,2 L46,10']);if(f<.35)glow(22,-6,24+7*Math.sin(t*31),'#ff8a2a',.9)})})});
