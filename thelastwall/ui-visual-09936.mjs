// Minimal floating combat HUD + transparent vector menu icons. No game callbacks replaced.
export function installVisualUI36(){
 const css=document.createElement('style');css.id='visual36';css.textContent=`
 #lobby button:not(:disabled),#battle button:not(:disabled){transition:filter .075s,translate .075s,box-shadow .075s;touch-action:manipulation}
 #lobby button:not(:disabled):active,#battle button:not(:disabled):active,#lobby button.pressed36,#battle button.pressed36{translate:0 2px!important;filter:brightness(.77)!important;box-shadow:inset 0 2px 5px #0b1619b0!important}
 #lobby button:focus-visible,#battle button:focus-visible{outline:2px solid #ecd19b;outline-offset:2px}
 #lobby #homeActions88 button:before,#lobby #lobbyReset:before,#lobby #depart:before{background-image:var(--icon36,none)!important;background-size:contain!important;background-repeat:no-repeat!important;width:24px!important;height:24px!important;margin-right:5px!important;flex:none;vertical-align:middle}
 #lobby #navTabs86 button:nth-child(1) span{background-image:url('assets/icons36/battle.svg')!important}
 #lobby #navTabs86 button:nth-child(2) span{background-image:url('assets/icons36/gear.svg')!important}
 #lobby #navTabs86 button:nth-child(3) span{background-image:url('assets/icons36/chest.svg')!important}
 #lobby #navTabs86 button:nth-child(4) span{background-image:url('assets/icons36/chapter.svg')!important}
 #lobby #navTabs86 button:nth-child(5) span{background-image:url('assets/icons36/settings.svg')!important}
 #lobby .wallet>div:before{background-size:contain!important;background-repeat:no-repeat!important;background-color:transparent!important;box-shadow:none!important}
 #lobby .wallet>div:nth-child(1):before{background-image:url('assets/icons36/coin.svg')!important}#lobby .wallet>div:nth-child(2):before{background-image:url('assets/icons36/gem.svg')!important}#lobby .wallet>div:nth-child(3):before{background-image:url('assets/icons36/energy.svg')!important}
 #battle.hud81.ux299 .top81{display:grid!important;grid-template-columns:44px minmax(0,1fr) 66px!important;grid-template-rows:36px 27px 16px;gap:2px 7px!important;max-width:420px;margin:0 auto!important;top:max(7px,env(safe-area-inset-top))!important;background:none!important;box-shadow:none!important;border:0!important;padding:0!important;pointer-events:none}
 #battle.hud81.ux299 #pause13{height:44px!important;min-height:44px!important;pointer-events:auto;justify-self:start;background:#36594ee6!important;border-color:#a2b39b!important}
 #battle.hud81.ux299 #level81{top:0!important;left:51px!important;right:73px!important;font-size:11px!important;text-shadow:0 1px 3px #000}
 #battle.hud81.ux299 .top81 .xp{margin-top:14px!important;height:13px!important;max-width:100%;width:100%;background:#242b23ee!important}
 #battle.hud81.ux299 #gold81{margin-top:9px!important;padding:4px 5px!important;background:#302c1ac0!important;border-radius:5px;text-align:center;color:#fff3ca}
 #battle.hud81.ux299 #wave81{grid-column:2!important;grid-row:2!important;display:flex!important;justify-content:center;gap:4px!important;padding:0!important;margin:0!important}
 #battle.hud81.ux299 .top81 .hpPair45{grid-row:3!important;grid-column:2!important;margin:0!important;width:100%;min-width:0;background:none!important}
 #battle.hud81.ux299 .top81 .hpPair45 small{font-size:9px!important;line-height:10px!important;display:block!important;text-shadow:0 1px 2px #000}
 #battle.hud81.ux299 .top81 .hpPair45 .bar{height:4px!important;background:#222b23e8!important}
 #battle.hud81.ux299 #banner{top:88px!important;max-width:57%!important;background:#292d22c4!important;font-size:11px!important}
 #battle.hud81.ux299 #boss47{top:100px!important;max-width:320px;margin-inline:auto}
 #battle.hud81.ux299 #event49{top:126px!important}
 #battle.hud81.ux299 .battle50{top:112px!important;max-width:min(260px,calc(100% - 75px))!important;left:9px!important;right:auto!important}
 #battle.hud81.ux299:has(#boss47:not([hidden])) .battle50,#battle.hud81.ux299:has(#event49:not([hidden])) .battle50{top:158px!important}
 @media(min-width:760px){#battle.hud81.ux299 .top81{max-width:460px}#battle.hud81.ux299 #banner{top:12px!important;left:12px!important;max-width:200px!important}#battle.hud81.ux299 .battle50{top:58px!important}}
 /* RC2: keep the narrow-screen wave summary, boss meter and transient notice on separate rows. */
 #battle.hud81.ux299:has(#boss47:not([hidden])) #event49{top:136px!important}
 @media(max-width:759px){
  #battle.hud81.ux299 #banner{top:94px!important;max-width:calc(100% - 18px)!important}
  #battle.hud81.ux299 #boss47{top:136px!important}
  #battle.hud81.ux299 #event49{top:130px!important}
  #battle.hud81.ux299:has(#boss47:not([hidden])) #event49{top:174px!important}
 }
 @media(prefers-reduced-motion:reduce){#lobby button,#battle button{transition:none!important}}
 `;document.head.append(css);
 const icons=[['장비','gear'],['영웅','hero'],['보상 센터','chest'],['보상','chest'],['성장','guide'],['진행','guide'],['챕터','chapter'],['순찰','patrol']];
 function refresh(){for(const b of document.querySelectorAll('#homeActions88 button,#lobbyReset,#depart')){const text=b.textContent||'',name=b.id==='lobbyReset'?'settings':b.id==='depart'?'battle':text.includes('챕터')?'chapter':icons.find(([key])=>text.includes(key))?.[1]||'guide',v=`url('assets/icons36/${name}.svg')`;if(b.style.getPropertyValue('--icon36')!==v)b.style.setProperty('--icon36',v)}}
 const h=document.getElementById('homeActions88');if(h)new MutationObserver(refresh).observe(h,{childList:true,subtree:true,characterData:true});refresh();
 // Pointer capture can suppress CSS :active on touch; explicit visual state follows release/cancel.
 let pressed=null;const clear=()=>{pressed?.classList.remove('pressed36');pressed=null};document.addEventListener('pointerdown',e=>{clear();const b=e.target.closest?.('#lobby button,#battle button');if(b&&!b.disabled){pressed=b;b.classList.add('pressed36')}},true);for(const k of ['pointerup','pointercancel','lostpointercapture'])document.addEventListener(k,clear,true);window.addEventListener('blur',clear);document.addEventListener('visibilitychange',clear);
}
