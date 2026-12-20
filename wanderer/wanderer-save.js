// WANDERER only. Preserve cloud-game.js's existing Firestore schema and document IDs.
const game='wanderer',key='wanderer_nomad_v01',id=game+'-profile-v1',AUTO_MS=600000,chunk=384*1024,limit=6*1024*1024;
if(document.documentElement.dataset.bombomGame!==game)throw Error('WANDERER 저장 모듈 대상 오류');
const $=id=>document.getElementById(id),manual=$('saveBtn'),settingsSave=$('wandererSettingsSave'),home=$('wandererHome'),status=$('wandererSaveStatus'),backup=$('wandererBackup');
const gate=document.createElement('div');gate.style.cssText='position:fixed;inset:0;z-index:2147483647;background:#10151e;color:white;display:grid;place-items:center;text-align:center;font:16px system-ui;padding:20px';gate.innerHTML='<div style="max-width:400px"><h2>BOMBOM GAMES</h2><p id="wandererGateMessage">계정 저장 확인 중…</p><a href="../" style="color:#e7bf76">메인 페이지로 돌아가기</a><p><button id="wandererRetry" hidden>다시 시도</button></p></div>';document.body.append(gate);
const original=[...document.body.children].filter(x=>x!==gate&&x.tagName!=='SCRIPT');original.forEach(x=>x.inert=true);$('wandererRetry').onclick=()=>location.reload();
const config={apiKey:"AIzaSyCZt_8RUuoGWoZ0oB7wXxGAZIb5M5N_aKw",authDomain:"bombom-games.firebaseapp.com",projectId:"bombom-games",storageBucket:"bombom-games.firebasestorage.app",messagingSenderId:"906260317001",appId:"1:906260317001:web:e289435785ec4ec0c55098"};
let f,auth,db,uid,revision=0,count=0,ack=null,initial=null,baseline=null,started=false,locked=false,conflict=false,running=null,goingHome=false,leaveUntil=0,pageAway=false,oldBackup=null,oldName='wanderer-previous-pending.json';
const ref=name=>f.doc(db,'users',uid,'saves',name),oldKey=()=>`bb:${uid}:${game}:pending`;
function say(t){status.textContent=t;manual.title=t;manual.textContent=running?'저장 중':'저장';}
function buttons(){manual.disabled=settingsSave.disabled=home.disabled=!started||locked||conflict||!!running||goingHome;}
function assertAccount(){if(!uid||locked||auth.currentUser?.uid!==uid)throw Error('계정 연결이 해제되었습니다.');if(conflict)throw Error('다른 기기에 최신 저장이 있습니다. 새로고침이 필요합니다.');}
function validate(raw){if(typeof raw!=='string')throw Error('저장 형식 오류');const s=JSON.parse(raw);if(!s||s.v!==1||typeof s.region!=='string'||!Number.isInteger(s.stage)||s.stage<1||!Array.isArray(s.stats)||s.stats.length!==7||!Number.isFinite(s.level))throw Error('저장 형식 오류');return raw;}
function unpack(data){const o=JSON.parse(data);if(!o||!Object.hasOwn(o,key)||(o[key]!==null&&typeof o[key]!=='string'))throw Error('저장 형식 오류');return o[key]===null?null:validate(o[key]);}
function pack(raw){return JSON.stringify({[key]:raw});}
async function restore(){const m=await f.getDocFromServer(ref(id));if(m.exists()){const d=m.data();if(!Number.isSafeInteger(d.revision)||d.revision<1||!Number.isInteger(d.chunks)||d.chunks<1||d.chunks>16)throw Error('저장 정보 오류');const parts=await Promise.all(Array.from({length:d.chunks},(_,i)=>f.getDocFromServer(ref(id+'-part-'+i))));const arrays=parts.map(p=>{const v=p.data();if(v?.revision!==d.revision||!v.bytes?.toUint8Array)throw Error('다른 기기에서 저장 중입니다. 다시 접속하세요.');return v.bytes.toUint8Array()});const n=arrays.reduce((a,b)=>a+b.length,0);if(n>limit)throw Error('저장 용량 초과');const b=new Uint8Array(n);let pos=0;for(const a of arrays){b.set(a,pos);pos+=a.length;}ack=unpack(new TextDecoder('utf-8',{fatal:true}).decode(b));revision=d.revision;count=d.chunks;}
 initial=ack;
 // Old versions journaled each game action; do not silently restore or upload unscheduled records.
 try{const journal=localStorage.getItem(oldKey());if(journal!==null){try{const raw=unpack(JSON.parse(journal).data);if(raw!==null&&raw!==ack)oldBackup=raw;}catch{oldBackup=journal;oldName='wanderer-previous-journal.json';}}if(!m.exists()&&!oldBackup){const raw=localStorage.getItem(key);if(raw!==null){oldBackup=raw;oldName='wanderer-previous-local.json';try{validate(raw);if(confirm('기존 기기 저장을 이번 세션에서 불러올까요? 다음 정식 저장 때 계정에 반영됩니다.'))initial=raw;}catch{}}}}catch(e){console.warn('기존 기기 백업 확인 실패 · 원본 유지',e)}
}
function current(){return validate(window.wandererSnapshot());}
function unsaved(){if(!started)return false;try{return !!running||current()!==baseline||initial!==ack&&ack===null;}catch{return true}}
window.addEventListener('beforeunload',e=>{if(Date.now()<leaveUntil||!unsaved())return;e.preventDefault();e.returnValue='';});
window.addEventListener('pagehide',()=>{pageAway=true;});
window.addEventListener('pageshow',e=>{pageAway=false;if(e.persisted){goingHome=false;leaveUntil=0;if(started){original.forEach(x=>x.inert=false);window.wandererHold(false);buttons();}}});
async function commit(reason){
 if(!['auto','manual','home'].includes(reason))throw Error('허용되지 않은 저장 경로');
 if(!started||pageAway)throw Error('게임 저장 준비 중입니다.');
 if(reason==='auto'&&(running||goingHome||!navigator.onLine))return false;
 if(running){await running;if(reason!=='home'&&goingHome)return false;return commit(reason);}
 assertAccount();const raw=current();
 if(raw===ack){baseline=raw;say('☁ 저장 완료 · 변경 없음');return true;}
 if(!navigator.onLine){say('⚠ 오프라인 · 저장되지 않음');throw Error('인터넷 연결이 필요합니다. 현재 진행은 저장되지 않았습니다.');}
 const data=pack(raw),bytes=new TextEncoder().encode(data);if(bytes.length>limit)throw Error('클라우드 저장 6MB 초과');
 const expected=revision,next=expected+1,n=Math.ceil(bytes.length/chunk);
 const task=(async()=>{await f.runTransaction(db,async tx=>{assertAccount();const m=await tx.get(ref(id));assertAccount();if((m.exists()?m.data().revision:0)!==expected){conflict=true;throw Error('다른 기기에 최신 저장이 있습니다. 현재 진행을 덮어쓰지 않았습니다.');}for(let i=0;i<n;i++)tx.set(ref(id+'-part-'+i),{revision:next,bytes:f.Bytes.fromUint8Array(bytes.slice(i*chunk,(i+1)*chunk))});for(let i=n;i<count;i++)tx.delete(ref(id+'-part-'+i));tx.set(ref(id),{revision:next,chunks:n,updatedAt:f.serverTimestamp()});});revision=next;count=n;ack=raw;baseline=raw;assertAccount();return true;})();
 running=task;buttons();say('☁ 저장 중…');
 try{await task;say('☁ 저장 완료 '+new Date().toLocaleTimeString('ko-KR'));return true;}
 catch(e){say(conflict?'⚠ 다른 기기 저장 충돌':'⚠ 저장 실패 · 수동 재시도');console.error(e);throw e;}
 finally{running=null;buttons();manual.textContent='저장';}
}
async function manualSave(){try{if(await commit('manual')){manual.textContent='저장 완료';setTimeout(()=>{if(!running)manual.textContent='저장'},1500);return true}}catch(e){alert(e.message||'저장 실패')}return false;}
async function homeSave(){if(goingHome||!started)return false;if(!confirm('현재 진행을 저장하고 봄봄게임즈로 돌아갈까요?'))return false;goingHome=true;buttons();window.wandererHold(true);const inert=original.map(x=>x.inert);original.forEach(x=>x.inert=true);try{await commit('home');assertAccount();leaveUntil=Date.now()+5000;location.assign('../');setTimeout(()=>{if(!pageAway){goingHome=false;leaveUntil=0;original.forEach((x,i)=>x.inert=inert[i]);window.wandererHold(false);buttons();}},5000);return true;}catch(e){goingHome=false;leaveUntil=0;original.forEach((x,i)=>x.inert=inert[i]);window.wandererHold(false);buttons();alert(e.message||'저장 실패 · 홈 이동 취소');return false;}}
function downloadOld(){if(oldBackup===null)return;const url=URL.createObjectURL(new Blob([oldBackup],{type:'application/json'})),a=document.createElement('a');a.href=url;a.download=oldName;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
function fail(e){console.error(e);$('wandererGateMessage').textContent='연결 오류: '+(e.code||e.message);$('wandererRetry').hidden=false;}
try{const base='https://www.gstatic.com/firebasejs/11.10.0/';const [app,a,ff]=await Promise.all([import(base+'firebase-app.js'),import(base+'firebase-auth.js'),import(base+'firebase-firestore.js')]);f=ff;const instance=app.getApps().length?app.getApp():app.initializeApp(config);auth=a.getAuth(instance);db=f.getFirestore(instance);await a.setPersistence(auth,a.browserLocalPersistence);
 const u=await new Promise((resolve,reject)=>{let first=true;a.onAuthStateChanged(auth,u=>{if(first){first=false;resolve(u);return}if(!u||u.uid!==uid){locked=true;buttons();if(started){window.wandererHold(true);say('⚠ 계정 변경 · 저장 불가');}}},reject)});
 if(!u){location.replace('../');throw Error('Google 로그인 필요');}uid=u.uid;await restore();assertAccount();
 window.WandererSave={initial:()=>initial,manual:manualSave,hasBackup:()=>oldBackup!==null,downloadOld};
 let bootError=null;const onError=e=>{bootError=e.error||Error(e.message)};window.addEventListener('error',onError);
 try{for(const node of [...document.querySelectorAll('script[type="application/x-bombom-game"]')]){const s=document.createElement('script');s.textContent=node.textContent;node.replaceWith(s);if(bootError)throw bootError;}}finally{window.removeEventListener('error',onError);}
 if(typeof window.wandererSnapshot!=='function'||typeof window.wandererHold!=='function')throw Error('게임 초기화 실패');assertAccount();
 baseline=current();original.forEach(x=>x.inert=false);gate.remove();started=true;buttons();say('☁ 계정 연결 · 10분 자동 저장');
 if(oldBackup!==null){backup.hidden=false;backup.onclick=downloadOld;say('☁ 계정 연결 · 이전 기기 기록 별도 보존');}
 manual.onclick=settingsSave.onclick=manualSave;home.onclick=homeSave;
 // Existing background simulation continues while the page is open. No lifecycle-triggered save.
 setInterval(()=>commit('auto').catch(e=>console.warn('자동 저장 실패',e)),AUTO_MS);
}catch(e){locked=true;buttons();fail(e);}
