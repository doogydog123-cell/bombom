// Shared account storage bridge for standalone BOMBOM games.
const game=document.documentElement.dataset.bombomGame;
const specs={deepmine1:['deepvein_benchmark_v1'],deepmine2:['deepvein_worlds_v01'],ForgeKnight:['forge_knight_original_v01'],wanderer:['wanderer_nomad_v01'],aura:['aura_knights_v076','aura_knights_survival082','aura_knights_backups084']};
const keys=specs[game];if(!keys)throw Error('Unknown game');
const cloudKeys=keys.filter(k=>k!=='aura_knights_backups084');
const gate=document.createElement('div');gate.style.cssText='position:fixed;inset:0;z-index:2147483647;background:#10151e;color:white;display:grid;place-items:center;text-align:center;font:16px system-ui;padding:20px';gate.innerHTML='<div style="max-width:400px"><h2>BOMBOM GAMES</h2><p id="bbMessage">계정 저장 확인 중…</p><a href="../" style="color:#e7bf76">메인 페이지로 돌아가기</a><p><button id="bbRetry" hidden>다시 시도</button></p></div>';document.body.append(gate);
const msg=gate.querySelector('#bbMessage');gate.querySelector('#bbRetry').onclick=()=>location.reload();
const original=[...document.body.children].filter(x=>x!==gate&&x.tagName!=='SCRIPT');original.forEach(x=>x.inert=true);
const status=document.createElement('button');status.style.cssText='position:fixed;right:6px;bottom:6px;z-index:999999;background:#182235ee;color:white;border:1px solid #64748b;border-radius:7px;padding:6px;font:11px system-ui;cursor:pointer';status.textContent='클라우드 연결';status.title='클릭하면 저장 상태 확인 및 수동 동기화';
const config={apiKey:"AIzaSyCZt_8RUuoGWoZ0oB7wXxGAZIb5M5N_aKw",authDomain:"bombom-games.firebaseapp.com",projectId:"bombom-games",storageBucket:"bombom-games.firebasestorage.app",messagingSenderId:"906260317001",appId:"1:906260317001:web:e289435785ec4ec0c55098"};
let auth,db,f,uid,revision=0,count=0,dirty=false,locked=false,running=false,started=false,conflict=false,seq=0,ack='',lastError='';
const memory=new Map(),storage=window.localStorage,P=Storage.prototype,get=P.getItem,set=P.setItem,remove=P.removeItem;
const chunk=384*1024,limit=6*1024*1024;
const ref=id=>f.doc(db,'users',uid,'saves',id),id=game+'-profile-v1';
const localKey=k=>'bb:'+uid+':'+game+':'+k;
function assertAccount(){if(!uid||auth.currentUser?.uid!==uid||locked)throw Error('계정 연결이 해제되었습니다.')}
function snapshot(){return JSON.stringify(Object.fromEntries(cloudKeys.map(k=>[k,memory.get(k)??null])))}
function pending(){try{set.call(storage,localKey('pending'),JSON.stringify({revision,data:snapshot()}))}catch(e){lastError='브라우저 백업 공간 부족';}}
function mark(){seq++;dirty=snapshot()!==ack;if(dirty)pending();else if(!running)try{remove.call(storage,localKey('pending'))}catch(_){}}
function install(){
 P.getItem=function(k){k=String(k);if(this===storage&&keys.includes(k))return memory.get(k)??null;return get.call(this,k)};
 P.setItem=function(k,v){k=String(k);if(this===storage&&keys.includes(k)){assertAccount();v=String(v);if(memory.get(k)===v)return;memory.set(k,v);if(cloudKeys.includes(k))mark();else try{set.call(storage,localKey(k),v)}catch(_){}return;}return set.call(this,k,v)};
 P.removeItem=function(k){k=String(k);if(this===storage&&keys.includes(k)){assertAccount();memory.delete(k);if(cloudKeys.includes(k))mark();else try{remove.call(storage,localKey(k))}catch(_){}return;}return remove.call(this,k)};
}
function decode(raw){const o=JSON.parse(raw);if(!o||typeof o!=='object'||cloudKeys.some(k=>!(k in o)||(o[k]!==null&&typeof o[k]!=='string')))throw Error('저장 형식 오류');for(const k of cloudKeys)if(o[k]!==null)JSON.parse(o[k]);return o}
function apply(raw){const o=decode(raw);for(const k of cloudKeys){if(o[k]===null)memory.delete(k);else memory.set(k,o[k]);}}
async function restore(){const m=await f.getDocFromServer(ref(id));if(m.exists()){const d=m.data();if(!Number.isSafeInteger(d.revision)||d.revision<1||!Number.isInteger(d.chunks)||d.chunks<1||d.chunks>16)throw Error('저장 정보 오류');const parts=await Promise.all(Array.from({length:d.chunks},(_,i)=>f.getDocFromServer(ref(id+'-part-'+i))));const arrays=parts.map(p=>{const v=p.data();if(v?.revision!==d.revision||!v.bytes?.toUint8Array)throw Error('다른 기기에서 저장 중입니다. 다시 접속하세요.');return v.bytes.toUint8Array()});const n=arrays.reduce((a,b)=>a+b.length,0);if(n>limit)throw Error('저장 용량 초과');const b=new Uint8Array(n);let pos=0;for(const a of arrays){b.set(a,pos);pos+=a.length;}apply(new TextDecoder('utf-8',{fatal:true}).decode(b));revision=d.revision;count=d.chunks;}
 ack=snapshot();
 let p=null;try{p=JSON.parse(get.call(storage,localKey('pending'))||'null')}catch(_){}
 if(p){if(p.revision===revision){apply(p.data);dirty=snapshot()!==ack;}else if(p.data===ack){remove.call(storage,localKey('pending'));}else{conflict=true;lastError='다른 기기 저장과 미전송 백업 충돌. 기존 백업을 보존합니다.';throw Error(lastError);}}
 else if(!m.exists()){const old=Object.fromEntries(cloudKeys.map(k=>[k,get.call(storage,k)]));if(Object.values(old).some(x=>x!==null)&&confirm('이 브라우저의 기존 '+game+' 저장 데이터를 현재 Google 계정으로 복사할까요? 기존 데이터는 유지됩니다.')){apply(JSON.stringify(old));dirty=true;pending();}}
 for(const k of keys.filter(k=>!cloudKeys.includes(k))){const v=get.call(storage,localKey(k));if(v!==null)memory.set(k,v);}
}
async function flush(){if(!dirty||running||locked||conflict)return;running=true;const data=snapshot(),expected=revision,next=expected+1;status.textContent='☁ 저장 중…';try{assertAccount();const bytes=new TextEncoder().encode(data);if(bytes.length>limit)throw Error('클라우드 저장 6MB 초과');const n=Math.ceil(bytes.length/chunk);
 await f.runTransaction(db,async tx=>{assertAccount();const m=await tx.get(ref(id));if((m.exists()?m.data().revision:0)!==expected){conflict=true;throw Error('다른 기기에 최신 저장이 있습니다. 현재 백업 보존 중.');}for(let i=0;i<n;i++)tx.set(ref(id+'-part-'+i),{revision:next,bytes:f.Bytes.fromUint8Array(bytes.slice(i*chunk,(i+1)*chunk))});for(let i=n;i<count;i++)tx.delete(ref(id+'-part-'+i));tx.set(ref(id),{revision:next,chunks:n,updatedAt:f.serverTimestamp()});});
 revision=next;count=n;ack=data;dirty=snapshot()!==ack;if(dirty)pending();else try{remove.call(storage,localKey('pending'))}catch(_){};lastError='';status.textContent='☁ 저장 완료';}catch(e){lastError=e.message;status.textContent='⚠ 저장 실패';console.error(e)}finally{running=false}}
