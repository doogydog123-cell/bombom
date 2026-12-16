// Shared rigid-part facility definitions. Field meshes and card previews use these exact dimensions/colors.
export function facilityParts(kind){
 const rows=[];const add=(color,w,h,d,x,y,z)=>rows.push({color:weatheredColor(color),w,h,d,x,y,z});
   if(kind===1){add(0x666b59,3.6,2.2,3.0,0,1.1,0);add(0x333e3c,3.8,.35,3.2,0,2.3,0);add(0x252d2e,.9,1.5,.1,0,.75,1.51);for(const x of [-1.1,1.1])add(0x9eb4a2,.65,.45,.12,x,1.5,1.53);add(0x90794c,.12,1.5,.12,1.3,3,0);add(0x4f8c9b,.9,.45,.1,.85,3.5,0)}
   if(kind===0){add(0x65523d,2.7,.4,2.5,0,.2,0);add(0x3b3630,1.7,1.5,1.6,0,.95,0);for(const x of [-.8,.8])add(0xb18a46,.18,2,.18,x,1,0);add(0xb18a46,2,.22,.3,0,2,0);for(const x of [-.65,0,.65])add(0xc4a052,.35,.35,.35,x,.3,1.45)}
   if(kind===8){add(0x455949,3.4,1.55,2.4,0,.78,0);add(0x77856a,3.6,.38,2.7,0,1.74,0);add(0x293838,.9,1.25,.12,0,.63,1.22);for(const x of [-1.1,1.1])add(0x8c9c85,.6,.42,.12,x,1.1,1.23)}
   // Cosmetic details share material batches; never add navigation or collision obstacles.
   if(kind===1){add(0x424e49,4.1,.15,3.45,0,.075,0);for(const x of [-1.48,1.48]){add(0x424e49,.18,1.9,.2,x,.95,1.6);add(0x9b977b,.24,.18,.24,x,1.94,1.6)}for(const z of [-.9,0,.9])add(0x7e8375,3.3,.07,.13,0,2.51,z);add(0xc3a56e,.72,.20,.20,0,1.72,1.65);}
   if(kind===0){for(const x of [-1,1])add(0x665440,.16,.12,3,x,.09,0);for(const z of [-1.15,-.55,.05,.65,1.25])add(0x8a7958,2.35,.09,.10,0,.05,z);add(0x8e7751,1.15,.30,.65,0,.24,1.1);add(0xceb166,.8,.15,.09,0,2.18,0);}
   if(kind===8){add(0x35453e,3.75,.14,2.9,0,.08,0);for(const x of [-1.35,1.35])add(0x35453e,.14,1.7,.16,x,.85,1.32);for(const z of [-.8,0,.8])add(0x9a9d82,3.3,.08,.08,0,1.98,z);add(0xd3c59b,.65,.19,.12,0,1.55,1.31);}

 // Distinct silhouettes, muted military palette and modular surface details.
 if(kind===1){add(0x8d927b,3.95,.12,3.35,0,2.56,0);for(const x of [-1.4,1.4])add(0x465450,.5,.32,.55,x,2.78,-.85);add(0xd1bb83,.48,.12,.12,0,1.95,1.66);}
 if(kind===0){for(const x of [-1.07,1.07])add(0x484b43,.2,.55,.6,x,.35,-1.03);add(0x81816c,.75,.55,.7,0,.48,-1.1);for(const x of [-.72,.72])add(0xd0a454,.25,.25,.25,x,.48,1.5);}
 if(kind===8){for(const x of [-1.52,1.52])add(0x46564d,.42,.3,.6,x,1.99,-.65);add(0xaab192,.95,.18,.11,0,1.82,1.35);add(0x817354,.56,.46,.5,-1.15,.24,1.62);}
 // Real roof profiles break the crate-like silhouette. Same geometry feeds cards and meshes.
 const roof=(color,w,h,d,x,y,z)=>rows.push({color:weatheredColor(color),w,h,d,x,y,z,shape:'gable'});
 if(kind===1){roof(0x68766b,3.92,.36,3.35,0,2.76,0);add(0x8b927d,.65,.20,.65,-1.2,2.99,-.65);}
 if(kind===8){roof(0x7e8469,3.78,.64,2.92,0,2.18,0);add(0xb0a17a,.88,.13,.12,0,2.02,1.48);}
 if(kind===0){roof(0x79725e,2.34,.42,1.5,0,2.39,-.36);add(0x8c8062,.12,.9,.12,-1,1.87,-.92);add(0x8c8062,.12,.9,.12,1,1.87,-.92);}
 return rows;
}
export function towerStandParts(){
 const rows=[];const add=(color,w,h,d,x,y,z)=>rows.push({color:weatheredColor(color),w,h,d,x,y,z});
 for(const x of [-.65,.65])for(const z of [-.65,.65])add(0x596260,.18,2.9,.18,x,1.45,z);
 add(0x555e5b,1.85,.24,1.85,0,2.95,0);add(0x414b4b,1.45,.12,1.45,0,3.12,0);
 add(0x4b5551,2.1,.3,2.1,0,.15,0);for(const x of [-.86,.86])add(0x9b987c,.12,.12,1.65,x,2.65,0);
 return rows;
}
export function turretStyle(kind){return {body:weatheredColor(kind===4?0x699cb4:kind===3?0x8b7751:0x58696d),barrelScale:kind===3?1.8:1};}
export function turretHeadParts(kind){
 const {body,barrelScale}=turretStyle(kind);
 return [{color:body,w:.85,h:.52,d:.85,x:0,y:0,z:0},{color:weatheredColor(0x242d30),w:.26*barrelScale,h:.26*barrelScale,d:1.2,x:0,y:0,z:.86,cylinder:true,nearRadius:.13*barrelScale,farRadius:.105*barrelScale},{color:weatheredColor(0x596a55),w:.15,h:.11,d:.08,x:.30,y:.22,z:.44}];
}
export function previewParts(kind,height=3.62){
 if([2,3,4].includes(kind))return [...towerStandParts(),...turretHeadParts(kind).map(p=>({...p,y:p.y+height})),...turretDetailParts(kind).map(p=>({...p,y:p.y+height}))];
 return [...facilityParts(kind),...facilityJoints(kind).flatMap(j=>j.parts.map(p=>({...p,x:p.x+j.x,y:p.y+j.y,z:p.z+j.z})))];
}
// Isometric preview projected from the same rigid part definitions, no image asset or second WebGL context.
const project=([x,y,z])=>[(x-z)*.866,(x+z)*.43-y],depth=([x,y,z])=>x+z+y*.7;
function shade(c,f){return '#'+[16,8,0].map(n=>Math.round(((c>>n)&255)*f).toString(16).padStart(2,'0')).join('');}
export function facilityPreviewSVG(kind){
 const parts=previewParts(kind),faces=[];if(!parts.length)return '';
 const face=(points,color,f)=>faces.push({points:points.map(project),z:points.reduce((s,p)=>s+depth(p),0)/points.length,fill:shade(color,f)});
 for(const p of parts){
  const {x,y,z,w,h,d,color}=p;
  if(p.shape==='gable'){for(const f of gableFaces(p))face(f.points,color,f.shade);continue;}
  if(p.cylinder){
   const near=[],far=[];for(let i=0;i<12;i++){const a=i*Math.PI/6;near.push([x+Math.cos(a)*p.nearRadius,y+Math.sin(a)*p.nearRadius,z-d/2]);far.push([x+Math.cos(a)*p.farRadius,y+Math.sin(a)*p.farRadius,z+d/2]);}
   for(let i=0;i<12;i++){const j=(i+1)%12;face([near[i],near[j],far[j],far[i]],color,.74+.22*(1+Math.sin(i*Math.PI/6))/2)}
   face(far,color,.78);continue;
  }
  const a=x-w/2,b=x+w/2,c=y-h/2,e=y+h/2,f=z-d/2,g=z+d/2;
  face([[b,c,f],[b,c,g],[b,e,g],[b,e,f]],color,.72);
  face([[a,c,g],[b,c,g],[b,e,g],[a,e,g]],color,.86);
  face([[a,e,f],[b,e,f],[b,e,g],[a,e,g]],color,1);
 }
 const points=faces.flatMap(f=>f.points),minX=Math.min(...points.map(p=>p[0])),maxX=Math.max(...points.map(p=>p[0])),minY=Math.min(...points.map(p=>p[1])),maxY=Math.max(...points.map(p=>p[1]));
 const margin=.24,view=[minX-margin,minY-margin,maxX-minX+2*margin,maxY-minY+2*margin].map(n=>n.toFixed(3)).join(' ');
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="'+view+'" width="128" height="128">'+faces.sort((a,b)=>a.z-b.z).map(f=>'<polygon fill="'+f.fill+'" stroke="#283032" stroke-width=".025" stroke-linejoin="round" points="'+f.points.map(p=>p.map(n=>n.toFixed(3)).join(',')).join(' ')+'"/>').join('')+'</svg>';
}

