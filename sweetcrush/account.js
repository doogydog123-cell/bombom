import {installHome} from '../bombom-home.js?v=1';
import {sharedName,claimName} from '../shared-nickname.js?v=1';
// Sweetcrush account bridge: only explicit checkpoints may persist gameplay.
const AUTO_SAVE_MS=10*60*1000;
const game=document.documentElement.dataset.bombomGame;
const keys=['sweet-crush-campaign-v1'];if(game!=='sweetcrush')throw Error('Unknown game');
const cloudKeys=keys;
const gate=document.createElement('div');gate.style.cssText='position:fixed;inset:0;z-index:2147483647;background:#10151e;color:white;display:grid;place-items:center;text-align:center;font:16px system-ui;padding:20px';gate.innerHTML='<div style="max-width:400px"><h2>BOMBOM GAMES</h2><p id="bbMessage">계정 저장 확인 중…</p><a href="../" style="color:#e7bf76">메인 페이지로 돌아가기</a><p><button id="bbRetry" hidden>다시 시도</button></p></div>';document.body.append(gate);
const msg=gate.querySelector('#bbMessage');gate.querySelector('#bbRetry').onclick=()=>location.reload();
const original=[...document.body.children].filter(x=>x!==gate&&x.tagName!=='SCRIPT');original.forEach(x=>x.inert=true);
const status=document.createElement('button');status.style.cssText='position:fixed;right:6px;bottom:6px;z-index:999999;background:#182235ee;color:white;border:1px solid #64748b;border-radius:7px;padding:6px;font:11px system-ui;cursor:pointer';status.textContent='클라우드 연결';status.title='클릭하면 저장 상태 확인 및 수동 동기화';

