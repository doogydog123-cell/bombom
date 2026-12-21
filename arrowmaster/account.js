import {intro,restoreNotice} from '../checkpoint.js';
const gate=document.getElementById('bbGate'), status=document.getElementById('bbStatus'), msg=document.getElementById('bbMessage');
function parse(payload){if(typeof payload!=='string'||payload.length>150000)throw Error('저장 크기 오류');const s=JSON.parse(payload);if(!Number.isInteger(s.stage)||s.stage<1||s.stage>13||!Number.isInteger(s.target)||s.target<1||s.target>s.stage||!Array.isArray(s.levels)||s.levels.length!==13||!s.levels.every((x,i)=>Number.isInteger(x)&&x>=1&&x<=[10,10,10,10,4,7,3,4,4,2,10,5,2][i])||!Array.isArray(s.up)||s.up.length!==6||!s.up.every(x=>Number.isSafeInteger(x)&&x>=1)||!Number.isFinite(s.gold)||s.gold<0||!Number.isFinite(s.gem)||s.gem<0||!Array.isArray(s.counts)||s.counts.length!==13||!Array.isArray(s.bonus)||s.bonus.length!==13)throw Error('저장 데이터 오류');return s;}
function metric(payload){const s=parse(payload),stage=s.stage,level=s.levels[stage-1],cleared=stage===13&&s.clearEarth===true;return {stage,level,cleared,rankKey:stage*1000+(cleared?100:0)+level};}
const WORLD_LEVELS=[
 null,
 [10,10,10,10,4,7,3,4,4,2,10,5,2],
 [5,7,6,5,5,5,4,4,4,4,4,3,3],
 [5,6,5,5,5,4,4,4,4,4,3,3,3],
 [4,5,5,5,4,4,4,4,4,3,3,3,3],
 [5,5,5,4,4,4,4,3,3,3,3,3,3]
];
function worldRecordValid(v,world){let max=WORLD_LEVELS[world];return !!(max&&v&&Number.isInteger(v.stage)&&v.stage>=1&&v.stage<=13&&Number.isInteger(v.target)&&v.target>=1&&v.target<=v.stage&&Array.isArray(v.levels)&&v.levels.length===13&&v.levels.every((x,i)=>Number.isInteger(x)&&x>=1&&x<=max[i])&&Array.isArray(v.up)&&v.up.length===6&&v.up.every(x=>Number.isSafeInteger(x)&&x>=1)&&Number.isFinite(v.gold)&&v.gold>=0&&Number.isFinite(v.gem)&&v.gem>=0&&Array.isArray(v.counts)&&v.counts.length===13&&v.counts.every(x=>Number.isFinite(x)&&x>=0)&&Array.isArray(v.bonus)&&v.bonus.length===13&&v.bonus.every(x=>Number.isFinite(x)&&x>=0))}
function worldMetric(payload){const root=parse(payload);let world=1,s=root;for(let n=2;n<=5;n++){let v=root.worlds?.[String(n)];if(s.stage!==13||s.clearEarth!==true||!worldRecordValid(v,n))break;world=n;s=v;}const stage=s.stage,level=s.levels[stage-1],cleared=stage===13&&s.clearEarth===true;return {world,stage,level,cleared,rankKey:world*100000+stage*1000+(cleared?100:0)+level};}
function worldSaveMetric(m){return {world:m.world,worldStage:m.stage,worldLevel:m.level,worldCleared:m.cleared,worldRankKey:m.rankKey,completedWorlds:m.world-1+(m.cleared?1:0)}}
const $=id=>document.getElementById(id);
const params=new URLSearchParams(location.search),qa=params.get('qa')==='1';
const guest=qa||params.get('guest')==='1'||params.get('account')!=='1';
const home=guest?'../index.html?guest=1':'../index.html';
const interval=300000;
let cloud,remote={},slot,record,ack,practice=false,revision=0,due,manualAt=0;
let busy=null,locked=false,leaving=false,localError=false,problem='',resetting=false;
const panel=document.createElement('dialog');panel.id='savePanel';panel.className='bbDialog';
document.body.append(panel);
const time=t=>t?new Date(t).toLocaleTimeString('ko-KR'):'없음';
function validate(payload){
 const root=parse(payload);
 if(root.worlds&&(typeof root.worlds!=='object'||Array.isArray(root.worlds)))throw Error('월드 형식 오류');
 if(root.activeWorld!==undefined&&(!Number.isInteger(root.activeWorld)||root.activeWorld<1||root.activeWorld>5))throw Error('월드 번호 오류');
 if(!root.counts.every(n=>Number.isSafeInteger(n)&&n>=0)||!root.bonus.every(n=>Number.isFinite(n)&&n>=0))throw Error('기록 오류');
 for(const [id,v] of Object.entries(root.worlds||{})){
  if(!/^[2-5]$/.test(id)||!worldRecordValid(v,+id))throw Error('월드 기록 오류');
 }
 if(root.activeWorld&&root.activeWorld!==1&&!root.worlds?.[root.activeWorld])throw Error('현재 월드 오류');
 return root;
}
function store(next){
 try{localStorage.setItem(slot,JSON.stringify(next));record=next;localError=false}
 catch(e){localError=true;throw Error('기기 저장 실패 · JSON 백업을 내려받으세요.')}
}
function save(payload,force=false){
 if(locked||leaving||resetting&&!force)return false;
 if(!localError&&record?.payload===payload&&record.revision===revision&&record.practice===practice&&!force)return true;
 try{
  validate(payload);
  const recent=record?.recent||[];
  const next={...record,payload,revision,practice,time:Date.now(),dirty:!guest&&(ack!==payload||practice!==!!remote.practice)};
  if(record?.payload&&record.payload!==payload){
   next.recent=[{payload:record.payload,time:record.time},...recent.slice(0,2)];
  }
  store(next);return true;
 }catch(e){localError=true;status.textContent='저장 실패';return false}
}
function archive(kind){
 if(!record||locked||leaving||resetting)return;
 const list=record[kind]||[];
 if(list[0]?.payload===record.payload)return;
 try{store({...record,[kind]:[{payload:record.payload,time:Date.now()},...list.slice(0,2)]})}
 catch(e){window.arrowNotify(e.message)}
}
function capture(){
 if(locked||leaving||resetting)throw Error('저장 중지');
 if(localError)save(window.arrowSnapshot(),true);
 if(!window.arrowSaveNow()||localError||!record)throw Error('기기 저장 실패 · JSON 백업을 이용하세요.');
}
function render(){
 const sec=Math.max(0,Math.ceil((due-Date.now())/1000));
 const countdown=Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0');
 status.textContent=localError?'기기 오류':guest?(qa?'QA':'게스트'):busy?'저장 중':problem?'서버 오류':(record?.dirty?'● ':'☁ ')+countdown;
 const detail=(guest?(qa?'QA':'게스트'):remote.nickname)+' · 기기 '+(localError?'저장 실패':time(record?.time))+
 (guest?' · 기기 전용':'\n서버 '+time(remote.time)+(record?.dirty?' · 미저장':' · 동기화')+' · 자동 저장 '+countdown)+
 (practice&&!guest?'\n외부 기록 · 랭킹 등록 제외':'')+(problem?'\n'+problem:'');
 status.title=detail;
 if($('saveInfo'))$('saveInfo').textContent=detail;
 return detail;
}
async function commit(payload,reset=false){
 const wm=worldMetric(payload),external=reset?false:practice;
 try{
  if(!navigator.onLine)throw Error('오프라인 · 기기 저장 유지');
  revision=await cloud.write({payload,...metric(payload),...worldSaveMetric(wm),practice:external},wm,reset);
  ack=payload;remote.time=Date.now();remote.practice=external;due=remote.time+interval;problem='';
  if(!reset&&!save(record.payload,true))throw Error('서버 저장 완료 · 기기 기록 확인 필요');
 }catch(e){problem=e.message;throw e}
}
async function checkpoint(reason){
 capture();
 if(guest)return;
 while(busy)await busy;
 if(!record.dirty)return;
 if(locked||leaving||resetting)throw Error('저장 중지');
 if(reason==='manual'){
  if(Date.now()-manualAt<60000)throw Error('기기 저장 완료 · 수동 서버 저장은 60초 간격입니다.');
  manualAt=Date.now();
 }
 due=Date.now()+interval;
 busy=commit(record.payload);
 try{await busy}finally{busy=null;render()}
}
async function manual(){
 try{await checkpoint('manual');window.arrowNotify(guest?'기기 저장 완료':'서버 저장 확인 완료')}
 catch(e){alert(e.message)}finally{render()}
}
async function resetProgress(payload){
 if(resetting||locked||busy)throw Error('저장 작업을 마친 뒤 다시 시도하세요.');
 const root=validate(payload);
 if(worldMetric(payload).rankKey!==101001||root.activeWorld!==1||root.gold||root.gem||root.up.some(n=>n!==1)||Object.keys(root.worlds).length)throw Error('초기 데이터 오류');
 capture();resetting=true;
 try{
  if(!guest)await commit(payload,true);
  try{store({payload,revision,practice:false,time:Date.now(),dirty:false})}
  catch(e){
   if(guest)throw e;
   locked=true;location.reload();throw Error('서버 초기화 완료 · 기기 기록 갱신 실패');
  }
  practice=false;
  leaving=true;return {rankPending:false};
 }finally{resetting=false}
}
function menu(title,text,items){
 window.arrowPaused=true;
 panel.replaceChildren();
 for(const [tag,content] of [['h2',title],['p',text]]){
  const node=document.createElement(tag);node.textContent=content;panel.append(node);
 }
 for(const [label,fn] of items){
  const b=document.createElement('button');b.textContent=label;panel.append(b);
  b.onclick=async()=>{
   if(!fn){panel.close();return}
   try{b.disabled=true;await fn()}catch(e){alert(e.message)}finally{b.disabled=false}
  };
 }
 if(!panel.open)panel.showModal();
}
panel.onclose=()=>{if(!panel.open&&!locked&&!leaving)window.arrowPaused=false};
function exit(){
 leaving=true;location.assign(home);
}
function localExit(){capture();exit()}
async function homeSave(){
 panel.oncancel=e=>e.preventDefault();
 panel.querySelectorAll('button').forEach(b=>b.disabled=true);
 let timer;
 try{
  await Promise.race([checkpoint('home'),new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('서버 응답 시간 초과 · 결과 미확인')),20000)})]);
  if(record.dirty)throw Error('저장 중 진행이 바뀌었습니다.');
  exit();
 }catch(e){
  menu('이동 중단',e.message,[['다시 시도',homeSave],['기기에만 저장 후 나가기',localExit],['게임 계속하기']]);
 }finally{clearTimeout(timer);panel.oncancel=null}
}
function showHome(){
 menu('봄봄게임즈로 돌아가기',render(),[['저장 후 나가기',guest?localExit:homeSave],
  ...guest?[]:[['서버에 저장하지 않고 나가기',localExit]],['게임 계속하기']]);
}
function download(payload=window.arrowSnapshot()){
 const link=document.createElement('a');
 link.href=URL.createObjectURL(new Blob([payload],{type:'application/json'}));
 link.download='arrow-master-save.json';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1000);
}
function restore(payload,external){
 if(busy||resetting||locked)throw Error('저장 중에는 복원할 수 없습니다.');
 validate(payload);
 if(!confirm('현재 진행을 선택한 기록으로 교체할까요?'+(guest?'':' 다음 서버 저장에 반영됩니다.'+(external?' 외부 기록은 초기화 전까지 랭킹 등록이 중지됩니다.':''))))return;
 capture();
 const previous=practice;
 practice=practice||external;
 if(!save(payload,true)){practice=previous;throw Error('복원 실패 · 기존 기록을 유지합니다.')}
 leaving=true;location.reload();
}
function history(){
 const items=[['JSON 내보내기',()=>download()]];
 if(ack)items.push(['최근 서버 기록 복원',()=>restore(ack,false)]);
 if(!guest){
  const other=JSON.parse(localStorage.getItem('arrowmaster:guest'));
  if(other?.payload)items.push(['게스트 진행 복사',()=>restore(other.payload,true)]);
 }
 for(const [key,name] of [['inherit','계승 전'],['clear','정복'],['recent','이전']]){
  for(const r of record?.[key]||[])items.push([name+' · '+new Date(r.time).toLocaleString('ko-KR'),()=>restore(r.payload,false)]);
 }
 menu('저장 관리',render(),[...items,['닫기']]);
}
function settings(){
 render();$('history').onclick=history;
 $('resetSave').textContent=guest?'이 기기 진행 초기화':'계정 진행 초기화';
 $('exportSave').onclick=()=>download();
 $('importSave').onclick=()=>$('importFile').click();
 $('importFile').onchange=async e=>{
  const file=e.target.files[0];e.target.value='';
  if(!file)return;
  try{
   if(file.size>600000)throw Error('파일 크기 초과');
   restore(await file.text(),true);
  }catch(err){alert('복원 실패 · '+err.message)}
 };
}
function launch(payload){
 window.arrowAccount={initial:payload,save,archive,settings,saveNow:manual,resetProgress,nickname:guest?'게스트':remote.nickname};
 const old=document.querySelector('script[type="application/x-bombom-game"]'),script=document.createElement('script');
 script.textContent=old.textContent;old.replaceWith(script);
 if(!window.arrowGameStarted)throw Error('게임 시작 실패');
 gate.hidden=true;$('game').inert=false;
 $('bbRank').hidden=guest;
 if(!guest)$('bbRank').onclick=cloud.openRank;
 $('bbManualSave').onclick=manual;$('bbManualSave').title='수동 저장';
 $('bbHome').onclick=showHome;status.onclick=history;
 due=Date.now()+interval;render();
 const safeCapture=()=>{if(!locked&&!leaving&&!resetting)try{capture()}catch{render()}};
 window.addEventListener('pagehide',safeCapture);
 window.addEventListener('beforeunload',e=>{
  if(locked||leaving)return;
  safeCapture();
  if(localError||record?.dirty||resetting){e.preventDefault();e.returnValue=''}
 });
 window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
 setInterval(()=>{
  render();
  if(!guest&&!busy&&!locked&&!leaving&&!resetting&&!document.hidden&&!panel.open&&Date.now()>=due){
   due=Date.now()+interval;
   checkpoint('auto').then(()=>window.arrowNotify('서버 저장 확인 완료')).catch(()=>window.arrowNotify('저장 상태를 확인하세요.'));
  }
 },1000);
}
async function boot(){
 await intro();
 if(!guest){
  cloud=await import('./cloud.js?v=0144');
  remote=await cloud.connect(()=>{
   if(window.arrowGameStarted&&!resetting)window.arrowSaveNow();
   locked=true;window.arrowPaused=true;location.replace('../');
  });
  if(!remote){location.replace('./index.html?guest=1');return}
  revision=remote.revision;ack=remote.payload;
  if(ack)validate(ack);
 }
 slot='arrowmaster:'+(qa?'qa':guest?'guest':'uid:'+remote.uid);
 if(!navigator.locks)throw Error('HTTPS와 탭 잠금을 지원하는 브라우저가 필요합니다.');
 await navigator.locks.request(slot,{ifAvailable:true},async lock=>{
  if(!lock)throw Error('다른 탭에서 플레이 중입니다. 해당 탭을 닫고 다시 시도하세요.');
  record=JSON.parse(localStorage.getItem(slot));
  if(!guest&&!record&&ack)await restoreNotice('서버 저장 '+time(remote.time));
  let payload=ack;practice=!!remote.practice;
  if(record){
   validate(record.payload);
   let local=guest||(!revision&&!record.revision)||record.payload===ack;
   if(!local&&(record.dirty||record.revision>=revision)){
    const choice=prompt('기기 '+time(record.time)+' / 서버 '+time(remote.time)+'\n1 기기 기록으로 계속 (다음 저장에 반영)\n2 서버 기록으로 복원\n취소 시 모두 유지');
    if(choice==='1')local=true;
    else if(choice!=='2'||!ack)throw Error('진행을 변경하지 않았습니다.');
   }
   if(local){payload=record.payload;practice=practice||record.practice}
  }
  if(locked)return;
  launch(payload);
  await new Promise(()=>{});
 });
}
boot().catch(e=>{msg.textContent=e.message});
