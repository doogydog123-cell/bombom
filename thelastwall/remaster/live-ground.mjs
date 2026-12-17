// Use the remaster's Chapter 1 art data, projected into the production world's own map.
// No navigation or terrain colliders are created here.
import {CHAPTER_ONE} from './chapter1.mjs';
import {chapterInside} from './terrain.mjs';
import {buildWastelandArt} from './wasteland-art.mjs';
const art=buildWastelandArt(CHAPTER_ONE,chapterInside);
export function matchesChapterOne(slots,w,unit){return CHAPTER_ONE.slots.every(s=>slots.some(p=>Math.abs(p.x-(s.x-w.minX)*unit)<.1&&Math.abs(p.y-(w.maxZ-s.z)*unit)<.1))}
const hex=c=>'#'+c.toString(16).padStart(6,'0');
export function makeGround(w,W,H,unit,night){
 const img=document.createElement('canvas');img.width=Math.ceil(W);img.height=Math.ceil(H);const g=img.getContext('2d');
 if(!g)throw Error('Ground canvas unavailable');const p=(x,z)=>[(x-w.minX)*unit,(w.maxZ-z)*unit];
 g.fillStyle=night?'#263633':'#827967';g.fillRect(0,0,W,H);g.beginPath();CHAPTER_ONE.nav.outline.forEach(([x,z],i)=>{let [a,b]=p(x,z);i?g.lineTo(a,b):g.moveTo(a,b)});g.closePath();g.save();g.clip();g.fillStyle=hex(art.palette.ground);g.fillRect(0,0,W,H);
 let seed=5201;const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 for(let i=0;i<Math.min(42000,W*H/10);i++){const x=rnd()*W,y=rnd()*H;g.fillStyle=rnd()<.54?'#655b4328':'#f5dfb92b';g.fillRect(x,y,.5+rnd()*2,.5+rnd()*1.4)}
 function mark(o,opacity){const [x,y]=p(o.x,o.z);g.save();g.translate(x,y);g.rotate(-(o.yaw||0));g.globalAlpha=opacity;g.fillStyle=hex(o.color);g.fillRect(-o.w*unit/2,-o.d*unit/2,o.w*unit,o.d*unit);g.restore()}
 for(const o of art.patches)mark(o,.45);for(const o of art.tracks)mark(o,.55);for(const o of art.debris)mark(o,.85);for(const o of art.rocks)mark(o,.9);
 if(night){g.fillStyle='#132e405c';g.fillRect(0,0,W,H)}g.restore();g.strokeStyle=night?'#83918b':'#c7b99e';g.lineWidth=1.5;g.stroke();return img;
}

export function terrainTheme(name='',mode=''){
 const n=String(name);if(mode==='raid71')return ['#6a5a52','#a28b76','#40343a'];if(mode==='tower70')return ['#626c6c','#919f96','#303e43'];
 if(/항구|port/i.test(n))return ['#647879','#a0ae9e','#263e48'];if(/도시|city|환승/i.test(n))return ['#6e706d','#a3a69a','#333c42'];if(/마을|village/i.test(n))return ['#777b60','#aaa789','#35443b'];return ['#827967','#b4a28a','#263633'];
}
export function makeLiveGround(W,H,outline,name,mode,night,sites=[],unit=5){
 const img=document.createElement('canvas'),scale=Math.min(3,2400/Math.max(W,H));img.width=Math.max(1,Math.ceil(W*scale));img.height=Math.max(1,Math.ceil(H*scale));const g=img.getContext('2d');if(!g)throw Error('ground canvas unavailable');g.scale(scale,scale);
 const [edge,soil,dark]=terrainTheme(name,mode),pts=outline?.length>=3?outline:[{x:0,y:0},{x:W,y:0},{x:W,y:H},{x:0,y:H}],path=()=>{g.beginPath();pts.forEach((p,i)=>i?g.lineTo(p.x,p.y):g.moveTo(p.x,p.y));g.closePath();};
 let seed=92728;const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 // Extend the scenery outside the walkable polygon. Terrain, not water or empty void.
 g.fillStyle=night?'#514b36':'#6b674c';g.fillRect(0,0,W,H);
 for(let i=0;i<Math.min(380,W*H/600);i++){const x=rnd()*W,y=rnd()*H,r=8+rnd()*30;const gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,i%2?'#89815c66':'#343e2c77');gr.addColorStop(1,'#4a4b3200');g.fillStyle=gr;g.fillRect(x-r,y-r,2*r,2*r)}
 g.save();path();g.clip();g.fillStyle=soil;g.fillRect(0,0,W,H);
 for(let i=0;i<Math.min(650,W*H/480);i++){const x=rnd()*W,y=rnd()*H,r=7+rnd()*26;const gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,i%3===0?'#72785366':i%3===1?'#ac805044':'#dfbf8d44');gr.addColorStop(1,'#a9957000');g.fillStyle=gr;g.fillRect(x-r,y-r,2*r,2*r)}
 // Worn tracks connect actual build positions, not fictitious lanes.
 if(sites.length>1){const origin=sites[0];g.lineCap='round';for(const s of sites.slice(1)){if(!s||!Number.isFinite(s.x)||!Number.isFinite(s.y))continue;g.strokeStyle='#947d5840';g.lineWidth=unit*2.0;g.beginPath();g.moveTo(origin.x,origin.y);g.lineTo(s.x,s.y);g.stroke();g.strokeStyle='#cfb68b3d';g.lineWidth=unit*.9;g.stroke();}}
 for(let i=0;i<Math.min(56000,W*H/4);i++){const x=rnd()*W,y=rnd()*H;g.fillStyle=i%2?'#4e493021':'#efdfb62a';g.fillRect(x,y,.3+rnd()*1.5,.3+rnd()*.9)}
 g.restore();
 // Rock shoulders on the outside of the source outline; no invented gameplay blockers.
 if(outline?.length>=3){const inside=(x,y)=>{let v=false;for(let i=0,j=pts.length-1;i<pts.length;j=i++){const a=pts[i],b=pts[j];if((a.y>y)!==(b.y>y)&&x<(b.x-a.x)*(y-a.y)/(b.y-a.y)+a.x)v=!v;}return v;};
 for(let i=0;i<pts.length;i++){const a=pts[i],b=pts[(i+1)%pts.length],dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy);if(len<unit)continue;for(let t=0;t<len;t+=unit*(2+rnd()*2)){let x=a.x+dx*t/len,y=a.y+dy*t/len,nx=-dy/len,ny=dx/len;if(inside(x+nx*unit*2,y+ny*unit*2)){nx=-nx;ny=-ny}const off=unit*(1.3+rnd()*2);x+=nx*off;y+=ny*off;if(inside(x,y))continue;const r=unit*(.7+rnd()*1.7);g.save();g.translate(x,y);g.fillStyle='#302e2390';g.beginPath();g.ellipse(r*.26,r*.40,r*1.08,r*.64,0,0,Math.PI*2);g.fill();const v=[];for(let j=0;j<6;j++){const th=j*Math.PI/3;v.push([Math.cos(th)*r*(.8+rnd()*.3),Math.sin(th)*r*(.6+rnd()*.3)])}for(let j=0;j<6;j++){g.fillStyle=['#77715b','#655f4c','#595646','#4f5142','#63634e','#8d8268'][j];g.beginPath();g.moveTo(-r*.17,-r*.23);g.lineTo(...v[j]);g.lineTo(...v[(j+1)%6]);g.closePath();g.fill()}g.restore();}}}
 if(night){g.fillStyle='#222b2b47';g.fillRect(0,0,W,H)}return img;
}
