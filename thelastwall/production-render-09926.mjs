// v0.99.26: real chapter 1 combat, presentation only. Existing simulation, input,
// construction, HP, rewards and Google save remain authoritative.
export function worldPoint(p,w,u=5){return {x:w.minX+p.x/u,z:w.maxZ-p.y/u}}
export function cameraSpec(c,w,width,height,u=5){const p=worldPoint(c,w,u),s=u*c.z;return {...p,left:-width/(2*s),right:width/(2*s),top:height*.49/s,bottom:-height*.51/s}}
export function actorStyle(k,o,heroId,weaponId){
 if(k==='hero')return Number(heroId||0)===0&&Number(weaponId)===101?{model:'survivor',weapon:'Pistol',armor:'none'}:null;
 if(k!=='enemy'||o.dummy)return null;
 return o.boss?{model:'boss-new',variant:'boss'}:o.elite?{model:'tank-new',variant:'tank'}:{model:'zombie',variant:'normal'};
}
export function motionState(o,old,k,t){
 const moving=!!old&&Math.hypot(o.x-old.x,o.y-old.y)>.035,hit=!!old&&o.hp<old.hp,attack=k==='hero'&&!!old&&Number.isFinite(o.cd)&&Number.isFinite(old.cd)&&o.cd>old.cd+.02;
 const until=hit?t+.16:attack?t+.18:old?.until||0;
 return {moving,until,state:hit?'hit':attack?'attack':t<until?old?.state||'idle':moving?'run':'idle',event:(old?.event||0)+Number(hit||attack)};
}
export function installProductionRender(){
 'use strict';
 if(typeof draw!=='function'||typeof drawActor37!=='function'||typeof cameraTick37!=='function'||typeof returnLobby!=='function'||typeof drawShot37!=='function'||typeof skillArt48!=='function'||typeof extraWorld48!=='function'||!canvas||!ctx)throw Error('Production render hooks unavailable');
 const d={version:'0.99.26',state:'idle',enabled:new URLSearchParams(location.search).get('remaster')==='1',frames:0,actors:0,error:null};
 window.__LASTWALL_PRODUCTION_RENDER__=d;
 const button=document.createElement('button');button.id='remasterProductionToggle';button.type='button';button.title='챕터 1 실제 전투 캐릭터 그래픽 전환 (계정과 전투 판정 유지)';
 const tools=$('maptools37');if(tools)tools.append(button);
 let renderer=null,loading=null,collecting=false,flushed=false,records=[],tracked=new WeakMap(),serial=0,time=0,lastRun=null,dtNow=0,heroId=0,weaponId=0;
 const originalDraw=draw,originalActor=drawActor37,originalShot=drawShot37,originalSkill=skillArt48,originalExtra=extraWorld48,originalLobby=returnLobby;
 const eligible=()=>!!activeRun&&!activeRun.mode&&activeRun.chapter===1&&!activeRun.settled&&!!hero&&!!base&&(phase==='day'||phase==='night');
 function buttonText(){button.hidden=!eligible();button.textContent=d.state==='loading'?'3D 준비 중':d.state==='error'?'3D 사용 불가':d.enabled?'3D 캐릭터 ON':'3D 캐릭터 OFF';button.setAttribute('aria-pressed',String(d.enabled));button.disabled=d.state==='loading'||d.state==='error'}
 function fail(e){d.error=String(e?.message||e);d.state='error';d.enabled=false;console.warn('Lastwall 3D presentation fallback',e);try{renderer?.dispose()}catch{}renderer=null;buttonText()}
 function resetVisual(){tracked=new WeakMap();serial=0;time=0;lastRun=null;records=[];collecting=false;flushed=false;try{if(d.state==='ready')renderer?.clear()}catch(e){fail(e)}}
 function ensureRenderer(){
  if(loading||renderer||d.state==='error')return;
  d.state='loading';buttonText();
  loading=(async()=>{
   const map=document.createElement('script');map.type='importmap';map.textContent=JSON.stringify({imports:{three:'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js','three/addons/':'https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/'}});document.head.append(map);
   const {BattleRenderer}=await import('./remaster/engine.mjs?v=09926');
   const host=document.createElement('div'),r=new BattleRenderer(host,{transparent:true});renderer=r;
   r.renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();fail(new Error('WebGL context lost'))},{once:true});
   await r.load();if(renderer!==r)return;
   r.scene.background=null;r.scene.fog=null;r.baseGround.visible=false;if(r.mapGroup)r.mapGroup.visible=false;
   r.clear();r.renderer.setPixelRatio(1);r.renderer.setClearColor(0,0);r.needsCameraSnap=false;
   d.state='ready';buttonText();
  })().catch(fail);
 }
 button.onclick=()=>{d.enabled=!d.enabled;resetVisual();buttonText();if(d.enabled)ensureRenderer()};
 function snapshot(o,k,style){
  const old=tracked.get(o),m=motionState(o,old,k,time),p=worldPoint(o,worldSetup37(),UNIT37);
  let yaw=old?.yaw||0;
  if(k==='hero')yaw=Math.atan2(Math.cos(face37),-Math.sin(face37));
  else if(m.moving)yaw=Math.atan2(o.x-old.x,-(o.y-old.y));
  const id=old?.id||(k==='hero'?'hero':'prod-'+(++serial));
  tracked.set(o,{...m,id,x:o.x,y:o.y,hp:o.hp,cd:o.cd,yaw});
  return {id,...p,...style,yaw,state:m.state,moving:m.moving,hp:o.hp,maxHP:o.max,event:m.event,life:id};
 }
 drawActor37=function(o,k){
  if(!collecting||flushed)return originalActor.apply(this,arguments);
  const style=actorStyle(k,o,heroId,weaponId);
  if(!style||!Number.isFinite(o.x)||!Number.isFinite(o.y)||!(o.hp>0))return originalActor.apply(this,arguments);
  records.push({o,k,style});
 };
 function flush(){
  if(!collecting||flushed)return;flushed=true;
  if(!renderer||d.state!=='ready'){for(const {o,k} of records)originalActor(o,k);return}
  try{
   const r=renderer,w=CW37,h=CH37,spec=cameraSpec(camera37,worldSetup37(),w,h,UNIT37),camera=r.camera,theta=50*Math.PI/180;
   if(r.productionW!==w||r.productionH!==h){r.renderer.setSize(w,h,false);r.productionW=w;r.productionH=h}
   Object.assign(camera,{left:spec.left,right:spec.right,top:spec.top,bottom:spec.bottom,near:.1,far:150});
   camera.position.set(spec.x,30*Math.sin(theta),spec.z-30*Math.cos(theta));camera.lookAt(spec.x,0,spec.z);camera.updateProjectionMatrix();camera.updateMatrixWorld(true);
   r.needsCameraSnap=false;
   const list=records.map(({o,k,style})=>snapshot(o,k,style));
   r.sync(list,dtNow);r.warningRing.visible=false;r.heroCoverMarker.visible=false;
   r.renderer.render(r.scene,camera);
   ctx.save();try{ctx.translate(w,0);ctx.scale(-1,1);ctx.drawImage(r.renderer.domElement,0,0,w,h)}finally{ctx.restore()}
   for(const {o,k,style} of records){if(!(o.max>0))continue;const tall=style.variant==='boss'?4.6:style.variant==='tank'?3:2.8;health37(o,tall*UNIT37,k==='hero'?9:style.variant==='boss'?15:6,k==='hero'?'#86e0a5':'#e68c83')}
   d.frames++;d.actors=list.length;
  }catch(e){fail(e);for(const {o,k} of records)originalActor(o,k)}
 }
 drawShot37=function(){flush();return originalShot.apply(this,arguments)};
 skillArt48=function(){flush();return originalSkill.apply(this,arguments)};
 extraWorld48=function(){flush();return originalExtra.apply(this,arguments)};
 draw=function(dt){
  const active=eligible();button.hidden=!active;
  if(!active||!d.enabled){if(lastRun)resetVisual();return originalDraw.apply(this,arguments)}
  if(lastRun!==activeRun){resetVisual();lastRun=activeRun;buttonText()}
  if(d.state==='idle')ensureRenderer();
  if(d.state!=='ready')return originalDraw.apply(this,arguments);
  dtNow=Math.max(0,Math.min(.05,Number(dt)||0));time+=dtNow;heroId=account.deployedHero;weaponId=weapon7().id;records=[];collecting=true;flushed=false;
  try{const result=originalDraw.apply(this,arguments);flush();return result}finally{collecting=false;records=[]}
 };
 returnLobby=function(){resetVisual();button.hidden=true;return originalLobby.apply(this,arguments)};
 window.addEventListener('pagehide',()=>{try{renderer?.dispose()}catch{}renderer=null},{once:true});
 buttonText();
}
