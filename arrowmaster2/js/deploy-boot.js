// Deployment-only loading diagnostics. Does not alter game state or save storage.
(function(){
  let ready=false, failed=false;
  const assetIssues=new Set(), assetScripts=new Map([["src-STUDIO1","기존 에셋 목록"],["src-STUDIO2","최신 에셋 목록"],["src-SPIRIT","정령 모션 목록"],["src-ADAPTER2","에셋 어댑터"],["src-POSE331","궁수 기본 모션"],["src-POSE333","궁수 전신 모션"],["src-ARCHER331","신규 궁수 렌더러"]]);
  window.SingungDeployBoot231=Object.freeze({get failed(){return failed;},get assetIssues(){return [...assetIssues];}});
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
    if(e.target instanceof HTMLScriptElement && assetScripts.has(e.target.id)){assetIssues.add(assetScripts.get(e.target.id));return;}
    if(e instanceof ErrorEvent && e.filename){
      const file=e.filename.split('?')[0].split('/').pop();
      const optional={'pose331.js':'궁수 기본 모션','pose333.js':'궁수 전신 모션','archer331.js':'신규 궁수 렌더러'};
      if(optional[file]){assetIssues.add(optional[file]);return;}
    }
    if(ready)return;
    if(e.target instanceof HTMLScriptElement && required.has(e.target.id)) show('필수 스크립트 로드 실패: '+e.target.id+'.');
    else if(e instanceof ErrorEvent && e.filename && /\/js\//.test(e.filename)) show('게임 초기화 오류.');
  },true);
  window.addEventListener('singung:boot-ready',()=>{if(failed)return;ready=true;const retry=document.getElementById('bootRetry231');if(retry)retry.hidden=true;},{once:true});
  window.addEventListener('load',()=>{if(!ready){show('게임 초기화가 완료되지 않았습니다.');return;}
    if(!window.SINGUNG_STUDIO_MANIFEST)assetIssues.add('기존 에셋 목록');
    if(window.SINGUNG_STUDIO_MANIFEST2?.schema!=='singung2.manifest/2')assetIssues.add('최신 에셋 목록');
    if(!window.YAR287)assetIssues.add('정령 모션 목록');
    if(!window.SingungStudio)assetIssues.add('에셋 어댑터');
    if(!window.Pose331)assetIssues.add('궁수 기본 모션');
    if(!window.Pose333)assetIssues.add('궁수 전신 모션');
    if(!window.YAR331)assetIssues.add('신규 궁수 렌더러');
    if(assetIssues.size){
      const tag=document.querySelector('#app header .tag');
      if(tag){tag.title='에셋 초기화 확인 필요: '+[...assetIssues].join(', ');tag.textContent+=' · 에셋 확인';}
    }
  },{once:true});
})();
