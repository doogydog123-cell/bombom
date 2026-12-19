/* R2 illustrated obstacle painter. Used only in the sandboxed original-engine loader. */
;(()=>{const opts=globalThis.R2_PREVIEW_OPTIONS||{};if(!opts.isolated)return;
 const keys=['meringue1','meringue_multi','licorice','chocolate','machine','jelly1','jelly2','lock','timer'];const images=Object.fromEntries(keys.map(k=>{const im=new Image();im.src=opts.images['obstacles/'+k];return [k,im]}));
 const gkeys=['cargo','exit','portal_in','portal_out','belt','cage','key','chest','charge'];for(const k of gkeys){const im=new Image();im.src=opts.images['gimmicks/'+k];images[k]=im;}
 const ready=k=>!!images[k]?.complete&&images[k].naturalWidth>0;
 function tile(k,x,y,s,alpha=1){if(!ready(k))return false;ctx.save();ctx.globalAlpha*=alpha;ctx.drawImage(images[k],x+1,y+1,s-2,s-2);ctx.restore();return true}
 const old=drawFrosting;
 const palette={meringue:['#534554','#bba69d'],licorice:['#241d37','#87729c'],chocolate:['#4b302b','#b78162'],machine:['#3c424c','#a6bbc5'],chest:['#503417','#f1c15e'],charger:['#3c2356','#bfa1ef']};
 function obstacle(k,x,y,s,level=1){const key=k==='chest'?'chest':k==='charger'?'charge':k==='meringue'?(level>1?'meringue_multi':'meringue1'):k;if(!ready(key)||!palette[k])return false;
   ctx.save();const [base,edge]=palette[k],m=Math.max(1,s*.035);ctx.fillStyle=base;roundRect(ctx,x+m,y+m,s-2*m,s-2*m,s*.07);ctx.fill();ctx.strokeStyle=k==='charger'&&level?.n>=level?.max?'#ffe383':edge;ctx.lineWidth=Math.max(1.5,s*(k==='charger'&&level?.n>=level?.max? .055:.035));ctx.stroke();
   ctx.drawImage(images[key],x+s*.075,y+s*.045,s*.85,s*.85);
   // A fixed, full-cell backing and bottom label distinguish obstacles from movable candy.
   const label={meringue:'머랭',licorice:'감초',chocolate:'초코',machine:'기계',chest:'보물',charger:'충전'}[k];ctx.fillStyle='#211a29e8';roundRect(ctx,x+s*.09,y+s*.72,s*.82,s*.23,s*.04);ctx.fill();ctx.fillStyle='#fff2d9';ctx.font='800 '+Math.max(8,Math.floor(s*.17))+'px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(label+(k==='charger'?(level?.n>=level?.max?' 완료':' '+(level?.n||0)+'/'+(level?.max||4)):((k==='meringue'&&level>1)||k==='chest'?' '+level:'')),x+s*.5,y+s*.835);ctx.restore();return true;}
 drawFrosting=function(x,y,s,level){if(!obstacle('meringue',x,y,s,level))return old(x,y,s,level)};
 globalThis.R2ObstaclePaint={obstacle,jelly(x,y,s,double){return tile(double?'jelly2':'jelly1',x,y,s,double?.50:.35)},jellyMarkers(grid,s,board,frosting){
   ctx.save();ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='900 '+Math.max(9,Math.round(s*.20))+'px system-ui';
   for(let r=0;r<grid.length;r++)for(let c=0;c<grid[r].length;c++){
     const n=grid[r][c];if(!n)continue;const x=c*s,y=r*s,d=Math.max(11,Math.round(s*.26)),m=Math.max(2,s*.035);
     // Glass lies IN FRONT of the candy, with translucent art and strong perimeter; never obscure obstacle labels.
     if(!frosting?.[r]?.[c]){ctx.save();const key=n>=2?'jelly2':'jelly1';tile(key,x,y,s,n>=2?.40:.24);ctx.fillStyle=n>=2?'rgba(127,225,255,.19)':'rgba(145,232,255,.10)';roundRect(ctx,x+m,y+m,s-2*m,s-2*m,s*.09);ctx.fill();ctx.strokeStyle=n>=2?'#baf5ff':'#76d9f4';ctx.lineWidth=Math.max(1.5,s*(n>=2?.048:.033));ctx.stroke();if(n>=2){ctx.strokeStyle='#5ab6e6';ctx.lineWidth=Math.max(1,s*.02);roundRect(ctx,x+m+s*.06,y+m+s*.06,s-2*m-s*.12,s-2*m-s*.12,s*.055);ctx.stroke();}ctx.restore();}
     ctx.fillStyle=n>=2?'#164e78':'#23546a';roundRect(ctx,x+m,y+m,d,d,Math.max(2,d*.22));ctx.fill();ctx.strokeStyle=n>=2?'#c8faff':'#79e4ff';ctx.lineWidth=1;ctx.stroke();ctx.fillStyle='#fff';ctx.fillText(String(n),x+m+d/2,y+m+d/2+.3);
   }ctx.restore();
 },keyLock(x,y,s){if(!ready('key'))return false;ctx.save();ctx.drawImage(images.key,x,y,s,s);ctx.restore();return true;},lock(x,y,s){if(!ready('cage'))return false;ctx.save();ctx.drawImage(images.cage,x,y,s,s);ctx.restore();return true;},transport(k,x,y,s,tag){if(!ready(k))return false;ctx.save();const d=s*(k==='belt'?.29:.43);const pos=k==='portal_out'?y+s*.035:y+s-d-s*.035;ctx.drawImage(images[k],x+s*.035,pos,d,d);if(tag){const fs=Math.max(8,Math.floor(s*.16));ctx.font='900 '+fs+'px system-ui';ctx.textAlign='right';ctx.textBaseline='bottom';ctx.strokeStyle='#24172f';ctx.lineWidth=3;ctx.strokeText(tag,x+s*.96,y+s*.96);ctx.fillStyle='#fff';ctx.fillText(tag,x+s*.96,y+s*.96);}ctx.restore();return true;},timer(x,y,s,n){if(!ready('timer'))return false;ctx.save();const d=s*.58,px=x+s-d,py=y+s-d;ctx.drawImage(images.timer,px,py,d,d);ctx.font='900 '+Math.max(10,Math.floor(d*.57))+'px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.strokeStyle=n<=3?'#a41336':'#472747';ctx.lineWidth=3;ctx.strokeText(String(n),px+d*.51,py+d*.6);ctx.fillStyle='#fff';ctx.fillText(String(n),px+d*.51,py+d*.6);ctx.restore();return true},ready:()=>[...keys,...gkeys].filter(ready).length};
})();
