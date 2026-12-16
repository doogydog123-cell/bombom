// Isolated engine regression. Run: node thelastwall/remaster/qa-stage-grant.mjs
// No rendering, production engine, storage or account access.
import assert from 'node:assert/strict';
import {Scenario} from './scenario.mjs';
let passed=0;
function check(actual,expected){assert.deepEqual(actual,expected);passed++}
const s=new Scenario();s.map='chapter1';s.reset();
check([s.chapterIndex,s.chapterGold,s.stageTotal],[0,0,8]);
// Controlled stage jumps: economy isolation only, not a campaign clear.
s.chapterIndex=1;s.wave=2;s.beginChapterStage();
const schedule=s.schedule;
check(s.chapterGold,4);
check(s.buildChapter(121001),false);
check(s.buildChapter(511011),true);
s.beginChapterStage();
check(s.chapterGold,2);
check(s.schedule===schedule,true);
check(!!s.chapterBuildings[511000],true);
check(s.buildChapter(531011),true);
check(s.buildChapter(531011),false);
check(s.startChapterDefense(),true);
s.step(.05,{});
const stageTime=s.stageTime;
s.beginChapterStage();
check([s.chapterPrep,s.stageTime,s.chapterGold],[false,stageTime,0]);
s.chapterIndex=2;s.wave=3;s.beginChapterStage();
check(s.chapterGold,2);
check(s.buildChapter(581011),true);
s.chapterIndex=3;s.wave=4;s.beginChapterStage();
check(s.chapterGold,4);
check(s.buildChapter(121001),true);
check(s.chapterGold,1);
s.reset();
check([s.chapterIndex,s.chapterGold,s.chapterStageStarted,Object.keys(s.chapterBuildings).length],[0,0,0,0]);
// Actual engine steps, no artificial enemy removal or hero stat changes.
for(let i=0;i<2400&&s.result==='playing'&&s.wave===1;i++){s.step(.05,{skill:true});s.drain()}
check([s.wave,s.kills,s.hero.hp,s.chapterGold,s.chapterPrep],[2,8,100,4,true]);
console.log(JSON.stringify({passed,scope:'engine-only, no browser',firstWaveSeconds:s.time}));
