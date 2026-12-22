'use strict';
/* ---------- 설정 보내기: 처음 값에서 바꾼 것만 글로 모으고, 그 글로 다시 되살린다 ---------- */
const BASEP=PRESETS.rtype,CODE='[설정코드]';
/* 항목 이름표: 키 → {탭, 이름, 표시, 범위, 고를 수 있는 값} */
const INFO={};for(const t of TABS){for(const [k,n,a,b,,f] of t.items||[])INFO[k]={t:t.name,n,f,a,b};for(const [k,n] of t.checks||[])INFO[k]={t:t.name,n,f:v=>v?'켬':'끔'};for(const [k,n] of t.lists||[])INFO[k]={t:t.name,n,f:patText,fix:patFix};for(const [k,n,o] of t.picks||[])INFO[k]={t:t.name,n,o,f:v=>(o.find(q=>q[0]===v)||[,v])[1]}}
const baseOf=k=>STAGE_KEYS.includes(k)?STAGES[stage].v[k]:BASEP[k],differs=(a,b)=>typeof a==='number'?Math.abs(a-b)>1e-6:a!==b;
/* 조절판: 바꾼 항목에는 처음 값으로 돌리는 단추를 붙인다 */
function markChanged(){for(const i of document.querySelectorAll('#panel [id^=p_]')){const k=i.id.slice(2),b=baseOf(k);if(b===undefined)continue;const row=i.closest('label');let q=row.querySelector('.toBase');const on=differs(P[k],b);
 if(on&&!q){q=document.createElement('button');q.type='button';q.className='toBase';q.onclick=e=>{e.preventDefault();P[k]=baseOf(k);const y=document.getElementById('panel').scrollTop;save();applied(k);if(k==='look')cast();panel();document.getElementById('panel').scrollTop=y};row.append(q)}
 if(q){q.hidden=!on;q.textContent='처음 값 '+INFO[k].f(b)+'로'}}}
const stageDiff=i=>Object.fromEntries(STAGE_KEYS.filter(k=>differs(stageSet[i][k],STAGES[i].v[k])).map(k=>[k,stageSet[i][k]]));
const commonDiff=()=>Object.fromEntries(Object.keys(INFO).filter(k=>!STAGE_KEYS.includes(k)&&differs(P[k],BASEP[k])).map(k=>[k,P[k]]));
/* 지금 플레이하던 곳을 말로 */
function whereNow(){if(!MS.on)return `${STAGES[stage].name} · ${G.mode==='view'?'모션 보기':'전투 시험'}`;if(MS.state!=='play')return `${STAGES[MS.n].name} · 시작 화면`;let at='처음 구간';for(const [n,d] of MS.m.jumps)if(MS.d>=d-2)at=n;return `${STAGES[MS.n].name} · ${at} (${Math.min(100,Math.round(MS.d/MS.m.end*100))}% 지점)`}
function report(){
 stagePull();const out=['슈팅 스튜디오 설정','보던 곳: '+whereNow(),`난이도 ${DIFF[MS.diff].name} · ${KIND[G.who].name} · ${G.vert?'종스크롤':'횡스크롤'}`],st={},cheat=[G.god&&'무적',G.auto&&'자동 조종',G.freeBomb&&'폭탄 무한'].filter(Boolean);
 if(cheat.length)out.push('시험 기능: '+cheat.join(', ')+' 켜 둠');
 const line=(k,v,b)=>`- ${INFO[k].n}: ${INFO[k].f(b)} → ${INFO[k].f(v)}`;
 STAGES.forEach((s,i)=>{const q=stageDiff(i),n=notes[i].trim();if(!Object.keys(q).length&&!n)return;st[i]=q;out.push('',`■ ${s.name}`,...Object.entries(q).map(([k,v])=>line(k,v,s.v[k])));if(n)out.push('메모: '+n)});
 const c=commonDiff();let last='';if(Object.keys(c).length){out.push('','■ 모든 스테이지 공통');for(const [k,v] of Object.entries(c)){if(INFO[k].t!==last)out.push(`(${last=INFO[k].t})`);out.push(line(k,v,BASEP[k]))}}
 if(out.length<=(cheat.length?4:3))out.push('','처음 값에서 바꾼 것이 없습니다.');
 out.push('',CODE+' '+JSON.stringify({v:1,r:9,who:G.who,vert:G.vert,diff:MS.diff,s:st,p:c,n:Object.fromEntries(notes.map((n,i)=>[i,n.trim()]).filter(q=>q[1]))}));return out.join('\n')}
