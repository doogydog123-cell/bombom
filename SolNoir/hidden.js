'use strict';
/* ---------- 히든 스테이지 ----------
   어려움·지옥에서 1~5스테이지마다 꽃봉오리가 하나씩 정해진 자리를 지나간다. 쏘아 열면 꽃잎이 나온다.
   히든 1: 꽃잎 5장 + 5스테이지 클리어(어려움 이상)   히든 2: 지옥에서 히든 1을 H2MAX번 이하로 당하고 클리어
   꽃잎은 한 번 얻으면 저장된다. 놓쳐도 그 스테이지만 다시 하면 된다. */
const H2MAX=3,HKEY='shooting_studio_hidden';
const HID=(()=>{try{const o=JSON.parse(localStorage.getItem(HKEY));if(o&&Array.isArray(o.pet))return {pet:[0,1,2,3,4].map(i=>!!o.pet[i]),s5:!!o.s5,h2:!!o.h2,fresh:0}}catch{}return {pet:[false,false,false,false,false],s5:false,h2:false}})();
const hidSave=()=>{try{localStorage.setItem(HKEY,JSON.stringify(HID))}catch{}};
const petN=()=>HID.pet.filter(Boolean).length,stgName=n=>n<5?`STAGE ${n+1}`:`HIDDEN ${n-4}`;
/* 기록으로 치지 않는 플레이(시험용 단추를 쓴 경우) */
const unfair=()=>MS.test||G.god||G.freeBomb||G.auto;
const hidOpen=n=>n<5||n===5&&MS.diff>=2&&petN()===5&&HID.s5||n===6&&MS.diff===3&&HID.h2;
const hidLocked=()=>MS.n>4&&!MS.force&&!hidOpen(MS.n);
const lastPick=()=>MS.diff<2?4:MS.diff===2?5:6;
const nextStage=()=>MS.n<4?MS.n+1:MS.n<6&&hidOpen(MS.n+1)?MS.n+1:-1;
/* 스테이지를 깬 순간: 조건을 살피고 결과 화면에 띄울 말을 정한다 */
function hidClear(){
 MS.note=null;if(MS.diff<2){if(MS.n===4)MS.note=['어려움부터는 숨겨진 길이 있다…','#d8b8ff'];return}
 if(unfair())return;const a=hidOpen(5)&&!HID.fresh,b=hidOpen(6);HID.fresh=0;
 if(MS.n===4)HID.s5=true;if(MS.n===5&&MS.diff===3&&MS.deaths<=H2MAX)HID.h2=true;hidSave();
 if(!b&&hidOpen(6))MS.note=['일식이 끝나지 않았다… 마지막 히든이 열렸다!','#ffd06a'];
 else if(!a&&hidOpen(5))MS.note=[MS.n===4?'꽃잎 5장이 빛난다. 히든 스테이지가 열렸다!':'히든 스테이지가 열렸다! 시작 화면에서 고를 수 있다','#ffd06a'];
 else if(MS.n<5&&petN()<5)MS.note=[`꽃잎 ${petN()}/5 · 모두 모으면 숨겨진 길이 열린다`,'#d8b8ff'];
 else if(MS.n===5&&MS.diff===3&&!HID.h2)MS.note=[`${H2MAX}번 이하로 당하면 그다음 길이 열린다`,'#d8b8ff'];
 if(MS.note?.[1]==='#ffd06a')Snd.play('burst',.7)}
function petalGet(){ST.score+=3000;ring(player.x,player.y,260,{c:'#ffe9b0',w:9,life:.5});Snd.play('check');if(unfair()){say('꽃잎! (시험 플레이라 저장 안 함)','#ffe9b0',1.8);return}if(MS.n<5&&!HID.pet[MS.n]){HID.pet[MS.n]=true;HID.fresh=hidOpen(5)?1:0}hidSave();say(`꽃잎 ${petN()}/5`,'#ffe9b0',2)}
/* 다섯 칸의 꽃잎 표시. 자리가 곧 스테이지 번호다 */
function petRow(x,y,al){
 const s=SPIC.nucleus?.petal,w=5*26,X=al==='center'?x-w/2-54:x;for(let i=0;i<5;i++){ctx.save();ctx.translate(X+12+i*26,y);const on=HID.pet[i],here=i===MS.n;if(here){ctx.globalAlpha=.5+.3*Math.sin(time*4);ctx.strokeStyle='#ffe9b0';ctx.lineWidth=1.6;ctx.beginPath();ctx.arc(0,0,12.5,0,TAU);ctx.stroke();ctx.globalAlpha=1}
  if(s&&on){ctx.rotate(-.5);ctx.scale(.4,.4);ctx.drawImage(s.m[1]?.c||s.m[0].c,s.x,s.y,s.w,s.h)}else{ctx.fillStyle=INK;disc(0,0,6.5);ctx.fillStyle=on?'#ffe9b0':'#3a3550';disc(0,0,4.5)}ctx.restore()}
 txt(MS.n<5?(HID.pet[MS.n]?'이 스테이지 꽃잎: 찾음':'이 스테이지 어딘가에 꽃봉오리가 있다'):`꽃잎 ${petN()}/5`,X+w+8,y+5,12,'#e8d8ff')}
const lockText=()=>MS.n===5?[`꽃잎 5장 (지금 ${petN()}장)`,`어려움 이상으로 5스테이지 클리어${HID.s5?' (완료)':''}`]:['지옥 난이도에서 HIDDEN 1을',`${H2MAX}번 이하로 당하고 클리어`];

/* ---------- 꽃봉오리 ---------- */
Object.assign(KIND,{bud:{name:'꽃봉오리',k:1,r:23,hp:70,big:0,z:2.6,cols:['#f2ece4','#e8b04a','#c8b8f0']}});FIRE.bud=99;ITEM.petal='#ffe9b0';
const budPath=(e,dt)=>{e.nofire=true;e.x-=dt*(e.age<9?L/11:220);const y=keepIn(e,e.by+Math.sin(e.age*1.5)*20);e.y=y;if(Math.random()<dt*9)sparks(e.x+rand(-16,16),e.y+rand(-16,16),1,60,'#ffe9b0');return 0};
SELF.bud=budPath;ENEMIES.push('bud');
RIG.bud=p=>{const t=p.t,q=.06*Math.sin(t*3),on=artOn('nucleus');glow(0,0,46+5*Math.sin(t*4),'#ffd88a',.55);
 for(let i=0;i<6;i++)at(0,0,i/6*TAU+t*.5,1,1,()=>at(13,0,2.02+.55+q,.52,.52,()=>on?pic('nucleus','petal'):part('M-15,-30 C14,-22 14,22 -15,30Z','#f2ece4')));glow(0,0,17+3*Math.sin(t*6),'#ffc24a',.95)};
