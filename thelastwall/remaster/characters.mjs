// Original procedural low-poly character meshes; rigid weighted skeletal skinning.
import * as THREE from 'three';
let detailAtlas;
export function characterDetailAtlas(){
 if(detailAtlas)return detailAtlas;
 const size=128,pixels=new Uint8Array(size*size*4);
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const band=Math.floor(y/32),v=y%32,n=((Math.imul(x+1,374761393)^Math.imul(y+1,668265263))>>>16)&31;
  let a=238-n*.85;
  if(band===0)a-=((x+v)%4===0?19:0)+(v===3||v===28?27:0);
  if(band===1)a-=((x*3+v*5)%23<3?11:0);
  if(band===2)a-=(v<3||v>28?35:0)+(x%32<2?24:0);
  if(band===3)a-=((x%5===0||v%5===0)?16:0)+(v===5||v===26?19:0);
  const i=(y*size+x)*4;pixels[i]=pixels[i+1]=pixels[i+2]=Math.max(150,Math.round(a));pixels[i+3]=255;
 }
 detailAtlas=new THREE.DataTexture(pixels,size,size,THREE.RGBAFormat);detailAtlas.colorSpace=THREE.NoColorSpace;detailAtlas.magFilter=THREE.LinearFilter;detailAtlas.minFilter=THREE.LinearMipmapLinearFilter;detailAtlas.generateMipmaps=true;detailAtlas.needsUpdate=true;return detailAtlas;
}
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
 const taper=(j,c,x,y,z,top,bottom,h,depth=1)=>shape(j,new THREE.CylinderGeometry(top,bottom,h,6),c,x,y,z,1,1,depth);
 const width=runner?.75:tank?1.25:boss?1.45:1;
 taper(hip,3,0,0,0,.205*width,.17*width,.23,.76);
 taper(torso,0,0,.08,0,.27*width,.19*width,.37,.70);
 orb(torso,2,0,.115,.15*width,.16,1.11*width,.64,.29);
 orb(head,1,0,.13,0,.20,1,.96,.90);
 orb(head,1,0,.063,.055,.14,1.03,.64,.90);
 orb(head,1,0,.112,.168,.044,.66,.85,.83);
 for(const x of [-.088,.088]){
  orb(head,1,x*2.14,.125,.005,.044,.60,1.15,.72);
  orb(head,3,x,.147,.160,.035,1.12,.66,.44);
  if(!hero)orb(head,2,x,.15,.172,.018,1,.62,.44);
 }
 if(hero){orb(head,0,0,.239,-.016,.181,1,.54,.95);box(head,2,0,.200,.158,.24,.027,.062);orb(torso,3,0,-.042,-.15,.17,1.02,.78,.46)}
 if(runner){orb(head,2,0,.266,-.048,.106,.59,1.45,.78);orb(torso,3,0,.151,-.106,.153,.52,1.14,.54)}
 if(tank||boss){orb(torso,3,0,.112,-.155,.245,width,.74,.42);for(const x of [-.20,.20])orb(torso,2,x*width,.168,.103,.135,.52,1.12,.52)}
 if(boss){for(const x of [-.157,.157])shape(head,new THREE.ConeGeometry(.067,.29,5),2,x,.30,-.008);orb(head,3,0,.042,.137,.137,1.08,.49,.56);orb(torso,2,0,.133,.223,.105,1,1,.40)}
 for(let i=0;i<2;i++){
  const [arm,fore,hand]=arms[i],sign=i?1:-1;
  orb(arm,0,0,-.03,0,.14*width,1,.85,1);
  taper(arm,0,0,-.11,0,.093*width,.071*width,.25);
  taper(fore,hero?0:1,0,-.09,0,.083*width,.065*width,.25);
  orb(hand,1,0,-.04,0,.09*width);
  if(tank||boss){orb(fore,3,0,-.10,.059,.142,width,.97,.75);orb(arm,2,sign*.05,.018,.021,.13,width,.63,.92)}
  const [thigh,shin]=legs[i];taper(thigh,0,0,-.11,0,.107*width,.09*width,.27);taper(shin,3,0,-.09,.015,.092*width,.073*width,.24);orb(shin,3,0,-.217,.072,.127,.79*width,.49,1.28);
 }
 // Merge all geometry into a single skinned mesh with vertex colors.
 scene.updateMatrixWorld(true);
 const position=[],normal=[],color=[],uv=[],skinIndex=[],skinWeight=[];
 const v=new THREE.Vector3(),n=new THREE.Vector3(),mat=new THREE.Matrix4(),nm=new THREE.Matrix3(),c=new THREE.Color();
 for(const p of parts){
  const g=p.g.index?p.g.toNonIndexed():p.g,pa=g.getAttribute('position'),na=g.getAttribute('normal'),ua=g.getAttribute('uv');
  mat.makeScale(p.sx,p.sy,p.sz);mat.setPosition(p.x,p.y,p.z);mat.premultiply(p.joint.matrixWorld);nm.getNormalMatrix(mat);c.setHex(palette[p.c]);
  for(let i=0;i<pa.count;i++){v.fromBufferAttribute(pa,i).applyMatrix4(mat);n.fromBufferAttribute(na,i).applyMatrix3(nm).normalize();position.push(v.x,v.y,v.z);normal.push(n.x,n.y,n.z);const shade=.88+.12*Math.max(0,n.y*.5+.5);color.push(c.r*shade,c.g*shade,c.b*shade);uv.push(ua?ua.getX(i):.5,(p.c*32+2+(ua?ua.getY(i):.5)*27)/128);skinIndex.push(bones.indexOf(p.joint),0,0,0);skinWeight.push(1,0,0,0)}
  if(g!==p.g)g.dispose();p.g.dispose();
 }
 const geo=new THREE.BufferGeometry();
 for(const [key,val,size] of [['position',position,3],['normal',normal,3],['color',color,3],['uv',uv,2],['skinWeight',skinWeight,4]])geo.setAttribute(key,new THREE.Float32BufferAttribute(val,size));
 geo.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(skinIndex,4));
 const mesh=new THREE.SkinnedMesh(geo,new THREE.MeshStandardMaterial({vertexColors:true,map:characterDetailAtlas(),roughness:.76}));scene.add(mesh);scene.updateMatrixWorld(true);mesh.bind(new THREE.Skeleton(bones));mesh.frustumCulled=false;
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
 const clips=[],q=new THREE.Quaternion(),euler=new THREE.Euler(),groundVertex=new THREE.Vector3();
 function clip(name,duration,poses){
  const times=[0,duration*.25,duration*.5,duration*.75,duration],tracks=[];
  for(const b of bones){const values=[];for(let i=0;i<5;i++){const r=poses(b.name,i)||[0,0,0];q.setFromEuler(euler.set(...r));values.push(q.x,q.y,q.z,q.w)}tracks.push(new THREE.QuaternionKeyframeTrack(b.name+'.quaternion',times,values))}
  // Sample the interpolated skin, so both planted feet and the final corpse rest on the floor.
  const groundTimes=[],heights=[],interpolants=tracks.map(track=>track.createInterpolant());
  for(let i=0;i<=24;i++){
   const t=i*duration/24;hip.position.y=.60;
   for(let j=0;j<bones.length;j++)bones[j].quaternion.fromArray(interpolants[j].evaluate(t));
   scene.updateMatrixWorld(true);
   let lowest=Infinity;
   for(let j=0;j<geo.getAttribute('position').count;j++)lowest=Math.min(lowest,mesh.getVertexPosition(j,groundVertex).y);
   groundTimes.push(t);heights.push(0,.601-lowest,0);
  }
  hip.position.y=.60;for(const b of bones)b.quaternion.identity();scene.updateMatrixWorld(true);
  tracks.push(new THREE.VectorKeyframeTrack('Hips.position',groundTimes,heights));
  clips.push(new THREE.AnimationClip(name,duration,tracks));
 }
 const wave=i=>Math.sin(i*Math.PI/2),side=n=>n.endsWith('L')?1:-1;
 const walk=(n,i)=>n.startsWith('UpperLeg')?[wave(i)*side(n)*(runner?.95:.65),0,0]:n.startsWith('LowerLeg')?[Math.max(0,-wave(i)*side(n))*.65,0,0]:n.startsWith('UpperArm')?[-wave(i)*side(n)*.65,0,-side(n)*.14]:n==='Torso'?[runner?.28:.10,0,wave(i)*.05]:hero&&n==='HandL'?[-1.18+wave(i)*.65,0,0]:null;
 const idle=(n,i)=>n==='Torso'?[wave(i)*.025,0,0]:n.startsWith('UpperArm')?[0,0,-side(n)*.12]:hero&&n==='HandL'?[-1.18,0,0]:null;
 const aim=(n,i)=>n==='UpperArmL'?[-1.30,0,-.10]:n==='LowerArmL'?[-.18,0,0]:n==='UpperArmR'?[-.72,0,.35]:n==='LowerArmR'?[-.65,0,0]:null;
 const punch=(n,i)=>n.startsWith('UpperArm')?[-[.25,1.85,1.42,.70,.25][i],0,-side(n)*.22]:n==='Torso'?[[0,-.17,.34,.12,0][i],0,0]:null;
 const melee=(stab,n,i)=>{
  if(n==='UpperArmL')return [[-.40,-.85,-1.35,-.96,-.40][i],0,stab?-.15:[-.19,-.88,.47,.23,-.19][i]];
  if(n==='LowerArmL')return [[-.45,-.76,-.15,-.48,-.45][i],0,0];
  if(n==='HandL')return [[-.57,-.18,-.07,-.10,-.57][i],0,0];
  if(n==='Torso')return [[0,-.08,.10,.05,0][i],stab?0:[0,-.29,.31,.15,0][i],0];
  return null;
 };
 clip('Idle',1.5,idle);clip('Run',runner?.48:.78,walk);clip('Run_Arms',runner?.48:.78,walk);
 if(!hero){clip('Cast',1.25,(n,i)=>n.startsWith('UpperArm')?[-[.3,1.5,2.05,1.3,.3][i],0,-side(n)*[.12,.4,.7,.32,.12][i]]:n.startsWith('LowerArm')?[-[.1,.8,.35,.6,.1][i],0,0]:n==='Torso'?[[0,-.18,-.10,.22,0][i],0,0]:n==='Head'?[[0,-.12,0,.10,0][i],0,0]:idle(n,i));
 clip('Charge',.7,(n,i)=>n==='Torso'?[.38,0,0]:n.startsWith('UpperArm')?[-.9+wave(i)*.25,0,-side(n)*.14]:walk(n,i));}
 clip('Punch',boss?1.05:.65,punch);clip('Slash',.65,(n,i)=>melee(false,n,i));clip('Stab',.55,(n,i)=>melee(true,n,i));
 clip('HitReact',.36,(n,i)=>n==='Torso'?[-[0,.30,.12,.04,0][i],0,0]:idle(n,i));
 clip('Death',.9,(n,i)=>n==='Hips'?[-Math.PI/2*i/4,0,0]:n.startsWith('UpperArm')?[0,0,-side(n)*.38]:hero&&n==='HandL'?[-[1.30,.92,.48,.18,.08][i],0,0]:null);
 clip('Idle_Gun',1.2,(n,i)=>aim(n,i)||(n==='HandL'?[0,0,0]:idle(n,i)));clip('Run_Gun',.75,(n,i)=>aim(n,i)||(n==='HandL'?[0,0,0]:walk(n,i)));
 clip('Run_Stab',.65,(n,i)=>melee(true,n,i)||walk(n,i));clip('Run_Slash',.65,(n,i)=>melee(false,n,i)||walk(n,i));
 return {scene,animations:clips,generated:true};
}
