// Production facility presentation: the live building's collision footprint is authoritative.
// The same remaster parts drive both canvas fallback and WebGL geometry.
import {facilityParts,facilityJoints,towerStandParts,turretHeadParts,turretDetailParts,gableFaces,jointPose,constructionPose,productionFacilityParts,productionTurretParts,productionTurretHeight,visualLevel,turretPose,barrelPoint} from './facility-models.mjs';
export const supportedFacility=k=>Number.isInteger(k)&&k>=0&&k<=8;
const tower=k=>k>=2&&k<=4;
const angleOf=a=>Number.isFinite(a)?Math.PI/2+a:0;
const transform=(p,a,dx=0,dy=0,dz=0)=>[p[0]*Math.cos(a)+p[2]*Math.sin(a)+dx,p[1]+dy,-p[0]*Math.sin(a)+p[2]*Math.cos(a)+dz];
function partFaces(p){
 if(p.shape==='gable')return gableFaces(p).map(f=>({points:f.points,shade:f.shade,color:p.color}));
 const {x,y,z,w,h,d,color}=p;
 if(p.cylinder){const a=[],b=[];for(let i=0;i<10;i++){const q=i*Math.PI/5;a.push([x+Math.cos(q)*p.nearRadius,y+Math.sin(q)*p.nearRadius,z-d/2]);b.push([x+Math.cos(q)*p.farRadius,y+Math.sin(q)*p.farRadius,z+d/2])}return [...a.map((v,i)=>({points:[v,a[(i+1)%10],b[(i+1)%10],b[i]],shade:.77+.19*Math.sin(i*Math.PI/5),color})),{points:b,shade:.8,color},{points:a.slice().reverse(),shade:.7,color}]}
 const l=x-w/2,r=x+w/2,u=y-h/2,v=y+h/2,f=z-d/2,b=z+d/2;
 return [
 {points:[[l,u,f],[l,u,b],[l,v,b],[l,v,f]],shade:.73},
 {points:[[r,u,b],[r,u,f],[r,v,f],[r,v,b]],shade:.80},
 {points:[[l,u,b],[r,u,b],[r,v,b],[l,v,b]],shade:.88},
 {points:[[r,u,f],[l,u,f],[l,v,f],[r,v,f]],shade:.68},
 {points:[[l,v,b],[r,v,b],[r,v,f],[l,v,f]],shade:1},
 {points:[[l,u,f],[r,u,f],[r,u,b],[l,u,b]],shade:.6}
 ].map(a=>({...a,color}));
}
const cache=new Map();
function model(k,level=1){const lv=visualLevel(level),key=k+':'+lv;if(cache.has(key))return cache.get(key);const parts=productionFacilityParts(k,lv),body=parts.flatMap(partFaces),gun=tower(k)?productionTurretParts(k,lv):null,joints=gun?[{name:'turret',x:0,y:productionTurretHeight(k),z:0,faces:gun.head.flatMap(partFaces)},{name:'barrel',x:0,y:productionTurretHeight(k),z:0,faces:gun.barrel.flatMap(partFaces)}]:facilityJoints(k).map(j=>({...j,faces:j.parts.flatMap(partFaces)}));
 const pts=body.flatMap(f=>f.points),maxX=Math.max(...pts.map(p=>Math.abs(p[0]))),maxZ=Math.max(...pts.map(p=>Math.abs(p[2]))),maxY=Math.max(...pts.map(p=>p[1]),...joints.flatMap(j=>j.faces.flatMap(f=>f.points.map(p=>(j.name==='barrel'?barrelPoint(p,turretPose(k))[1]:p[1])+j.y))));
 const v={body,joints,maxX,maxZ,maxY};cache.set(key,v);return v}
export function facilityScale(k,rx,ry,unit=5,level=1){const m=model(k,level),sx=rx/unit/m.maxX,sz=ry/unit/m.maxZ;return {sx,sz,sy:Math.min(sx,sz),height:m.maxY*Math.min(k===5?sx/Math.max(1,Math.ceil(rx/unit/3.65)):sx,sz)}}
export function facilityFaces(k,rx,ry,unit,angle,time,age,active,level=1,shotAge=Infinity){const m=model(k,level),s=facilityScale(k,rx,ry,unit,level),grow=constructionPose(age).scaleY,pose=turretPose(k,shotAge);
 const faces=[...m.body];for(const j of m.joints){const gun=j.name==='turret'||j.name==='barrel',q=gun?{rotationY:angleOf(angle)}:jointPose(j.name,time,active);for(const f of j.faces){faces.push({...f,points:f.points.map(p=>{let a=j.name==='barrel'?barrelPoint(p,pose):p;if(q.rotationX){const c=Math.cos(q.rotationX),sn=Math.sin(q.rotationX);a=[p[0],p[1]*c-p[2]*sn,p[1]*sn+p[2]*c]}return transform(a,q.rotationY||0,j.x,j.y+(q.y||0),j.z)})})}}
 const facing=tower(k)?1:-1;if(k===5){const count=Math.max(1,Math.ceil(rx/unit/3.65)),sx=s.sx/count,sy=Math.min(sx,s.sz);return Array.from({length:count},(_,i)=>faces.map(f=>({...f,points:f.points.map(([x,y,z])=>[facing*x*sx+(i-(count-1)/2)*2*rx/unit/count,y*sy*grow,facing*z*s.sz])}))).flat();}return faces.map(f=>({...f,points:f.points.map(([x,y,z])=>[facing*x*s.sx,y*s.sy*grow,facing*z*s.sz])}));}
