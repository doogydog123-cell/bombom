// Single source of truth for rendered structures, collision and navigation.
import {CHAPTER_ONE} from './chapter1.mjs';
const border=CHAPTER_ONE.nav.outline;
// Exact ray-crossing test, indexed by integer z strip. No geometry quantization.
const strips=new Map(), offsets=Array.from({length:8},(_,i)=>[Math.cos(i*Math.PI/4),Math.sin(i*Math.PI/4)]);
for(let i=0,j=border.length-1;i<border.length;j=i++){
 const [a,b]=border[i],[c,d]=border[j];if(b===d)continue;
 const edge=[a,b,c,d];for(let k=Math.floor(Math.min(b,d));k<=Math.floor(Math.max(b,d));k++){
  let bucket=strips.get(k);if(!bucket)strips.set(k,bucket=[]);bucket.push(edge);
 }
}
function chapterInsideExact(x,z){
 let inside=false;const edges=strips.get(Math.floor(z));if(!edges)return false;
 for(const [a,b,c,d] of edges)if((b>z)!==(d>z)&&x<(c-a)*(z-b)/(d-b)+a)inside=!inside;
 return inside;
}
// Certify whole unit cells only when no polygon edge bounding box touches them.
// Boundary cells always use the unchanged ray-crossing calculation.
const gridMinX=Math.floor(Math.min(...border.map(p=>p[0]))),gridMinZ=Math.floor(Math.min(...border.map(p=>p[1])));
const gridW=Math.floor(Math.max(...border.map(p=>p[0])))-gridMinX+1,gridH=Math.floor(Math.max(...border.map(p=>p[1])))-gridMinZ+1;
const chapterGrid=new Int8Array(gridW*gridH);
for(let i=0,j=border.length-1;i<border.length;j=i++){
 const [a,b]=border[i],[c,d]=border[j];
 for(let z=Math.floor(Math.min(b,d));z<=Math.floor(Math.max(b,d));z++)
  for(let x=Math.floor(Math.min(a,c));x<=Math.floor(Math.max(a,c));x++)
   chapterGrid[(z-gridMinZ)*gridW+x-gridMinX]=2;
}
for(let z=0;z<gridH;z++)for(let x=0;x<gridW;x++){
 const k=z*gridW+x;if(chapterGrid[k]!==2)chapterGrid[k]=chapterInsideExact(gridMinX+x+.5,gridMinZ+z+.5)?1:-1;
}
export function chapterInside(x,z){
 const ix=Math.floor(x)-gridMinX,iz=Math.floor(z)-gridMinZ;
 if(ix>=0&&ix<gridW&&iz>=0&&iz<gridH){const value=chapterGrid[iz*gridW+ix];if(value!==2)return value===1;}
 return chapterInsideExact(x,z);
}
function chapterClear(x,z,r=0){if(!chapterInside(x,z))return false;if(!r)return true;for(const [dx,dz] of offsets)if(!chapterInside(x+dx*r,z+dz*r))return false;return true}
const chapterNodes=CHAPTER_ONE.nav.polys.map(p=>({x:p.reduce((s,v)=>s+v[0],0)/p.length,z:p.reduce((s,v)=>s+v[2],0)/p.length}));
export const MAPS={
 chapter1:{name:CHAPTER_ONE.name,ground:0x72634d,road:0x81745b,obstacles:[],chapter:CHAPTER_ONE},
 outpost:{name:'방벽 전초기지',ground:0x555950,road:0x41484a,towerZ:-2,obstacles:[
 {id:'command',x:-5.8,z:-6,w:3.2,d:2.6,h:2.0,type:'bunker'},
 {id:'supply',x:6,z:5.8,w:2.8,d:2.0,h:1.4,type:'crate'},
 {id:'wall',x:5.4,z:-5.8,w:2.8,d:.8,h:1.1,type:'wall'}]},
 depot:{name:'물류 보급기지',ground:0x64605a,road:0x46494b,towerZ:8,obstacles:[
 {id:'warehouse',x:-6,z:-5.8,w:3.6,d:2.4,h:2.2,type:'warehouse'},
 {id:'cargo',x:5.8,z:-5.8,w:3,d:2.2,h:1.7,type:'container'},
 {id:'cargo2',x:-6,z:5.8,w:2.8,d:1.8,h:1.4,type:'crate'}]},
 checkpoint:{name:'폐쇄 검문소',ground:0x595d56,road:0x3c4447,towerZ:2,obstacles:[
 {id:'checkpoint',x:0,z:-6.5,w:4,d:2,h:2,type:'bunker'},
 {id:'west',x:-6,z:2.5,w:1.2,d:3.6,h:1.2,type:'wall'},
 {id:'east',x:6,z:2.5,w:1.2,d:3.6,h:1.2,type:'wall'}]}
};
export const mapData=id=>MAPS[id]||MAPS.outpost;
export const towerPositions=id=>id==='chapter1'?CHAPTER_ONE.slots.filter(s=>s.id===531000).map((s,i)=>({id:i,x:s.x,z:s.z})): [-13,13].map((x,i)=>({id:i,x,z:mapData(id).towerZ}));
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function blocked(map,x,z,r=.34){
 if(map==='chapter1')return !chapterClear(x,z,r);
 return mapData(map).obstacles.some(o=>Math.abs(x-o.x)<o.w/2+r&&Math.abs(z-o.z)<o.d/2+r);
}
export function clearSegment(map,x,z,tx,tz,r=.34){
 if(map==='chapter1'){
  const n=Math.max(1,Math.ceil(Math.hypot(tx-x,tz-z)/.25));
  for(let i=0;i<=n;i++)if(!chapterClear(x+(tx-x)*i/n,z+(tz-z)*i/n,r))return false;
  return true;
 }
 // Slab intersection against expanded axis-aligned footprints.
 const dx=tx-x,dz=tz-z;
 for(const o of mapData(map).obstacles){
  let lo=0,hi=1;
  for(const [p,v,c,h] of [[x,dx,o.x,o.w/2+r],[z,dz,o.z,o.d/2+r]]){
   if(Math.abs(v)<1e-9){if(p<=c-h||p>=c+h){lo=2;break}}
   else{let a=(c-h-p)/v,b=(c+h-p)/v;if(a>b)[a,b]=[b,a];lo=Math.max(lo,a);hi=Math.min(hi,b);if(lo>hi)break}
  }
  if(lo<=hi&&hi>=0&&lo<=1)return false;
 }
 return true;
}
export function relocate(map,a,r=.34){
 if(!blocked(map,a.x,a.z,r))return false;
 if(map==='chapter1'){const candidates=chapterNodes.filter(p=>!blocked(map,p.x,p.z,r)).sort((p,q)=>Math.hypot(p.x-a.x,p.z-a.z)-Math.hypot(q.x-a.x,q.z-a.z));if(!candidates.length)return false;Object.assign(a,candidates[0]);return true;}
 let best=null,dist=Infinity;
 for(const o of mapData(map).obstacles){
  const ex=o.w/2+r+.025,ez=o.d/2+r+.025;
  for(const [x,z] of [[o.x-ex,a.z],[o.x+ex,a.z],[a.x,o.z-ez],[a.x,o.z+ez]]){
   if(blocked(map,x,z,r)||Math.abs(x)>11.9||Math.abs(z)>11.9)continue;
   const d=Math.hypot(x-a.x,z-a.z);if(d<dist){dist=d;best={x,z}}
  }
 }
 if(!best){for(let x=-11;x<=11;x++)for(let z=-11;z<=11;z++){if(blocked(map,x,z,r))continue;const d=Math.hypot(x-a.x,z-a.z);if(d<dist){dist=d;best={x,z}}}}
 if(best){a.x=best.x;a.z=best.z;return true}return false;
}
export function moveActor(map,a,dx,dz,r=.34,limit=11){
 const ox=a.x,oz=a.z;let x=map==='chapter1'?ox+dx:clamp(ox+dx,-limit,limit),z=map==='chapter1'?oz+dz:clamp(oz+dz,-limit,limit);
 if(clearSegment(map,ox,oz,x,z,r)&&!blocked(map,x,z,r)){a.x=x;a.z=z;return}
 if(clearSegment(map,ox,oz,x,oz,r)&&!blocked(map,x,oz,r))a.x=x;
 if(clearSegment(map,a.x,oz,a.x,z,r)&&!blocked(map,a.x,z,r))a.z=z;
}
// Cache only static chapter nodes and ordered visibility tests; actor endpoints stay exact.
const routeCaches=new Map();
function staticRoutes(r){
 let c=routeCaches.get(r);if(c)return c;
 const nodes=chapterNodes.filter(p=>!blocked('chapter1',p.x,p.z,r));
 c={nodes,edges:new Int8Array(nodes.length*nodes.length),targets:new Map()};
 if(routeCaches.size>=8)routeCaches.delete(routeCaches.keys().next().value);
 routeCaches.set(r,c);return c;
}
function routeClear(map,nodes,u,v,r,cache){
 // Reuse exact directed visibility from a static node to an unchanged target.
 // Bounded FIFO per radius; moving endpoints never reuse an approximate coordinate.
 if(cache&&u>=2&&v===1){
  const key=nodes[1].x+','+nodes[1].z;
  let entries=cache.targets.get(key);
  if(!entries){if(cache.targets.size>=8)cache.targets.delete(cache.targets.keys().next().value);cache.targets.set(key,entries=new Int8Array(cache.nodes.length));}
  const known=entries[u-2];if(known)return known===1;
  const ok=clearSegment(map,nodes[u].x,nodes[u].z,nodes[v].x,nodes[v].z,r);
  entries[u-2]=ok?1:-1;return ok;
 }
 if(!cache||u<2||v<2)return clearSegment(map,nodes[u].x,nodes[u].z,nodes[v].x,nodes[v].z,r);
 const k=(u-2)*cache.nodes.length+v-2,old=cache.edges[k];
 if(old)return old===1;
 const ok=clearSegment(map,nodes[u].x,nodes[u].z,nodes[v].x,nodes[v].z,r);
 cache.edges[k]=ok?1:-1;return ok;
}
export function routePoint(map,a,target,r=.34){
 if(clearSegment(map,a.x,a.z,target.x,target.z,r))return target;
 // Visibility graph over expanded corners; shortest route avoids multi-wall traps.
 const nodes=[{x:a.x,z:a.z},{x:target.x,z:target.z}];
 const cache=map==='chapter1'?staticRoutes(r):null;
 if(cache)nodes.push(...cache.nodes);
 for(const o of mapData(map).obstacles){
  const x=o.w/2+r+.13,z=o.d/2+r+.13;
  for(const sx of [-1,1])for(const sz of [-1,1]){
   const p={x:o.x+sx*x,z:o.z+sz*z};
   if(Math.abs(p.x)<=11.9&&Math.abs(p.z)<=11.9&&!blocked(map,p.x,p.z,r))nodes.push(p);
  }
 }
 const n=nodes.length,dist=Array(n).fill(Infinity),prev=Array(n).fill(-1),seen=Array(n).fill(false);dist[0]=0;
 for(let i=0;i<n;i++){let u=-1;for(let j=0;j<n;j++)if(!seen[j]&&(u<0||dist[j]<dist[u]))u=j;
  if(u<0||!Number.isFinite(dist[u])||u===1)break;seen[u]=true;
  for(let v=1;v<n;v++){if(seen[v])continue;
   const d=dist[u]+Math.hypot(nodes[u].x-nodes[v].x,nodes[u].z-nodes[v].z);
   // Only check visibility if this edge can improve the known distance.
   // Preserve the strict comparison and iteration order, including ties.
   if(d>=dist[v]||!routeClear(map,nodes,u,v,r,cache))continue;
   dist[v]=d;prev[v]=u;
  }
 }
 if(prev[1]<0)return target;let p=1;while(prev[p]>0)p=prev[p];return nodes[p];
}

