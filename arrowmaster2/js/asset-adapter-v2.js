/* 신궁 키우기 II · Asset Studio 렌더 어댑터 v2
 * 본편 245차의 어댑터를 이어받아 확장했다. 본편 JS 는 수정하지 않고 game-ui.js 뒤에 로드되어 화면 함수만 감싼다.
 * 전투 상태(s, a)는 읽기만 한다. 피해/재화/RNG/저장에 쓰는 코드는 없다.
 * 적용 순서: 정식 신규 에셋(studio2) → 본편의 기존 에셋(studio, retouch) → 본편 원본 그림
 * 끄기: 주소에 ?studio=off  또는  SingungStudio.enabled=false */
(function(){
'use strict';
if(window.SingungStudio){console.warn('[studio] 어댑터가 이미 등록되어 있어 건너뜀');return;}
const VERSION=2,M1=window.SINGUNG_STUDIO_MANIFEST,M2=window.SINGUNG_STUDIO_MANIFEST2,okOld=M1?.schema==='singung2.manifest/1',okNew=M2?.schema==='singung2.manifest/2'&&M2.adapter===VERSION;
if(M2&&!okNew)console.warn('[studio] 신규 manifest 형식이 어댑터 v'+VERSION+' 와 맞지 않아 사용하지 않음:',M2.schema,M2.adapter);
if(!okOld&&!okNew){console.warn('[studio] manifest 없음 · 기존 렌더 유지');return;}
const query=new URLSearchParams(location.search),BASE='./assets/studio/',KINDS=['sprites','vfx','arrows','gear','backgrounds'];
/** 기존 manifest 위에 신규를 얹는다. 같은 ID 는 신규 하나만 남아 중복 등록되지 않는다 */
function merge(o,n){const out={...(o||{}),...(n||{})};for(const k of KINDS){out[k]={};for(const [src,tag] of [[o,0],[n,1]])for(const [id,q] of Object.entries(src?.[k]||{}))out[k][id]={...q,base:src.base||BASE,formal:tag};}out.numbers=n?.numbers?{...n.numbers,base:n.base}:o?.numbers?{...o.numbers,base:o.base||BASE}:null;out.flags={...(o?.flags||{}),...(n?.flags||{})};return out;}
let M=merge(okOld?M1:null,okNew?M2:null);
const S=window.SingungStudio={version:VERSION,manifest:M,source:{old:okOld,new:okNew,build:M2?.build||null},enabled:query.get('studio')!=='off',flags:{sprites:true,contact:true,arrows:true,vfx:true,numbers:true,background:true,gear:false,wear:true,...(M.flags||{})},
 debug:{collider:false,mask:false,contact:false,ground:false,fx:false},log:[],stats:{hits:0,tipErrMax:0},ready:null};
if(query.get('studioGear')==='on')S.flags.gear=true;
const on=f=>S.enabled&&S.flags[f];
// ---------- 자산 로드 (실패한 자산은 조용히 기존 그래픽으로 되돌아간다) ----------
const img={},waits=new Set();
function load(file,base){const path=(base||BASE)+file+(M2?.build==='yar312-arrow-vfx'&&/^yar28[34]_.*\.webp$/.test(file)?'?v=312':'');if(img[path])return img[path];const im=new Image();img[path]=im;
 let settle;const pending=new Promise(r=>{settle=r;});waits.add(pending);
 const finish=success=>{waits.delete(pending);im.onload=null;im.onerror=null;settle(success);};
 im.onload=()=>finish(true);im.onerror=()=>{console.warn('[studio] 이미지 실패, 기존 에셋 사용:',path);finish(false);};im.src=path;return im;}

const ok=im=>!!im&&im.complete&&im.naturalWidth>0,live=q=>q&&q.enabled!==false;
// 몬스터·정령·속성 이펙트·배경은 쓸 때 부른다. 화살과 기본 타격만 시작할 때 준비한다
const EAGER=q=>!q.element&&!q.gameKey&&!q.world;
for(const k of KINDS)for(const q of Object.values(M[k]))if(q.image&&EAGER(q))q.im=load(q.image,q.base);
if(M.numbers)for(const st of Object.values(M.numbers.styles))st.im=load(st.image,M.numbers.base);
S.ready=Promise.all(waits);
const O={};for(const k of ['sprite','drawDeath21','drawBossDeath29','bodyBounds42','flightShape31','arrowTexture27','drawEmbedded21','events','record90','drawFx90','drawParticle','textMetric113','textRaster113','backdrop','drawSpirits38','drawSpiritZone31','renderArcher','visualArcher','render','impactAge','drawPart','shin','bracer','flexBow','stringGeometry'])O[k]=window[k];
S.original=O;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t;

// ---------- 스프라이트 조회 ----------
let idx=null;
/** 게임 키 → 후보 목록. 정식 신규, 정식 기존, 임시 보정본 순서 */
function index(){if(idx)return idx;idx={map:new Map(),spirit:new Map()};const rank=q=>q.retouch245?2:q.formal?0:1;
 for(const q of Object.values(M.sprites).sort((a,b)=>rank(a)-rank(b))){const g=q.gameKey;if(!g)continue;if(g.type==='spirit'){if(!idx.spirit.has(g.key))idx.spirit.set(g.key,q);continue;}const k=g.type==='family'?'f'+g.world+':'+g.family:g.type==='worldStatic'?'w'+g.world+':'+g.key:g.type==='slime'?'s'+g.color:'k'+g.key;(idx.map.get(k)||idx.map.set(k,[]).get(k)).push(q);}return idx;}
const SLIME=['green','blue','fire','crystal'];
function listFor(wave){if(wave>200)return index().map.get('f'+Math.ceil(wave/100)+':'+(Math.floor(((wave-1)%100)/10)+1));const key=E.WORLD[wave-1]?.key,ordinary=index().map.get(key==='slime'?'s'+SLIME[(wave-1)%4]:'k'+key)||[],special=index().map.get('w'+Math.ceil(wave/100)+':'+key)||[];return [...special,...ordinary];}
function need(q){if(!q.im){q.im=load(q.image,q.base);trim(q);}q.used=frameNo;return ok(q.im);}
/** 해제 기준: 최근에 안 쓴 몬스터 아틀라스는 4장까지만 남긴다(2048px 아틀라스 1장 ≈ 9MB) */
function trim(keep){const l=Object.values(M.sprites).filter(q=>q.im&&q.im.complete&&q!==keep&&q.gameKey?.type!=='spirit').sort((a,b)=>(b.used||0)-(a.used||0));for(const q of l.slice(4))if(frameNo-(q.used||0)>120){const path=(q.base||BASE)+q.image,im=q.im;q.im=null;
 if(img[path]===im&&!Object.values(M.sprites).some(v=>v.im===im))delete img[path];}}

const staticPreview257=q=>!!(q.previewOnly256||q.previewOnly257);
const independentPose259=q=>!!(q.previewMotion258||q.previewMotion259||q.previewMotion260||q.previewMotion261||q.previewMotion262||q.previewMotion263||q.previewMotion264||q.previewMotion265||q.previewMotion266||q.previewMotion267||q.previewMotion268||q.previewMotion269||q.previewMotion270||q.previewMotion271||q.previewMotion272||q.previewMotion273||q.previewMotion274||q.previewMotion275||q.previewMotion276||q.previewMotion277||q.previewMotion278||q.previewMotion279||q.previewMotion280||q.previewMotion281);
// Y290: validated independent art is the default. Explicit art282=off restores legacy selection.
const defaultArt290=query.get("art282")!=="off"&&query.get("artStatic")!=="on";
const pack281=defaultArt290||query.get("art282")==="on"||query.get("art281")==="on";
const pack280=pack281||query.get("art280")==="on";
const pack279=pack280||query.get("art279")==="on";
const pack278=pack279||query.get("art278")==="on";
const pack277=pack278||query.get("art277")==="on";
const pack276=pack277||query.get("art276")==="on";
const pack275=pack276||query.get("art275")==="on";
const pack274=pack275||query.get("art274")==="on";
 const pack273=pack274||query.get("art273")==="on";
const pack272=pack273||query.get("art272")==="on";
const pack271=pack272||query.get("art271")==="on";
const pack270=pack271||query.get("art270")==="on";
const pack269=pack270||query.get("art269")==="on";
const pack268=pack269||query.get("art268")==="on";
const pack267=pack268||query.get("art267")==="on";
const pack266=pack267||query.get("art266")==="on";
const staticAll267=query.get("artStatic")==="on";
const pack265=pack266||query.get("art265")==="on";
const pack264=pack265||query.get("art264")==="on";
const pack263=pack264||query.get("art263")==="on";
const pack262=pack263||query.get("art262")==="on";
const pack261=pack262||query.get("art261")==="on";
const pack260=pack261||query.get("art260")==="on";
const spread260=pack260&&query.get("hitSpread")!=="off"||query.get("hitSpread")==="on";
const previewAllowed257=q=>(!q.previewMotion281||pack281)&&(!q.previewMotion280||pack280)&&(!q.previewMotion279||pack279)&&(!q.previewMotion278||pack278)&&(!q.previewMotion277||pack277)&&(!q.previewMotion276||pack276)&&(!q.previewMotion275||pack275)&&(!q.previewMotion274||pack274)&&(!q.previewMotion273||pack273)&&(!q.previewMotion272||pack272)&&(!q.previewMotion271||pack271)&&(!q.previewMotion270||pack270)&&(!q.previewMotion269||pack269)&&(!q.previewMotion268||pack268)&&(!q.previewMotion267||pack267)&&(!q.previewMotion266||pack266)&&(!q.previewMotion265||pack265)&&(!q.previewMotion264||pack264)&&(!q.previewMotion263||pack263)&&(!q.previewMotion262||pack262)&&(!q.previewMotion261||pack261)&&(!q.previewMotion260||pack260)&&(!q.previewMotion259||pack260||query.get("art259")==="on")&&(!q.previewMotion258||pack260||query.get("art258")==="on")&&(!q.previewOnly256||staticAll267||query.get("art256")==="on")&&(!q.previewOnly257||staticAll267||query.get("art257")==="on");
function eligible261(q,boss){return live(q)&&previewAllowed257(q)&&!(q.normalOnly&&boss&&!(defaultArt290&&q.bossReuse290))&&!(q.bossOnly&&!boss);}
// Y292: cache immutable route ordering, not image readiness or eligibility.
const routeCache292=new Map();
function ordered290(wave,boss){
 const key=wave*2+(boss?1:0);if(routeCache292.has(key))return routeCache292.get(key);
 const l=listFor(wave)||[],rank=q=>q.bossOnly&&independentPose259(q)?0:q.bossReuse290?1:2;
 const out=boss&&defaultArt290?[...l].sort((a,b)=>rank(a)-rank(b)):l;
 if(Number.isInteger(wave)&&wave>=1&&wave<=500)routeCache292.set(key,out);return out;}

function assetFor(m){
 if(!on('sprites')||m.bonus||treasure104(m))return null;const boss=!!(m.visualBoss??s.config.boss),l=ordered290(m.wave,boss);
 for(const q of l){if(!eligible261(q,boss))continue;if(need(q))return q;if(q.im.complete)continue;/* 로딩 실패 → 다음 후보 */}
 return null;}
/** 다음에 나올 몬스터를 미리 불러 교체 순간의 깜박임을 줄인다 */
S.assetForQA=m=>assetFor(m)?.id||null;
S.assetCandidates261=(wave,boss)=>ordered290(wave,!!boss).filter(q=>eligible261(q,!!boss)).map(q=>q.id);
S.hasBossDeath290=wave=>on('sprites')&&defaultArt290&&ordered290(wave,true).some(q=>eligible261(q,true)&&independentPose259(q)&&q.clips.death?.length);
let warmed='';function warm(){const w=s?.config?.wave|0,key=w+':'+(s.config.boss?1:0)+':'+KEYS.map(k=>G.spiritRank31(a,k)?1:0).join('');if(key===warmed||!w)return;warmed=key;for(const x of [w,w+1,w+3])if(x<=500){const list=ordered290(x,!!s.config.boss);const q=list.find(q=>eligible261(q,!!s.config.boss));if(q)need(q);const next=ordered290(x,false).find(q=>eligible261(q,false));if(next&&next!==q)need(next);}for(const k of KEYS)if(G.spiritRank31(a,k)){warm287(k);spiritAsset(k);for(const q of Object.values(M.vfx))if(q.element===k)V(q.id);}if(a.nodes?.[312])V('fx_fire_hit');if(a.nodes?.[314])V('fx_ice_hit');if(a.nodes?.[313]){V('fx_shock_beam');V('fx_shock_hit');}}
S.prefetch=async()=>{warmed='';warm();await Promise.all(waits);};
S.memory=()=>({cellMiB:+(cellBytes/1048576).toFixed(2),masks:masks.size,fly:fly.size,queue:queue.length,log:S.log.length,arrowTex:arrowTex.size,atlases:Object.values(M.sprites).filter(q=>q.im).length,images:Object.keys(img).length,pendingImages:waits.size});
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
// Timing table is compiled once per manifest sprite; separate boss idle timing leaves walk untouched.
const clipCache292=new WeakMap();
function timing292(q,c){let map=clipCache292.get(q);if(!map){map=new Map();clipCache292.set(q,map);}if(map.has(c))return map.get(c);
 const L=c==='bossIdle290'?q.bossIdle290:q.clips[c];if(!L?.length){map.set(c,null);return null;}
 let total=0;const end=L.map((i,j)=>total+=(c==='bossIdle290'&&q.bossIdleMs292?.[j])||q.frames[i].durationMs);
 const v={L,end,total};map.set(c,v);return v;}
function clipFrame(q,clip,ms,loop){const v=timing292(q,clip);if(!v)return null;const {L,end,total}=v;
 const u=loop?((ms%total)+total)%total:Math.min(ms,total-.01);for(let j=0;j<L.length;j++)if(u<end[j])return L[j];return L[L.length-1];}
const clipMs=(q,c)=>timing292(q,c)?.total||0;
const facing=new WeakMap(),hitAnim=new WeakMap(),hitDir=new Map();
function faceOf(m,boss){let d=boss?-1:Math.abs(m.vx||0)>.01?Math.sign(m.vx):0,p=facing.get(m);if(!d)d=p?.gen===m.gen?p.d:-1;facing.set(m,{gen:m.gen,d});return d;}
function xform(q,m,boss){const r=visualRadius26(m,boss),k=2*r/q.refSize,d=faceOf(m,boss);return {r,k,f:d*(q.nativeFacing||-1),d};}
function hoverLift(q,m,t,r){return q.hover?(Math.sin(t*3.4+m.id*1.9)*.5+.5)*r*.10:0;}
let atImpact=false;
function liveFrame(q,m,t,boss){
 if(staticPreview257(q))return {f:0};
 const h=hitFlash.get(m.id);let st=hitAnim.get(m);const hm=clipMs(q,'hit');
 if(h?.gen===m.gen&&fx){if(!st||st.gen!==m.gen||h.tick-st.at>=(boss?42:22)){if(s.tick-h.tick<4&&!(atImpact&&h.tick>=s.tick)){st={gen:m.gen,at:h.tick};hitAnim.set(m,st);}}
  if(st?.gen===m.gen){const ms=(s.tick-st.at)*10;if(ms>=0&&ms<hm){const hd=hitDir.get(m.id),dir=hd?.gen===m.gen?hd.dir:1,behind=dir===faceOf(m,boss);let f=clipFrame(q,'hit',ms,false);if(behind&&!q.hitUseFullClip282&&!independentPose259(q))f=q.clips.hit[q.clips.hit.length-1];return {f,hit:1-ms/hm,dir};}}}
 /* 예측 중(lead): 이 화살보다 먼저 도착할 화살이 일으킬 피격 움찔을 미리 반영한다 */
 if(lead&&q.clips.hit){let a=Infinity,dv=1;for(const [k,v] of fly)if(k!==leadSeq&&v.mid===m.id&&v.mgen===m.gen&&v.hitAt>s.tick&&v.hitAt<=t*100&&v.hitAt<a){a=v.hitAt;dv=Math.sign(v.vx||1);}if(a<Infinity&&!(st?.gen===m.gen&&Math.ceil(a)-st.at<(boss?42:22))){const ms=(t*100-a)*10;if(ms<hm){let f=clipFrame(q,'hit',ms,false);if(dv===faceOf(m,boss)&&!q.hitUseFullClip282&&!independentPose259(q))f=q.clips.hit[q.clips.hit.length-1];return {f,hit:1-ms/hm,dir:dv};}}}
 if(boss&&q.clips.attack&&q.allowBossAttack255===true){/* 공격 주기도 접점 예측 시각(t)으로 계산해, 화살이 닿는 순간의 자세를 미리 맞힌다 */const T=t*100+m.id*97,per=620,u=(T%per)*10,am=clipMs(q,'attack');if(u<am&&T>per*.5)return {f:clipFrame(q,'attack',u,false)};}
 const moving=!boss&&Math.hypot(m.vx||0,m.vy||0)>.01&&!(m.freeze97Until>s.tick),slow=m.slowUntil>s.tick?.75:1;
 if(moving&&q.clips.walk)return {f:clipFrame(q,'walk',walkMs(q,m,t,slow),true)};
 return {f:clipFrame(q,boss&&defaultArt290&&q.bossIdle290?.length?'bossIdle290':'idle',t*1000+m.id*171,true)};}
const gait=new WeakMap();
/** 발 미끄러짐을 줄이기 위해 실제 이동 속도에 맞춰 걸음을 넘긴다(화면 값만) */
function walkMs(q,m,t,slow){const v=Math.hypot(m.vx||0,m.vy||0),rate=clamp(v/Math.max(1,(m.radius||30)*(q.stride||1.15)),.6,1.7)*slow;let g=gait.get(m);if(lead&&g?.gen===m.gen)return g.ms+(t-g.t)*1000*rate;if(!g||g.gen!==m.gen||t<g.t||t-g.t>.5){g={gen:m.gen,t,ms:g?.gen===m.gen?g.ms:m.id*171};gait.set(m,g);}g.ms+=(t-g.t)*1000*rate;g.t=t;return g.ms;}
function shadow(q,r,a=1,lift=0){ctx.fillStyle='#14263066';ctx.globalAlpha*=a;ctx.beginPath();ctx.ellipse(0,0,r*2*q.shadow[0]*(1-lift*.4),Math.max(2,r*2*q.shadow[1]*(1-lift*.4)),0,0,7);ctx.fill();}
function blit(q,f,k,flip,flash){if(!flash&&S.exact!==false&&blitExact(q,f,k,flip))return;const px=q.cell*k*cam.z*(canvas.height/Math.max(1,frameHeight37||canvas.clientHeight)),v=cellTex(q,f,!!flash,px);ctx.scale(flip,1);ctx.drawImage(v.cv,(v.l-q.anchor[0])*k,(v.t-q.anchor[1])*k,v.w*k,v.h*k);}
function drawLive(q,m,t,x,y,boss){
 const {r,k,f}=xform(q,m,boss),A=liveFrame(q,m,t,boss),lift=hoverLift(q,m,t,r);
 ctx.save();ctx.translate(x,y+m.radius);ctx.save();shadow(q,r,1,q.hover?lift/r*3:0);ctx.restore();if(boss){ctx.strokeStyle='#eac37c';ctx.lineWidth=1.6;ctx.beginPath();ctx.ellipse(0,0,r*2*q.shadow[0]*1.06,r*2*q.shadow[1]*1.15,0,0,7);ctx.stroke();}
 ctx.translate(0,-lift);if(A.hit&&!independentPose259(q))ctx.rotate(A.dir*A.hit*(boss?.025:.11));
 blit(q,A.f,k,f,flashFrost203===m||flashRigTarget103===m);ctx.restore();return true;}
function drawDead(q,m,t,z){
 const boss=!!m.visualBoss,p=clamp((s.tick-m.death)/50,0,1),{r,k,f,d}=xform(q,m,boss),dir=hitDir.get(m.id)?.gen===m.gen?hitDir.get(m.id).dir:1,fr=clipFrame(q,'death',p*clipMs(q,'death'),false),e=p*p*(3-2*p);
 const fade=clamp((1-p)*4,0,1),fall=staticPreview257(q)||independentPose259(q)||boss||q.origin?.startsWith('254 Blender independent pose render; 255')?0:dir*(q.death==='pose'?.10:dir===d?1.55:1.38)*Math.min(1,e*1.25),slide=staticPreview257(q)||independentPose259(q)?0:dir*r*.28*(1-(1-p)**2),hop=staticPreview257(q)||independentPose259(q)||q.hover?0:Math.sin(Math.min(1,p*2.2)*Math.PI)*r*.12;
 ctx.save();ctx.globalAlpha*=fade;ctx.translate(m.x+slide,m.y+m.radius);ctx.save();shadow(q,r,1-p*.4);ctx.restore();ctx.translate(0,-hop);ctx.rotate(fall);blit(q,fr,k,f,p<.05);
 ctx.restore();
 if(m.arrows?.length&&!low&&p<.8){ctx.save();ctx.globalAlpha*=fade;ctx.translate(m.x+slide,m.y+m.radius-hop);ctx.rotate(fall);drawEmbedded21(m.arrows,0,-m.radius,z);ctx.restore();}}
sprite=function(m,t,x,y){const q=S.enabled&&assetFor(m);if(q){const boss=!!((m.visualBoss??s.config.boss)&&!m.bonus);return void drawLive(q,m,t,x,y,boss);}return O.sprite(m,t,x,y);};
drawDeath21=function(m,t,z){const q=S.enabled&&assetFor(m);return q?drawDead(q,m,t,z):O.drawDeath21(m,t,z);};
drawBossDeath29=function(now,w,h){const b=bossDeath29,q=S.enabled&&b&&assetFor({...b.body,visualBoss:true});if(!q)return O.drawBossDeath29(now,w,h);const p=(now-b.at)/900;if(p>=1||s.config.boss){bossDeath29=null;return;}
 const r=Math.min(h*.19,w*.15),k=2*r/q.refSize,f=clipFrame(q,'death',p*clipMs(q,'death'),false),v=cellTex(q,f,p<.05,q.cell*k*1.5);ctx.save();ctx.globalAlpha=Math.min(1,(1-p)*4);ctx.translate(w*.74,h*.61);ctx.scale(-1*(q.nativeFacing||-1),1);ctx.drawImage(v.cv,(v.l-q.anchor[0])*k,(v.t-q.anchor[1])*k,v.w*k,v.h*k);ctx.restore();};
bodyBounds42=function(m,t,x,y,r,z){const q=S.enabled&&assetFor(m);if(!q)return O.bodyBounds42(m,t,x,y,r,z);const boss=!!((m.visualBoss??s.config.boss)&&!m.bonus),{k,f}=xform(q,m,boss),i=liveFrame(q,m,t,boss).f??q.clips.idle[0],b=q.frames[i].bbox,a=(b[0]-q.anchor[0])*k*f,c=(b[2]-q.anchor[0])*k*f;return {l:x+Math.min(a,c),r:x+Math.max(a,c),t:y+m.radius+((q.frames[i].anchors.damageLabel?.[1]??b[1])-q.anchor[1])*k,b:y+m.radius};};

// ---------- 시각 타격 마스크: 투명 여백을 제외한 실제 몸 픽셀 ----------
const masks=new Map(),N=64;
function finishMask(bits){let n=0,cx=0,cy=0;for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(bits[y*N+x]){n++;cx+=x+.5;cy+=y+.5;}if(n<20)return null;cx/=n;cy/=n;let vx=0,vy=0;for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(bits[y*N+x]){vx+=(x+.5-cx)**2;vy+=(y+.5-cy)**2;}return {bits,cx:cx/N,cy:cy/N,sx:Math.sqrt(vx/n)/N,sy:Math.sqrt(vy/n)/N};}
/** Y257: per-frame offline alpha mask, lazily decoded; no Canvas readback for studio atlases. */
function offlineMask257(q,i){
 const h=q.frameMasks257?.[i];if(typeof h!=='string'||h.length!==N*N/4)return null;
 const key='offline:'+q.id+':'+i;if(masks.has(key))return masks.get(key);
 const bits=new Uint8Array(N*N);
 for(let j=0;j<h.length;j++){const v=parseInt(h[j],16);if(!Number.isFinite(v))return null;for(let k=0;k<4;k++)bits[j*4+k]=(v>>(3-k))&1;}
 const out=finishMask(bits);if(masks.size>=256)masks.delete(masks.keys().next().value);masks.set(key,out);return out;
}
function maskFromImage(key,im,rects){if(masks.has(key))return masks.get(key);if(!ok(im))return null;let out=null;try{const cv=document.createElement('canvas');cv.width=cv.height=N;const c=cv.getContext('2d',{willReadFrequently:true}),bits=new Uint8Array(N*N).fill(1);for(const r of rects){c.clearRect(0,0,N,N);c.drawImage(im,...r,0,0,N,N);const d=c.getImageData(0,0,N,N).data;for(let i=0;i<N*N;i++)if(d[i*4+3]<150)bits[i]=0;}out=finishMask(bits);}catch(e){/* file:// 보안 제한 → 타원 대체 */}if(masks.size>=256)masks.delete(masks.keys().next().value);masks.set(key,out);return out;}
/** 몬스터의 시각 몸체: mask + (셀 정규화 좌표 u,v → 몬스터 중심 상대 월드좌표) */
// Y244: mirror the actual sprite transform, including current animation and facing.
// Cached alpha silhouettes are per frame, not an intersection of all walk poses.
let lead=0,leadSeq=-1;
function bodyOf(m){const boss=!!((m.visualBoss??s.config.boss)&&!m.bonus),q=assetFor(m),t=s.tick/100+lead;
 if(q){const {k,f,r,d}=xform(q,m,boss),A=liveFrame(q,m,t,boss),i=A.f??q.clips.idle[0],c=q.cell;
  const mask=offlineMask257(q,i)||maskFromImage('q:'+q.id+':'+i,q.im,[[i%q.cols*c,Math.floor(i/q.cols)*c,c,c]]);
  let fallback=null;if(!mask){const key='core:'+q.id;if(!masks.has(key)){const bits=new Uint8Array(N*N);q.coreMask.rows.forEach((row,y)=>{for(let x=0;x<N;x++)bits[y*N+x]=row.charCodeAt(x)===49?1:0;});masks.set(key,finishMask(bits));}fallback=masks.get(key);}
  return {q,d,frame:i,mask:mask||fallback,kx:c*k*f,ky:c*k,ax:q.anchor[0]/c,ay:q.anchor[1]/c,oy:m.radius-hoverLift(q,m,t,r),angle:A.hit&&!independentPose259(q)?A.dir*A.hit*(boss?.025:.11):0};}
 const r=visualRadius26(m,boss),key=E.WORLD[m.wave-1]?.key;
 if(!treasure104(m)&&!m.bonus&&m.wave>200){const {im,ww,hh}=frostSize54(m,r);if(ok(im)){const family=Math.floor(((m.wave-1)%100)/10),phase=t*(family===0||family===3?9:family===2||family===7?3.6:5.5)+m.id*2.19,walk=!boss&&m.slowUntil<=s.tick,bob=Math.sin(phase),impact=fx?impactAge(m):0,air=family===6||family===8||family===9,dir=boss?1:-Math.sign(m.vx||-1),lift=air?(bob*.5+.5)*r*.10:walk?Math.abs(bob)*r*.045:0;
  return {mask:maskFromImage(im.src,im,[[0,0,im.naturalWidth,im.naturalHeight]]),kx:ww*dir*(1+impact*.08),ky:hh*Math.max(.1,1-impact*.07),ax:.5,ay:1,oy:m.radius-lift};}}
 if(!m.bonus&&!treasure104(m)&&rigData29[key]&&ok(rigImages29[key])){const d=rigData29[key],im=rigImages29[key],c=d.cell*(d.rasterScale104||1),k=2*r/(d.unit||130),i=rigFrame29(m,t,boss);return {frame:i,rig:key,anc:M.legacyAnchors?.[key]?.[i],cellPx:c,mask:maskFromImage('rig:'+key+':'+i,im,[[i%d.cols*c,Math.floor(i/d.cols)*c,c,c]]),kx:d.cell*k*monsterFacing24(m,boss),ky:d.cell*k,ax:d.anchor[0]/d.cell,ay:d.anchor[1]/d.cell,oy:m.radius};}
 const ext=treasure104(m)?treasureImage104(m):extendedImgs[m.bonus==='material'?'goblin':m.bonus==='gold'?'':(fallbackRig29[key]||key)];
 const walk=!boss&&m.slowUntil<=s.tick,bob=Math.sin(t*(walk?7:3)+m.id*2.19),impact=fx?impactAge(m):0,strong=hitFlash.get(m.id)?.critical?1.7:1,dir=monsterFacing24(m,boss),sx=dir*(1+impact*.13*strong-bob*.025),sy=1-impact*.16*strong+bob*.035,oy=m.radius-r-(walk?Math.abs(bob)*r*.075:0)+r*sy;
 if(ok(ext)){const k=Math.min(2*r/ext.naturalWidth,2*r/ext.naturalHeight);return {mask:maskFromImage(ext.src,ext,[[0,0,ext.naturalWidth,ext.naturalHeight]]),kx:ext.naturalWidth*k*sx,ky:ext.naturalHeight*k*sy,ax:.5,ay:1,oy};}
 const sl=slimeImgs[(boss?'boss_':'normal_')+(m.bonus==='gold'?'fire':['green','blue','fire','crystal'][(m.wave-1)%4])]||slimeImgs.normal_green;if(ok(sl))return {mask:maskFromImage(sl.src,sl,[[0,0,sl.naturalWidth,sl.naturalHeight]]),kx:2*r*sx,ky:2*r*sy,ax:.5,ay:1,oy};
 return null;}
function worldPoint244(b,x,y){const c=Math.cos(b.angle||0),n=Math.sin(b.angle||0);return {x:x*c-y*n,y:x*n+y*c+b.oy};}
const hitAt=(b,x,y)=>{const c=Math.cos(b.angle||0),n=Math.sin(b.angle||0),Y=y-b.oy,u=(x*c+Y*n)/b.kx+b.ax,v=(-x*n+Y*c)/b.ky+b.ay;if(u<0||v<0||u>=1||v>=1)return 0;return b.mask.bits[Math.floor(v*N)*N+Math.floor(u*N)];};
function nearestMask244(b,x,y){if(hitAt(b,x,y))return {x,y};let best=null,D=Infinity;for(let v=0;v<N;v++)for(let u=0;u<N;u++)if(b.mask.bits[v*N+u]){const p=worldPoint244(b,((u+.5)/N-b.ax)*b.kx,((v+.5)/N-b.ay)*b.ky),d=(p.x-x)**2+(p.y-y)**2;if(d<D){best=p;D=d;}}return best||{x,y};}
const legacyPt=(b,k)=>{const v=b.anc?.[k];return v?worldPoint244(b,(v[0]/b.cellPx-b.ax)*b.kx,(v[1]/b.cellPx-b.ay)*b.ky):null;};
function bodyCenter(m){const b=bodyOf(m);if(!b?.mask)return {x:0,y:0};const L=legacyPt(b,'body');if(L)return nearestMask244(b,L.x,L.y);const A=b.q?.frames[b.frame]?.anchors.body,p=A?worldPoint244(b,(A[0]-b.q.anchor[0])*b.kx/b.q.cell,(A[1]-b.q.anchor[1])*b.ky/b.q.cell):worldPoint244(b,(b.mask.cx-b.ax)*b.kx,(b.mask.cy-b.ay)*b.ky);return nearestMask244(b,p.x,p.y);}
/** 엔진 충돌 타원 위 접점(ix,iy) → 화면에 보이는 몸의 접점. 비행 중 예측과 명중 이벤트가 같은 함수를 쓴다. */
// Y260: deterministic visual hit distribution. No engine RNG or damage changes.
// Four geometric regions, not semantic anatomical segmentation. Cache per decoded mask.
const regionCache260=new WeakMap();
function mix260(v){v=(v>>>0)||1;v=Math.imul(v^(v>>>16),0x7feb352d)>>>0;v=Math.imul(v^(v>>>15),0x846ca68b)>>>0;return (v^(v>>>16))>>>0;}
function regions260(K){
 let R=regionCache260.get(K);if(R)return R;
 let l=N,t=N,r=-1,b=-1;const all=[];
 for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(K.bits[y*N+x]){all.push(y*N+x);l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y);}
 const groups=[[],[],[],[]],w=Math.max(1,r-l),h=Math.max(1,b-t);
 for(const j of all){const x=j%N,y=Math.floor(j/N),u=(x-l)/w,v=(y-t)/h;
  if(v<.31)groups[0].push(j);
  else if(v>.72)groups[2].push(j);
  else{groups[1].push(j);if(u<.25||u>.75)groups[3].push(j);}
 }
 R={groups,all};regionCache260.set(K,R);return R;
}
// Y273: choose the same target cell across living poses, rather than re-randomizing
// on every walk/hit frame. Full per-frame masks remain authoritative for actual contact.
const stableRegions273=new WeakMap();
function stableMask273(b){
 const q=b?.q;if(!q||!independentPose259(q))return null;
 if(stableRegions273.has(q))return stableRegions273.get(q);
 const ids=[...new Set([...(q.clips.idle||[]),...(q.clips.walk||[]),...(q.clips.hit||[])])];
 const bits=new Uint8Array(N*N).fill(1);
 for(const i of ids){const K=offlineMask257(q,i);if(!K){stableRegions273.set(q,null);return null;}for(let j=0;j<bits.length;j++)bits[j]&=K.bits[j];}
 const out=bits.reduce((a,b)=>a+b,0)>=32?finishMask(bits):null;
 stableRegions273.set(q,out);return out;
}
function regionPoint260(b,seed){
 if(!b?.mask)return null;
 const R=regions260(pack273?(stableMask273(b)||b.mask):b.mask),v=mix260(seed),group=v%4,cells=R.groups[group].length?R.groups[group]:R.all;
 if(!cells.length)return null;
 const j=cells[mix260(v^0x9e3779b9)%cells.length],x=j%N,y=Math.floor(j/N);
 const pt=worldPoint244(b,((x+.5)/N-b.ax)*b.kx,((y+.5)/N-b.ay)*b.ky);
 return {...pt,region:group};
}
S.regionPoint260=(m,seed)=>regionPoint260(bodyOf(m),seed);
S.lightningPoint262=(m,seed)=>lightningPoint258(m,seed);
// Y263: unique mask cells per target within one event batch; visual only.
function lightningPoint263(m,seed,batch){
 const B=bodyOf(m);if(!B?.mask)return bodyCenter(m);
 const all=regions260(B.mask).all;if(!all.length)return bodyCenter(m);
 const key=m.id+':'+m.gen+':'+(B.q?.id||B.rig||'legacy')+':'+(B.frame??0);
 let used=batch.get(key);if(!used){used=new Set();batch.set(key,used);}
 if(used.size>=all.length)used.clear();
 let i=mix260(seed)%all.length;
 while(used.has(all[i]))i=(i+1)%all.length;
 const j=all[i];used.add(j);
 return worldPoint244(B,((j%N+.5)/N-B.ax)*B.kx,((Math.floor(j/N)+.5)/N-B.ay)*B.ky);
}
S.lightningBatch263=(m,seeds)=>{const batch=new Map();return seeds.map(seed=>lightningPoint263(m,seed,batch));};

function contactPoint(m,ix,iy,ang,seed){const b=bodyOf(m);if(!b?.mask)return {x:ix,y:iy};if(seed!==undefined){const pt=regionPoint260(b,seed);if(pt&&hitAt(b,pt.x,pt.y))return pt;}const K=b.mask,off=E.WORLD&&typeof m.radius==='number'?engineOffset(m):0,qn=clamp((iy-off)/(m.radius*.64),-1,1);
 const center=bodyCenter(m),cx=center.x,cy=center.y+qn*K.sy*Math.abs(b.ky)*.85,dx=Math.cos(ang),dy=Math.sin(ang),R=Math.max(Math.abs(b.kx),b.ky),st=R/96;
 if(b.anc){const p=legacyPt(b,Math.sign(dx||1)===Math.sign(b.kx)?'hitFront':'hitBack');if(p){const q=nearestMask244(b,p.x,p.y);/* 비행선에서 먼 기준점(공격 자세 등)은 쓰지 않고 몸 표면 탐색으로 */if(Math.abs((q.x-ix)*dy-(q.y-iy)*dx)<=R*.05)return q;}}
 if(b.q?.contactMode==='anchor'){const A=b.q.frames[b.frame].anchors,h=Math.sign(dx||1)===b.d?A.hitBack:A.hitFront;if(h){const p=worldPoint244(b,(h[0]-b.q.anchor[0])*b.kx/b.q.cell,(h[1]-b.q.anchor[1])*b.ky/b.q.cell),q=nearestMask244(b,p.x,p.y);/* 앵커가 화살 비행선에서 멀면(공격 자세 등) 비행선 위 몸 표면 탐색으로 넘어간다 */if(Math.abs((q.x-ix)*dy-(q.y-iy)*dx)<=R*.05)return q;}}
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
 if(!q){const c=releaseOffset32(p.kind==='helper',z,shotPitch31(p.releasePitch32??Math.atan2(p.vy,p.vx),p.seq),p),near=mainLaunch315(p)||(p.source!=='splitChild185'&&Math.hypot(p.px-176,p.py-258)<140);const src=near?null:nearMonster(p.px,p.py,60),bc=src&&bodyCenter(src);/* 분열/표식 화살은 부모가 맞은 몸에서 출발 */q={dx:near?c.dx:bc?.x||0,dy:near?c.dy:bc?.y||0,near,at:p.born,wx:0,wy:0};fly.set(p.seq,q);if(fly.size>600)fly.delete(fly.keys().next().value);/* 4초 이상 그려지지 않은 화살 기록은 정리 */if(fly.size>48&&p.seq%16===0)for(const [k,v] of fly)if(now-v.at>400)fly.delete(k);}
 const dt=clamp((now-q.at)/100,0,.25);q.at=Math.max(q.at,now);
 const T=p.exitX===undefined?targetOf(p,x,y,now):null;
 if(T){q.mid=T.m.id;q.mgen=T.m.gen;q.hitAt=now+T.h.t*100;leadSeq=p.seq;lead=Math.min(.3,Math.max(0,T.h.t-(s.tick-now)/100));q.regionSeed=spread260&&!p.pierceCount&&!p.pierced&&!p.pathPierce?mix260(Math.imul(p.seq+1,131)^Math.imul(T.m.id+1,977)^Math.imul(T.m.gen+1,8191)):undefined;const C=contactPoint(T.m,T.h.x,T.h.y,T.h.ang,q.regionSeed);lead=0;leadSeq=-1;const ex=C.x-T.h.x-q.dx,ey=C.y-T.h.y-q.dy,left=Math.max(T.h.t,0)+dt,sp=Math.hypot(ex,ey)/Math.max(left,.004),cap=q.near===false?v*4:p.pierceCount||p.pierced?v*(S.pierceBend??.8):v*.9,g=Math.min(1,cap/Math.max(sp,1e-6));
  if(dt>0){const u=Math.min(1,dt/Math.max(left,.004))*g;q.dx+=ex*u;q.dy+=ey*u;}q.wx=ex/Math.max(left,.02)*g;q.wy=ey/Math.max(left,.02)*g;}
 else if(dt>0){q.wx*=Math.exp(-dt*12);q.wy*=Math.exp(-dt*12);}
 out.x=q.sx=x+q.dx;out.y=q.sy=y+q.dy;out.angle=q.ang=Math.atan2(p.vy+q.wy,p.vx+q.wx);q.vx=p.vx+q.wx;q.vy=p.vy+q.wy;q.now=now;q.tid=T?T.m.id:-1;q.tt=T?T.h.t:-1;out.visible=true;window.YAR331?.launchAxis(out,p,z,alpha);
 if((p.pathPierce||p.pierced)&&p.pierceCount&&s.tick-p.born>25){const F=E.area(s.config.cap);if(x>F.right+45||y<F.top-55||y>F.bottom+55)out.visible=false;}
 return out;};

// ---------- 이벤트 좌표 정리: 이후의 파티클/숫자/박힌 화살/VFX 가 모두 같은 접점을 쓴다 ----------
const ground=m=>({x:m.x,y:m.y+(m.radius||22)});
const castGround244=new WeakMap();
function groundCast244(q){if(!q||!Number.isFinite(q.x)||!Number.isFinite(q.y))return null;let p=castGround244.get(q);if(!p){const m=nearMonster(q.x,q.y,12);p=m?{x:q.x,y:q.y+m.radius}:{x:q.x,y:q.y+20};castGround244.set(q,p);}return p;}
const pendingOld244=window.pendingPoint237;
if(typeof pendingOld244==='function')pendingPoint237=function(q){const p=pendingOld244(q);if(!on('contact')||!p)return p;const m=s.slots[q.ref?.id];if(tracking237.has(q.name)&&m?.alive&&m.gen===q.ref.gen){const b=bodyCenter(m);return {x:m.x+b.x,y:m.y+b.y};}if(persistent237(q)||['lava','meteor','storm'].includes(q.pattern85)||['zone','rock'].includes(q.effect))return groundCast244(q)||p;const n=nearMonster(p.x,p.y,8);if(n){const b=bodyCenter(n);return {x:p.x+b.x,y:p.y+b.y};}return p;};
function nearMonster(x,y,tol=2){let b=null,d=tol;for(const m of s.slots){if(m.x===undefined)continue;const q=Math.min(Math.hypot(m.x-x,m.y-y),Math.hypot((m.px??m.x)-x,(m.py??m.y)-y));if(q<=d){d=q;b=m;}}return b;}
// Y258: deterministic visual-only lightning spread, no engine RNG or extra particles.
function lightningPoint258(m,seed){
  const b=bodyOf(m);if(!b?.mask)return bodyCenter(m);
  const cells=regions260(b.mask).all;
  if(!cells.length)return bodyCenter(m);
  let v=(seed>>>0)||1;v=(Math.imul(v^(v>>>16),0x7feb352d))>>>0;v=(Math.imul(v^(v>>>15),0x846ca68b))>>>0;v=(v^(v>>>16))>>>0;
  const j=cells[v%cells.length],x=j%N,y=Math.floor(j/N);
  return worldPoint244(b,((x+.5)/N-b.ax)*b.kx,((y+.5)/N-b.ay)*b.ky);
 }
 let hitEpoch244=null,hitScene244=null;
events=function(){
 if(ready287&&on("sprites"))trackCasts();
 if(hitScene244!==s||hitEpoch244!==s.epoch){hitScene244=s;hitEpoch244=s.epoch;hitDir.clear();}
 if(on('contact')&&s.events.length){const bySeq=new Map();let visualOrdinal262=0;const lightningBatch=new Map();
  for(const e of s.events){if(e.type==='hit'&&!e.evaded&&e.damage>0){const m=s.slots[e.id];if(!m||m.gen!==e.gen)continue;
    if(e.impact){/* 접점은 맞기 직전 자세로: 이 명중이 일으킬 움찔은 아직 반영하지 않는다 */atImpact=true;const flight260=fly.get(e.seq),seed260=spread260&&flight260?.mid===m.id&&flight260?.mgen===m.gen?flight260.regionSeed:undefined;const C=contactPoint(m,e.impact.x,e.impact.y,e.impact.angle,seed260);e.engineImpact={x:e.impact.x,y:e.impact.y};e.impact={...e.impact,x:C.x,y:C.y};const wx=e.x+C.x,wy=e.y+C.y;if(!bySeq.has(e.seq))bySeq.set(e.seq,{x:wx,y:wy});if(Math.abs(Math.cos(e.impact.angle))>.1)hitDir.set(e.id,{dir:Math.sign(Math.cos(e.impact.angle)),tick:s.tick,gen:e.gen});
     const f=fly.get(e.seq);if(f?.sx!==undefined){const dt=(s.tick-f.now)/100;S.stats.hits++;/* 마지막으로 그린 화살촉을 남은 시간만큼 전진시킨 위치와 접점의 거리 */const V=Math.hypot(f.vx,f.vy)||1,ux=f.vx/V,uy=f.vy/V,X=wx-f.sx,Y=wy-f.sy,al=X*ux+Y*uy,pe=X*uy-Y*ux,over=al-clamp(al,0,V*dt),r=Math.hypot(over,pe),/* 마지막으로 그린 화살촉 → 이번 틱까지의 궤적 선분과 접점의 거리 */err={tick:s.tick,seq:e.seq,through:!!e.impact.through,kind:e.kind,id:e.id,errWorld:r,perpWorld:Math.abs(pe),cssPerWorld:cam?.z||1,gapTicks:s.tick-f.now,tid:f.tid,tt:f.tt,inside:S.hitMask(m,C.x,C.y),region260:C.region??null,enginePoint:e.engineImpact,contact:{x:C.x,y:C.y}};if(r>2/(cam?.z||1)){const u=clamp(al,0,V*dt),nx=f.sx+ux*u-e.x,ny=f.sy+uy*u-e.y;/* 명중 직전 방향 전환 등으로 접점이 튀면, 실제로 그려진 촉이 몸 안일 때 그 점을 접점으로 채택 */const B=bodyOf(m);let N=B?.mask&&nearestMask244(B,nx,ny);/* 피격 움찔 등으로 몸이 물러나 촉이 몸 밖이면, 비행선을 따라 몸 표면까지 이어서 꽂는다(비행선 밖으로 튀지 않게) */if(B?.mask&&!hitAt(B,nx,ny)){const R=Math.max(Math.abs(B.kx),B.ky),st=R/160;for(let d=st;d<R*.6;d+=st){const px=nx+ux*d,py=ny+uy*d;if(hitAt(B,px,py)){const deepX=px+ux*st,deepY=py+uy*st,x=hitAt(B,deepX,deepY)?deepX:px,y=hitAt(B,deepX,deepY)?deepY:py;if(pack273&&Math.hypot(x-nx,y-ny)>=r)break;err.marched=true;err.errBefore=r;err.jumpWorld=d;err.frameTravel=V/60;err.errWorld=pack273?Math.hypot(x-nx,y-ny):Math.max(0,d-V/60);err.perpWorld=0;err.inside=S.hitMask(m,x,y);e.impact.x=x;e.impact.y=y;err.contact={x,y};bySeq.set(e.seq,{x:e.x+x,y:e.y+y});N=null;break;}}}if(N){const D=Math.hypot(N.x-nx,N.y-ny);if(D<r){const x=N.x,y=N.y;err.snapped=true;err.errBefore=r;err.errWorld=D;err.inside=S.hitMask(m,x,y);e.impact.x=x;e.impact.y=y;err.contact={x,y};bySeq.set(e.seq,{x:e.x+x,y:e.y+y});if(e.impact.through&&D<12){/* 관통 화살은 다음 프레임부터 실제 접점을 지나는 선 위로 옮긴다 */f.dx+=N.x-nx;f.dy+=N.y-ny;}}}}S.stats.tipErrMax=Math.max(S.stats.tipErrMax,err.errWorld*err.cssPerWorld);S.log.push(err);if(S.log.length>4000)S.log.shift();}}
    else{const lightning=pack261&&(e.kind==='spiritShock'||e.kind==='bolt'),seed=lightning?mix260(Math.imul(s.tick+1,131)^Math.imul(m.id+1,977)^(pack262?Math.imul(++visualOrdinal262,8191):0)):0;const c=lightning?(pack263?lightningPoint263(m,seed,lightningBatch):lightningPoint258(m,seed)):bodyCenter(m);e.studioBase={x:e.x,y:e.y};e.x+=c.x;e.y+=c.y;e.ground=ground(m);}
    if(e.kind==='bolt')e.ground=ground(m);}}
  atImpact=false;for(const e of s.events){
   if(['explosion','ice','ember','chain'].includes(e.type)){e.engine={x:e.x,y:e.y};const hit=e.seq!==undefined&&bySeq.get(e.seq),m=nearMonster(e.x,e.y);
    if(e.path)e.path=e.path.map((q,i)=>{const n=nearMonster(q.x,q.y);if(!n)return {...q,gx:q.x,gy:q.y+22};const c=i===0&&hit?{x:hit.x-n.x,y:hit.y-n.y}:e.type==='chain'?(pack264?lightningPoint263(n,Math.imul(s.tick+1,131)+Math.imul(n.id+1,977)+i*41,lightningBatch):lightningPoint258(n,Math.imul(s.tick+1,131)+Math.imul(n.id+1,977)+i*41)):bodyCenter(n);return {x:n.x+c.x,y:n.y+c.y,gx:n.x,gy:n.y+n.radius};});
    if(hit){e.x=hit.x;e.y=hit.y;}else if(e.kind==='spiritFire'){const q=s.spiritZone31;if(q&&['lava','meteor'].includes(q.pattern85)){const p=groundCast244(q);if(p){e.x=p.x;e.y=p.y;}}else if(m){const c=bodyCenter(m);e.x=m.x+c.x;e.y=m.y+c.y;}}else if(m){const c=bodyCenter(m);e.x=m.x+c.x;e.y=m.y+c.y;}}
   else if(e.type==='spirit97'&&e.effect!=='buff'&&!support237.has(e.effect)){const zone=['zone','pull','push','slow','freeze','rock'].includes(e.effect)&&e.radius>80,m=nearMonster(e.x,e.y,4);if(!zone&&m){const c=bodyCenter(m);e.x=m.x+c.x;e.y=m.y+c.y;}else{const p=groundCast244(s.spirits97?.[e.key]);if(p){e.x=p.x;e.y=p.y;}else e.y+=m?m.radius:20;}}}}
 const big=new Set(s.events.filter(e=>e.type==='spirit97'&&FXMAP()[e.name]?.on==='body').map(e=>e.key));if(big.size)for(const e of s.events)if(e.type==='hit'&&big.has(elementOfHit(e.kind))){const g=s.events.find(v=>v.type==='spirit97'&&v.key===elementOfHit(e.kind));if(g&&Math.hypot(g.x-e.x,g.y-e.y)<14)e.studioSkip=true;}
 if(use288)collectImpact288();
 return O.events();};

// ---------- 화살 본체/궤적 ----------
const arrowTex=new Map();let arrowBytes310=0;
function arrowDef(kind){const A=M.arrows||{};return A[kind]||A[{spiritFire:'ember',burn:'ember',bolt:'chain',rain:'ice'}[kind]]||A.base;}
// Yar283: offline animated trails; one bounded overlay blit per visible arrow.
const arrowFx283Enabled=()=>query.get('fx283')!=='off'&&on('arrows')&&on('vfx')&&fx;
const baseArrowKinds283=new Set(['base','manual','extra','helper','burst','rapid']);
function arrowKind283(kind){return ['ice','ember','chain'].includes(kind)?kind:baseArrowKinds283.has(kind)?'base':null;}
const fx284Enabled=()=>arrowFx283Enabled()&&query.get('fx284')!=='off';
 const specialKinds284=new Set(['explosion','split','mark','pierce']);
 function animatedTrail283(kind){if(fx284Enabled()&&specialKinds284.has(kind)){const v=V('yar284_'+kind+'_trail');if(v)return v;}const k=arrowKind283(kind);return arrowFx283Enabled()&&k?V('yar283_'+k+'_trail'):null;}
 S.fx284Stats={trail:0,hit:0,area:0,pierce:0};
S.fx283Stats={trail:0,hit:0,residue:0,skipped:0};
S.drawArrowTrails283=function(arrows,alpha,z,w,h){
 if(!arrowFx283Enabled())return;
 const list=visualArrows28(arrows),cap=low?12:48;let drawn=0;
 for(let i=list.length-1;i>=0;i--){
  const p=list[i],kind=p.specialKind||p.kind,v=fx284Enabled()&&(p.pathPierce||p.pierced)&&baseArrowKinds283.has(kind)?(V('yar284_pierce_trail')||animatedTrail283(kind)):animatedTrail283(kind),q=arrowDef(kind);
  if(!v||!q||!ok(q.im))continue;
  if(plainArrow343(kind)&&!(p.pathPierce||p.pierced))continue;
   const a=flightShape31(p,alpha,z),px=a.x*z+cam.x,py=a.y*z+cam.y;
  if(!a.visible||px<-160||px>w+160||py<-160||py>h+160)continue;
  if(drawn>=cap){S.fx283Stats.skipped++;continue;}
  const zz=Math.max(.05,Math.round(z*20)/20),L=Math.max(49*zz,44)*(q.size||1.3)/z;
  const u=((s.tick+(p.seq||0)*3)%Math.round(rawMs(v)/10))/100;
  const sx=L*(kind==='base'||baseArrowKinds283.has(kind)?1.42:1.18)/v.cellW,sy=L*(kind==='ice'?.41:kind==='ember'?.49:kind==='chain'?.40:.30)/v.cellH;
  if(play(v,a.x,a.y,sx,sy,u,a.angle,low?.68:.92)){drawn++;S.fx283Stats.trail++;if(v.id.startsWith('yar284_'))S.fx284Stats.trail++;}
 }
};
arrowTexture27=function(p,z){const kind=p.specialKind||p.kind,q=on('arrows')&&arrowDef(kind);if(!q||!live(q)||!ok(q.im))return O.arrowTexture27(p,z);
 const arrow331=window.YAR331?.flightKind(p),span331=arrow331?Math.round(window.YAR331.span344(z,p)):0,zz=Math.max(.05,Math.round(z*20)/20),animated=animatedTrail283(kind),staticTrail=fx&&q.trail&&M.vfx[q.trail],staticReady=!!(staticTrail&&ok(staticTrail.im)&&live(staticTrail)),key=[q.id,zz,fx,low,!!animated,staticReady,arrow331,span331].join('/');let t=arrowTex.get(key);if(t){arrowTex.delete(key);arrowTex.set(key,t);return t;}
 const L=Math.max(49*zz,44)*(q.size||1.3)*1.2,k=L/q.length,tr=fx&&q.trail&&M.vfx[q.trail],TL=L*(q.trailLength||1.9),W=Math.ceil(Math.max(TL+L*.15,L,span331*1.1)+16),H=Math.ceil(Math.max(q.h*k,L*.42,span331*.26)+6),cv=document.createElement('canvas');cv.width=W*2;cv.height=H*2;const c=cv.getContext('2d');c.scale(2,2);c.imageSmoothingQuality='high';
 if(tr&&staticReady&&!animated&&!plainArrow343(kind)){const kx=TL/tr.cellW,ky=L*(q.trailWidth||.36)/tr.cellH;c.globalAlpha=q.trailAlpha??.8;c.drawImage(tr.im,W-8-(q.trailAtTip?0:L*.16)-tr.anchor[0]*kx,H/2-tr.anchor[1]*ky,tr.cellW*kx,tr.cellH*ky);c.globalAlpha=1;}
 if(arrow331)window.YAR331.shaft(c,arrow331,W-8,H/2,span331/166);else c.drawImage(q.im,W-8-q.anchors.tip[0]*k,H/2-q.anchors.tip[1]*k,q.w*k,q.h*k);t={cv,W,H,bytes:cv.width*cv.height*4};while(arrowTex.size&&(arrowTex.size>=80||arrowBytes310+t.bytes>8*1024*1024)){const k=arrowTex.keys().next().value;arrowBytes310-=arrowTex.get(k).bytes;arrowTex.delete(k);}if(t.bytes<=8*1024*1024){arrowTex.set(key,t);arrowBytes310+=t.bytes;}return t;};
drawEmbedded21=function(list,x,y,z){if(!on('arrows'))return O.drawEmbedded21(list,x,y,z);for(const ar of list){const alpha=typeof embeddedAlpha245==='function'?embeddedAlpha245(ar):clamp((95-(s.tick-(ar.born??s.tick-100)))/30,0,1);if(!alpha)continue;const q=arrowDef(ar.kind);if(!ok(q?.im)){O.drawEmbedded21([ar],x,y,z);continue;}const L=Math.max(37,33/z)*(q.size||1.3)*.82,k=L/q.length,cut=.17;// 촉은 몸 안에 묻힌 것으로 보고 잘라 그린다
  const age=s.tick-(ar.born??s.tick-99),wob=age<16?Math.sin(age*1.5)*.10*(1-age/16):0;ctx.save();ctx.globalAlpha*=alpha;ctx.translate(x+ar.x,y+ar.y);ctx.rotate(ar.angle+wob);ctx.drawImage(q.im,0,0,q.anchors.tip[0]-q.length*cut,q.h,-q.anchors.tip[0]*k+q.length*cut*k,-q.anchors.tip[1]*k,(q.anchors.tip[0]-q.length*cut)*k,q.h*k);ctx.restore();}};

// ---------- 이펙트 재생기: 시트 + Studio 조정값(tune) ----------
const queue=[],NO={};
const residue260=new Map();let residueScene260=null,residueEpoch260=null;
/** 쓸 수 있는 시트만 돌려준다. 아직 안 불렀으면 불러오고, 그동안은 null → 기존 이펙트 */
const V=n=>{const q=n&&M.vfx?.[n];if(!live(q))return null;if(!q.im&&q.image)q.im=load(q.image,q.base);return ok(q.im)?q:null;};
const tunedCache=new Map();
/** 색 조정은 시트에 한 번만 구워 둔다(매 프레임 필터 없음) */
function sheetOf(q){const T=q.tune;if(!T?.tint||!(T.tintStrength>0))return q.im;const key=q.id+T.tint+T.tintStrength;let v=tunedCache.get(q.id);if(v?.key===key)return v.cv;const cv=document.createElement('canvas');cv.width=q.im.naturalWidth;cv.height=q.im.naturalHeight;const c=cv.getContext('2d');c.drawImage(q.im,0,0);c.globalCompositeOperation='color';c.globalAlpha=Math.min(1,T.tintStrength);c.fillStyle=T.tint;c.fillRect(0,0,cv.width,cv.height);c.globalAlpha=1;c.globalCompositeOperation='destination-in';c.drawImage(q.im,0,0);tunedCache.set(q.id,{key,cv});return cv;}
const rawMs=q=>q.count*q.frameMs;
/** 한 번 재생하는 시트의 실제 길이(초) */
const fxLen=q=>{const T=q.tune||NO;return (T.durationMs>0?T.durationMs:rawMs(q)/(T.speed>0?T.speed:1))/1000;};
function play(q,x,y,sx,sy,age,ang=0,alpha=1,flip=1){
 const T=q.tune||NO,rate=q.loop?(T.speed>0?T.speed:1):rawMs(q)/1000/fxLen(q),i=Math.floor(age*1000*rate/q.frameMs),f=q.loop?((i%q.count)+q.count)%q.count:i;if(f<0||f>=q.count)return false;
 alpha*=T.alpha??1;if(T.fadeInMs>0)alpha*=clamp(age*1000/T.fadeInMs,0,1);if(T.fadeOutMs>0&&!q.loop)alpha*=clamp((fxLen(q)-age)*1000/T.fadeOutMs,0,1);if(alpha<=0)return false;
 const A=T.anchor||q.anchor,z=T.size>0?T.size:1,F=T.frames?.[f]||[0,0],im=sheetOf(q);ctx.save();ctx.globalAlpha*=Math.min(1,alpha);ctx.translate(x,y);if(ang)ctx.rotate(ang);ctx.translate(((T.offset?.[0]||0)+F[0])*Math.abs(sx),((T.offset?.[1]||0)+F[1])*Math.abs(sy));if(T.rotation)ctx.rotate(T.rotation*Math.PI/180);ctx.scale(sx*flip*z*(T.stretch>0?T.stretch:1),sy*z);
 const cut=[f%q.cols*q.cellW,Math.floor(f/q.cols)*q.cellH,q.cellW,q.cellH,-A[0],-A[1],q.cellW,q.cellH];ctx.drawImage(im,...cut);if(T.glow>0){ctx.globalCompositeOperation='lighter';ctx.globalAlpha*=Math.min(1,T.glow);ctx.drawImage(im,...cut);}ctx.restore();fx90Stats.draw++;return true;}
S.play=play;S.sheet=V;

// ---------- 정령 스킬 → 이펙트 표 (manifest.spiritFx). 두 속성 조합은 elements 에 속성을 두 개 적어 확장한다 ----------
const FXMAP=()=>M.spiritFx||NO,KEYS=['fire','shock','ice','poison','wind','earth','holy','dark','time','guard'];
const nameOf=c=>c?.name||c?.pattern85;
const castOf=k=>k==='fire'?s.spiritZone31:k==='shock'?s.spiritShock31:s.spirits97?.[k];
const elementOfHit=k=>k==='spiritFire'?'fire':k==='spiritShock'?'shock':k?.startsWith('spirit97_')?k.slice(9):null;
const lastCast=new Map();let castScene=null;
/** 엔진은 마지막 타격 직후 시전 정보를 지운다. 회복 동작과 잔상용으로 읽은 값만 따로 기억한다(엔진에는 쓰지 않음) */
function trackCasts(){if(castScene!==s){castScene=s;lastCast.clear();zones.clear();}
 for(const k of KEYS){const c=castOf(k);if(!c||c.epoch!==s.epoch)continue;const p=lastCast.get(k);if(!p||p.epoch!==s.epoch||p.cast85!==c.cast85)lastCast.set(k,{key:k,name:nameOf(c),effect:c.effect,x:c.x,y:c.y,cast85:c.cast85,impact85:c.impact85,epoch:c.epoch,radius:c.radius??c.radius85,src:c});else{p.x=c.x;p.y=c.y;}
  const S1=FXMAP()[nameOf(c)];if(S1?.zone&&s.tick>=c.impact85&&c.remaining>0){const g=groundCast244(c)||{x:c.x,y:c.y+20},end=c.next+(c.remaining-1)*(c.interval85||c.interval||50)+(S1.linger??22);const z=zones.get(k);if(!z||z.cast!==c.cast85)zones.set(k,{cast:c.cast85,spell:nameOf(c),sheet:S1.zone,alpha:S1.zoneAlpha??.82,x:g.x,y:g.y,r:c.radius85||c.radius||90,start:c.impact85,end,epoch:s.epoch});else z.end=end;}}}
const zones=new Map();
function drawZones(){for(const [k,z] of zones){if(z.epoch!==s.epoch||s.tick>=z.end||s.tick<z.start){zones.delete(k);continue;}const v=V(z.sheet);if(!v)continue;const t=(s.tick-z.start)/100,left=(z.end-s.tick)/100,q=z.r/v.groundRadius;if(!zone291(k,z,z.r,t,left,cam?.z||1,z.alpha))play(v,z.x,z.y,q,q,t,0,z.alpha*clamp(t/.16+.2,0,1)*clamp(left/.22,0,1));}}

// ---------- 타격/폭발/낙뢰 기록 ----------
function push(it){const cap=low?16:72;if(queue.length>=cap){const i=queue.findIndex(q=>q.small);queue.splice(i<0?0:i,1);}queue.push(it);fx90Stats.events++;}
record90=function(e){
 e=event287(e);
 if(!on('vfx')||!fx)return O.record90(e);
 // Yar284: special visuals only; keep damage and event scheduling intact.
 if(fx284Enabled()){
  if(e.type==='explosion'&&e.kind!=='spiritFire'&&V('yar284_explosion_area')){
   push({n:'yar284_explosion_area',x:e.x,y:e.y,radius:e.radius,born:s.tick,epoch:s.epoch,src:s});S.fx284Stats.area++;return;
  }
  const k=e.type==='hit'&&!e.evaded&&e.damage>0&&e.impact?(specialKinds284.has(e.kind)?e.kind:e.impact.through?'pierce':null):null;
  if(k&&V('yar284_'+k+'_hit')){
   const m=s.slots[e.id];
   push({n:'yar284_'+k+'_hit',small:true,px:k==='pierce'?88:84,x:e.x+e.impact.x,y:e.y+e.impact.y,id:e.id,gen:e.gen,mx:m?.x??e.x,my:m?.y??e.y,born:s.tick,epoch:s.epoch,src:s,ang:e.impact.angle||0});
   S.fx284Stats.hit++;if(k==='pierce')S.fx284Stats.pierce++;
   if(e.critical&&V('fx_crit'))push({n:'fx_crit',x:e.x+e.impact.x,y:e.y+e.impact.y,id:e.id,gen:e.gen,mx:m?.x??e.x,my:m?.y??e.y,born:s.tick,epoch:s.epoch,src:s,ang:e.impact.angle||0});
   return;
  }
 }
 const directKind283=e.type==='hit'&&!e.evaded&&e.damage>0&&e.impact&&arrowFx283Enabled()?arrowKind283(e.kind):null;
 let newLocal283=false;
 if(directKind283&&!(directKind283==='base'&&e.critical)&&V('yar283_'+directKind283+'_hit')){
  const m=s.slots[e.id],x=e.x+e.impact.x,y=e.y+e.impact.y;
  const info={small:true,x,y,id:e.id,gen:e.gen,mx:m?.x??e.x,my:m?.y??e.y,born:s.tick,epoch:s.epoch,src:s};
  push({...info,n:'yar283_'+directKind283+'_hit',px:directKind283==='base'?76:84});S.fx283Stats.hit++;newLocal283=true;
  if(directKind283!=='base'&&!low&&V('yar283_'+directKind283+'_residue')){
   if(residueScene260!==s||residueEpoch260!==s.epoch){residueScene260=s;residueEpoch260=s.epoch;residue260.clear();}
   const key=[e.id,e.gen,directKind283,Math.floor(e.impact.x/12),Math.floor(e.impact.y/12)].join(':');
   if(s.tick-(residue260.get(key)??-1000)>=12){
    residue260.set(key,s.tick);if(residue260.size>192)residue260.delete(residue260.keys().next().value);
    push({...info,n:'yar283_'+directKind283+'_residue',px:directKind283==='ice'?62:56});S.fx283Stats.residue++;
   }
  }
  if(directKind283==='base'||!e.critical)return; // explicit area events still render separately
 }
 const localKind=e.kind==='ice'?'ice':e.kind==='ember'?'ember':e.kind==='chain'?'chain':null;
 if(e.type==='hit'&&!e.evaded&&e.damage>0&&e.impact&&localKind&&!newLocal283&&V('yar255_'+localKind+'_hit')){
  const n=s.slots[e.id];if(residueScene260!==s||residueEpoch260!==s.epoch){residueScene260=s;residueEpoch260=s.epoch;residue260.clear();}
  const key260=[e.id,e.gen,localKind,Math.floor(e.impact.x/12),Math.floor(e.impact.y/12)].join(':');
  const previous260=residue260.get(key260)??-1000;
  if(s.tick-previous260>=9){residue260.set(key260,s.tick);if(residue260.size>192)residue260.delete(residue260.keys().next().value);
   push({n:'yar255_'+localKind+'_hit',px:localKind==='ice'?58:54,small:true,x:e.x+e.impact.x,y:e.y+e.impact.y,id:e.id,gen:e.gen,mx:e.x,my:e.y,born:s.tick,epoch:s.epoch,src:s,ang:e.impact.angle||0});}
 }
 const el=e.type==='hit'&&!e.evaded&&e.damage>0?elementOfHit(e.kind):null;
 if(el&&el!=='shock'&&V('fx_'+el+'_hit')){if(e.studioSkip||low)return;
 if(use302&&!crowdActive216()&&impacts288.length<=16&&impacts288.includes(covered302.get(e))){stats302.legacyHitsSuppressed++;return;}push({n:'fx_'+el+'_hit',px:70,small:true,x:e.x+(e.impact?.x||0),y:e.y+(e.impact?.y||0),ox:e.x,oy:e.y,m0:s.slots[e.id],id:e.id,gen:e.gen,mx:s.slots[e.id]?.x,my:s.slots[e.id]?.y,born:s.tick,epoch:s.epoch,src:s});return;}
 if(e.type==='spirit97'){const F=FXMAP()[e.name];if(F){if(F.buff){if(e.name==='timeEcho'&&V(F.buff))push({n:F.buff,buff:true,life:1.1,born:s.tick,epoch:s.epoch,src:s});else if(!V(F.buff))return O.record90(e);return;}
   if(!e.first&&F.zone&&V(F.zone))return;const v=V(F.impact);if(v){const m=nearMonster(e.x,e.y,60);push({n:F.impact,area:v.groundRadius?e.radius:0,px:F.impactPx||128,x:e.x,y:e.y,id:F.on==='body'?m?.id:undefined,gen:m?.gen,mx:m?.x,my:m?.y,born:s.tick,epoch:s.epoch,src:s});return;}if(F.zone&&V(F.zone))return;}}
 const k=fx90Kind(e);let n=null;
 if(k==='hit')n='fx_hit';else if(k==='firehit')n=V('fx_fire_hit')?'fx_fire_hit':e.type==='ember'?'fx_hit':null;else if(k==='ice')n=V('fx_ice_hit')?'fx_ice_hit':null;else if(k==='crit')n='fx_crit';else if(k==='explosion')n='fx_explosion';else if(k==='lightning')n=e.type==='chain'&&e.kind!=='spiritShock'?'chain':'fx_lightning';
 if(!n||n!=='chain'&&!V(n))return O.record90(e);
 const it={n,e,x:e.x,y:e.y,born:s.tick,epoch:s.epoch,ang:e.impact?.angle??0,crit:e.critical,radius:e.radius,path:e.path,src:s,small:n==='fx_hit',px:n==='fx_ice_hit'?104:n==='fx_fire_hit'?92:0};
 if(e.type==='hit'&&e.impact){it.x+=e.impact.x;it.y+=e.impact.y;it.id=e.id;it.gen=e.gen;}else if(it.px){const m=nearMonster(e.engine?.x??e.x,e.engine?.y??e.y,30);if(m){it.id=m.id;it.gen=m.gen;it.mx=m.x;it.my=m.y;}}
 push(it);};
function skyBolt(q,gx,gy,age,z){const top=cam?-cam.y/z-12/z:gy-400/z,H=gy-top;if(H<=0)return;const sx=Math.min(150*fxUnit169(z),H*.42)/q.cellW*1.25,sy=H/q.anchor[1];play(q,gx,gy,sx,sy,age,0,1,(Math.round(gx)&1)?1:-1);}
/** 몸에서 몸으로 잇는 번개 */
function beam(a,b,age,wide,u,fade,old){const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy);if(d<=1)return;const v=V('fx_shock_beam');if(v){const k=d/v.span;play(v,a.x,a.y,k,Math.min(wide*u,Math.max(wide*.5*u,d*.22))/v.cellH*1.5,age,Math.atan2(dy,dx),1);}else sprite90('chainBeam100',(a.x+b.x)/2,(a.y+b.y)/2,Math.min(wide*u,Math.max(wide*.43*u,d*.26)),d*1.04,old,Math.atan2(dy,dx)-Math.PI/2,fade);}
function drawBuffAt(v,age,alpha,seat,spell){const z=cam?.z||1,root=archerRoot34(false,z),d=(seat?470:430)*root.sc,k=d/v.cellW,x=root.x+182*root.sc,y=root.y+300*root.sc;if(!art311('support',spell,x,y,d,Math.floor(age*12)%12,z,alpha))play(v,x,y,k,k,age,0,alpha);}
drawFx90=function(z){O.drawFx90(z);if(!on('vfx')||!fx){queue.length=0;if(use288)impacts288.length=0;return;}const u=fxUnit169(z),clean=crowdActive216(),cell=new Set();let minor=0;
 for(let i=queue.length-1;i>=0;i--){const p=queue[i],age=(s.tick-p.born)/100;if(p.src!==s||p.epoch!==s.epoch||age<0||age>6){queue.splice(i,1);continue;}
  if(p.buff){const v=V(p.n);if(!v||age>p.life){queue.splice(i,1);continue;}drawBuffAt(v,age,.9*clamp(age/.1,0,1)*clamp((p.life-age)/.35,0,1),false,'timeEcho');continue;}
  if(p.n==='chain'){if(age>.46){queue.splice(i,1);continue;}const fade=clamp((.46-age)/.26,0,1),h=V('fx_shock_hit')||V('fx_hit');for(let j=1;j<(p.path?.length||0);j++){const a=p.path[j-1],b=p.path[j],t=age-(j-1)*.03;if(t<0)continue;beam(a,b,t,64,u,fade,Math.min(.99,t/.4));if(h)play(h,b.x,b.y,92*u/h.cellW,92*u/h.cellW,t,h.directional?Math.atan2(b.y-a.y,b.x-a.x):0);}continue;}
  const q=V(p.n);if(!q||age>=fxLen(q)+(p.path?.length||0)*.035){queue.splice(i,1);continue;}
  let x=p.x,y=p.y;const m=s.slots[p.id];if(m?.alive&&m.gen===p.gen){x+=m.x-(p.mx??p.e?.x??m.x);y+=m.y-(p.my??p.e?.y??m.y);}
  if(p.small||p.n==='fx_crit'){if(clean){const key=Math.floor(p.x*z/36)+':'+Math.floor(p.y*z/36);if(cell.has(key)||p.small&&minor++>=10)continue;cell.add(key);}}
  if(use288&&p.small&&!visible287(x,y,Math.max(128*u,(p.px||100)*u*2),z)){stats288.culled++;continue;}
  if(p.n==='fx_hit'||p.n==='fx_crit'){const k=(p.n==='fx_crit'?132:84)*u/q.cellW;play(q,x,y,k,k,age,p.ang,1,1);}
  else if(p.n==='yar284_explosion_area'){const d=clamp((p.radius||40)*2,74*u,185*u)*1.18;play(q,p.x,p.y,d/q.cellW,d/q.cellH,age,0,.96);}
   else if(p.n==='fx_explosion'){const d=clamp((p.radius||40)*2,74*u,185*u)*1.18,L=fxLen(q);play(q,p.x,p.y,d/q.cellW,d/q.cellH,age,0,clamp((L-age)/(L*.42),0,1)**.8);/* 연기가 검게 남지 않도록 후반 42% 동안 소멸 */}
  else if(p.n==='fx_lightning'){const storm=p.e.pattern85==='storm'||p.e.pattern85==='strike',P=p.path?.length?p.path:null,h=V('fx_shock_hit');if(!P){const g=pack262&&p.e.type==='hit'&&p.e.studioBase?{x,y}:p.e.ground||{x:p.x,y:p.y+22};skyBolt(q,g.x,g.y,age,z);continue;}
   for(let j=0;j<Math.min(P.length,low?4:12);j++){const t=age-j*.035;if(t<0)continue;if(use311&&!low&&p.e.kind==='spiritShock'){const v=p.e.pattern85==='storm'?2:p.e.pattern85==='chain'?1:0;const b={x:P[j].gx??P[j].x,y:P[j].gy??P[j].y+22};if(j===0||storm)bolt311({x:b.x,y:cam?-cam.y/z-12/z:b.y-400/z},b,t,z,v);else bolt311(P[j-1],P[j],t,z,v);}else if(j===0||storm)skyBolt(q,P[j].gx??P[j].x,P[j].gy??P[j].y+22,t,z);else beam(P[j-1],P[j],t,58,u,clamp((.5-t)/.3,0,1),Math.min(.99,t/.42));if(h&&!low)play(h,P[j].x,P[j].y,84*u/h.cellW,84*u/h.cellW,t);}}
  else if(p.area){const k=p.area/q.groundRadius;play(q,x,y,k,k,age,0,.94);}
  else{const k=(p.px||100)*u/q.cellW;play(q,x,y,k,k,age,p.n.startsWith('yar284_')?(p.ang||0):0,p.small?.9:1);}}
 if(use288)drawImpacts288(z);
 if(S.debug.contact)drawContacts(z);};
