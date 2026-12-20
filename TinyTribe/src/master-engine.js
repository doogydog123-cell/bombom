/* YAR09: read-only R13 data access. Raw candidate data is not an execution rule. */
'use strict';(function(g){
const EMPTY=Object.freeze([]);const check=(ok,msg)=>{if(!ok)throw Error(msg)};const freeze=x=>{if(x&&typeof x==='object'&&!Object.isFrozen(x)){for(const v of Object.values(x))freeze(v);Object.freeze(x)}return x};
function create(db,questDB){
 check(db?.meta?.schema===1&&db.meta.source==='R13','마스터 DB 버전 오류'); const t=db.tables;check(Object.keys(t).length===22,'마스터 테이블 누락');for(const [k,n] of Object.entries(db.meta.counts))check(t[k]?.length===n,'마스터 레코드 오류 '+k);freeze(db);
 const unique=(rows,key)=>{const m=new Map();for(const x of rows){check(!m.has(x[key]),'중복 기본키 '+key);m.set(x[key],x)}return m};const group=(rows,key)=>{const m=new Map();for(const x of rows){const k=x[key];if(!m.has(k))m.set(k,[]);m.get(k).push(x)}for(const a of m.values())Object.freeze(a);return m};const list=(m,k)=>m.get(k)||EMPTY;
 const stringRows=unique(t.strings,'r'),tags=group(t.strings,'tag'),quests=unique(t.quest,'r'),qids=group(t.quest,'qid'),rewards=group(t.reward,'r'),buildings=unique(t.building,'kind'),frames=unique(t.frame,'id'),arts=group(t.art,'kind'),items=unique(t.item,'id'),recipes=unique(t.recipe,'r'),recipesByKind=group(t.recipe,'kind'),ingredients=group(t.ingredient,'r'),growth=unique(t.growth,'level'),nature=group(t.nature,'kind'),caves=unique(t.cave,'kind'),caveItems=group(t.cave_item,'r'),sources=unique(t.source,'dataset'),supply=group(t.supply,'item'),workers=unique(t.worker_shift,'kind'),sounds=group(t.sound,'kind'),extras=group(t.extra,'dataset');
 function str(tag,lang='ko'){check(['ko','en','ru'].includes(lang),'지원하지 않는 언어');const r=list(tags,tag)[0];return r?r[lang]||r.en:null}
 function extra(dataset){return list(extras,dataset)}
 const construction=group(extra('construction').map(x=>x.value),'kind'),upgrades=group(extra('upgrade').map(x=>x.value),'kind'),explore=group(extra('explore').map(x=>x.value),'kind');
 const frame=id=>{const f=frames.get(id);return f?freeze({...f,...db.links.frames[String(id)]}):null};
 function building(kind){const b=buildings.get(kind);return b?freeze({...b,name:str(b.tag),art:list(arts,kind).map(a=>frame(a.frame)),construction:list(construction,kind),upgradesRaw:list(upgrades,kind),exploreRaw:list(explore,kind),recipes:list(recipesByKind,kind),natureRaw:list(nature,kind),workerShiftRaw:workers.get(kind)||null,soundCandidates:list(sounds,kind)}):null}
 function recipe(row){const r=recipes.get(row);return r?freeze({...r,ingredients:list(ingredients,row),productName:str(r.tag)}):null}
 function item(id){const x=items.get(id);return x?freeze({...x,name:str(x.tag),media:db.links.items[String(id)]??null}):null}
 function levelForXP(xp){check(Number.isSafeInteger(xp)&&xp>=0,'경험치 범위 오류');let cur=null;for(const row of t.growth){if(row.xp<=xp)cur=row;else break}return cur}
 function cave(kind){const c=caves.get(kind);return c?freeze({...c,itemsRaw:list(caveItems,c.r)}):null}
 // Quest engine uses the earlier R04 rich runtime schema and exact save fingerprint. Validate its correspondence at initialization.
 if(questDB){check(questDB.rows.length===t.quest.length,'퀘스트 런타임 수량 불일치');for(const r of questDB.rows){const q=quests.get(r.row);check(q&&q.qid===r.quest_id&&q.kind===r.kind&&q.parent===r.parent&&q.mode===r.mode&&q.reward_mode===r.reward_mode&&q.target===(r.target?.id??null)&&q.qty===(r.target?.count??null),'퀘스트 런타임 불일치 '+r.row);const a=list(rewards,r.row);check(a.length===r.rewards.length&&a.every((x,i)=>x.item===r.rewards[i].id&&x.qty===r.rewards[i].count&&x.effect===r.rewards[i].effect),'보상 불일치 '+r.row)}}
 return Object.freeze({meta:db.meta,string:str,stringRow:r=>stringRows.get(r)||null,stringsForTag:tag=>list(tags,tag),quest:r=>quests.get(r)||null,questsForID:id=>list(qids,id),rewards:r=>list(rewards,r),building,frame,item,recipe,recipesForBuilding:kind=>list(recipesByKind,kind).map(x=>recipe(x.r)),growth:level=>growth.get(level)||null,levelForXP,cave,source:dataset=>sources.get(dataset)||null,supplyCandidates:id=>list(supply,id),extraRaw:extra});
}
g.TinyMaster={create};if(typeof module!=='undefined')module.exports=g.TinyMaster;else if(g.TINY_MASTER_DB)g.TINY_MASTER=create(g.TINY_MASTER_DB,g.TINY_QUEST_DB);
})(globalThis);
