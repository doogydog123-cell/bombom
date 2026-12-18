const sdk='https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js';
const el=(tag,text,style)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(style)n.style.cssText=style;return n};
export async function renderRanking(root,db,auth){
 const uid=auth.currentUser?.uid;if(!uid)throw Error('로그인이 필요합니다.');
 root.replaceChildren(el('h2','왕국 정복 랭킹','margin:0 0 8px;color:#f2ce8b;font-size:22px'),el('p','최고 정복 웨이브 기준 · 동률 공동 순위 · 베타 기록','font-size:12px;opacity:.8'),el('p','불러오는 중…'));
 const f=await import(sdk), col=f.collection(db,'kingdomFactoryRankings');
 const [top,mine]=await Promise.all([f.getDocsFromServer(f.query(col,f.orderBy('bestWave','desc'),f.limit(50))),f.getDocFromServer(f.doc(col,uid))]);
 if(auth.currentUser?.uid!==uid){root.replaceChildren(el('p','계정이 변경되었습니다.'));return;}
 root.lastChild.remove();const my=mine.data();root.append(el('p',my?'내 최고 기록 · W'+my.bestWave.toLocaleString('ko-KR')+' 정복':'내 기록 · 첫 웨이브 정복 후 계정 저장 시 등록','padding:10px;background:#302d24;border:1px solid #807047;border-radius:8px;color:#f2ce8b;font-size:14px'));
 if(top.empty){root.append(el('p','아직 등록된 기록이 없습니다.'));return;}
 const list=el('div',undefined,'display:grid;gap:5px');let prev=-1,rank=0;
 top.docs.forEach((doc,i)=>{const d=doc.data();if(!Number.isSafeInteger(d.bestWave)||d.bestWave<1||typeof d.nickname!=='string')return;if(d.bestWave!==prev){rank=i+1;prev=d.bestWave;}const row=el('div',undefined,`display:grid;grid-template-columns:42px minmax(0,1fr) auto;align-items:center;gap:8px;padding:10px 8px;border-radius:8px;border:1px solid ${doc.id===uid?'#b99b58':'#53606a'};background:${doc.id===uid?'#343327':'#24313b'}`);row.append(el('b',(rank<=3?['🥇','🥈','🥉'][rank-1]:rank+'위'),'color:#f2ce8b;text-align:center'),el('span',d.nickname+(doc.id===uid?' (나)':''),'overflow-wrap:anywhere'),el('b','W'+d.bestWave.toLocaleString('ko-KR'),'color:#f6d98f;white-space:nowrap'));list.append(row)});root.append(list,el('p','상위 50명 표시 · 게임 기록은 클라이언트 제출 방식이며 서버에서 전투를 검증하지 않습니다.','font-size:11px;opacity:.7;line-height:1.5'));
}
