/* Fishbun responsive controls patch 0.8.1-r1.
 * Drop-in replacement for controls-help.js in the v0.8.1 HTML restoration.
 * The existing engine, sprites, timers, persistence, and online API stay intact.
 */
(()=>{
 'use strict';
 const main=document.querySelector('main'), nav=main?.querySelector('nav'), hint=main?.querySelector('small');
 if(!main||!nav||!hint||typeof render!=='function'||typeof KEYS==='undefined'||KEYS.join('')!=='123456789*0#')return;
 const sourceRender=render, sourceCookRender=cookRender;
 const keyLabels=['7','8','9','4','5','6','1','2','3','0','.','ENT'];
 const padCodes=['Numpad7','Numpad8','Numpad9','Numpad4','Numpad5','Numpad6','Numpad1','Numpad2','Numpad3','Numpad0','NumpadDecimal','NumpadEnter'];
 const rowCodes=['Digit7','Digit8','Digit9','Digit4','Digit5','Digit6','Digit1','Digit2','Digit3','Digit0','Minus','Equal'];
 const build=(tag,props={},parent)=>{const el=document.createElement(tag);Object.assign(el,props);if(parent)parent.append(el);return el};
 const controls=build('div',{id:'fb-controls'});nav.before(controls);controls.append(nav);
 const btn=k=>nav.querySelector(`[data-key="${k}"]`);
 btn('ok').before(btn('3'));
 const footer=build('div',{id:'fb-control-row'},controls);hint.id='fb-control-hint';footer.append(hint);
 const menuButton=build('button',{id:'fb-dual-menu',type:'button',textContent:'메뉴'},footer);
 const helpButton=build('button',{id:'fb-help-open',type:'button',textContent:'? 조작법',title:'조작법 (H / F2)'},footer);
 const saveButton=build('button',{id:'fb-manual-save',type:'button',textContent:'저장',title:'수동 저장 · 창 닫기/새로고침은 저장하지 않습니다'},footer);
 saveButton.addEventListener('click',()=>void manualFishbunSave());
 saveButton.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' ')e.stopPropagation()});
 const cookPanel=build('section',{className:'fb-panel fb-cook-panel'});
 const salePanel=build('section',{className:'fb-panel fb-sale-panel'});
 main.prepend(cookPanel,salePanel);
 const cookHead=build('div',{className:'fb-panel-head',textContent:'붕어빵 굽기'},cookPanel);
 const cookCanvas=build('canvas',{id:'fb-cook-canvas',width:240,height:243},cookPanel);cookCanvas.setAttribute('aria-label','붕어빵 틀 12개 및 화력 펌프');
 const cookCtx=cookCanvas.getContext('2d');cookCtx.imageSmoothingEnabled=false;
 const cookActions=build('div',{className:'fb-panel-actions'},cookPanel);
 const pumpButton=build('button',{type:'button',className:'fb-pump',textContent:'화력 펌프 · Space'},cookActions);
 const itemButton=build('button',{type:'button',className:'fb-item',textContent:'아이템 · R'},cookActions);
 const saleHead=build('div',{className:'fb-panel-head',textContent:'손님 응대'},salePanel);
 salePanel.append(canvas);
 const saleActions=build('div',{className:'fb-panel-actions'},salePanel);
 const sales=[1,2,3].map((n,i)=>build('button',{type:'button',className:'fb-sell',textContent:`${n}개 판매 · ${'ASD'[i]}`},saleActions));
 const dialog=build('dialog',{id:'fb-controls-help'},document.body);dialog.setAttribute('aria-labelledby','fb-controls-title');
 dialog.innerHTML=`<h2 id="fb-controls-title">붕어빵 타이쿤 3 조작법</h2><p class="fb-help-note">게임 중 도움말을 열면 시간이 멈춥니다. 저장은 홈·수동 저장·10분 자동 저장만 지원합니다. 창 닫기/새로고침/강제 종료는 저장하지 않습니다.</p><h3>1. 굽기 · 오른손</h3><div class="fb-pad">${keyLabels.map(x=>`<span>${x==='ENT'?'Enter':x}</span>`).join('')}</div><p>오른쪽 숫자 키패드의 위치대로 빵틀을 조작합니다. 빈 틀 → 반죽, 노릇해지면 다시 눌러 뒤집기, 반대편도 익으면 다시 눌러 꺼내기. 틀을 직접 터치해도 됩니다.</p><p><b>Space / 일반 Enter / 펌프 터치:</b> 화력 올리기. 오른쪽 Enter는 마지막 빵틀입니다. Num Lock 상태와 무관하게 물리 위치로 판정합니다.</p><p>숫자 키패드가 없는 경우: 키보드 윗줄 1~9는 화면에 표시된 같은 숫자, 0 / - / =는 마지막 줄의 0 / . / Enter에 대응합니다.</p><h3>2. 판매 · 왼손</h3><p><b>Q / W / E:</b> 왼쪽 / 가운데 / 오른쪽 손님 선택. 손님을 직접 터치하거나 ← / →로 선택해도 됩니다.</p><p><b>A / S / D:</b> 선택한 손님에게 1 / 2 / 3개 판매. 화면 아래 판매 버튼도 동일합니다. 손님 선택만으로 판매되지는 않습니다.</p><p>재고는 앞에서부터 판매합니다. 황금빵은 2개 분량이며 유치원생은 주문보다 1개 더 필요합니다. 덤으로 콤보가 발생할 수 있습니다. 원래 판매 판정은 변경하지 않았습니다.</p><h3>3. 모드별 조작</h3><p>노멀: 굽기와 판매가 동시에 보입니다. 버닝: 굽기 전용. 러쉬: 판매 전용(기존 숫자 1~3 판매도 사용 가능). 연습은 원래 단계별 전환을 유지합니다.</p><p><b>R:</b> 아이템(노멀). <b>Esc:</b> 메뉴. <b>H / F2:</b> 도움말. 연습 중 E는 기존 아이템 키, ↑/↓/Tab은 화면 전환입니다.</p><div class="actions"><button type="button" id="fb-help-close">닫기 / 계속하기</button></div>`;
 const css=build('style',{},document.head);css.textContent=`
 #fb-manual-save{flex-shrink:0;min-height:30px;padding:3px 8px;background:#365f77;border-color:#75a7b9;touch-action:manipulation}#fb-control-row{flex-wrap:wrap}#fb-controls{display:flex;flex-direction:column;gap:4px;width:min(96vw,480px);max-width:100%;flex-shrink:0}#fb-controls nav{width:100%}#fb-control-row{display:flex;align-items:center;gap:6px;min-height:30px}#fb-control-hint{flex:1;display:block;font-size:11px;line-height:1.25;text-align:left;color:#fff0ba;overflow-wrap:anywhere}#fb-help-open,#fb-dual-menu{flex-shrink:0;min-height:30px;padding:3px 9px;background:#72522b;border-color:#e6bd71;touch-action:manipulation}#fb-dual-menu{display:none;background:#3e3a50;border-color:#7b748b}
 .fb-panel{display:flex;flex-direction:column;align-items:stretch;gap:5px;min-width:0;min-height:0}.fb-cook-panel,.fb-panel-head,.fb-panel-actions{display:none}.fb-sale-panel{align-items:center}main .fb-sale-panel>canvas{width:min(96vw,calc((100dvh - 142px)*.75),480px);max-width:100%;height:auto;flex-shrink:0}
 #fb-controls[data-view=sale] [data-key="1"],#fb-controls[data-view=sale] [data-key="2"],#fb-controls[data-view=sale] [data-key="3"]{background:#ffe18a;color:#3a2814;border-color:#ffedb6}#fb-controls[data-view=sale] [data-key="ok"],#fb-controls[data-view=burn] [data-key="switch"],#fb-controls[data-view=rush] [data-key="switch"]{opacity:.6}
 main.fb-dual{--fb-panel-width:min(480px,calc((100vw - 38px)*.5),calc((100dvh - 130px)*.75));display:grid;grid-template-columns:repeat(2,var(--fb-panel-width));grid-template-areas:'cook sale' 'footer footer';grid-template-rows:max-content max-content;align-content:center;justify-content:center;align-items:start;gap:10px 14px;width:100%;max-width:1100px;height:100dvh;padding:8px max(8px,env(safe-area-inset-right)) max(8px,env(safe-area-inset-bottom)) max(8px,env(safe-area-inset-left));}
 main.fb-dual .fb-cook-panel{grid-area:cook;display:flex}main.fb-dual .fb-sale-panel{grid-area:sale;align-items:stretch}main.fb-dual .fb-panel-head{display:flex;align-items:center;justify-content:space-between;min-height:20px;padding:3px 8px;border:1px solid #777181;border-radius:5px;background:#363247;color:#fff1bc;font-weight:bold;font-size:13px;line-height:1.1}main.fb-dual .fb-panel-actions{display:flex;gap:4px;width:100%}main.fb-dual .fb-panel-actions>button{flex:1;min-width:0;min-height:34px;padding:3px 2px;font-size:12px;line-height:1.2}main.fb-dual .fb-sell{background:#ffe18a;color:#362714;border-color:#ffedb6}main.fb-dual .fb-sell:active{background:#f4ba42}main.fb-dual .fb-pump{background:#9f4c35;border-color:#ef9871}main.fb-dual .fb-item{background:#365f77;border-color:#75a7b9}main.fb-dual .fb-item:disabled{opacity:.5;cursor:default}
 main.fb-dual .fb-panel>canvas{width:100%;max-width:none;height:auto;display:block;box-sizing:border-box;border:1px solid #9993ad;box-shadow:0 2px 10px #0007;image-rendering:pixelated;touch-action:none}main.fb-dual .fb-cook-panel>canvas{aspect-ratio:240/243}main.fb-dual .fb-sale-panel>canvas{aspect-ratio:240/320}main.fb-dual #fb-controls{grid-area:footer;width:100%;max-width:none}main.fb-dual #fb-controls nav{display:none}main.fb-dual #fb-dual-menu{display:block}main.fb-dual #fb-control-row{width:100%;min-height:28px}main.fb-dual #fb-control-hint{font-size:12px}
 #fb-controls-help{width:min(94vw,470px);max-height:min(86dvh,680px);overflow:auto;overscroll-behavior:contain;touch-action:pan-y;line-height:1.45;padding:16px;color:#28233b}#fb-controls-help h2{font-size:18px}#fb-controls-help h3{font-size:15px;margin:14px 0 5px}#fb-controls-help p{font-size:13px;line-height:1.5}#fb-controls-help .fb-help-note{color:#5e5036}#fb-controls-help .fb-pad{display:grid;grid-template-columns:repeat(3,1fr);gap:4px;max-width:235px;margin:8px auto}#fb-controls-help .fb-pad span{text-align:center;padding:5px;border:1px solid #9d8456;border-radius:4px;background:#ffdf8d;font-weight:700}#fb-controls-help .actions{position:sticky;bottom:0;background:#fff3ce;padding-top:8px}#fb-help-close{width:100%;min-height:40px;touch-action:manipulation}
 @media(orientation:landscape) and (max-height:600px){main:not(.fb-dual) #fb-controls{width:min(190px,36vw)}main:not(.fb-dual) .fb-sale-panel>canvas{width:min(60vw,calc((100dvh - 12px)*.75));}main:not(.fb-dual) #fb-control-row{flex-wrap:wrap}main:not(.fb-dual) #fb-control-hint{min-width:100%;font-size:10px}}
 @media(max-width:680px) and (orientation:portrait),(max-width:560px){main.fb-dual{--fb-panel-width:min(calc(100vw - 16px),calc((100dvh - 162px)*.426),380px);grid-template-columns:var(--fb-panel-width);grid-template-areas:'sale' 'cook' 'footer';grid-template-rows:max-content max-content max-content;gap:5px;align-content:center;padding:4px 8px max(4px,env(safe-area-inset-bottom))}main.fb-dual .fb-panel{gap:2px}main.fb-dual .fb-panel-head{min-height:16px;font-size:11px;padding:2px 5px}main.fb-dual .fb-panel-actions>button{min-height:30px;font-size:11px}main.fb-dual #fb-control-hint{font-size:10px}main.fb-dual #fb-help-open,main.fb-dual #fb-dual-menu{font-size:11px;min-height:28px;padding:3px 5px}main.fb-dual #fb-control-row{gap:4px}}
 @media(max-height:430px) and (orientation:landscape){main.fb-dual{--fb-panel-width:min(calc((100vw - 30px)*.5),calc((100dvh - 110px)*.75),480px);gap:4px 10px}main.fb-dual .fb-panel{gap:2px}main.fb-dual .fb-panel-head{min-height:16px;font-size:11px}main.fb-dual .fb-panel-actions>button{min-height:27px;font-size:11px}main.fb-dual #fb-control-row{min-height:24px}main.fb-dual #fb-help-open,main.fb-dual #fb-dual-menu{min-height:24px}}
 `;
 const dual=()=>fbReady&&screen==='play'&&g&&!g.over&&g.mode===0&&!g.tutorial;
 const blocked=()=>!fbReady||!!document.querySelector('dialog[open]');
 function withView(view,fn){const run=g;if(!run)return;const old=run.view;run.view=view;try{return fn()}finally{run.view=old}}
 // Original KEYS is used for game input AND rendering; change it only during the synchronous cooking draw.
 cookRender=function(){const old=KEYS.slice();try{keyLabels.forEach((k,i)=>KEYS[i]=k);sourceCookRender()}finally{old.forEach((k,i)=>KEYS[i]=k)}};
 let last='';
 function refresh(){
  const isDual=!!dual(),play=!!(g&&(screen==='play'||screen==='pause')),sale=play&&g.view==='sale',mode=play?g.mode:-1,view=isDual?'dual':sale?'sale':mode===1?'burn':play?'cook':'menu';
  main.classList.toggle('fb-dual',isDual);
  const stock=play?g.stock.length:0,has=play&&!!g.customers[g.selected],items=play?g.items.length:0;
  const sig=[view,mode,stock,has,items,screen,play&&g.tutorial].join(':');if(last===sig)return;last=sig;controls.dataset.view=view;
  itemButton.disabled=!items;
  btn('switch').textContent=mode===0?(sale?'굽기 화면으로':'판매 화면으로'):mode===1?'굽기 전용':mode===2?'판매 전용':'↑ / 화면 전환';
  btn('ok').textContent=play?(sale?'OK':'OK / 펌프'):'OK / 선택';
  for(let n=1;n<=3;n++)btn(String(n)).textContent=sale?`${n}개 판매`:play?`${keyLabels[n-1]}번 틀`:String(n);
  hint.textContent=isDual?`재고 ${stock}개 · 틀 / 손님 터치` : sale?`손님 선택 → 1~3개 판매 · 재고 ${stock}개`:play?'틀 3번: 반죽 → 뒤집기 → 꺼내기':'방향키 / 터치로 메뉴 선택';
 }
 render=function(){
  refresh();
  if(!dual())return sourceRender();
  // One simulation, two synchronous renders. No duplicate tick(), save(), or scoring calls.
  withView('cook',()=>{sourceRender();cookCtx.clearRect(0,0,240,243);cookCtx.drawImage(canvas,0,48,240,243,0,0,240,243)});
  return withView('sale',()=>sourceRender());
 };
 function action(fn){if(blocked()||screen!=='play'||!g||g.over)return;fn();audio.sync(true);refresh()}
 const cook=i=>action(()=>withView('cook',()=>mold(i)));
 const pumpNow=()=>action(()=>withView('cook',()=>pump()));
 const sellNow=n=>action(()=>withView('sale',()=>sell(n)));
 const itemNow=()=>action(()=>useItem());
 const selectNow=i=>action(()=>{if(g.customers[i])g.selected=i});
 function coords(el,e,w,h){const r=el.getBoundingClientRect();return [(e.clientX-r.left-el.clientLeft)*w/el.clientWidth,(e.clientY-r.top-el.clientTop)*h/el.clientHeight]}
 function pointerOK(e){return e.button===0||e.pointerType==='touch'||e.pointerType==='pen'}
 cookCanvas.addEventListener('pointerdown',e=>{
  if(!dual()||blocked()||!pointerOK(e))return;e.preventDefault();const [x,cy]=coords(cookCanvas,e,240,243),y=cy+48;
  for(let i=0;i<12;i++){const mx=38+i%3*56,my=64+Math.floor(i/3)*51;if(x>=mx&&x<mx+56&&y>=my&&y<my+48){cook(i);return}}
  if(x>=0&&x<35&&y>=110&&y<290)pumpNow();
 });
 // The original canvas listener uses the global hit list. Intercept only the normal split view.
 canvas.addEventListener('pointerdown',e=>{
  if(!dual())return;e.stopImmediatePropagation();if(blocked()||!pointerOK(e))return;e.preventDefault();render();
  const [x,y]=coords(canvas,e,240,320);const h=[...hits].reverse().find(h=>x>=h.x&&x<h.x+h.w&&y>=h.y&&y<h.y+h.h);
  if(h)action(()=>withView('sale',h.fn));
 },true);
 pumpButton.addEventListener('click',()=>{if(dual())pumpNow()});itemButton.addEventListener('click',()=>{if(dual())itemNow()});sales.forEach((b,i)=>b.addEventListener('click',()=>{if(dual())sellNow(i+1)}));
 menuButton.addEventListener('click',()=>{if(dual()&&!blocked()){key('back');audio.sync(true);refresh()}});
 let resume=false;
 function show(){if(blocked())return;resume=screen==='play';if(resume){screen='pause';audio.sync(true);refresh()}dialog.showModal();dialog.scrollTop=0;document.getElementById('fb-help-close').focus({preventScroll:true})}
 helpButton.addEventListener('click',show);document.getElementById('fb-help-close').addEventListener('click',()=>dialog.close());
 dialog.addEventListener('close',()=>{if(resume&&fbReady&&screen==='pause'&&!document.hidden)screen='play';resume=false;audio.sync(true);refresh();if(fbReady&&!document.querySelector('dialog[open]'))helpButton.focus({preventScroll:true})});
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&dialog.open){resume=false;dialog.close()}});
 document.addEventListener('keydown',e=>{
  if(dialog.open){if(['Escape','h','H','F2'].includes(e.key)){e.preventDefault();dialog.close()}e.stopImmediatePropagation();return}
  if(e.target===saveButton)return;
   if(blocked()||e.ctrlKey||e.metaKey||e.altKey||e.isComposing||['INPUT','TEXTAREA','SELECT'].includes(e.target?.tagName)||e.target?.isContentEditable)return;
  const take=(fn,prevent=true)=>{if(prevent)e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)fn?.()};
  const lower=e.key.toLowerCase();
  if(lower==='h'||e.key==='F2'){take(show);return}
  if(screen!=='play'||!g||g.over)return;
  const p=padCodes.indexOf(e.code),r=rowCodes.indexOf(e.code),split=!!dual();
  if(split){
   if(p>=0||r>=0){take(()=>cook(p>=0?p:r));return}
   if(['q','w','e'].includes(lower)){take(()=>selectNow('qwe'.indexOf(lower)));return}
   if(['a','s','d'].includes(lower)){take(()=>sellNow('asd'.indexOf(lower)+1));return}
   if(lower==='r'){take(itemNow);return}
   if(e.code==='Space'||e.code==='Enter'||e.key===' '){take(pumpNow);return}
   if(e.key==='ArrowLeft'||e.key==='ArrowRight'){take(()=>action(()=>select(e.key==='ArrowLeft'?-1:1)));return}
   if(e.key==='Tab'){take(null,false);return} // allow keyboard focus; no legacy view toggle
   if(e.key==='ArrowUp'||e.key==='ArrowDown'){take(null);return}
  }else if(g.view==='cook'){
   if(p>=0||r>=0){take(()=>cook(p>=0?p:r));return}
  }else if(g.view==='sale'){
   if(['q','w','e'].includes(lower)&&!g.tutorial){take(()=>selectNow('qwe'.indexOf(lower)));return}
   if(['a','s','d'].includes(lower)){take(()=>sellNow('asd'.indexOf(lower)+1));return}
   if(/^Numpad[123]$/.test(e.code)){take(()=>sellNow(Number(e.code.slice(-1))));return}
  }
  if(lower==='r'){take(itemNow);return}
 },true);
 refresh();render();
})();
