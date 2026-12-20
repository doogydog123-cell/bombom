(function(root){'use strict';
// Relative projection reconstructed from PointConverter. Native origin is not known.
const BASIS=Object.freeze({x:32,y:22.5});
function project(x,y){return {x:(x-y)*BASIS.x,y:-(x+y)*BASIS.y};}
function unproject(x,y){return {x:(x/BASIS.x-y/BASIS.y)/2,y:(-x/BASIS.x-y/BASIS.y)/2};}
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
class Camera{
 constructor(w=1,h=1){this.w=w;this.h=h;this.x=0;this.y=0;this.zoom=1;this.min=.035;this.max=3;}
 resize(w,h){this.w=Math.max(1,w);this.h=Math.max(1,h);}
 screen(p){return {x:(p.x-this.x)*this.zoom+this.w/2,y:(p.y-this.y)*this.zoom+this.h/2};}
 world(p){return {x:(p.x-this.w/2)/this.zoom+this.x,y:(p.y-this.h/2)/this.zoom+this.y};}
 pan(dx,dy){this.x-=dx/this.zoom;this.y-=dy/this.zoom;}
 zoomAt(factor,p={x:this.w/2,y:this.h/2}){if(!(factor>0&&Number.isFinite(factor)))return;const before=this.world(p);this.zoom=clamp(this.zoom*factor,this.min,this.max);const after=this.world(p);this.x+=before.x-after.x;this.y+=before.y-after.y;}
 fit(bounds,padding=40){this.x=(bounds.minX+bounds.maxX)/2;this.y=(bounds.minY+bounds.maxY)/2;this.zoom=clamp(Math.min(Math.max(1,this.w-2*padding)/Math.max(1,bounds.maxX-bounds.minX),Math.max(1,this.h-2*padding)/Math.max(1,bounds.maxY-bounds.minY)),this.min,this.max);}
}
// Approximate renderer policy: sort by visual foot, stable id tie-break. Not original footprint sort.
function sortDepth(items){return items.slice().sort((a,b)=>a.p.y-b.p.y||a.p.x-b.p.x||String(a.id).localeCompare(String(b.id)));}
function boundsFor(items){const b={minX:Infinity,minY:Infinity,maxX:-Infinity,maxY:-Infinity};for(const {p} of items){b.minX=Math.min(b.minX,p.x);b.maxX=Math.max(b.maxX,p.x);b.minY=Math.min(b.minY,p.y);b.maxY=Math.max(b.maxY,p.y);}return b;}
function spriteRect(p,f,flip=false){const ox=f.offset[0]-f.canvas[0]/2,oy=f.offset[1]-f.canvas[1];return {x:p.x+(flip?-ox-f.width:ox),y:p.y+oy,w:f.width,h:f.height};}
// Preserve the source anchor, including negative values. Rendering geometry is not collision geometry.
function objectRect(o){const f=o.f,[ax,ay]=o.r.anchor,[w,h]=f.canvas;return {x:o.p.x-ax*w+(o.flip?w-f.offset[0]-f.width:f.offset[0]),y:o.p.y-(1-ay)*h+f.offset[1],w:f.width,h:f.height};}
function alphaBounds(data,w,h,threshold=32){let x0=w,y0=h,x1=0,y1=0;for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(data[(y*w+x)*4+3]>=threshold){x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x+1);y1=Math.max(y1,y+1);}return x1>x0&&y1>y0?{x:x0,y:y0,w:x1-x0,h:y1-y0}:null;}
function paintedRect(o,mask){const r=o.rect,b=mask?.bounds;if(!b)return {...r};return {x:r.x+(o.flip?mask.w-b.x-b.w:b.x)*r.w/mask.w,y:r.y+b.y*r.h/mask.h,w:b.w*r.w/mask.w,h:b.h*r.h/mask.h};}
function visualFeedback(o,mask){const r=paintedRect(o,mask);return {bounds:r,top:{x:r.x+r.w/2,y:r.y},foot:o.isResident?{...o.p}:{x:r.x+r.w/2,y:r.y+r.h}};}
function visible(r,c,pad=8){const a=c.screen(r),z=c.zoom;return a.x+r.w*z>=-pad&&a.y+r.h*z>=-pad&&a.x<=c.w+pad&&a.y<=c.h+pad;}
function pick(items,world,opaque=()=>true){for(let i=items.length-1;i>=0;i--){const item=items[i],r=item.rect;if(r&&world.x>=r.x&&world.x<=r.x+r.w&&world.y>=r.y&&world.y<=r.y+r.h&&opaque(item,world))return item;}return null;}
// Map the actual displayed canvas rectangle to its logical drawing coordinates.
function canvasPoint(clientX,clientY,r,w,h){return {x:(clientX-r.left)*w/r.width,y:(clientY-r.top)*h/r.height};}
function spritePixel(o,p,width,height){const r=o.rect;let x=Math.floor((p.x-r.x)*width/r.w),y=Math.floor((p.y-r.y)*height/r.h);if(x<0||y<0||x>=width||y>=height)return null;if(o.flip)x=width-1-x;return y*width+x;}
// Gameplay-only camera bounds and visible work approach; diagnostic cameras unchanged.
function fitZoom(c,b){return Math.min(c.w/(b.maxX-b.minX),c.h/(b.maxY-b.minY));}
function limitCamera(c,b){const axis=(v,lo,hi,half)=>hi-lo<=half*2?(lo+hi)/2:clamp(v,lo+half,hi-half);c.x=axis(c.x,b.minX,b.maxX,c.w/(2*c.zoom));c.y=axis(c.y,b.minY,b.maxY,c.h/(2*c.zoom));}
function workPoint(o,from){if(!o.rect)return {...o.p};const r=o.rect,side=from.x<o.p.x?-1:1;return {x:side<0?r.x-13:r.x+r.w+13,y:Math.max(o.p.y,r.y+r.h)+8};}
root.TinyIso={fitZoom,limitCamera,workPoint,BASIS,project,unproject,Camera,sortDepth,boundsFor,spriteRect,objectRect,alphaBounds,paintedRect,visualFeedback,visible,pick,canvasPoint,spritePixel};if(typeof module!=='undefined'&&module.exports)module.exports=root.TinyIso;
})(globalThis);