function fail(e){console.error(e);msg.textContent='연결 오류: '+(e.code||e.message);gate.querySelector('#bbRetry').hidden=false;}
try{const base='https://www.gstatic.com/firebasejs/11.10.0/';const [app,a,ff]=await Promise.all([import(base+'firebase-app.js'),import(base+'firebase-auth.js'),import(base+'firebase-firestore.js')]);f=ff;const instance=app.initializeApp(config);auth=a.getAuth(instance);db=f.getFirestore(instance);await a.setPersistence(auth,a.browserLocalPersistence);
 await new Promise((resolve,reject)=>{let first=true;a.onAuthStateChanged(auth,u=>{if(first){first=false;resolve(u);return}if(!u||u.uid!==uid){locked=true;location.replace('../');}},reject)}).then(async u=>{if(!u){location.replace('../');return;}uid=u.uid;await restore();assertAccount();install();for(const node of [...document.querySelectorAll('script[type="application/x-bombom-game"]')]){const s=document.createElement('script');if(node.dataset.parts){const paths=node.dataset.parts.split(',');const chunks=await Promise.all(paths.map(async path=>{const response=await fetch(path);if(!response.ok)throw Error('게임 리소스 로딩 실패: '+path);return response.text()}));assertAccount();s.textContent=chunks.join('');}else s.textContent=node.textContent;node.replaceWith(s);}original.forEach(x=>x.inert=false);gate.remove();document.body.append(status);started=true;status.textContent='☁ 계정 연결';if(dirty)flush();setInterval(flush,15000);document.addEventListener('visibilitychange',()=>{if(document.hidden)flush()});window.addEventListener('pagehide',()=>{if(dirty)pending();flush()});status.onclick=()=>{if(lastError)alert(lastError);else if(!dirty)alert('현재 저장 완료 · '+(u.email||'Google 계정'));flush()};});
}catch(e){fail(e)}
