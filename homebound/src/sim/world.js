'use strict';
HB.makeMap=function(seed){const rng=HB.rng(seed), W=40,H=26,T=48;const tiles=Array.from({length:H},(_,y)=>Array.from({length:W},(_,x)=>({kind:y>=9&&y<=17?'road':y===8||y===18?'walk':'ground',shade:Math.floor(rng()*5)})));const blocks=[];const add=(x,y,w,h,kind)=>blocks.push({x,y,w,h,kind});
 add(96,96,336,240,'building');add(528,48,336,288,'building');add(1008,96,384,240,'building');add(1536,48,288,288,'building');add(96,960,384,240,'building');add(672,960,336,240,'building');add(1152,960,288,240,'building');add(1536,960,288,240,'building');
 for(let i=0;i<4;i++){const x=260+i*435+Math.floor(rng()*42),y=i%2?748:520;add(x,y,96,42,'car');}add(880,690,55,38,'crate');add(1380,435,52,40,'crate');add(120,740,52,40,'crate');
 for(let i=0;i<3;i++){const x=1120+i*250+Math.floor(rng()*45),y=i%2?570:790;add(x,y,24,24,'barrel');}const lamps=[{x:210,y:420},{x:690,y:858},{x:1150,y:420},{x:1670,y:858}];return {seed:seed>>>0,w:W*T,h:H*T,tiles,blocks,lamps};};
HB.World=class {
 constructor(seed=20261220,count=1){this.map=HB.makeMap(seed);this.tick=0;this.players=Array.from({length:count},(_,i)=>({id:i+1,x:480+i*52,y:620,r:12,aim:0,aimDir:0,moveDir:0,hp:100,walking:false,phase:0,walkFrame:0,moveAngle:0,speed:0,action:{}}));}
 blocked(x,y,r){const m=this.map;if(x-r<0||y-r<0||x+r>m.w||y+r>m.h)return true;return m.blocks.some(b=>{let dx=x-HB.clamp(x,b.x,b.x+b.w),dy=y-HB.clamp(y,b.y,b.y+b.h);return dx*dx+dy*dy<r*r;});}
 slide(p,dx,dy){const steps=Math.max(1,Math.ceil(Math.hypot(dx,dy)/Math.max(1,p.r/3)));dx/=steps;dy/=steps;for(let j=0;j<steps;j++){const x=p.x+dx,y=p.y+dy;if(!this.blocked(x,y,p.r)){p.x=x;p.y=y;continue;}const order=Math.abs(dx)>=Math.abs(dy)?['x','y']:['y','x'];for(const axis of order){const nx=p.x+(axis==='x'?dx:0),ny=p.y+(axis==='y'?dy:0);if(!this.blocked(nx,ny,p.r)){p.x=nx;p.y=ny;}}}}
 step(actions,dt=HB.STEP){if(!Number.isFinite(dt)||dt<=0)return;const old=this.players.map(p=>({x:p.x,y:p.y}));for(let i=0;i<this.players.length;i++){const p=this.players[i],a=actions[i]||{};p.action=a;p.target=a.target&&Number.isFinite(a.target.x)&&Number.isFinite(a.target.y)?a.target:null;if(Number.isFinite(a.aim))p.aim=a.aim;p.aimDir=HB.direction(p.aim);let x=Number.isFinite(a.moveX)?a.moveX:0,y=Number.isFinite(a.moveY)?a.moveY:0;const n=Math.hypot(x,y);if(n>1){x/=n;y/=n;}const motion=this.motion?this.motion(p,a,x,y,dt):{x:x*185*dt,y:y*185*dt};this.slide(p,motion.x,motion.y);}
 if(this.players.length===2){const [a,b]=this.players,dist=()=>Math.hypot(a.x-b.x,a.y-b.y);if(dist()>600){const candidates=this.players.map(p=>({x:p.x,y:p.y}));this.players.forEach((p,i)=>Object.assign(p,old[i]));const limit=Math.max(600,dist());const order=[0,1].sort((i,j)=>{const o=old[1-i],q=old[1-j];return Math.hypot(candidates[i].x-o.x,candidates[i].y-o.y)-Math.hypot(candidates[j].x-q.x,candidates[j].y-q.y);});for(const i of order){const p=this.players[i],q=this.players[1-i],v=candidates[i];if(Math.hypot(v.x-q.x,v.y-q.y)<=limit+1e-6){Object.assign(p,v);continue;}let lo=0,hi=1;for(let k=0;k<16;k++){const t=(lo+hi)/2,x=old[i].x+(v.x-old[i].x)*t,y=old[i].y+(v.y-old[i].y)*t;if(Math.hypot(x-q.x,y-q.y)<=limit&&!this.blocked(x,y,p.r))lo=t;else hi=t;} // reject unsafe straight interpolation through a corner
 const x=old[i].x+(v.x-old[i].x)*lo,y=old[i].y+(v.y-old[i].y)*lo;const probe={x:old[i].x,y:old[i].y,r:p.r};this.slide(probe,x-probe.x,y-probe.y);if(Math.hypot(probe.x-x,probe.y-y)<1e-5){p.x=x;p.y=y;}}}}
 for(let i=0;i<this.players.length;i++){const p=this.players[i],dx=p.x-old[i].x,dy=p.y-old[i].y,d=Math.hypot(dx,dy);p.walking=d>.01;p.speed=d/dt;if(p.walking){p.moveAngle=Math.atan2(dy,dx);p.moveDir=HB.direction(p.moveAngle);p.phase=(p.phase+d/185*12)%8;p.walkFrame=Math.floor(p.phase);}else{p.phase=0;p.walkFrame=0;}if(HB.updateMove)HB.updateMove(this,p,dx,dy,dt);}this.tick++;if(this.combat)this.combat(actions,dt);}
};
// Camera follows positions only; never aim or input direction.
HB.Camera=class {
 constructor(world){this.x=0;this.y=0;this.zoom=1;this.update(world,0,true);}
 update(world,dt,instant=false){
  const ps=world.players,m=world.map;
  const x=ps.reduce((s,p)=>s+p.x,0)/ps.length,y=ps.reduce((s,p)=>s+p.y,0)/ps.length-30;
  let target=1,safe=1;
  if(ps.length===2){const dx=Math.abs(ps[0].x-ps[1].x),dy=Math.abs(ps[0].y-ps[1].y);target=HB.clamp(1-(Math.hypot(dx,dy)-160)/1100,.7,1);safe=HB.clamp(Math.min(HB.WIDTH/(dx+100),HB.HEIGHT/(dy+100)),.7,1);}
  const t=instant?1:1-Math.exp(-Math.max(0,dt)*7);
  this.zoom=ps.length===1?1:Math.min(safe,this.zoom+(Math.min(target,safe)-this.zoom)*t);
  const hw=HB.WIDTH/2/this.zoom,hh=HB.HEIGHT/2/this.zoom;
  this.x=m.w<=2*hw?m.w/2:HB.clamp(x,hw,m.w-hw);
  this.y=m.h<=2*hh?m.h/2:HB.clamp(y,hh,m.h-hh);
 }
 screenToWorld(x,y){return {x:(x-HB.WIDTH/2)/this.zoom+this.x,y:(y-HB.HEIGHT/2)/this.zoom+this.y};}
 worldToScreen(x,y){return {x:(x-this.x)*this.zoom+HB.WIDTH/2,y:(y-this.y)*this.zoom+HB.HEIGHT/2};}
};
