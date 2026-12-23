const lavaImages61=["./assets/monsters/world4/family-01-b5375b41d0.webp","./assets/monsters/world4/family-02-94124141ae.webp","./assets/monsters/world4/family-03-d42f01c6e6.webp","./assets/monsters/world4/family-04-601d05db2b.webp","./assets/monsters/world4/family-05-10d3dac5f6.webp","./assets/monsters/world4/family-06-fe08da39bf.webp","./assets/monsters/world4/family-07-a01e71f791.webp","./assets/monsters/world4/family-08-ba3f4a9018.webp","./assets/monsters/world4/family-09-9da6e3796b.webp","./assets/monsters/world4/family-10-c1a3d718d0.webp"].map(src=>{const im=new Image();im.asset101=src;return im;});

const frostImages54=["./assets/monsters/world3/family-01-d146eab1e7.webp", "./assets/monsters/world3/family-02-40e9cd95a0.webp", "./assets/monsters/world3/family-03-096eb34449.webp", "./assets/monsters/world3/family-04-cd282a9632.webp", "./assets/monsters/world3/family-05-56c5ffa474.webp", "./assets/monsters/world3/family-06-1b01c63775.webp", "./assets/monsters/world3/family-07-9fa913a6dd.webp", "./assets/monsters/world3/family-08-14a1735546.webp", "./assets/monsters/world3/family-09-b98bc5d699.webp", "./assets/monsters/world3/family-10-0939ec5f85.webp"].map(src=>{const im=new Image();im.asset101=src;return im;});
const skyMonsters164=["./assets/monsters/world5/family-01-y164.webp","./assets/monsters/world5/family-02-y164.webp","./assets/monsters/world5/family-03-y164.webp","./assets/monsters/world5/family-04-y164.webp","./assets/monsters/world5/family-05-y164.webp","./assets/monsters/world5/family-06-y164.webp","./assets/monsters/world5/family-07-y164.webp","./assets/monsters/world5/family-08-y164.webp","./assets/monsters/world5/family-09-y164.webp","./assets/monsters/world5/family-10-y164.webp"].map(src=>{const im=new Image();im.asset101=src;return im;});
function frostImage54(m){const im=m.bonus?null:m.wave>400?skyMonsters164[Math.min(9,Math.floor((m.wave-401)/10))]:m.wave>300?lavaImages61[Math.min(9,Math.floor((m.wave-301)/10))]:m.wave>200?frostImages54[Math.min(9,Math.floor((m.wave-201)/10))]:null;if(im&&!im.getAttribute("src"))im.src=im.asset101;return im;}
function frostSize54(m,r){const im=frostImage54(m),k=im&&im.naturalWidth?2*r/Math.max(im.naturalWidth,im.naturalHeight):0;return {im,ww:k?im.naturalWidth*k:2*r,hh:k?im.naturalHeight*k:2*r};}
// Yar203: bounded visual-only hit texture cache. No change to damage, timing or effect count.
const hitTexture203=new Map();let hitBytes203=0,flashFrost203=null;
const renderCache203={hits:0,builds:0,evictions:0};
function hitSource203(im){let q=hitTexture203.get(im);if(q){renderCache203.hits++;hitTexture203.delete(im);hitTexture203.set(im,q);return q;}const bytes=im.naturalWidth*im.naturalHeight*4;if(bytes>16*1024*1024)return null;while(hitBytes203+bytes>16*1024*1024&&hitTexture203.size){const k=hitTexture203.keys().next().value,v=hitTexture203.get(k);hitBytes203-=v.width*v.height*4;hitTexture203.delete(k);renderCache203.evictions++;}q=document.createElement('canvas');q.width=im.naturalWidth;q.height=im.naturalHeight;const c=q.getContext('2d');c.filter='brightness(1.9) saturate(.6)';c.drawImage(im,0,0);hitTexture203.set(im,q);hitBytes203+=bytes;renderCache203.builds++;return q;}
// Yar217: bounded pre-scaled sprite cache; source art and transforms remain unchanged.
const scaled217=new Map(),scaleStats217={hits:0,builds:0,evictions:0,bytes:0};
function scaledSource217(im,ww,hh,origin=im,flashed=false){if(!renderTune217||!crowdActive216()||low||!im)return im;const iw=im.naturalWidth||im.width,ih=im.naturalHeight||im.height,d=canvas.height/Math.max(1,frameHeight37||canvas.clientHeight),target=Math.ceil(Math.max(ww,hh)*cam.z*d*1.18/16)*16,original=Math.max(iw,ih);if(!Number.isFinite(target)||target<16||target*2>original)return im;const variant=target+":"+Number(flashed);let versions=scaled217.get(origin);if(versions?.has(variant)){const cv=versions.get(variant);scaled217.delete(origin);scaled217.set(origin,versions);scaleStats217.hits++;return cv;}const w=Math.max(1,Math.round(iw*target/original)),h=Math.max(1,Math.round(ih*target/original)),bytes=w*h*4,cap=16*1024*1024;if(bytes>cap)return im;while(scaleStats217.bytes+bytes>cap&&scaled217.size){const k=scaled217.keys().next().value,old=scaled217.get(k);for(const cv of old.values())scaleStats217.bytes-=cv.width*cv.height*4;scaled217.delete(k);scaleStats217.evictions++;}versions=scaled217.get(origin)||new Map();if(versions.size>=6){const k=versions.keys().next().value,cv=versions.get(k);scaleStats217.bytes-=cv.width*cv.height*4;versions.delete(k);scaleStats217.evictions++;}const cv=document.createElement('canvas');cv.width=w;cv.height=h;const c=cv.getContext('2d');c.imageSmoothingQuality='high';c.drawImage(im,0,0,w,h);versions.set(variant,cv);scaled217.set(origin,versions);scaleStats217.bytes+=bytes;scaleStats217.builds++;return cv;}
function drawFrost54(m,t,x,y,boss,death=null){const r=visualRadius26(m,boss),{im,ww,hh}=frostSize54(m,r);if(!im?.naturalWidth)return false;const family=Math.floor(((m.wave-1)%100)/10),phase=t*(family===0||family===3?9:family===2||family===7?3.6:5.5)+m.id*2.19,walk=!boss&&m.slowUntil<=s.tick,bob=Math.sin(phase),impact=fx?impactAge(m):0,air=family===6||family===8||family===9,dir=boss?1:-Math.sign(m.vx||-1),lift=death===null?(air?(Math.sin(phase)*.5+.5)*r*.10:walk?Math.abs(bob)*r*.045:0):0;ctx.save();ctx.translate(x,y+m.radius);if(death!==null)ctx.globalAlpha*=crowdActive216()?Math.max(0,1-death*1.35):1-death;const flash=flashFrost203===m&&death===null,source=flash?hitSource203(im):im;ctx.fillStyle=flash&&source?'#334a5c66':'#14283866';if(flash&&!source)ctx.filter='brightness(1.9) saturate(.6)';ctx.beginPath();ctx.ellipse(0,0,ww*.35,Math.max(2,r*.10),0,0,Math.PI*2);ctx.fill();ctx.translate(0,-lift);ctx.scale(dir*(1+impact*.08),Math.max(.1,1-impact*.07-(death===null?0:death*.65)));if(death!==null)ctx.rotate(death*.6);ctx.drawImage(scaledSource217(source||im,ww,hh,im,!!(flash&&source)),-ww/2,-hh,ww,hh);ctx.restore();return true;}
// W3 palette cache: one raster conversion per loaded source, never per monster/frame.
const cold53Cache=new WeakMap();function coldSource53(im){if(!im?.naturalWidth)return im;let cv=cold53Cache.get(im);if(cv)return cv;cv=document.createElement('canvas');cv.width=im.naturalWidth;cv.height=im.naturalHeight;const c=cv.getContext('2d');c.filter='grayscale(.35) sepia(.16) hue-rotate(155deg) saturate(1.55)';c.drawImage(im,0,0);cold53Cache.set(im,cv);return cv;}
/* R1.3 Yar9 presentation only; all gameplay RNG and combat state remain owned by engine/growth. */
const VFX={spiritFire:'#ff9345',spiritShock:'#83dcff',base:'#f2dca0',manual:'#f2dca0',extra:'#cde8a6',rapid:'#7deaff',explosion:'#ffb24b',ember:'#ff783a',burn:'#ff9848',chain:'#e8cf70',ice:'#a6e9ff',split:'#a6f1bc',mark:'#f4a8ea',rain:'#9bbfff',bolt:'#f3e09e',helper:'#b4e8a8',pierce:'#c8f0e3',burst:'#f2dca0'};
const effectPriority=p=>p.type==='shot'?-1:p.type==='chain'||p.type==='explosion'||p.type==='ice'?3:p.critical||p.type==='kill'||p.evaded?2:p.kind==='base'||p.kind==='manual'||p.kind==='extra'?0:1;
function impactAge(m){const h=hitFlash.get(m.id);return h?.gen===m.gen?Math.max(0,Math.min(1,1-(s.tick-h.tick)/12)):0;}
const visualStats={frames:0,cacheBuilds:0,maxParticles:0,renderCosts:[]};
const volcano65=new Image();volcano65.onload=()=>{bgKey='';};volcano65.asset101='./assets/backgrounds/world4-volcano-0b16cd3cbd.webp';
const sky163=new Image();sky163.onload=()=>{bgKey='';};sky163.asset101='./assets/backgrounds/world5-sky-y163.webp';
const forest26=new Image();forest26.src='./assets/backgrounds/forest-870bdd1eda.webp';forest26.onload=()=>{bgKey='';};
let bgKey='',lastHelperShot=-999,visualCombat=null,visualEpoch237=null,visualBossWins=0,visualBossActive=false;
// Keep the illustrated combatants at a stable screen-relative scale while fitting the logical field.
function visualCamera(cap,w,h){const a=E.area(cap),boss=!!s.config.boss,helper=!!window.__helperVisible,left=w*(boss?(helper?.22:.19):(helper?.19:.15)),rightMargin=Math.max(18,h*.075),z=Math.max(.03,Math.min((w-left-rightMargin)/(a.right-176),(h*.73)/Math.max(a.h,150),h/275));return {z,x:left-176*z,y:h*.54-258*z};}
let frameHeight37=0; const largeMonster37=new Set(["redhorn","wolf","boar","treant","crystal_golem","ancient_treant","dune_ogre","dune_wyvern","horn_lord"]);
function visualRadius26(m,isBoss=false){const k=E.WORLD[m.wave-1]?.key,h=frameHeight37||size().h,z=Math.max(.03,cam?.z||1),big=largeMonster37.has(k);if(isBoss)return Math.max(m.radius,Math.min(h*.17/z,m.radius*1.9));
 // A full-sized monster is the default at every world, with a world-space ceiling for narrow screens.
 const base=Math.max(m.radius,Math.min(m.radius*2.9,h*(big?.105:.095)/z));
 // Rendering only: preserve logical radius, collision, target positions and boss size.
 return crowdActive216()?Math.max(m.radius,base*((m.bonus||m.grade91) ? .94 : .82)):base;}
function backdrop(w,h){const d=canvas.width/w,region=Math.floor((s.config.wave>200?(s.config.wave-201):Math.min(s.config.wave,100)-1)/10),world=s.config.wave>400?5:s.config.wave>300?4:s.config.wave>200?3:s.config.wave>100?2:1,boss=!!s.config.boss;const painted=world===5?!!(sky163.naturalWidth||forest26.naturalWidth):world===4?!!(volcano65.naturalWidth||forest26.naturalWidth):!!forest26.naturalWidth;const key=[canvas.width,canvas.height,world,painted?"painted":region,boss,low,painted?0:s.config.cap,world===5?!!sky163.naturalWidth:0].join('/');if(bg&&key===bgKey)return bg;bgKey=key;visualStats.cacheBuilds++;bg=document.createElement('canvas');bg.width=canvas.width;bg.height=canvas.height;const c=bg.getContext('2d');c.imageSmoothingQuality=low?'low':'high';c.scale(d,bg.height/h);if(world===5&&!sky163.getAttribute("src"))sky163.src=sky163.asset101;if(world===5&&sky163.naturalWidth){const iw=sky163.naturalWidth,ih=sky163.naturalHeight,cut=Math.round(ih*.48),line=h*.215;c.drawImage(sky163,0,0,iw,cut,0,0,w,line);c.drawImage(sky163,0,cut,iw,ih-cut,0,line,w,h-line);c.fillStyle=boss?'#15254440':'#14223c20';c.fillRect(0,0,w,h);return bg;}if(world===4&&!volcano65.getAttribute("src"))volcano65.src=volcano65.asset101; if(world===4&&volcano65.naturalWidth){const iw=volcano65.naturalWidth,ih=volcano65.naturalHeight,cut=Math.round(ih*.47),line=h*.215;c.drawImage(volcano65,0,0,iw,cut,0,0,w,line);c.drawImage(volcano65,0,cut,iw,ih-cut,0,line,w,h-line);c.fillStyle=boss?'#160b1630':'#150d1520';c.fillRect(0,0,w,h);return bg;}if(forest26.naturalWidth){if(world===4)c.filter='grayscale(.85) sepia(.55) saturate(1.7) hue-rotate(337deg) brightness(.68)';else if(world===5)c.filter='grayscale(.55) sepia(.1) hue-rotate(145deg) saturate(.8) brightness(1.05)';else if(world===3)c.filter='grayscale(.75) sepia(.17) hue-rotate(155deg) saturate(1.45) brightness(.93)';c.drawImage(forest26,0,0,w,h);c.filter='none';if(world===4){c.fillStyle=boss?'#5b170c66':'#602a1552';c.fillRect(0,0,w,h);}else if(world===5){c.fillStyle=boss?'#253a6870':'#779dc52b';c.fillRect(0,0,w,h);}else if(world===3){c.fillStyle=boss?'#162b5890':'#76b5e22b';c.fillRect(0,0,w,h);}else if(boss||world===2){c.fillStyle=boss?'#191a3452':'#244c6040';c.fillRect(0,0,w,h);}return bg;}const p=boss?['#353f4e','#d39b79','#46554b','#303f34','#1c3028']:world===2?['#526878','#d6c0aa','#526e6f','#395d60','#244345']:['#729ea3','#dce0b1','#739481','#456d54','#234f3b'];const sky=c.createLinearGradient(0,0,0,h);sky.addColorStop(0,p[0]);sky.addColorStop(.46,p[1]);sky.addColorStop(.47,p[2]);sky.addColorStop(1,p[4]);c.fillStyle=sky;c.fillRect(0,0,w,h);let n=837+region*109+world*37;const rnd=()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296);const sun=c.createRadialGradient(w*.71,h*.16,0,w*.71,h*.16,h*.45);sun.addColorStop(0,'#fff0bd70');sun.addColorStop(1,'#fff0bd00');c.fillStyle=sun;c.fillRect(0,0,w,h*.58);
const horizonScale=Math.min(.92,Math.max(.2,(.5-E.area(s.config.cap).h*visualCamera(s.config.cap,w,h).z/(2*h)+.02)/.48));c.save();c.scale(1,horizonScale);for(let j=0;j<3;j++){c.beginPath();c.moveTo(0,h*.44);for(let x=0;x<=w+12;x+=12)c.lineTo(x,h*(.25+j*.075)+Math.sin(x*.011+j*3.2)*h*.055+Math.cos(x*.024+j)*h*.027);c.lineTo(w,h*.62);c.lineTo(0,h*.62);c.closePath();c.fillStyle=[p[2],p[3],p[4]][j];c.globalAlpha=.68+j*.13;c.fill();}c.globalAlpha=1;
function tree(x,y,sz,far){c.save();c.translate(x,y);c.scale(sz,sz);c.fillStyle=far?'#365d4f':'#263e32';c.beginPath();c.moveTo(-3,0);c.lineTo(-2,-65);c.lineTo(4,-71);c.lineTo(5,0);c.fill();c.fillStyle=far?'#4e7762':'#355c46';for(let j=0;j<5;j++){const yy=-76+j*10,ww=10+j*5;c.beginPath();c.moveTo(0,yy-13);c.quadraticCurveTo(ww*.55,yy+3,ww,yy+9);c.quadraticCurveTo(0,yy+5,-ww,yy+10);c.quadraticCurveTo(-ww*.6,yy+2,0,yy-13);c.fill();}c.restore();}
for(let i=0;i<Math.ceil(w/18);i++){let x=i*18+rnd()*18;tree(x,h*(.41+rnd()*.05),h/320*(.45+rnd()*.65),true);}for(let i=0;i<14;i++){let x=i<7?rnd()*w*.13:w*(.88+rnd()*.12);tree(x,h*(.46+rnd()*.11),h/230*(.7+rnd()*.7),false);}
c.restore();const groundY=h*.48*horizonScale;const soil=c.createLinearGradient(0,groundY,0,h);soil.addColorStop(0,boss?'#6f7560':world===2?'#778d7a':'#a5ae76');soil.addColorStop(.44,boss?'#676e55':world===2?'#68806f':'#91a36a');soil.addColorStop(1,boss?'#343e34':world===2?'#3a5953':'#496d46');c.fillStyle=soil;c.beginPath();c.moveTo(0,groundY);c.bezierCurveTo(w*.25,groundY-h*.025,w*.75,groundY+h*.02,w,groundY-h*.02);c.lineTo(w,h);c.lineTo(0,h);c.fill();
// Quiet, low-contrast ground texture; no debug rectangle in the battle field.
for(let i=0;i<(low?170:480);i++){let x=rnd()*w,y=groundY+(h-groundY)*rnd(),k=.4+1.8*y/h;c.fillStyle=i%4===0?'#d9dca52d':'#1c4a3533';c.beginPath();c.ellipse(x,y,(2+rnd()*8)*k,(.6+rnd()*1.5)*k,0,0,Math.PI*2);c.fill();if(i%5===0){c.strokeStyle='#294e354e';c.lineWidth=.8;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x-2*k,y-4*k,x-4*k,y-5*k);c.moveTo(x,y);c.lineTo(x+3*k,y-7*k);c.stroke();}}
const vignette=c.createLinearGradient(0,0,0,h);vignette.addColorStop(0,'#12262135');vignette.addColorStop(.2,'#12262100');vignette.addColorStop(.72,'#12262100');vignette.addColorStop(1,'#12262145');c.fillStyle=vignette;c.fillRect(0,0,w,h);return bg;}
function syncCanvas(dim){const {w,h}=dim||size();if(!w||!h)return false;const tuned=renderTune217&&crowdActive216()&&h>420;const dpr=low?Math.min(.85,960/w,540/h):tuned?Math.min(Math.max(1,devicePixelRatio||1),1.25,Math.max(1,Math.sqrt(3000000/(w*h)))):Math.min(Math.max(1.25,devicePixelRatio||1),2,Math.max(1,Math.sqrt(3000000/(w*h)))),ww=Math.round(w*dpr),hh=Math.round(h*dpr);if(canvas.width===ww&&canvas.height===hh)return false;canvas.width=ww;canvas.height=hh;ctx.setTransform(ww/w,0,0,hh/h,0,0);ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality=low?'low':'high';bg=null;camFrom=null;cam=visualCamera(s.config.cap,w,h);return true;}
function treasure104(m){return m.grade91==='goblin'||m.bonus==='material';}
function treasureImage104(m){return treasure104(m)?(loadImage102(extendedImgs.treasure104)?.naturalWidth?extendedImgs.treasure104:loadImage102(extendedImgs.goblin)):null;}
const nativeFacing26={pudding:1,goblin:-1,kobold:1,gnoll:-1,treant:1,bee:-1,redhorn:-1,wolf:-1,boar:-1,mandrake:1,slime:1,...Object.fromEntries(Object.keys(rigData29).map(k=>[k,-1]))};const facingMemory26=new WeakMap();function monsterFacing24(m,isBoss=false){const k=treasure104(m)?'goblin':m.bonus==='gold'?'slime':E.WORLD[m.wave-1]?.key,prior=facingMemory26.get(m),desired=isBoss?-1:Math.abs(m.vx||0)>.01?Math.sign(m.vx):prior?.gen===m.gen?prior.dir:1;facingMemory26.set(m,{gen:m.gen,dir:desired});return desired*(nativeFacing26[k]||1);}
function sprite(m,t,x,y){const isBoss=(m.visualBoss??s.config.boss)&&!m.bonus,kind=E.WORLD[m.wave-1].key;if(!treasure104(m)&&drawFrost54(m,t,x,y,isBoss))return;if(!treasure104(m)&&!m.bonus&&rigData29[kind]&&drawRig29(m,t,x,y,isBoss))return;const ext=treasure104(m)?treasureImage104(m):loadImage102(extendedImgs[m.bonus==='gold'?'':(fallbackRig29[kind]||kind)]);const r=visualRadius26(m,isBoss),walk=!isBoss&&m.slowUntil<=s.tick,phase=t*(walk?7:3)+m.id*2.19,bob=Math.sin(phase),impact=fx?impactAge(m):0;ctx.save();ctx.translate(x,y+m.radius-r);const treasureFlash204=flashFrost203===m&&treasure104(m)&&ext?.naturalWidth?hitSource203(ext):null;ctx.fillStyle=treasureFlash204?'#324c4a5c':'#132a285c';ctx.beginPath();ctx.ellipse(0,r*.84,r*.87,r*.20,0,0,7);ctx.fill();ctx.translate(0,-(walk?Math.abs(bob)*r*.075:0));const strong=hitFlash.get(m.id)?.critical?1.7:1;ctx.scale(monsterFacing24(m,isBoss)*(1+impact*.13*strong-bob*.025),1-impact*.16*strong+bob*.035);if(ext?.naturalWidth){const scale=Math.min(2*r/ext.naturalWidth,2*r/ext.naturalHeight),ww=ext.naturalWidth*scale,hh=ext.naturalHeight*scale;ctx.drawImage(treasureFlash204||(m.wave>200&&!m.bonus&&!treasure104(m)?coldSource53(ext):ext),-ww/2,r-hh,ww,hh);}else{const col=m.bonus==='gold'?'fire':['green','blue','fire','crystal'][(m.wave-1)%4],im=slimeImgs[(isBoss?'boss_':'normal_')+col]||slimeImgs['normal_'+col];if(im?.naturalWidth)ctx.drawImage(im,-r,-r,r*2,r*2);else{ctx.fillStyle='#9cce61';ctx.beginPath();ctx.arc(0,0,r,0,7);ctx.fill();}if(!isBoss){const blink=Math.max(.12,1-Math.max(0,Math.sin(t*1.7+m.id*2)-.97)*29.3);for(const [k,xx,yy,ww,hh] of [['eyeL',-.5,-.12,.36,.50*blink],['eyeR',.14,-.12,.36,.50*blink],['mouth',-.15,.43,.30,.21]]){const im=slimeImgs[k];if(im?.naturalWidth)ctx.drawImage(im,xx*r,yy*r,ww*r,hh*r);}}}if(isBoss){ctx.strokeStyle='#eac37c';ctx.lineWidth=1.6;ctx.beginPath();ctx.ellipse(0,r*.91,r*.85,r*.16,0,0,7);ctx.stroke();}ctx.restore();}
// Yar31: presentation-only trajectories. No collision or RNG mutations.
let aimMain31=0,aimHelper31=0;
const pathMemo31=new WeakMap(),poseOut31={x:0,y:0,angle:0,visible:true};
function arcHeight31(seq,range,pierce=false){const style=[.016,.055,.095,.032,.075][seq%5];return Math.min(pierce?24:52,range*style);}
function shotPitch31(angle,seq,range=320,pierce=false){return Math.max(-.95,Math.min(.75,angle));}
// YAR343: main archer display only. Keep the ground anchor and simulation origin unchanged.
const archerVisualScale343=1.5;
function archerScale31(helper,z){return (frameHeight37||size().h)*(helper?.125:(s.config.boss?.235:.205)*archerVisualScale343)/(Math.max(.03,z)*405);}
// Match the actual release angle to the articulated grip. Visual-only correction is limited to the first 55 world units.
// YAR315: one release pose for the character and first visible arrow tip. No engine writes.
const archer315Enabled=new URLSearchParams(location.search).get('archer315')!=='off';
let shot315Scene=null,shot315Epoch=-1,shot315Last=null;const shot315BySeq=new Map();
function syncShot315(){if(shot315Scene!==s||shot315Epoch!==s.epoch){shot315Scene=s;shot315Epoch=s.epoch;shot315BySeq.clear();shot315Last=null;}}
function cadence315(){return Math.max(.045,(E.dtime(s)+E.rtime(s))/100);}
function captureShot315(e){if(!archer315Enabled)return;syncShot315();const cadence=cadence315();const q={kind331:e.kind,tick:s.tick,seq:e.seq,style:archer315Profile(e.kind,e.pierce,cadence),pitch:shotPitch31(e.angle||0,e.seq||0)*180/Math.PI,cadence};shot315Last=q;shot315BySeq.set(e.seq,q);if(shot315BySeq.size>96)shot315BySeq.delete(shot315BySeq.keys().next().value);}
function mainLaunch315(p){const k=['base','manual','rapid','extra','burst','ice','ember','chain','explosion','pierce','mark','split','aux185'];return !!(p&&p.exitX===undefined&&p.source!=='splitChild185'&&p.source!=='helper'&&p.kind!=='helper'&&(k.includes(p.source)||k.includes(p.kind)));}
function mainPose315(t){syncShot315();const cadence=cadence315(),q=shot315Last,age=q&&q.tick===lastShot?(s.tick-q.tick)/100:999;
 const progress=s.phase==='draw'?clamp315(1-s.remaining/E.dtime(s)):0,window315=q?Math.max(.025,Math.min(.19,q.cadence*.56)):0;
 if(q&&age>=0&&age<window315&&!(s.phase==='draw'&&progress>.08))return archer315Params(t,1,0,q.style,q.pitch,age,q.cadence);
 const target=s.lock&&s.slots[s.lock.id],aim=target?.alive&&target.gen===s.lock.gen?shotPitch31(Math.atan2(target.y-258,target.x-176),0):aimMain31;
 // No prediction of randomized passive special arrows; special pose starts at their actual shot event.
 const style=archer315Profile('base',false,cadence),idle=s.phase==='draw'?0:s.phase==='reload'?clamp315(s.remaining/E.rtime(s))*.48:1;
 return {...archer315Params(t,progress,idle,style,aim*180/Math.PI,999,cadence),noArrow:s.phase!=='draw'};
}
function releaseTip315(p,z,pitch){syncShot315();const born=p.type==='shot'?p.born??s.tick:p.born;
 if(!Number.isFinite(born)||s.tick-born>18||s.tick-born<0||p.pierceCount||p.pierced)return null;
 if(window.YAR331?.active())return window.YAR331.release(archerRoot34(false,z),p);
 const q=shot315BySeq.get(p.seq)||(shot315Last?.tick===born?shot315Last:null),cadence=q?.cadence??cadence315(),style=q?.style??archer315Profile(p.specialKind||p.kind,p.pathPierce||p.pierce,cadence),deg=q?.pitch??pitch*180/Math.PI;
 const joints=archeryPose(archer315Params(born/100,1,0,style,deg,0,cadence)),root=archerRoot34(false,z);
 return {dx:root.x+joints.tip[0]*root.sc-176,dy:root.y+joints.tip[1]*root.sc-258};
}

