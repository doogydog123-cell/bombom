'use strict';
/* ---------- 보스 조절 ----------
   스테이지마다 중간 보스(m)와 보스(b)의 체력, 방어력, 크기, 총알, 더할 패턴, 함께 나오는 잡몹을 따로 정한다.
   값의 이름은 m 또는 b + 아래 이름이다(예: bHp). 처음 값은 stage.js의 BOSSV */
const bossRole=e=>e.boss?'b':e.mid?'m':null;
/* 총알이 나오는 자리. 전함에 붙은 보스는 몸체 밖으로 옮긴다. 안에서 나오면 총알이 바로 사라진다 */
const bxOut=(e,x,y)=>{for(let i=0;i<30&&(solid(x,y,18)||solid(x-34,y,18));i++){const q=solid(x-34,y,18)||1;if(i%3===2)y+=q*14;else x-=22}return [x,y]};
const bxAt=e=>bxOut(e,e.x,e.y),bxMuz=e=>bxOut(e,e.x-Math.min(110,rad(e)*.8)*(player&&player.x>e.x?-1:1),e.y),bxFace=e=>player&&player.x>e.x+40?0:Math.PI;
/* 더하는 패턴. 끝나면 true를 돌려준다. r.t 지난 시간, r.i 몇 번째로 쓰는지, r.q 지금까지 쏜 묶음 */
const bxEvery=(r,gap,n,f)=>{while(r.q<n&&r.t>=r.q*gap)f(r.q++);return r.q>=n};
const bxCnt=k=>Math.max(1,Math.round(k*dens()));
const EXTRA={
 wall(e,r){const n=!bxSoft(e)&&e.hp/e.max<.67?2:1;return bxEvery(r,1.5,n,q=>bulletWall(e,r.i+q))&&r.t>3},
 ray(e,r){return bxEvery(r,1,1,()=>addRay(e,{ox:-24*size(e),a:bxFace(e),w:clamp(64*size(e),40,84)*(bxSoft(e)?.7:1),t0:1.05,dur:.75}))},
 aim(e,r){return bxEvery(r,.85,e.hp/e.max<.5?3:2,()=>addRay(e,{ox:-20*size(e),a:aimAt(e),w:30,t0:.95,dur:.4}))},
 fan(e,r){return bxEvery(r,.38,3,()=>{const [x,y]=bxMuz(e),a=Math.atan2((player?.y??y)-y,(player?.x??0)-x),n=bxCnt(7);for(let i=0;i<n;i++)foe(x,y,a+(i-(n-1)/2)*.17,200);star(x,y,44,{c:'#ffb38a'});Snd.play('missile',.7)})},
 ring(e,r){return bxEvery(r,.5,2,q=>{const [x,y]=bxAt(e),n=bxCnt(20);for(let i=0;i<n;i++)foe(x,y,(i+q*.5)*TAU/n,150);ring(x,y,120,{c:'#ffb38a',w:5});Snd.play('missile')})},
 spiral(e,r){return bxEvery(r,.09/dens(),bxCnt(24),q=>{const [x,y]=bxAt(e);for(const s of [0,Math.PI])foe(x,y,Math.PI+s+q*.31*(r.i%2?-1:1),165);if(q%4===0)Snd.play('missile',.4)})},
 rain(e,r){return bxEvery(r,.8,3,q=>{for(let x=30+(q%2)*75;x<e.x-60;x+=150)foe(x,Math.max(6,ceilY(x)+8),Math.PI/2,170);Snd.play('missile',.6)})}};
/* 총알 벽: 위에서 아래까지 꽉 찬 붉은 탄이 한 줄로 밀려온다. 뚫린 곳은 하나뿐이고 위, 아래, 가운데 차례다. 포드도 이 탄은 못 막는다 */
function bulletWall(e,k){
 const X=Math.max(e.x-110*size(e),L*.62);let c=20,f=S-20;for(let x=40;x<X;x+=60){c=Math.max(c,ceilY(x));f=Math.min(f,floorY(x))}
 let y0;const gap=[170,150,136,124][MS.on?MS.diff:1]/2*(bxSoft(e)?1.3:1);y0=lerp(c+gap+16,f-gap-16,[.06,.94,.5][k%3]);
 // 바로 앞 벽의 빈틈에서 다음 빈틈까지 갈 수 있는 거리로 맞춘다
 if(e.wt!==undefined&&time-e.wt<3.4){const R=bxReach(1.75);y0=clamp(y0,e.wy-R,e.wy+R)}e.wt=time;e.wy=y0;
 for(let y=10;y<S;y+=38)if(Math.abs(y-y0)>gap&&y>ceilY(X)&&y<floorY(X)){foe(X,y,Math.PI,175,'big');bullets[bullets.length-1].pierce=true;add({k:'glow',x:X,y,s:30,life:.3,c:'#ff5a3a'})}
 Snd.play('charge');jolt(3)}
