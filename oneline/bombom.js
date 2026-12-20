import {installHome,waitIdle} from '../bombom-home.js?v=1';
import {sharedName,claimName} from '../shared-nickname.js?v=1';
import {initializeApp} from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js';
import {getAuth,onAuthStateChanged} from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js';
import {getFirestore,doc,collection,getDocFromServer,getDocs,query,orderBy,limit,where,getCountFromServer,runTransaction,serverTimestamp} from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js';
const config={apiKey:"AIzaSyCZt_8RUuoGWoZ0oB7wXxGAZIb5M5N_aKw",authDomain:"bombom-games.firebaseapp.com",projectId:"bombom-games",storageBucket:"bombom-games.firebasestorage.app",messagingSenderId:"906260317001",appId:"1:906260317001:web:e289435785ec4ec0c55098"};
const auth=getAuth(initializeApp(config)),db=getFirestore(),$=id=>document.getElementById(id),ranks=collection(db,'oneLineRankings'),BASE=1000000000;
const region=n=>Math.min(10,Math.floor(n/100)+1),validName=n=>typeof n==='string'&&/^[가-힣A-Za-z0-9]{1,8}$/.test(n);
const initial=()=>({version:1,cleared:0,hints:5,current:1,used:{}});
const valid=p=>p&&p.version===1&&Number.isInteger(p.cleared)&&p.cleared>=0&&p.cleared<=1000&&Number.isInteger(p.hints)&&p.hints>=0&&p.hints<=5+Math.floor(p.cleared/5)&&Number.isInteger(p.current)&&p.current>=1&&p.current<=Math.min(1000,p.cleared+1)&&p.used&&typeof p.used==='object'&&!Array.isArray(p.used);
const rankRecord=n=>({regions:region(n),score:n,rankKey:region(n)*BASE+n});
const validRank=r=>r&&Number.isInteger(r.score)&&r.score>=0&&r.score<=1000&&r.regions===region(r.score)&&r.rankKey===r.regions*BASE+r.score&&validName(r.nickname);
const clone=x=>JSON.parse(JSON.stringify(x)),fmt=n=>Number(n).toLocaleString('ko-KR');
let user,game,nickname='',state=initial(),saved=initial(),revision=0,dirty=false,busy=false,active=false,rankBusy=false,rankAck=-1,loadSeq=0,conflict=false,hasSave=false,homePending=false,pageAway=false,suppressUntil=0,autoTimer=null,legacyRaw=null;
const saveRef=()=>doc(db,'users',user.uid,'saves','oneline'),rankRef=()=>doc(ranks,user.uid),key=()=> 'bombom:oneline:v2:'+user.uid+':pending';
const current=()=>active&&auth.currentUser?.uid===user?.uid;
const AUTO_SAVE_MS=600000;
function status(s){$('olCloud').textContent=s;$('olSaveBtn').disabled=!current()||busy||homePending||conflict;}
function rankStatus(s){$('olRankStatus').textContent=s}
function fail(s){$('olGate').hidden=false;$('olGateMsg').textContent=s;$('olRetry').hidden=false;}
function showBest(){ $('olRankName').textContent=nickname||'—';$('olBest').textContent=region(saved.cleared)+'개 · '+fmt(saved.cleared)+'점'; }
function exportProgress(raw){const url=URL.createObjectURL(new Blob([raw],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='oneline-progress-backup.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
window.BombomOneLine={read:()=>JSON.stringify(state),save(p){if(!current()||homePending)return;if(!valid(p))throw Error('잘못된 진행 데이터');const next=clone(p);if(JSON.stringify(next)===JSON.stringify(state))return;state=next;dirty=!hasSave||JSON.stringify(state)!==JSON.stringify(saved);if(!busy)status(dirty?'미저장 · 저장 대기':'계정 저장 완료');}};
async function syncRank(){
 if(!current()||pageAway||!hasSave)return false;
 if(rankRecord(saved.cleared).rankKey<=rankAck)return true;
 if(rankBusy)return false;
 rankBusy=true;const record=rankRecord(saved.cleared);
 try{const actual=await runTransaction(db,async tx=>{if(!current()||pageAway)throw Error('account changed or page left');const old=(await tx.get(rankRef())).data();if(!current()||pageAway)throw Error('account changed or page left');if(validRank(old)&&old.rankKey>=record.rankKey)return old;const next={...record,nickname:validName(old?.nickname)?old.nickname:nickname};tx.set(rankRef(),{...next,updatedAt:serverTimestamp()});return next;});if(!current())return false;rankAck=actual.rankKey;rankStatus('최고 기록 저장 완료');return true;}
 catch(e){rankStatus(e.code==='permission-denied'?'Firebase 랭킹 규칙 적용 대기 · 진행도는 저장됨':'랭킹 동기화 실패 · 다음 저장 때 재시도');return false;}
 finally{rankBusy=false}
}
async function checkpoint(reason){
 if(!['manual','home','auto'].includes(reason)||!current()||busy||conflict||pageAway||(homePending&&reason!=='home')||(reason==='auto'&&document.hidden))return false;
 if(navigator.onLine===false){status('오프라인 · 저장 실패');return false;}
 busy=true;const candidate=clone(state),expected=revision;let message='저장 실패 · 다시 시도';
 status('저장 중…');
 try{
  if(dirty||!hasSave){const json=JSON.stringify(candidate);if(new TextEncoder().encode(json).length>850000)throw Error('저장 용량 초과');
   await runTransaction(db,async tx=>{if(!current()||pageAway)throw Error('account changed or page left');const old=await tx.get(saveRef());if(!current()||pageAway)throw Error('account changed or page left');const d=old.exists()?old.data():null;const rev=d?d.revision:0;
    if(rev===expected+1&&d.progress===json&&d.version===1&&d.cleared===candidate.cleared&&d.nickname===nickname)return; // previously acknowledged by server but response was lost
    if(rev!==expected){conflict=true;throw Error('다른 기기의 저장이 변경됨');}tx.set(saveRef(),{version:1,revision:expected+1,cleared:candidate.cleared,progress:json,nickname,updatedAt:serverTimestamp()});});
   if(!current())throw Error('계정 변경');revision=expected+1;hasSave=true;saved=candidate;dirty=JSON.stringify(state)!==json;showBest();
  }
  const rankOK=await syncRank();if(!current())return false;
  message=dirty?'미저장 · 추가 진행 있음':rankOK?'계정 저장 완료':'진행 저장 완료 · 랭킹 대기';
  if(reason==='manual')game?.showToast(rankOK?'저장 완료':'진행 저장 완료 · 랭킹은 다음 저장 때 재시도');
  if(reason==='home'&&!rankOK)alert('진행도는 저장되었습니다. 랭킹은 다음 저장 때 다시 동기화합니다.');
  return true;
 }catch(e){message=conflict?'저장 충돌 · 재접속 필요':'저장 실패 · 다시 시도';if(conflict){active=false;if(game)game.isDragging=false;$('olConflictBackup').hidden=false;fail('다른 기기에서 진행이 변경되었습니다. 현재 기록은 백업 파일로 내려받을 수 있습니다. 다시 접속해주세요.');}if(reason==='manual')game?.showToast(message);return false;}
 finally{busy=false;status(message)}
}
function start(){if(active||!validName(nickname)||auth.currentUser?.uid!==user.uid)return;active=true;dirty=!hasSave||JSON.stringify(state)!==JSON.stringify(saved);game=window.startOneLineGame();$('olGate').hidden=true;showBest();status(dirty?'미저장 · 저장 대기':'계정 연결 완료');if(autoTimer===null)autoTimer=setInterval(()=>void checkpoint('auto'),AUTO_SAVE_MS);}
async function restore(u){
 const snapshot=await getDocFromServer(saveRef());
 if(snapshot.exists()){const d=snapshot.data(),p=JSON.parse(d.progress);if(!valid(p)||d.version!==1||!Number.isSafeInteger(d.revision)||d.revision<1||d.cleared!==p.cleared)throw Error('저장 형식 오류');hasSave=true;revision=d.revision;state=clone(p);saved=clone(p);nickname=validName(d.nickname)?d.nickname:'';}
 // Preserve old unsent data as an optional export, never replay it on reload.
 try{const raw=localStorage.getItem(key()),pending=JSON.parse(raw||'null');if(pending&&valid(pending.progress)&&JSON.stringify(pending.progress)!==JSON.stringify(saved)){legacyRaw=raw;$('olLegacyBackup').hidden=false;}}catch{}
 const common=await sharedName(db,u.uid);const r=(await getDocFromServer(rankRef())).data();if(validRank(r)){rankAck=r.rankKey;nickname=r.nickname;}else if(validName(common)){nickname=common;}else if(validName(nickname)){nickname=await claimName(db,u.uid,nickname);}
 if(auth.currentUser?.uid!==u.uid)return;
 if(validName(nickname))start();else{$('olGateMsg').textContent='랭킹에 공개할 닉네임을 정해주세요. (한글·영문·숫자 1~8자)';$('olNameForm').hidden=false;$('olName').focus();}
}
$('olNameForm').onsubmit=async e=>{e.preventDefault();if(!user||active)return;const n=$('olName').value.trim().normalize('NFC');if(!validName(n)){$('olGateMsg').textContent='한글·영문·숫자 1~8자로 입력하세요.';return;}try{nickname=await claimName(db,user.uid,n);dirty=true;start();}catch(err){$('olGateMsg').textContent='닉네임 저장 실패: '+(err.code||err.message);}};
$('olRetry').onclick=()=>location.reload();
onAuthStateChanged(auth,async u=>{if(!u){active=false;location.replace('../index.html');return;}if(user){if(user.uid!==u.uid){active=false;location.reload()}return;}user=u;try{await restore(u)}catch(e){console.error(e);fail('계정 저장을 불러오지 못했습니다: '+(e.code||e.message));}},()=>fail('로그인 확인 실패 · 메인에서 다시 로그인해주세요.'));
async function loadRanking(){
 if(!current())return;const seq=++loadSeq;$('olRows').replaceChildren();$('olPlace').textContent='조회 중…';rankStatus('랭킹 조회 중…');
 try{const [list,mine]=await Promise.all([getDocs(query(ranks,orderBy('rankKey','desc'),limit(50))),getDocFromServer(rankRef())]);if(seq!==loadSeq)return;
 let prev=null,place=0;const rows=list.docs.filter(d=>validRank(d.data()));rows.forEach((d,i)=>{const r=d.data();if(prev!==r.rankKey)place=i+1;prev=r.rankKey;const tr=document.createElement('tr');if(d.id===user.uid)tr.className='olMine';for(const value of [place,r.nickname,fmt(r.regions),fmt(r.score)]){const td=document.createElement('td');td.textContent=value;tr.append(td);}$('olRows').append(tr);});
 if(!rows.length){const tr=document.createElement('tr'),td=document.createElement('td');td.colSpan=4;td.textContent='등록된 기록이 없습니다.';tr.append(td);$('olRows').append(tr);}
 const r=mine.data();if(validRank(r)){const count=await getCountFromServer(query(ranks,where('rankKey','>',r.rankKey)));if(seq===loadSeq)$('olPlace').textContent=fmt(count.data().count+1)+'위';}else $('olPlace').textContent='아직 미등록';
 if(seq===loadSeq)rankStatus('상위 50명 · 공동 순위 적용'+(dirty?' · 미저장 진행 제외':''));
 }catch(e){if(seq!==loadSeq)return;$('olPlace').textContent='조회 불가';rankStatus(e.code==='permission-denied'?'Firebase 랭킹 규칙 적용 후 이용 가능':'랭킹 조회 실패 · 새로고침해주세요.');}
}
$('olRankBtn').onclick=()=>{if(!game||!current())return;game.isDragging=false;$('olRank').hidden=false;showBest();loadRanking();};
$('olRankClose').onclick=()=>{$('olRank').hidden=true;++loadSeq;};
$('olRankRefresh').onclick=loadRanking;
window.addEventListener('keydown',e=>{if(homePending||!$('olGate').hidden||!$('olRank').hidden){e.stopImmediatePropagation();if(e.key==='Escape'&&!$('olRank').hidden){e.preventDefault();$('olRankClose').click();}}},true);
$('olSaveBtn').onclick=()=>void checkpoint('manual');
$('olLegacyBackup').onclick=()=>{if(legacyRaw)exportProgress(legacyRaw);};
$('olConflictBackup').onclick=()=>exportProgress(JSON.stringify({revision,progress:state,nickname}));
window.addEventListener('beforeunload',e=>{if(Date.now()<suppressUntil)return;if(dirty||busy||(current()&&game&&!game.isCleared&&game.path?.length>1)){e.preventDefault();e.returnValue='';}});
window.addEventListener('pagehide',()=>{pageAway=true;});
window.addEventListener('pageshow',()=>{pageAway=false;suppressUntil=0;});
for(const event of ['pointerdown','keydown'])window.addEventListener(event,()=>{if(!homePending)suppressUntil=0;},true);
installHome({ready:()=>current()&&!conflict&&!homePending,warning:'완료한 스테이지와 힌트 기록을 저장합니다. 그리던 선은 저장하지 않습니다.',save:async()=>{
 homePending=true;game.isDragging=false;$('gameShell').inert=true;status('홈 저장 준비 중…');
 try{await waitIdle(()=>busy);if(!await checkpoint('home'))throw Error('계정 저장 실패 · 네트워크 또는 저장 충돌 상태를 확인해 주세요.');suppressUntil=Date.now()+5000;
  setTimeout(()=>{homePending=false;$('gameShell').inert=false;status(dirty?'미저장 · 저장 대기':'계정 저장 완료');},5000);
 }catch(e){homePending=false;$('gameShell').inert=false;status(conflict?'저장 충돌 · 재접속 필요':'저장 실패 · 다시 시도');throw e;}
}});
