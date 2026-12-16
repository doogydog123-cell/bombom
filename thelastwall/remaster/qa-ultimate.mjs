// node thelastwall/remaster/qa-ultimate.mjs
// Early chapter only; later weapon/hero/account effects are reference data.
import assert from 'node:assert/strict';
import {Scenario} from './scenario.mjs';
import {ULTIMATE_SOURCE} from './ultimate-source.mjs';
const s=new Scenario();s.map='chapter1';s.reset();s.hero.x=s.hero.z=0;
const enemy=(id,x,z,hp)=>({id,x,z,hp,maxHP:hp,variant:'normal'});
const a=enemy('a',1,1,1000),b=enemy('b',43.99,0,100),c=enemy('c',44,0,100);s.enemies=[a,b,c];
assert.equal(s.ultimateEnergy,0);assert.equal(s.activateSkill(),false);
for(let i=0;i<49;i++)s.hitEnemy(a,1);
assert.equal(s.ultimateEnergy,98);assert.equal(s.canUseUltimate,false);
s.hitEnemy(a,0);assert.equal(s.ultimateEnergy,98);
s.hitEnemy(a,1);assert.equal(s.canUseUltimate,true);
s.hitEnemy(a,1);assert.equal(s.ultimateEnergy,100);
assert.equal(s.activateSkill(),true);assert.deepEqual([a.hp,b.hp,c.hp],[937,88,100]);
assert.equal(s.ultimateEnergy,4);assert.equal(s.activateSkill(),false);
assert.deepEqual([s.skillTime,s.skillCooldown],[0,0]);
s.ultimateEnergy=100;s.chapterPrep=true;assert.equal(s.activateSkill(),false);
s.chapterPrep=false;s.enemies=[];assert.equal(s.activateSkill(),false);
s.reset();assert.equal(s.ultimateEnergy,0);assert.equal(ULTIMATE_SOURCE.weapons.length,12);
console.log('Early chapter ultimate regression passed');
