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
 // Production facility kinds outside the Chapter 1 test map.
 if(kind===5){add(0x666d66,4.3,.28,1.65,0,.14,0);add(0x858b7e,4,1.65,1.15,0,1.03,0);for(const x of [-1.55,0,1.55]){add(0x505d59,.48,2.03,1.5,x,1.015,0);add(0x9da28d,.55,.18,1.65,x,2.05,0)}add(0x444e4c,4.2,.18,1.3,0,1.94,0);}
 if(kind===6||kind===7){const heavy=kind===7;add(0x454f46,4.1,.22,3.55,0,.11,0);add(heavy?0x626f75:0x77705a,3.85,1.9,3.25,0,1.12,0);roof(heavy?0x4e6267:0x685f4c,4,.55,3.4,0,2.28,0);add(0x293638,1.6,1.55,.13,0,.86,1.66);for(const x of [-1.42,1.42]){add(0x3d4b49,.28,1.85,.26,x,1.02,1.65);add(0x9ca888,.43,.25,.13,x,1.55,1.83)}if(heavy){for(const x of [-1.35,1.35])add(0x3b484c,.9,.32,1.5,x,2.4,-.2);add(0xa0a99b,.85,.15,.13,0,1.85,1.78)}else{add(0x45483d,1.05,.4,.9,-1.3,2.36,-.7);for(const x of [-1.55,-1.08])add(0x303939,.18,.22,1.45,x,2.65,-.4);add(0xc7a86f,.7,.15,.13,0,1.85,1.78)}}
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
 if(kind===6||kind===7)return [{name:'barracksDoor',x:0,y:.83,z:1.75,parts:[part(0x53635b,1.55,1.45,.08,0,0,0),part(0xb0a47b,.1,.18,.09,.48,0,.08)]}];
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

