'use strict';(()=>{
 const $=id=>document.getElementById(id);let storage;try{storage=window.localStorage}catch{}
 const a=TinyAudio.create({makeAudio:path=>new Audio(path),storage,isHidden:()=>document.hidden});
 const render=()=>{const s=a.settings;for(const [id,key] of [['musicEnabled','music'],['effectsEnabled','effects']])$(id).checked=s[key];for(const [id,key] of [['musicVolume','musicVolume'],['effectsVolume','effectsVolume']]){$(id).value=Math.round(s[key]*100);$(id+'Value').textContent=$(id).value+'%'}};
 for(const [id,key] of [['musicEnabled','music'],['effectsEnabled','effects']])$(id).addEventListener('change',()=>{a.unlock();a.update({[key]:$(id).checked});render()});
 for(const [id,key] of [['musicVolume','musicVolume'],['effectsVolume','effectsVolume']])$(id).addEventListener('input',()=>{a.unlock();a.update({[key]:Number($(id).value)/100});render()});
 document.addEventListener('pointerdown',()=>a.unlock(),{capture:true});document.addEventListener('keydown',()=>a.unlock(),{capture:true});document.addEventListener('visibilitychange',()=>a.visibility());
 document.addEventListener('click',e=>{const b=e.target.closest('button');if(b&&!b.disabled&&['settings','questBtn','inventoryBtn','buildBtn','productionBtn','residentBtn','startBtn','fitBtn'].includes(b.id))a.effect('click')});
 window.TINY_AUDIO={controller:a,select:()=>a.effect('select'),work:kind=>a.effect(TinyAudio.workSound(kind)),commit(event,before,after,engine){const sound=TinyAudio.committed(event,before,after,engine);if(sound)a.effect(sound);if(engine.growth(after).level>engine.growth(before).level)a.effect('level')}};render();
})();
