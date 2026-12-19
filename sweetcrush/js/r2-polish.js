(()=>{if(globalThis.R2_BOOT_FAILED)return;const $=id=>document.getElementById(id),opts=R2_PREVIEW_OPTIONS;
const game=$('screen-game'),title=$('screen-title'),hud=game.querySelector('.hud-top'),goal=$('hud-goal-box');
const banner=document.createElement('div');banner.className='r2-chapter-heading';const name=document.createElement('strong'),chapter=document.createElement('small');banner.append(chapter,name);hud.before(banner);
const im=new Image();im.className='r2-goal-icon';im.alt='';goal.prepend(im);
const cover=title.querySelector('.r2-cover');cover?.classList.add('r2-cover-polished');
const update=()=>{const id=currentStage.id,ch=Math.floor((id-1)/50),key='chapters/'+String(ch+1).padStart(2,'0');if(game.dataset.chapter!==String(ch)){game.dataset.chapter=ch;document.body.style.setProperty('--r2-chapter-art',`url("${opts.images[key]}")`);chapter.textContent='CHAPTER '+(ch+1);name.textContent=CHAPTER_NAMES[ch];}const g=currentStage.goalType;const src=opts.images[g==='jelly'?'obstacles/jelly1':'r2/c2'];if(im.getAttribute('src')!==src)im.src=src;game.classList.toggle('r2-low-moves',movesLeft<=5&&!gameOver);};
const old=updateHUD;updateHUD=function(){old();update()};update();
const goalIcon=im;goalIcon.title='스테이지 목표';
})();