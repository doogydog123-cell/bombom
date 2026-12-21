
'use strict';
const W=480,H=746,TAU=Math.PI*2,C=document.getElementById('game'),HUD_C=document.getElementById('arcadeHud'),HUD_CTX=HUD_C.getContext('2d'),$=id=>document.getElementById(id),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),rand=(a,b)=>a+Math.random()*(b-a),d2=(a,b)=>(a.x-b.x)**2+(a.y-b.y)**2;
let ctx=C.getContext('2d');
const stages=[{name:'신록의 숲',boss:'갑충왕',bg:'#112b29',accent:'#65d9b4'},{name:'맹독의 늪',boss:'독거미 여왕',bg:'#241c37',accent:'#cf91f9'},{name:'수정 동굴',boss:'수정 지네군주',bg:'#182942',accent:'#83baff'},{name:'작열의 화산',boss:'화염충 군주',bg:'#382026',accent:'#ffc080'},{name:'생명의 신전',boss:'생명의 수호자',bg:'#152d25',accent:'#f9d78d'}];
const BG_IMAGES=["assets/backgrounds/stage1.webp","assets/backgrounds/stage2.webp","assets/backgrounds/stage3.webp","assets/backgrounds/stage4.webp","assets/backgrounds/stage5.webp","assets/backgrounds/stage6.webp"].map(src=>{const im=new Image();im.src=src;return im});
const PLAYER_SIZE=96,PLAYER_HIT=4,ENEMY_SCALE=1.45,BOSS_SCALE=1.5,BULLET_SCALE=1.45;
// YARU25: presentation scale only, never used in collision or movement.
const VIEW_ART=Object.freeze({bg:1.18,player:1.20,enemy:1.20,mid:1.17,main:1.12,secret:1.08,shot:52,bullet:1.35,item:1.12});
const GROWTH_CAPS=Object.freeze({attack:5,life:3,bomb:3,launchPower:2,attract:2,timeMastery:3,driveMastery:3,specM:3,specW:3,specS:3,continueRank:2});
const defaults={coins:0,best:0,...Object.fromEntries(Object.keys(GROWTH_CAPS).map(k=>[k,0]))};
function normalizeSave(data){const out={...defaults};if(!data||typeof data!=='object')return out;for(const k of Object.keys(defaults))if(Number.isFinite(data[k])&&data[k]>=0)out[k]=Math.min(GROWTH_CAPS[k]??Number.MAX_SAFE_INTEGER,Math.floor(data[k]));return out}
// YARU28: exclusive same-origin session, visible storage errors, explicit corrupt-save recovery.
const PROFILE_TYPES=['M','W','S'],PROFILE_DIFFS=['easy','normal','hard','hell'];
const LEGACY_SAVE_KEY='bulletqueen_v01',SAVE_KEY='bulletqueen_profiles_v2',SAVE_BACKUP_KEY=SAVE_KEY+'_corrupt_backup';
function emptyRecord(){return {best:0,bestReached:0,bestCleared:0,reached:0,cleared:0,normalWin:false,trueWin:false,cleanWin:false,cleanTrueWin:false}}
function safeInt(v,max=Number.MAX_SAFE_INTEGER){return Number.isSafeInteger(v)&&v>=0?Math.min(v,max):0}
function normalizeRecord(r){r=r||{};return {best:safeInt(r.best),bestReached:safeInt(r.bestReached,6),bestCleared:safeInt(r.bestCleared,6),reached:safeInt(r.reached,6),cleared:safeInt(r.cleared,6),normalWin:r.normalWin===true,trueWin:r.trueWin===true,cleanWin:r.cleanWin===true,cleanTrueWin:r.cleanTrueWin===true}}
function normalizeProfile(data,type){const out=normalizeSave(data);for(const t of PROFILE_TYPES)if(t!==type)out['spec'+t]=0;out.records=Object.fromEntries(PROFILE_DIFFS.map(k=>[k,normalizeRecord(data?.records?.[k])]));out.best=Math.max(out.best,...Object.values(out.records).map(r=>r.best));out.galleryFail=data?.galleryFail===true;return out}
function newAccount(legacy=null){const old=normalizeSave(legacy);return {schema:2,legacy:{best:old.best,coinsAssigned:legacy?'M':null},profiles:Object.fromEntries(PROFILE_TYPES.map(t=>[t,normalizeProfile({...old,coins:t==='M'?old.coins:0,best:0},t)]))}}
function normalizeAccount(data){if(!data||data.schema!==2||!data.profiles||PROFILE_TYPES.some(t=>!data.profiles[t]||typeof data.profiles[t]!=='object'||Array.isArray(data.profiles[t])))throw Error('invalid profile schema');return {schema:2,legacy:{best:safeInt(data.legacy?.best),coinsAssigned:data.legacy?.coinsAssigned==='M'?'M':null},profiles:Object.fromEntries(PROFILE_TYPES.map(t=>[t,normalizeProfile(data.profiles[t],t)]))}}
let account=newAccount(),saveOwner='M',save=account.profiles.M,legacyLastRaw=null,runOwner='M',runCleared=0,runReached=0;
function syncProfile(){account.profiles[saveOwner]=save}
function bindProfile(t){if(!PROFILE_TYPES.includes(t))return false;syncProfile();saveOwner=t;save=account.profiles[t];return true}
function accountSnapshot(){syncProfile();return normalizeAccount(account)}
function profileRecord(d=runDifficulty){if(!save.records)save.records=Object.fromEntries(PROFILE_DIFFS.map(k=>[k,emptyRecord()]));return save.records[d]||emptyRecord()}
let saveGate='pending',saveIssue='',saveDirty=false,corruptRaw=null,saveLockHeld=false,saveLockSupported=false,saveLastRaw=null;
// YARU34: recovery export does not write storage or credit unfinished runs.
function activeUnsavedRun(){return !DEV_MODE&&!practiceRun&&!runSettled&&!!p&&(['play','pause','choose','continue','briefing'].includes(mode)||(mode==='controls'&&controlOrigin==='pause'))}
function pendingRunCoins(){return activeUnsavedRun()?Math.max(0,rewardCoins()-bankedCoins):0}
function shouldWarnLeave(){return saveDirty||activeUnsavedRun()}
function warnBeforeLeave(e){if(!shouldWarnLeave())return;e.preventDefault();e.returnValue=''}
window.addEventListener('beforeunload',warnBeforeLeave);
function recoverySnapshot(){return {format:'bulletqueen-account-backup-v2',version:'0.7.39',createdAt:new Date().toISOString(),source:saveIssue||'session',uncommitted:saveDirty,unsettledRunCoins:pendingRunCoins(),account:saveIssue==='corrupt'?null:accountSnapshot(),activeProfile:saveOwner,runProfile:runOwner,...(saveIssue==='corrupt'?{corruptRaw}: {})}}
function exportRecovery(){if(saveGate!=='ready'||saveIssue==='read')return false;const blob=new Blob([JSON.stringify(recoverySnapshot(),null,2)],{type:'application/json'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='bulletqueen-account-backup-'+new Date().toISOString().slice(0,10)+'.json';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);return true}

let corruptKey=SAVE_KEY;
function readSave(){
 try{const raw=window.BQStorage.getItem(SAVE_KEY);saveLastRaw=raw;legacyLastRaw=raw===null?window.BQStorage.getItem(LEGACY_SAVE_KEY):null;
  const source=raw===null?legacyLastRaw:raw;corruptKey=raw===null?LEGACY_SAVE_KEY:SAVE_KEY;
  try{if(source===null)account=newAccount();else{const parsed=JSON.parse(source);if(!parsed||typeof parsed!=='object'||Array.isArray(parsed))throw Error('invalid root');account=raw===null?(Object.hasOwn(parsed,'schema')?(()=>{throw Error('unknown legacy schema')})():newAccount(parsed)):normalizeAccount(parsed)}
   save=account.profiles[saveOwner];corruptRaw=null;saveIssue='';return true}
  catch{corruptRaw=source;saveIssue='corrupt';return false}
 }catch{saveIssue='read';return false}
}
readSave();
function showSaveStatus(){
 const box=document.getElementById('saveStatus');if(!box)return;
 let msg='',action='',fn=null;
 if(saveGate==='pending')msg='저장 세션 확인 중…';
 else if(saveGate==='blocked'){msg='다른 탭에서 탄막공주가 실행 중입니다. 기존 탭을 닫은 뒤 다시 열어 주세요.';action='다시 연결';fn=()=>location.reload()}
 else if(saveIssue==='conflict'){msg='다른 실행본이 저장 데이터를 변경했습니다. 저장을 중지했습니다. 현재 탭의 진행은 백업 후 다시 열어 주세요.';action='다시 열기';fn=()=>location.reload()}
 else if(saveIssue==='corrupt'){msg='저장 데이터가 손상되었습니다. 원본을 보존한 뒤 새로 시작할 수 있습니다.';action='백업 후 초기화';fn=resetCorruptSave}
 else if(saveIssue==='read'){msg='저장소를 읽을 수 없습니다. 출격 및 구매가 잠겼습니다.';action='다시 연결';fn=()=>location.reload()}
 else if(saveIssue==='write'){msg='사망 정산 저장 실패 · 다음 정산 때 재시도합니다. 창을 닫거나 새로고침하면 미저장 기록이 사라질 수 있습니다.';}
 else {msg='최종 결과와 성장 기록 저장 · 전투 중 이어하기 없음'+(!saveLockSupported?' · 한 탭에서만 플레이하세요.':'')+(saveDirty?' · 미저장 변경 있음':'');}
 box.dataset.passive=String(saveGate==='ready'&&!saveIssue);box.hidden=!msg;box.querySelector('span').textContent=msg;const b=box.querySelector('button');b.hidden=!fn;b.textContent=action;b.onclick=fn;const backup=box.querySelector('#saveBackup');backup.hidden=saveGate!=='ready'||!['write','conflict','corrupt'].includes(saveIssue);backup.onclick=exportRecovery;
}
function canAccessSave(){return saveGate==='ready'&&(!saveIssue||saveIssue==='write')}
// Progress checkpoint: only a completed, non-practice final death can write.
function persist(reason){
 if(DEV_MODE||!['profile','settled'].includes(reason))return false;
 if(reason==='settled'&&(!runSettled||practiceRun))return false;
 if(reason==='profile'&&mode!=='menu'&&mode!=='shop')return false;
 if(saveGate!=='ready'||['corrupt','read','conflict'].includes(saveIssue))return false;
 try{if(window.BQStorage.getItem(SAVE_KEY)!==saveLastRaw||(saveLastRaw===null&&window.BQStorage.getItem(LEGACY_SAVE_KEY)!==legacyLastRaw)){saveIssue='conflict';showSaveStatus();return false}const raw=JSON.stringify(accountSnapshot());if(raw!==saveLastRaw)window.BQStorage.setItem(SAVE_KEY,raw);saveLastRaw=raw;saveDirty=false;saveIssue='';showSaveStatus();return true}
 catch{saveDirty=true;saveIssue='write';showSaveStatus();return false}
}
function resetCorruptSave(){
 if(saveGate!=='ready'||saveIssue!=='corrupt'||corruptRaw===null)return false;
 if(!confirm('손상된 저장 원본을 별도 키에 보관하고 새 계정으로 초기화할까요?'))return false;
 try{if(window.BQStorage.getItem(corruptKey)!==corruptRaw||window.BQStorage.getItem(SAVE_KEY)!==saveLastRaw){saveIssue='conflict';showSaveStatus();return false}window.BQStorage.setItem(SAVE_BACKUP_KEY,corruptRaw);const fresh=newAccount();const raw=JSON.stringify(fresh);window.BQStorage.setItem(SAVE_KEY,raw);saveLastRaw=raw;account=fresh;save=account.profiles[saveOwner];corruptRaw=null;saveIssue='';saveDirty=false;showSaveStatus();selectMenu();return true}
 catch{showSaveStatus();return false}
}
function initSaveSession(){
 try{saveLockSupported=!!navigator.locks?.request}catch{saveLockSupported=false}
 if(!saveLockSupported){saveGate='ready';showSaveStatus();return}
 navigator.locks.request('bulletqueen_v01_session:'+ (window.BQPortal?.uid||'local'),{mode:'exclusive',ifAvailable:true},lock=>{
  if(!lock){saveGate='blocked';showSaveStatus();return}
  saveLockHeld=true;saveGate='ready';readSave();if(!saveLastRaw&&!saveIssue)persist('profile');showSaveStatus();if(mode==='menu')selectMenu();else if(mode==='shop')shop();
  return new Promise(()=>{}); // held until document is closed
 }).catch(()=>{saveGate='blocked';showSaveStatus()});
 showSaveStatus();
}
window.addEventListener('storage',e=>{
 if(e.key!==SAVE_KEY&&e.key!==null&&!(saveLastRaw===null&&e.key===LEGACY_SAVE_KEY))return;
 if(saveGate==='ready'){saveIssue='conflict';showSaveStatus();if(mode==='play')pause()}
});
let focusToggle=false;
let practiceRun=null,practiceChoice={type:"M",difficulty:"normal",target:0,power:5};
function isPrecise(){return focusToggle||(controlConfig.focusMode==='hold'&&(actionHeld('focus')||padPrecision()))}
function syncFocus(){const on=mode==='play'&&isPrecise();for(const id of ['mFocus','bFocus']){const b=$(id);if(!b)continue;b.disabled=mode!=='play';b.setAttribute('aria-pressed',String(on));b.querySelector('b').textContent=on?'ON':'OFF';b.title=focusToggle?'집중 고정 해제':'집중 고정 켜기'} }
function toggleFocus(){if(mode!=='play'||document.hidden)return;focusToggle=!focusToggle;syncFocus()}
let mode='menu',p,stage=0,stageT=0,elapsed=0,spawnClock=0,spawnIndex=0,boss=null,bossSpawned=false,midSpawned=false,score=0,runCoins=0,combo=0,comboT=0,maxCombo=0,graze=0,shots=[],bullets=[],enemies=[],items=[],fx=[],labels=[],hazards=[],keys=new Set(),pointer=null,shake=0,flash=0,slowT=0,worldT=0,frameFPS=60,uiT=0,stageDelay=0,runSettled=false;let continuesLeft=0,continuesUsed=0,bankedCoins=0;let sfxOn=true,musicOn=true,ac=null,master=null;
// Y48: independent buses, persistent SFX level and master compressor.
let sfxVolume=.72,mixBus=null,musicBus=null,duckUntil=0;
try{const v=window.BQStorage.getItem('bq_sfx_volume');if(v!==null&&Number.isFinite(+v))sfxVolume=Math.max(0,Math.min(1,+v));sfxOn=window.BQStorage.getItem('bq_sfx_enabled')!=='off'}catch{}
function audio(){try{if(!ac){ac=new (window.AudioContext||window.webkitAudioContext)();master=ac.createGain();musicBus=ac.createGain();mixBus=ac.createDynamicsCompressor();mixBus.threshold.value=-12;mixBus.knee.value=12;mixBus.ratio.value=5;mixBus.attack.value=.003;mixBus.release.value=.18;master.gain.value=sfxOn?sfxVolume*.24:0;master.connect(mixBus);musicBus.connect(mixBus);mixBus.connect(ac.destination)}if(ac.state==='suspended')ac.resume().then(()=>bgmTick()).catch(()=>{})}catch{}}
function syncSfxGain(){if(master&&ac){const t=ac.currentTime;master.gain.cancelScheduledValues(t);if(!sfxOn||sfxVolume===0)master.gain.setValueAtTime(0,t);else master.gain.setTargetAtTime(sfxVolume*.24,t,.025)}}
function setSfxVolume(v){sfxVolume=Math.max(0,Math.min(1,Number(v)/100||0));try{window.BQStorage.setItem('bq_sfx_volume',String(sfxVolume))}catch{}syncSfxGain();const e=$('sfxVolumeText');if(e)e.textContent=Math.round(sfxVolume*100)+'%'}
function stopSfx(){for(const v of [...sfxVoices]){try{v.node.stop()}catch{}sfxVoices.delete(v)}duckUntil=0}
function duckFor(n){if(['warn','bomb','hurt','bosskill','midkill','clear'].includes(n)&&sfxVolume>0){duckUntil=Math.max(duckUntil,ac.currentTime+(n==='warn'||n==='bosskill'||n==='clear'?.65:.28))}}

function tone(f,d=.08,type='sine',vol=.2,end=f,force=false){if((!sfxOn&&!force)||!ac||!master)return;try{const t=ac.currentTime,o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(Math.max(25,end),t+d);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(master);o.start(t);o.stop(t+d+.01)}catch{}}

const SFX_BUFFERS=new Map(),sfxVoices=new Set(),sfxLast=new Map();
const SFX_PRIORITY={hit:0,shotM:0,shotW:0,shotS:0,coin:0,kill:1,power:1,hurt:2,slow:2,overdrive:2,warn:2,midkill:3,bosskill:3,bomb:3,clear:3};
function sound(n){
 if(n==='shot')n='shot'+activeType;
 if(!sfxOn||sfxVolume===0||document.hidden||!ac||!master||ac.state!=='running'||!SFX_PCM[n])return false;
 const now=ac.currentTime,priority=SFX_PRIORITY[n]??1,gap=n==='hit'?.055:n==='kill'?.07:n==='coin'?.045:n==='bosskill'?.35:.085;
 if(now-(sfxLast.get(n)??-999)<gap)return false;
 if(sfxVoices.size>=16){const low=[...sfxVoices].find(v=>v.priority<priority);if(!low)return false;try{low.node.stop()}catch{}sfxVoices.delete(low)}
 try{
  let buf=SFX_BUFFERS.get(n);
  if(!buf){const raw=atob(SFX_PCM[n]);buf=ac.createBuffer(1,raw.length/2,22050);const data=buf.getChannelData(0);for(let i=0;i<data.length;i++){const v=raw.charCodeAt(i*2)|(raw.charCodeAt(i*2+1)<<8);data[i]=(v>=32768?v-65536:v)/32768}SFX_BUFFERS.set(n,buf)}
  const node=ac.createBufferSource(),gain=ac.createGain();node.buffer=buf;gain.gain.value=priority===0?(n.startsWith('shot')?.30:.34):priority===1?.64:.96;node.connect(gain);gain.connect(master);
  const voice={node,priority};sfxVoices.add(voice);node.onended=()=>{sfxVoices.delete(voice);node.disconnect();gain.disconnect()};node.start();sfxLast.set(n,now);duckFor(n);return true;
 }catch{return false}
}

// Y39 original stereo soundtrack. Audio is initialized only after user interaction.
const BGM_DATA={"menu":"assets/bgm/menu.mp3","stage1":"assets/bgm/stage1.mp3","stage2":"assets/bgm/stage2.mp3","stage3":"assets/bgm/stage3.mp3","stage4":"assets/bgm/stage4.mp3","stage5":"assets/bgm/stage5.mp3","boss":"assets/bgm/boss.mp3","secret":"assets/bgm/secret.mp3"};
const BGM_NAMES={"menu": "별빛의 성소", "stage1": "신록의 비행", "stage2": "안개 속의 날개", "stage3": "수정의 선율", "stage4": "불꽃의 질주", "stage5": "생명의 심장", "boss": "왕관의 도전", "secret": "태초의 여제"};
const BGM_CACHE=new Map(),bgmFading=new Set();let bgmVolume=.48,bgmCurrent=null,bgmPending=null,bgmEpoch=0,bgmFailed='',bgmLastKey='',bgmGainValue=-1,bgmNotice='';
try{musicOn=window.BQStorage.getItem('bq_bgm_enabled')!=='off';const v=window.BQStorage.getItem('bq_bgm_volume');if(v!==null&&Number.isFinite(+v))bgmVolume=Math.max(0,Math.min(1,+v))}catch{}
function bgmWanted(){
 if(['menu','settings','shop','records','gallery','end','practiceSetup'].includes(mode))return 'menu';
 if(secretState==='active'||secretState==='cleared')return 'secret';
 if(boss)return 'boss';
 if(stageDelay>0||mode==='choose')return bgmLastKey||'stage'+(stage+1);
 return 'stage'+(Math.max(0,Math.min(4,stage))+1);
}
function bgmLevel(){return bgmVolume*.32*(['pause','continue','choose','end','briefing'].includes(mode)?.38:1)*(ac&&ac.currentTime<duckUntil&&sfxOn?.63:1)}
function bgmPersist(){try{window.BQStorage.setItem('bq_bgm_enabled',musicOn?'on':'off');window.BQStorage.setItem('bq_bgm_volume',String(bgmVolume))}catch{}}
function bgmStop(immediate=false){
 bgmEpoch++;bgmPending=null;if(immediate){for(const v of bgmFading){try{v.gain.gain.cancelScheduledValues(ac.currentTime);v.gain.gain.setValueAtTime(0,ac.currentTime);v.node.stop(ac.currentTime)}catch{}}bgmFading.clear()}const old=bgmCurrent;bgmCurrent=null;bgmGainValue=-1;
 if(!old||!ac)return;try{const t=ac.currentTime;old.gain.gain.cancelScheduledValues(t);old.gain.gain.setValueAtTime(old.gain.gain.value,t);if(immediate){old.gain.gain.setValueAtTime(0,t);old.node.stop(t)}else{old.gain.gain.linearRampToValueAtTime(0,t+.22);old.node.stop(t+.24)}}catch{}
}
async function bgmBuffer(key){
 if(BGM_CACHE.has(key)){const buf=BGM_CACHE.get(key);BGM_CACHE.delete(key);BGM_CACHE.set(key,buf);return buf}
 const response=await fetch(BGM_DATA[key]);if(!response.ok)throw Error('BGM 로딩 실패');
 const buf=await ac.decodeAudioData(await response.arrayBuffer());BGM_CACHE.set(key,buf);while(BGM_CACHE.size>2)BGM_CACHE.delete(BGM_CACHE.keys().next().value);return buf;
}
function bgmTick(){
 if(!musicOn||document.hidden){if(bgmCurrent||bgmPending)bgmStop(true);return}
 if(!ac||ac.state!=='running')return;
 const key=bgmWanted(),level=bgmLevel();if(!BGM_DATA[key])return;
 if(bgmCurrent?.key===key){
  // If state changed back before a pending decode, invalidate that request.
  if(bgmPending&&bgmPending!==key){bgmEpoch++;bgmPending=null}
  if(level!==bgmGainValue){const t=ac.currentTime;bgmCurrent.gain.gain.cancelScheduledValues(t);bgmCurrent.gain.gain.setTargetAtTime(level,t,.07);bgmGainValue=level}
  return;
 }
 if(bgmPending===key||bgmFailed===key)return;
 const ticket=++bgmEpoch;bgmPending=key;bgmNotice='';bgmBuffer(key).then(buf=>{
  if(ticket!==bgmEpoch)return;bgmPending=null;if(!musicOn||document.hidden||bgmWanted()!==key||ac.state!=='running')return;
  const old=bgmCurrent,t=ac.currentTime,node=ac.createBufferSource(),gain=ac.createGain();
  node.buffer=buf;node.loop=true;node.connect(gain);gain.connect(musicBus);gain.gain.setValueAtTime(0,t);
  gain.gain.linearRampToValueAtTime(bgmLevel(),t+.3);node.onended=()=>{for(const v of bgmFading)if(v.node===node)bgmFading.delete(v);try{node.disconnect();gain.disconnect()}catch{}};node.start(t);
  bgmCurrent={key,node,gain};bgmLastKey=key;bgmGainValue=bgmLevel();bgmFailed='';
  if(old){bgmFading.add(old);try{old.gain.gain.cancelScheduledValues(t);old.gain.gain.setValueAtTime(old.gain.gain.value,t);old.gain.gain.linearRampToValueAtTime(0,t+.3);old.node.stop(t+.32)}catch{}}
 }).catch(()=>{if(ticket===bgmEpoch){bgmPending=null;bgmFailed=key;bgmNotice='BGM 재생 실패 · 설정에서 다시 켜 주세요.'}});
}
function music(dt){} // compatibility hook; BGM runs once per visual frame, not 120 Hz physics.
function setBgmVolume(v){bgmVolume=Math.max(0,Math.min(1,Number(v)/100||0));bgmPersist();const e=$('bgmVolumeText');if(e)e.textContent=Math.round(bgmVolume*100)+'%';audio();bgmTick()}
function bgmSettings(){return `<div class="scene-settings"><div class="eyebrow">SOUND MIXER</div><button onclick="toggleSfx();settingsView()" aria-pressed="${sfxOn}">효과음 ${sfxOn?'ON':'OFF'}</button><label style="display:flex;gap:10px;align-items:center;justify-content:center;margin:8px 0">효과음 음량 <input aria-label="효과음 음량" type="range" min="0" max="100" step="1" value="${Math.round(sfxVolume*100)}" oninput="setSfxVolume(this.value)" style="width:45%"><b id="sfxVolumeText">${Math.round(sfxVolume*100)}%</b></label><div style="display:flex;gap:6px;justify-content:center;flex-wrap:wrap"><button onclick="audio();sound('power')">획득음 듣기</button><button onclick="audio();sound('warn')">경고음 듣기</button><button onclick="audio();sound('bomb')">폭탄음 듣기</button></div><button onclick="toggleMusic();settingsView()" aria-pressed="${musicOn}">BGM ${musicOn?'ON':'OFF'}</button><label style="display:flex;gap:10px;align-items:center;justify-content:center;margin:8px 0">음악 음량 <input aria-label="배경음악 음량" type="range" min="0" max="100" step="1" value="${Math.round(bgmVolume*100)}" oninput="setBgmVolume(this.value)" style="width:45%"><b id="bgmVolumeText">${Math.round(bgmVolume*100)}%</b></label><p class="dim" id="bgmStatus">${bgmNotice||(!musicOn?'음악 꺼짐':ac?.state==='running'?'메뉴·스테이지·보스 전용 BGM':'첫 클릭 또는 키 입력 후 음악이 시작됩니다.')}</p></div>`}
function unlockBgm(){if(!musicOn&&!sfxOn)return;audio();if(ac?.state==='running')bgmTick()}
document.addEventListener('pointerdown',unlockBgm,{capture:true,passive:true});document.addEventListener('keydown',unlockBgm,{capture:true});document.addEventListener('visibilitychange',()=>{if(document.hidden){bgmStop(true);stopSfx()}else bgmTick()});


// Y40: real-time presentation only; never changes scoring or physics.
let resultCinema=null;
function stopResultCinema(){resultCinema=null}
function cinemaModal(html){modal(html);$('modal').classList.add('cinema');$('overlay').classList.add('cinema-overlay');$('modal').scrollTop=0}
function cinemaArt(kind){return `<img class="cinema-art${activeType==='S'?' sky-art':''}" src="${sceneArt(activeType,kind)}" alt="" draggable="false">`}
function cinemaDialogue(kind){return `<div class="cinema-dialog"><b>${TYPES[activeType].name}</b><p>${sceneLine(kind)}</p></div>`}
function showSortieCinema(){
 mode='briefing';sceneReset(false);
 cinemaModal(`<section class="cinema-wrap">${cinemaArt('start')}<header class="cinema-title"><div class="eyebrow">STAGE ${stage+1} / 5 · SORTIE</div><h2>${stages[stage].name}</h2></header><div class="cinema-spacer"></div>${cinemaDialogue('start')}<button class="primary cinema-confirm" id="cinemaGo" onclick="confirmSortie()">확인 · 출격 ▶</button></section>`);
}
function showBossCinema(kind){
 mode='briefing';sceneReset(false);padReset();
 const title=kind==='secret'?'태초의 곤충여제':stages[stage].boss;
 cinemaModal(`<section class="cinema-wrap royal-encounter" data-encounter="${kind}"><header class="cinema-title"><div class="eyebrow">${kind==='secret'?'HELL · TRUE FINAL BOSS':'STAGE '+(stage+1)+' · BOSS ENCOUNTER'}</div><h2>${title}</h2></header><figure class="royal-art"><img src="${sceneArt(activeType,kind)}" alt="${TYPES[activeType].name}"></figure>${cinemaDialogue(kind)}<button class="primary cinema-confirm" id="cinemaGo" onclick="confirmSortie()">확인 · 전투 시작 ▶</button>${bossGuideHTML(kind==='secret')}</section>`);
 armBossConfirm();
}
function showContinueCinema(){
 prepareSceneLine('death');
 cinemaModal(`<section class="cinema-wrap royal-encounter royal-continue" data-encounter="continue"><header class="cinema-title"><div class="eyebrow">CONTINUE?</div><h2>불멸의 날개</h2></header><figure class="royal-art"><img src="${sceneArt(activeType,'fail')}" alt="${TYPES[activeType].name}"></figure>${cinemaDialogue('death')}<div class="royal-revive"><div><span>남은 이어하기</span><b>${continuesLeft}회</b></div><div><span>회복 체력</span><b>${p.maxHP}</b></div><div><span>정산 예정 코인</span><b>+${rewardCoins()}</b></div></div><p class="royal-note">현재 보스 체력 및 진행 유지 · 부활 후 3초 무적<br>파워 유지 · 스킬 보급 없음 · 이어하기 시 최고점 제외<br>최종 사망 정산 전에는 저장되지 않습니다.</p><div class="royal-actions"><button class="primary" onclick="acceptContinue()">이어하기 (${continuesLeft}회 남음)</button><button onclick="declineContinue()">출격 종료</button></div>${deathReviewHTML()}</section>`);
}
function retryRun(){if(practiceRun)return retryPractice();if(mode!=='end'||!runSettled||document.hidden)return false;const d=runDifficulty;start(d);if(mode==='briefing')confirmSortie();return mode==='play'}
function confirmSortie(){if(mode!=='briefing'||document.hidden||bossConfirmBlocked())return false;if(!canAccessSave()||saveIssue==='conflict'){showSaveStatus();return false}keys.clear();pointer=null;acc=0;prev=performance.now();mode='play';bossConfirmUntil=0;padReset();hide();cancelSceneVoice();return true}
function cinemaResultRow(n,v){return `<div class="cinema-pending" data-cinema-row><span>${n}</span><b>${v}</b></div>`}
function initResultCinema(){
 const root=$('modal');
 const rows=[root.querySelector('.result-score'),...root.querySelectorAll('[data-cinema-row]')].filter(Boolean);
 const entries=rows.map(el=>{const val=el.matches('.result-score')?el:el.querySelector('b'),text=val.textContent,match=text.match(/^([+]?)([\d,]+)(회?)$/);return {el,val,text,num:match?Number(match[2].replace(/,/g,'')):null,prefix:match?.[1]||'',suffix:match?.[3]||'',done:false}});
 const actions=Array.from(root.querySelectorAll('.cinema-actions button'));
 for(const e of entries){e.el.classList.add('cinema-pending');if(e.num!==null)e.val.textContent=e.prefix+'0'+e.suffix}
 for(const b of actions){b.classList.add('cinema-pending');b.disabled=true}
 resultCinema={entries,actions,start:performance.now(),lastTick:0};
 if(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)skipResultCinema();
}
function finishResultEntry(e,sfx=true){e.val.textContent=e.text;e.el.classList.remove('cinema-pending');if(!e.done){e.done=true;if(sfx){e.el.classList.add('cinema-pop');sound('power')}}}
function skipResultCinema(){const r=resultCinema;if(!r)return false;for(const e of r.entries)finishResultEntry(e,false);for(const b of r.actions){b.classList.remove('cinema-pending');b.disabled=false}const skip=$('cinemaSkip');if(skip)skip.hidden=true;resultCinema=null;return true}
function tickResultCinema(now){
 const r=resultCinema;if(!r||mode!=='end'||$('overlay').hidden||document.hidden)return;
 const t=now-r.start;let offset=160;
 for(let i=0;i<r.entries.length;i++){
  const e=r.entries[i],duration=i===0?760:210;
  if(t>=offset){
   e.el.classList.remove('cinema-pending');
   const q=clamp((t-offset)/duration,0,1);
   if(q>=1)finishResultEntry(e);
   else if(e.num!==null){e.val.textContent=e.prefix+Math.floor(e.num*(1-(1-q)**2)).toLocaleString()+e.suffix;if(now-r.lastTick>=95){sound('coin');r.lastTick=now}}
  }
  offset+=duration+55;
 }
 for(let i=0;i<r.actions.length;i++)if(t>=offset+i*115){const b=r.actions[i];if(b.disabled){b.disabled=false;b.classList.remove('cinema-pending');b.classList.add('cinema-pop');sound('power')}}
 if(t>=offset+r.actions.length*115)skipResultCinema();
}
function resultSaveLabel(){return DEV_MODE?'연습 · 저장 없음':saveIssue==='write'||saveIssue==='conflict'?'저장 실패 · 미저장 기록 있음':saveDirty?'임시 반영 · 다음 정산 때 저장':'사망 정산 저장 완료'}
function showCinemaResult(win,kind,newBest){
 const rows=[['획득 코인','+'+runCoins],['난이도 보너스','+'+(rewardCoins()-runCoins)],['정산 코인',DEV_MODE?'연습 · 0':'+'+bankedCoins],['최고점',profileRecord().best.toLocaleString()],['저장 상태',resultSaveLabel()],['이어하기',continuesUsed+'회'],...(continuesUsed?[['점수 기록','최고점 제외']]:[]),['최대 콤보',String(maxCombo)],['그레이즈',String(graze)],['난이도',diffCfg.name],['도달 구간',secretState==='cleared'||secretState==='active'?'진 최종 보스':`STAGE ${stage+1}`]];
 cinemaModal(`<section class="cinema-wrap cinema-result">${cinemaArt(kind)}<header class="cinema-title"><div class="eyebrow">${win?'MISSION COMPLETE':'MISSION FAILED'}</div><h2>${win?(secretState==='cleared'?'진 최종 보스 격파!':'전 스테이지 클리어!'):(runDifficulty==='hell'&&runCleared>=5?'기본 완주 · 진 보스 도전 실패':'출격 종료')}</h2></header><div class="cinema-right"><div class="cinema-actions"><button class="primary" onclick="retryRun()">즉시 재출격</button><button onclick="shop()">영구 강화</button><button onclick="menu()">메인 메뉴</button></div><button id="cinemaSkip" class="cinema-skip" onclick="skipResultCinema()">정산 연출 건너뛰기 »</button><div class="score-label">${newBest?'NEW RECORD · ':''}최종 점수</div><div class="result-score">${score.toLocaleString()}</div><div class="result-grid">${rows.map(([n,v])=>cinemaResultRow(n,v)).join('')}</div>${buildJournal()}${win?'':deathReviewHTML()}</div>${cinemaDialogue(kind)}</section>`);
 initResultCinema();
}

function modal(html){stopResultCinema();$('modal').classList.remove('cinema');$('overlay').classList.remove('cinema-overlay');acc=0;$('modal').innerHTML=html;$('overlay').hidden=false;document.querySelector('.shell').classList.add('modal-open');pointer=null;keys.clear()}function hide(){stopResultCinema();$('modal').classList.remove('cinema');$('overlay').classList.remove('cinema-overlay');$('overlay').hidden=true;document.querySelector('.shell').classList.remove('modal-open')}function menu(){selectMenu()}
const DIFFS={easy:{name:'쉬움',density:.55,speed:.85,hp:.82,fireRate:.80,scroll:.94,desc:'넓은 회피 공간 · 완만한 속도감'},normal:{name:'보통',density:1,speed:1,hp:1,fireRate:1,scroll:1,desc:'정통 탄막 슈팅'},hard:{name:'어려움',density:1.5,speed:1.10,hp:1.20,fireRate:1.18,scroll:1.09,desc:'추가 탄막 · 빠른 전진'},hell:{name:'헬',density:2.2,speed:1.25,hp:1.50,fireRate:1.35,scroll:1.18,desc:'복합 탄막 · 극한의 속도감'}};
const MAP_SCROLL=Object.freeze([132,143,125,156,139,119]);
let bgTravel=0,ambientTravel=0,nearTravel=0,bgSpeed=132;
function visualZone(){return secretState==='active'||secretState==='cleared'?5:stage;}
function visualTarget(){return MAP_SCROLL[visualZone()]*diffCfg.scroll;}
function tickBackdrop(dt){bgSpeed+=(visualTarget()-bgSpeed)*Math.min(1,dt*3);bgTravel+=bgSpeed*dt;ambientTravel+=bgSpeed*1.38*dt;nearTravel+=bgSpeed*1.9*dt;}
function visualSnapshot(){return {zone:visualZone()+1,target:visualTarget(),speed:bgSpeed,travel:bgTravel,ambient:ambientTravel,near:nearTravel};}
const ATTACK_CACHE=new WeakMap();
function difficultyActions(base,phase=0,secret=false,mid=false){
 let by=ATTACK_CACHE.get(base);if(!by){by=new Map();ATTACK_CACHE.set(base,by);}
 const key=[runDifficulty,phase,secret,mid].join(':');if(by.has(key))return by.get(key);
 let a=base.slice();
 if(runDifficulty==='easy')a=a.filter((v,i)=>v[1]==='beam'||i%4!==2);
 if(runDifficulty==='hard'||runDifficulty==='hell'){
  a.push([mid ? .48 : .46,phase===1?'spiral':'fan',mid?3:4]);
  if(runDifficulty==='hell'){
   a.push([mid ? 2.65 : 2.98,phase>=2?'lane':'ring',phase>=2?0:8]);
   if(secret)a.push([3.78,phase%2?'stream':'spiral',5]);
  }
  a.sort((x,y)=>x[0]-y[0]);
 }
 by.set(key,a);return a;
}let difficulty=1,runDifficulty='normal',diffCfg=DIFFS.normal;
const WAVE1=[[0.8, "scout", 5, "line"], [3.5, "scout", 6, "vee"], [6.5, "cross", 4, "left"], [9.5, "cross", 4, "right"], [12, "scout", 7, "line"], [15, "gunner", 3, "line"], [18, "scout", 8, "vee"], [21, "cross", 5, "left"], [24, "cross", 5, "right"], [27, "armor", 2, "line"], [30, "gunner", 4, "line"], [33, "scout", 8, "line"], [36, "spinner", 2, "line"], [38, "cross", 6, "vee"], [42, "mid", 1, "center"], [61, "scout", 8, "line"], [64, "cross", 6, "left"], [67, "cross", 6, "right"], [70, "gunner", 4, "line"], [73, "armor", 3, "line"], [76, "scout", 8, "vee"], [79, "spinner", 3, "line"], [82, "cross", 6, "vee"], [85, "gunner", 4, "line"], [87, "scout", 8, "line"], [90, "armor", 2, "line"]];const ROLE1={"scout": {"hp": 18, "r": 13, "speed": 128, "fire": 1.35, "type": 0}, "cross": {"hp": 29, "r": 13, "speed": 112, "fire": 1.35, "type": 1}, "gunner": {"hp": 65, "r": 18, "speed": 88, "fire": 1.25, "type": 2}, "armor": {"hp": 155, "r": 23, "speed": 70, "fire": 1.55, "type": 2}, "spinner": {"hp": 100, "r": 19, "speed": 85, "fire": 0.85, "type": 2}, "mid": {"hp": 2200, "r": 32, "speed": 88, "fire": 0.65, "type": 2}};

const BOSS1_AT=94, BOSS1_HP=10500;
const WAVE2=[[1,"scout",8,"vee"],[4,"cross",6,"left"],[7,"cross",6,"right"],[10,"dart",5,"line"],[13,"gunner",4,"line"],[16,"scout",8,"line"],[19,"sentry",3,"vee"],[22,"cross",7,"left"],[25,"cross",7,"right"],[28,"armor",3,"line"],[31,"dart",6,"vee"],[34,"spinner",3,"line"],[37,"gunner",5,"line"],[40,"scout",9,"vee"],[43,"sentry",3,"line"],[47,"mid",1,"center"],[69,"cross",8,"left"],[72,"dart",6,"line"],[75,"cross",8,"right"],[78,"armor",4,"line"],[81,"gunner",5,"vee"],[84,"scout",9,"line"],[87,"spinner",4,"line"],[90,"sentry",4,"line"],[93,"dart",7,"vee"],[96,"cross",8,"vee"],[99,"armor",4,"line"],[102,"gunner",5,"line"],[105,"spinner",4,"line"],[108,"scout",9,"vee"],[111,"sentry",4,"line"],[114,"dart",7,"line"],[117,"armor",4,"line"],[120,"cross",8,"vee"]],WAVE3=[[1,"dart",7,"vee"],[4,"cross",8,"left"],[7,"cross",8,"right"],[10,"scout",10,"line"],[13,"sentry",4,"line"],[16,"spinner",4,"vee"],[19,"gunner",5,"line"],[22,"dart",8,"line"],[25,"armor",4,"line"],[28,"cross",8,"vee"],[31,"sentry",4,"vee"],[34,"scout",10,"line"],[37,"spinner",4,"line"],[40,"gunner",6,"vee"],[43,"armor",4,"line"],[46,"dart",8,"vee"],[49,"sentry",5,"line"],[53,"mid",1,"center"],[77,"cross",8,"left"],[80,"cross",8,"right"],[83,"dart",8,"line"],[86,"armor",5,"line"],[89,"spinner",5,"vee"],[92,"gunner",6,"line"],[95,"sentry",5,"line"],[98,"scout",10,"vee"],[101,"dart",8,"line"],[104,"cross",9,"vee"],[107,"armor",5,"line"],[110,"spinner",5,"line"],[113,"sentry",5,"vee"],[116,"gunner",6,"line"],[119,"scout",10,"vee"],[122,"dart",8,"line"],[125,"armor",5,"line"],[128,"spinner",5,"line"],[131,"cross",9,"vee"],[134,"sentry",5,"line"],[137,"gunner",6,"vee"],[140,"dart",8,"line"],[143,"armor",5,"line"]];
const ROLE2={"scout":{"hp":32,"r":13,"speed":133,"fire":1.22,"type":0},"cross":{"hp":52,"r":13,"speed":119,"fire":1.2,"type":1},"gunner":{"hp":115,"r":18,"speed":90,"fire":1.1,"type":2},"armor":{"hp":250,"r":23,"speed":72,"fire":1.38,"type":2},"spinner":{"hp":160,"r":19,"speed":88,"fire":0.88,"type":2},"dart":{"hp":46,"r":12,"speed":165,"fire":1.1,"type":1},"sentry":{"hp":190,"r":21,"speed":75,"fire":1.4,"type":2},"mid":{"hp":3500,"r":32,"speed":88,"fire":0.65,"type":2}},ROLE3={"scout":{"hp":43,"r":13,"speed":139,"fire":1.12,"type":0},"cross":{"hp":70,"r":13,"speed":125,"fire":1.08,"type":1},"gunner":{"hp":155,"r":18,"speed":94,"fire":1.02,"type":2},"armor":{"hp":350,"r":23,"speed":75,"fire":1.24,"type":2},"spinner":{"hp":220,"r":19,"speed":92,"fire":0.78,"type":2},"dart":{"hp":64,"r":12,"speed":178,"fire":1.0,"type":1},"sentry":{"hp":265,"r":21,"speed":79,"fire":1.25,"type":2},"mid":{"hp":4800,"r":32,"speed":88,"fire":0.65,"type":2}};
const WAVE4=[[1,"dart",8,"vee"],[4,"cross",9,"left"],[7,"cross",9,"right"],[10,"sentry",4,"line"],[13,"scout",10,"line"],[16,"armor",5,"vee"],[19,"gunner",6,"line"],[22,"dart",9,"right"],[25,"spinner",5,"line"],[28,"cross",9,"left"],[31,"sentry",5,"vee"],[34,"scout",11,"line"],[37,"armor",5,"line"],[40,"dart",9,"vee"],[43,"gunner",6,"line"],[46,"spinner",5,"vee"],[49,"cross",10,"right"],[52,"sentry",5,"line"],[55,"armor",5,"vee"],[58,"dart",9,"line"],[64,"mid",1,"center"],[92,"cross",10,"left"],[95,"cross",10,"right"],[98,"dart",9,"vee"],[101,"armor",5,"line"],[104,"sentry",5,"vee"],[107,"gunner",7,"line"],[110,"spinner",6,"line"],[113,"scout",11,"vee"],[116,"dart",10,"right"],[119,"cross",10,"left"],[122,"armor",6,"line"],[125,"sentry",5,"line"],[128,"spinner",6,"vee"],[131,"gunner",7,"line"],[134,"dart",10,"vee"],[137,"cross",10,"right"],[140,"scout",12,"line"],[143,"armor",6,"vee"],[146,"sentry",6,"line"],[149,"spinner",6,"line"],[152,"gunner",7,"vee"],[155,"dart",10,"line"],[158,"cross",10,"left"],[161,"cross",10,"right"],[164,"armor",6,"line"],[167,"spinner",6,"vee"],[170,"sentry",6,"line"],[173,"dart",10,"vee"]],WAVE5=[[1,"scout",11,"vee"],[4,"dart",9,"left"],[7,"dart",9,"right"],[10,"cross",10,"vee"],[13,"sentry",5,"line"],[16,"armor",5,"line"],[19,"spinner",6,"vee"],[22,"gunner",7,"line"],[25,"cross",11,"left"],[28,"cross",11,"right"],[31,"dart",10,"line"],[34,"armor",6,"vee"],[37,"sentry",6,"line"],[40,"scout",12,"line"],[43,"spinner",6,"line"],[46,"gunner",7,"vee"],[49,"dart",10,"vee"],[52,"cross",11,"left"],[55,"cross",11,"right"],[58,"armor",6,"line"],[61,"sentry",6,"vee"],[64,"spinner",6,"line"],[70,"mid",1,"center"],[100,"dart",10,"vee"],[103,"cross",11,"left"],[106,"cross",11,"right"],[109,"armor",6,"line"],[112,"sentry",6,"vee"],[115,"spinner",6,"line"],[118,"gunner",7,"line"],[121,"scout",12,"vee"],[124,"dart",11,"left"],[127,"dart",11,"right"],[130,"armor",7,"vee"],[133,"sentry",6,"line"],[136,"spinner",7,"vee"],[139,"cross",11,"line"],[142,"gunner",8,"line"],[145,"scout",12,"vee"],[148,"dart",11,"line"],[151,"armor",7,"line"],[154,"sentry",7,"vee"],[157,"spinner",7,"line"],[160,"cross",11,"left"],[163,"cross",11,"right"],[166,"gunner",8,"vee"],[169,"armor",7,"line"],[172,"dart",11,"vee"],[175,"sentry",7,"line"],[178,"spinner",7,"vee"],[181,"scout",12,"line"],[184,"cross",12,"vee"],[187,"armor",7,"line"],[190,"gunner",8,"line"],[193,"spinner",7,"vee"]];
const ROLE4={"scout":{"hp":54,"r":13,"speed":145,"fire":1.06,"type":0},"cross":{"hp":88,"r":13,"speed":130,"fire":1.03,"type":1},"gunner":{"hp":194,"r":18,"speed":98,"fire":0.97,"type":2},"armor":{"hp":438,"r":23,"speed":78,"fire":1.18,"type":2},"spinner":{"hp":275,"r":19,"speed":96,"fire":0.74,"type":2},"dart":{"hp":80,"r":12,"speed":185,"fire":0.95,"type":1},"sentry":{"hp":331,"r":21,"speed":82,"fire":1.19,"type":2},"mid":{"hp":6200,"r":32,"speed":88,"fire":0.65,"type":2}},ROLE5={"scout":{"hp":67,"r":13,"speed":149,"fire":1.02,"type":0},"cross":{"hp":108,"r":13,"speed":134,"fire":0.98,"type":1},"gunner":{"hp":240,"r":18,"speed":101,"fire":0.93,"type":2},"armor":{"hp":542,"r":23,"speed":80,"fire":1.13,"type":2},"spinner":{"hp":341,"r":19,"speed":98,"fire":0.71,"type":2},"dart":{"hp":99,"r":12,"speed":190,"fire":0.91,"type":1},"sentry":{"hp":411,"r":21,"speed":85,"fire":1.14,"type":2},"mid":{"hp":8000,"r":32,"speed":88,"fire":0.65,"type":2}};
const STAGE_PLANS=[
{waves:WAVE1,roles:ROLE1,bossAt:BOSS1_AT,bossHP:BOSS1_HP,midAt:42,midTimeout:18,lateAt:61,lateFire:.85,powerKills:[8,20,34,48,62,78,94,110]},
{waves:WAVE2,roles:ROLE2,bossAt:126,bossHP:17200,midAt:47,midTimeout:21,lateAt:69,lateFire:.91,powerKills:[10,25,43,62,82,103,125,149,174]},
{waves:WAVE3,roles:ROLE3,bossAt:150,bossHP:23800,midAt:53,midTimeout:23,lateAt:77,lateFire:.90,powerKills:[12,30,51,73,96,120,145,171,198,226]},
{waves:WAVE4,roles:ROLE4,bossAt:180,bossHP:33500,midAt:64,midTimeout:26,lateAt:92,lateFire:.90,powerKills:[14,34,57,82,109,137,166,196,227,259,292,326,360]},
{waves:WAVE5,roles:ROLE5,bossAt:200,bossHP:42000,midAt:70,midTimeout:28,lateAt:100,lateFire:.90,powerKills:[16,38,63,91,121,153,186,220,255,291,328,366,405,445]}
];
const plan=()=>STAGE_PLANS[stage]||STAGE_PLANS[0];
let stageHistory=[];

// YARU6: front-load the first power drop, then distribute subsequent milestones.
// Midboss rewards remain separate. The last ordinary milestone offers recovery for missed items.
const STAGE1_SUPPLY=Object.freeze({powerKills:[8,20,34,48,62,78,94,110],powerMagnet:110,lateFire:.85,lateAt:61});
// YARU2: original pattern vocabulary; all positions and velocities are world units.
const PATTERNS1={
 aim:{name:'조준 단발',color:'#ff9db1'},
 fan:{name:'조준 부채꼴',color:'#ffbc83'},
 sweep:{name:'교대 부채꼴',color:'#ff89c6'},
 ring:{name:'원형 확산',color:'#c98bff'},
 spiral:{name:'회전 곡선',color:'#9cd9ff'},
 petal:{name:'꽃잎 파동',color:'#f9a3f3'},
 double:{name:'이중 회전',color:'#c4adff'},
 lane:{name:'안전 통로',color:'#ffd58c'},
 stream:{name:'조준 연속탄',color:'#ffdf92'}
};
function pattern1(id,e,opts={}){
 const x=e.x,y=e.y,t=e.t||0,k=e.volley||0,a=e.angle??t*1.35, c=PATTERNS1[id].color;
 const before=bullets.length;
 const aim=Math.atan2(p.y-y,p.x-x);
 const n=count=>Math.max(1,Math.round(count*diffCfg.density));
 const f=(count,speed,spread,off=0,r=3.7,curve=0)=>{let m=n(count);for(let j=0;j<m;j++)bullet(x,y,aim+off+(j-(m-1)/2)*spread,speed,c,r,curve)};
 if(id==='aim')f(1,178,.1);
 if(id==='fan')f(opts.count||3,185,.20);
 if(id==='sweep')f(opts.count||5,166,.20,k%2?.26:-.26,3.7);
 if(id==='ring')ring(x,y,opts.count||16,opts.speed||118,a,c,3.6);
 if(id==='spiral')ring(x,y,opts.count||10,130,a,c,3.35,k%2?.24:-.24);
 if(id==='petal'){let m=n(opts.count||24);for(let j=0;j<m;j++){let u=j*TAU/m;bullet(x,y,u+a,120+34*Math.cos(u*5),c,3.55,.08*Math.sin(u*5));}}
 if(id==='double'){ring(x,y,opts.count||12,132,a,c,3.4,.25);ring(x,y,opts.count||12,106,-a+Math.PI/12,'#ff91cb',3.4,-.22)}
 if(id==='lane'){
   // Row enters from top. A clear 100px corridor is reserved, even at HELL.
   const gap=clamp(W/2+Math.sin(k*1.35)*125,75,W-75),step=24/Math.sqrt(diffCfg.density);
   for(let xx=step/2;xx<W;xx+=step)if(Math.abs(xx-gap)>55)bullet(xx,Math.max(0,y-18),Math.PI/2,144,c,3.7,0);
 }
 if(id==='stream'){let m=n(opts.count||5);for(let j=0;j<m;j++)bullet(x,y,aim+(j-(m-1)/2)*.055,145+j*20,c,3.4);}
 if(combatStats){const q=combatStats.patterns[id]||(combatStats.patterns[id]={volleys:0,bullets:0});q.volleys++;q.bullets+=bullets.length-before;}
}

const DEV_MODE=new URLSearchParams(location.search).get('dev')==='1';
let combatStats=null,waveCursor=0,devPattern=null,secretState='none';
const SECRET_NAME='태초의 곤충여제', SECRET_HP=32000;

function resetCombatStats(){waveCursor=0;combatStats={spawned:0,killed:0,escaped:0,withdrawn:0,peakEnemies:0,peakBullets:0,bulletsFired:0,damage:0,items:{},uses:{bomb:0,slow:0,special:0},hits:0,bossStart:null,bossEnd:null,bossEvents:[],byRole:{},timeline:[],patterns:{},capDrops:0,ordinaryKills:0,drops:{},missed:{},capPower:0,hpLoss:0,shieldHits:0,bossEntry:null,powerHistory:[]}}
function waveSpawn1(w){let [at,role,count,formation]=w,cfg=plan().roles[role];combatStats.timeline.push({at,role,count,actual:Math.round(stageT*100)/100});if(role==='mid'){sound('warn');sceneCue('mid')}for(let j=0;j<count;j++){let x=formation==='center'?W/2:formation==='left'?35+j*18:formation==='right'?W-35-j*18:W*(j+1)/(count+1),y=-35-(formation==='vee'?Math.abs(j-(count-1)/2)*22:j%2*12);spawnEnemy(cfg.type,x,y,role==='mid');let e=enemies[enemies.length-1];Object.assign(e,{role,formation,dir:formation==='left'?1:formation==='right'?-1:j%2?1:-1,hp:cfg.hp*diffCfg.hp,maxHP:cfg.hp*diffCfg.hp,r:cfg.r*ENEMY_SCALE,t:0,fire:.65+j*.13,ordinal:j,phase:j*.73});combatStats.spawned++;combatStats.byRole[role]=(combatStats.byRole[role]||0)+1;}}

const BOSS_RULES=Object.freeze({intro:2.8,transition:1.25,cycle:7.0,openAt:4.8,armor:.78,weak:1.35,midCycle:6,midOpen:4,midArmor:.85,midWeak:1.25});
function bossEvent(kind,data={}){if(combatStats)combatStats.bossEvents.push({at:+stageT.toFixed(3),kind,...data})}
function phaseCount(b){return b.secret?4:3}
function mainFloor(b){return b.maxHP*(phaseCount(b)-1-b.phase)/phaseCount(b)}
function mainDamage(b,amount,isBomb=false){
 if(!b.scripted){let d=Math.min(b.hp,amount);b.hp-=d;if(d>0)bossMotionEvent(b,'hit');return d}
 if(b.lock>0)return 0;
 let d=Math.max(0,Math.min(b.hp-mainFloor(b),amount*(isBomb?1:b.weak?BOSS_RULES.weak:BOSS_RULES.armor)));
 b.hp-=d;if(d>0)bossMotionEvent(b,'hit');return d;
}
function bossPhaseAdvance(b){
 if(b.phase>=phaseCount(b)-1||b.hp>mainFloor(b)+1e-6)return;
 b.hp=mainFloor(b);b.phase++;b.lock=BOSS_RULES.transition;b.clock=0;b.cursor=0;b.weak=false;
 clearBullets(true);p.inv=Math.max(p.inv,.8);bossEvent(b.secret?'secretPhase':'phase',{phase:b.phase+1});sound('warn');
 // phase warning rendered in top boss HUD
}
const MAIN_ATTACKS=[
 [[.1,'ring',20],[.85,'petal',24],[1.65,'ring',24],[2.45,'fan',7],[3.15,'ring',24],[3.9,'petal',26]],
 [[.12,'double',9],[.72,'spiral',9],[1.32,'spiral',9],[1.95,'beam',0],[2.45,'spiral',9],[3.05,'double',9],[3.85,'stream',5]],
 [[.1,'lane',0],[.75,'petal',26],[1.4,'fan',7],[2.1,'double',10],[2.8,'lane',0],[3.45,'petal',28],[4.1,'stream',7]]
];
const MAIN_ATTACKS2=[
 [[.1,'fan',9],[.65,'sweep',7],[1.35,'petal',28],[2.05,'ring',24],[2.7,'fan',9],[3.4,'double',10],[4.05,'stream',6]],
 [[.12,'double',10],[.65,'beam',0],[1.25,'spiral',10],[1.85,'fan',9],[2.45,'petal',28],[3.1,'double',10],[3.8,'sweep',9]],
 [[.1,'lane',0],[.6,'fan',11],[1.15,'double',11],[1.85,'beam',0],[2.5,'petal',30],[3.1,'lane',0],[3.75,'stream',7],[4.25,'sweep',9]]
];
const MAIN_ATTACKS3=[
 [[.1,'ring',30],[.6,'spiral',12],[1.2,'petal',30],[1.8,'double',12],[2.5,'ring',30],[3.2,'stream',7],[4.0,'petal',32]],
 [[.1,'spiral',12],[.6,'double',12],[1.2,'beam',0],[1.85,'spiral',12],[2.4,'double',12],[3.0,'lane',0],[3.65,'spiral',12],[4.25,'stream',8]],
 [[.1,'lane',0],[.55,'double',13],[1.1,'petal',34],[1.7,'beam',0],[2.2,'spiral',13],[2.75,'lane',0],[3.3,'ring',34],[3.9,'double',12],[4.35,'stream',9]]
];
const MAIN_ATTACKS4=[[[0.1,"stream",7],[0.7,"fan",11],[1.3,"petal",28],[2,"ring",30],[2.75,"stream",8],[3.4,"sweep",9],[4.1,"ring",30]],[[0.1,"beam",0],[0.7,"spiral",11],[1.35,"double",11],[2,"sweep",9],[2.65,"beam",0],[3.3,"stream",8],[4.1,"petal",30]],[[0.1,"lane",0],[0.7,"stream",9],[1.35,"ring",32],[2,"beam",0],[2.7,"double",12],[3.35,"lane",0],[4.05,"sweep",11]]],MAIN_ATTACKS5=[[[0.1,"petal",34],[0.65,"ring",32],[1.25,"double",12],[1.95,"fan",11],[2.65,"petal",36],[3.35,"spiral",12],[4.1,"stream",9]],[[0.1,"lane",0],[0.65,"spiral",13],[1.3,"beam",0],[1.95,"double",13],[2.6,"petal",34],[3.3,"lane",0],[4.1,"stream",9]],[[0.1,"ring",36],[0.65,"lane",0],[1.3,"double",14],[1.95,"beam",0],[2.6,"petal",38],[3.3,"spiral",14],[4.05,"lane",0],[4.45,"stream",10]]];
const MAIN_BY_STAGE=[MAIN_ATTACKS,MAIN_ATTACKS2,MAIN_ATTACKS3,MAIN_ATTACKS4,MAIN_ATTACKS5];
// Original design, not extracted from the benchmark. Deliberate warning windows.
const SECRET_ATTACKS=[
 [[.12,'petal',30],[.70,'ring',26],[1.35,'double',10],[2.05,'sweep',7],[2.75,'petal',32],[3.45,'stream',7],[4.15,'ring',26]],
 [[.12,'spiral',11],[.65,'double',10],[1.20,'beam',0],[1.95,'spiral',11],[2.60,'petal',30],[3.30,'double',10],[4.05,'stream',7]],
 [[.12,'lane',0],[.78,'petal',28],[1.48,'double',10],[2.15,'beam',0],[2.90,'sweep',9],[3.55,'lane',0],[4.20,'stream',8]],
 [[.12,'petal',32],[.72,'double',11],[1.35,'lane',0],[2.05,'beam',0],[2.78,'spiral',12],[3.48,'lane',0],[4.15,'stream',8]]
];
const MID_ATTACKS4=[[0.12,"stream",7],[0.75,"fan",9],[1.45,"ring",24],[2.2,"double",10],[3.0,"sweep",9],[3.55,"stream",8]],MID_ATTACKS5=[[0.12,"petal",28],[0.72,"double",11],[1.4,"lane",0],[2.1,"spiral",12],[2.8,"ring",28],[3.55,"stream",9]];
function bossBeam(b){
 const x=clamp(p.x,30,W-30),w=[34,38,42,44,46][stage];
 hazards.push({x,w,t:0,warn:1.35,active:.55});if(!b.secret&&stage>=2&&b.phase===2){const x2=clamp(x+(x<W/2?125:-125),30,W-30);hazards.push({x:x2,w:30,t:0,warn:1.55,active:.55});}bossEvent('beam',{phase:b.phase+1,x,w});
}
// Y50: visual-only pose state. Collision and attack schedules unchanged.
const bossMotionState=new WeakMap();
function bossMotionEvent(b,kind,value){
 let v=bossMotionState.get(b);if(!v){v={phase:b.phase||0,next:Infinity,fired:-Infinity,hit:-Infinity};bossMotionState.set(b,v)}
 if(v.phase!==(b.phase||0)){v.phase=b.phase||0;v.next=Infinity;v.fired=-Infinity;v.hit=-Infinity}
 if(kind==='next')v.next=value;
 else if(kind==='fire')v.fired=b.t;
 else if(kind==='hit')v.hit=worldT;
}
function bossPose(b){
 const v=bossMotionState.get(b),locked=b.mid?b.y<100:b.lock>0;
 const valid=v&&v.phase===(b.phase||0);
 const age=valid?b.t-v.fired:Infinity,hitAge=valid?worldT-v.hit:Infinity;
 const recoil=!locked&&age>=0?Math.max(0,1-age/.19)**2:0;
 const charge=!locked&&!b.weak&&valid?Math.max(0,1-Math.max(0,v.next-(b.clock||0))/.24):0;
 const hit=hitAge>=0?Math.max(0,1-hitAge/.11)**2:0;
 return {charge,recoil,hit,rest:!locked&&b.weak?1:0,locked};
}
function poseBossSprite(b,amp=1){
 const q=bossPose(b);
 ctx.translate(0,(-q.recoil*5+q.hit*2)*amp);
 ctx.scale(1+(-q.charge*.045+q.recoil*.08+q.rest*.025-q.hit*.025)*amp,1+(q.charge*.055-q.recoil*.065-q.rest*.025+q.hit*.02)*amp);
 return q;
}
function bossMuzzleArt(b,size){
 const q=bossPose(b);if(q.locked||!VFX_ART.complete||!VFX_ART.naturalWidth)return;
 if(q.charge>.05||q.recoil>.05){ctx.save();const r=size*(.28+q.charge*.18+q.recoil*.14);
 ctx.globalAlpha=Math.min(.46,q.charge*.25+q.recoil*.42);
 ctx.drawImage(VFX_ART,256,256,256,256,-r/2,-r/2,r,r);ctx.restore();}
}
function updateBoss1(b,ed){
 b.t+=ed;b.y=Math.min(166,b.y+ed*88);
 b.x=W/2+Math.sin(b.t*.55)*62;
 if(b.lock>0){b.lock=Math.max(0,b.lock-ed);return}
 bossPhaseAdvance(b);if(b.lock>0)return;
 b.clock+=ed;b.angle+=ed*(b.phase===2?1.5:1);
 const actions=difficultyActions((b.secret?SECRET_ATTACKS:MAIN_BY_STAGE[stage])[b.phase],b.phase,!!b.secret);
 while(b.cursor<actions.length&&b.clock>=actions[b.cursor][0]){
   const [at,id,n]=actions[b.cursor++];b.volley=(b.volley||0)+1;
   if(id==='beam')bossBeam(b);
   else if(b.phase===1&&id==='spiral'){const x=b.x+(b.cursor%2?36:-36);pattern1(id,{...b,x},{count:n});}
   else pattern1(id,b,{count:n||undefined});
   bossMotionEvent(b,'fire');bossEvent('attack',{phase:b.phase+1,id});

 }
 if(!b.weak&&b.clock>=BOSS_RULES.openAt){b.weak=true;bossEvent('weak',{phase:b.phase+1});if(b.secret?!secretArtReady():!mainArtReady())label(b.x,b.y+92,'약점 노출','#fff2a4',1.2,15)}
 if(b.clock>=BOSS_RULES.cycle){b.clock-=BOSS_RULES.cycle;b.cursor=0;b.weak=false;}
 bossMotionEvent(b,'next',actions[b.cursor]?.[0]??Infinity);
}
function updateMid1(e,ed){
 e.y=Math.min(145,e.y+plan().roles.mid.speed*ed);e.x=W/2+Math.sin(e.t*.65)*65;
 if(e.t>plan().midTimeout){e.withdraw=true;bossEvent('midWithdraw');label(W/2,280,'중간 보스 퇴각','#e5c5a5',1.2,15);return}
 if(e.y<100)return;
 e.clock=(e.clock||0)+ed;e.cursor=e.cursor||0;let was=e.weak;e.weak=e.clock>=BOSS_RULES.midOpen;
 const baseActions=e.baseActions||(e.baseActions=stage===3?MID_ATTACKS4:stage===4?MID_ATTACKS5:stage===0?[[.12,'fan',5],[.85,'ring',18],[1.65,'sweep',5],[2.45,'petal',18],[3.25,'stream',5]]:stage===1?[[.12,'sweep',7],[.75,'petal',22],[1.45,'fan',7],[2.2,'double',9],[3.1,'stream',6]]:[[.12,'ring',24],[.7,'spiral',10],[1.4,'double',10],[2.15,'lane',0],[3.05,'petal',26],[3.55,'stream',7]]);
 const actions=difficultyActions(baseActions,0,false,true);
 while(e.cursor<actions.length&&e.clock>=actions[e.cursor][0]){const [at,id,n]=actions[e.cursor++];e.volley=(e.volley||0)+1;pattern1(id,e,{count:n});bossMotionEvent(e,'fire');bossEvent('midAttack',{id})}
 if(e.weak&&!was){bossEvent('midWeak')}
 if(e.clock>=BOSS_RULES.midCycle){e.clock-=BOSS_RULES.midCycle;e.cursor=0;e.weak=false}
 bossMotionEvent(e,'next',actions[e.cursor]?.[0]??Infinity);
}

function moveFire1(e,ed){if(e.mid){updateMid1(e,ed);return;}let c=plan().roles[e.role];if(e.mid){e.y=Math.min(145,e.y+c.speed*ed);e.x=W/2+Math.sin(e.t*.85)*65;if(e.t>18){e.withdraw=true;return}}else if(e.role==='cross'){e.y+=c.speed*ed;e.x=clamp(e.base+e.dir*e.t*67+Math.sin(e.t*2)*18,25,W-25)}else if(e.role==='dart'){e.y+=c.speed*ed;e.x=clamp(e.base+Math.sin(e.t*3.1+e.phase)*65,20,W-20)}else if(['gunner','armor','spinner','sentry'].includes(e.role)){let hold=e.role==='sentry'?4.2:e.role==='armor'?3.5:2.1;let enter=(125+e.ordinal%3*22+35)/c.speed;e.y+=c.speed*ed*(e.t>enter&&e.t<enter+hold?0:1);e.x=e.base+Math.sin(e.t*1.5+e.phase)*18}else{e.y+=c.speed*ed;e.x=e.base+Math.sin(e.t*2+e.phase)*23}
e.fire-=ed;if(e.fire>0||e.y<15||e.y>H-175)return;
e.fire=c.fire*(stageT>=plan().lateAt?plan().lateFire:1)/diffCfg.fireRate;e.volley=(e.volley||0)+1;
if(e.role==='scout')pattern1('aim',e);
else if(e.role==='cross')pattern1(e.volley%2?'fan':'sweep',e,{count:3});
else if(e.role==='gunner')pattern1(e.volley%3?'sweep':'stream',e);
else if(e.role==='armor'){pattern1(e.volley%2?'ring':'petal',e,{count:16});pattern1('fan',e,{count:3})}
else if(e.role==='spinner')pattern1('spiral',e);else if(e.role==='dart')pattern1(e.volley%2?'aim':'fan',e,{count:3});else if(e.role==='sentry'){pattern1(e.volley%2?'petal':'sweep',e,{count:e.volley%2?14:5});}
else{const cycle=['petal','fan','spiral','double','fan','lane'];pattern1(cycle[(e.volley-1)%cycle.length],e,{count:e.volley%6===2||e.volley%6===5?5:22});if(e.volley%3===0)pattern1('stream',e)}}
function combatSnapshot(){return combatStats?{...JSON.parse(JSON.stringify(combatStats)),stage:stage+1,stageT,elapsed,active:enemies.filter(e=>!e.dead&&!e.withdraw).length,bullets:bullets.length,hp:p?.hp,power:p?.power,bossHP:boss?.hp??null,secretState,mode,score,visual:visualSnapshot()}:null}
function devText(){if(!DEV_MODE||!combatStats)return;let s=combatSnapshot();const el=document.getElementById('combatDev');if(el)el.textContent=`${devPattern?'PATTERN '+PATTERNS1[devPattern.id].name+' | ':''}DEV | ${s.stageT.toFixed(1)}s | wave ${waveCursor}/${plan().waves.length} | 등장 ${s.spawned} · 처치 ${s.killed} · 이탈 ${s.escaped+s.withdrawn} | 동시 ${s.active} / peak ${s.peakEnemies} | 탄막 ${s.bullets} / peak ${s.peakBullets} | 누적탄 ${s.bulletsFired} | P${s.power} · P획득 ${s.items.power||0}/${s.drops.power||0} · HP손실 ${s.hpLoss} · 피해 ${Math.round(s.damage)} · 피격 ${s.hits} | Z ${s.uses.bomb} X ${s.uses.slow} C ${s.uses.special} | BG ${s.visual.speed.toFixed(1)}px/s`;}

// Y42: permanent traits only; common in-run upgrade cards remain unchanged.
function royalTraits(type,profile){
 const l=k=>Math.max(0,Math.min(GROWTH_CAPS[k]||0,Math.floor(Number(profile[k])||0)));
 const life=l('life'),bomb=l('bomb'),time=l('timeMastery'),drive=l('driveMastery'),spec=l('spec'+type);
 return Object.freeze({shieldInv:type==='M'?.15*life:0,healRank:type==='W'?life:0,hitInv:type==='S'?.12*life:0,
 bombInv:type==='M'?.12*bomb:0,bombHeavy:type==='W'?.05*bomb:0,bombBoss:type==='S'?.006*bomb:0,
 slowDuration:type==='M'?.12*time:0,slowRegen:type==='W'?.6*time:0,slowScale:type==='S'?.025*time:0,
 drive:drive,spec:spec,type,magnet:type==='W'?l('attract')*5/60:0});
}
function royalExtraShots(precise){
 const r=p.royal;if(!r)return;
 const od=p.specialT>0;
 if(r.type==='M'&&(r.spec||od&&r.drive)){
  const cadence=r.spec?5-r.spec:4;
  if(++p.royalVolley%cadence===0&&shots.length<500){shots.push({x:p.x,y:p.y-8,vx:0,vy:-440,dmg:(5+(od?r.drive*1.2:0))*p.damage,homing:true});royalProcArt("M",p.x,p.y-13);}
 }
 if(r.type==='W'&&od&&r.drive)for(const a of [-.30,.30])if(shots.length<500){shots.push({x:p.x,y:p.y-14,vx:Math.sin(a)*650,vy:-Math.cos(a)*650,dmg:1.1*r.drive*p.damage,homing:false});royalProcArt("petal",p.x+Math.sign(a)*16,p.y-18);}
}
function royalSplash(e,dmg){
 const r=p.royal;if(!r||r.type!=='W'||!r.spec||e.mid)return;
 let count=0;for(const other of enemies){if(other===e||other.dead||other.withdraw||other.mid||d2(e,other)>55**2)continue;
  const hit=dmg*.04*r.spec;if(combatStats)combatStats.damage+=Math.min(other.hp,hit);other.hp-=hit;if(hit>0)royalProcArt("W",other.x,other.y,other);if(other.hp<=0)killEnemy(other);if(++count===2)break;}
}
function royalHealPickup(){
 const r=p.royal;let gain=1;
 if(r?.healRank&&p.maxHP-p.hp>=2){p.royalHealCharge+=r.healRank;if(p.royalHealCharge>=3){p.royalHealCharge-=3;gain++;}}
 p.hp=Math.min(p.maxHP,p.hp+gain);
}
function start(d,practice=null){if(!canAccessSave()){showSaveStatus();return false}practiceRun=practice;runCardHistory=[];lastLifeHit=null;focusToggle=false;bindProfile(activeType);runOwner=activeType;runCleared=0;runReached=1;devPattern=null;secretState='none';showGameShell();$('typeHud').textContent=TYPES[activeType].name+' · '+activeType+' TYPE';audio();runDifficulty=DIFFS[d]?d:'normal';hitboxPref=runDifficulty==='easy'?'always':'off';diffCfg=DIFFS[runDifficulty];$('flightPortrait').src=PORTRAITS[activeType].base;$('flightDifficulty').textContent=diffCfg.name+' 난이도';difficulty=diffCfg.speed;p={x:W/2,y:H-100,hp:3+save.life,maxHP:3+save.life,power:1+(save.launchPower||0),bombs:3+save.bomb,maxBombs:3+save.bomb,slow:100,special:0,specialT:0,inv:2,fire:0,shotSound:0,shield:0,magnet:(save.attract||0)*.25,damage:(1+save.attack*.14)*(1+(save['spec'+activeType]||0)*.06),slowBonus:(save.timeMastery||0)*.35,driveBonus:(save.driveMastery||0)*.5,extra:0,homing:0,royal:royalTraits(activeType,save),royalVolley:0,royalHealCharge:0};p.slowBonus+=p.royal.slowDuration;p.magnet+=p.royal.magnet;score=runCoins=combo=comboT=maxCombo=graze=elapsed=worldT=0;runSettled=false;continuesLeft=save.continueRank||0;continuesUsed=0;bankedCoins=0;stageHistory=[];if(practiceRun){continuesLeft=0;beginStage(practiceRun.target===5?4:practiceRun.target);stageHistory=[];p.power=practiceRun.power;stageT=plan().bossAt;if(practiceRun.target===5){secretState="pending";spawnSecret()}else spawnBoss();refresh();return true}beginStage(0);refresh();}
function beginStage(n){lastLifeHit=null;acc=0;prev=performance.now();if(n===0)stageHistory=[];else if(combatStats)stageHistory.push(combatSnapshot());stage=n;runReached=Math.max(runReached,n+1);bgTravel=ambientTravel=nearTravel=0;bgSpeed=visualTarget();resetCombatStats();stageT=spawnClock=spawnIndex=0;boss=null;bossSpawned=midSpawned=false;shots=[];bullets=[];enemies=[];items=[];hazards=[];fx=[];combatVfx=[];labels=[];slowT=0;p.specialT=0;stageDelay=0;p.inv=2;p.x=W/2;p.y=H-100;poseVX=poseVY=poseTime=0;resetPlayerFeedback();lastPoseX=p.x;lastPoseY=p.y;mode='play';hide();if(!sceneOn||DEV_MODE)label(W/2,325,`STAGE ${n+1} · ${stages[n].name}`,'#fff',2.5,23);sceneCue('start');}
const UI_ART={"coin":"assets/ui/magnet.webp","power":"assets/ui/attack.webp","bomb":"assets/ui/bomb.webp","heal":"assets/ui/life.webp","shield":"assets/ui/shield.webp","slow":"assets/ui/slow.webp","skillZ":"assets/ui/skillZ.webp","skillX":"assets/ui/skillX.webp","skillC":"assets/ui/damage.webp","homing":"assets/ui/homing.webp","damage":"assets/ui/damage.webp","magnet":"assets/ui/magnet.webp","attack":"assets/ui/attack.webp","life":"assets/ui/life.webp"};

function uiIcon(k,cl=''){return `<img class="${cl}" src="${UI_ART[k]||UI_ART.power}" alt="" draggable="false">`}
function upgradeCard(k,n,d,action,index,disabled=false){return `<button class="choice card-choice" ${disabled?'disabled':''} onclick="${action}">${uiIcon(k)}<span class="card-copy"><strong>${n} <span class="y61-card-role">${CARD_ROLES[k]||''}</span></strong><small>${d}</small><small class="y61-card-tip">${cardTactic(k)}</small></span>${index?`<kbd>${index}</kbd>`:''}</button>`}
function resultStat(n,v){return `<div><span>${n}</span><b>${v}</b></div>`}
const REWARD_PERCENT=Object.freeze({easy:100,normal:100,hard:125,hell:150});
function rewardCoins(raw=runCoins){return Math.floor(raw*(REWARD_PERCENT[runDifficulty]||100)/100)}
function bankRunCoins(){if(runSettled||DEV_MODE||practiceRun)return;if(saveOwner!==runOwner)bindProfile(runOwner);const delta=Math.max(0,rewardCoins()-bankedCoins);if(delta){save.coins+=delta;bankedCoins+=delta;saveDirty=true}}
function settle(failed=false,completed=false){if(runSettled)return;if(DEV_MODE||practiceRun||(!failed&&!completed)){runSettled=true;return}bankRunCoins();runSettled=true;window.bbFinal(runDifficulty,continuesUsed?0:score,runReached);if(saveOwner!==runOwner)bindProfile(runOwner);if(failed)save.galleryFail=true;const r=profileRecord();r.reached=Math.max(r.reached,runReached);r.cleared=Math.max(r.cleared,runCleared);if(runCleared>=5){r.normalWin=true;if(!continuesUsed)r.cleanWin=true}if(runCleared===6){r.trueWin=true;if(!continuesUsed)r.cleanTrueWin=true}if(continuesUsed===0){if(score>r.best||(score>0&&score===r.best&&!r.bestReached)){r.best=score;r.bestReached=runReached;r.bestCleared=runCleared}save.best=Math.max(save.best,score)}saveDirty=true;if(!persist('settled'))showSaveStatus()}
function offerContinue(){if(practiceRun)return false;if(mode!=='play'||runSettled||!p||p.hp>0||continuesLeft<=0)return false;mode='continue';sceneReset();if(sceneOn&&!DEV_MODE){showContinueCinema();speakScene('death',activeType,sceneLine('death'));return true}modal(`<div class="eyebrow">CONTINUE?</div>${uiIcon('heal','modal-emblem')}<h2>불멸의 날개</h2><p>현재 전투에서 부활합니다. 보스 체력과 진행 상황은 유지됩니다.</p><div class="result-grid">${resultStat('남은 이어하기',continuesLeft+'회')}${resultStat('회복 체력',p.maxHP)}${resultStat('정산 예정 코인','+'+rewardCoins())}${resultStat('기록','이어하기 시 최고점 제외')}</div><p class="dim">파워는 피격 후 수치 유지 · 폭탄·슬로우·오버드라이브 보급 없음 · 부활 후 3초 무적 · 최종 사망 전에는 저장되지 않습니다.</p><button class="primary" onclick="acceptContinue()">이어하기 (${continuesLeft}회 남음)</button><button onclick="declineContinue()">출격 종료</button>${deathReviewHTML()}`);speakScene('death');return true}
function acceptContinue(){if(document.hidden||saveIssue==='conflict'||mode!=='continue'||runSettled||continuesLeft<=0||p.hp>0)return false;continuesLeft--;continuesUsed++;lastLifeHit=null;p.hp=p.maxHP;p.x=W/2;p.y=H-100;p.inv=3;p.shield=0;p.specialT=0;slowT=0;p.fire=0;combo=comboT=0;clearBullets(false);shots=[];keys.clear();pointer=null;poseVX=poseVY=0;lastPoseX=p.x;lastPoseY=p.y;mode='play';resetPlayerFeedback();playerFeedback.revive=worldT;hide();label(p.x,p.y-65,'CONTINUE · '+continuesLeft+' LEFT','#fff0ad',2,18);sound('power');speakScene('continue');return true}
function declineContinue(){if(mode!=='continue'||runSettled)return false;showRunResult(false);return true}
function eligibleBest(){const best=profileRecord().best;return practiceRun||continuesUsed?best:Math.max(best,score)}
function end(win){if(mode!=='play'||runSettled)return;if(!win&&offerContinue())return;showRunResult(win)}
function showRunResult(win){if(practiceRun){practiceResult(win);return}const newBest=!DEV_MODE&&!continuesUsed&&score>profileRecord().best;settle(!win&&p?.hp<=0,win);mode='end';sceneReset();const kind=win?(secretState==='cleared'?'trueWin':'win'):'fail';prepareSceneLine(kind);sound(win?'clear':'hurt');if(sceneOn&&!DEV_MODE){showCinemaResult(win,kind,newBest);speakScene(kind,activeType,sceneLine(kind));return}modal(`<div class="eyebrow">${win?'MISSION COMPLETE':'MISSION FAILED'}</div><h2>${win?(secretState==='cleared'?'진 최종 보스 격파!':'전 스테이지 클리어!'):(runDifficulty==='hell'&&runCleared>=5?'기본 완주 · 진 보스 도전 실패':'출격 종료')}</h2><img class="result-art${sceneOn&&EVENT_ART[activeType]?.[kind]?' event-art':''}" src="${sceneOn?sceneArt(activeType,kind):PORTRAITS[activeType][win?'selected':'hover']}" alt="${TYPES[activeType].name}">${sceneOn?`<p class="scene-line">${sceneLine(kind)}</p>`:''}<div class="result-score">${score.toLocaleString()}</div><div class="result-grid">${resultStat('획득 코인','+'+runCoins)}${resultStat('난이도 보너스','+'+(rewardCoins()-runCoins))}${resultStat('정산 코인',DEV_MODE?'연습 · 0':'+'+bankedCoins)}${resultStat('최고점',profileRecord().best.toLocaleString())}${resultStat('저장 상태',resultSaveLabel())}${resultStat('이어하기',continuesUsed+'회')}${continuesUsed?resultStat('점수 기록','참고 점수 · 최고점 제외'):''}${resultStat('최대 콤보',maxCombo)}${resultStat('그레이즈',graze)}${resultStat('난이도',diffCfg.name)}${resultStat('도달 구간',secretState==='cleared'||secretState==='active'?'진 최종 보스':`STAGE ${stage+1}`)}</div><button class="primary" onclick="retryRun()">즉시 재출격</button><button onclick="shop()">영구 강화</button><button onclick="menu()">메인 메뉴</button>${buildJournal()}${win?'':deathReviewHTML()}`);speakScene(kind,activeType,sceneLine(kind))}
const GROWTH_NODES=[
 {id:'attack',group:'attack',name:'궁극의 화력',icon:'attack',desc:'기본 사격 피해 +14%p / Lv',base:90,req:[]},
 {id:'launchPower',group:'attack',name:'선봉의 결정',icon:'power',desc:'출격 파워 +1 / Lv',base:240,req:[['attack',1]]},
 {id:'life',group:'survive',name:'생명의 가호',icon:'heal',desc:'시작·최대 체력 +1 / Lv',base:180,req:[]},
 {id:'continueRank',group:'survive',name:'불멸의 날개',icon:'heal',desc:'한 출격 중 이어하기 +1회 / Lv',base:600,req:[['life',2]]},
 {id:'attract',group:'survive',name:'보급의 날개',icon:'magnet',desc:'아이템 흡수 반경 +15px / Lv',base:180,req:[['life',1]]},
 {id:'bomb',group:'skill',name:'폭탄 저장고',icon:'skillZ',desc:'시작·최대 폭탄 +1 / Lv',base:150,req:[]},
 {id:'timeMastery',group:'skill',name:'시간의 지배',icon:'skillX',desc:'슬로우 지속 +0.35초 / Lv',base:220,req:[['bomb',1]]},
 {id:'driveMastery',group:'skill',name:'한계 돌파',icon:'skillC',desc:'오버드라이브 지속 +0.5초 / Lv',base:280,req:[['timeMastery',1]]},
 ...['M','W','S'].map((type,i)=>({id:'spec'+type,group:'princess',name:['나비의 각성','꽃의 각성','천공의 각성'][i],icon:'damage',portrait:type,desc:'해당 공주 피해 ×(1 + 6% × Lv)',base:350,req:[['attack',2],['launchPower',1]]}))
];
const GROWTH_GROUPS={attack:'공격',survive:'생존',skill:'스킬',princess:'공주 특화'};
const upDefs=GROWTH_NODES.map(n=>[n.id,n.name,n.desc,n.base,GROWTH_CAPS[n.id]]);
let growthTab='attack';
const ROYAL_GROWTH={
 M:{life:['나비의 생명','체력 +1 · 보호막 파괴 후 무적 +0.15초 / Lv'],bomb:['나비의 폭탄','폭탄 +1 · 폭탄 무적 +0.12초 / Lv'],timeMastery:['시간의 날개','슬로우 지속 +0.47초 / Lv'],driveMastery:['나비의 폭주','지속 +0.5초 · 폭주 중 유도탄 추가 및 유도탄 피해 강화'],specM:['나비의 각성','전체 피해 +6% / Lv · 4/3/2회 사격마다 유도탄 1발']},
 W:{life:['꽃의 생명','체력 +1 · 체력 2 이상 부족 시 회복 아이템 누적 3점마다 추가 회복 +1 (Lv당 1점)'],attract:['꽃잎의 보급','아이템 흡수 반경 +20px / Lv'],bomb:['꽃잎 폭발','폭탄 +1 · 중장갑 폭탄 피해 +5%p / Lv'],timeMastery:['시간의 꽃','슬로우 지속 +0.35초 · 비활성 충전 +0.6%p/초 / Lv'],driveMastery:['만개하는 폭주','지속 +0.5초 · 폭주 중 양쪽 추가 꽃잎탄 (발당 기본 피해 1.1 × Lv)'],specW:['꽃의 각성','전체 피해 +6% / Lv · 일반 적 명중 시 55px 내 일반 적 최대 2명에 피해 4% / Lv']},
 S:{life:['천공의 생명','체력 +1 · 체력 피격 후 무적 +0.12초 / Lv'],bomb:['수정 폭탄','폭탄 +1 · 메인 보스 폭탄 피해 +0.6%p / Lv (기존 페이즈 제한 유지)'],timeMastery:['시간의 수정','슬로우 지속 +0.35초 · 적 시간 배율 -2.5%p / Lv'],driveMastery:['천공의 폭주','지속 +0.5초 · 폭주 중 정밀 사격 피해 +4% / Lv'],specS:['천공의 각성','전체 피해 +6% / Lv · 메인 보스 사격 피해 추가 +3% / Lv']}
};
function royalNode(n,type=saveOwner){const v=ROYAL_GROWTH[type]?.[n.id];return v?{...n,name:v[0],desc:v[1]}:n}
function growthStatus(k){const base=GROWTH_NODES.find(x=>x.id===k&&(!x.portrait||x.portrait===saveOwner));if(!base)return null;const n=royalNode(base);const lv=save[k]||0,max=GROWTH_CAPS[k],cost=n.base*(lv+1),locked=n.req.some(([r,l])=>(save[r]||0)<l);return {n,lv,max,cost,locked,canBuy:canAccessSave()&&!locked&&lv<max&&save.coins>=cost}}
function growthChooseTab(k){if(mode!=='shop'||!Object.hasOwn(GROWTH_GROUPS,k))return;growthTab=k;shop()}
// Y29: optional progression guide, never auto-purchases.
const GROWTH_GUIDE_COMMON=['attack','life','attack','launchPower','life','continueRank','bomb','attack','attract','attack','life','continueRank','launchPower','attack','bomb','timeMastery','driveMastery','bomb','attract','timeMastery','driveMastery','timeMastery','driveMastery'];
// Y46: introduce the character's signature upgrade early, without auto-purchase.
function growthGuidePlan(type=saveOwner){
 const spec='spec'+type;
 return ['attack','life','attack','launchPower',spec,'life','continueRank','bomb','attack','attract','attack','life',spec,'continueRank','launchPower','attack','bomb','timeMastery','driveMastery','bomb','attract',spec,'timeMastery','driveMastery','timeMastery','driveMastery'];
}
function growthGuideTarget(){
 const ranks={};for(const k of growthGuidePlan()){ranks[k]=(ranks[k]||0)+1;if((save[k]||0)>=ranks[k])continue;
 const q=growthStatus(k);if(q&&!q.locked&&q.lv<q.max)return q;}
 return null;
}
// Y53: read-only progress from current profile; no new save keys.
function growthProgress(){
 const nodes=GROWTH_NODES.filter(n=>!n.portrait||n.portrait===saveOwner),groups=Object.fromEntries(Object.keys(GROWTH_GROUPS).map(k=>[k,{bought:0,total:0,ready:0}]));let bought=0,total=0,remaining=0;
 for(const n of nodes){const q=growthStatus(n.id),g=groups[n.group];bought+=q.lv;total+=q.max;g.bought+=q.lv;g.total+=q.max;if(q.canBuy)g.ready++;for(let lv=q.lv+1;lv<=q.max;lv++)remaining+=n.base*lv;}
 return {bought,total,remaining,short:Math.max(0,remaining-save.coins),groups};
}
function growthProgressHTML(v){return `<div class="growth-summary y53"><div class="growth-balance">${uiIcon('coin')} <b>${save.coins.toLocaleString()}</b></div><div class="growth-rank">영구 성장 <b>${v.bought}/${v.total}</b></div><div class="growth-meter" role="progressbar" aria-label="영구 성장" aria-valuemin="0" aria-valuemax="${v.total}" aria-valuenow="${v.bought}"><i style="width:${v.bought/v.total*100}%"></i></div><div class="growth-remaining">${v.remaining?`<b>남은 강화 비용 ${v.remaining.toLocaleString()}</b><span>${v.short?`추가 필요 ${v.short.toLocaleString()} 코인`:'현재 코인으로 전부 구매 가능'}</span>`:'<b>모든 성장 완료</b>'}</div></div>`}
function growthTabHTML(v,k,n){const g=v.groups[k];return `<button aria-pressed="${growthTab===k}" onclick="growthChooseTab('${k}')"><span class="growth-tab-label">${n}</span><span class="growth-tab-state${g.ready?' ready':''}">${g.bought}/${g.total}${g.ready?' · 가능 '+g.ready:''}</span></button>`}
function growthGuideHTML(){
 const q=growthGuideTarget();if(!q)return '<div class="growth-guide done"><strong>모든 영구 성장 완료</strong><small>현재 공주의 모든 스킬이 최대 레벨입니다.</small></div>';
 const short=Math.max(0,q.cost-save.coins);
 return `<div class="growth-guide">${q.n.portrait?`<img class="growth-icon portrait" src="${PORTRAITS[q.n.portrait].base}" alt="">`:uiIcon(q.n.icon,'growth-icon')}<div><small>추천 성장 · 선택 사항</small><strong>${q.n.name} Lv.${q.lv+1}</strong><small>${short?short.toLocaleString()+'코인 더 필요': q.canBuy?'필요 코인 '+q.cost.toLocaleString()+' · 구매 가능':'저장 상태 확인 필요'}</small></div><button onclick="growthChooseTab('${q.n.group}')">강화 보기</button></div>`;
}
function growthCard(n){n=royalNode(n);const recommended=growthGuideTarget()?.n.id===n.id;const {lv,max,cost,locked,canBuy}=growthStatus(n.id);const req=n.req.map(([k,l])=>`${royalNode(GROWTH_NODES.find(x=>x.id===k)).name} Lv.${l}`).join(' · ');const art=n.portrait?`<img class="growth-icon portrait" src="${PORTRAITS[n.portrait].base}" alt="">`:uiIcon(n.icon,'growth-icon');
 return `<article class="growth-node ${locked?'locked':''}${recommended?' recommended':''}"><div class="growth-info">${art}<div>${recommended?'<small class="growth-recommended-label">추천 강화</small>':''}<strong>${n.name}</strong><small>${n.desc}</small><div class="growth-pips" aria-label="레벨 ${lv} / ${max}">${Array.from({length:max},(_,i)=>`<span class="${i<lv?'on':''}"></span>`).join('')}</div></div></div>${req?`<div class="growth-req">${locked?'🔒':'✓'} ${req}</div>`:''}<button class="growth-buy" data-growth="${n.id}" onclick="buy('${n.id}')" ${canBuy?'':'disabled'}>${lv>=max?'MAX':locked?'잠김':uiIcon('coin')+' '+cost.toLocaleString()}</button></article>`}
function shopProfile(t){if(mode!=='shop'||!canAccessSave()||!bindProfile(t))return;shop()}
function shop(){mode='shop';const nodes=GROWTH_NODES.filter(n=>!n.portrait||n.portrait===saveOwner);const progress=growthProgress();modal(`<div class="growth-shop"><div class="y57-shop-summary"><div class="eyebrow">PERMANENT GROWTH</div><h2>${TYPES[saveOwner].name}의 성소</h2><div class="profile-switch">${PROFILE_TYPES.map(t=>`<button aria-pressed="${t===saveOwner}" onclick="shopProfile('${t}')"><img src="${PORTRAITS[t].base}" alt=""><b>${TYPES[t].name}</b></button>`).join('')}</div>${growthProgressHTML(progress)}<div class="royal-identity royal-${saveOwner}"><strong>${{M:"나비의 인도 · 유도와 방어",W:"꽃의 만개 · 광역과 보급",S:"천공의 심판 · 정밀과 보스"}[saveOwner]}</strong><small>영구 스킬만 공주별 특화 · 전투 중 강화 카드는 공통</small></div>${growthGuideHTML()}</div><div class="y57-shop-list"><div class="growth-tabs" role="group" aria-label="성장 계열">${Object.entries(GROWTH_GROUPS).map(([k,n])=>growthTabHTML(progress,k,n)).join('')}</div><div class="growth-branch">${nodes.filter(n=>n.group===growthTab).map(growthCard).join('')}</div><p class="dim growth-note">강화는 다음 출격부터 적용 · 최종 사망 정산 전까지 임시 반영 · 불멸의 날개: 사망 후 이어하기 해금</p></div><button class="y57-shop-back" onclick="menu()">돌아가기</button></div>`);refresh()}
function buy(k){if(mode!=='shop'||!canAccessSave()){showSaveStatus();return false}const q=growthStatus(k);if(!q||!q.canBuy)return false;save.coins-=q.cost;save[k]=q.lv+1;saveDirty=true;persist('profile');showSaveStatus();sound('power');shop();return true}
function pause(){if(mode==='play'){sceneReset();mode='pause';modal(`<div class="eyebrow">FLIGHT PAUSED</div>${uiIcon('shield','modal-emblem')}<h2>일시정지</h2><button class="primary" onclick="resume()">계속하기</button>${hitboxPauseHTML()}<button onclick="showControlSettings('pause')">조작 설정</button><button onclick="toggleSfx();pauseView()">효과음 ${sfxOn?'ON':'OFF'}</button><button onclick="toggleMusic();pauseView()">BGM ${musicOn?'ON':'OFF'}</button><button class="danger-action" onclick="abandon()">${practiceRun?"연습 종료 (정산 없음)":"출격 포기 (정산 없음)"}</button>${practiceRun?'<button onclick="retryPractice()">같은 보스 다시 연습</button>':''}${boss?bossGuideHTML(!!boss.secret):''}`)}else if(mode==='pause')resume()}function pauseView(){mode='play';pause()}function resume(){if(mode!=='pause'||document.hidden)return;if(saveIssue==='conflict'){showSaveStatus();return}keys.clear();pointer=null;acc=0;prev=performance.now();mode='play';hide()}function abandon(){if(mode!=='pause')return;if(!practiceRun&&!DEV_MODE&&!confirm('출격을 포기하면 이번 점수와 코인이 정산·저장되지 않습니다. 포기할까요?'))return;settle();if(practiceRun){practiceSetup(true);return}menu()}
function toggleSfx(){sfxOn=!sfxOn;try{window.BQStorage.setItem('bq_sfx_enabled',sfxOn?'on':'off')}catch{}if(!sfxOn)stopSfx();audio();syncSfxGain();$('sfx').textContent='효과음 '+(sfxOn?'ON':'OFF');bgmTick()}function toggleMusic(){musicOn=!musicOn;bgmPersist();bgmFailed='';bgmNotice='';if(musicOn){audio();bgmTick()}else bgmStop(true);$('music').textContent='BGM '+(musicOn?'ON':'OFF')}
function label(x,y,t,c='#fff',life=.8,size=15){if(labels.length<80)labels.push({x,y,t,c,life,max:life,size})}function burst(x,y,c,n=14){for(let i=0;i<n&&fx.length<650;i++){let a=rand(0,TAU),v=rand(30,230);fx.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:rand(.18,.65),c,r:rand(1,4)})}}
const VFX_ART=new Image();VFX_ART.src='assets/atlases/vfx_art.webp';
let combatVfx=[];
const VFX_LIMIT=96;
function effectArt(kind,x,y,size,duration,delay=0,priority=1){
 if(combatVfx.length>=VFX_LIMIT){const i=combatVfx.findIndex(v=>v.priority<priority);if(i<0)return false;combatVfx.splice(i,1)}
 combatVfx.push({kind,x,y,size,duration,at:worldT+delay,priority});return true;
}
function impactArt(target,x,y,damage){
 if(damage<=0||worldT-(target.lastImpactArt??-999)<.075)return;
 target.lastImpactArt=worldT;
 effectArt(0,x,y,target.mid||target===boss?38:23,.13,0,0);sound('hit');
}
function deathArt(x,y,size,rank){
 effectArt(1,x,y,size,rank===0?.36:.65,0,rank+1);
 if(rank>0){const count=rank===1?3:rank===2?6:9;for(let i=0;i<count;i++){const a=i*2.399963;const r=size*(.17+.035*i);effectArt(1,x+Math.cos(a)*r,y+Math.sin(a)*r,size*(.38+i*.035),.44+i*.035,.10+i*.105,rank+1)}effectArt(2,x,y,size*1.32,.8,.12,rank+1)}
}
function royalBossFinishArt(x,y,secret){
 const size=secret?330:270,priority=secret?5:4;
 effectArt(2,x,y,size*1.25,.68,.42,priority);
 effectArt(1,x,y,size*.88,.65,.78,priority);
 effectArt(2,x,y,size*1.45,.76,1.02,priority);
}
// Y51: bounded player feedback, no combat RNG or persistent state.
let playerFeedback={shot:-Infinity,graze:-Infinity,gx:0,gy:0,pickup:-Infinity,pickKind:'',revive:-Infinity};
function resetPlayerFeedback(){resetRoyalProcArt();playerFeedback={shot:-Infinity,graze:-Infinity,gx:0,gy:0,pickup:-Infinity,pickKind:'',revive:-Infinity}}
function playerFeedbackGraze(b){if(worldT-playerFeedback.graze<.09)return;const dx=b.x-p.x,dy=b.y-p.y,l=Math.hypot(dx,dy)||1;playerFeedback.graze=worldT;playerFeedback.gx=dx/l;playerFeedback.gy=dy/l}
function playerFeedbackPickup(kind){playerFeedback.pickup=worldT;playerFeedback.pickKind=kind}
const feedbackReduced=window.matchMedia?.('(prefers-reduced-motion: reduce)');
// Y54: actual proc feedback, bounded visual-only history, original VFX atlas.
let royalProcMarks=[],royalProcLast=new WeakMap();
const ROYAL_PROC_LIMIT=12;
function resetRoyalProcArt(){royalProcMarks=[];royalProcLast=new WeakMap()}
function royalProcArt(kind,x,y,target){
 if(feedbackReduced?.matches)return;
 if(target){const last=royalProcLast.get(target)??-Infinity;if(worldT-last<.16)return;royalProcLast.set(target,worldT)}
 if(royalProcMarks.length>=ROYAL_PROC_LIMIT)royalProcMarks.shift();
 royalProcMarks.push({kind,x,y,at:worldT});
}
function drawRoyalProcArt(){
 if(mode!=='play'||feedbackReduced?.matches||!VFX_ART.complete||!VFX_ART.naturalWidth)return;
 ctx.save();
 for(const m of royalProcMarks){const u=(worldT-m.at)/.26;if(u<0||u>=1)continue;
  const k=m.kind==='M'?2:m.kind==='S'?3:1;
  const size=(m.kind==='W'?31:m.kind==='S'?26:33)*(1+u*.45);
  ctx.globalAlpha=(1-u)**1.5*(m.kind==='S'?.38:.52);
  ctx.drawImage(VFX_ART,(k%2)*256,Math.floor(k/2)*256,256,256,m.x-size/2,m.y-size/2,size,size);
 }
 ctx.restore();
}
function drawPlayerFeedback(){
 if(!p||p.hp<=0||mode!=='play'||feedbackReduced?.matches||!VFX_ART.complete||!VFX_ART.naturalWidth)return;
 const q=playerFeedback;
 const stamp=(kind,x,y,size,alpha)=>{if(alpha<=0)return;ctx.globalAlpha=alpha;ctx.drawImage(VFX_ART,(kind%2)*256,Math.floor(kind/2)*256,256,256,x-size/2,y-size/2,size,size)};
 ctx.save();ctx.translate(p.x,p.y);
 let u=(worldT-q.shot)/.075;
 if(u>=0&&u<1){const a=(1-u)**2*.46;
  if(activeType==='M'){stamp(2,0,-27,36,a);if(p.specialT>0)stamp(2,0,-34,44,a*.65)}
  else if(activeType==='W'){stamp(1,-12,-26,24,a*.76);stamp(1,12,-26,24,a*.76);if(p.specialT>0)stamp(1,0,-32,32,a*.55)}
  else{stamp(0,0,-32,26,a);if(p.specialT>0)stamp(3,0,-32,35,a*.65)}
 }
 u=(worldT-q.graze)/.22;
 if(u>=0&&u<1)stamp(0,q.gx*(13+u*13),q.gy*(13+u*13),19+u*8,(1-u)*.72);
 u=(worldT-q.pickup)/.38;
 if(u>=0&&u<1)stamp(q.pickKind==='shield'||q.pickKind==='slow'?3:2,0,0,54+u*48,(1-u)*.32);
 u=(worldT-q.revive)/.65;
 if(u>=0&&u<1)stamp(3,0,0,65+u*92,(1-u)*.48);
 ctx.restore();
}
function playerInvAlpha(){return p.inv>0?(feedbackReduced?.matches ? .78 : .76+.16*Math.sin(worldT*TAU*2)**2):1}
function drawCombatVfx(){
 if(!VFX_ART.complete||!VFX_ART.naturalWidth)return;
 ctx.save();
 for(const v of combatVfx){const u=(worldT-v.at)/v.duration;if(u<0||u>=1)continue;
  const fade=Math.min(1,u*13)*(1-u)**.85;
  const size=v.size*(v.kind===0?.65+u*.65:.48+u*.75);
  ctx.globalAlpha=fade*(v.kind===0?.75:v.kind===1?.82:.48);
  ctx.drawImage(VFX_ART,(v.kind%2)*256,Math.floor(v.kind/2)*256,256,256,v.x-size/2,v.y-size/2,size,size);
 }
 ctx.restore();
}
function drawSkillAura(){
 if(!p||mode!=='play'||!VFX_ART.complete||!VFX_ART.naturalWidth)return;
 const render=(kind,size,alpha,speed)=>{ctx.save();ctx.translate(p.x,p.y);ctx.rotate(worldT*speed);ctx.globalAlpha=alpha;ctx.drawImage(VFX_ART,(kind%2)*256,Math.floor(kind/2)*256,256,256,-size/2,-size/2,size,size);ctx.restore()};
 const reduced=!!feedbackReduced?.matches;
 if(slowT>0)render(3,PLAYER_SIZE*1.65,.31,reduced?0:-.7);
 if(p.specialT>0)render(({M:2,W:1,S:0})[activeType]??2,PLAYER_SIZE*1.45,.38,reduced?0:1.0);
}

