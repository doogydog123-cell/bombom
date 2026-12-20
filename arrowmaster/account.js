import {installHome,waitIdle} from '../bombom-home.js?v=1';
import {sharedName,claimName,validName} from '../shared-nickname.js?v=1';
import {initializeApp} from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js';
import {getAuth,setPersistence,browserLocalPersistence,onAuthStateChanged} from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js';
import {getFirestore,doc,getDocFromServer,getDocsFromServer,collection,query,orderBy,limit,runTransaction,serverTimestamp} from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js';
const config={apiKey:"AIzaSyCZt_8RUuoGWoZ0oB7wXxGAZIb5M5N_aKw",authDomain:"bombom-games.firebaseapp.com",projectId:"bombom-games",storageBucket:"bombom-games.firebasestorage.app",messagingSenderId:"906260317001",appId:"1:906260317001:web:e289435785ec4ec0c55098"};
const app=initializeApp(config),auth=getAuth(app),db=getFirestore(app);
const gate=document.getElementById('bbGate'), status=document.getElementById('bbStatus'), msg=document.getElementById('bbMessage');
let uid='',nickname='',revision=0,queued=null,lastPayload='',busy=false,ready=false,blocked=false,rankPending=true,worldRankPending=true,worldRankNext=0,lastWorldRankKey=null,conflict=false,inFlight=null,lastRankKey=null,committedPayload=null,homeLeaving=false;
const saveRef=()=>doc(db,'users',uid,'saves','arrowmaster'),rankRef=()=>doc(db,'arrowMasterRankings',uid),worldRankRef=()=>doc(db,'arrowMasterWorldRankings',uid);
let resetting=false;
function account(){if(!uid||auth.currentUser?.uid!==uid)throw Error('계정 연결 해제');}
function parse(payload){if(typeof payload!=='string'||payload.length>150000)throw Error('저장 크기 오류');const s=JSON.parse(payload);if(!Number.isInteger(s.stage)||s.stage<1||s.stage>13||!Number.isInteger(s.target)||s.target<1||s.target>s.stage||!Array.isArray(s.levels)||s.levels.length!==13||!s.levels.every((x,i)=>Number.isInteger(x)&&x>=1&&x<=[10,10,10,10,4,7,3,4,4,2,10,5,2][i])||!Array.isArray(s.up)||s.up.length!==6||!s.up.every(x=>Number.isSafeInteger(x)&&x>=1)||!Number.isFinite(s.gold)||s.gold<0||!Number.isFinite(s.gem)||s.gem<0||!Array.isArray(s.counts)||s.counts.length!==13||!Array.isArray(s.bonus)||s.bonus.length!==13)throw Error('저장 데이터 오류');return s;}
function metric(payload){const s=parse(payload),stage=s.stage,level=s.levels[stage-1],cleared=stage===13&&s.clearEarth===true;return {stage,level,cleared,rankKey:stage*1000+(cleared?100:0)+level};}
const WORLD_LEVELS=[
 null,
 [10,10,10,10,4,7,3,4,4,2,10,5,2],
 [5,7,6,5,5,5,4,4,4,4,4,3,3],
 [5,6,5,5,5,4,4,4,4,4,3,3,3],
 [4,5,5,5,4,4,4,4,4,3,3,3,3],
 [5,5,5,4,4,4,4,3,3,3,3,3,3]
];
function worldRecordValid(v,world){let max=WORLD_LEVELS[world];return !!(max&&v&&Number.isInteger(v.stage)&&v.stage>=1&&v.stage<=13&&Number.isInteger(v.target)&&v.target>=1&&v.target<=v.stage&&Array.isArray(v.levels)&&v.levels.length===13&&v.levels.every((x,i)=>Number.isInteger(x)&&x>=1&&x<=max[i])&&Array.isArray(v.up)&&v.up.length===6&&v.up.every(x=>Number.isSafeInteger(x)&&x>=1)&&Number.isFinite(v.gold)&&v.gold>=0&&Number.isFinite(v.gem)&&v.gem>=0&&Array.isArray(v.counts)&&v.counts.length===13&&v.counts.every(x=>Number.isFinite(x)&&x>=0)&&Array.isArray(v.bonus)&&v.bonus.length===13&&v.bonus.every(x=>Number.isFinite(x)&&x>=0))}
function worldMetric(payload){const root=parse(payload);let world=1,s=root;for(let n=2;n<=5;n++){let v=root.worlds?.[String(n)];if(s.stage!==13||s.clearEarth!==true||!worldRecordValid(v,n))break;world=n;s=v;}const stage=s.stage,level=s.levels[stage-1],cleared=stage===13&&s.clearEarth===true;return {world,stage,level,cleared,rankKey:world*100000+stage*1000+(cleared?100:0)+level};}
function worldSaveMetric(m){return {world:m.world,worldStage:m.stage,worldLevel:m.level,worldCleared:m.cleared,worldRankKey:m.rankKey,completedWorlds:m.world-1+(m.cleared?1:0)}}
function label(t){status.textContent=t;}
// The game may publish snapshots frequently; only keep them in RAM.
const AUTO_SAVE_MS=600000;
const EXIT_NOTICE='창 닫기·새로고침·강제 종료 시 추가 저장되지 않습니다. 홈 또는 수동 저장을 이용하세요.';
function save(payload){if(!ready||blocked||resetting)return false;account();parse(payload);if(payload===lastPayload)return true;lastPayload=payload;queued=payload===committedPayload?null:payload;if(!busy)label(queued?'☁ 저장 대기 · 10분 자동 저장':'☁ 계정 저장 완료');return true;}
async function syncRank(m){await runTransaction(db,async tx=>{account();const saved=await tx.get(saveRef());const old=await tx.get(rankRef());if(saved.data()?.revision!==revision||metric(saved.data().payload).rankKey!==m.rankKey)throw Error('SAVE_CONFLICT');if(!old.exists()||old.data().rankKey!==m.rankKey){tx.set(rankRef(),{...m,nickname,updatedAt:serverTimestamp()});}});}
async function syncWorldRank(m){await runTransaction(db,async tx=>{account();const saved=await tx.get(saveRef());const old=await tx.get(worldRankRef());if(saved.data()?.revision!==revision||worldMetric(saved.data().payload).rankKey!==m.rankKey)throw Error('SAVE_CONFLICT');if(!old.exists()||old.data().rankKey!==m.rankKey){tx.set(worldRankRef(),{...m,nickname,updatedAt:serverTimestamp()});}});}
// Only checkpoint() may request a normal progress write. No unload or reconnect flush.
async function flush(payload){
 if(!ready||blocked||busy||resetting||!navigator.onLine)throw Error('계정 저장 연결을 확인하세요.');
 busy=true;label('☁ 저장 중…');
 try{
  account();
  if(payload!==committedPayload||inFlight){
   const m=metric(payload),wm=worldMetric(payload),base=revision,previous=inFlight;
   inFlight={base,payload};
   const n=await runTransaction(db,async tx=>{
    account();const old=await tx.get(saveRef()),data=old.data(),remoteRev=data?.revision||0;
    if(remoteRev!==base){
     // Reconcile an earlier transaction whose acknowledgement may have been lost.
     if(remoteRev!==base+1||!previous||previous.base!==base||data?.payload!==previous.payload)throw Error('SAVE_CONFLICT');
    }
    if(data?.payload===payload)return remoteRev;
    tx.set(saveRef(),{payload,revision:remoteRev+1,...m,...worldSaveMetric(wm),updatedAt:serverTimestamp()});return remoteRev+1;
   });
   revision=n;inFlight=null;committedPayload=payload;queued=lastPayload===payload?null:lastPayload;
   rankPending=rankPending||lastRankKey===null||m.rankKey!==lastRankKey;
   worldRankPending=worldRankPending||lastWorldRankKey===null||wm.rankKey!==lastWorldRankKey;
  }
  // Ranking must use the acknowledged snapshot, never live unsaved progress.
  if(rankPending&&committedPayload){try{const m=metric(committedPayload);await syncRank(m);lastRankKey=m.rankKey;rankPending=false;}catch(e){label('☁ 저장 완료 · 랭킹 연결 대기');}}
  if(worldRankPending&&committedPayload&&Date.now()>=worldRankNext){try{const m=worldMetric(committedPayload);await syncWorldRank(m);lastWorldRankKey=m.rankKey;worldRankPending=false;worldRankNext=0;}catch(e){worldRankNext=Date.now()+60000;}}
  label(queued?'☁ 저장 완료 · 새 변경사항 대기':rankPending||worldRankPending?'☁ 저장 완료 · 랭킹 연결 대기':'☁ 저장 완료 '+new Date().toLocaleTimeString('ko-KR'));
 }catch(e){if(e.message==='SAVE_CONFLICT'){blocked=true;conflict=true;gate.hidden=false;document.getElementById('game').inert=true;msg.textContent='다른 기기에서 저장이 변경됐습니다. 최신 계정 기록을 불러오려면 새로고침하세요.';}else label('⚠ 저장 실패 · 수동 저장 또는 다음 자동 저장 시도');console.warn(e);throw e;}finally{busy=false;}
}
let checkpointTail=Promise.resolve();
function checkpoint(){const result=checkpointTail.then(captureCheckpoint);checkpointTail=result.catch(()=>{});return result;}
async function captureCheckpoint(){
 await waitIdle(()=>busy);
 if(!ready||blocked||resetting||!navigator.onLine)throw Error('계정 저장을 확인하지 못했습니다. 네트워크 또는 저장 충돌 상태를 확인해 주세요.');
 account();if(typeof window.arrowSaveNow!=='function'||await window.arrowSaveNow()===false)throw Error('게임 저장 데이터를 가져오지 못했습니다.');
 const payload=lastPayload;if(!payload)throw Error('게임 저장 데이터가 없습니다.');
 await flush(payload);
 if(committedPayload!==payload||blocked)throw Error('계정 저장을 확인하지 못했습니다.');
 return true;
}
let manualBusy=false;
async function manualSave(){if(manualBusy)return false;manualBusy=true;try{await checkpoint();return true;}catch(e){alert('저장 실패: '+e.message);return false;}finally{manualBusy=false;}}
function installSaveControls(){
 const button=document.createElement('button');button.type='button';button.id='bbManualSave';button.textContent='💾 수동 저장';button.title=EXIT_NOTICE;
 button.onclick=async()=>{button.disabled=true;try{await manualSave();}finally{button.disabled=false;}};
 status.insertAdjacentElement('afterend',button);status.title='10분 자동 저장 · 클릭하면 수동 저장 · '+EXIT_NOTICE;status.onclick=()=>void manualSave();
 const notice=document.createElement('small');notice.id='bbSaveNotice';notice.textContent='자동 저장 10분 · 종료/새로고침 시 저장 안 됨';notice.title=EXIT_NOTICE;button.insertAdjacentElement('afterend',notice);
 window.addEventListener('beforeunload',e=>{if(!ready||homeLeaving||(blocked&&!conflict)||resetting)return;e.preventDefault();e.returnValue='';});
 setInterval(()=>{if(!ready||blocked||resetting||busy||document.hidden||!navigator.onLine)return;void checkpoint().catch(e=>{label('⚠ 자동 저장 실패 · 수동 저장을 이용하세요');console.warn(e);});},AUTO_SAVE_MS);
}
// Reset only this game's cloud progress; never delete the shared account or nickname.
async function resetProgress(payload){
 if(!ready||blocked||resetting)throw Error('계정 연결 상태를 확인한 뒤 다시 시도하세요.');
 account();const root=parse(payload),m=metric(payload),wm=worldMetric(payload);
 if(m.rankKey!==1001||wm.rankKey!==101001||root.activeWorld!==1||Object.keys(root.worlds||{}).length||root.gold!==0||root.gem!==0||root.up.some(x=>x!==1)||root.counts.some(x=>x!==0))throw Error('초기 데이터 오류');
 resetting=true;label('☁ 계정 초기화 중');
 let committed=false;
 try{
  while(busy)await new Promise(resolve=>setTimeout(resolve,100));
  if(blocked)throw Error('SAVE_CONFLICT');
  account();const base=revision;
  revision=await runTransaction(db,async tx=>{
   account();const old=await tx.get(saveRef());
   if((old.data()?.revision||0)!==base)throw Error('SAVE_CONFLICT');
   tx.set(saveRef(),{payload,revision:base+1,...m,...worldSaveMetric(wm),updatedAt:serverTimestamp()});
   tx.set(rankRef(),{...m,nickname,updatedAt:serverTimestamp()});
   tx.set(worldRankRef(),{...wm,nickname,updatedAt:serverTimestamp()});
   return base+1;
  });
  committed=true;blocked=true;queued=null;inFlight=null;lastPayload=payload;committedPayload=payload;
  return {rankPending:false};
 }catch(e){
  if(e.message==='SAVE_CONFLICT'){blocked=true;conflict=true;gate.hidden=false;document.getElementById('game').inert=true;msg.textContent='다른 기기에서 저장이 변경됐습니다. 최신 계정 기록을 불러오려면 새로고침하세요.';}
  label('⚠ 초기화 실패 · 기존 기록 유지');
  throw Error(e.message==='SAVE_CONFLICT'?'다른 기기에서 저장이 변경되었습니다. 새로고침하세요.':'초기화 저장 실패: '+(e.code||e.message));
 }finally{if(!committed)resetting=false;}
}

