/* R2.0 YARU03: pure pre-stage placement planner. No save or DOM side effects. */
(function(g){'use strict';
const items=[
 {id:'pre_bomb',name:'컬러폭탄 스타트',stage:7,desc:'컬러폭탄 1개',pieces:['color_bomb']},
 {id:'pre_combo',name:'특수 캔디 세트',stage:11,desc:'줄무늬와 포장 각 1개',pieces:['striped_h','wrapped']},
 {id:'pre_fish',name:'젤리물고기 스타트',stage:17,desc:'물고기 2개',pieces:['fish','fish']},
 {id:'pre_wheel',name:'코코넛휠 스타트',stage:29,desc:'코코넛휠 1개',pieces:['wheel']},
 {id:'pre_moves',name:'추가 이동 +5',stage:33,desc:'기본 이동 +5',pieces:[],moves:5},
 {id:'pre_lucky',name:'럭키 스타트',stage:50,desc:'무작위 특수 캔디 3개',pieces:['random','random','random']}
];
const byId=Object.fromEntries(items.map(v=>[v.id,v]));
function plan({stage,highest=stage,chosen,inventory,board,locks,frosting,rng=Math.random}){
 if(!Number.isInteger(stage)||stage<1||stage>1000000000||!Array.isArray(chosen)||chosen.length>3||new Set(chosen).size!==chosen.length)return {ok:false,error:'최대 3종까지 선택할 수 있어요.'};
 const definitions=chosen.map(k=>byId[k]);
 if(definitions.some((v,i)=>!v||highest<v.stage||!Number.isSafeInteger(inventory[chosen[i]])||inventory[chosen[i]]<1))return {ok:false,error:'잠겨 있거나 보유하지 않은 아이템이 있어요.'};
 const pool=[];for(let r=0;r<8;r++)for(let c=0;c<8;c++){const b=board[r]?.[c];if(b&&b.special==='none'&&Number.isInteger(b.color)&&b.color>=0&&b.color<6&&!b.mystery&&!b.chameleon&&b.timer==null&&locks[r]?.[c]===0&&frosting[r]?.[c]===0)pool.push({r,c,color:b.color});}
 const needed=definitions.reduce((n,x)=>n+x.pieces.length,0);if(pool.length<needed)return {ok:false,error:'특수 캔디를 놓을 수 있는 칸이 부족해요.'};
 const placements=[],types=['striped_h','striped_v','wrapped','fish','color_bomb'];
 for(const d of definitions)for(let special of d.pieces){const j=Math.min(pool.length-1,Math.max(0,Math.floor(rng()*pool.length))),p=pool.splice(j,1)[0];if(special==='random')special=types[Math.min(types.length-1,Math.max(0,Math.floor(rng()*types.length)))];else if(special==='striped_h'&&rng()>=.5)special='striped_v';placements.push({...p,special,color:special==='color_bomb'||special==='wheel'?-1:p.color});}
 return {ok:true,placements,extraMoves:definitions.reduce((n,x)=>n+(x.moves||0),0),debits:Object.fromEntries(chosen.map(k=>[k,1]))};
}
// Advisory only: never preselect or debit. Prefer a usable item suited to the stage;
// stock-rich choices are useful when inventory is accumulating.
function recommend({stage,highest=stage,inventory,goalType,gimmicks=[]}){
 const jelly=goalType==='jelly',hard=stage%10===0||gimmicks.includes('machine')||gimmicks.includes('timer');
 const weights=jelly?{pre_fish:8,pre_combo:7,pre_moves:hard?10:5,pre_bomb:5,pre_wheel:6,pre_lucky:8}:{pre_fish:3,pre_combo:7,pre_moves:hard?8:4,pre_bomb:9,pre_wheel:6,pre_lucky:8};
 const eligible=items.filter(x=>highest>=x.stage&&Number.isSafeInteger(inventory[x.id])&&inventory[x.id]>0);
 eligible.sort((a,b)=>(weights[b.id]+Math.min(10,inventory[b.id])*0.6)-(weights[a.id]+Math.min(10,inventory[a.id])*0.6));
 return eligible.length?eligible[0].id:null;
}
g.R2StagePlan=Object.freeze({items,plan,recommend});
})(globalThis);
