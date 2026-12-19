/* R2 illustrated obstacle painter. Used only in the sandboxed original-engine loader. */
;(()=>{const opts=globalThis.R2_PREVIEW_OPTIONS||{};if(!opts.isolated)return;
 const keys=['meringue1','meringue_multi','licorice','chocolate','machine','jelly1','jelly2','lock','timer'];const images=Object.fromEntries(keys.map(k=>{const im=new Image();im.src=opts.images['obstacles/'+k];return [k,im]}));
 const ready=k=>!!images[k]?.complete&&images[k].naturalWidth>0;
 function tile(k,x,y,s,alpha=1){if(!ready(k))return false;ctx.save();ctx.globalAlpha*=alpha;ctx.drawImage(images[k],x+1,y+1,s-2,s-2);ctx.restore();return true}
 const old=drawFrosting;drawFrosting=function(x,y,s,level){if(!tile(level>1?'meringue_multi':'meringue1',x,y,s))return old(x,y,s,level)};
 globalThis.R2ObstaclePaint={obstacle(k,x,y,s){return ['licorice','chocolate','machine'].includes(k)&&tile(k,x,y,s)},jelly(x,y,s,double){return tile(double?'jelly2':'jelly1',x,y,s,double?.85:.64)},jellyMarkers(grid,s){
   ctx.save();ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='900 '+Math.max(9,Math.round(s*.20))+'px system-ui';
   for(let r=0;r<grid.length;r++)for(let c=0;c<grid[r].length;c++){
     const n=grid[r][c];if(!n)continue;const x=c*s,y=r*s,d=Math.max(11,Math.round(s*.26)),m=Math.max(2,s*.035);
     // Cool cyan edge accents: these identify jelly tiles, not special candies or selection.
     ctx.strokeStyle=n>=2?'#a3f4ff':'#63c9e7';ctx.lineWidth=Math.max(1,s*.026);ctx.beginPath();
     const l=s*.19;ctx.moveTo(x+m,y+m+l);ctx.lineTo(x+m,y+m);ctx.lineTo(x+m+l,y+m);
     ctx.moveTo(x+s-m-l,y+s-m);ctx.lineTo(x+s-m,y+s-m);ctx.lineTo(x+s-m,y+s-m-l);ctx.stroke();
     ctx.fillStyle=n>=2?'#164e78':'#23546a';roundRect(ctx,x+m,y+m,d,d,Math.max(2,d*.22));ctx.fill();ctx.strokeStyle=n>=2?'#c8faff':'#79e4ff';ctx.lineWidth=1;ctx.stroke();ctx.fillStyle='#fff';ctx.fillText(String(n),x+m+d/2,y+m+d/2+.3);
   }ctx.restore();
 },lock(x,y,s){if(!ready('lock'))return false;ctx.save();ctx.globalAlpha*=.95;const d=s*.48;ctx.drawImage(images.lock,x+s-d-1,y+s-d-1,d,d);ctx.restore();return true},timer(x,y,s,n){if(!ready('timer'))return false;ctx.save();const d=s*.58,px=x+s-d,py=y+s-d;ctx.drawImage(images.timer,px,py,d,d);ctx.font='900 '+Math.max(10,Math.floor(d*.57))+'px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.strokeStyle=n<=3?'#a41336':'#472747';ctx.lineWidth=3;ctx.strokeText(String(n),px+d*.51,py+d*.6);ctx.fillStyle='#fff';ctx.fillText(String(n),px+d*.51,py+d*.6);ctx.restore();return true},ready:()=>keys.filter(ready).length};
})();
