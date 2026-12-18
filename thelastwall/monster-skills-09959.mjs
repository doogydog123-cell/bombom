import source from './monster-skills-source-09959.mjs';
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
export function matches(type,mask){for(;mask>0;mask=Math.floor(mask/10),type=Math.floor(type/10)){const digit=mask%10;if(digit&&digit!==type%10)return false;}return true;}
export function ratios(count,type){return count.Damage.find(([k])=>k>0&&matches(type,k))?.[1]??count.Damage.find(([k])=>k===0)?.[1]??null;}
export function circleRect(p,r,box){const c=Math.cos(box.angle||0),s=Math.sin(box.angle||0),x=(p.x-box.x)*c+(p.y-box.y)*s,y=-(p.x-box.x)*s+(p.y-box.y)*c;return Math.hypot(Math.max(0,Math.abs(x)-box.rx),Math.max(0,Math.abs(y)-box.ry))<=r+1e-7;}
function rectOverlap(a,b){const axes=q=>[[Math.cos(q.angle),Math.sin(q.angle)],[-Math.sin(q.angle),Math.cos(q.angle)]];const A=axes(a),B=axes(b);const rad=(q,Q,v)=>q.rx*Math.abs(Q[0][0]*v[0]+Q[0][1]*v[1])+q.ry*Math.abs(Q[1][0]*v[0]+Q[1][1]*v[1]);return [...A,...B].every(v=>Math.abs((b.x-a.x)*v[0]+(b.y-a.y)*v[1])<=rad(a,A,v)+rad(b,B,v)+1e-7);}
export function shapeHit(p,b,t,unit=5){let q=b.shapeParam,a=p.angle||0,c=Math.cos(a),s=Math.sin(a),x=t.x-p.x,y=t.y-p.y,along=x*c+y*s,side=-x*s+y*c,r=t.r||0;
 if(b.shapeType===1){let outer=q[0]*unit,inner=(q[1]||0)*unit;return (t.box?circleRect(p,outer,t.box):Math.hypot(x,y)<=outer+r)&&(!inner||Math.hypot(x,y)+r>=inner);}
 if(b.shapeType===2||b.shapeType===5){let len=q[0]*unit,w=q[1]*unit,off=b.shapeType===2?len/2:0;let box={x:p.x+c*off,y:p.y+s*off,rx:len/2,ry:w/2,angle:a};return t.box?rectOverlap(box,{...t.box,angle:t.box.angle||0}):circleRect(t,r,box);}
 if(b.shapeType===3){let angle=a+(q[1]||0)*Math.PI/180,half=q[2]*Math.PI/360,rad=q[0]*unit;let test=(v,rr)=>{const dx=v.x-p.x,dy=v.y-p.y,d=Math.hypot(dx,dy);if(d>rad+rr)return false;if(d<=rr)return true;let delta=Math.abs(Math.atan2(Math.sin(Math.atan2(dy,dx)-angle),Math.cos(Math.atan2(dy,dx)-angle)));return delta<=half+Math.asin(clamp(rr/d,0,1));};if(!t.box)return test(t,r);const box=t.box,ca=Math.cos(box.angle||0),sa=Math.sin(box.angle||0);if(circleRect(p,0,box))return true; // sample closest point and corners; web building sector approximation
 const lx=(p.x-box.x)*ca+(p.y-box.y)*sa,ly=-(p.x-box.x)*sa+(p.y-box.y)*ca;let pts=[[clamp(lx,-box.rx,box.rx),clamp(ly,-box.ry,box.ry)],[-box.rx,-box.ry],[-box.rx,box.ry],[box.rx,-box.ry],[box.rx,box.ry]];return pts.some(([u,v])=>test({x:box.x+u*ca-v*sa,y:box.y+u*sa+v*ca},0));}
 return false;
}
export function installMonsterSkills59(){return globalThis.__LW_MONSTER59={source,matches,ratios,shapeHit};}