// Rigid joints: local part positions relative to each named pivot.
export function facilityJoints(kind){
 const part=(color,w,h,d,x,y,z)=>({color:weatheredColor(color),w,h,d,x,y,z});
 if(kind===0)return [{name:'mineWinch',x:0,y:1.48,z:0,parts:[part(0x5e6560,1.25,.18,.18,0,0,0),part(0x92978a,.19,.74,.19,0,0,0),part(0xb18a46,.22,.22,.44,0,.34,0)]}];
 if(kind===1)return [{name:'campAntenna',x:-1.2,y:2.65,z:-.7,parts:[part(0x777f71,.075,.78,.075,0,.39,0),part(0x9b9f88,.48,.055,.055,0,.78,0)]}];
 if(kind===8)return [{name:'barracksDoor',x:0,y:.64,z:1.31,parts:[part(0x54675d,.88,1.14,.07,0,0,0),part(0x9c9a76,.075,.14,.08,.3,0,.05)]}];
 return [];
}
export function turretDetailParts(kind){
 const part=(color,w,h,d,x,y,z)=>({color:weatheredColor(color),w,h,d,x,y,z});
 if(kind===2)return [part(0x777d65,.27,.32,.48,-.47,-.04,.12),part(0x383f3d,.24,.14,.48,.49,.12,.08)];
 if(kind===3)return [part(0x8e8566,.28,.42,.5,-.49,-.03,0),part(0x4a5046,.28,.42,.5,.49,-.03,0),part(0xa79a73,.60,.14,.28,0,.32,-.12)];
 if(kind===4)return [part(0x82b7c8,.22,.43,.55,-.50,0,.05),part(0x82b7c8,.22,.43,.55,.50,0,.05),part(0x416477,.56,.14,.30,0,.32,-.1)];
 return [];
}
export const BUILD_SECONDS=.55;
export function constructionPose(elapsed){
 const t=Math.max(0,Math.min(1,elapsed/BUILD_SECONDS));
 return {scaleY:.12+.88*(1-(1-t)**3),done:t>=1};
}
export function jointPose(name,time,active){
 const t=Number.isFinite(time)?time:0;
 if(name==='mineWinch')return {rotationX:active?t*1.8:0,y:0};
 if(name==='campAntenna')return {rotationY:active?Math.sin(t*.75)*.25:0,y:0};
 if(name==='barracksDoor')return {rotationY:0,y:active?.08*(1+Math.sin(t*2)):0};
 return {y:0};
}

