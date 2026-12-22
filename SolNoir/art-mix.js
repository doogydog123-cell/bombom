'use strict';
/* ---------- 닮은 적 바꾸기 ----------
   이미 있는 그림의 조각을 새로 물들이고 다르게 짜 맞춰, 1~4스테이지의 닮은 적 아홉을 실루엣부터 다르게 만든다.
   움직임, 체력, 맞는 크기, 총알이 나오는 자리는 예전과 같다. */
const MIXSRC={ // 이름: [원본 적, 조각, 색 바꾸기]
 lamp:['aorta','jel','hue-rotate(78deg) saturate(1.1) brightness(1.02)'],ring:['aorta','ring','saturate(.35) brightness(.9)'],
 hookU:['antib','up',''],hookD:['antib','dn',''],pearl:['antib','orb',''],
 
 rockA:['rock','r1','sepia(.5) hue-rotate(195deg) saturate(1.5) brightness(.95)'],barrel:['eater','gun',''],
 pom:['leuko','body','grayscale(1) brightness(1.25)','#ff9a78'],leg1:['weaver','l1',''],leg2:['weaver','l2',''],
 bell:['nucleus','body','hue-rotate(-62deg) saturate(1.15) brightness(1.5)','','dome'],veil:['empress','plume','grayscale(1) brightness(1.1)','#86b4ff','thin'],
 moon:['eater','claw','saturate(.8) brightness(1.35)'],drop:['leuk2','body','hue-rotate(20deg)'],
 fly:['aorta','jel',''],flyW:['hornet','wing',''],flyH:['leuk2','body','hue-rotate(-35deg) saturate(2.2) brightness(.5)'],
 st0:['rock','r0','sepia(.85) saturate(1.9) brightness(1.15)'],st1:['rock','r1','sepia(.85) saturate(1.9) brightness(1.15)'],st2:['rock','r2','sepia(.85) saturate(1.9) brightness(1.1)'],st3:['rock','r3','sepia(.85) saturate(1.9) brightness(1.05)'],
 ball:['web','body','saturate(.75) brightness(.8)'],ruby:['eater','orb',''],met:['rock','r2','grayscale(1) brightness(1.2)','#8a7aff'],dune:['eater','claw','grayscale(1) brightness(2)','#e8b468'],
 cone:['drill','head','sepia(.9) saturate(1.8) hue-rotate(-4deg) brightness(1.05)']};
function mixBake(){const o={ok:false};try{for(const [k,[id,b,f,col,o2]] of Object.entries(MIXSRC)){const s=SPIC[id]?.[b];if(!s)return;const a=s.m[0].c,c=sprCv(a.width,a.height),x=c.getContext('2d');if(f)x.filter=f;if(o2==='dome'){/* 뒤쪽 줄기를 떼고 둥근 종 모양만 남긴다 */const e=a.width/s.w,el=()=>{x.beginPath();x.ellipse((-14-s.x)*e,(-s.y-.6)*e,(61)*e,55*e,0,0,TAU)};x.save();el();x.clip();x.drawImage(a,0,0);x.restore();x.filter='none';x.lineWidth=3.4*e;x.strokeStyle='#0c1020';el();x.stroke()}else x.drawImage(a,0,0);if(col){/* 흰 바탕에 색을 곱해 명암은 남긴다 */x.filter='none';x.globalCompositeOperation='multiply';x.fillStyle=col;x.fillRect(0,0,c.width,c.height);x.globalCompositeOperation='destination-in';x.drawImage(a,0,0);x.globalCompositeOperation='source-over'}c.naturalWidth=a.width;c.naturalHeight=a.height;const q=o2==='thin'?.46:1;o[k]={x:s.x,y:s.y*q,w:s.w,h:s.h*q,m:sprMips(c)}}o.ok=true;SPIC.mix=o}catch(e){console.warn('바꾼 적 그림을 만들지 못해 예전 그림을 씁니다',e)}}
const TRIO={dart:'swift',squid:'jelly',ray:'moth'};
const mixRig=(id,cols,f)=>{const old=RIG[id];RIG[id]=p=>artOn(id)&&SPIC.mix?.ok&&(!TRIO[id]||SPIC[TRIO[id]]?.ok)?f(p):old(p);KIND[id].cols=cols};
/* 조각의 가운데를 (x,y)에 놓는다 */
const mx=(k,x,y,r=0,sx=1,sy=sx)=>{const s=SPIC.mix[k];at(x,y,r,sx,sy,()=>at(-(s.x+s.w/2),-(s.y+s.h/2),0,1,1,()=>pic('mix',k)))};
/* 조각의 왼쪽 끝 가운데(뿌리)를 (x,y)에 놓는다 */
const mr=(k,x,y,r=0,sx=1,sy=sx)=>{const s=SPIC.mix[k];at(x,y,r,sx,sy,()=>at(-s.x,-(s.y+s.h/2),0,1,1,()=>pic('mix',k)))};
const mlink=(k,X,Y,a,l,sc=1)=>{const s=SPIC.mix[k];at(X,Y,-a,sc,sc,()=>at(-(s.x+s.w/2),-s.y-3,0,1,1,()=>pic('mix',k)));return [X+Math.sin(a)*l,Y+Math.cos(a)*l]};

