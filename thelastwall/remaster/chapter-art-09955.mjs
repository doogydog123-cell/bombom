import {MAP_MESHES} from './map-data-09953.mjs';
// Original non-interactive scenery. X/Z in chapter units; +Z points up on the canvas.
// Paths are painted only; authoritative data stays in map-data-09953 and NAV_SOURCE42.
const art={
 2:['Redstone ford','mesa','#c6a271','#846246','#35868a',20,[[-31,-29],[-32,-19],[-24,-5],[-20,10],[-9,21],[-3,36],[11,51],[15,77]],[[0,34],[-14,45],[-20,62]]],
 3:['Salt canyon','mesa','#d0b789','#997256','#48869a',39,[[3,-30],[-4,-17],[-6,2],[2,16],[-2,39],[10,54],[18,78],[29,99]],[[-2,39],[-21,51],[-26,71],[-32,83]]],
 4:['Orchard crossing','village','#b4ad74','#617143','#4d9690',22,[[5,-36],[-2,-19],[3,-4],[12,17],[11,33],[23,49],[19,67]],[[-29,-7],[-12,-5],[2,-11],[27,-13]]],
 5:['Old mill','village','#c1a272','#815f44','#437d83',-20,[[17,45],[25,22],[34,8],[22,-4],[8,-19],[1,-33],[-6,-55],[5,-72]],[[-9,10],[12,7],[30,9],[61,-3]]],
 6:['Quarry road','village','#b5ab8e','#6b7157','#367a80',18,[[30,-52],[38,-40],[43,-24],[30,-8],[20,10],[13,29],[18,46],[34,72]],[[7,-22],[29,-25],[42,-24],[61,-12]]],
 7:['Evacuation avenue','city','#aba896','#646b62','#457e87',-40,[[-6,32],[-8,7],[-5,-5],[8,-23],[12,-41],[16,-72],[23,-84]],[[-35,1],[-8,1],[29,1]]],
 8:['Flooded interchange','city','#a4a597','#565d58','#328494',-6,[[-7,-73],[-5,-52],[5,-39],[6,-15],[10,10],[21,25],[22,58]],[[-32,-43],[4,-43],[42,-43]]],
 9:['West terminal','rail','#b0a992','#555753','#416f77',null,[[-18,-50],[-12,-25],[-6,1],[-7,20],[0,54]],[[-7,-10],[7,0],[14,10],[28,38],[40,48]]],
 10:['Canal district','city','#ada494','#6b6059','#427e7a',16,[[31,-49],[29,-29],[30,-9],[39,14],[46,31],[41,58],[30,72]],[[-10,-20],[28,-20],[58,-20]]],
 11:['Signal yard','rail','#aaa799','#555d5e','#397989',7,[[-10,-50],[-7,-30],[0,-9],[0,5],[6,23],[2,40],[12,61]],[[2,17],[16,20],[30,35]]],
 12:['Freight viaduct','rail','#b7a78e','#65584f','#39868d',-10,[[-24,-57],[-17,-37],[4,-12],[5,8],[14,26],[11,57]],[[-18,14],[8,16],[33,22],[59,22]]],
 13:['Tidewater dock','port','#a7a898','#276673','#337f8c',15,[[36,-55],[36,-32],[32,-14],[16,15],[15,37],[23,70]],[[5,-20],[34,-20],[68,-20]]],
 14:['Burnt boulevard','city','#b99d82','#71544b','#3c6d75',-6,[[12,-73],[9,-54],[0,-38],[5,-20],[10,12],[28,36],[17,57]],[[-36,-32],[3,-32],[44,-32]]],
 15:['Breakwater','port','#b7a98c','#226076','#358399',26,[[-20,-35],[-14,-12],[9,17],[13,30],[-9,51],[-13,73]],[[9,17],[25,19],[39,10],[51,-21]]]
};
const tau=2*Math.PI;
const randFor=id=>{let a=7541+id*7343;return ()=>((a=(Math.imul(a,1664525)+1013904223)>>>0)/4294967296)};
function section(ring,z){
 const a=[];
 for(let i=1;i<ring.length;i++){
  const [x,y]=ring[i-1],[u,v]=ring[i];
  if((y>z)!=(v>z))a.push(x+(u-x)*(z-y)/(v-y))
 }
 return a.sort((a,b)=>a-b)
}
function trace(g,pts,round=false){
 g.beginPath();g.moveTo(...pts[0]);
 for(let i=1;i<pts.length;i++){
  const [x,z]=pts[i],next=pts[i+1];
  if(round&&next)g.quadraticCurveTo(x,z,(x+next[0])/2,(z+next[1])/2);else g.lineTo(x,z)
 }
}
function road(g,points,type,rnd,minor){
 const asphalt=type==='city'||type==='port',rail=type==='rail',rural=!asphalt&&!rail;
 const width=(minor ? .68 : 1)*(asphalt?8.2:rail?5.7:5.5);
 g.save();g.lineCap='round';g.lineJoin='round';
 function line(w,c,dashes=[]){trace(g,points,true);g.lineWidth=w;g.strokeStyle=c;g.setLineDash(dashes);g.stroke()}
 line(width+2.4,'#5847361c');line(width+1.3,rural?'#82583539':'#33353361');
 line(width+.8,rural?'#c5955d62':'#bfb8a6');line(width+.23,rural?'#9d704739':'#484a45');
 line(width,rural?'#c59a67':asphalt?'#666c6a':'#756d61');
 if(asphalt){
  line(width-.55,'#e7dcc07d');line(width-.82,'#747572');line(width*.77,'#626969');
  line(.16,'#ead083ce',[2.1,1.45]);
 }else if(rail){
  line(width*.85,'#4b453cd9',[.46,.47]);line(width*.78,'#987858',[.32,.61]);
  for(const side of [-1,1]){
   const offset=points.map(([x,z],i)=>{const [a,b]=points[Math.max(0,i-1)],[c,d]=points[Math.min(i+1,points.length-1)],t=side*width*.235/Math.hypot(c-a,d-b);return [x+(d-b)*t,z-(c-a)*t]});
   trace(g,offset,true);g.setLineDash([]);g.lineWidth=.38;g.strokeStyle='#373939';g.stroke();g.lineWidth=.16;g.strokeStyle='#c7c7b8';g.stroke()
  }
 }else{
  line(width*.86,'#d6b180');line(width*.56,'#98724499');line(width*.43,'#c89e6c');line(.4,'#b68e55a0',[.18,.51])
 }
 g.restore()
}
function water(g,x0,z0,ww,hh,color,rnd){
 const grad=g.createLinearGradient(x0,z0,x0+ww*.4,z0+hh);
 grad.addColorStop(0,'#204959');grad.addColorStop(.5,color);grad.addColorStop(1,'#24536a');g.fillStyle=grad;g.fillRect(x0,z0,ww,hh);
 for(let i=0;i<2100;i++){
  const x=x0+ww*rnd(),z=z0+hh*rnd(),l=.4+rnd()*3.8;
  g.strokeStyle=i%4?'#c4fcf51f':'#0a3a4d35';g.lineWidth=.035+rnd()*.13;
  trace(g,[[x,z],[x+l*.4,z+.12],[x+l,z-.04]]);g.stroke()
 }
}
function bridge(g,ring,z,type){
 const wood=type==='mesa'||type==='village',width=type==='rail'?11:9;
 const b=section(ring,z);if(b.length<2)return;
 const x0=b[0]-15,x1=b.at(-1)+15;
 g.fillStyle='#493e31';g.fillRect(x0,z-width/2-.65,x1-x0,width+1.3);
 const step=wood ? .72 : 1;
 for(let i=0;i<width;i+=step){
  g.fillStyle=wood?['#9b6846','#b37e54','#c39060'][Math.floor(i/step+.01)%3]:'#918978';
  g.fillRect(x0,z-width/2+i,x1-x0,step-.07)
 }
 for(const side of [-1,1]){
  g.fillStyle='#443e35';g.fillRect(x0,z+side*(width/2+.38),x1-x0,.32);
  for(let x=x0;x<x1;x+=1.25){g.fillStyle='#f1ba55';g.fillRect(x,z+side*(width/2+.38),.62,.32)}
 }
 for(let x=b[0]+1;x<b.at(-1);x+=3.4){
  g.fillStyle='#453b3366';g.fillRect(x,z-width/2,.22,width);
  g.fillStyle='#ffe1ae96';g.fillRect(x+.22,z-width/2,.08,width)
 }
}
export function groundArt55(id,nav,w,W,H,unit,night){
 const [title,type,soil,outside,sea,ford,main,branch]=art[id],ring=nav.source.outline,rnd=randFor(id);
 const cv=document.createElement('canvas'),px=Math.min(20,2560/Math.max(W/unit,H/unit));
 cv.width=Math.ceil(W/unit*px);cv.height=Math.ceil(H/unit*px);
 const g=cv.getContext('2d'),x0=w.minX,z0=w.maxZ-H/unit,ww=W/unit,hh=H/unit;
 g.setTransform(cv.width/ww,0,0,-cv.height/hh,-x0*cv.width/ww,w.maxZ*cv.height/hh);
 g.fillStyle=outside;g.fillRect(x0,z0,ww,hh);
 const path=()=>{trace(g,ring);g.closePath()};
 function wash(count){
  for(let i=0;i<count;i++){
   const x=x0+ww*rnd(),z=z0+hh*rnd(),r=1+rnd()*9;
   g.fillStyle=['#b5af6535','#79553722','#3a403125','#f8d59928'][i%4];
   g.beginPath();for(let k=0;k<9;k++){let t=tau*k/9,f=.6+.4*rnd();g.lineTo(x+Math.cos(t)*f*r,z+Math.sin(t)*f*r*.7)}g.fill()
  }
 }
 wash(550);
 if(type==='port')water(g,x0,z0,ww,hh,sea,rnd);
 else if(ford!==null){
  const bank=Array.from({length:41},(_,i)=>[x0+i*ww/40,ford+Math.sin((i-20)*.42)*1.6+Math.cos(i*.86)*.68]);
  for(const [width,c] of [[14,'#342f2869'],[12.7,'#b49d77'],[11.8,'#a7d9c8'],[11.3,sea],[8.5,'#225b70']]){
   trace(g,bank,true);g.lineWidth=width;g.strokeStyle=c;g.stroke()
  }
  for(let j=0;j<300;j++){let [x,z]=bank[Math.floor(rnd()*40)];g.fillStyle='#aae7df66';g.fillRect(x+rnd()*4,z+(rnd()-.5)*8,rnd()*2.5,.04+rnd()*.095)}
 }
 for(const [w1,c] of [[2.4,'#142b333e'],[1.35,type==='port'?'#9ed6cc':'#644e37'],[.94,'#514738']]){
  path();g.strokeStyle=c;g.lineWidth=w1;g.stroke()
 }
 g.save();path();g.clip();g.fillStyle=soil;g.fillRect(x0,z0,ww,hh);
 wash(540);
 if(['port','rail','city'].includes(type)){
  for(let x=Math.floor(x0/5)*5;x<x0+ww;x+=5)for(let z=Math.floor(z0/5)*5;z<z0+hh;z+=5){
   g.fillStyle=rnd()<.5?'#4e53571a':'#e1e1d624';g.fillRect(x,z,4.95,4.95);
   g.strokeStyle='#443c3725';g.lineWidth=.065;g.strokeRect(x,z,5,5)
  }
 }
 road(g,branch,type,rnd,true);road(g,main,type,rnd,false);
 if(ford!==null){bridge(g,ring,ford,type);if(type==='rail'){g.save();g.beginPath();g.rect(x0,ford-6,ww,12);g.clip();road(g,main,type,rnd,false);g.restore()}}
 if(type==='city'){
  const [x,z]=branch[1];g.fillStyle='#e8e0c990';
  for(let i=-3;i<=3;i++)g.fillRect(x+i*1.05-.3,z+3,.62,2.7)
 }
 // Loose stones, tufts and faded patches along the inner verge.
 const noise=randFor(id+93);
 for(let i=1;i<ring.length;i++){
  const [x,z]=ring[i-1],[u,v]=ring[i],len=Math.hypot(u-x,v-z);
  for(let j=0;j<len;j+=.55){
   let a=x+(u-x)*j/len+(noise()-.5)*8,b=z+(v-z)*j/len+(noise()-.5)*8;
   if(ford!==null&&Math.abs(b-ford)<5.4)continue;
   const size=.08+noise()*.41;
   g.fillStyle='#33271649';g.beginPath();g.ellipse(a,b,size*1.5,size*.68,.25,0,tau);g.fill();
   g.fillStyle=noise()<.45?'#e9d7adbb':'#796b5bb0';
   g.beginPath();g.ellipse(a,b+.09,size,size*.61,.25,0,tau);g.fill();
   if((type==='village'||type==='mesa')&&noise()>.46)for(let k=-2;k<=2;k++){
    g.fillStyle=k%2?'#757534':'#989350';
    trace(g,[[a,b],[a+k*.21,b+.32+noise()*.55],[a+.17,b]]);g.fill()
   }
  }
 }
 if(type==='port'||type==='rail'){
  for(let [x,z] of branch.slice(1)){
   g.strokeStyle='#eee4c088';g.lineWidth=.15;
   for(let i=0;i<5;i++)g.strokeRect(x-6+i*3,z+4,2.9,5);
  }
 }
 for(let i=0;i<850;i++){
  let x=x0+ww*rnd(),z=z0+hh*rnd();g.strokeStyle='#492f2438';g.lineWidth=.04+rnd()*.05;
  trace(g,[[x,z],[x+.32,z+.34],[x+.7,z+.24],[x+1.25,z+.82]]);g.stroke()
 }
 g.restore();
 for(let i=0;i<42000;i++){
  const x=x0+ww*rnd(),z=z0+hh*rnd();g.fillStyle=i%2?'#413a2e2b':'#fff0cd35';g.fillRect(x,z,rnd()*.23+.045,rnd()*.14+.04)
 }
 // Broken curb stones and the dock safety stripe follow the true navigation boundary.
 for(const [width,col,dash] of [[.64,'#594838aa',[]],[.5,'#e4cd9b',[1.9,.12]],[.45,type==='port'?'#d79935':'#968265',[.75,3.29]]]){
  path();g.lineWidth=width;g.strokeStyle=col;g.setLineDash(dash);g.stroke()
 }
 g.setLineDash([]);
 if(night){g.fillStyle='#0f274e70';g.fillRect(x0,z0,ww,hh)}
 return cv
}