const BUDS=[[4700,.2],[5250,.84],[2330,.86],[12300,.18],[2620,.82]];BUDS.forEach((b,i)=>MISSIONS[i].bud=b);
function budTick(){const b=MS.m.bud;if(!b||MS.diff<2||MS.budUp||MS.d<b[0])return;MS.budUp=true;if(MS.n<5&&HID.pet[MS.n]&&!MS.test)return;enemies.push(mkEnemy('bud',L+50,S*b[1],{path:budPath,item:'petal',nofire:true}));Snd.play('get',.5,.6)}

/* ---------- 배경 ---------- */
/* 검은 태양과 빛무리는 한 번만 그려 두고 쓴다 */
let CORONA=null;
function corona(){if(CORONA)return CORONA;const c=CORONA=document.createElement('canvas');c.width=c.height=640;const x=c.getContext('2d');x.translate(320,320);x.globalCompositeOperation='lighter';
 const g0=x.createRadialGradient(0,0,96,0,0,318);g0.addColorStop(0,'#ffcf7acc');g0.addColorStop(.12,'#d8862e88');g0.addColorStop(.45,'#7a3a8a3a');g0.addColorStop(1,'#00000000');x.fillStyle=g0;x.fillRect(-320,-320,640,640);
 for(let i=0;i<64;i++){const a=i/64*TAU+hash(i)*.08,l=140+hash(i+7)*(i%8?70:170),w=.012+hash(i+3)*.03;const g1=x.createLinearGradient(0,0,Math.cos(a)*l,Math.sin(a)*l);g1.addColorStop(0,'#ffe0a0');g1.addColorStop(1,'#ff9a3a00');x.globalAlpha=.16+.22*hash(i+11);x.fillStyle=g1;x.beginPath();x.moveTo(Math.cos(a-w*2)*98,Math.sin(a-w*2)*98);x.lineTo(Math.cos(a)*l,Math.sin(a)*l);x.lineTo(Math.cos(a+w*2)*98,Math.sin(a+w*2)*98);x.fill()}
 x.globalAlpha=1;x.globalCompositeOperation='source-over';x.fillStyle='#07060f';x.beginPath();x.arc(0,0,100,0,TAU);x.fill();x.strokeStyle='#ffe2a0';x.lineWidth=5;x.stroke();x.strokeStyle='#fff6dc';x.lineWidth=2;x.stroke();return c}
function blackSun(x,y,r,al=1){if(sunArt(x,y,r,al))return;const c=corona(),k=r/100*320*(1+.015*Math.sin(time*1.3));ctx.save();ctx.translate(x,y);ctx.rotate(time*.02);ctx.globalAlpha=al;ctx.drawImage(c,-k,-k,k*2,k*2);ctx.restore()}
/* 히든 2: 검은 태양이 하늘을 덮는다. 갈수록 커지고, 보스와 싸울 때 하늘이 붉어진다 */
BG.eclipse=(c,b)=>{
 const u=MS.on?clamp(MS.d/MS.m.end,0,1):.5,e=enemies.find(e=>e.id==='empress'),f=e?e.phs||1:0,q=ctx.createLinearGradient(0,0,0,S);const A=[['#0a0818','#241a44','#3a1c3a'],['#0a0818','#2a1c50','#4a2244'],['#120818','#3a1840','#6a2a38'],['#1a0a10','#5a2030','#a0482a'],['#0a0410','#2a0c28','#5a1c20']][f];q.addColorStop(0,A[0]);q.addColorStop(.6,A[1]);q.addColorStop(1,A[2]);ctx.fillStyle=q;ctx.fillRect(-90,-90,L+180,S+180);
 const im=bgArt('eclipse');if(im){const H=S+60,w=im.width*H/im.height;ctx.imageSmoothingQuality='high';tiles(sFar*1.1,w,60,X=>ctx.drawImage(im,X,-30,w+1,H));if(f){ctx.globalAlpha=[0,.12,.26,.3,.42][f];ctx.fillStyle=['','#2a1450','#4a1440','#7a2a18','#3a0414'][f];ctx.fillRect(-90,-90,L+180,S+180);ctx.globalAlpha=1}}else{
 ctx.fillStyle='#d8ccff';tiles(sFar*.4,80,10,(X,i)=>{for(let k=0;k<3;k++){ctx.globalAlpha=.25+.45*hash(i*3+k+40);ctx.fillRect(X+hash(i*3+k)*80,hash(i*7+k*3)*S,1.8,1.8)}});ctx.globalAlpha=1}
 blackSun(L*(e?.72:.66),S*(e?.5:.46),S*(e?.3:.12+.16*u),e?.34:.6);
 // 꽃잎 구름: 세 겹으로 흐른다
 const s=SPIC.nucleus?.petal;if(s)for(const [k,gap,al] of [[.7,210,.28],[1.5,330,.42]])tiles(sNear*k,gap,60,(X,i)=>{const z=(.3+hash(i+k*9)*.5)*k*.62;ctx.save();ctx.globalAlpha=al*Math.min(1,b);ctx.translate(X+hash(i)*gap,mod(hash(i+3)*S+time*14*k*(hash(i+6)-.3),S+80)-40);ctx.rotate(time*.3*(i%2?1:-1)+i);ctx.scale(z,z*(.5+.5*Math.sin(time*.8+i)));ctx.drawImage(s.m[1]?.c||s.m[0].c,s.x,s.y,s.w,s.h);ctx.restore()});
 ctx.globalAlpha=1;if(b<.85){ctx.fillStyle=`rgba(5,4,10,${1-b/.85})`;ctx.fillRect(-90,-90,L+180,S+180)}};
