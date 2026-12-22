'use strict';
// YAR37: story-only party, encounter and environment layer. No balance/upgrade changes.
HB.PARTY37={elder:{name:'다친 투숙객',color:'#7a7764',hp:65,speed:115,armed:false},guest:{name:'투숙객',color:'#746c8b',hp:90,speed:155,armed:true}};
const P37=HB.StoryWorld.prototype,dist37=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const party37=w=>w.party37??=(w.story.flags.survivors?[{id:'elder',x:750,y:198},{id:'guest',x:790,y:198}].map(o=>({...o,r:11,hp:HB.PARTY37[o.id].hp,status:'active',order:'follow',cool:0,down:false})):[]);
HB.party37=party37;
HB.partyCommand37=(w,order)=>{if(!w.storyMode||w.story.choice||w.phase==='lost'||w.rest||!['follow','wait','defend'].includes(order))return false;let n=0;for(const q of party37(w))if(q.status==='active'&&q.hp>0){q.order=order;n++;}return n>0;};
HB.revive37=(w)=>{if(!w.storyMode||w.rest||w.story.choice||w.phase==='lost')return false;const p=w.players[0];const q=party37(w).find(q=>q.status==='active'&&q.hp===0&&dist37(p,q)<65&&w.lineClear(p.x,p.y,q.x,q.y));if(!q||w.enemies.some(e=>e.hp>0&&dist37(e,q)<85))return false;q.hp=Math.ceil(HB.PARTY37[q.id].hp*.45);q.down=false;q.cool=1;q.invuln=2;q.order='follow';w.notice=q.id==='elder'?'투숙객을 부축했습니다.':'동료를 일으켰습니다.';return true;};
const stage37=(w,q,i)=>{const p=w.players[0];for(const [dx,dy] of [[-40,30],[40,30],[-40,-30],[40,-30],[0,44],[0,-44]]){const x=p.x+dx*(i+1),y=p.y+dy;if(!w.blocked(x,y,q.r)&&w.lineClear(p.x,p.y,x,y)&&party37(w).every(v=>v===q||v.status!=='active'||Math.hypot(v.x-x,v.y-y)>24)){q.x=x;q.y=y;return;}}q.x=p.x;q.y=p.y;};
const enter37=P37.enterStory;P37.enterStory=function(key){const result=enter37.call(this,key);for(const [i,q] of party37(this).entries()){if(q.status!=='active')continue;if(key==='street'&&this.story.flags.survivorStatus?.[q.id]!=='aboard'){q.status='leftBehind';continue;}stage37(this,q,i);q.order='follow';}if(key==='street'){const e=this.enemies.find(e=>e.id===42);if(e&&!e.role&&!e.tuned37&&!this.blocked(e.x,e.y,HB.SPECIAL.spitter.r)){HB.makeSpecial(e,'spitter');e.tuned37=true;}this.map.director34.budget=Math.max(this.map.director34.budget,2);this.map.director34.cool=10;}return result;};
const choose37=P37.choose;P37.choose=function(value){const id=this.story.choice,ok=choose37.call(this,value);if(ok&&id==='elder'&&value==='help'){this.party37=undefined;party37(this);}if(ok&&id==='car'){for(const q of party37(this))q.status=this.story.flags.survivorStatus[q.id]==='aboard'?'active':'leftBehind';}return ok;};
function stepParty37(w,dt){const p=w.players[0];for(const [i,q] of party37(w).entries()){if(q.status!=='active'||q.hp<=0)continue;const def=HB.PARTY37[q.id];q.cool=Math.max(0,q.cool-dt);q.invuln=Math.max(0,(q.invuln||0)-dt);const enemies=w.enemies.filter(e=>e.hp>0&&dist37(q,e)<200&&w.lineClear(q.x,q.y,e.x,e.y)).sort((a,b)=>dist37(q,a)-dist37(q,b)),e=enemies[0];
 if(q.order==='follow'||(q.order==='defend'&&dist37(q,p)>170)){const d=dist37(q,p);if(w.chapter===1&&HB.followNeeded48?HB.followNeeded48(w,q,p,60+i*20):d>60+i*20){const t=w.chapter===1&&HB.followTarget48?HB.followTarget48(w,q,p):HB.investigate(w,q,p),dx=t.x-q.x,dy=t.y-q.y,n=Math.hypot(dx,dy);if(n>1){const step=Math.min(n,def.speed*dt);w.slide(q,dx/n*step,dy/n*step);q.aim=Math.atan2(dy,dx);}}}
 if(def.armed&&q.order==='defend'&&e&&e.role!=='tank'&&dist37(q,p)<145&&dist37(q,e)>48&&dist37(q,e)<120){const a=Math.atan2(e.y-q.y,e.x-q.x);w.slide(q,Math.cos(a)*def.speed*.65*dt,Math.sin(a)*def.speed*.65*dt);}
 if(def.armed&&q.order!=='wait'&&e&&e.role!=='tank'&&q.cool===0&&dist37(q,p)<230&&dist37(q,e)<63){q.cool=1.1;q.aim=Math.atan2(e.y-q.y,e.x-q.x);w.hurt(e,12,p,q.aim,0);w.fx.push({kind:'slash',x:q.x,y:q.y,a:q.aim,t:.15,max:.15});}
 // Enemies close to a companion can hit them, but never duplicate a hit on a nearby player.
 if(e&&e.role&&e.active&&dist37(q,e)<q.r+e.r+7&&dist37(p,e)>p.r+e.r+12&&q.invuln===0&&!(e.partyHit37>w.storyClock)){e.partyHit37=w.storyClock+1.1;q.hp=Math.max(0,q.hp-(e.role==='tank'?25:10));q.invuln=.55;q.down=q.hp===0;}
 for(const a of w.areas34||[])if(['acid','fire'].includes(a.kind)&&q.invuln===0&&dist37(q,a)<a.r&&w.lineClear(q.x,q.y,a.x,a.y)){q.hp=Math.max(0,q.hp-5);q.invuln=.55;q.down=q.hp===0;break;}
 }}
