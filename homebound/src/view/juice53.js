'use strict';
// Presentation only. Separate per-world state, not serialized, no combat RNG, no camera displacement.
(()=>{const J=HB.Juice53={}, states=new WeakMap();
const profiles={1:[.075,4],2:[.13,9],3:[.10,6],5:[.06,3],6:[.16,11]};
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const state=w=>{let s=states.get(w);if(!s||s.map!==w.map){s={map:w.map,hits:[],kick:0,kickMax:0,spread:0,hurt:0,confirm:0,empty:0,loaded:0,sound:false};states.set(w,s);}return s;};
J.state=state;
J.clear=w=>states.delete(w);
const old=HB.World.prototype.hurt;
HB.World.prototype.hurt=function(e,n,p,angle=0,knock=0,contact=null){
 const before=e.hp, map=this.map, x=contact?.x??e.x,y=contact?.y??e.y,h=Number.isFinite(contact?.h)?contact.h:42;
 const result=old.apply(this,arguments);
 if(before>0&&e.hp<before&&(contact||knock>0)&&this.map===map&&this.players.includes(p)&&Number.isFinite(x)&&Number.isFinite(y)){
  const s=state(this),kill=e.hp<=0,slot=contact?.slot??(HB.Juice54?.isMelee(this)?4:p.slot);
  const prior=s.hits.find(v=>v.id===e.id&&v.tick===this.tick);
  if(prior){prior.kill=prior.kill||kill;prior.life=Math.max(prior.life,kill?.19:.13);prior.max=prior.life;}
  else {s.hits.push({id:e.id,tick:this.tick,x,y,h,angle,kill,slot,life:kill?.19:.13,max:kill?.19:.13});if(s.hits.length>12)s.hits.shift();}
 }
 return result;
};
J.before=w=>({map:w.map,players:w.players.map(p=>({id:p.id,hp:p.hp,slot:p.slot,mag:p.ammo?.[p.slot]?.mag}))});
J.after=(w,before)=>{if(before.map!==w.map){J.clear(w);return;}const s=state(w);for(const p of w.players){const a=before.players.find(v=>v.id===p.id);if(!a)continue;
 if(p.hp<a.hp)s.hurt=Math.max(s.hurt,clamp(.20+(a.hp-p.hp)*.012,.22,.6));
 const mag=p.ammo?.[p.slot]?.mag;
 if(a.slot===p.slot&&Number.isFinite(mag)&&Number.isFinite(a.mag)){if(a.mag>0&&mag===0)s.empty=.65;if(mag>a.mag)s.empty=0;}
}};
J.events=(w,events)=>{const s=state(w);for(const e of events){
 const spec=profiles[Number(e.startsWith('shot:')?e.slice(5):0)];
 if(spec){s.kick=spec[0];s.kickMax=spec[0];s.spread=spec[1];}if(e==='magIn'||e==='shellInsert'){s.loaded=.20;s.empty=0;}
 if(e==='questClear43')s.confirm=.48;
 }return s;};
J.advance=(w,dt)=>{const s=state(w),d=clamp(Number.isFinite(dt)?dt:0,0,.1);for(const k of ['kick','hurt','confirm','empty','loaded'])s[k]=Math.max(0,s[k]-d);
 for(const h of s.hits)h.life-=d;s.hits=s.hits.filter(h=>h.life>0);return s;};
J.visibleHits=(w,room)=>state(w).hits.filter(h=>room?.show(h.x,h.y));
J.draw=(c,w,opts,input,active,dt)=>{
 const s=J.advance(w,dt),mode=opts.juice||'normal';if(!active||mode==='off'||!HB.Quarter46.supports(w)||w.rest){J.clear(w);return [];}
 const scale=mode==='low'?.42:1,cam=HB.Quarter46.camera(w),room=HBQ.room,visible=J.visibleHits(w,room),audio=[];
 c.save();c.setTransform(1,0,0,1,0,0);
 // Actual confirmed contact, not a cursor marker. No marks behind closed rooms.
 for(const h of visible){const [x,y]=cam.at(h.x,h.y,h.h),t=clamp(h.life/h.max,0,1),r=(h.kill?10:6)+(1-t)*5;
  if(x<0||x>HB.WIDTH||y<0||y>HB.HEIGHT)continue;
  c.globalAlpha=t*scale*.75;c.strokeStyle=h.kill?'#ecd1a4':'#e4b998';c.lineWidth=h.kill?1.7:1.2;c.beginPath();
  for(let i=0;i<3;i++){const a=h.angle+i*2.094;const dx=Math.cos(a),dy=Math.sin(a);c.moveTo(x+dx*r,y+dy*r);c.lineTo(x+dx*(r+4),y+dy*(r+4));}c.stroke();
  if(h.slot===4){c.globalAlpha=t*scale*.6;c.lineWidth=2;c.beginPath();c.arc(x,y,r+2,h.angle-1,h.angle+1);c.stroke();}if(!h.heard){h.heard=true;audio.push(h.slot===4?'batHit54':'hit53');}
 }
 // Keep the reticle centre fixed; only the decorative outer brackets expand and return.
 if(input?.mouse?.active&&Number.isFinite(input.mouse.x)&&Number.isFinite(input.mouse.y)&&s.kick>0){
  const x=input.mouse.x,y=input.mouse.y,r=12+s.spread*scale*clamp(s.kick/(s.kickMax||1),0,1);
  c.globalAlpha=.5*scale;c.strokeStyle='#e8cd9f';c.lineWidth=1;c.beginPath();
  for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){c.moveTo(x+dx*r,y+dy*r);c.lineTo(x+dx*(r+4),y+dy*(r+4));}c.stroke();
 }
 // Soft edge pulse only; never full-screen flash or camera shake.
 if(s.hurt>0){const g=c.createRadialGradient(480,270,190,480,270,540);g.addColorStop(0,'rgba(126,22,17,0)');g.addColorStop(1,'rgba(143,36,27,.65)');c.globalAlpha=Math.min(.65,s.hurt)*scale;c.fillStyle=g;c.fillRect(0,0,960,540);}
 if(s.empty>0||s.loaded>0){c.globalAlpha=scale*clamp((s.empty||s.loaded)/.18,0,1)*.8;c.fillStyle=s.empty>0?'#e3a878':'#a7c7ad';c.font='11px sans-serif';c.textAlign='center';c.fillText(s.empty>0?'탄창 비었음 · R':'장전',480,322);}
 if(s.confirm>0){c.globalAlpha=scale*clamp(s.confirm/.3,0,1);c.strokeStyle='#d8bc7c';c.lineWidth=2;c.beginPath();c.moveTo(460,18);c.lineTo(480,22);c.lineTo(500,18);c.stroke();}
 c.restore();return [...new Set(audio)];
};
})();
