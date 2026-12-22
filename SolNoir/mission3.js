'use strict';
/* ---------- 3스테이지 "거대 전함" ----------
   전함 한 척이 통째로 지형이다. 배 밑을 지나 엔진 뒤로 돌아 갑판 위로 넘어간 뒤 함교와 싸운다. */
const HULLC='#5a545d',HULLD='#332f38',HULLH='#8b818a',RUST='#8a4a2c',AMBER='#ffb24a';

/* ---------- 적 광선 ---------- */
let rays=[];
/* o: ox,oy 쏘는 자리 / a 각도 / a1 끝 각도(휩쓸 때) / w 굵기 / t0 예고 / dur 지속 / len 길이 / jet 불꽃 */
const addRay=(src,o)=>{rays.push({src,ox:0,oy:0,a:Math.PI,w:26,t0:.75,dur:.7,len:1700,t:0,...o,t0:(o.t0??.75)*DF().tele});if(!o.jet)Snd.play('charge',.7)};
/* 분리 보스의 광선은 쏘는 부분을 따라간다. 방향은 예고가 끝나기 직전에 굳는다 */
const triRay=r=>{const q=r.src.pose.q[r.part],a=r.t<r.t0*.72||r.la===undefined?(r.la=q[2]+Math.PI):r.la,z=S/545;return [r.src.x+q[0]+Math.cos(a)*44*z,r.src.y+q[1]+Math.sin(a)*44*z,a]};
const rayPos=r=>{const u=r.a1===undefined?0:clamp((r.t-r.t0)/r.dur,0,1);return r.part!==undefined?triRay(r):[r.src.x+r.src.kx+r.ox,r.src.y+r.src.ky+r.oy,r.a1===undefined?r.a:lerp(r.a,r.a1,u*u*(3-2*u))]};
const rayW=r=>{const u=r.t-r.t0;return u<0?0:r.w*Math.min(1,u*14)*clamp((r.dur-u)/.12,0,1)};
function rayTick(dt){
 for(const r of rays){const was=r.t;r.t+=dt;if(r.src.dead||r.src.dying||r.src.falling||r.t>r.t0+r.dur){r.dead=true;continue}
  if(!r.jet&&was<r.t0-.2&&r.t>=r.t0-.2)warnBeep(1.5);
  if(was<r.t0&&r.t>=r.t0){const [x,y,a]=rayPos(r);Snd.play(r.jet?'missile':'laser',.8);if(!r.jet)jolt(P.shakeBig*.22*Math.min(1,r.w/38));star(x+Math.cos(a)*8,y+Math.sin(a)*8,r.w*3,{c:'#ffd38a'})}
  const w=rayW(r);if(w<=0)continue;const [x,y,a]=rayPos(r),c=Math.cos(a),s=Math.sin(a);
  if(Math.random()<dt*30)sparks(x+c*rand(10,60),y+s*rand(10,60),1.2*P.sparks,260,'#ffb35a',a,.6);
  const p=player;if(!p||p.dying||invul(p)||w<r.w*.6)continue;if(hullOf(p).some(([a,b,q])=>{const dx=a-x,dy=b-y,f=dx*c+dy*s;return f>0&&f<r.len&&Math.abs(dy*c-dx*s)<w*.5*(r.jet?.8+.35*f/r.len:1)+q}))takeHit()}
 rays=rays.filter(live)}
/* 예고: 실제로 맞는 폭 그대로 노란 띠. 양쪽에서 조여들어 다 닫히면 쏜다. 붉은색은 맞는 동안에만 쓴다 */
function rayWarn(r,len=r.len){
 const left=r.t0-r.t,u=clamp(r.t/r.t0,0,1),h=r.w*(r.jet?.55:.5);
 if(r.a1!==undefined&&!r.clk){ctx.save();ctx.rotate(-rayPos(r)[2]);ctx.globalAlpha=.1+.05*Math.sin(time*18);ctx.fillStyle='#ffd23d';ctx.beginPath();ctx.moveTo(0,0);ctx.arc(0,0,len,Math.min(r.a,r.a1),Math.max(r.a,r.a1));ctx.fill();ctx.restore()}
 ctx.fillStyle='#ffd23d';ctx.globalAlpha=.1+.12*u;ctx.fillRect(0,-h,len,h*2);ctx.globalAlpha=.42;ctx.fillRect(0,-h,len,h*u);ctx.fillRect(0,h-h*u,len,h*u);
 ctx.globalAlpha=.55+.4*u;ctx.fillStyle='#ffe58a';for(const s of [-1,1])ctx.fillRect(0,s*h-1.2,len,2.4);if(left<.09){ctx.globalAlpha=.85;ctx.fillStyle='#ffffff';ctx.fillRect(0,-h,len,h*2)}
 ctx.globalAlpha=1;ctx.fillStyle='#ffd23d';disc(0,0,Math.max(5,h*.8*u));ctx.fillStyle='#ffffff';disc(0,0,Math.max(2,h*.4*u))}
let beepT=0;const warnBeep=(v=1)=>{if(Math.abs(time-beepT)<.05)return;beepT=time;Snd.play('tick',1.3,v)};
function drawRays(){
 for(const r of rays){const [x,y,a]=rayPos(r);ctx.save();ctx.translate(x,y);ctx.rotate(a);
  if(r.t<r.t0)rayWarn(r);
  else{const w=rayW(r)*(1+.07*Math.sin(time*70));
   if(r.jet)for(const [c,k,l] of [['#9c2a16',1.25,1],['#ff6a1f',1,.94],['#ffc14a',.66,.8],['#ffffff',.34,.55]]){ctx.fillStyle=c;const h=w*k/2,q=r.len*l*(1+.04*Math.sin(time*60+k*9));ctx.beginPath();ctx.moveTo(0,-h*.7);ctx.bezierCurveTo(q*.3,-h*1.5,q*.75,-h*1.3,q,0);ctx.bezierCurveTo(q*.75,h*1.3,q*.3,h*1.5,0,h*.7);ctx.fill()}
   else for(const [c,k] of [['#5c101c',1.35],['#ff3a3a',1.05],['#ffb08a',.66],['#ffffff',.36]]){ctx.fillStyle=c;disc(0,0,w*k*.72);ctx.fillRect(0,-w*k/2,r.len,w*k)}}
  ctx.restore()}ctx.globalAlpha=1}

