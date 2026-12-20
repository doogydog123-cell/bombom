import {installHome,waitIdle} from '../bombom-home.js?v=1';
import {initializeApp} from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js';
import {getAuth,onAuthStateChanged} from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js';
import {getFirestore,doc,collection,getDocFromServer,getDocs,query,where,orderBy,limit,getCountFromServer,runTransaction,serverTimestamp} from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js';
import {sharedName,claimName,validName} from '../shared-nickname.js?v=1';
const app=initializeApp({apiKey:'AIzaSyCZt_8RUuoGWoZ0oB7wXxGAZIb5M5N_aKw',authDomain:'bombom-games.firebaseapp.com',projectId:'bombom-games',storageBucket:'bombom-games.firebasestorage.app',messagingSenderId:'906260317001',appId:'1:906260317001:web:e289435785ec4ec0c55098'});
const auth=getAuth(app),db=getFirestore(app),$=id=>document.getElementById(id),game=window.FishbunGame;
const BOARDS={normal:'노멀',burning:'버닝',rush:'러쉬',diary:'호칭',training:'수련'},BASE=1e9;
const SAVE_INTERVAL_MS=600000;
let user=null,nickname='',epoch=0,ready=false,revision=0,ack=null,saving=false,conflict=false,timer=null,rankPending={},committedRanks={},board='normal',viewSeq=0,homeUntil=0,homePending=false;
const active=()=>ready&&!!user&&auth.currentUser?.uid===user.uid;
const state=t=>$('fb-state').textContent=t;
const status=t=>$('fb-rank-status').textContent=t;
const saveRef=uid=>doc(db,'users',uid,'saves','fishbun');
const rankCol=b=>collection(db,'fishbunRankings',b,'players');
const localKey=(uid,k)=>`fishbun.online.v1:${uid}:${k}`;
const localRead=(uid,k)=>{try{return JSON.parse(localStorage.getItem(localKey(uid,k))||'null')}catch{return null}};
const localWrite=(uid,k,v)=>{try{localStorage.setItem(localKey(uid,k),JSON.stringify(v));return true}catch{return false}};
const isInt=(v,min,max)=>Number.isSafeInteger(v)&&v>=min&&v<=max;
const validSnapshot=s=>s?.version===2&&s.profile&&typeof s.profile==='object'&&Array.isArray(s.profile.best);
const parseSnapshot=s=>{try{let p=JSON.parse(s);return validSnapshot(p)?p:null}catch{return null}};
function gate(text,retry=false){$('fb-auth-message').textContent=text;$('fb-retry').hidden=!retry;}
$('fb-retry').onclick=()=>location.reload();
// Session progress is never written to localStorage or Firestore by ordinary actions.
function queueSave(snapshot){return active()&&!!parseSnapshot(snapshot);}
function syncState(text){state(text);}
async function flushSave(value,token){
 if(!active()||conflict||token!==epoch||!parseSnapshot(value))throw Error('저장할 수 없는 계정 또는 데이터입니다.');
 if(value===ack)return;
 const uid=user.uid,expected=revision;
 const next=await runTransaction(db,async tx=>{const ref=saveRef(uid),s=await tx.get(ref),rev=s.data()?.revision??0;if(rev!==expected)throw Error('FISHBUN_CONFLICT');if(token!==epoch||!active())throw Error('계정 연결 변경');tx.set(ref,{version:2,revision:rev+1,snapshot:value,updatedAt:serverTimestamp()});return rev+1});
 if(token!==epoch||!active())throw Error('계정 연결 변경');
 revision=next;ack=value;
 // Only acknowledged checkpoints are cached; login always restores the server.
 localWrite(uid,'checkpoint-v2',{revision,snapshot:value});
}
function mergeRank(target,b,r){if(!target[b]||target[b].rankKey<r.rankKey)target[b]=r;}
async function checkpoint(reason){
 if(!['manual','auto','home'].includes(reason)||!active()||conflict||homePending)return false;
 if(reason==='auto'&&(document.hidden||saving))return false;
 const token=epoch;let ownsSave=false;
 if(reason==='home'){homePending=true;game.pauseForHome();}
 try{
  while(saving)await waitIdle(()=>saving);
  if(token!==epoch||!active()||conflict||(homePending&&reason!=='home')||(reason==='auto'&&document.hidden))return false;
  if(!navigator.onLine){syncState('오프라인 · 저장 실패');return false;}
  saving=true;ownsSave=true;
  const value=game.snapshot(),batch={...rankPending};
  syncState('계정 저장 중…');
  await flushSave(value,token);
  if(token!==epoch||!active())return false;
  for(const [b,r] of Object.entries(batch)){mergeRank(committedRanks,b,r);if(rankPending[b]?.rankKey===r.rankKey)delete rankPending[b];}
  // Rank backlog contains only results covered by a successful account checkpoint.
  localWrite(user.uid,'committed-ranks-v2',committedRanks);
  const ranked=await flushRanks(token);
  if(token!==epoch||!active())return false;
  syncState(ranked?'계정 저장 완료':'계정 저장 완료 · 랭킹 다음 저장 시 재시도');
  if(reason==='home')homeUntil=Date.now()+10000;
  return true;
 }catch(e){if(token===epoch){if(e.message==='FISHBUN_CONFLICT'){conflict=true;syncState('다른 기기 저장 충돌 · 저장 중지');alert('다른 기기에서 저장한 기록이 있습니다. 자동 덮어쓰지 않습니다. 현재 진행은 이 탭에만 남아 있습니다.');}else syncState('계정 저장 실패 · 다음 저장 시 재시도');}return false;}
 finally{if(token===epoch){if(ownsSave)saving=false;if(reason==='home')homePending=false;}}
}
function validRecord(b,r){if(!r||!isInt(r.score,0,BASE-1)||!isInt(r.stage,0,18)||!Number.isSafeInteger(r.rankKey))return false;return b==='diary'?r.stage>=1&&r.rankKey===r.stage*BASE+r.score:r.stage===0&&r.rankKey===r.score&&r.score>0}
function addRank(b,score,stage=0){const r={score,stage,rankKey:stage*BASE+score};if(!validRecord(b,r))return;mergeRank(rankPending,b,r)}
function record(g,p){if(!active()||conflict||g?.tutorial||g?.rankAccount!==user.uid||!g.over||!isInt(g.mode,0,2))return;if(!isInt(g.score,1,BASE-1)||!Number.isFinite(g.elapsed)||g.elapsed<=0)return;addRank(['normal','burning','rush'][g.mode],g.score);addRank('diary',p.xp,p.title+1);addRank('training',p.burnCount)}
async function flushRanks(token){
 const uid=user.uid,nick=nickname;
 try{for(const [b,r] of Object.entries({...committedRanks})){
  if(token!==epoch||!active())return false;
  if(!Object.hasOwn(BOARDS,b)||!validRecord(b,r)){delete committedRanks[b];continue;}
  await runTransaction(db,async tx=>{const ref=doc(rankCol(b),uid),s=await tx.get(ref),old=s.data();if(token!==epoch||!active())throw Error('계정 연결 변경');if(old&&old.rankKey>=r.rankKey)return;tx.set(ref,{...r,nickname:nick,updatedAt:serverTimestamp()})});
  if(token!==epoch||!active())return false;
  if(committedRanks[b]?.rankKey===r.rankKey)delete committedRanks[b];
  localWrite(uid,'committed-ranks-v2',committedRanks);
 }return true;}catch(e){console.warn('Fishbun ranking checkpoint',e);return false;}
}
function format(b,r){return b==='diary'?`호칭 ${r.stage}/18 · XP ${r.score.toLocaleString('ko-KR')}`:r.score.toLocaleString('ko-KR')+(b==='training'?'개':'점')}
async function getPlace(b,uid){const mine=(await getDocFromServer(doc(rankCol(b),uid))).data();if(!validRecord(b,mine))return {mine:null,place:0,total:0};const col=rankCol(b);const [higher,earlier,total]=await Promise.all([getCountFromServer(query(col,where('rankKey','>',mine.rankKey))),getCountFromServer(query(col,where('rankKey','==',mine.rankKey),where('updatedAt','<',mine.updatedAt))),getCountFromServer(col)]);return {mine,place:1+higher.data().count+earlier.data().count,total:total.data().count}}
async function refresh(){if(!active())return;const seq=++viewSeq,b=board,uid=user.uid;status('랭킹 조회 중…');$('fb-rows').replaceChildren();$('fb-mine').textContent='내 기록 조회 중…';try{const [list,own]=await Promise.all([getDocs(query(rankCol(b),orderBy('rankKey','desc'),orderBy('updatedAt','asc'),limit(50))),getPlace(b,uid)]);if(seq!==viewSeq||!active()||user.uid!==uid)return;let prev=null,place=0;list.docs.forEach((d,i)=>{const r=d.data();if(!validRecord(b,r))return;const key=`${r.rankKey}:${r.updatedAt?.seconds}:${r.updatedAt?.nanoseconds}`;if(key!==prev)place=i+1;prev=key;const tr=document.createElement('tr');if(d.id===uid)tr.className='mine';for(const value of [place,r.nickname,format(b,r)]){const td=document.createElement('td');td.textContent=value;tr.append(td)}$('fb-rows').append(tr)});$('fb-mine').textContent=own.mine?`내 기록: ${own.place}위 / ${own.total}명 · ${format(b,own.mine)}`:'아직 등록된 기록 없음';status(list.empty?'등록된 기록이 없습니다.':'상위 50명 · 동점은 최초 달성 우선');if(b==='normal'&&own.mine&&!conflict&&game.grantKui(own.place,own.total))status('쿠이 획득 또는 진화 조건 달성!');}catch(e){if(seq===viewSeq)status(e.code==='permission-denied'?'Firestore 랭킹 규칙을 적용해 주세요.':e.code==='failed-precondition'?'Firestore 복합 색인을 생성해 주세요.':'랭킹 조회 실패 · 다시 시도해 주세요.')}}
for(const [b,label] of Object.entries(BOARDS)){let btn=document.createElement('button');btn.textContent=label;btn.type='button';btn.setAttribute('aria-pressed',String(b===board));btn.onclick=()=>{board=b;for(const el of $('fb-tabs').children)el.setAttribute('aria-pressed',String(el===btn));refresh()};$('fb-tabs').append(btn)}
$('fb-close').onclick=()=>$('fb-rank').close();$('fb-refresh').onclick=refresh;$('fb-rank').addEventListener('close',()=>{viewSeq++});
function openRank(){if(!active())return;if(!$('fb-rank').open)$('fb-rank').showModal();refresh()}
window.FishbunOnline={queueSave,record,openRank,checkpoint};
async function activate(uid,token){
 const cloud=(await getDocFromServer(saveRef(uid))).data();if(token!==epoch||auth.currentUser?.uid!==uid)return;
 revision=cloud?.revision??0;const remote=parseSnapshot(cloud?.snapshot);
 if(cloud&&(!remote||!Number.isSafeInteger(revision)||revision<1))throw Error('서버 저장 형식 오류');
 ack=cloud?.snapshot??null;conflict=false;rankPending={};
 // Legacy journal/ranks and bungeo snapshots are preserved untouched, not replayed.
 committedRanks=localRead(uid,'committed-ranks-v2')||{};
 if(typeof committedRanks!=='object'||Array.isArray(committedRanks))committedRanks={};
 for(const b of Object.keys(committedRanks))if(!Object.hasOwn(BOARDS,b)||!validRecord(b,committedRanks[b]))delete committedRanks[b];
 ready=true;game.activate(uid,remote);syncState('계정 연결 · 10분 자동 저장');
 clearInterval(timer);timer=setInterval(()=>{if(!document.hidden)void checkpoint('auto')},SAVE_INTERVAL_MS);
}
$('fb-name-form').onsubmit=async e=>{e.preventDefault();const u=user,token=epoch,n=$('fb-name').value.trim().normalize('NFC');if(!u||!validName(n))return;const btn=e.currentTarget.querySelector('button');btn.disabled=true;try{const canonical=await claimName(db,u.uid,n);if(token!==epoch)return;nickname=canonical;$('fb-name-form').hidden=true;await activate(u.uid,token)}catch(e){if(token===epoch)gate('닉네임/저장 연결 실패 · '+(e.code||e.message),true)}finally{btn.disabled=false}};
onAuthStateChanged(auth,async u=>{const token=++epoch;ready=false;clearInterval(timer);saving=false;ack=null;rankPending={};committedRanks={};conflict=false;homeUntil=0;homePending=false;game.lock();user=u;nickname='';$('fb-name-form').hidden=true;if(!u){gate('봄봄게임즈 메인에서 Google 계정으로 로그인하세요.',true);return}gate('공통 닉네임과 저장 기록 확인 중…');try{const name=await sharedName(db,u.uid);if(token!==epoch)return;if(!validName(name)){$('fb-name-form').hidden=false;gate('랭킹에서 사용할 공통 닉네임을 설정하세요.');return}nickname=name;await activate(u.uid,token)}catch(e){if(token===epoch)gate('계정 연결 실패 · '+(e.code||e.message),true)}});
// Closing, refresh, pagehide, tab switches and reconnect never initiate writes.
window.addEventListener('beforeunload',e=>{if(active()&&Date.now()>=homeUntil){e.preventDefault();e.returnValue='';}});
for(const event of ['pointerdown','keydown','pageshow'])window.addEventListener(event,()=>{homeUntil=0;},true);
installHome({ready:()=>active()&&!conflict,save:async()=>{if(!await checkpoint('home'))throw Error('계정 저장을 확인하지 못했습니다. 네트워크 또는 저장 충돌 상태를 확인해 주세요.');return true;}});
