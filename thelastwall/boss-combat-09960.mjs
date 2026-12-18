import data from './boss-source-09960.mjs';
export function expandBossEvent(event){
 const em=event.emitter, interval=em.timeInterval||0;
 // Time condition ends the emitter before the next update at its lifetime boundary.
 const cycles=em.endCondition.includes(1)&&interval>0?Math.min(em.shottimes,Math.ceil(em.timeLen/interval-1e-8)):em.shottimes;
 const n=em.tpye===1?Math.max(1,em.Param[0]|0):1;
 const gap=em.tpye===1?em.Param[2]||0:0;const out=[];
 for(let k=0;k<Math.max(1,cycles);k++)for(let i=0;i<n;i++)out.push({...event,at:event.at+(em.starttime||0)+k*interval,angleOffset:((em.Angle||0)+(n>1?(i/(n-1)-.5)*gap:0))*Math.PI/180,sideOffset:(i-(n-1)/2)*(em.tpye===1?em.Param[1]||0:0),boss60:true});
 return out;
}
export function bossEvents(id,rng=Math.random){const p=data.plans[id];if(!p)return [];return (p.chooseOne?[p.events[rng()<.5?0:1]]:p.events).flatMap(expandBossEvent);}
export function bossAllowed(id,gap,type,matches,epsilon=1e-7){const p=data.plans[id];return p?((p.range==null||gap<=p.range+epsilon)&&(!p.targetMask||p.targetMask.some(m=>matches(type,m)))):null;}
export function bossFootprint(o,b,angle,unit=5){const c=Math.cos(angle),s=Math.sin(angle),q=b.shapeParam;const pt=(x,y)=>({x:o.x+c*x-s*y,y:o.y+s*x+c*y});
 if(b.shapeType===1)return Array.from({length:40},(_,i)=>({x:o.x+Math.cos(i*Math.PI/20)*q[0]*unit,y:o.y+Math.sin(i*Math.PI/20)*q[0]*unit}));
 if(b.shapeType===2||b.shapeType===5){const l=q[0]*unit,w=q[1]*unit/2,x=b.shapeType===5?-l/2:0;return [[x,-w],[x+l,-w],[x+l,w],[x,w]].map(([a,z])=>pt(a,z));}
 if(b.shapeType===3){const a=(q[1]||0)*Math.PI/180,h=q[2]*Math.PI/360;return [o,...Array.from({length:25},(_,i)=>pt(Math.cos(a-h+2*h*i/24)*q[0]*unit,Math.sin(a-h+2*h*i/24)*q[0]*unit))];}return [];
}
export function installBoss60(){return globalThis.__LW_BOSS60={data,expandBossEvent,bossEvents,bossAllowed,bossFootprint};}
