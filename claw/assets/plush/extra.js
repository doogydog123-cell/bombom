"use strict";
ClawPack.extra=(nc,q8,h7)=>{
const teddyKey="teddy_glb";
nc[teddyKey]={...nc.bear,name:"테디 허그",mass:.18,torso:[.037,.038,.039],head:[.046,.042,.043],headY:.074,arm:[[.032,.028,0],[.063,.029,0],[.087,.028,0]],armR:[.0135,.014],leg:[[.018,-.026,0],[.022,-.049,0],[.023,-.063,.006]],legR:[.017,.019],ears:[[[.040,.091,0],[.043,.101,0]]],earR:.017};
q8.push(teddyKey);
const sharkKey='shark_glb';nc[sharkKey]={...nc.bear,name:'미니 상어',mass:.14,pad:150,limb:.009};q8.push(sharkKey);
const nativeAnatomy=h7;h7=function(o,t=1){if(o!==nc[sharkKey])return nativeAnatomy(o,t);const r=[];
const S=(n,c,rad,m,parent,j='pad')=>(r.push({n,c,r:rad,m,...(parent===undefined?{}:{parent,j,at:c})}),r.length-1);
const C=(n,a,b,rad,m,parent,j='limb')=>(r.push({n,a,b,c:a.map((x,i)=>(x+b[i])/2),r:rad,m,parent,j,at:a}),r.length-1);
const root=S('torso',[0,0,0],.035,20),head=S('head',[0,0,.035],.033,16,root);S('pad',[0,0,.060],.015,5,head);S('pad',[0,.018,.018],.026,8,root);S('pad',[0,-.015,.008],.029,8,root);
for(const x of [-1,1]){S('pad',[x*.021,0,.006],.023,6,root);S('pad',[x*.016,0,-.032],.021,4,root)}
const rear=S('torso',[0,-.007,-.040],.028,10,root),ped=C('leg',[0,-.012,-.052],[0,-.016,-.079],.014,6,rear),tail=C('leg',[0,-.016,-.079],[0,-.005,-.104],.010,4,ped);C('ear',[0,-.005,-.104],[0,.036,-.118],.008,3,tail,'ear');C('ear',[0,-.016,-.102],[0,-.042,-.119],.008,3,tail,'ear');const fin=C('arm',[0,.033,-.024],[0,.058,-.026],.015,4,root);C('ear',[0,.058,-.026],[0,.079,-.035],.010,2,fin,'ear');for(const x of [-1,1]){C('arm',[x*.023,-.019,.026],[x*.029,-.045,.025],.011,3,root);C('arm',[x*.018,-.020,-.030],[x*.022,-.046,-.042],.010,2,rear)}
const sum=r.reduce((a,b)=>a+b.m,0);for(const p of r){p.m*=o.mass*t**2.6/sum;p.r*=t;for(const k of ['a','b','c','at'])if(p[k])p[k]=p[k].map(x=>x*t)}return r;};

return {h7,teddyKey,sharkKey}};