function releaseOffset32(helper,z,pitch,p){if(archer315Enabled&&!helper&&mainLaunch315(p)){const q=releaseTip315(p,z,pitch);if(q)return q;}const sc=archerScale31(helper,z),P={steady34:true,draw:.75,idle:0,t:0,recoil:0,follow:0,aimPitch:0,pelvisX:0,lean:0,twist:0,crouch:0,jump:0,hurt:0,squash:0,knockX:0,bowRaise:0};const anchor=archeryPose(P),release=archeryPose({...P,aimPitch:pitch*180/Math.PI});return {dx:(release.bowWrist[0]-anchor.bowWrist[0])*sc,dy:(release.bowWrist[1]-anchor.bowWrist[1])*sc};}
function flightShape31(p,alpha,z){
 const helper=p.kind==='helper',ox=helper?120:176,oy=helper?290:258,angle=Math.atan2(p.vy,p.vx);
 if(p.straight321){poseOut31.x=p.px+(p.x-p.px)*alpha;poseOut31.y=p.py+(p.y-p.py)*alpha;poseOut31.angle=angle;poseOut31.visible=true;
 if(mainLaunch315(p)&&!window.YAR331?.active()){const a=releaseOffset32(false,z,angle,p),u=Math.max(0,1-Math.max(0,s.tick-p.born-1+alpha)/12);poseOut31.x+=a.dx*u*u;poseOut31.y+=a.dy*u*u;}
 window.YAR331?.launchAxis(poseOut31,p,z,alpha);return poseOut31;}
 let q=pathMemo31.get(p);if(!q||q.seq!==p.seq){const pitch=shotPitch31(p.releasePitch32??angle,p.seq),off=releaseOffset32(helper,z,pitch,p);q={seq:p.seq,pitch,...off};pathMemo31.set(p,q);}
 const x=p.px+(p.x-p.px)*alpha,y=p.py+(p.y-p.py)*alpha,d=Math.hypot(x-ox,y-oy),u=Math.max(0,1-d/55),active=!p.pierceCount&&!p.pierced;
 poseOut31.x=x+(active?q.dx*u*u:0);poseOut31.y=y+(active?q.dy*u*u:0);poseOut31.angle=angle;poseOut31.visible=true;
 // Do not draw spent penetrating shafts outside the engagement. No target scan per render.
 if((p.pathPierce||p.pierced)&&p.pierceCount&&s.tick-p.born>25){const field=E.area(s.config.cap);if(x>field.right+45||y<field.top-55||y>field.bottom+55)poseOut31.visible=false;}
 window.YAR331?.launchAxis(poseOut31,p,z,alpha);return poseOut31;
}
function displayImpact31(e){return e.impact?{...e.impact}:null;}
// Combat rig: keep the body and world anchor independent from shot timing and aim.
function archerPose34(t,helper=false){
 if(archer315Enabled&&!helper)return mainPose315(t);
 const elapsed=(s.tick-(helper?lastHelperShot:lastShot))/100,age=elapsed<0?999:elapsed;
 const draw=helper?Math.max(0,Math.min(1,(age-.8)/.4)):s.phase==='draw'?1-s.remaining/E.dtime(s):0;
 const release=age<.13, recovery=Math.max(0,1-age/.17);
 return {steady34:true,draw:release?Math.max(draw,1-age/.13):Math.max(0,Math.min(1,draw)),noArrow:release||(!helper&&s.phase!=='draw')||(helper&&age<.8),idle:!helper&&s.phase==='idle'?.65:0,t,recoil:.34*Math.max(0,1-age/.12),lean:0,crouch:0,jump:0,fall:0,hurt:0,twist:0,pelvisX:0,bowRaise:0,aimPitch:(helper?aimHelper31:aimMain31)*180/Math.PI*(release?1:Math.min(1,draw+.55)),capeLag:0,squash:0,knockX:0,showBones:false,trail:false,single:false,follow:.55*recovery};
}
// Anchor at the same neutral grip as the previous build, never at a moving wrist.
const archerAnchor34=archeryPose({steady34:true,draw:.75,idle:0,t:0,recoil:0,follow:0,aimPitch:0,pelvisX:0,lean:0,twist:0,crouch:0,jump:0,hurt:0,squash:0,knockX:0,bowRaise:0}).bowWrist;
function archerRoot34(helper,z){const sc=archerScale31(helper,z),ox=helper?120:176,oy=helper?290:258;
 const base=helper?sc:sc/archerVisualScale343;
 return {sc,x:ox-archerAnchor34[0]*base+180*(base-sc),y:oy-archerAnchor34[1]*base+470*(base-sc)};}
// Yar45: training changes only the companion's illustrated gear, not its physics or damage.
function helperGear45(account){const r=G.own(account,453)+G.own(account,454);return r>=8?{bow:4,quiver:4,torso:4}:r>=4?{bow:2,quiver:2,torso:2}:{bow:0,quiver:0,torso:1};}
let gearGlow120=null;function equipmentGlow120(rootX,rootY,sc,P){if(!fx||low)return;const slots=[3,4,5];if(!slots.some(j=>G.gearUnlocked120(a,j)&&a.gear[j].growth95.level>1))return;if(!gearGlow120)gearGlow120=["#58e2d0","#ffd078","#c692ff"].map(col=>{const cv=document.createElement("canvas");cv.width=cv.height=64;const c=cv.getContext("2d"),g=c.createRadialGradient(32,32,1,32,32,31);g.addColorStop(0,col);g.addColorStop(.3,col+"88");g.addColorStop(1,col+"00");c.fillStyle=g;c.fillRect(0,0,64,64);return cv;});const joints=archeryPose(P),points=[[182,468,118,20],[joints.bowWrist[0],joints.bowWrist[1],37,37],[joints.neck[0],joints.neck[1]+17,32,32]];ctx.save();for(const [i,j] of slots.entries()){if(!G.gearUnlocked120(a,j)||a.gear[j].growth95.level<=1)continue;const [x,y,w,h]=points[i];ctx.globalAlpha=.34+.09*Math.sin(s.tick*.025+i);ctx.drawImage(gearGlow120[i],rootX+(x-w/2)*sc,rootY+(y-h/2)*sc,w*sc,h*sc);}ctx.restore();}
function visualArcher(t,helper=false){
 const P=archerPose34(t,helper),old={...equip},tier=i=>Math.max(0,a.gear[i].equipped);Object.assign(equip,helper?helperGear45(a):{bow:tier(0),quiver:tier(1),torso:tier(2)});
 const {sc,x:rootX,y:rootY}=archerRoot34(helper,cam.z);
 ctx.save();ctx.fillStyle='#142d294c';ctx.beginPath();ctx.ellipse(rootX+180*sc,rootY+470*sc,60*sc*(!helper&&window.YAR331?.active()?window.YAR331.bodyScale344.x:1),9*sc,0,0,7);ctx.fill();if(!helper&&s.config.fever){ctx.strokeStyle='#ffd16d';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(rootX+180*sc,rootY+470*sc,75*sc,15*sc,0,0,7);ctx.stroke();}
 ctx.translate(rootX,rootY);ctx.scale(sc,sc);if(helper||!window.YAR331?.battle(P))renderArcher(P);ctx.restore();if(!helper)equipmentGlow120(rootX,rootY,sc,P);Object.assign(equip,old);
}
function drawProjectileLegacy26(p,alpha,z){const x=p.px+(p.x-p.px)*alpha,y=p.py+(p.y-p.py)*alpha,ang=Math.atan2(p.vy,p.vx),color=VFX[p.specialKind||p.kind]||VFX.base,special=!!p.specialKind||!['base','manual','extra','helper','burst'].includes(p.kind);ctx.save();ctx.translate(x,y);ctx.rotate(ang);const length=Math.max(49,44/z),tail=length*1.05;if(fx&&special){const g=ctx.createLinearGradient(-tail-length,0,0,0);g.addColorStop(0,color+'00');g.addColorStop(.48,color+'40');g.addColorStop(1,color+'ef');ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(-tail-length,0);ctx.lineTo(-length*.7,-(special?9:5.5)/z);ctx.lineTo(0,0);ctx.lineTo(-length*.7,(special?9:5.5)/z);ctx.fill();}ctx.strokeStyle='#30231a';ctx.lineWidth=5.5/z;ctx.beginPath();ctx.moveTo(-length,0);ctx.lineTo(-4/z,0);ctx.stroke();ctx.strokeStyle=special?color:'#ffe3a2';ctx.lineWidth=3.7/z;ctx.stroke();ctx.fillStyle=special?color:'#f3ddb0';ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(-19/z,-7/z);ctx.lineTo(-15/z,0);ctx.lineTo(-19/z,7/z);ctx.closePath();ctx.fill();ctx.strokeStyle='#58412b';ctx.lineWidth=1.15/z;ctx.stroke();ctx.fillStyle=special?color:'#d9cc9a';ctx.beginPath();ctx.moveTo(-length-3/z,-5/z);ctx.lineTo(-length+10/z,-3/z);ctx.lineTo(-length+16/z,0);ctx.lineTo(-length+10/z,3/z);ctx.lineTo(-length-3/z,5/z);ctx.lineTo(-length+2/z,0);ctx.fill();if(special&&fx){ctx.strokeStyle=color;ctx.globalAlpha=.7;ctx.lineWidth=1.7/z;for(let i=0;i<3;i++){let xx=-length-i*10/z;ctx.beginPath();ctx.moveTo(xx,Math.sin(i+p.born)*7/z);ctx.lineTo(xx-7/z,Math.sin(i+p.born)*9/z);ctx.stroke();}}ctx.restore();}

const arrowCache26=new Map();let arrowBytes218=0;function arrowTexture27(p,z){const q=Math.max(.05,Math.round(z*20)/20),kind=p.specialKind||p.kind,key=[kind,q,fx,low].join('/');let tex=arrowCache26.get(key);if(tex){arrowCache26.delete(key);arrowCache26.set(key,tex);}else{const cv=document.createElement('canvas');const W=Math.ceil(Math.max(49*q,44)*2.7+35),H=48;cv.width=W*2;cv.height=H*2;const old=ctx;try{ctx=cv.getContext('2d');ctx.scale(q*2,q*2);ctx.translate((W-8)/q,H/2/q);drawProjectileLegacy26({...p,x:0,y:0,px:0,py:0,vx:1,vy:0,born:0},1,q);}finally{ctx=old;}tex={cv,W,H,scale343:1.2,bytes:cv.width*cv.height*4};while(arrowCache26.size&&(arrowCache26.size>=100||arrowBytes218+tex.bytes>8*1024*1024)){const k=arrowCache26.keys().next().value;arrowBytes218-=arrowCache26.get(k).bytes;arrowCache26.delete(k);}if(tex.bytes<=8*1024*1024){arrowCache26.set(key,tex);arrowBytes218+=tex.bytes;}}return tex;}
function drawProjectile(p,alpha,z){const {x,y,angle,visible}=flightShape31(p,alpha,z);if(!visible)return;const px=x*cam.z+cam.x,py=y*cam.z+cam.y;if(px<-150||px>renderW27+150||py<-150||py>renderH27+150)return;const tex=arrowTexture27(p,z);ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.drawImage(tex.cv,-(tex.W-8)/z*(tex.scale343||1),-tex.H/2/z*(tex.scale343||1),tex.W/z*(tex.scale343||1),tex.H/z*(tex.scale343||1));ctx.restore();}

