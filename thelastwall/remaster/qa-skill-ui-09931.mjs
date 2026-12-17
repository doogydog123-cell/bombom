import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {skillPresentation,ultimatePresentation,statusMark} from '../ui-skills-09931.mjs';
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const source=(n)=>JSON.parse(html.slice(html.indexOf('const '+n+'=')+('const '+n+'=').length).split(';\n')[0]);
const cards=source('SOURCE19').cards, passives=source('SOURCE6').passives;
let n=0;const check=(x)=>{assert.ok(x);n++};
for(let i=0;i<10;i++){const f=1501000+i*1000;for(let l=0;l<=8;l++){const m=skillPresentation(f+l);check(m.family===f);check(m.evolution===Math.max(0,l-5));check(existsSync(new URL('../'+m.path,import.meta.url)));if(l>=6)check(!!cards[f+l])}}
for(const k of Object.keys(passives)){const m=skillPresentation(+k);check(m.passive);check(m.evolution===0);check(existsSync(new URL('../'+m.path,import.meta.url)))}
for(const [input,expected] of [[[true,48,0,true],'charging'],[[true,100,0,false],'ready'],[[true,100,0,true],'blocked'],[[true,0,3.42,true],'cooldown'],[[false,100,0,false],'hidden']])check(ultimatePresentation(...input).state===expected);
check(ultimatePresentation(true,120,0,false).charge===100);check(ultimatePresentation(true,-5,0,true).charge===0);check(skillPresentation(123)===null);check(skillPresentation(1501009)===null);
check(statusMark({hp:5,freeze:1,slow:3})==='freeze');check(statusMark({hp:5,slow:2})==='slow');check(statusMark({hp:0,freeze:2})===null);check(statusMark({hp:1})===null);
console.log(`${n} skill UI assertions passed; source card IDs, assets, evolution, passive and ultimate states`);