/* 글에서 설정을 꺼내 범위 안의 값만 받아들인다 */
function parseShare(txt){const i=txt.lastIndexOf(CODE+' {"v":');if(i<0)return null;let o;try{o=JSON.parse(txt.slice(i+CODE.length).trim().split('\n')[0])}catch{return null}if(!o||o.v!==1)return null;for(const i in o.s||{})patOld(o.s[i],+i);if(!o.r){const g=o.p?.bossHp??3;if(o.p)delete o.p.bossHp;o.s??={};for(let i=1;i<STAGES.length;i++){const q=o.s[i]??={};q.bHp=clamp(Math.round((q.bHp??1)*STAGES[i].v.bHp*g/3*10)/10,.2,5)};if(o.s[0])for(const k of ['bHp','bPat','mPat'])delete o.s[0][k]}
 const ok=(k,v,b)=>{const q=INFO[k];if(!q||typeof v!==typeof b)return b;if(typeof v==='number')return Number.isFinite(v)?clamp(v,q.a,q.b):b;if(q.fix)return q.fix(v);if(q.o)return q.o.some(z=>z[0]===v)?v:b;return v};
 return {who:PLAYERS.includes(o.who)?o.who:G.who,vert:!!o.vert,diff:DIFF[o.diff]?o.diff:1,p:Object.fromEntries(Object.keys(BASEP).filter(k=>!STAGE_KEYS.includes(k)).map(k=>[k,o.p&&k in o.p?ok(k,o.p[k],BASEP[k]):BASEP[k]])),
  s:STAGES.map((s,i)=>Object.fromEntries(STAGE_KEYS.map(k=>[k,o.s?.[i]&&k in o.s[i]?ok(k,o.s[i][k],s.v[k]):s.v[k]]))),n:STAGES.map((_,i)=>typeof o.n?.[i]==='string'?o.n[i].slice(0,2000):'')}}
let undoSet=null;
const snap=()=>(stagePull(),{who:G.who,vert:G.vert,diff:MS.diff,p:Object.fromEntries(Object.entries(P).filter(([k])=>!STAGE_KEYS.includes(k))),s:stageSet.map(q=>({...q})),n:[...notes]});
function useSet(o){Object.assign(P,o.p);o.s.forEach((q,i)=>Object.assign(stageSet[i],q));stagePush();o.n.forEach((q,i)=>notes[i]=q);G.vert=o.vert;MS.diff=o.diff;if(G.who!==o.who){G.who=o.who;if(player)player.id=o.who}bullets=[];ST.bombs=Math.min(ST.bombs,P.bombMax);ST.hp=Math.min(ST.hp,P.hpMax);save();markPreset();panel();sync();fillShare()}
const sh=id=>document.getElementById(id);
function fillShare(){sh('shNoteName').textContent=STAGES[stage].name+' 메모 (느낀 점이나 바라는 것)';sh('shNote').value=notes[stage];sh('shText').textContent=report();sh('shUndo').hidden=!undoSet}
const stamp=()=>{const d=new Date(),z=n=>String(n).padStart(2,'0');return `${stage+1}스테이지_${z(d.getMonth()+1)}${z(d.getDate())}_${z(d.getHours())}${z(d.getMinutes())}${z(d.getSeconds())}`};
function download(blob,name){const u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),4000);toast('다운로드 폴더에 저장했습니다')}
sh('copy').onclick=()=>{if(MS.on)msPause(true);keys.clear();fillShare();sh('share').append(sh('toast'));sh('share').showModal();sh('shCopy').focus()};
sh('shNote').oninput=e=>{notes[stage]=e.target.value;save();sh('shText').textContent=report()};
sh('shCopy').onclick=async()=>{const s=report();let ok=false;try{await navigator.clipboard.writeText(s);ok=true}catch{const a=document.createElement('textarea');a.value=s;sh('share').append(a);a.select();ok=document.execCommand('copy');a.remove()}sh('shCopy').textContent=ok?'복사했습니다':'복사 실패: 위 글을 직접 복사하세요';setTimeout(()=>sh('shCopy').textContent='글로 복사',1800)};
sh('shFile').onclick=()=>download(new Blob(['\ufeff'+report().replace(/\n/g,'\r\n')],{type:'text/plain'}),`슈팅설정_${stamp()}.txt`);
sh('shShot').onclick=()=>{render();cv.toBlob(b=>b?download(b,`슈팅화면_${stamp()}.png`):toast('사진을 저장하지 못했습니다'))};
sh('shClose').onclick=()=>sh('share').close();
const loadText=t=>{const o=parseShare(t);if(!o){sh('shText').textContent='설정을 찾지 못했습니다. 맨 아래 "'+CODE+'"로 시작하는 줄까지 모두 붙여 넣었는지 확인하세요.';return}undoSet=snap();useSet(o);sh('shIn').value='';toast('설정을 불러왔습니다')};
sh('shLoad').onclick=()=>loadText(sh('shIn').value);
sh('shPick').onclick=()=>sh('shPickIn').click();
sh('shPickIn').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(f)loadText(await f.text())};
sh('shUndo').onclick=()=>{const o=undoSet;undoSet=null;useSet(o);toast('불러오기 전으로 되돌렸습니다')};
/* 창이 열린 동안에는 알림도 창 안에 있어야 보인다 */
sh('share').addEventListener('close',()=>{document.body.append(sh('toast'));cv.focus({preventScroll:true})});
