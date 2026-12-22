'use strict';
// YAR48 original procedural environment assets; art-only overrides, no map collision changes.
(()=>{const Q=HBQ,P=Q.props48,baseDec=Q.decoration,baseFurn=Q.furniture,baseFloor=Q.finishFloor;
const profiles={
 hotel:['carpet','#a77459','warm',.14], stairs:['concrete','#737f85','cool',.29], hotel2F41b:['linoleum','#82928b','cool',.18], service42:['industrial','#72868a','cool',.37], lobby:['marble','#a79a85','warm',.20], kitchen44:['tile','#a3aba4','cool',.17], garage:['parking','#65757d','cool',.42], street:['asphalt','#646e70','neutral',.22], shop41b:['tile','#b3b7a4','neutral',.16], clinic41b:['tile','#bbc9c3','cool',.17], gun1:['workshop','#8f826c','warm',.20], gun2:['linoleum','#8c968c','neutral',.20], gun3:['industrial','#7c827a','cool',.24], police45:['linoleum','#7b8d96','cool',.21], home45:['wood','#b18a65','warm',.16], flood44:['wet','#607b80','cool',.29], short44:['industrial','#667b83','cool',.43], yard44:['gravel','#928477','neutral',.26], checkpoint45:['asphalt','#737e7c','cool',.24], camp:['wood','#c6a47a','warm',.10]};
Q.profiles48=profiles;
const prefix='prop48:';
Q.decoration=(b,scene)=>{
 if(b.prop47)return b.prop47;
 if(b.kind!=='furniture'||/barr/i.test(b.id||'')||['door','gate','cracked','bed','sofa'].includes(b.style))return baseDec(b,scene);
 const name=b.name||'',id=b.id||'';let k;
 if(b.style==='stairs')k='stairs';
 else if(/가방|여행/.test(name))k='luggage';
 else if(/의약품|응급|구급|의료/.test(name))k='medical';
 else if(/캐비닛|서랍/.test(name))k=b.w<60?'cabinet':'desk';
 else if(b.w>=85){
  switch(scene){case 'shop41b':k=b.style==='desk'?'checkout':b.x>300?'fridge':'shelf';break;
  case 'lobby':k='reception';break;case 'kitchen44':k='counter';break;case 'gun1':k='workbench';break;case 'gun2':k='desk';break;case 'gun3':k='shelf';break;case 'service42':k=b.y>=450?'breaker':null;break;case 'short44':case 'yard44':k=b.x>400?'breaker':'workbench';break;default:k='desk';}
 } else if(b.style==='desk'&&b.w>=40)k='cabinet';
 if(!k)return baseDec(b,scene);
 return prefix+k;
};
// Keep the existing segment/depth/fade system. Only sprite and visual height change.
Q.furniture=(c,m,b,id)=>{
 if(!id?.startsWith(prefix))return baseFurn(c,m,b,id);
 const r=P[id.slice(prefix.length)];if(!r)return false;
 const file='props48/'+r.file,im=Q.image(file);Q.used?.add(file);if(!im.naturalWidth)return false;
 const count=Math.max(1,Math.ceil(b.w/(r.w*1.35))),factor=Math.min(b.w/count/r.w,b.h/r.d)*.98,scale=factor*m.z/r.scale;
 for(let i=0;i<count;i++){const [x,y]=m.at(b.x+(i+.5)*b.w/count,b.y+b.h/2);c.drawImage(im,x-r.anchor[0]*scale,y-r.anchor[1]*scale,320*scale,320*scale);}
 return true;
};
const kind=Q.kind;for(const [id,r] of Object.entries(P))Q.modules[prefix+id]={...Q.modules.desk,id:prefix+id,heightWorldPx:r.h};
Q.kind=(b,s)=>{const v=Q.decoration(b,s);return v?.startsWith(prefix)?v:kind(b,s);};
// Deterministic floor dressing only; no extra collision or loot. All candidates outside portal clearances.
Q.clear48=(map,x,y,r)=>x-r>16&&y-r>16&&x+r<map.w-16&&y+r<map.h-16&&!map.blocks.some(b=>x+r>b.x&&x-r<b.x+b.w&&y+r>b.y&&y-r<b.y+b.h)&&!(map.portals||[]).some(o=>Math.hypot(x-o.x,y-o.y)<r+32);
Q.finishFloor=(g,map,scene)=>{baseFloor(g,map,scene);const [type,tint,temp,dirt]=profiles[scene]||profiles.hotel,rand=Q.rand((map.seed||42)*17+map.w*13+scene.split('').reduce((a,x)=>a+x.charCodeAt(0),0));
 const W=map.w,H=map.h;g.save();g.fillStyle=tint+'22';g.fillRect(0,0,W,H);
 if(['tile','marble','linoleum'].includes(type)){
  const n=type==='marble'?64:type==='linoleum'?48:36;for(let y=14;y<H-14;y+=n)for(let x=14;x<W-14;x+=n){g.fillStyle=rand()<.5?'#eee8d815':'#18232a14';g.fillRect(x,y,Math.min(n-1,W-x-14),Math.min(n-1,H-y-14));g.strokeStyle='#28343732';g.lineWidth=.8;g.strokeRect(x,y,Math.min(n,W-x-14),Math.min(n,H-y-14));if(type==='marble'&&rand()<.42){g.strokeStyle='#e6d9bb28';g.beginPath();g.moveTo(x,y+rand()*n);g.lineTo(x+n*.55,y+n*.42);g.lineTo(x+n,y+n*.65);g.stroke();}}
 }
 if(type==='carpet'){g.fillStyle='#673c3b55';g.fillRect(14,328,W-28,112);g.strokeStyle='#c5a66c72';g.lineWidth=2;g.strokeRect(18,333,W-36,101);for(let x=28;x<W-25;x+=35){g.strokeStyle='#dac19230';g.beginPath();g.moveTo(x,337);g.lineTo(x+10,347);g.lineTo(x,357);g.lineTo(x-10,347);g.closePath();g.stroke();}}
 if(['parking','industrial','concrete'].includes(type)){for(let x=48;x<W;x+=96){g.fillStyle='#18242933';g.fillRect(x,14,1,H-28);}for(let y=48;y<H;y+=96){g.fillStyle='#18242938';g.fillRect(14,y,W-28,1);}if(type==='parking'){for(const b of map.blocks.filter(b=>b.kind==='car')){g.strokeStyle='#d1c6a77a';g.lineWidth=2;g.strokeRect(b.x-12,b.y-13,b.w+24,b.h+26);}g.fillStyle='#dfd4a457';g.font='bold 22px sans-serif';g.fillText('B1',75,70);}}
 if(['asphalt','wet','gravel'].includes(type)){for(let i=0;i<Math.floor(W*H/7000);i++){const x=20+rand()*(W-40),y=20+rand()*(H-40);if(!Q.clear48(map,x,y,14))continue;g.strokeStyle='#1a282b47';g.lineWidth=.9;g.beginPath();g.moveTo(x-12,y-4);g.lineTo(x-4,y+2);g.lineTo(x+5,y-2);g.lineTo(x+13,y+8);g.stroke();}}
 // Layered stain and litter patches, screen-independent, no gameplay RNG.
 const wet=['parking','wet','asphalt','industrial'].includes(type);for(let i=0;i<Math.min(125,Math.floor(W*H*dirt/2700));i++){
  const x=20+rand()*(W-40),y=20+rand()*(H-40),r=9+rand()*13;if(!Q.clear48(map,x,y,r+3))continue;g.save();g.translate(x,y);g.rotate(rand()*6.28);
  if(wet&&i%4===0){const a=r*1.15,b=r*.53;g.beginPath();for(let j=0;j<14;j++){const t=j*Math.PI/7,v=.82+rand()*.22;g.lineTo(Math.cos(t)*a*v,Math.sin(t)*b*v);}g.closePath();g.fillStyle='#182e396c';g.fill();g.strokeStyle='#a9c7c344';g.stroke();g.clip();const grad=g.createLinearGradient(-a,-b,a,b);grad.addColorStop(0,'#c5e1da06');grad.addColorStop(.5,'#b8d7df50');grad.addColorStop(1,'#c5e1da03');g.fillStyle=grad;g.fillRect(-a,-b,a*2,b*2);g.fillStyle='#d8e6d04c';g.fillRect(-a*.52,-b*.3,a*.8,1.4);}
  else if(i%4===1){let gr=g.createRadialGradient(0,0,0,0,0,r);gr.addColorStop(0,'#382a2360');gr.addColorStop(1,'#382a2300');g.fillStyle=gr;g.fillRect(-r,-r,r*2,r*2);}
  else if(i%4===2&&type!=='wood'){g.fillStyle='#161d2455';g.fillRect(-5,-3,12,9);g.fillStyle='#b7ad846f';g.fillRect(-6,-4,11,7);g.fillStyle='#474c487a';for(let j=0;j<3;j++)g.fillRect(-4,-2+j*2,6,1);}
  else {g.fillStyle='#36332d55';g.beginPath();g.ellipse(0,0,r*.55,r*.32,0,0,7);g.fill();for(let j=0;j<3;j++){g.fillStyle='#8f8a7350';g.fillRect(-r*.4+rand()*r*.7,-r*.3+rand()*r*.6,2+rand()*3,2);}}
  g.restore();
 }
 g.restore();
};
// Physical-looking compact controls at existing interaction points only, not new solid geometry.
const control48={switchA42:'switch',switchB42:'switch',switchC42:'switch',alarm42:'alarm',vent42:'valve',lobbyStart43:'switch',lobbyCut43:'alarm',policeSwitch45:'alarm',yardValve44:'valve',cutShort44:'switch',cutYard44:'switch',finalStart45:'switch',finalCut45:'alarm'};
Q.controls48=w=>{if(w.rest)return [];const f=w.story.flags,e=f.serviceEncounter42||{},l=f.lobby43||{},g=f.flood44||{},z=f.lesson45||{};const done=id=>/^switch[ABC]42$/.test(id)?['C','A','B'].indexOf(id[6])<(e.circuit?.index||0):({alarm42:e.alarmOff,vent42:e.vent,lobbyStart43:['fight','done'].includes(l.stage),lobbyCut43:l.cut,policeSwitch45:z.policeCut,yardValve44:g.valve,cutShort44:g.power,cutYard44:g.power,finalStart45:['fight','done'].includes(z.final),finalCut45:z.cut})[id];return (w.map.portals||[]).filter(o=>control48[o.id]&&!o.secret43).map(o=>({x:o.x,y:o.y,type:control48[o.id],id:o.id,on:!!done(o.id)}));};
Q.control48=(c,m,o)=>{const x=o.x-8,y=o.y-7;Q.box(c,m,x,y,16,14,0,8,'#495759');Q.box(c,m,x+2,y+2,12,10,8,8,o.type==='valve'?'#836849':'#84908b');const [u,v]=m.at(o.x,o.y,17);c.fillStyle=o.on?'#a8e0a7':o.type==='alarm'?'#dca385':'#edcf8e';c.fillRect(u-3*m.z,v-2*m.z,6*m.z,3*m.z);if(o.type==='valve'){c.strokeStyle='#e3b580';c.lineWidth=2*m.z;c.beginPath();c.ellipse(u,v,6*m.z,3*m.z,0,0,Math.PI*2);c.stroke();}};
// Cache static lamp visibility in world coordinates; dynamically erase only a bounded player cone.
let lightCache=new WeakMap();
Q.light48=(c,w,m,renderer,amount)=>{const d=renderer.dc,p=w.players[0],map=w.map,scene=w.rest?'camp':w.story.scene,profile=profiles[scene]||profiles.hotel;
 const sig=Q.signature+'|'+(map.lamps||[]).map(l=>l.x+','+l.y).join(';')+'|'+scene;let memo=lightCache.get(map);
 if(!memo||memo.sig!==sig){const cv=document.createElement('canvas');cv.width=map.w;cv.height=map.h;const k=cv.getContext('2d'),radius=profile[2]==='warm'?165:145;
  for(const l of map.lamps||[]){if(map.blocks.some(b=>l.x>b.x&&l.x<b.x+b.w&&l.y>b.y&&l.y<b.y+b.h))continue;renderer.lightClip(k,l.x,l.y,radius,map.blocks,()=>renderer.radial(k,l.x,l.y,radius,.85));}memo={sig,cv};lightCache.set(map,memo);}
 d.save();d.setTransform(1,0,0,1,0,0);d.globalCompositeOperation='source-over';d.clearRect(0,0,960,540);d.fillStyle=`rgba(${profile[2]==='warm'?'20,15,12':'6,13,23'},${w.rest?amount*.55:amount})`;d.fillRect(0,0,960,540);m.floor(d);d.globalCompositeOperation='destination-out';d.drawImage(memo.cv,0,0);
 renderer.lightClip(d,p.x,p.y,112,map.blocks,()=>renderer.radial(d,p.x,p.y,112,.90));
 if(Q.flashlight48&&!w.rest&&p.hp>0){const a=Number.isFinite(p.aim)?p.aim:0,r=270,half=.34;renderer.lightClip(d,p.x,p.y,r,map.blocks,()=>{d.save();d.beginPath();d.moveTo(p.x,p.y);d.arc(p.x,p.y,r,a-half,a+half);d.closePath();d.clip();renderer.radial(d,p.x,p.y,r,.92);d.restore();});}
 // Transient muzzle light follows the same occlusion as ordinary lamps.
 for(const f of w.fx.filter(f=>f.kind==='muzzle'&&(!Q.room||Q.room.show(f.x,f.y)||Math.hypot(f.x-p.x,f.y-p.y)<35)).slice(-3))renderer.lightClip(d,f.x,f.y,85,map.blocks,()=>renderer.radial(d,f.x,f.y,85,.55*HB.clamp(f.t/f.max,0,1)));
 d.restore();c.drawImage(renderer.dark,0,0);
};
})();
