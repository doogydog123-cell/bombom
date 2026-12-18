/* Hook only the original isolated renderer. Never changes score, targets or move count. */
;(()=>{const opts=globalThis.R2_PREVIEW_OPTIONS||{};if(!opts.isolated||!globalThis.R2FX)return;const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;const fx=R2FX.create({reduced});let trailClock=0;const oldBurst=spawnShockwave,oldLaser=spawnLaserBeam,oldRay=spawnRainbowRay,oldDraw=drawBoard,oldInit=initStage,oldSkip=requestBonusSkip;
 spawnShockwave=function(c,r,color,radius=3){oldBurst(c,r,color,radius);if(!bonusSkipRequested)fx.burst(c,r,color,radius)};
 spawnLaserBeam=function(r,c,dir,color,width=1){oldLaser(r,c,dir,color,width);if(!bonusSkipRequested)fx.laser(r,c,dir,color,width)};
 spawnRainbowRay=function(c,r,tc,tr,color){oldRay(c,r,tc,tr,color);if(!bonusSkipRequested)fx.ray(c,r,tc,tr,color)};
 initStage=function(id){fx.clear();trailClock=0;return oldInit(id)};
 requestBonusSkip=function(){oldSkip();if(bonusSkipRequested)fx.clear()};
 drawBoard=function(dt){oldDraw(dt);if(bonusSkipRequested){fx.clear();return}trailClock+=Math.min(.05,Math.max(0,dt));if(trailClock>=.035){trailClock=0;for(const f of flyingFishes.slice(0,6)){const t=f.progress;fx.trail(f.startX+(f.targetX-f.startX)*t,f.startY+(f.targetY-f.startY)*t-Math.sin(t*Math.PI)*1.8,'#ffd36c')}}fx.draw(ctx,dt,cellSize,COLS,ROWS)};
 globalThis.R2FXStats=()=>fx.stats();
 const result=showResultModal;showResultModal=function(win,stars){result(win,stars);const title=document.getElementById('result-title');if(!title)return;let im=document.getElementById('r2-result-art');if(!im){im=document.createElement('img');im.id='r2-result-art';title.before(im)}im.className='r2-result-art '+(win?'win':'loss');im.src=opts.images['hero/mascot_'+(win?'victory':'retry')];im.alt=win?'기뻐하는 캔디 공주':'응원하는 캔디 공주';const modal=document.getElementById('modal-result');modal?.classList.toggle('r2-win',!!win);modal?.classList.toggle('r2-loss',!win);};
 const title=document.getElementById('screen-title')?.querySelector('.glass-panel');if(title){const im=document.createElement('img');im.className='r2-mascot-welcome';im.src=opts.images['hero/mascot_welcome'];im.alt='';im.setAttribute('aria-hidden','true');title.querySelector('.r2-cover')?.after(im);}
 const panel=document.querySelector('.r2-reward-notice');if(panel){const im=document.createElement('img');im.className='r2-mascot-reward';im.src=opts.images['hero/mascot_reward'];im.alt='';panel.before(im);}
})();
