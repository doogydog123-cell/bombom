/* Review-only preview. No simulation, user save, or Studio changes. */
let ctx;
(function(){
 'use strict';
 const $=id=>document.getElementById(id), mode=$('shotMode'), play=$('playShot'), phase=$('shotPhase'), status=$('previewStatus'), retry=$('retryPreview'), value=$('phaseValue');
 let ready=false, running=false, raf=0, t0=null, pos=9;
 const duration=()=>mode.value==='rapid'?320:590;
 function fail(message){
  running=ready=false;cancelAnimationFrame(raf);play.disabled=mode.disabled=phase.disabled=true;
  retry.hidden=false;status.textContent=message+' 게임 파일을 확인하거나 다시 불러오세요.';
 }
 function draw(p){
  pos=Math.max(0,Math.min(15,p));phase.value=String(pos);value.textContent=pos.toFixed(1);
  try{
   for(const sex of ['male','female']){
    const canvas=$(sex);ctx=canvas.getContext('2d');
    ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,canvas.width,canvas.height);ctx.translate(75,50);ctx.scale(.78,.78);
    if(!YAR331.render({sex,phase:pos,kind:'base',flight:true,bodyMode:mode.value,game344:true,pitch344:-12}))throw Error('preview render');
   }
   return true;
  }catch(e){fail('궁수 미리보기 렌더링 실패.');return false}
 }
 function tick(t){
  if(!running)return;
  if(t0===null)t0=t-pos/16*duration();
  const p=(t-t0)%duration()/duration()*16;
  if(draw(Math.min(15,p)))raf=requestAnimationFrame(tick)
 }
 function stop(){
  running=false;cancelAnimationFrame(raf);t0=null;play.textContent='재생';
 }
 play.onclick=()=>{if(!ready)return;if(running){stop();return}running=true;t0=null;play.textContent='일시정지';raf=requestAnimationFrame(tick)};
 phase.oninput=()=>{if(!ready)return;stop();draw(Number(phase.value))};
 mode.onchange=()=>{if(!ready)return;stop();draw(pos)};
 retry.onclick=()=>location.reload();
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
 let timeout;
 // Only the bow and quiver used by this preview must decode. Other equipment is irrelevant.
 Promise.race([
  Promise.resolve().then(async()=>{
   if(typeof YAR331==='undefined'||typeof imgs==='undefined')throw Error('missing scripts');
   const [ok]=await Promise.all([YAR331.load,imgs.bow6.decode(),imgs.quiver6.decode()]);
   if(!ok)throw Error('base assets');equip.bow=equip.quiver=6;
  }),
  new Promise((_,reject)=>{timeout=setTimeout(()=>reject(Error('timeout')),15000)})
 ]).then(()=>{
  clearTimeout(timeout);ready=true;play.disabled=mode.disabled=phase.disabled=false;
  if(draw(9))status.textContent=YAR331.detailReady()&&YAR331.bodyReady()?'비교 준비 완료 · 같은 화살, 같은 장비, 같은 자세':'일부 개선 에셋을 읽지 못해 이전 외형으로 표시 중';
 }).catch(()=>{clearTimeout(timeout);fail('궁수 이미지 준비 실패.')});
})();