/* 목록을 위에서부터 차례로 쓴다. 하나가 끝나면 그 패턴에 적힌 시간만큼 쉰다. 순서가 늘 같아 외울 수 있다.
   체력이 줄면 새 패턴이 끼어든다. 어려움은 중반부터, 지옥은 처음부터 가벼운 공격이 하나 더 겹친다 */
const bxPhase=e=>e.hp/e.max<.34?2:e.hp/e.max<.67?1:0,BXREST=[1.35,1,.8,.6],BXSIDE=['stream','fan','homing','aim'];
function bossExtra(e,dt,s){
 const X=e.xp??={t:1.6,n:0,run:null,co:null},lv=MS.on?MS.diff:1;if(e.dying||e.falling||G.peace&&!X.run||!player||player.dying||cut)return;
 if(X.co&&(X.co.t+=dt)>=0&&EXTRA[X.co.k](e,X.co))X.co=null;
 if(X.run){X.run.t+=dt;X.run.dt=dt;if(EXTRA[X.run.k](e,X.run)){X.t=X.run.rest*BXREST[lv]*rageRest(e);X.run=null}return}
 if(e.x>L+40||e.age<2.5||e.sig||e.ks||e.sft>0)return;if(rageOn(e)&&hasRay(e))return;X.t-=dt;if(X.t>0||X.co||zonesOf(e)||hasRay(e))return;
 const ph=bxPhase(e),list=patParse(P[s+'Pat']).filter(q=>q[2]<=ph&&q[3]<=lv);if(!list.length)return;
 // 체력 단계가 바뀌면 새로 풀린 패턴부터 쓴다
 if(X.ph!==ph){X.ph=ph;const k=list.findIndex(q=>q[2]===ph);if(ph&&k>=0)X.i=k}
 X.i=(X.i??e.seq??0)%list.length;const [k,rest,,,co]=list[X.i];if(BXQUIET.has(k)&&(e.pose.eel?.some(Boolean)||e.id==='triad'&&e.k>.02)){e.hush=true;return}if(!bxCalm(X,dt,k))return;X.i++;patRun(e,k,rest,co);
 if(!rageOn(e)&&!X.co&&!BXQUIET.has(k)&&(e.boss&&(lv===3||lv===2&&ph>0)||k==='core')){const c=BXSIDE.filter(q=>q!==k&&!(k==='wall'&&q==='aim'));X.co={k:c[X.n%c.length],t:-1.1,q:0,i:X.n}}
 X.n++}
function patRun(e,k,rest=3,co=''){const X=e.xp??={t:0,n:0,run:null,co:null};X.use??={};X.use[k]=(X.use[k]??-1)+1;X.run={k,t:0,q:0,i:X.use[k],rest};X.calm=0;if(patCo(k,co))X.co={k:co,t:-.7,q:0,i:X.use[k]}}
/* 조절판의 "지금 쓰기" */
function patNow(k,co=''){const e=enemies.find(e=>(bossSide==='m'?e.mid:e.boss)&&!e.dying&&!e.dead);if(!e||e.x>L+40){toast((bossSide==='m'?'중간 보스':'보스')+'가 나와 있을 때 쓸 수 있습니다');return}ZONES=ZONES.filter(z=>z.e!==e);rays=rays.filter(r=>r.src!==e&&r.src.by!==e);e.xp&&(e.xp.co=null);patRun(e,k,2,co);cv.focus({preventScroll:true})}
{const U=updateEnemy;updateEnemy=function(e,dt){
 const s=G.mode==='view'?null:bossRole(e);if(!s||e.dead)return U(e,dt);
 if(!e.own){e.own=1;e.hp*=P[s+'Hp'];e.max*=P[s+'Hp']}
 const o=G.peace;BOSSK=s;if(e.xp?.run)e.hush=BXQUIET.has(e.xp.run.k);else if(e.xp?.t>0)e.hush=false;if(!P[s+'Own']||e.xp?.calm>0||e.xp?.run&&BXQUIET.has(e.xp.run.k)||rageOn(e)&&(e.xp?.run||hasRay(e)))G.peace=true;RAGE=rageN(e);
 try{U(e,e.dying?dt:dt*P[s+'Rate']);G.peace=o;bossExtra(e,dt,s)}finally{G.peace=o;BOSSK=null;RAGE=1}}}
