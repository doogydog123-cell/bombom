// Independent combat prototype. No production save or account dependencies.
export const LIMIT=200;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const types=['zombie','zombie-arm','brute','crawler'];
export const WEAPONS={
 Rifle:{range:10,interval:.36,damage:3,targets:1,gun:true},
 Pistol:{range:8,interval:.48,damage:4,targets:1,gun:true},
 Shotgun:{range:5,interval:.85,damage:5,targets:4,gun:true},
 SMG:{range:7,interval:.15,damage:1,targets:1,gun:true},
 Axe:{range:2.4,interval:.75,damage:5,targets:3},
 Knife:{range:1.9,interval:.28,damage:2,targets:1},
 Spear:{range:3.2,interval:.65,damage:4,targets:2},
 Guitar:{range:2.3,interval:.8,damage:4,targets:3},
 WoodenBat_Barbed:{range:2.3,interval:.58,damage:3,targets:2},
 WoodenBat_Saw:{range:2.2,interval:.42,damage:3,targets:1}
};
export class Scenario {
 constructor(count=30){this.count=clamp(Math.floor(Number(count)||30),1,LIMIT);this.reset()}
 reset(){
  this.mode=this.mode||'mixed';this.time=0;this.shot=0;this.attackHold=0;this.serial=0;this.events=[];this.kills=0;this.wave=1;this.result='playing';this.intermission=0;this.hitCooldown=0;
  this.hero={id:'hero',model:'survivor',x:0,z:2,yaw:0,state:'idle',weapon:'Rifle',life:1,event:0,moving:false,hp:100,maxHP:100};
  this.beginWave();
 }
 get challenge(){return this.mode==='survival'}
 beginWave(){const n=this.challenge?Math.min(this.count,5+this.wave*3):this.count;this.enemies=Array.from({length:n},(_,i)=>this.spawn(i,this.wave))}
 spawn(i,life){
  const angle=i*2.399963+life*.71,r=7+(i%7)*.63;
  const variant=(this.mode==='boss'&&i===0||this.challenge&&this.wave===5&&i===0)?'boss':i%7===0?'runner':i%5===0?'tank':'normal';
  const hp=variant==='boss'?60:variant==='tank'?12:variant==='runner'?4:6+(i%4===2?3:0);
  return{id:'enemy-'+i,variant,model:variant==='boss'||variant==='tank'?'brute':variant==='runner'?'zombie-arm':types[i%4],x:Math.cos(angle)*r,z:Math.sin(angle)*r,yaw:angle+Math.PI,state:'run',hp,maxHP:hp,life,wait:0,event:0,attackTimer:0};
 }
 resize(n){this.count=clamp(Math.floor(Number(n)||1),1,LIMIT);this.reset()}
 step(dt,input={}){
  dt=clamp(Number(dt)||0,0,.05);if(!dt||this.result!=='playing')return;
  this.time+=dt;this.shot-=dt;this.attackHold=Math.max(0,this.attackHold-dt);this.hitCooldown=Math.max(0,this.hitCooldown-dt);
  const h=this.hero,w=WEAPONS[h.weapon]||WEAPONS.Rifle,dx=Number(input.x)||0,dz=Number(input.z)||0,len=Math.hypot(dx,dz),speed=(h.model==='hero-lis'?4.6:4)*(h.armor==='heavy'?.86:1);
  if(len){h.x=clamp(h.x+dx/len*speed*dt,-11,11);h.z=clamp(h.z+dz/len*speed*dt,-11,11);h.moveYaw=Math.atan2(dx,dz);h.yaw=h.moveYaw}
  h.moving=!!len;h.state=this.attackHold>0?'attack':len?'run':'idle';
  if(this.intermission>0){this.intermission=Math.max(0,this.intermission-dt);if(this.intermission===0){this.wave++;this.beginWave()}return}
  let closest=null,dist=Infinity,alive=0;
  for(let i=0;i<this.enemies.length;i++){
   const e=this.enemies[i];if(e.hp<=0){e.state='death';e.wait-=dt;if(!this.challenge&&e.wait<=0)this.enemies[i]=this.spawn(i,e.life+1);continue}
   alive++;let x=h.x-e.x,z=h.z-e.z,d=Math.hypot(x,z);e.yaw=Math.atan2(x,z);e.attackTimer=Math.max(0,e.attackTimer-dt);
   if(e.wait>0){e.wait-=dt;e.state='hit'}
   else if(d>1.15){const v=e.variant==='boss'?.75:e.variant==='runner'?2.8:e.variant==='tank'?.85:e.model==='brute'?1: e.model==='crawler'?1.1:1.65;const travel=Math.min(d-1.15,v*dt);e.x+=x/d*travel;e.z+=z/d*travel;e.state='run'}
   else {e.state='attack';if(this.challenge&&e.attackTimer<=0){e.attackTimer=e.variant==='boss'?1.5:1;if(this.hitCooldown<=0){const damage=e.variant==='boss'?16:e.variant==='tank'?8:4;h.hp=Math.max(0,h.hp-damage*(h.armor==='heavy'?.65:h.armor==='light'?.85:1));this.hitCooldown=.5;h.event=++this.serial;if(h.hp<=0){h.state='death';this.result='defeat';return}}}}
   d=Math.hypot(h.x-e.x,h.z-e.z);if(d<dist){dist=d;closest=e}
  }
  if(this.challenge&&!alive){if(this.enemies.some(e=>e.wait>0))return;if(this.wave===5){this.result='victory';h.state='idle';return}this.intermission=2;h.hp=Math.min(h.maxHP,h.hp+15);h.targetId=null;return}
  if(w.gun&&closest){h.yaw=Math.atan2(closest.x-h.x,closest.z-h.z);h.targetId=closest.id}else h.targetId=null;
  if(!closest||dist>w.range||this.shot>0)return;
  this.shot=w.interval;this.attackHold=w.gun?.18:Math.min(.6,w.interval);h.yaw=Math.atan2(closest.x-h.x,closest.z-h.z);h.state='attack';h.event=++this.serial;
  const targets=[closest];if(w.targets>1){for(const e of this.enemies){if(e===closest||e.hp<=0)continue;const d=Math.hypot(e.x-h.x,e.z-h.z),a=Math.atan2(e.x-h.x,e.z-h.z)-h.yaw;if(d<=w.range&&Math.abs(Math.atan2(Math.sin(a),Math.cos(a)))<.9)targets.push(e);if(targets.length>=w.targets)break}}
  for(const e of targets){e.hp=Math.max(0,e.hp-w.damage);e.event=this.serial;e.wait=e.hp>0?.12:1.8;e.state=e.hp<=0?'death':'hit';if(e.hp<=0)this.kills++;this.events.push({x:h.x,z:h.z,tx:e.x,tz:e.z,weapon:h.weapon,gun:!!w.gun,killed:e.hp<=0,boss:e.variant==='boss',primary:e===closest});}
 }
 snapshot(){return [this.hero,...this.enemies]}
 drain(){return this.events.splice(0)}
}
