const gate=document.getElementById('lastwallCloudGate'), msg=document.getElementById('lastwallCloudMessage'), login=document.getElementById('lastwallCloudLogin'), reload=document.getElementById('lastwallCloudReload');
const status=document.getElementById('lastwallCloudStatus');
// Identify the deployed package separately from the actually initialized UX.
const build='0.99.118',diagnostic={build,phase:'auth-loading',ui:null};
window.__LASTWALL_BUILD__=diagnostic;
document.title='최후의 방벽 | THE LAST WALL · v'+build;
const gateBuild=document.createElement('p');gateBuild.id='lastwallBuildGate';gateBuild.textContent='빌드 v'+build+' · 로그인 후 게임 초기화';
gate.querySelector('h2')?.after(gateBuild);
for(const e of document.querySelectorAll('#battle > .foot,#lobby > .foot')){
 if(e.textContent.includes('가설 또는 프로토타입 설정입니다. 로컬 저장만 사용합니다.'))e.textContent=e.textContent.replace('원본과 동일한 스폰 데이터, 능력치 원값 및 배율을 사용하되 실제 런타임 공식·좌표·경제/AI는 가설 또는 프로토타입 설정입니다. 로컬 저장만 사용합니다.','Google 계정 저장 상태는 동기화 안내에서 확인할 수 있습니다.');
 if(e.textContent.includes('일부 판정은 임시 구현'))e.textContent='메인 챕터 · 극한 도전 · 상점 · 영웅 보급 · 순찰';
}
const cfg={apiKey:'AIzaSyCZt_8RUuoGWoZ0oB7wXxGAZIb5M5N_aKw',authDomain:'bombom-games.firebaseapp.com',projectId:'bombom-games',storageBucket:'bombom-games.firebasestorage.app',messagingSenderId:'906260317001',appId:'1:906260317001:web:e289435785ec4ec0c55098'};
const sdk='https://www.gstatic.com/firebasejs/11.10.0/';
const limit=900000;
// Same shape/range checks as validSave96, before the game is initialized.
// META.levels currently has 500 rows (checked by QA/cloud89.mjs).
function valid(raw){try{const a=JSON.parse(raw),obj=v=>v&&typeof v==='object'&&!Array.isArray(v);return !!(obj(a)&&a.version===3&&obj(a.bag)&&obj(a.cleared)&&obj(a.attempted)&&Array.isArray(a.unlocked)&&a.unlocked.every(Number.isSafeInteger)&&Number.isInteger(a.level)&&a.level>=1&&a.level<=500&&Number.isFinite(a.exp)&&a.exp>=0&&Number.isFinite(a.updated)&&a.updated>=0&&Object.values(a.bag).every(n=>Number.isSafeInteger(n)&&n>=0)&&new TextEncoder().encode(raw).length<limit)}catch{return false}}
function incompatible(raw){try{const a=JSON.parse(raw);return !!(a&&typeof a==='object'&&a.version!==undefined&&a.version!==3)}catch{return false}}
function archive(k,raw){if(raw===null)return;let target=k,i=0;while(read(target)!==null&&read(target)!==raw){target=k+'.'+(++i)}put(target,raw)}
function fail(t){diagnostic.phase='error';msg.textContent=t;gate.hidden=false;reload.hidden=false;login.hidden=true;document.body.classList.add('lastwall-cloud-locked')}
// Native device storage is used only for reads at boot and acknowledged checkpoints.
const storage=window.localStorage,P=Storage.prototype,nativeGet=P.getItem,nativeSet=P.setItem,nativeRemove=P.removeItem;
function read(k){return nativeGet.call(storage,k)}
function put(k,v){nativeSet.call(storage,k,v);if(read(k)!==v)throw Error('기기 저장 확인 실패')}
const ram=new Map(),baseline=new Map();
const scoped=k=>/^wasteland(?:03|[._])|^lastwall\./.test(k);
function hydrate(k,v){ram.set(k,v);baseline.set(k,v)}
function ramRead(k){if(!ram.has(k))hydrate(k,read(k));return ram.get(k)}
function installMemory(){
 P.getItem=function(k){k=String(k);return this===storage&&scoped(k)?ramRead(k):nativeGet.call(this,k)};
 P.setItem=function(k,v){k=String(k);if(this!==storage||!scoped(k))return nativeSet.call(this,k,v);ramRead(k);ram.set(k,String(v))};
 P.removeItem=function(k){k=String(k);if(this!==storage||!scoped(k))return nativeRemove.call(this,k);ramRead(k);ram.set(k,null)};
}
function downloadBackup(data){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(data)],{type:'application/json'}));a.download='lastwall-save-backup.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}
reload.onclick=()=>location.reload();
try{
 const [app,a,f]=await Promise.all(['firebase-app.js','firebase-auth.js','firebase-firestore.js'].map(n=>import(sdk+n)));
 const instance=app.initializeApp(cfg),auth=a.getAuth(instance),db=f.getFirestore(instance);
 await a.setPersistence(auth,a.browserLocalPersistence);
 login.onclick=async()=>{login.disabled=true;try{await a.signInWithPopup(auth,new a.GoogleAuthProvider())}catch(e){msg.textContent='로그인 실패: '+e.message;login.disabled=false}};
 let uid=null,started=false,starting=false,blocked=false,authLost=false,writing=false,ref,key,meta,remoteRaw=null,revision=0;
 const label=t=>status.textContent=t;
  const AUTO_SAVE_MS=600000;
  let inFlight=null,goingHome=false,leaving=false,away=false,legacyClaim=false,oldBackup=null,cachePending=false;
  function activeBattle(){return !!document.getElementById('battle')&&!document.getElementById('battle').hidden}
  function prefsDirty(){return [...ram].some(([k,v])=>k!==key&&k!==key+'.mirror96'&&v!==baseline.get(k))}
  function dirty(){return ram.get(key)!==remoteRaw||prefsDirty()||cachePending}
  function accountOK(){return started&&!blocked&&!authLost&&!away&&auth.currentUser?.uid===uid}
  function checkpoint(reason){
    if(!['manual','home','auto'].includes(reason)||!accountOK())return Promise.resolve(false);
    if(reason==='auto'&&(document.hidden||goingHome||inFlight||!navigator.onLine))return Promise.resolve(false);
    if(inFlight)return inFlight.then(()=>checkpoint(reason));
    if(!navigator.onLine){label('오프라인 · 미저장');return Promise.resolve(false)}
    const work=async()=>{
      writing=true;label('구글 저장 중…');
      try{
        if(saveAccount()===false)throw Error('게임 저장 확인 실패');
        const raw=ram.get(key);if(!valid(raw))throw Error('저장 데이터 점검 필요');
        const changes=[...ram].filter(([k,v])=>k!==key&&k!==key+'.mirror96'&&v!==baseline.get(k));
        const expected=revision,previous=remoteRaw;
        if(raw!==previous){
          const next=await f.runTransaction(db,async tx=>{
            const snap=await tx.get(ref),d=snap.exists()?snap.data():null;
            if(!accountOK())throw Error('LASTWALL_AUTH_CHANGED');
            // A previous acknowledged-lost request may already have saved this exact snapshot.
            if(d?.raw===raw&&d.schema===1&&Number.isSafeInteger(d.revision)&&d.revision>=expected)return d.revision;
            if((d?.revision??0)!==expected||(d?.raw??null)!==previous)throw Error('LASTWALL_CONFLICT');
            tx.set(ref,{schema:1,raw,revision:expected+1,updatedAt:f.serverTimestamp()});return expected+1;
          });
          revision=next;remoteRaw=raw;cachePending=true;
        }
        if(!accountOK())throw Error('LASTWALL_AUTH_CHANGED');
        // Preserve old local records before replacing the acknowledged device cache.
        if(oldBackup){for(const [k,v] of Object.entries(oldBackup))if(v!==null&&v!==raw)archive(k+'.beforeSave10m',v);}
        if(cachePending||read(key)!==raw||read(key+'.mirror96')!==raw||read(meta)!==String(revision)){
          put(key,raw);put(key+'.mirror96',raw);put(meta,String(revision));cachePending=false;
        }
        for(const [k,v] of changes){if(v===null)nativeRemove.call(storage,k);else put(k,v);baseline.set(k,v)}
        if(legacyClaim){put('wasteland03.cloudClaim',uid);legacyClaim=false}
        oldBackup=null;
        label(dirty()?'미저장 변경 있음 · 다음 저장 대기':'저장 완료 · '+new Date().toLocaleTimeString('ko-KR'));
        return true;
      }catch(e){if(String(e.message).includes('LASTWALL_CONFLICT')){blocked=true;label('다른 기기 저장 충돌 · 현재 기록 백업 후 새로고침')}else label('저장 실패 · 현재 기록은 메모리에 유지');console.warn(e);return false}
      finally{writing=false}
    };
    const job=work();inFlight=job;job.finally(()=>{if(inFlight===job)inFlight=null});return job;
  }
  async function manual(){const ok=await checkpoint('manual');if(!ok)alert('저장하지 못했습니다. 네트워크 또는 저장 상태를 확인하세요.');return ok}
  async function home(){
    if(goingHome||!accountOK())return;
    if(!confirm('저장 후 봄봄게임즈 홈으로 이동할까요? 진행 중인 전투는 이어할 수 없습니다.'))return;
    goingHome=true;const oldPause=paused13;paused13=true;document.body.inert=true;
    try{if(!await checkpoint('home'))throw Error('저장 실패');if(dirty())throw Error('저장 중 변경된 기록이 있습니다. 다시 저장해 주세요.');leaving=true;window.__lastwallLeaving=true;location.assign('../');}
    catch(e){alert(e.message+' · 홈으로 이동하지 않았습니다.');paused13=oldPause;document.body.inert=false;goingHome=false;leaving=false;window.__lastwallLeaving=false}
  }
  function makeButton(text,fn){const b=document.createElement('button');b.type='button';b.textContent=text;b.onclick=fn;return b}
  function wireControls(){
    const header=document.querySelector('#lobby .lobby-head');
    const controls=document.createElement('div');controls.className='lastwall-save-controls';controls.append(makeButton('저장',manual),makeButton('홈',home));header.append(controls);
    const pause=document.querySelector('#pause124 section');if(pause)pause.append(makeButton('수동 저장',manual),makeButton('저장 후 게임즈 홈',home));
    const backup=makeButton('기록 백업',()=>downloadBackup({previous:oldBackup,current:ram.get(key),revision,remote:remoteRaw}));backup.id='lastwallSaveBackup';controls.append(backup);
    window.__lastwallManualSave=manual;window.__lastwallSaveStatus=()=>status.textContent;
    window.addEventListener('beforeunload',e=>{if(!leaving&&(writing||dirty()||activeBattle())){e.preventDefault();e.returnValue=''}});
    window.addEventListener('pagehide',()=>{away=true});window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
    setInterval(()=>void checkpoint('auto'),AUTO_SAVE_MS);
  }
 async function start(user){
   diagnostic.phase='save-loading';uid=user.uid; key='wasteland03:'+uid;meta=key+'.cloudRevision';ref=f.doc(db,'users',uid,'saves','thelastwall');
   const snap=await f.getDocFromServer(ref),d=snap.exists()?snap.data():null;
   if(auth.currentUser?.uid!==uid)throw Error('계정이 변경되었습니다');
   if(d&&(!valid(d.raw)||!Number.isSafeInteger(d.revision)||d.revision<1||d.schema!==1))throw Error('클라우드 기록을 확인할 수 없습니다. 기존 기록을 보호합니다.');
   remoteRaw=d?.raw??null;revision=d?.revision??0;
    const local=read(key),mirror=read(key+'.mirror96');
    oldBackup={[key]:local===remoteRaw?null:local,[key+'.mirror96']:mirror===remoteRaw?null:mirror};
    let initial=remoteRaw;
    if(initial===null){
      if(incompatible(local)||incompatible(mirror))throw Error('호환되지 않는 기기 기록 · 기존 기록 보존');
      const existing=valid(local)?local:valid(mirror)?mirror:null;
      if(existing!==null){if(!confirm('서버 저장이 없습니다. 기존 기기 기록을 불러올까요? 다음 정식 저장 때 서버에 반영됩니다.'))throw Error('기록 선택 취소');initial=existing;}
      else if(local!==null||mirror!==null)throw Error('기기 기록 손상 또는 버전 불일치 · 기존 기록 보존');
      else if(!read('wasteland03.cloudClaim')){
        let legacy=read('wasteland03');if(!valid(legacy))legacy=read('wasteland03.mirror96');
        if(valid(legacy)&&confirm('기존 브라우저 기록을 현재 계정에서 불러올까요? 다음 정식 저장 시 반영됩니다.')){initial=legacy;legacyClaim=true;}
      }
    }
    if(navigator.locks?.request)await new Promise((resolve,reject)=>{navigator.locks.request(key+'.save10m-lock',{ifAvailable:true},lock=>{if(!lock){reject(Error('같은 계정의 다른 탭을 닫아 주세요.'));return}resolve();return new Promise(()=>{});}).catch(reject)});
    if(auth.currentUser?.uid!==uid)throw Error('계정 변경');
    hydrate(key,initial);hydrate(key+'.mirror96',initial);window.__lastwallStorageKey=key;installMemory();
   // Run original classic scripts in source order only after auth and hydration.
   let bootError=null;const onError=e=>{bootError=e.error||Error(e.message)};
   const gameScripts=Array.from(document.querySelectorAll('script[data-lastwall-game]'));
   let gameSources=gameScripts.map(script=>script.textContent);
   const {installMonsterCore58}=await import('./monster-combat-09958.mjs?v=09958');installMonsterCore58();diagnostic.monsterCore='0.99.58';
 const {installMonsterSkills59}=await import('./monster-skills-09959.mjs?v=09959');installMonsterSkills59();diagnostic.monsterSkills='0.99.59';
 const {installBoss60}=await import('./boss-combat-09960.mjs?v=09987');installBoss60();diagnostic.bossCombat='0.99.60';
 const {installLife61}=await import('./monster-life-09961.mjs?v=09961');installLife61();diagnostic.monsterLife='0.99.61';
 const {installSpecial62}=await import('./monster-special-09962.mjs?v=09963');installSpecial62();diagnostic.monsterSpecial='0.99.62';
   const {prepare}=await import('./perf-0939.mjs?v=099118');
   gameSources=prepare(gameSources);diagnostic.lifecycle='0.93.9';if(authLost||auth.currentUser?.uid!==uid)throw Error('계정이 변경되었습니다');window.addEventListener('error',onError);
   try{for(let i=0;i<gameScripts.length;i++){const old=gameScripts[i],script=document.createElement('script');if(old.id){script.id=old.id;old.removeAttribute('id')}script.textContent=gameSources[i];old.replaceWith(script);if(bootError)throw bootError;}}finally{window.removeEventListener('error',onError)}
   if(typeof saveAccount!=='function'||typeof validSave96!=='function'||!account||saveBlocked96)throw Error('게임 저장 초기화 실패');
   // Explicit QA opt-in only; normal operating game remains unchanged.
   if(new URLSearchParams(location.search).get('economy')==='trial'){
     try{
       const {dawnLimit}=await import('./economy-0940.mjs?v=0940');
       const previous=prepareStage;
       prepareStage=function(...args){
         const before=gold,run=activeRun,chapter=run?.chapter,round=si+1;
         const natural=run&&!run.mode&&round>1?((base?.lv?SB[base.id]?.income||0:0)+buildings.reduce((n,b)=>n+(b.hp>0?SB[b.id]?.income||0:0),0)):0;
         const result=previous.apply(this,args);
         if(run&&!run.mode&&!run.settled&&phase==='day'&&chapter>=1&&chapter<=15&&Number.isFinite(before)&&Number.isFinite(gold)){
           const raw=gold-before,gem=Math.max(0,sumSpecial14([30])*100);
           const grant=dawnLimit(chapter,round,DATA.chapters[ci].stages.length,raw,gem,natural);
           if(Number.isFinite(grant)&&grant<raw){gold=before+grant;note('경제 검수 · 이번 낮 보급 '+grant+'G (기존 '+raw+'G)');}
           diagnostic.economyLast={chapter,round,raw,grant,natural};
         }
         return result;
       };
       diagnostic.economy='trial-0.94.0';gateBuild.textContent+=' · 경제 검수 모드';
     }catch(e){diagnostic.economy='fallback';console.warn('Economy trial unavailable',e)}
   }
   diagnostic.phase='ui-loading';
 await import('./ui-ux-09948.js?v=099117');diagnostic.ui='0.99.48';await import('./perf-nav-09940.mjs?v=09940');
 const {installProductionRender}=await import('./production-render-09949.mjs?v=099117');installProductionRender();const {installRemasterUI}=await import('./ui-remaster-09930.mjs');installRemasterUI();diagnostic.productionRender='0.99.117';diagnostic.remasterUI='0.99.30';
 const {installSkillUI}=await import('./ui-skills-09931.mjs');installSkillUI();diagnostic.skillUI='0.99.31';
 const {installCombatLive}=await import('./combat-live-09932.mjs');installCombatLive();diagnostic.combatFX='0.99.32';
 const {installCombatDetail}=await import('./combat-detail-09934.mjs');installCombatDetail();diagnostic.detail='0.99.34';
 const {installVisualUI36}=await import('./ui-visual-09936.mjs?v=099117');installVisualUI36();diagnostic.visual='0.99.36';
 const {installRestore37}=await import('./ui-restore-09940.mjs?v=09940');installRestore37();diagnostic.restore='0.99.40';
 const {installRoute40}=await import('./ai-route-09940.mjs?v=09958');installRoute40();diagnostic.route='0.99.58';const {installFlow43}=await import('./ui-flow-09946.mjs?v=09952');installFlow43();diagnostic.flow='0.99.46';
 await import('./team950.mjs?v=099117');await import('./growth-ui-099113.mjs');diagnostic.growthUI='0.99.113';await import('./supply-ui-099114.mjs');diagnostic.supplyUI='0.99.114';await import('./challenge-ui-099115.mjs');diagnostic.challengeUI='0.99.115';diagnostic.team='0.99.50';
   if(blocked||auth.currentUser?.uid!==uid)throw Error('계정이 변경되었습니다');
   const original=saveAccount;saveAccount=function(){if(authLost||auth.currentUser?.uid!==uid||blocked||away)return false;const r=original.apply(this,arguments);if(r!==false&&!writing&&started&&dirty())label('미저장 변경 있음 · 다음 저장 대기');return r};
   if(saveAccount()===false)throw Error('기기 저장 실패');
   started=true;
   const versionLabel='v'+build+(diagnostic.economy==='trial-0.94.0'?' · 경제 검수':' · 리메이크');
   for(const t of document.querySelectorAll('#lobby h1 small,#battle h1 small,#start105 .version105'))t.textContent=versionLabel;
   diagnostic.phase='ready';gate.hidden=true;document.body.classList.remove('lastwall-cloud-locked');status.hidden=false;label('구글 계정 연결 완료');
   wireControls();if(dirty())label('미저장 변경 있음 · 다음 저장 대기');
 }
 a.onAuthStateChanged(auth,user=>{
   if(uid&&user?.uid!==uid){blocked=true;authLost=true;fail('로그인 계정이 변경되었습니다. 새로고침해 주세요.');return}
   if(!user){diagnostic.phase='login-required';msg.textContent='봄봄게임즈 Google 계정으로 로그인해 주세요.';login.hidden=false;return}
   if(starting||started)return;starting=true;msg.textContent='구글 저장 기록 확인 중…';login.hidden=true;start(user).catch(e=>{blocked=true;fail('게임 시작 실패: '+e.message);if(key&&!document.getElementById('lastwallGateBackup')){const b=makeButton('기존 기록 백업',()=>downloadBackup({primary:read(key),mirror:read(key+'.mirror96'),remote:remoteRaw}));b.id='lastwallGateBackup';reload.after(b)}});
 },e=>fail('인증 실패: '+e.message));
}catch(e){fail('Google 연결 실패: '+e.message)}
