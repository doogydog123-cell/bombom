import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {facilityFaces,facilityScale,liveFacilityPreviewSVG,muzzlePoint,FacilityLayer} from './live-facilities.mjs';
import {productionFacilityParts,productionTurretParts,turretPose} from './facility-models.mjs';
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8'),i=html.indexOf('const DATA=')+11,data=JSON.parse(html.slice(i,html.indexOf(';\n',i)));
let n=0;const ok=(v,m)=>{assert.ok(v,m);n++};
const kinds=new Map();for(const b of Object.values(data.sourceBuildings)){if(!kinds.has(b.kind))kinds.set(b.kind,new Set());kinds.get(b.kind).add(b.lv)}
let variants=0;
for(const [k,levels] of kinds){let prior=null;for(const lv of [...levels].sort((a,b)=>a-b)){variants++;const rows=facilityFaces(k,10,14,5,0,0,.55,false,lv),a=liveFacilityPreviewSVG(k,lv),s=facilityScale(k,10,14,5,lv);ok(rows.every(f=>f.points.every(p=>p.every(Number.isFinite))),'finite');ok(s.height>0,'height');ok(a.includes('<polygon')&&a.includes('viewBox'),'preview');ok(!prior||prior!==a,'level difference');prior=a;
const early=facilityFaces(k,10,14,5,0,0,0,false,lv),maxY=r=>Math.max(...r.flatMap(f=>f.points.map(p=>p[1])));ok(maxY(early)<maxY(rows),'construction');const parts=productionFacilityParts(k,lv);ok(parts.length>0,'body');}
}
for(const k of [2,3,4])for(const lv of [1,2,3,4]){const box={rx:10,ry:14},idle=muzzlePoint(k,box,5,0,lv),fire=muzzlePoint(k,box,5,0,lv,0);ok(idle.x>fire.x&&fire.x>0,'recoil');ok(Math.abs(idle.y)<1e-7,'aim right');const down=muzzlePoint(k,box,5,Math.PI/2,lv);ok(down.y>0&&Math.abs(down.x)<1e-7,'aim down');ok(fire.flash===1&&idle.flash===0,'flash');ok(turretPose(k,2).recoil===0,'recover');ok(productionTurretParts(k,lv).barrel.length>0,'barrel');}
ok(turretPose(3).pitch<turretPose(2).pitch,'mortar pitch');ok(muzzlePoint(5,{rx:10,ry:10},5,0)===null,'no wall flash');
// GPU API contract only: use mock classes to test geometry disposal and cache transition, not GPU output.
class Geometry{setAttribute(){return this}computeVertexNormals(){}dispose(){this.disposed=true}}
class Mesh{constructor(g,m){this.geometry=g;this.material=m;this.position={set(){}};this.userData={}}}
class Color{constructor(){this.r=this.g=this.b=1}multiplyScalar(){return this}}
const T={BufferGeometry:Geometry,Mesh,Color,MeshStandardMaterial:class{dispose(){}},Float32BufferAttribute:class{},DoubleSide:2},scene={add(){},remove(){}},layer=new FacilityLayer(T,scene),row={id:'test',k:3,box:{rx:10,ry:10},p:{x:0,z:0},angle:0,age:0,level:1,active:false};
layer.sync([row],5,0);const node=layer.nodes.get('test'),g=node.geometry;layer.sync([{...row,age:.56}],5,.56);ok(node.geometry!==g&&g.disposed,'completed construction invalidates early cache');const g2=node.geometry;layer.sync([{...row,age:.7}],5,.7);ok(node.geometry===g2,'idle reuse');layer.sync([{...row,age:.7,level:2}],5,.7);ok(node.geometry!==g2&&g2.disposed,'upgrade invalidates cache');const g3=node.geometry;layer.sync([{...row,age:.7,level:2,shotAge:0}],5,.7);ok(node.geometry!==g3&&g3.disposed,'shot invalidates cache');layer.clear();ok(layer.nodes.size===0,'clear');layer.dispose();
console.log(JSON.stringify({passed:n,kinds:kinds.size,variants,scope:'shared geometry, level variants, recoil/aim, muzzle and mock GPU cache; no GPU output'}));
