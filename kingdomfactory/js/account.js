// BOMBOM account integration for Kingdom Factory v0.10.0 RTS. Ranking protocol remains 0.9.51-b1 for existing rules. Do not patch Storage.prototype.
import {sharedName,claimName,validName} from '../../shared-nickname.js';
import {renderRanking} from './ranking.js?v=951b1';
import {AUTO_SAVE_MS,loadEngine} from './save-policy.js?v=0100-save10m1';
const config={apiKey:"AIzaSyCZt_8RUuoGWoZ0oB7wXxGAZIb5M5N_aKw",authDomain:"bombom-games.firebaseapp.com",projectId:"bombom-games",storageBucket:"bombom-games.firebasestorage.app",messagingSenderId:"906260317001",appId:"1:906260317001:web:e289435785ec4ec0c55098"};
const base='https://www.gstatic.com/firebasejs/11.10.0/',legacy='kingdomFactory.remaster.0710',maxBytes=800000,home=new URL('../../index.html',import.meta.url).href;
const gate=document.getElementById('kfGate');gate.querySelector('#kfGateHome').href=home;
const msg=gate.querySelector('#kfGateMsg'),actions=gate.querySelector('#kfGateActions');let auth,db,f,uid,key,metaKey,nickname,revision=0,ackHash='',running=null,blocked=false,started=false,goingHome=false,lastSaved='',status='계정 연결 중',remoteRaw=null,oldPending=null;
const initialNodes=[...document.body.children].filter(n=>n!==gate&&n.tagName!=='SCRIPT');initialNodes.forEach(n=>n.inert=true);
const button=(label,fn,host=actions)=>{const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=fn;host.append(b);return b};
const fail=(text)=>{msg.textContent=text;gate.hidden=false;actions.replaceChildren();button('다시 열기',()=>location.reload());};
const assertAccount=()=>{if(!uid||auth.currentUser?.uid!==uid||blocked)throw Error('계정 연결 또는 저장 권한 확인 실패')};
const bytes=s=>new TextEncoder().encode(s).length;
async function hash(raw){if(raw===null)return '';const h=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(raw));return [...new Uint8Array(h)].map(x=>x.toString(16).padStart(2,'0')).join('');}
function inspect(raw){if(typeof raw!=='string'||bytes(raw)>maxBytes)throw Error('계정 저장 용량 또는 형식 오류 (800KB 한도)');const d=JSON.parse(raw);if(!d||!Number.isSafeInteger(d.wave)||d.wave<1||!Number.isSafeInteger(d.cleared)||d.cleared<0||!Number.isSafeInteger(d.best)||d.best<d.cleared||d.best>1000000||!Number.isFinite(d.t)||d.t<0||!Number.isFinite(d.gold)||d.gold<0||!Array.isArray(d.f)||d.f.length!==8)throw Error('저장 데이터 형식 오류');return {data:d,bestWave:d.best};}
function saveMeta(){localStorage.setItem(metaKey,JSON.stringify({revision,ackHash}));}
function backup(raw,name){if(raw===null)return;let out=raw;try{const d=JSON.parse(raw);out=JSON.stringify({format:'kingdom-factory-local-v1',savedAt54:d.savedAt54??null,data:d});}catch(_){}const url=URL.createObjectURL(new Blob([out],{type:'application/json'})),a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
function showConflict(text){blocked=true;if(started){setStatus('⚠ 계정 저장 충돌 · 현재 진행은 이 탭에만 유지');window.kingdomFactory?.cloudStop(text+' 현재 기록은 미저장 상태입니다. 백업하고 다시 열어 주세요.');return;}fail(text+' · 기존 로컬 기록은 보존됩니다.');let local=null;try{local=localStorage.getItem(key)}catch(_){}if(local!==null)button('이 기기 기록 백업',()=>backup(local,'kingdom-factory-device-backup.json'));if(remoteRaw!==null&&!started){button('서버 기록 백업',()=>backup(remoteRaw,'kingdom-factory-cloud-backup.json'));if(!started)button('서버 기록으로 다시 시작',()=>{if(confirm('이 기기 기록을 먼저 백업하세요. 서버 기록을 선택하면 이 계정의 현재 기기 저장을 교체합니다. 계속할까요?')){try{backup(local,'kingdom-factory-before-cloud-restore.json');localStorage.setItem(key,remoteRaw);saveMeta();location.reload()}catch(e){alert(e.message)}}});}}
const saveRef=()=>f.doc(db,'users',uid,'saves','kingdomfactory-profile-v1'),rankRef=()=>f.doc(db,'kingdomFactoryRankings',uid);
async function restore(){
 assertAccount();const snap=await f.getDocFromServer(saveRef());assertAccount();const remote=snap.exists()?snap.data():null;remoteRaw=remote?.raw??null;
 if(remote){if(!Number.isSafeInteger(remote.revision)||remote.revision<1)throw Error('서버 저장 리비전 오류');if(inspect(remoteRaw).bestWave!==remote.bestWave)throw Error('서버 저장 기록 불일치');revision=remote.revision;ackHash=await hash(remoteRaw);}
 const local=localStorage.getItem(key);let meta=null;try{meta=JSON.parse(localStorage.getItem(metaKey)||'null')}catch(_){}
 if(remote){
  if(local!==null&&local!==remoteRaw&&await hash(local)!==meta?.ackHash){oldPending=local;localStorage.setItem(key+':legacy-pending:'+await hash(local),local);}
  if(local!==remoteRaw)localStorage.setItem(key,remoteRaw);
 }else if(local!==null){
  if(meta?.revision>0){showConflict('서버 기록이 없지만 이 기기에 이전 계정 기록이 있습니다. 안전을 위해 자동 덮어쓰기를 중단합니다.');return false;}
  inspect(local);oldPending=local;
  if(!confirm('서버 저장이 없습니다. 이전 버전의 기기 기록을 이어서 플레이할까요? 취소하면 이전 기록은 백업으로 보관하며 새 게임을 시작합니다.')){localStorage.setItem(key+':legacy-pending:'+await hash(local),local);localStorage.removeItem(key);}
 }else{const old=localStorage.getItem(legacy);if(old!==null&&confirm('이 브라우저의 기존 킹덤팩토리 기록을 현재 계정에 불러올까요? 다음 저장 시 서버에 반영됩니다.')){inspect(old);localStorage.setItem(key,old);}}
 saveMeta();return true;
}
function setStatus(s){status=s;for(const id of ['kfAccountStatus','saveStatus']){const n=document.getElementById(id);if(n)n.textContent=s;}}
async function flushCore(){
 const k=window.kingdomFactory;if(!started||blocked||!k?.cloudReady||goingHome)return false;
 k.cloudHold(true);try{
  assertAccount();if(!navigator.onLine)throw Error('인터넷 연결 끊김');
  const raw=k.accountSnapshot(),currentHash=await hash(raw),{bestWave}=inspect(raw),expected=revision;
  setStatus('☁ 계정 저장 중…');let conflict=false;
  await f.runTransaction(db,async tx=>{assertAccount();const prev=await tx.get(saveRef()),rank=await tx.get(rankRef());assertAccount();if(!k.cloudReady)throw Error('게임 저장 권한 없음');const previous=prev.exists()?prev.data():null;
   if((previous?.revision??0)!==expected){if(previous?.revision===expected+1&&previous.raw===raw)return;conflict=true;throw Error('다른 기기에서 저장 기록을 변경했습니다.');}
   tx.set(saveRef(),{revision:expected+1,raw,bestWave,version:'0.9.51-b1',updatedAt:f.serverTimestamp()});if(bestWave>0&&(!rank.exists()||bestWave>rank.data().bestWave))tx.set(rankRef(),{nickname,bestWave,rankKey:bestWave,version:'0.9.51-b1',updatedAt:f.serverTimestamp()});
  }).catch(e=>{if(conflict)showConflict('다른 기기에 최신 계정 저장이 있습니다. 현재 진행을 보호하기 위해 정지했습니다.');throw e});
  revision=expected+1;ackHash=currentHash;remoteRaw=raw;lastSaved=new Date().toLocaleTimeString('ko-KR');
  try{k.accountAccept(raw);saveMeta();}catch(e){console.warn('Cloud saved; local cache update failed:',e);setStatus('☁ 계정 저장 완료 · 기기 캐시 갱신 실패');return true;}
  setStatus('☁ 계정 저장 완료 · '+lastSaved);return true;
 }catch(e){if(!blocked)setStatus('⚠ 저장 실패 · 현재 진행은 이 탭에만 유지됩니다');console.warn('Kingdom account save:',e);return false;}
 finally{if(!goingHome)k.cloudHold(false);}
}
function checkpoint(reason){
 if(!['manual','home','auto'].includes(reason)||goingHome||!started||blocked)return Promise.resolve(false);
 if(reason==='auto'&&(document.hidden||running||!navigator.onLine))return Promise.resolve(false);
 if(running)return running;
 running=flushCore().finally(()=>{running=null});return running;
}
async function manualSave(){const ok=await checkpoint('manual');const message=ok?'계정 저장 완료':'계정 저장 실패 · 창을 닫기 전에 다시 저장해 주세요.';if(typeof window.notify==='function')window.notify(message);else alert(message);return ok;}
async function saveHome(){if(goingHome)return;if(await checkpoint('home')){if(goingHome)return;goingHome=true;window.kingdomFactory.cloudHold(true);location.assign(home);}else alert('계정 저장이 확인되지 않아 홈 이동을 중단했습니다.');}
window.KF_ACCOUNT_MANUAL=manualSave;window.KF_ACCOUNT_HOME=saveHome;
window.addEventListener('beforeunload',e=>{if(started&&!goingHome){e.preventDefault();e.returnValue='';}});
const dialog=document.createElement('dialog');dialog.id='kfAccountDialog';dialog.setAttribute('aria-label','계정과 랭킹');dialog.innerHTML='<h2 style="color:#f2ce8b;margin:0 0 8px">왕국 계정</h2><p id="kfAccountNick"></p><p id="kfAccountStatus" role="status"></p><div class="kf-buttons" id="kfAccountActions"></div><div id="kfAccountRank"></div><button id="kfAccountClose" type="button" class="secondary" style="width:100%;margin-top:8px">닫기</button>';document.body.append(dialog);dialog.querySelector('#kfAccountClose').onclick=()=>dialog.close();
const da=dialog.querySelector('#kfAccountActions');button('💾 수동 저장',manualSave,da);button('🏆 웨이브 랭킹',async()=>{const root=dialog.querySelector('#kfAccountRank');try{await renderRanking(root,db,auth)}catch(e){root.textContent='랭킹 확인 실패 · '+(e.code||e.message)}},da);button('현재 진행 백업',()=>{try{backup(window.kingdomFactory.accountSnapshot(),'kingdom-factory-account-backup.json')}catch(e){alert(e.message)}},da);button('⌂ 저장 후 홈',saveHome,da);button('이전 버전 미전송 기록 백업',()=>{if(oldPending!==null)backup(oldPending,'kingdom-factory-legacy-pending.json');else{try{const keys=Object.keys(localStorage).filter(k=>k.startsWith(key+':legacy-pending:'));if(!keys.length){alert('이전 미전송 기록이 없습니다.');return;}for(const k of keys)backup(localStorage.getItem(k),'kingdom-factory-legacy-pending-'+k.slice(-8)+'.json');}catch(e){alert(e.message);}}},da);
button('초기화 전 백업',()=>{try{const raw=localStorage.getItem(key+':before-reset');if(raw===null){alert('초기화 전 백업이 없습니다.');return}backup(raw,'kingdom-factory-before-reset.json')}catch(e){alert(e.message)}},da);window.KF_ACCOUNT_UI=()=>{if(!started||blocked)return;dialog.querySelector('#kfAccountNick').textContent=nickname+' · Google 계정';dialog.querySelector('#kfAccountStatus').textContent=status;dialog.querySelector('#kfAccountRank').replaceChildren();if(!dialog.open)dialog.showModal();};
window.KF_RANK_UI=async()=>{if(!started||blocked)return;const d=document.createElement('dialog');d.id='kfRankOnly1006';d.setAttribute('aria-label','웨이브 랭킹');const h=document.createElement('h2');h.textContent='웨이브 랭킹';const root=document.createElement('div');root.textContent='불러오는 중…';const close=document.createElement('button');close.textContent='닫기';close.className='secondary';close.onclick=()=>d.close();d.append(h,root,close);document.body.append(d);d.addEventListener('close',()=>d.remove(),{once:true});d.showModal();try{await renderRanking(root,db,auth)}catch(e){root.textContent='랭킹 확인 실패 · '+(e.code||e.message)}};
async function boot(){const [app,a,ff]=await Promise.all([import(base+'firebase-app.js'),import(base+'firebase-auth.js'),import(base+'firebase-firestore.js')]);f=ff;const instance=app.initializeApp(config);auth=a.getAuth(instance);db=f.getFirestore(instance);await a.setPersistence(auth,a.browserLocalPersistence);const user=await new Promise((resolve,reject)=>{let first=true;a.onAuthStateChanged(auth,u=>{if(first){first=false;resolve(u);return}if(!u||u.uid!==uid){blocked=true;if(started)window.kingdomFactory?.cloudStop('Google 계정이 변경됐습니다. 이 탭에서 진행을 중지합니다.');fail('Google 계정이 변경됐습니다. 기존 기록은 해당 계정에 보존됩니다. 홈에서 다시 로그인하세요.');}},reject)});if(!user){fail('봄봄게임즈에서 Google 계정으로 먼저 로그인해 주세요.');return;}uid=user.uid;key='bb:'+uid+':kingdomfactory:'+legacy;metaKey=key+':cloud-meta';if(!navigator.locks?.request||!crypto.subtle)throw Error('HTTPS 최신 브라우저의 안전한 저장 기능이 필요합니다.');
 // Separate bootstrap/session lock prevents pre-boot cloud restore from writing over an active engine tab.
 await navigator.locks.request('bombom:kingdomfactory:account:'+uid,{ifAvailable:true,mode:'exclusive'},async lock=>{if(!lock){fail('같은 Google 계정으로 플레이 중인 탭이 있습니다. 해당 탭을 닫고 다시 열어 주세요.');return;}try{assertAccount();nickname=await sharedName(db,uid);while(!validName(nickname)){const name=prompt('봄봄게임즈 공통 닉네임 (한글·영문·숫자 1~8자)');if(name===null){fail('닉네임 설정이 필요합니다. 홈으로 돌아가거나 다시 열어 주세요.');return;}if(!validName(name)){alert('한글·영문·숫자 1~8자로 입력해 주세요.');continue;}nickname=await claimName(db,uid,name);}if(!await restore())return;assertAccount();globalThis.KF_ACCOUNT_STORE=key;await loadEngine('js/game.js?v=0100rts51-web');if(!window.kingdomFactory)throw Error('게임 시작 실패');assertAccount();started=true;initialNodes.forEach(n=>n.inert=false);gate.hidden=true;setStatus('☁ 계정 연결 · 10분 자동 저장');setInterval(()=>{void checkpoint('auto')},AUTO_SAVE_MS);
 // Keep lock until document unload, including hidden tabs. Engine independently holds its original save lock.
 await new Promise(()=>{});
 }catch(e){fail('계정 연결 실패 · '+(e.code||e.message));let raw=null;try{raw=localStorage.getItem(key)}catch(_){}if(raw!==null)button('이 기기 기록 백업',()=>backup(raw,'kingdom-factory-device-backup.json'));if(remoteRaw!==null)button('서버 기록 백업',()=>backup(remoteRaw,'kingdom-factory-cloud-backup.json'));}});
}
boot().catch(e=>fail('계정 연결 실패 · '+(e.code||e.message)));
