import {installHome,waitIdle} from '../bombom-home.js?v=1';
// Shared account storage bridge for standalone BOMBOM games.
const game='onsen';
const specs={onsen:['onsen-town-v010','onsen-town-v010-previous']};
const keys=specs[game];if(!keys)throw Error('Unknown game');
const cloudKeys=keys;
const preferenceKeys=['onsen-town-settings-v1','onsen-ui-favorites-v1','onsen-updates-seen-v1.0.11'];
const AUTO_SAVE_MS=10*60*1000;
const managedKeys=[...cloudKeys,...preferenceKeys];
const gate=document.createElement('div');gate.style.cssText='position:fixed;inset:0;z-index:2147483647;background:#10151e;color:white;display:grid;place-items:center;text-align:center;font:16px system-ui;padding:20px';gate.innerHTML='<div style="max-width:400px"><h2>BOMBOM GAMES</h2><p id="bbMessage">계정 저장 확인 중…</p><a href="../" style="color:#e7bf76">메인 페이지로 돌아가기</a><p><button id="bbRetry" hidden>다시 시도</button></p></div>';document.body.append(gate);
const msg=gate.querySelector('#bbMessage');gate.querySelector('#bbRetry').onclick=()=>location.reload();
const original=[...document.body.children].filter(x=>x!==gate&&x.tagName!=='SCRIPT');original.forEach(x=>x.inert=true);
const status=document.createElement('button');status.id='bbCloudStatus';status.style.cssText='position:static;background:#182235ee;color:white;border:1px solid #64748b;border-radius:7px;padding:6px;font:11px system-ui;cursor:pointer';status.textContent='클라우드 연결';status.title='수동 저장 · 10분 자동 저장 · 창 닫기/새로고침 시 저장하지 않음';
const config={apiKey:"AIzaSyCZt_8RUuoGWoZ0oB7wXxGAZIb5M5N_aKw",authDomain:"bombom-games.firebaseapp.com",projectId:"bombom-games",storageBucket:"bombom-games.firebasestorage.app",messagingSenderId:"906260317001",appId:"1:906260317001:web:e289435785ec4ec0c55098"};
let nickname='',rankAck=-1,rankBusy=false,rankError='',rankSeq=0;let lastSaved=0;let auth,db,f,uid,revision=0,count=0,dirty=false,locked=false,running=false,started=false,conflict=false,seq=0,ack='',lastError='';
const memory=new Map(),prefAck=new Map(),storage=window.localStorage,P=Storage.prototype,get=P.getItem,set=P.setItem,remove=P.removeItem;
let legacyBackup=null,homePending=false,homeLeaveUntil=0;
const chunk=384*1024,limit=6*1024*1024;
const ref=id=>f.doc(db,'users',uid,'saves',id),id=game+'-profile-v1';
const localKey=k=>'bb:'+uid+':'+game+':'+k;
function assertAccount(){if(!uid||auth.currentUser?.uid!==uid||locked||conflict)throw Error('계정 연결이 해제되었습니다.')}
function snapshot(){return JSON.stringify(Object.fromEntries(cloudKeys.map(k=>[k,memory.get(k)??null])))}
function prefsDirty(){return preferenceKeys.some(k=>(memory.get(k)??null)!==(prefAck.get(k)??null))}
function setStatus(text){status.textContent=text;const e=document.getElementById('saveStatus35');if(e)e.textContent=text+' · 10분 자동 저장'}
function mark(){seq++;dirty=snapshot()!==ack;if(!running&&!conflict)setStatus(dirty||prefsDirty()?'☁ 미저장 · 다음 저장 대기':'☁ 저장 완료');}
function install(){
 for(const k of preferenceKeys){const v=get.call(storage,k);prefAck.set(k,v);if(v!==null)memory.set(k,v)}
 P.getItem=function(k){k=String(k);if(this===storage&&managedKeys.includes(k))return memory.get(k)??null;return get.call(this,k)};
 P.setItem=function(k,v){k=String(k);if(this===storage&&managedKeys.includes(k)){assertAccount();v=String(v);if(memory.get(k)===v)return;memory.set(k,v);mark();return;}return set.call(this,k,v)};
 P.removeItem=function(k){k=String(k);if(this===storage&&managedKeys.includes(k)){assertAccount();memory.delete(k);mark();return;}return remove.call(this,k)};
}
function downloadLegacy(){if(!legacyBackup)return;const url=URL.createObjectURL(new Blob([legacyBackup],{type:'application/json'})),a=document.createElement('a');a.href=url;a.download='onsen-previous-pending.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
function decode(raw){const o=JSON.parse(raw);if(!o||typeof o!=='object'||cloudKeys.some(k=>!(k in o)||(o[k]!==null&&typeof o[k]!=='string')))throw Error('저장 형식 오류');for(const k of cloudKeys)if(o[k]!==null)JSON.parse(o[k]);return o}
function apply(raw){const o=decode(raw);for(const k of cloudKeys){if(o[k]===null)memory.delete(k);else memory.set(k,o[k]);}}
async function restore(){const m=await f.getDocFromServer(ref(id));if(m.exists()){const d=m.data();if(!Number.isSafeInteger(d.revision)||d.revision<1||!Number.isInteger(d.chunks)||d.chunks<1||d.chunks>16)throw Error('저장 정보 오류');const parts=await Promise.all(Array.from({length:d.chunks},(_,i)=>f.getDocFromServer(ref(id+'-part-'+i))));const arrays=parts.map(p=>{const v=p.data();if(v?.revision!==d.revision||!v.bytes?.toUint8Array)throw Error('다른 기기에서 저장 중입니다. 다시 접속하세요.');return v.bytes.toUint8Array()});const n=arrays.reduce((a,b)=>a+b.length,0);if(n>limit)throw Error('저장 용량 초과');const b=new Uint8Array(n);let pos=0;for(const a of arrays){b.set(a,pos);pos+=a.length;}apply(new TextDecoder('utf-8',{fatal:true}).decode(b));revision=d.revision;count=d.chunks;}
 ack=snapshot();
 // Old unsent data is never replayed automatically. Keep original bytes untouched.
 try{const p=JSON.parse(get.call(storage,localKey('pending'))||'null');if(p&&p.data!==ack){const old=decode(p.data);if(old[cloudKeys[0]]!==null)legacyBackup=old[cloudKeys[0]];}}catch(_){}
 if(!m.exists()){const old=Object.fromEntries(cloudKeys.map(k=>[k,get.call(storage,k)]));if(Object.values(old).some(x=>x!==null)&&confirm('이 브라우저의 기존 저장을 현재 계정에 불러올까요? 다음 수동·홈·10분 저장 시 반영됩니다.')){apply(JSON.stringify(old));dirty=snapshot()!==ack;}}
}
async function flush(){
 assertAccount();const data=snapshot();dirty=data!==ack;if(!dirty)return true;
 const expected=revision,next=expected+1;const bytes=new TextEncoder().encode(data);if(bytes.length>limit)throw Error('클라우드 저장 6MB 초과');const n=Math.ceil(bytes.length/chunk);
 await f.runTransaction(db,async tx=>{assertAccount();const m=await tx.get(ref(id));assertAccount();if((m.exists()?m.data().revision:0)!==expected){conflict=true;throw Error('다른 기기에 최신 저장이 있습니다. 현재 진행을 파일로 내보내세요.');}for(let i=0;i<n;i++)tx.set(ref(id+'-part-'+i),{revision:next,bytes:f.Bytes.fromUint8Array(bytes.slice(i*chunk,(i+1)*chunk))});for(let i=n;i<count;i++)tx.delete(ref(id+'-part-'+i));tx.set(ref(id),{revision:next,chunks:n,...(rankRecord(data)||{}),updatedAt:f.serverTimestamp()});});
 assertAccount();revision=next;count=n;ack=data;dirty=snapshot()!==ack;return true;
}
async function checkpoint(reason){
 if(!['manual','auto','home'].includes(reason)||!started||locked||conflict)return false;
 if(reason==='auto'&&(document.hidden||running||homePending||!navigator.onLine))return false;
 if(reason!=='home'&&homePending)return false;
 if(running){if(reason==='manual')setStatus('☁ 이전 저장 진행 중');return false}
 running=true;setStatus('☁ 저장 중…');
 try{assertAccount();if(!navigator.onLine)throw Error('인터넷 연결 필요');const g=window.__onsen;if(!g||typeof g.save!=='function'||g.save(false)===false)throw Error('게임 저장 데이터 확인 실패');
 const prefs=new Map(preferenceKeys.map(k=>[k,memory.get(k)??null]));await flush();assertAccount();
 // Local preferences are written only after an authorized checkpoint succeeds.
 for(const [k,v] of prefs){if(v===(prefAck.get(k)??null))continue;if(v===null)remove.call(storage,k);else set.call(storage,k,v);prefAck.set(k,v)}
 await syncRank();assertAccount();lastError='';lastSaved=Date.now();dirty=snapshot()!==ack;setStatus(dirty||prefsDirty()?'☁ 저장 완료 · 새 변경 대기':rankError?'☁ 진행 저장 완료 · 랭킹 대기':'☁ 저장 완료 '+new Date(lastSaved).toLocaleTimeString('ko-KR'));return true;
 }catch(e){lastError=e.message;setStatus(conflict?'⚠ 다른 기기 저장 충돌':'⚠ 저장 실패 · '+lastError);if(conflict)window.__onsen?.pauseForCloudConflict();console.error(e);return false}finally{running=false}
}
function installSaveControls(){
 document.addEventListener('click',e=>{const b=e.target.closest?.('#save,#manualSave35');if(!b)return;e.preventDefault();e.stopImmediatePropagation();void checkpoint('manual');},true);
 status.onclick=()=>{if(conflict){alert(lastError);return}void checkpoint('manual')};
 const updateSettings=()=>{const e=document.getElementById('saveStatus35');if(!e)return;e.textContent=status.textContent+' · 10분 자동 저장';if(!document.getElementById('bbSavePolicyNote')){const note=document.createElement('p');note.id='bbSavePolicyNote';note.className='setting35note';note.textContent='홈·수동·10분 자동 저장만 적용됩니다. 창 닫기·강제 종료·새로고침 시 저장하지 않습니다.';e.after(note);if(legacyBackup){const b=document.createElement('button');b.type='button';b.textContent='기존 미전송 백업 다운로드';b.onclick=downloadLegacy;note.after(b)}}};
 const dialog=document.getElementById('dialog');if(dialog)new MutationObserver(updateSettings).observe(dialog,{childList:true});
 window.addEventListener('beforeunload',e=>{if(started&&Date.now()>=homeLeaveUntil){e.preventDefault();e.returnValue='';}});
 for(const ev of ['pointerdown','keydown','pageshow'])window.addEventListener(ev,()=>{homeLeaveUntil=0});
 window.addEventListener('offline',()=>{if(!running)setStatus('☁ 오프라인 · 미저장 진행은 임시 유지')});
 setInterval(()=>{void checkpoint('auto')},AUTO_SAVE_MS);
}
function fail(e){console.error(e);msg.textContent='연결 오류: '+(e.code||e.message);gate.querySelector('#bbRetry').hidden=false;}

const BASE=1000000000,rankLabels=['','작은 여관','소문난 온천','지역 명소','인기 관광지','전국 명문 여관','최고 명문 여관','지역 미식 명소','광역 온천 관광지','사계절 명문 리조트','명품 시설 최종 인증'];
const validName=n=>typeof n==='string'&&/^[가-힣A-Za-z0-9]{1,8}$/.test(n);
function rankState(s){if(!s||s.version!==1||!Number.isSafeInteger(s.total?.visitors)||s.total.visitors<0)return null;let regions=Math.max(1,Math.min(5,Math.floor(Number(s.growth?.tier)||1)));let claims=Array.isArray(s.advanced?.claimed)?s.advanced.claimed:[];if(regions===5&&claims.includes('master')){regions=6;for(const p of (Array.isArray(s.legacy26?.projects)?s.legacy26.projects:[]).slice(0,3)){if(!p||p.claimed!==true)break;regions++;}if(regions===9&&claims.includes('luxury27'))regions=10;}let score=Math.min(BASE-1,s.total.visitors);return {regions,score,rankKey:regions*BASE+score};}
function rankRecord(raw){try{return rankState(JSON.parse(JSON.parse(raw)[cloudKeys[0]]))}catch{return null}}
const validRank=r=>r&&Number.isInteger(r.regions)&&r.regions>=1&&r.regions<=10&&Number.isInteger(r.score)&&r.score>=0&&r.score<BASE&&r.rankKey===r.regions*BASE+r.score&&validName(r.nickname);
const ranks=()=>f.collection(db,'onsenRankings');
const rankRef=()=>f.doc(ranks(),uid);
async function resolveNickname(){const {sharedName,claimName}=await import('../shared-nickname.js?v=1');nickname=await sharedName(db,uid);if(validName(nickname))return;msg.textContent='공통 닉네임을 정해주세요. 한글·영문·숫자 1~8자, 설정 후 변경할 수 없습니다.';const form=document.createElement('form'),input=document.createElement('input'),button=document.createElement('button');input.required=true;input.maxLength=8;input.autocomplete='off';input.placeholder='닉네임';button.textContent='확정';button.type='submit';form.append(input,button);gate.querySelector('div').append(form);await new Promise((resolve,reject)=>{form.onsubmit=async e=>{e.preventDefault();let n=input.value.trim().normalize('NFC');if(!validName(n)){msg.textContent='한글·영문·숫자 1~8자를 입력하세요.';return;}if(!confirm('닉네임 '+n+'을 확정할까요? 변경할 수 없습니다.'))return;button.disabled=true;try{assertAccount();nickname=await claimName(db,uid,n);if(!validName(nickname))throw Error('닉네임 저장 실패');form.remove();resolve()}catch(e){button.disabled=false;msg.textContent='닉네임 저장 실패: '+(e.code||e.message)}};});msg.textContent='계정 저장 확인 중…';}
async function syncRank(){if(!started||!revision||rankBusy||conflict||locked||!validName(nickname))return;const record=rankRecord(ack);if(!record||record.rankKey<=rankAck)return;rankBusy=true;const expected=revision;try{const saved=await f.runTransaction(db,async tx=>{assertAccount();const [manifest,old]=await Promise.all([tx.get(ref(id)),tx.get(rankRef())]);const d=manifest.data();if(!d||d.revision!==expected||d.rankKey!==record.rankKey)throw Error('저장 갱신 대기');const prior=old.data();if(validRank(prior)&&prior.rankKey>=record.rankKey)return prior;const next={...record,nickname};tx.set(rankRef(),{...next,updatedAt:f.serverTimestamp()});return next;});rankAck=saved.rankKey;rankError='';}catch(e){rankError=e.code==='permission-denied'?'Firebase 랭킹 규칙 적용 대기 · 계정 저장은 별도':'랭킹 동기화 대기';}finally{rankBusy=false}}
function installRanking(){const panel=document.createElement('div');panel.id='bbRankPanel';panel.hidden=true;panel.style.cssText='position:fixed;inset:0;z-index:9999999;background:#262b2388;padding:12px;display:grid;place-items:center';panel.innerHTML='<section role="dialog" aria-modal="true" aria-label="온천마을 랭킹" style="background:#fffaf0;border:1px solid #a99b80;border-radius:12px;padding:15px;width:min(520px,100%);max-height:88vh;overflow:auto;box-shadow:0 10px 40px #0004"><div style="display:flex;align-items:center;justify-content:space-between;gap:8px"><h2 style="margin:0">🏆 진행도 랭킹</h2><button id="bbRankClose">닫기</button></div><p id="bbRankMine"></p><p class="small">최고 성장 단계 우선 · 동점은 누적 방문객 · 완전 동점 공동 순위</p><p id="bbRankMsg" role="status"></p><table style="width:100%;border-collapse:collapse;text-align:left;font-size:12px"><thead><tr><th>순위</th><th>닉네임</th><th>성장 단계</th><th>방문객</th></tr></thead><tbody id="bbRankRows"></tbody></table><button id="bbRankRefresh" style="margin-top:10px">새로고침</button></section>';document.body.append(panel);const style=document.createElement('style');style.textContent='#bbRankPanel[hidden]{display:none!important}#bbRankPanel td,#bbRankPanel th{padding:8px 4px;border-bottom:1px solid #ded2bd;overflow-wrap:anywhere}#bbRankPanel tr.mine{background:#e5edd9}';document.head.append(style);
const el=k=>document.getElementById(k),close=()=>{panel.hidden=true;rankSeq++},fmt=n=>n.toLocaleString('ko-KR');async function show(){const seq=++rankSeq;const cur=rankState(window.__onsen?.state);el('bbRankMine').textContent=nickname+' · 현재 '+(cur?cur.regions+'/10 '+rankLabels[cur.regions]:'—');el('bbRankMsg').textContent='조회 중…';el('bbRankRows').replaceChildren();try{const [rows,mine]=await Promise.all([f.getDocs(f.query(ranks(),f.orderBy('rankKey','desc'),f.limit(50))),f.getDocFromServer(rankRef())]);if(seq!==rankSeq)return;let prev=-1,place=0;const list=rows.docs.filter(d=>validRank(d.data()));list.forEach((d,i)=>{const r=d.data();if(prev!==r.rankKey)place=i+1;prev=r.rankKey;const tr=document.createElement('tr');if(d.id===uid)tr.className='mine';for(const value of [place,r.nickname,r.regions+'/10 '+rankLabels[r.regions],fmt(r.score)]){let td=document.createElement('td');td.textContent=value;tr.append(td)}el('bbRankRows').append(tr)});const best=mine.data();if(validRank(best)){const count=await f.getCountFromServer(f.query(ranks(),f.where('rankKey','>',best.rankKey)));if(seq!==rankSeq)return;el('bbRankMine').textContent=nickname+' · '+fmt(count.data().count+1)+'위 · 최고 '+best.regions+'/10 '+rankLabels[best.regions]+' · 방문 '+fmt(best.score)+'명';}el('bbRankMsg').textContent=rankError||(!list.length?'등록된 기록 없음':'상위 50명 · 최고 기록 보존');}catch(e){if(seq===rankSeq)el('bbRankMsg').textContent=e.code==='permission-denied'?'Firebase 랭킹 규칙 게시 후 이용 가능':rankError||'랭킹 조회 실패 · 다시 시도';}}
el('bbRank').onclick=()=>{panel.hidden=false;show()};el('bbRankClose').onclick=close;el('bbRankRefresh').onclick=show;panel.onclick=e=>{if(e.target===panel)close()};window.addEventListener('keydown',e=>{if(!panel.hidden){e.stopImmediatePropagation();if(e.key==='Escape'){e.preventDefault();close()}}},true);}

try{const base='https://www.gstatic.com/firebasejs/11.10.0/';const [app,a,ff]=await Promise.all([import(base+'firebase-app.js'),import(base+'firebase-auth.js'),import(base+'firebase-firestore.js')]);f=ff;const instance=app.initializeApp(config);auth=a.getAuth(instance);db=f.getFirestore(instance);await a.setPersistence(auth,a.browserLocalPersistence);
 await new Promise((resolve,reject)=>{let first=true;a.onAuthStateChanged(auth,u=>{if(first){first=false;resolve(u);return}if(!u||u.uid!==uid){locked=true;location.replace('../');}},reject)}).then(async u=>{if(!u){location.replace('../');return;}uid=u.uid;await resolveNickname();await restore();assertAccount();install();for(const node of [...document.querySelectorAll('script[type="application/x-bombom-game"]')]){const s=document.createElement('script');if(node.dataset.parts){const paths=node.dataset.parts.split(',');const chunks=await Promise.all(paths.map(async path=>{const response=await fetch(path);if(!response.ok)throw Error('게임 리소스 로딩 실패: '+path);return response.text()}));assertAccount();s.textContent=chunks.join('');}else s.textContent=node.textContent;node.replaceWith(s);}original.forEach(x=>x.inert=false);gate.remove();document.querySelector('.top .row').append(status);started=true;setStatus(dirty||prefsDirty()?'☁ 미저장 · 다음 저장 대기':'☁ 계정 연결 · 10분 자동 저장');installRanking();installSaveControls();});
}catch(e){fail(e)}

installHome({ready:()=>started&&!locked&&!conflict,warning:'현재 여관 진행과 설정을 저장한 뒤 이동합니다.',save:async()=>{
 homePending=true;const app=document.querySelector('.app');try{await waitIdle(()=>running);assertAccount();document.querySelector('[data-speed="0"]')?.click();if(app)app.inert=true;if(!await checkpoint('home'))throw Error(lastError||'계정 저장 확인 실패');homeLeaveUntil=Date.now()+5000;
 }finally{if(app)app.inert=false;homePending=false;}
}});