/* ---------- 그림 ---------- */
Object.assign(RIG,{
/* 요격기 */
fighter(p){flame(34,0,p.ly*.3,(34+p.charge*20)*(1+.2*Math.sin(p.t*38)),13,'#ff5a1f','#ffc14a');
 for(const s of [-1,1]){part(`M-2,${s*6} L22,${s*34} L42,${s*38} L30,${s*8}Z`,'#8a5a4a',`M14,${s*22} L30,${s*46} L52,${s*40} L34,${s*10}Z`,'#5c3830');part(`M-30,${s*30} L26,${s*28} L26,${s*34} L-30,${s*33}Z`,STEEL2)}
 part('M-46,1 C-28,-12 6,-16 34,-9 L36,9 C10,15 -28,12 -46,1Z','#b9b0a8','M-60,3 L50,2 L50,30 L-60,30Z','#7d7470','M-26,-7 C-10,-13 10,-13 26,-9 C8,-10 -8,-8 -20,-5Z','#f0e8dc');
 mark(poly([[-24,-6],[-8,-9],[2,-3],[-16,-1]]),p.charge>.05?'#ffe98a':'#ff4a4a');line('M14,-12 L16,10',RUST,4);cracks(p.hp,['M4,-10 L-2,0 L8,8'])},
/* 추적 미사일 */
misl(p){flame(22,0,0,(30+6*Math.sin(p.t*50)),11,'#ff5a1f','#ffc14a');for(const s of [-1,1])part(`M10,${s*4} L24,${s*14} L26,${s*4}Z`,RUST);part('M-24,0 C-18,-8 -8,-8 20,-7 L20,7 C-8,8 -18,8 -24,0Z','#d8d2c8','M-30,2 L30,2 L30,20 L-30,20Z','#8f8980');mark('M-24,0 C-20,-6 -14,-7 -10,-7.4 L-10,7.4 C-14,7 -20,6 -24,0Z',Math.sin(p.t*24)>0?'#ffb02e':'#ff4a4a')},
/* 순양함 */
frig(p){for(const s of [-1,1])flame(92,s*14,p.ly*.1,(52+8*Math.sin(p.t*31+s))*p.flame,20,'#ff5a1f','#ffc14a');
 part('M20,-24 L36,-58 L60,-58 L74,-22Z','#6a626c','M40,-20 L58,-60 L90,-60 L80,-20Z','#433d47');line('M46,-58 L46,-78 M46,-70 L60,-70',HULLH,3);
 part('M-104,4 L-70,-18 L-20,-26 L84,-24 L96,-8 L96,14 L80,28 L-40,30Z',HULLH,'M-120,8 L110,6 L110,50 L-120,50Z',HULLC,'M-66,-16 L-20,-23 L80,-21 L80,-15 L-20,-16Z','#c2b6bd');
 for(const x of [-30,8,44])line(`M${x},-25 L${x+4},28`,HULLD,2.6);for(let i=0;i<5;i++)mark(poly([[-14+i*18,-6],[-4+i*18,-6],[-4+i*18,-1],[-14+i*18,-1]]),AMBER);
 part('M-104,4 L-66,2 L-52,30 L-40,30Z',BONE,'M-110,12 L-40,12 L-40,40 L-100,40Z',BONE2);
 const a=Math.atan2(p.aimy,p.aimx);for(const [x,y] of [[-24,-30],[14,34]])at(x,y,a,1,1,()=>{at(-p.fire*6,0,0,1,1,()=>part('M4,-4 L30,-3 L30,3 L4,4Z','#5b6780'));part(circ(0,0,10),STEEL2);mark(circ(0,0,4.5),p.charge>.05?'#ffe98a':'#ff4a4a')});
 core(-52,4,9,p);cracks(p.hp,['M30,-24 L22,-8 L34,4 L24,20','M66,-22 L58,-6 L70,8','M-10,28 L-4,14 L-16,4','M-70,-16 L-62,-4']);if(p.hp<.35)glow(40,-10,24+7*Math.sin(p.t*30),'#ff8a2a',.9)},
/* 광선 포대: 위로 쏜다. 배 밑에서는 뒤집혀 아래로 */
lasr(p){const o=p.charge;part('M-34,26 L-26,4 L26,4 L34,26Z','#6a626c','M-40,14 L40,14 L40,40 L-40,40Z','#433d47');
 for(const s of [-1,1])at(s*(12+o*4),4,s*(-.06-o*.2),s,1,()=>part('M-3,4 L-5,-30 L5,-44 L12,-24 L12,4Z',BONE,'M4,4 L4,-50 L20,-40 L20,4Z',BONE2));
 part(circ(0,-4,11),DARK);mark(circ(0,-4,7+o*2),o>.05?'#ffe98a':'#ff4a4a');if(o>0)glow(0,-26,34*o,'#ff5a3a');cracks(p.hp,['M-20,24 L-12,12 L-22,6','M18,24 L12,12'])},
/* 격납고 */
bay(p){const o=p.charge;part('M-50,26 L-44,-8 L44,-8 L50,26Z','#6a626c','M-60,12 L60,12 L60,40 L-60,40Z','#433d47','M-42,-6 L42,-6 L43,0 L-43,0Z',HULLH);mark(poly([[-34,-6],[34,-6],[36,14],[-36,14]]),'#160d12');if(o>0)glow(0,0,50*o,'#ff8a3a',.8);
 for(const s of [-1,1])at(s*o*24,0,0,s,1,()=>{part('M0,-12 L38,-12 L40,12 L0,12Z',RUST,'M-4,2 L50,2 L50,20 L-4,20Z','#552a1a');line('M8,-10 L20,10 M22,-10 L34,10',AMBER,3)});cracks(p.hp,['M-30,-10 L-20,4 L-30,14','M26,-10 L18,2 L30,10'])},
/* 엔진 분사구: 오른쪽으로 뿜는다 */
jet(p){const o=p.charge;part('M-46,-24 L0,-30 L34,-38 L34,38 L0,30 L-46,24Z','#6a626c','M-50,6 L50,8 L50,50 L-50,50Z','#433d47','M-40,-20 L0,-26 L32,-34 L32,-26 L0,-19 L-40,-14Z',HULLH);for(const x of [-26,-8,12])line(`M${x},-28 L${x},28`,HULLD,4);part(circ(34,0,10,36),DARK);mark(circ(35,0,6,28),p.t%2>0?'#ff7a2a':'#ff7a2a');mark(circ(36,0,3+o*3,16+o*8),'#ffe98a');if(o>0)glow(40,0,60*o,'#ff8a3a');cracks(p.hp,['M-20,-24 L-10,-8 L-22,4','M10,28 L4,12 L16,2'])},
/* 3스테이지 보스: 전함의 함교. 원점은 약점인 눈 */
citadel(p){const o=p.open||0,b=Math.sin(p.t*1.4);
 for(let i=0;i<3;i++)ribbon(210+i*34,-70+i*30,-.5+b*.05+i*.1,7,18,22-i*3,8,i%2?FLESH2:HULLC,null,(u,j)=>Math.sin(p.t*2-j*.5+i)*.3*u);
 line('M150,-140 L150,-196 M150,-180 L176,-190 M150,-168 L130,-176',HULLH,4);at(150,-196,0,Math.cos(p.t*1.7),1,()=>part('M-26,-6 C-10,4 10,4 26,-6 L18,6 L-18,6Z',HULLH));
 // 몸통
 part('M-44,104 L-54,46 L-30,24 L-34,-50 L-4,-110 L40,-146 L168,-146 L238,-86 L262,-70 L390,-62 L400,110Z',HULLC,'M-70,40 C80,64 240,40 420,10 L420,140 L-70,140Z',HULLD,'M-28,-48 L0,-104 L42,-138 L166,-138 L180,-126 L48,-126 L12,-96 L-14,-46Z',HULLH);
 for(const d of ['M40,-144 L52,-70 L46,100','M112,-144 L120,-60 L116,104','M190,-124 L196,100','M-30,-30 L240,-44'])line(d,HULLD,4);
 for(let r=0;r<3;r++)for(let i=0;i<5;i++)if(hash(r*7+i)>.3)mark(poly([[66+i*24,-112+r*26],[78+i*24,-112+r*26],[78+i*24,-105+r*26],[66+i*24,-105+r*26]]),AMBER);
 // 갈비뼈처럼 감싼 장갑
 for(const s of [-1,1])for(let i=0;i<4;i++)at(34+i*24,s*(30+i*3),s*(.2+i*.12+b*.02),1,s,()=>part('M-8,0 C-14,26 0,52 26,60 C12,40 8,20 10,0Z',BONE,'M2,0 C0,26 12,46 30,64 L40,40 L14,0Z',BONE2));
 line('M60,0 C110,20 150,-10 210,14',FLESH2,14);line('M60,0 C110,20 150,-10 210,14',FLESH,5);
 // 위아래 주포
 for(const [y,c] of [[-96,p.c1||0],[66,p.c2||0]]){at(-p.fire*8+c*4,y,0,1,1,()=>{part('M-112,-13 L-20,-17 L-20,17 L-112,13Z',STEEL2,'M-120,2 L0,2 L0,30 L-120,30Z','#434f5b');for(const x of [-92,-72,-52])line(`M${x},-13 L${x},13`,'#343e48',4);part('M-126,-18 L-108,-18 L-108,18 L-126,18Z',BONE)});part(circ(-8,y,25),HULLC,`M-40,${y+4} L30,${y+4} L30,${y+40} L-40,${y+40}Z`,HULLD);mark(circ(-10,y,9),c>0?'#ffe98a':'#ff5a3a');if(c>0)glow(-120,y,54*c,'#ff6a3a',.9)}
 // 눈
 part(circ(6,0,42,40),HULLD);mark(circ(2,0,33),'#1c0b12');at(-3,0,0,1,1,()=>core(0,0,24+b,p,'#ff5a3a'));if(o>.05||p.charge>0)glow(-6,0,(42+52*p.charge)*Math.max(o,.2),'#ff6a3a',.8);
 for(const s of [-1,1])at(22,0,s*o*.95,1,s,()=>{part('M22,2 C10,-44 -34,-44 -42,2Z','#7a4a3c','M30,4 C10,-22 -30,-24 -50,4 L-50,10 L30,10Z','#4a2a24','M-22,-22 C-12,-31 0,-30 8,-22 C-2,-25 -12,-23 -18,-15Z','#d08a6a');line('M-26,-14 L6,-34',AMBER,3)});
 cracks(p.hp,['M60,-140 L52,-110 L74,-90 L60,-60','M200,-110 L186,-80 L204,-56','M100,90 L112,60 L96,40','M-20,-60 L0,-44 L-8,-28','M150,20 L170,44 L156,70']);if(p.hp<.4)glow(120,-60,40+9*Math.sin(p.t*31),'#ff8a2a',.9);if(p.hp<.2)glow(200,40,36+9*Math.sin(p.t*27),'#ff8a2a',.9)}
});
Object.assign(KIND,{
 fighter:{name:'요격기',k:.8,r:23,hp:22,big:0,z:2.8,cols:['#b9b0a8','#8a5a4a',RUST]},
 misl:{name:'추적 미사일',k:.8,r:13,hp:9,big:0,z:3.4,cols:['#d8d2c8',RUST]},
 frig:{name:'순양함',k:.85,r:44,hp:330,big:1,z:1.6,cols:[HULLH,HULLC,BONE]},
 lasr:{name:'광선 포대',k:.85,r:25,hp:95,big:.5,z:2.6,cols:['#6a626c',BONE,'#433d47']},
 bay:{name:'격납고',k:.92,r:32,hp:150,big:.5,z:2.2,cols:['#6a626c',RUST,'#433d47']},
 jet:{name:'엔진 분사구',k:.92,r:33,hp:240,big:.5,z:2.2,cols:['#6a626c','#433d47',HULLH]},
 citadel:{name:'전함의 함교',k:.92,r:100,hp:2100,big:2,z:.86,cols:[HULLC,HULLD,BONE,FLESH2]}});
