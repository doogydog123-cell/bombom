import {installHome} from '../bombom-home.js?v=1';
// Aura-only checkpoint cloud bridge. Shared cloud-game.js is unchanged.
const game=document.documentElement.dataset.bombomGame;
if(game!=='aura')throw Error('Aura-only cloud bridge');
const keys=['aura_knights_v076','aura_knights_survival082','aura_knights_backups084'];
const cloudKeys=keys.filter(k=>k!=='aura_knights_backups084');
const gate=document.createElement('div');gate.style.cssText='position:fixed;inset:0;z-index:2147483647;background:#10151e;color:white;display:grid;place-items:center;text-align:center;font:16px system-ui;padding:20px';gate.innerHTML='<div style="max-width:400px"><h2>BOMBOM GAMES</h2><p id="bbMessage">계정 저장 확인 중…</p><a href="../" style="color:#e7bf76">메인 페이지로 돌아가기</a><p><button id="bbRetry" hidden>다시 시도</button></p></div>';document.body.append(gate);
const msg=gate.querySelector('#bbMessage');gate.querySelector('#bbRetry').onclick=()=>location.reload();
const original=[...document.body.children].filter(x=>x!==gate&&x.tagName!=='SCRIPT');original.forEach(x=>x.inert=true);
const status=document.createElement('button');status.style.cssText='position:fixed;right:6px;bottom:6px;z-index:999999;background:#182235ee;color:white;border:1px solid #64748b;border-radius:7px;padding:6px;font:11px system-ui;cursor:pointer';status.textContent='클라우드 연결';status.title='10분마다 서버 자동 저장 · 클릭하면 수동 저장';
const config={apiKey:"AIzaSyCZt_8RUuoGWoZ0oB7wXxGAZIb5M5N_aKw",authDomain:"bombom-games.firebaseapp.com",projectId:"bombom-games",storageBucket:"bombom-games.firebasestorage.app",messagingSenderId:"906260317001",appId:"1:906260317001:web:e289435785ec4ec0c55098"};
// All save callers share one in-flight transaction. The home button drains the
// latest snapshot, not merely a newer revision. No other game is affected.
let activeFlush=null,checkpoint=null,manualSave=null,manualActive=false;
const AUTO_MS=10*60*1000;
let lastAttempt=0,backupError='',lastSaved=0,quotaDay='',homeBypassUntil=0;
const pacificDay=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'America/Los_Angeles',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
function quotaBlocked(){return quotaDay===pacificDay();}
function rememberQuota(e){if(String(e?.code||'').split('/').pop()==='resource-exhausted'){quotaDay=pacificDay();try{set.call(storage,localKey('quotaDay'),quotaDay)}catch(_){} }}
function updateStatus(){if(!started||running)return;status.textContent=conflict?'⚠ 저장 충돌':backupError?'⚠ 기기 백업 실패':dirty?(quotaBlocked()?'⚠ 서버 한도 초과 · 기기 백업':!navigator.onLine?'☁ 오프라인 · 기기 백업':'💾 저장하기 · 미동기화'):lastSaved?'💾 저장 완료 '+new Date(lastSaved).toLocaleTimeString('ko-KR'):'💾 저장하기 · 동기화 완료';}
let auth,db,f,uid,revision=0,count=0,dirty=false,locked=false,running=false,started=false,conflict=false,seq=0,ack='',lastError='';
const memory=new Map(),storage=window.localStorage,P=Storage.prototype,get=P.getItem,set=P.setItem,remove=P.removeItem;
const chunk=384*1024,limit=6*1024*1024;
const ref=id=>f.doc(db,'users',uid,'saves',id),id=game+'-profile-v1';
const localKey=k=>'bb:'+uid+':'+game+':'+k;
function assertAccount(){if(!uid||auth.currentUser?.uid!==uid||locked)throw Error('계정 연결이 해제되었습니다.')}
function snapshot(){return JSON.stringify(Object.fromEntries(cloudKeys.map(k=>[k,memory.get(k)??null])))}
function pending(){try{set.call(storage,localKey('pending'),JSON.stringify({revision,data:snapshot(),inFlight:checkpoint&&checkpoint.data!==snapshot()?checkpoint:null}));backupError='';return true;}catch(e){backupError='브라우저 백업 공간 부족';console.warn('Aura local backup',e);return false;}}
function clearPending(){try{remove.call(storage,localKey('pending'));backupError='';}catch(e){console.warn('Aura local cleanup',e);}}
function mark(){seq++;dirty=snapshot()!==ack;if(dirty||running||(checkpoint&&lastError))pending();else clearPending();updateStatus();}
function install(){
 P.getItem=function(k){k=String(k);if(this===storage&&keys.includes(k))return memory.get(k)??null;return get.call(this,k)};
 P.setItem=function(k,v){k=String(k);if(this===storage&&keys.includes(k)){assertAccount();v=String(v);if(memory.get(k)===v)return;memory.set(k,v);if(cloudKeys.includes(k))mark();else try{set.call(storage,localKey(k),v)}catch(_){}return;}return set.call(this,k,v)};
 P.removeItem=function(k){k=String(k);if(this===storage&&keys.includes(k)){assertAccount();memory.delete(k);if(cloudKeys.includes(k))mark();else try{remove.call(storage,localKey(k))}catch(_){}return;}return remove.call(this,k)};
}
function decode(raw){const o=JSON.parse(raw);if(!o||typeof o!=='object'||cloudKeys.some(k=>!(k in o)||(o[k]!==null&&typeof o[k]!=='string')))throw Error('저장 형식 오류');for(const k of cloudKeys)if(o[k]!==null)JSON.parse(o[k]);return o}
function apply(raw){const o=decode(raw);for(const k of cloudKeys){if(o[k]===null)memory.delete(k);else memory.set(k,o[k]);}}
async function restore(){const m=await f.getDocFromServer(ref(id));if(m.exists()){const d=m.data();if(!Number.isSafeInteger(d.revision)||d.revision<1||!Number.isInteger(d.chunks)||d.chunks<1||d.chunks>16)throw Error('저장 정보 오류');const parts=await Promise.all(Array.from({length:d.chunks},(_,i)=>f.getDocFromServer(ref(id+'-part-'+i))));const arrays=parts.map(p=>{const v=p.data();if(v?.revision!==d.revision||!v.bytes?.toUint8Array)throw Error('다른 기기에서 저장 중입니다. 다시 접속하세요.');return v.bytes.toUint8Array()});const n=arrays.reduce((a,b)=>a+b.length,0);if(n>limit)throw Error('저장 용량 초과');const b=new Uint8Array(n);let pos=0;for(const a of arrays){b.set(a,pos);pos+=a.length;}apply(new TextDecoder('utf-8',{fatal:true}).decode(b));revision=d.revision;count=d.chunks;}
 ack=snapshot();
 let p=null;try{p=JSON.parse(get.call(storage,localKey('pending'))||'null')}catch(_){}
 if(p){
  // A crash may occur after a commit but before the local pending revision is updated.
  // Only recover across revisions when the server exactly matches our in-flight data.
  if(p.data===ack){clearPending();}
  else if(p.revision===revision||(p.inFlight?.revision===revision&&p.inFlight?.data===ack)){apply(p.data);dirty=snapshot()!==ack;if(dirty)pending();}
  else{conflict=true;lastError='다른 기기 저장과 미전송 백업 충돌. 기존 백업을 보존합니다.';throw Error(lastError);}
 }
 else if(!m.exists()){const old=Object.fromEntries(cloudKeys.map(k=>[k,get.call(storage,k)]));if(Object.values(old).some(x=>x!==null)&&confirm('이 브라우저의 기존 '+game+' 저장 데이터를 현재 Google 계정으로 복사할까요? 기존 데이터는 유지됩니다.')){apply(JSON.stringify(old));dirty=true;pending();}}
 for(const k of keys.filter(k=>!cloudKeys.includes(k))){const v=get.call(storage,localKey(k));if(v!==null)memory.set(k,v);}
}
function flush(){
 if(activeFlush)return activeFlush;
 if(locked||conflict)return Promise.resolve(false);
 if(!dirty)return Promise.resolve(true);
 if(quotaBlocked()){lastError='resource-exhausted · 오늘 서버 할당량 초과 (태평양 시간 날짜 변경 후 재시도)';pending();updateStatus();return Promise.resolve(false);}
 if(!navigator.onLine){lastError='네트워크 오프라인';pending();status.textContent=backupError?'⚠ 오프라인 · 로컬 백업 실패':'☁ 오프라인 · 로컬 백업';return Promise.resolve(false);}
 running=true;lastAttempt=Date.now();
 const data=snapshot(),expected=revision,next=expected+1;
 checkpoint={revision:next,data};pending();status.textContent='☁ 저장 중…';
 let failure=null;
 activeFlush=(async()=>{
  try{
   assertAccount();const bytes=new TextEncoder().encode(data);if(bytes.length>limit)throw Error('클라우드 저장 6MB 초과');const n=Math.ceil(bytes.length/chunk);
   await f.runTransaction(db,async tx=>{assertAccount();const m=await tx.get(ref(id));if((m.exists()?m.data().revision:0)!==expected){conflict=true;throw Error('다른 기기에 최신 저장이 있습니다. 현재 백업 보존 중.');}for(let i=0;i<n;i++)tx.set(ref(id+'-part-'+i),{revision:next,bytes:f.Bytes.fromUint8Array(bytes.slice(i*chunk,(i+1)*chunk))});for(let i=n;i<count;i++)tx.delete(ref(id+'-part-'+i));tx.set(ref(id),{revision:next,chunks:n,updatedAt:f.serverTimestamp()});});
   revision=next;count=n;ack=data;checkpoint=null;dirty=snapshot()!==ack;
   if(dirty)pending();else clearPending();
   lastError='';lastSaved=Date.now();void publishAuraRank();return true;
  }catch(e){failure=e;rememberQuota(e);lastError=[e.code,e.message].filter(Boolean).join(' · ')||String(e);dirty=snapshot()!==ack;
   // Preserve pending even if the transaction outcome is uncertain.
   pending();status.textContent=conflict?'⚠ 다른 기기 저장 충돌':'⚠ 저장 실패 · 재시도';console.error('Aura checkpoint',e);return false;}
 })().finally(()=>{
  running=false;activeFlush=null;
  updateStatus();if(failure&&!quotaBlocked()&&!conflict&&!backupError)status.textContent='⚠ 서버 저장 실패 · 기기 백업';
 });
 return activeFlush;
}
function saveError(){return Error([lastError||'최신 계정 저장을 확인하지 못했습니다.',backupError,conflict?'다른 기기 저장 충돌':''].filter(Boolean).join(' / '));}
// Bounded wait: a timeout never reports success or discards the pending copy.
async function within(p,deadline){let timer;try{return await Promise.race([p,new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('서버 저장 확인 시간 초과. 게임을 유지하고 다시 시도해 주세요.')),Math.max(0,deadline-Date.now()));})]);}finally{clearTimeout(timer);}}
function saveLatest(){
 if(manualSave)return manualSave;
 manualActive=true;lastAttempt=Date.now();const deadline=Date.now()+20000;
 manualSave=(async()=>{
  try{
   assertAccount();if(conflict)throw saveError();
   if(activeFlush)await within(activeFlush,deadline);
   assertAccount();if(conflict)throw saveError();
   if(typeof window.save==='function'){try{if((await within(Promise.resolve(window.save()),deadline))===false)throw Error('기기 저장 실패');}catch(e){const err=Error('게임 기기 저장 실패: '+(e?.message||e));err.localSaveFailure=true;throw err;}}
   dirty=snapshot()!==ack;
   if(!dirty){if(checkpoint&&lastError)throw saveError();return;}
   if(!await within(flush(),deadline))throw saveError();
   // One checkpoint per trigger. Progress made during a transaction stays local.
   if(dirty&&!pending())throw Error('추가 진행 기기 백업 실패');
  }catch(e){if(dirty||running)pending();throw e;}
 })().finally(()=>{manualActive=false;manualSave=null;updateStatus();});
 return manualSave;
}
function autoTick(){if(!started||locked||conflict||manualActive||activeFlush||Date.now()-lastAttempt<AUTO_MS)return;lastAttempt=Date.now();if(!navigator.onLine||quotaBlocked()){updateStatus();return;}void saveLatest().catch(e=>console.warn('Aura scheduled save',e));}
async function homeSave(){
 try{await saveLatest();if(!dirty&&!running)return;}catch(e){if(locked||conflict||!dirty||e.localSaveFailure)throw e;}
 if(!pending()||backupError||locked||conflict)throw saveError();
 if(!window.confirm('서버에 반영되지 않은 진행이 있습니다. 이 브라우저의 기기 백업은 보존됩니다. 다른 기기에는 아직 반영되지 않습니다. 홈으로 이동할까요?'))throw Error('홈 이동 취소');
 homeBypassUntil=Date.now()+3000;
}
function warnExit(e){if(started&&!locked&&(dirty||running||checkpoint)&&Date.now()>=homeBypassUntil){e.preventDefault();e.returnValue='';}}