// The actual production card is rendered from exactly the same posed faces as the field.
const iconCache=new Map();
export function liveFacilityPreviewSVG(k,level=1){const key=k+':'+visualLevel(level);if(iconCache.has(key))return iconCache.get(key);const rows=facilityFaces(k,5,5,5,Math.PI/6,0,.55,false,level),project=([x,y,z])=>[x*.9+z*.48,x*.27-z*.51-y],depth=p=>p[2]*.7-p[0]*.38-p[1]*.55;
 rows.sort((a,b)=>b.points.reduce((s,p)=>s+depth(p),0)/b.points.length-a.points.reduce((s,p)=>s+depth(p),0)/a.points.length);
 const pts=rows.flatMap(f=>f.points.map(project)),xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]),loX=Math.min(...xs)-.12,loY=Math.min(...ys)-.12,w=Math.max(...xs)-loX+.12,h=Math.max(...ys)-loY+.12;
 const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="'+[loX,loY,w,h].map(x=>x.toFixed(3)).join(' ')+'" aria-hidden="true">'+rows.map(f=>'<polygon fill="'+shade(f.color,Math.min(1.12,f.shade*1.10))+'" stroke="#303b35" stroke-width=".008" stroke-linejoin="round" points="'+f.points.map(p=>project(p).map(v=>v.toFixed(3)).join(',')).join(' ')+'"/>').join('')+'</svg>';iconCache.set(key,svg);return svg;}
export function muzzlePoint(k,box,unit,angle,level=1,shotAge=Infinity){if(!tower(k))return null;const {barrel}=productionTurretParts(k,level),tip=Math.max(...barrel.map(p=>p.z+p.d/2)),pose=turretPose(k,shotAge),v=transform(barrelPoint([0,.05,tip],pose),angleOf(angle),0,productionTurretHeight(k),0),s=facilityScale(k,box.rx,box.ry,unit,level);return {x:v[0]*s.sx*unit,y:-v[2]*s.sz*unit,z:v[1]*s.sy*unit,flash:pose.flash}}
function shade(c,f){return '#'+[16,8,0].map(n=>Math.max(0,Math.min(255,Math.round(((c>>n)&255)*f))).toString(16).padStart(2,'0')).join('')}
export function paintFacility(ctx,view,b,k,box,unit,angle,time,age,active,night,level=1,shotAge=Infinity){const rows=facilityFaces(k,box.rx,box.ry,unit,angle,time,age,active,level,shotAge);
 // Camera is 50 degrees above the terrain, on the negative Z side.
 const pitch=50*Math.PI/180,depth=p=>p[2]*Math.cos(pitch)-p[1]*Math.sin(pitch);
 rows.sort((a,b)=>b.points.reduce((s,p)=>s+depth(p),0)/b.points.length-a.points.reduce((s,p)=>s+depth(p),0)/a.points.length);
 ctx.save();try{ctx.lineJoin='round';ctx.lineWidth=.5;ctx.strokeStyle='#26332f88';for(const f of rows){const a=box.angle||0,c=Math.cos(a),sn=Math.sin(a);const pts=f.points.map(([x,y,z])=>view({x:b.x+(x*c+z*sn)*unit,y:b.y+(x*sn-z*c)*unit},y*unit));ctx.beginPath();pts.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.closePath();ctx.fillStyle=shade(f.color,f.shade*(night?.78:1));ctx.fill();ctx.stroke()}}finally{ctx.restore()}}
// WebGL uses the same geometry as fallback. One mesh per building, no independent simulation.
export class FacilityLayer{
 constructor(THREE,scene){this.T=THREE;this.scene=scene;this.nodes=new Map();this.geo=new Map();this.material=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.92,side:THREE.DoubleSide});}
 sync(rows,unit,time){const T=this.T,seen=new Set();for(const row of rows){const {id,k,box,p,angle,age,active,level=1,shotAge=Infinity}=row;seen.add(id);let node=this.nodes.get(id);if(!node){node=new T.Mesh(new T.BufferGeometry(),this.material);node.frustumCulled=false;this.nodes.set(id,node);this.scene.add(node)}
 // A quantized presentation clock avoids rebuilding static geometry every frame.
 const tick=age<.55?Math.floor(age*20):12,rot=Number.isFinite(angle)?Math.round(angle*24):null,anim=active&&k===0?Math.floor(time*12):active&&[6,7,8].includes(k)?Math.floor(time*6):active&&k===1?Math.floor(time*4):0;
 const shotTick=shotAge<.25?Math.floor(shotAge*40):10;const key=[k,level,box.rx,box.ry,tick,rot,anim,active,shotTick].join(':');if(node.userData.key!==key){const pos=[],colors=[];for(const f of facilityFaces(k,box.rx,box.ry,unit,rot===null?undefined:rot/24,time,age,active,level,shotAge)){const c=new T.Color(f.color).multiplyScalar(f.shade);for(let i=1;i<f.points.length-1;i++)for(const v of [f.points[0],f.points[i],f.points[i+1]]){pos.push(...v);colors.push(c.r,c.g,c.b)}}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals();node.geometry.dispose();node.geometry=g;node.userData.key=key;}node.position.set(p.x,0,p.z);if(node.rotation)node.rotation.y=box.angle||0;node.visible=true;}
 for(const [id,node] of this.nodes)if(!seen.has(id)){this.scene.remove(node);node.geometry.dispose();this.nodes.delete(id)}}
 clear(){for(const node of this.nodes.values()){this.scene.remove(node);node.geometry.dispose()}this.nodes.clear()}
 dispose(){this.clear();this.material.dispose()}
}
