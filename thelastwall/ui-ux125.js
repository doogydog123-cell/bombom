// v0.92.0: illustrated UX, existing game actions and account schema retained.
(function installLastwallUX(){
  'use strict';
  const root=$('featureBody'), viewEl=$('featureView'), home=$('homeView');
  if(!root||!viewEl||!home||!account||typeof statsPreview51!=='function'||typeof portrait93!=='function')throw Error('UX dependencies missing');
  const slots=[1,2,3,4,5,6], positions=new Map();
  let active='', slot=0, selected=0, mode='balance', heroID=0, filter='all';
  const el=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e};
  const button=(txt,fn,disabled=false,cls='')=>{const b=el('button',cls,txt);b.type='button';b.disabled=disabled;b.onclick=fn;return b};
  const img=(path,cls,alt='')=>{const i=el('img',cls);i.src=path;i.alt=alt;i.decoding='async';return i};
  const style=el('style');style.id='lastwallUx125Style';style.textContent=`
#featureView.ux125{display:flex!important;flex-direction:column;overflow:hidden!important;min-height:0;padding:6px!important;gap:4px}
#featureView.ux125[hidden]{display:none!important}
#featureView.ux125>.row:first-child{position:static!important;flex:0 0 auto;padding:3px 0!important}
#featureView.ux125 #featureBody{display:flex!important;flex-direction:column;flex:1 1 0;min-height:0!important;overflow:hidden!important;gap:4px;padding:0!important;margin:0!important}
#featureView.ux125 #featureBody>.menuBanner095{display:none!important}
.ux125 .ux125tabs,.ux125 .ux125actions{display:grid;grid-auto-columns:minmax(0,1fr);grid-auto-flow:column;gap:4px;flex:none}
#featureView.ux125 .ux125tabs button,#featureView.ux125 .ux125actions button{min-height:34px;padding:4px 2px;font-size:11px;line-height:1.2;white-space:normal;min-width:0}
.ux125 .ux125tabs button.on,.ux125 button.on{border-color:#f2c781!important;box-shadow:inset 0 0 0 1px #f2c781;background:#57472e;color:#ffe9ba}
.ux125 .ux125fixed{flex:0 0 auto;display:grid;gap:4px;min-width:0}
.ux125 .ux125gearhead{display:grid;grid-template-columns:minmax(0,0.85fr) minmax(0,1.15fr);gap:6px;min-width:0}
.ux125 .ux125art{position:relative;min-height:100px;overflow:hidden;border:1px solid #8b7756;border-radius:8px;background:linear-gradient(0deg,#14232df5,#14232d12),url('assets/workshop.webp') center 40%/cover;display:flex;flex-direction:column;justify-content:flex-end;padding:6px;gap:3px}
.ux125 .ux125art strong,.ux125 .ux125art small{position:relative;text-shadow:0 1px 4px #000;color:#f9e1b7}
.ux125 .ux125slots{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:4px}
#featureView.ux125 .ux125slot{display:grid;grid-template-columns:32px minmax(0,1fr);grid-template-rows:auto auto;align-items:center;gap:0 4px;text-align:left;padding:3px;min-height:40px;position:relative;font-size:10px;line-height:1.15;min-width:0;background:#20313a;border-color:var(--grade,#718184)}
.ux125slot .art96{grid-row:1/3;width:30px;height:30px;margin:0!important;float:none!important}
.ux125slot small{font-size:10px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ux125 .ux125dot{position:absolute;top:3px;right:3px;width:8px;height:8px;border-radius:100%;background:#f66c5f;border:1px solid #ffc5b3}
.ux125 .ux125detail{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:3px 5px;align-items:center;padding:5px 7px;border:1px solid #53646a;border-radius:7px;background:#1c3038;min-height:42px}
.ux125detail strong{font-size:12px;color:#f4d49b;overflow-wrap:anywhere}
.ux125detail small{grid-column:1/-1;font-size:10px;line-height:1.3;overflow-wrap:anywhere}
#featureView.ux125 .ux125detail button{min-height:32px;padding:4px 7px;font-size:11px}
.ux125 .ux125filters{display:flex;gap:4px;align-items:center;min-width:0;flex:none}
.ux125filters strong{flex:1;font-size:11px;white-space:nowrap}
.ux125filters select{max-width:45%;min-height:32px;font-size:11px;padding:3px}
.ux125 .ux125scroll{flex:1 1 0;min-height:0;overflow-y:auto;overflow-x:hidden;overscroll-behavior:contain;touch-action:pan-y;scrollbar-gutter:stable;padding:3px 3px 5px 0}
.ux125 .ux125grid{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:5px;align-content:start}
#featureView.ux125 .ux125item{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:flex-start;gap:2px;padding:4px 2px;min-width:0;min-height:72px;text-align:center;background:#26343c;border:1px solid var(--grade,#758991);border-top-width:3px;border-radius:7px;font-size:10px;line-height:1.15}
.ux125item .art96{width:36px;height:36px;margin:0!important;float:none!important}
.ux125item strong,.ux125item small{display:block;width:100%;font-size:10px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ux125item .ux125portrait,.ux125item .portrait93{width:100%;height:clamp(42px,9dvh,78px);object-fit:cover;border-radius:4px;margin:0!important}
.ux125item.locked{filter:saturate(.5);opacity:.7}
.ux125 .ux125herohead{display:grid;grid-template-columns:minmax(0,.85fr) minmax(0,1.15fr);gap:7px;padding:5px;border-radius:8px;border:1px solid #8a7756;background:linear-gradient(90deg,#1a2a34a0,#13212dea),url('assets/menus095/command.webp') center/cover}
.ux125herohead>.portrait93,.ux125herohead>.ux125portrait{width:100%;height:clamp(90px,19dvh,158px);object-fit:contain;border-radius:6px;margin:0!important;background:#16222d77}
.ux125herohead .ux125heroinfo{display:flex;flex-direction:column;justify-content:center;gap:4px;min-width:0}
.ux125heroinfo strong{font-size:15px;color:#ffe0a6}
.ux125heroinfo small{font-size:11px;line-height:1.3}
#featureView.ux125 .ux125heroinfo button{min-height:31px;font-size:11px;padding:3px}
.ux125 .ux125banner{min-height:50px;border-radius:8px;border:1px solid #88774d;background:linear-gradient(90deg,#18232dec,#18232d40),url('assets/menus095/reward.webp') center/cover;display:flex;align-items:center;padding:8px;font-size:16px;color:#ffe2a2}
.ux125 .ux125questrow{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:5px;align-items:center;padding:8px;margin-bottom:5px;border:1px solid #51656b;border-radius:7px;background:#23343d}
.ux125questrow small{display:block;margin-top:3px}
#featureView.ux125 .ux125questrow button{font-size:11px;padding:5px 8px;min-height:36px}
.ux125empty{padding:14px;text-align:center;color:#a9bac1;font-size:12px}
#homeActions88 .ux125shortcut{border-color:#c3a36e;color:#ffe1aa}
@media(max-width:390px){.ux125 .ux125grid{grid-template-columns:repeat(4,minmax(0,1fr))}.ux125 .ux125gearhead{grid-template-columns:minmax(0,.65fr) minmax(0,1.35fr)}}
@media(max-height:680px){.ux125 .ux125art{min-height:86px}.ux125 .ux125herohead>.portrait93,.ux125 .ux125herohead>.ux125portrait{height:82px}.ux125 .ux125banner{min-height:35px;font-size:13px}#featureView.ux125 .ux125slot{min-height:32px;grid-template-columns:24px minmax(0,1fr)}.ux125slot .art96{width:24px;height:24px}#featureView.ux125 .ux125tabs button,#featureView.ux125 .ux125actions button{min-height:29px}.ux125 .ux125fixed{gap:2px}.ux125 .ux125detail{padding:3px 5px}}
@media(max-height:500px){#featureView.ux125 .ux125fixed{max-height:55%;overflow-y:auto;overscroll-behavior:contain}.ux125 .ux125scroll{min-height:45px}}
`;
  document.head.append(style);
  const originalHeader=featureHeader9, originalShow=showFeatures, originalHome=home88;
  function remember(){const sc=root.querySelector('.ux125scroll');if(active&&sc)positions.set(active,sc.scrollTop)}
  featureHeader9=function(k,t){remember();active='';viewEl.classList.remove('ux125');return originalHeader(k,t)};
  function frame(k,title){
    remember();originalHeader(k,title);active=k;viewEl.classList.add('ux125');
    const tabs=el('div','ux125tabs');
    for(const [key,label] of [['gear','장비'],['heroes','영웅'],['uxquests125','임무·보상']])tabs.append(button(label,()=>showFeatures(key),false,key===k?'on':''));
    root.append(tabs);
    const fixed=el('div','ux125fixed'),sc=el('div','ux125scroll');sc.tabIndex=0;sc.setAttribute('aria-label','목록 스크롤 영역');root.append(fixed,sc);
    return {fixed,sc};
  }
  function restore(k,sc){sc.scrollTop=positions.get(k)||0;requestAnimationFrame(()=>{if(sc.isConnected)sc.scrollTop=positions.get(k)||0})}
  function gearRows(){return Object.entries(account.bag).filter(([id,n])=>n>0&&SOURCE6.equip[id]).map(([id,n])=>({id:+id,n,q:SOURCE6.equip[id]}))}
  function choices(k,rows){
    const now=statsPreview51(k,account.equipment[k]);return rows.filter(r=>r.q.type===k).map(r=>({...r,score:rankGear61(statsPreview51(k,r.id),now,mode)})).sort((a,b)=>b.score-a.score||b.q.lv-a.q.lv||a.id-b.id);
  }
  function plan(rows){return slots.map(k=>{const r=choices(k,rows)[0];return r&&r.id!==+account.equipment[k]&&(!account.equipment[k]||r.score>1.000001)?r:null}).filter(Boolean)}
  function act(fn,render){if(!inLobby9()||saveBlocked96)return;const result=fn();wallet();render();return result}
  function gear(){
    const {fixed,sc}=frame('gear','장비');
    if(!unlocked6(2)){fixed.append(el('div','ux125banner','장비 시스템'),el('p','ux125empty','메인 챕터 2 클리어 후 해금됩니다.'));return}
    const rows=gearRows(),ranked=new Map(slots.map(k=>[k,choices(k,rows)])),recommend=slots.map(k=>{const r=ranked.get(k)[0];return r&&r.id!==+account.equipment[k]&&(!account.equipment[k]||r.score>1.000001)?r:null}).filter(Boolean),s=stats6();
    const head=el('div','ux125gearhead'),art=el('div','ux125art'),slotGrid=el('div','ux125slots');
    art.append(el('strong','','장착 '+equipped69()+'/6'),el('small','','공격 '+number51(s[3]||0)),el('small','','HP '+number51(s[2]||0)),el('small','','방어 '+number51(s[4]||0)));
    for(const k of slots){
      const id=account.equipment[k],q=SOURCE6.equip[id],b=button('',()=>{slot=slot===k?0:k;selected=id||0;remember();positions.set('gear',0);const old=root.querySelector('.ux125scroll');if(old)old.scrollTop=0;gear()},false,'ux125slot'+(slot===k?' on':''));
      b.style.setProperty('--grade',q?color92(q):'#667780');
      b.append(gearArt96(q||{type:k}),el('strong','',slotNames6[k]),el('small','',q?'Lv.'+q.lv+' · +'+(account.equipLevels[k]||0):'미착용'));
      if(canGear92(k)||recommend.some(r=>r.q.type===k))b.append(el('i','ux125dot'));slotGrid.append(b);
    }
    head.append(art,slotGrid);fixed.append(head);
    const actions=el('div','ux125actions');
    actions.append(button('추천 착용 '+recommend.length,()=>act(()=>{for(const r of plan(gearRows()))equip6(r.id)},gear),!recommend.length||saveBlocked96),
      button('일괄 강화',()=>{
        const budget={...account.bag},costs=new Map(),targets=[];
        for(const k of slots){const lv=account.equipLevels[k]||0,c=SOURCE6.levels[k+'_'+lv]?.cost;if(!canGear92(k)||!c?.every(([i,n])=>(budget[i]||0)>=n))continue;targets.push(k);for(const [i,n] of c){budget[i]-=n;costs.set(i,(costs.get(i)||0)+n)}}
        if(!targets.length)return;
        if(confirm(targets.length+'부위를 각 1회 강화할까요?\n'+cost6([...costs])))act(()=>{for(const k of targets)upgrade6(k)},gear);
      },!slots.some(canGear92)||saveBlocked96),
      button('보급·합성',()=>showFeatures('gear68')),button('분해',()=>showFeatures('break')));
    fixed.append(actions);
    const chosen=rows.find(r=>r.id===selected&&(slot===0||r.q.type===slot)),detail=el('div','ux125detail');
    if(chosen){
      const k=chosen.q.type,cur=+account.equipment[k]===chosen.id,lv=account.equipLevels[k]||0,score=rankGear61(statsPreview51(k,chosen.id),statsPreview51(k,account.equipment[k]),mode);
      detail.append(el('strong','',chosen.q.name+' · Lv.'+chosen.q.lv+' ×'+chosen.n));
      const price=SOURCE6.levels[k+'_'+lv]?.cost;
      detail.append(cur?button('강화 +'+(lv+1),()=>act(()=>upgrade6(k),gear),!canGear92(k)||saveBlocked96):button('착용',()=>act(()=>equip6(chosen.id),gear),saveBlocked96));
      detail.append(el('small','',fmtAttr6(chosen.q.attr)+(cur?' · 착용 중'+(price?' · 강화 '+cost6(price):''):' · 비교 '+Math.round(score*100)+'%')));
      if(cur){const b=button('해제',()=>{if(confirm(slotNames6[k]+' 장비를 해제할까요?'))act(()=>unequip6(k),gear)},saveBlocked96);detail.append(b)}
    }else{detail.append(el('strong','','장비를 선택하세요'),el('small','','위쪽 슬롯은 부위 필터, 아래 아이콘은 장비 선택입니다.'))}
    fixed.append(detail);
    const bar=el('div','ux125filters'),sort=el('select');
    for(const [v,t] of [['balance','균형 추천'],['attack','공격 추천'],['survival','생존 추천']]){const o=el('option','',t);o.value=v;sort.append(o)}
    sort.value=mode;sort.onchange=()=>{mode=sort.value;sc.scrollTop=0;gear()};
    const list=slots.filter(k=>!slot||k===slot).flatMap(k=>ranked.get(k)).sort((a,b)=>b.score-a.score||a.q.type-b.q.type||a.id-b.id);
    bar.append(el('strong','',(slot?slotNames6[slot]:'전체 장비')+' '+list.length+'종'),sort,button('전체',()=>{slot=0;sc.scrollTop=0;gear()},!slot));fixed.append(bar);
    const grid=el('div','ux125grid');for(const r of list){
      const cur=+account.equipment[r.q.type]===r.id,b=button('',()=>{selected=r.id;gear()},false,'ux125item'+(selected===r.id?' on':''));
      b.title=r.q.name+' Lv.'+r.q.lv+' ×'+r.n;b.style.setProperty('--grade',color92(r.q));b.append(gearArt96(r.q),el('strong','',slotNames6[r.q.type]+' Lv.'+r.q.lv),el('small','',cur?'착용 중':'×'+r.n));if(recommend.some(q=>q.id===r.id))b.append(el('i','ux125dot'));grid.append(b);
    }
    sc.append(list.length?grid:el('p','ux125empty','보유 장비가 없습니다. 보급·합성 또는 전투 보상을 확인하세요.'));
    restore('gear',sc);
  }
  function heroes(){
    const {fixed,sc}=frame('heroes','영웅');
    const all=SOURCE7.heroes,owned=h=>!!account.heroStars[h.id],ready=h=>heroOpen8()&&heroReady91(h);
    if(!all.some(h=>h.id===heroID))heroID=account.deployedHero||all.find(owned)?.id||all[0]?.id;
    const h=all.find(h=>h.id===heroID);
    if(h){
      const lv=account.heroStars[h.id]||0,q=star8(h.id,lv),head=el('div','ux125herohead'),portrait=portrait93(h),info=el('div','ux125heroinfo');
      portrait.classList.add('ux125portrait');head.append(portrait,info);
      info.append(el('strong','',h.name),el('small','',(lv?lv+'성':'미획득')+' · '+h.job),el('small','',account.deployedHero===h.id?'현재 출전 중':heroOpen8()?'영웅 1명 출전':'챕터 3 도전 후 해금'));
      info.append(button(account.deployedHero===h.id?'출전 해제':'출전',()=>act(()=>deployHero8(account.deployedHero===h.id?0:h.id),heroes),!heroOpen8()||!lv||saveBlocked96));
      if(q?.Cost?.length===2&&star8(h.id,lv+1))info.append(button((lv?'강화':'획득')+' · '+cost6([q.Cost]),()=>act(()=>upgradeHero8(h.id),heroes),!ready(h)||saveBlocked96));
      fixed.append(head);
      const actions=el('div','ux125actions');actions.append(button('능력치 상세',()=>alert(h.name+'\n'+(attrs8(q)||'능력치 없음'))),button('각성 관리',()=>showFeatures('awake17'),!heroOpen8()),button('영웅 보급',()=>showFeatures('shop'),!heroOpen8()));fixed.append(actions);
    }
    const tabs=el('div','ux125tabs');for(const [v,t] of [['all','전체'],['owned','보유'],['ready','강화 가능']])tabs.append(button(t,()=>{filter=v;sc.scrollTop=0;heroes()},false,filter===v?'on':''));fixed.append(tabs);
    const list=all.filter(x=>filter==='all'||(filter==='owned'?owned(x):ready(x))).sort((a,b)=>Number(b.id===account.deployedHero)-Number(a.id===account.deployedHero)||Number(ready(b))-Number(ready(a))||Number(owned(b))-Number(owned(a)));
    const grid=el('div','ux125grid');for(const x of list){
      const b=button('',()=>{heroID=x.id;heroes()},false,'ux125item'+(heroID===x.id?' on':'')+(!owned(x)&&!ready(x)?' locked':''));
      const p=portrait93(x);p.classList.add('ux125portrait');if(p.tagName==='IMG')p.loading='lazy';b.append(p,el('strong','',x.name),el('small','',x.id===account.deployedHero?'출전 중':owned(x)?account.heroStars[x.id]+'성':'미획득'));if(ready(x))b.append(el('i','ux125dot'));grid.append(b);
    }
    sc.append(list.length?grid:el('p','ux125empty','해당 영웅이 없습니다.'));restore('heroes',sc);
  }
  function questRows(){
    const m=nextMission34();
    return [
      ['메인 임무',readyMission34(m)?1:0,m?.name||'메인 임무 완료',()=>missionMenu34(),()=>claimMissions34()],
      ['신규 성장 지원',readyCount69(),count69()+' / '+TUTORIAL69.length+' 달성',()=>menu69(),()=>claimAll69()],
      ['일일·주간 의뢰 및 업적',open72()?readyTotal72():0,'달성한 의뢰와 업적 보상',()=>menu72(),()=>{if(open72())claimAll72()}],
      ['콘텐츠 해금 보상',UNLOCK36.filter(ready36).length,'해금된 콘텐츠 보상',()=>rewardMenu36(),()=>claimAll36()],
      ['챕터 생존 보상',SOURCE10.tasks.filter(taskReady10).length,'완료한 전투 단계 보상',()=>showFeatures('tasks10'),()=>{for(const q of SOURCE10.tasks)if(taskReady10(q))claimTask10(q.id)}],
      ['7일 이벤트',null,'이벤트 임무 상세',()=>showFeatures('beginner30')],
      ['일일 미션',null,'일일 미션 상세',()=>showFeatures('daily26')],
      ['순찰',null,'누적 순찰 보상',()=>showFeatures('patrol')]
    ];
  }
  function quests(){
    const {fixed,sc}=frame('uxquests125','임무 및 보상'),rows=questRows(),n=rows.reduce((a,r)=>a+(r[1]||0),0);
    fixed.append(el('strong','ux125banner','임무 보상 · '+n+'개 이상 수령 가능'),button('수령 가능한 통합 보상 받기',()=>act(()=>{for(const r of questRows())if(r[1]>0&&r[4])r[4]()},quests),!n||saveBlocked96,'primary'));
    for(const r of rows.sort((a,b)=>(b[1]||0)-(a[1]||0))){const row=el('div','ux125questrow'),text=el('div');text.append(el('strong','',r[0]),el('small','',r[2]+(r[1]>0?' · 수령 가능 '+r[1]:'')));row.append(text,button('열기',r[3]));sc.append(row)}
    sc.append(el('p','ux125empty','7일 이벤트·일일 미션·순찰은 상세 화면에서 수령합니다.'));restore('uxquests125',sc);
  }
  function open(k,render){try{return render()}catch(e){console.error('Lastwall UX',k,e);viewEl.classList.remove('ux125');active='';return k==='uxquests125'?originalShow('mission34'):originalShow(k)}}
  showFeatures=function(k){if(k==='gear')return open(k,gear);if(k==='heroes')return open(k,heroes);if(k==='uxquests125')return open(k,quests);return originalShow(k)};
  hero88=function(){return open('heroes',heroes)};
  function homeLinks(){const box=$('homeActions88');if(!box)return;const old=box.querySelector('.ux125shortcut');if(old)return;box.prepend(button('장비 관리',()=>showFeatures('gear'),false,'ux125shortcut'),button('영웅 관리',()=>showFeatures('heroes'),false,'ux125shortcut'),button('임무·보상',()=>showFeatures('uxquests125'),false,'ux125shortcut'))}
  home88=function(){const r=originalHome();homeLinks();return r};homeLinks();
  for(const title of document.querySelectorAll('#lobby h1 small,#battle h1 small,#start105 .version105'))title.textContent='v0.92.0 UX';
})();
