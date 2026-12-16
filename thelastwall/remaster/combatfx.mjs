// Bounded presentation-only effects. No simulation, account or save dependencies.
import * as THREE from 'three';
export const FX_PROFILES={
 Pistol:{flash:.18,recoil:.045,shake:.035,cases:1,color:0xffd594},Rifle:{flash:.24,recoil:.075,shake:.055,cases:1,color:0xffc87b},Shotgun:{flash:.43,recoil:.15,shake:.12,cases:1,color:0xffb46a},SMG:{flash:.14,recoil:.035,shake:.025,cases:1,color:0xffdeaa},
 Axe:{arc:.24,shake:.075,color:0xcbd9dd},Knife:{arc:.12,shake:.025,color:0xe7f1fa},Spear:{arc:.19,shake:.045,color:0xc9e6ff},Guitar:{arc:.26,shake:.07,color:0xffd99d},WoodenBat_Barbed:{arc:.23,shake:.055,color:0xe8d2a8},WoodenBat_Saw:{arc:.17,shake:.06,color:0xe7b69c},Tower:{flash:.28,recoil:0,shake:0,cases:0,color:0xffcb83}
};
const cap=(n,a,b)=>Math.max(a,Math.min(b,n));
// Damage is applied immediately by the simulation. Presentation follows the same attack event.
export const HIT_PHASE={Axe:.43,Knife:.36,Spear:.42,Guitar:.46,WoodenBat_Barbed:.43,WoodenBat_Saw:.38};
export class CombatFX{
 constructor(scene){
  this.scene=scene;this.root=new THREE.Group();this.root.name='combat-fx';scene.add(this.root);
  this.flashPool=[];this.impactPool=[];this.casePool=[];this.trails=[];this.clock=0;this.lastWeapon=null;this.cursor=0;
  const fm=new THREE.MeshBasicMaterial({color:0xffce82,transparent:true,opacity:.8,depthWrite:false,toneMapped:false});
  const fg=new THREE.OctahedronGeometry(1,0);
  for(let i=0;i<8;i++){const mesh=new THREE.Mesh(fg,fm.clone());mesh.visible=false;this.root.add(mesh);this.flashPool.push({mesh,t:0,max:.085})}
  const ig=new THREE.RingGeometry(.6,1,20);for(let i=0;i<20;i++){const mesh=new THREE.Mesh(ig,new THREE.MeshBasicMaterial({transparent:true,opacity:0,side:THREE.DoubleSide,depthWrite:false}));mesh.rotation.x=-Math.PI/2;mesh.visible=false;this.root.add(mesh);this.impactPool.push({mesh,t:0,max:.25,size:1})}
  this.caseMesh=new THREE.InstancedMesh(new THREE.BoxGeometry(.038,.038,.105),new THREE.MeshStandardMaterial({color:0xc6a15c,roughness:.55,metalness:.35}),48);this.caseMesh.count=0;this.caseMesh.frustumCulled=false;this.root.add(this.caseMesh);
  this.dustMesh=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1,0),new THREE.MeshBasicMaterial({color:0xbba78b,transparent:true,opacity:.38,depthWrite:false}),96);this.dustMesh.count=0;this.dustMesh.frustumCulled=false;this.root.add(this.dustMesh);
  this.dust=Array.from({length:96},()=>({t:0,max:0,x:0,y:0,z:0,vx:0,vy:0,vz:0,size:0}));this.dustCursor=0;
  this.pending=[];this.attackEvent=null;this.released=0;
  this.casePool=Array.from({length:48},()=>({t:0,x:0,y:0,z:0,vx:0,vy:0,vz:0,r:0}));this.dummy=new THREE.Object3D();
  const geo=new THREE.BufferGeometry();this.trailPositions=new THREE.Float32BufferAttribute(new Float32Array(20*18),3);this.trailPositions.setUsage(THREE.DynamicDrawUsage);geo.setAttribute('position',this.trailPositions);geo.setDrawRange(0,0);this.trail=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({color:0xcce2ec,transparent:true,opacity:.45,side:THREE.DoubleSide,depthWrite:false}));this.trail.frustumCulled=false;this.root.add(this.trail);
  this.box=new THREE.Box3();this.center=new THREE.Vector3();this.tip=new THREE.Vector3();this.base=new THREE.Vector3();this.axis=new THREE.Vector3();this.world=new THREE.Vector3();this.localBox=new THREE.Box3();this.inverse=new THREE.Matrix4();this.bounds=new WeakMap();this.caseCursor=0;this.flashCursor=0;this.impactCursor=0;
 }
 clearVisuals(){for(const p of [...this.flashPool,...this.impactPool]){p.t=0;p.mesh.visible=false}for(const p of this.casePool)p.t=0;this.caseMesh.count=0;this.trails.length=0;this.trail.geometry.setDrawRange(0,0);this.lastWeapon=null;this.trailTime=0;for(const p of this.dust)p.t=0;this.dustMesh.count=0}
 clear(){this.clearVisuals();this.pending.length=0}
 burst(e){
  const boss=e.source==='boss',death=e.killed,count=boss?32:death?12:5;
  const dx=e.tx-e.x,dz=e.tz-e.z,dir=Math.atan2(dx,dz);
  for(let i=0;i<count;i++){
   const p=this.dust[this.dustCursor++%96],a=boss?i*Math.PI*2/count:dir+(i/(count-1)-.5)*1.1;
   const speed=boss?3.6:death?1.8:2.4;p.t=p.max=boss?.65:death?.48:.22;p.x=(e.tx??e.x)+Math.sin(a)*(boss?.55:0);p.y=boss?.09:.65;p.z=(e.tz??e.z)+Math.cos(a)*(boss?.55:0);
   p.vx=Math.sin(a)*speed;p.vz=Math.cos(a)*speed;p.vy=boss?.8:death?1.7:.7;p.size=boss?.17:death?.10:.045;
  }
 }
 impact(e){this.burst(e);const p=this.impactPool[this.impactCursor++%this.impactPool.length],style=impactStyle(e);p.max=style.duration;p.t=p.max;p.size=style.size;p.mesh.position.set(e.tx??e.x,.08,e.tz??e.z);p.mesh.material.color.setHex(style.color);p.mesh.visible=true}
 fire(e,muzzle){const p=FX_PROFILES[e.weapon]||FX_PROFILES.Rifle,f=this.flashPool[this.flashCursor++%this.flashPool.length];f.t=f.max;f.mesh.position.copy(muzzle);f.mesh.scale.setScalar(p.flash);f.mesh.material.color.setHex(p.color);f.mesh.visible=true;
  if(p.cases){const c=this.casePool[this.caseCursor++%48],a=Math.atan2(e.tx-e.x,e.tz-e.z);c.t=.8;c.x=muzzle.x-Math.sin(a)*.22;c.y=muzzle.y;c.z=muzzle.z-Math.cos(a)*.22;c.vx=Math.cos(a)*2.1;c.vz=-Math.sin(a)*2.1;c.vy=2.2;c.r=a}
 }
 sampleWeapon(item,dt,events){
  const name=item?.weapon,obj=item?.objects.get(name),p=FX_PROFILES[name];
  if(!obj||!p?.arc||!obj.visible){this.trails.length=0;this.lastWeapon=null;this.trail.geometry.setDrawRange(0,0);return}
  if(this.lastWeapon!==obj){this.trails.length=0;this.lastWeapon=obj;this.trailTime=0}
  if(events.some(e=>!e.gun&&e.primary!==false&&e.source!=='boss'))this.trailTime=Math.max(p.arc,(item.action?.getClip().duration||.5)*.55);
  this.trailTime=Math.max(0,(this.trailTime||0)-dt);
  if(dt>0&&this.trailTime>0){
   obj.updateWorldMatrix(true,true);
   let bounds=this.bounds.get(obj);
   if(!bounds){this.inverse.copy(obj.matrixWorld).invert();this.localBox.makeEmpty();obj.traverse(o=>{if(!o.isMesh||!o.geometry)return;if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();this.box.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld).applyMatrix4(this.inverse);this.localBox.union(this.box)});bounds=this.localBox.clone();this.bounds.set(obj,bounds)}
   if(!bounds.isEmpty()){
    bounds.getCenter(this.center);bounds.getSize(this.axis);const k=this.axis.x>=this.axis.y&&this.axis.x>=this.axis.z?'x':this.axis.y>=this.axis.z?'y':'z';
    this.tip.copy(this.center);this.base.copy(this.center);this.tip[k]=bounds.max[k];this.base[k]=bounds.min[k];this.tip.applyMatrix4(obj.matrixWorld);this.base.applyMatrix4(obj.matrixWorld);
    // Orient the outer endpoint away from the character, using actual transformed weapon bounds.
    this.world.set(item.root.position.x,1,item.root.position.z);if(this.tip.distanceToSquared(this.world)<this.base.distanceToSquared(this.world)){this.center.copy(this.tip);this.tip.copy(this.base);this.base.copy(this.center)}
    this.base.lerp(this.tip,.28);this.trails.push({a:this.base.clone(),b:this.tip.clone(),t:.16});if(this.trails.length>20)this.trails.shift();
   }
  }
  for(const v of this.trails)v.t-=dt;while(this.trails.length&&this.trails[0].t<=0)this.trails.shift();
  let n=0;for(let i=1;i<this.trails.length;i++){const a=this.trails[i-1],b=this.trails[i];if(a.b.distanceTo(b.b)>1.5)continue;for(const v of [a.a,a.b,b.b,a.a,b.b,b.a])this.trailPositions.setXYZ(n++,v.x,v.y,v.z)}
  this.trailPositions.needsUpdate=true;this.trail.geometry.setDrawRange(0,n);this.trail.material.color.setHex(p.color);this.trail.material.opacity=cap((this.trailTime||0)*2.5,.05,.48);
 }
 update(events,dt,item,muzzle,enabled){
  const ready=[];
  for(const e of events.slice(-48)){
   if(e.gun||e.source==='boss'||!HIT_PHASE[e.weapon]){ready.push(e);continue}
   const action=item?.action;
   if(!action){ready.push(e);continue}
   this.pending.push({e,action,serial:item.event,hitTime:action.getClip().duration*HIT_PHASE[e.weapon]});
  }
  if(this.pending.length>96)ready.push(...this.pending.splice(0,this.pending.length-96).map(p=>p.e));
  this.pending=this.pending.filter(p=>{
   if(p.action.time>=p.hitTime||item?.action!==p.action||item?.event!==p.serial){ready.push(p.e);return false}return true;
  });
  if(!enabled){if(this.root.visible)this.clearVisuals();this.root.visible=false;return ready}this.root.visible=true;
  for(const e of ready){this.impact(e);this.released++;if(e.gun&&e.primary!==false)this.fire(e,muzzle(e))}
  let dn=0;for(const p of this.dust){if(p.t<=0)continue;p.t=Math.max(0,p.t-dt);if(!p.t)continue;p.x+=p.vx*dt;p.z+=p.vz*dt;p.y=Math.max(.05,p.y+p.vy*dt);p.vy-=3*dt;this.dummy.position.set(p.x,p.y,p.z);this.dummy.rotation.set(0,0,0);this.dummy.scale.setScalar(p.size*(1+.8*(1-p.t/p.max))*Math.sqrt(p.t/p.max));this.dummy.updateMatrix();this.dustMesh.setMatrixAt(dn++,this.dummy.matrix)}
  this.dustMesh.count=dn;this.dustMesh.instanceMatrix.needsUpdate=true;this.dummy.scale.setScalar(1);
  for(const f of this.flashPool){f.t=Math.max(0,f.t-dt);f.mesh.visible=f.t>0;f.mesh.material.opacity=.8*f.t/f.max}
  for(const p of this.impactPool){p.t=Math.max(0,p.t-dt);p.mesh.visible=p.t>0;p.mesh.material.opacity=.55*p.t/p.max;p.mesh.scale.setScalar(p.size*(.3+.7*(1-p.t/p.max)))}
  let n=0;for(const c of this.casePool){if(c.t<=0)continue;c.t=Math.max(0,c.t-dt);if(c.t<=0)continue;c.x+=c.vx*dt;c.z+=c.vz*dt;c.y+=c.vy*dt;c.vy-=8*dt;if(c.y<.06){c.y=.06;c.vy=Math.max(0,-c.vy*.25);c.vx*=.6;c.vz*=.6}this.dummy.position.set(c.x,c.y,c.z);this.dummy.rotation.set(c.t*9,c.r,c.t*5);this.dummy.updateMatrix();this.caseMesh.setMatrixAt(n++,this.dummy.matrix)}this.caseMesh.count=n;this.caseMesh.instanceMatrix.needsUpdate=true;
  this.sampleWeapon(item,dt,events);return ready;
 }
 report(){return {flashes:this.flashPool.filter(p=>p.t>0).length,impacts:this.impactPool.filter(p=>p.t>0).length,cases:this.caseMesh.count,trailVertices:this.trail.geometry.drawRange.count,dust:this.dustMesh.count,pending:this.pending.length,released:this.released,capacity:{flashes:8,impacts:20,cases:48,trailSamples:20,dust:96,pending:96}}}
}

// Presentation only: effect radius follows the actual combat event, not damage math.
export function impactStyle(e){
 if(e.source==='boss')return {duration:.58,size:e.radius||3.3,color:0xe8a36d};
 if(e.source==='tower'&&e.towerKind===3&&e.primary!==false)return {duration:.44,size:e.blastRadius||3,color:0xffb36b};
 if(e.source==='tower'&&e.towerKind===4)return {duration:.34,size:e.killed?.65:.48,color:0x81dfff};
 return {duration:e.killed?.32:.19,size:e.killed?.65:.32,color:e.killed?0xffd89d:0xd7a16f};
}
