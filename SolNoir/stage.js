'use strict';
/* ---------- 스테이지: 배경 그림 + 스크롤·배율 값 ----------
   STAGE_KEYS에 있는 값은 스테이지마다 따로 저장된다. */
const STAGE_KEYS=['scroll','pace','bgFar','bgNear','camZoom','sizeAll','swarm','wall','bgLight','bossCam','bossScroll','foeSpd','shotSpd','foeDen','foeHp'];
/* 중간 보스와 보스 값(boss.js). 처음 값 */
const BOSSV={Hp:1,Def:0,Size:1,Den:1,Shot:1,Rate:1,Own:true,Pat:'',Sup:0,SupD:true,Mob:'none',MobN:4,MobT:7,Rage:false};
for(const s of 'mb')for(const k in BOSSV)STAGE_KEYS.push(s+k);
const STAGES=[
 {name:'1 생체 통로',kind:'tunnel',c:{a:'#0a1216',b:'#1d3036',z:'#0c1214',far:'#172529',near:'#203238',wall:'#2f4248',dk:'#1c2a2f',hi:'#42595d',spot:'#5c2a38',spot2:'#8f3f50',dust:'#4d6b68'},
  v:{scroll:225,pace:55,bgFar:.14,bgNear:.58,camZoom:.8,sizeAll:.8,swarm:1,wall:1.1,foeHp:.7,bgLight:.85,bossCam:.85,bossScroll:.5}},
 {name:'2 광활한 우주',kind:'space',c:{a:'#070b18',b:'#111d38',z:'#0a0f1e',far:'#1a2947',near:'#22345a',wall:'#2c3a52',dk:'#1a2336',hi:'#445878',spot:'#2c4a6e',spot2:'#5f9ac4',dust:'#8fa6c8'},
  v:{scroll:150,pace:150,bgFar:.08,bgNear:.3,camZoom:.6,sizeAll:1,swarm:2,wall:1.25,bgLight:1,bossCam:.85,bossScroll:.6}},
 {name:'3 거대 전함',kind:'fleet',c:{a:'#120f14',b:'#33262a',z:'#171115',far:'#2a2127',near:'#3a2e33',wall:'#4a4348',dk:'#29242a',hi:'#6e646a',spot:'#7a4a24',spot2:'#e8a03e',dust:'#8a6e62'},
  v:{scroll:75,pace:100,bgFar:.2,bgNear:.5,camZoom:.78,sizeAll:.9,swarm:1.4,foeDen:.7,wall:1.1,bgLight:.9,bossCam:.8,bossScroll:.4}},
 {name:'4 고속 협곡',kind:'canyon',c:{a:'#1b1420',b:'#5a3a38',z:'#2a1c20',far:'#3e2a30',near:'#4d3431',wall:'#5c4238',dk:'#38271f',hi:'#8a6550',spot:'#38271f',spot2:'#4a342a',dust:'#c49a78'},
  v:{scroll:260,pace:260,bgFar:.22,bgNear:.55,camZoom:.88,sizeAll:.9,swarm:1.2,wall:1.35,bgLight:.85,bossCam:.85,bossScroll:.8}},
 {name:'5 생체 핵',kind:'core',c:{a:'#04100f',b:'#0f3236',z:'#061418',far:'#0c262a',near:'#143a40',wall:'#362a56',dk:'#1c1532',hi:'#7a64a8',spot:'#6a4a8a',spot2:'#e8dcf0',dust:'#5fa8a4'},
  v:{scroll:32,pace:32,bgFar:.2,bgNear:.45,camZoom:1.15,sizeAll:1,swarm:.8,wall:1.45,bgLight:.85,bossCam:.75,bossScroll:.4}},
 // 히든 1은 지나온 거리에 따라 앞 스테이지의 배경으로 바뀐다(hidden.js의 MEMO)
 {name:'히든 1 되살아난 기억',get kind(){return memoOn()?MEMO[memoAt(MS.d)][1]:'space'},get c(){return STAGES[memoOn()?MEMO[memoAt(MS.d)][2]:1].c},
  v:{scroll:100,pace:100,bgFar:.2,bgNear:.45,camZoom:.82,sizeAll:.95,swarm:1,wall:1.25,bgLight:.9,bossCam:.88,bossScroll:.5}},
 {name:'히든 2 끝나지 않는 일식',kind:'eclipse',c:{a:'#0a0818',b:'#241a44',z:'#3a1c3a',far:'#241a44',near:'#3a2a5a',wall:'#362a56',dk:'#1c1532',hi:'#7a64a8',spot:'#6a4a8a',spot2:'#e8dcf0',dust:'#d8ccff'},
  v:{scroll:100,pace:100,bgFar:.2,bgNear:.5,camZoom:.8,sizeAll:.95,swarm:1,wall:1.25,bgLight:1,bossCam:.9,bossScroll:.5}}
];
/* 중간 보스전에는 가벼운 편대가 함께 나온다 */
/* [중간 보스, 보스]의 추가 패턴. 읽는 법은 gimmick.js의 "패턴 목록" */
/* [중간 보스, 보스]. 보스마다 주제가 다르다. 끝 숫자 2는 어려움부터, 3은 지옥만 (형식은 gimmick.js의 패턴 목록) */
const BOSSPAT=[
 // 장갑함: 보스 패턴을 약하게 미리 보여 준다 / 심연의 모체: 한 번에 하나씩, 체력이 줄면 같은 패턴이 거세진다(Rage)
 ['ray:2.8,pillar:2.8,wall:2.8:0:1,petal:2.8:0:2,core:2.8:0:3','ray:2.5,wall:2.5,pillar:2.5,volt:2.5:1:1,core:2.5:0:1,petal:2.5:0:2,zoneH:2.5:0:2,duel:2.5:0:3,cage:2.5:0:3'],
 // 여왕 오징어: 회전 / 별을 먹는 둥지: 빨아들이고 돌을 던진다
 ['spiral:2.2,homing:2.2,double:2.4,petal+homing:2.2:0:2,stop:2.2:1,pull:2.2:1:3','pull:2,petal:1.8,rush:2,double:1.8,petal+stream:1.8:0:2,core:2:1,zoneC:2:1,spiral+pillar:1.8:1:2,stop:1.8:2,squeeze:1.8:2,stop+aim:1.8:2:2,clock:2:2:3,rush+homing:1.8:2:2'],
 // 강습 순양함, 전함의 함교: 조준 사격과 미사일
 ['aim+stream:2,homing:2.2,split:2.2,ray+homing:2.2:0:2,pillar:2:1,rush+aim:2.2:1:3','homing+stream:2,pillar:1.8,ray+split:1.8,duel:2.2,shield:2.2:1,bounce+aim:1.8:1,zoneV:2.2:1,rush:1.8:1:2,core:2:2,squeeze+homing:1.8:2:2,zoneH:2:2:3'],
 // 협곡 장갑차, 삼위일체: 튕기고 돌진한다
 ['pillar:2,split+stream:2.2,rush:2.2,bounce:2.2:1,ray+pillar:2.2:1:2,rush+aim:2.2:1:3','bounce+homing:2,zoneV:2,rush:2,fan+pillar:1.8,volt:2,cage:2:1,petal+aim:1.8:1,tunnel:2:1,spiral+ray:1.8:1:2,duel:2:2,squeeze+stream:1.8:2,grid:2:2:3'],
 // 대동맥 벌레, 생체 핵: 퍼지는 탄과 보호막
 ['ring:2.8,stop:3,homing+aim:2.8:0:2,petal:3:1,split+pillar:3:1:3','petal:2,core:2.2,double+pillar:1.8,zoneC:2:1,volt:2:1,shield:2:1,cage:2:1,spiral+aim:1.8:1:2,stop+homing:1.8:2,zoneR:2:2,ring+ray:1.8:2:2,shadow:2:2:3'],
 // 히든 1: 지나온 보스들의 공격을 차례로 되살리고, 그림자가 쫓아온다
 ['homing+pillar:2,split:2,rush+stream:2,petal+aim:2,grid:2:1,double+homing:2:1:3','ray+fan:1.6,shadow+petal:1.8,wall:1.8,pull:1.8,rush+homing:1.6,volt:1.8,grid:1.8:1,shield+pillar:1.8:1,bounce+aim:1.6:1,tunnel:1.8:1,shadow+stop:1.8:1:3,duel:1.8:2,core+pillar:1.8:2,zoneC:1.8:2,squeeze+homing:1.6:2,clock:1.8:2:3'],
 // 히든 2: 하늘 전체를 쓴다. 시계 바늘과 바둑판
 ['stop+pillar:2,clock:2,rush+aim:2,wall:2,double+homing:1.8:1,shadow+ring:2:1:3','petal+homing:1.6,clock:1.8,rush+stream:1.6,grid:1.8,double+pillar:1.6,duel:1.8:1,zoneC:1.6:1,shadow+spiral:1.8:1,tunnel:1.8:1,cage:1.8:1,shield+rush:1.8:2,zoneR:1.6:2,stop+ray:1.6:2,core+aim:1.8:2,pull:1.8:2:3,shadow+petal:1.6:2:3']];
