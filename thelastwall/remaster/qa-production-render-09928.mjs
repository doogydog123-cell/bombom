import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {actorStyle,worldPoint,cameraSpec,stickDelta,crossingGuard} from '../production-render-09928.mjs';
import {facilityFaces,facilityScale,supportedFacility} from './live-facilities.mjs';
import {facilityPreviewSVG} from './facility-models.mjs';
import {terrainTheme} from './live-ground.mjs';
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
function literal(key){const start=html.indexOf('const '+key+'=')+('const '+key+'=').length;const end=html.indexOf(';\n',start);return JSON.parse(html.slice(start,end))}
const data=literal('DATA'),source=literal('SOURCE7'),gear=literal('SOURCE6');let tests=0;const check=(v,m)=>{assert.ok(v,m);tests++};
for(const k of [...new Set(Object.values(data.sourceBuildings).map(x=>x.kind))]){
 check(supportedFacility(k),'facility kind '+k);const scale=facilityScale(k,11,16,5);check(scale.height>0&&Number.isFinite(scale.height),'height');
 const final=facilityFaces(k,11,16,5,0,1,.55,true),early=facilityFaces(k,11,16,5,0,1,0,true);check(final.length>0&&final.every(f=>Number.isFinite(f.color)&&f.points.every(p=>p.every(Number.isFinite))),'finite geometry '+k);const top=fs=>Math.max(...fs.flatMap(f=>f.points.map(p=>p[1])));check(top(early)<top(final),'construction grows '+k);check(facilityPreviewSVG(k).includes('<polygon'),'preview '+k);
}
const models=new Set(['survivor','hero-lis','hero-warden']);const weapons=new Set(['Axe','Guitar','Knife','Pistol','Rifle','Shotgun','SMG','Spear','WoodenBat_Barbed','WoodenBat_Saw']);
for(const h of [{id:0},...source.heroes])for(const w of source.weapons){const a=actorStyle('hero',{},h.id,w.id);check(models.has(a.model)&&weapons.has(a.weapon),'model mapping '+h.id+'/'+w.id);}
const ids={};for(const type of [4,5,6])ids[type]=Number(Object.keys(gear.equip).find(id=>gear.equip[id].type===type&&gear.equip[id].color===0));
check(actorStyle('hero',{},0,101,{4:ids[4]},gear.equip).armorParts.helmet==='light','helmet');check(actorStyle('hero',{},0,101,{4:ids[4]},gear.equip).armorParts.vest==='none','unequipped vest');check(actorStyle('hero',{},0,701,{5:ids[5]},gear.equip).armorParts.vest==='light','vest');check(actorStyle('hero',{},0,101,{6:ids[6]},gear.equip).armorParts.shin==='light','boots');check(actorStyle('unit',{aoe:true},0,101).armor==='heavy','unit');check(actorStyle('enemy',{boss:true},0,101).model==='boss-new','boss');
for(const c of data.chapters)check(terrainTheme(c.name,'').length===3,'theme '+c.id);
console.log(JSON.stringify({passed:tests,facilityKinds:9,heroMappings:source.heroes.length+1,weaponMappings:source.weapons.length,chapters:data.chapters.length,scope:'model selection, gear slots, geometry and theme only; not GPU'}));
