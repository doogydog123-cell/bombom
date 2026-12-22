'use strict';
// YAR35: simulation-owned firearm cycles. Visual clips never consume ammo.
Object.assign(HB.WEAPONS[1],{auto:true,kick:.29,fireAnim:.12});
Object.assign(HB.WEAPONS[2],{auto:false,rate:.85,reload:.72,kick:.75,fireAnim:.24,cycle:'pump',ejectAt:.35});
Object.assign(HB.WEAPONS[3],{auto:true,kick:.18,fireAnim:.22});
HB.WEAPONS[5]={name:'기관단총',mag:30,reserve:120,damage:15,rate:.085,reload:1.25,spread:.075,pellets:1,range:430,noise:420,auto:true,kick:.12,fireAnim:.085};
HB.WEAPONS[6]={name:'저격총',mag:5,reserve:20,damage:115,rate:1.2,reload:1.8,spread:.012,pellets:1,range:850,noise:610,auto:false,kick:.65,fireAnim:.32,cycle:'bolt',ejectAt:.48};
Object.assign(HB.ITEMS,{smg:{name:'기관단총',w:3,h:2,kg:2.7,slot:5},sniper:{name:'저격총',w:4,h:2,kg:4.4,slot:6},smgAmmo:{name:'기관단총 탄약 ×30',w:1,h:1,kg:.5},sniperAmmo:{name:'저격탄 ×5',w:1,h:1,kg:.4}});
Object.assign(HB.AMMO,{smgAmmo:[5,30,360],sniperAmmo:[6,5,60]});
for(const k of ['smg','sniper','flash','fire','shock'])HB.INVENTORY_ICONS[k]='assets/expansion34/'+k+'/icon.png';
const start35=HB.initSurvivor;HB.initSurvivor=p=>{start35(p);for(const k of [5,6])p.ammo[k]={mag:0,reserve:0};};
const loot35=HB.lootTable;HB.lootTable=(b,r)=>[...loot35(b,r),...({전파소:['smgAmmo'],경찰서:['smgAmmo','sniperAmmo']}[b]||[])];
const mod35=HB.modKeys;HB.modKeys=k=>k===5?['damage','mag','reload','rate','stability','noise']:k===6?['damage','mag','reload','rate','stability','pen']:mod35(k);
const price35=HB.itemPrice;HB.itemPrice=i=>({smgAmmo:75,sniperAmmo:95}[i.kind]||price35(i));
const buy35=HB.buy;HB.buy=(w,p,k)=>{if(!['smgAmmo','sniperAmmo'].includes(k))return buy35(w,p,k);const c=HB.itemPrice({kind:k});if(!HB.safe(w)||w.gold<c||!HB.receive(p,{kind:k}))return false;w.gold-=c;return true;};
const restore35=HB.restoreData;HB.restoreData=d=>{if(d?.version==='0.0.34-beta1')d={...d,version:HB.VERSION};const w=restore35(d);for(const p of w.players){for(const k of [5,6])p.ammo[k]??={mag:0,reserve:0};p.triggerHeld=false;p.cycleAction=null;p.reload=0;p.reloadCommitted=false;p.fireTime=0;}return w;};
const modified35=HB.modifiedWeapon;HB.modifiedWeapon=(p,k)=>{const w=modified35(p,k);if(w.cycle)w.rate=Math.max(k===2?.72:1.0,w.rate);return w;};
HB.knock35=k=>({1:3,2:5,3:4,5:2,6:16}[k]||4);
// A shell is committed once at the insertion point; interrupting never refunds a committed shell.
HB.reload35=(world,p,a,w,am,trigger,dt)=>{
 if(!am||p.cycleAction)return;
 if(p.slot===2&&trigger&&am.mag>0){p.reload=0;p.reloadCommitted=false;return;}
 if(p.reload>0){
   p.reload=Math.max(0,p.reload-dt);
   if(!p.reloadCommitted&&p.reload<=p.reloadMax*(1-8/11)+1e-8){
     const n=Math.max(0,Math.min(am.reserve<0?Infinity:am.reserve,w.mag-am.mag,p.slot===2?1:Infinity));
     am.mag+=n;if(am.reserve>=0)am.reserve-=n;p.reloadCommitted=true;world.events.push(p.slot===2?'shellInsert':'magIn');
   }
   if(p.reload===0){
     if(p.slot===2&&am.mag<w.mag&&am.reserve!==0&&!trigger){p.reload=p.reloadMax=w.reload;p.reloadCommitted=false;world.events.push('reloadStart');}
     else p.reloadDone=.2;
   }
 }
 if(p.reload===0&&am.mag<w.mag&&am.reserve!==0&&p.cool===0&&((a.reload&&!trigger)||(trigger&&am.mag===0))){
   p.reload=p.reloadMax=w.reload;p.reloadCommitted=false;p.fireTime=0;world.events.push('reloadStart');
 }
};
HB.fireJuice35=(world,p,r,blocked,w)=>{
 if(!w.cycle){HB.shotJuice(world,p,r,blocked);return;}
 p.cycleAction={kind:w.cycle,slot:p.slot,left:w.rate,elapsed:0,ejectAt:w.ejectAt,ejected:false};
 if(!blocked)world.fx.push({kind:'gunSmoke',x:r.muzzle.x,y:r.muzzle.y,a:r.barrel,t:.42,max:.42});
};
HB.advanceCycle35=(world,p,dt)=>{
 const a=p.cycleAction;if(!a)return;
 if(p.slot!==a.slot){p.cycleAction=null;return;}
 a.left=Math.max(0,a.left-dt);a.elapsed+=dt;
 if(!a.ejected&&a.elapsed>=a.ejectAt){a.ejected=true;world.events.push(a.kind==='pump'?'pump':'bolt');const r=HB.pose(p),o=r.sockets.eject||r.grip;HB.mark(world,{kind:'casing',x:o.x,y:o.y,vx:Math.cos(r.barrel+Math.PI/2)*70,vy:Math.sin(r.barrel+Math.PI/2)*70,a:r.barrel,t:22,max:22});}
 if(a.left<=1e-8)p.cycleAction=null;
};

HB.nearShot35=(world,p,r,angle,reach,blocked)=>{
 const length=Math.min(reach,48),dx=Math.cos(angle)*length,dy=Math.sin(angle)*length,x=r.muzzle.x-dx,y=r.muzzle.y-dy;
 if(blocked||world.map.blocks.some(b=>HB.rectHit(x,y,dx,dy,b)<1))return null;
 let best=Infinity,hit=null;for(const e of world.enemies){if(e.hp<=0)continue;const t=HB.bodyHit(x,y,dx,dy,e);if(t<best){best=t;hit=e;}}return hit;
};
