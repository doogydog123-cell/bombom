// v0.93.7: illustrated UX, existing game actions and account schema retained.
(function installLastwallUX(){
  'use strict';
  const root=$('featureBody'), viewEl=$('featureView'), home=$('homeView');
  window.__LWInfo40=function(message){const d=el('div','rwModal'),panel=el('div','rwModalBox');d.setAttribute('role','dialog');d.setAttribute('aria-modal','true');const prev=document.activeElement;function close(){d.remove();document.removeEventListener('keydown',esc);if(prev?.isConnected)prev.focus()}function esc(e){if(e.key==='Escape'){e.preventDefault();close()}}const ok=button('확인',close,false,'primary');const text=el('p','infoText40',String(message));panel.append(text,ok);d.append(panel);document.body.append(d);d.onclick=e=>{if(e.target===d)close()};document.addEventListener('keydown',esc);ok.focus()};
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
    saveScroll933();remember();originalHeader(k,title);active=k;viewEl.classList.add('ux125');
    if(!rewardDetails.has(k)&&!['box11','tower70','raid71','gear','heroes','eng11','skill11'].includes(k)){
      const tabs=el('div','ux125tabs');
      for(const [key,label] of [['gear','장비'],['heroes','영웅'],['uxquests125','보상']]){const on=key===k;const b=button(label,()=>showFeatures(key),false,on?'on':'');b.setAttribute('aria-pressed',String(on));tabs.append(b)}
      root.append(tabs);
    }
    const fixed=el('div','ux125fixed'),sc=el('div','ux125scroll');fixed.dataset.menu=k;sc.dataset.menu=k;sc.tabIndex=0;sc.setAttribute('aria-label','목록 스크롤 영역');root.append(fixed,sc);
    return {fixed,sc};
  }
  function restore(k,sc){sc.scrollTop=positions.get(k)||0;if(k==='gear'||k==='heroes'){for(const n of [root,viewEl,$('lobby'),document.scrollingElement])if(n)n.scrollTop=0}requestAnimationFrame(()=>{if(sc.isConnected)sc.scrollTop=positions.get(k)||0})}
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
    const metrics=el('div','gearMetrics941');metrics.append(el('strong','','장착 '+equipped69()+'/6'),el('small','','공격 '+number51(s[3]||0)),el('small','','HP '+number51(s[2]||0)),el('small','','방어 '+number51(s[4]||0)));const model=el('div','gearModel942');const fallback=img('assets/heroes/'+([1002,1003,1005,1007,1008,1011,1016,1019,1020,1023,1029,1030].includes(Number(account.deployedHero))?'hero-lis':'survivor')+'-fullbody-09943.webp','gearFallback942','기본 생존자 전신');model.append(fallback,el('small','gearFallbackLabel943','기본 전신 · 장착 미반영'));model.dataset.preview='fullbody-fallback';art.append(model);const modelKey=JSON.stringify([account.deployedHero||0,weapon7().id,account.equipment]);window.__LWPreview942?.(model,modelKey);
    for(const k of [1,4,2,5,3,6]){
      const id=account.equipment[k],q=SOURCE6.equip[id],b=button('',()=>{slot=slot===k?0:k;selected=id||0;remember();positions.set('gear',0);const old=root.querySelector('.ux125scroll');if(old)old.scrollTop=0;gear()},false,'ux125slot'+(slot===k?' on':''));
      b.style.setProperty('--grade',q?color92(q):'#667780');
      b.append(gearArt96(q||{type:k}),el('strong','',slotNames6[k]),el('small','',q?'Lv.'+q.lv+' · +'+(account.equipLevels[k]||0):'미착용'));
      if(canGear92(k)||recommend.some(r=>r.q.type===k))b.append(el('i','ux125dot'));slotGrid.append(b);
    }
    const weapon=button('',()=>showFeatures('weapons'),false,'gearWeapon942');const w=weapon7();const wa=img('assets/icons094/'+String(Math.max(0,Math.min(11,Math.floor(w.id/100)-1))).padStart(2,'0')+'.webp','', '');weapon.append(wa,el('strong','',w.name||'장착 무기'),el('small','','무기 변경'));slotGrid.append(weapon);head.append(art,slotGrid);fixed.append(head,metrics);
    const actions=el('div','ux125actions');
    actions.append(button('추천 착용 '+recommend.length,()=>act(()=>{for(const r of plan(gearRows()))equip6(r.id)},gear),!recommend.length||saveBlocked96),
      button('일괄 강화',()=>{
        const budget={...account.bag},costs=new Map(),targets=[];
        for(const k of slots){const lv=account.equipLevels[k]||0,c=SOURCE6.levels[k+'_'+lv]?.cost;if(!canGear92(k)||!c?.every(([i,n])=>(budget[i]||0)>=n))continue;targets.push(k);for(const [i,n] of c){budget[i]-=n;costs.set(i,(costs.get(i)||0)+n)}}
        if(!targets.length)return;
        act(()=>{for(const k of targets)upgrade6(k)},gear);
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
      const milestones=equipmentMilestone78(k,lv).filter(([id,v])=>v);if(milestones.length)detail.append(el('small','gearMilestone78','장비 강화 구간 추가 효과 · '+milestones.map(([id,v])=>(SOURCE11.attrs[id]||('능력치 '+id))+' +'+(v*100).toFixed(2)+'%').join(' / ')+(cur?'':' · 착용 시 적용')));
      if(cur){const b=button('해제',()=>{confirm124('장비 해제',slotNames6[k]+' 장비를 해제할까요?','해제',()=>act(()=>unequip6(k),gear))},saveBlocked96);detail.append(b)}
    }
    if(chosen&&window.__LWOpenGearDetail942){window.__LWOpenGearDetail942(detail,chosen.q.name,()=>{selected=0;gear()});}
    const bar=el('div','ux125filters'),sort=el('select');
    for(const [v,t] of [['balance','균형 추천'],['attack','공격 추천'],['survival','생존 추천']]){const o=el('option','',t);o.value=v;sort.append(o)}
    sort.value=mode;sort.onchange=()=>{mode=sort.value;sc.scrollTop=0;gear()};
    const list=slots.filter(k=>!slot||k===slot).flatMap(k=>ranked.get(k)).sort((a,b)=>b.score-a.score||a.q.type-b.q.type||a.id-b.id);
    bar.append(el('strong','',(slot?slotNames6[slot]:'전체 장비')+' '+list.length+'종'),sort,button('전체',()=>{slot=0;sc.scrollTop=0;gear()},!slot));sc.append(bar);
    const grid=el('div','ux125grid');for(const r of list){
      const cur=+account.equipment[r.q.type]===r.id,b=button('',()=>{selected=r.id;gear()},false,'ux125item'+(selected===r.id?' on':''));
      b.title=r.q.name+' Lv.'+r.q.lv+' ×'+r.n;b.style.setProperty('--grade',color92(r.q));b.append(gearArt96(r.q),el('strong','',slotNames6[r.q.type]+' Lv.'+r.q.lv),el('small','',cur?'착용 중':'×'+r.n));if(recommend.some(q=>q.id===r.id))b.append(el('i','ux125dot'));grid.append(b);
    }
    if(list.length)sc.append(grid);
    else if(rows.length)sc.append(el('p','ux125empty','필터에 맞는 장비가 없습니다.'));
    else {const empty=el('div','empty946');empty.append(el('strong','','첫 장비를 준비하세요'),el('small','','전투 보상이나 장비 보급소에서 장비를 얻으면 이곳에서 추천 착용할 수 있어요.'),button('장비 보급소 열기',()=>showFeatures('gear68')));sc.append(empty)}
    restore('gear',sc);
  }
  const effects946={"1503231": "운석비(고유 패시브): 운석 낙하 시 소형 운석 2개 추가", "1506231": "크러시(고유 패시브): 극한의 고드름 종료 시 얼음 파편 3개 발사", "1507231": "폭렬 표창(고유 패시브): 연쇄 표창으로 대상 명중 시 15% 확률로 1회 폭발", "1501231": "자기폭풍(고유 패시브): 번개 체인으로 몬스터 명중 시 소형 범위 내 자기폭풍 발생", "1502231": "폭발 불꽃(고유 패시브): 불꽃 타격 명중 시 2개의 불꽃 생성", "1510231": "에너지 충격(고유 패시브): 펄스 레이저 3회 공격 시마다, 에너지 충격파 1개 시전", "1510241": "에너지 충격(고유 패시브): 펄스 레이저 2회 공격 시마다, 에너지 충격파 1개를 시전하고 넉백 효과 부여", "1502241": "폭발 불꽃(고유 패시브): 불꽃 타격 명중 시 3개의 불꽃 생성", "1503201": "임의 스킬 5회 시전, 추가로 50% 대미지의 운석 1개 시전", "1503202": "임의 스킬 5회 시전, 추가로 100% 대미지의 운석 1개 시전", "1505241": "얼음 산탄(고유 패시브): 아이스 실드 종료 후 바깥으로 발사해 도착 지점에서 폭발, 2초간 [빙결] 효과 부여", "1504231": "개틀링 꼬꼬(고유 패시브): 무장 개틀링 꼬꼬 1마리 추가 소환", "1505231": "얼음 산탄(고유 패시브): 아이스 실드 종료 후 바깥으로 발사", "1508231": "분열의 칼날(고유 패시브): 회전 칼날은 추가 소형 회전 칼날 3개로 분열", "1509241": "에너지 미사일(고유 패시브): 집중 레이저는 4초마다 에너지 미사일 8개 발사", "1507241": "폭렬 표창(고유 패시브): 연쇄 표창으로 대상 명중 시 30% 확률로 1회 폭발", "1504241": "개틀링 꼬꼬(고유 패시브): 관통 탄환을 발사하는 무장 개틀링 꼬꼬 1마리 추가 소환", "1508241": "분열의 칼날(고유 패시브): 회전 칼날은 추가 중형 회전 칼날 3개로 분열", "1503241": "운석비(고유 패시브): 운석 낙하 시 소형 운석 3개 추가", "1506241": "크러시(고유 패시브): 극한의 고드름 종료 시 얼음 파편을 4개 발사하고 10% 확률로 [빙결] 부여", "1501241": "자기폭풍(고유 패시브): 번개 체인으로 몬스터 명중 시 중형 범위 내 자기폭풍 발생", "1509201": "방어 타워마다 추가로 15% 대미지의 집중 레이저 1개 소환", "1509202": "방어 타워마다 추가로 30% 대미지의 집중 레이저 1개 소환", "1502201": "임의 스킬 5회 시전, 추가로 50% 대미지의 불꽃 타격 1개 시전", "1502202": "임의 스킬 5회 시전, 추가로 100% 대미지의 불꽃 타격 1개 시전", "1506201": "8초마다 영웅이 극한의 빙창 1개 시전", "1506202": "5초마다 영웅이 극한의 빙창 1개 시전", "1508201": "무기 스킬 시전 시 즉시 50% 대미지의 회전 칼날 1개 시전", "1508202": "무기 스킬 시전 시 즉시 100% 대미지의 회전 칼날 1개 시전", "1501201": "병사는 4초마다 50%의 확률로 1개의 50% 대미지 번개 체인 시전", "1501202": "병사 4초마다 50% 확률로 1개의 50% 대미지 번개 체인 시전, 사망 시 4초간 지속되는 낙뢰볼 생성,", "1509231": "에너지 미사일(고유 패시브): 집중 레이저는 5초마다 에너지 미사일 6개 발사", "1504201": "모든 병사의 공격력, 공격속도, 최대 HP 30% 증가", "1504202": "모든 병사의 공격력, 공격속도, 최대 HP 50% 증가", "1510201": "펄스 레이저 타워 소환 시마다 모든 방어 타워 5초 충전, 공격속도+120%", "1510202": "펄스 레이저 타워 소환 시마다 모든 방어 타워 10초 충전, 공격속도+120%", "1507201": "무기 스킬 시전 시 즉시 50% 대미지의 연쇄 표창 1개 시전", "1507202": "무기 스킬 시전 시 즉시 100% 대미지의 연쇄 표창 1개 시전", "1505201": "아이스실드 시전 시 영웅에게도 아이스 실드 부여, HP의 50% 실드 추가", "1505202": "아이스실드 시전 시 영웅에게도 아이스 실드 부여, HP의 50% 실드 및 공격력 50% 증가"};
  const elements946={"1001": 1, "1002": 2, "1003": 4, "1004": 3, "1005": 1, "1006": 5, "1007": 5, "1008": 1, "1009": 1, "1010": 2, "1011": 3, "1012": 2, "1013": 4, "1014": 5, "1015": 4, "1016": 3, "1017": 4, "1018": 1, "1019": 2, "1020": 3, "1021": 5, "1022": 1, "1023": 2, "1024": 4, "1025": 3, "1026": 5, "1027": 3, "1028": 5, "1029": 4, "1030": 2},units946=SOURCE7.heroes.filter(h=>elements946[h.id]),mechs946=SOURCE7.heroes.filter(h=>h.id>=3001&&h.id<=3008);
  const pool946=SOURCE9.groups[20015].filter(r=>r.w>0);
  const standard946=h=>pool946.some(r=>r.id===h.stars[0].Cost[0]);
  const tone946=h=>({4:'#d8aeff',5:'#ffcb65',6:'#ff9095'}[h.rarity]||'#9fd5eb');
  const grade946=h=>({4:'에픽',5:'레전드',6:'신화'}[h.rarity]||'메카');
  const element946=h=>['','화염','얼음','번개','물리','에너지'][elements946[h.id]];
  function source946(h){
    const paths=[];
    if(spec947().hall[h.id])return hallStatus947(h.id);
    if(starterEligible94()&&starterChoices94().includes(h))paths.push('첫 영웅 무료 선택');
    if(standard946(h))paths.push('일반 보급');
    if(h.id===1007)paths.push(signStep946()>8?'출석 지급 완료':'누적 출석 9일');
    for(const q of SOURCE30.rows)if(q.reward.some(([id])=>SOURCE30.groups[id]?.some(r=>r.w>0&&SOURCE9.cards[r.id]?.[0]===h.id)))
      paths.push('7일 미션 '+q.goal+'점 무작위'+(account.beginner30.claims[q.id]?' (수령 완료)':age30()>7?' (종료)':''));
    return paths.join(' · ')||(heroSupported8(h.id)?'전용 조각 · 보급처 미연결':'특수 조건 · 현재 획득 불가')
  }
  window.supply946=id=>{
    const known={...account.heroStars},before={...account.bag};
    if(saveBlocked96||!heroDraw9(id))return;
    const gains=Object.entries(account.bag).map(([id,n])=>[+id,n-(before[id]||0)]).filter(x=>x[1]>0);
    rewardModal(gains,units946.filter(h=>account.heroStars[h.id]&&!known[h.id]).map(h=>h.name))
  };
  function supplyInfo946(){
    const sum=pool946.reduce((n,r)=>n+r.w,0);
    window.__LWInfo40(['일반 영웅 보급 · 1회 기준',...units946.filter(standard946).map(h=>{
      const pct=f=>(pool946.filter(f).reduce((n,r)=>n+r.w,0)*100/sum).toFixed(3)+'%';
      return h.name+'\n조각 '+pct(r=>r.id===h.stars[0].Cost[0])+' · 카드 '+pct(r=>SOURCE9.cards[r.id]?.[0]===h.id)
    }),'완성 카드는 즉시 획득, 중복은 조각 6개로 전환됩니다.','보급권 획득처\n챕터 3 생존 6박 · 5장\n일일 활약도 80 · 5장\n누적 출석 10일 · 10장'].join('\n\n'))
  }
  function calendar946(sc){
    const step=signStep946(),base=step<7||step>=14?0:7,strip=el('section','calendar946');
    strip.append(el('strong','',step>=14?'반복 출석 · 7일':base?'두 번째 출석 · 린다와 보급권':'첫 출석 · 9일째 레전드 린다'));
    const days=el('div','days946');
    SOURCE25.sign.slice(base,base+7).forEach((row,i)=>{
      const [id,n]=row[0],j=i+base,past=j<signSlot946(),day=el('div',past?'past':j===signSlot946()?'next':'');
      day.append(el('b','',past?'✓':(j+1)+'일'));
      if(id===50007)day.append(img('assets/heroes/1007-portrait.webp','','린다'));
      else {const path=rewardArt935(id);if(path)day.append(img(path,'',nameItem(id)));else day.append(el('b','ticket946',({41509:'영웅',41514:'스킬',41507:'열쇠',20039:'희귀팩'})[id]||'보상'))}
      day.append(el('span','',id===50007?'린다':'×'+n+(row.length>1?'+':'')));days.append(day)
    });
    strip.append(days,el('small','',!unlocked6(4)?'챕터 1 클리어 후 시작':(signReady25()?'오늘 수령 가능':'오늘 수령 완료 · 다음 보상')+'  '+SOURCE25.sign[signSlot946()].map(([i,n])=>i===50007?'둠셰이드-린다':nameItem(i)+' ×'+n).join(' + ')));sc.append(strip)
  }
  function starter946(){
    const panel=el('div','detail944');
    panel.append(el('small','','챕터 3 클리어 선물 · 보유 영웅이 없을 때 1회만 선택할 수 있어요. 조각은 그대로 유지됩니다.'));
    for(const h of starterChoices94()){
      const b=button(h.name+' · '+element946(h),()=>{close944();confirm124(h.name+' 선택','선택하면 즉시 출전하며 다시 고를 수 없습니다.','선택',()=>act(()=>{if(claimStarter94(h.id)){heroID=h.id;filter='all'}},heroes))},saveBlocked96,'pick946');
      b.prepend(img('assets/heroes/'+h.id+'-portrait.webp','',''));panel.append(b)
    }modal944('첫 영웅 무료 선택',panel)
  }
  function hallStatus947(id){
    const gate=spec947().hall[id];
    return !account.cleared[gate]?'전당 · 챕터 '+gate+' 클리어 필요':!account.hall947?.[id]?'전당 · 조각 6개 수령 가능':'전당 · 수령 완료 · 보급권 교환'
  }
  function hallPanel947(){
    const p=el('div','panel947');
    p.append(el('small','','로컬 상시 개방 · 챕터별 최초 조각 6개. 수령 후 영웅 보급권 1장으로 원하는 조각 1개를 교환합니다.'),el('b','','보급권 '+freeHeroTickets91()+'장'));
    for(const [k,gate] of Object.entries(spec947().hall)){
      const id=+k,h=heroRow8(id),lv=account.heroStars[id]||0,[item,need]=star8(id,lv)?.Cost||[],n=account.bag[item]||0;
      const taken=account.hall947?.[id],locked=!account.cleared[gate],can=readyUnit947(h),row=el('div','row947'),text=el('div');
      text.append(el('b','',h.name),el('small','','Ch.'+gate+' · '+element946(h)+' · '+(need?n+'/'+need:'최고 성급')+(taken?' · 수령 완료':'')));
      const open=()=>{close944();filter='book';heroID=id;heroes()};
      const action=button(locked?'잠김':!taken?'6개 받기':can?(lv?'승급':'획득'):need?'1장 교환':'완료',()=>{
        if(!taken){if(hall947(id)){wallet();open()}return}
        if(can){open();return}
        close944();confirm124(h.name+' 조각 1개','영웅 보급권 1장을 사용합니다.','교환',()=>{if(hall947(id,true)){wallet();heroes();hallPanel947()}})
      },locked||!heroOpen8()||saveBlocked96||!!(taken&&!can&&(!need||!freeHeroTickets91())));
      row.append(img('assets/heroes/'+id+'-portrait.webp','',''),text,action);p.append(row)
    }
    modal944('영웅의 전당',p);p.parentNode.scrollTop=0
  }
  function readyUnit947(h){return heroOpen8()&&heroReady91(h)}
  function resText947(ids=party947()){
    return Object.entries(resonance947(ids)).filter(([,n])=>n).map(([k,n])=>['','화염','얼음','번개','물리','에너지'][k]+' +'+n+'%').join(' · ')||'같은 원소 2명부터 공명'
  }
  function toggle947(id){
    const ids=party947();
    if(ids.length===4&&!ids.includes(id))return teamPanel947(id);
    act(()=>setParty947(ids.includes(id)?ids.filter(x=>x!==id):[...ids,id]),heroes)
  }
  function teamPanel947(replace=0){
    const p=el('div','panel947'),ids=party947(),line=el('div','line947'),bench=el('div','bench947');
    p.append(el('b','',resText947()),el('small','','동일 원소 스킬과 동료 공격 · 2인 +15% / 3인 +30% / 4인 +50%'),line);
    const commit=next=>{if(setParty947(next)){close944();wallet();heroes();teamPanel947()}};
    for(let j=0;j<4;j++){
      const id=ids[j],unit=heroRow8(id),slot=el('div','slot947');
      slot.append(el('small','',j?j+1+'번':'대장'));
      if(id){
        const b=button('',()=>commit(replace?ids.map(i=>i===id?replace:i):[id,...ids.filter(i=>i!==id)]),saveBlocked96);
        b.append(img('assets/heroes/'+id+'-portrait.webp','',unit.name),el('b','',unit.name.split(/[- ]/).pop()),el('small','',element946(unit)));
        slot.append(b,button(replace?'교체':'해제',()=>commit(replace?ids.map(i=>i===id?replace:i):ids.filter(i=>i!==id)),saveBlocked96));
      }else slot.append(el('b','','빈자리'));
      line.append(slot)
    }
    p.append(el('small','',replace?heroRow8(replace).name+'와 교체할 슬롯을 선택하세요.':'초상화를 누르면 대장으로 변경합니다. 각성 보너스는 대장에게 적용됩니다.'),el('small','','영웅은 각자 적을 찾아 싸웁니다. 쓰러지면 다음 웨이브에 복귀합니다.'),el('b','','대기 영웅'));
    for(const h of units946.filter(h=>account.heroStars[h.id]&&!ids.includes(h.id))){
      const b=button('',()=>ids.length===4?teamPanel947(h.id):commit([...ids,h.id]),!heroOpen8()||saveBlocked96,h.id===replace?'chosen947':'');
      b.append(img('assets/heroes/'+h.id+'-portrait.webp','',''),el('b','',h.name.split(/[- ]/).pop()),el('small','',element946(h)+' · '+account.heroStars[h.id]+'성'));bench.append(b)
    }
    p.append(bench.children.length?bench:el('small','','대기 중인 영웅이 없습니다.'));
    modal944('영웅 편성  '+ids.length+' / 4',p);p.parentNode.scrollTop=0
  }

  function heroes(){
    const own=h=>!!account.heroStars[h.id],ready=h=>heroOpen8()&&heroReady91(h),mech=filter==='mech';
    const featured=h=>standard946(h)||own(h)||h.id===1007||account.bag[h.stars[0].Cost[0]]>0;
    const list=mech?mechs946:units946.filter(h=>filter==='book'||(filter==='owned'?own(h):filter==='ready'?ready(h):featured(h)));
    const {fixed,sc}=frame('heroes',mech?'메카 도감 · 8종':'영웅  '+units946.filter(own).length+' / 30');
    const h=list.find(x=>x.id===heroID)||list.find(x=>x.id===account.deployedHero)||list.find(ready)||list[0];
    const gauge=(n,total)=>{const e=el('progress','meter946');e.max=total;e.value=Math.min(n,total);e.setAttribute('aria-label','조각 '+n+' / '+total);return e};
    function progress(x){
      const lv=account.heroStars[x.id]||0,row=star8(x.id,lv),next=star8(x.id,lv+1),[item,total]=row?.Cost||[],n=account.bag[item]||0;
      return {lv,row,next,total,n,full:!next||!total}
    }
    if(h){
      heroID=h.id;
      const head=el('div','ux125herohead hero946'),info=el('div','ux125heroinfo'),portrait=img('assets/heroes/'+h.id+'-sd.webp','ux125portrait',h.name);
      portrait.onerror=()=>portrait.replaceWith(portrait93(h));head.append(portrait,info);head.style.setProperty('--tone',tone946(h));
      const {lv,row,next,n,total,full}=progress(h),on=party947().includes(h.id);
      info.append(el('b','grade946',mech?'메카 · 도감 전용':grade946(h)+' · '+element946(h)+' · '+(lv?lv+'성':'미획득')),el('strong','',h.name));
      if(mech)info.append(el('small','','영웅과 별도 분류입니다. 현재 출전과 성장은 지원하지 않습니다.'));
      else{
        if(!full)info.append(el('small','','조각 '+n+' / '+total+(n<total?'  ·  '+(total-n)+'개 부족':'')),gauge(n,total));
        info.append(el('small','',!heroOpen8()?'챕터 3 도전 후 열림':lv?(on?'출전 중 · ':'')+attrs8(row):source946(h)));
        const actions=el('div','ux125actions');
        if(lv)actions.append(button(on?'해제':'출전',()=>toggle947(h.id),!heroOpen8()||saveBlocked96));
        if(!lv&&spec947().hall[h.id]&&(!eligible947(h.id)||n<total))actions.append(button('전당 보기',hallPanel947));else if(!full)actions.append(button(lv?'별 승급':'영웅 획득',()=>act(()=>{if(upgradeHero8(h.id)&&filter==='ready')filter='owned'},heroes),!ready(h)||saveBlocked96,'unlock946'));
        else actions.append(el('small','','최고 성급'));
        info.append(actions);
      }fixed.append(head);
      if(!mech){
        const tools=el('div','ux125actions tools946');
        tools.append(button('성장 정보',()=>{
          const panel=el('div','detail944'),a=SOURCE8.hero[h.id],skill=SOURCE16.grade[Math.floor(a.organize[0]/1000)-1500]?.[0]?.name;
          panel.append(el('strong','',grade946(h)+' · '+element946(h)+' · '+h.job),el('small','',source946(h)),el('small','','연계 스킬 · '+(skill||'미확인')+'  /  '+a.skill.map(x=>x[1]+'성').join(' · ')),el('small','',resText947()));
          const ai=globalThis.team947?.profiles[h.id];
          if(ai)panel.append(el('small','',(ai.attack<8?'근거리 선봉':'원거리 지원')+' · 탐색 '+ai.find+' · 사거리 '+ai.attack+' · 독립 전투'));
          panel.append(el('strong','','고유 효과 · 원작 도감'));
          for(const [code,star] of a.skill)panel.append(el('small','',star+'성 · '+effects946[code]));
          panel.append(el('small','','편성 후 해당 조건에서 발동합니다. 수치와 연출은 로컬 전투 기준입니다.'));
          panel.append(button('일반 보급 확률',()=>{close944();supplyInfo946()}));if(h.id===1007&&signStep946()<9)panel.append(button('출석 보상 보기',()=>{close944();showFeatures('early25')}));
          if(h.rarity<6)panel.append(button('7일 미션 보기',()=>{close944();showFeatures('beginner30')}));
          panel.append(button('각성 관리',()=>{close944();showFeatures('awake17')},!heroOpen8()||!lv));
          for(const s of h.stars.filter(s=>s.StarLv>0))panel.append(el('small',s.StarLv===lv?'grade946':'',(s.StarLv===lv?'현재  ':'')+s.StarLv+'성 · '+attrs8(s)+(s.Cost?.length===2?'  / 다음 '+s.Cost[1]+'개':'')));
          modal944(h.name,panel)
        }),button('편성 '+party947().length+'/4',()=>teamPanel947()),button('전당',hallPanel947),button('상점',()=>{shopTab937='hero';pref936('shop','hero');showFeatures('shop')},!heroOpen8()));
        fixed.append(tools)
      }
    }
    if(!h)fixed.append(button('영웅 편성',()=>teamPanel947()));
    const tabs=el('div','ux125tabs tabs946');
    for(const [id,t] of [['all','추천'],['owned','보유'],['ready','획득·승급'],['book','전체 30'],['mech','메카 8']]){
      const b=button(t,()=>{filter=id;sc.scrollTop=0;heroes()},false,filter===id?'on':'');b.setAttribute('aria-pressed',String(filter===id));tabs.append(b)
    }fixed.append(tabs);
    if(!mech){
      const bar=el('div','ux125actions gifts946'),tickets=freeHeroTickets91();
      if(starterEligible94())bar.append(button('첫 영웅 무료 선택',starter946,saveBlocked96,'rwGold'));
      if(heroOpen8()&&!account.early25.hero)bar.append(button('보급권 10장 받기',()=>takeRewards(heroGift25,heroes),saveBlocked96));
      else if(heroOpen8()&&tickets)bar.append(button('보급권 '+Math.min(tickets,10)+'장 사용',()=>{
        const count=Math.min(tickets,10);confirm124('영웅 보급',count+'장 사용'+(starterEligible94()?' · 완성 카드 획득 시 첫 영웅 무료 선택이 종료됩니다.':''),'사용',()=>takeRewards(()=>freeHeroDraw91(count),heroes))
      },saveBlocked96));
      if(bar.children.length)sc.append(bar)
    }
    const grid=el('div','ux125grid collection946');
    for(const x of list){
      const b=button('',()=>{heroID=x.id;heroes()},false,'ux125item'+(heroID===x.id?' on':''));
      b.dataset.unit=x.id;b.style.setProperty('--tone',tone946(x));
      const p=img('assets/heroes/'+x.id+'-portrait.webp','ux125portrait','');p.loading='lazy';p.onerror=()=>p.replaceWith(portrait93(x));
      b.append(p,el('b','grade946',mech?'메카':grade946(x)),el('strong','',x.name.split(/[- ]/).pop()));
      if(!mech){
        const {lv,n,total,full}=progress(x);
        b.append(el('small','',full?'최고 성급':(ready(x)?(lv?'승급 ':'획득 '):lv?lv+'성 ':eligible947(x.id)?'':'잠김 ')+n+'/'+total));
        if(!full)b.append(gauge(n,total));if(ready(x))b.append(el('i','ux125dot'));
        if(party947().includes(x.id))b.append(el('b','active946','출전'))
      }grid.append(b)
    }
    sc.append(list.length?grid:el('p','ux125empty',filter==='ready'?'획득하거나 승급할 영웅이 없습니다.':'아직 보유한 영웅이 없습니다.'));restore('heroes',sc)
  }

  // Illustrated reward center; all claims use the original validated game functions.
  let rewardFilter='all',rewardPeriod='daily',rewardDone=false,claiming=false;
  const rewardCss=el('style');rewardCss.textContent=
  '.ux125 .rwHero{flex:none;display:grid;grid-template-columns:1fr auto;align-items:center;gap:8px;padding:9px 12px;min-height:65px;border:1px solid #a78a58;border-radius:9px;background:linear-gradient(90deg,#17242ef5,#17242e55),url("assets/menus095/reward.webp") center/cover;color:#ffe1ac}.rwHero strong{font-size:18px}.rwHero small{display:block;font-size:11px;color:#ddd0b9}.rwCount{text-align:center;font-size:23px;font-weight:800;min-width:54px}.rwCount small{font-size:10px;font-weight:400}.ux125 .rwCard{display:grid;grid-template-columns:76px minmax(0,1fr);gap:7px;padding:7px;margin-bottom:6px;border:1px solid #5b6970;border-radius:9px;background:#20313b;overflow:hidden}.ux125 .rwCard.ready{border-color:#c4a069;background:#303a37}.rwArt{width:76px;height:78px;object-fit:cover;border-radius:5px;align-self:center}.rwInfo{min-width:0;display:grid;gap:4px;align-content:center}.rwInfo strong{font-size:13px;color:#ffe0aa;overflow-wrap:anywhere}.rwInfo small{font-size:11px;color:#c1cbd1;line-height:1.3;overflow-wrap:anywhere}.rwStatus{font-size:10px;color:#a9b8be}.ready .rwStatus{color:#b6e9a4}.ux125 .rwButtons{grid-column:1/-1;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:5px}.ux125 .rwButtons button,.ux125 .rwAll{min-height:38px;font-size:12px;white-space:normal;padding:5px}.ux125 .rwGold{background:linear-gradient(#ead098,#b78b4b);color:#241d14;border-color:#e2be7e;font-weight:800}.ux125 .rwGold:disabled{opacity:.45}.rwLoot{grid-column:1/-1;display:flex;gap:4px;flex-wrap:wrap}.rwItem{display:flex;align-items:center;gap:3px;padding:3px 5px;border:1px solid #66736d;border-radius:5px;background:#152630;font-size:10px;color:#f4e6c5;min-width:0;max-width:100%}.rwItem img{width:26px;height:26px;object-fit:contain}.rwItem span{overflow-wrap:anywhere}.rwProgress{height:7px;border-radius:5px;background:#111e27;overflow:hidden}.rwProgress i{display:block;height:100%;background:#c6a361}.rwBack{min-height:32px;font-size:11px}.rwModal{position:fixed;inset:0;z-index:99999;display:grid;place-items:center;background:#07121bce;padding:16px}.rwModalBox{width:min(420px,100%);max-height:85dvh;display:flex;flex-direction:column;gap:9px;background:#23333d;border:2px solid #c2a06c;border-radius:13px;padding:15px;color:#fff;box-shadow:0 10px 30px #0009}.rwModalBox>strong{font-size:21px;color:#ffe1a7;text-align:center}.rwModalLoot{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;overflow-y:auto;min-height:0;overscroll-behavior:contain}.rwModalLoot .rwItem{flex-direction:column;text-align:center;min-height:75px;padding:6px}.rwModalLoot img{width:38px;height:38px}.rwModalBox button{min-height:40px}.rwDoneToggle{width:100%;min-height:34px;font-size:12px}.rwEmpty{text-align:center;color:#b2c3ca;padding:15px;font-size:12px}@media(max-width:380px){.ux125 .rwCard{grid-template-columns:60px minmax(0,1fr)}.rwArt{width:60px;height:65px}}';
  document.head.append(rewardCss);
  const rwArt={mission34:'command',tutorial69:'shop',economy72:'command',unlock36:'reward',tasks10:'tower',beginner30:'reward',daily26:'command',patrol:'tower',early25:'shop',ending77:'tower',box11:'reward'};
  const rwNames={mission34:'메인 임무',tutorial69:'신규 생존자 성장 지원',economy72:'생존자 의뢰 · 업적',unlock36:'콘텐츠 해금 보상',tasks10:'챕터 생존 보상',beginner30:'7일 이벤트',daily26:'일일 미션',patrol:'순찰',early25:'출석 · 무료 보상',ending77:'최종 도전 보상',box11:'보상 상자'};
  function rewardArt935(id){
    const resource={10001:'money',10002:'diamond',10003:'energy',10004:'growth'}[id];
    if(resource)return 'assets/'+resource+'.webp';
    const slot=({1:16,2:19,3:14,4:12,5:13,6:15})[SOURCE6.equip[id]?.type];
    return slot!==undefined?'assets/icons094/'+String(slot).padStart(2,'0')+'.webp':null;
  }
  function rewardIcon(id,n){
    const item=el('div','rwItem'),path=rewardArt935(+id),unit=units946.find(h=>h.stars[0].Cost[0]===+id);
    if(unit){const {id:key}=unit,lv=account.heroStars[key]||0,cost=star8(key,lv)?.Cost?.[1];item.append(img('assets/heroes/'+key+'-portrait.webp','',''),el('span','',unit.name+' 조각 +'+n),el('span','',cost?(account.bag[id]||0)+' / '+cost+(account.bag[id]>=cost?(lv?' 승급 가능':' 획득 가능'):''):'최고 성급'));return item}
    if(+id===50007){item.append(img('assets/heroes/1007-portrait.webp','',''),el('span','','둠셰이드-린다 ×'+n));return item}
    if(path){const picture=img(path,'',nameItem(+id));picture.loading='lazy';picture.onerror=()=>picture.remove();item.append(picture)}
    item.append(el('span','',nameItem(+id)+' ×'+number51(n)));return item;
  }
  function rewardLoot(rewards){
    const box=el('div','rwLoot');for(const [id,n] of rewards||[])if(n>0)box.append(rewardIcon(id,n));return box;
  }
  function rewardModal(rewards,newHeroes=[]){
    const overlay=el('div','rwModal'),panel=el('div','rwModalBox'),loot=el('div','rwModalLoot');
    overlay.setAttribute('role','dialog');overlay.setAttribute('aria-modal','true');overlay.setAttribute('aria-label','보상 획득');
    for(const [id,n] of rewards)loot.append(rewardIcon(id,n));
    const previous=document.activeElement;
    function close(){document.removeEventListener('keydown',esc);overlay.remove();if(previous?.isConnected)previous.focus()}
    function esc(e){if(e.key==='Escape'){e.preventDefault();close()}else if(e.key==='Tab'){e.preventDefault();ok.focus()}}
    const ok=button('확인',close,false,'primary');panel.append(el('strong','',newHeroes.length?'영웅 획득 · '+newHeroes.join(', '):'보상 획득!'),loot,ok);overlay.append(panel);overlay.onclick=e=>{if(e.target===overlay)close()};document.body.append(overlay);document.addEventListener('keydown',esc);ok.focus();
  }
  function takeRewards(fn,render,confirmed=false,all=false){
    if(!confirmed&&heroChoiceRisk80()&&(all||['early25','beginner30','uxquests125'].includes(active))){
      confirm124('첫 영웅 선택 가능','카드를 먼저 받으면 무료 선택이 종료됩니다. 취소 후 장비 → 영웅에서 먼저 선택할 수 있어요.','계속 받기',()=>takeRewards(fn,render,true,all));return
    }
    if(claiming||!inLobby9()||saveBlocked96)return;
    claiming=true;const known={...account.heroStars},before={...account.bag};
    try{fn();wallet();const gained=Object.entries(account.bag).map(([id,n])=>[+id,n-(before[id]||0)]).filter(x=>x[1]>0);const added=SOURCE7.heroes.filter(h=>!known[h.id]&&account.heroStars[h.id]).map(h=>h.name);render();if(gained.length||added.length)rewardModal(gained,added)}
    finally{claiming=false}
  }
  function dailyRows931(){
    const d=daily26();
    return [...SOURCE26.tasks.filter(q=>taskKeys26[q.id]).map(q=>({title:q.name,p:d.counts[taskKeys26[q.id]]||0,g:q.goal,done:!!d.claims[q.id],ready:ready26(q),desc:q.cond.every(r=>conditionMet(r)===true)?'':'레벨 조건 미충족',loot:q.reward,claim:()=>claim26(q.id)})),...SOURCE26.active.RewardList.map(([n,reward])=>({title:'활약도 '+n+' 보상',p:d.points,g:n,done:!!d.milestones[n],ready:milestoneReady26(n),loot:reward,claim:()=>milestone26(n)}))];
  }
  function claimDaily931(){
    for(const q of SOURCE26.tasks)if(taskKeys26[q.id]&&ready26(q))claim26(q.id);
    for(const [n] of SOURCE26.active.RewardList)if(milestoneReady26(n))milestone26(n);
  }
  function eventRows931(){
    if(!beginnerOpen30())return [];
    return SOURCE30.rows.filter(q=>q.day<=age30()).map(q=>({title:(q.day?q.day+'일차 · ':'누적 · ')+q.name,p:progress30(q),g:q.goal,done:!!account.beginner30.claims[q.id],ready:ready30(q),loot:q.reward,claim:()=>claim30(q.id)}));
  }
  function patrolRows931(){
    if(!patrolOpen9())return [];
    patrolTick9();const loot=patrolPreview9();
    return [{title:'누적 순찰 보상',p:Math.floor(account.patrol9.elapsed/60000),g:SOURCE9.afk.MaxMinutes,ready:loot.length>0,loot,claim:()=>claimPatrol9(),desc:'최대 클리어 챕터 '+patrolChapter9()}];
  }
  function earlyRows935(){
    const e=account.early25,signIndex=signSlot946(Math.max(0,signStep946()-(unlocked6(4)&&!signReady25()?1:0)));
    const rows=[
      {title:'무료 상점 선물',done:!!e.free,ready:unlocked6(4)&&!e.free,desc:unlocked6(4)?'1회 한정':'챕터 1 클리어 후 해금',loot:SOURCE25.free,claim:()=>freeShop25()},
      {title:'출석 · '+(signIndex+1)+'일차',done:!signReady25()&&unlocked6(4),ready:signReady25(),desc:signIndex===8?'레전드 둠셰이드-린다':'하루 1회',loot:SOURCE25.sign[signIndex],claim:()=>sign25()}
    ];
    if(heroOpen8()&&!e.hero)rows.push({title:'첫 영웅 보급 선물',ready:true,loot:SOURCE25.heroGift,claim:()=>heroGift25()});
    for(const id of [58001,58003]){const q=SOURCE30.goods[id],ready=freeGearReady30(id),left=Math.max(0,Math.ceil((q.seconds*1000-(Date.now()-(account.beginner30.free[id]||0)))/60000));rows.push({title:(id===58001?'초보':'고급')+' 정기 무료 장비 보급',ready,desc:!unlocked6(2)||maxClear10()<3?'챕터 3 클리어 후 해금':ready?'무료 1회 · 무작위 장비':left+'분 후 다시 수령',loot:[],claim:()=>freeGear30(id)});}
    for(const q of SOURCE25.event.filter(q=>q.type===179&&playable.has(q.params[0])))rows.push({title:'챕터 '+q.params[0]+' 돌파',done:!!e.event[q.id],ready:eventReady25(q),desc:'28일 성장 이벤트',loot:q.reward,claim:()=>claimEvent25(q.id)});
    return rows;
  }
  function claimEarly935(){for(const r of earlyRows935())if(r.ready)r.claim()}
  function endingRows935(){
    return goals77().map(g=>({title:g.name,p:g.value,g:g.max,done:!!account.ending77.claims[g.id],ready:ready77(g.id),desc:g.desc,loot:[[10002,END_REWARDS77[g.id]]],claim:()=>claim77(g.id)}));
  }
  function questRows(){
    const m=nextMission34();sync69();
    return [
      {k:'early25',n:earlyRows935().filter(r=>r.ready).length,desc:signStep946()<9?'누적 9일 출석 · 레전드 린다':'출석 · 무료 선물 · 챕터 돌파',claim:claimEarly935},
      {k:'mission34',n:account.cleared[1]&&readyMission34(m)?1:0,desc:m?.name||'모든 메인 임무 완료',claim:()=>claimMissions34(),loot:m?.reward},
      {k:'tutorial69',n:readyCount69(),desc:'수령 완료 '+count69()+' / '+TUTORIAL69.length,claim:()=>claimAll69()},
      {k:'economy72',n:open72()?readyTotal72():0,desc:open72()?'일일 · 주간 · 영구 업적':'챕터 2 클리어 후 해금',claim:()=>{if(open72())claimAll72()}},
      {k:'unlock36',n:UNLOCK36.filter(ready36).length,desc:'콘텐츠 개방 보상',claim:()=>claimAll36()},
      {k:'tasks10',n:SOURCE10.tasks.filter(taskReady10).length,desc:'전투 단계 클리어 보상',claim:()=>claimAll25()},
      {k:'beginner30',n:eventRows931().filter(r=>r.ready).length,desc:beginnerOpen30()?'계정 생성 '+age30()+'일차':age30()>7?'이벤트 기간 종료':'챕터 5 첫 도전 후 해금',claim:()=>claimBeginnerAll30()},
      {k:'daily26',n:dailyRows931().filter(r=>r.ready).length,desc:'활약도 '+daily26().points+' / '+SOURCE26.active.Limit,claim:claimDaily931},
      {k:'patrol',n:patrolRows931().filter(r=>r.ready).length,desc:patrolOpen9()?'누적 '+Math.floor(account.patrol9.elapsed/60000)+'분':'순찰 해금 후 이용 가능',claim:()=>claimPatrol9(),loot:patrolOpen9()?patrolPreview9():[]},
      {k:'ending77',n:countReady77(),desc:'챕터 '+count77()+' / 15 · 최종 도전',claim:()=>claimAll77()},
      {k:'box11',n:null,desc:'보유 상자는 직접 개봉'}
    ];
  }
  window.__LWRewardRows40=questRows;
  window.__LWRewardReady37=()=>questRows().reduce((a,r)=>a+(r.n||0),0);
  function rewardHead(fixed,title,subtitle,n,claim,render){
    const head=el('div','rwHero'),info=el('div'),count=el('div','rwCount');
    info.append(el('strong','',title),el('small','',subtitle));count.append(el('div','',String(n)),el('small','','수령 가능'));head.append(info,count);fixed.append(head,button('모든 보상 받기 ('+n+')',()=>takeRewards(claim,render),!n||saveBlocked96,'rwAll rwGold'));
  }
  function quests(){
    const {fixed,sc}=frame('uxquests125','보상 센터'),rows=questRows(),n=rows.reduce((a,r)=>a+(r.n||0),0);
    rewardHead(fixed,'보상 센터','출석부터 최종 도전까지 · 상자는 별도 개봉',n,()=>{for(const r of questRows())if(r.n>0&&r.claim)r.claim()},quests);
    const filters=el('div','ux125tabs');
    for(const [v,t] of [['all','전체'],['ready','수령 가능'],['other','대기 · 상자']])filters.append(button(t,()=>{rewardFilter=v;sc.scrollTop=0;quests()},false,v===rewardFilter?'on':''));fixed.append(filters);
    const list=rows.filter(r=>rewardFilter==='all'||(rewardFilter==='ready'?r.n>0:!(r.n>0)));
    for(const r of list){
      const row=el('div','rwCard'+(r.n>0?' ready':'')),info=el('div','rwInfo'),actions=el('div','rwButtons');
      const art=img('assets/menus095/'+rwArt[r.k]+'.webp','rwArt');art.loading='lazy';
      info.append(el('strong','',rwNames[r.k]),el('small','',r.desc),el('span','rwStatus',r.n===null?'별도 화면에서 수령':r.n>0?'● 수령 가능 '+r.n+'개':'현재 수령할 보상 없음'));
      actions.append(button('상세 보기',()=>showFeatures(r.k)),button(r.n===null?'별도 수령':'바로 받기 ('+r.n+')',()=>takeRewards(r.claim,quests),!(r.n>0)||saveBlocked96,'rwGold'));
      if(r.n===null){actions.lastChild.disabled=false;actions.lastChild.onclick=()=>showFeatures(r.k)}
      row.append(art,info);if(r.loot?.length)row.append(rewardLoot(r.loot));row.append(actions);sc.append(row);
    }
    if(!list.length)sc.append(el('div','rwEmpty','현재 수령 가능한 보상이 없습니다.'));
    restore('uxquests125',sc);
  }
  function detailRows(k){
    if(k==='mission34'){
      const current=nextMission34();
      return MISSIONS34.map(q=>{const done=!!account.missions34.claims[q.id],isCurrent=q===current,progress=isCurrent&&account.cleared[1]?missionProgress34(q):null;return {title:q.name,done,ready:!!account.cleared[1]&&readyMission34(q),desc:done?'수령 완료':!account.cleared[1]?'챕터 1 클리어 후 해금':!isCurrent?'선행 임무 필요':progress===null?'준비 중인 콘텐츠':Math.min(progress,q.goal)+' / '+q.goal,p:progress,g:q.goal,loot:q.reward,claim:()=>claimMission34(q.id),go:isCurrent&&(q.type===7?()=>showFeatures('skill11'):[6,37].includes(q.type)?()=>{view('home');renderHome()}:null)}})
    }
    if(k==='tutorial69'){sync69();return TUTORIAL69.map(q=>({title:q.title,desc:q.desc+(q.id==='equip'?' ('+equipped69()+'/6)':''),done:!!account.tutorial69.claims[q.id],ready:ready69(q.id),loot:reward69(q.id),claim:()=>claim69(q.id),go:!['equip','draw','upgrade'].includes(q.id)||unlocked6(2)?()=>action69(q):null}))}
    if(k==='economy72'){
      if(!open72())return [];const e=sync72(),p=rewardPeriod;
      if(p==='achievement')return ACH72.map(q=>({title:q.title,p:q.value(),g:q.goal,done:!!e.ach[q.id],ready:ready72(p,q.id),loot:[[10002,q.reward]],claim:()=>claim72(p,q.id)}));
      return (p==='daily'?[...DAILY72,task72('daily','bonus')]:WEEK72).map(q=>({title:q[1],p:taskProgress72(p,q[0]),g:q[2],done:!!e[p].claims[q[0]],ready:ready72(p,q[0]),desc:unlockedTask72(q[0])?'':'콘텐츠 잠금',loot:[[10002,q[3]]],claim:()=>claim72(p,q[0]),go:unlockedTask72(q[0])?({main:()=>{view('home');renderHome()},tower:()=>menu70(),raid:()=>menu71()})[q[0]]:null}))
    }
    if(k==='early25')return earlyRows935();
    if(k==='ending77')return endingRows935();
    if(k==='daily26')return dailyRows931();
    if(k==='beginner30')return eventRows931();
    if(k==='patrol')return patrolRows931();
    if(k==='unlock36')return UNLOCK36.map(q=>({title:q.name,done:!!account.unlockRewards36[q.id],ready:ready36(q),desc:'콘텐츠 해금 시 수령',loot:q.reward,claim:()=>claim36(q.id)}));
    if(k==='tasks10'){const ch=currentChapter().ID;return SOURCE10.tasks.filter(q=>taskReady10(q)||q.chapter===ch).map(q=>({title:'챕터 '+q.chapter+' · '+q.night+'박 생존',done:!!account.taskClaims10[q.id],ready:taskReady10(q),loot:q.reward,claim:()=>claimTask10(q.id)}))}
    return [];
  }
  function detail(k){
    if(k==='beginner30'){logDay30();saveAccount()}
    const render=()=>detail(k),{fixed,sc}=frame(k,rwNames[k]),rows=detailRows(k),group=questRows().find(r=>r.k===k),n=rows.filter(r=>r.ready).length;
    sc.classList.add('rwDetail935');if(k==='early25')calendar946(sc);
    rewardHeader936(fixed,k,k==='economy72'?(rewardPeriod==='daily'?'매일 00:00 KST 초기화':rewardPeriod==='weekly'?'월요일 00:00 KST 초기화':'영구 업적'):group.desc,n,()=>{if(k==='economy72'){for(const r of detailRows(k))if(r.ready)r.claim()}else group.claim()},render);
    rewardNav936(k);
    if(k==='economy72'){const tabs=el('div','ux125tabs');for(const [v,t] of [['daily','일일'],['weekly','주간'],['achievement','업적']]){const count=v==='achievement'?ACH72.filter(q=>ready72(v,q.id)).length:(v==='daily'?[...DAILY72,task72('daily','bonus')]:WEEK72).filter(q=>ready72(v,q[0])).length;const b=button('',()=>{rewardPeriod=v;sc.scrollTop=0;render()},false,v===rewardPeriod?'on':'');b.append(el('span','',t));if(count)b.append(el('strong','periodCount115',String(count)));b.setAttribute('aria-label',t+' · 수령 가능 '+count+'개');b.setAttribute('aria-pressed',String(v===rewardPeriod));tabs.append(b)}fixed.append(tabs)}
    if(k==='tutorial69'&&account.tutorial69.claims.unlock)fixed.append(button('빈 칸에 지원 장비 착용',()=>act(()=>fill69(),render),equipped69()===6||saveBlocked96));
    const list=rows.filter(r=>!r.done||rewardDone).sort((a,b)=>Number(b.ready)-Number(a.ready)||Number(a.done)-Number(b.done));
    for(const r of list){
      const row=el('div','rwCard'+(r.ready?' ready':'')),info=el('div','rwInfo'),actions=el('div','rwButtons');
      info.append(el('strong','',r.title),el('span','rwStatus',r.done?'✓ 수령 완료':r.ready?'● 수령 가능':r.desc||'진행 중'));
      if(Number.isFinite(r.p)&&r.g>0){const bar=el('div','rwProgress'),fill=el('i');fill.style.width=Math.max(0,Math.min(100,100*r.p/r.g))+'%';bar.append(fill);info.append(bar,el('small','',number51(Math.min(r.p,r.g))+' / '+number51(r.g)))}
      else if(r.desc&&r.ready)info.append(el('small','',r.desc));
      row.append(info,rewardLoot(r.loot));
      if(r.ready)actions.append(button('받기',()=>takeRewards(r.claim,render),saveBlocked96,'rwGold'));
      else if(r.go&&!r.done)actions.append(button('바로 이동',r.go));
      else actions.append(el('span','rwDetailState935',r.done?'✓ 완료':'진행 중'));
      actions.style.gridTemplateColumns='1fr';
      row.append(actions);sc.append(row);
    }
    if(!list.length)sc.append(el('div','rwEmpty',k==='economy72'&&!open72()?'챕터 2 클리어 후 해금됩니다.':group.desc||'표시할 임무가 없습니다.'));
    const done=rows.filter(r=>r.done).length;if(done)sc.append(button((rewardDone?'완료 항목 접기':'완료 항목 보기')+' ('+done+')',()=>{rewardDone=!rewardDone;render()},false,'rwDoneToggle'));
    restore(k,sc);
  }
  function open(k,render){try{return render()}catch(e){console.error('Lastwall UX',k,e);viewEl.classList.remove('ux125');active='';return k==='uxquests125'?originalShow('mission34'):originalShow(k)}}
  const rewardDetails=new Set(['mission34','tutorial69','economy72','unlock36','tasks10','beginner30','daily26','patrol','early25','ending77']);
  showFeatures=function(k){if(k==='gear')return open(k,gear);if(k==='heroes')return open(k,heroes);if(k==='uxquests125')return open(k,quests);if(rewardDetails.has(k))return open(k,()=>detail(k));return originalShow(k)};
  // Existing buttons that reference these named menus at click time also use the new view.
  const oldMission=missionMenu34,oldTutorial=menu69,oldEconomy=menu72,oldUnlock=rewardMenu36;
  function safeDetail(k,old){try{return detail(k)}catch(e){console.error('Reward detail',k,e);return old()}}
  missionMenu34=()=>safeDetail('mission34',oldMission);menu69=()=>safeDetail('tutorial69',oldTutorial);menu72=()=>safeDetail('economy72',oldEconomy);rewardMenu36=()=>safeDetail('unlock36',oldUnlock);
  for(const [id,k] of [['navMission34','mission34'],['navTutorial69','tutorial69'],['navEconomy72','economy72']]){const b=$(id);if(b)b.onclick=()=>showFeatures(k)};
  hero88=function(){return open('heroes',heroes)};
  function homeLinks(){
    const box=$('homeActions88');if(!box||box.dataset.ux934==='1'&&box.querySelector('.ux125shortcut'))return;
    const old=[...box.children],oldReward=old.find(b=>/^보상(?:\s|$)/.test(b.textContent.trim()));
    const reward=button('보상 센터',()=>showFeatures('uxquests125'),false,'ux125shortcut');
    const gear=button('장비',()=>showFeatures('gear'),false,'ux125shortcut'),heroes=button('영웅',()=>showFeatures('heroes'),false,'ux125shortcut');
    gear.dataset.icon934='gear';heroes.dataset.icon934='heroes';reward.dataset.icon934='reward';
    for(const b of old){
      const t=b.textContent.trim();if(b===oldReward||t==='장비 · 영웅'){b.remove();continue}
      b.dataset.icon934=t==='순찰'?'patrol':t==='챕터 보상'?'reward':t==='진행 목표'?'guide':t==='도전 콘텐츠'?'challenge':'more';
    }
    box.prepend(gear,heroes,reward);box.dataset.ux934='1';
  }
  home88=function(){const r=originalHome();homeLinks();return r};homeLinks();


  // v0.93.7: true independent scrolling, compact cards and progressive disclosure.
  const stableCss=el('style');stableCss.id='lastwallStable933';stableCss.textContent=
    '#lobby #featureView:not([hidden]),#lobby #listView:not([hidden]){display:flex!important;flex-direction:column;min-height:0;overflow:hidden!important;gap:4px}'+
    '#lobby #featureView[hidden],#lobby #listView[hidden]{display:none!important}'+
    '#lobby #featureView>.row:first-child,#lobby #listView>.row:first-child{position:relative!important;top:auto!important;flex:0 0 auto;min-height:40px;margin:0!important;padding:4px 5px!important;z-index:6;gap:5px}'+
    '#lobby #featureView>.row:first-child{background-image:linear-gradient(90deg,#17232cf5 20%,#17232cb0 65%,#17232c80),var(--menuArt,url("assets/workshop.webp"))!important;background-size:cover!important;background-position:center 40%!important}'+
    '#lobby #featureView>.row:first-child h3{margin:0!important;overflow-wrap:anywhere}'+
    '#lobby #featureView:not(.ux125) #featureBody{display:flex;flex-direction:column;flex:1 1 0;min-height:0;overflow:hidden!important;gap:5px;padding:0!important}'+
    '#lobby #featureBody>.menuBanner095,#lobby #featureBody>.growthHint95,#lobby #featureBody>.taskControl88{display:none!important}'+
    '#featureBody>.compactTop933,#featureBody>.compactBottom933{flex:0 0 auto;display:grid;gap:4px;min-width:0;background:#182833;position:relative;z-index:1}'+
    '#featureBody>.compactTop933{max-height:55%;overflow:auto;overscroll-behavior:contain;scrollbar-width:thin}'+
    '#featureBody>.compactList933{flex:1 1 0;min-height:0;overflow-y:auto;overflow-x:hidden;overscroll-behavior:contain;scrollbar-gutter:stable;touch-action:pan-y;padding:1px 3px 5px 0;isolation:isolate;contain:paint}'+
    '#featureBody>.compactList933:focus-visible{outline:2px solid #d3b87d;outline-offset:-2px}'+
    '#featureBody .compactTop933:empty,#featureBody .compactBottom933:empty{display:none}'+
    '#featureBody .compactTop933>*,#featureBody .compactBottom933>*{margin:0!important;position:static!important}'+
    '#featureBody .compactTop933 .feature{min-height:0;padding:5px 7px!important;background:#21343e;border:1px solid #526773;border-radius:7px}'+
    '#featureBody .compactTop933 .feature>img{width:25px;height:25px;object-fit:contain}'+
    '#featureBody .compactTop933 .feature>small{font-size:11px;line-height:1.3}'+
    '#featureBody .compactTop933 button{min-height:34px!important;padding:4px 7px;font-size:12px;margin:2px!important}'+
    '#featureBody .compactTop933 .row{gap:4px;display:flex;align-items:center}'+
    '#featureBody .compactTop933 .row>button{flex:1 1 0}'+
    '#featureBody .compactTop933 #taskFilter98{position:static!important;padding:0}'+
    '#featureBody .compactTabs933{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:4px}'+
    '#featureBody .compactTabs933 button{margin:0!important;min-width:0;font-size:11px;padding:5px 2px}'+
    '#featureBody .compactTabs933 button.on{background:#6b5434;border-color:#dfbd7c;color:#fff1c9}'+
    '#featureBody .compactList933>.feature,#featureBody .compactList933>.gearCard51,#featureBody .compactList933>.tutrow69{margin:0 0 5px!important;padding:7px!important;border-radius:7px;min-width:0}'+
    '#featureBody .compactList933 .feature small,#featureBody .compactList933 .gearCard51 small,#featureBody .compactList933 .tutrow69 small{font-size:11px;line-height:1.35;overflow-wrap:anywhere}'+
    '#featureBody .compactList933 button{min-height:36px}'+
    '#featureBody .compactList933 .feature>button:only-of-type,#featureBody .compactList933 .gearCard51>button:only-of-type{min-height:35px;padding:5px 7px;font-size:11px}'+
    '#featureBody .compactList933>.compactGrid933{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:5px;align-content:start}'+
    '#featureBody .compactGrid933>*{min-width:0;margin:0!important;border:1px solid #536775;border-radius:7px;padding:7px!important;background:#20313c}'+
    '#featureBody .compactGrid933>.feature,#featureBody .compactGrid933>.gearCard51,#featureBody .compactGrid933>.tutrow69,#featureBody .compactGrid933>.towerTile933{display:flex!important;flex-direction:column;align-items:stretch;gap:4px}'+
    '#featureBody .compactGrid933 .feature img{float:none!important;width:35px;height:35px;margin:0!important;object-fit:contain}'+
    '#featureBody .compactGrid933 .feature b,#featureBody .compactGrid933 strong{font-size:12px;line-height:1.3;overflow-wrap:anywhere;color:#f1dab2}'+
    '#featureBody .compactGrid933 .feature>button,#featureBody .compactGrid933 .gearCard51>button,#featureBody .compactGrid933 .towerTile933>button{width:100%;max-width:none!important;margin:auto 0 0!important;min-height:34px;padding:4px;font-size:11px;white-space:normal}'+
    '#featureBody .compactGrid933 .towerTile933.ready933{border-color:#c9aa6b;background:#393b30}'+
    '#featureBody .compactGrid933 .towerTile933.done933{border-color:#638c76}'+
    '#featureBody .compactGrid933 .towerTile933 small{display:block;font-size:11px;line-height:1.3}'+
    '#featureBody #exchange73{display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr));gap:5px;padding:6px!important}'+
    '#featureBody #exchange73>:not(.tutrow69){grid-column:1/-1;margin:0!important}'+
    '#featureBody #exchange73>.tutrow69{display:flex!important;flex-direction:column;align-items:stretch;gap:4px;padding:6px!important;margin:0!important;min-width:0;background:#223640;border-radius:7px}'+
    '#featureBody #exchange73>.tutrow69 strong{font-size:12px;line-height:1.3}'+
    '#featureBody #exchange73>.tutrow69 small{font-size:11px;line-height:1.25}'+
    '#featureBody #exchange73>.tutrow69 button{width:100%;min-height:34px;padding:4px 2px;font-size:11px;margin:0!important}'+
    '#featureBody .compactFold933{border:1px solid #425b67;border-radius:7px;margin:5px 0;background:#1b2b36;padding:4px 7px}'+
    '#featureBody .compactFold933 summary{font-size:12px;min-height:28px;cursor:pointer;color:#d1c3a4;padding:5px 0}'+
    '#featureBody .compactFold933>.feature{margin:0!important;border:none!important;box-shadow:none!important;padding:4px 0!important}'+
    '#featureBody .compactList933 [hidden],#featureBody .compactTop933 [hidden],#featureBody .compactBottom933 [hidden]{display:none!important}'+
    '#lobby #listView>.row,#lobby #listView>#chapterJump96{flex:0 0 auto;position:relative!important;top:auto!important}'+
    '#lobby #listView>#catalog{flex:1 1 0;min-height:0;overflow-y:auto;overflow-x:hidden;overscroll-behavior:contain;scrollbar-gutter:stable}'+
    '#featureView.ux125 .rwHero{min-height:50px;padding:6px 9px}#featureView.ux125 .rwArt{height:60px;width:60px}#featureView.ux125 .rwCard{grid-template-columns:60px minmax(0,1fr);gap:5px;padding:6px;margin-bottom:5px}'+
    '#featureView.ux125 .rwButtons button,#featureView.ux125 .rwAll{min-height:34px}#featureView.ux125 .rwInfo{gap:2px}'+
    '@media(max-width:390px){#featureBody #exchange73{grid-template-columns:repeat(2,minmax(0,1fr))}#featureBody .compactGrid933>*{padding:5px!important}}'+
    '@media(max-height:680px){#featureBody>.compactTop933{max-height:48%}#lobby #featureView>.row:first-child,#lobby #listView>.row:first-child{min-height:34px;padding:2px 4px!important}#featureView.ux125 #featureBody>.ux125fixed{max-height:60%;overflow-y:auto;overscroll-behavior:contain}#featureView.ux125 .ux125scroll{min-height:48px}}';
  document.head.append(stableCss);
  const legacyPositions933=new Map();
  let legacyKey933='',supplyTab933='exchange',pending933=null,queued933=false,layout933=null;
  const title933=e=>e.querySelector(':scope > b,:scope > strong')?.textContent?.trim()||'';
  const supplyTabs933=[['exchange','재료 교환'],['draw','장비 보급'],['buy','확정 구매'],['merge','합성']];
  function classifySupply933(e,section){
    const t=title933(e);
    if(e.id==='exchange73')return ['exchange',section];
    if(e.id==='upgradeBudget92'||/^초반 성장 지원/.test(t)||/^보유 다이아/.test(t)||e.matches('button')&&/장비 착용|장비 강화 화면/.test(e.textContent))return ['common',section];
    if(/^초급 |^고급 |^보급 확률/.test(t))section='draw';
    if(/^부위·등급 확정 구매/.test(t))section='buy';
    if(/^합성 \/ 승급/.test(t))section='merge';
    if(/^최근 결과|^장비 성장 기록/.test(t))return ['common',section];
    return [section,section];
  }
  function pin933(kind,e){
    const t=title933(e);
    if(e.matches('#taskFilter98,.bagFilters91,.bagGrade91,.filter88'))return 'top';
    if(kind==='bag'&&e.matches('.page88'))return 'bottom';
    if(kind==='eng11'&&/^건물 영구 성장/.test(t))return 'top';
    if(kind==='skill11'&&/^스킬 조각으로 영구 강화/.test(t))return 'top';
    if(kind==='tower70'&&(e.matches('button')&&/^완료층/.test(e.textContent.trim())||/^최고 기록|^현재 전투 능력/.test(t)||e.matches('button')&&/^(최고 기록 다음|최종층 다시 도전)/.test(e.textContent.trim())||e.matches('.row')&&[...e.querySelectorAll('button')].some(b=>b.textContent.trim()==='이전')&&[...e.querySelectorAll('button')].some(b=>b.textContent.trim()==='다음')))return 'top';
    if(kind==='raid71'&&/^오늘 반복 보상/.test(t))return 'top';
    if(kind==='box11'&&/^보유 보상 개봉/.test(t))return 'top';
    if(kind==='gear68'&&/^보유 다이아/.test(t))return 'top';
    if(e.matches('.gearTabs51')||e.matches('.row')&&e.querySelector('button.active,button.on124')&&e.querySelectorAll('button').length>=2)return 'top';
    if(kind==='break'&&/^장비 분해/.test(t))return 'top';
    if(kind==='shop'&&/^체력 보급/.test(t))return 'top';
    return 'list';
  }
  function compactInfo933(e){
    if(e.dataset.short933)return;
    const small=e.querySelector(':scope > small');
    if(!small||small.textContent.length<43)return;
    const full=small.textContent;
    small.hidden=true;
    const help=button('ⓘ 안내',()=>window.__LWInfo40(title933(e)+'\n\n'+full),false,'compactHelp933');
    e.append(help);e.dataset.short933='1';
  }
  function fold933(e){
    if(!e.matches('.feature')||e.querySelector('button,input,select,a'))return e;
    const t=title933(e);
    if(!/보급 확률|성장 콘텐츠 안내|전투 안내|장비 성장 기록|다이아 수급 안내|진행 순서|^최근 결과|^최근 도전|^최근 레이드|^최고 피해 기록 보상|^합성 \/ 승급/.test(t))return e;
    const d=el('details','compactFold933');d.append(el('summary','',t),e);return d;
  }
  function saveScroll933(){
    if(layout933?.sc.isConnected&&!viewEl.classList.contains('ux125'))legacyPositions933.set(legacyKey933+(legacyKey933==='gear68'?':'+supplyTab933:''),layout933.sc.scrollTop);
  }
  function supplyFilter933(){
    if(!layout933||legacyKey933!=='gear68')return;
    for(const n of layout933.sc.querySelectorAll('[data-supply933]'))n.hidden=n.dataset.supply933!=='common'&&n.dataset.supply933!==supplyTab933;
    for(const b of layout933.tabs?.children||[]){const on=b.dataset.tab933===supplyTab933;b.classList.toggle('on',on);b.setAttribute('aria-pressed',String(on))}
    if(layout933.slotSelect)layout933.slotSelect.parentElement.hidden=!['buy','merge'].includes(supplyTab933);
  }
  function compact933(){
    if(viewEl.hidden||viewEl.classList.contains('ux125')){layout933=null;return}
    const kind=legacyKey933||featureKind6||root.dataset.kind124;
    if(!root.children.length)return;
    const fresh=!layout933||!layout933.sc.isConnected||layout933.kind!==kind;
    if(fresh){
      const top=el('div','compactTop933'),sc=el('div','compactList933'),bottom=el('div','compactBottom933');
      sc.tabIndex=0;sc.setAttribute('aria-label','메뉴 목록 스크롤 영역');
      layout933={kind,top,sc,bottom,grid:null,tabs:null,section:'draw'};
      root.append(top,sc,bottom);
      sc.addEventListener('scroll',saveScroll933,{passive:true});
      if(kind==='gear68'&&unlocked6(2)){
        const tabs=el('div','compactTabs933');layout933.tabs=tabs;
        for(const [v,t] of supplyTabs933){const b=button(t,()=>{saveScroll933();supplyTab933=v;pref936('supply',v);supplyFilter933();sc.scrollTop=legacyPositions933.get('gear68:'+v)||0});b.dataset.tab933=v;tabs.append(b)}top.append(tabs);
        if(typeof slot68!=='undefined'&&typeof menu68==='function'){
          const label=el('label','ux934Slot','장비 부위'),select=el('select');select.setAttribute('aria-label','구매 및 합성 장비 부위');
          for(const k of slots){const o=el('option','',slotNames6[k]);o.value=String(k);select.append(o)}select.value=String(slot68);
          select.onchange=()=>{slot68=+select.value;menu68()};label.append(select);top.append(label);layout933.slotSelect=select;
        }
      }
    }
    const L=layout933;
    for(const e of [...root.children]){
      if(e===L.top||e===L.sc||e===L.bottom||e.matches('.menuBanner095,.growthHint95,.taskControl88,.nav937'))continue;
      let where=pin933(kind,e);
      if(where==='top'){
        if(kind==='tower70'&&/^최고 기록/.test(title933(e)))compactInfo933(e);
        if(['eng11','skill11','raid71','box11'].includes(kind))compactInfo933(e);
        if(L.tabs)L.top.insertBefore(e,L.tabs);else L.top.append(e);
        continue;
      }
      if(where==='bottom'){L.bottom.append(e);continue}
      let group=false;
      if(kind==='tower70'&&e.matches('.tutrow69')){
        const done=e.classList.contains('done69'),ready=e.classList.contains('ready69');
        e.classList.add('towerTile933');
        if(done)e.classList.add('done933');if(ready)e.classList.add('ready933');group=true;
      }
      if(['eng11','skill11'].includes(kind)&&e.matches('.feature')&&e.querySelector('button'))group=true;
      if(kind==='raid71'&&e.matches('.gearCard51')&&e.querySelector('button'))group=true;
      if(['weapons','box11','features','star16','awake17','explore12','extreme12','money12','shop'].includes(kind)&&e.matches('.feature,.gearCard51')&&e.querySelectorAll('button').length===1&&!e.querySelector('input,select,textarea,.row,.gearTabs51')&&e.textContent.length<230)group=true;
      if(group){
        if(!L.grid){L.grid=el('div','compactGrid933');L.sc.append(L.grid)}
        L.grid.append(e);
      }else{
        L.grid=null;
        const n=fold933(e);
        if(kind==='gear68'){
          const [tab,next]=classifySupply933(e,L.section);L.section=next;n.dataset.supply933=tab;
          if(L.slotSelect&&tab==='buy'){const old=e.querySelector('.gearTabs51');if(old)old.hidden=true}
          if(e.id==='exchange73'){const d=e.querySelector(':scope > small');if(d&&!d.dataset.ux934){const m=d.textContent.match(/120 다이아.*?→\s*(.*)/);if(m){d.title=d.textContent;d.textContent='120 ◆ · '+m[1];d.dataset.ux934='1'}}}
        }
        L.sc.append(n);
      }
    }
    if(kind==='gear68')supplyFilter933();
    if(fresh&&pending933!==null){L.sc.scrollTop=pending933;pending933=null}
    if(typeof enhanceLegacy937==='function')enhanceLegacy937(L);
  }
  function schedule933(){
    if(queued933)return;queued933=true;queueMicrotask(()=>{queued933=false;compact933()});
  }
  const priorHeader933=featureHeader9;
  featureHeader9=function(k,t){
    saveScroll933();layout933=null;legacyKey933=k;pending933=legacyPositions933.get(k+(k==='gear68'?':'+supplyTab933:''))||0;
    const next=priorHeader933(k,t);schedule933();return next;
  };
  new MutationObserver(schedule933).observe(root,{childList:true,subtree:true});
  schedule933();
  const unified934=el('style');unified934.id='lastwallUnified934';unified934.textContent=`
#lobby{--ux-bg:#1e3039;--ux-card:#263943;--ux-border:#50626a;--ux-ink:#f3e8d3;--ux-gold:#deb977}
#lobby #featureView>.row:first-child,#lobby #listView>.row:first-child{border-radius:8px;border:1px solid var(--ux-border);min-height:42px;box-shadow:none!important;flex:none}
#lobby #featureTitle{font-size:17px;line-height:1.3;letter-spacing:-.025em}
#lobby #closeFeature,#lobby #closeList{min-width:64px;min-height:38px;padding:5px 9px!important}
#lobby #featureBody{font-size:13px;color:var(--ux-ink)}
#lobby #featureBody button,#lobby #homeActions88 button,#lobby #navShelf86 button{border-radius:7px;min-width:0;line-height:1.3;white-space:normal;word-break:keep-all;overflow-wrap:anywhere;box-shadow:none}
#lobby #featureBody button:not(:disabled):focus-visible{outline:2px solid var(--ux-gold);outline-offset:-2px}
#lobby #featureBody button:disabled{opacity:.6;cursor:default}
#lobby #featureBody button.ux934Primary:not(:disabled){background:linear-gradient(#d4b176,#ac8149)!important;color:#211a13!important;border-color:#e3c792!important;font-weight:750}
#lobby #featureBody button.ux934Danger:not(:disabled){border-color:#b87971!important;color:#f6c5bd}
#lobby #featureBody .ux125tabs button,#lobby #featureBody .compactTabs933 button,#lobby #featureBody .bagFilters91 button,#lobby #featureBody #taskFilter98 button,#lobby #featureBody .gearTabs51 button{min-height:37px;border-radius:6px;font-size:12px}
#lobby #featureBody :is(.ux125tabs,.compactTabs933,.bagFilters91,#taskFilter98,.gearTabs51) button:is(.on,.active,[aria-pressed="true"]){background:#5c4b34!important;border-color:#c7a66c!important;color:#fff0cf!important}
#lobby #featureBody .compactTop933{max-height:48%;overscroll-behavior:contain;scrollbar-gutter:auto;padding:0 2px 2px 0}
#lobby #featureBody .compactList933,#lobby #featureBody .ux125scroll,#lobby #catalog{scrollbar-width:thin;scrollbar-color:#60727a #17242d;overscroll-behavior:contain}
#lobby #featureBody .compactList933>.compactGrid933{grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;margin-bottom:6px}
#lobby #featureBody .compactGrid933>*{background:var(--ux-card);border-color:var(--ux-border);box-shadow:none!important;padding:7px!important}
#lobby #featureBody .compactGrid933>.towerTile933{display:flex!important;min-height:82px}
#lobby #featureBody .compactGrid933>.towerTile933[hidden]{display:none!important}
#lobby #featureBody .compactGrid933 .towerTile933>div{flex:1}
#lobby #featureBody .compactGrid933 .towerTile933>button{max-width:none;width:100%;min-height:34px}
#lobby #featureBody .compactList933 .compactFold933{box-shadow:none;border-color:#41535c}
#lobby #featureBody .compactHelp933{min-height:30px!important;font-size:11px!important;color:#d3c3a6}
#lobby #featureBody .ux934Slot{display:flex;align-items:center;gap:8px;padding:3px 5px;font-size:12px;color:var(--ux-ink)}
#lobby #featureBody .ux934Slot select{flex:1;min-height:36px;min-width:0;font-size:13px}
#lobby #featureBody .ux934Slot[hidden]{display:none!important}
#lobby #homeActions88{grid-template-columns:repeat(3,minmax(0,1fr))!important;gap:5px}
#lobby #homeActions88 button{min-height:44px!important;padding:5px 3px!important;font-size:12px;background:#253842;border-color:#536873}
#lobby #homeActions88 button:before{width:22px;height:22px;margin-right:4px;background-image:none}
#lobby #homeActions88 button[data-icon934="gear"]:before{background-image:url('assets/workshop.webp')}
#lobby #homeActions88 button[data-icon934="heroes"]:before{background-image:url('assets/menus095/command.webp')}
#lobby #homeActions88 button[data-icon934="reward"]:before{background-image:url('assets/reward.webp')}
#lobby #homeActions88 button[data-icon934="patrol"]:before{background-image:url('assets/patrol.webp')}
#lobby #homeActions88 button[data-icon934="challenge"]:before{background-image:url('assets/challenge.webp')}
#lobby #homeActions88 button[data-icon934="guide"]:before{background-image:url('assets/more.webp')}
#lobby #homeActions88 button[data-icon934="more"]:before{background-image:url('assets/more.webp')}
#lobby #homeActions88 button.ready88{border-color:#e9bc74!important;background:#685032!important}
#lobby #navShelf86{gap:6px!important;padding:7px!important;background:#1b2d36!important}
#lobby #navShelf86 button{min-height:42px!important;font-size:12px!important;padding:6px 8px!important}
#lobby #featureBody .rwCard{border-color:var(--ux-border);box-shadow:none}
#lobby #featureBody .rwCard.ready{border-color:#b99a61}
@media(max-height:650px){#lobby #homeActions88 button{min-height:36px!important;font-size:11px}#lobby #homeActions88 button:before{width:18px;height:18px}#lobby #featureBody .compactTop933{max-height:44%}#lobby #featureView>.row:first-child,#lobby #listView>.row:first-child{min-height:36px}#lobby #featureBody .compactGrid933>.towerTile933{min-height:72px}}
@media(max-width:350px){#lobby #featureBody .compactList933>.compactGrid933{grid-template-columns:1fr}#lobby #homeActions88 button{font-size:11px}}
`;document.head.append(unified934);
  function actionRole934(t){
    t=t.trim();
    if(/초기화|삭제|분해|포기|해제/.test(t))return 'danger';
    if(/^(?:받기|보상 받기|모든 보상 받기|일괄 수령|수령 가능한|수령 가능.*받기|전체 수령|보상 수령|바로 받기|완료 임무 일괄 수령|추천 착용|착용|출전|강화|일괄 강화|해금|구매|확정 구매|합성하기|보급 받기|레이드 도전|최고 기록 다음|최종층 다시 도전|도전|재도전)(?:$|[\s(+·])/u.test(t))return 'primary';
    return '';
  }
  function normalize934(){
    if(viewEl.hidden)return;
    for(const b of root.querySelectorAll('button')){
      if(b.closest('.ux125tabs,.compactTabs933,.bagFilters91,#taskFilter98,.gearTabs51,.ux125grid,.ux125slots'))continue;
      const role=actionRole934(b.textContent);
      b.classList.toggle('ux934Primary',role==='primary');b.classList.toggle('ux934Danger',role==='danger');
    }
  }
  let normQueued934=false;
  const queue934=()=>{if(normQueued934)return;normQueued934=true;queueMicrotask(()=>{normQueued934=false;normalize934()})};
  new MutationObserver(queue934).observe(root,{childList:true,subtree:true,characterData:true});
  queue934();
  const polish935=el('style');polish935.textContent=`
#lobby #featureBody .rwDetail935 .rwCard{grid-template-columns:minmax(0,1fr) 76px;gap:4px 7px;align-items:center;padding:8px}
#lobby #featureBody .rwDetail935 .rwInfo{grid-column:1}
#lobby #featureBody .rwDetail935 .rwLoot{grid-column:1;grid-row:2}
#lobby #featureBody .rwDetail935 .rwButtons{grid-column:2;grid-row:1/3;align-self:stretch;align-content:center}
#lobby #featureBody .rwDetail935 .rwItem{font-size:11px;padding:3px 5px;max-width:100%}
#lobby #featureBody .rwDetail935 .rwItem img{width:23px;height:23px}
#lobby #featureBody .rwDetail935 .rwStatus{font-size:11px;line-height:1.35}
#lobby #featureBody .rwDetailState935{font-size:11px;text-align:center;color:#aebdc6}
#lobby #featureBody .rwDetail935 .rwCard .rwInfo strong{font-size:13px}
#lobby #featureBody .rwDetail935 .rwButtons button{min-height:38px;padding:4px}
#lobby #featureBody .rwDetail935 .rwProgress{height:6px;max-width:210px}
#lobby #featureBody .rwDetail935 .rwLoot:empty{display:none}
@media(min-width:560px){#lobby #featureBody .rwDetail935 .rwCard{grid-template-columns:minmax(0,1fr) minmax(0,.8fr) 82px}#lobby #featureBody .rwDetail935 .rwLoot{grid-column:2;grid-row:1}#lobby #featureBody .rwDetail935 .rwButtons{grid-column:3;grid-row:1}}
`;document.head.append(polish935);


  // v0.93.7: direct reward pages and illustrated single-target challenge selection.
  const rewardCats936=[
    ['economy72','의뢰·업적','command.webp'],['mission34','메인 임무','guide.webp'],
    ['tutorial69','성장 지원','growth.webp'],['tasks10','생존 보상','battle.webp'],
    ['early25','무료·출석','reward.webp'],['beginner30','7일 미션','reward.webp'],
    ['daily26','일일 미션','guide.webp'],['box11','보상 상자','chest.webp'],
    ['unlock36','해금 보상','reward.webp'],['patrol','순찰','patrol.webp'],
    ['ending77','최종 보상','challenge.webp']
  ];
  const pref936=(key,value)=>{
    try{const id=window.__lastwallStorageKey||'wasteland03';const name=id+'.ux936.'+key;
      if(value===undefined)return localStorage.getItem(name);
      localStorage.setItem(name,String(value));}catch(e){return null}
  };
  let rewardLast936=pref936('reward')||'economy72';
  if(!rewardCats936.some(r=>r[0]===rewardLast936))rewardLast936='economy72';
  let towerPick936=0,raidPick936=Number(pref936('raid'))||0,challengeLast936=pref936('challenge')||'tower70';
  const before936=showFeatures,oldTower936=menu70,oldRaid936=menu71;
  function markGroup936(i){if(typeof activeGroup86!=='undefined'){activeGroup86=i;if(shelf86)closeShelf86()}}
  function selectReward936(k){rewardLast936=k;pref936('reward',k);return showFeatures(k)}
  function stepReward936(k,d){const i=rewardCats936.findIndex(r=>r[0]===k);return selectReward936(rewardCats936[(i+d+rewardCats936.length)%rewardCats936.length][0])}
  function rewardNav936(k){
    const nav=el('div','rewardNav936');nav.setAttribute('aria-label','보상 메뉴 선택');
    const rows=questRows();
    const select=el('select');select.setAttribute('aria-label','보상 종류 선택');
    const row=rewardCats936.find(r=>r[0]===k)||rewardCats936[0];nav.append(img('assets/'+(row[2]==='command.webp'?'menus095/command.webp':row[2]),'navArt933',''));
    for(const [key,label] of rewardCats936){const count=rows.find(r=>r.k===key)?.n||0,opt=el('option','',label+(count?' · '+count+'개':''));opt.value=key;select.append(opt)}
    select.value=k;select.onchange=()=>selectReward936(select.value);nav.append(select);
    root.append(nav);
  }
  function claimAll936(){for(const r of questRows())if(r.n>0&&r.claim)r.claim()}
  function rewardHeader936(fixed,k,subtitle,n,claim,render){
    const head=el('div','rewardHead936'),art=rwArt[k]||'reward';
    head.style.backgroundImage='linear-gradient(90deg,#0e192ad9,#182b38a0),url("assets/menus095/'+art+'.webp")';
    const prev=button('‹',()=>stepReward936(k,-1),false,'arrow936'),next=button('›',()=>stepReward936(k,1),false,'arrow936'),info=el('div','rewardInfo936');
    prev.setAttribute('aria-label','이전 보상 메뉴');next.setAttribute('aria-label','다음 보상 메뉴');
    info.append(el('strong','',rwNames[k]),el('small','',subtitle));
    head.append(prev,info,el('span','rewardCount936',n+'개'),next);fixed.append(head);
    const actions=el('div','ux125actions'),total=questRows().reduce((a,r)=>a+(r.n||0),0);
    actions.append(button('현재 받기 ('+n+')',()=>takeRewards(claim,render),!n||saveBlocked96,'rwGold'),button('전체 받기 ('+total+')',()=>takeRewards(claimAll936,render,false,true),!total||saveBlocked96,'rwGold'));fixed.append(actions);
  }
  function boxes936(){
    const {fixed,sc}=frame('box11','보상 상자');
    const rows=[...Object.keys(SOURCE11.packs).map(Number).filter(id=>account.bag[id]>0).map(id=>({id,n:account.bag[id],title:nameItem(id),pack:true,ready:true})),...SOURCE11.boxes.filter(q=>account.bag[q.id]>0).map(q=>({id:q.id,n:account.bag[q.id],title:q.name,loot:q.reward,ready:conditionMet(q.cond)===true}))];
    rewardHeader936(fixed,'box11','보유 상자 '+number51(rows.reduce((a,r)=>a+r.n,0))+'개 · 직접 개봉',0,()=>{},boxes936);fixed.querySelector('.ux125actions button')?.remove();fixed.querySelector('.rewardCount936')?.remove();fixed.querySelector('.rewardHead936')?.classList.add('boxHead115');rewardNav936('box11');
    // The generic reward count excludes optional randomized box openings.
    const grid=el('div','boxGrid936');
    for(const r of rows){const card=el('div','boxTile936');
      card.append(img('assets/chest.webp','',''),el('strong','',r.title),el('small','','보유 '+number51(r.n)+'개'));
      if(r.loot)card.append(rewardLoot(r.loot));
      card.append(button(r.ready?(r.pack?'모두 개봉':'개봉'):'조건 미충족',()=>takeRewards(()=>{lastBox11=(r.pack?openPack11(r.id,Math.min(10000,account.bag[r.id]||0)):openBox11(r.id))||[]},boxes936),!r.ready||saveBlocked96,'rwGold'));grid.append(card)}
    sc.append(rows.length?grid:el('p','rwEmpty','개봉할 보상 상자가 없습니다.'));const route=el('details','challengeHistory936 boxRoute115');route.id='boxRoute80';route.append(el('summary','','레벨 보물상자 획득 안내'));const info=el('div','rwInfo');info.append(el('small','','최초 상자 지급 경로 미확인 · 보유 상자만 개봉 가능'));for(const q of levelBoxRoutes80())info.append(el('small','','Lv. '+q.level+' · '+q.status+(q.count?' ('+q.count+'개)':'')));route.append(info);sc.append(route);sc.append(button('강화 재료 관리',()=>materials81('eng')));restore('box11',sc);
  }
  function challengeTabs936(k,fixed){
    const tabs=el('div','ux125tabs');for(const [id,t] of [['tower70','도전의 탑'],['raid71','보스 레이드']]){
      const b=button(t,()=>showFeatures(id),false,k===id?'on':'');b.setAttribute('aria-pressed',String(k===id));tabs.append(b)
    }tabs.append(button('다른 도전',()=>showFeatures('explore12')));fixed.append(tabs);
  }
  function challengeArt936(bg,portrait,caption){
    const art=el('div','challengeArt936');art.style.backgroundImage='linear-gradient(0deg,#101e2be8,#101e2b18 50%,#101e2b44),url("assets/'+bg+'")';
    if(portrait){const p=img('assets/'+portrait,'challengePortrait936',caption);p.onerror=()=>{p.hidden=true};art.append(p)}
    return art;
  }
  function rewardChip936(title,amount){
    const b=el('div','challengeReward936'),r=el('div','challengeAmount936');r.append(img('assets/diamond.webp','','다이아'),el('strong','',number51(amount)));b.append(el('small','',title),r);return b;
  }
  function detailText936(parent,key,value){const d=el('div','challengeMetric936');d.append(el('small','',key),el('strong','',value));parent.append(d)}
  function tower936(){
    const {fixed,sc}=frame('tower70','도전의 탑');fixed.classList.add('challengeFixed936');
    const p=account.tower70,front=Math.min(TOWER70_MAX,p.best+1);
    if(!floor70(towerPick936))towerPick936=front;
    const n=towerPick936,open=towerOpen70(),gate=towerGate74(n),allowed=canEnter70(n)&&!saveBlocked96;
    const section=el('div','challengePage936'),record=el('div','challengeLine936'),stats=stats6();
    record.append(el('strong','','최고 기록 '+p.best+' / '+TOWER70_MAX+'층'),button('안내',()=>window.__LWInfo40('체력 무료 · 실패/포기 보상 없음\n층별 최초 보상 즉시 지급 · 5층마다 보스\n층마다 방어선·전투 스킬 초기화')));
    fixed.append(record);
    const art=challengeArt936('menus095/tower.webp',null,''),chip=rewardChip936(n<=p.best?'최초 보상 수령 완료':'최초 클리어 보상',reward70(n));
    art.append(chip);const label=el('div','challengeTitle936');label.append(el('strong','',n+'층 · '+TOWER70_NAMES[(n-1)%5]),el('small','',n<=p.best?'클리어 완료':!open?'챕터 2 클리어 후 해금':!gate?'챕터 '+(n<=40?9:11)+' 클리어 필요':n===front?'도전 가능':'이전 층 클리어 필요'));art.append(label);fixed.append(art);
    const nav=el('div','challengeActions936');
    nav.append(button('‹ '+(n>1?(n-1)+'층':'이전'),()=>{towerPick936=n-1;tower936()},n===1),button(allowed?(n<=p.best?n+'층 재도전':n+'층 도전'):'잠금',()=>{if(canEnter70(n)&&!saveBlocked96)enterTower70(n)},!allowed,'rwGold'),button((n<TOWER70_MAX?(n+1)+'층':'다음')+' ›',()=>{towerPick936=n+1;tower936()},n===TOWER70_MAX));fixed.append(nav);
    const metrics=el('div','challengeMetrics936');detailText936(metrics,'공격력',number51(stats[3]));detailText936(metrics,'HP',number51(stats[2]));section.append(metrics);
    const jump=el('div','floorPicker933'),select=el('select');select.setAttribute('aria-label','도전의 탑 층 선택');
    for(let i=1;i<=TOWER70_MAX;i++){const opt=el('option','',i+'층 · '+(i<=p.best?'완료':i===front&&open&&towerGate74(i)?'도전 가능':'잠금'));opt.value=String(i);select.append(opt)}
    select.value=String(n);select.onchange=()=>{towerPick936=Number(select.value);tower936()};jump.append(select,button('현재 도전층',()=>{towerPick936=front;tower936()}));section.prepend(jump);
    if(p.last){const d=el('details','challengeHistory936');d.append(el('summary','','최근 도전 · '+p.last.floor+'층 '+p.last.result),el('small','',p.last.seconds+'초 · '+p.last.kills+' 처치 · 다이아 +'+p.last.diamond));section.append(d)}
    section.append(button('장비 보급소',()=>showFeatures('gear68')));sc.append(section);restore('tower70',sc);
  }
  function raid936(){
    const {fixed,sc}=frame('raid71','보스 레이드');fixed.classList.add('challengeFixed936');
    const l=ledger71(),d=RAID71.find(x=>x.id===raidPick936)||RAID71.find(raidOpen71)||RAID71[0];raidPick936=d.id;
    const idx=RAID71.indexOf(d),r=l.records[d.id],pct=Math.floor(r.best*100/d.hp),allowed=canRaid71(d.id)&&!saveBlocked96;
    const section=el('div','challengePage936'),record=el('div','challengeLine936');
    record.append(el('strong','','오늘 반복 보상 남은 횟수 '+Math.max(0,RAID71_DAILY-l.used)+' / '+RAID71_DAILY+'회'),button('안내',()=>window.__LWInfo40('무료 입장 · 100초 · 10% 이상 피해 시 반복 보상\n25/50/75/100% 최초 기록 보상\n도전 횟수 무제한 · 포기 시 보상 없음\n자정(KST) 반복 보상 초기화')));fixed.append(record);
    const art=challengeArt936('menus095/tower.webp','enemies/'+(15+Math.abs(d.mon)%5)+'.webp',d.name),chip=rewardChip936('최초 보상 최대',d.bonus*5);
    chip.append(el('small','',l.used>=RAID71_DAILY?'오늘 반복 보상 소진':'반복 최대 '+number51(Math.floor(d.daily*1.5))+' / 회'));art.append(chip);
    const label=el('div','challengeTitle936');label.append(el('strong','',d.name),el('small','',raidOpen71(d)?(l.used>=RAID71_DAILY?'도전 가능 · 반복 보상 없음':'도전 가능'):'챕터 '+d.gate+' 클리어 후 해금'));art.append(label);fixed.append(art);
    const nav=el('div','challengeActions936'),select=id=>{raidPick936=id;pref936('raid',id);raid936()};
    nav.append(button('‹ 이전',()=>select(RAID71[idx-1].id),idx===0),button(allowed?'레이드 도전':'잠금',()=>{if(canRaid71(d.id)&&!saveBlocked96)enterRaid71(d.id)},!allowed,'rwGold'),button('다음 ›',()=>select(RAID71[idx+1].id),idx===RAID71.length-1));fixed.append(nav);
    const metrics=el('div','challengeMetrics936');detailText936(metrics,'보스 HP',number51(d.hp));detailText936(metrics,'최고 피해',pct+'%');section.append(metrics);
    const progress=el('div','raidProgress936'),bar=el('div','rwProgress'),fill=el('i');fill.style.width=Math.min(100,Math.max(0,pct))+'%';bar.append(fill);progress.append(bar,el('small','','기록 보상 '+r.claimed.length+'/4 · 25% / 50% / 75% / 100%'));section.append(progress);
    const list=el('div','raidGrid936');for(const x of RAID71){const b=button('',()=>select(x.id),false,'raidTile936'+(x.id===d.id?' on':''));b.setAttribute('aria-pressed',String(x.id===d.id));b.append(img('assets/enemies/'+(15+Math.abs(x.mon)%5)+'.webp','',''),el('strong','',x.name),el('small','',raidOpen71(x)?'도전 가능':'잠금'));list.append(b)}section.append(list);
    if(l.last){const last=el('details','challengeHistory936');last.append(el('summary','','최근 레이드 · '+raidDef71(l.last.id).name),el('small','',l.last.reason+' · 피해 '+l.last.pct+'% · 다이아 +'+l.last.diamond));section.append(last)}
    section.append(button('장비 보급소',()=>showFeatures('gear68')));sc.append(section);restore('raid71',sc);
  }
  // Route the existing menu entry points, including existing named-function buttons.
  function safe936(fn,fallback){try{return fn()}catch(e){console.error('UX936 fallback',e);viewEl.classList.remove('ux125');return fallback()}}
  showFeatures=function(k){
    if(k==='uxquests125'){const rows=questRows();k=rows.find(r=>r.k==='tutorial69'&&r.n>0)?.k||rows.find(r=>r.n>0)?.k||(!account.cleared[2]?'tutorial69':rewardLast936);}
    if(rewardCats936.some(r=>r[0]===k)){
      rewardLast936=k;pref936('reward',k);markGroup936(2);
      const fallback={mission34:oldMission,tutorial69:oldTutorial,economy72:oldEconomy,unlock36:oldUnlock}[k]||(()=>originalShow(k));
      return safe936(k==='box11'?boxes936:()=>detail(k),fallback);
    }
    if(k==='tower70'||k==='raid71'){challengeLast936=k;pref936('challenge',k);markGroup936(3);return safe936(k==='tower70'?tower936:raid936,k==='tower70'?oldTower936:oldRaid936)}
    return before936(k);
  };
  menu70=()=>showFeatures('tower70');menu71=()=>showFeatures('raid71');
  missionMenu34=()=>showFeatures('mission34');menu69=()=>showFeatures('tutorial69');menu72=()=>showFeatures('economy72');rewardMenu36=()=>showFeatures('unlock36');
  for(const [id,key] of [['navMission34','mission34'],['navTutorial69','tutorial69'],['navEconomy72','economy72'],['navEarly25','early25'],['navTasks10','tasks10'],['navBeginner30','beginner30'],['navDaily26','daily26'],['navBox11','box11'],['navTower70','tower70'],['navRaid71','raid71'],['navEnding77','ending77'],['navPatrol','patrol']]){const b=$(id);if(b)b.onclick=()=>showFeatures(key)}
  if(typeof tabs86!=='undefined'&&tabs86[2])tabs86[2].onclick=()=>showFeatures('uxquests125');
  const css936=el('style');css936.id='lastwall936';css936.textContent=
  '#featureBody>.rewardNav936{flex:none;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:4px;padding:4px 0 0;border-top:1px solid #50626b;background:#182833}'+
  '#featureBody .rewardTile936{display:flex;position:relative;flex-direction:column;align-items:center;justify-content:center;gap:2px;min-width:0;min-height:40px;padding:3px 1px!important;font-size:11px;line-height:1.2;color:#d0dce2;white-space:normal}'+
  '#featureBody .rewardTile936 img{width:21px;height:21px;object-fit:cover;border-radius:3px}#featureBody .rewardTile936.on{background:#695336;border-color:#d9ba83;color:#fff0cb}'+
  '#featureBody .rewardDot936{position:absolute;right:3px;top:2px;background:#ac4038;color:white;min-width:15px;height:15px;border-radius:10px;font:10px/15px sans-serif;font-style:normal}'+
  '#featureBody .rewardHead936{display:grid;grid-template-columns:32px minmax(0,1fr) auto 32px;align-items:center;gap:4px;min-height:54px;padding:5px;border:1px solid #9a8059;border-radius:8px;background-size:cover;background-position:center}'+
  '#featureBody .rewardInfo936{min-width:0;display:grid;gap:2px}#featureBody .rewardInfo936 strong{font-size:15px;color:#ffe1ac}#featureBody .rewardInfo936 small{font-size:11px;line-height:1.25}#featureBody .rewardCount936{font-size:12px;color:#ffe1ac;font-weight:700}'+
  '#featureBody .arrow936{font-size:24px!important;min-height:34px;padding:1px!important;background:#162733b0}'+
  '#featureBody .challengePage936{display:grid;gap:6px;align-content:start;min-width:0}#featureBody .challengeLine936{display:flex;align-items:center;justify-content:space-between;gap:6px;font-size:13px;color:#e5d6bd}#featureBody .challengeLine936 button{min-height:30px;font-size:11px;padding:3px 7px}'+
  '#featureBody .challengeArt936{position:relative;min-height:clamp(144px,27dvh,260px);overflow:hidden;border:1px solid #a48a5e;border-radius:10px;background-size:cover;background-position:center;display:flex;align-items:flex-end;padding:8px}'+
  '#featureBody .challengePortrait936{position:absolute;width:55%;height:85%;left:5%;bottom:9%;object-fit:contain;filter:drop-shadow(0 4px 10px #0009)}'+
  '#featureBody .challengeReward936{position:absolute;right:7px;top:7px;max-width:54%;background:#12232de8;padding:6px 8px;border:1px solid #bfa16d;border-radius:6px;color:#f9e2b7;display:grid;gap:3px;z-index:1}#featureBody .challengeReward936 small{font-size:10px;line-height:1.2}'+
  '#featureBody .challengeAmount936{display:flex;align-items:center;gap:5px;font-size:17px}#featureBody .challengeAmount936 img{width:23px;height:23px;object-fit:contain}'+
  '#featureBody .challengeTitle936{position:relative;z-index:1;display:grid;gap:2px;text-shadow:0 2px 4px black;color:#fff2d4}#featureBody .challengeTitle936 strong{font-size:20px}#featureBody .challengeTitle936 small{font-size:12px}'+
  '#featureBody .challengeActions936{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,2fr) minmax(0,1fr);gap:5px}#featureBody .challengeActions936 button{min-height:42px;font-size:13px;padding:4px}'+
  '#featureBody .challengeMetrics936{display:grid;grid-template-columns:1fr 1fr;gap:5px}#featureBody .challengeMetric936{background:#243742;border:1px solid #4f616b;border-radius:6px;display:grid;justify-items:center;gap:2px;padding:5px}#featureBody .challengeMetric936 small{font-size:11px}'+
  '#featureBody .floorGrid936{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:4px}#featureBody .floorGrid936 button{min-height:34px;padding:3px!important;font-size:11px}#featureBody .floorGrid936 button.on,#featureBody .raidTile936.on{border-color:#d5b67b;background:#665137}'+
  '#featureBody .raidGrid936,#featureBody .boxGrid936{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:5px}#featureBody .raidTile936,#featureBody .boxTile936{display:flex;flex-direction:column;align-items:center;gap:3px;min-width:0;padding:5px;background:#253743;border:1px solid #536975;border-radius:7px;text-align:center}'+
  '#featureBody .raidTile936 img{height:clamp(42px,9dvh,78px);width:100%;object-fit:contain}#featureBody .boxTile936>img{width:48px;height:48px;object-fit:cover;border-radius:5px}#featureBody .raidTile936 strong,#featureBody .boxTile936 strong{font-size:11px;overflow-wrap:anywhere}#featureBody .raidTile936 small,#featureBody .boxTile936 small{font-size:10px}#featureBody .boxTile936 button{width:100%;margin-top:auto}'+
  '#featureBody .raidProgress936{display:grid;gap:4px}#featureBody .raidProgress936 small{font-size:11px;text-align:center}#featureBody .challengeHistory936{border:1px solid #50616a;border-radius:6px;padding:5px 7px;font-size:12px}'+
  '@media(max-height:650px){#featureBody .rewardTile936{min-height:32px;flex-direction:row;font-size:10px}#featureBody .rewardTile936 img{width:17px;height:17px}#featureBody .challengeArt936{min-height:130px}#featureBody .challengeActions936 button{min-height:36px}#featureBody .rewardHead936{min-height:44px}}'+
  '@media(max-width:360px){#featureBody>.rewardNav936{grid-template-columns:repeat(4,minmax(0,1fr))}#featureBody .rewardTile936{font-size:10px}#featureBody .boxGrid936{grid-template-columns:repeat(2,minmax(0,1fr))}}';
  css936.textContent+=' #lobby #featureBody>.challengeFixed936{max-height:none;overflow:visible;flex:none}#featureBody .challengeFixed936 .challengeArt936{height:clamp(132px,25dvh,248px);min-height:0}#featureBody>.rewardNav936{max-height:none;overflow:visible} @media(max-height:650px){#featureBody .challengeFixed936 .challengeArt936{height:clamp(82px,20dvh,140px)}#featureBody .challengeFixed936{gap:3px}} @media(max-height:430px){#featureBody .challengeFixed936 .challengeArt936{height:65px}#featureBody .challengeTitle936 strong{font-size:15px}#featureBody .challengeReward936{padding:3px}#featureBody .challengeFixed936 .ux125tabs button{min-height:26px}#featureBody .rewardTile936{min-height:26px}#featureBody .rewardTile936 img{display:none}}';
  document.head.append(css936);


  // v0.93.7: one navigation pattern for growth and challenges; existing transaction APIs retained.
  const gearCats941=[['gear','장비','workshop'],['heroes','영웅','menus095/command'],['gem10','젬','diamond']];
  const researchCats941=[['skill11','스킬','growth']];const baseCats942=[['eng11','공학부','workshop'],['growth','연구','growth']];
  const shopCats941=[['shop','상점','menus095/shop'],['gear68','장비 보급','chest']];
  const growthCats937=[...gearCats941,...researchCats941,...shopCats941,...baseCats942];
  const navGroup941=k=>k==='weapons'||gearCats941.some(x=>x[0]===k)?1:researchCats941.some(x=>x[0]===k)?4:shopCats941.some(x=>x[0]===k)?5:baseCats942.some(x=>x[0]===k)?3:0;
  const groupCats941=k=>({1:gearCats941,4:researchCats941,5:shopCats941,3:baseCats942})[navGroup941(k)];
  const last941={};for(const [g,c] of [[1,gearCats941],[4,researchCats941],[5,shopCats941],[3,baseCats942]]){const saved=pref936('nav941-'+g);last941[g]=c.some(x=>x[0]===saved)?saved:c[0][0];}
  const challengeCats937=[['tower70','도전의 탑','menus095/tower'],['raid71','보스 레이드','challenge'],['extreme12','극한 도전','battle'],['money12','머니 수집','money'],['explore12','도전 안내','guide']];
  const names937=Object.fromEntries([...growthCats937,...challengeCats937].map(([k,t])=>[k,t]));
  const growthSet937=new Set([...growthCats937.map(x=>x[0]),'weapons']),challengeSet937=new Set(challengeCats937.map(x=>x[0]));
  const savedSupply937=pref936('supply');if(supplyTabs933.some(x=>x[0]===savedSupply937))supplyTab933=savedSupply937;
  let growthLast937=pref936('growth')||'gear';if(!growthSet937.has(growthLast937))growthLast937='gear';
  if(!challengeSet937.has(challengeLast936))challengeLast936='tower70';
  let engType937=Number(pref936('engPage943'))||0,engPick937=Number(pref936('engPick'))||0,skillPick937=Number(pref936('skillPick'))||0,readyOnly937={eng11:false,skill11:false};
  const shopGroups937=[['all','전체'],['free','무료'],['stamina','체력'],['hero','영웅'],['gear','장비'],['skill','스킬']];
  let shopTab937=pref936('shop')||'all';if(!shopGroups937.some(x=>x[0]===shopTab937))shopTab937='all';
  function nav937(k,cats){
    const nav=el('div','nav937 '+(cats===challengeCats937?'challengeNav937':'growthNav937'));
    nav.setAttribute('aria-label',cats===challengeCats937?'도전 콘텐츠 선택':'성장 콘텐츠 선택');
    if(cats!==challengeCats937){nav.style.setProperty('--navCols941',String(cats.length));nav.setAttribute('role','tablist');for(const [id,t] of cats){const b=button(t,()=>showFeatures(id),false,id===k?'on':'');b.setAttribute('role','tab');b.setAttribute('aria-selected',String(id===k));nav.append(b)}return nav;}
    const select=el('select');select.setAttribute('aria-label',cats===challengeCats937?'도전 콘텐츠 선택':'성장 콘텐츠 선택');
    const row=cats.find(r=>r[0]===k)||cats[0];nav.append(img('assets/'+row[2]+'.webp','navArt933',''));
    for(const [id,t] of cats){const opt=el('option','',t);opt.value=id;select.append(opt)}
    select.value=k;select.onchange=()=>showFeatures(select.value);nav.append(select);return nav
  }
  function pageKey937(){return viewEl.classList.contains('ux125')?active:legacyKey933}
  function syncNav937(){
    if(viewEl.hidden)return;
    const k=pageKey937(),cats=growthSet937.has(k)?groupCats941(k):challengeSet937.has(k)?challengeCats937:null;
    if(!cats)return;
    if(cats===researchCats941){root.querySelector(':scope > .nav937')?.remove();last941[4]='skill11';markGroup936(4);return;}
    if(growthSet937.has(k)){const g=navGroup941(k);last941[g]=k;if(pref936('nav941-'+g)!==k)pref936('nav941-'+g,k)}
    else{challengeLast936=k;if(pref936('challenge')!==k)pref936('challenge',k)}
    const old=root.querySelector(':scope > .nav937');
    if(old?.dataset.page937===k)return;
    if(old)old.remove();const nav=nav937(k,cats);nav.dataset.page937=k;if(cats!==challengeCats937){root.querySelector(':scope > .ux125tabs')?.remove();root.append(nav)}else root.append(nav);
    markGroup936(navGroup941(k));
  }
  let navQueued937=false;
  new MutationObserver(()=>{if(navQueued937)return;navQueued937=true;queueMicrotask(()=>{navQueued937=false;syncNav937()})}).observe(root,{childList:true});
  function compactHeader937(title,sub,art){
    const card=el('div','compactHero937');card.style.backgroundImage='linear-gradient(90deg,#14232deb,#14232d55),url("assets/'+art+'.webp")';
    card.append(el('strong','',title),el('small','',sub));return card
  }
  function classifyShop937(e){
    const t=title933(e)||e.textContent.trim().split('\n')[0];
    if(/잠금|성장 보상|무료|선물/.test(t))return 'free';
    if(/체력/.test(t))return 'stamina';
    if(/영웅|최근 보급 결과/.test(t))return 'hero';
    if(/장비|초보·고급 보급상자/.test(t))return 'gear';
    if(/스킬/.test(t))return 'skill';
    return 'common'
  }
  function filterShop937(L){
    const guide=L.top.querySelector('.odds946');if(guide)guide.hidden=shopTab937!=='hero';
    for(const e of L.sc.querySelectorAll('[data-shop937]'))e.hidden=shopTab937!=='all'&&e.dataset.shop937!=='common'&&e.dataset.shop937!==shopTab937;
    for(const e of L.top.querySelectorAll('[data-shop-tab937]')){const on=e.dataset.shopTab937===shopTab937;e.classList.toggle('on',on);e.setAttribute('aria-pressed',String(on))}
  }
  function enhanceLegacy937(L){
    if(!L||!L.sc.isConnected)return;
    if(L.kind==='shop'){
      if(!L.shopTabs937){
        const card=compactHeader937('생존자 보급 상점','영웅 보급권 '+freeHeroTickets91()+'장 · 스킬 보급권 '+(account.bag[41514]||0)+'장','menus095/shop');
        const tabs=el('div','shopTabs937');L.shopTabs937=tabs;
        for(const [id,t] of shopGroups937){const b=button(t,()=>{legacyPositions933.set('shop:'+shopTab937,L.sc.scrollTop);shopTab937=id;pref936('shop',id);filterShop937(L);L.sc.scrollTop=legacyPositions933.get('shop:'+id)||0});b.dataset.shopTab937=id;tabs.append(b)}
        L.top.prepend(card,tabs);const guide=button('영웅 보급 확률 · 획득처',supplyInfo946,false,'odds946');L.top.append(guide);
        // Stamina card belongs to the selected product group, not the fixed header.
        for(const e of [...L.top.children])if(e!==card&&e!==tabs&&/^체력 보급/.test(title933(e)))L.sc.prepend(e);
      }
      for(const n of [...L.sc.children]){
        if(n.classList.contains('compactGrid933')){for(const e of n.children)if(!e.dataset.shop937)e.dataset.shop937=classifyShop937(e)}
        else if(!n.dataset.shop937)n.dataset.shop937=classifyShop937(n);
      }
      filterShop937(L);
    }
    if(L.kind==='gear68'&&L.tabs&&!L.hero937){
      L.hero937=compactHeader937('장비 보급소','다이아 '+number51(account.bag[10002]||0)+' · 재료 교환 / 보급 / 구매 / 합성','workshop');
      L.top.prepend(L.hero937);
      // The wallet is already always visible at the top of the game.
      for(const e of [...L.top.children])if(e!==L.hero937&&/^보유 다이아/.test(title933(e)))e.hidden=true;
      for(const e of L.sc.querySelectorAll('.gearCard51'))if(e.id==='exchange73')for(const row of e.querySelectorAll(':scope > .tutrow69')){
        const k=Array.from(e.querySelectorAll(':scope > .tutrow69')).indexOf(row)+1;
        if(!row.querySelector('.art96'))row.prepend(gearArt96({type:k}));
      }
    }
    if(growthSet937.has(L.kind)||challengeSet937.has(L.kind))syncNav937();
  }
  const canResearch937=(r,open)=>!!(open&&r.row&&r.next&&r.row.cost?.length&&(r.row.cap||0)<=0&&canPay9(r.row.cost)&&!saveBlocked96);
  function engImage937(q){
    const exact={101:1,102:11,103:0,104:0,401:4,402:5,403:4,404:5};
    const map={1:0,2:1,3:1,4:4,6:8,7:7,8:9,9:15};
    return 'assets/structures/'+(exact[q.id]??map[q.type]??0)+'.webp'
  }
  function researchImage937(q,eng){return eng?engImage937(q):'assets/skills112/'+q.base+'.webp'}
  function research937(k){
    const eng=k==='eng11',kind=eng?'eng':'skill',open=eng?engOpen11():skillOpen11();
    const {fixed,sc}=frame(k,eng?'공학부':'스킬 영구 강화');fixed.classList.add('researchFixed937');
    const full=(eng?SOURCE11.build.filter(buildSupported11):SOURCE11.skills).filter(q=>levelRow11(kind,q.id).row);
    if(!open){fixed.append(compactHeader937(eng?'공학부':'스킬 연구','챕터 '+(eng?2:1)+' 클리어 후 해금',eng?'workshop':'growth'));sc.append(el('p','rwEmpty','해금 후 영구 능력치를 강화할 수 있습니다.'));syncNav937();return}
    if(eng){
      const types=[...new Set(full.map(q=>q.type))];if(engType937!==-1&&!types.includes(engType937))engType937=0;
      const enter=id=>{engType937=id;engPick937=0;pref936('engPage943',id);positions.set(k,0);research937(k)};
      if(engType937===0){
        const bar=el('div','engOverview943');bar.append(el('strong','','건물 연구 · '+types.length+'종'),button('전체 연구',()=>enter(-1)),button('재료 관리',()=>materials81('eng')));fixed.append(bar);const note=el('details','researchNote113');note.append(el('summary','','건물 연구 재료 안내'),el('p','','보유 건물 조각팩은 보상 상자에서 개봉할 수 있습니다. 건물 수집 보상과 건물 보급권 지급 경로는 아직 미지원 또는 미확인 상태입니다.'));
        const grid=el('div','engCategory943');for(const id of types){const group=full.filter(q=>q.type===id),q=group[0],ready=group.filter(q=>canResearch937(levelRow11(kind,q.id),open)).length,levels=group.reduce((n,q)=>n+levelRow11(kind,q.id).lv,0);const b=button('',()=>enter(id),false,'engCard943');b.append(img(researchImage937(q,true),'',q.name),el('strong','',q.name.split(' ')[0]),el('small','', '연구 '+group.length+'종 · Lv. '+levels));if(ready)b.append(el('i','ux125dot'));b.append(el('span','state946',ready?'연구 가능 '+ready+'종':'상세 보기'));grid.append(b)}sc.append(grid,note);restore(k,sc);syncNav937();return;
      }
      const bar=el('div','engOverview943');bar.append(button('‹ 건물 목록',()=>enter(0)),el('strong','',engType937===-1?'전체 연구':full.find(q=>q.type===engType937).name.split(' ')[0]));fixed.append(bar);
    }
    let list=full.filter(q=>!eng||engType937===-1||q.type===engType937);
    if(readyOnly937[k])list=list.filter(q=>canResearch937(levelRow11(kind,q.id),open));
    const current=list.find(q=>q.id===(eng?engPick937:skillPick937))||list.find(q=>canResearch937(levelRow11(kind,q.id),open))||list[0];
    const select=q=>{if(eng){engPick937=q.id;pref936('engPick',q.id)}else{skillPick937=q.id;pref936('skillPick',q.id)}research937(k)};
    if(current){
      const q=current,r=levelRow11(kind,q.id),ok=canResearch937(r,open),idx=list.indexOf(q);
      if(eng)engPick937=q.id;else skillPick937=q.id;
      const art=el('div','researchArt937');art.style.backgroundImage='linear-gradient(90deg,#17252d50,#17252dea),url("assets/'+(eng?'workshop':'menus095/command')+'.webp")';
      const portrait=img(researchImage937(q,eng),'researchPortrait937',q.name);portrait.onerror=()=>{portrait.hidden=true};
      const info=el('div','researchInfo937');info.append(el('strong','',q.name),el('small','',eng&&r.lv===0?'미해금':'Lv. '+r.lv),el('small','',descAttrs11(r.row.attr)));
      const cost=r.row.cost||[];
      if(r.next){info.append(el('small','researchNext937','다음 · '+descAttrs11(r.next.attr)));const costs=el('div','researchCost937');for(const [id,n] of cost)costs.append(el('span','',(account.bag[id]||0)>=n?'✓ '+nameItem(id)+' '+number51(n):nameItem(id)+' '+number51(account.bag[id]||0)+'/'+number51(n)));info.append(costs)}
      else info.append(el('small','','최대 레벨'));
      art.append(portrait,info);fixed.append(art);
      const controls=el('div','challengeActions936');
      controls.append(button('‹',()=>select(list[idx-1]),idx===0),button(r.next?(eng&&r.lv===0?'해금':'강화'):'최대 레벨',()=>{if(!inLobby9()||!canResearch937(levelRow11(kind,q.id),open))return;upgrade11(kind,q.id);wallet();research937(k)},!ok,'rwGold'),button('›',()=>select(list[idx+1]),idx===list.length-1));fixed.append(controls);
    }else fixed.append(compactHeader937(names937[k],'조건에 맞는 대상이 없습니다',eng?'workshop':'growth'));
    const tabs=el('div','ux125actions');
    tabs.append(button(readyOnly937[k]?'전체 보기':'강화 가능만',()=>{readyOnly937[k]=!readyOnly937[k];sc.scrollTop=0;research937(k)},false,readyOnly937[k]?'on':''));
    if(!eng)tabs.append(button('돌파·보급',()=>showFeatures('star16')),button('연계 효과',()=>showFeatures('effects18')));
    else tabs.append(button('재료 관리',()=>materials81('eng')),button('전투 효과',()=>{if(!current)return;const a=engineeringEffects82(current.id);window.__LWInfo40(current.name+' Lv. '+a.lv+' · '+(a.lines.length?a.lines.join(' / '):'연결된 고유 전투 효과 없음')+' · 설정 능력 ID '+a.abilities.length+'개 · 시설 연결 '+a.mapped+'개. 일부 원본 특수 효과 미확인 또는 근사 구현. 공통 능력치 별도.')},!current),button('성벽 안내',()=>window.__LWInfo40('톱니 성벽은 가까운 적을 베고, 얼음 성벽은 6초마다 25% 확률로 적을 얼립니다. 일부 건물 고유 능력은 아직 적용되지 않습니다.')));
    fixed.append(tabs);
    const grid=el('div','researchGrid937');
    for(const q of list){const r=levelRow11(kind,q.id),b=button('',()=>select(q),false,'researchTile937'+(q===current?' on':''));b.setAttribute('aria-pressed',String(q===current));b.append(img(researchImage937(q,eng),'',q.name),el('strong','',q.name),el('small','',eng&&r.lv===0?'미해금':'Lv. '+r.lv));if(canResearch937(r,open))b.append(el('i','ux125dot'));grid.append(b)}
    sc.append(list.length?grid:el('p','rwEmpty','표시할 항목이 없습니다.'));restore(k,sc);syncNav937();
  }

  // REA 1.1.0: independent page bodies, fixed chrome, card-to-detail flows.
  function supply944(){
    const k='gear68',{fixed,sc}=frame(k,'장비 보급소');
    if(!unlocked6(2)){sc.append(el('p','ux125empty','챕터 2 클리어 후 해금'));syncNav937();return}
    const tabs=el('div','tabs944');for(const [v,t] of supplyTabs933)tabs.append(button(t,()=>{positions.set(k+':'+supplyTab933,sc.scrollTop);supplyTab933=v;pref936('supply',v);supply944()},false,v===supplyTab933?'on':''));fixed.append(tabs);
    const render=()=>{positions.set(k+':'+supplyTab933,sc.scrollTop);supply944()};
    const card=(title,sub)=>{const c=el('section','card944');c.append(el('strong','',title),el('small','',sub));return c};
    const grid=el('div','cards944');sc.dataset.supply=supplyTab933;
    if(['buy','merge'].includes(supplyTab933)){const bar=el('div','slots944');for(const n of slots){const b=button('',()=>{slot68=n;positions.set(k+':'+supplyTab933,0);supply944()},false,n===slot68?'on':'');b.append(gearArt96({type:n}),el('small','',slotNames6[n]));bar.append(b)}fixed.append(bar)}
    if(supplyTab933==='exchange'){
      for(const n of slots){const q=quotePack73(n),lv=account.equipLevels[n]||0;const c=card(slotNames6[n]+' · +'+lv,'도면 '+number51(account.bag[40200+n]||0)+'개 보유');c.prepend(gearArt96({type:n}));c.append(el('small','',cost6(q.reward)),button(cost6(q.cost)+' 교환',()=>{const out=exchange73(n);if(out){last68='교환 완료: '+cost6(out);wallet();render()}},!canPay9(q.cost)||saveBlocked96));grid.append(c)}
    }else if(supplyTab933==='draw'){
      for(const [label,id] of [['초급 1회',58002],['초급 10회',58005],['고급 1회',58004],['고급 10회',58006]]){const cost=costSupply68(id),c=card(label,cost6(cost));c.append(button('보급 받기',()=>{const r=supply26(id);if(r){lastGear26=r;last68='보급 결과: '+cost6(r);wallet();render();rewardModal(r)}},!canPay9(cost)||saveBlocked96));grid.append(c)}
      fixed.append(button('보급 확률',()=>window.__LWInfo40('초급: 일반 67% / 슈페리어 33%\n고급: 일반 31.80% / 슈페리어 40.12% / 탁월 20.06% / 에픽 8.02%')));
    }else if(supplyTab933==='buy'){
      for(const grade of GRADES68){const q=quote68(grade,slot68);if(!q)continue;const c=card(SOURCE6.equip[q.id].name+' Lv.'+q.lv,gradeOpen68(grade)?cost6([[10002,q.price]]):'챕터 '+GATE68[GRADES68.indexOf(grade)]+' 클리어 후 해금');c.prepend(gearArt96(SOURCE6.equip[q.id]));c.append(button('상세·구매',()=>{const box=el('div','detail944');box.append(delta51(preview68(slot68,q.id),statsPreview51(slot68,account.equipment[slot68])),button('확정 구매 · '+q.price+' 다이아',()=>{const id=buyGear68(grade,slot68);if(id){last68='구매 완료: '+nameItem(id);wallet();close944();render()}},!gradeOpen68(grade)||!canPay9([[10002,q.price]])||saveBlocked96));modal944(SOURCE6.equip[q.id].name,box)}));grid.append(c)}
    }else{
      const rows=mergeCandidates100().filter(p=>p.slot===slot68);for(const p of rows){const id=p.id,q=SOURCE6.equip[id],c=card(q.name+' Lv.'+q.lv,'→ '+nameItem(p.target));c.prepend(gearArt96(q));const fmt=(a,b)=>number51(a)+' → '+number51(b);const preview=el('small','', '공격 '+fmt(p.now[1],p.after[1])+' · HP '+fmt(p.now[0],p.after[0])+' · 방어 '+fmt(p.now[2],p.after[2]));preview.dataset.mergePreview100='1';c.append(preview,el('small','',p.equipped?'장착 장비 승급':'결과 장비 장착 시 예상'),el('small','','재료: '+p.cost.map(([i,n])=>SOURCE6.equip[i].name+' Lv.'+SOURCE6.equip[i].lv+' × '+n).join(' / ')),button('합성하기',()=>confirm124('장비 합성',cost6(p.cost),'합성',()=>{const fresh=mergePlan68(id);if(!fresh||JSON.stringify(fresh.cost)!==JSON.stringify(p.cost)||fresh.target!==p.target||saveBlocked96){render();return;}const v=mergeGear68(id);if(v){last68='승급 완료: '+nameItem(v);wallet();render()}}),!!saveBlocked96));grid.append(c)}if(!grid.children.length)grid.append(el('p','ux125empty','현재 합성 가능한 '+slotNames6[slot68]+' 없음'));
    }
    sc.append(grid);const bottom=el('details','supplyStatus114');bottom.append(el('summary','','장비 성장 기록 · 보급 '+account.gear68.draws+'회 · 합성 '+account.gear68.merged+'회'),el('p','',last68||'최근 보급·합성 기록 없음'));sc.append(bottom);fixed.append(button('장비 착용·강화',()=>showFeatures('gear')));sc.scrollTop=positions.get(k+':'+supplyTab933)||0;syncNav937();
  }
  let modalNode944=null,modalFocus944=null;
  function close944(){modalNode944?.remove();modalNode944=null;document.removeEventListener('keydown',esc944);if(modalFocus944?.isConnected)modalFocus944.focus()}
  function esc944(e){if(e.key==='Escape'){e.preventDefault();close944()}}
  function modal944(title,content,retain=false){if(retain&&modalNode944?.isConnected){const box=modalNode944.querySelector('.rwModalBox'),top=box.scrollTop,focused=document.activeElement?.textContent;box.replaceChildren(el('strong','',title),content,button('닫기',close944));const match=[...box.querySelectorAll('button')].find(b=>!b.disabled&&b.textContent===focused);(match||box.lastChild).focus({preventScroll:true});box.scrollTop=top;return}close944();modalFocus944=document.activeElement;const d=el('div','rwModal modal944'),box=el('div','rwModalBox');d.setAttribute('role','dialog');d.setAttribute('aria-modal','true');box.append(el('strong','',title),content,button('닫기',close944));d.append(box);document.body.append(d);modalNode944=d;d.onclick=e=>{if(e.target===d)close944()};document.addEventListener('keydown',esc944);box.lastChild.focus()}
  let materialFilter81='owned';
  function materials81(kind='eng',retain=false,message=''){
    if(!inLobby9())return;const eng=kind==='eng',panel=el('div','detail944 materialPanel81'),all=materialRows81(kind),packs=materialPacks81(kind),eligible=all.filter(r=>r.supported),available=eligible.filter(r=>r.sources.length).length;
    const tabs=el('div','row');tabs.append(button('건물 조각',()=>materials81('eng',true),false,eng?'on':''),button('스킬 조각',()=>materials81('skill',true),false,!eng?'on':''));panel.append(tabs,el('small','',eng?'연구 '+eligible.length+'종 · 확인된 조각팩 대상 '+available+'종 · 건물 보급권 '+number51(account.bag[41515]||0)+'장 (사용처 미확인)':'영구 강화 조각은 등급 카드와 별 승급 조각과 별도입니다.'));
    if(message)panel.append(el('strong','',message));
    for(const p of packs){const c=el('div','researchCost937');c.append(el('span','',p.name+' × '+number51(p.count)+' · '+p.leaves.length+'종'));for(const n of [1,10])c.append(button(n+'개 개봉',()=>{const out=openPack11(p.id,n);if(out){wallet();materials81(kind,true,'개봉 완료 · '+cost6(out))}},p.count<n||saveBlocked96));panel.append(c)}
    const filters=el('div','row');for(const [id,label] of [['owned','보유 재료'],['ready','강화 가능'],['all','전체']])filters.append(button(label,()=>{materialFilter81=id;materials81(kind,true)},false,id===materialFilter81?'on':''));panel.append(filters);
    let list=all.filter(r=>materialFilter81==='all'||(materialFilter81==='owned'?r.owned>0:r.ready));if(!list.length)panel.append(el('p','rwEmpty','표시할 재료가 없습니다. 전체에서 확인하세요.'));
    for(const r of list){const card=el('section','card944');card.append(el('strong','',r.name+' · Lv. '+r.lv),el('small','','보유 '+number51(r.owned)+'개'+(r.needed?' / 필요 '+number51(r.needed)+'개':'')+' · '+r.status),el('small','',r.sources.length?'확인된 보상팩: '+r.sources.map(p=>p.name).join(' / '):'확인된 조각팩 수급 경로 없음'));if(r.cost.length)card.append(el('small','','강화 비용: '+cost6(r.cost)));if(r.supported)card.append(button('1회 강화',()=>{if(materialUpgrade81(kind,r.id)){wallet();if(eng)research937('eng11');else skills944();materials81(kind,true,r.name+' 강화 완료')}},!r.ready,'rwGold'));panel.append(card)}
    modal944(eng?'건물 연구 재료':'스킬 영구 강화 재료',panel,retain);
  }
  function skills944(){
    const k='skill11',{fixed,sc}=frame(k,'스킬');sc.dataset.skillLayout945='1';if(!skillOpen11()){sc.append(el('p','ux125empty','챕터 1 클리어 후 해금'));syncNav937();return}skillGift16();
    const rank=['','','탁월','엘리트','에픽','레전드','신화'],all=SOURCE11.skills.filter(q=>levelRow11('skill',q.id).row),used=new Set(),grid=el('div','skillGrid944');
    function detail(q,id,retain=false){const panel=el('div','detail944'),r=q?levelRow11('skill',q.id):null,grades=SOURCE16.grade[id]||[],grade=account.skillGrade16[id]||1,n=account.skillStar16[id]||0,g=grade16(id,grade),next=grade16(id,grade+1),row=SOURCE16.stars[id+'_'+n];const title=q?.name||grades[0]?.name||'스킬';
      const refresh=()=>{const top=sc.scrollTop;positions.set(k,top);wallet();skills944();detail(q,id,true)};if(q){panel.append(img(researchImage937(q,false),'skillArt944',title),el('strong','','영구 강화 Lv. '+r.lv),el('small','',descAttrs11(r.row.attr)));if(r.next)panel.append(el('small','','다음: '+descAttrs11(r.next.attr)),button('강화 · '+cost6(r.row.cost),()=>{if(upgrade11('skill',q.id))refresh()},!canResearch937(r,true)))}
      if(grades.length){const material=skillMaterials81(id);panel.append(el('small','','별 승급 조각 '+number51(material.starOwned)+'개 · 영구 강화 조각과 별도'),el('strong','',g?rank[grade]+' · '+n+'/'+g.max+'성':'미활성화'));if(row)panel.append(el('small','',descAttrs11(row.attr)));if(next)panel.append(button((g?'등급 돌파':'활성화')+' · '+cost6(next.cost),()=>{if(promote16(+id))refresh()},!canPay9(next.cost)||saveBlocked96));if(g&&n<g.max&&row?.cost.length)panel.append(button('별 승급 · '+cost6(row.cost),()=>{if(upgradeStar16(+id))refresh()},!canPay9(row.cost)||saveBlocked96));for(const a of grades.filter(a=>a.rarity<=grade)){const item=a.cost[0][0],c=SOURCE16.convert[item];if(c&&account.bag[item]>0)panel.append(button(nameItem(item)+' → 별 승급 조각 '+c[1],()=>{if(convertSkill16(item))refresh()},saveBlocked96))}}
      if(q){const effects=Object.values(SOURCE19.cards||{}).filter(a=>a.name===q.name&&a.star>=6&&a.desc);if(effects.length){panel.append(el('strong','','각성 효과'));for(const a of effects)panel.append(el('small','','Lv.'+a.star+' · '+a.desc))}}modal944(title,panel,retain)
    }
    function tile(q,id){const g=grade16(id,account.skillGrade16[id]),n=account.skillStar16[id]||0,r=q?levelRow11('skill',q.id):null,title=q?.name||SOURCE16.grade[id]?.[0]?.name||'스킬',b=button('',()=>detail(q,id),false,'skillTile944');if(q)b.append(img(researchImage937(q,false),'',title));b.append(el('strong','',title),el('small','',r?'Lv. '+r.lv:'등급 스킬'),el('small','',g?rank[g.rarity]+' · '+n+'성':'미활성화'));if(!saveBlocked96&&((r&&canResearch937(r,true))||canPay9(grade16(id,(account.skillGrade16[id]||1)+1)?.cost||[[0,1]])||(g&&n<g.max&&SOURCE16.stars[id+'_'+n]?.cost?.length&&canPay9(SOURCE16.stars[id+'_'+n].cost))))b.append(el('i','ux125dot'));grid.append(b)}
    for(const q of all){const id=Object.keys(SOURCE16.grade).find(id=>SOURCE16.grade[id][0]?.name===q.name)||'';if(id)used.add(id);tile(q,id)}for(const id of Object.keys(SOURCE16.grade))if(!used.has(id))tile(null,id);
    const bar=el('div','engOverview943');bar.append(el('strong','','스킬 성장 · '+all.length+'종'),el('small','state946','● 성장 가능'),button('연계 효과',()=>showFeatures('effects18')),button('재료 관리',()=>materials81('skill')));fixed.append(bar);sc.append(grid);const draw=el('div','draw944');draw.append(el('strong','','스킬 보급권 '+number51(account.bag[41514]||0)+'개'));for(const n of [1,10])draw.append(button(n+'회 보급',()=>{const r=drawSkill16(n);if(r){recentSupply16=r;wallet();skills944();rewardModal(r)}},!canPay9([[41514,n]])||saveBlocked96,'rwGold'));root.append(draw);restore(k,sc);syncNav937();
  }

  // v0.99.114: independent base growth menu; uses the original eligible rows and purchase function.
  function growth114(){
    const k='growth',{fixed,sc}=frame(k,'영구 성장'),a=stats6(),done=Object.keys(account.growth).length,rows=SOURCE6.evo.filter(growthEligible6);
    fixed.append(compactHeader937('기지 · 영구 성장','머니로 공격력·HP 등 영구 능력치 강화','growth'));
    const metrics=el('div','baseMetrics114');for(const [t,v] of [['공격력',a[3]],['최대 HP',a[2]],['방어력',a[4]]]){const c=el('div');c.append(el('small','',t),el('strong','',number51(v)));metrics.append(c)}fixed.append(metrics);
    const line=el('div','baseProgress114');line.append(el('strong','','성장 '+done+' / '+SOURCE6.evo.length),el('small','','개별 구매 가능 '+rows.filter(q=>canPay9(q.cost)&&!saveBlocked96).length+'종 · 머니 '+number51(account.bag[10001]||0)));fixed.append(line);
    const grid=el('div','baseGrid114');for(const q of rows){const c=el('section','baseCard114');c.append(el('strong','',q.name),el('small','',fmtAttr6(q.attr)),el('small','',cost6(q.cost)),button('성장',()=>{if(!inLobby9()||saveBlocked96||!growthEligible6(q)||!canPay9(q.cost))return;act(()=>buyGrowth6(q.id),growth114)},saveBlocked96||!canPay9(q.cost),'rwGold'));grid.append(c)}sc.append(rows.length?grid:el('p','rwEmpty','현재 구매 가능한 성장 없음 · 유저 레벨을 올리세요.'));
    const note=el('details','baseNote114');note.append(el('summary','','무기·성장 해금 안내'),el('p','','유저 레벨이 오르면 새 항목이 열립니다. 기본 무기 · '+SOURCE6.weapons.find(w=>w.default===1).name+' · 2발 연속 사격 / 0.8초 기본 주기. 챕터 6 클리어 후 다른 무기도 사용할 수 있습니다.'));sc.append(note);restore(k,sc);syncNav937();
  }
  const prior937=showFeatures;
  showFeatures=function(k){
    if(k==='growth')return growth114();if(k==='gear68')return supply944();if(k==='skill11'||k==='star16')return skills944();if(k==='eng11')return safe936(()=>research937(k),()=>prior937(k));
    const out=prior937(k);
    if(['break','awake17'].includes(k))markGroup936(1);if(k==='effects18')markGroup936(4);
    if(growthSet937.has(k)||challengeSet937.has(k))queueMicrotask(syncNav937);
    return out
  };
  // All entry paths (including legacy callbacks retained by inline code) use the same skill view.
  showSkillStar16=skills944;
  let repairSkillQueued945=false;
  const repairSkill945=()=>{if(repairSkillQueued945)return;repairSkillQueued945=true;queueMicrotask(()=>{repairSkillQueued945=false;if(viewEl.hidden||!['skill11','star16'].includes(featureKind6))return;if(featureKind6==='star16'||!root.querySelector(':scope > .ux125scroll[data-skill-layout945="1"]'))skills944()})};
  new MutationObserver(repairSkill945).observe(root,{childList:true});
  menu68=supply944;
  window.__LWMerge100=()=>{supplyTab933='merge';const rows=mergeCandidates100();if(rows.length)slot68=rows[0].slot;pref936('supply',supplyTab933);supply944();};
  for(const g of [1,3,4,5])if(tabs86[g])tabs86[g].onclick=()=>showFeatures(last941[g]);
  
  for(const [id,k] of [['navEng11','eng11'],['navSkill11','skill11'],['navGear68','gear68'],['navShop','shop'],['navExplore12','explore12'],['navWeapons','weapons'],['navGrowth','growth'],['navGem10','gem10']]){const b=$(id);if(b)b.onclick=()=>showFeatures(k)}
  // The original settlement code handles quit for campaign, tower, raid, money and extreme modes.
  const quitMode937=run=>({tower70:'tower70',raid71:'raid71',money35:'money12','extreme-practice':'extreme12'})[run?.mode]||null;
  let quitDialog937=null;
  function quitNotice937(run){if(!run?.mode||run.mode==='extreme-practice')return '이번 전투의 보상을 받을 수 없고 사용한 체력은 돌아오지 않습니다.';if(run.mode==='money35')return '이번 도전의 보상은 없으며 사용한 일일 도전 횟수는 돌아오지 않습니다.';return '이번 도전의 보상을 받을 수 없습니다.'}
  function live937(run=activeRun){return !!run&&run===activeRun&&!run.settled&&!$('battle').hidden&&['day','night'].includes(phase)}
  function quit937(){
    const run=activeRun;if(!live937(run)||quitDialog937&&dialog124===quitDialog937)return;
    const dest=quitMode937(run);
    clearInput100(true);
    confirm124('전투를 포기할까요?',quitNotice937(run),'포기',()=>{
      quitDialog937=null;if(!live937(run))return;
      const sheet=$('pause124');if(sheet)sheet.hidden=true;paused13=false;
      finish(false,true);if(!run.settled)return;
      returnLobby();if(dest)showFeatures(dest);
    },true);quitDialog937=dialog124;
  }
  const step937=step;
  step=function(...args){if(quitDialog937&&dialog124===quitDialog937)return;quitDialog937=null;return step937.apply(this,args)};
  for(const id of ['reset','restart','leave124']){const b=$(id);if(!b)continue;b.onclick=quit937;if(id==='reset'){b.textContent='포기';b.classList.add('quit937');b.setAttribute('aria-label','전투 포기')}}
  // Make surrender available during a skill-choice modal without adding a fake skill choice.
  const modalEl937=$('modal'),modalTitle937=$('mt');
  if(modalEl937&&modalTitle937){
    const b=button('포기',quit937,false,'modalQuit937');b.hidden=true;modalTitle937.before(b);
    const sync=()=>{b.hidden=modalEl937.hidden||!live937()};
    new MutationObserver(sync).observe(modalEl937,{attributes:true,attributeFilter:['hidden','class']});
    new MutationObserver(sync).observe(modalTitle937,{childList:true,characterData:true,subtree:true});sync();
  }
  // Legacy home shortcut uses the remembered challenge instead of opening a second menu.
  const home937=home88;home88=function(){const r=home937();const h=$('homeActions88');if(h)for(const b of h.querySelectorAll('button'))if(b.textContent.trim()==='도전 콘텐츠')b.onclick=()=>showFeatures(challengeLast936);return r};
  const firstHome937=$('homeActions88');if(firstHome937)for(const b of firstHome937.querySelectorAll('button'))if(b.textContent.trim()==='도전 콘텐츠')b.onclick=()=>showFeatures(challengeLast936);
  const css937=el('style');css937.id='lastwall937';css937.textContent=
  '#featureBody>.nav937{flex:none;display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:3px;padding-top:4px;border-top:1px solid #51636c;background:#182833}'+
  '#featureBody .navTile937{display:flex;align-items:center;justify-content:center;flex-direction:column;gap:1px;min-height:38px;min-width:0;padding:3px 1px!important;font-size:11px;line-height:1.2}#featureBody .navTile937 img{width:19px;height:19px;object-fit:cover;border-radius:3px}#featureBody .navTile937.on,#featureBody .researchFilters937 .on,#featureBody .shopTabs937 .on,#featureBody .researchTile937.on{background:#695336;border-color:#d7b679;color:#fff0c9}'+
  '#featureBody .compactHero937{display:grid;gap:2px;align-content:center;min-height:52px;padding:7px 9px;background-size:cover;background-position:center;border:1px solid #9b8057;border-radius:8px;color:#ffe0aa}#featureBody .compactHero937 strong{font-size:15px}#featureBody .compactHero937 small{font-size:11px;line-height:1.2}'+
  '#featureBody .shopTabs937{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:3px}#featureBody .shopTabs937 button{min-height:33px!important;margin:0!important;padding:3px;font-size:11px}'+
  '#featureBody .researchFilters937{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:3px}#featureBody .researchFilters937 button{min-height:30px!important;padding:3px!important;font-size:11px}'+
  '#featureBody .researchArt937{display:grid;grid-template-columns:minmax(0,.8fr) minmax(0,1.2fr);align-items:center;gap:6px;padding:7px;background-size:cover;background-position:center;border:1px solid #9e8258;border-radius:9px;min-height:108px}'+
  '#featureBody .researchPortrait937{width:100%;height:clamp(76px,18dvh,148px);object-fit:contain;filter:drop-shadow(0 3px 6px #0008)}#featureBody .researchInfo937{display:grid;gap:3px;min-width:0;color:#f6e5c3}#featureBody .researchInfo937 strong{font-size:16px;line-height:1.25}#featureBody .researchInfo937 small{font-size:11px;line-height:1.25;overflow-wrap:anywhere}#featureBody .researchNext937{color:#a8dfa9}#featureBody .researchCost937{display:flex;flex-wrap:wrap;gap:3px;font-size:11px;color:#f0d4a0}#featureBody .researchCost937 span{padding:3px;background:#122531b0;border-radius:4px}'+
  '#featureBody .researchGrid937{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:5px}#featureBody .researchTile937{display:flex;position:relative;flex-direction:column;align-items:center;gap:3px;padding:4px!important;min-width:0;text-align:center}#featureBody .researchTile937 img{width:100%;height:clamp(35px,9dvh,70px);object-fit:contain}#featureBody .researchTile937 strong{font-size:11px;line-height:1.2;overflow-wrap:anywhere}#featureBody .researchTile937 small{font-size:10px}'+
  '#featureBody #exchange73 .tutrow69>.art96{width:29px;height:29px;align-self:center;margin:0!important}#featureBody #exchange73 .tutrow69{justify-content:space-between}'+
  '#battle header #reset.quit937{min-width:50px;min-height:34px;border-color:#ae746c!important;color:#ffd0c7!important;background:#583934!important;font-size:13px!important;padding:4px 8px!important}'+
  '@media(max-width:390px){#featureBody .researchGrid937{grid-template-columns:repeat(4,minmax(0,1fr))}#featureBody .navTile937{font-size:10px}}'+
  '@media(max-height:680px){#featureBody .navTile937{min-height:29px;flex-direction:row;font-size:10px}#featureBody .navTile937 img{width:15px;height:15px}#featureBody .researchArt937{min-height:76px;padding:4px}#featureBody .researchPortrait937{height:70px}#featureBody .researchInfo937 strong{font-size:13px}#featureBody .researchFixed937{max-height:62%}#featureBody .compactHero937{min-height:36px;padding:3px 6px}#featureBody .compactHero937 strong{font-size:13px}}';
  css937.textContent+='#modal .modalQuit937{align-self:flex-end;min-height:30px;padding:3px 10px;color:#ffd0c7;background:#583934;border-color:#ae746c;font-size:12px}#modal .modalQuit937[hidden]{display:none!important}';
  document.head.append(css937);

  // v0.99.33: compact command navigation and accessible targets; all actions retain original callbacks.
  const css933Final=el('style');css933Final.id='lastwallFinal933';css933Final.textContent=`
#lobby{--uiSteel:#34483e;--uiSand:#e8d6ac;--uiEdge:#89947b;--uiInk:#172923}
#lobby .lobby-head,#lobby .wallet>div,#lobby .panel{background-color:#192b28;border-color:#66796d}
#lobby #featureBody :is(button,select),#lobby #homeActions88 button,#lobby :is(#lobbyReset,#prevChapter,#nextChapter,#chapterSelect,#closeFeature),#lobby #stagehero77 button{min-height:44px!important;min-width:44px!important;line-height:1.25}
#lobby #featureBody button:not(.rwGold):not(.on):not(.active):not(.ready88){border-color:#718071;background-color:#2a4038;color:#eee8d4}
#lobby #featureBody :is(button.on,button.active),#lobby #featureBody button[aria-pressed=true]{border-color:#dfc58b;background:#665538;color:#fff0c9}
#lobby #featureBody>:is(.nav937,.rewardNav936){display:grid!important;grid-template-columns:40px minmax(0,1fr)!important;align-items:center;gap:6px;padding:3px 0 0;background:#192b28;border-color:#647669;flex:none;min-height:48px;overflow:visible}
#lobby #featureBody .navArt933{width:40px;height:40px;border:1px solid #8c9277;border-radius:6px;object-fit:cover}
#lobby #featureBody :is(.nav937,.rewardNav936) select,#lobby #featureBody .floorPicker933 select{width:100%;color:#f3e4bf;background:#2c4339;border:1px solid #87947b;border-radius:7px;padding:6px 10px;font-size:14px;font-weight:700}
#lobby #featureBody .floorPicker933{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:5px}
#lobby #featureBody .floorPicker933 button{font-size:12px}
#lobby #featureBody .challengeFixed936{max-height:none!important;overflow:visible!important;flex:none;gap:4px}
#lobby #featureBody .challengeFixed936 .challengeArt936{height:clamp(92px,17dvh,170px)!important;min-height:0!important}
#lobby #featureBody .challengeTitle936 strong{font-size:17px}
#lobby #featureBody .challengeLine936 button{padding:4px 8px}
#lobby #featureBody .challengeMetric936{padding:4px;background:#2b4038;border-color:#718071}
#lobby #featureBody .challengeActions936{grid-template-columns:minmax(44px,1fr) minmax(80px,2fr) minmax(44px,1fr)}
#lobby #featureBody .ux125fixed[data-menu=gear]{gap:4px;max-height:62%;overflow:auto}
#lobby #featureBody .ux125gearhead{display:flex;flex-direction:column;gap:4px}
#lobby #featureBody .ux125gearhead .ux125art{min-height:38px!important;display:flex;flex-direction:row;align-items:center;justify-content:space-between;padding:5px 7px;gap:4px;background-position:center}
#lobby #featureBody .ux125gearhead .ux125art small{font-size:11px}
#lobby #featureBody .ux125slots{grid-template-columns:repeat(3,minmax(0,1fr));gap:3px}
#lobby #featureBody .ux125slot{min-height:44px!important;font-size:11px}
#lobby #featureBody .ux125scroll[data-menu=gear]>.ux125actions{margin:0 0 5px}
#lobby #featureBody .ux125scroll[data-menu=gear]>.ux125filters{margin:0 0 5px}
#lobby #featureBody .ux125detail{background:#273c34;border-color:#718071}
#lobby #featureBody .ux125grid{grid-template-columns:repeat(4,minmax(0,1fr));gap:5px}
#lobby #featureBody .ux125item strong,#lobby #featureBody .ux125item small{font-size:11px;white-space:normal;overflow-wrap:anywhere;line-height:1.2}
#lobby #featureBody .ux125item{min-height:76px}
#lobby #featureBody .ux125scroll,#lobby #featureBody .compactList933{min-height:54px;scrollbar-color:#82917b #192b28}
#lobby #featureBody .heroManage933 summary,#lobby #featureBody .challengeHistory936 summary,#lobby #featureBody .compactFold933 summary{min-height:44px;display:flex;align-items:center;cursor:pointer}
#lobby #featureBody .heroManage933{margin:0 0 5px;padding:0 6px 3px;background:#253a32;border:1px solid #768470;border-radius:7px;color:#eee2be}
#lobby #featureBody .heroManage933 .ux125actions{margin:3px 0}
#lobby #featureBody .challengeActions936 button.rwGold:not(:disabled){background:linear-gradient(#d8bd80,#a6874d)!important;color:#1b241e!important;border-color:#ecd19b!important}
#lobby #featureBody .rewardHead936{grid-template-columns:44px minmax(0,1fr) auto 44px}
#lobby #featureBody .rewardHead936 .arrow936{min-height:44px!important}
#lobby #featureBody .rwCard{background:#273d34;border-color:#748371}
#lobby #homeActions88 button{background:#2b4038;border-color:#758574;color:#eee7d0}
#lobby #featureBody .ux125fixed[data-menu=heroes] .ux125herohead>.portrait93,#lobby #featureBody .ux125fixed[data-menu=heroes] .ux125herohead>.ux125portrait{height:clamp(76px,13dvh,120px)}
@media(max-height:680px){#lobby #stagehero77{min-height:0!important}#lobby #featureBody .challengeFixed936 .challengeArt936{height:98px!important}#lobby #featureBody .challengeTitle936 strong{font-size:16px}#lobby #featureBody .challengeReward936{padding:4px 6px}#lobby #featureBody .ux125fixed[data-menu=gear]{max-height:64%}#lobby #featureBody .ux125herohead{gap:4px;padding:4px}#lobby #featureBody .ux125fixed[data-menu=heroes]{max-height:64%}}
@media(max-height:500px){#lobby #featureBody .challengeFixed936 .challengeArt936{height:68px!important}#lobby #featureBody .challengeFixed936{max-height:72%!important;overflow:auto!important}}
`;
  document.head.append(css933Final);
  for(const title of document.querySelectorAll('#lobby h1 small,#battle h1 small,#start105 .version105'))title.textContent='v0.93.7 UX';

  const css944=el('style');css944.textContent=`
  #lobby #featureBody [hidden],#lobby #featureBody #exchange73[hidden]{display:none!important}
  #lobby #featureBody>.compactTop933,#lobby #featureBody>.compactBottom933,#lobby #featureBody>.growthNav937,#lobby #featureBody>.ux125fixed{flex-shrink:0!important}
  #lobby #featureBody>.ux125scroll,#lobby #featureBody>.compactList933{flex:1 1 0!important;min-height:0!important;overflow-y:scroll!important;scrollbar-gutter:stable!important;overflow-anchor:none!important}
  #lobby #featureBody>.growthNav937{height:44px!important;min-height:44px!important;max-height:44px!important;box-sizing:border-box!important}
  #lobby #featureBody .tabs944,#lobby #featureBody .slots944{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:4px;flex:none}
  #lobby #featureBody .slots944{grid-template-columns:repeat(6,minmax(0,1fr))}
  #lobby #featureBody .tabs944 button,#lobby #featureBody .slots944 button{min-width:0!important;min-height:36px!important;height:36px!important;font-size:11px;padding:2px!important}
  #lobby #featureBody .slots944 button{height:53px!important;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px}
  #lobby #featureBody .slots944 .art96{width:24px;height:24px;margin:0!important;float:none!important}
  #lobby #featureBody .cards944,#lobby #featureBody .skillGrid944{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:5px;align-content:start}
  #lobby #featureBody .card944{box-sizing:border-box;display:flex;flex-direction:column;align-items:center;justify-content:space-between;gap:3px;height:154px;min-width:0;padding:6px 3px;border:1px solid #647b82;border-radius:7px;background:#263a43;text-align:center}
  #lobby #featureBody .card944 strong,#lobby #featureBody .card944 small{font-size:11px;line-height:1.25;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden;min-height:14px;overflow-wrap:anywhere}
  #lobby #featureBody .card944 button{width:100%;height:34px!important;min-height:34px!important;min-width:0!important;font-size:10px;padding:2px!important;flex:none}
  #lobby #featureBody .card944 .art96{width:30px;height:30px;float:none!important;margin:0!important}
  #lobby #featureBody .status944{height:18px;min-height:18px;font-size:10px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  #lobby #featureBody .skillTile944{height:112px!important;min-width:0!important;display:flex;position:relative;flex-direction:column;justify-content:center;align-items:center;gap:2px;padding:4px!important}
  #lobby #featureBody .skillTile944 img{width:48px;height:48px;object-fit:contain}#lobby #featureBody .skillTile944 strong{font-size:11px;line-height:1.2}#lobby #featureBody .skillTile944 small{font-size:10px;line-height:1.2}
  #lobby #featureBody .draw944{order:90;display:grid;grid-template-columns:minmax(0,1fr) 1fr 1fr;align-items:center;gap:4px;flex:none;height:45px}#lobby #featureBody .draw944 strong{font-size:11px}#lobby #featureBody .draw944 button{min-width:0!important;font-size:11px;height:36px!important;min-height:36px!important}
  .modal944 .rwModalBox{max-height:84dvh;overflow:auto}.detail944{display:flex;flex-direction:column;gap:8px;text-align:left}.detail944 small{line-height:1.45}.skillArt944{width:72px;height:72px;object-fit:contain;align-self:center}.modal944 .rwModalBox>button{width:100%;margin-top:8px}.picker944{min-width:0!important;text-overflow:ellipsis;overflow:hidden;white-space:nowrap}
  #lobby #featureBody .compactGrid933{align-items:stretch}#lobby #featureBody .compactGrid933>.feature{min-width:0}#lobby #featureBody .compactGrid933>.feature button{margin-top:auto}
  #lobby #featureBody .ux125fixed[data-menu=heroes] .ux125herohead>.ux125heroinfo{box-sizing:border-box;align-self:stretch;justify-content:center;min-width:0;min-height:0;padding:8px 10px;gap:5px;background:rgba(15,25,34,.91)!important;border:1px solid #758a94;border-radius:8px;overflow:auto;color:#f4f6f8;text-shadow:0 1px 2px #000}
  #lobby #featureBody .ux125fixed[data-menu=heroes] .ux125heroinfo strong{font-size:clamp(14px,2.2dvh,18px)!important;line-height:1.25;color:#ffe5af!important;overflow-wrap:anywhere}
  #lobby #featureBody .ux125fixed[data-menu=heroes] .ux125heroinfo small{font-size:12px!important;line-height:1.4;color:#edf3f6!important;overflow-wrap:anywhere}
  #lobby #featureBody .ux125fixed[data-menu=heroes] .ux125heroinfo button{background:#304653!important;color:#f5f3e9!important;border:1px solid #84949d!important;flex:0 0 auto;white-space:normal;overflow-wrap:anywhere;line-height:1.25}
  #lobby #featureBody .ux125fixed[data-menu=heroes] .ux125heroinfo button:disabled{opacity:1!important;background:#23333e!important;color:#bac7cf!important;border-color:#536776!important}
  #lobby #featureBody .skillGrid944{grid-auto-rows:112px!important;grid-auto-flow:row!important;align-items:stretch!important}
  #lobby #featureBody .skillGrid944>.skillTile944{grid-column:auto!important;grid-row:auto!important;width:100%!important;max-width:100%!important;height:112px!important;min-height:112px!important;max-height:112px!important;box-sizing:border-box!important;overflow:hidden!important;margin:0!important}
  #lobby #featureBody .skillGrid944>.skillTile944 strong,#lobby #featureBody .skillGrid944>.skillTile944 small{max-width:100%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .modal944 .rwModalBox{width:min(480px,calc(100vw - 24px));box-sizing:border-box;scrollbar-gutter:stable;overflow-anchor:none}
  @media(max-width:400px){#lobby #featureBody .ux125fixed[data-menu=heroes] .ux125herohead>.ux125heroinfo{padding:5px 6px;gap:3px}#lobby #featureBody .ux125fixed[data-menu=heroes] .ux125heroinfo small{font-size:11px!important}}
  #lobby .gearModel942 canvas{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;touch-action:none;cursor:grab}#lobby .gearModel942 canvas:active{cursor:grabbing}
  `;document.head.append(css944);
  function pickers944(){for(const sel of root.querySelectorAll('select')){if(sel.dataset.picker944||sel.hidden||sel.closest('[hidden]'))continue;sel.dataset.picker944='1';const b=button(sel.selectedOptions[0]?.textContent+' ▾',()=>{const panel=el('div','detail944');for(const opt of sel.options){panel.append(button(opt.textContent,()=>{sel.value=opt.value;close944();sel.dispatchEvent(new Event('change',{bubbles:true}));if(b.isConnected)b.textContent=sel.selectedOptions[0]?.textContent+' ▾'},opt.disabled,opt.selected?'on':''))}modal944(sel.getAttribute('aria-label')||'선택',panel)},sel.disabled,'picker944');sel.style.setProperty('display','none','important');sel.after(b)}}
  new MutationObserver(pickers944).observe(root,{childList:true,subtree:true});
})();