async function chooseName(){let n=await sharedName(db,uid);if(validName(n))return n;return new Promise(resolve=>{let d=document.createElement('dialog');d.className='bbDialog';d.innerHTML='<form><h2>공통 닉네임 설정</h2><p>한글·영문·숫자 1~8자. 한 번 정하면 변경할 수 없습니다.</p><input required maxlength="8" pattern="[가-힣A-Za-z0-9]{1,8}" autocomplete="off" aria-label="닉네임"><button>확정</button></form>';document.body.append(d);d.showModal();d.addEventListener('cancel',e=>e.preventDefault());d.querySelector('form').onsubmit=e=>{e.preventDefault();const v=d.querySelector('input').value.trim();if(!validName(v)||!confirm(v+' 닉네임으로 확정할까요? 변경할 수 없습니다.'))return;d.close();d.remove();resolve(v);};});}
let rankOpen=false;
function mergeRanks(legacy,combined){
 const entries=new Map();
 const add=(x,global)=>{const p=x.data(),world=global?p.world:1,stage=p.stage,level=p.level,cleared=p.cleared===true;if(typeof p.nickname!=='string'||!Number.isInteger(world)||world<1||world>5||!Number.isInteger(stage)||stage<1||stage>13||!Number.isInteger(level)||level<1||level>WORLD_LEVELS[world][stage-1])return;const rankKey=world*100000+stage*1000+(cleared&&stage===13?100:0)+level;const row={id:x.id,nickname:p.nickname,world,stage,level,cleared,rankKey};if(!entries.has(x.id)||entries.get(x.id).rankKey<rankKey)entries.set(x.id,row)};
 for(const x of legacy)add(x,false);for(const x of combined)add(x,true);return [...entries.values()].sort((a,b)=>b.rankKey-a.rankKey||a.nickname.localeCompare(b.nickname)).slice(0,100)
}
async function openRank(){
 if(rankOpen||!ready)return;rankOpen=true;const d=document.createElement('dialog');d.className='bbDialog';d.innerHTML='<h2>🏆 신궁 키우기 랭킹</h2><p data-scope>최고 월드 → 과녁 단계 → 최종 승급 → 강화 레벨</p><p data-msg>불러오는 중…</p><div data-rows></div><button data-close>닫기</button>';document.body.append(d);d.onclose=()=>{rankOpen=false;d.remove();};d.querySelector('[data-close]').onclick=()=>{if(d.open&&typeof d.close==='function')d.close();else{rankOpen=false;d.remove();}};try{d.showModal();}catch(e){rankOpen=false;d.remove();console.warn('랭킹 팝업 표시 오류',e);alert('랭킹 창을 열 수 없습니다. 새로고침 후 다시 시도해 주세요.');return;}
 const info=d.querySelector('[data-msg]'),rows=d.querySelector('[data-rows]'),scope=d.querySelector('[data-scope]');
 try{const [old,all]=await Promise.allSettled([getDocsFromServer(query(collection(db,'arrowMasterRankings'),orderBy('rankKey','desc'),limit(100))),getDocsFromServer(query(collection(db,'arrowMasterWorldRankings'),orderBy('rankKey','desc'),limit(100)))]);
 if(old.status==='rejected'&&all.status==='rejected')throw old.reason;
 const global=all.status==='fulfilled',items=mergeRanks(old.status==='fulfilled'?old.value.docs:[],global?all.value.docs:[]);
 scope.textContent=global?'통합 랭킹 · 최고 월드 → 과녁 단계 → 최종 승급 → 강화 레벨':'1월드 랭킹 · 통합 랭킹 규칙 적용 대기';
 let last=-1,pos=0,my=0;
 for(let i=0;i<items.length;i++){const p=items[i];if(p.rankKey!==last){pos=i+1;last=p.rankKey;}const row=document.createElement('div');row.className='bbRankRow'+(p.id===uid?' bbMine':'');row.textContent=pos+'위 · '+p.nickname+' · '+p.world+'월드 '+p.stage+'단계 +'+p.level+(p.world===5&&p.cleared?' · 전체 정복':p.cleared?' · 월드 완료':'');rows.append(row);if(p.id===uid)my=pos;}
 info.textContent='내 닉네임: '+nickname+' · '+(my?my+'위':'TOP 100 밖 또는 미등록')+(!items.length?' · 등록된 기록 없음':'')+(global&&worldRankPending?' · 내 통합 기록 동기화 대기':'');
 }catch(e){info.textContent='랭킹 연결 대기 · Firestore 규칙 확인 ('+(e.code||e.message)+')';}
}
try{await setPersistence(auth,browserLocalPersistence);let first=true;onAuthStateChanged(auth,async u=>{if(!first){if(!u||u.uid!==uid){blocked=true;location.replace('../');}return;}first=false;if(!u){location.replace('../');return;}uid=u.uid;try{const snap=await getDocFromServer(saveRef());let data=snap.data();revision=data?.revision||0;let payload=data?.payload||null;if(payload)parse(payload);// Legacy pending cache is deliberately left untouched and never restored automatically.
committedPayload=payload;lastPayload=payload||'';nickname=await claimName(db,uid,await chooseName());account();window.arrowAccount={initial:payload,save,saveNow:manualSave,openRank,nickname,resetProgress};ready=true;const old=document.querySelector('script[type="application/x-bombom-game"]'),script=document.createElement('script');script.textContent=old.textContent;old.replaceWith(script);if(!window.arrowGameStarted)throw Error('게임 시작 오류');gate.hidden=true;document.getElementById('game').inert=false;document.getElementById('bbRank').onclick=openRank;label('☁ '+nickname+' · 연결 완료 · 자동 저장 10분');installSaveControls();}catch(e){ready=false;msg.textContent='계정 연결 실패: '+(e.code||e.message);}},e=>msg.textContent=e.message);}catch(e){msg.textContent=e.message;}

installHome({ready:()=>ready&&!blocked&&!resetting,save:async()=>{await checkpoint();homeLeaving=true;setTimeout(()=>{homeLeaving=false;},5000);}});
