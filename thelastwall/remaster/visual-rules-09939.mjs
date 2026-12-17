// Default view is intentionally midway between the oversized research camera and the old overview.
export function zoomFactor(mode=0,manual=1){return ([.59,.44,.78][mode]||.59)*Math.max(.55,Math.min(1.8,manual));}
// Intersect the real nav polygon at the wall's source Y. Only narrow continuous corridors
// get a connected barrier. Preserve the source footprint on wide/open or ambiguous maps.
// Shortest continuous cross-section of the real navigation outline through the source slot.
// Favor nearby geometry over a fixed horizontal fence. Avoid other construction slots.
export function wallSpan(outline,box,unit=5,avoid=[]){
 if(!Array.isArray(outline)||outline.length<3)return null;
 let best=null;
 for(let deg=-90;deg<90;deg+=5){const angle=deg*Math.PI/180,c=Math.cos(angle),s=Math.sin(angle),local=p=>({x:(p.x-box.x)*c+(p.y-box.y)*s,y:-(p.x-box.x)*s+(p.y-box.y)*c});const ps=outline.map(local),xs=[];
 for(let i=0;i<ps.length;i++){const a=ps[i],b=ps[(i+1)%ps.length];if((a.y>0)!==(b.y>0))xs.push(a.x-a.y*(b.x-a.x)/(b.y-a.y));}xs.sort((a,b)=>a-b);
 for(let i=0;i+1<xs.length;i+=2){const l=xs[i],r=xs[i+1],w=r-l;if(l>0||r<0||w<box.rx*2||w>unit*30)continue;const mid=(l+r)/2;
  if(avoid.some(p=>{const q=local(p);return q.x>l-box.ry&&q.x<r+box.ry&&Math.abs(q.y)<box.ry+(p.clearance||unit*1.5)}))continue;
  const score=w+Math.abs(mid)*.35; if(!best||score<best.score)best={x:box.x+mid*c,y:box.y+mid*s,rx:w/2,ry:box.ry,angle,score};
 }}if(!best)return null;const {score,...span}=best;return span;
}
export function wallLocal(p,b){const a=b.angle||0,c=Math.cos(a),s=Math.sin(a),x=p.x-b.x,y=p.y-b.y;return {x:x*c+y*s,y:-x*s+y*c};}
export function wallInside(p,b,r=0){const q=wallLocal(p,b);return Math.abs(q.x)<b.rx+r&&Math.abs(q.y)<b.ry+r;}
export function wallDistance(p,b){const q=wallLocal(p,b);return Math.hypot(Math.max(0,Math.abs(q.x)-b.rx),Math.max(0,Math.abs(q.y)-b.ry));}
