// Original procedural low-poly character meshes; rigid weighted skeletal skinning.
import * as THREE from 'three';
export const NEW_MODELS=['hero-warden','runner-new','tank-new','boss-new'];
export function characterAsset(id){
 const hero=id==='hero-warden',runner=id==='runner-new',tank=id==='tank-new',boss=id==='boss-new';
 const scene=new THREE.Group(),bones=[],parts=[];
 const bone=(name,parent,x,y,z)=>{const b=new THREE.Bone();b.name=name;b.position.set(x,y,z);(parent||scene).add(b);bones.push(b);return b};
 const hip=bone('Hips',null,0,.60,0),torso=bone('Torso',hip,0,.22,0),head=bone('Head',torso,0,.35,0);
 const arms=[],legs=[];
 for(const [side,sign] of [['L',-1],['R',1]]){
  const arm=bone('UpperArm'+side,torso,sign*.27,.22,0),fore=bone('LowerArm'+side,arm,0,-.23,0),hand=bone('Hand'+side,fore,0,-.22,0);
  arms.push([arm,fore,hand]);const thigh=bone('UpperLeg'+side,hip,sign*.13,-.04,0),shin=bone('LowerLeg'+side,thigh,0,-.25,0);legs.push([thigh,shin]);
 }
 const palette=hero?[0x314b58,0xc9a27c,0xd4a24e,0x202e36]:runner?[0x665b3c,0x91ac73,0x8b482f,0x343c29]:tank?[0x525b61,0x8a9771,0xb18a48,0x292e30]:[0x3e343d,0x82757c,0xc15b3d,0x29232b];
 const shape=(joint,g,c,x,y,z,sx=1,sy=1,sz=1)=>{parts.push({joint,g,c,x,y,z,sx,sy,sz})};
 const box=(j,c,x,y,z,w,h,d)=>shape(j,new THREE.BoxGeometry(w,h,d),c,x,y,z);
 const orb=(j,c,x,y,z,r,sx=1,sy=1,sz=1)=>shape(j,new THREE.IcosahedronGeometry(r,1),c,x,y,z,sx,sy,sz);
 const width=runner?.75:tank?1.25:boss?1.45:1;
 box(hip,3,0,0,0,.36*width,.23,.28);
 box(torso,0,0,.08,0,.46*width,.36,.30*width);
 box(torso,2,0,.12,.17*width,.32*width,.22,.075);
 orb(head,1,0,.13,0,.19,1,.96,.9);
 box(head,3,0,.14,.16,.26,.045,.06);
 if(hero){box(head,0,0,.24,0,.32,.12,.30);box(head,2,0,.20,.17,.29,.045,.10);box(torso,3,0,-.05,-.19,.30,.25,.12)}
 if(runner){orb(head,2,0,.27,-.04,.11,.65,1.6,.75);box(torso,3,0,.18,-.18,.16,.27,.10)}
 if(tank||boss){box(torso,3,0,.12,-.20,.47*width,.30,.15);for(const x of [-.22,.22])box(torso,2,x*width,.23,.12,.11,.30,.10)}
 if(boss){for(const x of [-.15,.15])shape(head,new THREE.ConeGeometry(.075,.28,5),2,x,.30,0);box(head,3,0,.05,.15,.25,.11,.10)}
 for(let i=0;i<2;i++){
  const [arm,fore,hand]=arms[i],sign=i?1:-1;
  orb(arm,0,0,-.03,0,.14*width,1,.85,1);
  box(arm,0,0,-.13,0,.15*width,.23,.16*width);
  box(fore,hero?0:1,0,-.10,0,.14*width,.23,.15*width);
  orb(hand,1,0,-.04,0,.09*width);
  if(tank||boss){box(fore,3,0,-.10,.08,.23*width,.26,.16);box(arm,2,sign*.035,.01,.03,.22*width,.12,.22)}
  const [thigh,shin]=legs[i];box(thigh,0,0,-.11,0,.18*width,.25,.19);box(shin,3,0,-.10,.02,.16*width,.22,.17);box(shin,3,0,-.22,.07,.19*width,.12,.30);
 }
 // Merge all geometry into a single skinned mesh with vertex colors.
 scene.updateMatrixWorld(true);
 const position=[],normal=[],color=[],skinIndex=[],skinWeight=[];
 const v=new THREE.Vector3(),n=new THREE.Vector3(),mat=new THREE.Matrix4(),nm=new THREE.Matrix3(),c=new THREE.Color();
 for(const p of parts){
  const g=p.g.index?p.g.toNonIndexed():p.g,pa=g.getAttribute('position'),na=g.getAttribute('normal');
  mat.makeScale(p.sx,p.sy,p.sz);mat.setPosition(p.x,p.y,p.z);mat.premultiply(p.joint.matrixWorld);nm.getNormalMatrix(mat);c.setHex(palette[p.c]);
  for(let i=0;i<pa.count;i++){v.fromBufferAttribute(pa,i).applyMatrix4(mat);n.fromBufferAttribute(na,i).applyMatrix3(nm).normalize();position.push(v.x,v.y,v.z);normal.push(n.x,n.y,n.z);color.push(c.r,c.g,c.b);skinIndex.push(bones.indexOf(p.joint),0,0,0);skinWeight.push(1,0,0,0)}
  if(g!==p.g)g.dispose();p.g.dispose();
 }
 const geo=new THREE.BufferGeometry();
 for(const [key,val,size] of [['position',position,3],['normal',normal,3],['color',color,3],['skinWeight',skinWeight,4]])geo.setAttribute(key,new THREE.Float32BufferAttribute(val,size));
 geo.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(skinIndex,4));
 const mesh=new THREE.SkinnedMesh(geo,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.85}));scene.add(mesh);scene.updateMatrixWorld(true);mesh.bind(new THREE.Skeleton(bones));mesh.frustumCulled=false;
 if(hero){
  // Weapon meshes share the left-hand socket; independently authored silhouettes.
  const metal=new THREE.MeshStandardMaterial({color:0x717c80,roughness:.6,metalness:.25}),grip=new THREE.MeshStandardMaterial({color:0x303437,roughness:.9}),wood=new THREE.MeshStandardMaterial({color:0x9d7644,roughness:.9});
  const configs={Rifle:[.60,.10,1],Pistol:[.25,.08,1],Shotgun:[.68,.13,1],SMG:[.37,.09,1],Axe:[.68,.08,0],Guitar:[.66,.14,0],Knife:[.33,.06,0],Spear:[1.08,.055,0],WoodenBat_Barbed:[.68,.09,0],WoodenBat_Saw:[.66,.10,0]};
  for(const [name,[length,width,gun]] of Object.entries(configs)){
   const g=new THREE.Group();g.name=name;arms[0][2].add(g);g.position.set(0,-.035,0);
   const add=(geometry,material,x,y,z)=>{const m=new THREE.Mesh(geometry,material);m.position.set(x,y,z);g.add(m);return m};
   if(gun){
    add(new THREE.BoxGeometry(width,length*.68,width*1.25),metal,0,-length*.23,0);
    add(new THREE.CylinderGeometry(width*.28,width*.28,length*.4,8),metal,0,-length*.65,0);
    add(new THREE.BoxGeometry(width*.62,length*.22,width*.75),grip,0,length*.04,-width*.7);
    if(name!=='Pistol')add(new THREE.BoxGeometry(width*.85,length*.21,width),grip,0,length*.17,0);
   }else{
    add(new THREE.CylinderGeometry(width*.35,width*.42,length,8),wood,0,-length*.28,0);
    const tip=-length*.70;
    if(name==='Spear'||name==='Knife')add(new THREE.ConeGeometry(width*.95,length*.25,4),metal,0,tip,0).rotation.z=Math.PI;
    else if(name==='Axe')add(new THREE.BoxGeometry(.25,.18,.065),metal,.075,tip,0);
    else if(name==='Guitar'){add(new THREE.BoxGeometry(.28,.30,.10),wood,0,tip+.08,0);add(new THREE.BoxGeometry(.20,.14,.035),metal,0,tip+.08,.055)}
    else{add(new THREE.CylinderGeometry(width*.8,width*.55,length*.46,8),wood,0,tip+.12,0);for(let k=0;k<4;k++)add(new THREE.ConeGeometry(.028,.08,4),metal,(k%2?1:-1)*width*.72,tip+k*.075,0).rotation.z=(k%2?-1:1)*Math.PI/2}
   }g.visible=false;
  }
 }
 // Independently authored skeletal clips. Names match the engine's animation adapter.
 const clips=[],q=new THREE.Quaternion(),euler=new THREE.Euler();
 function clip(name,duration,poses){
  const times=[0,duration*.25,duration*.5,duration*.75,duration],tracks=[];
  for(const b of bones){const values=[];for(let i=0;i<5;i++){const r=poses(b.name,i)||[0,0,0];q.setFromEuler(euler.set(...r));values.push(q.x,q.y,q.z,q.w)}tracks.push(new THREE.QuaternionKeyframeTrack(b.name+'.quaternion',times,values))}
  if(name==='Death')tracks.push(new THREE.VectorKeyframeTrack('Hips.position',times,[0,.60,0,0,.52,0,0,.36,0,0,.20,0,0,.15,0]));
  else tracks.push(new THREE.VectorKeyframeTrack('Hips.position',times,[0,.60,0,0,.60,0,0,.60,0,0,.60,0,0,.60,0]));
  clips.push(new THREE.AnimationClip(name,duration,tracks));
 }
 const wave=i=>Math.sin(i*Math.PI/2),side=n=>n.endsWith('L')?1:-1;
 const walk=(n,i)=>n.startsWith('UpperLeg')?[wave(i)*side(n)*(runner?.95:.65),0,0]:n.startsWith('LowerLeg')?[Math.max(0,-wave(i)*side(n))*.65,0,0]:n.startsWith('UpperArm')?[-wave(i)*side(n)*.65,0,side(n)*.12]:n==='Torso'?[runner?.28:.10,0,wave(i)*.05]:null;
 const idle=(n,i)=>n==='Torso'?[wave(i)*.025,0,0]:n.startsWith('UpperArm')?[0,0,side(n)*.12]:null;
 const aim=(n,i)=>n==='UpperArmL'?[-1.30,0,-.10]:n==='LowerArmL'?[-.18,0,0]:n==='UpperArmR'?[-.72,0,.35]:n==='LowerArmR'?[-.65,0,0]:null;
 const strike=(n,i)=>n.startsWith('UpperArm')?[-[.2,1.8,1.4,.3,.2][i],0,side(n)*.2]:n==='Torso'?[[0,-.15,.45,.1,0][i],0,0]:null;
 clip('Idle',1.5,idle);clip('Run',runner?.48:.78,walk);clip('Run_Arms',.78,walk);
 clip('Punch',boss?1.05:.65,strike);clip('Slash',.65,strike);clip('Stab',.55,strike);
 clip('HitReact',.36,(n,i)=>n==='Torso'?[-[0,.30,.12,.04,0][i],0,0]:null);
 clip('Death',.9,(n,i)=>n==='Hips'?[-Math.PI/2*i/4,0,0]:n.startsWith('UpperArm')?[0,0,side(n)*.45]:null);
 clip('Idle_Gun',1.2,(n,i)=>aim(n,i)||idle(n,i));clip('Run_Gun',.75,(n,i)=>aim(n,i)||walk(n,i));clip('Run_Stab',.65,(n,i)=>strike(n,i)||walk(n,i));clip('Run_Slash',.65,(n,i)=>strike(n,i)||walk(n,i));
 return {scene,animations:clips,generated:true};
}