drawSpiritZone31=function(z){trackCasts();const fireHandled=zones287(z);if(!on('vfx')||!fx)return O.drawSpiritZone31(z);if(!fireHandled&&!V(FXMAP().lava?.zone))O.drawSpiritZone31(z);drawZones();};

// ---------- 정령 10종: 대기·준비·시전·회복 리그 + 손끝에서 나가는 투사체 ----------
const SP=()=>index().spirit,LAUNCH=.46;
// YAR287 – atlas playback only. All timestamps come from the running encounter.
const R287=window.YAR287, base287='./assets/studio2/spirit287/';
const ready287=query.get('spirit287')!=='off'&&okNew&&M2.baseline==='251'&&(M2.capabilities?.spirit287===true||['yar285-layered-arrow-vfx','yar290-default-monster-boss-routing'].includes(M2.build))&&
 R287?.schema==='singung2.spirit/287'&&R287.baseline==='YAR286_TEST_CANDIDATE'&&
 Object.keys(spiritFx286).length===30&&Object.entries(spiritFx286).every(([n,v])=>{
 const d=R287.skills?.[n],actor=R287.actors?.[v.key];
 return d?.key===v.key&&d.variant===v.variant&&actor?.clips?.[n]?.eventMarkers?.impact===d.travel*10&&actor.refSize===218;
 });
