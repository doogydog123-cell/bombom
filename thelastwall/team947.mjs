// One simulation per stage. All timers advance with the game clock, including pauses.
const images=new Map(), hues=['','#ff9267','#8cdeff','#ceacff','#ffdf89','#6df4cc'];
function art(id){
 if(!images.has(id)){const image=new Image();image.src='assets/heroes/'+id+'-sd.webp';images.set(id,image)}
 return images.get(id)
}
const spec=spec947(),point=p=>({x:p.x,y:p.y}),near=(p,r)=>enemy.filter(e=>e.hp>0&&dist(p,e)<=r).sort((a,b)=>dist(p,a)-dist(p,b));
const keyFor=id=>SOURCE8.hero[id].organize[0]-1;
const triggerNames=['운석비','크러시','폭렬 표창','자기폭풍','폭발 불꽃','에너지 충격','에너지 충격','폭발 불꽃','추가 운석','얼음 산탄','개틀링','얼음 산탄','분열 칼날','미사일','폭렬 표창','관통 사격','분열 칼날','운석비','크러시','자기폭풍','타워 레이저','불꽃 타격','빙창','회전 칼날','번개 체인','미사일','병사 강화','충전','연쇄 표창','얼음 실드'];
function clear(){
 run=leader=null;ids=[];members=[];res={};delayed=[];visuals=[];soldiers.clear();bolts=[];basic={};procs={};stats={};time=attackUp=snowHP=casts=0
}
let run,leader,stageIndex,ids=[],members=[],res={},time=0,delayed=[],visuals=[],procs={},basic={},casts=0,attackUp=0,snowHP=0,soldiers=new Set(),bolts=[],stats={};
const has=id=>ids.includes(id),high=id=>account.heroStars[id]>=6;
function reset(){
 run=activeRun;leader=hero;stageIndex=si;ids=heroOpen8()?party947():[];res=resonance947(ids);
 delayed=[];visuals=[];procs={};basic={};time=casts=attackUp=snowHP=0;soldiers=new Set();bolts=[];stats={};
 members=ids.map((id,i)=>({id,i,...point(hero),image:art(id),name:heroRow8(id).name.split(/[- ]/).pop(),cd:.2+i*.14,flash:0,passive:interval(id)}));
 move(0,true)
}
function ensure(){if(run!==activeRun||leader!==hero||stageIndex!==si)reset()}
function interval(id){return id===1023?(high(id)?5:8):id===1021?2:id===1014?4:id===1026?5:Infinity}
function move(dt,snap=false){
 if(!snap)ensure();
 time+=dt;
 const spacing=clamp(72/Math.max(.3,camera37.z),8,34);
 for(const m of members){
  const dir=m.i%2?1:-1,back=m.i>=2,dx=dir*spacing*(back?1.65:.85),dy=spacing*(back?.78:-.66);
  const k=snap?1:1-Math.exp(-dt*11);
  m.x+=(clamp(hero.x+dx,5,W-5)-m.x)*k;m.y+=(clamp(hero.y+dy,5,H-5)-m.y)*k;
  m.flash=Math.max(0,m.flash-dt)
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
 if(!ids.length)return;
 attackUp=Math.max(0,attackUp-dt);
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
  const id=m.id,t=target(m,175);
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
 const pierce=u.gunner947===1016?enemy.filter(e=>e!==t&&e.hp>0&&segmentDistance(e,u,{x:2*t.x-u.x,y:2*t.y-u.y})<9):[];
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
  const z=camera37.z;if(time<.3)move(0,true);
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
   const p=view37(m),c=hues[spec.elements[m.id]],s=clamp(z*15,32,57),im=m.image;
   ctx.save();ctx.translate(p.x,p.y);ctx.fillStyle='#081825aa';ctx.strokeStyle=c;ctx.lineWidth=1.6;
   ctx.beginPath();ctx.ellipse(0,0,s*.36,s*.13,0,0,Math.PI*2);ctx.fill();ctx.stroke();
   if(im.complete&&im.naturalWidth){
    const w=s*im.naturalWidth/im.naturalHeight;
    ctx.drawImage(im,-w/2,-s-1-Math.sin(time*4+m.i)*1.5-(m.flash>0?3:0),w,s)
   }
   ctx.font='bold 13px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
   const name=(m.i===0?'★ ':'')+m.name,width=ctx.measureText(name).width+9;
   ctx.fillStyle='#071622e8';ctx.fillRect(-width/2,4,width,15);ctx.fillStyle=c;ctx.fillText(name,0,12);
   if(m.labelUntil>time){
    const text=triggerNames[m.id-1001],tw=ctx.measureText(text).width+12;
    ctx.fillStyle='#122738ed';ctx.fillRect(-tw/2,-s-21,tw,17);ctx.fillStyle='#ffdf92';ctx.fillText(text,0,-s-12)
   }
   ctx.restore()
  }
 }finally{ctx.restore()}
}
globalThis.team947={clear,move,reset,before,tick,cast,impact,meteor,ice,shatter,pulse,paint,proc,modify,
 report:()=>({ids,res,time,procs:{...procs},basic:{...basic},stats:{...stats},casts,snowHP,attackUp,actors:members.map(m=>[m.name,m.image.naturalWidth,...Object.values(view37(m))])})};

