'use strict';
/* 임시 도형으로 만든 기체·캐릭터·적.
   각 RIG 함수는 자세 값(p)을 받아 원점(0,0)에 그린다. 기체는 오른쪽, 적은 왼쪽을 본다.
   나중에 진짜 그림이 오면 이 파일의 부품만 이미지로 바꾸면 된다. */
let g=null;// 지금 그리고 있는 캔버스
const R={fl:0,flc:[255,255,255],pass:1,rim:0,rimc:'#fff4d6',lw:3,k:1};
const INK='#121827',TAU=Math.PI*2,DEG=Math.PI/180;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t,rand=(a,b)=>a+Math.random()*(b-a),seg=(t,a,b)=>clamp((t-a)/(b-a),0,1);
const outCubic=t=>1-(1-clamp(t,0,1))**3,outBack=t=>{t=clamp(t,0,1);return 1+2.4*(t-1)**3+1.4*(t-1)**2};
const hex=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)),mixC=new Map();
function col(c){if(R.fl<=0)return c;const q=Math.round(R.fl*12),k=c+q+R.flc;let v=mixC.get(k);if(!v){const a=hex(c);v='rgb('+a.map((x,i)=>Math.round(lerp(x,R.flc[i],q/12)))+')';mixC.set(k,v)}return v}
const pcache=new Map(),D=s=>{let p=pcache.get(s);if(!p)pcache.set(s,p=new Path2D(s));return p};
const at=(x,y,r,sx,sy,f)=>{g.save();g.translate(x,y);if(r)g.rotate(r);if(sx!==1||sy!==1)g.scale(sx,sy);f();g.restore()};
/* 외곽선 + 단색 + 그림자 한 겹 */
function part(p,fill,sh,shc,hi,hic){
 if(typeof p==='string')p=D(p);g.lineJoin=g.lineCap='round';
 if(R.pass===0){g.strokeStyle=R.rimc;g.lineWidth=R.lw*2+R.rim*2/R.k;g.stroke(p);return}
 g.strokeStyle=col(INK);g.lineWidth=R.lw*2;g.stroke(p);g.fillStyle=col(fill);g.fill(p);
 if(sh||hi){g.save();g.clip(p);if(sh){g.fillStyle=col(shc);g.fill(typeof sh==='string'?D(sh):sh)}if(hi){g.fillStyle=col(hic||'#ffffff');g.fill(typeof hi==='string'?D(hi):hi)}g.restore()}
}
function mark(p,fill){if(R.pass===0)return;g.fillStyle=col(fill);g.fill(typeof p==='string'?D(p):p)}
function line(p,c,w){if(R.pass===0)return;g.lineCap=g.lineJoin='round';g.strokeStyle=col(c);g.lineWidth=w;g.stroke(typeof p==='string'?D(p):p)}
const circ=(x,y,r,ry)=>{const p=new Path2D();p.ellipse(x,y,r,ry??r,0,0,TAU);return p};
const poly=a=>{const p=new Path2D();a.forEach(([x,y],i)=>i?p.lineTo(x,y):p.moveTo(x,y));p.closePath();return p};
/* 관절 두 개짜리 팔다리. 각도 0은 아래, +는 앞쪽 */
function limb(x,y,a1,l1,a2,l2,w,fill,shade){
 const x1=x+Math.sin(a1)*l1,y1=y+Math.cos(a1)*l1,x2=x1+Math.sin(a2)*l2,y2=y1+Math.cos(a2)*l2,p=new Path2D();p.moveTo(x,y);p.lineTo(x1,y1);p.lineTo(x2,y2);
 g.lineCap=g.lineJoin='round';
 if(R.pass===0){g.strokeStyle=R.rimc;g.lineWidth=w+R.lw*2+R.rim*2/R.k;g.stroke(p)}
 else{g.strokeStyle=col(INK);g.lineWidth=w+R.lw*2;g.stroke(p);g.strokeStyle=col(fill);g.lineWidth=w;g.stroke(p);if(shade){g.save();g.translate(-w*.2,w*.2);g.strokeStyle=col(shade);g.lineWidth=w*.42;g.stroke(p);g.restore()}}
 return [x2,y2,a2]}
