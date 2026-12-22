'use strict';
/* ---------- 게임 화면 UI ---------- */
const BARC=['#ff4a4a','#ff9a3a','#ffd23d','#4fd6a8','#4fa8ff'];
function slant(x,y,w,h,k=h*.5){if(w<=0)return;ctx.beginPath();ctx.moveTo(x+k,y);ctx.lineTo(x+w+k,y);ctx.lineTo(x+w,y+h);ctx.lineTo(x,y+h);ctx.closePath();ctx.fill()}
function txt(s,x,y,sz,c='#ffffff',al='left',w=800){ctx.font=`${w} ${sz}px system-ui,"Malgun Gothic",sans-serif`;ctx.textAlign=al;ctx.lineJoin='round';ctx.lineWidth=sz*.24;ctx.strokeStyle=INK;ctx.strokeText(s,x,y);ctx.fillStyle=c;ctx.fillText(s,x,y)}
function bombIcon(x,y,r,on,z=1){
 ctx.save();ctx.translate(x,y);ctx.scale(z,z);if(artOn('item')){icon('bomb',r/17,on?null:'#2b393e');ctx.restore();return}ctx.fillStyle=INK;disc(0,0,r+2.2);ctx.fillStyle=on?'#e8413c':'#2b393e';disc(0,0,r);
 if(on){ctx.save();ctx.rotate(-Math.PI/2);ctx.fillStyle='#ffc83d';spike(r*.74,r*.34,5);ctx.restore();ctx.fillStyle='rgba(255,255,255,.75)';disc(-r*.42,-r*.42,r*.2)}ctx.restore()}
