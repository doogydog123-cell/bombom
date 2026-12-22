'use strict';
const $=id=>document.getElementById(id),el=(t,p={},...k)=>{const e=Object.assign(document.createElement(t),p);e.append(...k);return e};
/* ---------- 저장 ---------- */
const KEY='shooting_studio_v1';let store={};try{store=JSON.parse(localStorage.getItem(KEY)||'{}')}catch{}
Object.assign(P,PRESETS.rtype);/* 처음 값이 바뀐 항목: 예전 처음 값 그대로였다면 새 값을 쓰고, 직접 바꾼 값은 지킨다 */
const OLD1={wallRule:'kill',bodyRule:'kill',lifeMode:'one',wallGrace:.04,deathBomb:.1,beamT:1.3,hpMax:3};
for(const k in P)if(typeof store.p?.[k]===typeof P[k]&&!(!store.ver&&k in OLD1&&store.p[k]===OLD1[k]))P[k]=store.p[k];
if(Array.isArray(store.stages))store.stages.forEach((s,i)=>{if(stageSet[i])for(const k of STAGE_KEYS)if(typeof s?.[k]==='number'&&!(!(store.ver>=3)&&(i===1&&k==='wall'&&s[k]===0||i===2&&k==='foeDen'&&s[k]===1)))stageSet[i][k]=s[k]});
const notes=STAGES.map((_,i)=>typeof store.notes?.[i]==='string'?store.notes[i]:'');
stage=clamp(store.stage|0,0,STAGES.length-1);stagePush();stageReset();
resetRun();
let tab=TABS.some(t=>t.id===store.tab)?store.tab:'stage';
if(PLAYERS.includes(store.who))G.who=store.who;G.vert=!!store.vert;if(DIFF[store.diff])MS.diff=store.diff;
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify({ver:3,p:{...P},stage,stages:(stagePull(),stageSet),diff:MS.diff,tab,who:G.who,vert:G.vert,notes}))}catch{}};
let tt;const toast=s=>{$('toast').textContent=s;$('toast').classList.add('on');clearTimeout(tt);tt=setTimeout(()=>$('toast').classList.remove('on'),1800)};
const segOn=(id,v)=>{for(const b of $(id).children){const on=b.dataset.v===v;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)}};
const segInit=(id,f)=>$(id).addEventListener('click',e=>{const v=e.target.dataset?.v;if(v!==undefined)f(v)});

/* ---------- 기체·적 고르기 ---------- */
function thumb(id){const c=el('canvas',{width:136,height:80}),x=c.getContext('2d'),k={boss:.36,mother:.15,nest:.15,citadel:.17,frig:.6,rover:.62,triad:.42,aorta:.6,nucleus:.32,eater:.2,empress:.2,echo:1.05,tendril:.75,leuko:.95,drill:.85,hatch:1,rock:.95,squid:.9,ray:.85,armor:.62,worm:.6,pilot:.95,plane:1.05,dart:1.2}[id]||1.15;x.scale(1.15,1.15);x.translate(id==='worm'?34:id==='mother'?46:id==='nest'?40:id==='citadel'?42:id==='jet'||id==='misl'||id==='fighter'?56:id==='squid'||id==='ray'?50:59,id==='nest'?20:id==='citadel'?40:35);const v=G.vert;G.vert=false;drawRig(x,id,{...POSE(),t:1.2,wph:1.2},k,{rim:id==='boss'||id==='armor'?1:1.2});G.vert=v;return c}
function cast(){
 const box=$('cast');box.replaceChildren();const bt=(id,on,f,label)=>{const b=el('button',{onclick:f},...(id?[thumb(id)]:[]),label||KIND[id].name);b.classList.toggle('on',on);b.setAttribute('aria-pressed',on);if(!id)b.className+=' all';box.append(b)};
 if(G.mode==='view'){for(const id of [...PLAYERS,...ENEMIES])bt(id,G.subj===id,()=>{G.subj=id;viewReset();viewAct('idle');sync()});return}
 for(const id of PLAYERS)bt(id,G.who===id,()=>{G.who=id;if(player){player.id=id;if(!MS.on)player=pod=null}beam=cut=null;respawnT=0;save();sync()});if(MS.on)return;box.append(el('i'));
 const pick=t=>{G.target=t;enemies=[];bullets=[];queue=[];siren=null;spawnT=.25;sync()};
 bt(null,!G.target,()=>pick(null),'모든 적');for(const id of ENEMIES)bt(id,G.target===id,()=>pick(id))}
