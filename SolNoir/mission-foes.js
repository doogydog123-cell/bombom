'use strict';
/* ---------- 1스테이지에 새로 나오는 적과 보스 그림 ---------- */
Object.assign(RIG,{
/* 게 보행기: 다리를 접고 떠서 다가온다 */
crab(p){
 for(const s of [0,1])for(const k of [0,1,2]){const a=Math.sin(p.t*7+k*1.3+s*2)*.22;limb(-16+k*17,10,-.5+k*.45+a,17,.35+a*1.4-k*.15,19,s?8:7,s?BONE:BONE2,s?BONE2:'#7a6848')}
 for(const s of [-1,1])at(-20,s*6-2,s*(.12+p.charge*.35),1,s,()=>part('M4,-6 C-14,-14 -34,-10 -44,4 C-32,0 -22,4 -18,10 L2,8Z',BONE,'M10,4 C-14,-2 -30,0 -48,6 L-48,24 L10,24Z',BONE2));
 part('M-26,4 C-28,-20 -8,-30 12,-27 C32,-24 38,-6 32,8 C16,18 -12,18 -26,4Z','#a2563f','M-40,4 C-10,10 20,8 46,-4 L46,30 L-40,30Z','#6e3530','M-14,-18 C-4,-26 12,-25 22,-18 C8,-20 -4,-18 -13,-13Z','#e59a70');
 for(const x of [4,15,25])line(`M${x},-24 C${x+5},-16 ${x+5},-8 ${x},0`,'#6e3530',2.6);core(-12,-4,8,p);cracks(p.hp,['M18,-24 L10,-12 L20,-4','M-2,12 L6,2'])},
/* 운반체: 바닥을 뛰어다니고, 부수면 아이템이 나온다 */
carrier(p){
 const c=p.ly;for(const s of [0,1])limb(s*14-10,14,-.7+c*.5,17,.6-c*.4,18,10,s?'#c9a23c':'#8d6d26','#6d5420');
 part('M-34,-8 L-18,-27 L22,-27 L36,-10 L34,14 L16,22 L-20,22 L-34,10Z','#d9b248','M-40,6 L40,4 L40,30 L-40,30Z','#8d6d26','M-17,-24 L20,-24 L26,-17 L-22,-17Z','#fff0b0');
 for(const x of [-20,20])part(`M${x-4},-27 L${x+5},-27 L${x+4},22 L${x-3},22Z`,'#5b6780');
 mark(circ(0,-2,13),DARK);const k=.5+.5*Math.sin(p.t*8);mark(circ(0,-2,10),k>.5?'#7dfff0':'#2fb8a8');mark(circ(-3,-6,3),'#ffffff');cracks(p.hp,['M12,-24 L8,-14','M-20,18 L-10,10'])},
/* 고리 포탑 */
node(p){const a=Math.atan2(p.aimy,p.aimx);at(-p.fire*6*Math.cos(a),-p.fire*6*Math.sin(a),a,1,1,()=>{part('M4,-7 L32,-5 L32,5 L4,7Z','#5b6780','M0,1 L40,1 L40,14 L0,14Z','#3d475d');part('M29,-8 L37,-7 L37,7 L29,8Z',BONE);if(p.charge>0)glow(38,0,22*p.charge,'#ff8a3a')});
 for(let i=0;i<6;i++)at(0,0,i*TAU/6+p.t*.6,1,1,()=>part('M13,-6 L25,0 L13,6Z',BONE2));part(circ(0,0,17),STEEL,'M-20,3 L20,3 L20,20 L-20,20Z',STEEL2,'M-9,-11 C-3,-15 5,-15 10,-11 C4,-12 -3,-11 -8,-8Z','#d3dde2');core(0,0,8,p)},
/* 고리의 심장. 부수면 고리 전체가 무너진다 */
heart(p){const b=1+.06*Math.sin(p.t*6);for(let i=0;i<8;i++)ribbon(0,0,i*TAU/8+p.t*.25,5,9,11,4,i%2?FLESH2:STEEL2,null,(u,j)=>Math.sin(p.t*4-j*.8+i)*.35*u);
 at(0,0,0,b,b,()=>{part(circ(0,0,27),FLESH,'M-34,6 C-10,14 14,12 34,2 L34,34 L-34,34Z',FLESH2,'M-15,-17 C-6,-23 8,-23 15,-17 C5,-18 -5,-17 -13,-12Z','#f08a94');for(const s of [-1,1])line(`M${s*8},-24 C${s*20},-10 ${s*20},10 ${s*8},24`,FLESH2,3);core(0,0,12,p)});cracks(p.hp,['M12,-20 L4,-10 L16,-4','M-16,14 L-6,8'])},
/* 둥지문: 벽에 붙어 정찰기를 내보낸다 */
hatch(p){const o=p.charge;for(const s of [-1,1])part(`M${s*20},8 C${s*44},6 ${s*40},22 ${s*56},27 L${s*12},27Z`,FLESH2);
 part('M-42,27 C-40,2 -26,-16 0,-18 C26,-16 40,2 42,27Z',STEEL2,'M-50,14 L50,14 L50,40 L-50,40Z','#434f5b','M-26,-6 C-14,-16 10,-17 22,-9 C6,-12 -12,-10 -24,0Z',STEEL);mark('M-24,27 C-22,4 22,4 24,27Z','#120a10');if(o>0)glow(0,12,30*o,'#ff5a4a',.8);
 for(const s of [-1,1])at(s*(4+o*17),0,0,s,1,()=>part('M-3,27 L-2,-2 C10,0 20,12 22,27Z',BONE,'M8,30 L10,2 L30,10 L30,30Z',BONE2));cracks(p.hp,['M28,2 L20,10 L30,18','M-30,4 L-22,12'])},
/* 1스테이지 보스. 원점은 가슴의 약점이고 몸은 오른쪽으로 뻗는다. */
mother(p){
 const o=p.open||0,t=p.t,br=Math.sin(t*1.5),dead=1-p.hp;
 // 벽과 이어진 몸
 for(let i=0;i<7;i++)ribbon(150,-150+i*50,-.25+i*.08,7,24,30-Math.abs(i-3)*3,18,i%2?FLESH2:STEEL2,i%2?'#4d1a2a':'#434f5b',(u,j)=>Math.sin(t*1.6-j*.5+i)*.18*u);
 part(`M60,-150 C130,-215 230,-200 330,-190 L330,200 C220,214 120,205 66,150 C100,70 104,-60 60,-150Z`,'#56635f','M40,40 C140,70 240,60 340,40 L340,230 L40,230Z','#3c4744','M90,-160 C150,-196 220,-190 300,-180 C220,-176 150,-166 104,-138Z','#8a9490');
 for(const x of [130,180,230,280])line(`M${x},-196 C${x+34},-80 ${x+34},90 ${x},200`,'#3c4744',5);
 for(const [x,y,r] of [[170,-96,13],[214,30,17],[156,96,12],[250,-120,11]]){part(circ(x,y,r),FLESH2);mark(circ(x-2,y-2,r*.55*(1+.14*Math.sin(t*3+x))),'#ff7a4a')}
 // 꼬리
 const T=p.tail;if(T){for(let i=T.length-1;i>0;i--){const [x,y]=T[i],[a,b]=T[i-1],r=lerp(23,10,i/T.length),an=Math.atan2(y-b,x-a);at(x,y,an,1,1,()=>{if(i===T.length-1){if(p.tele>0)glow(24,0,60*p.tele,'#ff5a4a');part('M-6,-12 C14,-16 34,-10 58,2 C34,8 14,14 -6,12Z',BONE,'M-10,3 L60,4 L60,20 L-10,20Z',BONE2,'M2,-8 C14,-11 26,-8 36,-4 C24,-5 12,-6 2,-4Z','#fff4d9')}
   else{part(`M-4,${-r} L10,${-r-13} L14,${-r+2}Z`,BONE);part(circ(0,0,r*.95,r),i%2?FLESH:'#7a8682',`M-40,${r*.25} L40,${r*.25} L40,40 L-40,40Z`,i%2?FLESH2:'#4e5a56')}})}}
 // 천장과 바닥을 짚은 팔
 for(const s of [-1,1]){const q=limb(112,s*84,s>0?-.62-br*.03:Math.PI+.62+br*.03,78,s>0?.32:Math.PI-.32,64,34,STEEL,STEEL2);for(const k of [-1,0,1])at(q[0],q[1],k*.42+(s>0?0:Math.PI),1,1,()=>part('M-9,-6 C-8,16 -4,32 2,46 C9,30 11,14 9,-6Z',BONE,'M2,-8 L4,50 L20,50 L20,-8Z',BONE2));part(circ(q[0],q[1],19),STEEL2);part(circ(112,s*84,30),STEEL,`M60,${s*84+8} L160,${s*84+8} L160,${s*84+60} L60,${s*84+60}Z`,STEEL2)}
 // 배
 part('M10,44 C70,40 122,84 118,146 C96,182 60,178 44,160 C20,130 8,88 10,44Z',FLESH2,'M0,110 L140,96 L140,200 L0,200Z','#5c1f31');for(let i=0;i<4;i++)line(`M${22+i*7},${70+i*24} C${50+i*5},${60+i*24} ${76+i*5},${64+i*24} ${104+i*3},${82+i*22}`,FLESH,5);
 // 가슴
 part('M-6,-66 C40,-116 116,-104 124,-24 C130,30 104,78 60,82 C22,86 -10,68 -14,44 C4,20 4,-30 -6,-66Z',FLESH2,'M-20,24 C40,44 90,36 140,14 L140,100 L-20,100Z','#5c1f31');
 mark(circ(4,0,42,48),'#1c0b12');
 // 약점: 갈비뼈가 벌어지면 드러난다
 at(0,0,0,1+br*.03,1+br*.03,()=>{core(0,0,24+o*4,p,'#ff3a4e')});if(o>.05||p.charge>0)glow(-4,0,(46+50*p.charge)*Math.max(o,.2),'#ff4a5a',.85);
 for(const s of [-1,1])for(let i=0;i<4;i++)at(66-i*4,s*(20+i*17),s*(-o*(.62-i*.07)+br*.03),1,s,()=>part(`M10,-9 C-24,-22 -66,-20 -88,${-6-i*2} C-92,${2-i*2} -88,${8-i*2} -80,${8-i*2} C-58,-4 -26,-4 6,8Z`,i%2?BONE:'#e8dcc0',`M20,2 C-24,-10 -60,-8 -96,2 L-96,24 L20,24Z`,BONE2));
 // 목과 머리
 ribbon(104,-92,Math.PI+.62+br*.03,5,22,52,38,'#7a8682','#4e5a56',(u,j)=>.1*u);for(let i=0;i<4;i++)line(`M${92-i*17},${-120-i*8} L${84-i*17},${-84-i*9}`,'#3c4744',4);
 at(16,-146+br*4,-.05+br*.03,1,1,()=>{
  const j=.12+p.charge*.5+o*.12;at(14,20,-j,1,1,()=>{part('M20,-10 C-10,-6 -52,-2 -84,14 C-60,24 -16,26 22,18Z',BONE,'M30,10 C-20,12 -60,12 -90,14 L-90,40 L30,40Z',BONE2);for(const x of [-66,-50,-34,-18])part(`M${x},8 L${x+4},-7 L${x+10},7Z`,'#fff4d9')});
  if(p.charge>0)glow(-46,14,44*p.charge,'#ff7a3a');
  part('M66,-8 C62,-48 8,-62 -34,-42 C-66,-28 -92,-6 -100,14 C-84,18 -60,12 -46,14 C-10,22 40,30 60,16Z','#8a9490','M80,4 C30,8 -40,-6 -110,12 L-110,40 L80,40Z','#56635f','M-24,-40 C4,-52 34,-46 48,-30 C24,-40 -4,-36 -40,-22Z','#d2dcd6');
  for(const x of [-84,-68,-52])part(`M${x},12 L${x+5},28 L${x+12},12Z`,'#fff4d9');
  for(const k of [0,1,2])part(`M${20+k*16},${-50+k*8} C${40+k*18},${-74+k*6} ${66+k*16},${-80+k*10} ${88+k*12},${-74+k*14} C${70+k*12},${-60+k*12} ${52+k*12},${-44+k*10} ${38+k*13},${-34+k*10}Z`,BONE,null,null);
  mark('M-46,-14 C-34,-24 -18,-22 -12,-12 C-22,-6 -36,-6 -46,-14Z',DARK);mark(circ(-29,-14,9,4.6),p.charge>.05?'#ffe98a':'#ff4a4a');mark(circ(-31,-15,3,2),'#ffffff')});
 // 어깨 갑옷
 part('M52,-92 C84,-124 138,-112 146,-66 C122,-54 88,-58 60,-70Z',STEEL,'M50,-78 L160,-78 L160,-40 L50,-40Z',STEEL2,'M66,-96 C90,-112 118,-106 130,-88 C110,-98 88,-98 70,-88Z','#d3dde2');
 cracks(p.hp,['M100,-20 L84,0 L98,16 L82,34','M150,-150 L136,-120 L156,-100','M90,-104 L100,-86','M60,120 L76,136 L66,152','M200,80 L184,110 L204,130']);
 if(p.hp<.4)glow(150,-60,36+9*Math.sin(t*31),'#ff8a2a',.9);if(p.hp<.2)glow(90,120,32+9*Math.sin(t*27),'#ff8a2a',.9)}
});
Object.assign(KIND,{
 crab:{name:'게 보행기',k:.82,r:25,hp:40,big:0,z:3,cols:['#a2563f','#6e3530','#d9caa6']},
 carrier:{name:'운반체',k:.8,r:28,hp:36,big:0,z:3,cols:['#d9b248','#8d6d26','#5b6780']},
 node:{name:'고리 포탑',k:.8,r:18,hp:80,big:0,z:3.2,cols:['#8794a0','#5f6c79','#d9caa6']},
 heart:{name:'고리 심장',k:.85,r:26,hp:620,big:.5,z:3,cols:['#c4465a','#842d43','#5f6c79']},
 hatch:{name:'둥지문',k:.92,r:34,hp:150,big:.5,z:2.4,cols:['#5f6c79','#842d43','#d9caa6']},
 mother:{name:'심연의 모체',k:.92,r:96,hp:2300,big:2,z:.86,cols:['#8a9490','#842d43','#d9caa6','#c4465a']}});
