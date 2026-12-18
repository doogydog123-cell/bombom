// Reachable approach search on the existing terrain graph; never teleport or bypass collision.
export function reachableApproach(start,targets,n,free,clear,canAttack){
 if(!n?.valid?.length||!targets.length)return null;
 const seeds=[];for(const p of n.valid.slice().sort((a,b)=>((a.x-start.x)**2+(a.y-start.y)**2)-((b.x-start.x)**2+(b.y-start.y)**2))){if(free(p)&&clear(start,p))seeds.push(p);if(seeds.length>=4)break}
 if(!seeds.length)return null;
 const prev=new Int32Array(n.nodes.length).fill(-2),q=[];for(const p of seeds){prev[p.i]=-1;q.push(p)}
 // Search one connected region, not repeated A* to potentially unreachable target centres.
 let found=null,target=null;
 for(let k=0;k<q.length;k++){const p=q[k];for(const t of targets){if(canAttack(p,t)){found=p;target=t;break}}if(found)break;
  for(const [j] of p.adj){const v=n.nodes[j];if(prev[j]!==-2||!v||!free(v)||!clear(p,v))continue;prev[j]=p.i;q.push(v)}
 }
 if(!found)return null;const raw=[];for(let i=found.i;i>=0;i=prev[i])raw.push(n.nodes[i]);raw.reverse();
 const points=[];let pos=start;while(raw.length){let i=raw.length-1;while(i>=0&&!clear(pos,raw[i]))i--;if(i<0)return null;pos=raw[i];points.push({x:pos.x,y:pos.y});raw.splice(0,i+1)}
 return {target,points};
}
export function installRoute40(){
 if(window.__LW_ROUTE40)return;const audit=window.__LW_ROUTE40={searches:0,resolved:0,retargets:0,recoverySteps:0};
 const memory=new WeakMap(),walk0=walk37,target0=selectEnemyTarget5;let lastSearch=-Infinity;
 const clock=()=>typeof hostileClock==='number'?hostileClock:0;
 const validTarget=t=>t&&t.hp>0&&allies5().includes(t);
 selectEnemyTarget5=function(e){const m=memory.get(e);if(m?.target&&m.until>clock()&&validTarget(m.target))return m.target;return target0.apply(this,arguments)};
 walk37=function(e,dx,dy,goal){
  if(!nav42||!navEnabled42||!e||e.dummy||!e.profile||!enemy.includes(e)||!goal||!validTarget(goal))return walk0.apply(this,arguments);
  let m=memory.get(e);if(!m||m.goal!==goal||m.nav!==nav42||m.run!==activeRun){m={goal,nav:nav42,run:activeRun,anchor:{x:e.x,y:e.y},since:clock(),retry:0,points:[],target:null};memory.set(e,m)}
  const now=clock(),r=e.boss?10:4,obs=obstacles37(e),len=Math.hypot(dx,dy),free=p=>p.x>=r&&p.x<=W-r&&p.y>=r&&p.y<=H-r&&insideNav42(p)&&!obs.some(o=>inside37(p.x,p.y,o,r)),clear=(a,b)=>navLine42(a,b)&&!obs.some(o=>segmentBox38(a,b,o,r));
  // For a building, head to its actual collision face, not an inaccessible centre.
  // Only use a direct approach when the entire segment stays inside the navmesh and outside every obstacle.
  if(facilityTarget37(goal)&&!m.points.length){const p=boxPoint37(e,box37(goal),r+.5);if(free(p)&&clear(e,p)){const d=dist(e,p);if(d>1e-6){const v=Math.min(len,d),q={x:e.x+(p.x-e.x)*v/d,y:e.y+(p.y-e.y)*v/d};if(free(q)&&clear(e,q)){Object.assign(e,q);e.route42=null;e.path38=null;return true}}}}
  function followRecovery(){
   while(m.points.length&&dist(e,m.points[0])<1e-5)m.points.shift();const p=m.points[0];
   if(!p||!free(p)||!clear(e,p)||!(len>1e-7)){m.points=[];return false}
   const d=dist(e,p),v=Math.min(len,d),q={x:e.x+(p.x-e.x)*v/d,y:e.y+(p.y-e.y)*v/d};
   if(!free(q)||!clear(e,q)){m.points=[];return false}
   Object.assign(e,q);e.route42=null;e.path38=null;audit.recoverySteps++;return true;
  }
  if(m.points.length&&followRecovery())return true;
  if(dist(e,m.anchor)>6){m.anchor={x:e.x,y:e.y};m.since=now}
  // Replan only after sustained lack of progress, throttle expensive searches across the horde.
  if(now-m.since>.65&&now>=m.retry&&(now<lastSearch||now-lastSearch>=.06)){
   lastSearch=now;m.retry=now+1.1;audit.searches++;
   const reach=(p,t)=>{const actor={...p,boss:e.boss,profile:e.profile,sourceStop58:e.sourceStop58},range=hostileRange37(actor,t),aim=hostileAim37(p,t);return inAttackRange64(actor,t,range)&&navLine42(p,aim)&&!obs.some(o=>o.obj!==t&&segmentBox38(p,aim,o,0))};
   // Preserve target if possible, otherwise use any reachable live ally/building, prioritising blocking walls.
   const others=allies5().filter(t=>t!==goal&&t.hp>0).sort((a,b)=>Number(b.kind===5)-Number(a.kind===5)||dist(e,a)-dist(e,b));
   let route=reachableApproach(e,[goal],nav42,free,clear,reach);if(!route)route=reachableApproach(e,others,nav42,free,clear,reach);
   if(route){m.points=route.points;m.target=route.target;m.until=now+4;audit.resolved++;if(route.target!==goal){e.lock=route.target;m.goal=route.target;audit.retargets++}e.route42=null;e.path38=null;if(followRecovery())return true;}
  }
  return walk0.apply(this,arguments);
 };
}
