// Chapter 1 environment dressing. Pure data; never changes navigation, collision or combat.
import {facilityGroundPlan,WASTELAND_PALETTE} from './facility-models.mjs?v=09922';
export function buildWastelandArt(chapter,inside){
 let seed=190621;
 const rng=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 const outline=chapter.nav.outline,slots=chapter.slots,patches=[],rocks=[],debris=[],tracks=[];
 const minX=Math.min(...outline.map(p=>p[0])),maxX=Math.max(...outline.map(p=>p[0])),minZ=Math.min(...outline.map(p=>p[1])),maxZ=Math.max(...outline.map(p=>p[1]));
 const safe=(x,z,r)=>[[0,0],[r,r],[-r,r],[r,-r],[-r,-r]].every(([dx,dz])=>inside(x+dx,z+dz));
 const clear=(x,z,r)=>slots.every(s=>{const p=facilityGroundPlan(s.id);return !p||Math.abs(x-s.x)>p.width/2+r||Math.abs(z-s.z)>p.depth/2+r});
 const palettes=[0x9c8e76,0xa99b83,0x817b6c,0xb6a78b];
 for(let i=0;i<1500&&patches.length<112;i++){
  const x=minX+rng()*(maxX-minX),z=minZ+rng()*(maxZ-minZ),w=.5+rng()*2.1,d=.35+rng()*1.5,r=Math.hypot(w,d)/2;
  if(!safe(x,z,r)||!clear(x,z,r+.2))continue;
  patches.push({x,z,w,d,yaw:rng()*Math.PI,color:palettes[Math.floor(rng()*palettes.length)]});
 }
 // Low-profile stones and scraps are perimeter decoration, not interactive obstacles.
 for(let i=0;i<2000&&rocks.length<70;i++){
  const x=minX+rng()*(maxX-minX),z=minZ+rng()*(maxZ-minZ),r=.16+rng()*.36;
  if(!safe(x,z,r+.15)||safe(x,z,3)||!clear(x,z,r+1))continue;
  rocks.push({x,z,w:r*2,h:.10+rng()*.15,d:r*(1.1+rng()*.55),yaw:rng()*Math.PI,color:palettes[Math.floor(rng()*3)]});
 }
 for(const slot of slots){
  const p=facilityGroundPlan(slot.id);if(!p)continue;
  for(let i=0;i<6;i++){
   const a=i*Math.PI/3+.4,x=slot.x+Math.cos(a)*(p.width/2+.7),z=slot.z+Math.sin(a)*(p.depth/2+.7);
   if(!safe(x,z,.3)||!clear(x,z,.22))continue;
   debris.push({x,z,w:.24+rng()*.3,d:.12+rng()*.18,h:.035,yaw:a+.3,color:0x8c816e});
  }
 }
 // Worn supply tracks between real facility positions, clipped to the navigable polygon.
 const edges=[[511000,121000],[511000,581000],[581000,531000],[121000,531000]];
 for(const [a,b] of edges){
  const u=slots.find(s=>s.id===a),v=slots.find(s=>s.id===b);if(!u||!v)continue;
  const dx=v.x-u.x,dz=v.z-u.z,len=Math.hypot(dx,dz);if(!len)continue;
  for(let d=.5;d<len-.5;d+=.66){
   const x=u.x+dx*d/len,z=u.z+dz*d/len;
   if(!safe(x,z,.55)||!clear(x,z,.5))continue;
   tracks.push({x,z,w:.78,d:.67,yaw:Math.atan2(dx,dz),color:0x9b8c73});
  }
 }
 return {patches,rocks,debris,tracks,palette:WASTELAND_PALETTE};
}