/* 히든 1: 지나온 배경이 차례로 되살아난다. 벽이 없는 자리에서만 바뀌고, 바뀔 때 어둠이 덮는다 */
const MEMO=[[0,'tunnel',0],[2800,'space',1],[6000,'canyon',3],[12100,'fleet',2],[15000,'core',4],[19000,'eclipse',6]];
const memoAt=d=>{let i=0;while(i<MEMO.length-1&&d>=MEMO[i+1][0])i++;return i},memoOn=()=>MS.on&&MS.n===5;
{const old=background;background=function(){old();if(!memoOn()||!battle())return;const i=memoAt(MS.d),k=MEMO[i][1],u=clamp(MS.d/MS.m.end,0,1);if(k!=='eclipse'){ctx.fillStyle='#2a1450';ctx.globalAlpha=.2;ctx.fillRect(-90,-90,L+180,S+180);ctx.globalAlpha=1;blackSun(L*(.8-.12*u),S*.27,S*(.05+.09*u),.5)}
 let a=0;for(const [d] of MEMO.slice(1)){const w=130*Math.max(1,scv/wK()/100);a=Math.max(a,1-Math.abs(MS.d-d)/w)}if(a>0){ctx.globalAlpha=Math.min(1,a*1.6);ctx.fillStyle='#120a24';ctx.fillRect(-90,-90,L+180,S+180);ctx.globalAlpha=1;blackSun(L*(.8-.12*u),S*.27,S*(.05+.09*u),Math.min(1,a*1.6)*.7)}}}

/* ---------- 구간 짜기 ---------- */
/* d에서 시작해 gap 간격으로 늘어놓는다. 줄 끝 숫자는 그 줄 다음의 간격 배율 */
const lay=(d,gap,rows)=>rows.map(([k,o={},m=1])=>{const r=[Math.round(d),k,o];d+=gap*m;return r});
const SKINH={tunnel:{vee:'hornet',cross:'ray',stair:'plate',circle:'leuk2'},space:{vee:'plate',circle:'squid',stair:'fighter',cross:'hornet'},canyon:{vee:'fighter',cross:'drone',circle:'leuk2',stair:'dart'},fleet:{vee:'ray',cross:'leuk2',circle:'hornet',swoop:'antib',stair:'plate'},core:{vee:'fighter',cross:'hornet',circle:'squid',stair:'ray',snake:'dart'},eclipse:{vee:'plate',cross:'fighter',circle:'hornet',stair:'antib',swoop:'ray',snake:'leuk2'}};
/* 앞 보스가 쓰러지면 다음 기억이 되살아난다 */
const relay=(list,k)=>()=>{const mk=(f,i)=>()=>{const e=f();e.seq=i*2;/* 차례마다 다른 패턴부터 */e.hp*=k;e.max*=k;if(e.base)e.base*=k;return e};MS.chain=list.slice(1).map((f,i)=>mk(f,i+1));return mk(list[0],0)()};
const ROUTE6=[
 // ① 생체 통로의 벽 + 협곡 벌떼, 우주 가오리
 ...lay(30,150,[['pod',{item:'red',y:.5},.4],['vee',{y:.5,n:5}],['leuko',{y:.45,n:1},.8],['cross',{n:6}],['pod',{item:'missile',y:.5},.4],['tend',{},.7],['circle',{y:.5,n:6}],['stair',{y:.32,dir:1,n:6}],['turret',{top:1},.5],['antib',{y:.5,n:4}],['pod',{item:'red',y:.5},.4],['wave',{y:.5,n:6}],['weaver',{n:2,y:.5},.9],['snake',{y:.5,n:7}],['crab',{y:.5},.6],['vee',{y:.45,n:5}],['tend',{top:1},.6],['cross',{n:6}],['circle',{y:.5,n:6}],['pod',{item:'speed',y:.5},.5]]),
 // ② 우주: 소행성 사이로 함대와 백혈구
 ...lay(2830,135,[['check',{},.1],['pod',{item:'blue',y:.5},.5],['fighters',{y:.4,n:5}],['circle',{y:.55,n:6}],['belt',{n:6,gap:.55}],['plates',{y:.35,n:5}],['leuko',{y:.6,n:2}],['hornets',{y:.4,n:5}],['swoop',{n:6}],['pod',{item:'bit',y:.5},.4],['frig',{y:.35},.8],['stair',{y:.62,dir:-1,n:6}],['squids',{n:3}],['antib',{y:.4,n:5}],['cross',{n:8}],['swoop',{n:6,low:1}],['pod',{item:'red',y:.5},.4],['misl',{n:5}],['vee',{y:.5,n:7}],['rays',{y:.4,n:5,dir:1}],['snake',{y:.5,n:8}],['circle',{y:.4,n:7}],['pod',{item:'hp',y:.5},.4],['fighters',{y:.6,n:5}]]),
 // ③ 고속 협곡: 바위 문 사이로 혈소판이 구르고 오징어가 쫓는다
 ...lay(6030,290,[['check',{},.05],['swoop',{n:6}],['vee',{y:.5,n:5}],['pod',{item:'red',y:.5},.4],['squids',{n:3}],['plates',{y:.4,n:5}],['gate',{},.9],['stair',{y:.5,dir:0,n:5}],['circle',{y:.5,n:5}],['gate',{y:.45},.9],['cross',{n:6}],['pod',{item:'missile',y:.5},.4],['bike',{},.8],['antib',{y:.45,n:4}],['gate',{y:.55},.9],['vee',{y:.5,n:5}],['plates',{y:.58,n:5,ph:2}]]),
 // 구간이 바뀌는 사이가 비지 않게 잇는 떼
 [2580,'vee',{y:.5,n:5}],[2740,'circle',{y:.5,n:6}],[5770,'circle',{y:.5,n:6}],[11800,'vee',{y:.5,n:5}],[15820,'vee',{y:.5,n:5}],[16490,'vee',{y:.5,n:5}],[18540,'vee',{y:.5,n:7}],[18690,'circle',{y:.5,n:6}],[2860,'vee',{y:.4,n:7}],[2940,'cross',{n:8}],[5930,'vee',{y:.5,n:7}],[6060,'cross',{n:8}],[6260,'circle',{y:.5,n:6}],[12000,'cross',{n:6}],[12130,'vee',{y:.5,n:7}],[12210,'circle',{y:.55,n:7}],[14960,'vee',{y:.4,n:7}],[15090,'cross',{n:8}],[15960,'circle',{y:.45,n:6}],[16060,'vee',{y:.55,n:7}],[18860,'cross',{n:8}],
 // 사이를 채우는 두 번째 떼. 오래 버티는 적을 섞어 화면에 남게 한다
 ...lay(105,300,[['gunner',{y:.35}],['hornets',{y:.6,n:5}],['leuko',{y:.4,n:2}],['squids',{n:3}],['behind',{y:.6,n:4}],['weaver',{n:2,y:.5}],['antib',{y:.5,n:5}],['circle',{y:.4,n:7}]]),
 ...lay(2990,265,[['heavy',{y:.6}],['misl',{n:6}],['leuko',{y:.35,n:2}],['behind',{y:.6,n:4}],['hornets',{y:.5,n:6,rear:1}],['frig',{y:.68}],['squids',{n:4}],['weaver',{n:2,y:.45}],['fighters',{y:.5,n:7,w:.11}],['heavy',{y:.4}]]),
 ...lay(6190,560,[['hornets',{y:.5,n:5}],['misl',{n:5}],['leuko',{y:.45,n:2}],['swoop',{n:7,low:1}],['fighters',{y:.5,n:5}],['squids',{n:3}],['rays',{y:.5,n:5,dir:1}],['antib',{y:.5,n:5}]]),
 ...lay(12200,270,[['heavy',{y:.6}],['hornets',{y:.4,n:6}],['weaver',{n:2,y:.5}],['misl',{n:6}],['frig',{y:.32}],['leuko',{y:.6,n:2}],['behind',{y:.35,n:4}],['squids',{n:4}],['fighters',{y:.45,n:7,w:.11}],['gunner',{y:.6}]]),
 ...lay(15170,330,[['leuko',{y:.5,n:2}],['misl',{n:5}],['hornets',{y:.5,n:5}],['antib',{y:.5,n:5}],['weaver',{n:2,y:.5}],['squids',{n:3}],['fighters',{y:.5,n:5}],['leuko',{y:.45,n:2}],['misl',{n:5}],['antib',{y:.5,n:5}],['hornets',{y:.5,n:5}]]),
 [4180,'sun',{k:'zoneV'}],[5560,'sun',{k:'shadow'}],[13380,'sun',{k:'grid'}],[14700,'sun',{k:'rush'}],
 [10700,'mid',{}],[10740,'check',{}],[10760,'pod',{item:'red',y:.45}],[10820,'pod',{item:'bit',y:.6}],[10775,'vee',{y:.5,n:7}],[10840,'cross',{n:8}],
 ...lay(10900,240,[['vee',{y:.5,n:5}],['snake',{y:.5,n:7}],['circle',{y:.5,n:6}],['pod',{item:'speed',y:.5},.4]]),
 // ④ 함대의 황혼: 앞뒤에서
 ...lay(12140,135,[['pod',{item:'red',y:.5},.5],['fighters',{y:.35,n:5}],['leuko',{y:.6,n:2}],['misl',{n:6}],['vee',{y:.35,n:7}],['behind',{y:.65,n:4}],['circle',{y:.4,n:7}],['frig',{y:.7},.8],['swoop',{n:6}],['pod',{item:'yellow',y:.5},.4],['cross',{n:8}],['hornets',{y:.6,n:5}],['antib',{y:.4,n:5}],['stair',{y:.3,dir:1,n:7}],['heavy',{y:.5},1.2],['swoop',{n:6,low:1}],['pod',{item:'hp',y:.4},.4],['rays',{y:.5,n:6,dir:-1}],['fighters',{y:.5,n:7,w:.12}],['snake',{y:.5,n:8}],['misl',{n:5}],['wave',{y:.4,n:6}]]),
 // ⑤ 다시 몸속: 판막과 그림자 기체
 ...lay(15040,165,[['check',{},.1],['pod',{item:'red',y:.5},.5],['circle',{y:.5,n:6}],['hornets',{y:.4,n:5}],['cross',{n:7}],['fighters',{y:.5,n:5}],['pod',{item:'blue',y:.5},.5],['valve',{},.8],['vee',{y:.5,n:5}],['tend',{},.6],['snake',{y:.5,n:6}],['valve',{y:.45,vp:1.4},.8],['squids',{n:3}],['stair',{y:.5,dir:0,n:5}],['pod',{item:'missile',y:.5},.4],['leuko',{y:.5,n:2}],['valve',{y:.55,vp:2.6},.8],['cross',{n:6}],['weaver',{n:2,y:.5}],['circle',{y:.5,n:6}],['tend',{top:1},.6],['vee',{y:.5,n:5}],['pod',{item:'bit',y:.5},.4],['echo',{},1.3],['snake',{y:.5,n:6}]]),
 [18900,'check',{}],[18930,'pod',{item:'red',y:.4}],[18990,'pod',{item:'hp',y:.6}],[19020,'pod',{item:'red',y:.5}],[19300,'boss',{}]];
