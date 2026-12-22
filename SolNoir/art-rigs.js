'use strict';
/* 원화로 바꾼 적. 도형 그림이 모두 정해진 뒤에 읽어야 한다 */
/* ---------- 1스테이지 적 ---------- */
/* 원화에 어울리는 가는 금: 안쪽이 달아오른다 */
const rift=(d,list)=>{if(d<.55&&R.pass)for(const q of list.slice(0,d<.28?9:1)){line(q,INK,2.6);line(q,'#ff8a3a',1)}};
const artRig=(id,f)=>{const old=RIG[id];RIG[id]=p=>artOn(id)?f(p,k=>pic(id,k)):old(p)};
/* 눈알 정찰기: 뼈 턱을 오므렸다 벌리고, 쏘기 전에는 크게 벌린다 */
artRig('drone',(p,w)=>{const o=.05+.09*Math.sin(p.t*5)+p.charge*.42;
 for(const s of [-1,1])at(19,s*10,0,1,s,()=>picBend('drone','tail',0,0,.16+s*p.ly*.3,7,(u,i)=>Math.sin(p.t*7-i*.75+s)*.42*u));
 if(R.pass){g.fillStyle='#161b24';g.fill(circ(-11,0,14.5,19))}
 w('body');
 at(-14.6+p.aimx*1.4,1+p.aimy*3.4,0,.82,1,()=>{w('eye');if(p.charge>.05)glow(-3,0,17*p.charge,'#ffb04a',.95)});
 if(R.pass&&p.charge<=.05)glow(-15,1,13+1.5*Math.sin(p.t*6),'#ff2a3a',.32);
 at(-8.4,-18.7,o,1,1,()=>w('hu'));at(-9.4,19.9,-o,1,1,()=>w('hd'));
 rift(p.hp,['M12,-24 L6,-12 L16,-6','M4,12 L12,20'])});
/* 갑충 돌격기: 날개를 떨고, 들이받기 전에 날개를 뒤로 접는다 */
artRig('dart',(p,w)=>{const f=Math.sin(p.t*30)*.13,c=p.charge*.3;
 flame(31,-1,p.ly*.3,(32+p.charge*42)*(1+.2*Math.sin(p.t*40)),15,'#ff5a1f','#ffc14a');
 at(0,-9,-.06+f+c,.92,.92,()=>w('wing'));w('body');at(-1,6,.06-f-c,1,-1,()=>w('wing'));
 if(R.pass)glow(-25.5,3.2,(9+8*p.charge)*(1+.15*Math.sin(p.t*9)),p.charge>.05?'#ffb04a':'#ff2a3a',.6);
 rift(p.hp,['M4,-13 L-2,-4 L8,3'])});
/* 팔다리: 그림 속 뼈의 방향(f)을 원하는 각도(a, 0은 아래)로 돌려 그리고 끝점을 돌려준다 */
const bone=(w,k,x,y,f,a,l)=>{at(x,y,f-a,1,1,()=>w(k));return [x+Math.sin(a)*l,y+Math.cos(a)*l]};
/* 왼쪽을 보는 포를 조준 방향으로 돌린다. 오른쪽을 겨누면 뒤집혀 보이지 않게 한다 */
const aimGun=(x,y,p,f)=>{const a=Math.atan2(p.aimy,p.aimx);at(x,y,a-Math.PI,1,p.aimx>0?-1:1,f)};
const eyeGlow=(x,y,r,p)=>glow(x,y,r*(1+.12*Math.sin(p.t*6))*(1+p.charge*.25),p.charge>.05?'#ffb04a':'#ff2a3a',p.charge>.05?.75:.34);
artRig('gunner',(p,w)=>{const b=p.fire*9;
 for(const s of [-1,1])flame(33,s*10,s*-.1+p.ly*.2,24*(1+.2*Math.sin(p.t*37+s)),11,'#ff5a1f','#ffc14a');
 const leg=s=>{const q=Math.sin(p.t*2+s*2)*.12-p.ly*.35,e=bone(w,'l1',4+s*15,17,-.55,-.1+q,22);bone(w,'l2',e[0],e[1],-.28,.42+q*1.6+p.charge*.3,23)};
 leg(1);
 aimGun(-2,5,p,()=>{at(b-p.charge*5,0,0,1,1,()=>w('gun'));if(p.charge>0)glow(-62,0,28*p.charge,'#ff8a3a')});
 at(b*.25,0,0,1,1,()=>w('body'));eyeGlow(-15,3,14,p);leg(0);
 rift(p.hp,['M18,-20 L10,-8 L20,0','M6,10 L14,18'])});
