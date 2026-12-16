// Node: node thelastwall/remaster/qa-terrain-regression.mjs
// Independent reference ray-crossing and original segment sampling.
// Engine-only: no renderer, production account, or storage access.
import assert from 'node:assert/strict';
import {CHAPTER_ONE} from './chapter1.mjs';
import {chapterInside,clearSegment} from './terrain.mjs';
const border=CHAPTER_ONE.nav.outline;
function inside(x,z){
 let ok=false;
 for(let i=0,j=border.length-1;i<border.length;j=i++){
  const [a,b]=border[i],[c,d]=border[j];
  if((b>z)!==(d>z)&&x<(c-a)*(z-b)/(d-b)+a)ok=!ok;
 }
 return ok;
}
function clear(x,z,r){
 if(!inside(x,z))return false;
 if(!r)return true;
 for(let i=0;i<8;i++)if(!inside(x+Math.cos(i*Math.PI/4)*r,z+Math.sin(i*Math.PI/4)*r))return false;
 return true;
}
function segment(x,z,tx,tz,r){
 const n=Math.max(1,Math.ceil(Math.hypot(tx-x,tz-z)/.25));
 for(let i=0;i<=n;i++)if(!clear(x+(tx-x)*i/n,z+(tz-z)*i/n,r))return false;
 return true;
}
let seed=31583;
function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
const pts=[],mnx=Math.min(...border.map(p=>p[0])),mxx=Math.max(...border.map(p=>p[0])),mnz=Math.min(...border.map(p=>p[1])),mxz=Math.max(...border.map(p=>p[1]));
for(let i=0;i<25000;i++)pts.push([mnx-2+rand()*(mxx-mnx+4),mnz-2+rand()*(mxz-mnz+4)]);
for(let i=0;i<border.length;i++){
 const p=border[i],q=border[(i+1)%border.length];
 for(let j=0;j<=20;j++){
  const x=p[0]+(q[0]-p[0])*j/20,z=p[1]+(q[1]-p[1])*j/20;
  for(const d of [-1e-8,0,1e-8])pts.push([x+d,z],[x,z+d]);
 }
}
for(const [x,z] of pts)assert.equal(chapterInside(x,z),inside(x,z));
for(let i=0;i<1000;i++){
 const p=[...pts[i],...pts[i+1000],[0,.34,.46,.7][i%4]];
 assert.equal(clearSegment('chapter1',...p),segment(...p));
}
console.log(JSON.stringify({points:pts.length,segments:1000,scope:'engine-only'}));
