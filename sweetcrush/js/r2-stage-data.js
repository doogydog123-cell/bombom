/* Derived metadata for pinned original game.js; fingerprint compared against original. */
;(function(g){'use strict';
const CHAPTER_NAMES=['딸기 초원','젤리 연못','쿠키 언덕','소다 해변','초콜릿 숲','마카롱 마을','별사탕 계곡','레몬 정원','푸딩 호수','솜사탕 하늘','크림 성벽','포도 동굴','무지개 폭포','캔디 기차역','카라멜 사막','민트 빙하','롤리팝 섬','달빛 베이커리','슈가 왕국','달콤한 궁전'];
const GIMMICK_NAMES={meringue:'머랭',licorice:'감초',chocolate:'초콜릿',chameleon:'카멜레온',mystery:'미스터리',timer:'캔디폭탄',wheel:'코코넛휠',machine:'초콜릿 기계'};
function stageRng(seed){return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};}
function buildStage(id,salt=0){
 const chapter=Math.floor((id-1)/50), step=(id-1)%50+1, rng=stageRng((Math.imul(id,2654435761)+Math.imul(salt,2246822519))>>>0), boss=step===50, hard=step%10===0;
 const tier=Math.min(5,Math.floor((id-17)/150)), scoreGoal=step%5===1&&!boss;
 const kinds=Object.keys(GIMMICK_NAMES), first=kinds[Math.floor(rng()*kinds.length)], second=kinds.filter(k=>k!==first&&!(first==='machine'&&k==='chocolate')&&!(first==='chocolate'&&k==='machine'));
 const gimmicks=step%5===2?[]:[first];if((hard||chapter>=2&&rng()<.48)&&gimmicks.length)gimmicks.push(second[Math.floor(rng()*second.length)]);
 const colorsCount=id<80?5:(step%5===2?5:6);
 const moves=Math.min(39,Math.max(24,29+tier+(boss?3:hard?2:0)+Math.floor(rng()*5)-2));
 const target=2200+tier*550+(hard?700:0)+Math.floor(rng()*8)*150;
 const all=Array.from({length:64},(_,i)=>i);for(let i=63;i>0;i--){const j=Math.floor(rng()*(i+1));[all[i],all[j]]=[all[j],all[i]];}
 const obstacles=[], tags=[], locks=[], jellies=[];let cursor=0;const take=()=>{const n=all[cursor++];return [Math.floor(n/8),n%8];};
 for(const kind of gimmicks){
    const count=kind==='wheel'?1:kind==='machine'?1:2+Math.floor(tier/3)+(hard?1:0);
    for(let i=0;i<count;i++){const [r,c]=take();if(['meringue','licorice','chocolate','machine'].includes(kind))obstacles.push([r,c,kind,kind==='meringue'?Math.min(5,2+Math.floor(rng()*(2+tier))):1]);else tags.push([r,c,kind,kind==='timer'?Math.max(13,19-Math.floor(tier/2)+Math.floor(rng()*5)):0]);}
    if(kind==='machine'){const [r,c]=take();obstacles.push([r,c,'chocolate',1]);}
    if(kind==='licorice')for(let i=0;i<2;i++)locks.push(take());
 }
 const nJelly=scoreGoal?0:Math.min(40,14+tier*3+(boss?8:hard?4:0)+Math.floor(rng()*7));
 const blocked=new Set(obstacles.filter(x=>x[2]==='machine').map(x=>x[0]*8+x[1]));
 const jellyOrder=all.filter(i=>!blocked.has(i));for(let i=jellyOrder.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[jellyOrder[i],jellyOrder[j]]=[jellyOrder[j],jellyOrder[i]];}
 for(const n of jellyOrder.slice(0,nJelly))jellies.push([Math.floor(n/8),n%8,rng()<(tier*.065+(hard?.12:0))?2:1]);
 return {id,name:CHAPTER_NAMES[chapter]+' '+step+(boss?' · 챕터 관문':hard?' · 도전':''),moves,goal:scoreGoal?target:-jellies.reduce((n,x)=>n+x[2],0),gimmicks,colorsCount,layout:{obstacles,tags,locks,jellies}};
}
const early=[[1,'딸기 초원 입구',18,1500,[],5],[2,'젤리 연못 다리',22,-16,[],5],[3,'크림 쿠키 언덕',24,-24,[],5],[4,'젤리물고기 호수',22,-32,[],5],[5,'무지개 폭포 광장',25,5500,[],6],[6,'이중 젤리 성벽',26,-32,[],6],[7,'슈가 크리스탈 동굴',26,-60,[],5],[8,'달콤 왕국 관문',33,-87,[],5],[9,'머랭 과자 공방',30,-16,['meringue'],5],[10,'감초 미로',30,-16,['licorice'],5],[11,'초콜릿 정원',30,-16,['chocolate'],5],[12,'카멜레온 마을',30,-36,['chameleon'],5],[13,'미스터리 캔디 상점',30,-36,['mystery'],6],[14,'캔디폭탄 시계탑',30,-36,['timer'],6],[15,'코코넛휠 길목',34,-36,['wheel'],6],[16,'초콜릿 기계 왕국',34,-36,['machine'],6]];
const data=early.map(([id,name,moves,goal,gimmicks,colorsCount])=>({id,name,moves,goal,gimmicks,colorsCount}));const layouts=new Set();for(let id=17;id<=1000;id++){let s,salt=0,k;do{s=buildStage(id,salt++);k=JSON.stringify(s.layout)}while(layouts.has(k));layouts.add(k);delete s.layout;data.push(s)}
for(const st of data){const dual=globalThis.R2Shapes?.dualScore[st.id];if(globalThis.R2Shapes?.pilotMoves[st.id])st.moves=globalThis.R2Shapes.pilotMoves[st.id];if(dual)st.goals=[{type:'jelly',target:-st.goal},{type:'score',target:dual}];const sid=globalThis.R2Shapes?.pilotIds[st.id];if(sid)st.shapeName=globalThis.R2Shapes.byId[sid].name;}
for(const st of data){const m=globalThis.R2Shapes?.missionPilots[st.id];if(m){st.name=m.name;st.moves=m.moves;st.colorsCount=5;st.goals=m.goals;st.goal=m.goals.find(g=>g.type==='jelly')?-m.goals.find(g=>g.type==='jelly').target:0;st.gimmicks=m.gimmicks;st.shapeName=m.shape?R2Shapes.byId[m.shape].name:undefined;}}
for(let i=0;i<50;i++){const st=R2Shapes.campaignStage(data[i]);data[i]={...data[i],name:st.name,moves:st.moves,goal:st.goal,gimmicks:st.gimmicks,colorsCount:st.colorsCount,goals:st.goals,shapeName:st.shapeName};}
for(let i=50;i<200;i++){const st=R2Shapes.balanceStage(R2Shapes.midCampaign(data[i]));data[i]={...data[i],name:st.name,moves:st.moves,goal:st.goal,gimmicks:st.gimmicks,colorsCount:st.colorsCount,goals:st.goals,shapeName:st.shapeName};}
for(let i=200;i<500;i++){const st=R2Shapes.balanceStage(R2Shapes.lateCampaign(data[i]));data[i]={...data[i],name:st.name,moves:st.moves,goal:st.goal,gimmicks:st.gimmicks,colorsCount:st.colorsCount,goals:st.goals,shapeName:st.shapeName};}
for(let i=500;i<750;i++){const st=R2Shapes.balanceStage(R2Shapes.expertCampaign(data[i]));data[i]={...data[i],name:st.name,moves:st.moves,goal:st.goal,gimmicks:st.gimmicks,colorsCount:st.colorsCount,goals:st.goals,shapeName:st.shapeName};}
for(let i=750;i<1000;i++){const st=R2Shapes.balanceStage(R2Shapes.finalCampaign(data[i]));data[i]={...data[i],name:st.name,moves:st.moves,goal:st.goal,gimmicks:st.gimmicks,colorsCount:st.colorsCount,goals:st.goals,shapeName:st.shapeName};}
Object.assign(GIMMICK_NAMES,{collect:'색상 수집',made:'특수 제작',activated:'특수 발동',cage:'철창',key:'황금 열쇠',jelly:'젤리',delivery:'재료 운반',portal:'순간이동 포털',belt:'컨베이어',chest:'보물상자',charge:'충전 캔디'});
let hash=2166136261;for(const ch of JSON.stringify(data.map(x=>[x.id,x.name,x.moves,x.goal,x.gimmicks,x.colorsCount])))hash=Math.imul(hash^ch.charCodeAt(0),16777619)>>>0;
const get=id=>Number.isSafeInteger(id)&&id>=1&&id<=1000000000?(id<=1000?data[id-1]:R2Shapes.endlessStage(id)):null;
const api={chapterName:ch=>ch<20?CHAPTER_NAMES[ch]:'무한 모험 '+(ch-19),chapters:CHAPTER_NAMES,gimmicks:GIMMICK_NAMES,data,hash:hash.toString(16),get,locate:id=>({chapter:Math.floor((id-1)/50),page:Math.floor(((id-1)%50)/10)}),page:(ch,p)=>Number.isInteger(ch)&&ch>=0&&ch<20000000&&Number.isInteger(p)&&p>=0&&p<5?Array.from({length:10},(_,i)=>get(ch*50+p*10+i+1)).filter(Boolean):[]};g.R2StageData=api;if(typeof module!=='undefined')module.exports=api;
})(globalThis);