const rigCache287=new Map();
// YAR288: visual-only staging. Keep source anchors and engine timestamps unchanged.
const use288=!!ready287&&query.get('yar288')!=='off';
const use291=use288&&query.get('yar291')!=='off';
// YAR302: spell-specific art, same draw call and original effect anchors.
const use302=use291&&query.get('yar302')!=='off';
const names302=Object.keys(R287?.skills||{}),flightNames302=names302.filter(n=>!['support','direct'].includes(R287.skills[n].route));
const index302=new Map(names302.map((n,i)=>[n,i])),flightIndex302=new Map(flightNames302.map((n,i)=>[n,i]));
const fx302={},covered302=new WeakMap();
const use310=use302&&query.get("fx310")!=="off";let flight310=null;
// YAR311 visual-only spell-specific atlases. Missing/mismatched art falls back to 310.
const use311=use302&&query.get('fx311')!=='off',fx311={},spec311={"sigil":{"rows":["fireball","lava","meteor","lightning","chain","storm","iceArrow","iceBurst","blizzard","venomDart","poisonCloud","venomField","windBlade","gust","tornado","rockfall","quake","earthBreak","lightArrow","holyBurst","blessing","darkOrb","gravity","darkBurst","timeBolt","timeWave","timeEcho","guardStrike","guardWave","guardBless"],"cols":8},"impact":{"rows":["fireball","lava","meteor","lightning","chain","storm","iceArrow","iceBurst","blizzard","venomDart","poisonCloud","venomField","windBlade","gust","tornado","rockfall","quake","earthBreak","lightArrow","holyBurst","darkOrb","gravity","darkBurst","timeBolt","timeWave","guardStrike","guardWave"],"cols":16},"residue":{"rows":["fireball","lava","meteor","lightning","chain","storm","iceArrow","iceBurst","blizzard","venomDart","poisonCloud","venomField","windBlade","gust","tornado","rockfall","quake","earthBreak","lightArrow","holyBurst","darkOrb","gravity","darkBurst","timeBolt","timeWave","guardStrike","guardWave"],"cols":16},"zone":{"rows":["lava","blizzard","poisonCloud","venomField","tornado","quake","gravity","timeWave","guardWave"],"cols":20},"support":{"rows":["blessing","timeEcho","guardBless"],"cols":12}};
const stats311=S.yar311={enabled:use311,sigil:0,impact:0,residue:0,zone:0,support:0,lightning:0};
const rows311=Object.fromEntries(Object.entries(spec311).map(([k,v])=>[k,new Map(v.rows.map((n,i)=>[n,i]))]));
function spell311(key,e){const n=e?.meterSource118?.split(':').pop()||e?.pattern85||lastCast.get(key)?.name;const name=n==='strike'?'lightning':n;return R287.skills[name]?.key===key?name:null;}
function art311(mode,name,x,y,d,j,z,alpha=1,scaleY=1){
 const im=fx311[mode],v=spec311[mode],row=rows311[mode]?.get(name);
 if(!use311||low||row===undefined||!ok(im)||im.naturalWidth!==96*v.cols||im.naturalHeight!==96*v.rows.length||!Number.isFinite(x+y+d+j)||d<=0)return false;
 if(!visible287(x,y,d,z))return true;
 ctx.save();ctx.globalAlpha*=clamp(alpha,0,1);ctx.drawImage(im,clamp(Math.floor(j),0,v.cols-1)*96,row*96,96,96,x-d/2,y-d*scaleY/2,d,d*scaleY);ctx.restore();stats311[mode]++;return true;
}
// Deterministic visual lightning between the already-resolved contact points. No RNG or damage.
function bolt311(a,b,t,z,variant){
 const dx=b.x-a.x,dy=b.y-a.y,L=Math.hypot(dx,dy);if(L<1||t<0||t>=.46)return;
 const nx=-dy/L,ny=dx/L,n=Math.max(5,Math.min(18,Math.ceil(L/34))),phase=Math.floor(t*50),amp=Math.min(24/z,L*.14)*(variant===2?.65:1);
 ctx.save();ctx.globalAlpha*=clamp((.46-t)/.24,0,1);ctx.lineJoin='round';ctx.lineCap='round';
 const pts=[a];for(let j=1;j<n;j++){const u=j/n,off=Math.sin(j*17.3+phase*4.7+a.x*.071)*amp*Math.sin(Math.PI*u);pts.push({x:a.x+dx*u+nx*off,y:a.y+dy*u+ny*off});}pts.push(b);
 const stroke=(arr,c,w)=>{ctx.beginPath();ctx.moveTo(arr[0].x,arr[0].y);for(const p of arr.slice(1))ctx.lineTo(p.x,p.y);ctx.strokeStyle=c;ctx.lineWidth=w/z;ctx.stroke();};
 stroke(pts,'rgba(104,75,220,.45)',variant===0?12:8);stroke(pts,'#8bd8ff',variant===0?5:3);stroke(pts,'#f5fbff',variant===0?2:1.5);
 if(variant!==1&&t<.18)for(let j=2;j<n-1;j+=4){const p=pts[j],q=pts[j+1];stroke([p,{x:(p.x+q.x)/2+nx*amp*.8,y:(p.y+q.y)/2+ny*amp*.8}, {x:q.x+nx*amp*.6,y:q.y+ny*amp*.6}],'#b2b4ff',1);}
 ctx.restore();stats311.lightning++;
}
const stats310=S.yar310={enabled:use310,flights:0,fallbacks:0};
const stats302=S.yar302={enabled:use302,sigils:0,flights:0,legacyHitsSuppressed:0,spellSigils:{},spellFlights:{}};
const fx291={};
const stats291=S.yar291={enabled:use291,flight:0,zone:0,residue:0,culled:0,frames:Object.fromEntries(['flight','zone','residue'].map(k=>[k,Array.from({length:10},()=>Array(k==='zone'?20:16).fill(0))]))};
function paint291(mode,key,x,y,d,j,z,ang=0,opacity=1,spell=null){
 if(!use291||low||!ok(fx291[mode]))return false;
 const row=R287.fx.keys.indexOf(key),n=mode==='zone'?20:16;
 if(row<0||!Number.isFinite(x+y+d+ang)||d<=0)return false;
 if(!visible287(x,y,d,z)){stats291.culled++;return true;}
 j=clamp(Math.floor(j),0,n-1);
 const alpha=ctx.globalAlpha;ctx.globalAlpha*=clamp(opacity,0,1);
 if(mode==='flight'){
  ctx.save();ctx.translate(x,y);ctx.rotate(ang);
  const sr=use302&&ok(fx302.flight)?flightIndex302.get(spell):undefined;
   const upgraded=sr!==undefined&&use310&&ok(flight310)&&flight310.naturalWidth===1792&&flight310.naturalHeight===2688;
   ctx.drawImage(upgraded?flight310:sr===undefined?fx291[mode]:fx302.flight,j*112,(sr??row)*112,112,112,-d*72/112,-d/2,d,d);
   if(upgraded)stats310.flights++;else if(use310&&sr!==undefined)stats310.fallbacks++;
   if(sr!==undefined){stats302.flights++;stats302.spellFlights[spell]=(stats302.spellFlights[spell]||0)+1;}
  ctx.restore();
 }else ctx.drawImage(fx291[mode],j*112,row*112,112,112,x-d/2,y-d/2,d,d);
 ctx.globalAlpha=alpha;stats291[mode]++;stats291.frames[mode][row][j]++;return true;
}
function zone291(key,p,r,age,left,z,alpha){
 if(art311('zone',p.spell||lastCast.get(key)?.name,p.x,p.y,2*r*96/78,Math.floor(age*25)%20,z,alpha*clamp(age/.16+.2,0,1)*clamp(left/.22,0,1),.52))return true;
 return paint291('zone',key,p.x,p.y,2*r*112/94,Math.floor(age*25)%20,z,0,alpha*clamp(age/.16+.2,0,1)*clamp(left/.22,0,1));
}
const stats288=S.yar288={enabled:use288,back:0,body:0,front:0,protected:0,impact:0,impactFrames:Array.from({length:10},()=>Array(16).fill(0)),culled:0,zoneDedup:0,coalesced304:0};
let batch288=null,impact288=null,impactScene288=null,impactEpoch288=-1;
const impacts288=[];
function syncImpact288(){
 if(impactScene288!==s||impactEpoch288!==s.epoch){impacts288.length=0;impactScene288=s;impactEpoch288=s.epoch;}
}
// YAR306: advance the last valid world position even when the target dies.
// Never follow a replacement occupying the same slot.
function updateImpact306(p,m){
 if(m&&m.gen===p.gen&&Number.isFinite(m.x)&&Number.isFinite(m.y)){
  p.lastX=p.x+m.x-p.mx;p.lastY=p.y+m.y-p.my;
 }
 return {x:p.lastX??p.x,y:p.lastY??p.y};
}
function pruneImpact306(){
 const maxAge=use291?64:32;
 for(let i=impacts288.length-1;i>=0;i--){
  const p=impacts288[i],age=s.tick-p.born;
  if(age<0||age>=maxAge){impacts288.splice(i,1);continue;}
  updateImpact306(p,s.slots[p.id]);
 }
}
function collectImpact288(){
 syncImpact288();if(!on('vfx')||!fx||low||!ok(impact288)){impacts288.length=0;return;}
 pruneImpact306();
 for(const e of s.events){
  const key=e.type==='hit'&&!e.evaded&&e.damage>0?elementOfHit(e.kind):null;
  if(!R287.actors[key])continue;
  const m=s.slots[e.id];if(!m||m.gen!==e.gen)continue;
  const x=e.x+(e.impact?.x||0),y=e.y+(e.impact?.y||0);
  if(!Number.isFinite(x+y))continue;
  const spell=use311?spell311(key,e):null;
  const prior=impacts288.find(p=>p.key===key&&p.spell===spell&&p.id===e.id&&p.gen===e.gen&&s.tick>=p.born&&s.tick-p.born<8&&Math.hypot(x-(p.lastX??p.x),y-(p.lastY??p.y))<16);
  if(prior){stats288.coalesced304++;if(use302)covered302.set(e,prior);continue;}
  if(impacts288.length>=32)impacts288.shift();
  const entry={key,spell,id:e.id,gen:e.gen,x,y,mx:m.x,my:m.y,lastX:x,lastY:y,born:s.tick};
   impacts288.push(entry);if(use302)covered302.set(e,entry);
 }
}
function drawImpacts288(z){
 syncImpact288();if(low||!on('vfx')||!fx){impacts288.length=0;return;}
 const u=fxUnit169(z),d=78*u,cap=crowdActive216()?8:16;let shown=0;
 for(let i=impacts288.length-1;i>=0;i--){
  const p=impacts288[i],age=(s.tick-p.born)/100;
  if(age<0||age>=(use291?.64:.32)){impacts288.splice(i,1);continue;}
  if(shown>=cap)continue;
  const m=s.slots[p.id],follow=m?.alive&&m.gen===p.gen;
  const {x,y}=updateImpact306(p,m);
  if(!visible287(x,y,d*.75,z)){stats288.culled++;continue;}
  if(age<.32){if(art311('impact',p.spell,x,y,d,Math.floor(age*50),z)||newImpact288(p.key,x,y,d,age,z))shown++;}
  else if(follow&&(art311('residue',p.spell,x,y,d*.78,Math.floor((age-.32)*50+1e-7),z)||paint291('residue',p.key,x,y,d*.78,Math.floor((age-.32)*50+1e-7),z)))shown++;
 }
}

