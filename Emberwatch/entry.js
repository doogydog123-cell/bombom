import {session} from '../checkpoint.js?v=emberwatch1';

const home='../index.html'+(new URLSearchParams(location.search).get('guest')==='1'?'?guest=1':'');
const format='emberwatch-account-v1';
const keys=['emberwatch-watchpost-v1','emberwatch-garden-15-record','emberwatch-watchpost-hero'];
const snapshotKey=['profile','best','hero'];
const heroes=['mage','rogue','knight','witch'];
const isObject=value=>value!==null&&typeof value==='object'&&!Array.isArray(value);

function valid(value) {
  return value.format===format
    &&(value.profile===null||isObject(value.profile))
    &&(value.best===null||(isObject(value.best)&&Number.isFinite(value.best.time)&&value.best.time>=0&&typeof value.best.cleared==='boolean'))
    &&(value.hero===null||heroes.includes(value.hero));
}

const gate=document.createElement('div');
gate.className='portal-gate';
gate.innerHTML='<section aria-labelledby="portalTitle"><h2 id="portalTitle">잔불지기</h2><p role="status">저장 기록 확인 중…</p>'+
  '<a>봄봄게임즈 홈</a><button class="quiet" type="button" hidden>다시 시도</button></section>';
gate.querySelector('a').href=home;
gate.querySelector('button').onclick=()=>location.reload();
document.body.append(gate);
const shell=document.querySelector('main');
shell.inert=true;

const status=document.getElementById('portalSaveStatus');
let statusTimer;
function setStatus(message,error=false,persistent=false) {
  clearTimeout(statusTimer);
  status.value=message;
  status.hidden=false;
  status.toggleAttribute('data-error',error);
  if(!persistent) statusTimer=setTimeout(()=>{status.hidden=true;},4500);
}

try {
  const api=await session({quiet:true,valid,summary:value=>'잔불지기 · 잿조각 '+(value.profile?.coins||0)});
  const data=api.initial?JSON.parse(api.initial):{format,profile:null,best:null,hero:null};
  window.emberwatchStorage={
    getItem(key) {
      const index=keys.indexOf(key),value=data[snapshotKey[index]];
      return value===null||value===undefined?null:index===2?value:JSON.stringify(value);
    },
    setItem(key,value) {
      const index=keys.indexOf(key);
      if(index<0) return;
      data[snapshotKey[index]]=index===2?value:JSON.parse(value);
    }
  };
  api.start(()=>JSON.stringify(data));
  let busy=0;
  window.emberwatchAccount={
    home,profileLock:api.key+':profile',
    get busy(){return busy>0;},
    async save(reason) {
      busy++;
      setStatus(api.guest?'기기 저장 중…':'Firebase 계정 저장 중…',false,true);
      try {
        const ok=await api.sync(reason);
        if(!ok) {
          setStatus((api.error()||'저장 실패')+' · 수동 저장으로 다시 시도하세요.',true,true);
          return false;
        }
        setStatus(api.guest?'기기에 저장했습니다.':'Firebase 계정에 저장했습니다.');
        return true;
      } finally {
        busy--;
      }
    }
  };
  document.getElementById('portalSave').textContent=api.guest?'기기 저장':'수동 저장';
  const game=document.createElement('script');
  game.src='./game.js';
  await new Promise((resolve,reject)=>{
    game.onload=resolve;
    game.onerror=()=>reject(new Error('게임 파일을 불러오지 못했습니다.'));
    document.body.append(game);
  });
  gate.remove();
  shell.inert=false;
} catch(error) {
  gate.querySelector('p').textContent='저장 연결 실패 · '+(error.message||error);
  gate.querySelector('button').hidden=false;
}
