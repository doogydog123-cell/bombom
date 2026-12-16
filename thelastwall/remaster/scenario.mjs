import {earlyUltimate,chargeOnHit,ultimateReady} from './ultimate-source.mjs?v=09924';
import {facilityObstacles,facilityClear,facilityMove,facilityRoute,facilityRelocate,perimeter} from './facility-collision.mjs?v=09923';
// Independent combat prototype. No production save or account dependencies.
import {mapData,towerPositions,blocked,clearSegment,relocate,moveActor,routePoint,towerShotClear,TOWER_HEIGHT} from './terrain.mjs?v=09915';
import {CHAPTER_ONE} from './chapter1.mjs?v=09903';
import {remasterDawn,remasterBuilding,baseReserve} from '../economy-0940.mjs?v=0940';
export const LIMIT=200;
const radius=e=>e.variant==='boss'?.70:e.variant==='tank'?.46:.34;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
// Production SOURCE6 hero attr 5 = 10 world units/s (UNIT37 = 5). The small sandbox retains its original speed.
export function heroMoveSpeed(hero,chapter,bonuses,skillTime){const prototype=hero.model==='hero-lis'?4.6:hero.model==='hero-warden'?3.7:4;return prototype*(chapter?2.5:1)*(hero.armor==='heavy'?.86:1)*bonuses.speed*(skillTime>0&&hero.model==='hero-lis'?1.65:1);}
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
export const HERO_ABILITIES={
 survivor:{name:'집중 사격',cooldown:14,duration:5},
 'hero-lis':{name:'긴급 회피',cooldown:12,duration:3},
 'hero-warden':{name:'방어 태세',cooldown:16,duration:5}
};
export const WEAPON_TRAITS={
 Rifle:{rangeBonus:true},Pistol:{execute:true},Shotgun:{close:true},SMG:{slow:.20},
 Axe:{stagger:.25},Knife:{execute:true},Spear:{pierce:true},Guitar:{stagger:.45},
 WoodenBat_Barbed:{bleed:true},WoodenBat_Saw:{armorPierce:true}
};
export const BOSS_PATTERNS=[
 {name:'충격파',radius:3.3,windup:.9,damage:22},
 {name:'대지 강타',radius:4.7,windup:1.5,damage:28},
 {name:'연속 강타',radius:2.5,windup:.55,damage:15}
];
export class Scenario {
 constructor(count=30){this.count=clamp(Math.floor(Number(count)||30),1,LIMIT);this.reset()}
 reset(){
  this.mode=this.mode||'mixed';this.time=0;this.shot=0;this.attackHold=0;this.serial=0;this.events=[];this.damageEvents=[];this.facilityWalls=[];this.kills=0;this.wave=1;this.result='playing';this.intermission=0;this.hitCooldown=0;this.heroHit=0;this.upgradePending=false;this.towerLevel=0;this.towerKills=0;this.towerShots=0;this.towerTimers=[0,0];this.towerAim=[null,null];this.navTick=0;this.map=this.map||'outpost';this.bonuses={damage:1,rate:1,speed:1,guard:1,crit:0};this.ultimateEnergy=0;this.skillCooldown=0;this.skillTime=0;this.skillModel=null;this.skillUses=0;this.upgrades=[];
  this.hero={id:'hero',model:'survivor',x:0,z:2,yaw:0,state:'idle',weapon:'Rifle',life:1,event:0,moving:false,hp:100,maxHP:100};
  if(this.map==='chapter1'){[this.hero.x,this.hero.z]=CHAPTER_ONE.heroBorn;this.chapterIndex=0;this.chapterStageStarted=-1;this.chapterGold=0;this.chapterBuildings={};this.chapterBaseHP=0;this.chapterBaseMax=0;this.chapterPrep=false;this.allies=[];this.allySerial=0;this.allyTimer=0;this.allyBatch=0;this.allyTrained=0;this.allyKills=0;this.beginChapterStage();}else this.beginWave();
 }
 get collisionWalls(){return this.chapter?this.facilityWalls:[]}
 refreshFacilities(){this.facilityWalls=facilityObstacles(this.chapterBuildings,this.chapterBaseHP);for(const a of [this.hero,...this.enemies,...this.allies]){facilityRelocate(this.map,this.facilityWalls,a,radius(a));a.route=null}}
 recordDamage(a,amount,side){if(amount>0&&Number.isFinite(amount)){if(this.damageEvents.length>=256)this.damageEvents.shift();this.damageEvents.push({x:a.x,z:a.z,amount,side,boss:a.variant==='boss',height:side==='base'?4:a.variant==='boss'?3.6:1.8})}}
 drainDamage(){return this.damageEvents.splice(0)}
 get towers(){return towerPositions(this.map)}
 setMap(id){this.map=id;this.towerAim=[null,null];this.towerTimers=[0,0];relocate(this.map,this.hero,.34);for(const e of this.enemies){relocate(this.map,e,radius(e));e.route=null}}
 get chapter(){return this.map==='chapter1'}
 get challenge(){return this.chapter||this.mode==='survival'}
 beginChapterStage(){
  if(this.chapterStageStarted===this.chapterIndex)return;
  this.chapterStageStarted=this.chapterIndex;
  this.enemies=[];this.stageTime=0;this.schedule=[];this.chapterSpawned=0;
  const stage=CHAPTER_ONE.stages[this.chapterIndex];
  this.chapterGold+=remasterDawn(this.chapterIndex,this.chapterBuildings);
  if(this.chapterIndex>0)this.chapterPrep=true;
  for(const row of stage.spawn)for(let b=0;b<row.BatchCount;b++)for(let i=0;i<row.CountPerBatch[0];i++){
   const area=row.areas[0];this.schedule.push({time:row.Time+b*row.Interval,area,monster:row.MonsterId});
  }
  this.schedule.sort((a,b)=>a.time-b.time);this.stageTotal=this.schedule.length;
 }
 get chapterOptions(){return CHAPTER_ONE.slots.flatMap(s=>s.options.map(id=>(remasterBuilding({...CHAPTER_ONE.buildings[id],slot:s.id,x:s.x,z:s.z}))))}
 chapterReserve(b){return baseReserve(b,this.chapterBuildings,this.chapterOptions.find(o=>o.slot===511000)?.price??2)}
 buildChapter(id){
  if(!this.chapter||!this.chapterPrep)return false;
  const b=this.chapterOptions.find(o=>o.id===id);
  if(!b||this.chapterBuildings[b.slot]||this.chapterGold<b.price+this.chapterReserve(b))return false;
  this.chapterGold-=b.price;this.chapterBuildings[b.slot]={...b};
  if(b.slot===511000){this.chapterBaseMax=b.hp;this.chapterBaseHP=b.hp}
  if(b.slot===531000){this.towerLevel=1;this.towerTimers=[0,0]}
  this.refreshFacilities();return true;
 }
 startChapterDefense(){if(!this.chapter||!this.chapterPrep||!this.chapterBuildings[511000])return false;this.chapterPrep=false;return true}
 spawnChapterDue(dt){
  this.stageTime+=dt;
  while(this.schedule.length&&this.schedule[0].time<=this.stageTime+1e-8){
   const row=this.schedule.shift(),i=this.chapterSpawned++,e=this.spawn(i,this.wave);
   const [,x,z]=row.area.pos,angle=i*2.399963,spread=Math.min(row.area.area[1],row.area.area[2])*.32;
   e.x=x+Math.cos(angle)*spread;e.z=z+Math.sin(angle)*spread;e.sourceMonsterId=row.monster;
   const variant=row.monster===30101?'boss':[2001,2006].includes(row.monster)?'tank':row.monster===1101?'runner':'normal';
   e.variant=variant;e.model=variant==='boss'?'boss-new':variant==='tank'?'tank-new':variant==='runner'?'runner-new':'zombie';
   const stage=CHAPTER_ONE.stages[this.chapterIndex],m=CHAPTER_ONE.monsters[row.monster],a=CHAPTER_ONE.monsterAttrs[row.monster]||{2:150,3:40,5:2},ir=stage.intra[Math.floor(m.Type/1000)]||{};
   // Original ratios; provisional conversion to the remaster's smaller hero damage scale.
   e.hp=e.maxHP=Math.max(1,Math.ceil((a[2]??150)*(stage.ratio[2]??1)*(ir[2]??1)*.02));
   e.sourceAttack=(a[3]??40)*(stage.ratio[3]??1)*(ir[3]??1);e.sourceSpeed=(a[5]??2)*(ir[5]??1);e.sourceCD=m.cd||2;
   facilityRelocate(this.map,this.collisionWalls,e,radius(e));this.enemies.push(e);
  }
 }
 trainAllies(dt){
  const b=this.chapterBuildings[581000];if(!b)return;
  this.allies=this.allies.filter(a=>a.hp>0||a.wait>0);
  this.allyTimer=Math.max(0,this.allyTimer-dt);
  const live=this.allies.filter(a=>a.hp>0).length,cap=b.train[4],batch=b.train[2];
  if(live>=cap){this.allyBatch=0;return}
  if(this.allyTimer>0)return;
  if(!this.allyBatch)this.allyBatch=Math.min(batch,cap-live);
  const id=++this.allySerial,angle=id*2.399963;
  const a={id:'ally-'+id,model:'hero-warden',ally:true,x:b.x+Math.cos(angle)*1.4,z:b.z+Math.sin(angle)*1.4,yaw:0,state:'idle',weapon:'Rifle',armor:'light',hp:20,maxHP:20,life:id,event:0,cd:0,wait:0,route:null};
  facilityRelocate(this.map,this.collisionWalls,a,.34);this.allies.push(a);this.allyTrained++;this.allyBatch--;this.allyTimer=this.allyBatch?b.train[0]:b.train[1];
 }
 updateAllies(dt){
  this.trainAllies(dt);
  for(const a of this.allies){
   if(a.hp<=0){a.wait-=dt;a.state='death';a.moving=false;a.route=null;a.routeTarget=null;continue}
   a.cd=Math.max(0,a.cd-dt);a.wait=Math.max(0,a.wait-dt);
   if(a.wait>0){a.state='hit';a.moving=false;continue}
   let target=null,dist=14,visible=null,visibleDist=Infinity;
   for(const e of this.enemies){if(e.hp<=0)continue;const d=Math.hypot(e.x-a.x,e.z-a.z);if(d<dist){dist=d;target=e}if(d<=6&&d<visibleDist&&clearSegment(this.map,a.x,a.z,e.x,e.z,0)){visible=e;visibleDist=d}}
   target=visible||target;
   const home=this.chapterBuildings[581000],wall=this.collisionWalls.find(o=>o.slot===581000),dest=target||(home&&wall?perimeter(wall,a,.34):home);if(!dest)continue;
   const routeTarget=target?target.id+':'+target.life:'home';
   if(a.routeTarget!==routeTarget){a.route=null;a.routeTarget=routeTarget}
   const range=target?6:2,clear=!!visible||clearSegment(this.map,a.x,a.z,dest.x,dest.z,0),d=Math.hypot(dest.x-a.x,dest.z-a.z);
   if(target&&d<=range&&clear){
    a.yaw=Math.atan2(dest.x-a.x,dest.z-a.z);a.state=a.cd>1.15?'attack':'idle';a.moving=false;a.route=null;
    if(!a.cd){a.cd=1.5;a.state='attack';a.event=++this.serial;this.hitEnemy(target,3);if(target.hp<=0)this.allyKills++;this.events.push({source:'ally',actorId:a.id,x:a.x,z:a.z,tx:target.x,tz:target.z,weapon:'Rifle',gun:true,primary:true,killed:target.hp<=0})}
   }else if(d>range||!clear){
    if(!a.route||Math.hypot(a.x-a.route.x,a.z-a.route.z)<.2||this.navTick%30===0)a.route=facilityRoute(this.map,this.collisionWalls,a,dest,.34);
    const p=a.route||dest,dx=p.x-a.x,dz=p.z-a.z,l=Math.hypot(dx,dz);if(l>.01){const step=Math.min(l,2.5*dt);facilityMove(this.map,this.collisionWalls,a,dx/l*step,dz/l*step,.34,12);a.yaw=Math.atan2(dx,dz)}
    a.state='run';a.moving=true;
   }else{a.state='idle';a.moving=false;a.route=null}
  }
 }
 damageDefender(defender,base,damage){
  if(defender===base&&base){const old=this.chapterBaseHP;this.chapterBaseHP=Math.max(0,old-damage);this.recordDamage(base,old-this.chapterBaseHP,'base');if(!this.chapterBaseHP){this.result='defeat';this.facilityWalls=facilityObstacles(this.chapterBuildings,0)}}
  else if(defender.ally){const old=defender.hp;defender.hp=Math.max(0,old-damage);this.recordDamage(defender,old-defender.hp,'friendly');defender.event=++this.serial;defender.wait=defender.hp>0?.18:1.8;defender.state=defender.hp>0?'hit':'death'}
  else this.hurt(damage);
 }
 beginWave(){const n=this.challenge?Math.min(this.count,5+this.wave*3):this.count;this.enemies=Array.from({length:n},(_,i)=>this.spawn(i,this.wave))}
 spawn(i,life){
  const angle=i*2.399963+life*.71,r=7+(i%7)*.63;
  const variant=(this.mode==='boss'&&i===0||this.challenge&&this.wave===5&&i===0)?'boss':i%7===0?'runner':i%5===0?'tank':'normal';
  const hp=Math.ceil((variant==='boss'?60:variant==='tank'?12:variant==='runner'?4:6+(i%4===2?3:0))*(this.challenge?1+(this.wave-1)*.12:1));
  const enemy={id:'enemy-'+i,variant,model:variant==='boss'?'boss-new':variant==='tank'?'tank-new':variant==='runner'?'runner-new':types[i%4],x:Math.cos(angle)*r,z:Math.sin(angle)*r,yaw:angle+Math.PI,state:'run',hp,maxHP:hp,life,wait:0,event:0,attackTimer:0,telegraph:0,attackHold:0,route:null,patternIndex:0,pattern:0,warningRadius:3.3,slow:0,bleed:0,bleedClock:0};relocate(this.map,enemy,radius(enemy));return enemy;
 }
 resize(n){this.count=clamp(Math.floor(Number(n)||1),1,LIMIT);this.reset()}
 step(dt,input={}){
  dt=clamp(Number(dt)||0,0,.05);if(!dt||this.result!=='playing'||this.upgradePending||this.chapter&&this.chapterPrep)return;
  this.skillCooldown=Math.max(0,this.skillCooldown-dt);this.skillTime=Math.max(0,this.skillTime-dt);if(this.skillModel!==this.hero.model)this.skillTime=0;if(input.skill)this.activateSkill();
  if(this.chapter)this.spawnChapterDue(dt);
  this.time+=dt;this.navTick++;this.shot-=dt;this.attackHold=Math.max(0,this.attackHold-dt);this.hitCooldown=Math.max(0,this.hitCooldown-dt);this.heroHit=Math.max(0,this.heroHit-dt);
  const h=this.hero,w=WEAPONS[h.weapon]||WEAPONS.Rifle,dx=Number(input.x)||0,dz=Number(input.z)||0,len=Math.hypot(dx,dz),speed=heroMoveSpeed(h,this.chapter,this.bonuses,this.skillTime);
  if(len){facilityMove(this.map,this.collisionWalls,h,dx/len*speed*dt,dz/len*speed*dt,.34,11);h.moveYaw=Math.atan2(dx,dz);h.yaw=h.moveYaw}
  h.moving=!!len;h.state=this.heroHit>0?'hit':this.attackHold>0?'attack':len?'run':'idle';
  if(this.intermission>0){this.intermission=Math.max(0,this.intermission-dt);if(this.intermission===0){this.wave++;this.beginWave()}return}
  let closest=null,dist=Infinity,alive=0;this.separate(dt);if(this.chapter)this.updateAllies(dt);
  for(let i=0;i<this.enemies.length;i++){
   const e=this.enemies[i];if(e.hp<=0){e.state='death';e.wait-=dt;if(!this.challenge&&e.wait<=0)this.enemies[i]=this.spawn(i,e.life+1);continue}
   e.slow=Math.max(0,e.slow-dt);if(e.bleed>0){e.bleed=Math.max(0,e.bleed-dt);e.bleedClock+=dt;if(e.bleedClock>=.5){e.bleedClock-=.5;this.hitEnemy(e,.8*this.bonuses.damage);if(e.hp<=0){this.events.push({x:h.x,z:h.z,tx:e.x,tz:e.z,weapon:'WoodenBat_Barbed',gun:false,killed:true,primary:false,source:'bleed'});continue}}}
   alive++;const base=this.chapter&&this.chapterIndex>0&&this.chapterBaseHP>0?this.chapterBuildings[511000]:null,initialDefender=base&&Math.hypot(h.x-e.x,h.z-e.z)>4?base:h;let defender=initialDefender;if(this.chapter){let nearest=Math.min(4,Math.hypot(defender.x-e.x,defender.z-e.z));for(const a of this.allies){const d=Math.hypot(a.x-e.x,a.z-e.z);if(a.hp>0&&d<nearest){nearest=d;defender=a}}}const baseWall=defender===base?this.collisionWalls.find(o=>o.slot===511000):null,goal=baseWall?perimeter(baseWall,e,radius(e)):defender;let x=goal.x-e.x,z=goal.z-e.z,d=Math.hypot(x,z);e.yaw=Math.atan2(x,z);e.attackTimer=Math.max(0,e.attackTimer-dt);
   if(e.variant==='boss'&&e.attackHold>0){e.attackHold=Math.max(0,e.attackHold-dt);e.state='attack';const hd=Math.hypot(h.x-e.x,h.z-e.z);if(hd<dist&&clearSegment(this.map,h.x,h.z,e.x,e.z,0)){dist=hd;closest=e}continue}
   if(e.variant==='boss'&&e.telegraph>0){
    e.telegraph=Math.max(0,e.telegraph-dt);e.state='idle';
    const exposed=facilityClear(this.map,this.collisionWalls,e.x,e.z,goal.x,goal.z,0);
    if(e.telegraph===0){
     e.state='attack';e.event=++this.serial;const pattern=BOSS_PATTERNS[e.pattern];e.attackTimer=e.pattern===2?1.6:3;e.attackHold=e.pattern===2?.6:1.05;
     this.events.push({source:'boss',weapon:'Shockwave',x:e.x,z:e.z,tx:e.x,tz:e.z,gun:false,primary:true,radius:pattern.radius,pattern:pattern.name});
     if(this.challenge&&d<=pattern.radius&&exposed){this.damageDefender(defender,base,pattern.damage)}
     if(this.result==='defeat')return;
    }
    const hd=Math.hypot(h.x-e.x,h.z-e.z);if(hd<dist&&clearSegment(this.map,h.x,h.z,e.x,e.z,0)){dist=hd;closest=e}continue;
   }
   if(e.variant==='boss'&&d<BOSS_PATTERNS[e.patternIndex%3].radius&&e.attackTimer<=0&&facilityClear(this.map,this.collisionWalls,goal.x,goal.z,e.x,e.z,0)){e.pattern=e.patternIndex++%3;e.warningRadius=BOSS_PATTERNS[e.pattern].radius;e.telegraph=BOSS_PATTERNS[e.pattern].windup;e.state='idle';const hd=Math.hypot(h.x-e.x,h.z-e.z);if(hd<dist&&clearSegment(this.map,h.x,h.z,e.x,e.z,0)){dist=hd;closest=e}continue}
   if(e.wait>0){e.wait-=dt;e.state='hit'}
   else if(d>1.15||!facilityClear(this.map,this.collisionWalls,goal.x,goal.z,e.x,e.z,0)){const v=this.chapter?e.sourceSpeed||2:e.variant==='boss'?.75:e.variant==='runner'?2.8:e.variant==='tank'?.85:e.model==='brute'?1: e.model==='crawler'?1.1:1.65;const r=radius(e);if(facilityClear(this.map,this.collisionWalls,e.x,e.z,goal.x,goal.z,r)){e.route=null}else if(!e.route||Math.hypot(e.x-e.route.x,e.z-e.route.z)<.16||(this.navTick+i)%24===0){e.route=facilityRoute(this.map,this.collisionWalls,e,goal,r)}const dest=e.route||goal,dx=dest.x-e.x,dz=dest.z-e.z,dd=Math.hypot(dx,dz);if(dd>.001){const travel=Math.min(e.route?dd:Math.max(0,dd-1.15),v*dt*(e.slow>0?.65:1));facilityMove(this.map,this.collisionWalls,e,dx/dd*travel,dz/dd*travel,r,12);e.yaw=Math.atan2(dx,dz)}e.state='run'}
   else if(e.variant!=='boss'){
    if(e.attackTimer<=0){e.attackTimer=this.chapter?e.sourceCD||2:1;e.event=++this.serial;if(this.challenge){const damage=this.chapter?Math.max(1,(e.sourceAttack||0)*.4):e.variant==='tank'?8:4;this.damageDefender(defender,base,damage)}if(this.result==='defeat')return}
    e.state=e.attackTimer>.35?'attack':'idle';
   }else e.state='idle';
   d=Math.hypot(h.x-e.x,h.z-e.z);if(d<dist&&clearSegment(this.map,h.x,h.z,e.x,e.z,0)){dist=d;closest=e}
  }
  if(this.challenge&&this.towerLevel){this.fireTowers(dt);alive=this.enemies.filter(e=>e.hp>0).length;if(closest?.hp<=0){closest=null;dist=Infinity;for(const e of this.enemies){if(e.hp<=0)continue;const d=Math.hypot(e.x-h.x,e.z-h.z);if(d<dist&&clearSegment(this.map,h.x,h.z,e.x,e.z,0)){dist=d;closest=e}}}}
  if(this.chapter&&!alive){if(this.schedule.length||this.enemies.some(e=>e.wait>0))return;if(this.chapterIndex+1===CHAPTER_ONE.stages.length){this.result='victory';h.state='idle';return}this.chapterIndex++;this.wave++;this.beginChapterStage();return}
  if(this.challenge&&!alive){if(this.enemies.some(e=>e.wait>0))return;if(this.wave===5){this.result='victory';h.state='idle';return}this.intermission=2;this.upgradePending=true;h.hp=Math.min(h.maxHP,h.hp+15);h.targetId=null;return}
  if(w.gun&&closest){h.yaw=Math.atan2(closest.x-h.x,closest.z-h.z);h.targetId=closest.id}else h.targetId=null;
  if(!closest||dist>w.range||this.shot>0||this.heroHit>0)return;
  this.shot=w.interval/this.bonuses.rate/(this.skillTime>0&&h.model==='survivor'?1.45:1);this.attackHold=w.gun?.18:Math.min(.6,w.interval);h.yaw=Math.atan2(closest.x-h.x,closest.z-h.z);h.state='attack';h.event=++this.serial;
  const targets=[closest];if(w.targets>1){for(const e of this.enemies){if(e===closest||e.hp<=0)continue;const d=Math.hypot(e.x-h.x,e.z-h.z),a=Math.atan2(e.x-h.x,e.z-h.z)-h.yaw;if(d<=w.range&&clearSegment(this.map,h.x,h.z,e.x,e.z,0)&&Math.abs(Math.atan2(Math.sin(a),Math.cos(a)))<.9)targets.push(e);if(targets.length>=w.targets)break}}
  for(const e of targets){const trait=WEAPON_TRAITS[h.weapon]||{},distance=Math.hypot(e.x-h.x,e.z-h.z);let damage=w.damage*this.bonuses.damage;if(trait.rangeBonus&&distance>6)damage*=1.2;if(trait.execute&&e.hp/e.maxHP<=.35)damage*=1.45;if(trait.close&&distance<2.5)damage*=1.35;if(trait.pierce&&e!==closest)damage*=.85;if(trait.armorPierce&&e.variant==='tank')damage*=1.5;if(this.skillTime>0&&h.model==='survivor'&&w.gun)damage*=1.3;if(this.bonuses.crit&&((this.serial*2654435761>>>0)%100)<this.bonuses.crit*100)damage*=1.6;this.hitEnemy(e,damage);if(e.hp>0&&e.variant!=='boss'){if(trait.stagger)e.wait=Math.max(e.wait,trait.stagger);if(trait.slow)e.slow=1.2;if(trait.bleed)e.bleed=2;}this.events.push({x:h.x,z:h.z,tx:e.x,tz:e.z,weapon:h.weapon,range:w.range,yaw:h.yaw,gun:!!w.gun,killed:e.hp<=0,boss:e.variant==='boss',primary:e===closest});}
 }
 hitEnemy(e,damage){
  const old=e.hp;if(old<=0||!(damage>0))return;e.hp=Math.max(0,old-damage);this.recordDamage(e,old-e.hp,'enemy');if(this.chapter&&e.hp<old)this.ultimateEnergy=chargeOnHit(this.ultimateEnergy);
  if(e.variant==='boss'&&e.hp>0&&(e.telegraph>0||e.attackHold>0))return;
  e.event=++this.serial;e.wait=e.hp>0?.12:1.8;e.state=e.hp<=0?'death':'hit';if(e.hp<=0)this.kills++;
 }
 chooseUpgrade(id){
  if(!this.upgradePending||this.result!=='playing')return false;
  if(id==='damage')this.bonuses.damage+=.2;
  else if(id==='rate')this.bonuses.rate+=.15;
  else if(id==='speed')this.bonuses.speed+=.12;
  else if(id==='tower'){this.towerLevel++;}
  else if(id==='guard')this.bonuses.guard*=.82;
  else if(id==='crit')this.bonuses.crit+=.15;
  else if(id==='heal')this.hero.hp=Math.min(this.hero.maxHP,this.hero.hp+35);
  else return false;
  this.upgrades.push(id);this.upgradePending=false;return true;
 }
 fireTowers(dt){
  for(const t of this.towers){
   this.towerTimers[t.id]=Math.max(0,this.towerTimers[t.id]-dt);
   const b=this.chapter?this.chapterBuildings[531000]:null,attack=b?CHAPTER_ONE.towerAttack[b.id]:null;
   let target=null,dist=attack?attack.range:10+this.towerLevel;
   for(const e of this.enemies){if(e.hp<=0)continue;const d=Math.hypot(e.x-t.x,e.z-t.z);if(d<dist&&towerShotClear(this.map,t,e)){dist=d;target=e}}
   this.towerAim[t.id]=target?{x:target.x,z:target.z}:null;
   if(!target||this.towerTimers[t.id]>0)continue;
   this.towerTimers[t.id]=attack?attack.cd:Math.max(.4,1.35-.15*this.towerLevel);
   const damage=attack?3*attack.raw/1000*attack.shots:2+this.towerLevel;
   this.hitEnemy(target,damage);
   if(b?.kind===4&&target.hp>0)target.slow=1.2;
   if(b?.kind===3){let remaining=(attack.blastMax||10)-1;for(const e of this.enemies)if(remaining>0&&e!==target&&e.hp>0&&Math.hypot(e.x-target.x,e.z-target.z)<attack.blastRadius){this.hitEnemy(e,damage);remaining--;if(e.hp<=0)this.towerKills++;this.events.push({x:t.x,y:TOWER_HEIGHT,z:t.z,tx:e.x,tz:e.z,weapon:'Tower',gun:false,killed:e.hp<=0,boss:e.variant==='boss',primary:false,source:'tower',towerId:t.id,towerKind:3})}}
   this.towerShots++;if(target.hp<=0)this.towerKills++;
   this.events.push({x:t.x,y:TOWER_HEIGHT,z:t.z,tx:target.x,tz:target.z,weapon:'Tower',gun:true,killed:target.hp<=0,boss:target.variant==='boss',primary:true,source:'tower',towerId:t.id,towerKind:b?.kind,blastRadius:b?.kind===3?attack.blastRadius:0});
  }
 }
 get canUseUltimate(){return this.chapter?ultimateReady(this):this.skillCooldown<=0&&this.result==='playing'&&!this.upgradePending&&!this.intermission}
 activateEarlyUltimate(){if(!ultimateReady(this))return false;this.ultimateEnergy=0;this.skillUses++;const h=this.hero,attack=3*this.bonuses.damage;for(const e of this.enemies){if(e.hp<=0||Math.hypot(e.x-h.x,e.z-h.z)>=earlyUltimate.range)continue;this.hitEnemy(e,Math.max(1,Math.round(attack*earlyUltimate.coefficient)));this.events.push({x:h.x,z:h.z,tx:e.x,tz:e.z,weapon:'Ultimate',gun:false,killed:e.hp<=0,boss:e.variant==='boss',primary:false,source:'ultimate'})}this.events.push({x:h.x,z:h.z,tx:h.x,tz:h.z,weapon:'Ultimate',gun:false,primary:true,source:'ultimate',radius:earlyUltimate.range});return true}
 activateSkill(){if(this.chapter)return this.activateEarlyUltimate();if(this.skillCooldown>0||this.result!=='playing'||this.upgradePending||this.intermission>0)return false;const h=this.hero,a=HERO_ABILITIES[h.model]||HERO_ABILITIES.survivor;this.skillModel=h.model;this.skillCooldown=a.cooldown;this.skillTime=a.duration;this.skillUses++;if(h.model==='hero-warden'){for(const e of this.enemies){if(e.hp<=0||Math.hypot(e.x-h.x,e.z-h.z)>3.2||!clearSegment(this.map,h.x,h.z,e.x,e.z,0))continue;this.hitEnemy(e,5*this.bonuses.damage);if(e.hp>0&&e.variant!=='boss')e.wait=.65;this.events.push({x:h.x,z:h.z,tx:e.x,tz:e.z,weapon:'Guitar',gun:false,killed:e.hp<=0,primary:false,source:'skill'})}}return true}
 hurt(damage){const h=this.hero;if(this.hitCooldown>0)return;const protection=this.skillTime>0?(h.model==='hero-lis'?.35:h.model==='hero-warden'?.45:1):1;const old=h.hp;h.hp=Math.max(0,h.hp-damage*this.bonuses.guard*protection*(h.armor==='heavy'?.65:h.armor==='light'?.85:1));this.recordDamage(h,old-h.hp,'friendly');this.hitCooldown=.5;h.event=++this.serial;h.state=h.hp>0?'hit':'death';this.heroHit=.18;if(h.hp<=0)this.result='defeat'}
 separate(dt){
  const cells=new Map(),size=1.5;
  for(const e of this.enemies){if(e.hp<=0)continue;const x=Math.floor(e.x/size),z=Math.floor(e.z/size),key=x+','+z;let bucket=cells.get(key);if(!bucket)cells.set(key,bucket=[]);bucket.push(e)}
  for(const [key,bucket] of cells){const [x,z]=key.split(',').map(Number);for(const e of bucket){
   const r=radius(e);let dx=0,dz=0;
   for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)for(const other of cells.get((x+i)+','+(z+j))||[]){
    if(other===e)continue;let a=e.x-other.x,b=e.z-other.z,d=Math.hypot(a,b);
    if(d<.0001){a=e.id<other.id?-.01:.01;b=0;d=.01}
    const gap=r+radius(other)+.04;
    if(d<gap){dx+=a/d*(gap-d);dz+=b/d*(gap-d)}
   }
   const v=Math.hypot(dx,dz);if(v>0){const step=Math.min(v*dt*3,dt*1.7);facilityMove(this.map,this.collisionWalls,e,dx/v*step,dz/v*step,r,12)}
  }}
 }
 snapshot(){return [this.hero,...this.enemies.filter(e=>!this.chapter||e.hp>0||e.wait>0),...(this.chapter?this.allies:[])]}
 drain(){return this.events.splice(0)}
}
