/* Y23 board topology catalog: hand-authored silhouettes, deterministic transforms.
   Pilot is limited to stages 17–22; endless recipes are a development API only. */
(function(g){'use strict';
const N=8;
const bases=[
 ['round','둥근 사탕','01111110 11111111 11111111 11111111 11111111 11111111 11111111 01111110'],
 ['cross','십자 광장','00111100 00111100 11111111 11111111 11111111 11111111 00111100 00111100'],
 ['diamond','보석 광장','00011000 00111100 01111110 11111111 11111111 01111110 00111100 00011000'],
 ['step','계단 길','11111000 11111100 11111110 11111111 01111111 00111111 00111111 00011111'],
 ['hourglass','모래시계','11111111 11111111 01111110 00111100 00111100 01111110 11111111 11111111'],
 ['ring','도넛 고리','01111110 11111111 11111111 11100111 11100111 11111111 11111111 01111110'],
 ['heart','하트 정원','01100110 11111111 11111111 11111111 01111110 01111110 00111100 00011000'],
 ['crown','왕관','11011011 11011011 11111111 11111111 01111110 01111110 01111110 01111110'],
 ['bridge','쌍둥이 탑','11100111 11100111 11100111 11111111 11111111 11100111 11100111 11100111'],
 ['arrow','화살 길','00011000 00111100 01111110 11111111 00111100 00111100 00111100 00111100'],
 ['cup','컵케이크','11111111 11111111 11111111 01111110 01111110 00111100 00111100 00111100'],
 ['notch','ㄱ자 정원','11111111 11111111 11111111 11111111 11111000 11111000 11111000 11111000'],
 ['zigzag','지그재그','11111100 11111100 01111110 01111110 00111111 00111111 01111110 01111110'],
 ['window','창문 광장','11111111 11111111 11001111 11001111 11110011 11110011 11111111 11111111'],
 ['fork','갈래 길','11100111 11100111 11100111 11111111 11111111 01111110 01111110 00111100'],
 ['bay','초승달 길','11111111 11111111 11111000 11111000 11111000 11111000 11111111 11111111'],
 ['slope','비탈길','00011111 00111111 01111111 11111111 11111110 11111100 11111000 11111000'],
 ['flag','깃발','11111111 11111111 11111100 11111100 11111111 11111111 11110000 11110000'],
 ['key','열쇠 길','11111100 11111100 11111100 00111100 00111111 00111111 00111111 00111111'],
 ['cloud','구름 마을','00111100 01111110 11111111 11111111 11111111 11111110 01111100 00111000'],
 ['crystal','수정 벽','00111110 01111110 11111110 11111111 11111111 01111111 01111110 01111000'],
 ['island','두 섬','11111111 11111111 11111111 00000000 00000000 11111111 11111111 11111111'],
 ['quadrant','네 섬','11101111 11101111 11101111 00000000 11101111 11101111 11101111 11101111'],
];
const rotate=m=>Array.from({length:N},(_,r)=>Array.from({length:N},(_,c)=>m[N-1-c][r]).join(''));
const mirror=m=>m.map(s=>[...s].reverse().join(''));
const cells=m=>m.flatMap((s,r)=>[...s].flatMap((v,c)=>v==='1'?[[r,c]]:[]));
const has=(m,r,c)=>m?.[r]?.[c]==='1';
function inspect(m){const pts=cells(m),todo=new Set(pts.map(([r,c])=>r*N+c));let components=0;while(todo.size){components++;const q=[todo.values().next().value];todo.delete(q[0]);for(let i=0;i<q.length;i++){const n=q[i],r=Math.floor(n/N),c=n%N;for(const [a,b] of [[r-1,c],[r+1,c],[r,c-1],[r,c+1]])if(has(m,a,b)&&todo.delete(a*N+b))q.push(a*N+b);}}
 // Every active tile must take part in a length-three run, and there must be a
 // geometric opportunity for a valid swap. No assertion of color/goal solvability.
 const inRun=(r,c)=>[[0,1],[1,0]].some(([dr,dc])=>[-2,-1,0].some(k=>[0,1,2].every(i=>has(m,r+(k+i)*dr,c+(k+i)*dc))));
 const unsupported=pts.filter(([r,c])=>!inRun(r,c)).length;
 const triples=pts.reduce((n,[r,c])=>n+[[0,1],[1,0]].filter(([dr,dc])=>has(m,r+dr,c+dc)&&has(m,r+dr*2,c+dc*2)).length,0);
 const gaps=Array.from({length:N},(_,c)=>{const rows=pts.filter(p=>p[1]===c).map(p=>p[0]);return rows.length?Math.max(...rows)-Math.min(...rows)+1-rows.length:0}).reduce((a,b)=>a+b,0);
 return {active:pts.length,components,unsupported,triples,gaps};}
const catalog=[],seen=new Set();for(const [id,name,raw] of bases){let m=raw.split(' ');for(let flip=0;flip<2;flip++){let a=flip?mirror(m):m;for(let k=0;k<4;k++){const key=a.join('');if(!seen.has(key)){const stats=inspect(a);if(stats.active>=32&&stats.active<=64&&stats.unsupported===0&&stats.triples>=12){seen.add(key);catalog.push(Object.freeze({id:id+'-'+flip+k,name,base:id,mask:Object.freeze([...a]),...stats}));}}a=rotate(a);}}}
const byId=Object.fromEntries(catalog.map(x=>[x.id,x]));
const pilotIds={17:'round-00',18:'step-00',19:'ring-00',20:'cross-00',21:'hourglass-00',22:'crown-00',24:'window-00',25:'bridge-00',27:'island-00',28:'quadrant-00'};
function remap(stage,shape){const l=stage.layout;if(!l)throw Error('layout required');const pts=cells(shape.mask);const blocked=new Set(),jused=new Set();const choose=(r,c,used,deny=new Set())=>{const sorted=pts.filter(([a,b])=>!used.has(a*N+b)&&!deny.has(a*N+b)).sort((a,b)=>Math.abs(a[0]-r)+Math.abs(a[1]-c)-Math.abs(b[0]-r)-Math.abs(b[1]-c)||a[0]-b[0]||a[1]-b[1]);if(!sorted.length)throw Error('not enough playable cells');const p=sorted[0];used.add(p[0]*N+p[1]);return p;};
 const obstacles=l.obstacles.map(([r,c,...v])=>[...choose(r,c,blocked),...v]);const tags=l.tags.map(([r,c,...v])=>[...choose(r,c,blocked),...v]);const locks=l.locks.map(([r,c])=>choose(r,c,blocked));const machines=new Set(obstacles.filter(x=>x[2]==='machine').map(([r,c])=>r*N+c));const jellies=l.jellies.map(([r,c,v])=>[...choose(r,c,jused,machines),v]);return {...stage,mask:shape.mask,shapeName:shape.name,shapeId:shape.id,layout:{obstacles,tags,locks,jellies}};}
const dualScore={24:4000,25:5000},pilotMoves={24:32};
const missionPilots={
29:{name:'딸기 사탕 수집',moves:24,goals:[{type:'collect',color:0,target:35}],gimmicks:['collect']},
30:{name:'특수 캔디 공방',moves:26,goals:[{type:'made',target:3}],gimmicks:['made']},
31:{name:'감초 철창 정원',moves:28,goals:[{type:'locks',target:4}],gimmicks:['cage']},
32:{name:'황금 열쇠의 문',moves:30,goals:[{type:'key',color:2,target:18},{type:'jelly',target:4}],gimmicks:['key','jelly']},
33:{name:'특수 캔디 축제',moves:26,goals:[{type:'activated',target:4}],gimmicks:['activated'],shape:'round-00'},
34:{name:'딸기 철창 미로',moves:30,goals:[{type:'collect',color:0,target:28},{type:'locks',target:4}],gimmicks:['collect','cage'],shape:'window-00'},
35:{name:'딸기 배달길',moves:30,goals:[{type:'delivery',target:2}],gimmicks:['delivery'],shape:'round-00',ingredients:[[5,2],[5,5]],exits:[[7,2],[7,5]]},
36:{name:'별빛 포털',moves:32,goals:[{type:'portal',target:3}],gimmicks:['portal'],shape:'island-00',portals:[{from:[2,1],to:[5,6]}]},
37:{name:'회전 사탕 공방',moves:26,goals:[{type:'jelly',target:8},{type:'score',target:3500}],gimmicks:['belt','jelly'],shape:'round-00',belts:[[[2,2],[2,3],[2,4],[2,5],[3,5],[4,5],[5,5],[5,4],[5,3],[5,2],[4,2],[3,2]]],beltJellies:[[2,2,1],[2,3,1],[2,4,1],[2,5,1],[5,2,1],[5,3,1],[5,4,1],[5,5,1]]},
38:{name:'달콤한 섬 배달',moves:42,goals:[{type:'delivery',target:1},{type:'portal',target:3}],gimmicks:['delivery','portal'],shape:'island-00',ingredients:[[2,1]],exits:[[6,6],[7,6]],portals:[{from:[2,1],to:[5,6]}]},
39:{name:'황금 보물 창고',moves:26,goals:[{type:'chest',target:3}],gimmicks:['chest'],shape:'round-00',chests:[[2,2,2],[2,5,2],[5,3,3]]},
40:{name:'슈가 충전 공방',moves:28,goals:[{type:'charge',target:2}],gimmicks:['charge'],shape:'round-00',chargers:[[3,3,4]]},
41:{name:'보물 충전 정원',moves:32,goals:[{type:'chest',target:2},{type:'charge',target:1}],gimmicks:['chest','charge'],shape:'window-00',chests:[[1,2,2],[6,5,3]],chargers:[[3,4,4]]}
};
const cageCells=[[2,2],[2,5],[5,2],[5,5]];
const gateCells=[[3,2],[3,5],[4,2],[4,5]];
const colorNames=['딸기','오렌지','레몬','청포도','소다','포도'];
function goalLabel(g){return {jelly:'젤리',score:'점수',collect:colorNames[g.color]+' 수집',made:'특수 캔디 제작',activated:'특수 캔디 발동',locks:'철창 해제',key:colorNames[g.color]+' 수집',delivery:'재료 운반',portal:'포털 통과',chest:'보물상자 개방',charge:'충전 캔디 발동'}[g.type];}
function goalArt(g){return {jelly:'obstacles/jelly2',score:'r2/c2',collect:'r2/c'+g.color,made:'r2/c0_h',activated:'r2/c0_wrap',locks:'gimmicks/cage',key:'r2/c'+g.color,delivery:'gimmicks/cargo',portal:'gimmicks/portal_in',chest:'gimmicks/chest',charge:'gimmicks/charge'}[g.type];}
function goalValue(g,n=g.target){return n.toLocaleString()+({jelly:'겹',score:'점',collect:'개',made:'개',activated:'회',locks:'개',key:'개',delivery:'개',portal:'회',chest:'개',charge:'회'}[g.type]||'');}
function missionStage(stage){const m=missionPilots[stage.id];if(!m)return stage;const layout={obstacles:[...(m.chests||[]).map(([r,c,h])=>[r,c,'chest',h]),...(m.chargers||[]).map(([r,c])=>[r,c,'charger',1])],tags:[],locks:m.gimmicks.includes('cage')?cageCells.map(x=>[...x]):[],jellies:m.beltJellies|| (m.gimmicks.includes('key')?gateCells.map(x=>[...x,1]):[])};let st={...stage,...m,colorsCount:5,goalType:'jelly',goalTarget:0,layout};if(m.shape)st=remap(st,byId[m.shape]);if(m.gimmicks.includes('key'))st.keyLocks=gateCells.map(x=>[...x]);return st;}
function pilot(stage){if(missionPilots[stage.id])return missionStage(stage);const id=pilotIds[stage.id];const shaped=id?remap(stage,byId[id]):stage;return dualScore[stage.id]?{...shaped,moves:pilotMoves[stage.id]||shaped.moves,goals:[{type:'jelly'},{type:'score',target:dualScore[stage.id]}]}:shaped;}
// Y29 chapter one: authored mission recipes. Coordinates are row/column, zero-based.
// Keep stages 1–3 and stage 8 intact; stage 7 keeps its layout and gains four moves. Existing pilot lessons remain except explicit adjustments.
const rect=(r0,c0,r1,c1,h=1)=>Array.from({length:r1-r0+1},(_,r)=>Array.from({length:c1-c0+1},(_,c)=>[r+r0,c+c0,h])).flat();
const j=(pts,h=1)=>pts.map(([r,c])=>[r,c,h]);
const circleBelt=[[2,2],[2,3],[2,4],[2,5],[3,5],[4,5],[5,5],[5,4],[5,3],[5,2],[4,2],[3,2]];
const chapterOne={
4:{name:'젤리물고기 호수',shape:'round-00',moves:22,jellies:rect(1,1,6,6).filter(([r,c])=>!(r>=3&&r<=4&&c>=3&&c<=4)),obstacles:[[3,3,'meringue',1],[3,4,'meringue',1],[4,3,'meringue',1],[4,4,'meringue',1]]},
5:{name:'무지개 폭포 광장',shape:'cup-00',moves:25,colorsCount:5,score:5500,obstacles:[[1,1,'meringue',1],[1,6,'meringue',1],[3,2,'meringue',1],[3,5,'meringue',1]]},
6:{name:'이중 젤리 성벽',shape:'ring-00',moves:30,colorsCount:5,jellies:rect(2,2,5,5,2).filter(([r,c])=>!(r>=3&&r<=4&&c>=3&&c<=4)),obstacles:[[1,2,'meringue',1],[1,5,'meringue',1],[6,2,'meringue',1],[6,5,'meringue',1]]},
9:{name:'머랭 과자 공방',shape:'cloud-00',moves:26,gimmicks:['meringue'],jellies:rect(2,2,5,5),obstacles:[[2,2,'meringue',2],[2,5,'meringue',3],[5,2,'meringue',2],[5,5,'meringue',3]]},
10:{name:'감초 미로',shape:'window-00',moves:33,gimmicks:['licorice'],jellies:j([[1,2],[1,3],[1,4],[1,5],[2,4],[2,5],[3,4],[3,5],[4,2],[4,3],[5,2],[5,3],[6,2],[6,3],[6,4],[6,5]]),obstacles:[[1,3,'licorice',1],[3,4,'licorice',1],[4,3,'licorice',1],[6,4,'licorice',1]],locks:[[1,4],[2,5],[5,2],[6,3]]},
11:{name:'초콜릿 정원',shape:'cross-00',moves:28,gimmicks:['chocolate'],jellies:rect(2,2,5,5),obstacles:[[2,1,'chocolate',1],[5,6,'chocolate',1]]},
12:{name:'카멜레온 마을',shape:'heart-00',moves:29,gimmicks:['chameleon'],jellies:rect(2,1,4,6),tags:[[2,2,'chameleon',0],[2,5,'chameleon',0],[4,2,'chameleon',0],[4,5,'chameleon',0]]},
13:{name:'미스터리 캔디 상점',shape:'flag-00',moves:29,colorsCount:5,gimmicks:['mystery'],jellies:rect(2,1,5,5),tags:[[2,2,'mystery',0],[2,5,'mystery',0],[5,2,'mystery',0],[5,5,'mystery',0]]},
14:{name:'캔디폭탄 시계탑',shape:'round-00',moves:30,colorsCount:5,gimmicks:['timer'],jellies:rect(1,1,6,6),tags:[[2,2,'timer',19],[5,5,'timer',21]]},
15:{name:'코코넛휠 길목',shape:'zigzag-00',moves:30,colorsCount:5,gimmicks:['wheel'],jellies:rect(2,2,5,5),tags:[[2,3,'wheel',0],[5,4,'wheel',0]]},
16:{name:'초콜릿 기계 왕국',shape:'bay-00',moves:33,colorsCount:5,gimmicks:['machine'],jellies:rect(2,1,5,4),obstacles:[[1,3,'machine',1],[6,3,'machine',1],[2,1,'chocolate',1],[5,4,'chocolate',1]]},
23:{name:'보석 사탕 수집',shape:'diamond-00',moves:27,score:4200},
26:{name:'초콜릿 갈래 길',shape:'fork-00',moves:30,gimmicks:['chocolate','jelly'],jellies:j([[0,1],[0,6],[1,1],[1,6],[2,1],[2,6],[3,2],[3,3],[3,4],[3,5],[4,2],[4,3],[4,4],[4,5],[5,2],[5,5],[6,3],[6,4]]),obstacles:[[1,0,'chocolate',1],[1,7,'chocolate',1]]},
42:{name:'하트 딸기 축제',shape:'heart-00',moves:27,gimmicks:['collect','made'],goals:[{type:'collect',color:0,target:32},{type:'made',target:4}]},
43:{name:'왕관 철창 성문',shape:'crown-00',moves:29,gimmicks:['cage','jelly'],goals:[{type:'locks',target:6},{type:'jelly'}],locks:[[1,3],[1,4],[2,1],[2,6],[5,2],[5,5]],jellies:j([[1,3],[1,4],[2,1],[2,6],[5,2],[5,5],[3,2],[3,5],[6,2],[6,5]],2)},
44:{name:'달빛 열쇠 광장',shape:'key-00',moves:31,gimmicks:['key','chest'],goals:[{type:'key',color:2,target:18},{type:'chest',target:2}],keyLocks:[[1,2],[1,3],[3,3],[4,5]],chests:[[2,4,3],[6,5,3]]},
45:{name:'딸기 물류 공방',shape:'round-00',moves:30,gimmicks:['delivery','belt'],goals:[{type:'delivery',target:2},{type:'score',target:4200}],ingredients:[[3,2],[3,5]],exits:[[7,2],[7,5],[7,3],[7,4]],belts:[circleBelt]},
46:{name:'별빛 두 섬 정화',shape:'island-00',moves:32,gimmicks:['portal','jelly'],goals:[{type:'portal',target:3},{type:'jelly'}],portals:[{from:[2,1],to:[5,6]}],jellies:j([[0,1],[0,2],[1,1],[1,2],[2,1],[2,2],[5,5],[5,6],[6,5],[6,6],[7,5],[7,6]])},
47:{name:'모래시계 충전소',shape:'hourglass-00',moves:28,gimmicks:['charge','activated'],goals:[{type:'charge',target:2},{type:'activated',target:5}],chargers:[[3,3,4]]},
48:{name:'감초 보물 미궁',shape:'window-00',moves:34,gimmicks:['cage','chest'],goals:[{type:'locks',target:4},{type:'chest',target:3}],locks:[[1,2],[1,5],[6,2],[6,5]],chests:[[1,4,2],[4,2,2],[6,3,2]]},
49:{name:'네 섬의 사탕 축제',shape:'quadrant-00',moves:36,gimmicks:['collect','activated'],goals:[{type:'collect',color:4,target:23},{type:'activated',target:4}]},
50:{name:'딸기 왕국 · 첫 번째 관문',shape:'crown-00',moves:37,gimmicks:['chest','key','jelly'],goals:[{type:'chest',target:3},{type:'key',color:2,target:22},{type:'jelly'}],chests:[[2,1,3],[2,6,3],[6,3,3]],keyLocks:[[1,3],[1,4],[4,2],[4,5]],jellies:j([[1,3],[1,4],[4,2],[4,5],[2,1],[2,6],[6,3],[3,3],[3,4],[5,2],[5,5]],1)}
};
function campaignStage(stage){const m=chapterOne[stage.id];if(!m){if(stage.id===7)return {...stage,moves:30};if([24,25,27,28].includes(stage.id))return {...stage,moves:stage.moves+{24:3,25:3,27:4,28:6}[stage.id]};if(stage.id===36)return {...stage,moves:36};if(stage.id===35)return {...stage,moves:32,ingredients:[[6,2],[6,5]],exits:[[7,1],[7,2],[7,3],[7,4],[7,5],[7,6]]};if([39,40,41].includes(stage.id))return {...stage,moves:{39:18,40:21,41:28}[stage.id]};return stage;}const shape=byId[m.shape];if(!shape)throw Error('unknown shape '+m.shape);const obstacles=[...(m.obstacles||[]),...(m.chests||[]).map(([r,c,h])=>[r,c,'chest',h]),...(m.chargers||[]).map(([r,c])=>[r,c,'charger',1])],layout={obstacles,tags:m.tags||[],locks:m.locks||[],jellies:m.jellies||[]};const n=layout.jellies.reduce((v,x)=>v+x[2],0);const goals=(m.goals|| (m.score?undefined:[{type:'jelly'}]))?.map(g=>({...g,target:g.type==='jelly'?n:g.target}));return {...stage,...m,shapeId:shape.id,shapeName:shape.name,mask:shape.mask,colorsCount:m.colorsCount||stage.colorsCount||5,goalType:m.score?'score':'jelly',goalTarget:m.score||0,goal:m.score||-n,gimmick:undefined,gimmicks:m.gimmicks||[],layout,goals,jellyPattern:'none',frostingPattern:'none'};}
// Y30: curated chapter arcs, deterministic variations within each mission family.
const midNames=['젤리 연못','쿠키 언덕','소다 해변'];
const midArcs=[['score','jelly','cage','collect','rest','delivery','made','belt','chest','gate','jelly','key','portal','charge','rest','cage','collect','machine','delivery','gate','score','belt','chest','made','rest','key','jelly','portal','charge','gate','collect','cage','delivery','timer','rest','chest','belt','key','made','gate','jelly','portal','charge','machine','rest','delivery','cage','chest','collect','final'],['score','chest','made','cage','rest','key','jelly','belt','delivery','gate','chest','collect','charge','machine','rest','portal','cage','made','key','gate','jelly','delivery','chest','belt','rest','charge','timer','collect','portal','gate','cage','key','jelly','chest','rest','belt','delivery','made','machine','gate','charge','collect','portal','cage','rest','key','chest','delivery','timer','final'],['score','portal','delivery','collect','rest','belt','jelly','charge','cage','gate','portal','chest','key','made','rest','delivery','belt','machine','collect','gate','charge','portal','jelly','timer','rest','cage','delivery','key','chest','gate','belt','made','portal','charge','rest','collect','machine','jelly','delivery','gate','portal','cage','belt','key','rest','charge','chest','delivery','made','final']];
const midTitles={score:'별사탕 광장',jelly:'젤리 정화',cage:'감초 철창',collect:'색상 축제',rest:'달콤한 휴식',delivery:'딸기 배달',made:'특수 캔디 공방',belt:'회전 공방',chest:'보물 창고',gate:'도전 관문',key:'황금 잠금',portal:'별빛 포털',charge:'슈가 충전소',machine:'초콜릿 기계',timer:'폭탄 시계탑',final:'챕터 정복 관문'};
const midAdjust={};
function midCampaign(stage){
 const id=stage.id,chapter=Math.floor((id-51)/50),step=(id-51)%50+1,family=midArcs[chapter][step-1],hard=family==='gate'||family==='final',rest=family==='rest';
 let seed=hash('mid-v1:'+id),random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};const pick=a=>a[Math.floor(random()*a.length)];
 const central=Array.from({length:16},(_,i)=>[2+Math.floor(i/4),2+i%4]);
 const pool=catalog.filter(s=>s.components===1&&s.active>=44&&s.active<=60);
 const mirrored=random()<.5, flip=([r,c])=>[r,mirrored?7-c:c];
 let shape=pick(pool),goals=[],obstacles=[],tags=[],locks=[],jellies=[],keyLocks=[],ingredients=[],exits=[],portals=[],belts=[],chargers=[],gimmicks=[];
 const useShape=s=>{shape=byId[s];};
 if(family==='delivery')useShape(pick(['round-00','window-00','cross-00']));
 if(family==='portal')useShape('island-00');
 if(family==='belt')useShape(pick(['round-00','cross-00','crystal-00']));
 if(family==='charge')useShape(pick(['round-00','cross-00']));
 if(hard)useShape(pick(['round-00','crown-00','window-00','cross-00']));
 const used=new Set(),code=([r,c])=>r*8+c,active=cells(shape.mask), valid=p=>has(shape.mask,...p),
 take=(prefer=central)=>{let a=prefer.filter(p=>valid(p)&&!used.has(code(p)));if(!a.length)a=active.filter(p=>!used.has(code(p)));const p=pick(a);used.add(code(p));return p;};
 const add=(type,target,color)=>{goals.push({type,target,...(color===undefined?{}:{color})});};
 const gel=(n,deep=0,prefer=active)=>{const deny=new Set(obstacles.filter(x=>['machine','charger'].includes(x[2])).map(code));let a=prefer.filter(p=>valid(p)&&!deny.has(code(p)));while(a.length&&n--){const i=Math.floor(random()*a.length),p=a.splice(i,1)[0];jellies.push([...p,deep-->0?2:1]);}add('jelly',jellies.reduce((v,x)=>v+x[2],0));gimmicks.push('jelly');};
 const block=(kind,n,h=1)=>{for(let i=0;i<n;i++)obstacles.push([...take(),kind,h]);gimmicks.push(kind);};
 const chest=n=>{block('chest',n,2+(hard?1:0));add('chest',n);};
 const cage=n=>{for(let i=0;i<n;i++)locks.push(take());gimmicks.push('cage');add('locks',n);};
 const key=n=>{for(let i=0;i<n;i++)keyLocks.push(take());gimmicks.push('key');add('key',18+chapter*3,2);};
 const collect=(n)=>{gimmicks.push('collect');add('collect',n,Math.floor(random()*5));};
 const special=(type,n)=>{gimmicks.push(type);add(type,n);};
 let moves=rest?24:hard?36:30+chapter*2,colorsCount=5;
 if(family==='score'||rest){add('score',(rest?2600:4200)+chapter*350);if(!rest)block('meringue',2,2);}
 else if(family==='jelly'){block(pick(['meringue','licorice','chocolate']),2+chapter,2);gel(15+chapter*3,chapter*3);}
 else if(family==='cage'){cage(4+chapter);gel(10+chapter*2,chapter);}
 else if(family==='collect'){collect(32+chapter*5);if(step%2)special('made',3);else block('meringue',3,2);}
 else if(family==='made'){special(step%2?'made':'activated',4+chapter);add('score',3400+chapter*400);}
 else if(family==='chest'){chest(3+chapter%2);if(step%2)collect(20+chapter*4);else gel(10+chapter*2);}
 else if(family==='key'){key(4);gel(12+chapter*2,chapter);}
 else if(family==='delivery'){const cols=shape.mask[7].split('').flatMap((x,c)=>x==='1'&&has(shape.mask,6,c)?[c]:[]);const c=pick(cols.filter(c=>c>=2&&c<=5));ingredients=[[6,c]];exits=Array.from({length:8},(_,c)=>[active.filter(p=>p[1]===c).at(-1)?.[0],c]).filter(p=>p[0]!==undefined);gimmicks.push('delivery');add('delivery',1);if(step%2)collect(22+chapter*4);else add('score',3000+chapter*400);moves+=3;if([96,137,148,153,198].includes(id)){const [r,c]=ingredients[0];const near=exits.filter(([a,b])=>a===r+1&&b!==c).sort((a,b)=>Math.abs(a[1]-c)-Math.abs(b[1]-c))[0];if(near){tags.push([...near,'wheel',0]);gimmicks.push('wheel');}moves+=3;}}
 else if(family==='portal'){portals=[{from:flip([2,1]),to:flip([5,6])}];gimmicks.push('portal');add('portal',3+Math.floor(chapter/2));gel(10+chapter*2);moves+=5;}
 else if(family==='belt'){belts=[circleBelt.map(p=>[...p])];gimmicks.push('belt');gel(12+chapter*2,chapter);add('score',3500+chapter*350);}
 else if(family==='charge'){const p=take([[3,3],[3,4],[4,3],[4,4]]);chargers.push([...p,4+Math.floor(chapter/2)]);obstacles.push([...p,'charger',1]);gimmicks.push('charge');add('charge',2);special('activated',4+chapter);}
 else if(family==='machine'){block('machine',1);block('chocolate',1);gel(12+chapter*2,chapter);moves+=4;}
 else if(family==='timer'){for(let i=0;i<2;i++)tags.push([...take(),'timer',22]);gimmicks.push('timer');gel(13+chapter*2,chapter);moves+=3;}
 else if(hard){if(family==='final'){chest(3);key(4);gel(12+chapter*2,chapter);}else if(step%20===0){cage(5);chest(3);}else {chest(3);collect(32+chapter*5);}moves+=2;}
 const base=goals.find(g=>g.type==='score')?.target||3000+chapter*500+(hard?600:0),jcount=jellies.reduce((n,x)=>n+x[2],0),onlyScore=goals.length===1&&goals[0].type==='score';
 let out={...stage,name:midNames[chapter]+' · '+midTitles[family]+' '+step,moves,colorsCount,shapeId:shape.id,shapeName:shape.name,mask:shape.mask,goalType:onlyScore?'score':'jelly',goalTarget:onlyScore?base:0,goal:onlyScore?base:-jcount,goals,gimmick:undefined,gimmicks:[...new Set(gimmicks)],layout:{obstacles,tags,locks,jellies},keyLocks,ingredients,exits,portals,belts,chargers,jellyPattern:'none',frostingPattern:'none',starScores:[base,Math.round(base*1.6),Math.round(base*2.2)],midFamily:family};
 return {...out,...midAdjust[id]};
}

// Y31: six themed arcs, bounded difficulty, strategic combinations.
const lateNames=['초콜릿 숲','마카롱 마을','별사탕 계곡','레몬 정원','푸딩 호수','솜사탕 하늘'];
const lateThemes=[['machine','jelly','chest','cage','key','charge'],['chest','collect','made','belt','cage','key'],['made','portal','charge','islands','activated','jelly'],['key','collect','cage','chest','made','machine'],['delivery','belt','portal','jelly','chest','charge'],['portal','islands','charge','belt','activated','key']];
const lateTitles={...midTitles,islands:'분리 구역 공략',activated:'특수 폭발 축제',final:'정복 관문'};
function lateCampaign(stage){
 const id=stage.id,ch=Math.floor((id-201)/50),step=(id-201)%50+1,rest=step%5===0&&step%10!==0,hard=step%10===0,gate=step===50;
 let seed=hash('late-v1:'+id),random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;},pick=a=>a[Math.floor(random()*a.length)];
 const theme=lateThemes[ch], rotation=['jelly','collect','made','chest','cage','delivery','portal','belt','charge','machine','timer','key','activated','islands'];
 const family=gate?'final':hard?'gate':rest?'rest':step%3===0?rotation[(step+ch*3)%rotation.length]:theme[(step+Math.floor(step/10))%theme.length];
 const pool=catalog.filter(s=>s.components===1&&s.active>=46&&s.active<=60),central=Array.from({length:16},(_,i)=>[2+Math.floor(i/4),2+i%4]);
 let shape=pick(pool),goals=[],obstacles=[],tags=[],locks=[],jellies=[],keyLocks=[],ingredients=[],exits=[],portals=[],belts=[],chargers=[],gimmicks=[];
 const setShape=s=>shape=byId[s];if(['portal','islands'].includes(family))setShape(family==='portal'?'island-00':pick(['island-00','quadrant-00']));if(family==='belt')setShape(pick(['round-00','cross-00','crystal-00']));if(family==='delivery')setShape(pick(['round-00','window-00','cross-00']));if(hard)setShape(pick(['round-00','crown-00','window-00','cross-00']));if(id===500)setShape('round-00');
 const active=cells(shape.mask),code=([r,c])=>r*8+c,valid=p=>has(shape.mask,...p),used=new Set(),take=(prefer=central)=>{let a=prefer.filter(p=>valid(p)&&!used.has(code(p)));if(!a.length)a=active.filter(p=>!used.has(code(p)));const p=pick(a);if(!p)throw Error('late placement '+id);used.add(code(p));return p;};
 const add=(type,target,color)=>goals.push({type,target,...(color===undefined?{}:{color})});
 const gel=(n,deep=0,prefer=active)=>{const deny=new Set(obstacles.filter(x=>['machine','charger'].includes(x[2])).map(code));let a=prefer.filter(p=>valid(p)&&!deny.has(code(p)));while(a.length&&n--){const p=a.splice(Math.floor(random()*a.length),1)[0];jellies.push([...p,deep-->0?2:1]);}add('jelly',jellies.reduce((v,x)=>v+x[2],0));gimmicks.push('jelly');};
 const block=(kind,n,h=1)=>{for(let i=0;i<n;i++)obstacles.push([...take(),kind,h]);gimmicks.push(kind);};
 const chest=(n,h=2)=>{block('chest',n,h);add('chest',n);},cage=n=>{for(let i=0;i<n;i++)locks.push(take());gimmicks.push('cage');add('locks',n);},key=n=>{for(let i=0;i<n;i++)keyLocks.push(take());gimmicks.push('key');add('key',22+ch,2);},collect=n=>{gimmicks.push('collect');add('collect',n,pick([0,1,3,4]));},special=(t,n)=>{gimmicks.push(t);add(t,n);};
 const charge=()=>{const p=take([[3,3],[3,4],[4,3],[4,4]]);chargers.push([...p,id===500?4:5]);obstacles.push([...p,'charger',1]);if(id===500)for(const [r,c] of [[p[0]-1,p[1]],[p[0]+1,p[1]],[p[0],p[1]-1],[p[0],p[1]+1]])used.add(code([r,c]));gimmicks.push('charge');add('charge',2);};
 let moves=rest?22:hard?36:29+Math.floor(ch/2),colorsCount=5;
 if(family==='rest'){add('score',3400+ch*250);tags.push([...take(),'wheel',0]);gimmicks.push('wheel');}
 else if(family==='jelly'){block(pick(['meringue','licorice','chocolate']),4,2);gel(20+ch,4);}
 else if(family==='collect'){collect(36+ch);special('made',4);}
 else if(family==='made'){special('made',5+Math.floor(ch/2));special('activated',5);add('score',5500+ch*300);}
 else if(family==='activated'){special('activated',8);gel(18,3);}
 else if(family==='chest'){chest(4,3);special('activated',5);}
 else if(family==='cage'){cage(6);gel(19,4);}
 else if(family==='key'){key(5);chest(3,2);}
 else if(family==='charge'){charge();chest(3,2);special('activated',5);moves+=3;}
 else if(family==='machine'){block('machine',1);block('chocolate',2);gel(13,2);special('activated',4);tags.push([...take(),'wheel',0]);gimmicks.push('wheel');moves+=5;}
 else if(family==='timer'){for(let i=0;i<2;i++)tags.push([...take(),'timer',22]);gimmicks.push('timer');gel(20,3);special('made',3);moves+=3;}
 else if(family==='delivery'){const cols=[2,3,4,5].filter(c=>valid([6,c])&&valid([7,c]));const c=pick(cols);ingredients=[[6,c]];exits=Array.from({length:8},(_,c)=>[active.filter(p=>p[1]===c).at(-1)?.[0],c]).filter(p=>p[0]!==undefined);const near=exits.filter(([a,b])=>a===7&&b!==c).sort((a,b)=>Math.abs(a[1]-c)-Math.abs(b[1]-c))[0];tags.push([...near,'wheel',0]);gimmicks.push('delivery','wheel');add('delivery',1);collect(32);moves+=6;}
 else if(family==='portal'){const mirror=random()<.5;portals=[{from:[2,mirror?6:1],to:[5,mirror?1:6]}];gimmicks.push('portal');add('portal',4);gel(14,2);moves+=6;}
 else if(family==='belt'){belts=[circleBelt.map(p=>[...p])];gimmicks.push('belt');gel(18,4);special('made',4);moves+=2;}
 else if(family==='islands'){gel(16,2);special('activated',6);moves+=4;}
 else if(hard){const kind=gate?ch%3:Math.floor(step/10+ch)%4;if(kind===0){chest(4,3);key(5);gel(18,3);}else if(kind===1){cage(6);chest(4,3);special('activated',6);}else if(kind===2){charge();chest(3,3);gel(18,4);}else {key(5);gel(22,4);special('made',5);}moves+=5;}
 // Six-color tactical variety on a limited, non-transport subset; never forced on all maps.
 if(!rest&&!hard&&['collect','made','chest'].includes(family)&&id%4===1){colorsCount=6;moves+=5;}
 const base=goals.find(g=>g.type==='score')?.target||4800+ch*400+(hard?600:0),jcount=jellies.reduce((n,x)=>n+x[2],0),onlyScore=goals.length===1&&goals[0].type==='score';
 return {...stage,name:lateNames[ch]+' · '+lateTitles[family]+' '+step,moves,colorsCount,shapeId:shape.id,shapeName:shape.name,mask:shape.mask,goalType:onlyScore?'score':'jelly',goalTarget:onlyScore?base:0,goal:onlyScore?base:-jcount,goals,gimmick:undefined,gimmicks:[...new Set(gimmicks)],layout:{obstacles,tags,locks,jellies},keyLocks,ingredients,exits,portals,belts,chargers,jellyPattern:'none',frostingPattern:'none',starScores:[base,Math.round(base*1.6),Math.round(base*2.2)],lateFamily:family};
}

