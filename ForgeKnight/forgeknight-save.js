// FORGE KNIGHT only. Existing ForgeKnight-profile-v1 account format unchanged.
import {installHome,waitIdle} from '../bombom-home.js?v=1';
const game='ForgeKnight',key='forge_knight_original_v01',id=game+'-profile-v1';
if(document.documentElement.dataset.bombomGame!==game)throw Error('FORGE KNIGHT 저장 모듈 대상 오류');
const $=id=>document.getElementById(id),manual=$('forgeSaveBtn');
const gate=document.createElement('div');gate.style.cssText='position:fixed;inset:0;z-index:2147483647;background:#10151e;color:white;display:grid;place-items:center;text-align:center;font:16px system-ui;padding:20px';gate.innerHTML='<div style="max-width:400px"><h2>BOMBOM GAMES</h2><p id="forgeGateMessage">계정 저장 확인 중…</p><a href="../" style="color:#e7bf76">메인 페이지로 돌아가기</a><p><button id="forgeRetry" hidden>다시 시도</button></p></div>';document.body.append(gate);
const original=[...document.body.children].filter(x=>x!==gate&&x.tagName!=='SCRIPT');original.forEach(x=>x.inert=true);$('forgeRetry').onclick=()=>location.reload();manual.disabled=true;
const config={apiKey:"AIzaSyCZt_8RUuoGWoZ0oB7wXxGAZIb5M5N_aKw",authDomain:"bombom-games.firebaseapp.com",projectId:"bombom-games",storageBucket:"bombom-games.firebasestorage.app",messagingSenderId:"906260317001",appId:"1:906260317001:web:e289435785ec4ec0c55098"};
const chunk=384*1024,limit=6*1024*1024,AUTO_MS=600000;
let f,auth,db,uid,revision=0,count=0,ack=null,baseline=null,started=false,locked=false,conflict=false,running=false,leaveUntil=0,lastSaved=0,oldBackup=null,pageAway=false,saveStatus='계정 연결 중…';
const ref=name=>f.doc(db,'users',uid,'saves',name),oldKey=()=>`bb:${uid}:${game}:pending`;
const say=t=>{saveStatus=t;manual.title=t+' · 클릭하여 수동 저장';const el=$('forgeSaveState');if(el)el.textContent=t;};
function assertAccount(){if(!uid||locked||auth.currentUser?.uid!==uid)throw Error('계정 연결이 해제되었습니다.');if(conflict)throw Error('다른 기기 저장과 충돌했습니다. 새로고침이 필요합니다.');}
function validate(raw){if(typeof raw!=='string')throw Error('저장 형식 오류');const s=JSON.parse(raw);if(!s||typeof s!=='object'||Array.isArray(s))throw Error('저장 형식 오류');return raw;}
function unpack(data){const o=JSON.parse(data);if(!o||!Object.hasOwn(o,key)||(o[key]!==null&&typeof o[key]!=='string'))throw Error('저장 형식 오류');return o[key]===null?null:validate(o[key]);}
function pack(raw){return JSON.stringify({[key]:raw});}
async function restore(){const m=await f.getDocFromServer(ref(id));if(m.exists()){const d=m.data();if(!Number.isSafeInteger(d.revision)||d.revision<1||!Number.isInteger(d.chunks)||d.chunks<1||d.chunks>16)throw Error('저장 정보 오류');const parts=await Promise.all(Array.from({length:d.chunks},(_,i)=>f.getDocFromServer(ref(id+'-part-'+i))));const arrays=parts.map(p=>{const v=p.data();if(v?.revision!==d.revision||!v.bytes?.toUint8Array)throw Error('다른 기기에서 저장 중입니다. 다시 접속하세요.');return v.bytes.toUint8Array()});const n=arrays.reduce((a,b)=>a+b.length,0);if(n>limit)throw Error('저장 용량 초과');const b=new Uint8Array(n);let pos=0;for(const a of arrays){b.set(a,pos);pos+=a.length;}ack=unpack(new TextDecoder('utf-8',{fatal:true}).decode(b));revision=d.revision;count=d.chunks;}
 // Old versions cached every mutation; never restore those unscheduled writes automatically.
 try{const p=JSON.parse(localStorage.getItem(oldKey())||'null');if(p?.data){const raw=unpack(p.data);if(raw!==null&&raw!==ack)oldBackup=raw;}}catch(e){console.warn('이전 백업 읽기 실패; 원본 유지',e)}
 if(!m.exists()&&!oldBackup){try{const raw=localStorage.getItem(key);if(raw!==null)oldBackup=validate(raw)}catch(e){console.warn('이전 로컬 저장 원본 유지',e)}}
}
function current(){return validate(window.forgeSnapshot());}
function unsaved(){if(!started)return false;try{return running||current()!==baseline||!!window.forgeActiveRun?.()}catch{return true}}
function releaseHome(){leaveUntil=0;if(started)window.forgeHold(false);}
function permitLeave(){leaveUntil=Date.now()+3000;setTimeout(releaseHome,3000);}
window.addEventListener('pageshow',()=>{pageAway=false;releaseHome()});
window.addEventListener('pagehide',()=>{pageAway=true});
function warn(e){if(Date.now()<leaveUntil||!unsaved())return;e.preventDefault();e.returnValue='';}
window.addEventListener('beforeunload',warn);
async function commit(reason){
 if(!['auto','manual','home'].includes(reason))throw Error('허용되지 않은 저장 경로');
 if(!started)throw Error('계정 저장 연결 중입니다.');
 if(reason==='auto'&&(running||pageAway||leaveUntil))return false;
 while(running)await waitIdle(()=>running);assertAccount();
 const raw=current();
 if(raw===ack){baseline=raw;say('☁ 저장 완료 · 변경 없음');return true;}
 if(!navigator.onLine){say('⚠ 오프라인 · 저장되지 않음');throw Error('인터넷 연결이 필요합니다. 현재 진행은 저장되지 않았습니다.');}
 const data=pack(raw),bytes=new TextEncoder().encode(data);if(bytes.length>limit)throw Error('클라우드 저장 6MB 초과');
 const expected=revision,next=expected+1,n=Math.ceil(bytes.length/chunk);running=true;manual.disabled=true;say('☁ 저장 중…');
 try{await f.runTransaction(db,async tx=>{assertAccount();const m=await tx.get(ref(id));if((m.exists()?m.data().revision:0)!==expected){conflict=true;throw Error('다른 기기에 최신 저장이 있습니다. 현재 진행을 덮어쓰지 않았습니다.');}for(let i=0;i<n;i++)tx.set(ref(id+'-part-'+i),{revision:next,bytes:f.Bytes.fromUint8Array(bytes.slice(i*chunk,(i+1)*chunk))});for(let i=n;i<count;i++)tx.delete(ref(id+'-part-'+i));tx.set(ref(id),{revision:next,chunks:n,updatedAt:f.serverTimestamp()});});
 revision=next;count=n;ack=raw;baseline=raw;lastSaved=Date.now();say('☁ 저장 완료 '+new Date(lastSaved).toLocaleTimeString('ko-KR'));return true;
 }catch(e){say(conflict?'⚠ 다른 기기 저장 충돌':'⚠ 저장 실패 · 수동 재시도');console.error(e);throw e;}finally{running=false;manual.disabled=locked||conflict;}
}
async function manualSave(){try{await commit('manual');window.forgeNotify?.('저장 완료');return true;}catch(e){alert(e.message||'저장 실패');return false;}}
function downloadOld(){if(!oldBackup)return;const url=URL.createObjectURL(new Blob([oldBackup],{type:'application/json'})),a=document.createElement('a');a.href=url;a.download='forge-knight-previous-pending.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
try{const base='https://www.gstatic.com/firebasejs/11.10.0/';const [app,a,ff]=await Promise.all([import(base+'firebase-app.js'),import(base+'firebase-auth.js'),import(base+'firebase-firestore.js')]);f=ff;const instance=app.getApps().length?app.getApp():app.initializeApp(config);auth=a.getAuth(instance);db=f.getFirestore(instance);await a.setPersistence(auth,a.browserLocalPersistence);
 const u=await new Promise((resolve,reject)=>{let first=true;a.onAuthStateChanged(auth,u=>{if(first){first=false;resolve(u);return}if(!u||u.uid!==uid){locked=true;location.replace('../');}},reject)});
 if(!u){location.replace('../');throw Error('Google 로그인 필요');}uid=u.uid;await restore();assertAccount();
 window.ForgeSave={initial:()=>ack,status:()=>saveStatus,hasBackup:()=>!!oldBackup,downloadOld,manual:manualSave};
 for(const node of [...document.querySelectorAll('script[type="application/x-bombom-game"]')]){const s=document.createElement('script');s.textContent=node.textContent;node.replaceWith(s);}
 if(typeof window.forgeSnapshot!=='function')throw Error('게임 초기화 실패');
 baseline=current();original.forEach(x=>x.inert=false);gate.remove();started=true;manual.disabled=false;say('☁ 계정 연결 · 10분 자동 저장');
 if(oldBackup)say('☁ 계정 연결 · 이전 미전송 백업 별도 보존');
 manual.onclick=manualSave;
 // No startup, reconnect, visibility, pagehide, unload or gameplay-triggered commits.
 setInterval(()=>{if(started&&!locked&&!conflict&&!pageAway&&!leaveUntil)return commit('auto').catch(e=>console.warn('자동 저장 실패',e))},AUTO_MS);
 installHome({ready:()=>started&&!locked&&!conflict,save:async()=>{window.forgeHold(true);try{await commit('home');permitLeave();return true;}catch(e){releaseHome();throw e;}}});
}catch(e){console.error(e);$('forgeGateMessage').textContent='연결 오류: '+(e.code||e.message);$('forgeRetry').hidden=false;}