function addScore(v){score+=Math.floor(v*(1+Math.min(4,combo*.025)))}function drop(x,y,type){if(items.length<220){items.push({x,y,type,vy:rand(40,85),age:0});if(combatStats)combatStats.drops[type]=(combatStats.drops[type]||0)+1}}
function killEnemy(e){if(e.dead||e.withdraw)return;e.dead=true;if(combatStats)combatStats.killed++;combo++;comboT=3;maxCombo=Math.max(maxCombo,combo);addScore(e.mid?3000:150);burst(e.x,e.y,e.mid?'#ffe196':'#91f7d1',e.mid?55:15);deathArt(e.x,e.y,e.r*(e.mid?3.4:2.9),e.mid?1:0);sound(e.mid?'midkill':'kill');for(let i=0;i<(e.mid?8:1);i++)drop(e.x+rand(-24,24),e.y+rand(-10,10),'coin');if(e.mid){speakScene('bosskill');bossEvent("midKill");clearBullets(true);drop(e.x-25,e.y,'power');drop(e.x+25,e.y,'bomb');drop(e.x,e.y+20,'heal');}else if(combatStats){const k=++combatStats.ordinaryKills;if(plan().powerKills.includes(k))drop(e.x,e.y,'power');if(k%19===0)drop(e.x,e.y,'slow');if(k%29===0)drop(e.x,e.y,'shield');}else if(Math.random()<.23)drop(e.x,e.y,Math.random()<.78?'power':Math.random()<.5?'slow':'shield');}
function clearBullets(reward=false,charge=true){if(reward){addScore(bullets.length*8);if(charge)chargeOD(bullets.length*SKILL.odCancel)}for(let i=0;i<bullets.length;i+=Math.max(1,Math.ceil(bullets.length/100)))burst(bullets[i].x,bullets[i].y,bullets[i].c,1);bullets.length=0;hazards.length=0}
const SKILL=Object.freeze({bombInv:2,bombBoss:.08,bombHeavy:.65,bombMid:.18,slowCost:50,slowDuration:3.5,slowScale:.55,slowRegen:3.5,slowPickup:25,odDuration:5,odDamage:1.65,odFire:.085,odPassive:.4,odCoin:.8,odGraze:1,odCancel:.04});
function chargeOD(v){if(!(p.specialT>0))p.special=clamp(p.special+v,0,100)}
function bomb(){
 if(mode!=='play'||p.bombs<=0||stageDelay>0)return;
 if(combatStats)combatStats.uses.bomb++;
 p.bombs--;p.inv=Math.max(p.inv,SKILL.bombInv+(p.royal?.bombInv||0));clearBullets(true,false);flash=.38;shake=8;effectArt(2,p.x,p.y,520,.70,0,4);effectArt(1,p.x,p.y,340,.52,.08,4);sound('bomb');speakScene('bomb');label(p.x,p.y-30,'BOMB!','#ffe59a',1,24);
 for(const e of enemies){if(e.dead||e.withdraw)continue;let dmg=e.maxHP*(e.mid?SKILL.bombMid:['armor','spinner','gunner','sentry'].includes(e.role)||e.type===2?(SKILL.bombHeavy+(p.royal?.bombHeavy||0)):1);e.hp-=dmg;if(e.mid&&dmg>0)bossMotionEvent(e,'hit');if(e.hp<=0)killEnemy(e)}
 if(boss)mainDamage(boss,boss.maxHP*(SKILL.bombBoss+(p.royal?.bombBoss||0)),true);
}
function slow(){
 if(mode!=='play'||stageDelay>0||slowT>0||p.slow<SKILL.slowCost)return;
 if(combatStats)combatStats.uses.slow++;
 p.slow-=SKILL.slowCost;slowT=SKILL.slowDuration+(p.slowBonus||0);effectArt(3,p.x,p.y,380,.85,0,4);sound('slow');speakScene('slow');label(p.x,p.y-55,'TIME SLOW','#9ddfff',1,17);
}
function special(){
 if(mode!=='play'||stageDelay>0||p.specialT>0||p.special<99.99)return;
 if(combatStats)combatStats.uses.special++;
 p.special=0;p.specialT=SKILL.odDuration+(p.driveBonus||0);effectArt(2,p.x,p.y,230,.55,0,4);sound('overdrive');speakScene('drive');label(p.x,p.y-29,'OVERDRIVE','#f6c4ff',1.2,19);
}
function spawnEnemy(type,x,y=-26,mid=false){const hp=(mid?260:type===2?32:type===1?15:9)*(1+stage*.25)*diffCfg.hp;enemies.push({x,y,base:x,type,mid,hp,maxHP:hp,r:(mid?29:type===2?17:12)*ENEMY_SCALE,t:0,fire:rand(.7,1.4),phase:rand(0,TAU),dead:false})}
function bullet(x,y,a,v,c='#ff75b7',r=4,curve=0){if(bullets.length>=4200){if(combatStats)combatStats.capDrops++;return;}if(combatStats)combatStats.bulletsFired++;bullets.push({x,y,a,v:v*difficulty,c,r:r*BULLET_SCALE,curve,g:false})}
function ring(x,y,n,v,offset,c,r=4,curve=0){n=Math.max(1,Math.round(n*diffCfg.density));for(let i=0;i<n;i++)bullet(x,y,offset+i*TAU/n,v,c,r,curve)}function fan(x,y,n,v,spread,c,offset=0){n=Math.max(1,Math.round(n*diffCfg.density));let a=Math.atan2(p.y-y,p.x-x)+offset;for(let i=0;i<n;i++)bullet(x,y,a+(i-(n-1)/2)*spread,v,c,4)}
function spawnBoss(){bossSpawned=true;clearBullets(false);if(combatStats){combatStats.bossStart=stageT;combatStats.bossEntry={elapsed,power:p.power,hp:p.hp,bombs:p.bombs,slow:p.slow,special:p.special,shield:p.shield};for(const e of enemies)if(!e.dead&&!e.withdraw){e.withdraw=true;combatStats.withdrawn++}enemies=[]}else for(const e of enemies)if(!e.dead)killEnemy(e);let hp=plan().bossHP*diffCfg.hp;boss={x:W/2,y:-75,hp,maxHP:hp,t:0,phase:0,fire:1.4,sub:3,angle:0,scripted:true,lock:BOSS_RULES.intro,clock:0,cursor:0,weak:false};bossEvent("phase",{phase:1});sound('warn');sceneCue('boss')}
function spawnSecret(){
 if(runDifficulty!=='hell'||stage!==4||secretState!=='pending'||boss)return false;
 secretState='active';resetRoyalProcArt();runReached=Math.max(runReached,6);bossSpawned=true;shots=[];enemies=[];clearBullets(false);
 const hp=SECRET_HP*diffCfg.hp;
 boss={x:W/2,y:-75,hp,maxHP:hp,t:0,phase:0,angle:0,scripted:true,secret:true,lock:3.2,clock:0,cursor:0,weak:false};
 p.inv=Math.max(p.inv,1.2);p.specialT=0;slowT=0;
 bossEvent('secretStart',{hp});bossEvent('secretPhase',{phase:1});sound('warn');sceneCue('secret');
 return true;
}
function finishBoss(){
 if(!boss)return;const wasSecret=!!boss.secret;runCleared=Math.max(runCleared,wasSecret?6:stage+1);runReached=Math.max(runReached,runCleared);
 if(combatStats){if(wasSecret)combatStats.secretEnd=stageT;else combatStats.bossEnd=stageT;}
 burst(boss.x,boss.y,'#ffe0a0',90);deathArt(boss.x,boss.y,wasSecret?300:240,wasSecret?3:2);royalBossFinishArt(boss.x,boss.y,wasSecret);sound('bosskill');clearBullets(true);boss=null;
 if(wasSecret){secretState='cleared';score+=35000;runCoins+=60;bossEvent('secretClear');}
 else{score+=5000*(stage+1);runCoins+=12+stage*6;if(!practiceRun&&stage===4&&runDifficulty==='hell'&&secretState==='none'){secretState='pending';bossEvent('secretPending');}}
 stageDelay=secretState==='pending'?3:2;flash=.28;
 labels=labels.filter(l=>Math.abs(l.x-W/2)>75||l.y<220||l.y>350);if(wasSecret||stage===4||!sceneOn||DEV_MODE)label(W/2,300,wasSecret?'TRUE BOSS CLEAR!':secretState==='pending'?'새로운 기척이 느껴진다…':'STAGE CLEAR!','#ffecaa',stageDelay,24);if(!practiceRun&&!wasSecret&&stage<4)sceneCue('clear');else if(secretState==='pending')speakScene('bosskill');
}
// Y61: run-local build journal and tactical guidance. No RNG, no account mutation.
let runCardHistory=[];
const CARD_ROLES=Object.freeze({power:'탄도',damage:'화력',bomb:'비상',heal:'생존',homing:'추적',magnet:'수집'});
function cardTactic(k){
 switch(k){
 case 'power':return '파워를 빠르게 확보 · 후속 아이템으로도 성장';
 case 'damage':return '사격 배율 누적 · 보스 약점 공략';
 case 'bomb':return '위험한 탄막 제거 · 보스 체력도 감소';
 case 'heal':return '피격 대비 · 보호막으로 한 번 더 생존';
 case 'homing':return '회피하며 적중 보조 · 발사 때 50% 확률';
 case 'magnet':return '멀리서 아이템 확보 · 직접 접근 부담 감소';
 default:return '';
 }
}
function buildJournal(){
 if(practiceRun)return '';
 const text=runCardHistory.length?runCardHistory.map((k,i)=>`<span class="y61-build-chip" title="${i+1}구역 후">${upgrades.find(u=>u[0]===k)?.[1]||''}</span>`).join(''):'<span class="dim">아직 선택한 카드 없음</span>';
 return `<div class="y61-build"><div class="y61-build-head">이번 출격 빌드 <b>${runCardHistory.length}/4</b></div><div class="y61-build-list">${text}</div></div>`;
}
function cardContext(){
 const tip={M:'나비 · 유도탄으로 회피 중 명중을 보조하고 화력으로 약점을 공략.',W:'꽃 · 광역과 집중 전환을 활용하고 부족한 생존 자원을 보완.',S:'천공 · 수직 정렬이 핵심. 회피 중에는 일반 사격과 유도탄 활용.'}[activeType];
 return `<div class="y61-card-context">${buildJournal()}<div class="y61-state">POWER ${p.power}/8 · 체력 ${p.hp}/${p.maxHP} · 폭탄 ${p.bombs}/${p.maxBombs} · 화력 ${p.damage.toFixed(2)}배</div><div class="y61-princess-tip">${tip}</div></div>`;
}
const upgrades=[['power','파워 증폭','파워 +2, 최대 8'],['damage','화력 강화','모든 사격 피해 +25%'],['bomb','폭탄 보급','폭탄 +2 (최대 용량까지)'],['heal','긴급 수리','체력 +2, 보호막 1회'],['homing','유도탄','추적 미사일 추가'],['magnet','아이템 자석','아이템 흡수 범위 증가']];
function upgradePreview(k,fallback){
 switch(k){
 case 'power':return `파워 ${p.power} → ${Math.min(8,p.power+2)} / 8`;
 case 'damage':return `사격 배율 ${p.damage.toFixed(2)} → ${(p.damage*1.25).toFixed(2)}배 (+25%)`;
 case 'bomb':return `폭탄 ${p.bombs} → ${Math.min(p.maxBombs,p.bombs+2)} / ${p.maxBombs}`;
 case 'heal':return `체력 ${p.hp} → ${Math.min(p.maxHP,p.hp+2)} / ${p.maxHP} · 보호막 ${p.shield?'유지':'획득'}`;
 case 'homing':return `추가 유도탄 ${p.homing} → ${Math.min(3,p.homing+1)}발 (발동 시)`;
 case 'magnet':return `일반 흡수 반경 ${Math.round(85+p.magnet*60)} → ${Math.round(145+p.magnet*60)} (+60)`;
 default:return fallback;
 }
}
function availableUpgrades(){return upgrades.filter(([k])=>k==='power'?p.power<8:k==='bomb'?p.bombs<p.maxBombs:k==='heal'?p.hp<p.maxHP||!p.shield:k==='homing'?p.homing<3:true)}
function choose(){mode='choose';sceneReset(false);let pool=availableUpgrades();let picks=[];if(p.hp<=1){let i=pool.findIndex(v=>v[0]==='heal');if(i>=0)picks.push(pool.splice(i,1)[0])}while(picks.length<3&&pool.length)picks.push(pool.splice(Math.floor(Math.random()*pool.length),1)[0]);if(sceneOn&&!DEV_MODE){cinemaModal(`<section class="cinema-wrap y57-clear">${cinemaArt('clear')}<header class="cinema-title"><div class="eyebrow">STAGE ${stage+1} · CLEAR</div><h2>전투 강화 선택</h2></header><div class="cinema-upgrades">${cardContext()}${picks.map(([k,n,d],i)=>upgradeCard(k,n,upgradePreview(k,d),`applyUpgrade('${k}')`,i+1)).join('')}</div><div class="cinema-spacer"></div>${cinemaDialogue('clear')}</section>`);return}modal(`<div class="eyebrow">STAGE ${stage+1} CLEAR</div><h2>전투 강화 선택</h2>${sceneBrief('clear')}<p>다음 스테이지로 계승됩니다.</p>${cardContext()}${picks.map(([k,n,d],i)=>upgradeCard(k,n,upgradePreview(k,d),`applyUpgrade('${k}')`,i+1)).join('')}<p class="dim">1 · 2 · 3 또는 카드 선택</p>`)}function applyUpgrade(k){if(mode!=='choose')return;if(upgrades.some(u=>u[0]===k))runCardHistory.push(k);if(k==='power')p.power=Math.min(8,p.power+2);if(k==='damage')p.damage*=1.25;if(k==='bomb')p.bombs=Math.min(p.maxBombs,p.bombs+2);if(k==='heal'){p.hp=Math.min(p.maxHP,p.hp+2);p.shield=1}if(k==='homing')p.homing++;if(k==='magnet')p.magnet++;sound('power');beginStage(stage+1)}
// Y59: transient debrief and tactical advice; no save fields or RNG.
let lastLifeHit=null;
const BOSS_ADVICE=[
 '원형·꽃잎 탄막의 벌어진 틈을 보고 작게 이동하세요. 조준탄은 한 방향으로 유도한 뒤 빈 공간으로 이동하세요.',
 '교대 부채꼴과 곡선탄의 진행 방향을 함께 확인하세요. 빔 예고선이 나타나면 먼저 벗어나세요.',
 '회전탄과 통로 탄막이 겹칩니다. 화면 중앙에 고집하지 말고, 이동하는 빈 통로를 먼저 확보하세요.',
 '연속 조준탄은 현재 위치를 향해 날아옵니다. 짧게 이동하고 빔 예고선 밖에서 다시 조준하세요.',
 '꽃잎·이중 회전·통로 탄막이 겹칩니다. 빈 공간을 확보한 뒤 약점에 화력을 집중하세요.'
];
const PRINCESS_ADVICE={M:'나비 · 유도 특화 해금 후 회피 중에도 적중을 노리고, 약점이 열리면 집중 사격하세요.',W:'꽃 · 편대는 광역, 보스는 집중 사격. 안전할 때 보스와 세로로 정렬하세요.',S:'천공 · 보스의 수직선에서 집중 사격. 크게 벗어나 회피할 때는 집중을 풀고 다시 정렬하세요.'};
function bossGuideHTML(secret=false){
 const table=secret?SECRET_ATTACKS:MAIN_BY_STAGE[stage];if(!table)return '';
 const hint=secret?'4페이즈 결전. 이동하는 통로와 빔 예고를 우선 확인하고, 안전할 때 약점에 집중하세요.':BOSS_ADVICE[stage];
 const rows=table.map((a,i)=>{const names=[...new Set(difficultyActions(a,i,secret).map(v=>v[1]))].map(id=>id==='beam'?'예고 빔':PATTERNS1[id]?.name||id);return `<div class="y59-phase"><b>P${i+1}</b><span>${names.join(' · ')}</span></div>`}).join('');
 return `<details class="y59-guide"><summary>보스 공략 기록 <span>${table.length}페이즈 · 약점 ${BOSS_RULES.weak.toFixed(2)}배</span></summary><div class="y59-detail"><p>${hint}</p>${rows}<p>공격 주기 ${BOSS_RULES.cycle.toFixed(1)}초 중 ${BOSS_RULES.openAt.toFixed(1)}초부터 약점 노출 · 방어 ${BOSS_RULES.armor.toFixed(2)}배 → 약점 ${BOSS_RULES.weak.toFixed(2)}배 (사격 기준). 슬로우 사용 시 적 시간도 감속됩니다.</p><p class="y59-tip">${PRINCESS_ADVICE[activeType]}</p></div></details>`;
}
function recordLifeHit(kind){
 const mid=enemies.find(e=>e.mid&&!e.dead&&!e.withdraw);
 lastLifeHit={kind,stage,at:practiceRun?elapsed:stageT,phase:boss?boss.phase+1:null,secret:!!boss?.secret,mid:!!mid,bossHP:boss?Math.max(0,100*boss.hp/boss.maxHP):null,hp:p.hp-1,bombs:p.bombs,slow:p.slow,special:p.special,power:p.power,precise:isPrecise()};
}
function deathReviewHTML(){
 const q=lastLifeHit;if(!q||q.hp>0||!p||p.hp>0)return '';
 const cause={bullet:'적 탄막',beam:'활성화된 빔',body:'적 기체 접촉',unknown:'원인 미기록'}[q.kind]||'원인 미기록';
 const where=q.secret?'진 최종 보스':q.phase?stages[q.stage].boss:q.mid?'중간 보스 전투':'일반 전투';
 const advice={bullet:'기체 중심 피격점을 보고 작은 이동으로 틈을 통과하세요. 막히기 전에 슬로우 또는 폭탄을 고려하세요.',beam:'빔은 예고 후 발동합니다. 예고선을 벗어나고 다음 빔의 위치까지 확인하세요.',body:'적 기체와 거리를 유지하세요. 빠르게 접근하는 편대를 먼저 확인하세요.',unknown:'피격점과 주변 적 탄막을 확인하세요.'}[q.kind];
 return `<details class="y59-guide y59-review"><summary>마지막 피격 <span>${cause}</span></summary><div class="y59-detail"><div class="y59-phase"><b>구간</b><span>STAGE ${q.stage+1} · ${where}${q.phase?' / P'+q.phase:''} · ${q.at.toFixed(1)}초</span></div>${q.bossHP===null?'':`<div class="y59-phase"><b>보스 HP</b><span>${q.bossHP.toFixed(1)}%</span></div>`}<div class="y59-phase"><b>피격 직전</b><span>POWER ${q.power} · ${q.precise?'집중':'일반'} 사격</span></div><div class="y59-phase"><b>스킬 잔량</b><span>폭탄 ${q.bombs} · 슬로우 ${Math.floor(q.slow)}% · 특수 ${Math.floor(q.special)}%</span></div><p>${advice}</p><p class="y59-tip">${PRINCESS_ADVICE[activeType]}</p><small>실제 마지막 체력 손실 기록 · 탄막의 발사 패턴은 추정하지 않습니다.</small></div></details>`;
}
document.addEventListener('toggle',e=>{const el=e.target;if(el.matches?.('.y59-guide[open]')&&!matchMedia('(orientation:landscape) and (max-height:520px)').matches)el.scrollIntoView({block:'nearest',inline:'nearest'})},true);
function hurt(kind="unknown"){if(p.inv>0)return;if(combatStats)combatStats.hits++;if(p.shield){effectArt(3,p.x,p.y,105,.42,0,3);if(combatStats)combatStats.shieldHits++;p.shield=0;p.inv=1+(p.royal?.shieldInv||0);clearBullets(false);sound('hurt');label(p.x,p.y-20,'SHIELD','#a9f7ff');return}recordLifeHit(kind);p.hp--;if(combatStats)combatStats.hpLoss++;p.inv=2.1+(p.royal?.hitInv||0);p.power=Math.max(1,p.power-1);if(combatStats)combatStats.powerHistory.push({at:+stageT.toFixed(2),power:p.power,reason:"hit"});combo=0;clearBullets(false);shake=6;flash=.15;effectArt(1,p.x,p.y,100,.45,0,3);burst(p.x,p.y,'#ffb4ad',30);sound('hurt');if(p.hp<=0)end(false);else speakScene('hit')}
function collect(it){const before=it.type==='power'?p.power:it.type==='bomb'?p.bombs:it.type==='heal'?p.hp:it.type==='slow'?p.slow:it.type==='shield'?p.shield:null;if(combatStats)combatStats.items[it.type]=(combatStats.items[it.type]||0)+1;if(it.type==='coin'){runCoins++;addScore(70);chargeOD(SKILL.odCoin);sound('coin')}if(it.type==='power'){const capped=p.power>=8;p.power=Math.min(8,p.power+1);if(combatStats){if(capped)combatStats.capPower++;combatStats.powerHistory.push({at:+stageT.toFixed(2),power:p.power,reason:capped?'cap':'pickup'});}addScore(200);sound('power');if(!capped)speakScene(p.power===8?'maxPower':'power');label(p.x,p.y-20,capped?'MAX POWER':'POWER UP','#ffe08c')}if(it.type==='bomb'){p.bombs=Math.min(p.maxBombs,p.bombs+1);sound('power')}if(it.type==='heal'){royalHealPickup();sound('power')}if(it.type==='slow'){p.slow=Math.min(100,p.slow+SKILL.slowPickup);sound('power')}if(it.type==='shield'){p.shield=1;sound('power')}if(['bomb','heal','slow','shield'].includes(it.type))speakScene('item');const after=it.type==='power'?p.power:it.type==='bomb'?p.bombs:it.type==='heal'?p.hp:it.type==='slow'?p.slow:it.type==='shield'?p.shield:null;if(before!==null&&after>before)playerFeedbackPickup(it.type)}
// Y30: final approach support, normal only; crossing checkpoints is one-shot per stage.
function normalFinalSupport(){
 if(runDifficulty!=='normal'||stage!==4||bossSpawned||stageDelay>0||!combatStats)return;
 for(const at of [165,185]){
  if(stageT<at||combatStats.finalSupport?.includes(at))continue;
  (combatStats.finalSupport||(combatStats.finalSupport=[])).push(at);
  let given=[];
  if(p.bombs===0){p.bombs=1;given.push('폭탄 +1')}
  if(!p.shield){p.shield=1;given.push('보호막')}
  if(given.length){sound('power');label(W/2,310,'최종 지원 · '+given.join(' / '),'#b8f7e8',1.6,16);}
 }
}
function compactAlive(a,keep){let w=0;for(let r=0;r<a.length;r++){const v=a[r];if(keep(v))a[w++]=v}a.length=w;return a}
function update(dt){elapsed+=dt;worldT+=dt;if(combatVfx.length)compactAlive(combatVfx,v=>worldT<v.at+v.duration);tickBackdrop(dt);music(dt);let precise=isPrecise(),vx=(actionHeld('right')?1:0)-(actionHeld('left')?1:0),vy=(actionHeld('down')?1:0)-(actionHeld('up')?1:0);if(vx||vy){let l=Math.hypot(vx,vy),v=(precise||padPrecision())?155:330;p.x+=vx/l*v*dt;p.y+=vy/l*v*dt}else if(!pointer){const [px,py]=padMovement(),v=(precise||padPrecision())?155:330;p.x+=px*v*dt;p.y+=py*v*dt}p.x=clamp(p.x,12,W-12);p.y=clamp(p.y,70,H-20);let dx=(p.x-(lastPoseX??p.x))/dt/330,dy=(p.y-(lastPoseY??p.y))/dt/330;lastPoseX=p.x;lastPoseY=p.y;poseVX+=(Math.max(-1,Math.min(1,dx))-poseVX)*Math.min(1,dt*20);poseVY+=(Math.max(-1,Math.min(1,dy))-poseVY)*Math.min(1,dt*20);poseTime+=dt;p.inv=Math.max(0,p.inv-dt);p.specialT=Math.max(0,(p.specialT||0)-dt);slowT=Math.max(0,slowT-dt);p.slow=Math.min(100,p.slow+dt*(slowT>0?0:SKILL.slowRegen+(p.royal?.slowRegen||0)));chargeOD(dt*SKILL.odPassive);comboT-=dt;if(comboT<=0)combo=0;shake=Math.max(0,shake-dt*32);flash=Math.max(0,flash-dt*2);let ed=dt*(slowT>0?SKILL.slowScale-(p.royal?.slowScale||0):1);stageT+=ed;normalFinalSupport();
if(devPattern&&DEV_MODE){let q=devPattern;q.t+=ed;q.fire-=ed;if(q.fire<=0){q.volley++;pattern1(q.id,{x:W/2,y:145,t:q.t,volley:q.volley});q.fire=q.id==='lane'?1.25:.8;}}
if(stageDelay>0){stageDelay-=dt;if(stageDelay<=0){if(practiceRun){end(true);return}if(stage===stages.length-1){if(secretState==='pending')spawnSecret();else end(true)}else choose();return}}
if(!bossSpawned){const q=plan();while(waveCursor<q.waves.length&&stageT>=q.waves[waveCursor][0]){const w=q.waves[waveCursor++];waveSpawn1(w);if(w[1]==='mid')label(W/2,280,'MID BOSS','#ffdb98',1.5,22)}if(stageT>=q.bossAt){spawnBoss();if(mode!=='play')return}}
p.fire-=dt;p.shotSound-=dt;if(p.fire<=0){p.fire=p.specialT>0?SKILL.odFire:.105;playerFeedback.shot=worldT;let n=shotCount(p.power,activeType);for(let i=0;i<n&&shots.length<500;i++){let a=shotAngle(i,n,precise,activeType,p.power);shots.push({x:p.x+(i-(n-1)/2)*3.5,y:p.y-14,vx:Math.sin(a)*650,vy:-Math.cos(a)*650,dmg:(precise?5.5:4.6)*TYPES[activeType].damage*shotWeight(p.power,activeType,i)*p.damage*(p.specialT>0?SKILL.odDamage*(1+(p.royal?.type==='S'&&precise?p.royal.drive*.04:0)):1),homing:false})}royalExtraShots(precise);if(p.homing&&Math.random()<.5)for(let j=0;j<Math.min(3,p.homing);j++)shots.push({x:p.x,y:p.y-8,vx:rand(-80,80),vy:-440,dmg:8*p.damage,homing:true});if(p.shotSound<=0){sound('shot');p.shotSound=p.specialT>0?.085:.105}}
for(const e of enemies){if(e.dead)continue;e.t+=ed;if(e.role){moveFire1(e,ed);if(e.withdraw){combatStats.withdrawn++;continue}}else{if(e.mid){e.y=Math.min(155,e.y+ed*88);e.x=e.base+Math.sin(e.t*.85)*75}else{e.y+=ed*(e.type===2?68:e.type===1?96:115);e.x=e.base+Math.sin(e.t*1.8+e.phase)*(e.type===0?25:45)}e.fire-=ed;if(e.fire<=0&&e.y>15&&e.y<H-190){if(e.mid){ring(e.x,e.y,20,116,e.t,'#f9a3f3',4,.16);fan(e.x,e.y,5,170,.15,'#ff9d70');e.fire=.75}else if(e.type===2){ring(e.x,e.y,10,105,e.t,'#c98bff');e.fire=2}else{fan(e.x,e.y,e.type===1?3:1,155,.16,'#ff9db1');e.fire=2.1}}}if(d2(e,p)<(e.r+PLAYER_HIT)**2)hurt("body");if(mode!=='play')return;}
if(boss&&boss.scripted){updateBoss1(boss,ed)}else if(boss){let b=boss;b.t+=ed;b.y=Math.min(166,b.y+ed*88);b.x=W/2+Math.sin(b.t*.7)*83;let phase=b.hp<=b.maxHP*.33?2:b.hp<=b.maxHP*.67?1:0;if(phase!==b.phase){b.phase=phase;b.fire=.7;b.sub=1.5;clearBullets(true);p.inv=Math.max(p.inv,.8);label(W/2,235,'PHASE '+(phase+1),'#ffe49a',1.5,20);sound('warn')}b.fire-=ed;b.sub-=ed;b.angle+=ed*(phase===2?1.8:1.0);if(b.y>=65&&b.fire<=0){if(stage===0){b.volley=(b.volley||0)+1;if(phase===0){pattern1(b.volley%3===0?'petal':'ring',b,{count:26,speed:118});b.fire=.66}else if(phase===1){pattern1(b.volley%4===0?'double':'spiral',b,{count:b.volley%4===0?8:7});b.fire=b.volley%4===0?.42:.25}else{pattern1(b.volley%3===0?'lane':'petal',b,{count:30});pattern1('fan',b,{count:5});b.fire=.62}}else if(stage===1){if(phase===0){fan(b.x,b.y,9,150,.12,'#b9f6a1');b.fire=.55}else if(phase===1){ring(b.x,b.y,22,125,b.angle,'#b3f781',4,-.28);ring(b.x,b.y,12,100,-b.angle,'#e79bff',4,.20);b.fire=.65}else{fan(b.x-45,b.y,7,180,.15,'#ff9ee8');fan(b.x+45,b.y,7,155,.14,'#a8ffa3');b.fire=.36}}else{if(phase===0){ring(b.x,b.y,32,140,b.angle,'#8cdcff');b.fire=.56}else if(phase===1){for(let j=0,n=Math.max(1,Math.round(6*diffCfg.density));j<n;j++)bullet(b.x,b.y,b.angle+j*TAU/n,168,'#c6a7ff',4,.26);b.fire=.11}else{ring(b.x,b.y,36,145,b.angle,'#7bdfff');ring(b.x,b.y,16,205,-b.angle,'#ffd58c',3);b.fire=.52}}}if(b.y>=100&&b.sub<=0){if(runDifficulty==='hard'||runDifficulty==='hell'){fan(b.x,b.y,3+phase,140,.17,'#ffcb8d',.20);if(runDifficulty==='hell'&&phase>=1){ring(b.x,b.y,8,105,-b.angle,'#f4b5ff',3,-.12);let xx=clamp(p.x+(p.x<W/2?94:-94),25,W-25);hazards.push({x:xx,w:22,t:0,warn:1.45,active:.48})}}if(stage===0){pattern1('stream',b,{count:3+phase*2});b.sub=2.1}else{let x=clamp(p.x,32,W-32);hazards.push({x,w:stage===2?46:30,t:0,warn:1.2,active:.65});if(stage===2&&phase>=1)hazards.push({x:clamp(x+(x<W/2?120:-120),28,W-28),w:36,t:0,warn:1.2,active:.65});b.sub=stage===2?3.2:4.2}}}
for(const s of shots){if(s.dead)continue;if(s.homing){let target=boss||enemies.find(e=>!e.dead);if(target){let a=Math.atan2(target.y-s.y,target.x-s.x);s.vx+=(Math.cos(a)*500-s.vx)*dt*5;s.vy+=(Math.sin(a)*500-s.vy)*dt*5}}s.x+=s.vx*dt;s.y+=s.vy*dt;for(const e of enemies){if(!e.dead&&!e.withdraw&&d2(s,e)<(e.r+5)**2){let dmg=s.dmg*(e.role==="mid"?(e.weak?BOSS_RULES.midWeak:BOSS_RULES.midArmor):1);if(combatStats)combatStats.damage+=Math.min(e.hp,dmg);e.hp-=dmg;if(e.mid&&dmg>0)bossMotionEvent(e,'hit');s.dead=true;impactArt(e,s.x,s.y,dmg);if(e.hp<=0)killEnemy(e);royalSplash(e,dmg);break}}if(!s.dead&&boss&&d2(s,boss)<(53*BOSS_SCALE)**2){let dmg=mainDamage(boss,s.dmg*(1+(p.royal?.type==='S'?p.royal.spec*.03:0)));if(combatStats)combatStats.damage+=dmg;s.dead=true;if(dmg>0){addScore(2);impactArt(boss,s.x,s.y,dmg);if(p.royal?.type==='S'&&p.royal.spec)royalProcArt("S",s.x,s.y,boss)}if(Math.random()<.08)burst(s.x,s.y,'#ffdfa0',1)}}if(boss?.scripted&&!boss.lock)bossPhaseAdvance(boss);if(boss&&boss.hp<=0)finishBoss();
compactAlive(shots,s=>!s.dead&&s.y>-30&&s.y<H+30&&s.x>-30&&s.x<W+30);if(combatStats){let alive=0,escaped=0;for(const e of enemies)if(!e.dead&&!e.withdraw){alive++;if(e.y>=H+60)escaped++}combatStats.escaped+=escaped;combatStats.peakEnemies=Math.max(combatStats.peakEnemies,alive);combatStats.peakBullets=Math.max(combatStats.peakBullets,bullets.length)}compactAlive(enemies,e=>!e.dead&&!e.withdraw&&e.y<H+60);
for(const b of bullets){b.a+=b.curve*ed;b.x+=Math.cos(b.a)*b.v*ed;b.y+=Math.sin(b.a)*b.v*ed;let dd=d2(b,p);if(!b.g&&dd<(b.r+20)**2&&dd>(b.r+PLAYER_HIT)**2){b.g=true;graze++;playerFeedbackGraze(b);addScore(22);chargeOD(SKILL.odGraze);if(graze%8===0)label(p.x,p.y-20,'GRAZE','#b8eaff',.5,11)}if(dd<(b.r+PLAYER_HIT)**2&&p.inv<=0){hurt("bullet");break}}if(mode!=='play')return;compactAlive(bullets,b=>b.x>-45&&b.x<W+45&&b.y>-45&&b.y<H+45);
for(const h of hazards){h.t+=ed;if(h.t>=h.warn&&h.t<h.warn+h.active&&Math.abs(p.x-h.x)<h.w/2+PLAYER_HIT){hurt("beam");break}}if(mode!=='play')return;compactAlive(hazards,h=>h.t<h.warn+h.active);
for(const it of items){it.age+=dt;let dd=d2(it,p),mag=(stage===0&&it.type==="power"?STAGE1_SUPPLY.powerMagnet:85)+p.magnet*60;if(dd<mag**2||stageDelay>0){let a=Math.atan2(p.y-it.y,p.x-it.x);it.x+=Math.cos(a)*410*dt;it.y+=Math.sin(a)*410*dt}else it.y+=it.vy*dt;if(d2(it,p)<19**2){it.dead=true;collect(it)}}if(combatStats)for(const it of items)if(!it.dead&&it.y>=H+20)combatStats.missed[it.type]=(combatStats.missed[it.type]||0)+1;compactAlive(items,it=>!it.dead&&it.y<H+20);for(const f of fx){f.x+=f.vx*dt;f.y+=f.vy*dt;f.life-=dt}compactAlive(fx,f=>f.life>0);for(const l of labels){l.y-=dt*18;l.life-=dt}compactAlive(labels,l=>l.life>0);}
function poly(x,y,r,n,c,rot=0){ctx.beginPath();for(let j=0;j<n;j++){let a=rot+j*TAU/n;let xx=x+Math.cos(a)*r,yy=y+Math.sin(a)*r;j?ctx.lineTo(xx,yy):ctx.moveTo(xx,yy)}ctx.closePath();ctx.fillStyle=c;ctx.fill()}
function circle(x,y,r,c){ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fill()}
function text(x,y,t,c='#fff',size=13,align='left',weight=600){ctx.font=`${weight} ${size}px system-ui,sans-serif`;ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillStyle=c;ctx.fillText(t,x,y)}
function bar(x,y,w,h,v,c){ctx.fillStyle='#07101acc';ctx.fillRect(x,y,w,h);ctx.fillStyle=c;ctx.fillRect(x,y,w*clamp(v,0,1),h)}
function drawBackdrop(st,t){const zone=visualZone(),im=BG_IMAGES[zone];ctx.fillStyle=zone===5?'#160f30':st.bg;ctx.fillRect(0,0,W,H);if(im&&im.complete&&im.naturalWidth){const w=W*VIEW_ART.bg,h=im.naturalHeight*w/im.naturalWidth;
 const scroll=((bgTravel*VIEW_ART.bg%h)+h)%h;for(let y=scroll-h;y<H;y+=h)ctx.drawImage(im,(W-w)/2,y,w,h+0.5);}
 // Lightweight independent ambient layer; never collides or obscures enemy bullets.
 ctx.save();ctx.globalAlpha=.18;for(let i=0;i<15;i++){let x=(i*131+Math.sin(t*.36+i)*18+W)%W,y=(i*97+ambientTravel)%H;circle(x,y,1+(i%3)*.35,st.accent)}
 const z=visualZone(),colors=['#b7e8b0','#a8e8ba','#93deff','#ffb36a','#fff0b4','#d1acff'];
 ctx.globalAlpha=runDifficulty==='hell' ? .28 : .19;
 for(let i=0;i<12;i++){let x=(i*181+Math.sin(t*.7+i)*22+W)%W,y=(i*139+nearTravel)%H;ctx.strokeStyle=colors[z];ctx.lineWidth=1+(i%3)*.35;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-2,y-(z===3?23:14)*diffCfg.scroll);ctx.stroke();}
 ctx.restore();}
