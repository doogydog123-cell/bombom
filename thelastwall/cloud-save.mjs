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
function read(k){return localStorage.getItem(k)}
function put(k,v){localStorage.setItem(k,v);if(read(k)!==v)throw Error('기기 저장 확인 실패')}
reload.onclick=()=>location.reload();
try{
 const [app,a,f]=await Promise.all(['firebase-app.js','firebase-auth.js','firebase-firestore.js'].map(n=>import(sdk+n)));
 const instance=app.initializeApp(cfg),auth=a.getAuth(instance),db=f.getFirestore(instance);
 await a.setPersistence(auth,a.browserLocalPersistence);
 login.onclick=async()=>{login.disabled=true;try{await a.signInWithPopup(auth,new a.GoogleAuthProvider())}catch(e){msg.textContent='로그인 실패: '+e.message;login.disabled=false}};
 let uid=null,started=false,starting=false,blocked=false,authLost=false,writing=false,ref,key,meta,remoteRaw=null,revision=0;
 const label=t=>status.textContent=t;
 async function sync(){
   if(!started||blocked||writing||auth.currentUser?.uid!==uid)return;
   let raw;try{raw=read(key)}catch(e){label('기기 저장 오류');return}
   if(!raw)return;
   if(raw===remoteRaw){label('구글 저장 완료');return;}
   if(!valid(raw)){label('저장 데이터 점검 필요');return}
   writing=true;label('구글 저장 중…');
   try{
     const next=await f.runTransaction(db,async tx=>{
       const snap=await tx.get(ref),d=snap.exists()?snap.data():null;
       if(authLost||auth.currentUser?.uid!==uid)throw Error('LASTWALL_AUTH_CHANGED');
       if((d?.revision??0)!==revision||(d?.raw??null)!==remoteRaw)throw Error('LASTWALL_CONFLICT');
       tx.set(ref,{schema:1,raw,revision:revision+1,updatedAt:f.serverTimestamp()});return revision+1;
     });
     revision=next;remoteRaw=raw;put(meta,String(revision));
     if(auth.currentUser?.uid===uid&&!blocked)label(read(key)===raw?'구글 저장 완료':'기기 저장 완료 · 구글 동기화 대기');
   }catch(e){if(auth.currentUser?.uid!==uid)return;if(e.message.includes('LASTWALL_CONFLICT')){blocked=true;label('다른 기기 기록 변경 · 새로고침 필요');}else label('구글 저장 실패 · 기기 기록 보존');}
   finally{writing=false}
 }
 async function start(user){
   diagnostic.phase='save-loading';uid=user.uid; key='wasteland03:'+uid;meta=key+'.cloudRevision';ref=f.doc(db,'users',uid,'saves','thelastwall');
   const snap=await f.getDocFromServer(ref),d=snap.exists()?snap.data():null;
   if(auth.currentUser?.uid!==uid)throw Error('계정이 변경되었습니다');
   if(d&&(!valid(d.raw)||!Number.isSafeInteger(d.revision)||d.revision<1||d.schema!==1))throw Error('클라우드 기록을 확인할 수 없습니다. 기존 기록을 보호합니다.');
   remoteRaw=d?.raw??null;revision=d?.revision??0;
   let local=read(key),mirror=read(key+'.mirror96');
   // Never downgrade either copy. A missing primary is not a new account if a mirror exists.
   if(incompatible(local)||incompatible(mirror))throw Error('호환되지 않는 기기 기록 버전입니다. 기존 기록을 보호합니다.');
   if(!valid(local)&&valid(mirror)){archive(key+'.unreadable96',local);local=mirror;}
   if((local!==null&&!valid(local))||(local===null&&mirror!==null))throw Error('기기 기록이 손상되어 있습니다. 기존 기록을 보호합니다.');
   // Preserve an invalid mirror before the normal hydration replaces it.
   if(valid(local)&&mirror!==null&&!valid(mirror))archive(key+'.unreadableMirror97',mirror);
   if(remoteRaw!==null){
      if(local===null||local===remoteRaw){local=remoteRaw;}
      else if(read(meta)!==String(revision)){
        if(confirm('이 기기와 구글 계정의 기록이 다릅니다.\n구글 기록을 사용하시겠습니까? 기존 기기 기록은 복구용으로 보관합니다.')){archive(key+'.beforeCloud',local);local=remoteRaw;}else if(!confirm('이 기기의 기록으로 구글 기록을 덮어쓰시겠습니까?\n취소하면 양쪽 기록을 그대로 유지하고 게임 시작을 중단합니다.')){throw Error('기록 선택이 취소되었습니다');}else{archive(key+'.beforeOverwriteCloud',remoteRaw);}
      }
   }else if(local===null&&!read('wasteland03.cloudClaim')){
      let legacy=read('wasteland03');if(!valid(legacy))legacy=read('wasteland03.mirror96');
      if(!incompatible(read('wasteland03'))&&!incompatible(read('wasteland03.mirror96'))&&valid(legacy)&&confirm('이 브라우저의 기존 최후의 방벽 기록을 현재 Google 계정으로 옮길까요?')){local=legacy;put(key,local);put('wasteland03.cloudClaim',uid);}
   }
   if(local!==null){put(key,local);put(key+'.mirror96',local)}
   put(meta,String(revision));window.__lastwallStorageKey=key;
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
   const original=saveAccount;saveAccount=function(){if(authLost||auth.currentUser?.uid!==uid){saveBlocked96=true;return false}const r=original.apply(this,arguments);if(r!==false&&!blocked){try{label(read(key)===remoteRaw?'구글 저장 완료':'기기 저장 완료 · 구글 동기화 대기')}catch(_){label('기기 저장 상태 확인 실패')}}return r};
   if(saveAccount()===false)throw Error('기기 저장 실패');
   started=true;
   const versionLabel='v'+build+(diagnostic.economy==='trial-0.94.0'?' · 경제 검수':' · 리메이크');
   for(const t of document.querySelectorAll('#lobby h1 small,#battle h1 small,#start105 .version105'))t.textContent=versionLabel;
   diagnostic.phase='ready';gate.hidden=true;document.body.classList.remove('lastwall-cloud-locked');status.hidden=false;label('구글 계정 연결 완료');
   setInterval(()=>{void sync()},8000);document.addEventListener('visibilitychange',()=>{if(document.hidden)void sync()});void sync();
 }
 a.onAuthStateChanged(auth,user=>{
   if(uid&&user?.uid!==uid){blocked=true;authLost=true;fail('로그인 계정이 변경되었습니다. 새로고침해 주세요.');return}
   if(!user){diagnostic.phase='login-required';msg.textContent='봄봄게임즈 Google 계정으로 로그인해 주세요.';login.hidden=false;return}
   if(starting||started)return;starting=true;msg.textContent='구글 저장 기록 확인 중…';login.hidden=true;start(user).catch(e=>{blocked=true;fail('게임 시작 실패: '+e.message)});
 },e=>fail('인증 실패: '+e.message));
}catch(e){fail('Google 연결 실패: '+e.message)}