const LAND6=[[0,34,38],[500,60,62],[1100,78,78],[1500,40,74],[1900,74,40],[2300,50,50],[2560,40,40],[2790,-70,-70],[7150,-70,-70],[7500,56,62],[8300,78,60],[9000,54,80],[9800,64,64],[10500,40,52],[11900,40,52],[12080,-70,-70],[16150,-70,-70],[16450,44,44],[17200,62,62],[17900,40,70],[18500,44,44],[18880,-70,-70],[99999,-70,-70]];
/* 거리 순서로 맞춘다 */
const fitRoute=R=>R.map((r,i)=>[r,i]).sort((a,b)=>a[0][0]-b[0][0]||a[1]-b[1]).map(q=>q[0]);
MISSIONS.push({hid:1,route:fitRoute(ROUTE6),land:LAND6,isles:[],get core(){return MS.d>=15000&&MS.d<19000},bulge:[1e9,1e9+1],get skins(){return SKINH[MEMO[memoAt(MS.d)][1]]},flow:[[0,1],[5900,1],[6500,2.2],[10400,2.2],[10700,1.5],[11900,1.5],[12300,1],[99999,1]],title:'되살아난 기억',end:19300,marks:[10700,19300],par:270,music:['stage6','boss6'],mid:relay([mkRover,mkQueen],.6),boss:()=>mkFuse('eater'),
 ending:'기억들이 잠들었다. 하늘이 조용해진다.',jumps:[['우주의 기억',2820,1],['협곡의 기억',6020,2],['되살아난 보스들',10700,2],['함대의 기억',12130,2],['몸속의 기억',15030,2],['히든 보스',19300,3]]});
