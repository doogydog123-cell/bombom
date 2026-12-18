import data from './monster-life-source-09961.mjs';
// EmitterBulletCreateCtrl.SetRandomData: Param[8] count, Param[9] spacing (Lua 1-indexed).
export function expand61(ev,at=0){const e=ev.emitter,p=e.Param,interval=e.timeInterval||0,cycles=e.endCondition.includes(1)&&interval>0?Math.min(e.shottimes,Math.ceil(e.timeLen/interval-1e-8)):e.tpye===4&&interval===0?1:e.shottimes;let out=[];for(let k=0;k<Math.max(1,cycles);k++)for(let i=0;i<(e.tpye===5?p[7]:1);i++)out.push({at:at+(e.starttime||0)+k*interval+(e.tpye===5?i*(p[8]||0):0),ev});return out;}
export function randomPoint61(ev,owner,target,angle,unit=5,rng=Math.random){const p=ev.emitter.Param,c=p[0]===2&&target?target:owner,a=angle+(p[3]+(p[4]-p[3])*rng())*Math.PI/180,r=(p[5]+(p[6]-p[5])*rng())*unit;return {x:c.x+Math.cos(a)*r,y:c.y+Math.sin(a)*r};}
export function installLife61(){return globalThis.__LW_LIFE61={data,expand61,randomPoint61};}
