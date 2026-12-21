/* YAR57: manual collection prompts and resource-specific routes. */
'use strict';(()=>{
const $=id=>document.getElementById(id),g=TINY_QUEST_LAB,e=g.engine,lab=TINY_LANDSCAPE_LAB;if(!e.provision||!$('supplyPanel'))return;
let cached=g.state(),clock=0;
const fmt=sec=>{sec=TinyLiveClock.displaySeconds(sec);return `${Math.floor(sec/60)}분 ${String(sec%60).padStart(2,'0')}초`};
const resource=document.querySelector('.resource'),hud=[...resource.querySelectorAll('span')],rows=new Map();
for(const f of e.provision.facilities){const el=document.createElement('div');el.className='production-row';const img=document.createElement('img');img.src=TINY_MASTER.item(f.item).media;img.alt='';const span=document.createElement('span');const btn=document.createElement('button');btn.textContent='수령';btn.onclick=()=>commit({type:'supplyClaim',id:f.id});const fast=document.createElement('button');fast.type='button';fast.onclick=()=>{const r=g.state().provisions[f.id];if(r&&confirm('보석 '+TinyWork.speedPrice(r)+'개로 보급을 즉시 준비할까요?'))commit({type:'supplyFinish',id:f.id})};el.append(img,span,btn,fast);$('supplyList').append(el);rows.set(f.id,{el,span,btn,fast});}
const setText=(el,text)=>{if(el.textContent!==text)el.textContent=text;};
function refresh(){const s=cached=g.state(),v=e.provision.summary(s),ok=g.storageOK;
 setText($('supplyBalance'),ok?`음식 ${v.food} · 물 ${v.water} · 새 주민 작업 ${v.budget}회분`:'저장 상태를 확인하세요.');
 setText($('supplyAdvice'),!ok?'저장 복구 후 보급할 수 있습니다.':!v.active?'첫 대화 이후 보급이 시작됩니다.':v.ready.length?'수령 가능! 지금 받아 두면 다음 보급 생산이 시작됩니다.':v.budget===0?'음식 또는 물이 부족합니다. 보급 시간과 아래 공급처를 확인하세요.':v.budget<=3?'작업 가능 횟수가 3회 이하입니다. 미리 보급하세요.':'보급 수령 후 다음 생산 시작 · 음식 '+fmt(e.provision.supplySeconds(s,e.provision.facilities.find(f=>f.item===6001)))+' / 물 '+fmt(5400));
 for(const [i,id] of [6001,6002].entries()){const ready=ok&&v.ready.includes(id),low=ok&&v.active&&v.budget<=3&&(id===6001?v.food:v.water)<=3;hud[i].classList.toggle('supply-ready',ready);hud[i].classList.toggle('supply-low',low&&!ready);}
 resource.title=!ok?'저장 상태 확인':v.ready.length?'보급 수령 가능 · 눌러서 보급창 열기':`음식·물 보급 보기 · 새 작업 ${v.budget}회분`;
 resource.setAttribute('aria-label',resource.title);
 for(const f of e.provision.facilities){const r=s.provisions[f.id],{span,btn,el,fast}=rows.get(f.id);fast.hidden=!r||!v.active;fast.disabled=!ok||!r||e.balance(s,6005)<(r?TinyWork.speedPrice(r):0);setText(fast,r?('💎 '+TinyWork.speedPrice(r)+' 즉시 완료'):'완료');setText(span,`${f.name} · ${e.provision.supplyQty(s,f)}개\n${!ok?'저장 확인 필요':!v.active?'첫 대화 이후 공급 시작':r?fmt(r)+' 남음':'수령 가능'}`);btn.disabled=!ok||!v.active||r!==0;el.classList.toggle('supply-row-ready',!btn.disabled);}
 $('supplyFood').disabled=!ok||v.budget===0||!e.candidates(s).some(o=>o.kind===3132);
 $('supplyFood').title=v.budget===0?'베리나무도 주민 배정 시 음식과 물 1개씩 필요':'베리나무 위치 찾기';
 $('supplyWater').disabled=!ok||e.status(s,8019)<1;
 for(const [id,item] of [['supplyShopFood',6001],['supplyShopWater',6002]]){const offer=e.shop.find(p=>p.goods[0]===item);$(id).disabled=!ok||!offer||e.balance(s,offer.price[0])<offer.price[1];}
 const ration=$('emergencyRation'),fail=e.provision.rationRequirements(s);if((g.slot?.reserved?.()[6004]||0)+e.provision.ration.coins>e.balance(s,6004)&&!fail.includes('코인 100개 필요'))fail.push('사용 가능한 코인 부족');ration.disabled=!ok||!!fail.length;ration.title=fail.join(' · ')||'음식 10개 · 코인 100개';setText($('rationHint'),fail.length?fail.join(' · '):'긴급 식량 이용 가능 · 음식 +10 / 코인 −100');
 const farm=s.buildings.list.find(b=>b.kind===3097&&!b.remaining);$('supplyFarm').disabled=!ok||!farm;
 const job=farm&&s.production.jobs[farm.id];$('supplyFarm').title=!farm?'양식장 완공 후 이용':job?(job.remaining?'생산 중 · '+fmt(job.remaining):'생산품 수령 가능'):'물고기 20개로 음식 6개 생산';
}
function commit(event){try{g.commitBuild(event);if(event.type==='supplyClaim')setText($('supplyNotice'),'보급 수령 완료');return true}catch(err){setText($('supplyNotice'),err.message);return false}}
function open(){refresh();lab.open('supplyPanel')}
resource.addEventListener('click',open);resource.addEventListener('keydown',ev=>{if(ev.key==='Enter'||ev.key===' '){ev.preventDefault();open()}});
$('supplyFood').onclick=()=>{lab.close();TINY_RESIDENT_LAB.findTarget({kind:'RemoveObjectsQuest',target:{id:3132}})};
$('supplyWater').onclick=()=>TINY_PRODUCTION_UI.water();$('supplyShopFood').onclick=()=>TINY_PRODUCTION_UI.openFor('shop',6001);$('supplyShopWater').onclick=()=>TINY_PRODUCTION_UI.openFor('shop',6002);
$('emergencyRation').onclick=()=>{if(confirm('코인 100개로 긴급 식량 10개를 받을까요?')){if(commit({type:'emergencyRation'}))lab.toast('긴급 식량 +10 · 코인 −100')}};
$('supplyFarm').onclick=()=>TINY_PRODUCTION_UI.openFor('produce',3097);
// Live document elapsed time only. 15-second saved increments; no offline catch-up.
function advance(dt){if(!e.provision.active(cached)||!Object.values(cached.provisions).some(v=>v>0)){clock=0;return}clock+=dt;while(g.storageOK){const remaining=Math.max(...Object.values(cached.provisions));if(!remaining){clock=0;break}const seconds=Math.min(15,remaining);if(clock<seconds*1000)break;clock-=seconds*1000;if(!commit({type:'supplyAdvance',seconds})){clock=0;break}}}
const live=TinyLiveClock.attach(()=>g.storageOK,advance,()=>{clock=0});function tick(){live.poll();requestAnimationFrame(tick)}requestAnimationFrame(tick);window.TINY_PROVISION_UI={open,refresh};refresh();
})();