// Chapter 1 palette: muted weathered steel, sand and canvas under the same warm light.
// Keep distinguishing colors (particularly frost blue) while adding a shared dust tint.
export const WASTELAND_PALETTE=Object.freeze({ground:0xb4a28a,soil:0x9e917b,foundation:0x817d6d,edge:0x9c9077,mark:0xb6a47e,shadow:0x302b24});
export function weatheredColor(color){
 const dust=0x9a8b70,amount=.10;
 return [16,8,0].reduce((v,shift)=>v|(Math.round(((color>>shift)&255)*(1-amount)+((dust>>shift)&255)*amount)<<shift),0);
}
const slotKinds={511000:[1],121000:[0],531000:[2,3,4],581000:[8]};
export function facilityGroundPlan(slot){
 const parts=(slotKinds[slot]||[]).flatMap(k=>previewParts(k));
 if(!parts.length)return null;
 const width=2*Math.max(...parts.map(p=>Math.abs(p.x)+p.w/2))+.5;
 const depth=2*Math.max(...parts.map(p=>Math.abs(p.z)+p.d/2))+.5;
 return {width,depth,baseY:.03,shadowWidth:width,shadowDepth:depth};
}

// Six faces of a triangular-prism roof; clockwise winding viewed from outside.
export function gableFaces(p){
 const {x,y,z,w,h,d}=p,a=x-w/2,b=x+w/2,c=y-h/2,e=y+h/2,f=z-d/2,g=z+d/2;
 const A=[a,c,f],B=[b,c,f],C=[x,e,f],D=[a,c,g],E=[b,c,g],F=[x,e,g];
 return [{points:[A,C,B],shade:.77},{points:[D,E,F],shade:.86},{points:[A,D,F,C],shade:1},{points:[B,C,F,E],shade:.87},{points:[A,B,E,D],shade:.64}];
}
