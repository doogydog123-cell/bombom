// Original low-poly models. One skinned mesh per enemy; no extracted mesh, texture or motion data.
import * as THREE from 'three';
import {FOE_FAMILIES} from './monster-appearance-09963.mjs';
const V=(x,y,z)=>new THREE.Vector3(x,y,z), PI=Math.PI;
export function monsterAsset(id){
 const cfg=FOE_FAMILIES[id];if(!cfg)throw Error('Unknown monster family '+id);
 const {archetype:a,palette,detail}=cfg,scene=new THREE.Group(),bones=[],parts=[];
 const floating=['bat','orb','specter'].includes(a),humanoid=['walker','shooter','brute','spiked','shell'].includes(a),wide=['brute','spiked'].includes(a),multileg=['spider','beast'].includes(a);
 const bone=(name,parent,x,y,z)=>{const b=new THREE.Bone();b.name=name;b.position.set(x,y,z);(parent||scene).add(b);bones.push(b);return b};
 const rootY=humanoid?.58:multileg?.39:a==='vehicle'?.22:a==='bird'?.40:.66;
 const root=bone('Hips',null,0,rootY,0),body=bone('Torso',root,0,humanoid?.20:0,0),head=bone('Head',body,0,humanoid?.33:.13,humanoid?0:.18);
 function piece(j,g,c,x,y,z,sx=1,sy=1,sz=1,rx=0,ry=0,rz=0){parts.push({j,g,c,x,y,z,sx,sy,sz,rx,ry,rz})}
 const box=(j,c,x,y,z,w,h,d,rx=0,ry=0,rz=0)=>piece(j,new THREE.BoxGeometry(w,h,d),c,x,y,z,1,1,1,rx,ry,rz);
 const orb=(j,c,x,y,z,r,sx=1,sy=1,sz=1)=>piece(j,new THREE.IcosahedronGeometry(r,0),c,x,y,z,sx,sy,sz);
 const tube=(j,c,x,y,z,top,bottom,h,rx=0,rz=0)=>piece(j,new THREE.CylinderGeometry(top,bottom,h,6),c,x,y,z,1,1,1,rx,0,rz);
 const cone=(j,c,x,y,z,r,h,rx=0,rz=0)=>piece(j,new THREE.ConeGeometry(r,h,5),c,x,y,z,1,1,1,rx,0,rz);
 function eyes(j,y,z,x=.085){for(const s of [-1,1]){box(j,3,s*x,y,z,.080,.056,.040);box(j,2,s*x,y,z+.022,.045,.027,.015);}}
 function spikes(j,z,y,x=.24){for(const s of [-1,1])cone(j,2,s*x,y,z,.08,.24,0,-s*.35);}
 function limb(name,j,x,y,z,len,thick,side=0){const upper=bone(name,j,x,y,z);tube(upper,0,0,-len*.25,0,thick,thick*.82,len*.55);const lower=bone(name+'Lower',upper,0,-len*.50,0);tube(lower,1,0,-len*.25,0,thick*.85,thick*.55,len*.53);return [upper,lower];}
 const arms=[],legs=[],wings=[];
 if(humanoid){
  const w=wide?1.37:a==='shell'?1.05:a==='shooter'?.78:.88;
  orb(root,3,0,0,0,.22,w,.72,.82);orb(body,0,0,.055,0,.31,w,.87,.70);
  box(body,3,0,-.085,.10,.35*w,.075,.12);box(body,2,0,-.08,.183,.09,.075,.025);
  orb(head,1,0,.12,.02,.205,a==='shell'?1.26:1.0,a==='shell'?1.16:1,.88);
  orb(head,1,0,.035,.11,.13,1,.55,.85);eyes(head,.14,.178);
  if(detail==='helmet'||wide){orb(head,0,0,.237,-.015,.19,1.12,.47,.99);box(head,2,0,.198,.164,.26,.035,.075)}
  if(detail==='crown'||detail==='horns'||a==='spiked'){spikes(head,0,.27,.155);cone(head,2,0,.30,-.02,.07,.25)}
  if(a==='shell'){orb(body,0,0,.09,-.20,.40,1.02,1.15,.80);for(const s of [-1,1])box(body,2,s*.21,.11,-.39,.055,.32,.045,0,0,s*.30);orb(head,0,0,.12,-.10,.24,1.12,1.06,.65);}
  if(detail==='backpack'||detail==='canister'){box(body,3,0,.095,-.24,.31,.35,.20);for(const s of [-1,1])tube(body,2,s*.15,.085,-.28,.072,.072,.28)}
  if(detail==='vest'||wide){box(body,1,0,.09,.19,.37*w,.18,.075);box(body,3,0,.1,.245,.06,.18,.03);}
  if(detail==='belly')orb(body,1,0,-.055,.17,.24,1.0,.80,.56);
  if(detail==='spikes')for(let i=0;i<3;i++)cone(body,2,0,.18-i*.12,-.25,.06,.17,-.9);
  for(const [side,s] of [['L',-1],['R',1]]){
   const [upper,lower]=limb('Arm'+side,body,s*.26*w,.17,0,wide?.49:.42,wide?.115:.078);arms.push(upper);orb(upper,0,0,.01,0,wide?.15:.105);orb(lower,1,0,-.24,0,wide?.115:.077);
   if(wide){orb(lower,3,0,-.12,.04,.13,1.10,1.26,.9);if(detail==='gauntlets'||a==='spiked')spikes(upper,0,.10,.08)}
   const [thigh,shin]=limb('Leg'+side,root,s*.13*w,-.06,0,.44,wide?.105:.085);legs.push(thigh);orb(shin,3,0,-.22,.06,.13,.80,.49,1.23);
  }
  const hand=arms[1].children.find(o=>o.isBone);
  if(a==='shooter'||detail==='cannon'){
   const L=detail==='pistol'?.30:detail==='cannon'?.65:.48;
   box(hand,3,0,-.25,.04,.14,L,.15);box(hand,1,0,-.25-L*.16,.04,.095,L*.70,.11);tube(hand,3,0,-.25-L*.53,.04,.044,.044,L*.35);box(hand,2,0,-.24,.13,.085,.12,.035);
   if(detail==='bow'){for(const s of [-1,1])box(hand,2,s*.12,-.30,.07,.26,.045,.05,0,0,s*.65);box(hand,1,0,-.20,.08,.40,.018,.018)}
  }
  if(detail==='hammer'||detail==='blade'){
   tube(hand,3,0,-.46,0,.046,.052,.73);
   if(detail==='hammer'){box(hand,1,0,-.78,0,.39,.25,.25);box(hand,2,0,-.79,.14,.34,.19,.045)}
   else {box(hand,1,0,-.66,0,.18,.56,.07);for(let j=0;j<5;j++)cone(hand,2,.11,-.46-j*.095,0,.045,.12,0,-PI/2);}
  }
 }else if(a==='bat'){
  orb(body,0,0,0,0,.25,.80,1.0,.75);orb(head,1,0,.09,.04,.22,1,.87,.85);eyes(head,.12,.203);spikes(head,0,.27,.13);
  for(const [side,s] of [['L',-1],['R',1]]){const w=bone('Wing'+side,body,s*.16,.07,0);wings.push(w);piece(w,new THREE.ConeGeometry(.24,.62,3),0,s*.25,.01,-.09,1,.8,.45,0,0,-s*PI/2);piece(w,new THREE.ConeGeometry(.20,.43,3),3,s*.48,-.07,-.08,1,.7,.48,0,0,s*.7);tube(w,2,s*.23,.03,.025,.027,.035,.53,0,-s*PI/2);}
  cone(body,3,0,-.28,-.015,.085,.31,PI); 
 }else if(a==='bird'){
  orb(body,0,0,.045,0,.27,.91,.98,1.17);orb(body,1,0,0,.18,.18,.88,.82,.60);orb(head,1,0,.20,.02,.16,1,.94,.9);eyes(head,.22,.149,.07);cone(head,2,0,.16,.195,.066,.16,PI/2);for(let j=0;j<3;j++)cone(head,2,0,.34-j*.035,-.08+j*.07,.05,.13);
  for(const [side,s] of [['L',-1],['R',1]]){const w=bone('Wing'+side,body,s*.21,.05,0);wings.push(w);orb(w,0,s*.05,0,-.04,.16,.5,.87,1.2);const l=bone('Leg'+side,root,s*.10,-.17,0);legs.push(l);tube(l,2,0,-.07,0,.028,.025,.18);box(l,2,0,-.17,.045,.11,.045,.16)}
  cone(body,3,0,.06,-.36,.13,.29,-PI/2);
 }else if(a==='orb'||a==='specter'){
  orb(body,0,0,.04,0,.37,1.15,1.0,.95);orb(body,1,0,.09,.12,.29,1.05,.96,.72);orb(head,3,0,.015,.23,.17,1.05,.66,.36);eyes(head,.035,.29,.08);
  if(a==='orb'){for(let j=0;j<6;j++){const t=j*PI/3;orb(body,j%2?2:0,Math.cos(t)*.34,.05+Math.sin(t*2)*.11,Math.sin(t)*.29,.12,.91,1.18,1);}}
  else{for(const s of [-1,1]){const w=bone('Wing'+(s<0?'L':'R'),body,s*.30,.04,0);wings.push(w);cone(w,2,s*.09,-.09,0,.09,.43,0,s*.25);}cone(body,3,0,-.38,0,.22,.52,PI);}
 }else if(multileg){
  const sp=a==='spider';orb(body,0,0,.12,-.06,.36,1.18,sp?1.13:1.0,1.30);orb(head,1,0,.10,.14,.25,1.12,.91,.95);eyes(head,.14,.338,.09);orb(body,2,0,.28,-.16,.23,.75,.35,.86);
  for(let i=0;i<(sp?4:2);i++)for(const s of [-1,1]){const side=(s<0?'L':'R')+i,l=bone('Leg'+side,root,s*.24,.03,(i-(sp?1.5:.5))*(sp?.18:.42));legs.push(l);if(sp){const u=bone('Knee'+side,l,s*.23,.04,0);tube(l,0,s*.12,.025,0,.068,.075,.29,0,-s*PI/2);tube(u,3,s*.09,-.11,.015,.052,.067,.30,0,s*.75);orb(u,3,s*.17,-.21,.025,.06);}else {tube(l,0,0,-.14,0,.12,.09,.32);orb(l,3,0,-.29,.05,.13,1,.65,1.2);}}
  if(detail==='crown'){spikes(head,.05,.31,.19);cone(head,2,0,.33,.08,.09,.29);}else for(let j=0;j<3;j++)cone(body,2,0,.39-j*.035,-.27+j*.20,.065,.23);
  for(const s of [-1,1])cone(head,1,s*.16,-.035,.29,.055,.19,PI/2);
 }else if(a==='vehicle'){
  box(root,3,0,.04,0,.89,.24,.92);for(const s of [-1,1]){box(root,3,s*.37,-.08,0,.22,.23,1.04);for(let i=0;i<4;i++)tube(root,1,s*.478,-.07,-.35+i*.23,.075,.075,.045,0,PI/2);for(let i=0;i<5;i++)box(root,0,s*.37,.053,-.42+i*.20,.23,.045,.12);}
  box(body,0,0,.15,0,.66,.34,.78);box(body,2,0,.19,.40,.47,.12,.035);box(head,0,0,.19,-.20,.48,.27,.43);eyes(head,.20,.035,.14);
  const turret=bone('ArmR',head,0,.15,.10);arms.push(turret);
  for(const s of [-1,1]){box(turret,3,s*.14,0,.18,.18,.17,.53);box(turret,1,s*.14,0,.47,.12,.12,.16);if(detail==='rockets')for(let i=0;i<2;i++)tube(head,2,s*.24,.29+i*.10,.06,.047,.047,.42,PI/2);}
 }else throw Error(a);
 // All parts share one color material and one weighted mesh. No additional per-actor geometry.
 scene.updateMatrixWorld(true);const pos=[],norm=[],col=[],si=[],sw=[];const v=new THREE.Vector3(),n=new THREE.Vector3(),q=new THREE.Quaternion(),e=new THREE.Euler(),m=new THREE.Matrix4(),nm=new THREE.Matrix3(),c=new THREE.Color();
 for(const p of parts){const g=p.g.index?p.g.toNonIndexed():p.g,pa=g.attributes.position,na=g.attributes.normal;m.compose(V(p.x,p.y,p.z),q.setFromEuler(e.set(p.rx,p.ry,p.rz)),V(p.sx,p.sy,p.sz));m.premultiply(p.j.matrixWorld);nm.getNormalMatrix(m);c.setHex(palette[p.c]);const k=bones.indexOf(p.j);for(let i=0;i<pa.count;i++){v.fromBufferAttribute(pa,i).applyMatrix4(m);n.fromBufferAttribute(na,i).applyMatrix3(nm).normalize();pos.push(v.x,v.y,v.z);norm.push(n.x,n.y,n.z);const l=.87+.13*Math.max(0,n.y);col.push(c.r*l,c.g*l,c.b*l);si.push(k,0,0,0);sw.push(1,0,0,0);}if(g!==p.g)g.dispose();p.g.dispose();}
 const geo=new THREE.BufferGeometry();for(const [k,arr,len] of [['position',pos,3],['normal',norm,3],['color',col,3],['skinWeight',sw,4]])geo.setAttribute(k,new THREE.Float32BufferAttribute(arr,len));geo.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(si,4));
 const material=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.82}),mesh=new THREE.SkinnedMesh(geo,material);mesh.name='MonsterSkin63';scene.add(mesh);scene.updateMatrixWorld(true);mesh.bind(new THREE.Skeleton(bones));mesh.frustumCulled=false;geo.computeBoundingBox();
 const hitMaterial=material.clone();hitMaterial.emissive.setHex(0xe8a28a);hitMaterial.emissiveIntensity=.62;
 // Generate compact keyframes and ground compensation using the actual skin. Airborne models keep a small visual hover; death lands.
 const clips=[],side=n=>/(?:Arm|Leg|Wing|Knee)L/.test(n)?1:-1,wave=i=>Math.sin(i*PI/2);
 const isLeg=n=>n.startsWith('Leg'),isArm=n=>n.startsWith('Arm'),isWing=n=>n.startsWith('Wing');
 function pose(name,n,i){const f=wave(i),sg=side(n),j=Number(n.match(/\d+/)?.[0]||0),ph=f*(j%2?-sg:sg);
  if(name==='Idle')return isWing(n)?[0,0,sg*f*.22]:n==='Torso'?[f*.045,0,0]:null;
  if(name==='Run'||name==='Charge'){
   if(isLeg(n))return [ph*(multileg?.38:.72),0,multileg?ph*.15:0];if(isArm(n))return [a==='vehicle'?0:-ph*.62,0,-sg*.10];if(isWing(n))return [0,0,sg*f*.66];if(n==='Torso')return [name==='Charge'?.32:.10,0,f*.07];return null;}
  if(name==='Death'){if(n==='Hips')return [a==='vehicle'?0:-(PI/2)*i/4,0,a==='vehicle'?.25*i/4:0];if(isWing(n)||isArm(n))return [0,0,sg*.45*i/4];return null;}
  if(name==='HitReact'){if(n==='Torso')return [-[0,.26,.12,.03,0][i],0,0];if(isWing(n))return [0,0,sg*[0,.30,.12,0,0][i]];return null;}
  if(name==='Shoot'){if(isArm(n))return [a==='vehicle'?-[0,.12,.22,.10,0][i]:n.endsWith('Lower')?-.22:-[1.0,1.3,1.05,1.18,1.0][i],0,0];if(n==='Torso')return [-[0,.06,.16,.04,0][i],0,0];return null;}
  if(name==='Cast'){if(isArm(n))return [-[.3,1.50,1.95,1.1,.3][i],0,-sg*.35];if(isWing(n))return [0,0,sg*[0,.42,.75,.25,0][i]];if(n==='Torso')return [[0,-.2,.18,.1,0][i],0,0];return null;}
  if(name==='Punch'){if(isArm(n))return [-[.22,1.72,1.30,.62,.22][i],0,-sg*.18];if(isWing(n))return [0,0,sg*[0,.7,-.25,.2,0][i]];if(n==='Torso'||n==='Head')return [[0,-.18,.31,.08,0][i],0,0];return null;}
 }
 const lowest=()=>{let y=Infinity;scene.updateMatrixWorld(true);for(let j=0;j<geo.attributes.position.count;j++)y=Math.min(y,mesh.getVertexPosition(j,v).y);return y};
 for(const [name,dur] of [['Idle',1.5],['Run',.72],['Punch',.72],['Shoot',.72],['Cast',1.25],['Charge',.65],['HitReact',.30],['Death',1.05]]){
  const times=[0,dur*.25,dur*.5,dur*.75,dur],tracks=[];
  for(const b of bones){const values=[];for(let i=0;i<5;i++){q.setFromEuler(e.set(...(pose(name,b.name,i)||[0,0,0])));values.push(...q.toArray());}tracks.push(new THREE.QuaternionKeyframeTrack(b.name+'.quaternion',times,values));}
  const inter=tracks.map(t=>t.createInterpolant()),rt=[],rv=[];
  for(let i=0;i<=12;i++){const t=dur*i/12;root.position.y=rootY;for(let j=0;j<bones.length;j++)bones[j].quaternion.fromArray(inter[j].evaluate(t));const hover=floating?(name==='Death'?.28*(1-i/12):.28+Math.sin(i*PI/6)*.045):0;rt.push(t);rv.push(0,rootY-lowest()+.012+hover,0);}
  root.position.y=rootY;for(const b of bones)b.quaternion.identity();scene.updateMatrixWorld(true);tracks.push(new THREE.VectorKeyframeTrack('Hips.position',rt,rv));clips.push(new THREE.AnimationClip(name,dur,tracks));
 }
 const height=geo.boundingBox.max.y-geo.boundingBox.min.y+(floating?.28:0);
 return {scene,animations:clips,generated:true,monster:true,hitMaterial,height,archetype:a};
}