ENEMIES.push('fighter','misl','frig','lasr','bay','jet','citadel');
Object.assign(FIRE,{fighter:2.2,misl:99,frig:2.6,lasr:3.2,bay:99,jet:2.5,citadel:3});

/* ---------- 전함 몸체 ---------- */
const SLEN=2960;
const HT=[[0,0],[160,-52],[420,-88],[560,-94],[610,-148],[900,-148],[945,-94],[1424,-100],[1450,-200],[1486,-276],[1650,-276],[1730,-272],[1800,-250],[1895,-250],[1930,-194],[2060,-184],[2090,-108],[2600,-108],[2650,-150],[2900,-150],[2960,-70]];
const HB=[[0,0],[120,38],[400,92],[700,108],[745,160],[1000,160],[1040,108],[1500,114],[1560,184],[1960,184],[2020,118],[2500,118],[2560,164],[2880,164],[2960,74]];
const prof=(T,u)=>{for(let i=1;i<T.length;i++)if(u<=T[i][0]){const a=T[i-1],b=T[i];return lerp(a[1],b[1],(u-a[0])/(b[0]-a[0]))}return T[T.length-1][1]};
/* [거리, x, y]: 아래로 파고들기 → 엔진 뒤 → 갑판 위 → 함교 앞 */
const SKEY=[[4300,1190,92],[7650,-2270,92],[8150,-2540,92],[8760,-2560,520],[10750,-880,520],[10990,-770,520]];
const shipZ=()=>S/615;
/* [종류, 자리, 위(1)·아래(0), 값] */
const PARTS=[
 ['turret',320,0],['turret',500,0],['lasr',650,0],['turret',860,0],['bay',1130,0],['lasr',1310,0],['turret',1430,0],['turret',1660,0],['lasr',1770,0],['turret',1880,0],['bay',2130,0,{silo:1}],['turret',2290,0],['lasr',2420,0],['turret',2660,0],['turret',2790,0],
 ['turret',2790,1],['lasr',2690,1],['turret',2520,1],['bay',2390,1],['turret',2270,1],['bay',2150,1,{silo:1}],['turret',1980,1],['lasr',1238,1],['bay',1150,1,{silo:1}],['turret',1000,1]];
