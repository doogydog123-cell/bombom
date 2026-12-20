// Kingdom Factory 0.10.0 RTS: version-specific, fail-closed engine save adapter.
// The installed game.js is kept unchanged; only the loaded source is adapted.
export const AUTO_SAVE_MS = 600000;
export function adaptEngine(source){
 const replace=(old,next)=>{if(source.split(old).length!==2)throw Error('저장 패치와 게임 엔진 버전이 일치하지 않습니다: '+old.slice(0,70));source=source.replace(old,()=>next)};
 replace('function write54(g,stamp=Date.now()){if(!saveOwner241)', 'function write54(g,stamp=Date.now()){if(globalThis.KF_ACCOUNT_STORE){if(!saveOwner241||conflict61)throw Error("저장 권한 없음");return;}if(!saveOwner241)');
 replace('function save(){if(!saveOwner241||conflict61)return false;try{','function save(){if(!saveOwner241||conflict61)return false;if(globalThis.KF_ACCOUNT_STORE)return true;try{');
 replace('if(now-lastSave>5000){lastSave=now;save()}','if(!globalThis.KF_ACCOUNT_STORE&&now-lastSave>5000){lastSave=now;save()}');
 replace("if(!saveOwner241||conflict61||cloudHold951){last=performance.now();acc=0;return}if(document.hidden){if(!hiddenAt54)","if(globalThis.KF_ACCOUNT_STORE){hiddenAt54=0;last=performance.now();acc=0;if(!document.hidden&&saveOwner241&&!conflict61)update();return}if(!saveOwner241||conflict61||cloudHold951){last=performance.now();acc=0;return}if(document.hidden){if(!hiddenAt54)");
 replace('if(saveOwner241&&!cloudHold951)save();saveLeaving241=true;', 'if(!globalThis.KF_ACCOUNT_STORE&&saveOwner241&&!cloudHold951)save();saveLeaving241=true;');
 replace("$('save').onclick=()=>notify(save()?'저장 완료':'저장 실패');", "$('save').onclick=()=>{if(globalThis.KF_ACCOUNT_STORE)void window.KF_ACCOUNT_MANUAL?.();else notify(save()?'저장 완료':'저장 실패');};");
 replace("$('retrySave210').onclick=()=>{save();};", "$('retrySave210').onclick=()=>{if(globalThis.KF_ACCOUNT_STORE)void window.KF_ACCOUNT_MANUAL?.();else save();};");
 replace("const raw=storageSeen61,backupKey=KF.store+':before-reset';", "const raw=globalThis.KF_ACCOUNT_STORE?JSON.stringify({...game.snapshot(),savedAt54:Date.now(),settledThrough158:Math.max(settledThrough158,Date.now())}):storageSeen61,backupKey=KF.store+':before-reset';");
 replace("Google 계정 저장도 변경됩니다. 등록된 최고 랭킹은 유지됩니다. ","다음 수동·자동·홈 저장 시 Google 계정에 반영됩니다. 등록된 최고 랭킹은 유지됩니다. ");
 replace("if(account&&window.KF_ACCOUNT_FLUSH_RESET){const ok=await window.KF_ACCOUNT_FLUSH_RESET();if(!ok)notify('기기 초기화 완료 · 계정 저장 재시도 필요')}","if(account)notify('초기화 완료 · 다음 저장 시 계정에 반영')");
 replace("notify('백업 복원 완료')", "notify(globalThis.KF_ACCOUNT_STORE?'백업 불러오기 완료 · 다음 저장 시 반영':'백업 복원 완료')");
 replace("${btn('rank1006','랭킹 보기',ico('reward'))}${btn('reset1004','성장 기록 초기화','')}</div></div>", "${btn('rank1006','랭킹 보기',ico('reward'))}${btn('reset1004','성장 기록 초기화','')}</div>${globalThis.KF_ACCOUNT_STORE?`<div class=\"r-pay\">${btn('manualSave1006','💾 수동 저장','')}${btn('homeSave1006','⌂ 저장 후 홈','')}</div><p class=\"r-muted\">10분 자동 저장 · 창 닫기/새로고침 시 저장하지 않음</p>`:''}</div>");
 replace("if(a==='rank1006'){window.KF_RANK_UI?.();return}","if(a==='manualSave1006'){void window.KF_ACCOUNT_MANUAL?.();return}if(a==='homeSave1006'){void window.KF_ACCOUNT_HOME?.();return}if(a==='rank1006'){window.KF_RANK_UI?.();return}");
 replace('}},save,get cloudReady(){',`}},save,accountSnapshot(){if(!saveOwner241||conflict61||saveLeaving241)throw Error('저장 권한 없음');if(localStorage.getItem(KF.store)!==storageSeen61){conflictStop61('기기 저장 변경 감지 · 진행 중지',true);throw Error('저장 충돌')}const stamp=Date.now();return JSON.stringify({...game.snapshot(),savedAt54:stamp,settledThrough158:Math.max(settledThrough158,stamp)});},accountAccept(raw){if(localStorage.getItem(KF.store)!==storageSeen61)throw Error('기기 저장 변경 감지');const d=JSON.parse(raw);localStorage.setItem(KF.store,raw);storageSeen61=raw;settledThrough158=d.settledThrough158;setSaveStatus210('계정 저장 완료');},get cloudReady(){`);
 return source;
}
export async function loadEngine(url){
 const res=await fetch(url,{cache:'no-cache',credentials:'same-origin'});
 if(!res.ok)throw Error('게임 엔진 로딩 실패 '+res.status);
 const source=adaptEngine(await res.text());
 // Classic script: preserves original global lexical bindings used by openfield modules.
 const objectURL=URL.createObjectURL(new Blob([source+'\n//# sourceURL=kingdomfactory/game-save-policy.js\n'],{type:'text/javascript'}));
 try{await new Promise((resolve,reject)=>{const el=document.createElement('script');el.src=objectURL;el.onload=resolve;el.onerror=()=>reject(Error('게임 엔진 실행 실패'));document.body.append(el);});}finally{URL.revokeObjectURL(objectURL);}
 if(typeof window.kingdomFactory?.accountSnapshot!=='function')throw Error('저장 패치 초기화 실패');
}
