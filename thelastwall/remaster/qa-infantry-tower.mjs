// Node: node thelastwall/remaster/qa-infantry-tower.mjs
// Controlled combat fixtures, not a chapter completion test.
import assert from 'node:assert/strict';
import {Scenario} from './scenario.mjs';
import {clearSegment} from './terrain.mjs';
let passed=0;function check(a,b){assert.deepEqual(a,b);passed++}
function make(){const s=new Scenario();s.map='chapter1';s.reset();s.chapterIndex=1;s.wave=2;s.beginChapterStage();check(s.buildChapter(511011),true);return s}
const s=make();check(s.buildChapter(581011),true);s.map='outpost';s.allyTimer=999;
s.allies=[{id:'ally-test',x:-5.8,z:-8,hp:20,maxHP:20,cd:0,wait:0,route:{x:999,z:999},routeTarget:'dead:1',life:1}];
s.enemies=[{id:'hidden',x:-5.8,z:-4.4,hp:20,maxHP:20,life:1,variant:'normal'},{id:'visible',x:-10.8,z:-8,hp:20,maxHP:20,life:1,variant:'normal'}];
check(clearSegment('outpost',-5.8,-8,-5.8,-4.4,0),false);
check(clearSegment('outpost',-5.8,-8,-10.8,-8,0),true);
s.updateAllies(.05);check(s.enemies.map(e=>e.hp),[20,17]);check(s.allies[0].route,null);check(s.allies[0].routeTarget,'visible:1');check(s.events.length,1);
s.enemies[1].hp=0;s.updateAllies(.05);check(s.allies[0].routeTarget,'hidden:1');
s.allies[0].wait=.5;s.allies[0].moving=true;s.updateAllies(.05);check(s.allies[0].moving,false);
const m=make();check(m.buildChapter(540011),true);
m.enemies=[{id:'p',x:10,z:29.5,hp:9,maxHP:9,variant:'normal'},{id:'s',x:10,z:30.5,hp:9,maxHP:9,variant:'normal'},{id:'outside',x:10,z:36,hp:9,maxHP:9,variant:'normal'}];
m.fireTowers(.05);
check(m.enemies.map(e=>e.hp),[0,0,9]);check([m.kills,m.towerKills],[2,2]);check([m.towerShots,m.events.filter(e=>e.primary).length],[1,1]);check([m.events[0].primary,m.events[0].gun],[false,false]);check(m.events.at(-1).blastRadius,3);
console.log(JSON.stringify({passed,scope:'engine only'}));