function shipMove(){const s=MS.ship,z=shipZ(),d=MS.d;let i=0;while(i<SKEY.length-2&&d>SKEY[i+1][0])i++;const a=SKEY[i],b=SKEY[i+1],t=clamp((d-a[0])/(b[0]-a[0]),0,1);s.z=z;s.x=lerp(a[1],b[1],t)*z+(s.sx||0);s.y=lerp(a[2],b[2],t*t*(3-2*t))*z+(s.sy||0)+Math.sin(time*.7)*2}
const shipAt=(e)=>{const s=MS.ship;if(!s){e.dead=true;return 0}e.x=s.x+e.u*s.z;e.y=s.y+e.v*s.z+(e.top?-1:1)*21*size(e);return 0};
const jetAt=e=>{const s=MS.ship;if(!s){e.dead=true;return 0}e.x=s.x+e.u*s.z;e.y=s.y+e.v*s.z;return 0};
const bayAt=(e,dt)=>{shipAt(e);bayGo(e,dt);return 0};
/* 격납고: 문을 열고 요격기나 미사일을 내보낸다 */
function bayGo(e,dt){e.nofire=true;const see=e.x>L*.1&&e.x<L-20;e.gen=(e.gen??1.2)-dt*(see?DF().w:0);e.pose.charge=see?clamp(1-Math.min(e.gen,2.1-e.gen>0?2.1-e.gen:0)/.6,0,1):0;if(e.gen>0||!see)return;e.gen=2.1;if(e.n++>=6)return;const d=e.flipY?1:-1;
 if(e.silo)for(const q of [-1,1])enemies.push(mkEnemy('misl',e.x+q*12,e.y+d*16,{h:d*Math.PI/2+q*.35,path:mislPath}));else enemies.push(mkEnemy('fighter',e.x,e.y+d*14,{path:launchPath,vy:d,wait:1.3}));Snd.play('roll',.6)}
function shipStart(){MS.ship={x:0,y:0,z:1,burn:[],t:0,parts:[],hint:0};shipMove();const s=MS.ship;
 for(const [id,u,top,o] of PARTS){const v=prof(top?HT:HB,u),e=mkEnemy(id,0,0,{ship:true,u,v,top:!!top,flipY:!top,path:id==='bay'?bayAt:shipAt,...o});shipAt(e);s.parts.push(e)}
 for(const v of [-86,2,90]){const e=mkEnemy('jet',0,0,{ship:true,u:SLEN+18,v,path:jetAt,wait:1.2+(v+86)*.011});jetAt(e);s.parts.push(e)}
 enemies.push(...s.parts)}
const inHull=(x,y,pad=0)=>{const s=MS.ship;if(!s||s.out)return 0;const u=(x-s.x)/s.z;if(u<0||u>SLEN)return 0;const a=s.y+prof(HT,u)*s.z+pad,b=s.y+prof(HB,u)*s.z-pad;return y>a&&y<b?(y-a<b-y?-1:1):0};
function shipTick(dt){
 const s=MS.ship;if(!s)return;s.t+=dt;shipMove();
 for(const e of s.parts)if(e.dead&&!e.burnt){e.burnt=true;if(e.hp<=0){s.burn.push([e.u,e.v,rand(0,9)]);ST.score+=0}}
 for(const [u,v] of s.burn)if(Math.random()<dt*5){const x=s.x+u*s.z;if(x>-40&&x<L+40)smoke(x+rand(-8,8),s.y+v*s.z,1,30)}
 if(s.dead){// 함교를 잃은 전함이 폭발하며 가라앉는다
  s.dead+=dt;s.sy=(s.sy||0)+dt*(20+70*s.dead);s.next=(s.next||0)-dt;if(s.next<=0&&s.dead<4.2){s.next=.13;const x=rand(40,L-40),u=(x-s.x)/s.z;if(u>0&&u<SLEN){const y=s.y+lerp(prof(HT,u),prof(HB,u),Math.random()*.7)*s.z;boom(x,y,rand(70,170));debris(x,y,3,360,[HULLC,HULLD,RUST],11);jolt(P.shakeBig*.3);Snd.play('kill',.6)}}return}
 if(MS.state!=='play')return;
 const say1=(n,d,t)=>{if(s.hint<n&&MS.d>d&&MS.d<d+320){s.hint=n;say(t,'#ffc83d',2.4)}};
 const v=G.vert;say1(1,7400,v?'엔진 뒤로! 화면 위 끝까지 올라가라':'엔진 뒤로! 오른쪽 끝까지 나가라');say1(2,7900,v?'전함이 내려온다! 왼쪽으로 돌아라':'전함이 내려온다! 위로 돌아라');say1(3,9300,v?'함교를 넘어 아래로!':'함교를 넘어 왼쪽으로!')}
/* 전함을 도는 길 안내: 갈 곳에는 노란 화살표, 전함이 덮칠 곳에는 붉은 빗금. 화면 좌표로 그린다 */
function shipGuide(w,h){
 const s=MS.ship,p=player;if(!s||s.out||s.dead||MS.state!=='play'||MS.back>0||!p||p.dying)return;const d=MS.d,v=G.vert,Z=fieldZ,at2=(x,y)=>v?[y*Z,(L-x)*Z]:[x*Z,y*Z],tail=s.x+SLEN*s.z;
 const row=(x0,y0,x1,y1)=>{const [ax,ay]=at2(x0,y0),[bx,by]=at2(x1,y1),g=Math.atan2(by-ay,bx-ax);for(let i=0;i<4;i++){const u=i/3,al=.6+.4*Math.max(0,Math.sin(time*7-i*1.1));ctx.save();ctx.translate(lerp(ax,bx,u),lerp(ay,by,u));ctx.rotate(g);ctx.lineCap='round';ctx.lineJoin='round';for(const [c,q] of [[INK,13],['#ffc83d',7]]){ctx.globalAlpha=al;ctx.strokeStyle=c;ctx.lineWidth=q;ctx.beginPath();ctx.moveTo(-8,-15);ctx.lineTo(8,0);ctx.lineTo(-8,15);ctx.stroke()}ctx.restore()}};
 if(d>7850&&d<8760&&tail>0){// 전함이 내려올 자리
  const y0=s.y+HB[HB.length-1][1]*s.z,[ax,ay]=at2(0,y0),[bx,by]=at2(tail,S),X=Math.min(ax,bx),Y=Math.min(ay,by),W=Math.abs(bx-ax),H=Math.abs(by-ay),k=seg(d,7850,7950)*(1-seg(d,8600,8760));
  ctx.save();ctx.beginPath();ctx.rect(X,Y,W,H);ctx.clip();ctx.globalAlpha=k*(.1+.05*Math.sin(time*9));ctx.fillStyle='#ff3a2a';ctx.fillRect(X,Y,W,H);ctx.globalAlpha=k*.3;ctx.strokeStyle='#ff5a4a';ctx.lineWidth=7;ctx.beginPath();for(let q=-H-((time*30)%36);q<W+36;q+=36){ctx.moveTo(X+q,Y+H);ctx.lineTo(X+q+H,Y)}ctx.stroke();ctx.restore()}
 if(d>7350&&d<8250&&p.x<L*.74)row(L*.5,S*.86,L*.8,S*.86);
 if(d>7900&&d<8760&&p.x>L*.62&&p.y>S*.34)row(L*.88,S*.72,L*.88,S*.3);
 if(d>9350&&d<10700){const b=s.x+1480*s.z;if(p.x>Math.max(L*.3,b-60))row(L*.62,S*.12,L*.3,S*.12)}
 ctx.globalAlpha=1}