artRig('worm',(p,w)=>{const N=8,seg=i=>[i*21,p.wamp*(Math.sin(p.wph-i*.62)-Math.sin(p.wph))];
 for(let i=N;i>0;i--){const [x,y]=seg(i),[x0,y0]=seg(i-1),k=1-i*.05;at(x,y,Math.atan2(y-y0,x-x0),Math.max(.86,k)*1.06,k,()=>w(i===N?'tail':i%2?'s1':'s2'))}
 const j=.06*Math.sin(p.t*6)+p.charge*.5;
 at(-9.3,12,-j,1,1,()=>w('jaw'));at(0,0,p.charge*.16,1,1,()=>w('head'));if(p.charge>0)glow(-26,9,27*p.charge,'#ff6a4a');eyeGlow(-22.9,-.4,12,p);
 rift(p.hp,['M4,-14 L-2,-5 L8,2','M8,12 L2,5'])});
artRig('turret',(p,w)=>{const r=p.aimx>0,t=Math.atan2(p.aimy,Math.abs(p.aimx)),b=1+.02*Math.sin(p.t*3);
 aimGun(0,-15,p,()=>{at(p.fire*9,0,0,1,1,()=>w('gun'));if(p.charge>0)glow(-49,0,26*p.charge,'#ff8a3a')});
 w('base');at(0,-3,(r?1:-1)*clamp(t,-1,1)*.45,(r?-1:1)*b,b,()=>{w('head');eyeGlow(-10,-11,12,p)});
 rift(p.hp,['M18,8 L10,14 L18,20','M-22,20 L-14,10'])});
artRig('crab',(p,w)=>{
 for(const s of [0,1]){for(const k of [0,1,2]){const a=Math.sin(p.t*7+k*1.3+s*2)*.22,e=bone(w,'l1',-13+k*16-s*3,9,-.5,-.45+k*.42+a,18);bone(w,'l2',e[0],e[1],-.285,.3+a*1.4-k*.15,19)}
  if(!s)at(-12,7,.12+p.charge*.4,.86,.86,()=>w('claw'))}
 w('body');eyeGlow(-21.4,1.5,12,p);at(-15,15,-.12-.06*Math.sin(p.t*4)-p.charge*.5,1,1,()=>w('claw'));
 rift(p.hp,['M16,-16 L8,-8 L18,-1','M-4,-20 L0,-10'])});
artRig('carrier',(p,w)=>{const c=p.ly,k=.5+.5*Math.sin(p.t*8);
 const leg=s=>{const e=bone(w,'l1',s*24-10,13,-.82,-.62+c*.5,20);bone(w,'l2',e[0],e[1],-.645,.35-c*.4,17)};
 leg(1);w('body');glow(-5,2,18+5*k,'#36e0c0',.45+.3*k);leg(0);rift(p.hp,['M18,-14 L10,-6 L20,0','M-24,-6 L-16,4'])});
artRig('node',(p,w)=>{
 for(let i=0;i<6;i++)at(0,0,i*TAU/6+p.t*.6,1,1,()=>at(0,-14,0,1,1,()=>w('spike')));
 aimGun(0,0,p,()=>{at(-6+p.fire*6,0,0,1,1,()=>w('gun'));if(p.charge>0)glow(-34,0,22*p.charge,'#ff8a3a')});
 w('body');eyeGlow(-5,.6,11,p)});
artRig('heart',(p,w)=>{const b=1+.06*Math.sin(p.t*6);
 for(let i=0;i<8;i++){const q=i*TAU/8+p.t*.25;picBend('heart','tail',Math.cos(q)*19,Math.sin(q)*19,q,6,(u,j)=>Math.sin(p.t*4-j*.8+i)*.4*u)}
 at(0,0,0,b,b,()=>w('body'));glow(-3,1,(24+7*Math.sin(p.t*6))*(1+p.charge*.35),'#ff3a4e',.45+.25*p.charge);rift(p.hp,['M14,-18 L6,-8 L16,0','M-14,14 L-6,6'])});
artRig('hatch',(p,w)=>{const o=p.charge;w('body');if(R.pass===0)return;
 if(o>0)glow(0,10,34*o,'#ff5a4a',.9);
 g.save();g.beginPath();g.ellipse(0,24.4,20.5,33,0,Math.PI,TAU);g.clip();for(const s of [-1,1])at(s*o*21,24.4,0,-s,1,()=>w('door'));g.restore();
 rift(p.hp,['M34,2 L26,10 L36,18','M-36,4 L-28,12'])});