/* 등불 드론: 초록 유리 등불을 금빛 집게가 받치고 있다. 쏘기 전에 집게가 벌어지고 등불이 밝아진다 */
const inStage=n=>MS.on&&MS.n===n;
mixRig('drone',['#4fb45a','#2a6a3a','#e8b04a'],p=>{const t=p.t,c=p.charge,o=.12+.08*Math.sin(t*5)+c*.5;
 // 3스테이지: 은빛 갈고리에 매단 붉은 신호구
 if(inStage(2)){for(const s of [-1,1])at(27,s*9,-s*(.12+.05*Math.sin(t*5)+c*.3),.42,-s*.5,()=>pic('mix','moon'));mx('ruby',2,0,t*.7,.6+.05*c);if(R.pass){const k=.5+.5*Math.sin(t*8);glow(2,0,25+16*c,c>.05?'#ffd06a':'#ff6a8a',.25+.3*k+.3*c)}rift(p.hp,['M8,-18 L0,-6 L12,2']);return}
 // 4스테이지: 굴러오는 금빛 회전초
 if(inStage(3)){mx('ball',0,Math.abs(Math.sin(t*4))*-3,-t*3.2,1.3,1.62);if(R.pass)glow(0,0,14+22*c,'#ffb24a',.2+.7*c);rift(p.hp,['M8,-18 L0,-6 L12,2']);return}
 for(const s of [-1,1])at(23,s*8,s*(.28+.12*Math.sin(t*6+s)),1,1,()=>mr('hookU',0,0,Math.PI,.62,s*.62));
 mx('ring',15,0,0,.8,.72);mx('lamp',0,0,.05*Math.sin(t*3),.86,.98);
 if(R.pass)glow(-4,0,24+3*Math.sin(t*6)+18*c,c>.05?'#ffd06a':'#8aff7a',.4+.45*c);
 at(4,-20,o,1,1,()=>mx('hookU',-19,1,-.25));at(4,20,-o,1,1,()=>mx('hookD',-19,-1,.25));
 rift(p.hp,['M12,-20 L4,-8 L14,-2','M4,8 L12,18'])});