/* 전함에 부딪혔을 때. 벽 규칙을 그대로 따른다 */
function hullCheck(p,dt){
 const s=MS.ship;if(!s||s.out||p.dying)return;const m=size(p),r=15*m,u=(p.x-s.x)/s.z;if(u<0||u>SLEN)return;
 const a=s.y+prof(HT,u)*s.z-r,b=s.y+prof(HB,u)*s.z+r;if(p.y<=a||p.y>=b)return;
 let side=p.y-a<b-p.y?-1:1;if(side<0&&a<26*m)side=1;else if(side>0&&b>S-26*m)side=-1;const Y=side<0?a:b;
 if(u>SLEN-30)p.x=s.x+(SLEN+4)*s.z;else p.y=clamp(Y,26*m,S-26*m);
 if(Math.random()<dt*45)sparks(p.x+rand(-20,20),p.y-side*14,1.5,210,'#ffc06a',Math.PI,1.6);
 crash(p,side,dt)}
/* 단단한 것에 부딪혔을 때. 벽 규칙을 따른다 */
function crash(p,side,dt){
 const w=wallNow();if(w==='safe'||G.auto||(P.wallInv&&invul(p)))return;
 if(w==='kill'){star(p.x,p.y,90,{life:.15});killPlayer();return}
 if((p.wcd||0)>time)return;p.wcd=time+.25;p.bv=side*P.wallBounce*.6;poke(p,-3);jolt(3);Snd.play('hitbig');if(w==='hurt')takeHit({dmg:1})}
const clipHull=(P0,T)=>{T.forEach(([u,v],i)=>i||P0.started?P0.lineTo(u,v):(P0.moveTo(u,v),P0.started=1))};
const hullPath=(()=>{const q=new Path2D();clipHull(q,HT);[...HB].reverse().forEach(([u,v])=>q.lineTo(u,v));q.closePath();return q})();
const edgeOf=T=>{const q=new Path2D();T.forEach(([u,v],i)=>i?q.lineTo(u,v):q.moveTo(u,v));return q},HTP=edgeOf(HT),HBP=edgeOf(HB);
/* 선체는 무거워서 480칸씩 한 번만 그려 두고 붙인다. 화면 크기나 밝기가 바뀌면 다시 그린다 */
const TW=480,TT=-390,TH=600;let tileKey='',tilesOf=[];
function hullArt(c,u0,u1){
 const C=q=>shade(q,P.bgLight);c.lineJoin='round';
 c.strokeStyle=INK;c.lineWidth=12;c.stroke(hullPath);c.fillStyle=C(HULLC);c.fill(hullPath);
 c.save();c.clip(hullPath);
 c.fillStyle=C(HULLD);c.fillRect(u0,20,u1-u0,260);
 c.strokeStyle=C(HULLH);c.lineWidth=16;c.stroke(HTP);c.strokeStyle=C('#231f28');c.lineWidth=22;c.stroke(HBP);
 // 외판, 창문, 배관
 for(let i=Math.floor(u0/88);i<=u1/88;i++){const u=i*88,t=prof(HT,u),q=prof(HB,u);c.fillStyle=C(HULLD);c.fillRect(u,t,4,20-t);c.fillStyle=C('#1f1b24');c.fillRect(u,20,5,q);
  if(hash(i)>.35){c.fillStyle=C('#4a444d');c.fillRect(u+14,-58,60,30);c.fillStyle=C(HULLH);c.fillRect(u+14,-58,60,3)}
  for(let k=0;k<5;k++)if(hash(i*7+k)>.45){c.fillStyle=C(AMBER);c.fillRect(u+16+k*13,-14,7,5)}
  if(hash(i+3)>.5){c.fillStyle=C('#4a424b');c.fillRect(u+12,52,66,24);c.fillStyle=C(RUST);for(let k=0;k<4;k++)c.fillRect(u+18+k*15,56,7,16)}
  if(hash(i+8)>.7){c.fillStyle=C(RUST);c.beginPath();c.moveTo(u+20,t+18);c.lineTo(u+66,t+18);c.lineTo(u+56,t+30);c.lineTo(u+10,t+30);c.fill()}}
 for(const [cc,w] of [['#211a22',18],[FLESH2,11],[FLESH,3.5]]){c.strokeStyle=C(cc);c.lineWidth=w;c.beginPath();for(let u=Math.floor(u0/40)*40;u<=u1;u+=40){const v=26+Math.sin(u*.011)*13;c.lineTo(u,v)}c.stroke()}
 c.restore();
 // 뱃머리 갈비뼈, 배 이름
 c.lineWidth=3;c.strokeStyle=INK;for(let i=0;i<5;i++){const u=60+i*62;if(u<u0||u>u1)continue;c.fillStyle=C(BONE);c.beginPath();c.moveTo(u,prof(HT,u)-4);c.quadraticCurveTo(u-34,6,u-4,prof(HB,u)+16);c.quadraticCurveTo(u-12,6,u+22,prof(HT,u+22)-2);c.closePath();c.stroke();c.fill()}
 if(1220>u0-200&&1220<u1+200){c.save();c.translate(1220,-34);c.fillStyle=C(HULLH);c.font='900 50px system-ui';c.textAlign='center';c.fillText('No.03',0,0);c.restore()}
}
/* 받은 그림으로 그린 선체. 윤곽(부딪히는 자리)은 그대로 두고 겉만 입힌다 */
function hullPic(c,u0,u1,im){
 const dim=clamp(P.bgLight/.85,.35,1.05);c.lineJoin='round';c.imageSmoothingQuality='high';c.strokeStyle=INK;c.lineWidth=9;c.stroke(hullPath);
 c.save();c.clip(hullPath);const H=490,W=im.width*H/im.height,y=-292;for(let k=Math.floor(u0/W);k*W<u1;k++)c.drawImage(im,k*W,y,W+1,H);
 // 위는 빛을 받고 아래로 갈수록 어둡다
 const sh=c.createLinearGradient(0,-150,0,185);sh.addColorStop(0,'rgba(20,12,16,0)');sh.addColorStop(.45,'rgba(20,12,16,.12)');sh.addColorStop(1,'rgba(14,8,12,.62)');c.fillStyle=sh;c.fillRect(u0,-300,u1-u0,500);
 for(const [u,v,k] of [[1120,-20,.36],[2330,10,.4]])if(u>u0-120&&u<u1+120){c.save();c.translate(u,v);bit('huHole',k,k,c);c.restore()}
 if(u0<620){c.save();c.translate(470,2);bit('huRib',.46,.5,c);c.restore()}
 c.restore();
 // 갑판 난간과 배 밑 장갑: 편평한 곳에만 이어 붙인다
 const strip=(T,id,k,top)=>{const B=BIT[id];for(let i=1;i<T.length;i++){const [a,p]=T[i-1],[d,q]=T[i],len=Math.hypot(d-a,q-p),g=Math.atan2(q-p,d-a);if(d-a<90||Math.abs(g)>.3||d<u0||a>u1||a<300)continue;
   c.save();c.translate(a,p);c.rotate(g);c.beginPath();c.rect(0,top?-90:-24,len,180);c.clip();for(let x=0;x<len;x+=B.w*k-1){c.save();c.translate(x,0);bit(id,k,k,c);c.restore()}c.restore()}};
 strip(HB,'huKeel',.36,false);strip(HT,'huRail',.34,true);
 // 가파른 곳의 모서리
 c.lineWidth=2.5;c.strokeStyle='rgba(190,160,150,.38)';c.stroke(HTP);c.strokeStyle='rgba(0,0,0,.45)';c.lineWidth=5;c.stroke(HBP);
 if(u0<460){c.save();c.translate(-6,2);bit('huProw',.62,.62,c);c.restore()}
 if(dim<1){c.globalCompositeOperation='source-atop';c.fillStyle=`rgba(8,5,8,${1-dim})`;c.fillRect(u0,TT,u1-u0,TH);c.globalCompositeOperation='source-over'}
}
const hullIm=()=>bgArt('hull')&&BIT.huProw?SBG.hull:null;
function hullTile(i,q){let t=tilesOf[i];if(t)return t;t=tilesOf[i]=document.createElement('canvas');t.width=Math.ceil((TW+2)*q);t.height=Math.ceil(TH*q);const c=t.getContext('2d');c.scale(q,q);c.translate(-i*TW,-TT);{const im=hullIm();if(im)hullPic(c,i*TW-130,i*TW+TW+130,im);else hullArt(c,i*TW-130,i*TW+TW+130)}return t}
function drawShip(){
 const s=MS.ship;if(!s||s.out)return;const b=P.bgLight,C=c=>shade(c,b),u0=Math.max(0,-s.x/s.z-120),u1=Math.min(SLEN,(L-s.x)/s.z+120);
 ctx.save();ctx.translate(s.x,s.y);ctx.scale(s.z,s.z);ctx.lineJoin='round';
 // 갑판 위 구조물
 if(hullIm())for(const [id,u,k] of [['huAnt2',700,.4],['huAnt',830,.27],['huTower',1230,.3],['huAnt2',2220,.36],['huTower',2420,.32],['huAnt',2860,.28]]){if(u<u0-80||u>u1+80)continue;ctx.save();ctx.translate(u,prof(HT,u)+8);bit(id,k);ctx.restore()}
 else{ctx.strokeStyle=C(HULLC);ctx.lineWidth=5;for(const [u,h] of [[700,70],[830,46],[1020,40],[2220,64],[2460,50],[2860,70]])if(u>u0&&u<u1){const v=prof(HT,u);ctx.beginPath();ctx.moveTo(u,v+4);ctx.lineTo(u,v-h);ctx.moveTo(u-12,v-h*.6);ctx.lineTo(u+12,v-h*.6);ctx.stroke();ctx.fillStyle=Math.sin(time*4+u)>0?'#ff5a3a':'#5c1f1a';disc(u,v-h,4)}}
 const q=Math.min(2.5,Math.ceil(cv.width/(G.vert?SH:LW)*fieldZ*s.z*10)/10),art=hullIm(),key=q+'|'+b+(art?'a':'');if(key!==tileKey){tileKey=key;tilesOf=[]}
 for(let i=Math.max(0,Math.floor((u0+100)/TW));i*TW<u1+20;i++){const t=hullTile(i,q);ctx.drawImage(t,i*TW,TT,t.width/q,t.height/q)}
 // 부서진 자리
 for(const [u,v,q] of s.burn){if(u<u0||u>u1)continue;if(hullIm()){ctx.save();ctx.translate(u,v);bit('huHole',.19);ctx.restore();ctx.globalAlpha=.55+.3*Math.sin(time*9+q);ctx.fillStyle='#ff6a2a';disc(u,v,9);ctx.fillStyle='#ffc14a';disc(u,v,4);ctx.globalAlpha=1;continue}ctx.fillStyle='#140f12';disc(u,v,25);ctx.fillStyle=Math.sin(time*9+q)>0?'#ff6a2a':'#c43a1a';disc(u,v,11);ctx.fillStyle='#ffc14a';disc(u,v,5)}
 ctx.restore();
 // 보스가 깨어나기 전의 함교
 if(!s.awake&&u1>1300&&u0<1960){const q=s.pose||(s.pose=POSE());q.t=time;ctx.save();ctx.translate(s.x+1480*s.z,s.y-205*s.z);drawRig(ctx,'citadel',q,s.z,{});ctx.restore()}}