// RC1 ranking: client-submitted, based exclusively on acknowledged save snapshots.
function auraRankValues(raw){
 try{
  const obj=JSON.parse(raw),c=JSON.parse(obj[cloudKeys[0]]||'null'),v=JSON.parse(obj[cloudKeys[1]]||'null');
  const progress=Array.isArray(c?.difficultyProgress)?c.difficultyProgress:[c];
  let campaignRank=0;
  for(let i=0;i<4;i++){
   const cleared=progress[i]?.cleared;
   if(Array.isArray(cleared))for(const n of cleared)if(Number.isInteger(n)&&n>=1&&n<=120)campaignRank=Math.max(campaignRank,i*120+n);
   if(!Array.isArray(cleared)||!cleared.includes(120))break;
  }
  const survivalRank=Number.isSafeInteger(v?.best)&&v.best>=0&&v.best<=1000000?v.best:0;
  return {campaignRank,survivalRank};
 }catch(_){return {campaignRank:0,survivalRank:0};}
}
let rankName=null,rankBest=null,rankBusy=false,rankAgain=false,rankButton=null;
const rankRef=()=>f.doc(db,'auraRankings',uid);
const nameRef=()=>f.doc(db,'users',uid);
const validRankName=n=>typeof n==='string'&&/^[가-힣A-Za-z0-9]{1,8}$/.test(n);
function rankLabel(label){if(rankButton){rankButton.textContent=label;rankButton.disabled=rankBusy;}}
async function publishAuraRank(){
 if(!started||locked||conflict||!navigator.onLine||quotaBlocked())return;
 if(rankBusy){rankAgain=true;return;}
 const record=auraRankValues(ack);
 if(!record.campaignRank&&!record.survivalRank)return;
 if(rankBest&&record.campaignRank<=rankBest.campaignRank&&record.survivalRank<=rankBest.survivalRank)return;
 if(rankName==='')return;
 rankBusy=true;rankLabel('랭킹 확인 중');
 try{
  assertAccount();
  if(rankName===null){const p=await f.getDocFromServer(nameRef());rankName=validRankName(p.data()?.nickname)?p.data().nickname:'';}
  if(!rankName){rankLabel('랭킹 닉네임 등록');return;}
  const best=await f.runTransaction(db,async tx=>{
   assertAccount();const ref=rankRef(),old=(await tx.get(ref)).data()||{};
   const prevC=Number.isSafeInteger(old.campaignRank)&&old.campaignRank>=0?old.campaignRank:0;
   const prevS=Number.isSafeInteger(old.survivalRank)&&old.survivalRank>=0?old.survivalRank:0;
   const campaignRank=Math.max(prevC,record.campaignRank),survivalRank=Math.max(prevS,record.survivalRank);
   if(campaignRank>prevC||survivalRank>prevS)tx.set(ref,{nickname:rankName,campaignRank,survivalRank,updatedAt:f.serverTimestamp()});
   return {campaignRank,survivalRank};
  });
  rankBest=best;rankLabel('랭킹 등록');
 }catch(e){rememberQuota(e);rankLabel('랭킹 재시도');console.warn('Aura ranking (save unaffected)',e);}
 finally{rankBusy=false;if(rankButton)rankButton.disabled=false;const retry=rankAgain;rankAgain=false;if(retry&&rankName!==''&&!locked&&!conflict)void publishAuraRank();}
}
function installAuraRankButton(){
 const host=document.querySelector('#app>.top');if(!host)return;
 rankButton=document.createElement('button');rankButton.type='button';rankButton.textContent='랭킹 등록';rankButton.title='최고 기록 서버 등록 · 랭킹 조회는 봄봄게임즈 메인에서 가능';host.append(rankButton);
 rankButton.onclick=async()=>{
  if(rankBusy||locked||conflict)return;
   if(quotaBlocked()){alert('오늘 서버 할당량이 초과되었습니다. 날짜 변경 후 다시 시도하세요.');return;}
  try{
   assertAccount();const profile=await f.getDocFromServer(nameRef());const old=profile.data()?.nickname;
   if(validRankName(old))rankName=old;
   else{const entered=window.prompt('공용 랭킹 닉네임 (한글/영문/숫자 1~8자)');if(entered===null)return;if(!validRankName(entered)){alert('닉네임 형식을 확인해 주세요.');return;}
    const {claimName}=await import('../shared-nickname.js');rankName=await claimName(db,uid,entered);}
   rankBest=null;await publishAuraRank();
   const r=auraRankValues(ack);if(!r.campaignRank&&!r.survivalRank)alert('스테이지 또는 웨이브를 클리어한 뒤 기록이 자동 등록됩니다.');
  }catch(e){console.warn('Aura rank registration',e);alert('랭킹 등록을 완료하지 못했습니다. 네트워크 및 규칙을 확인해 주세요.');}
 };
}