const ROUTE7=[
 ...lay(30,140,[['pod',{item:'red',y:.5},.4],['vee',{y:.5,n:7}],['pod',{item:'missile',y:.5},.4],['circle',{y:.4,n:7}],['fighters',{y:.6,n:5}],['pod',{item:'blue',y:.5},.4],['cross',{n:8}],['leuko',{y:.45,n:2}],['swoop',{n:7}],['plates',{y:.6,n:6}],['hornets',{y:.4,n:6}],['snake',{y:.5,n:8}],['pod',{item:'red',y:.5},.4],['squids',{n:4}],['antib',{y:.5,n:5}],['stair',{y:.3,dir:1,n:7}],['frig',{y:.65},.9],['swoop',{n:7,low:1}],['circle',{y:.5,n:7}],['pod',{item:'speed',y:.5},.4],['rays',{y:.35,n:6,dir:1}],['misl',{n:6}],['vee',{y:.6,n:7}],['weaver',{n:2,y:.4}],['cross',{n:8}]]),
 ...lay(110,265,[['leuko',{y:.6,n:2}],['heavy',{y:.4}],['misl',{n:6}],['weaver',{n:2,y:.5}],['behind',{y:.35,n:4}],['fighters',{y:.5,n:7,w:.11}],['leuko',{y:.4,n:3}],['hornets',{y:.6,n:6,rear:1}],['frig',{y:.35}],['squids',{n:4}],['heavy',{y:.6}]]),
 ...lay(3830,265,[['misl',{n:7}],['weaver',{n:2,y:.55}],['heavy',{y:.65}],['squids',{n:4}],['hornets',{y:.4,n:6,rear:1}],['leuko',{y:.6,n:3}],['misl',{n:7}],['fighters',{y:.4,n:7,w:.11}],['antib',{y:.6,n:6}],['weaver',{n:3,y:.45}],['leuko',{y:.4,n:2}],['heavy',{y:.5}]]),
 ...lay(7265,260,[['leuko',{y:.4,n:3}],['heavy',{y:.6}],['misl',{n:7}],['squids',{n:5}],['frig',{y:.35}],['frig',{y:.65}],['weaver',{n:3,y:.5}],['leuko',{y:.6,n:3}],['fighters',{y:.5,n:9,w:.09}]]),
 [1560,'sun',{k:'grid'}],[2700,'sun',{k:'clock'}],[4900,'sun',{k:'shadow'}],[6250,'sun',{k:'zoneC'}],[8020,'sun',{k:'tunnel'}],[9330,'sun',{k:'zoneR'}],
 [3300,'vee',{y:.45,n:7}],[3410,'circle',{y:.55,n:7}],[3500,'mid',{}],[3540,'check',{}],[3560,'pod',{item:'red',y:.5}],[3620,'pod',{item:'yellow',y:.4}],[3690,'pod',{item:'hp',y:.6}],[3570,'vee',{y:.4,n:7}],[3660,'cross',{n:8}],
 ...lay(3760,135,[['circle',{y:.5,n:7}],['behind',{y:.35,n:4}],['fighters',{y:.6,n:7,w:.11}],['leuko',{y:.4,n:2}],['swoop',{n:7}],['stair',{y:.7,dir:-1,n:7}],['pod',{item:'bit',y:.5},.4],['hornets',{y:.6,n:6}],['belt',{n:7,gap:.5}],['antib',{y:.4,n:6}],['snake',{y:.5,n:8}],['heavy',{y:.5},1.2],['plates',{y:.35,n:6}],['pod',{item:'red',y:.5},.4],['swoop',{n:7,low:1}],['vee',{y:.4,n:7}],['squids',{n:4}],['cross',{n:8}],['rays',{y:.6,n:6,dir:-1}],['echo',{},1.6],['pod',{item:'hp',y:.5},.4],['circle',{y:.4,n:7}],['frig',{y:.35},.5],['frig',{y:.7},1.1],['snake',{y:.5,n:8}]]),
 [7100,'check',{}],[7130,'pod',{item:'red',y:.5}],
 ...lay(7200,130,[['fighters',{y:.35,n:5}],['fighters',{y:.65,n:5}],['weaver',{n:3,y:.5}],['swoop',{n:7}],['swoop',{n:7,low:1}],['pod',{item:'missile',y:.5},.4],['leuko',{y:.5,n:3}],['cross',{n:10}],['misl',{n:7}],['hornets',{y:.4,n:6}],['hornets',{y:.6,n:6,rear:1}],['pod',{item:'bit',y:.5},.4],['antib',{y:.5,n:6}],['circle',{y:.5,n:8}],['train',{y:.5,n:5},1.2],['pod',{item:'red',y:.4},.4],['stair',{y:.3,dir:1,n:8}],['snake',{y:.6,n:8}],['vee',{y:.5,n:9}],['plates',{y:.5,n:7}]]),
 [9900,'check',{}],[9930,'pod',{item:'red',y:.35}],[9980,'pod',{item:'hp',y:.65}],[10040,'pod',{item:'red',y:.5}],[9780,'cross',{n:8}],[9890,'vee',{y:.5,n:7}],[10110,'circle',{y:.5,n:7}],[10300,'boss',{}]];
MISSIONS.push({hid:2,route:fitRoute(ROUTE7),land:[[0,-70,-70],[99999,-70,-70]],skins:SKINH.eclipse,title:'끝나지 않는 일식',end:10300,marks:[3500,10300],par:270,music:['stage7','boss7'],mid:relay([mkMid,mkCruiser,mkAorta],.5),boss:()=>mkFuse('empress'),
 ending:'일식이 영원히 걷혔다. 이 하늘은 당신의 것이다.',jumps:[['세 보스의 기억',3500,2],['뒤엉킨 하늘',3750,2],['마지막 행렬',7120,3],['진짜 마지막 보스',10300,3]]});

