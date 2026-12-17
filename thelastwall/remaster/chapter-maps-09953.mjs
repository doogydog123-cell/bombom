// Extracted static map geometry, original Last Wall materials and decorations.
import {MAP_MESHES,MAP_WALLS} from './map-data-09953.mjs';
export function sourceWallExtent(box,chapter,slot,project,unit=5){
 const w=MAP_WALLS[chapter]?.find(q=>q.id===slot?.id&&Math.abs(q.x-slot.x)<.015&&Math.abs(q.z-slot.z)<.015);if(!w)return box;
 const a=project(...w.start),b=project(...w.end);return {...box,x:(a.x+b.x)/2,y:(a.y+b.y)/2,rx:Math.hypot(b.x-a.x,b.y-a.y)/2,angle:Math.atan2(b.y-a.y,b.x-a.x),full:true,source:true};
}
// Low-poly authored geometry built in the existing world coordinate system. This is
// a visual pass only; navigation is the same polygon used for collision and routing.
export function createChapterTerrain(T,nav,w,W,H,unit,ground,name){
 const group=new T.Group();group.name='chapterTerrain053';group.visible=false;
 const data=nav.source,theme=/항구/.test(name)?'port':/환승/.test(name)?'station':/도시/.test(name)?'city':/마을/.test(name)?'village':'waste';
 const color={port:0x62757c,station:0x737c78,city:0x666c70,village:0x76765a,waste:0x80735d}[theme];
 const resources=[];const texture=new T.CanvasTexture(ground);texture.colorSpace=T.SRGBColorSpace;resources.push(texture);
 const pos=[],uv=[];const source=MAP_MESHES[w.scene.resource];if(!source)throw Error('Missing chapter mesh: '+w.scene.resource);
 for(const tri of source.t)for(const index of tri){const [x,y,z]=source.v[index];pos.push(x,y,z);uv.push((x-w.minX)*unit/W,1-(w.maxZ-z)*unit/H)}
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.computeVertexNormals();const mat=new T.MeshBasicMaterial({map:texture,side:T.DoubleSide});resources.push(geo,mat);group.add(new T.Mesh(geo,mat));
 const outline=data.outline.slice(0,-1);const inside=(x,z)=>{let hit=false;for(let i=0,j=outline.length-1;i<outline.length;j=i++){const a=outline[i],b=outline[j];if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])hit=!hit}return hit};
 let seed=Number(data.mapID||30201);const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);const rows=[];
 for(let i=0;i<outline.length;i++){const a=outline[i],b=outline[(i+1)%outline.length],dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz);if(len<1)continue;for(let t=1;t<len;t+=3+rnd()*2.4){const x=a[0]+dx*t/len,z=a[1]+dz*t/len;let nx=-dz/len,nz=dx/len;if(inside(x+nx*.8,z+nz*.8)){nx=-nx;nz=-nz}const radius=.7+rnd()*.9,off=radius+1.2,px=x+nx*off,pz=z+nz*off;if(inside(px,pz)||[0,1,2,3,4,5,6,7].some(j=>inside(px+Math.cos(j*Math.PI/4)*radius,pz+Math.sin(j*Math.PI/4)*radius)))continue;rows.push([px,pz,radius,theme==='city'||theme==='station'?1.4+rnd()*1.8:.6+rnd()*1.3,rnd()*Math.PI])}}
 const rockGeo=theme==='waste'||theme==='village'?new T.IcosahedronGeometry(1,0):new T.BoxGeometry(2,2,2),rockMat=new T.MeshStandardMaterial({color:0xffffff,roughness:1});resources.push(rockGeo,rockMat);const mesh=new T.InstancedMesh(rockGeo,rockMat,rows.length),dummy=new T.Object3D();rows.forEach(([x,z,r,h,yaw],i)=>{dummy.position.set(x,h*.45,z);dummy.rotation.set(0,yaw,0);dummy.scale.set(r,h*.5,r*.7);dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix);mesh.setColorAt(i,new T.Color(color).multiplyScalar(.8+rnd()*.35))});mesh.computeBoundingSphere();group.add(mesh);
 return {group,texture,dispose(){group.removeFromParent();for(const r of resources)r.dispose()}};
}