const glowCache26=new Map();function glow26(kind){if(glowCache26.has(kind))return glowCache26.get(kind);const cv=document.createElement('canvas');cv.width=cv.height=128;const c=cv.getContext('2d'),g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'#fff9d9');g.addColorStop(.18,kind==='ice'?'#d5f8ff':'#ffe27a');g.addColorStop(.42,kind==='ice'?'#76caffaa':'#ff8c4abb');g.addColorStop(1,'#ff8c4a00');c.fillStyle=g;c.fillRect(0,0,128,128);glowCache26.set(kind,cv);return cv;}

// Yar90: asset-based combat effects; presentation only. Source atlases are prepacked at bounded resolutions.
const fx90Data={"lightning":["./assets/vfx/lightning-b832bd78e1.webp",391,368,3,6],"ice":["./assets/vfx/ice-f470f03c7c.webp",144,144,6,6],"hit":["./assets/vfx/hit-4b21d8d733.webp",128,128,8,8],"crit":["./assets/vfx/crit-b92e9bc8eb.webp",160,160,6,6],"aura":["./assets/vfx/aura-75ebcd4bab.webp",128,128,8,24],"explosion":["./assets/vfx/explosion-10f11d2a9e.webp",320,320,8,27],"fire":["./assets/vfx/fire-cca522c80f.webp",256,256,8,32],"fireball":["./assets/vfx/fireball-3c30ecfd6f.webp",320,160,8,32],"firehit":["./assets/vfx/firehit-739379cc97.webp",256,256,8,38],"shot":["./assets/vfx/shot-9ef40f5317.webp",192,96,1,1],"chainBeam100":["./assets/vfx/chainbeam100-2252d393d8.webp",391,260,3,3]},fx90Imgs={},fx90Queue=[],fx90Stats={events:0,draw:0,lightning:0,shot:0,hit:0,fire:0,aura:0,sound:0};
const sound90Data={"lightning":"./assets/audio/sfx/lightning-impact105-18794267dc.wav","hit":"./assets/audio/sfx/hit-a3e27eef75.wav","explosion":"./assets/audio/sfx/explosion-0a2f7e03f6.wav"},sound90Cache={},sound90Pending=new Set(),sound90Last={};
Object.assign(fx90Data,{"hunt96_unique":["./assets/vfx/hunt96_unique-5bacbe4eea.webp",96,96,6,12],"hunt96_elite":["./assets/vfx/hunt96_elite-6fa803fef9.webp",96,96,6,12],"hunt96_legend":["./assets/vfx/hunt96_legend-a66b053f45.webp",96,96,6,12],"hunt96_goblin":["./assets/vfx/hunt96_goblin-5bcaf22179.webp",96,96,6,12]});
sound90Data.fire105='./assets/audio/sfx/fire-impact105-5ebd042159.wav';
// Y119: appearance/reward sound disabled; legacy asset retained on disk.
Object.assign(fx90Data,{"sp97_ice":["./assets/vfx/sp97_ice-f3c2b594aa.webp",144,144,6,6],"sp97_poison":["./assets/vfx/sp97_poison-1f77b7fed0.webp",160,160,8,16],"sp97_wind":["./assets/vfx/sp97_wind-702fb9f336.webp",128,128,8,24],"sp97_earth":["./assets/vfx/sp97_earth-4b0e3df580.webp",192,192,8,14],"sp97_holy":["./assets/vfx/sp97_holy-9dffffdc17.webp",128,128,8,24],"sp97_dark":["./assets/vfx/sp97_dark-bddd5a6be0.webp",128,128,8,24],"sp97_slash":["./assets/vfx/sp97_slash-df8b923872.webp",128,128,12,12],"sp97_light":["./assets/vfx/sp97_light-ceb4d7a9c9.webp",128,128,16,16],"sp97_void":["./assets/vfx/sp97_void-e2f712ed00.webp",128,128,16,16]});
sound90Data.sp97_poison="./assets/audio/sfx/sp97_poison-77ea98b8df.wav";
sound90Data.sp97_wind="./assets/audio/sfx/sp97_wind-6537d02b01.wav";
sound90Data.sp97_holy="./assets/audio/sfx/sp97_holy-a7442f2dc4.wav";
sound90Data.sp97_dark="./assets/audio/sfx/sp97_dark-a34f5f5e12.wav";
sound90Data.sp97_ice="./assets/audio/sfx/sp97_ice-1cf406f960.wav";
sound90Data.sp97_earth="./assets/audio/sfx/earth-impact114-0913eb5c57.wav";
Object.assign(fx90Data,{"sp97_time":["./assets/art213/time-bolt-fx.webp",128,128,4,12],"sp97_guard":["./assets/art213/guard-strike-fx.webp",128,128,4,12],"sp213_timeWave":["./assets/art213/time-wave-fx.webp",128,128,4,12],"sp213_timeEcho":["./assets/art213/time-echo-fx.webp",128,128,4,12],"sp213_guardWave":["./assets/art213/guard-wave-fx.webp",128,128,4,12],"sp213_guardBless":["./assets/art213/guard-bless-fx.webp",128,128,4,12]});sound90Data.sp97_time=sound90Data.sp97_holy;sound90Data.sp97_guard=sound90Data.sp97_earth;
Object.assign(fx90Data,{split214:['./assets/art214/split-hit.webp',128,128,4,12],mark214:['./assets/art214/mark-hit.webp',128,128,4,12]});
const markActive214=deferredImage102('./assets/art214/mark-active.webp');
let art214Enabled=true,hitCrop214=false;
const hitBounds214=[[20, 19, 108, 109], [21, 19, 109, 108], [15, 13, 116, 114], [12, 10, 118, 116], [13, 11, 118, 116], [30, 26, 105, 117], null, null];const visual214={marks:0,casts:0,cropDraws:0};
const spiritFx286={"fireball":{"key":"fire","variant":0,"file":"yar286_fireball.webp"},"lava":{"key":"fire","variant":1,"file":"yar286_lava.webp"},"meteor":{"key":"fire","variant":2,"file":"yar286_meteor.webp"},"lightning":{"key":"shock","variant":0,"file":"yar286_lightning.webp"},"chain":{"key":"shock","variant":1,"file":"yar286_chain.webp"},"storm":{"key":"shock","variant":2,"file":"yar286_storm.webp"},"iceArrow":{"key":"ice","variant":0,"file":"yar286_iceArrow.webp"},"iceBurst":{"key":"ice","variant":1,"file":"yar286_iceBurst.webp"},"blizzard":{"key":"ice","variant":2,"file":"yar286_blizzard.webp"},"venomDart":{"key":"poison","variant":0,"file":"yar286_venomDart.webp"},"poisonCloud":{"key":"poison","variant":1,"file":"yar286_poisonCloud.webp"},"venomField":{"key":"poison","variant":2,"file":"yar286_venomField.webp"},"windBlade":{"key":"wind","variant":0,"file":"yar286_windBlade.webp"},"gust":{"key":"wind","variant":1,"file":"yar286_gust.webp"},"tornado":{"key":"wind","variant":2,"file":"yar286_tornado.webp"},"rockfall":{"key":"earth","variant":0,"file":"yar286_rockfall.webp"},"quake":{"key":"earth","variant":1,"file":"yar286_quake.webp"},"earthBreak":{"key":"earth","variant":2,"file":"yar286_earthBreak.webp"},"lightArrow":{"key":"holy","variant":0,"file":"yar286_lightArrow.webp"},"holyBurst":{"key":"holy","variant":1,"file":"yar286_holyBurst.webp"},"blessing":{"key":"holy","variant":2,"file":"yar286_blessing.webp"},"darkOrb":{"key":"dark","variant":0,"file":"yar286_darkOrb.webp"},"gravity":{"key":"dark","variant":1,"file":"yar286_gravity.webp"},"darkBurst":{"key":"dark","variant":2,"file":"yar286_darkBurst.webp"},"timeBolt":{"key":"time","variant":0,"file":"yar286_timeBolt.webp"},"timeWave":{"key":"time","variant":1,"file":"yar286_timeWave.webp"},"timeEcho":{"key":"time","variant":2,"file":"yar286_timeEcho.webp"},"guardStrike":{"key":"guard","variant":0,"file":"yar286_guardStrike.webp"},"guardWave":{"key":"guard","variant":1,"file":"yar286_guardWave.webp"},"guardBless":{"key":"guard","variant":2,"file":"yar286_guardBless.webp"}};
for(const [name,d] of Object.entries(spiritFx286))fx90Data['cast286_'+name]=['./assets/studio2/spirit286/'+d.file,96,96,6,24];
for(const [k,d] of Object.entries(fx90Data)){fx90Imgs[k]=deferredImage102(d[0]);}
function fx90Ready(k){return !!loadImage102(fx90Imgs[k])?.naturalWidth;}
// Yar103: render-only counters; expensive VFX raster cache rejected by benchmark.
const perf103={flashHits:0,flashBuilds:0,coveredFrames:0,mergedPulses:0};
// Cache the original brightness/saturation filter for the three rig hit poses, rather than applying a full-scene filter for every hit.
const flashFrames103=new Map();let flashBytes103=0;
function flashRig103(im,k,cell,cols,f){const key=k+':'+f;let v=flashFrames103.get(key);if(v){perf103.flashHits++;flashFrames103.delete(key);flashFrames103.set(key,v);return v;}const bytes=cell*cell*4;while(flashBytes103+bytes>12*1024*1024||flashFrames103.size>=80){const old=flashFrames103.keys().next().value;if(old===undefined)break;const q=flashFrames103.get(old);flashBytes103-=q.width*q.height*4;flashFrames103.delete(old);}v=document.createElement('canvas');v.width=v.height=cell;const c=v.getContext('2d');c.filter='brightness(1.9) saturate(.6)';c.drawImage(im,f%cols*cell,Math.floor(f/cols)*cell,cell,cell,0,0,cell,cell);flashFrames103.set(key,v);flashBytes103+=bytes;perf103.flashBuilds++;return v;}
function sprite90(k,x,y,w,h,u,angle=0,opacity=1){
 const original=loadImage102(fx90Imgs[k]),d=fx90Data[k];if(!original?.naturalWidth||!d||w<=0||h<=0||!Number.isFinite(x+y+w+h+u+angle))return false;const im=original; // Rarity decoration is independent of the monster hit flash.if(cam&&renderW27>0&&renderH27>0){const r=Math.hypot(w,h)*cam.z*.5+8,px=x*cam.z+cam.x,py=y*cam.z+cam.y;if(px+r<0||px-r>renderW27||py+r<0||py-r>renderH27)return false;}
 const [_,fw,fh,cols,count]=d,i=Math.min(count-1,Math.max(0,Math.floor(u*count)));
 const op=Math.max(0,Math.min(1,opacity));if(op<=0)return false;if(!angle){const prev=ctx.globalAlpha;if(op!==1)ctx.globalAlpha=prev*op;if(hitCrop214&&k==='hit'&&hitBounds214[i]){const [l,t,r,b]=hitBounds214[i],dw=r-l,dh=b-t;ctx.drawImage(im,i%cols*fw+l,Math.floor(i/cols)*fh+t,dw,dh,x-w/2+l*w/fw,y-h/2+t*h/fh,dw*w/fw,dh*h/fh);visual214.cropDraws++;}else ctx.drawImage(im,i%cols*fw,Math.floor(i/cols)*fh,fw,fh,x-w/2,y-h/2,w,h);if(op!==1)ctx.globalAlpha=prev;}else{ctx.save();ctx.globalAlpha*=op;ctx.translate(x,y);ctx.rotate(angle);ctx.drawImage(im,i%cols*fw,Math.floor(i/cols)*fh,fw,fh,-w/2,-h/2,w,h);ctx.restore();}fx90Stats.draw++;fx90Stats[k]=(fx90Stats[k]||0)+1;return true;
}
const sync105={casts:0,ownedHits:0,audio:{},suppressed:0};
let elementEvents105=new Set(),castSeen105=new WeakSet();
// Match elemental ownership to the actual projectile, not every hit of that element in the same tick.
function beginEffects105(list){elementEvents105=new Set(list.filter(e=>Number.isFinite(e.seq)&&['explosion','ice','ember','chain'].includes(e.type)).map(e=>e.type+':'+e.seq));}
function elementOwns105(e){return e.type==='hit'&&(e.owned105??elementEvents105.has(e.kind+':'+e.seq));}
const tracking237=new Set(['iceArrow','venomDart','windBlade','lightArrow','darkOrb','rockfall']);
const support237=new Set(['buff','timeEcho','guardBuff']);
function pendingPoint237(q){if(!q||q.epoch!==s.epoch)return null;if(support237.has(q.effect))return null;if(tracking237.has(q.name)){const m=s.slots[q.ref?.id];if(m?.alive&&m.gen===q.ref.gen)return {x:m.x,y:m.y};}return Number.isFinite(q.x)&&Number.isFinite(q.y)?{x:q.x,y:q.y}:null;}
function persistent237(q){return !!q&&q.epoch===s.epoch&&q.remaining>0&&q.ticks>1&&!tracking237.has(q.name)&&!support237.has(q.effect);}
function spiritArt237(p,k){return spiritFX213[p.name]||(p.name==='windBlade'?'sp97_slash':p.name==='holyBurst'||p.name==='lightArrow'?'sp97_light':p.name==='darkOrb'||p.name==='darkBurst'?'sp97_void':k);}
function cueCasts105(){for(const [key,q] of [['fire',s.spiritZone31],['shock',s.spiritShock31]]){if(!q||q.epoch!==s.epoch||castSeen105.has(q)||s.tick>=q.impact85)continue;castSeen105.add(q);sync105.casts++;playSfx({type:key==='shock'?'castShock105':q.pattern85==='meteor'?'castMeteor105':'castFire105'});}}
const spiritFX213={timeBolt:'sp97_time',timeWave:'sp213_timeWave',timeEcho:'sp213_timeEcho',guardStrike:'sp97_guard',guardWave:'sp213_guardWave',guardBless:'sp213_guardBless'};
const spiritSprite213={time:deferredImage102('./assets/art213/time-sprite.webp'),guard:deferredImage102('./assets/art213/guard-sprite.webp')};
function fx90Kind(e){
 if(e.type==='spirit97')return 'sp97_'+e.key;
 if(e.type==='hit'&&e.kind?.startsWith('spirit97_'))return null;
 if(e.type==='shot'&&['base','manual','rapid','burst'].includes(e.source||e.kind)&&e.kind!=='extra')return 'shot';
 if(e.type==='chain')return 'lightning';
 if(e.type==='explosion')return 'explosion';
 if(e.type==='ice')return 'ice';
 if(e.type==='ember')return 'firehit';
 if(e.type==='hit'&&!e.evaded&&e.damage>0){
  if(e.kind==='spiritShock'||elementOwns105(e))return null; // chain event supplies true target positions
  if(e.kind==='bolt')return 'lightning';
  if(e.kind==='spiritFire')return null;
  if(e.kind==='burn')return 'firehit';
  // A penetration hit is not a second elemental cast. The explicit area event owns that animation.
  if(['explosion','ice','ember','chain'].includes(e.kind))return e.critical?'crit':'hit';if(art214Enabled&&e.kind==='split')return 'split214';if(art214Enabled&&e.kind==='mark')return 'mark214';
  return e.critical?'crit':'hit';
 }
 return null;
}
function record90(e){
 if(!fx)return;const k=fx90Kind(e);if(!k)return;
 // For persistent spirit zones, the active zone renderer already paints the ongoing effect. Keep the initial strike and final pulse; merge intermediate duplicate layers only.
 if(e.type==='spirit97'&&!e.first){const q=s.spirits97?.[e.key];if(q&&q.name===e.name&&persistent237(q)){perf103.mergedPulses++;return;}}
 const item={...e,k,born:s.tick,owned105:elementOwns105(e)};
 if(e.type==='hit'&&e.impact){const p=displayImpact31(e);item.x+=p.x;item.y+=p.y;}
 const cap=low?16:64;
 if(fx90Queue.length>=cap){const i=fx90Queue.findIndex(q=>q.k==='hit'||q.k==='shot');if(i<0&&(k==='hit'||k==='shot'))return;fx90Queue.splice(i<0?0:i,1);}
 fx90Queue.push(item);fx90Stats.events++;
}
const fxLife103={shot:.10,hit:.19,crit:.30,split214:.27,mark214:.30,lightning:.60,explosion:.58,ice:.50,firehit:.46};
// Source hit atlas has only four useful frames; don't spend the second half of the effect on blank frames.
function phase105(k,u){if(k==='hit')return Math.min(.499,u*.5);if(k==='crit')return u<.18?(1+u/.18)/6:u<.52?2.1/6:Math.min(.832,(3+(u-.52)/.48*1.9)/6);if(k==='explosion')return Math.min(.999,(3+24*u)/27);if(k==='ice')return Math.min(.999,(1.5+4.5*u)/6);return u;}
// Local impacts stay proportional to the world; area radius remains a gameplay coordinate.
function fxUnit169(z){return Math.min(1/Math.max(.03,z),.66);}
function radiusCue169(x,y,r,z,alpha){if(!(r>0)||s.config.boss||alpha<=0)return;ctx.save();ctx.globalAlpha*=alpha;ctx.strokeStyle='#f4e5c7';ctx.lineWidth=1.1/Math.max(.03,z);ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.stroke();ctx.restore();}
// Y216: visual-only density controls; never alter queues except normal lifetime pruning.
const crowd216Stats={frames:0,minorSkipped:0,secondarySkipped:0,labelShown:0,labelHidden:0};
function crowdActive216(){return crowdClean216&&s.config.wave>200&&!s.config.boss&&!s.config.practice&&s.config.cap>=30;}
function drawFx90(z){const k169=fxUnit169(z),clean=crowdActive216(),mobile=frameHeight37<420;let minor=0,secondary=0;const local218=new Set(),critCells223=new Set();const minorCap=mobile?6:10,secondaryCap=mobile?6:10;if(clean){crowd216Stats.frames++;for(const p of fx90Queue)if(p.k==='crit'&&s.tick-p.born>=0&&s.tick-p.born<34)critCells223.add(Math.floor(p.x*z/36)+':'+Math.floor(p.y*z/36));}
 if(!fx){fx90Queue.length=0;return;}
 for(let i=fx90Queue.length-1;i>=0;i--){const p=fx90Queue[i],age=(s.tick-p.born)/100,life=fxLife103[p.k]||(p.k.startsWith('sp97_')?(p.effect==='buff'?.55:.42):.3);
 if(age<0||age>=life){fx90Queue.splice(i,1);continue;}
 if(i<fx90Queue.length-(low?12:40)&&['shot','hit'].includes(p.k))continue;const u=age/life,k=p.k;if(clean&&['hit','firehit'].includes(k)){const cell=k+':'+Math.floor(p.x*z/36)+':'+Math.floor(p.y*z/36);if(critCells223.has(Math.floor(p.x*z/36)+':'+Math.floor(p.y*z/36))||minor++>=minorCap||(renderTune217&&local218.has(cell))){crowd216Stats.minorSkipped++;continue;}local218.add(cell);}
 if(k==='shot'){drawReleaseWind343(p,z,age);continue;}
 if(k.startsWith('sp97_')){const kind=spiritArt237(p,k);if(p.effect==='buff'){if(spiritFX213[p.name]&&p.first){const root=archerRoot34(false,z);sprite90(kind,root.x+185*root.sc,root.y+145*root.sc,92/z,92/z,u,0,.72);}continue;}const d=Math.max(44*k169,Math.min(150*k169,p.radius*2));if(p.first&&u<.25)radiusCue169(p.x,p.y,p.radius,z,.20*(1-u*4));sprite90(kind,p.x,p.y,d,d,u,0,.82);continue;}
 if(k==='split214'||k==='mark214'){const d=(k==='split214'?72:76)*k169;sprite90(k,p.x,p.y,d,d,u,0,.92);continue;}
 if(k==='lightning'){
  const path=p.path?.length?p.path:[p],storm=p.pattern85==='storm';
  for(let j=0;j<Math.min(path.length,low?4:12);j++){
   const q=path[j],delay=Math.min(.08,j*.012),local=age-delay;if(local<0||local>.52)continue;
   const phase=local<.10?2.1/6:local<.24?3.1/6:local<.42?4.1/6:4.1/6;
   const fade=Math.max(0,Math.min(1,(.52-local)/.30));
   const top=cam?(-cam.y/z-22/z):q.y-340/z;
   if(j&&!storm&&p.pattern85!=='strike'){
    const prev=path[j-1],dx=q.x-prev.x,dy=q.y-prev.y,d=Math.hypot(dx,dy);
    if(d>1)sprite90('chainBeam100',(q.x+prev.x)/2,(q.y+prev.y)/2,Math.min(58*k169,Math.max(24*k169,d*.24)),d*1.06,Math.min(.99,local/.42),Math.atan2(dy,dx)-Math.PI/2,fade);
   }else{
    const h=Math.max(12*k169,Math.min(q.y-top+18*k169,155*k169));sprite90(k,q.x,q.y-h/2+14*k169,Math.min(62*k169,h*.40),h,phase,0,fade);
   }
   if(local<.46){const cell='spark:'+Math.floor(q.x*z/44)+':'+Math.floor(q.y*z/44);if(!clean||j===0||(secondary++<secondaryCap&&(!renderTune217||!local218.has(cell)))){sprite90('crit',q.x,q.y+5*k169,66*k169,54*k169,phase105('crit',local/.46),0,.75*fade);local218.add(cell);}else crowd216Stats.secondarySkipped++;}
  }continue;
 }
 const areaEffect=k==='explosion'||k==='ice',r=areaEffect?Math.max(52*k169,Math.min(145*k169,(p.radius||40)*2)):k==='crit'?(clean&&u<.35?80:72)*k169:k==='firehit'?78*k169:48*k169;if(areaEffect&&p.type!=='hit'&&u<.25)radiusCue169(p.x,p.y,p.radius,z,.23*(1-u*4));
 const burn=p.type==='hit'&&p.kind==='burn';const scale=burn?.58:1;const fade=k==='hit'?Math.min(1,(1-u)*2.2):Math.min(1,(1-u)*3); sprite90(k,p.x,p.y,r*scale,r*scale,phase105(k,u),0,(burn?.65:k==='hit'?.92:1)*fade);
 }
}
function drawMarks214(z,alpha=1){let chargesShown234=0;if(!art214Enabled||!fx)return;const im=loadImage102(markActive214);if(!im?.naturalWidth)return;for(const m of s.slots){if(!m.alive||!(m.mark184?.charges>0)||m.mark184.until<s.tick)continue;const d=24/z,x=m.px+(m.x-m.px)*alpha,y=m.py+(m.y-m.py)*alpha-Math.max(visualRadius26(m,!!s.config.boss),12)-d*.5;const px=x*z+cam.x,py=y*z+cam.y;if(px<-24||px>renderW27+24||py<-24||py>renderH27+24)continue;const prev=ctx.globalAlpha;ctx.globalAlpha=prev*.86;ctx.drawImage(im,x-d/2,y-d/2,d,d);ctx.globalAlpha=prev;visual214.marks++;if(!low&&chargesShown234++<(frameHeight37<420?5:8)){const n=Math.min(6,Math.max(1,Math.floor(m.mark184.charges))),step=4/z;ctx.save();ctx.fillStyle='#ffe2a0';ctx.globalAlpha=.92;for(let i=0;i<n;i++)ctx.fillRect(x+(i-(n-1)/2)*step-1.25/z,y+d*.52,2.5/z,2/z);ctx.restore();}}}
function drawBuff90(z){if(!fx||!a.magic||a.magic.until<=a.clock)return;const root=archerRoot34(false,z),d=Math.min(142,Math.max(78,(frameHeight37||size().h)*.19))/z; sprite90('aura',root.x+185*root.sc,root.y+145*root.sc,d,d,(s.tick%160)/160,0,.78);}
// Yar101: external audio, asynchronous decode; local-file playback uses HTMLAudio.
const localSound101=location.protocol==='file:';
const localAudio101={};
function warmSound100(key){
 if(!audio||!sound90Data[key]||sound90Cache[key]||sound90Pending.has(key))return;
 if(localSound101){if(!localAudio101[key]){const el=new Audio(sound90Data[key]);el.preload='auto';localAudio101[key]=el;}return;}
 sound90Pending.add(key);
 fetch(sound90Data[key]).then(r=>{if(!r.ok)throw Error('sound HTTP '+r.status);return r.arrayBuffer();}).then(b=>audio.decodeAudioData(b)).then(b=>sound90Cache[key]=b).catch(()=>{}).finally(()=>sound90Pending.delete(key));
}
function localSample101(key,volume,rate=1){
 warmSound100(key);const original=localAudio101[key];if(!original||original.readyState<2)return false;
 const el=original.cloneNode(true);el.volume=Math.min(1,volume*.34);el.playbackRate=rate;voiceCount++;let done=false;
 const finish=()=>{if(!done){done=true;voiceCount--;el.removeAttribute('src');el.load();}};
 el.addEventListener('ended',finish,{once:true});el.addEventListener('error',finish,{once:true});el.play().catch(finish);fx90Stats.sound++;return true;
}
function soundKey105(e){
 if(e.type==='spirit97')return e.first?'sp97_'+e.key:null;
 if(e.type==='chain'||e.type==='hit'&&e.kind==='bolt')return 'lightning';
 if(e.type==='explosion')return e.kind==='spiritFire'?'fire105':'explosion';
 if(e.type==='ember')return 'fire105';if(e.type==='ice')return 'sp97_ice';
 if(e.type!=='hit'||e.evaded||!(e.damage>0))return null;
 if(e.kind==='burn')return 'fire105';if(['ember','ice','explosion','chain'].includes(e.kind))return 'hit';
 if(['spiritShock','spiritFire','chain'].includes(e.kind)||e.kind?.startsWith('spirit97_'))return null;return 'hit';
}
function spiritFallback114(e){if(!sample90(e)&&e.first){playSfx({type:'sp97_'+e.key});}}
function silentReward119(e){return ['huntSpawn96','huntReward96','huntRaid91','kill'].includes(e.type);}
function sample90(e){
 if(silentReward119(e))return true;
 if(elementOwns105(e)){sync105.ownedHits++;return true;}
 if(e.type==='hit'&&(e.kind?.startsWith('spirit97_')||['spiritShock','spiritFire','chain'].includes(e.kind)))return true;
 if(e.type==='shot'&&e.source==='extra')return true;
 if(e.type==='spirit97'&&!e.first)return true;
 const key=soundKey105(e);if(!key)return false;
 if(!sound||!audioBus||audio.state!=='running'||e.evaded)return true;
 const now=audio.currentTime,cd=key==='hunt96'?.8:key==='hit'?.065:key==='fire105'?(e.kind==='burn'?.36:.15):key==='lightning'?.16:.20;
 if(voiceCount>=(key==='hit'&&!e.critical?(low?3:12):(low?4:16))||now-(sound90Last[key]??-99)<cd){sync105.suppressed++;return true;}
 const volume=key==='hit'?(e.critical?.76:.46):key==='lightning'?.67:key==='fire105'?(e.kind==='burn'?.22:.51):key==='hunt96'?.32:key==='sp97_earth'?.60:key.startsWith('sp97_')?.40:.55;
 const rate=key==='hit'?(e.critical?.82:1.12):key==='fire105'&&e.kind==='burn'?1.25:1;
 if(localSound101){if(localSample101(key,volume,rate)){sound90Last[key]=now;sync105.audio[key]=(sync105.audio[key]||0)+1;return true;}return false;}
 const buffer=sound90Cache[key];if(!buffer){warmSound100(key);return false;}
 sound90Last[key]=now;const b=audio.createBufferSource(),g=audio.createGain();b.buffer=buffer;b.playbackRate.value=rate;g.gain.value=volume;b.connect(g);g.connect(audioBus);voiceCount++;b.onended=()=>{voiceCount--;b.disconnect();g.disconnect()};b.start(now);fx90Stats.sound++;sync105.audio[key]=(sync105.audio[key]||0)+1;return true;
}