function stage288(kind,fn,x=0,y=0,r=0){
 if(!batch288)return fn();
 if(kind==='body')batch288.body.push(fn);
 else if(kind==='back')batch288.back.push(fn);
 else batch288.front.push({fn,x,y,r});
}
function finish288(b){
 for(const fn of b.back){fn();stats288.back++;}
 const front=[];
 for(const p of b.front){
  if(b.heads.some(h=>Math.abs(p.x-h.x)<p.r+h.rx&&Math.abs(p.y-h.y)<p.r+h.ry)){
   p.fn();stats288.protected++;stats288.back++;
  }else front.push(p.fn);
 }
 for(const fn of b.body){fn();stats288.body++;}
 for(const fn of front){fn();stats288.front++;}
}
function newImpact288(key,x,y,d,age,z){
 if(!use288||low||!ok(impact288)||age<0||age>=.32)return false;
 const row=R287.fx.keys.indexOf(key);
 if(row<0)return false;
 if(!visible287(x,y,d*.75,z)){stats288.culled++;return true;}
 const j=Math.min(15,Math.floor(age*50+1e-7));
 ctx.drawImage(impact288,j*96,row*96,96,96,x-d/2,y-d/2,d,d);
 stats288.impact++;stats288.impactFrames[row][j]++;
 return true;
}

