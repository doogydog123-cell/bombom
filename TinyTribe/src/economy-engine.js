/* YAR10: confirmed-resource wallet. Initial native user balances, barn caps and level reward timing are unknown. */
'use strict';(function(g){
const check=(x,m)=>{if(!x)throw Error(m)},copy=x=>JSON.parse(JSON.stringify(x)),XP=6007,MAX=10000;
const canonical=id=>+id===6138?6125:+id;
function normalizeCoffee(s){const b=s.economy.balances;if(b[6138]){const sum=(b[6125]||0)+b[6138];check(Number.isSafeInteger(sum),'커피 수량 범위 오류');b[6125]=sum;delete b[6138]}return s}
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
function create(quest,master,{resolveSettlement=null,allowWorldClaims=false}={}){
 const fingerprint=quest.fingerprint+':'+master.meta.sqlite_sha256, count=(s,id)=>s.economy.balances[id]||0;
 function fresh(){return {...quest.fresh(),economy:{balances:{},settled:{},events:[]}}}
 function applyAmounts(s,lines){check(Array.isArray(lines)&&lines.length<=256,'거래 항목 오류');const delta={},debits={};for(const l of lines){check(l&&Number.isSafeInteger(l.id)&&master.item(l.id)&&Number.isSafeInteger(l.delta)&&l.delta!==0,'재화 ID 또는 수량 오류');check(l.id!==XP||l.delta>0,'경험치는 소비할 수 없습니다');const id=canonical(l.id);delta[id]=(delta[id]||0)+l.delta;if(l.delta<0)debits[id]=(debits[id]||0)-l.delta;check(Number.isSafeInteger(delta[id])&&Number.isSafeInteger(debits[id]||0),'재화 범위 오류')}
  for(const [id,v] of Object.entries(debits))check(count(s,id)>=v,'확인된 재화 부족: '+id);const next={...s.economy.balances};for(const [id,v] of Object.entries(delta)){const result=(next[id]||0)+v;check(Number.isSafeInteger(result)&&result>=0,'확인된 재화 부족: '+id);if(result)next[id]=result;else delete next[id]}s.economy.balances=next;
 }
 function transition(s,event){check(event&&typeof event==='object','이벤트 오류');check(s.economy.events.length<MAX,'이벤트 한도 초과');let next=normalizeCoffee(copy(s));
  if(event.type==='dialog'||(allowWorldClaims&&event.type==='claim')){next=event.type==='claim'?quest.qaTransition(next,event):quest.transition(next,event);const row=quest.rows[event.row];applyAmounts(next,row.rewards.filter(r=>r.effect==='addResource'&&r.count!==0).map(r=>({id:r.id,delta:r.count})));}
  else if(event.type==='settle'){check(Object.keys(event).sort().join(',')==='id,source,type'&&typeof event.id==='string'&&/^[a-zA-Z0-9][a-zA-Z0-9:_-]{0,119}$/.test(event.id)&&typeof event.source==='string'&&event.source.length<=120,'거래 식별자 오류');check(!own(next.economy.settled,event.id),'이미 처리한 거래');check(typeof resolveSettlement==='function','실제 작업 규칙 미연결');const lines=resolveSettlement(copy(next),copy(event));check(Array.isArray(lines)&&lines.length>0,'검증된 거래 규칙 없음');applyAmounts(next,lines);next.economy.settled[event.id]=true;}
  else throw Error('지원하지 않는 경제 이벤트');next.economy.events.push(copy(event));return next;
 }
 function encode(s){return JSON.stringify({schema:2,dataset:fingerprint,events:s.economy.events})}
 function decode(text){check(typeof text==='string'&&text.length<=1000000,'저장 크기 오류');let d;try{d=JSON.parse(text)}catch{throw Error('저장 JSON 형식 오류')};check(d&&Array.isArray(d.events),'저장 형식 오류');if(d.schema===1){quest.decode(text)}else check(Object.keys(d).sort().join(',')==='dataset,events,schema'&&d.schema===2&&d.dataset===fingerprint&&d.events.length<=MAX,'데이터 버전 불일치');let s=fresh();for(const e of d.events)s=transition(s,e);return s;}
 function growth(s){const xp=count(s,XP),row=master.levelForXP(xp),next=master.growth(row.level+1);return {xp,level:row.level,min:row.xp,next:next?.xp??null,progress:xp-row.xp,required:next?next.xp-row.xp:null,levelRewardsApplied:false};}
 function inventory(s){return Object.entries(s.economy.balances).map(([id,qty])=>({id:Number(id),qty,...master.item(Number(id))})).sort((a,b)=>a.id-b.id)}
 return {...quest,fresh,transition,encode,decode,growth,inventory,balance:count,qaTransition:undefined,sourcePolicy:'confirmed credits only; unknown native starting balances not asserted'};
}
const KEY='tinytribe.yar10.economy.v2',OLD='tinytribe.yar07.questlab.v1';
function openSlot(engine,storage,storageSlot){const slot=storageSlot(engine,storage,KEY);const oldLoad=slot.load;let migrated=false;slot.load=()=>{oldLoad();if(storage.getItem(KEY)===null){const raw=storage.getItem(OLD);if(raw!==null){slot.import(raw);migrated=true;}}return true};Object.defineProperty(slot,'migrated',{get:()=>migrated});return slot}
g.TinyEconomy={create,openSlot,KEY,OLD,normalizeCoffee};if(typeof module!=='undefined')module.exports=g.TinyEconomy;
})(globalThis);