function dress55(T,id,nav,group,resources){
 const [title,type,soil,outside,sea,ford]=art[id],ring=nav.source.outline,r=randFor(id+66);
 const p=[],c=[],palette=new Map(),pick=a=>a[Math.floor(r()*a.length)];
 function tri(a,b,d,col,f=1){
  if(!palette.has(col))palette.set(col,new T.Color(col));
  const k=palette.get(col);p.push(...a,...b,...d);
  for(let i=0;i<3;i++)c.push(k.r*f,k.g*f,k.b*f)
 }
 function solid(x,y,z,w,h,d,col,n=0,t=1){
  const a=[],b=[];
  for(let i=0;i<(n||4);i++){
   const u=w*.5*(n?Math.cos(tau*i/n)*(1+r()*.14):[-1,1,1,-1][i]);
   const v=d*.5*(n?Math.sin(tau*i/n)*(1+r()*.14):[-1,-1,1,1][i]);
   a.push([x+u,y,z+v]);b.push([x+u*t,y+h,z+v*t])
  }
  for(let i=0;i<a.length;i++){
   const j=(i+1)%a.length,f=.57+.27*(a[j][0]-a[i][0])/Math.hypot(a[j][0]-a[i][0],a[j][2]-a[i][2]);
   tri(a[i],a[j],b[j],col,f);tri(a[i],b[j],b[i],col,f);
   tri(b[i],b[j],[x,y+h,z],col)
  }
 }
 const steel=0x43505a,cream=0xf4ddad,amber=0xf3a635,red=0xbc5236,black=0x303638;
 function tree(x,z){
  let s=.7+r()*.66;
  solid(x,-.4,z,.53,s*2,.54,0x715139);
  if(id===4||id===7){
   solid(x,s,z,3*s,s*2,3*s,pick([0x859343,0xc9913b,0x647e42]),7,.7);
   solid(x,s*2.8,z,2*s,.7*s,2*s,0x97a84b,6,.5)
  }else for(let i=0;i<3;i++)solid(x,s*(.7+i),z,s*(3.4-i*.56),s*2.25,s*(3.4-i*.56),[0x365840,0x557747,0x819454][i],7,.01)
 }
 function cliff(x,z){
  const h=1.8+r()*4,w=3+r()*4,sand=type==='mesa',color=sand?(id===2?0xb2633f:0xa07051):0x79756b;
  solid(x,-.8,z,w+1,h*.68+1,w,color,7,.84);
  solid(x,h*.68,z,w*.83,h*.32,w*.73,sand?0xd39863:0x989485,7,.85);
  solid(x,h,z,w*.71,.22,w*.62,sand?0xe6b983:0xaca58c,7,.92);
  for(let i=0;i<4;i++)solid(x-3+6*r(),-.35,z-2-r(),1.65,1+r(),1.3,color,5,.63)
 }
 function ruin(x,z){
  const brick=id===14?0x865044:pick([0xb38c68,0xc8b59c,0xa08972]),h=type==='city'?5:3;
  solid(x,-.5,z,6,.95,5,0x746961);
  for(let j=0;j<h;j++){
   const y=.45+j*1.1;
   for(let i=0;i<7;i++){
    if((j%3===1&&i%3===1)||i>7-j+r())continue;
    solid(x+(i-3)*.8,y,z+1.8,.79,1.08,.7,brick)
   }
   for(let i=0;i<4-j*.55;i++)solid(x-2.4,y,z+1-i*.81,.73,1.08,.8,brick)
  }
  for(let i=0;i<13;i++)solid(x+r()*5-2,.45,z+r()*2.5-2,.84,.15+r()*.6,.6,pick([brick,steel,0x937662]));
  if(type==='village'){
   solid(x-1.2,3.75,z+1.8,3.6,.26,1.3,red);
   solid(x-2,.45,z+1.6,.85,4.5,.9,0x935943)
  }
 }
 function freight(x,z){
  const rail=type==='rail',col=pick([red,0x44868b,0x497496,0xcf8730]);
  solid(x,-.6,z,6,1,4,steel);solid(x,.4,z,5.85,2.7,3,col);
  for(let i=-3;i<=3;i++) solid(x+i*.76,rail?1.68:.54,z-1.53,rail?.57:.13,rail?.96:2.41,.15,rail?black:steel);
  solid(x,3.1,z,6,.22,3.2,rail?cream:col);
  if(rail)solid(x,1.2,z-1.57,5.86,.22,.1,cream)
 }
 function tower(x,z){
  const port=type==='port';
  solid(x,-.6,z,4,1.4,4,steel);
  for(let u of [-1,1])solid(x+u,.8,z,.45,5,.7,amber);
  solid(x,4.8,z,3,1.5,2.2,amber);solid(x,5.1,z-1.13,2.6,.82,.1,steel);
  solid(x,6.3,z,port?10:4,.55,1,amber);
  if(port){solid(x+4,3,z,.1,3.4,.1,black);solid(x+4,2.7,z,.65,.41,.57,red)}
  else for(let i=0;i<3;i++)solid(x-1+i,6.9,z,.65,.62,.42,[red,amber,0x78ca9e][i])
 }
 const port=type==='port',rail=type==='rail',city=type==='city';
 let count=0,next=0;
 for(let i=1;i<ring.length;i++){
  const [x,z]=ring[i-1],[a,b]=ring[i],dx=a-x,dz=b-z,L=Math.hypot(dx,dz);
  for(;next<L;next+=(rail?6.6:4.5)+r()*4){
   let X=x+dx*next/L,Z=z+dz*next/L;
   let side=section(ring,Z-dx/L*.15).filter(u=>u<X+dz/L*.15).length%2?-1:1;
   X+=side*dz/L*4;Z-=side*dx/L*(side*dx>0?6.5:4);
   if(section(ring,Z).filter(u=>u<X).length%2)continue;
   if(ford!==null&&Math.abs(Z-ford)<6.7)continue;
   if(port&&r()<.18)continue;
   const k=r();
   let fn=port||rail?(count%5?freight:tower):type==='mesa'?cliff:k<.35?tree:k<.8?ruin:cliff;
   if(port){
    solid(X,-.7,Z,7.5,.94,7.5,0x797671);
    solid((X+x+dx*next/L)/2,-.45,(Z+z+dz*next/L)/2,Math.abs(X-x-dx*next/L)+1,.63,Math.abs(Z-z-dz*next/L)+1,0x75695b);
    for(let j=-3;j<=3;j++)solid(X+j,.25,Z-3.4,.55,.05,.3,amber)
   }
   else solid(X,.04,Z-.7,6,.035,4,0x4c493f,9);
   fn(X,Z);count++;
   if(!port&&!rail&&k<.45)tree(X+1,Z+2)
  }
  next-=L
 }
 if(ford!==null)for(let z=ford-4;z<=ford+4;z+=2){
  const xs=section(ring,z);
  for(const [i,u] of xs.entries()){
   const x=u+(i%2?1:-1)*.65;
   solid(x,-.7,z,.6,2,.6,steel);solid(x,1.3,z,.67,.25,.67,amber)
  }
 }
 const geo=new T.BufferGeometry(),mat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
 geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setAttribute('color',new T.Float32BufferAttribute(c,3));
 group.add(new T.Mesh(geo,mat));resources.push(geo,mat);
 return {stats:{id,title,count,triangles:p.length/9},setNight(night){mat.color.set(night?0x9faecd:0xffffff)}}
}
export function createChapterTerrain55(T,nav,w,W,H,unit,ground,name,id){
 const group=new T.Group();group.name='chapterTerrain053';group.visible=false;
 const resources=[];const texture=new T.CanvasTexture(ground);texture.wrapS=texture.wrapT=T.MirroredRepeatWrapping;texture.colorSpace=T.SRGBColorSpace;resources.push(texture);
 const pos=[],uv=[];const source=MAP_MESHES[w.scene.resource];if(!source)throw Error('Missing chapter mesh: '+w.scene.resource);
 for(const tri of source.t)for(const index of tri){const [x,y,z]=source.v[index];pos.push(x,y,z);uv.push((x-w.minX)*unit/W,1-(w.maxZ-z)*unit/H)}
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.computeVertexNormals();const mat=new T.MeshBasicMaterial({map:texture,side:T.DoubleSide});resources.push(geo,mat);group.add(new T.Mesh(geo,mat));

 const env=dress55(T,id,nav,group,resources);
 return {group,texture,...env,dispose(){group.removeFromParent();for(const r of resources)r.dispose()}}
}