const debug287=S.spirit287={enabled:!!ready287,trace:null,frames:0,culled:0,fallback:0};
let rune287;
function warm287(k){
 if(!ready287||rigCache287.has(k))return;
 const actor=R287.actors[k];
 const im=load(actor.file+'?v='+actor.sha256.slice(0,12),base287);
 rigCache287.set(k,im);
 rune287??=load(R287.fx.file,base287);if(use288)impact288??=load('impact.webp','./assets/studio2/spirit288/');
 if(use291)for(const mode of ['flight','zone','residue'])fx291[mode]??=load(mode+'.webp','./assets/studio2/spirit291/');
 if(use302){fx302.sigil??=load('spell_sigils.webp','./assets/studio2/spirit302/');fx302.flight??=load('spell_flights.webp','./assets/studio2/spirit302/');}
 if(use310)flight310??=load('spell_flights.webp?v=310','./assets/studio2/spirit310/');
 if(use311)for(const mode of Object.keys(spec311))fx311[mode]??=load(mode+'.webp?v=311','./assets/studio2/spirit311/');
}
function note287(type,info){if(debug287.trace){if(debug287.trace.length>2048)debug287.trace.splice(0,1024);debug287.trace.push({tick:s.tick,type,...info});}}
// YAR305: immutable clip durations, reused across simultaneous spirits.
const timelines305=new WeakMap();
function pick287(q,list,f){
 let t=timelines305.get(list);
 if(!t){let span=0;const ends=list.map(i=>span+=q.frames[i].durationMs);t={span,ends};timelines305.set(list,t);}
 const ms=clamp(f,0,1)*t.span;
 let lo=0,hi=list.length-1;
 while(lo<hi){const mid=(lo+hi)>>1;if(ms<t.ends[mid])hi=mid;else lo=mid+1;}
 return list[lo];
}
function visible287(x,y,r,z){
 if(!cam||!renderW27||!renderH27)return true;
 const px=x*z+cam.x,py=y*z+cam.y,d=r*z+4;
 return px>=-d&&py>=-d&&px<=renderW27+d&&py<=renderH27+d;
}
function glyph287(key,x,y,d,t,z,opacity=1,scaleY=1,spell=null){
 if(!visible287(x,y,d*.55,z))return;
 if(art311('sigil',spell,x,y,d,Math.floor(t*8)&7,z,opacity,scaleY))return;
 if(!ok(rune287))return;
 const prev=ctx.globalAlpha;ctx.globalAlpha*=opacity;
 const sr=use302&&!low&&ok(fx302.sigil)?index302.get(spell):undefined;
  ctx.drawImage(sr===undefined?rune287:fx302.sigil,(Math.floor(t*8)&7)*96,(sr??R287.fx.keys.indexOf(key))*96,96,96,x-d/2,y-d*scaleY/2,d,d*scaleY);
  if(sr!==undefined){stats302.sigils++;stats302.spellSigils[spell]=(stats302.spellSigils[spell]||0)+1;}
 ctx.globalAlpha=prev;
}
function point287(c,info,z){
 if(info.route==='support'){const ar=archerRoot34(false,z);return {x:ar.x+185*ar.sc,y:ar.y+145*ar.sc};}
 if(info.target==='ground')return groundCast244(c.src)||{x:c.x,y:c.y+20};
 const p=pendingPoint237(c.src)||c.src,ref=c.src.ref||c.src.targets?.[0];
 let m=s.slots[ref?.id];if(!m?.alive||m.gen!==ref?.gen)m=nearMonster(p.x,p.y,10);
 if(!m?.alive)return {x:p.x,y:p.y};
 const b=bodyCenter(m);return {x:m.x+b.x,y:m.y+b.y};
}
// Match an impact to the cast's actual target (including dead targets of this tick).
// If the engine retargeted, use the nearest valid same-element hit to the event.
function hitPoint305(events,key,ref,origin){
 let best=null,bestD=Infinity;
 for(const h of events){
  if(h.type!=='hit'||h.evaded||!(h.damage>0)||elementOfHit(h.kind)!==key)continue;
  const x=h.x+(h.impact?.x||0),y=h.y+(h.impact?.y||0);
  if(!Number.isFinite(x+y))continue;
  if(ref&&h.id===ref.id&&h.gen===ref.gen)return {x,y};
  const dx=x-origin.x,dy=y-origin.y,d=dx*dx+dy*dy;
  if(d<bestD){bestD=d;best={x,y};}
 }
 return best;
}
function event287(e){
 if(!ready287||!on('sprites')||!fx)return e;
 const key=e.type==='spirit97'?e.key:e.kind==='spiritFire'?'fire':e.kind==='spiritShock'?'shock':null;
 if(!key)return e;
 const c=lastCast.get(key);
 if(!c||c.epoch!==s.epoch||s.tick<c.impact85||s!==castScene)return e;
 const info=R287.skills[c.name];
 if(!info)return e;
 if(e.type==='chain'&&key==='shock'){
  const path=(e.path||[]).map(p=>({...p,gx:p.x,gy:p.y}));
  if(debug287.trace)note287('lightning',{name:c.name,path});
  return {...e,path};
 }
 if(e.type!=='spirit97'&&e.type!=='explosion')return e;
 if(e.type==='spirit97'&&e.name!==c.name)return e;
 let dest=point287(c,info,cam?.z||1);
 if(info.target==='body'){
  const hit=hitPoint305(s.events,key,c.src.ref||c.src.targets?.[0],{x:e.x,y:e.y});
  if(hit)dest=hit;
 }
 c.landed={...dest,tick:s.tick};
 if(debug287.trace)note287('impact',{name:c.name,...dest});
 return {...e,...dest};
}
function draw287(key,o,z){
 const im=rigCache287.get(key);if(!ok(im)){debug287.fallback++;return false;}
 const q=R287.actors[key],c=lastCast.get(key),info=c&&R287.skills[c.name],clip=info&&q.clips[c.name];
 const elapsed=c?(s.tick-c.cast85)*10:-1,T=c?(c.impact85-c.cast85)*10:0;
 const active=clip&&c.epoch===s.epoch&&elapsed>=0&&elapsed<T+240;
 let i,phase='idle',p=0,release=0;
 if(active){
  release=clamp(clip.eventMarkers.release+10*(c.src?.chant303Extra||0),1,T-1);
  phase=elapsed<release?'prepare':elapsed<T?'release':'recover';
  p=phase==='prepare'?elapsed/release:phase==='release'?(elapsed-release)/(T-release):(elapsed-T)/240;
  i=pick287(q,clip[phase],p);
 }else{
  let len=q.idleMs;if(!len)q.idleMs=len=q.clips.idle.reduce((a,b)=>a+q.frames[b].durationMs,0);
  i=pick287(q,q.clips.idle,((s.tick*10+KEYS.indexOf(key)*167)%len)/len);
 }
 const f=q.frames[i],r=o.d/q.refSize,d=q.cell*r,B=q.sampleCell;
 const bodyVisible305=visible287(o.x,o.y,d*.65,z);
 if(bodyVisible305){
  stage288('body',()=>{ctx.drawImage(im,(i%q.cols)*B,Math.floor(i/q.cols)*B,B,B,o.x-f.pivot[0]*r,o.y-f.pivot[1]*r,d,d);debug287.frames++;});
 }else debug287.culled++;
 const A=f.anchors.castOrigin,X=o.x+(A[0]-f.pivot[0])*r,Y=o.y+(A[1]-f.pivot[1])*r;
 if(batch288&&bodyVisible305){const h=f.anchors.head;batch288.heads.push({x:o.x+(h[0]-f.pivot[0])*r,y:o.y+(h[1]-f.pivot[1])*r,rx:42*r,ry:40*r});}
 if(debug287.trace)note287('body',{key,phase,name:active?c.name:'idle',i,X,Y,x:o.x,y:o.y,r});
 if(!active||!fx||!on('vfx'))return true;
 const direct=info.route==='direct',support=info.route==='support',sky=info.route==='sky';
 const age=elapsed-T;
 if(age>=0){
  if(c.landed&&age<90&&!low&&!direct){
   const pt=support?point287(c,info,z):c.landed;
   const pin=info.target==='ground'?f.anchors.ground:f.anchors.impact;
   const gx=pt.x+(128-pin[0])*r,gy=pt.y+((info.target==='ground'?232:128)-pin[1])*r,gd=(support?80:47)*fxUnit169(z)*(1+age/180);
   stage288('front',()=>glyph287(key,gx,gy,gd,age/100,z,.72*(1-age/100),info.target==='ground'?.52:1,c.name),gx,gy,gd*.5);
  }
  return true;
 }
 const charging=phase==='prepare',v=charging?Math.min(15,Math.floor(15*elapsed/Math.max(1,release-10))):16+Math.min(7,Math.floor(7*(elapsed-release)/Math.max(1,T-release-10)));
 if(!low&&visible287(X,Y,d,z)){
  const size=o.d*(charging?1.03:1.18);
  stage288('back',()=>{const drawn=sprite90('cast286_'+c.name,X,Y,size,size,(v+.5)/24,0,.83);
  spirit286Stats[drawn?(charging?'prepare':'release'):'fallback']++;});
 }
 if(charging||direct||sky){
  const gd=o.d*(charging?.29+p*.39:.76-p*.29);
  stage288('front',()=>glyph287(key,X,Y,gd,elapsed/210,z,charging?.72:.92,1,c.name),X,Y,gd*.5);
  if(charging||direct)return true;
 }
 const target=point287(c,info,z),f0=q.frames[clip.release[0]],a0=f0.anchors.castOrigin;
 if(!c.launch287)c.launch287=sky?{x:target.x-info.slant/z,y:cam?-cam.y/z-30/z:target.y-290/z}:{x:o.x+(a0[0]-f0.pivot[0])*r,y:o.y+(a0[1]-f0.pivot[1])*r};
 const a=c.launch287,t=p*(.75+.25*p),arc=sky||support?0:-Math.sin(Math.PI*t)*Math.min(48,Math.abs(target.x-a.x)*.095)*info.arc;
 const x=a.x+(target.x-a.x)*t,y=a.y+(target.y-a.y)*t+arc;
 const gd=Math.min(86/z,Math.max(25/z,(sky?86:support?46:54)*fxUnit169(z)));
 const angle=Math.atan2(target.y-a.y+(sky||support?0:-Math.cos(Math.PI*t)*Math.PI*Math.min(48,Math.abs(target.x-a.x)*.095)*info.arc),target.x-a.x);
 const flightD=gd*(info.variant===2?1.30:1.15);
 stage288('front',()=>{
  if(support||!paint291('flight',key,x,y,flightD,Math.floor(elapsed/20)%16,z,angle,1,c.name))glyph287(key,x,y,gd,p,z,1,1,c.name);
 },x,y,use291&&!support?flightD*.82:gd*.5);
 if(debug287.trace)note287('flight',{name:c.name,route:info.route,x,y,sx:a.x,sy:a.y,tx:target.x,ty:target.y,p});
 return true;
}
function zones287(z){
 if(!ready287||!fx||!on('sprites')||!on('vfx'))return false;
 let fireHandled=false;
 for(const [k,c] of lastCast){
  const info=R287.skills[c.name];if(!info?.zone||c.epoch!==s.epoch||s.tick<c.impact85||!c.src.remaining||c.src!==castOf(k))continue;
  const pos=groundCast244(c.src);if(!pos)continue;
  const age=s.tick-c.impact85;if(age<1)continue;
  const radius=c.src.radius85??c.src.radius??c.radius,interval=c.src.interval85??c.src.interval??1;
  const left=Math.max(.01,(c.src.next+(c.src.remaining-1)*interval-s.tick)/100);
  const existing=zones.get(k);
  if(use288&&existing?.epoch===s.epoch&&existing?.cast===c.cast85&&s.tick<existing.end&&V(existing.sheet)){stats288.zoneDedup++;continue;}
  if(Number.isFinite(radius)&&radius>0&&zone291(k,{...pos,spell:c.name},radius,age/100,left,z,.76)){if(k==='fire')fireHandled=true;continue;}
  if(k==='fire'||age<12)continue;
  glyph287(k,pos.x,pos.y,Math.min(2.15*c.radius,220/z),age/100,z,low?.24:.43,.52);
 }
 return fireHandled;
}


