'use strict';
const Q=window.HBQ={};
Q.camera=(el=35,x=0,y=0,z=1)=>{
 let e=el*Math.PI/180,s=Math.sin(e),c=Math.cos(e),u=el===60?1:Math.SQRT1_2,v=el===60?0:u;
 function at(a,b,h=0){a-=x;b-=y;return [480+z*(u*a-v*b),270+z*(s*(v*a+u*b)-c*h)]}
 function inv(a,b,h=0){a=(a-480)/z;b=((b-270)/z+c*h)/s;return [x+u*a+v*b,y-v*a+u*b]}
 function move(a,b){let [i,j]=inv(480+a,270+b),n=Math.hypot(i-x,j-y)||1;return [(i-x)/n,(j-y)/n]}
 return {at,inv,move,z,s,c,u,v,depth:(a,b)=>v*a+u*b,floor(ctx){ctx.transform(z*u,z*s*v,-z*v,z*s*u,...at(0,0))}}
}
Q.poly=(c,pts,fill,line)=>{c.beginPath();for(let p of pts)c.lineTo(...p);c.closePath();c.fillStyle=fill;c.fill();if(line){c.strokeStyle=line;c.lineWidth=.8;c.stroke()}}
Q.box=(c,cam,x,y,w,h,l,d,col)=>{
 const corners=[[x,y],[x+w,y],[x+w,y+h],[x,y+h]],f=corners.map(p=>cam.at(...p,l)),t=corners.map(p=>cam.at(...p,l+d));
 const shade=m=>'rgb('+[1,3,5].map(i=>Math.min(255,parseInt(col.slice(i,i+2),16)*m|0)).join(',')+')';
 for(let i of [1,2]){
 let g=c.createLinearGradient(t[i][0],t[i][1],f[i][0],f[i][1]+.1);g.addColorStop(0,shade(i===1?.67:.91));g.addColorStop(1,shade(i===1?.43:.62));Q.poly(c,[t[i],t[i+1],f[i+1],f[i]],g,'#10191b44')}
 Q.poly(c,t,shade(1.12),'#f7f6e92b')
};
Q.asset=(c,cam,pages,obj,frame,x,y,scale=1,dy=0)=>{
 const [file,s,t,w,h,l,b]=frame.art,im=pages[file],q=cam.z*scale*obj.displayFramePx/256,[u,v]=cam.at(x,y);
 if(im?.naturalWidth)c.drawImage(im,s,t,w,h,u+(l-frame.pivotPx[0])*q,v+(b-frame.pivotPx[1])*q+dy,w*q,h*q)
};
Q.acid=(c,cam,x,y,r,k='acid',a=1,age=0)=>{
 c.save();cam.floor(c);c.translate(x,y);c.globalAlpha=a;
 const col=({acid:'#c3db54',fire:'#ff8235',shock:'#6be9fa',charge:'#ff8056',scream:'#ecb5f4'})[k]||'#ffd38a';
 c.fillStyle=col+'46';c.strokeStyle=col;c.lineWidth=2;if(k!=='acid')c.setLineDash(k==='fire'?[13,4]:[4,5]);
 c.beginPath();c.arc(0,0,r,0,7);c.fill();c.stroke();c.clip();
 if(k==='acid'){
 let sequence=Math.round(x*213+y*119);const rng=()=>((sequence=Math.imul(1664525,sequence)+1013904223>>>0)/4294967296)
 const pool=(u,v,size,col)=>{
 c.beginPath();c.arc(u,v,size,0,7);c.fillStyle=col;c.fill()}
 let gr=c.createRadialGradient(0,0,0,0,0,r)
 gr.addColorStop(0,'#63733cbd');gr.addColorStop(.64,'#87ac46a3');gr.addColorStop(.98,'#d6e28424');pool(0,0,r,gr)
 for(let i=0;i<48;i++){
 let t=rng()*6.283,d=Math.sqrt(rng())*r*.98,u=Math.cos(t)*d,v=Math.sin(t)*d,z=(.018+rng()**2*.115)*r
 pool(u,v,z,'#3b562c5a')
 let f=(rng()+age*.45)%1
 if(f<.76){pool(u,v,z*.88*f,'#b6d45caf');pool(u-z*.14,v-z*.18,z*.3*f,'#eeffb7bd')}
 else if(age<.35)pool(u,v,z*(.86-age),'#efff92a8')
 }
 }else if(k==='scream'){
 for(let d of [.3,.55,.78]){c.beginPath();c.arc(0,0,r*d,0,7);c.stroke()}
 }else if(k==='shock'){
 c.setLineDash([]);for(let j=0;j<8;j++){c.rotate(Math.PI/4);c.beginPath();c.moveTo(r*.16,0);c.lineTo(r*.56,8);c.lineTo(r*.46,-7);c.lineTo(r*.9,0);c.stroke()}
 }else for(let i=-4;i<5;i++){c.beginPath();c.moveTo(r*(i*.5-1),-r);c.lineTo(r*(i*.5+1),r);c.stroke()}
 c.restore()
}
