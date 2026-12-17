// BOMBOM GAMES: explicit save-before-home; never sign out or discard progress on failure.
export async function waitIdle(busy){
 const deadline=Date.now()+15000;
 while(busy()){if(Date.now()>=deadline)throw Error('이전 저장이 아직 진행 중입니다. 다시 시도해 주세요.');await new Promise(r=>setTimeout(r,100))}
}
export function installHome({save,ready=()=>true,warning='',local=false}){
 if(document.getElementById('bombomHomeButton'))return;
 const b=document.createElement('button');b.id='bombomHomeButton';b.type='button';b.textContent='⌂ 홈';b.title='저장 후 봄봄게임즈로 돌아가기';b.setAttribute('aria-label',b.title);
 b.style.cssText='position:fixed;top:max(8px,env(safe-area-inset-top));right:max(8px,env(safe-area-inset-right));z-index:99990;min-height:36px;min-width:52px;padding:6px 9px;border:1px solid #a9c1dd;border-radius:9px;background:#182638ed;color:#fff;font:bold 13px system-ui,sans-serif;box-shadow:0 2px 8px #0005;cursor:pointer;touch-action:manipulation;';
 const update=()=>{if(!busy)b.hidden=!ready()};let busy=false;
 const root=new URL('../index.html',location.href);
 async function go(){
  if(busy||!ready())return;
  if(!confirm('현재 '+(local?'기기':'계정')+' 기록을 저장하고 봄봄게임즈로 돌아갈까요?'+(warning?'\n\n'+warning:'')))return;
  busy=true;b.disabled=true;b.textContent='저장 중…';
  const d=document.createElement('dialog');d.style.cssText='max-width:calc(100vw - 36px);padding:20px;border:1px solid #91a9c4;border-radius:12px;background:#182638;color:white;font:15px system-ui;text-align:center';
  d.textContent='저장 중입니다. 완료되면 메인으로 이동합니다.';d.addEventListener('cancel',e=>e.preventDefault());document.body.append(d);
  let timer;
  try{
   if(typeof d.showModal==='function')d.showModal();
   await Promise.race([Promise.resolve().then(save),new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('저장 확인 시간이 초과되었습니다. 다시 시도해 주세요.')),25000)})]);
   clearTimeout(timer);location.assign(root.href);
  }catch(e){clearTimeout(timer);alert('홈 이동을 중단했습니다.\n'+(e?.message||'저장 확인 실패')+'\n게임을 계속하거나 다시 시도할 수 있습니다.');}
  finally{d.remove();busy=false;b.disabled=false;b.textContent='⌂ 홈';update()}
 }
 b.addEventListener('click',e=>{e.stopPropagation();void go()});
 document.body.append(b);update();setInterval(update,500);
 document.addEventListener('click',e=>{
  if(!ready())return;const a=e.target.closest?.('a[href]');if(!a)return;
  const u=new URL(a.href,location.href);const base=new URL('../',location.href);
  if(u.origin===root.origin&&(u.pathname===root.pathname||u.pathname===base.pathname)){e.preventDefault();e.stopImmediatePropagation();void go()}
 },true);
}