function drawSpiritZone31(z){const q=s.spiritZone31;if(!fx||!q||q.epoch!==s.epoch||q.pattern85!=='lava'||s.tick<q.impact85||s.tick===q.impact85||q.remaining<=0)return;const r=q.radius85||E.SPIRIT31.fire.radius,phase=(s.tick%106)/106;radiusCue169(q.x,q.y,r,z,.16);
 for(let j=0;j<(low?1:3);j++){const local=Math.min(r,75*fxUnit169(z)),offset=(j-1)*local*.48,spread=low?0:offset;sprite90('fire',q.x+spread,q.y-local*.32,local*1.50,local*1.55,(phase+j*.21)%1,0,.65);}
}
function drawBurn105(m,x,y,z){if(!fx||low||!m.burn||m.burn.until<=s.tick||burnCount105>=4)return;burnCount105++;const d=Math.min(58,Math.max(28,visualRadius26(m,false)*z*.82))/z;sprite90('fire',x,y+d*.12,d,d,((s.tick+m.id*13)%90)/90,0,.68);}
let burnCount105=0;
// Yar112: use a single shared formation for all eight spirits; casting origins follow the sprite.
const spiritOrder112=['fire','shock','ice','poison','wind','earth','holy','dark','time','guard'];let spiritPositions112=new Map();
function spiritFormation112(z,w,h){if(a.cleared.includes(200)){const r=archerRoot34(false,z),out=new Map(),slots=G.formation346(a),head=(r.y+(window.YAR331?.active()?-18:42)*r.sc)*z+cam.y,cx=(r.x+185*r.sc)*z+cam.x,gap=5,base=Math.min(64,Math.max(20,h*.105)),d=Math.min(base,(w-16-4*gap)/5,Math.max(15,(head-14-gap)/2)),step=d+gap,half=2*step,mid=Math.max(8+d/2+half,Math.min(w-8-d/2-half,cx)),bottom=Math.max(d*1.5+gap+6,head-10-d/2);slots.forEach((k,i)=>{if(!G.spiritRank31(a,k))return;const px=mid+(i%5-2)*step,py=bottom-Math.floor(i/5)*step+Math.sin(s.tick*.04+i*1.7)*1.5;out.set(k,{x:(px-cam.x)/z,y:(py-cam.y)/z,d:d/z});});return out;}const r=archerRoot34(false,z),keys=spiritOrder112.filter(k=>G.spiritRank31(a,k)>0),out=new Map();if(!keys.length)return out;
 const cx=(r.x+185*r.sc)*z+cam.x,head=(r.y+(window.YAR331?.active()?-18:42)*r.sc)*z+cam.y,top=6,base=Math.min(64,Math.max(30,h*.115)),gap=7;
 let rows=keys.length>4&&head-top>=2*base+gap+12?2:1;
 const d=Math.min(base,(w-16-(Math.ceil(keys.length/rows)-1)*gap)/Math.ceil(keys.length/rows),Math.max(20,(head-top-10-(rows-1)*gap)/rows));
 const step=d+gap,bottom=Math.max(top+d/2,head-10-d/2),bottomCount=Math.ceil(keys.length/rows);
 for(let i=0;i<keys.length;i++){const row=i<bottomCount?0:1,j=row?i-bottomCount:i,count=row?keys.length-bottomCount:bottomCount,half=(count-1)*step/2,mid=Math.max(8+d/2+half,Math.min(w-8-d/2-half,cx)),px=mid+(j-(count-1)/2)*step,py=bottom-row*step+Math.sin(s.tick*.04+i*1.7)*1.8;out.set(keys[i],{x:(px-cam.x)/z,y:(py-cam.y)/z,d:d/z});}return out;}
// Y234: lightweight charge cues; world coordinates follow actual pending attack location.
function castCue234(key,q,z){if(!fx||low||!q||!Number.isFinite(q.cast85)||s.tick<q.cast85||s.tick>=q.impact85)return;const point=pendingPoint237(q);if(!point)return;const progress=Math.max(0,Math.min(1,(s.tick-q.cast85)/Math.max(1,q.impact85-q.cast85))),radius=Math.max(10/z,Math.min(28/z,(q.radius??q.radius85??35)*.45));ctx.save();ctx.strokeStyle=spiritTint224[key]||'#fff0aa';ctx.lineWidth=1.5/z;ctx.globalAlpha=.32+.42*progress;ctx.beginPath();ctx.ellipse(point.x,point.y,radius,radius*.53,0,0,Math.PI*2);ctx.stroke();ctx.lineWidth=2.5/z;ctx.beginPath();ctx.ellipse(point.x,point.y,radius,radius*.53,0,-Math.PI/2,-Math.PI/2+Math.PI*2*progress);ctx.stroke();ctx.restore();}
// Y286: visual preparation / release inside the pre-existing cast-to-impact interval.
const spirit286Stats={prepare:0,release:0,fallback:0};
function spiritPhase286(q,tick=s.tick){
 if(!q||!Number.isFinite(q.cast85)||!Number.isFinite(q.impact85)||q.impact85<=q.cast85)return null;
 const name=q.name||q.pattern85,d=spiritFx286[name];if(!d)return null;
 const duration=q.impact85-q.cast85,age=tick-q.cast85;
 if(age<0||age>=duration)return null;
 const extra=q.chant303Extra||q.src?.chant303Extra||0;
 const prep=Math.max(1,Math.min(duration-1,Math.round((duration-extra)*[.55,.64,.72][d.variant])+extra));
 const charging=age<prep,flight=charging?0:Math.max(0,Math.min(1,(age-prep)/Math.max(1,duration-prep)));
 const frame=charging?Math.min(15,Math.floor(age/Math.max(1,prep-1)*15)):16+Math.min(7,Math.floor((age-prep)/Math.max(1,duration-prep-1)*7));
 return {name,charging,flight,frame,prep};
}
function spiritCast286(key,q,o,z){
 if(!fx||low||!o||!q||q.epoch!==s.epoch)return false;
 const phase=spiritPhase286(q);if(!phase)return false;
 const d=o.d*(phase.charging?1.20:1.40);
 const point=pendingPoint237(q),dx=point?point.x-o.x:1,dy=point?point.y-o.y:0,len=Math.hypot(dx,dy)||1;
 const offset=phase.charging?0:o.d*.27;
 const ok=sprite90('cast286_'+phase.name,o.x+dx/len*offset,o.y+o.d*.12+dy/len*offset,d,d,(phase.frame+.5)/24,0,.86);
 if(ok)spirit286Stats[phase.charging?'prepare':'release']++;else spirit286Stats.fallback++;
 return ok;
}
function drawSpirits38(z){if(!G.spiritRank31(a,"fire")&&!G.spiritRank31(a,"shock"))return drawSpirits97(z);if(!loadImage102(spiritImage38).naturalWidth)return drawSpirits97(z);let count=0;for(const [row,key,q] of [[0,'fire',s.spiritZone31],[1,'shock',s.spiritShock31]]){const rank=G.spiritRank31(a,key);if(!rank)continue;count++;const o=spiritPositions112.get(key);if(!o)continue;const cast=!!q&&q.epoch===s.epoch&&s.tick<=q.impact85+20,frame=cast?256:0,d=o.d;ctx.drawImage(spiritImage38,frame,row*256,256,256,o.x-d/2,o.y-d/2,d,d);
 spiritCast286(key,q,o,z);spiritCue224(key,q,o,z);castCue234(key,q,z);if(!fx||!cast||!q.impact85||row)continue;const phase=low?null:spiritPhase286(q),t=phase?phase.flight:Math.min(1,Math.max(0,(s.tick-q.cast85)/(q.impact85-q.cast85)));if(t<1&&!phase?.charging){const meteor=q.pattern85==='meteor',sx=meteor?q.x+60/z:o.x,sy=meteor?(cam?(-cam.y/z-24/z):q.y-300/z):o.y,x=sx+(q.x-sx)*t,y=sy+(q.y-sy)*t,ang=Math.atan2(q.y-sy,q.x-sx);sprite90('fireball',x,y,meteor?150*fxUnit169(z):102*fxUnit169(z),meteor?76*fxUnit169(z):52*fxUnit169(z),(s.tick%53)/53,ang,1);}}
 return count+drawSpirits97(z);}
function drawSpirits97(z){if(!E.SPIRIT97_KEYS.some(k=>G.spiritRank31(a,k)))return 0;if(!loadImage102(atlas97).naturalWidth)return 0;let count=0;for(const [i,key] of E.SPIRIT97_KEYS.entries()){const lv=G.spiritRank31(a,key);if(!lv)continue;count++;const o=spiritPositions112.get(key);if(!o)continue;const q=s.spirits97?.[key],valid=q&&q.epoch===s.epoch,casting=valid&&s.tick<=q.impact85+22,ox=o.x,oy=o.y,d=o.d;const custom=loadImage102(spiritSprite213[key]);if(custom?.naturalWidth){if(art214Enabled&&casting){const f=Math.max(0,Math.min(1,(s.tick-q.cast85)/Math.max(1,q.impact85-q.cast85))),pulse=Math.sin(Math.PI*f),recover=Math.max(0,1-(s.tick-q.impact85)/22),dd=d*(1+.13*pulse+.07*(f===1?recover:0)),lift=d*.12*pulse;ctx.drawImage(custom,ox-dd/2,oy-dd/2-lift,dd,dd);visual214.casts++;}else{const dd=d*(casting?1.08:1);ctx.drawImage(custom,ox-dd/2,oy-dd/2,dd,dd);}}else ctx.drawImage(atlas97,(key==='time'?4:key==='guard'?3:i)*256,(casting?1:0)*256,256,256,ox-d/2,oy-d/2,d,d);
 spiritCast286(key,q,o,z);spiritCue224(key,q,o,z);castCue234(key,q,z);if(!fx||!valid)continue;const phase=low?null:spiritPhase286(q),f=phase?phase.flight:Math.min(1,Math.max(0,(s.tick-q.cast85)/(q.impact85-q.cast85))),kind=spiritArt237(q,'sp97_'+key),point=pendingPoint237(q);
 if(f<1&&point&&!phase?.charging){const top=key==='earth'&&(q.effect==='rock'),sx=top?point.x+35/z:ox,sy=top?(cam?-cam.y/z:point.y-240/z):oy,x=sx+(point.x-sx)*f,y=sy+(point.y-sy)*f;const asset=key==='wind'?'sp97_slash':key==='holy'?'sp97_light':key==='dark'?'sp97_void':kind;sprite90(asset,x,y,48*fxUnit169(z),48*fxUnit169(z),f,0,.9);}
 if(f>=1&&persistent237(q)&&s.tick-q.impact85>24){const rr=Math.max(44*fxUnit169(z),Math.min(150*fxUnit169(z),q.radius*2));sprite90(kind,q.x,q.y,rr,rr,(s.tick%100)/100,0,.42);radiusCue169(q.x,q.y,q.radius,z,.12);}}
 if(fx&&(s.holy97Until>s.tick||s.guard189Until>s.tick)){const root=archerRoot34(false,z),holy=s.holy97Until>s.tick,guard=s.guard189Until>s.tick;if(holy)sprite90('sp97_holy',root.x+185*root.sc,root.y+145*root.sc,88/z,88/z,(s.tick%120)/120,0,.58);if(guard)sprite90('sp213_guardBless',root.x+185*root.sc,root.y+145*root.sc,holy?110/z:92/z,holy?110/z:92/z,(s.tick%100)/100,0,.46);}return count;}
