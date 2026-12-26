/* 전멸전 1.5 게임 본체. index.html 과 adminindex.html 이 같이 씁니다. 여기를 고치면 둘 다 바뀝니다. */
{
const SFXURL=(()=>{try{return new URL('sfx.mp3',document.currentScript.src).href;}catch(e){return'sfx.mp3';}})();
const cv=document.getElementById('c'),ctx=cv.getContext('2d');
const ui=document.getElementById('ui'),uiIn=document.getElementById('uiIn');
let VW=0,VH=0,DPR=1;
function resize(){DPR=Math.min(2,devicePixelRatio||1);VW=innerWidth;VH=innerHeight;cv.width=VW*DPR;cv.height=VH*DPR;}
addEventListener('resize',resize);resize();

const T=32,WH=14,TAU=Math.PI*2,hyp=Math.hypot;
let RNG=Math.random;
const rnd=(a,b)=>a+RNG()*(b-a),ri=(a,b)=>Math.floor(rnd(a,b+1)),pick=a=>a[ri(0,a.length-1)];
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const angDiff=(a,b)=>{let d=a-b;while(d>Math.PI)d-=TAU;while(d<-Math.PI)d+=TAU;return d;};

/* ---------- data: materials ---------- */
const MAT={
 scrap:{n:'고철',g:0,p:5},spring:{n:'스프링',g:1,p:14},magp:{n:'탄창 부품',g:1,p:14},trigger:{n:'방아쇠 뭉치',g:1,p:14},barrel:{n:'강선 총열',g:1,p:14},
 lens:{n:'렌즈',g:1,p:14},stock:{n:'개머리판',g:1,p:14},choke:{n:'초크',g:1,p:14},loader:{n:'장전기',g:1,p:14},warhead:{n:'탄두',g:1,p:14},powder:{n:'화약',g:1,p:14},tube:{n:'발사관',g:1,p:14},
 steel:{n:'강철 조각',g:1,p:14},grip:{n:'가죽 끈',g:1,p:14},
 prec:{n:'정밀 부품',g:2,p:40},alloy:{n:'특수 합금',g:3,p:110},frag:{n:'코어 조각',g:3,p:120},core:{n:'무기 코어',g:4,p:400}
};
const GC=['#b4b9c8','#6fd08c','#64a8ff','#c08bff','#ff9d3c'];
const PARTS=Object.keys(MAT).filter(k=>MAT[k].g===1);
/* per-level gain, where it starts to flatten, how much is left after that */
const UP={dmg:[.035,.6,.9],head:[.035,.6,.9],rate:[.02,.3,.35],bolt:[.022,.35,.35],mag:[.35,7,8],load:[.035,.5,.5],scope:[.01,.2,.15],stock:[.01,.2,.15],choke:[.015,.25,.2],scopeC:[.03,.5,.6],powder:[.02,.35,.3],
 kchg:[.03,.5,.6],klen:[.02,.35,.4],kecho:[.025,.4,.4],
 mdmg:[.05,.8,1],mspd:[.02,.3,.3],mdur:[.05,1,1],mreach:[.01,.2,.15]};
const MAXLV=60;

/* ---------- data: weapon mods and weapons ---------- */
const MOD={
 mdmg:{n:'강철 덧대기',m:'steel',d:'피해 +5%'},mspd:{n:'균형 잡기',m:'spring',d:'휘두르는 속도 +2%'},mdur:{n:'손잡이 감기',m:'grip',d:'내구도 +5%'},mreach:{n:'길이 늘이기',m:'grip',d:'닿는 거리 +1%'},
 kchg:{n:'칼집 손질',m:'spring',d:'충전 +3%'},klen:{n:'발놀림',m:'grip',d:'베는 거리 +2%'},kecho:{n:'잔상',m:'grip',d:'뒤늦게 한 번 더 베기'},
 dmg:{n:'스프링 개조',m:'spring',d:'피해 +3.5%'},
 mag:{n:'탄창 개조',m:'magp',d:'최대 탄알 수 증가'},
 rate:{n:'방아쇠 개조',m:'trigger',d:'발사 속도 +2%'},
 pierce:{n:'강선 개조',m:'barrel',d:'탄속 +1.5%, 10레벨마다 관통 +1'},
 scope:{n:'조준경 개조',m:'lens',d:'사거리 +1%, 탄퍼짐 -2.5%, 치명타 피해 +1.5%'},
 stock:{n:'개머리판 개조',m:'stock',d:'탄퍼짐 -3%'},
 choke:{n:'초크 개조',m:'choke',d:'탄퍼짐 -2.5%, 사거리 +1.5%'},
 load:{n:'장전기 개조',m:'loader',d:'재장전 속도 +3.5%'},
 bolt:{n:'노리쇠 개조',m:'loader',d:'발사 속도 +2.2%, 재장전 +0.9%'},
 scopeC:{n:'조준경 개조',m:'lens',d:'치명타 피해 +3%, 사거리 +1.2%'},
 head:{n:'탄두 개조',m:'warhead',d:'폭발 피해 +3.5%'},
 powder:{n:'화약 개조',m:'powder',d:'폭발 범위 +2%'},
 tube:{n:'발사관 개조',m:'tube',d:'탄속 +1.5%, 10레벨마다 연발 +1'}
};
const WP={
 pistol:{n:'권총',dmg:16,rate:4,mag:12,mu:2,load:1,eff:8,max:12,spd:720,spr:.05,cost:1,col:'#fff2b0',len:11,mods:['dmg','mag','rate','pierce','scope'],
  sp:{dual:['쌍권총','양손에 한 자루씩. 발사 속도 1.8배, 탄창 2배'],rico:['튕김탄','벽에 두 번까지 튕기고, 튕길 때마다 피해 +50%']}},
 rifle:{n:'자동소총',dmg:17,rate:7,mag:30,mu:3,res:260,load:1.8,mv:.9,eff:9,max:12,spd:780,spr:.075,cost:1,price:160,col:'#ffe27a',len:20,mods:['dmg','mag','rate','scope','stock'],
  sp:{under:['하부 유탄기','10발마다 소형 유탄을 함께 발사'],drum:['드럼 탄창','탄창 2.5배. 계속 쏠수록 최대 60% 빨라짐']}},
 flame:{n:'화염방사기',dmg:11,rate:12,mag:60,mu:6,res:480,load:1.8,pr:99,fl:1,mv:.9,eff:4.5,max:5.5,fall:.6,spd:420,spr:.2,cost:1,price:200,col:'#ff9a3c',len:20,kb2:18,mods:['dmg','mag','choke','load'],
  sp:{napalm:['네이팜','불길이 닿은 바닥이 3초 동안 불탐'],blue:['청염','피해 1.5배, 정예와 보스에게도 온전히 통함']}},
 shotgun:{n:'샷건',stag:.45,close:1,mv:.95,dmg:17,rate:1.3,mag:6,mu:1,res:48,load:.5,shell:1,eff:3.5,max:6,fall:.3,spd:640,spr:.3,num:7,kb:170,cost:1,price:170,col:'#ffb36b',len:19,shake:6,mods:['dmg','mag','choke','load'],
  sp:{dragon:['드래곤 브레스','산탄이 적을 태우고 바닥에 불길을 남김'],auto:['자동 샷건','발사 속도 2.2배, 탄창 2배']}},
 sniper:{n:'저격총',snp:1,big:.65,mv:.75,dmg:310,rate:.65,mag:5,mu:1,res:35,load:2.8,eff:16,max:18,spd:1800,spr:0,pr:8,kb:220,laser:1,cost:1.3,price:300,col:'#9fe8ff',len:28,w:4,shake:7,mods:['dmg','pierce','scopeC','bolt'],
  sp:{boom:['폭발 저격탄','맞은 자리마다 폭발이 일어남'],exec:['처형탄','체력이 40% 아래로 남은 적은 바로 처치 (보스 제외)']}},
 bat:{n:'방망이',mel:1,dmg:80,cd:.48,R:64,arc:2.3,kb:430,dur:110,blunt:1,cost:.8,price:90,art:'bat',c3:1,mods:['mdmg','mspd','mdur','mreach'],
  sp:{homerun:['홈런','체력이 35% 아래인 적을 한 방에 날려 버림'],bowl:['볼링','날아가는 적에 부딪힌 적도 다치고 날아감']}},
 shove:{n:'총 밀치기',mel:1,dmg:7,cd:.42,R:70,arc:2.3,kb:560,cost:1,price:0,art:'shove',mods:[],sp:{}},
 knife:{n:'칼',mel:1,blade:1,dmg:130,cd:1,R:104,arc:1.9,kb:120,chg:3.4,crit:.25,cost:.8,price:150,art:'blade',mods:['mdmg','kchg','klen','kecho'],
  sp:{reflect:['되치기','지나간 자리의 탄환이 적에게 되돌아감'],bleed:['출혈','베인 적이 3초 동안 피해를 더 받음']}},
 hammer:{n:'해머',mel:1,dmg:185,cd:.9,R:76,arc:3.2,kb:560,dur:80,blunt:1,cost:1.1,price:220,art:'maul',mods:['mdmg','mspd','mdur','mreach'],
  sp:{quake:['지진','휘두를 때마다 주위 4칸에 충격파'],crush:['철퇴','정예도 0.9초 기절, 기절한 적에게 피해 +50%']}},
 rocket:{n:'로켓런처',mv:.75,dmg:140,rate:.8,mag:1,mu:0,res:14,load:2.2,eff:10,max:13,spd:420,spr:.02,boom:100,cost:1.6,price:600,col:'#ffb347',len:26,shake:8,mods:['head','powder','load','tube'],
  sp:{homing:['유도 로켓','조준점을 따라 휘어짐'],thermo:['열압력탄','폭발한 자리가 4초 동안 불탐']}}
};
const ROLE={
 pistol:['비상용','탄약 무한, 정확함. 들고 있으면 이동 +14%','화력이 약함',1,3,5],
 rifle:['만능','중거리에서 언제나 안정적. 탄이 넉넉함','한 방이 약하고 특별히 강한 상대가 적음',3,4,3],
 flame:['떼 태우기','한 번에 여럿을 태우고 불이 옆으로 옮겨붙음. 대쉬가 빨리 참','4.5칸이 한계. 정예와 보스에게 약함',4,1,4],
 shotgun:['코앞 한 방','2칸 안에서 피해 2배, 처치하면 탄 1발 돌려받음. 대쉬가 빨리 참','3.5칸 밖에서는 거의 안 통함',5,1,4],
 sniper:['일격필살','한 줄을 전부 꿰뚫고, 처치하면 바로 다음 발을 쏨','들고 있으면 느림. 빗나가면 다음 발까지 오래 걸림',5,5,1],
 rocket:['무리 폭파','넓은 폭발, 금 간 벽 파괴','한 발씩 장전, 탄이 적고 나도 다침',5,4,2],
 shove:['밀치기','앞의 적을 전부 밀쳐 내고 공격을 끊음. 닳지 않음','피해가 거의 없음. 네 번 연달아 하면 지침',1,1,4],
 bat:['날려 버리기','벽이나 적에게 부딪히면 추가 피해와 기절. 세 번째는 더 멀리','세 번 휘두르면 숨 고르기. 정예와 보스에게 약함',3,1,3],
 knife:['대쉬베기','적이 있는 쪽으로 대쉬하면 지나간 적을 전부 벰. 닳지 않고 근접 자리도 안 씀','베고 나면 3.4초 충전. 표적과 보스에게 약하지만 상처를 남겨 총이 더 아픔',4,2,5],
 hammer:['기절과 광역','넓게 휘두르고 맞으면 0.9초 기절','느리고 빨리 닳음. 정예와 보스에게 약함',4,1,2]};
const roleHTML=id=>{const r=ROLE[id],b=n=>`<i class="pip">${[1,2,3,4,5].map(i=>`<u class="${i<=n?'on':''}"></u>`).join('')}</i>`;return`<div class="role"><b>${r[0]}</b><span class="up">+ ${r[1]}</span><span class="dn">− ${r[2]}</span><span class="bars">화력${b(r[3])} 사거리${b(r[4])} 기동${b(r[5])}</span>${TY[id]?`<span class="dim">${TYN[TY[id]]} 공격${affL(id,0)}${affL(id,1)}</span>`:'<span class="dim">중립. 약점도 저항도 없음</span>'}</div>`;};
const affL=(id,i)=>{const l=Object.keys(AF).filter(k=>ET[k].w&&AF[k][i].split(',').includes(TY[id])).map(k=>ET[k].n);return l.length?` · ${l.join(', ')}에 ${i?'약함':'강함'}`:'';};
const MAINS=Object.keys(WP).filter(k=>k!=='pistol'&&!WP[k].mel);

/* ---------- data: training ---------- */
const STATS=[
 {k:'hp',n:'최대 체력',d:'+6',max:99},{k:'regen',n:'체력 재생',d:'초당 +0.1',max:60},{k:'armor',n:'방어',d:'받는 피해 감소, 최대 35%',max:99},
 {k:'dmg',n:'피해',d:'모든 피해 +2.5%',max:99},{k:'rate',n:'공격 속도',d:'+1.5%',max:99},{k:'crit',n:'치명타 확률',d:'+1%',max:99},{k:'critD',n:'치명타 피해',d:'+5%',max:99},
 {k:'area',n:'범위',d:'폭발 범위 +2%',max:60},{k:'range',n:'사거리',d:'모든 총 +1%',max:60},{k:'reload',n:'재장전',d:'속도 +2.5%',max:60},
 {k:'spd',n:'이동 속도',d:'+1.2%',max:60},{k:'melee',n:'근접 단련',d:'근접 피해 +5%',max:99},{k:'gren',n:'수류탄',d:'최대 +1, 피해 +20%',max:12},
 {k:'leech',n:'흡혈',d:'처치 시 체력 +0.3',max:60},{k:'luck',n:'행운',d:'재료 드롭 +2%',max:60},{k:'greed',n:'수확',d:'금화 +2%',max:60}
];
/* soft caps: full value up to the cap, then ever smaller steps that never pass cap + room */
const soft=(x,cap,room)=>x<=cap?x:cap+(x-cap)*room/(room+x-cap);
const SC={dmg:[.025,.5,.8],critD:[.05,.8,.8],melee:[.05,.6,.8],armor:[2,50,60],rate:[.015,.3,.4],crit:[.01,.25,.3],area:[.02,.35,.35],range:[.01,.12,.12],spd:[.012,.18,.14],reload:[.025,.5,.6],greed:[.02,.25,.25],luck:[.02,.25,.3],leech:[.3,3,3],regen:[.1,1.4,1.6]};
/* armour never takes more than 35% off */
const guardCut=a=>.35*(1-Math.exp(-a/45));
/* v = a*L*K/(K+L), fitted to the values the game was balanced on */
const CV={};for(const k in SC){const[u,c,m]=SC[k],v20=soft(u*20,c,m),v40=soft(u*40,c,m),q=v40/v20,K=clamp(40*(q-1)/Math.max(.01,2-q),25,160);CV[k]=[q<1.45?v40*(K+40)/(40*K):v20*(K+20)/(20*K),K];}
const eff=k=>CV[k][0]*P.st[k]*CV[k][1]/(CV[k][1]+P.st[k]);
const comboGold=c=>soft(c/100,.25,.3);
const statCost=s=>{const L=P.st[s.k];return s.k==='gren'?Math.round(40*Math.pow(1.5,L)):Math.round((9+2*L)*(1+Math.max(0,L-15)*.05));};

/* ---------- data: enemies ---------- */
const ET={
 grunt:{n:'졸개',hp:30,spd:118,r:11,s:1,dmg:10,atk:.7,gw:1,from:1,w:5},
 gunner:{n:'사수',hp:32,spd:80,r:11,s:1,dmg:8,atk:1.2,gw:1.3,from:1,w:2.2,ranged:1},
 runner:{n:'돌격병',hp:20,spd:172,r:10,s:.9,dmg:8,atk:.5,gw:1,from:2,w:3,d:'빠르게 덮치고, 겨누면 옆으로 피합니다'},
 axer:{n:'도끼병',hp:46,spd:112,r:12,s:1.05,dmg:11,atk:.9,gw:1.6,from:2,w:1.8,d:'도끼를 던진 뒤 주우러 갑니다. 그때가 기회!'},
 brute:{n:'거한',hp:140,spd:74,r:17,s:1.5,dmg:16,atk:1.1,gw:3.4,from:3,w:1.1,d:'멀면 바위를 던지고 가까우면 내려찍습니다'},
 spray:{n:'따발총병',hp:36,spd:84,r:11,s:1,dmg:8,atk:2.1,gw:1.7,from:3,w:1.3,ranged:1,d:'총구를 휘두르며 난사합니다. 도는 방향 반대로!'},
 bomber:{n:'자폭병',hp:24,spd:150,r:11,s:1,dmg:30,atk:1,gw:1.2,from:4,w:1.3,d:'죽어도 터집니다. 적 무리 속에서 쏘세요'},
 shotter:{n:'산탄병',hp:58,spd:122,r:12,s:1.1,dmg:9,atk:1.6,gw:2,from:4,w:1.2,ranged:1,d:'붙어서 산탄을 쏩니다. 거리를 벌리세요'},
 shield:{n:'방패병',hp:64,spd:92,r:13,s:1.1,dmg:13,atk:.9,gw:2.2,from:6,w:1.2,d:'앞을 막습니다. 밀치면 잠깐 열립니다. 뒤로 돌아도 됩니다'},
 sniper:{n:'저격수',hp:55,spd:66,r:11,s:1,dmg:11,atk:2.4,gw:3,from:7,ranged:1,d:'조준원이 하얘지면 0.45초 뒤 발사! 옆으로 피하거나 벽 뒤로'},
 flamer:{n:'화염병',hp:84,spd:104,r:13,s:1.15,dmg:10,atk:1.5,gw:2.6,from:8,w:1,ranged:1,d:'불길은 짧습니다. 죽으면 연료통이 터집니다'},
 cmd:{n:'지휘관',hp:120,spd:86,r:13,s:1.1,dmg:9,atk:1.8,gw:3,from:6,ranged:1,d:'주변 적을 빠르고 단단하게 만듭니다. 먼저 처치하세요'},
 rambo:{n:'폭주병',hp:135,spd:142,r:13,s:1.15,dmg:9,atk:.9,gw:3,from:7,d:'쏘면서 달려들고 수류탄을 던집니다. 빨간 자리를 피하세요'},
 hook:{n:'갈고리병',hp:120,spd:92,r:13,s:1.15,dmg:13,atk:3,gw:3,from:9,ranged:1,d:'갈고리로 끌어당깁니다. 대쉬나 기둥으로 막으세요'},
 miner:{n:'지뢰병',hp:90,spd:128,r:12,s:1.05,dmg:8,atk:2.4,gw:3,from:11,ranged:1,d:'도망치며 지뢰를 깝니다. 지뢰를 쏘면 적도 날아갑니다'},
 turret:{n:'회전 포탑',hp:640,spd:0,r:22,s:1.2,dmg:8,atk:9,gw:8,from:7,d:'돌면서 쏘는 탄막. 탄 사이로 걸어서 빠지고, 과열됐을 때 몰아치세요'},
 twin:{n:'쌍둥이 사수',hp:350,spd:118,r:14,s:1.25,dmg:8,atk:9,gw:4,from:7,d:'둘이 번갈아 쏩니다. 하나가 죽으면 남은 쪽이 빨라집니다'},
 mortar:{n:'폭격수',hp:540,spd:72,r:17,s:1.4,dmg:8,atk:9,gw:8,from:7,d:'떨어진 자리에서 탄이 사방으로 퍼집니다'},
 medic:{n:'위생병',hp:95,spd:112,r:11,s:1,dmg:7,atk:3,gw:3,from:1,ranged:1,d:'다친 적을 계속 치료합니다. 초록 줄을 따라가 먼저 잡으세요'},
 laser:{n:'레이저 포탑',hp:640,spd:0,r:22,s:1.2,dmg:8,atk:9,gw:8,from:3,d:'광선이 방을 훑습니다. 도는 방향으로 같이 걷거나 대쉬로 넘으세요'},
 thief:{n:'보물 고블린',hp:95,spd:178,r:11,s:1,dmg:0,atk:9,gw:7},
 warden:{n:'금고지기',hp:640,spd:98,r:25,s:2.2,dmg:17,atk:1.1,gw:9},
 orb:{n:'영혼 구슬',hp:50,spd:0,r:13,s:1,dmg:0,atk:9,gw:0},
 chief:{n:'대장',hp:920,spd:90,r:30,s:2.7,dmg:18,atk:1.2,gw:14}
};
/* one or two of these on a floor, never more */
const SPC={cmd:6,rambo:7,sniper:8,hook:9,miner:11,medic:10},spF=k=>k==='medic'?(meta.re>1?2:1e9):meta.re?Math.max(2,Math.ceil(SPC[k]/3)):SPC[k];
const aimT=t=>clamp(2.5-.07*t,1.2,2.6);
const PAL=[
 ['#383d5b','#3f4566','#2e3250','#4d5168','#5a5f78','#6b7090','#262938'],
 ['#28504f','#2e5a58','#1f4443','#4f6f70','#5d8080','#7fa3a2','#1d3838'],
 ['#4b3230','#553936','#3c2725','#6e4a3c','#805746','#a87454','#2e1c1a'],
 ['#36506e','#3d5a7b','#2b4360','#6484a4','#7598b9','#a5c6e2','#263b54'],
 ['#3a2a52','#43305e','#2e2043','#5a4478','#6a5189','#8f70b4','#22163a']
];
const pal=()=>PAL[Math.floor((floorN-1)/10)%PAL.length];

/* ---------- state ---------- */
let W=0,H=0,grid,explored,rooms,flow=null,flowT=0,exitPos=null;
let P=null,enemies=[],bullets=[],ebullets=[],grenades=[],parts=[],pickups=[],boxes=[],texts=[],ghosts=[],limbs=[],zones=[],feed=[];
let floorN=1,kills=0,state='title',cam={x:0,y:0},shake=0,stop=0,msg='',msgT=0,portalOpen=false,auto=false,time=0,autoT=0,autoE=null,goldUnit=1,matK=1,newbies=[],newT=0,killer='';
let rt=0,kick={x:0,y:0},slow=0,zoom=1,wipe=0,hsT=-1,lights=[],hpL=1,goldB=0,comboB=0,coinN=0,coinT=0,stepN=0,heartT=0,clearT=0;
let tab='bench',sel='pistol',shelf=[],shelfW=[],reroll=0,rangeT=0;
const floorCv=document.createElement('canvas'),fx=floorCv.getContext('2d');
const miniCv=document.createElement('canvas'),mx2=miniCv.getContext('2d');
const keys={},mouse={x:0,y:0,l:false,r:false};
const VER='1.5',ADMIN=window.WIPEOUT_ADMIN===true,SP=ADMIN?'adm_':'';
/* the admin page keeps its own save, copied once from the normal one */
if(ADMIN)try{if(!localStorage.getItem('adm_on')){for(const k of Object.keys(localStorage))if(/^wipeout/.test(k)&&k!=='wipeout_me')localStorage.setItem('adm_'+k,localStorage.getItem(k));localStorage.setItem('adm_on','1');}}catch(e){}
const store={get(k){try{return JSON.parse(localStorage.getItem(SP+k));}catch(e){return null;}},set(k,v){try{localStorage.setItem(SP+k,JSON.stringify(v));}catch(e){}},del(k){try{localStorage.removeItem(SP+k);}catch(e){}}};
/* ---------- controls: every device is translated into the default key of an action ---------- */
const ACT={up:['위로','KeyW'],down:['아래로','KeyS'],left:['왼쪽','KeyA'],right:['오른쪽','KeyD'],
 fire:['사격','Mouse0',7],shove:['밀치기','Mouse2',6],dash:['대쉬','Space',0],ult:['필살기 난무','KeyX',3],gren:['수류탄','KeyG',5],mag:['자석','KeyE',4],
 use:['상호작용','KeyF',1],reload:['재장전','KeyR',2],w1:['1번 무기','Digit1'],w2:['2번 무기','Digit2'],w3:['3번 무기','Digit3'],prev:['직전 무기','KeyQ'],wp:['이전 무기','WheelU',14],wn:['다음 무기','WheelD',15],
 ammo:['탄약 팩','Digit4',12],med:['구급약','Digit5',13],exit:['나가기 (길게)','KeyN',11],bag:['무기고','Tab',8],auto:['자동 사격','KeyT'],range:['사거리 표시','KeyV'],mute:['소리 켜기·끄기','KeyM'],pause:['일시정지','KeyP'],skip:['안내 건너뛰기','KeyH',10]};
const bindS=Object.assign({k:{},p:{}},store.get('wipeout_keys')),KM={},PM={},DEFK=new Set(Object.values(ACT).map(a=>a[1]));
const keyOf=a=>bindS.k&&a in bindS.k?bindS.k[a]:ACT[a][1],padOf=a=>bindS.p&&a in bindS.p?bindS.p[a]:ACT[a][2]===undefined?null:ACT[a][2];
function mapKeys(){for(const k in KM)delete KM[k];for(const k in PM)delete PM[k];for(const a in ACT){const k=keyOf(a),b=padOf(a);if(k)KM[k]=ACT[a][1];if(b!==null)PM[b]=a;}}
mapKeys();
const canon=c=>KM[c]||(DEFK.has(c)?'':c);
let dev='kb',bindW=null,bindM='',bindEat=0;
const pad={mx:0,my:0,a:0,d:160,rt:-9,b:[],dir:'',rp:0,fx:0,fy:0,scr:'',sh:0,id:'',on:false,gp:null},padO=Object.assign({assist:.6,rumble:true},store.get('wipeout_pad'));
const KN={Space:'Space',Mouse0:'좌클릭',Mouse2:'우클릭',Mouse1:'휠 클릭',Mouse3:'마우스 4',Mouse4:'마우스 5',WheelU:'휠 위',WheelD:'휠 아래',ArrowUp:'↑',ArrowDown:'↓',ArrowLeft:'←',ArrowRight:'→',ShiftLeft:'Shift',ShiftRight:'오른쪽 Shift',Backquote:'`',Minus:'-',Equal:'=',BracketLeft:'[',BracketRight:']',Backslash:'\\',Semicolon:';',Quote:"'",Comma:',',Period:'.',Slash:'/',Enter:'Enter',Backspace:'Back',Tab:'Tab'};
const PNX=['A','B','X','Y','LB','RB','LT','RT','View','Menu','L3','R3','↑','↓','←','→'],PNS=['✕','○','□','△','L1','R1','L2','R2','Create','Options','L3','R3','↑','↓','←','→'];
const keyN=c=>!c?'없음':KN[c]||(/^Key/.test(c)?c.slice(3):/^Digit/.test(c)?c.slice(5):/^Numpad/.test(c)?'숫자패드 '+c.slice(6):c),padN=b=>b===null||b===undefined?'없음':(/054c|dualsense|dualshock|playstation/i.test(pad.id)?PNS:PNX)[b]||'버튼 '+b;
/* the label to show for an action on whatever the player is holding right now */
const kn=a=>dev==='pad'&&padOf(a)!==null?padN(padOf(a)):keyN(keyOf(a));
const moveN=()=>{if(dev==='pad')return'왼쪽 스틱';const l=['up','left','down','right'].map(a=>keyN(keyOf(a)));return l.every(k=>k.length===1)?l.join(''):l.join(' ');};
const axX=()=>pad.mx||(keys.KeyD?1:0)-(keys.KeyA?1:0),axY=()=>pad.my||(keys.KeyS?1:0)-(keys.KeyW?1:0);
const dropKeys=()=>{for(const k in keys)keys[k]=false;mouse.l=mouse.r=false;if(P)P.aimG=false;};
function setDev(d){if(dev===d)return;dev=d;ui.classList.toggle('pad',d==='pad');if(ui.style.display==='block'&&!(uiMode==='clear'&&seq.length)&&!/INPUT|TEXTAREA/.test((document.activeElement||{}).tagName||''))render();}
function release(c){if(!c)return;keys[c]=false;if(c==='Mouse0')mouse.l=false;if(c==='Mouse2')mouse.r=false;if((c==='KeyG'||c==='Mouse1')&&P&&P.aimG)throwGrenade();}
/* one press of an action while playing; raw is the real key, used by the small in-game menus */
function press(c,raw){
 if(menu){if(/^Digit[1-4]$/.test(raw))return totemPick(+raw[5]-1);if(c==='KeyF'){menu=null;return;}}
 if(offer&&(raw==='KeyY'||raw==='KeyN'))return answer(raw==='KeyY');
 if(!c)return;keys[c]=true;
 if(c==='Mouse0'){mouse.l=true;P.fireB=.16;return;}if(c==='Mouse2'){if(P.aimG)P.aimG=false;else{mouse.r=true;P.rB=.12;}return;}
 if(c==='KeyH')return onbSkip();
 if(kG){if((c==='KeyF'||c==='Space')&&kG.t>.6)kG.t=9;return;}if(P.ul)return;if(c==='KeyE')return magnet();if(c==='KeyX')return ultGo();if(c==='Digit4')useBag('ammo');else if(c==='Digit5')useBag('med');
 if(/^Digit[1-3]$/.test(c))selectSlot(+c[5]-1);
 else if(c==='WheelD'||c==='WheelU')cycle(c==='WheelD'?1:-1);
 else if(c==='KeyQ')selectSlot(P.prev);else if(c==='Space')P.dashB=.16;else if(c==='KeyG'||c==='Mouse1'){if(P.gren>0)P.aimG=true;else sfx('empty');}else if(c==='KeyF')P.fB=.22;else if(c==='KeyR')startReload();
 else if(c==='KeyM'){setVol(vol?0:store.get('wipeout3_volB')||.7);say(vol?'소리 켜짐':'소리 꺼짐',1);}else if(c==='KeyT')auto=!auto;else if(c==='KeyV'){showR=!showR;rangeT=0;store.set('wipeout3_range',showR);}else if(c==='Tab'){tab='armory';pickW=null;sel=curId();dropKeys();openUI('bag');}
}
/* ---------- rebinding ---------- */
const actOf=(d,v)=>Object.keys(ACT).find(a=>(d==='k'?keyOf(a):padOf(a))===v);
function setBind(a,d,v){
 const o=actOf(d,v),old=d==='k'?keyOf(a):padOf(a);bindS[d][a]=v;if(o&&o!==a)bindS[d][o]=old;
 bindM=ACT[a][0]+': '+(d==='k'?keyN(v):padN(v))+(o&&o!==a?old!==null&&old!==''?` · ${ACT[o][0]}와(과) 서로 바꿨습니다`:` · ${ACT[o][0]}는 비었습니다. 새로 정해 주세요`:'');
 bindW=null;store.set('wipeout_keys',bindS);mapKeys();dropKeys();render();sfx('rel1');
}
const BADK=/^(F\d+|Meta|Control|Alt|ContextMenu|CapsLock|OS|Lang|Kana|Convert|NonConvert|HangulMode|Hanja)/;
addEventListener('keydown',e=>{
 if(layerOpen()){e.stopImmediatePropagation();if(e.code==='Escape'){e.preventDefault();layerClose();}return;}
 if(!bindW)return;e.preventDefault();e.stopImmediatePropagation();if(e.repeat)return;
 if(e.code==='Escape'||bindW.d==='p'){bindW=null;bindM='취소했습니다';return render();}
 if(BADK.test(e.code)||!e.code){bindM='그 키는 브라우저가 써서 정할 수 없습니다. 다른 키를 눌러 주세요';return render();}
 setBind(bindW.a,'k',e.code);
},true);
addEventListener('mousedown',e=>{bindEat=0;if(!bindW)return;e.preventDefault();e.stopImmediatePropagation();if(e.button===0)bindEat=1;if(bindW.d==='p'){bindW=null;bindM='취소했습니다';return render();}setBind(bindW.a,'k','Mouse'+e.button);},true);
addEventListener('click',e=>{if(bindEat){bindEat=0;e.preventDefault();e.stopImmediatePropagation();}},true);
const BGR=[['이동',['up','down','left','right']],['싸우기',['fire','shove','dash','ult','gren','reload']],['무기와 가방',['w1','w2','w3','wp','wn','prev','ammo','med']],['그 밖',['use','mag','exit','bag','auto','range','mute','pause','skip']]];
const bindHTML=()=>{const b=(a,d)=>{const w=bindW&&bindW.a===a&&bindW.d===d,mv=d==='p'&&/^(up|down|left|right)$/.test(a);return mv?'<span class="dim">왼쪽 스틱</span>':`<button data-a="bind" data-v="${a}" data-s="${d}" class="${w?'on':''}" aria-label="${ACT[a][0]} ${d==='k'?'키보드·마우스':'게임패드'}">${w?'입력하세요':d==='k'?keyN(keyOf(a)):padN(padOf(a))}</button>`;};
 return`<h2 id="binds" style="scroll-margin-top:80px">키 설정</h2><div class="bar2"><span class="dim" role="status">${bindM||'바꿀 칸을 누르고 원하는 키, 마우스 버튼, 패드 버튼을 누르세요. 취소는 Esc.'}</span><button data-a="bindReset">기본값으로</button></div><div class="binds">${BGR.map(g=>`<div><h3>${g[0]}</h3><div class="bd hd"><span></span><span>키보드·마우스</span><span>게임패드</span></div>${g[1].map(a=>`<div class="bd"><b>${ACT[a][0]}</b>${b(a,'k')}${b(a,'p')}</div>`).join('')}</div>`).join('')}</div>`;};
const padHTML=()=>`<h3>게임패드</h3><div class="ln set"><div class="nm"><b>연결 상태</b></div><div class="vl" id="padSt">${pad.id?'연결됨 · '+esc(pad.id.replace(/\s*\(.*$/,'').slice(0,34)):'패드를 연결하고 아무 버튼이나 누르세요'}</div></div>
 <div class="ln set"><div class="nm"><b>조준 보정</b></div><div class="vl"><input id="sAst" type="range" min="0" max="100" value="${Math.round(padO.assist*100)}" aria-label="패드 조준 보정"></div></div>
 <div class="ln set"><div class="nm"><b>진동</b></div><div class="vl">지원하는 패드에서만</div>${sw('rumble',padO.rumble,'패드 진동')}</div>`;
/* ---------- gamepad ---------- */
function rumble(k,ms){const v=pad.gp&&pad.gp.vibrationActuator;if(!padO.rumble||dev!=='pad'||!v||!v.playEffect)return;try{const r=v.playEffect('dual-rumble',{duration:ms,strongMagnitude:clamp(k,0,1),weakMagnitude:clamp(k*.7,0,1)});if(r&&r.catch)r.catch(()=>{});}catch(e){}}
function padRead(){let l=[];try{l=navigator.getGamepads?[...navigator.getGamepads()]:[];}catch(e){}l=l.filter(g=>g&&g.connected!==false);return l.find(g=>g.buttons.some(b=>b.pressed))||l.find(g=>pad.gp&&g.index===pad.gp.index)||l[0]||null;}
function padStep(dt){
 const g=padRead();if(!g){if(pad.gp){pad.gp=null;pad.id='';pad.mx=pad.my=0;for(const b in pad.b)if(pad.b[b]&&PM[b])release(ACT[PM[b]][1]);pad.b=[];if(dev==='pad'){if(state==='play'&&!bot.on)state='pause';setDev('kb');}}return;}
 if(pad.id!==g.id){pad.id=g.id;if(uiMode==='set'&&state==='set'&&!bindW)render();}pad.gp=g;
 const ax=i=>g.axes[i]||0,dz=(x,y,z)=>{const r=hyp(x,y);return r<z?[0,0,0]:[x/r,y/r,Math.min(1,(r-z)/(1-z-.05))];},L=dz(ax(0),ax(1),.28),R=dz(ax(2),ax(3),.3),dn=g.buttons.map((b,i)=>b.pressed||b.value>(i===6||i===7?.35:.5)),ed=[];
 dn.forEach((v,i)=>{if(v&&!pad.b[i])ed.push(i);if(!v&&pad.b[i]&&PM[i])release(ACT[PM[i]][1]);});pad.b=dn;
 if(ed.length||L[2]||R[2]){setDev('pad');if(ed.length)audioOn();}
 if(dev!=='pad'){pad.mx=pad.my=0;return;}
 if(layerOpen()){if(ed.includes(1)||ed.includes(0)||ed.includes(9))layerClose();return;}
 if(bindW){if(bindW.d==='p'){const b=ed.find(b=>b!==9);if(ed.includes(9)){bindW=null;bindM='취소했습니다';render();}else if(b!==undefined)setBind(bindW.a,'p',b);}else if(ed.includes(1)){bindW=null;bindM='취소했습니다';render();}return;}
 if(state==='pause'){pad.mx=pad.my=0;if(ed.includes(0)||ed.includes(9))state='play';return;}
 if(state!=='play'){pad.mx=pad.my=0;pad.sh=0;if(state!=='dead')padUI(ed,L,dt,dn);return;}
 pad.scr='';if(bot.on)return;pad.mx=L[2]?L[0]:0;pad.my=L[2]?L[1]:0;
 for(const b of ed){
  if(b===9){dropKeys();openSet('play');return;}
  if(menu&&[14,12,15,13].includes(b)){press('','Digit'+([14,12,15,13].indexOf(b)+1));continue;}if(menu&&b===1){menu=null;continue;}
  if(offer&&(b===12||b===13)){answer(b===12);continue;}
  if(PM[b]){press(ACT[PM[b]][1],'');if(state!=='play')return;}
 }
 padAim(R,L);if(shake>pad.sh+2)rumble(shake/15,70+shake*12);pad.sh=shake;
}
/* the stick points, and a gentle pull helps it settle on whoever is nearly in line */
function padAim(R,L){
 const p=P,s=ws(curId());if(R[2]){pad.a=Math.atan2(R[1],R[0]);pad.d=p.aimG?60+R[2]*290:90+R[2]*210;pad.rt=rt;}else if(L[2]&&rt-pad.rt>.45&&!mouse.l&&!p.aimG){pad.a+=angDiff(Math.atan2(L[1],L[0]),pad.a)*.25;pad.d=150;}
 let a=pad.a,d=pad.d;
 if(padO.assist>0&&!p.aimG&&(R[2]||mouse.l)){const cone=.1+.3*padO.assist;let bs=1e9,t=null;for(const e of enemies){if(e.dead||e.inv>0||e.z>30||e.sealed)continue;const D=hyp(e.x-p.x,e.y-p.y);if(D>s.eff*1.15+e.r)continue;const q=Math.abs(angDiff(Math.atan2(e.y-p.y,e.x-p.x),pad.a)),w=cone+Math.atan2(e.r,Math.max(20,D));if(q>w)continue;const v=q/w+D/s.eff*.5;if(v<bs&&los(p.x,p.y,e.x,e.y)){bs=v;t=[e,q/w,D];}}
  if(t){const e=t[0],q=angDiff(Math.atan2(e.y-p.y,e.x-p.x),pad.a);a=pad.a+q*Math.min(1,padO.assist*1.35)*(1-t[1]*t[1]*.6);d=clamp(t[2],50,s.eff);}}
 mouse.x=p.x+Math.cos(a)*d-cam.x;mouse.y=p.y+Math.sin(a)*d-cam.y-18;
}
/* menus: the stick or the arrows jump to the nearest button that way */
const padList=()=>[...ui.querySelectorAll('button,input')].filter(e=>!e.disabled&&e.getClientRects().length);
function padFocus(e){if(!e)return;e.focus({preventScroll:true});if(!e.closest('.head'))e.scrollIntoView({block:'nearest'});const r=e.getBoundingClientRect();pad.fx=r.left+r.width/2;pad.fy=r.top+r.height/2;}
function padMove(k){
 const l=padList(),a=document.activeElement;if(!l.includes(a)){padFocus(l.reduce((b,e)=>{const r=e.getBoundingClientRect(),d=hyp(r.left+r.width/2-pad.fx,r.top+r.height/2-pad.fy);return!b||d<b[1]?[e,d]:b;},null)?.[0]);return;}
 if(a.type==='range'&&(k==='l'||k==='r')){a.value=+a.value+(k==='r'?5:-5);a.dispatchEvent(new Event('input',{bubbles:true}));return;}
 const A=a.getBoundingClientRect();let best=null,bs=1e9;for(const e of l){if(e===a)continue;const r=e.getBoundingClientRect(),v=k==='u'||k==='d',g=k==='r'?r.left-A.right:k==='l'?A.left-r.right:k==='d'?r.top-A.bottom:A.top-r.bottom;if(g<-6)continue;const s=v?Math.max(0,r.left-A.right,A.left-r.right):Math.max(0,r.top-A.bottom,A.top-r.bottom),c=v?Math.abs(r.left+r.width/2-A.left-A.width/2):Math.abs(r.top+r.height/2-A.top-A.height/2),q=Math.max(0,g)+s*3+c*.15;if(q<bs){bs=q;best=e;}}
 if(best){padFocus(best);sfx('ui',{v:.5,p:1.3});}
}
function padUI(ed,L,dt,dn){
 const early=performance.now()-uiAt<(state==='over'?350:600);
 if(state==='clear'&&seq.length){if(ed.length)skipSeq();return;}
 const scr=uiMode;if(pad.scr!==scr){pad.scr=scr;padFocus(ui.querySelector('.go')||padList()[0]);}
 const k=dn[12]||L[2]&&L[1]<-.7?'u':dn[13]||L[2]&&L[1]>.7?'d':dn[14]||L[2]&&L[0]<-.7?'l':dn[15]||L[2]&&L[0]>.7?'r':'';
 if(k!==pad.dir){pad.dir=k;pad.rp=.34;if(k)padMove(k);}else if(k&&(pad.rp-=dt)<=0){pad.rp=.1;padMove(k);}
 if((state==='clear'||state==='over')&&early)return;
 for(const b of ed){
  if(b===0){const a=document.activeElement;if(padList().includes(a)){if(a.tagName==='BUTTON')a.click();}else padMove('');}
  else if(b===1||b===9){if(state==='bag')closeUI();else if(state==='set')closeSet();else if(state==='rank')closeRank();else if(b===9){const s=ui.querySelector('[data-a=setOpen]');if(s)s.click();}}
  else if(b===3){const g=ui.querySelector('.go');if(g&&!g.disabled)g.click();}
  else if(b===8&&state==='bag')closeUI();
  else if(b===2&&state==='shop'){act('bulk',bulk===1?5:bulk===5?99:1);sfx('ui');}
  else if(b===4||b===5){const t=[...ui.querySelectorAll('.tabs button')],i=t.findIndex(x=>x.classList.contains('on'));if(t.length){const n=t[(i+(b===5?1:-1)+t.length)%t.length];n.click();const f=[...ui.querySelectorAll('.tabs button')].find(x=>x.classList.contains('on'));padFocus(f);}}
  if(state==='play'||pad.scr!==uiMode)return;
 }
}
addEventListener('gamepadconnected',e=>{pad.gp=e.gamepad;if(state==='play')say('게임패드 연결됨',1.6);});
/* a drawn key cap; returns its width */
function cap(t,x,y,h,c){t=t+'';const sz=h>20?14:13;ctx.font='bold '+sz+'px system-ui,"Malgun Gothic",sans-serif';const w=Math.max(h,Math.ceil(ctx.measureText(t).width)+12);ctx.fillStyle=c||'#fac775';rr(x,y,w,h,4);ctx.fill();ctx.fillStyle='#1a1406';ctx.textAlign='center';ctx.fillText(t,x+w/2,y+h/2+5);ctx.textAlign='left';return w;}
const capW=(t,h)=>{ctx.font='bold '+(h>20?14:13)+'px system-ui,"Malgun Gothic",sans-serif';return Math.max(h,Math.ceil(ctx.measureText(t+'').width)+12);};
const pickN=i=>dev==='pad'?['←','↑','→','↓'][i]:i+1;


let showR=store.get('wipeout3_range')!==false;
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
let vol=store.get('wipeout3_vol'),shk=store.get('wipeout3_shake');if(vol===null)vol=.7;if(shk===null)shk=RM?0:1;

/* ---------- sound: sfx.mp3 holds every sound one after another, SND says where */
const SND={"pistol":[[0.08,0.42],[0.58,0.42]],"smg":[[1.08,0.22],[1.38,0.22],[1.68,0.22]],"rifle":[[1.98,0.4],[2.46,0.4],[2.94,0.4]],"shotgun":[[3.42,0.75],[4.25,0.75]],"pump":[[5.08,0.288]],"sniper":[[5.448,1.3]],"rocket":[[6.828,0.85]],"boom":[[7.758,1.4],[9.238,1.4],[10.718,1.4]],"eshot":[[12.198,0.28],[12.558,0.28]],"slash":[[12.918,0.3],[13.298,0.3]],"hit":[[13.678,0.18],[13.938,0.18],[14.198,0.18],[14.458,0.18]],"crit":[[14.718,0.217],[15.015,0.217]],"die":[[15.313,0.4],[15.793,0.4],[16.273,0.4]],"hurt":[[16.753,0.35],[17.183,0.35]],"rel1":[[17.613,0.158]],"rel2":[[17.851,0.42]],"shell":[[18.351,0.12],[18.551,0.12]],"empty":[[18.751,0.055]],"coin":[[18.885,0.26],[19.225,0.246],[19.551,0.26]],"mat":[[19.891,0.2]],"rare":[[20.171,1.0]],"dash":[[21.251,0.3],[21.631,0.3]],"throw":[[22.011,0.25]],"bounce":[[22.341,0.208],[22.629,0.161]],"locker":[[22.87,0.6]],"gun":[[23.55,1.0]],"portal":[[24.63,1.5]],"ui":[[26.21,0.04]],"buy":[[26.331,0.4]],"forge":[[26.811,0.85],[27.741,0.85]],"special":[[28.671,2.0]],"deny":[[30.751,0.104]],"heal":[[30.935,0.7]],"roar":[[31.715,2.3]],"grunt":[[34.095,0.7]],"slam":[[34.875,0.9],[35.855,0.9]],"stun":[[36.835,1.2]],"warn":[[38.115,0.27]],"clear":[[38.465,1.5]],"dead":[[40.045,2.4]],"step":[[42.525,0.11],[42.715,0.11],[42.905,0.11],[43.095,0.11]],"heart":[[43.285,0.9]],"casing":[[44.265,0.25],[44.595,0.25]],"fire":[[44.925,0.692]]};
let AC=null,sBuf=null,sOut=null,sShift=0,sLive=0;const sLast={},sVar={};
function audioOn(){
 if(AC){if(AC.state==='suspended')AC.resume();return;}setTimeout(musicOn,0);
 const A=window.AudioContext||window.webkitAudioContext;if(!A)return;
 try{
  AC=new A();const c=AC.createDynamicsCompressor();c.threshold.value=-14;c.ratio.value=5;c.attack.value=.002;c.release.value=.14;sOut=AC.createGain();sOut.gain.value=vol;sOut.connect(c);c.connect(AC.destination);
  fetch(SFXURL).then(r=>r.arrayBuffer()).then(b=>AC.decodeAudioData(b)).then(b=>{const d=b.getChannelData(0),lim=b.sampleRate*.2|0;let i=0;while(i<lim&&Math.abs(d[i])<.04)i++;sShift=i<lim?i/b.sampleRate-SND.pistol[0][0]:0;sBuf=b;}).catch(()=>{});
 }catch(e){AC=null;}
}
/* o: x,y world place · v volume · p pitch · gap least seconds between two · w delay */
function sfx(k,o){
 if(!sBuf||!vol||sLive>40)return;o=o||{};const t=AC.currentTime+(o.w||0);if(t-(sLast[k]||-9)<(o.gap===undefined?.035:o.gap))return;
 let v=o.v===undefined?1:o.v,pan=0;if(o.x!==undefined&&P){const d=hyp(o.x-P.x,o.y-P.y);v*=Math.pow(clamp(1-d/950,0,1),1.4);pan=clamp((o.x-P.x)/620,-.8,.8);}if(v<.02)return;
 sLast[k]=t;const a=SND[k];let i=ri(0,a.length-1);if(a.length>1&&i===sVar[k])i=(i+1)%a.length;sVar[k]=i;
 const n=AC.createBufferSource(),g=AC.createGain();n.buffer=sBuf;n.playbackRate.value=(o.p||1)*rnd(.965,1.035);g.gain.value=v;n.connect(g);
 if(pan&&AC.createStereoPanner){const q=AC.createStereoPanner();q.pan.value=pan;g.connect(q);q.connect(sOut);}else g.connect(sOut);
 sLive++;n.onended=()=>sLive--;n.start(t,Math.max(0,a[i][0]+sShift),a[i][1]);
}
function hs(v){if(P&&P.bl)return;if(v>=.05||rt-hsT>.12){stop=Math.max(stop,v);hsT=rt;}}
function light(x,y,r,c,life){if(lights.length<60)lights.push({x,y,r,c,life,max:life});}
function spray(x,y,a,sp,n,v,col,z){if(parts.length>700)return;for(let i=0;i<n;i++){const b=a+rnd(-sp,sp),q=rnd(v*.35,v);parts.push({x,y,z:z||rnd(12,24),vx:Math.cos(b)*q,vy:Math.sin(b)*q,vz:rnd(10,110),life:rnd(.2,.5),max:.5,col,size:rnd(2,4)});}}
function spark(x,y,a,sp,n,v){for(let i=0;i<n;i++){const b=a+rnd(-sp,sp),q=rnd(v*.4,v);parts.push({spark:1,x,y,z:20,vx:Math.cos(b)*q,vy:Math.sin(b)*q,vz:0,life:rnd(.08,.18),max:.18,col:'#ffe9a8',size:2});}}
function puff(x,y,n,v,col,size,z){for(let i=0;i<n;i++){const b=rnd(0,TAU);parts.push({puff:1,x,y,z:z||2,vx:Math.cos(b)*rnd(.2,1)*v,vy:Math.sin(b)*rnd(.2,1)*v*.7,vz:rnd(10,40),life:rnd(.3,.7),max:.7,col,size:size*rnd(.6,1.2)});}}
function newGun(id){const lv={};WP[id].mods.forEach(m=>lv[m]=0);const g={lv,sp:null,sp2:null,mas:0,mag:0,res:0};if(WP[id].dur)g.dur=WP[id].dur;return g;}
function newPlayer(){
 const p={x:0,y:0,r:10,aim:0,face:1,walk:0,moving:false,cd:0,mcd:0,gcd:0,inv:0,flash:0,rel:0,recoil:0,ramp:0,shots:0,side:1,dashT:0,dashCd:0,dvx:0,dvy:0,swing:null,combo:0,comboT:0,
  gold:0,hp:100,gren:3,cur:2,prev:2,slots:[null,null,'pistol'],guns:{pistol:newGun('pistol'),shove:newGun('shove')},melee:'shove',lastW:'pistol',mats:{},st:{},bag:{cap:2,med:0,am:{}}};
 for(const k in MAT)p.mats[k]=0;for(const s of STATS)p.st[s.k]=0;
 return p;
}
function recalc(p){
 const s=p.st;
 const o=P;P=p;p.maxHp=100+6*s.hp;p.armor=eff('armor');p.dmgMul=1+eff('dmg');p.rateMul=1+eff('rate');p.critCh=.05+eff('crit');p.critMul=1.5+eff('critD');
 p.area=1+eff('area');p.rng=1+eff('range');p.relMul=1+eff('reload');p.spd=170*(1+eff('spd'));p.maxHp=Math.round((p.maxHp+12*tr('s3'))*(1+.02*meta.inf));p.dmgMul*=1+.02*meta.inf;p.dashMax=1;p.grenMax=3+s.gren;
 p.luck=eff('luck');p.greed=eff('greed');p.leech=eff('leech');p.regen=eff('regen');P=o;
}
/* derived weapon numbers: every mod level lives on the gun itself */
function ws(id){
 const w=WP[id],g=P.guns[id],l=k=>g.lv[k]||0,u=k=>l(k)?soft(UP[k][0]*eL(l(k))/1.3,UP[k][1],UP[k][2]):0,sp=k=>g.sp===k||g.sp2===k;
 if(w.blade)return{dmg:w.dmg*(1+u('mdmg'))*(1+.02*g.mas)*(1+eff('melee'))*(1+.08*tr('k4')),chg:w.chg/(1+u('kchg')),len:1+u('klen'),echo:u('kecho'),cd:1,R:w.R*(1+u('klen'))};
 if(w.mel)return{dmg:w.dmg*(1+u('mdmg'))*(1+.02*g.mas)*(1+eff('melee')),cd:w.cd/((1+u('mspd'))*P.rateMul),R:w.R*(1+u('mreach')),durMax:Math.round((w.dur||0)*(1+u('mdur'))),kb:w.kb};
 const rng=(1+u('scope')+(w.mods.includes('scope')?0:u('stock'))+u('choke')+.4*u('scopeC'))*P.rng;
 return{
  dmg:w.dmg*(1+u('dmg')+u('head'))*(1+.02*g.mas)*(sp('blue')?1.5:1),
  rate:w.rate*(1+u('rate')+u('bolt'))*P.rateMul*(sp('dual')?1.8:sp('auto')?2.2:1),
  mag:Math.round((w.mag+w.mu*u('mag')+Math.floor(l('tube')/10))*(sp('dual')||sp('auto')?2:sp('drum')?2.5:1)),
  load:w.load/((1+u('load')+.4*u('bolt'))*P.relMul),
  eff:w.eff*T*rng,max:w.max*T*rng,fall:w.fall||.5,
  spd:w.spd*(1+Math.min(.4,.015*(l('pierce')+l('tube')))),pierce:(w.pr||0)+Math.min(4,Math.floor(l('pierce')/10)),
  spr:w.spr*Math.max(.35,Math.pow(.975,l('scope')))*Math.max(.35,Math.pow(.97,l('stock')))*Math.max(.35,Math.pow(.975,l('choke'))),
  crit:u('scopeC')+1.5*u('scope'),boom:w.boom?w.boom*(1+u('powder')):0,num:w.num||1,burst:1+Math.min(3,Math.floor(l('tube')/10))
 };
}
const curId=()=>P.slots[P.cur];
const resMax=id=>Math.round((WP[id].res||0)*(1+.02*(P.guns[id].lv.mag||0)));
function fillGun(id,f){if(WP[id].mel)return;const g=P.guns[id];g.mag=ws(id).mag;if(WP[id].res)g.res=Math.min(resMax(id),Math.round(g.res+resMax(id)*f));}
function selectSlot(i){if(P.carry&&i!==2)return;if(!P.slots[i]||i===P.cur)return;P.prev=P.cur;P.cur=i;P.rel=0;P.ramp=0;if(tr('g1')&&!(P.swC>rt)){P.swT=rt+2;P.swC=rt+3.5;}P.cd=Math.max(P.cd,.1);rangeT=.7;sfx('empty',{p:.8});}
function gainGun(id){
 if(P.guns[id]){const g=P.guns[id];if(g.mas<10){g.mas++;say(WP[id].n+' 숙련도 +1 (피해 +2%)',1.6);}else addMat('scrap',12);addMat('scrap',4);fillGun(id,.4);return;}
 P.guns[id]=newGun(id);P.guns[id].mas=meta.mas[id]||0;fillGun(id,1);
 if(WP[id].blade){if(state==='play'&&floorN===1&&!bot.on){knifeScene();return;}say('칼 획득! 적이 있는 쪽으로 대쉬하면 벤다',2.8);sfx('special',{v:.7});if(state!=='play')tab='armory';return;}
 const mel=WP[id].mel,free=P.slots.indexOf(null);
 if(!mel&&free>=0){P.slots[free]=id;P.prev=P.cur;P.cur=free;P.rel=0;rangeT=1.2;say(WP[id].n+' 획득! '+ROLE[id][0],2);return;}
 if(state!=='play'){tab='armory';return;}
 if(offer)answer(false);offer={id,slot:P.cur<2?P.cur:0,t:8};
}
function addMat(k,n){P.mats[k]+=n;if(k==='frag'&&P.mats.frag>=3){P.mats.frag-=3;P.mats.core++;say('코어 조각 3개로 무기 코어 완성!',2.4);sfx('special');}const f=feed.find(f=>f.k===k&&f.t>.4);if(f){f.v+=n;f.t=2.6;}else feed.push({k,v:n,t:2.6});if(feed.length>7)feed.shift();}
/* favours parts for guns you carry, and backs off from parts you already hoard */
function wantedPart(){
 if(Math.random()<.18)return pick(PARTS);
 const own=P.slots.filter(Boolean).concat(P.melee,P.guns.knife?'knife':[]).filter(k=>WP[k].mods.length),id=Math.random()<.78?pick(own):pick(Object.keys(P.guns).filter(k=>WP[k].mods.length)),c=WP[id].mods.map(m=>MOD[m].m),w=c.map(k=>1/(1+P.mats[k]/10));
 let q=Math.random()*w.reduce((a,b)=>a+b,0);for(let i=0;i<c.length;i++)if((q-=w[i])<0)return c[i];return c[0];
}

/* ---------- map ---------- */
const idx=(x,y)=>y*W+x;
function isWallT(x,y){return x<0||y<0||x>=W||y>=H||grid[y*W+x]>0;}
function isWall(px,py){const x=Math.floor(px/T),y=Math.floor(py/T);return isWallT(x,y)&&!(x>=0&&y>=0&&x<W&&y<H&&grid[y*W+x]===7);}
function feet(px,py){return isWallT(Math.floor(px/T),Math.floor(py/T));}
function losF(x0,y0,x1,y1){const n=Math.ceil(hyp(x1-x0,y1-y0)/10);for(let i=1;i<n;i++)if(feet(x0+(x1-x0)*i/n,y0+(y1-y0)*i/n))return false;return true;}
function carve(x,y,w,h){for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)if(i>0&&j>0&&i<W-1&&j<H-1)grid[idx(i,j)]=0;}
/* ---------- run, floors and records ----------
   run.floors[n]: seed (same map every visit), n = visits whose loot was kept, loot = ids already paid out */
const REP=[.2,.16,.13,.1,.08,.07,.05,.04,.03,.03];
let run={top:1,floors:{}},cur=null,SNAP='',subs=[],objs=[],ally=null,home=null,curse=false,cracks=[],crackHp={},deadT=0,res=null;
let rec=store.get('wipeout_rec')||{};
const fl=n=>run.floors[n]||(run.floors[n]={seed:Math.floor(Math.random()*2147483647),n:0,loot:{},box:{},sub:{},all:0,clear:0,att:0,gv:5});
const repRate=f=>f.n>0?(REP[f.n-1]||0):1;
const budget=()=>90+32*floorN;
/* replays round by chance, so a 3% payout really is 3% */
const coins=(x,y,g,n)=>{n=Math.min(n,g);for(let i=0;i<n;i++)drop(x,y,'gold',Math.floor(g/n)+(i<g%n?1:0));};
const gq=(pk,v)=>pk===1?Math.max(1,Math.round(v)):Math.floor(v+Math.random());
const GRADE=['—','B','A','S','SS','SSS'];
function mulberry(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}

function carveRoom(r){
 carve(r.x,r.y,r.w,r.h);const fill=(x,y,w,h)=>{for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)grid[idx(i,j)]=1;};
 if(r.shape==='L'){const w=Math.floor(r.w*.4),h=Math.floor(r.h*.4);fill(RNG()<.5?r.x:r.x+r.w-w,RNG()<.5?r.y:r.y+r.h-h,w,h);}
 if(r.shape==='+'){const w=Math.max(2,Math.floor(r.w*.26)),h=Math.max(2,Math.floor(r.h*.26));for(const a of[r.x,r.x+r.w-w])for(const b of[r.y,r.y+r.h-h])fill(a,b,w,h);}
}
/* returns the cells it walked, so a cracked wall can be fitted into the fresh part */
function link(a,b,cw){
 const p=[];let x=a.cx,y=a.cy;const old=grid.slice();
 const sx=()=>{const d=Math.sign(b.cx-x);while(x!==b.cx){p.push([x,y,1]);carve(x,y,cw,cw);x+=d;}},sy=()=>{const d=Math.sign(b.cy-y);while(y!==b.cy){p.push([x,y,0]);carve(x,y,cw,cw);y+=d;}};
 if(RNG()<.5){sx();sy();}else{sy();sx();}carve(x,y,cw,cw);return{p,old};
}
function plug(l){
 const ok=l.p.filter(([x,y,h])=>h?l.old[idx(x,y)]&&l.old[idx(x,y+1)]&&isWallT(x,y-1)&&isWallT(x,y+2)&&!isWallT(x-1,y)&&!isWallT(x+1,y):l.old[idx(x,y)]&&l.old[idx(x+1,y)]&&isWallT(x-1,y)&&isWallT(x+2,y)&&!isWallT(x,y-1)&&!isWallT(x,y+1));
 if(!ok.length)return null;const[x,y,h]=ok[Math.floor(ok.length/2)];
 const c=h?[[x,y],[x,y+1]]:[[x,y],[x+1,y]];for(const[i,j]of c)grid[idx(i,j)]=2;return c;
}
function genMap(){for(let i=0;i<200;i++)if(tryMap(i))return;}
function tryMap(tryN){
 crates=new Map();if((fl(floorN).gv||0)>4&&tryN<130)return rhythm(tryN);
 const N=floorN,boss=N%5===0;W=Math.round(soft(58+N*4,98,24));H=Math.round(soft(46+N*3,74,20));
 grid=new Uint8Array(W*H).fill(1);explored=new Uint8Array(W*H);rooms=[];cracks=[];crackHp={};
 const gv=fl(N).gv,style=gv&&tryN<28?boss?pick(['spine','free','split']):pick(['spine','ring','hub','split','free']):'free',side=RNG()<.5;
 /* each floor picks a shape, so two floors rarely feel like the same scatter of rooms */
 const fits=(x,y,w,h)=>{const u=(x+w/2)/W,v=(y+h/2)/H;return style==='spine'?Math.abs(v-(.5+.24*Math.sin(u*6.3+(side?0:3.1))))<.17:style==='ring'?hyp((u-.5)/.5,(v-.5)/.5)>.56:style==='split'?Math.abs(u-.5)>.13:true;};
 const put=(kind,w,h,shape,at)=>{for(let t=0;t<80;t++){const x=at&&at.x!==undefined?at.x:ri(2,W-w-4),y=at&&at.y!==undefined?at.y:ri(2,H-h-4);if(!at&&!fits(x,y,w,h))continue;if(rooms.some(r=>x<r.x+r.w+3&&x+w+3>r.x&&y<r.y+r.h+3&&y+h+3>r.y))continue;const r={x,y,w,h,kind,shape,cx:Math.floor(x+w/2),cy:Math.floor(y+h/2)};rooms.push(r);return r;}return null;};
 if(boss){const r=put('boss',24,17,'',gv?{x:side?2:W-28}:undefined);if(!r)return false;r.boss=1;}
 const halls=1+(N>=6)+(N>=12)-(boss?1:0),total=Math.round(soft(6.5+N*.6,12.5,5));
 for(let i=0;i<halls;i++){const w=ri(19,26),h=ri(13,18);if(!put('hall',w,h,pick(['','L','+','']),style==='hub'&&!i?{x:Math.floor((W-w)/2),y:Math.floor((H-h)/2)}:undefined)&&i===0&&!boss)return false;}
 let st=put('mid',ri(9,12),ri(8,10));if(!st)return false;
 const sec=N>=3&&RNG()<.4&&put('secret',12,9);if(sec)sec.secret=1;
 const rest=(N%5===4||N>2&&!boss&&RNG()<.3)&&put('small',8,7);if(rest)rest.rest=1;
 while(rooms.length<total+(sec?1:0)){const s=RNG();if(!(s<.38?put('small',ri(6,8),ri(5,7)):put('mid',ri(10,16),ri(8,12),pick(['','','L','+']))))break;}
 if(gv){const b=rooms.find(r=>r.boss),c=b||{cx:W/2,cy:H/2};st=rooms.filter(r=>r.kind==='mid').sort((p,q)=>hyp(q.cx-c.cx,q.cy-c.cy)-hyp(p.cx-c.cx,p.cy-c.cy))[0];if(st.shape)st.shape='';}
 rooms.splice(rooms.indexOf(st),1);rooms.unshift(st);rooms.forEach(carveRoom);
 const open=rooms.filter(r=>!r.secret),conn=[st],left=open.slice(1),deg=new Map(open.map(r=>[r,0])),pairs=[];
 const dist=(a,b)=>Math.abs(a.cx-b.cx)+Math.abs(a.cy-b.cy),join=(a,b)=>{pairs.push([a,b]);deg.set(a,deg.get(a)+1);deg.set(b,deg.get(b)+1);},linked=(a,b)=>pairs.some(p=>p[0]===a&&p[1]===b||p[0]===b&&p[1]===a);
 while(left.length){let bd=1e9,A,B;for(const r of left)for(const c of conn){const d=dist(r,c)+(gv&&(c.boss||r.boss&&c===st)?500:0)+(gv&&r.boss&&left.length>1?900:0);if(d<bd){bd=d;A=c;B=r;}}link(A,B,A.kind==='hall'||B.kind==='hall'||RNG()<.3?3:2);join(A,B);conn.push(B);left.splice(left.indexOf(B),1);}
 /* no pointless dead ends: each gets a second way out, open or behind a cracked wall */
 const walls=[];
 for(const r of open.slice(1)){if(deg.get(r)>1||r.boss)continue;const c=open.filter(o=>o!==r&&!linked(o,r)&&!o.boss).sort((a,b)=>dist(a,r)-dist(b,r))[0];if(!c||dist(c,r)>50)continue;const crack=walls.length<3&&(walls.length===0||RNG()<.5),l=link(r,c,2);join(r,c);if(crack)walls.push(l);}
 if(!walls.length){const o=open.filter(r=>!r.boss),a=pick(o),b=o.filter(r=>r!==a&&!linked(a,r)).sort((x,y)=>dist(x,a)-dist(y,a))[0];if(b)walls.push(link(a,b,2));}
 let sl=null;if(sec){const c=open.filter(r=>!r.boss&&!r.rest).sort((a,b)=>dist(a,sec)-dist(b,sec))[0];sl=link(sec,c,2);}
 for(const l of walls){const c=plug(l);if(c)cracks.push({c});}
 if(sl){const c=plug(sl);if(!c)return false;cracks.push({c,secret:1});}
 if(gv>2)shorten(open,sec?[sec]:[]);
 if(!cracks.length&&tryN<40)return false;
 for(const r of rooms){
  if(r.boss){for(const[px,py]of[[5,3],[17,3],[5,12],[17,12]])for(let a=0;a<2;a++)for(let b=0;b<2;b++)grid[idx(r.x+px+a,r.y+py+b)]=1;continue;}
  if(r===st||r.rest||r.secret||r.kind==='small')continue;
  const pil=(x,y,s)=>{for(let a=0;a<s;a++)for(let b=0;b<s;b++){const i=x+a,j=y+b;if(Math.abs(i-r.cx)>1||Math.abs(j-r.cy)>1)grid[idx(i,j)]=1;}};
  if(r.kind==='hall'){const m=ri(0,2);if(m===0)for(const fx of[.25,.7])for(const fy of[.25,.65])pil(r.x+Math.floor(r.w*fx),r.y+Math.floor(r.h*fy),2);else if(m===1)for(let i=3;i<r.w-3;i+=5){pil(r.x+i,r.y+3,1);pil(r.x+i,r.y+r.h-4,1);}else for(let k=6;k--;)pil(ri(r.x+2,r.x+r.w-4),ri(r.y+2,r.y+r.h-4),ri(1,2));}
  else for(let k=ri(0,2);k--;)pil(ri(r.x+2,r.x+r.w-4),ri(r.y+2,r.y+r.h-4),ri(1,2));
 }
 const D=bfs(st.cx,st.cy);if(open.some(r=>D[idx(r.cx,r.cy)]<0))return false;if(sec&&D[idx(sec.cx,sec.cy)]>=0)return false;
 for(const r of open)r.d=D[idx(r.cx,r.cy)];
 if(gv>3&&tryN<150&&open.filter(r=>r!==st&&!r.boss&&!r.rest).length<(boss?4:3))return false;
 if(gv>3&&boss&&tryN<150){const b=rooms.find(r=>r.boss);if(open.some(r=>r.d>b.d))return false;}
 for(const r of open)r.dead=deg.get(r)<2&&r!==st;
 return true;
}
function breakWall(tx,ty){
 if(lock)return;const c=cracks.find(c=>!c.open&&c.c.some(([x,y])=>x===tx&&y===ty));if(!c)return;c.open=true;
 for(const[x,y]of c.c){grid[idx(x,y)]=0;explored[idx(x,y)]=0;const px=(x+.5)*T,py=(y+.5)*T;puff(px,py,9,120,'#8d93a8',11);burst(px,py,'#6b7090',12,220,.7,5);}
 const[x,y]=c.c[0];reveal(Math.floor(P.x/T),Math.floor(P.y/T));reveal(x,y);flowT=0;sfx('boom',{x:x*T,y:y*T,v:.7,p:1.25});shake=Math.max(shake,8);hs(.05);
 say(c.secret?'비밀방 발견!':'지름길이 열렸다!',1.6);cur.score+=200;
}
function breakNear(x,y,R){if(lock)return;for(const c of cracks)if(!c.open)for(const[i,j]of c.c)if(hyp((i+.5)*T-x,(j+.5)*T-y)<R+16){breakWall(i,j);break;}}

/* ---------- rare targets ---------- */
const TRAIT={fast:'질풍',armor:'철갑',vamp:'흡혈',frost:'서리',split:'분신',call:'소환',bomb:'폭탄'};
const RNAME=['외눈이','송곳니','뼈다귀','쇠주먹','먹보','독니','까마귀','불도장','칼날귀','벼락코','돌머리','꼬리표'];
const trt=(e,k)=>e.trait===k||e.trait2===k;
function makeRare(e,k,name){
 const hm=e.maxHp/ET[e.type].hp;e.elite=true;e.rare=name;e.trait=k;e.r*=1.2;e.s*=1.2;e.hp=e.maxHp=(95+ET[e.type].hp*1.5)*hm;e.gw=5;e.dmg*=1.15;if(k==='fast')e.spd*=1.3;e.trT=3;
}
function stepRare(e,dt,d){
 e.trT-=dt;
 if(trt(e,'vamp')&&d<190&&e.hp<e.maxHp){e.hp=Math.min(e.maxHp,e.hp+e.maxHp*.022*dt);if(Math.random()<dt*8)parts.push({x:P.x+rnd(-8,8),y:P.y,z:20,vx:(e.x-P.x)*1.6,vy:(e.y-P.y)*1.6,vz:10,life:.5,max:.5,col:'#ff5a6a',size:4});}
 if(trt(e,'frost')&&d<135)P.frost=.25;
 if(trt(e,'call')&&e.trT<=0){e.trT=7;if(enemies.filter(o=>o.by===e).length<3){for(const o of wave(e.x,e.y,1,40,110))o.by=e;sfx('grunt',{x:e.x,y:e.y,p:1.3});}}
 if(trt(e,'bomb')&&e.trT<=0&&e.see){e.trT=3.6;const[lx,ly]=lead(.7);lob(e,lx,ly,62,e.dmg*1.2,1.05,e.rare+'의 폭탄');}
}
/* extra enemies: no id, so they never count for 전멸 */
function wave(x,y,n,r0,r1,types){
 const out=[],av=(types||['grunt','runner','gunner','axer']).filter(k=>floorN>=ET[k].from);
 for(let t=0;t<n*14&&out.length<n;t++){const a=rnd(0,TAU),q=rnd(r0,r1),ex=x+Math.cos(a)*q,ey=y+Math.sin(a)*q;if(blocked(ex,ey,12)||!flow||flow[idx(Math.floor(ex/T),Math.floor(ey/T))]<0)continue;spawnEnemy(pick(av),ex,ey,false);const e=enemies[enemies.length-1];e.awake=true;e.gw=.25;e.hop=.3;e.extra=1;puff(ex,ey,6,70,'#8d93a8',8);out.push(e);}
 return out;
}

/* ---------- side missions ---------- */
const SUB={
 rescue:{g:'haul',n:'인질 구출',d:'인질을 풀어 대피소까지 호위. 멀수록 보상이 큼'},ore:{g:'haul',n:'광물 운반',d:'광물을 수송 지점까지 운반. 멀수록 보상이 큼'},deliver:{g:'haul',n:'배달',d:'잃어버린 짐을 찾아 상인에게'},
 hold:{g:'stand',n:'버티기',d:'신호기 곁에서 버티기. 난이도를 고름'},nohit:{g:'stand',n:'도전의 토템',d:'방 안에서 한 대도 안 맞고 전부 처치'},
 bomb:{g:'bomb',n:'금고 폭파',d:'폭탄을 터질 때까지 지키기. 다가가면 수리'},thief:{g:'thief',n:'보물 고블린',d:'도망치기 전에 잡기'},altar:{g:'altar',n:'저주 제단',d:'저주받은 정예 처치'}
};
const subCount=n=>n<6?1:n<11?2:3;
/* a sealed strong-room behind a normal wall; only the mission bomb opens it */
function vault(){
 const solid=(x,y,w,h)=>{if(x<1||y<1||x+w>W-1||y+h>H-1)return false;for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)if(grid[idx(i,j)]!==1)return false;return true;},open=(x,y,w,h)=>{for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)if(isWallT(i,j))return false;return true;};
 const rs=rooms.filter((r,i)=>i&&!r.boss&&!r.secret&&!r.rest&&!r.mini&&!r.des&&r.kind!=='small').sort((a,b)=>b.w*b.h-a.w*a.h),VWd=7,VHt=4;
 for(const r of rs){const c=[];
  for(let x=r.x+1;x<r.x+r.w-2;x++){c.push([x-3,r.y-2-VHt,[[x,r.y-1],[x+1,r.y-1],[x,r.y-2],[x+1,r.y-2]],x,r.y,2,2,x+1,r.y+1.3]);c.push([x-3,r.y+r.h+2,[[x,r.y+r.h],[x+1,r.y+r.h],[x,r.y+r.h+1],[x+1,r.y+r.h+1]],x,r.y+r.h-2,2,2,x+1,r.y+r.h-1]);}
  for(let y=r.y+1;y<r.y+r.h-2;y++){c.push([r.x-2-VWd,y-1,[[r.x-1,y],[r.x-1,y+1],[r.x-2,y],[r.x-2,y+1]],r.x,y,2,2,r.x+1.2,y+1]);c.push([r.x+r.w+2,y-1,[[r.x+r.w,y],[r.x+r.w,y+1],[r.x+r.w+1,y],[r.x+r.w+1,y+1]],r.x+r.w-2,y,2,2,r.x+r.w-1.2,y+1]);}
  c.sort(()=>RNG()-.5);
  for(const[vx,vy,door,ox,oy,ow,oh,bx,by]of c)if(solid(vx-1,vy-1,VWd+2,VHt+2)&&door.every(([a,b])=>grid[idx(a,b)]===1)&&open(ox,oy,ow,oh)){
   carve(vx,vy,VWd,VHt);for(const i of[1,3,5])boxes.push({x:(vx+i+.5)*T,y:(vy+.62)*T,k:'locker',bank:1});
   return{door,r,x:bx*T,y:by*T};}
 }
 return null;
}
function openVault(s){
 for(const[x,y]of s.door){grid[idx(x,y)]=0;explored[idx(x,y)]=0;const px=(x+.5)*T,py=(y+.5)*T;puff(px,py,9,120,'#8d93a8',11);burst(px,py,'#ffcf4a',10,220,.7,5);}
 s.open=1;reveal(Math.floor(P.x/T),Math.floor(P.y/T));for(const[x,y]of s.door)reveal(x,y);flowT=0;sfx('boom',{v:.8,p:.9});shake=Math.max(shake,12);
}
function setupSubs(reach){
 subs=[];objs=[];ally=null;curse=false;const g={},free=rooms.filter((r,i)=>i&&!r.boss&&!r.secret&&!r.rest&&!r.mini&&!r.calm&&!r.trap&&!['jail','bridge','trench','ring'].includes(r.des)).sort(()=>RNG()-.5);
 const room=big=>{let i=big?free.findIndex(r=>r.kind!=='small'):0;if(i<0)i=0;const r=free.length>1?free.splice(i,1)[0]:free[0];return r;};
 const obj=(k,s,big)=>{const r=room(big),q=spot(r,reach)||{x:(r.cx+.5)*T,y:(r.cy+.5)*T},o={k,x:q.x,y:q.y,s};objs.push(o);return o;};
 const keys=Object.keys(SUB).sort(()=>RNG()-.5);
 for(const k of keys){if(subs.length>=subCount(floorN))break;if(g[SUB[k].g])continue;const bank=k==='bomb'?vault():null;if(k==='bomb'&&!bank)continue;g[SUB[k].g]=1;const s={k,i:subs.length,st:0,c:0,need:1};subs.push(s);
  if(k==='rescue')obj('cage',s);if(k==='ore')obj('ore',s);if(k==='deliver'){obj('parcel',s);obj('trader',s);}if(k==='altar'){obj('altar',s);s.need=Math.min(6,3+Math.floor(floorN/4));}
  if(k==='hold'){obj('beacon',s,1);s.need=Math.min(60,35+floorN*2);}if(k==='nohit'){free.sort((a,b)=>b.w*b.h-a.w*a.h);const o=obj('totem',s);free.sort(()=>RNG()-.5);s.need=1;s.tries=3;s.mode=RNG()<.5?'pick':'dice';s.rw=pick(['gold','mat','spec']);s.nm=s.mode==='pick'?'도전의 토템':'혼돈의 토템';}if(k==='bomb'){s.door=bank.door;s.T=24+Math.min(10,floorN);s.tries=2;const i=free.indexOf(bank.r);if(i>=0&&free.length>1)free.splice(i,1);objs.push({k:'site',x:bank.x,y:bank.y,s});}
  if(k==='thief'){const o=obj('x',s);objs.pop();spawnEnemy('thief',o.x,o.y,false);const e=enemies[enemies.length-1];e.sub=s;e.extra=1;}
 }
 const rr=rooms.find(r=>r.rest);if(rr){objs.push({k:'fire',x:(rr.cx-1)*T,y:(rr.cy+.5)*T},{k:'anvil',x:(rr.cx+2)*T,y:(rr.cy+.5)*T});}
}
function subDone(s,own,m){m=m||1;
 if(s.st)return;s.st=1;const f=fl(floorN),k=f.sub[s.i]?repRate(f):1;cur.score+=Math.round(1200*(1+.1*(floorN-1)));sfx('special',{v:.8});slow=Math.max(slow,.3);
 if(own)return;say('임무 성공: '+SUB[s.k].n+(m>1?' · 거리 보상 ×'+m:''),2.2);const g=Math.round(budget()*.35*k*m);if(m>1)cur.score+=Math.round(900*(m-1)*(1+.1*(floorN-1)));coins(P.x,P.y-10,g,8);
 for(let i=0;i<Math.round(4*m);i++)if(Math.random()<k)drop(P.x,P.y-10,wantedPart(),1);if(floorN>2)for(let i=0;i<Math.round(m);i++)if(Math.random()<k)drop(P.x,P.y-10,'prec',1);if(floorN>7&&Math.random()<Math.min(1,.35*m)*k)drop(P.x,P.y-10,'alloy',1);
}
function subFail(s,t){if(s.st)return;s.st=-1;say(t,2.4);sfx('deny',{v:2});}
const OBJ={
 cage:{t:'인질 풀어 주기'},ore:{t:'광물 들기'},parcel:{t:'짐 줍기'},trader:{t:'짐 전해 주기'},altar:{t:'저주 받기'},beacon:{t:'신호기 켜기'},totem:{t:'도전 시작'},site:{t:'폭탄 설치하고 지키기'},fire:{t:'쉬기 (체력 40%)'},anvil:{t:'수리'}
};
const usable=o=>!o.off&&!(o.k==='trader'&&!P.parcel);
const objLabel=o=>o.k==='altar'&&!enemies.some(e=>!e.dead&&!e.extra)?'저주 받기 · 정예 '+Math.min(6,3+Math.floor(floorN/4))+'마리가 연달아 나옵니다':o.k==='anvil'?(()=>{const c=repCost();return c.n?`${WP[P.melee].n} 수리 ${c.g}G · 고철 ${c.s}`:'수리할 필요 없음';})():OBJ[o.k].t;
/* alert: the longer you stay the harder they look for you */
const ALERT=[.5,.95,1.4];
function stepAlert(dt){
 const p=P,c=cur;if(floorN<4||portalOpen&&c.all||subs.some(s=>s.on&&!s.st&&s.k!=='altar')||lock||gate||enemies.some(e=>e.big&&e.awake&&!e.dead))return;
 c.al=(c.al||0)+dt*(threat()>=15?1.6:1)*(ftNow()==='gold'?1.6:1);const st=c.as||0,nx=st<3?ALERT[st]*c.par:c.an;
 if(!c.aw&&c.al>nx-6){c.aw=1;c.sq=squadSpots(st===1?2:1);say(st<1?'1차 정찰조가 온다! 화살표 쪽을 막아라':st<2?'2차 타격조가 양쪽에서 온다!':'추격조가 냄새를 맡았다…',2.6);sfx('heart');sfx('roar',{p:.6,v:.35});}
 if(c.al<nx)return;c.aw=0;c.as=Math.min(3,st+1);if(c.as===3)c.an=c.al+50;
 const got=squadGo(st);
 if(got){shake=Math.max(shake,6);sfx('roar',{v:.6});say(st<1?'1차 정찰조 '+got+'명!':st<2?'2차 타격조 '+got+'명!':'추격조다! 빨리 끝내라',1.8);}
}
/* never send the player back over cleared ground: the drop-off is a nearby room that still has foes in it */
function ahead(){
 const D=bfs(Math.floor(P.x/T),Math.floor(P.y/T)),c=[];
 rooms.forEach((r,i)=>{if(r.secret||r.boss)return;let q=null,b=1e9;for(let y=r.y+1;y<r.y+r.h-1;y++)for(let x=r.x+1;x<r.x+r.w-1;x++){const d=D[idx(x,y)],m=Math.abs(x-r.cx)+Math.abs(y-r.cy);if(d>=0&&m<b&&!isWallT(x,y)&&!isWallT(x,y-1)&&!isWallT(x+1,y)&&!isWallT(x-1,y)){b=m;q={x:(x+.5)*T,y:(y+.5)*T,d};}}
  if(!q||q.d<9)return;const n=enemies.filter(e=>!e.dead&&!e.extra&&e.x>r.x*T&&e.x<(r.x+r.w)*T&&e.y>r.y*T&&e.y<(r.y+r.h)*T).length;c.push({x:q.x,y:q.y,s:(n?0:70)+q.d+(objs.some(o=>!o.off&&o.k!=='trader'&&hyp(o.x-q.x,o.y-q.y)<60)?25:0)});});
 c.sort((a,b)=>a.s-b.s);return c[0]||{x:P.x,y:P.y+40};
}
const doomType=()=>{const l=['axer','brute','spray','shotter','shield','flamer'].filter(k=>floorN>=ET[k].from);return pick(l.length?l:['grunt']);};
function doomAt(t,x,y){spawnEnemy(t,x,y,true);const d=enemies[enemies.length-1];Object.assign(d,{extra:1,doom:1,cursed:1,gw:d.gw*.5});d.maxHp*=1.4;d.hp=d.maxHp;d.dmg*=1.3;d.spd*=1.2;return d;}
/* one asleep in each room that still has foes, nearest first; whoever is left over comes later, one at a time */
function doomPlace(s,o){
 const D=bfs(Math.floor(P.x/T),Math.floor(P.y/T)),here=roomOf(o),c=rooms.filter(r=>r!==here&&!r.secret&&!r.rest&&!r.boss&&D[idx(r.cx,r.cy)]>=0&&enemies.some(e=>!e.dead&&!e.extra&&inRoom(r,e,0))).sort((a,b)=>D[idx(a.cx,a.cy)]-D[idx(b.cx,b.cy)]);
 for(let i=0;i<s.need&&i<c.length;i++){const q=spot(c[i],D);if(q)doomAt(doomType(),q.x,q.y);}
}
function objUse(o){
 const s=o.s;sfx('ui');light(o.x,o.y-20,120,'255,210,120',.3);
 if(o.k==='cage'){o.off=1;sfx('locker');ally={x:o.x,y:o.y+6,r:9,s:1,hp:90*(1+.1*floorN),maxHp:90*(1+.1*floorN),walk:0,face:1,off:0,hitT:0,sub:s};home=pickHomes();say(homeSay(),3);for(const e of enemies)if(hyp(e.x-o.x,e.y-o.y)<320)wake(e);}
 else if(o.k==='ore'){o.off=1;P.carry=o;if(!o.sent){o.sent=1;home=pickHomes();}P.cur=2;P.rel=0;sfx('gun');say('권총만 쓸 수 있습니다 (F로 내려놓기). '+homeSay(),3.2);}
 else if(o.k==='parcel'){o.off=1;P.parcel=1;{const l=(pickHomes(),homes),q=l[l.length-1],t=objs.find(o=>o.k==='trader');t.x=q.x;t.y=q.y;s.m=q.m;}sfx('gun');say('상인에게 가져다주세요 (거리 보상 ×'+s.m+')',2.4);}
 else if(o.k==='trader'){o.off=1;P.parcel=0;P.disc=1;subDone(s,0,s.m);say('상인: 고마워요! 쉼터에서 20% 싸게 드리죠',2.6);}
 else if(o.k==='altar'){o.off=1;curse=true;const l=enemies.filter(e=>!e.dead&&!e.extra);s.need=Math.min(6,3+Math.floor(floorN/4));s.on=1;s.w=3;s.m=0;for(const e of l){e.cursed=1;e.maxHp*=1.4;e.hp*=1.4;e.dmg*=1.3;e.spd*=1.2;}doomPlace(s,o);parts.push({ring:260,x:o.x,y:o.y,z:0,vx:0,vy:0,vz:0,life:.5,max:.5});light(o.x,o.y-20,320,'190,80,255',.8);puff(o.x,o.y,16,170,'#a64aff',13);sfx('roar',{p:.8,v:.6});shake=9;say('저주! 남은 방에 저주받은 정예가 깃들었다 · 골드 +50%',3.2);}
 else if(o.k==='beacon'){menu={s,o,job:1};}
 else if(o.k==='totem')totemUse(o);
 else if(o.k==='site'){if(s.jd===undefined)menu={s,o,job:1};else o.pt=.01;}
 else if(o.k==='fire'){o.off=1;o.used=1;P.hp=Math.min(P.maxHp,P.hp+P.maxHp*.4);sfx('heal');say('따뜻하게 쉬었습니다',1.6);}
 else if(o.k==='anvil')repair();
}
function repCost(){if(P.guns[P.melee].dur===undefined)return{n:0,g:0,s:0};const g=P.guns[P.melee],n=Math.max(0,Math.round(ws(P.melee).durMax-g.dur));return{n,g:Math.ceil(n*.3*(1+.05*floorN)),s:Math.ceil(n/12)};}
function repair(){const c=repCost();if(!c.n)return;if(P.gold<c.g||P.mats.scrap<c.s){sfx('deny');say('금화나 고철이 부족합니다',1.4);return;}P.gold-=c.g;P.mats.scrap-=c.s;P.guns[P.melee].dur=ws(P.melee).durMax;sfx('forge');say(WP[P.melee].n+' 수리 완료',1.4);}
function stepSubs(dt){
 const p=P;p.frost=Math.max(0,(p.frost||0)-dt);stepAlert(dt);
 for(const s of subs){
  if(s.st||!s.on)continue;
  if(s.k==='hold'){const o=objs.find(o=>o.s===s);s.w-=dt;s.R=230+(JD[s.jd||0].r-230)*Math.min(1,s.c/s.need*1.15);if(hyp(o.x-p.x,o.y-p.y)<s.R)s.c+=dt;else if(!(s.warn>rt)){s.warn=rt+2.5;say('신호기에서 너무 멀어졌다!',1.2);}if(s.w<=0)holdWave(s,o);if(s.c>=s.need){subDone(s,0,s.jm);vanish(e=>e.wv===s);}}
  if(s.k==='altar'){const al=enemies.filter(e=>e.doom&&!e.dead).length;if(al)s.w=3;else if(s.c<s.need){s.w-=dt;if(s.w<=0){s.w=3;const wn=Math.min(4,s.need-s.c),wl=wave(p.x,p.y,wn,190,360,[doomType()]);if(wl.length<wn)wl.push(...wave(p.x,p.y,wn-wl.length,110,560,[doomType()]));for(const e of wl){const x=e.x,y=e.y;e.dead=true;const d=doomAt(doomType(),x,y);Object.assign(d,{awake:true,hop:.3});light(x,y-20,220,'190,80,255',.6);puff(x,y,12,130,'#a64aff',12);sfx('portal',{x,y,p:.7});}}}}
  if(s.k==='nohit'){stepTotem(s,dt);if(state!=='play')return;}
 }
 for(const o of objs){
  if(o.k!=='site'||o.off)continue;const s=o.s;
  if(!o.on){if(!(o.pt>0))continue;if(hyp(o.x-p.x,o.y-p.y)>52){o.pt=0;continue;}o.pt+=dt;if(Math.random()<dt*20)spark(o.x,o.y,-1.5,1,1,160);
   if(o.pt>1.1){o.on=1;o.pt=2;o.hp=100;s.on=1;s.c=0;s.w=.5;o.flow=bfs(Math.floor(o.x/T),Math.floor(o.y/T));sfx('rel2');say('폭탄을 지키세요! 터지면 금고가 열립니다',2.4);}continue;}
  stepFix(o,dt);s.c+=dt;s.w-=dt;const end=()=>{s.on=0;vanish(e=>e.wv===s||e.sab);},left=s.T-s.c;
  {const q=s.c/s.T,ph=q<.3?1:q<.65?2:3;if(ph!==s.ph){s.ph=ph;if(ph>1){s.w=0;say(ph===2?(s.jd?'2차 공세 — 자폭병이 폭탄을 노린다!':'2차 공세!'):'마지막 공세!',1.8);sfx('roar',{p:1.2,v:.5});}}
   const mine=enemies.filter(e=>e.wv===s&&!e.dead).length;if(!mine&&s.w>.9)s.w=.9;
   if(s.w<=0&&left>2.5&&mine<6+Math.min(2,floorN*.25)+(s.jd>1?2:0)){s.w=ph===3?3.7:4.5;raid(s,o,ph);}}
  if(left<4)sfx('warn',{x:o.x,y:o.y,p:1.2+(4-left)*.2,gap:.12+left*.12});
  if(o.hp<=0){end();o.on=0;o.pt=0;s.tries--;puff(o.x,o.y,12,90,'#6a7084',11);if(s.tries>0){say('폭탄이 망가졌다 — 한 번 더 설치할 수 있습니다',2.4);sfx('deny',{v:2});}else{o.off=1;subFail(s,'폭탄이 망가졌다. 금고 폭파 실패');}}
  else if(left<=0){end();o.off=1;o.done=1;explode(o.x,o.y,150,160*(1+.12*(floorN-1)),{self:24*(1+.03*floorN),src:'금고 폭탄'});openVault(s);subDone(s,0,s.jm);say('금고가 열렸다! 안쪽 사물함을 챙기세요',2.8);}
 }
 if(p.carry&&homeHit(p)){const s=p.carry.s,m=homeHit(p).m;p.carry=null;subDone(s,0,m);}
 if(ally){
  const a=ally,d=hyp(p.x-a.x,p.y-a.y);a.moving=false;a.hitT-=dt;a.spd=p.spd*1.04;
  if(d>46){const v=los(a.x,a.y,p.x,p.y)?[(p.x-a.x)/d,(p.y-a.y)/d]:follow(a,flow,p.x,p.y);go(a,v[0],v[1],dt);a.face=v[0]<0?-1:1;}
  if(a.hitT<=0)for(const e of enemies)if(e.awake&&!e.dead&&e.type!=='thief'&&hyp(e.x-a.x,e.y-a.y)<e.r+18){a.hitT=.8;hurtAlly(e.dmg*.8);break;}
  if(homeHit(a)){puff(a.x,a.y,10,80,'#5ce1ff',9);const s=a.sub,m=homeHit(a).m;ally=null;subDone(s,0,m);}
 }
}
function hurtAlly(d){const a=ally;if(!a)return;a.hp-=d;addText(a.x,a.y-54,'-'+Math.round(d),'#ffb0a0');spray(a.x,a.y,0,3,4,120,'#c22834');sfx('hit');if(a.hp<=0){corpse('ally',0,a.x,a.y,60,0,1);const s=a.sub;ally=null;subFail(s,'인질이 쓰러졌습니다');}}
function thief(e,dt,d){
 e.life=(e.life===undefined?26:e.life)-dt;
 if(e.life<=0){e.dead=true;puff(e.x,e.y,14,120,'#ffcf4a',10);sfx('portal',{x:e.x,y:e.y});subFail(e.sub,'보물 고블린이 도망쳤다!');return;}
 const ex=Math.floor(e.x/T),ey=Math.floor(e.y/T);e.fl-=dt;
 if(!(e.fl>0)){e.fl=.3;let b=-1;for(let j=-6;j<=6;j++)for(let i=-6;i<=6;i++){const x=ex+i,y=ey+j;if(isWallT(x,y)||!los(e.x,e.y,(x+.5)*T,(y+.5)*T))continue;const v=flow[idx(x,y)]*3-Math.abs(Math.abs(i)+Math.abs(j)-5)+rnd(0,3);if(v>b){b=v;e.gx=(x+.5)*T;e.gy=(y+.5)*T;}}}
 const dx=e.gx-e.x,dy=e.gy-e.y,l=hyp(dx,dy)||1;e.aim=Math.atan2(dy,dx);go(e,dx/l,dy/l,dt,d<130?1.1:.92);
 e.cn=(e.cn||0)-dt;if(e.cn<=0){e.cn=1.4;if(Math.random()<repRate(fl(floorN))||!fl(floorN).sub[e.sub.i])drop(e.x,e.y,'gold',1+Math.floor(floorN/2));}
}

/* ---------- entering, finishing and losing a floor ---------- */
const conds=()=>{
 const N=floorN,left=enemies.filter(e=>e.rare&&!e.dead).length,all=cur.left===0,fast=cur.t<=cur.par,hitOk=cur.hits<=3,o=[],mm=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
 o.push(N%5===0?{n:'보스 처치',ok:cur.goal}:{n:`표적 처치 ${cur.rares-left}/${cur.rares}`,ok:cur.goal});
 o.push({n:'전멸'+(all?'':' · 남은 적 '+cur.left),ok:all});
 for(const s of subs){const m=SUB[s.k];o.push({n:(s.nm||m.n)+(s.st===1?'':s.k==='hold'&&s.on?` ${Math.floor(s.c)}/${s.need}초`:s.k==='nohit'?(s.ph==='fight'?` ${s.c}/${s.need} · ${Math.ceil(s.t)}초`:s.d!==undefined&&s.st===-1?' 실패':''):s.need>1&&s.k!=='hold'?` ${s.c}/${s.need}`:''),ok:s.st===1,bad:s.st===-1,sub:s});}
 const T1={n:`시간 ${mm(cur.t)} / ${mm(cur.par)}`,ok:fast,bad:!fast,live:1},H1={n:`피격 ${cur.hits} / 3회`,ok:hitOk,bad:!hitOk,live:1};
 if(N<6)o.push(T1,H1);else if(N<11)o.push({n:`${T1.n} 또는 피격 ${cur.hits}/3`,ok:fast||hitOk,bad:!fast&&!hitOk,live:1});
 return o.slice(0,5);
};
function goFloor(n,full){floorN=n;P.hp=full?P.maxHp:Math.min(P.maxHp,P.hp+P.maxHp*.15);startFloor();closeUI();}
function commit(){const f=fl(floorN);for(const i of cur.dead)f.loot[i]=1;for(const i of cur.box)f.box[i]=1;for(const s of subs)if(s.st===1)f.sub[s.i]=1;if(cur.all)f.all=1;if(cur.secret)f.secret=1;f.n++;}
function finishFloor(){
 for(const k of pickups)take(k);pickups=[];const c=conds(),stars=c.filter(x=>x.ok).length,crown=stars===5&&cur.t<=cur.par&&cur.hits<=3,L=1+.1*(floorN-1);
 const bonus=[['층 클리어',Math.round(1000*L)],['빠른 클리어',Math.round(Math.max(0,1-cur.t/(cur.par*1.6))*2500*L)],['적은 피격',Math.round(Math.max(0,8-cur.hits)*220*L)],['별',stars*500+(crown?1500:0)]],base=Math.round(cur.score),score=base+bonus.reduce((a,b)=>a+b[1],0);
 const f=fl(floorN),old=rec[floorN],first=floorN===run.top,gear=P.slots.filter(Boolean).map(id=>WP[id].n+' '+WP[id].mods.reduce((a,m)=>a+P.guns[id].lv[m],0)).join(', ');
 const sk0=skinsOn(),m0=run.thM||0,r=Object.assign({stars:0,score:0},old);if(!cur.bot)rec[floorN]=r;if(cur.tot)r.tot=Math.max(r.tot||0,cur.tot);const th0=run.th||0,xt=[];if(first){run.dn=0;thUp(stars,crown);if(floorN%5===0)r.tb=Math.max(r.tb||0,th0);}r.stars=Math.max(r.stars,stars);r.crown=r.crown||crown;const best=!cur.bot&&(!old||score>old.score);if(best)Object.assign(r,{score,time:Math.round(cur.t),hits:cur.hits,combo:cur.combo,gear,seed:f.seed,att:f.att,first,ver:VER,at:Date.now()});
 if(!cur.bot)store.set('wipeout_rec',rec);for(const k in run.use||{})run.use[k]*=.45;commit();f.clear=1;if(first){run.top++;const b=store.get('wipeout3_best')||0;if(run.top>b&&!cur.bot)store.set('wipeout3_best',run.top);if(th0>=12){addMat('frag',1);xt.push('코어 조각 1개');}if(th0>=6||tr('e3'))rollGift((th0>=15?2:1)+(tr('e3')&&th0>=6?1:0));}
 const sk1=skinsOn().filter(k=>!sk0.includes(k));res={sk:sk1,floor:floorN,c,stars,crown,score,base,bonus,best,old:old&&old.score,th:first?[th0,run.thM||0,m0]:null,xt};onbEnd();save(true);texts=[];say('',0);syncT='';openUI('clear');if(!cur.bot)sync('clear');
}
function openShop(){floorN=run.top;reroll=0;rollShelf();tab='bench';sel=curId();adv=undoS=null;pickW=null;openUI('shop');save(true);}
function playerJSON(){const p=P;return{gold:p.gold,hp:p.hp,gren:p.gren,slots:p.slots,guns:p.guns,mats:p.mats,st:p.st,melee:p.melee,disc:p.disc,bag:p.bag,ult:Math.round(p.ult||0)};}
/* shop: resume in the rest stop, otherwise at the start of this floor */
function save(shop){const s=JSON.stringify(playerJSON());if(!shop)SNAP=s;store.set('wipeout3_run',{v:8,run,floorN:shop?run.top:floorN,shop:!!shop,kills,p:JSON.parse(s)});}
function restoreP(q){const b=newPlayer();migrate11(q);P=Object.assign(b,q,{mats:Object.assign({},b.mats,q.mats),st:Object.assign({},b.st,q.st),guns:Object.assign({},b.guns,q.guns)});if(!P.guns[P.melee]||WP[P.melee].blade)P.melee='shove';P.cur=P.slots[0]?0:2;recalc(P);for(const id in P.guns)if(WP[id].res)P.guns[id].res=Math.min(P.guns[id].res,resMax(id));}
function newGame(){run={top:1,floors:{}};floorN=1;kills=0;P=newPlayer();for(const k in P.guns)P.guns[k].mas=meta.mas[k]||0;recalc(P);fillGun('pistol',1);startFloor();closeUI();}
function loadGame(){
 const s=store.get('wipeout3_run');if(!s)return newGame();
 if(!(s.v>=7)){for(const id in s.p.guns){const g=s.p.guns[id];for(const m in g.lv)g.lv[m]*=3;}for(const k in s.p.st)if(k!=='gren')s.p.st[k]=Math.round(s.p.st[k]*2.7);}
 migrate(s.p);run=s.run||{top:s.floorN,floors:{}};if(run.th===undefined){let k=0;for(let n=run.top-1;n>0&&rec[n]&&rec[n].stars>=4&&k<2;n--)k++;run.th=k;}if(run.thM===undefined)run.thM=Math.max(0,run.th||0);{const f=run.floors[run.top];if(f&&(f.gv||0)<5&&!f.clear&&!s.keep)Object.assign(f,{gv:5,n:0,loot:{},box:{},sub:{},all:0});}floorN=s.floorN;kills=s.kills;restoreP(s.p);if(s.shop)openShop();else{startFloor();closeUI();}
}
function retry(){restoreP(JSON.parse(SNAP));goFloor(floorN,true);}
const lootNow=()=>{const a=JSON.parse(SNAP);return{g:P.gold-a.gold,m:Object.keys(MAT).reduce((t,k)=>t+Math.max(0,P.mats[k]-(a.mats[k]||0)),0)};};
function startFloor(){
 const f=fl(floorN);f.att++;RNG=mulberry(f.seed);
 bullets=[];ebullets=[];grenades=[];parts=[];pickups=[];boxes=[];texts=[];enemies=[];ghosts=[];limbs=[];zones=[];lobs.length=axes.length=booms.length=0;portalOpen=false;flow=null;flowT=0;exitPos=null;autoE=null;kG=null;lock=menu=offer=null;P.use=null;P.ban=null;P.calm=9;P.bl=P.sl=P.ec=P.fin=P.ul=null;P.ks=0;P.kc=undefined;P.swT=P.swC=P.freeT=0;trails=[];snT=dk=flashW=0;
 genMap();floorCv.width=W*T;floorCv.height=H*T;miniCv.width=W;miniCv.height=H;
 const N=floorN,r0=rooms[0],p=P,rate=repRate(f),pay=done=>done||f.clear?rate:1;
 Object.assign(p,{x:(r0.cx+.5)*T,y:(r0.cy+.5)*T,inv:1.5,hinv:0,swing:null,rel:0,dashT:0,cd:0,combo:0,comboT:0,aimG:false,px:0,py:0,vx:0,vy:0,carry:null,parcel:0,frost:0,wk:0});mouse.l=mouse.r=false;home={x:p.x,y:p.y};homes=[];
 const reach=bfs(r0.cx,r0.cy),boss=N%5===0;
 /* head count and size flatten out, so deep floors get harder rather than endlessly longer */
 const ft=ftOf(N),total=Math.round(soft(12+3.4*N,42,40)*(boss?.75:1)*(ft==='hunt'?.5:1)),rs=rooms.filter((r,i)=>i&&!r.rest&&!r.secret&&!r.mini&&!r.calm),ec=ft==='hunt'?1:soft(.02+.025*N,.35,.25)+(threat()>=3?.1:0);matK=Math.pow(Math.min(1,20/total),.8);
 const kinds=Object.keys(ET).filter(k=>ET[k].w&&N>=ET[k].from),thm=theme(N),wt=k=>(thm.includes(k)?2.6:1)*ET[k].w*Math.min(1,(N-ET[k].from+1)/(ET[k].from===1?1:3)),cnt={};let shooters=0;
 const roll=()=>{for(let t=0;t<9;t++){let q=RNG()*kinds.reduce((a,k)=>a+wt(k),0),c='grunt';for(const k of kinds)if((q-=wt(k))<0){c=k;break;}if(ET[c].ranged&&shooters>=total*.45||c==='sniper'&&(cnt.sniper||0)>=1+N/7||c==='flamer'&&(cnt.flamer||0)>=1+N/6||c==='brute'&&(cnt.brute||0)>=2+total*.1)continue;cnt[c]=(cnt[c]||0)+1;if(ET[c].ranged)shooters++;return c;}return'grunt';};
 /* share by floor space, small rooms hold three at most, the rest goes to the big halls */
 let left=total;const cap=r=>r.kind==='small'?3:r.boss?Math.round(total*.3):r.kind==='hall'?99:Math.max(4,Math.floor(r.w*r.h/13)),area=rs.reduce((a,r)=>a+r.w*r.h,0);
 for(const r of rs){r.n=Math.min(cap(r),Math.max(1,Math.round(total*r.w*r.h/area)));left-=r.n;}
 const big=rs.filter(r=>r.kind==='hall'||r.kind==='mid').sort((a,b)=>b.w*b.h-a.w*a.h);for(let i=0;left>0&&i<60;i++){const r=big[i%Math.max(1,big.length)];if(r&&r.n<cap(r)){r.n++;left--;}}
 for(const r of rs){for(let k=0;k<r.n;k++){const s=spot(r,reach);if(s)spawnEnemy(roll(),s.x,s.y,RNG()<ec);}if(r.boss)spawnEnemy('chief',(r.cx+.5)*T,(r.cy+.5)*T,false);}
 let rares=0;
 if(!boss){const want=N<4?2:N<12?3:4,far=rs.slice().sort((a,b)=>b.d-a.d),ty=kinds.filter(k=>k!=='bomber'),tr=Object.keys(TRAIT).filter(k=>N>2||k!=='bomb'&&k!=='split').sort(()=>RNG()-.5),nm=RNAME.slice().sort(()=>RNG()-.5);
  for(let i=0;i<want&&i<far.length;i++){const s=spot(far[i],reach);if(!s)continue;spawnEnemy(pick(ty),s.x,s.y,false);const k=tr[i%tr.length];{const e=enemies[enemies.length-1],k2=run.th>=9&&N===run.top?tr[(i+3)%tr.length]:'';makeRare(e,k,TRAIT[k]+(k2&&k2!==k?'·'+TRAIT[k2]:'')+'의 '+nm[i]);if(k2&&k2!==k){e.trait2=k2;if(k2==='fast')e.spd*=1.3;}}rares++;}}
 putMini(N,f);putSpecials(N,f);
 if(f.ad){const m=mulberry(f.seed^4241);for(const e of enemies)if(!e.mini&&(m()<f.adp||e.big))e.ad=f.ad;}
 setImmune(N,f);
 enemies.forEach((e,i)=>{e.id=i;e.pay=pay(f.loot[i]);});
 cur={t:0,hits:0,hitT:-9,score:0,combo:0,left:enemies.length,rares,goal:false,all:false,secret:false,dead:[],box:[],par:0,mag:1+tr('e1')};
 setupSubs(reach);
 const sec=rooms.find(r=>r.secret);if(sec){spawnEnemy('warden',(sec.cx+.5)*T,(sec.cy+.5)*T,false);const e=enemies[enemies.length-1];e.extra=1;e.pay=f.secret?rate:1;}
 for(const r of rooms.slice(1)){
  const s=[];for(let x=r.x+1;x<r.x+r.w-1;x++)for(let y=r.y;y<r.y+4;y++)if(!isWallT(x,y)&&isWallT(x,y-1)&&grid[idx(x,y-1)]===1){s.push([x,y]);break;}
  for(let k=r.secret?3:r.rest?0:r.dead||r.kind==='small'?2:r.kind==='hall'?ri(1,3):ri(1,2);k--&&s.length;){const[x,y]=s.splice(ri(0,s.length-1),1)[0];if(!objs.some(o=>hyp(o.x-(x+.5)*T,o.y-(y+.62)*T)<40))boxes.push({x:(x+.5)*T,y:(y+.62)*T,k:'locker'});}
 }
 if(N===1){boxes.push({x:p.x+58,y:p.y-20,k:'gun',id:pick(['rifle'])});if(!p.guns.knife){const q=[[-58,-20],[-58,24],[0,-66],[0,62],[58,40]].find(q=>!blocked(p.x+q[0],p.y+q[1],14)&&!objs.some(o=>hyp(o.x-p.x-q[0],o.y-p.y-q[1])<50));if(q)boxes.push({x:p.x+q[0],y:p.y+q[1],k:'gun',id:'knife'});}}
 else if(RNG()<.45||N===2||N%5===1||sec){const s=sec?{x:(sec.cx+3.5)*T,y:(sec.cy+.5)*T}:(()=>{let q;for(let i=0;i<9;i++){q=spot(pick(rs),reach);if(q&&!objs.some(o=>hyp(o.x-q.x,o.y-q.y)<70))return q;}return null;})(),pool=(N===2?['flame','shotgun']:N<4?['flame','rifle','shotgun']:N<7?['flame','rifle','shotgun','sniper']:MAINS).concat(N>2&&!P.guns.knife?['knife']:[],N>1&&!P.guns.bat?['bat']:[],N>3&&!P.guns.hammer?['hammer']:[]);if(s)boxes.push({x:s.x,y:s.y,k:'gun',id:pick(pool)});}
 {const m=mulberry(f.seed^6203);for(const b of boxes)if(b.k==='locker'){const q=m();b.t=b.bank||q<.65?'mat':q<.9?'ammo':'med';}}
 boxes.forEach((b,i)=>{b.id2=i;b.pay=pay(f.box[i]);if(f.box[i]&&(b.k==='gun'||!f.clear))b.open=true;});
 goldUnit=(1+.08*tr('e4'))*catchG()*(ft==='gold'?2:1)*budget()/Math.max(1,enemies.reduce((a,e)=>a+(e.extra?0:e.gw),0));
 const path=rs.reduce((a,r)=>a+1,0);cur.par=Math.round(16+path*4+total*1.7+(boss?45:rares*6)+subs.reduce((a,s)=>a+(s.k==='hold'?s.need+8:s.k==='rescue'||s.k==='ore'?28:22),0));
 newbies=kinds.filter(k=>ET[k].from===N&&N>1&&!f.clear);for(const e of enemies)if(e.spc&&!run.seen[e.type]){run.seen[e.type]=1;newbies.unshift(e.type);}newbies=newbies.slice(0,3);newT=newbies.length?7:0;
 setCells();RNG=Math.random;setTraps(N,f);sawKinds(N,f);setGate(N,f);hordeT=24;hordeQ=0;rises.length=0;p.ix=p.iy=0;p.safe=null;p.still=0;if(bot.on){cur.bot=1;bot.df=bot.tg=null;}
 for(const id in p.guns)fillGun(id,.2);p.gren=Math.min(p.grenMax,p.gren+2);
 cam.x=p.x-VW/2;cam.y=p.y-VH/2;drawKnown();reveal(r0.cx,r0.cy,sight());wipe=RM?0:.55;lights=[];kick.x=kick.y=shake=slow=0;hpL=p.hp/p.maxHp;
 onbInit();if(onb)say('',0);else say(N===1&&!f.clear?'옆 상자에서 무기를 챙기세요 ('+kn('use')+')':boss?N+'층 — 대장이 있다!':N+'층 — 이름 붙은 표적 '+rares+'마리를 잡아라',2.8);if(ft)say(N+'층 '+FT[ft][0]+' — '+FT[ft][1],3.6);
 save();
}
/* after every kill */
function afterKill(e){
 if(tr('g2')&&Math.random()<.15*tr('g2')){if(!(P.freeT>rt))addText(P.x,P.y-70,'공짜 탄!','#ffcf4a',1);P.freeT=rt+2;}if(tr('s4')&&e.elite){const h=Math.min(P.maxHp-P.hp,P.maxHp*.04*tr('s4'));if(h>.5){P.hp+=h;addText(P.x,P.y-64,'+'+Math.ceil(h),'#6be08a');}}
 if(!e.ulK)ultAdd(e);
 const p=P;cur.combo=Math.max(cur.combo,p.combo);{const g=p.guns[p.melee],k=g.dur!==undefined&&TY[p.lastW]&&p.lastW===p.melee?pk(p.melee,'mdur'):0;if(k)g.dur=Math.min(ws(p.melee).durMax,g.dur+2*k);}
 if(e.id!==undefined){cur.left--;cur.dead.push(e.id);}
 if(e.id!==undefined||e.rare||e.sub||e.type==='warden')cur.score+=100*e.gw*(1+.03*threat())*(1+Math.min(50,p.combo)*.04)*(1+.1*(floorN-1));
 const g=p.guns[p.lastW];if(g&&!e.by){g.xp=(g.xp||0)+(e.big?20:e.elite?3:1);while((g.mas||0)<10&&g.xp>=masNeed(g.mas||0)){g.xp-=masNeed(g.mas||0);g.mas=(g.mas||0)+1;addText(p.x,p.y-74,WP[p.lastW].n+' 숙련도 '+g.mas+'!','#8fe0ff',1);sfx('rare');}}
 for(const s of subs)if(!s.st){if(s.k==='altar'&&curse&&e.cursed){if(e.doom||s.m<12){s.m++;e.cm=1;addText(e.x,e.y-66,e.doom?'저주받은 정예 처치!':'저주 재료!','#d08bff',1);if(Math.random()<e.pay)drop(e.x,e.y,wantedPart(),e.doom?1:1,e.doom?2:1);}light(e.x,e.y-20,130,'190,80,255',.3);puff(e.x,e.y,7,100,'#a64aff',9);if(e.doom&&++s.c>=s.need)liftCurse(s);}if(s.k==='nohit'&&s.on&&e.trial)s.c++;}
 if(e.sub)subDone(e.sub);if(e.rare)mapDrop(e,.13);if((e.rare&&Math.random()<.08||e.mini&&Math.random()<.3)&&!cur.magD){cur.magD=1;drop(e.x,e.y,'magn',1);}if(e.type==='thief')mapDrop(e,.5);
 if(e.type==='warden'){cur.secret=true;if(floorN===run.top){fl(floorN+1).map=2;}cur.score+=3000*(1+.1*(floorN-1));say(floorN===run.top?'금고지기 처치! '+(floorN+1)+'층 지도까지 손에 넣었다':'금고지기 처치! 비밀방 보상',2.6);}
 if(e.rare){say(e.rare+' 처치!',1.8);light(e.x,e.y-20,260,'200,130,255',.5);if(trt(e,'split'))for(let i=0;i<2;i++){spawnEnemy(e.type,e.x+rnd(-14,14),e.y+rnd(-14,14),false);const o=enemies[enemies.length-1];o.awake=true;o.gw=.25;o.extra=1;o.hop=.3;}}
 if(!cur.goal&&(floorN%5===0?e.type==='chief':!enemies.some(o=>o.rare&&!o.dead))){cur.goal=true;slow=Math.max(slow,.6);}
 if(!cur.all&&cur.left<=0){cur.all=true;const f=fl(floorN),k=f.all?repRate(f):1,b=Math.round(budget()*.3*k);cur.score+=1500*(1+.1*(floorN-1));coins(p.x,p.y-10,b,10);say('전멸! 보너스 금화',2);slow=Math.max(slow,.5);}
}
/* ---------- 0.8: totems, immunity, ammo by kind, backpack, threat, save code ---------- */
const AMN={rifle:'소총탄',flame:'연료',shotgun:'산탄',sniper:'저격탄',rocket:'로켓탄'},AMC={flame:'#ff9a3c',rifle:'#7bd06a',shotgun:'#ff7f50',sniper:'#7ad0ff',rocket:'#ff6aa8'};
const ammoN=id=>id==='sniper'||id==='rocket'?Math.max(3,Math.round(WP[id].res*.16)):Math.round(ws(id).mag*(id==='shotgun'?1.2:.8));
/* plain luck between the two guns you carry; the pistol never needs any */
function dropAmmo(x,y){const l=P.slots.filter(id=>id&&WP[id].res);if(l.length)drop(x,y,'ammo',pick(l));}
function takeAmmo(id,quiet){const g=P.guns[id];if(!g)return true;const m=resMax(id);if(g.res>=m)return false;const n=Math.min(ammoN(id),m-g.res);g.res+=n;if(!quiet)addText(P.x,P.y-50,AMN[id]+' +'+n,AMC[id]);sfx('shell');return true;}
/* backpack: filled at the rest stop only */
const bagUsed=()=>P.bag.med+Object.values(P.bag.am).reduce((a,b)=>a+b,0),packCost=()=>Math.round((22+4*floorN)*off()),medCost=()=>Math.round(40+8*floorN),BAGUP=[200,450,800,1300],bagCost=()=>BAGUP[P.bag.cap-2];
function useBag(k){
 const p=P,b=p.bag;if(p.use||p.dashT>0)return;
 if(k==='med'){if(!b.med){say('구급약이 없습니다',1.2);return sfx('deny');}if(p.hp>=p.maxHp){say('체력이 가득 차 있습니다',1.2);return;}p.use={k,t:1.1,T:1.1};}
 else{const id=curId();if(!WP[id].res){say('권총은 탄약이 필요 없습니다',1.2);return;}if(!(b.am[id]>0)){say(WP[id].n+' 탄약 팩이 없습니다',1.4);return sfx('deny');}if(p.guns[id].res>=resMax(id)){say(WP[id].n+' 탄약이 가득 차 있습니다',1.2);return;}p.use={k,id,t:1,T:1};}
 sfx('rel1');
}
function stepUse(dt){
 const p=P,u=p.use;if(!u)return;u.t-=dt;if(u.t>0)return;p.use=null;
 if(u.k==='med'){p.bag.med--;p.hp=Math.min(p.maxHp,p.hp+p.maxHp*.3);addText(p.x,p.y-56,'회복','#7be07b',1);sfx('heal');}
 else{p.bag.am[u.id]--;const g=p.guns[u.id];g.res=Math.min(resMax(u.id),g.res+Math.round(resMax(u.id)*.5));addText(p.x,p.y-56,AMN[u.id]+' 보충',AMC[u.id],1);sfx('rel2');}
}
/* a new gun with both hands full: ask, and never swap behind the player's back */
let offer=null;
function answer(yes){
 const o=offer;if(!o)return;offer=null;
 if(!yes){say(WP[o.id].n+'은(는) 무기고에 넣었습니다',1.6);sfx('ui');return;}
 if(WP[o.id].mel)P.melee=o.id;else{const s=o.slot;P.slots[s]=o.id;P.prev=P.cur;P.cur=s;P.rel=0;rangeT=1.2;}
 say(WP[o.id].n+' 장착',1.4);sfx('gun');
}
/* immunity: guns or blades, grenades always work */
const IMN={gun:'총',mel:'근접'},IMC={gun:'#6fb4ff',mel:'#ffa04a'};
function setImmune(N,f){
 if(N<4)return;const m=mulberry(f.seed^9157);let full=0;
 for(const e of enemies){if(e.big||e.extra||e.mini)continue;const a=m(),b=m(),c=m();
  if(e.rare&&N>=10&&!full&&a<.14){full=1;{const k=b<.6?'gun':'mel';e.im={k,v:k==='gun'&&!P.guns.knife&&P.melee==='shove'?.8:1};}continue;}
  if(a>(e.rare?.55:e.elite?.3:N>=8?.08:.05))continue;
  const top=e.rare||e.elite?(N>=12?3:N>=8?2:1):N>=8?2:1;e.im={k:b<.6?'gun':'mel',v:[.3,.5,.8][Math.min(top-1,Math.floor(c*top))]};}
}
const AD=.25,threat=()=>floorN===run.top?run.th||0:0;
function aff(e,t,c){
 let r=1;if(t&&e.ad===t)r=e.big?.55:AD;if(e.im&&e.im.k===c)r=Math.min(r,1-e.im.v);
 if(r<1)return r;if(!t)return 1;
 if(weakOf(e).split(',').includes(t))return(e.big?1.35:1.6)+.25*tr('g3');const s=(AF[e.type]||['',''])[1];return s&&s===t?.6:1;
}

/* ---------- totems ---------- */
const DIFF=[{n:'쉬움',c:5,r:0,e:0,m:1,T:30,col:'#7be07b'},{n:'보통',c:8,r:2,e:0,m:2,T:32,col:'#ffcf4a'},{n:'어려움',c:12,r:3,e:2,m:3.5,T:42,col:'#ff9a4a'},{n:'지옥',c:16,r:4,e:5,m:6,T:55,col:'#ff4a4a'}];
const RW={gold:'골드',mat:'재료',spec:'특수'},MODS={fast:['적이 빨라짐',0],giant:['적이 거대해짐',0],dark:['어두워짐',0],nogun:['총 금지',0],nomel:['근접 금지',0],slow:['적이 느려짐',1],power:['내 피해 2배',1],calm:['변수 없음',1]};
let lock=null,menu=null;
const roomOf=o=>rooms.find(r=>o.x>=r.x*T&&o.x<(r.x+r.w)*T&&o.y>=r.y*T&&o.y<(r.y+r.h)*T);
const inRoom=(r,o,k)=>o.x>=(r.x-k)*T&&o.x<(r.x+r.w+k)*T&&o.y>=(r.y-k)*T&&o.y<(r.y+r.h+k)*T;
function totemUse(o){
 const s=o.s,r=roomOf(o);if(!r)return;
 if(enemies.some(e=>!e.dead&&e.type!=='orb'&&inRoom(r,e,1.6))){say('방에 남은 적을 먼저 처치하세요',1.8);sfx('deny');return;}
 if(P.carry||ally){say('지금은 시작할 수 없습니다',1.4);return;}
 if(s.mode==='pick'){menu={s,o,r};sfx('ui');return;}
 const roll=Math.random(),d=roll<.35?0:roll<.7?1:roll<.9?2:3,mk=Object.keys(MODS),jack=Math.random()<.12;
 s.roll={t:0,d,m:pick(mk.filter(k=>!(k==='nogun'&&(P.melee==='shove'||P.guns[P.melee].dur<=5)))),rw:pick(Object.keys(RW)),jack};o.off=1;s.on=1;s.ph='roll';s.o=o;s.r=r;shut(s);sfx('portal',{p:1.3});
}
function totemPick(i){if(menu&&menu.job&&i>2)return;const m=menu;menu=null;if(!m)return;if(m.job)return jobGo(m,i);const s=m.s;m.o.off=1;s.on=1;s.o=m.o;s.r=m.r;shut(s);totemGo(s,i,'calm',s.rw,1);}
/* ---------- 1.2: floors with a rhythm, rooms made by hand ----------
   grid: 5 prison bars, 6 crate, 7 drop (blocks feet, not eyes or bullets) */
const DES={store:[2,'창고'],ring:[3,'원형 광장'],jail:[5,'감옥'],trench:[6,'참호'],bridge:[8,'다리']};
const DSZ={store:[19,12],ring:[17,13],jail:[21,11],trench:[21,11],bridge:[19,11]};
let crates=new Map();
function rhythm(tryN){
 const N=floorN,boss=N%5===0;W=Math.round(soft(62+N*4,104,26));H=Math.round(soft(48+N*3,78,22));
 grid=new Uint8Array(W*H).fill(1);explored=new Uint8Array(W*H);rooms=[];cracks=[];crackHp={};crates=new Map();
 const keep=new Map(),av=Object.keys(DES).filter(k=>N>=DES[k][0]).sort(()=>RNG()-.5),used=[];
 const des=()=>{const k=av.find(k=>!used.includes(k))||pick(av);used.push(k);return k;};
 const size=k=>k==='boss'?[24,17]:k==='hall'?[ri(19,24),ri(13,16)]:k==='mid'?[ri(10,15),ri(8,11)]:k==='small'?[ri(6,8),ri(5,7)]:k==='trap'?[ri(16,20),ri(11,13)]:k==='calm'?[9,7]:k==='mini'?[17,13]:k==='rest'?[8,7]:k==='secret'?[12,9]:DSZ[k];
 const clash=(x,y,w,h,m)=>x<2||y<2||x+w>W-3||y+h>H-3||rooms.some(r=>x<r.x+r.w+m&&x+w+m>r.x&&y<r.y+r.h+m&&y+h+m>r.y);
 /* an L between two centres that touches no other room */
 const route=(a,b,o)=>{const p=[];let x=a.cx,y=a.cy;const sx=()=>{const d=Math.sign(b.cx-x);while(x!==b.cx){p.push([x,y,1]);x+=d;}},sy=()=>{const d=Math.sign(b.cy-y);while(y!==b.cy){p.push([x,y,0]);y+=d;}};if(o){sx();sy();}else{sy();sx();}p.push([x,y,1]);return p;};
 const okWay=(p,a,b,cw)=>!rooms.some(r=>r!==a&&r!==b&&p.some(([x,y])=>x+cw>=r.x-1&&x<=r.x+r.w&&y+cw>=r.y-1&&y<=r.y+r.h));
 const way=(a,b,cw)=>{const o=RNG()<.5?1:0;for(const q of[o,1-o]){const p=route(a,b,q);if(okWay(p,a,b,cw))return p;}return null;};
 const dig=(p,cw)=>{const old=grid.slice();for(const[x,y]of p){carve(x,y,cw,cw);for(let i=0;i<cw;i++)for(let j=0;j<cw;j++)keep.set(idx(x+i,y+j),1);}return{p,old};};
 const mk=(k,x,y,w,h)=>({x,y,w,h,k,kind:k==='boss'?'boss':k==='hall'||k==='store'||k==='ring'?'hall':k==='small'||k==='calm'||k==='rest'?'small':k==='secret'?'secret':'mid',shape:k==='mid'&&RNG()<.35?pick(['L','+']):k==='hall'&&RNG()<.4?pick(['L','+']):'',cx:Math.floor(x+w/2),cy:Math.floor(y+h/2)});
 const near=(a,k,far)=>{let best=null,bs=-1e9;const[w,h]=size(k);
  for(let t=0;t<46;t++){const s=ri(0,3),g=ri(4,far?8:6),x=s===0?a.x+a.w+g:s===1?a.x-w-g:Math.round(a.cx-w/2)+ri(-7,7),y=s===2?a.y+a.h+g:s===3?a.y-h-g:Math.round(a.cy-h/2)+ri(-6,6);if(clash(x,y,w,h,3))continue;
   const r=mk(k,x,y,w,h),p=way(a,r,3);if(!p)continue;const st=rooms[0],v=rnd(0,far?14:8)+(far?hyp(r.cx-st.cx,(r.cy-st.cy)*1.2)*.45:0);if(v>bs){bs=v;best=[r,p];}}
  return best;};
 /* wide, tight, middling, tight, a trap, a breath, a mini-boss, and the end */
 const seq=N<4?['hall','small','mid','mid']:['hall','small',N>=5?'des':'mid','small','trap'];
 if(N>=6)seq.splice(3,0,'small','hall');if(N>=12)seq.splice(4,0,'des');if(N>=5)seq.push('calm');if(N>=(meta.re?3:7))seq.push('mini');seq.push(boss?'boss':N>=3&&RNG()<.6?'des':'hall');
 {const c=RNG(),z=RNG(),[w,h]=size('mid'),x=c<.5?ri(2,8):W-w-3-ri(0,6),y=z<.5?ri(2,8):H-h-3-ri(0,6);const r=mk('mid',x,y,w,h);r.shape='';if(clash(x,y,w,h,0))return false;rooms.push(r);}
 const st=rooms[0],pairs=[],deg=new Map([[st,0]]),join=(a,b)=>{pairs.push([a,b]);deg.set(a,(deg.get(a)||0)+1);deg.set(b,(deg.get(b)||0)+1);},linked=(a,b)=>pairs.some(p=>p[0]===a&&p[1]===b||p[0]===b&&p[1]===a),todo=[];
 let a=st;const main=[st];
 for(const k0 of seq){const k=k0==='des'?des():k0,q=near(a,k,1);if(!q)return false;const r=q[0];if(DES[k])r.des=k;if(k==='boss')r.boss=1;if(k==='mini')r.mini=1;if(k==='calm')r.calm=1;if(k==='trap')r.trap=1;rooms.push(r);main.push(r);join(a,r);todo.push([q[1],k==='hall'||k==='boss'||k==='mini'?3:2]);a=r;}
 /* side rooms hang off the way, most of them on a loop */
 const side=[...(N%5===4||N>2&&!boss&&RNG()<.3?['rest']:[]),'mid','small',...(N>=4?['small']:[]),...(N>=9?['mid']:[]),...(N>=14?['small']:[])],hub=main.filter(r=>!r.boss&&!r.mini&&!r.calm);
 let sd=0;for(const k of side)for(let t=0;t<7;t++){const b=k==='rest'&&t<3?main[main.length-(boss?3:2)-t]||pick(hub):pick(hub);if(!b||b.boss||b.mini)continue;const q=near(b,k,0);if(!q)continue;const r=q[0];if(k==='rest')r.rest=1;rooms.push(r);join(b,r);todo.push([q[1],2]);sd++;break;}
 if(sd<2&&tryN<60)return false;
 let sec=null,sq=null;if(N>=3&&RNG()<.4){for(let t=0;t<9&&!sec;t++){const b=pick(hub),q=near(b,'secret',0);if(q){sec=q[0];sec.secret=1;sq=q[1];rooms.push(sec);}}}
 rooms.forEach(carveRoom);for(const[p,cw]of todo)dig(p,cw);
 const open=rooms.filter(r=>!r.secret),dist=(a,b)=>Math.abs(a.cx-b.cx)+Math.abs(a.cy-b.cy),walls=[];
 for(const r of open.slice(1).concat(main.slice(1,-1))){if(r.boss||r.mini||r.calm||deg.get(r)>2)continue;const c=open.filter(o=>o!==r&&!linked(o,r)&&!o.boss&&!o.mini&&!o.calm&&dist(o,r)<46).sort((a,b)=>dist(a,r)-dist(b,r)).slice(0,3);for(const o of c){const p=way(r,o,2);if(!p)continue;const crack=walls.length<3&&(!walls.length||RNG()<.4);join(r,o);const l=dig(p,2);if(crack)walls.push(l);break;}}
 const sl=sec?dig(sq,2):null;for(const l of walls){const c=plug(l);if(c)cracks.push({c});}if(sl){const c=plug(sl);if(!c)return false;cracks.push({c,secret:1});}
 shorten(open,(sec?[sec]:[]).concat(rooms.filter(r=>r.mini)));if(!cracks.length&&tryN<50)return false;
 for(const r of rooms){if(r.boss)for(const[px,py]of[[5,3],[17,3],[5,12],[17,12]])for(let i=0;i<2;i++)for(let j=0;j<2;j++)grid[idx(r.x+px+i,r.y+py+j)]=1;
  else if(r.des)furnish(r,keep);else if(r.kind==='hall'||r.trap)for(let k=r.trap?ri(1,2):ri(2,5);k--;){const x=ri(r.x+3,r.x+r.w-5),y=ri(r.y+3,r.y+r.h-5),s=ri(1,2);for(let i=0;i<s;i++)for(let j=0;j<s;j++)if(Math.abs(x+i-r.cx)>1||Math.abs(y+j-r.cy)>1)grid[idx(x+i,y+j)]=1;}}
 const D=bfs(st.cx,st.cy);if(open.some(r=>D[idx(r.cx,r.cy)]<0))return false;if(sec&&D[idx(sec.cx,sec.cy)]>=0)return false;
 for(const r of open){r.d=D[idx(r.cx,r.cy)];r.dead=deg.get(r)<2&&r!==st;}
 if(boss&&tryN<110){const b=rooms.find(r=>r.boss);if(open.some(r=>r.d>b.d))return false;}
 return true;
}
/* the inside of a designed room; if it would cut a way through, the room stays plain */
function furnish(r,keep){
 const old=grid.slice(),k=r.des,cx=r.cx,cy=r.cy,x1=r.x+r.w-1,y1=r.y+r.h-1,deep=(x,y)=>Math.min(x-r.x,x1-x,y-r.y,y1-y),K=(x,y,d)=>keep.has(idx(x,y))&&deep(x,y)<=d,put=(x,y,v,d)=>{if(x>=r.x&&y>=r.y&&x<=x1&&y<=y1&&!K(x,y,d))grid[idx(x,y)]=v;},doors=[];
 for(let x=r.x;x<=x1;x++)for(const y of[r.y,y1])if(!isWallT(x,y+(y===r.y?-1:1)))doors.push([x,y]);for(let y=r.y;y<=y1;y++)for(const x of[r.x,x1])if(!isWallT(x+(x===r.x?-1:1),y))doors.push([x,y]);
 if(k==='store'){for(let x=r.x+2;x<x1-2;x+=5)for(const y of[r.y+2,y1-3]){const m=RNG();for(let i=0;i<(m<.5?3:2);i++)for(let j=0;j<2;j++)if(RNG()<.9)put(x+i,y+j,6,3);}for(let t=0;t<3;t++){const x=ri(r.x+3,x1-4),y=cy+pick([-1,1]);for(let i=0;i<2;i++)if(Math.abs(x+i-cx)>1)put(x+i,y,6,2);}}
 if(k==='ring'){for(let y=r.y;y<=y1;y++)for(let x=r.x;x<=x1;x++){const u=(x-cx)/(r.w/2+.2),v=(y-cy)/(r.h/2+.2);if(u*u+v*v>1)put(x,y,1,9);}for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)grid[idx(cx+i,cy+j)]=1;r.cx=cx-4;}
 if(k==='jail'){r.cells=[];const top=r.y+2,bot=y1-2;for(let y=r.y;y<=y1;y++)if(y<=top||y>=bot)for(let x=r.x;x<=x1;x++)put(x,y,1,9);
  for(let x=r.x+1;x+2<=x1;x+=4)for(const s of[0,1]){const ys=s?[bot+1,bot+2]:[top-2,top-1],dy=s?bot:top;let ok=true;for(let i=-1;i<4;i++)for(const y of ys.concat(dy))if(keep.has(idx(x+i,y)))ok=false;if(!ok)continue;for(let i=0;i<3;i++)for(const y of ys)grid[idx(x+i,y)]=0;grid[idx(x+1,dy)]=0;r.cells.push({d:[x+1,dy],x:(x+1.5)*T,y:(ys[0]+1)*T});}}
 if(k==='trench'){let u=RNG()<.5;for(let x=r.x+3;x<x1-1;x+=4){for(let y=r.y;y<=y1;y++)if(u?y<y1-2:y>r.y+2)put(x,y,1,1);u=!u;}for(let q=0;q<6&&isWallT(r.cx,r.cy);q++)r.cx++;}
 if(k==='bridge')for(let y=r.y;y<=y1;y++)for(let x=r.x;x<=x1;x++)if(Math.abs(y-cy)>1&&x>r.x+1&&x<x1-1)put(x,y,7,20);
 const D=bfs(r.cx,r.cy);if(isWallT(r.cx,r.cy)||doors.some(q=>D[idx(q[0],q[1])]<0)||r.cells&&(r.cells.length<3||r.cells.some(c=>D[idx(c.d[0],c.d[1])]<0))){grid.set(old);r.cx=cx;r.cy=cy;r.des='';delete r.cells;return;}
 for(let y=r.y;y<=y1;y++)for(let x=r.x;x<=x1;x++)if(grid[idx(x,y)]===6)crates.set(idx(x,y),{x,y,hp:38*Math.pow(hpK(floorN),.85),sh:0});
}
/* once the foes are in place: fill and lock the cells */
function setCells(){
 for(const r of rooms){if(!r.cells)continue;const l=enemies.filter(e=>!e.big&&!e.rare&&!e.mini&&!e.spc&&!e.extra&&e.type!=='sniper'&&inRoom(r,e,0));for(const c of r.cells){const e=l.shift();if(!e)break;e.x=c.x;e.y=c.y;e.hold=1e9;e.cell=r;c.e=1;}for(const c of r.cells)if(c.e)grid[idx(c.d[0],c.d[1])]=5;r.jail=l.length>=0&&r.cells.some(c=>c.e);
  for(const e of enemies)if(!e.cell&&inRoom(r,e,0)&&bfs(r.cx,r.cy)[idx(Math.floor(e.x/T),Math.floor(e.y/T))]<0){e.x=(r.cx+.5)*T;e.y=(r.cy+.5)*T;}}
}
function stepRooms(){
 for(const r of rooms)if(r.jail&&(inRoom(r,P,-2.5)||cur.left<=r.cells.length&&!enemies.some(e=>e.id!==undefined&&!e.cell&&!e.dead))){r.jail=0;
  for(const c of r.cells)if(c.e){const[x,y]=c.d;grid[idx(x,y)]=0;explored[idx(x,y)]=0;puff((x+.5)*T,(y+.5)*T,6,120,'#8d93a8',9);spark((x+.5)*T,(y+.5)*T,0,3.2,8,260);}
  for(const e of enemies)if(e.cell===r){e.hold=rnd(.25,.8);e.cell=null;e.awake=true;e.hop=.3;}flowT=0;reveal(Math.floor(P.x/T),Math.floor(P.y/T),14);sfx('slam',{p:.8});sfx('warn',{p:.8});shake=Math.max(shake,8);say('감옥 문이 열렸다!',1.8);}
 for(const r of rooms)if((r.des||r.calm)&&!r.said&&inRoom(r,P,-.5)&&msgT<=0){r.said=1;if(r.calm)say('한숨 돌리는 방',1.2);else if(r.des==='bridge')say('다리 — 적을 밀어 떨어뜨리세요',1.8);else if(r.des==='store')say('창고 — 나무 상자는 부서집니다',1.8);}
}
function hitCrate(i,d){const c=crates.get(i);if(!c)return;c.hp-=d;c.sh=.12;if(c.hp>0)return;crates.delete(i);grid[i]=0;explored[i]=0;const x=(c.x+.5)*T,y=(c.y+.5)*T;burst(x,y,'#a8743e',12,200,.6,5);puff(x,y,5,80,'#8a6a48',9);sfx('locker',{x,y,p:1.4,gap:.04});flowT=0;reveal(c.x,c.y,1);if(Math.random()<.1)drop(x,y,'scrap',1);else if(Math.random()<.05)dropAmmo(x,y);}
const cratesNear=(x,y,R,d,a,arc)=>{for(const[i,c]of[...crates]){const dx=(c.x+.5)*T-x,dy=(c.y+.5)*T-y;if(hyp(dx,dy)<R+14&&(arc===undefined||Math.abs(angDiff(Math.atan2(dy,dx),a))<arc/2+.3))hitCrate(i,d);}};
/* shoved over the edge */
function edgeFall(e){const k=hyp(e.kx,e.ky);if(k<130||e.big||e.mini||e.rare||e.z>0)return;const x=Math.floor((e.x+e.kx/k*(e.r+9))/T),y=Math.floor((e.y+e.ky/k*(e.r+9))/T);if(x<0||y<0||x>=W||y>=H||grid[idx(x,y)]!==7||e.fel>rt)return;e.fel=rt+1;if(e.elite){addText(e.x,e.y-50,'매달렸다!','#ffcf4a',1);trapHit(e,1.1,0,0,1);if(!e.dead){e.kx=e.ky=0;e.stunT=.8;}return;}addText(e.x,e.y-40,'추락!','#ffcf4a',1);sfx('bounce',{x:e.x,y:e.y,p:.5});kill(e,0,0);cur.score+=60;}
const drawPit=(x,y)=>{const X=x*T,Y=y*T;ctx.fillStyle='#04050a';ctx.fillRect(X,Y,T,T);if(grid[idx(x,y-1)]!==7){ctx.fillStyle='#232738';ctx.fillRect(X,Y,T,10);ctx.fillStyle='#12141f';ctx.fillRect(X,Y+10,T,9);ctx.fillStyle='rgba(255,255,255,.14)';ctx.fillRect(X,Y,T,2);}if(grid[idx(x-1,y)]===0){ctx.fillStyle='rgba(255,255,255,.1)';ctx.fillRect(X,Y,2,T);}if(grid[idx(x+1,y)]===0){ctx.fillStyle='rgba(255,255,255,.1)';ctx.fillRect(X+T-2,Y,2,T);}if(grid[idx(x,y+1)]===0){ctx.fillStyle='rgba(255,255,255,.2)';ctx.fillRect(X,Y+T-2,T,2);}};
const drawBars=(x,y)=>{const X=x*T,Y=y*T-WH;ctx.fillStyle='#0b0c12';ctx.fillRect(X,Y+4,T,T+WH-4);ctx.fillStyle='#2a2e40';ctx.fillRect(X,Y,T,5);for(let i=0;i<5;i++){ctx.fillStyle='#8d97b2';ctx.fillRect(X+2+i*6,Y+5,3,T+WH-7);ctx.fillStyle='#4a5268';ctx.fillRect(X+4+i*6,Y+5,1,T+WH-7);}ctx.fillStyle='#59617a';ctx.fillRect(X,Y+20,T,4);};
const drawCrate=(x,y)=>{const c=crates.get(idx(x,y)),j=c&&c.sh>0?(c.sh-=.016,Math.sin(rt*90)*2):0,X=x*T+j,Y=y*T-WH+2,h=T+WH-3;ctx.fillStyle='#1a100a';ctx.fillRect(X,Y,T,h);ctx.fillStyle='#b07a42';ctx.fillRect(X+2,Y+2,T-4,T-8);ctx.fillStyle='#8a5a30';ctx.fillRect(X+2,Y+T-6,T-4,h-T+4);ctx.fillStyle='#d09a5c';ctx.fillRect(X+2,Y+2,T-4,3);ctx.fillStyle='#6e4522';ctx.fillRect(X+2,Y+11,T-4,2);ctx.fillRect(X+2,Y+19,T-4,2);ctx.fillRect(X+5,Y+T-6,3,h-T+4);ctx.fillRect(X+T-8,Y+T-6,3,h-T+4);if(c&&c.hp<22*Math.pow(hpK(floorN),.85)){ctx.strokeStyle='#2a1808';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(X+8,Y+3);ctx.lineTo(X+15,Y+13);ctx.lineTo(X+11,Y+24);ctx.moveTo(X+15,Y+13);ctx.lineTo(X+26,Y+18);ctx.stroke();}};
/* ---------- bullet-hell mini-bosses: slow, big shots with gaps you can walk through ---------- */
const MINI=['turret','twin','mortar'],minis=()=>meta.re>2?MINI.concat('laser'):MINI;
function putMini(N,f){
 const r=rooms.find(r=>r.mini);if(!r)return;const m=mulberry(f.seed^60013),ML=minis(),k=!meta.re&&N<10?ML[N-7]:ML[Math.floor(m()*ML.length)],x=(r.cx+.5)*T,y=(r.cy+.5)*T;let l=k==='twin'?[['twin',-90,0],['twin',90,1]]:[[k,0,0]];
 if(meta.re>3&&k!=='twin'){const o=ML.filter(q=>q!==k&&q!=='twin');l=[[k,-120,0],[o[Math.floor(m()*o.length)],120,0]];}
 for(const[q,dx,tw]of l){spawnEnemy(q,x+dx,y,false);const e=enemies[enemies.length-1];e.mini=1;e.sealed=1;e.inv=1e9;e.rm=r;e.tw=tw;if(l.length>1&&q!=='twin')e.hp=e.maxHp*=.62;}
}
const orbS=(e,a,v,o)=>eb(e,a,v,e.dmg,5.2,ET[e.type].n+'의 탄막',Object.assign({sz:8,big:1,col:'#ff5a8a',c:'255,80,140'},o));
function miniAct(e,dt,dx,dy,d,want){
 e.kx=e.ky=0;e.stunT=0;const rage=e.type==='twin'?enemies.filter(o=>o.type==='twin'&&!o.dead).length<2:e.hp<e.maxHp*.5,r=e.rm;e.at=(e.at||0)+dt;
 if(e.type==='laser')return laserAct(e,dt);
 if(e.type==='turret'){e.aim+=dt*(e.cool>0?.4:2);
  if(e.cool>0){e.cool-=dt;if(Math.random()<dt*20)puff(e.x,e.y,1,40,'#aab0c0',8,30);return;}
  e.sp=(e.sp||0)+dt*(rage?1.55:1.25)*(Math.floor(e.at/3.2)%2&&rage?-1:1);e.ft=(e.ft||0)-dt;if(e.ft<=0){e.ft=.14;const n=(rage?5:4)+(floorN>=18?1:0);for(let i=0;i<n;i++)orbS(e,e.sp+i*TAU/n,128);sfx('eshot',{x:e.x,y:e.y,v:.4,p:.8,gap:.1});e.sq=.3;}
  if(e.at>6.4){e.at=0;e.cool=2;addText(e.x,e.y-70,'과열! 지금 쏘세요','#ffcf4a',1);sfx('stun',{p:.8,v:.6});}
  return;}
 if(e.type==='twin'){e.aim=want;const T0=rage?1.05:1.5,q=Math.floor(e.at/T0),mine=rage||q%2===e.tw;
  if(q!==e.lq){e.lq=q;if(mine){e.sq=.8;shotFx(e,'shotgun',.4);if(q%4<2||rage&&q%2)for(let i=-4;i<=4;i++)orbS(e,want+i*.27,150,{col:e.tw?'#5ad0ff':'#ff9a3c',c:e.tw?'90,200,255':'255,150,60'});else{const g=want+rnd(.5,.9)*(Math.random()<.5?1:-1);for(let i=0;i<24;i++){const a=i*TAU/24;if(Math.abs(angDiff(a,g))>.42)orbS(e,a,118,{col:e.tw?'#5ad0ff':'#ff9a3c',c:e.tw?'90,200,255':'255,150,60'});}}}}
  /* they keep to opposite sides of the room */
  const a=time*.5+e.tw*Math.PI,gx=(r.cx+.5)*T+Math.cos(a)*r.w*T*.32,gy=(r.cy+.5)*T+Math.sin(a)*r.h*T*.3,l=hyp(gx-e.x,gy-e.y)||1;if(l>8)go(e,(gx-e.x)/l,(gy-e.y)/l,dt);return;}
 e.aim=want;const T1=rage?2.3:3;if(e.at>T1){e.at=0;e.sw=.25;e.sq=.8;const n=rage?4:3;for(let i=0;i<n;i++){const[lx,ly]=i?[P.x+rnd(-150,150),P.y+rnd(-110,110)]:lead(.5);lob(e,clamp(lx,(r.x+1)*T,(r.x+r.w-1)*T),clamp(ly,(r.y+1)*T,(r.y+r.h-1)*T),46,e.dmg*1.5,1.15+i*.22,'폭격수의 포탄');lobs[lobs.length-1].rad=[e,(rage?14:11)+(floorN>=18?2:0)];}sfx('rocket',{x:e.x,y:e.y,v:.5});}
 const w=d<170?-1:d>300?1:0;go(e,dx/d*w-dy/d*.5*e.strafe,dy/d*w+dx/d*.5*e.strafe,dt);if(Math.random()<dt*.4)e.strafe*=-1;
}
function lobBurst(l){const[e,n]=l.rad,o=rnd(0,TAU);for(let i=0;i<n;i++)orbS({x:l.x,y:l.y,dmg:e.dmg,type:e.type},o+i*TAU/n,112,{col:'#ffb03c',c:'255,170,60'});light(l.x,l.y,120,'255,170,80',.2);}
function drawMini(e){
 const x=Math.round(e.x),y=Math.round(e.y),q=e.sq||0;shadow(x,y,24);const hot=e.cool>0;
 ctx.fillStyle='#0b0c12';ctx.fillRect(x-20,y-20,40,24);ctx.fillStyle='#3f465c';ctx.fillRect(x-18,y-18,36,20);ctx.fillStyle='#59617a';ctx.fillRect(x-18,y-18,36,4);
 const lz=e.type==='laser',n=lz?beamN(e):(e.hp<e.maxHp*.5?5:4)+(floorN>=18?1:0);for(let i=0;i<n;i++){const a=(e.sp||0)+i*TAU/n;ctx.save();ctx.translate(x,y-26);ctx.rotate(a);ctx.fillStyle='#0b0c12';ctx.fillRect(6,-6,26+q*4,12);ctx.fillStyle=hot?'#ff7a4a':'#8d97b2';ctx.fillRect(8,-4,22+q*4,8);ctx.restore();}
 ctx.fillStyle='#0b0c12';ell(x,y-28,17,15);ctx.fill();ctx.fillStyle=e.flash>0?'#fff':hot?'#b8482e':'#6b7490';ell(x,y-28,15,13);ctx.fill();ctx.fillStyle=hot?'#ffcf4a':lz?'#5ce1ff':'#ff4a5a';ell(x,y-29,lz?8:5.5,lz?7:5);ctx.fill();ctx.fillStyle='#fff';ctx.fillRect(x-3,y-32,2,2);
}
/* you are being aimed at: a closing ring on you and an arrow toward the shooter, over everything else */
function drawScope(){
 if(state!=='play'||P.ul)return;for(const e of enemies){if(e.act!=='snipe'||e.dead)continue;const lk=e.actT<.45,k=clamp((e.actT-.45)/Math.max(.1,e.actM-.45),0,1),x=P.x-cam.x,y=P.y-cam.y-18,R=lk?19:22+58*k,a=Math.atan2(e.y-P.y,e.x-P.x),col=lk?'#fff':'#ff4436';
  ctx.save();ctx.translate(x,y);ctx.strokeStyle='rgba(10,8,14,.7)';ctx.lineWidth=lk?8:6;ctx.beginPath();ctx.arc(0,0,R,0,TAU);ctx.stroke();ctx.strokeStyle=col;ctx.lineWidth=lk?5:3;ctx.beginPath();ctx.arc(0,0,R,0,TAU);ctx.stroke();for(let i=0;i<4;i++){const q=i*Math.PI/2+(lk?0:rt*1.5);ctx.beginPath();ctx.moveTo(Math.cos(q)*(R-7),Math.sin(q)*(R-7));ctx.lineTo(Math.cos(q)*(R+9),Math.sin(q)*(R+9));ctx.stroke();}
  ctx.rotate(a);ctx.fillStyle='#16101a';ctx.beginPath();ctx.moveTo(R+40,0);ctx.lineTo(R+14,-14);ctx.lineTo(R+14,14);ctx.fill();ctx.fillStyle=col;ctx.beginPath();ctx.moveTo(R+34,0);ctx.lineTo(R+17,-9);ctx.lineTo(R+17,9);ctx.fill();ctx.rotate(-a);
  ctx.font='bold 17px sans-serif';ctx.textAlign='center';ctx.lineWidth=4;ctx.strokeStyle='#16101a';const t=lk?'피해!':'저격수가 노린다';ctx.strokeText(t,0,-R-16);ctx.fillStyle=lk?'#fff':'#ff8a7a';ctx.fillText(t,0,-R-16);ctx.restore();}
}
/* two shelters to choose from: a near one, and a far one that pays more */
let homes=[];const homeX=d=>Math.round(clamp(.45+d/42,1,3)*10)/10;
function pickHomes(){
 const D=bfs(Math.floor(P.x/T),Math.floor(P.y/T)),c=[];
 for(const r of rooms){if(r.secret||r.boss||r.mini||r.cells)continue;let q=null,b=1e9;for(let y=r.y+1;y<r.y+r.h-1;y++)for(let x=r.x+1;x<r.x+r.w-1;x++){const d=D[idx(x,y)],m=Math.abs(x-r.cx)+Math.abs(y-r.cy);if(d>=0&&m<b&&!isWallT(x,y)&&!isWallT(x,y-1)&&!isWallT(x+1,y)&&!isWallT(x-1,y)){b=m;q={x:(x+.5)*T,y:(y+.5)*T,d};}}
  if(!q||q.d<14)continue;q.n=enemies.filter(e=>!e.dead&&!e.extra&&inRoom(r,e,0)).length;q.bad=objs.some(o=>!o.off&&o.k!=='trader'&&hyp(o.x-q.x,o.y-q.y)<60)?25:0;c.push(q);}
 const best=(l,t)=>l.sort((a,b)=>Math.abs(a.d-t)+(a.n?0:18)+a.bad-Math.abs(b.d-t)-(b.n?0:18)-b.bad)[0],a=best(c.slice(),30);if(!a){const h=ahead();h.m=1;homes=[h];return h;}
 const f=best(c.filter(q=>q.d>=a.d+18),72);a.m=homeX(a.d);homes=[a];if(f){f.m=homeX(f.d);homes.push(f);cur.par+=8;}return a;
}
const homeHit=o=>homes.find(h=>hyp(h.x-o.x,h.y-o.y)<58);
const homeSay=()=>homes.length>1?'대피소가 두 곳! 멀수록 보상이 큽니다 (×'+homes[0].m+' / ×'+homes[1].m+')':'대피소로 데려가면 보상 ×'+homes[0].m;
function shut(s){
 const r=s.r,c=[];for(let x=r.x-1;x<=r.x+r.w;x++)for(const y of[r.y-1,r.y+r.h])if(!isWallT(x,y))c.push([x,y]);for(let y=r.y;y<r.y+r.h;y++)for(const x of[r.x-1,r.x+r.w])if(!isWallT(x,y))c.push([x,y]);
 P.x=clamp(P.x,r.x*T+12,(r.x+r.w)*T-12);P.y=clamp(P.y,r.y*T+12,(r.y+r.h)*T-12);
 for(const[x,y]of c)grid[idx(x,y)]=3;lock={s,c};flowT=0;sfx('slam',{p:1.4,v:.6});
}
function unlock(){if(!lock)return;for(const[x,y]of lock.c)grid[idx(x,y)]=0;lock=null;flowT=0;}
function totemGo(s,d,mod,rw,bonus){
 const D=DIFF[d];s.d=d;s.mod=mod;s.rwN=rw;s.bonus=bonus;s.need=D.c+(floorN>15&&d>1?2:0);s.c=0;s.ph='count';s.ct=5;s.last=6;s.h=cur.hits;s.spots=null;P.ban=mod==='nogun'?'gun':mod==='nomel'?'mel':null;
 say(D.n+' — '+s.need+'마리'+(mod!=='calm'?' · '+MODS[mod][0]:''),2);
}
function trialSpots(s){
 const r=s.r,l=[];let min=150;for(let t=0;t<900&&l.length<s.need;t++){if(t===500)min=105;const x=(ri(r.x,r.x+r.w-1)+.5)*T,y=(ri(r.y,r.y+r.h-1)+.5)*T;if(blocked(x,y,13)||hyp(x-P.x,y-P.y)<min||l.some(q=>hyp(q.x-x,q.y-y)<(t<500?44:26)))continue;l.push({x,y});}
 while(l.length<s.need&&l.length)l.push(Object.assign({},pick(l)));return l;
}
function trialSpawn(s){
 const D=DIFF[s.d],N=floorN,far=['gunner','spray'].filter(k=>N>=ET[k].from),mel=['grunt','runner','grunt','runner','axer'].filter(k=>N>=ET[k].from);let ran=s.d===1&&N<8?0:D.r,el=D.e;
 s.need=s.spots.length;for(const q of s.spots){
  if(hyp(q.x-P.x,q.y-P.y)<95){const n=trialSpots(Object.assign({},s,{need:1}))[0];if(n){q.x=n.x;q.y=n.y;}}
  const e=(spawnEnemy(pick(ran-->0?far:mel),q.x,q.y,el-->0),enemies[enemies.length-1]);Object.assign(e,{awake:true,trial:1,extra:1,hop:.3,hold:.45,gw:.15,pay:0});
  if(s.d===3)e.spd*=1.15;if(s.mod==='fast')e.spd*=1.3;if(s.mod==='slow')e.spd*=.7;if(s.mod==='giant'){e.s*=1.35;e.r*=1.25;e.maxHp*=1.4;e.hp=e.maxHp;}
  puff(q.x,q.y,7,80,'#b98cff',9);light(q.x,q.y-20,90,'185,140,255',.4);}
 sfx('roar',{p:1.3,v:.6});shake=Math.max(shake,8);
}
function trialEnd(s){s.on=0;s.ph=0;P.ban=null;for(const e of enemies)if(e.trial&&!e.dead){e.dead=true;if(e.axe)e.axe.done=true;puff(e.x,e.y,9,90,'#b98cff',9);}for(const b of ebullets)b.life=0;for(const l of lobs)l.done=true;zones=[];unlock();}
function stepTotem(s,dt){
 const p=P,o=s.o;
 if(s.ph==='roll'){const q=s.roll,a=q.t;q.t+=dt;for(const z of[.9,1.7,2.5])if(a<z&&q.t>=z)sfx('slam',{p:1.2+z*.2,v:.5});if(q.t<2.5)sfx('ui',{gap:.07,p:1+q.t*.2});if(a<2.5&&q.t>=2.5&&q.jack)sfx('special');if(q.t>3.5)totemGo(s,q.d,q.m,q.rw,q.jack?3:1.5);return;}
 if(s.ph==='count'){
  s.ct-=dt;const n=Math.ceil(s.ct);if(n<s.last&&n>0){s.last=n;sfx('coin',{p:.7+(5-n)*.14,v:2.4});if(n===3)s.spots=trialSpots(s);}
  if(s.ct<=0){s.ph='fight';s.t=DIFF[s.d].T;s.h=cur.hits;p.lateH=0;trialSpawn(s);}return;}
 s.t-=dt;
 if(s.c>=s.need){trialEnd(s);trialPay(s);return;}
 if(cur.hits>s.h||s.t<=0){const why=s.t<=0?'시간 초과':'맞았다';trialEnd(s);cur.hits=s.h;p.lateH=0;s.tries--;s.c=0;if(s.tries>0){o.off=0;say(why+' — '+s.tries+'번 더 할 수 있습니다',2.2);sfx('deny',{v:2});}else subFail(s,'도전 실패');}
}
function trialPay(s){
 const f=fl(floorN),k=f.sub[s.i]?repRate(f):1,m=DIFF[s.d].m*s.bonus,x=P.x,y=P.y-10,ck=n=>{let c=0;for(let i=0;i<Math.floor(n)+(Math.random()<n%1?1:0);i++)if(Math.random()<k)c++;return c;};
 cur.tot=Math.max(cur.tot||0,s.d+1);
 if(s.rwN==='gold')coins(x,y,Math.round(budget()*.32*m*k),14);
 else if(s.rwN==='mat'){for(let i=ck(4*m);i-->0;)drop(x,y,wantedPart(),1);const c=ck(3*m);if(c)drop(x,y,'scrap',c);const q=ck(.7*m);if(q)drop(x,y,'prec',1,q);}
 else{if(k===1&&s.d>1)drop(x,y,'frag',1,s.d===3?2:1);if(k===1&&s.bonus>2)drop(x,y,'frag',1,1);const q=ck(1+.8*m);if(q)drop(x,y,'prec',1,q);if(floorN>3){const a=ck(.35*m);if(a)drop(x,y,'alloy',1,a);}}
 if(s.d===3&&k===1&&s.rwN!=='spec')drop(x,y,'frag',1);
 subDone(s,1);say(DIFF[s.d].n+' 성공! '+RW[s.rwN]+(s.bonus>2?' 대박!':''),2.6);
}
function drawTotemUI(F){
 if(menu&&menu.job)drawJob(F);else if(menu){
  const s=menu.s,w=Math.min(560,VW-24),h=212,x=clamp(Math.max(VW/2-w/2,276),12,Math.max(12,VW-w-12)),y=Math.max(150,VH/2-h-60);panel(x,y,w,h);ctx.fillStyle='rgba(8,9,14,.6)';rr(x,y,w,h,8);ctx.fill();ctx.textAlign='left';F(17,1);ctx.fillStyle='#fff';ctx.fillText('도전의 토템',x+16,y+27);ctx.textAlign='right';F(14,1);ctx.fillStyle='#ffcf4a';ctx.fillText('보상: '+RW[s.rw]+' · 기회 '+s.tries+'번',x+w-16,y+27);
  DIFF.forEach((d,i)=>{const yy=y+42+i*34;ctx.fillStyle='rgba(42,47,74,.9)';rr(x+12,yy,w-24,29,6);ctx.fill();ctx.fillStyle='#fac775';rr(x+18,yy+5,20,19,4);ctx.fill();ctx.textAlign='center';F(13,1);ctx.fillStyle='#1a1406';ctx.fillText(pickN(i),x+28,yy+19);ctx.textAlign='left';F(14,1);ctx.fillStyle=d.col;ctx.fillText(d.n,x+48,yy+20);F(13);ctx.fillStyle='#fff';ctx.fillText((d.c+(floorN>15&&i>1?2:0))+'마리'+(d.e?' · 정예 '+d.e:'')+(i===3?' · 더 빠름':''),x+104,yy+20);ctx.textAlign='right';ctx.fillStyle='#9fe1cb';ctx.fillText('보상 '+d.m+'배'+(i===3?' + 코어 조각':s.rw==='spec'&&i===2?' · 코어 조각':''),x+w-22,yy+20);});
  ctx.textAlign='center';F(13);ctx.fillStyle='#c3c6d8';ctx.fillText((dev==='pad'?'십자키':'숫자 키')+'로 선택 · 한 대도 안 맞아야 성공 · '+(dev==='pad'?padN(1):kn('use'))+' 취소',x+w/2,y+h-12);
 }
 const s=lock&&lock.s;if(!s)return;
 if(s.ph==='roll'){
  const q=s.roll,w=Math.min(520,VW-24),x=VW/2-w/2,y=Math.max(140,VH/2-190),cw=(w-40)/3;panel(x,y,w,112);ctx.textAlign='center';F(15,1);ctx.fillStyle='#d9a8ff';ctx.fillText('혼돈의 토템',VW/2,y+23);
  const mk=Object.values(MODS),rk=Object.values(RW),cy=Math.floor(q.t*14);[[DIFF[q.t<.9?cy%4:q.d].n,DIFF[q.t<.9?cy%4:q.d].col,.9],[q.t<1.7?mk[(cy+3)%mk.length][0]:MODS[q.m][0],MODS[q.m][1]&&q.t>=1.7?'#7be07b':'#fff',1.7],[(q.t<2.5?rk[cy%3]:RW[q.rw]+(q.jack?' ×2':'')),q.jack&&q.t>=2.5?'#ffcf4a':'#fff',2.5]].forEach((c,i)=>{const xx=x+12+i*(cw+8),on=q.t>=c[2],pop=on?Math.max(0,1-(q.t-c[2])*5):0;ctx.fillStyle=on?'rgba(60,44,92,.95)':'rgba(30,33,52,.95)';rr(xx,y+36,cw,60,8);ctx.fill();F(17+pop*8,1);ctx.fillStyle=on?c[1]:'#8d93a8';ctx.fillText(c[0],xx+cw/2,y+72);});
  if(q.jack&&q.t>=2.5){F(24,1);ctx.fillStyle='#ffcf4a';ctx.fillText('대박!',VW/2,y+142);}
 }
 if(s.ph==='count'&&s.ct>0){const n=Math.ceil(s.ct),k=1-(n-s.ct);F(70+k*50,1);ctx.textAlign='center';ctx.globalAlpha=.35+.65*k;ctx.strokeStyle='#0b0c12';ctx.lineWidth=8;ctx.strokeText(n,VW/2,VH*.36);ctx.fillStyle=n<4?'#d9a8ff':'#fff';ctx.fillText(n,VW/2,VH*.36);ctx.globalAlpha=1;}
}
function drawSpots(){const s=lock&&lock.s;if(!s||s.ph!=='count'||!s.spots)return;const k=1-s.ct/3;for(const q of s.spots){ctx.strokeStyle='#c98bff';ctx.lineWidth=2.5;ell(q.x,q.y,17,10);ctx.stroke();ctx.fillStyle='rgba(180,110,255,.45)';ell(q.x,q.y,17*k,10*k);ctx.fill();}}
function drawBarrier(x,y){const a=.5+.2*Math.sin(rt*5+x+y),X=x*T,Y=y*T;ctx.fillStyle=`rgba(150,80,240,${a})`;ctx.fillRect(X,Y-16,T,T+16);ctx.fillStyle='rgba(225,190,255,.75)';ctx.fillRect(X,Y-16,T,3);for(let i=0;i<3;i++)ctx.fillRect(X+5+i*10,Y-16+((rt*46+i*17+x*9)%44),3,8);}
function drawOffer(F,by){
 const o=offer,mel=WP[o.id].mel,old=mel?P.melee:P.slots[o.slot],w=Math.min(500,VW-20),x=VW/2-w/2,y=by-104;panel(x,y,w,94);ctx.fillStyle='rgba(8,9,14,.55)';rr(x,y,w,94,8);ctx.fill();
 const col=(id,xx,t)=>{F(12);ctx.textAlign='left';ctx.fillStyle='#a5a9bd';ctx.fillText(t,xx,y+20);F(16,1);ctx.fillStyle='#fff';ctx.fillText(WP[id].n,xx,y+40);F(13);ctx.fillStyle='#9fe1cb';ctx.fillText(ROLE[id][0]+(TY[id]?' · '+TYN[TY[id]]:''),xx,y+58);};
 col(o.id,x+16,'새 무기');col(old,x+w/2+8,mel?'지금 근접 무기':(o.slot+1)+'번 무기');
 F(14,1);const k=(t,l,xx,c)=>{ctx.fillStyle=c;rr(xx,y+67,20,19,4);ctx.fill();ctx.fillStyle='#1a1406';ctx.textAlign='center';ctx.fillText(t,xx+10,y+81);ctx.textAlign='left';ctx.fillStyle='#fff';ctx.fillText(l,xx+27,y+81);};k(dev==='pad'?'↑':'Y','바꾸기',x+16,'#fac775');k(dev==='pad'?'↓':'N','무기고에 넣기',x+w/2+8,'#a5a9bd');
 ctx.fillStyle='#22263a';ctx.fillRect(x+8,y+90,w-16,2);ctx.fillStyle='#fac775';ctx.fillRect(x+8,y+90,(w-16)*clamp(o.t/8,0,1),2);
}

/* ---------- save code: copy it out, paste it back ---------- */
let codeT='';
async function packSave(){
 if(uiMode==='shop'||uiMode==='set'&&setBack==='shop')save(true);const o=JSON.stringify({s:store.get('wipeout3_run'),r:rec,m:meta});let b=new TextEncoder().encode(o),h='JM8R.';
 try{const c=new Blob([b]).stream().pipeThrough(new CompressionStream('gzip'));b=new Uint8Array(await new Response(c).arrayBuffer());h='JM8Z.';}catch(e){}
 let t='';for(let i=0;i<b.length;i+=4096)t+=String.fromCharCode.apply(null,b.subarray(i,i+4096));return h+btoa(t);
}
async function unpackSave(t){
 t=t.replace(/\s+/g,'');const z=t.startsWith('JM8Z.');if(!z&&!t.startsWith('JM8R.')||t.length>400000)throw 0;const q=atob(t.slice(5));let b=new Uint8Array(q.length);for(let i=0;i<q.length;i++)b[i]=q.charCodeAt(i);
 if(z)b=new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());return cleanSave(JSON.parse(new TextDecoder().decode(b)));
}
/* a pasted code is untrusted text: rebuild everything from known names and plain numbers */
function cleanSave(o){
 const num=(v,a,b,d)=>Number.isFinite(+v)?clamp(+v,a,b):d,big=1e7,ids=q=>{const r={};for(const k in q||{})if(/^\d{1,4}$/.test(k))r[k]=1;return r;},s=o.s,p=migrate(s.p),run0=s.run,top=Math.floor(num(run0.top,1,999,1)),q={gold:Math.floor(num(p.gold,0,big,0)),hp:num(p.hp,1,big,100),gren:Math.floor(num(p.gren,0,99,3)),slots:[null,null,'pistol'],guns:{},mats:{},st:{},melee:'shove',bag:{cap:Math.floor(num(p.bag&&p.bag.cap,2,6,2)),med:0,am:{}}};
 for(const id in WP){const g=p.guns[id];if(!g)continue;const n=newGun(id);for(const m in n.lv)n.lv[m]=Math.floor(num(g.lv&&g.lv[m],0,MAXLV,0));const own=k=>typeof k==='string'&&Object.prototype.hasOwnProperty.call(WP[id].sp,k);if(own(g.sp))n.sp=g.sp;if(n.sp&&own(g.sp2)&&g.sp2!==g.sp)n.sp2=g.sp2;n.mas=Math.floor(num(g.mas,0,10,0));n.xp=num(g.xp,0,big,0);n.mag=Math.floor(num(g.mag,0,999,0));n.res=Math.floor(num(g.res,0,99999,0));if(WP[id].dur)n.dur=num(g.dur,0,99999,0);q.guns[id]=n;}
 if(!q.guns.pistol)throw 0;for(const i of[0,1])if(MAINS.includes(p.slots[i])&&q.guns[p.slots[i]])q.slots[i]=p.slots[i];if(WP[p.melee]&&WP[p.melee].mel&&!WP[p.melee].blade&&q.guns[p.melee])q.melee=p.melee;
 for(const k in MAT)q.mats[k]=Math.floor(num(p.mats[k],0,big,0));for(const t of STATS)q.st[t.k]=Math.floor(num(p.st[t.k],0,t.max,0));
 q.ult=Math.floor(num(p.ult,0,ULT,0));
 if(p.bag){q.bag.med=Math.floor(num(p.bag.med,0,6,0));for(const k in AMN)q.bag.am[k]=Math.floor(num(p.bag.am&&p.bag.am[k],0,6,0));}
 const thM=Math.floor(num(run0.thM===undefined?run0.th:run0.thM,0,20,0)),R={top,thM,th:Math.min(thM,Math.floor(num(run0.th,-3,20,0))),thL:run0.thL?1:0,seen:{},dn:Math.floor(num(run0.dn,0,99,0)),floors:{},use:{}};for(const k in SPC)if(run0.seen&&run0.seen[k])R.seen[k]=1;if(run0.gift&&Array.isArray(run0.gift.o)){const o=run0.gift.o.filter(k=>typeof k==='string'&&Object.prototype.hasOwnProperty.call(GIFT,k)).slice(0,3);if(o.length)R.gift={n:Math.min(o.length,Math.floor(num(run0.gift.n,1,3,1))),o};}for(const k in TYN)if(run0.use&&run0.use[k])R.use[k]=num(run0.use[k],0,big,0);
 for(const n in run0.floors||{}){if(!/^\d{1,3}$/.test(n))continue;const f=run0.floors[n],z=R.floors[n]={seed:Math.floor(num(f.seed,0,2147483647,1)),n:Math.floor(num(f.n,0,999,0)),loot:ids(f.loot),box:ids(f.box),sub:ids(f.sub),all:f.all?1:0,clear:f.clear?1:0,att:Math.floor(num(f.att,0,9999,0))};if(f.secret)z.secret=1;if(f.gv)z.gv=[1,2,3,4,5].includes(+f.gv)?+f.gv:1;if([1,2].includes(+f.map))z.map=+f.map;if(Array.isArray(f.spc))z.spc=f.spc.filter(k=>typeof k==='string'&&Object.prototype.hasOwnProperty.call(SPC,k)).slice(0,2);if(Array.isArray(f.thm)){z.thm=f.thm.filter(k=>AF[k]&&ET[k].w).slice(0,2);}if(TYN[f.ad]){z.ad=f.ad;z.adp=num(f.adp,0,.6,.2);}}
 const rc={};for(const n in o.r||{}){if(!/^\d{1,3}$/.test(n))continue;const a=o.r[n],z=rc[n]={stars:Math.floor(num(a.stars,0,5,0)),score:Math.floor(num(a.score,0,1e9,0)),crown:!!a.crown,time:Math.floor(num(a.time,0,99999,0)),hits:Math.floor(num(a.hits,0,9999,0)),combo:Math.floor(num(a.combo,0,99999,0)),gear:String(a.gear||'').replace(/[^\p{L}\p{N} ,.]/gu,'').slice(0,80)};if(a.tb)z.tb=Math.floor(num(a.tb,0,20,0));if(a.tot)z.tot=Math.floor(num(a.tot,0,4,0));}
 return{m:o.m?metaClean(o.m):null,s:{v:8,run:R,floorN:top,shop:true,kills:Math.floor(num(s.kills,0,big,0)),p:q},r:rc};
}
function codeSay(t){const n=document.getElementById('codeMsg');if(n)n.textContent=t;}
async function copyCode(){
 codeT=await packSave();const a=document.getElementById('code');if(a){a.value=codeT;a.focus();a.select();}
 let ok=false;try{await navigator.clipboard.writeText(codeT);ok=true;}catch(e){try{ok=document.execCommand('copy');}catch(e2){}}
 codeSay(ok?'복사했습니다. 다른 곳에 붙여 넣어 보관하세요.':'자동 복사가 막혀 있습니다. 위 글자를 직접 복사해 주세요.');
}
let codeAsk='';
async function pasteCode(){
 const a=document.getElementById('code'),t=a?a.value.trim():'';if(!t||t===codeT){codeSay('불러올 코드를 칸에 붙여 넣고 다시 눌러 주세요.');return;}
 let o;try{o=await unpackSave(t);}catch(e){codeSay('읽을 수 없는 코드입니다. 전부 복사했는지 확인해 주세요.');sfx('deny');return;}
 if(codeAsk!==t){codeAsk=t;codeSay(o.s.run.top+'층 저장입니다. 지금 진행을 덮어씁니다. 한 번 더 누르면 불러옵니다.');return;}
 codeAsk='';applySave(o);
}
function applySave(o){
 store.set('wipeout3_run',o.s);rec=o.r;store.set('wipeout_rec',rec);if(o.m){meta=o.m;saveMeta();}if(o.s.run.top>(store.get('wipeout3_best')||0))store.set('wipeout3_best',o.s.run.top);loadGame();
}
const codeHTML=()=>!ADMIN?'':`<h2>세이브 코드</h2><p class="dim">장비, 강화, 재료, 층 기록이 모두 들어 있습니다. 다른 기기로 옮기거나 백업할 때 쓰세요.</p><textarea id="code" rows="3" spellcheck="false" aria-label="세이브 코드" placeholder="복사를 누르면 여기에 코드가 나옵니다"></textarea><div class="row"><button class="buy" data-a="copy">코드 복사</button><button data-a="paste">이 코드로 불러오기</button><span class="dim" id="codeMsg" role="status"></span></div>`;
const masNeed=L=>Math.round(25*Math.pow(1.35,L));

/* ---------- drawing for all of the above ---------- */
function drawObj(o){
 const x=Math.round(o.x),y=Math.round(o.y),a=k=>blit(ctx,item(k),x,y,1),bob=Math.sin(time*3+o.x)*2;
 if(o.k==='cage'){shadow(x,y,16);if(!o.off)blit(ctx,body('ally',4+(Math.floor(time*2)&1),0,0,0),x,y,1);ctx.strokeStyle='#16101a';ctx.lineWidth=5;const bars=()=>{ctx.beginPath();for(let i=-2;i<3;i++){if(o.off&&i===0)continue;ctx.moveTo(x+i*9,y+3);ctx.lineTo(x+i*9,y-52);}ctx.moveTo(x-19,y-52);ctx.lineTo(x+19,y-52);ctx.moveTo(x-19,y+3);ctx.lineTo(x+19,y+3);ctx.stroke();};bars();ctx.strokeStyle='#8d95a8';ctx.lineWidth=2.5;bars();}
 else if(o.k==='ore'){if(!o.off){shadow(x,y,13);blit(ctx,item('ore'),x,y-12,1.3,1.3);}}
 else if(o.k==='parcel'){if(!o.off){shadow(x,y,11);blit(ctx,item('parcel'),x,y-10+bob,1.1,1.1);}}
 else if(o.k==='trader'){shadow(x,y,10);blit(ctx,body('trader',4+(Math.floor(time*2)&1),0,0,0),x,y,1);if(!o.off){ctx.font='bold 13px sans-serif';ctx.textAlign='center';ctx.fillStyle='#ffcf4a';ctx.fillText('내 짐 못 봤소?',x,y-62+bob);}}
 else if(o.k==='site'){if(o.done||o.off)return;const left=o.s.T-o.s.c;ctx.strokeStyle=o.on?'#ff5a3c':'#ffcf4a';ctx.lineWidth=3;ctx.setLineDash([7,5]);ell(x,y,26,15);ctx.stroke();ctx.setLineDash([]);
  if(o.on){if(o.sh>0)o.sh-=.016;shadow(x,y,14);const j=o.sh>0?Math.sin(rt*90)*3:0;blit(ctx,item('bomb'),x+j,y-10,2.1+(left<4?Math.sin(rt*18)*.15:0),2.1);ctx.fillStyle='#16101a';ctx.fillRect(x-27,y-44,54,9);ctx.fillStyle=o.hp<35?'#ff5a4a':'#6be08a';ctx.fillRect(x-26,y-43,52*clamp(o.hp/100,0,1),7);if(left<4){ctx.strokeStyle='rgba(255,80,60,.8)';ctx.lineWidth=2;ell(x,y,150*P.area,150*P.area);ctx.stroke();}}
  else{blit(ctx,item('bomb'),x,y-8,1.4,1.4);if(o.pt>0){ctx.fillStyle='#16101a';ctx.fillRect(x-22,y-40,44,8);ctx.fillStyle='#ffcf4a';ctx.fillRect(x-21,y-39,42*o.pt/1.1,6);}}}
 else if(o.k==='beacon'){if(o.on&&!o.s.st){ctx.strokeStyle='rgba(92,225,255,.5)';ctx.lineWidth=2;ctx.setLineDash([10,8]);ctx.beginPath();ctx.arc(x,y,o.s.R||230,0,TAU);ctx.stroke();ctx.setLineDash([]);ctx.fillStyle='rgba(92,225,255,.05)';ctx.fill();}shadow(x,y,13);blit(ctx,item('beacon'),x-8,y-22,1.2,1.2);}
 else if(o.k==='totem'){shadow(x,y,13);blit(ctx,item('totem'),x-8,y-20,1.2,1.2);}
 else if(o.k==='altar'){shadow(x,y,18);blit(ctx,item('altar'),x-8,y-12,1.4,1.3);}
 else if(o.k==='fire'){shadow(x,y,13);blit(ctx,item('logs'),x-8,y-4,1.1,1.1);if(!o.used)for(let i=0;i<4;i++){const h=14+Math.sin(rt*9+i*2)*5;ctx.fillStyle=i%2?'#ffd24a':'#ff7a2a';ctx.beginPath();ctx.ellipse(x+(i-1.5)*6,y-8-h/2,5,h*.6,0,0,TAU);ctx.fill();}}
 else if(o.k==='anvil'){shadow(x,y,15);blit(ctx,item('anvil'),x-8,y-10,1.2,1.2);}
}
function drawAlly(){const a=ally,x=Math.round(a.x),y=Math.round(a.y);shadow(x,y,9);blit(ctx,body('ally',frame(a.moving,a.walk),0,0,a.hitT>.72),x,y,a.face);ctx.fillStyle='#16101a';ctx.fillRect(x-17,y-56,34,6);ctx.fillStyle='#6be08a';ctx.fillRect(x-16,y-55,32*clamp(a.hp/a.maxHp,0,1),4);}
function drawHome(){if(!homes.length||!subs.some(s=>!s.st&&(s.k==='rescue'||s.k==='ore')&&(ally||P.carry||objs.some(o=>o.sent&&!o.off))))return;homes.forEach((h,i)=>{ctx.strokeStyle=i?'#ffcf4a':'#5ce1ff';ctx.lineWidth=3;ell(h.x,h.y,46+Math.sin(time*4)*3,26);ctx.stroke();ctx.fillStyle=i?'rgba(255,207,74,.14)':'rgba(92,225,255,.12)';ctx.fill();ctx.font='bold 16px sans-serif';ctx.textAlign='center';ctx.lineWidth=4;ctx.strokeStyle='#16101a';ctx.strokeText('보상 ×'+h.m,h.x,h.y+5);ctx.fillStyle=i?'#ffcf4a':'#9fefff';ctx.fillText('보상 ×'+h.m,h.x,h.y+5);});}
function drawCracks(){
 for(const s of subs)if(s.door&&!s.open)for(const[i,j]of s.door){if(!explored[idx(i,j)])continue;const x=i*T,y=j*T-WH;ctx.fillStyle='rgba(255,190,70,.3)';ctx.fillRect(x+1,y+1,T-2,T-2);ctx.strokeStyle='#ffcf4a';ctx.lineWidth=2;ctx.strokeRect(x+3,y+3,T-6,T-6);ctx.fillStyle='#ffcf4a';for(const a of[7,T-10])for(const b of[7,T-10])ctx.fillRect(x+a,y+b,3,3);}
 for(const c of cracks){if(c.open)continue;for(const[i,j]of c.c){if(!explored[idx(i,j)])continue;const x=i*T,y=j*T-WH,h=(i*7+j*13)%5;
  ctx.strokeStyle='#14101a';ctx.lineWidth=3;ctx.lineJoin='miter';ctx.beginPath();ctx.moveTo(x+4+h,y+2);ctx.lineTo(x+13,y+11);ctx.lineTo(x+9,y+19);ctx.lineTo(x+18,y+28);ctx.lineTo(x+15,y+42);ctx.moveTo(x+13,y+11);ctx.lineTo(x+27,y+7+h);ctx.moveTo(x+18,y+28);ctx.lineTo(x+29,y+24);ctx.moveTo(x+9,y+19);ctx.lineTo(x+1,y+25);ctx.stroke();
  ctx.strokeStyle='rgba(255,226,160,'+(.35+.25*Math.sin(time*3+i))+')';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(x+6+h,y+2);ctx.lineTo(x+15,y+11);ctx.lineTo(x+11,y+19);ctx.lineTo(x+20,y+28);ctx.stroke();}}
}
const STAR=(on,s)=>`<svg viewBox="0 0 24 24" width="${s}" height="${s}" aria-hidden="true"><path d="M12 1.6l3.1 6.6 7.2.9-5.300 5 1.400 7.200L12 17.700 5.600 21.300 7 14.100 1.700 9.100l7.200-.9z" fill="${on?'#ffcf4a':'#262a3f'}" stroke="${on?'#fff0b8':'#4a5070'}" stroke-width="1.200" stroke-linejoin="round"/></svg>`;
const starRow=(n,s)=>`<span class="stars" role="img" aria-label="별 5개 중 ${n}개">${[0,1,2,3,4].map(i=>STAR(i<n,s)).join('')}</span>`;
function missionHud(F){
 if(!cur||state==='title')return;const c=conds(),x=12,y=142,w=252;panel(x,y,w,c.length*22+(floorN>3?66:42));F(13);ctx.textAlign='left';
 c.forEach((o,i)=>{const yy=y+22+i*22;ctx.fillStyle=o.bad?'#767b93':o.ok?'#ffcf4a':'#5b6180';star(ctx,x+17,yy-4,7);ctx.fillStyle=o.bad?'#8d93a8':'#fff';let t=o.n;while(ctx.measureText(t).width>w-42)t=t.slice(0,-1);ctx.fillText(t,x+31,yy);if(o.bad){ctx.fillRect(x+31,yy-5,ctx.measureText(t).width,1);}});
 F(14,1);ctx.fillStyle='#9fe1cb';ctx.fillText(Math.round(cur.score).toLocaleString()+'점',x+12,y+c.length*22+30);if(floorN>3){const yy=y+c.length*22+42,a=cur.al||0,q=cur.as||0;F(13);ctx.fillStyle=q>1?'#ff6b5a':q?'#ffb45a':'#a5a9bd';ctx.fillText('경계도',x+12,yy+11);for(let i=0;i<3;i++){const lo=i?ALERT[i-1]*cur.par:0,f=clamp((a-lo)/(ALERT[i]*cur.par-lo),0,1);ctx.fillStyle='#22263a';ctx.fillRect(x+62+i*61,yy+3,57,8);ctx.fillStyle=i>1?'#ff4a3a':i?'#ff8a3c':'#ffcf4a';if(cur.aw&&i===Math.min(2,q)&&Math.floor(rt*6)%2)ctx.fillStyle='#fff';ctx.fillRect(x+62+i*61,yy+3,57*f,8);}ctx.textAlign='left';}
 const f=fl(floorN);if(f.n){F(13);ctx.textAlign='right';ctx.fillStyle='#a5a9bd';ctx.fillText('챙긴 적 보상 '+Math.round(repRate(f)*100)+'%',x+w-12,y+c.length*22+30);}
}
function star(c,x,y,r){c.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,q=i%2?r*.45:r;c.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q);}c.closePath();c.fill();}

/* ---------- clear, defeat and record screens ---------- */
let seq=[];
function later(ms,fn){seq.push(setTimeout(fn,ms));}
function skipSeq(){if(!seq.length)return false;seq.forEach(clearTimeout);seq=[];const b=document.getElementById('clr');if(b)b.classList.add('skip');const n=document.getElementById('scN');if(n)n.textContent=res.score.toLocaleString();return true;}
function clearHTML(){
 const r=res,n=run.top;
 return`<div id="clr" class="clr"><h1>${r.floor}층 클리어</h1>
 <div class="big">${r.c.map((c,i)=>`<div class="st ${c.ok?'ok':''}" style="--d:${.35+i*.34}s">${STAR(c.ok,72)}<span>${c.n}</span></div>`).join('')}</div>
 <div class="stamp ${r.crown?'crown':''}" style="--d:2.250s">${GRADE[r.stars]}${r.crown?'<small>왕관</small>':''}</div>
 <p class="score"><strong id="scN">0</strong>점${r.best?' <em>신기록</em>':''}</p>
 <p class="dim">처치와 임무 ${r.base.toLocaleString()} · ${r.bonus.map(b=>b[0]+' '+b[1].toLocaleString()).join(' · ')}${!r.best&&r.old?' · 최고 '+r.old.toLocaleString():''}</p>${r.th&&(r.th[0]||r.th[1])?`<p class="thr">위협도 ${r.th[0]}(으)로 클리어${r.th[1]>r.th[2]?` · <strong>${r.th[1]}단계까지 열림</strong> (쉼터에서 고를 수 있음)`:''}${r.xt.length?' · '+r.xt.join(', ')+' 획득':''}</p>`:''}${giftHTML(1)}${r.sk.length?`<p class="up">새 스킨: ${r.sk.map(k=>SKIN[k].n).join(', ')} · 쉼터의 스킨 칸에서 갈아입기</p>`:''}
 <div class="row mid"><button class="go" data-a="shop" data-key="KeyF"><kbd>F</kbd> 쉼터로</button><button data-a="next" data-key="KeyN"><kbd>N</kbd> ${n}층으로</button><button data-a="again" data-v="${r.floor}" data-key="KeyR"><kbd>R</kbd> 다시 도전</button></div><p class="syncMsg dim" role="status">${esc(syncT)}</p></div>`;
}
function playClear(){
 const r=res,k=RM?0:1;seq=[];let up=0;
 r.c.forEach((c,i)=>later((350+i*340)*k,()=>{if(c.ok){sfx('coin',{p:.8+up*.12,v:3});sfx('slam',{p:1.5+up*.12,v:.35});up++;}else sfx('empty',{p:.7});}));
 later(2250*k,()=>{sfx('slam',{v:.9});sfx(r.stars>3?'special':'forge');if(r.stars===5)sfx('boom',{v:.5,p:1.2});});
 const t0=performance.now()+2500*k;const tick=()=>{const n=document.getElementById('scN');if(!n||uiMode!=='clear'||!seq.length&&k)return;const q=clamp((performance.now()-t0)/900,0,1);n.textContent=Math.round(r.score*q*(2-q)).toLocaleString();if(q>0&&q<1)sfx('ui',{gap:.05,p:1.2+q*.5});if(q<1)requestAnimationFrame(tick);else{seq=[];if(r.best)sfx('rare');}};later(0,tick);
}
function overHTML(){
 const l=lootNow(),f=fl(floorN);
 return`<div class="clr"><h1 class="bad">${floorN}층에서 쓰러졌다</h1>${killer?`<p>쓰러뜨린 것: <strong>${killer}</strong></p>`:''}<p class="dim">${f.att}번째 도전 · ${Math.round(cur.score).toLocaleString()}점 · 최고 ${cur.combo}연속</p>
 <div class="row mid two"><button data-a="retry" data-key="KeyR"><kbd>R</kbd> 바로 재도전<small>${l.g||l.m?`이번에 번 ${l.g}G와 재료 ${l.m}개를 잃음`:'잃을 것 없음'}</small></button><button class="go" data-a="shopD" data-key="KeyF"><kbd>F</kbd> 쉼터로<small>${l.g||l.m?`${l.g}G와 재료 ${l.m}개를 챙겨서 개조`:'개조하고 다시 도전'}</small></button>${floorN===run.top&&thEase()<(run.th||0)?`<button data-a="easy" data-key="KeyE"><kbd>E</kbd> 위협도 낮추고 다시<small>${run.th||0} → ${thEase()} · 적이 약해집니다</small></button>`:''}</div></div>`;
}
function floorsHTML(){
 const max=Math.max(run.top,...Object.keys(rec).map(Number)),mm=t=>Math.floor(t/60)+':'+String(t%60).padStart(2,'0');let h='';
 for(let n=1;n<=max;n++){const r=rec[n],f=run.floors[n],ok=n<run.top;h+=`<div class="card"><div class="row" style="justify-content:space-between"><b>${n}층${n%5===0?' 보스':''}</b><span class="gr">${r&&r.tot?'<small>'+DIFF[r.tot-1].n+' 토템</small> ':''}${r?GRADE[r.stars]+(r.crown?' 왕관':''):''}</span></div>${starRow(r?r.stars:0,24)}<span>${r?r.score.toLocaleString()+'점':'기록 없음'}</span><span class="dim">${r&&r.time?`${mm(r.time)} · 피격 ${r.hits} · ${r.combo}연속<br>${r.gear||''}`:''}</span><span class="sp"></span>${ok?`<button data-a="again" data-v="${n}">재도전${f&&f.n?` · 보상 ${Math.round(repRate(f)*100)}% (${Math.min(f.n-1,10)}/10회)`:''}</button>`:n===run.top?'<span class="dim">지금 도전할 층</span>':'<span class="dim">이번 판에서는 아직 잠김</span>'}</div>`;}
 const st=Object.values(rec).reduce((a,r)=>a+r.stars,0);
 return`<p class="dim">모은 별 ${st}개. 재도전은 지금 장비로, 그때 그 맵에서 합니다. 이미 챙긴 적과 상자의 보상은 도전할 때마다 줄고, 무기 코어는 다시 나오지 않습니다.</p><div class="grid">${h}</div>${codeHTML()}`;
}

/* top-of-screen gauges for whatever is being timed right now */
function gauges(F,boss){
 if(state!=='play')return;const L=[];
 for(const s of subs)if(s.on&&!s.st){
  if(s.k==='hold'){const o=objs.find(o=>o.s===s),far=hyp(o.x-P.x,o.y-P.y)>=(s.R||230);L.push([far?'신호기로 돌아가세요! 멈춤':'신호기 버티기',s.c/s.need,Math.ceil(s.need-s.c)+'초 남음',far?'#ff5a4a':'#5ce1ff',far]);}
  if(s.k==='nohit'&&s.ph==='fight')L.push([DIFF[s.d].n+' '+s.c+' / '+s.need+'마리'+(s.mod!=='calm'?' · '+MODS[s.mod][0]:''),s.t/DIFF[s.d].T,Math.max(0,Math.ceil(s.t))+'초 남음',s.t<8?'#ff5a4a':'#ffcf4a',s.t<8]);
 }
 if(curse){const s=subs.find(s=>s.k==='altar');if(s&&!s.st&&!enemies.some(e=>e.doom&&!e.dead))L.push(['다음 정예 '+Math.max(1,Math.ceil(s.w))+'초',1-s.w/3,s.c+' / '+s.need+'마리','#b45aff',true]);else if(s&&!s.st)L.push(['저주받은 정예를 처치',s.c/s.need,s.c+' / '+s.need+'마리','#b45aff',false]);}
 const o=objs.find(o=>o.k==='site'&&o.pt>0&&!o.off);if(o&&!o.on)L.push(['폭탄 설치 중',o.pt/1.1,'','#ff9d3c',false]);if(o&&o.on){const l=Math.max(0,Math.ceil(o.s.T-o.s.c));L.push([l<4?'곧 터진다! 떨어지세요':'금고 폭파까지',o.s.c/o.s.T,l+'초','#ff9d3c',l<4]);L.push(['폭탄 상태',o.hp/100,Math.max(0,o.hp)+'%',o.hp<35?'#ff5a4a':'#6be08a',o.hp<35]);}
 const w=Math.min(400,Math.max(200,VW-580)),x=VW/2-w/2;let y=VW<720?(boss?196:150):boss?122:80;
 for(const[t,f,r,col,warn]of L){
  panel(x-10,y,w+20,46);ctx.globalAlpha=warn&&!RM?.65+.35*Math.sin(rt*12):1;F(15,1);ctx.textAlign='left';ctx.fillStyle=warn?col:'#fff';ctx.fillText(t,x,y+19);ctx.textAlign='right';ctx.fillText(r,x+w,y+19);ctx.globalAlpha=1;
  ctx.fillStyle='#22263a';rr(x,y+26,w,12,4);ctx.fill();const q=clamp(f,0,1)*w;if(q>3){ctx.fillStyle=col;rr(x,y+26,q,12,4);ctx.fill();}y+=52;
 }
}

/* the no-hit trial: few foes at a time, short-range ones only, never right beside you, and a beat before they act */
/* one raid: saboteurs for the bomb plus hunters for you, from opposite sides */
function raid(s,o,ph){
 const N=floorN,ok=l=>l.filter(k=>N>=ET[k].from),n=2+(N>7?1:0)+(ph>2&&N<12?1:0)+(jobTh()>5?1:0)-(s.jd?0:1),nb=l=>s.jd?l:l.filter(k=>k!=='bomber'),h=enemies.filter(e=>e.wv===s&&!e.sab&&!e.dead).length<2?1+(ph>2&&N>5?1:0):0;
 const S=nb(ok(ph===1?['grunt','runner','grunt','axer']:ph===2?['runner','bomber','bomber','shield','grunt']:['brute','bomber','runner','shield','bomber'])),A=ok(ph===1?['gunner','axer','shotter']:ph===2?['spray','shotter','gunner']:['spray','flamer','brute','shotter']);
 const put=(l,k,sb)=>{for(let i=0;i<k;i++)for(const e of wave(o.x,o.y,1,sb?250:210,sb?470:420,[pick(l.length?l:['grunt'])])){e.wv=s;if(sb)e.sab=o;}};put(S,n,1);put(A,h,0);if(s.jd>1){const l=enemies.filter(e=>e.wv===s&&!e.dead&&!e.elite&&e.type!=='bomber');if(l.length)toElite(l[l.length-1]);}
}
/* saboteurs ignore you and go for the bomb */
function sab(e,dt){
 const o=e.sab;if(!o.on){e.sab=null;return;}const dx=o.x-e.x,dy=o.y-e.y,q=hyp(dx,dy)||1;e.aim=Math.atan2(dy,dx);e.bt=(e.bt||0)-dt;
 if(q>e.r+22){const v=!(e.rp>rt)&&fatLos(e,o.x,o.y)?[dx/q,dy/q]:steer(e,o.flow,o.x,o.y);go(e,v[0],v[1],dt);return;}
 if(e.type==='bomber'){o.hp-=11;o.sh=.4;e.boomed=1;kill(e,0,0);return;}
 if(e.bt<=0){e.bt=e.type==='runner'?.8:1.2;e.sw=.2;o.hp-=e.type==='brute'?10:5;o.sh=.2;spark(o.x,o.y-12,e.aim+Math.PI,1,5,200);sfx('bounce',{x:o.x,y:o.y,p:.8,gap:.06});}
}
/* attack types: each foe has something it hates and something it shrugs off */
const TY={rifle:'fast',flame:'fire',sniper:'pierce',shotgun:'shot',rocket:'boom',knife:'cut',bat:'blunt',hammer:'blunt'},TYN={fast:'속사',fire:'화염',pierce:'관통',shot:'산탄',boom:'폭발',cut:'베기',blunt:'타격'};
const AF={grunt:['fire,boom',''],gunner:['pierce',''],runner:['shot','pierce'],axer:['fast','blunt'],brute:['shot','blunt'],spray:['cut','fast'],bomber:['pierce','boom'],shotter:['blunt','shot'],shield:['blunt,fire','fast'],sniper:['cut','pierce'],cmd:['pierce',''],rambo:['cut','fast'],hook:['shot','blunt'],miner:['fast','boom'],turret:['boom','cut'],twin:['fast','blunt'],mortar:['shot','pierce'],medic:['fast',''],laser:['boom','cut'],flamer:['pierce','fire'],warden:['boom','cut'],thief:['shot','']};
const weakOf=e=>e.type==='chief'?['blunt','shot','pierce'][clamp((e.ph||1)-1,0,2)]:(AF[e.type]||['',''])[0];
const tyNames=s=>s.split(',').map(t=>TYN[t]).join('·');
/* two kinds of foe are common on each floor, known before you go in */
/* they learn: lean on one kind of attack and the next floor brings foes that shrug it off */
const useTop=()=>{const u=run.use||{},t=Object.values(u).reduce((a,b)=>a+b,0),k=Object.keys(u).sort((a,b)=>u[b]-u[a])[0];return t>12&&u[k]/t>.6?[k,u[k]/t]:null;};
function theme(n){const f=fl(n);if(!f.thm){f.thm=pickTheme(n);const q0=n===run.top&&n>2&&useTop(),k=q0&&q0[0],l=k?Object.keys(AF).filter(e=>ET[e].w&&n>=ET[e].from&&AF[e][1]===k):[];if(l.length){const e=l[f.seed%l.length];f.thm=[e,...f.thm.filter(q=>q!==e&&!(AF[q][0].split(',').includes(k)))].slice(0,2);}if(k){f.ad=k;f.adp=clamp(.2+(q0[1]-.6)*1.1,.2,.6)*Math.min(1,.4+n*.06);}}return f.thm;}
function pickTheme(n){const m=mulberry(fl(n).seed^7919),k=Object.keys(ET).filter(k=>ET[k].w&&n>=ET[k].from&&k!=='grunt'),o=[];while(o.length<2&&k.length)o.push(k.splice(Math.floor(m()*k.length),1)[0]);return o;}
const themeHTML=n=>`<div class="thm">${theme(n)&&fl(n).ad?`<b class="dn">적이 ${TYN[fl(n).ad]} 공격에 대비했다!</b> ${Math.round(fl(n).adp*100)}%가 방패 부적을 달고 나와 피해를 75% 덜 받습니다. 다른 공격을 섞으면 풀립니다.<br>`:''}${n}층에 많은 적: ${theme(n).map(k=>`<b>${ET[k].n}</b> <span class="up">약점 ${tyNames(AF[k][0])}</span>${AF[k][1]?` <span class="dn">${tyNames(AF[k][1])} 저항</span>`:''}`).join(' · ')}${n%5===0?' · <b>대장</b> <span class="up">단계마다 약점이 타격 → 산탄 → 관통</span>':''}${ftOf(n)?`<br><b class="ftr">${FT[ftOf(n)][0]}</b> ${FT[ftOf(n)][1]}`:''}</div>`;
/* gunfire carries: louder guns pull in sleepers from farther off, blades are silent */
const NOISE={pistol:5,flame:6,rifle:9,shotgun:9,sniper:11,rocket:12};let noiseT=0;
function noise(n){if(!n||!flow)return;for(const e of enemies)if(!e.awake&&!e.big&&!e.dead){const d=hyp(e.x-P.x,e.y-P.y);if(d>n*T)continue;const f=flow[idx(Math.floor(e.x/T),Math.floor(e.y/T))];if(f>=0&&f<=n*1.25){e.awake=true;e.hop=rnd(.3,.6);addText(e.x,e.y-58*e.s,'!','#ffcf4a',1);}}}
function liftCurse(s){
 curse=false;s.on=0;vanish(e=>e.doom);for(const e of enemies)if(e.cursed&&!e.dead){e.cursed=0;e.maxHp/=1.4;e.hp/=1.4;e.dmg/=1.3;e.spd/=1.2;puff(e.x,e.y,5,70,'#a64aff',8);}
 const f=fl(floorN),k=f.sub[s.i]?repRate(f):1;for(let i=0;i<6;i++)if(Math.random()<k)drop(P.x,P.y-10,wantedPart(),1);
 subDone(s);say('저주가 풀렸다! 재료 보너스',2.4);light(P.x,P.y-20,280,'190,80,255',.6);
}
function bfs(sx,sy){
 const d=new Int16Array(W*H).fill(-1);if(isWallT(sx,sy))return d;
 const q=[sx,sy];d[idx(sx,sy)]=0;let h=0;
 while(h<q.length){
  const x=q[h++],y=q[h++],v=d[idx(x,y)]+1;
  if(!isWallT(x+1,y)&&d[idx(x+1,y)]<0){d[idx(x+1,y)]=v;q.push(x+1,y);}
  if(!isWallT(x-1,y)&&d[idx(x-1,y)]<0){d[idx(x-1,y)]=v;q.push(x-1,y);}
  if(!isWallT(x,y+1)&&d[idx(x,y+1)]<0){d[idx(x,y+1)]=v;q.push(x,y+1);}
  if(!isWallT(x,y-1)&&d[idx(x,y-1)]<0){d[idx(x,y-1)]=v;q.push(x,y-1);}
 }
 return d;
}
function spot(r,reach){
 for(let t=0;t<50;t++){const x=ri(r.x+1,r.x+r.w-2),y=ri(r.y+1,r.y+r.h-2);if(!grid[idx(x,y)]&&reach[idx(x,y)]>=0)return{x:(x+.5)*T,y:(y+.5)*T};}
 return null;
}
const sight=()=>ftNow()==='dark'?8:P?clamp(Math.ceil(ws(curId()).max/T),10,18):10;
function reveal(tx,ty,R){
 R=R||8;const ox=(tx+.5)*T,oy=(ty+.5)*T,vis=(x,y)=>{const dx=(x+.5)*T-ox,dy=(y+.5)*T-oy,l=hyp(dx,dy)||1,k=isWallT(x,y)?Math.max(0,l-T*.9)/l:1;return los(ox,oy,ox+dx*k,oy+dy*k);};
 const c=pal();
 for(let j=-R;j<=R;j++)for(let i=-R;i<=R;i++){
  if(i*i+j*j>(R+.4)*(R+.4))continue;const x=tx+i,y=ty+j;
  if(x<0||y<0||x>=W||y>=H||explored[idx(x,y)]||i*i+j*j>70&&!vis(x,y))continue;
  explored[idx(x,y)]=1;
  if(!grid[idx(x,y)]){
   fx.imageSmoothingEnabled=false;const h=(x*37+y*59+x*y)%23;fx.drawImage(tiles().floor[h<10?h:h%4],x*T,y*T,T,T);if(isWallT(x,y-1)){fx.fillStyle='rgba(8,8,16,.28)';fx.fillRect(x*T,y*T,T,9);}{const q=ftNow(),t={ice:'rgba(140,220,255,.2)',gold:'rgba(255,200,70,.1)',powder:'rgba(255,90,40,.08)'}[q];if(t){fx.fillStyle=t;fx.fillRect(x*T,y*T,T,T);if(q==='ice'&&(x*7+y*13)%5===0){fx.fillStyle='rgba(235,250,255,.35)';fx.fillRect(x*T+6,y*T+9,13,2);fx.fillRect(x*T+11,y*T+14,8,1);}}}
   mx2.fillStyle=c[5];mx2.fillRect(x,y,1,1);
  }
 }
}

/* ---------- floor setup ---------- */
function spawnEnemy(type,x,y,elite){
 const b=ET[type],hm=hpK(floorN),dm=dmK(floorN),chief=type==='chief'||type==='warden';
 const th=run?threat():0,hp=(1+.08*meta.re)*(1+.05*th)*b.hp*(chief?hm*(.72+.03*floorN):hm)*(chief||type==='turret'||type==='twin'||type==='mortar'||type==='laser'?bossK(floorN)*(chief||floorN<12?1:1.35):1)*(elite?2.5:1);
 enemies.push({type,x,y,r:b.r*(elite?1.2:1),s:b.s*(elite?1.2:1),hp,maxHp:hp,spd:b.spd*rnd(.9,1.1)*(elite?1.08:1),dmg:b.dmg*dm*(1+.06*meta.re)*(1+.06*th)*(elite?1.3:1),atk:b.atk,ranged:b.ranged,elite,big:chief,pay:run&&run.floors[floorN]?repRate(run.floors[floorN]):1,tcd:rnd(.4,1.6),ph:1,z:0,
  gw:b.gw*(elite?3:1),cd:rnd(.3,1),awake:false,see:false,losT:rnd(0,.2),flash:0,kx:0,ky:0,aim:rnd(0,TAU),walk:rnd(0,6),moving:false,strafe:Math.random()<.5?1:-1,off:rnd(-.7,.7),burn:0,burnD:0,burnT:0,act:null,actT:0,stun:0});
}
function closeUI(){ui.style.display='none';state='play';mouse.l=mouse.r=false;siteScreen('play');}
function say(t,d){msg=t;msgT=d;}

/* ---------- helpers ---------- */
function blocked(x,y,r){return feet(x-r,y-r)||feet(x+r,y-r)||feet(x-r,y+r)||feet(x+r,y+r);}
function move(e,dx,dy){const r=Math.min(13,e.r*.8);let ok=true;if(!blocked(e.x+dx,e.y,r))e.x+=dx;else ok=false;if(!blocked(e.x,e.y+dy,r))e.y+=dy;else ok=false;return ok;}
function los(x0,y0,x1,y1){const n=Math.ceil(hyp(x1-x0,y1-y0)/10);for(let i=1;i<n;i++)if(isWall(x0+(x1-x0)*i/n,y0+(y1-y0)*i/n))return false;return true;}
function burst(x,y,col,n,sp,life,size){if(parts.length>700)return;for(let i=0;i<n;i++){const a=rnd(0,TAU),s=rnd(sp*.3,sp);parts.push({x,y,z:rnd(6,22),vx:Math.cos(a)*s,vy:Math.sin(a)*s,vz:rnd(20,90),life:rnd(life*.5,life),max:life,col,size:size||rnd(2,4)});}}
function stain(x,y,r,col){fx.fillStyle=col;fx.beginPath();fx.ellipse(x,y,r,r*.6,0,0,TAU);fx.fill();}
function addText(x,y,t,col,big){if(texts.length<90)texts.push({x,y,t,col,life:.8,big});}
function wake(e){
 if(e.awake)return;e.awake=true;e.hop=.3;addText(e.x,e.y-58*e.s,'!','#ffcf4a',1);
 if(e.big){sfx('roar');shake=Math.max(shake,8);say(e.type==='warden'?'비밀 보스: 금고지기':floorN+'층 대장 등장',2);}else sfx('warn',{x:e.x,y:e.y,v:.7,gap:.5});
 for(const o of enemies)if(!o.awake&&!o.big&&hyp(o.x-e.x,o.y-e.y)<230){o.awake=true;o.hop=rnd(.3,.45);}
}
function corpse(type,elite,x,y,kx,ky,face){
 const n=hyp(kx,ky),f=n>250?1.25:1;
 limbs.push({art:body(type,6,0,elite,0),x,y,z:8,vx:kx*.95*f+rnd(-25,25),vy:ky*.8*f+rnd(-25,25),vz:rnd(110,190)*f,rot:0,vr:(kx<0?-1:1)*rnd(6,13),face,lie:(kx<0?-1:1)*Math.PI/2,sx:PX});
 const h=hatArt(type,elite);if(h)limbs.push({tmp:1,art:h,x,y,z:40,vx:kx*.5+rnd(-90,90),vy:ky*.5+rnd(-90,90),vz:rnd(190,300),rot:0,vr:rnd(-14,14),face,sx:PX,fade:.55});
 for(let i=ri(1,3);i--;){const a=rnd(0,TAU),q=rnd(60,190);limbs.push({art:item('gib'),x,y,z:18,vx:Math.cos(a)*q+kx*.5,vy:Math.sin(a)*q+ky*.5,vz:rnd(90,220),rot:rnd(0,6),vr:rnd(-12,12),face:1,sx:PX*.75});}
}
function drawLimb(c,l){c.save();if(l.fade!==undefined)c.globalAlpha=clamp(l.fade/.35,0,1);c.translate(Math.round(l.x),Math.round(l.y-l.z-(l.lie?5:0)));c.rotate(l.rot);c.scale(l.face*l.sx,l.sx);c.imageSmoothingEnabled=false;c.drawImage(l.art,-l.art.width/2,-l.art.height/2);c.restore();}
function hurt(d,a,src,weak,raw){
 const p=P;if(p.inv>0||state!=='play')return;p.calm=0;
 if(raw){if(p.hp>=p.maxHp-.5)d=Math.min(d,p.hp-1);}else d*=1-guardCut(p.armor);if(!raw)if(p.guardT>0)d*=.75;const over=p.hinv>0;
 if(over){if(d<=p.hinvD)return;const x=d-p.hinvD;p.hinvD=d;d=x;}
 p.hp-=d;p.flash=weak?.13:.25;p.lastSrc=src||'';
 if(p.lateT>0)p.lateD+=d;else{p.lateD=d;p.lateC=p.combo;p.lateT=.11;p.lateH=0;}
 p.combo=0;
 if(!weak||rt-cur.hitT>.8){if(!over){cur.hits++;p.lateH++;}cur.hitT=rt;}
 if(weak){p.wk=(p.wk||0)+d;p.wkA=a;shake=Math.max(shake,3);sfx('hurt',{v:.5,gap:.11,p:1.25});}
 else{
  if(!over){p.hinv=.4;p.hinvD=d;}p.sq=1;shake=Math.max(shake,9);hs(.05);sfx('hurt');
  if(a!==undefined){kick.x+=Math.cos(a)*9;kick.y+=Math.sin(a)*9;spray(p.x,p.y,a,.7,8,190,'#c22834');}
  addText(p.x,p.y-56,'-'+Math.max(1,Math.round(d)),'#ff6b6b',1);
 }
 if(p.hp<=0&&tr('s1')&&!cur.rv){cur.rv=1;p.hp=p.maxHp*.4;p.inv=1.8;p.hinv=0;for(const e of enemies)if(!e.dead&&!e.big&&hyp(e.x-p.x,e.y-p.y)<190){const a=Math.atan2(e.y-p.y,e.x-p.x);e.kx+=Math.cos(a)*480;e.ky+=Math.sin(a)*480;e.stunT=Math.max(e.stunT||0,.9);}for(const b of ebullets)b.life=0;slow=.5;shake=14;flashW=.12;parts.push({ring:190,x:p.x,y:p.y,z:0,life:.4,max:.4});sfx('special');sfx('roar',{p:1.5,v:.5});say('두 번째 기회!',2);return;}
 if(p.hp<=0){p.hp=0;state='dead';deadT=1.5;if(floorN===run.top)run.dn=(run.dn||0)+1;slow=1.1;shake=14;sfx('dead');killer=src||'';p.aimG=false;corpse(skinK(),0,p.x,p.y,Math.cos(a||0)*160,Math.sin(a||0)*160,p.face);}
}
function hit(e,base,kx,ky,o){
 if(e.dead||e.z>30)return;o=o||{};if(e.trn&&(e.trn>1||!o.bld)){if(!(e.invT>rt)){e.invT=rt+.5;addText(e.x,e.y-60,e.trn>1?'필살기로!':'대쉬로 베세요!','#9fe3ff',1);}return;}if(e.inv>0){if(!(e.invT>rt)){e.invT=rt+.4;addText(e.x,e.y-60*e.s,'무적','#c9d3e8');}return;}
 const af=aff(e,o.ty,o.gun?'gun':o.mel?'mel':'');if(!af){if(!(e.invT>rt)){e.invT=rt+.25;addText(e.x,e.y-60*e.s,IMN[e.im.k]+' 면역!',IMC[e.im.k],1);sfx('bounce',{x:e.x,y:e.y,p:1.5,gap:.08});}wake(e);return;}
 let d=base*P.dmgMul*af*(o.mel?o.bld?bladeK(e):melK(e):1)*(o.gun&&e.wd>rt?1.2:1)*(o.gun?(1+.06*tr('g4'))*(P.swT>rt?1.4:1):1)*(e.buf>rt?.7:1)*(e.cool>0?1.5:1)*(lock&&lock.s.mod==='power'?2:1),crit=Math.random()<P.critCh+(o.more||0);if(crit)d*=P.critMul+(o.crit||0);
 if(e.stun>0&&e.big)d*=1.5;if(trt(e,'armor'))d*=.65;
 if(o.crush&&e.stunT>0)d*=1.5;if(e.bl>0&&!o.bl)d*=1.25;if(o.ty&&!e.extra&&!o.bar&&run){run.use=run.use||{};run.use[o.ty]=(run.use[o.ty]||0)+Math.min(d,e.hp)/e.maxHp*(e.gw||1);}
 e.hp-=d;e.flash=.07;e.sq=1;if(crit)hs(.022);sfx(crit?'crit':'hit',{x:e.x,y:e.y,gap:crit?.05:.04});const ka=Math.atan2(ky,kx);if(!e.big&&e.type!=='orb'){const m=(e.type==='brute'?.4:e.type==='shield'||e.type==='flamer'?.6:1)*(e.act==='lunge'?.25:1);e.kx+=kx*m;e.ky+=ky*m;}wake(e);
 if(o.fl){e.flN=(e.flN||0)+d;if(!(e.flT>rt)){e.flT=rt+.4;addText(e.x+rnd(-8,8),e.y-50*e.s,Math.round(e.flN)+(af>1?' 약점':af<=.5?' 막음':''),af>1?'#ff9d3c':af<1?'#8d93a8':'#ffd9a0');e.flN=0;}}else if(!o.mute&&(!o.quiet||crit))addText(e.x+rnd(-10,10),e.y-50*e.s,Math.round(d)+(crit?'!':'')+(af>1?' 약점':af<=.5?' 막음':''),af>1?'#ff9d3c':af<1?'#8d93a8':crit?'#ffd54f':'#fff',crit||af>1);
 spray(e.x,e.y,ka,.55,crit?7:3,crit?300:200,'#b3202c');
 if(e.hp<=0)kill(e,kx,ky);
}
function drop(x,y,k,v,n){for(let i=0;i<(n||1);i++){const a=rnd(0,TAU),s=rnd(40,150);pickups.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,k,v,t:rnd(0,.1)});}}
function kill(e,kx,ky){
 if(e.dead||!e.last&&secondLife(e))return;e.dead=true;
 if(e.type==='orb'){puff(e.x,e.y,8,110,'#b98cff',9);light(e.x,e.y-18,150,'185,140,255',.3);sfx('rare',{p:.8});return;}
 if(e.type==='bomber'||e.type==='flamer'){const f=e.type==='flamer',hm=e.maxHp/ET[e.type].hp;booms.push({x:e.x,y:e.y,t:e.boomed?0:.12,r:(f?66:80)/P.area,d:(f?45:80)*hm/P.dmgMul,self:e.dmg*(f?1.6:1),src:f?'화염병의 연료통':'자폭병의 폭발'});}
 if(e.axe){if(e.axe.fly)e.axe.orphan=1;else e.axe.done=true;}
 if(e.type==='chief')for(const o of enemies)if(o.type==='orb')o.dead=true;
 kills++;P.combo++;P.comboT=5;
 if(P.leech)P.hp=Math.min(P.maxHp,P.hp+P.leech);
 stain(e.x,e.y,e.r*1.3,'rgba(110,10,20,.7)');for(let i=0;i<4;i++)stain(e.x+rnd(-20,20),e.y+rnd(-13,13),rnd(3,7),'rgba(120,15,25,.65)');
 burst(e.x,e.y,'#a51d2a',9,210,.7);{const a=Math.atan2(ky,kx);for(let i=1;i<4;i++)stain(e.x+Math.cos(a)*i*rnd(12,20)+rnd(-5,5),e.y+Math.sin(a)*i*rnd(10,16),rnd(3,8)-i,'rgba(120,15,25,.6)');}if(e.type==='turret'||e.type==='laser')burst(e.x,e.y,'#8d97b2',26,300,.9,6);else (e.cutK&&!e.big?splitCorpse:corpse)(e.type,e.elite,e.x,e.y,kx,ky,Math.cos(e.aim)<0?-1:1);sfx('die',{x:e.x,y:e.y,gap:.05});hs(.016);comboB=1;
 
 if(e.trn){kills--;P.combo--;return;}
 const pk=e.pay,mk=1,g=!pk?0:gq(pk,(goldUnit*pk*(1+.05*threat())*(curse?1.5:1)*e.gw*rnd(.85,1.15)*(1+comboGold(P.combo))*(1+P.greed))),c=clamp(Math.round(g/5),1,e.big?14:5);
 if(g)for(let i=0;i<c;i++)drop(e.x,e.y,'gold',Math.floor(g/c)+(i<g%c?1:0));
 const lk=(1+.08*tr('e4'))*catchG()*(1+P.luck)*(1+.05*threat())*matK*pk*mk*(e.extra&&!e.big?.4:1),R=q=>Math.random()<q*lk;
 if(e.big){
  if(pk===1)drop(e.x,e.y,'core',1,e.type==='warden'?1:1+Math.floor(floorN/10));for(let i=0;i<2+Math.floor(floorN/10);i++)if(Math.random()<pk)drop(e.x,e.y,'alloy',1);for(let i=0;i<4;i++)if(Math.random()<pk)drop(e.x,e.y,'prec',1);for(let i=0;i<8;i++)if(Math.random()<pk)drop(e.x,e.y,wantedPart(),1);
  stop=.2;slow=1.3;shake=15;light(e.x,e.y-40,320,'255,190,90',.6);sfx('boom',{v:.8});sfx('grunt',{p:.7});for(let i=0;i<3;i++)puff(e.x,e.y,8,160,'#8d93a8',14);if(e.type==='chief')say(pk===1?'대장 처치! 무기 코어 획득':'대장 처치!',2.5);
 }else if(e.elite){if(threat()>=3&&!e.extra&&Math.random()<pk)drop(e.x,e.y,wantedPart(),1);if(threat()>=9&&e.rare&&Math.random()<pk)drop(e.x,e.y,'alloy',1);if(Math.random()<pk){drop(e.x,e.y,'scrap',1,ri(1,2)*mk);if(e.rare||Math.random()<.2+.8*matK)drop(e.x,e.y,wantedPart(),1);if(e.rare){drop(e.x,e.y,wantedPart(),1,2);if(floorN>1)drop(e.x,e.y,'prec',1);}}if(R(.24))drop(e.x,e.y,'prec',1);if(floorN>3&&R(.1))drop(e.x,e.y,'alloy',1);hs(.05);}
 else{if(R(.34/(1+P.mats.scrap/120)))drop(e.x,e.y,'scrap',1);if(R(.13))drop(e.x,e.y,wantedPart(),1);if(R(.02))drop(e.x,e.y,'prec',1);}
 const r=Math.random();if(r<.13)dropAmmo(e.x,e.y);else if(r<.13+.07*(1-P.hp/P.maxHp))drop(e.x,e.y,'hp',1);else if(r>.96)drop(e.x,e.y,'gren',1);
 if(e.im&&!e.extra&&Math.random()<pk){if(e.im.v===1)drop(e.x,e.y,'prec',1,2);else if(Math.random()<.35+e.im.v)drop(e.x,e.y,wantedPart(),1);}
 if(threat()>=12&&!e.extra&&!e.big&&!e.elite&&Math.random()<.13)rises.push({t:rnd(1.6,2.8),x:e.x,y:e.y,type:e.type});
 if(e.mini){for(const b of ebullets)if(b.big){b.life=0;puff(b.x,b.y,1,30,'#ffd0e0',6,18);}const k=e.type==='twin'?.5:1;for(let i=0;i<4;i++)if(Math.random()<pk*k)drop(e.x,e.y,wantedPart(),1);for(let i=0;i<2;i++)if(Math.random()<pk*k)drop(e.x,e.y,'prec',1);if(Math.random()<pk*k)drop(e.x,e.y,'alloy',1);dropAmmo(e.x,e.y);drop(e.x,e.y,'hp',1);mapDrop(e,.3*k);slow=Math.max(slow,.7);shake=Math.max(shake,12);sfx('boom',{x:e.x,y:e.y});}
 if(e.spc&&Math.random()<pk){drop(e.x,e.y,'prec',1,2);if(floorN>7&&Math.random()<.4)drop(e.x,e.y,'alloy',1);mapDrop(e,.2);}if(e.type==='cmd')cmdDown(e);if(e.sqd)squadDown(e);
 afterKill(e);
}
function explode(x,y,R,D,o){
 R*=P.area;
 for(const e of enemies){const dx=e.x-x,dy=e.y-y,d=hyp(dx,dy);if(d<R+e.r&&!e.dead&&los(x,y,e.x,e.y)){const f=1-.6*clamp((d-e.r)/R,0,1);if(o&&o.sn&&!e.big)e.stunT=Math.max(e.stunT||0,o.sn);hit(e,D*f*(o&&o.hd&&(e.big||e.elite)?1+o.hd:1),dx/(d||1)*330,dy/(d||1)*330,Object.assign({ty:'boom'},o));}}
 if(o&&o.self){const dx=P.x-x,dy=P.y-y,d=hyp(dx,dy);if(d<R&&los(x,y,P.x,P.y)){const f=1-.65*d/R;P.px=(P.px||0)+dx/(d||1)*420*f;P.py=(P.py||0)+dy/(d||1)*420*f;hurt(o.self*f,Math.atan2(dy,dx),o.src);}}
 breakNear(x,y,R);cratesNear(x,y,R,1e9);for(const b of barrels)if(!b.f&&hyp(b.x-x,b.y-y)<R+16)blowBarrel(b,rnd(.1,.2));const k=R/100;burst(x,y,'#ffb347',Math.ceil(22*k),R*3.2,.55,5);burst(x,y,'#ff5a2a',Math.ceil(14*k),R*2.3,.5,4);puff(x,y,Math.ceil(9*k),120*k,'#6a7084',13*k,8);puff(x,y,Math.ceil(5*k),70*k,'#ffb45a',12*k,10);spark(x,y,0,3.2,Math.ceil(12*k),620*k);light(x,y-14,R*2.6,'255,170,80',.28);sfx('boom',{x,y,v:clamp(.35+.55*k,0,1),p:k<.75?1.3:1,gap:.05});if(k>.8)hs(.035);
 parts.push({ring:R,x,y,z:0,vx:0,vy:0,vz:0,life:.25,max:.25});scorch(x,y,R*.55);shake=Math.max(shake,(4+7*k)*clamp(1.25-hyp(x-P.x,y-P.y)/700,.15,1));
}

/* ---------- player actions ---------- */
const ground=()=>({x:mouse.x+cam.x,y:mouse.y+cam.y+18});
function startReload(){
 const id=curId(),g=P.guns[id];if(P.rel>0||g.mag>=ws(id).mag)return;
 if(WP[id].res&&g.res<=0){if(g.mag<=0){selectSlot(2);sfx('empty');say('예비 탄 없음 — 권총으로 교체',1);}return;}
 P.rel=ws(id).load;P.relMax=P.rel;P.relS=0;if(!WP[id].shell)sfx('rel1');
}
function doReload(dt){
 if(P.rel<=0)return;P.rel-=dt;if(!P.relS&&P.rel<.26&&!WP[curId()].shell){P.relS=1;sfx('rel2');}if(P.rel>0)return;if(WP[curId()].shell)sfx('shell');
 const id=curId(),g=P.guns[id],s=ws(id),w=WP[id],n=Math.min(w.shell?1:s.mag-g.mag,w.res?g.res:1e9);
 g.mag+=n;if(w.res)g.res-=n;
 if(w.shell&&g.mag<s.mag&&g.res>0){P.rel=s.load;P.relMax=s.load;}
}
function shoot(){
 const id0=curId(),m0=P.guns[id0].mag;shoot0();if(P.freeT>rt&&P.guns[id0].mag<m0){P.guns[id0].mag=m0;if(P.rel>0)P.rel=0;}
}
function shoot0(){
 const p=P,id=curId(),w=WP[id],g=p.guns[id];
 if(p.cd>0||p.dashT>0||p.use)return;if(p.ban==='gun'){if(!(p.banT>rt)){p.banT=rt+1;say('총 금지!',.8);sfx('deny');}return;}
 if(g.mag<=0){startReload();return;}
 if(p.rel>0){if(!w.shell)return;p.rel=0;}
 const s=ws(id);let rate=s.rate;if(rt>noiseT&&!lock){noiseT=rt+.35;noise(NOISE[id]);}
 if(has(g,'drum')){p.ramp=Math.min(1,p.ramp+.03);rate*=1+.6*p.ramp;}
 if(p.susT>1&&pk(id,'rate'))rate*=1+.15*pk(id,'rate');const full=g.mag>=s.mag&&pk(id,'dmg'),lastM=pk(id,'mag')&&g.mag<=Math.ceil(s.mag*.2)?pk(id,'mag')*.25:0,sure=pk(id,'scopeC')&&p.still>(pk(id,'scopeC')>1?.3:.6)?1:0,kM=p.killB&&pk(id,'bolt')?1+.3*pk(id,'bolt'):1,dM=(full?1+full:1)*kM*(RUSH[id]&&p.rushT>0?1.3:1);p.killB=0;p.susT=(p.susG>0?p.susT||0:0)+1/rate;p.susG=1/rate+.12;
 p.cd=1/rate;p.shots++;p.recoil=1;p.fireT=.22;p.lastW=id;p.side*=-1;p.fireB=0;
 const kb=w.boom?9:id==='sniper'?12:id==='shotgun'?9:id==='pistol'?2.4:w.fl?.5:1.7;kick.x-=Math.cos(p.aim)*kb;kick.y-=Math.sin(p.aim)*kb;if(w.fl)sfx('fire',{gap:.17,v:1,p:1.25});else sfx(id,{gap:.02,v:w.boom?.9:1});if(id==='shotgun'&&!has(g,'auto'))sfx('pump',{w:.32});if(!w.boom&&!w.fl)sfx('casing',{w:.38,gap:.12});if(kb>5&&!isWall(p.x-Math.cos(p.aim)*14,p.y-Math.sin(p.aim)*14))move(p,-Math.cos(p.aim)*4,-Math.sin(p.aim)*4);
 const offs=has(g,'dual')?p.side*7:0,ca=Math.cos(p.aim),sa=Math.sin(p.aim),ox=p.x+ca*16-sa*offs,oy=p.y+sa*16+ca*offs;
 if(isWall(ox,oy)&&!w.boom){g.mag--;burst(ox,oy,'#cfd3e8',3,80,.2,2);return;}
 const mk=(a,x)=>bullets.push(Object.assign({x:ox,y:oy,a,spd:s.spd,d:0,eff:s.eff,max:s.max,fall:s.fall,dmg:s.dmg*dM,pierce:s.pierce,crit:s.crit,more:lastM+sure,id,shot:p.shots,close:w.close,snp:w.snp,fl:w.fl,rico:has(g,'rico')?2:0,exec:has(g,'exec'),blue:has(g,'blue'),nap:has(g,'napalm'),ty:TY[id],stag:w.stag,kb:w.kb2||w.kb||80,big:w.big,col:w.col,w:w.w||3,hit:new Set()},x));
 if(w.boom){
  const n=Math.min(s.burst,g.mag);
  for(let i=0;i<n;i++)mk(p.aim+(i-(n-1)/2)*.13,{x:p.x,y:p.y,rocket:1,boom:s.boom,homing:has(g,'homing'),thermo:has(g,'thermo'),pierce:0});
  g.mag-=n;puff(p.x-ca*26,p.y-sa*26,7,90,'#8d93a8',9,20);light(p.x-ca*20,p.y-20,90,'255,170,80',.12);
 }else{
  for(let i=0;i<s.num;i++)mk(p.aim+rnd(-s.spr,s.spr),{brk:id==='shotgun',spd:s.spd*(s.num>1?rnd(.88,1.1):1),fire:has(g,'dragon'),pop:has(g,'boom')});
  g.mag--;
  if(has(g,'under')&&p.shots%10===0)mk(p.aim,{rocket:1,boom:60,dmg:s.dmg*2.5,uty:TY[id],spd:480,pierce:0,mini:1});
  if(w.fl){const q=.5+Math.random()*.5;light(p.x+ca*60,p.y+sa*60-14,110,has(g,'blue')?'90,150,255':'255,130,50',.09);parts.push({puff:1,x:p.x+ca*40,y:p.y+sa*40,z:18,vx:ca*170*q,vy:sa*170*q,vz:30,life:.4,max:.4,col:'#5a4038',size:7});if(g.mag<=0)startReload();return;}
  const ml=WP[id].len+8,qx=p.x+ca*ml-sa*offs,qy=p.y+sa*ml+ca*offs;parts.push({flash:1,x:qx,y:qy,z:20,a:p.aim,vx:0,vy:0,vz:0,life:.055,max:.055,size:id==='sniper'||id==='shotgun'?30:15});light(qx,qy-20,id==='sniper'||id==='shotgun'?150:95,'255,205,120',.07);if(kb>5)puff(qx,qy,3,40,'#9298ac',7,20);
  parts.push({x:p.x,y:p.y,z:20,vx:-sa*rnd(40,80)*p.face,vy:rnd(-20,30),vz:rnd(60,110),life:.5,max:.5,col:'#e0b84a',size:2.5});
 }
 if(w.shake)shake=Math.max(shake,w.shake*.7);if(g.mag<=0)startReload();
}
function slash(){
 const p=P;let kn=0;if(p.mcd>0||p.dashT>0||p.carry||p.use)return;if(p.ban==='mel'){if(!(p.banT>rt)){p.banT=rt+1;say('근접 금지!',.8);sfx('deny');}return;}
 if(p.melee==='shove')return shove();
 const id=p.melee,w=WP[id],g=p.guns[id],s=ws(id),R=s.R,a=p.aim,arc=w.arc,c3=w.c3&&(p.bcN=rt-(p.bcT||-9)>1.1?1:(p.bcN||0)+1)>=3,worn=g.dur<=0,D0=s.dmg*(worn?.4:1);p.sw3=(p.sw3||0)+1;const D=D0*(c3?1.3:1)*(pk(id,'mspd')&&p.sw3%3===0?1+pk(id,'mspd'):1);let n=0,df0=0;p.lastW=id;
 p.bcT=rt;p.mcd=c3?.72:s.cd;p.mcM=p.mcd;if(c3){p.bcN=0;sfx('slam',{v:.4,p:1.6});}p.swing={t:0,dur:Math.min(.22,s.cd*.42),a,arc,R,dir:p.swing&&p.swing.dir>0?-1:1};p.sd=p.swing.dir=-(p.sd||1);sfx('slash',{p:id==='hammer'?.6:id==='bat'?.8:1});move(p,Math.cos(a)*6,Math.sin(a)*6);
 for(const e of enemies.slice()){
  const dx=e.x-p.x,dy=e.y-p.y,d=hyp(dx,dy)||1;if(e.dead||d>=R+e.r||(d>=e.r+8&&Math.abs(angDiff(Math.atan2(dy,dx),a))>=arc/2+.15)||!los(p.x,p.y,e.x,e.y))continue;
  if(e.type==='shield'&&!e.bare)guard(e,D*2,a);
  if(SOFT[e.act]&&!e.elite){e.act=null;e.cd=1;e.tcd=1.2;addText(e.x,e.y-64,'끊었다!','#5ce1ff',1);}
  const kb=(has(g,'homerun')?s.kb*1.6:s.kb)*(c3?1.6:1);hit(e,D*(pk(id,'mdmg')&&e.hp<e.maxHp*.35?1+.4*pk(id,'mdmg'):1),dx/d*kb,dy/d*kb,{more:w.crit,ty:TY[id],mel:1,crush:has(g,'crush')});n++;if(!e.dead&&!e.big&&has(g,'bowl')){e.fly=.4;e.flD=D;}
  if(!e.big&&!e.dead){if(id==='hammer'){e.stunT=e.elite&&!has(g,'crush')?.5:.9;e.act=null;}
   if(id==='bat'){let bump=0;for(let q=20;q<=90&&!bump;q+=14){const X=e.x+dx/d*q,Y=e.y+dy/d*q;if(isWall(X,Y))bump=1;else for(const o of enemies)if(o!==e&&!o.dead&&!o.big&&hyp(o.x-X,o.y-Y)<o.r+6){bump=1;hit(o,D*.5,dx/d*200,dy/d*200,{mel:1});break;}}
    if(bump&&!e.dead){e.stunT=.5;e.act=null;hit(e,D*.6,0,0,{ty:'blunt',mel:1});addText(e.x,e.y-66,'쾅!','#ffcf4a',1);sfx('stun',{v:.6,p:1.5,gap:.1});}}}
  if(e.dead){kn++;}
  if(has(g,'homerun')&&!e.dead&&!e.big&&!e.mini&&!e.rare&&!e.elite&&e.hp<e.maxHp*.35){addText(e.x,e.y-70,'홈런!','#ffcf4a',1);hit(e,1e6,dx/d*900,dy/d*900,{quiet:1,mel:1});}
 }
 if(has(g,'quake')){parts.push({ring:128,x:p.x,y:p.y,z:0,life:.25,max:.25});puff(p.x,p.y,10,220,'#8d93a8',9);sfx('slam',{v:.6,p:1.2});shake=Math.max(shake,7);for(const e of enemies.slice()){const dx=e.x-p.x,dy=e.y-p.y,d=hyp(dx,dy)||1;if(!e.dead&&d<128+e.r&&los(p.x,p.y,e.x,e.y))hit(e,D*.45,dx/d*260,dy/d*260,{mel:1});}}
 for(const b of ebullets){const dx=b.x-p.x,dy=b.y-p.y;if(b.life>0&&hyp(dx,dy)<R+10&&Math.abs(angDiff(Math.atan2(dy,dx),a))<arc/2+.2){b.life=0;spark(b.x,b.y,a,1,6,300);light(b.x,b.y-20,60,'255,160,240',.12);sfx('bounce',{p:1.6});if(!df0&&pk(id,'mreach')){df0=1;p.hp=Math.min(p.maxHp,p.hp+p.maxHp*.02*pk(id,'mreach'));}if(has(g,'reflect'))bullets.push({x:b.x,y:b.y,a,spd:760,d:0,eff:380,max:520,fall:.6,dmg:b.dmg*3,pierce:1,crit:0,kb:120,col:'#ff9ae8',w:4,hit:new Set()});}}
 for(const b of barrels)if(!b.f&&hyp(b.x-p.x,b.y-p.y)<R+10&&Math.abs(angDiff(Math.atan2(b.y-p.y,b.x-p.x),a))<arc/2+.2)blowBarrel(b,.45);
 if(w.blunt)for(const c of cracks)if(!c.open)for(const[i,j]of c.c){const dx=(i+.5)*T-p.x,dy=(j+.5)*T-p.y;if(hyp(dx,dy)<R+14&&Math.abs(angDiff(Math.atan2(dy,dx),a))<arc/2+.3){breakWall(i,j);n+=3;break;}}
 cratesNear(p.x,p.y,R,D*P.dmgMul,a,arc);if(n)p.guardT=.6;
 if(kn&&!worn){const h=Math.min(p.maxHp-p.hp,(p.maxHp-p.hp)*.045*Math.min(kn,3));if(h>.5){p.hp+=h;addText(p.x,p.y-64,'+'+Math.ceil(h),'#6be08a',1);}
  for(const q of p.slots)if(q&&WP[q].res){const G0=p.guns[q],W0=ws(q);G0.res=Math.min(resMax(q),G0.res+Math.ceil(W0.mag*.06*Math.min(kn,3)));}}
 if(n){const o=g.dur;g.dur=Math.max(0,g.dur-n);if(o>0&&g.dur<=0){say(w.n+'이(가) 망가졌다! 수리 전까지 피해 40%',2.4);sfx('stun',{p:1.4,v:.6});}else if(o>s.durMax*.2&&g.dur<=s.durMax*.2)say(w.n+' 내구도가 얼마 안 남았다',1.6);hs(c3?.09:.05);shake=Math.max(shake,id==='hammer'?8:4);kick.x+=Math.cos(a)*6;kick.y+=Math.sin(a)*6;}
}
function throwGrenade(){const p=P;p.aimG=false;if(p.gren<=0||p.gcd>0||state!=='play')return;p.gren--;p.gcd=.35;sfx('throw');grenades.push(gThrow());}
function dash(){
 const p=P;if(p.dashCd>0||p.dashT>0||state!=='play')return;
 if(p.lateT>0){p.hp=Math.min(p.maxHp,p.hp+p.lateD);p.combo=p.lateC;p.lateT=0;p.flash=0;p.hinv=0;p.wk=0;cur.hits=Math.max(0,cur.hits-(p.lateH||0));addText(p.x,p.y-60,'아슬아슬!','#8fe0ff',1);}
 let mx=axX(),my=axY();if(!mx&&!my){mx=Math.cos(p.aim);my=Math.sin(p.aim);}
 const l=hyp(mx,my);p.dvx=mx/l;p.dvy=my/l;p.dashT=.18;p.dashCd=p.dashMax*(RUSH[curId()]?.7:1)+.18;p.rushT=.7;p.inv=Math.max(p.inv,.26);bladeStart();puff(p.x,p.y,6,70,'#8d93a8',8);sfx('dash');
}
const near=()=>{let b=null,bd=52;for(const c of boxes){if(c.open)continue;const d=hyp(c.x-P.x,c.y-P.y);if(d<bd){bd=d;b=c;}}for(const o of objs){if(!usable(o)||o.pt>0)continue;const d=hyp(o.x-P.x,o.y-P.y);if(d<bd+8){bd=d;b=o;}}if(b&&portalOpen&&hyp(exitPos.x-P.x,exitPos.y-P.y)<Math.min(46,bd))return null;return b;};
function interact(){
 if(state!=='play')return;
 const c=near();
 if(P.carry&&!(c&&c.k==='trader')){const o=P.carry;o.off=0;o.x=P.x;o.y=P.y+4;P.carry=null;sfx('bounce',{p:.7});return;}
 if(c&&OBJ[c.k]){objUse(c);return;}
 if(c){cur.box.push(c.id2);
  c.open=true;c.sh=.3;burst(c.x,c.y,'#ffd36b',12,150,.5);light(c.x,c.y-20,110,'255,210,120',.3);sfx(c.k==='gun'?'gun':'locker');
  if(c.k==='gun'){gainGun(c.id);return;}
  if(c.t==='ammo'){dropAmmo(c.x,c.y+14);dropAmmo(c.x,c.y+14);if(Math.random()<.3)drop(c.x,c.y+14,'gren',1);return;}
  if(c.t==='med'){drop(c.x,c.y+14,'hp',1,2);return;}
  if(c.t==='mat')mapDrop({x:c.x,y:c.y+14,pay:c.pay},.03);
 const lk=P.luck;
  if(Math.random()>=c.pay&&c.pay<1){addText(c.x,c.y-44,'비었다','#a5a9bd');return;}
  for(let i=ri(1,3)+(floorN>12?1:0);i--;)drop(c.x,c.y+14,wantedPart(),1);
  drop(c.x,c.y+14,'scrap',1,Math.max(1,Math.round(rnd(1,3.4)/(1+P.mats.scrap/90))));
  if(Math.random()<.2+lk+floorN*.004)drop(c.x,c.y+14,'prec',1);
  if(floorN>3&&Math.random()<.04+lk*.4+floorN*.004)drop(c.x,c.y+14,'alloy',1);
  return;
 }
 if(portalOpen&&!lock&&hyp(exitPos.x-P.x,exitPos.y-P.y)<46){
  finishFloor();
 }
}
function take(k){
 k.got=true;const p=P;
 if(k.k==='gold'){goldB=1;coinN=rt-coinT<.7?Math.min(14,coinN+1):0;coinT=rt;sfx('coin',{p:1+coinN*.035,gap:.045});p.gold+=k.v;addText(p.x+rnd(-10,10),p.y-50,'+'+k.v+'G','#ffd54f');}
 else if(k.k==='map')findMap();
 else if(k.k==='magn'){cur.mag=(cur.mag||0)+1;addText(p.x,p.y-56,'자석 +1','#8fc8ff',1);sfx('rare');}
 else if(k.k==='ammo')takeAmmo(k.v);
 else if(k.k==='hp'){p.hp=Math.min(p.maxHp,p.hp+p.maxHp*.15);addText(p.x,p.y-50,'회복','#7be07b');sfx('heal');}
 else if(k.k==='gren'){p.gren=Math.min(p.grenMax,p.gren+1);addText(p.x,p.y-50,'수류탄','#9fe1cb');sfx('shell',{p:.8});}
 else{const g=MAT[k.k].g;addMat(k.k,k.v);if(g>2){sfx('rare',{p:g>3?1.12:1});light(p.x,p.y-20,140,g>3?'255,160,60':'192,139,255',.4);}else sfx('mat',{p:g>1?1.25:1,gap:.05});}
}
function spawnPortal(){
 const tx=Math.floor(P.x/T),ty=Math.floor(P.y/T),c=[];
 for(let j=-3;j<=3;j++)for(let i=-3;i<=3;i++){const d=Math.abs(i)+Math.abs(j),x=tx+i,y=ty+j;if(d>1&&d<5&&!isWallT(x,y)&&!isWallT(x,y+1)&&los(P.x,P.y,(x+.5)*T,(y+.5)*T)&&!objs.concat(boxes).some(o=>!o.off&&!o.open&&hyp(o.x-(x+.5)*T,o.y-(y+.5)*T)<70))c.push([x,y]);}
 const k=c.length?pick(c):[tx,ty];exitPos={x:(k[0]+.5)*T,y:(k[1]+.5)*T};burst(exitPos.x,exitPos.y,'#5ce1ff',30,200,.8,4);light(exitPos.x,exitPos.y-10,200,'92,225,255',.5);sfx('clear');sfx('portal',{w:.35});
}

/* ---------- update ---------- */
function update(dt){
 time+=dt;if(msgT>0)msgT-=dt;if(rangeT>0)rangeT-=dt;
 shake*=Math.pow(.001,dt);if(shake<.2)shake=0;
 for(const l of lights)l.life-=dt;lights=lights.filter(l=>l.life>0);if(goldB>0)goldB=Math.max(0,goldB-dt*6);if(comboB>0)comboB=Math.max(0,comboB-dt*5);
 if(P){const f=P.hp/P.maxHp;hpL=hpL<f?f:Math.max(f,hpL-dt*.45);if(P.sq>0)P.sq=Math.max(0,P.sq-dt*7);}
 for(const p of parts){p.life-=dt;if(p.ring||p.flash)continue;p.x+=p.vx*dt;p.y+=p.vy*dt;if(p.spark)continue;const f=Math.pow(p.puff?.01:.002,dt);p.vx*=f;p.vy*=f;p.z+=p.vz*dt;if(p.puff)continue;p.vz-=300*dt;if(p.z<0){p.z=0;p.vz*=-.3;}}
 parts=parts.filter(p=>p.life>0);
 for(const l of limbs){
  if(l.fade!==undefined&&(l.fade-=dt)<=0){l.done=true;continue;}l.vz-=620*dt;l.z+=l.vz*dt;l.rot+=l.vr*dt;
  if(l.z<=0){if(l.lie&&l.vr){l.rot=l.lie;l.vr=0;puff(l.x,l.y,2,30,'#6d7288',5);}l.z=0;l.vz=l.vz<-80?-l.vz*.35:0;const f=Math.pow(.01,dt)*.92;l.vx*=f;l.vy*=f;l.vr*=.8;}
  const nx=l.x+l.vx*dt,ny=l.y+l.vy*dt;if(isWall(nx,l.y))l.vx*=-.5;else l.x=nx;if(isWall(l.x,ny))l.vy*=-.5;else l.y=ny;
  if(l.z===0&&l.vz===0&&hyp(l.vx,l.vy)<8){l.done=true;if(l.tmp){puff(l.x,l.y,3,40,'#6d7288',5);continue;}fx.globalAlpha=.85;drawLimb(fx,Object.assign({},l,{art:dimArt(l.art)}));fx.globalAlpha=1;}
 }
 limbs=limbs.filter(l=>!l.done);
 for(const t of texts){t.vy=(t.vy===undefined?-105:t.vy)+190*dt*(t.vy>-20?0:1);t.y+=t.vy*dt;t.life-=dt;}texts=texts.filter(t=>t.life>0);
 for(const f of feed)f.t-=dt;feed=feed.filter(f=>f.t>0);
 for(const g of ghosts)g.life-=dt;ghosts=ghosts.filter(g=>g.life>0);
 if(state!=='play')return;

 const p=P;
 p.cd-=dt;p.mcd-=dt;p.gcd-=dt;p.inv-=dt;p.hinv-=dt;p.guardT=Math.max(0,(p.guardT||0)-dt);p.flash-=dt;if(!trnHold(dt))cur.t+=dt;if(p.wk>0){p.wkT=(p.wkT||0)+dt;if(p.wkT>.2){addText(p.x+rnd(-8,8),p.y-56,'-'+Math.max(1,Math.round(p.wk)),'#ff9a8a',1);p.wk=0;p.wkT=0;}}p.dashCd-=dt;p.recoil=Math.max(0,p.recoil-dt*9);p.lateT-=dt;p.fireB-=dt;
 if(p.dashB>0){p.dashB-=dt;if(p.dashCd<=0&&p.dashT<=0){p.dashB=0;dash();}}
 if(p.fB>0){const fo=fixable();if(fo&&!(fo.fc>0)&&!(fo.fx>0)){fo.fx=.01;p.fB=0;}p.fB-=dt;if(near()||p.carry||portalOpen&&hyp(exitPos.x-p.x,exitPos.y-p.y)<46){p.fB=0;interact();if(state!=='play')return;}}
 if(p.hp<p.maxHp*.25){heartT-=dt;if(heartT<=0){heartT=.95;sfx('heart');}}
 if(p.comboT>0){p.comboT-=dt;if(p.comboT<=0)p.combo=0;}
 p.calm=(p.calm||0)+dt;if(p.regen&&p.hp<p.maxHp&&p.calm>5)p.hp=Math.min(p.maxHp,p.hp+p.regen*dt);
 if(p.swing){p.swing.t+=dt;if(p.swing.t>p.swing.dur)p.swing=null;}
 if(!p.use)doReload(dt);stepUse(dt);if(offer&&(offer.t-=dt)<=0)answer(false);if(menu&&hyp(menu.o.x-p.x,menu.o.y-p.y)>80)menu=null;
 p.moving=false;const ox=p.x,oy=p.y;p.fireT-=dt;if(newT>0)newT-=dt;
 if(p.px||p.py){move(p,p.px*dt,p.py*dt);const f=Math.pow(.002,dt);p.px*=f;p.py*=f;if(hyp(p.px,p.py)<6)p.px=p.py=0;}
 if(p.dashT>0){p.dashT-=dt;if(p.bl)bladeMove(dt);else{move(p,p.dvx*580*dt,p.dvy*580*dt);}if(!p.bl)ghosts.push({x:p.x,y:p.y,walk:p.walk,life:.2});p.moving=true;p.walk+=dt*22;}
 else{
  const mx=axX(),my=axY();
  if(mx||my){const l=hyp(mx,my),st=p.spd*dt*(p.carry?.72:1)*(p.frost>0?.72:1)*(HOLD[curId()]||1)*(p.rel>0&&pk(curId(),'load')?1.05+.15*pk(curId(),'load'):1)*(p.fireT>0?pk(p.lastW,'stock')?[1,1,1.1][pk(p.lastW,'stock')]:WP[p.lastW].mv||1:1)*(p.fireT>0&&!pk(p.lastW,'stock')&&(mx*Math.cos(p.aim)+my*Math.sin(p.aim))/l<-.4?.86:1);if(ftNow()==='ice'){p.ix=(p.ix||0)+(mx/l*st/dt*1.08-(p.ix||0))*Math.min(1,dt*3.4);p.iy=(p.iy||0)+(my/l*st/dt*1.08-(p.iy||0))*Math.min(1,dt*3.4);walkP(p.ix*dt,p.iy*dt,st);}else walkP(mx/l*st,my/l*st,st);p.moving=true;p.walk+=dt*p.spd*.085;const q=Math.floor(p.walk/Math.PI);if(q!==stepN){stepN=q;sfx('step');puff(p.x,p.y,1,14,'#777d94',4);}}
  else if(ftNow()==='ice'&&(p.ix||p.iy)){const f=Math.pow(.16,dt);p.ix*=f;p.iy*=f;move(p,p.ix*dt,p.iy*dt);if(hyp(p.ix,p.iy)<8)p.ix=p.iy=0;}
 }
 stepExit(dt);if(state!=='play')return;p.still=p.moving||hyp(p.x-ox,p.y-oy)>.3?0:(p.still||0)+dt;p.susG=(p.susG||0)-dt;p.rushT=(p.rushT||0)-dt;stepTraps(dt);if(state!=='play')return;stepHorde(dt);stepRises(dt);
 if(dt>0){const f=Math.min(1,dt*10);p.vx=(p.vx||0)+((p.x-ox)/dt-(p.vx||0))*f;p.vy=(p.vy||0)+((p.y-oy)/dt-(p.vy||0))*f;const v=hyp(p.vx,p.vy);if(v>230){p.vx*=230/v;p.vy*=230/v;}}
 const gm=ground(),id=curId(),s=ws(id);p.aim=Math.atan2(gm.y-p.y,gm.x-p.x);
 let firing=mouse.l||p.fireB>0;
 if(auto&&!mouse.l){
  autoT-=dt;
  if(autoT<=0||(autoE&&autoE.dead)){
   autoT=.1;autoE=null;let bs=1e9;
   for(const e of enemies){const d=hyp(e.x-p.x,e.y-p.y);if(d>s.eff+e.r)continue;if(e.inv>0||e.z>30)continue;const v=d-(e.ranged?60:0)-(e.type==='orb'?400:0);if(v<bs&&los(p.x,p.y,e.x,e.y)){bs=v;autoE=e;}}
  }
  if(autoE){p.aim=Math.atan2(autoE.y-p.y,autoE.x-p.x);firing=true;}
 }
 p.face=Math.cos(p.aim)<0?-1:1;
 if(firing)shoot();else p.ramp=Math.max(0,p.ramp-dt*1.5);
 if(mouse.r||p.rB>0)slash();p.rB=(p.rB||0)-dt;
 if(p.guns[id].mag<=0&&p.rel<=0)startReload();

 const tx=Math.floor(p.x/T),ty=Math.floor(p.y/T);
 const sg=sight();if(tx!==p.tx||ty!==p.ty||sg!==p.sg||!flow){p.tx=tx;p.ty=ty;p.sg=sg;reveal(tx,ty,sg);}
 flowT-=dt;if(flowT<=0||!flow){flow=bfs(tx,ty);flowT=.25;}

 bladeStep(dt);for(const t of trails)t.t+=dt;trails=trails.filter(t=>t.t<t.T);if(flashW>0)flashW-=dt;if(dk>0)dk-=dt;
 for(const e of enemies.slice())think(e,dt);stepGate();stepRooms();stepThreats(dt);if(state!=='play')return;stepSubs(dt);if(state!=='play')return;
 for(let i=0;i<enemies.length;i++){
  const a=enemies[i];if(!a.awake||a.dead)continue;
  for(let j=i+1;j<enemies.length;j++){
   const b=enemies[j],dx=b.x-a.x,dy=b.y-a.y,m=(a.r+b.r)*(a.type==='bomber'&&b.type==='bomber'?1.2:.86);if(a.z>0||b.z>0||a.type==='orb'||b.type==='orb')continue;if(dx>m||dx<-m||dy>m||dy<-m)continue;
   const d=hyp(dx,dy);if(d>0&&d<m){const wa=b.r*b.r/(a.r*a.r+b.r*b.r),o=(m-d)*.6;move(a,-dx/d*o*wa,-dy/d*o*wa);move(b,dx/d*o*(1-wa),dy/d*o*(1-wa));}
  }
 }

 for(const b of bullets){
  if(b.rocket){
   b.spd=Math.min(b.spd+dt*900,b.mini?520:900);
   if(b.homing)b.a+=clamp(angDiff(Math.atan2(gm.y-b.y,gm.x-b.x),b.a),-3.6*dt,3.6*dt);
   parts.push({puff:1,x:b.x-Math.cos(b.a)*14,y:b.y-Math.sin(b.a)*14,z:20,vx:rnd(-14,14),vy:rnd(-14,14),vz:14,life:.5,max:.5,col:Math.random()<.35?'#ffb347':'#80869a',size:b.mini?3:rnd(4,7)});
  }
  const dist=b.spd*dt,n=Math.ceil(dist/12),vx=Math.cos(b.a),vy=Math.sin(b.a),st=dist/n;
  for(let i=0;i<n&&!b.dead;i++){
   b.x+=vx*st;b.y+=vy*st;b.d+=st;
   if(barrels.length){const q=barrels.find(q=>!q.f&&Math.abs(q.x-b.x)<15&&Math.abs(q.y-8-b.y)<17);if(q){blowBarrel(q,.02);if(!b.fl&&!b.snp){endBullet(b,b.x,b.y,true);break;}}}
   if(b.rico>0&&isWall(b.x,b.y)){b.x-=vx*st;b.y-=vy*st;b.rico--;const wx=isWall(b.x+vx*st*1.5,b.y),wy=isWall(b.x,b.y+vy*st*1.5);b.a=wx&&!wy?Math.PI-b.a:wy&&!wx?-b.a:b.a+Math.PI;b.dmg*=1.5;b.d*=.4;b.hit.clear();spark(b.x,b.y,b.a,.8,5,260);sfx('bounce',{x:b.x,y:b.y,p:1.5,gap:.04});break;}
   if(isWall(b.x,b.y)){const cx=Math.floor(b.x/T),cy=Math.floor(b.y/T);if(grid[idx(cx,cy)]===6)hitCrate(idx(cx,cy),b.dmg*P.dmgMul);if(b.brk&&grid[idx(cx,cy)]===2){const k=idx(cx,cy);crackHp[k]=(crackHp[k]||0)+1;if(crackHp[k]>4)breakWall(cx,cy);}endBullet(b,b.x-vx*8,b.y-vy*8,true);break;}
   if(b.d>=b.max){endBullet(b,b.x,b.y,false);break;}
   for(const e of enemies){
    if(e.dead||e.z>30||b.hit.has(e)||hyp(e.x-b.x,e.y-b.y)>e.r+4)continue;
    if(e.type==='shield'&&!e.bare&&!b.rocket&&e.awake&&!(e.stunT>0)&&Math.abs(angDiff(b.a+Math.PI,e.aim))<1.05&&b.pierce<3){spark(b.x,b.y,b.a+Math.PI,.8,5,280);sfx('bounce',{x:b.x,y:b.y,p:1.3,gap:.05});e.sq=.4;light(b.x,b.y-18,40,'190,215,255',.08);guard(e,b.dmg*P.dmgMul,b.a);b.dead=true;break;}
    if(b.rocket){endBullet(b,b.x,b.y,true);break;}
    b.hit.add(e);const f=b.d<=b.eff?1:1-(1-b.fall)*(b.d-b.eff)/(b.max-b.eff);
    const L5=b.id?1:0,G0=L5&&P.guns[b.id],near2=b.close&&b.d<T*2.1&&!b.pad;let bm=b.big&&e.big?b.big:1;
    if(L5){const c=pk(b.id,'choke'),o=pk(b.id,'scope'),q=pk(b.id,'pierce');if(c&&b.d<T*2)bm*=1+.2*c;if(o&&b.d>T*5)bm*=1+.15*o;if(q)bm*=1+.15*q*(b.hit.size-1);}
    if(b.fl&&!b.blue&&(e.big||e.elite))bm*=e.big?.55:.7;if(near2)bm*=2;
    const hp0=e.hp;hit(e,b.dmg*f*bm,vx*b.kb*(near2?2:1),vy*b.kb*(near2?2:1),{crit:b.crit,more:b.more,ty:b.ty,gun:b.col!=='#ff9ae8',fl:b.fl});
    if(near2&&e.hp<hp0&&cur.cs!==b.shot){cur.cs=b.shot;hs(.055);shake=Math.max(shake,11);light(e.x,e.y-20,150,'255,210,130',.12);addText(e.x,e.y-70,'강타!','#ffcf4a',1);sfx('slam',{v:.5,p:1.5,gap:.1});}
    if(b.exec&&!e.dead&&!e.big&&!e.mini&&e.hp<hp0&&e.hp<e.maxHp*.4){addText(e.x,e.y-70,'처형!','#9fe8ff',1);hit(e,1e6,0,0,{quiet:1});}
    if(e.dead&&L5&&G0){P.killB=1;if(near2&&cur.cr!==b.shot){cur.cr=b.shot;if(G0.mag<ws(b.id).mag)G0.mag++;addText(P.x,P.y-64,'탄 +1','#ffb36b',1);sfx('shell',{p:1.2});}if(b.snp){P.cd=Math.min(P.cd,.14);if(cur.ck!==b.shot){cur.ck=b.shot;hs(.045);sfx('rel2',{p:1.4});}}}
    if(b.stag&&f>.7&&!e.big&&!e.dead){e.stunT=Math.max(e.stunT||0,e.elite?.2:b.stag);if(!e.axe)e.act=null;}
    if(e.hp<hp0&&!e.dead){if(b.fl){ignite(e,b.dmg*(b.blue?1.6:1.2)*aff(e,'fire','gun')*(!b.blue&&(e.big||e.elite)?.6:1));e.brG=0;}else if(b.fire)ignite(e,b.dmg*1.5);}if(b.pop)explode(b.x,b.y,55,b.dmg*.4,{quiet:1,gun:1,ty:b.ty});
    if(b.dead)break;if(b.pierce-->0)continue;endBullet(b,b.x,b.y,false);break;
   }
  }
 }
 bullets=bullets.filter(b=>!b.dead);
 for(const b of ebullets){b.x+=b.vx*dt;b.y+=b.vy*dt;b.life-=dt;if(barrels.length){const q=barrels.find(q=>!q.f&&!q.mine&&hyp(q.x-b.x,q.y-8-b.y)<14);if(q){b.life=0;blowBarrel(q,.02);continue;}}if(isWall(b.x,b.y)){b.life=0;hitCrate(idx(Math.floor(b.x/T),Math.floor(b.y/T)),b.dmg*.5);}else if(p.inv<=0&&hyp(p.x-b.x,p.y-b.y)<p.r*.7+4){b.life=0;hurt(b.dmg,Math.atan2(b.vy,b.vx),b.src,b.weak);}else if(ally&&hyp(ally.x-b.x,ally.y-b.y)<13){b.life=0;hurtAlly(b.dmg);}}
 ebullets=ebullets.filter(b=>b.life>0);
 for(const z of zones){
  z.life-=dt;z.t-=dt;if(Math.random()<dt*z.r*.5){const a=rnd(0,TAU),q=Math.sqrt(Math.random())*z.r;parts.push({x:z.x+Math.cos(a)*q,y:z.y+Math.sin(a)*q*.8,z:0,vx:0,vy:0,vz:70,life:.45,max:.45,col:Math.random()<.5?'#ff8a2a':'#ffd24a',size:rnd(4,8)});}
  if(z.t<=0){z.t=.3;sfx('fire',{x:z.x,y:z.y,gap:.4,v:clamp(z.r/60,.3,1)});for(const e of enemies)if(!e.dead&&hyp(e.x-z.x,e.y-z.y)<z.r+e.r)ignite(e,z.dps);}
 }
 zones=zones.filter(z=>z.life>0);

 for(const g of grenades){
  g.spin+=hyp(g.vx,g.vy)*dt*.08;gStep(g,dt,k=>{sfx('bounce',{x:g.x,y:g.y});if(k===1)burst(g.x,g.y,'#8a8fa8',3,60,.2,2);else spark(g.x,g.y,0,3.2,4,200);});
  if(g.fuse<=0){g.done=true;explode(g.x,g.y,100,90*(1+.2*p.st.gren)*(1+.08*(floorN-1)),{self:45*(1+soft(.08*(floorN-1),1.2,2)*.6),src:'내가 던진 수류탄'});}
 }
 grenades=grenades.filter(g=>!g.done);enemies=enemies.filter(e=>!e.dead);

 for(const k of pickups){
  k.t+=dt;
  if(!k.mg&&(k.vx||k.vy)){const nx=k.x+k.vx*dt,ny=k.y+k.vy*dt;if(feet(nx,k.y))k.vx*=-.5;else k.x=nx;if(feet(k.x,ny))k.vy*=-.5;else k.y=ny;const f=Math.pow(.02,dt);k.vx*=f;k.vy*=f;}
  const dx=p.x-k.x,dy=p.y-k.y,d=hyp(dx,dy)||1;if(k.t<.3)continue;
  if(k.mg&&!magWant(k))k.mg=0;if(k.k==='ammo'){const g=p.guns[k.v];if(g&&g.res>=resMax(k.v)){if(d<24&&!k.told){k.told=1;say(WP[k.v].n+' 탄약이 가득 차 있습니다',1.4);}else if(d>70)k.told=0;continue;}}
  if(k.mg){if((k.md-=dt)<=0){k.mv=Math.min(1500,k.mv+2600*dt);const v=Math.min(d,k.mv*dt);k.x+=dx/d*v;k.y+=dy/d*v;if(d<22||v>=d-1)take(k);}continue;}
  const wide=cur.all&&d<900;if(wide||d<(portalOpen?190:105)){const v=Math.min(d,(wide?700:330)*dt);k.x+=dx/d*v;k.y+=dy/d*v;}
  if(d<20)take(k);
 }
 pickups=pickups.filter(k=>!k.got);
 if(!portalOpen&&cur.goal){portalOpen=true;spawnPortal();say('포탈이 열렸다! 별을 더 모으고 나가도 됩니다',3);}
 const k=1-Math.pow(.0001,dt);
 cam.x+=(p.x-VW/2+(mouse.x-VW/2)*.25-cam.x)*k;cam.y+=(p.y-VH/2+(mouse.y-VH/2)*.25-cam.y)*k;
}
function ignite(e,dps){e.burn=2.5;e.burnD=Math.max(e.burnD*.9,dps);wake(e);}
function endBullet(b,x,y,solid){
 b.dead=true;
 if(b.fl){if(b.nap&&Math.random()<.16)zones.push({x,y,r:26,life:3,t:0,dps:b.dmg*1.2});return;}
 if(b.rocket){explode(x,y,b.boom,b.dmg,Object.assign({gun:1},b.uty?{ty:b.uty}:b.id?{hd:.3*pk(b.id,'head'),sn:[0,.6,1.1][pk(b.id,'powder')]}:{}));if(b.thermo)zones.push({x,y,r:b.boom*.75*P.area,life:4,t:0,dps:b.dmg*.35});return;}
 if(b.pop&&solid)explode(x,y,55,b.dmg*.4,{quiet:1,gun:1,ty:b.ty});
 if(b.fire&&Math.random()<.35)zones.push({x,y,r:16,life:1.6,t:0,dps:b.dmg*1.5});
 if(solid){spark(x,y,b.a+Math.PI,.8,4,260);burst(x,y,'#9aa0b5',2,80,.3,3);light(x,y-20,34,'255,205,120',.06);}else burst(x,y,'#8a90a8',2,40,.25,2);
}
/* corner help: when a wall edge catches a shoulder, slide round it instead of stopping */
function walkP(dx,dy,st){
 const p=P,r=p.r*.8;move(p,dx,dy);
 if(dx&&!dy&&blocked(p.x+dx,p.y,r)){for(let o=3;o<=13;o+=2)for(const q of[-1,1])if(!blocked(p.x+dx*2,p.y+o*q,r)){move(p,0,q*Math.min(o,st));return;}}
 if(dy&&!dx&&blocked(p.x,p.y+dy,r)){for(let o=3;o<=13;o+=2)for(const q of[-1,1])if(!blocked(p.x+o*q,p.y+dy*2,r)){move(p,q*Math.min(o,st),0);return;}}
}
/* ---------- enemy brains ---------- */
const lobs=[],axes=[],booms=[];
function lob(e,x,y,r,dmg,dur,src){while(isWall(x,y)&&hyp(x-e.x,y-e.y)>20){x+=(e.x-x)*.12;y+=(e.y-y)*.12;}lobs.push({sx:e.x,sy:e.y,x,y,r,dmg,dur,t:0,src});sfx('throw',{x:e.x,y:e.y,p:.8});}
const lead=t=>[P.x+(P.vx||0)*t,P.y+(P.vy||0)*t];
function eb(e,a,spd,dmg,life,src,o){ebullets.push(Object.assign({x:e.x+Math.cos(a)*14,y:e.y+Math.sin(a)*14,vx:Math.cos(a)*spd,vy:Math.sin(a)*spd,dmg,life,src,sz:5,col:'#ff4fd8',c:'255,90,220'},o));}
function ring(e,n,spd,dmg,off){for(let i=0;i<n;i++)eb(e,off+i*TAU/n,spd,dmg,1.9,'보스의 충격파',{col:'#ff8a3c',c:'255,140,60'});}
/* wide bodies need a wide clear line, and a push round corners */
function seeFat(e){if(!losF(e.x,e.y,P.x,P.y))return false;const dx=P.x-e.x,dy=P.y-e.y,d=hyp(dx,dy)||1,o=Math.min(13,e.r*.8)*1.2,nx=-dy/d*o,ny=dx/d*o;return losF(e.x+nx,e.y+ny,P.x+nx*.6,P.y+ny*.6)&&losF(e.x-nx,e.y-ny,P.x-nx*.6,P.y-ny*.6);}
function moveE(e,dx,dy,st){
 const r=Math.min(13,e.r*.8),bx=dx&&blocked(e.x+dx,e.y,r),by=dy&&blocked(e.x,e.y+dy,r);
 if(bx&&Math.abs(dx)>=Math.abs(dy)*.5){for(let o=2;o<=20;o+=3)for(const q of dy<0?[-1,1]:[1,-1])if(!blocked(e.x+dx*2,e.y+o*q,r)&&!blocked(e.x,e.y+q*Math.min(o,st),r)){e.y+=q*Math.min(o,st);return true;}}
 if(by&&Math.abs(dy)>=Math.abs(dx)*.5){for(let o=2;o<=20;o+=3)for(const q of dx<0?[-1,1]:[1,-1])if(!blocked(e.x+o*q,e.y+dy*2,r)&&!blocked(e.x+q*Math.min(o,st),e.y,r)){e.x+=q*Math.min(o,st);return true;}}
 if(bx&&!by&&dy){const s=Math.sign(dy)*st;if(!blocked(e.x,e.y+s,r)){e.y+=s;return true;}}
 if(by&&!bx&&dx){const s=Math.sign(dx)*st;if(!blocked(e.x+s,e.y,r)){e.x+=s;return true;}}
 return move(e,dx,dy);
}
function follow(e,f,gx,gy){
 const ex=Math.floor(e.x/T),ey=Math.floor(e.y/T),cur=f[idx(ex,ey)];let best=cur<0?1e9:cur,bx=-1,by=0;
 for(let oy=-1;oy<=1;oy++)for(let ox=-1;ox<=1;ox++){if(!ox&&!oy||isWallT(ex+ox,ey+oy)||(ox&&oy&&(isWallT(ex+ox,ey)||isWallT(ex,ey+oy))))continue;const v=f[idx(ex+ox,ey+oy)];if(v>=0&&v<best){best=v;bx=ex+ox;by=ey+oy;}}
 const cx=bx<0?gx-e.x:(bx+.5)*T-e.x,cy=bx<0?gy-e.y:(by+.5)*T-e.y,l=hyp(cx,cy)||1;return[cx/l,cy/l];
}
function go(e,vx,vy,dt,k){const l=hyp(vx,vy);if(l<.05)return;const m=Math.min(1,l)*(k||1)*e.spd*dt*(e.buf>rt?1.25:1);headway(e,m,dt);let ux=vx/l,uy=vy/l;if(ftNow()==='ice'&&!e.big){const q=Math.min(1,dt*3);e.ix=(e.ix||0)+(ux-(e.ix||0))*q;e.iy=(e.iy||0)+(uy-(e.iy||0))*q;ux=e.ix*1.1;uy=e.iy*1.1;}if(!moveE(e,ux*m,uy*m,m))e.off*=-1;e.moving=true;e.walk+=m*.075/e.s;}
const UPS={crouch:1,axeUp:1,shotUp:1,sprayUp:1,snipe:1,flameUp:1,slam:1,shootUp:1,aim:1,leapUp:1,fuse:1};
function start(e,a,t){if(UPS[a]&&a!=='snipe'&&threat()>=6&&!(a==='crouch'&&e.type==='runner'))t*=.82;e.act=a;e.actT=e.actM=t;}
const cdK=()=>Math.max(.65,1-.012*floorN);
/* knife hits cancel these */
const SOFT={crouch:1,axeUp:1,shotUp:1,sprayUp:1,spray:1,snipe:1,flameUp:1,flame:1,fuse:0};

function think(e,dt){
 const p=P;if(e.dead)return;
 if(e.sealed){e.awake=false;return;}e.cd-=dt;e.tcd-=dt;e.flash-=dt;e.moving=false;if(e.sq>0)e.sq=Math.max(0,e.sq-dt*8);if(e.hop>0)e.hop-=dt;if(e.sw>0)e.sw-=dt;
 if(e.type==='orb')return;
 if(e.burn>0){
  e.burn-=dt;if(!(e.inv>0)){const q=e.burnD*P.dmgMul*dt;e.hp-=q;if(e.brG!==undefined&&!e.extra&&run){run.use=run.use||{};run.use.fire=(run.use.fire||0)+q/e.maxHp*(e.gw||1);}}
  if(e.brG<2&&(e.brT=(e.brT||.45)-dt)<=0){e.brT=.45;for(const o of enemies)if(o!==e&&!o.dead&&!(o.burn>.6)&&!(o.im&&o.im.v===1&&o.im.k==='gun')&&hyp(o.x-e.x,o.y-e.y)<52){ignite(o,e.burnD*.8);o.brG=e.brG+1;puff(o.x,o.y,3,50,'#ff8a2a',7,14);break;}}if(Math.random()<dt*12)parts.push({x:e.x+rnd(-6,6),y:e.y,z:rnd(8,30),vx:0,vy:0,vz:60,life:.35,max:.35,col:Math.random()<.5?'#ff8a2a':'#ffd24a',size:rnd(3,5)});
  if(e.hp<=0){kill(e,0,0);if(e.dead)return;}
 }else{e.burnD=0;e.brG=undefined;}
 if(e.bl>0){e.bl-=dt;e.hp-=e.blD*P.dmgMul*dt;if(Math.random()<dt*9)spray(e.x,e.y,1.5,1,1,60,'#b3202c');if(e.hp<=0){kill(e,0,0);if(e.dead)return;}}
 if(e.fly>0){e.fly-=dt;for(const o of enemies)if(o!==e&&!o.dead&&!o.big&&!(o.fly>0)&&hyp(o.x-e.x,o.y-e.y)<o.r+e.r+4){const a=Math.atan2(e.ky,e.kx);addText(o.x,o.y-64,'쾅!','#ffcf4a',1);o.fly=.35;o.flD=e.flD*.8;sfx('stun',{v:.5,p:1.6,gap:.06});hit(o,e.flD*.6,Math.cos(a)*380,Math.sin(a)*380,{mel:1,ty:'blunt'});}}
 if(e.kx||e.ky){edgeFall(e);if(e.dead)return;move(e,e.kx*dt,e.ky*dt);const f=Math.pow(.0005,dt);e.kx*=f;e.ky*=f;if(hyp(e.kx,e.ky)<2)e.kx=e.ky=0;}
 const dx=p.x-e.x,dy=p.y-e.y,d=hyp(dx,dy)||1;
 e.losT-=dt;if(e.losT<=0){e.see=d<(e.type==='sniper'?720:600)&&los(e.x,e.y,p.x,p.y);e.fat=e.see&&seeFat(e);e.losT=rnd(.13,.22);}
 if(!e.awake){if(e.see&&d<(e.big?330:e.type==='sniper'?460:360))wake(e);return;}
 if(e.hold>0){e.hold-=dt;e.moving=false;return;}
 if(e.sab&&!(e.stunT>0)){sab(e,dt);return;}
 if(e.mini)return miniAct(e,dt,dx,dy,d,Math.atan2(dy,dx));
 if(e.trn){e.aim=Math.atan2(dy,dx);return;}
 if(e.stunT>0){e.stunT-=dt;e.moving=false;if(Math.random()<dt*9)addText(e.x+rnd(-8,8),e.y-52*e.s,'★','#ffe27a');return;}
 if(e.type==='thief'){thief(e,dt,d);return;}
 if(e.rare)stepRare(e,dt,d);
 if(e.big){if(chief(e,dt,dx,dy,d))return;}
 else if(e.act){doAct(e,dt,dx,dy,d);return;}
 const want=Math.atan2(dy,dx);
 if(e.type==='shield')e.aim+=clamp(angDiff(want,e.aim),-2.1*dt,2.1*dt);else e.aim=want;
 /* an axe thrower with no axe goes and fetches it */
 if(e.axe){const a=e.axe;if(a.fly){return;}const q=hyp(a.x-e.x,a.y-e.y);if(q<20){e.axe=null;a.done=true;e.cd=.45;e.tcd=2.2;addText(e.x,e.y-58,'주웠다!','#ffcf4a');sfx('rel1',{x:e.x,y:e.y});return;}
  const v=q<60&&los(e.x,e.y,a.x,a.y)?[(a.x-e.x)/q,(a.y-e.y)/q]:follow(e,a.flow,a.x,a.y);go(e,v[0],v[1],dt,1.35);e.aim=Math.atan2(v[1],v[0]);return;}
 if(e.type==='cmd')stepCmd(e);if(e.type==='medic')stepMedic(e,dt);if(e.type==='rambo')return rambo(e,dt,dx,dy,d,want);
 const R=RG[e.type];let vx,vy;
 if(!e.fat||e.rp>rt){[vx,vy]=steer(e,flow,p.x,p.y);}
 else if(R){
  vx=dx/d;vy=dy/d;if(d<R.near){vx=-vx;vy=-vy;}else if(d<R.far)vx=vy=0;
  vx-=dy/d*e.strafe*R.str;vy+=dx/d*e.strafe*R.str;if(Math.random()<dt*.5)e.strafe*=-1;
 }else{
  /* melee cuts you off: aim at where you are going, from its own side */
  const[lx,ly]=lead(Math.min(.55,d/420)),ax=lx-e.x,ay=ly-e.y,al=hyp(ax,ay)||1;vx=ax/al;vy=ay/al;
  if(d>90){const c=Math.cos(e.off),s=Math.sin(e.off);[vx,vy]=[vx*c-vy*s,vx*s+vy*c];}
 }
 if(e.type==='miner'){e.mn=(e.mn===undefined?.6:e.mn)-dt;if(e.mn<=0){e.mn=1.9;layMine(e.x,e.y);}}
 if(e.type==='sniper'&&e.cd<=0&&snT>rt)e.cd=.25;
 if(R&&e.see&&e.cd<=0&&d<R.rng){if(e.type==='sniper'){snT=rt+aimT(threat())+1;e.bp=0;}if(e.type==='hook')sfx('warn',{x:e.x,y:e.y,p:.7,gap:.1});start(e,R.up,e.type==='sniper'?aimT(threat()):R.t);e.lock=want;if(e.type==='sniper')sfx('warn',{x:e.x,y:e.y,p:1.3,gap:.1});return;}
 if(!R){
  if(e.see&&e.tcd<=0){
   if(e.type==='grunt'&&d>62&&d<165){start(e,'crouch',.34);return;}
   if(e.type==='runner'){
    if(d>70&&d<230){start(e,'crouch',.22);return;}
    if(d<330&&p.fireT>0&&Math.abs(angDiff(p.aim,Math.atan2(-dy,-dx)))<.16){start(e,'step',.17);e.lock=want+Math.PI/2*e.strafe;e.strafe*=-1;e.tcd=1.3;puff(e.x,e.y,3,50,'#8d93a8',6);return;}
   }
   if(e.type==='brute'){if(d<92){start(e,'slam',.62);return;}if(d>150&&d<430){start(e,'rock',.6);return;}}
   if(e.type==='axer'&&d>95&&d<330){start(e,'axeUp',.55);e.lock=want;return;}
  }
  if(e.type==='bomber'&&d<50){start(e,'fuse',.6);return;}
  if(e.wu>0){e.wu-=dt;vx=vy=0;if(e.wu<=0){e.sw=.2;e.cd=e.atk;if(d<e.r+p.r+15)hurt(e.dmg,e.aim,ET[e.type].n+'의 공격');}}
  else if(e.type!=='bomber'&&d<e.r+p.r+8){if(e.cd<=0)e.wu=e.type==='brute'||e.big?.32:.2;vx*=.2;vy*=.2;}
 }
 go(e,vx,vy,dt);
}
/* near/far: distance it likes · rng: opens fire · up/t: wind-up name and seconds */
const RG={
 gunner:{near:150,far:270,rng:380,str:.6,up:'shootUp',t:.22},
 spray:{near:140,far:240,rng:330,str:.4,up:'sprayUp',t:.5},
 shotter:{near:60,far:120,rng:175,str:.5,up:'shotUp',t:.45},
 sniper:{near:260,far:480,rng:680,str:.25,up:'snipe',t:1.9},
 cmd:{near:210,far:340,rng:360,str:.5,up:'shootUp',t:.3},
 medic:{near:230,far:340,rng:0,str:.7,up:'shootUp',t:.35},
 hook:{near:110,far:250,rng:330,str:.35,up:'hookUp',t:.8},
 miner:{near:230,far:360,rng:340,str:.9,up:'shootUp',t:.35},
 flamer:{near:40,far:85,rng:125,str:.2,up:'flameUp',t:.4}
};
function doAct(e,dt,dx,dy,d){
 const p=P,a=e.act,want=Math.atan2(dy,dx);e.actT-=dt;const end=e.actT<=0,stopAct=(cd,t)=>{e.act=null;e.cd=cd*rnd(.85,1.15)*cdK();if(t)e.tcd=t*rnd(.85,1.15)*cdK();};
 if(a==='crouch'){const[lx,ly]=lead(.24);e.aim=Math.atan2(ly-e.y,lx-e.x);if(end){start(e,'lunge',e.type==='runner'?.34:.3);e.lock=e.aim;e.hitOnce=false;sfx('dash',{x:e.x,y:e.y});puff(e.x,e.y,4,60,'#8d93a8',7);}}
 else if(a==='lunge'){
  const v=(e.type==='runner'?600:500)*dt,ox=e.x,oy=e.y;move(e,Math.cos(e.lock)*v,Math.sin(e.lock)*v);e.moving=true;e.walk+=dt*20;ghosts.length<30&&ghosts.push({x:e.x,y:e.y,walk:e.walk,life:.14,type:e.type,face:Math.cos(e.lock)<0?-1:1});
  if(!e.hitOnce&&d<e.r+p.r+3){e.hitOnce=true;e.sw=.2;hurt(e.dmg*1.15,e.lock,ET[e.type].n+'의 돌진');}
  if(end||hyp(e.x-ox,e.y-oy)<v*.3){start(e,'rest',.38);}
 }
 else if(a==='rest'){if(end)stopAct(.2,2);}
 else if(a==='step'){const v=430*dt;move(e,Math.cos(e.lock)*v,Math.sin(e.lock)*v);e.moving=true;if(end)e.act=null;}
 else if(a==='slam'){if(end){e.sw=.25;shake=Math.max(shake,8);sfx('slam',{x:e.x,y:e.y,v:.7,p:1.2});puff(e.x,e.y,9,190,'#8d93a8',9);parts.push({ring:92,x:e.x,y:e.y,z:0,life:.22,max:.22});if(d<92+p.r*.5)hurt(e.dmg*1.1,want,'거한의 내려찍기');stopAct(.8,2.2);}}
 else if(a==='rock'){e.aim=want;if(end){e.sw=.2;const[lx,ly]=lead(.62);lob(e,lx,ly,50,e.dmg*.9,.8,'거한의 바위');stopAct(.6,3.8);}}
 else if(a==='axeUp'){
  if(e.actT>.16){const[lx,ly]=lead(d/430*.7);e.aim=e.lock=Math.atan2(ly-e.y,lx-e.x);}
  if(end){e.sw=.2;const x={x:e.x,y:e.y,a:e.lock,fly:true,d:0,rot:0,dmg:e.dmg*1.5};axes.push(x);e.axe=x;e.act=null;sfx('throw',{x:e.x,y:e.y,p:.75});sfx('slash',{x:e.x,y:e.y,p:.7});}
 }
 else if(a==='fuse'){e.aim=want;go(e,dx/d,dy/d,dt,.55);sfx('warn',{x:e.x,y:e.y,p:1.5,gap:.16});if(end){e.boomed=true;kill(e,0,0);}}
 else if(a==='shootUp'){e.aim=want;if(end){shotFx(e,'eshot',1);eb(e,e.aim+rnd(-.08,.08),300,e.dmg,1.35,'사수의 총알');stopAct(e.atk);}}
 else if(a==='sprayUp'){e.aim=e.lock=want;if(end){start(e,'spray',1.05);e.n=0;e.lock=want-.42*e.strafe;}}
 else if(a==='spray'){e.lock+=.8*e.strafe*dt+clamp(angDiff(want,e.lock),-.35*dt,.35*dt);e.aim=e.lock;while((1.05-e.actT)/.082>e.n){e.n++;shotFx(e,'smg',.5);eb(e,e.lock+rnd(-.07,.07),290,e.dmg*.36,1.2,'따발총병의 총알',{weak:1,sz:4,col:'#ffd23e',c:'255,210,70'});}if(end){stopAct(e.atk);e.strafe*=-1;}}
 else if(a==='shotUp'){if(e.actT>.14)e.aim=want;if(end){shotFx(e,'shotgun',.5);for(let i=0;i<7;i++)eb(e,e.aim+(i-3)*.115+rnd(-.03,.03),rnd(330,390),e.dmg*.42,.52,'산탄병의 산탄',{weak:1,sz:4.5,col:'#ff9a3c',c:'255,150,60'});e.kx-=Math.cos(e.aim)*110;e.ky-=Math.sin(e.aim)*110;stopAct(e.atk);}}
 else if(a==='snipe'){if(!e.see&&e.actT>.45){stopAct(.6);return;}e.bq=(e.bq||0)-dt;if(e.bq<=0&&e.actT>.45){e.bq=.12+.22*(e.actT-.45);sfx('warn',{p:1.25+.35*(1-(e.actT-.45)/1.45),v:.95,gap:0});}if(e.actT>.45)e.aim=want;else if(!e.bp){e.bp=1;sfx('warn',{p:1.9,v:1.4,gap:0});sfx('empty',{p:.7});}if(end){e.bp=0;shotFx(e,'sniper',.2);snipeShot(e);stopAct(e.atk*1.3);}}
 else if(a==='hookUp'){if(e.actT>.25){const[lx,ly]=lead(.18);e.aim=Math.atan2(ly-e.y,lx-e.x);}if(end){e.sw=.2;throwHook(e);start(e,'hookFly',9);}}
 else if(a==='hookFly'){if(hookGo(e,dt,'갈고리병의 갈고리')||end){e.hk=null;stopAct(e.atk);}}
 else if(a==='grenUp'){e.aim=want;if(end){e.sw=.2;const[lx,ly]=lead(.55);lob(e,lx,ly,72,e.dmg*2.4,1.15,'폭주병의 수류탄');lobs[lobs.length-1].gr=1;e.act=null;e.cd=.25;e.gT=rnd(4,5.5);}}
 else if(a==='rush'){e.aim=want;const v=e.fat&&!(e.rp>rt)?[dx/d,dy/d]:steer(e,flow,p.x,p.y);if(d>48)go(e,v[0],v[1],dt,1.22);while((e.actM-e.actT)/.1>e.n){e.n++;if(!e.see)continue;shotFx(e,'smg',.5);eb(e,want+rnd(-.17,.17),300,e.dmg*.36,1.1,'폭주병의 총알',{weak:1,sz:4,col:'#ffd23e',c:'255,210,70'});}if(end){start(e,'rest',.9);addText(e.x,e.y-60,'철컥','#8fe0ff');sfx('rel1',{x:e.x,y:e.y});}}
 else if(a==='flameUp'){e.aim=e.lock=want;if(end)start(e,'flame',1.4);}
 else if(a==='flame'){e.lock+=clamp(angDiff(want,e.lock),-1.5*dt,1.5*dt);e.aim=e.lock;go(e,Math.cos(e.lock),Math.sin(e.lock),dt,.6);sfx('fire',{x:e.x,y:e.y,gap:.35,v:1.4});e.n=(e.n||0)+dt;while(e.n>.045){e.n-=.045;eb(e,e.lock+rnd(-.2,.2),rnd(230,290),e.dmg*.11,rnd(.42,.52),'화염병의 불길',{weak:1,sz:9,fire:1,c:'255,130,50'});}if(end)stopAct(e.atk);}
}
function shotFx(e,s,v){sfx(s,{x:e.x,y:e.y,gap:.05,v});const x=e.x+Math.cos(e.aim)*26,y=e.y+Math.sin(e.aim)*22;light(x,y-18,70,'255,190,120',.08);parts.push({flash:1,x,y,z:18,a:e.aim,vx:0,vy:0,vz:0,life:.05,max:.05,size:12});e.sq=.6;}

/* boss: three phases, a heal you must break, and from floor 10 a revival you must stop */
function chief(e,dt,dx,dy,d){
 const p=P,want=Math.atan2(dy,dx),f=e.hp/e.maxHp,ph=f>.66?1:f>.33?2:3;
 if(e.inv>0&&e.act!=='down')e.inv-=dt;
 const done=cd=>{e.act=null;e.cd=cd*(ph===3?.6:ph===2?.8:1);};
 if(ph>e.ph&&e.act!=='down'){
  e.ph=ph;start(e,'roar',1.05);e.inv=1.05;e.stun=0;e.z=0;e.chain=0;drop(e.x,e.y,'hp',1);dropAmmo(e.x,e.y);sfx('roar',{p:1+.06*ph});shake=12;say(ph===2?'2단계 — 부하를 부른다!':'3단계 — 분노!',1.8);
  parts.push({ring:230,x:e.x,y:e.y,z:0,life:.4,max:.4});if(d<230){p.px=dx/d*620;p.py=dy/d*620;}
  return true;
 }
 if(e.stun>0){e.stun-=dt;if(e.hp<e.stLim||e.stun<=0){e.stun=0;start(e,'slam',.5);e.quick=1;if(e.hp<e.stLim)addText(e.x,e.y-140,'버텨냈다!','#ff8a3c',1);}return true;}
 if(e.act){
  e.actT-=dt;const end=e.actT<=0,a=e.act;
  if(a==='roar'){if(end){summon(e,1+ph);done(.5);}}
  else if(a==='slam'){if(end){e.sw=.25;shake=13;kick.y+=8;sfx('slam',{x:e.x,y:e.y});puff(e.x,e.y,14,260,'#8d93a8',12);parts.push({ring:125,x:e.x,y:e.y,z:0,life:.25,max:.25});if(d<125+p.r*.5)hurt(e.dmg*1.2,want,'대장의 내려찍기');if(ph>1||e.quick)ring(e,ph===3?14:10,215,e.dmg*.5,rnd(0,1));e.quick=0;done(1.1);}}
  else if(a==='aim'){if(e.actT>.2){const[lx,ly]=lead(.3);e.aim=Math.atan2(ly-e.y,lx-e.x);}if(end){start(e,'charge',1.1);e.hitOnce=false;sfx('dash',{x:e.x,y:e.y,p:.6});}}
  else if(a==='charge'){
   e.moving=true;e.walk+=dt*20;const ox=e.x,oy=e.y,v=(540+ph*50)*dt;move(e,Math.cos(e.aim)*v,Math.sin(e.aim)*v);
   if(!e.hitOnce&&d<e.r+p.r){e.hitOnce=true;hurt(e.dmg*1.3,e.aim,'대장의 돌진');}
   puff(e.x,e.y,1,40,'#8d93a8',9);sfx('step',{x:e.x,y:e.y,v:9,p:.6,gap:.11});
   const wall=hyp(e.x-ox,e.y-oy)<v*.5;
   if(wall&&breakPillar(e)){e.chain=0;addText(e.x,e.y-160,'기둥이 부서졌다!','#ffcf4a',1);sfx('boom',{x:e.x,y:e.y,v:.7,p:1.2});}
   if(wall||end){
    if(wall){shake=12;kick.x+=Math.cos(e.aim)*10;kick.y+=Math.sin(e.aim)*10;puff(e.x,e.y,8,150,'#8d93a8',11);sfx('stun',{x:e.x,y:e.y,v:e.chain>0?.5:1});if(ph>1)for(let i=0;i<ph+1;i++){const a=rnd(0,TAU),q=rnd(20,120);lob(e,p.x+Math.cos(a)*q,p.y+Math.sin(a)*q,44,e.dmg*.7,rnd(.8,1.1),'떨어진 돌');}}
    if(e.chain>0){e.chain--;start(e,'aim',.42);}
    else if(wall){e.act=null;e.stun=1.5;e.stLim=e.hp-e.maxHp*.09;e.cd=.3;hs(.07);addText(e.x,e.y-140,'기절!','#5ce1ff',1);}
    else done(.9);
   }
  }
  else if(a==='hookUp'){if(e.actT>.25){const[lx,ly]=lead(.2);e.aim=Math.atan2(ly-e.y,lx-e.x);}if(end){throwHook(e);start(e,'hookFly',9);}}
  else if(a==='hookFly'){if(hookGo(e,dt,'대장의 갈고리')||end){e.hk=null;done(.35);}}
  else if(a==='hell'){e.hs=(e.hs||0)+dt*1.35*e.strafe;e.hn=(e.hn||0)-dt;while(e.hn<=0){e.hn+=.16;for(let i=0;i<3+ph;i++)orbS({x:e.x,y:e.y,dmg:e.dmg*.45,type:'chief'},e.hs+i*TAU/(3+ph),125);sfx('eshot',{x:e.x,y:e.y,v:.4,p:.7,gap:.1});}if(end){e.act=null;e.strafe*=-1;e.stun=1.1;e.stLim=e.hp-e.maxHp*.07;addText(e.x,e.y-140,'헉헉…','#5ce1ff',1);}}
  else if(a==='mines'){e.aim=want;while((e.actM-e.actT)/.11>e.n&&e.n<4+ph*2){e.n++;const q=rnd(0,TAU),l=rnd(60,210),x=p.x+Math.cos(q)*l,y=p.y+Math.sin(q)*l;if(layMine(x,y,1.1))puff(x,y,4,50,'#8d93a8',7);}if(end)done(.7);}
  else if(a==='leapUp'){if(end){const[lx,ly]=lead(.55);let x=lx,y=ly;while(blocked(x,y,13)&&hyp(x-e.x,y-e.y)>10){x+=(e.x-x)*.1;y+=(e.y-y)*.1;}e.sx=e.x;e.sy=e.y;e.tx=x;e.ty=y;start(e,'leap',.85);sfx('dash',{x:e.x,y:e.y,p:.55});puff(e.x,e.y,8,120,'#8d93a8',10);}}
  else if(a==='leap'){const k=clamp(1-e.actT/e.actM,0,1);e.x=e.sx+(e.tx-e.sx)*k;e.y=e.sy+(e.ty-e.sy)*k;e.z=Math.sin(k*Math.PI)*150;if(end){e.z=0;shake=14;kick.y+=12;hs(.04);sfx('slam',{x:e.x,y:e.y});puff(e.x,e.y,14,280,'#8d93a8',12);parts.push({ring:100,x:e.x,y:e.y,z:0,life:.25,max:.25});if(hyp(p.x-e.x,p.y-e.y)<100)hurt(e.dmg*1.25,want,'대장의 점프');if(ph===3)ring(e,12,220,e.dmg*.5,rnd(0,1));if(e.chain>0){e.chain--;start(e,'leapUp',.28);}else done(.9);}}
  else if(a==='rocks'){e.aim=want;while((e.actM-e.actT)/.26>e.n+1&&e.n<ph+1){e.n++;e.sw=.15;const[lx,ly]=lead(.55+e.n*.05);lob(e,lx+rnd(-28,28),ly+rnd(-28,28),52,e.dmg*.8,.85,'대장의 바위');}if(end)done(.9);}
  else if(a==='spin'){
   e.moving=true;e.walk+=dt*24;e.spin=(e.spin||0)+dt*17;const l=e.fat?[dx/d,dy/d]:follow(e,flow,p.x,p.y);go(e,l[0],l[1],dt,1.75);if(d<e.r+p.r+34)hurt(e.dmg*.9,want,'대장의 회전');
   sfx('slash',{x:e.x,y:e.y,p:.6,gap:.2});e.n+=dt;while(e.n>.15){e.n-=.15;eb(e,e.spin*.9,210,e.dmg*.45,1.6,'대장의 회전',{col:'#ff8a3c',c:'255,140,60'});}
   if(end){e.act=null;e.stun=1.1;e.stLim=e.hp-e.maxHp*.07;addText(e.x,e.y-140,'어지러워…','#5ce1ff',1);}
  }
  else if(a==='heal'){
   if(Math.random()<dt*26)parts.push({x:e.x+rnd(-30,30),y:e.y+8,z:0,vx:0,vy:0,vz:130,life:.6,max:.6,col:'#7dff9a',size:4});
   if(e.hDmg-e.hp>e.maxHp*.06){e.act=null;e.stun=1.7;e.stLim=e.hp-e.maxHp*.1;addText(e.x,e.y-140,'회복 끊기 성공!','#5ce1ff',1);sfx('stun');hs(.08);}
   else if(end){e.hp=Math.min(e.maxHp*.65,e.hp+e.maxHp*.18);sfx('heal',{p:.7});addText(e.x,e.y-140,'회복했다','#7dff9a',1);done(.8);}
  }
  else if(a==='down'){
   if(!enemies.some(o=>o.type==='orb'&&!o.dead)){e.inv=0;e.last=true;kill(e,0,0);}
   else if(end){for(const o of enemies)if(o.type==='orb'){o.dead=true;puff(o.x,o.y,5,70,'#b98cff',8);}e.act=null;e.inv=0;e.hp=e.maxHp*.33;e.ph=3;e.cd=.6;say('대장이 부활했다!',2);sfx('roar',{p:1.1});shake=12;}
  }
  return true;
 }
 if(e.cd<=0&&e.see){
  if(!e.healed&&f<.48){e.healed=1;start(e,'heal',3.4);e.hDmg=e.hp;say('고기를 먹는다 — 때려서 끊어라!',2);sfx('grunt',{p:.8});return true;}
  const o=[];if(d<130)o.push('slam','slam');if(d>110)o.push('aim','aim','rocks');if(d>150)o.push('leapUp');if(ph>1)o.push('leapUp','rocks');if(ph===3)o.push('spin','spin');if(floorN>=15&&d>140&&d<360)o.push('hookUp','hookUp');if(floorN>=20)o.push('mines');if(meta.re>1&&d>70)o.push('hell','hell');
  let k=pick(o)||'aim';if(k===e.prev)k=pick(o);e.prev=k;e.n=0;
  if(k==='slam')start(e,'slam',ph===3?.55:.75);
  else if(k==='aim'){e.chain=ph-1;start(e,'aim',.75);sfx('warn',{w:.1});}
  else if(k==='leapUp'){e.chain=ph===3?1:0;start(e,'leapUp',.45);}
  else if(k==='hookUp'){start(e,'hookUp',.8);sfx('warn',{p:.7});}
  else if(k==='hell'){start(e,'hell',3.4);sfx('roar',{p:1.2,v:.7});}
  else if(k==='mines'){start(e,'mines',1.1);sfx('rel1',{p:.6});}
  else if(k==='rocks')start(e,'rocks',.26*(ph+2)+.1);
  else start(e,'spin',2.6);
  sfx('grunt',{x:e.x,y:e.y,p:rnd(.95,1.2)});return true;
 }
 return false;
}
function summon(e,n){for(let i=0;i<n*3&&n>0;i++){const a=rnd(0,TAU),q=rnd(60,130),x=e.x+Math.cos(a)*q,y=e.y+Math.sin(a)*q;if(blocked(x,y,12))continue;spawnEnemy(floorN>5&&Math.random()<.35?'bomber':Math.random()<.5?'grunt':'runner',x,y,false);const s=enemies[enemies.length-1];s.awake=true;s.gw=.25;s.hop=.3;puff(x,y,6,70,'#8d93a8',8);n--;}}
/* boss refuses to die once: true means it is not dead yet */
function secondLife(e){
 if(e.type!=='chief'||floorN<10||e.revived)return false;
 e.revived=1;e.hp=1;e.stun=0;e.z=0;e.burn=0;start(e,'down',7);e.inv=99;e.moving=false;shake=12;hs(.12);sfx('stun');say('쓰러졌다 — 영혼 구슬 3개를 부숴야 끝난다!',3);
 let n=0;for(let i=0;i<60&&n<3;i++){const a=rnd(0,TAU),q=rnd(90,230),x=e.x+Math.cos(a)*q,y=e.y+Math.sin(a)*q;if(blocked(x,y,14)||!los(e.x,e.y,x,y))continue;spawnEnemy('orb',x,y,false);const o=enemies[enemies.length-1];o.awake=true;o.hp=o.maxHp=e.maxHp*.035;n++;light(x,y-16,120,'185,140,255',.4);}
 return true;
}
function stepThreats(dt){
 const p=P;
 for(const l of lobs){l.t+=dt;if(l.t>=l.dur&&l.gr){l.done=true;explode(l.x,l.y,l.r/P.area,42*hpK(floorN)/P.dmgMul,{self:l.dmg,src:l.src,bar:1});continue;}if(l.t>=l.dur){l.done=true;if(l.rad)lobBurst(l);shake=Math.max(shake,5);sfx('slam',{x:l.x,y:l.y,v:.45,p:1.45,gap:.05});puff(l.x,l.y,6,120,'#8d93a8',8);burst(l.x,l.y,'#8a90a4',7,170,.4,4);if(hyp(p.x-l.x,p.y-l.y)<l.r+2)hurt(l.dmg,Math.atan2(p.y-l.y,p.x-l.x),l.src);}}
 for(const a of axes){
  if(!a.fly)continue;a.rot+=dt*22;const st=430*dt,n=Math.ceil(st/10);
  for(let i=0;i<n&&a.fly;i++){const nx=a.x+Math.cos(a.a)*st/n,ny=a.y+Math.sin(a.a)*st/n;a.d+=st/n;if(isWall(nx,ny)||a.d>370){a.fly=false;if(a.orphan){a.done=true;puff(a.x,a.y,4,50,'#8d93a8',6);break;}a.flow=bfs(Math.floor(a.x/T),Math.floor(a.y/T));sfx('bounce',{x:a.x,y:a.y,p:.8});spark(a.x,a.y,a.a+Math.PI,.9,5,220);}else{a.x=nx;a.y=ny;}}
  if(a.fly&&!a.hit&&hyp(p.x-a.x,p.y-a.y)<17&&p.inv<=0){a.hit=true;hurt(a.dmg,a.a,'도끼병의 도끼');}
 }
 for(const b of booms){b.t-=dt;if(b.t<=0&&!b.done){b.done=true;explode(b.x,b.y,b.r,b.d,{self:b.self,src:b.src});}}
 for(const A of[lobs,axes,booms])for(let i=A.length;i--;)if(A[i].done)A.splice(i,1);
}
function drawMarks(){
 drawHome();drawSpots();drawBladeAim();
 for(const l of lobs){const k=l.t/l.dur;ctx.fillStyle='rgba(255,60,40,.16)';ell(l.x,l.y,l.r,l.r);ctx.fill();ctx.fillStyle='rgba(255,80,50,.28)';ell(l.x,l.y,l.r*k,l.r*k);ctx.fill();ctx.strokeStyle='#ff6a4a';ctx.lineWidth=2;ell(l.x,l.y,l.r,l.r);ctx.stroke();}
 for(const a of axes)if(!a.fly){ctx.save();ctx.translate(a.x,a.y);ctx.rotate(2.2);ctx.scale(PX,PX);const w=item('axe');ctx.drawImage(w,-w.ox-6,-w.oy);ctx.restore();ctx.strokeStyle='rgba(255,207,74,.7)';ctx.lineWidth=2;ell(a.x,a.y,15+Math.sin(time*6)*2,8);ctx.stroke();}
 if(P.aimG&&state==='play')drawAimG();
}
function drawAir(){
 for(const l of lobs){const k=l.t/l.dur,x=l.sx+(l.x-l.sx)*k,y=l.sy+(l.y-l.sy)*k-Math.sin(k*Math.PI)*120-14*(1-k);blit(ctx,item(l.gr?'egren':'rock'),x,y,1.15,1.15,l.t*(l.gr?13:7));}
 for(const a of axes)if(a.fly){ctx.save();ctx.translate(a.x,a.y-18);ctx.rotate(a.rot);ctx.scale(PX,PX);const w=item('axe');ctx.drawImage(w,-w.ox-6,-w.oy);ctx.restore();}
}

/* a shield soaks some fire, then breaks and leaves its owner open */
function guard(e,d,a){
 e.gp=(e.gp===undefined?e.maxHp*1.1:e.gp)-d;if(e.gp>0||e.bare)return;
 e.bare=true;start(e,'rest',1);addText(e.x,e.y-64,'방패 파괴!','#5ce1ff',1);sfx('stun',{x:e.x,y:e.y,v:.7,p:1.3});hs(.05);
 limbs.push({tmp:1,art:item('shield'),x:e.x,y:e.y,z:18,vx:Math.cos(a)*180,vy:Math.sin(a)*180,vz:220,rot:0,vr:12,face:1,sx:PX,fade:.6});
}

/* ---------- grenade: hold to aim, the preview runs the same physics as the throw ---------- */
function gThrow(){const g=ground(),dx=g.x-P.x,dy=g.y-P.y,d=hyp(dx,dy)||1,v=Math.min(d,340)*1.5;return{x:P.x,y:P.y,z:16,vx:dx/d*v,vy:dy/d*v,vz:170,fuse:1.5,spin:0};}
function gStep(g,dt,fx2){
 g.fuse-=dt;g.vz-=650*dt;g.z+=g.vz*dt;
 if(g.z<=0){g.z=0;if(g.vz<-70){g.vz*=-.42;g.vx*=.72;g.vy*=.72;if(fx2)fx2(1);else g.land=g.land||[g.x,g.y];}else g.vz=0;const f=Math.pow(.03,dt);g.vx*=f;g.vy*=f;}
 const nx=g.x+g.vx*dt,ny=g.y+g.vy*dt;if(isWall(nx,g.y)){g.vx*=-.6;if(fx2)fx2(2);}else g.x=nx;if(isWall(g.x,ny)){g.vy*=-.6;if(fx2)fx2(2);}else g.y=ny;
}
function drawAimG(){
 const g=gThrow(),pts=[];for(let i=0;i<90;i++){gStep(g,1/60);if(i%3===0)pts.push([g.x,g.y-g.z-5,g.z]);}
 const R=100*P.area,near=hyp(g.x-P.x,g.y-P.y)<R;
 ctx.fillStyle=near?'rgba(255,60,50,.2)':'rgba(255,190,80,.13)';ctx.beginPath();ctx.arc(g.x,g.y,R,0,TAU);ctx.fill();ctx.strokeStyle=near?'#ff5a4a':'#ffc65a';ctx.lineWidth=2;ctx.setLineDash([7,6]);ctx.stroke();ctx.setLineDash([]);
 pts.forEach((q,i)=>{ctx.globalAlpha=1-i/pts.length*.5;ctx.fillStyle=q[2]>1?'#fff':'#ffc65a';ctx.beginPath();ctx.arc(q[0],q[1],q[2]>1?2.6:2,0,TAU);ctx.fill();});ctx.globalAlpha=1;
 if(g.land){ctx.strokeStyle='#fff';ctx.lineWidth=2;ell(g.land[0],g.land[1],9,5);ctx.stroke();}
 if(near){ctx.fillStyle='#ff8a7a';ctx.font='bold 14px sans-serif';ctx.textAlign='center';ctx.fillText('나도 맞는 거리',g.x,g.y-R-8);}
}

/* ---------- drawing ---------- */
function rr(x,y,w,h,r){ctx.beginPath();ctx.roundRect(x,y,w,h,r);}
function ell(x,y,rx,ry){ctx.beginPath();ctx.ellipse(x,y,Math.max(.1,rx),Math.max(.1,ry),0,0,TAU);}
/* ---------- pixel art: every sprite is painted once on a tiny grid, then cached ---------- */
const PX=2,artC={};
const hex=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];
const tone=(h,k)=>{const c=hex(h);return k>0?c.map((v,i)=>Math.min(255,v+(255-v)*.28+(i===0?10:0))):k<0?c.map((v,i)=>v*(i===2?.72:.6)):c;};
function paint(w,h,ox,oy,fn,line){
 const G=new Array(w*h).fill(null),put=(x,y,c)=>{if(x>=0&&y>=0&&x<w&&y<h)G[y*w+x]=c;};
 const g={
  ell(cx,cy,rx,ry,c,clip){const t=[tone(c,-1),tone(c,0),tone(c,1)];for(let y=Math.floor(oy+cy-ry)-1;y<=oy+cy+ry+1;y++)for(let x=Math.floor(ox+cx-rx)-1;x<=ox+cx+rx+1;x++){const nx=(x+.5-ox-cx)/rx,ny=(y+.5-oy-cy)/ry;if(nx*nx+ny*ny>1||clip&&!clip(nx,ny))continue;const l=-nx*.5-ny*.8;put(x,y,l>.42?t[2]:l<-.38?t[0]:t[1]);}},
  box(x,y,bw,bh,c,flat){const t=[tone(c,-1),tone(c,0),tone(c,1)],x0=Math.round(ox+x),y0=Math.round(oy+y),W2=Math.max(1,Math.round(bw)),H2=Math.max(1,Math.round(bh));for(let j=0;j<H2;j++)for(let i=0;i<W2;i++)put(x0+i,y0+j,flat||H2<3&&W2<3?t[1]:j===0?t[2]:j===H2-1||i===W2-1?t[0]:t[1]);}
 };
 fn(g);
 const cv2=document.createElement('canvas');cv2.width=w;cv2.height=h;const q=cv2.getContext('2d');
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  let c=G[y*w+x];
  if(!c&&line!==0&&((x&&G[y*w+x-1])||(x<w-1&&G[y*w+x+1])||(y&&G[y*w+x-w])||(y<h-1&&G[y*w+x+w])))c=[22,16,24];
  if(c){q.fillStyle=`rgb(${c[0]|0},${c[1]|0},${c[2]|0})`;q.fillRect(x,y,1,1);}
 }
 cv2.ox=ox;cv2.oy=oy;return cv2;
}
const LOOK={
 player:{K:1,skin:'#f2bd8d',hair:'#7a4424',top:'#3f6fc4',vest:'#5b6377',leg:'#39415c',scarf:'#e8483a'},
 grunt:{K:1,gob:1,skin:'#79b53c',top:'#8a5a34',leg:'#5c4630',hat:'helm',hc:'#a9b3c4',w:'club'},
 runner:{K:.92,skin:'#f0b58a',hair:'#f0b52e',top:'#c8382f',leg:'#4d3a44',hat:'band',hc:'#d9372c',w:'dagger'},
 gunner:{K:1,gob:1,skin:'#5fa06a',top:'#6b4aa8',leg:'#3a3058',hat:'hood',hc:'#7a54c0'},
 brute:{K:1.55,gob:1,tusk:1,skin:'#c9604a',top:'#5d4a42',leg:'#463a3c',hat:'mohawk',hc:'#2e2430',w:'maul'},
 axer:{K:1.05,skin:'#f0b58a',beard:'#d9822e',top:'#3f6a7a',leg:'#4a3a35',hat:'helm',hc:'#8d95a8',w:'axe'},
 spray:{K:1,gob:1,skin:'#5fa06a',top:'#8a3b2e',leg:'#3d3238',hat:'helm',hc:'#d1553a'},
 bomber:{K:1,gob:1,skin:'#c2b344',top:'#3b3646',leg:'#4a3a35',hat:'band',hc:'#ff5a2a'},
 shotter:{K:1.1,skin:'#e8a884',hair:'#8f3d22',beard:'#8f3d22',top:'#a8803a',leg:'#4d3f30'},
 shield:{K:1.1,gob:1,skin:'#79b53c',top:'#3f5f95',leg:'#39415c',hat:'helm',hc:'#5b8fd4',w:'club'},
 sniper:{K:1,skin:'#dba27c',top:'#4a6b3a',leg:'#39452f',hat:'hood',hc:'#47683a'},
 flamer:{K:1.15,gob:1,skin:'#a87a3c',top:'#c0522a',leg:'#4a2f28',hat:'helm',hc:'#e0962e'},
 cmd:{K:1.1,skin:'#dba27c',beard:'#4a3428',top:'#3f5236',leg:'#33402c',deco(g,y,hy,back){const K=1.1;g.ell(-.6*K,hy-3.6*K,7*K,3.6*K,'#b8302c',(x,z)=>z<.35);g.ell(-5.4*K,hy-3*K,2.6*K,2.2*K,'#b8302c');if(!back)g.box(1.6*K,hy-5*K,2,2,'#ffd54f',1);for(const q of[-1,1])g.box(q*5.4*K-1.5,y-12*K,4,2,'#ffd54f');if(!back)for(const q of[0,2.4])g.box(q*K,y-9.6*K,1.6,2,q?'#5aa0ff':'#ff5a4a',1);}},
 rambo:{K:1.15,skin:'#c98a5e',hair:'#241c20',top:'#c98a5e',leg:'#3a4630',hat:'band',hc:'#2f6fd0',deco(g,y,hy,back){for(const q of[-1,1])for(let i=0;i<6;i++)g.box(q*(-4.6+i*1.7),y-13+i*1.3,2,2,i%2?'#f2c94c':'#8a5a2c',1);for(const x of[-5,2.6])g.ell(x,y-5,1.7,2,'#5f9a55');if(!back)g.box(1.4,hy+5,4.6,1.4,'#7a5a48',1);}},
 hook:{K:1.15,skin:'#e0ae86',top:'#4a5a78',leg:'#2e3648',beard:'#c9a24a',hat:'helm',hc:'#5a6a88',w:'hookw',deco(g,y,hy,back){for(let i=0;i<5;i++)g.box(-5+i*2.2,y-12+i*1.7,2,2,i%2?'#dfe6f4':'#8d97b2',1);}},
 miner:{K:1.05,skin:'#d9a57c',top:'#8a7a3a',leg:'#4a4430',hat:'helm',hc:'#ffb82e',deco(g,y,hy,back){if(back){g.box(-5,y-14,10,10,'#4a4f38');for(const x of[-3,1.4])g.ell(x+.8,y-9,2.2,2.2,'#d8433a');}else for(const x of[-4,2])g.ell(x+1,y-6,2.2,1.8,'#d8433a');}},
 turret:{K:1,skin:'#6b7490',top:'#59617a',leg:'#3f465c'},
 twin:{K:1.25,skin:'#e0a884',hair:'#e8e2d0',top:'#5a3a6a',vest:'#2b2438',leg:'#2a2436',scarf:'#ff9a3c'},
 mortar:{K:1.45,skin:'#b87a56',beard:'#5a2a20',top:'#6b5a34',leg:'#40382a',hat:'helm',hc:'#8a7a4a'},
 laser:{K:1,skin:'#6b7490',top:'#59617a',leg:'#3f465c'},
 medic:{K:1,skin:'#e6b48e',top:'#e6e9f2',leg:'#7a8096',hat:'helm',hc:'#f2f4fa',deco(g,y,hy,back){g.box(-1,hy-5,3,1,'#d8333a',1);g.box(0,hy-6,1,3,'#d8333a',1);if(back){g.box(-5,y-13,10,9,'#c9cedd');g.box(-1,y-12,2,7,'#d8333a',1);g.box(-3,y-9,6,2,'#d8333a',1);}else{g.box(-1,y-10,2,5,'#d8333a',1);g.box(-2.5,y-8.5,5,2,'#d8333a',1);}}},
 ally:{K:.95,skin:'#f5c9a0',hair:'#c8543a',top:'#e8a0b8',leg:'#6a5a8a'},
 trader:{K:1,skin:'#e0a67e',beard:'#8d8578',top:'#7a5a2e',leg:'#4a3a2e',hat:'hood',hc:'#a87a3c'},
 thief:{K:.95,gob:1,skin:'#e0b32e',top:'#6b3aa8',leg:'#3a3058',hat:'band',hc:'#3fd0a0'},
 warden:{K:2.2,gob:1,tusk:1,skin:'#8a6ab8',top:'#33405f',leg:'#2a3048',hat:'horn',hc:'#7fd0e0',w:'maul'},
 chief:{K:2.7,gob:1,tusk:1,skin:'#6d9a35',top:'#8f2f2f',leg:'#4a3328',hat:'horn',hc:'#c7a14a',w:'maul',beard:'#4b2f22'}
};
function drawHat(g,L,K,hy,elite,back){
 const c=elite?'#f2b932':L.hc,R=6.3*K,t=L.hat;
 if(t==='helm'||elite&&t!=='horn'&&t!=='hood'){g.ell(0,hy-.8*K,R*1.08,5.9*K,c,(x,y)=>y<-.2);g.box(-R*1.1,hy-2.7*K,R*2.2,1.6*K,c);g.ell(0,hy-6.6*K,1.3*K,1.6*K,elite?'#e8483a':'#8b95a8');}
 else if(t==='band'){g.box(-R*1.02,hy-3.2*K,R*2.04,2*K,c);g.box(-R*1.02-3*K,hy-2.6*K,3*K,1.4*K,c);g.box(-R*1.02-3.4*K,hy-1*K,2*K,1.4*K,c);}
 else if(t==='hood'){g.ell(-.4*K,hy-.6*K,R*1.22,6.9*K,c,back?null:(x,y)=>y<-.3||x<-.42);g.ell(-5*K,hy-6*K,2.4*K,2*K,c);if(elite)g.box(-R*.6,hy-5*K,R*1.6,1.4*K,'#ffe58a');}
 else if(t==='mohawk'){for(let i=-2;i<3;i++)g.ell(i*1.9*K,hy-(6.6-Math.abs(i)*.7)*K,1.4*K,2.6*K,c);}
 else if(t==='horn'){g.ell(0,hy-.8*K,R*1.1,6.2*K,c,(x,y)=>y<-.2);g.box(-R*1.14,hy-1.8*K,R*2.28,2*K,'#8a6a2c');for(const s of[-1,1]){g.ell(s*7*K,hy-5*K,2.2*K,2*K,'#efe3c6');g.ell(s*8.4*K,hy-7.4*K,1.5*K,2.4*K,'#efe3c6');g.ell(s*8.6*K,hy-9.6*K,.8*K,1.5*K,'#fff7e2');}g.ell(0,hy-5.4*K,1.6*K,1.6*K,'#e8483a');}
}
/* frame 0-3 walk, 4-5 idle, 6 corpse */
function body(type,f,back,elite,flash){
 const key=type+f+(back?'b':'')+(elite?'e':'')+(flash?'w':'');if(artC[key])return artC[key];
 if(flash){const s=body(type,f,back,elite,0),c=document.createElement('canvas');c.width=s.width;c.height=s.height;const q=c.getContext('2d');q.drawImage(s,0,0);q.globalCompositeOperation='source-in';q.fillStyle='#fff';q.fillRect(0,0,c.width,c.height);c.ox=s.ox;c.oy=s.oy;return artC[key]=c;}
 const L=LOOK[type],K=L.K*(elite?1.15:1),w=Math.ceil(30*K),h=Math.ceil(32*K);
 const legs=[[2.2,0,-2.2,0,0],[.4,-1.6,-.2,0,-1],[-2.2,0,2.2,0,0],[0,0,.4,-1.6,-1],[0,0,0,0,0],[0,0,0,0,1],[1,-1,-2,0,0]][f],b=legs[4]*(f===5?.9:1);
 return artC[key]=paint(w,h,Math.floor(w/2),h-2,g=>{
  g.box((-3.8+legs[0])*K,(-5.5+legs[1])*K,3*K,5.5*K,L.leg);g.box((.8+legs[2])*K,(-5.5+legs[3])*K,3*K,5.5*K,L.leg);
  g.box((-3.8+legs[0])*K,(-1.8+legs[1])*K,3.8*K,1.8*K,'#33272a');g.box((.8+legs[2])*K,(-1.8+legs[3])*K,3.8*K,1.8*K,'#33272a');
  const y=b*K;
  g.ell(0,y-8*K,(L.tusk?6.2:4.9)*K,4.9*K,L.top);
  if(L.vest){g.box(-3.6*K,y-11*K,7.4*K,5.6*K,L.vest);if(!back){g.box(-2.4*K,y-8*K,2*K,2*K,'#3a4254');g.box(1*K,y-8*K,2*K,2*K,'#3a4254');}else g.box(-3*K,y-11.4*K,6*K,6*K,'#8a6a3c');}
  g.box(-4.6*K,y-5.4*K,9.2*K,1.5*K,'#3a2a22');if(!back)g.box(-.6*K,y-5.4*K,1.8*K,1.5*K,'#e0b84a');
  if(L.hat==='horn'||elite)for(const s of[-1,1])g.ell(s*5.2*K,y-11*K,2.7*K,2.2*K,elite?'#f2b932':'#a98a45');
  const hy=y-17*K;
  if(L.scarf){g.ell(0,y-11.6*K,4.8*K,1.9*K,L.scarf);}
  if(L.gob)for(const s of[-1,1]){g.ell(s*7.2*K,hy+.4*K,3.3*K,1.7*K,L.skin);g.ell(s*9.4*K,hy-.6*K,1.4*K,1*K,L.skin);}
  g.ell(0,hy,6.3*K,5.8*K,L.skin);
  if(back){if(L.hair)g.ell(0,hy-.4*K,6.7*K,6*K,L.hair);}
  else{
   const ex=[.2,3.7],E=Math.max(1,Math.round(1.1*K)),dead=f===6;
   for(const x of ex){
    if(dead){g.box(x*K,hy+.2*K,2*K,1,'#1b1220',1);continue;}
    if(L.gob){g.box(x*K,hy-1.2*K,2.2*K,2.4*K,'#ffe45c',1);g.box((x+1.1)*K,hy-.6*K,E,1.6*K,'#1b1220',1);}
    else{g.box(x*K+K*.4,hy-1.2*K,E+.4,2.8*K,'#2a1a26',1);g.box(x*K+K*.4,hy-1.2*K,1,1,'#ffffff',1);}
   }
   if(L.gob){g.box(-.4*K,hy-2.4*K,2.6*K,.9*K,L.hat==='horn'?'#3a2a1c':'#2f4a1c',1);g.box(3.8*K,hy-2.4*K,2.2*K,.9*K,L.hat==='horn'?'#3a2a1c':'#2f4a1c',1);}
   if(L.beard){g.ell(2*K,hy+4.4*K,4.6*K,2.8*K,L.beard);}
   g.box(1*K,hy+(L.beard?2.6:3)*K,3.8*K,Math.max(1,.8*K),'#4a1f22',1);
   if(L.gob){g.box(1.2*K,hy+2.6*K,1*K,1.3*K,'#fff6dc',1);g.box(4*K,hy+2.6*K,1*K,1.3*K,'#fff6dc',1);}
   if(L.tusk){g.box(.6*K,hy+1.2*K,1.2*K,2.4*K,'#fff6dc',1);g.box(4.8*K,hy+1.2*K,1.2*K,2.4*K,'#fff6dc',1);}
   if(L.hair){g.ell(-.6*K,hy-2.4*K,6.8*K,4.6*K,L.hair,(x,y)=>y<.25||x<-.55);g.ell(-5*K,hy+.2*K,2*K,3*K,L.hair);g.ell(3.6*K,hy-4.6*K,3*K,1.8*K,L.hair);g.ell(-2*K,hy-6.4*K,2.6*K,1.8*K,L.hair);}
  }
  if(L.hat)drawHat(g,L,K,hy,elite,back);if(L.deco)L.deco(g,y,hy,back);
 });
}
function item(id){
 if(artC[id])return artC[id];
 const A={
  club:g=>{g.box(0,-1,8,2,'#8a5a34');g.ell(10,0,4,3,'#a06a3c');g.box(9,-4,1,2,'#d9dfec',1);g.box(12,2,1,2,'#d9dfec',1);},
  dagger:g=>{g.box(0,-1,3,2,'#6b4226');g.box(3,-2,1,4,'#e0b84a');g.box(4,-1,8,2,'#dfe8f7');},
  maul:g=>{g.box(-2,-1,16,3,'#7a5030');g.box(12,-6,9,12,'#8d95a8');g.box(13,-7,2,14,'#626a7d');},
  blade:g=>{g.box(-3,-1,4,2,'#6b4226');g.box(1,-3,2,6,'#e0b84a');g.box(3,-1.5,17,3,'#e6efff');g.box(19,-1,2,2,'#ffffff',1);},
  axe:g=>{g.box(-2,-1,13,2,'#8a5a34');g.ell(11,-2,3,4.5,'#aab4c8');g.box(12,-5,2,8,'#e6eefc');},
  rock:g=>{g.ell(0,0,5.5,5,'#8a90a4');g.box(-2,-1,2,1,'#5e6478',1);g.box(2,2,2,1,'#5e6478',1);},
  bomb:g=>{g.ell(0,0,5,5,'#3a3f52');g.box(-1,-7,2,2,'#8a6a3c');g.box(1,-9,2,2,'#ffb02e',1);},
  shield:g=>{g.ell(4,0,4.2,8.5,'#4f7fc0');g.box(3,-7,2,14,'#c9d3e8');g.ell(4,0,2,2,'#f2c94c');},
  orb:g=>{g.ell(4,0,7,7,'#a56bff');g.ell(2,-2,2.4,2.4,'#f0dcff');},
  flgun:g=>{g.box(-4,-3,8,6,'#c0522a');g.box(4,-1,9,2,'#4a4f60');g.box(13,-2,3,4,'#e0962e');g.box(0,3,2,2,'#5a3a2a');},
  bat:g=>{g.box(-3,-1,7,2,'#5a3a2a');g.box(4,-1,5,2,'#b57a45');g.ell(14,0,7,2.8,'#c98a50');},
  ore:g=>{g.ell(0,1,7,5.5,'#6a7086');g.box(-4,-2,3,3,'#7fe0ff',1);g.box(2,0,3,3,'#7fe0ff',1);g.box(-1,-4,2,2,'#c8f6ff',1);},
  parcel:g=>{g.box(-6,-5,13,11,'#b57a45');g.box(-1,-5,3,11,'#e8483a');g.box(-6,-1,13,2,'#e8483a');},
  beacon:g=>{g.box(1,-2,6,11,'#5b6377');g.box(-1,7,10,3,'#3a4052');g.ell(4,-5,4,4,'#5ce1ff');},
  totem:g=>{g.box(0,-7,9,16,'#6a5a7a');g.box(1,-5,3,2,'#ff5a6a',1);g.box(5,-5,3,2,'#ff5a6a',1);g.box(2,0,5,2,'#1b1220',1);},
  altar:g=>{g.box(-3,0,15,6,'#5a4478');g.box(-1,-3,11,3,'#7a5fa8');g.ell(4,-5,3,3,'#c04aff');},
  logs:g=>{g.box(-2,0,13,3,'#7a4a2a');g.box(0,-2,9,3,'#94603a');},
  anvil:g=>{g.box(-3,-4,14,4,'#8d95a8');g.box(1,0,6,3,'#626a7d');g.box(-1,3,10,3,'#4a5164');},
  shove:g=>{g.box(-4,-1,6,4,'#94603a');g.box(2,-2,8,4,'#8f99b0');g.box(4,2,2,4,'#c98a2e');g.box(10,-1,4,2,'#3a4052');for(const q of[-5,0,5])g.box(16,q-.5,4,1,'#ffe27a',1);},
  hookw:g=>{g.box(0,-1,9,2,'#8d97b2');g.box(9,-4,2,5,'#dfe6f4');g.box(7,-5,3,2,'#dfe6f4');},
  egren:g=>{g.ell(0,0,3.4,3.6,'#5f7a45');g.box(-1,-5,3,2,'#d9dfec');g.box(-2,-1,1,2,'#a5c48a',1);},
  gib:g=>{g.ell(0,0,3,2.2,'#6a1a22');}
 }[id];
 return artC[id]=paint(28,20,5,10,A);
}
function handArt(col){const k='h'+col;return artC[k]||(artC[k]=paint(7,7,3,3,g=>g.ell(.5,.5,1.9,1.9,col)));}
function gunArt(id,lv,sp){
 const l=k=>lv&&lv[k]||0,k=['g',id,sp||'',Math.min(4,Math.floor(l('mag')/6)),l('scope')||l('scopeC')?1:0,l('stock')?1:0,l('pierce')>9?1:0,l('tube')>9?1:0].join();
 if(artC[k])return artC[k];
 const M='#8f99b0',D='#3a4052',B='#94603a';
 return artC[k]=paint(34,18,8,8,g=>{
  const mg=Math.min(4,Math.floor(l('mag')/6));
  if(id==='pistol'){g.box(0,-2,8,3,M);g.box(0,1,2,3,B);g.box(3,1,1,1,D);if(mg)g.box(0,4,2,mg>2?2:1,D);}
  if(id==='smg'){g.box(-5,-1,5,l('stock')?3:1,D);g.box(0,-2,9,4,M);g.box(9,-1,3,2,D);g.box(1,2,2,2,B);if(sp)g.ell(6,4,3,3,'#e0a83a');else g.box(5,2,2,3+mg,D);}
  if(id==='flame'){g.box(-6,-1,6,4,B);g.ell(1,3,4.2,3.6,'#c0522a');g.box(0,-2,10,4,M);g.box(10,-1,7,2,D);g.box(16,-2,3,4,sp==='blue'?'#6fb4ff':'#ff9a3c');if(mg>1)g.ell(6,4,3,2.6,'#c0522a');}
  if(id==='rifle'){g.box(-6,-1,6,l('stock')?4:3,B);g.box(0,-2,9,4,M);g.box(9,-1,7,2,D);g.box(9,-2,4,3,B);g.box(1,2,2,2,B);g.box(5,2,2,3+mg,'#c98a2e');if(sp)g.box(9,1,5,2,'#6f9150');}
  if(id==='shotgun'){g.box(-6,-1,6,4,B);g.box(0,-2,sp==='auto'?12:14,2,M);g.box(0,0,13,2,D);g.box(6,0,5,3,B);if(sp==='dragon')g.box(13,-3,2,5,'#ff7a2a');if(sp==='auto')g.ell(4,4,3,2.6,D);}
  if(id==='sniper'){g.box(-7,-1,7,4,'#5f7a45');g.box(0,-2,9,4,'#5f7a45');g.box(9,-1,13,2,D);g.box(21,-2,2,4,M);g.box(1,2,2,2,B);g.box(1,-5,8,2,D);g.box(8,-5,1,2,'#6fe0ff',1);if(sp)g.box(5,2,3,3,'#ff7a2a');}
  if(id==='rocket'){g.box(-7,-3,22,6,'#6f9150');g.box(-8,-4,3,8,'#4c6838');g.box(13,-4,3,8,'#4c6838');g.box(1,3,2,3,B);g.box(4,-6,3,3,D);if(l('tube')>2)g.box(-5,-6,17,3,'#5d7d42');g.box(16,-2,2,4,sp==='thermo'?'#ffcf4a':'#ff5a3a');}
  if(l('scope')||l('scopeC')){if(id!=='sniper'){g.box(3,-5,5,2,D);g.box(7,-5,1,2,'#6fe0ff',1);}}
  if(l('pierce')>2)g.box(id==='pistol'?8:id==='sniper'?23:12,-2,2,3,'#d9dfec');
 });
}
function hatArt(type,elite){
 const L=LOOK[type],k='hat'+type+(elite?1:0);if(!L.hat||L.hat==='mohawk')return null;if(artC[k])return artC[k];
 const K=L.K*(elite?1.15:1),w=Math.ceil(26*K),h=Math.ceil(18*K);return artC[k]=paint(w,h,Math.floor(w/2),Math.floor(h*.7),g=>drawHat(g,L,K,2*K,elite,1));
}
function blit(c,a,x,y,sx,sy,rot){c.save();c.translate(x,y);if(rot)c.rotate(rot);c.scale(sx*PX,(sy===undefined?1:sy)*PX);c.imageSmoothingEnabled=false;c.drawImage(a,-a.ox,-a.oy);c.restore();}
/* floor and wall tiles */
let tileKey=-1,TILE=null;
function tiles(){
 const k=Math.floor((floorN-1)/10)%PAL.length;if(k===tileKey)return TILE;tileKey=k;
 const c=PAL[k],mix=(a,b,t)=>{const p=hex(a),q=hex(b);return`rgb(${p.map((v,i)=>v+(q[i]-v)*t|0)})`;};
 const mk=(h,fn)=>{const v=document.createElement('canvas');v.width=16;v.height=h;fn(v.getContext('2d'));return v;};
 const noise=(q,h,base,n)=>{q.fillStyle=base;q.fillRect(0,0,16,h);for(let i=0;i<n;i++){q.fillStyle=Math.random()<.5?'rgba(0,0,0,.1)':'rgba(255,255,255,.055)';q.fillRect(ri(0,15),ri(0,h-1),ri(1,3),1);}};
 TILE={floor:[],top:[],face:[]};
 for(let i=0;i<10;i++)TILE.floor.push(mk(16,q=>{
  noise(q,16,i%3===0?c[1]:c[0],26);q.fillStyle='rgba(255,255,255,.07)';q.fillRect(0,0,15,1);q.fillRect(0,0,1,15);q.fillStyle=c[2];q.fillRect(0,15,16,1);q.fillRect(15,0,1,16);
  q.fillStyle=c[2];if(i===4||i===7){let x=ri(3,6),y=2;for(let j=0;j<9;j++){q.fillRect(x,y,1,1);x+=ri(0,2)-(i===7?1:0);y++;}}
  if(i===5||i===8)for(let j=0;j<4;j++){const x=ri(2,12),y=ri(3,12);q.fillStyle=c[4];q.fillRect(x,y,2,1);q.fillStyle=c[2];q.fillRect(x,y+1,2,1);}
  if(i===9){q.fillStyle=mix(c[0],'#5f8a4a',.5);for(let j=0;j<12;j++)q.fillRect(ri(1,7),ri(8,14),ri(1,2),1);}
 }));
 for(let i=0;i<4;i++)TILE.top.push(mk(16,q=>{noise(q,16,c[4],22);q.fillStyle=c[3];q.fillRect(0,15,16,1);q.fillRect(15,0,1,16);q.fillStyle='rgba(255,255,255,.1)';q.fillRect(0,0,15,1);q.fillRect(0,0,1,15);if(i>1){q.fillStyle=c[3];q.fillRect(0,7,16,1);q.fillRect(i===2?5:10,0,1,7);q.fillRect(i===2?11:4,8,1,7);}}));
 for(let i=0;i<3;i++)TILE.face.push(mk(8,q=>{noise(q,8,mix(c[6],c[3],.35),12);q.fillStyle=c[6];q.fillRect(0,3,16,1);q.fillRect(4+i*3,0,1,3);q.fillRect(12-i*2,0,1,3);q.fillRect(8-i,4,1,3);q.fillRect(0,7,16,1);q.fillStyle='rgba(255,255,255,.12)';q.fillRect(0,0,16,1);}));
 return TILE;
}
/* light sprites, drawn additively */
const GLOW={};
function glow(x,y,r,col,a){
 let g=GLOW[col];if(!g){g=GLOW[col]=document.createElement('canvas');g.width=g.height=64;const q=g.getContext('2d'),d=q.createRadialGradient(32,32,0,32,32,32);d.addColorStop(0,`rgba(${col},1)`);d.addColorStop(.35,`rgba(${col},.38)`);d.addColorStop(1,`rgba(${col},0)`);q.fillStyle=d;q.fillRect(0,0,64,64);}
 ctx.globalAlpha=clamp(a,0,1);ctx.drawImage(g,x-r,y-r,r*2,r*2);
}

function drawGun(id,x,y,a,lv,sp){if(WP[id].mel){blit(ctx,item(WP[id].art),x,y,1,1,a-.5);return;}blit(ctx,gunArt(id,lv,sp),x,y,1,Math.cos(a)<0?-1:1,a);}
const frame=(o,w)=>o?Math.floor(w/1.05)&3:4+(Math.floor(time*2.2+w)&1);
function shadow(x,y,r){ctx.fillStyle='rgba(0,0,0,.34)';ell(x,y+1,r,r*.42);ctx.fill();}
const EGUN={twin:'shotgun',mortar:'rocket',cmd:'pistol',rambo:'smg',gunner:'pistol',sniper:'sniper',spray:'smg',shotter:'shotgun'};
function drawEnemy(e){
 if(e.type==='turret'||e.type==='laser'){drawMini(e);return;}
 if(e.type==='orb'){shadow(e.x,e.y,12);const y=e.y-22+Math.sin(time*4+e.x)*4;blit(ctx,item('orb'),e.x-8,y,1.1,1.1);const w=34,f=Math.max(0,e.hp)/e.maxHp;ctx.fillStyle='#16101a';ctx.fillRect(e.x-w/2-1,y-27,w+2,6);ctx.fillStyle='#c79bff';ctx.fillRect(e.x-w/2,y-26,w*f,4);return;}
 const st=e.stun>0,a0=e.act,dn=a0==='down',face=Math.cos(e.aim)<0?-1:1,sa=Math.sin(e.aim),back=e.awake&&sa<-.6&&!st&&a0!=='heal'&&!dn,L=LOOK[e.type],K=L.K*(e.elite?1.15:1),q=e.sq||0,hop=(e.hop>0&&e.hop<.3?Math.sin(e.hop/.3*Math.PI)*12:0)+(e.z||0),k0=e.actM?1-clamp(e.actT/e.actM,0,1):0;
 if(e.cursed){const q=.5+.5*Math.sin(time*6+e.x);ctx.globalAlpha=.3+.2*q;ctx.fillStyle='#a03cff';ell(e.x,e.y,e.r*2,e.r*.95);ctx.fill();ctx.globalAlpha=1;if(e.awake&&Math.random()<.12)parts.push({x:e.x+rnd(-9,9),y:e.y,z:rnd(6,34),vx:0,vy:0,vz:55,life:.45,max:.45,col:Math.random()<.5?'#c77bff':'#7a2bd6',size:rnd(3,5)});}
 if(e.elite){ctx.strokeStyle=e.rare?'#e07bff':'#ffcf4a';ctx.lineWidth=e.rare?3:2;if(trt(e,'frost')){ctx.fillStyle='rgba(120,210,255,.13)';ell(e.x,e.y,135,135);ctx.fill();}ell(e.x,e.y,e.r*1.45+Math.sin(time*5)*2,e.r*.62);ctx.stroke();}
 const zone=(x,y,R)=>{ctx.fillStyle='rgba(255,60,40,.16)';ell(x,y,R,R);ctx.fill();ctx.fillStyle='rgba(255,70,40,.24)';ell(x,y,R*k0,R*k0);ctx.fill();ctx.strokeStyle='#ff5a3c';ctx.lineWidth=3;ell(x,y,R,R);ctx.stroke();};
 if(e.type==='cmd'&&e.awake){ctx.strokeStyle='rgba(255,190,70,.45)';ctx.lineWidth=2;ctx.setLineDash([9,8]);ell(e.x,e.y,200,200);ctx.stroke();ctx.setLineDash([]);}if(e.buf>rt){ctx.fillStyle='rgba(255,170,50,.28)';ell(e.x,e.y,e.r*1.5,e.r*.75);ctx.fill();}
 const lane=(a,len,w)=>{ctx.save();ctx.translate(e.x,e.y);ctx.rotate(a);ctx.fillStyle='rgba(255,60,40,.17)';ctx.fillRect(0,-w,len,w*2);ctx.fillStyle='rgba(255,90,50,.28)';ctx.fillRect(0,-w,len*k0,w*2);ctx.restore();};
 if(a0==='slam')zone(e.x,e.y,e.big?125:92);if(a0==='leap')zone(e.tx,e.ty,100);if(a0==='aim')lane(e.aim,520,e.r);if(a0==='crouch')lane(e.aim,e.type==='runner'?200:150,e.r*.8);if(a0==='axeUp'||a0==='hookUp')lane(e.aim,370,9);if(a0==='shotUp'||a0==='flameUp'){ctx.fillStyle='rgba(255,90,50,.2)';ctx.beginPath();ctx.moveTo(e.x,e.y);ctx.arc(e.x,e.y,a0==='shotUp'?185:130,e.aim-.38,e.aim+.38);ctx.fill();}
 if(a0==='fuse'){ctx.strokeStyle='#ff5a3c';ctx.lineWidth=2;ell(e.x,e.y,80,80);ctx.stroke();}
 if(a0==='heal'){ctx.fillStyle='rgba(110,255,150,.18)';ell(e.x,e.y,60+Math.sin(time*8)*6,30);ctx.fill();}
 if(dn){ctx.strokeStyle='rgba(185,140,255,.8)';ctx.lineWidth=2;for(const o of enemies)if(o.type==='orb'){ctx.beginPath();ctx.moveTo(e.x,e.y-20);ctx.lineTo(o.x,o.y-20);ctx.stroke();}}
 if(a0==='snipe'){let x=e.x,y=e.y;const cx=Math.cos(e.aim)*8,cy=Math.sin(e.aim)*8;for(let i=0;i<88&&!isWall(x,y);i++){x+=cx;y+=cy;}const lk=e.actT<.45;if(!lk){ctx.strokeStyle='rgba(255,50,40,.22)';ctx.lineWidth=9;ctx.beginPath();ctx.moveTo(e.x,e.y-18);ctx.lineTo(x,y-18);ctx.stroke();}if(lk){ctx.strokeStyle='rgba(255,60,40,.55)';ctx.lineWidth=13;ctx.beginPath();ctx.moveTo(e.x,e.y-18);ctx.lineTo(x,y-18);ctx.stroke();}ctx.strokeStyle=lk?'#fff':'rgba(255,70,55,.95)';ctx.lineWidth=lk?6:2.5+k0*1.5;ctx.beginPath();ctx.moveTo(e.x,e.y-18);ctx.lineTo(x,y-18);ctx.stroke();}
 ctx.globalAlpha=e.z?clamp(1-e.z/260,.35,1):1;shadow(e.x,e.y,9.5*K);ctx.globalAlpha=1;
 const wind=e.wu>0||SOFT[a0]&&a0!=='spray'&&a0!=='flame'&&a0!=='snipe'||a0==='aim'||a0==='rock'||a0==='fuse'||a0==='hookUp'||a0==='grenUp',jx=wind?Math.sin(rt*70)*1.5:0,x=Math.round(e.x+jx),y=Math.round(e.y-hop),sp=a0==='spin',fc=sp?(Math.sin(e.spin)>0?1:-1):face,blink=a0==='fuse'&&Math.floor(rt*16)%2;
 const art=body(e.type,frame(e.moving,e.walk),back,e.elite,(e.big?e.flash>.05:e.flash>0)||blink||a0==='roar'&&Math.floor(rt*12)%2);
 const cr=a0==='crouch'||a0==='leapUp'?.22*k0:0,lg=a0==='lunge'||a0==='charge'?1:0;
 if(dn){ctx.save();ctx.translate(x,y);ctx.rotate(-face*1.35);ctx.scale(face*PX,PX);ctx.drawImage(art,-art.ox,-art.oy);ctx.restore();ctx.textAlign='center';ctx.font='bold 26px sans-serif';ctx.fillStyle='#d9b8ff';ctx.fillText(Math.ceil(e.actT),x,y-70);return;}
 const gid=EGUN[e.type]||(e.type==='flamer'?'flgun':null);
 const wpn=()=>{
  if(gid){const hx=x+Math.cos(e.aim)*13,hy=y-17+sa*8;blit(ctx,gid==='flgun'?item(gid):gunArt(gid),hx,hy,1,face,e.aim);blit(ctx,handArt(L.skin),hx,hy,1);return;}
  if(e.type==='bomber'){blit(ctx,item('bomb'),x,y-54,1,1,Math.sin(e.walk)*.15);blit(ctx,handArt(L.skin),x-7,y-45,1);blit(ctx,handArt(L.skin),x+7,y-45,1);return;}
  if(!L.w||e.axe||a0==='heal')return;let a=-1+Math.sin(e.walk)*.15;if(!e.awake)a=1.2;if(e.wu>0||a0==='axeUp'||a0==='rock'||a0==='hookUp')a=-2.2;if(a0==='slam')a=-1.9;if(e.sw>0)a=1.1-3*Math.pow(clamp(e.sw/.2,0,1),2);if(st)a=1.4;if(sp)a=0;if(lg)a=.2;
  const wy=y-(a0==='slam'||a0==='axeUp'?24:14)*K;ctx.save();ctx.translate(x+fc*10*K,wy);ctx.scale(fc*PX*K*.95,PX*K*.95);ctx.rotate(a);ctx.imageSmoothingEnabled=false;const w=item(L.w);ctx.drawImage(w,-w.ox,-w.oy);ctx.restore();blit(ctx,handArt(L.skin),x+fc*10*K,wy,K,K);
 };
 if(e.type==='rambo'&&a0==='grenUp')blit(ctx,item('egren'),x-face*10,y-44-Math.sin(k0*3)*6,1.1,1.1);if(back)wpn();blit(ctx,art,x,y,fc*(1+.2*q+cr+.15*lg),1-.18*q-cr-.1*lg,st?Math.sin(time*9)*.06:lg?fc*.16:0);if(!back)wpn();
 if(e.type==='shield'&&!e.bare){const hx=x+Math.cos(e.aim)*15,hy=y-15+sa*11;ctx.save();ctx.translate(hx,hy);ctx.scale(PX*(Math.abs(Math.cos(e.aim))<.45?1.7:1.1)*face,PX*(Math.abs(Math.cos(e.aim))<.45?.85:1.05));const w=item('shield');ctx.drawImage(w,-w.ox-4,-w.oy);ctx.restore();}
 const top=y-50*K-(e.type==='bomber'?20:0);
 if(st){ctx.fillStyle='#ffe27a';for(let i=0;i<3;i++){const a=time*5+i*2.1;ctx.beginPath();ctx.arc(x+Math.cos(a)*15*K,top+Math.sin(a)*6,4,0,TAU);ctx.fill();}}
 if(a0==='heal'){const w=90,f=clamp((e.hDmg-e.hp)/(e.maxHp*.06),0,1);ctx.fillStyle='#16101a';ctx.fillRect(x-w/2-2,top-18,w+4,12);ctx.fillStyle='#5ce1ff';ctx.fillRect(x-w/2,top-16,w*f,8);ctx.fillStyle='#fff';ctx.font='bold 13px sans-serif';ctx.textAlign='center';ctx.fillText('끊기',x,top-23);}
 if(e.hp<e.maxHp&&!e.big){const w=e.r*2.4,f=Math.max(0,e.hp)/e.maxHp;e.hl=e.hl===undefined?1:Math.max(f,e.hl-.012);ctx.fillStyle='#16101a';ctx.fillRect(x-w/2-1,top-5,w+2,6);ctx.fillStyle='#fff';ctx.fillRect(x-w/2,top-4,w*e.hl,4);ctx.fillStyle=e.burn>0?'#ff8a2a':'#f2453d';ctx.fillRect(x-w/2,top-4,w*f,4);}
 if(e.rare||e.doom||e.chase||e.type==='thief'||SPC[e.type]||e.mini){ctx.font='bold 14px sans-serif';ctx.textAlign='center';ctx.lineWidth=4;ctx.lineJoin='round';ctx.strokeStyle='#16101a';const t=e.rare||e.chase||e.doom&&'저주받은 '+ET[e.type].n||(SPC[e.type]||e.mini)&&ET[e.type].n||'보물 고블린'+(e.life?' '+Math.ceil(e.life)+'초':'');ctx.strokeText(t,x,top-12);ctx.fillStyle=e.rare?'#e9a8ff':e.doom?'#c77bff':e.chase?'#ff6b5a':SPC[e.type]?'#ffa04a':'#ffcf4a';ctx.fillText(t,x,top-12);}
 if(e.wd>rt){ctx.globalAlpha=clamp((e.wd-rt)*2,0,1);ctx.strokeStyle='#16101a';ctx.lineWidth=6;ctx.lineCap='round';const X=x-3*K,Y=y-16*K;ctx.beginPath();ctx.moveTo(X-7*K,Y-7*K);ctx.lineTo(X+8*K,Y+8*K);ctx.stroke();ctx.strokeStyle='#ff5a78';ctx.lineWidth=3;ctx.stroke();ctx.globalAlpha=1;}
 if(e.ad)blit(ctx,item('shield'),x-13*K,y-20*K,.62,.62);
 if(e.im){const t=IMN[e.im.k]+' '+(e.im.v===1?'면역':'-'+e.im.v*100+'%');ctx.font='bold 12px sans-serif';ctx.textAlign='center';const w=ctx.measureText(t).width+10;ctx.fillStyle='rgba(10,12,20,.85)';rr(x-w/2,e.y+7,w,16,4);ctx.fill();ctx.fillStyle=IMC[e.im.k];ctx.fillText(t,x,e.y+19);}
 if(e.sab){const j=Math.sin(rt*9)*3;ctx.fillStyle='#16101a';ell(x,top-13+j,15,14);ctx.fill();ctx.fillStyle='#ff4a3a';ell(x,top-13+j,13,12);ctx.fill();blit(ctx,item('bomb'),x,top-11+j,.95,.95);ctx.fillStyle='#ff4a3a';ctx.beginPath();ctx.moveTo(x-7,top+j);ctx.lineTo(x+7,top+j);ctx.lineTo(x,top+8+j);ctx.fill();}
 else if(e.awake&&e.type!=='orb'){const a=aff(e,P.carry?null:TY[curId()],'gun');if(a!==1){ctx.fillStyle=a>1?'#7be07b':'#8d93a8';ctx.strokeStyle='#16101a';ctx.lineWidth=3;const u=x,v=top-(e.rare||e.doom||e.chase||e.type==='thief'||SPC[e.type]?32:8),k=a>1?-1:1;ctx.beginPath();ctx.moveTo(u-9,v-k*5);ctx.lineTo(u+9,v-k*5);ctx.lineTo(u,v+k*7);ctx.closePath();ctx.stroke();ctx.fill();}}
 if(!e.awake){ctx.fillStyle='#dfe3f2';ctx.font='bold 13px sans-serif';ctx.textAlign='center';ctx.fillText('z',x+13*K,top+8+Math.sin(time*3+e.x)*3);}
}
function drawPlayer(){
 const p=P;if(state==='dead')return;
 const id=curId(),g=p.guns[id],sw=p.swing,sa=Math.sin(p.aim),ca=Math.cos(p.aim),back=sa<-.6,q=p.sq||0,ds=p.dashT>0?1:0,x=Math.round(p.x),y=Math.round(p.y);
 shadow(x,y,10);if(p.guns.knife&&p.ban!=='mel'){const ch=clamp(1-(p.ks||0)/(p.ksM||1),0,1);ctx.lineWidth=ch>=1?2.5:2;ctx.strokeStyle='rgba(20,30,45,.55)';ell(x,y+1,17,8);ctx.stroke();ctx.strokeStyle=ch>=1?`rgba(150,225,255,${.75+.25*Math.sin(rt*6)})`:'rgba(120,150,190,.6)';ctx.beginPath();ctx.ellipse(x,y+1,17,8,0,-Math.PI/2,-Math.PI/2+TAU*ch);ctx.stroke();}if(p.frost>0){ctx.fillStyle='rgba(140,220,255,.35)';ell(x,y,15,7);ctx.fill();}ctx.globalAlpha=(p.inv>0||p.hinv>0)&&p.flash<=0&&!ds&&Math.floor(rt*14)%2?.5:1;
 const rc=p.recoil*6,ga=p.rel>0?p.aim+.6*p.face*Math.sin(clamp(1-p.rel/p.relMax,0,1)*Math.PI):p.aim-p.face*p.recoil*.16,sk=skinK(),hand=LOOK[sk].glove||LOOK[sk].skin;
 const gun=()=>{if(p.bl||p.fin){const a=p.fin?p.fin.a+.9*p.face*(1-p.fin.t/.2):Math.atan2(p.dvy,p.dvx);blit(ctx,item('blade'),x+Math.cos(a)*14,y-17+Math.sin(a)*10,1.3,1.3,a);blit(ctx,handArt(hand),x+Math.cos(a)*14,y-17+Math.sin(a)*10,1);return;}if(sw)return;const dr=o=>{const hx=x+ca*(13-rc)-sa*o,hy=y-17+sa*(9-rc*.7)+ca*o;blit(ctx,gunArt(id,g.lv,g.sp),hx,hy,1,p.face,ga);blit(ctx,handArt(hand),hx,hy,1);};if(has(g,'dual')){dr(-7*p.face);dr(7*p.face);}else dr(0);};
 if(back)gun();
 blit(ctx,body(sk,frame(p.moving,p.walk),back,0,p.flash>.12),x,y,p.face*(1+.2*q+.22*ds),1-.2*q-.16*ds,ds?p.dvx*.22:0);
 if(!back)gun();
 if(sw){
  const k=sw.t/sw.dur,a=sw.a+sw.dir*(-sw.arc/2+sw.arc*Math.min(1,k*1.25)),cy=y-18,a0=sw.a-sw.dir*sw.arc/2;
  for(const[f,al]of[[1,.28],[.86,.5]]){ctx.fillStyle=`rgba(214,234,255,${al*(1-k*.8)})`;ctx.beginPath();ctx.arc(x,cy,sw.R*f,a0,a,sw.dir<0);ctx.arc(x,cy,sw.R*(f===1?.5:.66),a,a0,sw.dir>0);ctx.fill();}
  if(sw.sh){const o=13+13*Math.sin(Math.min(1,k*1.2)*Math.PI),hx=x+Math.cos(sw.a)*o,hy=cy+Math.sin(sw.a)*o*.9;blit(ctx,gunArt(id,g.lv,g.sp),hx-Math.sin(sw.a)*10,hy+Math.cos(sw.a)*8,1,1,sw.a-1.35);blit(ctx,handArt(hand),hx,hy,1);}else{const hx=x+Math.cos(a)*14,hy=cy+Math.sin(a)*12;{const m=WP[p.melee],k=ws(p.melee).R/(m.R)*1.25;blit(ctx,item(m.art),hx,hy,k,k,a);}blit(ctx,handArt(hand),hx,hy,1);}
 }
 ctx.globalAlpha=1;if(p.carry)blit(ctx,item('ore'),x,y-62,1.1,1.1);if(p.parcel)blit(ctx,item('parcel'),x-p.face*9,y-20,.7,.7);
 if(p.rel>0){const k=1-p.rel/p.relMax;ctx.fillStyle='#16101a';ctx.fillRect(x-20,y-64,40,7);ctx.fillStyle='#ffe27a';ctx.fillRect(x-19,y-63,38*k,5);}
}
function drawWall(tx,ty){
 const x=tx*T,y=ty*T,h=(tx*31+ty*17)%97,t=TILE;
 if(!isWallT(tx,ty+1)||grid[idx(tx,ty+1)]>4)ctx.drawImage(t.face[h%3],x,y+T-WH-2,T,WH+2);
 ctx.drawImage(t.top[h%4],x,y-WH,T,T);
}
function drawBox(c){
 if(c.sh>0)c.sh-=.016;ctx.save();ctx.translate(c.sh>0?Math.sin(rt*80)*3:0,0);
 ctx.fillStyle='rgba(0,0,0,.35)';ell(c.x,c.y+3,16,5);ctx.fill();
 if(c.k==='gun'){
  ctx.fillStyle='#3b4a2c';ctx.fillRect(c.x-20,c.y-14,40,17);if(c.open){ctx.fillStyle='#4b6136';ctx.fillRect(c.x-20,c.y-30,40,7);ctx.fillStyle='#2a3620';ctx.fillRect(c.x-17,c.y-21,34,8);}else{ctx.fillStyle='#5f7a45';ctx.fillRect(c.x-20,c.y-22,40,10);}
  if(!c.open){drawGun(c.id,c.x-10,c.y-34+Math.sin(time*3)*2,0);}
 }else if(c.t==='ammo'){
  ctx.fillStyle='#0b0c12';ctx.fillRect(c.x-18,c.y-22,36,26);ctx.fillStyle=c.open?'#33462a':'#55783f';ctx.fillRect(c.x-16,c.y-20,32,22);if(c.open){ctx.fillStyle='#223019';ctx.fillRect(c.x-13,c.y-17,26,8);ctx.fillStyle='#0b0c12';ctx.fillRect(c.x-18,c.y-32,36,10);ctx.fillStyle='#3f5a30';ctx.fillRect(c.x-16,c.y-30,32,6);}if(!c.open){ctx.fillStyle='#3c5a2c';ctx.fillRect(c.x-16,c.y-13,32,2);ctx.fillStyle='#ffcf4a';for(const q of[-8,-2,4]){ctx.fillRect(c.x+q,c.y-8,4,7);ctx.fillRect(c.x+q+1,c.y-10,2,2);}}
 }else if(c.t==='med'){
  ctx.fillStyle='#0b0c12';ctx.fillRect(c.x-16,c.y-24,32,28);ctx.fillStyle=c.open?'#7d8190':'#e9ecf5';ctx.fillRect(c.x-14,c.y-22,28,24);if(c.open){ctx.fillStyle='#4c505e';ctx.fillRect(c.x-11,c.y-19,22,8);ctx.fillStyle='#0b0c12';ctx.fillRect(c.x-16,c.y-34,32,10);ctx.fillStyle='#8b8fa0';ctx.fillRect(c.x-14,c.y-32,28,6);}if(!c.open){ctx.fillStyle='#d8333a';ctx.fillRect(c.x-3,c.y-18,6,16);ctx.fillRect(c.x-8,c.y-13,16,6);}
 }else{
  ctx.fillStyle='#0b0c12';ctx.fillRect(c.x-14,c.y-36,28,40);ctx.fillStyle=c.open?'#3d4560':'#7f8db0';ctx.fillRect(c.x-12,c.y-34,24,36);if(c.open){ctx.fillStyle='#262c40';ctx.fillRect(c.x-9,c.y-31,18,30);ctx.fillStyle='#4d5673';ctx.fillRect(c.x-9,c.y-21,18,2);ctx.fillRect(c.x-9,c.y-11,18,2);ctx.fillStyle='#0b0c12';ctx.fillRect(c.x-22,c.y-35,9,38);ctx.fillStyle='#525c7c';ctx.fillRect(c.x-21,c.y-33,7,34);ctx.fillStyle='#39415a';ctx.fillRect(c.x-19,c.y-29,3,2);ctx.fillRect(c.x-19,c.y-25,3,2);}
  if(!c.open){ctx.fillStyle='#5c6888';ctx.fillRect(c.x-1,c.y-34,2,36);for(let i=0;i<3;i++){ctx.fillRect(c.x-9,c.y-30+i*4,6,2);ctx.fillRect(c.x+3,c.y-30+i*4,6,2);}ctx.fillStyle='#ffcf4a';ctx.fillRect(c.x+3,c.y-14,2,5);}
 }
 ctx.restore();
}
function drawPickup(k){
 const x=k.x,y=k.y-13+Math.sin(k.t*4.5)*3;ctx.fillStyle='rgba(0,0,0,.34)';ell(x,k.y+2,8,3.2);ctx.fill();
 if(k.k==='gold'){glowSpot(x,k.y,'#ffcf4a',11);const q=Math.abs(Math.cos(k.t*4));ctx.fillStyle='#1c1206';ell(x,y,7*q+2.5,9);ctx.fill();ctx.fillStyle='#f2a91c';ell(x,y,6*q+1.2,7.4);ctx.fill();ctx.fillStyle='#ffe37a';ell(x-q,y-1,4*q+.4,5);ctx.fill();if(q>.5){ctx.fillStyle='#f2a91c';ctx.fillRect(x-1,y-4,2,6);}return;}
 if(k.k==='magn'){glowSpot(x,k.y,'#8fc8ff',18);ctx.lineCap='butt';for(const[c,w]of[['#0b0c12',11],['#e8483a',7]]){ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x-8,y-9);ctx.lineTo(x-8,y);ctx.arc(x,y,8,Math.PI,0,true);ctx.lineTo(x+8,y-9);ctx.stroke();}ctx.fillStyle='#e6ecf8';ctx.fillRect(x-11.500,y-12,7,5);ctx.fillRect(x+4.500,y-12,7,5);return;}
 if(k.k==='map'){glowSpot(x,k.y,'#ffe6a0',18);ctx.fillStyle='#1c1206';ctx.fillRect(x-13,y-10,26,20);ctx.fillStyle='#f0dcae';ctx.fillRect(x-11,y-8,22,16);ctx.fillStyle='#c9a868';ctx.fillRect(x-4,y-8,2,16);ctx.fillRect(x+4,y-8,2,16);ctx.fillStyle='#c0392b';ctx.fillRect(x-8,y+2,3,3);ctx.fillRect(x-5,y-1,3,2);ctx.fillRect(x+1,y-3,3,2);ctx.fillRect(x+7,y-5,3,3);return;}
 if(k.k==='ammo'){const c=AMC[k.v];glowSpot(x,k.y,c,14);ctx.fillStyle='#0b0c12';ctx.fillRect(x-12,y-10,24,19);ctx.fillStyle=c;ctx.fillRect(x-10,y-8,20,15);ctx.fillStyle='rgba(255,255,255,.4)';ctx.fillRect(x-10,y-8,20,2);ctx.fillStyle='rgba(0,0,0,.55)';if(k.v==='shotgun')for(const q of[-6,1])ctx.fillRect(x+q,y-5,5,9);else if(k.v==='rocket'){ctx.fillRect(x-6,y-3,9,5);ctx.fillRect(x+3,y-2,4,3);}else if(k.v==='sniper')ctx.fillRect(x-7,y-2,14,3);else if(k.v==='flame'){ell(x,y+1,4,4.5);ctx.fill();ctx.fillRect(x-1,y-6,2,4);}else for(const q of[-6,-1,4])ctx.fillRect(x+q,y-5,3,9);if(hyp(x-P.x,k.y-P.y)<130){ctx.font='bold 13px sans-serif';ctx.textAlign='center';ctx.lineWidth=3.5;ctx.lineJoin='round';ctx.strokeStyle='#0b0c12';const t=AMN[k.v]+(P.guns[k.v]?' +'+ammoN(k.v):'');ctx.strokeText(t,x,y-16);ctx.fillStyle=c;ctx.fillText(t,x,y-16);}return;}
 if(k.k==='hp'){glowSpot(x,k.y,'#ff6a6a',14);ctx.fillStyle='#16101a';ctx.fillRect(x-11,y-11,22,22);ctx.fillStyle='#fff';ctx.fillRect(x-9,y-9,18,18);ctx.fillStyle='#e02f35';ctx.fillRect(x-2.5,y-6.5,5,13);ctx.fillRect(x-6.5,y-2.5,13,5);return;}
 if(k.k==='gren'){glowSpot(x,k.y,'#8be08a',13);ctx.fillStyle='#0b0c12';ctx.beginPath();ctx.arc(x,y,9.5,0,TAU);ctx.fill();ctx.fillStyle='#5f9a55';ctx.beginPath();ctx.arc(x,y,7.5,0,TAU);ctx.fill();ctx.fillStyle='#9fe1a0';ctx.fillRect(x-4,y-4,3,3);ctx.fillStyle='#0b0c12';ctx.fillRect(x-3,y-14,7,6);ctx.fillStyle='#d9dfec';ctx.fillRect(x-1,y-12,4,4);return;}
 const g=MAT[k.k].g,c=k.k==='prec'?'#5aa0ff':g===3?'#b87bff':g===4?'#ff9d3c':GC[g];
 if(g>1){const h=[0,0,60,84,120][g],w=g>3?9:7,q=ctx.createLinearGradient?ctx.createLinearGradient(0,k.y-h,0,k.y):null;if(q&&q.addColorStop){q.addColorStop(0,'rgba(0,0,0,0)');q.addColorStop(1,c);}ctx.globalAlpha=.55;ctx.fillStyle=q||c;ctx.fillRect(x-w/2,k.y-h,w,h);ctx.globalAlpha=1;}
 glowSpot(x,k.y,c,g>1?20:14);blit(ctx,matArt(k.k),x,y,g>1?1.05:.85,g>1?1.05:.85);
}
function draw(){
 ctx.setTransform(DPR,0,0,DPR,0,0);ctx.fillStyle='#07080c';ctx.fillRect(0,0,VW,VH);
 if(!P||!grid)return;
 tiles();ctx.imageSmoothingEnabled=false;ctx.save();
 if(zoom>1.001){ctx.translate(VW/2,VH/2);ctx.scale(zoom,zoom);ctx.translate(-VW/2,-VH/2);}
 const am=Math.min(15,shake)*shk*.5,nx=(Math.sin(rt*83)+Math.sin(rt*57+1.3))*am*.6+kick.x*shk,ny=(Math.sin(rt*91+2)+Math.sin(rt*49))*am*.6+kick.y*shk;
 ctx.translate(Math.round(-cam.x+nx),Math.round(-cam.y+ny));
 const x0=clamp(Math.floor(cam.x/T)-1,0,W-1),x1=clamp(Math.floor((cam.x+VW)/T)+1,0,W-1),y0=clamp(Math.floor(cam.y/T)-1,0,H-1),y1=clamp(Math.floor((cam.y+VH)/T)+3,0,H-1);
 const sw=(x1-x0+1)*T,sh=(y1-y0+1)*T;if(sw>0&&sh>0)ctx.drawImage(floorCv,x0*T,y0*T,sw,sh,x0*T,y0*T,sw,sh);
 for(const z of zones){ctx.fillStyle=`rgba(255,110,30,${.3*Math.min(1,z.life)})`;ell(z.x,z.y,z.r,z.r*.8);ctx.fill();}
 if(portalOpen){
  const q=Math.sin(time*4)*3,e=exitPos;ctx.fillStyle='rgba(80,220,255,.2)';ell(e.x,e.y,32+q,17+q/2);ctx.fill();ctx.strokeStyle='#5ce1ff';ctx.lineWidth=3;ell(e.x,e.y,24+q,12+q/2);ctx.stroke();
  ctx.fillStyle='#c8f6ff';for(let i=0;i<4;i++){const a=time*3+i*1.57;ctx.beginPath();ctx.arc(e.x+Math.cos(a)*16,e.y-6-((time*22+i*9)%30),2,0,TAU);ctx.fill();}
 }
 const id=curId(),s=ws(id);
 if((showR||rangeT>0)&&state!=='dead'){
  const k=clamp(rangeT,0,.5);ctx.lineWidth=2;
  ctx.globalAlpha=.3+k;ctx.strokeStyle='#fff';ctx.beginPath();ctx.arc(P.x,P.y,s.eff,0,TAU);ctx.stroke();
  ctx.globalAlpha=.2+k;ctx.strokeStyle='#aab0c8';ctx.setLineDash([6,10]);ctx.beginPath();ctx.arc(P.x,P.y,s.max,0,TAU);ctx.stroke();ctx.setLineDash([]);ctx.globalAlpha=1;
 }
 drawTraps();for(const b of barrels)if(b.mine&&explored[idx(Math.floor(b.x/T),Math.floor(b.y/T))])drawMine(b);drawMarks();for(const k of pickups)drawPickup(k);
 for(const g of ghosts){ctx.globalAlpha=Math.min(.4,g.life/.2*.3);g.type?blit(ctx,body(g.type,frame(1,g.walk),0,0,0),Math.round(g.x),Math.round(g.y),g.face*1.15,.9):blit(ctx,body(skinK(),frame(1,g.walk),0,0,1),Math.round(g.x),Math.round(g.y),P.face*1.2,.85,P.dvx*.22);}ctx.globalAlpha=1;
 const B={},seen=(x,y)=>explored[idx(Math.floor(x/T),Math.floor(y/T))],put=(y,f)=>{const t=Math.floor(y/T);(B[t]=B[t]||[]).push({y,f});};
 put(P.y,drawPlayer);
 for(const e of enemies)if(e.x>cam.x-140&&e.x<cam.x+VW+140&&e.y>cam.y-140&&e.y<cam.y+VH+170&&seen(e.x,e.y))put(e.y,()=>drawEnemy(e));
 for(const b of boxes)if(seen(b.x,b.y))put(b.y,()=>drawBox(b));
 for(const o of objs)if(seen(o.x,o.y))put(o.y-(o.k==='site'?30:0),()=>drawObj(o));if(ally)put(ally.y,drawAlly);
 for(const l of limbs)put(l.y,()=>drawLimb(ctx,l));for(const b of barrels)if(!b.mine&&seen(b.x,b.y))put(b.y,()=>drawBarrel(b));
 for(const g of grenades)put(g.y,()=>{
  ctx.fillStyle='rgba(0,0,0,.35)';ell(g.x,g.y,6,3);ctx.fill();const y=g.y-5-g.z;
  ctx.fillStyle=g.fuse<.5&&Math.floor(time*16)%2?'#ff5a3a':'#4d7a48';ctx.beginPath();ctx.arc(g.x,y,5.5,0,TAU);ctx.fill();ctx.strokeStyle='#a5d6a7';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(g.x,y);ctx.lineTo(g.x+Math.cos(g.spin)*5,y+Math.sin(g.spin)*5);ctx.stroke();
  if(g.fuse<.9){ctx.strokeStyle='rgba(255,80,60,.6)';ctx.lineWidth=2;ctx.beginPath();ctx.arc(g.x,g.y,100*P.area,0,TAU);ctx.stroke();}
 });
 for(let ty=y0;ty<=y1;ty++){for(let tx=x0;tx<=x1;tx++)if(grid[idx(tx,ty)]&&explored[idx(tx,ty)]){if(grid[idx(tx,ty)]===3){if(gate)drawIron(tx,ty);else drawBarrier(tx,ty);}else{const v=grid[idx(tx,ty)];v===7?drawPit(tx,ty):v===6?drawCrate(tx,ty):v===5?drawBars(tx,ty):drawWall(tx,ty);}}const b=B[ty];if(b){b.sort((a,d)=>a.y-d.y);for(const o of b)o.f();}}
 drawCracks();drawGate();
 if(state==='play'&&WP[id].laser&&P.rel<=0){let x=P.x,y=P.y;const dx=Math.cos(P.aim),dy=Math.sin(P.aim);for(let i=0;i<s.max/8&&!isWall(x,y);i++){x+=dx*8;y+=dy*8;}ctx.strokeStyle='rgba(255,60,60,.5)';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(P.x+dx*20,P.y-20+dy*20);ctx.lineTo(x,y-20);ctx.stroke();}
 for(const b of bullets){
  const vx=Math.cos(b.a),vy=Math.sin(b.a),y=b.y-20;
  if(b.rocket){const m=b.mini?.6:1;ctx.save();ctx.translate(b.x,y);ctx.rotate(b.a);ctx.scale(m,m);ctx.fillStyle='#ffcf4a';ctx.beginPath();ctx.moveTo(-8,-3);ctx.lineTo(-18-rnd(0,8),0);ctx.lineTo(-8,3);ctx.fill();ctx.fillStyle='#d9dfec';ctx.fillRect(-8,-3.5,15,7);ctx.fillStyle='#ff5a3a';ctx.beginPath();ctx.moveTo(7,-3.5);ctx.lineTo(14,0);ctx.lineTo(7,3.5);ctx.fill();ctx.restore();continue;}
  if(b.fl){const k=clamp(b.d/b.max,0,1),c=b.blue?['#e8f4ff','#6fb4ff','#3a5be0']:['#fff0b0','#ffab3a','#e2461f'];for(let i=0;i<3;i++){const q=clamp(k-i*.07,0,1),o=i*13,z=4+q*13;ctx.globalAlpha=.85-.6*q;ctx.fillStyle=c[q<.3?0:q<.62?1:2];ctx.beginPath();ctx.arc(b.x-vx*o+Math.sin(rt*40+i*2+b.shot)*3*q,y+5-vy*o,z,0,TAU);ctx.fill();}ctx.globalAlpha=1;continue;}
  const t=Math.min(b.d,b.spd*.022);ctx.globalAlpha=b.d>b.eff?.55:1;ctx.strokeStyle=b.fire?'#ff8a2a':b.col;ctx.lineWidth=b.w;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(b.x,y);ctx.lineTo(b.x-vx*t,y-vy*t);ctx.stroke();ctx.globalAlpha=1;
 }
 drawAir();drawShots();drawHooks();drawBeams();drawUlt();drawTrails();drawKnifeScene();
 for(const b of ebullets){
  if(b.fire){const k=1-b.life/.5;ctx.globalAlpha=.8-.5*clamp(k,0,1);ctx.fillStyle=k<.3?'#ffe27a':k<.65?'#ff9a2a':'#e2461f';ctx.beginPath();ctx.arc(b.x,b.y-14,5+k*11,0,TAU);ctx.fill();ctx.globalAlpha=1;continue;}
  if(b.line){ctx.strokeStyle=b.col;ctx.lineWidth=5;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(b.x,b.y-20);ctx.lineTo(b.x-b.vx*.05,b.y-20-b.vy*.05);ctx.stroke();ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.stroke();continue;}
  ctx.fillStyle=b.col;ctx.beginPath();ctx.arc(b.x,b.y-20,b.sz,0,TAU);ctx.fill();ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(b.x,b.y-20,2.2,0,TAU);ctx.fill();}
 for(const p of parts){
  const k=clamp(p.life/p.max,0,1);ctx.globalAlpha=k;
  if(p.ring){ctx.strokeStyle='#fff';ctx.lineWidth=6*k+1;ctx.beginPath();ctx.arc(p.x,p.y,p.ring*(1-k*.5),0,TAU);ctx.stroke();continue;}
  if(p.flash){ctx.save();ctx.translate(p.x,p.y-p.z);ctx.rotate(p.a);ctx.fillStyle='#ffb84a';ctx.beginPath();ctx.moveTo(-3,-p.size*.32);ctx.lineTo(p.size*1.25,0);ctx.lineTo(-3,p.size*.32);ctx.lineTo(p.size*.2,p.size*.62);ctx.lineTo(p.size*.25,0);ctx.lineTo(p.size*.2,-p.size*.62);ctx.fill();ctx.fillStyle='#fffbe0';ctx.beginPath();ctx.ellipse(p.size*.28,0,p.size*.45,p.size*.2,0,0,TAU);ctx.fill();ctx.restore();continue;}
  if(p.spark){ctx.strokeStyle=p.col;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(p.x,p.y-p.z);ctx.lineTo(p.x-p.vx*.03,p.y-p.z-p.vy*.03);ctx.stroke();continue;}
  ctx.fillStyle=p.col;if(p.puff){ctx.globalAlpha=k*.6;ctx.beginPath();ctx.arc(p.x,p.y-p.z,p.size*(1.7-k),0,TAU);ctx.fill();continue;}
  ctx.fillRect(p.x-p.size/2,p.y-p.z-p.size/2,p.size,p.size);
 }
 ctx.globalCompositeOperation='lighter';ctx.imageSmoothingEnabled=true;
 for(const l of lights)glow(l.x,l.y,l.r*(1.1-.1*l.life/l.max),l.c,.62*l.life/l.max);
 for(const b of ebullets)glow(b.x,b.y-20,b.fire?26:20,b.c,b.fire?.28:.5);
 for(const b of bullets)if(b.rocket)glow(b.x-Math.cos(b.a)*12,b.y-20-Math.sin(b.a)*12,b.mini?26:46,'255,160,70',.7);else if(b.fl)glow(b.x,b.y-16,34,b.blue?'90,150,255':'255,130,50',.35);else if(bullets.length<70)glow(b.x,b.y-20,12,'255,205,120',.4);
 for(const z of zones)glow(z.x,z.y,z.r*1.7,'255,120,40',.38*Math.min(1,z.life)*(.85+.15*Math.sin(rt*17+z.x)));
 for(const k of pickups){const g=MAT[k.k]?MAT[k.k].g:0;if(g>1)glow(k.x,k.y-12,g>2?44:32,g>3?'255,160,60':g>2?'184,123,255':'90,160,255',.5);else if(pickups.length<60)glow(k.x,k.y-12,17,k.k==='gold'?'255,205,90':'190,235,200',.28);}
 if(portalOpen)glow(exitPos.x,exitPos.y-6,74+Math.sin(time*4)*6,'92,225,255',.45);
 ctx.globalCompositeOperation='source-over';ctx.imageSmoothingEnabled=false;
 ctx.globalAlpha=1;ctx.textAlign='center';ctx.lineJoin='round';
 for(const t of texts){const pop=1+Math.max(0,(t.life-.68)/.12)*(t.big?.8:.4);ctx.font='bold '+Math.round((t.big?20:15)*pop)+'px sans-serif';ctx.globalAlpha=clamp(t.life/.5,0,1);ctx.strokeStyle='#0b0c12';ctx.lineWidth=3;ctx.strokeText(t.t,t.x,t.y);ctx.fillStyle=t.col;ctx.fillText(t.t,t.x,t.y);}
 ctx.globalAlpha=1;
 if(state==='play'){
  const n=near();let t='',x=0,y=0;
  if(n){t=OBJ[n.k]?objLabel(n):n.k==='gun'?(P.guns[n.id]?WP[n.id].n+' (숙련도 +1)':WP[n.id].n+' 줍기 · '+ROLE[n.id][0]):n.t==='ammo'?'탄약 상자 열기':n.t==='med'?'구급 상자 열기':'재료 상자 열기';x=n.x;y=n.y-52;}
  else if(portalOpen&&hyp(exitPos.x-P.x,exitPos.y-P.y)<46){const c=conds();t='나가기 (별 '+c.filter(x=>x.ok).length+'/5)';x=exitPos.x;y=exitPos.y-46;}
  {const o=fixable();if(o&&!t&&!(o.fc>0)){t=o.fx>0?(P.fireT>0?'쏘는 동안 수리 멈춤':'수리 중 '+Math.round(o.fx*100)+'%'):'폭탄 수리';x=o.x;y=o.y-66;}}
  if(t){ctx.font='bold 14px sans-serif';const uk=kn('use'),kw=capW(uk,18);ctx.font='bold 14px sans-serif';const w=ctx.measureText(t).width+kw+21;ctx.fillStyle='rgba(8,9,14,.88)';rr(x-w/2,y-13,w,26,6);ctx.fill();cap(uk,x-w/2+5,y-9,18);ctx.font='bold 14px sans-serif';ctx.fillStyle='#fff';ctx.fillText(t,x-w/2+kw+11,y+5);}
 }
 ctx.restore();
 if(dk>0&&!RM){ctx.fillStyle=`rgba(6,10,24,${Math.min(.34,dk*1.5)})`;ctx.fillRect(0,0,VW,VH);}if(flashW>0&&!RM){ctx.fillStyle=`rgba(225,245,255,${flashW*1.9})`;ctx.fillRect(0,0,VW,VH);}
 drawDark();drawScope();edge('6,6,12',.5);if(curse)edge('130,30,200',.5+.12*Math.sin(rt*2.4));if(lock&&lock.s.mod==='dark'&&lock.s.ph!=='roll'){edge('2,2,8',1);edge('2,2,8',1);}const low=state==='play'?clamp(1-P.hp/P.maxHp/.3,0,1):0;if(P.flash>0||low>0)edge('190,14,24',Math.max(P.flash>0?P.flash*3.4:0,low*(.5+.2*Math.sin(rt*6.6))));
 arrows();
 iris();hud();
 if(state==='pause')center('일시정지',dev==='pad'?padN(0)+' 버튼으로 계속':'클릭하면 계속 · Esc는 설정','');
 if(state==='play'||state==='dead'||state==='pause')cursor(s);
}
const EDGE={};
function edge(col,a){let g=EDGE[col];if(!g){g=EDGE[col]=document.createElement('canvas');g.width=g.height=128;const q=g.getContext('2d'),d=q.createRadialGradient(64,64,34,64,64,90);d.addColorStop(0,`rgba(${col},0)`);d.addColorStop(1,`rgba(${col},1)`);q.fillStyle=d;q.fillRect(0,0,128,128);}ctx.imageSmoothingEnabled=true;ctx.globalAlpha=clamp(a,0,1);ctx.drawImage(g,0,0,VW,VH);ctx.globalAlpha=1;}
/* the last few enemies get a pointer at the screen edge */
function arrows(){
 if(state!=='play')return;const R=Math.min(VW,VH)*.4;let L=enemies.filter(e=>e.rare).sort((a,b)=>hyp(a.x-P.x,a.y-P.y)-hyp(b.x-P.x,b.y-P.y)).slice(0,1);if(cur.left<=4)L=enemies.filter(e=>e.id!==undefined);if(P.carry||ally)L=homes.slice();if(P.parcel)L=objs.filter(o=>o.k==='trader');
 if(curse){const l=enemies.filter(e=>e.doom&&!e.dead).sort((a,b)=>hyp(a.x-P.x,a.y-P.y)-hyp(b.x-P.x,b.y-P.y))[0];if(l&&!(P.carry||ally))L=L.filter(e=>e!==l).slice(0,1).concat(l);}
 if(cur.aw&&cur.sq)for(const q of cur.sq){const dx=q.x-P.x,dy=q.y-P.y,d=hyp(dx,dy)||1,R=Math.min(VW,VH)*.33,on=Math.floor(rt*5)%2;ctx.save();ctx.translate(VW/2+dx/d*R,VH/2+dy/d*R);ctx.fillStyle='#fff';ctx.strokeStyle='#16101a';ctx.lineWidth=4;ctx.font='bold 14px sans-serif';ctx.textAlign='center';ctx.strokeText('적 증원',0,-24);ctx.fillText('적 증원',0,-24);ctx.rotate(Math.atan2(dy,dx));ctx.fillStyle='#16101a';ctx.beginPath();ctx.moveTo(30,0);ctx.lineTo(-14,-20);ctx.lineTo(-4,0);ctx.lineTo(-14,20);ctx.fill();ctx.fillStyle=on?'#ff3b2e':'#ff8a6a';ctx.beginPath();ctx.moveTo(24,0);ctx.lineTo(-9,-14);ctx.lineTo(0,0);ctx.lineTo(-9,14);ctx.fill();ctx.restore();}
 for(const e of L){const dx=e.x-P.x,dy=e.y-P.y,d=hyp(dx,dy);if(Math.abs(e.x-cam.x-VW/2)<VW/2-30&&Math.abs(e.y-cam.y-VH/2)<VH/2-30)continue;ctx.save();ctx.translate(VW/2+dx/d*R,VH/2+dy/d*R);ctx.rotate(Math.atan2(dy,dx));ctx.fillStyle='#16101a';ctx.beginPath();ctx.moveTo(18,0);ctx.lineTo(-10,-13);ctx.lineTo(-10,13);ctx.fill();if(e.m){ctx.save();ctx.rotate(-Math.atan2(dy,dx));ctx.font='bold 14px sans-serif';ctx.textAlign='center';ctx.lineWidth=4;ctx.strokeStyle='#16101a';ctx.strokeText('×'+e.m,0,-18);ctx.fillStyle='#fff';ctx.fillText('×'+e.m,0,-18);ctx.restore();}ctx.fillStyle=e.m&&e===homes[1]?'#ffcf4a':e.doom?'#b45aff':e.rare?'#e07bff':e.hp?'#ff5a4a':'#5ce1ff';ctx.beginPath();ctx.moveTo(13,0);ctx.lineTo(-7,-8);ctx.lineTo(-7,8);ctx.fill();ctx.restore();}
}
function iris(){if(wipe<=0)return;const k=1-wipe/.55,r=hyp(VW,VH)/2*k*k*1.05;ctx.fillStyle='#07080c';ctx.beginPath();ctx.rect(0,0,VW,VH);ctx.arc(P.x-cam.x,P.y-cam.y-20,Math.max(1,r),0,TAU,true);ctx.fill();}
function panel(x,y,w,h){ctx.fillStyle='rgba(8,9,14,.74)';rr(x,y,w,h,8);ctx.fill();}
function hud(){
 const p=P,F=(z,b)=>ctx.font=(b?'bold ':'')+z+'px system-ui,"Malgun Gothic",sans-serif';ctx.textAlign='left';
 panel(12,12,252,124);F(17,1);ctx.fillStyle='#fff';ctx.fillText(floorN+'층',26,37);F(14);ctx.fillStyle='#c3c6d8';ctx.fillText('남은 적 '+cur.left,76,37);if(threat()||meta.re){ctx.fillStyle='#ff9a6a';ctx.textAlign='right';ctx.fillText([meta.re?(meta.re+1)+'회차':'',threat()?'위협도 '+threat():''].filter(Boolean).join(' · '),254,120);ctx.textAlign='left';}
 ctx.textAlign='right';F(17+goldB*5,1);ctx.fillStyle=goldB>.4?'#fff3b8':'#ffd54f';ctx.fillText(p.gold+'G',250,37);ctx.textAlign='left';
 ctx.fillStyle='#331417';rr(26,48,224,20,5);ctx.fill();const f=clamp(p.hp/p.maxHp,0,1);ctx.fillStyle='#ffe9c4';if(hpL>.03){rr(26,48,Math.max(6,224*clamp(hpL,0,1)),20,5);ctx.fill();}if(f>0){ctx.fillStyle=f<.3?'#ff5252':'#4fb560';rr(26,48,Math.max(6,224*f),20,5);ctx.fill();}
 F(13,1);ctx.fillStyle='#fff';ctx.fillText('체력 '+Math.ceil(p.hp)+' / '+p.maxHp,34,63);
 const dr=clamp(1-p.dashCd/(p.dashMax+.18),0,1);ctx.fillStyle='#22263a';rr(26,76,106,22,5);ctx.fill();ctx.fillStyle=dr>=1?'#3f7fe0':'#33425f';rr(26,76,Math.max(5,106*dr),22,5);ctx.fill();
 F(13);ctx.fillStyle='#fff';ctx.fillText('대쉬 '+kn('dash'),34,92,92);ctx.fillStyle=auto?'#7be07b':'#a5a9bd';ctx.fillText('자동사격 '+kn('auto')+' '+(auto?'켜짐':'꺼짐'),142,92,112);ctx.fillStyle=showR?'#7be07b':'#a5a9bd';ctx.fillText('사거리 표시 '+kn('range')+' '+(showR?'켜짐':'꺼짐'),26,120,130);
 if(p.combo>2){ctx.textAlign='center';F(26+Math.min(14,p.combo/5)+comboB*8,1);ctx.fillStyle=p.combo>24?'#ff7a3c':'#ffd54f';ctx.fillText(p.combo+'연속',VW/2,44);F(13);ctx.fillStyle='#fff';ctx.fillText('금화 +'+Math.round(comboGold(p.combo)*100)+'%',VW/2,63);ctx.fillStyle='rgba(255,255,255,.2)';ctx.fillRect(VW/2-40,70,80,3);ctx.fillStyle='#ffd54f';ctx.fillRect(VW/2-40,70,16*clamp(p.comboT,0,5),3);}
 const boss=enemies.find(e=>(e.big||e.mini)&&e.awake&&!e.dead);
 if(boss){const w=VW<720?VW-60:Math.min(520,Math.max(200,VW-580)),x=VW/2-w/2,y=VW<720?152:78;panel(x-8,y-8,w+16,38);ctx.fillStyle='#331417';ctx.fillRect(x,y+12,w,12);ctx.fillStyle=boss.inv>0?'#c9d3e8':boss.act==='heal'?'#6be08a':boss.stun>0||boss.cool>0?'#5ce1ff':'#ff6a3c';{const tw=boss.mini?enemies.filter(e=>e.mini&&!e.dead).reduce((a,e)=>a+e.hp,0)/((gate&&gate.hp0)||boss.maxHp):boss.hp/boss.maxHp;ctx.fillRect(x,y+12,w*clamp(tw,0,1),12);}ctx.fillStyle='#fff';if(boss.mini)ctx.fillRect(x+w/2,y+12,2,12);else{ctx.fillRect(x+w/3,y+12,2,12);ctx.fillRect(x+w*2/3,y+12,2,12);}ctx.textAlign='center';F(13,1);ctx.fillText(boss.mini?'미니보스 '+[...new Set(enemies.filter(e=>e.mini&&!e.dead).map(e=>ET[e.type].n))].join(' · ')+(boss.cool>0?' · 과열!':''):boss.type==='warden'?'비밀 보스 금고지기':floorN+'층 고블린 대장',VW/2,y+6);}
 gauges(F,boss);if(state==='play')drawTotemUI(F);
 if(newT>0&&!boss&&!offer&&!lock){const n=newbies.length,w=Math.min(430,VW-30),x=VW/2-w/2,y=VH-100-n*54,a=Math.min(1,newT);ctx.globalAlpha=a;panel(x,y,w,n*54+12);newbies.forEach((k,i)=>{const yy=y+10+i*54;blit(ctx,body(k,4,0,0,0),x+36,yy+44,.85,.85);ctx.textAlign='left';F(15,1);ctx.fillStyle='#ffcf4a';ctx.fillText('새 적: '+ET[k].n,x+72,yy+18);F(13);ctx.fillStyle='#fff';ctx.fillText(ET[k].d,x+72,yy+37);ctx.textAlign='right';ctx.fillStyle='#7be07b';ctx.fillText('약점 '+tyNames(AF[k][0]),x+w-14,yy+18);});ctx.globalAlpha=1;}
 ctx.imageSmoothingEnabled=false;const small=VW<720,cw=small?88:124,ch=62,gp=6,nT=p.guns.knife?7:5,tot=3*cw+nT*(small?46:56)+(2+nT)*gp,bx=VW/2-tot/2,by=VH-ch-12;
 for(let i=0;i<3;i++){
  const x=bx+i*(cw+gp),id=p.slots[i],on=p.cur===i;panel(x,by,cw,ch);if(on){ctx.strokeStyle='#fac775';ctx.lineWidth=2;rr(x,by,cw,ch,8);ctx.stroke();}
  ctx.textAlign='left';F(13,1);ctx.fillStyle=on?'#fac775':'#a5a9bd';ctx.fillText(dev==='pad'?i+1:keyN(keyOf('w'+(i+1))).slice(0,1),x+8,by+18);
  if(!id){ctx.fillStyle='#767b93';F(13);ctx.fillText('비어 있음',x+22,by+18);continue;}
  const g=p.guns[id];ctx.fillStyle='#fff';ctx.fillText(WP[id].n,x+22,by+18);
  if(!small)drawGun(id,x+(id==='rocket'?27:id==='pistol'?16:22),by+42,0,g.lv,g.sp);
  ctx.textAlign='right';F(17,1);ctx.fillStyle=g.mag?'#fff':'#ff6b6b';ctx.fillText(g.mag,x+cw-(small?36:38),by+48);F(13);ctx.fillStyle='#a5a9bd';ctx.fillText('/'+(WP[id].res?g.res:'∞'),x+cw-7,by+48);
 }
 const ex=bx+3*(cw+gp);
 const pk=WP[p.slots[p.cur]].res?p.bag.am[p.slots[p.cur]]||0:0,bw=small?46:56;
 [[kn('shove'),p.melee==='shove'?'밀치기':WP[p.melee].n,p.melee==='shove'?(p.mcd>0&&p.mcM>1?'지침':'준비'):Math.round(p.guns[p.melee].dur)+''],...(p.guns.knife?[[kn('dash'),'칼',tr('k1')?kSync()+'번':p.ks>0?p.ks.toFixed(1)+'초':'준비']]:[]),[kn('gren'),'수류탄',p.gren+'/'+p.grenMax],[kn('ammo'),'탄약 팩',pk+''],[kn('med'),'구급약',p.bag.med+''],[kn('mag'),'자석',(cur&&cur.mag||0)+''],...(p.guns.knife?[[kn('ult'),'난무',(p.ult||0)>=ULT?'준비!':Math.floor((p.ult||0)/ULT*100)+'%']]:[])].forEach((a,i)=>{const x=ex+i*(bw+gp)-(56-bw)/2,hot=a[1]==='난무'&&p.ult>=ULT||a[1]==='자석'&&cur&&cur.mag>0&&pickups.length>14;panel(x+(56-bw)/2,by,bw,ch);if(hot){ctx.globalAlpha=RM?1:.55+.45*Math.sin(rt*6);ctx.strokeStyle=a[1]==='난무'?'#b98cff':'#8fc8ff';ctx.lineWidth=2.5;rr(x+(56-bw)/2,by,bw,ch,8);ctx.stroke();ctx.globalAlpha=1;}ctx.textAlign='center';F(12);ctx.fillStyle='#a5a9bd';ctx.fillText(a[0],x+28,by+16,bw-6);F(13,1);ctx.fillStyle='#fff';ctx.fillText(a[1],x+28,by+34);F(13);ctx.fillStyle=a[1]==='수류탄'&&!p.gren?'#ff6b6b':a[1]==='난무'&&hot?'#d9b8ff':a[2]==='0'?'#767b93':'#9fe1cb';ctx.fillText(a[2],x+28,by+(a[1]==='난무'?50:52));const f=a[1]==='칼'?clamp(1-(p.ks||0)/(p.ksM||1),0,1):a[1]==='난무'?clamp((p.ult||0)/ULT,0,1):!i&&p.melee!=='shove'?clamp(p.guns[p.melee].dur/ws(p.melee).durMax,0,1):-1;if(f>=0){ctx.fillStyle='#22263a';ctx.fillRect(x+7,by+55,42,4);ctx.fillStyle=a[1]==='난무'?'#b98cff':!i&&f<.2?'#ff5a4a':'#9fe1cb';ctx.fillRect(x+7,by+55,42*f,4);}});
 if(offer)drawOffer(F,by);if(state==='play'&&!(onb&&onb.i>=ONB.length-1))drawExit(F,by);drawOnb(F,by);if(p.use){const w=150,x=VW/2-w/2,y=by-34;panel(x-6,y-6,w+12,26);ctx.fillStyle='#22263a';rr(x,y,w,14,4);ctx.fill();ctx.fillStyle=p.use.k==='med'?'#7be07b':AMC[p.use.id];rr(x,y,Math.max(5,w*(1-p.use.t/p.use.T)),14,4);ctx.fill();}
 if(VW>=720||newT>0)missionHud(F);
 const q=Math.min((small?110:190)/W,(small?90:140)/H),mw=W*q,mh=H*q,mx=VW-mw-18,my=18;panel(mx-6,my-6,mw+12,mh+12);
 ctx.imageSmoothingEnabled=false;ctx.drawImage(miniCv,mx,my,mw,mh);ctx.imageSmoothingEnabled=true;
 const dot=(o,c,z)=>{ctx.fillStyle=c;ctx.fillRect(mx+o.x/T*q-z/2,my+o.y/T*q-z/2,z,z);};
 for(const b of boxes)if(!b.open&&explored[idx(Math.floor(b.x/T),Math.floor(b.y/T))])dot(b,b.k==='gun'?'#e8f0ff':b.t==='ammo'?'#6fd04a':b.t==='med'?'#ff7a9a':'#ffcf4a',4);
 for(const e of enemies)dot(e,e.rare||e.doom?'#e07bff':e.type==='thief'?'#ffcf4a':e.type==='warden'?'rgba(0,0,0,0)':'#ff5252',e.big||e.mini?7:e.rare||e.type==='thief'?6:SPC[e.type]?5:3);for(const B of doorsL)if(!B.done&&B.c.some(q=>explored[idx(q[0],q[1])]||fl(floorN).map)){const X=mx+B.x/T*q,Y=my+B.y/T*q;ctx.fillStyle='#0b0c12';ctx.fillRect(X-6,Y-6,12,12);ctx.fillStyle=B.mini?'#ffb03c':'#ff5a4a';ctx.fillRect(X-5,Y-5,10,7);ctx.fillRect(X-3,Y+2,6,3);ctx.fillStyle='#0b0c12';ctx.fillRect(X-3,Y-2,2,2);ctx.fillRect(X+1,Y-2,2,2);}for(const o of objs)if(!o.off)dot(o,o.k==='fire'||o.k==='anvil'?'#ff9d3c':'#5ce1ff',5);if(ally)dot(ally,'#6be08a',5);if((P.carry||ally||objs.some(o=>o.sent&&!o.off)))homes.forEach((h,i)=>dot(h,i?'#ffcf4a':'#fff',5));for(const c of cracks)if(!c.open&&(explored[idx(c.c[0][0],c.c[0][1])]||fl(floorN).map>1))dot({x:c.c[0][0]*T+16,y:c.c[0][1]*T+16},'#ff9ae8',4);if(portalOpen)dot(exitPos,'#5ce1ff',6);dot(p,'#fff',5);
 const ftx=ftNow();if(ftx){F(13,1);ctx.textAlign='right';ctx.strokeStyle='#0b0c12';ctx.lineWidth=4;ctx.strokeText(FT[ftx][0],VW-20,my+mh+30);ctx.fillStyle='#ffcf4a';ctx.fillText(FT[ftx][0],VW-20,my+mh+30);}if(bot.on){F(13,1);ctx.textAlign='left';ctx.fillStyle='#7be07b';ctx.strokeStyle='#0b0c12';ctx.lineWidth=4;const t='자동 플레이 ×'+bot.x+' · F8 끄기 · F9 배속';ctx.strokeText(t,18,VH-18);ctx.fillText(t,18,VH-18);}
 ctx.textAlign='right';F(14,1);feed.forEach((f,i)=>{ctx.globalAlpha=Math.min(1,f.t);const y=my+mh+(ftx?54:32)+i*24,m=MAT[f.k];ctx.strokeStyle='#0b0c12';ctx.lineWidth=4;ctx.strokeText(m.n+' +'+f.v,VW-20,y);ctx.fillStyle=GC[m.g];ctx.fillText(m.n+' +'+f.v,VW-20,y);});ctx.globalAlpha=1;
 if(msgT>0&&!menu&&!P.ul&&!kG&&!(lock&&lock.s.ph==='roll')){ctx.globalAlpha=clamp(msgT*2,0,1);ctx.textAlign='center';F(26,1);ctx.strokeStyle='#0b0c12';ctx.lineWidth=5;ctx.strokeText(msg,VW/2,VH*.25);ctx.fillStyle='#fff';ctx.fillText(msg,VW/2,VH*.25);ctx.globalAlpha=1;}
}
function center(a,b,c){ctx.fillStyle='rgba(0,0,0,.62)';ctx.fillRect(0,0,VW,VH);ctx.textAlign='center';ctx.fillStyle='#fff';ctx.font='bold 40px sans-serif';ctx.fillText(a,VW/2,VH/2-14);ctx.font='17px sans-serif';ctx.fillText(b,VW/2,VH/2+22);ctx.fillStyle='#fac775';ctx.fillText(c,VW/2,VH/2+52);}
function cursor(s){
 const x=mouse.x,y=mouse.y,g=ground(),d=hyp(g.x-P.x,g.y-P.y);ctx.strokeStyle=d<=s.eff?'#fff':'#8d93a8';ctx.lineWidth=2;ctx.beginPath();
 if(d>s.max){ctx.moveTo(x-8,y-8);ctx.lineTo(x+8,y+8);ctx.moveTo(x+8,y-8);ctx.lineTo(x-8,y+8);}
 else{const q=clamp(d*s.spr,4,40)+P.recoil*4;ctx.moveTo(x-q-9,y);ctx.lineTo(x-q,y);ctx.moveTo(x+q,y);ctx.lineTo(x+q+9,y);ctx.moveTo(x,y-q-9);ctx.lineTo(x,y-q);ctx.moveTo(x,y+q);ctx.lineTo(x,y+q+9);ctx.rect(x-1,y-1,2,2);}
 ctx.stroke();
}

/* ---------- 0.9: perks, catch-up, second specials, migration ---------- */
const has=(g,k)=>g.sp===k||g.sp2===k;
/* a level that is a multiple of five counts for three */
const eL=L=>L+2*Math.floor(L/5);
const PERK={
 dmg:['첫 발 강타','꽉 찬 탄창의 첫 발 피해 @','2배','3배'],mag:['마지막 발악','탄창 마지막 20%는 치명타 @','+25%','+50%'],rate:['가속','1초 넘게 계속 쏘면 발사 속도 @','+15%','+30%'],
 scope:['원거리 사수','5칸 밖의 적에게 피해 @','+15%','+30%'],stock:['이동 사격','쏘는 동안 @','안 느려짐','10% 빨라짐'],choke:['코앞 사격','2칸 안에서 피해 @','+20%','+40%'],
 load:['달리며 장전','장전하는 동안 이동 @','+20%','+35%'],bolt:['연쇄 처치','처치한 뒤 다음 발 피해 @','+30%','+60%'],scopeC:['숨 참기','@ 멈춰 있으면 반드시 치명타','0.6초','0.3초'],pierce:['꿰뚫는 힘','한 명 뚫을 때마다 피해 @','+15%','+30%'],
 head:['장갑 파괴','정예와 보스에게 폭발 피해 @','+30%','+60%'],powder:['충격파','폭발에 맞은 적이 @ 기절','0.6초','1.1초'],tube:['연발','로켓 @','+1발','+2발'],
 mdmg:['마무리','체력 35% 아래인 적에게 피해 @','+40%','+80%'],kchg:['되감기','3명 넘게 베면 충전 @ 돌려받음','60%','100%'],klen:['넓은 날','베는 폭 @','+30%','+60%'],kecho:['일섬','살아남은 적이 잠시 뒤 한 번 더 베임. 피해 @','+40%','+80%'],mspd:['세 번째 일격','세 번째마다 피해 @','2배','3배'],mdur:['피로 벼리기','처치하면 내구도 @','+2','+4'],mreach:['받아치기','탄환을 쳐내면 체력 @ 회복','2%','4%']};
const perkT=(k,i)=>PERK[k][1].replace('@',PERK[k][1+i]);
const pk=(id,k)=>{const L=(P.guns[id]?P.guns[id].lv[k]:0)||0;return L>=20?2:L>=10?1:0;};
const perkLine=(k,L)=>L>=20?`<span class="pk on">★★ ${perkT(k,2)}</span>`:L>=10?`<span class="pk on">★ ${perkT(k,1)}</span><span class="pk"> · 20단계 ${PERK[k][3]}</span>`:`<span class="pk">10단계 ${PERK[k][0]}: ${perkT(k,1)}</span>`;
const avgLv=(g,id)=>WP[id].mods.reduce((a,m)=>a+(g.lv[m]||0),0)/(WP[id].mods.length||1);
/* weapons far behind your best one catch up at a quarter of the price */
const catchTo=id=>{let t=0;for(const k in P.guns)if(k!==id)t=Math.max(t,avgLv(P.guns[k],k));return Math.floor(t*.6);};
const RUSH={shotgun:1,flame:1},HOLD={pistol:1.14,sniper:.8,rocket:.86};
const SPLV2=20;
/* 0.8 and older: the submachine gun became part of the auto rifle, everything spent on it comes back */
function migrate(p){
 migrate11(p);const g=p.guns&&p.guns.smg;if(!g)return p;const M={dmg:'spring',mag:'magp',rate:'trigger',stock:'stock'};p.mats=p.mats||{};
 for(const k in M)for(let L=0;L<Math.min(60,+(g.lv&&g.lv[k])||0);L++){p.gold=(+p.gold||0)+8+2*L;p.mats[M[k]]=(+p.mats[M[k]]||0)+2+Math.floor(L/4);p.mats.scrap=(+p.mats.scrap||0)+2+Math.floor(L/5);}
 if(g.sp)p.mats.core=(+p.mats.core||0)+1;p.mats.scrap=(+p.mats.scrap||0)+20;delete p.guns.smg;if(p.slots)p.slots=p.slots.map(s=>s==='smg'?null:s);
 if(p.bag&&p.bag.am){p.bag.am.rifle=(p.bag.am.rifle||0)+(p.bag.am.smg||0);delete p.bag.am.smg;}return p;
}
/* ---------- floor traits: one rule for the whole floor, shown before you go in ---------- */
const FT={dark:['정전','시야가 좁고, 총을 쏘면 주변이 번쩍 밝아짐'],powder:['화약고','폭발통이 곳곳에 있음'],hunt:['사냥터','적은 절반이지만 전부 정예'],horde:['대침공','멀리서 함성이 들리면 약한 적이 떼로 몰려옴'],ice:['빙판','나도 적도 미끄러짐'],gold:['황금층','골드 2배, 대신 경계도가 빨리 참']};
const ftOf=n=>{const f=fl(n);if(f.ft===undefined){const m=mulberry(f.seed^31337);f.ft=(f.gv||0)>=2&&n>2&&n%5&&m()<.5?Object.keys(FT)[Math.floor(m()*6)]:'';}return f.ft;};
const ftNow=()=>cur?ftOf(floorN):'';
/* floors 10-15 are a gentler stretch; full strength is back by 20 */
const ease=N=>N<10?1:N===10?.95:N<16?.9:Math.min(1,.9+.02*(N-15));
const hpK=N=>ease(N)*(1+.15*(N-1))*Math.pow(1.03,N-1),dmK=N=>ease(N)*(1+.16*(N-1))*(1+Math.min(.4,.05*(N-1)));

/* ---------- trap rooms: every trap hurts the horde as much as you ---------- */
const TRAP={spike:[4,'가시 바닥'],barrel:[6,'폭발통'],arrow:[8,'화살 함정'],saw:[11,'톱날 (줄 위에 서면 돌진합니다)'],crumble:[13,'무너지는 바닥']};
let traps=[],barrels=[],shots=[],tiles9=new Map();
function setTraps(N,f){
 traps=[];barrels=[];shots=[];tiles9=new Map();if((f.gv||0)<2)return;const m=mulberry(f.seed^52711),R=(a,b)=>a+Math.floor(m()*(b-a+1)),free=(x,y)=>!isWallT(x,y),av=Object.keys(TRAP).filter(k=>N>=TRAP[k][0]);
 const clear=(x,y)=>!objs.concat(boxes).some(o=>hyp(o.x-(x+.5)*T,o.y-(y+.5)*T)<44);
 const addBar=(r,n)=>{for(let i=0,t=0;i<n&&t<60;t++){const x=R(r.x+1,r.x+r.w-2),y=R(r.y+1,r.y+r.h-2);if(!free(x,y)||!clear(x,y)||barrels.some(b=>hyp(b.x-(x+.5)*T,b.y-(y+.5)*T)<60))continue;barrels.push({x:(x+.5)*T,y:(y+.6)*T,f:0});i++;}};
 if(ftOf(N)==='powder')for(const r of rooms)if(r!==rooms[0]&&!r.rest&&!r.secret)addBar(r,r.kind==='hall'?5:r.kind==='small'?1:3);
 if(!av.length)return;
 for(const r of rooms){
  if(r===rooms[0]||r.rest||r.secret||r.boss||r.kind==='small'||objs.some(o=>o.x>r.x*T&&o.x<(r.x+r.w)*T&&o.y>r.y*T&&o.y<(r.y+r.h)*T))continue;if(r.mini||r.calm||r.des||!r.trap&&m()>((f.gv||0)>4?(r.kind==='hall'?.3:.1):r.kind==='hall'?.75:.22))continue;
  const k=av[Math.floor(m()*av.length)],t={k,r,t:0};
  if(k==='barrel'){addBar(r,R(4,7));traps.push(t);continue;}
  if(k==='spike'){t.c=[];for(let i=0;i<R(3,5);i++){const x=R(r.x+1,r.x+r.w-4),y=R(r.y+1,r.y+r.h-3),off=m()*2.6,c=[];for(let a=0;a<3;a++)for(let b=0;b<2;b++)if(free(x+a,y+b)&&clear(x+a,y+b)&&!t.c.some(q=>q.c.some(z=>z[0]===x+a&&z[1]===y+b)))c.push([x+a,y+b]);if(c.length>3)t.c.push({c,off,hit:new Set(),n:-1});}if(t.c.length)traps.push(t);}
  if(k==='arrow'){t.l=[];for(let i=0;i<3;i++){const y=R(r.y+1,r.y+r.h-2);let x0=r.x;while(x0<r.x+r.w&&!free(x0,y))x0++;let x1=x0;while(free(x1,y)&&x1<r.x+r.w)x1++;if(x1-x0<7||t.l.some(l=>Math.abs(l.y-y)<2))continue;const px=R(x0+3,x1-3);if(!clear(px,y))continue;t.l.push({y,x0,x1,px,cd:0,d:m()<.5?1:-1});}if(t.l.length)traps.push(t);}
  if(k==='saw'){t.s=[];for(let i=0;i<(r.kind==='hall'?3:2);i++){const h=m()<.6,len=h?r.w:r.h,o=h?R(r.y+1,r.y+r.h-2):R(r.x+1,r.x+r.w-2);let best=null,a=null;for(let q=0;q<=len;q++){const ok=q<len&&(h?free(r.x+q,o)&&clear(r.x+q,o):free(o,r.y+q)&&clear(o,r.y+q));if(ok){if(a===null)a=q;}else if(a!==null){if(!best||q-a>best[1]-best[0])best=[a,q];a=null;}}if(!best||best[1]-best[0]<5||t.s.some(z=>z.h===h&&Math.abs(z.o-o)<2))continue;t.s.push({h,o,a:(h?r.x:r.y)+best[0]+.5,b:(h?r.x:r.y)+best[1]-.5,q:m(),v:m()<.5?1:-1,hit:new Map()});}if(t.s.length)traps.push(t);}
  if(k==='crumble'){for(let y=r.y+1;y<r.y+r.h-1;y++)for(let x=r.x+1;x<r.x+r.w-1;x++)if(free(x,y)&&clear(x,y)&&(Math.abs(x-r.cx)>1||Math.abs(y-r.cy)>1)&&m()<.62)tiles9.set(idx(x,y),{x,y,s:0,t:0});traps.push(t);}
 }
}
/* share of max health; tougher foes shrug more of it off */
function trapHit(e,k,kx,ky,big){if(e.dead||e.inv>0||e.type==='orb')return;const d=e.maxHp*k*(e.big||e.mini?.08:e.rare?.22:e.elite?.4:1);e.hp-=d;e.flash=.08;wake(e);addText(e.x,e.y-54*e.s,Math.round(d),'#ff8f5a',big);sfx('hit',{x:e.x,y:e.y,gap:.05});if(!e.big){e.kx+=kx||0;e.ky+=ky||0;}if(e.hp<=0)kill(e,kx||0,ky||0);}
function blowBarrel(b,w){if(!b.f){b.f=w||.01;}}
/* nearest tile that will hold */
function firm(x,y){for(let r=1;r<9;r++){let b=null,bd=99;for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++){const t=tiles9.get(idx(x+i,y+j)),d=hyp(i,j);if(d<bd&&!isWallT(x+i,y+j)&&!(t&&t.s)&&los((x+.5)*T,(y+.5)*T,(x+i+.5)*T,(y+j+.5)*T)){bd=d;b={x:(x+i+.5)*T,y:(y+j+.5)*T};}}if(b)return b;}return{x:P.x,y:P.y};}
function stepTraps(dt){
 const p=P,N=floorN,dm=dmK(N),px=Math.floor(p.x/T),py=Math.floor(p.y/T);
 for(const b of barrels)if(b.mine&&!b.done){b.arm-=dt;b.life-=dt;if(b.life<=0&&!b.f){b.done=1;puff(b.x,b.y,3,30,'#8d93a8',6);}else if(!b.f&&b.arm<=0&&p.dashT<=0&&hyp(p.x-b.x,p.y-b.y)<25){b.f=.32;sfx('warn',{p:2,gap:0});}if(b.f>0){b.f-=dt;if(b.f<=0){b.done=1;explode(b.x,b.y,68/p.area,80*hpK(N)/p.dmgMul,{self:24*dm,src:'지뢰',bar:1});}}}
 for(const b of barrels)if(b.f>0&&!b.done&&!b.mine){b.f-=dt;if(b.f<=0){b.done=1;explode(b.x,b.y,92/p.area,95*hpK(N)/p.dmgMul,{self:20*dm,src:'폭발통',bar:1});zones.push({x:b.x,y:b.y,r:34,life:2.4,t:0,dps:9*hpK(N)/p.dmgMul});}}
 barrels=barrels.filter(b=>!b.done);
 for(const t of traps){
  if(!t.seen&&inRoom(t.r,p,0)){t.seen=1;say('함정 전투방 — '+TRAP[t.k][1],1.8);sfx('warn',{p:.7});}
  if(hyp((t.r.cx+.5)*T-p.x,(t.r.cy+.5)*T-p.y)>1000)continue;
  if(t.k==='spike')for(const c of t.c){const q=(time+c.off)%2.8,n=Math.floor((time+c.off)/2.8);c.st=q<1.5?0:q<2.1?1:2;if(n!==c.n){c.n=n;c.hit.clear();}if(c.st!==2)continue;if(q-dt<2.1)sfx('slash',{x:c.c[0][0]*T,y:c.c[0][1]*T,p:1.6,v:.5,gap:.1});
   const on=o=>{const x=Math.floor(o.x/T),y=Math.floor(o.y/T);return c.c.some(z=>z[0]===x&&z[1]===y);};if(on(p)&&!c.hit.has(p)&&p.inv<=0){c.hit.add(p);hurt(13*dm,-1.57,'가시 바닥');if(state!=='play')return;}for(const e of enemies)if(!e.dead&&!(e.z>0)&&!c.hit.has(e)&&on(e)){c.hit.add(e);trapHit(e,.45,0,0,1);}}
  if(t.k==='arrow')for(const l of t.l){l.cd-=dt;if(l.cd>0)continue;const X=(l.px+.5)*T,Y=(l.y+.5)*T;if(hyp(p.x-X,p.y-Y)<18||enemies.some(e=>!e.dead&&e.awake&&hyp(e.x-X,e.y-Y)<18)){l.cd=2.6;l.fl=.4;sfx('throw',{x:X,y:Y,p:1.5});for(let i=0;i<3;i++)shots.push({x:(l.d>0?l.x0+.2:l.x1-.2)*T,y:Y,v:l.d*640,w:.35+i*.13,hit:new Set()});}}
  if(t.k==='saw')for(const z of t.s){sawMove(z,t.r,dt);const fast=z.st===2,go2=(e,f)=>{if((z.hit.get(e)||0)>rt||hyp(e.x-z.x,e.y-z.y)>e.r+17)return;z.hit.set(e,rt+.55);f();};go2(p,()=>{if(p.inv<=0){const a=Math.atan2(p.y-z.y,p.x-z.x);hurt((fast?28:z.st===1||z.st===3?8:15)*dm,a,fast?'돌진 톱날':'회전 톱날');if(fast){p.px=(z.h?z.v*260:0)+Math.cos(a)*340;p.py=(z.h?0:z.v*260)+Math.sin(a)*340;}}});if(state!=='play')return;for(const e of enemies)if(!e.dead&&!(e.z>0))go2(e,()=>{const d=hyp(e.x-z.x,e.y-z.y)||1;spray(e.x,e.y,rnd(0,6),3,8,240,'#b3202c');const al=e.dead;trapHit(e,1.5,(e.x-z.x)/d*(fast?460:260),(e.y-z.y)/d*(fast?460:260),1);if(!al&&e.dead){z.n=rt-(z.nt||-9)<1.6?(z.n||0)+1:1;z.nt=rt;if(z.n===3){addText(z.x,z.y-50,'썰렸다!','#ff6b5a',1);cur.score+=Math.round(500*(1+.1*(N-1)));sfx('special',{v:.4,p:1.4});}}});}
 }
 for(const s of shots){s.w-=dt;if(s.w>0)continue;s.x+=s.v*dt;if(isWall(s.x,s.y)&&s.go)s.done=1;else if(!isWall(s.x,s.y))s.go=1;if(p.inv<=0&&!s.hit.has(p)&&Math.abs(p.x-s.x)<14&&Math.abs(p.y-s.y)<13){s.hit.add(p);hurt(9*dm,s.v>0?0:Math.PI,'화살 함정');if(state!=='play')return;}for(const e of enemies)if(!e.dead&&!s.hit.has(e)&&Math.abs(e.x-s.x)<e.r+8&&Math.abs(e.y-s.y)<e.r+6){s.hit.add(e);trapHit(e,.3,s.v*.3,0);}}
 shots=shots.filter(s=>!s.done);
 if(tiles9.size){const c=tiles9.get(idx(px,py));
  if(c&&c.s===2&&p.dashT<=0&&p.inv<=0){const q=firm(px,py);hurt(17*dm,undefined,'무너진 바닥');if(state!=='play')return;p.x=q.x;p.y=q.y;p.inv=1;puff(p.x,p.y,8,70,'#8d93a8',9);}
  else if(!c||c.s===0){if(c&&p.dashT<=0){c.h=(c.h||0)+dt;if(c.h>.3){c.s=1;c.t=.85;sfx('bounce',{p:.5,v:.7});}}}
  for(const c of tiles9.values())if(c.s){c.t-=dt;if(c.t<=0){if(c.s===1){c.s=2;c.t=5.5;sfx('boom',{x:c.x*T,y:c.y*T,v:.35,p:1.5});puff((c.x+.5)*T,(c.y+.5)*T,6,60,'#6d7288',9);}else{c.s=0;c.h=0;}}}
  for(const e of enemies)if(!e.dead&&!(e.z>0)&&e.type!=='orb'&&!((e.hlT||0)>rt)){const c=tiles9.get(idx(Math.floor(e.x/T),Math.floor(e.y/T)));if(c&&c.s===2){e.hlT=rt+1;if(!e.big&&!e.elite){addText(e.x,e.y-40,'추락!','#ffcf4a',1);trapHit(e,1.2,0,0,1);}else trapHit(e,.6,0,0,1);}}
 }
}
/* L4D-style rush: a roar, a breath, then a crowd of weak ones */
let hordeT=0,hordeQ=0;
function stepHorde(dt){
 if(ftNow()!=='horde'||lock||gate)return;if(cur.all&&!hordeQ)return;hordeT-=dt;
 if(hordeQ>0){if(hordeT<=0){hordeT=.16;for(const e of wave(P.x,P.y,1,330,540,['grunt','runner','runner'])){hordeQ--;e.gw=.12;e.maxHp*=.42;e.hp=e.maxHp;e.dmg*=.55;e.spd*=1.12;e.s*=.92;e.hrd=1;}if(--cur.hgive<0)hordeQ=0;if(!hordeQ)hordeT=34;}return;}
 if(hordeT<=3&&!cur.hw){cur.hw=1;say('함성이 들린다… 떼로 몰려온다!',2.6);sfx('roar',{p:.75});sfx('roar',{p:1.1,w:.3,v:.7});shake=Math.max(shake,5);}
 if(hordeT<=0){cur.hw=0;hordeQ=Math.min(26,12+Math.round(floorN*.6));cur.hgive=80;}
}
const rises=[];
function stepRises(dt){for(const r of rises){r.t-=dt;if(r.t<=0&&!r.done){r.done=1;if(blocked(r.x,r.y,11))continue;spawnEnemy(r.type,r.x,r.y,false);const e=enemies[enemies.length-1];Object.assign(e,{awake:true,extra:1,hop:.3,gw:e.gw*.2,rv:1});e.maxHp*=.55;e.hp=e.maxHp;addText(e.x,e.y-56,'되살아났다!','#8fe0a0',1);puff(e.x,e.y,8,80,'#5fae7a',9);sfx('grunt',{x:e.x,y:e.y,p:.7});}}for(let i=rises.length;i--;)if(rises[i].done)rises.splice(i,1);}
function drawTraps(){
 const vis=(x,y)=>explored[idx(x,y)];
 for(const c of tiles9.values()){if(!vis(c.x,c.y))continue;const X=c.x*T,Y=c.y*T;if(c.s===2){ctx.fillStyle='#05060a';ctx.fillRect(X,Y,T,T);ctx.fillStyle='#14161f';ctx.fillRect(X,Y,T,6);}else{ctx.strokeStyle=c.s?'#ffb04a':'rgba(12,12,20,.55)';ctx.lineWidth=c.s?2.5:1.5;const j=c.s?Math.sin(rt*60)*1.2:0;ctx.beginPath();ctx.moveTo(X+5+j,Y+6);ctx.lineTo(X+14,Y+15);ctx.lineTo(X+9,Y+26);ctx.moveTo(X+14,Y+15);ctx.lineTo(X+27,Y+20+j);ctx.stroke();}}
 for(const t of traps){
  if(t.k==='spike')for(const c of t.c)for(const[x,y]of c.c){if(!vis(x,y))continue;const X=x*T,Y=y*T;ctx.fillStyle=c.st===1?'rgba(255,120,50,.42)':c.st===2?'rgba(255,60,40,.3)':'rgba(14,15,24,.42)';ctx.fillRect(X+2,Y+2,T-4,T-4);for(const a of[9,23])for(const b of[10,24]){if(c.st===2){ctx.fillStyle='#1b1d28';ctx.beginPath();ctx.moveTo(X+a-5,Y+b);ctx.lineTo(X+a,Y+b-17);ctx.lineTo(X+a+5,Y+b);ctx.fill();ctx.fillStyle='#e6ecf8';ctx.beginPath();ctx.moveTo(X+a-3,Y+b);ctx.lineTo(X+a,Y+b-14);ctx.lineTo(X+a+3,Y+b);ctx.fill();}else{ctx.fillStyle='#0a0b12';ctx.fillRect(X+a-2,Y+b-2,5,4);if(c.st===1){ctx.fillStyle='#e6ecf8';ctx.fillRect(X+a-1,Y+b-5,3,4);}}}}
  if(t.k==='arrow')for(const l of t.l){if(vis(l.px,l.y)){const X=l.px*T,Y=l.y*T,on=l.cd>0;ctx.fillStyle='#14161f';ctx.fillRect(X+4,Y+5,24,22);ctx.fillStyle=on?'#6a4030':'#d8643a';ctx.fillRect(X+6,Y+(on?9:7),20,16);ctx.fillStyle='rgba(255,255,255,.25)';ctx.fillRect(X+6,Y+(on?9:7),20,2);}for(let x=l.x0;x<l.x1;x++)if(vis(x,l.y)&&x!==l.px){ctx.fillStyle=l.cd>2.2?'rgba(255,90,50,.4)':'rgba(216,100,58,.16)';ctx.fillRect(x*T+4,(l.y+.5)*T-1,T-8,3);}}
  if(t.k==='saw')for(const z of t.s){if(z.k==='orb'){if(!vis(Math.floor((z.X+z.R)/T),Math.floor(z.Y/T))&&!vis(Math.floor((z.X-z.R)/T),Math.floor(z.Y/T)))continue;ctx.strokeStyle='#0c0d14';ctx.lineWidth=7;ctx.beginPath();ctx.arc(z.X,z.Y,z.R,0,TAU);ctx.stroke();}else{const p0=(z.h?[z.a*T,(z.o+.5)*T]:[(z.o+.5)*T,z.a*T]),p1=(z.h?[z.b*T,(z.o+.5)*T]:[(z.o+.5)*T,z.b*T]);if(!vis(Math.floor(p0[0]/T),Math.floor(p0[1]/T))&&!vis(Math.floor(p1[0]/T),Math.floor(p1[1]/T)))continue;ctx.strokeStyle='#0c0d14';ctx.lineWidth=7;ctx.beginPath();ctx.moveTo(...p0);ctx.lineTo(...p1);ctx.stroke();}ctx.strokeStyle=z.st===1?'#ff5a3c':z.k==='dash'?'#94484a':'#4a5066';ctx.lineWidth=z.st===1?4:2;ctx.stroke();if(z.x===undefined)continue;ctx.save();if(z.st===1||z.st===2)glow(z.x,z.y-3,z.st===1?44:58,'255,70,40',.7);ctx.globalAlpha=1;ctx.translate(z.x+(z.st===1?Math.sin(rt*90)*2:0),z.y-3);ctx.rotate(rt*(z.st===2?34:z.st===3?1.5:z.st===1?26:z.k==='dash'?6:16));ctx.fillStyle='#161821';ctx.beginPath();for(let i=0;i<20;i++){const a=i*Math.PI/10,q=i%2?15:21;ctx.lineTo(Math.cos(a)*q,Math.sin(a)*q);}ctx.fill();ctx.fillStyle=z.st===1||z.st===2?'#ff9a7a':'#cdd5e6';ctx.beginPath();for(let i=0;i<20;i++){const a=i*Math.PI/10,q=i%2?13:18;ctx.lineTo(Math.cos(a)*q,Math.sin(a)*q);}ctx.fill();ctx.fillStyle='#d8433a';ctx.beginPath();ctx.arc(0,0,5,0,TAU);ctx.fill();ctx.restore();}
 }
}
function drawBarrel(b){const x=b.x,y=b.y,j=b.f>0?Math.sin(rt*90)*2:0;shadow(x,y,12);ctx.fillStyle='#160c0c';ctx.fillRect(x-12+j,y-29,24,31);ctx.fillStyle=b.f>0?'#fff':'#c2362c';ctx.fillRect(x-10+j,y-27,20,27);ctx.fillStyle='#e8604a';ctx.fillRect(x-10+j,y-27,6,27);ctx.fillStyle='#3a1a18';ctx.fillRect(x-10+j,y-20,20,3);ctx.fillRect(x-10+j,y-7,20,3);ctx.fillStyle='#ffcf4a';ctx.fillRect(x-3+j,y-16,6,7);}
function drawShots(){for(const s of shots)if(s.go){const d=Math.sign(s.v);ctx.strokeStyle='#2a1a12';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(s.x-d*20,s.y-14);ctx.lineTo(s.x,s.y-14);ctx.stroke();ctx.strokeStyle='#ffd9a0';ctx.lineWidth=2;ctx.stroke();ctx.fillStyle='#fff';ctx.beginPath();ctx.moveTo(s.x+d*7,s.y-14);ctx.lineTo(s.x,s.y-18);ctx.lineTo(s.x,s.y-10);ctx.fill();}}
function drawDark(){if(ftNow()!=='dark')return;const x=P.x-cam.x,y=P.y-cam.y-16,lit=P.fireT>0?1:0;darkL=(darkL||0)+((lit?1:0)-(darkL||0))*.25;const R=165+darkL*170,g=ctx.createRadialGradient(x,y,R*.35,x,y,R);g.addColorStop(0,'rgba(3,4,10,0)');g.addColorStop(1,'rgba(3,4,10,.88)');ctx.fillStyle=g;ctx.fillRect(0,0,VW,VH);}
let darkL=0;
/* ---------- things to pick up glow and float; leftovers sink into the floor ---------- */
const MG={
 scrap:g=>{g.ell(0,0,6,5,'#8e97ad');g.box(-2,-2,4,3,'#4a5168');g.box(-7,-1,2,3,'#8e97ad');g.box(5,-1,2,3,'#8e97ad');g.box(-1,-7,3,2,'#8e97ad');g.box(-1,5,3,2,'#8e97ad');},
 spring:g=>{for(let i=0;i<5;i++)g.box(-5+(i%2),-6+i*3,10,2,i%2?'#c9d6ea':'#6fd08c',1);},
 magp:g=>{g.box(-3,-6,7,12,'#6f8a6a');g.box(-3,-6,7,2,'#e0b84a');g.box(-2,-2,5,1,'#39483a',1);g.box(-2,1,5,1,'#39483a',1);},
 trigger:g=>{g.box(-6,-5,12,4,'#8fd09a');g.box(-1,-1,3,6,'#d9e4d9');g.box(-5,-1,2,5,'#5a8a62');g.box(3,-1,2,5,'#5a8a62');},
 barrel:g=>{g.box(-7,-2,14,5,'#a9b6c9');g.box(5,-3,3,7,'#6fd08c');g.box(-7,0,14,1,'#e8eef8',1);},
 lens:g=>{g.ell(0,0,6,6,'#4a5a70');g.ell(0,0,4,4,'#8fe6ff');g.box(-2,-2,2,2,'#ffffff',1);},
 stock:g=>{g.box(-7,-3,8,3,'#a8703e');g.box(-1,-3,7,7,'#8a5a30');g.box(5,-3,2,8,'#5a3a20');},
 choke:g=>{g.ell(0,0,6,5,'#9fb0a4');g.ell(0,0,3,2.4,'#1c2420');},
 loader:g=>{g.ell(0,0,6,6,'#7d8a9e');for(const[a,b]of[[-3,-3],[2,-3],[-3,2],[2,2]])g.box(a,b,2,2,'#ffd36b',1);},
 warhead:g=>{g.box(-5,-2,8,5,'#8fa0b4');g.ell(4,0,3.4,2.6,'#ff6a4a');g.box(-7,-4,2,9,'#6fd08c');},
 powder:g=>{g.box(-5,-5,10,11,'#7a5434');g.box(-5,-3,10,1,'#d9a84a',1);g.box(-5,3,10,1,'#d9a84a',1);g.box(-2,-1,4,3,'#ffb35a',1);},
 tube:g=>{g.box(-7,-3,14,7,'#6f9150');g.box(-8,-4,2,9,'#d9e4c0');g.box(6,-4,2,9,'#d9e4c0');},
 steel:g=>{g.box(-7,-2,14,6,'#aebbd0');g.box(-6,-3,12,2,'#eef4ff');},
 grip:g=>{g.ell(0,0,6,5,'#b5713e');g.ell(0,0,3,2.2,'#5a331a');g.box(3,2,5,3,'#b5713e');},
 prec:g=>{g.ell(0,0,6,6,'#4f97ff');for(const[a,b]of[[-7,-1],[5,-1],[-1,-7],[-1,5]])g.box(a,b,3,3,'#8fc0ff');g.ell(0,0,2.4,2.4,'#eaf3ff');},
 alloy:g=>{g.box(-7,-1,14,6,'#a45cff');g.box(-5,-4,10,3,'#e0c4ff');},
 frag:g=>{g.box(-2,-7,4,13,'#c08bff');g.box(-4,-3,8,6,'#e6ccff');g.box(1,-5,2,4,'#ffffff',1);},
 core:g=>{g.ell(0,0,7,7,'#ff9d3c');g.ell(0,0,4,4,'#ffe08a');g.box(-1,-1,2,2,'#ffffff',1);}
};
const matArt=k=>artC['mg'+k]||(artC['mg'+k]=paint(22,22,11,11,MG[k]));
/* one dimmed copy per picture, for what is baked into the floor */
const dimC=new WeakMap();
function dimArt(a){let c=dimC.get(a);if(!c){c=document.createElement('canvas');c.width=a.width;c.height=a.height;c.ox=a.ox;c.oy=a.oy;const q=c.getContext('2d');q.drawImage(a,0,0);q.globalCompositeOperation='source-atop';q.fillStyle='rgba(12,14,24,.52)';q.fillRect(0,0,a.width,a.height);dimC.set(a,c);}return c;}
function scorch(x,y,r){
 r=Math.min(r,54);const g=fx.createRadialGradient(x,y,1,x,y,r);g.addColorStop(0,'rgba(10,9,12,.34)');g.addColorStop(.45,'rgba(12,11,14,.2)');g.addColorStop(1,'rgba(12,11,14,0)');fx.save();fx.translate(0,y*.4);fx.scale(1,.6);fx.fillStyle=g;fx.beginPath();fx.arc(x,y,r,0,TAU);fx.fill();fx.restore();
 for(let i=Math.round(r/4);i--;){const a=rnd(0,TAU),q=rnd(r*.4,r*1.15);fx.fillStyle='rgba(12,11,14,.32)';fx.fillRect(Math.round(x+Math.cos(a)*q),Math.round(y+Math.sin(a)*q*.6),ri(1,3),ri(1,2));}
}
function glowSpot(x,y,c,r){ctx.globalAlpha=.3+.1*Math.sin(rt*4+x);ctx.fillStyle=c;ell(x,y+1,r,r*.45);ctx.fill();ctx.globalAlpha=1;}
/* ---------- settings ---------- */
let setBack='play',bgm=Object.assign({on:true,vol:.35},store.get('wipeout_bgm')),wipeAsk='';
function openSet(from){setBack=from;homeAsk=0;bindW=null;bindM='';for(const k in keys)keys[k]=false;mouse.l=mouse.r=false;openUI('set');}
function closeSet(){wipeAsk='';bindW=null;if(setBack==='play')closeUI();else openUI(setBack);}
function wipeAll(){for(const k of['wipeout3_run','wipeout_rec','wipeout3_best','wipeout_meta','wipeout_tips'])store.del(k);rec={};tips={};meta=metaNew();}
const wipeAllT=()=>'층 기록, 별, 환생을 모두 삭제. 다른 게임은 그대로'+(!ADMIN&&ON().site&&!ON().guest?'<br>계정에서도 지워져 다른 PC도 1층부터. 랭킹은 남음':'');
/* signed in: the emptied record goes to the account right away, so the old one cannot come back */
async function wipeSync(){const on=ON();if(ADMIN||!on.site||on.guest)return;try{await on.site(null);say('전멸전 기록을 지웠습니다',2.4);}catch(e){say('이 기기에서는 지웠습니다. 계정에서도 지우려면 Esc를 누르고 저장을 눌러 주세요',5);}}
const sw=(k,on,l)=>`<button data-a="sw" data-v="${k}" class="swi ${on?'on':''}" role="switch" aria-checked="${!!on}" aria-label="${l}">${on?'켜짐':'꺼짐'}</button>`;
const settingsHTML=()=>`<div class="head"><div class="top"><h1>설정</h1><button class="go" data-a="setClose" data-key="Escape">${setBack==='play'?'계속하기':'돌아가기'} <kbd>Esc</kbd></button></div></div>
 ${setBack!=='title'?`<div class="row svr"><button class="buy" data-a="saveNow">저장</button><button data-a="home">${homeAsk?'이번 층은 처음부터 다시 합니다. 나갈까요?':'홈으로'}</button><button data-a="toBind">키 설정 보기</button><span class="syncMsg dim" role="status">${esc(syncT)}</span></div>`:'<div class="row svr"><button data-a="toBind">키 설정 보기</button></div>'}<div class="cols"><div><h3>소리</h3>
 <div class="ln set"><div class="nm"><b>효과음</b></div><div class="vl"><input id="sVol" type="range" min="0" max="100" value="${Math.round(vol*100)}" aria-label="효과음 크기"></div>${sw('sfx',vol>0,'효과음')}</div>
 <div class="ln set"><div class="nm"><b>배경음악</b></div><div class="vl"><input id="sBgm" type="range" min="0" max="100" value="${Math.round(bgm.vol*100)}" aria-label="배경음악 크기"></div>${sw('bgm',bgm.on,'배경음악')}</div>
 <h3>화면과 조작</h3>
 <div class="ln set"><div class="nm"><b>화면 흔들림</b></div><div class="vl"><input id="sShk" type="range" min="0" max="100" value="${Math.round(shk*100)}" aria-label="화면 흔들림"></div></div>
 <div class="ln set"><div class="nm"><b>자동 사격</b></div><div class="vl">사거리 안의 적을 알아서 쏨 <kbd>${kn('auto')}</kbd></div>${sw('auto',auto,'자동 사격')}</div>
 <div class="ln set"><div class="nm"><b>사거리 표시</b></div><div class="vl"><kbd>${kn('range')}</kbd></div>${sw('range',showR,'사거리 표시')}</div>
 <div class="ln set"><div class="nm"><b>도움말</b></div><div class="vl"><button data-a="tipsAgain">${tips.onb?'1층 안내 다시 보기':'다음 1층에서 나옵니다'}</button></div>${sw('help',helpOn,'도움말')}</div>
 ${ADMIN?`<h3>개발용</h3>
 <div class="ln set"><div class="nm"><b>자동 플레이</b></div><div class="vl">싸우고, 강화하고, 다음 층까지 알아서 감. 기록에는 안 남음 <kbd>F8</kbd></div>${sw('bot',bot.on,'자동 플레이')}</div>
 <div class="ln set"><div class="nm"><b>배속</b></div><div class="vl"><kbd>F9</kbd></div><span class="bulk">${[1,2,4].map(n=>`<button data-a="spd" data-v="${n}" class="${bot.x===n?'on':''}" aria-pressed="${bot.x===n}">×${n}</button>`).join('')}</span></div>`:''}
 </div><div>${padHTML()}<h3>초기화</h3>
 <div class="ln set tall"><div class="nm"><b>이번 판</b></div><div class="vl">장비와 층을 지우고 1층부터. 층 기록, 별, 환생은 남음</div><button data-a="wipe" data-v="run">${wipeAsk==='run'?'정말 지울까요?':'처음부터'}</button></div>
 <div class="ln set tall"><div class="nm"><b>전멸전 기록</b></div><div class="vl">${wipeAllT()}</div><button class="bad" data-a="wipe" data-v="all">${wipeAsk==='all'?'정말 삭제할까요?':'전멸전 기록 삭제'}</button></div>
 ${P&&run&&store.get('wipeout3_run')?codeHTML():''}</div></div>${bindHTML()}`;
/* ---------- music: made on the spot, layers join as the fight heats up ---------- */
const MU={g:null,n:0,t:0,lv:0,f:null,id:0};
const NT=m=>55*Math.pow(2,m/12);
function musicOn(){
 if(!AC||MU.g)return;MU.g=AC.createGain();MU.g.gain.value=0;MU.f=AC.createBiquadFilter();MU.f.type='lowpass';MU.f.frequency.value=900;MU.g.connect(AC.destination);MU.f.connect(MU.g);
 const b=AC.createBuffer(1,AC.sampleRate*.3,AC.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;MU.nz=b;MU.t=AC.currentTime+.1;MU.id=setInterval(musicTick,90);
}
function tone1(f,t,len,v,type,dst,slide){const o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(slide)o.frequency.exponentialRampToValueAtTime(slide,t+len*.7);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+len);o.connect(g);g.connect(dst||MU.f);o.start(t);o.stop(t+len+.03);}
function noise1(t,len,v,hp){const s=AC.createBufferSource(),g=AC.createGain(),h=AC.createBiquadFilter();s.buffer=MU.nz;h.type='highpass';h.frequency.value=hp;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+len);s.connect(h);h.connect(g);g.connect(MU.g);s.start(t,Math.random()*.1,len);}
function heat(){if(!P||state!=='play')return 0;if(lock||enemies.some(e=>(e.big||e.mini)&&e.awake&&!e.dead))return 3;let n=0;for(const e of enemies)if(e.awake&&!e.dead)n++;return n>6?2:n>1?1:0;}
function musicTick(){
 if(!AC||AC.state!=='running')return;const want=bgm.on&&state!=='pause'&&!document.hidden?bgm.vol*(state==='play'?.5:.3):0;MU.g.gain.setTargetAtTime(want,AC.currentTime,.25);if(want<=0){MU.t=AC.currentTime+.1;return;}
 const h=heat();MU.lv+=(h-MU.lv)*(h>MU.lv?.25:.03);const lv=Math.round(MU.lv);MU.f.frequency.setTargetAtTime([650,1100,1700,2400][lv],AC.currentTime,.4);
 if(MU.t<AC.currentTime)MU.t=AC.currentTime+.05;
 while(MU.t<AC.currentTime+.24){
  const s=MU.n%16,bar=Math.floor(MU.n/16),sp=60/[84,104,116,132][lv]/4,root=[0,0,-4,-2,0,0,3,-2][bar%8]+[0,2,-2,3,-3][Math.floor((floorN-1)/10)%5],t=MU.t;
  if(s===0&&bar%2===0){for(const q of[12,19,15+(bar%8===6?1:0)]){tone1(NT(root+q),t,sp*30,.05,'triangle');tone1(NT(root+q)*1.005,t,sp*30,.035,'sawtooth');}}
  if([0,6,10].includes(s)||lv>1&&s%2===0)tone1(NT(root-12+(lv>1&&s===14?3:0)),t,sp*1.7,lv?.2:.13,'sawtooth');
  if(!lv&&(s===4||s===11)&&(bar*7+s)%3)tone1(NT(root+24+[0,3,7,10][(bar+s)%4]),t,sp*6,.045,'sine');
  if(lv&&(s%8===0||lv>1&&s%4===0||lv>2&&s===14))tone1(120,t,.2,.5,'sine',MU.g,42);
  if(lv>1&&s%8===4)noise1(t,.13,.16,1400);if(lv&&s%4===2||lv>2)noise1(t,.035,.05,7000);
  if(lv>1&&s%2===0){const a=[0,7,12,15,19,15,12,7];tone1(NT(root+12+a[(s/2+bar)%8]),t,sp*1.3,.055,'square');}
  if(lv>2&&s%4===0)tone1(NT(root+24+[0,1,0,3][(s/4+bar)%4]),t,sp*2.4,.05,'sawtooth');
  MU.t+=sp;MU.n++;
 }
}
/* ---------- self-play, for development ---------- */
const bot={on:false,x:1,k:0,df:null,tg:null,at:0,nr:null,ls:0,lx:0,ly:0};
function botToggle(){bot.on=!bot.on;bot.df=bot.tg=null;bot.at=performance.now()+900;for(const k in keys)keys[k]=false;P&&(P.fireB=0);if(cur&&bot.on)cur.bot=1;say(bot.on?'자동 플레이 켜짐 (F8로 끄기, F9 배속)':'자동 플레이 꺼짐',2);}
/* enemies and traps worth sidestepping */
function botDodge(){const p=P;
 for(const e of enemies)if(e.act==='snipe'&&e.actT<.16&&!e.dead&&hyp(e.x-p.x,e.y-p.y)<760){const a=e.aim,c=(p.x-e.x)*Math.sin(a)-(p.y-e.y)*Math.cos(a);if(Math.abs(c)<16){if(p.dashCd<=0){const u=Math.sin(a),v=-Math.cos(a);keys.KeyD=u>.4;keys.KeyA=u<-.4;keys.KeyS=v>.4;keys.KeyW=v<-.4;dash();}return[Math.sin(a),-Math.cos(a)];}}
 for(const b of barrels)if(b.mine&&hyp(b.x-p.x,b.y-p.y)<44)return[p.x-b.x||1,p.y-b.y];
 {let bt=.42,bx=null;for(const b of ebullets){const x=p.x-b.x,y=p.y-b.y,v=hyp(b.vx,b.vy)||1,t=(x*b.vx+y*b.vy)/(v*v);if(t<0||t>bt||t>b.life)continue;const c=(x*b.vy-y*b.vx)/v;if(Math.abs(c)<17){bt=t;bx=[b.vy/v*(c>=0?1:-1),-b.vx/v*(c>=0?1:-1),t,b.dmg];}}
  for(const a of axes)if(a.fly){const x=p.x-a.x,y=p.y-a.y,cx=Math.cos(a.a),cy=Math.sin(a.a),t=(x*cx+y*cy)/430,c=x*cy-y*cx;if(t>0&&t<bt&&Math.abs(c)<24){bt=t;bx=[cy*(c>=0?1:-1),-cx*(c>=0?1:-1),t,a.dmg];}}
  if(bx){if(bx[2]<.12&&bx[3]>p.maxHp*.05&&p.dashCd<=0){const q=.4;keys.KeyD=bx[0]>q;keys.KeyA=bx[0]<-q;keys.KeyS=bx[1]>q;keys.KeyW=bx[1]<-q;dash();}return bx;}}
 for(const t of traps){if(t.k==='spike')for(const c of t.c)if(c.st===1&&c.c.some(z=>hyp((z[0]+.5)*T-p.x,(z[1]+.5)*T-p.y)<26)){const m=c.c.reduce((a,z)=>[a[0]+(z[0]+.5)*T/c.c.length,a[1]+(z[1]+.5)*T/c.c.length],[0,0]);return[p.x-m[0]||1,p.y-m[1]];}}
 for(const e of enemies)if(e.type==='bomber'&&!e.dead&&e.act==='fuse'&&hyp(e.x-p.x,e.y-p.y)<100)return[p.x-e.x||1,p.y-e.y];for(const b of booms)if(hyp(b.x-p.x,b.y-p.y)<100)return[p.x-b.x||1,p.y-b.y];for(const l of lobs)if(l.dur-l.t<.5&&hyp(l.x-p.x,l.y-p.y)<l.r+14)return[p.x-l.x||1,p.y-l.y];for(const b of barrels)if(b.f>0&&hyp(b.x-p.x,b.y-p.y)<110)return[p.x-b.x||1,p.y-b.y];for(const t of traps)if(t.k==='saw')for(const z of t.s)if(z.x!==undefined&&hyp(z.x-p.x,z.y-p.y)<62)return[z.h?0.01:p.x-z.x||1,z.h?p.y-z.y||1:0.01];return null;}
function botPlay(){
 const p=P,B=bot;cur.bot=1;B.k++;for(const k of['KeyW','KeyA','KeyS','KeyD'])keys[k]=false;let vx=0,vy=0;
 if(menu)return totemPick(menu.job?(floorN%3):p.hp>p.maxHp*.7&&menu.s.tries>1?1:0);if(p.guns.knife&&p.ult>=ULT&&B.k%20===0&&enemies.filter(e=>!e.dead&&e.awake&&hyp(e.x-p.x,e.y-p.y)<330&&los(p.x,p.y,e.x,e.y)).length>(p.hp<p.maxHp*.5?1:4))return ultGo();if(cur.mag>0&&B.k%60===0&&(pickups.length>22||p.hp<p.maxHp*.4&&pickups.some(k=>k.k==='hp')))magnet();{const o=fixable();if(o&&o.hp<65&&!(o.fc>0)&&!(o.fx>0))o.fx=.01;}if(offer)answer(!p.slots.includes(null)&&avgLv(p.guns[offer.id],offer.id)>=3||!!WP[offer.id].mel);
 const best=i=>{const id=p.slots[i];if(!id)return-1;const g=p.guns[id],s=ws(id);if(g.res+g.mag<=0&&WP[id].res)return-1;const e=B.nr;let v=(id==='pistol'?.25:1)*(1+avgLv(g,id)*.05);if(e&&!e.dead){const d=hyp(e.x-p.x,e.y-p.y);v*=aff(e,TY[id],'gun')*(d<s.eff*1.15?1:.5);}return v;};
 if(!p.carry&&p.rel<=0&&B.k%24===0){let b=p.cur,bv=best(b)*1.25;for(let i=0;i<3;i++)if(best(i)>bv){bv=best(i);b=i;}if(b!==p.cur)selectSlot(b);}
 const s=ws(curId());let near1=null,nd=1e9;for(const e of enemies){if(e.dead||!e.awake||e.type==='thief')continue;const d=hyp(e.x-p.x,e.y-p.y)*(e.sab?.4:1);if(d<nd){nd=d;near1=e;}}
 if(near1)nd=hyp(near1.x-p.x,near1.y-p.y);B.nr=near1;const vis=near1&&nd<Math.max(460,s.eff)&&los(p.x,p.y,near1.x,near1.y),hold=subs.find(q=>q.on&&q.k==='hold'&&!q.st),bc=hold&&objs.find(o=>o.s===hold)||objs.find(o=>o.k==='site'&&o.on&&!o.off),plant=objs.find(o=>o.pt>0&&!o.off&&!o.on);
 if(p.hp<p.maxHp*.35&&p.bag.med)useBag('med');if(WP[curId()].res&&p.guns[curId()].res<resMax(curId())*.2&&p.bag.am[curId()])useBag('ammo');
 if(plant){}
 else if(vis&&!(bc&&hyp(bc.x-p.x,bc.y-p.y)>190)){
  mouse.x=near1.x-cam.x;mouse.y=near1.y-cam.y-18;if(nd<s.eff*1.05)p.fireB=.12;
  const dx=(near1.x-p.x)/nd,dy=(near1.y-p.y)/nd,rush=RUSH[curId()],want=rush?s.eff*.45:Math.min(s.eff*.72,240),k=nd<want*.85?-1:nd>want*1.2?1:0,z=Math.floor(B.k/80)%2?1:-1;vx=dx*k-dy*.8*z;vy=dy*k+dx*.8*z;
  if(nd<66&&!p.carry)slash();if(bladeReady()&&p.dashCd<=0&&nd>34&&nd<118&&!near1.big&&!lock){keys.KeyD=dx>.3;keys.KeyA=dx<-.3;keys.KeyS=dy>.3;keys.KeyW=dy<-.3;dash();}
  if(rush&&nd>150&&nd<330&&p.dashCd<=0&&p.hp>p.maxHp*.4){keys.KeyD=dx>.3;keys.KeyA=dx<-.3;keys.KeyS=dy>.3;keys.KeyW=dy<-.3;dash();}
  if(p.gren&&nd<270&&nd>140&&B.k%30===0){let n=0;for(const e of enemies)if(!e.dead&&hyp(e.x-near1.x,e.y-near1.y)<95)n++;if(n>3)throwGrenade();}
  if((near1.act==='slam'&&nd<135||near1.act==='leap'||near1.act==='aim'||near1.act==='hookUp')&&near1.actT<.24){keys.KeyD=-dy>0;keys.KeyA=-dy<0;keys.KeyS=dx>0;keys.KeyW=dx<0;dash();}
 }else{
  if(B.k%12===0||!B.df){const D=bfs(Math.floor(p.x/T),Math.floor(p.y/T)),at=o=>D[idx(Math.floor(o.x/T),Math.floor(o.y/T))];let c,g=null,bd=1e9;
   if(bc)c=[bc];else if(p.carry||ally)c=[home];else if(p.parcel)c=objs.filter(o=>o.k==='trader');else c=[...(lock?[]:boxes.filter(b=>!b.open)),...enemies.filter(e=>!e.dead&&e.type!=='warden'&&e.type!=='orb'||e.type==='orb'),...objs.filter(o=>!o.off&&o.k!=='trader'&&!(o.k==='fire'&&p.hp>p.maxHp*.6)&&!(o.k==='anvil'&&(repCost().n<30||p.gold<repCost().g||p.mats.scrap<repCost().s))&&!(o.k==='totem'&&(ally||p.carry||(roomOf(o)&&enemies.some(e=>!e.dead&&inRoom(roomOf(o),e,1.6))))))];
   for(const o of c){const d=at(o);if(d>=0&&d<bd){bd=d;g=o;}}if(!g&&exitPos)g=exitPos;B.tg=g;B.df=g?bfs(Math.floor(g.x/T),Math.floor(g.y/T)):null;}
  if(B.df&&B.tg){const x=Math.floor(p.x/T),y=Math.floor(p.y/T),c=B.df[idx(x,y)];let b=null;if(c<=1)b=[B.tg.x,B.tg.y];else{let bw=1e9;for(const[i,j]of[[1,0],[-1,0],[0,1],[0,-1]])if(!isWallT(x+i,y+j)&&B.df[idx(x+i,y+j)]===c-1){const h=tiles9.get(idx(x+i,y+j)),w=h&&h.s===2?9:0;if(w<bw){bw=w;b=[(x+i+.5)*T,(y+j+.5)*T];}}}if(b){vx=b[0]-p.x;vy=b[1]-p.y;if(hyp(vx,vy)<4)vx=vy=0;}}
  const n=near();if(n&&!p.carry&&(n===B.tg||!objs.includes(n)))interact();else if(exitPos&&B.tg===exitPos&&hyp(exitPos.x-p.x,exitPos.y-p.y)<44&&!p.carry)interact();
  if(state!=='play')return;
 }
 const dg=botDodge();if(dg){vx=dg[0];vy=dg[1];}
 /* unstick: if nothing has moved for a while, wander */
 if(hyp(p.x-B.lx,p.y-B.ly)>34){B.lx=p.x;B.ly=p.y;B.ls=0;}else if(++B.ls>420&&!lock&&!bc&&!plant){const a=B.k*.02;vx=Math.cos(a);vy=Math.sin(a);if(B.ls>560){B.ls=0;B.df=null;}}
 const q=.3*Math.max(Math.abs(vx),Math.abs(vy));if(vx>q)keys.KeyD=true;if(vx<-q)keys.KeyA=true;if(vy>q)keys.KeyS=true;if(vy<-q)keys.KeyW=true;
}
function botShop(){
 const p=P,list=[p.slots[0],p.slots[1],p.melee,p.guns.knife&&'knife'].filter(Boolean);act('bulk',1);if(p.hp<p.maxHp*.7)act('heal',Math.round(35+8*floorN));if(p.guns[p.melee].dur<ws(p.melee).durMax*.5)act('repair');
 for(let i=shelfW.length;i--;)if(!p.guns[shelfW[i]]&&p.gold>gunPrice(shelfW[i])*(p.slots.includes(null)?1:2.5)&&(!WP[shelfW[i]].mel||shelfW[i]==='knife')){const id=shelfW[i];act('buyW',i);break;}
 for(let q=0;q<4;q++){shelf.forEach((m,i)=>{if(!m.sold&&p.gold>400&&p.gold>matPrice(m.k)*m.n*5&&(MAT[m.k].g!==1||list.some(id=>WP[id].mods.some(k=>MOD[k].m===m.k))))act('buyM',i);});if(p.gold>rerollCost()*20)act('reroll');else break;}
 if(p.slots.includes(null)){const id=MAINS.find(id=>p.guns[id]&&!p.slots.includes(id));if(id)p.slots[p.slots.indexOf(null)]=id;}
 const TR=['hp','dmg','rate','armor','hp','crit','critD','regen'];let ti=floorN%8;
 for(let q=0;q<400;q++){let b=null;for(const id of list)for(const m of WP[id].mods){const c=modCost(id,m);if(!c||!can(c))continue;const L=p.guns[id].lv[m],v=(['dmg','rate','head','bolt','mdmg','mag'].includes(m)?1.5:1)*(L%5===4?1.8:1)*(id===p.melee?.6:1)/c.gold;if(!b||v>b.v)b={id,m,v,c};}
  const s=STATS.find(x=>x.k===TR[ti%8]),sc=statCost(s);if(b&&(b.c.gold<=sc*1.5||!statCan(s))){sel=b.id;act('mod',b.m);}else if(statCan(s)){act('stat',s.k);ti++;}else break;}
 for(const id of list)for(const k in WP[id].sp)if(k!==p.guns[id].sp){sel=id;act('sp',k);}
 if(p.gold>packCost()*2&&p.slots[0]&&WP[p.slots[0]].res)act('bagA',p.slots[0]);if(p.gold>medCost()*2)act('bagM');
}
function botUI(now){
 if(!bot.on||now<bot.at)return;const w=1100/bot.x;bot.at=now+w;
 if(state==='clear'){while(run.gift)takeGift(run.gift.o[0]);act('shop');}else if(state==='over'){if((run.dn||0)>1){run.th=thEase();run.thL=1;}act('shopD');}else if(state==='shop'){botShop();bot.at=now+w*1.6;setTimeout(()=>{if(bot.on&&state==='shop'){bot.df=null;act('next');}},w);}
 else if(state==='title')act(store.get('wipeout3_run')?'load':'new','yes');
}
/* ---------- 1.0: foes sent by a mission leave with it ---------- */
function vanish(f){let n=0;for(const e of enemies)if(!e.dead&&f(e)){e.dead=true;n++;if(e.axe)e.axe.done=true;puff(e.x,e.y,8,90,'#ff9d3c',8);}if(n){for(const b of ebullets)b.life=0;for(const l of lobs)l.done=true;for(const a of axes)a.done=true;}return n;}
/* neighbouring rooms must not be a long march apart: dig a way between the worst pairs, or open a plug that sits there already */
function shorten(open,secs,links){
 const c0=r=>idx(r.cx,r.cy),keep=secs.concat(rooms.filter(r=>r.boss)),l=open.filter(r=>!r.boss),skip=new Set();
 const hits=(x0,x1,y0,y1)=>keep.some(r=>x0<r.x+r.w+2&&x1>=r.x-2&&y0<r.y+r.h+2&&y1>=r.y-2)||cracks.some(c=>c.c.some(([x,y])=>x>=x0-2&&x<=x1+2&&y>=y0-2&&y<=y1+2));
 for(let n=0;n<9;n++){
  let best=null,bs=1;for(let i=0;i<l.length;i++){const D=bfs(l[i].cx,l[i].cy);for(let j=i+1;j<l.length;j++){const a=l[i],b=l[j],gx=Math.max(0,a.x-b.x-b.w,b.x-a.x-a.w),gy=Math.max(0,a.y-b.y-b.h,b.y-a.y-a.h),d=Math.abs(a.cx-b.cx)+Math.abs(a.cy-b.cy),k=i+','+j;if(gx+gy>22||skip.has(k))continue;const s=D[c0(b)]/(d*1.7+14);if(s>bs){bs=s;best=[a,b,k];}}}
  if(!best)return;const[a,b,k]=best;let done=false;
  for(const o of RNG()<.5?[0,1]:[1,0]){
   const x0=Math.min(a.cx,b.cx),x1=Math.max(a.cx,b.cx)+1,y0=Math.min(a.cy,b.cy),y1=Math.max(a.cy,b.cy)+1,hy=o?a.cy:b.cy,vx=o?b.cx:a.cx;
   if(hits(x0,x1,hy,hy+1)||hits(vx,vx+1,y0,y1))continue;carve(x0,hy,x1-x0+1,2);carve(vx,y0,2,y1-y0+1);done=true;break;}
  if(!done){skip.add(k);}
 }
}
/* maps: 1 bought at the rest stop (rooms and ways), 2 found (cracked walls and the hidden room too) */
const mapCost=()=>Math.round(40+8*run.top);
function drawKnown(){
 const m=fl(floorN).map;if(!m)return;const D=bfs(Math.floor(home.x/T),Math.floor(home.y/T)),sec=rooms.find(r=>r.secret);
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=idx(x,y);if(explored[i])continue;if(D[i]>=0){mx2.fillStyle='#46587a';mx2.fillRect(x,y,1,1);}else if(m>1&&sec&&!grid[i]&&x>=sec.x&&x<sec.x+sec.w&&y>=sec.y&&y<sec.y+sec.h){mx2.fillStyle='#8a5aa8';mx2.fillRect(x,y,1,1);}}
}
function findMap(){const f=fl(floorN);if((f.map||0)<2){f.map=2;drawKnown();}addText(P.x,P.y-64,'지도 획득!','#ffe6a0',1);say('이 층 지도를 찾았다! 금 간 벽과 비밀방까지 표시됩니다',2.6);sfx('rare');light(P.x,P.y-20,180,'255,225,150',.4);}
const mapDrop=(e,q)=>{if((fl(floorN).map||0)<2&&!cur.mapD&&!cur.goal&&Math.random()<q*(e.pay===undefined?1:e.pay)){cur.mapD=1;drop(e.x,e.y,'map',1);}};
/* ---------- 1.0: outfits, looks only ---------- */
const sStars=()=>Object.values(rec).reduce((a,r)=>a+(r.stars||0),0),sBoss=n=>()=>!!(rec[n]&&rec[n].stars>0);
const SKIN={
 player:{n:'신병',t:'처음부터',ok:()=>true},
 s_band:{n:'정글 용병',t:'5층 보스 처치',ok:sBoss(5)},
 s_girl:{n:'돌입대원',t:'별 25개',ok:()=>sStars()>=25,st:25},
 s_suit:{n:'방열복',t:'10층 보스 처치',ok:sBoss(10)},
 s_ghil:{n:'위장복',t:'별 50개',ok:()=>sStars()>=50,st:50},
 s_bomb:{n:'폭파 전문가',t:'15층 보스 처치',ok:sBoss(15)},
 s_vet:{n:'백전노장',t:'환생 한 번',ok:()=>meta.re>0},
 s_blk:{n:'그림자 대원',t:'위협도 10 넘게 보스 처치',ok:()=>Object.values(rec).some(r=>r.tb>=10)}};
let skinSel=store.get('wipeout_skin');
const skinK=()=>SKIN[skinSel]&&SKIN[skinSel].ok()?skinSel:'player',skinsOn=()=>Object.keys(SKIN).filter(k=>SKIN[k].ok());
Object.assign(LOOK,{
 s_vet:{K:1,skin:'#d9a07a',hair:'#dfe3ee',beard:'#dfe3ee',top:'#3a3f52',vest:'#6b2b2f',leg:'#2c3040',deco(g,y,hy,back){g.box(-5.4,y-12.6,3,2.4,'#ffcf4a');g.box(3,y-12.6,3,2.4,'#ffcf4a');if(!back){g.box(3.4,hy-1.6,2.8,2.6,'#1b1220',1);g.box(-5.6,hy-3,11.8,.9,'#1b1220',1);for(const x of[-3,-.6,1.8])g.box(x,y-9.6,1.4,1.4,'#ffd54f',1);}else g.ell(0,y-7,5.6,5.6,'#8a2f35');}},
 s_blk:{K:1,skin:'#e8b98e',top:'#23262f',vest:'#15171e',leg:'#1c1e27',scarf:'#8a1f2a',deco(g,y,hy,back){g.ell(0,hy,6.9,6.4,'#1c1f28',back?null:(x,z)=>z<-.28||z>.22||x<-.5);if(!back){g.box(-.4,hy-1.6,6.6,3,'#0c0e14',1);g.box(.4,hy-1,2,1.6,'#5cff9a',1);g.box(3.6,hy-1,2,1.6,'#5cff9a',1);}else g.box(-4,y-13,2,11,'#8d97b2');g.box(-6.8,hy-2.2,13,1,'#8a1f2a',1);}},
 s_band:{K:1,skin:'#d99a68',hair:'#2e2226',top:'#d99a68',leg:'#4f5a34',hat:'band',hc:'#d9372c',deco(g,y,hy,back){if(!back){for(let i=0;i<6;i++)g.box(-4+i*1.5,y-11.4+i*1.1,2,2,i%2?'#f2c94c':'#8a5a2c',1);g.box(-4.6,y-6.6,9.2,1.2,'#3a2a22');}else for(let i=0;i<6;i++)g.box(4-i*1.5,y-11.4+i*1.1,2,2,'#8a5a2c',1);g.ell(-6.2,hy+4,1.8,4,'#2e2226');}},
 s_girl:{K:1,skin:'#f7cda6',hair:'#b5402e',top:'#24606b',vest:'#2b3450',leg:'#2a2f42',deco(g,y,hy,back){g.ell(-5.6,hy+2.2,2.3,4.4,'#b5402e');if(back){g.ell(5.6,hy+2.2,2.3,4.4,'#b5402e');g.ell(0,hy+3.2,6.4,3.4,'#b5402e');}else{g.ell(6.2,hy+1.6,1.3,3.6,'#b5402e');g.box(1.2,hy+3,3,1,'#c8404a',1);g.box(-3.4,hy-1.4,1,1,'#2a1a26',1);g.box(-3,y-7.4,3,1.6,'#ff7f50',1);g.box(1,y-7.4,3,1.6,'#ff7f50',1);}}},
 s_suit:{K:1,skin:'#e8c23a',top:'#e0702a',leg:'#a84c1e',deco(g,y,hy,back){g.ell(0,y-8,6.4,5.4,'#e0702a');g.box(-4,y-7,8,1.4,'#f6e27a',1);g.ell(0,hy,7.6,7.2,'#e0702a');if(back){g.box(-5,y-13,4,9,'#8f99b0');g.box(1,y-13,4,9,'#8f99b0');g.box(-1,y-11,2,2,'#3a4052',1);}else{g.ell(1.6,hy+.2,5.2,4,'#2a3a52');g.box(0,hy-2,4,1,'#9fe8ff',1);g.box(0,hy-1,1,2,'#9fe8ff',1);g.ell(2.4,hy+5,2.2,1.6,'#3a4052');}}},
 s_ghil:{K:1,skin:'#c79468',top:'#4c6838',leg:'#3d4a2a',deco(g,y,hy,back){const c=['#5f7a3c','#3f5a2c','#7a8a44','#4c6838'],P0=[[-6,-6],[-3,-8],[1,-8.4],[4.6,-6.6],[-7,-2],[-6.4,2],[6.6,-3.4],[-1,-5.4],[-5,5.5],[5.4,6]];for(const[i,q]of P0.entries())g.ell(q[0],hy+q[1],2.9,2.2,c[i%4]);if(back)for(const[i,q]of[[-3,0],[2,-1],[0,3],[4,2],[-4,3],[0,-3]].entries())g.ell(q[0],hy+q[1],3,2.6,c[i%4]);for(const[i,q]of[[-5,-10],[4.6,-10],[-3,-5.6],[3.4,-6]].entries())g.ell(q[0],y+q[1],2.4,2,c[(i+1)%4]);if(!back)g.box(1,hy+1.6,5,1,'#33421f',1);g.box(-6,hy-9.6,1,2,'#c9b45a',1);}},
 s_bomb:{K:1,skin:'#e0a67e',beard:'#5a3a28',top:'#6a5a3a',vest:'#8a2f2a',leg:'#3d3a34',deco(g,y,hy,back){for(const[x,z]of[[-7.4,-15],[-8.6,-10]]){g.ell(x,y+z,2.7,2.7,'#343a4e');g.box(x-.4,y+z-4.4,1,2,'#ffb02e',1);}if(back){g.box(-5,y-13,10,9,'#6b5130');for(const x of[-3,1])g.box(x,y-15,3,9,'#d8433a');}else for(const x of[-3,-.4,2.2])g.box(x,y-10,2,4,'#e8584a');g.ell(0,hy-1,7,6.2,'#5a6a3e',(x,z)=>z<-.12);g.box(-7.2,hy-2.4,14.4,1.4,'#465432');if(!back){g.box(-1,hy-5,3,2,'#6fd8ff',1);g.box(3,hy-5,3,2,'#6fd8ff',1);}}}
});
function skinHTML(){
 const c=skinK(),n=sStars();return`<p class="dim">겉모습만 바뀝니다. 능력치와 맞는 크기는 모두 같습니다. 모은 별 ${n}개.</p><div class="skins">${Object.keys(SKIN).map(k=>{const s=SKIN[k],ok=s.ok(),p=pic('f'+k+'a',body(k,4,false,0,0)),q=pic('b'+k,body(k,4,true,0,0));return`<button class="sk ${k===c?'sel':''} ${ok?'':'none'}" data-a="skin" data-v="${k}" ${ok?'':'disabled'} aria-pressed="${k===c}"><span class="im">${img(p,5)}${img(q,3,'bk')}</span><b>${s.n}</b><small>${k===c?'입고 있음':ok?'갈아입기':s.t+(s.st?` (${Math.min(n,s.st)}/${s.st})`:'')}</small></button>`;}).join('')}</div>`;
}
/* ---------- 1.0: recommended upgrades ---------- */
const ADV={
 atk:{n:'공격형',m:3,s:{dmg:3,rate:2.6,critD:1.7,crit:1.7,reload:1,area:.8,melee:.8,range:.6,hp:1.1,armor:.7}},
 mid:{n:'밸런스형',m:2.2,s:{dmg:2,rate:1.7,crit:1,critD:1,hp:2.2,armor:1.7,regen:.9,leech:1,spd:.8,reload:.7,area:.5,melee:.5,luck:.4,greed:.4}},
 def:{n:'방어형',m:1.3,s:{hp:3,armor:2.6,regen:1.6,leech:1.7,spd:1.1,dmg:1,rate:.8}}};
const MODW={dmg:1.4,head:1.4,mdmg:1.4,rate:1.3,bolt:1.2,mspd:1.2,mag:1,load:1,powder:1};
let adv=null,undoS=null;
const worn=()=>[...new Set([...P.slots.slice(0,2),P.melee,'knife',...(P.slots[0]||P.slots[1]?[]:['pistol'])])].filter(id=>id&&P.guns[id]);
function buyMod(id,m){const c=modCost(id,m),g=P.guns[id];if(!c||!can(c))return false;const o=g.dur!==undefined?ws(id).durMax:0;pay(c);g.lv[m]++;if(m==='mag')g.mag=ws(id).mag;if(m==='mdur')g.dur+=ws(id).durMax-o;return true;}
function buyStat(k){const s=STATS.find(x=>x.k===k);if(!statCan(s))return false;const c=statCost(s),n=statNeed(s),o=P.maxHp;P.gold-=c;for(const q in n)P.mats[q]-=n[q];P.st[k]++;recalc(P);P.hp+=P.maxHp-o;if(k==='gren')P.gren++;return true;}
const snapG=()=>JSON.stringify({gold:P.gold,mats:P.mats,st:P.st,hp:P.hp,guns:P.guns});
function backG(s){const o=JSON.parse(s);P.gold=o.gold;P.mats=o.mats;P.st=o.st;P.guns=o.guns;recalc(P);P.hp=Math.min(o.hp,P.maxHp);}
/* the best value for the money each time; stops rather than waste gold on things far down the list */
function invest(k){
 const A=ADV[k],got={},g0=P.gold,L=worn();
 for(let q=0;q<900;q++){let b=null,top=0;
  for(const s in A.s){const x=STATS.find(z=>z.k===s);if(P.st[s]>=x.max)continue;const v=A.s[s]/statCost(x);top=Math.max(top,v);if(statCan(x)&&(!b||v>b.v))b={v,s};}
  for(const id of L)for(const m of WP[id].mods){const c=modCost(id,m);if(!c)continue;const v=A.m*(MODW[m]||.75)*(P.guns[id].lv[m]%5===4?1.7:1)*(WP[id].mel?.45:1)*(c.ct<1?1.6:1)/(8+c.gold/c.ct);top=Math.max(top,v);if(can(c)&&(!b||v>b.v))b={v,id,m};}
  if(!b||b.v<top*.3)break;const n=b.s?STATS.find(z=>z.k===b.s).n:WP[b.id].n;if(!(b.s?buyStat(b.s):buyMod(b.id,b.m)))break;got[n]=(got[n]||0)+1;}
 return{got,g:g0-P.gold,n:Object.values(got).reduce((a,b)=>a+b,0)};
}
function advise(k){
 if(!ADV[k])return;const s=snapG();
 if(adv&&adv.k===k){adv=null;const r=invest(k);if(r.n){undoS=s;sfx('special',{v:.6});}return;}
 const r=invest(k);backG(s);adv={k,r};
}
const advHTML=()=>{const r=adv&&adv.r,t=!r?(undoS?'적용했습니다. 마음에 안 들면 되돌리세요.':'남은 골드와 재료로 훈련과 장착한 무기를 한 번에 올립니다.'):r.n?`<b>${r.g}G</b> · `+Object.keys(r.got).map(n=>n+' <strong>+'+r.got[n]+'</strong>').join(' · '):'지금 올릴 수 있는 것이 없습니다.';return`<div class="adv"><b>추천</b>${Object.keys(ADV).map(k=>`<button data-a="adv" data-v="${k}" class="${adv&&adv.k===k&&adv.r.n?'yes':''}">${adv&&adv.k===k&&adv.r.n?'적용하기':ADV[k].n}</button>`).join('')}<span class="say">${t}</span><button data-a="undo" ${undoS?'':'disabled'}>되돌리기</button></div>`;};
/* ---------- pictures for the panels, cut from the game's own pixel art ---------- */
const picC={};
function pic(k,a,top){
 if(picC[k])return picC[k];try{const q=a.getContext('2d'),h=top?Math.min(a.height,top):a.height,d=q.getImageData(0,0,a.width,h).data;let x0=a.width,x1=0,y0=h,y1=0;for(let y=0;y<h;y++)for(let x=0;x<a.width;x++)if(d[(y*a.width+x)*4+3]){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);}
  const c=document.createElement('canvas');c.width=x1-x0+1;c.height=y1-y0+1;c.getContext('2d').drawImage(a,-x0,-y0);return picC[k]={u:c.toDataURL(),w:c.width,h:c.height};}catch(e){return{u:'',w:1,h:1};}
}
const img=(p,z,c)=>`<img src="${p.u}" width="${p.w*z}" height="${p.h*z}" alt="" class="px ${c||''}">`;
const gunPic=id=>{const g=P.guns[id];if(WP[id].mel)return pic('m'+id,item(WP[id].art));const lv=g?g.lv:{};return pic('g'+id+(g?g.sp||'':'')+[lv.mag/6|0,lv.scope||lv.scopeC?1:0,lv.stock?1:0,lv.pierce>2?lv.pierce>9?2:1:0,lv.tube>2?1:0],gunArt(id,lv,g&&g.sp));};
const facePic=t=>pic('f'+t,body(t,4,false,0,0),Math.round(19*LOOK[t].K));
const pips=n=>`<i class="pip">${[1,2,3,4,5].map(i=>`<u class="${i<=n?'on':''}"></u>`).join('')}</i>`;
const facesOf=(id,i)=>Object.keys(AF).filter(k=>ET[k].w&&AF[k][i].split(',').includes(TY[id]));
function statRows(id){const s=ws(id),n=v=>+v.toFixed(1),o=[];if(WP[id].blade)o.push(['피해',n(s.dmg)],['충전',n(s.chg)+'초'],['베는 거리',n(150*s.len/T)+'칸'],['잔상 피해',Math.round(s.echo*100)+'%']);else if(id==='shove')o.push(['피해','거의 없음'],['초당',n(1/s.cd)+'번'],['거리',n(s.R/T)+'칸'],['내구도','없음']);else if(WP[id].mel)o.push(['피해',n(s.dmg)],['초당',n(1/s.cd)+'번'],['거리',n(s.R/T)+'칸'],['내구도',P.guns[id]?Math.round(P.guns[id].dur)+'/'+s.durMax:s.durMax]);else o.push(['피해',n(s.dmg)+(s.num>1?' × '+s.num:'')],['초당',n(s.rate)+'발'],['탄창',s.mag+'발'],['사거리',n(s.eff/T)+'칸'],['재장전',n(s.load)+'초'],['총소리',NOISE[id]+'칸']);return o;}
let pickW=null;
function armoryHTML(){
 const all=Object.keys(WP),id=WP[pickW]?pickW:curId(),g=P.guns[id],w=WP[id],r=ROLE[id],si=P.slots.indexOf(id),on=k=>k==='pistol'?'3':P.slots.indexOf(k)>=0?P.slots.indexOf(k)+1+'':P.melee===k?'근접':WP[k].blade&&P.guns[k]?'대쉬':'';
 const tile=k=>{const o=P.guns[k],p=gunPic(k),z=Math.max(2,Math.min(5,Math.floor(Math.min(126/p.w,56/p.h))));return`<button class="wp ${k===id?'sel':''} ${o?'':'none'}" data-a="pick" data-v="${k}" aria-pressed="${k===id}"><span class="tg">${on(k)?`<u>${on(k)}</u>`:''}</span><span class="im">${img(p,z)}</span><b>${WP[k].n}</b><small>${k==='shove'?'기본':o?'Lv '+WP[k].mods.reduce((a,m)=>a+o.lv[m],0)+[o.sp,o.sp2].filter(Boolean).map(()=>' ★').join(''):'아직 없음'}</small></button>`;};
 const faces=(i,t,c)=>{const l=TY[id]?facesOf(id,i):[];return`<div class="fc ${c}"><span>${t}</span>${l.length?l.map(k=>`<i title="${ET[k].n}">${img(facePic(k),k==='brute'?1:1.5)}<small>${ET[k].n}</small></i>`).join(''):'<em class="no1">없음</em>'}</div>`;};
 const p=gunPic(id),z=Math.max(3,Math.min(8,Math.floor(Math.min(290/p.w,96/p.h))));
 const btn=!g?`<p class="dim">상자나 쉼터 진열대에서 얻을 수 있습니다.</p>`:id==='pistol'?'<p class="dim">항상 3번에 있습니다.</p>':w.blade?'<p class="dim">가지고 있으면 대쉬할 때 저절로 씁니다.</p>':w.mel?`<button data-a="equipM" data-v="${id}" ${P.melee===id?'disabled':''}>${P.melee===id?'근접에 장착됨':'근접에 장착'}</button>`:[0,1].map(s=>`<button data-a="equip" data-v="${id}" data-s="${s}" ${si===s?'disabled':''}>${s+1}번에 장착${si===s?'됨':''}</button>`).join('');
 return`<div class="arm"><div class="wps">${all.map(tile).join('')}</div><div class="wd"><div class="pbig ${g?'':'none'}">${img(p,z)}</div><h3>${w.n}${g?[g.sp,g.sp2].filter(Boolean).map(k=>' <span class="lv">★ '+w.sp[k][0]+'</span>').join(''):''}</h3>
 <div class="role"><span class="up">+ ${r[1].split('. ')[0]}</span><span class="dn">− ${r[2].split('. ')[0]}</span></div>
 <div class="br"><span>화력</span>${pips(r[3])}<span>사거리</span>${pips(r[4])}<span>기동</span>${pips(r[5])}</div>
 ${faces(0,'강함','hi')}${faces(1,'약함','lo')}
 <div class="nums">${g?statRows(id).map(x=>`<span>${x[0]} <b>${x[1]}</b></span>`).join('')+`<span>숙련도 <b>${g.mas||0}/10</b></span>`:''}</div><div class="row eq">${btn}</div></div></div>`;
}
/* ---------- supplies on one screen ---------- */
function supplyHTML(){
 const p=P,hc=Math.round(35+8*floorN),ac=Math.round(30+8*floorN),gc=Math.round(25+4*floorN),noAmmo=!p.slots.some(id=>id&&WP[id].res&&p.guns[id].res<resMax(id)),rc=repCost(),rg=p.guns[p.melee],rm=ws(p.melee).durMax,mc0=mapCost(),mp=fl(run.top).map||0;
 const ln=(a,k,n,d,b,dis,v)=>`<div class="ln sp1"><div class="nm"><b>${n}</b></div><div class="vl">${d}</div><button class="buy" data-a="${a}" ${k?`data-key="Key${k}"`:''} ${v!==undefined?`data-v="${v}"`:''} ${dis?'disabled':''}>${k?`<kbd>${k}</kbd> `:''}${b}</button></div>`;
 const b=p.bag,u=bagUsed(),full=u>=b.cap,own=Object.keys(p.guns).filter(id=>WP[id].res&&(p.slots.includes(id)||b.am[id])),pc=packCost(),mc=medCost(),uc=bagCost();
 const bl=(v,n,c,d,a,g)=>`<div class="ln sp2"><div class="nm"><b>${n}</b> <span class="lv">${c}개</span></div><div class="vl">${d}</div><button data-a="bagX" data-v="${v}" ${c?'':'disabled'} aria-label="${n} 버리기">버리기</button><button class="buy" data-a="${a}" ${a==='bagA'?`data-v="${v}"`:''} ${full||p.gold<g?'disabled':''}>${g}G</button></div>`;
 return`<div class="cols sup"><div><h3>보급${p.disc?' <small class="up">상인의 보답: 재료와 무기 20% 할인</small>':''}</h3>
 ${ln('map','Y',run.top+'층 지도',mp>1?'찾은 지도가 있음':'방과 길이 미니맵에 보임',mp?'있음':mc0+'G',mp||p.gold<mc0)}
 ${ln('heal','Q','체력 30% 회복',Math.ceil(p.hp)+' / '+p.maxHp,hc+'G',p.gold<hc||p.hp>=p.maxHp,hc)}
 ${ln('ammo','W','탄약 가득','장착한 무기 전부',ac+'G',p.gold<ac||noAmmo,ac)}
 ${ln('gren','E','수류탄 +1',p.gren+' / '+p.grenMax,gc+'G',p.gold<gc||p.gren>=p.grenMax,gc)}
 ${ln('repair','T',WP[p.melee].n+(p.melee==='shove'?'':' 수리'),p.melee==='shove'?'닳지 않음':Math.round(rg.dur)+' / '+rm+(rc.n?' · 고철 '+rc.s:''),rc.n?rc.g+'G':'멀쩡함',!rc.n||p.gold<rc.g||p.mats.scrap<rc.s)}
 <h3>배낭 ${u}/${b.cap}칸 <small class="dim">남은 건 다음 층까지 감</small></h3>
 ${own.map(id=>bl(id,WP[id].n+' 탄약 팩',b.am[id]||0,'50% 보충 <kbd>'+kn('ammo')+'</kbd>','bagA',pc)).join('')}${bl('med','구급약',b.med,'체력 30% <kbd>'+kn('med')+'</kbd>','bagM',mc)}
 ${uc?ln('bagU','','배낭 넓히기',b.cap+'칸 → <strong>'+(b.cap+1)+'칸</strong>',uc+'G',p.gold<uc):''}</div>
 <div><h3>재료 진열대 <button class="mini" data-a="reroll" data-key="KeyR" ${p.gold<rerollCost()?'disabled':''}><kbd>R</kbd> 바꾸기 ${rerollCost()}G</button></h3><div class="shelf">${shelf.map((s,i)=>`<div class="it">${img(pic('mg'+s.k,matArt(s.k)),1.5)}<span><b>${MAT[s.k].n}</b> ×${s.n}</span><button class="buy" data-a="buyM" data-v="${i}" ${s.sold||p.gold<matPrice(s.k)*s.n?'disabled':''}>${s.sold?'품절':matPrice(s.k)*s.n+'G'}</button></div>`).join('')}</div>
 <h3>무기</h3><div class="shelf">${shelfW.map((id,i)=>`<div class="it gun">${img(gunPic(id),2)}<span><b>${WP[id].n}</b><small>${p.guns[id]?'이미 있음. 숙련도 +1':ROLE[id][0]}</small></span><button class="buy" data-a="buyW" data-v="${i}" ${p.gold<gunPrice(id)?'disabled':''}>${gunPrice(id)}G</button></div>`).join('')||'<span class="dim">모두 팔렸습니다</span>'}</div>
 <h3>재료 교환 <small class="dim">남는 재료를 윗등급으로</small></h3>${EX.map((x,i)=>`<div class="ln sp1"><div class="nm"><b>${MAT[x.to].n} 1개</b></div><div class="vl">${x.n} ${x.c}개</div><button data-a="ex" data-v="${i}" ${exOK(x)?'':'disabled'}>${exGold(x)}G</button></div>`).join('')}</div></div>`;
}
/* ---------- 1.1: the blade lives in the dash ---------- */
let trails=[],gate=null,bDoor=null,snT=0,dk=0,flashW=0;
const BL_W=30;
function lineD(x,y,x0,y0,x1,y1){const dx=x1-x0,dy=y1-y0,l=dx*dx+dy*dy||1,t=clamp(((x-x0)*dx+(y-y0)*dy)/l,0,1);return hyp(x-x0-dx*t,y-y0-dy*t);}
/* before a dash: is there anyone on the way worth drawing the blade for */
const BL_L=150,BL_V=1080;
function bladeReady(){const p=P;return p.guns.knife&&kSync()>0&&!p.bl&&!p.carry&&p.ban!=='mel';}
function bladeStart(){
 const p=P;p.bl=null;if(!bladeReady())return;const s=ws('knife'),L=BL_L*s.len,w=BL_W*(1+.3*pk('knife','klen'))+4,x1=p.x+p.dvx*(L+24),y1=p.y+p.dvy*(L+24);
 if(!enemies.some(e=>!e.dead&&e.z<30&&!e.sealed&&lineD(e.x,e.y,p.x,p.y,x1,y1)<w+e.r&&los(p.x,p.y,e.x,e.y)))return;
 p.bl={x0:p.x,y0:p.y,w,l:[],h:new Set(),k:0,d:s.dmg,gx:p.x,gy:p.y};p.dashT=L/BL_V;p.inv=Math.max(p.inv,p.dashT+.3);p.kc--;p.ksM=s.chg;if(!(p.ks>0))p.ks=s.chg;dk=.32;sfx('dash',{p:1.7,v:1.5});sfx('slash',{p:.75,v:1.7,gap:0});kick.x-=p.dvx*10;kick.y-=p.dvy*10;light(p.x,p.y-20,170,'190,235,255',.18);puff(p.x,p.y,9,150,'#aeb6cc',10);
}
function bladeMove(dt){const p=P,b=p.bl,n=3;for(let i=0;i<n;i++)move(p,p.dvx*BL_V*dt/n,p.dvy*BL_V*dt/n);while(hyp(p.x-b.gx,p.y-b.gy)>=24){const l=hyp(p.x-b.gx,p.y-b.gy);b.gx+=(p.x-b.gx)/l*24;b.gy+=(p.y-b.gy)/l*24;ghosts.push({x:b.gx,y:b.gy,walk:p.walk+b.gx*.05,life:.42});}}
function bladeStep(dt){
 const p=P;if(p.ks>0){p.ks-=dt;if(p.ks<=0){p.kc=Math.min(1+tr('k1'),(p.kc||0)+1);if(p.kc<=tr('k1'))p.ks=p.ksM;sfx('rel2',{p:1.9,v:.6});sfx('slash',{p:2,v:.35,gap:0});light(p.x,p.y-10,80,'150,220,255',.25);parts.push({ring:34,x:p.x,y:p.y,z:0,life:.22,max:.22});}}
 if(p.bl){const b=p.bl;
  for(const e of enemies.slice())if(!e.dead&&!b.h.has(e)&&e.z<30&&!e.sealed&&lineD(e.x,e.y,b.lx===undefined?b.x0:b.lx,b.ly===undefined?b.y0:b.ly,p.x,p.y)<b.w+e.r&&los(p.x,p.y,e.x,e.y)){b.h.add(e);b.l.push(e);if(!e.big){e.stunT=Math.max(e.stunT||0,.55);if(SOFT[e.act])e.act=null;}bladeCut(e,b.d,b.l.length);if(e.dead)b.k++;if(b.l.length===1)stop=Math.max(stop,.04);}
  if(has(p.guns.knife,'reflect'))for(const q of ebullets)if(q.life>0&&hyp(q.x-p.x,q.y-p.y)<b.w+20){q.life=0;bullets.push({x:q.x,y:q.y,a:Math.atan2(-q.vy,-q.vx),spd:760,d:0,eff:380,max:520,fall:.6,dmg:q.dmg*3,pierce:1,crit:0,kb:120,col:'#ff9ae8',w:4,hit:new Set()});}
  b.lx=p.x;b.ly=p.y;
  if(p.dashT<=0){p.bl=null;p.fin={t:.2,a:Math.atan2(p.dvy,p.dvx)};const n=b.l.length;if(!n){p.kc=Math.min(1+tr('k1'),p.kc+1);if(p.kc>tr('k1'))p.ks=0;trails.push({x0:b.x0,y0:b.y0,x1:p.x,y1:p.y,w:8,t:0,T:.25,z:12});return;}
   if(onb)onb.sl=(onb.sl||0)+1;
   const X=p.x+p.dvx*26,Y=p.y+p.dvy*26;for(const o of[-1,1])trails.push({x0:b.x0-p.dvy*o*5,y0:b.y0+p.dvx*o*5,x1:X,y1:Y,w:(n>2?21:16)*(o>0?1:.5),sd:o,t:0,T:.46,z:14});
   for(let i=0;i<10+n*4;i++){const q=Math.random();spark(b.x0+(X-b.x0)*q,b.y0+(Y-b.y0)*q,p.fin.a+rnd(-.5,.5),.3,1,560);}
   shake=Math.max(shake,8+Math.min(9,n*1.7));kick.x+=p.dvx*15;kick.y+=p.dvy*15;stop=Math.max(stop,n>2?.1:.06);slow=Math.max(slow,n>2?.2:.09);sfx('slam',{v:.8,p:1.35,gap:0});light(p.x,p.y-20,220,'200,240,255',.22);
   if(b.k){p.dashCd=0;p.ks=Math.max(.2,p.ks-.4*b.k);}if(n>2){p.ks*=1-(.35+[0,.25,.65][pk('knife','kchg')]);if(p.ks<.05)p.ks=.05;addText(p.x,p.y-84,n>4?'일섬! '+n:n+'연참',n>4?'#ffffff':'#bfe9ff',1);flashW=n>4?.09:.05;if(n>4)sfx('special',{v:.55,p:1.3});}
   if(tr('k3')){const l=hyp(p.x-b.x0,p.y-b.y0),k=Math.max(1,Math.round(l/70));for(let i=0;i<=k;i++)booms.push({x:b.x0+(p.x-b.x0)*i/k,y:b.y0+(p.y-b.y0)*i/k,t:.16+i*.045,r:58/p.area,d:b.d*.3,self:0,src:''});}
   const m=[0,.4,.8][pk('knife','kecho')];if(m&&b.l.some(e=>!e.dead))p.sl={l:b.l.filter(e=>!e.dead),t:.26,d:b.d*m};
   const v=ws('knife').echo;if(v>0)p.ec={x0:b.x0,y0:b.y0,x1:p.x,y1:p.y,w:b.w,t:.34,d:b.d*v};}}
 if(p.fin&&(p.fin.t-=dt)<=0)p.fin=null;
 if(p.sl){const s=p.sl;s.t-=dt;if(s.t<=0){p.sl=null;let n=0;for(const e of s.l)if(!e.dead){bladeCut(e,s.d,++n);}if(n){hs(.06);shake=Math.max(shake,8);sfx('slam',{v:.6,p:1.6});}}}
 if(p.ec){p.ec.t-=dt;if(p.ec.t<=0){const c=p.ec;p.ec=null;trails.push({x0:c.x0,y0:c.y0,x1:c.x1,y1:c.y1,w:14,sd:-1,t:0,T:.34,z:14,c:'150,170,255'});sfx('slash',{p:1.5,v:.9});for(const e of enemies.slice())if(!e.dead&&lineD(e.x,e.y,c.x0,c.y0,c.x1,c.y1)<c.w+e.r)bladeCut(e,c.d,0);}}
}
function bladeCut(e,D,i){
 if(e.dead)return;const p=P,g=p.guns.knife,a=Math.atan2(p.dvy,p.dvx),q=a+(i%2?1:-1)*rnd(.5,1.1),L=e.r*3.4;p.lastW='knife';e.cutK=1;
 trails.push({x0:e.x-Math.cos(q)*L,y0:e.y-20-Math.sin(q)*L,x1:e.x+Math.cos(q)*L,y1:e.y-20+Math.sin(q)*L,w:7,t:0,T:.26});sfx('slash',{p:1+.08*i,v:1,gap:.015});sfx('crit',{x:e.x,y:e.y,p:.85+.06*i,v:1.1,gap:.015});spray(e.x,e.y,a,.6,14,460,'#c22834');spark(e.x,e.y,a,.7,5,420);
 const was=e.hp;hit(e,D*(pk('knife','mdmg')&&e.hp<e.maxHp*.35?1+.4*pk('knife','mdmg'):1),Math.cos(a)*230,Math.sin(a)*230,{more:.25,ty:'cut',mel:1,bld:1,mute:was<D*2.2&&!e.elite&&!e.big&&!e.mini});e.cutK=0;if(!e.dead&&e.hp<was&&(e.elite||e.big||e.mini)){if(!(e.wd>rt))addText(e.x,e.y-76*e.s,'상처! 총 피해 +20%','#ff9ab0',1);e.wd=rt+4;}
 if(!e.dead&&has(g,'bleed')&&e.hp<was){e.bl=3;e.blD=D*.27*aff(e,'cut','mel')*bladeK(e);}
 if(e.dead){const h=(p.maxHp-p.hp)*.03;if(h>.5){p.hp+=h;addText(p.x,p.y-64,'+'+Math.ceil(h),'#6be08a');}}
}
/* cut clean through: the upper half goes flying */
function splitCorpse(type,elite,x,y,kx,ky,face){
 const a=body(type,6,0,elite,0),h1=Math.round(a.height*.56),part=(k,y0,h)=>{const K='sp'+k+type+(elite?1:0);if(artC[K])return artC[K];const c=document.createElement('canvas');c.width=a.width;c.height=h;c.getContext('2d').drawImage(a,0,-y0);c.ox=a.ox;c.oy=a.oy;return artC[K]=c;},l=hyp(kx,ky)||1,ux=kx/l,uy=ky/l;
 limbs.push({art:part('t',0,h1),x,y,z:26,vx:ux*rnd(170,260)-uy*rnd(40,110),vy:uy*rnd(150,220)+ux*rnd(40,110),vz:rnd(190,270),rot:0,vr:(kx<0?-1:1)*rnd(9,17),face,lie:(kx<0?-1:1)*Math.PI/2,sx:PX});
 limbs.push({art:part('b',h1,a.height-h1),x,y,z:4,vx:ux*rnd(20,70)+uy*50,vy:uy*rnd(20,60)-ux*50,vz:rnd(50,90),rot:0,vr:(kx<0?-1:1)*rnd(2,5),face,lie:(kx<0?-1:1)*Math.PI/2,sx:PX});
 spray(x,y,Math.atan2(uy,ux),.5,16,420,'#a51d2a');spray(x,y,-1.57,.9,10,260,'#c22834',26);for(let i=0;i<4;i++)stain(x+ux*i*17+rnd(-6,6),y+uy*i*14,rnd(5,10)-i,'rgba(130,12,22,.7)');
}
function drawTrails(){for(const t of trails){const u=t.t/t.T,k=1-u;if(k<=0)continue;const dx=t.x1-t.x0,dy=t.y1-t.y0,l=hyp(dx,dy)||1,z=t.z===undefined?0:t.z;
 if(t.sd){const nx=-dy/l,ny=dx/l,s0=Math.min(1,u*1.6),ax=t.x0+dx*s0*.75,ay=t.y0+dy*s0*.75-z,bx=t.x1,by=t.y1-z,mx=(ax+bx)/2,my=(ay+by)/2,w=t.w*(.35+.65*k)*t.sd,c=t.c||'110,205,255';
  for(const[col,o,i]of[[`rgba(${c},${.5*k})`,1.75,-.35],[`rgba(${c},${.85*k})`,1.25,-.1],[`rgba(255,255,255,${Math.min(1,k*1.5)})`,.95,.12]]){ctx.fillStyle=col;ctx.beginPath();ctx.moveTo(ax,ay);ctx.quadraticCurveTo(mx+nx*w*2*o,my+ny*w*2*o,bx,by);ctx.quadraticCurveTo(mx+nx*w*2*i,my+ny*w*2*i,ax,ay);ctx.fill();}continue;}
 const nx=-dy/l*t.w*k,ny=dx/l*t.w*k,mx=(t.x0+t.x1)/2,my=(t.y0+t.y1)/2;for(const[c,m]of[[`rgba(${t.c||'120,210,255'},${.55*k})`,1.9],[`rgba(255,255,255,${k})`,.8]]){ctx.fillStyle=c;ctx.beginPath();if(t.beam){ctx.moveTo(t.x0+nx*m,t.y0+ny*m-z);ctx.lineTo(t.x1+nx*m,t.y1+ny*m-z);ctx.lineTo(t.x1-nx*m,t.y1-ny*m-z);ctx.lineTo(t.x0-nx*m,t.y0-ny*m-z);}else{ctx.moveTo(t.x0,t.y0-z);ctx.quadraticCurveTo(mx+nx*m,my+ny*m-z,t.x1,t.y1-z);ctx.quadraticCurveTo(mx-nx*m,my-ny*m-z,t.x0,t.y0-z);}ctx.fill();}}}

/* ---------- special foes ---------- */
function putSpecials(N,f){
 if((f.gv||0)<4)return;const m=mulberry(f.seed^8087),av=Object.keys(SPC).filter(k=>N>=spF(k));if(!av.length)return;run.seen=run.seen||{};
 if(!f.spc){const nw=av.filter(k=>!run.seen[k]),l=[];if(nw.length)l.push(nw[0]);else{if(m()<.88)l.push(av[Math.floor(m()*av.length)]);if(N>=12&&l.length&&m()<.5){const k=av.filter(k=>k!==l[0]);l.push(k[Math.floor(m()*k.length)]);}}f.spc=l;}
 for(const k of f.spc){const c=[];enemies.forEach((e,i)=>{if(!e.big&&!e.elite&&!e.rare&&!e.spc&&!e.mini)c.push(i);});if(!c.length)enemies.forEach((e,i)=>{if(!e.big&&!e.rare&&!e.spc&&!e.mini)c.push(i);});if(!c.length)return;const rm=e=>rooms.find(r=>inRoom(r,e,0)),cnt=r=>r&&!r.cells?enemies.filter(e=>inRoom(r,e,0)&&!e.big&&!e.mini).length:0,tk=enemies.filter(e=>e.spc).map(rm),sc=c.map(i=>{const r=rm(enemies[i]);return tk.includes(r)?0:cnt(r);}),mx=Math.max(...sc),c2=c.filter((_,j)=>sc[j]>=Math.min(5,mx)),i=c2[Math.floor(m()*c2.length)],o=enemies[i];spawnEnemy(k,o.x,o.y,false);const e=enemies.pop();e.spc=1;enemies[i]=e;}
}
function stepCmd(e){for(const o of enemies)if(o!==e&&!o.dead&&!o.big&&o.type!=='cmd'&&o.type!=='orb'&&hyp(o.x-e.x,o.y-e.y)<200)o.buf=rt+.25;}
function cmdDown(e){let n=0;for(const o of enemies)if(!o.dead&&o.buf>rt){o.buf=0;o.stunT=Math.max(o.stunT||0,1.1);if(SOFT[o.act])o.act=null;n++;}if(n){say('지휘관 처치! 적이 흔들린다',1.8);sfx('stun',{v:.8});}}
/* a thrown hook: straight, blocked by walls, shaken off by a dash */
function hookGo(e,dt,src){
 const p=P,h=e.hk;if(!h)return true;
 if(h.on){h.t-=dt;const dx=e.x-p.x,dy=e.y-p.y,d=hyp(dx,dy)||1;if(p.dashT>0||h.t<=0||d<e.r+30){e.hk=null;if(p.dashT<=0&&d<e.r+48){e.sw=.2;hurt(e.dmg*1.35,Math.atan2(-dy,-dx),src);}return true;}move(p,dx/d*560*dt,dy/d*560*dt);h.x=p.x;h.y=p.y;return false;}
 if(h.back){const dx=e.x-h.x,dy=e.y-h.y,d=hyp(dx,dy)||1,v=1100*dt;if(d<v+10){e.hk=null;return true;}h.x+=dx/d*v;h.y+=dy/d*v;return false;}
 const st=880*dt,n=Math.ceil(st/9);for(let i=0;i<n;i++){h.x+=Math.cos(h.a)*st/n;h.y+=Math.sin(h.a)*st/n;h.d+=st/n;if(isWall(h.x,h.y)){spark(h.x,h.y,h.a+Math.PI,.8,5,220);sfx('bounce',{x:h.x,y:h.y,p:.8});h.back=1;break;}if(h.d>370){h.back=1;break;}if(p.inv<=0&&p.dashT<=0&&hyp(p.x-h.x,p.y-h.y)<17){h.on=1;h.t=.75;sfx('stun',{v:.6,p:1.2});addText(p.x,p.y-60,'걸렸다! 대쉬로 풀기','#ffcf4a',1);shake=Math.max(shake,7);if(p.rel>0)p.rel=0;break;}}
 return false;
}
function throwHook(e){const a=e.aim;e.hk={x:e.x+Math.cos(a)*12,y:e.y+Math.sin(a)*12,a,d:0};sfx('throw',{x:e.x,y:e.y,p:.7,v:1.3});}
function drawHooks(){for(const e of enemies)if(e.hk&&!e.dead){const h=e.hk;ctx.strokeStyle='#16101a';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(e.x,e.y-20);ctx.lineTo(h.x,h.y-16);ctx.stroke();ctx.strokeStyle='#b8c2d8';ctx.lineWidth=2;ctx.setLineDash([5,3]);ctx.stroke();ctx.setLineDash([]);ctx.fillStyle='#e6ecf8';ctx.strokeStyle='#16101a';ctx.beginPath();ctx.arc(h.x,h.y-16,6,0,TAU);ctx.fill();ctx.stroke();}}
function layMine(x,y,a){if(barrels.filter(b=>b.mine).length>=14||feet(x,y)||barrels.some(b=>hyp(b.x-x,b.y-y)<44))return false;barrels.push({x,y,f:0,mine:1,arm:a||.9,life:26});sfx('rel1',{x,y,p:.8});return true;}
function drawMine(b){const x=b.x,y=b.y,on=b.arm<=0,bl=on&&Math.floor(rt*(b.f>0?24:3))%2;ctx.fillStyle='#0b0c12';ell(x,y-1,11,7);ctx.fill();ctx.fillStyle=on?'#6b7186':'#474c5e';ell(x,y-3,9,5.5);ctx.fill();ctx.fillStyle=bl?'#ff4a3a':on?'#7a2620':'#3a3f50';ell(x,y-4,3.4,2.2);ctx.fill();if(on){ctx.strokeStyle='rgba(255,80,60,.35)';ctx.lineWidth=1.5;ell(x,y-1,24,16);ctx.stroke();}}

/* ---------- search squads: they come together, and from a side you can see coming ---------- */
function squadSpots(n){const c=[],o=[];if(!flow)return o;for(let i=0;i<flow.length;i++)if(flow[i]>=10&&flow[i]<=17)c.push(i);for(let t=0;t<60&&o.length<n&&c.length;t++){const i=pick(c),x=(i%W+.5)*T,y=(Math.floor(i/W)+.5)*T,a=Math.atan2(y-P.y,x-P.x);if(hyp(x-P.x,y-P.y)<250||t<45&&o.some(q=>Math.abs(angDiff(Math.atan2(q.y-P.y,q.x-P.x),a))<1.5))continue;o.push({x,y});}return o;}
function squadPut(q,type,elite){for(let t=0;t<24;t++){const a=rnd(0,TAU),r=rnd(0,34+t*3),x=q.x+Math.cos(a)*r,y=q.y+Math.sin(a)*r;if(blocked(x,y,12)||!los(q.x,q.y,x,y)||hyp(x-P.x,y-P.y)<170)continue;spawnEnemy(type,x,y,!!elite);const e=enemies[enemies.length-1];Object.assign(e,{awake:true,extra:1,hop:.3,gw:e.gw*(elite?.3:.25)});return e;}return null;}
function squadGo(st){
 const N=floorN,th=Math.max(0,threat()),ok=l=>l.filter(k=>N>=ET[k].from),q=cur.sq&&cur.sq.length?cur.sq:squadSpots(st===1?2:1),out=[];if(!q.length)return 0;const add=(k,i,el)=>{const e=squadPut(q[i%q.length],k,el);if(e){if(SPC[k])e.spc=1;out.push(e);}return e;};
 if(st<1){const n=(N<10?2:4)+Math.floor(N/4)+Math.floor(th/5),fr=ok(['shield','grunt']),bk=ok(['gunner','runner','spray','gunner','grunt','bomber']);for(let i=0;i<n;i++)add(i<n*.35?fr[0]:pick(bk),0);}
 else if(st<2){const n=(N<10?1:2)+Math.floor(N/5)+Math.floor(th/5),l=ok(['axer','shotter','spray','shield','runner']);for(let i=0;i<n;i++)add(pick(l),i,1);if(N>=SPC.cmd)add('cmd',0);}
 else{const n=N<12?1:2;for(let i=0;i<n;i++){const d=add(N<3?'grunt':'brute',i,1);if(d){d.chase='추격자';d.maxHp*=1.9;d.hp=d.maxHp;d.dmg*=1.25;d.spd*=1.45;light(d.x,d.y-20,260,'255,60,40',.8);}}if(N>=SPC.hook)add('hook',0);}
 if(out.length){const s={n:out.length,st};for(const e of out)e.sqd=s;}cur.sq=null;return out.length;
}
function squadDown(e){const s=e.sqd;if(--s.n>0)return;if(s.st>2||cur['sq'+s.st])return;cur['sq'+s.st]=1;const k=fl(floorN).clear?.4:1;say('수색대 전멸! 보급품 획득',1.8);sfx('rare');light(e.x,e.y-20,200,'255,220,130',.5);
 dropAmmo(e.x,e.y);dropAmmo(e.x,e.y);drop(e.x,e.y,'hp',1);for(let i=0;i<2+s.st;i++)if(Math.random()<k)drop(e.x,e.y,wantedPart(),1);if(Math.random()<k)drop(e.x,e.y,'prec',1,1+s.st);if(s.st>1&&Math.random()<k)drop(e.x,e.y,'alloy',1);mapDrop({x:e.x,y:e.y,pay:k},.12);}

/* ---------- the boss has a room of its own ---------- */
function doorCells(r){const c=[];for(let x=r.x-1;x<=r.x+r.w;x++)for(const y of[r.y-1,r.y+r.h])if(!isWallT(x,y))c.push([x,y]);for(let y=r.y;y<r.y+r.h;y++)for(const x of[r.x-1,r.x+r.w])if(!isWallT(x,y))c.push([x,y]);return c;}
let doorsL=[];
function setGate(N,f){
 gate=null;bDoor=null;doorsL=[];if((f.gv||0)<4)return;const D=bfs(Math.floor(home.x/T),Math.floor(home.y/T));
 for(const r of rooms){if(!r.boss&&!r.mini)continue;const c=doorCells(r);if(!c.length)continue;const q=c.reduce((a,b)=>D[idx(b[0],b[1])]>=0&&(D[idx(a[0],a[1])]<0||D[idx(b[0],b[1])]<D[idx(a[0],a[1])])?b:a),z=c.filter(b=>Math.abs(b[0]-q[0])+Math.abs(b[1]-q[1])<4),B={r,c,mini:!r.boss,x:(z.reduce((a,b)=>a+b[0],0)/z.length+.5)*T,y:(z.reduce((a,b)=>a+b[1],0)/z.length+.5)*T};doorsL.push(B);if(r.boss)bDoor=B;
  for(const e of gateFoes(B)){e.sealed=1;e.inv=1e9;}
  /* a last chance to stock up, just outside */
  const o=[];for(let y=0;y<H;y++)for(let x=0;x<W;x++){const d=hyp(x-B.x/T,y-B.y/T);if(D[idx(x,y)]>=0&&d>1.8&&d<8&&!inRoom(r,{x:(x+.5)*T,y:(y+.5)*T},0)&&(isWallT(x,y-1)||isWallT(x-1,y)||isWallT(x+1,y)))o.push([D[idx(x,y)]>D[idx(q[0],q[1])]?d+20:d,x,y]);}
  o.sort((a,b)=>a[0]-b[0]);for(const t of r.boss?['ammo','med']:['ammo']){const q=o.find(q=>!boxes.some(b=>hyp(b.x-(q[1]+.5)*T,b.y-(q[2]+.6)*T)<44)&&!objs.some(b=>hyp(b.x-(q[1]+.5)*T,b.y-(q[2]+.6)*T)<50));if(q)boxes.push({x:(q[1]+.5)*T,y:(q[2]+.6)*T,k:'locker',t,bank:t,pay:1});}}
}
const gateFoes=B=>enemies.filter(e=>!e.dead&&(B.mini?e.mini:e.type==='chief'));
function stepGate(){
 const p=P;if(gate){if(!gateFoes(gate).length){for(const[x,y]of gate.c){grid[idx(x,y)]=0;puff((x+.5)*T,(y+.5)*T,5,80,'#8d93a8',9);}gate.done=1;if(gate.mini){say('미니보스 처치!',2);sfx('rare');}gate=null;flowT=0;sfx('locker',{p:.6});}return;}
 for(const B of doorsL){if(B.done)continue;const r=B.r,l=gateFoes(B);if(!l.length){B.done=1;continue;}if(!l[0].sealed||lock||!inRoom(r,p,-1.6))continue;
  if(ally||p.carry){if(!(B.w>rt)){B.w=rt+3;say(ally?'인질을 먼저 데려다 주세요. 저 녀석이 눈을 뜨기 전에':'짐을 먼저 내려놓고 오세요',2);}continue;}
  gate=B;B.hp0=l.reduce((a,e)=>a+e.maxHp,0);for(const[x,y]of B.c)grid[idx(x,y)]=3;for(const o of enemies)if(!l.includes(o)&&!inRoom(r,o,0)&&inRoom(r,o,1.2)){o.x=clamp(o.x,r.x*T+14,(r.x+r.w)*T-14);o.y=clamp(o.y,r.y*T+14,(r.y+r.h)*T-14);}
  flowT=0;reveal(Math.floor(p.x/T),Math.floor(p.y/T),18);for(const e of l){e.sealed=0;e.inv=0;e.at=-.9;wake(e);}sfx('slam',{p:.6,v:1.2});shake=Math.max(shake,B.mini?9:13);say(B.mini?'미니보스 — '+ET[l[0].type].n+'! '+ET[l[0].type].d.split('. ')[0]:'문이 닫혔다. 쓰러뜨려야 나갈 수 있다!',B.mini?3:2.4);return;}
}
function drawGate(){
 for(const B of doorsL){if(B.done)continue;const x=B.x,y=B.y,k=B.mini?.75:1;if(!B.c.some(q=>explored[idx(q[0],q[1])]))continue;
 if(gate!==B)for(const[i,j]of B.c)if(explored[idx(i,j)]){ctx.fillStyle=B.mini?'rgba(220,130,40,.2)':'rgba(200,40,40,.22)';ctx.fillRect(i*T,j*T,T,T);}
 ctx.save();ctx.translate(x,y-46+Math.sin(time*3)*2);ctx.scale(k,k);ctx.fillStyle='#0b0c12';ell(0,0,15,14);ctx.fill();ctx.fillStyle=B.mini?'#ffc06a':'#e9e4d6';ell(0,-1,12,10.5);ctx.fill();ctx.fillRect(-6,6,12,6);ctx.fillStyle='#0b0c12';ell(-4.6,0,3.2,3.6);ctx.fill();ell(4.6,0,3.2,3.6);ctx.fill();ctx.fillRect(-1,4,2,3);for(const q of[-3,0,3])ctx.fillRect(q-.5,9,1.4,3);ctx.restore();}
}
function drawIron(tx,ty){const X=tx*T,Y=ty*T-WH;ctx.fillStyle='#14161f';ctx.fillRect(X,Y,T,T+WH);ctx.fillStyle='#59617a';ctx.fillRect(X+1,Y+1,T-2,T+WH-3);ctx.fillStyle='#3b4258';for(let i=0;i<3;i++)ctx.fillRect(X+4+i*10,Y+4,4,T+WH-9);ctx.fillStyle='#8d97b2';ctx.fillRect(X+1,Y+1,T-2,2);ctx.fillStyle='#d8433a';ctx.fillRect(X+12,Y+18,8,5);}
/* a pillar takes the charge, and so does the boss */
function breakPillar(e){const r=bDoor&&bDoor.r;if(!r)return false;for(const q of[6,14,22])for(const s of[0,-.5,.5]){const x=Math.floor((e.x+Math.cos(e.aim+s)*(12+q))/T),y=Math.floor((e.y+Math.sin(e.aim+s)*(12+q))/T);if(x<=r.x||y<=r.y||x>=r.x+r.w-1||y>=r.y+r.h-1||grid[idx(x,y)]!==1)continue;
  const st=[[x,y]],c=[];while(st.length){const[a,b]=st.pop();if(a<=r.x-1||b<=r.y-1||a>=r.x+r.w||b>=r.y+r.h||grid[idx(a,b)]!==1)continue;grid[idx(a,b)]=0;explored[idx(a,b)]=0;c.push([a,b]);st.push([a+1,b],[a-1,b],[a,b+1],[a,b-1]);}
  for(const[a,b]of c){puff((a+.5)*T,(b+.5)*T,8,140,'#8d93a8',12);burst((a+.5)*T,(b+.5)*T,'#6b7090',9,240,.7,5);}flowT=0;reveal(Math.floor(P.x/T),Math.floor(P.y/T),18);return true;}return false;}

/* ---------- threat is a dial, and every notch pays ---------- */
const setTh=v=>{const m=run.thM||0;run.th=clamp(v,0,m);run.thL=run.th<m?1:0;};
const TR=[[3,'정예가 재료 하나 더'],[6,'층 클리어 보상 고르기'],[9,'표적이 특수 합금'],[12,'층마다 코어 조각'],[15,'보상 두 개 고르기']];
let thF=0;
function thHTML(){
 if(run.gift)return giftHTML(0);
 const t=run.th||0,m=run.thM||0,q=Math.max(0,t),N=run.top,nx=TH.findIndex(z=>z[0]>q),b=Math.round((90+32*N)*(1+.05*t)/10)*10,s=v=>(v<0?'':'+')+v+'%',f=thF?' fl':'';thF=0;
 return`<div class="thc"><b>위협도</b><button data-a="th" data-v="-1" ${t>0?'':'disabled'} aria-label="위협도 내리기">◀</button><span class="tv">${t}</span><button data-a="th" data-v="1" ${t<m?'':'disabled'} aria-label="위협도 올리기">▶</button><small>최고 ${m}<br>${run.thL?'고정':'자동'}</small><div class="tl"><span class="dn${f}">적 체력 ${s(5*t)} · 적 공격력 ${s(6*t)}${N>7?' · 저격 예고 '+aimT(t).toFixed(1)+'초':''}${TH.filter(z=>q>=z[0]).map(z=>' · '+z[1]).join('')}</span><span class="up${f}">골드 ${s(5*t)} (층당 약 ${b}G) · 재료 ${s(5*t)} · 점수 ${s(3*t)}${TR.filter(z=>q>=z[0]).map(z=>' · '+z[1]).join('')}</span></div>${nx>=0?`<div class="tn"><b>${TH[nx][0]}단계</b><span class="dn">${TH[nx][1]}</span><span class="up">${TR[nx][1]}</span></div>`:''}</div>`;
}
/* clearing a floor only opens higher notches; the dial itself follows unless it was turned down by hand */
function thUp(stars,crown){
 const t=Math.max(0,run.th||0),m=run.thM||0;if((run.th||0)<0)run.th=0;
 if(stars>=4)run.thM=Math.min(20,Math.max(m,Math.min(t+(crown?3:stars===5?2:1),Math.max(10,t+1))));
 if(!run.thL)run.th=run.thM||0;run.thL=run.th<(run.thM||0)?1:0;
}
const thEase=()=>{const t=run.th||0;return t>3?t-2:t>0?t-1:(run.dn||0)>2&&t>-3?t-1:t;};
const GIFT={gold:['골드 뭉치',()=>'+'+giftG()+'G','#ffd54f'],parts:['부품 상자',()=>'쓰는 무기 부품 6개','#6fd08c'],prec:['정밀 부품',()=>'4개','#5aa0ff'],alloy:['특수 합금',()=>'2개','#b87bff'],map:['다음 층 지도',()=>'금 간 벽과 비밀방까지','#ffe6a0'],bag:['비상 보급',()=>'구급약과 탄약 팩, 체력 회복','#ff8a8a'],mas:['무기 숙련도',()=>(WP[P.slots[0]||'pistol'].n)+' +1','#8fe0ff']};
const giftG=()=>Math.round((90+32*floorN)*.8/10)*10;
function rollGift(n){const k=Object.keys(GIFT).filter(k=>!(k==='alloy'&&floorN<8)&&!(k==='map'&&fl(run.top).map>1)&&!(k==='mas'&&(P.guns[P.slots[0]||'pistol'].mas||0)>9)),o=[];while(o.length<3&&k.length)o.push(k.splice(Math.floor(Math.random()*k.length),1)[0]);run.gift={n,o};}
function takeGift(k){
 const g=run.gift;if(!g||!g.o.includes(k))return;const p=P;g.o=g.o.filter(q=>q!==k);
 if(k==='gold')p.gold+=giftG();if(k==='parts')for(let i=0;i<6;i++)p.mats[wantedPart()]++;if(k==='prec')p.mats.prec+=4;if(k==='alloy')p.mats.alloy+=2;if(k==='map')fl(run.top).map=2;if(k==='mas'){const w=p.guns[p.slots[0]||'pistol'];w.mas=Math.min(10,(w.mas||0)+1);}
 if(k==='bag'){p.hp=p.maxHp;if(bagUsed()<p.bag.cap)p.bag.med++;const id=p.slots[0];if(id&&WP[id].res&&bagUsed()<p.bag.cap)p.bag.am[id]=(p.bag.am[id]||0)+1;for(const id of p.slots)if(id)fillGun(id,.5);}
 if(--g.n<=0)run.gift=null;sfx('special',{v:.7});save(true);
}
const giftHTML=k=>{const g=run&&run.gift;return g?`<div class="gf"><b>보상 고르기${g.n>1?' · '+g.n+'개':''}</b>${g.o.map((q,i)=>`<button data-a="gift" data-v="${q}" ${k?`data-key="Digit${i+1}"`:''}><i style="background:${GIFT[q][2]}"></i><span>${k?`<kbd>${i+1}</kbd> `:''}${GIFT[q][0]}<small>${GIFT[q][1]()}</small></span></button>`).join('')}</div>`:'';};
/* ---------- the marksman: one line, no travel time ---------- */
function snipeShot(e){
 const c=Math.cos(e.aim),s=Math.sin(e.aim);let x=e.x,y=e.y,n=0;const on=new Set([e]);let pl=0;
 for(;n<95;n++){x+=c*8;y+=s*8;if(isWall(x,y)){hitCrate(idx(Math.floor(x/T),Math.floor(y/T)),1e9);break;}
  if(!pl&&hyp(P.x-x,P.y-y)<13){pl=1;if(P.inv<=0&&P.dashT<=0)hurt(P.maxHp*.7,e.aim,'저격수의 한 발',0,1);}
  if(ally&&hyp(ally.x-x,ally.y-y)<12&&!on.has(ally)){on.add(ally);hurtAlly(ally.maxHp*.4);}
  for(const o of enemies)if(!on.has(o)&&!o.dead&&hyp(o.x-x,o.y-y)<o.r+3){on.add(o);trapHit(o,.9,c*260,s*260,1);}
  for(const b of barrels)if(!b.f&&!b.mine&&hyp(b.x-x,b.y-y)<14)blowBarrel(b,.05);}
 trails.push({beam:1,x0:e.x+c*24,y0:e.y+s*24,x1:x,y1:y,w:4,t:0,T:.32,z:18,c:'255,236,200'});spark(x,y,e.aim+Math.PI,.8,9,320);puff(x,y,3,50,'#9298ac',7,18);sfx('sniper',{v:1.25});sfx('boom',{x:e.x,y:e.y,v:.35,p:1.7});shake=Math.max(shake,6);
}
/* ---------- the gun-toting rusher: runs in shooting, lobs a grenade on the way ---------- */
function rambo(e,dt,dx,dy,d,want){
 e.gT=(e.gT===undefined?rnd(.4,1.4):e.gT)-dt;e.aim=want;
 if(e.see&&e.cd<=0){if(e.gT<=0&&d>130&&d<430){start(e,'grenUp',.6);sfx('rel1',{x:e.x,y:e.y,p:.7});return;}if(d<350){start(e,'rush',1.8);e.n=0;sfx('grunt',{x:e.x,y:e.y,p:1.25});return;}}
 const v=e.fat&&!(e.rp>rt)?[dx/d,dy/d]:steer(e,flow,P.x,P.y);if(d>60)go(e,v[0],v[1],dt);
}
/* ---------- getting past corners ---------- */
function fatLos(e,x,y){if(!losF(e.x,e.y,x,y))return false;const dx=x-e.x,dy=y-e.y,d=hyp(dx,dy)||1,o=Math.min(13,e.r*.8)*1.2,nx=-dy/d*o,ny=dx/d*o;return losF(e.x+nx,e.y+ny,x+nx*.5,y+ny*.5)&&losF(e.x-nx,e.y-ny,x-nx*.5,y-ny*.5);}
/* no headway for a while: back to the middle of the tile, then along the path tile by tile */
function steer(e,f,x,y){if(e.rc){const cx=(Math.floor(e.x/T)+.5)*T-e.x,cy=(Math.floor(e.y/T)+.5)*T-e.y,l=hyp(cx,cy);if(l>3&&e.rp>rt)return[cx/l,cy/l];e.rc=0;}return follow(e,f,x,y);}
function headway(e,m,dt){e.wm=(e.wm||0)+m;e.wt=(e.wt||0)+dt;if(e.gx0===undefined){e.gx0=e.x;e.gy0=e.y;}if(e.wt<.6)return;if(e.wm>12&&hyp(e.x-e.gx0,e.y-e.gy0)<e.wm*.22&&!(RG[e.type]&&e.fat&&!e.sab)){e.rp=rt+1.1;e.rc=1;e.rpN=(e.rpN||0)+1;}e.wm=e.wt=0;e.gx0=e.x;e.gy0=e.y;}
/* ---------- saws with a mind of their own ---------- */
function sawKinds(N,f){
 if((f.gv||0)<4)return;const m=mulberry(f.seed^30703);
 for(const t of traps)if(t.k==='saw'){const add=[];
  for(const z of t.s){const q=m();if(N>=11&&(q<.55||N<14))z.k='dash';else if(N>=14&&q<.85){z.k='twin';add.push(Object.assign({},z,{q:1-z.q,v:-z.v,hit:new Map()}));}}
  t.s.push(...add);
  if(N>=17&&m()<.75){const r=t.r,c=[];for(let y=r.y+3;y<r.y+r.h-3;y++)for(let x=r.x+3;x<r.x+r.w-3;x++)if(isWallT(x,y)&&!isWallT(x-1,y)&&!isWallT(x,y-1)){const w=isWallT(x+1,y)?2:1,h=isWallT(x,y+1)?2:1,X=(x+w/2)*T,Y=(y+h/2)*T,R=T*(1.15+w*.55);let ok=1;for(let a=0;a<20&&ok;a++)if(blocked(X+Math.cos(a*TAU/20)*R,Y+Math.sin(a*TAU/20)*R,10))ok=0;if(ok&&!objs.concat(boxes).some(o=>Math.abs(hyp(o.x-X,o.y-Y)-R)<34))c.push([X,Y,R]);}
   if(c.length){const[X,Y,R]=c[Math.floor(m()*c.length)];t.s.push({k:'orb',X,Y,R,a:m()*6,o9:m()*6,v:m()<.5?1:-1,hit:new Map()});}}}
}
function sawMove(z,r,dt){
 const p=P,L=z.b-z.a;
 if(z.k==='orb'){z.a+=z.v*dt*(1.9+1.5*Math.sin(time*.9+z.o9));z.x=z.X+Math.cos(z.a)*z.R;z.y=z.Y+Math.sin(z.a)*z.R;return;}
 const o=(z.o+.5)*T,put=()=>{const m=(z.a+L*z.q)*T;z.x=z.h?m:o;z.y=z.h?o:m;};
 if(z.k!=='dash'){z.q+=z.v*dt*((z.k==='twin'?5.4:3.6)/L);if(z.q>1){z.q=1;z.v=-1;}if(z.q<0){z.q=0;z.v=1;}put();return;}
 z.st=z.st||0;put();
 if(z.st===0){z.q+=z.v*dt*(1.3/L);if(z.q>1){z.q=1;z.v=-1;}if(z.q<0){z.q=0;z.v=1;}put();
  const near=e=>{const al=z.h?e.x-z.x:e.y-z.y,pe=z.h?e.y-z.y:e.x-z.x;return Math.abs(pe)<20&&Math.abs(al)<T*11&&(z.h?e.x:e.y)>(z.a-.6)*T&&(z.h?e.x:e.y)<(z.b+.6)*T?Math.sign(al)||1:0;};
  let s=near(p);if(!s)for(const e of enemies)if(!e.dead&&e.awake&&(s=near(e)))break;
  if(s){z.st=1;z.w=.5;z.v=s;z.n=0;sfx('slash',{x:z.x,y:z.y,p:2.2,v:1});sfx('warn',{x:z.x,y:z.y,p:1.7,gap:.1});}}
 else if(z.st===1){z.w-=dt;if(Math.random()<dt*50)spark(z.x,z.y+4,z.h?(z.v>0?Math.PI:0):-1.5*z.v,.6,2,240);if(z.w<=0){z.st=2;sfx('dash',{x:z.x,y:z.y,p:1.6,v:1.4});}}
 else if(z.st===2){z.q+=z.v*dt*16/L;if(Math.random()<dt*40)puff(z.x,z.y,1,30,'#8d93a8',6);if(z.q>=1||z.q<=0){z.q=clamp(z.q,0,1);z.st=3;z.w=1.5;spark(z.x,z.y,0,3.2,16,420);sfx('bounce',{x:z.x,y:z.y,p:.6,v:1.4});sfx('slam',{x:z.x,y:z.y,v:.6,p:1.5});shake=Math.max(shake,4);z.v*=-1;}put();}
 else{z.w-=dt;if(z.w<=0)z.st=0;}
}
/* ---------- the shove: no damage to speak of, room to breathe ---------- */
function shove(){
 const p=P,w=WP.shove,a=p.aim,R=w.R;p.shN=rt-(p.shT||-9)>1.3?1:(p.shN||0)+1;p.shT=rt;const tired=p.shN>=4;p.mcd=tired?1.5:w.cd;p.mcM=p.mcd;if(tired){p.shN=0;addText(p.x,p.y-60,'헉헉…','#a5a9bd');}
 p.swing={t:0,dur:.2,a,arc:w.arc,R,dir:1,sh:1};sfx('dash',{p:.8,v:.7});sfx('slash',{p:.6,v:.5});move(p,Math.cos(a)*5,Math.sin(a)*5);let n=0;
 for(const e of enemies.slice()){const dx=e.x-p.x,dy=e.y-p.y,d=hyp(dx,dy)||1;if(e.dead||e.z>30||e.sealed||d>=R+e.r||(d>=e.r+8&&Math.abs(angDiff(Math.atan2(dy,dx),a))>=w.arc/2+.15)||!los(p.x,p.y,e.x,e.y))continue;n++;
  if(e.type==='shield'&&!e.bare)guard(e,e.maxHp*.4,a);
  if(!e.big&&!e.rare&&(SOFT[e.act]||e.act==='hookUp'||e.act==='grenUp'||e.act==='rush')){e.act=null;e.cd=1;e.tcd=1.2;addText(e.x,e.y-64,'끊었다!','#5ce1ff',1);}
  hit(e,w.dmg,dx/d*w.kb,dy/d*w.kb,{mel:1,quiet:1});if(!e.dead&&!e.big)e.stunT=Math.max(e.stunT||0,e.elite||e.type==='brute'?.18:.4);}
 for(const b of ebullets){const dx=b.x-p.x,dy=b.y-p.y;if(b.life>0&&hyp(dx,dy)<R+10&&Math.abs(angDiff(Math.atan2(dy,dx),a))<w.arc/2+.2){b.life=0;spark(b.x,b.y,a,1,5,280);sfx('bounce',{p:1.6});if(tr('s2'))bullets.push({x:b.x,y:b.y,a:Math.atan2(-b.vy,-b.vx),spd:720,d:0,eff:420,max:560,fall:.7,dmg:b.dmg*4,pierce:1,crit:0,kb:120,col:'#ff9ae8',w:4,hit:new Set()});}}
 cratesNear(p.x,p.y,R,24*Math.pow(hpK(floorN),.85),a,w.arc);if(n){sfx('slam',{v:.45,p:1.6});shake=Math.max(shake,3);kick.x+=Math.cos(a)*5;kick.y+=Math.sin(a)*5;p.guardT=.4;hs(.025);}
}
const melK=e=>e.big||e.mini||e.type==='brute'?.45:e.elite?.6:1;
/* the old knife: its levels move to the new mods; dash training is paid back */
function migrate11(p){
 const k=p.guns&&p.guns.knife;if(k&&k.lv&&k.lv.mspd!==undefined){const l=k.lv;k.lv={mdmg:l.mdmg||0,kchg:l.mspd||0,klen:l.mreach||0,kecho:l.mdur||0};delete k.dur;}
 if(p.melee==='knife')p.melee='shove';
 const n=Math.floor(clamp(+(p.st&&p.st.dash)||0,0,60));if(p.st&&p.st.dash!==undefined){let g=0;p.mats=p.mats||{};for(let L=0;L<n;L++){g+=Math.round((9+2*L)*(1+Math.max(0,L-15)*.05));if(L>=10)p.mats.scrap=(+p.mats.scrap||0)+1+Math.floor((L-10)/3);if(L>=14&&L%2)p.mats.prec=(+p.mats.prec||0)+1+Math.floor((L-14)/8);}p.gold=(+p.gold||0)+g;delete p.st.dash;}
 return p;
}
/* ---------- 1.3: how hard a mission is, is up to you ---------- */
const JD=[{n:'쉬움',f:{hold:.67,bomb:.74},m:1,r:195,col:'#7be07b'},{n:'보통',f:{hold:1,bomb:1},m:1.8,r:160,col:'#ffcf4a'},{n:'어려움',f:{hold:1.33,bomb:1.33},m:3,r:140,col:'#ff9a4a'}];
const jobB=s=>s.k==='hold'?Math.min(60,35+floorN*2):24+Math.min(10,floorN),jobTh=()=>Math.max(0,threat()),jobT=(s,i)=>Math.round(jobB(s)*JD[i].f[s.k]*(1+.02*jobTh())),jobM=(s,i)=>Math.round(JD[i].m*(s.k==='bomb'?1.3:1)*(1+.05*jobTh())*10)/10;
const jobD=(s,i)=>s.k==='hold'?['적이 조금씩, 원이 조금 좁아짐','원이 좁아지고 후반에 사수가 섞임','원이 많이 좁아지고 정예가 섞임'][i]:['자폭병 없음','자폭병이 폭탄을 노림','자폭병과 정예'][i];
function jobGo(m,i){
 const s=m.s,o=m.o;if(i>2)return;s.jd=i;s.jm=jobM(s,i);const t=jobT(s,i);cur.par+=Math.max(0,t-jobB(s));
 if(s.k==='hold'){s.need=t;s.R=230;o.on=1;o.off=1;s.on=1;s.w=0;sfx('portal');say('신호기 곁에서 '+t+'초! 원이 점점 좁아집니다',2.2);}
 else{s.T=t;o.pt=.01;sfx('rel1');}
}
function drawJob(F){
 const s=menu.s,w=Math.min(600,VW-24),h=184,x=clamp(Math.max(VW/2-w/2,276),12,Math.max(12,VW-w-12)),y=Math.max(150,VH/2-h-60);panel(x,y,w,h);ctx.fillStyle='rgba(8,9,14,.6)';rr(x,y,w,h,8);ctx.fill();ctx.textAlign='left';F(17,1);ctx.fillStyle='#fff';ctx.fillText(s.k==='hold'?'신호기 버티기':'금고 폭파',x+16,y+27);ctx.textAlign='right';F(13);ctx.fillStyle='#ff9a6a';ctx.fillText(jobTh()?`위협도 ${jobTh()}: 시간 +${2*jobTh()}% · 보상 +${5*jobTh()}%${jobTh()>5?' · 적 +1':''}`:'',x+w-16,y+27);
 JD.forEach((d,i)=>{const yy=y+42+i*36;ctx.fillStyle='rgba(42,47,74,.9)';rr(x+12,yy,w-24,31,6);ctx.fill();ctx.fillStyle='#fac775';rr(x+18,yy+6,20,19,4);ctx.fill();ctx.textAlign='center';F(13,1);ctx.fillStyle='#1a1406';ctx.fillText(pickN(i),x+28,yy+20);ctx.textAlign='left';F(14,1);ctx.fillStyle=d.col;ctx.fillText(d.n,x+48,yy+21);F(14,1);ctx.fillStyle='#fff';ctx.fillText(jobT(s,i)+'초',x+104,yy+21);F(13);ctx.fillStyle='#c3c6d8';ctx.fillText(jobD(s,i),x+150,yy+21);ctx.textAlign='right';F(14,1);ctx.fillStyle='#9fe1cb';ctx.fillText('보상 ×'+jobM(s,i),x+w-22,yy+21);});
 ctx.textAlign='center';F(13);ctx.fillStyle='#c3c6d8';ctx.fillText((dev==='pad'?'십자키':'숫자 키')+'로 선택 · '+(dev==='pad'?padN(1):kn('use'))+' 취소',x+w/2,y+h-12);
}
function toElite(e){if(e.elite||e.big||SPC[e.type])return;e.elite=true;e.hp=e.maxHp*=2.5;e.dmg*=1.3;e.r*=1.2;e.s*=1.2;}
function holdWave(s,o){
 const N=floorN,d=s.jd||0,late=s.c>s.need*.45,cap=5+N/3+d*1.5,n=2+Math.floor(N/6)+(d>1?1:0)+(jobTh()>5?1:0),l=enemies.filter(e=>e.extra&&!e.dead);s.w=[4.4,4,3.7][d];if(l.length>=cap)return;s.wn=(s.wn||0)+1;
 const ty=late&&d>0?['grunt','runner','gunner','spray','axer','gunner']:['grunt','runner','gunner','axer'],w=wave(o.x,o.y,n,190,390,ty);if(late&&d>0&&N>=7&&!l.some(e=>e.type==='rambo')&&s.wn%2===0)w.push(...wave(o.x,o.y,1,230,390,['rambo']));
 for(const e of w)e.wv=s;if(d>1&&s.wn%2===0&&w[0])toElite(w[0]);
}
const fixable=()=>objs.find(o=>o.k==='site'&&o.on&&!o.off&&o.hp<100&&hyp(o.x-P.x,o.y-P.y)<62);
function stepFix(o,dt){
 o.fc=(o.fc||0)-dt;if(!(o.fx>0))return;if(hyp(o.x-P.x,o.y-P.y)>66||o.hp>=100){o.fx=0;return;}if(P.fireT>0)return;o.fx+=dt/1.1;if(Math.random()<dt*22)spark(o.x+rnd(-6,6),o.y-10,-1.5,1,1,200);sfx('casing',{x:o.x,y:o.y,gap:.22,p:.8});
 if(o.fx>=1){o.fx=0;o.fc=3;o.hp=Math.min(100,o.hp+35);sfx('rel2',{p:1.2});addText(o.x,o.y-52,'수리 +35','#6be08a',1);}
}
/* ---------- leaving without the walk ---------- */
const canExit=()=>portalOpen&&cur.all&&state==='play'&&!offer&&!menu&&!P.ul;
const exitNo=()=>lock||gate?'전투가 끝나야 나갈 수 있습니다':P.carry||ally||P.parcel?'옮기던 것을 먼저 끝내 주세요':subs.some(s=>s.on&&!s.st&&s.k!=='altar')||objs.some(o=>o.k==='site'&&o.on&&!o.off)?'진행 중인 임무가 있습니다':'';
function stepExit(dt){
 const p=P;if(!canExit()||!keys.KeyN){p.exT=0;p.exS=0;return;}const no=exitNo();if(no){if(!p.exS){p.exS=1;say(no,1.6);sfx('deny');}return;}
 const a=p.exT||0;p.exT=a+dt;if(Math.floor(a*8)!==Math.floor(p.exT*8))sfx('ui',{p:1+p.exT,gap:0});if(p.exT>=.6){p.exT=0;keys.KeyN=false;finishFloor();}
}
function drawExit(F,by){
 if(!canExit()||exitNo()||exitPos&&hyp(exitPos.x-P.x,exitPos.y-P.y)<46)return;const st=conds().filter(c=>c.ok).length,m=subs.filter(s=>!s.st).length,hid=b=>b.bank===1||rooms.some(r=>r.secret&&inRoom(r,b,0)),bx=boxes.filter(b=>!b.open&&!hid(b)).length,t='길게 — 나가기 (별 '+st+'/5)',t2=[m?'임무 '+m+'개':'',bx?'상자 '+bx+'개':''].filter(Boolean).join(', ');
 const ek=kn('exit'),ew=capW(ek,20);F(14,1);const w1=ctx.measureText(t).width;F(13);const w2=t2?ctx.measureText(t2+' 남음').width+14:0,w=w1+w2+ew+36,x=VW/2-w/2,y=newT>0&&newbies.length?VH-140-newbies.length*54:by-44-(P.use?34:0);panel(x,y,w,32);const k=clamp((P.exT||0)/.6,0,1);if(k>0){ctx.fillStyle='rgba(92,225,255,.35)';rr(x,y,Math.max(8,w*k),32,8);ctx.fill();}
 cap(ek,x+10,y+6,20);F(14,1);ctx.fillStyle='#fff';ctx.fillText(t,x+18+ew,y+21);if(t2){F(13);ctx.fillStyle='#ffcf4a';ctx.fillText(t2+' 남음',x+32+ew+w1,y+21);}
}
/* ---------- the magnet: once a floor, for free ---------- */
const magWant=k=>!(k.k==='ammo'&&P.guns[k.v]&&P.guns[k.v].res>=resMax(k.v))&&!(k.k==='hp'&&P.hp>=P.maxHp-1);
function magnet(){
 const p=P;if(!(cur.mag>0)){say('이 층에서 쓸 자석이 없습니다',1.4);sfx('deny');return;}const l=pickups.filter(k=>!k.mg&&magWant(k));if(!l.length){say('끌어올 것이 없습니다',1.2);sfx('deny');return;}
 cur.mag--;l.sort((a,b)=>hyp(a.x-p.x,a.y-p.y)-hyp(b.x-p.x,b.y-p.y)).forEach((k,i)=>{k.mg=1;k.md=Math.min(1.1,i*Math.min(.03,1.1/l.length));k.mv=120;k.vx=k.vy=0;});sfx('portal',{p:1.6,v:.7});sfx('rel2',{p:.7});light(p.x,p.y-10,260,'120,200,255',.5);for(const r of[60,130,210])parts.push({ring:r,x:p.x,y:p.y,z:0,life:.35,max:.35});say('자석! '+l.length+'개',1.2);
}
/* ---------- the finishing move: mark, cut, silence, burst ---------- */
const ULT=70;
const ultCap=e=>e.big?.1:e.mini?.12:e.rare?.3:e.elite?.5:9;
function ultAdd(e){const p=P;if(!p.guns.knife||p.ul||e.type==='orb')return;const a=p.ult||0;if(a>=ULT)return;p.ult=Math.min(ULT,a+(tr('k2')?1.5:1)*(e.cutK?3:1)*(e.big||e.mini?6:e.rare?4:e.elite?2:1)*(e.extra?.5:1));if(p.ult>=ULT){say('필살기 준비 완료! '+kn('ult'),1.6);sfx('special',{v:.5,p:1.4});light(p.x,p.y-20,160,'170,120,255',.4);}}
function ultGo(){
 const p=P;if(!p.guns.knife){say('칼이 있어야 쓸 수 있습니다',1.4);return sfx('deny');}if(p.ul||p.dashT>0||p.carry)return;if(p.ban==='mel'){say('근접 금지!',.8);return sfx('deny');}if((p.ult||0)<ULT){say('난무 '+Math.floor((p.ult||0)/ULT*100)+'%',1);return sfx('deny');}
 const c0=enemies.filter(e=>!e.dead&&!e.sealed&&!(e.inv>0)&&e.z<30&&Math.abs(e.x-cam.x-VW/2)<VW/2-30&&Math.abs(e.y-cam.y-VH/2)<VH/2-50&&hyp(e.x-p.x,e.y-p.y)<470),l=[];for(let g=1,o=[p];g;){const q=c0.filter(e=>!l.includes(e)&&o.concat(l).some(z=>los(z.x,z.y,e.x,e.y)));l.push(...q);g=q.length;}if(!l.length){say('벨 적이 없습니다',1);return sfx('deny');}
 const seq=[];let x=p.x,y=p.y,left=l.slice();const mxN=tr('k2')?12:8;while(seq.length<mxN&&left.length){left.sort((a,b)=>hyp(a.x-x,a.y-y)-(a.elite||a.big||a.mini?60:0)-hyp(b.x-x,b.y-y)+(b.elite||b.big||b.mini?60:0));const e=left.shift();seq.push(e);x=e.x;y=e.y;}
 const u=seq.slice();for(let i=0;seq.length<8;i++)seq.push(u[i%u.length]);
 p.ult=0;p.bl=p.sl=p.ec=null;p.ul={ph:0,t:0,l:seq,u,i:0,x0:p.x,y0:p.y,w:0};mouse.r=false;sfx('heart',{v:1.6});sfx('roar',{p:1.9,v:.35});sfx('dash',{p:.5});
}
function ultStep(dt){
 const p=P,u=p.ul;u.t+=dt;p.inv=Math.max(p.inv,1.1);p.hinv=0;
 for(const t of trails)t.t+=dt*(u.ph>1?.12:.55);trails=trails.filter(t=>t.t<t.T);for(const l of lights)l.life-=dt;lights=lights.filter(l=>l.life>0);for(const g of ghosts)g.life-=dt*.5;ghosts=ghosts.filter(g=>g.life>0);for(const q of parts){q.life-=dt*.5;if(!q.ring&&!q.flash){q.x+=(q.vx||0)*dt*.3;q.y+=(q.vy||0)*dt*.3;}}parts=parts.filter(q=>q.life>0);shake*=Math.pow(.001,dt);
 if(u.ph===0){const n=Math.min(u.u.length,Math.floor(u.t/.3*u.u.length)+1);if(n>u.w){u.w=n;sfx('ui',{p:1+n*.14,v:2,gap:0});}if(u.t>.36){u.ph=1;u.t=0;u.nx=0;}return;}
 if(u.ph===1){if(u.t<u.nx)return;if(u.i>=u.l.length){u.ph=2;u.t=0;puff(p.x,p.y,4,60,'#aeb6cc',8);p.x=u.x0;p.y=u.y0;sfx('rel1',{p:.7,v:1.4});return;}
  const e=u.l[u.i],a=u.i?Math.atan2(e.y-p.y,e.x-p.x)+(hyp(e.x-p.x,e.y-p.y)<40?rnd(1.5,3):0):Math.atan2(e.y-p.y,e.x-p.x),ox=p.x,oy=p.y;let nx=e.x+Math.cos(a)*(e.r+26),ny=e.y+Math.sin(a)*(e.r+26);
  for(let k=0;k<6&&blocked(nx,ny,8);k++){nx+=(e.x-nx)*.3;ny+=(e.y-ny)*.3;}if(blocked(nx,ny,8)){nx=ox;ny=oy;}
  for(let k=0;k<4;k++)ghosts.push({x:ox+(nx-ox)*k/4,y:oy+(ny-oy)*k/4,walk:k,life:.42});p.x=nx;p.y=ny;p.aim=a;p.face=Math.cos(a)<0?-1:1;p.dvx=Math.cos(a);p.dvy=Math.sin(a);p.fin={t:.2,a};
  trails.push({x0:ox,y0:oy,x1:nx+Math.cos(a)*18,y1:ny+Math.sin(a)*18,w:15,sd:u.i%2?1:-1,t:0,T:.5,z:14});const q=a+(u.i%2?1:-1)*rnd(.6,1.2),L=e.r*3.4+10;trails.push({x0:e.x-Math.cos(q)*L,y0:e.y-20-Math.sin(q)*L,x1:e.x+Math.cos(q)*L,y1:e.y-20+Math.sin(q)*L,w:6,t:0,T:.6});
  e.flash=.09;spark(e.x,e.y,a,.7,6,420);light(e.x,e.y-18,120,'190,170,255',.16);sfx('slash',{p:.95+.09*u.i,v:1.5,gap:0});sfx('crit',{p:.9+.09*u.i,v:.8,gap:0});kick.x+=Math.cos(a)*7;kick.y+=Math.sin(a)*7;u.i++;u.t=0;u.nx=Math.max(.05,.16-.018*u.i);return;}
 if(u.t<.3)return;
 /* the burst */
 p.ul=null;p.fin=null;p.inv=1.1;p.lastW='knife';let n=0;stop=.1;slow=Math.max(slow,.35);shake=16;flashW=.12;sfx('slam',{p:1.1,v:1.3,gap:0});sfx('boom',{v:.6,p:1.3,gap:0});sfx('special',{v:.7,p:1.2});
 for(const e of u.u){if(e.dead)continue;const af=aff(e,'cut','mel'),a=Math.atan2(e.y-u.y0,e.x-u.x0),c=ultCap(e);if(!af||e.inv>0){addText(e.x,e.y-60,'막음','#8d93a8',1);continue;}n++;for(const s of[-1,1])trails.push({x0:e.x-34,y0:e.y-20-s*26,x1:e.x+34,y1:e.y-20+s*26,w:9,t:0,T:.35});spray(e.x,e.y,a,3,16,430,'#c22834');light(e.x,e.y-20,130,'210,190,255',.25);
  const d=Math.min(c,af<.5?Math.min(c,.5):c)*e.maxHp;e.ulK=1;e.cutK=1;wake(e);e.hp-=d;e.flash=.12;if(e.type==='chief'&&e.act==='heal')e.hDmg=Math.max(e.hDmg,e.hp+e.maxHp*.07);if(c<9)addText(e.x,e.y-60*e.s,Math.round(d)+'!','#d9b8ff',1);if(e.hp<=0)kill(e,Math.cos(a)*300,Math.sin(a)*300);e.cutK=0;if(!e.dead&&!e.big)e.stunT=Math.max(e.stunT||0,.8);if(!e.dead)e.wd=rt+4;}
 addText(p.x,p.y-88,'난무! '+n,'#e6d4ff',1);if(!u.u.every(e=>e.trn))cur.score+=Math.round(300*(1+.1*(floorN-1)));
}
function drawUlt(){
 const u=P.ul;if(!u)return;const k=u.ph?1:clamp(u.t/.16,0,1);ctx.fillStyle=`rgba(6,4,18,${.74*k})`;ctx.fillRect(cam.x-60,cam.y-60,VW+120,VH+120);
 u.u.forEach((e,i)=>{if(e.dead)return;drawEnemy(e);if(i<u.w||u.ph){const y=e.y-22*e.s,q=u.ph?1:1+.8*clamp(1-(u.t-(i/u.u.length)*.3)/.12,0,1),R=(e.r+17)*q;ctx.strokeStyle='#d0aaff';ctx.lineWidth=4.5;ctx.beginPath();for(let j=0;j<4;j++){const a=j*Math.PI/2+Math.PI/4;ctx.moveTo(e.x+Math.cos(a)*R,y+Math.sin(a)*R);ctx.lineTo(e.x+Math.cos(a)*(R-12),y+Math.sin(a)*(R-12));}ctx.stroke();if(!u.ph){ctx.fillStyle='#fff';ctx.beginPath();ctx.moveTo(e.x,y-5);ctx.lineTo(e.x+5,y);ctx.lineTo(e.x,y+5);ctx.lineTo(e.x-5,y);ctx.fill();}}});
 for(const g of ghosts){ctx.globalAlpha=clamp(g.life,0,.4);blit(ctx,body(skinK(),frame(1,g.walk),0,0,1),Math.round(g.x),Math.round(g.y),P.face,1);}ctx.globalAlpha=1;drawPlayer();
}
/* where a cut would end, shown before you press */
function bladePath(vx,vy){
 const p=P,s=ws('knife'),L=BL_L*s.len,w=BL_W*(1+.3*pk('knife','klen'))+4;if(!enemies.some(e=>!e.dead&&e.z<30&&!e.sealed&&lineD(e.x,e.y,p.x,p.y,p.x+vx*(L+24),p.y+vy*(L+24))<w+e.r&&los(p.x,p.y,e.x,e.y)))return null;
 let x=p.x,y=p.y;const r=8;for(let d=0;d<L;d+=6){if(!blocked(x+vx*6,y,r))x+=vx*6;if(!blocked(x,y+vy*6,r))y+=vy*6;}return{x,y,L,w};
}
function drawBladeAim(){
 const p=P;if(state!=='play'||!bladeReady()||p.ul||p.dashCd>.12)return;let mx=axX(),my=axY();if(!mx&&!my){mx=Math.cos(p.aim);my=Math.sin(p.aim);}const l=hyp(mx,my),b=bladePath(mx/l,my/l);if(!b)return;
 const dx=b.x-p.x,dy=b.y-p.y,d=hyp(dx,dy);if(d<20)return;ctx.save();ctx.globalAlpha=.5;ctx.strokeStyle='#9fe3ff';ctx.lineWidth=2;ctx.setLineDash([9,9]);ctx.beginPath();ctx.moveTo(p.x+dx/d*20,p.y+dy/d*20);ctx.lineTo(b.x-dx/d*16,b.y-dy/d*9);ctx.stroke();ctx.setLineDash([]);ctx.globalAlpha=.7;ell(b.x,b.y,14,7);ctx.stroke();ctx.fillStyle='rgba(150,220,255,.25)';ctx.fill();ctx.restore();
}
/* tougher foes shrug off more of the dash, but the wound leaves them open to gunfire */
const bladeK=e=>e.big?.2:e.mini?.25:e.rare?.2:e.type==='brute'?.45:e.elite?.5:1,bossK=N=>N<10?1:N<=15?1.15+.09*(N-10):Math.min(2.6,1.6+.03*(N-15));
/* ---------- 1.4: rebirth. What stays is a tree; what changes is the world ---------- */
const TREE={
 k1:{b:0,n:'두 자루',d:'대쉬베기를 두 번까지 모아 둠',c:[5],need:0},
 k2:{b:0,n:'만개',d:'난무가 12명까지 벰. 게이지도 1.5배 빨리 참',c:[5],need:3},
 k3:{b:0,n:'폭렬',d:'대쉬베기로 지나간 자리가 폭발 (나는 안 다침)',c:[7],need:6},
 k4:{b:0,n:'칼 피해',d:'+8%씩',c:[2,2,3,3,4],need:0,v:L=>'+'+8*L+'%'},
 g1:{b:1,n:'교대 사격',d:'무기를 바꾼 뒤 2초 동안 총 피해 +40%',c:[4],need:0},
 g2:{b:1,n:'공짜 탄',d:'처치하면 15%씩, 2초 동안 탄이 안 줄어듦',c:[3,4],need:3,v:L=>15*L+'%'},
 g3:{b:1,n:'급소',d:'약점 피해 배율 +25%p씩',c:[4,6],need:6,v:L=>'+'+25*L+'%p'},
 g4:{b:1,n:'총 피해',d:'+6%씩',c:[2,2,3,3,4],need:0,v:L=>'+'+6*L+'%'},
 s1:{b:2,n:'두 번째 기회',d:'층마다 한 번, 쓰러지면 체력 40%로 일어남',c:[6],need:3},
 s2:{b:2,n:'되치기 밀치기',d:'밀치기로 막은 탄환이 적에게 돌아감',c:[4],need:0},
 s3:{b:2,n:'강골',d:'최대 체력 +12씩',c:[2,2,3,3,4],need:0,v:L=>'+'+12*L},
 s4:{b:2,n:'전리품',d:'정예와 표적을 잡으면 체력 4%씩 회복',c:[3,4],need:6,v:L=>4*L+'%'},
 e1:{b:3,n:'강한 자석',d:'자석을 한 층에 한 번씩 더',c:[3,5],need:0,v:L=>1+L+'번'},
 e2:{b:3,n:'낙하산',d:'환생하면 6층, 11층에서 시작 (골드와 재료 지원)',c:[4,6],need:3,v:L=>1+5*L+'층'},
 e3:{b:3,n:'보물 사냥꾼',d:'층을 깨면 언제나 보상 고르기. 하나 더 고름',c:[6],need:6},
 e4:{b:3,n:'큰손',d:'골드와 재료 +8%씩',c:[2,2,3,3,4],need:0,v:L=>'+'+8*L+'%'}};
const TBR=[['칼','#9fe3ff'],['총','#ffcf4a'],['생존','#7be07b'],['탐색','#d9a8ff']];
const metaNew=()=>({re:0,sp:0,tree:{},inf:0,deep:0,mas:{}});
/* anything from storage or a pasted code goes through here */
function metaClean(o){const m=metaNew(),n=(v,a)=>Number.isFinite(+v)?Math.floor(clamp(+v,0,a)):0;if(!o||typeof o!=='object')return m;m.re=n(o.re,999);m.sp=n(o.sp,9999);m.inf=n(o.inf,999);m.deep=n(o.deep,999);for(const k in TREE){const v=n(o.tree&&o.tree[k],TREE[k].c.length);if(v)m.tree[k]=v;}for(const id in WP){const v=n(o.mas&&o.mas[id],10);if(v)m.mas[id]=v;}return m;}
let meta=metaClean(store.get('wipeout_meta'));
const saveMeta=()=>store.set('wipeout_meta',meta);
function tr(k){return meta.tree[k]||0;}
const RB=20,canRe=()=>run.top>RB,rePts=()=>{const F=run.top-1;return F<RB?0:10+(F-RB)+2*Math.floor((F-RB)/5)+Math.floor((run.thM||0)/4);};
const spent=b=>Object.keys(TREE).reduce((a,k)=>a+(b===undefined||TREE[k].b===b?tr(k):0),0),infC=()=>5+meta.inf;
const treeOK=k=>{const t=TREE[k],L=tr(k);return L<t.c.length&&meta.sp>=t.c[L]&&spent(t.b)>=t.need;};
const catchG=()=>meta.re&&floorN===run.top&&floorN<=Math.ceil(meta.deep/2)?3:1;
const WORLD=[['2회차','특수몹이 2층부터, 미니보스가 3층부터 나옵니다'],['3회차','새 특수몹 위생병. 대장이 탄막을 씁니다'],['4회차','새 미니보스 레이저 포탑이 나옵니다'],['5회차','미니보스가 둘씩 나옵니다'],['6회차부터','적이 계속 강해집니다']];
let rePick=null,reAsk=0;
function rebirth(){
 if(!canRe())return;const id=rePick&&P.guns[rePick]&&rePick!=='shove'?rePick:'pistol',keep=JSON.parse(JSON.stringify(P.guns[id]));meta.deep=Math.max(meta.deep,run.top-1);meta.sp+=rePts();for(const k in P.guns)if(P.guns[k].mas)meta.mas[k]=Math.max(meta.mas[k]||0,P.guns[k].mas);meta.re++;saveMeta();
 const thM=run.thM||0,st=1+5*tr('e2');run={top:st,floors:{},th:0,thM,thL:thM?1:0,seen:{}};floorN=st;kills=0;P=newPlayer();for(const k in P.guns)P.guns[k].mas=meta.mas[k]||0;
 P.guns[id]=keep;if(!WP[id].mel&&id!=='pistol'){P.slots[0]=id;P.cur=0;}if(WP[id].mel&&!WP[id].blade)P.melee=id;
 if(st>1){P.gold+=st>10?5200:1900;for(const k of PARTS)P.mats[k]+=st>10?34:15;P.mats.scrap+=st>10?70:30;P.mats.prec+=st>10?12:4;if(st>10)P.mats.alloy+=3;if(!P.slots[0]||P.slots[0]==='pistol'){P.guns.rifle=P.guns.rifle||newGun('rifle');P.slots[0]='rifle';P.cur=0;}}
 recalc(P);P.hp=P.maxHp;for(const k in P.guns)fillGun(k,1);reAsk=0;rePick=null;SNAP=JSON.stringify(playerJSON());openShop();tab='re';render();sfx('special',{v:1});sfx('clear',{w:.3});
}
function reHTML(){
 const F=run.top-1,ok=canRe(),R=meta.re+1,nx=WORLD[Math.min(meta.re,4)],id=rePick&&P.guns[rePick]?rePick:Object.keys(P.guns).filter(k=>k!=='shove').sort((a,b)=>WP[b].mods.reduce((t,m)=>t+P.guns[b].lv[m],0)-WP[a].mods.reduce((t,m)=>t+P.guns[a].lv[m],0))[0];rePick=id;
 const node=k=>{const t=TREE[k],L=tr(k),mx=t.c.length,op=spent(t.b)>=t.need;return`<button class="nd ${L?'got':''} ${L>=mx?'mx':''}" data-a="tree" data-v="${k}" ${treeOK(k)?'':'disabled'} style="--c:${TBR[t.b][1]}"><b>${t.n}${mx>1?` <em>${L}/${mx}</em>`:''}</b><small>${t.d}${t.v&&L?` (지금 ${t.v(L)})`:''}</small><u>${L>=mx?'완료':!op?`${t.need}개 찍으면 열림`:t.c[L]+'점'}</u></button>`;};
 return`<div class="rb"><div class="rl"><div class="rt"><b>${R}회차</b><span>환생 점수 <strong>${meta.sp}</strong></span></div>
 ${meta.re?`<p class="dn">적 체력 +${8*meta.re}% · 적 공격력 +${6*meta.re}%</p><p class="up">${Math.ceil(meta.deep/2)}층까지 골드와 재료 3배</p><ul>${WORLD.slice(0,Math.min(meta.re,4)).map(w=>`<li>${w[1]}</li>`).join('')}</ul>`:'<p class="dim">20층 대장을 잡으면 환생할 수 있습니다. 층, 골드, 훈련은 처음으로 돌아가고, 아끼는 무기 하나와 환생 점수를 얻습니다.</p>'}
 <h3>다음 환생</h3><p>${ok?`지금 환생하면 <strong>${rePts()}점</strong>. 한 층 더 깰 때마다 1점씩 늘어납니다.`:`${RB}층을 깨면 열립니다. 지금 ${F}층까지 깼습니다.`}</p><p class="dim">${nx[0]}: ${nx[1]}</p>
 ${ok?`<p>들고 갈 무기</p><div class="kp">${Object.keys(P.guns).filter(k=>k!=='shove').map(k=>`<button data-a="reGun" data-v="${k}" class="${k===id?'on':''}" aria-pressed="${k===id}">${img(gunPic(k),1.5)}<small>${WP[k].n}</small></button>`).join('')}</div><button class="go rg" data-a="reborn">${reAsk?`정말 환생할까요? ${WP[id].n} 말고는 사라집니다`:`${WP[id].n} 들고 환생하기`}</button>`:''}
 <p class="dim">남는 것: 스킬트리, 고른 무기 하나, 숙련도, 스킨, 별과 기록</p></div>
 <div class="tre">${TBR.map((b,i)=>`<div class="tc"><h3 style="color:${b[1]}">${b[0]} <small>${spent(i)}</small></h3>${Object.keys(TREE).filter(k=>TREE[k].b===i).sort((a,c)=>TREE[a].need-TREE[c].need).map(node).join('')}</div>`).join('')}
 <button class="nd inf ${meta.inf?'got':''}" data-a="tree" data-v="inf" ${meta.sp>=infC()?'':'disabled'} style="--c:#ff9d3c"><b>끝없는 단련 <em>${meta.inf}</em></b><small>모든 피해와 최대 체력 +2%씩. 끝이 없습니다${meta.inf?` (지금 +${2*meta.inf}%)`:''}</small><u>${infC()}점</u></button></div></div>`;
}
function treeBuy(k){if(k==='inf'){if(meta.sp<infC())return;meta.sp-=infC();meta.inf++;}else{if(!TREE[k]||!treeOK(k))return;meta.sp-=TREE[k].c[tr(k)];meta.tree[k]=tr(k)+1;}saveMeta();const o=P.maxHp;recalc(P);P.hp=Math.min(P.maxHp,P.hp+Math.max(0,P.maxHp-o));}
/* two cuts in store */
function kSync(){const p=P,m=1+tr('k1');if(!(p.ks>0)||p.kc===undefined)p.kc=m;return p.kc;}
/* heals its friends; worth shooting first */
function stepMedic(e,dt){let b=null,bs=.985;for(const o of enemies)if(o!==e&&!o.dead&&!o.sealed&&o.type!=='orb'&&o.hp/o.maxHp<bs&&hyp(o.x-e.x,o.y-e.y)<235&&los(e.x,e.y,o.x,o.y)){bs=o.hp/o.maxHp;b=o;}e.heal=b;if(b){b.hp=Math.min(b.maxHp,b.hp+b.maxHp*dt*(b.big?.012:b.mini||b.rare?.03:.09));if(Math.random()<dt*7)parts.push({x:b.x+rnd(-9,9),y:b.y,z:rnd(8,28),vx:0,vy:0,vz:55,life:.45,max:.45,col:'#7dff9a',size:4});}}
/* ---------- laser turret: beams that sweep the room ---------- */
const beamN=e=>e.hp<e.maxHp*.5?4:3;
function beamEnd(e,a){let x=e.x,y=e.y;const c=Math.cos(a)*8,s=Math.sin(a)*8;for(let i=0;i<110;i++){if(isWall(x+c,y+s)){hitCrate(idx(Math.floor((x+c)/T),Math.floor((y+s)/T)),4);break;}x+=c;y+=s;}return[x,y];}
function laserAct(e,dt){
 if(e.cool>0){e.cool-=dt;e.bm=0;if(Math.random()<dt*20)puff(e.x,e.y,1,40,'#aab0c0',8,30);return;}
 const rage=e.hp<e.maxHp*.5;if(e.at<1.15){e.bm=1;e.sp=(e.sp||0);if(!e.lz){e.lz=1;e.dr=Math.random()<.5?1:-1;sfx('warn',{x:e.x,y:e.y,p:.7});}return;}
 if(e.lz===1){e.lz=2;sfx('portal',{x:e.x,y:e.y,p:.6,v:.9});shake=Math.max(shake,5);}e.bm=2;e.sp+=dt*e.dr*(rage?.72:.55);sfx('fire',{x:e.x,y:e.y,gap:.3,p:1.7,v:.7});
 for(let i=0;i<beamN(e);i++){const[x,y]=beamEnd(e,e.sp+i*TAU/beamN(e));if(P.inv<=0&&P.dashT<=0&&lineD(P.x,P.y,e.x,e.y,x,y)<12)hurt(e.dmg*1.9,e.sp+i*TAU/beamN(e),'레이저 포탑의 광선');if(Math.random()<dt*24)spark(x,y,rnd(0,6),1,1,200);}
 if(e.at>5.2){e.at=0;e.lz=0;e.cool=1.9;addText(e.x,e.y-70,'과열! 지금 쏘세요','#ffcf4a',1);}
}
function drawBeams(){for(const e of enemies){if(e.dead)continue;if(e.type==='medic'&&e.heal&&!e.heal.dead){const o=e.heal;ctx.strokeStyle='rgba(16,40,24,.8)';ctx.lineWidth=6;ctx.beginPath();ctx.moveTo(e.x,e.y-20);ctx.quadraticCurveTo((e.x+o.x)/2,(e.y+o.y)/2-44+Math.sin(rt*9)*5,o.x,o.y-20);ctx.stroke();ctx.strokeStyle='#7dff9a';ctx.lineWidth=2.5;ctx.stroke();}
 if(e.type==='laser'&&e.bm&&!e.sealed)for(let i=0;i<beamN(e);i++){const[x,y]=beamEnd(e,e.sp+i*TAU/beamN(e));if(e.bm===1){ctx.strokeStyle='rgba(255,70,90,.75)';ctx.lineWidth=2;ctx.setLineDash([8,8]);ctx.beginPath();ctx.moveTo(e.x,e.y-14);ctx.lineTo(x,y-14);ctx.stroke();ctx.setLineDash([]);continue;}const w=11+Math.sin(rt*40+i)*2;for(const[c,k]of[['rgba(255,40,80,.35)',2.3],['#ff4a6a',1.2],['#fff',.45]]){ctx.strokeStyle=c;ctx.lineWidth=w*k;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(e.x,e.y-14);ctx.lineTo(x,y-14);ctx.stroke();}}}}
/* ---------- panels: title, shop, armory ---------- */
let uiMode='title';
let uiAt=0;
ui.addEventListener('pointerdown',()=>{if(uiMode==='clear')skipSeq();});
function openUI(m){uiAt=performance.now();ui.classList.toggle('see',m==='clear'||m==='over');uiMode=m;state=m==='title'?'title':m;render();ui.style.display='block';ui.scrollTop=0;siteScreen(m);if(m==='clear')playClear();}
const MATC=k=>k==='prec'?'#5aa0ff':MAT[k].g===3?'#b87bff':GC[MAT[k].g];
const mat=k=>`<span class="m ${P.mats[k]?'':'z'}"><i style="background:${MATC(k)}"></i><span class="mn">${MAT[k].n}</span><b>${P.mats[k]}</b></span>`;
function modCost(id,m){const L=P.guns[id].lv[m];if(L>=MAXLV)return null;const need={},ct=L<catchTo(id)?.25:1,q=v=>Math.max(1,Math.ceil(v*ct));need[MOD[m].m]=q(2+Math.floor(L/4));need.scrap=q(2+Math.floor(L/5));if(L>=4&&L%2&&ct===1)need.prec=1+Math.floor(L/7);if(L>=10&&L%5===4&&ct===1)need.alloy=1+Math.floor(L/20);
 return{gold:Math.max(1,Math.round((8+2*L)*(1+Math.max(0,L-15)*.05)*WP[id].cost*ct)),need,ct};}
const SPLV=12;let bulk=1;
/* what one press really buys: how many steps and the full price */
function bulkMod(id,m){const lv=P.guns[id].lv,L=lv[m],have=Object.assign({},P.mats);let g=0,n=0;while(n<bulk){const c=modCost(id,m);if(!c||P.gold<g+c.gold||Object.keys(c.need).some(k=>have[k]<c.need[k]))break;for(const k in c.need)have[k]-=c.need[k];g+=c.gold;n++;lv[m]++;}lv[m]=L;return n>1?{n,g}:{n:1,g:(modCost(id,m)||{gold:0}).gold};}
function bulkStat(s){const L=P.st[s.k],have=Object.assign({},P.mats);let g=0,n=0;while(n<bulk&&P.st[s.k]<s.max){const c=statCost(s),q=statNeed(s);if(P.gold<g+c||Object.keys(q).some(k=>have[k]<q[k]))break;for(const k in q)have[k]-=q[k];g+=c;n++;P.st[s.k]++;}P.st[s.k]=L;return n>1?{n,g}:{n:1,g:statCost(s)};}
const can=c=>P.gold>=c.gold&&Object.keys(c.need).every(k=>P.mats[k]>=c.need[k]);
function pay(c){P.gold-=c.gold;for(const k in c.need)P.mats[k]-=c.need[k];}
const EX=[{n:'고철',k:['scrap'],c:20,to:'prec',g:8},{n:'아무 부품',k:PARTS,c:12,to:'prec',g:10},{n:'정밀 부품',k:['prec'],c:6,to:'alloy',g:30},{n:'특수 합금',k:['alloy'],c:12,to:'core',g:120}];
const exGold=x=>Math.round(x.g*(1+.06*floorN)),exOK=x=>P.gold>=exGold(x)&&x.k.reduce((a,k)=>a+P.mats[k],0)>=x.c;
function exchange(x){P.gold-=exGold(x);for(let i=0;i<x.c;i++){const k=x.k.reduce((a,b)=>P.mats[b]>P.mats[a]?b:a);P.mats[k]--;}P.mats[x.to]++;}
const off=()=>P.disc?.8:1,matPrice=k=>Math.round(MAT[k].p*(1+.06*floorN)*off());
const gunPrice=id=>Math.round(WP[id].price*(1+.05*floorN)*off());
const rerollCost=()=>Math.round((10+floorN*2)*Math.pow(1.5,reroll));
function rollShelf(){
 shelf=[];const used={};
 for(let i=0;i<6;i++){let k=i<4?wantedPart():Math.random()<.45?'scrap':'prec';if(floorN>4&&i===5&&Math.random()<.35)k='alloy';if(used[k]){k=pick(PARTS);if(used[k])continue;}used[k]=1;shelf.push({k,n:k==='scrap'?6:MAT[k].g>1?1:3});}
 shelfW=[];const pool=MAINS.filter(id=>floorN>3||WP[id].price<200).concat(['knife','bat','hammer'].filter(id=>!P.guns[id]&&(floorN>3||id!=='hammer')));for(let i=0;i<2&&pool.length;i++)shelfW.push(pool.splice(ri(0,pool.length-1),1)[0]);
}
function gunLine(id){const s=ws(id),n=v=>+v.toFixed(1);if(WP[id].blade)return`피해 ${n(s.dmg)} · 충전 ${n(s.chg)}초 · 거리 ${n(150*s.len/T)}칸 · 치명타 +25%<br>적이 있는 쪽으로 대쉬하면 지나간 적을 전부 벱니다<br>정예 50%, 표적과 보스 20%. 대신 4초 동안 총 피해 +20%`;if(WP[id].mel)return`피해 ${n(s.dmg)} · 초당 ${n(1/s.cd)}번 · 거리 ${n(s.R/T)}칸<br>내구도 ${Math.round(P.guns[id].dur)}/${s.durMax}${WP[id].blunt?' · 금 간 벽을 부숨':' · 치명타 +25%'}<br>때리는 동안 받는 피해 -25% · 정예에게 60%, 보스와 거한에게 45%`;return`피해 ${n(s.dmg)}${s.num>1?' × '+s.num:''} · 초당 ${n(s.rate)}발 · 탄창 ${s.mag}<br>유효 사거리 ${n(s.eff/T)}칸 (최대 ${n(s.max/T)}칸) · 재장전 ${n(s.load)}초 · 총소리 ${NOISE[id]}칸${s.pierce?' · 관통 '+s.pierce:''}${s.boom?' · 폭발 반경 '+n(s.boom*P.area/T)+'칸':''}`;}
const doable=id=>WP[id].mods.filter(m=>{const c=modCost(id,m);return c&&can(c);}).length+(spCan(id)?1:0);
/* the first special takes one core, the second three and deeper mods */
const spN=g=>g.sp?g.sp2?0:2:1,spLv=n=>n===2?SPLV2:SPLV,spC=n=>n===2?3:1,spCan=id=>{const g=P.guns[id],n=spN(g);return n&&WP[id].mods.length&&P.mats.core>=spC(n)&&WP[id].mods.every(m=>g.lv[m]>=spLv(n));};
const BADGE={re:()=>Object.keys(TREE).filter(treeOK).length||(meta.sp>=infC()?1:0)||(canRe()&&!meta.re?'!':0),supply:()=>P.guns[P.melee].dur!==undefined&&P.guns[P.melee].dur<ws(P.melee).durMax*.35?'수리':0,bench:()=>Object.keys(P.guns).reduce((a,id)=>a+doable(id),0),train:()=>STATS.filter(statCan).length};
/* what the next level really changes, read from the same numbers the gun fires with */
function gain(id,m){const g=P.guns[id],a=ws(id);g.lv[m]++;const b=ws(id);g.lv[m]--;const n=v=>+v.toFixed(v<30?2:1),o=[];
 for(const[k,t,f]of[['dmg','피해',n],['chg','충전',v=>n(v)+'초'],['len','거리',v=>n(150*v/T)+'칸'],['echo','잔상 피해',v=>Math.round(v*100)+'%'],...(WP[id].blade?[]:[['cd','초당',v=>n(1/v)+'번']]),...(WP[id].blade?[]:[['R','거리',v=>n(v/T)+'칸']]),['durMax','내구도',n],['rate','초당 발사',n],['mag','탄창',n],['load','재장전',v=>n(v)+'초'],['eff','사거리',v=>n(v/T)+'칸'],['pierce','관통',n],['crit','치명타 피해',v=>'+'+Math.round(v*100)+'%'],['boom','폭발 반경',v=>n(v*P.area/T)+'칸'],['burst','연발',n]])if(a[k]!==undefined&&f(a[k])!==f(b[k]))o.push(`${t} ${f(a[k])} → <strong>${f(b[k])}</strong>`);
 if(b.spr<a.spr*.99)o.push('탄퍼짐 감소');return o.slice(0,2).join(' · ');}
const MK=['Q','W','E','R','T'];
/* ---------- rest stop: compact lists ---------- */
const costChips=n=>Object.keys(n).map(k=>`<span class="c ${P.mats[k]<n[k]?'no':''}"><i style="background:${MATC(k)}"></i>${MAT[k].n} ${n[k]}</span>`).join('');
const badge=n=>`<em class="${n?'':'z'}">${n||0}</em>`;
function statNeed(s){const L=P.st[s.k],n={};if(s.k==='gren')return n;if(L>=10)n.scrap=1+Math.floor((L-10)/3);if(L>=14&&L%2)n.prec=1+Math.floor((L-14)/8);return n;}
const statCan=s=>{const n=statNeed(s);return P.st[s.k]<s.max&&P.gold>=statCost(s)&&Object.keys(n).every(k=>P.mats[k]>=n[k]);};
/* now -> next, in the words that matter in a fight */
const pct=(v,d)=>+(v*100).toFixed(d===undefined?1:d)+'%',SHOW={hp:()=>100+6*P.st.hp+'',regen:()=>'초당 '+eff('regen').toFixed(1),armor:()=>'-'+pct(guardCut(eff('armor'))),leech:()=>'처치당 '+eff('leech').toFixed(1),gren:()=>3+P.st.gren+'개'};
const showStat=k=>SHOW[k]?SHOW[k]():'+'+pct(eff(k));
const NOTE={regen:'안 맞았을 때만',armor:'받는 피해 감소',area:'폭발만',luck:'재료 드롭',greed:'금화',gren:'최대 개수, 피해 +20%'};
const TH=[[3,'정예 많음'],[6,'공격 예고 짧음'],[9,'표적 특성 둘'],[12,'가끔 되살아남'],[15,'수색대 빨리 옴']];
const TG=[['생존',['hp','armor','regen','leech','spd']],['기타',['luck','greed']],['공격',['dmg','rate','crit','critD','melee','area','range','reload','gren']]];
function trainHTML(ro){
 const line=k=>{const s=STATS.find(x=>x.k===k),L=P.st[k],a=showStat(k);let b='';if(L<s.max){P.st[k]++;b=showStat(k);P.st[k]--;}const q=L<s.max&&!ro?bulkStat(s):null;
  return`<div class="ln tr ${ro?'ro':''}"><div class="nm"><b>${s.n}</b> <span class="lv">${L}</span>${NOTE[k]?`<small>${NOTE[k]}</small>`:''}</div><div class="vl">${a}${b?` → <strong>${b}</strong>`:''}</div>${ro?'':`<div class="cs">${costChips(statNeed(s))}</div><button class="buy" data-a="stat" data-v="${k}" ${statCan(s)?'':'disabled'}>${L>=s.max?'최고':(q.n>1?'×'+q.n+' ':'')+q.g+'G'}</button>`}</div>`;};
 return`${ro?'':advHTML()}<div class="bar2"><span class="dim">10단계부터 고철과 정밀 부품도 듭니다.</span>${ro?'':bulkHTML()}</div><div class="cols"><div>${TG.slice(0,2).map(g=>`<h3>${g[0]}</h3>${g[1].map(line).join('')}`).join('')}</div><div><h3>공격</h3>${TG[2][1].map(line).join('')}</div></div>`;
}
function benchHTML(ro){
 const w=WP[sel],g=P.guns[sel];
 const tabs=`<div class="row wt">${Object.keys(P.guns).filter(id=>WP[id].mods.length).map(id=>`<button data-a="sel" data-v="${id}" class="${id===sel?'on':''}" aria-pressed="${id===sel}">${WP[id].n}${P.slots.includes(id)||P.melee===id||WP[id].blade?' <small>장착</small>':''}${ro?'':badge(doable(id))}</button>`).join('')}<span class="dim"><kbd>←</kbd> <kbd>→</kbd></span>${ro?'':bulkHTML()}</div>`;
 const ct=catchTo(sel),rows=w.mods.map((m,i)=>{const L=g.lv[m],c=modCost(sel,m),d=MOD[m],b=c&&!ro?bulkMod(sel,m):null,five=L%5===4;return`<div class="ln be ${ro?'ro':''} ${five&&c?'five':''}"><div class="nm"><b>${d.n.replace(' 개조','')}</b> <span class="lv">${L}</span><small>${!c?'최고 단계':five?'다음 단계 효과 3배':L<ct?'따라잡기 1/4 값':'&nbsp;'}</small></div><div class="vl"><span>${c?gain(sel,m)||d.d:'최고 단계'}</span>${PERK[m]?perkLine(m,L):''}</div>${c&&!ro?`<div class="cs">${costChips(c.need)}</div><button class="buy" data-a="mod" data-v="${m}" data-key="Key${MK[i]}" ${can(c)?'':'disabled'}><kbd>${MK[i]}</kbd> ${b.n>1?'×'+b.n+' ':''}${b.g}G</button>`:ro?'':'<div class="cs"></div><span></span>'}</div>`;}).join('');
 const nx=spN(g),nl=spLv(nx),sp=Object.keys(w.sp).map(k=>{const on=has(g,k),ok=spCan(sel)&&!on;return`<div class="ln star ${ro?'ro':''}"><div class="nm"><b>★ ${w.sp[k][0]}</b></div><div class="vl"><span>${w.sp[k][1]}</span><span class="pk">${on?'장착됨':!nx?'두 개까지만 고를 수 있음':`${nx===2?'두 번째: ':''}모든 개조 ${nl}단계 (${w.mods.filter(m=>g.lv[m]>=nl).length}/${w.mods.length}) · 무기 코어 ${spC(nx)}`}</span></div>${ro?'':on?'<span class="up">장착됨</span>':nx?`<button class="buy" data-a="sp" data-v="${k}" ${ok?'':'disabled'}>특수 개조</button>`:'<span></span>'}</div>`;}).join('');
 return`${ro?'':advHTML()}${tabs}<div class="cols bench"><div class="info"><div class="pbig sm">${img(gunPic(sel),WP[sel].mel?5:4)}</div><h3>${w.n}${[g.sp,g.sp2].filter(Boolean).map(k=>' ★ '+w.sp[k][0]).join('')}</h3><div class="dim">${gunLine(sel)}<br>숙련도 ${g.mas||0}/10 (피해 +${(g.mas||0)*2}%)</div>${roleHTML(sel)}</div><div>${rows}${sp}</div></div>`;
}
/* only the materials the open tab can spend */
const matKeys=ro=>tab==='supply'?Object.keys(MAT):tab==='bench'?[...new Set(WP[sel].mods.map(m=>MOD[m].m)),'scrap','prec','alloy','core','frag']:tab==='train'?['scrap','prec']:[];
const bulkHTML=()=>`<span class="bulk">한 번에 ${[[1,'1'],[5,'5'],[99,'최대']].map(b=>`<button data-a="bulk" data-v="${b[0]}" class="${bulk===b[0]?'on':''}" aria-pressed="${bulk===b[0]}">${b[1]}</button>`).join('')} <kbd>B</kbd></span>`;
function render(){
 if(uiMode==='set'){uiIn.innerHTML=settingsHTML();return;}
 if(uiMode==='clear'){uiIn.innerHTML=clearHTML();return;}
 if(uiMode==='over'){uiIn.innerHTML=overHTML();return;}
 if(uiMode==='rank'){uiIn.innerHTML=rankHTML();return;}
 if(uiMode==='title'){
  const s=store.get('wipeout3_run'),b=store.get('wipeout3_best');
  uiIn.innerHTML=`<h1 style="font-size:46px">전멸전${ADMIN?' <small style="font-size:16px;color:#ff9a6a">관리자용</small>':''}</h1><p>이름 붙은 표적을 잡고, 모은 재료로 무기를 개조하면서 끝없이 내려가세요. 층마다 별이 5개 있습니다.${b?' 최고 '+b+'층, 모은 별 '+Object.values(rec).reduce((a,r)=>a+r.stars,0)+'개.':''}</p>
  <div class="row" style="margin:18px 0 26px">${s?`<button class="go" data-a="load" data-key="Enter">${s.run?s.run.top:s.floorN}층부터 이어하기</button><button data-a="new" data-v="ask">1층부터 새로 시작</button>`:'<button class="go" data-a="new" data-key="Enter">시작하기</button>'}<button data-a="rank">랭킹</button><button data-a="setOpen">설정과 키 설정</button>${ON().load&&!ADMIN?'<button data-a="cloud">서버 저장 불러오기</button>':''}</div><p class="syncMsg dim" role="status">${esc(syncT)}</p>
  <table>${[[moveN(),'이동'],[dev==='pad'?'오른쪽 스틱':'마우스','겨누기'],[kn('fire'),'사격 (누르고 있으면 연사)'],[kn('shove'),'총으로 밀치기. 앞의 적을 밀어내고, 탄환을 막고, 공격 준비를 끊습니다. 방망이나 해머를 얻으면 바꿔 달 수 있습니다'],[kn('dash'),'대쉬. 짧은 무적. 칼이 있으면 지나간 적을 전부 벱니다 (3.4초 충전, 처치하면 바로 다시 대쉬)'],[kn('gren'),'수류탄. 누르고 조준, 떼면 던지기 ('+kn('shove')+' 취소). 나도 다칩니다'],[kn('reload'),'재장전'],[dev==='pad'?kn('wp')+' '+kn('wn'):[kn('w1'),kn('w2'),kn('w3')].join(' ')+' / 휠','무기 바꾸기'],[kn('ammo')+' '+kn('med'),'배낭의 탄약 팩, 구급약 쓰기'],[kn('mag'),'자석. 층마다 한 번, 떨어진 것을 전부 끌어옵니다'],[kn('ult'),'필살기 난무. 칼로 처치할수록 빨리 찹니다'],[kn('exit')+' 길게','전멸한 뒤 어디서든 나가기'],[kn('use'),'사물함, 무기, 임무, 포탈'],['미니보스','7층부터 층 중간에. 방에 들어가면 문이 닫힙니다. 큰 탄은 느리니 사이로 걸어서 빠지고, 밀치기로 지울 수도 있습니다'],['환생','20층 대장을 잡으면 쉼터에서. 아끼는 무기 하나와 영구 스킬트리를 가지고 1층부터, 더 거칠어진 세계로'],['함정','가시, 톱날, 화살, 폭발통, 무너지는 바닥은 적도 똑같이 다칩니다'],['지도','쉼터에서 다음 층 것을 팔고, 표적과 보물 고블린이 가끔 떨어뜨립니다'],['금 간 벽','수류탄, 샷건, 로켓, 방망이, 해머로 뚫립니다'],['▲ ▼','적 머리 위 표시. 지금 든 총이 ▲ 잘 통함(+60%), ▼ 잘 안 통함(-40%)'],[keyN(keyOf('auto')),'자동 사격. 유효 사거리 안의 적만'],[keyN(keyOf('range'))+' / '+keyN(keyOf('mute')),'사거리 표시 / 소리 켜기·끄기'],[kn('bag'),'무기고와 개조 현황'],...(ADMIN?[['F8 / F9','개발용 자동 플레이 / 배속']]:[]),[dev==='pad'?padN(9):'Esc','설정, 키 설정, 저장, 홈으로'],['게임패드','연결하고 아무 버튼이나 누르면 안내가 패드 버튼으로 바뀝니다']].map(r=>`<tr><td>${r[0]}</td><td>${r[1]}</td></tr>`).join('')}</table>`;
  return;
 }
 const ro=uiMode==='bag',T2=ro?[['armory','무기고'],['bench','개조 현황'],['train','내 능력치']]:[['bench','작업대'],['armory','무기고'],['supply','재료·보급'],['train','훈련'],['skin','스킨'],['floors','층 기록'],['re','환생']];
 uiIn.innerHTML=`<div class="head"><div class="top"><div><h1>${ro?'무기고':'쉼터'}${meta.re?` <small style="color:#ff9d3c;font-size:16px">${meta.re+1}회차</small>`:''}</h1><span class="dim">체력 ${Math.ceil(P.hp)}/${P.maxHp} · 수류탄 ${P.gren}/${P.grenMax} · 처치 ${kills}</span>${ro?'':themeHTML(run.top)}</div><div class="row"><span class="gold">${P.gold}G</span><button class="go" data-a="${ro?'close':'next'}" data-key="${ro?'Tab':'KeyN'}">${ro?'게임으로 <kbd>Tab</kbd>':run.top+'층으로 <kbd>N</kbd>'}</button>${ro?'':'<button data-a="saveNow">저장</button><button data-a="rank">랭킹</button><button data-a="home">홈</button><button data-a="setOpen" data-key="Escape">설정 <kbd>Esc</kbd></button>'}</div></div>${ro?'':`<span class="syncMsg dim">${esc(syncT)}</span>`}
 ${ro?'':thHTML()}<div class="mats ${tab==='supply'?'all':''}">${matKeys(ro).map(k=>mat(k)).join('')}</div>
 <div class="row tabs">${T2.map((t,i)=>`<button data-a="tab" data-v="${t[0]}" data-key="Digit${i+1}" class="${tab===t[0]?'on':''}" aria-pressed="${tab===t[0]}"><kbd>${i+1}</kbd> ${t[1]}${!ro&&BADGE[t[0]]?badge(BADGE[t[0]]()):''}</button>`).join('')}</div>${dev==='pad'?`<div class="padh">${padN(0)} 선택 · ${padN(4)} ${padN(5)} 탭 넘기기 · ${padN(3)} ${ro?'게임으로':'다음 층으로'}${ro?'':' · '+padN(2)+' 한 번에 살 개수 · '+padN(9)+' 설정'}</div>`:''}</div>
 ${ro?'':shopTip()}${tab==='bench'?benchHTML(ro):tab==='armory'?armoryHTML():tab==='supply'?supplyHTML():tab==='floors'?floorsHTML():tab==='skin'?skinHTML():tab==='re'?reHTML():trainHTML(ro)}`;
}
function act(a,v,s){
 const p=P,shop=uiMode==='shop';
 if(!['adv','undo','tab','sel','bulk','equip','equipM','pick','skin'].includes(a))undoS=null;if(a!=='adv')adv=null;
 if(a==='setOpen')return openSet(uiMode);if(a==='setClose')return closeSet();
 if(a==='sw'){if(v==='sfx')setVol(vol?0:store.get('wipeout3_volB')||.7);if(v==='bgm'){bgm.on=!bgm.on;store.set('wipeout_bgm',bgm);}if(v==='auto')auto=!auto;if(v==='range'){showR=!showR;store.set('wipeout3_range',showR);}if(v==='bot'&&ADMIN)botToggle();if(v==='help'){helpOn=!helpOn;store.set('wipeout_help',helpOn);if(!helpOn)onb=tipN=null;}if(v==='rumble'){padO.rumble=!padO.rumble;store.set('wipeout_pad',padO);rumble(.7,160);}return render();}
 if(a==='spd'){if(ADMIN)bot.x=+v;return render();}
 if(a==='bind'){bindW={a:v,d:s};bindM=ACT[v][0]+(s==='k'?': 새 키나 마우스 버튼을 누르세요. 취소는 Esc':': 새 패드 버튼을 누르세요. 취소는 Esc');return render();}if(a==='bindReset'){bindS.k={};bindS.p={};bindW=null;bindM='기본값으로 되돌렸습니다';store.set('wipeout_keys',bindS);mapKeys();dropKeys();return render();}
 if(a==='tipsAgain'){tips={};helpOn=true;store.set('wipeout_help',true);saveTips();return render();}if(a==='helpX'){tips.shop=1;saveTips();return render();}
 if(a==='toBind'){const e=document.getElementById('binds');if(e)e.scrollIntoView();return;}if(a==='saveNow'){sync('manual');return;}if(a==='home'){goHome();return;}if(a==='rank')return openRank(uiMode);if(a==='rankX')return closeRank();if(a==='rankUp'){rankUp();return;}if(a==='cloud'){cloudLoad();return;}
 if(a==='wipe'){if(wipeAsk!==v){wipeAsk=v;return render();}wipeAsk='';if(v==='all')wipeAll();else store.del('wipeout3_run');newGame();if(v==='all')wipeSync();return;}
 if(ADMIN&&a==='copy'){copyCode();return;}if(ADMIN&&a==='paste'){pasteCode();return;}
 if(a==='new'){if(v==='ask'){const b=ui.querySelector('[data-v=ask]');b.dataset.v='yes';b.textContent='정말요? 한 번 더 누르면 장비가 사라집니다';return;}return newGame();}
 if(a==='shop')return openShop();if(a==='shopD'){commit();P.hp=P.maxHp;P.carry=null;return openShop();}if(a==='easy'){run.th=thEase();run.thL=1;return retry();}if(a==='gift'){takeGift(v);return render();}if(a==='retry')return retry();if(a==='again')return goFloor(+v);if(a==='load')return loadGame();if(a==='close')return closeUI();
 if(a==='next'){p.disc=0;return goFloor(run.top);}
 if(a==='tab')tab=v;if(a==='sel')sel=v;
 if(a==='equip'){const t=+s,o=p.slots.indexOf(v);if(o>=0&&o<2)p.slots[o]=p.slots[t];p.slots[t]=v;if(!p.slots[p.cur])p.cur=t;p.rel=0;}
 if(a==='equipM')p.melee=v;if(a==='pick'&&WP[v])pickW=v;if(a==='skin'&&SKIN[v]&&SKIN[v].ok()){skinSel=v;store.set('wipeout_skin',v);}if(a==='tab'&&v==='armory')pickW=null;
 if(shop){
  if(a==='tree')treeBuy(v);if(a==='reGun'&&P.guns[v]&&v!=='shove'){rePick=v;reAsk=0;}if(a==='reborn'&&canRe()){if(!reAsk)reAsk=1;else return rebirth();}else if(a!=='reGun')reAsk=0;
  if(a==='th'){setTh((run.th||0)+ +v);thF=1;}
  if(a==='repair')repair();
  if(a==='bulk')bulk=+v;
  if(a==='mod')for(let q=bulk;q--&&buyMod(sel,v););
  if(a==='adv')advise(v);if(a==='undo'&&undoS){backG(undoS);undoS=null;}
  if(a==='map'&&!fl(run.top).map&&p.gold>=mapCost()){p.gold-=mapCost();fl(run.top).map=1;}
  if(a==='sp'){const g=p.guns[sel],n=spN(g);if(spCan(sel)&&WP[sel].sp[v]&&g.sp!==v){p.mats.core-=spC(n);g[n===2?'sp2':'sp']=v;if(!WP[sel].mel)g.mag=ws(sel).mag;}}
  if(a==='buyM'){const m=shelf[+v],c=matPrice(m.k)*m.n;if(!m.sold&&p.gold>=c){p.gold-=c;p.mats[m.k]+=m.n;m.sold=1;}}
  if(a==='ex'&&exOK(EX[+v]))exchange(EX[+v]);
  if(a==='reroll'&&p.gold>=rerollCost()){p.gold-=rerollCost();reroll++;rollShelf();}
  if(a==='buyW'){const id=shelfW[+v],c=gunPrice(id);if(p.gold>=c){p.gold-=c;gainGun(id);shelfW.splice(+v,1);}}
  if(a==='heal'&&p.gold>=+v){p.gold-=+v;p.hp=Math.min(p.maxHp,p.hp+p.maxHp*.3);}
  if(a==='ammo'&&p.gold>=+v){p.gold-=+v;for(const id of p.slots)if(id)fillGun(id,1);}
  if(a==='bagA'&&bagUsed()<p.bag.cap&&p.gold>=packCost()){p.gold-=packCost();p.bag.am[v]=(p.bag.am[v]||0)+1;}
  if(a==='bagM'&&bagUsed()<p.bag.cap&&p.gold>=medCost()){p.gold-=medCost();p.bag.med++;}
  if(a==='bagU'&&bagCost()&&p.gold>=bagCost()){p.gold-=bagCost();p.bag.cap++;}
  if(a==='bagX'){if(v==='med')p.bag.med=Math.max(0,p.bag.med-1);else p.bag.am[v]=Math.max(0,(p.bag.am[v]||0)-1);}
  if(a==='gren'&&p.gold>=+v&&p.gren<p.grenMax){p.gold-=+v;p.gren++;}
  if(a==='stat')for(let n=bulk;n--&&buyStat(v););
 }
 render();if(shop)save(true);
}
ui.addEventListener('click',e=>{const b=e.target.closest('button');if(b&&!b.disabled){const d=Object.assign({},b.dataset),y=ui.scrollTop;act(d.a,d.v,d.s);if(d.a!=='toBind')ui.scrollTop=d.a==='tab'?0:y;
 if(d.a!=='sw'||d.v!=='sfx')sfx({gift:'special',tree:'rare',mod:'forge',sp:'special',buyM:'buy',buyW:'gun',bagA:'rel2',bagM:'buy',bagU:'forge',heal:'heal',repair:'empty',ammo:'rel2',gren:'buy',stat:'rare',ex:'buy',map:'rare',equip:'rel1',equipM:'rel1',skin:'gun'}[d.a]||'ui');
 if(['mod','sp','stat','buyM'].includes(d.a)){const n=ui.querySelector(`[data-a="${d.a}"][data-v="${d.v}"]`),k=n&&n.closest('.card,.ln');if(k)k.classList.add('pop');}
 if(ui.style.display!=='none'){const n=[...ui.querySelectorAll('button')].find(x=>x.dataset.a===d.a&&x.dataset.v===d.v&&x.dataset.s===d.s);if(n)n.focus({preventScroll:true});}}});

function setVol(v){if(vol>0)store.set('wipeout3_volB',vol);vol=v;store.set('wipeout3_vol',v);if(sOut)sOut.gain.value=v;}
ui.addEventListener('input',e=>{const v=e.target.value/100;if(e.target.id==='sVol')setVol(v);if(e.target.id==='sBgm'){bgm.vol=v;bgm.on=v>0;store.set('wipeout_bgm',bgm);}if(e.target.id==='sAst'){padO.assist=v;store.set('wipeout_pad',padO);}if(e.target.id==='sShk'){shk=v;store.set('wipeout3_shake',v);}});
ui.addEventListener('change',e=>{if(e.target.id==='sVol')sfx('pistol');});
/* ---------- first floor guide: one thing at a time, then short tips when something first matters ---------- */
let onb=null,tipN=null,tipCd=0,helpOn=store.get('wipeout_help')!==false,tips=store.get('wipeout_tips');
if(!tips){tips={};if(Object.keys(rec).length)tips.onb=1;if(Object.keys(rec).length>8)for(const k of['knife','ult','mag','gren','med','two','shop'])tips[k]=1;}
const saveTips=()=>store.set('wipeout_tips',tips);
const ONB=[
 {k:()=>[moveN()],t:'움직이기',d:()=>'이 방에는 적이 없습니다. 먼저 걸어 보세요',ok:o=>o.m>110},
 {k:()=>[kn('use')],t:'옆 상자 열기',d:()=>'자동소총이 들어 있습니다. 가까이 가서 누르세요',ok:()=>!!P.guns.rifle,box:'rifle'},
 {k:()=>dev==='pad'?['오른쪽 스틱',kn('fire')]:[kn('fire')],t:'겨누고 쏘기',d:()=>'누르고 있으면 계속 나갑니다. 탄창이 비면 저절로 장전합니다',ok:o=>o.sh>.6},
 {k:()=>[kn('dash')],t:'대쉬',d:()=>'대쉬하는 동안은 맞지 않습니다. 위험하면 먼저 누르세요',ok:o=>o.da},
 {k:()=>[kn('use')],t:'칼 챙기기',d:()=>'다른 상자에 칼이 있습니다. 가까이 가서 누르세요',ok:()=>!!P.guns.knife&&!kG,box:'knife'},
 {k:()=>[kn('dash')],t:()=>'대쉬베기 '+Math.min(3,onb.sl||0)+' / 3',d:()=>trnHere()?'적 쪽으로 움직이면서 대쉬! 지나간 적을 전부 벱니다':'시작한 방으로 돌아오면 연습용 적이 나옵니다',tick:trnSlash,ok:o=>o.sl>2,trn:1},
 {k:()=>[kn('ult')],t:'필살기 난무',d:()=>trnHere()?'포위됐다! 한 번에 전부 베어 버리세요':'시작한 방으로 돌아오면 연습용 적이 나옵니다',tick:trnUlt,ok:o=>o.ud,trn:1},
 {k:()=>[kn('shove')],t:'밀치기',d:()=>'앞의 적을 밀어내고 날아오는 탄환도 막습니다',ok:o=>o.sv},
 {k:()=>[],t:'보라색 화살표를 따라가기',d:()=>'화살표 끝에 표적이 있습니다. 표적을 잡으면 포탈이 열립니다',ok:o=>kills>o.k0+1||portalOpen,arrow:1},
 {k:()=>[],t:'왼쪽 위 별 다섯 개',d:()=>'이 층의 목표입니다. 하나만 채워도 나갈 수 있고, 다 채우면 SSS',ok:o=>o.w>7||portalOpen},
 {k:()=>canExit()?[kn('exit')]:[kn('use')],t:'다음 층으로',d:()=>canExit()?'전멸했습니다! 길게 누르면 바로 나갑니다':portalOpen?'하늘색 포탈에서 누르면 나갑니다. 남은 적을 다 잡으면 별이 하나 더':'표적을 잡으면 하늘색 포탈이 열립니다',ok:()=>false}
];
const TIPS={
 knife:[()=>P.guns.knife,()=>[kn('dash')],'칼을 얻었다','적이 있는 쪽으로 대쉬하면 지나간 적을 전부 벱니다',()=>P.bl],
 ult:[()=>P.guns.knife&&(P.ult||0)>=ULT,()=>[kn('ult')],'필살기 준비 완료','주변의 적을 한꺼번에 벱니다. 둘러싸였을 때 쓰세요',()=>P.ul],
 two:[()=>P.slots[0]&&P.slots[1],()=>dev==='pad'?[kn('wp'),kn('wn')]:[kn('w1'),kn('w2')],'무기 바꾸기','적 머리 위의 ▲는 지금 든 무기가 잘 통한다는 뜻입니다',o=>P.cur!==o.c],
 gren:[()=>floorN>1&&P.gren>0&&enemies.filter(e=>e.awake&&!e.dead&&hyp(e.x-P.x,e.y-P.y)<380).length>3,()=>[kn('gren')],'몰려오면 수류탄','누르고 겨눈 뒤 떼면 던집니다. 나도 다치니 거리를 두세요',()=>grenades.length],
 mag:[()=>cur.mag>0&&pickups.filter(k=>!k.mg).length>12,()=>[kn('mag')],'자석','떨어진 것을 전부 끌어옵니다. 층마다 한 번 공짜입니다',()=>!(cur.mag>0)],
 med:[()=>P.hp<P.maxHp*.45&&P.bag.med>0,()=>[kn('med')],'구급약','체력을 30% 회복합니다. 가방에 있습니다',()=>P.use]
};
/* ---------- 1.5.3: the first knife. A short scene, three cuts on harmless foes, then one free finisher ---------- */
let kG=null;
function knifeScene(){const p=P;kG={t:0,s:0};p.moving=false;p.fB=p.dashB=0;p.aimG=false;msgT=0;sfx('rel1',{p:.7,v:1.2});}
function knifeStep(dt){
 const k=kG,p=P;k.t+=dt;p.inv=Math.max(p.inv,.8);for(const q of parts){q.life-=dt;if(!q.ring&&!q.flash){q.x+=(q.vx||0)*dt;q.y+=(q.vy||0)*dt;}}parts=parts.filter(q=>q.life>0);for(const l of lights)l.life-=dt;lights=lights.filter(l=>l.life>0);shake*=Math.pow(.001,dt);
 if(!k.s&&k.t>.38){k.s=1;sfx('slash',{p:1.5,v:1.4,gap:0});sfx('special',{v:1});sfx('rare',{v:.8});if(!RM)shake=Math.max(shake,6);light(p.x,p.y-60,260,'170,225,255',.6);}
 if(k.t>1.9)kG=null;
}
function drawKnifeScene(){
 const k=kG;if(!k)return;const p=P,x=Math.round(p.x),y=Math.round(p.y),a=clamp(k.t/.2,0,1)*clamp((1.9-k.t)/.2,0,1),u=clamp((k.t-.12)/.3,0,1),e=1-Math.pow(1-u,3),by=y-34-e*36,g=clamp((k.t-.38)/.15,0,1)*a;
 ctx.save();ctx.fillStyle=`rgba(5,8,20,${.76*a})`;ctx.fillRect(cam.x-60,cam.y-60,VW+120,VH+120);
 if(g>0){for(let i=0;i<10;i++){const q=i*TAU/10+(RM?0:k.t*.7),L=i%2?150:105,w=.09;ctx.fillStyle=`rgba(150,220,255,${.2*g})`;ctx.beginPath();ctx.moveTo(x,by);ctx.lineTo(x+Math.cos(q-w)*L,by+Math.sin(q-w)*L);ctx.lineTo(x+Math.cos(q+w)*L,by+Math.sin(q+w)*L);ctx.fill();}}
 const sk=skinK(),hand=LOOK[sk].glove||LOOK[sk].skin;shadow(x,y,10);blit(ctx,body(sk,0,0,0,0),x,y,p.face,1);
 blit(ctx,item('blade'),x,by,1+e*.9,1+e*.9,-Math.PI/2);blit(ctx,handArt(hand),x,by+4,1.1);
 if(g>0){ctx.textAlign='center';ctx.lineJoin='round';const t=(m,z,q,c)=>{ctx.globalAlpha=g;ctx.font=`bold ${z}px system-ui,"Malgun Gothic",sans-serif`;ctx.lineWidth=6;ctx.strokeStyle='#0b0c12';ctx.strokeText(m,x,q);ctx.fillStyle=c;ctx.fillText(m,x,q);};t('칼 획득!',34,y-172,'#dff4ff');t('대쉬하면 지나간 적을 전부 벤다',17,y+40,'#ffffff');}
 ctx.restore();
}
const trnHere=()=>{const r=rooms[0];return P.x>r.x*T&&P.x<(r.x+r.w)*T&&P.y>r.y*T&&P.y<(r.y+r.h)*T;};
/* the clock waits while practising in the first room, a minute at most */
const trnHold=dt=>{const o=onb;if(!o||!ONB[o.i].trn||!trnHere()||(o.hold||0)>60)return false;o.hold=(o.hold||0)+dt;return true;};
const trnLeft=()=>enemies.filter(e=>e.trn&&!e.dead);
function trnAdd(x,y,kind){spawnEnemy('grunt',x,y,false);const e=enemies[enemies.length-1];Object.assign(e,{trn:kind,extra:1,gw:0,pay:0,dmg:0,hp:1,maxHp:1,awake:true,hop:.3,aim:Math.atan2(P.y-y,P.x-x)});puff(x,y,7,90,'#8fb8d8',9);}
function trnClear(){for(const e of trnLeft()){e.dead=true;puff(e.x,e.y,7,80,'#8fb8d8',9);}enemies=enemies.filter(e=>!e.trn);if(onb&&onb.gift&&!onb.ud&&!P.ul){P.ult=0;onb.gift=0;}}
/* one foe, then two in a row, then three */
function trnSlash(o,dt){
 const p=P;if(p.ks>.7)p.ks=.7;if(p.bl||!trnHere())return;const n=Math.min(3,(o.sl||0)+1);if(o.tn!==n){o.tn=n;o.tw=n>1?.7:.2;for(const e of trnLeft()){e.dead=true;puff(e.x,e.y,5,70,'#8fb8d8',8);}}
 if((o.tw-=dt)>0||trnLeft().length)return;let b=null,bl=0;
 for(let i=0;i<24;i++){const a=p.aim+(i%2?1:-1)*Math.ceil(i/2)*TAU/24,c=Math.cos(a),s=Math.sin(a);let d=0;while(d<190&&!blocked(p.x+c*(d+10),p.y+s*(d+10),13))d+=10;if(d>bl+15){bl=d;b=[c,s];}}
 if(!b||bl<50)return;const f=Math.min(70,bl*.5),st=n>1?Math.min(42,(bl-f)/(n-1)):0;for(let i=0;i<n;i++)trnAdd(p.x+b[0]*(f+st*i),p.y+b[1]*(f+st*i),1);sfx('grunt',{v:.7,p:1.2});o.tw=.4;
}
function trnUlt(o,dt){
 const p=P;if(p.ul){o.uu=1;return;}if(o.uu){o.ud=1;tips.knife=tips.ult=1;saveTips();return;}
 if(!o.gift){o.gift=1;o.tw=.5;say('대쉬베기 3번 성공! 필살기가 가득 찼다',2.2);sfx('special',{v:.8,p:1.4});light(p.x,p.y-20,200,'170,120,255',.5);}
 p.ult=ULT;if((o.tw-=dt)>0||!trnHere())return;const l=trnLeft();if(l.some(e=>hyp(e.x-p.x,e.y-p.y)<300&&los(p.x,p.y,e.x,e.y)))return;for(const e of l)e.dead=true;
 let n=0;for(let i=0;i<90&&n<6;i++){const a=(n+rnd(-.25,.25))*TAU/6+(i>40?rnd(0,TAU):0),d=rnd(i>40?45:75,130),x=p.x+Math.cos(a)*d,y=p.y+Math.sin(a)*d*.85;if(blocked(x,y,13)||!los(p.x,p.y,x,y)||trnLeft().some(e=>hyp(e.x-x,e.y-y)<30))continue;trnAdd(x,y,2);n++;}sfx('roar',{p:1.2,v:.5});o.tw=.5;
}
function onbInit(){onb=null;tipN=null;tipCd=2;if(helpOn&&!bot.on&&floorN===1&&!tips.onb)onb={i:0,m:0,sh:0,da:0,sv:0,k0:kills,x:P.x,y:P.y,w:0,ok:0};}
function onbEnd(){if(onb){trnClear();onb=null;tips.onb=1;saveTips();}}
function onbSkip(){if(onb){onbEnd();say('안내를 건너뜁니다. 설정에서 다시 볼 수 있습니다',2);}else if(tipN)tipN=null;}
function onbStep(dt){
 const o=onb;if(bot.on){onb=tipN=null;return;}
 if(o){const p=P;o.m+=Math.min(40,hyp(p.x-o.x,p.y-o.y));o.x=p.x;o.y=p.y;if(p.fireT>0)o.sh+=dt;if(p.dashT>0)o.da=1;if(p.swing)o.sv=1;o.w+=dt;
  if(portalOpen&&o.i<ONB.length-1&&!o.ok&&o.i>1){trnClear();o.i=ONB.length-1;o.w=0;}
  const S=ONB[o.i];if(S.tick&&!(o.ok>0))S.tick(o,dt);
  if(o.ok>0){o.ok-=dt;if(o.ok<=0){if(S.trn)trnClear();o.ok=0;o.i++;o.w=0;if(ONB[o.i].trn)o.sl=0;}}else if(ONB[o.i].ok(o)){o.ok=.5;sfx('rare',{v:.6});}return;}
 if(tipN){tipN.t-=dt;if(tipN.t<=0||TIPS[tipN.k][4](tipN)&&tipN.t<7){tipN=null;tipCd=5;}return;}
 if(!helpOn||(tipCd-=dt)>0)return;tipCd=.4;for(const k in TIPS)if(!tips[k]&&TIPS[k][0]()){tips[k]=1;saveTips();tipN={k,t:8,c:P.cur};sfx('ui',{p:1.4});return;}
}
function drawOnb(F,by){
 const o=onb;if(state!=='play'||!o&&!tipN||P.ul||kG||offer||menu)return;const s=o?ONB[o.i]:null,T=o?null:TIPS[tipN.k],ks=o?s.k():T[1](),t=o?(typeof s.t==='function'?s.t():s.t):T[2],d=o?s.d():T[3],done=o&&o.ok>0;
 if(o&&s.box&&!done){const b=boxes.find(b=>b.k==='gun'&&b.id===s.box&&!b.open);if(b){const x=b.x-cam.x,y=b.y-cam.y-64+Math.sin(rt*6)*5;ctx.fillStyle='#16101a';ctx.beginPath();ctx.moveTo(x-15,y-16);ctx.lineTo(x+15,y-16);ctx.lineTo(x,y+6);ctx.fill();ctx.fillStyle='#ffcf4a';ctx.beginPath();ctx.moveTo(x-10,y-13);ctx.lineTo(x+10,y-13);ctx.lineTo(x,y+1);ctx.fill();}}
 if(o&&s.trn&&!done)for(const e of enemies)if(e.trn&&!e.dead){const x=e.x-cam.x,y=e.y-cam.y-62+Math.sin(rt*6+e.x)*3;ctx.fillStyle='#10202c';ctx.beginPath();ctx.moveTo(x-10,y-11);ctx.lineTo(x+10,y-11);ctx.lineTo(x,y+4);ctx.fill();ctx.fillStyle='#9fe3ff';ctx.beginPath();ctx.moveTo(x-6,y-9);ctx.lineTo(x+6,y-9);ctx.lineTo(x,y);ctx.fill();}
 const kw=ks.reduce((a,k)=>a+capW(k,26)+6,0);F(17,1);const tw=ctx.measureText(t).width;F(14);const dw=ctx.measureText(d).width,w=Math.min(VW-24,Math.max(kw+tw+(done?70:20)+32,dw+32,320)),h=o?84:66,x=VW/2-w/2,y=by-h-14-(newT>0&&newbies.length?newbies.length*54+28:0)-(P.use||!o&&canExit()?44:0);
 ctx.fillStyle='rgba(10,14,24,.92)';rr(x,y,w,h,10);ctx.fill();ctx.strokeStyle=done?'#7be07b':'#5ce1ff';ctx.lineWidth=2;rr(x,y,w,h,10);ctx.stroke();
 ctx.textAlign='left';let q=x+16;for(const k of ks)q+=cap(k,q,y+10,26)+6;F(17,1);ctx.fillStyle='#fff';ctx.fillText(t,q+(ks.length?4:0),y+29);if(done){ctx.fillStyle='#7be07b';ctx.fillText('좋아요!',q+tw+16,y+29);}
 F(14);ctx.fillStyle='#d3dcea';ctx.fillText(d,x+16,y+55,w-32);
 if(o){for(let i=0;i<ONB.length;i++){ctx.fillStyle=i<o.i||i===o.i&&done?'#7be07b':i===o.i?'#5ce1ff':'#3a4260';ctx.fillRect(x+16+i*16,y+69,11,4);}F(13);ctx.textAlign='right';ctx.fillStyle='#a5b0c6';ctx.fillText(kn('skip')+' 건너뛰기',x+w-16,y+75);ctx.textAlign='left';}
}
const shopTip=()=>helpOn&&!tips.shop?`<div class="help"><b>쉼터는 처음이죠?</b><span><strong>작업대</strong>에서 주운 재료로 무기를 개조하고, <strong>훈련</strong>에서 골드로 능력치를 올리세요. 무엇을 할지 모르겠으면 아래 <strong>추천</strong>을 두 번 누르면 됩니다. 다 됐으면 오른쪽 위의 하늘색 버튼으로 다음 층에 갑니다.</span><button data-a="helpX">알겠어요</button></div>`:'';

/* ---------- ranking and site hooks: assets/online.js decides where records go ---------- */
const CFG=window.WIPEOUT_CONFIG||{},ON=()=>window.WIPEOUT_ONLINE||{};
const esc=t=>String(t===undefined||t===null?'':t).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const sScore=()=>Object.values(rec).reduce((a,r)=>a+(r.score||0),0),cleanNick=t=>String(t||'').replace(/[\u0000-\u001f<>&"'`\\]/g,'').replace(/\s+/g,' ').trim().slice(0,12);
const me=Object.assign({id:'',nick:''},store.get('wipeout_me'));
if(!me.id){me.id=window.crypto&&crypto.randomUUID?crypto.randomUUID():'p'+Date.now().toString(36)+Math.random().toString(36).slice(2,12);store.set('wipeout_me',me);}
const rankRec=()=>({id:me.id,nick:me.nick,stars:sStars(),score:sScore(),floor:Object.keys(rec).reduce((a,n)=>rec[n].stars>0?Math.max(a,+n):a,0),rebirth:meta.re,ver:VER});
const rankCmp=(a,b)=>(+b.stars||0)-(+a.stars||0)||(+b.score||0)-(+a.score||0);
let syncT='',syncing=null,rankL=null,rankB='title',rankE='',homeAsk=0;
function syncSay(t){syncT=t;for(const e of document.querySelectorAll('.syncMsg'))e.textContent=t;}
/* called three times only: the save button, the home button, once after a floor is cleared */
function sync(why){
 if(syncing)return syncing;const on=ON();
 if(uiMode==='shop'||uiMode==='set'&&setBack==='shop')save(true);
 if(ADMIN){syncSay('이 기기에 저장했습니다. 관리자용 기록은 랭킹에 안 올라갑니다');return Promise.resolve(false);}
 if(!on.ready){syncSay(why==='clear'?'이 기기에 자동 저장했습니다':'이 기기에 저장했습니다');return Promise.resolve(false);}
 syncSay('저장하는 중…');
 syncing=(async()=>{try{if(on.site){syncSay(await on.site(sStars()>0?rankRec():null));return true;}if(on.save)await on.save(await packSave());let up=false;if(me.nick&&sStars()>0){await on.submit(rankRec());up=true;}syncSay(up?'저장하고 랭킹에 올렸습니다':on.save?'저장했습니다. 별명을 정하면 랭킹에도 올라갑니다':'이 기기에 저장했습니다. 별명을 정하면 랭킹에도 올라갑니다');return true;}
  catch(e){syncSay(on.site?'이 기기에는 저장했습니다. 계정 저장이나 랭킹 등록은 끝내지 못해 다음에 다시 보냅니다':'이 기기에는 저장했습니다. 랭킹 서버에는 연결하지 못했습니다');return false;}finally{syncing=null;}})();return syncing;
}
async function goHome(){
 const mid=uiMode==='set'&&setBack==='play';if(mid&&!homeAsk){homeAsk=1;return render();}homeAsk=0;if(!ADMIN&&ON().exit){if(uiMode==='shop'||setBack==='shop'&&uiMode==='set')save(true);return ON().exit();}
 await Promise.race([sync('home'),new Promise(r=>setTimeout(r,2500))]);
 if(CFG.homeUrl){location.href=CFG.homeUrl;return;}openUI('title');
}
async function cloudLoad(){try{const t=await ON().load();if(!t){syncSay('서버에 저장된 진행이 없습니다');return;}const o=await unpackSave(t);applySave(o);}catch(e){syncSay('서버 저장을 불러오지 못했습니다');}}
function openRank(from){rankB=from;openUI('rank');rankLoad();}
function closeRank(){openUI(rankB);}
async function rankLoad(){const on=ON();rankE='';if(!on.ready){rankL=[];rankE=on.note||'아직 랭킹 서버가 연결되지 않아 이 기기의 기록만 보입니다.';if(uiMode==='rank')render();return;}rankL=null;try{const l=await on.list(50);rankL=(Array.isArray(l)?l:[]).filter(r=>r&&typeof r==='object').sort(rankCmp).slice(0,50);}catch(e){rankL=[];rankE='랭킹을 불러오지 못했습니다. 잠시 뒤에 다시 열어 주세요.';}if(uiMode==='rank'&&!/INPUT/.test((document.activeElement||{}).tagName||''))render();else if(uiMode==='rank'){const b=document.getElementById('rkB');if(b)b.innerHTML=rankRows();}}
function rankRows(){
 const n=v=>(+v||0).toLocaleString(),mine=rankRec();if(rankL===null)return'<p class="dim">불러오는 중…</p>';let l=rankL.slice();if(!l.length&&mine.stars)l=[Object.assign({},mine,{nick:mine.nick||'나'})];
 return`${rankE?`<p class="dim">${rankE}</p>`:''}${l.length?`<table class="rk"><thead><tr><th>순위</th><th>별명</th><th>별</th><th>총점</th><th>최고 층</th></tr></thead><tbody>${l.map((r,i)=>`<tr class="${r.id===me.id||r.me?'me':''}"><td>${i+1}</td><td>${esc(cleanNick(r.nick)||'이름 없음')}${r.rebirth>0?` <small>${Math.floor(+r.rebirth)+1}회차</small>`:''}</td><td>${n(r.stars)}</td><td>${n(r.score)}</td><td>${n(r.floor)}층</td></tr>`).join('')}</tbody></table>`:'<p class="dim">아직 기록이 없습니다. 첫 번째가 되어 보세요.</p>'}`;
}
function rankHTML(){
 return`<div class="head"><div class="top"><h1>랭킹</h1><button class="go" data-a="rankX" data-key="Escape">돌아가기 <kbd>Esc</kbd></button></div></div><p class="dim">층마다 가장 좋은 기록의 별과 점수를 모두 더합니다. <b>별이 많은 순서</b>이고, 별이 같으면 총점이 높은 쪽이 위입니다.</p>
 <div class="rkm"><div><b>별 ${sStars().toLocaleString()}개</b><span>총점 ${sScore().toLocaleString()}</span></div>${ON().guest?'':ON().site&&!ADMIN?'<button class="buy" data-a="rankUp">저장하고 올리기</button>':`<label for="nick">별명</label><input id="nick" type="text" maxlength="12" autocomplete="off" value="${esc(me.nick)}" placeholder="2~12자"><button class="buy" data-a="rankUp" ${ADMIN?'disabled':''}>${ADMIN?'관리자용은 안 올라감':'저장하고 올리기'}</button>`}</div><p class="syncMsg dim" role="status">${esc(syncT)}</p><div id="rkB">${rankRows()}</div>`;
}
async function rankUp(){if(ON().site){await sync('manual');return rankLoad();}const v=cleanNick((document.getElementById('nick')||{}).value);if(v.length<2){syncSay('별명을 두 글자 이상 적어 주세요');return sfx('deny');}me.nick=v;store.set('wipeout_me',me);if(!sStars()){syncSay('별명을 정했습니다. 한 층을 깨면 올라갑니다');return;}await sync('manual');rankLoad();}
/* banner and pop-up layer: only shown when the site has put something in the slot */
const $id=i=>document.getElementById(i),filled=i=>{const e=$id(i);return!!(e&&e.children&&e.children.length);};
let layerSeen=0,layerOn=0,clears=0;
const layerOpen=()=>layerOn;
function layerClose(){const l=$id('layer');if(l)l.hidden=true;layerOn=0;pad.scr='';}
function siteScreen(m){
 const b=$id('banner'),show=m!=='play'&&filled('bannerSlot')&&(CFG.bannerOn||['title','shop','clear','over','rank']).includes(m);if(b){b.hidden=!show;ui.style.bottom=show?b.offsetHeight+'px':'0';}
 if(m==='clear')clears++;const every=+CFG.layerEveryClears||0;if($id('layer')&&filled('layerSlot')&&(m==='title'&&!layerSeen||every&&m==='shop'&&clears>=every)){layerSeen=1;clears=0;$id('layer').hidden=false;layerOn=1;$id('layerX').focus();}
 try{window.dispatchEvent(new CustomEvent('wipeout:screen',{detail:{screen:m,floor:floorN}}));}catch(e){}
}
if($id('layerX')&&$id('layerX').addEventListener)$id('layerX').addEventListener('click',layerClose);
if(window.MutationObserver&&$id('bannerSlot')&&$id('layerSlot')){const mo=new MutationObserver(()=>siteScreen(ui.style.display==='none'?'play':uiMode));mo.observe($id('bannerSlot'),{childList:true});mo.observe($id('layerSlot'),{childList:true});}
/* ---------- input ---------- */
function cycle(d){for(let k=1;k<4;k++){const i=(P.cur+d*k+9)%3;if(P.slots[i]){selectSlot(i);return;}}}
addEventListener('keydown',e=>{
 const c=e.code,k=canon(c);if(ADMIN&&(c==='F8'||c==='F9')){e.preventDefault();if(!e.repeat){if(c==='F8')botToggle();else{bot.x=bot.x===4?1:bot.x*2;say('배속 ×'+bot.x,1);}if(uiMode==='set'&&state==='set')render();}return;}
 if(!e.ctrlKey&&!e.metaKey&&!e.altKey)setDev('kb');
 if(['title','shop','bag','set','clear','over','rank'].includes(state)){
  if(e.target.tagName==='TEXTAREA')return;
  if(e.target.id==='nick'){if(c==='Enter'&&!e.isComposing){e.preventDefault();rankUp();}else if(c==='Escape')closeRank();return;}
  if(c==='KeyB'&&state==='shop')return act('bulk',bulk===1?5:bulk===5?99:1);
  if(state==='clear'){if(['Space','Enter'].includes(c)){e.preventDefault();skipSeq();return;}if(performance.now()-uiAt<600)return;}
  if(state==='over'&&performance.now()-uiAt<350)return;
  if(state==='bag'&&(k==='Tab'||c==='Tab'||c==='Escape')){e.preventDefault();closeUI();return;}
  if(state==='set'&&c==='Escape'&&!e.repeat){e.preventDefault();return closeSet();}if(e.repeat&&c!=='Tab'||e.ctrlKey||e.metaKey||e.altKey||/INPUT|TEXTAREA/.test(e.target.tagName))return;
  if(state!=='title'&&tab==='bench'&&(c==='ArrowLeft'||c==='ArrowRight')){const g=Object.keys(P.guns).filter(id=>WP[id].mods.length),i=(g.indexOf(sel)+(c==='ArrowRight'?1:-1)+g.length)%g.length;sel=g[i];render();sfx('ui');return;}
  const b=ui.querySelector(`[data-key="${c}"]`);if(b&&!(c==='Enter'&&document.activeElement.tagName==='BUTTON')){e.preventDefault();if(b.disabled)sfx('deny');else b.click();}return;
 }
 if(!e.ctrlKey&&!e.metaKey&&(KM[c]||['Space','ArrowUp','ArrowDown','Tab'].includes(c)))e.preventDefault();
 if(state==='dead')return;
 if(c==='Escape'&&(state==='play'||state==='pause')){state='play';openSet('play');return;}if(k==='KeyP'){if(state==='play')state='pause';else if(state==='pause')state='play';return;}
 if(state!=='play')return;if(e.repeat){if(k)keys[k]=true;return;}press(k,c);
});
addEventListener('keyup',e=>release(canon(e.code)));
addEventListener('blur',()=>{dropKeys();if(state==='play'&&!bot.on)state='pause';});
let rawX=0,rawY=0;
addEventListener('mousemove',e=>{if(dev==='pad'){if(hyp(e.clientX-rawX,e.clientY-rawY)<8)return;setDev('kb');}rawX=mouse.x=e.clientX;rawY=mouse.y=e.clientY;});
cv.addEventListener('mousedown',e=>{if(e.button===1||e.button>2)e.preventDefault();setDev('kb');
 mouse.x=e.clientX;mouse.y=e.clientY;
 if(state==='dead')return;
 if(state==='pause'){state='play';return;}
 if(state==='play')press(canon('Mouse'+e.button),'Mouse'+e.button);
});
addEventListener('mouseup',e=>{if(e.button>2)e.preventDefault();release(canon('Mouse'+e.button));});
addEventListener('contextmenu',e=>{if(e.target.tagName!=='TEXTAREA'&&e.target.id!=='nick')e.preventDefault();});
cv.addEventListener('wheel',e=>{if(state==='play'&&!P.aimG&&!(e.buttons&4))cycle(e.deltaY>0?1:-1);e.preventDefault();},{passive:false});

let last=performance.now();
function loop(now){
 let dt=clamp((now-last)/1000,0,.033);last=now;rt+=dt;
 const f=Math.pow(.0005,dt);kick.x*=f;kick.y*=f;const kl=hyp(kick.x,kick.y);if(kl>16){kick.x*=16/kl;kick.y*=16/kl;}
 if(wipe>0)wipe-=dt;
 padStep(dt);
 const zt=slow>0&&!RM?1.07:1;zoom+=(zt-zoom)*Math.min(1,dt*9);
 if(slow>0){slow-=dt;dt*=.32;}
 if(stop>0){stop-=dt;dt=0;}
 if(state==='dead'){deadT-=Math.min(.033,1/60);if(deadT<=0)openUI('over');}
 for(let i=bot.on?bot.x:1;i--;){if(bot.on&&state==='play'&&P&&dt&&!P.ul)botPlay();if((state==='play'||state==='dead'||state==='over')&&P&&dt){if(kG&&state==='play')knifeStep(dt);else if(P.ul&&state==='play')ultStep(dt);else update(dt);if(state==='play')onbStep(dt);}}
 if(bot.on)botUI(now);
 draw();requestAnimationFrame(loop);
}
for(const n of['pointerdown','keydown'])addEventListener(n,audioOn);
openUI('title');
requestAnimationFrame(loop);
}