/* 제비: 푸른 깃으로 접은 종이 새. 돌진할 때 날개를 뒤로 붙인다 */
mixRig('dart',['#2f5aa8','#6fa8e8','#e8b04a'],p=>{const t=p.t,c=p.charge,f=Math.sin(t*16)*.22*(1-c),r=c*.45+(p.flame>1?.2:0);
 // 2스테이지: 꼬리를 끄는 보랏빛 유성
 if(inStage(1)){if(R.pass)for(let i=7;i>=0;i--)glow(2+i*(7+4*c),Math.sin(t*14-i*.9)*i*.55,17-i*1.7,i%2?'#7a5aff':'#b88aff',.62-i*.06);mx('met',-6,0,-t*2.4,.62,.62);if(R.pass)glow(-8,0,17+16*c,c>.05?'#ffd06a':'#b0a0ff',.35+.4*c);rift(p.hp,['M-2,-12 L-8,0 L2,8']);return}
 // 4스테이지: 접힌 모래 낫. 돌진할 때 다물어 창이 된다
 if(inStage(3)){flame(26,0,p.ly*.3,(24+c*34)*(1+.2*Math.sin(t*40)),11,'#ff5a1f','#ffc14a');for(const s of [-1,1])at(27,s*3,-s*(.26-c*.3+.05*Math.sin(t*9)),.52,-s*.52,()=>pic('mix','dune'));mx('pearl',18,0,0,1.7);if(c>.05)glow(-20,0,16*c,'#ffd06a',.8);rift(p.hp,['M12,-8 L4,0 L12,6']);return}
/* 옆모습. 먼 날개는 몸 뒤, 가까운 날개는 몸 앞에서 퍼덕인다. 돌진할 때는 뒤로 접어 창처럼 된다 */
 const rush=clamp(c+(p.flame>1?1:0),0,1),w=(ph,x,y,k)=>{const q=Math.sin(t*13+ph),v=lerp(.12+.88*q,.3,rush);at(x,y,lerp(-.1-.12*q,.32,rush),k*lerp(1-.12*Math.abs(q),1.05,rush),Math.abs(v)<.14?.14*(v<0?-1:1):v,()=>pic('swift','wing'))};
 at(-2,0,0,1.24,1.24,()=>{w(.5,-4,-6,.82);at(20,-2,.1*Math.sin(t*7)-p.ly*.3,1,lerp(1,.55,rush),()=>pic('swift','tail'));
 at(0,0,p.ly*.1,1,1,()=>pic('swift','body'));w(0,-9,-1,.95)});
 if(c>.05){glow(-37,0,16*c,'#ffd06a',.9);glow(20,0,26*c,'#8ac0ff',.6)}
 rift(p.hp,['M-2,-8 L-8,0 L2,6'])});
/* 운석포: 떠다니는 푸른 바위에 굵은 포를 박았다. 틈새가 달아오른다 */
mixRig('gunner',['#7a88b0','#4a5478','#e8b04a'],p=>{const t=p.t,b=p.fire*9;
 for(const s of [-1,1])flame(22,s*14,s*.25+p.ly*.2,20*(1+.2*Math.sin(t*37+s)),12,'#ff5a1f','#ffc14a');
 [[-24,29,.2,0],[4,37,.27,2],[27,29,.18,4]].forEach(([x,y,z,q])=>mx('rockA',x,y+Math.sin(t*2.2+q)*3,t*.5+q,z));
 mx('rockA',5,-2,.06*Math.sin(t*1.3),.86,.84);
 if(R.pass)for(const q of ['M8,-24 L14,-10 L4,0 L12,16','M26,-8 L18,2 L26,12'])line(q,`rgba(255,${150+60*Math.sin(t*4)|0},70,${.55+.4*p.charge})`,1.8);
 aimGun(-4,4,p,()=>{mx('barrel',-28+b-p.charge*5,0,0,.44,.56);if(p.charge>0)glow(-60,0,28*p.charge,'#ff8a3a')});
 rift(p.hp,['M18,-20 L10,-8 L20,0','M6,10 L14,18'])});