const ENEMY_ATLAS=new Image();ENEMY_ATLAS.src='assets/atlases/enemy_atlas.webp';
const ENEMY_ART={"scout":[0,0,3.25],"cross":[1,0,3.35],"gunner":[2,0,3.05],"armor":[3,0,3.0],"spinner":[0,1,3.35],"dart":[1,1,3.35],"sentry":[2,1,3.15]};
const ENEMY_MOTION=new Image();ENEMY_MOTION.src="assets/atlases/enemy_motion.webp";
const ENEMY_MOTION_CFG={scout:[0,9],cross:[1,4.8],gunner:[2,3.6],armor:[3,2.8],spinner:[4,3.8],dart:[5,11],sentry:[6,3.4]};
function enemyMotionFrame(e){const m=ENEMY_MOTION_CFG[e.role];return m?Math.floor((Math.max(0,e.t)*m[1]+(e.ordinal||0)*.137)*10)%10:0;}
const MID_ART=new Image();MID_ART.src="assets/atlases/mid_art.webp";
const MID_ART_CFG=[[0,0,3.3,474,"황금사슴벌레"],[1,0,3.35,474,"맹독전갈"],[2,0,3.65,339,"수정나방"],[0,1,3.4,474,"용암갑충"],[1,1,3.45,474,"성광매미"]];
function midArtReady(){return MID_ART.complete&&MID_ART.naturalWidth===1536&&MID_ART.naturalHeight===1024;}
const MID_MOTION=new Image();MID_MOTION.src='assets/atlases/mid_motion.webp';
const MID_MOTION_RATE=[2.5,2.3,3.1,2.4,3.6];
function midMotionReady(){return MID_MOTION.complete&&MID_MOTION.naturalWidth===2304&&MID_MOTION.naturalHeight===960}
function midMotionFrame(e){return Math.floor(e.t*MID_MOTION_RATE[stage]*12)%12;}
function drawMidArt(e){
 if(!e.mid||!midArtReady())return false;const a=MID_ART_CFG[stage];if(!a)return false;
 const size=e.r*a[2]*VIEW_ART.mid,pulse=Math.sin(e.t*5.4),rock=Math.sin(e.t*3.1);
 ctx.save();poseBossSprite(e,.8);ctx.rotate(rock*(stage===1?.085:.052));const beat=e.weak?0:Math.sin((e.clock||0)*TAU*1.5);ctx.scale(1+pulse*.036+beat*.015,1-pulse*.025);
 if(midMotionReady())ctx.drawImage(MID_MOTION,midMotionFrame(e)*192,stage*192,192,192,-size/2,-size/2,size,size);
 else ctx.drawImage(MID_ART,a[0]*512,a[1]*512,512,512,-size/2,-size/2,size,size);
 ctx.restore();bossMuzzleArt(e,size);
 if(e.weak){ctx.save();ctx.strokeStyle='#fff2a4';ctx.lineWidth=2;ctx.globalAlpha=.72+.28*Math.sin(e.t*9);ctx.beginPath();ctx.arc(0,0,e.r*.44,0,TAU);ctx.stroke();ctx.restore();}return true;}