/* ---------- 움직임 ---------- */
const mislPath=(e,dt)=>{e.nofire=true;e.h??=Math.PI;const p=player;if(p&&!p.dying&&e.age>.35&&e.age<3.6){const a=Math.atan2(p.y-e.y,p.x-e.x),d=Math.atan2(Math.sin(a-e.h),Math.cos(a-e.h));e.h+=clamp(d,-1.7*dt,1.7*dt)}const v=(170+Math.min(170,e.age*110))*DF().v;e.x+=Math.cos(e.h)*v*dt;e.y+=Math.sin(e.h)*v*dt;e.rot=e.h-Math.PI;if(Math.random()<dt*22)add({k:'smoke',x:e.x-Math.cos(e.h)*20,y:e.y-Math.sin(e.h)*20,s:8,life:.35});
 if(e.age>7||e.x<-60||e.x>L+90||e.y<-60||e.y>S+60)e.dead=true;else if(e.age>.8&&inHull(e.x,e.y,8)){finish(e)}return 0};
/* 요격기: 빠르게 들어와 멈칫했다가 위아래로 빠진다 */
const fighterPath=(e,dt)=>{e.y0??=e.y;e.go??=er(e,2.4,3.4);if(e.age<e.go){e.x+=(L*(e.at??.66)-e.x)*Math.min(1,dt*2);const y=e.y0+Math.sin(e.age*2.4)*26,m=(y-e.y)/dt/120;e.y=y;return m}const u=e.age-e.go,s=e.y0<S/2?-1:1;e.x-=dt*(120+u*520);e.y+=s*dt*(30+u*130);return s*.9};
const launchPath=(e,dt)=>{const u=Math.min(1,e.age/.9);e.x-=dt*(20+150*u);let y=e.y+e.vy*dt*150*(1-u)*1.6;if(e.age>.9&&player)y+=clamp(player.y-e.y,-60*dt,60*dt);if(inHull(e.x,y,-26))y=e.y+e.vy*90*dt;const m=(y-e.y)/dt/140;e.y=clamp(y,24,S-24);return m};
const frigPath=(e,dt)=>{const go=e.age>(e.stayT??11);if(!go)e.x+=(L*(e.at??.75)-e.x)*Math.min(1,dt*1.1);else e.x-=dt*Math.min(260,(e.age-(e.stayT??11))*150);const y=e.by+Math.sin(e.age*.9)*S*.07,m=(y-e.y)/dt/110;e.y=y;return m};
/* 중간 보스: 강습 순양함. 광선을 쏘는 동안에는 거의 멈춘다 */
const cruiserPath=(e,dt)=>{e.x+=(L*.76-e.x)*Math.min(1,dt*1.1);e.yt=(e.yt||0)+dt*(rays.some(r=>r.src===e)?.12:1);const y=S/2+Math.sin(e.yt*.85)*S*.27,m=(y-e.y)/dt/160;e.y=y;return m};
const mkCruiser=()=>{const h=1700*P.midHp*DF().boss;return mkEnemy('frig',L+170,S/2,{mid:true,name:'강습 순양함',scale:1.9,hp:h,max:h,base:1700,path:cruiserPath,wait:2.2})};
/* 위에서 내려오는 보급: 함교가 오른쪽을 막고 있을 때 쓴다 */
const giftPath=(e,dt)=>{e.x-=dt*(e.age<6?24:150);const y=lerp(-50,e.by,outCubic(e.age/1.4))+Math.sin(e.age*1.7)*18,m=(y-e.y)/dt/150;e.y=y;return m};
const standPath=(e,dt)=>{if(e.x>L*.68)e.x-=dt*120;e.y=floorY(e.x)-24;if(e.id==='bay')bayGo(e,dt);return 0};
Object.assign(SELF,{fighter:fighterPath,misl:mislPath,frig:frigPath,lasr:standPath,bay:standPath,jet:(e,dt)=>{e.flipX=true;if(e.x>L*.8)e.x-=dt*120;return 0}});
/* attack()에서 부른다 */
function attack3(e,a,n,fan,mx,my){
 const z=zz(e);
 if(e.id==='fighter')fan(e.x-22,e.y,n(2),.12,205);
 if(e.id==='lasr')addRay(e,{oy:(e.flipY?1:-1)*20*z,a:e.flipY?Math.PI/2:-Math.PI/2,w:24,t0:.7,dur:.65});
 if(e.id==='jet')addRay(e,{ox:(e.flipX?-1:1)*40*z,a:e.flipX?Math.PI:0,w:62,t0:.6,dur:1.1,len:330*S/615,jet:true});
 if(e.id==='citadel')addRay(e,{ox:citCan(1)[0]*z,oy:citCan(1)[1]*z,w:36,t0:.8,dur:.9});
 if(e.id!=='frig')return;
 if(!e.mid){fan(e.x-26*z,e.y-30*z,n(3),.16,190);if(e.n++%2===1)enemies.push(mkEnemy('misl',e.x+20,e.y-34*z,{h:-Math.PI*.6,path:mislPath}));return}
 const m=e.n++%3;
 if(m===0)for(const [x,y] of [[-24,-30],[14,34],[-52,4]])fan(e.x+x*z,e.y+y*z,n(3),.17,185);
 else if(m===1){for(let i=0;i<4;i++)enemies.push(mkEnemy('misl',e.x+30,e.y+(i<2?-1:1)*30*z,{h:(i<2?-1:1)*(Math.PI*.55+(i%2)*.5),path:mislPath}));Snd.play('roll')}
 else addRay(e,{ox:-100*z,oy:4*z,w:40,t0:.95,dur:.9})}