const rankRef=()=>f.doc(db,'sweetCrushRankings',uid);
let rankNickname='',rankError='',rankBusy=false,rankLast='',rankOpening=false;
const rankMetric=(raw)=>{const data=JSON.parse(JSON.parse(raw)['sweet-crush-campaign-v1']||'{}');const entries=Object.entries(data.cleared||{}).filter(([k,v])=>Number.isInteger(+k)&&String(+k)===k&&+k>=1&&+k<=1000&&v&&Number.isFinite(v.score));const cleared=entries.length,score=Math.min(999999999,entries.reduce((n,[k,v])=>n+Math.max(0,Math.floor(v.score)),0));const bestCombo=Math.min(999999999,Math.max(0,Math.floor(Number(data.bestCombo)||0)));return {cleared,score,bestCombo,rankKey:cleared*1000000000+score};};
async function setupRank(){
 try{assertAccount();const common=await sharedName(db,uid);let doc=await f.getDocFromServer(rankRef());if(doc.exists()){rankNickname=doc.data().nickname;rankError=common&&common!==rankNickname?'기존 랭킹 닉네임 불일치 · 관리자 확인 필요':'';return;}
 const name=common||await new Promise(resolve=>{const wrap=document.createElement('dialog');wrap.style.cssText='margin:auto;width:min(94vw,380px);border:2px solid #f9a8d4;border-radius:18px;background:#fff5fa;color:#831843;padding:24px;text-align:center;z-index:2147483647';wrap.innerHTML='<form><h2 style="font-size:23px;font-weight:bold">🍬 닉네임 설정</h2><p style="margin:12px 0">한글·영문·숫자 1~8자</p><p style="color:#b45309;margin:12px 0">한 번 정하면 변경할 수 없습니다.</p><input required maxlength="8" pattern="[가-힣A-Za-z0-9]{1,8}" autocomplete="off" style="width:100%;padding:12px;border:1px solid #f9a8d4;color:#111;border-radius:8px" aria-label="닉네임"><button style="margin-top:14px;padding:10px;background:#db2777;color:white;border-radius:8px;width:100%">확정</button></form>';document.body.append(wrap);wrap.showModal();wrap.addEventListener('cancel',e=>e.preventDefault());const form=wrap.querySelector('form'),input=wrap.querySelector('input');form.onsubmit=e=>{e.preventDefault();const v=input.value.trim();if(!/^[가-힣A-Za-z0-9]{1,8}$/.test(v))return;if(!confirm('닉네임 '+v+' 으로 확정할까요? 변경할 수 없습니다.'))return;wrap.close();wrap.remove();resolve(v);};input.focus();});
 assertAccount();const canonical=await claimName(db,uid,name);rankNickname=await f.runTransaction(db,async tx=>{const prev=await tx.get(rankRef());if(prev.exists())return prev.data().nickname;tx.set(rankRef(),{nickname:canonical,stage:0,score:0,rankKey:0,updatedAt:f.serverTimestamp()});return canonical;});rankError='';
 }catch(e){rankError='랭킹 연결 실패: '+(e.code||e.message);console.warn(rankError);}
}
async function publishRank(){
 if(!rankNickname||locked||conflict||!ack)return;
 if(rankBusy)return;const metric=rankMetric(ack),key=JSON.stringify(metric);if(key===rankLast)return;rankBusy=true;
 try{assertAccount();await f.runTransaction(db,async tx=>{const d=await tx.get(rankRef());assertAccount();if(!d.exists())throw Error('닉네임 설정 필요');const p=d.data(),stage=Math.max(p.stage||0,metric.cleared),score=Math.max(p.score||0,metric.score),rankKey=stage*1000000000+score;if(stage!==p.stage||score!==p.score)tx.set(rankRef(),{nickname:p.nickname,stage,score,rankKey,updatedAt:f.serverTimestamp()});});rankLast=key;rankError='';}catch(e){rankError='랭킹 동기화 실패: '+(e.code||e.message);}finally{rankBusy=false;}
}
// Separate collection: failure must never prevent regular rank or game saves.
const endlessRef=()=>f.doc(db,'sweetCrushEndlessRankings',uid);
let endlessBusy=false,endlessLast=0,endlessError='',endlessMetricAck=null,endlessMetricStage=0;
async function publishEndless(){
 if(!rankNickname||locked||conflict||!ack||!globalThis.R2Save)return;
 if(endlessBusy)return;
 let stage=endlessMetricStage;if(endlessMetricAck!==ack){try{stage=0;const raw=JSON.parse(ack)['sweet-crush-campaign-v1'];if(!raw)return;const v=R2Save.unpack(raw,Date.now());for(const k of Object.keys(v.legacy.cleared))if(+k>1000)stage=Math.max(stage,+k);endlessMetricAck=ack;endlessMetricStage=stage;}catch(e){endlessError='무한 기록 확인 실패';return;}}
 if(!stage||stage<=endlessLast)return;endlessBusy=true;
 try{assertAccount();await f.runTransaction(db,async tx=>{const doc=await tx.get(endlessRef());assertAccount();const old=doc.exists()?doc.data().stage:0;if(stage>old)tx.set(endlessRef(),{nickname:rankNickname,stage,updatedAt:f.serverTimestamp()});});endlessLast=stage;endlessError='';}catch(e){endlessError='무한 랭킹 동기화 실패: '+(e.code||e.message);}finally{endlessBusy=false;}
}
async function openRank(){
 if(rankOpening)return;rankOpening=true;
 try{// Read-only ranking: nickname setup occurs at account initialization only.
 const modal=document.createElement('dialog');modal.style.cssText='position:fixed;margin:auto;width:min(94vw,520px);max-height:85dvh;overflow:auto;border:2px solid #f9a8d4;border-radius:20px;background:#fff5fa;color:#831843;padding:18px;font:15px system-ui';modal.innerHTML='<div style="display:flex;justify-content:space-between;align-items:center"><h2 style="font-size:23px;font-weight:bold">🏆 스위트 랭킹</h2><button style="padding:8px">✕ 닫기</button></div><div class="r2-rank-tabs"><button type="button" data-rank="regular">정규 모험</button><button type="button" data-rank="endless">무한 모험</button></div><p class="rank-description" style="font-size:12px;margin:8px 0"></p><div role="status" style="margin:10px 0">불러오는 중…</div><div class="rank-rows"></div>';document.body.append(modal);modal.querySelector('button').onclick=()=>modal.close();modal.addEventListener('close',()=>modal.remove());modal.showModal();const msg=modal.querySelector('[role=status]'),rows=modal.querySelector('.rank-rows');let token=0;
 async function render(mode){const mine=++token,endless=mode==='endless';rows.replaceChildren();msg.textContent='불러오는 중…';modal.querySelector('.rank-description').textContent=endless?'최고 클리어 스테이지 기준 · 동률은 공동 순위 · TOP 100 표시':'정규 1~1,000탄 클리어 수 우선 · 동률 시 정규 최고 점수 합계';for(const b of modal.querySelectorAll('[data-rank]'))b.setAttribute('aria-pressed',String(b.dataset.rank===mode));
 try{if(!rankNickname)throw Error(rankError||'닉네임 설정 필요');const snap=await f.getDocsFromServer(f.query(f.collection(db,endless?'sweetCrushEndlessRankings':'sweetCrushRankings'),f.orderBy(endless?'stage':'rankKey','desc'),f.limit(100)));if(token!==mine||!modal.open)return;let n=0,place=0,last=-1,my=null;for(const doc of snap.docs){const d=doc.data();if(endless&&(!Number.isSafeInteger(d.stage)||d.stage<=1000||d.stage>1000000000))continue;n++;if(!endless||d.stage!==last)place=n;last=d.stage;const row=document.createElement('div');row.style.cssText='padding:10px 4px;border-bottom:1px solid #fbcfe8;'+(doc.id===uid?'background:#fce7f3;':'');const top=document.createElement('div');top.style.fontWeight='bold';top.textContent=place+'위 · '+d.nickname+(doc.id===uid?' (나)':'');const sub=document.createElement('div');sub.style.fontSize='12px';sub.textContent=endless?'최고 '+Number(d.stage).toLocaleString('ko-KR')+'탄 클리어':'클리어 '+(d.stage??d.cleared??0)+'/1,000 · '+Number(d.score).toLocaleString('ko-KR')+'점';row.append(top,sub);rows.append(row);if(doc.id===uid)my=place;}msg.textContent='내 닉네임: '+rankNickname+' · '+(my?my+'위':endless?'기록 없음 또는 TOP 100 밖':'TOP 100 밖')+((endless?endlessError:rankError)?' · '+(endless?endlessError:rankError):'');}catch(e){if(token===mine&&modal.open)msg.textContent=(endless?endlessError:rankError)||('랭킹 조회 실패: '+(e.code||e.message));}}
 for(const b of modal.querySelectorAll('[data-rank]'))b.onclick=()=>render(b.dataset.rank);await render('regular');
 }finally{rankOpening=false;}
}

