/* YAR103: Tiny Tribe only. Local snapshots remain authoritative during play.
   No Firestore listener, no guest/QA Firebase initialization, one document per account. */
const $=id=>document.getElementById(id);
const params=new URLSearchParams(location.search),qa=params.get('qa')==='1',guest=params.get('guest')==='1';
const MAIN='tinytribe.yar16.snapshot.v8',DOC='profile-v1',FORMAT='tinytribe-cloud-v1';
const AUTO=300000,MANUAL=60000,MAX_RAW=1000000,MAX_BYTES=3000000,MAX_WIRE=900000;
const root=new URL('../index.html',location.href),guestHome=new URL(root);guestHome.searchParams.set('guest','1');
const gate=$('ttGate'),stage=$('stage'),exit=$('ttExitDialog');
let mode=qa?'qa':guest?'guest':'account',uid='',auth=null,f=null,db=null,started=false,locked=false,paused=false,running=null,conflict=false;
let revision=0,ack=null,lastSaved=0,lastLocal=0,lastAttempt=0,nextAuto=Date.now()+AUTO,retryAt=0,failures=0,message='',pendingChoice=null,localError=false;
let native;try{native=window.localStorage}catch(e){gateMessage('브라우저 저장소에 접근할 수 없습니다. 사이트 데이터 권한을 확인하세요.',true);throw e}
const mapKey=k=>mode==='account'?`bb:${uid}:TinyTribe:${k}`:k;
const primary=()=>mapKey(MAIN+(qa?'.qa96':''));
const metaKey=()=>mapKey('cloud-meta-v1');
const readLocal=()=>native.getItem(primary());
const ref=()=>f.doc(db,'users',uid,'tinyTribe',DOC);
function gateMessage(text,retry=false){$('ttGateMessage').textContent=text;$('ttRetry').hidden=!retry;}
function checkAccount(){if(mode==='account'&&(!uid||locked||auth?.currentUser?.uid!==uid))throw Error('계정 연결이 변경되었습니다. 다시 접속하세요.');}
const storage={getItem(k){checkAccount();return native.getItem(mapKey(k));},setItem(k,v){checkAccount();try{native.setItem(mapKey(k),String(v));if(k===MAIN+(qa?'.qa96':'')){lastLocal=Date.now();localError=false;}}catch(e){localError=true;throw e;}},removeItem(k){checkAccount();native.removeItem(mapKey(k));}};
window.TinyTribeSession={storage,get mode(){return mode},get paused(){return paused||locked}};
function saveMeta(hash){native.setItem(metaKey(),JSON.stringify({revision,hash,savedAt:lastSaved}));}
function meta(){const m=JSON.parse(native.getItem(metaKey())||'null');if(m===null)return null;if(!Number.isSafeInteger(m.revision)||m.revision<0||!(m.hash===null||/^[a-f0-9]{64}$/.test(m.hash))||!Number.isFinite(m.savedAt))throw Error('로컬 계정 저장 정보가 손상되었습니다. JSON 백업을 먼저 보존하세요.');return m;}
async function digest(raw){if(raw===null)return null;const h=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(raw));return [...new Uint8Array(h)].map(x=>x.toString(16).padStart(2,'0')).join('');}
function validRaw(raw){if(typeof raw!=='string'||!raw.length||raw.length>MAX_RAW)throw Error('세이브 크기 오류');const d=JSON.parse(raw);if(!d||typeof d!=='object'||Array.isArray(d)||![9,13].includes(d.schema))throw Error('세이브 형식 오류');return raw;}
function bytes64(bytes){let s='';for(let i=0;i<bytes.length;i+=8192)s+=String.fromCharCode(...bytes.subarray(i,i+8192));return btoa(s)}
async function transform(bytes,C,max){const stream=new Blob([bytes]).stream().pipeThrough(new C('gzip')),reader=stream.getReader();const parts=[];let n=0;try{while(true){const {value,done}=await reader.read();if(done)break;n+=value.length;if(n>max)throw Error('압축 데이터 크기 제한 초과');parts.push(value);}}finally{await reader.cancel().catch(()=>{});}const out=new Uint8Array(n);let off=0;for(const p of parts){out.set(p,off);off+=p.length}return out;}
async function pack(raw){validRaw(raw);const bytes=new TextEncoder().encode(raw);if(bytes.length>MAX_BYTES)throw Error('세이브 원본 크기 제한 초과');let enc='utf8-base64',data=bytes;if(typeof CompressionStream==='function'){const z=await transform(bytes,CompressionStream,MAX_BYTES);if(z.length<bytes.length){enc='gzip-base64';data=z;}}const payload=bytes64(data);if(payload.length>MAX_WIRE)throw Error('클라우드 세이브 용량 초과 · JSON 백업을 이용하세요.');return {format:FORMAT,encoding:enc,payload,hash:await digest(raw)};}
async function unpack(d){if(!d||d.format!==FORMAT||!Number.isSafeInteger(d.revision)||d.revision<1||typeof d.payload!=='string'||d.payload.length>MAX_WIRE||!['gzip-base64','utf8-base64'].includes(d.encoding)||!(/^[a-f0-9]{64}$/).test(d.hash))throw Error('서버 저장 형식 오류');let bytes=Uint8Array.from(atob(d.payload),x=>x.charCodeAt(0));if(d.encoding==='gzip-base64'){if(typeof DecompressionStream!=='function')throw Error('이 브라우저에서는 압축 세이브를 복원할 수 없습니다. 최신 Chrome/Edge를 사용하세요.');bytes=await transform(bytes,DecompressionStream,MAX_BYTES);}const raw=validRaw(new TextDecoder('utf-8',{fatal:true}).decode(bytes));if(await digest(raw)!==d.hash)throw Error('서버 세이브 체크섬 불일치');return raw;}
function downloadRaw(raw){if(raw===null){alert('다운로드할 로컬 저장이 없습니다.');return}const text=JSON.stringify({format:'tinytribe-backup-v1',scope:qa?'qa':'normal',payload:raw});const url=URL.createObjectURL(new Blob([text],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download=`TinyTribe-${mode}-backup-${new Date().toISOString().replace(/[:.]/g,'-')}.json`;a.click();setTimeout(()=>URL.revokeObjectURL(url),1500);}
function storeRemote(raw,local){checkAccount();if(readLocal()!==local)throw Error('다른 창에서 저장이 변경되었습니다. 다시 접속하세요.');if(local!==null&&raw!==local){native.setItem(mapKey('cloud-replaced-backup-v1'),local);native.setItem(mapKey(MAIN+'.backup'),local);}if(raw!==null&&raw!==local)native.setItem(primary(),raw);}
function offerConflict(remote,raw,local){conflict=true;pendingChoice={remote,raw,local};gateMessage('다른 기기와 로컬 저장이 서로 다릅니다. 자동 덮어쓰기를 중단했습니다. 로컬 JSON을 내려받아 보존한 뒤 서버 저장으로 복원하거나, 다른 창을 닫고 다시 시도하세요.',true);$('ttConflictExport').hidden=local===null;$('ttUseCloud').hidden=false;}
async function chooseCloud(){const choice=pendingChoice;if(!choice||!confirm('현재 계정 로컬 저장을 별도 백업한 뒤 서버 저장으로 복원합니다. 계속할까요?'))return;try{checkAccount();const latest=await f.getDocFromServer(ref());if(!latest.exists()||latest.data().revision!==choice.remote.revision||latest.data().hash!==choice.remote.hash)throw Error('서버 기록이 다시 변경되었습니다. 새로고침하세요.');storeRemote(choice.raw,choice.local);revision=choice.remote.revision;ack=choice.raw;lastSaved=choice.remote.updatedAt?.toMillis?.()||0;saveMeta(choice.remote.hash);conflict=false;pendingChoice=null;await startGame();}catch(e){gateMessage(e.message,true);}}
async function restore(){checkAccount();const local=readLocal(),m=meta();let snapshot;
 try{snapshot=await f.getDocFromServer(ref());}catch(e){if(local!==null&&m!==null&&m.revision>=0&&params.get('restoreCloud')!=='1'&&!['permission-denied','unauthenticated'].includes(e.code)){validRaw(local);revision=m.revision;lastSaved=m.savedAt||0;ack=(await digest(local)===m.hash)?local:null;message='서버 확인 실패 · 계정 로컬 저장으로 시작';return true;}throw e;}
 checkAccount();if(readLocal()!==local)throw Error('다른 창에서 저장이 변경되었습니다. 다시 접속하세요.');
 if(!snapshot.exists()){
  if(m&&m.revision>0)throw Error('기존 서버 세이브가 없어졌습니다. 로컬 백업을 보존하고 관리자에게 확인하세요.');
  revision=0;ack=null;lastSaved=0;
  if(local!==null)validRaw(local);
  else{const old=native.getItem(MAIN);if(old!==null&&confirm('이 브라우저의 기존 게스트/일반 Tiny Tribe 저장을 현재 Google 계정으로 복사할까요? 원본은 유지됩니다.')){validRaw(old);if(readLocal()!==null)throw Error('다른 창에서 계정 저장이 변경되었습니다.');native.setItem(primary(),old);}}
  saveMeta(null);return true;
 }
 const remote=snapshot.data(),raw=await unpack(remote),localHash=await digest(local);
 if(readLocal()!==local)throw Error('다른 창에서 저장이 변경되었습니다. 다시 접속하세요.');
 const force=params.get('restoreCloud')==='1';
 if(local!==null&&localHash!==remote.hash&&(force||!m||m.revision>remote.revision||(m.revision===remote.revision&&m.hash!==remote.hash)||(m.revision!==remote.revision&&localHash!==m.hash))){offerConflict(remote,raw,local);return false;}
 if(local===null||localHash===remote.hash||m?.revision!==remote.revision){storeRemote(raw,local);}
 else validRaw(local); // same acknowledged revision, pending local progress is newer
 revision=remote.revision;ack=raw;lastSaved=remote.updatedAt?.toMillis?.()||0;saveMeta(remote.hash);return true;
}
function checkpoint(){const game=window.TINY_QUEST_LAB;if(!game?.storageOK)throw Error('로컬 저장 상태 오류 · 기존 저장 복구 메뉴를 확인하세요.');checkAccount();game.checkpoint();if(!game.storageOK||localError)throw Error('로컬 저장 실패');const raw=readLocal();if(raw===null)throw Error('로컬 저장이 생성되지 않았습니다.');return raw;}
function isDirty(){if(!started||mode!=='account')return false;try{return readLocal()!==ack}catch{return true}}
const seconds=n=>Math.ceil(Math.max(0,n)/1000);
const ago=t=>!t?'아직 없음':seconds(Date.now()-t)<5?'방금 전':seconds(Date.now()-t)<60?seconds(Date.now()-t)+'초 전':Math.floor((Date.now()-t)/60000)+'분 전';
function update(){if(!started)return;const account=mode==='account',dirty=isDirty(),wait=Math.max(0,Math.max(lastAttempt+MANUAL,retryAt)-Date.now());
 const status=locked?'계정 해제':!window.TINY_QUEST_LAB?.storageOK||localError?'로컬 저장 오류':conflict?'저장 충돌':running?'서버 저장 중…':account?(dirty?(!navigator.onLine?'오프라인 · 로컬 보존':retryAt>Date.now()?'저장 실패 · 로컬 보존':'☁ 저장 대기 · '+seconds(Math.max(nextAuto,retryAt)-Date.now())+'초'):'☁ 저장 완료 · '+ago(lastSaved)):(mode==='qa'?'QA 로컬':'게스트 로컬')+(message==='로컬 저장 완료'?' · 저장 완료':'');
 $('ttSaveState').textContent=status;$('ttSaveState').title=message||status;
 $('ttSaveDetail').textContent=(account?'Google 계정 · 로컬 '+ago(lastLocal)+' · 서버 '+ago(lastSaved)+(dirty?' · 미전송 진행 있음':'')+' · 다음 자동 저장 '+seconds(Math.max(nextAuto,retryAt)-Date.now())+'초'+(wait&&dirty?' · 수동 재시도 '+seconds(wait)+'초 후':''):(mode==='qa'?'QA 전용 · 로컬 저장':'게스트 · 로컬 저장 · 사이트 데이터 삭제 주의'))+(message?' · '+message:'');
 for(const id of ['ttManualSave','ttPanelSave'])$(id).disabled=locked||!!running;
 $('ttCloudReload').hidden=!account;$('ttCloudReload').disabled=locked||!!running;
}
function setFailure(e){failures++;const quota=['resource-exhausted','permission-denied','unauthenticated'].includes(e.code);retryAt=Date.now()+(quota?1800000:Math.min(1800000,60000*2**Math.min(5,failures-1)));nextAuto=Math.max(Date.now()+AUTO,retryAt);message=conflict?'다른 기기 저장 충돌 · 로컬 보존':`서버 저장 실패 · 로컬 보존 (${e.code||e.message})`;}
async function flush(reason){if(mode!=='account')return true;if(running)return running;checkAccount();if(conflict)throw Error('다른 기기 저장과 충돌했습니다. 로컬 백업을 보존하고 다시 접속하세요.');const raw=checkpoint();if(raw===ack){message='서버에 이미 최신 저장이 있습니다.';update();return true;}
 const now=Date.now();if(now<retryAt||now<lastAttempt+MANUAL)throw Error('서버 재시도 대기 중 · 로컬 저장 완료 ('+seconds(Math.max(retryAt,lastAttempt+MANUAL)-now)+'초 후)');if(!navigator.onLine)throw Error('오프라인 · 로컬 저장 완료');
 lastAttempt=now;nextAuto=now+AUTO;const expected=revision;
 running=(async()=>{try{const data=await pack(raw);checkAccount();await f.runTransaction(db,async tx=>{checkAccount();const r=await tx.get(ref());const current=r.exists()?r.data().revision:0;if(current!==expected){conflict=true;throw Error('다른 기기에 최신 저장이 있습니다.');}tx.set(ref(),{...data,revision:expected+1,updatedAt:f.serverTimestamp()});},{maxAttempts:2});checkAccount();revision=expected+1;ack=raw;lastSaved=Date.now();nextAuto=lastSaved+AUTO;retryAt=0;failures=0;message='서버 저장 완료';try{saveMeta(data.hash)}catch(e){message='서버 저장 완료 · 로컬 동기화 정보 기록 실패: '+e.message;}return true;}catch(e){setFailure(e);throw e;}})();update();try{return await running;}finally{running=null;update();}}
function localOnly(){checkpoint();message='로컬 저장 완료';update();}
async function manual(){try{localOnly();if(mode==='account')await flush('manual');else message='로컬 저장 완료';}catch(e){message=e.message;}update();}
function showExit(){if(!started||locked||exit.open)return;$('ttExitInfo').textContent=mode==='account'?'로컬은 계속 보존됩니다. 서버 저장을 확인한 뒤 홈으로 이동합니다. 마지막 서버 저장: '+ago(lastSaved):'현재 브라우저에 진행 상황을 저장한 뒤 홈으로 이동합니다.';$('ttExitSkip').hidden=mode!=='account';$('ttExitSave').disabled=false;$('ttExitSkip').disabled=false;exit.showModal();}
let leaving=false,exitBusy=false;
async function leave(saveCloud){if(exitBusy)return;exitBusy=true;paused=true;$('ttExitSave').disabled=true;$('ttExitSkip').disabled=true;$('ttExitCancel').disabled=true;$('ttExitInfo').textContent='저장 확인 중…';
 try{checkpoint();if(saveCloud&&mode==='account'){if(running)await running;await flush('home');if(isDirty())throw Error('추가 미전송 진행이 있습니다. 다시 저장하세요.');}leaving=true;location.assign((mode==='account'?root:guestHome).href);}catch(e){paused=false;$('ttExitInfo').textContent='홈 이동을 중단했습니다. '+e.message+' · 다시 시도하거나 로컬 저장만 유지하고 이동할 수 있습니다.';}finally{exitBusy=false;if(!leaving)paused=false;$('ttExitSave').disabled=false;$('ttExitSkip').disabled=false;$('ttExitCancel').disabled=false;update();}}
function lock(){if(locked)return;locked=true;paused=true;stage.inert=true;gate.hidden=false;$('ttGuest').hidden=false;$('ttUseCloud').hidden=true;$('ttConflictExport').hidden=true;if(exit.open)exit.close();gateMessage('구글 계정 연결이 변경되었습니다. 기존 계정의 로컬 저장은 보존됩니다. 다시 로그인하거나 게스트로 입장하세요.',true);update();}
async function loadScripts(){let failed=null;const trap=e=>{if(e.error)failed=e.error};window.addEventListener('error',trap);try{for(const path of JSON.parse($('ttScripts').textContent)){await new Promise((resolve,reject)=>{const s=document.createElement('script');s.src=path+'?v=103';s.async=false;s.onload=resolve;s.onerror=()=>reject(Error('게임 파일 로딩 실패: '+path));document.body.append(s);});if(failed)throw failed;if(locked)throw Error('계정 연결 변경');}}finally{window.removeEventListener('error',trap);}}
async function startGame(){checkAccount();stage.hidden=false;stage.inert=true;gateMessage('게임 불러오는 중…');$('ttUseCloud').hidden=true;$('ttConflictExport').hidden=true;await loadScripts();$('showLockedBuilds').addEventListener('change',()=>window.TINY_BUILD_UI?.refresh());if(!window.TINY_QUEST_LAB)throw Error('게임 초기화 실패');checkAccount();started=true;stage.inert=false;gate.hidden=true;
 if(readLocal()!==null)lastLocal=Date.now();nextAuto=Date.now()+AUTO;
 for(const id of ['ttManualSave','ttPanelSave'])$(id).onclick=()=>void manual();for(const id of ['ttHome','ttPanelHome'])$(id).onclick=showExit;
 $('ttExitSave').onclick=()=>void leave(true);$('ttExitSkip').onclick=()=>void leave(false);$('ttExitCancel').onclick=()=>{if(!exitBusy)exit.close()};exit.addEventListener('cancel',e=>{if(exitBusy)e.preventDefault()});
 $('ttCloudReload').onclick=()=>{if(running||locked)return;try{checkpoint();if(confirm('서버 저장을 확인합니다. 로컬 미전송 진행은 자동 삭제하지 않습니다. 계속할까요?')){leaving=true;const u=new URL(location.href);u.searchParams.set('restoreCloud','1');location.assign(u.href);}}catch(e){message=e.message;update();}};
 setInterval(()=>{if(locked||paused)return;try{if(Date.now()-lastLocal>=5000&&window.TINY_QUEST_LAB?.storageOK)checkpoint();}catch(e){localError=true;message=e.message;}update();},5000);
 if(mode==='account')setInterval(()=>{if(locked||paused||conflict||running||!navigator.onLine||Date.now()<Math.max(nextAuto,retryAt))return;if(!isDirty()){nextAuto=Date.now()+AUTO;update();return;}void flush('auto').catch(e=>{message=e.message;nextAuto=Math.max(nextAuto,Date.now()+AUTO);update();});},1000);
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&!locked&&!paused)try{checkpoint()}catch(e){localError=true;message=e.message;}});
 window.addEventListener('pagehide',()=>{if(!locked&&!leaving)try{checkpoint()}catch{}});
 window.addEventListener('beforeunload',e=>{if(leaving||locked)return;try{checkpoint()}catch{localError=true;}if(localError||!window.TINY_QUEST_LAB?.storageOK||isDirty()){e.preventDefault();e.returnValue='';}});
 if(params.has('restoreCloud')){const u=new URL(location.href);u.searchParams.delete('restoreCloud');history.replaceState(null,'',u.href);}
 update();}
