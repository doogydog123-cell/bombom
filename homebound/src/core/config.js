'use strict';
window.HB = {VERSION:'0.0.68-beta1', STEP:1/60, WIDTH:960, HEIGHT:540, TILE:48, MAX_PLAYERS:2, PHASER:'3.90.0'};
HB.clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
HB.rng=function(seed){let n=seed>>>0;const next=()=>{n=(n+0x6D2B79F5)|0;let t=Math.imul(n^(n>>>15),1|n);t^=t+Math.imul(t^(t>>>7),61|t);return ((t^(t>>>14))>>>0)/4294967296;};next.state=()=>n>>>0;next.restore=v=>{n=v>>>0;};return next;};
HB.DIRECTIONS=['E','SE','S','SW','W','NW','N','NE'];
HB.direction=a=>((Math.round(a/(Math.PI/4))%8)+8)%8;
HB.stick=(x=0,y=0,dead=.19)=>{x=Number.isFinite(x)?x:0;y=Number.isFinite(y)?y:0;const n=Math.hypot(x,y);if(n<=dead)return [0,0];const magnitude=(Math.min(n,1)-dead)/(1-dead);return [x/n*magnitude,y/n*magnitude];};
