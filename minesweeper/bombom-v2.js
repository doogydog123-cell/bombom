import {sharedName,claimName} from '../shared-nickname.js?v=1';
import {initializeApp} from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js';
import {getAuth,onAuthStateChanged} from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js';
import {getFirestore,doc,collection,getDocFromServer,getDocs,query,orderBy,limit,where,getCountFromServer,runTransaction,serverTimestamp} from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js';

const config={apiKey:"AIzaSyCZt_8RUuoGWoZ0oB7wXxGAZIb5M5N_aKw",authDomain:"bombom-games.firebaseapp.com",projectId:"bombom-games",storageBucket:"bombom-games.firebasestorage.app",messagingSenderId:"906260317001",appId:"1:906260317001:web:e289435785ec4ec0c55098"};
const auth=getAuth(initializeApp(config)),db=getFirestore(),$=id=>document.getElementById(id);
const rankCollection=collection(db,'minesweeperRankings');
const BASE=1000000000;
const valid=r=>r&&Number.isInteger(r.regions)&&r.regions>=0&&r.regions<=1000000&&Number.isInteger(r.score)&&r.score>=0&&r.score<BASE&&r.rankKey===r.regions*BASE+r.score;
const record=(regions,score)=>({regions,score,rankKey:regions*BASE+score});
const validNickname=n=>typeof n==='string'&&/^[가-힣A-Za-z0-9]{1,8}$/.test(n);
let nickname=null,starting=false;
let user=null,game=null,best=null,confirmed=-1,cloudReady=false,active=false;
const AUTO_SAVE_MS=600000;
let running=null,goingHome=false,suppressWarning=false,committedPrefs=null,remoteToken=null,legacyBackup=null;
const prefRef=()=>doc(db,'users',user.uid,'saves','minesweeper');
const sameAccount=()=>active&&!!user&&auth.currentUser?.uid===user.uid;
function checkAccount(){if(!sameAccount())throw Error('계정이 변경되었습니다.');}
const validPrefs=p=>p&&Number.isFinite(p.gems)&&p.gems>=0&&Array.isArray(p.unlockedSkins)&&p.unlockedSkins.every(x=>typeof x==='string');
const normalizePrefs=p=>({gems:p.gems,unlockedSkins:[...p.unlockedSkins],equippedSkinId:p.equippedSkinId||'default',sfxEnabled:p.sfxEnabled!==false,bgmEnabled:p.bgmEnabled!==false});
const prefsString=p=>JSON.stringify(normalizePrefs(p));
function token(snap){if(!snap.exists())return null;const d=snap.data();return JSON.stringify([d.version??null,d.updatedAt?.seconds??null,d.updatedAt?.nanoseconds??null,validPrefs(d.preferences)?prefsString(d.preferences):null]);}
function saveStatus(s){$('cloudState').textContent=s;$('minesSaveStatus').textContent=s;}
function dirty(){return !!game&&(committedPrefs===null||prefsString(game.persistentSnapshot())!==committedPrefs||(best?.rankKey??-1)>confirmed);}

