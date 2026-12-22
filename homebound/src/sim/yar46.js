'use strict';
// Repair invalid authored/enemy spawn positions without altering legitimate paths or encounter IDs.
HB.repairSpawn46=(w,e)=>{
 if(!e||e.hp<=0||!w.blocked(e.x,e.y,e.r))return false;
 const x=e.x,y=e.y;let best=null;
 for(let d=4;d<=144&&!best;d+=4)for(let i=0;i<32;i++){
  const a=i*Math.PI/16,nx=x+Math.cos(a)*d,ny=y+Math.sin(a)*d;
  if(w.blocked(nx,ny,e.r)||w.players.some(p=>Math.hypot(nx-p.x,ny-p.y)<p.r+e.r+4)||w.enemies.some(q=>q!==e&&q.hp>0&&Math.hypot(nx-q.x,ny-q.y)<q.r+e.r+2))continue;
  best={x:nx,y:ny};break;
 }
 if(!best)return false;Object.assign(e,best,{moving:false,route41b:null,token:null});w.nav=null;w.navTick=-100;return true;
};
(()=>{const P=HB.StoryWorld.prototype,enter=P.enterStory,step=P.step,seen=new WeakMap();
 function fix(w){for(const e of w.enemies||[]){const a=seen.get(e);if(a!==w.map){HB.repairSpawn46(w,e);seen.set(e,w.map);}}}
 P.enterStory=function(...args){const v=enter.apply(this,args);fix(this);return v;};
 P.step=function(...args){fix(this);const v=step.apply(this,args);fix(this);return v;};
 const restore=HB.restoreData;HB.restoreData=d=>restore(d?.version==='0.0.45-beta1'?{...d,version:HB.VERSION}:d);
 // Keep YAR45 saves intact: all new writes use a separate namespace.
 HB.PREV_STORY_SAVE46=HB.STORY_SAVE_KEY;HB.PREV_SYSTEM_SAVE46=HB.SAVE_KEY;HB.STORY_SAVE_KEY='homebound-story-v46';HB.SAVE_KEY='homebound-system-v46';
 // Results are intentionally deferred: retain tracking and legacy saves but do not calculate new ranks.
 // Existing rank fields remain readable for migration only.
 HB.questList46=w=>{if(!w?.storyMode||w.chapter!==1)return [];const out=[],q=Q43(w),f=F45(w),req=[3,2,1,1],names=['금속 부품','정밀 부품','개조용 공구','분실 부품 상자'];
 if(q.accepted&&!q.done)out.push({title:'용케 살아남았군',lines:q.parts.every((v,i)=>v>=req[i])?['1층 정비 기술자에게 돌아가기']:names.map((n,i)=>`${q.parts[i]>=req[i]?'✓ ':'· '}${n} ${q.parts[i]}/${req[i]}`)});
 if(f.clinic>0&&f.clinic<3)out.push({title:'작은 의원의 부탁',lines:[f.clinic===2?'부상자에게 응급 키트 전달':f.cloth?'처치실에서 응급 키트 제작':'진료실의 멸균 재료 확보']});
 if(f.police===1)out.push({title:'비상 장비',lines:[f.policeOpen?'감염체 정리 후 보관실 확인':'보관실 개방 · 투척물 또는 일반 전투']});return out;};
})();
