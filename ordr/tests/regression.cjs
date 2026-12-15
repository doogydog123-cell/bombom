// Run: node ordr/tests/regression.cjs
// Exercises actual extracted game functions with isolated deterministic state.
// Does not emulate graphics, Firebase, or player combat.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),src=fs.readFileSync(path.join(root,'game.js'),'utf8'),html=fs.readFileSync(path.join(root,'index.html'),'utf8');
new vm.Script(src,{filename:'game.js'});
const version=src.match(/BUILD_VERSION931='([^']+)'/)[1];
assert.ok(html.includes('game.js?v='+version));assert.ok(html.includes('data-expected="'+version+'"'));
const data=JSON.parse(fs.readFileSync(path.join(root,'assets/data.js'),'utf8').trim().replace(/^const DATA = /,'').replace(/;$/,''));
const extract=(start,end)=>{const a=src.indexOf(start),b=src.indexOf(end,a);assert.ok(a>=0&&b>a,start);return src.slice(a,b)};
const c=vm.createContext({DATA:data});
vm.runInContext(`
let difficulty,round,phase,ended,enemies,storyDone,death,deathClock,legendWisp,wisp,navChoice,clock,spawned,spawnt,result;
const STORY_DATA=Array.from({length:14},(_,i)=>({name:String(i+1)}));
const checkQuests=()=>{},notice=()=>{},updateHUD=()=>{},updateUI=()=>{},refreshLog=()=>{},getModel=()=>{},playMusic=()=>{};
const chooseNav=id=>{navChoice=id},finish=(win,msg)=>{ended=true;result={win,msg}};
`+extract('function maxRound(){','function cap(')+extract('function storyRequirement(){','function storyStats(')+extract('function duration978(d){','function migrateBalance978(')+extract('function nextRound(){','\nfunction enemyData')+extract('function encode917(root){','function pack917(')+extract('function validateProgress986(v,p){','function parse917('),c);
function run(code){return vm.runInContext(code,c)}
let checks=0;
for(let d=1;d<=6;d++){
 run(`difficulty=${d};round=0;phase='prep';ended=false;enemies=[];storyDone=14;death=20;deathClock=0;legendWisp=0;wisp=5;navChoice=null;result=null`);
 for(let i=0;i<70&&!run('ended');i++)run('nextRound()');
 assert.equal(run('result.win'),true);assert.equal(run('round'),d===1?40:d===2?50:65);assert.equal(run('wisp'),run('round')*5);checks++;
 if(d>=3){run("round=35;phase='wave';ended=false;storyDone=storyRequirement()-1;nextRound()");assert.equal(run('result.win'),false);checks++;run("round=50;phase='wave';ended=false;enemies=[];death=1;nextRound()");assert.equal(run('phase'),'transition');assert.equal(run('death'),20);assert.equal(run('legendWisp'),d===6?0:d===5?1:2);run('nextRound()');assert.equal(run('round'),51);checks++}
 if(d>1){run("round=10;phase='wave';ended=false;enemies=[{hp:1,d:{boss:true,round:10}}];nextRound()");assert.equal(run('result.win'),false);checks++}
}
for(let i=0;i<1000;i++){
 assert.equal(run(`(()=>{const u={uid:${i+1},hp:100},q={u},root={units:[u],queue:[q],selection:new Set([u.uid])};u.self=u;const v=decode917(JSON.parse(JSON.stringify(encode917(root))));return v.units[0]===v.queue[0].u&&v.units[0].self===v.units[0]&&v.selection.has(u.uid)})()`),true);checks++;
}
for(const bad of ["{nodes:[['o',[['__proto__',1]]]],root:['r',0]}","{nodes:[['o',[['x',1],['x',2]]]],root:['r',0]}","{nodes:[],root:['r',5]}"]){assert.throws(()=>run('decode917('+bad+')'));checks++}
console.log('ORDR '+version+': '+checks+' regression checks passed (round transitions + graph codec).');

 // Actual combat primitives: isolated source functions, not a full game replay.
 vm.runInContext(`
 const DIFFS=DATA.difficulty,unitZone=u=>u.y<-50?'story':'line';
 let sim=0,serial=0,kills=0,bossKilled=false,explosionBonus925=0,skillStats={damage:0,by:{}},rewarded=0,storyPaid=0;
 const along=()=>[0,0,0],storyDestroyed=()=>storyPaid++,advanceEvolution=()=>{},rewardKill=()=>rewarded++;
 `+extract('function diff(){','function maxRound(')+extract('function cap(){','function rollInt(')+extract('const hpFactors978=','function duration978(')+extract('function enemyData(base){','function finish(')+extract('function lineCount(){','function storyRequirement(')+extract('function checkDeath(dt){','function state(')+extract('function targetsAt(center,r){','const sourceAura920')+extract('function normalLine925(e){','function calcExplosionBonus925(')+extract('function explosionMultiplier925(e){','const auras925=')+extract('function ordinary937(e){','function resolveProc937(')+extract('function poisonArmor962(e){','function applyPoison962(')+extract("function damage(u,e,d,type='physical',aid=null){",'let bossKilled=false;'),c);
 let combatChecks=0;
 for(let d=1;d<=6;d++){
  for(let n=1;n<=(d===1?40:d===2?50:65);n++){
   const v=run(`difficulty=${d};round=${n};enemies=[];spawned=0;serial=0;for(let i=0;i<(DATA.rounds[round-1].boss?1:35);i++)spawn();({count:enemies.length,valid:enemies.every(e=>Number.isFinite(e.hp)&&e.hp>0&&e.hp===e.max&&Number.isFinite(e.d.speed)),unique:new Set(enemies.map(e=>e.uid)).size})`);
   const row=data.rounds[n-1],expected=(row.boss?1:35)+(row.extraBoss?1:0);assert.equal(v.count,expected);assert.equal(v.unique,expected);assert.ok(v.valid);combatChecks++;
  }
  for(const n of [35,41,51]){
   if(n>(d===1?40:d===2?50:65))continue;
   assert.equal(run(`difficulty=${d};round=${n};phase='wave';ended=false;death=20;deathClock=0;enemies=Array.from({length:cap()-1},()=>({hp:1,d:{}}));checkDeath(.5);death`),20);
   assert.equal(run("enemies.push({hp:1,d:{}});checkDeath(.5);death"),19);
   assert.equal(run("for(let i=0;i<19;i++)checkDeath(.5);ended&&death===0&&!result.win"),true);combatChecks+=3;
  }
 }
 let seed=987;const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 for(let i=0;i<2000;i++){
  const list=Array.from({length:100},(_,uid)=>({uid,x:random()*30-15,y:i%2?-95+random()*28-14:random()*30-15,hp:random()<.1?0:100,d:{mission:random()<.1}}));
  const center={x:random()*30-15,y:i%2?-95:0},radius=random()*15;
  const expected=list.filter(e=>e.hp>0&&!e.d.mission&&(e.y<-50)===(center.y<-50)&&(e.x-center.x)**2+(e.y-center.y)**2<=radius**2).sort((a,b)=>((a.x-center.x)**2+(a.y-center.y)**2)-((b.x-center.x)**2+(b.y-center.y)**2)||a.uid-b.uid).map(e=>e.uid);
  c.testEnemies=list;c.center=center;c.radius=radius;
  assert.deepEqual(Array.from(run('enemies=testEnemies;targetsAt(center,radius).map(e=>e.uid)')),expected);combatChecks++;
 }
 for(let i=0;i<1000;i++){
  const hp=1+Math.floor(random()*100000),raw=1+Math.floor(random()*200000),armor=Math.floor(random()*150),res=.1;
  c.testEnemy={hp,max:hp,x:0,y:0,d:{armor,magicRes:res,boss:i%10===0}};c.raw=raw;
  const type=['physical','magic','pure','explosive'][i%4],mult=[1/(1+.06*armor),1-res,1,1][i%4],expected=Math.min(hp,raw*mult);
  const v=run(`kills=0;rewarded=0;bossKilled=false;skillStats={damage:0,by:{}};let e=testEnemy;let dealt=damage({},e,raw,'${type}','test');let again=damage({},e,raw,'${type}','test');({dealt,hp:e.hp,again,kills,rewarded,damage:skillStats.damage,bossKilled})`.replace('let e=','var e=').replace('let dealt=','var dealt=').replace('let again=','var again='));
  assert.ok(Math.abs(v.dealt-expected)<1e-7);assert.equal(v.kills,hp<=expected||hp<=expected*2?1:0);assert.equal(v.rewarded,v.kills);assert.ok(v.hp>=0);if(expected===hp)assert.equal(v.again,0);assert.equal(v.bossKilled,!!(i%10===0&&v.kills));combatChecks++;
 }
 console.log('ORDR combat primitives: '+combatChecks+' checks passed.');
