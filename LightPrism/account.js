// LightPrism only. No changes to the common BOMBOM scripts.
const config={apiKey:'AIzaSyCZt_8RUuoGWoZ0oB7wXxGAZIb5M5N_aKw',authDomain:'bombom-games.firebaseapp.com',projectId:'bombom-games',storageBucket:'bombom-games.firebasestorage.app',messagingSenderId:'906260317001',appId:'1:906260317001:web:e289435785ec4ec0c55098'};
const sdk='https://www.gstatic.com/firebasejs/11.10.0/';
const params=new URLSearchParams(location.search),qa=['qa','test','dev','debug','economy'].some(k=>params.has(k)),guest=qa||params.get('guest')==='1';
const home='../index.html'+(guest?'?guest=1':''),login='../index.html?next=LightPrism';
const rankFields=p=>{const stage=Object.keys(p.best).length,score=Object.values(p.best).reduce((a,b)=>a+b,0);return {stage,score,rankKey:stage*1000000001+score};};
const valid=p=>p&&Number.isInteger(p.unlocked)&&p.unlocked>=1&&p.unlocked<=1000&&p.best&&typeof p.best==='object'&&!Array.isArray(p.best)&&Object.entries(p.best).every(([k,v])=>/^[1-9]\d{0,3}$/.test(k)&&+k<=1000&&Number.isInteger(v)&&v>=0&&v<=1000000)&&p.inventory&&['hint','shuffle','wand','pop'].every(k=>Number.isInteger(p.inventory[k])&&p.inventory[k]>=0&&p.inventory[k]<=999);
function parse(raw){const p=JSON.parse(raw);if(!valid(p))throw Error('저장 데이터 형식 오류');return p;}
const esc=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=x=>Number(x).toLocaleString('ko-KR');
export async function connect(){
 let f,auth,db,uid,ref,names,revision=0,ack=null,raw=null,practice=false,cloudAt=0,busy=null,locked=false,error='',nickname='',rankError='',rankKey=-1;
 let key='lightprism-v04-'+(qa?'qa':'normal');
 if(!guest){
  const [app,a,ff]=await Promise.all(['app','auth','firestore'].map(n=>import(sdk+'firebase-'+n+'.js')));f=ff;auth=a.getAuth(app.getApps().length?app.getApp():app.initializeApp(config));await auth.authStateReady();
  const u=auth.currentUser;if(!u||u.isAnonymous||(await u.getIdTokenResult()).signInProvider!=='google.com'){location.replace(login);throw Error('Google 로그인 필요');}
  uid=u.uid;db=f.getFirestore(auth.app);key='bb:lightprism:v1:'+uid;ref=f.doc(db,'users',uid,'checkpoints','LightPrism');
  if(navigator.locks)await new Promise((ok,no)=>navigator.locks.request(key,{ifAvailable:true},lock=>{if(!lock){no(Error('같은 계정의 다른 게임 탭을 닫아 주세요.'));return;}ok();return new Promise(()=>{});}).catch(no));
  a.onAuthStateChanged(auth,u=>{if(u?.uid!==uid){locked=true;document.body.inert=true;location.replace('../index.html');}});
  const d=(await f.getDocFromServer(ref)).data();if(d){revision=d.revision;practice=d.practice===true;cloudAt=d.updatedAt?.toMillis()||0;let bytes=d.bytes.toUint8Array();if(d.encoding==='gzip')bytes=new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());ack=new TextDecoder('utf-8',{fatal:true}).decode(bytes);parse(ack);}
  const pending=JSON.parse(localStorage.getItem(key)||'null');
  if(pending){parse(pending.raw);if(pending.revision===revision){raw=pending.raw;practice=practice||pending.practice===true;}else if(pending.raw===ack||pending.dirty===false){raw=ack;}else throw Error('다른 기기 저장과 이 기기의 미전송 기록이 충돌했습니다. 기존 기록은 보존되어 있습니다.');}else raw=ack;
  names=await import('../shared-nickname.js');nickname=await names.sharedName(db,uid);
 }else raw=localStorage.getItem(key);
 function check(){if(!guest&&(locked||auth.currentUser?.uid!==uid))throw Error('계정 연결이 변경되었습니다.');}
 function persist(value){check();if(guest)localStorage.setItem(key,value);else localStorage.setItem(key,JSON.stringify({revision,raw:value,practice,dirty:value!==ack}));raw=value;}
 function status(){return guest?(qa?'QA 전용 · 기기 저장':'게스트 · 기기 저장'):error?'저장 실패 · 재시도':busy?'서버 저장 중…':raw!==ack?'서버 저장 대기':rankError?'저장 완료 · 랭킹 재시도 필요':'서버 저장 완료'+(cloudAt?' '+new Date(cloudAt).toLocaleTimeString('ko-KR'):'');}
 async function submit(p){if(guest||practice)return;const fields=rankFields(p);if(!fields.stage||fields.rankKey===rankKey)return;if(!nickname){rankError='공통 닉네임 등록 필요';return;}const rr=f.doc(db,'lightPrismRankings',uid);await f.runTransaction(db,async tx=>{check();const old=(await tx.get(rr)).data();check();if(!old||fields.rankKey>old.rankKey)tx.set(rr,{...fields,nickname,updatedAt:f.serverTimestamp()});});rankKey=fields.rankKey;}
 async function flush(){check();if(guest)return true;if(busy){await busy;await Promise.resolve();if(raw!==ack)return flush();return true;}
  busy=(async()=>{error='';rankError='';while(raw!==ack&&raw!==null){const next=raw,p=parse(next),expected=revision;const bytes=new TextEncoder().encode(next);if(bytes.length>921600)throw Error('저장 용량 초과');await f.runTransaction(db,async tx=>{check();const old=(await tx.get(ref)).data();check();if((old?.revision||0)!==expected)throw Error('다른 기기 저장 충돌 · 이 기기 기록 보존');tx.set(ref,{revision:expected+1,bytes:f.Bytes.fromUint8Array(bytes),encoding:'json',practice,...rankFields(p),updatedAt:f.serverTimestamp()});});revision=expected+1;ack=next;cloudAt=Date.now();persist(raw);}
   if(ack)try{await submit(parse(ack));}catch(e){rankError=e.message||'랭킹 오류';}
  })();try{await busy;return true;}catch(e){error=e.message||'저장 오류';throw e;}finally{busy=null;}}
 function localBackup(){const a=document.createElement('a');const url=URL.createObjectURL(new Blob([JSON.stringify({format:'lightprism-backup-v1',scope:qa?'qa':guest?'guest':'account',profile:raw?JSON.parse(raw):null},null,2)],{type:'application/json'}));a.href=url;a.download='LightPrism-backup.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
 const api={qa,guest,home,login,read:()=>raw,write:persist,status,flush,localBackup,get nickname(){return nickname;},get rankError(){return rankError;},get practice(){return practice;},get busy(){return !!busy;},async claim(n){check();if(!names.validName(n))throw Error('한글·영문·숫자 1~8자');nickname=await names.claimName(db,uid,n);rankKey=-1;return nickname;},async ranks(){if(guest)return [];check();const rows=await f.getDocsFromServer(f.query(f.collection(db,'lightPrismRankings'),f.orderBy('rankKey','desc'),f.limit(50)));return rows.docs.map(s=>({...s.data(),mine:s.id===uid}));},async clear(){try{await flush();}catch(e){console.warn('LightPrism save:',e.message);}}};
 if(!guest){window.addEventListener('online',()=>void api.clear());window.addEventListener('beforeunload',e=>{if(busy||raw!==ack){e.preventDefault();e.returnValue='';}});}
 return api;
}
// Same native layer as the game. No browser alert, prompt, or new tab.
export function mount(api,game){
 const modal=document.getElementById('modal');let seq=0,working=false;
 const footer='<div class="buttons"><button data-act="bbBack">닫기</button></div>';
 const status=()=>`<p id="bbStatus" role="status">${esc(api.status())}${api.rankError?' · 랭킹 등록 실패: '+esc(api.rankError):''}</p>`;
 function paint(kind){const token=++seq;let html='';
  if(kind==='account')html=`<div class="eyebrow">BOMBOM GAMES · SAVE</div><h2>저장 관리</h2><p>${api.guest?(api.qa?'QA 전용 저장 · 일반 기록과 분리':'게스트 기록 · 현재 기기에만 저장'):'Google 계정 · '+esc(api.nickname||'닉네임 미등록')}</p>${status()}<p>스테이지 클리어 때 자동 저장합니다. 진행 중인 퍼즐은 복원되지 않고 해당 스테이지를 처음부터 시작합니다.</p>${!api.guest&&!api.nickname?'<label>공통 닉네임 <input id="bbNick" maxlength="8" autocomplete="off" placeholder="한글·영문·숫자"></label><button data-act="bbNick">등록</button>':''}<div class="buttons"><button class="primary" data-act="bbSave">지금 저장</button><button data-act="bbBackup">JSON 백업</button><button data-act="bbBack">닫기</button></div>`;
  else if(kind==='home')html=`<div class="eyebrow">BOMBOM GAMES</div><h2>홈으로 이동</h2><p>클리어 기록과 부스터를 ${api.guest?'이 기기에':'계정에'} 저장한 뒤 게임 목록으로 돌아갑니다. 현재 퍼즐 배치는 저장되지 않습니다.</p>${status()}<div class="buttons"><button class="primary" data-act="bbLeave">저장 후 홈</button><button data-act="bbBack">계속하기</button></div>`;
  else html=`<div class="eyebrow">BOMBOM GAMES · RANKING</div><h2>빛의 연금술 랭킹</h2><p>클리어 수 우선 · 동률은 스테이지 최고점 합계</p><div id="bbRankRows" class="lpRankRows">${api.guest?'Google 로그인 후 조회 및 등록 가능합니다. QA·게스트 기록은 제외됩니다.':'불러오는 중…'}</div><div class="buttons">${api.guest&&!api.qa?'<button data-act="bbLogin">Google 로그인</button>':!api.guest?'<button data-act="bbRankRefresh">새로고침</button>':''}<button data-act="bbBack">닫기</button></div>`;
  modal.innerHTML=html;if(kind==='rank'&&!api.guest)api.ranks().then(rows=>{if(token!==seq||game.kind()!=='rank')return;const el=document.getElementById('bbRankRows');if(!el)return;let last=null,place=0;el.innerHTML=rows.length?'<table><thead><tr><th>순위</th><th>닉네임</th><th>기록</th></tr></thead><tbody>'+rows.map((r,i)=>{if(last!==r.rankKey)place=i+1;last=r.rankKey;return `<tr class="${r.mine?'mine':''}"><td>${place}위</td><td>${esc(r.nickname)}${r.mine?' (나)':''}</td><td>${fmt(r.stage)}개 · ${fmt(r.score)}점</td></tr>`;}).join('')+'</tbody></table>':'아직 등록된 랭킹이 없습니다.';}).catch(()=>{if(token===seq&&game.kind()==='rank')document.getElementById('bbRankRows').textContent='랭킹 조회 실패 · 새로고침해 주세요.';});
 }
 async function handle(act){if(working)return;if(act==='bbBack'){seq++;game.back();return;}if(act==='bbRankRefresh'){paint('rank');return;}if(act==='bbBackup'){api.localBackup();return;}if(act==='bbLogin'){location.assign(api.login);return;}
  if(!['bbSave','bbLeave','bbNick'].includes(act))return;working=true;const buttons=[...modal.querySelectorAll('button')];buttons.forEach(b=>b.disabled=true);const st=document.getElementById('bbStatus');if(st)st.textContent='저장 중…';try{if(act==='bbNick')await api.claim(document.getElementById('bbNick').value.trim());if(!game.save())throw Error('기기 저장 실패');await api.flush();if(act==='bbLeave'){location.assign(api.home);return;}paint('account');}catch(e){if(st)st.textContent=e.message+' · 기록 보존, 다시 시도하세요.';else game.help(e.message);}finally{working=false;buttons.forEach(b=>b.disabled=false);}}
 return {paint,handle,get working(){return working;}};
}
