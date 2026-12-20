import {installHome,waitIdle} from '../bombom-home.js?v=1';
import {sharedName,claimName,validName} from '../shared-nickname.js?v=1';
import {initializeApp} from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js';
import {getAuth,setPersistence,browserLocalPersistence,onAuthStateChanged} from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js';
import {getFirestore,doc,getDocFromServer,getDocsFromServer,collection,query,where,orderBy,limit,runTransaction,serverTimestamp} from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js';
const config={apiKey:"AIzaSyCZt_8RUuoGWoZ0oB7wXxGAZIb5M5N_aKw",authDomain:"bombom-games.firebaseapp.com",projectId:"bombom-games",storageBucket:"bombom-games.firebasestorage.app",messagingSenderId:"906260317001",appId:"1:906260317001:web:e289435785ec4ec0c55098"};
const app=initializeApp(config),auth=getAuth(app),db=getFirestore(app),status=document.getElementById('orchardStatus'),gate=document.getElementById('orchardGate');
const cap=(x,max=999999999)=>Number.isFinite(x)?Math.min(max,Math.max(0,Math.floor(x))):0;
const clean=p=>({unlocked:p?.unlocked===true,classic:cap(p?.classic),endless:cap(p?.endless),rtaMs:cap(p?.rtaMs,86400000)});
const merge=(a,b)=>{a=clean(a);b=clean(b);return {unlocked:a.unlocked||b.unlocked,classic:Math.max(a.classic,b.classic),endless:Math.max(a.endless,b.endless),rtaMs:a.rtaMs&&b.rtaMs?Math.min(a.rtaMs,b.rtaMs):a.rtaMs||b.rtaMs}};
const AUTO_SAVE_MS=10*60*1000;
let uid='',nickname='',profile=clean(),committed=clean(),busy=false,rankDirty=true,ready=false,opening=false,homePending=false,pageAway=false,suppressUntil=0,legacyRaw=null,feedbackTimer;
const saveRef=()=>doc(db,'users',uid,'saves','suika'),rankRef=()=>doc(db,'suikaRankings',uid),key=()=> 'bb:'+uid+':suika:pending-v1';
const same=(a,b)=>JSON.stringify(clean(a))===JSON.stringify(clean(b));
const dirty=()=>!same(profile,committed);
const $=id=>document.getElementById(id);
function account(){if(!uid||auth.currentUser?.uid!==uid)throw Error('계정 연결 해제');}
function label(s){status.textContent=s+' · v1.2.1';const b=$('orchardManualSave');b.disabled=!ready||busy||homePending;b.dataset.dirty=String(dirty());b.title=s+' · 수동 저장 · 자동 10분';}
function feedback(s){const t=$('mobileNoticeToast');if(!t)return;t.textContent=s;t.hidden=false;clearTimeout(feedbackTimer);feedbackTimer=setTimeout(()=>{t.hidden=true;},3500);}
function save(p){account();const next=merge(profile,p);if(same(next,profile))return;profile=next;rankDirty=true;label('☁ 미저장 · 다음 저장 대기');}
async function checkpoint(reason){
 if(!['auto','manual','home'].includes(reason)||!ready||busy||pageAway||(homePending&&reason!=='home'))return false;
 if(reason==='auto'&&(document.hidden||navigator.onLine===false||(!dirty()&&!rankDirty)))return false;
 if(navigator.onLine===false){label('⚠ 오프라인 · 저장 실패');if(reason==='manual')feedback('오프라인 · 저장되지 않았습니다.');return false;}
 busy=true;label('☁ 저장 중…');const captured=clean(profile),who=uid,name=nickname;
 try{
  account();const ref=saveRef(),rr=rankRef();
  const saved=await runTransaction(db,async tx=>{
   account();if(uid!==who)throw Error('계정 변경');
   const prev=await tx.get(ref),old=await tx.get(rr);account();
   const d=old.data();if(d&&d.nickname!==name)throw Error('공통 닉네임 불일치');
   const next=merge(prev.data(),captured),rank=merge(d,next);
   if(!prev.exists()||!same(prev.data(),next))tx.set(ref,{...next,updatedAt:serverTimestamp()});
   if(!old.exists()||d.classic!==rank.classic||d.endless!==rank.endless||d.rtaMs!==rank.rtaMs)tx.set(rr,{nickname:name,classic:rank.classic,endless:rank.endless,rtaMs:rank.rtaMs,updatedAt:serverTimestamp()});
   return next;
  });
  account();committed=clean(saved);profile=merge(profile,saved);rankDirty=dirty();
  try{window.orchardApplySaved?.(saved);}catch(e){console.warn('기록 UI 갱신 실패',e);}
  label(dirty()?'☁ 저장 완료 · 새 기록 미저장':'☁ 계정 저장 완료');if(reason==='manual')feedback('💾 저장 완료 · 진행 중인 판은 저장되지 않습니다.');return true;
 }catch(e){rankDirty=true;label('⚠ 저장 실패 · 다음 저장 시 재시도');if(reason==='manual')feedback('저장 실패 · 네트워크 또는 계정을 확인하세요.');console.warn(e);return false;}
 finally{busy=false;$('orchardManualSave').disabled=!ready||homePending;}
}
function backupLegacy(){if(!legacyRaw)return;const a=document.createElement('a'),url=URL.createObjectURL(new Blob([legacyRaw],{type:'application/json'}));a.href=url;a.download='suika-legacy-pending.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
async function chooseName(){let n=await sharedName(db,uid);if(validName(n))return n;return new Promise(resolve=>{const d=document.createElement('dialog');d.className='orchard';d.innerHTML='<form><h2 class="font-jua text-2xl">공통 닉네임 설정</h2><p class="my-3">한글·영문·숫자 1~8자 · 한 번 정하면 변경할 수 없습니다.</p><input required maxlength="8" pattern="[가-힣A-Za-z0-9]{1,8}" class="w-full border rounded p-2" autocomplete="off" aria-label="닉네임"><button class="wood-panel rounded p-2 mt-3 w-full">확정</button></form>';document.body.append(d);d.showModal();d.addEventListener('cancel',e=>e.preventDefault());d.querySelector('form').onsubmit=e=>{e.preventDefault();const v=d.querySelector('input').value.trim();if(!validName(v)||!confirm(v+' 닉네임으로 확정할까요? 변경할 수 없습니다.'))return;d.close();d.remove();resolve(v);};});}
async function openRank(){if(opening)return;opening=true;const d=document.createElement('dialog');d.className='orchard';d.innerHTML='<div class="flex justify-between items-center"><h2 class="font-jua text-2xl">🏆 수박 게임 랭킹</h2><button data-close class="p-2">✕ 닫기</button></div><div class="flex gap-2 my-3"><button data-mode="classic" class="wood-panel rounded-lg p-2 text-sm">클래식</button><button data-mode="endless" class="wood-panel rounded-lg p-2 text-sm">무한</button><button data-mode="rtaMs" class="wood-panel rounded-lg p-2 text-sm">타임어택</button></div><p data-msg class="text-xs my-3"></p><div data-rows></div><p class="text-xs mt-2">랭킹은 홈·수동·10분 자동 저장 시 반영됩니다.</p><button data-legacy hidden class="wood-panel rounded-lg p-2 mt-2 text-xs">이전 미전송 기록 백업 다운로드</button>';document.body.append(d);d.showModal();d.querySelector('[data-close]').onclick=()=>d.close();const backup=d.querySelector('[data-legacy]');backup.hidden=!legacyRaw;backup.onclick=backupLegacy;d.onclose=()=>{opening=false;d.remove()};let token=0;
const fmt=ms=>{const s=Math.floor(ms/1000);return String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0')+'.'+String(Math.floor(ms%1000/10)).padStart(2,'0')};
async function show(m){const t=++token,msg=d.querySelector('[data-msg]'),rows=d.querySelector('[data-rows]');rows.replaceChildren();msg.textContent='불러오는 중…';for(const b of d.querySelectorAll('[data-mode]'))b.setAttribute('aria-pressed',String(b.dataset.mode===m));try{const rta=m==='rtaMs';const snap=await getDocsFromServer(query(collection(db,'suikaRankings'),where(m,'>',0),orderBy(m,rta?'asc':'desc'),limit(100)));if(t!==token)return;const eligible=snap.docs.filter(x=>Number(x.data()[m])>0).sort((a,b)=>rta?a.data()[m]-b.data()[m]:b.data()[m]-a.data()[m]).slice(0,100);let my=0;eligible.forEach((x,i)=>{const p=x.data(),row=document.createElement('div');row.className='rank-row'+(x.id===uid?' rank-me':'');row.textContent=(i+1)+'위 · '+p.nickname+(x.id===uid?' (나)':'')+' · '+(rta?fmt(p[m]):Number(p[m]).toLocaleString('ko-KR')+'점');rows.append(row);if(x.id===uid)my=i+1});msg.textContent='내 닉네임: '+nickname+' · '+(my?my+'위':'TOP 100 밖 또는 미등록')+(eligible.length?'':' · 등록된 기록 없음');}catch(e){if(t===token)msg.textContent='랭킹 조회 실패 · Firestore 랭킹 규칙 게시 후 다시 시도하세요. ('+(e.code||e.message)+')';}}
for(const b of d.querySelectorAll('[data-mode]'))b.onclick=()=>show(b.dataset.mode);void show('classic');}
try{await setPersistence(auth,browserLocalPersistence);let first=true;onAuthStateChanged(auth,async u=>{if(!first){if(!u||u.uid!==uid)location.replace('../');return;}first=false;if(!u){location.replace('../');return;}uid=u.uid;try{const snap=await getDocFromServer(saveRef());profile=clean(snap.data());committed=clean(profile);try{legacyRaw=localStorage.getItem(key());}catch(_){}nickname=await claimName(db,uid,await chooseName());account();window.orchardAccount={profile:clean(profile),save,get homePending(){return homePending;}};const old=document.querySelector('script[type="application/x-bombom-game"]'),s=document.createElement('script');s.textContent=old.textContent;old.replaceWith(s);window.startOrchard();ready=true;gate.hidden=true;document.getElementById('orchardRank').onclick=openRank;$('orchardManualSave').onclick=()=>void checkpoint('manual');label('☁ 계정 연결');setInterval(()=>void checkpoint('auto'),AUTO_SAVE_MS);}catch(e){document.getElementById('gateText').textContent='계정 연결 실패: '+(e.code||e.message);}},e=>{document.getElementById('gateText').textContent=e.message});}catch(e){document.getElementById('gateText').textContent=e.message;}

window.addEventListener('beforeunload',e=>{if(Date.now()<suppressUntil)return;if(ready&&(dirty()||busy||window.orchardActiveRun?.())){e.preventDefault();e.returnValue='';}});
window.addEventListener('pagehide',()=>{pageAway=true;});
window.addEventListener('pageshow',()=>{pageAway=false;suppressUntil=0;});
for(const event of ['pointerdown','keydown'])window.addEventListener(event,()=>{if(!homePending)suppressUntil=0;},true);
function holdHome(value){homePending=value;$('orchardMain').inert=value;$('orchardHeader').inert=value;$('orchardManualSave').disabled=value||busy||!ready;}
installHome({ready:()=>ready&&!homePending,warning:"완료한 최고 기록 및 해금 상태를 저장합니다. 진행 중인 판과 미정산 점수는 저장되지 않습니다.",save:async()=>{
 holdHome(true);
 try{await waitIdle(()=>busy);account();if(!await checkpoint('home'))throw Error('계정 저장을 확인하지 못했습니다. 네트워크 또는 계정 상태를 확인해 주세요.');suppressUntil=Date.now()+5000;setTimeout(()=>holdHome(false),5000);}
 catch(e){holdHome(false);throw e;}
}});