const expertNames=['크림 성벽','포도 동굴','무지개 폭포','캔디 기차역','카라멜 사막'];
const expertThemes=[['siege','cage','chest','machine','key','charge'],['crossfire','islands','charge','chest','timer','key'],['crossfire','portal','collect','made','activated','jelly'],['delivery','belt','portal','route','activated','chest'],['siege','route','machine','key','charge','crossfire']];
const expertTitles={...midTitles,islands:'분리 구역 공략',activated:'특수 폭발 축제',final:'정복 관문',siege:'성벽 돌파',crossfire:'교차 사격',route:'수송 경로'};
function expertCampaign(stage){
 const id=stage.id,ch=Math.floor((id-501)/50),step=(id-501)%50+1,rest=step%5===0&&step%10!==0,hard=step%10===0,gate=step===50;
 let seed=hash('expert-v1:'+id),random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;},pick=a=>a[Math.floor(random()*a.length)];
 const theme=expertThemes[ch], rotation=['jelly','collect','made','chest','cage','delivery','portal','belt','charge','machine','timer','key','activated','islands','crossfire','siege','route'];
 const family=gate?'final':hard?'gate':rest?'rest':step%3===0?rotation[(step+ch*3)%rotation.length]:theme[(step+Math.floor(step/10))%theme.length];
 const pool=catalog.filter(s=>s.components===1&&s.active>=46&&s.active<=60),central=Array.from({length:16},(_,i)=>[2+Math.floor(i/4),2+i%4]);
 let shape=pick(pool),goals=[],obstacles=[],tags=[],locks=[],jellies=[],keyLocks=[],ingredients=[],exits=[],portals=[],belts=[],chargers=[],gimmicks=[];
 const setShape=s=>shape=byId[s];if(['portal','islands'].includes(family))setShape(family==='portal'?'island-00':pick(['island-00','quadrant-00']));if(family==='belt')setShape(pick(['round-00','cross-00','crystal-00']));if(family==='delivery')setShape(pick(['round-00','window-00','cross-00']));if(hard)setShape(pick(['round-00','crown-00','window-00','cross-00']));if(family==='crossfire')setShape('island-00');if(family==='siege')setShape(pick(['round-00','cross-00']));if(family==='route')setShape('round-00');if(gate)setShape('round-00');
 const active=cells(shape.mask),code=([r,c])=>r*8+c,valid=p=>has(shape.mask,...p),used=new Set(),take=(prefer=central)=>{let a=prefer.filter(p=>valid(p)&&!used.has(code(p)));if(!a.length)a=active.filter(p=>!used.has(code(p)));const p=pick(a);if(!p)throw Error('late placement '+id);used.add(code(p));return p;};
 const add=(type,target,color)=>goals.push({type,target,...(color===undefined?{}:{color})});
 const gel=(n,deep=0,prefer=active)=>{const deny=new Set(obstacles.filter(x=>['machine','charger'].includes(x[2])).map(code));let a=prefer.filter(p=>valid(p)&&!deny.has(code(p)));while(a.length&&n--){const p=a.splice(Math.floor(random()*a.length),1)[0];jellies.push([...p,deep-->0?2:1]);}add('jelly',jellies.reduce((v,x)=>v+x[2],0));gimmicks.push('jelly');};
 const block=(kind,n,h=1)=>{for(let i=0;i<n;i++)obstacles.push([...take(),kind,h]);gimmicks.push(kind);};
 const chest=(n,h=2)=>{block('chest',n,h);add('chest',n);},cage=n=>{for(let i=0;i<n;i++)locks.push(take());gimmicks.push('cage');add('locks',n);},key=n=>{for(let i=0;i<n;i++)keyLocks.push(take());gimmicks.push('key');add('key',22+ch,2);},collect=n=>{gimmicks.push('collect');add('collect',n,pick([0,1,3,4]));},special=(t,n)=>{gimmicks.push(t);add(t,n);};
 const charge=()=>{const p=take([[3,3],[3,4],[4,3],[4,4]]);chargers.push([...p,4]);obstacles.push([...p,'charger',1]);for(const [r,c] of [[p[0]-1,p[1]],[p[0]+1,p[1]],[p[0],p[1]-1],[p[0],p[1]+1]])used.add(code([r,c]));gimmicks.push('charge');add('charge',2);};
 let moves=rest?19:hard?34:27+Math.floor(ch/2),colorsCount=5;
 if(family==='rest'){add('score',3400+ch*250);tags.push([...take(),'wheel',0]);gimmicks.push('wheel');}
 else if(family==='crossfire'){
  // Each island has an aligned vertical special and distant jelly targets.
  const cols=[1,3,5,6],c=pick(cols);const upper=[1,c],lower=[6,(c+3)%8];used.add(code(upper));used.add(code(lower));tags.push([...upper,'striped_v',0],[...lower,'striped_h',0]);
  const lane=active.filter(([r,x])=>r>=5&&(x===c||r===6));gel(10,2,lane);special('activated',6);moves+=5;
 }
 else if(family==='siege'){
  // Open lanes with preplaced horizontal specials; chest wall occupies the far side.
  const row=pick([2,3,4,5]),anchor=[row,1];used.add(code(anchor));tags.push([...anchor,'striped_h',0]);
  for(const c of [4,5,6]){const p=[row,c];if(valid(p)){used.add(code(p));obstacles.push([...p,'chest',3]);}}
  gimmicks.push('chest');add('chest',obstacles.length);gel(17,4);special('activated',5);moves+=3;
 }
 else if(family==='route'){
  // Two-step delivery on separate lanes; a vertical special beneath the ingredient offers a clear path.
  const c=pick([2,3,4,5]);ingredients=[[5,c]];exits=[[7,c],[7,c===5?4:c+1]];tags.push([6,c,'striped_v',0]);gimmicks.push('delivery');add('delivery',1);special('made',4);add('score',5800+ch*350);moves+=4;
 }
 else if(family==='jelly'){block(pick(['meringue','licorice','chocolate']),4,2);gel(23+ch,5);}
 else if(family==='collect'){collect(34+ch);special('made',4);moves+=3;}
 else if(family==='made'){special('made',5+Math.floor(ch/2));special('activated',5);add('score',5500+ch*300);}
 else if(family==='activated'){special('activated',8);gel(18,3);}
 else if(family==='chest'){chest(4,3);special('activated',5);}
 else if(family==='cage'){cage(6);gel(19,4);}
 else if(family==='key'){key(5);chest(3,2);}
 else if(family==='charge'){charge();chest(3,2);special('activated',5);moves+=3;}
 else if(family==='machine'){block('machine',1);block('chocolate',2);gel(12,2);special('activated',4);const m=obstacles[0];const lane=active.filter(([r,c])=>r===m[0]||c===m[1]);tags.push([...take(lane),'wheel',0]);gimmicks.push('wheel');moves+=6;}
 else if(family==='timer'){for(let i=0;i<2;i++)tags.push([...take(),'timer',22]);gimmicks.push('timer');gel(20,3);special('made',3);moves+=3;}
 else if(family==='delivery'){const cols=[2,3,4,5].filter(c=>valid([6,c])&&valid([7,c]));const c=pick(cols);ingredients=[[6,c]];exits=Array.from({length:8},(_,c)=>[active.filter(p=>p[1]===c).at(-1)?.[0],c]).filter(p=>p[0]!==undefined);const near=exits.filter(([a,b])=>a===7&&b!==c).sort((a,b)=>Math.abs(a[1]-c)-Math.abs(b[1]-c))[0];tags.push([...near,'wheel',0]);gimmicks.push('delivery','wheel');add('delivery',1);collect(32);moves+=6;}
 else if(family==='portal'){const mirror=random()<.5;portals=[{from:[2,mirror?6:1],to:[5,mirror?1:6]}];gimmicks.push('portal');add('portal',5);gel(16,3);moves+=6;}
 else if(family==='belt'){belts=[circleBelt.map(p=>[...p])];gimmicks.push('belt');gel(18,4);special('made',4);moves+=2;}
 else if(family==='islands'){gel(14,2);special('activated',6);tags.push([...take(active.filter(([r,c])=>r===1||r===5)),'wheel',0]);gimmicks.push('wheel');moves+=4;}
 else if(hard){const kind=gate?ch%3:Math.floor(step/10+ch)%4;if(kind===0){chest(4,3);key(5);gel(18,3);}else if(kind===1){cage(6);chest(4,3);special('activated',6);}else if(kind===2){charge();chest(3,3);gel(18,4);}else {key(5);gel(22,4);special('made',5);}moves+=5;}
 // Six-color tactical variety on a limited, non-transport subset; never forced on all maps.
 if(!rest&&!hard&&['collect','made','chest'].includes(family)&&id%4===1){colorsCount=6;moves+=5;}
 const base=goals.find(g=>g.type==='score')?.target||4800+ch*400+(hard?600:0),jcount=jellies.reduce((n,x)=>n+x[2],0),onlyScore=goals.length===1&&goals[0].type==='score';
 return {...stage,name:expertNames[ch]+' · '+expertTitles[family]+' '+step,moves,colorsCount,shapeId:shape.id,shapeName:shape.name,mask:shape.mask,goalType:onlyScore?'score':'jelly',goalTarget:onlyScore?base:0,goal:onlyScore?base:-jcount,goals,gimmick:undefined,gimmicks:[...new Set(gimmicks)],layout:{obstacles,tags,locks,jellies},keyLocks,ingredients,exits,portals,belts,chargers,jellyPattern:'none',frostingPattern:'none',starScores:[base,Math.round(base*1.6),Math.round(base*2.2)],expertFamily:family};
}