/* 바람에 날리는 띠(머리카락, 목도리, 촉수). a는 뻗는 방향 */
function ribbon(x,y,a,n,len,w0,w1,fill,shade,bendFn){
 const L=[],Rr=[];let cx=x,cy=y,aa=a;
 for(let i=0;i<=n;i++){const w=lerp(w0,w1,i/n)/2,b=a+bendFn(i/n,i);aa=b;const nx=-Math.sin(aa),ny=Math.cos(aa);L.push([cx+nx*w,cy+ny*w]);Rr.push([cx-nx*w,cy-ny*w]);cx+=Math.cos(aa)*len;cy+=Math.sin(aa)*len}
 const p=new Path2D(),all=L.concat(Rr.reverse());p.moveTo((all[0][0]+all[1][0])/2,(all[0][1]+all[1][1])/2);
 for(let i=1;i<=all.length;i++){const q=all[i%all.length],r=all[(i+1)%all.length];p.quadraticCurveTo(q[0],q[1],(q[0]+r[0])/2,(q[1]+r[1])/2)}
 let s=null;if(shade){s=new Path2D();L.forEach(([a,b],i)=>i?s.lineTo(a,b):s.moveTo(a,b));for(let i=L.length-1;i>=0;i--){const o=Rr[Rr.length-1-i];s.lineTo(lerp(L[i][0],o[0],.36),lerp(L[i][1],o[1],.36))}}
 part(p,fill,s,shade)}
function flame(x,y,a,len,w,c1='#2f8dff',c2='#8fe6ff'){
 if(R.pass===0||len<2)return;
 if(fxArt()){const [r,,b]=hex(c1);at(x,y,a+Math.PI,1,1,()=>bit((r>b?'eh':'en')+(Math.floor(time*22+Math.abs(y))%6),len/290,Math.min(w/84,len/130),g));return}at(x,y,a,1,1,()=>{for(const [k,c] of [[1,c1],[.72,c2],[.42,'#ffffff']]){const l=len*k,h=w*lerp(.55,1,k)/2;g.fillStyle=c;g.beginPath();g.moveTo(0,-h*.8);g.bezierCurveTo(l*.25,-h*1.5,l*.6,-h*.7,l,0);g.bezierCurveTo(l*.6,h*.7,l*.25,h*1.5,0,h*.8);g.fill()}})}
function glow(x,y,r,c,al=1){if(R.pass===0||r<=0)return;const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,'#ffffff');q.addColorStop(.3,c);q.addColorStop(1,c+'00');g.save();g.globalCompositeOperation='lighter';g.globalAlpha*=al;g.fillStyle=q;g.fillRect(x-r,y-r,r*2,r*2);g.restore()}
const cracks=(d,list)=>{if(d<.55&&R.pass)for(const s of list.slice(0,d<.28?9:1))line(s,INK,R.lw*1.1)};