/* ---------- 보스 ---------- */
const citaPose=(e,dt)=>{const p=e.pose;p.c1=Math.max(0,(p.c1||0)-dt*3);p.c2=Math.max(0,(p.c2||0)-dt*3);for(const r of rays)if(r.src===e&&r.can){const u=r.t<r.t0?r.t/r.t0:1;p['c'+r.can]=Math.max(p['c'+r.can],u)}};
const citaAct=(e,dt)=>{
 const p=e.pose,h=e.hp/e.max,ph=h>.67?0:h>.34?1:2,z=zz(e),s=MS.ship;if(s){e.x=s.x+1480*s.z;e.y=s.y-205*s.z}else{e.x+=(L*.66-e.x)*Math.min(1,dt*1.2);e.y=S/2;if(e.x>L*.9)return 0}
 e.ct=(e.ct||0)+dt;const u=e.ct,O=2.3,X=5.6,at0=(t,f)=>{if(u>=t&&u-dt<t)f()};
 p.open=clamp((p.open||0)+(u>O&&u<X?dt*2.6:-dt*3),0,1);p.charge=u>O-.5&&u<O+.25?seg(u,O-.5,O+.25):Math.max(0,p.charge-dt*4);
 const fan=(x,y,n,w,v,k)=>{const a=Math.atan2((player?.y??y)-y,(player?.x??0)-x);n=Math.max(1,Math.round(n*dens()));for(let i=0;i<n;i++)foe(x,y,a+(i-(n-1)/2)*w,v,k);star(x,y,50,{c:'#ffd38a'});p.fire=1;Snd.play('missile',.7)};
 const can=(k,t0)=>addRay(e,{can:k,ox:citCan(k)[0]*z,oy:citCan(k)[1]*z,w:38*z,t0,dur:.85});
 if(!G.peace){
  at0(.35,()=>{for(let i=0;i<2+ph;i++)enemies.push(mkEnemy('misl',e.x+(60+i*26)*z,e.y-140*z,{h:-Math.PI*(.45+i*.12),path:mislPath}));Snd.play('roll')});
  at0(.9,()=>{e.cn=(e.cn||0)+1;if(ph===0)can(e.cn%2?1:2,.85);else{can(1,.85);can(2,.85)}});
  at0(O+.45,()=>{const n=Math.max(6,Math.round((ph===2?16:13)*dens()));for(let i=0;i<n;i++)foe(e.x-20*z,e.y,Math.PI+(i-(n-1)/2)*.17,140);Snd.play('missile')});
  at0(O+1.1,()=>{if(ph<2)fan(e.x-20*z,e.y,ph?5:3,.16,195);else{const d=e.cn%2?1:-1;addRay(e,{ox:-14*z,a:Math.PI+d*.82,a1:Math.PI+d*.1,w:28*z,t0:.9,dur:1.2})}});
  at0(O+2.2,()=>{if(ph===1)fan(e.x-20*z,e.y,3,.3,160,'big');if(ph&&MS.on&&e.cn%2===0)DO.behind({y:.32,n:3})})}
 if(u>X+.7)e.ct=0;return 0};
const mkCitadel=()=>{const h=KIND.citadel.hp*P.bossHp*DF().boss,s=MS.ship;if(s){s.awake=true;shipMove()}const x=s?s.x+1480*s.z:L+200,y=s?s.y-205*s.z:S/2,e=mkEnemy('citadel',x,y,{boss:true,giant:true,name:KIND.citadel.name,nofire:true,hp:h,max:h,base:KIND.citadel.hp,path:citaAct});e.scale=S/615/(size(e)*KIND.citadel.k);
 if(s){for(let i=0;i<9;i++)boom(x+rand(-40,190),y+rand(-130,90),rand(60,120),{delay:i*.05});debris(x+60,y-40,26,520,[HULLC,HULLD,RUST],14);ring(x,y,620,{w:16,life:.6,c:'#ffb35a'});jolt(P.shakeBig);e.fl=.2;e.hv=true;Snd.play('killbig')}return e};

