// Deployment-only loading diagnostics. Does not alter game state or save storage.
(function(){
  let ready=false, failed=false;
  window.SingungDeployBoot231=Object.freeze({get failed(){return failed;}});
  const required=new Set(['src-ENGINE','src-GROWTH','src-ASSETS','src-MONSTER29','src-VISUALS','src-SAVE49','src-UI']);
  function show(message){
    if(ready||failed)return;
    failed=true;
    const render=()=>{
      if(ready)return;
      const gate=document.getElementById('settlementGate');
      const app=document.getElementById('app');
      if(!gate||!app)return;
      app.inert=true;gate.hidden=false;
      document.getElementById('settlementTitle').textContent='게임 파일을 불러오지 못했습니다';
      document.getElementById('settlementInfo').textContent=message+' 기존 저장을 삭제하지 말고 배포 파일과 캐시를 확인하세요.';
      const retry=document.getElementById('bootRetry231');retry.hidden=false;retry.onclick=()=>location.reload();
    };
    if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',render,{once:true});else render();
  }
  window.addEventListener('error',e=>{
    if(ready)return;
    if(e.target instanceof HTMLScriptElement && required.has(e.target.id)) show('필수 스크립트 로드 실패: '+e.target.id+'.');
    else if(e instanceof ErrorEvent && e.filename && /\/js\//.test(e.filename)) show('게임 초기화 오류.');
  },true);
  window.addEventListener('singung:boot-ready',()=>{if(failed)return;ready=true;const retry=document.getElementById('bootRetry231');if(retry)retry.hidden=true;},{once:true});
  window.addEventListener('load',()=>{if(!ready)show('게임 초기화가 완료되지 않았습니다.');},{once:true});
})();
