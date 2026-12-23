/* One animation path for the bench and the opt-in battle view. No simulation writes. */
window.YAR331=(()=>{
'use strict';
const D=window.Pose331,sexes=['male','female'],params=new URLSearchParams(location.search),test=!!document.currentScript.dataset.workbench;
const urlBody=params.get('archer331'),urlHead=sexes.includes(params.get('head331'))?params.get('head331'):urlBody;
const override=sexes.includes(urlBody),legacyOverride=urlBody==='legacy';
let body=override?urlBody:null,head=override?urlHead:null,enabled=override&&archer317Enabled&&params.get('archer315')!=='off';
const smoothEnabled=params.get('smooth335')!=='off';
const M=window.Pose333,bodyEnabled=params.get('motion333')!=='off',bodyArt={};
// YAR337: lossless lower-body atlas packing is game-only. Studio and fallbacks
// use the original atlas layout; no pose, timing or equipment schema changes.
const compact337=!test&&params.get('compact337')!=='off';
const compactMeta337={"maleoriginal":["male_original_lower.webp",32,10,173,228,8],"malenormal":["male_normal_lower.webp",33,10,171,228,8],"malerapid":["male_rapid_lower.webp",34,11,167,227,8],"femaleoriginal":["female_original_lower.webp",31,27,155,211,8],"femalenormal":["female_normal_lower.webp",31,27,155,211,8],"femalerapid":["female_rapid_lower.webp",32,28,153,210,8]};
const compactImages337=new WeakMap();
async function lower337(sex,mode,original){
 const meta=compactMeta337[sex+mode];
 if(compact337&&meta){
  try{
   const im=new Image();im.src='./assets/archer337/'+meta[0]+'?v=337';await im.decode();
   if(im.naturalWidth!==meta[3]*meta[5]||im.naturalHeight!==meta[4]*4)throw Error('337 atlas dimensions');
   compactImages337.set(im,meta);return im
  }catch(e){console.warn('337 하체 압축 아틀라스 실패. 원본 사용.',e)}
 }
 const im=new Image();im.src=original;await im.decode();return im
}

let bodyReady=false,ready=false,faceReady=false,detailReady=false,serial340=0,status340='legacy';
const art={},clamp=(x,a,b)=>Math.max(a,Math.min(x,b)),mix=(a,b,w)=>a+(b-a)*w;
const faceMeta={male:{x:123,y:92,w:78,h:60},female:{x:96,y:37,w:28,h:20}};
const faceArt={},faceEnabled=params.get('face332')!=='off';
function blink332(ms,phase){
 if(!Number.isFinite(ms)||ms<0)return 0;
 // Independent clock; do not blink on every shot or while fully aiming / releasing.
 if(phase>=6&&phase<12)return 0;
 const t=ms%4310;if(t<3920||t>=4090)return 0;
 return t<3965||t>=4045?1:2;
}
function drawFace332(sex,n,x,y,blink){
 const {w,h,x:ox,y:oy}=faceMeta[sex],im=faceArt[sex+blink];
 ctx.drawImage(im,n%6*w,Math.floor(n/6)*h,w,h,x+ox,y+oy,w,h);
}
const detailEnabled=bodyEnabled&&params.get('detail334')!=='off',detail={};
const pending340=new Map();
function image340(group,key,target,path,loader){
 const id=group+'/'+key;
 if(target[key])return Promise.resolve(target[key]);
 if(pending340.has(id))return pending340.get(id);
 const task=(async()=>{
  const im=loader?await loader():await (async()=>{const im=new Image();im.src=path;await im.decode();return im})();
  target[key]=im;return im;
 })().finally(()=>pending340.delete(id));
 pending340.set(id,task);return task
}
let load=Promise.resolve(false);
function start340(){
 const generation=++serial340,bs=test?sexes:[body],hs=test?sexes:[head];
 ready=faceReady=bodyReady=detailReady=false;
 if(!test&&!enabled){status340='legacy';return load=Promise.resolve(false)}
 status340='loading';
 const group=(jobs)=>Promise.all(jobs).then(()=>true).catch(e=>{console.warn('340 궁수 에셋 준비 실패',e);return false});
 const baseKeys=[...new Set([...hs.map(s=>s+'_head'),...bs.flatMap(s=>['lower','torso','upper','forehand'].map(k=>s+'_'+k)),...D.key])];
 const base=group(baseKeys.map(k=>image340('base',k,art,'./assets/archer331/'+k+'.webp',k.endsWith('_lower')?()=>lower337(k.slice(0,-6),'original','./assets/archer331/'+k+'.webp'):null)));
 const face=test||faceEnabled?group(hs.flatMap(s=>[0,1,2].map(k=>image340('face',s+k,faceArt,'./assets/archer332/'+s+'_face'+k+'.webp?v=332')))):Promise.resolve(false);
 const lower=M&&(test||bodyEnabled)?group(bs.flatMap(s=>['normal','rapid'].map(k=>image340('lower',s+k,bodyArt,'',()=>lower337(s,k,'./assets/archer333/'+s+'_'+k+'_lower.webp?v=333'))))):Promise.resolve(false);
 const detailKeys=[...new Set([...bs.flatMap(s=>s==='male'?['male_upper','male_torso']:['female_upper','female_forehand','female_torso']),...(test||faceEnabled?hs.flatMap(s=>s==='male'?['male_eyes']:['female_head','female_eyes']):[])])];
 const top=test||detailEnabled?group(detailKeys.map(k=>image340('detail',k,detail,'./assets/archer334/'+k+'.webp?v=334'))):Promise.resolve(false);
 return load=Promise.all([base,face,lower,top]).then(([ok,f,b,t])=>{
  if(generation!==serial340)return false;
  faceReady=f;bodyReady=b;detailReady=t;
  ready=ok&&(test||override||((!faceEnabled||f)&&(!bodyEnabled||b)&&(!detailEnabled||t)));
  status340=ready?'ready':'failed';return ready
 });
}
function select340(v){
 if(test||override||legacyOverride)return load;
 const nextBody=COSTUME340_BODIES[v.body],nextHead=COSTUME340_HEADS[v.head];
 const nextEnabled=!!(nextBody&&nextHead&&archer317Enabled&&params.get('archer315')!=='off');
 if(nextEnabled===enabled&&nextBody===body&&nextHead===head&&status340!=='failed')return load;
 body=nextBody;head=nextHead;enabled=nextEnabled;return start340()
}
if(test||override)start340();
function detailHead(s,q,blink){
 const f=s==='female',im=detail[s+'_eyes'],i=clamp(Math.round(q.d*8),0,8);
 if(f){
  // Rotate the facial features as a unit. Offset only the loose ends below the neck.
  const hair=detail.female_head,lag=(q.l-q.h)*.046-.023*q.recoil;
  ctx.drawImage(hair,0,0,520,246,-94,-61,130,61.5);
  ctx.save();ctx.transform(1,0,lag,1,0,0);
  ctx.drawImage(hair,0,244,520,416,-94,0,130,104);ctx.restore();
  ctx.drawImage(im,112*i,80*blink,112,80,-8,-29,28,20);
 }else{
  ctx.drawImage(art.male_head,-166,-191);
  ctx.drawImage(im,78*i,60*blink,78,60,-43,-99,78,60)
 }
}


const active=()=>ready&&enabled;
function motion(sex,phase,mode=bodyEnabled?'normal':'original'){
 const ix=clamp(Math.round(phase*2),0,30);
 const n=ix===19?18:ix;return bodyReady&&bodyArt[sex+mode]&&M.poses[mode]?M.poses[mode][sex][n]:D.poses[sex][n]
}
// YAR335: continuous upper-body motion; discrete lower atlas uses closest sample.
function continuous(sex,phase,mode){
 const p=clamp(phase,0,15),base=motion(sex,p,mode);
 // Preserve release boundary and the exact pre-shot pose.
 const hold=p>=9&&p<10, pp=hold?9:p;
 const lo=Math.floor(pp*2)/2,hi=Math.min(15,lo+.5),a=motion(sex,lo,mode),b=motion(sex,hi,mode);
 const t=(pp-lo)*2,q={...(hold?a:base),sample:Math.round((hold?a:base).i*2),phase:p};
 for(const k of ['hip','neck','shB','shD','elB','elD','wrist','nock','tip','grip'])
  q[k]=a[k].map((x,j)=>mix(x,b[k][j],t));
 for(const k of ['d','k','l','hem','w','h','b','recoil','string','angle'])
  q[k]=mix(a[k],b[k],t);
 // A less bent bow arm, without moving the shoulder, grip or firing axis.
 const dx=q.grip[0]-q.shB[0],dy=q.grip[1]-q.shB[1],den=dx*dx+dy*dy;
 const u=((q.elB[0]-q.shB[0])*dx+(q.elB[1]-q.shB[1])*dy)/den;
 const mid=[q.shB[0]+u*dx,q.shB[1]+u*dy];
 q.elB=q.elB.map((x,j)=>mix(mid[j],x,.68));
 q.loaded=p<10||p>=15;
 return q;
}
// 336 is opt-in through the same candidate selection as 335. No simulation writes.
const linkEnabled=params.get('joint336')!=='off';
function curve336(t){t=clamp(t,0,1);return t*t*(3-2*t)}
function linked(sex,phase,mode){
 const p=clamp(phase,0,15),q=continuous(sex,p,mode),fast=mode==='rapid';
 const ease=(a,b)=>curve336((p-a)/(b-a));
 // A shot begins at the held position, then settles on the existing follow-through.
 // Never interpolate the loaded flag, the game clock, or a projectile.
 if(p>=10&&p<10.5){
  const a=continuous(sex,9,mode),u=ease(10,10.5);
  for(const key of ['hip','neck','shB','shD','elB','elD','wrist','nock','tip','grip'])
   q[key]=q[key].map((x,i)=>mix(a[key][i],x,u));
  for(const key of ['d','k','l','hem','w','h','b','recoil','string','angle'])
   q[key]=mix(a[key],q[key],u);
  if(u<.44){q.sample=a.sample;q.legs=a.legs}
 }
 // Keep the back elbow at shooting height. The wrist leads a short return arc.
 // The bow hand and the arrow guide remain fixed to their original anchors.
 const lift=ease(10,10.94)*(1-ease(11.15,12.95));
 const reach=ease(12.06,13.93)*(1-ease(14.02,15));
 const scale=fast?.72:1;
 // Delay the elbow by a fraction of the follow-through. Keep reach unloaded.
 if(p>=10&&p<10.95){
  const h=motion(sex,9,mode),travel=ease(10,10.95);
  for(const k of ['elD','wrist','nock','tip'])q[k][0]=mix(h[k][0],q[k][0],travel);
 }
 const extend=scale*13.2*reach;
 q.elD[0]+=.68*extend;
 q.wrist[0]+=extend;
 q.nock[0]+=extend;q.tip[0]+=extend;
 q.wrist[1]+=scale*(2.1*reach-2.35*lift);
 q.roll336=scale*(-.26*lift+.094*reach);
 q.catch336=ease(13.04,14.45);
 q.follow336=ease(10,10.85)*(1-ease(11.2,13.55))*scale;
 q.releaseX336=motion(sex,9,mode).nock[0];
 q.linked336=true;
 return q
}
// Split the original texture in the local coordinate system of the forearm.
// The cuff covers the overlap. No new body part or external texture is loaded.
function fore336(im,A,B,b,c,cross,clip,front,q){
 const L=Math.hypot(c[0]-b[0],c[1]-b[1]),len=Math.hypot(B[0]-A[0],B[1]-A[1]);
 const pivot=.683*L,turn=front?q.roll336:0;
 ctx.save();
 if(clip){ctx.beginPath();ctx.arc(c[0],c[1],front?12:10.6,0,Math.PI*2);ctx.clip()}
 ctx.translate(...b);ctx.rotate(Math.atan2(c[1]-b[1],c[0]-b[0]));
 const draw=()=>{
  ctx.save();ctx.scale(L/len,cross);ctx.rotate(-Math.atan2(B[1]-A[1],B[0]-A[0]));
  ctx.drawImage(im,-A[0],-A[1]);ctx.restore()
 };
 if(front&&Math.abs(turn)>.00001){
  ctx.save();ctx.translate(pivot,0);ctx.rotate(turn);ctx.translate(-pivot,0);
  ctx.beginPath();ctx.rect(pivot-3.1,-40,96,80);ctx.clip();draw();ctx.restore();
  ctx.beginPath();ctx.rect(-45,-40,45+pivot+.8,80);ctx.clip();draw()
 }else if(!front){
  // Fold the fingertips behind the handle instead of laying a full open hand across it.
  ctx.beginPath();ctx.moveTo(-42,-42);ctx.lineTo(L+3,-42);
  ctx.lineTo(L+5.8,-5);ctx.quadraticCurveTo(L+10,0,L+5,8);ctx.lineTo(L+3,42);
  ctx.lineTo(-42,42);ctx.closePath();ctx.clip();draw()
 }else draw();
 ctx.restore()
}
function sleeve336(im,A,B,a,b,width,front,q){
 if(!front){bind(im,A,B,a,b,width);return}
 // Keep the shoulder cap rounded even when the projected humerus shortens.
 const len=Math.hypot(a[0]-b[0],a[1]-b[1]),cap=1-curve336((len-14)/25);
 const female=im===detail.female_upper;
 const shoulder=[a[0]+(female?3:0)+5*cap,a[1]-(female?1.5:0)-1.4*cap];
 const extend=1.4+.9*cap;
 // The Aelina upper texture also has the leading edge of a bracer.
 // Tuck that second cuff behind the elbow belonging to the forearm.
 const end=female?[b[0]+4,b[1]-1.65]:[b[0]-extend,b[1]+.48];
 if(female){
  ctx.save();ctx.beginPath();
  ctx.moveTo(b[0]+1,b[1]-26);ctx.lineTo(a[0]+30,a[1]-40);
  ctx.lineTo(a[0]+30,a[1]+40);ctx.lineTo(b[0]+27,b[1]+24);
  ctx.lineTo(b[0]+17,b[1]+9);ctx.quadraticCurveTo(b[0]+6,b[1]+8,b[0]+1,b[1]+5);
  ctx.closePath();ctx.clip()
 }
 bind(im,A,B,shoulder,end,width*(1+.083*cap-.024*q.follow336));
 if(female)ctx.restore()
}

function drawPiece(s,role,n,x,y,mode){
 const im=role==='lower'&&mode&&bodyReady&&bodyArt[s+mode]?bodyArt[s+mode]:art[s+'_'+role],cell=D.profile[s].sheets[role];
 const packed=compactImages337.get(im);
 if(packed){const [,ox,oy,w,h,cols]=packed;ctx.drawImage(im,n%cols*w,Math.floor(n/cols)*h,w,h,x+ox,y+oy,w,h)}
 else if(cell){let [w,h]=cell;ctx.drawImage(im,n%6*w,Math.floor(n/6)*h,w,h,x,y,w,h)}
 else ctx.drawImage(im,x,y)
}
function bind(im,A,B,a,b,cross,clip){
 const len=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1]),angle=(p,q)=>Math.atan2(q[1]-p[1],q[0]-p[0]);
 const scale=len(a,b)/len(A,B);ctx.save();
 if(clip){ctx.beginPath();ctx.arc(b[0],b[1],11,0,Math.PI*2);ctx.clip()}
 ctx.translate(...a);ctx.rotate(angle(a,b));ctx.scale(scale,cross||scale);ctx.rotate(-angle(A,B));ctx.drawImage(im,-A[0],-A[1]);ctx.restore()
}
function shaft(c,kind,x,y,s=1){
 const im=art[kind]||art.base;c.drawImage(im,x-360*166/330*s,y-84*.24*s,384*166/330*s,168*.24*s)
}
function bowData(q){
 const scale=equip.bow===11?.575:.655,F=stringGeometry([0,0],0,q.string),[gx,gy]=q.grip;
 const tips=F.tips.map(([x,y])=>[gx+x*scale,gy+y*scale]);
 const u=(q.nock[1]-tips[0][1])/(tips[1][1]-tips[0][1]),neutral=mix(tips[0][0],tips[1][0],u);
 const t=q.phase===undefined?(q.loaded?1:q.i>=14?Math.max(0,(q.i-14)*.8):0):
 q.loaded?1:clamp((q.phase-13.5)/1.5,0,1)**2;
 const str=[mix(neutral+q.string*7,q.nock[0],t),q.nock[1]];
 if(q.linked336&&!q.loaded){
  // At the release mark the serving and shaft leave the same nock position.
  const rest=neutral+q.string*7;
  str[0]=Math.min(rest,q.releaseX336+100*(q.phase-10));
  if(q.phase>13)str[0]=mix(rest,q.nock[0],q.catch336)
 }
 return {tips,scale,str}
}
function marks(q,bow){
 const draw=(pts,color,dash=[])=>{
  ctx.setLineDash(dash);ctx.strokeStyle=color;ctx.lineWidth=1.5;ctx.beginPath();pts.forEach(p=>ctx.lineTo(...p));ctx.stroke();
  ctx.setLineDash([]);for(const p of pts){ctx.beginPath();ctx.arc(...p,3,0,7);ctx.fillStyle='#101c21';ctx.fill();ctx.stroke()}
 };
 ctx.save();draw([[76,470],[282,470]],'#f5c975',[4,3]);
 for(let j of q.legs)draw([q.hip,j.hip,j.knee,j.ankle,j.foot],'#8cffd5');
 draw([q.grip,q.elB,q.shB,q.neck,q.hip],'#8cffd5');draw([q.neck,q.shD,q.elD,q.wrist,q.nock,q.tip],'#ffe0a1');
 draw([bow.tips[0],bow.str,bow.tips[1]],'#efa5ff',[2,2]);ctx.restore()
}
const bodyScale344=Object.freeze({x:1.26,y:1.12,head:1.14});
function aim344(q,pitch=0){
 const a=Math.atan2(Math.sin(pitch*Math.PI/180)/bodyScale344.y,Math.cos(pitch*Math.PI/180)/bodyScale344.x),c=Math.cos(a),s=Math.sin(a),cx=(q.shB[0]+q.shD[0])/2,cy=(q.shB[1]+q.shD[1])/2;
 const rot=p=>[cx+(p[0]-cx)*c-(p[1]-cy)*s,cy+(p[0]-cx)*s+(p[1]-cy)*c];
 const pairs=[['shB','elB','grip'],['shD','elD','wrist']],dist=(p,r)=>Math.hypot(p[0]-r[0],p[1]-r[1]);
 let dx=0,dy=0;
 // Keep both hands on one common shooting axis. Translate that axis, rather than
 // moving the shoulders off the costume or stretching a single arm to reach it.
 for(let pass=0;pass<12;pass++)for(const [sh,el,end] of pairs){
  const p=rot(q[end]),sx=q[sh][0],sy=q[sh][1],x=p[0]+dx-sx,y=p[1]+dy-sy,d=Math.hypot(x,y);
  const L1=dist(q[sh],q[el]),L2=dist(q[el],q[end]),hi=(L1+L2)*1.035,lo=Math.abs(L1-L2)*.985;
  if(d>1e-6){const f=(Math.max(lo,Math.min(hi,d))-d)/d;dx+=x*f;dy+=y*f;}
 }
 const turn=p=>{const v=rot(p);return [v[0]+dx,v[1]+dy]};
 const bow=bowData(q),out={...q};for(const k of ['wrist','nock','tip','grip'])out[k]=turn(q[k]);
 for(const [sh,el,end] of pairs){
  const S=q[sh],T=out[end],x=T[0]-S[0],y=T[1]-S[1],d=Math.hypot(x,y),L1=dist(S,q[el]),L2=dist(q[el],q[end]);
  if(d<1e-5){out[el]=turn(q[el]);continue}
  const stretch=Math.max(1,d/(L1+L2-.001)),l1=L1*stretch,l2=L2*stretch;
  const along=clamp((l1*l1-l2*l2+d*d)/(2*d),-l1,l1),h=Math.sqrt(Math.max(0,l1*l1-along*along)),ux=x/d,uy=y/d;
  const bend=((q[end][0]-S[0])*(q[el][1]-S[1])-(q[end][1]-S[1])*(q[el][0]-S[0]))>=0?1:-1;
  out[el]=[S[0]+ux*along-uy*h*bend,S[1]+uy*along+ux*h*bend];
 }
 return {q:out,bow:{...bow,tips:bow.tips.map(turn),str:turn(bow.str)},angle:a};
}
function render({sex='male',portrait=sex,phase=0,kind='base',strong=false,flight=false,anchors=false,loaded=true,unresolved=false,refine=detailEnabled,smooth335=smoothEnabled,joint336=linkEnabled,face332=faceEnabled,blinkClock=-1,bodyMode=bodyEnabled?'normal':'original',game344=false,pitch344=0}={}){
 if(!ready)return null;
 const improved=!!(smooth335&&refine&&detailReady&&bodyReady&&bodyMode!=='original');
 const joint=improved&&joint336;const raw=joint?linked(sex,phase,bodyMode):improved?continuous(sex,phase,bodyMode):motion(sex,phase,bodyMode),aim=game344?aim344(raw,clamp(pitch344,-27,27)):{q:raw,bow:bowData(raw),angle:0},q=aim.q,n=improved?q.sample:q.i*2,m=D.profile[sex],H=D.profile[portrait],bow=aim.bow;
 const hd=!!(refine&&detailReady&&q.bodyMode&&detail[sex+'_upper']),focus=hd&&face332&&detail[portrait+'_eyes'];
 ctx.save();ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
 if(game344){ctx.translate(180,470);ctx.scale(bodyScale344.x,bodyScale344.y);ctx.translate(-180,-470);}
 ctx.save();ctx.translate(138+(joint?(q.hip[0]-m.hip[0])*.4:0),(sex==='male'?215:235)+(joint?(q.hip[1]-m.hip[1])*.35:0));ctx.scale(.78,.78);drawPart('quiver',[0,0],-15);ctx.restore();
 drawPiece(sex,'lower',n,72,236,q.bodyMode);
 const arm=(front,clip=false)=>{
  const [a,b,c]=front?[q.shD,q.elD,q.wrist]:[q.shB,q.elB,q.grip];
  if(joint&&hd){
   const male=sex==='male';
   if(!clip){
    if(male)sleeve336(detail.male_upper,[154,89],[97,275],a,b,front?mix(.146,.178,q.d):.181,front,q);
    else sleeve336(detail.female_upper,[209,91],[162,310],a,b,front?mix(.245,.29,q.d):.315,front,q)
   }
   if(male)fore336(art.male_forehand,m.fore[0],m.fore[1],b,c,m.fore[2],clip,front,q);
   else fore336(detail.female_forehand,[145,78],[83,300],b,c,.29,clip,front,q);
   return
  }
  if(hd){
   if(sex==='male'){
    if(!clip)bind(detail.male_upper,[154,89],[97,275],a,b,front?(improved?mix(.146,.178,q.d):.178):.181);
    bind(art.male_forehand,m.fore[0],m.fore[1],b,c,m.fore[2],clip)
   }else{
    if(!clip)bind(detail.female_upper,[209,91],[162,310],a,b,front?(improved?mix(.245,.29,q.d):.29):.315);
    bind(detail.female_forehand,[145,78],[83,300],b,c,.29,clip)
   }
   return
  }
  if(!clip)bind(art[sex+'_upper'],m.upper[0],m.upper[1],a,b,m.upper[2]*(front?.92:1));
  bind(art[sex+'_forehand'],m.fore[0],m.fore[1],b,c,m.fore[2],clip)
 };
 arm(false);
 const [A,B]=m.torso;
 const rot=(a,b)=>Math.atan2(b[1]-a[1],b[0]-a[0]);
 ctx.save();ctx.translate(...q.neck);ctx.rotate(rot(q.neck,q.hip)-rot(A,B));
 ctx.scale(1,Math.hypot(q.hip[0]-q.neck[0],q.hip[1]-q.neck[1])/Math.hypot(B[0]-A[0],B[1]-A[1]));
 const off=sex==='female'?4:0;if(hd&&sex==='male')ctx.drawImage(detail.male_torso,-A[0],-A[1],100,131);
 else if(hd){
  const u=clamp(Math.round(q.b/.35),0,3),v=clamp(1+Math.round(q.recoil/.4),0,3);
  ctx.drawImage(detail.female_torso,u*258,v*350,258,350,-30,-7,95.55,129.63)
 }else drawPiece(sex,'torso',n,-A[0]-off,-A[1]-off);ctx.restore();
 const enhanced=face332&&faceReady;
 ctx.save();ctx.translate(q.neck[0]+(portrait==='male'?(focus?3.3+1.2*q.d:2):0),q.neck[1]+(focus?2.8:1));
 // Pivot on the existing cervical anchor. No translated neck seam, no changed shot axis.
 ctx.rotate(q.angle+(enhanced?-.012*q.d+.009*q.recoil:0));
 if(focus)ctx.rotate((portrait==='male'?-.045:-.081)*(.56+.44*q.d)+.018*q.recoil);
 if(joint&&focus){
  ctx.translate(portrait==='female'?.7:0,portrait==='female'?1.25:.25);
  ctx.rotate(-.014*q.follow336)
 }
 ctx.scale(H.head[2]*(game344?bodyScale344.head:1),H.head[2]*(game344?bodyScale344.head:1));
 const hx=-H.head[0]-(portrait==='female'?10:0),hy=-H.head[1]-(portrait==='female'?5:0);
 if(focus)detailHead(portrait,q,blink332(blinkClock,phase));
 else {drawPiece(portrait,'head',n,hx,hy);
 if(enhanced)drawFace332(portrait,n,hx,hy,blink332(blinkClock,phase));}
 ctx.restore();
 arm(true);
 ctx.beginPath();ctx.moveTo(...bow.tips[0]);ctx.lineTo(...bow.str);ctx.lineTo(...bow.tips[1]);ctx.strokeStyle='#342330b0';ctx.lineWidth=2.05;ctx.stroke();ctx.strokeStyle='#fff0c6';ctx.lineWidth=1.04;ctx.stroke();
 ctx.save();ctx.translate(...q.grip);ctx.rotate(aim.angle);ctx.scale(bow.scale,bow.scale);flexBow([0,0],0,q.string);ctx.restore();arm(false,true);
 if(q.loaded&&loaded){
  const loadedShaft=k=>{ctx.save();ctx.translate(...q.tip);ctx.rotate(aim.angle);shaft(ctx,k,0,0);ctx.restore()};
  if(unresolved){
   // Only draw the shared shaft until the engine resolves its random special.
   ctx.save();ctx.filter='grayscale(1)';loadedShaft('base');ctx.restore();
  }else loadedShaft(kind);
  arm(true,true)
 }else if(!q.loaded&&flight&&phase<13.7){
  const r=game344?aim344(motion(sex,9,'original'),clamp(pitch344,-27,27)):{q:motion(sex,9,'original'),angle:0};
  const step=(phase-10)*100+(improved?0:51);ctx.save();ctx.translate(r.q.tip[0]+Math.cos(r.angle)*step,r.q.tip[1]+Math.sin(r.angle)*step);ctx.rotate(r.angle);shaft(ctx,kind,0,0);ctx.restore()
 }
 const flashPhase=joint?q.phase:q.i;
 if(strong&&flashPhase>=10&&flashPhase<12){
  const r=flashPhase<11?11:5;ctx.save();ctx.translate(q.grip[0]+11,q.tip[1]);ctx.lineWidth=2;ctx.strokeStyle=D.colors[D.key.indexOf(kind)]||'#ffe390';
  ctx.beginPath();ctx.moveTo(-r,0);ctx.lineTo(r,0);ctx.moveTo(0,-r);ctx.lineTo(0,r);ctx.stroke();ctx.restore()
 }
 // Occlude the string at the fingers during pickup and at the instant of release.
 if(joint&&!q.loaded&&(q.phase>=14.1||q.phase<10.04))arm(true,true);
 if(anchors)marks(q,bow);ctx.restore();return q
}
function kindOf(p){
 const k=p.specialKind||p.kind;
 return D.key.includes(k)?k:'base'
}
function flightKind(p){
 if(!active())return '';
 const k=p.specialKind||p.kind;
 return D.key.includes(k)||['manual','rapid','extra','burst'].includes(k)?kindOf(p):''
}
function state(s,shot,dt,rt){
 const age=shot?s.tick-shot.tick:Infinity;
 if(age===0)return {phase:10,strong:shot.style==='power',kind:shot.kind331||'base'};
 if(s.phase==='draw')return {phase:clamp((1-s.remaining/Math.max(.01,dt))*9,0,9),unresolved:!!s.config.passiveArrows&&!s.config.practice};
 if(age>=0&&age<rt&&shot){
  const p=10+Math.min(4.99,age/Math.max(1,rt)*5);
  return {phase:p,strong:shot.style==='power',kind:shot.kind331||'base'}
 }
 return {phase:0,loaded:false}
}
function modeForTicks(t){return !bodyEnabled?'original':t<=32?'rapid':'normal'}
// YAR344: old archer draw/release rhythm and aim; new art uses compact game proportions.
function battlePose344(P){
 const releasing=P.release315,draw=s.phase==='draw'&&!releasing;
 return {phase:releasing?10+Math.min(4.99,5*P.rel315):draw?9*clamp(P.draw,0,1):15,
 loaded:draw,kind:shot315Last?.kind331||'base',unresolved:draw&&!!s.config.passiveArrows&&!s.config.practice,
 pitch344:clamp((P.aimPitch||0)+(P.idle||0)*34,-27,27)};
}
function battle(P){
 if(!active())return false;
 const dt=E.dtime(s),rt=E.rtime(s),v=battlePose344(P||mainPose315(s.tick/100));
 render({sex:body,portrait:head,...v,game344:true,bodyMode:modeForTicks(dt+rt),blinkClock:s.tick*10});return true
}
const launchMemo344=new WeakMap();
function localRelease344(p){
 const old=p&&launchMemo344.get(p);
 if(old&&old.seq===p.seq&&old.scene===s)return old;
 const born=p?.born??s.tick,shot=shot315Last,dt=E.dtime(s),rt=E.rtime(s),mode=modeForTicks(dt+rt);
 // All arrows of the same volley use the displayed bow, including independently charged arrows.
 const aux=p?.source==='aux185',matched=shot&&shot.tick===born;
 const v=aux&&!matched?battlePose344(mainPose315(s.tick/100)):{phase:9,pitch344:clamp(matched?shot.pitch:(shot315BySeq.get(p?.seq)?.pitch??(p?.angle??p?.releasePitch32??0)*180/Math.PI),-27,27)};
 const raw=bodyReady&&detailReady&&mode!=='original'&&smoothEnabled?(linkEnabled?linked(body,v.phase,mode):continuous(body,v.phase,mode)):motion(body,v.phase,mode);
 const a=aim344(raw,v.pitch344),r={seq:p?.seq,scene:s,tip:a.q.tip,angle:v.pitch344*Math.PI/180};
 if(p&&typeof p==='object')launchMemo344.set(p,r);return r
}
function release(root,p){
 const r=localRelease344(p),tip=r.tip;
 return {dx:root.x+(180+(tip[0]-180)*bodyScale344.x)*root.sc-176,dy:root.y+(470+(tip[1]-470)*bodyScale344.y)*root.sc-258,angle:r.angle}
}
function span344(z,p){const a=localRelease344(p).angle,local=Math.atan2(Math.sin(a)/bodyScale344.y,Math.cos(a)/bodyScale344.x);
 return archerScale31(false,z)*z*166*Math.hypot(Math.cos(local)*bodyScale344.x,Math.sin(local)*bodyScale344.y)}
