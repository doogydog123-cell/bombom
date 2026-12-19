/* R2 YARU04: shared booster controller; engine independent, no account writes. */
;(function(g){'use strict';
const defs=Object.freeze([
 {id:'moves5',name:'이동 횟수 +5',stage:21,desc:'이동 횟수 5회 추가',kind:'instant'},
 {id:'shuffle',name:'캔디 셔플',stage:13,desc:'일반 캔디 재배치',kind:'instant'},
 {id:'brush',name:'무지개 브러시',stage:19,desc:'일반 캔디 색상 변경',kind:'target'},
 {id:'stripe',name:'줄무늬 생성기',stage:23,desc:'가로 또는 세로 줄무늬 생성',kind:'target'},
 {id:'wrap',name:'포장 캔디 생성기',stage:27,desc:'일반 캔디를 포장 캔디로 변환',kind:'target'},
 {id:'fish',name:'물고기 소환',stage:31,desc:'물고기 3마리로 목표 공격',kind:'instant'},
 {id:'freeze',name:'시간 정지',stage:35,desc:'캔디폭탄 카운트 5턴 정지',kind:'instant'},
 {id:'goldhammer',name:'황금 해머',stage:40,desc:'지정 위치 가로·세로 십자 파괴',kind:'target'},
 {id:'continue',name:'이어하기',stage:25,desc:'이동 소진 시 같은 퍼즐에서 +5회',kind:'result'}
]);
const byId=Object.fromEntries(defs.map(x=>[x.id,x]));
const normal=(s,r,c)=>{const b=s.board[r]?.[c];return !!b&&b.special==='none'&&Number.isInteger(b.color)&&b.color>=0&&b.color<s.colors&&!b.mystery&&!b.chameleon&&b.timer==null&&s.locks[r]?.[c]===0&&s.frosting[r]?.[c]===0};
function shufflePlan(s,valid,rng=Math.random){const cells=[];for(let r=0;r<8;r++)for(let c=0;c<8;c++)if(normal(s,r,c))cells.push({r,c,color:s.board[r][c].color});if(cells.length<2||new Set(cells.map(x=>x.color)).size<2)return null;const original=cells.map(x=>x.color);for(let attempt=0;attempt<100;attempt++){const colors=[...original];for(let i=colors.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[colors[i],colors[j]]=[colors[j],colors[i]];}if(colors.every((x,i)=>x===original[i]))continue;const p=cells.map((x,i)=>({...x,color:colors[i]}));if(valid(p))return p;}
 // Fallback: build a new valid permutation through stable pair swaps. No mutation of the live board.
 let colors=[...original],best=null,bestChanged=0;
 for(let attempt=0;attempt<120;attempt++){const i=Math.floor(rng()*colors.length),j=Math.floor(rng()*colors.length);if(i===j||colors[i]===colors[j])continue;const next=[...colors];[next[i],next[j]]=[next[j],next[i]];const p=cells.map((x,k)=>({...x,color:next[k]}));if(!valid(p))continue;colors=next;const changed=colors.reduce((n,x,k)=>n+(x!==original[k]),0);if(changed>bestChanged){best=p;bestChanged=changed;}if(bestChanged>=Math.min(12,cells.length))return best;}
 return best;}
function create(api,inventory){let running=false,freeze=0,continued=false;const state=()=>api.state();const count=k=>Number.isSafeInteger(inventory[k])&&inventory[k]>0?inventory[k]:0;
 let nextMovesAt=0; function reset(){nextMovesAt=0;freeze=0;continued=false;running=false;}
 function can(k){const d=byId[k],s=state();if(!d||!count(k)||s.highest<d.stage||running||s.busy||s.bonus)return false;if(k==='continue')return s.resultLost===true&&s.over&&!s.bombFailed&&s.moves===0&&!continued&&s.resultVisible;return !s.over&&s.moves>0&&s.playing;}
 function eligible(k,r,c){const s=state();if(!Number.isInteger(r)||!Number.isInteger(c)||r<0||c<0||r>=8||c>=8)return false;if(s.board[r][c]?.ingredient||s.chargeGrid?.[r]?.[c])return false;if(k==='goldhammer')return !!s.board[r][c]||s.frosting[r][c]>0||s.jelly[r][c]>0||s.locks[r][c]>0;return normal(s,r,c);}
 async function use(k,target={}){
 if(k==='moves5' && performance.now()<nextMovesAt)return {ok:false,error:'이동 5회가 이미 추가됐어요. 잠시 후 다시 눌러 주세요.'};
 if(!can(k))return {ok:false,error:'지금은 사용할 수 없어요.'};const s=state(),d=byId[k],{r,c,color,dir}=target;if(d.kind==='target'&&!eligible(k,r,c))return {ok:false,error:'사용할 수 있는 칸을 선택하세요.'};if(k==='brush'&&(!Number.isInteger(color)||color<0||color>=s.colors||s.board[r][c].color===color))return {ok:false,error:'다른 색상을 선택하세요.'};if(k==='stripe'&&!['h','v'].includes(dir))return {ok:false,error:'가로 또는 세로를 선택하세요.'};if(k==='freeze'&&(freeze>0||!s.board.some(row=>row.some(b=>b?.timer>0))))return {ok:false,error:'카운트가 남은 폭탄이 있을 때만 사용할 수 있어요.'};if(k==='fish'&&!s.board.some((row,i)=>row.some((b,j)=>!!b||s.jelly[i][j]>0||s.frosting[i][j]>0)))return {ok:false,error:'공격할 목표가 없어요.'};const plan=k==='shuffle'?shufflePlan(s,api.validShuffle,api.rng||Math.random):null;if(k==='shuffle'&&!plan)return {ok:false,error:'유효한 재배치를 찾지 못했어요.'};
 running=true;api.setBusy(true);let committed=false;try{api.clearSelection();inventory[k]--;committed=true;
 switch(k){case 'moves5':nextMovesAt=performance.now()+600;api.addMoves(5);break;case 'shuffle':api.shuffle(plan);break;case 'brush':api.changeColor(r,c,color);await api.cascade();break;case 'stripe':api.makeSpecial(r,c,'striped_'+dir);break;case 'wrap':api.makeSpecial(r,c,'wrapped');break;case 'fish':await api.fish(3);await api.cascade();break;case 'freeze':freeze=5;break;case 'goldhammer':await api.cross(r,c);await api.cascade();break;case 'continue':continued=true;api.resume();api.addMoves(5);if(!api.hasMove())await api.cascade();break;}
 api.update();api.checkEnd();return {ok:true};
 }catch(e){return {ok:false,committed,error:'효과 처리 오류: '+String(e.message||e)};}finally{running=false;api.finishBusy();api.update();}}
 async function advance(original){if(freeze<=0)return original();const s=state();for(const row of s.board)for(const b of row)if(b?.timer>0)b.timer++;freeze--;try{return await original();}finally{api.update();}}
 return Object.freeze({can,use,eligible,advance,reset,count,info:()=>({freeze,continued,running})});}
g.R2Boosters=Object.freeze({defs,normal,shufflePlan,create});
})(globalThis);
