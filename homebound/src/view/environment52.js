'use strict';
// Visual-only cached material and surface details; never changes authored map or game RNG.
(()=>{
const Q=HBQ,base=Q.finishFloor;
Q.materialFiles52=[...new Set(Object.values(Q.profiles48).map(v=>v[0])), 'damp','scuff','dust','tire','paper'].map(n=>'materials52/'+n+'.webp');
Q.finishFloor=(g,map,scene)=>{
 base(g,map,scene);
 const profile=Q.profiles48[scene]||Q.profiles48.hotel,type=profile[0],tile=Q.image('materials52/'+type+'.webp');
 g.save();g.globalAlpha=.23;
 if(tile.naturalWidth)for(let y=0;y<map.h;y+=192)for(let x=0;x<map.w;x+=192)g.drawImage(tile,x,y,192,192);
 g.restore();
 // Surface details cluster around real furniture and walls rather than covering every path.
 const random=Q.rand(map.w*41+map.h*31+[...scene].reduce((a,b)=>a+b.charCodeAt(0),0));
 const wet=['parking','wet','asphalt','industrial'].includes(type),safe=scene==='camp';
 const eligible=map.blocks.filter(b=>['furniture','car','building'].includes(b.kind));
 const candidates=eligible.slice(0,64).map(b=>[b.x+b.w/2,b.y+b.h+26]);
 if(!safe)for(let i=0;i<Math.min(20,Math.floor(map.w*map.h/24000));i++)candidates.push([35+random()*(map.w-70),35+random()*(map.h-70)]);
 for(const [x,y] of candidates){
  const radius=17+random()*8;if(!Q.clear48(map,x,y,radius))continue;
  const r=random(),kind=safe?'scuff':wet&&r<.32?'damp':type==='parking'&&r<.55?'tire':r<.58?'scuff':r<.78?'dust':'paper';
  const im=Q.image('materials52/'+kind+'.webp');if(!im.naturalWidth)continue;
  g.save();g.translate(x,y);g.rotate(random()*Math.PI*2);g.globalAlpha=safe?.42:.74;g.drawImage(im,-radius,-radius,radius*2,radius*2);g.restore();
 }
};
// Clip projectile trails at the visible room boundary. Positions are ground-plane,
// elevation is interpolated only for display. Samples <=4 world px against the 8px visibility grid.
Q.visibleTrail52=(room,a,b)=>{
 if(!room||![a.x,a.y,b.x,b.y].every(Number.isFinite))return null;
 if(!room.show(b.x,b.y))return null;
 const d=Math.hypot(b.x-a.x,b.y-a.y),n=Math.max(1,Math.ceil(d/4));
 let t=0;
 for(let i=n-1;i>=0;i--){const u=i/n;if(!room.show(a.x+(b.x-a.x)*u,a.y+(b.y-a.y)*u)){t=(i+1)/n;break;}}
 return {x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t,h:(a.h||0)+((b.h||0)-(a.h||0))*t};
};
})();
