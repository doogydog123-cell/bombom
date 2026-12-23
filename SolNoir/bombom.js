'use strict';
/* ---------- 봄봄게임즈 연결 ----------
   봄봄게임즈 사이트의 SolNoir 폴더에서 열렸을 때만 켜진다. 파일을 직접 열거나 다른 곳에 올리면 그냥 게임만 뜬다.
   로그인하면 최고 기록과 꽃잎을 계정에 저장하고 점수를 랭킹에 올린다. 게스트는 이 브라우저에만 저장한다.
   화면 방향, 소리, 키 설정은 기기마다 다르므로 계정에 넣지 않는다 */
const SITEID='SolNoir',SITE={api:null,over:false};
/* 랭킹에 함께 적는 값: 난이도(0~3)*100 + 도달한 스테이지(1~7)*10 + 그 스테이지를 깼으면 1 */
const siteExtra=clear=>MS.diff*100+(MS.n+1)*10+(clear?1:0);
function siteScore(clear){const v=Math.round(ST.score);if(!SITE.api||unfair()||!(v>0))return false;return SITE.api.season(SITEID,v,siteExtra(clear),v)}
async function siteSend(){const a=SITE.api;if(!a||a.guest)return;const ok=await a.sync();if(!ok)toast('기록을 아직 못 보냈습니다. 다음 판이 끝나면 다시 보냅니다')}
async function siteJoin(){
 let m;try{m=await import('../checkpoint.js?v=solnoir2')}catch(e){const r=await fetch('../checkpoint.js',{method:'HEAD',cache:'no-store'}).catch(()=>null);if(r?.status===404)return;throw Error('인터넷 연결을 확인해 주세요.')}
 const api=await m.session({valid:v=>v.v===1&&!!v.best&&typeof v.best==='object',summary:v=>'최고 점수 '+Math.max(0,...Object.values(v.best)).toLocaleString()+'점',active:()=>MS.state==='play',hold:v=>msPause(v)});
 const D=JSON.parse(api.initial||'null')||{v:1,best:{},hid:null};let any=!!api.initial;
 KEEPER.get=k=>k===HKEY?D.hid&&JSON.stringify(D.hid):D.best[k]??null;
 KEEPER.set=(k,v)=>{if(k===HKEY){const {pet,s5,h2}=JSON.parse(v);if(!any&&!s5&&!h2&&!pet.some(Boolean))return;D.hid={pet,s5,h2}}else D.best[k]=+v;any=true;api.save()};
 const h=D.hid;HID.pet=[0,1,2,3,4].map(i=>!!h?.pet?.[i]);HID.s5=!!h?.s5;HID.h2=!!h?.h2;HID.fresh=0;
 SITE.api=api;api.start(()=>any?JSON.stringify(D):null);
 // 스테이지를 깰 때마다, 그리고 게임 오버 때 점수를 올린다. 서버에는 가장 높은 것만 남는다
 const R=msRecord;msRecord=function(){R();siteScore(true);void siteSend()};
 const X=msDeath;msDeath=function(over){X(over);if(over){SITE.over=true;siteScore(false)}};
 const Z=resetRun;resetRun=function(){if(SITE.over){SITE.over=false;siteScore(false);void siteSend()}Z()}}
function siteStart(go){
 const dir=location.pathname.split('/').filter(x=>x&&!x.endsWith('.html')).pop();if(!/^https?:$/.test(location.protocol)||dir!==SITEID)return go();
 siteJoin().then(go).catch(e=>{console.warn('봄봄게임즈 연결',e);const b=$('loading'),r=el('button',{textContent:'다시 시도'}),a=el('a',{textContent:'봄봄게임즈로',href:'../index.html'+location.search});b.className='err';b.textContent='게임을 시작하지 못했습니다.\n'+(e?.message||e);r.onclick=()=>location.reload();b.append(r,a)})}
