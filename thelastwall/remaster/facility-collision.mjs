// Dynamic facility collision is simulation-local; no shared map mutation.
import {blocked,clearSegment,moveActor,routePoint,relocate} from './terrain.mjs?v=09915';
export function facilityObstacles(buildings,baseHP){
 const sizes={511000:[4.1,3.45],121000:[2.7,3.0],531000:[2.1,2.1],581000:[3.75,2.9]};
 return Object.values(buildings||{}).filter(b=>sizes[b.slot]&&(b.slot!==511000||baseHP>0)).map(b=>({slot:b.slot,x:b.x,z:b.z,w:sizes[b.slot][0],d:sizes[b.slot][1]}));
}
export function overlaps(o,x,z,r=0){return Math.abs(x-o.x)<o.w/2+r&&Math.abs(z-o.z)<o.d/2+r}
export function crosses(o,x,z,tx,tz,r=0){
 let lo=0,hi=1;
 for(const [p,v,c,h] of [[x,tx-x,o.x,o.w/2+r],[z,tz-z,o.z,o.d/2+r]]){
  if(Math.abs(v)<1e-9){if(p<=c-h||p>=c+h)return false}
  else{let a=(c-h-p)/v,b=(c+h-p)/v;if(a>b)[a,b]=[b,a];lo=Math.max(lo,a);hi=Math.min(hi,b);if(lo>hi)return false}
 }
 return lo<=hi;
}
export function facilityClear(map,obs,x,z,tx,tz,r=.34){
 return !obs.some(o=>crosses(o,x,z,tx,tz,r))&&clearSegment(map,x,z,tx,tz,r);
}
export function facilityMove(map,obs,a,dx,dz,r=.34,limit=11){
 if(!obs.length)return moveActor(map,a,dx,dz,r,limit);
 const x=a.x+dx,z=a.z+dz;
 if(facilityClear(map,obs,a.x,a.z,x,z,r)){a.x=x;a.z=z;return}
 if(facilityClear(map,obs,a.x,a.z,x,a.z,r))a.x=x;
 if(facilityClear(map,obs,a.x,a.z,a.x,z,r))a.z=z;
}
export function perimeter(o,a,r=.34){
 const w=o.w/2+r+.04,d=o.d/2+r+.04,dx=a.x-o.x,dz=a.z-o.z;
 const x=Math.max(-w,Math.min(w,dx)),z=Math.max(-d,Math.min(d,dz));
 if(Math.abs(dx)>=w||Math.abs(dz)>=d)return {x:o.x+x,z:o.z+z};
 return w-Math.abs(dx)<d-Math.abs(dz)?{x:o.x+(dx<0?-w:w),z:o.z+z}:{x:o.x+x,z:o.z+(dz<0?-d:d)};
}
export function facilityRelocate(map,obs,a,r=.34){
 if(!obs.length)return relocate(map,a,r);
 const valid=(p)=>!blocked(map,p.x,p.z,r)&&!obs.some(o=>overlaps(o,p.x,p.z,r));
 if(valid(a))return false;
 const candidates=[];
 for(const o of obs){const p=perimeter(o,a,r);candidates.push(p);for(const sx of [-1,1])for(const sz of [-1,1])candidates.push({x:o.x+sx*(o.w/2+r+.08),z:o.z+sz*(o.d/2+r+.08)});}
 const p=candidates.filter(valid).sort((p,q)=>Math.hypot(p.x-a.x,p.z-a.z)-Math.hypot(q.x-a.x,q.z-a.z))[0];
 if(p){Object.assign(a,p);return true}
 relocate(map,a,r);return false;
}
export function facilityRoute(map,obs,a,target,r=.34){
 if(!obs.length)return routePoint(map,a,target,r);
 if(facilityClear(map,obs,a.x,a.z,target.x,target.z,r))return target;
 const nodes=[{x:a.x,z:a.z},{x:target.x,z:target.z}];
 for(const o of obs)for(const sx of [-1,1])for(const sz of [-1,1]){
  const p={x:o.x+sx*(o.w/2+r+.13),z:o.z+sz*(o.d/2+r+.13)};
  if(!blocked(map,p.x,p.z,r)&&!obs.some(q=>overlaps(q,p.x,p.z,r)))nodes.push(p)
 }
 const n=nodes.length,dist=Array(n).fill(Infinity),prev=Array(n).fill(-1),seen=Array(n).fill(false);dist[0]=0;
 for(let i=0;i<n;i++){let u=-1;for(let j=0;j<n;j++)if(!seen[j]&&(u<0||dist[j]<dist[u]))u=j;
  if(u<0||!Number.isFinite(dist[u])||u===1)break;seen[u]=true;
  for(let v=1;v<n;v++){if(seen[v])continue;const d=dist[u]+Math.hypot(nodes[u].x-nodes[v].x,nodes[u].z-nodes[v].z);if(d>=dist[v])continue;
   if(facilityClear(map,obs,nodes[u].x,nodes[u].z,nodes[v].x,nodes[v].z,r)){dist[v]=d;prev[v]=u;}
  }
 }
 if(prev[1]>=0){let p=1;while(prev[p]>0)p=prev[p];return nodes[p]}
 const p=routePoint(map,a,target,r);if(facilityClear(map,obs,a.x,a.z,p.x,p.z,r))return p;
 // Choose a reachable local corner when the underlying terrain route is obstructed.
 let best=null,score=Infinity;for(let i=2;i<n;i++)if(Number.isFinite(dist[i])){const d=dist[i]+Math.hypot(nodes[i].x-target.x,nodes[i].z-target.z);if(d<score){score=d;best=i}}
 if(best!==null){while(prev[best]>0)best=prev[best];return nodes[best]}return {x:a.x,z:a.z};
}
