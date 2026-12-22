'use strict';
/* 묵직한 그림체의 주인공들. art.js의 밝은 버전은 BRIGHT로 남겨 두고 P.look으로 고른다. */
const BRIGHT={plane:RIG.plane,planeTop:RIG.planeTop,pilot:RIG.pilot};
const HULL='#cdd6d8',HULL2='#8d9ca3',GUN='#46535c',GUN2='#2f3a42',RED='#b83f3a',RED2='#7d2b2f',AMB='#e8963a',AMB2='#a85a22',FL1='#1f9db0',FL2='#9df0f0';
const DARKART={
plane(p){
 const th=.46+p.my*.75+p.roll,s=Math.sin(th),f=(66+38*Math.max(0,p.mx)-36*Math.max(0,-p.mx))*p.flame*(1+.12*Math.sin(p.t*31)+.08*Math.sin(p.t*71));
 // 앞으로 꺾인 날개
 const wing=(k,a,b)=>{const y=k*s*70;part(poly([[14,3],[-52,3],[-30,y+3],[22,y*1.04+3],[26,y+3]]),a,poly([[-14,3],[-60,3],[-40,y+3],[2,y+3]]),b);
  if(Math.abs(y)>14){mark(poly([[-34,y*.8+3],[24,y*.8+3],[26,y+3],[-30,y+3]]),k>0?RED:RED2);line(poly([[-6,3],[-4,y*.78+3]]),b,2)}
  part(poly([[-14,y-3],[34,y-4],[46,y+1],[34,y+6],[-14,y+6]]),GUN,poly([[-20,y+2],[50,y+2],[50,y+12],[-20,y+12]]),GUN2)};
 flame(-116,-3,Math.PI+p.ly*.2,f,20,FL1,FL2);flame(-104,13,Math.PI+p.ly*.2,f*.6,11,FL1,FL2);
 part('M-56,12 L-108,40 L-90,42 L-28,16Z',GUN,'M-80,30 L-120,46 L-80,50Z',GUN2);
 wing(-1,HULL2,GUN);
 part('M-62,-14 L-126,-52 L-100,-56 L-28,-20Z',GUN,'M-60,-10 L-130,-50 L-112,-52 L-40,-14Z',GUN2);mark('M-98,-35.5 L-126,-52 L-100,-56 L-74,-41Z',RED);
 part('M-54,-19 L-98,-16 L-118,-10 L-118,8 L-100,20 L-54,20Z',GUN,'M-130,4 L-40,4 L-40,30 L-130,30Z',GUN2);
 for(const x of [-104,-92,-80])line(`M${x},-14 L${x},15`,'#6b7a84',2.4);
 at(p.fire*-11,0,0,1,1,()=>{part('M20,14 L112,12 L112,20 L20,25Z','#5a6872','M10,19 L120,17 L120,30 L10,30Z',GUN2);part('M108,9 L124,10 L124,21 L108,23Z',GUN);for(const x of [60,74,88])line(`M${x},14 L${x},21`,GUN2,2.4)});
 part('M138,7 L92,-3 L48,-13 L-8,-21 L-62,-20 L-72,-6 L-64,14 L-20,20 L44,18 L96,13Z',HULL,'M150,9 L40,6 L-30,2 L-90,0 L-90,40 L150,40Z',HULL2,'M-56,-16 L-8,-17 L36,-10 L30,-8 L-10,-14 L-56,-13Z','#f2f6f6');
 mark('M138,7 L106,0 L98,12.5Z',GUN);mark('M84,-4.7 L92,-3 L82,14.6 L73,15.6Z',RED);
 part('M26,4 L-18,2 L-32,13 L16,18Z',GUN2);mark('M18,8 L-12,6 L-20,12 L12,14Z','#0f161b');line('M22,6 L14,16',AMB,3);
 line('M-40,-20 L-46,14 M50,-12 L44,5 M44,5 L70,7','#6d7d85',2);
 part('M60,-10 L30,-29 L-2,-30 L-28,-21 L6,-15Z',AMB,'M70,-8 L10,-19 L-40,-22 L-40,0 L70,0Z',AMB2,'M40,-21 L28,-27 L6,-27.5 L24,-22Z','#ffe3ad');line('M14,-30 L22,-13',GUN2,2.6);
 wing(1,HULL,HULL2);
 if(R.pass&&p.hp<.5)glow(-40,-6,16+4*Math.sin(p.t*40),'#ff8a2a',.8)},
planeTop(p){
 const k=Math.cos(clamp(p.my*.75,-1,1)+p.roll),kk=Math.abs(k)<.08?.08:k,f=(62+36*Math.max(0,p.mx)-34*Math.max(0,-p.mx))*p.flame*(1+.14*Math.sin(p.t*31));
 for(const s of [-1,1])flame(-110,s*12*kk,Math.PI+p.ly*.2,f,16,FL1,FL2);
 at(0,0,0,1,kk,()=>{for(const s of [-1,1])at(0,0,0,1,s,()=>{
  part('M-60,10 L-108,46 L-122,44 L-104,8Z',GUN,'M-90,8 L-130,50 L-130,8Z',GUN2);mark('M-94,35.5 L-108,46 L-122,44 L-117,34Z',RED);
  part('M34,12 L-52,12 L-20,84 L18,90 L24,84Z',HULL,'M-10,10 L-70,10 L-30,96 L4,96Z',HULL2);mark('M-27,68 L25,68 L24,84 L18,90 L-20,84Z',RED);line('M4,14 L8,66',HULL2,2.4);
  at(p.fire*-9,0,0,1,1,()=>part('M-14,80 L40,80 L52,85 L40,91 L-14,91Z',GUN,'M-20,86 L60,86 L60,99 L-20,99Z',GUN2))});
  part('M-56,-22 L-104,-19 L-118,-13 L-118,13 L-104,19 L-56,22Z',GUN);for(const x of [-104,-92,-80])line(`M${x},-17 L${x},17`,'#6b7a84',2.4)});
 at(0,0,0,1,lerp(.8,1,Math.abs(kk)),()=>{part('M138,0 L96,-8 L48,-16 L-10,-22 L-62,-19 L-72,0 L-62,19 L-10,22 L48,16 L96,8Z',HULL,'M150,3 L-90,4 L-90,40 L150,40Z',HULL2);mark('M138,0 L106,-6 L106,6Z',GUN);mark('M88,-9.5 L97,-7.8 L97,7.8 L88,9.5Z',RED);
  part('M62,0 L40,-9 L0,-10 L-22,0 L0,10 L40,9Z',AMB,'M80,2 L-30,2 L-30,20 L80,20Z',AMB2,'M44,-5 L10,-7 L6,-4 L36,-2Z','#ffe3ad');line('M18,-10 L18,10',GUN2,2.6)})},
pilot(p){
 const top=p.top,W=p.t,life=p.life,le=top?p.my*.3+Math.sin(W*1.7)*.03*life:.5+p.mx*.36+p.my*.16+Math.sin(W*1.7)*.03*life,trail=(top?Math.PI/2:Math.PI)-le,lx=p.lx,ly=p.ly,hurt=p.hurt,pow=p.power;
 const wav=(sp,am,ph)=>(u,i)=>Math.sin(W*sp-i*.75+ph)*am*u*life+(top?-ly:ly)*.82*u-(top?0:lx*.12*u);
 const ha=Math.PI/2+le+(top?Math.PI/2:0)+p.fire*.14-hurt*1.2,SUIT='#33434f',SUIT2='#212d36',ARM='#d3dadb',ARM2='#8f9da3',HAIR='#e3e6ea',HAIR2='#a3adba',SC='#a83238',SC2='#6e2029';
 const boot=l=>at(l[0],l[1],-l[2]*.9,1,1,()=>part('M-9,-10 L8,-10 L9,4 L22,14 L20,18 L-10,18Z',ARM,'M-14,-12 L-2,-12 L0,10 L30,16 L30,26 L-14,26Z',ARM2));
 const shin=(l,x,y,a,n)=>at(x+Math.sin(a)*n,y+Math.cos(a)*n,-l[2],1,1,()=>{part('M-8,-3 L8,-6 L10,22 L-7,24Z',ARM,'M-12,-6 L-1,-6 L1,28 L-12,28Z',ARM2);line('M4,2 L5,14',RED,3)});
 at(0,2,le,1,1,()=>{
  // 칼날 날개 추진기
  const flap=Math.sin(W*2.6)*.05*life-p.my*.14;
  for(const k of [0,1])at(-12,-42,(k?-.2:.22)+flap*(k?1:-.7)-(top?.5:0),1,1,()=>{
   flame(-34,10,Math.PI-le*.5+(top?-1:0)+ly*.2,(52+30*Math.max(0,p.mx)-24*Math.max(0,-p.mx))*p.flame*(1+.16*Math.sin(W*34+k)),15,FL1,FL2);
   part('M4,-6 L-30,-24 L-96,-46 L-58,-12 L-20,8Z',k?ARM:ARM2,'M6,4 L-26,-12 L-70,-24 L-60,20 L0,20Z',k?ARM2:'#66757d');part('M0,4 L-26,2 L-74,14 L-34,20 L-8,16Z',k?GUN:GUN2);line('M-20,-14 L-62,-31',RED,3.4);part('M-20,2 L-38,3 L-38,17 L-20,16Z',GUN2)});
  ribbon(-4,-58,trail-.08,8,15,13,20,SC,SC2,wav(9,.6,0));ribbon(-4,-56,trail+.2,6,15,12,13,SC2,'#4d161e',wav(8,.6,1.4));
  const kick=hurt*.9,sw=Math.sin(W*2.2)*.06*life;
  limb(4,-46,.25-hurt*1.3-pow*1.7+sw,24,.9-hurt*1.5-pow*1.7,22,12,SUIT2,'#172027');
  const leg=(x,y,a,b,w,c,d)=>{const l=limb(x,y,a,33,b,32,w,c,d);shin(l,x+Math.sin(a)*33,y+Math.cos(a)*33,b,4);boot(l)};
  leg(4,1,-.1-p.mx*.3+kick*1.1+ly*.12-sw,-.5-p.mx*.35-kick*.6+ly*.25,14,SUIT2,'#172027');
  // 몸통 장갑
  part('M-12,4 C-15,-14 -17,-46 -9,-59 L10,-59 C18,-48 14,-16 13,4 C6,9 -6,9 -12,4Z',SUIT,'M-30,-66 L-4,-66 C-9,-36 -6,-10 -2,14 L-30,14Z',SUIT2);
  part('M-14,-52 L0,-60 L16,-54 L19,-34 L6,-26 L-12,-32Z',ARM,'M-20,-60 L-6,-60 L-4,-24 L-20,-24Z',ARM2);if(R.pass){glow(10,-42,15+2*Math.sin(W*5),'#36e0c0',.8);mark(circ(10,-42,4.6),'#c8fff0')}
  line('M-13,-14 L13,-14','#55646e',2.4);line('M-13,-2 C-4,2 6,2 13.5,-2',RED,5);
  leg(-4,2,-.36-p.mx*.28+kick*.7+ly*.16+sw,-.86-p.mx*.3+kick*.3+ly*.3,15,SUIT,SUIT2);
  // 머리: 이전보다 작고 눈매가 또렷하다
  at(5-hurt*4,-60,-le*.8+(top?p.my*.1:-p.my*.1)-hurt*.3-pow*.06,.74,.74,()=>{g.translate(0,-32);
   ribbon(-24,-12,trail+le*.8+.1,10,14,30,3,HAIR,HAIR2,wav(7,.5,.6));ribbon(-22,6,trail+le*.8-.12,8,12,18,3,HAIR2,'#7d8896',wav(7.6,.5,1.6));
   part(circ(-4,-3,36,36),HAIR2);
   part('M-20,-10 C-23,16 -4,32 14,34 C24,31 34,12 33,-8 C32,-28 -18,-32 -20,-10Z','#f3d9c8','M-30,-40 L40,-40 L40,-8 C20,-13 0,-9 -7,6 L-12,26 L-30,24Z','#d3a698');
   const blink=hurt<=.05&&pow<=0&&(W*.31%1)<.03;
   if(hurt>.05){line('M6,4 L17,7 M35,3 L26,7',INK,3.6);line('M4,-6 L17,0 M36,-7 L26,-1',INK,2.6);mark('M14,22 L25,20 L24,25 L15,26Z','#5c1f2a')}
   else{for(const [x,w] of [[11,6.4],[28.5,5]]){if(blink)line(`M${x-6},8 L${x+6},8`,INK,3);else{mark(poly([[x-w,2],[x+w,1],[x+w*.8,11],[x-w*.5,12]]),'#ffffff');mark(circ(x+1,6.4,w*.62,5.6),'#0f5f5c');mark(circ(x+1.2,8,w*.4,3),'#5df2d8');mark(circ(x-.8,3.6,1.6,1.8),'#ffffff')}}
    if(!blink){line('M3,1.5 Q11,-3 18.5,2',INK,3.4);line('M23,1.6 Q30,-3 35,1',INK,3.4)}
    line(pow>0||p.fire>.05?'M2,-9 L18,-4 M37,-8 L25,-4':'M3,-7 Q11,-10 18,-6 M25,-7 Q31,-9 36,-7','#6f7a88',2.6);
    if(pow>0)mark('M13,21 L27,19 L24,26 L16,27Z','#7a2632');else line('M16,23 L25,22','#8e4a4a',2.6)}
   part('M-37,12 C-46,-30 -16,-47 8,-43 C34,-41 44,-22 38,2 C36,-8 33,-14 28,-18 L23,2 C22,-9 19,-15 14,-19 L4,3 C3,-6 0,-11 -5,-14 C-8,4 -14,20 -24,34 C-32,28 -36,20 -37,12Z',HAIR,'M-60,44 L-60,-20 C-30,-4 -10,-22 6,-26 C20,-28 34,-22 50,-2 L50,44Z','#c3cad3','M-22,-27 C-10,-37 8,-38 20,-33 C8,-32 -8,-28 -19,-19Z','#ffffff');
   // 통신기 뿔
   part('M-20,-10 L-8,-22 L4,-60 L-4,-24 L2,-10 L-8,2Z',GUN,'M-30,-10 L-10,-14 L-6,-30 L-12,8Z',GUN2);part(circ(-9,-8,9.5),ARM);mark(circ(-9,-8,5),RED)});
  // 앞팔과 일체형 포
  const h=limb(-1,-46,ha-.3,23,ha+.1,20,13,SUIT,SUIT2);
  part(poly([[-13,-54],[4,-60],[13,-50],[8,-37],[-10,-37]]),ARM,poly([[-16,-46],[16,-42],[16,-30],[-16,-30]]),ARM2);
  at(h[0],h[1],-ha+Math.PI/2,1,1,()=>at(p.fire*-8,0,0,1,1,()=>{part('M-18,-9 L4,-15 L36,-12 L58,-7 L58,3 L34,9 L2,11 L-18,8Z',GUN,'M-24,0 L64,-1 L64,20 L-24,20Z',GUN2);part('M-14,-11 L6,-17 L26,-14 L20,-3 L-12,-3Z',ARM,'M-20,-8 L30,-8 L30,0 L-20,0Z',ARM2);line('M30,-2 L50,-2','#5df2d8',3.4);line('M8,-12 L18,-11',RED,3.4)}))})}
};
for(const k of ['plane','planeTop','pilot'])RIG[k]=p=>(P.look==='bright'?BRIGHT:DARKART)[k](p);
