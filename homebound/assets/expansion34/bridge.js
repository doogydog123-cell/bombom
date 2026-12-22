// YAR34, load after src/view/expansion.js and before main.js. Graphics only.
(()=>{
const base='assets/expansion34/',art=HB.Art,enemy=art.enemy,projectile=art.projectile;
for(const [id,d] of Object.entries(HB34_DATA)){
 (id.endsWith('_move')?HB.MOVE_DATA:HB.SPRITES)[id]=d;
 for(const name of d.files)HB.COURIER_IMAGES[name]=base+name;
}
for(const [k,d] of Object.entries(HB34_FX.sheets))HB.COURIER_IMAGES['34/'+k]=base+d.image;
for(const k of ['sniper','smg'])HB.MOVE_SPEC.weapons[k]={standing:'courier_'+k,move:'courier_'+k+'_move'};
function fx(c,key,x,y,w,h,t,angle=0){
 const d=HB34_FX.sheets[key],im=art.images.get('34/'+key);
 if(!d||!im)return;
 const n=d.framePx,f=Math.floor(Math.max(0,t)*d.fps);
 if(!d.loop&&f>=d.frames)return;
 const i=f%d.frames;c.save();c.translate(x,y);c.rotate(angle);
 c.drawImage(im,i%d.columns*n,Math.floor(i/d.columns)*n,n,n,-w/2,-h/2,w,h);c.restore()
}
art.projectile=function(c,g){
 if(!['flash','fire','shock'].includes(g.kind))return projectile.call(this,c,g);
 const a=this.atlases[g.kind],r=a.sample({x:0,y:0,aim:g.t*14},'Idle',0);
 c.save();c.translate(g.x,g.y-HB.visualZ(g));c.scale(.38,.38);a.draw(c,r);c.restore()
};
const last=new WeakMap();
art.enemy=function(c,e,t,dead=false){
 const d=HB.SPECIAL[e.role],a=this.atlases[e.role];
 if(!d||!a)return enemy.call(this,c,e,t,dead);
 const stun=e.stun>0||e.pattern==='stunned';
 let key=dead?'Death':stun?'Stagger':e.pattern==='charge'?'Charge':e.pattern==='windup'?'Windup':e.hitFx>0?'Hit':e.token||e.attack>.38?'Attack':e.moving?'Walk':'Idle';
 let state=last.get(e);
 if(!state||state.key!==key||t<state.start){state={key,start:t,release:state?.launch&&e.specialCD>0?state.launch:null};last.set(e,state)}
 let f=(t-state.start)/5;
 if(dead){
   f=Math.max(0,t-(e.born??t))/5;
   if(e.role==='bloater'){if(f<8)key='DeathBlast';else f-=8}
 }else if(key==='Windup'){
   const left=e.patternTime;
   if(left<4/12&&['spitter','screamer'].includes(e.role)) {
      key=e.role==='spitter'?'Spit':'Scream';f=4-12*left;state.launch=key;
   }else f=5*(1-left/(e.role==='screamer'?1.3:e.secondCharge?.7:.85))
 }else if(key==='Idle'&&state.release&&f<4){key=state.release;f+=4}
 const r=a.sample({x:e.x,y:e.y,aim:(dead?e.a:e.aim)||0},key,Math.max(0,f));
 c.save();if(dead)c.globalAlpha=HB.corpseAlpha(e,t);
 c.fillStyle='#10141a64';c.beginPath();c.ellipse(e.x,e.y,e.r+3,e.r*.56,0,0,Math.PI*2);c.fill();a.draw(c,r);
 if(!dead){
   const y=e.y-68*d.scale;c.textAlign='center';c.font='bold 12px sans-serif';c.fillStyle=d.color;
   c.fillText(d.name+(e.role==='tank'?' P'+e.phase:''),e.x,y-5);
   c.fillStyle='#422';c.fillRect(e.x-30,y,60,4);c.fillStyle=d.color;c.fillRect(e.x-30,y,60*HB.clamp(e.hp/e.max,0,1),4);
   if(stun)fx(c,'stun',e.x,y-24,46,24,t/60);
 }
 c.restore();return true
};
HB.drawAreas34=(c,w)=>{
 if(w.map===w.areaMap34)for(const a of w.areas34||[]){
   let t=a.max-a.t;fx(c,a.kind+'_area',a.x,a.y,a.r*2.1,a.r*2.1,t);
   fx(c,a.kind+'_burst',a.x,a.y,a.r*2,a.r*2,t)
 }
 for(const e of w.enemies){
   if(e.hp<=0||e.pattern!=='windup')continue;
   const key=e.role+'_warn',t=w.tick/60;
   if(['tank','brute'].includes(e.role))fx(c,key,e.x+132.5*Math.cos(e.chargeAngle),e.y+132.5*Math.sin(e.chargeAngle),265,e.r*2.15,t,e.chargeAngle);
   else{const own=e.role==='screamer',r=own?140:e.role==='bloater'?88:68;fx(c,key,own?e.x:e.targetX,own?e.y:e.targetY,2.14*r,2.14*r,t)}
 }
};
})();