const MIDMOB=['vee','circle','cross','stair','wave','vee','circle'];
STAGES.forEach((s,i)=>{for(const r of 'mb')for(const k in BOSSV)s.v[r+k]=BOSSV[k];s.v.mMob=MIDMOB[i];s.v.bSup=24;s.v.mRage=s.v.bRage=i===0;s.v.bHp=[1,2.4,2,2.7,2.2,2.9,3][i];s.v.mHp=[2.5,2,2,2,1.1,1.6,1.6][i];[s.v.mPat,s.v.bPat]=BOSSPAT[i]});
for(const s of STAGES)s.v={foeSpd:1,shotSpd:1,foeDen:1,foeHp:1,...s.v};
let stage=0,stageSet=STAGES.map(s=>({...s.v}));
const stagePull=()=>{for(const k of STAGE_KEYS)stageSet[stage][k]=P[k]},stagePush=()=>{for(const k of STAGE_KEYS)P[k]=stageSet[stage][k]};
function setStage(i){stagePull();stage=i;stagePush()}

/* ---------- 카메라 배율: 화면에 담기는 세계의 넓이 자체가 바뀐다 ---------- */
let fieldZ=1,scv=0,sFar=0,sNear=0;
const bossOn=()=>!!(siren&&!siren.mid)||enemies.some(e=>e.boss);
function setField(z){fieldZ=clamp(z,.3,1.8);L=LW/fieldZ;S=SH/fieldZ}
function camera(dt){
 const b=battle(),k=1-Math.exp(-dt*3/Math.max(.05,P.camTime)),mo=siren?.mother||enemies.some(e=>e.id==='mother'||e.giant),t=b?P.camZoom*((bossOn()||MS.on&&MS.m.core&&enemies.some(e=>e.mid))&&!mo?P.bossCam:1):1;
 setField(!b||Math.abs(t-fieldZ)<.001?t:fieldZ+(t-fieldZ)*k);
 scv+=(P.scroll*(MS.on?MS.boost:1)*(MS.on&&!MS.n&&(mo||MS.hold==='end')?0:b&&bossOn()?P.bossScroll:1)-scv)*k;scroll+=scv*dt;sFar+=scv*P.bgFar*dt;sNear+=scv*P.bgNear*dt}
