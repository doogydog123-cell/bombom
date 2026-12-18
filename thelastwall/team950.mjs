// One simulation per stage. All timers advance with the game clock, including pauses.
const hues=['','#ff9267','#8cdeff','#ceacff','#ffdf89','#6df4cc'];
const spec=spec947(),point=p=>({x:p.x,y:p.y}),near=(p,r)=>enemy.filter(e=>pickable75(e)&&dist(p,e)<=r).sort((a,b)=>dist(p,a)-dist(p,b));
const keyFor=id=>SOURCE8.hero[id].organize[0]-1;
const triggerNames=['운석비','크러시','폭렬 표창','자기폭풍','폭발 불꽃','에너지 충격','에너지 충격','폭발 불꽃','추가 운석','얼음 산탄','개틀링','얼음 산탄','분열 칼날','미사일','폭렬 표창','관통 사격','분열 칼날','운석비','크러시','자기폭풍','타워 레이저','불꽃 타격','빙창','회전 칼날','번개 체인','미사일','병사 강화','충전','연쇄 표창','얼음 실드'];
function clear(){
 run=leader=null;ids=[];members=[];res={};delayed=[];visuals=[];soldiers.clear();bolts=[];basic={};procs={};stats={};time=attackUp=snowHP=casts=0
}
let run,leader,stageIndex,ids=[],members=[],res={},time=0,delayed=[],visuals=[],procs={},basic={},casts=0,attackUp=0,snowHP=0,soldiers=new Set(),bolts=[],stats={};
const has=id=>ids.includes(id),high=id=>account.heroStars[id]>=6;
function reset(keep=false){
 const previous=keep&&run===activeRun&&leader===hero?members.filter(m=>m.hp>0):[];
 run=activeRun;leader=hero;stageIndex=si;ids=heroOpen8()?party947():[];res=resonance947(ids);
 delayed=[];visuals=[];procs={};basic={};time=casts=attackUp=snowHP=0;soldiers=new Set();bolts=[];stats={};
 members=ids.map((id,i)=>({id,i,...point(hero),fighter948:true,hp:1,name:heroRow8(id).name.split(/[- ]/).pop(),cd:.2+i*.14,flash:0,passive:interval(id)}));
 move(0,true);
 for(const m of members){
  const old=previous.find(o=>o.id===m.id);
  if(old){Object.assign(m,point(old));m.face=old.face;m.home=point(m)}
 }
}
function ensure(){if(run!==activeRun||leader!==hero||stageIndex!==si)reset()}
function interval(id){return id===1023?(high(id)?5:8):id===1021?2:id===1014?4:id===1026?5:Infinity}
const profiles={"1001": {"attack": 6, "find": 8, "interval": 0.2, "tree": "hero001"}, "1002": {"attack": 24, "find": 24, "interval": 0.2, "tree": "hero002"}, "1003": {"attack": 24, "find": 24, "interval": 0.2, "tree": "hero003"}, "1004": {"attack": 24, "find": 24, "interval": 0.2, "tree": "hero004"}, "1005": {"attack": 24, "find": 24, "interval": 0.2, "tree": "hero005"}, "1006": {"attack": 4, "find": 8, "interval": 0.2, "tree": "hero006"}, "1007": {"attack": 24, "find": 24, "interval": 0.2, "tree": "hero007"}, "1008": {"attack": 24, "find": 24, "interval": 0.2, "tree": "hero008"}, "1009": {"attack": 24, "find": 24, "interval": 0.2, "tree": "hero009"}, "1010": {"attack": 24, "find": 24, "interval": 0.2, "tree": "hero010"}, "1011": {"attack": 24, "find": 24, "interval": 0.2, "tree": "hero011"}, "1012": {"attack": 4, "find": 8, "interval": 0.2, "tree": "hero012"}, "1013": {"attack": 4, "find": 8, "interval": 0.2, "tree": "hero013"}, "1014": {"attack": 24, "find": 24, "interval": 0.2, "tree": "hero014"}, "1015": {"attack": 24, "find": 24, "interval": 0.2, "tree": "hero015"}, "1016": {"attack": 4, "find": 8, "interval": 0.2, "tree": "hero016"}, "1017": {"attack": 6, "find": 8, "interval": 0.2, "tree": "hero017"}, "1018": {"attack": 4, "find": 8, "interval": 0.2, "tree": "hero018"}, "1019": {"attack": 24, "find": 24, "interval": 0.2, "tree": "hero019"}, "1020": {"attack": 24, "find": 24, "interval": 0.2, "tree": "hero020"}, "1021": {"attack": 24, "find": 24, "interval": 0.2, "tree": "hero021"}, "1022": {"attack": 24, "find": 24, "interval": 0.2, "tree": "hero022"}, "1023": {"attack": 24, "find": 24, "interval": 0.2, "tree": "hero023"}, "1024": {"attack": 4, "find": 8, "interval": 0.2, "tree": "hero024"}, "1025": {"attack": 24, "find": 24, "interval": 0.2, "tree": "hero025"}, "1026": {"attack": 24, "find": 24, "interval": 0.2, "tree": "hero026"}, "1027": {"attack": 24, "find": 24, "interval": 0.2, "tree": "hero027"}, "1028": {"attack": 24, "find": 24, "interval": 0.2, "tree": "hero028"}, "1029": {"attack": 24, "find": 24, "interval": 0.2, "tree": "hero029"}, "1030": {"attack": 24, "find": 24, "interval": 0.2, "tree": "hero030"}};
function deploy(m){
 const q=profiles[m.id],dir=m.i%2?1:-1,rear=m.i>1;
 const p={x:clamp(hero.x+dir*(rear?23:17),6,W-6),y:clamp(hero.y+(rear?14:-13),6,H-6)};
 const obstacles=obstacles37(m);
 const home=(nav42&&navEnabled42?snap42(p,obstacles,4):p)||point(hero);
 if(obstacles.some(o=>inside37(home.x,home.y,o,4)))Object.assign(home,point(hero));
 m.spawnMax=hero.max;m.home=home;Object.assign(m,home);
 m.reach=q.attack*UNIT37;m.sight=q.find*UNIT37;m.think=0;m.lock=null;
 m.max=Math.max(1,Math.round(hero.max*(m.reach<40?.85:.65)));m.hp=m.max;
 m.post=destination(m,base.x+dir*(rear?51:28),base.y+(hero.y>=base.y?1:-1)*(m.reach<40?34:68));
 Object.assign(m,{scan:0,dodgeUntil:0,nextDodge:0,nextRetreat:0,until:0,turn:1+m.i*.22,side:dir,flankUntil:0});
 m.def=hero.def||0;m.face=m.id===1002?1.24:m.id===1001?1.86:Math.PI/2;m.hue=hues[spec.elements[m.id]];
}
function choose(m){
 let best=null,score=Infinity;
 for(const e of enemy){
  if(!(e.hp>0))continue;
  const d=dist(m,e);
  const rank=d+(e.dummy?W+H+100:0)-(e===m.lock?19:0)-(e.lock===m?14:0)-(dist(base,e)<65?24:0)-(e.lock===hero?12:0);
  if(rank<score){best=e;score=rank}
 }
 return best
}
function destination(m,x,y){
 const p={x:clamp(x,6,W-6),y:clamp(y,6,H-6)},obs=obstacles37(m);
 if(nav42&&navEnabled42)return snap42(p,obs,4)||point(m);
 return obs.some(o=>inside37(p.x,p.y,o,4))?point(m):p
}
function escape(m,x,y,len,side=1){
 const a=Math.atan2(y,x);
 for(const turn of [0,.72,-.72,1.45,-1.45]){
  const angle=a+turn*side,p=destination(m,m.x+len*Math.cos(angle),m.y+len*Math.sin(angle));
  if(dist(p,m)>len*.48&&(!navEnabled42||!nav42||navLine42(m,p))&&!obstacles37(m).some(o=>segmentBox38(m,p,o,4)))return p
 }
 return point(m)
}
function evade(m){
 if(time<m.dodgeUntil)return m.dodge;
 if(time<m.nextDodge||time<m.scan)return null;
 m.scan=time+.08;
 const side=m.i%2?1:-1;
 let p;
 for(const a of hostileTasks){
  if(!a.area||!a.owner||a.at-hostileClock>.55||a.at<hostileClock)continue;
  const d=dist(m,a.owner);
  if(d<a.area+7){p=escape(m,m.x-a.owner.x,m.y-a.owner.y,Math.min(30,a.area+10-d),side);break}
 }
 if(!p)for(const s of hostileShots){
  const v=s.vx*s.vx+s.vy*s.vy;if(!(v>0))continue;
  const x=m.x-s.x,y=m.y-s.y,t=(x*s.vx+y*s.vy)/v;
  if(t<=0||t>Math.min(.48,s.life??1)||Math.hypot(x-s.vx*t,y-s.vy*t)>(s.r||4)+6)continue;
  const sign=Math.sign(y*s.vx-x*s.vy)||side;
  p=escape(m,-s.vy*sign,s.vx*sign,21,side);break
 }
 if(!p)return null;
 m.dodge=p;m.dodgeUntil=time+.4;m.nextDodge=time+1.25;return p
}
function plan(m,t){
 const close=m.reach<40,side=m.i%2?1:-1;
 const dodge=evade(m);
 if(dodge)return ['dodge',dodge,1,64];
 if(!t)return ['advance',m.post,2,close?48:38];
 const d=dist(m,t),dx=m.x-t.x,dy=m.y-t.y;
 if(!t.dummy&&m.hp<m.max*.3&&time>=m.nextRetreat&&d<(close?38:76)){
  m.retreat=escape(m,dx,dy,close?40:52,side);m.until=time+.9;m.nextRetreat=time+4;
 }
 if(time<m.until)return ['retreat',m.retreat,1,53];
 if(!close&&!t.dummy&&d<42){
  if(!m.kite||time>=m.kiteTime){m.kite=escape(m,dx,dy,33,side);m.kiteTime=time+.45}
  return ['kite',m.kite,1,44]
 }
 if(d>m.reach*(close?.73:.72))return ['chase',t,m.reach*(close?.65:.68),close?50:39];
 if(time>=m.turn){
  m.turn=time+1.65;m.side=-m.side;m.flank=escape(m,-dy*m.side,dx*m.side,close?10:22,side);m.flankUntil=time+.66
 }
 if(time<m.flankUntil&&dist(m.flank,t)<m.reach*.96)return ['flank',m.flank,1,close?26:34];
 return ['fire',m,0,0]
}
function move(dt,snap=false){
 if(!snap){
  ensure();
  if(time===0)for(const m of members)if(m.hp===m.max&&m.spawnMax!==hero.max)deploy(m)
 }
 time+=dt;
 const live=members.filter(m=>m.hp>0);
 if(live.length!==ids.length){
  ids=live.map(m=>m.id);res=resonance947(ids);
  if(!ids.length){delayed=[];visuals=[];bolts=[];soldiers.clear()}
 }
 for(const m of live){
  if(snap){deploy(m);continue}
  m.flash=Math.max(0,m.flash-dt);m.think-=dt;
  if(m.think<=0||m.lock?.hp<=0||m.lock&&!enemy.includes(m.lock)||m.modePhase!==phase){
   m.modePhase=phase;const next=phase==='night'?choose(m):null;
   if(next!==m.lock){m.lock=next;m.path38=null;m.route42=null;m.route37=null}
   m.think=profiles[m.id].interval
  }
  if(phase!=='night'){m.mode='ready';continue}
  const t=m.lock,[mode,dest,stop,rate]=plan(m,t),d=dist(m,dest)||.0001;
  if(mode!==m.mode){m.route42=null;m.path38=null;m.route37=null}
  m.mode=mode;
  let vx=0,vy=0;
  if(d>stop){const speed=Math.min(d-stop,dt*rate);vx=(dest.x-m.x)/d*speed;vy=(dest.y-m.y)/d*speed}
  for(const o of [hero,...live]){
   if(m===o)continue;
   const l=dist(m,o);
   if(l<14){const force=(14-l)*Math.min(.4,dt*4);vx+=l?(m.x-o.x)*force/l:(m.i%2?1:-1)*force;vy+=l?(m.y-o.y)*force/l:force*.5}
  }
  if(t)m.face=Math.atan2(t.y-m.y,t.x-m.x);
  else if(Math.hypot(vx,vy)>.01)m.face=Math.atan2(vy,vx);
  if(Math.hypot(vx,vy)>.001)walk37(m,vx,vy,dest)
 }
}

