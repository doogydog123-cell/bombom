/* YAR28: R14 native hire cost; rows 82/83 original supply quantity/time.
 * Supply activation and repeat scheduling are explicitly provisional. */
'use strict';(function(g){
const check=(v,m)=>{if(!v)throw Error(m)},copy=x=>JSON.parse(JSON.stringify(x)),exact=(x,k)=>x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).sort().join(',')===k.split(',').sort().join(',');
function create(base,master,scene){
 const facilities=[['o1468',82],['o1763',83]].map(([id,row])=>{const r=master.recipe(row),o=scene.objects.find(x=>x.id===id);check(o&&r&&o.kind===r.kind&&r.ingredients.length===0&&r.qty===13&&r.seconds===5400,'보급 원본 연결 오류');return Object.freeze({id,row,kind:r.kind,item:r.product,qty:r.qty,seconds:r.seconds,name:master.building(r.kind).name})});
 const empty=()=>Object.fromEntries(facilities.map(f=>[f.id,f.seconds]));
 const split=s=>{const {provisions,provisionTotals,...rest}=s;return rest};
 const active=s=>base.status(s,8001)===3;
 const missing=s=>[6001,6002].filter(id=>base.balance(s,id)<1);
 // Read-only availability, separate from claim/assignment. No automatic collection.
 function summary(s){const running=active(s),food=base.balance(s,6001),water=base.balance(s,6002);return {active:running,food,water,budget:Math.min(food,water),ready:running?facilities.filter(f=>s.provisions[f.id]===0).map(f=>f.item):[],remaining:Object.fromEntries(facilities.map(f=>[f.item,s.provisions[f.id]]))};}
 function validate(p){check(exact(p,facilities.map(f=>f.id).join(','))&&facilities.every(f=>Number.isSafeInteger(p[f.id])&&p[f.id]>=0&&p[f.id]<=f.seconds),'보급 저장 오류');return p}
 function change(s,id,delta){const qty=base.balance(s,id)+delta;check(Number.isSafeInteger(qty)&&qty>=0,'보급 자원 부족');if(qty)s.economy.balances[id]=qty;else delete s.economy.balances[id]}
 const population=s=>2+s.buildings.list.filter(b=>b.kind===3091&&!b.remaining).reduce((n,b)=>n+(b.upgrade?2:1),0);
 // YAR99: completed housing only. Existing countdowns retain their saved duration.
 const supplyQty=(s,f)=>f.item===6001?Math.max(f.qty,Math.min(60,(population(s)>=8?3:2)*population(s))):f.qty;
 const supplySeconds=(s,f)=>f.item===6001&&population(s)>=8?3600:f.seconds;
 // YAR102: record shortened cycles only; untagged legacy countdowns retain the original denominator.
 const supplyTotal=(s,f)=>s.provisionTotals?.[f.id]??f.seconds;
 const validateTotals=(p,t)=>{if(t!==undefined){const f=facilities.find(x=>x.item===6001);check(exact(t,f.id)&&t[f.id]===3600&&p[f.id]<=t[f.id],'보급 총시간 저장 오류')}return t};
 const ration=Object.freeze({food:10,coins:100,threshold:3});
 const rationRequirements=s=>[...(!active(s)?['첫 대화 이후 이용 가능']:[]),...(base.balance(s,6001)>ration.threshold?['음식 3개 이하일 때 이용 가능']:[]),...(s.provisions[facilities.find(f=>f.item===6001).id]===0?['먼저 무료 음식 보급을 수령하세요']:[]),...(base.balance(s,6004)<ration.coins?['코인 100개 필요']:[])];
 function transition(s,e){
  if(!['workAssign','supplyAdvance','supplyClaim','supplyFinish','emergencyRation'].includes(e?.type))return {...base.transition(split(s),e),provisions:copy(s.provisions),...(s.provisionTotals?{provisionTotals:copy(s.provisionTotals)}:{})};
  validate(s.provisions);validateTotals(s.provisions,s.provisionTotals);const n=copy(s);
  if(e.type==='workAssign'){const count=e.count??1;check((exact(e,'type,id,cycle')||exact(e,'type,id,cycle,count')&&Number.isInteger(count)&&count>=2&&count<=TinyWork.batchLimit(base,s,e.id))&&base.eligible(s,e.id)&&e.cycle===base.cycles(s,e.id)+1,'작업 배정 조건 오류');const fail=missing(s);check(!fail.length,fail.map(id=>id===6001?'음식 1개 필요':'물 1개 필요').join(' · '));for(const id of [6001,6002]){const cost=(base.ruleFor(e.id,s).cost||[]).filter(x=>x[0]===id&&x[1]>0).reduce((sum,x)=>sum+x[1],0);check(base.balance(s,id)>=cost+count,(id===6001?'음식 ':'물 ')+(cost+count)+'개 필요 (작업 배정 포함)');change(n,id,-count);}}
  else if(e.type==='emergencyRation'){check(exact(e,'type'),'긴급 식량 요청 오류');const fail=rationRequirements(s);check(!fail.length,fail.join(' · '));change(n,6004,-ration.coins);change(n,6001,ration.food);}
  else if(e.type==='supplyAdvance'){check(exact(e,'type,seconds')&&active(s)&&Number.isSafeInteger(e.seconds)&&e.seconds>=1&&e.seconds<=60&&facilities.some(f=>s.provisions[f.id]>0),'보급 시간 오류');for(const f of facilities)n.provisions[f.id]=Math.max(0,n.provisions[f.id]-e.seconds)}
  else if(e.type==='supplyFinish'){const f=facilities.find(f=>f.id===e.id);check(exact(e,'type,id')&&active(s)&&f&&s.provisions[f.id]>0,'진행 중 보급만 즉시 완료 가능');change(n,6005,-TinyWork.speedPrice(s.provisions[f.id]));n.provisions[f.id]=0;}
  else {const f=facilities.find(f=>f.id===e.id);check(exact(e,'type,id')&&active(s)&&f&&s.provisions[f.id]===0,'보급 수령 대기 중');change(n,f.item,supplyQty(n,f));n.provisions[f.id]=supplySeconds(n,f);if(f.item===6001){if(n.provisions[f.id]!==f.seconds)n.provisionTotals={[f.id]:n.provisions[f.id]};else delete n.provisionTotals;}}
  return n;
 }
 function encode(s){validate(s.provisions);validateTotals(s.provisions,s.provisionTotals);const body={schema:11,snapshot:base.encode(split(s)),provisions:s.provisions,...(s.provisionTotals?{provisionTotals:s.provisionTotals}:{})};return JSON.stringify({...body,checksum:TinySnapshot.checksum(JSON.stringify(body))})}
 function decode(text){check(typeof text==='string'&&text.length<=1000000,'보급 저장 크기 오류');const d=JSON.parse(text);if(d.schema!==11)return {...base.decode(text),provisions:empty()};const tagged=Object.hasOwn(d,'provisionTotals'),body={schema:11,snapshot:d.snapshot,provisions:d.provisions,...(tagged?{provisionTotals:d.provisionTotals}:{})};check(exact(d,tagged?'schema,snapshot,provisions,provisionTotals,checksum':'schema,snapshot,provisions,checksum')&&TinySnapshot.checksum(JSON.stringify(body))===d.checksum,'보급 체크섬 오류');const provisions=validate(d.provisions);validateTotals(provisions,d.provisionTotals);return {...base.decode(d.snapshot),provisions,...(tagged?{provisionTotals:d.provisionTotals}:{})}}
 return {...base,transition,encode,decode,fresh:()=>({...base.fresh(),provisions:empty()}),provision:Object.freeze({facilities,active,missing,validate,summary,supplyQty,supplySeconds,supplyTotal,population,ration,rationRequirements})};
}
g.TinyProvision={create};if(typeof module!=='undefined')module.exports=g.TinyProvision;
})(globalThis);
