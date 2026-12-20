import {installHome} from '../bombom-home.js?v=2';
// Shared account storage bridge for standalone BOMBOM games.
const game='apartment';
const keys=['dreamhouse.dx.master.v021','dreamhouse.dx.master.v021.bak','dreamhouse.dx.master.v020','dreamhouse.dx.master.v020.bak','dreamhouse.dx.master.v019','dreamhouse.dx.master.v019.bak','dreamhouse.dx.expert.v018','dreamhouse.dx.expert.v018.bak','dreamhouse.dx.hard.v017','dreamhouse.dx.hard.v017.bak','dreamhouse.dx.normal.v016','dreamhouse.dx.normal.v016.bak','dreamhouse.dx.beginner.v015','dreamhouse.dx.beginner.v015.bak'];
const cloudKeys=keys;
const gate=document.createElement('div');gate.style.cssText='position:fixed;inset:0;z-index:2147483647;background:#10151e;color:white;display:grid;place-items:center;text-align:center;font:16px system-ui;padding:20px';gate.innerHTML='<div style="max-width:400px"><h2>BOMBOM GAMES</h2><p id="bbMessage">계정 저장 확인 중…</p><a href="../" style="color:#e7bf76">메인 페이지로 돌아가기</a><p><button id="bbRetry" hidden>다시 시도</button></p></div>';document.body.append(gate);
const msg=gate.querySelector('#bbMessage');gate.querySelector('#bbRetry').onclick=()=>location.reload();
const original=[...document.body.children].filter(x=>x!==gate&&x.tagName!=='SCRIPT');original.forEach(x=>x.inert=true);
const status=document.getElementById('bbApartmentStatus');status.textContent='클라우드 연결';status.title='클릭하면 저장 상태 확인 및 수동 동기화';
const config={apiKey:"AIzaSyCZt_8RUuoGWoZ0oB7wXxGAZIb5M5N_aKw",authDomain:"bombom-games.firebaseapp.com",projectId:"bombom-games",storageBucket:"bombom-games.firebasestorage.app",messagingSenderId:"906260317001",appId:"1:906260317001:web:e289435785ec4ec0c55098"};
const SAVE_INTERVAL_MS=10*60*1000;
let lastSaved=0;let auth,db,f,uid,revision=0,count=0,dirty=false,locked=false,running=false,started=false,conflict=false,ack='',lastError='';
let saveQueue=Promise.resolve(),autoQueued=false,homeExitUntil=0,legacyBackup=null,warningInstalled=false;
const saveNotice='자동 저장 10분 · 수동 저장 / 홈 버튼 저장 · 창 닫기 / 새로고침 / 강제 종료 시 추가 저장되지 않습니다.';
const memory=new Map(),storage=window.localStorage,P=Storage.prototype,get=P.getItem,set=P.setItem,remove=P.removeItem;
const chunk=384*1024,limit=6*1024*1024;
const ref=id=>f.doc(db,'users',uid,'saves',id),id=game+'-profile-v1';
const localKey=k=>'bb:'+uid+':'+game+':'+k;
function assertAccount(){if(!uid||auth.currentUser?.uid!==uid||locked||conflict)throw Error('계정 연결이 해제되었습니다.')}
function snapshot(){return JSON.stringify(Object.fromEntries(cloudKeys.map(k=>[k,memory.get(k)??null])))}
// Gameplay writes are session-memory only. Never persist a rolling unsaved backup.
function mark(){dirty=snapshot()!==ack;if(dirty&&!running&&!conflict)status.textContent=navigator.onLine?'☁ 자동 저장 대기':'☁ 오프라인 · 미저장';}
function beforeUnload(e){if(started&&!(homeExitUntil>Date.now())){e.preventDefault();e.returnValue='';}}
function installWarning(){if(!warningInstalled){window.addEventListener('beforeunload',beforeUnload);window.addEventListener('pointerdown',()=>{homeExitUntil=0;},true);window.addEventListener('keydown',()=>{homeExitUntil=0;},true);window.addEventListener('pageshow',()=>{homeExitUntil=0;});warningInstalled=true;}}
// Only a completed Home save may suppress the generic browser warning.
function allowHomeExit(){homeExitUntil=Date.now()+10000;}
function downloadBackup(raw,name){const url=URL.createObjectURL(new Blob([raw],{type:'application/json'})),a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
function exposeBackup(raw,name,label){const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=()=>downloadBackup(raw,name);if(gate.isConnected)gate.querySelector('div').append(b);else status.insertAdjacentElement('afterend',b);}
function install(){
 P.getItem=function(k){k=String(k);if(this===storage&&keys.includes(k))return memory.get(k)??null;return get.call(this,k)};
 P.setItem=function(k,v){k=String(k);if(this===storage&&keys.includes(k)){assertAccount();v=String(v);if(memory.get(k)===v)return;memory.set(k,v);if(cloudKeys.includes(k))mark();else try{set.call(storage,localKey(k),v)}catch(_){}return;}return set.call(this,k,v)};
 P.removeItem=function(k){k=String(k);if(this===storage&&keys.includes(k)){assertAccount();memory.delete(k);if(cloudKeys.includes(k))mark();else try{remove.call(storage,localKey(k))}catch(_){}return;}return remove.call(this,k)};
}
function decode(raw){const o=JSON.parse(raw);if(!o||typeof o!=='object'||cloudKeys.some(k=>!(k in o)||(o[k]!==null&&typeof o[k]!=='string')))throw Error('저장 형식 오류');return o}
function apply(raw){const o=decode(raw);for(const k of cloudKeys){if(o[k]===null)memory.delete(k);else memory.set(k,o[k]);}}
async function restore(){const m=await f.getDocFromServer(ref(id));if(m.exists()){const d=m.data();if(!Number.isSafeInteger(d.revision)||d.revision<1||!Number.isInteger(d.chunks)||d.chunks<1||d.chunks>16)throw Error('저장 정보 오류');const parts=await Promise.all(Array.from({length:d.chunks},(_,i)=>f.getDocFromServer(ref(id+'-part-'+i))));const arrays=parts.map(p=>{const v=p.data();if(v?.revision!==d.revision||!v.bytes?.toUint8Array)throw Error('다른 기기에서 저장 중입니다. 다시 접속하세요.');return v.bytes.toUint8Array()});const n=arrays.reduce((a,b)=>a+b.length,0);if(n>limit)throw Error('저장 용량 초과');const b=new Uint8Array(n);let pos=0;for(const a of arrays){b.set(a,pos);pos+=a.length;}apply(new TextDecoder('utf-8',{fatal:true}).decode(b));revision=d.revision;count=d.chunks;}
 ack=snapshot();
 // Older versions persisted unsaved progress continuously. Preserve those bytes,
 // but never silently load them over the last committed cloud checkpoint.
 const rawPending=get.call(storage,localKey('pending'));
 if(rawPending!==null){try{const p=JSON.parse(rawPending);if(!p||typeof p.data!=='string')throw Error('invalid');const o=decode(p.data);if(p.data!==ack){const v=o[keys[0]]??o[keys[1]]??cloudKeys.map(k=>o[k]).find(v=>v!==null);legacyBackup={raw:v??rawPending,name:'apartment-legacy-backup.json'};}}catch(_){legacyBackup={raw:rawPending,name:'apartment-legacy-raw-backup.json'};}}
 if(!m.exists()){const old=Object.fromEntries(cloudKeys.map(k=>[k,get.call(storage,k)]));if(Object.values(old).some(x=>x!==null)&&confirm('이 브라우저의 기존 '+game+' 저장 데이터를 불러올까요? 기존 데이터는 유지되며, 다음 수동/홈/10분 저장 때 계정에 반영됩니다.')){apply(JSON.stringify(old));dirty=snapshot()!==ack;}}
 for(const k of keys.filter(k=>!cloudKeys.includes(k))){const v=get.call(storage,localKey(k));if(v!==null)memory.set(k,v);}
}
// flush() is private to the three allowed checkpoint triggers.
async function flush(){assertAccount();if(!dirty)return;if(running)throw Error('저장 진행 중');if(!navigator.onLine)throw Error('오프라인 · 저장되지 않았습니다.');running=true;const data=snapshot(),expected=revision,next=expected+1;status.textContent='☁ 저장 중…';try{assertAccount();const bytes=new TextEncoder().encode(data);if(bytes.length>limit)throw Error('클라우드 저장 6MB 초과');const n=Math.ceil(bytes.length/chunk);
 await f.runTransaction(db,async tx=>{assertAccount();const m=await tx.get(ref(id));if((m.exists()?m.data().revision:0)!==expected){conflict=true;throw Error('다른 기기에 최신 저장이 있습니다.');}for(let i=0;i<n;i++)tx.set(ref(id+'-part-'+i),{revision:next,bytes:f.Bytes.fromUint8Array(bytes.slice(i*chunk,(i+1)*chunk))});for(let i=n;i<count;i++)tx.delete(ref(id+'-part-'+i));tx.set(ref(id),{revision:next,chunks:n,...rankRecord(data),updatedAt:f.serverTimestamp()});});
 revision=next;count=n;ack=data;dirty=snapshot()!==ack;lastError='';lastSaved=Date.now();status.textContent=dirty?'☁ 자동 저장 대기':'☁ 저장 완료 '+new Date(lastSaved).toLocaleTimeString('ko-KR');
 }catch(e){if(conflict){if(window.game?.running)try{document.getElementById('pauseGame')?.click()}catch(_){}const data=decode(snapshot()),v=data[keys[0]]??data[keys[1]]??cloudKeys.map(k=>data[k]).find(v=>v!==null);if(v!==undefined)exposeBackup(v,'apartment-cloud-conflict.json','충돌 데이터 JSON 백업');alert('다른 기기에 최신 저장이 있습니다. 현재 진행은 계정에 저장되지 않았습니다. 창을 닫기 전에 JSON 백업을 내려받으세요.');}throw e;}finally{running=false;}}
function checkpoint(reason){
 if(!['auto','manual','home'].includes(reason))return Promise.reject(Error('허용되지 않은 저장 경로'));
 const task=saveQueue.then(async()=>{if(!started)throw Error('게임 연결 중');assertAccount();if(reason==='home'&&window.game?.running)document.getElementById('pauseGame')?.click();
 if(!window.game||typeof window.game.saveGame!=='function'||await window.game.saveGame()===false)throw Error('게임 데이터 수집 실패');
 dirty=snapshot()!==ack;await flush();assertAccount();
 if(reason==='home'&&dirty)throw Error('저장 중 게임 데이터가 변경되었습니다. 다시 홈 버튼을 눌러주세요.');
 lastError='';if(!dirty)status.textContent=lastSaved?'☁ 저장 완료 '+new Date(lastSaved).toLocaleTimeString('ko-KR'):'☁ 변경 사항 없음';void syncRank();if(reason==='home')allowHomeExit();
 });
 const reported=task.catch(e=>{lastError=e.message||String(e);status.textContent=conflict?'⚠ 다른 기기 저장 충돌':'⚠ 저장 실패 · 미저장';console.error(e);throw e;});
 saveQueue=reported.catch(()=>{});return reported;
}
function manualSave(){void checkpoint('manual').catch(e=>alert('저장 실패: '+(e.message||e)+'\n창을 닫으면 미저장 진행이 사라질 수 있습니다.'));}
function autoSave(){if(autoQueued||document.hidden||!started||locked||conflict)return;autoQueued=true;void checkpoint('auto').catch(()=>{}).finally(()=>{autoQueued=false;});}
function fail(e){console.error(e);msg.textContent='연결 오류: '+(e.code||e.message);gate.querySelector('#bbRetry').hidden=false;}

let nickname='',rankBusy=false,rankAck=0,rankError='';
const validName=n=>typeof n==='string'&&/^[가-힣A-Za-z0-9]{1,8}$/.test(n);
function rankRecord(raw){try{const s=JSON.parse(JSON.parse(raw)[keys[0]]),n=s.progress.best;return Number.isSafeInteger(n)&&n>0?{score:n,rankKey:n}:{score:0,rankKey:0}}catch{return {score:0,rankKey:0}}}
async function resolveNickname(){const {sharedName,claimName}=await import('../shared-nickname.js?v=1');nickname=await sharedName(db,uid);if(validName(nickname))return;msg.textContent='공통 닉네임을 정해주세요. 한글·영문·숫자 1~8자';const form=document.createElement('form'),input=document.createElement('input'),button=document.createElement('button');input.required=true;input.maxLength=8;input.placeholder='닉네임';button.type='submit';button.textContent='확정';form.append(input,button);gate.querySelector('div').append(form);await new Promise(resolve=>{form.onsubmit=async e=>{e.preventDefault();const n=input.value.trim().normalize('NFC');if(!validName(n)){msg.textContent='한글·영문·숫자 1~8자를 입력하세요.';return}if(!confirm('공통 닉네임 '+n+'을 확정할까요?'))return;button.disabled=true;try{assertAccount();nickname=await claimName(db,uid,n);if(!validName(nickname))throw Error('닉네임 확인 실패');form.remove();resolve()}catch(e){button.disabled=false;msg.textContent='닉네임 저장 실패: '+e.message}}});msg.textContent='계정 저장 확인 중…'}
const ranks=()=>f.collection(db,'apartmentRankings');
const rankRef=()=>f.doc(ranks(),uid);
async function syncRank(){if(!started||!revision||rankBusy||conflict||locked||!validName(nickname))return;const record=rankRecord(ack);if(record.score<=rankAck)return;rankBusy=true;const expected=revision;try{const best=await f.runTransaction(db,async tx=>{assertAccount();const [manifest,old]=await Promise.all([tx.get(ref(id)),tx.get(rankRef())]);const m=manifest.data();if(!m||m.revision!==expected||m.score!==record.score)throw Error('저장 갱신 대기');const prior=old.data();if(Number.isSafeInteger(prior?.score)&&prior.score>=record.score)return prior.score;tx.set(rankRef(),{...record,nickname,updatedAt:f.serverTimestamp()});return record.score});rankAck=best;rankError=''}catch(e){rankError=e.code==='permission-denied'?'Firebase 랭킹 규칙 게시 후 이용 가능':'랭킹 동기화 대기'}finally{rankBusy=false}}
function installRanking(){const dialog=document.createElement('dialog');dialog.id='bbApartmentRankDialog';dialog.innerHTML='<div class="rankhead"><h3>🏆 경영 평가 랭킹</h3><button id="bbApartmentRankClose">닫기</button></div><p>21년 차 엔딩 최고 점수 · 공동 순위 · 초기화 후에도 최고 기록 유지</p><p id="bbApartmentMine"></p><p id="bbApartmentRankMsg" role="status"></p><table><thead><tr><th>순위</th><th>닉네임</th><th>점수</th></tr></thead><tbody id="bbApartmentRankRows"></tbody></table><button id="bbApartmentRankRefresh">새로고침</button>';document.body.append(dialog);const el=id=>document.getElementById(id);let seq=0;const fmt=n=>n.toLocaleString('ko-KR');async function show(){let now=++seq;el('bbApartmentRankMsg').textContent='조회 중…';el('bbApartmentRankRows').replaceChildren();try{await syncRank();const [list,mine]=await Promise.all([f.getDocs(f.query(ranks(),f.orderBy('rankKey','desc'),f.limit(50))),f.getDocFromServer(rankRef())]);if(now!==seq)return;let prev=-1,place=0;list.docs.forEach((d,i)=>{let r=d.data();if(!validName(r.nickname)||!Number.isSafeInteger(r.score)||r.score<=0||r.rankKey!==r.score)return;if(r.score!==prev)place=i+1;prev=r.score;const tr=document.createElement('tr');if(d.id===uid)tr.className='mine';for(let v of [place,r.nickname,fmt(r.score)]){const td=document.createElement('td');td.textContent=v;tr.append(td)}el('bbApartmentRankRows').append(tr)});const r=mine.data();el('bbApartmentMine').textContent=nickname+' · '+(r?.score?'최고 '+fmt(r.score)+'점':'21년 차 평가 후 등록');el('bbApartmentRankMsg').textContent=rankError||(!list.size?'등록 기록 없음':'상위 50명');}catch(e){if(now===seq)el('bbApartmentRankMsg').textContent=e.code==='permission-denied'?'Firebase 랭킹 규칙 게시 후 이용 가능':'랭킹 조회 실패 · 다시 시도'}}el('bbApartmentRank').onclick=()=>{if(!dialog.open)dialog.showModal();show()};el('bbApartmentRankClose').onclick=()=>dialog.close();el('bbApartmentRankRefresh').onclick=show;dialog.addEventListener('close',()=>seq++);}

try{const base='https://www.gstatic.com/firebasejs/11.10.0/';const [app,a,ff]=await Promise.all([import(base+'firebase-app.js'),import(base+'firebase-auth.js'),import(base+'firebase-firestore.js')]);f=ff;const instance=app.initializeApp(config);auth=a.getAuth(instance);db=f.getFirestore(instance);await a.setPersistence(auth,a.browserLocalPersistence);
 await new Promise((resolve,reject)=>{let first=true;a.onAuthStateChanged(auth,u=>{if(first){first=false;resolve(u);return}if(!u||u.uid!==uid){locked=true;location.replace('../');}},reject)}).then(async u=>{if(!u){location.replace('../');return;}uid=u.uid;await resolveNickname();await restore();assertAccount();install();for(const node of [...document.querySelectorAll('script[type="application/x-bombom-game"]')]){const s=document.createElement('script');if(node.dataset.parts){const paths=node.dataset.parts.split(',');const chunks=await Promise.all(paths.map(async path=>{const response=await fetch(path);if(!response.ok)throw Error('게임 리소스 로딩 실패: '+path);return response.text()}));assertAccount();s.textContent=chunks.join('');}else s.textContent=node.textContent;node.replaceWith(s);}if(!window.game)throw Error('게임 초기화 실패 · 기존 클라우드 저장을 보존합니다.');original.forEach(x=>x.inert=false);gate.remove();started=true;installRanking();document.getElementById('quickSave22')?.addEventListener('click',manualSave);document.getElementById('saveGame')?.addEventListener('click',manualSave);status.textContent=dirty?'☁ 자동 저장 대기':'☁ 계정 연결';document.getElementById('bbApartmentMessage').textContent='공통 닉네임: '+nickname+' · '+saveNotice;if(legacyBackup){exposeBackup(legacyBackup.raw,legacyBackup.name,'이전 버전 미전송 백업 다운로드');document.getElementById('bbApartmentMessage').textContent+=' · 이전 미전송 백업은 자동 복원하지 않습니다.';}installWarning();setInterval(autoSave,SAVE_INTERVAL_MS);window.addEventListener('online',()=>{if(dirty||lastError)status.textContent='☁ 연결 복구 · 다음 저장 대기';});window.addEventListener('offline',()=>{status.textContent='☁ 오프라인 · 저장 불가';});status.onclick=manualSave;});
}catch(e){fail(e)}

installHome({ready:()=>started&&!locked&&!conflict,save:()=>checkpoint('home')});