function profile(v){
 if(!v||typeof v!=='object'||Object.keys(v).sort().join()!=='arrow,body,head,schema,strong,tier'||v.schema!==D.schema||!sexes.includes(v.body)||!sexes.includes(v.head)||!D.key.includes(v.arrow)||!Number.isInteger(v.tier)||v.tier<0||v.tier>11||typeof v.strong!=='boolean')throw Error('331 머리·몸통 규격을 확인하세요. 기존 JSON은 코스튬 공방에서 엽니다.');
 return v
}
function launchAxis(out,p,z,alpha=1){
 if(!active()||!mainLaunch315(p)||p.pierceCount||p.pierced||!Number.isFinite(p.born))return;
 const age=Math.max(0,s.tick-p.born-1+alpha);if(age>=12)return;
 const anchor=release(archerRoot34(false,z),p),x=p.px+(p.x-p.px)*alpha,y=p.py+(p.y-p.py)*alpha;
 const u=clamp(age/12,0,1),w=1-u*u*(3-2*u);
 // Start exactly at the drawn tip, then blend into the normal contact renderer.
 const angle=out.angle,delta=Math.atan2(Math.sin(angle-anchor.angle),Math.cos(angle-anchor.angle));
 out.x=mix(out.x,x+anchor.dx,w);out.y=mix(out.y,y+anchor.dy,w);out.angle=angle-delta*w;
}
return Object.freeze({get load(){return load},active,get body(){return body},get head(){return head},select340,status340:()=>status340,override340:override||legacyOverride,continuous,linked,blink332,faceReady:()=>faceReady,bodyReady:()=>bodyReady,detailReady:()=>detailReady,modeForTicks,motion,bowData,render,release,kindOf,flightKind,shaft,state,battle,profile,launchAxis,aim344,bodyScale344,battlePose344,span344})
})();
