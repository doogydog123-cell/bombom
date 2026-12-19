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
const pilotIds={17:'round-00',18:'step-00',19:'ring-00',20:'cross-00',21:'hourglass-00',22:'crown-00'};
function remap(stage,shape){const l=stage.layout;if(!l)throw Error('layout required');const pts=cells(shape.mask);const blocked=new Set(),jused=new Set();const choose=(r,c,used,deny=new Set())=>{const sorted=pts.filter(([a,b])=>!used.has(a*N+b)&&!deny.has(a*N+b)).sort((a,b)=>Math.abs(a[0]-r)+Math.abs(a[1]-c)-Math.abs(b[0]-r)-Math.abs(b[1]-c)||a[0]-b[0]||a[1]-b[1]);if(!sorted.length)throw Error('not enough playable cells');const p=sorted[0];used.add(p[0]*N+p[1]);return p;};
 const obstacles=l.obstacles.map(([r,c,...v])=>[...choose(r,c,blocked),...v]);const tags=l.tags.map(([r,c,...v])=>[...choose(r,c,blocked),...v]);const locks=l.locks.map(([r,c])=>choose(r,c,blocked));const machines=new Set(obstacles.filter(x=>x[2]==='machine').map(([r,c])=>r*N+c));const jellies=l.jellies.map(([r,c,v])=>[...choose(r,c,jused,machines),v]);return {...stage,mask:shape.mask,shapeName:shape.name,shapeId:shape.id,layout:{obstacles,tags,locks,jellies}};}
function pilot(stage){const id=pilotIds[stage.id];return id?remap(stage,byId[id]):stage;}
// Versioned future mode recipe; no production save/score side effects.
function hash(s){let h=2166136261;for(const c of s)h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0;}
function endlessRecipe(id){if(!Number.isSafeInteger(id)||id<1001)throw Error('endless stage must be >=1001');const cycle=Math.floor((id-1001)/50),step=(id-1001)%50+1;const seed=hash('sweet-endless-v1:'+id);const tier=step===50?'gate':step%10===0?'hard':step%5===0?'breather':'normal';const pool=catalog.filter(x=>x.components===1&&x.active>=(tier==='breather'?48:36));const shape=pool[seed%pool.length];return {version:1,id,cycle:cycle+1,step,seed,tier,shapeId:shape.id,mask:shape.mask,goalFamily:step===50?'mixed':['jelly','score','collect','delivery','blockers'][hash('goal:'+id)%5],status:'candidate-only'};}
const api={catalog,byId,inspect,has,cells,pilot,pilotIds,endlessRecipe};g.R2Shapes=api;if(typeof module!=='undefined')module.exports=api;
})(globalThis);