export function clearShot(map,x,y,z,tx,ty,tz){
 const dx=tx-x,dy=ty-y,dz=tz-z;
 for(const o of mapData(map).obstacles){
  let lo=0,hi=1;
  for(const [p,v,min,max] of [[x,dx,o.x-o.w/2,o.x+o.w/2],[y,dy,0,o.h],[z,dz,o.z-o.d/2,o.z+o.d/2]]){
   if(Math.abs(v)<1e-9){if(p<min||p>max){lo=2;break}}
   else{let a=(min-p)/v,b=(max-p)/v;if(a>b)[a,b]=[b,a];lo=Math.max(lo,a);hi=Math.min(hi,b);if(lo>hi)break}
  }
  if(lo<=hi&&hi>=0&&lo<=1)return false;
 }
 return true;
}
export const TOWER_HEIGHT=3.62;
export const TOWER_BARREL=1.48;
export function towerShotClear(map,t,e){
 const dx=e.x-t.x,dz=e.z-t.z,dy=.9-TOWER_HEIGHT,d=Math.hypot(dx,dy,dz)||1,k=(TOWER_BARREL-.20)/d;
 return clearShot(map,t.x+dx*k,TOWER_HEIGHT+dy*k,t.z+dz*k,e.x,.9,e.z);
}
