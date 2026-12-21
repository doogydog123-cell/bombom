/* YAR17: bounded resident positions and foreground jobs, no offline elapsed time. */
'use strict';(function(g){
const check=(v,m)=>{if(!v)throw Error(m)}, point=p=>p&&Object.keys(p).length===2&&Number.isFinite(p.x)&&Number.isFinite(p.y)&&Math.abs(p.x)<=20000&&Math.abs(p.y)<=20000;
const rounded=p=>({x:Math.round(p.x*1000)/1000,y:Math.round(p.y*1000)/1000});
function hutResidents(s){const huts=s.buildings.list.filter(b=>b.kind===3091&&!b.remaining).sort((a,b)=>Number(a.id.slice(1))-Number(b.id.slice(1)));return huts.flatMap((b,i)=>[{id:'hbuild'+b.id,building:b,actor:i<10?i+2:i+12},...(b.upgrade===true?[{id:'hbuild'+b.id+'-2',building:b,actor:i<10?i+12:i+17}]:[])]);}
function validate(data,engine,s,scene){
 if(data===null)return null;
 check(data&&data.version===1&&Array.isArray(data.units)&&data.units.length<=scene.objects.length+2,'주민 저장 구조 오류');
 const allowed=new Set(['h100000','h100001',...hutResidents(s).map(b=>b.id)]),ids=new Set(),targets=new Set();
 for(const u of data.units){check(u&&allowed.has(u.id)&&!ids.has(u.id)&&point(u.p)&&typeof u.flip==='boolean','주민 위치 저장 오류');ids.add(u.id);const j=u.job;if(j===null)continue;
  const r=engine.ruleFor(j?.id,s);check(r&&engine.eligible(s,j.id)&&!targets.has(j.id)&&j.cycle===engine.cycles(s,j.id)+1&&['walk','work','ready'].includes(j.phase)&&(j.batch===undefined||Number.isInteger(j.batch)&&j.batch>=2&&j.batch<=50&&TinyWork.manualPickupRule(r)&&!engine.crabActive?.(s,j.id)&&Number.isSafeInteger(r.health)&&j.batch<=r.health-engine.cycles(s,j.id))&&j.total===r.seconds*1000*(j.batch||1)&&Number.isFinite(j.remaining)&&(j.phase==='ready'?j.remaining===0&&TinyWork.manualPickupRule(r):j.remaining>0)&&j.remaining<=j.total&&(j.phase!=='walk'||j.remaining===j.total),'주민 작업 저장 오류');targets.add(j.id);
 }return data;
}
function capture(units,jobs,engine,s){return {version:1,units:units.map(u=>{let j=jobs?.get(u.id);if(j&&(!engine.eligible(s,j.id)||j.cycle!==engine.cycles(s,j.id)+1||(j.phase!=='ready'&&j.remaining<=0)))j=null;return{id:u.id,p:rounded(u.p),flip:!!u.flip,job:j?{id:j.id,phase:j.phase,remaining:Math.ceil(j.remaining),total:j.total,cycle:j.cycle,...(j.batch>1?{batch:j.batch}:{})}:null}}).filter(u=>u.id==='h100000'||u.id==='h100001'||hutResidents(s).some(b=>b.id===u.id))};}
function restore(data,lab,scheduler,items,engine,s,scene){validate(data,engine,s,scene);scheduler.clear();if(!data)return;const map=new Map(items.map(o=>[o.id,o]));for(const entry of data.units){const u=lab.units.find(u=>u.id===entry.id);if(!u)continue;u.p={...entry.p};u.flip=entry.flip;const j=entry.job;if(j){const o=map.get(j.id);check(o,'작업 대상 저장 오류');u.target=j.id;const dest=globalThis.TinyIso?.workPoint(o,u.p)||{...o.p};u.dest=j.phase==='walk'?dest:null;if(j.phase==='work'&&o.rect&&(Math.hypot(u.p.x-o.p.x,u.p.y-o.p.y)<2||(u.p.x>=o.rect.x-8&&u.p.x<=o.rect.x+o.rect.w+8&&u.p.y>=o.rect.y&&u.p.y<=o.rect.y+o.rect.h+12)))u.p=dest;u.clip=j.phase==='walk'?'walk':j.phase==='ready'?'stand':engine.ruleFor(j.id,s).clip;scheduler.jobs.set(u.id,{...j});}}}
g.TinyResidentCheckpoint={validate,capture,restore,hutResidents};if(typeof module!=='undefined')module.exports=g.TinyResidentCheckpoint;
})(globalThis);