// Match embedded shafts to the exact baked death-frame root transform. Local limb skin weights are approximate.
function drawDeathArrows38(m,d,frame,x,y,z,scale,dir){
 const tr=d.deathTransforms38?.[frame-13];if(!tr||!m.arrows?.length)return false;
 const [ang,sy,px,py,dx,dy]=tr;
 ctx.save();ctx.translate(x,y+m.radius);ctx.scale(dir*scale,scale);ctx.translate(-d.anchor[0],-d.anchor[1]);
 ctx.translate(px+dx,py+dy);ctx.rotate(ang);ctx.scale(1,sy);ctx.translate(-px,-py);
 ctx.translate(d.anchor[0],d.anchor[1]-m.radius/scale);ctx.scale(dir/scale,1/scale);drawEmbedded21(m.arrows,0,0,z);ctx.restore();return true;
}
function drawParticle(p,z){
 const age=Math.max(0,(s.tick-p.born)/100),k=age/(p.type==='shot'?.14:.85);if(k>=1||p.type==='shot')return;if(p.type==='ember'&&fx90Ready('firehit')||p.type==='chain'&&fx90Ready('lightning')||((p.type==='explosion'||p.type==='ice')&&(fx90Ready(p.type)||texturedFX27.has(p))))return;
 // 113: Skip text-only and already-rendered particles before touching Canvas state.
 if(p.type==='kill')return;
 if(p.type==='hit'&&(p.evaded||!(p.damage>0)||age>=.22||p.owned105||fx90Ready(fx90Kind(p))||['spiritShock','spiritFire','chain'].includes(p.kind)||p.kind?.startsWith('spirit97_')||texturedFX27.has(p)))return;
 if((p.type==='explosion'||p.type==='ice')&&age>=(p.type==='explosion'?.32:.38))return;
 const color=p.critical?'#ff4338':VFX[p.kind]||VFX[p.type]||'#ffe8b0';
 ctx.save();ctx.globalAlpha=1-k;ctx.lineCap='round';
 const line=(x,y,x2,y2)=>{ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x2,y2);ctx.stroke();};
 if(p.type==='shot'){ctx.restore();return;}else if(p.type==='chain'){
  if(fx90Ready('lightning')){ctx.restore();return;}const unit=fxUnit169(z),path=p.path||[],shock=p.kind==='spiritShock',outer=shock?'#53bfff':'#e9d26b',inner=shock?'#e2faff':'#fff5ba';if(path.length){ctx.strokeStyle=outer;ctx.lineWidth=4*unit;ctx.globalAlpha=(1-k)*.45;
   for(let i=1;i<path.length;i++){const a=path[i-1],b=path[i],dx=b.x-a.x,dy=b.y-a.y,len=Math.max(1,Math.hypot(dx,dy));ctx.beginPath();ctx.moveTo(a.x,a.y);for(let j=1;j<5;j++){let f=j/5,off=(j%2?1:-1)*Math.min(11*unit,len*.18);ctx.lineTo(a.x+dx*f-dy/len*off,a.y+dy*f+dx/len*off);}ctx.lineTo(b.x,b.y);ctx.stroke();ctx.strokeStyle=inner;ctx.lineWidth=1.6*unit;ctx.stroke();ctx.strokeStyle=outer;ctx.lineWidth=4*unit;}
   for(const q of path){if(shock&&texturedFX27.has(p))continue;ctx.globalAlpha=(1-k)*.8;ctx.strokeStyle=shock?'#bcecff':'#fff2a4';ctx.lineWidth=1.5*unit;ctx.beginPath();ctx.arc(q.x,q.y,(5+age*20)*unit,0,7);ctx.stroke();}
  }
  }else if(p.type==='ember'){if(!texturedFX27.has(p)&&age<.28){const r=(14+age*65)*fxUnit169(z);ctx.drawImage(glow26('ember'),p.x-r,p.y-r,r*2,r*2);}}else if(p.type==='explosion'||p.type==='ice'){
   if(fx90Ready(p.type)||texturedFX27.has(p)){ctx.restore();return;}const life=p.type==='explosion'?.32:.38;if(age>=life){ctx.restore();return;}const t=age/life,rr=Math.min(Math.max(22*fxUnit169(z),p.radius||0),72*fxUnit169(z))*(.40+.60*t);ctx.globalAlpha=(1-t)**1.4*.75;const im=glow26(p.type);ctx.drawImage(im,p.x-rr,p.y-rr,rr*2,rr*2);
 }else if(p.type==='hit'||p.type==='kill'){
  if(p.type==='hit'&&!p.evaded&&p.damage>0&&age<.22&&!p.owned105&&!fx90Ready(fx90Kind(p))&&!['spiritShock','spiritFire','chain'].includes(p.kind)&&!p.kind?.startsWith('spirit97_')&&!texturedFX27.has(p)){ctx.strokeStyle=color;ctx.lineWidth=(p.critical?3:2)/z;const r=(7+age*(p.critical?215:120))/z,rays=low?3:p.critical?8:6;for(let i=0;i<rays;i++){const q=i*Math.PI*2/rays+(p.id||0)*.43;line(p.x+Math.cos(q)*r*.38,p.y+Math.sin(q)*r*.38,p.x+Math.cos(q)*r,p.y+Math.sin(q)*r);}if(p.kind==='bolt'){ctx.strokeStyle='#fff4ba';ctx.lineWidth=3/z;ctx.beginPath();ctx.moveTo(p.x-12/z,p.y-55/z);ctx.lineTo(p.x+8/z,p.y-33/z);ctx.lineTo(p.x-5/z,p.y-25/z);ctx.lineTo(p.x,p.y);ctx.stroke();}if(p.kind==='rain'){for(let i=-1;i<=1;i++)line(p.x+i*8/z,p.y-30/z,p.x+i*8/z-5/z,p.y-8/z);}if(p.kind==='ember'||p.kind==='burn'){ctx.fillStyle='#ffac59';for(let i=0;i<(low?2:4);i++){ctx.beginPath();ctx.arc(p.x+Math.sin(i*2.4+age*8)*r*.6,p.y-age*70/z-i*3/z,Math.max(.5,(3-i*.4)/z),0,7);ctx.fill();}}}

 }ctx.restore();
}
// 113: Measure first; rasterize only visible labels after collision layout.
const textCache26=new Map(),textMetrics113=new Map();let measureCtx113=null,bitmapBytes113=0;
const perf113={measureHits:0,measureMisses:0,rasterHits:0,rasterMisses:0,skippedRasters:0};
function textMetric113(txt,font,color,crit){const sz=Math.round(font/2)*2,key=[txt,sz,color,crit].join('|');let q=textMetrics113.get(key);if(q){perf113.measureHits++;return q;}perf113.measureMisses++;measureCtx113??=document.createElement('canvas').getContext('2d');measureCtx113.font=`bold ${sz}px system-ui`;q={key,txt,sz,color,crit,w:Math.ceil(measureCtx113.measureText(txt).width+12),h:sz+12};if(textMetrics113.size>=768)textMetrics113.delete(textMetrics113.keys().next().value);textMetrics113.set(key,q);return q;}
function textRaster113(q){let v=textCache26.get(q.key);if(v){perf113.rasterHits++;textCache26.delete(q.key);textCache26.set(q.key,v);return v;}perf113.rasterMisses++;const cv=document.createElement('canvas');cv.width=q.w*2;cv.height=q.h*2;const c=cv.getContext('2d');c.scale(2,2);c.font=`bold ${q.sz}px system-ui`;c.textAlign='center';c.textBaseline='middle';c.strokeStyle='#14241e';c.lineWidth=q.crit?5:3.5;c.fillStyle=q.color;c.strokeText(q.txt,q.w/2,q.h/2);c.fillText(q.txt,q.w/2,q.h/2);const bytes=cv.width*cv.height*4;while(textCache26.size&&(textCache26.size>=320||bitmapBytes113+bytes>12*1024*1024)){const k=textCache26.keys().next().value,old=textCache26.get(k);bitmapBytes113-=old.bytes;textCache26.delete(k);}v={cv,w:q.w,h:q.h,bytes};if(bytes<=12*1024*1024){textCache26.set(q.key,v);bitmapBytes113+=bytes;}return v;}
function textBitmap112(txt,font,color,crit){return textRaster113(textMetric113(txt,font,color,crit));}
function drawText26(txt,x,y,font,z,color,crit){const q=textBitmap112(txt,font,color,crit);ctx.drawImage(q.cv,x-q.w/2/z,y-(q.h-5)/z,q.w/z,q.h/z);}
// Stable priority and bounded screen-space collision search. Visual overflow never changes rewards/damage.
const damageOffsets204=[[0,0],[0,-1],[-1,0],[1,0],[-1,-1],[1,-1],[0,-2],[0,1],[-1,1],[1,1],[0,2]];
function layoutDamage112(items,w,h,limit){const placed=[];for(const q of items){if(placed.length>=limit)break;if(q.w>w-8||q.h>h-8)continue;const bx=q.x-q.w/2,by=q.y-q.h+5,sx=q.w*.65+5,sy=q.h+3,rx=w-q.w-4,ry=h-q.h-4;for(const [dx,dy] of damageOffsets204){const x=Math.max(4,Math.min(rx,bx+dx*sx)),y=Math.max(4,Math.min(ry,by+dy*sy));if(Math.abs(x-bx)>120||Math.abs(y-by)>112)continue;let blocked=false;for(let j=0;j<placed.length;j++){const p=placed[j];if(x<p.x+p.w+2&&x+q.w+2>p.x&&y<p.y+p.h+2&&y+q.h+2>p.y){blocked=true;break;}}if(blocked)continue;placed.push({...q,x,y});break;}}return placed;}
let damageLayout112=[];
// Y131: distinguish zero damage, evasion and positive fractions.
const damageFormat204=new WeakMap(),damageNumber204=new Intl.NumberFormat('en-US');
function hitLabel131(p){if(p.evaded)return '회피';const d=p.displayDamage??p.damage;if(!(d>0))return '방어';if(d<1)return '1 미만';const n=d,q=damageFormat204.get(p);if(q?.n===n)return q.txt;const txt=number239(d);damageFormat204.set(p,{n,txt});return txt;}
// Y215: display-only abbreviated damage and bounded screen coverage; no aggregation.
function shortDamage215(p){return hitLabel131(p);}
function selectDamage215(ranked,w,h,z,camera,mobile){const seen=new Set(),out=[];let hits=0,gold=0;for(const p of ranked){const x=p.x*z+camera.x,y=p.y*z+camera.y;if(x<0||x>w||y<0||y>h)continue;const kill=p.type==='kill',key=(kill?'g:':'h:')+(p.id??`${Math.round(p.x/24)},${Math.round(p.y/24)}`)+':'+(p.gen??'');if(seen.has(key)|| (kill?gold>=(mobile?2:3):hits>=(mobile?5:8)))continue;seen.add(key);if(kill)gold++;else hits++;out.push(p);}return out;}
function budgetDamage215(placed,w,h){let used=0;const out=[],budget=w*h*.085;for(const q of placed){const a=q.w*q.h;if(used+a>budget)continue;used+=a;out.push(q);}return out;}
function drawDamage112(z,w,h){const ranked=particles.filter(p=>(p.type==='hit'||p.type==='kill')&&(!low||effectPriority(p)>0)&&(p.type!=='kill'||p.paid&&!specialGrade119(p))&&s.tick-p.born<=60).sort((a,b)=>Number(!!b.critical)-Number(!!a.critical)||Number(b.type==='kill')-Number(a.type==='kill')||b.born-a.born);const concise=compactDamage215&&s.config.wave>200,mobile=h<420||w<720,candidates=[];for(const p of concise?selectDamage215(ranked,w,h,z,cam,mobile):ranked.slice(0,low?16:48)){const age=Math.max(0,(s.tick-p.born)/100),x=p.x*z+cam.x,y=p.y*z+cam.y;if(x<0||x>w||y<0||y>h)continue;const txt=p.type==='kill'?'+'+compact(p.paid)+'G':concise?shortDamage215(p):hitLabel131(p),crit=p.critical&&p.type==='hit'&&(p.displayDamage??p.damage)>0&&!p.evaded,scale=h<420?.83:1,font=(crit?38:p.type==='kill'?24:26)*(crit?1+.25*Math.max(0,1-age/.18):1)*scale,color=p.type==='kill'?'#ffdc42':p.evaded||!((p.displayDamage??p.damage)>0)?'#bacbd4':p.critical?'#ff4338':['base','manual','extra','burst','helper'].includes(p.kind)?'#fff8e8':VFX[p.kind]||'#ffe8b0',q=textMetric113(txt,font,color,p.critical&&p.type==='hit'&&(p.displayDamage??p.damage)>0&&!p.evaded);candidates.push({...q,x:x+((p.id??0)%5-2)*6,y:y-(p.type==='kill'?45:22+age*55),alpha:1-age/.85,txt});}damageLayout112=layoutDamage112(candidates,w,h,low?10:h<420?20:32);damageLayout112=budgetDamage215(damageLayout112,w,h);perf113.skippedRasters+=candidates.length-damageLayout112.length;ctx.save();for(const q of damageLayout112){ctx.globalAlpha=q.alpha;ctx.drawImage(textRaster113(q).cv,(q.x-cam.x)/z,(q.y-cam.y)/z,q.w/z,q.h/z);}ctx.restore();}

