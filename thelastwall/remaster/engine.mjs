import {buildWastelandArt} from './wasteland-art.mjs?v=09922';
import {facilityParts,towerStandParts,turretStyle,turretHeadParts,facilityJoints,turretDetailParts,constructionPose,jointPose,BUILD_SECONDS,facilityGroundPlan,WASTELAND_PALETTE,gableFaces} from './facility-models.mjs?v=09922';
import {CombatFX,FX_PROFILES} from './combatfx.mjs?v=09916';
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {clone} from 'three/addons/utils/SkeletonUtils.js';
import {NEW_MODELS,characterAsset} from './characters.mjs?v=09962';
import {isFoeModel} from './monster-appearance-09963.mjs';
import {monsterAsset} from './monster-models-09963.mjs';
const models=['survivor','hero-lis','zombie','brute','crawler','zombie-arm',...NEW_MODELS];
import {mapData,towerPositions,TOWER_HEIGHT,TOWER_BARREL,clearShot,chapterInside} from './terrain.mjs?v=09915';
const props=['barrier','container','barrel','street','water-tower'];
const weapons=['Axe','Guitar','Knife','Pistol','Rifle','Shotgun','SMG','Spear','WoodenBat_Barbed','WoodenBat_Saw'];
const armed=new Set(['Pistol','Rifle','Shotgun','SMG']);
const assetURL=id=>new URL('./assets/'+id+'.glb',import.meta.url).href;
import {signature} from './hero-models951.mjs';
const living=(id)=>signature(id)||id==='survivor'||id==='hero-lis'||id==='hero-warden';
import {clipFor,motionKey,oneShot} from './animation.mjs?v=09963';
// Shared, rigid armor modules attached to the original animated bones.
const armorStyles={light:[0x626e52,0x303d36,0x9a997f],heavy:[0x64727c,0x29343b,0xa6b0ad]};
const armorSlots=[
 ['Head','helmet',[0,.19,0]],
 ['Torso','vest',[0,.07,0]],
 ['UpperArmL','shoulder',[0,.04,0]],
 ['UpperArmR','shoulder',[0,.04,0]],
 ['LowerLegL','shin',[0,.12,0]],
 ['LowerLegR','shin',[0,.12,0]]
];
function previousLoop(item,chosen,s){return item.action&&item.clip===chosen&&!oneShot(s,chosen)&&item.action.isRunning()}
// Low-poly layered armor with reusable meshes, not a single primitive per slot.
function armorTemplate(style,slot,cache){
 const key=style+':'+slot;if(cache.has(key))return cache.get(key);
 const heavy=style==='heavy',colors=armorStyles[style],group=new THREE.Group();
 const mats=colors.map((color,i)=>new THREE.MeshStandardMaterial({color,roughness:i===2?.55:.86,metalness:heavy&&i!==1?.22:.02}));
 const add=(geo,c,x,y,z,rx=0,ry=0,rz=0)=>{const m=new THREE.Mesh(geo,mats[c]);m.position.set(x,y,z);m.rotation.set(rx,ry,rz);group.add(m);return m};
 const plate=(w,h,d,c,x,y,z)=>{const shape=new THREE.Shape(),b=Math.min(w,h)*.16;shape.moveTo(-w/2+b,-h/2);shape.lineTo(w/2-b,-h/2);shape.lineTo(w/2,-h/2+b);shape.lineTo(w/2,h/2-b);shape.lineTo(w/2-b,h/2);shape.lineTo(-w/2+b,h/2);shape.lineTo(-w/2,h/2-b);shape.lineTo(-w/2,-h/2+b);shape.closePath();const geo=new THREE.ExtrudeGeometry(shape,{depth:d,bevelEnabled:false,steps:1});geo.translate(0,0,-d/2);return add(geo,c,x,y,z)};
 if(slot==='helmet'){
  // Open brow guard: preserve the validated face clearance and character hairstyles.
  const shell=add(new THREE.SphereGeometry(heavy?.18:.158,12,6,0,Math.PI*2,0,Math.PI*.46),0,0,.015,0);shell.scale.set(1,.82,1.08);
  plate(heavy?.27:.24,.042,.042,1,0,.025,.132);
  if(heavy){for(const x of [-.14,.14])plate(.045,.055,.07,0,x,.015,0);plate(.18,.03,.02,2,0,.055,.16)}
 }else if(slot==='vest'){
  const w=heavy?.39:.33;
  for(const side of [-1,1]){
   const panel=new THREE.Group();panel.name=side===1?'vestFront':'vestBack';panel.position.z=side*.19;group.add(panel);
   // Cloth carrier with raised, tapered armor plates; retain the measured front/back anchors.
   panel.add(plate(w*.95,heavy?.265:.22,.025,1,0,-.005,0));
   panel.add(plate(w*.85,heavy?.21:.16,heavy?.036:.022,0,0,.018,side*.024));
   if(side===1){
    for(const x of [-.10,0,.10])panel.add(plate(.068,heavy?.075:.059,.025,0,x,-.075,side*.042));
    panel.add(plate(w*.68,.024,.015,2,0,.078,side*.049));
   }else{
    panel.add(plate(w*.67,.095,.022,0,0,-.063,side*.03));
    if(heavy)panel.add(plate(w*.55,.025,.014,2,0,.062,side*.048));
   }
  }
  for(const x of [-.13,.13]){
   const strap=add(new THREE.BoxGeometry(.04,heavy?.18:.12,1),1,x,0,0);
   strap.name='vestStrap';strap.scale.z=.38;
  }
 }else if(slot==='shoulder'){
  const shell=add(new THREE.SphereGeometry(heavy?.119:.086,8,5,0,Math.PI*2,0,Math.PI*.72),0,0,.02,0);shell.scale.set(1,.78,1);
  add(new THREE.BoxGeometry(heavy?.18:.145,.04,.14),1,0,-.035,0);
  if(heavy)plate(.15,.09,.035,2,0,.015,.10);
 }else{
  add(new THREE.CylinderGeometry(heavy?.092:.071,heavy?.073:.06,.20,8),1,0,0,0);
  for(const z of [-.062,.062])plate(heavy?.14:.10,heavy?.18:.14,.035,0,0,0,z);
  if(heavy)plate(.095,.055,.035,2,0,.065,.082);
 }
 cache.set(key,group);return group;
}
// Sample dominant skin weights in bone-local coordinates once, before animation.
function measureArmorFit(model){
 const samples=new Map(),v=new THREE.Vector3();
 model.updateMatrixWorld(true);
 model.traverse(o=>{
  if(!o.isSkinnedMesh)return;
  const p=o.geometry.getAttribute('position'),j=o.geometry.getAttribute('skinIndex'),w=o.geometry.getAttribute('skinWeight');
  if(!p||!j||!w)return;
  const wanted=new Map();
  for(let i=0;i<o.skeleton.bones.length;i++){
   const bone=o.skeleton.bones[i],name=bone.name.replace(/[^a-z0-9]/gi,'');
   // The chest and upper abdomen share the surface under the vest.
   const torso=name==='Abdomen'?o.skeleton.bones.find(b=>b.name==='Torso'):null;
   if(!torso&&!armorSlots.some(a=>a[0]===name))continue;
   wanted.set(i,{name:torso?'Torso':name,matrix:new THREE.Matrix4().copy((torso||bone).matrixWorld).invert().multiply(o.matrixWorld)});
  }
  for(let i=0;i<p.count;i++){
   let k=0;for(let n=1;n<4;n++)if(w.getComponent(i,n)>w.getComponent(i,k))k=n;
   const entry=wanted.get(j.getComponent(i,k));if(!entry||w.getComponent(i,k)<.5)continue;
   // getVertexPosition applies the current skeletal pose before conversion to local space.
   o.getVertexPosition(i,v);v.applyMatrix4(entry.matrix);
   if(![v.x,v.y,v.z].every(Number.isFinite))continue;
   if(entry.name==='Torso'&&(Math.abs(v.x)>.23||v.y<-.07||v.y>.20))continue;
   let a=samples.get(entry.name);if(!a)samples.set(entry.name,a=[]);a.push([v.x,v.y,v.z]);
  }
 });
 const fits=new Map();
 for(const [name,points] of samples){
  if(points.length<12)continue;
  const axes=[0,1,2].map(i=>points.map(p=>p[i]).sort((a,b)=>a-b));
  const lo=axes.map(a=>a[Math.floor((a.length-1)*.08)]),hi=axes.map(a=>a[Math.floor((a.length-1)*.92)]);
  fits.set(name,{count:points.length,lo,hi,center:lo.map((x,i)=>(x+hi[i])/2),size:lo.map((x,i)=>hi[i]-x)});
 }
 return fits;
}
function buildArmor(model,cache,fits=measureArmorFit(model)){
 const nodes=new Map();model.traverse(o=>{if(o.isBone)nodes.set(o.name.replace(/[^a-z0-9]/gi,''),o)});
 const modules=[];
 for(const [bone,slot,pos] of armorSlots){
  const joint=nodes.get(bone);if(!joint)continue;
  for(const style of Object.keys(armorStyles)){
   const mesh=armorTemplate(style,slot,cache).clone(true);
   mesh.name='armor_'+style+'_'+bone;mesh.position.set(...pos);if(model.userData.generatedRig&&(slot==='shoulder'||slot==='shin'))mesh.position.y=-Math.abs(mesh.position.y);
   const fit=fits.get(bone);
   if(fit){
    // Bounded corrections: avoid expanding a shoulder pad to cover the whole arm.
    const nominal={helmet:[.30,.24,.32],vest:[.35,.24,.25],shoulder:[.18,.16,.18],shin:[.15,.20,.15]}[slot];
    const limits=slot==='helmet'?[.88,1.22]:[.85,1.20];
    const ratios=fit.size.map((n,i)=>Math.max(limits[0],Math.min(limits[1],(n+.025)/nominal[i])));
    mesh.scale.set(...ratios);
    const maxShift=slot==='helmet'?.035:slot==='vest'?.035:.025;
    // Keep the designed attachment point; adjust only a small lateral offset.
    mesh.position.x+=Math.max(-maxShift,Math.min(maxShift,fit.center[0]));
    mesh.position.z+=Math.max(-maxShift,Math.min(maxShift,fit.center[2]));
    if(slot==='vest'){
     const front=Math.max(.18,fit.hi[2]+.055),back=Math.min(-.16,fit.lo[2]+.025);
     mesh.scale.z=1;mesh.position.z=0;mesh.scale.x=Math.max(.95,mesh.scale.x);
     mesh.getObjectByName('vestFront').position.z=front;
     const backPanel=mesh.getObjectByName('vestBack');
     // Seat the carrier below the collar and tip its upper edge toward the torso.
     backPanel.position.set(0,-.08,back);
     backPanel.rotation.x=.06;
     for(const strap of mesh.children.filter(part=>part.name==='vestStrap')){
      strap.position.z=(front+back)/2;strap.scale.z=front-back;
     }
    }
    if(slot==='helmet'){mesh.position.y=Math.max(.16,Math.min(.30,fit.hi[1]-.045));mesh.scale.y=Math.min(1,mesh.scale.y);}
   }
   mesh.visible=false;joint.add(mesh);modules.push({style,slot,bone,mesh,fit:fit||null});
  }
 }
 return modules;
}
export class BattleRenderer {
 constructor(host,{transparent=false}={}){
  this.heroPending=new Map();this.heroFailed=new Set();this.heroCache=new Set();
  this.host=host;this.loader=new GLTFLoader();this.library=new Map();this.live=new Map();this.pool=new Map();this.tick=0;this.armorCache=new Map();this.armorFits=new Map();this.cullPoint=new THREE.Vector3();this.wanted=new Set();this.visibilityStats={visible:0,culled:0,mixerUpdates:0};
  this.scene=new THREE.Scene();this.combatFX=new CombatFX(this.scene);this.cameraClock=0;this.scene.background=new THREE.Color(0x283234);this.scene.fog=new THREE.Fog(0x283234,28,70);
  this.renderer=new THREE.WebGLRenderer({antialias:!transparent,alpha:transparent,powerPreference:'high-performance'});this.renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.5));this.renderer.outputColorSpace=THREE.SRGBColorSpace;this.renderer.toneMapping=THREE.ACESFilmicToneMapping;this.renderer.toneMappingExposure=1.2;host.append(this.renderer.domElement);
  this.camera=new THREE.OrthographicCamera(-15,15,15,-15,.1,100);this.zoom=1.65;this.camera.position.set(0,23,19);this.camera.lookAt(0,0,0);this.fixedCameraRotation=this.camera.quaternion.clone();
  this.coverRay=new THREE.Vector3();this.slotProject=new THREE.Vector3();this.previewFocus=null;
  this.heroCoverMarker=new THREE.Mesh(new THREE.RingGeometry(.26,.34,24),new THREE.MeshBasicMaterial({color:0xe8c766,side:THREE.DoubleSide,depthTest:false,depthWrite:false}));
  this.heroCoverMarker.rotation.x=-Math.PI/2;this.heroCoverMarker.renderOrder=20;this.heroCoverMarker.visible=false;this.scene.add(this.heroCoverMarker);
  this.scene.add(new THREE.HemisphereLight(0xe0e9ff,0x655440,2.2));const sun=new THREE.DirectionalLight(0xffe2ba,2.4);sun.position.set(-8,15,5);this.scene.add(sun);
  const ground=new THREE.Mesh(new THREE.PlaneGeometry(32,32),new THREE.MeshStandardMaterial({color:0x555950,roughness:1}));ground.rotation.x=-Math.PI/2;ground.position.y=-.10;this.scene.add(ground);this.baseGround=ground;
  this.shotBuffer=new THREE.Float32BufferAttribute(new Float32Array(768),3);this.shotBuffer.setUsage(THREE.DynamicDrawUsage);const shotGeo=new THREE.BufferGeometry();shotGeo.setAttribute('position',this.shotBuffer);shotGeo.setDrawRange(0,0);this.effects=new THREE.LineSegments(shotGeo,new THREE.LineBasicMaterial({color:0xffce70,transparent:true,opacity:.95}));this.effects.frustumCulled=false;this.scene.add(this.effects);this.effectLife=0;
  this.fxTime=0;this.shake=0;this.cameraMode='fixed';this.focus=new THREE.Vector3();this.fxEnabled=true;this.shakeEnabled=false;this.muzzleBox=new THREE.Box3();this.muzzlePoint=new THREE.Vector3();this.muzzleCenter=new THREE.Vector3();
  this.flash=new THREE.Mesh(new THREE.SphereGeometry(.13,8,5),new THREE.MeshBasicMaterial({color:0xe9b873,transparent:true,opacity:.55,depthWrite:false,toneMapped:false}));this.flash.visible=false;this.scene.add(this.flash);
  this.impact=new THREE.Mesh(new THREE.RingGeometry(.12,.24,12),new THREE.MeshBasicMaterial({color:0xff9d58,transparent:true,side:THREE.DoubleSide,depthWrite:false}));this.impact.rotation.x=-Math.PI/2;this.impact.visible=false;this.scene.add(this.impact);
  this.warningRing=new THREE.Mesh(new THREE.RingGeometry(3.05,3.3,48),new THREE.MeshBasicMaterial({color:0xe47c49,transparent:true,opacity:.8,side:THREE.DoubleSide,depthWrite:false}));this.warningRing.rotation.x=-Math.PI/2;this.warningRing.visible=false;this.scene.add(this.warningRing);
  this.slash=new THREE.Mesh(new THREE.RingGeometry(.65,1,32,1,-.9,1.8),new THREE.MeshBasicMaterial({color:0xb8dce8,transparent:true,opacity:0,side:THREE.DoubleSide,depthWrite:false}));this.slash.visible=false;this.scene.add(this.slash);this.slashTime=0;
  this.blast=new THREE.Mesh(new THREE.RingGeometry(.82,1,48),new THREE.MeshBasicMaterial({color:0xe7a16c,transparent:true,opacity:0,side:THREE.DoubleSide,depthWrite:false}));this.blast.rotation.x=-Math.PI/2;this.blast.visible=false;this.scene.add(this.blast);this.blastTime=0;
  this.particles=Array.from({length:96},()=>({x:0,y:0,z:0,vx:0,vy:0,vz:0,t:0}));this.particleCursor=0;
  const pg=new THREE.BufferGeometry();this.particlePositions=new THREE.Float32BufferAttribute(new Float32Array(96*3),3);this.particlePositions.setUsage(THREE.DynamicDrawUsage);pg.setAttribute('position',this.particlePositions);pg.setDrawRange(0,0);this.sparks=new THREE.Points(pg,new THREE.PointsMaterial({color:0xe6b97b,size:.095,transparent:true,opacity:.65,depthWrite:false}));this.sparks.frustumCulled=false;this.scene.add(this.sparks);
  this.resize=()=>{const w=Math.max(1,host.clientWidth),h=Math.max(1,host.clientHeight),a=w/h;const v=this.inspectMode?1.35/this.zoom:15/this.zoom;this.camera.left=-v*a;this.camera.right=v*a;this.camera.top=v;this.camera.bottom=-v;this.camera.updateProjectionMatrix();if(this.viewportW!==w||this.viewportH!==h||this.viewportRatio!==this.renderer.getPixelRatio()){this.viewportW=w;this.viewportH=h;this.viewportRatio=this.renderer.getPixelRatio();this.renderer.setSize(w,h,false)}};
  this.observer=new ResizeObserver(this.resize);this.observer.observe(host);this.resize();
 }
 async load(progress=()=>{}){
  let done=0;await Promise.all([...models,...props].map(async id=>{
   const gltf=NEW_MODELS.includes(id)?characterAsset(id):await this.loader.loadAsync(assetURL(id));if(models.includes(id)){let skinned=0;gltf.scene.traverse(o=>{if(o.isSkinnedMesh)skinned++});if(!skinned||!gltf.animations.length)throw Error(id+': rig/animation missing')}
   this.library.set(id,gltf);if(models.includes(id))this.armorFits.set(id,measureArmorFit(gltf.scene));progress(++done,models.length+props.length,id)
  }));
  this.setMap('outpost');
 }
 setMap(mode){
  if(this.mapGroup)this.scene.remove(this.mapGroup);
  if(!this.mapLayouts)this.mapLayouts=new Map();
  this.mapMode=mode;this.baseGround.visible=mode!=='chapter1';
  if(this.mapLayouts.has(mode)){this.mapGroup=this.mapLayouts.get(mode);this.scene.add(this.mapGroup);this.turrets=this.mapGroup.userData.turrets;this.resetTurrets();return}
  const data=mapData(mode),group=new THREE.Group();this.mapGroup=group;this.mapLayouts.set(mode,group);this.scene.add(group);
  const buckets=new Map(),geo=new THREE.BoxGeometry(1,1,1);
  const box=(color,x,y,z,w,h,d,yaw=0)=>{if(!buckets.has(color))buckets.set(color,[]);buckets.get(color).push([x,y,z,w,h,d,yaw])};
  if(data.chapter){
   const shape=new THREE.Shape();data.chapter.nav.outline.forEach(([x,z],i)=>i?shape.lineTo(x,-z):shape.moveTo(x,-z));shape.closePath();
   const groundGeo=new THREE.ShapeGeometry(shape),pos=groundGeo.getAttribute('position'),uv=groundGeo.getAttribute('uv');
   for(let i=0;i<pos.count;i++)uv.setXY(i,pos.getX(i)/6,pos.getY(i)/6);
   uv.needsUpdate=true;
   const tile=document.createElement('canvas');tile.width=tile.height=128;const paint=tile.getContext('2d');let seed=901;
   const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
   paint.fillStyle='#b9aa91';paint.fillRect(0,0,128,128);
   for(let i=0;i<1700;i++){const v=rand(),x=rand()*128,y=rand()*128;paint.fillStyle=v<.48?'rgba(48,40,28,.12)':'rgba(238,222,182,.15)';paint.fillRect(x,y,1+rand()*3,1+rand()*2)}
   for(let i=0;i<28;i++){const x=rand()*128,y=rand()*128;paint.strokeStyle='rgba(57,48,34,.16)';paint.beginPath();paint.moveTo(x,y);paint.lineTo(x+rand()*8-4,y+rand()*6-3);paint.stroke()}
   const texture=new THREE.CanvasTexture(tile);texture.wrapS=texture.wrapT=THREE.RepeatWrapping;texture.colorSpace=THREE.SRGBColorSpace;texture.anisotropy=Math.min(4,this.renderer.capabilities.getMaxAnisotropy());
   const floor=new THREE.Mesh(groundGeo,new THREE.MeshStandardMaterial({color:WASTELAND_PALETTE.ground,map:texture,roughness:1,side:THREE.DoubleSide}));floor.rotation.x=-Math.PI/2;group.add(floor);group.userData.floor=floor;
   // Model-derived, low-profile pads blend with the terrain rather than floating above it.
   const groundSlots=new Map();group.userData.groundSlots=groundSlots;
   const shadowCanvas=document.createElement('canvas');shadowCanvas.width=shadowCanvas.height=64;
   const sc=shadowCanvas.getContext('2d'),grad=sc.createRadialGradient(32,32,6,32,32,31);
   grad.addColorStop(0,'rgba(48,43,36,.55)');grad.addColorStop(.65,'rgba(48,43,36,.28)');grad.addColorStop(1,'rgba(48,43,36,0)');sc.fillStyle=grad;sc.fillRect(0,0,64,64);
   const shadowTexture=new THREE.CanvasTexture(shadowCanvas);shadowTexture.colorSpace=THREE.SRGBColorSpace;
   const shadowMaterial=new THREE.MeshBasicMaterial({map:shadowTexture,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1});
   const markerGeo=new THREE.BoxGeometry(1,1,1),markerMat=new THREE.MeshStandardMaterial({color:WASTELAND_PALETTE.mark,roughness:.95});
   for(const slot of data.chapter.slots){
    const p=facilityGroundPlan(slot.id);if(!p)continue;
    const {width:w,depth:d}=p,x=slot.x,z=slot.z;
    box(WASTELAND_PALETTE.soil,x,.008,z,w,.016,d);
    box(WASTELAND_PALETTE.foundation,x,.021,z,w-.20,.018,d-.20);
    for(const sign of [-1,1]){
     box(WASTELAND_PALETTE.edge,x,.031,z+sign*(d/2-.16),w-.32,.004,.08);
     box(WASTELAND_PALETTE.edge,x+sign*(w/2-.16),.031,z,.08,.004,d-.32);
    }
    const shadow=new THREE.Mesh(new THREE.PlaneGeometry(p.shadowWidth,p.shadowDepth),shadowMaterial);shadow.name='facilityContactShadow';shadow.rotation.x=-Math.PI/2;shadow.position.set(x,.036,z);shadow.visible=false;group.add(shadow);
    const marks=new THREE.Group();marks.name='emptyBuildSite';marks.position.set(x,.037,z);marks.visible=false;group.add(marks);
    const corner=(dx,dz,sx,sz)=>{const a=new THREE.Mesh(markerGeo,markerMat);a.position.set(dx,0,dz);a.scale.set(sx,.008,sz);marks.add(a)};
    for(const a of [-1,1])for(const b of [-1,1]){corner(a*(w/2-.37),b*(d/2-.15),.44,.06);corner(a*(w/2-.15),b*(d/2-.37),.06,.44)}
    groundSlots.set(slot.id,{shadow,marks,plan:p});
   }
   // Shared geometry and warm palette: decorative layers only, not collision geometry.
   const art=buildWastelandArt(data.chapter,chapterInside);
   group.userData.artCounts={patches:art.patches.length,rocks:art.rocks.length,debris:art.debris.length,tracks:art.tracks.length};
   const decal=(rows,y,opacity)=>{
    if(!rows.length)return;
    const mesh=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1}),rows.length),dummy=new THREE.Object3D();
    for(let i=0;i<rows.length;i++){const p=rows[i];dummy.position.set(p.x,y,p.z);dummy.rotation.set(-Math.PI/2,0,p.yaw);dummy.scale.set(p.w,p.d,1);dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix);mesh.setColorAt(i,new THREE.Color(p.color))}
    mesh.instanceMatrix.needsUpdate=true;mesh.instanceColor.needsUpdate=true;mesh.computeBoundingSphere();group.add(mesh);
   };
   decal(art.patches,.004,.19);decal(art.tracks,.007,.28);
   if(art.rocks.length){const mesh=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1,0),new THREE.MeshStandardMaterial({color:0xffffff,roughness:1}),art.rocks.length),dummy=new THREE.Object3D();for(let i=0;i<art.rocks.length;i++){const p=art.rocks[i];dummy.position.set(p.x,p.h*.5,p.z);dummy.rotation.set(0,p.yaw,0);dummy.scale.set(p.w*.5,p.h*.5,p.d*.5);dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix);mesh.setColorAt(i,new THREE.Color(p.color))}mesh.instanceMatrix.needsUpdate=true;mesh.instanceColor.needsUpdate=true;mesh.computeBoundingSphere();group.add(mesh)}
   for(const p of art.debris)box(p.color,p.x,p.h*.5,p.z,p.w,p.h,p.d,p.yaw);
   group.userData.facilities=new Map();
  }else{
  box(data.ground,0,-.045,0,32,.08,32);
  box(data.road,0,.002,0,5,.012,28);box(data.road,0,.009,0,28,.012,4);
  for(let i=-12;i<=12;i+=3){box(0xc2ad68,0,.022,i,.09,.014,1.3);box(0xa6a393,i,.024,1.85,1.3,.012,.07)}
  // Painted lane and loading-zone markings keep the layouts distinct without changing cover.
  const paint=(color,x,z,w,d)=>box(color,x,.034,z,w,.006,d);
  if(mode==='depot'){
   for(const x of [-6,6]){paint(data.road,x,-9.6,5,2.4);for(let i=-2;i<=2;i++)paint(0xc2ad68,x+i,-9.6,.10,1.9);}
   paint(0xa6a393,-6,8.1,4.4,.12);paint(0xa6a393,-6,9.8,4.4,.12);
  }else if(mode==='checkpoint'){
   paint(0xa6a393,0,-3.5,4.7,.19);paint(0xa6a393,0,3.5,4.7,.19);
   for(const x of [-6,6])for(let i=-2;i<=2;i++)paint(0xc2ad68,x+i*.48,.53,.22,.85);
  }else{
   for(const x of [-8,-3.6])paint(0xc2ad68,x,-9.1,.12,2.8);
   for(const z of [-7.7,-10.5])paint(0xc2ad68,-5.8,z,4.5,.12);
  }
  for(const z of [-13.5,13.5])for(let x=-12;x<=12;x+=2.4){box(0x646b63,x,.48,z,2.25,.96,.42);box(0x3d4542,x,.99,z,2.3,.09,.50)}
  }
  for(const o of data.obstacles){
   const {x,z,w,d,h,type}=o,body=type==='container'?0x786045:type==='crate'?0x726749:0x666f68;
   const bodyHeight=h-.14;
   box(body,x,bodyHeight/2,z,w,bodyHeight,d);
   box(0x424c49,x,h-.07,z,w,.14,d);
   if(type==='warehouse'||type==='container')for(let i=-2;i<=2;i++)box(0x969b86,x+i*w*.17,h+.004,z,.075,.008,d*.8);
   if(type==='bunker'){
    box(0x93988b,x,h+.004,z+d*.26,w*.76,.008,.11);
    box(0x93988b,x,h+.004,z-d*.26,w*.76,.008,.11);
   }
   if(type==='wall'){for(let i=0;i<3;i++){const f=(i-1)/3;box(0x93988b,x+f*w,h*.52,z,w*.11,h*.92,d+.04)}}
   else{
    for(const sign of [-1,1]){
     for(let i=-1;i<=1;i++){box(0x343e3c,x+i*w*.27,h*.53,z+sign*(d/2+.018),w*.16,h*.48,.036)}
     box(0x969b86,x+sign*(w/2+.022),h*.48,z,.044,h*.82,d*.82);
    }
    if(type==='crate')box(0xb39a60,x,h+.004,z,w*.76,.008,d*.72);
   }
  }
  const turrets=[];
  for(const t of towerPositions(mode)){
   const {x,z}=t;const stand=new THREE.Group();group.add(stand);
   const support=(color,x,y,z,w,h,d)=>{if(mode!=='chapter1'){box(color,x,y,z,w,h,d);return}const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshStandardMaterial({color}));m.position.set(x,y,z);stand.add(m)};
   for(const p of towerStandParts().slice(0,mode==='chapter1'?undefined:6))support(p.color,x+p.x,p.y,z+p.z,p.w,p.h,p.d);
   const pivot=new THREE.Group();pivot.name='turretYaw';pivot.position.set(x,TOWER_HEIGHT,z);group.add(pivot);
   const elevation=new THREE.Group();elevation.name='turretPitch';pivot.add(elevation);const gun=new THREE.Group();gun.name='turretRecoil';elevation.add(gun);
   const material=new THREE.MeshStandardMaterial({color:turretStyle(2).body,roughness:.79,metalness:.14});
   const dark=new THREE.MeshStandardMaterial({color:turretHeadParts(2)[1].color,roughness:.88});
   const add=(g,m,x,y,z)=>{const mesh=new THREE.Mesh(g,m);mesh.position.set(x,y,z);gun.add(mesh);return mesh};
   const [bodySpec,barrelSpec,lampSpec]=turretHeadParts(2);
   add(new THREE.BoxGeometry(bodySpec.w,bodySpec.h,bodySpec.d),material,bodySpec.x,bodySpec.y,bodySpec.z).name='turretBody';
   const barrel=add(new THREE.CylinderGeometry(barrelSpec.farRadius,barrelSpec.nearRadius,barrelSpec.d,10),dark,barrelSpec.x,barrelSpec.y,barrelSpec.z);barrel.name='barrel';barrel.rotation.x=Math.PI/2;
   const muzzle=new THREE.Object3D();muzzle.name='muzzle';muzzle.position.set(0,0,TOWER_BARREL);gun.add(muzzle);
   const lamp=add(new THREE.BoxGeometry(lampSpec.w,lampSpec.h,lampSpec.d),new THREE.MeshBasicMaterial({color:lampSpec.color}),lampSpec.x,lampSpec.y,lampSpec.z);lamp.name='statusLamp';
   const details=new Map();
   if(mode==='chapter1')for(const kind of [2,3,4]){
    const g=new THREE.Group();g.name='turretDetail-'+kind;g.visible=kind===2;gun.add(g);details.set(kind,g);
    for(const p of turretDetailParts(kind)){const m=new THREE.Mesh(new THREE.BoxGeometry(p.w,p.h,p.d),new THREE.MeshStandardMaterial({color:p.color,roughness:.75}));m.position.set(p.x,p.y,p.z);g.add(m)}
   }
   turrets.push({pivot,stand,elevation,gun,muzzle,lamp,details,x,z,yaw:0,pitch:0,kick:0,buildAge:BUILD_SECONDS,built:false});
  }
  const dummy=new THREE.Object3D();for(const [color,parts] of buckets){const mat=new THREE.MeshStandardMaterial({color,roughness:.94});const mesh=new THREE.InstancedMesh(geo,mat,parts.length);for(let i=0;i<parts.length;i++){const [x,y,z,w,h,d,yaw]=parts[i];dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.rotation.set(0,yaw,0);dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix)}mesh.instanceMatrix.needsUpdate=true;mesh.computeBoundingSphere();group.add(mesh)}
  group.userData.turrets=turrets;group.userData.staticCount=[...buckets.values()].reduce((n,a)=>n+a.length,0);group.userData.batches=buckets.size;this.turrets=turrets;this.resetTurrets();
 }
 updateChapterBuildings(buildings={},baseHP=0,dt=0,prep=false,animate=true){
  if(this.mapMode!=='chapter1')return;
  const group=this.mapGroup,cache=group.userData.facilities;
  const delta=Math.max(0,Math.min(.05,Number(dt)||0));
  this.facilityClock=(this.facilityClock||0)+delta;
  for(const [slot,site] of group.userData.groundSlots||[]){const built=!!buildings[slot],alive=slot!==511000||baseHP>0;site.shadow.visible=built&&alive;site.marks.visible=prep&&!built;}
  for(const b of Object.values(buildings)){
   if(b.slot===531000||cache.has(b.slot))continue;
   const g=new THREE.Group();g.name='facility-'+b.kind;g.position.set(b.x,facilityGroundPlan(b.slot)?.baseY??.03,b.z);g.visible=false;g.userData.joints=[];g.userData.buildAge=BUILD_SECONDS;group.add(g);cache.set(b.slot,g);
   const parts=new Map();const add=(color,w,h,d,x,y,z)=>{if(!parts.has(color))parts.set(color,[]);parts.get(color).push([w,h,d,x,y,z]);};
   for(const p of facilityParts(b.kind)){
    if(p.shape!=='gable'){add(p.color,p.w,p.h,p.d,p.x,p.y,p.z);continue;}
    const positions=[];for(const f of gableFaces(p)){for(let i=1;i<f.points.length-1;i++)positions.push(...f.points[0],...f.points[i],...f.points[i+1]);}
    const roofGeo=new THREE.BufferGeometry();roofGeo.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));roofGeo.computeVertexNormals();
    const roof=new THREE.Mesh(roofGeo,new THREE.MeshStandardMaterial({color:p.color,roughness:.92,side:THREE.DoubleSide}));roof.name='gableRoof';g.add(roof);
   }
   const unit=new THREE.BoxGeometry(1,1,1),dummy=new THREE.Object3D();for(const [color,rows] of parts){const mesh=new THREE.InstancedMesh(unit,new THREE.MeshStandardMaterial({color,roughness:.91}),rows.length);for(let i=0;i<rows.length;i++){const [w,h,d,x,y,z]=rows[i];dummy.scale.set(w,h,d);dummy.position.set(x,y,z);dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix)}mesh.instanceMatrix.needsUpdate=true;mesh.computeBoundingSphere();g.add(mesh)}
   for(const spec of facilityJoints(b.kind)){
    const joint=new THREE.Group();joint.name=spec.name;joint.position.set(spec.x,spec.y,spec.z);g.add(joint);g.userData.joints.push({joint,spec});
    for(const p of spec.parts){const m=new THREE.Mesh(new THREE.BoxGeometry(p.w,p.h,p.d),new THREE.MeshStandardMaterial({color:p.color,roughness:.85}));m.position.set(p.x,p.y,p.z);joint.add(m)}
   }
  }
  for(const [slot,g] of cache){
   const visible=!!buildings[slot]&&(Number(slot)!==511000||baseHP>0);
   if(visible&&!g.visible)g.userData.buildAge=prep&&animate?0:BUILD_SECONDS;
   g.visible=visible;
   if(!visible||!prep||!animate)g.userData.buildAge=BUILD_SECONDS;
   else g.userData.buildAge=Math.min(BUILD_SECONDS,g.userData.buildAge+delta);
   g.scale.y=constructionPose(g.userData.buildAge).scaleY;
   if(visible)for(const {joint,spec} of g.userData.joints){
    const pose=jointPose(spec.name,this.facilityClock,animate&&!prep);
    joint.rotation.x=pose.rotationX||0;joint.rotation.y=pose.rotationY||0;joint.position.y=spec.y+pose.y;
   }
  }
  const turret=buildings[531000],t=this.turrets?.[0];
  if(t){
   if(turret&&!t.built)t.buildAge=prep&&animate?0:BUILD_SECONDS;
   t.built=!!turret;t.pivot.visible=t.stand.visible=t.built;
   if(!t.built||!prep||!animate)t.buildAge=BUILD_SECONDS;
   else t.buildAge=Math.min(BUILD_SECONDS,t.buildAge+delta);
   const scale=constructionPose(t.buildAge).scaleY;t.stand.scale.y=scale;t.pivot.position.y=TOWER_HEIGHT*scale;t.pivot.scale.y=scale;
   if(turret&&t.style!==turret.kind){t.style=turret.kind;const body=t.gun.children[0],barrel=t.gun.children[1],style=turretStyle(t.style);body.material.color.setHex(style.body);barrel.scale.set(style.barrelScale,1,style.barrelScale);for(const [kind,g] of t.details)g.visible=kind===t.style;}
  }
 }
 resetTurrets(){for(const t of this.turrets||[]){t.yaw=0;t.pitch=0;t.pivot.rotation.y=0;t.elevation.rotation.x=0;t.kick=0;t.gun.position.z=0;t.lamp.material.color.setHex(0x596a55)}}
 updateTurrets(aim,timers,level,events,dt){
  for(let i=0;i<(this.turrets||[]).length;i++){
   const t=this.turrets[i],shot=[...events].reverse().find(e=>e.source==='tower'&&e.primary!==false&&e.towerId===i),target=shot?{x:shot.tx,z:shot.tz}:aim[i];
   if(target){const angle=Math.atan2(target.x-t.x,target.z-t.z),delta=Math.atan2(Math.sin(angle-t.yaw),Math.cos(angle-t.yaw));t.yaw=shot?angle:t.yaw+delta*Math.min(1,dt*12);const pitch=Math.atan2(TOWER_HEIGHT-.9,Math.hypot(target.x-t.x,target.z-t.z));t.pitch=shot?pitch:t.pitch+(pitch-t.pitch)*Math.min(1,dt*12)}
   t.pivot.rotation.y=t.yaw;t.elevation.rotation.x=t.pitch;t.kick=shot?.20:Math.max(0,t.kick-dt*1.8);t.gun.position.z=-t.kick;
   t.lamp.material.color.setHex(!level?0x596a55:shot?0xffd080:timers[i]>.15?0xb16d3c:0x74d591);t.pivot.updateWorldMatrix(true,true);
  }
 }
 mapReport(){return {map:this.mapMode,structures:mapData(this.mapMode).obstacles.length,staticParts:this.mapGroup?.userData.staticCount||0,art:this.mapGroup?.userData.artCounts||null,batches:this.mapGroup?.userData.batches||0,turrets:(this.turrets||[]).map(t=>({yaw:t.yaw,pitch:t.pitch,recoil:t.kick,indicator:t.lamp.material.color.getHex(),muzzle:t.muzzle.getWorldPosition(new THREE.Vector3()).toArray()}))}}
 auditMaps(){
  const before=this.mapMode,report={total:0,passed:0,failures:[]},saved=new Map();
  for(const [id,group] of this.mapLayouts||[])saved.set(id,group.userData.turrets.map(t=>({yaw:t.yaw,pitch:t.pitch,kick:t.kick,color:t.lamp.material.color.getHex()})));
  const check=(ok,label)=>{report.total++;if(ok)report.passed++;else report.failures.push(label)};
  try{
   for(const id of ['outpost','depot','checkpoint']){
    this.setMap(id);const info=this.mapReport();
    for(const o of mapData(id).obstacles)check(o.w>0&&o.d>0&&o.h>0&&info.staticParts>0,id+'/'+o.id);
    for(let i=0;i<this.turrets.length;i++){
     const t=this.turrets[i],target={x:t.x>0?t.x-8:t.x+8,z:t.z+2};
     this.updateTurrets([null,null],[0,0],1,[{source:'tower',towerId:i,tx:target.x,tz:target.z}],0);
     const muzzle=t.muzzle.getWorldPosition(new THREE.Vector3()),expected=new THREE.Vector3(target.x-t.x,.9-TOWER_HEIGHT,target.z-t.z).normalize(),actual=muzzle.clone().sub(new THREE.Vector3(t.x,TOWER_HEIGHT,t.z));
     check(muzzle.toArray().every(Number.isFinite)&&actual.clone().normalize().dot(expected)>.99999&&Math.abs(actual.length()-(TOWER_BARREL-.20))<.0001&&t.kick===.20,id+'/turret-'+i);
    }
   }
  }finally{
   this.setMap(before);
   for(const [id,states] of saved){
    const ts=this.mapLayouts.get(id)?.userData.turrets||[];
    states.forEach((v,i)=>{const t=ts[i];if(!t)return;t.yaw=v.yaw;t.pitch=v.pitch;t.kick=v.kick;t.pivot.rotation.y=v.yaw;t.elevation.rotation.x=v.pitch;t.gun.position.z=-v.kick;t.lamp.material.color.setHex(v.color);t.pivot.updateWorldMatrix(true,true)});
   }
  }
  const restored=this.turrets.every((t,i)=>{const v=saved.get(before)?.[i];return v&&t.yaw===v.yaw&&t.pitch===v.pitch&&t.kick===v.kick&&t.lamp.material.color.getHex()===v.color});
  check(this.mapMode===before&&restored,'restore');return report;
 }
 
 setQuality(mode){this.renderer.setPixelRatio(mode==='low'?1:Math.min(devicePixelRatio||1,mode==='high'?2:1.5));this.resize()}
 setBuildFocus(slot){this.previewFocus=slot?{x:slot.x,z:slot.z}:null;if(slot){this.focus.set(slot.x,0,slot.z);this.camera.position.set(slot.x,23,19+slot.z);this.camera.quaternion.copy(this.fixedCameraRotation);this.camera.updateMatrixWorld(true);this.needsCameraSnap=false}else this.needsCameraSnap=true}
  projectBuildSlot(slot,updateMatrix=true){if(updateMatrix)this.camera.updateMatrixWorld(true);const p=this.slotProject.set(slot.x,slot.y??.4,slot.z).project(this.camera);return {x:(p.x+1)*50,y:(1-p.y)*50,visible:Math.abs(p.x)<.94&&Math.abs(p.y)<.94&&p.z>=-1&&p.z<=1}}
  setZoom(v){this.zoom=Math.max(.7,Math.min(2.1,v));this.resize()}
 // Keep live plus recently used allies in a four-entry pool until battle teardown.
 requestHero(name){
  if(this.library.has(name)||this.heroPending.has(name)||this.heroFailed.has(name))return;
  const ticket={};this.heroPending.set(name,ticket);
  this.loader.loadAsync(assetURL(name)).then(asset=>{
   if(this.heroPending.get(name)!==ticket)return;
   let skin;asset.scene.traverse(o=>{if(o.isSkinnedMesh)skin=o});
   const clips=new Set(asset.animations.map(c=>c.name));
   if(!skin?.skeleton?.bones.length||!['Idle','Run','Idle_Gun','Run_Gun','HitReact','Death','Slash','Run_Slash'].every(c=>clips.has(c)))throw Error('missing hero rig or motion');
   // Store only render data. GLTFParser can retain the source binary and its unused views.
   this.library.set(name,{scene:asset.scene,animations:asset.animations});
   this.heroCache.add(name);
  }).catch(error=>{
   if(this.heroPending.get(name)!==ticket)return;
   this.heroFailed.add(name);console.warn('Hero fallback',name,error);
  }).finally(()=>{if(this.heroPending.get(name)===ticket)this.heroPending.delete(name)});
 }
 dropHero(name){
  for(const item of this.pool.get(name)||[]){
   item.mixer.stopAllAction();item.mixer.uncacheRoot(item.model);
   item.model.traverse(o=>o.skeleton?.dispose());
  }
  this.pool.delete(name);
  const resources=new Set();
  this.library.get(name)?.scene.traverse(o=>{
   if(o.geometry)resources.add(o.geometry);
   if(o.skeleton)resources.add(o.skeleton);
   for(const mat of [].concat(o.material||[])){
    resources.add(mat);
    for(const t of Object.values(mat))if(t?.isTexture)resources.add(t);
   }
  });
  resources.forEach(v=>v.dispose());
  this.library.delete(name);this.heroCache.delete(name);
 }
 clearHeroes(){
  this.heroPending.clear();this.heroFailed.clear();
  for(const name of this.heroCache)this.dropHero(name);
 }
 heroReport(){
  const info=this.renderer.info;
  const live=[];
  for(const item of this.live.values())if(item.signature){
   let bonesFinite=true;
   item.model.traverse(o=>{if(o.isBone&&!o.matrixWorld.elements.every(Number.isFinite))bonesFinite=false});
   live.push({id:item.signature,model:item.kind,clip:item.clip,visible:item.root.visible,position:item.root.position.toArray(),yaw:item.root.rotation.y,armor:item.armor,actionTime:item.action?.time,bonesFinite,scale:item.root.scale.x});
  }
  return {loaded:[...this.heroCache],pending:[...this.heroPending.keys()],failed:[...this.heroFailed],live,memory:{...info.memory},calls:info.render.calls};
 }
 acquire(s){
  let source=this.library.get(s.model);if(!source&&isFoeModel(s.model)){source=monsterAsset(s.model);this.library.set(s.model,source);}if(!source)throw Error('Unknown model '+s.model);
  const cache=this.pool.get(s.model)||[];let item=cache.pop();this.pool.set(s.model,cache);
  if(!item){
   const model=clone(source.scene),root=new THREE.Group();model.userData.generatedRig=!!source.generated;root.add(model);this.scene.add(root);
   const mixer=new THREE.AnimationMixer(model),clips=new Map(source.animations.map(c=>[c.name,c]));
   const objects=new Map();model.traverse(o=>{if(weapons.includes(o.name))objects.set(o.name,o)});
   const scale=s.model==='brute'?1.2:1;model.scale.multiplyScalar(scale);
   const armorModules=living(s.model)&&!signature(s.model)?buildArmor(model,this.armorCache,this.armorFits.get(s.model)):[];
   if(living(s.model)&&!signature(s.model)&&(objects.size!==weapons.length||armorModules.length!==12))throw Error(s.model+': equipment rig incomplete');
   item={root,model,mixer,clips,objects,armorModules,armor:null,kind:s.model,action:null,clip:null,life:null,weapon:null,acc:0};if(source.monster){item.monsterSkin=model.getObjectByName('MonsterSkin63');item.monsterBase=item.monsterSkin.material;item.monsterHit=source.hitMaterial;}
  }
  if(item.root.parent!==this.scene)this.scene.add(item.root);item.root.visible=true;item.onScreen=true;item.life=null;item.weapon=null;item.armor=null;item.clip=null;item.key=null;item.action=null;item.acc=0;item.event=null;item.kick=0;item.fade=null;item.model.position.z=0;item.mixer.stopAllAction();if(item.monsterSkin)item.monsterSkin.material=item.monsterBase;this.live.set(s.id,item);return item;
 }
 release(id,item){this.live.delete(id);item.root.visible=false;this.scene.remove(item.root);item.mixer.stopAllAction();const cache=this.pool.get(item.kind)||[];cache.push(item);this.pool.set(item.kind,cache)}
 clearEffects(){this.combatFX.clear();this.effectLife=0;this.effects.visible=false;this.fxTime=0;this.shake=0;this.flash.visible=false;this.impact.visible=false;this.warningRing.visible=false;this.slashTime=0;this.blastTime=0;this.slash.visible=false;this.blast.visible=false;for(const p of this.particles)p.t=0;this.sparks.geometry.setDrawRange(0,0)}
 clear(){this.facilityClock=0;for(const group of this.mapLayouts?.values()||[]){for(const site of group.userData.groundSlots?.values()||[]){site.shadow.visible=false;site.marks.visible=false;}for(const g of group.userData.facilities?.values()||[]){g.visible=false;g.scale.y=1;g.userData.buildAge=BUILD_SECONDS;}for(const t of group.userData.turrets||[]){t.built=false;t.buildAge=BUILD_SECONDS;t.stand.scale.y=1;t.pivot.scale.y=1;t.pivot.position.y=TOWER_HEIGHT;}}this.resetTurrets();for(const [id,item] of this.live)this.release(id,item);this.clearHeroes();this.focus.set(0,0,0);this.previewFocus=null;this.needsCameraSnap=true;this.clearEffects()}
 auditCharacters(){
  const report={total:0,passed:0,failures:[],models:[]};
  for(const model of NEW_MODELS){
   const base={id:'character-audit',model,x:0,z:0,yaw:0,life:1,event:0,weapon:'Rifle',armor:'none'};
   const item=this.acquire(base);
   try{
    let bones=0,vertices=0,skinned=0;item.model.traverse(o=>{if(o.isBone)bones++;if(o.isSkinnedMesh){skinned++;vertices+=o.geometry.getAttribute('position').count}});
    report.models.push({model,bones,vertices,skinned,clips:[...item.clips.keys()]});
    for(const state of ['idle','run','attack','hit','death']){
     const sample={...base,state,event:++report.total,life:report.total,moving:state==='run'};this.setMotion(item,sample);let ok=skinned===1&&bones>10&&!!item.action;
     for(let i=0;i<5;i++){item.mixer.update(i===0?0:(item.action?.getClip().duration||1)*.249);item.root.updateMatrixWorld(true);item.model.traverse(o=>{if(o.isBone&&!o.matrixWorld.elements.every(Number.isFinite))ok=false});}
     if(ok)report.passed++;else report.failures.push(model+'/'+state);
    }
   }finally{this.release(base.id,item)}
  }return report;
 }
 equipmentReport(){
  const item=this.live.get('hero');if(!item)return null;
  return {hero:item.kind,weapon:item.weapon,weaponCount:item.objects.size,visibleWeapons:[...item.objects].filter(([,o])=>o.visible).map(([name])=>name),armor:item.armor,slots:item.armorModules.filter(p=>p.mesh.visible).map(p=>p.bone),fit:item.armorModules.filter(p=>p.mesh.visible).map(p=>({bone:p.bone,samples:p.fit?.count||0,scale:p.mesh.scale.toArray(),offset:p.mesh.position.toArray()})),clip:item.clip};
 }
 auditEquipment(){
  const report={total:0,passed:0,failures:[],fitCoverage:[],samples:0};
  const saved=this.live.get('hero');
  if(saved)this.live.delete('hero');
  const pos=new THREE.Vector3(),box=new THREE.Box3();
  try{
   for(const model of ['survivor','hero-lis','hero-warden']){
    const base={id:'gear-audit',model,x:0,z:0,yaw:0,life:1,event:0};
    const item=this.acquire(base);
    report.fitCoverage.push({model,slots:item.armorModules.filter(p=>p.style==='light').map(p=>({bone:p.bone,samples:p.fit?.count||0}))});
    try{
     for(const weapon of weapons)for(const armor of ['none','light','heavy'])for(const state of ['idle','run','attack','hit','death']){
      const sample={...base,weapon,armor,state,event:++report.total,moving:state==='run',life:report.total};
      this.setMotion(item,sample);let ok=!!item.action&&item.clip===clipFor(sample,item.clips);
      const count=armor==='none'?0:6;
      if([...item.objects].filter(([,o])=>o.visible).length!==1||!item.objects.get(weapon)?.visible||item.armorModules.filter(p=>p.mesh.visible).length!==count)ok=false;
      for(let i=0;i<5;i++){
       report.samples++;item.mixer.update(i===0?0:(item.action?.getClip().duration||.48)*.249);item.root.updateMatrixWorld(true);
       for(const o of [item.objects.get(weapon),...item.armorModules.filter(p=>p.mesh.visible).map(p=>p.mesh)]){
        if(!o){ok=false;continue}
        o.getWorldPosition(pos);box.setFromObject(o);if(![pos.x,pos.y,pos.z,box.min.x,box.min.y,box.min.z,box.max.x,box.max.y,box.max.z].every(Number.isFinite)||box.isEmpty())ok=false;
       }
      }
      if(ok)report.passed++;else report.failures.push([model,weapon,armor,state].join('/'));
     }
    }finally{this.release(base.id,item)}
   }
  }finally{if(saved)this.live.set('hero',saved)}
  return report;
 }
 setMotion(item,s){
  const newLife=item.life!==s.life;const weapon=living(s.model)?(s.weapon||'Rifle'):null;
  if(item.weapon!==weapon||newLife){for(const [name,obj] of item.objects)obj.visible=name===weapon;item.weapon=weapon}
  const armor=living(s.model)?(s.armor||'none'):(s.variant==='boss'||s.variant==='tank')?'heavy':'none';
  const armorKey=s.armorParts?['helmet','vest','shoulder','shin'].map(k=>s.armorParts[k]||'none').join(':'):armor;
  if(item.armor!==armorKey||newLife){for(const part of item.armorModules)part.mesh.visible=part.style===(s.armorParts?s.armorParts[part.slot]:armor);item.armor=armorKey}
  const chosen=clipFor(s,item.clips);if(!chosen)return;
  if(newLife){item.mixer.stopAllAction();item.action=null;item.clip=null;item.key=null;item.life=s.life;item.acc=0;item.event=null;item.kick=0;item.fade=null}
  if(s.state==='attack'&&armed.has(weapon)&&item.event!==s.event)item.kick=.11;
  item.event=s.event;
  const key=motionKey(s,chosen);if(key===item.key)return;
  if(previousLoop(item,chosen,s)){item.key=key;return;}
  if(item.fade&&item.fade!==item.action){item.fade.stop();item.fade=null}
  const previous=item.action,next=item.mixer.clipAction(item.clips.get(chosen));
  if(previous===next)next.stop();
  next.reset();next.stopFading();next.enabled=true;next.setEffectiveTimeScale(isFoeModel(s.model)?(s.state==='attack'&&s.attackDuration&&chosen!=='Charge'?next.getClip().duration/Math.max(.22,s.attackDuration):s.state==='death'&&s.deathDuration?next.getClip().duration/s.deathDuration:1):s.signature?(s.state==='hit'?1.95:s.state==='attack'&&weapon==='Axe'?1.6:1):1);next.setEffectiveWeight(1);
  const one=oneShot(s,chosen);next.setLoop(one?THREE.LoopOnce:THREE.LoopRepeat,one?1:Infinity);next.clampWhenFinished=one;next.play();if(isFoeModel(s.model)&&s.state==='attack'&&s.attackElapsed>0&&one)next.time=Math.min(next.getClip().duration,s.attackElapsed*next.getEffectiveTimeScale());
  if(previous&&previous!==next){if(s.state==='death')previous.stop();else{previous.fadeOut(.10);next.fadeIn(.10);item.fade=previous}}
  item.action=next;item.clip=chosen;item.key=key;
 }
 // Adapter boundary: positions and presentation states are inputs; no damage, RNG or save calls.
 actorVisible(s){
   if(s.id==='hero'||this.inspectMode)return true;
   const p=this.cullPoint.set(s.x,1.5,s.z).applyMatrix4(this.camera.matrixWorldInverse),c=this.camera,pad=6;
   return p.x>=c.left-pad&&p.x<=c.right+pad&&p.y>=c.bottom-pad&&p.y<=c.top+pad;
  }
  sync(snapshot,dt){
  this.tick++;if(this.needsCameraSnap&&!this.inspectMode){const hero=snapshot.find(s=>s.id==='hero');if(hero){const follow=this.cameraMode==='follow'||this.mapMode==='chapter1';this.focus.set(follow?hero.x:0,0,follow?hero.z:0);this.camera.position.set(this.focus.x,23,19+this.focus.z);this.camera.quaternion.copy(this.fixedCameraRotation);this.needsCameraSnap=false}}this.camera.updateMatrixWorld(true);const wanted=this.wanted;wanted.clear();const stats=this.visibilityStats;stats.visible=stats.culled=stats.mixerUpdates=0;const h=snapshot.find(s=>s.id==='hero')||{x:0,z:0};this.heroPosition=h;const warning=snapshot.find(s=>s.variant==='boss'&&s.hp>0&&s.telegraph>0);this.warningRing.visible=!!warning;if(warning){this.warningRing.position.set(warning.x,.12,warning.z);this.warningRing.scale.setScalar((warning.warningRadius||3.3)/3.3)}
  for(let s of snapshot){
   if(signature(s.model)&&!this.library.has(s.model)){
    this.requestHero(s.model);
    // One snapshot, one actor. Replace the fallback atomically once loading succeeds.
    s={...s,model:s.signature===1001?'survivor':'hero-lis',armor:'none'};
   }
   wanted.add(s.id);let item=this.live.get(s.id);if(item&&item.kind!==s.model){this.release(s.id,item);item=null}if(!item)item=this.acquire(s);item.signature=s.signature;
   const variant=s.variant||'normal';const scale=s.monsterScale??(s.model==='boss-new'?1.85:s.model==='tank-new'?1.15:s.model==='runner-new'?.95:variant==='boss'?1.75:variant==='tank'?1.18:variant==='runner'?.88:1);// Presentation only: keep relative actor sizes, collision and combat state independent.
   const fade=isFoeModel(s.model)&&s.state==='death'?Math.max(.03,1-Math.max(0,(s.deathProgress||0)-.68)/.32):1;item.root.scale.setScalar(scale*(this.inspectMode?1:1.25*(s.displayScale||1))*fade);if(item.monsterSkin)item.monsterSkin.material=s.hitFlash&&s.state!=='death'?item.monsterHit:item.monsterBase;
   if(item.tint948!==s.tint){
    // Armor templates are shared. Tint only per-instance materials, restoring the defaults when pooled.
    if(!item.palette948){
     const palette=new Map();
     for(const part of item.armorModules)part.mesh.traverse(o=>{
      if(!o.isMesh||!o.material?.color)return;
      const src=o.material;if(!palette.has(src))palette.set(src,src.clone());o.material=palette.get(src)
     });
     item.palette948=palette
    }
    for(const [src,mat] of item.palette948){mat.color.copy(src.color);if(s.tint)mat.color.lerp(new THREE.Color(s.tint),.52)}
    item.tint948=s.tint
   }
   if(!isFoeModel(s.model)&&!NEW_MODELS.includes(s.model)&&item.armorModules.length===0&&(variant==='boss'||variant==='tank'))item.armorModules=buildArmor(item.model,this.armorCache,this.armorFits.get(s.model));item.root.position.set(s.x,s.ground??0,s.z);item.root.rotation.y=s.yaw||0;const visible=this.actorVisible(s),reentered=visible&&!item.onScreen;item.onScreen=visible;item.root.visible=visible;if(visible){stats.visible++;if(item.root.parent!==this.scene)this.scene.add(item.root)}else{stats.culled++;if(item.root.parent===this.scene)this.scene.remove(item.root)}this.setMotion(item,s);
   item.kick=Math.max(0,item.kick-dt);item.model.position.z=-({Pistol:.045,Rifle:.075,Shotgun:.15,SMG:.035}[item.weapon]||0)*(item.kick/.11);item.acc+=dt;const d=Math.hypot(s.x-h.x,s.z-h.z),rate=s.id==='hero'||s.state==='death'||s.state==='hit'||d<5?1:d<9?2:4;
   if((reentered||this.tick%(visible?rate:16)===0)&&item.acc>0){item.mixer.update(item.acc);item.acc=0;stats.mixerUpdates++;
    // Align visual casts to simulation time even at x2 speed or after culling.
    if(isFoeModel(s.model)&&s.state==='attack'&&Number.isFinite(s.attackElapsed)&&item.action){const c=item.action.getClip(),t=item.clip==='Charge'?s.attackElapsed%c.duration:Math.min(c.duration,s.attackElapsed*c.duration/Math.max(.22,s.attackDuration||c.duration));if(Math.abs(item.action.time-t)>.045){item.action.time=t;item.action.paused=t>=c.duration&&item.clip!=='Charge';item.mixer.update(0)}}}
  }
  for(const [id,item] of this.live)if(!wanted.has(id))this.release(id,item);
  if(this.heroCache.size>4){
   const used=new Set(Array.from(this.live.values(),item=>item.kind));
   for(const name of this.heroCache)if(!used.has(name))this.dropHero(name);
  }
 }
 muzzle(e){
  if(e.source==='tower'){const t=this.turrets?.[e.towerId];return t?t.muzzle.getWorldPosition(this.muzzlePoint):this.muzzlePoint.set(e.x,e.y||3.7,e.z);}
  const item=this.live.get(e.actorId||'hero'),obj=item?.objects.get(e.weapon),dx=e.tx-e.x,dz=e.tz-e.z,d=Math.hypot(dx,dz)||1;
  const out=this.muzzlePoint.set(e.x+dx/d*.55,1,e.z+dz/d*.55);
  if(!obj||!obj.visible)return out;
  obj.updateWorldMatrix(true,true);const b=this.muzzleBox.setFromObject(obj,true);
  if(b.isEmpty())return out;
  b.getCenter(this.muzzleCenter);const c=this.muzzleCenter;
  // Estimate barrel end from the actual animated weapon bounds in the firing direction.
  const reach=(Math.abs(dx/d)*(b.max.x-b.min.x)+Math.abs(dz/d)*(b.max.z-b.min.z))*.5;
  if(Number.isFinite(reach)&&reach<2)out.set(c.x+dx/d*reach,c.y,c.z+dz/d*reach);
  return out;
 }
 updateSkillFX(events,dt){
  if(!this.fxEnabled){this.slashTime=this.blastTime=0;this.slash.visible=this.blast.visible=this.sparks.visible=false;for(const p of this.particles)p.t=0;return}
  for(const e of events.slice(-32)){
   if(e.source==='boss'){this.blastTime=.55;this.blastRadius=e.radius||3.3;this.blast.position.set(e.x,.14,e.z);continue}
   // The animated weapon trail provides the melee arc.
   if(!e.gun)continue;
   for(let i=0;i<(e.killed?8:4);i++){const p=this.particles[this.particleCursor++%96],a=i*2.399963+this.tick*.13;p.x=e.tx;p.y=.7;p.z=e.tz;p.vx=Math.cos(a)*1.8;p.vz=Math.sin(a)*1.8;p.vy=1.2+(i%3)*.5;p.t=.26}
  }
  this.slashTime=Math.max(0,this.slashTime-dt);this.slash.visible=this.slashTime>0;this.slash.material.opacity=.13*this.slashTime/.25;
  this.blastTime=Math.max(0,this.blastTime-dt);this.blast.visible=this.blastTime>0;this.blast.scale.setScalar((.3+3*(1-this.blastTime/.55))*(this.blastRadius||3.3)/3.3);this.blast.material.opacity=.55*this.blastTime/.55;
  let count=0;for(const p of this.particles){if(p.t<=0)continue;p.t=Math.max(0,p.t-dt);if(!p.t)continue;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;p.vy-=6*dt;this.particlePositions.setXYZ(count++,p.x,p.y,p.z)}
  this.particlePositions.needsUpdate=true;this.sparks.geometry.setDrawRange(0,count);this.sparks.visible=count>0;
 }
 shots(events,dt){
  const presented=this.combatFX.update(events,dt,this.live.get('hero'),e=>this.muzzle(e),this.fxEnabled&&!this.inspectMode);events=presented||events;this.updateSkillFX(events,dt);const audible=events;
  if(this.fxEnabled&&events.some(e=>e.source==='boss'))this.shake=Math.max(this.shake,.16);
  events=events.filter(e=>e.source!=='boss');
  const guns=events.filter(e=>e.gun);
  if(guns.length){let i=0;for(const e of guns.slice(-128)){const m=this.muzzle(e);this.shotBuffer.array.set([m.x,m.y,m.z,e.tx,.9,e.tz],i);i+=6}this.shotBuffer.needsUpdate=true;this.effects.geometry.setDrawRange(0,i/3);this.effectLife=.09}
  if(events.length&&this.fxEnabled){const e=events[events.length-1],dx=e.tx-e.x,dz=e.tz-e.z,d=Math.hypot(dx,dz)||1;this.fxTime=.18;this.flash.position.copy(this.muzzle(e));this.flash.scale.setScalar(e.weapon==='Shotgun'?1.15:.65);this.flash.visible=false;this.impact.position.set(e.tx,.04,e.tz);this.impact.material.color.set(e.killed?0xffe1a0:0xff7951);this.impact.visible=false;this.shake=Math.max(this.shake,e.boss&&e.killed?.18:FX_PROFILES[e.weapon]?.shake||0);}
  this.effectLife=Math.max(0,this.effectLife-dt);this.effects.visible=this.fxEnabled&&this.effectLife>0;this.effects.material.opacity=.65*this.effectLife/.09;
  this.fxTime=Math.max(0,this.fxTime-dt);this.flash.visible=this.fxEnabled&&this.flash.visible&&this.fxTime>.10;this.flash.material.opacity=Math.min(.55,Math.max(0,(this.fxTime-.10)/.08*.55));this.impact.visible=this.fxEnabled&&this.fxTime>0;this.impact.scale.setScalar(1+(.18-this.fxTime)*8);this.impact.material.opacity=.55*this.fxTime/.18;
  this.cameraClock+=dt;this.shake=Math.max(0,this.shake-dt*.9);const h=this.heroPosition||{x:0,z:0},k=1-Math.exp(-dt*7);this.focus.x+=(((this.cameraMode==='follow'||this.mapMode==='chapter1')?h.x:0)-this.focus.x)*k;this.focus.z+=(((this.cameraMode==='follow'||this.mapMode==='chapter1')?h.z:0)-this.focus.z)*k;
  if(this.inspectMode){const h=this.heroPosition||{x:0,z:0},angle=this.inspectAngle||0;this.camera.position.set(h.x+Math.sin(angle)*5,3.0,h.z+Math.cos(angle)*5);this.camera.lookAt(h.x,.85,h.z);return []}
  if(this.previewFocus){this.focus.set(this.previewFocus.x,0,this.previewFocus.z);this.camera.position.set(this.focus.x,23,19+this.focus.z);this.camera.quaternion.copy(this.fixedCameraRotation);return audible}
   const jitter=this.cameraMode==='fixed'&&this.fxEnabled&&this.shakeEnabled&&dt>0?Math.min(.045,this.shake*.24)*Math.sin(this.cameraClock*42):0;this.camera.position.set(this.focus.x+jitter,23,19+this.focus.z);this.camera.quaternion.copy(this.fixedCameraRotation);return audible;
 }

 render(){
  const h=this.heroPosition;const marker=this.heroCoverMarker;
  marker.visible=false;
  if(h&&h.hp>0&&!this.inspectMode){
   const ray=this.camera.getWorldDirection(this.coverRay).multiplyScalar(-30);
   marker.visible=!clearShot(this.mapMode,h.x,1.45,h.z,h.x+ray.x,1.45+ray.y,h.z+ray.z);
   if(marker.visible)marker.position.set(h.x,.04,h.z);
  }
  this.renderer.render(this.scene,this.camera);return{calls:this.renderer.info.render.calls,triangles:this.renderer.info.render.triangles,actors:this.live.size,...this.visibilityStats,pooled:[...this.pool.values()].reduce((a,b)=>a+b.length,0)};
 }
 dispose(){this.observer.disconnect();for(const [id,item] of this.live)if(signature(item.kind))this.release(id,item);this.clearHeroes();for(const item of [...this.live.values(),...[...this.pool.values()].flat()]){item.mixer.stopAllAction();item.mixer.uncacheRoot(item.model)}const disposed=new Set();const disposeNode=o=>{for(const v of [o.geometry,...(Array.isArray(o.material)?o.material:[o.material])])if(v&&!disposed.has(v)){disposed.add(v);if(v.isMaterial)for(const t of Object.values(v))if(t?.isTexture&&!disposed.has(t)){disposed.add(t);t.dispose()}v.dispose?.()}};this.scene.traverse(disposeNode);for(const item of [...this.live.values(),...[...this.pool.values()].flat()]){if(item.root.parent!==this.scene)item.root.traverse(disposeNode);item.model.traverse(o=>{if(o.isSkinnedMesh)o.skeleton.dispose?.()})}for(const group of this.mapLayouts?.values()||[])group.traverse(disposeNode);for(const a of this.library.values())if(a.monster){a.scene.traverse(disposeNode);a.hitMaterial.dispose();}this.renderer.dispose();this.renderer.domElement.remove()}
}
