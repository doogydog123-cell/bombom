// Node: node thelastwall/economy-0940-audit.mjs
import {readFileSync} from 'node:fs';
import {dawnLimit} from './economy-0940.mjs';
const raw=readFileSync(new URL('./index.html',import.meta.url),'utf8');
function extract(name){const tag="const "+name+"=",i=raw.indexOf(tag)+tag.length;return JSON.parse(raw.slice(i,raw.indexOf(";\n",i)))}
function supply(ch,first,last){let n=0;if(ch>=10)n+=ch>=12?(first?18:10):(first?10:4);if(ch===6)n+=first?8:4;if(ch>=7&&ch<=9)n+=first?12:6;if(ch===10||ch===11)n+=first?6:4;if(ch===11||ch>=12)n+=first?10:6;if(ch>=12)n+=first?8:last?16:8;return n}
function simulate(data,cardData,dawnLimit,c,policy,trial,seed){
 let gold=0;const built=c.slots.map(()=>null),results=[],mods=new Set();let free=0,cardGold=0,upgrade=0;
 const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296),sb=data.sourceBuildings;
 for(let i=0;i<c.stages.length;i++){
  const st=c.stages[i],round=i+1;if(st.direct){results.push({round,filled:0,gold,upgrade,free,cardGold});continue}
  const natural=i?built.reduce((n,b)=>n+(b?sb[b]?.income||0:0),0):0,raw=st.startGold+natural+supply(c.id,i===0,i===c.stages.length-1);
  gold+=trial?dawnLimit(c.id,round,c.stages.length,raw,0,natural):raw;
  const eligible=j=>{const slot=c.slots[j];if(slot.unlock>round)return [];return (built[j]?sb[built[j]]?.next||[]:slot.options).filter(id=>Number.isFinite(sb[id]?.price))};
  function chooseBuy(up=false){
   const options=c.slots.flatMap((slot,j)=>Boolean(built[j])===up?eligible(j).map(id=>({j,id,b:sb[id]})):[]).filter(o=>o.b.price<=gold);
   if(!options.length)return false;
   for(const o of options){const k=o.b.kind;o.score=(o.j===0&&!built[0]?100:0)+(policy==="economy"?(k===0?30:k===1?20:0):policy==="defense"?(k>=2?30:0):(k===0?12:k>=2?14:0))-o.b.price*.2+rnd()*.1}
   options.sort((a,b)=>b.score-a.score);const x=options[0];gold-=x.b.price;if(up)upgrade++;built[x.j]=x.id;return true;
  }
  if(policy!=="defense"){
   const pool=cardData.pools[st.hammer]?.DropConfigID||[],rows=[];
   for(const [id,w] of pool){if(w<=0)continue;const q=cardData.hammerCards[id];if(!q)continue;
    if(id>=1593201&&id<=1593203){if(!cardGold)rows.push({w,gold:q.buff[2]});continue}
    if(id>=1592901&&id<=1593103){if(!mods.has(id)&&q.buff?.length)rows.push({w,mod:id});continue}
    if(q.type!==13)continue;const [from,to]=q.function[0]||[],src=cardData.buildings[from],dst=cardData.buildings[to];if(!src||!dst||!sb[to])continue;
    const targets=[];for(let j=0;j<built.length;j++){const slot=c.slots[j];if(slot.unlock>round)continue;const local=built[j]??slot.id,lr=cardData.buildings[local];if(local===from&&Number.isFinite(sb[to].price)){targets.push({j,id:to});continue}if(!lr||lr.type!==src.type||lr.lv!==src.lv)continue;const opts=eligible(j).filter(x=>cardData.buildings[x]?.type===dst.type&&cardData.buildings[x]?.lv===dst.lv);if(opts.length===1)targets.push({j,id:opts[0]})}
    if(targets.length)rows.push({w,targets});
   }
   let weight=rows.reduce((n,x)=>n+x.w,0),roll=rnd()*weight;for(const row of rows){roll-=row.w;if(roll>=0)continue;if(row.gold){gold+=row.gold;cardGold+=row.gold}else if(row.mod){mods.add(row.mod)}else{const x=row.targets[0];if(built[x.j])upgrade++;built[x.j]=x.id;free++;}break}
  }
  let count=0;while(count++<40&&chooseBuy()){}
  // Preserve liquidity for remaining basic facilities (no premature paid upgrades).
  if(c.slots.every((s,j)=>!s.options.length||built[j])||i===c.stages.length-1){count=0;while(count++<20&&chooseBuy(true)){}}
  results.push({round,filled:built.filter(Boolean).length,gold,upgrade,free,cardGold});
 }
 return results;
}
function runAudit(data,cardData,dawnLimit){
 return data.chapters.map(c=>{const n=c.slots.filter(s=>s.options.length).length,runs=[];
 for(const policy of ["defense","balanced","economy"])for(let seed=1;seed<=100;seed++)runs.push({policy,old:simulate(data,cardData,dawnLimit,c,policy,false,seed),trial:simulate(data,cardData,dawnLimit,c,policy,true,seed)});
 const summarize=key=>({avgFilled:runs[0][key].map((_,i)=>Math.round(runs.reduce((a,r)=>a+r[key][i].filled,0)/runs.length*10)/10),avgGold:runs[0][key].map((_,i)=>Math.round(runs.reduce((a,r)=>a+r[key][i].gold,0)/runs.length*10)/10),completedByRound2:runs.filter(r=>r[key][1]?.filled>=n).length,completedByLast:runs.filter(r=>r[key].at(-1).filled>=n).length,avgUpgrades:Math.round(runs.reduce((a,r)=>a+r[key].at(-1).upgrade,0)/runs.length*10)/10,completionByPolicy:Object.fromEntries(["defense","balanced","economy"].map(policy=>[policy,runs.filter(r=>r.policy===policy&&r[key].at(-1).filled>=n).length]))});
 return {chapter:c.id,slots:n,rounds:c.stages.length,old:summarize("old"),trial:summarize("trial")};
 });
}
console.log(JSON.stringify(runAudit(extract('DATA'),extract('SOURCE4'),dawnLimit),null,2));
