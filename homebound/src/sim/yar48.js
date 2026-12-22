'use strict';
(()=>{
 // Follow even if the straight-line distance is short but a wall separates the actors.
 HB.followNeeded48=(w,q,p,r)=>Math.hypot(q.x-p.x,q.y-p.y)>r||!HB.pathClear(w,q.x,q.y,p.x,p.y,Math.max(0,q.r-1));
 const track=new WeakMap(),P=HB.StoryWorld.prototype,old=P.step;
 function companions(w){const f=w.story?.flags?.flood44;return [...HB.party37(w).filter(q=>q.status==='active'),...(w.story.scene==='flood44'&&f?.joined?f.locals||[]:[]),...(w.story.scene==='short44'&&f?.child?[f.child]:[])];}
 HB.followTarget48=(w,q,p)=>{
  let s=track.get(q);if(s&&s.map===w.map&&s.stall>=36){q.waypoint=null;s.stall=0;w.memoryMap=null;}
  // Use the radius-aware flow field. Do not move through walls or teleport a waiting/downed companion.
  if(HB.pathClear(w,q.x,q.y,p.x,p.y,Math.max(0,q.r-1)))return p;
  const v=HB.investigate(w,q,p);return v;
 };
 // Map transitions sometimes author a companion inside a fixture. Repair only illegal starting positions,
 // in the player's accessible component, not ordinary navigation stalls.
 HB.repairFollower48=(w,q)=>{
  if(!q||!w.blocked(q.x,q.y,q.r))return false;const p=w.players[0],ox=q.x,oy=q.y;
  for(let r=4;r<=120;r+=4)for(let k=0;k<32;k++){let a=k*Math.PI/16,x=ox+Math.cos(a)*r,y=oy+Math.sin(a)*r;
   if(w.blocked(x,y,q.r)||Math.hypot(x-p.x,y-p.y)<p.r+q.r+4||!HB.pathClear(w,p.x,p.y,x,y,Math.max(0,q.r-1))||companions(w).some(v=>v!==q&&Math.hypot(x-v.x,y-v.y)<q.r+v.r+2))continue;
   q.x=x;q.y=y;q.waypoint=null;return true;
  }return false;
 };
 const enter=P.enterStory;P.enterStory=function(...args){const out=enter.apply(this,args);if(this.chapter===1)for(const q of companions(this))HB.repairFollower48(this,q);return out;};
 P.step=function(...args){if(this.chapter!==1||this.rest||!this.storyMode)return old.apply(this,args);const map=this.map,initial=companions(this).map(q=>[q,q.x,q.y]),tick=this.tick,out=old.apply(this,args);if(this.map!==map||this.rest||this.tick===tick)return out;
  const p=this.players[0];for(const [q,x,y] of initial){const moved=Math.hypot(q.x-x,q.y-y);q.moving48=moved>.05;if(q.moving48)q.aim=Math.atan2(q.y-y,q.x-x);const wants=q.hp!==0&&q.order!=='wait'&&(!q.mode||q.mode==='follow')&&HB.followNeeded48(this,q,p,65);let s=track.get(q);if(!s||s.map!==map)s={map,stall:0};s.stall=wants&&moved<.05?s.stall+1:0;track.set(q,s);}
  return out;
 };
 // Semantic checkpoint milestones: ignore continuous timers, ordinary movement and repeated loot ticks.
 HB.checkpointKey48=w=>{const f=w.story.flags,e=f.serviceEncounter42||{},l=f.lobby43||{},g=f.flood44||{},z=f.lesson45||{},q=f.side43||{},episode=w.story.episode47||{};
  return JSON.stringify([w.story.scene,w.story.phase,episode.pending,episode.departed?.length,e.stage,e.circuit?.index,e.circuit?.done,e.alarmOff,e.vent,l.stage,l.cut,f.detourOpen41b,g.stage,g.route,g.power,g.joined,g.key,g.valve,g.latchOpened,z.final,z.key,z.cut,q.accepted,q.done]);};
 const objective=P.objective;P.objective=function(){const base=objective.call(this),e=HB.Episode47;if(e.active(this)&&!this.rest&&e.def(this)){const s=e.state(this),d=e.def(this);return base+'\n선택 탐색 중 · '+d.rest+' 복귀'+(s.anchor?.scene===this.story.scene?' · 이전 출발 지점 F':' · 이전 지역 출구 이용');}return base;};
 const restore=HB.restoreData;HB.restoreData=d=>restore(d?.version==='0.0.47-beta1'?{...d,version:HB.VERSION}:d);
 HB.PREV_STORY_SAVE48=HB.STORY_SAVE_KEY;HB.PREV_SYSTEM_SAVE48=HB.SAVE_KEY;HB.STORY_SAVE_KEY='homebound-story-v48';HB.SAVE_KEY='homebound-system-v48';
})();
