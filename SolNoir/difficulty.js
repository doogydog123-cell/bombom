'use strict';
/* ---------- 난이도 ----------
   설정값(P)은 그대로 두고 플레이할 때만 배율을 얹는다. "보통"은 모두 1배라 설정값 그대로다.
   v 총알 속도, n 총알 수, w 공격 빈도, hp 적 체력, boss 보스 체력, tele 광선 예고 시간, soft 무장 유지, rev 반격탄, hpAdd 체력 칸, m 떼로 나오는 적의 수(늘어난 몫은 쏘지 않는다), cap 동시에 쏘는 적 한도 */
const DIFF=[
 {name:'쉬움',c:'#58d67c',v:.78,n:.65,w:.68,hp:.8,boss:.65,tele:1.35,lives:2,bombs:1,score:.5,soft:true,hpAdd:1,m:.85,cap:.7,d:'총알이 느리고 적음 · 기체 +2 · 무장 유지'},
 {name:'보통',c:'#8ffff0',v:1,n:1,w:1,hp:1,boss:1,tele:1,lives:0,bombs:0,score:1,hpAdd:0,m:1,cap:1,d:'기준 난이도'},
 {name:'어려움',c:'#ffb02e',v:1.1,n:1.3,w:1.3,hp:1.15,boss:1.2,tele:.88,lives:0,bombs:0,score:1.5,hpAdd:-1,m:1.25,cap:1.25,d:'적 1.25배 · 전용 공격 · 점수 1.5배'},
 {name:'지옥',c:'#ff5548',v:1.2,n:1.7,w:1.6,hp:1.3,boss:1.4,tele:.75,lives:-1,bombs:0,score:2.5,rev:true,hpAdd:-2,m:1.5,cap:1.5,d:'적 1.5배 · 전용 공격 · 반격탄 · 점수 2.5배'}];
/* 전함 밑처럼 피할 자리가 좁은 스테이지(ease)는 어려움·지옥에서 늘어나는 양을 그 비율만큼만 올린다 */
const EASED={},easeOf=(d,k)=>EASED[d+'_'+k]??=(q=>({...q,n:1+(q.n-1)*k,w:1+(q.w-1)*k,m:1+(q.m-1)*k,cap:1+(q.cap-1)*k,v:1+(q.v-1)*k,tele:1+(q.tele-1)*k}))(DIFF[d]);
const DF=()=>!MS.on?DIFF[1]:MS.diff>1&&MS.m?.ease?easeOf(MS.diff,MS.m.ease):DIFF[MS.diff];
let RAGE=1;const dens=()=>P.density*P.foeDen*DF().n*(BOSSK?P[BOSSK+'Den']*RAGE:1);

const wallNow=()=>DF().soft&&P.wallRule==='kill'?'hurt':P.wallRule;
const lives0=()=>Math.max(0,P.lives+DF().lives),bombs0=()=>Math.min(P.bombStart+DF().bombs,P.bombMax);
const recKey=()=>'shooting_studio_best'+(MS.n?'_'+(MS.n+1):'')+(MS.diff!==1?'_d'+MS.diff:'');
/* 기록을 두는 곳. 봄봄게임즈에서 열면 bombom.js가 계정 저장으로 바꾼다 */
const KEEPER={get:k=>localStorage.getItem(k),set:(k,v)=>localStorage.setItem(k,v)};
const bestOf=()=>{try{return +KEEPER.get(recKey())||0}catch{return 0}};
/* 지옥: 작은 적이 죽으면서 한 발 되쏜다 */
function revenge(e){if(!DF().rev||MS.ship&&!MS.ship.out||!player||player.dying||KIND[e.id].big>=1||e.nofire||e.id==='misl'||e.id==='web'||e.id==='cell'||e.x>L-10||Math.hypot(e.x-player.x,e.y-player.y)<200)return;foe(e.x,e.y,Math.atan2(player.y-e.y,player.x-e.x),150)}
function setDiff(i){i=clamp(i,0,3);if(i===MS.diff)return;MS.diff=i;if(MS.on&&MS.state==='title'){if(MS.n>lastPick()&&!MS.force)msPick(4);else resetRun()}else if(MS.on)MS.test=true;Snd.play('tick',1,.85+i*.12);save();const s=$('diffSel');if(s)s.value=i}

/* 시작 화면의 난이도 칸. 누를 수 있게 자리를 기억해 둔다 */
let CHIPS=[];
function diffChips(x,y,cw,gap){
 CHIPS=[];DIFF.forEach((d,i)=>{const X=x+i*(cw+gap),on=i===MS.diff;CHIPS.push([X,y,cw,28,()=>setDiff(i)]);
  ctx.fillStyle=INK;ctx.fillRect(X-2,y-2,cw+4,32);ctx.fillStyle=on?d.c:'#1d2b31';ctx.fillRect(X,y,cw,28);
  ctx.font='800 15px system-ui,"Malgun Gothic",sans-serif';ctx.textAlign='center';ctx.fillStyle=on?'#10181c':'#a9babd';ctx.fillText(d.name,X+cw/2,y+19.5)})}
/* 스테이지 이름 양쪽 화살표도 누를 수 있다 */
function stgArrows(t,x,y,al){ctx.font='900 20px system-ui,"Malgun Gothic",sans-serif';const w=ctx.measureText(t).width,X=al==='center'?x-w/2:x;CHIPS.push([X-14,y-24,42,32,()=>msPick(MS.n-1)],[X+w-28,y-24,42,32,()=>msPick(MS.n+1)])}
function msPress(e){if(!MS.on||MS.state!=='title')return false;const r=cv.getBoundingClientRect(),w=G.vert?SH:LW,h=G.vert?LW:SH,x=(e.clientX-r.left)/r.width*w,y=(e.clientY-r.top)/r.height*h;
 for(const [a,b,c,d,f] of CHIPS)if(x>=a-3&&x<=a+c+3&&y>=b-4&&y<=b+d+4){f();return true}return false}