/* ---------- 부품을 합친 보스 두 마리 ---------- */
Object.assign(KIND,{eater:{name:'기억 포식자',k:1,r:60,hp:3300,big:2,z:.8,cols:['#6e7480','#3a3f4c','#d9caa6','#c4465a']},empress:{name:'일식의 여왕',k:1,r:62,hp:4200,big:2,z:.8,cols:['#5b3690','#33205c','#f2ece4','#e8b04a']}});
Object.assign(FIRE,{eater:99,empress:99});ENEMIES.push('eater','empress');
/* at: 다음 단계로 넘어가는 체력, seq: 단계마다 되풀이하는 공격 순서. 모두 정해진 순서라 외울 수 있다
   'S 이름'은 화면에 이름이 뜨는 큰 기술이고, 그동안 다른 공격은 멈춘다 */
const FUSE={
 eater:{s:640,at:[.66,.33],say:['기억을 토해낸다','심장이 드러났다!'],parts:[[-46,-88,30],[-46,88,30]],sway:[.1,.16,.2],
  seq:[['fan 5 .17 215','cannon','ring 16 175','S split','cannon','big','fan 3 .26 235','S lanes'],['cannon','add hornet 4','fan 5 .16 225','S bounce','ring 18 180','cannon','sweep','S curtain'],['fan 7 .15 225','S spiral','add squid 3','ring 20 180','sweep','fan 5 .15 235','S split','big']]},
 empress:{s:640,at:[.76,.5,.25],say:['여왕이 손을 뻗는다','태양이 타오른다','영원한 일식'],parts:[[-104,-118,34],[-104,118,34]],sway:[.08,.12,.17,.1],pet:[8,8,0,0],
  seq:[['fan 5 .16 220','ring 18 180','S curtain','big','fan 3 .24 235','ring 20 185','S bloom'],['hand','fan 5 .16 225','S lanes','hand','ring 18 185','S bounce','sweep'],['fan 7 .14 230','S spiral','sweep','add leuk2 4','ring 20 185','S split','fan 5 .15 235'],['ring 20 180','S bloom','fan 5 .16 230','S curtain','sweep','S spiral','ring 22 185','S lanes']]}};
const mkFuse=id=>{const h=KIND[id].hp*P.bossHp*DF().boss;return mkEnemy(id,L*1.35,S/2,{boss:true,name:KIND[id].name,nofire:true,hp:h,max:h,path:fuseAct})};
function fuseInit(e){const F=FUSE[e.id];e.phs??=1;e.parts??=F.parts.map(([x,y,r])=>({x,y,r,h:1}));if(F.pet&&!e.pl)e.pl=newPlates(8);e.scale=S/F.s/size(e);const p=e.pose;p.phs=e.phs;p.sft=e.sft||0;p.pl=e.pl;p.parts=e.parts;return F}
function fuseTargets(e){const F=fuseInit(e),z=zz(e),o=F.pet?nucTargets(e):[[e.x-2*z,e.y,46*z],[e.x+86*z,e.y-44*z,62*z],[e.x+86*z,e.y+44*z,62*z]];if(!e.dying)for(const q of e.parts)if(q.h>0)o.push([e.x+q.x*z,e.y+q.y*z,q.r*z]);return o}
function fuseGuard(e,d,x,y,heavy){
 const F=fuseInit(e),z=zz(e);if(e.sft>0||(e.in||0)<1)return 0;if(x===e.x&&y===e.y)return d;
 const q=e.parts.find(q=>q.h>0&&Math.hypot(e.x+q.x*z-x,e.y+q.y*z-y)<(q.r+12)*z);
 if(q){q.h-=d/(e.max*.055);if(q.h>0){if((e.ping||0)<time){e.ping=time+.06;star(x,y,24,{c:'#fff0c8'});Snd.play('hit',.6)}q.fl=.08;return d*.35}
  q.h=0;const X=e.x+q.x*z,Y=e.y+q.y*z;boom(X,Y,130);debris(X,Y,16,420,KIND[e.id].cols,12);ring(X,Y,330,{w:10,c:'#ffd06a'});halt(P.stopBig*.6);jolt(P.shakeBig*.6);Snd.play('killbig');say(e.id==='eater'?'포신 파괴!':'여왕의 손 파괴!','#ffc83d',1.2);ST.score+=Math.round(6000*DF().score/10)*10;drop('hp',X,Y);return e.max*.04}
 return F.pet?nucGuard(e,d,x,y,heavy):d*(.55+.45*(e.pose.open||0))}
GUARD.eater=GUARD.empress=fuseGuard;
{const T=targets;targets=e=>e.id==='eater'||e.id==='empress'?fuseTargets(e):T(e)}
function fuseShift(e,F){const n=e.phs;e.phs=n+1;e.ph3=e.phs===3;e.sft=1.6;e.qi=0;e.gap=.7;e.ks=null;rays=[];for(const b of bullets){b.dead=true;star(b.x,b.y,18)}for(const q of enemies)if(q!==e&&!q.dying&&!q.falling)finish(q);
 if(F.pet){for(const q of e.pl)if(q.h>0){const a=q.a+(e.pose.spin||0);debris(e.x+Math.cos(a)*96*zz(e),e.y+Math.sin(a)*96*zz(e),7,420,PET,11)}e.pl=newPlates(F.pet[e.phs-1]);for(const q of e.pl)q.g=0}
 halt(P.stopBig);jolt(P.shakeBig);punch=Math.max(punch,P.zoom);slow=Math.max(slow,P.slowBig);boom(e.x,e.y,240);ring(e.x,e.y,640,{w:16,life:.65,c:'#ffd06a'});Snd.play('killbig');Snd.play('siren');say(F.say[n-1],'#ffd06a',1.8)}
