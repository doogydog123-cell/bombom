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
function goalLabel(g){return {jelly:'젤리',score:'점수',collect:colorNames[g.color]+' 수집',made:'특수 캔디 제작',activated:'특수 캔디 발동',locks:'철창 해제',key:'황금 열쇠',delivery:'재료 운반',portal:'포털 통과',chest:'보물상자 개방',charge:'충전 캔디 발동'}[g.type];}
function goalArt(g){return {jelly:'obstacles/jelly2',score:'r2/c2',collect:'r2/c'+g.color,made:'r2/c0_h',activated:'r2/c0_wrap',locks:'obstacles/lock',key:'r2/c2',delivery:'r2/c0',portal:'boosters/switch',chest:'obstacles/lock',charge:'boosters/bomb'}[g.type];}
function goalValue(g,n=g.target){return n.toLocaleString()+({jelly:'겹',score:'점',collect:'개',made:'개',activated:'회',locks:'개',key:'개',delivery:'개',portal:'회',chest:'개',charge:'회'}[g.type]||'');}
function missionStage(stage){const m=missionPilots[stage.id];if(!m)return stage;const layout={obstacles:[...(m.chests||[]).map(([r,c,h])=>[r,c,'chest',h]),...(m.chargers||[]).map(([r,c])=>[r,c,'charger',1])],tags:[],locks:m.gimmicks.includes('cage')?cageCells.map(x=>[...x]):[],jellies:m.beltJellies|| (m.gimmicks.includes('key')?gateCells.map(x=>[...x,1]):[])};let st={...stage,...m,colorsCount:5,goalType:'jelly',goalTarget:0,layout};if(m.shape)st=remap(st,byId[m.shape]);if(m.gimmicks.includes('key'))st.keyLocks=gateCells.map(x=>[...x]);return st;}
function pilot(stage){if(missionPilots[stage.id])return missionStage(stage);const id=pilotIds[stage.id];const shaped=id?remap(stage,byId[id]):stage;return dualScore[stage.id]?{...shaped,moves:pilotMoves[stage.id]||shaped.moves,goals:[{type:'jelly'},{type:'score',target:dualScore[stage.id]}]}:shaped;}
// Legacy single goals remain unchanged. All listed goals must be met.
function objectives(stage,jellyCount){return (stage.goals||[stage.goalType==='score'?{type:'score',target:stage.goalTarget}:{type:'jelly'}]).map(g=>({...g,target:g.type==='jelly'?(g.target??jellyCount):g.target}));}
function progress(stage,score,jellyCount,stats={}){return objectives(stage,jellyCount).map(g=>({...g,remaining:g.type==='jelly'?jellyCount:Math.max(0,g.target-(g.type==='score'?score:g.type==='collect'||g.type==='key'?(stats.colors?.[g.color]||0):(stats[g.type]||0)))}));}
function complete(stage,score,jellyCount,stats){return progress(stage,score,jellyCount,stats).every(g=>g.remaining===0);}

// Versioned future mode recipe; no production save/score side effects.
function hash(s){let h=2166136261;for(const c of s)h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0;}
function endlessRecipe(id){if(!Number.isSafeInteger(id)||id<1001)throw Error('endless stage must be >=1001');const cycle=Math.floor((id-1001)/50),step=(id-1001)%50+1;const seed=hash('sweet-endless-v1:'+id);const tier=step===50?'gate':step%10===0?'hard':step%5===0?'breather':'normal';const pool=catalog.filter(x=>x.components===1&&x.active>=(tier==='breather'?48:36));const shape=pool[seed%pool.length];return {version:1,id,cycle:cycle+1,step,seed,tier,shapeId:shape.id,mask:shape.mask,goalFamily:step===50?'mixed':['jelly','score','collect','delivery','blockers'][hash('goal:'+id)%5],status:'candidate-only'};}
const api={catalog,byId,inspect,has,cells,pilot,pilotIds,dualScore,pilotMoves,missionPilots,missionStage,goalLabel,goalArt,goalValue,objectives,progress,complete,endlessRecipe};g.R2Shapes=api;if(typeof module!=='undefined')module.exports=api;
})(globalThis);
