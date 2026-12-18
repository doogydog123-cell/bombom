import data from './monster-special-source-09962.mjs';
// Emitter children are expanded at their actual parent termination, not flattened at cast time.
export function fan62(ev){const e=ev.emitter,n=e.tpye===1?Math.max(1,e.Param[0]|0):1;return Array.from({length:n},(_,i)=>({...ev,special62:true,boss60:true,angleOffset:((e.Angle||0)+(n>1?(i/(n-1)-.5)*(e.Param[2]||0):0))*Math.PI/180,sideOffset:(i-(n-1)/2)*(e.tpye===1?e.Param[1]||0:0)}));}
export function ring62(center,min,max,angle=0,rng=Math.random,unit=5){const a=angle+rng()*Math.PI*2,r=(min+(max-min)*rng())*unit;return {x:center.x+Math.cos(a)*r,y:center.y+Math.sin(a)*r};}
export function landing62(center,min,max,legal,rng=Math.random,unit=5){for(let i=0;i<24;i++){const p=ring62(center,min,max,0,rng,unit);if(legal(p))return p;}return null;}
export function castPose62(o,clock,previous){const v=o?.visualCast62;if(!v||clock>=v.until||o.freeze>0||o.hp<=0)return null;return {state:'attack',event:v.seq,angle:v.angle,kind:v.kind||'attack',duration:Math.max(.18,v.until-(v.started??clock)),elapsed:Math.max(0,clock-(v.started??clock))};}
export function installSpecial62(){return globalThis.__LW_SPECIAL62={data,fan62,ring62,landing62,castPose62};}