$('ttRetry').onclick=()=>location.reload();$('ttConflictExport').onclick=()=>{try{downloadRaw(readLocal())}catch(e){gateMessage(e.message,true)}};$('ttUseCloud').onclick=()=>void chooseCloud();
async function boot(){if(mode!=='account'){await startGame();return;}
 const config={apiKey:'AIzaSyCZt_8RUuoGWoZ0oB7wXxGAZIb5M5N_aKw',authDomain:'bombom-games.firebaseapp.com',projectId:'bombom-games',storageBucket:'bombom-games.firebasestorage.app',messagingSenderId:'906260317001',appId:'1:906260317001:web:e289435785ec4ec0c55098'};
 const base='https://www.gstatic.com/firebasejs/11.10.0/';const [a,aa]=await Promise.all([import(base+'firebase-app.js'),import(base+'firebase-auth.js')]);const app=a.getApps().length?a.getApp():a.initializeApp(config);auth=aa.getAuth(app);await aa.setPersistence(auth,aa.browserLocalPersistence);await auth.authStateReady();const u=auth.currentUser;
 if(!u){gateMessage('Google 계정으로 로그인하거나 게스트로 입장하세요.');return;}const token=await u.getIdTokenResult();if(token.signInProvider!=='google.com'){gateMessage('Google 계정 로그인만 서버 저장을 지원합니다.');return;}uid=u.uid;checkAccount();aa.onAuthStateChanged(auth,user=>{if(!user||user.uid!==uid)lock()});f=await import(base+'firebase-firestore.js');db=f.getFirestore(app);if(await restore())await startGame();}
boot().catch(e=>{console.error('Tiny Tribe session',e);gate.hidden=false;stage.inert=true;gateMessage('입장/저장 확인 실패: '+(e.code||e.message),true);if(mode==='account'&&uid)try{$('ttConflictExport').hidden=readLocal()===null}catch{}});
