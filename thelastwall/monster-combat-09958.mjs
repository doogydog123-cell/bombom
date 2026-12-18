import source from './monster-source-09958.mjs';
// Source formula core. Modifiers supplied by the caller; no implicit crit or minimum damage.
export function sourceDamage({atk=0,defense=0,ratios=null,maxHp=0,currentHp=0,attackerMaxHp=0,attackerHp=0,element=0,dungeon=0,multiplier=1,critMultiplier=1,power=1,buffCount=0}){
 if(!ratios)return 0;
 const [mode,permille=0,flat=0,subject=0,cap=0]=ratios;
 let n;
 if(mode===4||mode===5){const hp=mode===4?(subject===1?attackerMaxHp:maxHp):(subject===1?attackerHp:currentHp);n=hp*permille/1000;if(cap>0)n=Math.min(n,atk*cap/1000);}
 else {const sum=defense+atk;const defenseFactor=sum===0?1:Math.max(1-defense/sum,.5);n=(multiplier*(atk+element+dungeon)*defenseFactor*permille/1000+flat)*critMultiplier*power;}
 return Math.ceil(Math.max(0,n*(1+buffCount)));
}
export function stageStats(stage,id,chapter){const row=source.stages[stage];return row?.chapter===chapter?row.monsters[id]??null:null;}
export function initialCooldown(id){return source.skills[id]?.StartSkillCD??null;}
export function repeatCooldown(id,attackSpeed,skillSpeed=0,offset=0){const q=source.skills[id];if(!q)return null;if(q.Tpye===1)return attackSpeed>0?1/attackSpeed:null;if(q.Tpye===99)return q.InitialSkillCD;return Math.max(0,q.InitialSkillCD*(1-skillSpeed)-offset);}
export function stopRange(id){const a=source.monsters[id]?.BtreeByParams;return a?.length>=8&&a[3]>0&&a[7]>=0?a[7]:null;}
export function attack30203(origin,target,unit=5){const a=source.attack30203,angle=Math.atan2(target.y-origin.y,target.x-origin.x),off=a.emitter.born[4]*unit;return {x:origin.x+Math.cos(angle)*off,y:origin.y+Math.sin(angle)*off,r:a.bullet.shapeParam[0]*unit,raw:a.count.Damage[0][1][1],delay:a.events.find(e=>e[0]==='DoEmitter'&&e[2][0]===a.emitter.ID)[1],duration:a.bullet.timeLen,lock:a.events.find(e=>e[0]==='ForbidRun')[2][1],maxTargets:a.bullet.atkUnitsMax};}
export function installMonsterCore58(){globalThis.__LW_MONSTER58={source,sourceDamage,stageStats,initialCooldown,repeatCooldown,stopRange,attack30203};return globalThis.__LW_MONSTER58;}