function drawEnemyArt(e,x=0,y=0){const a=ENEMY_ART[e.role];if(!a)return false;const size=e.r*a[2]*VIEW_ART.enemy,m=ENEMY_MOTION_CFG[e.role];if(m&&ENEMY_MOTION.complete&&ENEMY_MOTION.naturalWidth===1600&&ENEMY_MOTION.naturalHeight===1120){ctx.drawImage(ENEMY_MOTION,enemyMotionFrame(e)*160,m[0]*160,160,160,x-size/2,y-size/2,size,size);return true;}if(!ENEMY_ATLAS.complete||!ENEMY_ATLAS.naturalWidth)return false;ctx.drawImage(ENEMY_ATLAS,a[0]*256,a[1]*256,256,256,x-size/2,y-size/2,size,size);return true;}

const MAIN_ART=new Image();MAIN_ART.src='assets/atlases/main_art.webp';
const MAIN_ART_RATE=[2.3,2.5,2.7,3.3,2.9];
const MAIN_ART_COLORS=['#91ffbb','#eab0ff','#a9dfff','#ffb26e','#f9e9a5'];
function mainArtReady(){return MAIN_ART.complete&&MAIN_ART.naturalWidth===2560&&MAIN_ART.naturalHeight===1600;}
function mainArtFrame(b){return Math.floor(b.t*MAIN_ART_RATE[stage]*(1+b.phase*.28)*8)%8;}

