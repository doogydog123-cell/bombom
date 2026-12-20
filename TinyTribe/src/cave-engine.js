/* YAR21 — native table adapter and isolated cave energy rehearsal.
 * No economy/quest/save mutation. Dig adjacency is a provisional test policy.
 */
'use strict';(function(g){
 const check=(v,msg)=>{if(!v)throw Error(msg)};
 const int=Number.isSafeInteger, SIZE=16, ENERGY=6027;
 function entryEnergy(level,attempts){check(int(level)&&level>=1&&level<=29&&int(attempts)&&attempts>=0,'동굴 입장 조건 오류');return level+(attempts===0?9:15)}
 function canOrder(energy){return int(energy)&&energy>0}
 function spend(energy,alreadyDug){check(int(energy)&&energy>=0&&typeof alreadyDug==='boolean','행동력 상태 오류');if(alreadyDug)return energy;check(canOrder(energy),'행동력 부족');return energy-1}
 function create(master,db){
  const kinds=db.tables.cave.map(x=>x.kind),maps=new Map();
  for(const kind of kinds){const c=master.cave(kind);check(c.grid.length===16&&c.legend.length===16,'동굴 원본 구조 오류 '+kind);const legend=new Map();for(const [code,id] of c.legend){if(!code)break;if(!legend.has(code))legend.set(code,id)}
   const cells=[];for(let y=0;y<SIZE;y++)for(let x=0;x<SIZE;x++){const ch=c.grid[15-y][x]??null;const cave=ch===null?null:![' ','.','\0'].includes(ch),way=ch===null?null:![' ','.','L','~','\0'].includes(ch);cells.push(Object.freeze({x,y,ch,cave,way,kind:cave?(legend.get(ch.charCodeAt(0))??3000):3000,entry:ch==='S'}))}
   const entrances=cells.filter(x=>x.entry);check(entrances.length===1,'동굴 시작 위치 오류 '+kind);
   const get=(x,y)=>int(x)&&int(y)&&x>=0&&x<SIZE&&y>=0&&y<SIZE?cells[y*SIZE+x]:null;
   const rewards=explored=>{check(typeof explored==='boolean','보물 탐험 여부 오류');return c.itemsRaw.filter(x=>x.off===(explored?636:584)&&x.item>0).map(x=>Object.freeze({...x}))};
   maps.set(kind,Object.freeze({kind,name:(master.building(kind)?.name||`동굴 ${kind}`).split('|')[0],raw:c,entry:entrances[0],cells:Object.freeze(cells),get,rewards,oddRows:c.grid.map((s,i)=>({row:i,length:s.length})).filter(x=>x.length!==16)}))
  }
  function map(kind){return maps.get(kind)||null}
  // Rehearsal only: cardinal adjacent excavation, no RNG/rewards/real quest state.
  function start(kind,level,attempts){const m=map(kind);check(m,'동굴 없음');return Object.freeze({kind,level,attempts,energy:entryEnergy(level,attempts),position:Object.freeze({x:m.entry.x,y:m.entry.y}),dug:Object.freeze([m.entry.y*16+m.entry.x])})}
  function step(s,x,y){const m=map(s.kind),c=m?.get(x,y);check(c?.way===true,'이동할 수 없는 검증 칸');check(Math.abs(s.position.x-x)+Math.abs(s.position.y-y)===1,'인접한 칸만 선택하세요');check(canOrder(s.energy),'행동력 부족');const i=y*16+x,already=s.dug.includes(i);return Object.freeze({...s,energy:spend(s.energy,already),position:Object.freeze({x,y}),dug:Object.freeze(already?[...s.dug]:[...s.dug,i])})}
  return Object.freeze({kinds:Object.freeze(kinds),map,start,step});
 }
 g.TinyCave={create,entryEnergy,canOrder,spend,ENERGY};if(typeof module!=='undefined')module.exports=g.TinyCave;
})(globalThis);