// Y239 display only: decimal groups of four, at most two adjacent groups. No mutation of game values.
const KOREAN_UNITS239=['','만','억','조','경','해','자','양','구','간','정','재','극','항하사','아승기','나유타','불가사의','무량대수'];
function decimal239(value){const m=String(value).replace(/,/g,'').trim().match(/^([+-]?)(\d+)(?:\.(\d+))?(?:e([+-]?\d+))?$/i);if(!m)return null;const sign=m[1]==='-'?'-':'',digits=m[2]+(m[3]||''),point=m[2].length+Number(m[4]||0);if(!Number.isSafeInteger(point)||point>309)return null;const d=(point<=0?'0':digits.slice(0,point).padEnd(point,'0')).replace(/^0+(?=\d)/,'');return {sign:d==='0'?'':sign,digits:d};}
function number239(value){const p=decimal239(value);if(!p)return '—';const {sign,digits:d}=p;if(d.length<=4)return sign+d.replace(/\B(?=(\d{3})+(?!\d))/g,',');const group=Math.floor((d.length-1)/4),n=d.length-group*4,second=Number(d.slice(n,n+4));if(group>=KOREAN_UNITS239.length)return sign+d[0]+(d.slice(1,4).replace(/0+$/,'')?'.'+d.slice(1,4).replace(/0+$/,''):'')+'e+'+(d.length-1);return sign+d.slice(0,n)+KOREAN_UNITS239[group]+(second?' '+second+KOREAN_UNITS239[group-1]:'');}
function fullNumber239(value){const p=decimal239(value);return p?p.sign+p.digits.replace(/\B(?=(\d{3})+(?!\d))/g,','):'—';}
// Normalize display strings originating in old reward/guide messages, not underlying saved values.
function displayText239(value){return String(value).replace(/(^|[^\d.,])(-?\d{1,3}(?:,\d{3})+|-?\d{5,})(?![\d.,])/g,(_,pre,num)=>pre+number239(num));}
function compact(n){return number239(n);}
function syncMarkup(root,html){const tmp=document.createElement('template');tmp.innerHTML=html;const actionKey238=e=>{const k=e.getAttribute('data-act');return e.tagName==='BUTTON'&&e.parentElement?.classList.contains('purchase172')&&k?k.replace(/^(buyQuoted217:\d+|relicBulk117:\d+):\d+$/,'$1:quote') .replace(/^gearUpgrade95:\d+$/,()=>e.parentElement?.previousElementSibling?.classList.contains('purchase172')?'gearUpgrade95:quote':'gearUpgrade95:single'):k;};function patch(a,b){if(a.nodeType!==b.nodeType||a.nodeName!==b.nodeName||(a.nodeType===1&&actionKey238(a)!==actionKey238(b))){a.replaceWith(b.cloneNode(true));return;}if(a.nodeType===3){if(a.nodeValue!==b.nodeValue)a.nodeValue=b.nodeValue;return;}if(a.nodeType!==1)return;for(const attr of [...a.attributes])if(!b.hasAttribute(attr.name)&&!(attr.name==='open'&&a.matches('details.tacticRecords223')))a.removeAttribute(attr.name);for(const attr of b.attributes)if(a.getAttribute(attr.name)!==attr.value)a.setAttribute(attr.name,attr.value);children(a,b);}function children(a,b){const target=[...b.childNodes];for(let i=0;i<target.length;i++){if(a.childNodes[i])patch(a.childNodes[i],target[i]);else a.append(target[i].cloneNode(true));}while(a.childNodes.length>target.length)a.lastChild.remove();}children(root,tmp.content);}
function bossTransition48(){const el=$('bossTransition48'),intro=a.boss?.intro||0;let label='',sub='',kind='';if(intro>0){label=String(Math.ceil(intro/100));sub='보스전 시작까지';kind='count';}else if(a.boss&&a.boss.remaining>(a.boss.dungeon173?G.ECON173.dungeonDuration:G.bossSpec(a,a.boss.wave).seconds*100)-45){label='전투 시작!';kind='start';}else if(!a.boss&&a.result&&a.clock-a.resultAt<150){label=a.result.startsWith('던전 완료')?'던전 완료!':a.result.includes('격파')||a.result.includes('정복')?'보스 격파!':a.result.includes('포기')?'도전 종료':'도전 실패';sub=displayText239(a.result.replace(/\bW(\d+)\b/g,(_,n)=>stage23(+n)));kind=label==='보스 격파!'||label==='던전 완료!'?'win':'end';}flag35(el,'hidden',!kind);if(!kind){el.dataset.kind='';return;}text35(el.querySelector('small'),sub);if(el.dataset.kind!==kind||el.querySelector('b').textContent!==label){el.dataset.kind=kind;text35(el.querySelector('b'),label);if(kind==='count'||kind==='start')playSfx({type:kind==='count'?'count48':'start48'});}}
function updateBossHud(){bossTransition48();const boss=a.boss,m=s.slots[0],el=$('bossHud'),clock=$('bossClock24');el.hidden=clock.hidden=!boss;const pace=$('bossPace225'),phaseEl=$('bossPhase232');pace.hidden=!boss||!!boss.dungeon173;const phase=boss?E.bossPhase232(s):null;phaseEl.hidden=!phase;if(phase){phaseEl.dataset.phase=phase.key;text35(phaseEl,phase.label+' · 받는 피해 '+Math.round(phase.factor*100)+'% · '+(phase.remaining/100).toFixed(1)+'초 → '+phase.next);}if(!boss)return;el.dataset.dungeon221=String(!!boss.dungeon173);if(boss.dungeon173){const q=G.dungeonQuote221(a,boss),pct=Math.max(0,Math.min(100,100*q.ratio/q.goal)),target=100*q.goal;const label=dungeonName173(boss.dungeon173),rec=G.dungeonRecord221(a,boss.dungeon173),compare=rec?.wave===boss.wave&&rec.best>0?' · 최고 기록 '+Math.floor(q.score/rec.best*100)+'%':'';text35($('bossName'),label+' · 누적 피해');$('bossName').title='현재 피해 기준 보상 · 목표 '+target+'%';$('bossAffinity174').hidden=false;text35($('bossAffinity174'),'현재 보상 '+dungeonRewardText221(boss.dungeon173,q)+(q.ratio>=q.goal?' · 상한 목표 달성'+compare:' · 목표 '+target+'%'));$('bossHealth').style.width=pct+'%';text35($('bossNumber'),compact(q.score)+' · '+Math.floor(100*q.ratio)+'%');$('bossTimeFill24').style.width=100*boss.remaining/G.ECON173.dungeonDuration+'%';clock.dataset.urgent=String(boss.remaining<=500);text35($('bossTime'),'남은 '+(boss.remaining/100).toFixed(1)+'초');return;}const z=G.bossSpec(a,boss.wave);const stack=E.shred65(s,m||{});$('bossName').textContent=stage23(boss.wave,true)+' · '+z.name+(stack?' · 파쇄 '+stack+'/5':'');const profile=G.activeAffinity174(a);$('bossName').title=profile?'약점 '+G.ELEMENT174[profile.weak]+' +30% · 저항 '+G.ELEMENT174[profile.resist]+' −15%':'속성 상성 없음';$('bossAffinity174').hidden=!profile;if(profile)$('bossAffinity174').textContent='약점 '+G.ELEMENT174[profile.weak]+' ↑ · 저항 '+G.ELEMENT174[profile.resist]+' ↓';$('bossHealth').style.width=Math.max(0,Math.min(100,100*(m?.hp||0)/(m?.maxHp||1)))+'%';$('bossNumber').textContent=compact(m?.hp||0)+' / '+compact(m?.maxHp||0);$('bossTimeFill24').style.width=Math.max(0,Math.min(100,100*boss.remaining/(z.seconds*100)))+'%';clock.dataset.urgent=String(boss.intro<=0&&boss.remaining<=500);$('bossTime').textContent=boss.intro>0?'전투 준비':'남은 '+(boss.remaining/100).toFixed(1)+'초';const q=meterData118(),required=boss.remaining>0?Math.max(0,m?.hp||0)*100/boss.remaining:0,observed=q.total*100/q.elapsed,valid=boss.intro<=0&&boss.remaining>0&&q.p.combat===s&&q.elapsed>=200&&q.total>0;pace.dataset.ready=String(valid&&observed>=required);const progress228=100*(1-(m?.hp||0)/Math.max(1,m?.maxHp||1)),elapsed228=100*(1-boss.remaining/(z.seconds*100));const delta228=progress228-elapsed228;pace.dataset.trend=delta228>=0?'ahead':'behind';text35(pace,valid?'최근 '+compact(observed)+' / 필요 '+compact(required)+' DPS · '+(delta228>=0?'진척 앞섬 ':'진척 지연 ')+Math.abs(delta228).toFixed(0)+'%p':boss.remaining>0?'필요 '+compact(required)+' DPS · 측정 대기':'시간 종료');pace.title='최근 최대 5초 실피해 DPS / 남은 HP ÷ 남은 시간. 진척은 체력 감소율 − 제한 시간 경과율입니다. 격파 보장 또는 예측 결과가 아닙니다.';}
let audioBus=null,noiseBuffer=null,voiceCount=0;const audioLast={};
function audioReady(){if(!sound)return;try{audio??=new (window.AudioContext||window.webkitAudioContext)();if(!audioBus){audioBus=audio.createGain();audioBus.gain.value=.34;const comp=audio.createDynamicsCompressor();audioBus.connect(comp);comp.connect(audio.destination);noiseBuffer=audio.createBuffer(1,Math.floor(audio.sampleRate*.18),audio.sampleRate);const v=noiseBuffer.getChannelData(0);let n=783;for(let i=0;i<v.length;i++){n=(Math.imul(n,1664525)+1013904223)>>>0;v[i]=(n/4294967296*2-1)*(1-i/v.length);}}audio.resume().catch(()=>{});}catch{}}
// YAR343: deterministic plucked string + soft air, sampled once per audio context.
let bowAudio343=null,bowLast343=-Infinity,bowVoice343=0;
function bowSample343(rate,variant){
 const dur=.145+variant*.012,n=Math.ceil(rate*dur),v=new Float32Array(n);let rng=913+variant*71,lp=0,prev=0;
 for(let i=0;i<n;i++){const t=i/rate;rng=(Math.imul(rng,1664525)+1013904223)>>>0;const noise=rng/4294967296*2-1;lp+=.13*(noise-lp);const air=lp-prev;prev=lp;
 const attack=Math.min(1,t/.009),fade=Math.max(0,1-t/dur),f=285+variant*24;
 const string=(Math.sin(2*Math.PI*(f*t-110*t*t))+.23*Math.sin(2*Math.PI*f*2.03*t))*Math.exp(-t*36)*.26;
 const breath=air*Math.sin(Math.PI*Math.min(1,t/dur))*.95;
 v[i]=(string+breath)*attack*fade;}
 return v;
}
function playBow343(e){
 if(!sound||!audioBus||audio.state!=='running'||e.source==='extra'||e.kind==='extra')return;
 const now=audio.currentTime;
 if(!bowAudio343||bowAudio343.context!==audio){bowAudio343={context:audio,buffers:[0,1,2].map(k=>{const v=bowSample343(audio.sampleRate,k),b=audio.createBuffer(1,v.length,audio.sampleRate);b.getChannelData(0).set(v);return b;})};bowLast343=-Infinity;bowVoice343=0;}
 if(now-bowLast343<(low?.19:.145)||bowVoice343>=2||voiceCount>=(low?4:12))return;
 const k=Math.abs(e.seq||0)%3,b=audio.createBufferSource(),g=audio.createGain(),owner=bowAudio343;b.buffer=owner.buffers[k];
 g.gain.value=plainArrow343(e.kind)? .45:.56;b.connect(g);g.connect(audioBus);bowLast343=now;bowVoice343++;voiceCount++;
 b.onended=()=>{if(bowAudio343===owner)bowVoice343=Math.max(0,bowVoice343-1);voiceCount=Math.max(0,voiceCount-1);b.disconnect();g.disconnect();};b.start(now);
}
function playSfx(e){if(e.type==='shot'){playBow343(e);return;}if(silentReward119(e))return;if(!sound||!audioBus||audio.state!=='running'||voiceCount>=(['shot','kill'].includes(e.type)?(low?3:12):(low?4:16)))return;if(e.evaded||e.type==='hit'&&e.damage===0)return;const key=e.critical?'critical':e.type==='hit'?e.kind||'hit':e.type,now=audio.currentTime;if(now-(audioLast[key]??-99)<(e.type==='shot'?.075:.095))return;audioLast[key]=now;const def={art346_storm:[380,92,.25,'triangle'],art346_rain:[1200,270,.24,'sine'],art346_vortex:[185,54,.32,'triangle'],art346_chain:[740,110,.20,'triangle'],art346_bind:[920,410,.28,'sine'],art346_awaken:[420,1120,.30,'sine'],skill345_focus:[520,880,.24,'sine'],skill345_rain:[850,360,.19,'triangle'],skill345_bolt:[210,74,.28,'triangle'],sp97_earth:[106,43,.24,'triangle'],sp97_ice:[1550,510,.17,'sine'],sp97_poison:[350,140,.15,'triangle'],sp97_wind:[740,230,.11,'sine'],sp97_holy:[880,1320,.22,'sine'],sp97_dark:[195,55,.23,'triangle'],castFire105:[260,490,.11,'triangle'],castMeteor105:[155,70,.19,'triangle'],castShock105:[430,120,.075,'triangle'],shot:[480,155,.075,'triangle'],hit:[165,76,.085,'triangle'],kill:[590,885,.15,'sine'],explosion:[92,39,.22,'triangle'],ice:[1220,380,.17,'sine'],chain:[790,95,.13,'sawtooth'],bolt:[510,45,.19,'sawtooth'],burn:[260,80,.11,'triangle'],ember:[290,85,.13,'triangle'],rain:[970,210,.09,'sine'],victory:[523,1047,.4,'sine'],boss:[135,65,.3,'triangle'],count48:[440,350,.13,'sine'],start48:[660,1047,.25,'triangle']};const spec=e.critical?[420,95,.095,'triangle']:def[e.type==='hit'?e.kind:'']||def[e.type]||def.hit;let [f1,f2,d,w]=spec;const o=audio.createOscillator(),g=audio.createGain();o.type=w;o.frequency.setValueAtTime(f1,now);o.frequency.exponentialRampToValueAtTime(f2,now+d*.9);g.gain.setValueAtTime(.001,now);g.gain.linearRampToValueAtTime(.10,now+.008);g.gain.exponentialRampToValueAtTime(.001,now+d);o.connect(g);g.connect(audioBus);voiceCount++;o.onended=()=>{voiceCount--;o.disconnect();g.disconnect();};o.start(now);o.stop(now+d+.015);if(noiseBuffer&&(e.type==='shot'||e.type==='hit')&&voiceCount<(e.type==='shot'?(low?3:12):(low?4:16))){const b=audio.createBufferSource(),f=audio.createBiquadFilter(),v=audio.createGain(),shot=e.type==='shot',dur=shot?.065:e.critical?.13:.09;b.buffer=noiseBuffer;f.type=shot?'bandpass':'lowpass';f.frequency.value=shot?1450:e.critical?1850:800;f.Q.value=shot?.9:.65;v.gain.setValueAtTime(shot?.22:e.critical?.32:.25,now);v.gain.exponentialRampToValueAtTime(.001,now+dur);b.connect(f);f.connect(v);v.connect(audioBus);voiceCount++;b.onended=()=>{voiceCount--;b.disconnect();f.disconnect();v.disconnect();};b.start(now);b.stop(now+dur);fxStats83.audio++;}if((e.type==='explosion'||e.type==='chain'||e.type==='hit'&&['chain','bolt'].includes(e.kind))&&noiseBuffer&&!low&&voiceCount<16){const b=audio.createBufferSource(),f=audio.createBiquadFilter(),v=audio.createGain();b.buffer=noiseBuffer;f.type='lowpass';f.frequency.value=e.kind==='chain'?1500:650;v.gain.setValueAtTime(.12,now);v.gain.exponentialRampToValueAtTime(.001,now+.15);b.connect(f);f.connect(v);v.connect(audioBus);voiceCount++;b.onended=()=>{voiceCount--;b.disconnect();f.disconnect();v.disconnect()};b.start();}}

// Yar21: body-linked visual arrows and death ghosts, never delay respawn or rewards.
function embeddedAlpha245(ar){return Math.max(0,Math.min(1,(95-(s.tick-(ar.born??s.tick-100)))/30));}
function drawEmbedded21(arrows,x,y,z){for(const ar of arrows){const alpha=embeddedAlpha245(ar);if(!alpha)continue;ctx.save();ctx.globalAlpha*=alpha;ctx.translate(x+ar.x,y+ar.y);ctx.rotate(ar.angle);const len=Math.max(22,21/z);ctx.strokeStyle='#30271b';ctx.lineWidth=3.5/z;ctx.beginPath();ctx.moveTo(-len,0);ctx.lineTo(0,0);ctx.stroke();ctx.strokeStyle=VFX[ar.kind]||'#d9ba82';ctx.lineWidth=2/z;ctx.stroke();ctx.fillStyle='#e9d9ae';ctx.beginPath();ctx.moveTo(-len,0);ctx.lineTo(-len-4/z,-4/z);ctx.lineTo(-len+7/z,0);ctx.lineTo(-len-4/z,4/z);ctx.closePath();ctx.fill();ctx.restore();}}
function deathSelection224(list,cap){return [...list].sort((a,b)=>Number(!!(b.visualBoss||b.bonus||b.grade91))-Number(!!(a.visualBoss||a.bonus||a.grade91))||b.death-a.death||a.id-b.id).slice(0,cap).sort((a,b)=>a.y-b.y||a.id-b.id);}
const spiritTint224={fire:'#ffb05a',shock:'#f5df7e',ice:'#9bdcff',poison:'#a7de73',dark:'#ca9bf6',wind:'#8ee2cb',earth:'#e6bf80',holy:'#fff0a6',time:'#9ac8ff',guard:'#b0d6ef'};
function spiritCue224(key,q,o,z){if(!fx||low||!q||q.epoch!==s.epoch||!Number.isFinite(q.impact85)||!o)return;const age=s.tick-q.impact85;if(age<0||age>=18)return;const f=age/18,r=o.d*(.36+.30*f);ctx.save();ctx.strokeStyle=spiritTint224[key]||'#fff0aa';ctx.globalAlpha=(1-f)*.8;ctx.lineWidth=1.8/z;ctx.beginPath();ctx.ellipse(o.x,o.y+o.d*.27,r,r*.30,0,0,Math.PI*2);ctx.stroke();ctx.restore();}
function drawDeath21(m,t,z){const progress=Math.max(0,Math.min(1,(s.tick-m.death)/50));if(drawFrost54(m,t,m.x,m.y,!!m.visualBoss,progress))return;if(!m.bonus&&rigData29[E.WORLD[m.wave-1]?.key]&&drawRig29(m,t,m.x,m.y,!!m.visualBoss,progress)){if(!low&&m.arrows?.length&&progress<.88){const dir=monsterFacing24(m,!!m.visualBoss),d=rigData29[E.WORLD[m.wave-1]?.key],f=rigFrame29(m,t,!!m.visualBoss,progress),sc=2*visualRadius26(m,!!m.visualBoss)/(d.unit||130);ctx.save();ctx.globalAlpha*=Math.min(1,(1-progress)*3.1);if(!drawDeathArrows38(m,d,f,m.x,m.y,z,sc,dir)){const p=progress*progress*(3-2*progress);ctx.translate(m.x,m.y+m.radius*.45);ctx.rotate(-dir*p*1.25);ctx.scale(1,1-p*.28);drawEmbedded21(m.arrows,0,-m.radius*.45,z);}ctx.restore();}return;}const age=Math.max(0,(s.tick-m.death)/50),p=Math.min(1,age),slime=E.WORLD[m.wave-1]?.key==='slime'||E.WORLD[m.wave-1]?.key==='pudding';ctx.save();ctx.translate(m.x,m.y+m.radius*.7);ctx.globalAlpha=1-p*p;ctx.rotate(slime?0:Math.min(1,p*2)*.95);ctx.scale(1+(slime?.22*p:0),Math.max(.08,1-p*(slime?.88:.5)));ctx.translate(-m.x,-m.y-m.radius*.7);sprite(m,t,m.x,m.y);drawEmbedded21(m.arrows,m.x,m.y,z);ctx.restore();}

const fxImages27={};
fxImages27.fire=new Image();fxImages27.fire.src="./assets/vfx/legacy-fire-93c9c1300d.webp";
fxImages27.bolt=new Image();fxImages27.bolt.src="./assets/vfx/legacy-bolt-f374034876.webp";
fxImages27.ice=new Image();fxImages27.ice.src="./assets/vfx/legacy-ice-84eb9de35d.webp";
fxImages27.impact=new Image();fxImages27.impact.src="./assets/vfx/legacy-impact-66a1171646.webp";