function drawItems(){for(const i of items){
 ctx.save();ctx.translate(i.x,i.y);if(G.vert)ctx.rotate(Math.PI/2);const s=1+.08*Math.sin(i.t*8);ctx.scale(s,s);
 if(artOn('item')){ctx.globalCompositeOperation='lighter';ctx.fillStyle=ITEM[i.k];for(const [r,al] of [[31,.13],[24,.2]]){ctx.globalAlpha=al*(1+.3*Math.sin(i.t*6));disc(0,0,r)}ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over'}
 if(i.k==='petal'){const q=SPIC.nucleus?.petal;ctx.rotate(i.t*2);if(q){ctx.scale(.8,.8);ctx.drawImage(q.m[0].c,q.x,q.y,q.w,q.h)}else{ctx.fillStyle=ITEM.petal;disc(0,0,12)}ctx.restore();continue}
 ctx.fillStyle=INK;if((i.k==='bomb'||i.k==='hp'&&SPIC.item?.hp)&&artOn('item')){icon(i.k);ctx.restore();continue}if(i.k!=='bomb'&&i.k!=='hp'){drawGem(i.k);ctx.restore();continue}disc(0,0,18);ctx.fillStyle=ITEM[i.k];disc(0,0,15.5);ctx.fillStyle='#ffffff';disc(0,0,12);
 if(i.k==='bomb')bombIcon(0,0,9,true);else{ctx.fillStyle='#27a552';ctx.fillRect(-2.5,-7.5,5,15);ctx.fillRect(-7.5,-2.5,15,5)}ctx.restore()}}
/* 폭탄 무적 보호막: 남은 시간만큼 테두리가 줄어든다 */
function drawGuard(p){
 if(!P.invShow||!(p.binv>0||bombGuard()))return;const u=bombGuard()?1:clamp(p.binv/Math.max(.01,p.binvMax||1),0,1);if(u<.3&&Math.sin(time*34)>0)return;
 ctx.save();ctx.translate(p.x+p.kx,p.y);ctx.scale(size(p),size(p));ctx.globalAlpha=.16;ctx.fillStyle='#ffe08a';disc(0,0,50);ctx.globalAlpha=.95;ctx.lineCap='round';
 for(const [c,w] of [[INK,7],['#ffd75a',3.6]]){ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.arc(0,0,50,-Math.PI/2,-Math.PI/2+TAU*u);ctx.stroke()}ctx.restore()}

function bossBar(w,h,a){
 const b=bar;if(!b)return;
 const e=b.e,big=!!e.boss,n=b.n,m=G.vert?w-44:w*(big?.56:.36),z=P.uiScale,bh=(big?(G.vert?9:13):8)*z,sh=b.hit*P.barShake,x=(w-m)/2+rand(-sh,sh),y=(P.barPos==='top'?(G.vert?92:30)*(.4+z*.6):h-(G.vert?92:66)*(.4+z*.6))+rand(-sh,sh)*.5,al=a*(1-seg(b.out,.35,.7));
 const hp=clamp(e.hp/e.max,0,1),cur=Math.max(0,Math.ceil(hp*n-1e-6)-1),grow=outCubic(b.fill),f=v=>clamp(v*n-cur,0,1)*grow,now=f(hp);
 const art=uiArt(),up=art?bh*.42:0,ex=art?bh*.5:0,X0=x-ex;ctx.globalAlpha=al;txt(e.name||(big?'갑각 요새':'장갑함'),x+4,y-7-up,(big?15:12)*z);if(!big)txt('중간 보스',x+m,y-7-up,11*z,'#ffc83d','right');
 if(art){barArt('b',x,y,m,bh);ctx.save();barClip(x,y,m,bh)}else{ctx.fillStyle=INK;slant(x-5,y-3,m+9,bh+6);ctx.fillStyle='#26343a';slant(x,y,m,bh)}
 if(cur>0){ctx.fillStyle=BARC[(cur-1)%5];slant(X0,y,m*grow+ex,bh)}// 아래에 깔린 다음 줄
 ctx.fillStyle='#ffffff';if(f(b.lag)>now)slant(X0,y,m*f(b.lag)+ex,bh);// 늦게 줄어드는 흰 부분
 ctx.fillStyle=cur===0&&hp*n<=.3&&Math.sin(time*22)>0?'#ffd0c8':BARC[cur%5];if(now>0)slant(X0,y,m*now+ex,bh);ctx.fillStyle='rgba(255,255,255,.35)';slant(x+bh*.3,y+1.5,m*now-bh*.4,bh*.28);
 if(b.brk>0){ctx.globalAlpha=al*b.brk;ctx.fillStyle='#ffffff';slant(x-4,y-2,m+7,bh+4);ctx.globalAlpha=al}if(art)ctx.restore();
 if(n>1)for(let i=0;i<n;i++){ctx.fillStyle=INK;slant(x+m-14-i*18,y-16-up,15,10,4);ctx.fillStyle=i<=cur&&hp>0?BARC[i%5]:'#3a4a50';slant(x+m-12-i*18,y-14-up,10,6,3)}
 if(P.barNum)txt(`${Math.ceil(hp*100)}%`,x+m/2,y+bh+4+12*z,12*z,'#ffffff','center');ctx.globalAlpha=1}

function hud(w,h){
 if(!battle())return;
 if(MS.on&&MS.state!=='play'&&!(PREV>0)){msHud(w,h);return}
 pwHud(w,h);
 const a=P.uiAlpha,s=P.uiScale,p=player,v=G.vert,[px,py]=p?(v?[p.y*fieldZ,(L-p.x)*fieldZ]:[p.x*fieldZ,p.y*fieldZ]):[-999,-999];
 // 기체가 UI에 겹치면 옅어진다
 const see=(x,y,W,H)=>a*(P.uiFade&&px>x-30&&px<x+W+30&&py>y-24&&py<y+H+24?.3:1);
 const block=(x,y,al,f)=>{ctx.save();ctx.globalAlpha=al;ctx.translate(x,y);ctx.scale(s,s);f();ctx.restore();ctx.globalAlpha=1};
 if(P.showScore)block(14,8,see(0,0,170*s,62*s),()=>{
  txt('점수',0,11,11,'#8fd8cc');if(MS.on)txt(DIFF[MS.diff].name,28,11,11,DIFF[MS.diff].c);txt(Math.round(ST.shown).toLocaleString('en'),0,31,20);
  if(ST.combo>1){txt(`${ST.combo} 연속`,0,49,13*(1+.35*seg(ST.comboT,P.comboTime-.12,P.comboTime)),ST.comboT<=0?'#b9a98a':ST.combo>=20?'#ff7a4a':'#ffc83d');ctx.fillStyle=INK;ctx.fillRect(-1,54,62,5);ctx.fillStyle='#ffc83d';ctx.fillRect(0,55,60*clamp(ST.comboT/P.comboTime,0,1),3)}});
 if(P.showLife)block(14,h-12,see(0,h-60*s,150*s,60*s),()=>{
  const hpM=P.lifeMode==='hp',low=ST.hp===1;ctx.translate(rand(-3,3)*ST.hpHit,0);
  if(hpM)for(let i=0;i<hpMax();i++){const X=i*24;if(uiArt()){const on=i<ST.hp,hit=ST.hpHit>.2&&i===ST.hp;ctx.save();ctx.translate(X*.88,1);bit(on||hit?'z_hpOn':'z_hpOff',.0675,.0675,ctx,hit?'#ffffff':on&&low?(Math.sin(time*14)>0?'#ff3a3a':'#ffa090'):null);ctx.restore();continue}ctx.fillStyle=INK;slant(X-2,-15,23,15,6);ctx.fillStyle=i<ST.hp?(low?(Math.sin(time*14)>0?'#ff4a4a':'#ffb0a0'):'#58d67c'):ST.hpHit>.2&&i===ST.hp?'#ffffff':'#26343a';slant(X,-13,18,11,5)}
  const Y=hpM?-33:-11;ctx.save();ctx.translate(20,Y);G.vert=false;drawRig(ctx,G.who,{...POSE(),t:1},G.who==='plane'?.34:.32,{out:1.2});G.vert=v;ctx.restore();txt('× '+Math.max(0,ST.lives),44,Y+6,16)});
 if(P.podGuard&&P.podEnergy&&podHave()&&sprReady('podui')&&P.showLife){const W=PEW(podCells())*s,Y0=h-12-52*s-PEH*s,H=(PEH+14)*s,xy=v?q=>[q.y*fieldZ,(L-q.x)*fieldZ]:q=>[q.x*fieldZ,q.y*fieldZ],over=[...bullets,...enemies].some(q=>{const [x,y]=xy(q),r=q.r||24;return x>-r&&x<W+14+r&&y>Y0-14*s-r&&y<Y0+H+r});PE.al+=((over?.5:1)-PE.al)*.15;block(8,h-12-52*s,see(0,Y0-14*s,W+14,H)*PE.al,podGauge)}
 if(P.showBomb){const n=P.bombMax,many=n>5,W=(many?74:n*25+8)*s,fr=G.freeBomb,ok=fr||ST.bombs>0;
  block(w-14,h-12,see(w-W-14,h-44*s,W+14,44*s),()=>{ctx.translate(rand(-4,4)*ST.deny,0);
   if(many||fr){bombIcon(-50,-11,10,ok,1+ST.bombGet*.3);txt(fr?'∞':'× '+ST.bombs,-34,-5,17,ST.deny>0?'#ff5a4a':'#ffffff')}
   else for(let i=0;i<n;i++){const k=n-1-i;bombIcon(-11-i*25,-11,10,k<ST.bombs,k===ST.bombs-1?1+ST.bombGet*.45:1)}
   txt(ok?'폭탄':'폭탄 없음',1,-28,11,ok?'#8fd8cc':'#ff7a6a','right');for(let i=0;i<P.shardNeed;i++){const on=P.shardNeed-1-i<ST.shard,z=5*(on&&ST.shardGet>0?1+ST.shardGet*.7:1),X=-8-i*14,Y=-49;if(uiArt()){ctx.save();ctx.translate(X-1,Y-1);bit(on?'z_shOn':'z_shOff',z*.0115);ctx.restore();continue}for(const [q,c] of [[z+2.2,INK],[z,on?'#ffc83d':'#26343a']]){ctx.fillStyle=c;ctx.beginPath();ctx.moveTo(X,Y-q);ctx.lineTo(X+q,Y);ctx.lineTo(X,Y+q);ctx.lineTo(X-q,Y);ctx.fill()}}})}
 if(P.showCharge){const c=p?.charge||0,W=(v?130:260)*s,x=(w-W)/2,y=h-19*s;ctx.globalAlpha=see(x,y-14,W,30);
  const art=uiArt(),ex=art?4*s:0;if(art){barArt('c',x,y,W,8*s);ctx.save();barClip(x,y,W,8*s)}else{ctx.fillStyle=INK;slant(x-4,y-3,W+5,8*s+6);ctx.fillStyle='#26343a';slant(x,y,W,8*s)}const cd=p?.ccd>0?p.ccd:0,n=chStep(c);if(cd){ctx.fillStyle='#7d8d94';slant(x-ex,y,W*(1-cd/p.ccm)+ex,8*s)}ctx.fillStyle=c>=1?(Math.sin(time*30)>0?'#ffffff':'#8ffff0'):['#2a8f80','#36e0c0','#5ff0a0','#ffd23d'][n];if(c>0)slant(x-ex,y,W*c+ex,8*s);for(let i=0;i<3;i++){ctx.fillStyle=INK;ctx.fillRect(x+W*CHT[i]-2,y-1,4,8*s+2);ctx.fillStyle=n>i?'#ffffff':'#a9babd';ctx.fillRect(x+W*CHT[i]-.8,y-1,1.6,8*s+2)}if(art)ctx.restore();txt(c>=1?'최대!':cd?`쉬는 중 ${Math.ceil(cd)}`:'차지',x+W/2,y-(art?9:6),11*s,c>=1?'#8ffff0':cd?'#9fb0b4':'#d5e2e2','center');}
 {// 대쉬: 기체 수와 체력 바로 옆. 내 상태를 한곳에 모은다
  const k=s*(v?1:1.2),dx=14+(Math.max(5,hpMax())*21+(v?28:38))*s,dy=h-14*s-17*k;ctx.globalAlpha=see(dx-22*k,dy-34*k,44*k,56*k);dashHud(dx,dy,k);ctx.globalAlpha=1}
 bossBar(w,h,a);
 if(p?.pend>0){const X=clamp(px,70,w-70),Y=Math.max(60,py-66);txt('위험!',X,Y,30,Math.sin(time*90)>0?'#ffffff':'#ff3a3a','center',900);txt(`${kn('bomb')} 폭탄`,X,Y+20,15,'#ffd0c8','center')}
 if(ST.msg){const u=ST.msg.a/ST.msg.d;ctx.globalAlpha=1-seg(u,.65,1);ctx.letterSpacing='1.5px';txt(ST.msg.t,w/2,h*.3-u*14,24*(1+.4*(1-seg(u,0,.12))),ST.msg.c,'center');ctx.letterSpacing='0px';ctx.globalAlpha=1}
 if(siren){const mid=siren.mid,A=.5+.5*Math.sin(siren.t*11),H=mid?52:84,k=mid?7:12,o=(siren.t*90)%40;
  ctx.fillStyle=mid?`rgba(150,90,10,${.08+.1*A})`:`rgba(150,16,30,${.16+.2*A})`;ctx.fillRect(0,0,w,h);ctx.fillStyle='rgba(8,10,14,.88)';ctx.fillRect(0,h/2-H/2,w,H);ctx.fillStyle='#ffc83d';
  for(const Y of [h/2-H/2-k,h/2+H/2])for(let X=-40;X<w+80;X+=40)slant(X-o,Y,20,k,14);
  txt(mid?'중간 보스 접근':'WARNING',w/2,h/2+(mid?9:17),mid?25:v?38:50,mid?'#ffc83d':A>.4?'#ff4a4a':'#ffd5d5','center',900)}
 if(ST.over>0){ctx.fillStyle=`rgba(5,8,12,${.78*seg(3.2-ST.over,.3,.8)})`;ctx.fillRect(0,0,w,h);txt('GAME OVER',w/2,h/2,v?44:60,'#ff5a4a','center',900);txt(ST.score.toLocaleString()+'점',w/2,h/2+40,22,'#ffffff','center')}
 if(MS.on&&MS.state==='play')msHud(w,h)}
