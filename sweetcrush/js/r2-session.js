/* R2.0 YARU08 isolated run/reward bridge. No production account access. */
;(function(g){'use strict';
const R=g.R2Rewards;
const clone=x=>JSON.parse(JSON.stringify(x));
const legacyIds=['hammer','switch','bomb','wheel','ufo'];
function create({initial,clock=Date.now,publish=()=>{},highest=1,legacy={}}={}){
 let s=initial?clone(initial):R.create(clock(),highest,legacy),queue=[];
 if(s.highest===1000&&s.stars[1000])s.highest=1001;
 const now=()=>Math.max(s.lastClock,clock());
 function commit(a){const out=R.apply(s,a,now());if(!out.ok)throw Error(out.error);s=out.state;publish(clone(s),a);return out;}
 function run(a){if(!s.run||s.run.finished)throw Error('no active attempt');return commit({...a,run:s.run.id,seq:s.run.seq+1});}
 function flush(){while(queue.length){const events=queue.slice(0,1000);run({type:'batch',events});queue.splice(0,events.length);}}
 function emit(e,bonus=false){if(bonus||!s.run||s.run.finished||s.run.mode!=='play')return;queue.push(e);}
 const inventory={};for(const item of R.items)Object.defineProperty(inventory,item.id,{enumerable:true,get:()=>s.inventory[item.id],set:v=>{if(v===s.inventory[item.id])return;if(v!==s.inventory[item.id]-1)throw Error('invalid inventory mutation');use(item.id);}});
 function use(id){flush();return run({type:'use',id});}
 function start(stage){flush();return commit({type:'start',stage,mode:'play'});}
 function finish(win,moves,stars){if(!s.run||s.run.finished)return false;flush();run({type:'finish',win,moves,stars});return true;}
 function streakPieces(stage){if(stage!==s.highest||!s.run?.finished||s.run.stage!==stage-1||!s.run.frontier||s.streak<1)return [];return s.streak>=5?['color_bomb','striped_h','wrapped']:s.streak===4?['striped_h','wrapped','fish']:s.streak===3?['striped_h','wrapped']:s.streak===2?['striped_h','fish']:['striped_h'];}
 function action(a){if(!['tick','attendance','claim','claimAll','bonus','seen'].includes(a.type))throw Error('unsupported external action');flush();return commit(a);}
 // Lightweight UI reads leave historical records out of transient snapshots.
 function uiState(){const {stars,...rest}=s;return clone(rest);}
 return {state:()=>clone(s),uiState,hasUnlocked:id=>s.unlocked.includes(id),hasSeen:id=>s.seen.includes(id),runActive:()=>!!s.run&&!s.run.finished,starAt:id=>s.stars[id]||0,clockValue:()=>s.lastClock,inventory,start,finish,use,emit,flush,action,streakPieces,legacyIds};
}
const special=s=>({striped_h:'stripe',striped_v:'stripe',wrapped:'wrap',fish:'fish',color_bomb:'bomb',wheel:'wheel'})[s]||null;
/* Strict pinned-source instrumentation; fail closed when anchors drift. */
function patch(source){const rules=[
 ['frostingGrid[r][c]--;score+=80;',"frostingGrid[r][c]--;globalThis.R2Event?.({kind:'obstacle',n:1},isBonusMode);score+=80;"],
 ['if (lockGrid[r][c]) {lockGrid[r][c]=0;score+=60;',"if (lockGrid[r][c]) {lockGrid[r][c]=0;globalThis.R2Event?.({kind:'obstacle',n:1},isBonusMode);score+=60;"],
 ['jellyGrid[r][c]--;\n      score += 60;',"jellyGrid[r][c]--;globalThis.R2Event?.({kind:'jelly',n:1},isBonusMode);\n      score += 60;"],
 ['const spec = candy.special;\n    board[r][c] = null;',"const spec = candy.special;\n    board[r][c] = null;\n    if(spec===SPECIAL.NONE)globalThis.R2Event?.({kind:'candy',n:1},isBonusMode);"],
 ['board[sp.r][sp.c] = createCandy(sp.color, sp.special, sp.r, sp.c, 0);',"board[sp.r][sp.c] = createCandy(sp.color, sp.special, sp.r, sp.c, 0);globalThis.R2Made?.(sp.special,isBonusMode);"],
 ['comboCount++;\n  recordCombo();',"comboCount++;\n  recordCombo();globalThis.R2Event?.({kind:'chain',n:comboCount},isBonusMode);"],
 ['const comboHandled = await handleSpecialSwapCombo(candyA, candyB, r1, c1, r2, c2);',"const r2Pair=[candyA.special,candyB.special];const comboHandled = await handleSpecialSwapCombo(candyA, candyB, r1, c1, r2, c2);if(comboHandled)globalThis.R2Combo?.(...r2Pair,isBonusMode);"],
 ['movesLeft--;\n  try {\n    updateComboHUD();',"movesLeft--;\n  globalThis.R2Event?.({kind:'directFish',n:1},isBonusMode);\n  try {\n    updateComboHUD();"],
 ['f.progress + 0.026', 'f.progress + Math.min(.05,Math.max(0,dt))*1.56'],
 ];for(const [a,b] of rules){if(source.split(a).length!==2)throw Error('R2 event anchor mismatch: '+a.slice(0,65));source=source.replace(a,b);}return source;}
g.R2Session={create,patch,special};if(typeof module!=='undefined')module.exports=g.R2Session;
})(globalThis);