function stageReset(){setField(battle()?P.camZoom:1);scv=P.scroll}
/* 기체 크기 배율. 그림과 판정이 함께 바뀐다 */
const size=a=>!battle()?1:P.sizeAll*(isPl(a.id)||a.id==='pod'?P.sizePl:a.boss?P.sizeBoss*P.bSize:a.mid?P.sizeBoss*P.mSize:P.sizeEn);
const rad=e=>KIND[e.id].r*size(e);
/* 카메라가 멀어질 때 총알까지 너무 작아지지 않게 */
const bulletK=()=>P.bulletKeep&&fieldZ<1?fieldZ**-.6:1;

/* ---------- 배경 ---------- */
const mod=(a,b)=>((a%b)+b)%b,hash=i=>{const s=Math.sin(i*127.1+11.7)*43758.5453;return s-Math.floor(s)};
function sky(c,b){const q=ctx.createLinearGradient(0,0,0,S);q.addColorStop(0,shade(c.a,b));q.addColorStop(.5,shade(c.b,b));q.addColorStop(1,shade(c.z,b));ctx.fillStyle=q;ctx.fillRect(-90,-90,L+180,S+180)}
/* 되풀이되는 그림: 화면에 보이는 칸만 그린다 */
function tiles(off,gap,pad,f){const i0=Math.floor((off-pad)/gap),i1=Math.ceil((off+L+pad)/gap);for(let i=i0;i<=i1;i++)f(i*gap-off,i)}
const BG={
 tunnel(c,b){
  const im=bgArt('tunnel');if(im){const H=S+60,w=im.width*H/im.height;ctx.imageSmoothingQuality='high';tiles(sFar*1.5,w,60,X=>ctx.drawImage(im,X,-30,w+1,H));if(b<.85){ctx.fillStyle=`rgba(4,8,11,${1-b/.85})`;ctx.fillRect(-90,-90,L+180,S+180)}return}
  for(const [o,gap,col2,w,h] of [[sFar,150,c.far,20,40],[sNear,210,c.near,30,10]]){ctx.strokeStyle=shade(col2,b);ctx.lineCap='butt';
   tiles(o,gap,130,X=>{ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(X,-20);ctx.bezierCurveTo(X+90,h+60,X+90,S-h-60,X,S+20);ctx.stroke();ctx.lineWidth=w*.4;ctx.beginPath();for(const y of [S*.3,S*.5,S*.7]){ctx.moveTo(X+62,y);ctx.lineTo(X+gap+52,y+12)}ctx.stroke()})}},
 space(c,b){
  const im=bgArt('space');if(im){const H=S+60,w=im.width*H/im.height;ctx.imageSmoothingQuality='high';tiles(sFar*.9,w,60,X=>ctx.drawImage(im,X,-30,w+1,H));if(b<.85){ctx.fillStyle=`rgba(4,6,12,${1-b/.85})`;ctx.fillRect(-90,-90,L+180,S+180)}}
  ctx.fillStyle=shade(c.dust,b*.55);tiles(sFar*.5,64,10,(X,i)=>{for(let k=0;k<3;k++)ctx.fillRect(X+hash(i*3+k)*64,hash(i*7+k*3)*S,1.6,1.6)});
  // 큰 행성과 고리
  if(!im)tiles(sFar,2300,700,(X,i)=>{const r=230+hash(i)*70,x=X+900,y=S*(.3+hash(i+5)*.45);ctx.fillStyle=shade(c.near,b);disc(x,y,r);ctx.save();ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.clip();ctx.fillStyle=shade(c.far,b);disc(x+r*.35,y+r*.3,r*1.02);ctx.fillStyle=shade(c.hi,b*.75);for(const [dy,h] of [[-.5,.07],[-.3,.035],[-.12,.05]])ctx.fillRect(x-r,y+dy*r,r*2,r*h);ctx.restore();
   ctx.strokeStyle=shade(c.hi,b*.8);for(const [k,w] of [[1.5,9],[1.68,3.5]]){ctx.lineWidth=w;ctx.beginPath();ctx.ellipse(x,y,r*k,r*.27,-.22,-.35,Math.PI+.35);ctx.stroke()}});
  // 떠다니는 바위
  tiles(sNear,300,80,(X,i)=>{const r=10+hash(i)*30,y=hash(i+3)*S,x=X+hash(i+9)*200;if(im&&artOn('rock')){const q=SPIC.rock['r'+(((i%4)+4)%4)],k=r/36;ctx.save();ctx.translate(x,y);ctx.rotate(i+sNear*.0012*(i%2?1:-1));ctx.scale(k,k);ctx.globalAlpha=.5;ctx.drawImage(q.m[2].c,q.x,q.y,q.w,q.h);ctx.globalAlpha=.5;ctx.drawImage(sprTint(q.m[2],'#171433'),q.x,q.y,q.w,q.h);ctx.restore();return}for(const [col2,k,d] of [[c.near,1,0],[c.hi,.72,-.16]]){ctx.fillStyle=shade(col2,b*.8);ctx.beginPath();for(let j=0;j<7;j++){const a=j/7*TAU+i,q=r*k*(.75+hash(i*11+j)*.4);ctx.lineTo(x+d*r+Math.cos(a)*q,y+d*r+Math.sin(a)*q)}ctx.fill()}});
  ctx.fillStyle=shade(c.dust,b);const len=clamp(scv*.05,2,26);tiles(sNear*2.6,90,30,(X,i)=>ctx.fillRect(X+hash(i)*80,hash(i+1)*S,len,1.7))},
 fleet(c,b){
  const im=bgArt('fleet');if(im){// 녹슨 함대의 황혼. 가까운 구조물은 아래쪽에 어둡게 지나간다
   const H=S+60,w=im.width*H/im.height;ctx.imageSmoothingQuality='high';tiles(sFar*.8,w,60,X=>ctx.drawImage(im,X,-30,w+1,H));
   tiles(sNear*.9,560,420,(X,i)=>{const j=mod(i,7),k=[.62,.8,.86,.9,.9,.6,.7][j]*S/560,m=BIT['md'+j];if(!m)return;ctx.save();ctx.translate(X+280,S+26+hash(i+3)*24);ctx.globalAlpha=.85;bit('md'+j,k*(j!==3&&j!==4&&hash(i)>.5?-1:1),k);ctx.restore()});
   if(b<.85){ctx.fillStyle=`rgba(8,5,8,${1-b/.85})`;ctx.fillRect(-90,-90,L+180,S+180)}return}
  // 먼 함대 → 가까운 전함의 옆면
  tiles(sFar,620,320,(X,i)=>{const y=S*(.18+hash(i)*.22),k=.8+hash(i+2)*.6;ctx.fillStyle=shade(c.far,b*1.25);ctx.beginPath();for(const [x,z] of [[-250,0],[-190,-22],[40,-28],[70,-58],[130,-58],[150,-30],[230,-24],[250,16],[-170,24]])ctx.lineTo(X+300+x*k,y+z*k);ctx.fill();ctx.fillStyle=shade(c.spot,b);for(let j=0;j<9;j++)if(hash(i*9+j)>.35)ctx.fillRect(X+300+(-150+j*36)*k,y-6*k,7*k,3.4*k)});
  const y0=S*.56;ctx.fillStyle=shade(c.near,b);ctx.fillRect(-90,y0,L+180,S);
  tiles(sNear,240,120,(X,i)=>{const h=20+hash(i)*70;ctx.fillStyle=shade(c.near,b);ctx.fillRect(X,y0-h,130+hash(i+4)*80,h+2);if(hash(i+6)>.5){ctx.fillRect(X+50,y0-h-50,14,52);ctx.fillRect(X+34,y0-h-38,46,7)}ctx.fillStyle=shade(c.far,b*1.05);ctx.fillRect(X+18,y0+34,204,6);ctx.fillRect(X+18,y0+58,150,34);ctx.fillRect(X+232,y0,5,S);ctx.fillStyle=shade(c.spot2,b*.62);for(let j=0;j<6;j++)if(hash(i*5+j)>.4)ctx.fillRect(X+26+j*26,y0+12,11,5)})},
 canyon(c,b){
  const im=bgArt('canyon');if(im){// 붉은 해가 걸린 협곡. 빠른 느낌은 앞쪽 절벽 그림자와 먼지로 낸다
   const H=S+60,w=im.width*H/im.height;ctx.imageSmoothingQuality='high';tiles(sFar*.45,w,60,X=>ctx.drawImage(im,X,-30,w+1,H));
   ctx.fillStyle='#24131a';ctx.globalAlpha=.72;tiles(sNear,300,300,(X,i)=>{const h=S*(.1+hash(i)*.17);ctx.beginPath();for(const [x,y] of [[-.3,0],[-.16,.55],[-.06,.62],[.03,1],[.46,.96],[.55,.7],[.74,.64],[.95,.2],[1.25,0]])ctx.lineTo(X+x*300,S+40-y*h);ctx.fill()});ctx.globalAlpha=1;
   ctx.fillStyle=shade(c.dust,b*.75);const len=clamp(scv*.16,4,90);tiles(sNear*3,120,90,(X,i)=>ctx.fillRect(X+hash(i)*110,hash(i+1)*S,len,1.6));
   if(b<.85){ctx.fillStyle=`rgba(8,5,8,${1-b/.85})`;ctx.fillRect(-90,-90,L+180,S+180)}return}
  ctx.fillStyle=shade('#d08a5a',b*.75);disc(L*.72,S*.36,58);
  for(const [o,gap,col2,h0,h1] of [[sFar,170,c.far,.3,.5],[sNear,230,c.near,.16,.38]]){ctx.fillStyle=shade(col2,b);
   tiles(o,gap,gap,(X,i)=>{const h=S*(h0+hash(i)*(h1-h0));ctx.beginPath();for(const [x,y] of [[-.35,0],[-.2,.62],[-.05,.7],[.05,1],[.42,1],[.55,.74],[.7,.66],[.95,.2],[1.3,0]])ctx.lineTo(X+x*gap,S-y*h);ctx.fill();if(hash(i+8)>.45){const u=h*.6;ctx.beginPath();for(const [x,y] of [[0,0],[.12,.7],[.3,1],[.42,.6],[.62,0]])ctx.lineTo(X+x*gap,y*u-4);ctx.fill()}})}
  ctx.fillStyle=shade(c.dust,b*.7);const len=clamp(scv*.16,4,90);tiles(sNear*3,120,90,(X,i)=>ctx.fillRect(X+hash(i)*110,hash(i+1)*S,len,1.6))}
};
function background(){
 const b=P.bgLight;
 if(!battle()){ctx.fillStyle=shade('#1a2a33',b);ctx.fillRect(-L,-L,L*3,L*3);ctx.strokeStyle=shade('#263a45',b);ctx.lineWidth=1;const o=scroll%30;ctx.beginPath();for(let x=-300;x<L+300;x+=30){ctx.moveTo(x-o,-300);ctx.lineTo(x-o,S+300)}for(let y=-300;y<S+300;y+=30){ctx.moveTo(-300,y);ctx.lineTo(L+300,y)}ctx.stroke();return}
 const s=STAGES[stage],c=s.c;sky(c,b);BG[s.kind](c,b);
 if(s.kind==='tunnel'){ctx.fillStyle=shade(c.dust,b);tiles(sNear*2.2,28,10,(X,i)=>{const z=.5+hash(i)*.9;ctx.fillRect(X,S*(.15+hash(i+2)*.7)+Math.sin(time*.8+i)*8,2*z+1,1.6*z)})}}
