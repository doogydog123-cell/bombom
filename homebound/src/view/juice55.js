'use strict';
// YAR55: bounded cosmetic debris and shelter arrival cue. No gameplay RNG, damage or geometry changes.
(()=>{const J=HB.Juice55={},states=new WeakMap(),E=HB.Episode47;
const eligible=w=>HB.Quarter46.supports(w)&&w.phase!=='lost';
const state=w=>{let s=states.get(w);if(!s||s.map!==w.map){s={map:w.map,bursts:[],cool:{},arrival:null,pulse:0};states.set(w,s);}return s;};
J.state=state;J.clear=w=>states.delete(w);
const kinds={glass:['#b9dce0',.38,5],wood:['#ad8c61',.32,5],metal:['#edca85',.19,4],concrete:['#a9a59b',.30,4],barrel:['#d3a275',.48,9]};
J.impact=(w,x,y,h,angle,surface,broken=false)=>{
 if(!eligible(w)||w.rest||![x,y,h,angle].every(Number.isFinite))return;
 const kind=broken?'barrel':Object.hasOwn(kinds,surface)?surface:'concrete',s=state(w);
 // Pellet clustering: one burst per nearby contact region and tick window.
 if(s.bursts.some(b=>b.kind===kind&&w.tick-b.tick<=3&&Math.hypot(b.x-x,b.y-y)<14))return;
 const life=kinds[kind][1];s.bursts.push({x,y,h,angle,kind,tick:w.tick,life,max:life,heard:false});
 if(s.bursts.length>12)s.bursts.shift();
};
const arrive=E.arrive;E.arrive=function(w,p,d,o){const s=E.state(w),first=!s.completed.includes(d.id),ok=arrive.apply(this,arguments);
 if(ok&&first&&eligible(w))state(w).arrival={id:d.id,label:d.rest};return ok;};
J.draw=(c,w,opts,active,menu,dt,dialogue=false)=>{
 const mode=opts.juice||'normal';
 if(!eligible(w)||mode==='off'||(!active&&!dialogue)){J.clear(w);return [];}
 const s=state(w),d=Math.max(0,Math.min(.1,Number.isFinite(dt)?dt:0)),scale=mode==='low'?.42:1;
 for(const k of Object.keys(s.cool))s.cool[k]=Math.max(0,s.cool[k]-d);
 const sounds=[],room=HBQ.room,cam=HB.Quarter46.camera(w);
 if(w.rest){s.bursts=[];if(!dialogue&&active&&!menu&&s.arrival){s.pulse=1.6;s.arrival=null;sounds.push('shelter55');}
 if(s.pulse>0&&!menu&&!dialogue){c.save();c.setTransform(1,0,0,1,0,0);c.globalAlpha=Math.min(1,s.pulse/.5)*.65*scale;c.fillStyle='#b2c7a2';c.font='13px sans-serif';c.textAlign='center';c.fillText('안전 쉼터 · 휴식 및 정비',480,350);c.restore();s.pulse=Math.max(0,s.pulse-d);}return sounds;}
 if(menu||dialogue){s.bursts=[];return [];}
 c.save();c.setTransform(1,0,0,1,0,0);
 for(const b of s.bursts){b.life-=d;if(b.life<=0)continue;const [color,,count]=kinds[b.kind],t=1-b.life/b.max;
  // Impact point is on the obstacle boundary; visibility probes the incoming side.
  const ox=b.x+Math.cos(b.angle)*3,oy=b.y+Math.sin(b.angle)*3;
  if(!room?.show(ox,oy))continue;
  const [sx,sy]=cam.at(ox,oy,b.h);if(sx<0||sx>HB.WIDTH||sy<0||sy>HB.HEIGHT)continue;
  if(!b.heard){b.heard=true;if(!s.cool[b.kind]&&sounds.length<2){sounds.push('surface55:'+b.kind);s.cool[b.kind]=.12;}}
  const n=mode==='low'?Math.ceil(count/2):count;
  for(let i=0;i<n;i++){const a=b.angle+(i-(n-1)/2)*.32,r=3+t*(b.kind==='barrel'?26:14)*(1+(i%3)*.16),x=ox+Math.cos(a)*r,y=oy+Math.sin(a)*r;if(!room.show(x,y))continue;
   const [px,py]=cam.at(x,y,Math.max(0,b.h+Math.sin(t*Math.PI)*(4+i%3*3)));c.globalAlpha=(1-t)*scale*.7;c.strokeStyle=color;c.fillStyle=color;c.lineWidth=1;
   if(b.kind==='glass'||b.kind==='metal'){c.beginPath();c.moveTo(px,py);c.lineTo(px+Math.cos(a)*3,py+Math.sin(a)*3);c.stroke();}
   else c.fillRect(px,py,1.5+i%2,1.5+i%2);
  }
 }
 c.restore();s.bursts=s.bursts.filter(b=>b.life>0);return sounds;
};
})();