let renderW27=1,renderH27=1;
const gpuStats27={frames:0,drawCalls:0,instances:0,uploads:0,fallbacks:0,status:'Canvas 2D'};
let gpu27=null,gpuFailed27=false;
const SPRITE27=2048;
function createGPU27(){
 const cv=document.createElement('canvas'),gl=cv.getContext('webgl2',{alpha:true,premultipliedAlpha:true,antialias:false,depth:false,stencil:false,preserveDrawingBuffer:true});
 if(!gl||gl.getParameter(gl.MAX_TEXTURE_SIZE)<SPRITE27)throw Error('WebGL2 unavailable');
 const shader=(type,src)=>{const a=gl.createShader(type);gl.shaderSource(a,src);gl.compileShader(a);if(!gl.getShaderParameter(a,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(a));return a;};
 const vs=shader(gl.VERTEX_SHADER,`#version 300 es
 layout(location=0) in vec2 corner; layout(location=1) in vec2 pos; layout(location=2) in vec4 rect; layout(location=3) in vec2 cs; layout(location=4) in vec4 uv; layout(location=5) in float opacity;
 uniform vec2 screen; out vec2 tex; out float a;
 void main(){vec2 p=rect.xy+corner*rect.zw;vec2 q=pos+vec2(p.x*cs.x-p.y*cs.y,p.x*cs.y+p.y*cs.x);gl_Position=vec4(q.x/screen.x*2.-1.,1.-q.y/screen.y*2.,0.,1.);tex=mix(uv.xy,uv.zw,corner);a=opacity;}`);
 const fs=shader(gl.FRAGMENT_SHADER,`#version 300 es
 precision mediump float; in vec2 tex; in float a; uniform sampler2D atlas; out vec4 color; void main(){color=texture(atlas,tex)*a;}`);
 const program=gl.createProgram();gl.attachShader(program,vs);gl.attachShader(program,fs);gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));gl.deleteShader(vs);gl.deleteShader(fs);gl.useProgram(program);
 const vao=gl.createVertexArray();gl.bindVertexArray(vao);const corners=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,corners);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([0,0,1,0,0,1,0,1,1,0,1,1]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
 const data=new Float32Array(8192*13),buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,data.byteLength,gl.DYNAMIC_DRAW);for(const [i,n,off] of [[1,2,0],[2,4,2],[3,2,6],[4,4,8],[5,1,12]]){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,52,off*4);gl.vertexAttribDivisor(i,1);}
 const texture=gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,texture);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,SPRITE27,SPRITE27,0,gl.RGBA,gl.UNSIGNED_BYTE,null);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.uniform1i(gl.getUniformLocation(program,'atlas'),0);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
 const g={cv,gl,program,vao,buffer,data,texture,screen:gl.getUniformLocation(program,'screen'),slots:new WeakMap(),x:2,y:2,row:0,n:0,reset:false};
 cv.addEventListener('webglcontextlost',e=>{e.preventDefault();gpuFailed27=true;gpu27=null;gpuStats27.status='Canvas fallback · context lost';});return g;
}
function gpuSlot27(g,im){let q=g.slots.get(im);if(q)return q;const w=im.width,h=im.height;if(!w||!h||w+4>SPRITE27||h+4>SPRITE27)throw Error('invalid texture');if(g.x+w+2>SPRITE27){g.x=2;g.y+=g.row+4;g.row=0;}if(g.y+h+2>SPRITE27){g.reset=true;throw Error('atlas full');}const {gl}=g;gl.bindTexture(gl.TEXTURE_2D,g.texture);gl.texSubImage2D(gl.TEXTURE_2D,0,g.x,g.y,gl.RGBA,gl.UNSIGNED_BYTE,im);q=[(g.x+.5)/SPRITE27,(g.y+.5)/SPRITE27,(g.x+w-.5)/SPRITE27,(g.y+h-.5)/SPRITE27];g.slots.set(im,q);g.x+=w+4;g.row=Math.max(g.row,h);gpuStats27.uploads++;return q;}
function gpuSprite27(g,im,x,y,ox,oy,w,h,angle,opacity){if(g.n>=8192)throw Error('batch full');const uv=gpuSlot27(g,im),j=g.n++*13,d=g.data;d[j]=x;d[j+1]=y;d[j+2]=ox;d[j+3]=oy;d[j+4]=w;d[j+5]=h;d[j+6]=Math.cos(angle);d[j+7]=Math.sin(angle);d[j+8]=uv[0];d[j+9]=uv[1];d[j+10]=uv[2];d[j+11]=uv[3];d[j+12]=opacity;}
function fxDraws27(z){const out=[],unit=fxUnit169(z);if(!fx)return out;const limit=low?4:s.config.wave>200&&s.config.cap>=30?16:32;for(let i=particles.length-1;i>=0&&out.length<limit;i--){const p=particles[i],age=Math.max(0,(s.tick-p.born)/100);let name=null,life=.25,r=28*unit,shift=.14;
 if(p.type==='explosion'){name='fire';life=.38;r=Math.max(30*unit,Math.min(75*unit,p.radius||0));shift=.16;}
 else if(p.type==='ice'){name='ice';life=.42;r=Math.max(27*unit,Math.min(72*unit,p.radius||0));shift=.16;}
 else if(p.type==='ember'){name='fire';life=.30;r=32*unit;shift=.14;}
 else if(p.type==='chain'){name='bolt';life=.29;r=39*unit;shift=.20;}
 else if(p.type==='hit'&&!p.evaded&&p.damage>0){if(p.kind==='bolt'){name='bolt';life=.32;r=48*unit;shift=.23;}else if(p.kind==='ember'||p.kind==='burn'){name='fire';life=.25;r=23*unit;}else if(p.critical){name='impact';life=.21;r=29*unit;}}
 if(!name||age>=life||p.owned105||fx90Kind(p)&&fx90Ready(fx90Kind(p))||p.kind==='spiritShock'||p.kind==='spiritFire')continue;const im=fxImages27[name];if(!im.complete||!im.naturalWidth)continue;const x=p.x*z+cam.x,y=p.y*z+cam.y,rr=r*z*(.62+.38*Math.min(1,age/.12));if(x<-rr||x>renderW27+rr||y<-rr||y>renderH27+rr)continue;const opacity=Math.min(1,.35+age/.035)*Math.pow(1-age/life,.9)*(.86);out.push({im,x,y,rr,shift,opacity,p});}return out.reverse();}
let texturedFX27=new Set();
let exitArrows321=[];
function keepExit321(e){exitArrows321.push({...e,straight321:true,px:e.x,py:e.y,born:e.tick,exitX:e.x,exitY:e.y});if(exitArrows321.length>(low?12:64))exitArrows321.shift();}
function visibleArrows321(alpha,z,w,h){if(low&&exitArrows321.length>12)exitArrows321.splice(0,exitArrows321.length-12);let n=0;for(const p of exitArrows321){const dt=Math.max(0,(s.tick-p.born-1)*.01);p.px=p.exitX+p.vx*dt;p.py=p.exitY+p.vy*dt;const next=Math.max(0,(s.tick-p.born)*.01);p.x=p.exitX+p.vx*next;p.y=p.exitY+p.vy*next;const x=p.x*z+cam.x,y=p.y*z+cam.y;if(dt>2.5||x>w+150&&p.vx>=0||x< -150&&p.vx<=0||y>h+150&&p.vy>=0||y< -150&&p.vy<=0)continue;exitArrows321[n++]=p;}exitArrows321.length=n;return n?s.arrows.concat(exitArrows321):s.arrows;}
// YAR343: wind follows the release axis; no filled flash, no fire, no attack-state writes.
function plainArrow343(kind){return ['base','manual','extra','helper','burst','rapid'].includes(kind);}
function drawReleaseWind343(p,z,age){
 if(!fx||age<0||age>=.10)return;
 const raw=shotPitch31(p.angle||0,p.seq||0,p.range||320,p.pierce),off=releaseOffset32(p.source==='helper'||p.kind==='helper',z,raw,p),ang=off.angle??raw,u=age/.10;
 ctx.save();ctx.translate(p.x+off.dx,p.y+off.dy);ctx.rotate(ang);ctx.strokeStyle='#edfaff';ctx.lineCap='round';ctx.lineWidth=1.25/z;ctx.globalAlpha=.64*(1-u);
 for(const side of [-1,1]){ctx.beginPath();ctx.moveTo((4+u*24)/z,side*(4+u*4)/z);ctx.lineTo((19+u*37)/z,side*(3+u*4)/z);ctx.stroke();}
 ctx.restore();
}
function drawArrowWind343(p,z,q){
 if(!fx||!q.visible||!plainArrow343(p.specialKind||p.kind))return;
 const age=Math.max(0,(s.tick-p.born)/100),u=Math.min(1,age/.10),L=Math.max(46,window.YAR331?.active()&&mainLaunch315(p)?window.YAR331.span344(z,p):archerScale31(false,z)*z*166);
 ctx.save();ctx.translate(q.x,q.y);ctx.rotate(q.angle);ctx.lineCap='round';ctx.strokeStyle='#e4f8ff';ctx.lineWidth=1.2/z;ctx.globalAlpha=(low?.28:.48)*(1-.35*u);
 for(const side of [-1,1]){ctx.beginPath();ctx.moveTo(-L*.58/z,side*5/z);ctx.lineTo(-L*1.42/z,side*7/z);ctx.stroke();}
 ctx.restore();
}
function drawSpriteLayer27(alpha,z,w,h){renderW27=w;renderH27=h;const arrows321=visibleArrows321(alpha,z,w,h);window.SingungStudio?.drawArrowTrails283?.(arrows321,alpha,z,w,h);if(fx){for(const p of visualArrows28(arrows321).slice(-(low?12:36))){if(!plainArrow343(p.specialKind||p.kind))continue;const q=flightShape31(p,alpha,z),x=q.x*z+cam.x,y=q.y*z+cam.y;if(x>=-150&&x<=w+150&&y>=-150&&y<=h+150)drawArrowWind343(p,z,q);}}const effects=fxDraws27(z);texturedFX27.clear();for(const f of effects)texturedFX27.add(f.p);if(gpuEnabled27&&!gpuFailed27&&!low){try{const g=gpu27??(gpu27=createGPU27()),gl=g.gl;if(gl.isContextLost())throw Error('context lost');if(g.reset){gl.bindTexture(gl.TEXTURE_2D,g.texture);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,SPRITE27,SPRITE27,0,gl.RGBA,gl.UNSIGNED_BYTE,null);g.slots=new WeakMap();g.x=g.y=2;g.row=0;g.reset=false;}if(g.cv.width!==canvas.width||g.cv.height!==canvas.height){g.cv.width=canvas.width;g.cv.height=canvas.height;}g.n=0;gl.viewport(0,0,g.cv.width,g.cv.height);gl.useProgram(g.program);gl.bindVertexArray(g.vao);gl.uniform2f(g.screen,w,h);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);
 for(const p of arrows321){const q=flightShape31(p,alpha,z),x=q.x*z+cam.x,y=q.y*z+cam.y;if(!q.visible||x<-150||x>w+150||y<-150||y>h+150)continue;const t=arrowTexture27(p,z);const k=t.scale343||1;gpuSprite27(g,t.cv,x,y,-(t.W-8)*k,-t.H/2*k,t.W*k,t.H*k,q.angle,1);}
 for(const f of effects)gpuSprite27(g,f.im,f.x,f.y,-f.rr,-f.rr*(1+f.shift),f.rr*2,f.rr*2,0,f.opacity);
 if(g.n){gl.bindBuffer(gl.ARRAY_BUFFER,g.buffer);gl.bufferSubData(gl.ARRAY_BUFFER,0,g.data.subarray(0,g.n*13));gl.drawArraysInstanced(gl.TRIANGLES,0,6,g.n);gpuStats27.drawCalls++;gpuStats27.instances+=g.n;ctx.save();ctx.setTransform(canvas.width/w,0,0,canvas.height/h,0,0);ctx.drawImage(g.cv,0,0,w,h);ctx.restore();}gpuStats27.frames++;gpuStats27.status='WebGL2 instanced · hybrid';return;
 }catch(e){gpuStats27.fallbacks++;gpuStats27.status='Canvas fallback · '+e.message;if(!gpu27?.reset){gpuFailed27=true;}}}
 for(const p of visualArrows28(arrows321))drawProjectile(p,alpha,z);for(const f of effects){ctx.save();ctx.globalAlpha=f.opacity;ctx.drawImage(f.im,(f.x-cam.x-f.rr)/z,(f.y-cam.y-f.rr*(1+f.shift))/z,f.rr*2/z,f.rr*2/z);ctx.restore();}if(!gpuEnabled27||low)gpuStats27.status='Canvas 2D';}

// Only presentation is sampled. All physical projectiles continue to advance and collide.
function visualArrows28(arrows){if(!low||arrows.length<=24)return arrows;const out=[];for(let i=arrows.length-1;i>=0&&out.length<12;i--){const p=arrows[i];if(p.specialKind||p.kind==='helper'||p.kind==='bolt')out.push(p);}const seen=new Set(out.map(p=>p.seq)),roots=new Set();for(let i=arrows.length-1;i>=0&&out.length<24;i--){const p=arrows[i];if(seen.has(p.seq)||roots.has(p.rootId??p.seq))continue;roots.add(p.rootId??p.seq);out.push(p);}return out;}

// v0.29.0: pre-baked raster bone skinning; 20 poses per creature, one drawImage per pose.
const fallbackRig29={desert_goblin:'goblin',ancient_treant:'treant',crystal_golem:'treant',dune_ogre:'gnoll',dark_guard:'kobold',sand_mage:'goblin',dune_wyvern:'bee',horn_lord:'redhorn'};
function rigFrame29(m,t,isBoss,death=null){if(death!==null)return 13+Math.min(6,Math.floor(death*7));const h=hitFlash.get(m.id),age=h?.gen===m.gen?s.tick-h.tick:999;if(age>=0&&age<12&&fx)return 10+Math.min(2,Math.floor(age/4));const moving=!isBoss&&m.slowUntil<=s.tick&&Math.hypot(m.vx||0,m.vy||0)>.01;const phase=t*(moving?10:4)+m.id*1.71;let f=Math.floor(phase);if(low)f=Math.floor(f/2)*2;return moving?4+(f%6+6)%6:(f%4+4)%4;}
let flashRigTarget103=null;
function drawRig29(m,t,x,y,isBoss,death=null){const k=E.WORLD[m.wave-1]?.key,d=rigData29[k],im=loadImage102(rigImages29[k]);if(!d||!im?.naturalWidth)return false;const r=visualRadius26(m,isBoss),scale=2*r/(d.unit||130),cell=d.cell,srcCell=cell*(d.rasterScale104||1),f=rigFrame29(m,t,isBoss,death);ctx.save();ctx.translate(x,y+m.radius);if(death!==null)ctx.globalAlpha*=Math.min(1,(1-death)*3.1);ctx.fillStyle=flashFrost203===m&&death===null?'#324c4a55':'#132a2855';ctx.beginPath();ctx.ellipse(0,-r*.02,r*.70,r*.13,0,0,Math.PI*2);ctx.fill();ctx.scale(monsterFacing24(m,isBoss),1);const flash=flashRigTarget103===m&&death===null;if(flash){const v=flashRig103(im,k,srcCell,d.cols,f);ctx.drawImage(v,-d.anchor[0]*scale,-d.anchor[1]*scale,cell*scale,cell*scale);}else ctx.drawImage(m.wave>200?coldSource53(im):im,(f%d.cols)*srcCell,Math.floor(f/d.cols)*srcCell,srcCell,srcCell,-d.anchor[0]*scale,-d.anchor[1]*scale,cell*scale,cell*scale);ctx.restore();return true;}
let bossDeath29=null;
function drawBossDeath29(now,w,h){if(!bossDeath29)return;const q=bossDeath29,p=(now-q.at)/650;if(p>=1||s.config.boss){bossDeath29=null;return;}if(q.body.wave>200&&frostImage54(q.body)?.naturalWidth){const im=frostImage54(q.body),r=Math.min(h*.19,w*.15),scale=2*r/Math.max(im.naturalWidth,im.naturalHeight);ctx.save();ctx.globalAlpha=Math.min(1,(1-p)*4);ctx.translate(w*.74,h*.61);ctx.rotate(p*.5);ctx.scale(1,1-p*.65);ctx.drawImage(im,-im.naturalWidth*scale/2,-im.naturalHeight*scale,im.naturalWidth*scale,im.naturalHeight*scale);ctx.restore();return;}const k=E.WORLD[q.body.wave-1]?.key,d=rigData29[k],im=rigImages29[k];if(!d||!im?.naturalWidth){bossDeath29=null;return;}const cell=d.cell,srcCell=cell*(d.rasterScale104||1),f=13+Math.min(6,Math.floor(p*7)),r=Math.min(h*.19,w*.15),sc=2*r/(d.unit||130);ctx.save();const fade=Math.min(1,(1-p)*4);ctx.globalAlpha=fade;ctx.drawImage(landscape(w,h),0,0,w,h);ctx.save();ctx.translate(cam.x,cam.y);ctx.scale(cam.z,cam.z);visualArcher(s.tick/100);ctx.restore();ctx.translate(w*.74,h*.61);ctx.globalAlpha=fade;ctx.drawImage(q.body.wave>200?coldSource53(im):im,(f%d.cols)*srcCell,Math.floor(f/d.cols)*srcCell,srcCell,srcCell,-d.anchor[0]*sc,-d.anchor[1]*sc,cell*sc,cell*sc);if(!low&&q.sourceScale&&q.body.arrows?.length&&d.deathTransforms38){const ratio=sc/q.sourceScale,m=q.body;ctx.save();ctx.scale(ratio,ratio);drawDeathArrows38(m,d,f,0,-m.radius,ratio,q.sourceScale,1);ctx.restore();}ctx.restore();}