// Production art pass: weathered equipment, differentiated silhouettes and real upgrade levels.
// All dimensions are visual only; the production collision box remains authoritative.
export const facilityArtNames=['채굴 설비','방어 기지','기관총 포탑','박격포 포탑','빙결 포탑','강화 성벽','포병 병영','장갑병 병영','보병 병영'];
export function visualLevel(level){return Math.max(0,Math.min(4,Math.trunc(Number(level)||0)))}
export function productionTurretHeight(kind){return kind===3?1.92:kind===4?2.84:2.58;}
export function productionFacilityParts(kind,level=1){
 const lv=visualLevel(level),tower=kind>=2&&kind<=4;
 const rows=tower?[]:kind===5?[]:facilityParts(kind);
 const add=(c,w,h,d,x,y,z,shape)=>rows.push({color:weatheredColor(c),w,h,d,x,y,z,...(shape?{shape}:{})});
 const steel=0x46534f,edge=0x899083,sand=0xa69a7c,dark=0x303b38,canvas=0x767d61;
 // Foundations are kept inside the nominal body envelope, not new obstacles.
 if(tower){
  const body=kind===2?0x77795c:kind===3?0x92734d:0x42686b;
  add(0x48453b,2.16,.20,2.16,0,.10,0);add(0x8a8069,1.98,.18,1.98,0,.29,0);
  // Three distinct pedestals: reinforced MG nest, squat artillery emplacement, cryogenic generator.
  const height=kind===2?2.7:kind===3?1.95:2.55;
  add(body,1.68,height,1.56,0,.38+height/2,0);
  for(const x of [-.72,.72])for(const z of [-.65,.65]){add(steel,.26,height+.10,.26,x,.39+height/2,z);add(edge,.34,.12,.34,x,.39+height,z);}
  for(const z of [-.82,.82]){for(let i=0;i<3;i++){const y=.63+i*(height-.35)/3;add(kind===4?0x527f82:0x686453,1.24,.12,.10,0,y,z);}add(dark,.56,.66,.12,0,.86,z);}
  add(steel,1.94,.23,1.90,0,3.12,0);add(edge,1.7,.12,1.70,0,3.29,0);
  if(kind===2){for(const x of [-.85,.85])add(sand,.27,.62,.82,x,1.17,.25);for(let y=.6;y<2.5;y+=.29)add(0xbba37b,.43,.065,.10,-.60,y,.88);}
  if(kind===3){for(const x of [-.90,.90]){add(0x66503d,.30,.68,1.38,x,.63,0);for(const z of [-.42,0,.42])add(0xb48d52,.22,.31,.24,x,1.12,z);}add(0x565247,1.45,.68,1.45,0,2.65,0);}
  if(kind===4){for(const x of [-.87,.87]){add(0x2f4d50,.28,1.78,.65,x,1.55,0);for(let y=.86;y<2.45;y+=.36)add(0x70c1c5,.30,.12,.68,x,y,0);}add(0x8fcfcd,.58,.14,.12,0,2.68,.80);}
 }else if(kind===0){
  add(steel,2.2,.16,1.28,0,.35,.45);add(dark,.86,.58,.78,0,.57,-.87);
  for(const x of [-.78,.78]){add(steel,.22,.76,.20,x,1.75,.4);add(edge,.2,.13,1.43,x,2.06,.22);}
  add(0x514d3b,1.42,.28,.80,0,.5,1.19);for(let x=-.5;x<=.5;x+=.25)add(0xbda46d,.18,.19,.26,x,.73,1.21);
 }else if(kind===1){
  for(const x of [-1.5,1.5]){add(steel,.44,1.12,.46,x,.61,1.43);add(edge,.46,.12,.48,x,1.21,1.43);}
  add(dark,1.17,.16,.12,0,1.79,1.68);for(const x of [-.44,.44])add(0x91b0a6,.11,.09,.07,x,1.79,1.76);
  add(steel,1.05,.24,.68,.9,2.98,-.55);for(let x=.56;x<1.4;x+=.18)add(edge,.06,.065,.57,x,3.13,-.55);
  add(0x9b8054,.61,.12,.48,-1.1,.2,-1.34);
 }else if(kind===5){
  // Repeating low barricade panels with visibly joined steel plates and concrete posts.
  add(0x595649,4.6,.24,1.65,0,.12,0);
  for(let i=0;i<5;i++){const x=(i-2)*.84;add(0x80725a,.86,1.00,.69,x,.70,0);add(0x4b5149,.80,.18,.74,x,1.27,0);add(0x9a8b6b,.72,.11,.12,x,.46,.41);for(const u of [-.28,.28])add(0xbbb08c,.07,.09,.07,x+u,1.02,.40);}
  for(let i=0;i<6;i++){const x=(i-2.5)*.84;add(0x55564a,.23,1.56,1.12,x,.85,0);add(0x98927a,.35,.17,1.24,x,1.69,0);add(0x686250,.12,.32,.1,x,1.89,0);}
  add(0x494e45,4.48,.08,.11,0,1.96,0);
 }else{
  const heavy=kind===7,arty=kind===6,w=kind===8?1.45:1.75,front=kind===8?1.35:1.67;
  for(const x of [-w,w]){add(steel,.18,.85,.32,x,.48,front-.2);add(edge,.24,.13,.38,x,.95,front-.2);}
  add(dark,kind===8?.74:1.28,.13,.13,0,kind===8?1.53:1.77,front+.09);
  const c=heavy?0x8e9c96:arty?0xb79b61:0x9cae82;for(const x of [-.24,.24])add(c,.19,.09,.07,x,kind===8?1.53:1.77,front+.18);
  if(heavy){for(const x of [-1.23,1.23]){add(dark,.8,.35,.86,x,.39,1.39);add(edge,.78,.12,.89,x,.63,1.39);}}
  else if(arty){for(const x of [-1.25,1.25]){add(0x8b7957,.48,.41,.6,x,.34,1.49);add(dark,.52,.09,.65,x,.59,1.49);}}
  else{add(canvas,1.3,.22,.62,0,1.94,1.03);add(steel,.11,.42,.11,-.6,1.6,1.33);add(steel,.11,.42,.11,.6,1.6,1.33);}
 }
 // Visible front armor and faction markings, built as geometry rather than decals.
 if(kind===1){for(const x of [-1.34,1.34])add(0x9d9e84,.38,.11,.12,x,1.37,1.71);add(0xb1a37a,.90,.08,.12,0,1.88,1.8);}
 if(kind===6){add(0xae9462,2.8,.065,.28,0,2.61,-.22);for(const x of [-.54,0,.54])add(0xa48b58,.13,.33,.12,x,1.91,1.87);}
 if(kind===7){add(0x9da99c,2.6,.065,.25,0,2.61,-.22);add(0x81928c,1.05,.28,.10,0,1.99,1.86);}
 if(kind===8){add(0x9ca882,2.45,.065,.21,0,2.50,-.15);}
 // Upgrades: additional armored plates, brackets and a distinct high-tier silhouette.
 if(lv>=2){
  if(tower){for(const x of [-.88,.88])add(edge,.19,.61,.76,x,.66,-.44);add(steel,1.72,.16,.37,0,2.74,.66);}
  else if(kind===5){for(const x of [-1,1])add(steel,1.34,.66,.17,x,1.36,.7);}
  else if(kind===0){add(steel,.64,.53,.62,-.97,.72,-.6);add(sand,.64,.11,.64,-.97,1.03,-.6);}
  else{const w=kind===8?1.3:1.55,z=kind===8?1.25:1.56;for(const x of [-w,w])add(steel,.35,.7,.22,x,.75,z);}
 }
 if(lv>=3){
  if(tower){for(const x of [-.7,.7])add(steel,.39,.34,1.68,x,2.91,0);add(edge,.52,.2,.42,0,1.65,-.8);}
  else if(kind===5){add(edge,3.45,.35,.65,0,2.17,0);for(const x of [-1.05,1.05])add(steel,.38,.39,.82,x,2.28,0);}
  else if(kind===0){add(steel,.64,.42,.78,1.0,1.06,-.4);add(edge,.12,.81,.12,1.0,1.66,-.4);}
  else{const y=kind===8?2.55:kind===1?3.02:2.75;add(steel,.83,.27,.66,0,y,-.53);add(edge,.63,.10,.44,0,y+.19,-.53);}
 }
 if(lv>=4){
  if(tower){add(edge,1.38,.18,1.42,0,3.22,0);for(const z of [-.62,.62])add(steel,.42,.27,.30,0,2.92,z);}
  else if(kind===5){for(const x of [-1.55,0,1.55])add(steel,.47,.24,.86,x,2.46,0);}
  else if(kind>=6){const y=kind===8?2.55:2.75;for(const x of [-.98,.98])add(steel,.65,.25,.75,x,y,-.5);}
 }
 if(tower){const ratio=productionTurretHeight(kind)/3.62;for(const p of rows){p.y*=ratio;p.h*=ratio;}}
 return rows;
}
export function productionTurretParts(kind,level=1){
 const lv=visualLevel(level),rows=[],barrel=[],add=(a,c,w,h,d,x,y,z,extra={})=>a.push({color:weatheredColor(c),w,h,d,x,y,z,...extra});
 const body=kind===4?0x527b80:kind===3?0x78694d:0x53645c,metal=0x323e3e,edge=0x89928a;
 add(rows,metal,1.13,.22,1.06,0,-.19,0);add(rows,body,1.03,.58,.98,0,.09,-.06);add(rows,edge,.96,.13,.86,0,.45,-.09);
 if(kind===2){add(rows,0xa99a70,.42,.49,.75,-.7,.05,-.05);for(let z=-.28;z<=.28;z+=.18)add(rows,0x4a554c,.42,.08,.055,-.7,.17,z);add(rows,metal,.34,.38,.58,.69,.05,-.12);add(barrel,metal,.32,.31,.84,0,.05,.67);add(barrel,0x758276,.34,.34,.13,0,.05,1.05);add(barrel,metal,.19,.19,.72,0,.05,1.24,{cylinder:true,nearRadius:.095,farRadius:.095});add(barrel,edge,.30,.28,.16,0,.05,1.62);}
 if(kind===3){for(const x of [-.67,.67])add(rows,metal,.31,.58,.75,x,.02,-.03);add(rows,0x998563,.63,.18,.54,0,.39,-.12);add(barrel,metal,.56,.56,1.12,0,.04,.65,{cylinder:true,nearRadius:.28,farRadius:.23});add(barrel,edge,.63,.63,.17,0,.04,1.27,{cylinder:true,nearRadius:.315,farRadius:.315});add(barrel,metal,.40,.40,.07,0,.04,1.38,{cylinder:true,nearRadius:.20,farRadius:.20});}
 if(kind===4){for(const x of [-.68,.68]){add(rows,0x456364,.36,.60,.82,x,.04,-.02);for(let z=-.26;z<=.26;z+=.25)add(rows,0x9bcac8,.36,.44,.11,x,.07,z);}add(barrel,0x345354,.38,.36,.96,0,.04,.66);for(const x of [-.19,.19])add(barrel,0x93c5c5,.10,.13,.94,x,.10,.72);add(barrel,metal,.50,.47,.21,0,.04,1.19);add(barrel,0x8ccbd1,.26,.25,.08,0,.04,1.33);}
 // Readable even in a small top-down view: long twin MG barrels, round mortar muzzle,
 // and bright opposed cryogenic coils. All use the same warm metal and dust palette.
 if(kind===2){for(const x of [-.20,.20]){add(barrel,metal,.17,.17,.83,x,.06,1.18,{cylinder:true,nearRadius:.085,farRadius:.085});add(barrel,edge,.23,.23,.12,x,.06,1.64);}add(rows,0xb4a16d,.48,.12,.55,-.70,.37,-.04);}
 if(kind===3){add(rows,0x78604a,1.38,.23,1.32,0,-.35,0);add(barrel,0xa9946a,.81,.81,.19,0,.04,1.21,{cylinder:true,nearRadius:.405,farRadius:.405});add(barrel,0x252e2a,.55,.55,.04,0,.04,1.41,{cylinder:true,nearRadius:.275,farRadius:.275});}
 if(kind===4){for(const x of [-.69,.69]){add(rows,0x9bd8df,.27,.33,.35,x,.47,.09,{shape:'gable'});add(rows,0x65b8c0,.36,.24,.60,x,.19,-.02);}add(rows,0x76cbd1,.53,.13,.57,0,.56,0);add(barrel,0xb4e4e6,.37,.37,.14,0,.04,1.39);}
 if(lv>=2){for(const x of [-.51,.51])add(rows,edge,.12,.29,.81,x,.27,-.04);}
 if(lv>=3){add(rows,metal,.64,.22,.64,0,.59,-.21);add(rows,kind===4?0x93bfc0:0xb7a274,.35,.09,.14,0,.73,.04);}
 if(lv>=4){for(const x of [-.31,.31])add(rows,edge,.19,.22,.40,x,.65,-.35);}
 const factor=kind===3?1.37:kind===4?1.30:1.23;for(const p of [...rows,...barrel]){for(const k of ['x','y','z','w','h','d','nearRadius','farRadius'])if(Number.isFinite(p[k]))p[k]*=factor;}
 return {head:rows,barrel};
}
export function turretPose(kind,shotAge=Infinity){const t=Math.max(0,Number(shotAge)),duration=kind===3?.24:kind===4?.17:.12;const pulse=Number.isFinite(t)?Math.max(0,1-t/duration):0;return {pitch:kind===3?-.55:kind===4?-.10:-.035,recoil:pulse*(kind===3?.31:kind===4?.08:.20),flash:pulse};}
export function barrelPoint(p,pose){const c=Math.cos(pose.pitch),s=Math.sin(pose.pitch),z=p[2]-pose.recoil;return [p[0],p[1]*c-z*s,p[1]*s+z*c]}
