/* Supplemental, time-based visual effects; no board writes or gameplay RNG. */
;(function(g){'use strict';
const CAP=72,MAX_RAYS=24;const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
function create({reduced=false}={}){let q=[],elapsed=0,serial=0;const gradients=new Map();
 function push(e){if(reduced||!Object.values(e).filter(x=>typeof x==='number').every(Number.isFinite))return false;if(e.kind==='ray'&&q.filter(x=>x.kind==='ray').length>=MAX_RAYS)return false;if(q.length>=CAP)q.shift();q.push({...e,age:0,id:++serial});return true;}
 const burst=(c,r,color='#ffd36c',radius=2.5)=>push({kind:'burst',c,r,color,radius:clamp(radius,.5,4),duration:.46});
 const laser=(r,c,dir,color='#ff8dd9',width=1)=>push({kind:'laser',r,c,dir,color,width:clamp(width,.5,1.5),duration:.38});
 const ray=(c,r,tc,tr,color='#ffd4fe')=>push({kind:'ray',c,r,tc,tr,color,duration:.32});
 const trail=(c,r,color='#ffe69b')=>push({kind:'trail',c,r,color,duration:.24});
 function clear(){q=[];}
 function glow(color){if(gradients.has(color))return gradients.get(color);if(typeof document==='undefined')return null;const cv=document.createElement('canvas');cv.width=cv.height=96;const x=cv.getContext('2d'),r=x.createRadialGradient(48,48,0,48,48,48);r.addColorStop(0,'#fff');r.addColorStop(.16,color);r.addColorStop(.48,color+'70');r.addColorStop(1,color+'00');x.fillStyle=r;x.fillRect(0,0,96,96);if(gradients.size>=20)gradients.delete(gradients.keys().next().value);gradients.set(color,cv);return cv;}
 const tint=c=>/^#[0-9a-f]{6}$/i.test(c)?c:'#ffd36c';
 function draw(ctx,dt,s,cols=8,rows=8){if(!Number.isFinite(dt)||s<=0)return;dt=clamp(dt,0,.05);elapsed+=dt;q=q.filter(e=>(e.age+=dt)<e.duration);if(!q.length)return;ctx.save();ctx.beginPath();ctx.rect(0,0,cols*s,rows*s);ctx.clip();ctx.globalCompositeOperation='lighter';
 for(const e of q){const t=e.age/e.duration,a=(1-t)**1.7,x=(e.c+.5)*s,y=(e.r+.5)*s,col=tint(e.color);ctx.globalAlpha=a;const im=glow(col);
 if(e.kind==='burst'||e.kind==='trail'){const radius=e.kind==='trail'?s*(.18+.18*t):s*e.radius*(.12+.72*t);if(im){ctx.globalAlpha=a*(e.kind==='trail'?.50:.42);ctx.drawImage(im,x-radius,y-radius,radius*2,radius*2)}if(e.kind==='burst'){ctx.globalAlpha=a*.65;ctx.strokeStyle=col;ctx.lineWidth=Math.max(1,s*.05*(1-t));ctx.beginPath();ctx.arc(x,y,radius,0,Math.PI*2);ctx.stroke();ctx.globalAlpha=a*.8;for(let i=0;i<6;i++){const ang=i*Math.PI/3+e.id*.47,rr=radius*(.6+.35*((i%3)/2));const px=x+Math.cos(ang)*rr,py=y+Math.sin(ang)*rr;const d=s*(.035+.025*(1-t));ctx.strokeStyle='#fff3c8';ctx.lineWidth=1.4;ctx.beginPath();ctx.moveTo(px-d,py);ctx.lineTo(px+d,py);ctx.moveTo(px,py-d);ctx.lineTo(px,py+d);ctx.stroke();}}}
 else if(e.kind==='laser'){const horizontal=e.dir==='H',v=horizontal?y:x,L=(horizontal?cols:rows)*s;ctx.globalAlpha=a*.6;ctx.strokeStyle=col;ctx.lineWidth=s*.23*e.width*(1-t)+1;ctx.beginPath();ctx.moveTo(horizontal?0:v,horizontal?v:0);ctx.lineTo(horizontal?L:v,horizontal?v:L);ctx.stroke();ctx.globalAlpha=a*.85;ctx.strokeStyle='#fff5d6';ctx.lineWidth=Math.max(1,s*.055*(1-t));ctx.stroke();if(im){const p=(.08+.84*t)*L,d=s*.8;ctx.globalAlpha=a*.7;ctx.drawImage(im,(horizontal?p:v)-d/2,(horizontal?v:p)-d/2,d,d);}}
 else{const tx=(e.tc+.5)*s,ty=(e.tr+.5)*s,dx=tx-x,dy=ty-y;ctx.strokeStyle=col;ctx.lineWidth=Math.max(1,s*.065*(1-t));ctx.globalAlpha=a*.7;ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x+dx*.5-dy*.13,y+dy*.5+dx*.13,tx,ty);ctx.stroke();if(im){ctx.globalAlpha=a*.75;const d=s*.46;ctx.drawImage(im,tx-d/2,ty-d/2,d,d);}}
 }ctx.restore();}
 return {burst,laser,ray,trail,clear,draw,stats:()=>({active:q.length,elapsed,cache:gradients.size,cap:CAP})};}
 const api={create,CAP,MAX_RAYS};g.R2FX=api;if(typeof module!=='undefined')module.exports=api;
})(globalThis);