function spiritAsset(k){const q=SP().get(k);if(!live(q))return null;if(!q.im)q.im=load(q.image,q.base);return ok(q.im)?q:null;}
function spiritFrame(q,c,t){const e=s.tick-c.cast85,T=Math.max(1,c.impact85-c.cast85),ph=low?null:spiritPhase286(c);if(ph){if(ph.charging)return q.clips.ready[0];return q.clips.cast[Math.min(q.clips.cast.length-1,Math.floor(ph.flight*q.clips.cast.length))];}if(e<T*LAUNCH)return q.clips.ready[0];if(e<T*.66)return q.clips.cast[0];if(s.tick<=c.impact85+6)return q.clips.cast[q.clips.cast.length-1];return q.clips.recover[0];}
function drawRig(key,q,o,z){
 if(ready287&&draw287(key,o,z))return;
 const c=lastCast.get(key),cast=!!c&&c.epoch===s.epoch&&s.tick>=c.cast85&&s.tick<=c.impact85+24,f=cast?spiritFrame(q,c):clipFrame(q,'idle',s.tick*10+key.length*210,true),k=o.d/q.refSize;
 ctx.save();ctx.translate(o.x,o.y);blit(q,f,k,1,false);ctx.restore();if(!cast)return;spiritCast286(key,c.src||c,o,z);spiritCue224(key,c,o,z);castCue234(key,c,z);if(!fx)return;
 const F=FXMAP()[c.name],support=!!F?.buff||support237.has(c.effect);if(support)return;// 지원 스킬은 적에게 아무것도 쏘지 않는다
 const T=Math.max(1,c.impact85-c.cast85),p0=(s.tick-c.cast85)/T,ph=low?null:spiritPhase286(c),launch=ph?ph.prep/T:LAUNCH;if(p0<launch||p0>=1)return;const v=V(F?.proj);if(!v)return F?.proj||!F?castFallback(key,c,o,z,(p0-launch)/(1-launch)):undefined;
 const u=(p0-launch)/(1-launch),TT=v.tune||NO,A=q.frames[q.clips.cast[0]].anchors.castOrigin||q.anchor,sky=F.from==='sky',U=fxUnit169(z),g=groundCast244(c.src)||{x:c.x,y:c.y+20},m=F.on==='body'?nearMonster(c.x,c.y,60):null,b=m?.alive?bodyCenter(m):null;
 const tx=(m&&b?m.x+b.x:g.x)+(TT.impact?.[0]||0)*U,ty=(m&&b?m.y+b.y:g.y)+(TT.impact?.[1]||0)*U,sx=(sky?tx-(F.slant??120)/z:o.x+(A[0]-q.anchor[0])*k)+(TT.launch?.[0]||0)*U,sy=(sky?(cam?-cam.y/z-30/z:ty-300/z):o.y+(A[1]-q.anchor[1])*k)+(TT.launch?.[1]||0)*U,e=u*u*.35+u*.65,arc=sky?0:Math.sin(Math.PI*e)*-Math.min(60,Math.abs(tx-sx)*.10)*(F.arc??1),x=lerp(sx,tx,e),y=lerp(sy,ty,e)+arc,K=(F.px||120)*U/v.cellW*clamp(u*5+.35,0,1);
 play(v,x,y,K*(TT.trailLength>0?TT.trailLength:1),K,(s.tick-c.cast85)/100,Math.atan2(ty-sy+(sky?0:Math.cos(Math.PI*e)*-Math.PI*Math.min(60,Math.abs(tx-sx)*.10)*(F.arc??1)),tx-sx),1);}