function fail(e){console.error(e);msg.textContent='연결 오류: '+(e.code||e.message);gate.querySelector('#bbRetry').hidden=false;}
try{const base='https://www.gstatic.com/firebasejs/11.10.0/';const [app,a,ff]=await Promise.all([import(base+'firebase-app.js'),import(base+'firebase-auth.js'),import(base+'firebase-firestore.js')]);f=ff;const instance=app.initializeApp(config);auth=a.getAuth(instance);db=f.getFirestore(instance);await a.setPersistence(auth,a.browserLocalPersistence);
 await new Promise((resolve,reject)=>{let first=true;a.onAuthStateChanged(auth,u=>{if(first){first=false;resolve(u);return}if(!u||u.uid!==uid){locked=true;location.replace('../');}},reject)}).then(async u=>{if(!u){location.replace('../');return;}uid=u.uid;try{quotaDay=get.call(storage,localKey('quotaDay'))||''}catch(_){}await restore();assertAccount();install();for(const node of [...document.querySelectorAll('script[type="application/x-bombom-game"]')]){const s=document.createElement('script');if(node.dataset.parts){const paths=node.dataset.parts.split(',');const chunks=await Promise.all(paths.map(async path=>{const response=await fetch(path);if(!response.ok)throw Error('게임 리소스 로딩 실패: '+path);return response.text()}));assertAccount();s.textContent=chunks.join('');}else s.textContent=node.textContent;node.replaceWith(s);}original.forEach(x=>x.inert=false);gate.remove();document.body.append(status);started=true;lastAttempt=Date.now();updateStatus();installAuraRankButton();setInterval(autoTick,10000);window.addEventListener('online',updateStatus);window.addEventListener('offline',updateStatus);window.addEventListener('beforeunload',warnExit);window.addEventListener('pagehide',()=>{if(dirty||running)pending();});status.onclick=async()=>{try{await saveLatest();alert(dirty?'서버 저장 완료 · 저장 도중 추가 진행은 기기 백업에 보존되었습니다.':'현재 저장 완료 · '+(u.email||'Google 계정')+(lastSaved?'\n마지막 동기화: '+new Date(lastSaved).toLocaleTimeString('ko-KR'):''));}catch(e){alert('서버 저장 실패: '+e.message+(backupError?'\n'+backupError:'\n미동기화 진행은 기기 백업을 유지합니다.'));}};});
}catch(e){fail(e)}

installHome({ready:()=>started&&!locked&&!conflict,save:homeSave});
