'use strict';
/* ---------- 조작: 동작 ↔ 키보드·게임패드 ----------
   게임은 키가 아니라 동작(fire, bomb …)만 본다. 어떤 키가 어떤 동작인지는 BIND에 있고 "키 설정" 창에서 바꾼다 */
const ACTS=[['up','위로'],['down','아래로'],['left','왼쪽으로'],['right','오른쪽으로'],['fire','발사'],['charge','차지포 (모았다 떼기)'],['bomb','폭탄'],['roll','대쉬'],['podD','포드 거리'],['podF','포드 앞뒤 바꾸기'],['focus','정밀 이동 (느리게)'],['pause','일시정지']],DIRS=['up','down','left','right'];
const BIND0={kb:{up:['ArrowUp','KeyW'],down:['ArrowDown','KeyS'],left:['ArrowLeft','KeyA'],right:['ArrowRight','KeyD'],fire:['Space',null],charge:['KeyZ',null],bomb:['KeyX',null],roll:['KeyV',null],podD:['KeyC',null],podF:['KeyF',null],focus:['ShiftLeft','ShiftRight'],pause:['KeyP',null]},
 pad:{fire:[0],charge:[2],bomb:[1],roll:[3],podD:[4],podF:[5],focus:[7],pause:[9]},dz:.18,rumble:true};
const BINDKEY='solnoir_keys_v1',bindCopy=o=>JSON.parse(JSON.stringify(o)),BIND=bindCopy(BIND0);
try{const o=JSON.parse(localStorage.getItem(BINDKEY)||'{}');for(const d of ['kb','pad'])for(const a in BIND0[d]){const v=o[d]?.[a];if(Array.isArray(v))BIND[d][a]=BIND0[d][a].map((_,i)=>typeof v[i]===(d==='kb'?'string':'number')?v[i]:null)}if(o.dz>=.05&&o.dz<=.5)BIND.dz=o.dz;if(typeof o.rumble==='boolean')BIND.rumble=o.rumble}catch{}
const bindSave=()=>{try{localStorage.setItem(BINDKEY,JSON.stringify(BIND))}catch{}};
/* 키를 바꾼다. 다른 동작이 쓰던 키면 서로 바꾼다. 바뀐 상대 동작을 돌려준다 */
function bindSet(d,a,i,c){const B=BIND[d],old=B[a][i];if(old===c)return null;let hit=null;if(c!==null)for(const q in B)B[q].forEach((v,j)=>{if(v===c){B[q][j]=old;if(q!==a)hit=q}});B[a][i]=c;bindSave();return hit}
const actOf=(d,c)=>Object.keys(BIND[d]).find(a=>BIND[d][a].includes(c));

/* ---------- 게임패드 ---------- */
const PAD={i:-1,id:'',std:true,btn:[],vx:0,vy:0,on:false,cap:null,nav:'',rep:0,back:0};let DEV='kb';
const held=a=>BIND.kb[a].some(c=>c&&keys.has(c))||PAD.on&&(BIND.pad[a]||[]).some(b=>b!==null&&PAD.btn[b]);
const dialogOpen=()=>!!document.querySelector('dialog[open]');
function setDev(d){if(DEV===d)return;DEV=d;if(typeof hintLine==='function')hintLine()}
/* 표준 배열이 아닌 패드는 십자키가 축 하나에 들어 있다 */
const padHat=v=>{if(v===undefined||v>1.05||v<-1.05)return [0,0];const k=Math.round((v+1)*3.5);return [[0,-1],[1,-1],[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1]][k]||[0,0]};
function padPoll(raw){
 if(document.readyState==='loading')return;// 스크립트를 다 읽기 전
 let all=[];try{all=[...(navigator.getGamepads?.()||[])].filter(g=>g&&g.connected!==false)}catch{}
 const down=g=>g.buttons.map(b=>b.pressed||b.value>.4);let g=all.find(q=>q.index===PAD.i&&q.id===PAD.id);
 if(!g||!down(g).some(Boolean))g=all.find(q=>q!==g&&down(q).some(Boolean))||g||all[0];
 if(!g){if(PAD.i>=0){Object.assign(PAD,{i:-1,id:'',btn:[],vx:0,vy:0,on:false,nav:'',back:0});if(DEV==='pad'&&typeof toast==='function'){if(MS.state==='play'&&!MS.pause)msPause(true);toast('게임패드 연결이 끊겼습니다')}setDev('kb');padUi()}return}
 const now=down(g),std=g.mapping==='standard';
 if(g.index!==PAD.i||g.id!==PAD.id){Object.assign(PAD,{i:g.index,id:g.id,std,btn:now,nav:'',back:0});toast('게임패드 연결됨');setDev('pad');Snd.init();setTimeout(()=>{if(!Snd.out())toast('소리가 안 나면 화면을 한 번 눌러 주세요')},900);padUi()}
 // 다른 창을 보고 있을 때는 눌린 것으로 치지 않는다
 const live=document.hasFocus(),hit=live?now.map((v,i)=>v&&!PAD.btn[i]):[];PAD.btn=live?now:[];
 let x=g.axes[0]||0,y=g.axes[1]||0;const m=Math.hypot(x,y),dz=BIND.dz,k=m<dz?0:Math.min(1,(m-dz)/(.92-dz))/m;x*=k;y*=k;
 const h=std?[0,0]:padHat(g.axes[9]),B=PAD.btn,dx=(std?(B[15]?1:0)-(B[14]?1:0):0)+h[0],dy=(std?(B[13]?1:0)-(B[12]?1:0):0)+h[1];if(dx||dy){x=dx;y=dy}
 if(!live)x=y=0;PAD.vx=x;PAD.vy=y;const any=hit.some(Boolean)||Math.hypot(x,y)>.5;if(any)setDev('pad');
 if(dialogOpen()){PAD.on=false;if(PAD.cap){const b=hit.findIndex((v,i)=>v&&!(std&&i>=12&&i<=16));if(b>=0)PAD.cap(b)}padUi();return}
 if(G.mode!=='battle'){PAD.on=false;return}PAD.on=true;if(!any&&!B.some(Boolean)){PAD.nav='';PAD.back=0;return}
 if(hit.some(Boolean))Snd.init();if(Math.hypot(x,y)>0||held('charge'))manual();
 const ok=hit[0]||hit[9]||BIND.pad.fire.some(b=>hit[b]),pa=BIND.pad.pause.some(b=>hit[b]);
 if(!MS.on){if(hit[9]){document.querySelector('#mode [data-v=play]').click();return}}
 else if(MS.pause){if(ok||pa){msPause(false);return}PAD.back=B[1]?PAD.back+raw:0;if(PAD.back>.8){PAD.back=0;msPause(false);msTitle();sync()}return}
 else if(MS.state==='play'){if(pa){msPause(true);return}}
 else{if(ok){msKey();return}
  if(MS.state==='title'){const n=Math.abs(x)>.5&&Math.abs(x)>=Math.abs(y)?(x>0?'right':'left'):Math.abs(y)>.5?(y>0?'down':'up'):'';
   if(n!==PAD.nav){PAD.nav=n;PAD.rep=.42;if(n)menuMove(n)}else if(n&&(PAD.rep-=raw)<=0){PAD.rep=.17;menuMove(n)}}return}
 for(const a of ['bomb','podD','podF','roll'])if(BIND.pad[a].some(b=>b!==null&&hit[b]))actDo(a)}
