'use strict';
/* ---------- 게임 규칙: 점수, 체력, 잔기, 폭탄, 충돌 ---------- */
const ST={score:0,shown:0,lives:3,hp:3,bombs:3,used:0,combo:0,comboT:0,deny:0,hpHit:0,bombGet:0,over:0,msg:null,mile:0,shard:0,shardGet:0,cd:0};
let items=[],bar=null;
const battle=()=>G.mode==='battle';
function resetRun(){Object.assign(ST,{score:0,shown:0,lives:lives0(),hp:hpMax(),bombs:bombs0(),used:0,combo:0,comboT:0,mile:0,shard:0,cd:0,over:0,msg:null});items=[];bar=null;pwReset()}
const say=(t,c='#ffffff',d=1.1)=>{ST.msg={t,c,d,a:0}};

/* 격추 점수와 연속 격추 */
function gain(e){
 if(!battle())return;
 if(e.id==='web'||e.id==='cell'){ST.score+=10;return}
 const b=KIND[e.id].big;ST.combo++;ST.comboT=P.comboTime;ST.cd=0;while(ST.combo>=ST.mile+P.shardEvery){ST.mile+=P.shardEvery;shardGive(e)}if(ST.combo%25===0||ST.combo===10){Snd.play('combo');if(!ST.msg)say(`${ST.combo} 연속!`,'#ffc83d',.9)}
 const base=e.boss?50000:e.mid?12000:b>=1?3000:b?400:100,v=Math.round(base*(1+Math.min(ST.combo-1,40)*.05)*DF().score/10)*10;ST.score+=v;
 if(P.scorePop)add({k:'num',x:e.x,y:e.y-KIND[e.id].r*.6,vx:G.vert?50:0,vy:G.vert?0:-50,drag:2,life:.8,txt:v.toLocaleString(),s:b>=1?24:13});
 if(e.item)drop(e.item,e.x,e.y);else if(e.mid)drop('bomb',e.x,e.y)}
/* 폭탄 조각: 콤보가 정해진 수만큼 쌓일 때마다 하나. 폭탄이 가득이면 조각을 들고 있다가 자리가 나면 바뀐다 */
function shardGive(e){ST.shard=Math.min(P.shardNeed,ST.shard+1);ST.shardGet=1;Snd.play('get',.8);if(player)for(let i=0;i<12;i++){const a=rand(0,TAU);add({k:'gather',x:player.x,y:player.y,tx:0,ty:0,sx:e.x-player.x+Math.cos(a)*26,sy:e.y-player.y+Math.sin(a)*26,life:rand(.35,.6),s:rand(3,6)})}
 if(!shardCash())say(ST.shard>=P.shardNeed?'폭탄 조각 가득':`폭탄 조각 ${ST.shard}/${P.shardNeed}`,'#ffc83d',1)}
function shardCash(){if(ST.shard<P.shardNeed||ST.bombs>=P.bombMax)return false;ST.shard-=P.shardNeed;ST.bombs++;ST.bombGet=1;say('조각 완성! 폭탄 +1','#ffc83d',1.4);Snd.play('check');return true}
/* 맞거나 격추되면 콤보는 절반만 잃는다 */
const comboHalf=()=>{ST.combo=ST.combo>>1;ST.comboT=P.comboTime;ST.cd=0;mileFix()},mileFix=()=>{if(ST.combo<ST.mile-P.shardEvery/2)ST.mile=Math.floor(ST.combo/P.shardEvery)*P.shardEvery};

/* 아이템 */
function drop(k,x,y){items.push({k,x,y,vx:-60,vy:Math.abs(x*13+y*7)%140-70,t:0})}
function updateItems(dt){
 const p=player;
 for(const i of items){
  i.t+=dt;i.vx+=(-70-i.vx)*dt;i.x+=i.vx*dt;i.y+=i.vy*dt;
  const c=ceilY(i.x)+22,f=floorY(i.x)-22;if(i.y<c||i.y>f){i.y=clamp(i.y,c,f);i.vy*=-1}
  const hs=solid(i.x,i.y,-20);if(hs){i.vy=hs*90;i.y+=hs*160*dt}
  if(i.k==='petal'&&i.t>.45&&p&&!p.dying){const q=Math.min(1,dt*3.2);i.x+=(p.x-i.x)*q;i.y+=(p.y-i.y)*q}// 어렵게 연 꽃잎은 스스로 날아온다
  if(i.x<-30&&i.k!=='petal')i.dead=true;if(!p||p.dying)continue;
  const d=Math.hypot(i.x-p.x,i.y-p.y);if(d<95){i.x+=(p.x-i.x)*Math.min(1,dt*7);i.y+=(p.y-i.y)*Math.min(1,dt*7)}
  if(d>=30)continue;
  i.dead=true;const bm=i.k==='bomb';star(i.x,i.y,60,{life:.16});ring(i.x,i.y,110,{c:ITEM[i.k]});Snd.play('get');
  if(i.k==='petal')petalGet();else if(!bm&&i.k!=='hp')pwGet(i.k);
  else if(!bm){if(ST.hp<hpMax()&&P.lifeMode==='hp'){ST.hp++;say('체력 +1','#7dff9a')}else{ST.score+=3000;say('+3,000','#7dff9a')}}
  else if(ST.bombs<P.bombMax){ST.bombs++;ST.bombGet=1;say('폭탄 +1','#ffc83d')}
  else{ST.score+=5000;say('+5,000','#ffc83d')}}
 items=items.filter(live)}

