import assert from 'node:assert/strict';
import {worldPoint,cameraSpec,crossingGuard,stickDelta} from '../production-render-09927.mjs';
import {facilityFaces,facilityScale,supportedFacility} from './live-facilities.mjs';
import {matchesChapterOne} from './live-ground.mjs';
import {CHAPTER_ONE} from './chapter1.mjs';
let tests=0;const check=(x,msg)=>{assert.ok(x,msg);tests++};
const w={minX:-20,maxZ:80},unit=5;
for(const k of [0,1,2,3,4,8]){
 check(supportedFacility(k),'supported kind '+k);const scale=facilityScale(k,10,12,unit);check(scale.height>0&&Number.isFinite(scale.height),'height');
 const final=facilityFaces(k,10,12,unit,0,1,.55,true),early=facilityFaces(k,10,12,unit,0,1,0,true);
 check(final.length>0&&final.every(f=>Number.isFinite(f.color)&&f.points.every(p=>p.length===3&&p.every(Number.isFinite))),'finite geometry '+k);
 const top=a=>Math.max(...a.flatMap(f=>f.points.map(p=>p[1])));check(top(early)<top(final),'construction grows '+k);
 const turn=facilityFaces(k,10,12,unit,Math.PI/2,2,.55,true);if(k>=2&&k<=4)check(JSON.stringify(final)!==JSON.stringify(turn),'rotating turret');
}
const slots=CHAPTER_ONE.slots.map(s=>({x:(s.x-w.minX)*unit,y:(w.maxZ-s.z)*unit}));check(matchesChapterOne(slots,w,unit),'exact source slot alignment');check(!matchesChapterOne(slots.map((s,i)=>i? s:{...s,x:s.x+1}),w,unit),'reject map mismatch');
const p=worldPoint(slots[0],w,unit);check(p.x===CHAPTER_ONE.slots[0].x&&p.z===CHAPTER_ONE.slots[0].z,'map round trip');const spec=cameraSpec({x:100,y:150,z:2},w,540,960,unit);check(spec.right===27,'camera scale');
const v=stickDelta(60,80);check(Math.abs(Math.hypot(v.dx,v.dy)-48)<1e-9,'stick cap');check(stickDelta(0,0).dx===0,'zero input');
const obs=[{x:0,y:0,rx:2,ry:2}];const inside=(x,y,o,r)=>Math.abs(x-o.x)<o.rx+r&&Math.abs(y-o.y)<o.ry+r;const crosses=(a,b,o,r)=>a.x<-(o.rx+r)&&b.x>o.rx+r&&a.y===0&&b.y===0;
check(crossingGuard({x:-10,y:0},{x:10,y:0},obs,1,inside,crosses),'reject tunneling');check(crossingGuard({x:-10,y:0},{x:0,y:0},obs,1,inside,crosses),'reject entry');check(!crossingGuard({x:0,y:0},{x:10,y:0},obs,1,inside,crosses),'allow escape from existing overlap');check(!crossingGuard({x:-10,y:8},{x:10,y:8},obs,1,inside,crosses),'allow clear path');
console.log(JSON.stringify({passed:tests,scope:'geometry, coordinates, analog input, collision guard; not WebGL'}));
