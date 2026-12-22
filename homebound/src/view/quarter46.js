'use strict';
HB.Quarter46={ready:false,error:'',view:'quarter',zoom:1};
(()=>{const S=HB.Quarter46;
 S.supports=w=>!!(S.ready&&S.view==='quarter'&&w?.storyMode&&w.chapter===1&&w.players.length===1);
 S.prepare=async()=>{try{
 const guns=Object.keys(HB3.actors).filter(k=>k.startsWith('sights/'));
 const essential=[...guns,'legs/courier_unarmed','arms/courier','actors/courier_unarmed','actors/courier_bat',...guns.map(k=>k.replace('sights/','actors/'))];
 // Load all clip metadata first so actors never disappear while metadata is fetched mid-scene.
 await Promise.all(Object.keys(HB3.actors).map(k=>HBQ.load(k)));
 await HBQ.warm([...guns,'legs/courier_unarmed','arms/courier','actors/courier_unarmed','actors/courier_bat']);
 await Promise.all(['district.webp','furniture.webp',...Object.values(HBQ.props48||{}).map(p=>'props48/'+p.file)].map(k=>HBQ.image(k).decode()));
 if(HBQ.err.length||essential.some(k=>!HBQ.data[k]))throw Error(HBQ.err.join(', ')||'필수 에셋 누락');
 await Promise.all((HBQ.materialFiles52||[]).map(k=>HBQ.image(k).decode().catch(()=>{})));
 S.ready=true;return true;
 }catch(e){S.error=String(e);S.ready=false;return false;}};
 S.camera=w=>HBQ.camera(35,w.players[0].x,w.players[0].y,S.zoom);
 S.bind=w=>{const enabled=S.supports(w);HBQ.bindWorld(w,enabled);return enabled;};
 S.actions=(w,raw,input)=>{if(!S.bind(w))return raw;
 const p=w.players[0],a={...raw[0]},m=S.camera(w),mag=Math.min(1,Math.hypot(a.moveX||0,a.moveY||0));
 const [mx,my]=m.move(a.moveX||0,a.moveY||0);a.moveX=mx*mag;a.moveY=my*mag;
 const slot=a.slot&&p.unlocked?.includes(a.slot)?a.slot:p.slot;
 HBQ.aiming=!!(input.mouse.active&&!HB.storyUnarmed36(p)&&slot!==4&&!a.grenade&&!p.grenadeHeld&&!p.throwPending);
 if(input.mouse.active&&input.focused!==false&&!['pad','keyboard'].includes(a.aimSource)){const xy=[input.mouse.x,input.mouse.y],gun=!HB.storyUnarmed36(p)&&slot!==4&&!a.grenade&&!p.grenadeHeld&&!p.throwPending;
  const t=gun?HBQ.aimInput(p,m,xy,slot):(()=>{const [x,y]=m.inv(...xy);return {x,y,a:Math.atan2(y-p.y,x-p.x)};})();
  a.aimSource='mouse';a.target={x:t.x,y:t.y};a.aim=t.a;a.quarterPointer=gun?{xy,zoom:S.zoom}:null;
 }else if(['movement','pad','keyboard'].includes(a.aimSource)){const [x,y]=m.move(Math.cos(a.aim),Math.sin(a.aim));a.aim=Math.atan2(y,x);a.target=null;}
 return [a];};
 S.draw=(renderer,w,camera,opts,delta)=>{if(!S.bind(w)){renderer.draw(w,camera,opts);return;}
 HBQ.dt=Math.min(.1,delta);HBQ.debug=opts.debug;HBQ.night=false;HBQ.flashlight48=opts.flashlight!==false;HBQ.light46=opts.light?{renderer,amount:HB.clamp((opts.darkness||0)*.55,0,.55)}:null;HBQ.draw(renderer.ctx,w,S.camera(w),w.tick/60);
 };
})();