const RIG={
/* ---------- 비행기 (옆모습) ---------- */
plane(p){
 const th=.42+p.my*.75+p.roll,s=Math.sin(th),c=Math.cos(th),fl=p.t*31,f=(62+34*Math.max(0,p.mx)-34*Math.max(0,-p.mx))*p.flame*(1+.14*Math.sin(fl)+.08*Math.sin(fl*2.3));
 const wing=(k,fill,sh)=>{const y=k*s*66,q=poly([[34,4],[-8,y+4],[-46,y+4],[-50,4]]);part(q,fill,poly([[6,4],[-28,y+4],[-60,y+4],[-60,4]]),sh);if(Math.abs(y)>12){const t=poly([[4,y*.72+4],[-8,y+4],[-46,y+4],[-47,y*.72+4]]);mark(t,k>0?'#e8413c':'#b32c33')}};
 flame(-112,2,Math.PI+p.ly*.22,f,24);
 wing(-1,'#a9b7cd','#8796b1');
 part('M-92,-14 L-112,-60 L-84,-60 L-40,-18Z','#e8413c','M-100,-70 L-120,-60 L-90,0 L-72,-14 L-94,-60Z','#b32c33');
 part('M-94,-11 L-114,-14 L-114,17 L-94,13Z','#67738c','M-120,4 L-90,4 L-90,30 L-120,30Z','#465069');
 at(p.fire*-9,0,0,1,1,()=>part('M44,16 L112,16 L112,23 L44,25Z','#67738c','M40,20 L120,20 L120,30 L40,30Z','#465069'));
 part('M124,5 C98,-10 60,-21 20,-23 L-70,-20 C-90,-18 -99,-10 -99,1 C-99,13 -84,19 -64,21 L30,21 C72,21 106,15 124,5Z','#f3f6fa','M140,6 C60,10 -20,8 -110,2 L-110,40 L140,40Z','#b9c6da');
 mark('M124,5 C112,-2 98,-8 84,-12 L78,17.5 C98,15 114,11 124,5Z','#e8413c');
 line('M-30,-20 L-34,19 M40,-19 L42,-2','#8796b1',2);
 mark('M-88,-3 L-46,-3 L-52,5 L-88,5Z','#e8413c');
 part('M66,-14 C50,-40 12,-46 -16,-22 C10,-18 40,-15 66,-14Z','#37aee6','M80,-10 C40,-22 10,-26 -30,-24 L-30,0 L80,0Z','#1f7fbd','M44,-26 C34,-36 18,-39 6,-35 C20,-33 32,-29 40,-22Z','#d5f5ff');
 wing(1,'#dfe7f1','#a9b7cd');
 if(R.pass&&p.hp<.5)glow(-40,-6,16+4*Math.sin(p.t*40),'#ff8a2a',.8)},
/* ---------- 비행기 (위에서 본 모습, 종스크롤용) ---------- */
planeTop(p){
 const k=Math.cos(clamp(p.my*.75,-1,1)+p.roll),fl=p.t*31,f=(62+34*Math.max(0,p.mx)-34*Math.max(0,-p.mx))*p.flame*(1+.14*Math.sin(fl)),kk=Math.abs(k)<.08?.08:k;
 for(const s of [-1,1])flame(-104,s*11*kk,Math.PI+p.ly*.2,f*.9,17);
 at(0,0,0,1,kk,()=>{
  for(const s of [-1,1])at(0,0,0,1,s,()=>{
   part('M40,14 L-30,92 L-62,96 L-56,14Z',s*p.my<-.1?'#f3f6fa':'#dfe7f1','M-20,10 L-50,100 L-80,100 L-70,10Z','#b9c6da');mark('M-9,69 L-30,92 L-62,96 L-60,74Z','#e8413c');
   part('M-70,10 L-104,44 L-114,42 L-102,10Z','#e8413c','M-90,8 L-116,44 L-130,40 L-110,8Z','#b32c33');
   at(p.fire*-9,0,0,1,1,()=>part('M4,40 L44,40 L44,47 L0,47Z','#67738c'))});
  part('M-96,-19 L-110,-17 L-110,17 L-96,19Z','#67738c')});
 at(0,0,0,1,lerp(.8,1,Math.abs(kk)),()=>{
  part('M124,0 C100,-14 60,-20 16,-21 L-74,-19 C-94,-17 -100,-8 -100,0 C-100,8 -94,17 -74,19 L16,21 C60,20 100,14 124,0Z','#f3f6fa','M140,4 C60,8 -20,8 -110,5 L-110,40 L140,40Z','#b9c6da');
  mark('M124,0 C112,-6 100,-11 88,-14 L88,14 C100,11 112,6 124,0Z','#e8413c');
  part('M70,0 C56,-13 20,-15 -10,0 C20,15 56,13 70,0Z','#37aee6','M80,3 L-20,3 L-20,20 L80,20Z','#1f7fbd','M52,-6 C40,-10 24,-9 14,-5 C28,-5 40,-4 50,-2Z','#d5f5ff')})},
/* ---------- 캐릭터 ---------- */
pilot(p){
 const top=p.top,W=p.t,life=p.life,le=top?p.my*.3+Math.sin(W*1.7)*.03*life:.42+p.mx*.36+p.my*.16+Math.sin(W*1.7)*.035*life,trail=(top?Math.PI/2:Math.PI)-le;
 const lx=p.lx,ly=p.ly,wav=(sp,am,ph)=>(u,i)=>Math.sin(W*sp-i*.75+ph)*am*u*life+(top?-ly*.75:ly*.75)*u*1.1+(top?0:-(lx)*.12*u);
 const aim=Math.PI/2+le+(top?Math.PI/2:0)+p.fire*.16,hurt=p.hurt,pow=p.power;
 at(0,0,le,1,1,()=>{
  // 등 뒤 날개 추진기
  const flap=Math.sin(W*3.1)*.07*life-p.my*.12;
  for(const k of [0,1])at(-15,-34,(k?-.12:.3)+flap*(k?1:-.7)-(top?.5:0),1,1,()=>{
   flame(-46,14,Math.PI-le*.4+(top?-1:0)+ly*.2,(44+26*Math.max(0,p.mx)-20*Math.max(0,-p.mx))*p.flame*(1+.16*Math.sin(W*34+k)),16);
   part('M4,-7 L-34,-30 L-78,-34 L-60,-14 L-48,6 L-48,22 L-28,20 L4,9Z',k?'#f3f6fa':'#b9c6da','M4,4 L-40,-8 L-66,-18 L-60,30 L10,30Z',k?'#b9c6da':'#8e9db8');mark('M-46,-29 L-78,-34 L-65,-20 L-44,-18Z',k?'#2f6fe0':'#2656ad')});
  ribbon(-4,-49,trail-.1,7,15,13,17,'#e8413c','#b32c33',wav(9,.62,0));
  ribbon(-4,-47,trail+.22,6,14,12,15,'#c9333a','#96262f',wav(8,.6,1.4));
  // 뒤쪽 팔다리
  const kick=hurt*.9,sw=Math.sin(W*2.4)*.08*life;
  limb(4,-39,.2-hurt*1.3-pow*1.7+sw,22,.9-hurt*1.6-pow*1.7,20,13,'#24519f','#1d428a');
  const lb=limb(5,1,-.12-p.mx*.3+kick*1.1+ly*.12-sw,28,-.62-p.mx*.35-kick*.6+ly*.25,26,16,'#24519f','#1d428a');at(lb[0],lb[1],-lb[2],1,1,()=>part('M-9,-6 L9,-6 L10,8 L20,13 C21,19 18,21 13,21 L-9,21Z','#c7d1e0'));
  // 몸통
  part('M-14,4 C-19,-18 -17,-42 -9,-50 L11,-50 C19,-40 18,-16 15,4 C6,9 -6,9 -14,4Z','#2f6fe0','M-30,-60 L-4,-60 C-10,-34 -6,-10 -2,14 L-30,14Z','#24519f');
  mark('M4,-50 L11,-50 C19,-40 18,-16 15,4 L8,6.5 C10,-18 10,-36 4,-50Z','#f3f6fa');line('M-15,-3 C-4,2 6,2 15.5,-3','#ffc83d',5.5);
  const lf=limb(-4,2,-.4-p.mx*.28+kick*.7+ly*.16+sw,28,-1.02-p.mx*.3+kick*.3+ly*.3,26,17,'#2f6fe0','#24519f');at(lf[0],lf[1],-lf[2],1,1,()=>part('M-10,-7 L9,-7 L10,8 L21,13 C22,19 19,22 14,22 L-10,22Z','#f3f6fa','M-14,-10 L-3,-10 L-2,14 L30,18 L30,30 L-14,30Z','#b9c6da'));
  // 머리
  at(5+hurt*-4,-54,-le*.8+(top?p.my*.1:-p.my*.1)-hurt*.3+pow*-.08,1,1,()=>{g.translate(0,-33);
   ribbon(-26,-10,trail+le*.8+.12,8,13,27,5,'#ff9a3d','#d96a22',wav(7,.55,.6));
   part(circ(-4,-3,37,37),'#d96a22');
   part('M-20,-10 C-24,18 -7,33 9,33 C27,32 36,14 34,-8 C32,-28 -18,-32 -20,-10Z','#ffe3cd','M-30,-40 L40,-40 L40,-9 C20,-14 0,-10 -8,6 L-18,24 L-30,24Z','#f6bfa0');
   const blink=hurt<=.05&&pow<=0&&(W*.31%1)<.035;
   if(hurt>.05){line('M8,0 L17,6 L8,12 M34,0 L26,6 L34,12',INK,3.4);mark(circ(20,21,5,6),'#8e2f3c')}
   else{for(const [x,w] of [[11,6.2],[28,5]]){if(blink)line(`M${x-6},8 Q${x},12 ${x+6},8`,INK,3.2);else{mark(circ(x,6,w,10),INK);mark(circ(x+.6,8.5,w*.74,7),'#1fa38f');mark(circ(x+1,11,w*.5,3.6),'#8ff0d6');mark(circ(x-1.6,1.6,2.5,3.2),'#ffffff')}}
    if(pow>0||p.fire>.05)line('M3,-9 L17,-5 M36,-8 L25,-5',INK,3);else line('M4,-9 Q11,-13 17,-9 M25,-10 Q30,-12 34,-9','#a84a18',2.4);
    if(pow>0)mark('M13,20 Q21,22 28,18 Q25,29 19,28 Q14,27 13,20Z','#8e2f3c');else line('M16,22 Q20,25 25,21','#8e2f3c',2.6)}
   mark(circ(3,18,5,2.8),'#ffa995');
   part('M-37,8 C-46,-30 -16,-48 8,-44 C34,-42 45,-22 38,2 C35,-8 32,-14 27,-19 C28,-10 26,-5 22,-1 C20,-10 17,-16 11,-20 C10,-9 4,-1 -5,3 C-4,-4 -6,-9 -9,-13 C-10,2 -15,17 -22,26 C-31,24 -36,16 -37,8Z','#ff9a3d','M-60,40 L-60,-20 C-30,-6 -10,-24 6,-28 C20,-30 34,-24 50,-4 L50,40Z','#ea7c2a','M-22,-28 C-10,-38 8,-39 20,-34 C8,-33 -8,-29 -19,-20Z','#ffd08a');
   line('M-38,-12 C-22,-26 10,-34 36,-22','#39445c',7);
   for(const [x,y,r] of [[8,-33,11],[28,-30,9.5]])part(circ(x,y,r,r*.82),'#39445c'),mark(circ(x,y,r*.68,r*.52),'#6fe0ff'),mark(circ(x-2,y-2,r*.25,r*.18),'#ffffff')});
  // 앞쪽 팔과 총
  const ha=aim-hurt*1.2,h=limb(-1,-38,ha-.32,21,ha+.1,21,14,'#2f6fe0','#24519f');
  at(h[0],h[1],-ha+Math.PI/2,1,1,()=>{at(p.fire*-7,0,0,1,1,()=>{part('M-8,-5 L6,-12 L40,-11 L40,3 L10,5 L6,16 L-4,16Z','#4a566f','M-20,-3 L50,-3 L50,20 L-20,20Z','#343e55');part('M38,-9 L54,-7 L54,0 L38,1Z','#ffc83d');mark('M10,-8 L30,-8 L30,-4 L10,-4Z','#6fe0ff')});part(circ(0,3,8),'#f3f6fa')})})}
};
/* 종류별 정보: 크기 배율, 판정 반지름, 체력, 부서질 때 색 */
const KIND={
 plane:{name:'비행기',k:.46,hit:4,z:2.7},pilot:{name:'캐릭터',k:.5,hit:4,z:3},
 drone:{name:'눈알 정찰기',k:.8,r:24,hp:14,big:0,z:3.2,cols:['#6d7d86','#46545e','#c4465a']},
 dart:{name:'갑충 돌격기',k:.82,r:22,hp:18,big:0,z:3.2,cols:['#c97a3c','#8a4a28','#d9caa6']},
 gunner:{name:'포격기',k:.86,r:28,hp:70,big:.5,z:2.9,cols:['#6f8a72','#4c6453','#5b6780']},
 worm:{name:'마디 벌레',k:.86,r:20,hp:110,big:.5,z:2,cols:['#d9caa6','#a8916a','#c4465a']},
 turret:{name:'벽 포대',k:.92,r:27,hp:80,big:.5,z:2.9,cols:['#8b6a72','#5e434d','#5b6780']},
 armor:{name:'장갑함',k:.8,r:54,hp:420,big:1,z:2.1,cols:['#8794a0','#5f6c79','#c4465a','#ffc83d']},
 boss:{name:'보스',k:.95,r:88,hp:2800,big:2,z:1.4,cols:['#8a9490','#56635f','#d9caa6','#c4465a']}
};
const PLAYERS=['plane','pilot'],ENEMIES=['drone','dart','gunner','worm','turret','armor','boss'];
const POSE=()=>({t:0,mx:0,my:0,lx:0,ly:0,roll:0,fire:0,charge:0,hurt:0,power:0,hp:1,aimx:-1,aimy:0,wph:0,wamp:26,flame:1,life:1,top:false});
/* 한 개를 그린다. rim>0이면 밝은 외곽선을 먼저 깐다. */
function drawRig(c,id,p,k,{rim=0,fl=0,flc=[255,255,255],out=1.5}={}){
 const old=g;g=c;const kk=KIND[id].k*k,fn=RIG[id==='plane'&&p.top?'planeTop':id];R.k=kk;R.lw=out/KIND[id].k;R.fl=fl;R.flc=flc;R.rim=rim*k;c.save();c.scale(kk,kk);
 if(id==='pilot'){if(p.top)c.rotate(Math.PI/2);c.translate(4,34)}
 if(rim>0){R.pass=0;fn(p);R.pass=1}fn(p);c.restore();R.fl=0;g=old}