/* 소행성 겉에 붙은 봉우리·잔해. 부딪히지 않는 배경이라 어둡고 낮게, 포대 자리는 비워 둔다 */
function rockDeco(top){
 if(!MS.on||!BIT.as0||!bgArt('spaceWall'))return;const gap=210/wK(),fn=top?ceilY:floorY,D1=wU(L+200);for(let i=Math.floor(wU(-200)/gap);i*gap<D1;i++){
  const u=i*gap+hash(i+(top?50:0))*90/wK(),x=wX(u);if(land(u,top?1:2)<60||MS.m.route.some(([d,k,o])=>k==='turret'&&!!o.top===top&&Math.abs(d+L+60-u)*wK()<130))continue;
  const y=fn(x),g=Math.atan2(fn(x+30)-fn(x-30),60);if(Math.abs(g)>.55)continue;const j=mod(i*5+(top?2:0),6),q=top&&j===2?1:j,k=[.17,.24,.2,.2,.21,.2][q];
  ctx.save();ctx.translate(x,y+(top?-9:9));ctx.rotate(g);ctx.scale(1,top?-1:1);bit('as'+q,hash(i+9)>.5?-k:k,k);ctx.restore()}}
function walls(){
 if(!battle()||P.wall<=0)return;
 const s0=STAGES[stage],c=s0.c,b=P.bgLight,kd=s0.kind,edge=(fn,d)=>{ctx.beginPath();for(let x=-40;x<=L+54;x+=14)ctx.lineTo(x,fn(x)+d)};
 for(const top of [true,false]){
  const fn=top?ceilY:floorY,end=top?-60:S+60,s=top?-1:1;if(kd==='space')rockDeco(top);edge(fn,0);ctx.lineTo(L+54,end);ctx.lineTo(-40,end);ctx.closePath();ctx.fillStyle=shade(c.wall,b);ctx.fill();ctx.save();ctx.clip();ctx.lineCap='round';
  const wim=bgArt(kd+'Wall');if(wim){const H=kd==='space'?430:300,w=wim.width*H/wim.height;tiles(scroll,w,60,X=>ctx.drawImage(wim,X,top?-60:S+60-H,w+1,H));
   ctx.fillStyle=`rgba(8,14,18,${clamp(.5-b*.45,0,.8)})`;ctx.fillRect(-40,-60,L+94,S+120);for(const [q,a] of [[26,.12],[15,.16],[7,.24]]){ctx.strokeStyle=`rgba(6,11,15,${a})`;ctx.lineWidth=q*2;edge(fn,0);ctx.stroke()}}
  else   tiles(scroll,72,40,(X,n)=>{const y=fn(X);
   if(kd==='tunnel'||kd==='core'){
    for(const [q,w,dx] of [[c.dk,9,0],[c.hi,4,5]]){ctx.strokeStyle=shade(q,b);ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(X+dx,y);ctx.quadraticCurveTo(X+20+dx,y+30*s,X-6+dx,y+110*s);ctx.stroke()}
    if(mod(n,3)===0){const yy=fn(X+38)+20*s;ctx.fillStyle=shade(c.spot,b);ctx.beginPath();ctx.ellipse(X+38,yy,20,12,0,0,TAU);ctx.fill();ctx.fillStyle=shade(c.spot2,b*(1+.2*Math.sin(time*2+n)));ctx.beginPath();ctx.ellipse(X+36,yy-2*s,12,6,0,0,TAU);ctx.fill()}
    else if(mod(n,3)===1){ctx.fillStyle=shade(c.dk,b);for(const k of [0,1,2])ctx.fillRect(X+30+k*9,fn(X+40)+14*s-(s<0?14:0),5,14)}}
   else if(kd==='fleet'){
    ctx.fillStyle=shade(c.dk,b);ctx.fillRect(X,Math.min(y,end),4,Math.abs(end-y));const yy=fn(X+36)+(s<0?-34:16);ctx.fillRect(X+14,yy,46,18);ctx.fillStyle=shade(c.hi,b);ctx.fillRect(X+14,yy,46,3);
    if(mod(n,2)===0){ctx.fillStyle=shade(c.spot2,b*(.6+.5*(Math.sin(time*3+n)>0)));ctx.fillRect(X+22,yy+8,8,4);ctx.fillRect(X+36,yy+8,8,4)}}
   else{// 바위 틈
    ctx.strokeStyle=shade(c.dk,b);ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(X,y-4*s);ctx.lineTo(X+16*(hash(n)-.3),y+22*s);ctx.lineTo(X-14,y+50*s);ctx.stroke();ctx.fillStyle=shade(c.hi,b*.85);const yy=fn(X+40)+8*s;ctx.beginPath();ctx.moveTo(X+22,yy);ctx.lineTo(X+58,yy+2*s);ctx.lineTo(X+44,yy+9*s);ctx.lineTo(X+28,yy+8*s);ctx.fill()}});
  ctx.restore();ctx.strokeStyle=INK;ctx.lineWidth=6;edge(fn,0);ctx.stroke();ctx.strokeStyle=P.wallTint&&wallNow()!=='safe'?WALLC[wallNow()]:shade(c.hi,b*1.6);ctx.lineWidth=2.4;edge(fn,3*s);ctx.stroke()}}