function proc(id){procs[id]=(procs[id]||0)+1;const who=members.find(x=>x.id===id);if(who){who.flash=.28;who.labelUntil=time+.85}}
function emit(p,to,id,life=.24,r=0){
 if(visuals.length>=80)visuals.shift();
 visuals.push({from:point(p),to:point(to),id,life,age:0,r})
}
function later(delay,f){if(delayed.length<320)delayed.push({at:time+delay,f})}
function modify(d,kind,k,src){
 if(!activeRun||!ids.length)return d;
 const group=src?.origin947||spec.skills[k];
 const scale=kind==='skill'?1+(res[group]||0)/100:1;
 return d*scale*((attackUp>0&&(kind==='weapon'||kind==='skill'))?1.5:1)
}
function strike(id,p,e,m,key=keyFor(id),simple=false){
 if(!(e?.hp>0))return;
 const hp=e.hp;
 hit14(e,damage(hero.atk,m,e.def||0,dmgBonus),p.x,p.y,'skill',key,{team947:true,origin947:simple?spec.elements[id]:0});
 stats[id]=(stats[id]||0)+Math.min(hp,Math.max(0,hp-e.hp));
}
function burst(id,p,r,m,freeze=0,knock=0){
 emit(p,p,id,.32,r);
 for(const e of near(p,r).slice(0,15)){
  strike(id,p,e,m);
  if(e.hp<=0)continue;
  if(freeze)e.freeze=Math.max(e.freeze||0,freeze);
  if(knock&&!e.boss){const l=dist(p,e)||1;e.x=clamp(e.x+(e.x-p.x)*knock/l,4,W-4);e.y=clamp(e.y+(e.y-p.y)*knock/l,4,H-4)}
 }
}
function volley(id,p,n,m,range=175,freeze=0,explode=0){
 proc(id);const from=point(p),list=near(p,range);
 for(let j=0;j<n;j++){
  const e=list[j%list.length],ang=2*Math.PI*j/n;
  const to=e?point(e):{x:p.x+45*Math.cos(ang),y:p.y+45*Math.sin(ang)};
  later(j*.045,()=>{emit(from,to,id,.17);later(.16,()=>{
   if(explode)burst(id,to,explode,m,freeze);
   else if(e?.hp>0){strike(id,from,e,m);if(freeze&&Math.random()<.1)e.freeze=Math.max(e.freeze||0,freeze)}
  })})
 }
}
function meteor(a){
 if(a.satellite947)return;
 for(const id of [1001,1018])if(has(id)){
  proc(id);const n=id===1001?2:3;
  for(let i=0;i<n;i++){
   const x=a.x+Math.cos(i*2*Math.PI/n)*8,y=a.y+Math.sin(i*2*Math.PI/n)*8;
   skillActors.push({type:'meteor',skill14:1503000,satellite947:true,x,y,life:.16+i*.09,r:Math.max(15,a.r*.6),m:a.m*.45,hit:new Map(),tick:0})
  }
 }
}
function ice(p){if(has(1002))volley(1002,p,3,.55);if(has(1019))volley(1019,p,4,.65,175,1.5)}
function shatter(p){if(has(1012))volley(1012,p,p.n||6,.65);if(has(1010))volley(1010,p,p.n||6,.85,175,2,22)}
function pulse(a,t){
 a.pulses947=(a.pulses947||0)+1;
 for(const id of [1006,1007])if(has(id)&&a.pulses947%(id===1006?3:2)===0){
  proc(id);burst(id,a,Math.max(90,a.r||0),.85,0,id===1007?9:0)
 }
}
function impact(k,e,rng){
 if(!ids.length||!activeRun)return;
 const p=point(e);
 if(k===1501000)for(const id of [1004,1020])if(has(id)){
  const q=SOURCE23.storm[id];proc(id);later(.01,()=>burst(id,p,q.radius*UNIT37,q.raw/combatRules5.rawDivisor))
 }
 if(k===1502000)for(const id of [1005,1008])if(has(id))volley(id,p,id===1005?2:3,.38,85);
 if(k===1507000)for(const id of [1003,1015])if(has(id)&&rng()<(id===1003?.15:.3)){proc(id);later(.01,()=>burst(id,p,30,.8))}
}
function cast(k,l,t){
 if(!ids.length)return;
 if(k===1509000&&l>=6&&skillActors.some(a=>a.type==='laser'&&a.life>0))return;
 if(++casts%5===0){
  if(has(1009)){proc(1009);skillActors.push({type:'meteor',skill14:1503000,x:t.x,y:t.y,life:.5,r:44,m:skillCoef27(1503000,1)*(high(1009)?1:.5),hit:new Map(),tick:0})}
  if(has(1022)){proc(1022);const m=skillCoef27(1502000,1)*(high(1022)?1:.5);emit(hero,t,1022);strike(1022,hero,t,m)}
 }
 if(k===1505000&&has(1030)){
  proc(1030);snowHP=hero.max*.5;attackUp=high(1030)?6:0
 }
 if(k===1506000&&l<6){const center=point(t);later(.08,()=>ice(center))}
 if(k===1504000)for(const id of [1011,1016])if(has(id)){
  proc(id);units.push({skill14:k,x:hero.x+(id===1011?12:-12),y:hero.y,hp:160,max:160,cd:0,life:12,range:125,atk:hero.atk*coef28(k,Math.min(l,5)),source:-1,rate:1.6,cd28:1,gunner947:id})
 }
 if(k===1508000)for(const id of [1013,1017])if(has(id)){
  proc(id);for(let j=0;j<3;j++){
   const angle=2*Math.PI*j/3;
   skillActors.push({type:'star',blade947:true,skill14:k,x:hero.x,y:hero.y,vx:Math.cos(angle)*85,vy:Math.sin(angle)*85,life:2.5,m:id===1017?1:.6,r:id===1017?24:14,hit:new Map(),tick:0,period28:.45})
  }
 }
}
function before(dt){
 if(!ids.length)return;
 const bonus=has(1027)?(high(1027)?.5:.3):0;
 for(const u of units){
  if(u.hp<=0||u.life<=0)continue;
  if(bonus&&!u.buff947){
   u.buff947=true;proc(1027);u.atk*=1+bonus;u.hp*=1+bonus;u.max*=1+bonus
  }
  if(bonus)u.cd-=dt*bonus;
  if(has(1025)){
   soldiers.add(u);u.chain947=(u.chain947??4)-dt;
   if(u.chain947<=0){
    u.chain947+=4;
    if(Math.random()<.5){
     proc(1025);let from=u;
     for(const e of near(u,145).slice(0,3)){emit(from,e,1025);strike(1025,from,e,skillCoef27(1501000,1)*.5);from=e}
    }
   }
  }
 }
}
function tick(dt){
 attackUp=Math.max(0,attackUp-dt);
 if(!ids.length)return;
 visuals=visuals.filter(v=>(v.age+=dt)<v.life);
 const todo=delayed;delayed=[];
 for(const a of todo)if(a.at<=time)a.f();else delayed.push(a);
 for(const u of soldiers)if(u.hp<=0||u.life<=0||!units.includes(u)){
  if(u.hp<=0&&high(1025))bolts.push({...point(u),life:4,cd:0});
  soldiers.delete(u)
 }
 for(const b of bolts){b.life-=dt;b.cd-=dt;if(b.cd<=0){b.cd+=.5;burst(1025,b,32,.45)}}
 bolts=bolts.filter(b=>b.life>0);
 const laser=skillActors.some(a=>a.type==='laser'&&a.life>0);
 for(const m of members){
  if(m.hp<=0)continue;const id=m.id,t=m.lock?.hp>0&&dist(m,m.lock)<=m.reach?m.lock:null;
  m.cd-=dt;
  if(m.cd<=0&&t){
   m.cd=1.45;m.flash=.14;basic[id]=(basic[id]||0)+1;
   emit(m,t,id,.18);strike(id,m,t,.18+.012*account.heroStars[id],keyFor(id),true)
  }
  if((id===1014||id===1026)&&!laser)continue;
  m.passive-=dt;
  if(m.passive>1e-7)continue;
  if(id===1021){
   for(const b of buildings)if(b.hp>0&&b.kind>=2&&b.kind<=4){const e=target(b,220);if(e){proc(id);emit(b,e,id,.35);strike(id,b,e,coef28(1509000,1)*(high(id)?.3:.15))}}
  }else if(id===1023){if(!t)continue;emit(m,t,id);proc(id);strike(id,m,t,skillCoef27(1506000,1));t.freeze=Math.max(t.freeze||0,2)}
  else volley(id,m,id===1014?8:6,.5,220);
  m.passive=interval(id)
 }
}
const fire=fireUnit18;
fireUnit18=function(u,t,...args){
 const pierce=u.gunner947===1016?enemy.filter(e=>e!==t&&pickable75(e)&&segmentDistance(e,u,{x:2*t.x-u.x,y:2*t.y-u.y})<9):[];
 const result=fire(u,t,...args);
 for(const e of pierce)hit14(e,damage(u.atk,1,e.def||0,dmgBonus),u.x,u.y,'skill',1504000,{team947:true});
 return result
};
const hurt=hurtAlly5;
hurtAlly5=function(t,...args){
 if(t!==hero||!snowHP)return hurt(t,...args);
 const initial=t.shield18||0;t.shield18=initial+snowHP;
 try{return hurt(t,...args)}finally{snowHP=Math.max(0,t.shield18-initial);t.shield18=Math.min(initial,t.shield18)}
};
function paint(){
 if(!activeRun||activeRun.settled||!hero)return;
 ensure();if(!members.length)return;
 ctx.save();
 try{
  // RC2: the canvas companion labels must reserve the actual HTML HUD area.
  // No simulation values, timers or targeting are changed.
  const rect=ctx.canvas.getBoundingClientRect(),scale=clamp(CW37/(rect.width||CW37),.7,3);
  const rows=[];
  for(const m of members){
   const p=view37(m),dead=m.hp<=0;
   if(!dead&&p.x>0&&p.x<CW37&&p.y>0&&p.y<CH37)continue;
   const arrow=['→','↘','↓','↙','←','↖','↑','↗'][(Math.round(Math.atan2(p.y-CH37/2,p.x-CW37/2)*4/Math.PI)+8)%8];
   const mode={advance:'전진',flank:'측면 이동',dodge:'회피',retreat:'후퇴',kite:'거리 확보',chase:'추격',fire:'교전',ready:'준비'};
   const label=dead?m.name+' · 다음 웨이브 부활':arrow+' '+m.name+' · '+(mode[m.mode]||'대기');
   rows.push({m,dead,label});
  }
  if(rows.length){
   ctx.save();ctx.scale(scale,scale);ctx.font='bold 12px sans-serif';ctx.textAlign='left';ctx.textBaseline='middle';
   const sx=CW37/(rect.width||CW37)/scale,sy=CH37/(rect.height||CH37)/scale;
   const blocks=[];
   for(const el of [document.querySelector('#battle .top81'),$('banner'),$('boss47'),$('event49'),$('battleCoach50'),$('toast47'),$('maptools37'),$('livePad09927'),$('skillDock47'),$('controls')]){
    if(!el||el.hidden)continue;
    const r=el.getBoundingClientRect();if(!r.width||!r.height||getComputedStyle(el).visibility==='hidden')continue;
    blocks.push({l:(r.left-rect.left)*sx,r:(r.right-rect.left)*sx,t:(r.top-rect.top)*sy,b:(r.bottom-rect.top)*sy});
   }
   const width=CW37/scale,height=CH37/scale,gap=4,h=22;
   const w=Math.min(width-18,Math.max(...rows.map(o=>Math.ceil(ctx.measureText(o.label).width)+18)));
   // Prefer the original left column. On a short landscape screen try an
   // adjacent column instead of covering a visible alert or touch control.
   const occupied=blocks.slice();
   const fit=(x,start)=>{let y=start;for(let pass=0;pass<=occupied.length;pass++){
    const hits=occupied.filter(o=>x<o.r+gap&&x+w>o.l-gap&&y<o.b+gap&&y+h>o.t-gap);
    if(!hits.length)return y;
    y=Math.max(...hits.map(o=>o.b+gap));
   }return y};
   for(const {m,dead,label} of rows){
    let x=9,y=fit(x,117);
    if(y+h>height-8){for(let col=9+w+gap;col+w<=width-8;col+=w+gap){const next=fit(col,117);if(next+h<=height-8){x=col;y=next;break}}}
    // Extremely short screens may have no unobstructed space; keep the
    // label visible without expanding the canvas or hiding the event.
    if(y+h>height-8)y=fit(x,Math.max(0,height-h-8));
    if(y+h>height-8)continue;
    ctx.fillStyle='#101e29de';ctx.beginPath();ctx.roundRect(x,y,w,h,7);ctx.fill();
    ctx.fillStyle=dead?'#ffc9bd':m.hue;ctx.fillText(label,x+9,y+11,w-18);
    if(!dead){ctx.fillRect(x+7,y+20,(w-14)*clamp(m.hp/m.max,0,1),2)}
    occupied.push({l:x,r:x+w,t:y,b:y+h});
   }
   ctx.restore()
  }

  const z=camera37.z;
  if(snowHP>0){const p=view37(hero,5);ctx.strokeStyle='#91e5ff';ctx.lineWidth=2;ctx.beginPath();ctx.arc(p.x,p.y,clamp(12*z,20,52),0,2*Math.PI);ctx.stroke()}
  for(const v of visuals){
   const p=view37(v.from,5),q=view37(v.to,5),t=v.age/v.life;
   ctx.globalAlpha=1-t;ctx.strokeStyle=hues[spec.elements[v.id]];ctx.lineWidth=2;
   ctx.beginPath();
   if(v.r)ctx.arc(q.x,q.y,v.r*z*(.15+.85*t),0,Math.PI*2);
   else {ctx.moveTo(p.x,p.y);ctx.lineTo(q.x,q.y)}
   ctx.stroke()
  }
  ctx.globalAlpha=1;
  for(const m of members){
   if(m.hp<=0||!(m.labelUntil>time))continue;
   const p=view37(m,24),label=triggerNames[m.id-1001];
   ctx.font='bold 13px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
   const w=ctx.measureText(label).width+12;ctx.fillStyle='#122738ed';ctx.fillRect(p.x-w/2,p.y-9,w,17);
   ctx.fillStyle='#ffdf92';ctx.fillText(label,p.x,p.y)
  }
 }finally{ctx.restore()}
}
globalThis.team947={actors:()=>members,alive:id=>members.some(m=>m.id===id&&m.hp>0),profiles,clear,move,reset,before,tick,cast,impact,meteor,ice,shatter,pulse,paint,proc,modify,
 report:()=>({ids,res,time,procs:{...procs},basic:{...basic},stats:{...stats},casts,snowHP,attackUp,actors:members.map(m=>[m.name,m.hp,...Object.values(view37(m))])})};