const fuseAct=(e,dt)=>{
 const F=fuseInit(e),p=e.pose,z=zz(e);e.in=Math.min(1,(e.in||0)+dt/1.9);e.sft=Math.max(0,(e.sft||0)-dt);for(const q of e.parts)q.fl=Math.max(0,(q.fl||0)-dt);
 if(e.in>=1&&e.sft<=0&&e.phs<=F.at.length&&e.hp/e.max<F.at[e.phs-1])fuseShift(e,F);
 p.spin=(p.spin||0)+dt*(e.phs%2?.5:-.7);for(const q of e.pl||[]){if(q.h<=0){q.t-=dt;if(q.t<=0){q.h=1;q.g=0}}q.g=Math.min(1,q.g+dt*1.4)}
 p.beat=Math.max(0,Math.sin(time*(3+e.phs)));for(const r of rays)if(r.src===e)p.charge=Math.max(p.charge,Math.min(1,r.t/r.t0));
 const calm=e.ks||rays.some(r=>r.src===e);e.mt=(e.mt||0)+dt*(calm?.35:1);const tx=L*(e.id==='eater'?.72:.71),ty=S*(.5+F.sway[e.phs-1]*Math.sin(e.mt*.85));e.x+=(tx-e.x)*Math.min(1,dt*2.2);e.y+=(ty-e.y)*Math.min(1,dt*2.4);
 const busy=!!e.ks||p.charge>.3;p.open=clamp((p.open||0)+(busy||e.phs===3?dt*2.4:-dt*1.1),0,1);
 if(e.in<1||e.sft>0||!player||player.dying||cut)return 0;
 const D=DF(),X=e.x+(F.pet?-14:-30)*z,Y=e.y,c=v=>Math.max(1,Math.round(v*dens())),aim=(x=X,y=Y)=>Math.atan2(player.y-y,player.x-x);
 if(e.ks){const s=e.ks;s.x=X;s.y=Y;if(s.w>0){s.w-=dt;p.charge=Math.max(p.charge,1-s.w/s.w0);if(s.w<=0){s.t=0;s.go(s,1e-9,e)}return 0}
  s.t+=dt;if(s.t<s.len)s.go(s,dt,e);else if(s.t>s.len+.75){e.ks=null;e.gap=.45}return 0}
 e.gap=(e.gap??.8)-dt*Math.pow(D.w,.5);if(e.gap>0||rays.some(r=>r.src===e))return 0;
 if(G.peace){e.gap=.5;return 0}
 const Q=F.seq[e.phs-1],[k,...a]=Q[(e.qi=(e.qi||0)+1,(e.qi-1)%Q.length)].split(' '),n=a.map(Number);if(k==='S'&&(e.xp?.run||e.xp?.co)){e.qi--;e.gap=.3;return 0}/* 큰 기술은 추가 패턴이 끝나고 쓴다 */poke(e,2);e.gap=1.15;
 const fan=(x,y,N,w,v,t)=>{const A=aim(x,y);for(let i=0;i<N;i++)foe(x,y,A+(i-(N-1)/2)*w,v,t);star(x-16*z,y,54,{c:'#ffb38a'})};
 if(k==='S'){e.ks=Object.assign(SKILL[a[0]](HELL()),{t:0,w:1.15,w0:1.15,sp:openSpan(),x:X,y:Y});say(e.ks.name+'!','#ff7a5a',1.3);Snd.play('siren',.5);return 0}
 p.fire=1;Snd.play('missile',.8);
 if(k==='fan')fan(X,Y,c(n[0]),n[1],n[2]);
 else if(k==='big')fan(X,Y,c(3),.3,165,'big');
 else if(k==='ring'){const N=c(n[0]),A=aim(),g=A+(e.qi%2?.32:-.32);for(let i=0;i<N;i++){const q=A+(i-(N-1)/2)*2.6/N;if(Math.abs(q-g)<.2)continue;foe(X,Y,q,n[1])}ring(X,Y,200,{c:'#ff9a7a',w:6})}
 else if(k==='sweep'){for(const s of [-1,1])addRay(e,{ox:X-e.x,a:Math.PI+s*1.02,a1:Math.PI+s*.24,w:34*z,t0:1.1,dur:1.5});e.gap=1.6}
 else if(k==='cannon'||k==='hand'){let any=0;for(const q of e.parts)if(q.h>0){any=1;q.fl=.1;const x=e.x+(q.x-34)*z,y=e.y+q.y*z;if(k==='hand')for(let i=0,N=c(6);i<N;i++)foe(x,y,Math.PI+(i-(N-1)/2)*.24,190);else fan(x,y,c(3),.13,235)}if(!any)fan(X,Y,c(3),.22,200)}
 else if(k==='add')for(let i=0;i<n[1];i++){const s=i%2?1:-1,y=e.y+s*(60+34*(i>>1))*z;enemies.push(a[0]==='hornet'?mkEnemy('hornet',e.x,y,{y0:clamp(S/2+s*S*(.2+.1*(i>>1)),60,S-60),at:.72-(i%2)*.06,path:hornetPath,ph:i*.6,wait:1.4+i*.25}):a[0]==='squid'?mkEnemy('squid',e.x-30*z,y,{path:squidPath,hp:20,max:20,scale:.8}):mkEnemy('leuk2',e.x-30*z,y,{path:leuk2Path,vx:30,vy:s*160,nofire:true}))}
 return 0};
SELF.eater=SELF.empress=fuseAct;
{const old=spawnTarget;spawnTarget=function(){if(FUSE[G.target]){enemies.push(mkFuse(G.target));return}old()}
 const od=drawSig;drawSig=function(){od();for(const e of enemies){const s=e.ks;if(!s||e.dying)continue;if(s.w>0){const u=1-s.w/s.w0;ctx.globalAlpha=.7*(1-u*.5);ctx.strokeStyle='#ffc24a';ctx.lineWidth=3+u*3;ctx.beginPath();ctx.arc(s.x,s.y,lerp(210,30,u*u),0,TAU);ctx.stroke();ctx.globalAlpha=1}s.draw?.(s)}}}

