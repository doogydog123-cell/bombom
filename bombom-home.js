// BOMBOM GAMES — native in-game home controls, with existing save adapters.
export async function waitIdle(busy){
 const deadline=Date.now()+15000;
 while(busy()){if(Date.now()>=deadline)throw Error('이전 저장이 아직 진행 중입니다. 다시 시도해 주세요.');await new Promise(r=>setTimeout(r,100))}
}
// Only verified game-owned toolbars / menu rows. Never mount a floating fallback.
const placements={
 ordr:[{host:'body>header .right',className:'bb-home-pc'},{host:'body>header',className:'bb-home-touch'}],
 aura:[{host:'#app>.top'}],
 deepmine1:[{host:'header .brand'}],
 deepmine2:[{host:'header .brand74 .brand'}],
 ForgeKnight:[{host:'#app>header .gold',className:'small'}],
 wanderer:[{host:'body>header',before:'#settingsBtn'}],
 warfactory:[{host:'header.top .tools'}],
 minesweeper:[{host:'#topHud .title-tools'}],
 oneline:[{host:'.olTitle',reuse:true}],
 sweetcrush:[{host:'#sweet-rank',parent:true,reuse:true},{host:'#sweet-rank-game',parent:true,className:'rounded-xl bg-pink-100 border border-pink-300 text-pink-900 px-2 text-sm shrink-0'}],
 suika:[{host:'#headerTools',reuse:true}],
 arrowmaster:[{host:'#hud .bbControls',reuse:true}],
 arrowmaster2:[{host:'#app>header'}],
 apartment:[{host:'#bbApartmentControls'}],
 onsen:[{host:'.app>header .row',replace:true,className:'settingsButton35'}],
 hyperolympic:[{host:'#main>header .row'},{host:'#game .gamehead',before:'#back'},{host:'#ranking .gamehead'}],
 thelastwall:[{host:'#lobby .lobby-head'},{host:'#maptools37'}],
 'naruto-rd':[{host:'main>header',reuse:true}],
 fishbun:[{host:'#fb-control-row',className:'fb-help-open'}],
 bulletqueen:[{host:'#bqPortalBar'}]
};
const root=new URL('./index.html',import.meta.url);
const base=new URL('./',import.meta.url);
const isHome=a=>{try{const u=new URL(a.href,location.href);return u.origin===root.origin&&(u.pathname===root.pathname||u.pathname===base.pathname)}catch{return false}};
const game=new URL('.',location.href).pathname.split('/').filter(Boolean).pop();
export function installHome({save,ready=()=>true,warning='',local=false}){
 if(document.documentElement.dataset.bbHomeInstalled)return;
 const specs=placements[game];if(!specs){console.warn('No in-game home placement:',game);return}
 document.documentElement.dataset.bbHomeInstalled='2';
 const style=document.createElement('style');style.textContent=
 '.bb-home-native{position:static!important;float:none;flex:0 0 auto;white-space:nowrap;cursor:pointer;touch-action:manipulation;vertical-align:middle;margin:0 0 0 3px;line-height:1.2;min-width:0}'+
 'button.bb-home-native{font-size:inherit;padding:4px 7px;min-height:26px}'+
 '.bb-home-native[aria-disabled="true"]{opacity:.55;cursor:default}'+
 '.bb-home-native[hidden]{display:none!important}'+
 '.bb-home-touch{display:none!important}html.touchUI .bb-home-pc{display:none!important}html.touchUI .bb-home-touch:not([hidden]){display:inline-flex!important;align-items:center;padding:3px 5px;font-size:11px;min-height:25px}'+
 '#maptools37 .bb-home-native{pointer-events:auto}'+
 '#fb-control-row .bb-home-native{flex:none;min-height:28px;font-size:12px}'+
 'header .brand>.bb-home-native{font-size:11px;margin-left:5px;padding:2px 5px}';
 document.head.append(style);
 const controls=new Map();let busy=false;
 function isReady(){try{return !!ready()}catch{return false}}
 function mount(){
  for(const spec of specs){
   let host=document.querySelector(spec.host);if(spec.parent)host=host?.parentElement;
   if(!host)continue;
   if(controls.get(spec)?.isConnected)continue;
   let existing=(spec.reuse||spec.replace)?[...host.querySelectorAll('a[href]')].find(isHome):null;
   let b=spec.reuse&&existing?existing:document.createElement('button');
   if(b.tagName==='BUTTON'){b.type='button';b.textContent='⌂ 홈';if(spec.className)b.className=spec.className;}
   if(spec.replace&&existing){existing.replaceWith(b)}else if(!existing||!spec.reuse){const before=spec.before&&host.querySelector(spec.before);if(before?.parentElement===host)host.insertBefore(b,before);else host.append(b)}
   b.classList.add('bb-home-native');b.dataset.bbHomeControl='true';
   b.title='저장 후 봄봄게임즈로 돌아가기';b.setAttribute('aria-label',b.title);
   if(!controls.size&&!document.getElementById('bombomHomeButton'))b.id='bombomHomeButton';
   b.addEventListener('click',e=>{e.preventDefault();e.stopImmediatePropagation();void go()});
   controls.set(spec,b);
   b._bbHomeLabel=[...b.childNodes].map(n=>n.cloneNode(true));
  }
 }
 function update(){
  mount();const enabled=isReady()&&!busy;
  for(const b of controls.values()){
   b.setAttribute('aria-disabled',String(!enabled));if(b.tagName==='BUTTON')b.disabled=!enabled;
   if(busy&&!b.dataset.bbSaving){b.dataset.bbSaving='1';b.textContent='저장 중…';}
   else if(!busy&&b.dataset.bbSaving){delete b.dataset.bbSaving;b.replaceChildren(...b._bbHomeLabel.map(n=>n.cloneNode(true)))}
  }
 }
 async function go(){
  if(busy||!isReady())return;
  if(warning&&!confirm('저장 후 봄봄게임즈로 돌아갈까요?\n\n'+warning))return;
  busy=true;update();
  let timer;
  try{
   const result=await Promise.race([Promise.resolve().then(save),new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('저장 확인 시간이 초과되었습니다. 다시 시도해 주세요.')),25000)})]);
   if(result===false)throw Error('저장 실패');
   clearTimeout(timer);location.assign(root.href);
  }catch(e){clearTimeout(timer);alert('홈 이동을 중단했습니다.\n'+(e?.message||'저장 확인 실패')+'\n게임을 계속하거나 다시 시도할 수 있습니다.');}
  finally{busy=false;update()}
 }
 // Existing login/error-screen links may still leave before a session starts.
 // Once a session is ready, every actual games-list link uses the save adapter.
 document.addEventListener('click',e=>{
  const a=e.target.closest?.('a[href]');if(!a||!isHome(a))return;
  if(a.dataset.bbHomeControl||busy||isReady()){e.preventDefault();e.stopImmediatePropagation();void go()}
 },true);
 update();setInterval(update,500);
}
