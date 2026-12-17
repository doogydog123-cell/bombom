// UI and art only. Existing skill offers, learn(), energy, cooldowns and hit calculations remain authoritative.
export function skillPresentation(id){
 const n=Number(id),family=Math.floor(n/1000)*1000,level=n%1000;
 const active=family>=1501000&&family<=1510000,passive=family>=1581000&&family<=1585000;
 if(!Number.isInteger(n)||(!active&&!passive)||level<0||level>(active?8:5))return null;
 const evolution=active&&level>=6?level-5:0;
 return {family,level,passive,evolution,path:`assets/skills131/${evolution?n:family}.webp`,label:passive?'패시브':evolution?['','진화 I','진화 II','최종 진화'][evolution]:'액티브'};
}
export function ultimatePresentation(night,energy,cd,disabled){
 const charge=Math.max(0,Math.min(100,Math.floor(Number(energy)||0))),cooldown=Math.max(0,Number(cd)||0);
 return {charge,state:!night?'hidden':cooldown>0?'cooldown':charge<100?'charging':disabled?'blocked':'ready',label:cooldown>0?`${Math.ceil(cooldown*10)/10}초`:charge<100?`${charge}%`:disabled?'대기':'발동',hint:cooldown>0?'재사용 대기':charge<100?'충전 중':disabled?'발동 조건 대기':'사용 가능'};
}
export function statusMark(e){return !e||!(e.hp>0)?null:e.freeze>0?'freeze':e.slow>0?'slow':null}
export function installSkillUI(){
 if(window.__LASTWALL_SKILLS_09931)return;
 const dialog=$('modal'),choices=$('choices'),dock=$('skillDock47'),ultButton=$('ult');
 if(!dialog||!choices||!dock||!ultButton)throw Error('Skill UI dependencies missing');
 const diagnostic=window.__LASTWALL_SKILLS_09931={version:'0.99.31',cards:0,ultState:null};
 const css=document.createElement('style');css.id='skillArt131';css.textContent=`
 #modal.skill81{background:#101c1bd9;padding:8px;overscroll-behavior:contain}
 #modal.skill81 article{width:min(640px,100%);max-height:calc(100dvh - 16px);padding:12px 10px;overflow-y:auto;overscroll-behavior:contain;background:linear-gradient(145deg,#33463b,#182c28 76%);border:1px solid #91a187;border-radius:13px;box-shadow:0 10px 38px #091713ac}
 #modal.skill81 #mt{color:#f2dfb6;font-size:18px;margin:0 0 8px;line-height:1.3}
 #modal.skill81 #guideModal50:not([hidden]){font-size:12px;color:#e1e2cc;margin:5px 0 8px;line-height:1.4}
 #modal.skill81 #choices{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px}
 #modal.skill81 #choices button[data-skill-id112]{display:grid;grid-template-columns:minmax(0,1fr);grid-template-rows:auto auto 1fr;align-items:start;align-content:start!important;justify-items:center;gap:6px;min-height:0;padding:10px 8px 12px;margin:0;text-align:center;border:1px solid #8a987e;border-radius:9px;background:linear-gradient(150deg,#415345,#253a33 75%);color:#efe9d8;box-shadow:inset 0 0 0 2px #172b2555}
 #modal.skill81 #choices button[data-skill-id112]:active{background:#56634a;filter:none}
 #modal.skill81 #choices button[data-skill-id112] .skillIcon81{display:block;position:relative;width:90px;height:90px;grid-row:auto;grid-column:1;margin:0;border:1px solid #b8b297;background:#22342f;box-shadow:0 2px 7px #0b1717a0;border-radius:9px;overflow:hidden}
 #modal.skill81 #choices button[data-skill-id112] .skillName81{display:flex;flex-direction:column;align-items:center;align-self:start;gap:3px;grid-column:1;font-size:15px;line-height:1.3;color:#ffe8bb;word-break:keep-all}
 #modal.skill81 #choices button[data-skill-id112] .skillEvolution116{display:none}
 #modal.skill81 #choices button[data-skill-id112] .skillDesc81{grid-column:1;align-self:start;white-space:normal;word-break:keep-all;overflow-wrap:anywhere;font-size:13px;line-height:1.5;color:#e7eadc}
 .skillType131{display:inline-block;font-size:11px;line-height:1.3;border:1px solid #85947e;background:#1d332b;color:#c9e0c6;border-radius:4px;padding:2px 5px;font-weight:650;white-space:nowrap}
 [data-skill-type131=passive] .skillType131{color:#e2dac2;background:#494735;border-color:#a59c78}
 [data-evo131]:not([data-evo131="0"]) .skillType131{color:#ffe2a5;background:#5b4d30;border-color:#c4a86d}
 #modal.skill81 #choices button[data-evo131="3"]{border-color:#e1c38a;background:linear-gradient(145deg,#55533a,#283b32 70%)}
 @media(max-width:600px){#modal.skill81 #choices{grid-template-columns:1fr;gap:6px}#modal.skill81 #choices button[data-skill-id112]{grid-template-columns:64px minmax(0,1fr);grid-template-rows:auto auto;justify-items:start;gap:3px 10px;text-align:left;min-height:90px;padding:8px 8px}#modal.skill81 #choices button[data-skill-id112] .skillIcon81{grid-row:1/3;grid-column:1;width:64px;height:64px;align-self:center}#modal.skill81 #choices button[data-skill-id112] .skillName81{grid-column:2;flex-direction:row;flex-wrap:wrap;align-items:center;justify-content:flex-start;font-size:14px;text-align:left;gap:4px}#modal.skill81 #choices button[data-skill-id112] .skillDesc81{grid-column:2;font-size:12px;text-align:left;line-height:1.45}#modal.skill81 #choices button[data-shortcut100]::before{top:3px;left:3px;z-index:1;font-size:10px}}
 @media(max-height:500px) and (min-width:601px){#modal.skill81 #choices button[data-skill-id112] .skillIcon81{width:64px;height:64px}}
 #battle.hud81.ux299 #skillDock47{gap:4px;scrollbar-width:thin;overscroll-behavior:contain}
 #battle.hud81.ux299 #skillDock47 .skillChip47{padding:2px 3px;background:#233a31e8;border-color:#8a997f;min-width:34px;color:#f0e5cb;border-radius:6px}
 #battle.hud81.ux299 #skillDock47 .skillChip47 .art96{width:30px;height:30px;margin:0;float:none;border-radius:4px;border:0;overflow:hidden}
 #battle.hud81.ux299 #skillDock47 .skillChip47 .label90{font-size:11px!important;line-height:1.3;color:#f4e9cc}
 #battle.hud81.ux299 #skillDock47 .skillChip47[data-evo131]:not([data-evo131="0"]){border-color:#d9bc82}
 #battle.hud81.ux299 #ult{width:64px;min-width:64px;height:68px;min-height:68px;padding:4px;display:grid;grid-template-rows:30px 13px 5px 10px;gap:2px;justify-items:center;align-content:center;border-color:#a7b49a;background:linear-gradient(145deg,#394e42,#1d332b);opacity:1!important;animation:none!important;box-shadow:0 3px 10px #111e177d}
 #battle.hud81.ux299 #ult[hidden],#battle.hud81.ux299 #ult:not(.active131){display:none!important}
 #battle.hud81.ux299 #ult .actionIcon89{display:block;width:30px;height:30px;line-height:30px;margin:0;border-radius:5px;overflow:hidden;color:#e2d5b3}
 #battle.hud81.ux299 #ult .actionIcon89 img{width:100%;height:100%;object-fit:cover}
 #battle.hud81.ux299 #ult .actionLabel89{font-size:12px;line-height:13px;color:#f1e4c8;white-space:nowrap;margin:0}
 .ultTrack131{width:50px;height:5px;border-radius:3px;background:#101f1b;overflow:hidden;outline:1px solid #6f806e}
 .ultTrack131 i{display:block;height:100%;width:0;background:#a6b993}
 .ultHint131{font-size:9px;line-height:10px;white-space:nowrap;color:#e3e4d2}
 #battle.hud81.ux299 #ult[data-state131=ready]{background:linear-gradient(150deg,#817147,#4d5536);border-color:#f5d794;box-shadow:0 0 8px #ddbe7166}
 #ult[data-state131=ready] .ultTrack131 i{background:#f6d48a}
 #ult[data-state131=cooldown] .ultTrack131 i{background:#80988c}
 #featureBody .skillRow112 .growthSkill112{border-color:#9aab87;border-radius:7px}
 #featureBody .skillRow112>button{min-height:44px!important}
 
 #modal.skill81 .modalQuit937:not([hidden]){display:block;width:auto;margin:0 0 4px auto;min-width:64px;min-height:44px;height:44px;text-align:center;padding:4px 12px!important;border-color:#967c67!important;color:#ead4c2!important;background:#493f36!important}
 `;document.body.append(css);
 // Use the same asset resolver for all existing UI entry points. Base simulation source is untouched.
 const oldPath=skillPath116;skillPath116=function(id){return skillPresentation(id)?.path||oldPath.apply(this,arguments)};
 function decorateCards(){
  if(dialog.hidden)return;
  for(const b of choices.querySelectorAll('button[data-skill-id112]')){
   const id=Number(b.dataset.skillId112),meta=skillPresentation(id),name=b.querySelector('.skillName81');if(!meta||!name)continue;
   if(b.dataset.skillType131!==(meta.passive?'passive':'active'))b.dataset.skillType131=meta.passive?'passive':'active';
   if(b.dataset.evo131!==String(meta.evolution))b.dataset.evo131=String(meta.evolution);
   let tag=name.querySelector('.skillType131');if(!tag){tag=document.createElement('span');tag.className='skillType131';name.append(tag)}
   if(tag.textContent!==meta.label)tag.textContent=meta.label;
   const icon=b.querySelector('.skillIcon81');if(icon)applySkillIcon112(icon,id);
   const q=SC[id]||SOURCE19.cards[id];if(q){const text=`${q.name} Lv.${meta.level} · ${meta.label} · ${q.desc}`;if(b.getAttribute('aria-label')!==text)b.setAttribute('aria-label',text)}
  }
  diagnostic.cards=choices.querySelectorAll('button[data-skill-type131]').length;
 }
 const mo=new MutationObserver(decorateCards);mo.observe(choices,{childList:true,subtree:true});mo.observe(dialog,{attributes:true,attributeFilter:['hidden','class']});
 const sync0=sync90;sync90=function(){const r=sync0.apply(this,arguments);for(const e of dock.children){const id=Number(e.dataset.skillId112),meta=skillPresentation(id);if(!meta)continue;if(e.dataset.evo131!==String(meta.evolution))e.dataset.evo131=String(meta.evolution);const label=e.querySelector('.label90');const text=meta.evolution?`진화 ${['','I','II','III'][meta.evolution]}`:`Lv.${meta.level}`;if(label&&label.textContent!==text)label.textContent=text;const q=SC[id]||SOURCE19.cards[id];if(q){const title=`${q.name} · ${text} · ${q.desc}`;if(e.title!==title)e.title=title;if(e.getAttribute('aria-label')!==title)e.setAttribute('aria-label',title)}}return r};
 // Keep legacy handler, cooldown and disabling logic. No new casting or recharge mechanism.
 const oldUlt=syncUlt98;let ultKey=null;diagnostic.ultUpdates=0;syncUlt98=function(night,txt){const m=ultimatePresentation(night,energy,ultCD8,ultButton.disabled),key=night?[m.state,m.label,m.charge,weapon7().id,linkedHero23()].join('/'):`day/${txt}`;if(key===ultKey&&(night?ultButton.querySelector('.ultTrack131')&&ultButton.querySelector('.actionLabel89'):!ultButton.children.length))return;ultKey=key;diagnostic.ultUpdates++;const r=oldUlt.apply(this,arguments);diagnostic.ultState=m.state;ultButton.classList.toggle('active131',!!night);if(!night)return r;
  if(ultButton.dataset.state131!==m.state)ultButton.dataset.state131=m.state;
  let track=ultButton.querySelector('.ultTrack131');if(!track){track=document.createElement('span');track.className='ultTrack131';track.setAttribute('aria-hidden','true');track.append(document.createElement('i'));ultButton.append(track)}
  let hint=ultButton.querySelector('.ultHint131');if(!hint){hint=document.createElement('span');hint.className='ultHint131';ultButton.append(hint)}
  const label=ultButton.querySelector('.actionLabel89');if(label&&label.textContent!==m.label)label.textContent=m.label;if(hint.textContent!==m.hint)hint.textContent=m.hint;
  const progress=`${m.charge}%`;if(track.firstElementChild.style.width!==progress)track.firstElementChild.style.width=progress;
  const icon=ultButton.querySelector('.actionIcon89 img');const link=SOURCE23.ult[linkedHero23()];if(icon&&link){const path=skillPresentation(link.key)?.path;if(path&&icon.getAttribute('src')!==path)icon.setAttribute('src',path)}
  const aria=`필살기 · ${m.hint} · ${m.state==='cooldown'?m.label:progress}`;if(ultButton.getAttribute('aria-label')!==aria)ultButton.setAttribute('aria-label',aria);return r;
 };
 // Compact ground-side marks for actual statuses, including WebGL actors whose old sprite rings are absent.
 // Existing effect geometry, damage numbers and skill radius remain untouched. Cap visual density.
 const oldImpact=drawImpact47;drawImpact47=function(){const r=oldImpact.apply(this,arguments);diagnostic.statusMarks=0;
  if(!activeRun||activeRun.settled||phase!=='night'||!viewPrefs47.effects)return r;
  ctx.save();try{for(const e of enemy){if(diagnostic.statusMarks>=24)break;const state=statusMark(e);if(!state)continue;const p=view37(e),z=camera37.z,rad=e.boss?15:e.elite?10:5,x=p.x+rad*z+6,y=p.y+2;
   if(x<12||x>CW37-12||y<12||y>CH37-12)continue;const size=Math.max(8,Math.min(13,6*z));ctx.lineWidth=1.6;ctx.strokeStyle=state==='freeze'?'#bbf0fa':'#d4d7b4';ctx.fillStyle='#17302ee0';ctx.beginPath();ctx.arc(x,y,size*.66,0,Math.PI*2);ctx.fill();ctx.beginPath();
   if(state==='freeze'){for(let a=0;a<3;a++){const t=a*Math.PI/3,dx=Math.cos(t)*size*.47,dy=Math.sin(t)*size*.47;ctx.moveTo(x-dx,y-dy);ctx.lineTo(x+dx,y+dy)}}else{ctx.moveTo(x-size*.39,y-size*.15);ctx.lineTo(x,y+size*.15);ctx.lineTo(x+size*.39,y-size*.15)}ctx.stroke();diagnostic.statusMarks++;
  }}finally{ctx.restore()}return r};
 decorateCards();
}