/* 무적: 피격 뒤 무적(inv)과 폭탄 무적(binv)은 따로 센다 */
const bombGuard=()=>!!cut&&P.bombInv!=='none';
const invul=p=>G.god||p.inv>0||p.binv>0||bombGuard()||ST.over>0||bossDown();
/* 보스가 쓰러지는 동안은 이미 이긴 것이다 */
const bossDown=()=>MS.on&&(MS.hold==='end'||MS.state==='clear'||!!MS.hold&&!siren&&!enemies.some(e=>(e.boss||e.mid)&&!e.dying&&!e.dead));
const hpMax=()=>Math.max(1,P.hpMax+DF().hpAdd);

/* 맞았을 때. h.dmg 닿아서 닳는 칸 수, h.kill 바로 격추. 둘 다 없으면 총알·광선이라 "총알에 맞으면" 규칙을 따른다.
   체력이 가득할 때는 한 번에 격추되지 않고 1칸이 남는다 */
const hitN=h=>{let n=h.dmg||1;if(ST.hp>1&&ST.hp>=hpMax()&&n>=ST.hp)n=ST.hp-1;return n};
const lethal=h=>P.lifeMode==='one'||(h.kill??(!h.dmg&&P.shotRule==='kill'))||hitN(h)>=ST.hp;
/* 자동 폭탄 → 되살기 폭탄 여유 → 실제 피해. 폭탄 여유는 격추될 때만 준다 */
function takeHit(h={}){
 const p=player;if(!p||p.dying||invul(p)||p.pend>0)return;
 if(battle()&&lethal(h)&&(ST.bombs>0||G.freeBomb)&&!cut&&!beam&&!well){
  if(P.autoBomb){say('자동 폭탄','#ffc83d');bomb();return}
  if(P.deathBomb>0&&!G.auto){p.pend=P.deathBomb;p.hit=h;slow=Math.max(slow,P.deathBomb);p.fl=.08;Snd.play('deny');return}}
 applyHit(h)}
function applyHit(h){
 const p=player;if(!p||p.dying)return;p.pend=0;h=h||p.hit||{};p.hit=null;
 if(!battle())return hurtPlayer(true);
 if(lethal(h))return killPlayer();
 ST.hp-=hitN(h);ST.hpHit=1;comboHalf();hurtPlayer(true);if(ST.hp===1)p.inv*=1.4}
/* 격추된 뒤 잔기 처리 */
function lostLife(){
 if(!battle())return;if(bossDown()){respawnT=.5;ST.hp=hpMax();return}
 comboHalf();ST.lives--;ST.hp=hpMax();ST.bombs=Math.max(ST.bombs,bombs0());ST.used=0;
 if(ST.lives<0){if(G.endless&&!MS.on)ST.lives=P.lives;else{ST.lives=0;ST.over=3.2;respawnT=9}}
 if(MS.on)msDeath(ST.over>0);else pwLose()}

/* 벽에 닿았을 때. 규칙: safe 막힘 / push 튕김 / hurt 피격 / kill 즉사 */
function wallCheck(p,dt){
 const m=size(p),cw=ceilY(p.x)+20*m,fw=floorY(p.x)-22*m,c=Math.max(cw,26*m),f=Math.min(fw,S-26*m);if(P.wall<=0||MS.on&&MS.m.rate){p.y=clamp(p.y,26*m,S-26*m);p.wt=0;return}
 if(G.auto)p.y=clamp(p.y,c+8,f-8);// 자동 조종은 벽을 피한다
 const side=p.y<c&&cw>26*m?1:p.y>f&&fw<S-26*m?-1:0;// 벽이 없는 쪽은 화면 끝에서 막히기만 한다
 p.y=clamp(p.y,c,f);
 if(!side||p.dying){p.wt=0;return}
 const wx=p.x+rand(-26,26),wy=p.y-side*18;if(Math.random()<dt*45)sparks(wx,wy,1.5,210,'#ffc06a',Math.PI+side*.6,1);
 p.wt=(p.wt||0)+dt;if(wallNow()==='safe'||p.wt<P.wallGrace||(P.wallInv&&invul(p)))return;
 if(wallNow()==='kill'){p.wt=0;star(wx,wy,90,{life:.15});killPlayer();return}
 if((p.wcd||0)>time)return;p.wcd=time+.25;p.wt=0;p.bv=side*P.wallBounce;poke(p,-3);star(wx,wy,46);sparks(wx,wy,9*P.sparks,320,'#ffc06a',side*Math.PI/2,2.2);jolt(3);Snd.play('hitbig');
 if(wallNow()==='hurt')takeHit({dmg:1})}