// Y33: final five campaign chapters, deterministic tactical recipes.
const finalNames=['민트 빙하','롤리팝 섬','달빛 베이커리','슈가 왕국','달콤한 궁전'];
const finalThemes=[['jelly','cage','crossfire','timer','charge','machine'],['portal','islands','crossfire','delivery','route','belt'],['chest','made','siege','timer','key','collect'],['key','charge','belt','siege','activated','machine'],['crossfire','route','chest','charge','portal','siege']];
const finalTitles={...midTitles,islands:'분리 구역 공략',activated:'특수 폭발 축제',final:'정복 관문',royal:'왕국 최종 결전',siege:'성벽 돌파',crossfire:'교차 사격',route:'수송 경로'};
function finalCampaign(stage,endless=false){
 const id=stage.id,ch=endless?Math.floor((id-1001)/50)%5:Math.floor((id-751)/50),step=(id-751)%50+1,rest=step%5===0&&step%10!==0,hard=step%10===0,gate=step===50;
 let seed=hash((endless?'endless-play-v1:':'final-v1:')+id),random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;},pick=a=>a[Math.floor(random()*a.length)];
 const theme=finalThemes[ch], rotation=['jelly','collect','made','chest','cage','delivery','portal','belt','charge','machine','timer','key','activated','islands','crossfire','siege','route'];
 const family=id===1000?'royal':gate?'final':hard?'gate':rest?'rest':step%3===0?rotation[(step+ch*3)%rotation.length]:theme[(step+Math.floor(step/10))%theme.length];
 const pool=catalog.filter(s=>s.components===1&&s.active>=46&&s.active<=60),central=Array.from({length:16},(_,i)=>[2+Math.floor(i/4),2+i%4]);
 let shape=pick(pool),goals=[],obstacles=[],tags=[],locks=[],jellies=[],keyLocks=[],ingredients=[],exits=[],portals=[],belts=[],chargers=[],gimmicks=[];
 const setShape=s=>shape=byId[s];if(['portal','islands'].includes(family))setShape(family==='portal'?'island-00':pick(['island-00','quadrant-00']));if(family==='belt')setShape(pick(['round-00','cross-00','crystal-00']));if(family==='delivery')setShape(pick(['round-00','window-00','cross-00']));if(hard)setShape(pick(['round-00','crown-00','window-00','cross-00']));if(family==='crossfire')setShape('island-00');if(family==='siege')setShape(pick(['round-00','cross-00']));if(family==='route')setShape('round-00');if(gate)setShape(id===1000?'crown-00':'round-00');
 const active=cells(shape.mask),code=([r,c])=>r*8+c,valid=p=>has(shape.mask,...p),used=new Set(),take=(prefer=central)=>{let a=prefer.filter(p=>valid(p)&&!used.has(code(p)));if(!a.length)a=active.filter(p=>!used.has(code(p)));const p=pick(a);if(!p)throw Error('late placement '+id);used.add(code(p));return p;};
 const add=(type,target,color)=>goals.push({type,target,...(color===undefined?{}:{color})});
 const gel=(n,deep=0,prefer=active)=>{const deny=new Set(obstacles.filter(x=>['machine','charger'].includes(x[2])).map(code));let a=prefer.filter(p=>valid(p)&&!deny.has(code(p)));while(a.length&&n--){const p=a.splice(Math.floor(random()*a.length),1)[0];jellies.push([...p,deep-->0?2:1]);}add('jelly',jellies.reduce((v,x)=>v+x[2],0));gimmicks.push('jelly');};
 const block=(kind,n,h=1)=>{for(let i=0;i<n;i++)obstacles.push([...take(),kind,h]);gimmicks.push(kind);};
 const chest=(n,h=2)=>{block('chest',n,h);add('chest',n);},cage=n=>{for(let i=0;i<n;i++)locks.push(take());gimmicks.push('cage');add('locks',n);},key=n=>{for(let i=0;i<n;i++)keyLocks.push(take());gimmicks.push('key');add('key',22+ch,2);},collect=n=>{gimmicks.push('collect');add('collect',n,pick([0,1,3,4]));},special=(t,n)=>{gimmicks.push(t);add(t,n);};
 const charge=()=>{const p=take([[3,3],[3,4],[4,3],[4,4]]);chargers.push([...p,4]);obstacles.push([...p,'charger',1]);for(const [r,c] of [[p[0]-1,p[1]],[p[0]+1,p[1]],[p[0],p[1]-1],[p[0],p[1]+1]])used.add(code([r,c]));gimmicks.push('charge');add('charge',2);};
 let moves=rest?19:hard?35:26+Math.floor(ch/2),colorsCount=5;
 if(family==='rest'){add('score',3400+ch*250);tags.push([...take(),'wheel',0]);gimmicks.push('wheel');}
 else if(family==='crossfire'){
  // Each island has an aligned vertical special and distant jelly targets.
  const cols=[1,3,5,6],c=pick(cols);const upper=[1,c],lower=[6,(c+3)%8];used.add(code(upper));used.add(code(lower));tags.push([...upper,'striped_v',0],[...lower,'striped_h',0]);
  const lane=active.filter(([r,x])=>r>=5&&(x===c||r===6));gel(10,2,lane);special('activated',6);moves+=5;
 }
 else if(family==='siege'){
  // Open lanes with preplaced horizontal specials; chest wall occupies the far side.
  const row=pick([2,3,4,5]),anchor=[row,1];used.add(code(anchor));tags.push([...anchor,'striped_h',0]);
  for(const c of [4,5,6]){const p=[row,c];if(valid(p)){used.add(code(p));obstacles.push([...p,'chest',3]);}}
  gimmicks.push('chest');add('chest',obstacles.length);gel(17,4);special('activated',5);moves+=3;
 }
 else if(family==='route'){
  // Two-step delivery on separate lanes; a vertical special beneath the ingredient offers a clear path.
  const c=pick([2,3,4,5]);ingredients=[[5,c]];exits=[[7,c],[7,c===5?4:c+1]];tags.push([6,c,'striped_v',0]);gimmicks.push('delivery');add('delivery',1);special('made',4);add('score',5800+ch*350);moves+=4;
 }
 else if(family==='jelly'){block(pick(['meringue','licorice','chocolate']),4,2);gel(23+ch,5);}
 else if(family==='collect'){collect(34+ch);special('made',4);moves+=3;}
 else if(family==='made'){special('made',5+Math.floor(ch/2));special('activated',5);add('score',5500+ch*300);}
 else if(family==='activated'){special('activated',8);gel(18,3);}
 else if(family==='chest'){chest(4,3);special('activated',5);}
 else if(family==='cage'){cage(6);gel(19,4);}
 else if(family==='key'){key(5);chest(3,2);}
 else if(family==='charge'){charge();chest(3,2);special('activated',5);moves+=3;}
 else if(family==='machine'){block('machine',1);block('chocolate',2);gel(12,2);special('activated',4);const m=obstacles[0];const lane=active.filter(([r,c])=>r===m[0]||c===m[1]);tags.push([...take(lane),'wheel',0]);gimmicks.push('wheel');moves+=6;}
 else if(family==='timer'){for(let i=0;i<2;i++)tags.push([...take(),'timer',22]);gimmicks.push('timer');gel(20,3);special('made',3);moves+=3;}
 else if(family==='delivery'){const cols=[2,3,4,5].filter(c=>valid([6,c])&&valid([7,c]));const c=pick(cols);ingredients=[[6,c]];exits=Array.from({length:8},(_,c)=>[active.filter(p=>p[1]===c).at(-1)?.[0],c]).filter(p=>p[0]!==undefined);const near=exits.filter(([a,b])=>a===7&&b!==c).sort((a,b)=>Math.abs(a[1]-c)-Math.abs(b[1]-c))[0];tags.push([...near,'wheel',0]);gimmicks.push('delivery','wheel');add('delivery',1);collect(32);moves+=6;}
 else if(family==='portal'){const mirror=random()<.5;portals=[{from:[2,mirror?6:1],to:[5,mirror?1:6]}];gimmicks.push('portal');add('portal',5);gel(16,3);moves+=6;}
 else if(family==='belt'){belts=[circleBelt.map(p=>[...p])];gimmicks.push('belt');gel(18,4);special('made',4);moves+=2;}
 else if(family==='islands'){gel(14,2);special('activated',6);tags.push([...take(active.filter(([r,c])=>r===1||r===5)),'wheel',0]);gimmicks.push('wheel');moves+=4;}
 else if(family==='royal'){
  const chestCells=[[2,1],[2,6],[6,3],[6,4]],sealCells=[[1,3],[1,4],[4,2],[4,5]];
  for(const p of chestCells){used.add(code(p));obstacles.push([...p,'chest',3]);}for(const p of sealCells){used.add(code(p));keyLocks.push(p);}
  tags.push([2,3,'striped_h',0],[5,4,'striped_v',0]);used.add(code([2,3]));used.add(code([5,4]));
  for(const p of [...sealCells,...chestCells,[3,3],[3,4],[5,2],[5,5],[4,3],[4,4]])jellies.push([...p,sealCells.includes(p)?2:1]);
  gimmicks.push('chest','key','jelly');add('chest',4);add('key',28,2);add('jelly',jellies.reduce((n,p)=>n+p[2],0));moves=39;
 }
 else if(hard){const kind=gate?ch%3:Math.floor(step/10+ch)%4;if(kind===0){chest(4,3);key(5);gel(18,3);}else if(kind===1){cage(6);chest(4,3);special('activated',6);}else if(kind===2){charge();chest(3,3);gel(18,4);}else {key(5);gel(22,4);special('made',5);}moves+=5;}
 // Six-color tactical variety on a limited, non-transport subset; never forced on all maps.
 if(!rest&&!hard&&['collect','made','chest'].includes(family)&&id%3===1){colorsCount=6;moves+=5;}
 // Focused corrections after the first paired and independent samples.
 const extraMoves={766:5,773:5,793:8,811:6,862:4,884:6,932:7,983:5,987:6};moves+=extraMoves[id]||0;
 if(id===862)colorsCount=5;
 if(id===884)goals.find(g=>g.type==='score').target=5200;
 const base=goals.find(g=>g.type==='score')?.target||5400+ch*400+(hard?800:0),jcount=jellies.reduce((n,x)=>n+x[2],0),onlyScore=goals.length===1&&goals[0].type==='score';
 return {...stage,name:(endless?'무한 모험 '+(Math.floor((id-1001)/50)+1):finalNames[ch])+' · '+finalTitles[family]+' '+step,moves,colorsCount,shapeId:shape.id,shapeName:shape.name,mask:shape.mask,goalType:onlyScore?'score':'jelly',goalTarget:onlyScore?base:0,goal:onlyScore?base:-jcount,goals,gimmick:undefined,gimmicks:[...new Set(gimmicks)],layout:{obstacles,tags,locks,jellies},keyLocks,ingredients,exits,portals,belts,chargers,jellyPattern:'none',frostingPattern:'none',starScores:[base,Math.round(base*1.6),Math.round(base*2.2)],finalFamily:family};
}

