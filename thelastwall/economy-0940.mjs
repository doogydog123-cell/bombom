// Economy candidate: runtime-only campaign dawn grants. No account or combat writes.
export function dawnLimit(ch,round,total,rawGold,gem=0,natural=0){
 if(!Number.isFinite(rawGold)||rawGold<0||!Number.isFinite(gem)||gem<0||!Number.isFinite(natural)||natural<0||ch<1||ch>15)return rawGold;
 const normal=Math.max(0,rawGold-gem);let cap;
 if(ch===1)cap=round===2?4:round===3?Math.min(3,Math.ceil(natural*.6)):Math.min(5,Math.ceil(natural*.7));
 else if(round===1)cap=ch<=5?8:ch<=10?10:12;
 else {
   // Keep a marginal return on each mine; limit stacked support rather than capping the whole wallet.
   const income=Math.max(ch===2&&natural>0?3:0,Math.ceil(natural*.65));
   const support=ch<=5?0:ch<=9?(round===total?3:2):(round===total?5:3);
   cap=income+support;
 }
 return Math.min(normal,cap)+Math.min(gem,rawGold);
}
export function remasterDawn(index,buildings){
 if(index===0)return 0;if(index===1)return 4;
 return (index===2?1:2)+Object.values(buildings).reduce((n,b)=>n+(b.income||0),0);
}
export function remasterBuilding(b){return {...b,price:b.kind===0?3:b.price,income:b.kind===0?2:b.kind===1?1:b.income,desc:b.kind===0?'매일 골드+2':b.kind===1?'매일 골드+1':b.desc};}

export function baseReserve(building,buildings,basePrice=2){return building.slot!==511000&&!buildings[511000]?basePrice:0}
