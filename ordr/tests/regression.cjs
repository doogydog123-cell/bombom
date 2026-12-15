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
