/* YAR07: deterministic quest state/ledger prototype. World events intentionally unimplemented. */
'use strict';(function(g){
const externalIDs=new Set([...Array.from({length:12},(_,i)=>8398+i),8619,8620]);
const VERSION=1, N=985, BASE=8000, CHARS=' ivd', MAX_LOG=2500;
const assert=(x,m)=>{if(!x)throw Error(m)}, clone=x=>JSON.parse(JSON.stringify(x));
function makeEngine(db){
 assert(db?.schema===1&&Array.isArray(db.rows)&&db.rows.length===836,'퀘스트 DB 형식 오류');
 const rows=db.rows, byID=new Map();for(let i=0;i<rows.length;i++){const r=rows[i];assert(r.row===i&&Number.isInteger(r.quest_id)&&r.quest_id>=BASE&&r.quest_id<BASE+N,'원본 행 오류');if(!byID.has(r.quest_id))byID.set(r.quest_id,r)}
 const idx=id=>id-BASE, get=(s,id)=>s[idx(id)]??0;
 function candidates(states){return rows.filter(r=>get(states,r.quest_id)===0&&(r.mode==='root'||(r.parent!==null&&[2,3].includes(get(states,r.parent))))).map(r=>r.row)}
 function activate(s){for(const i of candidates(s.states)){const r=rows[i];if(externalIDs.has(r.quest_id))continue;if(get(s.states,r.quest_id)===0){s.states[idx(r.quest_id)]=1;s.activeRows[r.quest_id]=i}}}
 function fresh(){const s={states:Array(N).fill(0),activeRows:{},ledger:{resourceDelta:{},unlocks:{},collectionRaw:{},achievements:{},applied:[]},journal:[]};activate(s);return s}
 function startLocalChallenges(s){assert(get(s.states,8856)===3,'엔딩 이후 추가 임무를 시작할 수 있습니다');const ids=[8420,8421,8422,8423,8424],n=clone(s);let added=0;for(const id of ids){const r=byID.get(id);assert(r?.mode==='manual'&&r.reward_mode==='claim_window','추가 임무 원본 오류');if(get(n.states,id)!==0)continue;n.states[idx(id)]=1;n.activeRows[id]=r.row;added++}assert(added>0,'추가 임무 이미 시작');return n}
 function activeRow(s,row,status){assert(Number.isInteger(row)&&rows[row],'알 수 없는 원본 행');const r=rows[row];assert(!externalIDs.has(r.quest_id),'개인판에서 제외된 외부 서비스입니다');assert(s.activeRows[r.quest_id]===row&&get(s.states,r.quest_id)===status,'현재 상태에서 실행 불가');return r}
 function applyRewards(s,r){const L=s.ledger;assert(!L.applied.includes(r.quest_id),'중복 보상');for(const x of r.rewards){assert(Number.isSafeInteger(x.count)&&Number.isSafeInteger(x.id),'보상 데이터 오류');const k=String(x.id);switch(x.effect){case 'addResource':{const v=(L.resourceDelta[k]||0)+x.count;assert(Number.isSafeInteger(v),'보상 범위 오류');L.resourceDelta[k]=v;break}case 'unlock':L.unlocks[k]=true;break;case 'setCollectionItemChance':L.collectionRaw[k]=x.count;break;case 'addAchievement':L.achievements[k]=x.count;break;default:throw Error('미구현 보상 유형 '+x.effect)}}L.applied.push(r.quest_id)}
 function finish(s,r){applyRewards(s,r);s.states[idx(r.quest_id)]=3;delete s.activeRows[r.quest_id];activate(s)}
 // Only player dialog confirmations and confirmed claim windows. No synthetic world events in saved UI.
 // Adapter receives a trusted completion from future world logic, not exposed through UI or this save schema.
 function reduce(s,event,qa=false){assert(event&&Object.keys(event).sort().join(',')==='row,type','이벤트 형식 오류');const {row,type}=event;
 if(type==='dialog'){const r=activeRow(s,row,1);assert((r.kind==='DialogQuest'||r.kind==='ShowWindowQuest'&&r.quest_id===8862)&&r.reward_mode==='direct_finish','대화가 아님');finish(s,r)}
 else if(type==='objective'&&qa){const r=activeRow(s,row,1);assert(r.reward_mode==='claim_window','검증용 목표 이벤트 유형 아님');s.states[idx(r.quest_id)]=2;activate(s)}
 else if(type==='claim'&&qa){const r=activeRow(s,row,2);assert(r.reward_mode==='claim_window','수령창 유형 아님');finish(s,r)}
 else throw Error('미지원 이벤트 또는 QA 전용 이벤트');
 assert(s.journal.length<MAX_LOG,'저장 이벤트 한도 초과');s.journal.push({row,type});return s}
 // Internal world reconciliation for native population controller 8138 (no claim window or reward).
 function reconcilePopulation(s){const r=rows[s.activeRows[8138]];if(!r||get(s.states,8138)!==1||r.kind!=='PopulationQuest'||r.reward_mode!=='controller_flag'||r.rewards.length||!s.buildings)return s;const population=2+s.buildings.list.filter(b=>b.kind===3091&&b.remaining===0).reduce((n,b)=>n+(b.upgrade===true?2:1),0);if(population<r.condition.population_min)return s;const n=clone(s);finish(n,r);return n}
 // Internal adapter: only reviewed no-window collection/achievement rows. The
 // production wrapper checks actual state before calling; no user event can directly complete these.
 function reconcileObelisk(s){const r=rows[s.activeRows[8509]];if(get(s.states,8444)===3&&get(s.states,8509)===1&&r?.kind==='ReplaceAdminQuest'&&r.reward_mode==='replace_finish'&&r.condition?.source_kind===3373&&r.condition?.destination_kind===3374&&!r.rewards.length){s=clone(s);finish(s,r)}for(const [parent,ids,from,to] of [[8872,[8899],3537,3617],[8875,[8898],3080,3615],[8881,[8949],3586,3618],[8945,[8897],3080,3616],[8884,[8887],3000,3614],[8887,Array.from({length:9},(_,i)=>8888+i),3000,3614],[8962,[8981],3617,3624],[8965,[8982],3618,3625],[8527,[8592,8593,8594,8596,8595],3000,3367],[8581,[8611],3504,3505],[8545,Array.from({length:24},(_,i)=>8546+i),3000,3367],[8612,[8714],3501,3515],[8612,[8715],3080,3524],[8622,[8674],3000,3367],[8674,Array.from({length:29},(_,i)=>8675+i),3000,3367],[8667,[8716],3034,3534],[8735,[8745],3541,3553],[8745,[8746],3000,3568],[8746,[8747,8748,8749],3000,3568],[8743,[8786],3539,3569],[8651,[8744],3080,3551],[8755,[8784],3551,3080],[8761,[8776,8777,8778,8779,8780],3000,3552],[8805,[8857],3597,3578],[8857,[8860],3597,3578],[8814,[8849],3582,3583],[8822,[8861],3584,3602],[8826,[8848],3561,3585],[8832,[8850],3145,3586],[8862,[8866],3524,3080],[8628,[8704],3000,3517],[8704,Array.from({length:9},(_,i)=>8705+i),3000,3517]])if(get(s.states,parent)===3)for(const id of ids){const r=rows[s.activeRows[id]];if(get(s.states,id)===1&&r?.kind==='ReplaceAdminQuest'&&r.parent===parent&&r.condition?.source_kind===from&&r.condition?.destination_kind===to&&!r.rewards.length){s=clone(s);finish(s,r)}}return s}
 function reconcileLateServices(s){if(get(s.states,8491)!==3)return s;for(const [id,parent] of [[8518,8449],[8519,8518],[8526,8525],[8527,8526]]){const r=rows[s.activeRows[id]];if(get(s.states,parent)===3&&get(s.states,id)===1&&r?.kind==='ServiceBuildingQuest'&&r.target?.id===3080&&r.condition?.state_filter===0&&r.reward_mode==='controller_flag'){s=clone(s);finish(s,r)}}return s}
 function completeNative(s,id){const r=rows[s.activeRows[id]];assert(r&&get(s.states,id)===1&&r.reward_mode==='controller_flag'&&([8156,8207,8416,8517,8472,8508,8260,8261,8262,8263,8264,8265,8266,8267,8268,8410,8412,8414,8613,8615,8617,8278,8279,8280,8281,8282,8283,8284,8285,8286,8287,8288,8289,8290,8291,8292,8395,8396,8397].includes(id))&&r.rewards.every(x=>x.effect==='addAchievement'),'미지원 원본 업적');const n=clone(s);finish(n,r);return n}
 function transition(s,event){assert(!externalIDs.has(rows[event?.row]?.quest_id),'개인판에서 제외된 외부 서비스입니다');return reduce(clone(s),event,false)}
 function qaTransition(s,event){return reduce(clone(s),event,true)}
 function encode(s){return JSON.stringify({schema:VERSION,dataset:db.fingerprint,events:s.journal})}
 function decode(text){assert(typeof text==='string'&&text.length<=250000,'저장 크기 오류');let d;try{d=JSON.parse(text)}catch{throw Error('저장 JSON 형식이 올바르지 않습니다.')}assert(d&&Object.keys(d).sort().join(',')==='dataset,events,schema'&&d.schema===VERSION&&d.dataset===db.fingerprint&&Array.isArray(d.events)&&d.events.length<=MAX_LOG,'저장 버전 또는 데이터 불일치');let s=fresh();for(const e of d.events)s=reduce(s,e,false);return s}
 function active(s){return Object.values(s.activeRows).map(i=>rows[i]).filter(r=>!externalIDs.has(r.quest_id)).sort((a,b)=>a.row-b.row)}
 function counts(s){const a=[0,0,0,0];for(const id of byID.keys())a[get(s.states,id)]++;return a}
 function nativeString(states){assert(states.length===N&&states.every(v=>Number.isInteger(v)&&v>=0&&v<=3),'상태 배열 오류');return states.map(v=>CHARS[v]).join('')}
 function nativeStates(str){assert(typeof str==='string'&&str.length<=N&&[...str].every(c=>CHARS.includes(c)),'원본 상태 문자열 오류');return [...str.padEnd(N)].map(c=>CHARS.indexOf(c))}
 return {rows,candidates,fresh,transition,qaTransition,startLocalChallenges,reconcilePopulation,reconcileObelisk,reconcileLateServices,completeNative,encode,decode,active,counts,nativeString,nativeStates,status:(s,id)=>get(s.states,id),fingerprint:db.fingerprint};
}
// One atomic storage record, with stale revision detection. State only published after write succeeds.
function storageSlot(engine,storage,key='tinytribe.yar07.questlab.v1'){
 let raw=null,s=engine.fresh(),blocked=false;
 function load(){try{const r=storage.getItem(key),next=r===null?engine.fresh():engine.decode(r);raw=r;s=next;blocked=false;return true}catch(e){blocked=true;throw e}}
 function commit(next){assert(!blocked,'저장 복구 필요');assert(storage.getItem(key)===raw,'다른 창에서 변경됨. 먼저 다시 불러오세요.');const value=engine.encode(next);storage.setItem(key,value);raw=value;s=next;return clone(s)}
 function reset(){return commit(engine.fresh())}
 function recover(){const expected=storage.getItem(key);const next=engine.fresh(),value=engine.encode(next);assert(storage.getItem(key)===expected,'다른 창에서 변경됨');storage.setItem(key,value);raw=value;s=next;blocked=false;return clone(s)}
 return {load,reset,recover,apply:e=>commit(engine.transition(s,e)),import:text=>commit(engine.decode(text)),export:()=>engine.encode(s),state:()=>clone(s),get blocked(){return blocked}};
}
g.TinyQuest={makeEngine,storageSlot};if(typeof module!=='undefined')module.exports=g.TinyQuest;
})(globalThis);