ENEMIES.push('crab','carrier','hatch','mother');
Object.assign(FIRE,{crab:2.4,carrier:99,node:3.4,heart:3,hatch:99,mother:3});

/* ---------- 보스 움직임 ---------- */
const TAILN=13;
function motherPose(e,dt){
 const p=e.pose;e.tt=(e.tt??0)+dt;const C=e.hp/e.max<.34?3.2:4.3,u=e.tt%C,W=C-1.35,tele=seg(u,W-.75,W)*(u<W?1:0),wh=u>=W?clamp((u-W)/1.1,0,1):0,k=u>=W?Math.sin(Math.min(1,wh*1.25)*Math.PI/2)*(1-seg(wh,.78,1)):0;
 if(e.wh0===0&&wh>0&&G.mode==='battle'){Snd.play('slash');jolt(4)}e.wh0=wh;p.tele=tele;
 let x=84,y=138;const T=[[x,y]];
 for(let i=1;i<=TAILN;i++){const q=i/TAILN,rest=-.03+q**2.1*(1.9+tele*2.4)+Math.sin(p.t*1.8-i*.4)*.07,w=lerp(-.16,.86,clamp(wh*1.35-q*.22,0,1))+Math.sin(q*3+wh*7)*.12,a=Math.PI+lerp(rest,w,k);x+=Math.cos(a)*29;y+=Math.sin(a)*29;T.push([x,y])}
 p.tail=T;
 if(G.mode==='battle'&&player&&!player.dying&&!e.dying&&P.bodyRule!=='safe'&&!invul(player)){const z=size(e)*KIND.mother.k;for(let i=1;i<T.length;i++)if(hitMe(e.x+e.kx+T[i][0]*z,e.y+T[i][1]*z,lerp(20,11,i/TAILN)*z*.9)){bodyTouch(e);break}}}
