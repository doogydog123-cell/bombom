import {groundArt55,createChapterTerrain55} from './remaster/chapter-art-09955.mjs';
import {sourceWallExtent,createChapterTerrain} from './remaster/chapter-maps-09953.mjs?v=09953';
import {heroModels} from './remaster/hero-models951.mjs';
// Local integration candidate. Production remains the only simulation and save owner.
import {worldPoint,cameraSpec,motionState} from './production-render-09926.mjs';
import {FacilityLayer,facilityScale,paintFacility,supportedFacility,liveFacilityPreviewSVG,muzzlePoint} from './remaster/live-facilities.mjs?v=09939';
import {matchesChapterOne,makeGround,makeLiveGround} from './remaster/live-ground.mjs?v=09939';
import {zoomFactor,wallSpan,wallLocal,wallDistance} from './remaster/visual-rules-09939.mjs?v=09939';

import {fitWall,tuneEarlyWaves} from './remaster/battle-rules-09938.mjs?v=09942';
import {sourceWallBox} from './remaster/source-layout-09942.mjs';
export {worldPoint,cameraSpec};
export function researchZoom(height,unit=5,mode=0){return height*( [1.65,1.15,2.1][mode]||1.65)/(30*unit)}

import {monsterAppearance} from './remaster/monster-appearance-09963.mjs';
const weaponModels={101:'Pistol',201:'Rifle',301:'Rifle',401:'Rifle',501:'Spear',601:'Rifle',701:'Shotgun',801:'Rifle',901:'Rifle',1001:'SMG',1101:'Spear',1201:'Rifle'};
const femaleHeroes=new Set([1002,1003,1005,1007,1008,1011,1016,1019,1020,1023,1029,1030]);
export function actorStyle(k,o,heroId,weaponId,equipment={},equipCatalog={}){
 if(k==='hero'){const id=Number(heroId)||0,grade=i=>{const q=equipCatalog[equipment[i]];return q?(Number(q.color)>=3?'heavy':'light'):'none'},armorParts={helmet:grade(4),vest:grade(5),shoulder:grade(5),shin:grade(6)},armor='none';return {model:id>=3000?'hero-warden':femaleHeroes.has(id)?'hero-lis':'survivor',weapon:weaponModels[weaponId]||'Rifle',armor,armorParts};}
 if(o.fighter948){
  const entry=heroModels.get(Number(o.id));
  if(entry)return {...entry,tint:o.hue};
  const id=o.id,close=o.reach<40;
  const model=femaleHeroes.has(id)?'hero-lis':close?'hero-warden':'survivor';
  const weapon=id===1002?'Rifle':close?(id===1001?'Shotgun':id%2?'Axe':'Spear'):['SMG','Rifle','Pistol'][id%3];
  const armor=close?'heavy':'light';
  return {model,weapon,armor,tint:o.hue,armorParts:{helmet:id%3===0?'none':armor,vest:armor,shoulder:id%2?'heavy':'light',shin:armor}}
 }
 if(k==='unit')return {model:'hero-warden',weapon:o.aoe?'Rifle':'Pistol',armor:o.aoe?'heavy':'light'};
 if(k!=='enemy'||o.dummy)return null;
 const source=monsterAppearance(o);if(source)return source;
 return o.boss?{model:'boss-new',variant:'boss'}:o.elite?{model:'tank-new',variant:'tank'}:{model:['zombie','zombie-arm','crawler','runner-new'][Math.abs(Math.trunc(Number(o.id)||0))%4],variant:'normal'};
}

