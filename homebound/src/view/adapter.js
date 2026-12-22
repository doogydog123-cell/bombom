/* HOMEBOUND Asset Studio | Canvas playback and socket projection. No global game mutation. */
(function(root){
'use strict';
function create(data,base='',external=null){
 const step=2*Math.PI/data.directions.length,images=new Map(),unit=data.displayFramePx/data.framePx[0],pivot=data.pivotPx;
 function image(f,key){
   const name=f.art?.[key]?.[0]||data.pages?.[f.page]?.[key];if(!name)return null;
   if(external&&external.has(name))return external.get(name);
   if(!images.has(name)){
     const obj=new Image();obj.src=base+name;images.set(name,obj);
     if(images.size>24)images.delete(images.keys().next().value);
   }
   return images.get(name);
 }
 const index=a=>((Math.round(a/step)%data.directions.length)+data.directions.length)%data.directions.length;
 function at(key,dir,frame){
    const a=data.animations[key];
    if(!a)throw Error('Unknown animation '+key);
    const n=Math.floor(Math.max(0,frame));
    return a.directions[index(dir)][a.loop?n%a.frames:Math.min(n,a.frames-1)];
 }
 function sample(p,key,frame,opts={}){
   const a=data.animations[key],angle=p.aim||0,move=p.moveAngle??angle;
   if(frame==null)frame=(p.walking&&['Walk','Run','Strafe'].includes(key))?(p.phase??p.walkFrame??0)*a.frames/8:0;
   const i=a.loop?Math.floor(Math.max(0,frame))%a.frames:Math.min(a.frames-1,Math.floor(Math.max(0,frame)));
   const top=at(key,angle,i),legsKey=opts.legsClip||key;
   const legs=(opts.legsAtlas?.at||at)(legsKey,move,opts.legsFrame??i);
   const split=!!(opts.split&&(top.split||top.art?.upper)&&(legs.art?legs.art.lower:legs.split)&&!opts.bare);
   let delta=split&&opts.continuous?(angle-Math.round(angle/step)*step):0;
   const waist=top.sockets.waist||pivot,anchor=split?(legs.sockets.waist||waist):waist;
   function point([x,y],d=delta,lower=false){
     if(lower)return {x:p.x+(x-pivot[0])*unit,y:p.y+(y-pivot[1])*unit};
     const dx=x-waist[0],dy=y-waist[1],c=Math.cos(d),s=Math.sin(d);
     return {x:p.x+(anchor[0]+dx*c-dy*s-pivot[0])*unit,y:p.y+(anchor[1]+dx*s+dy*c-pivot[1])*unit};
   }
   let barrel=angle;
   if(split&&opts.align&&top.sockets.muzzle&&top.sockets.breech){
      const m=top.sockets.muzzle,b=top.sockets.breech,base=Math.atan2(m[1]-b[1],m[0]-b[0]);
      if(p.target){
        const origin=point(waist),dx=p.target.x-origin.x,dy=p.target.y-origin.y,len=Math.hypot(dx,dy);
        const off=((m[1]-waist[1])*Math.cos(base)-(m[0]-waist[0])*Math.sin(base))*unit;
        if(len>Math.max(8,Math.abs(off)+1))barrel=Math.atan2(dy,dx)-Math.asin(off/len);
      }
      delta=Math.atan2(Math.sin(barrel-base),Math.cos(barrel-base));
   }
   const sockets={};
   for(const [k,q] of Object.entries(top.sockets))sockets[k]=point(q);
   if(split)for(const k of ['footL','footR'])if(legs.sockets[k])sockets[k]=point(legs.sockets[k],0,true);
   const zones={};
   if(opts.zones)for(const k of new Set([...Object.keys(top.zones||{}),...Object.keys(legs.zones||{})])){
      const low=split&&k.startsWith('leg');
      zones[k]=((low?legs:top).zones?.[k]||[]).map(([x,y,X,Y,r])=>[point([x,y],delta,low),point([X,Y],delta,low),r*unit]);
   }
   return {top,leg:legs,legs,split,delta,waist,anchor,barrel,point,pivot,unit,key,zones,sockets,events:a.events[i]||[],frame:i,dir:index(angle),moveDir:index(move),opts,x:p.x,y:p.y};
 }
 function draws(r){
   const out=[],o=r.opts;
   if(r.split&&!(o.hide||[]).includes('legs'))out.push([r.legs,'lower',false]);
   if(o.hide?.includes('upper')&&r.split)return out;
   if(o.bare&&(r.top.bare||r.top.art?.bare))out.push([r.top,'bare',false]);
   else if(o.layers&&data.layers?.length){
     for(const name of o.layers)if(!(r.split&&name==='legs')&&!(o.hide||[]).includes(name))out.push([r.top,name,true]);
   }else out.push([r.top,r.split?'upper':'full',true]);
   return out;
 }
 function draw(ctx,r){
    const list=draws(r).map(([f,key,rot])=>[f,image(f,key),rot,key]);
    if(list.some(([,im])=>im&&(!im.complete||!im.naturalWidth)))return false;
    ctx.save();ctx.translate(r.x,r.y);ctx.scale(unit,unit);ctx.translate(-pivot[0],-pivot[1]);
    for(const [f,im,rot,key] of list){
       if(!im)continue;
       ctx.save();
       if(rot&&r.split){ctx.translate(...r.anchor);ctx.rotate(r.delta);ctx.translate(-r.waist[0],-r.waist[1]);}
       if(f.art)ctx.drawImage(im,...f.art[key].slice(1));
       else ctx.drawImage(im,...f.rect,0,0,...data.framePx);ctx.restore();
    }
    ctx.restore();return true;
 }
 function ready(r){return Promise.all(draws(r).map(([f,key])=>image(f,key)?.decode()));}
 function player(ctx,p,opts={}){
    const key=opts.clip||((p.walking&&data.animations.Walk)?'Walk':'Idle');
    if(!data.animations[key])return null;
    const r=sample(p,key,opts.frame,{split:true,continuous:true,...opts});
    return draw(ctx,r)?r:null;
 }
 // Call once per simulation interval (previous, now], starting at previous=-1.
 function eventsBetween(key,previous,now){
    const a=data.animations[key],events=[];
    const from=Math.max(0,Math.floor(previous*a.fps)+1);
    const until=Math.min(Math.floor(now*a.fps),a.loop?Infinity:a.frames-1);
    if(!Number.isFinite(from)||!Number.isFinite(until))throw RangeError('Non-finite time');
    for(let i=from;i<=until;i++){
       const frame=i%a.frames;
       for(const event of a.events[frame]||[])events.push({event,frame,time:i/a.fps});
    }
    return events;
 }
 return {data,unit,index,at,sample,draw,ready,player,eventsBetween};
}
root.HBAtlas={create};
})(typeof window!=='undefined'?window:globalThis);
