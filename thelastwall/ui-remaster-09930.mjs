// Presentation layer. All actions still go through existing game callbacks.
export function installRemasterUI(){
 if(window.__LASTWALL_UI_09929)return;
 const battle=$('battle'),root=$('builds'),panel=root.closest('.panel'),summary=$('buildSummary90');
 if(!panel||!summary||!$('closeBuild81'))throw Error('remaster UI dependencies missing');
 const diag=window.__LASTWALL_UI_09929={version:'0.99.30',fixedStick:false};
 battle.classList.add('ux299');
 const css=document.createElement('style');css.id='lastwallUX299';css.textContent=`
#battle.hud81.ux299{width:min(100%,56.25dvh);--fieldHud:#182b2bdc;--steel:#56675f;--sand:#ead4a4}
@media(min-width:760px) and (min-aspect-ratio:1/1){#battle.hud81.ux299{width:min(100%,125dvh,1100px)}}
#battle.hud81.ux299 .top81{background:linear-gradient(155deg,#273b36ed,#142728e8);border-color:#83908099;border-radius:10px;padding:6px 8px;box-shadow:0 3px 10px #07131350}
#battle.hud81.ux299 #pause13{min-height:44px;min-width:44px;height:44px;background:linear-gradient(#506f63,#31564f);border-color:#8ea99a}
#battle.hud81.ux299 #maptools37{display:flex;align-items:center;gap:4px;flex-wrap:nowrap;right:76px;bottom:max(8px,env(safe-area-inset-bottom))}
#battle.hud81.ux299 #maptools37 button{min-width:44px;min-height:44px;padding:4px 6px;font-size:12px;border-color:#758c7d;background:#213b39eb;color:#eff0dc;white-space:normal}
#battle.hud81.ux299 :is(#speed,#auto,#night,#buildToggle81){min-height:44px;min-width:44px;border-color:#859b86;background:#24413ce8;color:#f0e6c9}
#battle.hud81.ux299 #night{background:linear-gradient(#bfa371,#927646);color:#1c241e;border-color:#dfc794;font-weight:800}
#battle.hud81.ux299 #ult{min-width:58px;min-height:58px;border:2px solid #a8a889;background:radial-gradient(ellipse at 50% 25%,#3e5650,#20352f);box-shadow:0 2px 8px #101b1777}
#battle.hud81.ux299 #battleCoach50{background:#20342fe8;border-color:#849b87;max-width:min(310px,calc(100% - 18px));font-size:12px}
#battle.hud81.ux299 #battleCoach50 button{height:44px!important;min-height:44px!important;min-width:44px;padding:5px 8px;font-size:12px}
#battle.hud81.ux299 #livePad09927{left:12px;bottom:68px;width:88px;height:88px;border:2px solid #b5c1a28c;background:radial-gradient(circle,#586b5140,#20362e9c);box-shadow:0 2px 9px #0b181866}
#battle.hud81.ux299 #livePad09927 span{width:36px;height:36px;background:linear-gradient(#8e9e83d9,#526957e8);border-color:#d0d6b8}
#battle.hud81.ux299 .build81{inset:auto 6px max(7px,env(safe-area-inset-bottom)) 6px;width:auto;max-height:46%;padding:6px;gap:5px;overflow:hidden;overscroll-behavior:contain;background:linear-gradient(155deg,#33453bee,#1c302dea 60%);border:1px solid #89947a;border-radius:11px;box-shadow:0 -4px 16px #08181077;color:#ede6cf}
#battle.hud81.ux299 .build81.open81{display:flex;flex-direction:column}
#battle.hud81.ux299 .build81>.row:first-child{position:static;background:none;padding:0;flex:none;gap:5px;min-height:44px;margin:0}
#battle.hud81.ux299 .build81 #selected{color:#f2ddb0;font-size:14px;font-weight:800;min-width:0;white-space:normal;overflow-wrap:anywhere}
#battle.hud81.ux299 .build81 #closeBuild81{min-width:44px;min-height:44px;font-size:13px;padding:4px 8px;background:#45574a;border-color:#91a18b}
#battle.hud81.ux299 .build81 #buildSummary90{background:#172b26b0;border:1px solid #657861;margin:0;padding:4px 6px;border-radius:6px;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:2px 8px;font-size:12px;line-height:1.3}
#battle.hud81.ux299 .build81 #buildSummary90[hidden]{display:none!important}
#battle.hud81.ux299 .build81 #buildSummary90 :is(.hint100,.plan102){display:none}
#battle.hud81.ux299 .build81 #builds{display:grid;flex:1 1 auto;min-height:0;overflow:auto;overscroll-behavior:contain;touch-action:pan-y;align-content:start;grid-template-columns:repeat(2,minmax(0,1fr));gap:5px;padding:0 2px 2px 0;margin:0;scrollbar-width:thin}
#battle.hud81.ux299 .build81.focus299 #builds{grid-template-columns:repeat(3,minmax(0,1fr))}
#battle.hud81.ux299 .build81 #builds button{min-width:0;min-height:48px;padding:4px 5px;background:linear-gradient(#425347,#2e443b);border:1px solid #82917a;color:#f0e6cd;border-radius:7px;font-size:12px;line-height:1.22;overflow-wrap:anywhere;white-space:normal;text-align:left}
#battle.hud81.ux299 .build81 #builds button:disabled{opacity:.66}
#battle.hud81.ux299 .build81 #builds button.facility100{display:flex!important;flex-direction:column;align-items:center;justify-content:flex-start;gap:2px;text-align:center;min-height:114px}
#battle.hud81.ux299 .build81 #builds button.facility100>.facilityIcon100{width:56px!important;height:52px!important;display:grid;place-items:center;margin:0;border-color:#a9af8caa;background:radial-gradient(ellipse at 50% 34%,#9b967250,#31463b);border-radius:6px;flex:none;overflow:hidden}
#battle.hud81.ux299 .build81 #builds button.facility100>.facilityIcon100 svg{width:54px;height:50px}
#battle.hud81.ux299 .build81 #builds button.facility100>strong{font-size:12px;line-height:1.25;color:#f2e1b7;font-weight:750;display:block}
#battle.hud81.ux299 .build81 #builds button.facility100>.compact90{display:none}
#battle.hud81.ux299 .build81 #builds button.facility100>.compare100{display:flex;flex-wrap:wrap;gap:2px;justify-content:center;font-size:11px;line-height:1.2}
#battle.hud81.ux299 .build81 #builds button.facility100>.compare100 span{padding:2px 3px;background:#20362e;color:#e6ead7}
#battle.hud81.ux299 .build81 #builds button.facility100>.recommendLabel102{font-size:11px;color:#f6da9a;line-height:1.1}
#battle.hud81.ux299 .build81 #builds .guideTarget95::after{display:none!important}
#battle.hud81.ux299 .build81:not(.detail299) #builds .compare100 .zero299{display:none}
#battle.hud81.ux299 .build81 #builds button.facility100:disabled .compact90:last-of-type{display:block;color:#ffc2a6;font-size:11px}
#battle.hud81.ux299 .build81 #builds button.recommended102{background:linear-gradient(#5a583a,#3e4834)!important;border-color:#e1c78e!important}
#battle.hud81.ux299 .build81 #builds button.back299{display:none!important}
#battle.hud81.ux299 .build81>.footer299{display:flex;flex:none;gap:5px;margin:0}
#battle.hud81.ux299 .build81>.footer299 button{flex:1;min-height:44px;min-width:44px;padding:5px;font-size:12px;border-color:#88957d;background:#2e473c;color:#f2e4c6}
#battle.hud81.ux299 .build81>.footer299 [hidden]{display:none!important}
#battle.hud81.ux299 .build81.focus299:not(.detail299)>:is(.desc,#plan66,#hammerBox){display:none!important}
#battle.hud81.ux299 .build81:not(.focus299)>:is(.desc,#plan66,#hammerBox){display:none!important}
#battle.hud81.ux299 .build81.detail299 #builds button.facility100>.compact90{display:block;font-size:11px;color:#d5e0cd}
#battle.hud81.ux299 .build81.detail299 #builds{grid-template-columns:1fr}
#battle.hud81.ux299 .build81.detail299 #builds button.facility100{min-height:0;display:grid!important;grid-template-columns:56px minmax(0,1fr);text-align:left;align-items:center}
#battle.hud81.ux299 .build81.detail299 #builds button.facility100>*{grid-column:2}
#battle.hud81.ux299 .build81.detail299 #builds button.facility100>.facilityIcon100{grid-column:1;grid-row:1/5}
#battle.hud81.ux299 .build81.detail299 #builds button.facility100>.compare100{justify-content:flex-start}
#battle.hud81.ux299 .build81.aux299{max-height:65%;overflow:auto}
#battle.hud81.ux299 .build81.aux299 #builds{flex:none;max-height:140px}
#battle.hud81.ux299 .build81.aux299:not(.focus299)>:is(.desc,#plan66,#hammerBox):not([hidden]){display:block!important}
@media(min-width:760px) and (min-aspect-ratio:1/1){#battle.hud81.ux299 .build81{left:auto;right:10px;width:min(420px,46%);max-height:58%}}
#featureView.ux125 :is(.ux125tabs button,.ux125actions button,.ux125detail button,.ux125filters button,.ux125filters select,.ux125slot){min-height:44px!important}
#featureView.ux125 .ux125item{min-width:44px!important}#featureView.ux125 .ux125scroll{overscroll-behavior:contain;touch-action:pan-y}
#featureView.ux125 .ux125fixed{max-height:60%;overflow-y:auto;overscroll-behavior:contain;scrollbar-width:thin}
#lobby #closeFeature{min-width:44px;min-height:44px}
`;
 document.head.append(css);
 const footer=document.createElement('div');footer.className='footer299';const mk=(txt,action)=>{const b=document.createElement('button');b.type='button';b.textContent=txt;b.onclick=action;footer.append(b);return b};
 const back=mk('자리 목록',()=>{const b=root.querySelector('.back299');if(b)b.click()});
 const detail=mk('상세 능력치',()=>{panel.classList.toggle('detail299');detail.textContent=panel.classList.contains('detail299')?'간단히':'상세 능력치'});
 const aux=mk('건설 계획·카드',()=>{panel.classList.toggle('aux299');aux.textContent=panel.classList.contains('aux299')?'접기':'건설 계획·카드'});
 panel.append(footer);
 const previous=renderBuild;let previousFocus=null;
 function refresh(){const focused=phase==='day'&&slotFocus>=0&&!!slots[slotFocus];panel.classList.toggle('focus299',focused);if(previousFocus!==slotFocus){panel.classList.remove('detail299','aux299');detail.textContent='상세 능력치';aux.textContent='건설 계획·카드';previousFocus=slotFocus;root.scrollTop=0}back.hidden=detail.hidden=!focused;aux.hidden=focused;for(const b of root.children){if(b.tagName==='BUTTON'&&b.textContent.trim()==='자리 목록')b.classList.add('back299');const rec=b.querySelector('.recommendLabel102');if(rec){rec.title=rec.textContent;rec.textContent='추천'}for(const stat of b.querySelectorAll('.compare100 span'))if(/^(일일 골드|추정 DPS|최대 병력) 0$/.test(stat.textContent.trim()))stat.classList.add('zero299')} }
 renderBuild=function(){const out=previous.apply(this,arguments);refresh();return out};
 const oldDraw=draw,coarse=matchMedia('(pointer:coarse),(hover:none)');draw=function(){const pad=$('livePad09927'),knob=pad?.firstElementChild;diag.fixedStick=!!pad&&coarse.matches&&!pad.hidden;if(diag.fixedStick&&knob&&!(typeof stick37?.id==='number'&&pad.hasPointerCapture?.(stick37.id))){const x=(stick37?.dx||0)*.56,y=(stick37?.dy||0)*.56;const tr=`translate(calc(-50% + ${x}px),calc(-50% + ${y}px))`;if(knob.style.transform!==tr)knob.style.transform=tr}return oldDraw.apply(this,arguments)};
 const oldSync=syncBuild81;syncBuild81=function(){const r=oldSync.apply(this,arguments);if(!panel.classList.contains('open81')){panel.classList.remove('aux299');aux.textContent='건설 계획·카드'}return r};
 refresh();return diag;
}
