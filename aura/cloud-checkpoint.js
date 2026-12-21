import {intro,restoreNotice} from '../checkpoint.js';
// Aura-only checkpoint cloud bridge. Shared cloud-game.js is unchanged.
const game=document.documentElement.dataset.bombomGame;
if(game!=='aura')throw Error('Aura-only cloud bridge');
const keys=['aura_knights_v076','aura_knights_survival082','aura_knights_backups084'];
const cloudKeys=keys.filter(k=>k!=='aura_knights_backups084');
const gate=document.createElement('div');gate.style.cssText='position:fixed;inset:0;z-index:2147483647;background:#10151e;color:white;display:grid;place-items:center;text-align:center;font:16px system-ui;padding:20px';gate.innerHTML='<div style="max-width:400px"><h2>BOMBOM GAMES</h2><p id="bbMessage">계정 저장 확인 중…</p><a href="../" style="color:#e7bf76">메인 페이지로 돌아가기</a><p><button id="bbRetry" hidden>다시 시도</button></p></div>';document.body.append(gate);
const msg=gate.querySelector('#bbMessage');gate.querySelector('#bbRetry').onclick=()=>location.reload();
const original=[...document.body.children].filter(x=>x!==gate&&x.tagName!=='SCRIPT');original.forEach(x=>x.inert=true);
const config={apiKey:"AIzaSyCZt_8RUuoGWoZ0oB7wXxGAZIb5M5N_aKw",authDomain:"bombom-games.firebaseapp.com",projectId:"bombom-games",storageBucket:"bombom-games.firebasestorage.app",messagingSenderId:"906260317001",appId:"1:906260317001:web:e289435785ec4ec0c55098"};
const pacificDay=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'America/Los_Angeles',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
function quotaBlocked(){return quotaDay===pacificDay();}
const ref=id=>f.doc(db,'users',uid,'saves',id),id=game+'-profile-v1';
const localKey=k=>'bb:'+uid+':'+game+':'+k;
function decode(raw){const o=JSON.parse(raw);if(!o||typeof o!=='object'||cloudKeys.some(k=>!(k in o)||(o[k]!==null&&typeof o[k]!=='string')))throw Error('저장 형식 오류');for(const k of cloudKeys)if(o[k]!==null)JSON.parse(o[k]);return o}
function auraRankValues(raw){
 try{
  const obj=JSON.parse(raw),c=JSON.parse(obj[cloudKeys[0]]||'null'),v=JSON.parse(obj[cloudKeys[1]]||'null');
  const progress=Array.isArray(c?.difficultyProgress)?c.difficultyProgress:[c];
  let campaignRank=0;
  for(let i=0;i<4;i++){
   const cleared=progress[i]?.cleared;
   if(Array.isArray(cleared))for(const n of cleared)if(Number.isInteger(n)&&n>=1&&n<=120)campaignRank=Math.max(campaignRank,i*120+n);
   if(!Array.isArray(cleared)||!cleared.includes(120))break;
  }
  const best=v?.eligibleBest??v?.best;
  const survivalRank=Number.isSafeInteger(best)&&best>=0&&best<=1000000?best:0;
  return {campaignRank,survivalRank};
 }catch(_){return {campaignRank:0,survivalRank:0};}
}
const validRankName=n=>typeof n==='string'&&/^[가-힣A-Za-z0-9]{1,8}$/.test(n);
const query=new URLSearchParams(location.search);
const qa=query.get('qa')==='1', guest=qa||query.get('guest')==='1'||query.get('account')!=='1';
const home=guest?'../index.html?guest=1':'../index.html';
gate.querySelector('a').href=home;
const byId=id=>document.getElementById(id);
const status=byId('aState'),dialog=document.createElement('dialog');
dialog.id='aDialog';document.body.append(dialog);
const interval=300000,limit=6*1024*1024;
let auth,db,f,uid,revision=0,ack='',lastSaved=0,quotaDay='',rankName,rankBest;
let slot,current,localFailure='',backupFailure='',serverError='',historyDB;
let locked=false,leaving=false,conflict=false,busy=null,manualAt=0,due=0;
let practice=false,runPractice=false,cloudPractice=false,cloudRunPractice=false;
const time=t=>t?new Date(t).toLocaleTimeString('ko-KR'):'없음';
const stored=(x)=>JSON.stringify({[keys[0]]:JSON.stringify(x.campaign),[keys[1]]:JSON.stringify(x.survival)});
function unpack(raw){
 const d=decode(raw);
 return {format:'aura-knights-save',schema:1,campaign:JSON.parse(d[keys[0]]),survival:JSON.parse(d[keys[1]])||{profile:null,run:null,best:0,milestones:[]}};
}
function openHistory(){
 return new Promise((resolve,reject)=>{
  const req=indexedDB.open('aura-history',1);
  req.onupgradeneeded=()=>req.result.createObjectStore('slots');
  req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);
 });
}
function archive(record){
 if(!historyDB||!record)return;
 try{
  const tx=historyDB.transaction('slots','readwrite'),store=tx.objectStore('slots');
  tx.onabort=()=>{backupFailure='순환 백업 실패'};
  const req=store.get(slot);
  req.onsuccess=()=>store.put([record,...(req.result||[]).slice(0,2)],slot);
 }catch{backupFailure='순환 백업 실패'}
}
function changed(data){
 return !guest&&(ack!==data||practice!==cloudPractice||runPractice!==cloudRunPractice);
}
function persist(data){
 const dirty=changed(data);
 if(!localFailure&&current?.data===data&&current.revision===revision&&current.dirty===dirty&&current.practice===practice&&current.runPractice===runPractice)return true;
 const next={data,revision,dirty,practice,runPractice,time:Date.now()};
 try{localStorage.setItem(slot,JSON.stringify(next))}
 catch{
  if(!localFailure)window.auraGame?.notify('기기 저장 실패 · JSON 백업 권장');
  localFailure='기기 저장 공간 부족 또는 접근 차단';return false;
 }
 if(current?.data!==data)archive(current);
 current=next;localFailure='';return true;
}
window.auraPractice=()=>runPractice;
window.auraCommit=(x,reason)=>{
 if(locked||leaving)return false;
 if(reason==='new-survival')runPractice=false;
 return persist(stored(x));
};
function capture(){
 if(locked||leaving||!window.save())throw Error(localFailure||'기기 저장 실패');
}
function assertAccount(){
 if(!uid||locked||auth.currentUser?.uid!==uid)throw Error('계정 변경');
}
async function transform(bytes,stream){
 const reader=new Blob([bytes]).stream().pipeThrough(stream).getReader(),parts=[];
 let length=0;
 for(;;){
  const {done,value}=await reader.read();if(done)break;
  if((length+=value.length)>limit){await reader.cancel();throw Error('저장 용량 초과')}
  parts.push(value);
 }
 return new Uint8Array(await new Blob(parts).arrayBuffer());
}
async function readCloud(){
 const snap=await f.getDocFromServer(ref(id));assertAccount();
 if(!snap.exists())return;
 const d=snap.data();
 if(!Number.isSafeInteger(d.revision)||d.revision<1)throw Error('서버 버전 오류');
 let bytes;
 if(d.bytes){
  bytes=d.bytes.toUint8Array();
  if(d.encoding==='gzip')bytes=await transform(bytes,new DecompressionStream('gzip'));
  else if(d.encoding!=='json')throw Error('알 수 없는 저장 형식');
 }else{
  if(!Number.isInteger(d.chunks)||d.chunks<1||d.chunks>16)throw Error('기존 저장 정보 오류');
  const parts=await Promise.all(Array.from({length:d.chunks},async(_,i)=>{
   const part=(await f.getDocFromServer(ref(id+'-part-'+i))).data();
   if(part?.revision!==d.revision)throw Error('다른 기기 저장 중 · 다시 접속하세요.');
   return part.bytes.toUint8Array();
  }));
  const blob=new Blob(parts);if(blob.size>limit)throw Error('저장 용량 초과');
  bytes=new Uint8Array(await blob.arrayBuffer());
 }
 ack=new TextDecoder('utf-8',{fatal:true}).decode(bytes);decode(ack);
 revision=d.revision;lastSaved=d.updatedAt?.toMillis()||0;
 practice=cloudPractice=!!d.practice;runPractice=cloudRunPractice=!!d.runPractice;
}
async function connect(){
const base='https://www.gstatic.com/firebasejs/11.10.0/';const [app,a,ff]=await Promise.all([import(base+'firebase-app.js'),import(base+'firebase-auth.js'),import(base+'firebase-firestore.js')]);f=ff;const instance=app.initializeApp(config);auth=a.getAuth(instance);db=f.getFirestore(instance);await a.setPersistence(auth,a.browserLocalPersistence);
 await auth.authStateReady();
 const u=auth.currentUser;
 if(!u||u.isAnonymous){location.replace('./index.html?guest=1');return false}
 uid=u.uid;
 a.onAuthStateChanged(auth,user=>{
  if(user?.uid===uid)return;
  if(window.auraGame)window.save();
  locked=true;window.auraPaused=true;location.replace('../');
 });
 quotaDay=localStorage.getItem(localKey('quotaDay'))||'';
 await readCloud();assertAccount();return true;
}
const rankRef=()=>f.doc(db,'auraRankings',uid);
const nameRef=()=>f.doc(db,'users',uid);
async function publish(){
 if(guest||!ack||conflict||quotaBlocked())return;
 const scores=auraRankValues(ack);
 if(cloudRunPractice)scores.survivalRank=0;
 if(cloudPractice)scores.campaignRank=0;
 if(scores.campaignRank<=(rankBest?.campaignRank||0)&&scores.survivalRank<=(rankBest?.survivalRank||0))return;
 assertAccount();
 if(rankName===undefined)rankName=(await f.getDocFromServer(nameRef())).data()?.nickname||'';
 if(!validRankName(rankName))return;
 rankBest=await f.runTransaction(db,async tx=>{
  const old=(await tx.get(rankRef())).data()||{};assertAccount();
  const campaignRank=Math.max(old.campaignRank||0,scores.campaignRank);
  const survivalRank=Math.max(old.survivalRank||0,scores.survivalRank);
  if(campaignRank>(old.campaignRank||0)||survivalRank>(old.survivalRank||0)){
   tx.set(rankRef(),{nickname:rankName,campaignRank,survivalRank,updatedAt:f.serverTimestamp()});
  }
  return {campaignRank,survivalRank};
 },{maxAttempts:1});
}
function rememberQuota(e){
 if(e.code==='resource-exhausted'){
  quotaDay=pacificDay();
  try{localStorage.setItem(localKey('quotaDay'),quotaDay)}catch{}
 }
}
async function upload(){
 if(conflict)throw Error('다른 기기 저장 발견 · 백업 후 재접속하세요.');
 if(!navigator.onLine||quotaBlocked())throw Error(quotaBlocked()?'오늘 서버 할당량 초과':'오프라인');
 const {data,practice:external,runPractice:restored}=current;
 let bytes=new TextEncoder().encode(data),encoding='json';
 if(bytes.length>limit)throw Error('저장 용량 6MB 초과');
 if(bytes.length>256000&&window.CompressionStream){
  bytes=await transform(bytes,new CompressionStream('gzip'));encoding='gzip';
 }
 if(bytes.length>921600)throw Error('서버 저장 용량 초과 · JSON 백업 권장');
 const next=revision+1,scores=auraRankValues(data);
 if(external)scores.campaignRank=0;
 if(restored)scores.survivalRank=0;
 await f.runTransaction(db,async tx=>{
  assertAccount();const snap=await tx.get(ref(id));assertAccount();
  if((snap.exists()?snap.data().revision:0)!==revision){
   conflict=true;throw Error('다른 기기에서 저장했습니다. 기기 기록을 백업하고 다시 접속하세요.');
  }
  tx.set(ref(id),{revision:next,encoding,bytes:f.Bytes.fromUint8Array(bytes),practice:external,runPractice:restored,...scores,updatedAt:f.serverTimestamp()});
 },{maxAttempts:1});
 assertAccount();revision=next;ack=data;lastSaved=Date.now();due=lastSaved+interval;
 cloudPractice=external;cloudRunPractice=restored;
 if(!persist(current.data))throw Error('서버 저장 완료 · 기기 기록 갱신 실패');
 try{await publish()}catch(e){rememberQuota(e);window.auraGame.notify('저장 완료 · 랭킹 동기화 대기')}
}
async function checkpoint(reason){
 capture();if(guest)return;
 while(busy)await busy;
 if(!current.dirty)return;
 if(reason==='manual'){
  if(Date.now()-manualAt<60000)throw Error('기기 저장 완료 · 수동 서버 저장은 60초 간격입니다.');
  manualAt=Date.now();
 }
 due=Date.now()+interval;busy=upload();
 try{await busy;serverError=''}
 catch(e){rememberQuota(e);serverError=e.message;throw e}
 finally{busy=null;render()}
}
function render(){
 const left=Math.max(0,Math.ceil((due-Date.now())/1000));
 const timer=Math.floor(left/60)+':'+String(left%60).padStart(2,'0');
 const state=guest?(qa?'QA':'게스트'):busy?'저장 중':!navigator.onLine?'오프라인':serverError?'서버 오류':current?.dirty?'서버 대기':'동기화';
 status.textContent=localFailure?'기기 저장 실패':state+' · '+(guest?time(current?.time):timer)+' ▾';
 const details=window.auraGame.description()+'\n기기 '+time(current?.time)+(guest?' · '+state:'\n서버 '+time(lastSaved)+' · '+state+' · 자동 저장 '+timer)+
 (!guest&&practice?'\n가져온 캠페인 · 랭킹 제외':!guest&&runPractice?'\n복원한 생존 기록 · 랭킹 제외':'');
 status.title=[details,localFailure,backupFailure,serverError].filter(Boolean).join('\n');
 return status.title;
}
dialog.onclose=()=>{if(!dialog.open&&!leaving&&!locked)window.auraPaused=false};
function menu(title,text,actions){
 window.auraPaused=true;dialog.replaceChildren();
 for(const [tag,content] of [['h2',title],['p',text]]){
  const el=document.createElement(tag);el.textContent=content;dialog.append(el);
 }
 for(const [label,fn] of actions){
  const button=document.createElement('button');button.textContent=label;dialog.append(button);
  button.onclick=async()=>{
   if(!fn){dialog.close();return}
   try{button.disabled=true;await fn()}catch(e){alert(e.message)}finally{button.disabled=false}
  };
 }
 if(!dialog.open)dialog.showModal();
}
function exit(){leaving=true;location.assign(home)}
function localExit(){capture();exit()}
async function saveExit(){
 dialog.querySelectorAll('button').forEach(b=>b.disabled=true);
 dialog.oncancel=e=>e.preventDefault();
 let timer;
 try{
  await Promise.race([checkpoint('home'),new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('서버 저장 결과 미확인')),20000)})]);
  if(current.dirty)throw Error('추가 진행이 있습니다. 다시 저장하세요.');
  exit();
 }catch(e){
  menu('홈 이동 중단',e.message,[['다시 시도',saveExit],['기기에만 저장 후 나가기',localExit],['게임 계속하기']]);
 }finally{clearTimeout(timer);dialog.oncancel=null}
}
function showHome(){
 menu('봄봄게임즈로 돌아가기',render(),[['저장 후 나가기',guest?localExit:saveExit],...guest?[]:[['서버에 저장하지 않고 나가기',localExit]],['게임 계속하기']]);
}
async function register(){
 if(guest||busy||quotaBlocked())throw Error('현재 등록할 수 없습니다.');
 assertAccount();
 rankName=(await f.getDocFromServer(nameRef())).data()?.nickname;
 if(!validRankName(rankName)){
  const n=prompt('공통 닉네임 · 한글, 영문, 숫자 1~8자');
  if(n===null)return;
  if(!validRankName(n))throw Error('닉네임을 확인하세요.');
  if(!confirm(n+' 닉네임을 확정할까요?'))return;
  const {claimName}=await import('../shared-nickname.js');
  rankName=await claimName(db,uid,n);
 }
 await publish();alert('서버에 저장된 최고 기록만 반영됩니다. 랭킹은 메인에서 확인하세요.');
}
function download(x){
 const a=document.createElement('a');a.download='aura-backup.json';
 a.href=URL.createObjectURL(new Blob([JSON.stringify(x)],{type:'application/json'}));
 a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
}
window.auraRestore=(x,internal=false)=>{
 if(locked||leaving||busy)throw Error('저장 작업이 끝난 뒤 다시 시도하세요.');
 window.auraGame.validate(x);
 const note=guest?'':internal?' 다음 서버 저장에 반영되며 해당 생존 기록은 랭킹에서 제외됩니다.':' 다음 서버 저장에 반영되며 가져온 캠페인과 생존 기록은 랭킹에서 제외됩니다. 새 생존 도전부터 생존 랭킹에 등록됩니다.';
 if(!confirm('현재 기록을 백업한 뒤 교체할까요?'+note))return false;
 capture();
 const previous=JSON.parse(window.auraStorage.getItem(keys[2])||'{}');
 previous.beforeImport=window.auraGame.snapshot();
 window.auraStorage.setItem(keys[2],JSON.stringify(previous));
 const prior=[practice,runPractice];
 practice=practice||!internal;runPractice=true;
 x.survival.eligibleBest=0;
 if(!persist(stored(x))){[practice,runPractice]=prior;throw Error(localFailure)}
 leaving=true;return true;
};
function restoreRecord(r,internal){
 if(window.auraRestore(unpack(r.data),internal))location.reload();
}
function manage(){
 const actions=[['JSON 다운로드',()=>download(window.auraGame.snapshot())],['JSON 가져오기 · 백업 관리',()=>{dialog.close();window.auraGame.backup()}]];
 if(ack)actions.push(['최근 서버 저장 복원',()=>restoreRecord({data:ack},true)]);
 if(!guest){
  const other=JSON.parse(localStorage.getItem('aura:guest'));
  if(other?.data)actions.push(['게스트 기록 복사',()=>restoreRecord(other,false)]);
  actions.push(['랭킹 닉네임 · 기록 등록',register]);
 }
 const show=rows=>{
  for(const r of rows||[])actions.push(['복구 · '+new Date(r.time).toLocaleString('ko-KR'),()=>restoreRecord(r,true)]);
  menu('저장 관리',render(),[...actions,['닫기']]);
 };
 if(!historyDB)return show();
 const req=historyDB.transaction('slots').objectStore('slots').get(slot);
 req.onsuccess=()=>show(req.result);req.onerror=()=>show();
}
async function launch(raw){
 const initial=raw?decode(raw):{};
 const backupKey=guest?slot+':backups':localKey(keys[2]);
 window.auraStorage={
  getItem:k=>k===keys[2]?localStorage.getItem(backupKey):initial[k]??null,
  setItem(k,v){if(k!==keys[2])throw Error('일괄 저장 필요');localStorage.setItem(backupKey,v)}
 };
 for(const node of document.querySelectorAll('script[type="application/x-bombom-game"]')){
  const script=document.createElement('script');
  const parts=await Promise.all(node.dataset.parts.split(',').map(async path=>{
   const res=await fetch(path);if(!res.ok)throw Error('게임 리소스 오류');return res.text();
  }));
  if(!guest)assertAccount();
  let error;
  const failed=e=>{error=e.error||Error(e.message)};
  window.addEventListener('error',failed);
  try{script.textContent=parts.join('\n');node.replaceWith(script)}
  finally{window.removeEventListener('error',failed)}
  if(error){locked=true;throw error}
 }
 if(!window.auraGame||!window.auraGame.ready())throw Error('게임 초기화 실패');
 original.forEach(x=>x.inert=false);gate.remove();due=Date.now()+interval;
 status.onclick=manage;byId('aHome').onclick=showHome;
 byId('aManual').onclick=async()=>{
  try{await checkpoint('manual');window.auraGame.notify((guest?'기기':'서버')+' 저장 완료 · '+window.auraGame.description())}
  catch(e){alert(e.message)}finally{render()}
 };
 const local=()=>{if(!locked&&!leaving&&!window.save())render()};
 local();render();
 setInterval(local,5000);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)local()});
 window.addEventListener('pagehide',local);
 window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
 window.addEventListener('beforeunload',e=>{
  if(locked||leaving)return;
  local();
  if(localFailure||current?.dirty||busy){e.preventDefault();e.returnValue=''}
 });
 setInterval(()=>{
  render();
  if(!guest&&!busy&&!locked&&!leaving&&!conflict&&!quotaBlocked()&&navigator.onLine&&!document.hidden&&!dialog.open&&Date.now()>=due){
   due=Date.now()+interval;
   checkpoint('auto').then(()=>window.auraGame.notify('서버 저장 확인 완료')).catch(()=>window.auraGame.notify('저장 관리에서 상태를 확인하세요.'));
  }
 },1000);
 if(raw&&unpack(raw).survival.run){
  menu('서바이벌 진행 기록',unpack(raw).survival.run.wave+'웨이브 기록이 있습니다.',[
   ['이어하기',()=>{window.auraGame.resume();dialog.close()}],['캠페인으로 시작']]);
 }
}
async function boot(){
 await intro();
 if(!guest&&!await connect())return;
 slot='aura:'+(qa?'qa':guest?'guest':'uid:'+uid);
 if(!navigator.locks)throw Error('HTTPS와 탭 잠금을 지원하는 브라우저가 필요합니다.');
 await navigator.locks.request(slot,{ifAvailable:true},async lock=>{
  if(!lock)throw Error('다른 탭에서 플레이 중입니다. 해당 탭을 닫고 다시 시도하세요.');
  try{historyDB=await openHistory()}catch{backupFailure='순환 백업 비활성'}
  current=JSON.parse(localStorage.getItem(slot));
  let raw=ack;
  const previous=!guest&&!current&&localStorage.getItem(localKey('pending'));
  if(previous){
   const p=JSON.parse(previous);
   if(p.data&&p.data!==ack){decode(p.data);current={...p,dirty:true,time:0}}
  }
  if(!guest&&!current&&ack)await restoreNotice('서버 저장 '+time(lastSaved));
  if(current){
   decode(current.data);
   let local=guest||current.data===ack||(!revision&&!current.revision);
   if(!local&&(current.dirty||current.revision>=revision)){
    const choice=prompt('기기 '+time(current.time)+' / 서버 '+time(lastSaved)+'\n1 기기 진행 사용 (다음 서버 저장에 반영)\n2 서버 진행 복원\n취소 시 모두 보존');
    if(choice==='1')local=true;
    else if(choice!=='2'||!ack)throw Error('기존 기록을 유지합니다.');
   }
   if(local){
    raw=current.data;practice=practice||!!current.practice;runPractice=runPractice||!!current.runPractice;
   }
  }
  if(!raw&&!qa&&localStorage.getItem(keys[0])&&confirm('브라우저의 구버전 기록을 복사할까요? 랭킹 등록에서 제외됩니다.')){
   raw=JSON.stringify(Object.fromEntries(cloudKeys.map(k=>[k,localStorage.getItem(k)])));practice=runPractice=true;
  }
  if(raw){
   const x=unpack(raw);
   if(!x.campaign||x.campaign.version!==3||!Array.isArray(x.campaign.levels))throw Error('기존 저장을 확인하세요. 원본을 유지합니다.');
   if(runPractice)x.survival.eligibleBest=0;
   raw=stored(x);
  }
  await launch(raw);
  await new Promise(()=>{});
 });
}
boot().catch(e=>{msg.textContent=e.message;byId('bbRetry').hidden=false});
