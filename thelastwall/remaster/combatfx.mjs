// Bounded presentation-only effects. No simulation, account or save dependencies.
import * as THREE from 'three';
export const FX_PROFILES={
 Pistol:{flash:.18,recoil:.045,shake:.035,cases:1,color:0xffd594},Rifle:{flash:.24,recoil:.075,shake:.055,cases:1,color:0xffc87b},Shotgun:{flash:.43,recoil:.15,shake:.12,cases:1,color:0xffb46a},SMG:{flash:.14,recoil:.035,shake:.025,cases:1,color:0xffdeaa},
 Axe:{arc:.24,shake:.075,color:0xcbd9dd},Knife:{arc:.12,shake:.025,color:0xe7f1fa},Spear:{arc:.19,shake:.045,color:0xc9e6ff},Guitar:{arc:.26,shake:.07,color:0xffd99d},WoodenBat_Barbed:{arc:.23,shake:.055,color:0xe8d2a8},WoodenBat_Saw:{arc:.17,shake:.06,color:0xe7b69c},Tower:{flash:.28,recoil:0,shake:0,cases:0,color:0xffcb83}
};
const cap=(n,a,b)=>Math.max(a,Math.min(b,n));
export class CombatFX{
 constructor(scene){
  this.scene=scene;this.root=new THREE.Group();this.root.name='combat-fx';scene.add(this.root);
  this.flashPool=[];this.impactPool=[];this.casePool=[];this.trails=[];this.clock=0;this.lastWeapon=null;this.cursor=0;
  const fm=new THREE.MeshBasicMaterial({color:0xffce82,transparent:true,opacity:.8,depthWrite:false,toneMapped:false});
  const fg=new THREE.OctahedronGeometry(1,0);
  for(let i=0;i<8;i++){const mesh=new THREE.Mesh(fg,fm.clone());mesh.visible=false;this.root.add(mesh);this.flashPool.push({mesh,t:0,max:.085})}
  const ig=new THREE.RingGeometry(.6,1,20);for(let i=0;i<20;i++){const mesh=new THREE.Mesh(ig,new THREE.MeshBasicMaterial({transparent:true,opacity:0,side:THREE.DoubleSide,depthWrite:false}));mesh.rotation.x=-Math.PI/2;mesh.visible=false;this.root.add(mesh);this.impactPool.push({mesh,t:0,max:.25,size:1})}
  this.caseMesh=new THREE.InstancedMesh(new THREE.BoxGeometry(.038,.038,.105),new THREE.MeshStandardMaterial({color:0xc6a15c,roughness:.55,metalness:.35}),48);this.caseMesh.count=0;this.caseMesh.frustumCulled=false;this.root.add(this.caseMesh);
  this.casePool=Array.from({length:48},()=>({t:0,x:0,y:0,z:0,vx:0,vy:0,vz:0,r:0}));this.dummy=new THREE.Object3D();
  const geo=new THREE.BufferGeometry();this.trailPositions=new THREE.Float32BufferAttribute(new Float32Array(20*18),3);this.trailPositions.setUsage(THREE.DynamicDrawUsage);geo.setAttribute('position',this.trailPositions);geo.setDrawRange(0,0);this.trail=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({color:0xcce2ec,transparent:true,opacity:.45,side:THREE.DoubleSide,depthWrite:false}));this.trail.frustumCulled=false;this.root.add(this.trail);
  this.box=new THREE.Box3();this.center=new THREE.Vector3();this.tip=new THREE.Vector3();this.base=new THREE.Vector3();this.axis=new THREE.Vector3();this.world=new THREE.Vector3();this.localBox=new THREE.Box3();this.inverse=new THREE.Matrix4();this.bounds=new WeakMap();this.caseCursor=0;this.flashCursor=0;this.impactCursor=0;
 }
 clear(){for(const p of [...this.flashPool,...this.impactPool]){p.t=0;p.mesh.visible=false}for(const p of this.casePool)p.t=0;this.caseMesh.count=0;this.trails.length=0;this.trail.geometry.setDrawRange(0,0);this.lastWeapon=null;this.trailTime=0}
 impact(e){const p=this.impactPool[this.impactCursor++%this.impactPool.length];p.max=e.source==='boss'?.58:e.killed?.32:.19;p.t=p.max;p.size=e.source==='boss'?3.3:e.killed?.65:.32;p.mesh.position.set(e.tx??e.x,.08,e.tz??e.z);p.mesh.material.color.setHex(e.source==='boss'?0xe8a36d:e.killed?0xffd89d:0xd7a16f);p.mesh.visible=true}
 fire(e,muzzle){const p=FX_PROFILES[e.weapon]||FX_PROFILES.Rifle,f=this.flashPool[this.flashCursor++%this.flashPool.length];f.t=f.max;f.mesh.position.copy(muzzle);f.mesh.scale.setScalar(p.flash);f.mesh.material.color.setHex(p.color);f.mesh.visible=true;
  if(p.cases){const c=this.casePool[this.caseCursor++%48],a=Math.atan2(e.tx-e.x,e.tz-e.z);c.t=.8;c.x=muzzle.x-Math.sin(a)*.22;c.y=muzzle.y;c.z=muzzle.z-Math.cos(a)*.22;c.vx=Math.cos(a)*2.1;c.vz=-Math.sin(a)*2.1;c.vy=2.2;c.r=a}
 }
 sampleWeapon(item,dt,events){
  const name=item?.weapon,obj=item?.objects.get(name),p=FX_PROFILES[name];
  if(!obj||!p?.arc||!obj.visible){this.trails.length=0;this.lastWeapon=null;this.trail.geometry.setDrawRange(0,0);return}
  if(this.lastWeapon!==obj){this.trails.length=0;this.lastWeapon=obj;this.trailTime=0}
  if(events.some(e=>!e.gun&&e.primary!==false&&e.source!=='boss'))this.trailTime=p.arc;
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
  if(!enabled){this.clear();this.root.visible=false;return}this.root.visible=true;
  for(const e of events.slice(-48)){this.impact(e);if(e.gun&&e.primary!==false)this.fire(e,muzzle(e))}
  for(const f of this.flashPool){f.t=Math.max(0,f.t-dt);f.mesh.visible=f.t>0;f.mesh.material.opacity=.8*f.t/f.max}
  for(const p of this.impactPool){p.t=Math.max(0,p.t-dt);p.mesh.visible=p.t>0;p.mesh.material.opacity=.55*p.t/p.max;p.mesh.scale.setScalar(p.size*(.3+.7*(1-p.t/p.max)))}
  let n=0;for(const c of this.casePool){if(c.t<=0)continue;c.t=Math.max(0,c.t-dt);if(c.t<=0)continue;c.x+=c.vx*dt;c.z+=c.vz*dt;c.y+=c.vy*dt;c.vy-=8*dt;if(c.y<.06){c.y=.06;c.vy=Math.max(0,-c.vy*.25);c.vx*=.6;c.vz*=.6}this.dummy.position.set(c.x,c.y,c.z);this.dummy.rotation.set(c.t*9,c.r,c.t*5);this.dummy.updateMatrix();this.caseMesh.setMatrixAt(n++,this.dummy.matrix)}this.caseMesh.count=n;this.caseMesh.instanceMatrix.needsUpdate=true;
  this.sampleWeapon(item,dt,events);
 }
 report(){return {flashes:this.flashPool.filter(p=>p.t>0).length,impacts:this.impactPool.filter(p=>p.t>0).length,cases:this.caseMesh.count,trailVertices:this.trail.geometry.drawRange.count,capacity:{flashes:8,impacts:20,cases:48,trailSamples:20}}}
}
