'use strict';
// YAR12 adapter. No damage, collision, random stream or inventory ownership.
HB.Art={ready:false,images:new Map(),atlases:{},data:HB.COURIER};
// YAR68: bounded image requests, bounded retry, optional visual-only failures.
HB.Art.loadImage68=async function(src){
 let error;
 for(let attempt=0;attempt<3;attempt++){
   if(attempt)await new Promise(r=>setTimeout(r,Math.min(1000,350*attempt)));
   const im=new Image();let timer;
   try{
     im.src=src;
     await Promise.race([im.decode(),new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('이미지 응답 시간 초과')),12000);})]);
     return im;
   }catch(e){error=e;}finally{clearTimeout(timer);}
 }
 throw error;
};
HB.Art.load=async function(){
 const entries=Object.entries(HB.COURIER_IMAGES);let cursor=0,loaded=0,fatal=null;
 const progress=document.getElementById('loadStatus66');this.ready=false;this.images.clear();this.atlases={};this.warnings68=[];
 const worker=async()=>{
   while(!fatal&&cursor<entries.length){
     const [name,src]=entries[cursor++];
     try{this.images.set(name,await this.loadImage68(src));}
     catch(e){
       const message='이미지 파일: '+name+' ('+src.slice(0,120)+')';
       if(name.startsWith('fx/')){this.warnings68.push(message);console.warn(message+' · 선택 효과 생략 또는 대체',e);}
       else{fatal=Error(message+' · 3회 시도 실패');return;}
     }
     loaded++;if(progress&&!fatal)progress.textContent=`캐릭터 및 효과 에셋 준비 중… ${loaded}/${entries.length}`+(this.warnings68.length?` · 대체 ${this.warnings68.length}`:'');
   }
 };
 await Promise.all(Array.from({length:Math.min(6,entries.length)},worker));
 if(fatal)throw fatal;
 for(const [id,d] of Object.entries(HB.SPRITES))this.atlases[id]=HBAtlas.create(d,'',this.images);
 HB.Move=HBMove.create({spec:HB.MOVE_SPEC,move:HB.MOVE_DATA,standing:HB.SPRITES,images:this.images});
 this.ready=true;
};
HB.clipFrame=(key,t)=>{const a=HB.COURIER.animations[key],i=Math.max(0,Math.floor(t*a.fps+1e-7));return a.loop?i%a.frames:Math.min(i,a.frames-1)};
HB.pose=function(p){
 const set=HB.Art.atlases,main=set.courier;
 let loc=!p.walking?'Idle':p.speed>225?'Run':Math.abs(Math.cos(p.moveAngle-p.aim))<.55?'Strafe':'Walk';
 let key=p.hp<=0?'Death':p.throwPending?'GrenadeThrow':p.grenadeHeld?(p.chargeTime<.5?'GrenadePrepare':'GrenadeCharge'):p.meleeTime>0?'Melee':p.reload>0?'Reload':p.fireTime>0?'Fire':p.dashTime>0?'Dash':p.hitTime>0?'Hit':p.action?.fire&&!p.walking?'Aim':loc;
 const variant=set[({2:'courier_shotgun',3:'courier_pistol',4:'courier_bat'})[p.slot]];
 let art=main;
 if(variant){
   if(variant.data.animations[key])art=variant;
   else if(['Walk','Run','Strafe','Aim'].includes(key)){art=variant;key=art.data.animations.Aim?'Aim':'Idle'}
 }
 const a=art.data.animations[key];
 let t=p.animClock||0;
 if(key==='Fire')t=(p.fireDuration-p.fireTime)/p.fireDuration*(5/12);
 if(key==='Reload')t=(1-p.reload/(p.reloadMax||HB.WEAPONS[p.slot].reload))*11/12;
 if(key==='GrenadeThrow')t=p.throwPending.elapsed;
 if(key==='GrenadePrepare')t=p.chargeTime;
 if(key==='GrenadeCharge')t=p.chargeTime-.5;
 if(key==='Melee')t=p.meleeElapsed;
 if(key==='Dash')t=(.18-p.dashTime)/.18*5/12;
 if(key==='Hit')t=.42-p.hitTime;
 if(key==='Death')t=p.deathAge||0;
 const gunAction=!['GrenadePrepare','GrenadeCharge','GrenadeThrow','Melee','Death','Dash','Hit','Reload'].includes(key)&&p.slot!==4;
 const phase=p.walking?(p.phase||0)*main.data.animations[loc].frames/8:(p.animClock||0)*12;
 const frame=(key===loc&&art===main)?phase:t*a.fps;
 const r=art.sample({...p,moveAngle:p.walking?p.moveAngle:p.aim},key,Math.max(0,frame+1e-7),{
    split:true,continuous:true,legsAtlas:main,legsClip:loc,legsFrame:phase,align:gunAction,zones:!!p.debugZones
 });
 const grip=r.sockets.gripR||r.sockets.handR||r.sockets.waist;
 const muzzle=r.sockets.muzzle||r.sockets.tip||grip;
 return Object.assign(r,{loc,art,rifle:p.slot===1&&gunAction,gunAction,muzzle,grip,throwing:r.sockets.throw||r.sockets.handR});
};
HB.Art.draw=function(c,p){
 const r=HB.pose(p);c.save();c.fillStyle='rgba(0,0,0,.38)';c.beginPath();c.ellipse(p.x,p.y+2,16,7,0,0,Math.PI*2);c.fill();c.restore();
 r.art.draw(c,r);return r;
};
HB.Art.enemy=function(c,e,now,dead=false){
 const id=e.kind==='runner'?'runner':['walker_road','walker_medic','walker_dock'][(e.id||0)%3],art=this.atlases[id];
 if(!art)return false;
 const key=dead?'Death':e.hitFx>0?'Hit':(e.token||e.attack>.38)?'Attack':!e.moving?'Idle':e.kind==='runner'&&e.active?'Run':'Walk';
 const t=dead?Math.max(0,now-(e.born||0))/60:key==='Attack'?(e.token?Math.max(0,(e.kind==='runner'?.22:.38)-e.token.time):.9-e.attack+.38):key==='Hit'?.35-e.hitFx:(now+17*(e.id||0))/60;
 const pose=art.sample({x:e.x,y:e.y,aim:(dead?e.a:e.aim)||0},key,t*12);
 c.save();if(!dead){c.fillStyle='#0005';c.beginPath();c.ellipse(e.x,e.y+1,13,6,0,0,Math.PI*2);c.fill()}
 if(dead)c.globalAlpha=HB.corpseAlpha(e,now);
 art.draw(c,pose);
 if(!dead&&e.flash>0){c.globalCompositeOperation='lighter';c.globalAlpha=.45;art.draw(c,pose)}
 c.restore();
 if(!dead&&e.active&&e.hp<e.max){c.fillStyle='#542c2d';c.fillRect(e.x-12,e.y-66,24,3);c.fillStyle='#c9826c';c.fillRect(e.x-12,e.y-66,24*e.hp/e.max,3)}
 return true
};
HB.Art.fx=function(c,k,x,y,progress,width,angle=0,alpha=1){
 let d=HB.EFFECTS.sheets[k],p=HB.EFFECTS.particles[k];if(!d)return;
 let im=this.images.get('fx/'+d.image);if(!im&&['wood','metal','glass','soil'].includes(k)){d=HB.EFFECTS.sheets.concrete;p=HB.EFFECTS.particles.concrete;im=this.images.get('fx/'+d.image);}if(!im)return;
 const f=HB.clamp(Math.floor(progress*d.frames),0,d.frames-1),n=d.framePx;
 c.save();c.translate(x,y);c.rotate(angle);c.globalAlpha*=alpha;c.globalCompositeOperation=p.blend;
 c.drawImage(im,(f%d.columns)*n,Math.floor(f/d.columns)*n,n,n,-width/2,-width/2,width,width);c.restore()
};
HB.Art.projectile=function(c,g){
 const art=this.atlases.grenade,pose=art.sample({x:g.x,y:g.y-HB.visualZ(g),aim:g.t*14},'Idle',0);
 c.save();c.translate(g.x,g.y-HB.visualZ(g));c.scale(.24,.24);c.translate(-g.x,-(g.y-HB.visualZ(g)));art.draw(c,pose);c.restore()
};
HB.visualZ=g=>g.z-24*Math.max(0,1-(2.35-g.t)/.38);
HB.Art.impact=function(c,f){
 const u=1-f.t/f.max,a=f.a||0;
 if(f.kind==='blast'){this.fx(c,'blast',f.x,f.y,u,200);this.fx(c,'shock',f.x,f.y,u,253);return true}
 if(f.kind==='gunSmoke'){this.fx(c,'smoke',f.x,f.y,u,43,a,.5);return true}if(f.kind==='smoke'){this.fx(c,'smoke',f.x,f.y,u,150);return true}
 if(f.kind==='muzzle'){this.fx(c,'muzzle',f.x,f.y,u,({1:61,2:105,3:43,5:46,6:91}[f.slot]||61),a);return true}
 if(f.kind==='slash'){this.fx(c,'arc',f.x,f.y-19,u,143,a);return true}
 if(f.kind==='blood'){const age=f.max-f.t-f.delay;if(age>=0)this.fx(c,'blood',f.x,f.y,HB.clamp(age/f.life,0,1),f.width,a);return true}
 if(f.kind==='hit'){this.fx(c,'hit',f.x,f.y,u,31,a);return true}
 if(f.kind==='impact'){this.fx(c,f.surface||'concrete',f.x,f.y,u,49,a);return true}
 if(f.kind==='studio'){this.fx(c,f.asset,f.x,f.y,u,f.width,a,f.alpha);return true}
 return false
};
// Read visual-only tracks at simulation time. The existing game emits projectiles and hit events.
HB.combatVisuals=function(w){
 for(const p of w.players){
   const r=HB.pose(p),rows=HB.EFFECTS.timeline[r.key]||[];
   if(p.artKey!==r.key||p.artFrame>r.frame){p.artKey=r.key;p.artFrame=-1}
   for(const row of rows){
     if(p.slot===2&&row.type==='magOut')continue;
     if(p.artFrame>=row.start||r.frame<row.start||!['magOut','pin','barrel','dust','footprint','dash'].includes(row.type))continue;
     const origin=r.sockets[row.socket];if(!origin||w.fx.length>HB.EFFECTS.limits.scene)continue;
     const max=(row.end-row.start+1)/12;
     w.fx.push({kind:'studio',asset:row.type,x:origin.x+row.x,y:origin.y+row.y,a:r.barrel+row.rotation*Math.PI/180,
       width:128*row.scale,alpha:row.opacity,t:max,max});
   }
   p.artFrame=r.frame;
 }
};
