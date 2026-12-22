'use strict';
// YAR62: read-only combat HUD. Never mutate simulation or create nodes every frame.
(()=>{const H=HB.Hud62={};
const n=v=>Number.isFinite(v)?Math.max(0,Math.ceil(v)):0;
const pct=(v,max)=>max>0?Math.max(0,Math.min(100,Math.round(100*v/max))):0;
H.snapshot=p=>{
 const hp=n(p.hp),hpMax=n(HB.maxHP(p)),st=n(p.stamina),stMax=n(HB.maxST(p));
 const unarmed=HB.storyUnarmed36(p),a=unarmed?null:p.ammo?.[p.slot];
 const mag=a?n(a.mag):null,reserve=a?(a.reserve<0?'∞':String(n(a.reserve))):null;
 const reload=p.reload>0?pct(Math.max(0,(p.reloadMax||1)-p.reload),p.reloadMax||1):null;
 const empty=!!a&&a.mag===0&&a.reserve===0;
 return {id:p.id,hp,hpMax,st,stMax,health:pct(hp,hpMax),stamina:pct(st,stMax),weapon:unarmed?'맨손':HB.WEAPONS[p.slot]?.name||'—',mag,reserve,reload,empty,bat:empty&&!!p.unlocked?.includes(4),cycle:!!p.cycleAction,move:p.crouch?'앉기':p.running?'달리기':'걷기',throwable:HB.THROWABLES[HB.throwKind(p)].name,throwCount:HB.throwCount(p),charge:p.grenadeHeld?pct(p.chargeTime,1.15):null,combo:n(p.combo)};
};
H.render=(root,players)=>{
 const data=players.map(H.snapshot),key=JSON.stringify(data);
 if(root._hud62===key)return false;root._hud62=key;
 const el=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e;};
 const set=(node,value)=>{if(node.textContent!==String(value))node.textContent=String(value);};
 const meter=(label,cls)=>{
  const row=el('div','hudMeter62 '+cls),header=el('div','hudMeterLabel62'),num=el('strong');
  header.append(el('span','',label),num);const bar=el('progress','hudProgress62');bar.max=100;row.append(header,bar);
  return {row,num,bar,label};
 };
 const update=(m,value,max,percent)=>{
  set(m.num,value+' / '+max);if(m.bar.value!==percent)m.bar.value=percent;
  const aria=m.label+' '+value+' / '+max;if(m.bar.getAttribute('aria-label')!==aria)m.bar.setAttribute('aria-label',aria);
 };
 const ids=data.map(q=>q.id).join('|');
 if(root._hud62Ids!==ids||!root._hud62Cards){
  root._hud62Ids=ids;root._hud62Cards=data.map(q=>{
   const card=el('section','hudPlayer62');card.setAttribute('aria-label',q.id+'P 전투 상태');
   const title=el('div','hudTitle62'),weapon=el('strong'),move=el('span','hudMove62');
   title.append(weapon,move);const hp=meter('체력','hp62'),st=meter('스태미나','st62'),reload=meter('재장전','reload62'),charge=meter('투척 충전','reload62');
   const resources=el('div','hudResource62'),ammo=el('span'),throwable=el('span'),combo=el('span'),warning=el('div','hudWarning62');
   resources.append(ammo,throwable,combo);card.append(title,hp.row,st.row,resources,reload.row,charge.row,warning);
   return {card,weapon,move,hp,st,reload,charge,ammo,throwable,combo,warning};
  });
  root.replaceChildren(...root._hud62Cards.map(q=>q.card));
 }
 data.forEach((q,i)=>{
  const c=root._hud62Cards[i];set(c.weapon,q.id+'P · '+q.weapon);set(c.move,q.move);
  update(c.hp,q.hp,q.hpMax,q.health);update(c.st,q.st,q.stMax,q.stamina);
  set(c.ammo,q.mag===null?'탄약 —':'탄약 '+q.mag+' / '+q.reserve);set(c.throwable,q.throwable+' '+q.throwCount);set(c.combo,'콤보 '+q.combo);
  c.reload.row.hidden=q.reload===null;if(q.reload!==null)update(c.reload,q.reload,100,q.reload);
  c.charge.row.hidden=q.charge===null;if(q.charge!==null)update(c.charge,q.charge,100,q.charge);
  c.warning.hidden=!q.empty&&!q.cycle;set(c.warning,[q.empty?'탄약 없음'+(q.bat?' · [4] 배트':''):'',q.cycle?'무기 작동 중':''].filter(Boolean).join(' · '));
 });
 return true;
};
})();
