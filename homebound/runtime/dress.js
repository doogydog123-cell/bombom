// World-space dressings. Never touch StoryWorld, collision, loot IDs or RNG.
Q.scheme=0
Q.decoration=(b,scene)=>{
 // Functional cover and the quest barricade retain their own footprint and mesh.
 if(b.kind==='building'&&b.w>110)return 'store'+(Math.round(b.x/388)+(b.y>300?2:0)+Q.scheme)%4
 if(b.style==='gate')return 'entry2'
 if(b.style==='door')return 'entry'+(/hotel|lobby/.test(scene)?0:/shop|clinic/.test(scene)?3:1)
 if(/barr/i.test(b.id||'')||['door','gate','cracked'].includes(b.style))return
 let {x,y,w,h,style,kind}=b
 let n=(Math.floor(x/37)+Math.floor(y/103)*3+Q.scheme)%12
 if(style==='bed')return scene==='clinic41b'?'bed3':'bed'+(Math.floor(x/355)+Math.floor(y/500)+Q.scheme)%3
 if(style==='sofa')return 'sofa'+n%3
 if(kind==='car')return 'car'+(Math.floor(x/175)+Math.floor(y/212)+Q.scheme)%4
 if(style==='desk'||kind==='furniture'&&w>=86){
 if(scene==='shop41b')return 'shelf'+n%3
 if(scene==='service42'&&y<450)return 'washer0'
 if(w<66)return 'chest'+(Q.scheme+1)%2
 return 'table'+({gun1:2,gun2:2,gun3:2,kitchen44:3,lobby:1,home45:[0,3,1][Q.scheme],police45:1}[scene]??n%3)}
 if(kind==='furniture'&&!b.searched){
 if(scene==='clinic41b')return 'supply2'
 if(/garage|gun|service|street/.test(scene))return 'supply3'
 if(/hotel|lobby|home/.test(scene)&&n%4<2)return 'supply'+n%2
 }
 if(kind==='furniture'&&!b.searched)return 'chest'+(/hotel|lobby|home|clinic/.test(scene)?n%3:2+n%2)
}
Q.furniture=(c,m,b,id)=>{
 const {x,y,w,h}=b,r=Q.furn[id], [file,l,t,p,q,dx,dy]=r.art,im=Q.image(file)
 Q.used?.add(file)
 if(!im.naturalWidth)return false
 let count=Math.max(1,Math.round(w/r.width*.86)),s=m.z*r.pixelScale*(w/count+h)/(r.width+r.depth)
 for(let i=0;i<count;i++){
 let [u,v]=m.at(x+w*(i+.5)/count,y+h/2)
 let mirror=id.startsWith('entry')&&h>w
 if(id.startsWith('entry'))s=m.z*.4
 if(mirror){c.save();c.translate(2*u,0);c.scale(-1,1)}
 let sw=p*s
 if(id.startsWith('entry')){let f=Math.max(w,h)/r.width;sw*=f;u-=(f-1)*sw/(2*f)}
 c.drawImage(im,l,t,p,q,u+(dx-r.anchor[0])*s,v+(dy-r.anchor[1])*s,sw,q*s)
 if(mirror)c.restore()}
 return true
}
for(let [id,r] of Object.entries(Q.furn))Q.modules[id]={...r,id,variant:id,footprintWorldPx:[r.width,r.depth],heightWorldPx:Math.round((r.anchor[1]-r.art[6])*.4-(r.width+r.depth)*.20),prerender:true}
const lowSolid=Q.solid
Q.solid=(c,m,a,x,y,w,h,rot)=>a.prerender?Q.furniture(c,m,{x,y,w,h},a.id):lowSolid(c,m,a,x,y,w,h,rot)
Q.rand=seed=>()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
Q.finishFloor=(g,map,scene)=>{
 let w=map.w,h=map.h,rand=Q.rand(w*h+scene.length+Q.scheme*149),oak=/hotel|home|lobby/.test(scene),asphalt=/street|garage|flood|yard|checkpoint|camp/.test(scene)
 const rect=(x,y,w,h,color)=>{g.fillStyle=color;g.fillRect(x,y,w,h)}
 if(oak){
 rect(0,0,w,h,'#49382c')
 for(let y=0;y<h;y+=15)for(let x=-rand()*121;x<w;x+=121){
 rect(x+1,y,120,14,['#9e7857','#89684f','#86644b','#987454','#967052','#ab855f'][rand()*6|0])
 rect(x+1,y+1,120,1,'#ffeacd36')
 for(let j=0;j<26;j++)rect(x+rand()*60,y+rand()*14,rand()*58,rand()*.99,rand()<.6?'#3a242114':'#fff5dd0e')}
 const rug=(x,y,W,H,k)=>{
 rect(x,y,W,H,['#5d3731','#384e4f','#534044'][k])
 for(let i of [3,6,11,13]){g.strokeStyle=i===6?'#bf9761a0':'#deb67669';g.lineWidth=i===6?3:1;g.strokeRect(x+i,y+i,W-i*2,H-i*2)}
 for(let j=21;j<H-17;j+=19)for(let i=22;i<W-17;i+=19){let t=x+i,u=y+j
 Q.poly(g,[[t-8,u],[t,u-8],[t+8,u],[t,u+8]],'#eccfaa10','#eeb98429');rect(t-1,u-1,2,2,'#f7d79084')}}
 if(scene==='hotel')rug(0,324,w,117,0)
 for(let b of map.blocks){
 if(['sofa','bed'].includes(b.style)){
 let k=(Q.scheme+Math.floor(b.x/350))%3
 rug(b.x-18+k*13,b.y-11+k*19,b.w+50,b.h+56,k)}
 if(b.style==='desk'&&scene==='home45')rug(b.x-16,b.y-22,b.w+30,b.h+49,2)
 }
 }else if(asphalt){
 rect(0,0,w,h,'#434b50')
 for(let j=0;j<130;j++){
 g.beginPath();let x=rand()*w,y=rand()*h;g.moveTo(x,y)
 for(let i=0;i<7;i++)g.lineTo(x+=rand()*24-9,y+=rand()*24-10)
 g.strokeStyle='#151e2359';g.lineWidth=.7;g.stroke()}
 if(scene==='garage')for(let b of map.blocks)if(b.kind==='car'){
 for(let i of [-15,b.h+15])rect(b.x-11,b.y+i,b.w+22,4,'#d6bb7a99')
 for(let i=0;i<3;i++)rect(b.x-17,b.y+i*28,7,18,'#d5a251ae')}
 else{}
 if(scene!=='garage'){for(let x=0;x<w;x+=120)rect(x,337,53,4,'#ddc2999a');for(let y of [162,501]){rect(0,y,w,4,'#e2d7c5ab');rect(0,y+6,w,1,'#ffba5382')}}
 }else{
 for(let y=0;y<h;y+=36)for(let x=0;x<w;x+=36){rect(x,y,36,36,'#393938')
 rect(x+1,y+1,35,35,scene==='shop41b'?((x+y)%72?'#8c9085':'#ada694'):scene==='clinic41b'?'#94a5a2':'#666d69');rect(x+1,y+1,35,1,'#ffeece66');rect(x+1,y+1,35,34,'rgba(0,0,0,'+rand()*.12+')')}
 }
 for(let j=0;j<w*h/13;j++)rect(rand()*w,rand()*h,rand()*3,1,rand()>.47?'#13172026':'#ffeadf1e')
 for(let b of map.blocks)if(b.style==='bed'||b.style==='sofa'||b.style==='desk'){
 let x=b.x+b.w*.75,y=b.y+67
 let gr=g.createRadialGradient(x,y,4,x,y,154);gr.addColorStop(0,'#ffe3aa58');gr.addColorStop(1,'#ffc57000');g.fillStyle=gr;g.fillRect(x-154,y-154,308,308)}
}
Q.panelStyle=(b,object,scene)=>{
 if(!['wall','building'].includes(b.kind)||['gate','cracked','door'].includes(b.style)||Math.max(object.w,object.h)<59)return ''
 let n=Math.round(((b.x-object.x)+(b.y-object.y))/48)
 if(b.kind==='building')return n%6===2?'sign':'glass'
 if(/street|yard|flood|short|camp/.test(scene))return n%4===1?'hazard':'cement'
 if(/shop|clinic|kitchen/.test(scene))return n%3===1?'poster':'shop'
 if(scene==='home45')return ['plaster','window','shade','frame','curtain'][(n+Q.scheme)%5]
 if(/garage|gun|police|yard|service|checkpoint/.test(scene))return n%5===1?'hazard':'cement'
 return (['plaster','frame','plaster','lamp','plaster','window','plaster'][(n+Q.scheme*2)%7])
}
Q.wall=(c,w,h,H,type)=>{
 let m=Q.camera(),industrial=['cement','hazard'].includes(type),glass=type==='glass'
 let X=-w/2,Y=-h/2
 Q.box(c,m,X,Y,w,h,0,H,industrial?'#939895':'#b3a48e')
 for(let side of [1,-1]){
 const length=side===1?w:h, [u,v]=m.at(side===1?X:X+w,side===1?Y+h:Y,H)
 c.save();c.transform(side*m.u,m.s*m.u,0,m.c,u,v)
 c.beginPath();c.rect(0,0,length,H);c.clip()
 let rect=(x,y,W,T,col)=>{c.fillStyle=col;c.fillRect(x,y,W,T)}
 let grad=(top,bottom)=>{let a=c.createLinearGradient(0,0,0,H);a.addColorStop(0,top);a.addColorStop(1,bottom);return a}
 rect(0,0,length,H,industrial?grad('#909d9d','#444e50'):grad('#dbc9ac','#958875'))
 for(let i=1;i<length;i+=4)rect(i,0,.45,H,'#5b503429')
 let rand=Q.rand(53+length)
 for(let i=0;i<length*11;i++)rect(rand()*length,rand()*H,rand()*1.5,rand()*1.9,'#19111317')
 if(!glass){
 let wood=industrial?'#444e4f':'#604332'
 rect(0,H-29,length,29,wood);rect(0,H-28,length,1,'#eeb87599')
 rect(0,H-25,length,17,industrial?'#5e6663':'#7e5a40')
 rect(2,H-23,length-4,13,'#0c141841');rect(3,H-22,length-6,11,wood)
 rect(0,H-6,length,6,'#28272a');rect(0,H-6,length,1,'#aa845f')
 rect(0,0,length,4,wood);rect(0,4,length,1,'#e3cfb8');rect(0,5,length,2,'#362b2933')}
 if(length>28){
 if(type==='shop'||type==='poster'||type==='sign'){
 rect(0,6,length,50,grad('#ced8d2','#699897'))
 rect(0,9,length,6,'#375852');rect(0,16,length,2,'#f5c079');rect(0,50,length,5,'#375852')
 if(type!=='shop'){
 rect(4,20,length-8,28,'#efe6cb');rect(6,22,length-12,23,type==='poster'?'#8c4b32':'#2b4145')
 c.fillStyle='#f1dca5';c.font='bold 9px Arial';c.textAlign='center';c.fillText(type==='poster'?'24h':'H B',length*.5,36)
 rect(12,40,length-24,1,'#ffcf79')}
 }else if(glass||type==='window'||type==='curtain'){
 let top=glass?7:10
 rect(2,top,length-4,45,'#473931');rect(4,top+2,length-8,40,grad('#293f47','#87b0ba'))
 Q.poly(c,[[6,top+3],[length-7,top+3],[7,top+38]],'#a6e1ff28')
 rect(length/2-1,top,2,45,'#363b3b');rect(4,top+13,length-8,2,'#363b3b')
 rect(1,top+44,length-2,2,'#d8c4a0')
 if(!glass)for(let i of [3,length-12])for(let j=0;j<4;j++)rect(i+j*2,top-2,2,48,j%2?'#746451':'#ac936d')
 }else if(type==='frame'){
 rect(7,17,length-14,23,'#533d2c');rect(8,18,length-16,21,'#bc9467');rect(10,20,length-20,17,'#ddd4b9');rect(12,22,length-24,13,'#779396')
 Q.poly(c,[[12,35],[length*.44,25],[length*.6,32],[length-12,27],[length-12,35]],'#2e5150')
 }else if(type==='lamp'||type==='shade'){
 let a=length*.5,z=c.createRadialGradient(a,26,2,a,26,32);z.addColorStop(0,'#fff7ca');z.addColorStop(1,'#ffcd6200')
 rect(0,0,length,58,z);rect(a-3,16,6,20,'#64452d');rect(a-5,19,10,13,'#ffebaf');rect(a-4,20,8,11,'#fff8dc')
 }else if(type==='hazard')for(let i=2;i<length-5;i+=11)Q.poly(c,[[i,37],[i+4,29],[i+10,29],[i+6,37]],'#fbb24e')
 }
 if(glass&&length>32){rect(0,0,length,6,'#3d4442');rect(0,58,length,15,'#827360');rect(0,73,length,5,'#b6a385');rect(0,78,length,H-78,'#49473e')}
 if(side===-1)rect(0,0,length,H,'#18233858')
 c.restore()}
 Q.box(c,m,X,Y,w,h,H,2,'#685f53')
}
