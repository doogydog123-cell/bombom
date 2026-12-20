/* YAR27: original nature fog/cloud images; provisional mask using the existing playable fences.
 * No new save state: the existing tower exploration flag is authoritative. */
'use strict';(function(g){
const nativeStart={x0:0,x1:2000,y0:-900,y1:0};
// R21 districts tag 1; YAR50 maps the existing first tower completion to this rectangle (reconstructed).
const nativeExpansion={x0:0,x1:2000,y0:-2000,y1:-900};
const grids={initial:[12,36,51,85],expanded:[22,41,68,92]};
const inside=(p,r)=>p.x>=r.x0&&p.x<=r.x1&&p.y>=r.y0&&p.y<=r.y1;
function gridPoint(p,origin){return {x:((p.x-origin[0])/32-(p.y+origin[1])/22.5)/2,y:(-(p.x-origin[0])/32-(p.y+origin[1])/22.5)/2}}
function inGrid(p,r){return p.x>=r[0]&&p.x<=r[1]&&p.y>=r[2]&&p.y<=r[3]}
function isOpen(p,opened,origin,pirate=false){if(!p||!Number.isFinite(p.x)||!Number.isFinite(p.y))return false;const q=gridPoint(p,origin);return Number(pirate)>=19&&inGrid(q,[62,78,9,26])||Number(pirate)>=18&&inGrid(q,[74,94,14,34])||Number(pirate)>=17&&inGrid(q,[76,95,24,43])||Number(pirate)>=16&&inGrid(q,[90,117,37,65])||Number(pirate)>=15&&(inGrid(q,[108,132,55,83])||inGrid(q,[29,42,39,47]))||Number(pirate)>=14&&inGrid(q,[83,113,64,105])||Number(pirate)>=13&&inGrid(q,[83,97,88,108])||Number(pirate)>=12&&inGrid(q,[83,94,58,70])||Number(pirate)>=11&&inGrid(q,[64,90,58,108])||Number(pirate)>=10&&inGrid(q,[64,90,35,68])||Number(pirate)>=9&&inGrid(q,[84,90,80,101])||Number(pirate)>=8&&inGrid(q,[56,84,80,105])||Number(pirate)>=7&&(inGrid(q,[48,84,93,125])||inGrid(q,[32,42,39,47]))||Number(pirate)>=6&&inGrid(q,[36,66,81,110])||Number(pirate)>=5&&(inGrid(q,[38,82,60,86])||inGrid(q,[53,90,50,75]))||Number(pirate)>=4&&inGrid(q,[54,76,21,43])||Number(pirate)>=3&&inGrid(q,[58,68,31,43])||Number(pirate)>=2&&inGrid(q,[34,62,27,54])||!!pirate&&inGrid(q,[24,53,44,63])||inside(p,nativeStart)||inGrid(q,grids.initial)||!!opened&&(inGrid(q,grids.expanded)||inside(p,nativeExpansion))}
function polygon(r,origin){return [[r[0],r[2]],[r[1],r[2]],[r[1],r[3]],[r[0],r[3]]].map(([x,y])=>({x:(x-y)*32+origin[0],y:-(x+y)*22.5-origin[1]}))}
const assets=Object.freeze(['media/frames/nature/0931.png','media/frames/nature/0932.png','media/frames/nature/0933.png']);
function create(land,images){const [w,h]=land.ground_size,origin=land.origin_candidate,scale=.5;
 const base=document.createElement('canvas');base.width=Math.ceil(w*scale);base.height=Math.ceil(h*scale);const ctx=base.getContext('2d');
 const masks=new Map();let ready=false,prepared=false;
 function make(opened,pirate=false){const c=document.createElement('canvas');c.width=base.width;c.height=base.height;const x=c.getContext('2d');x.drawImage(base,0,0);x.save();x.scale(scale,scale);x.translate(0,h);x.globalCompositeOperation='destination-out';x.fillStyle='#000';x.shadowColor='#000';x.shadowBlur=18;
  x.fillRect(nativeStart.x0,nativeStart.y0,nativeStart.x1-nativeStart.x0,nativeStart.y1-nativeStart.y0+90);
  if(opened)x.fillRect(nativeExpansion.x0,nativeExpansion.y0,nativeExpansion.x1-nativeExpansion.x0,nativeExpansion.y1-nativeExpansion.y0);
  for(const r of [grids.initial,...(opened?[grids.expanded]:[]),...(pirate?[[24,53,44,63]]:[]),...(Number(pirate)>=2?[[34,62,27,54]]:[]),...(Number(pirate)>=3?[[58,68,31,43]]:[]),...(Number(pirate)>=4?[[54,76,21,43]]:[]),...(Number(pirate)>=5?[[38,82,60,86],[53,90,50,75]]:[]),...(Number(pirate)>=6?[[36,66,81,110]]:[]),...(Number(pirate)>=7?[[48,84,93,125],[32,42,39,47]]:[]),...(Number(pirate)>=8?[[56,84,80,105]]:[]),...(Number(pirate)>=9?[[84,90,80,101]]:[]),...(Number(pirate)>=10?[[64,90,35,68]]:[]),...(Number(pirate)>=11?[[64,90,58,108]]:[]),...(Number(pirate)>=12?[[83,94,58,70]]:[]),...(Number(pirate)>=13?[[83,97,88,108]]:[]),...(Number(pirate)>=14?[[83,113,64,105]]:[]),...(Number(pirate)>=19?[[62,78,9,26]]:[]),...(Number(pirate)>=18?[[74,94,14,34]]:[]),...(Number(pirate)>=17?[[76,95,24,43]]:[]),...(Number(pirate)>=16?[[90,117,37,65]]:[]),...(Number(pirate)>=15?[[108,132,55,83],[29,42,39,47]]:[])]){const ps=polygon(r,origin);x.beginPath();ps.forEach((p,i)=>i?x.lineTo(p.x,p.y):x.moveTo(p.x,p.y));x.closePath();x.fill()}
  x.restore();return c}
 function prepare(){const loaded=images.every(im=>im?.naturalWidth);if(prepared&&ready===loaded)return;prepared=true;ready=loaded;masks.clear();ctx.clearRect(0,0,base.width,base.height);ctx.fillStyle='rgba(244,246,239,.94)';ctx.fillRect(0,0,base.width,base.height);
  // Deterministic cloud pattern; not a gameplay RNG or native distribution claim.
  if(loaded){let n=173;const rnd=()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296};for(let y=-110;y<base.height+130;y+=106)for(let x=-130;x<base.width+160;x+=165){const s=.9+rnd()*.65;ctx.globalAlpha=.65+rnd()*.35;ctx.drawImage(images[0],x+(rnd()-.5)*80,y+(rnd()-.5)*65,245*s,146*s)}ctx.globalAlpha=.24;for(let y=-30;y<base.height;y+=96)for(let x=-30;x<base.width;x+=128){const im=images[1+Math.floor(rnd()*2)];ctx.drawImage(im,x+(rnd()-.5)*50,y+(rnd()-.5)*40,178,146)}ctx.globalAlpha=1;}
  /* Masks are generated on demand, retaining only the latest two stages. */}
 function draw(ctx,opened,pirate=false){prepare();const stage=Math.min(19,Math.max(0,Number(pirate)||0)),key=(opened?'1':'0')+':'+stage;let mask=masks.get(key);if(mask)masks.delete(key);else mask=make(opened,stage);masks.set(key,mask);while(masks.size>2)masks.delete(masks.keys().next().value);ctx.drawImage(mask,0,-h,w,h)}
 return {isOpen:(p,opened,pirate=false)=>isOpen(p,opened,origin,pirate),draw,prepare,get ready(){return ready}}}
const api={create,isOpen,gridPoint,polygon,assets,nativeStart,nativeExpansion,grids};g.TinyRegionFog=api;if(typeof module!=='undefined')module.exports=api;
})(globalThis);