// Reusable interaction objects: finite uses, proximity, no story pause.
HB.env37={garage:[{id:'horn',x:920,y:365,label:'경적 · 괴수 유도',kind:'lure'}],street:[{id:'streetSupply',x:570,y:350,label:'비상 보급품',kind:'supply'}]};
HB.envObjects37=w=>(HB.env37[w.story.scene]||[]).filter(o=>!(w.story.flags.env37||{})[o.id]&&(o.id!=='horn'||w.story.phase==='tank'));
HB.useEnv37=(w,o)=>{if(!w.storyMode||w.story.choice||w.rest||!HB.envObjects37(w).includes(o))return false;const p=w.players[0];if(dist37(p,o)>58||!w.lineClear(p.x,p.y,o.x,o.y))return false;w.story.flags.env37??={};w.story.flags.env37[o.id]=true;if(o.kind==='lure'){const boss=w.enemies.find(e=>e.role==='tank'&&e.hp>0);if(boss){HB.noise(w,o,720);boss.lastKnown={x:o.x,y:o.y};boss.alert=6;w.notice='경적이 울렸다. 균열 벽 앞에서 돌진을 유도하세요.';}}else{w.addDrop('supply37','pistolAmmo',o.x+18,o.y);w.notice='비상 탄약 발견';}return true;};
const near37=P37.near;P37.near=function(p){const old=near37.call(this,p);if(this.rest||this.story.choice)return old;const e=HB.envObjects37(this).filter(o=>dist37(p,o)<58&&this.lineClear(p.x,p.y,o.x,o.y)).sort((a,b)=>dist37(p,a)-dist37(p,b))[0];return e&&(!old||dist37(p,e)<dist37(p,old))?{...e,kind:'storyEnv',env:e}:old;};
const trans37=P37.transition;P37.transition=function(p,o){if(o.kind==='storyEnv')return HB.useEnv37(this,o.env);return trans37.call(this,p,o);};
const step37=P37.step;P37.step=function(actions,dt=HB.STEP){const choice=this.story.choice,oldMap=this.map,oldRest=this.rest;step37.call(this,actions,dt);if(choice||this.story.choice||this.rest||oldRest||this.map!==oldMap||this.phase==='lost')return;stepParty37(this,dt);};
const rest37=HB.leaveRest;HB.leaveRest=w=>{const ok=rest37(w);if(ok&&w.storyMode)for(const [i,q] of party37(w).entries())if(q.status==='active')stage37(w,q,i);return ok;};
// Existing save contract; older story saves receive deterministic default party from flags.
const save37=HB.saveData,restore37=HB.restoreData;
HB.saveData=w=>{const d=save37(w);if(w.storyMode)d.party37=JSON.parse(JSON.stringify(party37(w)));return d;};
HB.restoreData=d=>{if(d?.version==='0.0.36-beta1')d={...d,version:HB.VERSION};const w=restore37(d);if(!w.storyMode)return w;if(d.party37!==undefined){if(!Array.isArray(d.party37)||d.party37.length>4||new Set(d.party37.map(q=>q.id)).size!==d.party37.length||d.party37.some(q=>!HB.PARTY37[q.id]||!['active','leftBehind'].includes(q.status)||!['follow','wait','defend'].includes(q.order)||!Number.isFinite(q.hp)||q.hp<0||q.hp>HB.PARTY37[q.id].hp||!Number.isFinite(q.x)||!Number.isFinite(q.y)))throw Error('동료 저장 데이터 오류');w.party37=d.party37.map(q=>({...q,r:11,cool:0,invuln:0,down:q.hp===0}));}else{w.party37=undefined;for(const q of party37(w))if(w.story.flags.survivorStatus?.[q.id]==='leftBehind')q.status='leftBehind';}return w;};
const draw37=HB.drawStory36;HB.drawStory36=(c,w)=>{draw37(c,w);if(w.rest)return;for(const q of party37(w)){if(q.status!=='active')continue;const d=HB.PARTY37[q.id];HB.drawPerson36(c,q.x,q.y,d.color,q.hp===0);c.save();c.fillStyle=q.hp===0?'#f0a18b':'#9cd5b5';c.font='10px sans-serif';c.textAlign='center';c.fillText(d.name+(q.hp===0?' · 쓰러짐':q.order==='wait'?' · 대기':''),q.x,q.y-43);c.fillStyle='#26312e';c.fillRect(q.x-15,q.y-39,30,3);c.fillStyle='#8cc3a2';c.fillRect(q.x-15,q.y-39,30*q.hp/d.hp,3);c.restore();}};