/* 말미잘 소라게: 산호색 말미잘을 이고 금빛 집게를 흔든다 */
mixRig('crab',['#ff8f6a','#c4503f','#e8b04a'],p=>{const t=p.t,c=p.charge;
 for(const s of [0,1]){for(const k of [0,1,2]){const a=Math.sin(t*7+k*1.3+s*2)*.22,e=mlink('leg1',-11+k*15-s*3,8,-.42+k*.42+a,17,.6);mlink('leg2',e[0],e[1],.18+a*1.2-k*.12,18,.55)}if(!s)at(-14,8,.2+c*.4,.72,.72,()=>mx('hookU',-22,0))}
 mx('pom',5,-9+Math.sin(t*3.4),.1*Math.sin(t*1.6),.82+.02*Math.sin(t*5),.7);if(c>0)glow(3,-9,30*c,'#ffb24a',.7);
 at(-15,9,-.15-.08*Math.sin(t*4)-c*.4,1,1,()=>{at(0,-3,.2+c*.3,1,1,()=>mx('hookU',-18,-3));at(0,4,-.12-c*.2,1,1,()=>mx('hookD',-18,3))});
 rift(p.hp,['M16,-20 L8,-10 L18,-3','M-4,-22 L0,-12'])});
/* 나비: 분홍 네 날개로 팔랑인다 */
mixRig('ray',['#ff9ad0','#b84a90','#fff0f8'],p=>{const q=Math.sin(p.t*8.5),k=.62+.38*q;
/* 등에서 뻗은 네 날개. 먼 쪽 두 장은 몸 뒤에서 조금 늦게 따라온다 */
 const w=(a,x,y,z)=>{const f=Math.sin(p.t*8.5+a),u=.3+.7*(.5+.5*f);at(x,y,.1-.14*f,z,z*u,()=>pic('moth','fore'));at(x+2,y+5,-.08+.16*f,z,z*(.45+.55*(.5+.5*f)),()=>pic('moth','hind'))};
 at(2,-q*2.5,p.ly*.16,1.14,1.14,()=>{w(-.7,3,-6,.84);at(0,0,.05*Math.sin(p.t*4),1,1,()=>pic('moth','body'));w(0,4,-3,.95);if(p.charge>.05)glow(-17,0,18*p.charge,'#ffd06a',.8)});
 rift(p.hp,['M2,-10 L-4,0 L4,8'])});
/* 해파리: 푸른 종 모양 몸을 오므렸다 펴면서 비단 같은 다리를 끈다 */
mixRig('squid',['#6a9aff','#2f4aa8','#e8f0ff'],p=>{const t=p.t,q=Math.sin(t*4.2),c=p.charge;
/* 다리는 종 안쪽에서 나와 물결친다. 가는 촉수 둘은 뒤, 비단 셋은 앞 */
 const leg=(k,y0,l,o,n)=>{const P=[[12,y0]];let X=12,Y=y0;for(let j=0;j<6;j++){const u=(j+1)/6,a=y0*.011*(1+q*.5)+Math.sin(t*5-j*.9+o)*.4*u-p.ly*.35*u;X+=Math.cos(a)*l*(.94-.12*q);Y+=Math.sin(a)*l;P.push([X,Y])}picPath('jelly',k,P,n)};
 leg('ten',-17,17,.6,16);leg('ten',18,16,2.4,16);leg('rib',-11,13,1.2,14);leg('rib',12,12.5,3.1,14);leg('rib',0,15,0,14);
 at(-4,0,-p.ly*.08,1+q*.06,1-q*.07,()=>pic('jelly','bell'));
 if(R.pass)glow(-26,0,8+2*q+20*c,c>.05?'#ffd06a':'#c8d8ff',.35+.5*c);
 rift(p.hp,['M4,-22 L-2,-12 L8,-6','M12,-10 L6,0'])});
/* 초승달 전투기: 은빛 칼날 두 장이 진주를 감싼다. 쏠 때 날이 벌어진다 */
mixRig('fighter',['#c8cef0','#5a62a0','#e8b04a'],p=>{const t=p.t,c=p.charge,o=.1+.04*Math.sin(t*9)+c*.25;
 flame(24,0,p.ly*.3,(30+c*20)*(1+.2*Math.sin(t*38)),13,'#ff5a1f','#ffc14a');
 at(0,0,p.ly*.2,1,1,()=>{for(const s of [-1,1])at(22,s*5,-s*o,.6,-s*.6,()=>pic('mix','moon'));
  mx('pearl',5+p.fire*4,0,0,2.1);glow(4,0,13+16*c,c>.05?'#ffb24a':'#c8d4ff',.5+.3*c)});
 rift(p.hp,['M10,-12 L2,-4 L12,2'])});
