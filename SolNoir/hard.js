'use strict';
/* ---------- 어려움·지옥 전용 공격 ----------
   규칙: 모두 정해진 순서와 자리로 나온다(외울 수 있다). 큰 기술은 이름과 함께 먼저 예고하고, 그동안 보스의 평소 공격은 멈춘다. 피할 길은 언제나 남는다. */
const HARD=()=>MS.on&&MS.diff>=2,HELL=()=>MS.on&&MS.diff===3;
let sigDraw=null;
const lastB=()=>bullets[bullets.length-1];
/* 분열탄: 날아가다 부풀어 터지며 고르게 갈라진다. 코앞에서는 터지지 않는다 */
function splitShot(x,y,a,v,n,fuse){foe(x,y,a,v,'big');const b=lastB();b.fuse=fuse;b.up=(b,dt)=>{b.fuse-=dt;const near=player&&Math.hypot(b.x-player.x,b.y-player.y)<115;b.r=8+(b.fuse<.35?(1-Math.max(0,b.fuse)/.35)*4:0);
 if(b.fuse>0||near||b.dead)return;b.dead=true;for(let i=0;i<n;i++)foe(b.x,b.y,a+(i+.5)*TAU/n,125);star(b.x,b.y,44,{c:'#ffb38a'});Snd.play('missile',.4)}}
/* 튕김탄: 위아래 벽에 한 번 튕긴다 */
function bounceShot(x,y,a,v){foe(x,y,a,v);const b=lastB();b.bn=1;b.up=(b,dt)=>{if(b.bn<=0)return;const c=Math.max(8,ceilY(b.x)+8),f=Math.min(S-8,floorY(b.x)-8),y=b.y+b.vy*dt;if(y<c&&b.vy<0||y>f&&b.vy>0){b.vy*=-1;b.y=clamp(b.y,c,f);b.bn--;star(b.x,b.y,20,{c:'#ffd38a'})}}}
/* 조금 뒤에 이어 쏘기. 쏜 적이 죽으면 나오지 않는다 */
let LATE=[];
const late=(e,t,f)=>LATE.push({e,t,f});
function lateTick(dt){for(const q of LATE)q.t-=dt;LATE=LATE.filter(q=>{if(q.e.dead||q.e.dying||q.e.falling||!enemies.includes(q.e))return false;if(q.t>0)return true;if(!(player&&Math.hypot(q.e.x-player.x,q.e.y-player.y)<P.nearHold))q.f();return false})}
/* 일반 적: 스테이지마다 하나씩 새 공격. 어려움은 두 번에 한 번, 지옥은 매번 */
function hardShot(e,a){
 if(!HARD()||e.boss||e.mid||e.nofire||e.ship)return;/* 전함에 붙은 포대는 수가 많아서 뺀다 */e.hs=(e.hs||0)+1;if(!HELL()&&e.hs%2)return;const id=e.id,r=rad(e),x=e.x+Math.cos(a)*r*1.4,y=e.y+Math.sin(a)*r*1.4;
 if(id==='gunner'||id==='crab'||id==='car'||id==='turret'&&MS.n<3)for(const t of [.13,.26])late(e,t,()=>{foe(e.x+Math.cos(a)*r*1.4,e.y+Math.sin(a)*r*1.4,a,195);e.pose.fire=1});
 else if(id==='squid'||id==='leuko'||id==='worm')splitShot(x,y,a,150,HELL()?6:5,1.05);
 else if(id==='fighter'&&HELL())for(const s of [-1,1])foe(x,y,a+s*.5,190);
 else if(id==='bike'||id==='turret'||id==='hornet'&&e.hs%2===0)for(const s of [-1,1])bounceShot(x,y,Math.PI+s*.75,190)}
/* ---------- 보스의 큰 기술 ---------- */
/* 날아다닐 수 있는 높이. 벽과 전함 몸체를 뺀 가장 넓은 빈 곳을 쓴다. 틈과 안전한 칸은 언제나 이 안에 있다 */
function openSpan(){let a=0,b=S;for(let x=60;x<L*.75;x+=40){a=Math.max(a,ceilY(x));b=Math.min(b,floorY(x))}
 if(MS.ship&&!MS.ship.out){let best=[a,b],bl=0,st=null;for(let y=a;y<=b+6;y+=6){let hit=y>b;for(let x=60;x<L*.6&&!hit;x+=40)hit=!!inHull(x,y);if(!hit)st??=y;else if(st!==null){if(y-st>bl){bl=y-st;best=[st,y-6]}st=null}}if(bl>0)[a,b]=best}
 return [Math.max(0,a),Math.min(S,b)]}