/* ---------- 실행 단추 ---------- */
const nearest=big=>enemies.filter(e=>!e.dying&&!e.falling&&(big===(KIND[e.id].big>=1))).sort((a,b)=>a.x-b.x)[0];
function killOne(big){let e=nearest(big);if(!e){e=mkEnemy(big?'armor':'gunner',L*.7,S/2,{stay:L*.7});enemies.push(e)}kill(e)}
let itemN=2;const BATTLE=[['차지포',()=>{if(player&&!player.dying)player.chHold=P.chTime+.1}],['포드 쏘기/부르기',podToggle],['포드 앞뒤 바꾸기',podFlip],['폭탄',bomb],['구르기',doRoll],['내가 맞기',()=>{if(player){player.pend=0;player.inv=player.binv=0;if(!cut)takeHit({dmg:1})}}],['내가 격추',killPlayer],['작은 적 격추',()=>killOne(false)],['큰 적 격추',()=>killOne(true)],['중간 보스',()=>bossIn(true)],['보스',()=>bossIn()],['아이템',()=>drop(Object.keys(ITEM)[(itemN++)%8],L*.66,S/2+rand(-60,60))],['처음부터',()=>{clearWorld();resetRun()}]];
const jump=(d,lv)=>()=>{if(MS.state!=='play')msStart();MS.test=true;MS.cp=MS.m.route.reduce((a,q)=>q[1]==='check'&&q[0]<=d?q[0]:a,0);msFrom(d,lv)};
const PLAY=()=>[...BATTLE.slice(0,5),['처음 화면',()=>msTitle()],['일시정지',()=>msPause()],...MS.m.jumps.map(([n,d,lv])=>['▸ '+n,jump(d,lv)])];
const TOG={play:[['autofire','자동 발사'],['god','무적(시험용)'],['auto','자동 조종'],['freeBomb','폭탄 무한'],['showHit','판정 보기']],battle:[['auto','자동 조종'],['autofire','자동 발사'],['immortal','안 죽는 표적'],['peace','적 사격 멈춤'],['endless','게임 오버 없음'],['freeBomb','폭탄 무한'],['showHit','판정 보기'],['gray','흑백']],view:[['repeat','동작 반복'],['showHit','판정 보기'],['gray','흑백']]};
function sync(){
 const v=G.mode==='view';segOn('mode',MS.on?'play':G.mode);[...$('stageSel').options].forEach((o,i)=>o.disabled=MS.on&&i>=MISSIONS.length);$('stageSel').value=stage;$('diffSel').value=MS.diff;$('diffSel').disabled=!MS.on;segOn('dir',G.vert?'v':'h');segOn('speed',String(G.speed));$('screen').classList.toggle('v',G.vert);resize();cast();markNeeds();
 const tr=$('triggers');tr.replaceChildren();
 if(v)for(const [a,n] of VIEW_ACTS[isPl(G.subj)?'player':'enemy']){const b=el('button',{textContent:n,onclick:()=>{viewAct(a);for(const c of tr.children)c.classList.toggle('on',c===b)}});b.classList.toggle('on',view.act===a);tr.append(b)}
 else for(const [n,f] of MS.on?PLAY():BATTLE)tr.append(el('button',{textContent:n,onclick:()=>{f();cv.focus({preventScroll:true})}}));
 $('toggles').replaceChildren(...TOG[MS.on?'play':G.mode].map(([k,n])=>el('label',{},el('input',{type:'checkbox',checked:!!G[k],id:'t_'+k,onchange(){G[k]=this.checked;if(k==='gray')cv.classList.toggle('gray',this.checked);if(k==='auto'&&player)player.vx=player.vy=0}}),n)));
 $('keys').innerHTML=v?'위에서 대상을, 아래에서 동작을 고르세요. 속도를 ¼로 낮추면 자세가 잘 보입니다.':'<b>방향키/WASD</b> 이동 · <b>Shift</b> 정밀 이동 · <b>Space</b> 발사 · <b>Z</b> 모았다 떼면 차지포 · <b>C</b> 포드 쏘기/부르기 · <b>F</b> 포드 앞뒤 바꾸기 · <b>X</b> 폭탄 · <b>V</b> 구르기'+(MS.on?' · <b>P</b> 일시정지<br>▸ 단추는 그 구간부터 시작합니다. 시작 화면에서 ←→ 스테이지, ↑↓ 난이도를 고릅니다.':'')}