// Yar42: actual per-frame painted bounds for HUD placement; never modify simulation or projectile positions.
const artBounds42={"crystal_golem":[[24,29,233,224],[26,28,231,224],[27,29,230,224],[25,29,232,224],[24,29,233,224],[17,28,240,223],[17,28,240,223],[24,29,233,224],[32,27,225,224],[32,27,225,224],[37,30,228,224],[47,32,224,224],[30,29,231,224],[24,29,233,224],[24,32,234,224],[24,37,237,224],[25,47,240,224],[26,62,243,224],[26,75,246,224],[26,81,247,224]],"ancient_treant":[[31,18,144,144],[32,17,144,144],[31,18,144,144],[29,16,144,143],[31,18,144,144],[29,15,144,143],[29,15,144,143],[31,18,144,144],[28,15,145,149],[28,15,145,149],[23,23,144,148],[26,20,144,146],[29,19,144,145],[31,18,145,144],[31,17,145,144],[28,12,146,145],[23,5,155,145],[20,1,164,145],[26,8,163,143],[32,17,159,141]],"desert_goblin":[[23,25,153,144],[23,24,155,144],[23,25,153,144],[22,23,152,143],[23,25,153,144],[24,23,156,143],[24,23,156,143],[23,25,153,144],[22,21,151,147],[22,21,151,147],[20,28,152,144],[21,27,152,144],[22,25,151,144],[23,25,153,144],[25,7,161,135],[40,0,168,122],[42,0,164,123],[42,0,152,136],[39,13,146,143],[38,12,146,138]],"dune_ogre":[[118,53,395,448],[118,53,392,448],[118,53,390,448],[118,54,393,448],[118,53,395,448],[121,59,390,448],[121,59,390,448],[118,53,395,448],[94,57,422,448],[94,57,422,448],[123,53,400,447],[128,57,416,448],[121,52,396,448],[118,53,395,448],[119,52,398,448],[120,67,425,447],[97,105,452,448],[95,100,491,448],[105,112,500,447],[111,122,500,447]],"dark_guard":[[74,22,182,224],[74,22,182,224],[74,22,182,224],[74,22,182,224],[74,22,182,224],[75,22,183,224],[75,22,183,224],[74,22,182,224],[73,27,185,224],[73,27,185,224],[80,24,188,224],[86,26,195,224],[78,23,186,224],[74,22,182,224],[77,22,185,224],[78,27,193,224],[69,42,210,224],[62,64,228,224],[61,85,236,224],[61,95,239,224]],"sand_mage":[[31,18,144,144],[31,18,146,144],[31,18,144,144],[31,15,142,143],[31,18,144,144],[27,18,150,143],[27,18,150,143],[31,18,144,144],[31,13,138,149],[31,13,138,149],[32,18,140,148],[31,17,137,146],[31,17,141,145],[31,18,144,144],[32,18,144,145],[35,20,142,146],[41,23,139,147],[41,28,140,147],[43,32,139,146],[44,33,138,145]],"dune_wyvern":[[23,48,153,144],[23,47,154,144],[23,48,153,144],[22,46,153,143],[23,48,153,144],[24,46,153,144],[24,46,153,144],[23,48,153,144],[21,45,153,146],[21,45,153,146],[20,51,151,146],[21,50,152,145],[22,48,153,145],[23,48,153,144],[23,50,153,145],[22,54,152,145],[24,57,150,144],[26,59,148,142],[28,61,146,140],[29,61,146,139]],"horn_lord":[[23,45,153,144],[23,43,154,144],[23,45,153,144],[22,43,153,143],[23,45,153,144],[24,41,154,144],[24,41,154,144],[23,45,153,144],[22,41,152,147],[22,41,152,147],[22,47,151,148],[22,46,152,146],[22,45,153,145],[23,45,153,144],[23,45,153,144],[23,45,153,144],[24,45,154,145],[26,47,153,144],[29,49,150,140],[32,48,147,137]],"mandrake":[[44,28,211,222],[45,23,211,220],[44,28,211,222],[43,29,211,221],[44,28,211,222],[44,23,212,217],[44,23,212,217],[44,28,211,222],[42,23,213,218],[43,25,211,220],[39,34,216,213],[40,29,216,218],[40,28,216,222],[37,16,216,201],[31,29,218,184],[34,35,213,185],[24,85,232,222],[24,85,232,222],[24,85,232,222],[24,85,232,222]]};
const bars42=[],bodies42=[],shownBars42=[];
// Yar43: reuse cell buckets; store the owner directly, not a wrapper per cell.
const bodyGrid42=new Map(),barGrid42=new Map(),gridPool43=[];
function resetGrid43(grid){for(const cell of grid.values()){cell.length=0;gridPool43.push(cell);}grid.clear();}
function addRect42(grid,r,step,owner){const item=grid===bodyGrid42?owner:r;for(let i=Math.floor(r.l/step),ie=Math.floor(r.r/step);i<=ie;i++)for(let j=Math.floor(r.t/step),je=Math.floor(r.b/step);j<=je;j++){const k=i*8192+j;let cell=grid.get(k);if(!cell){cell=gridPool43.pop()||[];grid.set(k,cell);}cell.push(item);}}
function blockedRect42(grid,r,step,owner){const body=grid===bodyGrid42;for(let i=Math.floor(r.l/step),ie=Math.floor(r.r/step);i<=ie;i++)for(let j=Math.floor(r.t/step),je=Math.floor(r.b/step);j<=je;j++){const cell=grid.get(i*8192+j);if(cell)for(let k=0;k<cell.length;k++){const o=cell[k];if(body?(o!==owner&&overlap42(r,o.body)):overlap42(r,o))return true;}}return false;}
const barShifts43=[0,-7,-14,7,14,-21,21],normalShift43=[0];
const crowdStats42={alive:0,shown:0,hidden:0,damaged:0,damagedShown:0,lockedShown:0,bodyOverlap:0};
function bodyBounds42(m,t,x,y,r,z){
 if(treasure104(m)){const im=treasureImage104(m),f=im?.naturalWidth?2*r/Math.max(im.naturalWidth,im.naturalHeight):0,ww=f?im.naturalWidth*f:2*r,hh=f?im.naturalHeight*f:2*r;return {l:x-ww/2,r:x+ww/2,t:y+m.radius-hh-r*.09,b:y+m.radius};}
 if(frostImage54(m)?.naturalWidth){const {ww,hh}=frostSize54(m,r);return {l:x-ww*.53,r:x+ww*.53,t:y+m.radius-hh-r*.1,b:y+m.radius};}
 const k=E.WORLD[m.wave-1]?.key,d=!m.bonus&&rigData29[k],b=d&&artBounds42[k]?.[rigFrame29(m,t,!!s.config.boss)];
 if(b&&rigImages29[k]?.naturalWidth){const f=2*r/(d.unit||130),dir=monsterFacing24(m,!!s.config.boss),a=(b[0]-d.anchor[0])*f*dir,c=(b[2]-d.anchor[0])*f*dir;return {l:x+Math.min(a,c),r:x+Math.max(a,c),t:y+m.radius+(b[1]-d.anchor[1])*f,b:y+m.radius+(b[3]-d.anchor[1])*f};}
 const im=extendedImgs[m.bonus==='material'?'goblin':m.bonus==='gold'?'':(fallbackRig29[k]||k)],f=im?.naturalWidth?Math.min(2*r/im.naturalWidth,2*r/im.naturalHeight):0,ww=f?im.naturalWidth*f:2*r,hh=f?im.naturalHeight*f:2*r;return {l:x-ww/2,r:x+ww/2,t:y+m.radius-hh,b:y+m.radius};
}
function beginBars42(){bars42.length=bodies42.length=shownBars42.length=0;for(const k in crowdStats42)crowdStats42[k]=0;}
function queueBar42(m,t,x,y,vr,c,locked){const body=bodyBounds42(m,t,x,y,vr,c.z),ratio=Math.max(0,Math.min(1,m.hp/Math.max(1,m.maxHp))),width=Math.min(64/c.z,Math.max(22/c.z,(body.r-body.l)*.78));const q={m,x,y,body,ratio,locked,priority:locked?4:m.bonus?3:crowdActive216()&&m.grade91?2.5:ratio<.999999?2:0,width};bodies42.push(q);bars42.push(q);}
function overlap42(a,b){return a.l<b.r&&a.r>b.l&&a.t<b.b&&a.b>b.t;}
function monsterLabel88(m){if(m.grade91==='goblin')return 'Lv.'+m.wave+' 보물 고블린';if(m.grade91)return 'Lv.'+m.wave+' '+({unique:'유니크',elite:'엘리트',legend:'전설'}[m.grade91]||'')+' '+(E.WORLD[m.wave-1]?.name||'몬스터');return m.bonus?(m.bonus==='gold'?'황금 슬라임':'보물 고블린')+' · Lv.'+m.wave:s.config.practice?'Lv.1 연습 표적':'Lv.'+m.wave+' '+(E.WORLD[m.wave-1]?.name||'몬스터');}
const labelCache102=new Map();let labelBytes218=0;
function mobLabelRaster102(label,font,color){const key=font+'|'+color+'|'+label;let q=labelCache102.get(key);if(q){labelCache102.delete(key);labelCache102.set(key,q);return q;}const cv=document.createElement('canvas'),c=cv.getContext('2d');c.font=`700 ${font}px system-ui`;const width=Math.min(140,c.measureText(label).width+6),height=font+8;cv.width=Math.ceil(width*2);cv.height=height*2;c.scale(2,2);c.font=`700 ${font}px system-ui`;c.textAlign='center';c.textBaseline='bottom';c.lineJoin='round';c.lineWidth=2.8;c.strokeStyle='#102018';c.fillStyle=color;c.strokeText(label,width/2,height-3,width);c.fillText(label,width/2,height-3,width);q={cv,width,height,bytes:cv.width*cv.height*4};while(labelCache102.size&&(labelCache102.size>=256||labelBytes218+q.bytes>6*1024*1024)){const k=labelCache102.keys().next().value;labelBytes218-=labelCache102.get(k).bytes;labelCache102.delete(k);}if(q.bytes<=6*1024*1024){labelCache102.set(key,q);labelBytes218+=q.bytes;}return q;}
function drawBars42(c,w,h){
 const z=c.z,px=1/z,top=(8-c.y)/z,left=(4-c.x)/z,right=(w-4-c.x)/z,bottom=(h-5-c.y)/z,dense=bars42.length>=10;
 crowdStats42.alive=bars42.length;const clean=crowdActive216()&&dense,normalNameLimit=h<=420?3:5;let normalNames=0;crowd216Stats.labelShown=crowd216Stats.labelHidden=0;const cell=64*px;resetGrid43(bodyGrid42);resetGrid43(barGrid42);for(const q of bodies42)addRect42(bodyGrid42,q.body,cell,q);
 // Preserve feet-depth ordering; prefer selected, bonus and injured targets over full-health clutter.
 bars42.sort((a,b)=>b.priority-a.priority||b.y-a.y||a.m.id-b.m.id);
 for(const q of bars42){if(s.config.wave>200&&dense&&q.priority===0&&bars42.length>=30){crowdStats42.hidden++;continue;}if(q.ratio<.999999)crowdStats42.damaged++;const important=q.locked||q.m.bonus||!!q.m.grade91,showName=monsterInfo88&&(!clean||important||normalNames<normalNameLimit);const label=showName?(clean&&!q.locked&&q.m.grade91&&q.m.grade91!=='goblin'?'Lv.'+q.m.wave+' '+({unique:'유니크',elite:'엘리트',legend:'전설'}[q.m.grade91]||''):monsterLabel88(q.m)):'',fontPx=h<=400?10:12,fontSize=fontPx*px,labelColor=({goblin:'#ffe271',unique:'#e0a5ff',elite:'#ffae69',legend:'#ffdb55'})[q.m.grade91]||(q.m.bonus?'#e7b8ff':q.m.wave>s.config.wave?'#ffe08b':'#fff8e3'),raster=label?mobLabelRaster102(label,fontPx,labelColor):null;const lw=raster?raster.width*px:0,half=Math.max(q.width,lw)/2+px,lh=label?fontSize+4*px:0;const x=Math.max(left+half,Math.min(right-half,q.x));const base=q.body.t-7*px;let rect=null;
  // A damaged target must not disappear from the health UI merely because its neighbor overlaps.
  // First try a clear position, then allow a small bar over artwork but never another bar if avoidable.
  const shifts=q.priority>=2?barShifts43:normalShift43;
  for(let attempt=0,attempts=q.priority>=2&&dense?2:1;attempt<attempts;attempt++){const relaxed=attempt===1;for(const shift of shifts){const y=Math.max(top+lh,base+shift*px),r={l:x-half,r:x+half,t:y-px-lh,b:y+4*px,barY:y};if(r.b>bottom)continue;
   if(blockedRect42(barGrid42,r,cell,q))continue;
   if(dense&&!relaxed&&blockedRect42(bodyGrid42,r,cell,q))continue;
   rect=r;break;
  }if(rect)break;}
  if(!rect&&q.priority>=3){const y=Math.max(top+lh,Math.min(bottom-4*px,base));rect={l:x-half,r:x+half,t:y-px-lh,b:y+4*px,barY:y};}
  if(!rect){crowdStats42.hidden++;continue;}
  if(label){crowd216Stats.labelShown++;if(!important)normalNames++;}else if(monsterInfo88)crowd216Stats.labelHidden++;q.rect=rect;shownBars42.push(rect);addRect42(barGrid42,rect,cell,q);crowdStats42.shown++;if(q.ratio<.999999)crowdStats42.damagedShown++;if(q.locked)crowdStats42.lockedShown++;
  if(blockedRect42(bodyGrid42,rect,cell,q))crowdStats42.bodyOverlap++;
  ctx.fillStyle='#14251fe8';ctx.fillRect(x-q.width/2-px,rect.barY-px,q.width+2*px,5*px);ctx.fillStyle=q.locked?'#f6cc68':q.m.bonus?'#f6d97d':q.ratio<.3?'#f18b69':'#a4df88';ctx.fillRect(x-q.width/2,rect.barY,q.width*q.ratio,3*px);if(raster)ctx.drawImage(raster.cv,x-lw/2,rect.barY-raster.height*px,lw,raster.height*px);
 }
}

// Yar43: paint focus labels in the foreground, using the actual placed HP bar.
function drawFocusLabels43(c,w,h){
 if(monsterInfo88||!bars42.length)return;const px=1/c.z,left=(4-c.x)*px,right=(w-(h<=400?50:72)-c.x)*px,top=((h<=400?55:45)-c.y)*px,bottom=(h-(h<=400?42:50)-c.y)*px;
 const labels=[];ctx.save();ctx.font=`bold ${11*px}px system-ui`;ctx.textAlign='center';ctx.textBaseline='middle';
 for(const q of bars42){const m=q.m;if(!q.rect||!(s.config.cap<=2||q.locked||m.bonus))continue;
 if(s.config.cap>2&&q.locked&&!s.lock?.automatic&&!m.bonus)continue; // manual target already has the fixed HUD
 const label=(m.bonus?(m.bonus==='gold'?'황금 슬라임':'보물 고블린')+' '+Math.max(0,(m.deadline-s.tick)/100).toFixed(1)+'초':s.config.practice?'연습': 'W'+m.wave+' '+E.WORLD[m.wave-1].name)+' · '+compact(m.hp)+'/'+compact(m.maxHp);
 const rw=Math.min(right-left,ctx.measureText(label).width+10*px),rh=17*px,x=Math.max(left+rw/2,Math.min(right-rw/2,(q.rect.l+q.rect.r)/2));
 let chosen=null;for(const y of [q.rect.t-rh-2*px,q.rect.b+2*px,q.rect.t-rh-9*px]){const r={l:x-rw/2,r:x+rw/2,t:y,b:y+rh};if(r.t<top||r.b>bottom||shownBars42.some(o=>overlap42(r,o))||labels.some(o=>overlap42(r,o)))continue;chosen=r;break;}
 if(!chosen)continue;labels.push(chosen);ctx.fillStyle='#14251fee';ctx.fillRect(chosen.l,chosen.t,rw,rh);ctx.fillStyle=q.locked?'#ffe4a1':'#fff6df';ctx.fillText(label,x,chosen.t+rh/2,rw-6*px);
 }ctx.restore();
}

/* Yar81 original BGM loops; generated locally, no external dependencies. */
const bgmTracks81=["./assets/audio/bgm/world-1-7b701640a5.ogg","./assets/audio/bgm/world-2-1fe7218544.ogg","./assets/audio/bgm/world-3-e3e095bac8.ogg","./assets/audio/bgm/world-4-2627be895d.ogg","./assets/audio/bgm/world-5-sky-y160.ogg"];
let bgmPlayer81=null,bgmWorld81=-1,bgmAllowed81=false,bgmPending81=false,bgmAttempt160=0;
function bgmUnlock81(){bgmAllowed81=true;bgmSync81();}
function bgmSync81(){if(!bgm81||!bgmAllowed81||!loaded||initializing81||settling||paused||storageBlocked||document.hidden||portrait()||!pageAlive25||frozen25){if(bgmPlayer81&&(!bgmPlayer81.paused||bgmPending81)){bgmAttempt160++;bgmPending81=false;bgmPlayer81.pause();}return;}const world=Math.min(bgmTracks81.length-1,Math.max(0,Math.floor((s.config.wave-1)/100)));if(!bgmPlayer81){bgmPlayer81=new Audio();bgmPlayer81.loop=true;bgmPlayer81.volume=.19;bgmPlayer81.preload='none';}if(world!==bgmWorld81){bgmAttempt160++;bgmPlayer81.pause();bgmPlayer81.src=bgmTracks81[world];bgmWorld81=world;bgmPending81=false;}if(bgmPlayer81.paused&&!bgmPending81){const attempt=++bgmAttempt160;bgmPending81=true;bgmPlayer81.play().catch(e=>{if(attempt===bgmAttempt160&&e?.name!=='AbortError')bgmAllowed81=false;}).finally(()=>{if(attempt===bgmAttempt160)bgmPending81=false;});}}

// Yar83: presentation-only event layer, bounded, independent from text aggregation.
const combatFx83=[],fxStats83={shot:0,hit:0,drawShot:0,drawHit:0,audio:0};
function recordFx83(e){if(!fx)return;const shot=e.type==='shot'&&['base','manual','rapid','burst','helper'].includes(e.source||e.kind)&&e.kind!=='extra',hit=e.type==='hit'&&!e.evaded&&e.damage>0;if(!shot&&!hit)return;const p={...e,born:s.tick};if(hit&&e.impact){p.x+=e.impact.x;p.y+=e.impact.y;}combatFx83.push(p);fxStats83[shot?'shot':'hit']++;const cap=low?12:48;if(combatFx83.length>cap)combatFx83.splice(0,combatFx83.length-cap);}
function drawCombatFx83(z){while(combatFx83.length&&s.tick-combatFx83[0].born>29)combatFx83.shift();const cap=low?8:24;for(let i=Math.max(0,combatFx83.length-cap);i<combatFx83.length;i++){const p=combatFx83[i],age=(s.tick-p.born)/100,shot=p.type==='shot',life=shot?.095:p.critical?.28:.23;if(age<0||age>=life)continue;const u=age/life,crit=p.critical,ang=shot?shotPitch31(p.angle||0,p.seq||0,p.range||320,p.pierce):Math.atan2(p.y-258,p.x-176);let x=p.x,y=p.y;if(shot){const off=releaseOffset32(p.kind==='helper',z,ang,p);x+=off.dx;y+=off.dy;}ctx.save();ctx.translate(x,y);ctx.rotate(ang);ctx.globalAlpha=(1-u)**.8;ctx.lineCap='round';const k=shot?1/z:fxUnit169(z);const col=shot?'#ffe8aa':crit?'#ffb04b':'#ffdb9c';if(shot){ctx.restore();drawReleaseWind343(p,z,age);fxStats83.drawShot++;continue;}else{fxStats83.drawHit++;const power=crit?1.65:1.15;ctx.fillStyle='#fff7dc';if(age<.055){ctx.beginPath();ctx.ellipse(0,0,14*k*power,7*k*power,0,0,Math.PI*2);ctx.fill();}ctx.strokeStyle=col;ctx.lineWidth=(crit?2.7:1.8)*k;const n=low?4:crit?12:8;for(let j=0;j<n;j++){const a=(j/(n-1)-.5)*3.2+Math.PI,dist=(5+u*(32+(j%3)*9))*k*power;const xx=Math.cos(a)*dist,yy=Math.sin(a)*dist+u*u*11*k;ctx.beginPath();ctx.moveTo(xx*.68,yy*.68);ctx.lineTo(xx,yy);ctx.stroke();}if(!low){ctx.strokeStyle=crit?'#ff7954':'#fff3c7';ctx.lineWidth=1.3*k;ctx.beginPath();ctx.arc(0,0,(5+u*20)*k*power,0,Math.PI*2);ctx.stroke();}}ctx.restore();}}

// YAR313: bounded material response; presentation only, no simulation or save writes.
const enemyMaterial313=Object.freeze({slime:0,pudding:0,goblin:1,kobold:1,gnoll:1,bee:1,wolf:1,boar:1,desert_goblin:1,dune_ogre:1,dune_wyvern:1,ogre:1,orc:1,treant:2,mandrake:2,ancient_treant:2,crystal_golem:3,golem:3,redhorn:4,dark_guard:4,horn_lord:4,mage:5,sand_mage:5});
const enemyFx313=deferredImage102('./assets/vfx/enemy-material-y313.webp?v=313');
let hitDraw313=0,deathDraw313=0;
function beginEnemyFx313(){hitDraw313=deathDraw313=0;}
function material313(m){return m.bonus||m.grade91==='goblin'?6:(enemyMaterial313[E.WORLD[m.wave-1]?.key]??1);}
function cellEnemy313(row,count,u,x,y,d,op){
 if(!fx||!Number.isFinite(u+x+y+d)||u<0||u>=1||d<=0||op<=0)return false;
 const im=loadImage102(enemyFx313);if(!im?.naturalWidth)return false;
 const f=Math.min(count-1,Math.floor(u*count)),a=ctx.globalAlpha;ctx.globalAlpha=a*op;
 try{ctx.drawImage(im,f*96,row*96,96,96,x-d/2,y-d/2,d,d);}finally{ctx.globalAlpha=a;}return true;
}
function hitEnemy313(m,z){
 if(!fx||hitDraw313>=(low?2:8))return;const q=hitFlash.get(m.id),boss=!!s.config.boss&&!m.bonus;
 if(q?.gen!==m.gen||!Number.isFinite(q.fx313x+q.fx313y)||((low||crowdActive216())&&!q.critical&&!boss))return;
 const u=(s.tick-q.tick)/12;if(u<0||u>=1)return;
 const d=Math.max(16/z,Math.min(42/z,m.radius*(boss?1.25:.85)))*(q.critical?1.25:1);
 if(cellEnemy313(material313(m)*2,8,u,q.fx313x,q.fx313y,d,boss?.78:q.critical?.8:.48))hitDraw313++;
}
function deathEnemy313(m,z){
 if(!fx||deathDraw313>=(low?2:9))return;const u=(s.tick-m.death)/50;
 const boss=!!m.visualBoss,d=Math.min(140/z,Math.max(34/z,m.radius*(boss?3.4:2.5)));
 if(cellEnemy313(material313(m)*2+1,14,u,m.x,m.y+m.radius*.35,d,low?.6:.85))deathDraw313++;
}
function bossExit313(b,now,w,h){
 if(!b||!fx||s.config.boss)return;const u=(now-b.at)/650,r=Math.min(h*.19,w*.15);
 cellEnemy313(14,14,u,w*.74,h*.61-r*.43,r*2.7,low?.55:.88);
}
