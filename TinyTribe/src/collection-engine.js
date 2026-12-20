/* YAR31: R21 collection table + native Nature::finishProduction / User::tryDropCollectionObj.
 * Single owned item, one-time collection award. Immediate pickup is a restoration policy. */
'use strict';(function(g){
const check=(x,m)=>{if(!x)throw Error(m)},copy=x=>JSON.parse(JSON.stringify(x)),exact=(x,k)=>x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).sort().join(',')===k.split(',').sort().join(',');
function create(base,master,scene,raw,random=Math.random){
 const sets=raw.map(r=>Object.freeze({id:r.id,name:master.string(r.tag),items:Object.freeze(r.items.map(id=>{check(master.item(id),'수집품 원본 누락');return id})),award:Object.freeze(r.award.map(([id,qty])=>{check(master.item(id)&&Number.isSafeInteger(qty)&&qty>0,'컬렉션 보상 오류');return Object.freeze({id,qty})}))}));
 const ids=sets.flatMap(r=>r.items).sort((a,b)=>a-b);check(sets.length===5&&ids.length===15&&ids.every((id,i)=>id===10101+i),'컬렉션 원본 범위 오류');
 const empty=()=>({claimed:[]}),split=s=>{const {collections,...rest}=s;return rest},objects=new Map(scene.objects.map(o=>[o.id,o]));
 const owned=(s,id)=>base.balance(s,id)>0,ready=(s,id)=>{const r=sets.find(x=>x.id===id);return !!r&&!s.collections.claimed.includes(id)&&r.items.every(i=>owned(s,i))};
 function validate(s){const c=s.collections;check(exact(c,'claimed')&&Array.isArray(c.claimed)&&new Set(c.claimed).size===c.claimed.length&&c.claimed.every(id=>sets.some(r=>r.id===id&&r.items.every(i=>owned(s,i)))),'컬렉션 저장 오류');check(ids.every(id=>base.balance(s,id)<=1),'수집품 보유 범위 오류');return s}
 function drop(s){for(const id of ids){const chance=s.ledger.collectionRaw[id]??0;if(owned(s,id)||chance<=0)continue;check(Number.isSafeInteger(chance)&&chance<=100,'수집 확률 오류');const r=random();check(Number.isFinite(r)&&r>=0&&r<1,'수집 난수 오류');if(Math.floor(r*100)<chance)return id}return null}
 function credit(s,id,qty){const v=base.balance(s,id)+qty;check(Number.isSafeInteger(v)&&v>0,'컬렉션 지급 범위 오류');s.economy.balances[id]=v}
 function transition(s,e){if(e?.type==='collectionClaim'){validate(s);check(exact(e,'type,id')&&ready(s,e.id),'미완성 또는 이미 수령한 컬렉션');const n=copy(s),r=sets.find(r=>r.id===e.id);for(const a of r.award)credit(n,a.id,a.qty);n.collections.claimed.push(e.id);return validate(n)}
  const n={...base.transition(split(s),e),collections:copy(s.collections)};
  if(e?.type==='work'&&master.building(objects.get(e.id)?.kind)?.type===1006){const id=drop(n);if(id!==null){credit(n,id,1);n.ledger.collectionRaw[id]=-1;}}
  // Original owned flag is distinct from the configured chance; later gates cannot create duplicate collectibles.
  for(const id of ids)if(owned(n,id))n.ledger.collectionRaw[id]=-1;
  return n;
 }
 function encode(s){validate(s);const body={schema:12,snapshot:base.encode(split(s)),collections:s.collections};return JSON.stringify({...body,checksum:TinySnapshot.checksum(JSON.stringify(body))})}
 function decode(text){check(typeof text==='string'&&text.length<=1000000,'컬렉션 저장 크기 오류');const d=JSON.parse(text);if(d.schema!==12)return validate({...base.decode(text),collections:empty()});check(exact(d,'schema,snapshot,collections,checksum')&&TinySnapshot.checksum(JSON.stringify({schema:12,snapshot:d.snapshot,collections:d.collections}))===d.checksum,'컬렉션 체크섬 오류');return validate({...base.decode(d.snapshot),collections:d.collections})}
 return {...base,transition,encode,decode,fresh:()=>({...base.fresh(),collections:empty()}),collection:Object.freeze({sets:Object.freeze(sets),owned,ready,drop,validate})};
}
g.TinyCollection={create};if(typeof module!=='undefined')module.exports=g.TinyCollection;
})(globalThis);