/* ---------- 조절판 ---------- */
function panel(){
 const t=TABS.find(t=>t.id===tab),box=$('panel');box.replaceChildren(el('p',{textContent:t.intro}));
 for(const b of $('tabs').children){const on=b.dataset.v===tab;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)}
 const touched=k=>{if(!t.stage)$('preset').value='';ST.bombs=Math.min(ST.bombs,P.bombMax);ST.hp=Math.min(ST.hp,hpMax());save();applied(k)};
 if(t.stage)box.append(el('div',{className:'stagebar'},el('b',{textContent:STAGES[stage].name}),el('button',{textContent:'이 스테이지 처음 값으로',onclick(){Object.assign(P,STAGES[stage].v);save();panel()}})));
 for(const [k,n,o,d] of t.picks||[]){const s=el('select',{id:'p_'+k,onchange(){P[k]=this.value;touched(k);if(k==='look')cast()}},...o.map(([v,l])=>el('option',{value:v,textContent:l})));s.value=P[k];box.append(el('label',{className:'pickrow'},n,s,...(d?[el('small',{textContent:d})]:[])))}
 for(const [k,n,a,b,st,f,d] of t.items){const out=el('output',{textContent:f(P[k])});box.append(el('label',{className:'row'},n,out,el('input',{type:'range',id:'p_'+k,min:a,max:b,step:st,value:P[k],oninput(){P[k]=+this.value;out.textContent=f(P[k]);touched(k)}}),...(d?[el('small',{textContent:d})]:[])))}
 for(const [k,n,d] of t.checks||[])box.append(el('label',{className:'check'},el('input',{type:'checkbox',id:'p_'+k,checked:P[k],onchange(){P[k]=this.checked;touched(k)}}),el('span',{},n,...(d?[el('small',{textContent:d})]:[]))));
 if(tab==='snd'){const names={gun:'발사',laser:'레이저',missile:'적 발사',hit:'명중',hitbig:'묵직한 명중',kill:'격추',killbig:'큰 격추',shatter:'부서짐',bosskill:'보스 격추',hurt:'피격',fall:'추락',roll:'구르기',enter:'등장',charge:'모으기',slam:'차지포',slash:'베기',beam:'광선',burst:'필살 폭발',siren:'보스 경고',gravity:'중력',deny:'폭탄 없음',get:'아이템',ready:'차지 완료',check:'체크포인트',tick:'메뉴',open:'약점 열림',combo:'연속 격추',beat:'심장 박동'};box.append(el('div',{className:'sounds'},...Snd.names.map(n=>el('button',{textContent:names[n]||n,onclick(){Snd.init();Snd.play(n)}}))))}
 box.scrollTop=0;markNeeds()}
TABS.forEach(t=>{const b=el('button',{textContent:t.name,onclick(){tab=t.id;save();panel()}});b.dataset.v=t.id;$('tabs').append(b)});
const same=(a,b)=>Object.keys(a).every(k=>STAGE_KEYS.includes(k)||a[k]===b[k]);
const markPreset=()=>$('preset').value=Object.keys(PRESETS).find(k=>same(PRESETS[k],P))||'';
$('preset').onchange=e=>{if(!e.target.value)return;Object.assign(P,PRESETS[e.target.value]);stagePush();resetRun();cast();save();panel()};
{let keep=null;const on=e=>{if(keep)return;e.preventDefault?.();keep={...P};Object.assign(P,OFF)},off=()=>{if(keep){Object.assign(P,keep);keep=null}},b=$('compare');
 b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);on(e)};b.onpointerup=b.onpointercancel=b.onblur=off;b.onkeydown=e=>{if(e.code==='Space'||e.code==='Enter')on(e)};b.onkeyup=off}
$('soundBtn').onclick=()=>{const on=Snd.toggle();$('soundBtn').textContent=on?'소리 켜짐':'소리 꺼짐';$('soundBtn').setAttribute('aria-pressed',on)};
segInit('mode',v=>{if(v===(MS.on?'play':G.mode))return;if(v==='play'){Snd.init();msEnter();panel();sync();cv.focus({preventScroll:true});return}if(MS.on){msLeave();panel()}G.mode=v;keys.clear();if(v==='view'){G.subj=G.target||G.who;viewReset();viewAct('idle')}else clearWorld();sync()});
segInit('dir',v=>{G.vert=v==='v';bullets=[];save();sync()});
const stageSel=$('stageSel');STAGES.forEach((s,i)=>stageSel.append(el('option',{value:i,textContent:s.name})));stageSel.value=stage;
function goStage(i){setStage(i);stageSel.value=i;enemies=[];bullets=[];queue=[];items=[];siren=bar=null;spawnT=1;waveN=0;save();panel();if(battle())say(STAGES[i].name,'#ffffff',1.8)}
stageSel.onchange=()=>MS.on?msPick(+stageSel.value,true):goStage(+stageSel.value);
DIFF.forEach((d,i)=>$('diffSel').append(el('option',{value:i,textContent:d.name})));$('diffSel').onchange=e=>{setDiff(+e.target.value);cv.focus({preventScroll:true})};
segInit('speed',v=>{G.speed=+v;segOn('speed',v)});
let stepOnce=false;$('stepBtn').onclick=()=>{G.speed=0;segOn('speed','0');stepOnce=true};