export function crossingGuard(before,after,obs,r,inside,crosses){return obs.some(o=>!inside(before.x,before.y,o,r)&&(inside(after.x,after.y,o,r)||crosses(before,after,o,r)))}
export function stickDelta(dx,dy,r=48){const n=Math.hypot(dx,dy),f=Math.min(1,r/(n||1));return {dx:dx*f,dy:dy*f}}
export function installProductionRender({loadRenderer,allowCanvasQA=false}={}){
 if(window.__LASTWALL_PRODUCTION_RENDER__)return window.__LASTWALL_PRODUCTION_RENDER__;
 if(typeof draw!=='function'||typeof drawActor37!=='function'||typeof drawStructure37!=='function'||typeof returnLobby!=='function'||typeof walk37!=='function'||!canvas||!ctx)throw Error('Production hooks missing');
 const d={version:'0.99.116-local',camera:'adjustable',zoom:1,frameReady:false,deathModels:0,wallSpans:0,ground3D:false,ground3DFrames:0,threeRevision:null,facilityArt:'0.99.30',turretShots:0,state:'idle',enabled:true,frames:0,actors:0,facilities:0,canvasFacilities:0,blockedCrossings:0,spawnRelocations:0,terrain:false,terrainType:null,mode:null,chapter:null,error:null};
 const button=document.createElement('button');button.id='remasterProductionToggle';button.type='button';button.className='extra47';button.title='리마스터 렌더러 상태 · 오류 시 재시도';$('maptools37').append(button);
 const notice=document.createElement('div');notice.id='remasterVisualStatus35';notice.setAttribute('role','status');notice.hidden=true;canvas.parentElement.append(notice);
 const overlay=document.createElement('section');overlay.id='remasterLoad36';overlay.hidden=true;overlay.innerHTML='<div><strong>전장 준비 중</strong><p>리마스터 그래픽을 준비하고 있습니다.</p><button type="button" data-retry>다시 시도</button><button type="button" data-exit>전투 포기</button></div>';canvas.parentElement.append(overlay);
 const heading=overlay.querySelector('strong'),message=overlay.querySelector('p'),retry=overlay.querySelector('[data-retry]');overlay.querySelector('[data-exit]').onclick=()=>{if(live()){finish(false,true);returnLobby()}};retry.onclick=()=>{if(d.state==='error'){d.state='idle';d.error=null;ensureRenderer()}};
 const gateStyle=document.createElement('style');gateStyle.textContent='#remasterLoad36{position:absolute;inset:0;z-index:99;background:radial-gradient(ellipse,#4b4934,#1e2924 75%);display:grid;place-items:center;color:#f3dfae;text-align:center;padding:20px}#remasterLoad36[hidden],#remasterLoad36 button[hidden]{display:none!important}#remasterLoad36>div{max-width:360px;padding:18px}#remasterLoad36 button{min-height:44px;margin:4px}#battle.remasterWaiting36 #field,#battle:not(.remasterFrame36):not(.canvasQA36) #field{visibility:hidden!important}';document.head.append(gateStyle);

 const pad=document.createElement('div');pad.id='livePad09927';pad.setAttribute('role','group');pad.setAttribute('aria-label','이동 조이스틱');pad.hidden=true;const knob=document.createElement('span');knob.setAttribute('aria-hidden','true');pad.append(knob);canvas.parentElement.append(pad);
 const css=document.createElement('style');css.textContent=`#remasterVisualStatus35{position:absolute;left:50%;bottom:54px;transform:translateX(-50%);z-index:7;pointer-events:none;padding:4px 8px;border:1px solid #b59769;border-radius:5px;background:#252a23ed;color:#ffe4b3;font-size:11px;white-space:nowrap}#remasterVisualStatus35[hidden]{display:none!important}#livePad09927{position:absolute;left:12px;bottom:72px;width:84px;height:84px;border:2px solid #a4b9ac99;border-radius:50%;background:#14242b88;z-index:8;touch-action:none;user-select:none;display:none;box-shadow:0 2px 8px #0006}#livePad09927 span{position:absolute;left:50%;top:50%;width:34px;height:34px;border-radius:50%;border:2px solid #d1dac3;background:#58716bbd;transform:translate(-50%,-50%);pointer-events:none}#livePad09927[hidden]{display:none!important}@media(pointer:coarse),(hover:none){#livePad09927:not([hidden]){display:block}}.live09927 #hp45baseText,.live09927 #hp45baseText+div{display:none!important}.live09927 .hpPair45>div:nth-child(2){display:none!important}.live09927 .hpPair45{grid-template-columns:1fr!important}.live09927 .facilityIcon100.liveIcon09927{width:46px!important;height:46px!important;display:grid;place-items:center;flex:none}.liveIcon09927 svg{width:44px;height:44px}`;document.head.append(css);
 let firstRosterWait=null;
 let renderer=null,layer=null,loading=null,disposed=false,collecting=false,flushed=false,records=[],structures=[],tracked=new WeakMap(),facilityHistory=new WeakMap(),shotHistory=new WeakMap(),serial=0,time=0,lastRun=null,dtNow=0,pointer=null,groundCache=null,deadModels=[],zoom=1;
 window.heroModels951=()=>renderer?.heroReport?.()??null;
 const originalDraw=draw,originalActor=drawActor37,originalStructure=drawStructure37,originalShot=drawShot37,originalSkill=skillArt48,originalExtra=extraWorld48,originalLobby=returnLobby,originalWalk=walk37,originalBuild=renderBuild,originalGround=ground42,originalStep=step,originalSpawn=spawn,originalLaunch=launch37;
 const live=()=>!!activeRun&&!activeRun.settled&&!!hero&&!!base&&(phase==='day'||phase==='night');
 const eligibleRun=()=>live();
 const active=()=>eligibleRun()&&d.enabled;
 const legacyCamera=cameraTick37,originalBox=box37,originalRecordDeath=recordDeath107;
 // A wall across a narrow source-navigation corridor is both visible and collidable.
 const wallCache=new WeakMap(),obs0=obstacles37,inside0=inside37,segment0=segmentBox38;
 const friendly=actor=>actor&&(actor===hero||actor.fighter948||units.includes(actor));
 function wallAvoid(b){return slots.filter(s=>s.b!==b&&Math.hypot(s.x-b.x,s.y-b.y)>1).map(s=>{const ids=[s.b?.id,...(s.options||[])].filter(Boolean),bs=ids.map(id=>originalBox({id,x:s.x,y:s.y}));return {x:s.x,y:s.y,rx:Math.max(5,...bs.map(q=>q.rx)),ry:Math.max(5,...bs.map(q=>q.ry))}}).concat(base?[originalBox(base)]:[])}
 box37=function(b){const box=originalBox(b);if(b.kind!==5||!hero||!base||!activeRun)return box;let v=wallCache.get(b);if(!v||v.nav!==nav42||v.x!==b.x||v.y!==b.y||v.id!==b.id||v.run!==activeRun){v={nav:nav42,x:b.x,y:b.y,id:b.id,run:activeRun,span:(()=>{const slot=slots.find(s=>s.b===b)||slots.find(s=>Math.hypot(s.x-b.x,s.y-b.y)<.01);const raw=DATA.chapters[ci]?.slots?.[slot?.index];const span=sourceWallBox(box,activeRun.mode?null:activeRun.chapter,raw,UNIT37);return !activeRun.mode&&span.source?sourceWallExtent(span,activeRun.chapter,raw,project,UNIT37):fitWall(box,navEnabled42?nav42?.outline:null,wallAvoid(b),base,UNIT37)})()};wallCache.set(b,v);d.wallSpans++;}return {...box,...v.span,obj:b};};
 obstacles37=function(actor){const obs=obs0.apply(this,arguments);return friendly(actor)?obs.filter(o=>o.obj?.kind!==5):obs;};
 const waves0=waves;waves=function(st){const raw=waves0.apply(this,arguments);return activeRun&&!activeRun.mode?tuneEarlyWaves(st.id,raw):raw};
 const build0=buildSlot;buildSlot=function(){const ok=build0.apply(this,arguments);if(ok){for(const a of [hero,...units,...enemy,...(globalThis.team947?.actors()||[])])if(a){a.route42=null;a.path38=null;a.route37=null}}return ok};
 inside37=function(x,y,o,r){if(!o.angle)return inside0.apply(this,arguments);const q=wallLocal({x,y},o);return inside0(q.x,q.y,{x:0,y:0,rx:o.rx,ry:o.ry},r)};
 segmentBox38=function(a,b,o,r=0){if(!o.angle)return segment0.apply(this,arguments);return segment0(wallLocal(a,o),wallLocal(b,o),{x:0,y:0,rx:o.rx,ry:o.ry},r)};
 const target0=selectEnemyTarget5;
 selectEnemyTarget5=function(e){const t=target0.apply(this,arguments);if(!activeRun||!t||t.kind===5||e.dummy||!e.profile||e.profile.range>35)return t;const wall=blockingWall86(e,t);return wall||t;};
 function applyZoom(v){zoom=Math.max(.55,Math.min(1.8,v));d.zoom=zoom;if(live()&&!overview37)cameraTick37(1,true);}
 canvas.addEventListener('wheel',e=>{if(!live()||modal||controlOverlay100()||buildOpen81||overview37)return;e.preventDefault();applyZoom(zoom*Math.exp(-Math.sign(e.deltaY)*.12));},{passive:false});
 $('zoom47').onclick=()=>{viewPrefs47.zoom=(viewPrefs47.zoom+1)%3;saveView47();syncPrefs47();applyZoom(1)};
 recordDeath107=function(o,k){if(!active())return originalRecordDeath.apply(this,arguments);if(!o||!Number.isFinite(o.x)||!Number.isFinite(o.y)||!viewPrefs47.effects)return;const style=actorStyle(k,o,0,weapon7().id,account.equipment,SOURCE6.equip);if(!style)return;const frame=snapshot(o,k,style);const duration=style.deathDuration||(o.boss?1.5:.9);deadModels.push({frame:{...frame,state:'death',hp:0,event:frame.event+1,moving:false,hitFlash:false,deathDuration:duration},start:time,until:time+duration});if(deadModels.length>64)deadModels.shift();d.deathModels++;};
 cameraTick37=function(dt,instant=false){if(!d.enabled||!hero||!eligibleRun()||overview37)return legacyCamera.apply(this,arguments);const a=instant?1:Math.min(1,Math.max(0,dt)*9),target=researchZoom(CH37,UNIT37,0)*zoomFactor(viewPrefs47.zoom,zoom);camera37.x+=(hero.x-camera37.x)*a;camera37.y+=(hero.y-camera37.y)*a;camera37.z+=(target-camera37.z)*a;};
 if(d.enabled){showRange37=false;$('range37').textContent='사거리 OFF';}
 function status(){const waiting=active()&&!allowCanvasQA&&(!d.frameReady||d.state!=='ready');overlay.hidden=!waiting;$('battle').classList.toggle('remasterWaiting36',waiting);$('battle').classList.toggle('remasterFrame36',d.frameReady&&d.state==='ready');$('battle').classList.toggle('canvasQA36',allowCanvasQA);const h=d.state==='error'?'3D 그래픽을 시작할 수 없습니다':'전장 준비 중',m=d.state==='error'?'WebGL2 또는 그래픽 드라이버를 확인한 뒤 다시 시도하세요. 구버전 화면으로 자동 전환하지 않습니다.':'리마스터 그래픽 준비가 끝나면 전투가 시작됩니다.';if(heading.textContent!==h)heading.textContent=h;if(message.textContent!==m)message.textContent=m;retry.hidden=d.state!=='error';notice.hidden=true;}

 // Observe actual successful projectile emission; do not modify cadence, targets or projectile coordinates.
 launch37=function(o,t,q,kind,opt){const n=bullets37.length,r=originalLaunch.apply(this,arguments);if(kind==='building'&&o&&o.kind>=2&&o.kind<=4&&bullets37.length>n){const shot=bullets37[bullets37.length-1];shotHistory.set(o,{at:time,angle:shot.angle});d.turretShots++;}return r};

 function buttonText(){button.hidden=!eligibleRun();button.textContent=d.state==='loading'?'3D 준비 중':d.state==='ready'?'리마스터 3D ON':d.state==='error'?'3D 오류 · 재시도':'3D 준비';button.setAttribute('aria-pressed',String(d.enabled));status()}
 function fail(e){d.error=String(e?.message||e);d.state='error';d.frameReady=false;console.warn('Lastwall remaster: rendering stopped',e);try{groundCache?.terrain053?.dispose();layer?.dispose();renderer?.dispose()}catch{}groundCache=null;layer=null;renderer=null;buttonText()}
 function releasePad(){let id=pointer;pointer=null;if(id!==null&&stick37?.id===id){stick37=null;move=null;}if(id!==null)try{if(pad.hasPointerCapture(id))pad.releasePointerCapture(id)}catch{}knob.style.transform='translate(-50%,-50%)'}
 function resetVisual(){firstRosterWait=null;if(stick37?.id==='gamepad')stick37=null;tracked=new WeakMap();facilityHistory=new WeakMap();shotHistory=new WeakMap();serial=0;time=0;lastRun=null;groundCache?.terrain053?.dispose();groundCache=null;deadModels=[];d.frameReady=false;d.terrain=false;d.terrainType=null;d.ground3D=false;records=[];structures=[];collecting=false;flushed=false;releasePad();try{layer?.clear();if(d.state==='ready')renderer?.clear()}catch(e){fail(e)}}
 function updatePad(e){const r=pad.getBoundingClientRect();const v=stickDelta((e.clientX-r.left-r.width/2)*48/Math.max(1,r.width*.43),(e.clientY-r.top-r.height/2)*48/Math.max(1,r.height*.43));if(stick37?.id!==pointer)return;stick37.dx=v.dx;stick37.dy=v.dy;knob.style.transform=`translate(calc(-50% + ${v.dx*.56}px),calc(-50% + ${v.dy*.56}px))`}
 pad.addEventListener('pointerdown',e=>{if(!live()||controlBlocked100()||buildOpen81||pointer!==null||stick37||e.button!==0)return;e.preventDefault();e.stopPropagation();pointer=e.pointerId;for(const k of Object.keys(keys))delete keys[k];move=null;buildGoal37=null;const r=pad.getBoundingClientRect(),p=pos37({clientX:r.left+r.width/2,clientY:r.top+r.height/2});stick37={active:true,x:p.x,y:p.y,dx:0,dy:0,id:pointer};pad.setPointerCapture(pointer);updatePad(e)});
 pad.addEventListener('pointermove',e=>{if(e.pointerId!==pointer)return;if(controlBlocked100()||!stick37){releasePad();return}e.preventDefault();updatePad(e)});for(const event of ['pointerup','pointercancel','lostpointercapture'])pad.addEventListener(event,e=>{if(e.pointerId===pointer)releasePad()});window.addEventListener('blur',releasePad);document.addEventListener('visibilitychange',()=>{if(document.hidden)releasePad()});
 // Reuse the original navigation/pathfinding. Reject only a new penetration of a live building.
 walk37=function(actor,dx,dy,goal){if(!eligibleRun()||!actor||actor.dummy)return originalWalk.apply(this,arguments);const start={x:actor.x,y:actor.y},r=actor===hero?5:actor.boss?10:4;const obs=obstacles37(actor).filter(o=>o.obj);let result;const end={x:clamp(start.x+dx,r,W-r),y:clamp(start.y+dy,r,H-r)};if(friendly(actor)&&(!nav42||!navEnabled42||navLine42(start,end))&&!obstacles37(actor).some(o=>segmentBox38(start,end,o,r))){actor.x=end.x;actor.y=end.y;actor.route42=null;actor.path38=null;result=true}else result=originalWalk.apply(this,arguments);if(crossingGuard(start,actor,obs,r,inside37,segmentBox38)){actor.x=start.x;actor.y=start.y;actor.path38=null;actor.route42=null;d.blockedCrossings++;return false}return result};
 // Standard hardware gamepads share the existing analog stick and never override active touch or keyboard.
 function clearGamepad(){if(stick37?.id==='gamepad')stick37=null}
 step=function(dt){if(active()&&!allowCanvasQA&&(!d.frameReady||d.state!=='ready')){clearGamepad();return}if(!live()||controlBlocked100()||buildOpen81){clearGamepad();return originalStep.apply(this,arguments)}
  if(!stick37||stick37.id==='gamepad'){let x=0,y=0;try{for(const g of navigator.getGamepads?.()||[]){if(!g?.connected)continue;x=(g.axes?.[0]||0)+(g.buttons?.[15]?.pressed?1:0)-(g.buttons?.[14]?.pressed?1:0);y=(g.axes?.[1]||0)+(g.buttons?.[13]?.pressed?1:0)-(g.buttons?.[12]?.pressed?1:0);if(Math.hypot(x,y)>.18)break}}catch{}
   if(Math.hypot(x,y)>.18&&!Object.keys(keys).some(k=>keys[k])){const q=stickDelta(x*48,y*48);move=null;buildGoal37=null;stick37={active:true,id:'gamepad',x:56,y:CH37-72,...q}}else clearGamepad();}
  return originalStep.apply(this,arguments)};
 window.addEventListener('gamepaddisconnected',clearGamepad);window.addEventListener('blur',clearGamepad);
 // Repair an enemy spawn within a live facility only when an existing nav position is available.
 spawn=function(){
  // Bypass the complete enemy decorator chain (including last-enemy relocation).
  if(arguments[1]?.group===1)return spawnAlly54(arguments[0],arguments[1]);
  const result=originalSpawn.apply(this,arguments),e=enemy.at(-1);if(!eligibleRun()||!e||e.dummy||!navEnabled42)return result;const r=e.boss?10:4,obs=obstacles37(e);if(obs.some(o=>inside37(e.x,e.y,o,r))){const p=nav42?snap42(e,obs,r):obs.filter(o=>inside37(e.x,e.y,o,r)).flatMap(o=>[[o.x-o.rx-r-2,e.y],[o.x+o.rx+r+2,e.y],[e.x,o.y-o.ry-r-2],[e.x,o.y+o.ry+r+2]].map(([x,y])=>({x,y}))).filter(p=>p.x>=r&&p.y>=r&&p.x<=W-r&&p.y<=H-r&&!obs.some(o=>inside37(p.x,p.y,o,r))).sort((a,b)=>dist(a,e)-dist(b,e))[0];if(p&&insideNav42(p)&&!obs.some(o=>inside37(p.x,p.y,o,r))){e.x=p.x;e.y=p.y;d.spawnRelocations++}}return result};
 const oldMarks=groundMarks90;groundMarks90=function(){return active()?[]:oldMarks.apply(this,arguments)};
 function alignCamera(r){const w=CW37,h=CH37,spec=cameraSpec(camera37,worldSetup37(),w,h,UNIT37),c=r.camera,theta=50*Math.PI/180;if(r.productionW!==w||r.productionH!==h){r.renderer.setSize(w,h,false);r.productionW=w;r.productionH=h}Object.assign(c,{left:spec.left,right:spec.right,top:spec.top,bottom:spec.bottom,near:.1,far:150});c.position.set(spec.x,30*Math.sin(theta),spec.z-30*Math.cos(theta));c.lookAt(spec.x,0,spec.z);c.updateProjectionMatrix();c.updateMatrixWorld(true);r.needsCameraSnap=false;return c;}
 // Render the authentic lab terrain before legacy world overlays, and live actors/structures separately after them.
 // The lab's static tower models are hidden: production facilities remain the sole authoritative building visuals.
 function drawLabGround(day){const r=renderer;if(!r||d.state!=='ready'||!groundCache.match)return false;
  const hidden=[];try{if(r.mapMode!=='chapter1')r.setMap('chapter1');const g=r.mapGroup;
   if(!g)return false;for(const t of r.turrets||[]){t.stand.visible=false;t.pivot.visible=false;}
   for(const n of [...r.live.values()].map(a=>a.root).concat([...layer.nodes.values()])){hidden.push([n,n.visible]);n.visible=false;}
   r.warningRing.visible=false;r.heroCoverMarker.visible=false;r.baseGround.visible=false;g.visible=true;if(g.userData.floor)g.userData.floor.visible=false;
   // Only the static terrain pass is cached. Moving actors and the 2D HUD always redraw.
   const c=alignCamera(r),key=[CW37,CH37,c.position.x,c.position.z,c.left,c.top,day,phase,
    ...Array.from(g.userData.groundSlots||[],([,v])=>Number(v.shadow.visible)+2*Number(v.marks.visible)),
    ...Array.from(g.userData.facilities||[],([,v])=>Number(v.visible))].join('|');
   const stable=groundCache.viewKey===key;
   groundCache.viewKey=key;
   let source;
   if(stable&&groundCache.layerKey===key){
    source=groundCache.surface;d.terrainHits52=(d.terrainHits52||0)+1;
   }else{
    r.renderer.render(r.scene,c);source=r.renderer.domElement;
    if(stable){
     const tile=groundCache.surface??=document.createElement('canvas');
     if(tile.width!==source.width||tile.height!==source.height){tile.width=source.width;tile.height=source.height}
     const paint=tile.getContext('2d');paint.clearRect(0,0,tile.width,tile.height);paint.drawImage(source,0,0);groundCache.layerKey=key;
    }
   }
   ctx.save();try{ctx.translate(CW37,0);ctx.scale(-1,1);ctx.drawImage(source,0,0,CW37,CH37)}finally{ctx.restore()}
   d.ground3D=true;d.ground3DFrames++;return true;
  }finally{if(r.mapGroup)r.mapGroup.visible=false;for(const [n,v] of hidden)n.visible=v;}
 }

 function drawChapterGround053(day){const r=renderer;if(!r||d.state!=='ready'||!nav42||groundCache.match||activeRun.mode)return false;
  const hidden=[];let g;try{const w=worldSetup37(),T=layer.T,key=day?'day':'night';if(!groundCache.terrain053){groundCache.terrain053=((activeRun.chapter>=2&&activeRun.chapter<=15)?createChapterTerrain55:createChapterTerrain)(T,nav42,w,W,H,UNIT37,groundCache[key],w.chapter?.name||'',activeRun.chapter);r.scene.add(groundCache.terrain053.group);groundCache.textureKey053=key;}const terrain=groundCache.terrain053;terrain.setNight?.(!day);d.art55=terrain.stats?{...terrain.stats,night:!day}:null;g=terrain.group;if(groundCache.textureKey053!==key){terrain.texture.image=groundCache[key];terrain.texture.needsUpdate=true;groundCache.textureKey053=key;}
   for(const n of [...r.scene.children]){if(n===g||n.isLight)continue;hidden.push([n,n.visible]);n.visible=false;}g.visible=true;
   const c=alignCamera(r),viewKey=[CW37,CH37,c.position.x,c.position.z,c.left,c.top,key].join('|');let source;
   if(groundCache.renderKey053===viewKey&&groundCache.surface053){source=groundCache.surface053;d.terrainHits52=(d.terrainHits52||0)+1;}else{r.renderer.render(r.scene,c);source=r.renderer.domElement;const tile=groundCache.surface053??=document.createElement('canvas');if(tile.width!==source.width||tile.height!==source.height){tile.width=source.width;tile.height=source.height}const paint=tile.getContext('2d');paint.clearRect(0,0,tile.width,tile.height);paint.drawImage(source,0,0);groundCache.renderKey053=viewKey;}
   ctx.save();try{ctx.translate(CW37,0);ctx.scale(-1,1);ctx.drawImage(source,0,0,CW37,CH37)}finally{ctx.restore()}d.ground3D=true;d.ground3DFrames++;return true;
  }finally{if(g)g.visible=false;for(const [n,v] of hidden)n.visible=v;}
 }
 ground42=function(day,quad){if(!active()||navOverlay42){d.ground3D=false;return originalGround.apply(this,arguments);}try{const w=worldSetup37();if(!groundCache||groundCache.w!==w||groundCache.W!==W||groundCache.H!==H){groundCache?.terrain053?.dispose();d.art55=null;groundCache={w,W,H,match:!activeRun.mode&&activeRun.chapter===1&&!!nav42&&matchesChapterOne([...slots,base],w,UNIT37),day:null,night:null}}const key=day?'day':'night';if(!groundCache[key])groundCache[key]=(!activeRun.mode&&nav42&&activeRun.chapter>=2&&activeRun.chapter<=15)?groundArt55(activeRun.chapter,nav42,w,W,H,UNIT37,!day):makeLiveGround(W,H,nav42?.outline,w.chapter?.name,activeRun.mode,!day,[base,...slots],UNIT37);d.terrainType=groundCache.match?'chapter1-art':nav42?'source-nav':'source-bounds';const p=view37({x:0,y:0});ctx.fillStyle=day?'#575741':'#323a30';ctx.fillRect(0,0,CW37,CH37);ctx.drawImage(groundCache[key],p.x,p.y,W*camera37.z,H*camera37.z*PITCH37);d.terrain=true;d.ground3D=false;if(groundCache.match&&drawLabGround(day))d.terrainType='chapter1-lab-3d';else if(drawChapterGround053(day))d.terrainType='source-mesh-3d';}catch(e){d.terrain=false;d.ground3D=false;if(renderer&&d.state==='ready')fail(e);if(allowCanvasQA)return originalGround.apply(this,arguments);}};
 async function defaultLoader(){const [{BattleRenderer},THREE]=await Promise.all([import('./remaster/engine.mjs?v=09963'),import('three')]);d.threeRevision=THREE.REVISION;const host=document.createElement('div'),r=new BattleRenderer(host,{transparent:true});try{await r.load();return {renderer:r,layer:new FacilityLayer(THREE,r.scene)}}catch(e){r.dispose();throw e}}
 function ensureRenderer(){if(disposed||loading||renderer||d.state==='error')return;d.state='loading';buttonText();loading=(loadRenderer||defaultLoader)().then(({renderer:r,layer:l})=>{if(disposed){l.dispose();r.dispose();return}renderer=r;layer=l;r.observer?.disconnect();r.renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();fail(Error('WebGL context lost'))},{once:true});r.scene.background=null;r.scene.fog=null;r.baseGround.visible=false;if(r.mapGroup)r.mapGroup.visible=false;r.clear();r.renderer.setPixelRatio(1);r.renderer.setClearColor(0,0);r.needsCameraSnap=false;d.state='ready';buttonText()}).catch(e=>{if(!disposed)fail(e)}).finally(()=>{loading=null})}
 button.onclick=()=>{if(d.state==='error'){d.state='idle';d.error=null;ensureRenderer()}else if(d.state==='idle')ensureRenderer();};
 function snapshot(o,k,style){const old=tracked.get(o),m=motionState(o,old,o.fighter948?'hero':k,time),p=worldPoint(o,worldSetup37(),UNIT37);// Give the full swing time to finish, independent of damage timing.
 if(style.signature){
  if(m.event!==old?.event){
   if(m.state==='attack'&&style.weapon==='Axe')m.until=time+.52;
   if(m.state==='hit')m.until=time+.29;
  }
  if(m.state==='run'&&o.mode==='flank')m.state='walk';
 }
 const cast=k==='enemy'?globalThis.__LW_SPECIAL62?.castPose62(o,hostileClock,old):null;if(cast){m.state='attack';m.event=100000+cast.event;m.moving=!!o.move59;}const hitUntil=style.monsterId!=null&&old&&o.hp<old.hp?time+.12:old?.hitUntil||0;let yaw=old?.yaw||0;if(cast)yaw=Math.atan2(Math.cos(cast.angle),-Math.sin(cast.angle));else if(o.fighter948)yaw=Math.atan2(Math.cos(o.face),-Math.sin(o.face));else if(k==='hero')yaw=Math.atan2(Math.cos(face37),-Math.sin(face37));else if(m.moving)yaw=Math.atan2(o.x-old.x,-(o.y-old.y));const id=old?.id||(k==='hero'?'hero':'prod-'+(++serial));tracked.set(o,{...m,id,x:o.x,y:o.y,hp:o.hp,cd:o.cd,yaw,hitUntil});return {id,...p,...style,displayScale:style.signature?style.scale:k==='unit'&&!o.fighter948?1.12:1.25,yaw,state:m.state,moving:m.moving,hp:o.hp,maxHP:o.max,event:m.event,attackKind:cast?.kind==='attack'?(style.attackStyle||'attack'):cast?.kind,attackDuration:cast?.duration,attackElapsed:cast?.elapsed,hitFlash:!!(style.monsterId!=null&&viewPrefs47.effects&&time<hitUntil),life:id}}
 function actorHealth(o,k,style){if(!(o.max>0))return;if(o.fighter948){
  const p=view37(o,17.5),name=(o.i===0?'★ ':'')+o.name,w=clamp(camera37.z*10,26,64);
  if(!globalThis.__LWDETAIL_BAR?.(o,p.x,p.y-6,w,4,o.hue,'unit',name)){
   health37(o,17.5,6,o.hue);text37(name,p.x,p.y-15,o.hue,12)
  }return
 }
 const actual=style.monsterId!=null?renderer?.library.get(style.model)?.height:null;const tall=actual!=null?actual*style.monsterScale*1.25*1.25+.28:(style.variant==='boss'?4.6:style.variant==='tank'?3:2.8)*(k==='unit'?1.12:1.25);health37(o,tall*UNIT37,k==='hero'?9:style.variant==='boss'?15:6,k==='hero'?'#86e0a5':'#e68c83');if(o.boss&&!globalThis.__LWDETAIL_ACTIVE?.()){const p=view37(o,tall*UNIT37);text37('BOSS',p.x,p.y-13,'#ffb3a2',12)}}
 function structRow(b,k){let old=facilityHistory.get(b);if(!old){old={id:'facility-'+(++serial),level:b.lv,born:lastRun&&time>.6?time:time-.6};facilityHistory.set(b,old)}else if(old.level!==b.lv){old.level=b.lv;old.born=time}return {b,k,id:old.id,p:worldPoint(box37(b),worldSetup37(),UNIT37),box:box37(b),angle:shotHistory.get(b)?.angle??b.face37,level:b.lv||0,shotAge:Math.max(0,time-(shotHistory.get(b)?.at??-Infinity)),age:Math.max(0,time-old.born),active:phase==='night'||k===0}}
 function structHealth(row){const {b,k,box}=row,scale=facilityScale(k,box.rx,box.ry,UNIT37,row.level),z=scale.height*UNIT37+5;const p=view37(box,z);const name=(b===base?'기지':SB[b.id]?.name?.replace(/^\d+레벨\s*/, '')||'시설')+(b.lv?' Lv.'+b.lv:'');if(globalThis.__LWDETAIL_BAR?.(b,p.x,p.y-8,box.rx*camera37.z*2,4,'#8cdaa5',b===base?'base':'building',name))return;health37(b,z,box.rx,'#8cdaa5');text37((b===base?'기지':SB[b.id]?.name?.replace(/^\d+레벨\s*/,'')||'시설')+(b.lv?' Lv.'+b.lv:''),p.x,p.y-13,'#f6ead3',Math.max(10,Math.min(13,camera37.z*7)))}
 function muzzleFlash(row){if(!viewPrefs47.effects||row.shotAge>=.24)return;const m=muzzlePoint(row.k,row.box,UNIT37,row.angle,row.level,row.shotAge);if(!m||m.flash<=0)return;const p=view37({x:row.b.x+m.x,y:row.b.y+m.y},m.z),r=(row.k===3?9:row.k===4?7:5)*camera37.z*(.55+.45*m.flash);ctx.save();try{ctx.globalAlpha=.72*m.flash;const g=ctx.createRadialGradient(p.x,p.y,0,p.x,p.y,r);g.addColorStop(0,'#fff6d8');g.addColorStop(.38,row.k===4?'#a4e2e5':row.k===3?'#e4ad73':'#e5c584');g.addColorStop(1,'transparent');ctx.fillStyle=g;ctx.fillRect(p.x-r,p.y-r,2*r,2*r);ctx.globalAlpha=m.flash;ctx.fillStyle=row.k===4?'#d4f7f4':'#fff1c7';ctx.beginPath();ctx.arc(p.x,p.y,Math.max(1,r*.2),0,Math.PI*2);ctx.fill()}finally{ctx.restore()}}
 function paint(row){const {b,k,box,angle,age,active}=row,p=view37(box);ellipse37(p.x,p.y+3,box.rx*camera37.z*1.2,box.ry*camera37.z*.8,'#16202265');try{paintFacility(ctx,view37,box,k,box,UNIT37,angle,time,age,active,phase==='night',row.level,row.shotAge);muzzleFlash(row);structHealth(row);d.canvasFacilities++}catch(e){console.warn('Facility presentation fallback',e);originalStructure(b)}}
 drawActor37=function(o,k){if(!collecting||flushed)return originalActor.apply(this,arguments);const style=actorStyle(k,o,0,weapon7().id,account.equipment,SOURCE6.equip);if(!style||!Number.isFinite(o.x)||!Number.isFinite(o.y)||!(o.hp>0))return originalActor.apply(this,arguments);records.push({o,k,style})};
 drawStructure37=function(b){const k=b===base?1:b.kind;if(!active()||!supportedFacility(k)||!(b.hp>0))return originalStructure.apply(this,arguments);const row=structRow(b,k);if(collecting&&!flushed)structures.push(row);else paint(row)};
 function flush(){if(!collecting||flushed)return;flushed=true;if(!renderer||d.state!=='ready'){if(allowCanvasQA){for(const row of structures)paint(row);for(const {o,k} of records)originalActor(o,k);}return}try{const r=renderer,w=CW37,h=CH37,c=alignCamera(r);const list=records.map(({o,k,style})=>snapshot(o,k,style));// Keep the existing loading overlay during initial skin fetch. A slow or
 // missing file cannot block the battle indefinitely; sync resolves fallbacks.
 if(!d.frameReady&&r.requestHero&&!allowCanvasQA){
  for(const row of list)if(row.signature)r.requestHero(row.model);
  firstRosterWait??=performance.now();
  if(r.heroPending.size&&performance.now()-firstRosterWait<2000)return;
 }
 deadModels=deadModels.filter(v=>v.until>time&&(!v.frame.signature||!list.some(s=>s.signature===v.frame.signature)));r.sync(list.concat(deadModels.map(v=>({...v.frame,deathProgress:Math.max(0,Math.min(1,(time-v.start)/(v.until-v.start)))}))),dtNow);for(const row of structures){const q=view37(row.box),w=row.box.rx*camera37.z*1.25,h=row.box.ry*camera37.z*PITCH37*1.3;ctx.save();ctx.translate(q.x,q.y);ctx.scale(w,h);const g=ctx.createRadialGradient(.08,.1,.08,.08,.1,1);g.addColorStop(0,'#221e15aa');g.addColorStop(1,'#221e1500');ctx.fillStyle=g;ctx.fillRect(-1,-1,2,2);ctx.restore();}if(globalThis.__LWDETAIL_ACTIVE?.())for(const {o,k} of records){const p=view37(o),rad=(k==='hero'?5:o.boss?11:o.elite?7:3.5)*camera37.z;ellipse37(p.x,p.y+2,rad,Math.max(2,rad*.38),'#25271d50');if(o.fighter948)ellipse37(p.x,p.y+1,rad*1.6,rad*.7,o.hue+'88');if(k==='hero'||o.boss)globalThis.__LWDETAIL_MARK?.(o,k,p,rad)}layer.sync(structures,UNIT37,time);r.warningRing.visible=false;r.heroCoverMarker.visible=false;r.renderer.render(r.scene,c);ctx.save();try{ctx.translate(w,0);ctx.scale(-1,1);ctx.drawImage(r.renderer.domElement,0,0,w,h)}finally{ctx.restore()}for(const row of structures){muzzleFlash(row);structHealth(row);}for(const {o,k,style} of records)actorHealth(o,k,style);d.frames++;d.frameReady=true;d.team=list.filter(v=>v.tint).map(v=>({model:r.live.get(v.id)?.kind,motion:v.state,scale:r.live.get(v.id)?.root.scale.x,visible:r.live.get(v.id)?.root.visible}));
 d.monsterModels=[...new Set(list.filter(v=>v.monsterId!=null).map(v=>v.model))];d.scales=list.map(v=>v.displayScale);d.actors=list.length;d.facilities=structures.length}catch(e){fail(e);if(allowCanvasQA){for(const row of structures)paint(row);for(const {o,k} of records)originalActor(o,k)}}}
 drawShot37=function(){flush();if(globalThis.__LWFX132_PROJECTILE?.(...arguments))return;return originalShot.apply(this,arguments)};skillArt48=function(){flush();return originalSkill.apply(this,arguments)};extraWorld48=function(){flush();if(active()){deaths107.length=0;facilityDeaths108.length=0;}return originalExtra.apply(this,arguments)};
 renderBuild=function(){const result=originalBuild.apply(this,arguments);if(!active()||phase!=='day'||slotFocus<0||!slots[slotFocus])return result;for(const [i,id] of eligible(slots[slotFocus]).entries()){const b=$('builds').children[i],q=SB[id];if(!b||!q||!supportedFacility(q.kind))continue;const icon=b.querySelector('.facilityIcon100');if(icon){icon.classList.add('liveIcon09927');const key=q.kind+':'+q.lv;if(icon.dataset.artKey!==key){icon.innerHTML=liveFacilityPreviewSVG(q.kind,q.lv);icon.dataset.artKey=key}}}return result};
 draw=function(dt){const isActive=active();button.hidden=!eligibleRun();$('battle').classList.toggle('live09927',isActive);pad.hidden=!live()||controlBlocked100()||buildOpen81;if(pointer!==null&&(pad.hidden||stick37?.id!==pointer))releasePad();if(!isActive){if(activeRun?.settled&&!allowCanvasQA){if(lastRun)resetVisual();overlay.hidden=true;return}if(lastRun)resetVisual();return originalDraw.apply(this,arguments)}if(lastRun!==activeRun){resetVisual();lastRun=activeRun;d.mode=activeRun.mode||'campaign';d.chapter=activeRun.chapter;cameraTick37(1,true);buttonText()}dtNow=Math.max(0,Math.min(.05,Number(dt)||0));time+=dtNow;d.canvasFacilities=0;status();if(d.state==='idle')ensureRenderer();if(d.state!=='ready'){if(allowCanvasQA)return originalDraw.apply(this,arguments);status();return}records=[];structures=[];collecting=true;flushed=false;try{const result=originalDraw.apply(this,arguments);flush();status();return result}finally{collecting=false;records=[];structures=[]}};
 returnLobby=function(){resetVisual();button.hidden=true;notice.hidden=true;overlay.hidden=true;$('battle').classList.remove('remasterWaiting36','remasterFrame36');pad.hidden=true;$('battle').classList.remove('live09927');return originalLobby.apply(this,arguments)};
 window.addEventListener('pagehide',e=>{if(e.persisted)return;disposed=true;releasePad();try{groundCache?.terrain053?.dispose();layer?.dispose();renderer?.dispose()}catch{}renderer=null;layer=null});// Lobby-only capture. Frame visible posed meshes including equipped weapons and armor.
 let previewSession=null;
 function stopPreview44(){const a=previewSession;if(!a)return;previewSession=null;cancelAnimationFrame(a.raf);if(a.r&&renderer===a.r&&!live()){try{a.r.clear();if(a.size){a.r.renderer.setPixelRatio(a.ratio);a.r.renderer.setSize(a.size.x,a.size.y,false)}a.r.productionW=0;a.r.productionH=0}catch{}}}
 window.__LWPreview942=function(host,key){stopPreview44();const a={host,raf:0,r:null,angle:0,drag:null,last:0,lastInput:performance.now(),start:performance.now()};previewSession=a;host.dataset.preview='fullbody-fallback';
 const style=actorStyle('hero',{},account.deployedHero,weapon7().id,account.equipment,SOURCE6.equip);const valid=()=>previewSession===a&&host.isConnected&&!live()&&!disposed;
 (async()=>{try{const T=await import('three');if(previewSession!==a)return;const c=new T.OrthographicCamera(-1,1,1,-1,.01,100),surface=document.createElement('canvas');surface.width=320;surface.height=400;surface.setAttribute('aria-label','캐릭터 3D 미리보기 · 드래그 회전');surface.tabIndex=0;const ctx=surface.getContext('2d');if(!ctx)return;
 surface.onpointerdown=e=>{a.drag=e.clientX;a.lastInput=performance.now();surface.setPointerCapture(e.pointerId)};surface.onpointermove=e=>{if(a.drag===null)return;a.angle+=(e.clientX-a.drag)*.025;a.drag=e.clientX;a.lastInput=performance.now()};surface.onpointerup=surface.onpointercancel=()=>{a.drag=null;a.lastInput=performance.now()};surface.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();a.angle+=(e.key==='ArrowLeft'?-.2:.2);a.lastInput=performance.now()}};
 function frame(now){if(!valid()){stopPreview44();return}if(document.hidden||now-a.last<1000/30){a.raf=requestAnimationFrame(frame);return}if(!renderer||d.state!=='ready'){if(d.state!=='error'&&now-a.start<60000)a.raf=requestAnimationFrame(frame);return}const r=renderer;if(!r.renderer.isWebGLRenderer)return;let originalMap,originalGround;try{const dt=Math.min(.05,(now-(a.last||now))/1000);a.last=now;if(a.drag===null&&now-a.lastInput>10000)a.angle+=dt*.25;originalMap=r.mapGroup?.visible;originalGround=r.baseGround.visible;if(r.mapGroup)r.mapGroup.visible=false;r.baseGround.visible=false;r.warningRing.visible=false;r.heroCoverMarker.visible=false;if(a.r!==r){r.clear();a.r=r;a.size=r.renderer.getSize(new T.Vector2());a.ratio=r.renderer.getPixelRatio();r.renderer.setPixelRatio(1);r.renderer.setSize(320,400,false);r.productionW=0;r.productionH=0}r.sync([{id:'hero',x:0,z:0,yaw:a.angle,state:'idle',life:'preview944',event:0,hp:1,maxHP:1,...style}],dt);const item=r.live.get('hero');if(!item)throw Error('Preview actor missing');
 if(!a.framed){item.root.updateMatrixWorld(true);const bounds=new T.Box3();item.root.traverseVisible(o=>{if(!o.isMesh)return;if(o.isSkinnedMesh){o.skeleton.update();o.computeBoundingBox()}else o.geometry.computeBoundingBox();const box=o.isSkinnedMesh?o.boundingBox:o.geometry.boundingBox;if(box&&!box.isEmpty())bounds.union(box.clone().applyMatrix4(o.matrixWorld))});if(bounds.isEmpty())throw Error('Preview bounds missing');const center=bounds.getCenter(new T.Vector3()),size=bounds.getSize(new T.Vector3()),half=Math.max(size.y*.65,Math.hypot(size.x,size.z)*.7*400/320);c.position.copy(center).add(new T.Vector3(0,1.0,6));c.lookAt(center);c.left=-half*320/400;c.right=half*320/400;c.top=half;c.bottom=-half;c.updateProjectionMatrix();a.framed=true}
 r.renderer.render(r.scene,c);ctx.clearRect(0,0,320,400);ctx.drawImage(r.renderer.domElement,0,0,320,400);if(!surface.isConnected){host.replaceChildren(surface);host.dataset.preview='live-model'}a.raf=requestAnimationFrame(frame);
 }catch(e){console.warn('Live lobby preview fallback',e);stopPreview44()}finally{if(r){if(r.mapGroup)r.mapGroup.visible=!!originalMap;r.baseGround.visible=!!originalGround;r.productionW=0;r.productionH=0}}}
 a.raf=requestAnimationFrame(frame);
 }catch(e){console.warn('Lobby preview initialization',e)}})();};
 window.addEventListener('pagehide',stopPreview44);
 // Release guard: never debit entry resources before the production 3D renderer is ready.
 if(!allowCanvasQA){
  function readyForEntry116(){
   if(renderer&&d.state==='ready')return true;
   if(d.state==='error'){notice93('3D 전장 준비 실패 · 입장 비용은 차감하지 않았습니다. WebGL2 지원 및 그래픽 가속을 확인하세요. 다시 준비합니다.');d.state='idle';d.error=null;ensureRenderer();}
   else {notice93('3D 전장 준비 중 · 입장 비용은 아직 차감되지 않았습니다. 잠시 후 다시 시도하세요.');ensureRenderer();}
   return false;
  }
  const wrap116=fn=>function(...args){return readyForEntry116()?fn.apply(this,args):false};
  enterBattle=wrap116(enterBattle);enterTower70=wrap116(enterTower70);enterRaid71=wrap116(enterRaid71);enterMoney35=wrap116(enterMoney35);
  // Legacy depart handler was assigned by reference before the final wrappers.
  if($('depart'))$('depart').onclick=()=>enterBattle();
 }
 window.__LASTWALL_PRODUCTION_RENDER__=d;buttonText();if(!allowCanvasQA)ensureRenderer();return d;
}
