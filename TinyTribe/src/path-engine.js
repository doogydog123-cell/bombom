/* YAR29: R15 four-neighbour wave traversal; scene occupancy is a reconstruction. */
'use strict';(function(g){
const N=138, dirs=[[1,0],[0,1],[-1,0],[0,-1]],key=(x,y)=>y*N+x,inside=(x,y)=>Number.isInteger(x)&&Number.isInteger(y)&&x>=0&&x<N&&y>=0&&y<N;
// Until the native island tile mask is recovered, never advertise any bridge or the pirate as a reachable work target.
// A gate completion is not proof of a valid passage; no terrain cell is unblocked here.
function passageLock(s,o){if(!o)return null;if(o.id==='o1080'&&g.TinyWork?.pirateStage(s)<12)return '파올로 구조 및 다리 통행 허가 필요';if(o.id==='b200001')return g.TinyWork?.pirateOpen(s)||g.TinyWork?.bridgeReady(s)?null:'스톤게이트 개통 및 보상 수령 필요';if(o.id==='b200003'&&g.TinyWork?.pirateStage(s)>=13)return null;if(o.id==='b200004'&&g.TinyWork?.pirateStage(s)>=12)return null;if(o.id==='b200002'&&g.TinyWork?.pirateStage(s)>=8)return null;if(o.id==='b200000'&&g.TinyWork?.pirateStage(s)>=6)return null;if(o.source==='Buildings'&&[3075,3076].includes(o.kind))return '잠긴 다리 · 섬 통행은 아직 복원되지 않았습니다.';if(['o401','o352'].includes(o.id)&&g.TinyWork?.pirateStage(s)<3)return '분수 완료 및 고대 도시 대화 필요';if(['o918','o843','o732','o554'].includes(o.id)&&!g.TinyWork?.pirateOpen(s))return '동쪽 다리 통행 개방 후 이용할 수 있습니다.';if(['o176','o272','o346','o423','o555','o458','o418','o459','o516','o536','o586','o711','o515','o589','o374','o438'].includes(o.id)&&g.TinyWork?.pirateStage(s)<2)return '해적선 탐험 및 보상 수령 후 이용할 수 있습니다.';return null}
function create({scene,land,objects,removed=()=>false,open=()=>true,project,unproject,targetAllowed=()=>true,bridgeOpen=false}){
 const occupants=new Map(), terrain=new Uint8Array(N*N), blocked=new Uint8Array(N*N), allowed=new Uint8Array(N*N), footprints=new Map();
 for(let y=0;y<N;y++)for(let x=0;x<N;x++)allowed[key(x,y)]=+!!open(project(x,y));
 for(const [x,y] of land.sea_candidates)if(inside(x,y))terrain[key(x,y)]=blocked[key(x,y)]=1;
 for(const o of objects){if(removed(o)||['cross8857','cross8860','cross8849','sylvia8861'].includes(o.id))continue;const [w,h]=scene.records[o.kind]?.footprint||[1,1],cells=[];for(let i=0;i<Math.max(1,w);i++)for(let j=0;j<Math.max(1,h);j++){const x=o.x+i,y=o.y+j;if(inside(x,y)){if(bridgeOpen&&o.id==='b200001'&&x===40&&y>=59&&y<=61)continue;if(Number(bridgeOpen)>=13&&o.id==='b200003'&&x===85&&y>=91&&y<=93)continue;if(Number(bridgeOpen)>=12&&o.id==='b200004'&&y===66&&x>=84&&x<=86)continue;if(Number(bridgeOpen)>=8&&o.id==='b200002'&&x===66&&y>=96&&y<=98)continue;if(Number(bridgeOpen)>=6&&o.id==='b200000'&&y===85&&x>=41&&x<=43)continue;const k=key(x,y);if(o.kind===3367&&o.spawnQuest>=8674&&o.spawnQuest<=8703&&w===0&&h===0){cells.push([x,y]);continue;}blocked[k]=1;const ids=occupants.get(k)||[];ids.push(o.id);occupants.set(k,ids);cells.push([x,y])}}footprints.set(o.id,cells)}
 const pass=(x,y)=>inside(x,y)&&!!allowed[key(x,y)]&&!blocked[key(x,y)];
 function goals(o){if(!targetAllowed(o))return new Set();const cells=footprints.get(o.id)||[],out=new Set();if((o.id==='o454'&&Number(bridgeOpen)>=7)||(['ship8715','spill8744','pier8898'].includes(o.id)&&Number(bridgeOpen)>=15)){for(const [x,y] of [[37,41],[35,44],[33,45]])if(pass(x,y))out.add(key(x,y));return out;}for(const [x,y] of cells)for(const [dx,dy] of dirs)if(pass(x+dx,y+dy))out.add(key(x+dx,y+dy));return out}
 function route(p,o){const q=unproject(p),x=Math.round(q.x),y=Math.round(q.y);if(!inside(x,y)||!allowed[key(x,y)])return null;const goal=goals(o);if(!goal.size)return null;
  // A legacy position or newly spawned resident may start on an occupied tile; allow leaving that tile only.
  const start=key(x,y),parent=new Int32Array(N*N).fill(-1),queue=new Int32Array(N*N);let head=0,tail=0,found=-1;queue[tail++]=start;parent[start]=start;
  while(head<tail){const k=queue[head++];if(goal.has(k)){found=k;break}const a=k%N,b=Math.floor(k/N);for(const [dx,dy] of dirs){const X=a+dx,Y=b+dy;if(!pass(X,Y))continue;const z=key(X,Y);if(parent[z]!==-1)continue;parent[z]=k;queue[tail++]=z}}
  if(found<0)return null;const cells=[];for(let k=found;k!==start;k=parent[k])cells.push([k%N,Math.floor(k/N)]);cells.reverse();if(pass(x,y))cells.unshift([x,y]);const points=cells.map(([x,y])=>project(x,y));let length=0,last=p;for(const v of points){length+=Math.hypot(v.x-last.x,v.y-last.y);last=v}return {cells,points,length};
 }
 function choose(units,o,busy,preferred=null){const choices=units.filter(u=>!busy(u)).map(u=>({u,route:route(u.p,o)})).filter(v=>v.route);return choices.find(v=>v.u.id===preferred)||choices.sort((a,b)=>a.route.length-b.route.length||String(a.u.id).localeCompare(String(b.u.id)))[0]||null}
 function exitPoint(o,anchor,targets=[]){const seen=new Map(),workCells=new Set(targets.flatMap(t=>[...goals(t)]));function component(k){if(seen.has(k))return seen.get(k);const cells=[k],visited=new Set(cells);let work=0;for(let i=0;i<cells.length;i++){const a=cells[i]%N,b=Math.floor(cells[i]/N);if(workCells.has(cells[i]))work++;for(const [dx,dy] of dirs){const x=a+dx,y=b+dy,z=key(x,y);if(pass(x,y)&&!visited.has(z)){visited.add(z);cells.push(z)}}}const score={size:cells.length,work};for(const z of cells)seen.set(z,score);return score}const candidates=[...goals(o)].map(k=>({p:project(k%N,Math.floor(k/N)),...component(k)}));candidates.sort((a,b)=>Number(b.work>0)-Number(a.work>0)||b.size-a.size||Math.hypot(a.p.x-anchor.x,a.p.y-anchor.y)-Math.hypot(b.p.x-anchor.x,b.p.y-anchor.y));return candidates[0]?.p||null}
 // YAR67: plan through *eligible removable* objects only, never through sea, fog,
 // permanent structures or another locked target. Weighted per-cell cost is an
 // estimate (multi-tile objects can be counted more than once), not a guarantee.
 function clearancePlan(units,targets,obstacles,costOf=()=>1){
  const removable=new Map(obstacles.filter(o=>targetAllowed(o)).map(o=>[o.id,o]));
  const goal=new Set(),cost=new Float64Array(N*N).fill(Infinity);
  for(let k=0;k<cost.length;k++){if(!allowed[k]||terrain[k])continue;const ids=occupants.get(k)||[];if(ids.some(id=>!removable.has(id)))continue;cost[k]=ids.reduce((sum,id)=>sum+Math.max(1,Number(costOf(removable.get(id)))||1),0);}
  for(const t of targets){if(!targetAllowed(t))continue;if(t.id==='o454'&&Number(bridgeOpen)>=7){for(const [x,y] of [[37,41],[35,44],[33,45]])if(Number.isFinite(cost[key(x,y)]))goal.add(key(x,y));continue;}for(const [x,y] of footprints.get(t.id)||[])for(const [dx,dy] of dirs){const X=x+dx,Y=y+dy;if(inside(X,Y)&&Number.isFinite(cost[key(X,Y)]))goal.add(key(X,Y));}}
  if(!goal.size)return null;
  // Dijkstra, prioritising estimated work cycles over walking distance.
  const dist=new Float64Array(N*N).fill(Infinity),parent=new Int32Array(N*N).fill(-1),heap=[];
  function push(k,d){let i=heap.length;heap.push([k,d]);while(i){const p=(i-1)>>1;if(heap[p][1]<=d)break;heap[i]=heap[p];i=p}heap[i]=[k,d]}
  function pop(){const first=heap[0],v=heap.pop();if(heap.length){let i=0;while(i*2+1<heap.length){let j=i*2+1;if(j+1<heap.length&&heap[j+1][1]<heap[j][1])j++;if(heap[j][1]>=v[1])break;heap[i]=heap[j];i=j}heap[i]=v}return first}
  for(const u of units){const q=unproject(u.p),x=Math.round(q.x),y=Math.round(q.y);if(!inside(x,y)||!allowed[key(x,y)]||terrain[key(x,y)])continue;const k=key(x,y);dist[k]=0;parent[k]=k;push(k,0)}
  let end=-1;while(heap.length){const [k,d]=pop();if(d!==dist[k])continue;if(goal.has(k)){end=k;break}const x=k%N,y=Math.floor(k/N);for(const [dx,dy] of dirs){const X=x+dx,Y=y+dy;if(!inside(X,Y))continue;const z=key(X,Y),v=d+1+cost[z]*100000;if(v<dist[z]){dist[z]=v;parent[z]=k;push(z,v)}}}
  if(end<0)return null;const cells=[];for(let k=end;parent[k]!==k;k=parent[k])cells.push(k);cells.reverse();
  const ids=[...new Set(cells.flatMap(k=>occupants.get(k)||[]))];
  for(const id of ids){const o=removable.get(id);if(!o)continue;const plan=choose(units,o,()=>false);if(plan)return {o,plan,estimatedCycles:ids.reduce((n,id)=>n+Math.max(1,Number(costOf(removable.get(id)))||1),0),obstacleCount:ids.length,planned:true};}
  return null;
 }
 return {pass,route,choose,goals,exitPoint,clearancePlan};
}
// Suggest a reachable, removable natural obstacle near an inaccessible target.
// This is a waypoint heuristic, not a promise that one removal opens the route.
function clearanceHint(nav,units,targets,obstacles,costOf){if(!units.length||!targets.length)return null;if(nav.clearancePlan)return nav.clearancePlan(units,targets,obstacles,costOf);const distance=o=>Math.min(...targets.map(t=>Math.abs(t.x-o.x)+Math.abs(t.y-o.y)));const ordered=obstacles.filter(o=>!targets.some(t=>t.id===o.id)).map(o=>({o,d:distance(o)})).sort((a,b)=>a.d-b.d);let best=null;for(const v of ordered){if(best&&v.d>best.d)break;const plan=nav.choose(units,v.o,()=>false);if(plan&&(!best||plan.route.length<best.plan.route.length))best={...v,plan};}return best}
// Check prospective or active crab access using real occupancy and resident positions.
// Building suggestions are proven by a hypothetical removal, never applied automatically.
function diagnoseAccess(options,units,target,buildings=[]){
 const opts={...options,removed:o=>o.id!==target.id&&options.removed(o)};
 const nav=create(opts);if(nav.choose(units,target,()=>false))return {reachable:true};
 const near=buildings.slice().sort((a,b)=>Math.abs(a.x-target.x)+Math.abs(a.y-target.y)-Math.abs(b.x-target.x)-Math.abs(b.y-target.y));
 const hint=nav.clearancePlan(units,[target],near,()=>1);if(hint){const b=hint.o;const alternate=create({...opts,removed:o=>o.id===b.id||opts.removed(o)});if(alternate.choose(units,target,()=>false))return {reachable:false,blocker:b};}
 // Prefer nearby candidates if the path spans a building footprint or starts inside one.
 for(const b of near.slice(0,6)){if(Math.abs(b.x-target.x)+Math.abs(b.y-target.y)>12)break;const alternate=create({...opts,removed:o=>o.id===b.id||opts.removed(o)});if(alternate.choose(units,target,()=>false))return {reachable:false,blocker:b};}
 return {reachable:false};
}
const api={create,dirs,passageLock,clearanceHint,diagnoseAccess};g.TinyPath=api;if(typeof module!=='undefined')module.exports=api;
})(globalThis);