/* ---------- 캐릭터 필살기: 중력으로 빨아들인 뒤 터진다 ---------- */
let well=null;const WELL=()=>P.beamT/1.3;// 폭탄 시간에 맞춘다
function wellGo(){const x=clamp(player.x+L*.36,120,L-150);well={t:0,tick:0,x,y:S/2,r:0};Snd.play('gravity')}
function updateWell(dt){
 const w=well;w.t+=dt;w.tick-=dt;const u=w.t/WELL();w.r=u<.82?96*outBack(u/.45):96*(1-seg(u,.82,1));shake=Math.max(shake,P.shakeBig*.3*Math.min(1,u*2));
 for(const b of bullets){const dx=w.x-b.x,dy=w.y-b.y,d=Math.hypot(dx,dy)||1;if(P.bombClear==='none'||P.bombClear==='near'&&d>260)continue;b.vx+=(dx/d*900-b.vx)*Math.min(1,dt*6);b.vy+=(dy/d*900-b.vy)*Math.min(1,dt*6);if(d<w.r*.7)b.dead=true}
 for(const e of enemies){if(e.boss||e.mid||e.dying||e.falling||e.id==='turret')continue;const dx=w.x-e.x,dy=w.y-e.y,d=Math.hypot(dx,dy)||1;const far=Math.max(430,L*.6);if(d<far&&d>20){const v=Math.min(d,(420/Math.min(1,fieldZ))*dt*(1.4-d/far));if(e.stay)e.stay+=dx/d*v;e.x+=dx/d*v;e.y+=dy/d*v;e.by+=dy/d*v;e.jit=.05}}
 if(w.tick<=0){w.tick=.09;for(const e of enemies)if(touch(e,w.x,w.y,w.r+10))damage(e,bombDmg(e,12*1.3/P.beamT),e.x,e.y)}
 if(Math.random()<dt*70){const a=rand(0,TAU),r=rand(170,330);add({k:'fallin',x:w.x,y:w.y,a,r,life:rand(.35,.6),c:Math.random()<.4?'#ff8a7a':'#8ffff0'})}
 if(w.t<WELL())return;
 const {x,y}=w;well=null;halt(P.stopBig*.8);flash=Math.max(flash,P.flash);jolt(P.shakeBig*1.5);punch=P.zoom*1.5;slow=Math.max(slow,P.afterSlow);
 for(let i=0;i<4;i++)ring(x,y,1150-i*230,{life:.85+i*.1,delay:i*.07,c:['#ffffff','#8ffff0','#1f9db0','#b83f3a'][i],w:30-i*5});
 if(fxArt()&&BIT.gb0)add({k:'gburst',x,y,s:760,life:.8});else boom(x,y,330);for(let i=0;i<7;i++){const a=i/7*TAU,f=fxArt()?1.7:1;if(f>1&&i%2)continue;boom(x+Math.cos(a)*150*f,y+Math.sin(a)*105*f,f>1?80:120,{delay:.06+i*.03+(f>1?.1:0)})}
 sparks(x,y,70*P.sparks,1200,'#8ffff0');debris(x,y,34,760,['#46535c','#8d9ca3','#6e2029','#2f3a42'],12);smoke(x,y,14,190,.12);
 if(P.bombClear==='all')for(const b of bullets){b.dead=true;star(b.x,b.y,20)}
 for(const e of enemies)damage(e,bombDmg(e,e.boss?420:320),e.x,e.y,1);Snd.play('burst');Snd.play('killbig')}