// Y36: narrowly scoped campaign tuning. Endless v1 recipes are intentionally unchanged.
const balanceMoves={241:6,242:5,250:6,350:2,380:9,453:8,778:8,932:5,943:6,100:-5,300:-6,400:-5,500:-6,550:-5,600:-5,650:-6,750:-5,850:-5,900:-7};
const balanceColors=new Set([257,277,613,677]);
function balanceStage(stage){
 const id=stage.id;
 if(id===987)return {...stage,moves:stage.moves+4,goals:stage.goals.map(g=>g.type==='portal'?{...g,target:4}:g)};
 if(!(id in balanceMoves)&&!balanceColors.has(id))return stage;
 const st={...stage,moves:stage.moves+(balanceMoves[id]||0),colorsCount:balanceColors.has(id)?5:stage.colorsCount};
 if([241,242,250,350,380,453,778,932,943].includes(id)){
  st.layout=JSON.parse(JSON.stringify(stage.layout));st.goals=stage.goals.map(x=>({...x}));
  const {obstacles,tags,locks,jellies}=st.layout;const key=(r,c)=>r*8+c;
  const occupied=new Set([...obstacles,...tags,...locks,...(stage.keyLocks||[])].map(p=>key(...p)));
  if([350,380].includes(id)){
   const old=stage.chargers[0],block=obstacles.find(x=>x[2]==='charger');
   const avoid=new Set([...jellies,...obstacles.filter(x=>x[2]!=='charger'),...tags,...locks].map(p=>key(...p)));
   const candidates=cells(stage.mask).filter(([r,c])=>r>0&&r<7&&c>0&&c<7&&!avoid.has(key(r,c))&&[[r-1,c],[r+1,c],[r,c-1],[r,c+1]].every(([y,x])=>has(stage.mask,y,x)&&!obstacles.some(p=>p[2]!=='charger'&&p[0]===y&&p[1]===x)));
   candidates.sort((a,b)=>Math.abs(a[0]-4)+Math.abs(a[1]-3)-Math.abs(b[0]-4)-Math.abs(b[1]-3));
   if(!candidates.length)throw Error('Y36 charger placement '+id);const [r,c]=candidates[0];block[0]=r;block[1]=c;st.chargers=[[r,c,id===380?2:4]];
  }else{
   // One authored opening special in the line with most distant jelly. Never overwrite a blocker or lock.
   const choices=cells(stage.mask).filter(([r,c])=>!occupied.has(key(r,c))&&r>=2&&r<=5&&c>=1&&c<=6).flatMap(([r,c])=>['striped_h','striped_v'].map(t=>({r,c,t,v:jellies.reduce((n,[y,x,h])=>n+((t==='striped_h'?y===r:x===c)?h*(1+((y===0||y===7||x===0||x===7)?1:0)):0),0)})));
   choices.sort((a,b)=>b.v-a.v||a.r-b.r||a.c-b.c||a.t.localeCompare(b.t));const p=choices[0];if(p&&p.v>0){tags.push([p.r,p.c,p.t,0]);if(id===453){const q=choices.find(q=>q.r!==p.r||q.c!==p.c);if(q)tags.push([q.r,q.c,'fish',0]);}}
  }
 }
 return st;
}

