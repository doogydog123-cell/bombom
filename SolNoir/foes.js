'use strict';
/* 생체 기계풍 적: 차가운 금속 + 뼈 + 살. 약점은 항상 붉게 빛난다. */
const BONE='#d9caa6',BONE2='#a8916a',FLESH='#c4465a',FLESH2='#842d43',STEEL='#8794a0',STEEL2='#5f6c79',DARK='#2b343d';
const core=(x,y,r,p,c='#ff4a4a')=>{part(circ(x,y,r+4),DARK);mark(circ(x,y,r),p.charge>.05?'#ffe98a':c);mark(circ(x+p.aimx*r*.2,y+p.aimy*r*.2,r*.5,r*.72),p.charge>.05?'#ffffff':'#5c1020');mark(circ(x-r*.35,y-r*.4,r*.24),'#ffffff')};
Object.assign(RIG,{
drone(p){const o=.25+.16*Math.sin(p.t*5)-p.charge*.3;
 for(const s of [-1,1]){ribbon(20,s*9,s*.35+p.ly*.3,6,7,9,3,FLESH2,null,(u,i)=>Math.sin(p.t*7-i*.8+s)*.5*u);
  at(2,s*17,s*-o,1,s,()=>{part('M20,-2 C10,16 -14,20 -38,8 C-22,8 -8,2 -2,-6Z',BONE,'M30,8 C6,22 -20,24 -44,8 L-44,30 L30,30Z',BONE2)})}
 part('M-20,-20 C-4,-30 24,-24 30,-6 L30,6 C24,24 -4,30 -20,20 C-30,10 -30,-10 -20,-20Z','#6d7d86','M-40,6 C-10,12 20,10 40,2 L40,40 L-40,40Z','#46545e','M-10,-21 C0,-24 14,-22 21,-15 C10,-18 0,-18 -8,-16Z','#b9c9ce');
 line('M12,-22 C18,-8 18,8 12,22','#46545e',3);core(-12,0,11,p)},
dart(p){flame(30,0,p.ly*.3,(30+p.charge*40)*(1+.2*Math.sin(p.t*40)),14,'#ff5a1f','#ffc14a');
 const w=Math.sin(p.t*30)*.12;
 for(const s of [-1,1])at(6,s*8,s*w,1,s,()=>part('M-4,-2 C4,16 22,28 44,26 C36,16 28,6 26,-4Z',BONE,'M6,10 C16,24 30,28 46,28 L46,6 L30,16Z',BONE2));
 part('M-50,-3 L-24,-13 C-6,-19 20,-17 32,-10 L32,10 C20,17 -6,19 -24,13 L-50,3 L-34,0Z','#c97a3c','M-60,3 L40,2 L40,30 L-60,30Z','#8a4a28','M-20,-11 C-6,-15 10,-15 22,-11 C8,-12 -6,-10 -16,-8Z','#f2c08a');
 line('M2,-16 C7,-6 7,6 2,16 M17,-15 C22,-5 22,5 17,15','#6b3720',2.6);
 for(const s of [-1,1])mark(poly([[-28,s*9],[-14,s*6],[-16,s*2.5]]),p.charge>.05?'#ffffff':'#ff4a4a');cracks(p.hp,['M4,-12 L-2,-4 L6,4'])},
gunner(p){const b=p.fire*11;for(const s of [-1,1])flame(36,s*12,s*-.1+p.ly*.2,22*(1+.2*Math.sin(p.t*37+s)),11,'#ff5a1f','#ffc14a');
 // 접힌 다리
 for(const s of [0,1]){const a=.5+Math.sin(p.t*2+s)*.08-p.ly*.2;limb(6+s*12,14,a-1.3,17,a+.5,20,8,s?'#6f8a72':'#4c6453','#4c6453')}
 at(b-p.charge*5,-2,Math.atan2(p.aimy,p.aimx)-Math.PI,1,1,()=>{part('M-58,-6 L-14,-10 L-14,10 L-58,6Z','#5b6780','M-64,1 L0,1 L0,20 L-64,20Z','#3d475d');for(const x of [-46,-36,-26])line(`M${x},-7 L${x},7`,'#3d475d',2.4);part('M-64,-9 L-54,-9 L-54,9 L-64,9Z',BONE);if(p.charge>0)glow(-66,0,28*p.charge,'#ff8a3a')});
 part('M-26,-10 C-18,-30 20,-32 38,-14 L40,12 C22,26 -14,26 -26,12Z','#6f8a72','M-40,4 L50,2 L50,40 L-40,40Z','#4c6453','M-12,-20 C0,-27 16,-26 27,-18 C14,-21 0,-20 -10,-15Z','#c3d8bf');
 for(const x of [10,19,28])line(`M${x},-23 C${x+5},-16 ${x+5},-10 ${x},-5`,'#4c6453',2.6);
 core(-6,-1,8,p);cracks(p.hp,['M22,-24 L16,-8 L26,0 L18,14','M2,14 L10,22'])},
worm(p){const N=8,seg=i=>[i*21,p.wamp*(Math.sin(p.wph-i*.62)-Math.sin(p.wph))];
 for(let i=N;i>0;i--){const [x,y]=seg(i),[x0,y0]=seg(i-1),a=Math.atan2(y-y0,x-x0),k=1-i*.062;at(x,y,a,k,k,()=>{if(i===N)part('M-4,-9 L34,0 L-4,9Z',BONE,'M-10,2 L40,2 L40,20 L-10,20Z',BONE2);
   for(const s of [-1,1])at(0,s*13,Math.sin(p.t*9-i)*.2*s,1,s,()=>part('M-5,-3 L4,15 L10,-3Z',BONE2));
   part(circ(0,0,14,16),i%2?'#6d7d86':FLESH,'M-30,4 L30,4 L30,30 L-30,30Z',i%2?'#46545e':FLESH2);mark('M-7,-10 C-2,-13 4,-13 8,-9 C3,-10 -2,-9 -5,-7Z',i%2?'#b9c9ce':'#f08a94')})}
 const j=.1+p.charge*.45+.05*Math.sin(p.t*6);
 for(const s of [-1,1])at(-6,s*7,s*j,1,s,()=>part('M4,-7 C-14,-8 -30,-6 -42,3 C-28,4 -16,10 2,9Z',BONE,'M10,3 C-14,2 -28,4 -46,2 L-46,20 L10,20Z',BONE2));
 if(p.charge>0)glow(-24,0,28*p.charge,'#ff6a4a');
 part('M-14,-12 C-6,-24 16,-23 22,-10 L22,10 C16,23 -6,24 -14,12Z',BONE,'M-30,5 L30,4 L30,30 L-30,30Z',BONE2,'M-6,-15 C0,-19 10,-18 15,-12 C8,-14 0,-13 -5,-11Z','#fff4d9');
 for(const s of [-1,1])mark(circ(-3,s*9,4.6,3.6),p.charge>.05?'#ffe98a':'#ff4a4a');cracks(p.hp,['M12,-18 L6,-8 L14,0','M8,18 L4,8'])},
turret(p){const a=Math.atan2(p.aimy,p.aimx),b=1+.04*Math.sin(p.t*3);
 for(const s of [-1,1])part(`M${s*14},4 C${s*34},4 ${s*30},20 ${s*46},27 L${s*10},27Z`,FLESH2);
 part('M-32,27 C-28,10 -26,4 -20,0 L20,0 C26,4 28,10 32,27Z','#8b6a72','M-40,15 L40,15 L40,40 L-40,40Z','#5e434d');
 at(0,-4,a,1,1,()=>{at(-p.fire*9,0,0,1,1,()=>{part('M6,-9 L44,-6 L44,6 L6,9Z','#5b6780','M0,1 L60,1 L60,20 L0,20Z','#3d475d');part('M42,-9 L51,-8 L51,8 L42,9Z',BONE)});if(p.charge>0)glow(54,0,26*p.charge,'#ff8a3a')});
 at(0,0,0,b,b,()=>part('M-24,4 C-25,-28 25,-28 24,4 C10,9 -10,9 -24,4Z','#a88089','M-30,-4 C-10,3 10,3 30,-8 L30,20 L-30,20Z','#7b5660','M-14,-9 C-10,-17 0,-20 8,-18 C0,-15 -6,-11 -9,-6Z','#e4c3c6'));
 core(0,-6,7,p);cracks(p.hp,['M12,-18 L6,-8 L16,0','M-20,20 L-12,8'])},
armor(p){const open=p.charge*9,dm=1-p.hp;for(const s of [-1,1])flame(84,s*20,p.ly*.1,46*(1+.18*Math.sin(p.t*30+s)),22,'#ff5a1f','#ffc14a');
 for(const s of [-1,1])at(dm*4,s*(34+open*.6),0,1,s,()=>{part('M-46,-8 L-24,24 L52,32 L78,4 L62,-8Z',STEEL2,'M-10,10 L80,8 L80,40 L-50,40Z','#434f5b');for(const x of [-8,8,24,40])part(`M${x},14 L${x+9},14 L${x+13},36 L${x+5},38Z`,BONE,`M${x},26 L${x+20},26 L${x+20},44 L${x},44Z`,BONE2);if(p.hp>.5||s>0)part('M-56,6 L-22,5 L-22,15 L-56,14Z','#434d63')});
 part('M-96,-4 L-66,-28 C-20,-40 40,-40 70,-28 L86,-14 L86,14 L70,28 C40,40 -20,40 -66,28 L-96,4Z',STEEL,'M-110,7 L90,8 L90,50 L-110,50Z',STEEL2,'M-58,-25 C-20,-35 20,-36 50,-29 C20,-31 -20,-28 -56,-20Z','#d3dde2');
 for(const x of [-32,30,52])line(`M${x},-34 C${x+9},-12 ${x+9},12 ${x},34`,'#4a5661',3);
 for(const s of [-1,1])at(-open*.6,s*open*.7,s*-p.charge*.12,1,s,()=>part('M-98,2 L-68,26 L-40,24 L-46,2Z',BONE,'M-110,16 L-30,16 L-30,40 L-110,40Z',BONE2));
 mark(circ(1,0,25,22),DARK);part(circ(1,0,20+Math.sin(p.t*4),18),FLESH2);core(0,0,11,p);if(p.charge>0)glow(-92,0,46*p.charge,'#ff8a3a');
 cracks(p.hp,['M44,-32 L30,-18 L42,-8 L28,4','M-54,-26 L-44,-12 L-56,-4','M22,34 L28,20 L18,12','M62,30 L64,14','M-18,34 L-14,20 L-26,12']);if(p.hp<.28)glow(46,-10,22+7*Math.sin(p.t*33),'#ff8a2a',.9)},
boss(p){const o=clamp(p.charge*1.3,0,1),br=Math.sin(p.t*1.8),ph=p.t;
 // 등 뒤 관
 for(const s of [-1,1])for(let i=0;i<3;i++)ribbon(96-i*20,s*(34+i*18),s*(.25+i*.22)+p.ly*.2,9,15,17-i*2,6,i%2?STEEL2:FLESH2,i%2?'#434f5b':'#5c1f31',(u,j)=>Math.sin(ph*2.4-j*.55+i+s)*.42*u);
 // 집게 팔
 for(const s of [-1,1])at(20,s*74,s*(br*.07-o*.16),1,s,()=>{
  part('M44,-12 C30,14 0,26 -34,22 L-40,6 C-10,8 10,-4 18,-20Z',STEEL2,'M60,10 C20,22 -10,24 -50,16 L-50,40 L60,40Z','#434f5b');
  at(-36,13,-.12+o*.25+p.fire*.2,1,1,()=>{part('M8,-13 C-26,-20 -66,-10 -92,16 C-60,8 -34,14 6,15Z',BONE,'M20,4 C-24,0 -60,2 -100,18 L-100,40 L20,40Z',BONE2,'M-10,-11 C-30,-14 -50,-8 -62,0 C-44,-4 -26,-7 -10,-6Z','#fff4d9');part(circ(2,1,14),DARK);mark(circ(2,1,7),'#ff4a4a');if(p.charge>0)glow(-88,14,38*p.charge,'#ff5a6a')})});
 // 등가시
 for(const s of [-1,1])for(const [x,y,a] of [[-14,82,-.3],[24,90,0],[62,82,.3]])at(x,s*y,s*a*-1,1,s,()=>part('M-13,-8 L5,26 L15,-8Z',BONE,'M4,-10 L5,30 L30,-10Z',BONE2));
 // 갑각
 part('M-58,-34 C-52,-84 24,-108 92,-74 C142,-44 142,44 92,74 C24,108 -52,84 -58,34 C-40,14 -40,-14 -58,-34Z','#8a9490','M-80,14 C-20,34 80,34 160,10 L160,130 L-80,130Z','#56635f','M-38,-58 C-14,-82 40,-88 78,-70 C40,-76 0,-70 -30,-46Z','#d2dcd6');
 for(const x of [18,48,78])line(`M${x},${-88+x*.12} C${x+30},-34 ${x+30},34 ${x},${88-x*.12}`,'#46524e',4);
 for(const s of [-1,1])for(const x of [34,64])mark(circ(x+14,s*42,5),'#ff7a4a');
 // 속살과 약점
 part('M-56,-32 C-20,-56 20,-40 22,0 C20,40 -20,56 -56,32 C-42,12 -42,-12 -56,-32Z',FLESH2,'M-60,10 L30,14 L30,60 L-60,60Z','#5c1f31');
 for(const s of [-1,1])line(`M12,${s*10} C2,${s*30} -14,${s*38} -34,${s*36}`,FLESH,4);
 at(-12,0,0,1+br*.03,1+br*.03,()=>core(0,0,21+o*3,p,'#ff3a4e'));if(p.charge>0)glow(-14,0,84*p.charge,'#ff4a5a',.9);
 // 위아래 턱
 for(const s of [-1,1])at(6,s*44,s*(.16+br*.05-o*.42),1,s,()=>{part('M10,-10 C-24,-22 -66,-26 -98,-4 C-66,-10 -30,6 6,16Z',BONE,'M20,6 C-20,0 -60,-10 -104,-4 L-104,30 L20,30Z',BONE2,'M-20,-15 C-40,-19 -62,-18 -78,-11 C-60,-14 -40,-12 -22,-9Z','#fff4d9');for(const x of [-72,-54,-36])part(`M${x},-15 L${x+3},-31 L${x+13},-14Z`,'#fff4d9')});
 cracks(p.hp,['M40,-82 L28,-58 L48,-44 L34,-26','M84,60 L72,40 L88,24','M-30,-66 L-18,-50','M30,84 L42,62 L30,50','M110,-40 L98,-20']);if(p.hp<.4)glow(76,-26,30+8*Math.sin(p.t*31),'#ff8a2a',.9)},
/* 방패 포드: 앞뒤에 붙고, 쏘아 보낼 수 있는 구체 */
pod(p){const r=p.t*(3+p.power*9);if(R.pass)glow(0,0,46+4*Math.sin(p.t*9),'#36e0c0',.55);
 for(let i=0;i<4;i++)at(0,0,r+i*TAU/4,1,1,()=>part('M15,-8 L30,-4 L30,4 L15,8Z','#e8eef2','M10,1 L40,1 L40,12 L10,12Z','#9fb0bd'));
 part(circ(0,0,17),'#24b8a0','M-20,4 C-6,12 8,10 20,2 L20,30 L-20,30Z','#127a70');mark(circ(0,0,8+Math.sin(p.t*8)),'#c8fff0');mark(circ(-6,-7,3.4),'#ffffff')}
});
KIND.pod={name:'포드',k:.72};
