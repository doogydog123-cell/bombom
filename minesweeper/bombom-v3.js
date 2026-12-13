import {initializeApp} from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js';
import {getAuth,onAuthStateChanged} from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js';
import {getFirestore,doc,collection,getDoc,getDocs,query,orderBy,limit,where,getCountFromServer,runTransaction,setDoc,serverTimestamp} from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js';

const config={apiKey:"AIzaSyCZt_8RUuoGWoZ0oB7wXxGAZIb5M5N_aKw",authDomain:"bombom-games.firebaseapp.com",projectId:"bombom-games",storageBucket:"bombom-games.firebasestorage.app",messagingSenderId:"906260317001",appId:"1:906260317001:web:e289435785ec4ec0c55098"};
const auth=getAuth(initializeApp(config)),db=getFirestore(),$=id=>document.getElementById(id);
const rankCollection=collection(db,'minesweeperRankings');
const BASE=1000000000;
const valid=r=>r&&Number.isInteger(r.regions)&&r.regions>=0&&r.regions<=1000000&&Number.isInteger(r.score)&&r.score>=0&&r.score<BASE&&r.rankKey===r.regions*BASE+r.score;
const record=(regions,score)=>({regions,score,rankKey:regions*BASE+score});
const validNickname=n=>typeof n==='string'&&/^[가-힣A-Za-z0-9]{1,8}$/.test(n);
let nickname=null,starting=false;
let user=null,game=null,best=null,confirmed=-1,rankBusy=false,rankTimer=0,prefsTimer=0,prefsBusy=false,prefsDirty=false,cloudReady=false,active=false;
const fmt=n=>Number(n).toLocaleString('ko-KR');
const status=s=>{$('rankStatus').textContent=s;};
const prefKey=()=> 'infinite_minesweeper_save_v1:'+user.uid;
const bestKey=()=> 'minesweeper_best_v1:'+user.uid;
function readLocal(key){try{return JSON.parse(localStorage.getItem(key))}catch{return null}}
function writeLocal(key,value){try{localStorage.setItem(key,JSON.stringify(value))}catch{}}
function showBest(){ $('rankName').textContent=nickname||'—'; $('rankBest').textContent=best?fmt(best.regions)+'개 · '+fmt(best.score)+'점':'아직 기록 없음'; }
function queueRank(g){
 if(!active||!user)return;
 const r=record(g.clearedRegionsCount,g.score);
 if(!valid(r)||r.score===0||best&&r.rankKey<=best.rankKey)return;
 best=r;writeLocal(bestKey(),best);showBest();
 clearTimeout(rankTimer);rankTimer=setTimeout(flushRank,1200);
}
async function flushRank(){
 if(!active||!user||!best||rankBusy||best.rankKey<=confirmed)return;
 rankBusy=true; const candidate=best;
 try{
  const ref=doc(rankCollection,user.uid);
  const saved=await runTransaction(db,async tx=>{
   const snap=await tx.get(ref),old=snap.data();
   if(valid(old)&&validNickname(old.nickname)&&old.rankKey>=candidate.rankKey)return old;
   const next={...candidate,nickname:validNickname(old?.nickname)?old.nickname:nickname};
   tx.set(ref,{...next,updatedAt:serverTimestamp()});return next;
  });
  confirmed=Math.max(confirmed,saved.rankKey);
  if(!best||saved.rankKey>best.rankKey){best=record(saved.regions,saved.score);writeLocal(bestKey(),best)}
  showBest();status('최고 기록 저장 완료');
 }catch(e){status(e.code==='permission-denied'?'랭킹 권한 설정 대기 중 · 기록은 기기에 보관':'랭킹 동기화 실패 · 자동 재시도');}
 finally{rankBusy=false;if(best&&best.rankKey>confirmed){clearTimeout(rankTimer);rankTimer=setTimeout(flushRank,15000)}}
}
function queuePrefs(){if(!active||!cloudReady)return;prefsDirty=true;clearTimeout(prefsTimer);prefsTimer=setTimeout(flushPrefs,1600)}
async function flushPrefs(){
 if(!active||!user||!cloudReady||!prefsDirty||prefsBusy)return;
 const data=readLocal(prefKey());if(!data)return;
 prefsDirty=false;prefsBusy=true;
 try{await setDoc(doc(db,'users',user.uid,'saves','minesweeper'),{version:1,preferences:data,updatedAt:serverTimestamp()});$('cloudState').textContent='계정 저장 연동'}
 catch{prefsDirty=true;$('cloudState').textContent='기기 저장 · 동기화 재시도'}
 finally{prefsBusy=false;if(prefsDirty){clearTimeout(prefsTimer);prefsTimer=setTimeout(flushPrefs,15000)}}
}
function row(rank,id,r){
 const tr=document.createElement('tr');if(id===user.uid)tr.className='mine';
 for(const t of [rank,validNickname(r.nickname)?r.nickname:'미설정',fmt(r.regions),fmt(r.score)]){const td=document.createElement('td');td.textContent=t;tr.append(td)}
 return tr;
}
let loadSeq=0;
async function loadRanking(){
 const seq=++loadSeq; $('rankRows').replaceChildren();$('rankMyPlace').textContent='조회 중…';status('랭킹 조회 중…');
 try{
  await flushRank();
  const [list,mine]=await Promise.all([getDocs(query(rankCollection,orderBy('rankKey','desc'),limit(50))),getDoc(doc(rankCollection,user.uid))]);
  if(seq!==loadSeq)return;
  const rows=list.docs.filter(d=>valid(d.data()));let prev=null,place=0;
  rows.forEach((d,i)=>{const r=d.data();if(r.rankKey!==prev)place=i+1;prev=r.rankKey;$('rankRows').append(row(place,d.id,r))});
  if(!rows.length){const tr=document.createElement('tr'),td=document.createElement('td');td.colSpan=4;td.textContent='등록된 기록이 없습니다.';tr.append(td);$('rankRows').append(tr)}
  const r=mine.data();
  if(valid(r)){
   if(validNickname(r.nickname)){nickname=r.nickname;showBest()}
   confirmed=Math.max(confirmed,r.rankKey);if(!best||r.rankKey>best.rankKey){best=record(r.regions,r.score);writeLocal(bestKey(),best);showBest()}
   const count=await getCountFromServer(query(rankCollection,where('rankKey','>',r.rankKey)));
   if(seq===loadSeq)$('rankMyPlace').textContent=fmt(count.data().count+1)+'위';
  }else $('rankMyPlace').textContent='아직 미등록';
  if(seq===loadSeq)status(best&&best.rankKey>confirmed?'최고 기록 동기화 중…':'전체 상위 50명 · 공동 순위 적용');
 }catch(e){if(seq!==loadSeq)return;$('rankMyPlace').textContent='조회 불가';status(e.code==='permission-denied'?'Firebase 랭킹 규칙 적용 후 이용 가능':'랭킹 조회 실패 · 새로고침을 눌러주세요')}
}
$('rankBtn').onclick=()=>{if(!game)return;game.keysDown.clear();$('rankModal').classList.remove('hidden');showBest();loadRanking()};
$('rankClose').onclick=()=>{$('rankModal').classList.add('hidden');$('renameForm').classList.add('hidden');++loadSeq;game?.keysDown.clear()};
$('rankRefresh').onclick=loadRanking;
$('rankEditName').onclick=()=>{
 $('renameForm').classList.remove('hidden');
 $('renameInput').value=nickname||'';
 $('renameError').textContent='';
 $('renameInput').focus();
};
$('renameCancel').onclick=()=>{$('renameForm').classList.add('hidden')};
$('renameForm').onsubmit=async e=>{
 e.preventDefault();
 const n=$('renameInput').value.trim().normalize('NFC');
 if(!active||!user||$('renameSubmit').disabled)return;
 if(!validNickname(n)){$('renameError').textContent='한글·영문·숫자 1~8자만 입력하세요.';return}
 if(n===nickname){$('renameForm').classList.add('hidden');return}
 $('renameSubmit').disabled=true;$('renameCancel').disabled=true;
 $('renameError').textContent='저장 중…';
 try{
  const ref=doc(rankCollection,user.uid);
  const saved=await runTransaction(db,async tx=>{
   const snap=await tx.get(ref),old=snap.data();
   if(!valid(old))throw Error('record missing');
   const next={...record(old.regions,old.score),nickname:n};
   tx.set(ref,{...next,updatedAt:serverTimestamp()});return next;
  });
  if(auth.currentUser?.uid!==user.uid)return;
  nickname=saved.nickname;adoptRank(saved);showBest();
  $('renameForm').classList.add('hidden');
  await loadRanking();
 }catch(e){$('renameError').textContent=e.code==='permission-denied'?'Firebase 닉네임 변경 권한을 적용해주세요.':'저장 실패. 다시 시도하세요.'}
 finally{$('renameSubmit').disabled=false;$('renameCancel').disabled=false}
};
window.addEventListener('online',()=>{flushRank();flushPrefs()});
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden'){flushRank();flushPrefs()}});
function startGame(){
 if(starting||!validNickname(nickname)||auth.currentUser?.uid!==user?.uid)return;
 starting=true;active=true;
 const proto=window.MinesEngine.prototype,save=proto.savePersistentData,hud=proto.updateHud,update=proto.update;
 proto.savePersistentData=function(){save.call(this);queuePrefs()};
 proto.updateHud=function(){hud.call(this);queueRank(this)};
 proto.update=function(dt){if(!$('rankModal').classList.contains('hidden'))this.keysDown.clear();update.call(this,dt)};
 game=window.startMinesweeper();
 $('loginOverlay').classList.add('hidden');showBest();flushRank();
}
function adoptRank(r){
 if(!valid(r))return;
 confirmed=Math.max(confirmed,r.rankKey);
 if(!best||r.rankKey>best.rankKey){best=record(r.regions,r.score);writeLocal(bestKey(),best)}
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
  const ref=doc(rankCollection,user.uid);
  const saved=await runTransaction(db,async tx=>{
   const snap=await tx.get(ref),old=snap.data();
   if(valid(old)&&validNickname(old.nickname))return old;
   const current=valid(old)?record(old.regions,old.score):record(0,0);
   const next={...current,nickname:n};
   tx.set(ref,{...next,updatedAt:serverTimestamp()});
   return next;
  });
  if(auth.currentUser?.uid!==user.uid)return;
  nickname=saved.nickname;adoptRank(saved);startGame();
 }catch(e){
  $('nicknameError').textContent=e.code==='permission-denied'?'Firebase 닉네임 권한 설정 후 다시 시도하세요.':'저장 실패. 연결을 확인하고 다시 시도하세요.';
 }finally{$('nicknameSubmit').disabled=false}
};
$('nicknameInput').addEventListener('input',e=>{$('nicknameCount').textContent=Array.from(e.target.value.normalize('NFC')).length+'/8';$('nicknameError').textContent=''});
$('retryName').onclick=checkName;
async function checkName(){
 $('retryName').classList.add('hidden');$('loginMessage').textContent='닉네임 확인 중…';
 try{
  const s=await getDoc(doc(rankCollection,user.uid)),r=s.data();
  if(auth.currentUser?.uid!==user.uid)return;
  adoptRank(r);
  if(valid(r)&&validNickname(r.nickname)){nickname=r.nickname;startGame()}
  else promptName();
 }catch(e){
  $('loginMessage').textContent='닉네임 조회 실패. 연결 또는 Firebase 권한을 확인하세요.';
  $('retryName').classList.remove('hidden');
 }
}
onAuthStateChanged(auth,async u=>{
 if(!u){active=false;location.replace('../index.html');return}
 if(user){if(user.uid!==u.uid){active=false;location.reload()}return}
 user=u;window.minesSaveKey=prefKey();best=readLocal(bestKey());if(!valid(best))best=null;
 try{
  const s=await getDoc(doc(db,'users',u.uid,'saves','minesweeper'));const p=s.data()?.preferences;
  if(p&&Number.isFinite(p.gems)&&Array.isArray(p.unlockedSkins))writeLocal(prefKey(),p);
  cloudReady=true;$('cloudState').textContent='계정 저장 연동';
 }catch{$('cloudState').textContent='기기 저장 · 재접속 시 계정 확인'}
 if(auth.currentUser?.uid!==u.uid)return;
 await checkName();
},()=>{$('loginMessage').textContent='로그인 확인 실패. 게임 목록에서 다시 로그인하세요.'});
