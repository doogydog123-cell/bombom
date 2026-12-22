'use strict'
// Opt in per sandbox world. This module never edits the supplied game.
;(()=>{
const worlds=new WeakMap(),legacyPose=HB.pose,baseMove=HB.updateMove,basePlan=HB.throwPlan
Q.legacyPose=legacyPose
Q.bindWorld=(w,enabled=true)=>{for(const p of w.players)if(enabled)worlds.set(p,w);else worlds.delete(p)}
const cos35=Math.cos(35*Math.PI/180)
Q.activeShot=(p,w)=>p.lastShot?.quarter&&p.lastShot.tick===w.tick&&p.slot===p.lastShot.slot&&p.fireTime>0
// Advance visual gait exactly once at the simulation boundary, independent of RAF.
HB.updateMove=(w,p,...rest)=>{
 baseMove(w,p,...rest)
 if(worlds.get(p)===w)Q.phase(p,Q.player(p,0).loc,(w.tick+1)/60)
}
function pair(p,clip,a,time,angle=p.aim){
 const bot=Q.data['legs/courier_unarmed']
 if(!bot||!a?.animations[clip])return null
 const loc=Q.player(p,0).loc,phase=Q.gait.get(p)?.phase||0
 const lower=Q.sample(bot,loc,phase*bot.animations[loc].duration,p.walking?p.moveAngle:angle)
 const upper=Q.sample(a,clip,time,angle)
 const rise=(upper.f.waistPx[1]-lower.f.waistPx[1])*a.displayFramePx/256/cos35
 const world=name=>{
 const v=upper.f.origin3D[name];if(!v)return
 return {x:p.x+v[0],y:p.y+v[1],h:v[2]+rise}
 }
 return {bot,lower,upper,a,rise,world}
}
Q.attitude=(p,angle=p.aim,id=HB3.slots[p.slot])=>pair(p,(p.crouch||p.crouched)?'CrouchAim':'Aim',Q.data['sights/'+id],0,angle)
Q.aimInput=(p,m,mouse,slot)=>{
 let [x,y]=m.inv(...mouse),a=Math.atan2(y-p.y,x-p.x),id=HB3.slots[slot||p.slot];
 const initial=Q.attitude(p,a,id);if(!initial)return {x,y,a};
 ;[x,y]=m.inv(...mouse,initial.world('muzzle').h);a=Math.atan2(y-p.y,x-p.x);
 const r=Q.attitude(p,a,id).world('muzzle'),d=Math.hypot(x-p.x,y-p.y),offset=(r.y-p.y)*Math.cos(a)-(r.x-p.x)*Math.sin(a);
 if(d>12)a-=Math.asin(Math.min(.92,Math.max(-.92,offset/d)));
 // Search nearby pre-rendered 64-direction poses using the actual art's projected barrel axis.
 // Keep exact cursor-plane target; close-range aim retains the original stable fallback.
 if(d<95)return {x,y,a};
 const N=initial.upper.sp.directions.length,step=Math.PI*2/N,center=Math.round(a/step),candidates=[];
 for(let j=-3;j<=3;j++){
  const heading=(center+j)*step,pose=Q.attitude(p,heading,id),mu=pose.world('muzzle'),[tx,ty]=m.inv(...mouse,mu.h),f=pose.upper.f;
  const dx=tx-mu.x,dy=ty-mu.y,ray=Math.atan2(dy,dx),gap=Math.abs(Math.atan2(Math.sin(ray-heading),Math.cos(ray-heading)));
  if(gap>.30||dx*Math.cos(heading)+dy*Math.sin(heading)<10)continue;
  const [u,v]=m.at(mu.x,mu.y,mu.h),sx=mouse[0]-u,sy=mouse[1]-v,bx=f.sockets.muzzle[0]-f.sockets.breech[0],by=f.sockets.muzzle[1]-f.sockets.breech[1];
  const error=Math.abs(Math.atan2(bx*sy-by*sx,bx*sx+by*sy));candidates.push({x:tx,y:ty,a:heading,error,score:error+.18*gap});
 }
 candidates.sort((a,b)=>a.score-b.score);return candidates[0]||{x,y,a};
}
Q.sightPose=(p,w,r,release=false)=>{
 // Recompute the cursor plane after this tick's movement and stance change.
 if(release&&p.action?.quarterPointer){
 const ptr=p.action.quarterPointer,cam=Q.camera(35,p.x,p.y,ptr.zoom)
 const q=Q.aimInput(p,cam,ptr.xy,p.slot)
 p.aim=q.a;p.aimDir=HB.direction(q.a)
 const arm=Q.attitude(p)
 if(arm){const [x,y]=cam.inv(...ptr.xy,arm.world('muzzle').h);p.target={x,y}}
 }
 const a=Q.attitude(p);if(!a||p.hp<=0||HB.storyUnarmed36(p))return r
 const muzzle=a.world('muzzle'),t=p.target
 let barrel=p.aim
 if(t&&Number.isFinite(t.x+t.y)){
 let dx=t.x-muzzle.x,dy=t.y-muzzle.y
 if(dx*Math.cos(p.aim)+dy*Math.sin(p.aim)>10&&Math.abs(Math.sin(Math.atan2(dy,dx)-p.aim))<.35)barrel=Math.atan2(dy,dx)
 }
 if(release)Q.fired.set(p,{...a,tick:w.tick,x:p.x,y:p.y,slot:p.slot})
 return {...r,muzzle,barrel,quarter:true,frame:a.upper.i,direction:a.upper.d,sockets:{...r.sockets,muzzle,eject:a.world('eject')}}
}
Q.fired=new WeakMap()
HB.pose=p=>{
 const r=legacyPose(p),w=worlds.get(p)
 if(!w||p.throwPending||p.grenadeHeld||p.meleeTime>0||p.dashTime>0||p.reload>0)return r
 if(Q.activeShot(p,w)){
 const {x,y,h,angle}=p.lastShot,muzzle={x,y,h}
 return {...r,quarter:true,muzzle,barrel:angle,sockets:{...r.sockets,muzzle}}
 }
 return Q.sightPose(p,w,r)
}
Q.release=(w,p)=>worlds.get(p)===w?Q.sightPose(p,w,legacyPose(p),true):legacyPose(p)
Q.cover=(w,p,r)=>{
 if(!r.quarter)return HB.muzzleBlock(w,p,r)
 const dx=r.muzzle.x-p.x,dy=r.muzzle.y-p.y
 let t=Infinity,hit
 for(const b of w.map.blocks){const n=HB.rectHit(p.x,p.y,dx,dy,b);if(n<=1&&n<t){t=n;hit=b}}
 return hit?{x:p.x+dx*t,y:p.y+dy*t,h:r.muzzle.h,t,hit}:null
}
Q.lastFire=(w,p,r,cover)=>{
 let x={x:r.muzzle.x,y:r.muzzle.y,angle:r.barrel,frame:r.frame}
 if(r.quarter)Object.assign(x,{quarter:true,h:r.muzzle.h,slot:p.slot,d:r.direction,tick:w.tick,cover:cover?{x:cover.x,y:cover.y,h:cover.h}:null})
 return x
}
Q.spawn=(w,p,r)=>{
 if(!r.quarter)return {}
 let origin=Object.freeze({x:r.muzzle.x,y:r.muzzle.y,h:r.muzzle.h,t:w.tick})
 return {origin,h:origin.h}
}
// Quarter gameplay uses the existing ground collision radius as a vertical body.
// No -9/-40 sprite pixels in the XY broadphase. Ground walls remain solid at all heights.
Q.intersection=(shot,x,y,dx,dy,e)=>shot.origin?HB.circleHit(x,y,dx,dy,e,e.r):HB.bodyHit(x,y,dx,dy,e)
Q.closeHit=(w,p,r,angle,reach,blocked)=>{
 if(!r.quarter)return HB.nearShot35(w,p,r,angle,reach,blocked)
 if(blocked)return null
 let dx=r.muzzle.x-p.x,dy=r.muzzle.y-p.y,nearest=Infinity,best=null
 for(const e of w.enemies){
 if(e.hp<=0||(e.x-p.x)*dx+(e.y-p.y)*dy<=0)continue
 let u=HB.circleHit(p.x,p.y,dx,dy,e,e.r)
 if(u<=1&&u<nearest){nearest=u;best=e}
 }
 return best
}
Q.nearOrigin=(p,r,angle,reach)=>r.quarter?[p.x,p.y]:[r.muzzle.x-Math.cos(angle)*Math.min(reach,48),r.muzzle.y-Math.sin(angle)*Math.min(reach,48)]
// Preserve fuse, speed and bounce rules. Use the same release pose as frame five in the upper layer.
HB.throwPlan=(p,charge,target)=>{
 const plan=basePlan(p,charge,target)
 if(!worlds.has(p))return plan
 const angle=Math.atan2(plan.raw.y-p.y,plan.raw.x-p.x)
 const arm=pair(p,'GrenadeThrow',Q.data['arms/courier'],5/12,angle)
 if(!arm)return plan
 const a=arm.world('throw'),dx=plan.raw.x-a.x,dy=plan.raw.y-a.y,l=Math.hypot(dx,dy)
 const dist=Math.min(l,plan.max),flight=.38+dist/900,v=dist/(l||1)
 return {...plan,start:{x:a.x,y:a.y},x:a.x+dx*v,y:a.y+dy*v,dist,limited:l>plan.max,flight,z:a.h,vx:dx*v/flight,vy:dy*v/flight,vz:(325*flight*flight-a.h)/flight}
}
Q.throwAngle=(p,target)=>Math.atan2(target.y-p.y+(worlds.has(p)?0:23),target.x-p.x)
})()