const fmt=n=>Number(n).toLocaleString('ko-KR');
const status=s=>{$('rankStatus').textContent=s;};
const prefKey=()=> 'infinite_minesweeper_save_v1:'+user.uid;
const bestKey=()=> 'minesweeper_best_v1:'+user.uid;
function readLocal(key){try{return JSON.parse(localStorage.getItem(key))}catch{return null}}
function writeLocal(key,value){try{localStorage.setItem(key,JSON.stringify(value))}catch{}}
function showBest(){ $('rankName').textContent=nickname||'—'; $('rankBest').textContent=best?fmt(best.regions)+'개 · '+fmt(best.score)+'점':'아직 기록 없음'; }
function queueRank(g){
 if(!sameAccount())return;
 const r=record(g.clearedRegionsCount,g.score);
 if(!valid(r)||r.score===0||best&&r.rankKey<=best.rankKey)return;
 best=r;showBest();
}
async function commit(reason){
 if(!['manual','auto','home'].includes(reason)||!sameAccount()||!game||!cloudReady)return false;
 if(reason==='auto'&&(document.hidden||goingHome||running))return false;
 if(running){if(reason==='auto')return false;await running;return commit(reason);}
 if(!navigator.onLine){saveStatus('저장 실패 · 인터넷 연결 확인');return false;}
 queueRank(game);
 const data=normalizePrefs(game.persistentSnapshot()),raw=prefsString(data),candidate=best?{...best}:null;
 if(!validPrefs(data)){saveStatus('저장 실패 · 데이터 오류');return false;}
 if(raw===committedPrefs&&(!candidate||candidate.rankKey<=confirmed)){saveStatus('저장 완료 · 변경 없음');return true;}
 $('minesSaveBtn').disabled=true;saveStatus('계정 저장 중…');
 running=(async()=>{
  try{
   const ref=doc(rankCollection,user.uid),pref=prefRef(),expected=remoteToken;
   const result=await runTransaction(db,async tx=>{
    checkAccount();const [ps,rs]=await Promise.all([tx.get(pref),tx.get(ref)]);checkAccount();
    const old=rs.data(),current=token(ps),remote=ps.data()?.preferences;
    // A server-side change on another device must not be silently overwritten.
    if(current!==expected&&(!validPrefs(remote)||prefsString(remote)!==raw))throw Error('다른 기기의 최신 저장이 있습니다. 다시 접속해 주세요.');
    let saved=valid(old)?old:null;
    if(candidate&&candidate.rankKey>(saved?.rankKey??-1)){
      saved={...candidate,nickname:validNickname(old?.nickname)?old.nickname:nickname};
      tx.set(ref,{...saved,updatedAt:serverTimestamp()});
    }
    const changed=!validPrefs(remote)||prefsString(remote)!==raw;
    if(changed)tx.set(pref,{version:1,preferences:data,updatedAt:serverTimestamp()});
    return {saved,changed,token:current};
   });
   checkAccount();
   // Confirm the exact server snapshot to establish the next conflict baseline.
   // On uncertain acknowledgement, the next explicit checkpoint can reconcile identical preferences.
   if(result.changed){const ps=await getDocFromServer(pref);checkAccount();if(!validPrefs(ps.data()?.preferences)||prefsString(ps.data().preferences)!==raw)throw Error('저장 확인 중 다른 기기 기록 변경');remoteToken=token(ps);}else remoteToken=result.token;
   committedPrefs=raw;
   if(valid(result.saved)){confirmed=Math.max(confirmed,result.saved.rankKey);if(!best||result.saved.rankKey>best.rankKey)best=record(result.saved.regions,result.saved.score);}
   // Local cache is only updated after successful server acknowledgement, never on game events.
   writeLocal(prefKey(),data);if(valid(result.saved))writeLocal(bestKey(),record(result.saved.regions,result.saved.score));
   showBest();status('최고 기록 저장 완료');saveStatus('저장 완료 · '+new Date().toLocaleTimeString('ko-KR'));
   return true;
  }catch(e){console.warn('Minesweeper checkpoint:',e);saveStatus('저장 실패 · '+(e.message||'다시 시도하세요'));return false;}
  finally{$('minesSaveBtn').disabled=false;}
 })();
 try{return await running;}finally{running=null;}
}
async function manualSave(){const ok=await commit('manual');game?.showToast(ok?'💾 저장 완료':'저장 실패 · 연결/계정 상태 확인');return ok;}
async function homeSave(){
 if(!sameAccount()||!game||goingHome)return;
 if(!confirm('보석·스킨·최고 기록을 저장하고 홈으로 이동할까요? 현재 맵은 이어할 수 없습니다.'))return;
 goingHome=true;game.keysDown.clear();game.pointerDown=false;clearTimeout(game.longPressTimer);$('gameShell').inert=true;
 try{if(!await commit('home')){alert('저장이 확인되지 않아 홈 이동을 중단했습니다.');return;}suppressWarning=true;location.assign('../index.html');}
 finally{if(!suppressWarning){goingHome=false;$('gameShell').inert=false;}}
}
$('minesSaveBtn').onclick=manualSave;
$('minesHomeBtn').onclick=homeSave;
$('minesRankHome').onclick=homeSave;
$('minesBackupBtn').onclick=()=>{if(!legacyBackup)return;const url=URL.createObjectURL(new Blob([JSON.stringify(legacyBackup,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='minesweeper-old-device-backup.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};
window.addEventListener('beforeunload',e=>{if(!suppressWarning&&active&&game&&(dirty()||running||game.score>0||game.flaggedCount>0)){e.preventDefault();e.returnValue='';}});
window.addEventListener('pageshow',e=>{if(e.persisted){suppressWarning=false;goingHome=false;$('gameShell').inert=false;}});
function row(rank,id,r){
 const tr=document.createElement('tr');if(id===user.uid)tr.className='mine';
 for(const t of [rank,validNickname(r.nickname)?r.nickname:'미설정',fmt(r.regions),fmt(r.score)]){const td=document.createElement('td');td.textContent=t;tr.append(td)}
 return tr;
}
let loadSeq=0;
async function loadRanking(){
 const seq=++loadSeq; $('rankRows').replaceChildren();$('rankMyPlace').textContent='조회 중…';status('랭킹 조회 중…');
 try{
  const [list,mine]=await Promise.all([getDocs(query(rankCollection,orderBy('rankKey','desc'),limit(50))),getDocFromServer(doc(rankCollection,user.uid))]);
  if(seq!==loadSeq)return;
  const rows=list.docs.filter(d=>valid(d.data()));let prev=null,place=0;
  rows.forEach((d,i)=>{const r=d.data();if(r.rankKey!==prev)place=i+1;prev=r.rankKey;$('rankRows').append(row(place,d.id,r))});
  if(!rows.length){const tr=document.createElement('tr'),td=document.createElement('td');td.colSpan=4;td.textContent='등록된 기록이 없습니다.';tr.append(td);$('rankRows').append(tr)}
  const r=mine.data();
  if(valid(r)){
   confirmed=Math.max(confirmed,r.rankKey);if(!best||r.rankKey>best.rankKey){best=record(r.regions,r.score);showBest()}
   const count=await getCountFromServer(query(rankCollection,where('rankKey','>',r.rankKey)));
   if(seq===loadSeq)$('rankMyPlace').textContent=fmt(count.data().count+1)+'위';
  }else $('rankMyPlace').textContent='아직 미등록';
  if(seq===loadSeq)status(best&&best.rankKey>confirmed?'미저장 최고 기록 · 다음 정식 저장 시 등록':'전체 상위 50명 · 공동 순위 적용');
 }catch(e){if(seq!==loadSeq)return;$('rankMyPlace').textContent='조회 불가';status(e.code==='permission-denied'?'Firebase 랭킹 규칙 적용 후 이용 가능':'랭킹 조회 실패 · 새로고침을 눌러주세요')}
}
$('rankBtn').onclick=()=>{if(!game)return;game.keysDown.clear();$('rankModal').classList.remove('hidden');showBest();loadRanking()};
$('rankClose').onclick=()=>{$('rankModal').classList.add('hidden');++loadSeq;game?.keysDown.clear()};
$('rankRefresh').onclick=loadRanking;
function startGame(){
 if(starting||!validNickname(nickname)||auth.currentUser?.uid!==user?.uid)return;
 starting=true;active=true;
 const proto=window.MinesEngine.prototype,hud=proto.updateHud,update=proto.update;
 proto.updateHud=function(){hud.call(this);queueRank(this)};
 proto.update=function(dt){if(!$('rankModal').classList.contains('hidden'))this.keysDown.clear();update.call(this,dt)};
 game=window.startMinesweeper();
 $('loginOverlay').classList.add('hidden');showBest();saveStatus('10분 자동 저장 · 수동 저장 가능');setInterval(()=>{void commit('auto');},AUTO_SAVE_MS);
}
function adoptRank(r){
 if(!valid(r))return;
 confirmed=Math.max(confirmed,r.rankKey);
 if(!best||r.rankKey>best.rankKey){best=record(r.regions,r.score)}
}
function promptName(){
 $('loginMessage').textContent='랭킹에 공개할 닉네임을 정해주세요.';
 $('nicknameForm').classList.remove('hidden');
 $('nicknameInput').focus();
}
$('nicknameForm').onsubmit=async e=>{
 e.preventDefault();
 if(!user||starting)return;
 const n=$('nicknameInput').value.trim().normalize('NFC');
 if(!validNickname(n)){$('nicknameError').textContent='한글·영문·숫자 1~8자만 입력하세요.';return}
 $('nicknameSubmit').disabled=true;$('nicknameError').textContent='저장 중…';
 try{
  const canonical=await claimName(db,user.uid,n);
  const ref=doc(rankCollection,user.uid);
  const saved=await runTransaction(db,async tx=>{
   const snap=await tx.get(ref),old=snap.data();
   if(valid(old)&&validNickname(old.nickname))return old;
   const current=valid(old)?record(old.regions,old.score):record(0,0);
   const next={...current,nickname:canonical};
   tx.set(ref,{...next,updatedAt:serverTimestamp()});
   return next;
  });
  if(auth.currentUser?.uid!==user.uid)return;
  nickname=saved.nickname;adoptRank(saved);startGame();
 }catch(e){
  console.error('Minesweeper nickname save failed:',e);
  $('nicknameError').textContent=e.code==='permission-denied'?'Firebase 닉네임 권한 설정 후 다시 시도하세요.':e.code==='unavailable'||e.code==='deadline-exceeded'||e.code==='auth/network-request-failed'?'저장 실패. 연결을 확인하고 다시 시도하세요.':'닉네임 저장에 실패했습니다. 다시 시도해 주세요.';
 }finally{$('nicknameSubmit').disabled=false}
};
$('nicknameInput').addEventListener('input',e=>{$('nicknameCount').textContent=Array.from(e.target.value.normalize('NFC')).length+'/8';$('nicknameError').textContent=''});
$('retryName').onclick=checkName;
async function checkName(){
 $('retryName').classList.add('hidden');$('loginMessage').textContent='닉네임 확인 중…';
 try{
  const common=await sharedName(db,user.uid);
  const s=await getDocFromServer(doc(rankCollection,user.uid)),r=s.data();
  if(auth.currentUser?.uid!==user.uid)return;
  adoptRank(r);
  if(valid(r)&&validNickname(r.nickname)){nickname=r.nickname;startGame()}
  else if(common){const saved=await runTransaction(db,async tx=>{const ref=doc(rankCollection,user.uid),old=(await tx.get(ref)).data();if(valid(old)&&validNickname(old.nickname))return old;const next={...(valid(old)?record(old.regions,old.score):record(0,0)),nickname:common};tx.set(ref,{...next,updatedAt:serverTimestamp()});return next;});nickname=saved.nickname;adoptRank(saved);startGame();}
  else promptName();
 }catch(e){
  $('loginMessage').textContent='닉네임 조회 실패. 연결 또는 Firebase 권한을 확인하세요.';
  $('retryName').classList.remove('hidden');
 }
}
onAuthStateChanged(auth,async u=>{
 if(!u){active=false;location.replace('../index.html');return}
 if(user){if(user.uid!==u.uid){active=false;location.reload()}return}
 user=u;window.minesSaveKey=prefKey();best=null;
 const local=readLocal(prefKey()),localRank=readLocal(bestKey());
 try{
  const ps=await getDocFromServer(prefRef()),p=ps.data()?.preferences;
  if(auth.currentUser?.uid!==u.uid)return;
  if(ps.exists()&&!validPrefs(p))throw Error('서버 저장 형식 오류');
  remoteToken=token(ps);committedPrefs=validPrefs(p)?prefsString(p):null;
  window.minesInitialPreferences=validPrefs(p)?normalizePrefs(p):null;
  if(local||localRank){legacyBackup={preferences:local,best:localRank};$('minesBackupBtn').hidden=false;}
  if(!ps.exists()&&validPrefs(local)&&confirm('서버 저장이 없습니다. 기존 기기 보석·스킨 기록을 이번 플레이에 불러올까요? 다음 정식 저장까지 서버에 반영되지 않습니다.'))window.minesInitialPreferences=normalizePrefs(local);
  cloudReady=true;saveStatus('계정 연결 · 10분 자동 저장');
 }catch(e){$('loginMessage').textContent='계정 저장 확인 실패 · 연결 후 다시 열어 주세요. 기존 기기 기록은 유지됩니다.';$('retryName').classList.remove('hidden');$('retryName').onclick=()=>location.reload();return;}
 if(auth.currentUser?.uid!==u.uid)return;
 await checkName();
},()=>{$('loginMessage').textContent='로그인 확인 실패. 게임 목록에서 다시 로그인하세요.'});

