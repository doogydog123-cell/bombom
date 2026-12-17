const gate=document.getElementById('lastwallCloudGate'), msg=document.getElementById('lastwallCloudMessage'), login=document.getElementById('lastwallCloudLogin'), reload=document.getElementById('lastwallCloudReload');
const status=document.getElementById('lastwallCloudStatus');
// Identify the deployed package separately from the actually initialized UX.
const build='0.99.39-local',diagnostic={build,phase:'auth-loading',ui:null};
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
function valid(raw){try{const a=JSON.parse(raw);return a?.version===3&&a.bag&&a.cleared&&a.attempted&&Array.isArray(a.unlocked)&&Number.isInteger(a.level)&&Number.isFinite(a.exp)&&Number.isFinite(a.updated)&&Object.values(a.bag).every(n=>Number.isSafeInteger(n)&&n>=0)&&new TextEncoder().encode(raw).length<limit}catch{return false}}
function fail(t){diagnostic.phase='error';msg.textContent=t;gate.hidden=false;reload.hidden=false;login.hidden=true;document.body.classList.add('lastwall-cloud-locked')}
function read(k){return localStorage.getItem(k)}
function put(k,v){localStorage.setItem(k,v);if(read(k)!==v)throw Error('기기 저장 확인 실패')}
reload.onclick=()=>location.reload();
try{
 const [app,a,f]=await Promise.all(['firebase-app.js','firebase-auth.js','firebase-firestore.js'].map(n=>import(sdk+n)));
 const instance=app.initializeApp(cfg),auth=a.getAuth(instance),db=f.getFirestore(instance);
 await a.setPersistence(auth,a.browserLocalPersistence);
 login.onclick=async()=>{login.disabled=true;try{await a.signInWithPopup(auth,new a.GoogleAuthProvider())}catch(e){msg.textContent='로그인 실패: '+e.message;login.disabled=false}};
 let uid=null,started=false,starting=false,blocked=false,writing=false,ref,key,meta,remoteRaw=null,revision=0;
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
       if((d?.revision??0)!==revision||(d?.raw??null)!==remoteRaw)throw Error('LASTWALL_CONFLICT');
       tx.set(ref,{schema:1,raw,revision:revision+1,updatedAt:f.serverTimestamp()});return revision+1;
     });
     revision=next;remoteRaw=raw;put(meta,String(revision));label('구글 저장 완료');
   }catch(e){if(e.message.includes('LASTWALL_CONFLICT')){blocked=true;label('다른 기기 기록 변경 · 새로고침 필요');}else label('구글 저장 실패 · 기기 기록 보존');}
   finally{writing=false}
 }
 async function start(user){
   diagnostic.phase='save-loading';uid=user.uid; key='wasteland03:'+uid;meta=key+'.cloudRevision';ref=f.doc(db,'users',uid,'saves','thelastwall');
   const snap=await f.getDocFromServer(ref),d=snap.exists()?snap.data():null;
   if(auth.currentUser?.uid!==uid)throw Error('계정이 변경되었습니다');
   if(d&&(!valid(d.raw)||!Number.isSafeInteger(d.revision)||d.revision<1||d.schema!==1))throw Error('클라우드 기록을 확인할 수 없습니다. 기존 기록을 보호합니다.');
   remoteRaw=d?.raw??null;revision=d?.revision??0;
   let local=read(key),mirror=read(key+'.mirror96');
   if(!valid(local)&&valid(mirror))local=mirror;
   if(local!==null&&!valid(local))throw Error('기기 기록이 손상되어 있습니다. 기존 기록을 보호합니다.');
   if(remoteRaw!==null){
      if(local===null||local===remoteRaw){local=remoteRaw;}
      else if(read(meta)!==String(revision)){
        if(confirm('이 기기와 구글 계정의 기록이 다릅니다.\n구글 기록을 사용하시겠습니까? 기존 기기 기록은 복구용으로 보관합니다.')){put(key+'.beforeCloud',local);local=remoteRaw;}else if(!confirm('이 기기의 기록으로 구글 기록을 덮어쓰시겠습니까?\n취소하면 양쪽 기록을 그대로 유지하고 게임 시작을 중단합니다.')){throw Error('기록 선택이 취소되었습니다');}else{put(key+'.beforeOverwriteCloud',remoteRaw);}
      }
   }else if(local===null&&!read('wasteland03.cloudClaim')){
      let legacy=read('wasteland03');if(!valid(legacy))legacy=read('wasteland03.mirror96');
      if(valid(legacy)&&confirm('이 브라우저의 기존 최후의 방벽 기록을 현재 Google 계정으로 옮길까요?')){local=legacy;put(key,local);put('wasteland03.cloudClaim',uid);}
   }
   if(local!==null){put(key,local);put(key+'.mirror96',local)}
   put(meta,String(revision));window.__lastwallStorageKey=key;
   // Suppress the legacy 300 ms inline hint before its first paint.
   const hintCss=document.createElement('style');
   hintCss.id='lastwallStableHelp921';
   hintCss.textContent='#featureBody .growthHint95{display:none!important}#lastwallGearHelp921{flex:0 0 auto;white-space:nowrap;min-height:32px;padding:4px 8px;font-size:12px;margin-left:auto}';
   document.head.append(hintCss);
   // Run original classic scripts in source order only after auth and hydration.
   let bootError=null;const onError=e=>{bootError=e.error||Error(e.message)};window.addEventListener('error',onError);
   const gameScripts=Array.from(document.querySelectorAll('script[data-lastwall-game]'));
   let gameSources=gameScripts.map(script=>script.textContent);
   try{
     const optimization=await import('./perf-0939.mjs?v=0939');
     gameSources=optimization.prepare(gameSources);
     diagnostic.lifecycle='0.93.9';
   }catch(e){diagnostic.lifecycle='fallback';console.warn('Lastwall lifecycle optimization unavailable; using original scripts',e)}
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
   // Keep help accessible outside the scrolling content, with no asynchronous layout insertion.
   const helpTitle=document.getElementById('featureTitle'),helpClose=document.getElementById('closeFeature');
   if(helpTitle&&helpClose){
     const help=document.createElement('button');
     help.id='lastwallGearHelp921';help.type='button';help.textContent='? 도움말';help.hidden=true;
     help.setAttribute('aria-label','장비 성장 도움말');
     help.onclick=()=>alert('장비 성장 안내\n\n부위 또는 보유 장비를 선택하고 착용 버튼을 누르세요.\n착용한 장비는 강화 비용과 능력치를 확인한 후 강화하세요.\n장비가 부족하면 성장 지원 또는 무료 보급을 확인하세요.');
     helpClose.before(help);
     const refreshHelp=()=>{help.hidden=featureKind6!=='gear'};
     new MutationObserver(refreshHelp).observe(helpTitle,{childList:true,characterData:true,subtree:true});
     refreshHelp();
   }
   // Optional UX enhancement: keep the existing game bootable if the UI module cannot load.
   diagnostic.phase='ui-loading';
   try{
     await import('./ui-ux125.js?v=09933');
     if(document.querySelector('#lobby h1 small')?.textContent!=='v0.93.7 UX')throw Error('UI version marker missing');
     diagnostic.ui='0.93.7';
   }catch(e){
     diagnostic.ui='fallback';console.warn('Lastwall UX unavailable; using existing interface',e);
     for(const t of document.querySelectorAll('#lobby h1 small,#battle h1 small,#start105 .version105'))t.textContent='v0.93.7 · UI 로딩 실패';
   }
   try{
     await import('./perf-0938.mjs?v=0938');
     if(window.__LASTWALL_PERF__?.version!=='0.93.8')throw Error('Performance module did not initialize');
     diagnostic.performance='0.93.8';
     for(const t of document.querySelectorAll('#lobby h1 small,#battle h1 small,#start105 .version105'))t.textContent=diagnostic.lifecycle==='0.93.9'?(diagnostic.ui==='fallback'?'v0.93.9 · UI 로딩 실패':'v0.93.9'):(diagnostic.ui==='fallback'?'v0.93.8 · UI 로딩 실패':'v0.93.8 · 최적화 대체 모드');
   }catch(e){diagnostic.performance='fallback';console.warn('Lastwall performance module unavailable; using original navigation',e)}
   if(diagnostic.economy==='trial-0.94.0'){document.title+=' · 경제 검수';for(const t of document.querySelectorAll('#lobby h1 small,#battle h1 small,#start105 .version105'))t.textContent+=' · 경제 검수';}
   if(blocked||auth.currentUser?.uid!==uid)throw Error('계정이 변경되었습니다');
   started=true;const original=saveAccount;saveAccount=function(){const r=original.apply(this,arguments);if(r!==false)label('기기 저장 완료 · 구글 동기화 대기');return r};
   if(saveAccount()===false)throw Error('기기 저장 실패');
   await import('./production-render-09939.mjs?v=09939').then(m=>{m.installProductionRender();diagnostic.productionRender='0.99.39-local';for(const t of document.querySelectorAll('#lobby h1 small,#battle h1 small,#start105 .version105'))t.textContent='v0.99.39 LOCAL'}).catch(e=>{diagnostic.productionRender='fallback';console.warn('Lastwall production renderer not installed',e)});
   try{const {installRemasterUI}=await import('./ui-remaster-09930.mjs?v=09930');installRemasterUI();diagnostic.remasterUI='0.99.30';for(const t of document.querySelectorAll('#lobby h1 small,#battle h1 small,#start105 .version105'))t.textContent='v0.99.39 LOCAL'}catch(e){diagnostic.remasterUI='fallback';console.warn('Lastwall UI fallback',e)}

   // Optional production render bridge: no authentication or persistence changes.

   try{const {installSkillUI}=await import('./ui-skills-09931.mjs?v=09931');installSkillUI();diagnostic.skillUI='0.99.31';for(const t of document.querySelectorAll('#lobby h1 small,#battle h1 small,#start105 .version105'))t.textContent='v0.99.39 LOCAL'}catch(e){diagnostic.skillUI='fallback';console.warn('Lastwall skill UI fallback',e)}
   try{const {installCombatLive}=await import('./combat-live-09932.mjs?v=09934');installCombatLive();diagnostic.combatFX='0.99.32'}catch(e){diagnostic.combatFX='fallback';console.warn('Lastwall combat FX fallback',e)}
   try{const {installCombatDetail}=await import('./combat-detail-09934.mjs?v=09934');installCombatDetail();diagnostic.detail='0.99.34'}catch(e){diagnostic.detail='fallback';console.warn('Combat detail fallback',e)}
   try{const {installVisualUI36}=await import('./ui-visual-09936.mjs');installVisualUI36();diagnostic.visual='0.99.36'}catch(e){diagnostic.visual='fallback';console.warn('Visual UI fallback',e)}
   try{const {installRestore37}=await import('./ui-restore-09937.mjs');installRestore37();diagnostic.restore='0.99.37'}catch(e){diagnostic.restore='fallback';console.warn('Feature restoration fallback',e)}
   diagnostic.phase=diagnostic.ui==='fallback'?'ready-fallback':'ready';gate.hidden=true;document.body.classList.remove('lastwall-cloud-locked');status.hidden=false;label('구글 계정 연결 완료');
   setInterval(()=>{void sync()},8000);document.addEventListener('visibilitychange',()=>{if(document.hidden)void sync()});void sync();
 }
 a.onAuthStateChanged(auth,user=>{
   if(uid&&user?.uid!==uid){blocked=true;fail('로그인 계정이 변경되었습니다. 새로고침해 주세요.');return}
   if(!user){diagnostic.phase='login-required';msg.textContent='봄봄게임즈 Google 계정으로 로그인해 주세요.';login.hidden=false;return}
   if(starting||started)return;starting=true;msg.textContent='구글 저장 기록 확인 중…';login.hidden=true;start(user).catch(e=>{blocked=true;fail('게임 시작 실패: '+e.message)});
 },e=>fail('인증 실패: '+e.message));
}catch(e){fail('Google 연결 실패: '+e.message)}
