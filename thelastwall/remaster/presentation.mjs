/* v0.99.10: read-only presentation effects. */
function collectSpawnAreas(schedule, stageTime, prep){
 const by=new Map();
 for(const row of schedule||[]){const delay=Math.max(0,row.time-stageTime);if(!prep&&delay>6)break;const a=row.area;if(!a||!Number.isFinite(a.pos?.[1])||!Number.isFinite(a.pos?.[2]))continue;const key=a.id??a.pos.join(',');if(!by.has(key)&&by.size<4)by.set(key,{x:a.pos[1],z:a.pos[2],delay,count:0});if(by.has(key))by.get(key).count++}
 return [...by.values()];
}
export class BattlefieldPresentation {
 constructor(host,renderer){
  this.renderer=renderer;this.canvas=document.createElement('canvas');this.canvas.className='battlePresentation';this.canvas.setAttribute('aria-hidden','true');host.append(this.canvas);this.ctx=this.canvas.getContext('2d');this.effects=Array.from({length:24},()=>({life:0}));this.cursor=0;this.revision=-1;this.gold=null;this.skill=0;this.lastDraw=-Infinity;this.clock=0;this.build=null;this.areas=[];this.areaRefresh=0;this.dirty=true;this.enabled=true;this.metrics={draws:0,active:0,areas:0,routes:0};
 }
 emit(kind,x,z,label='',duration=.65){if(!this.enabled||!Number.isFinite(x)||!Number.isFinite(z))return;const e=this.effects[this.cursor++%this.effects.length];Object.assign(e,{kind,x,z,label,life:duration,duration});}
 construction(b){if(!b)return;this.restoreBuild();this.emit('build',b.x,b.z,'건설 완료',.9);this.build={slot:b.slot,life:.65};this.dirty=true;}
 reset(revision,gold,skill){for(const e of this.effects)e.life=0;this.restoreBuild();this.revision=revision;this.gold=gold;this.skill=skill;this.areas=[];this.areaRefresh=0;this.dirty=true;}
 restoreBuild(){if(this.build?.group)this.build.group.scale.y=1;this.build=null;}
 advance(sim,events,dt,revision,inspect,paused,enabled){
  if(this.revision!==revision)this.reset(revision,sim.chapter?sim.chapterGold:null,sim.skillUses);
  const wasEnabled=this.enabled;this.enabled=enabled&&!inspect;
  if(!this.enabled){if(wasEnabled){this.restoreBuild();for(const e of this.effects)e.life=0;this.dirty=true;}this.gold=sim.chapter?sim.chapterGold:null;this.skill=sim.skillUses;return;}if(!wasEnabled){this.areaRefresh=0;this.dirty=true;}
  this.clock+=dt;
  for(const e of this.effects)e.life=Math.max(0,e.life-dt);
  if(sim.chapter&&this.gold!==null&&sim.chapterGold>this.gold){const amount=sim.chapterGold-this.gold;const hero=sim.hero;this.emit('gold',hero.x,hero.z,'+'+amount+' G',1.2);}
  this.gold=sim.chapter?sim.chapterGold:null;
  if(sim.skillUses>this.skill)this.emit('skill',sim.hero.x,sim.hero.z,'',.85);
  this.skill=sim.skillUses;
  if(!paused){let count=0;for(let i=events.length-1;i>=0&&count<6;i--){const e=events[i];if(e.source==='boss')continue;if(e.primary===false&&!e.killed)continue;this.emit(e.killed?'kill':'hit',e.tx,e.tz,'',e.killed?.5:.24);count++;}}
  if(this.build){const b=this.build;const g=this.renderer.mapGroup?.userData?.facilities?.get(b.slot);if(g){b.group=g;b.life=Math.max(0,b.life-dt);const p=1-b.life/.65;g.scale.y=.1+.9*(1-Math.pow(1-p,3));}else b.life=Math.max(0,b.life-dt);if(b.life<=0)this.restoreBuild();}
  this.areaRefresh-=dt;if(sim.chapter&&(this.areaRefresh<=0||this.areaPrep!==sim.chapterPrep||this.areaWave!==sim.wave)){this.areas=collectSpawnAreas(sim.schedule,sim.stageTime,sim.chapterPrep);this.areaRefresh=.25;this.areaPrep=sim.chapterPrep;this.areaWave=sim.wave;}else if(!sim.chapter)this.areas=[];
 }
 draw(sim,now,inspect){
  if(!this.ctx)return;const w=this.renderer.viewportW||1,h=this.renderer.viewportH||1,dpr=Math.min(globalThis.devicePixelRatio||1,1.5);
  const rw=Math.round(w*dpr),rh=Math.round(h*dpr);if(this.canvas.width!==rw||this.canvas.height!==rh){this.canvas.width=rw;this.canvas.height=rh;this.dirty=true;}
  const playing=this.enabled&&!inspect&&sim.result==='playing',work=playing&&(this.effects.some(e=>e.life>0)||(sim.chapter&&(this.areas.length>0||(!sim.chapterPrep&&sim.enemies.some(e=>e.hp>0&&e.route)))));
  if(!work&&!this.hadPaint&&!this.dirty)return;
  if(now-this.lastDraw<33&&!this.dirty)return;this.lastDraw=now;this.hadPaint=work;
  const c=this.ctx;c.setTransform(dpr,0,0,dpr,0,0);c.clearRect(0,0,w,h);this.dirty=false;this.metrics.draws++;this.metrics.active=0;this.metrics.areas=0;this.metrics.routes=0;
  if(!work)return;
  this.renderer.camera.updateMatrixWorld(true);
  const project=(x,z)=>{const p=this.renderer.projectBuildSlot({x,z},false);return {x:p.x*w/100,y:p.y*h/100,visible:p.visible}};
  const label=(t,x,y,color)=>{c.font='bold 12px system-ui';c.textAlign='center';c.lineWidth=3;c.strokeStyle='#142022';c.strokeText(t,x,y);c.fillStyle=color;c.fillText(t,x,y)};
  if(sim.chapter){for(const a of this.areas){const p=project(a.x,a.z),cx=Math.max(24,Math.min(w-24,p.x)),cy=Math.max(Math.min(100,h*.35),Math.min(h-Math.min(72,h*.25),p.y));if(!Number.isFinite(cx)||!Number.isFinite(cy))continue;const angle=Math.atan2(p.y-h/2,p.x-w/2);c.save();c.translate(cx,cy);c.rotate(angle);c.fillStyle='#f1a064';c.strokeStyle='#552d24';c.lineWidth=2;c.beginPath();c.moveTo(11,0);c.lineTo(-7,-7);c.lineTo(-4,0);c.lineTo(-7,7);c.closePath();c.fill();c.stroke();c.restore();label(p.visible?'적 출현':'적 출현 방향',Math.max(49,Math.min(w-49,cx)),cy+21,'#ffbf8a');this.metrics.areas++;}
   if(!sim.chapterPrep){let n=0;for(const e of sim.enemies){if(n>=8)break;if(e.hp<=0||!e.route||!Number.isFinite(e.route.x)||!Number.isFinite(e.route.z))continue;const a=project(e.x,e.z),b=project(e.route.x,e.route.z);if(!a.visible||!b.visible)continue;c.strokeStyle='#f4ab6b88';c.lineWidth=1.5;c.setLineDash([4,5]);c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);c.stroke();c.setLineDash([]);n++;}this.metrics.routes=n;}
  }
  for(const e of this.effects){if(e.life<=0)continue;this.metrics.active++;const p=project(e.x,e.z);if(!p.visible)continue;const t=1-e.life/e.duration;c.save();c.globalAlpha=Math.min(1,e.life/e.duration*1.5);const big=e.kind==='build'||e.kind==='skill';const color=e.kind==='skill'?'#8fe3ff':e.kind==='build'||e.kind==='gold'||e.kind==='kill'?'#ffdf8e':'#ff906d';if(e.kind==='gold'){label(e.label,p.x,p.y-15-36*t,color);}else{c.strokeStyle=color;c.lineWidth=big?3:2;c.beginPath();c.ellipse(p.x,p.y,(big?14:4)+(big?40:12)*t,(big?7:3)+(big?18:8)*t,0,0,Math.PI*2);c.stroke();if(e.kind==='build')label(e.label,p.x,p.y-18-20*t,color);if(e.kind==='kill'){c.beginPath();c.moveTo(p.x-5,p.y-8);c.lineTo(p.x+5,p.y+2);c.moveTo(p.x+5,p.y-8);c.lineTo(p.x-5,p.y+2);c.stroke();}}c.restore();}
 }
 report(){return {...this.metrics,capacity:this.effects.length};}
 dispose(){this.restoreBuild();this.canvas.remove();}
}
