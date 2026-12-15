// Read-only frame boundary for actual v0.93.7 variables. Not installed in the production runtime.
const validNumber=n=>typeof n==='number'&&Number.isFinite(n);
const weaponMap={101:'Pistol',701:'Shotgun'}; // Approximate visuals; other IDs use a rifle proxy.
export class ProductionFrameAdapter{
 constructor(){this.reset()}
 reset(){this.run=null;this.ids=new WeakMap();this.history=new WeakMap();this.serial=0;this.previous=[];this.dead=[]}
 capture(f,dt=0){
  if(!f||!validNumber(f.W)||!validNumber(f.H)||f.W<=0||f.H<=0)throw Error('Invalid world bounds');
  if(f.run!==this.run){this.reset();this.run=f.run}
  const elapsed=Math.max(0,Math.min(.1,validNumber(dt)?dt:0)),scale=24/Math.max(f.W,f.H),p=o=>({x:(o.x-f.W/2)*scale,z:(o.y-f.H/2)*scale});
  const items=[],current=[],warnings=[];const valid=o=>o&&validNumber(o.x)&&validNumber(o.y)&&validNumber(o.hp);
  const weapon=weaponMap[f.weaponId]||'Rifle';if(f.weaponId!==undefined&&!weaponMap[f.weaponId])warnings.push('weapon proxy '+f.weaponId);
  const actor=(o,kind)=>{
   if(!valid(o))return;let id=this.ids.get(o);if(!id){id=kind==='hero'?'hero':kind+'-'+(++this.serial);this.ids.set(o,id)}
   const prev=this.history.get(o),pos=p(o),moving=!!prev&&Math.hypot(pos.x-prev.x,pos.z-prev.z)>.002;
   const yaw=moving?Math.atan2(pos.x-prev.x,pos.z-prev.z):prev?.yaw??0;
   const hit=!!prev&&o.hp<prev.hp,attack=!!prev&&validNumber(o.cd)&&validNumber(prev.cd)&&o.cd>prev.cd+.025;
   const model=kind==='enemy'?(o.boss||o.elite?'brute':['zombie','zombie-arm','crawler'][Math.abs(Math.trunc(Number(o.id)||0))%3]):kind==='hero'&&f.heroModel==='hero-lis'?'hero-lis':'survivor';
   const hold=(hit||attack)? .24:Math.max(0,(prev?.hold||0)-elapsed);
   const state=o.hp<=0?'death':hit?'hit':attack?'attack':hold>0&&['hit','attack'].includes(prev?.state)?prev.state:moving?'run':'idle';
   const event=(hit||attack||state==='death'&&prev?.state!=='death')?(prev?.event||0)+1:prev?.event||0;
   const item={id,model,...pos,yaw,state,life:id,event,moving,hp:o.hp,max:o.max,weapon:kind==='hero'?weapon:kind==='unit'?(o.aoe?'Rifle':'Knife'):undefined};
   this.history.set(o,{...item,cd:o.cd,hold});items.push(item);current.push({source:o,item})
  };
  actor(f.hero,'hero');for(const o of f.units||[])actor(o,'unit');for(const o of f.enemy||[])actor(o,'enemy');
  const seen=new Set(current.map(x=>x.source));for(const old of this.previous)if(old.item.id!=='hero'&&!seen.has(old.source)&&old.source.hp<=0)this.dead.push({item:{...old.item,state:'death',event:old.item.event+1,hp:0},left:1.8});
  this.dead=this.dead.filter(x=>(x.left-=elapsed)>0).slice(-64);for(const d of this.dead)items.push(d.item);this.previous=current;
  const structures=[f.base,...(f.buildings||[])].filter((o,i,a)=>valid(o)&&o.hp>0&&a.indexOf(o)===i).map(o=>({sourceId:o.id,kind:o===f.base?'base':o.kind,...p(o),hp:o.hp,max:o.max,level:o.lv||0}));
  const shots=(f.fx||[]).filter(e=>e.kind==='line'&&[e.x,e.y,e.tx,e.ty].every(validNumber)).slice(-128).map(e=>({...p(e),tx:p({x:e.tx,y:e.ty}).x,tz:p({x:e.tx,y:e.ty}).z}));
  return {actors:items,structures,shots,phase:f.phase,warnings,scale};
 }
}
