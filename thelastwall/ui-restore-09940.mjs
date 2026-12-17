// Restore existing controls and guided flow without changing rewards, prices or save schema.
export function installRestore37(){
 if(window.__LW_RESTORE37)return;const d=window.__LW_RESTORE37={version:'0.99.37',recommended:0};
 const planning0=planning66;planning66=function(){return planning0()||!!(activeRun&&!activeRun.settled&&!activeRun.mode&&activeRun.chapter>=1&&activeRun.chapter<=2&&!isTrial13()&&!moneyMode35()&&phase==='day'&&!modal)};
 const css=document.createElement('style');css.textContent=`
 #lobby #homeView>#firstSteps94:not([hidden]){display:grid!important;grid-template-columns:minmax(0,1fr) auto;gap:2px 8px;align-items:center;flex:none;padding:5px 8px;border:1px solid #9a946e;border-radius:7px;background:#34443bea;color:#f4dfac;min-height:48px}
 #lobby #homeView>#firstSteps94[hidden]{display:none!important}#firstSteps94 strong{grid-column:1;font-size:12px}#firstSteps94 small{grid-column:1;font-size:11px;line-height:1.25;color:#e5e6d4}#firstSteps94 button{grid-column:2;grid-row:1/3;min-height:44px!important;min-width:66px;padding:4px 8px;font-size:12px}
 #lobby #homeActions88 button.rewardReady37{border-color:#e9cc83!important;color:#ffe5a1!important;box-shadow:inset 0 0 0 1px #b8a46b}
 #battle.hud81.ux299 #recommendDay37{position:absolute;z-index:5;left:89px;bottom:calc(max(8px,env(safe-area-inset-bottom)) + 45px);min-height:44px;max-width:155px;padding:4px 9px;background:#645634ed;color:#fff0bd;border-color:#d6b77b;font-size:12px;line-height:1.2}
 #battle #recommendDay37[hidden],#battle #recommendPanel37[hidden]{display:none!important}
 #battle.hud81.ux299 .build81 .footer299 #recommendPanel37{background:#645634;color:#fff0bd;border-color:#d6b77b;flex:1.6}
 #battle.hud81.ux299 #battleCoach50 .head50 strong{font-size:12px}
 @media(max-height:680px){#lobby #homeView>#firstSteps94:not([hidden]){padding:3px 6px;min-height:44px}#firstSteps94 small{font-size:10px!important}}
 `;document.head.append(css);
 const btn=(id,parent)=>{const b=document.createElement('button');b.id=id;b.type='button';b.hidden=true;parent.append(b);return b};
 const panel=$('builds').closest('.panel'),day=btn('recommendDay37',canvas.parentElement),direct=btn('recommendPanel37',panel.querySelector('.footer299'));
 function buy(){if(!planning66()||paused13||controlOverlay100()||!window.__LASTWALL_PRODUCTION_RENDER__?.frameReady)return;const p=recommend66();if(p&&apply66(p)){d.recommended++;ui();renderBuild();}refreshBuild()}
 day.onclick=direct.onclick=buy;
 function refreshBuild(){const visible=!!activeRun&&!activeRun.settled&&planning66()&&!paused13&&!controlOverlay100();const p=visible?recommend66():null;const open=panel.classList.contains('open81');const ready=window.__LASTWALL_PRODUCTION_RENDER__?.frameReady;for(const [b,hide] of [[day,open],[direct,!open]]){b.hidden=!visible||hide;b.disabled=!p||!ready;const text=p?'추천대로 짓기 · '+p.price+'G':'추천 건설 없음';if(b.textContent!==text)b.textContent=text;b.title=p?SB[p.id].name+' · '+p.why:'현재 골드로 추천할 시설이 없습니다.';}}
 const oldRender=renderBuild;renderBuild=function(){const r=oldRender.apply(this,arguments);refreshBuild();return r};
 const oldSync=syncBuild81;syncBuild81=function(){const r=oldSync.apply(this,arguments);refreshBuild();return r};
 let rewardBusy=false;function refreshReward(){if(rewardBusy||activeRun||!account||!window.__LWRewardReady37)return;rewardBusy=true;try{const n=window.__LWRewardReady37();const b=[...$('homeActions88').querySelectorAll('button')].find(b=>b.dataset.icon934==='reward'&&b.textContent.startsWith('보상 센터'));if(b){const label=n?'보상 센터 · '+n:'보상 센터';if(b.textContent!==label)b.textContent=label;b.classList.remove('ready88');b.classList.toggle('rewardReady37',n>0);b.setAttribute('aria-label',n?'보상 센터, 수령 가능 '+n+'개':'보상 센터');}const tab=tabs86[2];if(tab){tab.classList.toggle('ready86',n>0);tab.dataset.rewardCount40=String(n);tab.setAttribute('aria-label',n?'보상, 수령 가능 '+n+'개':'보상')}}finally{rewardBusy=false}}
 window.__LWRefreshReward40=refreshReward;
 const refresh0=refresh86;refresh86=function(){const r=refresh0.apply(this,arguments);refreshReward();return r};

 // Existing tutorial milestones are authoritative; do not invent completion flags or extra rewards.
 const oldTutorial=tutorialHome94;let sig='';tutorialHome94=function(){oldTutorial();const e=$('firstSteps94');if(!e||!coachPrefs50)return;let q=null;
 if(!account.cleared[1])q=['1/5 · 첫 전투','이동·자동 공격·스킬 선택·건설을 체험하세요.','첫 챕터',()=>chooseChapter(0)];
 else if(readyCount69()>0)q=['성장 지원 · '+readyCount69()+'개','전투 보상 외에 성장 지원 보상을 직접 받으세요.','보상 받기',()=>showFeatures('tutorial69')];
 else if(!account.cleared[2])q=['2/5 · 장비 해금','챕터 2를 클리어하면 장비를 착용할 수 있어요.','챕터 2',()=>chooseChapter(1)];
 else if(unlocked6(2)&&equipped69()<6&&!account.tutorial69.claims.equip)q=['3/5 · 장비 착용 '+equipped69()+'/6','보유 장비를 각 부위에 장착하세요.','장비',()=>showFeatures('gear')];
 else if(!account.tutorial69.claims.draw&&!account.gear68.draws)q=['4/5 · 장비 보급','보급소에서 장비를 획득하세요.','보급소',()=>showFeatures('gear68')];
 else if(!account.tutorial69.claims.upgrade&&!Object.values(account.equipLevels).some(n=>n>0))q=['5/5 · 장비 강화','장착 중인 장비를 강화하세요.','강화',()=>showFeatures('gear')];
 e.hidden=!q;if(!q){sig='';return}const key=q.slice(0,3).join('|');if(key!==sig||e.firstElementChild?.textContent!==q[0]){sig=key;e.replaceChildren(el88('strong',q[0]),el88('small',q[1]),btn88(q[2],q[3]));}};
 const home0=renderHome;renderHome=function(){const r=home0.apply(this,arguments);tutorialHome94();refreshReward();return r};
 const wallet0=wallet;wallet=function(){const r=wallet0.apply(this,arguments);if(!activeRun)refreshReward();return r};
 const home88old=home88;home88=function(){const r=home88old.apply(this,arguments);refreshReward();return r};
 const oldCoach=battleCoach50;let battleSig='';battleCoach50=function(){oldCoach();if(!coachPrefs50||!activeRun||activeRun.mode||activeRun.chapter>2||activeRun.settled||modal||!hero||!base)return;let q=null;if(phase==='day'){const p=recommend66();q=buildGoal37?['건설 위치 이동','지정된 자리까지 이동합니다.']:p?['방어선 준비','추천대로 짓기 '+p.price+'G 또는 원하는 건물을 건설하세요.']:['다음 밤 준비','준비가 끝났으면 밤 전투 시작을 누르세요.'];}else if(phase==='night'&&energy>=100&&!$('ult').disabled)q=['필살기 준비 완료','필살기 버튼 또는 Space를 눌러 발동하세요.'];else if(phase==='night'&&activeRun.chapter===2)q=['기지와 방어선 보호','아군은 성벽을 통과하고 적군만 차단됩니다.'];if(q){const e=$('battleCoach50'),key=q.join('|');if(e.hidden||key!==battleSig||e.querySelector('strong')?.textContent!==q[0]){battleSig=key;coachContent50(e,q[0],q[1],[],true)}}};
 const ui0=ui;ui=function(){const r=ui0.apply(this,arguments);refreshBuild();return r};
 tutorialHome94();refreshReward();refreshBuild();
}
