/* YAR08 diagnostic movement. No world actions or quest rewards can be committed. */
'use strict';(function(g){
const finite=p=>p&&Number.isFinite(p.x)&&Number.isFinite(p.y),copy=p=>({x:p.x,y:p.y});
class ResidentLab{
 constructor(data){if(data.schema!==1||!(data.speed>0)||!Array.isArray(data.residents))throw Error('resident data');this.data=data;this.reset()}
 reset(){this.units=this.data.residents.map(r=>({...r,id:'h'+r.tag,p:copy(r.pos),dest:null,target:null,clip:'stand',flip:false}));this.selected=null;this.target=null;return this.units}
 get current(){return this.units.find(u=>u.id===this.selected)||null}
 select(id){if(!this.units.some(u=>u.id===id))throw Error('unknown resident');this.selected=id;this.target=null;return this.current}
 choose(o){if(!this.current||!o||typeof o.id!=='string'||!finite(o.p))throw Error('invalid target');this.target={id:o.id,p:copy(o.p),kind:o.kind,name:o.r?.name||o.name||o.id};return this.target}
 move(p,target=null){const u=this.current;if(!u||!finite(p))throw Error('invalid movement');u.route=null;u.dest=copy(p);u.target=target;const dx=p.x-u.p.x,dy=p.y-u.p.y;if(Math.hypot(dx,dy)<1e-8){u.dest=null;u.clip='stand';return false}if(dx!==0)u.flip=dx<0;u.clip='walk';return true}
 follow(u,points,target){if(!u||!Array.isArray(points)||!points.every(finite))throw Error("invalid route");u.target=target;u.route=points.map(copy);while(u.route.length&&Math.hypot(u.route[0].x-u.p.x,u.route[0].y-u.p.y)<1e-8)u.route.shift();u.dest=u.route.shift()||null;u.clip=u.dest?"walk":"stand";if(u.dest&&u.dest.x!==u.p.x)u.flip=u.dest.x<u.p.x;return !!u.dest}
 approach(){if(!this.target)throw Error('no target');return this.move(this.target.p,this.target.id)}
 stop(){const u=this.current;if(!u)return false;u.route=null;u.dest=null;u.target=null;u.clip='stand';return true}
 motion(clip){const u=this.current;if(!u||!['stand','dig','chop','peck','other','happy'].includes(clip))throw Error('invalid motion');u.route=null;u.dest=null;u.target=null;u.clip=clip;return u}
 advance(ms){if(!Number.isFinite(ms)||ms<0)throw Error('invalid delta');let changed=false;for(const u of this.units){if(!u.dest)continue;let step=this.data.speed*ms/1000;while(u.dest){const dx=u.dest.x-u.p.x,dy=u.dest.y-u.p.y,d=Math.hypot(dx,dy);if(dx!==0)u.flip=dx<0;if(step>=d){u.p=copy(u.dest);step-=d;u.dest=u.route?.shift()||null;u.clip=u.dest?'walk':'stand';changed=true}else {if(step>0){u.p.x+=dx/d*step;u.p.y+=dy/d*step;changed=true}break}}}return changed}
}
// A pure diagnostic event adapter, isolated from the persistent quest engine.
// Inputs are future world-confirmed removals; not a native completion algorithm.
function removalProbe(engine,state,objects){const kinds=new Map(objects.map(o=>[o.id,o.kind])),seen=new Set(),counts=new Map();let s=state;return {accept(id){if(!kinds.has(id)||seen.has(id))return false;seen.add(id);const kind=kinds.get(id);for(const r of engine.active(s)){if(r.kind!=='RemoveObjectsQuest'||engine.status(s,r.quest_id)!==1||r.target?.id!==kind)continue;const n=(counts.get(r.row)||0)+1;counts.set(r.row,n);if(n>=r.target.count)s=engine.qaTransition(s,{type:'objective',row:r.row})}return true},count:row=>counts.get(row)||0,state:()=>JSON.parse(JSON.stringify(s)),removed:()=>seen.size}}
g.TinyResidents={ResidentLab,removalProbe};if(typeof module!=='undefined')module.exports=g.TinyResidents;
})(globalThis);