/* ---------- 입력 ---------- */
const MOVE=['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','KeyW','KeyA','KeyS','KeyD'];
const manual=()=>{if(G.auto){G.auto=false;if($('t_auto'))$('t_auto').checked=false;if(player){player.vx=player.vy=0;player.chHold=0}}};
addEventListener('keydown',e=>{if($('share').open)return;Snd.init();if(G.mode!=='battle'||e.ctrlKey||e.metaKey||e.altKey||/^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)&&e.target.type!=='checkbox')return;
 const btn=e.target.tagName==='BUTTON'||e.target.type==='checkbox';if(e.code==='Space'&&btn)return;
 if(MOVE.includes(e.code)||e.code==='Space')e.preventDefault();if(MOVE.includes(e.code)||e.code==='KeyZ')manual();if(MS.on&&!e.repeat&&!btn){if(e.code==='KeyP'||e.code==='Escape'){msPause();return}if((e.code==='Space'||e.code==='Enter')&&msKey())return;if(MS.state==='title'&&(e.code==='ArrowLeft'||e.code==='ArrowRight')){msPick(MS.n+(e.code==='ArrowLeft'?-1:1));return}if(MS.state==='title'&&(e.code==='ArrowUp'||e.code==='ArrowDown')){setDiff(MS.diff+(e.code==='ArrowUp'?-1:1));return}}keys.add(e.code);if(e.repeat)return;({KeyX:bomb,KeyC:podToggle,KeyF:podFlip,KeyV:doRoll})[e.code]?.()});
addEventListener('keyup',e=>keys.delete(e.code));addEventListener('blur',()=>{keys.clear();msPause(true);drag.on=false});addEventListener('pointerdown',()=>Snd.init());
const toWorld=e=>{const r=cv.getBoundingClientRect(),u=(e.clientX-r.left)/r.width,v=(e.clientY-r.top)/r.height;return G.vert?[(1-v)*L,u*S]:[u*L,v*S]};
let grab=null;cv.onpointerdown=e=>{Snd.init();if(MS.pause){msPause(false);return}if(msPress(e)||msKey())return;if(G.mode!=='battle'||!player)return;cv.setPointerCapture(e.pointerId);manual();const [x,y]=toWorld(e);grab=[player.x-x,player.y-y];drag.on=true;drag.x=player.x;drag.y=player.y};
cv.onpointermove=e=>{if(!drag.on)return;const [x,y]=toWorld(e);drag.x=clamp(x+grab[0],48,L-70);drag.y=clamp(y+grab[1],20,S-20)};cv.onpointerup=cv.onpointercancel=()=>drag.on=false;

/* ---------- 반복 ---------- */
/* 느린 컴퓨터: 28fps 아래가 3초쯤 이어지면 그림 해상도만 낮춘다. 규칙과 속도는 그대로다 */
let lowQ=1,slowFor=0;
const easeLoad=raw=>{slowFor=raw>=.25?slowFor:raw>.036?slowFor+raw:Math.max(0,slowFor-raw*2);if(slowFor>3&&lowQ>.5){lowQ=lowQ>.7?.7:.5;slowFor=0;resize()}};
function resize(){const k=Math.max(.6,Math.min(2,Math.max(1,cv.clientWidth*devicePixelRatio/(G.vert?SH:LW)||1))*lowQ);const w=Math.round((G.vert?SH:LW)*k),h=Math.round((G.vert?LW:SH)*k);if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}}
addEventListener('resize',resize);
let prev=performance.now(),fps=60,sT=0;
function frame(now){const raw=Math.min(.25,(now-prev)/1000);prev=now;fps+=(1/Math.max(.001,raw)-fps)*.05;let dt=Math.min(.04,raw)*G.speed;if(stepOnce){dt=1/60;stepOnce=false}
 liveTick(raw,dt>0&&!MS.pause);if(dt>0&&!MS.pause)for(let n=dt>.02?2:1,i=0;i<n;i++)tick(dt/n);render();if(dt>0&&!MS.pause)easeLoad(raw);warmTick();if((sT+=raw)>.3){sT=0;$('stat').textContent=`${Math.round(fps)}fps · 총알 ${bullets.length}`}requestAnimationFrame(frame)}
markPreset();panel();sync();requestAnimationFrame(frame);
sprLoad().then(mixBake).then(cast).then(()=>WARM.on=true);
