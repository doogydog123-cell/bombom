/* Skeleton Motion 재생 모듈 (의존성 없음)
   const sk = SkeletonMotion.create(json, image);
   sk.play('walk');  매 프레임: sk.update(dt초);  sk.draw(ctx, x, y, {scale:.3, flip:false});
   (x, y)는 발바닥 위치다. */
(function(g){
'use strict';
const PROPS=['rot','x','y','sx','sy','alpha'], DEF={rot:0,x:0,y:0,sx:1,sy:1,alpha:1}, R=Math.PI/180;
// 트랙 = [[시간, 값, 보간], ...]  보간: 없음=부드럽게, 'lin', 'in', 'out', 'step'
function tangent(k,i,loop,dur){
  const n=k.length; let a=k[i-1],b=k[i],c=k[i+1],at,ct;
  if(a)at=a[0]; else if(loop&&n>2&&k[0][0]===0&&Math.abs(k[n-1][0]-dur)<1e-4){a=k[n-2];at=a[0]-dur}
  if(c)ct=c[0]; else if(loop&&n>2&&k[0][0]===0&&Math.abs(k[n-1][0]-dur)<1e-4){c=k[1];ct=c[0]+dur}
  if(!a||!c)return 0;
  if((b[1]-a[1])*(c[1]-b[1])<=0)return 0;             // 극점에서는 평평하게(튀어나감 방지)
  const m=(c[1]-a[1])/(ct-at), l=Math.min(Math.abs((b[1]-a[1])/(b[0]-at)),Math.abs((c[1]-b[1])/(ct-b[0])))*3;
  return Math.max(-l,Math.min(l,m));
}
function sample(k,t,loop,dur){
  const n=k.length; if(!n)return 0;
  if(t<=k[0][0])return k[0][1]; if(t>=k[n-1][0])return k[n-1][1];
  let i=0; while(t>=k[i+1][0])i++;
  const a=k[i],b=k[i+1],d=b[0]-a[0]; let u=(t-a[0])/d; const e=a[2];
  if(e==='step')return a[1];
  if(e==='lin'||e==='in'||e==='out'){ if(e==='in')u=u*u*u; if(e==='out')u=1-Math.pow(1-u,3); return a[1]+(b[1]-a[1])*u }
  const m0=tangent(k,i,loop,dur)*d,m1=tangent(k,i+1,loop,dur)*d,u2=u*u,u3=u2*u;
  return (2*u3-3*u2+1)*a[1]+(u3-2*u2+u)*m0+(3*u2-2*u3)*b[1]+(u3-u2)*m1;
}
const mul=(m,n)=>[m[0]*n[0]+m[2]*n[1],m[1]*n[0]+m[3]*n[1],m[0]*n[2]+m[2]*n[3],m[1]*n[2]+m[3]*n[3],m[0]*n[4]+m[2]*n[5]+m[4],m[1]*n[4]+m[3]*n[5]+m[5]];
const apply=(m,x,y)=>[m[0]*x+m[2]*y+m[4],m[1]*x+m[3]*y+m[5]];
const inv=m=>{const d=m[0]*m[3]-m[1]*m[2]||1e-9;return[m[3]/d,-m[1]/d,-m[2]/d,m[0]/d,(m[2]*m[5]-m[3]*m[4])/d,(m[1]*m[4]-m[0]*m[5])/d]};
class Skeleton{
  constructor(data,image){
    this.data=data;this.image=image;this.skins={};this.hidden={};this.time=0;this.speed=1;this.clip=null;this.clipName='';
    this.prev=null;this.fade=0;this.fadeT=0;this.done=false;this.handlers={};this.world={};this.reindex();this.solve();
  }
  reindex(){this.map={};this.data.bones.forEach(b=>this.map[b.name]=b);
    this.order=this.data.bones.filter(b=>b.img).sort((a,b)=>(a.z||0)-(b.z||0));}
  on(name,fn){(this.handlers[name]=this.handlers[name]||[]).push(fn);return this}   // 'end' 또는 동작 안의 이벤트 이름('hit','release')
  emit(n,d){(this.handlers[n]||[]).forEach(f=>f(d))}
  play(name,o={}){
    const c=this.data.clips[name]; if(!c)throw new Error('동작 없음: '+name);
    if(name===this.clipName&&!o.restart&&!this.done)return this;
    this.prev=this.clip?this.local(this.clip,this.time):null; this.fade=o.fade==null?.12:o.fade; this.fadeT=0;
    this.clip=c;this.clipName=name;this.time=0;this.done=false;this.speed=o.speed||1;this.next=o.next;this.solve();return this;
  }
  update(dt){
    if(!this.clip||dt<=0)return; const d=this.clip.duration,ev=this.clip.events||[]; this.fadeT+=dt;
    if(!this.done){
      const a=this.time; let b=a+dt*this.speed; const fire=(s,e)=>ev.forEach(v=>{if(v[0]>=s&&v[0]<e)this.emit(v[1],this)});
      if(this.clip.loop){ if(b>=d){fire(a,d);b%=d;fire(0,b)}else fire(a,b); this.time=b }
      else{ fire(a,Math.min(b,d)); this.time=Math.min(b,d); if(b>=d){this.done=true;this.emit('end',this.clipName);if(this.done&&this.next)this.play(this.next)} }
    }
    this.solve();
  }
  local(clip,t){ // 동작 값은 조립 자세에 더해지는 양(sx, sy는 곱, alpha는 그대로)
    const out={},tr=clip?clip.tracks:{};
    for(const b of this.data.bones){const o=out[b.name]={...DEF,alpha:b.alpha==null?1:b.alpha},k=tr[b.name]; if(k)for(const p in k)if(k[p].length)o[p]=sample(k[p],t,clip.loop,clip.duration)}
    return out;
  }
  solve(pose){
    let L=pose||this.local(this.clip,this.time);
    if(!pose&&this.prev&&this.fadeT<this.fade){const u=this.fadeT/this.fade,s=u*u*(3-2*u);
      for(const n in L)if(this.prev[n])for(const p of PROPS){const a=this.prev[n][p],b=L[n][p];L[n][p]=a+(b-a)*s}}
    this.pose=L;const W=this.world={};
    for(const b of this.data.bones){const o=L[b.name],r=(b.rot+o.rot)*R,c=Math.cos(r),s=Math.sin(r);
      const m=[c*o.sx,s*o.sx,-s*o.sy,c*o.sy,b.x+o.x,b.y+o.y], p=W[b.parent];
      W[b.name]=p?{m:mul(p.m,m)}:{m};
      W[b.name].own=o.alpha;}
  }
  imageMatrix(name){const i=this.map[name].img,r=i.ang*R,c=Math.cos(r)*i.s,s=Math.sin(r)*i.s;return mul(this.world[name].m,mul([c,s,-s,c,0,0],[1,0,0,1,-i.px,-i.py]))}
  drawPart(ctx,name,opt={}){ // 부위 한 개를 (0,0) 기준으로 그린다. 투사체 등에 사용
    const i=this.map[name].img,k=this.skins[name];ctx.save();if(opt.ang!=null){ctx.rotate(i.ang*R)}ctx.scale(i.s,i.s);
    if(k)ctx.drawImage(k,-i.px,-i.py);else ctx.drawImage(this.image,i.x,i.y,i.w,i.h,-i.px,-i.py,i.w,i.h);ctx.restore()}
  draw(ctx,x=0,y=0,o={}){
    const s=o.scale||1;ctx.save();ctx.translate(x,y);ctx.scale(o.flip?-s:s,s);const ga=ctx.globalAlpha;
    for(const b of this.order){if(this.hidden[b.name])continue;const al=Math.max(0,Math.min(1,this.world[b.name].own));if(al<.004)continue;
      ctx.save();ctx.transform(...this.imageMatrix(b.name));ctx.globalAlpha=ga*al;const i=b.img,k=this.skins[b.name];
      if(k)ctx.drawImage(k,0,0);else ctx.drawImage(this.image,i.x,i.y,i.w,i.h,0,0,i.w,i.h);ctx.restore()}
    ctx.restore();
  }
  setSkin(name,image){if(image)this.skins[name]=image;else delete this.skins[name]}   // 무기·옷 교체(원래 부위와 같은 크기의 그림)
  point(name,x=0,y=0){return apply(this.world[name].m,x,y)}                          // 뼈 위치(캐릭터 기준 좌표)
}
g.SkeletonMotion={Skeleton,create:(d,i)=>new Skeleton(d,i),sample,mul,apply,inv,PROPS,DEF,
  load:async(jsonUrl,imageUrl)=>{const d=await(await fetch(jsonUrl)).json();const i=new Image();await new Promise((ok,no)=>{i.onload=ok;i.onerror=no;i.src=imageUrl||new URL(d.atlas,new URL(jsonUrl,location.href)).href});return new Skeleton(d,i)}};
})(typeof window!=='undefined'?window:globalThis);
