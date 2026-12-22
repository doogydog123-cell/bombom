'use strict';
// YAR50: safe portable persistence, transactional chapter departure, diagnostic timing (not a score).
(()=>{const E=HB.Episode47,S=HB.Save50={},P=HB.Progress50={};
HB.PREV_STORY_SAVE50=HB.STORY_SAVE_KEY;HB.PREV_SYSTEM_SAVE50=HB.SAVE_KEY;
HB.PREV_STORY_SAVE51='homebound-story-v50';HB.PREV_SYSTEM_SAVE51='homebound-system-v50';
HB.PREV_STORY_SAVE52='homebound-story-v51';HB.PREV_SYSTEM_SAVE52='homebound-system-v51';
HB.PREV_STORY_SAVE53='homebound-story-v52';HB.PREV_SYSTEM_SAVE53='homebound-system-v52';
HB.PREV_STORY_SAVE54='homebound-story-v53';HB.PREV_SYSTEM_SAVE54='homebound-system-v53';
HB.PREV_STORY_SAVE55='homebound-story-v54';HB.PREV_SYSTEM_SAVE55='homebound-system-v54';
HB.PREV_STORY_SAVE56='homebound-story-v55';HB.PREV_SYSTEM_SAVE56='homebound-system-v55';
HB.PREV_STORY_SAVE57='homebound-story-v56';HB.PREV_SYSTEM_SAVE57='homebound-system-v56';
HB.PREV_STORY_SAVE58='homebound-story-v57';HB.PREV_SYSTEM_SAVE58='homebound-system-v57';
HB.PREV_STORY_SAVE59='homebound-story-v58';HB.PREV_SYSTEM_SAVE59='homebound-system-v58';
HB.PREV_STORY_SAVE60='homebound-story-v59';HB.PREV_SYSTEM_SAVE60='homebound-system-v59';
HB.PREV_STORY_SAVE61='homebound-story-v60';HB.PREV_SYSTEM_SAVE61='homebound-system-v60';
HB.PREV_STORY_SAVE62='homebound-story-v61';HB.PREV_SYSTEM_SAVE62='homebound-system-v61';
HB.PREV_STORY_SAVE63='homebound-story-v62';HB.PREV_SYSTEM_SAVE63='homebound-system-v62';
HB.PREV_STORY_SAVE64='homebound-story-v63';HB.PREV_SYSTEM_SAVE64='homebound-system-v63';
HB.PREV_STORY_SAVE65='homebound-story-v64';HB.PREV_SYSTEM_SAVE65='homebound-system-v64';
HB.PREV_STORY_SAVE66='homebound-story-v65';HB.PREV_SYSTEM_SAVE66='homebound-system-v65';
HB.PREV_STORY_SAVE67='homebound-story-v66';HB.PREV_SYSTEM_SAVE67='homebound-system-v66';
HB.PREV_STORY_SAVE68='homebound-story-v67';HB.PREV_SYSTEM_SAVE68='homebound-system-v67';
HB.STORY_SAVE_KEY='homebound-story-v68';HB.SAVE_KEY='homebound-system-v68';
const restore=HB.restoreData;
HB.restoreData=d=>restore(['0.0.49-beta1','0.0.50-beta1','0.0.51-beta1','0.0.52-beta1','0.0.53-beta1','0.0.54-beta1','0.0.55-beta1','0.0.56-beta1','0.0.57-beta1','0.0.58-beta1','0.0.59-beta1','0.0.60-beta1','0.0.61-beta1','0.0.62-beta1','0.0.63-beta1','0.0.64-beta1','0.0.65-beta1','0.0.66-beta1','0.0.67-beta1'].includes(d?.version)?{...d,version:HB.VERSION}:d);
S.key=w=>w.storyMode?HB.STORY_SAVE_KEY:HB.SAVE_KEY;
S.keys=story=>story?[HB.STORY_SAVE_KEY,HB.PREV_STORY_SAVE68,HB.PREV_STORY_SAVE67,HB.PREV_STORY_SAVE66,HB.PREV_STORY_SAVE65,HB.PREV_STORY_SAVE64,HB.PREV_STORY_SAVE63,HB.PREV_STORY_SAVE62,HB.PREV_STORY_SAVE61,HB.PREV_STORY_SAVE60,HB.PREV_STORY_SAVE59,HB.PREV_STORY_SAVE58,HB.PREV_STORY_SAVE57,HB.PREV_STORY_SAVE56,HB.PREV_STORY_SAVE55,HB.PREV_STORY_SAVE54,HB.PREV_STORY_SAVE53,HB.PREV_STORY_SAVE52,HB.PREV_STORY_SAVE51,HB.PREV_STORY_SAVE50,HB.PREV_STORY_SAVE49,HB.PREV_STORY_SAVE48,HB.PREV_STORY_SAVE47,HB.PREV_STORY_SAVE46]:[HB.SAVE_KEY,HB.PREV_SYSTEM_SAVE68,HB.PREV_SYSTEM_SAVE67,HB.PREV_SYSTEM_SAVE66,HB.PREV_SYSTEM_SAVE65,HB.PREV_SYSTEM_SAVE64,HB.PREV_SYSTEM_SAVE63,HB.PREV_SYSTEM_SAVE62,HB.PREV_SYSTEM_SAVE61,HB.PREV_SYSTEM_SAVE60,HB.PREV_SYSTEM_SAVE59,HB.PREV_SYSTEM_SAVE58,HB.PREV_SYSTEM_SAVE57,HB.PREV_SYSTEM_SAVE56,HB.PREV_SYSTEM_SAVE55,HB.PREV_SYSTEM_SAVE54,HB.PREV_SYSTEM_SAVE53,HB.PREV_SYSTEM_SAVE52,HB.PREV_SYSTEM_SAVE51,HB.PREV_SYSTEM_SAVE50,HB.PREV_SYSTEM_SAVE49,HB.PREV_SYSTEM_SAVE48,HB.PREV_SYSTEM_SAVE47,HB.PREV_SYSTEM_SAVE46,'homebound-system-v3'];
S.encode=w=>JSON.stringify(HB.saveData(w));
// Reject structurally corrupt saves before restore can create an unusable world.
S.validate51=(d,story)=>{
 const fail=()=>{throw Error('저장 상태 필수 데이터 손상');};
 if(!d||d.schema!==1||!Number.isSafeInteger(d.tick)||d.tick<0||!Number.isSafeInteger(d.kills)||d.kills<0||!['easy','normal','hard'].includes(d.difficulty)||!Array.isArray(d.players)||!!d.story36!==!!story)fail();
 for(const p of d.players){if(!p||!Number.isFinite(p.x)||!Number.isFinite(p.y)||!Number.isFinite(p.aim)||!HB.WEAPONS[p.slot]||!p.ammo||!Array.isArray(p.unlocked))fail();for(const a of Object.values(p.ammo)){if(!a||!Number.isInteger(a.mag)||a.mag<0||!Number.isInteger(a.reserve)||a.reserve< -1)fail();}}
 if(story){const st=d.story36.story,m=d.story36.returnMap?.map;if(!st||!m||typeof st.scene!=='string'||m.storyKey!==st.scene||!st.flags||typeof st.flags!=='object')fail();
 if(st.choice&&!([HB.CH1,HB.CH2,HB.CH3,HB.CH4,HB.CH5].some(ch=>Object.hasOwn(ch?.choices||{},st.choice))))fail();
 const e=st.episode47,ids=E.defs.map(q=>q.id);if(e&&d.chapter===1){for(const a of [e.completed,e.departed,e.healed])if(!Array.isArray(a)||a.some(v=>!ids.includes(v))||new Set(a).size!==a.length)fail();if(e.pending!=null&&!ids.includes(e.pending))fail();if(e.scene!=null&&(!e.pending||!['arrival','talk','depart'].includes(e.scene)))fail();if(!e.seen||typeof e.seen!=='object')fail();}
 }
};
// Timing counters are diagnostics: repair only these optional values, never gameplay state.
P.normalize51=p=>{if(!p||typeof p!=='object'||Array.isArray(p))return null;for(const k of ['active','rest','dialogue','retries'])if(!Number.isFinite(p[k])||p[k]<0)p[k]=0;if(!p.episodes||typeof p.episodes!=='object'||Array.isArray(p.episodes))p.episodes={};for(const [id,q] of Object.entries(p.episodes)){if(!E.defs.some(e=>e.id===id)&&id!=='complete'||!q||typeof q!=='object'||Array.isArray(q)){delete p.episodes[id];continue;}for(const k of ['active','rest','dialogue'])if(!Number.isFinite(q[k])||q[k]<0)q[k]=0;}return p;};
S.decode=(raw,story)=>{if(typeof raw!=='string'||raw.length>32*1024*1024)throw Error('저장 파일 형식 또는 크기 오류');const d=JSON.parse(raw);S.validate51(d,story);const w=E.enable(HB.restoreData(d));if(!HB.safe(w)||!!w.storyMode!==!!story)throw Error('저장 모드 또는 안전 상태 불일치');return w;};
// Storage writes are atomic per key. Never replace a good backup with a broken primary.
S.write=(store,key,raw,story)=>{S.decode(raw,story);const old=store.getItem(key);if(old===raw)return raw;if(old){let valid=false;try{S.decode(old,story);valid=true;}catch(e){}if(valid)store.setItem(key+'.backup',old);}store.setItem(key,raw);return raw;};
S.load=(store,story)=>{const failures=[];for(const key of S.keys(story).filter(Boolean))for(const suffix of ['', '.backup']){const name=key+suffix;let raw;try{raw=store.getItem(name);if(!raw)continue;return {world:S.decode(raw,story),raw,key:name,recovered:failures.length>0||!!suffix,failures};}catch(e){failures.push(name+': '+e.message);}}throw Error(failures.length?'정상 저장을 찾지 못했습니다. 원본은 유지됩니다. '+failures.join(' / '):'저장 데이터 없음');};
S.dirty=(w,raw)=>{if(!w?.exploration)return false;if(!raw||!HB.safe(w))return true;try{return S.encode(w)!==raw;}catch(e){return true;}};
// Construct the next world from the safe snapshot, not the live object. CH2 mutates its input.
// Non-final departures persist the still-safe departure snapshot; no combat-position persistent save.
S.depart=(w,commit)=>{const d=E.def(w);if(!d||!HB.safe(w)||E.state(w).scene)throw Error('출발 조건 불충족');const raw=S.encode(w),candidate=S.decode(raw,true);candidate.quality=w.quality;if(!E.depart(candidate))throw Error('출발 경로가 잠겨 있습니다.');let next=candidate,saveRaw=raw;if(d.index===7){next=HB.nextChapter(candidate);if(!next||!HB.safe(next))throw Error('다음 챕터 시작 쉼터를 열지 못했습니다.');saveRaw=S.encode(next);}commit(saveRaw,S.key(next),true);return {world:next,raw:saveRaw,chapterChanged:d.index===7};};
// Counters are diagnostic only; they never unlock content or alter difficulty.
P.state=w=>{const s=w.story;if(!s)return null;return (s.progress50=P.normalize51(s.progress50))??(s.progress50={schema:1,active:0,rest:0,dialogue:0,retries:0,episodes:{},startedFrom:w.story.scene});};
P.episode=w=>E.def(w)?.id||E.defs.find(d=>!E.state(w).departed.includes(d.id))?.id||'complete';
P.record=(w,seconds,mode)=>{if(!E.active(w)||!Number.isFinite(seconds)||seconds<=0||!['active','rest','dialogue'].includes(mode))return;const p=P.state(w),id=P.episode(w),q=p.episodes[id]??={active:0,rest:0,dialogue:0};p[mode]+=seconds;q[mode]+=seconds;};
P.retry=(previous,next)=>{if(!E.active(previous)||!E.active(next))return;const p=JSON.parse(JSON.stringify(P.state(previous)));p.retries++;next.story.progress50=p;};
P.report=w=>{const p=P.state(w);return {version:HB.VERSION,seed:w.district.seed,chapter:w.chapter,difficulty:w.difficulty,scene:w.story?.scene,episode:E.active(w)?P.episode(w):null,completed:w.story?.episode47?.completed||[],departed:w.story?.episode47?.departed||[],timing:p?JSON.parse(JSON.stringify(p)):null,timingBasis:'foreground simulation seconds + visible dialogue frame seconds; pause/home/hidden excluded; not wall-clock or score',player:w.players.map(q=>({hp:q.hp,stamina:q.stamina,slot:q.slot,ammo:q.ammo})),gold:w.gold,kills:w.kills,view:HB.Quarter46?.view};};
const step=HB.StoryWorld.prototype.step;
HB.StoryWorld.prototype.step=function(actions,dt=HB.STEP){const tick=this.tick,rest=!!this.rest,active=E.active(this)&&this.phase!=='lost'&&!this.story.choice;const out=step.call(this,actions,dt);if(active&&this.tick!==tick)P.record(this,dt,rest?'rest':'active');return out;};
})();
