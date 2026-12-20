/* YAR42 — presentation-only isometric mapping. No state mutation. */
'use strict';(function(g){
 function layout(map,width,height){
  const cells=map.cells.filter(c=>c.cave===true),raw=c=>({x:(c.x+c.y)*.5,y:(c.x-c.y)*.27});
  const a=cells.map(raw),minX=Math.min(...a.map(p=>p.x))-.5,maxX=Math.max(...a.map(p=>p.x))+.5,minY=Math.min(...a.map(p=>p.y))-.27,maxY=Math.max(...a.map(p=>p.y))+.27;
  const scale=Math.max(1,Math.min(105,(width-20)/(maxX-minX+0.8),(height-12)/(maxY-minY+1.75)));
  const ox=(width-(minX+maxX)*scale)/2,oy=(height-(minY+maxY)*scale)/2+scale*.32;
  const point=(x,y)=>({x:ox+(x+y)*.5*scale,y:oy+(x-y)*.27*scale});
  const ordered=cells.slice().sort((a,b)=>point(a.x,a.y).y-point(b.x,b.y).y||a.x-b.x||a.y-b.y);
  return {cells:ordered,point,scale,hw:scale*.5,hh:scale*.27,width,height};
 }
 function pick(l,x,y){if(!l||!Number.isFinite(x)||!Number.isFinite(y))return null;let best=null,dist=Infinity;for(const c of l.cells){const p=l.point(c.x,c.y),d=Math.abs(x-p.x)/l.hw+Math.abs(y-p.y)/l.hh;if(d<=1+1e-7&&d<dist){best=c;dist=d}}return best}
 g.TinyCaveView={layout,pick};if(typeof module!=='undefined')module.exports=g.TinyCaveView;
})(globalThis);
