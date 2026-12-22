'use strict';
/* ---------- 3스테이지 적과 보스 (원화) ---------- */
artRig('fighter',(p,w)=>{const f=Math.sin(p.t*22)*.05+p.ly*.3;
 flame(33,-1,p.ly*.3,(34+p.charge*20)*(1+.2*Math.sin(p.t*38)),15,'#ff5a1f','#ffc14a');
 at(4,-7,-.12+f,1,1,()=>w('wu'));at(6,9,.05+f,1,-1,()=>w('wl'));w('body');
 at(-2+p.fire*5,10,p.aimx<-.3?clamp(Math.atan2(p.aimy,-p.aimx)*-1,-.5,.5):0,1,1,()=>{w('gun');if(p.charge>0)glow(-20,0,16*p.charge,'#ff8a3a')});
 eyeGlow(-32,1.3,11,p);rift(p.hp,['M4,-10 L-2,0 L8,8'])});
artRig('misl',(p,w)=>{flame(24,0,0,30+6*Math.sin(p.t*50),11,'#ff5a1f','#ffc14a');at(0,0,0,1,1+.06*Math.sin(p.t*30),()=>w('body'));glow(-15.4,0,9+3*Math.sin(p.t*24),'#ff3a2a',.6)});
artRig('frig',(p,w)=>{const t=p.t,c=p.charge;
 for(const s of [-1,1])flame(96,s*8-2,p.ly*.1,(52+8*Math.sin(t*31+s))*p.flame,20,'#ff5a1f','#ffc14a');
 at(-6,21,-.1+.05*Math.sin(t*2)-c*.15,1,1,()=>w('ram'));at(20,-13,0,1,1,()=>w('tower'));
 const gun=(x,y,s)=>{at(x,y,0,1,s,()=>w('tb'));aimGun(x,y-s*2,p,()=>{at(p.fire*6,0,0,1,1,()=>w('gun'));if(c>0)glow(-34,0,18*c,'#ff8a3a')})};
 gun(14,31,-1);w('hull');gun(-24,-27,1);
 at(-68,-5,.05*Math.sin(t*3),1,1,()=>w('eye'));eyeGlow(-68,-5,15,p);if(c>0)glow(-80,6,30*c,'#ff5a3a',.9);
 rift(p.hp,['M30,-20 L22,-8 L34,4 L24,16','M66,-18 L58,-6 L70,8','M-10,18 L-4,6 L-16,-4','M-50,-12 L-42,0']);if(p.hp<.35)glow(40,-4,24+7*Math.sin(t*30),'#ff8a2a',.9)});
/* 쏘기 전에 뿔이 벌어지고 구슬이 떠오르며 달아오른다 */
artRig('lasr',(p,w)=>{const o=p.charge,b=Math.sin(p.t*3);
 for(const s of [-1,1])at(s*(17+o*3),6,s*(.02+o*.22+b*.02),1,1,()=>w(s<0?'hl':'hr'));w('base');
 at(0,-10-o*7+b*.8,0,1+o*.2,1+o*.2,()=>w('orb'));glow(0,-10-o*7,(16+3*b)+30*o,o>.05?'#ff7a4a':'#ff2a3a',.4+.5*o);
 rift(p.hp,['M-20,24 L-12,12 L-22,6','M18,24 L12,12'])});
const BAYIN=new Path2D('M-21.5,20 L-21.5,3 L-13,-18.5 L13,-18.5 L22.5,3 L22.5,20Z');
artRig('bay',(p,w)=>{const o=p.charge;w('base');if(R.pass===0)return;
 g.save();g.clip(BAYIN);if(o>0)glow(0,0,46*o,'#ff8a3a',.85);at(-o*22,0,0,1,1,()=>w('dl'));at(o*22,0,0,1,1,()=>w('dr'));g.restore();
 glow(1,-25,8+2*Math.sin(p.t*5)+8*o,'#ffb24a',.4+.3*o);rift(p.hp,['M-38,-10 L-28,4 L-38,14','M36,-10 L28,2 L38,10'])});
artRig('jet',(p,w)=>{const o=p.charge,k=.5+.5*Math.sin(p.t*22);at(o>0?rand(-1,1)*o:0,0,0,1,1,()=>w('body'));if(R.pass===0)return;
 g.save();g.translate(34,0);g.scale(.42,1);glow(0,0,22+3*k+16*o,'#ffb04a',.55+.4*o);g.restore();if(o>0)glow(40,0,60*o,'#ff8a3a');rift(p.hp,['M-20,-20 L-10,-8 L-22,4','M10,22 L4,10 L16,2'])});
/* 보스 "전함의 함교": 포 구멍 자리와 맞는 자리는 그림에 맞춘 값을 쓴다 */
const CITHIT=[[0,0,30],[-60,-69,24],[-140,-69,18],[-60,69,24],[-140,69,18],[125,-15,88],[260,15,88],[146,-115,34]];
const citCan=k=>artOn('citadel')?[-188,k===1?-69:69]:[-124,k===1?-96:66];
artRig('citadel',(p,w)=>{const o=p.open||0,t=p.t,c=p.charge;
 for(const [k,y,q] of [['can1',-69,p.c1||0],['can2',69,p.c2||0]]){const j=q>.02?rand(-.8,.8)*q:0;at(p.fire*9+q*7,j,0,1,1,()=>w(k))}
 at(144.5,-133.6,0,Math.cos(t*1.7),1,()=>w('radar'));w('body');
 // 선체와 이어지는 자리를 덮는 강철 띠
 part('M356,-84 L388,-80 L394,-20 L394,40 L386,66 L356,62 L350,20 L350,-40Z','#4a454d','M372,-90 L400,-90 L400,70 L372,70Z','#322d36','M354,-80 L362,-80 L357,-40 L357,20 L362,58 L356,58 L352,20 L352,-40Z','#8b818a');if(R.pass)for(const y of [-62,-36,-10,16,42])mark(circ(366,y,3),'#231f28');
 if(R.pass===0)return;
 // 핏줄이 심장처럼 뛴다
 const be=Math.max(0,Math.sin(t*3.2))**4;glow(150,-42,46,'#ff2a3e',.1+.25*be);glow(75,62,40,'#ff2a3e',.1+.25*be);
 const i=o>=.92?-1:Math.min(4,Math.floor(o*5));if(i>=0)w('lid'+i);
 if(o>.05||c>0)glow(Math.sin(t*50)*c*2,0,(38+60*c)*Math.max(o,.25)*(1+.06*Math.sin(t*7)),'#ff4a2a',.45+.4*c);
 for(const [y,q] of [[-69,p.c1||0],[69,p.c2||0]])if(q>0)glow(-184,y,56*q*(1+.1*Math.sin(t*44)),'#ff6a3a',.95);
 rift(p.hp,['M60,-80 L52,-60 L74,-44 L60,-20','M200,-70 L186,-50 L204,-26','M100,90 L112,60 L96,40','M-30,-30 L-10,-44 L-2,-60','M150,20 L170,44 L156,70']);
 if(p.hp<.4)glow(120,-60,40+9*Math.sin(t*31),'#ff8a2a',.9);if(p.hp<.2)glow(200,40,36+9*Math.sin(t*27),'#ff8a2a',.9)});
