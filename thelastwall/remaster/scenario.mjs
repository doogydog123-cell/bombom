// Isolated visual load-test only; no production account or combat state.
export const LIMIT=200;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const types=['zombie','zombie-arm','brute','crawler'];
export class Scenario {
 constructor(count=30){this.count=clamp(Math.floor(Number(count)||30),1,LIMIT);this.reset()}
 reset(){this.mode=this.mode||'mixed';this.time=0;this.shot=0;this.attackHold=0;this.serial=0;this.events=[];this.kills=0;this.hero={id:'hero',model:'survivor',x:0,z:2,yaw:0,state:'idle',weapon:'Rifle',life:1,event:0,moving:false};this.enemies=Array.from({length:this.count},(_,i)=>this.spawn(i,1));}
 spawn(i,life){const angle=i*2.399963+life*.71,r=7+(i%7)*.63;const variant=this.mode==='boss'&&i===0?'boss':i%7===0?'runner':i%5===0?'tank':'normal';return{id:'enemy-'+i,variant,model:variant==='boss'||variant==='tank'?'brute':variant==='runner'?'zombie-arm':types[i%4],x:Math.cos(angle)*r,z:Math.sin(angle)*r,yaw:angle+Math.PI,state:'run',hp:variant==='boss'?40:variant==='tank'?10:variant==='runner'?2:3+(i%4===2?3:0),life,wait:0,event:0};}
 resize(n){this.count=clamp(Math.floor(Number(n)||1),1,LIMIT);this.reset()}
 step(dt,input={}){
  dt=clamp(Number(dt)||0,0,.05);if(!dt)return;this.time+=dt;this.shot-=dt;this.attackHold=Math.max(0,this.attackHold-dt);
  const h=this.hero,dx=Number(input.x)||0,dz=Number(input.z)||0,len=Math.hypot(dx,dz);
  if(len){h.x=clamp(h.x+dx/len*4*dt,-11,11);h.z=clamp(h.z+dz/len*4*dt,-11,11);h.moveYaw=Math.atan2(dx,dz);h.yaw=h.moveYaw}
  h.moving=!!len;h.state=this.attackHold>0?'attack':len?'run':'idle';
  let closest=null,dist=Infinity;
  for(let i=0;i<this.enemies.length;i++){
   const e=this.enemies[i];if(e.hp<=0){e.state='death';e.wait-=dt;if(e.wait<=0)this.enemies[i]=this.spawn(i,e.life+1);continue}
   const x=h.x-e.x,z=h.z-e.z,d=Math.hypot(x,z);
   if(d<dist){dist=d;closest=e}e.yaw=Math.atan2(x,z);
   if(e.wait>0){e.wait-=dt;e.state='hit';continue}
   if(d>1.15){const speed=e.variant==='boss'?.75:e.variant==='runner'?2.8:e.variant==='tank'?.85:e.model==='brute'?1.0:e.model==='crawler'?1.1:1.65;e.x+=x/d*speed*dt;e.z+=z/d*speed*dt;e.state='run'}
   else e.state='attack';
  }
  const gun=['Pistol','Rifle','Shotgun','SMG'].includes(h.weapon);
  if(gun&&closest){h.yaw=Math.atan2(closest.x-h.x,closest.z-h.z);h.targetId=closest.id}else h.targetId=null;
  if(closest&&dist<(gun?10:2.1)&&this.shot<=0){this.shot=gun?.32:.75;this.attackHold=gun?.18:.60;h.yaw=Math.atan2(closest.x-h.x,closest.z-h.z);h.state='attack';h.event=++this.serial;closest.hp--;closest.event=this.serial;closest.wait=closest.hp>0?.24:2;if(closest.hp<=0){closest.state='death';this.kills++}else closest.state='hit';this.events.push({x:h.x,z:h.z,tx:closest.x,tz:closest.z,weapon:h.weapon,gun,killed:closest.hp<=0,boss:closest.variant==='boss'});}
 }
 snapshot(){return [this.hero,...this.enemies]}
 drain(){return this.events.splice(0)}
}
