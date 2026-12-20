/* 신궁 키우기 II 240차 · Asset Studio 렌더 어댑터 v1
 * 원본 JS 는 수정하지 않는다. game-ui.js 뒤에 로드되어 화면 함수만 감싼다.
 * 전투 상태(s, a)는 읽기만 한다. 피해/재화/RNG/저장에 쓰는 코드는 없다.
 * 끄기: 주소에 ?studio=off  또는  SingungStudio.enabled=false */
(function(){
'use strict';
const M=window.SINGUNG_STUDIO_MANIFEST;if(!M||M.schema!=='singung2.manifest/1'){console.warn('[studio] manifest 없음 · 기존 렌더 유지');return;}
const query=new URLSearchParams(location.search),BASE=M.base||'./assets/studio/';
const S=window.SingungStudio={version:1,manifest:M,enabled:query.get('studio')!=='off',flags:{sprites:true,contact:true,arrows:true,vfx:true,numbers:true,background:true,gear:false,...(M.flags||{})},
 debug:{collider:false,mask:false,contact:false,ground:false,fx:false},log:[],stats:{hits:0,tipErrMax:0},ready:null};
if(query.get('studioGear')==='on')S.flags.gear=true;
const on=f=>S.enabled&&S.flags[f];
// ---------- 자산 로드 (실패한 자산은 조용히 기존 그래픽으로 되돌아간다) ----------
const img={},waits=[];
function load(path){if(img[path])return img[path];const im=new Image();img[path]=im;waits.push(new Promise(r=>{im.onload=()=>r(true);im.onerror=()=>{console.warn('[studio] 이미지 실패, 기존 에셋 사용:',path);r(false);};}));im.src=BASE+path;return im;}
const ok=im=>!!im&&im.complete&&im.naturalWidth>0,live=q=>q&&q.enabled!==false;
for(const q of [...Object.values(M.sprites||{}),...Object.values(M.vfx||{}),...Object.values(M.arrows||{}),...Object.values(M.gear||{}),...Object.values(M.backgrounds||{})])if(q.image&&!q.retouch245)q.im=load(q.image);
if(M.numbers)for(const st of Object.values(M.numbers.styles))st.im=load(st.image);
S.ready=Promise.all(waits);
const O={};for(const k of ['sprite','drawDeath21','drawBossDeath29','bodyBounds42','flightShape31','arrowTexture27','drawEmbedded21','events','record90','drawFx90','drawParticle','textMetric113','textRaster113','backdrop','drawSpirits38','drawSpiritZone31','renderArcher','visualArcher','render','impactAge'])O[k]=window[k];
S.original=O;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t;

// ---------- 스프라이트 조회 ----------
function assetFor(m){
 if(!on('sprites')||m.bonus||treasure104(m))return null;
 for(const q of Object.values(M.sprites||{})){if(!live(q))continue;const g=q.gameKey;if(!g)continue;
  const match=g.type==='family'?Math.ceil(m.wave/100)===g.world&&Math.floor(((m.wave-1)%100)/10)+1===g.family:g.type==='static'&&m.wave<=200&&E.WORLD[m.wave-1]?.key===g.key;if(!match)continue;if(q.retouch245&&!q.im)q.im=load(q.image);if(ok(q.im))return q;}
 return null;}
// 프레임 텍스처: bbox 로 잘라 표시 크기에 맞게 미리 축소, 총 24MiB 상한
const cells=new Map();let cellBytes=0;
function cellTex(q,f,flash,px){const fr=q.frames[f],[l,t,r,b]=fr.bbox,k=Math.min(1,Math.ceil(px/q.cell*8)/8),key=q.id+'|'+f+'|'+flash+'|'+k;let v=cells.get(key);if(v){cells.delete(key);cells.set(key,v);return v;}
 const cv=document.createElement('canvas');cv.width=Math.max(1,Math.ceil((r-l)*k));cv.height=Math.max(1,Math.ceil((b-t)*k));const c=cv.getContext('2d');c.imageSmoothingQuality='high';if(flash)c.filter='brightness(1.75) saturate(.6)';
 c.drawImage(q.im,f%q.cols*q.cell+l,Math.floor(f/q.cols)*q.cell+t,r-l,b-t,0,0,cv.width,cv.height);v={cv,l,t,w:r-l,h:b-t,bytes:cv.width*cv.height*4};cells.set(key,v);cellBytes+=v.bytes;
 while(cellBytes>24*1048576&&cells.size>1){const o=cells.keys().next().value;cellBytes-=cells.get(o).bytes;cells.delete(o);}return v;}
S.cacheBytes=()=>cellBytes;
// 배율이 안정된 프레임은 화면 픽셀과 1:1인 텍스처를 정수 좌표로 복사한다(재표본화 없음)
const steady=new Map();
function exactTex(q,f,flip,sc){const key=q.id+'|'+f+'|x'+flip+'|'+sc.toFixed(4);let v=cells.get(key);if(v){cells.delete(key);cells.set(key,v);return v;}
 const [l,t,r,b]=q.frames[f].bbox,cv=document.createElement('canvas');cv.width=Math.max(1,Math.ceil((r-l)*sc));cv.height=Math.max(1,Math.ceil((b-t)*sc));const c=cv.getContext('2d');c.imageSmoothingQuality='high';if(flip<0){c.translate(cv.width,0);c.scale(-1,1);}
 c.drawImage(q.im,f%q.cols*q.cell+l,Math.floor(f/q.cols)*q.cell+t,r-l,b-t,0,0,(r-l)*sc,(b-t)*sc);const ox=(l-q.anchor[0])*sc;v={cv,dx:flip<0?-ox-cv.width:ox,dy:(t-q.anchor[1])*sc,bytes:cv.width*cv.height*4};cells.set(key,v);cellBytes+=v.bytes;
 while(cellBytes>24*1048576&&cells.size>1){const o=cells.keys().next().value;cellBytes-=cells.get(o).bytes;cells.delete(o);}return v;}
function blitExact(q,f,k,flip){const M=ctx.getTransform();if(M.b||M.c||M.a<=0||Math.abs(M.a-M.d)>M.a*.002)return false;const sc=k*M.a,p=steady.get(q.id);if(!p||Math.abs(p.sc-sc)>1e-5){steady.set(q.id,{sc,at:frameNo});return false;}if(frameNo-p.at<8||sc>1)return false;
 const v=exactTex(q,f,flip,sc);ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(v.cv,Math.round(M.e+v.dx),Math.round(M.f+v.dy));return true;}
let frameNo=0;
function clipFrame(q,clip,ms,loop){const L=q.clips[clip];if(!L?.length)return null;let total=0;for(const i of L)total+=q.frames[i].durationMs;let u=loop?((ms%total)+total)%total:Math.min(ms,total-.01);for(const i of L){u-=q.frames[i].durationMs;if(u<0)return i;}return L[L.length-1];}
const clipMs=(q,c)=>(q.clips[c]||[]).reduce((n,i)=>n+q.frames[i].durationMs,0);
const facing=new WeakMap(),hitAnim=new WeakMap(),hitDir=new Map();
function faceOf(m,boss){let d=boss?-1:Math.abs(m.vx||0)>.01?Math.sign(m.vx):0,p=facing.get(m);if(!d)d=p?.gen===m.gen?p.d:-1;facing.set(m,{gen:m.gen,d});return d;}
function xform(q,m,boss){const r=visualRadius26(m,boss),k=2*r/q.refSize,d=faceOf(m,boss);return {r,k,f:d*(q.nativeFacing||-1),d};}
function hoverLift(q,m,t,r){return q.hover?(Math.sin(t*3.4+m.id*1.9)*.5+.5)*r*.10:0;}
function liveFrame(q,m,t,boss){
 const h=hitFlash.get(m.id);let st=hitAnim.get(m);const hm=clipMs(q,'hit');
 if(h?.gen===m.gen&&fx){if(!st||st.gen!==m.gen||s.tick-st.at>=(boss?42:22)&&h.tick>st.at){if(s.tick-h.tick<4){st={gen:m.gen,at:h.tick};hitAnim.set(m,st);}}
  if(st?.gen===m.gen){const ms=(s.tick-st.at)*10;if(ms>=0&&ms<hm){const hd=hitDir.get(m.id),dir=hd?.gen===m.gen?hd.dir:1,behind=dir===faceOf(m,boss);let f=clipFrame(q,'hit',ms,false);if(behind)f=q.clips.hit[q.clips.hit.length-1];return {f,hit:1-ms/hm,dir};}}}
 if(boss&&q.clips.attack){const T=s.tick+m.id*97,per=620,u=(T%per)*10,am=clipMs(q,'attack');if(u<am&&T>per*.5)return {f:clipFrame(q,'attack',u,false)};}
 const moving=!boss&&Math.hypot(m.vx||0,m.vy||0)>.01&&!(m.freeze97Until>s.tick),slow=m.slowUntil>s.tick?.75:1;
 if(moving&&q.clips.walk)return {f:clipFrame(q,'walk',t*1000*slow+m.id*171,true)};
 return {f:clipFrame(q,'idle',t*1000+m.id*171,true)};}
function shadow(q,r,a=1,lift=0){ctx.fillStyle='#14263066';ctx.globalAlpha*=a;ctx.beginPath();ctx.ellipse(0,0,r*2*q.shadow[0]*(1-lift*.4),Math.max(2,r*2*q.shadow[1]*(1-lift*.4)),0,0,7);ctx.fill();}
function blit(q,f,k,flip,flash){if(!flash&&S.exact!==false&&blitExact(q,f,k,flip))return;const px=q.cell*k*cam.z*(canvas.height/Math.max(1,frameHeight37||canvas.clientHeight)),v=cellTex(q,f,!!flash,px);ctx.scale(flip,1);ctx.drawImage(v.cv,(v.l-q.anchor[0])*k,(v.t-q.anchor[1])*k,v.w*k,v.h*k);}
function drawLive(q,m,t,x,y,boss){
 const {r,k,f}=xform(q,m,boss),A=liveFrame(q,m,t,boss),lift=hoverLift(q,m,t,r);
 ctx.save();ctx.translate(x,y+m.radius);ctx.save();shadow(q,r,1,q.hover?lift/r*3:0);ctx.restore();if(boss){ctx.strokeStyle='#eac37c';ctx.lineWidth=1.6;ctx.beginPath();ctx.ellipse(0,0,r*2*q.shadow[0]*1.06,r*2*q.shadow[1]*1.15,0,0,7);ctx.stroke();}
 ctx.translate(0,-lift);if(A.hit)ctx.rotate(A.dir*A.hit*(boss?.025:.11));
 blit(q,A.f,k,f,flashFrost203===m||flashRigTarget103===m);ctx.restore();return true;}
function drawDead(q,m,t,z){
 const boss=!!m.visualBoss,p=clamp((s.tick-m.death)/50,0,1),{r,k,f,d}=xform(q,m,boss),dir=hitDir.get(m.id)?.gen===m.gen?hitDir.get(m.id).dir:1,fr=clipFrame(q,'death',p*clipMs(q,'death'),false),e=p*p*(3-2*p);
 const fade=clamp((1-p)*4,0,1),fall=boss?0:dir*(dir===d?1.55:1.38)*Math.min(1,e*1.25),slide=dir*r*.28*(1-(1-p)**2),hop=q.hover?0:Math.sin(Math.min(1,p*2.2)*Math.PI)*r*.12;
 ctx.save();ctx.globalAlpha*=fade;ctx.translate(m.x+slide,m.y+m.radius);ctx.save();shadow(q,r,1-p*.4);ctx.restore();ctx.translate(0,-hop);ctx.rotate(fall);blit(q,fr,k,f,p<.05);
 ctx.restore();
 if(m.arrows?.length&&!low&&p<.8){ctx.save();ctx.globalAlpha*=fade;ctx.translate(m.x+slide,m.y+m.radius-hop);ctx.rotate(fall);drawEmbedded21(m.arrows,0,-m.radius,z);ctx.restore();}}
sprite=function(m,t,x,y){const q=S.enabled&&assetFor(m);if(q){const boss=!!((m.visualBoss??s.config.boss)&&!m.bonus);return void drawLive(q,m,t,x,y,boss);}return O.sprite(m,t,x,y);};
drawDeath21=function(m,t,z){const q=S.enabled&&assetFor(m);return q?drawDead(q,m,t,z):O.drawDeath21(m,t,z);};
drawBossDeath29=function(now,w,h){const b=bossDeath29,q=S.enabled&&b&&assetFor(b.body);if(!q)return O.drawBossDeath29(now,w,h);const p=(now-b.at)/900;if(p>=1||s.config.boss){bossDeath29=null;return;}
 const r=Math.min(h*.19,w*.15),k=2*r/q.refSize,f=clipFrame(q,'death',p*clipMs(q,'death'),false),v=cellTex(q,f,p<.05,q.cell*k*1.5);ctx.save();ctx.globalAlpha=Math.min(1,(1-p)*4);ctx.translate(w*.74,h*.61);ctx.drawImage(v.cv,(v.l-q.anchor[0])*k,(v.t-q.anchor[1])*k,v.w*k,v.h*k);ctx.restore();};
bodyBounds42=function(m,t,x,y,r,z){const q=S.enabled&&assetFor(m);if(!q)return O.bodyBounds42(m,t,x,y,r,z);const {k,f}=xform(q,m,!!s.config.boss),i=liveFrame(q,m,t,!!s.config.boss).f??q.clips.idle[0],b=q.frames[i].bbox,a=(b[0]-q.anchor[0])*k*f,c=(b[2]-q.anchor[0])*k*f;return {l:x+Math.min(a,c),r:x+Math.max(a,c),t:y+m.radius+((q.frames[i].anchors.damageLabel?.[1]??b[1])-q.anchor[1])*k,b:y+m.radius};};

// ---------- 시각 타격 마스크: 투명 여백을 제외한 실제 몸 픽셀 ----------
const masks=new Map(),N=64;
function finishMask(bits){let n=0,cx=0,cy=0;for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(bits[y*N+x]){n++;cx+=x+.5;cy+=y+.5;}if(n<20)return null;cx/=n;cy/=n;let vx=0,vy=0;for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(bits[y*N+x]){vx+=(x+.5-cx)**2;vy+=(y+.5-cy)**2;}return {bits,cx:cx/N,cy:cy/N,sx:Math.sqrt(vx/n)/N,sy:Math.sqrt(vy/n)/N};}
function maskFromImage(key,im,rects){if(masks.has(key))return masks.get(key);if(!ok(im))return null;let out=null;try{const cv=document.createElement('canvas');cv.width=cv.height=N;const c=cv.getContext('2d',{willReadFrequently:true}),bits=new Uint8Array(N*N).fill(1);for(const r of rects){c.clearRect(0,0,N,N);c.drawImage(im,...r,0,0,N,N);const d=c.getImageData(0,0,N,N).data;for(let i=0;i<N*N;i++)if(d[i*4+3]<150)bits[i]=0;}out=finishMask(bits);}catch(e){/* file:// 보안 제한 → 타원 대체 */}if(masks.size>=256)masks.delete(masks.keys().next().value);masks.set(key,out);return out;}
/** 몬스터의 시각 몸체: mask + (셀 정규화 좌표 u,v → 몬스터 중심 상대 월드좌표) */
// Y244: mirror the actual sprite transform, including current animation and facing.
// Cached alpha silhouettes are per frame, not an intersection of all walk poses.
function bodyOf(m){const boss=!!((m.visualBoss??s.config.boss)&&!m.bonus),q=assetFor(m),t=s.tick/100;
 if(q){const {k,f,r,d}=xform(q,m,boss),A=liveFrame(q,m,t,boss),i=A.f??q.clips.idle[0],c=q.cell;
  const mask=maskFromImage('q:'+q.id+':'+i,q.im,[[i%q.cols*c,Math.floor(i/q.cols)*c,c,c]]);
  let fallback=null;if(!mask){const key='core:'+q.id;if(!masks.has(key)){const bits=new Uint8Array(N*N);q.coreMask.rows.forEach((row,y)=>{for(let x=0;x<N;x++)bits[y*N+x]=row.charCodeAt(x)===49?1:0;});masks.set(key,finishMask(bits));}fallback=masks.get(key);}
  return {q,d,frame:i,mask:mask||fallback,kx:c*k*f,ky:c*k,ax:q.anchor[0]/c,ay:q.anchor[1]/c,oy:m.radius-hoverLift(q,m,t,r),angle:A.hit?A.dir*A.hit*(boss?.025:.11):0};}
 const r=visualRadius26(m,boss),key=E.WORLD[m.wave-1]?.key;
 if(!treasure104(m)&&!m.bonus&&m.wave>200){const {im,ww,hh}=frostSize54(m,r);if(ok(im)){const family=Math.floor(((m.wave-1)%100)/10),phase=t*(family===0||family===3?9:family===2||family===7?3.6:5.5)+m.id*2.19,walk=!boss&&m.slowUntil<=s.tick,bob=Math.sin(phase),impact=fx?impactAge(m):0,air=family===6||family===8||family===9,dir=boss?1:-Math.sign(m.vx||-1),lift=air?(bob*.5+.5)*r*.10:walk?Math.abs(bob)*r*.045:0;
  return {mask:maskFromImage(im.src,im,[[0,0,im.naturalWidth,im.naturalHeight]]),kx:ww*dir*(1+impact*.08),ky:hh*Math.max(.1,1-impact*.07),ax:.5,ay:1,oy:m.radius-lift};}}
 if(!m.bonus&&!treasure104(m)&&rigData29[key]&&ok(rigImages29[key])){const d=rigData29[key],im=rigImages29[key],c=d.cell*(d.rasterScale104||1),k=2*r/(d.unit||130),i=rigFrame29(m,t,boss);return {frame:i,rig:key,mask:maskFromImage('rig:'+key+':'+i,im,[[i%d.cols*c,Math.floor(i/d.cols)*c,c,c]]),kx:d.cell*k*monsterFacing24(m,boss),ky:d.cell*k,ax:d.anchor[0]/d.cell,ay:d.anchor[1]/d.cell,oy:m.radius};}
 const ext=treasure104(m)?treasureImage104(m):extendedImgs[m.bonus==='material'?'goblin':m.bonus==='gold'?'':(fallbackRig29[key]||key)];
 const walk=!boss&&m.slowUntil<=s.tick,bob=Math.sin(t*(walk?7:3)+m.id*2.19),impact=fx?impactAge(m):0,strong=hitFlash.get(m.id)?.critical?1.7:1,dir=monsterFacing24(m,boss),sx=dir*(1+impact*.13*strong-bob*.025),sy=1-impact*.16*strong+bob*.035,oy=m.radius-r-(walk?Math.abs(bob)*r*.075:0)+r*sy;
 if(ok(ext)){const k=Math.min(2*r/ext.naturalWidth,2*r/ext.naturalHeight);return {mask:maskFromImage(ext.src,ext,[[0,0,ext.naturalWidth,ext.naturalHeight]]),kx:ext.naturalWidth*k*sx,ky:ext.naturalHeight*k*sy,ax:.5,ay:1,oy};}
 const sl=slimeImgs[(boss?'boss_':'normal_')+(m.bonus==='gold'?'fire':['green','blue','fire','crystal'][(m.wave-1)%4])]||slimeImgs.normal_green;if(ok(sl))return {mask:maskFromImage(sl.src,sl,[[0,0,sl.naturalWidth,sl.naturalHeight]]),kx:2*r*sx,ky:2*r*sy,ax:.5,ay:1,oy};
 return null;}
function worldPoint244(b,x,y){const c=Math.cos(b.angle||0),n=Math.sin(b.angle||0);return {x:x*c-y*n,y:x*n+y*c+b.oy};}
const hitAt=(b,x,y)=>{const c=Math.cos(b.angle||0),n=Math.sin(b.angle||0),Y=y-b.oy,u=(x*c+Y*n)/b.kx+b.ax,v=(-x*n+Y*c)/b.ky+b.ay;if(u<0||v<0||u>=1||v>=1)return 0;return b.mask.bits[Math.floor(v*N)*N+Math.floor(u*N)];};
function nearestMask244(b,x,y){if(hitAt(b,x,y))return {x,y};let best=null,D=Infinity;for(let v=0;v<N;v++)for(let u=0;u<N;u++)if(b.mask.bits[v*N+u]){const p=worldPoint244(b,((u+.5)/N-b.ax)*b.kx,((v+.5)/N-b.ay)*b.ky),d=(p.x-x)**2+(p.y-y)**2;if(d<D){best=p;D=d;}}return best||{x,y};}
function bodyCenter(m){const b=bodyOf(m);if(!b?.mask)return {x:0,y:0};const A=b.q?.frames[b.frame]?.anchors.body,p=A?worldPoint244(b,(A[0]-b.q.anchor[0])*b.kx/b.q.cell,(A[1]-b.q.anchor[1])*b.ky/b.q.cell):worldPoint244(b,(b.mask.cx-b.ax)*b.kx,(b.mask.cy-b.ay)*b.ky);return nearestMask244(b,p.x,p.y);}
/** 엔진 충돌 타원 위 접점(ix,iy) → 화면에 보이는 몸의 접점. 비행 중 예측과 명중 이벤트가 같은 함수를 쓴다. */
function contactPoint(m,ix,iy,ang){const b=bodyOf(m);if(!b?.mask)return {x:ix,y:iy};const K=b.mask,off=E.WORLD&&typeof m.radius==='number'?engineOffset(m):0,qn=clamp((iy-off)/(m.radius*.64),-1,1);
 const center=bodyCenter(m),cx=center.x,cy=center.y+qn*K.sy*Math.abs(b.ky)*.85,dx=Math.cos(ang),dy=Math.sin(ang),R=Math.max(Math.abs(b.kx),b.ky),st=R/96;
 if(b.q?.contactMode==='anchor'){const A=b.q.frames[b.frame].anchors,h=Math.sign(dx||1)===b.d?A.hitBack:A.hitFront;if(h){const p=worldPoint244(b,(h[0]-b.q.anchor[0])*b.kx/b.q.cell,(h[1]-b.q.anchor[1])*b.ky/b.q.cell);return nearestMask244(b,p.x,p.y);}}
 for(let d=-R*.8;d<R*.5;d+=st)if(hitAt(b,cx+dx*d,cy+dy*d)&&hitAt(b,cx+dx*(d+st*2),cy+dy*(d+st*2))){const deep=Math.min(R*.075,K.sx*Math.abs(b.kx)*.4);let e=deep;while(e>0&&!hitAt(b,cx+dx*(d+e),cy+dy*(d+e)))e-=st;e=Math.max(0,e);return {x:cx+dx*(d+e),y:cy+dy*(d+e)};}
 return nearestMask244(b,cx,cy);}
const ASPECT={pudding:.80,goblin:.825,kobold:.76,gnoll:.77,treant:.98,bee:1,redhorn:.88,wolf:.82,boar:.77,mandrake:.71};// 엔진 BODY_ASPECT 사본(읽기 전용)
function engineOffset(m){if(!s.config.growth||s.config.boss||m.bonus==='gold')return 0;return m.radius*(1-(ASPECT[m.bonus==='material'?'goblin':E.WORLD[m.wave-1]?.key]||1));}
S.contactPoint=contactPoint;S.bodyOf=bodyOf;S.maskCount244=()=>masks.size;S.hitMask=(m,x,y)=>{const b=bodyOf(m);return b?.mask?!!hitAt(b,x,y):null;};

// ---------- 화살 비행: 엔진 궤적 + 접점까지 선형으로 수렴하는 시각 보정 ----------
const fly=new Map();let flyEpoch=null;
function predict(m,p,x,y,now){const g=p.gravity32&&!p.pierceCount&&!p.pierced?p.gravity32:0,arc=g?Math.max(0,(p.arcUntil32-now)/100):0;let h=predict0(m,x,y,p.vx,p.vy);if(g&&arc)for(let i=0;i<5;i++){const t=h?h.t:Math.max(.01,(m.x-x)/p.vx),d=Math.min(t,arc);h=predict0(m,x,y,p.vx,p.vy+(t>1e-5?g*d*(1-d/(2*t)):0));}if(h)h.ang=Math.atan2(p.vy+g*Math.min(h.t,arc),p.vx);return h;}
function predict0(m,x,y,vx,vy){const sl=m.freeze97Until>s.tick||s.config.boss||!s.config.moving?0:m.slowUntil>s.tick?.75:1,off=engineOffset(m),g=s.config.growth,ea=g?.58:1,eb=g?.64:1,rx=(x-m.x)/ea,ry=(y-m.y-off)/eb,ux=(vx-(m.vx||0)*sl)/ea,uy=(vy-(m.vy||0)*sl)/eb,a=ux*ux+uy*uy,b=2*(rx*ux+ry*uy),c=rx*rx+ry*ry-m.radius**2;if(c<=0)return {t:0,x:x-m.x,y:y-m.y};const D=b*b-4*a*c;if(D<0||!a)return null;const t=(-b-Math.sqrt(D))/(2*a);return t<0||t>4?null:{t,x:rx*ea+ux*ea*t,y:ry*eb+uy*eb*t+off};}
function targetOf(p,x,y,now){if(!p.pierceCount&&!p.pierced){const m=s.slots[p.id];if(m?.alive&&m.gen===p.gen){const h=predict(m,p,x,y,now);if(h)return {m,h};/* 예측선이 살짝 벗어나도 본래 표적의 몸으로 유도 */const t=Math.max(.02,Math.hypot(m.x-x,m.y-y)/Math.hypot(p.vx,p.vy)-.05);if(t<3&&(m.x-x)*p.vx>0&&!p.pathPierce)return {m,h:{t,x:-m.radius*.5,y:engineOffset(m),ang:Math.atan2(p.vy,p.vx)}};}return null;}
 let best=null;for(const m of s.slots){if(!m.alive||m.born>p.born||p.pathHits?.includes(m.id)||p.primary?.includes(m.id)&&p.pierced)continue;const h=predict(m,p,x,y,now);if(h&&(!best||h.t<best.h.t))best={m,h};}return best;}
const out={x:0,y:0,angle:0,visible:true};
flightShape31=function(p,alpha,z){
 if(!on('contact'))return O.flightShape31(p,alpha,z);
 if(flyEpoch!==s){flyEpoch=s;fly.clear();}
 const x=p.px+(p.x-p.px)*alpha,y=p.py+(p.y-p.py)*alpha,now=s.tick-1+alpha,v=Math.hypot(p.vx,p.vy)||1;let q=fly.get(p.seq);
 if(!q){const c=releaseOffset32(p.kind==='helper',z,shotPitch31(p.releasePitch32??Math.atan2(p.vy,p.vx),p.seq)),near=Math.hypot(p.px-176,p.py-258)<140;const src=near?null:nearMonster(p.px,p.py,60),bc=src&&bodyCenter(src);/* 분열/표식 화살은 부모가 맞은 몸에서 출발 */q={dx:near?c.dx:bc?.x||0,dy:near?c.dy:bc?.y||0,near,at:p.born,wx:0,wy:0};fly.set(p.seq,q);if(fly.size>600)fly.delete(fly.keys().next().value);}
 const dt=clamp((now-q.at)/100,0,.25);q.at=Math.max(q.at,now);
 const T=p.exitX===undefined?targetOf(p,x,y,now):null;
 if(T){const C=contactPoint(T.m,T.h.x,T.h.y,T.h.ang),ex=C.x-T.h.x-q.dx,ey=C.y-T.h.y-q.dy,left=Math.max(T.h.t,0)+dt,sp=Math.hypot(ex,ey)/Math.max(left,.004),cap=q.near===false?v*4:p.pierceCount||p.pierced?v*.5:v*.9,g=Math.min(1,cap/Math.max(sp,1e-6));
  if(dt>0){const u=Math.min(1,dt/Math.max(left,.004))*g;q.dx+=ex*u;q.dy+=ey*u;}q.wx=ex/Math.max(left,.02)*g;q.wy=ey/Math.max(left,.02)*g;}
 else if(dt>0){q.wx*=Math.exp(-dt*12);q.wy*=Math.exp(-dt*12);}
 out.x=q.sx=x+q.dx;out.y=q.sy=y+q.dy;out.angle=q.ang=Math.atan2(p.vy+q.wy,p.vx+q.wx);q.vx=p.vx+q.wx;q.vy=p.vy+q.wy;q.now=now;out.visible=true;
 if((p.pathPierce||p.pierced)&&p.pierceCount&&s.tick-p.born>25){const F=E.area(s.config.cap);if(x>F.right+45||y<F.top-55||y>F.bottom+55)out.visible=false;}
 return out;};

// ---------- 이벤트 좌표 정리: 이후의 파티클/숫자/박힌 화살/VFX 가 모두 같은 접점을 쓴다 ----------
const ground=m=>({x:m.x,y:m.y+(m.radius||22)});
const castGround244=new WeakMap();
function groundCast244(q){if(!q||!Number.isFinite(q.x)||!Number.isFinite(q.y))return null;let p=castGround244.get(q);if(!p){const m=nearMonster(q.x,q.y,12);p=m?{x:q.x,y:q.y+m.radius}:{x:q.x,y:q.y+20};castGround244.set(q,p);}return p;}
const pendingOld244=window.pendingPoint237;
if(typeof pendingOld244==='function')pendingPoint237=function(q){const p=pendingOld244(q);if(!on('contact')||!p)return p;const m=s.slots[q.ref?.id];if(tracking237.has(q.name)&&m?.alive&&m.gen===q.ref.gen){const b=bodyCenter(m);return {x:m.x+b.x,y:m.y+b.y};}if(persistent237(q)||['lava','meteor','storm'].includes(q.pattern85)||['zone','rock'].includes(q.effect))return groundCast244(q)||p;const n=nearMonster(p.x,p.y,8);if(n){const b=bodyCenter(n);return {x:p.x+b.x,y:p.y+b.y};}return p;};
function nearMonster(x,y,tol=2){let b=null,d=tol;for(const m of s.slots){if(m.x===undefined)continue;const q=Math.min(Math.hypot(m.x-x,m.y-y),Math.hypot((m.px??m.x)-x,(m.py??m.y)-y));if(q<=d){d=q;b=m;}}return b;}
let hitEpoch244=null,hitScene244=null;
events=function(){
 if(hitScene244!==s||hitEpoch244!==s.epoch){hitScene244=s;hitEpoch244=s.epoch;hitDir.clear();}
 if(on('contact')&&s.events.length){const bySeq=new Map();
  for(const e of s.events){if(e.type==='hit'&&!e.evaded&&e.damage>0){const m=s.slots[e.id];if(!m||m.gen!==e.gen)continue;
    if(e.impact){const C=contactPoint(m,e.impact.x,e.impact.y,e.impact.angle);e.engineImpact={x:e.impact.x,y:e.impact.y};e.impact={...e.impact,x:C.x,y:C.y};const wx=e.x+C.x,wy=e.y+C.y;if(!bySeq.has(e.seq))bySeq.set(e.seq,{x:wx,y:wy});if(Math.abs(Math.cos(e.impact.angle))>.1)hitDir.set(e.id,{dir:Math.sign(Math.cos(e.impact.angle)),tick:s.tick,gen:e.gen});
     const f=fly.get(e.seq);if(f?.sx!==undefined){const dt=(s.tick-f.now)/100;S.stats.hits++;/* 마지막으로 그린 화살촉을 남은 시간만큼 전진시킨 위치와 접점의 거리 */const V=Math.hypot(f.vx,f.vy)||1,ux=f.vx/V,uy=f.vy/V,X=wx-f.sx,Y=wy-f.sy,al=X*ux+Y*uy,pe=X*uy-Y*ux,over=al-clamp(al,0,V*dt),r=Math.hypot(over,pe),/* 마지막으로 그린 화살촉 → 이번 틱까지의 궤적 선분과 접점의 거리 */err={tick:s.tick,seq:e.seq,through:!!e.impact.through,kind:e.kind,id:e.id,errWorld:r,perpWorld:Math.abs(pe),cssPerWorld:cam?.z||1,gapTicks:s.tick-f.now,inside:S.hitMask(m,C.x,C.y),enginePoint:e.engineImpact,contact:{x:C.x,y:C.y}};if(r>2/(cam?.z||1)){const u=clamp(al,0,V*dt),nx=f.sx+ux*u-e.x,ny=f.sy+uy*u-e.y;/* 명중 직전 방향 전환 등으로 접점이 튀면, 실제로 그려진 촉이 몸 안일 때 그 점을 접점으로 채택 */for(let k=0;k<16;k++){const x=nx+(C.x-nx)*k/16,y=ny+(C.y-ny)*k/16;if(S.hitMask(m,x,y)){err.snapped=true;err.errBefore=r;err.errWorld=Math.hypot(x-nx,y-ny);e.impact.x=x;e.impact.y=y;err.contact={x,y};bySeq.set(e.seq,{x:e.x+x,y:e.y+y});break;}}}S.log.push(err);if(S.log.length>4000)S.log.shift();}}
    else{const c=bodyCenter(m);e.studioBase={x:e.x,y:e.y};e.x+=c.x;e.y+=c.y;e.ground=ground(m);}
    if(e.kind==='bolt')e.ground=ground(m);}}
  for(const e of s.events){
   if(['explosion','ice','ember','chain'].includes(e.type)){e.engine={x:e.x,y:e.y};const hit=e.seq!==undefined&&bySeq.get(e.seq),m=nearMonster(e.x,e.y);
    if(e.path)e.path=e.path.map((q,i)=>{const n=nearMonster(q.x,q.y);if(!n)return {...q,gx:q.x,gy:q.y+22};const c=i===0&&hit?{x:hit.x-n.x,y:hit.y-n.y}:bodyCenter(n);return {x:n.x+c.x,y:n.y+c.y,gx:n.x,gy:n.y+n.radius};});
    if(hit){e.x=hit.x;e.y=hit.y;}else if(e.kind==='spiritFire'){const q=s.spiritZone31;if(q&&['lava','meteor'].includes(q.pattern85)){const p=groundCast244(q);if(p){e.x=p.x;e.y=p.y;}}else if(m){const c=bodyCenter(m);e.x=m.x+c.x;e.y=m.y+c.y;}}else if(m){const c=bodyCenter(m);e.x=m.x+c.x;e.y=m.y+c.y;}}
   else if(e.type==='spirit97'&&e.effect!=='buff'&&!support237.has(e.effect)){const zone=['zone','pull','push','slow','freeze','rock'].includes(e.effect)&&e.radius>80,m=nearMonster(e.x,e.y,4);if(!zone&&m){const c=bodyCenter(m);e.x=m.x+c.x;e.y=m.y+c.y;}else{const p=groundCast244(s.spirits97?.[e.key]);if(p){e.x=p.x;e.y=p.y;}else e.y+=m?m.radius:20;}}}}
 return O.events();};

// ---------- 화살 본체/궤적 ----------
const arrowTex=new Map();
function arrowDef(kind){const A=M.arrows||{};return A[kind]||A[{spiritFire:'ember',burn:'ember',bolt:'chain',rain:'ice'}[kind]]||A.base;}
arrowTexture27=function(p,z){const kind=p.specialKind||p.kind,q=on('arrows')&&arrowDef(kind);if(!q||!live(q)||!ok(q.im))return O.arrowTexture27(p,z);
 const zz=Math.max(.05,Math.round(z*20)/20),key=[q.id,zz,fx,low].join('/');let t=arrowTex.get(key);if(t)return t;
 const L=Math.max(49*zz,44)*(q.size||1.3),k=L/q.length,tr=fx&&q.trail&&M.vfx[q.trail],TL=L*(q.trailLength||1.9),W=Math.ceil(Math.max(TL+L*.15,L)+16),H=Math.ceil(Math.max(q.h*k,L*.42)+6),cv=document.createElement('canvas');cv.width=W*2;cv.height=H*2;const c=cv.getContext('2d');c.scale(2,2);c.imageSmoothingQuality='high';
 if(tr&&ok(tr.im)&&live(tr)){const kx=TL/tr.cellW,ky=L*(q.trailWidth||.36)/tr.cellH;c.globalAlpha=q.trailAlpha??.8;c.drawImage(tr.im,W-8-L*.16-tr.anchor[0]*kx,H/2-tr.anchor[1]*ky,tr.cellW*kx,tr.cellH*ky);c.globalAlpha=1;}
 c.drawImage(q.im,W-8-q.anchors.tip[0]*k,H/2-q.anchors.tip[1]*k,q.w*k,q.h*k);t={cv,W,H,bytes:cv.width*cv.height*4};arrowTex.set(key,t);if(arrowTex.size>80)arrowTex.delete(arrowTex.keys().next().value);return t;};
drawEmbedded21=function(list,x,y,z){if(!on('arrows'))return O.drawEmbedded21(list,x,y,z);for(const ar of list){const alpha=embeddedAlpha245(ar);if(!alpha)continue;const q=arrowDef(ar.kind);if(!ok(q?.im)){O.drawEmbedded21([ar],x,y,z);continue;}const L=Math.max(37,33/z)*(q.size||1.3)*.82,k=L/q.length,cut=.17;// 촉은 몸 안에 묻힌 것으로 보고 잘라 그린다
  const age=s.tick-(ar.born??s.tick-99),wob=age<16?Math.sin(age*1.5)*.10*(1-age/16):0;ctx.save();ctx.globalAlpha*=alpha;ctx.translate(x+ar.x,y+ar.y);ctx.rotate(ar.angle+wob);ctx.drawImage(q.im,0,0,q.anchors.tip[0]-q.length*cut,q.h,-q.anchors.tip[0]*k+q.length*cut*k,-q.anchors.tip[1]*k,(q.anchors.tip[0]-q.length*cut)*k,q.h*k);ctx.restore();}};

// ---------- 타격/폭발/낙뢰/장판 ----------
const queue=[];const V=n=>{const q=M.vfx?.[n];return live(q)&&ok(q.im)?q:null;};
record90=function(e){if(!on('vfx')||!fx)return O.record90(e);const k=fx90Kind(e);let n=null;
 if(k==='hit'||k==='firehit'&&e.type==='ember')n='fx_hit';else if(k==='crit')n='fx_crit';else if(k==='explosion')n='fx_explosion';else if(k==='lightning'){n=e.type==='chain'&&e.kind!=='spiritShock'?'chain':'fx_lightning';}
 if(!n||n!=='chain'&&!V(n))return O.record90(e);
 const it={n,e,x:e.x,y:e.y,born:s.tick,epoch:s.epoch,ang:e.impact?.angle??0,crit:e.critical,radius:e.radius,path:e.path,src:s};if(e.type==='hit'&&e.impact){it.x+=e.impact.x;it.y+=e.impact.y;it.id=e.id;it.gen=e.gen;}
 const cap=low?16:64;if(queue.length>=cap){const i=queue.findIndex(q=>q.n==='fx_hit');queue.splice(i<0?0:i,1);}queue.push(it);fx90Stats.events++;};
function play(q,x,y,sx,sy,age,ang=0,alpha=1,flip=1){const f=q.loop?Math.floor(age*1000/q.frameMs)%q.count:Math.floor(age*1000/q.frameMs);if(f<0||f>=q.count||alpha<=0)return false;ctx.save();ctx.globalAlpha*=Math.min(1,alpha);ctx.translate(x,y);if(ang)ctx.rotate(ang);ctx.scale(sx*flip,sy);ctx.drawImage(q.im,f%q.cols*q.cellW,Math.floor(f/q.cols)*q.cellH,q.cellW,q.cellH,-q.anchor[0],-q.anchor[1],q.cellW,q.cellH);ctx.restore();fx90Stats.draw++;return true;}
function skyBolt(q,gx,gy,age,z){const top=cam?-cam.y/z-12/z:gy-400/z,H=gy-top;if(H<=0)return;const sx=Math.min(150*fxUnit169(z),H*.42)/q.cellW*1.25,sy=H/q.anchor[1];play(q,gx,gy,sx,sy,age,0,1,(Math.round(gx)&1)?1:-1);}
drawFx90=function(z){O.drawFx90(z);if(!on('vfx')||!fx){queue.length=0;return;}const u=fxUnit169(z),clean=crowdActive216(),cell=new Set();let minor=0;
 for(let i=queue.length-1;i>=0;i--){const p=queue[i],age=(s.tick-p.born)/100;if(p.src!==s||p.epoch!==s.epoch||age<0||age>1){queue.splice(i,1);continue;}
  if(p.n==='chain'){if(age>.46){queue.splice(i,1);continue;}const fade=clamp((.46-age)/.26,0,1);for(let j=1;j<(p.path?.length||0);j++){const a=p.path[j-1],b=p.path[j],dl=(j-1)*.03,t=age-dl;if(t<0)continue;const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy);if(d>1)sprite90('chainBeam100',(a.x+b.x)/2,(a.y+b.y)/2,Math.min(64*u,Math.max(28*u,d*.26)),d*1.04,Math.min(.99,t/.4),Math.atan2(dy,dx)-Math.PI/2,fade);const h=V('fx_hit');if(h)play(h,b.x,b.y,86*u/h.cellW,86*u/h.cellW,t,Math.atan2(dy,dx));}continue;}
  const q=V(p.n);if(!q||age*1000>=q.count*q.frameMs){queue.splice(i,1);continue;}
  if(p.n==='fx_hit'||p.n==='fx_crit'){if(clean){const key=Math.floor(p.x*z/36)+':'+Math.floor(p.y*z/36);if(cell.has(key)||p.n==='fx_hit'&&minor++>=10)continue;cell.add(key);}const m=s.slots[p.id],k=(p.n==='fx_crit'?132:84)*u/q.cellW;let x=p.x,y=p.y;if(m?.alive&&m.gen===p.gen){x+=m.x-p.e.x;y+=m.y-p.e.y;}play(q,x,y,k,k,age,p.ang,1,1);}
  else if(p.n==='fx_explosion'){const d=clamp((p.radius||40)*2,74*u,185*u)*1.18;play(q,p.x,p.y,d/q.cellW,d/q.cellH,age,0,clamp((q.count*q.frameMs/1000-age)/(q.count*q.frameMs/1000*.42),0,1)**.8);/* 연기가 검게 남지 않도록 후반 42% 동안 소멸 */}
  else if(p.n==='fx_lightning'){const storm=p.e.pattern85==='storm'||p.e.pattern85==='strike',P=p.path?.length?p.path:null;if(!P){const g=p.e.ground||{x:p.x,y:p.y+22};skyBolt(q,g.x,g.y,age,z);continue;}
   for(let j=0;j<Math.min(P.length,low?4:12);j++){const t=age-j*.035;if(t<0)continue;if(j===0||storm)skyBolt(q,P[j].gx??P[j].x,P[j].gy??P[j].y+22,t,z);else{const a=P[j-1],b=P[j],d=Math.hypot(b.x-a.x,b.y-a.y);if(d>1)sprite90('chainBeam100',(a.x+b.x)/2,(a.y+b.y)/2,Math.min(58*u,Math.max(24*u,d*.24)),d*1.06,Math.min(.99,t/.42),Math.atan2(b.y-a.y,b.x-a.x)-Math.PI/2,clamp((.5-t)/.3,0,1));}}}}
 if(S.debug.contact)drawContacts(z);};
drawSpiritZone31=function(z){const q=s.spiritZone31,v=on('vfx')&&V('fx_firezone');if(!v)return O.drawSpiritZone31(z);if(!fx||!q||q.epoch!==s.epoch||q.pattern85!=='lava'||s.tick<=q.impact85||q.remaining<=0)return;const r=q.radius85||E.SPIRIT31.fire.radius,age=(s.tick-q.impact85)/100,k=r/v.groundRadius,left=((q.remaining-1)*(q.interval85||50)+Math.max(0,q.next-s.tick))/100;const p=groundCast244(q)||{x:q.x,y:q.y+20};play(v,p.x,p.y,k,k,age,0,.94*clamp(age/.16,0,1)*clamp(left/.25+.15,0,1));};

// ---------- 정령 ----------
drawSpirits38=function(z){const q=on('sprites')&&Object.values(M.sprites||{}).find(v=>v.gameKey?.type==='spirit'&&v.gameKey.key==='fire');if(!live(q)||!ok(q?.im)||!G.spiritRank31(a,'fire')){const o=spiritPositions112.get('shock');if(on('sprites')&&o)spiritPositions112.set('shock',spiritPose244('shock',s.spiritShock31,o));try{return O.drawSpirits38(z);}finally{if(o)spiritPositions112.set('shock',o);}}
 const o=spiritPositions112.get('fire'),R=G.spiritRank31,real=s.spiritZone31;
 // 전격 등 다른 정령은 기존 함수가 그대로 그린다. fire 행만 잠시 숨긴다.
 const shock=spiritPositions112.get('shock');spiritPositions112.delete('fire');if(shock)spiritPositions112.set('shock',spiritPose244('shock',s.spiritShock31,shock));try{O.drawSpirits38(z);}finally{if(o)spiritPositions112.set('fire',o);if(shock)spiritPositions112.set('shock',shock);}
 if(!o)return;const c=real,cast=!!c&&c.epoch===s.epoch&&s.tick<=c.impact85+24,t=s.tick*10;let f;
 if(cast){const T=Math.max(1,c.impact85-c.cast85),e=s.tick-c.cast85;f=e<T*.42?q.clips.ready[0]:e<T*.62?q.clips.cast[0]:s.tick<=c.impact85+6?q.clips.cast[1]:q.clips.recover[0];}else f=clipFrame(q,'idle',t,true);
 const k=o.d/q.refSize;ctx.save();ctx.translate(o.x,o.y);blit(q,f,k,1,false);ctx.restore();spiritCue224('fire',c,o,z);castCue234('fire',c,z);
 if(!fx||!cast||!c.impact85)return;const T=Math.max(1,c.impact85-c.cast85),p0=(s.tick-c.cast85)/T;if(p0<.62||p0>=1)return;const u=(p0-.62)/.38,meteor=c.pattern85==='meteor',A=q.frames[q.clips.cast[0]].anchors.castOrigin,m=nearMonster(c.x,c.y,60),b=m?.alive&&!meteor?bodyCenter(m):{x:0,y:22};
 const sx=meteor?c.x-120/z:o.x+(A[0]-q.anchor[0])*k,sy=meteor?(cam?-cam.y/z-24/z:c.y-300/z):o.y+(A[1]-q.anchor[1])*k,target=meteor||c.pattern85==='lava'?groundCast244(c):null,tx=target?.x??c.x+b.x,ty=target?.y??c.y+b.y,x=lerp(sx,tx,u*u*.4+u*.6),y=lerp(sy,ty,u*u*.4+u*.6);sprite90('fireball',x,y,(meteor?170:110)*fxUnit169(z),(meteor?86:56)*fxUnit169(z),(s.tick%53)/53,Math.atan2(ty-sy,tx-sx),1);};

// Existing nine spirit illustrations: restrained charge, recoil and recovery.
function spiritPose244(key,q,o){const valid=q&&q.epoch===s.epoch,age=valid?s.tick-q.impact85:999,f=valid?clamp((s.tick-q.cast85)/Math.max(1,q.impact85-q.cast85),0,1):0,charge=valid&&age<0?Math.sin(Math.PI*f):0,recoil=age>=0&&age<18?Math.sin(Math.PI*(1-age/18)*.5):0,dir=support237.has(q?.effect)?0:Math.sign((q?.x??o.x)-o.x);return {...o,x:o.x+dir*o.d*(.06*charge-.075*recoil),y:o.y-o.d*(.085*charge+.025*recoil),d:o.d*(1+.065*charge+.025*recoil)};}
// Y244: move the entire formation away from visible HUD panels, without changing attack origins in the engine.
const oldFormation244=window.spiritFormation112;
let hudBox244=null,hudStamp244=-1,hudScene244=null;
function spiritHUD244(w,h){const now=performance.now();if(hudScene244===s&&hudBox244&&now-hudStamp244<180&&hudBox244.w===w&&hudBox244.h===h)return hudBox244.boxes;const cv=canvas.getBoundingClientRect(),boxes=[];for(const id of ['gainTotal25','damageMeter118','notice','bossHud','goldBuff173','target']){const el=document.getElementById(id);if(!el||el.hidden||getComputedStyle(el).visibility==='hidden'||getComputedStyle(el).display==='none')continue;const r=el.getBoundingClientRect();if(r.width>2&&r.height>2&&cv.width&&cv.height)boxes.push({l:(r.left-cv.left)*w/cv.width,r:(r.right-cv.left)*w/cv.width,t:(r.top-cv.top)*h/cv.height,b:(r.bottom-cv.top)*h/cv.height});}hudBox244={w,h,boxes};hudStamp244=now;hudScene244=s;return boxes;}
if(typeof oldFormation244==='function')spiritFormation112=function(z,w,h){const out=oldFormation244(z,w,h);if(!on('sprites')||!out.size||!cam||!z)return out;const arr=[...out.values()],bounds={l:Infinity,r:-Infinity,t:Infinity,b:-Infinity};for(const o of arr){const d=o.d*z/2+4,x=o.x*z+cam.x,y=o.y*z+cam.y;bounds.l=Math.min(bounds.l,x-d);bounds.r=Math.max(bounds.r,x+d);bounds.t=Math.min(bounds.t,y-d);bounds.b=Math.max(bounds.b,y+d);}
 const blocks=spiritHUD244(w,h),over=(b,dx,dy)=>b.l<bounds.r+dx&&b.r>bounds.l+dx&&b.t<bounds.b+dy&&b.b>bounds.t+dy;
 if(!blocks.some(b=>over(b,0,0)))return out;const X=new Set([0]),Y=new Set([0]);for(const b of blocks){X.add(b.r-bounds.l+5);X.add(b.l-bounds.r-5);Y.add(b.b-bounds.t+5);Y.add(b.t-bounds.b-5);}let best=null;for(const dx of X)for(const dy of Y){if(bounds.l+dx<4||bounds.r+dx>w-4||bounds.t+dy<4||bounds.b+dy>h-4||blocks.some(b=>over(b,dx,dy)))continue;const cost=Math.abs(dx)+Math.abs(dy)*1.2+(bounds.r+dx>w*.62?1000:0);if(!best||cost<best.cost)best={dx,dy,cost};}
 if(best)for(const o of arr){o.x+=best.dx/z;o.y+=best.dy/z;}return out;};
const oldSpirit97=window.drawSpirits97;
function spiritDraw244(z){if(!E.SPIRIT97_KEYS.some(k=>G.spiritRank31(a,k)))return 0;if(!loadImage102(atlas97).naturalWidth)return 0;let count=0;for(const [i,key] of E.SPIRIT97_KEYS.entries()){const lv=G.spiritRank31(a,key);if(!lv)continue;count++;const o=spiritPositions112.get(key);if(!o)continue;const q=s.spirits97?.[key],valid=q&&q.epoch===s.epoch,casting=valid&&s.tick<=q.impact85+22,pose=spiritPose244(key,q,o),ox=pose.x,oy=pose.y,d=pose.d;const custom=loadImage102(spiritSprite213[key]);if(custom?.naturalWidth){if(art214Enabled&&casting){const f=Math.max(0,Math.min(1,(s.tick-q.cast85)/Math.max(1,q.impact85-q.cast85))),pulse=Math.sin(Math.PI*f),recover=Math.max(0,1-(s.tick-q.impact85)/22),dd=d*(1+.13*pulse+.07*(f===1?recover:0)),lift=d*.12*pulse;ctx.drawImage(custom,ox-dd/2,oy-dd/2-lift,dd,dd);visual214.casts++;}else{const dd=d*(casting?1.08:1);ctx.drawImage(custom,ox-dd/2,oy-dd/2,dd,dd);}}else ctx.drawImage(atlas97,(key==='time'?4:key==='guard'?3:i)*256,(casting?1:0)*256,256,256,ox-d/2,oy-d/2,d,d);
 spiritCue224(key,q,pose,z);castCue234(key,q,z);if(!fx||!valid)continue;const f=Math.min(1,Math.max(0,(s.tick-q.cast85)/(q.impact85-q.cast85))),kind=spiritArt237(q,'sp97_'+key),point=pendingPoint237(q);
 if(f<1&&point){const top=key==='earth'&&(q.effect==='rock'),sx=top?point.x+35/z:ox,sy=top?(cam?-cam.y/z:point.y-240/z):oy,x=sx+(point.x-sx)*f,y=sy+(point.y-sy)*f;const asset=key==='wind'?'sp97_slash':key==='holy'?'sp97_light':key==='dark'?'sp97_void':kind;sprite90(asset,x,y,48*fxUnit169(z),48*fxUnit169(z),f,0,.9);}
 if(f>=1&&persistent237(q)&&s.tick-q.impact85>24){const rr=Math.max(44*fxUnit169(z),Math.min(150*fxUnit169(z),q.radius*2));const p=groundCast244(q)||q;sprite90(kind,p.x,p.y,rr,rr,(s.tick%100)/100,0,.42);radiusCue169(p.x,p.y,q.radius,z,.12);}}
 if(fx&&(s.holy97Until>s.tick||s.guard189Until>s.tick)){const root=archerRoot34(false,z),holy=s.holy97Until>s.tick,guard=s.guard189Until>s.tick;if(holy)sprite90('sp97_holy',root.x+185*root.sc,root.y+145*root.sc,88/z,88/z,(s.tick%120)/120,0,.58);if(guard)sprite90('sp213_guardBless',root.x+185*root.sc,root.y+145*root.sc,holy?110/z:92/z,holy?110/z:92/z,(s.tick%100)/100,0,.46);}return count;}
if(typeof oldSpirit97==='function')drawSpirits97=function(z){return on('sprites')?spiritDraw244(z):oldSpirit97(z);};

// ---------- 데미지 숫자 ----------
const Nn=M.numbers;function layout(txt,st){const ks=Nn.glyphs,arr=[];let x=0;for(const ch of splitGlyph(txt)){const g=ks[ch];if(!g)return null;arr.push([g,x]);x+=g.advance+(Nn.tracking||0);}return {arr,w:x};}
const long=Object.keys(Nn?.glyphs||{}).filter(k=>k.length>1).sort((a,b)=>b.length-a.length);
function splitGlyph(t){const o=[];for(let i=0;i<t.length;){const L=long.find(k=>t.startsWith(k,i));if(L){o.push(L);i+=L.length;}else o.push(t[i++]);}return o;}
textMetric113=function(txt,font,color,crit){if(!on('numbers')||!Nn||!Object.values(Nn.styles).every(v=>ok(v.im)))return O.textMetric113(txt,font,color,crit);const sz=Math.round(font/2)*2,key='#'+[txt,sz,color,crit].join('|');let q=textMetrics113.get(key);if(q)return q;const L=layout(txt);if(!L)return O.textMetric113(txt,font,color,crit);const k=sz/Nn.capHeight*.80;q={key,txt,sz,color,crit,studio:L,k,w:Math.ceil(L.w*k+14),h:sz+12};if(textMetrics113.size>=768)textMetrics113.delete(textMetrics113.keys().next().value);textMetrics113.set(key,q);return q;};
const styleOf=q=>{const st=Nn.colorStyle||{};return Nn.styles[q.crit?'critical':st[q.color]||'element']||Nn.styles.normal;};
textRaster113=function(q){if(!q.studio)return O.textRaster113(q);let v=textCache26.get(q.key);if(v)return v;const st=styleOf(q),cv=document.createElement('canvas');cv.width=q.w*2;cv.height=q.h*2;const c=cv.getContext('2d');c.scale(2,2);c.imageSmoothingQuality='high';const base=q.h/2+Nn.capHeight*q.k/2;
 const paint=(row)=>{for(const [g,x] of q.studio.arr)if(g.w)c.drawImage(st.im,g.x,g.y+row*Nn.layerHeight,g.w,g.h,7+(x+g.bx)*q.k,base+g.by*q.k,g.w*q.k,g.h*q.k);};
 if(st.tint){paint(1);c.globalCompositeOperation='source-in';c.fillStyle=q.color;c.fillRect(0,0,q.w,q.h);c.globalCompositeOperation='multiply';const t=document.createElement('canvas');t.width=cv.width;t.height=cv.height;const main=c.canvas,tc=t.getContext('2d');tc.scale(2,2);tc.imageSmoothingQuality='high';for(const [g,x] of q.studio.arr)if(g.w)tc.drawImage(st.im,g.x,g.y+Nn.layerHeight,g.w,g.h,7+(x+g.bx)*q.k,base+g.by*q.k,g.w*q.k,g.h*q.k);c.drawImage(t,0,0,q.w,q.h);c.globalCompositeOperation='destination-in';c.drawImage(t,0,0,q.w,q.h);c.globalCompositeOperation='destination-over';paint(0);c.globalCompositeOperation='source-over';}
 else{paint(0);paint(1);}
 const bytes=cv.width*cv.height*4;while(textCache26.size&&(textCache26.size>=320||bitmapBytes113+bytes>12*1048576)){const k=textCache26.keys().next().value;bitmapBytes113-=textCache26.get(k).bytes;textCache26.delete(k);}v={cv,w:q.w,h:q.h,bytes};textCache26.set(q.key,v);bitmapBytes113+=bytes;return v;};

// ---------- 배경 ----------
let bgCv=null,bgK='';
backdrop=function(w,h){const world=Math.min(5,Math.ceil(s.config.wave/100)),q=on('background')&&Object.values(M.backgrounds||{}).find(b=>b.world===world&&live(b));if(!q||!ok(q.im))return O.backdrop(w,h);const boss=!!s.config.boss,key=[q.id,canvas.width,canvas.height,boss,low].join('/');if(bgCv&&bgK===key)return bgCv;bgK=key;bgCv=document.createElement('canvas');bgCv.width=canvas.width;bgCv.height=canvas.height;const c=bgCv.getContext('2d');c.imageSmoothingQuality=low?'low':'high';c.drawImage(q.im,0,0,bgCv.width,bgCv.height);if(boss){c.fillStyle='#3a163048';c.fillRect(0,0,bgCv.width,bgCv.height);}return bgCv;};

// ---------- 장비 외형: 빈 등급 슬롯(9번)을 그리는 동안만 바꿔 끼운다 ----------
let helperDraw=false;visualArcher=function(t,h=false){helperDraw=h;try{return O.visualArcher(t,h);}finally{helperDraw=false;}};
renderArcher=function(P){if(!on('gear')||helperDraw)return O.renderArcher(P);const keep={...equip},im={},b9=BOW58['9'];for(const g of Object.values(M.gear||{})){if(!live(g)||!ok(g.im))continue;im[g.slot]=imgs[g.slot+'9'];imgs[g.slot+'9']=g.im;equip[g.slot]=9;if(g.slot==='bow')BOW58['9']={size:[g.w,g.h],pivot:g.pivot,scale:g.scale,tips:g.tips};}
 try{return O.renderArcher(P);}finally{for(const k in im)imgs[k+'9']=im[k];BOW58['9']=b9;Object.assign(equip,keep);}};

// ---------- 검수 오버레이 ----------
function drawContacts(z){ctx.save();for(const q of S.log.slice(-40)){const m=s.slots[q.id],a=1-(s.tick-q.tick)/60;if(!m||a<=0||a>1)continue;ctx.globalAlpha=a;ctx.lineWidth=2/z;ctx.strokeStyle='#ff3df2';ctx.beginPath();ctx.arc(m.x+q.contact.x,m.y+q.contact.y,5/z,0,7);ctx.stroke();ctx.strokeStyle='#28e5ff';ctx.beginPath();ctx.arc(m.x+q.enginePoint.x,m.y+q.enginePoint.y,3/z,0,7);ctx.stroke();}ctx.restore();}
function overlay(){const z=cam?.z;if(!z||!(S.debug.collider||S.debug.mask||S.debug.ground))return;const alpha=Math.min(1,acc/10);ctx.save();ctx.translate(cam.x,cam.y);ctx.scale(z,z);for(const m of s.slots){if(!m.alive)continue;const x=m.px+(m.x-m.px)*alpha,y=m.py+(m.y-m.py)*alpha;
  if(S.debug.mask){const b=bodyOf(m);if(b?.mask){ctx.fillStyle='#ffe60055';const w=Math.abs(b.kx)/N,h=b.ky/N;for(let v=0;v<N;v++)for(let u=0;u<N;u++)if(b.mask.bits[v*N+u]){const p=worldPoint244(b,((u+.5)/N-b.ax)*b.kx,((v+.5)/N-b.ay)*b.ky);ctx.fillRect(x+p.x-w/2,y+p.y-h/2,w,h);}}}
  if(S.debug.collider){ctx.strokeStyle='#28e5ff';ctx.lineWidth=1.6/z;ctx.beginPath();ctx.ellipse(x,y+engineOffset(m),m.radius*(s.config.growth?.58:1),m.radius*(s.config.growth?.64:1),0,0,7);ctx.stroke();}
  if(S.debug.ground){ctx.strokeStyle='#ff9b2f';ctx.lineWidth=2/z;ctx.beginPath();ctx.moveTo(x-18/z,y+m.radius);ctx.lineTo(x+18/z,y+m.radius);ctx.stroke();}}
 ctx.restore();}
render=function(now){frameNo++;const r=O.render(now);if(S.enabled)overlay();return r;};
S.reset=()=>{queue.length=0;fly.clear();hitDir.clear();S.log.length=0;S.stats={hits:0,tipErrMax:0};bgK='';arrowTex.clear();textMetrics113.clear();textCache26.clear();bitmapBytes113=0;bgKey='';};
S.set=(k,v)=>{if(k==='enabled')S.enabled=v;else S.flags[k]=v;bgK='';bgKey='';textMetrics113.clear();textCache26.clear();bitmapBytes113=0;fly.clear();queue.length=0;};
S.reload=async m=>{for(const k of ['sprites','vfx','arrows','gear','backgrounds'])for(const [id,q] of Object.entries(m[k]||{})){const old=M[k][id]||{};q.im=q.image?load(q.image):old.im;M[k][id]=q;}if(m.numbers){Object.assign(M.numbers,m.numbers);for(const st of Object.values(M.numbers.styles))st.im=load(st.image);}await Promise.all(waits);cells.clear();cellBytes=0;masks.clear();S.reset();};
console.info('[studio] 어댑터 활성:',Object.keys(M.sprites||{}).length,'스프라이트');
})();
