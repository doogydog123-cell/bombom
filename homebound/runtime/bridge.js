'use strict'
Q.path=window.HB3_PATH||'runtime/'
Q.pages={};Q.data={};Q.wait={};Q.err=[];Q.meta={}
Q.image=file=>{
 let im=Q.pages[file]
 if(!im){im=Q.pages[file]=new Image();im.decoding='async';im.src=Q.path+file;im.onerror=()=>{Q.err.push(file);console.warn(file)}}
 return im
}
Q.register=async(key,b64)=>{
 try{
 const bytes=Uint8Array.from(atob(b64),c=>c.charCodeAt(0)),blob=new Blob([bytes])
 const a=await new Response(blob.stream().pipeThrough(new DecompressionStream('gzip'))).json()
 if(a.schema!=='has.quarter/3'||a.profileId!==HB3.profile.profileId)throw Error('profile '+key)
 for(let sp of Object.values(a.animations))for(let dir of sp.directions)for(let f of dir)f.art[0]=key.split('/')[0]+'/'+f.art[0]
 Q.data[key]=a;Q.meta[key](a)
 }catch(e){Q.err.push(String(e));Q.meta[key](null)}
}
Q.load=key=>Q.wait[key]??=new Promise(resolve=>{
 let file=HB3.actors[key]?.script;if(!file){resolve(null);return}
 let s=document.createElement('script');s.src=Q.path+file;Q.meta[key]=resolve;s.onerror=()=>{Q.err.push(file);resolve(null)};document.head.append(s)
})
Q.warm=async keys=>{
 await Promise.all(keys.map(async key=>{let a=await Q.load(key);if(a)await Promise.all(a.files.map(f=>Q.image(key.split('/')[0]+'/'+f).decode().catch(()=>{})))}))
}
// Warm only the actual visible page set plus the selected player's two layers.
Q.warmView=async(draw)=>{
 draw()
 await Promise.all(Object.values(Q.wait))
 draw()
 const pages=new Set(Q.used)
 await Promise.all([...pages].filter(k=>Q.pages[k]).map(k=>Q.pages[k].decode().catch(()=>{})))
 draw()
 return pages.size
}
Q.frame=(c,m,a,f,x,y,dy=0)=>{let im=Q.image(f.art[0]);Q.used?.add(f.art[0]);if(im.naturalWidth)Q.asset(c,m,Q.pages,a,f,x,y,1,dy);return im.naturalWidth>0}
Q.fx=(c,id,x,y,age,size,angle=0)=>{
 let s=HB3.fx.sheets[id];if(!s)return
 let im=Q.image(s.image),n=s.framePx,i=Math.min(s.frames-1,Math.floor(Math.max(0,age)*s.fps))
 if(!im.naturalWidth)return
 c.save();c.translate(x,y);c.rotate(angle);c.drawImage(im,i%s.columns*n,(i/s.columns|0)*n,n,n,-size/2,-size/2,size,size);c.restore()
}
Q.zid=e=>HB3.zeds.includes(e.artVariant)?e.artVariant:HB3.zeds.includes(e.role)?e.role:e.kind==='runner'?'runner':['walker_road','walker_medic','walker_dock','walker_office','walker_guard','walker_civil'][Math.abs(e.id||0)%6]
Q.gait=new WeakMap()
Q.phase=(v,name,t,scale=1)=>{
 let prev=Q.gait.get(v),dist=prev?Math.hypot(v.x-prev.x,v.y-prev.y):0
 let stride=(/Run|Charge/.test(name)?82.32:54.15)*scale
 let phase=!prev||prev.name!==name||t<prev.t||dist>stride?0:prev.phase+dist/stride
 if(!/Walk|Run|Strafe|Charge|Follow/.test(name))phase=0
 Q.gait.set(v,{t,x:v.x,y:v.y,phase,name})
 return phase
}
Q.player=(p,t)=>{
 const id=HB.storyUnarmed36(p)?'courier_unarmed':HB3.slots[p.slot]||'courier_unarmed',low=p.crouched||p.crouch
 const loc=low?p.walking?'CrouchWalk':'CrouchIdle':!p.walking?'Idle':p.running||p.speed>225?'Run':Math.abs(Math.cos(p.moveAngle-p.aim))<.52?'Strafe':'Walk'
 let k=loc,v=t
 if(p.hp<=0){k='Death';v=1}
 else if(p.dashTime>0){k='Roll';v=(.42-p.dashTime)/.42*10/12}
 else if(p.throwPending||p.grenadeHeld){k=p.throwPending?'GrenadeThrow':'GrenadePrepare';v=p.throwPending?.elapsed||p.chargeTime||0}
 else if(p.meleeTime>0){k='Melee';v=p.meleeElapsed*.75}
 else if(p.cycleAction){let a=p.cycleAction;k=a.kind==='bolt'?'Bolt':'Pump';v=a.elapsed}
 else if(p.reload>0){k=p.slot===2?'ShellInsert':'Reload';v=(1-p.reload/p.reloadMax)*HB3.weapons[p.slot].reload}
 else if(p.fireTime>0){k='Fire';v=p.fireDuration-p.fireTime}
 else if(p.hitTime>0){k='Hit';v=.31-p.hitTime}
 else if((p.action?.fire||Q.aiming)&&p.slot!==4)k='Aim'
 let main=k.startsWith('Grenade')?'courier_unarmed':id
 if(low&&['Fire','Aim','Reload','Bolt','Pump','ShellInsert','Melee'].includes(k))k='Crouch'+k
 return {id:main,k,v,loc,split:p.slot!==4&&/Aim|Fire|Reload|Pump|Bolt|ShellInsert|Grenade/.test(k)}
}
Q.drawActor=(c,m,w,o,t)=>{
 let {p,e,n,dead}=o,v=p||e||n,{x,y}=v,z=m.z
 let lowerFrame=null;let state=p?Q.player(p,t):null,id=p?state.id:e?Q.zid(e):n.model
 const need=k=>{Q.load(k);return Q.data[k]}
 if(p&&p.slot!==4&&p.slot&&HB3.actors['sights/'+id]){
 for(let kind of ['sights/','arms/']){
 let hot=need(kind+id)
 if(hot){let url=kind+hot.files[0];Q.image(url);Q.used.add(url)}
 }}
 let a=need('actors/'+id),sample,split=false,dy=0
 const shotPose=p&&Q.activeShot?.(p,w)?Q.fired.get(p):null
 if(shotPose&&shotPose.tick===w.tick){x=shotPose.x;y=shotPose.y}
 if(!a&&shotPose)a=shotPose.a
 if(!a){const [u,vv]=m.at(x,y);c.fillStyle='#aeb5af';c.fillRect(u-4*z,vv-24*z,8*z,24*z);return;}
 c.save();c.translate(...m.at(x,y));c.scale(z,z);c.beginPath();c.ellipse(0,1,(v.r||11)*1.45,(v.r||11)*.69,0,0,7);c.fillStyle='#12161972';c.fill();c.restore()
 if(e){
 sample=Q.select(e,a,t,dead)
 let phase=Q.phase(e,sample.key,t,a.displayFramePx/176)
 if(/^(Walk|Run|Charge)$/.test(sample.key)&&e.moving&&phase>0) sample=Q.sample(a,sample.key,phase*sample.sp.duration,e.aim||e.a||0)
 }
 if(n){const k=n.key||'Idle',phase=n.source?Q.phase(n.source,k,t):0;sample=Q.sample(a,k,n.source&&k==='Walk'?phase*(a.animations[k]?.duration||1):t+(n.x%6),n.aim||0)}
 if(p){
 let {k,v:age,loc}=state,phase=Q.phase(p,loc,t)
 if(shotPose&&shotPose.slot===p.slot&&shotPose.tick===w.tick){
 lowerFrame=shotPose.lower.f;Q.frame(c,m,shotPose.bot,lowerFrame,x,y)
 a=shotPose.a;sample={...shotPose.upper,key:k};dy=-shotPose.rise*z*m.c;split=true
 }else if(state.split&&!a.customFull?.includes(k)){
 let top=need('arms/'+(k.startsWith('Grenade')?'courier':id)),bot=need('legs/courier_unarmed')
 if(/^(Aim|CrouchAim)$/.test(k)){
 let fine=need('sights/'+id)
 if(fine?.animations[k]){
 const pick=Q.sample(fine,k,age,p.aim)
 if(Q.image(pick.f.art[0]).naturalWidth)top=fine
 }}
 if(top?.animations[k]&&bot){
 let l=Q.sample(bot,loc,phase*(bot.animations[loc]?.duration||1),p.walking?p.moveAngle:p.aim),u=Q.sample(top,k,age,p.aim)
 let diff=l.f.waistPx[1]-u.f.waistPx[1]
 if(Math.abs(diff)<16&&Q.image(u.f.art[0]).naturalWidth&&Q.image(l.f.art[0]).naturalWidth){
 lowerFrame=l.f;Q.frame(c,m,bot,l.f,x,y);a=top;sample=u;dy=diff*176/256*z;split=true
 }}}
 if(!split)sample=Q.sample(a,k,state.loc===k&&p.walking?phase*(a.animations[k]?.duration||1):age,state.loc===k&&p.walking?p.moveAngle:p.aim)
 }
 let {f,key,i,d}=sample;if(!Q.frame(c,m,a,f,x,y,dy)){const [u,vv]=m.at(x,y);c.fillStyle=p?'#52878d':'#9a9583';c.fillRect(u-5*z,vv-28*z,10*z,26*z);}
 let [u,b]=m.at(x,y),s=a.displayFramePx/256*z
 function sock(k){if(lowerFrame&&k.startsWith('foot')){let r=lowerFrame.sockets[k];return [u+s*(r[0]-128),b+s*(r[1]-184.32)]}let val=f.sockets[k];if(val)return [u+s*(val[0]-128),b+s*(val[1]-184.32)+dy]}
 if(p){let xyz=f.origin3D?.muzzle
 const visual=xyz?{x:x+xyz[0],y:y+xyz[1],h:xyz[2]-dy/(m.z*m.c)}:null
 Q.last={id,key,i,d,split,sock,visual,foot:[u,b],ground:m.inv(u,b)}
 if(sock('eject')){
 let caseState=Q.casings.get(p),manual=/Pump|Bolt/.test(key),token=manual?p.cycleAction:p.lastShot
 if(token&&token!==caseState?.token&&((manual&&p.cycleAction.elapsed>=(p.cycleAction.kind==='bolt'?.48:.35))||(!manual&&p.fireTime>0&&![2,6].includes(p.slot)))){
 caseState={token,t,point:m.inv(...sock('eject'))};Q.casings.set(p,caseState)}
 if(caseState&&t>=caseState.t&&t-caseState.t<.32)Q.fx(c,'case',...m.at(...caseState.point),t-caseState.t,z*36)
 }
 if(Q.debug&&sock('muzzle')&&sock('breech')){
 let r=HB.pose(p),[sx,sy]=m.at(r.muzzle.x,r.muzzle.y,r.muzzle.h||0);
 let [mx,my]=sock('muzzle'),[bx,by]=sock('breech'),[i,j]=m.at(x+115*Math.cos(r.barrel??p.aim),y+115*Math.sin(r.barrel??p.aim))
 c.strokeStyle='#ffbe55';c.beginPath();c.moveTo(mx,my);c.lineTo(mx+i-u,my+j-b);c.stroke()
 c.strokeStyle='#5dfff4';c.beginPath();c.moveTo(bx,by);c.lineTo(mx+(mx-bx)*1.6,my+(my-by)*1.6);c.stroke()
 c.strokeStyle='#b3ff75';c.beginPath();c.arc(sx,sy,5,0,2*Math.PI);c.stroke();c.fillStyle='#20ffff';c.fillRect(mx-1.5,my-1.5,3,3)
 if(Q.activeShot(p,w)&&p.lastShot.cover){let q=p.lastShot.cover;let [x,y]=m.at(q.x,q.y,q.h);c.fillStyle='#ff674e';c.fillRect(x-3,y-3,6,6)}
 }}
 if(e&&e.pattern==='windup'){
 // Area is already drawn in world space below the actors.
 Q.fx(c,e.role+'_warn',u,b-a.displayFramePx*.56*z,(t%.48),31*z)
 }
 if(e&&(e.stun>0||e.pattern==='stunned'))Q.fx(c,'stun',u,b-85*z,t%.45,43*z)
 if(Q.debug&&p){c.fillStyle='#ffee85';for(let s of ['footL','footR']){let [ex,ey]=sock(s);c.fillRect(ex-1.5,ey-1.5,3,3)}}
 if(Q.debug){c.fillStyle='#f7f9cb';c.fillText(id+' '+key+' '+i,u-22,b+16)
 c.strokeStyle='#9cecd7';c.beginPath();c.ellipse(u,b,(v.r||12)*z,(v.r||12)*z*m.s,0,0,7);c.stroke()}
}
Q.blocks=new Map();Q.fade=new WeakMap()
Q.segment=(c,m,b,scene,at,object,important)=>{
 const {x,y,w,h}=b,k=Q.kind(b,scene),asset=Q.modules[k],z=m.z,[a,d]=m.at(x+w/2,y+h/2),W=Math.ceil((w+h)*.71+4),H=asset.heightWorldPx
 if(a+W*z<0||d+W*z<0||a-W*z>960||d-(H+W)*z>540)return
 const detail=Q.panelStyle(b,object,scene),furn=Q.decoration(b,scene)
 const tag=[detail,k,w,h].join(':')
 if(!Q.blocks.has(tag)){
 let cv=document.createElement('canvas');cv.width=2*W;cv.height=2*Math.ceil(W*.85+H*1.44+12);let q=cv.getContext('2d')
 q.scale(2,2);q.translate(W/2-480,cv.height*.31-270+H*.105)
 if(detail)Q.wall(q,w,h,H,detail);else Q.solid(q,Q.camera(),asset,-w/2,-h/2,w,h,h>w&&['door.closed','shutter.closed','wall.cracked','barrier'].includes(k)?1:0)
 Q.blocks.set(tag,cv)}
 const cv=Q.blocks.get(tag)
 let fade=important.some(([i,j,dep])=>dep<at&&Math.abs(i-a)<(W*.5+12)*z&&d-j>-(W*.28)*z&&d-j<(H*.82+W*.3)*z)
 let list=Q.fade.get(object)||{};Q.fade.set(object,list);let f=list[x+':'+y]??1
 let v=fade?.26:1;f+=Math.sign(v-f)*Math.min(Math.abs(v-f),Q.dt*5);list[x+':'+y]=f
 c.globalAlpha=f;if(furn&&Q.furniture(c,m,b,furn)){c.globalAlpha=1;return}c.drawImage(cv,a-W*.5*z,d-(cv.height*.62+H*.21)*.5*z,W*z,cv.height*.5*z);c.globalAlpha=1
}
Q.draw=(c,w,m,t)=>{
 let p=w.players[0],scene=w.rest?'camp':w.story.scene,map=w.map,z=m.z
 const room=Q.room=Q.visibility(map,p)
 c.setTransform(1,0,0,1,0,0);c.fillStyle='#182026';c.fillRect(0,0,960,540)
 for(let k of Object.keys(Q.pages))if(k.startsWith('sights/'))Q.used.add(k)
 Q.used.add('district.webp');Q.image('district.webp');Q.used.add('legs/courier_unarmed/p00.webp');Q.used.add('furniture.webp');Q.image('furniture.webp')
 const signature=scene+'|'+map.blocks.map(b=>[b.id,b.x,b.y,b.w,b.h,b.style].join(':')).join('|');
 if(Q.map!==map||Q.signature!==signature){Q.signature=signature;Q.count=map.blocks.length;Q.map=map;Q.blocks.clear();Q.floor=document.createElement('canvas');Q.floor.width=map.w;Q.floor.height=map.h
 let g=Q.floor.getContext('2d'),road=/street|flood|yard|checkpoint|camp/.test(scene),cool=/garage|service|short|police|gun/.test(scene)
 g.fillStyle=road?'#343e45':cool?'#606665':'#796d61';g.fillRect(0,0,map.w,map.h)
 for(let y=0;y<map.h;y+=48)for(let x=0;x<map.w;x+=48){
 let q=map.tiles?.[y/48]?.[x/48],a=(x*8+y*7)%13
 g.fillStyle=q?.kind==='walk'?'#717879':'rgba(230,225,210,'+(.08+a*.003)+')';g.fillRect(x,y,47,47)}
 for(let j=0;j<map.w*map.h/105;j++){
 const x=(Math.sin(j*4.89)+1)*map.w*.5,y=(Math.sin(j*19.42)+1)*map.h*.5
 g.fillStyle=j%3?'#10161d12':'#ffe7a411';g.fillRect(x,y,1+j%5,1)}
 if(road){g.fillStyle='#c6bb93';for(let x=0;x<map.w;x+=120)g.fillRect(x,337,53,3)}
 if(scene==='hotel'){g.fillStyle='#7f5547';g.fillRect(0,326,1152,109);g.strokeStyle='#bb9069';g.strokeRect(0,332,1152,97)}
 Q.finishFloor(g,map,scene)
 for(let l of map.lamps||[]){let gl=g.createRadialGradient(l.x,l.y,0,l.x,l.y,170);gl.addColorStop(0,scene==='camp'?'#ffd38c88':/garage|service42|yard44/.test(scene)?'#a6d2e544':'#ffda8552');gl.addColorStop(1,'#ffe4b100');g.fillStyle=gl;g.fillRect(l.x-170,l.y-170,340,340)}
 for(let b of map.blocks){g.save();g.shadowBlur=19;g.shadowColor='#0c11168c';g.shadowOffsetY=9;g.shadowOffsetX=3;g.fillStyle='#171a1a55';g.fillRect(b.x-3,b.y+1,b.w+6,b.h+5);g.restore()}
 }
 c.save();m.floor(c);c.drawImage(Q.floor,0,0)
 if(room.count>1){c.fillStyle='#101d29dc';c.fill(room.mask)}
 let flood=w.story.flags.flood44||{}
 if(scene==='flood44'){c.fillStyle='#559abd66';c.fillRect(565,244,155,232);c.strokeStyle=flood.power?'#283945':'#ffe174';c.lineWidth=4;c.beginPath();c.moveTo(625,247);c.lineTo(661,351);c.lineTo(640,346);c.lineTo(680,466);c.stroke()}
 for(let mark of w.marks||[]){if(!room.show(mark.x,mark.y))continue;c.globalAlpha=Math.min(.75,mark.t/3);c.fillStyle=mark.kind==='bloodstain'?'#652d30':mark.kind==='casing'?'#c7a25e':'#303535';c.beginPath();c.ellipse(mark.x,mark.y,mark.kind==='bloodstain'?8:2.5,mark.kind==='bloodstain'?5:1.5,mark.a||0,0,7);c.fill();}c.restore()
 for(let h of (w.areaMap34===w.map?w.areas34:[])||[]){
 if(!room.show(h.x,h.y))continue
 c.save();c.beginPath()
 for(let j=0;j<64;j++){let ang=j*Math.PI/32,u=Math.cos(ang),v=Math.sin(ang),r=h.r
 for(let b of map.blocks){let d=HB.rectHit(h.x,h.y,u*h.r,v*h.r,b);if(d>=0&&d<1)r=Math.min(r,d*h.r)}
 c.lineTo(...m.at(h.x+u*r,h.y+v*r))}
 c.closePath();c.clip();Q.acid(c,m,h.x,h.y,h.r,h.kind,Math.min(1,h.t*4),h.max-h.t);c.restore()}
 for(let e of w.enemies)if(e.hp>0&&e.pattern==='windup'&&room.show(e.x,e.y)){
 let {x,y,r,role,chargeAngle:angle}=e
 if(['brute','tank'].includes(role)){
 c.save();m.floor(c);c.translate(x,y);c.rotate(angle||0)
 c.fillStyle='#e18b5045';c.strokeStyle='#f7b269';c.lineWidth=2;c.setLineDash([9,5]);c.fillRect(0,-r,263.5,2*r);c.strokeRect(0,-r,263.5,2*r)
 c.setLineDash([]);for(let j=45;j<258;j+=42){c.beginPath();c.moveTo(j,-r*.65);c.lineTo(j+13,0);c.lineTo(j,r*.65);c.stroke()}
 c.restore()
 }else if(role==='screamer'){Q.acid(c,m,x,y,140,'scream',.76)}
 else if(Number.isFinite(e.targetX))Q.acid(c,m,e.targetX,e.targetY,role==='bloater'?88:68,'charge',.85)
 }
 let list=[],imp=[],near=w.near(p)
 if(near&&!room.show(near.x,near.y)&&Math.hypot(near.x-p.x,near.y-p.y)>60)near=null
 function add(o){let v=o.e||o.p||o.n;if(!o.p&&!room.show(v.x,v.y))return;list.push({...o,at:m.depth(v.x,v.y)})}
 add({p});if(Q.production&&Q.controls48)for(const q of Q.controls48(w))if(room.show(q.x,q.y))list.push({control48:q,at:m.depth(q.x,q.y)});for(let v of [p,near])if(v)imp.push([...m.at(v.x,v.y),m.depth(v.x,v.y)])
 const dog49=Q.production&&HB.Dialogue49?.dogVisible(w);if(dog49&&room.show(dog49.x,dog49.y))list.push({dog49,at:m.depth(dog49.x,dog49.y)});
 for(let e of w.enemies)add({e})
 for(let e of w.corpses)add({e,dead:true})
 if(w.rest&&Q.production&&HB.Episode47?.active(w)&&HB.Episode47.def(w)){const roster=HB.Episode47.roster(w);for(const [i,id] of roster.slice(0,4).entries()){const x=225+(i%2)*195,y=145+Math.floor(i/2)*110;add({n:{x,y,model:({localElder:'elder',child:'kid'}[id]||id),key:'Sit'}});}}
 for(let v of (w.rest?[]:w.party37||[]))if(v.status==='active')add({n:{...v,model:v.id==='elder'?'elder':'guest',source:v,key:v.hp?(v.moving48?'Walk':'Idle'):'Sit'}})
 for(let [model,x,y] of HB3.scenes[scene]?.cast||[]){
 if((scene==='checkpoint45'&&model==='elder'&&flood.sharedElder47)||scene==='lobby'&&w.story.flags.elder||scene==='hotel'&&(w.story.flags.injuredResolved||!['help','pistol','equipPistol','injuredChoice','mercy'].includes(w.story.phase))||scene==='flood44'&&flood.joined||scene==='checkpoint45'&&!flood.joined||scene==='clinic41b'&&w.story.flags.lesson45?.clinic===3)continue
 add({n:{model,x,y,key:model==='elder'||model==='injured'?'Sit':'Idle'}})}
 if(scene==='short44'&&flood.child)add({n:{...flood.child,model:'kid',key:flood.child.mode==='follow'?'Walk':'Work'}})
 if(scene==='flood44'&&flood.joined)for(let n of flood.locals||[])add({n:{...n,model:n.kind==='child'?'kid':'elder',source:n,key:n.moving48?'Walk':'Idle'}})
 for(let b of map.blocks){
 if(['furniture','bed','desk','sofa'].includes(b.kind)&&!room.show(b.x+b.w/2,b.y+b.h/2))continue
 let wall=b.kind==='wall'||(b.kind==='building'&&!Q.decoration(b,scene)),nx=wall?Math.ceil(b.w/52):1,ny=wall?Math.ceil(b.h/52):1
 if(['door','gate','cracked'].includes(b.style))nx=ny=1
 for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){
 let x=b.x+b.w*i/nx,y=b.y+b.h*j/ny,W=b.w/nx,H=b.h/ny
 list.push({b:{...b,x,y,w:W,h:H},object:b,at:m.depth(x+W/2,y+H/2)})}}
 if(scene==='camp'){Q.solid(c,m,Q.modules.tent,262,80,104,91);Q.fx(c,'fire_burst',...m.at(145,200,18),t%.45,z*66)}
 for(let v of [...w.loot,...w.itemDrops]){
 if(!room.show(v.x,v.y))continue
 let [x,y]=m.at(v.x,v.y),im=Q.image('items/drop/'+(v.item?.kind|| (v.kind==='heal'?'med':'ammo'))+'.png')
 if(im.naturalWidth)c.drawImage(im,x-17*z,y-19*z,34*z,34*z)}
 for(let o of map.portals||[])if(!Q.production&&w.portalAllowed(o.id)&&room.portal(o)){let [x,y]=m.at(o.x,o.y);c.strokeStyle='#f6c777';c.lineWidth=2;c.beginPath();c.ellipse(x,y,10*z,6*z,0,0,7);c.stroke()}
 for(let o of list.sort((a,b)=>a.at-b.at))if(o.b)Q.segment(c,m,o.b,scene,o.at,o.object,imp);else if(o.control48)Q.control48(c,m,o.control48);else if(o.dog49)HB.Dialogue49.drawDog(c,...m.at(o.dog49.x,o.dog49.y),z);else {c.save();if(o.dead)c.globalAlpha=HB.corpseAlpha(o.e,w.tick);Q.drawActor(c,m,w,o,t);c.restore();}
 if(p.grenadeHeld){let {points,end}=HB.throwPreview(w,p);c.beginPath();for(let v of points)c.lineTo(...m.at(v.x,v.y,v.z));c.strokeStyle='#f0df8f';c.lineWidth=2;c.stroke();Q.acid(c,m,end.x,end.y,HB.throwRadius(p),'charge',.38)}
 for(let g of w.grenades){if(!room.show(g.x,g.y))continue;let [x,y]=m.at(g.x,g.y);c.fillStyle='#1118';c.fillRect(x-4,y-2,9,4);let icon=Q.image('items/drop/'+(g.kind||'grenade')+'.png');if(icon.naturalWidth){let [u,v]=m.at(g.x,g.y,g.z);c.drawImage(icon,u-9,v-9,18,18)}}
 for(let shot of w.shots){
 if(!shot.origin)continue
 let birth=shot.origin;Q.traces.set(shot,birth)
 let age=Math.max(0,w.tick-birth.t),f=Math.max(0,1-2/(1+age))
 let start={x:birth.x+f*(shot.x-birth.x),y:birth.y+f*(shot.y-birth.y),h:(birth.h||0)+f*((shot.h||0)-(birth.h||0))}
 if(Q.visibleTrail52){start=Q.visibleTrail52(room,start,shot);if(!start)continue;}
 let head=m.at(shot.x,shot.y,shot.h),origin=m.at(start.x,start.y,start.h)
 c.strokeStyle='#ffe2a3';c.beginPath();c.moveTo(...origin);c.lineTo(...head);c.stroke()
 }
 for(let fx of w.fx.slice(-64)){
 if(!room.show(fx.x,fx.y)&&!(fx.kind==='muzzle'&&Math.hypot(fx.x-p.x,fx.y-p.y)<35)&&!(fx.kind==='impact'&&Number.isFinite(fx.a)&&[9,16].some(d=>room.show(fx.x+d*Math.cos(fx.a),fx.y+d*Math.sin(fx.a)))))continue;
 let age=(fx.max||1)-fx.t;if(fx.kind==='blood'&&age<(fx.delay||0))continue;
 const [x,y]=m.at(fx.x,fx.y,fx.h||0),angle=fx.a||0,[ax,ay]=m.at(fx.x+Math.cos(angle),fx.y+Math.sin(angle),fx.h||0),rot=Math.atan2(ay-y,ax-x);
 if(fx.kind==='muzzle'){Q.fx(c,'muzzle',x,y,age,({1:48,2:76,3:39,5:43,6:67}[fx.slot]||48)*z,rot);continue;}
 let id=fx.asset||({gunSmoke:'barrel',impact:({metal:'metal',wood:'wood',glass:'glass',soil:'soil'}[fx.surface]||'concrete'),explosion:'blast',slash:'arc',blastHit:'hit'})[fx.kind]||fx.kind;
 let size=fx.kind==='blood'?Math.max(22,Math.min(92,fx.width||42)):fx.kind==='explosion'?128:fx.kind==='gunSmoke'?48:fx.kind==='slash'?82:fx.kind==='smoke'?Math.min(150,(fx.r||45)*2):48;
 if(fx.kind==='blood')age-=fx.delay||0;
 if(fx.kind==='fragment'&&Number.isFinite(fx.ex+fx.ey)){const end=m.at(fx.ex,fx.ey);c.save();c.strokeStyle='#e7bc8288';c.lineWidth=1.2;c.beginPath();c.moveTo(x,y);c.lineTo(x+(end[0]-x)*Math.min(1,age*7),y+(end[1]-y)*Math.min(1,age*7));c.stroke();c.restore();}
 else Q.fx(c,id,x,y,age,size*z,rot);
 }
 if(Q.night){c.fillStyle='#15284863';c.fillRect(0,0,960,540)}
 if(Q.production&&Q.light46?.amount&&Q.light48){Q.light48(c,w,m,Q.light46.renderer,Q.light46.amount)}else if(Q.production&&Q.light46?.amount){const {renderer,amount}=Q.light46,d=renderer.dc;d.save();d.setTransform(1,0,0,1,0,0);d.globalCompositeOperation='source-over';d.clearRect(0,0,960,540);d.fillStyle=`rgba(6,12,22,${amount})`;d.fillRect(0,0,960,540);m.floor(d);d.globalCompositeOperation='destination-out';for(const l of map.lamps||[])if(Math.hypot(l.x-p.x,l.y-p.y)<900)renderer.lightClip(d,l.x,l.y,145,map.blocks,()=>renderer.radial(d,l.x,l.y,145,.8));renderer.lightClip(d,p.x,p.y,120,map.blocks,()=>renderer.radial(d,p.x,p.y,120,.96));d.restore();c.drawImage(renderer.dark,0,0);}

 c.font='bold 13px Malgun Gothic'
 if(near){const xx=near.kind==='furniture'?HB.clamp(p.x,near.x,near.x+near.w):near.x,yy=near.kind==='furniture'?HB.clamp(p.y,near.y,near.y+near.h):near.y;let [x,y]=m.at(xx,yy,32);c.fillStyle='#111b22';c.fillRect(x-13,y-15,27,21);c.fillStyle='#ffdc97';c.fillText('[F]',x-9,y)}
 if(Q.production){if(p.action?.aimSource==='mouse'&&p.target&&!p.grenadeHeld&&!w.rest){const r=HB.pose(p),[x,y]=m.at(p.target.x,p.target.y,r.quarter?r.muzzle.h:0);c.strokeStyle='#dbe4d6';c.lineWidth=1;c.beginPath();c.moveTo(x-7,y);c.lineTo(x-3,y);c.moveTo(x+3,y);c.lineTo(x+7,y);c.moveTo(x,y-7);c.lineTo(x,y-3);c.moveTo(x,y+3);c.lineTo(x,y+7);c.stroke();}}else{c.fillStyle='#121a21dd';c.fillRect(14,13,154,107);let r=Math.min(138/map.w,80/map.h)
 c.save();c.translate(22,19);c.scale(r,r);c.fillStyle='#808d93';for(let b of map.blocks)if(['wall','building'].includes(b.kind))c.fillRect(b.x,b.y,b.w,b.h)
 c.fillStyle='#f2b55c';for(let b of map.blocks)if(b.style==='door')c.fillRect(b.x,b.y,b.w,b.h);c.fillStyle='#73ffcf';c.fillRect(p.x-25,p.y-25,50,50);c.restore()
 c.fillStyle='#e8eee5';c.fillText(map.name||scene,21,112,139)
 c.fillStyle='#111a21dd';c.fillRect(550,13,395,37);c.fillStyle='#ffdb99';c.fillText(w.objective()||scene,563,37,369)
 c.fillStyle='#101a21dc';c.fillRect(14,495,931,33);c.fillStyle='#e6e6db';c.fillText('HP '+Math.ceil(p.hp)+'     '+(HB.storyUnarmed36(p)?'맨손':HB.WEAPONS[p.slot]?.name)+'   '+(p.ammo?.[p.slot]?.mag??'')+'     '+(w.bark?.until>w.storyClock?w.bark.text:w.notice||''),25,517,894)
 }if(Q.err.length){c.fillStyle='#ffd057';c.fillText('로딩 실패 · '+Q.err.at(-1),188,31)}
 if(Q.frameTick!==w.tick){
 Q.frameTick=w.tick
 if(w.tick%120===0){
 Q.retire=Object.keys(Q.pages).filter(k=>k.endsWith('.webp')&&!k.startsWith('materials52/')&&!Q.used.has(k))
 Q.used.clear()
 }
 // Stagger large image releases across ticks. Never retire a page that came back into view.
 for(let i=0;i<2&&Q.retire?.length;i++){
 const k=Q.retire.pop()
 if(!Q.used.has(k))delete Q.pages[k]
 }
 }
}
Q.casings=new WeakMap();Q.traces=new WeakMap();Q.used=new Set();Q.dt=1/60