function castFallback(key,c,o,z,f){const p=pendingPoint237(c.src);if(p)sprite90(spiritArt237(c,'sp97_'+key),lerp(o.x,p.x,f),lerp(o.y,p.y,f),48*fxUnit169(z),48*fxUnit169(z),f,0,.9);}
function drawBuffs(){if(!fx||!on('vfx'))return false;let done=false;for(const [until,name] of [[s.holy97Until,'blessing'],[s.guard189Until,'guardBless']])if(until>s.tick){const v=V(FXMAP()[name]?.buff);if(v){drawBuffAt(v,s.tick/100,.78*clamp((until-s.tick)/40,0,1),false,name);done=true;}}return done;}
drawSpirits38=function(z){
 if(!on('sprites'))return O.drawSpirits38(z);trackCasts();const mine=[];for(const k of KEYS){if(!G.spiritRank31(a,k))continue;const q=spiritAsset(k),o=spiritPositions112.get(k);if(q&&o)mine.push([k,q,o]);}
 for(const [k] of mine)spiritPositions112.delete(k);let r;try{r=O.drawSpirits38(z);}finally{for(const [k,,o] of mine)spiritPositions112.set(k,o);}
 if(use288){
  const b={back:[],body:[],front:[],heads:[]};batch288=b;
  try{for(const [k,q,o] of mine)drawRig(k,q,o,z);}finally{batch288=null;}
  finish288(b);
 }else for(const [k,q,o] of mine)drawRig(k,q,o,z);
 drawBuffs();return (r||0)+mine.length;};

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
 spiritCast286(key,q,pose,z);spiritCue224(key,q,pose,z);castCue234(key,q,z);if(!fx||!valid)continue;const ph=low?null:spiritPhase286(q),f=ph?ph.flight:Math.min(1,Math.max(0,(s.tick-q.cast85)/(q.impact85-q.cast85))),kind=spiritArt237(q,'sp97_'+key),point=pendingPoint237(q);
 if(f<1&&point&&!ph?.charging){const top=key==='earth'&&(q.effect==='rock'),sx=top?point.x+35/z:ox,sy=top?(cam?-cam.y/z:point.y-240/z):oy,x=sx+(point.x-sx)*f,y=sy+(point.y-sy)*f;const asset=key==='wind'?'sp97_slash':key==='holy'?'sp97_light':key==='dark'?'sp97_void':kind;sprite90(asset,x,y,48*fxUnit169(z),48*fxUnit169(z),f,0,.9);}
 if(f>=1&&persistent237(q)&&s.tick-q.impact85>24){const rr=Math.max(44*fxUnit169(z),Math.min(150*fxUnit169(z),q.radius*2));const p=groundCast244(q)||q;sprite90(kind,p.x,p.y,rr,rr,(s.tick%100)/100,0,.42);radiusCue169(p.x,p.y,q.radius,z,.12);}}
 if(fx&&(s.holy97Until>s.tick||s.guard189Until>s.tick)&&!(on('vfx')&&V(FXMAP().blessing?.buff)&&V(FXMAP().guardBless?.buff))){const root=archerRoot34(false,z),holy=s.holy97Until>s.tick,guard=s.guard189Until>s.tick;if(holy)sprite90('sp97_holy',root.x+185*root.sc,root.y+145*root.sc,88/z,88/z,(s.tick%120)/120,0,.58);if(guard)sprite90('sp213_guardBless',root.x+185*root.sc,root.y+145*root.sc,holy?110/z:92/z,holy?110/z:92/z,(s.tick%100)/100,0,.46);}return count;}
