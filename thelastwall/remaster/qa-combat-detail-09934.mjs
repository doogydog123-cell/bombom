import assert from 'node:assert/strict';
import {overlap,budgets,placeDetails} from '../combat-detail-09934.mjs';
let checks=0;const test=(value)=>{assert.ok(value);checks++};
for(const [w,h] of [[360,640],[390,844],[960,740]])for(const n of [5,50,100,200,500]){
 const lim=budgets(n,w),rows=[],reserved=[{x:w-126,y:10,w:118,h:107}];let seed=123;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 rows.push({type:'bar',x:w/2-15,y:h/2-15,w:30,h:6,priority:100,distance:0,seq:0});
 for(let i=0;i<n;i++){const x=rand()*w,y=rand()*h;rows.push({type:'bar',x,y,w:18,h:5,priority:50,distance:i,seq:i+1},{type:'damage',x,y:y-10,w:36,h:14,priority:25,distance:i,seq:n+i+1});}
 const placed=placeDetails(rows,w,h,lim,reserved);test(placed.some(x=>x.seq===0));test(placed.filter(x=>x.type==='bar').length<=lim.bars);test(placed.filter(x=>x.type==='damage').length<=lim.damage);test(JSON.stringify(placed)===JSON.stringify(placeDetails(rows,w,h,lim,reserved)));
 for(let i=0;i<placed.length;i++){const r=placed[i];test(r.x>=2&&r.y>=2&&r.x+r.w<=w-2&&r.y+r.h<=h-2);test(!reserved.some(a=>overlap(a,r)));test(!placed.slice(0,i).some(a=>overlap(a,r)));}
}
console.log(JSON.stringify({checks,scope:'layout bounds, priority, determinism, overlap and caps; no GPU'}));
