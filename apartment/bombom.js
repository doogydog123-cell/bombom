import {intro,restoreNotice} from '../checkpoint.js';

const keys=['dreamhouse.dx.master.v021','dreamhouse.dx.master.v021.bak','dreamhouse.dx.master.v020','dreamhouse.dx.master.v020.bak','dreamhouse.dx.master.v019','dreamhouse.dx.master.v019.bak','dreamhouse.dx.expert.v018','dreamhouse.dx.expert.v018.bak','dreamhouse.dx.hard.v017','dreamhouse.dx.hard.v017.bak','dreamhouse.dx.normal.v016','dreamhouse.dx.normal.v016.bak','dreamhouse.dx.beginner.v015','dreamhouse.dx.beginner.v015.bak'];
const gate=document.createElement('div');gate.style.cssText='position:fixed;inset:0;z-index:2147483647;background:#10151e;color:white;display:grid;place-items:center;text-align:center;font:16px system-ui;padding:20px';gate.innerHTML='<div style="max-width:400px"><h2>BOMBOM GAMES</h2><p id="bbMessage">계정 저장 확인 중…</p><a href="../" style="color:#e7bf76">메인 페이지로 돌아가기</a><p><button id="bbRetry" hidden>다시 시도</button></p></div>';document.body.append(gate);
const msg=gate.querySelector('#bbMessage');gate.querySelector('#bbRetry').onclick=()=>location.reload();
const original=[...document.body.children].filter(x=>x!==gate&&x.tagName!=='SCRIPT');original.forEach(x=>x.inert=true);
const status=document.getElementById('bbApartmentStatus');status.textContent='클라우드 연결';status.title='클릭하면 저장 상태 확인 및 수동 동기화';
const config={apiKey:"AIzaSyCZt_8RUuoGWoZ0oB7wXxGAZIb5M5N_aKw",authDomain:"bombom-games.firebaseapp.com",projectId:"bombom-games",storageBucket:"bombom-games.firebasestorage.app",messagingSenderId:"906260317001",appId:"1:906260317001:web:e289435785ec4ec0c55098"};
const params=new URLSearchParams(location.search);
const qa=params.get('qa')==='1', guest=qa||params.get('guest')==='1';
const home=guest?'../index.html?guest=1':'../index.html';
gate.querySelector('a').href=home;
const $id=id=>document.getElementById(id);
const display=t=>t?new Date(t).toLocaleTimeString('ko-KR'):'기록 없음';
const interval=300000, limit=6*1024*1024;
let profile=qa?'qa':'guest',uid,auth,db,f,ref,revision=0,ack=null,serverTime=0;
let current=null,historyDB,started=false,locked=false,leaving=false,conflict=false;
let pending,manualAt=0,due=0,problem='',localError=false,backupError=false;
const primary=keys[0], slot=()=> 'apartment:106:'+profile;
const dialog=document.createElement('dialog');
dialog.id='saveDialog106';
document.body.append(dialog);
dialog.onclose=()=>{if(!dialog.open)window.apartmentPaused=false};
function menu(title,body,actions){
  window.apartmentPaused=true;
  dialog.replaceChildren();
  for(const [tag,value] of [['strong',title],['p',body]]){
    const node=document.createElement(tag);node.textContent=value;dialog.append(node);
  }
  for(const [label,fn] of actions){
    const button=document.createElement('button');button.textContent=label;
    button.onclick=async()=>{
      if(!fn){dialog.close();return}
      try{button.disabled=true;await fn()}catch(e){alert(e.message)}finally{button.disabled=false}
    };
    dialog.append(button);
  }
  if(!dialog.open)dialog.showModal();
}
function openHistory(){
  return new Promise((resolve,reject)=>{
    const req=indexedDB.open('apartment-history-106',1);
    req.onupgradeneeded=()=>req.result.createObjectStore('copies');
    req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);
  });
}
function archive(previous,next){
  if(!historyDB)return;
  const year=1+Math.floor(JSON.parse(next.raw).clock/691200);
  const oldYear=previous&&1+Math.floor(JSON.parse(previous.raw).clock/691200);
  const tx=historyDB.transaction('copies','readwrite'),store=tx.objectStore('copies');
  tx.onabort=()=>{backupError=true};
  const req=store.get(profile);
  req.onsuccess=()=>{
    const h=req.result||{recent:[],years:[]};
    if(previous)h.recent=[previous,...h.recent.slice(0,2)];
    if(year!==oldYear)h.years=[{...next,year},...h.years.filter(x=>x.year!==year).slice(0,2)];
    store.put(h,profile);
  };
}
function persist(raw){
  if(locked)throw Error('계정 변경으로 저장 중지');
  if(current?.raw===raw&&current.revision===revision&&!localError)return;
  const next={raw,revision,time:Date.now(),dirty:!guest&&ack!==raw};
  try{localStorage.setItem(slot(),JSON.stringify(next));localError=false}
  catch(e){localError=true;throw e}
  if(current?.raw!==raw)try{archive(current,next)}catch{backupError=true}
  current=next;
}
function installStorage(raw,legacy){
  const data=new Map();
  if(raw)data.set(primary,raw);
  if(legacy)for(const k of keys)if(legacy[k])data.set(k,legacy[k]);
  window.apartmentStorage={
    getItem:k=>keys.includes(k)?data.get(k)??null:localStorage.getItem(k),
    setItem(k,v){
      if(!keys.includes(k))return localStorage.setItem(k,v);
      if(k===primary)persist(v);
      data.set(k,v);
    },
    removeItem(k){
      if(!keys.includes(k))return localStorage.removeItem(k);
      data.delete(k);
    }
  };
}
function ensureAccount(){
  if(locked||!uid||auth.currentUser?.uid!==uid)throw Error('로그인 상태 변경');
}
async function connect(){
const base='https://www.gstatic.com/firebasejs/11.10.0/';const [app,a,ff]=await Promise.all([import(base+'firebase-app.js'),import(base+'firebase-auth.js'),import(base+'firebase-firestore.js')]);f=ff;const instance=app.initializeApp(config);auth=a.getAuth(instance);db=f.getFirestore(instance);await a.setPersistence(auth,a.browserLocalPersistence);
  await auth.authStateReady();
  const user=auth.currentUser;
  if(!user||user.isAnonymous||!user.providerData.some(p=>p.providerId==='google.com'))throw Error('메인에서 Google로 로그인해 주세요.');
  uid=user.uid;profile='user:'+uid;
  ref=f.doc(db,'users',uid,'saves','apartment-profile-v1');
  a.onAuthStateChanged(auth,u=>{
    if(u?.uid===uid)return;
    if(started)window.game.saveGame(false);
    locked=true;window.apartmentPaused=true;
    location.replace(home);
  });
}
async function transform(bytes,stream){
  const reader=new Blob([bytes]).stream().pipeThrough(stream).getReader();
  let size=0;const parts=[];
  for(;;){
    const {value,done}=await reader.read();if(done)break;
    if((size+=value.length)>limit){await reader.cancel();throw Error('저장 용량 초과')}
    parts.push(value);
  }
  return new Uint8Array(await new Blob(parts).arrayBuffer());
}
async function readCloud(){
  const snap=await f.getDocFromServer(ref);ensureAccount();
  if(!snap.exists())return null;
  const d=snap.data();
  if(!Number.isSafeInteger(d.revision)||d.revision<1)throw Error('서버 저장 버전 오류');
  revision=d.revision;serverTime=d.updatedAt?.toMillis()||0;
  const decode=b=>new TextDecoder('utf-8',{fatal:true}).decode(b);
  if(d.bytes){
    let bytes=d.bytes.toUint8Array();
    if(d.encoding==='gzip')bytes=await transform(bytes,new DecompressionStream('gzip'));
    else if(d.encoding!=='json')throw Error('알 수 없는 저장 형식');
    ack=decode(bytes);JSON.parse(ack);return null;
  }
  if(!Number.isInteger(d.chunks)||d.chunks<1||d.chunks>16)throw Error('기존 저장 정보 오류');
  const parts=await Promise.all(Array.from({length:d.chunks},async(_,i)=>{
    const part=(await f.getDocFromServer(f.doc(db,'users',uid,'saves',ref.id+'-part-'+i))).data();
    if(part?.revision!==revision)throw Error('저장 버전이 바뀌었습니다. 다시 접속하세요.');
    return part.bytes.toUint8Array();
  }));
  const blob=new Blob(parts);if(blob.size>limit)throw Error('기존 저장 용량 초과');
  const legacy=JSON.parse(decode(await blob.arrayBuffer()));
  ack=keys.map(k=>legacy[k]).find(Boolean);
  if(typeof ack!=='string')throw Error('기존 저장 데이터 확인 필요');
  return legacy;
}
async function upload(raw){
  ensureAccount();
  if(conflict)throw Error('다른 기기의 저장이 있습니다. 로컬 백업 후 다시 접속하세요.');
  if(!navigator.onLine)throw Error('오프라인');
  let bytes=new TextEncoder().encode(raw),encoding='json';
  if(bytes.length>limit)throw Error('저장 용량 초과');
  if(bytes.length>300000&&window.CompressionStream){
    bytes=await transform(bytes,new CompressionStream('gzip'));encoding='gzip';
  }
  if(bytes.length>921600)throw Error('서버 저장 용량 초과');
  const next=revision+1;
  await f.runTransaction(db,async tx=>{
    ensureAccount();
    const snap=await tx.get(ref);ensureAccount();
    if((snap.exists()?snap.data().revision:0)!==revision){
      conflict=true;throw Error('다른 기기의 저장이 있습니다. 로컬 백업 후 다시 접속하세요.');
    }
    tx.set(ref,{revision:next,bytes:f.Bytes.fromUint8Array(bytes),encoding,updatedAt:f.serverTimestamp()});
  },{maxAttempts:1});
  ensureAccount();revision=next;ack=raw;serverTime=Date.now();due=serverTime+interval;
  persist(current.raw);
}
function dirty(){return !guest&&current?.raw!==ack}
function localSave(){
  if(!window.game.saveGame(false)){localError=true;throw Error('기기 저장 실패 · JSON 백업을 받아 주세요.')}
}
function render(){
  const left=Math.max(0,Math.ceil((due-Date.now())/1000));
  const countdown=Math.floor(left/60)+':'+String(left%60).padStart(2,'0');
  const state=guest?(qa?'QA':'게스트'):pending?'서버 저장 중':problem?'서버 저장 실패':dirty()?'서버 미저장':'서버 동기화됨';
  status.textContent=guest?'기기에 저장':'수동 서버 저장';
  const summary=(localError?'기기 저장 실패':'기기 '+display(current?.time))+' · '+state;
  $id('bbApartmentMessage').textContent=summary+(guest?' · 이 기기에만 저장됩니다.':'\n최근 서버 저장 '+display(serverTime)+' · 자동 저장 '+countdown)
    +(problem?'\n'+problem:'')+(backupError?'\n순환 백업 실패 · JSON 백업 권장':'');
  const label=document.querySelector('#quickActions22 > span');
  label.textContent=summary+(guest?'':' · '+countdown);
  $id('quickSave22').title=summary;
  const icon=document.querySelector('#quickSave22 span');
  if(icon)icon.textContent=localError?'저장 실패':problem?'재시도':guest?'저장':'저장 '+countdown;
  label.title=$id('bbApartmentMessage').textContent;
}
async function checkpoint(reason){
  localSave();
  if(guest)return;
  while(pending)await pending;
  if(!dirty())return;
  const now=Date.now();
  if(reason==='manual'){
    if(now-manualAt<60000)throw Error('수동 서버 저장은 '+Math.ceil((manualAt+60000-now)/1000)+'초 후 가능합니다. 기기에는 저장했습니다.');
    manualAt=now;
  }
  due=now+interval;
  pending=upload(current.raw);
  try{await pending;problem='';if(reason==='auto')window.apartmentNotice('서버 자동 저장 완료')}
  catch(e){problem=e.message;window.apartmentNotice('서버 저장 실패 · 기기 저장 상태를 확인하세요.');throw e}
  finally{pending=null;render()}
}
function manual(){
  checkpoint('manual').then(()=>{render();window.apartmentNotice(guest?'기기 저장 완료':'서버 저장 확인 완료')})
    .catch(e=>alert(e.message));
}
function exit(){
  leaving=true;location.assign(home);
}
function localExit(){localSave();exit()}
async function saveExit(){
  const buttons=[...dialog.querySelectorAll('button')];
  buttons.forEach(b=>b.disabled=true);
  dialog.oncancel=e=>e.preventDefault();
  let timer;
  try{
    await Promise.race([checkpoint('home'),new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('서버 응답 대기 시간 초과 · 저장 결과 미확인')),20000)})]);
    localSave();if(dirty())throw Error('진행이 변경되었습니다. 다시 저장해 주세요.');
    exit();
  }catch(e){
    menu('홈 이동을 중단했습니다',e.message,[['다시 시도',saveExit],['기기에만 저장하고 나가기',localExit],['게임 계속하기']]);
  }finally{clearTimeout(timer);dialog.oncancel=null}
}
function showHome(){
  menu('봄봄게임즈로 돌아가기',guest?'이 기기에만 저장합니다.':'마지막 서버 저장 '+display(serverTime),
    [['저장 후 나가기',guest?localExit:saveExit],...guest?[]:[['서버에 저장하지 않고 나가기',localExit]],['게임 계속하기']]);
}
function restore(raw){
  if(!confirm('선택한 기록으로 교체할까요? 기존 진행은 먼저 기기에 저장합니다.'+(guest?'':' 다음 서버 저장에도 반영됩니다.')))return;
  if(!window.apartmentBlocked())localSave();
  if(!window.game.restoreGame(JSON.parse(raw)))throw Error('복원할 수 없는 기록입니다.');
  window.apartmentRecovered();localSave();window.game.refreshHud();dialog.close();render();
}
function historyMenu(){
  const actions=[];
  if(ack)actions.push(['접속 후 확인한 서버 기록 복원',()=>restore(ack)]);
  if(!guest){
    const other=JSON.parse(localStorage.getItem('apartment:106:guest'));
    if(other?.raw)actions.push(['게스트 진행을 계정으로 복사',()=>restore(other.raw)]);
    const pendingRaw=localStorage.getItem('bb:'+uid+':apartment:pending');
    if(pendingRaw)actions.push(['이전 버전 미전송 기록',()=>{
      const old=JSON.parse(JSON.parse(pendingRaw).data);restore(keys.map(k=>old[k]).find(Boolean));
    }]);
  }
  const show=h=>{
    for(const r of [...h?.years||[],...h?.recent||[]]){
      actions.push([(r.year?r.year+'년 차 · ':'')+new Date(r.time).toLocaleString('ko-KR'),()=>restore(r.raw)]);
    }
    menu('이전 저장 복구','복원할 기록을 선택하세요.',[...actions,['취소']]);
  };
  if(!qa){
    const original=keys.map(k=>localStorage.getItem(k)).find(Boolean);
    if(original)actions.push(['이 브라우저의 구버전 기록 복사',()=>restore(original)]);
  }
  if(!historyDB)return show();
  const req=historyDB.transaction('copies').objectStore('copies').get(profile);
  req.onsuccess=()=>show(req.result);req.onerror=()=>show();
}
function start(raw,legacy){
  installStorage(raw,legacy);
  for(const node of document.querySelectorAll('script[type="application/x-bombom-game"]')){
    const script=document.createElement('script');
    script.textContent=node.textContent+'\nwindow.apartmentNotice=setStatus;window.apartmentBlocked=()=>saveBlocked54;window.apartmentRecovered=()=>{saveBlocked54=false};';
    node.replaceWith(script);
  }
  if(!window.game)throw Error('게임 초기화 실패');
  for(const id of ['saveGame','quickSave22','bbApartmentStatus'])$id(id).onclick=manual;
  $id('home106').onclick=showHome;
  $id('history106').onclick=historyMenu;
  original.forEach(x=>x.inert=false);gate.remove();
  started=true;due=Date.now()+interval;
  const capture=()=>{if(!locked&&!leaving)try{localSave()}catch{render()}};
  // Run after synchronous game actions, once the complete transaction is visible.
  for(const event of ['click','change','pointerup','keydown']){
    window.addEventListener(event,capture);
  }
  window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
  window.addEventListener('pagehide',capture);
  window.addEventListener('beforeunload',e=>{
    if(leaving||locked)return;
    capture();
    if(localError||dirty()){e.preventDefault();e.returnValue=''}
  });
  capture();render();
  setInterval(()=>{
    render();
    if(!guest&&!locked&&!leaving&&!conflict&&!document.hidden&&!pending&&!dialog.open&&Date.now()>=due){
      due=Date.now()+interval;
      checkpoint('auto').catch(()=>render());
    }
  },1000);
}
async function boot(){
 await intro();
  if(!guest)await connect();
  if(!navigator.locks)throw Error('탭 잠금이 가능한 HTTPS 브라우저를 사용해 주세요.');
  await navigator.locks.request(slot(),{ifAvailable:true},async lock=>{
    if(!lock)throw Error('다른 탭에서 플레이 중입니다. 해당 탭을 닫고 다시 시도하세요.');
    try{historyDB=await openHistory()}catch{backupError=true}
    current=JSON.parse(localStorage.getItem(slot()));
    let legacy=guest?null:await readCloud();
    if(!guest)ensureAccount();
    if(!guest&&!current&&ack)await restoreNotice('서버 저장 '+display(serverTime));
  let raw=ack;
    if(current?.raw&&current.raw!==ack){
      if(guest||(!revision&&!current.revision)){
        raw=current.raw;
      }else if(current.dirty||current.revision>=revision||!ack){
        const label='기기 저장 '+new Date(current.time).toLocaleString('ko-KR')+' / 서버 '+display(serverTime);
        const choice=prompt(label+'\n1 = 기기 기록 사용 (다음 서버 저장에 반영)\n2 = 서버 기록 사용 (기기 기록 교체)\n취소 = 접속 중단');
        if(choice==='1')raw=current.raw;
        else if(choice!=='2'||!ack)throw Error('기록을 변경하지 않았습니다.');
      }
    }
    if(!raw&&!qa){
      const old=keys.map(k=>localStorage.getItem(k)).find(Boolean);
      if(old&&confirm('브라우저에 남은 이전 기록을 현재 프로필로 복사할까요?'))raw=old;
    }
    if(!guest)ensureAccount();
    start(raw,raw===ack?legacy:null);
    await new Promise(()=>{});
  });
}
boot().catch(e=>{msg.textContent=e.message;$id('bbRetry').hidden=false});