/* 만들기: go(s,dt)는 예고가 끝난 뒤 매 순간 불린다. s.t는 시작한 뒤의 시간 */
const every=(s,k,gap,n,dt,f)=>{for(let i=0;i<n;i++){const t=i*gap;if(s.t>=t&&s.t-dt<t)f(i)}};
const SKILL={
 // 틈이 하나씩 있는 총알 벽. 틈 자리는 늘 같은 순서다
 curtain:h=>{const seq=[.5,.26,.62,.36,.74],n=h?5:3,gap=h?1.2:1.35;return {lane(i){const [a,b]=this.sp,w=Math.min(clamp((b-a)*.3,112,170)*(h?.86:1),(b-a)*.6);return [clamp(a+(b-a)*seq[i],a+w/2,b-w/2),w]},name:'총알 벽',len:n*gap,go(s,dt){every(s,0,gap,n,dt,i=>{const [c,w]=s.lane(i),k=clamp(S/20,24,36);for(let y=k/2;y<S;y+=k)if(Math.abs(y-c)>w/2)foe(L+8,y,Math.PI,165);Snd.play('missile')})},
  draw(s){const i=s.w>0?0:Math.floor(s.t/gap)+1;if(i>=n)return;const u=s.w>0?1-s.w/s.w0:(s.t%gap)/gap;if(u<.35)return;const [c,w]=s.lane(i);ctx.globalAlpha=.1+.1*Math.sin(time*20);ctx.fillStyle='#ff4a3a';ctx.fillRect(L-70,0,80,c-w/2);ctx.fillRect(L-70,c+w/2,80,S);ctx.globalAlpha=.8;ctx.fillStyle='#ffd38a';for(const q of [0,1,2]){const X=L-22-q*20-((time*60)%20);ctx.beginPath();ctx.moveTo(X-9,c);ctx.lineTo(X,c-9);ctx.lineTo(X,c+9);ctx.fill()}ctx.globalAlpha=1}}},
 // 돌아가는 팔. 팔 사이로 따라 돈다
 spiral:h=>({name:'소용돌이',len:h?3.6:2.8,go(s,dt,e){s.q=(s.q||0)-dt;if(s.q>0)return;s.q=h?.115:.135;const turn=h&&s.t>1.9?-1:1;s.a=(s.a??0)+.17*turn;const N=h?5:4;for(let i=0;i<N;i++)foe(s.x,s.y,s.a+i*TAU/N,150);e.pose.fire=.6;if((s.k=(s.k||0)+1)%3===0)Snd.play('missile',.3)}}),
 // 겹겹이 퍼지는 꽃. 한 겹마다 반 칸씩 어긋난다
 bloom:h=>({name:'피어나는 탄막',len:(h?6:4)*.62,go(s,dt,e){every(s,0,.62,h?6:4,dt,i=>{const N=h?30:24;for(let j=0;j<N;j++)foe(s.x,s.y,(j+(i%2)*.5)*TAU/N,140);ring(s.x,s.y,170,{c:'#ff9a7a',w:6});e.pose.fire=1;Snd.play('missile')})}}),
 // 정해진 높이로 분열탄을 던진다
 split:h=>({name:'분열탄',len:h?3.2:2.2,go(s,dt,e){every(s,0,1,h?3:2,dt,i=>{for(const q of (h?[-.62,-.2,.2,.62]:[-.5,0,.5]))splitShot(s.x,s.y,Math.PI+q+(i%2)*.18,235,h?9:7,.95+.12*(i%2));e.pose.fire=1;star(s.x,s.y,60,{c:'#ffb38a'});Snd.play('missile')})}}),
 // 벽에 튕기는 부채꼴
 bounce:h=>({name:'튕김탄',len:h?2.7:1.8,go(s,dt,e){every(s,0,.8,h?3:2,dt,i=>{const N=h?9:7;for(let j=0;j<N;j++)bounceShot(s.x,s.y,Math.PI+(j-(N-1)/2)*.25+(i%2)*.12,195);e.pose.fire=1;star(s.x,s.y,60,{c:'#ffd38a'});Snd.play('missile')})}}),
 // 가로 광선이 칸을 바꿔 가며 쏟아진다. 쏘지 않는 칸이 안전하다
 lanes:h=>{const seq=h?[[0,2,4],[1,3],[0,1,4],[0,3,4]]:[[0,2,4],[1,3]],gap=h?1.55:1.75;return {name:'일제 포격',len:seq.length*gap,go(s,dt,e){every(s,0,gap,seq.length,dt,i=>{const [a,b]=s.sp,H=(b-a)/5,t0=(h?.95:1.1)/DF().tele;for(const k of seq[i])addRay({kx:0,ky:0,pose:{},x:L+30,y:a+H*(k+.5),get dead(){return e.dead||e.dying}},{w:H*.5,t0,dur:.42})})}}}};