// Story encounters outside the tutorial: nearby visible pack members share last-known position.
const sense37=HB.sense;
HB.sense=(w,e,live,dt)=>{const t=sense37(w,e,live,dt);if(!w.storyMode||w.story.scene!=='street'||!t?.visible||e.role==='tank'||(e.share37||0)>w.storyClock)return t;e.share37=w.storyClock+2;for(const q of w.enemies){if(q===e||q.hp<=0||q.active||dist37(e,q)>150||!w.lineClear(e.x,e.y,q.x,q.y))continue;q.active=true;q.lastKnown={x:t.x,y:t.y};q.alert=3;}return t;};
HB.bossObjective37=w=>{const b=w.enemies.find(e=>e.role==='tank'&&e.hp>0);if(w.story.phase!=='tank'||!b)return '';return b.pattern==='windup'?'돌진 예고 · 균열 벽 앞에서 옆으로 피하세요':b.pattern==='charge'?'돌진 중 · 진행 방향에서 벗어나세요':b.pattern==='stunned'?'괴수 경직 · 약점 공격 또는 출구 확인':'균열 벽과 괴수 사이에 서서 돌진을 유도하세요';};

// Ordinary enemies can choose a visible upright companion when the player is not visible.
// Keep this path out of the 1P/2P player token system; special enemies retain their authored attacks.
HB.companionThreat37=(w,e,target,live,dt)=>{
 if(!w.storyMode||w.rest||e.role||target?.visible||e.token){e.partyWind37=null;return false;}
 const q=party37(w).filter(q=>q.status==='active'&&q.hp>0&&dist37(q,e)<175&&w.lineClear(e.x,e.y,q.x,q.y)&&(dist37(q,e)<45||Math.cos(Math.atan2(q.y-e.y,q.x-e.x)-(e.aim||0))>.1)).sort((a,b)=>dist37(e,a)-dist37(e,b))[0];
 if(!q){e.partyWind37=null;return false;}const d=dist37(e,q),a=Math.atan2(q.y-e.y,q.x-e.x);e.active=true;e.aim=a;
 if(d>e.r+q.r+5){e.partyWind37=null;const x=e.x,y=e.y;w.slide(e,Math.cos(a)*e.speed*dt,Math.sin(a)*e.speed*dt);e.moving=dist37(e,{x,y})>.02;return true;}
 e.moving=false;if(e.attack>0){e.partyWind37=null;return true;}if(!e.partyWind37||e.partyWind37.id!==q.id)e.partyWind37={id:q.id,time:.42};
 e.partyWind37.time-=dt;if(e.partyWind37.time<=0){if(!q.invuln){q.hp=Math.max(0,q.hp-(e.kind==='runner'?8:12));q.down=q.hp===0;q.invuln=.55;}e.attack=.9;e.partyWind37=null;}return true;
};