function motherAct(e,dt){
 const p=e.pose,h=e.hp/e.max,ph=h>.67?0:h>.34?1:2;
 // 마지막 단계에는 천천히 밀고 들어온다
 e.push=ph===2?Math.min(90,(e.push||0)+dt*7):0;e.x+=(L-205-e.push-e.x)*Math.min(1,dt*1.5);e.y=S/2+8+Math.sin(e.age*.6)*13;
 if(e.x>L-60)return;e.ct=(e.ct||0)+dt;const u=e.ct,O=1.9,X=ph===2?5:4.6,z=size(e);
 const at0=(t,f)=>{if(u>=t&&u-dt<t)f()},hx=e.x-60*z,hy=e.y-124*z;
 p.open=clamp((p.open||0)+(u>O&&u<X?dt*2.4:-dt*3),0,1);p.charge=u<.7?u/.7:u>O-.5&&u<O+.2?seg(u,O-.5,O+.2):Math.max(0,p.charge-dt*4);
 const fan=(x,y,n,w,v,k)=>{const a=Math.atan2((player?.y??y)-y,(player?.x??0)-x);n=Math.max(1,Math.round(n*dens()));for(let i=0;i<n;i++)foe(x,y,a+(i-(n-1)/2)*w,v,k);star(x,y,44,{c:'#ffb38a'});p.fire=1;Snd.play('missile',.7)};
 if(!G.peace){
  at0(.7,()=>fan(hx,hy,ph?7:5,.19,190));at0(1.2,()=>fan(hx,hy,ph?6:4,.19,190));
  at0(O+.35,()=>{// 가슴에서 고리 모양 탄
   const n=Math.max(6,Math.round((ph===2?21:17)*dens()));for(let i=0;i<n;i++)foe(e.x-20*z,e.y,Math.PI+(i-(n-1)/2)*.17,135);Snd.play('missile')});
  if(ph)at0(O+.85,()=>{const n=Math.max(5,Math.round(12*dens()));for(let i=0;i<n;i++)foe(e.x-20*z,e.y,Math.PI+(i-(n-1)/2)*.2,165);Snd.play('missile',.7)});
  at0(O+1.1,()=>{if(ph===0)fan(e.x-20*z,e.y,3,.3,150,'big');else if(enemies.filter(q=>q.serpent).length<2)enemies.push(mkEnemy('worm',e.x-10,e.y,{serpent:true,nofire:true,hp:70,max:70,scale:.8,path:serpent}))});
  at0(O+1.9,()=>{if(ph===2)fan(e.x-20*z,e.y,3,.3,160,'big')})}
 if(u>X+.6)e.ct=0}
const serpent=(e,dt)=>{const q=e.pose;e.x-=dt*185;e.by+=clamp((player?.y??S/2)-e.by,-58*dt,58*dt);e.y=e.by+Math.sin(e.age*3)*34+.86*30*Math.sin(q.wph);return Math.cos(e.age*3)*.6};
/* 약점이 아닌 곳, 또는 닫혔을 때는 튕겨 낸다 */
function motherGuard(e,d,x,y,heavy){
 const o=e.pose.open||0,z=size(e)*(e.scale||1),on=Math.abs(y-e.y)<(heavy?58:38)*z;if(on&&o>.4)return d*(heavy?1.25:1);if((beam||heavy>=1)&&on)return d*.35;
 if((e.ping||0)<time){e.ping=time+.07;const X=Math.min(x,e.x+40);star(X,y,22,{c:'#dfe9ee'});sparks(X,y,2,240,'#dfe9ee',Math.PI,1.8);Snd.play('hit',.45)}return 0}
const mkMother=()=>{const h=KIND.mother.hp*P.bossHp*DF().boss;return mkEnemy('mother',L+260,S/2,{boss:true,name:KIND.mother.name,nofire:true,hp:h,max:h,tt:0,open:0})};