/* [어려움부터 나오는 기술, 지옥에서 번갈아 나오는 기술] */
const SIG={armor:['curtain','split'],mother:['bloom','curtain'],squid:['spiral','split'],nest:['split','curtain'],frig:['lanes','curtain'],citadel:['curtain','lanes'],rover:['bounce','bloom'],triad:['bounce','spiral'],aorta:['split','bloom'],nucleus:['bloom','curtain']};
/* 보스 한 마리의 큰 기술 진행. 쓰는 중이면 true */
function sigTick(e,dt){
 if(!HARD()||rageOn(e)||e.xp?.calm>0||!(e.boss||e.mid)||!SIG[e.id]||e.dying||e.dead||!player||player.dying||cut||e.x>L*1.02)return !!e.sig&&!e.dying;
 const s=e.sig,Z=zz(e);if(s){s.x=e.x-(e.id==='mother'?20:e.mid?40:20)*Z;s.y=e.y}if(!s){e.sc=(e.sc??(e.mid?5:7.5))-dt;if(e.sc>0||e.sft>0||(e.in??1)<1||e.rs>0||e.burst>0||e.xp?.run||e.rip!==undefined||e.leap||e.dy||e.x<L*.55||e.id==='triad'&&e.k>0&&triAlive(e)>1||rays.some(r=>r.src===e))return false;
  const h=HELL(),i=h?(e.si2=(e.si2??-1)+1)%2:0,k=SKILL[SIG[e.id][i]](h);e.sig=Object.assign(k,{t:0,w:1.05,w0:1.05,sp:openSpan()});say(k.name+'!','#ff7a5a',1.3);Snd.play('siren',.5);return true}
 if(e.sft>0){e.sig=null;e.sc=6;return false}
 if(s.w>0){s.w-=dt;e.pose.charge=Math.max(e.pose.charge||0,1-s.w/s.w0);if(s.w<=0){s.t=0;s.go(s,1e-9,e)}return true}
 s.t+=dt;if(s.t<s.len)s.go(s,dt,e);else if(s.t>s.len+.7){e.sig=null;e.sc=HELL()?6.5:8.5;return false}return true}
function drawSig(){for(const e of enemies){const s=e.sig;if(!s||e.dying)continue;if(s.w>0){const u=1-s.w/s.w0;ctx.globalAlpha=.7*(1-u*.5);ctx.strokeStyle='#ff6a4a';ctx.lineWidth=3+u*3;ctx.beginPath();ctx.arc(e.x-20*zz(e),e.y,lerp(190,30,u*u),0,TAU);ctx.stroke();ctx.globalAlpha=1}s.draw?.(s)}}
/* 기존 처리에 끼워 넣는다 */
{const U=updateEnemy;updateEnemy=function(e,dt){if(G.mode==='view'||!sigTick(e,dt))return U(e,dt);const o=G.peace,c=e.ct,d=e.dash,l=e.cyc,u0=e.u;G.peace=true;try{U(e,dt)}finally{G.peace=o;if(e.id==='triad')e.ct=c;if(e.id==='aorta'){e.dash=d;e.u=u0}if(e.id==='rover')e.cyc=l}};
 const A=attack;attack=function(e){const a=aimAt(e);A(e);hardShot(e,a)};
 const C=clearWorld;clearWorld=function(){LATE=[];C()}}
