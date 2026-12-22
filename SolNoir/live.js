'use strict';
/* ---------- 설정을 바꾸면 바로 보이게 ---------- */
let PREV=0,byPointer=false;
/* 지금 규칙에서는 쓰이지 않는 항목: [쓰이는 조건, 까닭] */
const oneHit=[()=>P.lifeMode==='hp','목숨 방식이 "한 번 맞으면 격추"라서 쓰이지 않습니다.'],hasWall=()=>P.wall>0;
const NEED={hpMax:oneHit,hurtKnock:oneHit,hurtSpin:oneHit,hurtTime:oneHit,clearR:oneHit,hurtSlow:oneHit,
 wallRule:[hasWall,'이 스테이지에는 벽이 없습니다.'],wallGrace:[()=>hasWall()&&P.wallRule!=='safe','벽 규칙이 "안전"이거나 벽이 없어서 쓰이지 않습니다.'],
 wallBounce:[()=>hasWall()&&(P.wallRule==='push'||P.wallRule==='hurt'),'벽 규칙이 "튕겨남"이나 "피격"일 때만 쓰입니다.'],
 cutSlow:[()=>P.bombTime==='slow','컷인 동안 전투가 "느리게 계속"일 때만 쓰입니다.'],bombAfter:[()=>P.bombInv==='after','폭탄 무적이 "끝나고 조금 더"일 때만 쓰입니다.'],invShow:[()=>P.bombInv!=='none','폭탄 무적이 "없음"이라서 쓰이지 않습니다.'],
 beamW:[()=>G.who==='plane','비행기 폭탄에만 쓰입니다.'],beamT:[()=>G.who==='plane','비행기 폭탄에만 쓰입니다.'],
 checkpoint:[()=>MS.on,'플레이에서만 쓰입니다.'], ...Object.fromEntries(['mMobN','mMobT','bMobN','bMobT'].map(k=>[k,[()=>P[k[0]+'Mob']!=='none','잡몹이 "안 나옴"입니다.']])),podOn:[()=>!MS.on,'플레이에서는 포드를 주워야 합니다.']};
function markNeeds(){markChanged();for(const k in NEED){const i=$('p_'+k);if(!i)continue;const row=i.closest('label'),ok=NEED[k][0]();let n=row.querySelector('.need');row.classList.toggle('idle',!ok);if(!ok&&!n){n=el('small',{className:'need'});row.append(n)}if(n)n.textContent=ok?'':'지금은 적용 안 됨: '+NEED[k][1]}}
const UIKEYS=()=>TABS.find(t=>t.id==='ui');
/* 값 하나가 바뀐 순간 */
function applied(k){
 markNeeds();if(!battle()){if(['ui','rule','bomb','stage','boss','size'].includes(tab))toast('"모션 보기"에서는 안 보입니다. 플레이나 전투 시험에서 확인하세요');return}
 if(k==='hpMax'||k==='lifeMode')ST.hp=hpMax();if(k==='lives')ST.lives=lives0();if(k==='bombStart'||k==='bombMax')ST.bombs=bombs0();
 // 이미 나와 있는 보스에도 바로 적용
 for(const e of enemies)if(e.hp>0&&(e.boss&&(k==='bossHp'||k==='bHp')||e.mid&&(k==='midHp'||k==='mHp'))){const r=e.hp/e.max,base=e.base||(e.id==='armor'?1300:e.id==='squid'?1500:KIND[e.id].hp);e.own=1;e.max=base*DF().boss*(e.boss?P.bossHp*P.bHp:P.midHp*P.mHp);e.hp=e.max*r}
 if(tab!=='ui')return;told(k);
 PREV=4;if(!bar||bar.e.fake&&k==='midHp'!==!bar.e.boss){const mid=k==='midHp',n=mid?1:P.bossGauge,e={fake:true,boss:!mid,mid,name:mid?'중간 보스 예시':'보스 예시',hp:1,max:1,x:L*.7,y:S/2};bar={e,n,left:n,fill:1,lag:1,wait:0,hit:0,last:1,out:0,brk:0}}
 const b=bar,h=()=>clamp(b.e.hp/b.e.max,0,1);
 if(k==='bossGauge'&&b.e.boss){b.n=P.bossGauge;b.left=Math.ceil(h()*b.n-1e-6)}
 if(k==='barFill')b.fill=0;else if(b.e.fake)b.fill=1;
 if(k==='barLag'){if(b.e.fake)b.e.hp=b.last=.82;b.lag=Math.min(1,h()+.13);b.wait=P.barLag;b.hit=1}
 if(k==='barShake')b.shk=.7;if(k==='gaugeBreak'&&P.gaugeBreak)b.brk=1;
 if(k==='comboTime'||k==='showScore'){ST.combo=Math.max(ST.combo,5);ST.comboT=P.comboTime}
 if(k==='scorePop'&&P.scorePop&&player)add({k:'num',x:player.x+120,y:player.y-50,vy:-50,vx:0,drag:2,life:1.2,txt:'1,200',s:24});
 if(k==='showCharge'&&player&&P.showCharge)player.chHold=Math.max(player.chHold||0,.6);
 if(k==='miniHp'){const e=enemies.find(e=>KIND[e.id].big&&!e.boss&&!e.mid);if(!e){const q=mkEnemy('gunner',L*.62,S*.4,{stay:L*.62,nofire:true});q.hp=q.max*.6;q.pose.hp=.6;enemies.push(q)}else if(e.hp===e.max){e.hp*=.7;e.pose.hp=.7}}}
/* 막대 모양만으로는 티가 안 나는 값은 말로 알려 준다 */
function told(k){const b=enemies.find(e=>k==='bossHp'?e.boss:e.mid),n=v=>Math.round(v).toLocaleString();
 if(k==='bossHp'||k==='midHp')toast((k==='bossHp'?'보스':'중간 보스')+` 체력 ${P[k].toFixed(1)}배`+(b?` · 지금 ${n(b.hp)} / ${n(b.max)}`:' · 나오면 적용'));
 if(k==='gaugeBreak')toast(P.gaugeBreak?'보스 체력 한 줄을 깎으면 총알이 지워집니다':'한 줄을 깎아도 총알이 남습니다');
 if(k==='scorePop')toast(P.scorePop?'격추하면 점수가 떠오릅니다':'격추해도 점수가 뜨지 않습니다');
 if(k==='uiFade')toast(P.uiFade?'기체가 UI와 겹치면 옅어집니다':'겹쳐도 옅어지지 않습니다')}
/* 멈춘 화면에서도 예시가 움직이게 한다 */
function liveTick(raw,running){if(bar?.shk>0){bar.shk-=raw;bar.hit=1}if(PREV<=0)return;PREV-=raw;if(!running)updateHud(raw,raw);if(PREV<=0&&bar?.e.fake)bar=null}
/* 마우스로 조절한 뒤에는 바로 방향키로 움직일 수 있게 화면으로 되돌아간다 */
addEventListener('pointerdown',()=>byPointer=true,true);addEventListener('keydown',()=>byPointer=false,true);
document.getElementById('panel').addEventListener('change',()=>{if(byPointer&&battle())cv.focus({preventScroll:true})});