// Legacy single goals remain unchanged. All listed goals must be met.
function objectives(stage,jellyCount){return (stage.goals||[stage.goalType==='score'?{type:'score',target:stage.goalTarget}:{type:'jelly'}]).map(g=>({...g,target:g.type==='jelly'?(g.target??jellyCount):g.target}));}
function progress(stage,score,jellyCount,stats={}){return objectives(stage,jellyCount).map(g=>({...g,remaining:g.type==='jelly'?jellyCount:Math.max(0,g.target-(g.type==='score'?score:g.type==='collect'||g.type==='key'?(stats.colors?.[g.color]||0):(stats[g.type]||0)))}));}
function complete(stage,score,jellyCount,stats){return progress(stage,score,jellyCount,stats).every(g=>g.remaining===0);}

// Versioned future mode recipe; no production save/score side effects.
function hash(s){let h=2166136261;for(const c of s)h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0;}
function endlessRecipe(id){if(!Number.isSafeInteger(id)||id<1001)throw Error('endless stage must be >=1001');const cycle=Math.floor((id-1001)/50),step=(id-1001)%50+1;const seed=hash('sweet-endless-v1:'+id);const tier=step===50?'gate':step%10===0?'hard':step%5===0?'breather':'normal';const pool=catalog.filter(x=>x.components===1&&x.active>=(tier==='breather'?48:36));const shape=pool[seed%pool.length];return {version:1,id,cycle:cycle+1,step,seed,tier,shapeId:shape.id,mask:shape.mask,goalFamily:step===50?'mixed':['jelly','score','collect','delivery','blockers'][hash('goal:'+id)%5],status:'candidate-only'};}
function endlessStage(id){if(!Number.isSafeInteger(id)||id<1001||id>1000000000)throw Error('invalid endless stage');return {...finalCampaign({id},true),endlessVersion:1};}
const api={balanceStage,endlessStage,catalog,byId,inspect,has,cells,pilot,pilotIds,dualScore,pilotMoves,missionPilots,missionStage,campaignStage,chapterOne,midCampaign,midArcs,lateCampaign,expertCampaign,finalCampaign,goalLabel,goalArt,goalValue,objectives,progress,complete,endlessRecipe};g.R2Shapes=api;if(typeof module!=='undefined')module.exports=api;
})(globalThis);