/* ---------- 구간 (거리 100이 1초) ---------- */
Object.assign(DO,{
 fighters:o=>later(o.n,o.gap??.12,i=>mkEnemy('fighter',X0()+Math.abs(i-(o.n-1)/2)*26,S*(o.y+(i-(o.n-1)/2)*(o.w??.1)),{path:fighterPath,at:(o.at??.66)+Math.abs(i-(o.n-1)/2)*.035,go:2.6+i*.12})),
 frig:o=>enemies.push(mkEnemy('frig',L+130,S*o.y,{path:frigPath,at:o.at})),
 misl:o=>later(o.n,o.gap??.4,i=>mkEnemy('misl',X0(),S*((o.y0??.15)+(o.dy??.7)*hash(i*5+MS.i)),{path:mislPath})),
 gift:o=>enemies.push(mkEnemy('carrier',L*(o.x??.5),-50,{path:giftPath,by:S*o.y,item:o.item,nofire:true})),
 ship(){if(!MS.ship)shipStart();say('거대 전함 접근','#ff7a6a',2.2);Snd.play('siren');jolt(P.shakeBig*.5)}
});
const ROUTE3=[
 // ① 호위 함대
 [50,'vee',{y:.35,n:5}],[160,'fighters',{y:.65,n:5}],[290,'swoop',{n:5}],[410,'stair',{y:.72,dir:-1,n:6}],[520,'misl',{n:4}],[640,'pod',{item:'red',y:.5}],[680,'cross',{n:8}],[800,'snake',{y:.7,n:8}],[850,'frig',{y:.35}],[1000,'wave',{y:.75,n:6}],[1110,'swoop',{n:6,low:1}],
 [1250,'pod',{item:'speed',y:.6}],[1290,'circle',{y:.4,n:7}],[1420,'fighters',{y:.5,n:7,w:.12}],[1550,'behind',{y:.6,n:4}],[1650,'misl',{n:6}],[1740,'vee',{y:.3,n:7}],[1800,'pod',{item:'blue',y:.4}],[1850,'stair',{y:.3,dir:1,n:7}],[1950,'frig',{y:.72}],[2050,'cross',{n:8}],
 [2150,'behind',{y:.3,n:5}],[2280,'snake',{y:.45,n:8}],[2400,'fighters',{y:.3,n:5}],[2460,'gunner',{y:.75}],[2530,'swoop',{n:7,low:1}],[2640,'circle',{y:.6,n:7}],[2700,'pod',{item:'missile',y:.5}],[2760,'vee',{y:.5,n:7}],[2850,'misl',{n:5}],[2950,'wave',{y:.3,n:6}],
 // ② 중간 보스
 [3200,'mid',{}],[3240,'check',{}],[3270,'pod',{item:'red',y:.5}],[3290,'stair',{y:.35,dir:1,n:7}],[3390,'cross',{n:8}],[3480,'fighters',{y:.5,n:5}],[3560,'pod',{item:'hp',y:.4}],[3590,'swoop',{n:6}],[3650,'pod',{item:'red',y:.6}],[3710,'circle',{y:.5,n:7}],[3800,'snake',{y:.7,n:8}],[3890,'vee',{y:.35,n:7}],
 [3970,'behind',{y:.4,n:5}],[4080,'wave',{y:.5,n:7}],[4180,'stair',{y:.75,dir:-1,n:7}],
 // ③ 전함 아래로: 배 밑 좁은 틈
 [4240,'check',{}],[4300,'ship',{}],[4420,'pod',{item:'red',y:.76}],[4480,'vee',{y:.82,n:5,s:20}],[4640,'stair',{y:.8,dir:0,n:6}],[4780,'vee',{y:.86,n:5,s:20}],[4900,'fighters',{y:.8,n:3,w:.08}],[5080,'vee',{y:.82,n:5,s:20}],[5300,'pod',{item:'blue',y:.78}],[5420,'stair',{y:.86,dir:0,n:6}],
 [5560,'vee',{y:.82,n:5,s:20}],[5700,'behind',{y:.8,n:4}],[5880,'stair',{y:.8,dir:0,n:6}],[6040,'vee',{y:.84,n:5,s:20}],[6200,'fighters',{y:.78,n:3,w:.08}],[6380,'stair',{y:.86,dir:0,n:6}],[6600,'pod',{item:'bit',y:.78}],[6680,'vee',{y:.82,n:5,s:20}],[6850,'stair',{y:.82,dir:0,n:6}],[7000,'misl',{n:3,gap:.8}],
 // ④ 엔진을 돌아 갑판 위로
 [8700,'check',{}],[8800,'pod',{item:'red',y:.3}],[8910,'vee',{y:.26,n:5,s:20}],[9050,'fighters',{y:.28,n:5}],[9170,'stair',{y:.22,dir:0,n:6}],[9300,'pod',{item:'red',y:.3}],[9340,'vee',{y:.24,n:5,s:20}],[9450,'pod',{item:'hp',y:.2}],[9490,'stair',{y:.18,dir:0,n:6}],[9600,'behind',{y:.2,n:4}],
 [9720,'vee',{y:.2,n:5,s:20}],[9750,'pod',{item:'missile',y:.2}],[9850,'fighters',{y:.2,n:3}],[9980,'stair',{y:.16,dir:0,n:6}],[10050,'gift',{item:'yellow',y:.17,x:.6}],[10150,'vee',{y:.17,n:5,s:16}],[10300,'misl',{n:4,gap:.6,y0:.04,dy:.16}],[10480,'swoop',{n:5,x:.8,h:.2}],
 // ⑤ 함교: 앞은 막혔고 위에서 내려온다
 [10700,'check',{}],[10760,'gift',{item:'red',y:.3}],[10820,'swoop',{n:5,x:.62,h:.26}],[10950,'fighters',{y:.13,n:5,w:.045,at:.56}],[11060,'swoop',{n:6,x:.55,h:.26}],[11100,'gift',{item:'blue',y:.34}],[11200,'swoop',{n:6,x:.64,h:.26}],[11250,'gift',{item:'bit',y:.22}],
 [11600,'boss',{}]];
MISSIONS.push({ease:.25,route:ROUTE3,land:[[0,-16,-16],[99999,-16,-16]],rate:100,shipFrom:4290,title:'거대 전함',end:11600,marks:[3200,4300,11600],par:210,music:['stage3','boss3'],mid:mkCruiser,boss:mkCitadel,
 jumps:[['호위 순양함',850,1],['중간 보스',3200,2],['전함 아래',4300,2],['엔진',7200,2],['갑판 위',8750,2],['함교',11600,3]]});