/* 함께 나오는 잡몹 */
const MOBY=[.3,.7,.5];
function bossMob(dt){
 if(MS.state!=='play'||siren||MS.hold!=='mid'&&MS.hold!=='boss'||!player||player.dying)return;const e=enemies.find(e=>bossRole(e)&&!e.dying&&!e.dead);if(!e||e.age<1.5)return;
 const s=bossRole(e),k=P[s+'Mob'];if(!DO[k])return;e.mobT=(e.mobT??1.5)-dt;if(e.mobT>0)return;e.mobT=P[s+'MobT'];if(enemies.length>40)return;
 const i=e.mobN=(e.mobN??-1)+1,n=Math.max(1,Math.round(P[s+'MobN']*DF().m)),old=new Set(queue),o={n,y:MOBY[i%3],dir:i%2?-1:1,low:i%2};if(k==='stair')o.y=i%2?.75:.25;
 if(k==='gunner')for(let j=0;j<n;j++)queue.push({t:.01+j*.5,f:()=>mkEnemy('gunner',X0(),S*(.5+(j-(n-1)/2)*Math.min(.2,.7/n)),{stay:L*.6})});else DO[k](o);
 let j=0;for(const q of queue)if(!old.has(q)){const sd=MS.n*1009+i*131+ ++j*7919,f=q.f;q.f=()=>{setSeed(sd);return f()}}}
/* 보급: 정한 시간마다 위에서 운반체가 내려온다. 어려울수록 뜸하고, 격추되면 바로 하나 온다. 지금 모자란 것을 준다 */
const SUPX=[.7,1,1.4,1.9];
function supItem(n){if(!PW.lv||PW.lv<(n%2?4:2))return PW.laser||'red';const need=[P.podGuard&&P.podEnergy&&(PE.warn>0||PE.v<podCells()*.5)&&'energy',PW.missile<2&&'missile',PW.bits<2&&'bit',PW.lv<4&&(PW.laser||'red'),PW.speed<2&&'speed',ST.hp<hpMax()&&'hp',ST.bombs<P.bombMax&&'bomb'].filter(Boolean);return need.length?need[n%need.length]:'bomb'}
function bossSup(dt){
 if(MS.state!=='play'||siren||MS.hold!=='mid'&&MS.hold!=='boss')return;const e=enemies.find(e=>bossRole(e)&&!e.dying&&!e.dead);if(!e)return;const s=bossRole(e);
 if(!player||player.dying){e.supDie=true;return}
 e.supT??=P[s+'Sup']*SUPX[MS.diff]*.7;if(e.supDie){e.supDie=false;if(P[s+'SupD'])e.supNow=1.5}
 let go=false;if(e.supNow>0&&(e.supNow-=dt)<=0)go=true;if(P[s+'Sup']>0&&(e.supT-=dt)<=0)go=true;if(!go)return;
 if(enemies.some(q=>q.item)||items.length||ZONES.length){e.supNow=.6;return}
 e.supT=P[s+'Sup']*SUPX[MS.diff];e.supN=(e.supN??-1)+1;enemies.push(mkEnemy('carrier',L*[.4,.3,.46][e.supN%3],-50,{path:giftPath,by:lerp(...openSpan(),[.35,.65,.5][e.supN%3]),item:supItem(e.supN),nofire:true}));Snd.play('get',.5,.7)}
{const M=msTick;msTick=function(dt){M(dt);if(!ZONES.length)bossMob(dt);bossSup(dt)}}
/* 조절판을 만지면 지금 나와 있는 보스에도 바로 적용 */
let bossSide='b';
const BOSSNAME={m:['장갑함','여왕 오징어','강습 순양함','협곡 장갑차','대동맥 벌레','장갑차 → 여왕 오징어','장갑함 → 순양함 → 대동맥 벌레'],b:['심연의 모체','별을 먹는 둥지','전함의 함교','삼위일체','생체 핵','기억 포식자','일식의 여왕']};
