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
  this.mode=this.mode||'mixed';this.time=0;this.shot=0;this.attackHold=0;this.serial=0;this.events=[];this.kills=0;this.wave=1;this.result='playing';this.intermission=0;this.hitCooldown=0;this.upgradePending=false;this.towerLevel=0;this.towerKills=0;this.towerShots=0;this.towerTimers=[0,0];this.map=this.map||'outpost';this.bonuses={damage:1,rate:1,speed:1};
  this.hero={id:'hero',model:'survivor',x:0,z:2,yaw:0,state:'idle',weapon:'Rifle',life:1,event:0,moving:false,hp:100,maxHP:100};
  this.beginWave();
 }
 get towers(){return [-13,13].map((x,i)=>({x,z:this.map==='depot'?8:-2,id:i}))}
 get challenge(){return this.mode==='survival'}
 beginWave(){const n=this.challenge?Math.min(this.count,5+this.wave*3):this.count;this.enemies=Array.from({length:n},(_,i)=>this.spawn(i,this.wave))}
 spawn(i,life){
  const angle=i*2.399963+life*.71,r=7+(i%7)*.63;
  const variant=(this.mode==='boss'&&i===0||this.challenge&&this.wave===5&&i===0)?'boss':i%7===0?'runner':i%5===0?'tank':'normal';
  const hp=variant==='boss'?60:variant==='tank'?12:variant==='runner'?4:6+(i%4===2?3:0);
  return{id:'enemy-'+i,variant,model:variant==='boss'?'boss-new':variant==='tank'?'tank-new':variant==='runner'?'runner-new':types[i%4],x:Math.cos(angle)*r,z:Math.sin(angle)*r,yaw:angle+Math.PI,state:'run',hp,maxHP:hp,life,wait:0,event:0,attackTimer:0,telegraph:0,attackHold:0};
 }
 resize(n){this.count=clamp(Math.floor(Number(n)||1),1,LIMIT);this.reset()}
 step(dt,input={}){
  dt=clamp(Number(dt)||0,0,.05);if(!dt||this.result!=='playing'||this.upgradePending)return;
  this.time+=dt;this.shot-=dt;this.attackHold=Math.max(0,this.attackHold-dt);this.hitCooldown=Math.max(0,this.hitCooldown-dt);
  const h=this.hero,w=WEAPONS[h.weapon]||WEAPONS.Rifle,dx=Number(input.x)||0,dz=Number(input.z)||0,len=Math.hypot(dx,dz),speed=(h.model==='hero-lis'?4.6:h.model==='hero-warden'?3.7:4)*(h.armor==='heavy'?.86:1)*this.bonuses.speed;
  if(len){h.x=clamp(h.x+dx/len*speed*dt,-11,11);h.z=clamp(h.z+dz/len*speed*dt,-11,11);h.moveYaw=Math.atan2(dx,dz);h.yaw=h.moveYaw}
  h.moving=!!len;h.state=this.attackHold>0?'attack':len?'run':'idle';
  if(this.intermission>0){this.intermission=Math.max(0,this.intermission-dt);if(this.intermission===0){this.wave++;this.beginWave()}return}
  let closest=null,dist=Infinity,alive=0;this.separate(dt);
  for(let i=0;i<this.enemies.length;i++){
   const e=this.enemies[i];if(e.hp<=0){e.state='death';e.wait-=dt;if(!this.challenge&&e.wait<=0)this.enemies[i]=this.spawn(i,e.life+1);continue}
   alive++;let x=h.x-e.x,z=h.z-e.z,d=Math.hypot(x,z);e.yaw=Math.atan2(x,z);e.attackTimer=Math.max(0,e.attackTimer-dt);
   if(e.variant==='boss'&&e.attackHold>0){e.attackHold=Math.max(0,e.attackHold-dt);e.state='attack';if(d<dist){dist=d;closest=e}continue}
   if(e.variant==='boss'&&e.telegraph>0){e.telegraph=Math.max(0,e.telegraph-dt);e.state='idle';if(e.telegraph===0){e.state='attack';e.event=++this.serial;e.attackTimer=3;e.attackHold=.9;this.events.push({source:'boss',weapon:'Shockwave',x:e.x,z:e.z,tx:e.x,tz:e.z,gun:false,primary:true});if(this.challenge&&Math.hypot(h.x-e.x,h.z-e.z)<=3.3)this.hurt(22);if(this.result==='defeat')return}if(d<dist){dist=d;closest=e}continue}
   if(e.variant==='boss'&&d<3.3&&e.attackTimer<=0){e.telegraph=.9;e.state='idle';if(d<dist){dist=d;closest=e}continue}
   if(e.wait>0){e.wait-=dt;e.state='hit'}
   else if(d>1.15){const v=e.variant==='boss'?.75:e.variant==='runner'?2.8:e.variant==='tank'?.85:e.model==='brute'?1: e.model==='crawler'?1.1:1.65;const travel=Math.min(d-1.15,v*dt);e.x+=x/d*travel;e.z+=z/d*travel;e.state='run'}
   else {e.state='attack';if(this.challenge&&e.variant!=='boss'&&e.attackTimer<=0){e.attackTimer=e.variant==='boss'?1.5:1;if(this.hitCooldown<=0){const damage=e.variant==='boss'?16:e.variant==='tank'?8:4;h.hp=Math.max(0,h.hp-damage*(h.armor==='heavy'?.65:h.armor==='light'?.85:1));this.hitCooldown=.5;h.event=++this.serial;if(h.hp<=0){h.state='death';this.result='defeat';return}}}}
   d=Math.hypot(h.x-e.x,h.z-e.z);if(d<dist){dist=d;closest=e}
  }
  if(this.challenge&&this.towerLevel){this.fireTowers(dt);alive=this.enemies.filter(e=>e.hp>0).length;if(closest?.hp<=0){closest=null;dist=Infinity;for(const e of this.enemies){if(e.hp<=0)continue;const d=Math.hypot(e.x-h.x,e.z-h.z);if(d<dist){dist=d;closest=e}}}}
  if(this.challenge&&!alive){if(this.enemies.some(e=>e.wait>0))return;if(this.wave===5){this.result='victory';h.state='idle';return}this.intermission=2;this.upgradePending=true;h.hp=Math.min(h.maxHP,h.hp+15);h.targetId=null;return}
  if(w.gun&&closest){h.yaw=Math.atan2(closest.x-h.x,closest.z-h.z);h.targetId=closest.id}else h.targetId=null;
  if(!closest||dist>w.range||this.shot>0)return;
  this.shot=w.interval/this.bonuses.rate;this.attackHold=w.gun?.18:Math.min(.6,w.interval);h.yaw=Math.atan2(closest.x-h.x,closest.z-h.z);h.state='attack';h.event=++this.serial;
  const targets=[closest];if(w.targets>1){for(const e of this.enemies){if(e===closest||e.hp<=0)continue;const d=Math.hypot(e.x-h.x,e.z-h.z),a=Math.atan2(e.x-h.x,e.z-h.z)-h.yaw;if(d<=w.range&&Math.abs(Math.atan2(Math.sin(a),Math.cos(a)))<.9)targets.push(e);if(targets.length>=w.targets)break}}
  for(const e of targets){e.hp=Math.max(0,e.hp-w.damage*this.bonuses.damage);e.event=this.serial;e.wait=e.hp>0?.12:1.8;e.state=e.hp<=0?'death':'hit';if(e.hp<=0)this.kills++;this.events.push({x:h.x,z:h.z,tx:e.x,tz:e.z,weapon:h.weapon,range:w.range,yaw:h.yaw,gun:!!w.gun,killed:e.hp<=0,boss:e.variant==='boss',primary:e===closest});}
 }
 chooseUpgrade(id){
  if(!this.upgradePending||this.result!=='playing')return false;
  if(id==='damage')this.bonuses.damage+=.2;
  else if(id==='rate')this.bonuses.rate+=.15;
  else if(id==='speed')this.bonuses.speed+=.12;
  else if(id==='tower'){this.towerLevel++;}
  else if(id==='heal')this.hero.hp=Math.min(this.hero.maxHP,this.hero.hp+35);
  else return false;
  this.upgradePending=false;return true;
 }
 fireTowers(dt){
  for(const t of this.towers){
   this.towerTimers[t.id]=Math.max(0,this.towerTimers[t.id]-dt);
   if(this.towerTimers[t.id]>0)continue;
   let target=null,dist=10+this.towerLevel;
   for(const e of this.enemies){if(e.hp<=0)continue;const d=Math.hypot(e.x-t.x,e.z-t.z);if(d<dist){dist=d;target=e}}
   if(!target)continue;
   this.towerTimers[t.id]=Math.max(.4,1.35-.15*this.towerLevel);
   target.hp=Math.max(0,target.hp-(2+this.towerLevel));target.event=++this.serial;target.wait=target.hp>0?.12:1.8;target.state=target.hp<=0?'death':'hit';
   this.towerShots++;if(target.hp<=0){this.towerKills++;this.kills++}
   this.events.push({x:t.x,y:3.7,z:t.z,tx:target.x,tz:target.z,weapon:'Tower',gun:true,killed:target.hp<=0,boss:target.variant==='boss',primary:true,source:'tower'});
  }
 }
 hurt(damage){const h=this.hero;if(this.hitCooldown>0)return;h.hp=Math.max(0,h.hp-damage*(h.armor==='heavy'?.65:h.armor==='light'?.85:1));this.hitCooldown=.5;h.event=++this.serial;if(h.hp<=0){h.state='death';this.result='defeat'}}
 separate(dt){
  const cells=new Map(),size=1.2;
  for(const e of this.enemies){if(e.hp<=0)continue;const x=Math.floor(e.x/size),z=Math.floor(e.z/size),key=x+','+z;let bucket=cells.get(key);if(!bucket)cells.set(key,bucket=[]);bucket.push(e)}
  for(const [key,bucket] of cells){const [x,z]=key.split(',').map(Number);for(const e of bucket){let dx=0,dz=0;for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)for(const other of cells.get((x+i)+','+(z+j))||[]){if(other===e)continue;let a=e.x-other.x,b=e.z-other.z,d=Math.hypot(a,b);if(d<.0001){a=e.id<other.id?-.01:.01;b=0;d=.01}if(d<.72){dx+=a/d*(.72-d);dz+=b/d*(.72-d)}}const v=Math.hypot(dx,dz);if(v>0){const step=Math.min(v*dt*3,dt*1.7);e.x=clamp(e.x+dx/v*step,-12,12);e.z=clamp(e.z+dz/v*step,-12,12)}}}
 }
 snapshot(){return [this.hero,...this.enemies]}
 drain(){return this.events.splice(0)}
}