const SECRET_ART=new Image();
SECRET_ART.src='assets/atlases/secret_art.webp';
const SECRET_ART_RATE=2.8,SECRET_ART_SIZE=190;
function secretArtReady(){return SECRET_ART.complete&&SECRET_ART.naturalWidth===2304&&SECRET_ART.naturalHeight===768}
function secretArtFrame(b){return Math.floor(b.t*SECRET_ART_RATE*(1+b.phase*.26)*12)%12}
function drawSecretArt(b){
 if(!b.secret||!secretArtReady())return false;
 const phase=b.phase,pulse=.5+.5*Math.sin(b.t*4),size=SECRET_ART_SIZE*VIEW_ART.secret;
 const color=['#bb9aff','#c787ff','#ff92cf','#ff638c'][phase];
 ctx.save();
 // Quiet, slow breathing aura, kept beneath the sprite and enemy bullets.
 ctx.globalAlpha=.18+phase*.045+pulse*.05;
 ctx.strokeStyle=b.lock>0?'#a5d9ff':color;ctx.lineWidth=1.5+phase*.5;
 ctx.beginPath();ctx.ellipse(0,0,82+pulse*3,77+pulse*3,0,0,TAU);ctx.stroke();
 if(phase>=2){ctx.globalAlpha=.12+phase*.035;ctx.beginPath();ctx.ellipse(0,0,91,85,0,0,TAU);ctx.stroke();}
 ctx.globalAlpha=1;
 const f=secretArtFrame(b);
 ctx.save();poseBossSprite(b,1.15);ctx.rotate(Math.sin(b.t*2.3)*.036);const beat=b.lock>0||b.weak?0:Math.sin(b.clock*TAU*1.5);ctx.scale(1+Math.sin(b.t*5.2)*.052+beat*.018,1-Math.sin(b.t*5.2)*.028);ctx.drawImage(SECRET_ART,(f%6)*384,Math.floor(f/6)*384,384,384,-size/2,-size/2,size,size);ctx.restore();bossMuzzleArt(b,size);
 if(b.lock>0||b.weak){
  ctx.strokeStyle=b.weak?'#fff2a4':'#9edaff';ctx.globalAlpha=.82;ctx.lineWidth=b.weak?2.5:1.7;
  ctx.beginPath();ctx.arc(0,0,b.weak?23:31,0,TAU);ctx.stroke();
  if(b.weak){ctx.globalAlpha=.45+pulse*.15;ctx.lineWidth=1;ctx.beginPath();ctx.arc(0,0,29+pulse*3,0,TAU);ctx.stroke();}
 }else{
  ctx.globalAlpha=.35+phase*.13;ctx.strokeStyle=color;ctx.lineWidth=1.5+phase*.25;
  ctx.beginPath();ctx.arc(0,0,16+pulse*3,0,TAU);ctx.stroke();
 }
 ctx.restore();return true;
}

function drawMainArt(b){
 if(b.secret||!mainArtReady()||stage<0||stage>=5)return false;
 const size=166*VIEW_ART.main,c=MAIN_ART_COLORS[stage],pulse=.5+.5*Math.sin(b.t*7);
 ctx.save();
 // Effects are decorative; collision and emission origin remain (0,0).
 if(b.phase>0||b.lock>0){
  ctx.globalAlpha=(b.lock>0?.20:.08+b.phase*.06)+pulse*.06;
  ctx.strokeStyle=b.lock>0?'#a8dcff':c;ctx.lineWidth=2+b.phase;
  ctx.beginPath();ctx.ellipse(0,0,72+pulse*4,68+pulse*3,0,0,TAU);ctx.stroke();
 }
 ctx.globalAlpha=1;ctx.save();poseBossSprite(b,1);ctx.rotate(Math.sin(b.t*2.8)*.058);const beat=b.lock>0||b.weak?0:Math.sin(b.clock*TAU*1.5);ctx.scale(1+Math.sin(b.t*5.5)*.065+beat*.018,1-Math.sin(b.t*5.5)*.033);ctx.drawImage(MAIN_ART,mainArtFrame(b)*320,stage*320,320,320,-size/2,-size/2,size,size);ctx.restore();bossMuzzleArt(b,size);
 if(b.lock>0||b.weak){
  ctx.globalAlpha=.73+.25*pulse;ctx.strokeStyle=b.weak?'#fff2a4':'#91d6ff';ctx.lineWidth=b.weak?2.5:1.5;
  ctx.beginPath();ctx.arc(0,0,b.weak?23:31,0,TAU);ctx.stroke();
  if(b.weak){ctx.globalAlpha=.45+.2*pulse;ctx.lineWidth=1;ctx.beginPath();ctx.arc(0,0,28+pulse*4,0,TAU);ctx.stroke();}
 }else if(b.phase===2){ctx.globalAlpha=.5+.3*pulse;ctx.strokeStyle=c;ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(0,0,18+pulse*4,0,TAU);ctx.stroke();}
 ctx.restore();return true;
}

// YARU19: visual-only projectile sprites. Positions, damage and collision stay unchanged.
const SHOT_ART=new Image();SHOT_ART.src='assets/atlases/shot_art.webp';
const BULLET_ART=new Image();BULLET_ART.src='assets/atlases/bullet_art.webp';
const BULLET_PALETTE=Object.freeze({"#ff75b7":0,"#ff9db1":1,"#ffbc83":2,"#ff89c6":3,"#c98bff":4,"#9cd9ff":5,"#f9a3f3":6,"#c4adff":7,"#ffd58c":8,"#ffdf92":9,"#ff91cb":10,"#ff9d70":11,"#b9f6a1":12,"#b3f781":13,"#e79bff":14,"#ff9ee8":15,"#a8ffa3":16,"#8cdcff":17,"#c6a7ff":18,"#7bdfff":19,"#ffcb8d":20,"#f4b5ff":21});
function projectileArtReady(){return SHOT_ART.complete&&SHOT_ART.naturalWidth===2048&&BULLET_ART.complete&&BULLET_ART.naturalWidth===512;}
function shotArtFrame(s){return (Math.round(Math.atan2(s.vx,-s.vy)*32/TAU)+32)&31;}
function drawShotArt(s){if(!SHOT_ART.complete||SHOT_ART.naturalWidth!==2048)return false;const row=s.homing?3:'MWS'.indexOf(activeType);if(row<0)return false;ctx.drawImage(SHOT_ART,shotArtFrame(s)*64,row*64,64,64,s.x-VIEW_ART.shot/2,s.y-VIEW_ART.shot/2,VIEW_ART.shot,VIEW_ART.shot);return true;}
// YARU56: cache non-atlas fallback sprites, preserving painter order and world coordinates.
const fallbackBulletSprites=new Map();
function drawFallbackBullet(b){
 const r=(b.r+1.4)*VIEW_ART.bullet;
 if(!Number.isFinite(r)||r<=0||r>64)return false;
 const key=b.c+'|'+b.r;
 let sprite=fallbackBulletSprites.get(key);
 if(!sprite){
  if(fallbackBulletSprites.size>=96)return false;
  const half=Math.ceil(r)+2, size=half*2, scale=4;
  const canvas=document.createElement('canvas');canvas.width=canvas.height=size*scale;
  const g=canvas.getContext('2d');if(!g)return false;
  g.scale(scale,scale);
  const dot=(x,y,rad,color)=>{g.fillStyle=color;g.beginPath();g.arc(x,y,rad,0,TAU);g.fill()};
  dot(half,half,r,'#150b2b');dot(half,half,b.r*VIEW_ART.bullet,b.c);dot(half-.65,half-.65,b.r*.44*VIEW_ART.bullet,'#fff5fc');
  sprite={canvas,half,size};fallbackBulletSprites.set(key,sprite);
 }
 ctx.drawImage(sprite.canvas,b.x-sprite.half,b.y-sprite.half,sprite.size,sprite.size);return true;
}
function drawBulletArt(b){if(!BULLET_ART.complete||BULLET_ART.naturalWidth!==512)return false;const i=BULLET_PALETTE[b.c];if(i===undefined)return false;const r=(b.r+1.4)*VIEW_ART.bullet;ctx.drawImage(BULLET_ART,(i%8)*64,Math.floor(i/8)*64,64,64,b.x-r,b.y-r,r*2,r*2);return true;}

// YARU20: item and skill illustrations; visual only.
const ITEM_ART=new Image();ITEM_ART.src='assets/atlases/item_art.webp';
const ITEM_ART_INDEX=Object.freeze({coin:0,power:1,bomb:2,heal:3,slow:4,shield:5,skillZ:6,skillX:7,skillC:8});
function itemArtReady(){return ITEM_ART.complete&&ITEM_ART.naturalWidth===384&&ITEM_ART.naturalHeight===384;}
function drawItemIcon(k,x,y,size){const i=ITEM_ART_INDEX[k];if(!itemArtReady()||!Number.isInteger(i))return false;ctx.drawImage(ITEM_ART,(i%3)*128,Math.floor(i/3)*128,128,128,x-size/2,y-size/2,size,size);return true;}
function drawPickupArt(it){return drawItemIcon(it.type,it.x,it.y,(it.type==='coin'?20:28)*VIEW_ART.item);}

function draw(skipHud=false){let st=stages[stage]||stages[0],t=worldT;drawBackdrop(st,t);ctx.save();if(shake>0&&mode==='play')ctx.translate(rand(-shake,shake),rand(-shake,shake));
for(const h of hazards){if(h.t<h.warn){ctx.fillStyle=`rgba(255,90,125,${.09+.12*Math.abs(Math.sin(h.t*16))})`;ctx.fillRect(h.x-h.w/2,0,h.w,H);ctx.strokeStyle='#ff7296';ctx.setLineDash([8,8]);ctx.beginPath();ctx.moveTo(h.x,0);ctx.lineTo(h.x,H);ctx.stroke();ctx.setLineDash([]);text(h.x,230,'!', '#ffb2c6',25,'center',900)}else{ctx.fillStyle='#ff376b88';ctx.fillRect(h.x-h.w/2,0,h.w,H);ctx.fillStyle='#fff0fa';ctx.fillRect(h.x-4,0,8,H)}}
for(const it of items){if(drawPickupArt(it))continue;let c={coin:'#ffd45c',power:'#ff946b',bomb:'#f6b0ff',heal:'#7dffc1',slow:'#7cceff',shield:'#b8f6ff'}[it.type];poly(it.x,it.y,it.type==='coin'?9:13,4,c,Math.PI/4+Math.sin(it.age*3)*.18);if(it.type!=='coin')text(it.x,it.y,{power:'P',bomb:'B',heal:'+',slow:'S',shield:'D'}[it.type],'#172339',13,'center',900)}
for(const s of shots){if(drawShotArt(s))continue;ctx.strokeStyle=s.homing?'#d9c4ff':TYPES[activeType].color;ctx.lineWidth=s.homing?8:6;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(s.x,s.y);ctx.lineTo(s.x-s.vx*.029,s.y-s.vy*.029);ctx.stroke();circle(s.x,s.y,1.9,'#fff');ctx.lineCap='butt'}
for(const e of enemies){if(e.dead)continue;if(!e.mid&&drawEnemyArt(e,e.x,e.y))continue;let c=e.role?({scout:'#69c8ac',cross:'#89b9ed',gunner:'#ee92be',armor:'#e7b86f',spinner:'#b99cf2',dart:'#f2a084',sentry:'#80d8df',mid:'#fdc779'}[e.role]):e.mid?'#fdc779':e.type===2?'#b99cf2':e.type===1?'#89b9ed':'#69c8ac',r=e.r;ctx.save();ctx.translate(e.x,e.y);if(!drawMidArt(e)&&!drawEnemyArt(e)){ctx.fillStyle=c;ctx.globalAlpha=.55;ctx.beginPath();ctx.ellipse(-r*.8,0,r*.9,r*.47,Math.sin(e.t*22)*.3,0,TAU);ctx.ellipse(r*.8,0,r*.9,r*.47,-Math.sin(e.t*22)*.3,0,TAU);ctx.fill();ctx.globalAlpha=1;poly(0,0,r,e.mid?6:4,c,Math.PI/2);circle(0,0,r*.38,e.weak?'#fff2a4':'#203048');if(e.weak){ctx.strokeStyle='#fff0a4';ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,0,r*.55,0,TAU);ctx.stroke()}}ctx.restore()}
if(boss){let b=boss,c=b.secret?'#df9cff':['#f7c681','#b6ee9b','#9fc6ff','#ff9869','#f7dd9b'][stage];ctx.save();ctx.translate(b.x,b.y);ctx.scale(BOSS_SCALE,BOSS_SCALE);if(!drawSecretArt(b)&&!drawMainArt(b)){ctx.globalAlpha=.22;circle(0,0,77,c);ctx.globalAlpha=1;for(let j=0;j<(stage===1?8:6);j++){let a=j*TAU/(stage===1?8:6)+Math.sin(b.t*3)*.13;ctx.strokeStyle=c;ctx.lineWidth=8;ctx.beginPath();ctx.moveTo(Math.cos(a)*23,Math.sin(a)*23);ctx.lineTo(Math.cos(a+.16)*67,Math.sin(a+.16)*67);ctx.stroke();circle(Math.cos(a+.16)*67,Math.sin(a+.16)*67,7,'#eaf4ff')}poly(0,0,53,6,c,Math.PI/6);poly(0,0,39,6,'#29324a',Math.PI/6);circle(0,0,15,b.scripted?(b.weak?'#fff0a4':b.lock>0?'#91c5ed':'#a97b59'):b.phase===2?'#ff728c':'#e9f6ff');if(b.scripted){ctx.strokeStyle=b.weak?'#fff2a4':b.lock>0?'#91d6ff':'#d6a272';ctx.lineWidth=b.weak?3:1.5;ctx.beginPath();ctx.arc(0,0,b.weak?23:31,0,TAU);ctx.stroke()}}ctx.restore()}

