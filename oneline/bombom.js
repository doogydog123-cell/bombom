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
let user,game,nickname='',state=initial(),saved=initial(),revision=0,dirty=false,busy=false,active=false,rankBusy=false,rankAck=-1,saveTimer,loadSeq=0,conflict=false,hasSave=false;
const saveRef=()=>doc(db,'users',user.uid,'saves','oneline'),rankRef=()=>doc(ranks,user.uid),key=()=> 'bombom:oneline:v2:'+user.uid+':pending';
const current=()=>active&&auth.currentUser?.uid===user?.uid;
function backup(){try{if(dirty)localStorage.setItem(key(),JSON.stringify({revision,progress:state,nickname}));else localStorage.removeItem(key());}catch{ $('olCloud').textContent='기기 백업 실패 · 연결 확인';}}
function status(s){$('olCloud').textContent=s}
function rankStatus(s){$('olRankStatus').textContent=s}
function fail(s){$('olGate').hidden=false;$('olGateMsg').textContent=s;$('olRetry').hidden=false;}
function showBest(){ $('olRankName').textContent=nickname||'—';$('olBest').textContent=region(state.cleared)+'개 · '+fmt(state.cleared)+'점'; }
window.BombomOneLine={read:()=>JSON.stringify(state),save(p){if(!current())return;if(!valid(p))throw Error('잘못된 진행 데이터');const next=clone(p);if(JSON.stringify(next)===JSON.stringify(state))return;state=next;dirty=true;backup();showBest();status('☁ 저장 대기');clearTimeout(saveTimer);saveTimer=setTimeout(flush,800);}};
async function syncRank(){
 if(!current()||!hasSave||rankBusy||rankRecord(saved.cleared).rankKey<=rankAck)return;
 rankBusy=true;const record=rankRecord(saved.cleared);
 try{const actual=await runTransaction(db,async tx=>{if(!current())throw Error('account changed');const old=(await tx.get(rankRef())).data();if(validRank(old)&&old.rankKey>=record.rankKey)return old;const next={...record,nickname:validName(old?.nickname)?old.nickname:nickname};tx.set(rankRef(),{...next,updatedAt:serverTimestamp()});return next;});rankAck=actual.rankKey;rankStatus('최고 기록 저장 완료');}
 catch(e){rankStatus(e.code==='permission-denied'?'Firebase 랭킹 규칙 적용 대기 · 진행도는 저장됨':'랭킹 동기화 실패 · 자동 재시도');}
 finally{rankBusy=false}
}
async function flush(){
 if(!current()||busy||conflict)return;
 if(!dirty){await syncRank();return;}
 busy=true;const candidate=clone(state),expected=revision;
 status('☁ 저장 중…');
 try{const json=JSON.stringify(candidate);if(new TextEncoder().encode(json).length>850000)throw Error('저장 용량 초과');
 await runTransaction(db,async tx=>{if(!current())throw Error('account changed');const old=await tx.get(saveRef());if((old.exists()?old.data().revision:0)!==expected){conflict=true;throw Error('다른 기기의 저장이 변경됨');}tx.set(saveRef(),{version:1,revision:expected+1,cleared:candidate.cleared,progress:json,nickname,updatedAt:serverTimestamp()});});
 revision=expected+1;hasSave=true;saved=candidate;dirty=JSON.stringify(state)!==json;backup();status(dirty?'☁ 저장 대기':'☁ 계정 저장 완료');
 }catch(e){dirty=true;backup();status(conflict?'⚠ 다른 기기 저장 충돌 · 다시 접속':'⚠ 저장 실패 · 자동 재시도');if(conflict){active=false;game&&(game.isDragging=false);fail('다른 기기에서 진행이 변경되었습니다. 현재 기록은 기기에 보관했습니다. 다시 접속해주세요.');}}
 finally{busy=false;}
 if(!conflict)await syncRank();
 if(dirty&&!conflict){clearTimeout(saveTimer);saveTimer=setTimeout(flush,2500);}
}
function start(){if(active||!validName(nickname)||auth.currentUser?.uid!==user.uid)return;active=true;dirty=dirty||!hasSave;backup();game=window.startOneLineGame();$('olGate').hidden=true;showBest();status('☁ 계정 연결');flush();}
async function restore(u){
 const snapshot=await getDocFromServer(saveRef());
 if(snapshot.exists()){const d=snapshot.data(),p=JSON.parse(d.progress);if(!valid(p)||d.version!==1||!Number.isSafeInteger(d.revision)||d.revision<1||d.cleared!==p.cleared)throw Error('저장 형식 오류');hasSave=true;revision=d.revision;state=clone(p);saved=clone(p);nickname=validName(d.nickname)?d.nickname:'';}
 let pending=null,raw=null;try{raw=localStorage.getItem(key());pending=JSON.parse(raw||'null')}catch{}
 if(pending&&valid(pending.progress)){
  if(pending.revision===revision&&pending.progress.cleared>=state.cleared){state=clone(pending.progress);nickname=nickname|| (validName(pending.nickname)?pending.nickname:'');dirty=JSON.stringify(state)!==JSON.stringify(saved)||!hasSave;}
  else if(JSON.stringify(pending.progress)!==JSON.stringify(state)){if(!confirm('다른 기기 저장이 더 최신입니다. 미전송 기록을 별도 백업하고 서버 기록으로 계속할까요?'))throw Error('저장 충돌 · 백업 유지');localStorage.setItem(key()+':conflict:'+Date.now(),raw);localStorage.removeItem(key());}
 }
 const common=await sharedName(db,u.uid);const r=(await getDocFromServer(rankRef())).data();if(validRank(r)){rankAck=r.rankKey;nickname=r.nickname;}else if(validName(common)){nickname=common;}else if(validName(nickname)){nickname=await claimName(db,u.uid,nickname);}
 if(auth.currentUser?.uid!==u.uid)return;
 if(validName(nickname))start();else{$('olGateMsg').textContent='랭킹에 공개할 닉네임을 정해주세요. (한글·영문·숫자 1~8자)';$('olNameForm').hidden=false;$('olName').focus();}
}
$('olNameForm').onsubmit=async e=>{e.preventDefault();if(!user||active)return;const n=$('olName').value.trim().normalize('NFC');if(!validName(n)){$('olGateMsg').textContent='한글·영문·숫자 1~8자로 입력하세요.';return;}try{nickname=await claimName(db,user.uid,n);dirty=true;start();}catch(err){$('olGateMsg').textContent='닉네임 저장 실패: '+(err.code||err.message);}};
$('olRetry').onclick=()=>location.reload();
onAuthStateChanged(auth,async u=>{if(!u){active=false;location.replace('../index.html');return;}if(user){if(user.uid!==u.uid){active=false;location.reload()}return;}user=u;try{await restore(u)}catch(e){console.error(e);fail('계정 저장을 불러오지 못했습니다: '+(e.code||e.message));}},()=>fail('로그인 확인 실패 · 메인에서 다시 로그인해주세요.'));
async function loadRanking(){
 if(!current())return;const seq=++loadSeq;$('olRows').replaceChildren();$('olPlace').textContent='조회 중…';rankStatus('랭킹 조회 중…');
 try{await flush();const [list,mine]=await Promise.all([getDocs(query(ranks,orderBy('rankKey','desc'),limit(50))),getDocFromServer(rankRef())]);if(seq!==loadSeq)return;
 let prev=null,place=0;const rows=list.docs.filter(d=>validRank(d.data()));rows.forEach((d,i)=>{const r=d.data();if(prev!==r.rankKey)place=i+1;prev=r.rankKey;const tr=document.createElement('tr');if(d.id===user.uid)tr.className='olMine';for(const value of [place,r.nickname,fmt(r.regions),fmt(r.score)]){const td=document.createElement('td');td.textContent=value;tr.append(td);}$('olRows').append(tr);});
 if(!rows.length){const tr=document.createElement('tr'),td=document.createElement('td');td.colSpan=4;td.textContent='등록된 기록이 없습니다.';tr.append(td);$('olRows').append(tr);}
 const r=mine.data();if(validRank(r)){const count=await getCountFromServer(query(ranks,where('rankKey','>',r.rankKey)));if(seq===loadSeq)$('olPlace').textContent=fmt(count.data().count+1)+'위';}else $('olPlace').textContent='아직 미등록';
 if(seq===loadSeq)rankStatus('상위 50명 · 공동 순위 적용');
 }catch(e){if(seq!==loadSeq)return;$('olPlace').textContent='조회 불가';rankStatus(e.code==='permission-denied'?'Firebase 랭킹 규칙 적용 후 이용 가능':'랭킹 조회 실패 · 새로고침해주세요.');}
}
$('olRankBtn').onclick=()=>{if(!game||!current())return;game.isDragging=false;$('olRank').hidden=false;showBest();loadRanking();};
$('olRankClose').onclick=()=>{$('olRank').hidden=true;++loadSeq;};
$('olRankRefresh').onclick=loadRanking;
window.addEventListener('keydown',e=>{if(!$('olGate').hidden||!$('olRank').hidden){e.stopImmediatePropagation();if(e.key==='Escape'&&!$('olRank').hidden){e.preventDefault();$('olRankClose').click();}}},true);
window.addEventListener('online',flush);document.addEventListener('visibilitychange',()=>{if(document.hidden){backup();flush();}});window.addEventListener('pagehide',()=>{if(current()){backup();flush();}});setInterval(flush,15000);

installHome({ready:()=>current()&&!conflict,warning:"완료한 스테이지의 진행 기록을 저장합니다.",save:async()=>{await waitIdle(()=>busy);if(!current()||conflict)throw Error('계정 저장을 확인하지 못했습니다. 네트워크 또는 저장 충돌 상태를 확인해 주세요.');const before=revision;if(dirty){await flush();if(revision<=before||conflict||!current())throw Error('계정 저장을 확인하지 못했습니다. 네트워크 또는 저장 충돌 상태를 확인해 주세요.')}}});
