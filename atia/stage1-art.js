/* Stage 1 rendering adapter. FLARE CC BY-SA 3.0; PVFX CC0. Credits: assets/README.md. */
(()=>{
const original={...window.AtiaArt};
const data=()=>window.AtiaAssets;
const ranged=new Set(['헌터','궁수']),magic=new Set(['마법사','소환사','사제']);
function direction(dx,dy){if(Math.hypot(dx,dy)<.001)return 7;return (Math.round(Math.atan2(dy,dx)/(Math.PI/4))+5+8)%8}
function sprite(c,key,p,v,now,npc=false){
 const d=data(),a=d?.manifest.sprites[key],im=a&&d.images.get(a.src);if(!im)return false;
 let action='stance',t=now,one=false;
 if(!npc){if(p.hp===0){action='die';t=now-(v?.deathAt??now);one=true}else if(v?.skillUntil>now){action='cast';t=480-(v.skillUntil-now);one=true}else if(v?.hurtUntil>now){action='hit';t=200-(v.hurtUntil-now);one=true}else if(v?.attackUntil>now){action=ranged.has(p.job)||p.species==='archer'?'shoot':magic.has(p.job)||p.species==='mage'?'cast':'swing';t=260-(v.attackUntil-now);one=true}else if(v?.moving)action='run'}
 const clip=a.animations[action]||a.animations.stance,frame=one?Math.min(clip.frames-1,Math.floor(Math.max(0,t)*clip.frames/(action==='die'?clip.duration:action==='cast'&&v?.skillUntil>now?480:action==='hit'?200:260))):Math.floor(t/clip.duration*clip.frames)%clip.frames;
 const dir=npc?7:v?.direction??(v?.facing===-1?1:5),[w,h]=a.cell,[ax,ay]=a.anchor,scale=(p.boss?1.12:p.elite?.87:npc?.85:.76);
 c.save();c.imageSmoothingEnabled=true;c.drawImage(im,dir*w,(clip.row+frame)*h,w,h,p.x-ax*scale,p.y-ay*scale,w*scale,h*scale);c.restore();return true;
}
function monsterKey(m){switch(m.species){case 'archer':return 'skeleton_archer';case 'mage':return 'skeleton_mage';case 'golem':return 'minotaur';case 'guardian':return m.boss&&m.tier>=5?'wyvern':m.boss?'minotaur':'goblin_elite';default:return null}}
window.AtiaArt.person=(c,p,v,now,npc=false)=>{const key=npc?(p.tier===0?'npc_knight':p.tier===3?'npc_wandering_trader':'npc_peasant_man1'):data()?.manifest.classMap[p.job];if(!sprite(c,key,p,v,now,npc))original.person(c,p,v,now,npc)};
window.AtiaArt.monster=(c,p,v,now)=>{const key=monsterKey(p);if(!key||!sprite(c,key,p,v,now))original.monster(c,p,v,now)};
function effect(c,key,x,y,t,size){const d=data(),a=d?.manifest.effects[key],im=a&&d.images.get(a.src),meta=a&&d.metadata.get(a.manifest);if(!im||!meta?.frames?.length)return false;const frames=meta.frames,total=frames.reduce((s,f)=>s+f.duration.numerator_ms/f.duration.denominator,0);let elapsed=Math.max(0,Math.min(.99999,t))*total,frame=frames[frames.length-1];for(const f of frames){elapsed-=f.duration.numerator_ms/f.duration.denominator;if(elapsed<0){frame=f;break}}const q=frame.sheet,[pw,ph]=meta.source_size,[px,py]=meta.pivot,scale=size/Math.max(pw,ph);c.save();c.imageSmoothingEnabled=true;c.drawImage(im,q.x,q.y,q.width,q.height,x-px*scale,y-py*scale,pw*scale,ph*scale);c.restore();return true}
window.AtiaArt.attackFx=(c,p,v,now)=>{if(!v?.attackPoint||v.attackUntil<=now)return;if(ranged.has(p.job)||magic.has(p.job)){original.attackFx(c,p,v,now);return}const [x,y]=v.attackPoint;if(!effect(c,p.job==='기사'?'shield-bash':'dagger-slash',x,y-18,1-(v.attackUntil-now)/260,66))original.attackFx(c,p,v,now)};
window.AtiaArt.impactFx=(c,f,t)=>{if(!effect(c,f.dead?'death-poof':'hit-spark',f.x,f.y-18,t,f.dead?70:48))original.impactFx(c,f,t)};
window.AtiaArt.skillFx=(c,f,t)=>{const key=({기사:'shield-bash',투사:'spin-slash',로그:'dagger-slash',헌터:'hit-spark',궁수:'lightning-strike',마법사:'fire-nova',소환사:'portal-summon',사제:'holy-heal'})[f.job];const chosen=f.kind==='guard'?'shield-bubble':f.kind==='heal'?'holy-heal':key;if(!effect(c,chosen,f.x,f.y-15,t,Math.max(64,Math.min(320,(f.radius||40)*1.7))))original.skillFx(c,f,t)};
const patterns=new Map();
function terrainPattern(c,key){if(patterns.has(key))return patterns.get(key);const d=data(),a=d?.manifest.terrain[key],im=a&&d.images.get(a.src);if(!im)return null;const tile=document.createElement('canvas');tile.width=192;tile.height=96;const g=tile.getContext('2d');g.fillStyle=key==='snowplains'?'#7d898f':key==='grassland'?'#555d36':'#41413e';g.fillRect(0,0,192,96);const [w,h]=a.cell,cols=Math.floor(im.naturalWidth/w);for(let row=-1;row<=4;row++)for(let col=-1;col<=2;col++){const n=((row*3+col)%a.count+a.count)%a.count;g.drawImage(im,n%cols*w,Math.floor(n/cols)*h,w,h,col*96+(row&1?48:0),row*24,w,h)}const p=c.createPattern(tile,'repeat');patterns.set(key,p);return p}
function terrain(c,key,x,y,w,h){const p=terrainPattern(c,key);if(!p)return;c.save();c.fillStyle=p;c.fillRect(x,y,w,h);c.restore()}
window.AtiaStage1={direction,terrain,field(c,cam,state){if(!data())return;const w=cam.width/cam.zoom,h=cam.height/cam.zoom;terrain(c,'grassland',cam.x,cam.y,w,h);for(const r of state.regions||[]){const key=({2:'cave',3:'dungeon',4:'snowplains',6:'cave'})[r.tier];if(!key||r.x+r.radius<cam.x||r.x-r.radius>cam.x+w||r.y+r.radius<cam.y||r.y-r.radius>cam.y+h)continue;c.save();c.beginPath();c.arc(r.x,r.y,r.radius,0,Math.PI*2);c.clip();terrain(c,key,cam.x,cam.y,w,h);c.restore()}}};
})();