for(const f of fx){ctx.globalAlpha=Math.min(1,f.life*3);circle(f.x,f.y,f.r*1.65,f.c)}ctx.globalAlpha=1;drawCombatVfx();drawSkillAura();
if(p&&mode!=='menu'&&mode!=='shop'){if(p.hp>0){ctx.save();ctx.translate(p.x,p.y);ctx.globalAlpha=playerInvAlpha();if(p.shield){ctx.strokeStyle='#91eeff';ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,0,PLAYER_SIZE*.45,0,TAU);ctx.stroke()}if(p.specialT>0){ctx.strokeStyle=TYPES[activeType].color;ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,0,PLAYER_SIZE*.53+Math.sin(t*12)*2,0,TAU);ctx.stroke()}if(slowT>0){ctx.strokeStyle='#7cd9ff';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(0,0,PLAYER_SIZE*.51+Math.sin(t*8)*3,0,TAU);ctx.stroke()}drawPrincess(ctx,activeType,0,0,poseTime,poseVX,poseVY,PLAYER_SIZE*VIEW_ART.player);ctx.restore()}}
drawPlayerFeedback();drawRoyalProcArt();
if(slowT>0){ctx.fillStyle='#51aff013';ctx.fillRect(0,0,W,H)}if(flash>0){ctx.fillStyle=`rgba(255,235,193,${flash*.25})`;ctx.fillRect(0,0,W,H)}
// YARU52: skip only completely clipped sprites; retain exact draw order and subpixel positions.
const bulletClipPad=2+(shake>0&&mode==='play'?shake:0);
for(const b of bullets){const edge=(b.r+1.4)*VIEW_ART.bullet+bulletClipPad;if(b.x+edge<0||b.x-edge>W||b.y+edge<0||b.y-edge>H)continue;if(drawBulletArt(b)||drawFallbackBullet(b))continue;circle(b.x,b.y,(b.r+1.4)*VIEW_ART.bullet,'#150b2b');circle(b.x,b.y,b.r*VIEW_ART.bullet,b.c);circle(b.x-.65,b.y-.65,b.r*.44*VIEW_ART.bullet,'#fff5fc')}if(p&&mode!=='menu'&&mode!=='shop'&&hitboxVisible()){circle(p.x,p.y,PLAYER_HIT,'#fff');ctx.strokeStyle='#1b1024';ctx.lineWidth=2.6;ctx.beginPath();ctx.arc(p.x,p.y,PLAYER_HIT,0,TAU);ctx.stroke();ctx.strokeStyle='#ff426f';ctx.lineWidth=1.1;ctx.stroke();circle(p.x,p.y,1.4,'#fff')}for(const l of labels){ctx.globalAlpha=Math.min(1,l.life*2);text(l.x,l.y,l.t,l.c,l.size,'center',800)}ctx.globalAlpha=1;ctx.restore();
 if(!skipHud){const worldCtx=ctx;ctx=HUD_CTX;try{ctx.clearRect(0,0,W,72);drawArcadeHUD(st)}finally{ctx=worldCtx}}}
// Overlay text only; no opaque scoreboard or boss header over the battlefield.
function hudText(x,y,value,color='#fff',size=12,align='left',weight=800){ctx.font=`${weight} ${size}px system-ui,sans-serif`;ctx.textAlign=align;ctx.textBaseline='middle';ctx.lineJoin='round';ctx.lineWidth=3;ctx.strokeStyle='#080b15';ctx.strokeText(value,x,y);ctx.fillStyle=color;ctx.fillText(value,x,y)}
function hudGauge(x,y,w,h,v,c){ctx.fillStyle='#11101bb8';ctx.fillRect(x,y,w,h);ctx.fillStyle=c;ctx.fillRect(x+1,y+1,(w-2)*clamp(v,0,1),Math.max(1,h-2));ctx.strokeStyle='#d7bb8588';ctx.lineWidth=1;ctx.strokeRect(x+.5,y+.5,w-1,h-1)}
// Dedicated boss HUD: one top panel for mid, main and secret bosses.
function bossHudModel(){
 const m=enemies.find(e=>e.mid&&!e.dead&&!e.withdraw),b=boss||m;
 if(!b)return null;
 const mid=!boss,clock=b.clock||0,cycle=mid?BOSS_RULES.midCycle:BOSS_RULES.cycle,open=mid?BOSS_RULES.midOpen:BOSS_RULES.openAt;
 const locked=mid?b.y<100:b.lock>0,weak=!locked&&!!b.weak;
 const name=mid?MID_ART_CFG[stage][4]:b.secret?SECRET_NAME:stages[stage].boss;
 const level=mid?'MID BOSS':b.secret?'TRUE BOSS':'BOSS';
 const phase=mid?1:b.phase+1,count=mid?1:phaseCount(b);
 const pending=mid?[]:hazards.filter(h=>h.t<h.warn),beam=pending.length>0,activeBeam=!mid&&!beam&&hazards.some(h=>h.t>=h.warn&&h.t<h.warn+h.active);
 const status=locked?(mid?'등장 경고':b.phase?'페이즈 전환':'등장 경고'):beam?'레이저 경고':activeBeam?'레이저 발사':weak?'약점 노출':'탄막 공격';
 const remain=locked?(mid?Math.max(0,(100-b.y)/plan().roles.mid.speed):b.lock):beam?Math.min(...pending.map(h=>h.warn-h.t)):activeBeam?Math.max(...hazards.filter(h=>h.t>=h.warn&&h.t<h.warn+h.active).map(h=>h.warn+h.active-h.t)):weak?cycle-clock:open-clock;
 const warningMax=locked?(mid?(135/plan().roles.mid.speed):b.phase?BOSS_RULES.transition:b.secret?3.2:BOSS_RULES.intro):beam?Math.min(...pending.map(h=>h.warn)):0;
 return {name,level,mid,phase,count,locked,weak,beam,activeBeam,warning:warningMax>0?clamp(remain/warningMax,0,1):null,status,remain,hp:clamp(b.hp/b.maxHP,0,1),clock:clamp(clock/cycle,0,1),open:open/cycle,timeout:mid?Math.max(0,plan().midTimeout-b.t):null};
}
function bossHudBar(x,y,w,h,v,color,sections=1){
 ctx.fillStyle='#090611e8';ctx.fillRect(x,y,w,h);
 const g=ctx.createLinearGradient(0,y,0,y+h);g.addColorStop(0,'#fff1c4');g.addColorStop(.25,color);g.addColorStop(1,'#572744');
 ctx.fillStyle=g;ctx.fillRect(x+2,y+2,Math.max(0,(w-4)*clamp(v,0,1)),h-4);
 ctx.strokeStyle='#e0bb82';ctx.lineWidth=1;ctx.strokeRect(x+.5,y+.5,w-1,h-1);
 for(let k=1;k<sections;k++){ctx.fillStyle='#100a19';ctx.fillRect(x+w*k/sections-1,y+1,2,h-2)}
}
function drawArcadeHUD(st){ctx.save();
 const secret=visualZone()===5,accent=secret?'#e3a5ff':st.accent,a=bossHudModel();
 const shade=ctx.createLinearGradient(0,0,0,72);shade.addColorStop(0,'#100a19f2');shade.addColorStop(.76,'#100a19c9');shade.addColorStop(1,'#100a1900');ctx.fillStyle=shade;ctx.fillRect(0,0,W,72);
 hudText(9,7,practiceRun?`연습 · 무보상 · ${diffCfg.name}`:devPattern&&DEV_MODE?`PATTERN · ${PATTERNS1[devPattern.id].name}`:secret?'TRUE BOSS · 여제의 결전':`STAGE ${stage+1}/${stages.length} · ${st.name}`,accent,10);
 hudText(W-9,7,practiceRun?`PRACTICE ${score.toLocaleString()}`:`HIGH ${eligibleBest().toLocaleString()}  /  ${score.toLocaleString()}`,'#fff0cd',10,'right');
 if(a){
  const c=a.locked||a.beam||a.activeBeam?'#ff627e':a.weak?'#f8ce76':a.mid?'#f0b467':'#ed749d';
  const plate=ctx.createLinearGradient(0,12,0,57);plate.addColorStop(0,'#382038');plate.addColorStop(1,'#150d24');ctx.fillStyle=plate;ctx.fillRect(5,13,W-10,44);
  ctx.strokeStyle='#d3a46e';ctx.lineWidth=1.2;ctx.strokeRect(5.5,13.5,W-11,43);
  // Gold filigree accents and a framed, phase-segmented gauge.
  ctx.fillStyle=c;ctx.fillRect(7,15,3,40);ctx.fillRect(W-10,15,3,40);
  hudText(15,21,a.level,c,11);hudText(99,21,a.name,'#fff1d9',15,'left',900);
  hudText(W-14,21,(a.mid?`퇴각 ${Math.ceil(a.timeout)}s`:`PHASE ${a.phase}/${a.count}`)+`  ·  ${Math.ceil(a.hp*100)}%`,'#f5dfc6',10,'right');
  bossHudBar(12,30,W-24,13,a.hp,a.weak?'#e6b34f':'#e94b80',a.count);
  hudText(15,49,a.locked||a.beam?'WARNING · '+a.status:a.status,c,11);
  hudText(197,49,`${Math.max(0,a.remain).toFixed(1)}s`,'#efe0cf',11,'right');
  hudGauge(208,45,W-222,8,a.warning===null?a.clock:a.warning,c);
  if(a.warning===null){ctx.fillStyle='#fff1c9';ctx.fillRect(209+(W-224)*a.open,45,1,8);}
 }else if(!devPattern){
   hudText(9,22,`${diffCfg.name} · ${Math.floor(stageT)}s`,'#d8c7de',12);
   hudText(W-9,22,score.toLocaleString(),'#fff3d5',17,'right',900);
   hudGauge(7,33,W-14,6,stageT/plan().bossAt,'#dfba79');
 }
 if(p&&a){
   hudText(9,65,p.hp<=5?'♥'.repeat(Math.max(0,p.hp)):`♥ ×${p.hp}`,'#ff9fb9',13);
   if(p.shield)drawItemIcon('shield',87,65,13);
   hudText(102,65,`POWER ${p.power}/8`,'#ffe099',11);drawItemIcon('coin',211,65,14);hudText(223,65,practiceRun?"정산 없음":`기본 ${runCoins}`,'#ffe39c',10);
   hudText(303,65,`CT ${continuesLeft}`,'#d8c7de',11);hudText(W-9,65,`COMBO ×${(1+Math.min(4,combo*.025)).toFixed(2)}`,'#ffe39c',10,'right');
 }else if(p){
   hudText(9,55,p.hp<=5?'♥'.repeat(Math.max(0,p.hp)):`♥ ×${p.hp}`,'#ff9fb9',12);
   if(p.shield)drawItemIcon('shield',91,55,13);
   hudText(105,55,`POWER ${p.power}/8`,'#ffe099',10);
   drawItemIcon('coin',244,55,13);hudText(255,55,practiceRun?"정산 없음":`기본 ${runCoins}`,'#ffe39c',10);
   hudText(W-9,55,`COMBO ×${(1+Math.min(4,combo*.025)).toFixed(2)}`,'#ffe39c',10,'right');
   drawItemIcon('skillZ',15,66,14);hudText(27,66,`${hudControl('bomb')} ×${p.bombs}`,'#f3d5a1',10);
   drawItemIcon('skillX',104,66,14);hudText(116,66,hudControl('slow'),'#b6e7ff',10);hudGauge(128,63,66,6,slowT>0?slowT/(SKILL.slowDuration+p.slowBonus):p.slow/100,'#78d5ff');hudText(199,66,slowT>0?`${slowT.toFixed(1)}s`:`${Math.floor(p.slow)}%`,'#b6e7ff',10);
   drawItemIcon('skillC',264,66,14);hudText(276,66,hudControl('special'),'#f9ceff',10);hudGauge(288,63,76,6,p.specialT>0?p.specialT/(SKILL.odDuration+p.driveBonus):p.special/100,'#ea96ff');hudText(370,66,p.specialT>0?`${p.specialT.toFixed(1)}s`:`${Math.round(p.special)}%`,'#f9ceff',10);hudText(W-9,66,`CT ${continuesLeft}`,continuesUsed?'#e8a6c0':'#d8c7de',10,'right');
 }
 ctx.restore();}


function setTextIfChanged(el,value){const v=String(value);if(el.textContent!==v)el.textContent=v}function refresh(){syncFocus();syncControlLabels();devText();if(mode==='gallery')return;
 const nonflight=['shop','records','settings','practiceSetup'].includes(mode)||(mode==='controls'&&controlOrigin==='menu');
 $('flightStats').hidden=nonflight;$('flightControls').hidden=nonflight;$('profileSide').hidden=!nonflight;
 const t=mode==='records'?recordViewType:nonflight?saveOwner:activeType;
 const portrait=PORTRAITS[t].base;if($('flightPortrait').getAttribute('src')!==portrait)$('flightPortrait').src=portrait;
 setTextIfChanged($('typeHud'),TYPES[t].name+' · '+t+' TYPE');
 setTextIfChanged($('flightDifficulty'),nonflight?(mode==='records'?'개인 전적':mode==='shop'?'독립 육성':mode==='practiceSetup'?'보스 연습':'환경 설정'):(practiceRun?'연습 · 무보상 · ':'')+diffCfg.name+' 난이도');
 if(nonflight){const a=account.profiles[t],rank=GROWTH_NODES.filter(n=>!n.portrait||n.portrait===t).reduce((x,n)=>x+(a[n.id]||0),0);
 setTextIfChanged($('profileSideBest'),a.best.toLocaleString());setTextIfChanged($('profileSideCoins'),a.coins.toLocaleString());setTextIfChanged($('profileSideRank'),rank+'/26');setTextIfChanged($('profileSideTitle'),recordTitle(t));return}
 for(const [id,v] of Object.entries({sStage:`${stage+1} / ${stages.length}`,sScore:score,sBest:eligibleBest(),sCoins:save.coins,sRawCoins:practiceRun?0:runCoins,sExpectedCoins:save.coins+(!runSettled&&p?(DEV_MODE||practiceRun?0:Math.max(0,rewardCoins()-bankedCoins)):0),sCombo:maxCombo,sGraze:graze,sContinue:continuesLeft,sBullets:bullets.length,sFps:Math.round(frameFPS)}))setTextIfChanged($(id),typeof v==='number'?v.toLocaleString():v);if(p){$('mBomb').querySelector('b').textContent=p.bombs;$('mSlow').querySelector('b').textContent=slowT>0?slowT.toFixed(1)+'s':Math.floor(p.slow)+'%';$('mSpecial').querySelector('b').textContent=p.specialT>0?p.specialT.toFixed(1)+'s':Math.floor(p.special)+'%';$('pcBombValue').textContent=$('mBomb').querySelector('b').textContent;$('pcSlowValue').textContent=$('mSlow').querySelector('b').textContent;$('pcSpecialValue').textContent=$('mSpecial').querySelector('b').textContent;for(const [id,disabled] of [['mBomb',p.bombs===0],['bBomb',p.bombs===0],['mSlow',p.slow<SKILL.slowCost||slowT>0],['bSlow',p.slow<SKILL.slowCost||slowT>0],['mSpecial',p.special<99.99||p.specialT>0],['bSpecial',p.special<99.99||p.specialT>0]])$(id).disabled=mode!=='play'||stageDelay>0||disabled}}
const bindings={bBomb:bomb,mBomb:bomb,bSlow:slow,mSlow:slow,bSpecial:special,mSpecial:special,mFocus:toggleFocus,bFocus:toggleFocus,bPause:pause,pauseMobile:pause,sfx:toggleSfx,music:toggleMusic};
for(const [id,fn] of Object.entries(bindings)){
 const el=$(id),mobileSkill=['mBomb','mSlow','mSpecial','mFocus'].includes(id);let touchId=null,touchHandledAt=-Infinity;
 if(mobileSkill){
  el.addEventListener('pointerdown',e=>{if(e.pointerType==='touch'&&!el.disabled){touchId=e.pointerId}});
  el.addEventListener('pointercancel',e=>{if(touchId===e.pointerId)touchId=null});
  el.addEventListener('pointerup',e=>{
   if(e.pointerType!=='touch'||touchId!==e.pointerId)return;
   touchId=null;touchHandledAt=performance.now();
   const r=el.getBoundingClientRect();
   if(el.disabled||e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)return;
   e.preventDefault();audio();fn();
  });
 }
 el.addEventListener('click',e=>{
  if(mobileSkill&&(e.pointerType==='touch'||e.sourceCapabilities?.firesTouchEvents||(e.detail!==0&&performance.now()-touchHandledAt<500)))return;
  if(!el.disabled){audio();fn()}
 });
}
window.addEventListener('keydown',e=>{if(mode==='gallery'){if(e.repeat)return;if(e.code==='Escape'){e.preventDefault();galleryBack();return}if(galleryKind&&['ArrowLeft','ArrowRight'].includes(e.code)){e.preventDefault();galleryStep(e.code==='ArrowLeft'?-1:1);return}return}if(['Enter','Space'].includes(e.code)&&document.activeElement?.matches('.y59-guide summary')&&mode!=='play'){e.preventDefault();if(!e.repeat)document.activeElement.click();return}if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].includes(e.code))e.preventDefault();if(e.repeat)return;if(mode==='briefing'&&['Enter','Space'].includes(e.code)){e.preventDefault();confirmSortie();return}if(mode==='end'&&resultCinema&&['Enter','Space','Escape'].includes(e.code)){e.preventDefault();skipResultCinema();return}if((['play','pause'].includes(mode)&&actionKey('pause',e.code))||(mode!=='play'&&e.code==='Escape')){if(mode==='practiceSetup'||(mode==='end'&&practiceRun)){e.preventDefault();if(practiceRun)practiceSetup(true);else menu();return}if(mode==='records'){menu();return}pause();return}if(mode==='choose'&&/^Digit[123]$/.test(e.code)){const card=$('modal').querySelectorAll('.card-choice')[Number(e.code.slice(-1))-1];if(card&&!card.disabled)card.click();return}if(mode!=='play')return;keys.add(e.code);if(actionKey('focus',e.code)&&controlConfig.focusMode==='toggle')toggleFocus();if(actionKey('bomb',e.code))bomb();if(actionKey('slow',e.code))slow();if(actionKey('special',e.code))special()});window.addEventListener('keyup',e=>keys.delete(e.code));window.addEventListener('blur',()=>{cancelSceneVoice();keys.clear();pointer=null;if(mode==='play')pause()});document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelSceneVoice();keys.clear();pointer=null;acc=0;if(mode==='play')pause()}});
C.addEventListener('pointerdown',e=>{if(mode!=='play'||pointer)return;if(lastControlDevice!=='keyboard'){lastControlDevice='keyboard';syncControlLabels()}audio();try{C.setPointerCapture(e.pointerId)}catch{}const r=C.getBoundingClientRect();pointer={id:e.pointerId,x:e.clientX,y:e.clientY,w:r.width,h:r.height,left:r.left,top:r.top};e.preventDefault()});C.addEventListener('pointermove',e=>{if(mode!=='play'||!pointer||pointer.id!==e.pointerId)return;let r=C.getBoundingClientRect();if(!r.width||!r.height)return;if(pointer.w!==r.width||pointer.h!==r.height||pointer.left!==r.left||pointer.top!==r.top){Object.assign(pointer,{x:e.clientX,y:e.clientY,w:r.width,h:r.height,left:r.left,top:r.top});return}p.x=clamp(p.x+(e.clientX-pointer.x)*W/r.width,12,W-12);p.y=clamp(p.y+(e.clientY-pointer.y)*H/r.height,70,H-20);pointer.x=e.clientX;pointer.y=e.clientY});for(const ev of ['pointerup','pointercancel','lostpointercapture'])C.addEventListener(ev,e=>{if(pointer?.id===e.pointerId)pointer=null});

const PLAYER_ATLAS=new Image();PLAYER_ATLAS.src='assets/atlases/player_atlas.webp';
let poseVX=0,poseVY=0,poseTime=0,lastPoseX=null,lastPoseY=null;
function playerFrame(t,vx,vy){const seq=[0,1,2,1];if(vx<-.15)return 3;if(vx>.15)return 4;if(vy>.15)return 5;return seq[Math.floor(t*11)%4]}
function drawPrincess(g,k,x,y,t,vx=0,vy=0,size=58){if(!PLAYER_ATLAS.complete||!PLAYER_ATLAS.naturalWidth)return;const row='MWS'.indexOf(k),col=playerFrame(t,vx,vy);g.save();g.translate(x,y);g.rotate(Math.max(-1,Math.min(1,vx))*.14);g.imageSmoothingEnabled=true;g.drawImage(PLAYER_ATLAS,col*128,row*128,128,128,-size/2,-size/2,size,size);g.restore();}
const PORTRAITS={"M":{"base":"assets/portraits/M_base.webp","hover":"assets/portraits/M_hover.webp","selected":"assets/portraits/M_selected.webp"},"W":{"base":"assets/portraits/W_base.webp","hover":"assets/portraits/W_hover.webp","selected":"assets/portraits/W_selected.webp"},"S":{"base":"assets/portraits/S_base.webp","hover":"assets/portraits/S_hover.webp","selected":"assets/portraits/S_selected.webp"}};
const TYPES={M:{name:'나비공주',role:'균형형 · 안정적인 화력과 범위',color:'#d5a3ff',spread:.09,damage:1},W:{name:'꽃의 공주',role:'광역형 · 넓은 공격 범위',color:'#ff9fc4',spread:.16,damage:.98},S:{name:'천공의 공주',role:'집중형 · 보스 공략 특화',color:'#85dfff',spread:.034,damage:1.06}};
let activeType='M',selectedType=null,selectDifficulty='normal',hitboxPref='off',focusType=null,selectStep=1;
const EVENT_ART={M:{"start":"assets/scenes/M_start.webp","clear":"assets/scenes/M_clear.webp","fail":"assets/scenes/M_fail.webp","win":"assets/scenes/M_win.webp","trueWin":"assets/scenes/M_trueWin.webp"},W:{"start":"assets/scenes/W_start.webp","clear":"assets/scenes/W_clear.webp","fail":"assets/scenes/W_fail.webp","win":"assets/scenes/W_win.webp","trueWin":"assets/scenes/W_trueWin.webp"},S:{"start":"assets/scenes/S_start.webp","clear":"assets/scenes/S_clear.webp","fail":"assets/scenes/S_fail.webp","win":"assets/scenes/S_win.webp","trueWin":"assets/scenes/S_trueWin.webp"}};
const BOSS_CINEMA_ART={"M":"assets/boss_cinema/M.webp","W":"assets/boss_cinema/W.webp","S":"assets/boss_cinema/S.webp"};
function sceneArt(type,kind){if(kind==="boss"||kind==="secret")return BOSS_CINEMA_ART[type];return EVENT_ART[type]?.[kind]||PORTRAITS[type][kind==="fail"?"hover":kind==="clear"||kind==="win"||kind==="trueWin"?"selected":"base"]}
const SCENE_LINES={
 M:{start:'날개를 펼쳐, 길을 열겠어!',mid:'조심해. 강한 기척이 느껴져.',boss:'이제 정면 승부야!',secret:'마지막까지 날아오르겠어!',clear:'좋아, 다음 길로 나아가자!',win:'우리의 하늘을 되찾았어!',trueWin:'마침내 여제를 넘어섰어!',fail:'아직 끝이 아니야. 다시 도전하겠어.'},
 W:{start:'꽃잎처럼 아름답게 날아볼까?',mid:'큰 녀석이 다가오고 있어!',boss:'화려하게 피어날 시간이야!',secret:'마지막 꽃을 피워 보겠어!',clear:'한 송이 더 피어났어!',win:'모든 꽃이 다시 피어났어!',trueWin:'기적의 꽃이 피어났어!',fail:'잠시 쉬고, 다시 피어나자.'},
 S:{start:'목표 확인. 출격한다.',mid:'강력한 적 확인. 집중해.',boss:'목표 포착. 정밀하게 돌파한다.',secret:'최종 목표 확인. 전력을 다한다.',clear:'구역 확보. 다음 목표로.',win:'임무 완료. 귀환한다.',trueWin:'최종 목표 격파. 작전 성공.',fail:'작전 중단. 다음 출격을 준비한다.'}
};
let sceneOn=true,voiceOn=false,sceneUntil=0,sceneKind='',sceneStage=-1,sceneUtterance=null;
try{sceneOn=window.BQStorage.getItem('bq_scene')!=='off';voiceOn=window.BQStorage.getItem('bq_voice_y39')==='on'}catch{}

const VOICE_LINES=Object.freeze({"M":{"cursor":["저를 부르셨나요?","함께 날아보실래요?","후후, 기다리고 있었어요."],"select":["함께 싸워요!","저를 믿어 주세요.","좋은 선택이길 바랄게요!"],"confirm":["준비는 끝났어요.","떨리지만 기대되네요!","날개를 펼쳐 볼까요?"],"start":["날개를 펼쳐, 길을 열겠어!","하늘은 우리 편이에요!","자, 우아하게 출발해요!"],"hit":["윽!","앗, 방심했어요!","아야!","아직 괜찮아요!","으읏!"],"power":["힘이 나네요!","어쩌면 저도 천하장사?","후후, 조금 강해졌어요.","이 정도면 여왕도 이기겠는데요?","어머, 이거 꽤 좋은데요?","날개가 더 가벼워졌어요!","저한테 반하시면 곤란해요!","힘이 넘쳐요. 잠깐, 너무 센가요?","한 걸음 더 강해졌어요.","오늘은 제가 주인공이에요!"],"maxPower":["이것이 나의 힘!","이제 준비는 완벽해요!","날개가 빛나고 있어요!"],"item":["도움이 되겠어요.","소중하게 쓸게요!","어머, 선물이네요!"],"bomb":["나비의 심판!","이 순간을 기다렸어요!","화려하게 사라져 주세요!"],"slow":["시간이여, 느려져라!","잠시 쉬어 가요.","조금 천천히 부탁해요!"],"drive":["한계를 넘어서!","날개여, 빛나라!","온 힘을 다하겠어요!"],"mid":["조심해. 강한 기척이 느껴져.","저쪽에 큰 녀석이 있어요!","정면으로 돌파해 볼게요."],"boss":["이제 정면 승부야!","절대 물러서지 않겠어요.","당신의 상대는 저예요!"],"secret":["마지막까지 날아오르겠어!","이것이 진짜 여제인가요?","마지막 힘을 모아 볼게요!"],"bosskill":["해냈어요!","좋아요, 한 고비 넘겼네요!","후후, 이제 숨 좀 돌릴까요?"],"clear":["좋아, 다음 길로 나아가자!","한 단계 더 나아갔어요!","후후, 아직 날 수 있어요!"],"continue":["다시 날아오르겠어요!","한 번 더 믿어 주세요!","이번에는 방심하지 않을게요."],"death":["아직… 끝이 아닌데.","조금만 더…","날개가 무거워요…"],"fail":["아직 끝이 아니야. 다시 도전하겠어.","다음에는 꼭 해낼게요.","어머… 벌써요?"],"win":["우리의 하늘을 되찾았어!","함께해서 가능했어요.","이제 평화롭게 날아볼까요?"],"trueWin":["마침내 여제를 넘어섰어!","기적을 함께 만들었어요!","이 순간을 잊지 않을게요."],"hell":["두렵지만 도전하겠어요.","이건… 정말 위험하겠는데요?","그래도 물러서지 않을게요."]},"W":{"cursor":["나랑 함께할래?","여기야, 여기!","헤헤, 날 고를 거지?"],"select":["야호! 잘 부탁해!","좋아, 같이 놀자!","나만 믿으라구!"],"confirm":["준비 완료!","가자, 가자!","간식은 챙겼지?"],"start":["꽃잎처럼 아름답게 날아볼까?","신나게 가보자!","꽃길을 만들어 줄게!"],"hit":["앗!","아야야!","너무하잖아!","으악!","나 아직 멀쩡해!"],"power":["우와! 힘이 솟아난다!","하나 더 주세요!","나 이제 엄청 세다구!","오늘 저녁은 고기다!","꽃보다 강한 나!","헤헤, 이러다 세계 정복하겠어!","으쌰! 더 강해졌어!","나 진짜 천재인가 봐!","힘이 펑펑 솟아!","이거 완전 신나는데?"],"maxPower":["완벽해!","나 이제 꽃의 여왕이야!","최강 꽃잎, 준비 완료!"],"item":["선물이다!","고마워!","이건 내 거야!"],"bomb":["화려하게 터져라!","꽃불놀이 시작!","꽃잎 폭풍이다!"],"slow":["잠깐만 기다려!","천천히, 천천히!","시간아, 쉬었다 가자!"],"drive":["활짝 피어나라!","꽃잎 파티 시작!","힘을 다 쏟아 볼까?"],"mid":["큰 녀석이 다가오고 있어!","우와, 엄청 크잖아!","저거 꽃보다 크네?"],"boss":["화려하게 피어날 시간이야!","내가 이길 거야!","이쪽으로 와 봐!"],"secret":["마지막 꽃을 피워 보겠어!","와, 진짜 끝판왕이다!","꽃의 힘을 보여 줄게!"],"bosskill":["야호! 이겼다!","한 방 더 성공!","저녁은 축하 파티야!"],"clear":["한 송이 더 피어났어!","신난다! 다음으로!","이대로 꽃길만 걷자!"],"continue":["한 번 더 가자!","꽃은 다시 피어나니까!","이번엔 진짜 잘할게!"],"death":["미안해…","잠깐만…","꽃잎이 떨어져…"],"fail":["잠시 쉬고, 다시 피어나자.","잠깐! 준비운동도 안 했는데!","다음에는 꼭 이길 거야!"],"win":["모든 꽃이 다시 피어났어!","우리 정말 대단하지?","축하 꽃다발은 어디 있어?"],"trueWin":["기적의 꽃이 피어났어!","우리가 해냈어!","세상에서 제일 큰 꽃을 피웠다!"],"hell":["정말 괜찮겠어?","이거 장난 아닌데?","꽃도 가끔은 독해진다구!"]},"S":{"cursor":["무슨 일이지?","명령을 기다리고 있다.","선택은 신중하게."],"select":["현명한 선택이군.","임무를 맡겠다.","좋다. 함께 가지."],"confirm":["준비 완료.","작전 개시 대기.","정신 바짝 차려."],"start":["목표 확인. 출격한다.","작전을 개시한다.","비행 경로 확보."],"hit":["큭!","방심했군.","읏!","문제없다.","이 정도쯤이야."],"power":["출력 상승.","나쁘지 않군.","이제 좀 싸울 만하겠어.","강해지는 건 당연한 일이지.","흥, 조금 기분이 좋군.","웃은 거 아니야. 착각하지 마.","추가 출력 확보.","이 정도면 충분하다. 아마도.","천하장사라… 나쁘지 않은 별명이군.","기분 탓인가, 날개가 가벼워졌다."],"maxPower":["최대 출력 도달.","전투 준비 완벽.","이제 제한할 필요는 없겠군."],"item":["보급 확인.","유용하군.","확보 완료."],"bomb":["섬멸 개시!","광역 제압.","전방을 비운다!"],"slow":["시간 제어.","상대 속도를 낮춘다.","정밀 회피 준비."],"drive":["제한 해제!","최대 전력 개방.","전투 출력 상승!"],"mid":["강력한 적 확인. 집중해.","대형 개체 포착.","우선 목표 변경."],"boss":["목표 포착. 정밀하게 돌파한다.","적 주력 개체 확인.","전투 준비 완료."],"secret":["최종 목표 확인. 전력을 다한다.","위협 등급 최고.","마지막 작전이다."],"bosskill":["목표 제거.","전투 결과 양호.","흥, 예상대로군."],"clear":["구역 확보. 다음 목표로.","작전 단계 완료.","다음 구역으로 이동한다."],"continue":["작전 재개.","실수를 만회한다.","이번에는 완벽하게."],"death":["작전 실패인가…","아직… 전투가…","출력 상실…"],"fail":["작전 중단. 다음 출격을 준비한다.","방금 것은 전투로 인정하지 않겠다.","다음 작전에서 만회한다."],"win":["임무 완료. 귀환한다.","전 구역 확보.","좋은 작전이었다."],"trueWin":["최종 목표 격파. 작전 성공.","모든 임무를 완수했다.","오늘만큼은 웃어도 되겠군."],"hell":["극한 작전이다.","살아남는 것부터 생각해.","위험도 최대. 그래도 진행한다."]}});
const VOICE_PRIORITY={cursor:1,power:1,item:1,maxPower:2,hit:2,select:3,confirm:3,hell:3,bomb:3,slow:3,drive:3,bosskill:3,start:4,mid:4,boss:4,secret:5,clear:4,continue:5,death:5,fail:5,win:5,trueWin:5};
const VOICE_GAP={cursor:2400,power:2800,item:4500,hit:1600,maxPower:2000};
let voiceLastAt=-Infinity,voicePriority=0,voiceHoverTimer=null,voicePrepared=null;
const voiceLastByEvent=new Map(),voiceBags=new Map();
let voiceSeed=(Date.now()>>>0)||1;
function voiceRandom(){voiceSeed=(Math.imul(1664525,voiceSeed)+1013904223)>>>0;return voiceSeed/4294967296}
function nextVoiceLine(type,kind){
 const list=VOICE_LINES[type]?.[kind];if(!list?.length)return '';
 const key=type+':'+kind;let state=voiceBags.get(key);
 if(!state){state={bag:[],last:-1};voiceBags.set(key,state)}
 if(!state.bag.length){state.bag=list.map((_,i)=>i);for(let i=state.bag.length-1;i>0;i--){let j=Math.floor(voiceRandom()*(i+1));[state.bag[i],state.bag[j]]=[state.bag[j],state.bag[i]]}
 if(state.bag.length>1&&state.bag.at(-1)===state.last){[state.bag[0],state.bag[state.bag.length-1]]=[state.bag[state.bag.length-1],state.bag[0]]}}
 state.last=state.bag.pop();return list[state.last];
}
function prepareSceneLine(kind){voicePrepared={type:activeType,kind,text:nextVoiceLine(activeType,kind)};return voicePrepared.text}
function sceneLine(kind){return voicePrepared?.type===activeType&&voicePrepared.kind===kind?voicePrepared.text:SCENE_LINES[activeType]?.[kind]||''}
function cancelVoiceHover(){if(voiceHoverTimer!==null)clearTimeout(voiceHoverTimer);voiceHoverTimer=null}
function scheduleVoiceHover(type){cancelVoiceHover();if(!voiceOn||DEV_MODE||mode!=='menu'||selectStep!==1)return;voiceHoverTimer=setTimeout(()=>{voiceHoverTimer=null;if(mode==='menu'&&selectStep===1&&!$('selector').hidden&&(hoveredType===type||focusType===type||document.activeElement?.dataset.type===type))speakScene('cursor',type)},550)}

