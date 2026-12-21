import {sharedName,claimName,validName} from '../shared-nickname.js?v=1';
import {initializeApp} from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js';
import {getAuth,setPersistence,browserLocalPersistence,onAuthStateChanged} from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js';
import {getFirestore,doc,getDocFromServer,getDocsFromServer,collection,query,orderBy,limit,runTransaction,serverTimestamp} from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js';
const config={apiKey:"AIzaSyCZt_8RUuoGWoZ0oB7wXxGAZIb5M5N_aKw",authDomain:"bombom-games.firebaseapp.com",projectId:"bombom-games",storageBucket:"bombom-games.firebasestorage.app",messagingSenderId:"906260317001",appId:"1:906260317001:web:e289435785ec4ec0c55098"};
const app=initializeApp(config),auth=getAuth(app),db=getFirestore(app);
async function chooseName(){let n=await sharedName(db,uid);if(validName(n))return n;return new Promise(resolve=>{let d=document.createElement('dialog');d.className='bbDialog';d.innerHTML='<form><h2>공통 닉네임 설정</h2><p>한글·영문·숫자 1~8자. 한 번 정하면 변경할 수 없습니다.</p><input required maxlength="8" pattern="[가-힣A-Za-z0-9]{1,8}" autocomplete="off" aria-label="닉네임"><button>확정</button></form>';document.body.append(d);d.showModal();d.addEventListener('cancel',e=>e.preventDefault());d.querySelector('form').onsubmit=e=>{e.preventDefault();const v=d.querySelector('input').value.trim();if(!validName(v)||!confirm(v+' 닉네임으로 확정할까요? 변경할 수 없습니다.'))return;d.close();d.remove();resolve(v);};});}
let uid, nickname, revision=0, best=0, cache;
function account(){
 if(!uid||auth.currentUser?.uid!==uid)throw Error('계정 변경');
}
const saveRef=()=>doc(db,'users',uid,'saves','arrowmaster');
const rankRef=()=>doc(db,'arrowMasterWorldRankings',uid);
export async function connect(onChange){
 await setPersistence(auth,browserLocalPersistence);
 await auth.authStateReady();
 const u=auth.currentUser;
 if(!u||u.isAnonymous)return null;
 uid=u.uid;
 onAuthStateChanged(auth,user=>{if(user?.uid!==uid)onChange()});
 const snap=await getDocFromServer(saveRef()),d=snap.data();
 account();
 if(snap.exists()&&(!Number.isSafeInteger(d.revision)||d.revision<1||!d.payload))throw Error('서버 저장 정보 오류');
 revision=d?.revision||0;
 nickname=await claimName(db,uid,await chooseName());
 account();
 return {uid,nickname,revision,payload:d?.payload,practice:d?.practice===true,time:d?.updatedAt?.toMillis()};
}
export async function write(data,wm,reset){
 account();
 const expected=revision;
 const high=await runTransaction(db,async tx=>{
  account();
  const old=await tx.get(saveRef());
  if((old.data()?.revision||0)!==expected)throw Error('다른 기기에서 저장했습니다. JSON 백업 후 다시 접속하세요.');
  const compare=!data.practice&&(reset||wm.rankKey>best);
  const prior=compare?(await tx.get(rankRef())).data()?.rankKey||0:best;
  account();
  tx.set(saveRef(),{...data,revision:expected+1,updatedAt:serverTimestamp()});
  if(compare&&(reset||wm.rankKey>prior)){
   tx.set(rankRef(),{...wm,nickname,updatedAt:serverTimestamp()});
   return wm.rankKey;
  }
  return prior;
 },{maxAttempts:1});
 account();revision++;best=high;if(reset)cache=null;
 return revision;
}
let rankOpen=false;
export async function openRank(){
 if(rankOpen)return;
 rankOpen=true;
 const d=document.createElement('dialog');d.className='bbDialog';
 d.innerHTML='<h2>월드 통합 랭킹</h2><p>최고 월드 · 과녁 단계 · 승급 · 강화 순</p><div>조회 중…</div><button>닫기</button>';
 document.body.append(d);d.onclose=()=>{rankOpen=false;d.remove()};
 d.querySelector('button').onclick=()=>d.close();d.showModal();
 const list=d.querySelector('div');
 try{
  account();
  if(!cache||Date.now()-cache.at>=300000){
   const snap=await getDocsFromServer(query(collection(db,'arrowMasterWorldRankings'),orderBy('rankKey','desc'),limit(100)));
   cache={at:Date.now(),docs:snap.docs};
  }
  list.textContent=cache.docs.length?'':'등록된 기록이 없습니다.';
  let key=-1,place=0;
  cache.docs.forEach((item,i)=>{
   const r=item.data();if(key!==r.rankKey){key=r.rankKey;place=i+1}
   const row=document.createElement('div');row.className='bbRankRow'+(item.id===uid?' bbMine':'');
   row.textContent=place+'위 · '+r.nickname+' · '+r.world+'월드 '+r.stage+'단계 +'+r.level+(r.cleared?' · 정복':'');list.append(row);
  });
 }catch{list.textContent='랭킹 조회 실패'}
}