function drawWell(){
 const w=well;if(!w)return;if(fxArt()&&BIT.gr0)return wellArt(w);if(w.r<=0)return;const r=w.r;ctx.save();ctx.translate(w.x,w.y);
 ctx.globalAlpha=.28;ctx.fillStyle='#1f9db0';disc(0,0,r*2.1);ctx.fillStyle='#0b1a22';disc(0,0,r*1.7);ctx.globalAlpha=1;
 const half=(a0,a1)=>{for(const [k,c,l] of [[2.15,'#1f9db0',15],[1.9,'#8ffff0',8],[1.62,'#ffffff',3.4]]){ctx.strokeStyle=c;ctx.lineWidth=l*r/96;ctx.beginPath();ctx.ellipse(0,0,r*k,r*.42*k/2,-.28,a0,a1);ctx.stroke()}};
 half(Math.PI,TAU);ctx.fillStyle='#8ffff0';disc(0,0,r*1.07);ctx.fillStyle='#04070b';disc(0,0,r);half(0,Math.PI);
 ctx.rotate(w.t*9);ctx.strokeStyle='#ff8a7a';ctx.lineWidth=3;for(let i=0;i<3;i++){ctx.beginPath();ctx.arc(0,0,r*(1.22+i*.13),i*2.1,i*2.1+1.3);ctx.stroke()}ctx.restore()}
