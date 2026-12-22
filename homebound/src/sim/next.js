'use strict';
// AS2.3: visual resolver, distance-based animation and events. No studio executable in game.
const oldPose31=HB.pose,weapon31=p=>({1:'rifle',2:'shotgun',3:'pistol',4:'bat',5:'smg',6:'sniper'})[p.slot]||'pistol';
HB.pose=p=>{
 if(!HB.Move||p.hp<=0)return oldPose31(p);
 let action='',t=0;let weapon=weapon31(p);
 if(p.dashTime>0){action='roll';t=HB.clamp((.42-p.dashTime)/.42,0,1)*11/12;}
 else if(p.throwPending){action='grenadeThrow';t=p.throwPending.elapsed;}
 else if(p.grenadeHeld){action=p.chargeTime<.5?'grenadePrepare':'grenadeCharge';t=action==='grenadePrepare'?p.chargeTime:p.chargeTime-.5;}
 else if(p.meleeTime>0){action='melee';t=p.meleeElapsed;weapon='bat';}
 else if(p.reload>0){action='reload';t=(1-p.reload/(p.reloadMax||HB.WEAPONS[p.slot].reload))*11/12;}
 else if(p.fireTime>0){action='fire';t=(p.fireDuration-p.fireTime)/p.fireDuration*5/12;}
 else if(p.hitTime>0){action='hit';t=.42-p.hitTime;}
 else if(p.stanceTime>0){action=p.crouch?'down':'up';t=(.22-p.stanceTime)/.22*4/12;}
 else if(p.action?.fire&&!p.walking&&p.slot!==4)action='aim';
 const r=HB.Move.pose({x:p.x,y:p.y,aim:p.aim,target:p.target,moveAngle:action==='roll'?p.dashAngle:p.moveAngle??p.aim,legsAngle:p.legsAngle??p.aim,weapon,crouch:p.crouch,walking:p.walking,run:p.running,cycle:p.moveCycle||0,action,t,clock:p.animClock,zones:p.debugZones});
 const grip=r.sockets.gripR||r.sockets.handR||r.sockets.waist,gunAction=!['roll','grenadeThrow','grenadePrepare','grenadeCharge','melee','reload','hit','down','up'].includes(action)&&p.slot!==4;
 return Object.assign(r,{loc:r.legsClip,gunAction,rifle:p.slot===1&&gunAction,muzzle:r.sockets.muzzle||r.sockets.tip||grip,grip,throwing:r.sockets.throw||r.sockets.handR});
};
// Walk 95, strafe 85, crouch 60, run 260 px/s: AS2.3 distance caps. Roll moves 95px over 0.42s.
HB.World.prototype.motion=function(p,a,x,y,dt){
 if(!this.enemies||p.hp<=0||this.phase==='lost'||this.phase==='clear')return {x:0,y:0};
 if(a.runToggle)p.runMode=!p.runMode;
 p.stanceTime=Math.max(0,(p.stanceTime||0)-dt);
 if(a.crouchToggle&&p.dashTime<=0){p.crouch=!p.crouch;p.stanceTime=.22;}
 p.dashCD=Math.max(0,p.dashCD-dt);p.invuln=Math.max(0,p.invuln-dt);p.recoverDelay=Math.max(0,(p.recoverDelay||0)-dt);
 if(a.dash&&!p.dashHeld&&!p.dashCD&&p.stamina>=25&&!this.rest){p.stamina-=25;p.rollFromCrouch=!!p.crouch;p.dashTime=.42;p.dashCD=.5;p.recoverDelay=.92;p.dashAngle=x||y?Math.atan2(y,x):p.aim;p.stanceTime=0;this.events.push('dash');}
 p.dashHeld=!!a.dash;
 if(p.dashTime>0){const elapsed=.42-p.dashTime,step=Math.min(p.dashTime,dt);p.dashTime=Math.max(0,p.dashTime-dt);p.running=false;if(elapsed>=.42*2/12&&elapsed<.42*7/12)p.invuln=Math.max(p.invuln,dt*2);if(elapsed<.42*8/12&&elapsed+dt>=.42*8/12)HB.noise(this,p,95);if(!p.dashTime)p.crouch=p.rollFromCrouch;return {x:Math.cos(p.dashAngle)*226*step,y:Math.sin(p.dashAngle)*226*step};}
 if(p.stamina<=0)p.exhausted=true;if(p.stamina>=12)p.exhausted=false;
 if(p.crouch&&a.fire)x=y=0;
 p.running=!!((!!p.runMode!==!!a.sprint)&&!p.crouch&&!p.exhausted&&p.stamina>0&&(x||y));
 if(p.running)p.stamina=Math.max(0,p.stamina-8*dt);else if(!p.recoverDelay)p.stamina=Math.min(HB.maxST?HB.maxST(p):100,p.stamina+(p.crouch?20:10)*dt);
 const speed=p.crouch?60:p.running?260:(Math.abs(Math.cos(Math.atan2(y,x)-p.aim))<.55?85:95);
 return {x:x*speed*dt,y:y*speed*dt};
};
const step31=HB.World.prototype.step;
// Actual movement phase is updated BEFORE combat uses socket poses.
HB.updateMove=(w,p,dx,dy,dt)=>{if(!HB.Move)return;const moving=Math.hypot(dx,dy)>.01;if(!p.walking){p.moveClip=null;p.moveCycle=0;p.legsAngle=HB.Move.turnLegs(p.legsAngle??p.aim,p.aim);return;}if(p.dashTime>0){p.moveClip=null;p.moveCycle=0;return;}p.legsAngle=p.moveAngle;const clip=HB.Move.locomotion({...p,run:p.running});const before=p.moveClip===clip?p.moveCycle||0:-.001;p.moveCycle=HB.Move.advance(clip,Math.max(0,before),Math.hypot(dx,dy),dt);p.moveClip=clip;for(const e of HB.Move.cycleEvents(clip,before,p.moveCycle))if(e.event==='noise'&&moving)HB.noise(w,p,p.crouch?12:p.running?135:34);};
// Navigation uses clearance-aware 12px cells, and never stops 30px short of the next waypoint.
HB.pathClear=(w,x,y,xx,yy,r)=>!w.map.blocks.some(b=>HB.rectHit(x,y,xx-x,yy-y,{x:b.x-r,y:b.y-r,w:b.w+2*r,h:b.h+2*r})<.999);
HB.memoryFlow=(w,x,y,r=13)=>{
 const size=12,cols=Math.ceil(w.map.w/size),rows=Math.ceil(w.map.h/size),cell=(x,y)=>HB.clamp(Math.floor(y/size),0,rows-1)*cols+HB.clamp(Math.floor(x/size),0,cols-1),point=i=>({x:(i%cols+.5)*size,y:(Math.floor(i/cols)+.5)*size});
 if(w.memoryMap!==w.map){w.memoryMap=w.map;w.memoryCache=new Map();w.navGrids=new Map();}w.memoryCache??=new Map();w.navGrids??=new Map();
 let open=w.navGrids.get(r);if(!open){open=new Uint8Array(cols*rows);for(let i=0;i<open.length;i++){const p=point(i);open[i]=!w.blocked(p.x,p.y,r);}w.navGrids.set(r,open);}
 const nearest=(x,y)=>{const i=cell(x,y);let best=-1,d=Infinity;for(let dy=-3;dy<=3;dy++)for(let dx=-3;dx<=3;dx++){const xx=i%cols+dx,yy=Math.floor(i/cols)+dy,k=yy*cols+xx;if(xx<0||yy<0||xx>=cols||yy>=rows||!open[k])continue;const p=point(k),dd=Math.hypot(p.x-x,p.y-y);if(dd<d&&HB.pathClear(w,x,y,p.x,p.y,Math.max(0,r-1))){d=dd;best=k;}}return best;};
 const start=nearest(x,y);if(start<0)return null;const key=r+':'+start;if(w.memoryCache.has(key))return w.memoryCache.get(key);if(w.memoryCache.size>=16)w.memoryCache.delete(w.memoryCache.keys().next().value);
 const dist=new Int16Array(cols*rows).fill(-1),q=[start];dist[start]=0;
 for(let j=0;j<q.length;j++){const i=q[j],cx=i%cols,cy=Math.floor(i/cols);for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const xx=cx+dx,yy=cy+dy,k=yy*cols+xx;if(xx<0||yy<0||xx>=cols||yy>=rows||dist[k]>=0||!open[k])continue;dist[k]=dist[i]+1;q.push(k);}}
 const n={size,cols,rows,dist,cell,point,nearest};w.memoryCache.set(key,n);return n;
};
HB.investigate=(w,e,t)=>{if(HB.pathClear(w,e.x,e.y,t.x,t.y,Math.max(0,e.r-1)))return t;const n=HB.memoryFlow(w,t.x,t.y,e.r);if(!n)return {...t,nav:true};let i=n.nearest(e.x,e.y);if(i<0||n.dist[i]<0)return {x:e.x,y:e.y,nav:true};const pos=n.point(i);if(Math.hypot(pos.x-e.x,pos.y-e.y)>3)return {...pos,nav:true};let best=n.dist[i],next=i;for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const x=i%n.cols+dx,y=Math.floor(i/n.cols)+dy,k=y*n.cols+x;if(x<0||y<0||x>=n.cols||y>=n.rows||n.dist[k]<0||n.dist[k]>=best)continue;best=n.dist[k];next=k;}return {...n.point(next),nav:true};};
// Keep committed path waypoint until reached, rather than snapping back to the nearest cell mid-step.
const investigate31=HB.investigate;
HB.investigate=(w,e,t)=>{if(HB.pathClear(w,e.x,e.y,t.x,t.y,Math.max(0,e.r-1))){e.waypoint=null;return t;}const wp=e.waypoint;if(wp&&Math.hypot(t.x-wp.tx,t.y-wp.ty)<24&&Math.hypot(e.x-wp.x,e.y-wp.y)>2&&HB.pathClear(w,e.x,e.y,wp.x,wp.y,e.r-1))return wp;const v=investigate31(w,e,t);e.waypoint={...v,tx:t.x,ty:t.y};return e.waypoint;};
HB.wander=(w,e,dt)=>{if(e.speed<=0)return;e.waypoint=null;e.wanderTime=(e.wanderTime??(2+(e.id%7)*.65))-dt;if(e.wanderTime<=0){e.wandering=!e.wandering;e.wanderTime=e.wandering?1+w.random()*2:3+w.random()*5;if(e.wandering)e.wanderAngle=(e.aim||0)+(w.random()-.5)*Math.PI*2;}if(e.wandering){e.aim=e.wanderAngle;const x=e.x,y=e.y;w.slide(e,Math.cos(e.aim)*e.speed*dt*.32,Math.sin(e.aim)*e.speed*dt*.32);if(Math.hypot(x-e.x,y-e.y)<.01){e.wandering=false;e.wanderTime=2+w.random()*3;}}};
const sense31=HB.sense;HB.sense=(w,e,live,dt)=>{const t=sense31(w,e,live,dt);if(t){e.wandering=false;e.wanderTime=3+(e.id%5);if(!t.visible&&Math.hypot(e.x-t.x,e.y-t.y)>15)e.alert=Math.max(e.alert,dt+1);}return t;};
// Avoid endless investigation when target is unreachable; audio memory has an independent upper lifetime.
const noise31=HB.noise;HB.noise=(w,p,r)=>{noise31(w,p,r);for(const e of w.enemies)if(e.lastKnown&&e.lastKnown.x===p.x&&e.lastKnown.y===p.y)e.memoryUntil=w.tick+900;};
const senseCap31=HB.sense;HB.sense=(w,e,live,dt)=>{const t=senseCap31(w,e,live,dt);if(t?.visible)e.memoryUntil=w.tick+900;if(t&&!t.visible&&e.memoryUntil!=null&&w.tick>e.memoryUntil){e.active=false;e.alert=0;e.lastKnown=null;e.waypoint=null;return null;}return t;};
Object.assign(HB.MOD_LABELS,{nails:'못 개조 · 출혈',impact:'충격 강화',reach:'공격 범위',efficiency:'스태미나 효율'});
const modKeys31=HB.modKeys;HB.modKeys=k=>k===4?['damage','nails','rate','impact','reach','efficiency']:modKeys31(k);
// Fixed rest scenes. Chapter transitions are test-only, no authored story content.
const district31=HB.makeDistrict;
HB.makeDistrict=seed=>{const d=district31(seed);d.portals=d.portals.filter(p=>p.kind!=='safe');d.portals.push({id:'rest-start',kind:'rest',restType:'start',x:410,y:660,label:'시작 휴식처 · F'},{id:'rest-mid',kind:'rest',restType:'mid',x:1500,y:850,label:'중간 휴식처 · F'},{id:'rest-end',kind:'rest',restType:'end',x:2800,y:950,label:'종료 휴식처 · F'});return d;};
HB.safe=w=>!!(w.exploration&&w.rest&&w.scene==='rest'&&w.players.every(p=>p.hp>0));
HB.restMap=()=>({seed:0,w:672,h:432,interior:true,name:'휴식처 · 안전 구역',tiles:Array.from({length:9},()=>Array.from({length:14},()=>({kind:'interior',shade:1}))),blocks:[{kind:'wall',x:0,y:0,w:672,h:14},{kind:'wall',x:0,y:418,w:672,h:14},{kind:'wall',x:0,y:0,w:14,h:432},{kind:'wall',x:658,y:0,w:14,h:432},{kind:'furniture',x:170,y:90,w:92,h:40},{kind:'furniture',x:410,y:90,w:92,h:40}],containers:[],rooms:[{x:14,y:14,w:644,h:404,name:'휴식처'}],lamps:[{x:336,y:170}],portals:[{x:336,y:360,id:'leave-rest',kind:'restExit',label:'탐색 재개 · F'},{x:336,y:110,id:'workbench',kind:'restMenu',label:'개조 · 보급 · 저장 · F'}]});
HB.enterRest=(w,o,initial=false)=>{if(w.scene!=='street'||!w.players.every(p=>p.hp>0)||w.grenades.length||w.players.some(p=>p.throwPending||p.grenadeHeld))return false;if(!initial&&w.players.some(p=>Math.hypot(p.x-o.x,p.y-o.y)>135))return false;if(!initial&&w.enemies.some(e=>e.active&&w.players.some(p=>Math.hypot(e.x-p.x,e.y-p.y)<110)))return false;w.scenes.set('street',{map:w.map,enemies:w.enemies,corpses:w.corpses,loot:w.loot,itemDrops:w.itemDrops});w.rest={type:o.restType||'start',returnX:o.x,returnY:o.y};w.scene='rest';w.map=HB.restMap();w.enemies=[];w.corpses=[];w.loot=[];w.itemDrops=[];w.shots=[];w.fx=[];w.marks=[];w.players.forEach((p,i)=>{p.x=318+i*36;p.y=220;p.search=null;p.reload=0;p.fireTime=0;p.dashTime=0;p.walking=false;p.interactHeld=true;});w.notice='휴식처 · 개조 / 보급 / 저장';w.checkpointPending=true;return true;};
HB.leaveRest=w=>{if(!HB.safe(w))return false;const s=w.scenes.get('street'),o=w.rest;if(!s)return false;w.map=s.map;w.scene='street';w.enemies=s.enemies;w.corpses=s.corpses;w.loot=s.loot;w.itemDrops=s.itemDrops;w.rest=null;w.players.forEach((p,i)=>{p.x=o.returnX+i*36;p.y=o.returnY;p.interactHeld=true;p.invuln=.65;});w.notice='탐색 재개';return true;};
const transition31=HB.ExploreWorld.prototype.transition;
HB.ExploreWorld.prototype.transition=function(p,o){if(o.kind==='rest'){const ok=HB.enterRest(this,o);if(ok)this.safeRequested=p.id;else this.notice='주변 적을 정리하고 동료와 접근하세요.';return ok;}if(o.kind==='restExit')return HB.leaveRest(this);if(o.kind==='restMenu'){this.safeRequested=p.id;return true;}return transition31.call(this,p,o);};
const exploreStep31=HB.ExploreWorld.prototype.step;
HB.ExploreWorld.prototype.step=function(actions,dt=HB.STEP){if(this.rest)actions=actions.map(a=>({...a,fire:false,grenade:false,melee:false,dash:false,reload:false}));return exploreStep31.call(this,actions,dt);};
HB.nextChapter=w=>{if(!HB.safe(w)||w.rest.type!=='end'||(w.chapter||1)>=6)return null;const chapter=(w.chapter||1)+1,n=new HB.ExploreWorld((w.district.seed+7919)>>>0,w.players.length);n.chapter=chapter;n.gold=w.gold;n.kills=w.kills;n.difficulty=w.difficulty;n.quality=w.quality;n.players.forEach((p,i)=>{const old=w.players[i];for(const k of ['hp','stamina','slot','ammo','materials','upgrades','unlocked','bag','grenadeCount'])p[k]=old[k];});HB.enterRest(n,n.district.portals.find(o=>o.id==='rest-start'),true);n.notice='CH.'+chapter+' · 테스트 맵 (스토리 미제작)';return n;};
const save31=HB.saveData,restore31=HB.restoreData;HB.SAVE_KEY='homebound-system-v3';
HB.saveData=w=>{if(!HB.safe(w))throw Error('휴식처 전용 저장');const s=w.scenes.get('street');const data=save31(w);data.enemies=s.enemies;data.itemDrops=s.itemDrops;data.loot=s.loot;data.rest={...w.rest};return data;};
HB.restoreData=d=>{const w=restore31(d);if(!d.rest)throw Error('휴식처 저장 데이터 필요');HB.enterRest(w,{...d.rest,restType:d.rest.type,x:d.rest.returnX,y:d.rest.returnY},true);for(let i=0;i<w.players.length;i++){w.players[i].x=d.players[i].x;w.players[i].y=d.players[i].y;}w.checkpointPending=false;return w;};