function koreanVoice(type=activeType){try{const v=window.speechSynthesis?.getVoices().filter(v=>/^ko(?:[-_]|$)/i.test(v.lang))||[];return v[({M:0,W:1,S:2}[type]||0)%v.length]||null}catch{return null}}
function cancelSceneVoice(){if(sceneUtterance){try{window.speechSynthesis?.cancel()}catch{}sceneUtterance=null}voicePriority=0}
function speakScene(kind,type=activeType,prepared=null){
 if(!voiceOn||DEV_MODE||document.hidden)return false;
 const v=koreanVoice(type);if(!v||typeof SpeechSynthesisUtterance!=='function')return false;
 const pri=VOICE_PRIORITY[kind]||1,now=performance.now(),key=type+':'+kind;
 if(now-(voiceLastByEvent.get(key)??-Infinity)<(VOICE_GAP[kind]||0))return false;
 if(pri<=2&&(now-voiceLastAt<750||sceneUtterance))return false;
 if(sceneUtterance&&pri<voicePriority)return false;
 const line=prepared||nextVoiceLine(type,kind);if(!line)return false;
 try{cancelSceneVoice();const u=new SpeechSynthesisUtterance(line);u.voice=v;u.lang='ko-KR';u.rate=({M:1.02,W:1.12,S:.95}[type]||1);u.pitch=({M:1.08,W:1.22,S:.9}[type]||1);u.volume=.65;sceneUtterance=u;voicePriority=pri;u.onend=u.onerror=()=>{if(sceneUtterance===u){sceneUtterance=null;voicePriority=0}};window.speechSynthesis.speak(u);voiceLastAt=now;voiceLastByEvent.set(key,now);return true}catch{sceneUtterance=null;voicePriority=0;return false}
}
function sceneReset(stopVoice=true){cancelVoiceHover();sceneKind='';sceneStage=-1;sceneUntil=0;$('sceneToast').hidden=true;if(stopVoice)cancelSceneVoice()}
function sceneCue(kind){
 if(DEV_MODE||practiceRun)return;
 const line=prepareSceneLine(kind);
 if(kind==='start'&&sceneOn){showSortieCinema();speakScene(kind,activeType,line);return}
 if((kind==='boss'||kind==='secret')&&sceneOn&&mode==='play'){showBossCinema(kind);speakScene(kind,activeType,line);return}
 if(kind==='clear'&&sceneOn){sceneReset(false);speakScene(kind,activeType,line);return}
 if(kind==='start'||kind==='clear'){
  sceneReset(false);
  if(sceneOn){const el=$('sceneToast');sceneKind=kind;sceneStage=stage;sceneUntil=worldT+(kind==='start'?1.15:1.25);
   el.querySelector('img').src=sceneArt(activeType,kind);el.classList.toggle('event-art',!!EVENT_ART[activeType]?.[kind]);
   el.querySelector('em').textContent=kind==='start'?'STAGE '+(stage+1)+' / 5 · SORTIE':'STAGE '+(stage+1)+' · CLEAR';
   el.querySelector('strong').textContent=kind==='start'?stages[stage].name:'전투 구역 확보';
   el.querySelector('small').textContent=sceneLine(kind);el.hidden=false;
  }
 }else if(kind!=='win'&&kind!=='trueWin'&&kind!=='fail'){sceneReset(false)}
 speakScene(kind,activeType,line);
}
function updateSceneToast(){if(sceneKind&&(mode!=='play'||stage!==sceneStage||worldT>=sceneUntil||!sceneOn))sceneReset(false)}
function sceneBrief(kind){return sceneOn?`<div class="scene-brief${EVENT_ART[activeType]?.[kind]?' event-art':''}"><img src="${sceneArt(activeType,kind)}" alt=""><div><b>${TYPES[activeType].name}</b><span>${sceneLine(kind)}</span></div></div>`:''}
function toggleScenePref(k){if(k==='scene'){sceneOn=!sceneOn;if(!sceneOn)sceneReset(false)}else if(k==='voice'){voiceOn=!voiceOn;if(!voiceOn)cancelSceneVoice()}try{window.BQStorage.setItem('bq_scene',sceneOn?'on':'off');window.BQStorage.setItem('bq_voice_y39',voiceOn?'on':'off')}catch{}settingsView()}
function sceneSettings(){return `<div class="scene-settings"><div class="eyebrow">STORY PRESENTATION</div><button onclick="toggleScenePref('scene')" aria-pressed="${sceneOn}">상황별 연출 ${sceneOn?'ON':'OFF'}</button><button onclick="toggleScenePref('voice')" aria-pressed="${voiceOn}">임시 기기 음성 (기계음·시험용) ${voiceOn?'ON':'OFF'}</button><p class="dim">기계음은 정식 음성이 아닙니다. 테스트 용도로만 켤 수 있으며 공주별 전용 감정 음원은 품질 승인 후 적용합니다.</p></div>`}
let portraitImages=[];for(const k of Object.keys(PORTRAITS))for(const src of Object.values(PORTRAITS[k])){let im=new Image();im.src=src;portraitImages.push(im)}
const portraitGrid=$('portraitGrid');
for(const [k,v] of Object.entries(TYPES)){let b=document.createElement('button');b.className='princess';b.dataset.type=k;b.setAttribute('aria-pressed','false');b.setAttribute('aria-label',v.name+' '+k+' TYPE');b.innerHTML=`<span class="art-frame"><img class="art" alt="" draggable="false"></span><span class="princess-info"><span class="nameplate"><strong>${v.name} <small>${k} TYPE</small></strong><span class="role">${v.role}</span></span><span class="profile-record"></span></span>`;b.querySelector('img').src=PORTRAITS[k].base;b.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch'){renderPortrait(k,'hover');scheduleVoiceHover(k)}});b.addEventListener('pointerleave',()=>{cancelVoiceHover();renderPortrait(k)});b.addEventListener('focus',()=>{if(b.matches(':focus-visible')){renderPortrait(k,'hover');scheduleVoiceHover(k)}});b.addEventListener('blur',()=>{cancelVoiceHover();renderPortrait(k)});b.addEventListener('click',()=>selectType(k));portraitGrid.appendChild(b)}
let hoveredType=null;document.addEventListener('pointermove',e=>{if(mode!=='menu'||$('selector').hidden||e.pointerType==='touch')return;const k=e.target.closest?.('.princess')?.dataset.type||null;if(k===hoveredType)return;hoveredType=k;for(const t of Object.keys(TYPES))renderPortrait(t,t===k?'hover':undefined)});document.addEventListener('pointerleave',()=>{hoveredType=null;for(const t of Object.keys(TYPES))renderPortrait(t)});window.addEventListener('blur',()=>{hoveredType=null;for(const t of Object.keys(TYPES))renderPortrait(t)});
function renderPortrait(k,state){let b=portraitGrid.querySelector(`[data-type="${k}"]`);state=selectedType===k?'selected':state||'base';b.dataset.state=state;b.querySelector('img').src=PORTRAITS[k][state];b.setAttribute('aria-pressed',String(selectedType===k))}
function selectType(k){if(!TYPES[k])return;cancelVoiceHover();const changed=selectedType!==k;selectedType=k;focusType=k;for(const t of Object.keys(TYPES))renderPortrait(t);for(const e of document.querySelectorAll('[data-preview]'))e.classList.toggle('active',e.dataset.preview===k);$('launch').disabled=false;$('selectedHint').textContent=TYPES[k].name+' · '+k+' TYPE · '+account.profiles[k].coins.toLocaleString()+' 코인';audio();sound('power');if(changed)speakScene('select',k)}
function setDifficulty(d){if(!DIFFS[d])return;const changed=selectDifficulty!==d;selectDifficulty=d;if(changed&&d==='hell'&&mode==='menu'&&selectedType)speakScene('hell',selectedType);if(selectStep===2){for(const b of $('stepPanel').querySelectorAll('[data-diff]'))b.setAttribute('aria-pressed',String(b.dataset.diff===d));}}
function closeStep(){const wasOpen=!$('stepDialog').hidden;selectStep=1;$('stepDialog').hidden=true;$('stepPanel').innerHTML='';$('selector').inert=false;if(wasOpen&&!$('selector').hidden&&!$('launch').disabled)$('launch').focus({preventScroll:true});}
function focusStep(){const root=$('stepPanel');$('selector').inert=true;(root.querySelector('[data-diff][aria-pressed=true]')||root.querySelector('#stepStart')||root.querySelector('button:not(:disabled)'))?.focus({preventScroll:true})}
window.addEventListener('keydown',e=>{if(mode!=='menu'||$('stepDialog').hidden)return;const root=$('stepPanel'),bs=[...root.querySelectorAll('button:not(:disabled)')],a=document.activeElement;const stop=()=>{e.preventDefault();e.stopImmediatePropagation()};if(e.code==='Tab'){stop();let i=bs.indexOf(a);bs[i<0?(e.shiftKey?bs.length-1:0):(i+(e.shiftKey?-1:1)+bs.length)%bs.length]?.focus();return}if(e.code==='Escape'){stop();if(!e.repeat){if(selectStep===3)openStep(2);else closeStep()}return}if(['Enter','Space'].includes(e.code)){stop();if(!e.repeat&&bs.includes(a))a.click();return}if(selectStep===2&&['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','KeyA','KeyD'].includes(e.code)){stop();if(e.repeat)return;const ds=Object.keys(DIFFS),delta=['ArrowLeft','ArrowUp','KeyA'].includes(e.code)?-1:1;setDifficulty(ds[(ds.indexOf(selectDifficulty)+delta+ds.length)%ds.length]);focusStep()}},true);
// Y55: read-only launch briefing; values are the same profile ranks used by start().
function sortieReadiness(t){
 const a=account.profiles[t],r=royalTraits(t,a);
 const tips={M:'좌우를 오가며 회피하고, 각성 후 유도탄으로 빈틈을 메워요.',W:'넓은 사격으로 편대를 정리하고, 각성 후 밀집한 적을 노려요.',S:'보스의 수직선에 맞춰 정밀 이동하고, 약점 구간에 화력을 집중해요.'};
 const spec={M:r.spec?`유도탄 · ${5-r.spec}회 사격마다 1발`:'유도탄 특화 · 각성 해금 전',W:r.spec?`확산 피해 · ${4*r.spec}% / 최대 2명`:'확산 피해 특화 · 각성 해금 전',S:r.spec?`메인 보스 사격 피해 +${3*r.spec}%`:'보스 피해 특화 · 각성 해금 전'};
 return `<div class="sortie-readiness" style="--royal-accent:${TYPES[t].color}"><strong>${spec[t]}</strong><small>${tips[t]}</small><div class="sortie-values"><span>체력 <b>${3+a.life}</b></span><span>파워 <b>${1+a.launchPower}</b></span><span>폭탄 <b>${3+a.bomb}</b></span><span>이어하기 <b>${a.continueRank}</b></span></div></div>`;
}
function openStep(step){if(!selectedType)return;cancelVoiceHover();const oldStep=selectStep;selectStep=step;if(step===3&&oldStep!==3)speakScene('confirm',selectedType);const d=DIFFS[selectDifficulty],v=TYPES[selectedType];$('stepDialog').hidden=false;const art=`<img class="miniart" alt="${v.name}" src="${PORTRAITS[selectedType].selected}">`;if(step===2){$('stepPanel').innerHTML=`<div class="eyebrow">STEP 2 / 3</div><h2>난이도 선택</h2>${art}<div class="diff-grid">${Object.entries(DIFFS).map(([k,f])=>`<button data-diff="${k}" aria-pressed="${k===selectDifficulty}"><b>${f.name}</b><small>${f.desc} · 코인 ${REWARD_PERCENT[k]}%</small><small class="diff-personal">최고 ${((account.profiles[selectedType].records||{})[k]?.best||0).toLocaleString()} · ${((account.profiles[selectedType].records||{})[k]?.trueWin?'진 엔딩':(account.profiles[selectedType].records||{})[k]?.normalWin?'완주':(account.profiles[selectedType].records||{})[k]?.reached?'도달 '+account.profiles[selectedType].records[k].reached:'미도전')}</small></button>`).join('')}</div><div class="step-actions"><button id="stepBack">이전</button><button id="stepNext" class="launch">다음 ▸</button></div><p class="caption">A / D · ← / → 선택 · Tab 버튼 이동 · Enter 선택 · ESC 뒤로</p>`;for(const b of $('stepPanel').querySelectorAll('[data-diff]'))b.onclick=()=>setDifficulty(b.dataset.diff);$('stepBack').onclick=closeStep;$('stepNext').onclick=()=>openStep(3)}else{$('stepPanel').innerHTML=`<div class="eyebrow">STEP 3 / 3</div><h2>게임을 시작하시겠습니까?</h2>${art}<div class="confirm-label">${v.name} · ${d.name} · 코인 ${REWARD_PERCENT[selectDifficulty]}%</div>${sortieReadiness(selectedType)}<div class="step-actions"><button id="stepBack">돌아가기</button><button id="stepStart" class="launch">출격하기 ▸</button></div><p class="caption">Enter 출격 · ESC 뒤로</p>`;$('stepBack').onclick=()=>openStep(2);$('stepStart').onclick=()=>{if(!canAccessSave()){showSaveStatus();return}activeType=selectedType;closeStep();keys.clear();start(selectDifficulty)}}focusStep()}
function showGameShell(){ $('selector').hidden=true;document.querySelector('.shell').hidden=false;}
// YARU43: medals are derived from existing personal records, not separately granted.
const RECORD_MEDALS={easy:{name:'새벽의 날개',short:'E',color:'#a9d8a9',icon:'shield'},normal:{name:'수호의 날개',short:'N',color:'#aabff7',icon:'power'},hard:{name:'폭풍의 날개',short:'H',color:'#eab48b',icon:'bomb'},hell:{name:'여제의 도전자',short:'HELL',color:'#f1a1cb',icon:'special'}};
const ROYAL_TITLES={M:['새벽의 나비','신록의 수호자','자수정 폭풍','심연의 나비','나비의 여왕','불멸의 나비여왕'],W:['새벽의 꽃','꽃밭의 수호자','만개의 폭풍','심연의 꽃','만화의 여왕','불멸의 꽃여왕'],S:['새벽의 수정','천공의 수호자','푸른 폭풍','심연의 수정','천공의 여왕','불멸의 천공여왕']};
let recordViewType='M';
function recordTitle(t){
 const rs=account.profiles[t].records||{};
 if(rs.hell?.cleanTrueWin)return ROYAL_TITLES[t][5];
 if(rs.hell?.trueWin)return ROYAL_TITLES[t][4];
 const i=PROFILE_DIFFS.lastIndexOf([...PROFILE_DIFFS].reverse().find(k=>rs[k]?.normalWin));
 return i>=0?ROYAL_TITLES[t][i]:'미개척의 공주';
}
function recordProgress(n){return n===6?'여제':n?'STAGE '+n:'—'}
function medalStrip(t){
 const rs=account.profiles[t].records||{};
 return `<span class="medal-strip">${PROFILE_DIFFS.map(k=>{const r=rs[k]||{},m=RECORD_MEDALS[k];return `<span class="mini-medal ${r.normalWin?'earned':''} ${r.cleanWin?'clean':''}" style="--medal:${m.color}" title="${DIFFS[k].name} ${r.cleanWin?'무이어하기 완주':r.normalWin?'완주':'미완주'}">${m.short}${r.cleanWin?'✦':''}</span>`}).join('')}</span>`;
}
function refreshProfileCards(){
 syncProfile();
 for(const t of PROFILE_TYPES){
  const a=account.profiles[t],rs=a.records||{},reached=Math.max(0,...Object.values(rs).map(r=>r.reached)),cleared=Math.max(0,...Object.values(rs).map(r=>r.cleared));
  const highest=[...PROFILE_DIFFS].reverse().find(k=>rs[k]?.normalWin),farDiff=[...PROFILE_DIFFS].reverse().find(k=>reached>0&&rs[k]?.reached===reached);
  const b=portraitGrid.querySelector(`[data-type="${t}"]`);
  b.querySelector('.profile-record').innerHTML=`<span class="record-score"><small>HIGH SCORE</small><strong>${a.best.toLocaleString()}</strong></span><span class="record-progress">${reached?DIFFS[farDiff].name+' · '+recordProgress(reached):'미도전'}${highest?' · '+DIFFS[highest].name+' 완주':''}${rs.hell?.trueWin?' · 진 엔딩':''}</span>${medalStrip(t)}`;
  b.classList.toggle('true-record',!!rs.hell?.trueWin);b.classList.toggle('clean-true-record',!!rs.hell?.cleanTrueWin);
 }
}
function recordsView(t=recordViewType){
 if(!PROFILE_TYPES.includes(t))return false;
 syncProfile();recordViewType=t;mode='records';showGameShell();sceneReset();
 const a=account.profiles[t],rs=a.records||{},nodes=GROWTH_NODES.filter(n=>!n.portrait||n.portrait===t),rank=nodes.reduce((n,v)=>n+(a[v.id]||0),0);
 modal(`<section class="royal-archive royal-${t}"><div class="eyebrow">ROYAL CHRONICLE</div><h2>공주의 전적</h2><div class="archive-body"><div class="profile-switch">${PROFILE_TYPES.map(k=>`<button aria-pressed="${k===t}" onclick="recordsView('${k}')"><img src="${PORTRAITS[k].base}" alt=""><b>${TYPES[k].name}</b></button>`).join('')}</div>
 <div class="archive-hero"><img src="${PORTRAITS[t].selected}" alt=""><div><small>ROYAL TITLE</small><h3>${recordTitle(t)}</h3><span>개인 최고점 · 무이어하기</span><strong>${a.best.toLocaleString()}</strong><span>성장 ${rank}/26 · ${a.coins.toLocaleString()} 코인</span></div></div>
 <div class="archive-medals">${PROFILE_DIFFS.map(k=>{const r=rs[k]||emptyRecord(),m=RECORD_MEDALS[k];return `<article class="archive-medal ${r.normalWin?'earned':''}" style="--medal:${m.color}">${uiIcon(m.icon,'medal-art')}<div class="medal-copy"><b>${DIFFS[k].name} · ${m.name}</b><small>${r.cleanWin?'✦ 무이어하기 완주':r.normalWin?'완주 · 이어하기 포함 가능':r.reached?'도전 중':'미도전'}</small><span>최고 ${r.best.toLocaleString()} · 도달 ${recordProgress(r.reached)} · 격파 ${recordProgress(r.cleared)}</span></div></article>`}).join('')}</div>
 <div class="archive-secret ${rs.hell?.trueWin?'earned':''}">${uiIcon('special','medal-art')}<div><b>태초의 곤충여제 · 진 엔딩</b><small>${rs.hell?.cleanTrueWin?'✦ 무이어하기 정복':rs.hell?.trueWin?'정복 · 이어하기 포함 가능':'HELL 전용 · 미달성'}</small></div></div>
 <p class="dim archive-note">훈장은 실제 완주 난이도만 인정합니다. 이어하기 사용 시 완주 훈장은 인정되지만 최고점과 무이어하기 표시는 갱신되지 않습니다.${account.legacy.coinsAssigned?' 구기록 '+account.legacy.best.toLocaleString()+'점은 공주 미상으로 별도 보존됩니다.':''}</p></div><button onclick="menu()">돌아가기</button></section>`);
 refresh();return true;
}

// Y44: art-first gallery. Unlocks are derived from settled records, except verified terminal defeat.
const GALLERY_SCENES=[
 {id:'start',name:'첫 비행',condition:'출격 후 코인 정산'},
 {id:'clear',name:'승리의 날개',condition:'스테이지 1 이상 격파 후 정산'},
 {id:'fail',name:'다시 피어날 날',condition:'체력 소진으로 출격 종료'},
 {id:'win',name:'여왕의 귀환',condition:'스테이지 5 완주 후 정산'},
 {id:'trueWin',name:'진정한 여왕',condition:'HELL 곤충여제 격파 후 정산'}
];
let galleryType='M',galleryKind=null;
function galleryEarned(t,k){
 if(!PROFILE_TYPES.includes(t))return false;
 const a=account.profiles[t],rs=Object.values(a.records||{});
 if(k==='start')return rs.some(r=>r.reached>=1);
 if(k==='clear')return rs.some(r=>r.cleared>=1);
 if(k==='fail')return a.galleryFail===true;
 if(k==='win')return rs.some(r=>r.normalWin===true);
 if(k==='trueWin')return a.records?.hell?.trueWin===true;
 return false;
}
function galleryAvailable(t,k){return galleryEarned(t,k)&&!!EVENT_ART[t]?.[k]}
function galleryView(t=galleryType){
 if(!PROFILE_TYPES.includes(t)||!['menu','gallery'].includes(mode))return false;
 syncProfile();sceneReset();keys.clear();pointer=null;galleryType=t;galleryKind=null;mode='gallery';
 $('selector').hidden=true;document.querySelector('.shell').hidden=true;
 const root=$('galleryScreen');root.hidden=false;root.dataset.type=t;
 const total=GALLERY_SCENES.filter(g=>galleryAvailable(t,g.id)).length;
 root.innerHTML=`<div class="gallery-wrap"><header class="gallery-head"><div><small>ROYAL MEMORIES</small><h1>공주의 추억</h1><p>${TYPES[t].name} · ${total} / 5 원화</p></div><button class="gallery-return" onclick="menu()">← 돌아가기</button></header><nav class="gallery-tabs" aria-label="공주 선택">${PROFILE_TYPES.map(k=>`<button aria-pressed="${k===t}" onclick="galleryView('${k}')">${TYPES[k].name}</button>`).join('')}</nav><div class="gallery-grid">${GALLERY_SCENES.map(g=>{const earned=galleryEarned(t,g.id),available=galleryAvailable(t,g.id),exists=!!EVENT_ART[t]?.[g.id];return `<button class="gallery-card" ${available?`onclick="galleryOpen('${g.id}')"`:'disabled'}><span class="gallery-picture">${available?`<img src="${EVENT_ART[t][g.id]}" alt="${g.name}">`:`<span class="gallery-lock" aria-hidden="true">${exists?'◇':'✧'}</span><span>${exists?'미해금':'원화 준비 중'}</span>`}</span><span class="gallery-caption"><strong>${g.name}</strong><small>${available?'감상하기':!exists&&earned?'조건 달성 · 원화 준비 중':g.condition}</small></span></button>`}).join('')}</div><p class="gallery-note">해금은 출격 정산 후 반영됩니다. 과거 전적은 확인 가능한 기록만 계승하며, 잠긴 원화는 표시하지 않습니다.</p></div>`;
 return true;
}
function galleryOpen(k){
 if(mode!=='gallery'||!galleryAvailable(galleryType,k))return false;
 galleryKind=k;const t=galleryType,g=GALLERY_SCENES.find(x=>x.id===k);
 const available=GALLERY_SCENES.filter(x=>galleryAvailable(t,x.id));
 const root=$('galleryScreen');root.innerHTML=`<div class="gallery-viewer"><header><div><small>${TYPES[t].name} · ${available.findIndex(x=>x.id===k)+1} / ${available.length}</small><h2>${g.name}</h2></div><button onclick="galleryBack()">← 목록</button></header><figure id="galleryZoomArea"><img src="${EVENT_ART[t][k]}" alt="${g.name}"></figure><div class="gallery-zoom"><button aria-pressed="false" onclick="galleryZoom(this)">확대 보기</button></div><footer><button onclick="galleryStep(-1)" ${available.length<2?'disabled':''}>← 이전</button><button onclick="galleryBack()">목록</button><button onclick="galleryStep(1)" ${available.length<2?'disabled':''}>다음 →</button></footer></div>`;
 return true;
}
function galleryZoom(b){const f=$('galleryZoomArea');if(mode!=='gallery'||!galleryKind||!f)return;const z=f.classList.toggle('zoomed');b.setAttribute('aria-pressed',String(z));b.textContent=z?'원래 크기':'확대 보기';f.scrollTop=0;f.scrollLeft=0}
function galleryStep(delta){
 if(mode!=='gallery'||!galleryKind)return false;
 const a=GALLERY_SCENES.filter(g=>galleryAvailable(galleryType,g.id)),i=a.findIndex(g=>g.id===galleryKind);
 if(i<0||a.length<2)return false;return galleryOpen(a[(i+delta+a.length)%a.length].id);
}
function galleryBack(){if(mode!=='gallery')return false;if(galleryKind)return galleryView(galleryType);menu();return true}

function selectMenu(){if(!runSettled&&p)runSettled=true;practiceRun=null;focusToggle=false;sceneReset();$('galleryScreen').hidden=true;$('galleryScreen').replaceChildren();mode='menu';keys.clear();pointer=null;closeStep();selectedType=null;focusType=null;hoveredType=null;selectDifficulty='normal';$('selectedHint').textContent='출격할 공주를 선택하세요.';for(const k of Object.keys(TYPES))renderPortrait(k);for(const e of document.querySelectorAll('[data-preview]'))e.classList.remove('active');$('launch').disabled=true;refreshProfileCards();$('selectBest').textContent=Math.max(...PROFILE_TYPES.map(t=>account.profiles[t].best)).toLocaleString();$('selectCoins').textContent=PROFILE_TYPES.reduce((n,t)=>n+account.profiles[t].coins,0).toLocaleString();$('legacyRecord').textContent=account.legacy.coinsAssigned?'구기록 '+account.legacy.best.toLocaleString()+' (공주 미상) · 기존 코인 → 나비공주':'';document.querySelector('.shell').hidden=true;$('selector').hidden=false;}
$('launch').onclick=()=>{if(!selectedType||mode!=='menu')return;openStep(2)};$('selectShop').onclick=()=>{if(mode!=='menu')return;bindProfile(selectedType||focusType||saveOwner);showGameShell();shop()};$('selectSettings').onclick=()=>{showGameShell();settingsView()};$('selectRecords').onclick=()=>{if(mode==='menu')recordsView(selectedType||focusType||saveOwner)};$('selectGallery').onclick=()=>{if(mode==='menu')galleryView(selectedType||focusType||saveOwner)};$('selectPractice').onclick=()=>{if(mode==='menu')practiceSetup()};
// Y60: boss practice uses the real boss engine; never bank rewards or progress.
function practiceSecretAvailable(t){return (account.profiles[t]?.records?.hell?.reached||0)>=6||account.profiles[t]?.records?.hell?.trueWin===true}
function practiceSetup(keep=false){
 if(!canAccessSave()){showSaveStatus();return false}if(!keep)practiceChoice={type:selectedType||focusType||saveOwner,difficulty:'normal',target:0,power:5};
 if(practiceRun&&!runSettled)settle();practiceRun=null;sceneReset();keys.clear();pointer=null;focusToggle=false;showGameShell();mode='practiceSetup';
 practiceRender();return true;
}
function practiceSelect(key,value){if(mode!=='practiceSetup')return;
 if(key==='type'&&PROFILE_TYPES.includes(value))practiceChoice.type=value;
 else if(key==='difficulty'&&DIFFS[value])practiceChoice.difficulty=value;
 else if(key==='target'&&Number.isInteger(value)&&value>=0&&value<=5&&(value!==5||practiceSecretAvailable(practiceChoice.type))){practiceChoice.target=value;if(value===5)practiceChoice.difficulty='hell'}
 else if(key==='power'&&[1,5,8].includes(value))practiceChoice.power=value;
 if(practiceChoice.target===5&&(!practiceSecretAvailable(practiceChoice.type)||practiceChoice.difficulty!=='hell'))practiceChoice.target=4;
 practiceRender(key,value);
}
function practiceRender(key,value){const q=practiceChoice;const btn=(k,v,text,disabled=false)=>`<button type="button" data-practice-key="${k}" data-practice-value="${v}" aria-pressed="${q[k]===v}" ${disabled?'disabled':''} onclick="practiceSelect('${k}',${typeof v==='number'?v:`'${v}'`})">${text}</button>`;
 modal(`<section class="y60-practice"><header><div class="eyebrow">ROYAL TRAINING</div><h2>보스 연습</h2><p>실제 보스 패턴 · 코인 / 전적 / 원화 해금 없음</p></header><div class="y60-practice-body"><div class="y60-practice-art"><img src="${PORTRAITS[q.type].base}" alt="${TYPES[q.type].name}"><strong>${TYPES[q.type].name}</strong><small>현재 영구 성장 적용 · 전투 강화 카드 없음 · 이어하기 없음</small></div><div class="y60-practice-choices"><label>공주</label><div class="y60-options three">${PROFILE_TYPES.map(t=>btn('type',t,TYPES[t].name)).join('')}</div><label>난이도</label><div class="y60-options four">${Object.entries(DIFFS).map(([d,v])=>btn('difficulty',d,v.name)).join('')}</div><label>연습 상대</label><div class="y60-options bosses">${stages.map((v,i)=>btn('target',i,`<small>STAGE ${i+1}</small>${v.boss}`)).join('')}${btn('target',5,practiceSecretAvailable(q.type)?'<small>HELL · TRUE</small>태초의 곤충여제':'<small>잠김 · 실제 도달 후</small>진 최종 보스',!practiceSecretAvailable(q.type))}</div></div><div class="y60-power"><label>시작 파워</label><div class="y60-options three">${[1,5,8].map(v=>btn('power',v,'POWER '+v)).join('')}</div></div></div><footer><button onclick="menu()">← 메인 메뉴</button><button class="primary" id="practiceStart" onclick="startPractice()">연습 시작 ▸</button></footer></section>`);
 const focus=key?$('modal').querySelector(`[data-practice-key="${key}"][data-practice-value="${value}"]`):$('practiceStart');focus?.focus({preventScroll:true});refresh();
}
function startPractice(){if(mode!=='practiceSetup'||document.hidden)return false;const q={...practiceChoice};if(q.target===5&&(q.difficulty!=='hell'||!practiceSecretAvailable(q.type)))return false;activeType=q.type;keys.clear();pointer=null;return start(q.difficulty,q)===true}
function retryPractice(){if(!practiceRun||!['end','pause'].includes(mode)||document.hidden)return false;const q={...practiceRun};if(q.target===5&&!practiceSecretAvailable(q.type))return false;activeType=q.type;keys.clear();pointer=null;return start(q.difficulty,q)===true}
function practiceResult(win){const q=practiceRun;if(!q||runSettled)return;settle();mode='end';sceneReset();sound(win?'clear':'hurt');
 modal(`<section class="y60-practice-result"><div class="eyebrow">PRACTICE · NO REWARD</div><h2>${win?'연습 성공!':'연습 종료'}</h2><p>${TYPES[q.type].name} · ${diffCfg.name} · ${q.target===5?SECRET_NAME:stages[q.target].boss}</p><div class="result-grid">${resultStat('연습 시간',elapsed.toFixed(1)+'초')}${resultStat('그레이즈',graze)}${resultStat('남은 체력',p.hp+'/'+p.maxHP)}${resultStat('정산 / 전적','반영 없음')}</div><button class="primary" id="practiceRetry" onclick="retryPractice()">같은 보스 다시 연습</button><button onclick="practiceSetup(true)">연습 상대 변경</button><button onclick="menu()">메인 메뉴</button>${win?'':deathReviewHTML()}</section>`);$('practiceRetry')?.focus({preventScroll:true});refresh();
}
window.addEventListener('keydown',e=>{if(mode==='menu'&&!$('selector').hidden&&document.activeElement===$('selectPractice')&&['Enter','Space'].includes(e.code)){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)practiceSetup();return}if(mode!=='practiceSetup'&&!(mode==='end'&&practiceRun))return;if(!['Tab','Enter','Space'].includes(e.code))return;const bs=padButtons($('modal'));if(!bs.length)return;e.preventDefault();e.stopImmediatePropagation();if(e.code==='Tab'){let i=bs.indexOf(document.activeElement);bs[i<0?(e.shiftKey?bs.length-1:0):(i+(e.shiftKey?-1:1)+bs.length)%bs.length].focus()}else if(!e.repeat&&bs.includes(document.activeElement))document.activeElement.click()},true);
function settingsView(){sceneReset();mode='settings';modal(`<div class="eyebrow">DISPLAY SETTINGS</div><h2>설정</h2><h3>피격 판정 표시</h3><p>쉬움: ON 기본 · 보통: OFF 기본<br>어려움 · 헬: OFF 고정<br>쉬움과 보통은 출격 중 일시정지에서 변경할 수 있습니다.</p><button onclick="showControlSettings('menu')">키보드 · 게임패드 조작 설정</button>${bgmSettings()}${sceneSettings()}<p class="dim">계정 백업은 현재 정산된 코인과 강화 정보만 내보냅니다. 전투 복구 및 자동 가져오기는 지원하지 않습니다.</p><button onclick="exportRecovery()">계정 백업 내보내기 (JSON)</button><button onclick="menu()">돌아가기</button>`);refresh()}
function hitboxVisible(){return ['easy','normal'].includes(runDifficulty)&&hitboxPref==='always'}
function setHitbox(v){if(mode!=='pause'||!['easy','normal'].includes(runDifficulty)||!['always','off'].includes(v))return false;hitboxPref=v;pauseView();return true}
function hitboxPauseHTML(){const allowed=['easy','normal'].includes(runDifficulty);return `<button ${allowed?'':'disabled'} aria-pressed="${hitboxVisible()}" onclick="setHitbox('${hitboxVisible()?'off':'always'}')">피격 판정 ${hitboxVisible()?'ON':'OFF'}${allowed?'':' · 난이도 고정'}</button>`}
window.addEventListener('keydown',e=>{if(mode!=='menu'||$('selector').hidden||e.repeat)return;const left=['ArrowLeft','KeyA'].includes(e.code),right=['ArrowRight','KeyD'].includes(e.code),ok=['Enter','Space'].includes(e.code);if(!left&&!right&&!ok&&e.code!=='Escape')return;if(e.code==='Escape'){if(selectStep===3)openStep(2);else if(selectStep===2)closeStep();else{selectedType=focusType=null;for(const k of Object.keys(TYPES))renderPortrait(k);for(const el of document.querySelectorAll('[data-preview]'))el.classList.remove('active');$('launch').disabled=true;$('selectedHint').textContent='출격할 공주를 선택하세요.'}return}e.preventDefault();if(selectStep===2){if(left||right){let a=Object.keys(DIFFS);setDifficulty(a[(a.indexOf(selectDifficulty)+(left?-1:1)+4)%4])}else if(ok)openStep(3);return}if(selectStep===3){if(ok)$('stepStart').click();return}if(left||right){let a=Object.keys(TYPES),i=a.indexOf(focusType||selectedType);focusType=a[((i<0?(left?0:-1):i)+(left?-1:1)+3)%3];for(const k of a)renderPortrait(k,k===focusType?'hover':'base');portraitGrid.querySelector(`[data-type="${focusType}"]`).focus({preventScroll:true});return}if(ok){if(focusType)selectType(focusType);else if(!selectedType)selectType('M');openStep(2)}});
const POWER_BUDGET=[1,2.2,3.3,4.4,5.5,6.6,7.7,9];
function powerBudget(power){return POWER_BUDGET[clamp(Math.floor(power),1,8)-1]}
function shotCount(power,type){return 1+Math.floor(power/2)*2+(type==='W'?2:0)}
// Preserve the damage of existing lanes when new lanes unlock.
const SHOT_WEIGHTS={};
for(const type of Object.keys(TYPES)){
 const levels=[];let lanes=type==='W'?[.25,.5,.25]:[1];levels.push(lanes.slice());
 for(let power=2;power<=8;power++){
   const delta=powerBudget(power)-powerBudget(power-1),n=shotCount(power,type);
   if(n>lanes.length){const extra=(n-lanes.length)/2;lanes=[...Array(extra).fill(delta/(2*extra)),...lanes,...Array(extra).fill(delta/(2*extra))]}
   else lanes=lanes.map(w=>w+delta/n);
   levels.push(lanes.slice());
 }
 SHOT_WEIGHTS[type]=levels;
}
function shotWeight(power,type,i){return SHOT_WEIGHTS[type][clamp(Math.floor(power),1,8)-1][i]}
function shotAngle(i,n,precise,type,power=5){
 if(n<=1)return 0;
 const steps={M:[.0775,.02125],W:[.098,.021],S:[.03,.01075]};
 return (i-(n-1)/2)*steps[type][precise?1:0];
}
let previewPrecise=false,previewTime=0;function drawPreviews(now){if(mode!=='menu'||$('selector').hidden)return;if(now-previewTime<33)return;previewTime=now;for(const [k,v] of Object.entries(TYPES)){let c=$('pv'+k),g=c.getContext('2d');g.clearRect(0,0,c.width,c.height);let n=shotCount(5,k);for(let row=0;row<5;row++){let dist=(now*.055+row*15)%75;for(let i=0;i<n;i++){let a=shotAngle(i,n,previewPrecise,k,5),x=50+(i-(n-1)/2)*.7+Math.sin(a)*dist,y=66-dist*Math.cos(a);if(SHOT_ART.complete&&SHOT_ART.naturalWidth===2048){const f=shotArtFrame({vx:Math.sin(a),vy:-Math.cos(a)});g.drawImage(SHOT_ART,f*64,'MWS'.indexOf(k)*64,64,64,x-7,y-7,14,14)}else{g.strokeStyle=v.color;g.lineWidth=2.5;g.beginPath();g.moveTo(x,y);g.lineTo(x-Math.sin(a)*7,y+Math.cos(a)*7);g.stroke();g.fillStyle='#fff';g.fillRect(x-0.6,y-1,1.2,2)}}}drawPrincess(g,k,50,61,now/1000,0,0,26);}}