/* 시작 화면의 스테이지·난이도 고르기 */
function menuMove(n){if(n==='left'||n==='right')msPick(MS.n+(n==='left'?-1:1));else setDiff(MS.diff+(n==='up'?-1:1))}
const actDo=a=>{if(MS.on&&MS.pause)return;({bomb,podD:podToggle,podF:podFlip,roll:doRoll})[a]?.()};
function buzz(ms,big,small){if(!BIND.rumble||DEV!=='pad')return;try{navigator.getGamepads()[PAD.i]?.vibrationActuator?.playEffect?.('dual-rumble',{duration:ms,strongMagnitude:big,weakMagnitude:small})?.catch?.(()=>{})}catch{}}

/* ---------- 이름 ---------- */
const KNAME={Space:'스페이스',Enter:'Enter',NumpadEnter:'숫자판 Enter',ShiftLeft:'왼쪽 Shift',ShiftRight:'오른쪽 Shift',ArrowUp:'↑',ArrowDown:'↓',ArrowLeft:'←',ArrowRight:'→',Backquote:'`',Minus:'-',Equal:'=',BracketLeft:'[',BracketRight:']',Backslash:'\\',Semicolon:';',Quote:"'",Comma:',',Period:'.',Slash:'/',Backspace:'Backspace',CapsLock:'Caps Lock',NumpadAdd:'숫자판 +',NumpadSubtract:'숫자판 -',NumpadMultiply:'숫자판 *',NumpadDivide:'숫자판 /',NumpadDecimal:'숫자판 .'};
const keyName=c=>c==null?'없음':KNAME[c]||c.replace(/^Key|^Digit/,'').replace(/^Numpad/,'숫자판 ');
const PNAME={x:['A','B','X','Y','LB','RB','LT','RT','BACK','START','L3','R3','↑','↓','←','→','홈'],p:['✕','○','□','△','L1','R1','L2','R2','CREATE','OPTIONS','L3','R3','↑','↓','←','→','PS'],n:['B','A','Y','X','L','R','ZL','ZR','−','+','L3','R3','↑','↓','←','→','홈']};
const padKind=()=>/054c|playstation|dualsense|dualshock|^wireless controller/i.test(PAD.id)?'p':/057e|nintendo|joy-con|switch/i.test(PAD.id)?'n':'x';
const btnName=b=>b==null?'없음':PAD.std&&PNAME[padKind()][b]||(b+1)+'번 버튼';
/* 안내 문구에 쓰는 이름. 마지막에 만진 쪽(키보드나 패드)을 따른다 */
const kn=a=>DEV==='pad'&&BIND.pad[a]?btnName(BIND.pad[a][0]):keyName(BIND.kb[a].find(Boolean)).replace(/^(왼쪽|오른쪽) Shift/,'Shift');
const okN=()=>DEV==='pad'?btnName(0):'스페이스',mvN=()=>DEV==='pad'?'스틱':DIRS.every(a=>BIND.kb[a].some(c=>c?.startsWith('Arrow')))?'방향키':DIRS.map(a=>keyName(BIND.kb[a].find(Boolean))).join('');