if(typeof oldSpirit97==='function')drawSpirits97=function(z){return on('sprites')?spiritDraw244(z):oldSpirit97(z);};

// ---------- 데미지 숫자 ----------
let Nn=M.numbers;function layout(txt,st){const ks=Nn.glyphs,arr=[];let x=0;for(const ch of splitGlyph(txt)){let g=ks[ch];if(!g)return null;const unit=/[가-힣]/.test(ch);if(unit&&st?.unitShift)g={...g,by:g.by+st.unitShift};if(unit)x+=st?.unitGap||0;arr.push([g,x]);x+=g.advance+(st?.tracking??Nn.tracking??0)+(unit?st?.unitGap||0:0);}return {arr,w:x};}
const longOf=()=>Object.keys(Nn?.glyphs||{}).filter(k=>k.length>1).sort((a,b)=>b.length-a.length);let long=longOf();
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
/** 본편과 같이 지평선을 화면 21.5% 높이에 맞춘다. 지면 띠의 배율로 가로를 기준점(focus)에 맞춰 잘라, 화면 비율이 달라도 지면 원근이 늘어나지 않는다 */
function bgBands(c,q,W,H){const im=q.im,W0=im.naturalWidth,H0=im.naturalHeight,hz=q.horizon||H0*.2,line=Math.round(H*.215),k=(H-line)/(H0-hz),F=q.focus||[.5,.6];let sw=W/k,sx=(W0-sw)*F[0];if(sw>W0){sw=W0;sx=0;}c.drawImage(im,sx,0,sw,hz,0,0,W,line);c.drawImage(im,sx,hz,sw,H0-hz,0,line,W,H-line);}
backdrop=function(w,h){const world=Math.min(5,Math.ceil(s.config.wave/100)),q=on('background')&&Object.values(M.backgrounds||{}).find(b=>b.world===world&&live(b));if(q&&!q.im)q.im=load(q.image,q.base);if(!q||!ok(q.im))return O.backdrop(w,h);const boss=!!s.config.boss,key=[q.id,canvas.width,canvas.height,boss,low].join('/');if(bgCv&&bgK===key)return bgCv;bgK=key;bgCv=document.createElement('canvas');bgCv.width=canvas.width;bgCv.height=canvas.height;const c=bgCv.getContext('2d');c.imageSmoothingQuality=low?'low':'high';c.save();bgBands(c,q,bgCv.width,bgCv.height);c.restore();if(boss){c.fillStyle='#3a163048';c.fillRect(0,0,bgCv.width,bgCv.height);}return bgCv;};

// ---------- 장비: 실시간 관절은 그대로 두고 파츠 그림만 바꾸거나 덧그린다 ----------
// 신체 비율(META·SEG·IK)과 활 손목 위치는 건드리지 않으므로 발사 원점이 움직이지 않는다.
let wearOn=false;const gearOf=slot=>{if(!wearOn)return null;for(const q of Object.values(M.gear)){if(q.slot!==slot||!live(q))continue;if(q.wear?!on('wear')||!S.gearPreview&&!worn(q.wear):!on('gear'))continue;if(!q.im)q.im=load(q.image,q.base);if(ok(q.im))return q;}return null;};
/** wear = 본편 장비 슬롯 번호. 해금한 장비만 몸에 보인다 */
function worn(j){try{return G.gearUnlocked120(a,j);}catch{return false;}}
function stamp(q,pos,ang,len){const p=q.pivot,k=q.scale*(q.size>0?q.size:1);ctx.save();ctx.translate(pos[0]+(q.offset?.[0]||0),pos[1]+(q.offset?.[1]||0));ctx.rotate((ang+(q.rotation||0))*D2R);ctx.scale(k,k);if(len&&q.distal){const ax=vsub(q.distal,p),t=vang(ax);ctx.rotate(-t*D2R);ctx.translate(0,0);ctx.rotate(t*D2R);const s=len/(vlen(ax)*k),r=t*D2R;ctx.rotate(r);ctx.scale(s,1);ctx.rotate(-r);}ctx.drawImage(q.im,-p[0],-p[1],q.w,q.h);ctx.restore();}
drawPart=function(name,pos,ang,len){
 if(name==='quiver'||name==='torso'){const q=gearOf(name);if(q)stamp(q,pos,ang);else O.drawPart(name,pos,ang,len);if(name==='torso'){const n=gearOf('necklace');if(n)stamp(n,torsoPt(pos,ang,n.at||[.5,.13]),ang);}return;}
 const u=name==='head'&&gearOf('helmet');if(u&&u.order==='under')stamp(u,pos,ang);O.drawPart(name,pos,ang,len);if(u&&u.order!=='under')stamp(u,pos,ang);};
shin=function(side,L){const q=gearOf('boots');if(q?.order==='under')stamp(q,L.ank,0);O.shin(side,L);if(q&&q.order!=='under')stamp(q,L.ank,0);};
bracer=function(elbow,hand,front){O.bracer(elbow,hand,front);const q=gearOf('gloves');if(!q)return;const d=vsub(hand,elbow),L=vlen(d),[f0,f1]=q.span||[.30,1],p=[elbow[0]+d[0]*f0,elbow[1]+d[1]*f0];stamp(q,p,vang(d)-vang(vsub(q.distal,q.pivot)),L*(f1-f0));};
let helperDraw=false;visualArcher=function(t,h=false){helperDraw=h;try{return O.visualArcher(t,h);}finally{helperDraw=false;}};
renderArcher=function(P){if(helperDraw||!(on('gear')||on('wear')))return O.renderArcher(P);wearOn=true;const b=gearOf('bow');if(!b){try{return O.renderArcher(P);}finally{wearOn=false;}}
 const keep=equip.bow,im=imgs.bow9,b9=BOW58['9'],k=b.size>0?b.size:1;imgs.bow9=b.im;equip.bow=9;BOW58['9']={size:[b.w,b.h],pivot:b.pivot,scale:b.scale*k,tips:b.tips};
 try{return O.renderArcher(P);}finally{imgs.bow9=im;BOW58['9']=b9;equip.bow=keep;wearOn=false;}};

// ---------- 검수 오버레이 ----------
function drawContacts(z){ctx.save();for(const q of S.log.slice(-40)){const m=s.slots[q.id],a=1-(s.tick-q.tick)/60;if(!m||a<=0||a>1)continue;ctx.globalAlpha=a;ctx.lineWidth=2/z;ctx.strokeStyle='#ff3df2';ctx.beginPath();ctx.arc(m.x+q.contact.x,m.y+q.contact.y,5/z,0,7);ctx.stroke();ctx.strokeStyle='#28e5ff';ctx.beginPath();ctx.arc(m.x+q.enginePoint.x,m.y+q.enginePoint.y,3/z,0,7);ctx.stroke();}ctx.restore();}
function overlay(){const z=cam?.z;if(!z||!(S.debug.collider||S.debug.mask||S.debug.ground))return;const alpha=Math.min(1,acc/10);ctx.save();ctx.translate(cam.x,cam.y);ctx.scale(z,z);for(const m of s.slots){if(!m.alive)continue;const x=m.px+(m.x-m.px)*alpha,y=m.py+(m.y-m.py)*alpha;
  if(S.debug.mask){const b=bodyOf(m);if(b?.mask){ctx.fillStyle='#ffe60055';const w=Math.abs(b.kx)/N,h=b.ky/N;for(let v=0;v<N;v++)for(let u=0;u<N;u++)if(b.mask.bits[v*N+u]){const p=worldPoint244(b,((u+.5)/N-b.ax)*b.kx,((v+.5)/N-b.ay)*b.ky);ctx.fillRect(x+p.x-w/2,y+p.y-h/2,w,h);}}}
  if(S.debug.collider){ctx.strokeStyle='#28e5ff';ctx.lineWidth=1.6/z;ctx.beginPath();ctx.ellipse(x,y+engineOffset(m),m.radius*(s.config.growth?.58:1),m.radius*(s.config.growth?.64:1),0,0,7);ctx.stroke();}
  if(S.debug.ground){ctx.strokeStyle='#ff9b2f';ctx.lineWidth=2/z;ctx.beginPath();ctx.moveTo(x-18/z,y+m.radius);ctx.lineTo(x+18/z,y+m.radius);ctx.stroke();}}
 ctx.restore();}
render=function(now){frameNo++;warm();if(frameNo%120===0)trim(null);const r=O.render(now);if(S.enabled)overlay();return r;};
S.reset=()=>{impacts288.length=0;queue.length=0;zones.clear();lastCast.clear();warmed='';fly.clear();hitDir.clear();S.log.length=0;S.stats={hits:0,tipErrMax:0};bgK='';arrowTex.clear();textMetrics113.clear();textCache26.clear();bitmapBytes113=0;bgKey='';};
S.set=(k,v)=>{impacts288.length=0;if(k==='enabled')S.enabled=v;else S.flags[k]=v;bgK='';bgKey='';textMetrics113.clear();textCache26.clear();bitmapBytes113=0;fly.clear();queue.length=0;};
S.reload=async m=>{const keep=M;M=merge(okOld?M1:null,m);for(const k of KINDS)for(const [id,q] of Object.entries(M[k])){const o=keep[k]?.[id];if(o?.im&&o.image===q.image&&o.base===q.base&&o.sha256===q.sha256)q.im=o.im;else if(o&&o.sha256!==q.sha256)delete img[(q.base||BASE)+q.image];if(!q.im&&q.image&&EAGER(q))q.im=load(q.image,q.base);}if(M.numbers)for(const st of Object.values(M.numbers.styles))st.im=load(st.image,M.numbers.base);Nn=M.numbers;long=longOf();S.manifest=M;idx=null;routeCache292.clear();tunedCache.clear();cells.clear();cellBytes=0;masks.clear();S.reset();warm();await Promise.all(waits);S.reset();};
console.info('[studio] 어댑터 v'+VERSION+' 활성 · 스프라이트',Object.keys(M.sprites).length,'· 이펙트',Object.keys(M.vfx).length);
})();