/* 장갑함: 쏘기 전에 부리와 턱, 심장을 감싼 뼈 집게가 함께 벌어진다. 체력이 줄면 위 장갑판이 들뜬다 */
artRig('armor',(p,w)=>{const c=p.charge,dm=1-p.hp,br=Math.sin(p.t*1.8);
 for(const [x,y,r] of [[118,-28,20],[124,3,26],[118,28,22]])flame(x,y,p.ly*.1,r*2.1*(1+.18*Math.sin(p.t*30+y)),r,'#ff5a1f','#ffc14a');
 at(66+p.fire*7,-48,0,1,1,()=>w('gun'));at(44+p.fire*7,43,0,1,-1,()=>w('gun'));
 at(-70.5,-2.6,c*.06,1,1,()=>w('fang'));at(-74,28.6,-c*.2+br*.015,1,1,()=>w('jaw'));
 w('body');
 at(-17.9,0,0,1+.03*Math.sin(p.t*4)+c*.05,1+.03*Math.sin(p.t*4)+c*.05,()=>w('core'));glow(-18,0,(26+3*Math.sin(p.t*4))*(1+c*.5),c>.05?'#ff7a4a':'#ff2a3a',.35+.4*c);
 at(22,-16.5,c*.2+br*.012,1,1,()=>w('cu'));at(19.6,16.7,-c*.2-br*.012,1,1,()=>w('cd'));
 at(34,-46,c*.09+br*.008,1,1,()=>w('beak'));
 at(38.4+dm*3,-37.4-c*3-dm*4,-.024+dm*.03,1,1,()=>w('plate'));
 if(c>0)glow(-72,4,40*c,'#ff8a3a');glow(-66,-14.5,8,'#ff2a3a',.6);
 rift(p.hp,['M44,-20 L32,-10 L46,0 L36,12','M70,24 L60,34 L74,42','M96,-22 L86,-10 L98,0','M20,34 L30,42']);if(p.hp<.28)glow(62,-10,24+7*Math.sin(p.t*33),'#ff8a2a',.9)});
/* 심연의 모체: 입은 (-60,-124), 심장은 (0,0), 꼬리 마디는 p.tail 자리에 맞춘다(탄과 판정이 그 자리를 쓴다) */
artRig('mother',(p,w)=>{const o=p.open||0,t=p.t,br=Math.sin(t*1.5),c=p.charge;
 const arm=(x,y,a,b,h,k)=>{const q=(n,x,y,a,l)=>{at(x,y,a,k,k,()=>w(n));return [x-Math.cos(a)*l*k,y-Math.sin(a)*l*k]},X=x-Math.cos(a)*82*k,Y=y-Math.sin(a)*82*k,e=[X-Math.cos(b)*73*k,Y-Math.sin(b)*73*k];q('hand',e[0],e[1],h,0);q('fo',X,Y,b,0);q('up',x,y,a,0)};
 arm(4,112,.16+br*.03,-.12-br*.03,.05+br*.05+c*.1,.86);
 w('body');
 const T=p.tail;if(T)for(let i=T.length-1;i>0;i--){const [x,y]=T[i],[a,b]=T[i-1],k=lerp(1.25,.7,i/T.length),an=Math.atan2(y-b,x-a);
  if(i===T.length-1)at(x,y,an,1,-1,()=>{w('blade');if(p.tele>0)glow(34,8,64*p.tele,'#ff5a4a')});else at(x,y,an-Math.PI,k,k,()=>w(i%2?'t2':'t1'))}
 const z=1+br*.025+o*.06;at(0,0,0,z,z,()=>w('heart'));glow(-10,0,(44+6*Math.sin(t*6))*(1+c*.4),'#ff2a3e',.2+.45*o);
 [['r2',-26,1,.2,.42],['r3',28,-1,.12,.42],['r1',-60,1,.1,.62],['r4',62,-1,.0,.6]].forEach(([n,y,s,a,d])=>at(98,y,s*(a+o*d+br*.02),1,s,()=>w(n)));
 at(66,-150+br*4,br*.02,1,1,()=>{at(-15,28,.3-c*.42-o*.1+br*.02,1,1,()=>w('jaw'));if(c>0)glow(-126,40,46*c,'#ff7a3a');w('head');glow(-103,-8,15+2*Math.sin(t*5),c>.05?'#ffb04a':'#ff2a3a',.55)});
 arm(146,128,-.5-br*.03,-.06+br*.04,.02-br*.04,1.05);at(146,112+br*2,0,1,1,()=>w('sh'));
 rift(p.hp,['M170,-120 L154,-98 L176,-80 L160,-62','M210,60 L196,84 L216,104','M130,-60 L118,-44 L134,-30','M240,-40 L226,-20 L244,0','M180,150 L168,168']);
 if(p.hp<.4)glow(170,-60,36+9*Math.sin(t*31),'#ff8a2a',.9);if(p.hp<.2)glow(220,120,32+9*Math.sin(t*27),'#ff8a2a',.9)});