/* 적과 몸이 부딪혔을 때. 일반 1칸, 센 적 2칸, 중간 보스와 보스는 바로 격추(체력이 가득할 때만 1칸 남는다). 판정은 그림보다 작다 */
const bodyDmg=e=>e.boss||e.mid?(P.bossTouch?{dmg:99}:{dmg:2}):{dmg:KIND[e.id].big>=.5||e.id==='rock'&&e.scale>1.3?2:1};
const bodyTouch=e=>P.bodyRule==='kill'?killPlayer():takeHit(bodyDmg(e));
function bodyHit(e,dt){
 const p=player;if(P.bodyRule==='safe'||e.id==='carrier'||e.id==='bud'||!p||p.dying||invul(p))return;// 아이템 운반기는 부딪혀도 괜찮다
 const k=e.boss||e.mid?.8:.88,r=e.id==='cell'?2:5;
 if(targets(e).some(([a,b,c])=>(a-p.x)**2+(b-p.y)**2<(c*k+r)**2))bodyTouch(e)}
const WALLC={safe:'#7c9a98',push:'#7fc4d8',hurt:'#f0a23c',kill:'#ff5548'};

/* 보스 체력 막대와 숫자들의 움직임 */
function updateHud(dt,raw){
 ST.shown+=(ST.score-ST.shown)*Math.min(1,raw*9);if(ST.score-ST.shown<1)ST.shown=ST.score;
 if(ST.hp>hpMax())ST.hp=hpMax();for(const k of ['deny','bombGet','hpHit','shardGet'])ST[k]=Math.max(0,ST[k]-raw*2.2);
 // 콤보: 잡을 적이 화면에 없으면 멈추고, 시간이 다 되면 조금씩 줄어든다
 if(ST.combo>0&&!cut&&enemies.some(e=>!e.dying&&!e.falling&&!e.item&&e.x>0&&e.x<L)){if(ST.comboT>0)ST.comboT-=dt;else{ST.cd+=dt*(P.comboDrop+ST.combo*.05);while(ST.cd>=1&&ST.combo>0){ST.cd--;ST.combo--}mileFix()}}
 if(ST.msg&&(ST.msg.a+=raw)>ST.msg.d)ST.msg=null;
 if(ST.over>0){ST.over-=raw;if(ST.over<=0){clearWorld();resetRun();if(MS.on)msTitle()}}
 const e=enemies.find(e=>e.boss)||enemies.find(e=>e.mid);
 if(e&&(!bar||bar.e!==e)){const n=e.boss?P.bossGauge:1;bar={e,n,left:n,fill:0,lag:1,wait:0,hit:0,last:1,out:0,brk:0}}
 const b=bar;if(!b)return;const h=clamp(b.e.hp/b.e.max,0,1);
 b.brk=Math.max(0,b.brk-raw*1.8);b.hit=Math.max(0,b.hit-raw*6);b.fill=Math.min(1,b.fill+raw/Math.max(.05,P.barFill));
 if(h<b.last-1e-6){b.wait=P.barLag;b.hit=1;b.last=h}else{b.wait-=raw;if(b.wait<=0)b.lag+=(h-b.lag)*Math.min(1,raw*7)}
 const left=Math.ceil(h*b.n-1e-6);
 if(left<b.left&&left>0){b.left=left;b.brk=1;b.lag=Math.min(b.lag,left/b.n);if(P.gaugeBreak)gaugeBreak(b.e)}
 if(b.e.dead){b.out+=raw;if(b.out>.7)bar=null}else if(!b.e.fake&&!enemies.includes(b.e))bar=null}
function gaugeBreak(e){// 체력 한 줄을 다 깎은 순간
 rays=[]; for(const s of bullets){s.dead=true;star(s.x,s.y,20)}halt(P.stopBig*.6);jolt(P.shakeBig*.6);ring(e.x,e.y,420,{w:16,life:.5,c:'#ff8a6a'});e.fl=.12;e.hv=true;e.wait=1.3;Snd.play('shatter');Snd.play('killbig',.6)}
