import {installHome} from '../bombom-home.js?v=1';
import {sharedName,claimName,validName} from '../shared-nickname.js?v=1';
import {initializeApp} from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js';
import {getAuth,onAuthStateChanged} from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js';
import {getFirestore,doc,collection,getDoc,getDocs,query,orderBy,limit,where,getCountFromServer,runTransaction,serverTimestamp} from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js';
const config={apiKey:"AIzaSyCZt_8RUuoGWoZ0oB7wXxGAZIb5M5N_aKw",authDomain:"bombom-games.firebaseapp.com",projectId:"bombom-games",storageBucket:"bombom-games.firebasestorage.app",messagingSenderId:"906260317001",appId:"1:906260317001:web:e289435785ec4ec0c55098"};
const auth=getAuth(initializeApp(config)),db=getFirestore(),game=window.HyperOlympic,$=id=>document.getElementById(id);
const boards=[...game.events.map(e=>({id:e.id,name:e.name,e})),{id:'vol1',name:'1탄 종합',vol:1},{id:'vol2',name:'2탄 종합',vol:2},{id:'total',name:'통합 종합',vol:0}];
const AUTO_SAVE_MS=10*60*1000;
let user=null,nickname='',ready=false,busy=false,dirty=false,seq=0,committed={},tail=Promise.resolve(),homeLeaving=false,autoTimer=null;
const same=(a,b)=>game.events.every(e=>a[e.id]===b[e.id]);
const status=s=>{$('onlineStatus').textContent=s};
const bounds={dash:[1,12000],hurdle:[1,12000],swim:[1,12000],long:[1,3000],javelin:[1,20000],hammer:[1,20000],high:[1,250],triple:[1,4000],pole:[1,550],weight:[100,280],skeet:[0,50000],horse:[0,10000],archery:[0,13800]};
function encode(e,n){return Math.round(n*(e.unit==='m'||e.unit==='s'?100:1))}
function decode(e,n){return n/(e.unit==='m'||e.unit==='s'?100:1)}
function clean(r){const o={};for(const e of game.events){const n=r?.[e.id],v=encode(e,n);if(Number.isFinite(n)&&Number.isInteger(v)&&v>=bounds[e.id][0]&&v<=bounds[e.id][1])o[e.id]=decode(e,v)}return o}
function merge(a,b){const o=clean(a);for(const e of game.events){const n=clean(b)[e.id];if(n!=null&&(o[e.id]==null||(e.low?n<o[e.id]:n>o[e.id])))o[e.id]=n}return o}
const saveRef=()=>doc(db,'users',user.uid,'saves','hyperolympic');
const boardRef=b=>collection(db,'hyperOlympicRankings',b.id,'players');
const key=()=> 'hyperolympic-v1:'+user.uid;
function readLocal(){try{return clean(JSON.parse(localStorage.getItem(key())||'{}'))}catch{return {}}}
function writeLocal(r){try{localStorage.setItem(key(),JSON.stringify(r));return true}catch{return false}}
function value(b,r){if(b.e){const n=r[b.id];return n==null?null:encode(b.e,n)}return game.events.filter(e=>!b.vol||e.vol===b.vol).reduce((a,e)=>a+game.points(e,r[e.id]),0)}
function order(b,n){return b.e?.low?100000-n:n}
function valid(b,d){if(!d||!validName(d.nickname)||!Number.isInteger(d.score)||d.rankKey!==order(b,d.score))return false;const [min,max]=b.e?bounds[b.id]:[0,b.id==='vol1'?6000:b.id==='vol2'?7000:13000];return d.score>=min&&d.score<=max}
function saveStatus(message){
 status(message);$('saveState').textContent=message;
 for(const id of ['manualSave','manualSaveGame']){$(id).disabled=!ready||busy;$(id).title=message;}
 $('manualSaveGame').textContent=busy?'저장 중…':dirty?'💾 저장 *':'💾 저장';
}
// A completed record updates RAM only. No localStorage or network write here.
function changed(r){if(!ready)return false;dirty=!same(clean(r),committed);if(!busy)saveStatus(dirty?'미저장 기록 · 수동 / 홈 / 10분 자동 저장':'계정 기록 저장 완료');return true;}
game.onSave=changed;
async function flush(reason){
 if(!['manual','auto','home'].includes(reason))throw Error('허용되지 않은 저장 요청');
 if(!ready||auth.currentUser?.uid!==user?.uid)throw Error('계정 연결을 확인해 주세요.');
 if(reason==='auto'&&(document.hidden||busy||!dirty||navigator.onLine===false))return false;
 if(navigator.onLine===false)throw Error('인터넷 연결을 확인한 뒤 다시 저장하세요.');
 busy=true;saveStatus('계정 기록 · 랭킹 저장 중…');
 const uid=user.uid,candidate=clean(game.records()),ref=saveRef(),name=nickname;
 try{
  const saved=await runTransaction(db,async tx=>{
   if(!ready||auth.currentUser?.uid!==uid)throw Error('계정 변경');
   const snap=await tx.get(ref),r=merge(snap.data()?.records,candidate);
   const active=boards.filter(b=>value(b,r)!=null&&(!b.e?Object.keys(r).length>0:true));
   const refs=active.map(b=>doc(boardRef(b),uid));const old=await Promise.all(refs.map(ref=>tx.get(ref)));
   if(!ready||auth.currentUser?.uid!==uid)throw Error('계정 변경');
   tx.set(ref,{version:1,records:r,updatedAt:serverTimestamp()});
   active.forEach((b,i)=>{const score=value(b,r),rankKey=order(b,score),d=old[i].data();if(!valid(b,d)||rankKey>d.rankKey||(rankKey===d.rankKey&&d.nickname!==name))tx.set(refs[i],{score,rankKey,nickname:name,updatedAt:serverTimestamp()})});
   return r;
  });
  if(!ready||auth.currentUser?.uid!==uid)throw Error('계정 변경');
  // Save only the confirmed snapshot, not records earned during the transaction.
  committed=clean(saved);const current=merge(game.records(),committed);game.adopt(current);const localOK=writeLocal(committed);
  dirty=!same(current,committed);busy=false;
  saveStatus(dirty?'저장 완료 · 이후 신기록은 미저장':localOK?'계정 저장 · 랭킹 동기화 완료':'서버 저장 완료 · 기기 캐시 저장 불가');
  return true;
 }catch(e){dirty=!same(clean(game.records()),committed);busy=false;saveStatus('저장 실패 · 기록은 현재 세션에 유지');throw e;}
 finally{busy=false;}
}
function checkpoint(reason){
 if(reason==='auto'&&(document.hidden||busy||!dirty||navigator.onLine===false||homeLeaving))return Promise.resolve(false);
 const job=tail.then(()=>flush(reason));tail=job.catch(()=>{});return job;
}
async function manualSave(){try{await checkpoint('manual');}catch(e){saveStatus('저장 실패 · 수동 저장으로 다시 시도하세요.');alert('저장하지 못했습니다. 인터넷 연결 및 계정 상태를 확인해 주세요.');}}
$('manualSave').onclick=$('manualSaveGame').onclick=manualSave;
window.addEventListener('beforeunload',e=>{if(ready&&!homeLeaving&&(dirty||busy||game.inProgress?.())){e.preventDefault();e.returnValue='';}});
for(const type of ['pointerdown','keydown','pageshow'])window.addEventListener(type,()=>{homeLeaving=false;},{capture:true});
const select=$('rankBoard');for(const b of boards){const o=document.createElement('option');o.value=b.id;o.textContent=b.name;select.append(o)}select.value='total';
function showValue(b,v){return b.e?game.format(b.e,decode(b.e,v)):v.toLocaleString('ko-KR')+'점'}
async function loadRank(){
 if(!ready)return;const n=++seq,b=boards.find(b=>b.id===select.value);$('onlineRows').replaceChildren();$('myRank').textContent='조회 중…';
 try{const [list,mine]=await Promise.all([getDocs(query(boardRef(b),orderBy('rankKey','desc'),limit(50))),getDoc(doc(boardRef(b),user.uid))]);if(n!==seq)return;
 let last=null,place=0;const docs=list.docs.filter(d=>valid(b,d.data()));
 docs.forEach((d,i)=>{const r=d.data();if(r.rankKey!==last)place=i+1;last=r.rankKey;const row=document.createElement('div');row.className='rankline';if(d.id===user.uid)row.style.color='#f7cf63';const label=document.createElement('span');label.textContent=place+'위 · '+r.nickname;const val=document.createElement('strong');val.textContent=showValue(b,r.score);row.append(label,val);$('onlineRows').append(row)});
 if(!docs.length)$('onlineRows').textContent='등록된 기록이 없습니다.';
 if(valid(b,mine.data())){const c=await getCountFromServer(query(boardRef(b),where('rankKey','>',mine.data().rankKey)));if(n===seq)$('myRank').textContent=(c.data().count+1)+'위 · '+showValue(b,mine.data().score)}else $('myRank').textContent='아직 미등록';
 }catch(e){if(n===seq){$('myRank').textContent='조회 불가';$('onlineRows').textContent=e.code==='permission-denied'?'Firebase 랭킹 규칙 적용 후 이용 가능':'랭킹 조회 실패 · 다시 시도하세요.'}}
}
select.onchange=loadRank;$('rankRefreshOnline').onclick=loadRank;$('rank').addEventListener('click',loadRank);
async function enter(){
 const uid=user.uid;let r=readLocal(),remote={},remoteOK=true;
 try{remote=clean((await getDoc(saveRef())).data()?.records);r=merge(r,remote);}catch(e){remoteOK=false;}
 if(auth.currentUser?.uid!==uid)return;
 // Legacy device records are already persisted; retain them without writing on login.
 committed=remote;game.adopt(r);dirty=!same(r,remote);ready=true;$('gateOlympic').hidden=true;$('main').inert=false;$('accountOlympic').textContent=nickname;
 saveStatus(!remoteOK?'계정 조회 실패 · 기존 기기 기록 사용':dirty?'기존 기기 기록 · 다음 지정 저장 시 동기화':'계정 연결 완료 · 자동 저장 10분');
 if(autoTimer===null)autoTimer=setInterval(()=>{checkpoint('auto').catch(()=>{});},AUTO_SAVE_MS);
}
async function checkName(){
 $('gateMessage').textContent='공통 닉네임 확인 중…';$('nameOlympic').hidden=true;
 try{nickname=await sharedName(db,user.uid);if(auth.currentUser?.uid!==user.uid)return;if(validName(nickname)){await enter()}else{$('gateMessage').textContent='공통 닉네임을 설정해 주세요. 한 번 설정하면 변경할 수 없습니다.';$('nameOlympic').hidden=false}}
 catch(e){$('gateMessage').textContent='닉네임 확인 실패 · 연결 또는 Firebase 권한을 확인하고 재시도하세요.';$('gateRetry').hidden=false}
}
$('gateRetry').onclick=()=>{if(user)checkName();else location.reload()};
$('nameOlympic').onsubmit=async e=>{e.preventDefault();const name=$('nickOlympic').value.trim().normalize('NFC');if(!validName(name)){$('gateMessage').textContent='한글·영문·숫자 1~8자만 입력하세요.';return}const btn=$('nameOlympic').querySelector('button');btn.disabled=true;try{nickname=await claimName(db,user.uid,name);await enter()}catch(e){$('gateMessage').textContent='닉네임 저장 실패 · 다시 시도하세요.'}finally{btn.disabled=false}};
onAuthStateChanged(auth,u=>{if(!u){ready=false;location.replace('../index.html');return}if(user&&user.uid!==u.uid){ready=false;location.reload();return}if(user)return;user=u;checkName()},()=>{$('gateMessage').textContent='로그인 확인 실패 · 게임 목록에서 다시 로그인하세요.';$('gateRetry').hidden=false});
installHome({ready:()=>ready,warning:"완료한 경기의 기록을 저장합니다. 진행 중인 경기는 재개되지 않습니다.",save:async()=>{
 game.pauseForHome?.();await checkpoint('home');
 if(dirty)throw Error('새 기록이 생겼습니다. 다시 저장해 주세요.');
 homeLeaving=true;setTimeout(()=>{homeLeaving=false;},5000);
}});
