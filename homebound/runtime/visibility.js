'use strict'
// Cache four-connected regions separated by closed walls. Visual use only.
;(()=>{
const step=8,cache=new WeakMap()
function build(map,key,walls){
 const W=Math.ceil(map.w/step),H=Math.ceil(map.h/step),N=W*H,cell=new Int32Array(N),queue=new Uint32Array(N)
 for(const b of walls){
 const x0=Math.max(0,Math.floor(b.x/step)),x1=Math.min(W,Math.ceil((b.x+b.w)/step))
 for(let y=Math.max(0,Math.floor(b.y/step));y<Math.min(H,Math.ceil((b.y+b.h)/step));y++)
 cell.fill(-1,y*W+x0,y*W+x1)
 }
 let n=0
 for(let j=0;j<N;j++)if(cell[j]===0){
 ++n;let tail=0,head=0
 function mark(i){if(cell[i]===0){cell[i]=n;queue[tail++]=i}}
 mark(j)
 while(head<tail){let i=queue[head++];if(i%W)mark(i-1);if(i%W<W-1)mark(i+1);if(i>=W)mark(i-W);if(i<N-W)mark(i+W)}
 }
 function region(x,y){
 const i=Math.floor(x/step),j=Math.floor(y/step)
 if(i<0||j<0||i>=W||j>=H)return -1
 return cell[j*W+i]
 }
 return {key,region,cell,W,H,n}
}
Q.visibility=(map,p)=>{
 let walls=map.blocks.filter(b=>b.kind==='wall'||['door','gate','cracked'].includes(b.style))
 let key=walls.map(b=>[b.x,b.y,b.w,b.h].join(',')).join('|')
 let a=cache.get(map)
 if(!a||a.key!==key){a=build(map,key,walls);cache.set(map,a)}
 let current=a.region(p.x,p.y)
 if(current<1)for(const [x,y] of [[0,8],[8,0],[0,-8],[-8,0]]){current=a.region(p.x+x,p.y+y);if(current>0)break}
 if(current!==a.current){
 a.current=current;const mask=a.mask=new Path2D()
 for(let y=0;y<a.H;y++){
 let start=-1
 for(let x=0;x<=a.W;x++){
 let hide=x<a.W&&a.cell[y*a.W+x]>0&&a.cell[y*a.W+x]!==current
 if(hide&&start<0)start=x
 if(!hide&&start>=0){mask.rect(start*step,y*step,(x-start)*step,step);start=-1}
 }}
 }
 return {current,count:a.n,mask:a.mask,show:(x,y)=>a.region(x,y)===current,
 portal:o=>!o.secret43&&!o.hidden&&a.region(o.x,o.y)===current}
}
})()