const config={apiKey:"AIzaSyCZt_8RUuoGWoZ0oB7wXxGAZIb5M5N_aKw",authDomain:"bombom-games.firebaseapp.com",projectId:"bombom-games",storageBucket:"bombom-games.firebasestorage.app",messagingSenderId:"906260317001",appId:"1:906260317001:web:e289435785ec4ec0c55098"};
let lastSaved=0;let auth,db,f,uid,revision=0,count=0,dirty=false,locked=false,running=false,started=false,conflict=false,seq=0,ack='',lastError='';
const memory=new Map(),storage=window.localStorage,P=Storage.prototype,get=P.getItem,set=P.setItem,remove=P.removeItem;
const chunk=384*1024,limit=6*1024*1024;
const ref=id=>f.doc(db,'users',uid,'saves',id),id=game+'-profile-v1';
const localKey=k=>'bb:'+uid+':'+game+':'+k;
// Hold the account-specific exclusive browser lock before reading or writing pending data.
async function acquireAccountLock(){
 if(!navigator.locks?.request)throw Error('이 브라우저는 계정 저장 보호를 지원하지 않습니다. 최신 Chrome/Edge 등에서 다시 접속하세요.');
 await new Promise((resolve,reject)=>{
   navigator.locks.request(localKey('session-lock'),{ifAvailable:true},lock=>{
     if(!lock){reject(Error('같은 계정의 다른 게임 탭을 닫고 다시 시도하세요.'));return;}
     resolve();return new Promise(()=>{}); // Browser releases the lock when this document is destroyed.
   }).catch(reject);
 });
 window.addEventListener('pagehide',()=>{locked=true;},{once:true});
 window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
}
function backupRaw(raw,label){if(raw===null||raw===undefined){msg.textContent+=' · 읽을 수 있는 백업이 없습니다.';return;}const url=URL.createObjectURL(new Blob([raw],{type:'text/plain'}));const a=document.createElement('a');a.href=url;a.download='sweetcrush-'+label+'.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
let recoveryRaw=null;
function assertAccount(){if(!uid||auth.currentUser?.uid!==uid||locked||conflict)throw Error(conflict?'다른 기기 저장 충돌 · 재접속 필요':'계정 연결이 해제되었습니다.')}
function snapshot(){return JSON.stringify(Object.fromEntries(cloudKeys.map(k=>[k,memory.get(k)??null])))}
function pendingRaw(){return JSON.stringify({revision,data:snapshot()});}
const backupButton=document.createElement('button');backupButton.type='button';backupButton.id='bbPendingBackup';backupButton.hidden=true;backupButton.textContent='현재 기록 백업';backupButton.style.cssText='position:fixed;right:6px;bottom:38px;z-index:999999;background:#742b37;color:white;border:1px solid #ffb8c1;border-radius:7px;padding:6px;font:12px system-ui;cursor:pointer';backupButton.onclick=()=>backupRaw(pendingRaw(),'pending-current');
let legacyPending=null,homeUntil=0,checkpointTask=null,homeBusy=false;
function activePuzzle(){try{return !!globalThis.R2Integrated?.runActive()}catch(_){return false}}
function warnUnload(e){if(started&&Date.now()>=homeUntil&&(dirty||running||activePuzzle())){e.preventDefault();e.returnValue='';}}
window.addEventListener('beforeunload',warnUnload);
for(const event of ['pointerdown','keydown','pageshow'])window.addEventListener(event,()=>{homeUntil=0;});
function showStatus(message){status.textContent=message;const el=document.getElementById('save-status');if(el)el.textContent=message;for(const b of document.querySelectorAll('#sweet-manual-save,#sweet-manual-save-game')){b.title=message+' · X/새로고침 저장 안 함';b.disabled=running||homeBusy;}backupButton.hidden=!dirty&&!conflict;}
function mark(){seq++;dirty=snapshot()!==ack;if(started&&!running&&!conflict)showStatus(dirty?'미저장 · 10분 자동/수동/홈 저장':'☁ 저장 완료');}

function install(){
 P.getItem=function(k){k=String(k);if(this===storage&&keys.includes(k))return memory.get(k)??null;return get.call(this,k)};
 P.setItem=function(k,v){k=String(k);if(this===storage&&keys.includes(k)){assertAccount();v=String(v);if(memory.get(k)===v)return;memory.set(k,v);if(cloudKeys.includes(k))mark();else try{set.call(storage,localKey(k),v)}catch(_){}return;}return set.call(this,k,v)};
 P.removeItem=function(k){k=String(k);if(this===storage&&keys.includes(k)){assertAccount();memory.delete(k);if(cloudKeys.includes(k))mark();else try{remove.call(storage,localKey(k))}catch(_){}return;}return remove.call(this,k)};
}
function decode(raw){const o=JSON.parse(raw);if(!o||typeof o!=='object'||cloudKeys.some(k=>!(k in o)||(o[k]!==null&&typeof o[k]!=='string')))throw Error('저장 형식 오류');for(const k of cloudKeys)if(o[k]!==null)JSON.parse(o[k]);return o}
function apply(raw){const o=decode(raw);for(const k of cloudKeys){if(o[k]===null)memory.delete(k);else memory.set(k,o[k]);}}
async function restore(){const m=await f.getDocFromServer(ref(id));if(m.exists()){const d=m.data();if(!Number.isSafeInteger(d.revision)||d.revision<1||!Number.isInteger(d.chunks)||d.chunks<1||d.chunks>16)throw Error('저장 정보 오류');const parts=await Promise.all(Array.from({length:d.chunks},(_,i)=>f.getDocFromServer(ref(id+'-part-'+i))));const arrays=parts.map(p=>{const v=p.data();if(v?.revision!==d.revision||!v.bytes?.toUint8Array)throw Error('다른 기기에서 저장 중입니다. 다시 접속하세요.');return v.bytes.toUint8Array()});const n=arrays.reduce((a,b)=>a+b.length,0);if(n>limit)throw Error('저장 용량 초과');const b=new Uint8Array(n);let pos=0;for(const a of arrays){b.set(a,pos);pos+=a.length;}const rawCloud=new TextDecoder('utf-8',{fatal:true}).decode(b);recoveryRaw=rawCloud;apply(rawCloud);revision=d.revision;count=d.chunks;}
 ack=snapshot();
 const rawPending=get.call(storage,localKey('pending'));
 // Older unsent data is kept intact, never automatically replayed.
 if(rawPending!==null){legacyPending=rawPending;}
 if(!m.exists()&&rawPending===null){const old=Object.fromEntries(cloudKeys.map(k=>[k,get.call(storage,k)]));if(Object.values(old).some(x=>x!==null)&&confirm('이 브라우저의 기존 '+game+' 저장 데이터를 현재 Google 계정으로 복사할까요? 다음 정식 저장 시 반영됩니다. 기존 데이터는 유지됩니다.')){apply(JSON.stringify(old));dirty=snapshot()!==ack;}}
}
function capture(){assertAccount();if(globalThis.R2_BOOT_FAILED||!globalThis.R2_BOOT_COMPLETE)throw Error('게임 초기화 실패');if(!globalThis.R2LocalSave({state:globalThis.R2Integrated.state(),legacy:{bestCombo:campaign.bestCombo,cleared:campaign.cleared}}))throw Error('현재 진행 기록 수집 실패');}

async function flush(reason){
 if(!['manual','auto','home'].includes(reason))return false;
 if(!started||locked||conflict||running)return false;
 if(!navigator.onLine){showStatus('⚠ 오프라인 · 저장 안 됨');return false;}
 if(reason==='auto'&&document.hidden)return false;
 running=true;showStatus('☁ 저장 중…');
 try{
  capture();const data=snapshot(),expected=revision,next=expected+1;
  if(data!==ack){
   const bytes=new TextEncoder().encode(data);if(bytes.length>limit)throw Error('클라우드 저장 6MB 초과');const n=Math.ceil(bytes.length/chunk);
   await f.runTransaction(db,async tx=>{assertAccount();const m=await tx.get(ref(id));assertAccount();if((m.exists()?m.data().revision:0)!==expected){conflict=true;throw Error('다른 기기에 최신 저장이 있습니다. 현재 기록을 백업하세요.');}for(let i=0;i<n;i++)tx.set(ref(id+'-part-'+i),{revision:next,bytes:f.Bytes.fromUint8Array(bytes.slice(i*chunk,(i+1)*chunk))});for(let i=n;i<count;i++)tx.delete(ref(id+'-part-'+i));tx.set(ref(id),{revision:next,chunks:n,updatedAt:f.serverTimestamp()});});
   revision=next;count=n;ack=data;lastSaved=Date.now();
  }
  dirty=snapshot()!==ack;lastError='';
  // Publish only acknowledged data, and only inside this authorized checkpoint.
  if(!locked&&!conflict){await Promise.allSettled([publishRank(),publishEndless()]);}
  dirty=snapshot()!==ack;
  showStatus(dirty?'미저장 변경 있음 · 다음 저장 대기':('☁ 저장 완료'+(rankError||endlessError?' · 랭킹 재시도 필요':'')));
  return !locked&&!conflict;
 }catch(e){lastError=e.message;showStatus(conflict?'⚠ 다른 기기 저장 충돌':'⚠ 저장 실패 · 수동/홈 재시도');console.error(e);if(conflict){recoveryRaw=pendingRaw();fail(e);for(const n of document.body.children)if(n!==gate&&n.tagName!=='SCRIPT')n.inert=true;if(!gate.isConnected)document.body.append(gate);}return false;}
 finally{running=false;dirty=snapshot()!==ack;showStatus(status.textContent);}
}
function checkpoint(reason){
 if(!['manual','auto','home'].includes(reason))return Promise.resolve(false);
 if(checkpointTask)return reason==='auto'?Promise.resolve(false):checkpointTask;
 checkpointTask=flush(reason).finally(()=>{checkpointTask=null;});return checkpointTask;
}
async function manualSave(){if(homeBusy)return false;const ok=await checkpoint('manual');if(!ok)alert('저장하지 못했습니다. 네트워크 또는 저장 충돌 상태를 확인하세요.');else if(dirty)alert('저장 이후 새 변경이 있습니다. 추가 저장이 필요합니다.');else alert('저장 완료'+(rankError||endlessError?' · 랭킹은 다음 저장 시 재시도합니다.':''));return ok;}
async function portalSave(){
 if(homeBusy)throw Error('홈 저장 진행 중');homeBusy=true;const app=document.getElementById('app');if(app)app.inert=true;
 try{const ok=await checkpoint('home');if(!ok||dirty||locked||conflict)throw Error('계정 저장을 확인하지 못했습니다. 다시 시도해 주세요.');homeUntil=Date.now()+3000;return true;}
 finally{homeBusy=false;if(app)app.inert=false;showStatus(status.textContent);}
}
function setupSaveControls(){
 for(const b of document.querySelectorAll('#sweet-manual-save,#sweet-manual-save-game'))b.onclick=()=>void manualSave();
 status.onclick=()=>void manualSave();status.title='수동 저장 · 10분 자동 저장 · X/새로고침 저장 안 함';
 const old=document.getElementById('sweet-old-pending');if(old){old.hidden=legacyPending===null;old.onclick=()=>backupRaw(legacyPending,'legacy-pending');}
 const home=document.getElementById('btn-home-game');if(home&&typeof home.onclick==='function'){const originalHome=home.onclick;home.onclick=async function(e){if(homeBusy||running)return;const wasGame=!document.getElementById('screen-game').classList.contains('hidden');originalHome.call(this,e);if(wasGame&&document.getElementById('screen-game').classList.contains('hidden')){const ok=await checkpoint('home');if(!ok)alert('타이틀로 이동했지만 저장하지 못했습니다. 수동 저장을 다시 시도하세요.');}};}
 setInterval(()=>{if(started&&!document.hidden&&!locked&&!conflict&&!homeBusy&&!running)void checkpoint('auto');},AUTO_SAVE_MS);
}

function fail(e){console.error(e);msg.textContent='연결 오류: '+(e.code||e.message);gate.querySelector('#bbRetry').hidden=false;if(uid&&recoveryRaw!==null&&!gate.querySelector('#bbBackup')){const b=document.createElement('button');b.id='bbBackup';b.textContent='저장 원본 백업';b.onclick=()=>backupRaw(recoveryRaw,'account-recovery');gate.querySelector('#bbRetry').after(b);}}
try{const base='https://www.gstatic.com/firebasejs/11.10.0/';const [app,a,ff]=await Promise.all([import(base+'firebase-app.js'),import(base+'firebase-auth.js'),import(base+'firebase-firestore.js')]);f=ff;const instance=app.initializeApp(config);auth=a.getAuth(instance);db=f.getFirestore(instance);await a.setPersistence(auth,a.browserLocalPersistence);
 await new Promise((resolve,reject)=>{let first=true;a.onAuthStateChanged(auth,u=>{if(first){first=false;resolve(u);return}if(!u||u.uid!==uid){locked=true;location.replace('../');}},reject)}).then(async u=>{if(!u){location.replace('../');return;}uid=u.uid;await acquireAccountLock();await restore();assertAccount();install();await setupRank();assertAccount();for(const node of [...document.querySelectorAll('script[type="application/x-bombom-game"]')]){const s=document.createElement('script');if(node.dataset.src){s.src=node.dataset.src;await new Promise((resolve,reject)=>{let scriptError=null;const onError=e=>{if(e.error)scriptError=e.error;};window.addEventListener('error',onError);const cleanup=()=>window.removeEventListener('error',onError);s.onload=()=>{cleanup();if(scriptError)reject(scriptError);else resolve();};s.onerror=()=>{cleanup();reject(Error('게임 파일 로딩 실패: '+node.dataset.src));};node.replaceWith(s);});assertAccount();continue;}if(node.dataset.parts){const paths=node.dataset.parts.split(',');const chunks=await Promise.all(paths.map(async path=>{const response=await fetch(path);if(!response.ok)throw Error('게임 리소스 로딩 실패: '+path);return response.text()}));assertAccount();s.textContent=chunks.join('');}else s.textContent=node.textContent;node.replaceWith(s);}if(!globalThis.R2_BOOT_COMPLETE)throw Error('게임 초기화 실패 · 저장 데이터를 보존합니다.');original.forEach(x=>x.inert=false);gate.remove();document.body.append(status,backupButton);started=true;showStatus(dirty?'미저장 · 10분 자동/수동/홈 저장':'☁ 계정 연결');for(const button of document.querySelectorAll('#sweet-rank,#sweet-rank-game'))button.onclick=openRank;setupSaveControls();});

}catch(e){fail(e)}

installHome({ready:()=>started&&!locked&&!conflict,warning:"완료한 스테이지와 캠페인 진행 기록을 저장합니다. 진행 중인 퍼즐은 재개되지 않을 수 있습니다.",save:portalSave});