/* 반딧불이: 어두운 몸에 달린 호박빛 등불이 깜빡인다 */
mixRig('hornet',['#ffb52e','#4a3a6a','#e8f4f6'],p=>{const t=p.t,c=p.charge,f=Math.sin(t*46),b=Math.sin(t*4.2);
 const wing=(x,r,a,s=1)=>{g.save();g.globalAlpha*=a;at(x,-7,r,s,s,()=>pic('mix','flyW'));g.restore()};
 if(R.pass){wing(2,-1.35+f*.3,.4);wing(6,-.7-f*.3,.45,.85)}
 at(8,3,.24+b*.08+p.ly*.3+c*.3,1,1,()=>{mx('fly',36,1,0,.36,.42);mx('fly',16,0,0,.66,.7);if(R.pass)glow(20,0,24+9*b+20*c,'#ffc24a',.5+.25*b+.3*c)});
 mx('flyH',-9,0,-.05,.84,.8);wing(4,-1.02+f*.3,.9);
 glow(-23,0,7+12*c,c>0?'#ffb24a':'#fff0b0',.8);rift(p.hp,['M4,-10 L-2,0 L8,6'])});
/* 돌지네: 바위 마디를 줄줄이 끌고 벽을 판다 */
mixRig('drill',['#d8b078','#8a6a48','#f0dcae'],p=>{const t=p.t,y=i=>Math.sin(t*9-i*.9)*(1.5+i*1.1);
 for(let i=5;i>0;i--){const x=2+i*21,z=(.56-i*.055);mx('st'+i%4,x,y(i),t*.8*(i%2?1:-1)+i,z,z);if(R.pass)glow(x-11*z,y(i),6,'#ffb24a',.5)}
 mx('st1',10,0,.05*Math.sin(t*5),.66,.6);
 at(0,Math.sin(t*61)*.5,0,1,1,()=>{pic('mix','cone');if(R.pass){g.save();g.clip(CONE);for(let i=0;i<5;i++){const u=mod(i/5+t*3.2,1),x=lerp(-58,-24,u),h=u*14;g.globalAlpha=.5;line(`M${x+3},${-h} L${x-3},${h}`,'#fff0cc',1.8);line(`M${x+6},${-h} L${x},${h}`,'#2a1c10',1.8)}g.restore()}});
 rift(p.hp,['M-2,-14 L4,-4 L-4,4','M30,-10 L24,2 L34,8'])});
Object.assign(KIND.drone,{name:'등불 드론'});Object.assign(KIND.dart,{name:'청자 제비'});Object.assign(KIND.gunner,{name:'운석포'});Object.assign(KIND.crab,{name:'말미잘 소라게'});Object.assign(KIND.ray,{name:'우주 나비'});Object.assign(KIND.squid,{name:'비단 해파리'});Object.assign(KIND.fighter,{name:'초승달 전투기'});Object.assign(KIND.hornet,{name:'협곡 반딧불이'});Object.assign(KIND.drill,{name:'돌지네'});
/* 파편 색도 스테이지 모습에 맞춘다 */
const stageCols=(id,m)=>{const d=KIND[id].cols;Object.defineProperty(KIND[id],'cols',{configurable:true,enumerable:true,get:()=>MS.on&&m[MS.n]||d})};
stageCols('drone',{2:['#ff5a6a','#c8cef0','#a02a40'],3:['#d8a040','#8a5a20','#f0d080']});stageCols('dart',{1:['#7a6ae0','#3a2c78','#c8b8ff'],3:['#c89a58','#6a4a28','#f2ece4']});