let lastHudTime=-Infinity,lastHudState='';
function hudDue(now){const m=enemies.find(e=>e.mid&&!e.dead&&!e.withdraw),b=boss||m;
 const state=[mode,stage,secretState,b?b.secret?'secret':boss?'boss':'mid':'none',b?.phase,b?.weak,!!(b?.lock>0),hazards.length,p?.hp,p?.shield,p?.bombs,p?.power,continuesLeft].join('|');
 if(state!==lastHudState||now-lastHudTime>=49){lastHudState=state;lastHudTime=now;return true}return false}

// YARU36: Gamepad API. Standard mapping; unlabelled sticks use the same numeric layout as a best effort.
// Y63: local per-account input preferences; menu navigation remains standard.
const CONTROL_NAMES={up:'위 이동',down:'아래 이동',left:'왼쪽 이동',right:'오른쪽 이동',focus:'집중 사격',bomb:'폭탄',slow:'슬로우',special:'특수기',pause:'일시정지'};
const DEFAULT_KEYS={up:['ArrowUp','KeyW'],down:['ArrowDown','KeyS'],left:['ArrowLeft','KeyA'],right:['ArrowRight','KeyD'],focus:['ShiftLeft','ShiftRight'],bomb:['KeyZ'],slow:['KeyX'],special:['KeyC'],pause:['Escape']};
const DEFAULT_PAD={up:12,down:13,left:14,right:15,focus:4,bomb:2,slow:3,special:5,pause:9};
const keyLabel=k=>({ArrowUp:'↑',ArrowDown:'↓',ArrowLeft:'←',ArrowRight:'→',ShiftLeft:'Shift',ShiftRight:'Shift',Escape:'Esc',Space:'Space',ControlLeft:'Ctrl(L)',ControlRight:'Ctrl(R)',AltLeft:'Alt(L)',AltRight:'Alt(R)'})[k]||k.replace(/^Key|^Digit/,'');
const padLabel=i=>['A','B','X','Y','LB','RB','LT','RT','Back','Start','L3','R3','D↑','D↓','D←','D→','Home'][i]||'B'+i;
function freshControls(){return {keyboard:Object.fromEntries(Object.entries(DEFAULT_KEYS).map(([k,v])=>[k,[...v]])),pad:{...DEFAULT_PAD},focusMode:'hold'}}
function loadControls(){const c=freshControls();try{const v=JSON.parse(window.BQStorage.getItem('bq_controls_y63')||'null');if(v){for(const a of Object.keys(CONTROL_NAMES)){if(Array.isArray(v.keyboard?.[a])&&v.keyboard[a].length>=1&&v.keyboard[a].length<=2&&v.keyboard[a].every(k=>typeof k==='string'&&/^[A-Za-z0-9]{1,24}$/.test(k)))c.keyboard[a]=v.keyboard[a];if(Number.isInteger(v.pad?.[a])&&v.pad[a]>=0&&v.pad[a]<=63)c.pad[a]=v.pad[a]}if(v.focusMode==='toggle')c.focusMode='toggle';if(new Set(Object.values(c.keyboard).flat()).size!==Object.values(c.keyboard).flat().length||new Set(Object.values(c.pad)).size!==9)return freshControls()}}catch{}return c}
let controlConfig=loadControls(),controlDevice='keyboard',controlOrigin='menu',controlCapture=null,lastControlDevice='keyboard',lastControlLabels='',bossConfirmUntil=0;
function actionKey(a,code){return controlConfig.keyboard[a].includes(code)}
function actionHeld(a){return controlConfig.keyboard[a].some(k=>keys.has(k))}
function saveControls(){try{window.BQStorage.setItem('bq_controls_y63',JSON.stringify(controlConfig))}catch{}keys.clear();focusToggle=false;padReset();lastControlLabels='';syncControlLabels()}
function controlHint(a){return lastControlDevice==='pad'?padLabel(controlConfig.pad[a]):[...new Set(controlConfig.keyboard[a].map(keyLabel))].join('/')}
function hudControl(a){const h=lastControlDevice==='pad'?padLabel(controlConfig.pad[a]):keyLabel(controlConfig.keyboard[a][0]);return h.length<=2?h:'·'}
function syncControlLabels(){const signature=lastControlDevice+JSON.stringify(controlConfig);if(signature===lastControlLabels)return;lastControlLabels=signature;for(const [a,suffix,name] of [['bomb','Bomb','폭탄'],['slow','Slow','슬로우'],['special','Special','특수기'],['focus','Focus','집중 사격']])for(const prefix of ['m','b']){const b=$(prefix+suffix);if(!b)continue;const label=b.querySelector('span:not(.focus-reticle)');if(label)label.textContent=(prefix==='m'&&a==='focus'?'집중':name);let h=b.querySelector('.key-hint');if(!h){h=document.createElement('small');h.className='key-hint';b.querySelector('b').before(h)}h.textContent='['+controlHint(a)+']';b.setAttribute('aria-label',name+' '+controlHint(a))}for(const id of ['bPause','pauseMobile']){const b=$(id);if(b){b.textContent=id==='bPause'?controlHint('pause')+' · 정지':'Ⅱ '+controlHint('pause');b.setAttribute('aria-label','일시정지 '+controlHint('pause'))}}const t=$('controlSummary');if(t)t.textContent=`이동 ${['up','left','down','right'].map(controlHint).join(' · ')} / 드래그 · 집중 ${controlHint('focus')} (${controlConfig.focusMode==='hold'?'누르는 동안':'토글'}) · 슬로우는 시간 감속 / 자동 사격`}
function showControlSettings(origin=controlOrigin){controlOrigin=origin;controlCapture=null;mode='controls';keys.clear();pointer=null;modal(`<div class="eyebrow">CONTROL SETTINGS</div><h2>조작 설정</h2><div class="settings-row"><button aria-pressed="${controlDevice==='keyboard'}" onclick="controlDevice='keyboard';showControlSettings()">키보드</button><button aria-pressed="${controlDevice==='pad'}" onclick="controlDevice='pad';showControlSettings()">게임패드</button></div><p class="dim">전투 키 변경 · 메뉴 방향키/Enter/ESC, 패드 A/B는 유지.<br>${controlDevice==='pad'?'스틱 이동 유지 · 버튼 지정 가능':'기존 키를 누르면 다른 기능과 교체됩니다.'}</p><div class="control-bindings">${Object.entries(CONTROL_NAMES).map(([a,n])=>`<div><span>${n}</span><button onclick="captureControl('${a}',0)">${controlDevice==='pad'?padLabel(controlConfig.pad[a]):keyLabel(controlConfig.keyboard[a][0])}</button>${controlDevice==='keyboard'?`<button onclick="captureControl('${a}',1)">${controlConfig.keyboard[a][1]?keyLabel(controlConfig.keyboard[a][1]):'보조 +'}</button>`:''}</div>`).join('')}</div><p id="controlCaptureStatus" role="status" class="dim">원하는 항목을 눌러 키를 지정하세요.</p><div class="settings-row"><button aria-pressed="${controlConfig.focusMode==='hold'}" onclick="controlConfig.focusMode='hold';saveControls();showControlSettings()">집중 누르기</button><button aria-pressed="${controlConfig.focusMode==='toggle'}" onclick="controlConfig.focusMode='toggle';saveControls();showControlSettings()">집중 토글</button></div><div class="settings-row"><button onclick="controlConfig=freshControls();saveControls();showControlSettings()">기본값 복원</button><button onclick="leaveControls()">저장 · 돌아가기</button></div>`);}
function captureControl(a,slot){if(!CONTROL_NAMES[a])return;controlCapture={device:controlDevice,a,slot,ready:false};keys.clear();$('controlCaptureStatus').textContent=CONTROL_NAMES[a]+' — 새 '+(controlDevice==='pad'?'패드 버튼':'키')+'를 누르세요. (취소: 아래 버튼)';const b=document.createElement('button');b.textContent='입력 취소';b.onclick=()=>showControlSettings();$('controlCaptureStatus').append(' ',b)}
function assignControl(v){const c=controlCapture;if(!c)return;const a=c.a;if(c.device==='keyboard'){if(!/^[A-Za-z0-9]{1,24}$/.test(v)||['Tab','MetaLeft','MetaRight','AltLeft','AltRight','CapsLock','ContextMenu'].includes(v)||/^F\d+$/.test(v)){ $('controlCaptureStatus').textContent='브라우저 예약 키입니다. 다른 키를 선택하세요.';return}const arr=controlConfig.keyboard[a],slot=Math.min(c.slot,arr.length),old=arr[slot];if(arr.includes(v)){showControlSettings();return}const other=Object.keys(CONTROL_NAMES).find(k=>k!==a&&controlConfig.keyboard[k].includes(v));if(other){const b=controlConfig.keyboard[other],j=b.indexOf(v);if(old)b[j]=old;else if(b.length>1)b.splice(j,1);else{$('controlCaptureStatus').textContent='해당 키는 다른 기능의 유일한 키입니다. 기본 키를 먼저 변경하세요.';return}}arr[slot]=v;}else{const old=controlConfig.pad[a],other=Object.keys(CONTROL_NAMES).find(k=>k!==a&&controlConfig.pad[k]===v);if(other)controlConfig.pad[other]=old;controlConfig.pad[a]=v}saveControls();showControlSettings()}
function leaveControls(){controlCapture=null;keys.clear();padReset();if(controlOrigin==='pause'){mode='pause';pauseView()}else settingsView()}
function bossConfirmActive(){return mode==='briefing'&&!!$('modal').querySelector('[data-encounter="boss"],[data-encounter="secret"]')}
function bossConfirmBlocked(){return bossConfirmActive()&&performance.now()<bossConfirmUntil}
function armBossConfirm(){bossConfirmUntil=performance.now()+500;const b=$('cinemaGo');if(!b)return;b.disabled=true;b.textContent='잠시 후 아무 키나 누르세요';setTimeout(()=>{if(b.isConnected&&bossConfirmActive()&&!bossConfirmBlocked()){b.disabled=false;b.textContent='아무 키나 · 전투 시작 ▶'}},510)}
window.addEventListener('keydown',e=>{if(mode==='controls'){if(controlCapture?.device==='keyboard'){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat&&!e.metaKey&&!e.altKey)assignControl(e.code);return}if(e.code==='Escape'){e.preventDefault();e.stopImmediatePropagation();if(controlCapture)showControlSettings();else leaveControls()}e.stopImmediatePropagation();return}if($('bqRankDialog')?.open){e.stopImmediatePropagation();return}if(bossConfirmActive()&&e.code!=='Tab'&&!e.metaKey&&!e.altKey){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat&&!bossConfirmBlocked())confirmSortie();return}if(mode==='play'){if(lastControlDevice!=='keyboard'){lastControlDevice='keyboard';syncControlLabels()}if(Object.values(controlConfig.keyboard).some(v=>v.includes(e.code)))e.preventDefault()}},true);

const PAD_DEAD=.22;
let padIndex=null,padId='',padReady=false,padMode='',padPrev=[],padDir='',padX=0,padY=0,padFocus=false,padSuspended=false;
function padReset(){padReady=false;padPrev=[];padDir='';padX=padY=0;padFocus=false}
function padStatus(message){for(const id of ['padStatus','padStatusSide']){const e=$(id);if(e&&e.textContent!==message)e.textContent=message}}
function padDisconnect(){if(padIndex===null)return;lastControlDevice='keyboard';syncControlLabels();padIndex=null;padId='';padReset();padStatus('패드 미연결 · 키보드/터치 사용');if(mode==='play'){pause();const note=document.createElement('p');note.className='dim';note.textContent='게임패드 연결이 해제됐습니다. 재연결하거나 키보드·터치로 계속할 수 있습니다.';$('modal').querySelector('h2')?.after(note)}}
function padAxis(g,i){const x=Number(g.axes?.[i]);return Number.isFinite(x)?clamp(x,-1,1):0}
function padRead(g){
 const down=Array.from({length:Math.max(17,g.buttons?.length||0)},(_,i)=>{let b=g.buttons?.[i];return !!(b?.pressed||Number(b?.value??b)>.5)});
 let x=padAxis(g,0),y=padAxis(g,1),m=Math.hypot(x,y);
 if(m<=PAD_DEAD)x=y=0;else{const mag=(Math.min(1,m)-PAD_DEAD)/(1-PAD_DEAD);x=x/m*mag;y=y/m*mag}
 const mkeys=mode==='play'?controlConfig.pad:DEFAULT_PAD;if(down[mkeys.up]||down[mkeys.down]||down[mkeys.left]||down[mkeys.right]){x=Number(!!down[mkeys.right])-Number(!!down[mkeys.left]);y=Number(!!down[mkeys.down])-Number(!!down[mkeys.up]);const l=Math.hypot(x,y);if(l>1){x/=l;y/=l}}
 const dir=Math.max(Math.abs(x),Math.abs(y))<.45?'':Math.abs(x)>=Math.abs(y)?(x<0?'left':'right'):(y<0?'up':'down');
 return {down,x,y,dir,neutral:Math.hypot(x,y)<.001&&!down.some(Boolean)}
}
function padKey(code){window.dispatchEvent(new KeyboardEvent('keydown',{code,bubbles:true,cancelable:true}))}
function padButtons(root){return Array.from(root.querySelectorAll('button,.y59-guide summary')).filter(b=>!b.disabled&&!b.hidden&&b.getClientRects().length&&getComputedStyle(b).visibility!=='hidden')}
function padNavigate(root,dir,confirm){
 const a=padButtons(root);if(!a.length)return;let i=a.indexOf(document.activeElement);
 if(dir){const delta=dir==='left'||dir==='up'?-1:1;i=i<0?(delta<0?a.length-1:0):(i+delta+a.length)%a.length;a[i].focus({preventScroll:true});a[i].scrollIntoView({block:'nearest',inline:'nearest'});}
 else if(confirm){a[Math.max(0,i)].click()}
}
function padMenu(dir,ok,back){
 if(back){if(selectStep>1)padKey('Escape');else if(['selectShop','selectSettings','selectRecords','selectGallery','selectPractice'].includes(document.activeElement?.id))document.activeElement.blur();else padKey('Escape');return}
 if(selectStep===2){if(dir==='left'||dir==='right')padKey(dir==='left'?'ArrowLeft':'ArrowRight');else if(dir==='up'||dir==='down')padKey(dir==='up'?'ArrowLeft':'ArrowRight');else if(ok)$('stepNext').click();return}
 if(selectStep===3){if(ok)$('stepStart').click();return}
 if(dir==='up'||dir==='down'){const a=[$('selectShop'),$('selectSettings'),$('selectRecords'),$('selectGallery'),$('selectPractice')],i=a.indexOf(document.activeElement);a[i<0?0:(i+(dir==='up'?-1:1)+a.length)%a.length].focus({preventScroll:true});return}
 if(dir==='left'||dir==='right'){if(['selectShop','selectSettings','selectRecords','selectGallery','selectPractice'].includes(document.activeElement?.id))document.activeElement.blur();padKey(dir==='left'?'ArrowLeft':'ArrowRight');return}
 if(ok){const el=document.activeElement;if(['selectShop','selectSettings','selectRecords','selectGallery','selectPractice'].includes(el?.id)&&!el.disabled)el.click();else padKey('Enter')}
}
function pollGamepad(){
 let pads;try{pads=Array.from(navigator.getGamepads?.()||[]).filter(g=>g&&g.connected!==false)}catch{pads=[]}
 let g=padIndex===null?null:pads.find(q=>q.index===padIndex&&q.id===padId);
 if(padIndex!==null&&!g){padDisconnect();return}
 if(!g){g=pads[0];if(!g)return;padIndex=g.index;padId=g.id;padReset();padStatus(g.mapping==='standard'?'게임패드 연결 · 표준 매핑':'조이스틱 연결 · 기본 버튼 매핑(기기별 상이)')}
 if(padSuspended||document.hidden){padReset();return}
 if(padMode!==mode){padMode=mode;padReset()}
 const q=padRead(g);
 if(mode==='controls'&&controlCapture?.device==='pad'){if(!q.down.some(Boolean)){controlCapture.ready=true;return}if(controlCapture.ready){const i=q.down.findIndex(Boolean);if(i>=0)assignControl(i)}return}
 if(mode==='briefing'&&bossConfirmBlocked()){padReset();return}
 if(!padReady){if(q.neutral)padReady=true;padPrev=q.down;padDir=q.dir;return}
 const previous=padPrev,pressed=i=>q.down[i]&&!previous[i],direction=q.dir!==padDir?q.dir:'';if(mode==='play'&&!q.neutral&&lastControlDevice!=='pad'){lastControlDevice='pad';syncControlLabels()}
 padPrev=q.down;padDir=q.dir;
 padX=mode==='play'?q.x:0;padY=mode==='play'?q.y:0;padFocus=mode==='play'&&q.down[controlConfig.pad.focus];
 if(mode==='play'){
  if(pressed(controlConfig.pad.pause)){pause();padReset();return}
  if(pressed(controlConfig.pad.focus)&&controlConfig.focusMode==='toggle')toggleFocus();
  if(pressed(controlConfig.pad.bomb))bomb();if(pressed(controlConfig.pad.slow))slow();if(pressed(controlConfig.pad.special))special();
 }else if(mode==='menu'&&!$('selector').hidden){padMenu(direction,pressed(0),pressed(1))}
 else if(mode==='gallery'){if(pressed(1)){galleryBack();padReset();return}if(galleryKind&&(direction==='left'||direction==='right'))galleryStep(direction==='left'?-1:1);else if(direction||pressed(0))padNavigate($('galleryScreen'),direction,pressed(0));}
 else if(!$('overlay').hidden){
  if(mode==='briefing'&&((bossConfirmActive()&&(direction||q.down.some((v,i)=>v&&!previous[i])))||(!bossConfirmActive()&&pressed(0)&&!document.activeElement?.matches('.y59-guide summary')))){confirmSortie();padReset();return}
  if(mode==='end'&&resultCinema&&(pressed(0)||pressed(1))&&!(pressed(0)&&document.activeElement?.matches('.y59-guide summary'))){skipResultCinema();padReset();return}
  if(mode==='pause'&&(pressed(controlConfig.pad.pause)||pressed(1))){resume();padReset();return}
  if(mode==='end'&&practiceRun&&pressed(1)){practiceSetup(true);padReset();return}
  if(mode==='controls'&&pressed(1)){leaveControls();padReset();return}
  if((mode==='shop'||mode==='settings'||mode==='records'||mode==='practiceSetup')&&pressed(1)){menu();padReset();return}
  if(direction||pressed(0))padNavigate($('modal'),direction,pressed(0));
 }
}
function padMovement(){return mode==='play'&&padMode==='play'&&padReady&&!padSuspended&&!document.hidden?[padX,padY]:[0,0]}
function padPrecision(){return mode==='play'&&padMode==='play'&&padReady&&!padSuspended&&!document.hidden&&padFocus}
window.addEventListener('gamepaddisconnected',e=>{if(e.gamepad?.index===padIndex)padDisconnect()});
window.addEventListener('blur',()=>{padSuspended=true;padReset()});
window.addEventListener('focus',()=>{padSuspended=false;padReset()});
document.addEventListener('visibilitychange',()=>{padReset()});

let prev=performance.now(),acc=0;function loop(now){let real=Math.max(.001,(now-prev)/1000);prev=now;frameFPS=frameFPS*.95+Math.min(240,1/real)*.05;pollGamepad();bgmTick();if(mode==='play'){acc+=Math.min(.067,real);let steps=0;while(acc>=1/120&&steps++<8&&mode==='play'){acc-=1/120;update(1/120)}}else acc=0;if(mode==='gallery'){}else if(!$('selector').hidden){drawPreviews(now)}else{draw(!hudDue(now))}updateSceneToast();tickResultCinema(now);uiT+=real;if(uiT>.15){uiT=0;refresh()}requestAnimationFrame(loop)}if(DEV_MODE){let el=document.createElement('div');el.id='combatDev';Object.assign(el.style,{position:'fixed',bottom:'0',left:'0',right:'0',zIndex:'999',background:'#101522ee',color:'#fff',font:'12px monospace',padding:'6px',pointerEvents:'none'});document.body.appendChild(el);
let tools=document.createElement('div');Object.assign(tools.style,{position:'fixed',top:'4px',left:'4px',zIndex:'9999',background:'#12172bee',padding:'5px',color:'white',font:'12px system-ui',borderRadius:'6px'});
tools.innerHTML='<select aria-label="탄막 패턴" id="devPatternSelect">'+Object.entries(PATTERNS1).map(([k,v])=>'<option value="'+k+'">'+v.name+'</option>').join('')+'</select> <select id="devPatternDifficulty" aria-label="연습 난이도">'+Object.entries(DIFFS).map(([k,v])=>'<option value="'+k+'"'+(k==='normal'?' selected':'')+'>'+v.name+'</option>').join('')+'</select> <select id="devStage" aria-label="연습 스테이지"><option value="0">STAGE 1</option><option value="1">STAGE 2</option><option value="2">STAGE 3</option><option value="3">STAGE 4</option><option value="4">STAGE 5</option></select> <button id="devStageGo">스테이지 연습</button> <button id="devPatternGo">패턴 연습</button> <button id="devMidGo">중간 보스</button> <button id="devBossGo">메인 보스</button> <button id="devSecretGo">진 최종 보스 (HELL)</button> <button id="devPatternExit">종료</button>';
document.body.appendChild(tools);$('devStageGo').onclick=()=>window.BQCombat.startStage(+$('devStage').value,$('devPatternDifficulty').value);$('devPatternGo').onclick=()=>window.BQCombat.startPattern($('devPatternSelect').value,$('devPatternDifficulty').value);$('devPatternExit').onclick=()=>window.BQCombat.stopPattern();$('devMidGo').onclick=()=>window.BQCombat.startBoss('mid',$('devPatternDifficulty').value,+$('devStage').value);$('devBossGo').onclick=()=>window.BQCombat.startBoss('main',$('devPatternDifficulty').value,+$('devStage').value);$('devSecretGo').onclick=()=>window.BQCombat.startSecret();
window.BQCombat={snapshot:combatSnapshot,plan:WAVE1,plans:STAGE_PLANS,history:()=>stageHistory.slice(),patterns:PATTERNS1,
 startStage(n,d="normal"){if(!canAccessSave())return false;start(d);if(Number.isInteger(n)&&n>0&&n<stages.length){beginStage(n);stageHistory=[];p.power=8;}},
 startPattern(id,d='normal'){if(!canAccessSave()||!PATTERNS1[id])return;$('devPatternSelect').value=id;$('devPatternDifficulty').value=DIFFS[d]?d:'normal';start(d);stageT=0;waveCursor=WAVE1.length;bossSpawned=true;enemies=[];boss=null;bullets=[];shots=[];p.inv=0;devPattern={id,t:0,fire:.35,volley:0};},
 startBoss(kind,d='normal',n=0){if(!canAccessSave())return;this.startStage(n,d);p.power=kind==='mid'&&n===0?4:8;waveCursor=plan().waves.length;bossSpawned=true;enemies=[];bullets=[];if(kind==='mid'){stageT=plan().midAt;waveSpawn1([stageT,'mid',1,'center'])}else{stageT=plan().bossAt;spawnBoss()}},
 startSecret(){if(!canAccessSave())return;this.startStage(4,'hell');p.power=8;waveCursor=plan().waves.length;bossSpawned=true;secretState='pending';spawnSecret();},
 stopPattern(){devPattern=null;menu()},
 state(){return {x:p?.x,y:p?.y,bullets:bullets.map(b=>({x:b.x,y:b.y,a:b.a,v:b.v,r:b.r,curve:b.curve})),enemies:enemies.map(e=>({x:e.x,y:e.y,r:e.r})),boss:boss&&{x:boss.x,y:boss.y,hp:boss.hp},stats:combatSnapshot()}}};}menu();$('music').textContent='BGM '+(musicOn?'ON':'OFF');$('sfx').textContent='효과음 '+(sfxOn?'ON':'OFF');refresh();initSaveSession();requestAnimationFrame(loop);
