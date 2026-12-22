'use strict';
// Presentation-only movement and action feedback; no RNG, physics, inventory, or save mutation.
(()=>{const J=HB.Juice54={}, old=HB.Juice53, states=new WeakMap();
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const state=w=>{let s=states.get(w);if(!s||s.map!==w.map){s={map:w.map,dist:0,roll:0,fx:[],notes:[],sounds:[]};states.set(w,s);}return s;};
J.state=state;J.clear=w=>states.delete(w);
const eligible=w=>HB.Quarter46.supports(w)&&w.phase!=='lost';
const surface=w=>HBQ.profiles48?.[w.rest?'camp':w.story?.scene]?.[0]||'concrete';
J.surface=surface;
const family=t=>t==='wet'?'wet':['carpet','wood','workshop'].includes(t)?'soft':['gravel','asphalt'].includes(t)?'grit':'hard';
function effect(w,p,kind,angle=0){const s=state(w);s.fx.push({x:p.x,y:p.y,angle,kind,life:kind==='wet'?.36:kind==='roll'?.22:.26,max:kind==='wet'?.36:kind==='roll'?.22:.26});if(s.fx.length>20)s.fx.shift();}
function note(w,label,sound){if(!eligible(w))return;const s=state(w);if(s.notes.some(n=>n.label===label&&n.life>.7))return;s.notes.push({label,life:1.25});if(s.notes.length>3)s.notes.shift();if(sound)s.sounds.push(sound);if(s.sounds.length>8)s.sounds.shift();}
J.note=note;
const before=old.before,after=old.after;
old.before=w=>{const b=before(w);b.move54=w.players.map(p=>({x:p.x,y:p.y,roll:p.dashTime||0}));b.rest54=!!w.rest;return b;};
old.after=(w,b)=>{after(w,b);if(!eligible(w)||b.map!==w.map||b.rest54!==!!w.rest){J.clear(w);return;}
 if(w.rest)return;const p=w.players[0],a=b.move54?.[0];if(!a||p.hp<=0)return;
 const s=state(w),d=Math.hypot(p.x-a.x,p.y-a.y),angle=Math.atan2(p.y-a.y,p.x-a.x);
 if(!Number.isFinite(d)||d>32){s.dist=0;return;} // teleport/transition is not a step
 if(d<=.015||!p.walking)return;
 if(p.dashTime>0||a.roll>0){s.dist=0;if(s.roll<=0){effect(w,p,'roll',angle);s.roll=.10;}return;}
 s.dist+=d;const stride=p.crouch?30:p.running?37:27;
 if(s.dist>=stride){s.dist%=stride;const f=family(surface(w));effect(w,p,f,angle);s.sounds.push('step54:'+f+(p.crouch?':quiet':''));if(s.sounds.length>8)s.sounds.shift();}
};

const melee=HB.World.prototype.melee,meleeWorlds=new WeakSet();J.isMelee=w=>meleeWorlds.has(w);HB.World.prototype.melee=function(p){meleeWorlds.add(this);try{return melee.apply(this,arguments);}finally{meleeWorlds.delete(this);}};
const P=HB.StoryWorld.prototype,pick=P.pickup,use=P.use,choose=P.choose,upgrade=HB.upgrade,throwUp=HB.upgradeThrow;
P.pickup=function(p,d){const ok=pick.apply(this,arguments);if(ok)note(this,(HB.ITEMS[d?.item?.kind]?.name||'아이템')+' 획득','pickup54');return ok;};
P.use=function(p,id){const i=p.bag?.items.find(q=>q.id===id),hp=p.hp,st=p.stamina;const ok=use.apply(this,arguments);if(ok&&i&&['med','food'].includes(i.kind)&&(p.hp>hp||p.stamina>st))note(this,i.kind==='med'?'응급 치료 완료':'식량 사용','heal54');return ok;};
P.choose=function(v){const first=this.story?.choice==='mod43',ok=choose.apply(this,arguments);if(ok&&first)note(this,'첫 무기 개조 완료','upgrade54');return ok;};
HB.upgrade=(w,...args)=>{const ok=upgrade(w,...args);if(ok)note(w,'무기 개조 완료','upgrade54');return ok;};
if(throwUp)HB.upgradeThrow=(w,...args)=>{const ok=throwUp(w,...args);if(ok)note(w,'투척 장비 개조 완료','upgrade54');return ok;};
J.advance=(w,dt)=>{const s=state(w),d=clamp(Number.isFinite(dt)?dt:0,0,.1);s.roll=Math.max(0,s.roll-d);for(const f of s.fx)f.life-=d;for(const n of s.notes)n.life-=d;s.fx=s.fx.filter(f=>f.life>0);s.notes=s.notes.filter(n=>n.life>0);return s;};
J.draw=(c,w,opts,active,menu,dt)=>{
 if(!eligible(w)||opts.juice==='off'||!active){J.clear(w);return [];}
 const s=J.advance(w,dt),scale=opts.juice==='low'?.42:1,cam=HB.Quarter46.camera(w),room=HBQ.room;
 c.save();c.setTransform(1,0,0,1,0,0);
 if(!menu&&!w.rest)for(const f of s.fx){if(!room?.show(f.x,f.y))continue;const [x,y]=cam.at(f.x,f.y,0),t=1-f.life/f.max;
  if(x<0||x>HB.WIDTH||y<0||y>HB.HEIGHT)continue;
  c.globalAlpha=(1-t)*scale*(f.kind==='soft'?.17:.36);
  c.strokeStyle=f.kind==='wet'?'#b3d2d6':f.kind==='roll'?'#b8b3a1':'#b3a38b';c.lineWidth=1;c.beginPath();
  if(f.kind==='wet'){c.ellipse(x,y,3+t*11,2+t*5,0,0,Math.PI*2);c.stroke();for(let i=0;i<3;i++){const a=f.angle+1.9+i*.8;c.beginPath();c.moveTo(x+Math.cos(a)*5,y+Math.sin(a)*3);c.lineTo(x+Math.cos(a)*(8+t*7),y+Math.sin(a)*(5+t*4));c.stroke();}}
  else{c.fillStyle=c.strokeStyle;for(let i=0;i<(f.kind==='roll'?5:3);i++){const a=f.angle+2.4+i*.45;c.beginPath();c.arc(x+Math.cos(a)*(3+t*9),y+Math.sin(a)*(2+t*4),1+t*1.4,0,Math.PI*2);c.fill();}}
 }
 // Small success strip; no score, loot hint, or blocking modal.
 if(!menu)for(const [i,n] of s.notes.entries()){const y=390+i*19;c.globalAlpha=scale*Math.min(1,n.life/.28)*.82;c.fillStyle='#263632';c.fillRect(360,y-12,240,18);c.fillStyle='#c9d9bc';c.font='12px sans-serif';c.textAlign='center';c.fillText(n.label,480,y);}
 c.restore();const sounds=s.sounds.splice(0).filter(e=>!e.startsWith('step54:')||!menu&&!w.rest&&room?.show(w.players[0].x,w.players[0].y));return [...new Set(sounds)];
};
})();
