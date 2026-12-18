/* R2 illustrated obstacle painter. Used only in the sandboxed original-engine loader. */
;(()=>{const opts=globalThis.R2_PREVIEW_OPTIONS||{};if(!opts.isolated)return;
 const keys=['meringue1','meringue_multi','licorice','chocolate','machine','jelly1','jelly2'];const images=Object.fromEntries(keys.map(k=>{const im=new Image();im.src=opts.images['obstacles/'+k];return [k,im]}));
 const ready=k=>!!images[k]?.complete&&images[k].naturalWidth>0;
 function tile(k,x,y,s,alpha=1){if(!ready(k))return false;ctx.save();ctx.globalAlpha*=alpha;ctx.drawImage(images[k],x+1,y+1,s-2,s-2);ctx.restore();return true}
 const old=drawFrosting;drawFrosting=function(x,y,s,level){if(!tile(level>1?'meringue_multi':'meringue1',x,y,s))return old(x,y,s,level)};
 globalThis.R2ObstaclePaint={obstacle(k,x,y,s){return ['licorice','chocolate','machine'].includes(k)&&tile(k,x,y,s)},jelly(x,y,s,double){return tile(double?'jelly2':'jelly1',x,y,s,double?.85:.64)},ready:()=>keys.filter(ready).length};
})();