/* ---------- 조립 ---------- */
/* 다른 원화의 부품을 제자리 기준으로 그린다 */
const bitOf=(id,k,x,y,r=0,sx=1,sy=sx)=>{const s=SPIC[id][k];at(x,y,r,sx,sy,()=>at(-(s.x+s.w/2),-(s.y+s.h/2),0,1,1,()=>pic(id,k)))};
const fuseArt=()=>['mother','citadel','nucleus','triad','armor','squid','aorta'].every(artOn);
RIG.eater=p=>{if(!fuseArt())return RIG.mother(p);const t=p.t,c=p.charge,o=p.open||0,f=p.phs||1,br=Math.sin(t*1.7),P2=p.parts||[{h:1},{h:1}];
 // 뒤: 등불 꼬리와 날개
 for(let i=7;i>=0;i--){const x=150+i*25,y=Math.sin(t*2.2-i*.6)*(5+i*4),r=lerp(1.15,.55,i/7);bitOf('aorta',i===7?'tail':i%2?'ring':'jel',x,y,Math.cos(t*2.2-i*.6)*-.25,r)}
 for(const s of [-1,1]){at(150,s*52,s*(.62+.08*br+o*.12),-1.9,-s*1.9,()=>pic('triad','wing'));at(128,s*30,s*(.95+.06*br),-1.35,-s*1.35,()=>pic('triad','wing'))}
 // 위아래 포신
 [-1,1].forEach((s,i)=>{const q=P2[i];if(!(q.h>0)){if(R.pass)glow(-4,s*96,24+6*Math.sin(t*30+i),'#ff8a2a',.7);return}const fl=R.fl;R.fl=Math.max(fl,(q.fl||0)*8);bitOf('citadel',i?'can2':'can1',-26+p.fire*8,s*104,0,1.12);R.fl=fl;if(q.h<.5)glow(0,s*104,18+5*Math.sin(t*26),'#ff8a2a',.7);if(c>0)glow(-86,s*104,26*c,'#ff8a3a')});
 for(const s of [-1,1])at(78,s*66,s*.06,1.05,s*1.05,()=>bitOf('armor','body',10,0,0,1));
 bitOf('mother','sh',96,0,t*.12,1.15);
 // 가운데: 갈비 우리 속의 심장
 const z=1+.05*(p.beat||0)+c*.06;at(-4,0,0,z,z,()=>pic('mother','heart'));glow(-12,0,(48+8*(p.beat||0))*(1+c*.6),c>.05?'#ffb24a':'#ff2a3e',.3+.5*Math.max(o,c));
 [['r2',-24,1,.2,.5],['r3',26,-1,.14,.5],['r1',-52,1,.12,.66],['r4',54,-1,.02,.66]].forEach(([n,y,s,a,d])=>at(92,y,s*(a+o*d+br*.02),.92,s*.92,()=>pic('mother',n)));
 if(f>=2)for(let i=0;i<4;i++){const a=(i-1.5)*.5;at(30,(i-1.5)*46,a*.7+.14*Math.sin(t*2.6+i),-1.1,1.1,()=>pic('squid','arms'))}
 if(c>0)glow(-34,0,38+58*c,'#ffb24a',.75*c);
 rift(p.hp,['M70,-60 L58,-44 L76,-30 L62,-14','M96,40 L82,56 L100,70','M40,84 L54,70 L44,58','M120,-20 L106,-6 L122,8']);if(p.hp<.3)for(const [x,y] of [[84,-58],[92,60]])glow(x,y,30+8*Math.sin(t*28+x),'#ff8a2a',.9)};
RIG.empress=p=>{if(!fuseArt())return RIG.nucleus({...p,phs:Math.min(3,p.phs||1)});const t=p.t,c=p.charge,f=p.phs||1,b=p.beat||0,sf=clamp((p.sft||0)/1.6,0,1),P2=p.parts||[{h:1},{h:1}];
 // 후광: 꽃잎 고리가 두 겹으로 돈다
 if(R.pass)glow(0,0,f>=3?210:170,f===4?'#c04a7a':'#ffb83a',.22+.1*b);
 for(let i=0;i<16;i++){const a=i/16*TAU-t*.14,r=172+5*Math.sin(t*1.6+i);at(Math.cos(a)*r+14,Math.sin(a)*r,a+2.02+.5,1.05+.1*(i%2),1.05+.1*(i%2),()=>pic('nucleus',f===4&&i%2?'crack':'petal'))}
 // 태양의 불꽃 팔(3단계부터는 길어진다)
 for(let i=0;i<8;i++){const a=(i+.5)/8*TAU+t*.2,P=[[Math.cos(a)*36,Math.sin(a)*36]];let X=P[0][0],Y=P[0][1];const len=f>=3?150:104;for(let j=0;j<7;j++){const k=a+Math.sin(t*3.2-j*.75+i)*.5*(j+1)/7;X+=Math.cos(k)*len/7;Y+=Math.sin(k)*len/7;P.push([X,Y])}picPath('nucleus',f===4||f===1?'tent':'fire',P,16)}
 // 여왕의 두 손
 [-1,1].forEach((s,i)=>{const q=P2[i];if(!(q.h>0))return;const w=Math.sin(t*1.8+i*2)*6,fl=R.fl;R.fl=Math.max(fl,(q.fl||0)*8);at(-128,s*128+w,s*(.35+.08*Math.sin(t*1.3)-c*.25),1.1,s*1.1,()=>bitOf('mother','hand',0,0));R.fl=fl;glow(-150,s*122+w,20+34*c+(q.fl||0)*200,c>.05?'#ffb24a':'#ffe0a0',.55);if(q.h<.5)glow(-116,s*132+w,18+5*Math.sin(t*26),'#ff8a2a',.7)});
 const z=1+b*.045;at(0,0,0,z,2-z,()=>{pic('nucleus',f===3?'sun':'body');if(f!==3&&R.pass){const o=clamp((f===2?.3:.06)+c*.55+b*.1+sf*.3,0,1),a=-.7+t*.35;g.save();g.beginPath();g.arc(-32,0,37.5,0,TAU);g.clip();g.fillStyle=f===4?'#ff5a6a':'#ffb52e';g.fillRect(-72,-40,80,80);g.fillStyle='#fff3cf';g.beginPath();g.arc(-32,0,34,0,TAU);g.fill();at(-32-Math.cos(a)*o*17,-Math.sin(a)*o*17,0,.985,.985,()=>pic('nucleus','orb'));g.restore()}});
 glow(-32,0,40+66*c+10*b,f===4?'#ff6a7a':'#ffc24a',.25+.55*c);
 // 왕관
 for(const s of [-1,1])at(40,s*50,s*.5,-1.15,-s*1.15,()=>pic('triad','wing'));
 rift(p.hp,['M4,-46 L-2,-32 L12,-24 L6,-12','M22,44 L14,30 L28,20','M46,-26 L36,-14 L48,-4']);if(p.hp<.25)for(const [x,y] of [[24,-26],[30,24]])glow(x,y,24+8*Math.sin(t*28+x),'#ffd06a',.9);
 for(const q of p.pl||(f<3?newPlates(8):[])){if(q.h<=0)continue;const a=q.a+(p.spin||0);at(Math.cos(a)*96,Math.sin(a)*96,a+2.02+(1-q.g)*1.4,q.g,q.g,()=>pic('nucleus',q.h<.55?'crack':'petal'))}};
