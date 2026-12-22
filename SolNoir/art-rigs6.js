'use strict';
/* ---------- 히든 원화 움직이기: 기억 포식자, 일식의 여왕 ---------- */
Object.assign(KIND.eater,{cols:['#1c2340','#2c3560','#e8b04a','#ff5a6a']});Object.assign(KIND.empress,{cols:['#f2ece4','#cbb8d8','#e8b04a','#4a2a78']});
/* 기억 포식자: 집게가 벌어지면 핵이 드러난다. 포신은 쏠 때 밀리고, 액자 꼬리가 물결친다 */
artRig('eater',(p,w)=>{const t=p.t,c=p.charge,o=p.open||0,f=p.phs||1,b=p.beat||0,br=Math.sin(t*1.7),P2=p.parts||[{h:1},{h:1}];
 [[326,-24,.8,'f2'],[296,-10,.95,'f2'],[250,-10,.86,'f1'],[198,4,1,'f1']].forEach(([x,y,z,k],i)=>{const q=3-i,a=Math.sin(t*2-q*.7);at(x,y+a*(4+q*5),a*.16+(q%2?-.1:.14),z,z,()=>w(k))});
 // 포신: 몸통 뒤에서 나온다
 [-1,1].forEach((s,i)=>{const q=P2[i];if(!(q.h>0)){if(R.pass)glow(22,s*84,26+6*Math.sin(t*30+i),'#ff8a2a',.75);return}const fl=R.fl;R.fl=Math.max(fl,(q.fl||0)*8);at(-20+p.fire*10,s*(88+br*1.5),0,1,s,()=>w('gun'));R.fl=fl;if(q.h<.5)glow(4,s*88,18+5*Math.sin(t*26),'#ff8a2a',.7);if(c>0)glow(-88,s*88,28*c,'#ffb24a')});
 at(0,0,0,1+br*.006,1-br*.008,()=>w('body'));
 // 다섯 기억이 차례로 빛난다
 if(R.pass)[[95,-84,'#ff4a5a'],[126,-51,'#a06aff'],[115,-8,'#ff8a3a'],[128,38,'#ffd8a0'],[97,82,'#ffb52e']].forEach(([x,y,col],i)=>glow(x,y,(26+(f-1)*5)*(1+.1*b),col,.14+.4*Math.max(0,Math.sin(t*1.6-i*1.25))**4+(f===3?.12:0)));
 const z=1+.04*b+c*.07;at(-2,0,Math.sin(t*.9)*.35,z,z,()=>w('orb'));glow(-2,0,(46+8*b)*(1+c*.7),c>.05?'#ffb24a':'#ff4a5a',.22+.5*Math.max(o*.6,c));
 for(const s of [-1,1])at(70+o*4,s*(35+o*4),-s*(.1+o*.3+br*.025),1,-s,()=>w('claw'));
 if(c>0)glow(-30,0,30+56*c,'#ffb24a',.75*c);
 rift(p.hp,['M70,-70 L58,-54 L76,-40 L62,-24','M150,20 L136,36 L154,50','M60,64 L74,50 L64,38','M150,-70 L136,-56 L152,-42']);if(p.hp<.3)for(const [x,y] of [[84,-58],[110,60]])glow(x,y,30+8*Math.sin(t*28+x),'#ff8a2a',.9)});
/* 일식의 여왕: 드레스 자락이 뒤로 흐르고, 공격할 때마다 검은 구슬이 비켜나 빛이 샌다 */
artRig('empress',(p,w)=>{const t=p.t,c=p.charge,f=p.phs||1,b=p.beat||0,sf=clamp((p.sft||0)/1.6,0,1),P2=p.parts||[{h:1},{h:1}],hot=f===4?'#ff5a7a':'#ffc24a';
 if(R.pass)glow(10,0,f>=3?230:180,f===4?'#c04a7a':'#ffb83a',.2+.1*b);
 // 3단계부터 태양의 불꽃
 if(f>=3)for(let i=0;i<9;i++){const a=(i+.5)/9*TAU+t*.2,P=[[Math.cos(a)*30,Math.sin(a)*30]];let X=P[0][0],Y=P[0][1];for(let j=0;j<7;j++){const k=a+Math.sin(t*3.2-j*.75+i)*.5*(j+1)/7;X+=Math.cos(k)*24*(1-sf*.6);Y+=Math.sin(k)*24*(1-sf*.6);P.push([X,Y])}picPath('nucleus',f===4?'tent':'fire',P,16)}
 // 뒤로 흐르는 긴 자락
 for(let i=0;i<6;i++){const a0=(i-2.5)*.27,P=[[14,(i-2.5)*13]];let X=P[0][0],Y=P[0][1];for(let j=0;j<8;j++){const u=(j+1)/8,k=a0*(1-.35*u)+Math.sin(t*2-j*.62+i*1.1)*(.16+.3*u);X+=Math.cos(k)*(f>1?37:33);Y+=Math.sin(k)*(f>1?37:33);P.push([X,Y])}picPath('empress','plume',P,20)}
 at(0,0,-.4+.018*Math.sin(t*1.5)-c*.03,1+.012*Math.sin(t*2),1+.014*Math.sin(t*2+1),()=>w('body'));
 at(8,4,.03*Math.sin(t*1.1),1+c*.04,1+c*.04,()=>w('crown'));if(R.pass)for(const y of [-74,64])glow(8,y,12+3*b+16*c,f===4?'#ff6a9a':'#b07aff',.5);
 // 일식 구슬
 const z=1+b*.03+c*.04;at(0,0,0,z,z,()=>{w('orb');if(R.pass){const o=clamp([0,.05,.3,.95,.6][f]+c*.5+b*.08+sf*.3,0,1),a=-.7+t*.35;g.save();g.beginPath();g.arc(0,0,39.5,0,TAU);g.clip();g.fillStyle=f===4?'#ff5a6a':'#ffb52e';g.fillRect(-44,-44,88,88);g.fillStyle='#fff3cf';g.beginPath();g.arc(0,0,35,0,TAU);g.fill();g.fillStyle='#0a0710';g.beginPath();g.arc(-Math.cos(a)*o*(f===3?70:24),-Math.sin(a)*o*(f===3?70:24),40,0,TAU);g.fill();g.restore();if(o>.08)glow(Math.cos(a)*28,Math.sin(a)*28,20+44*o,hot,.3+.45*o)}});
 if(c>0)glow(0,0,42+64*c,hot,.65*c);
 // 떠 있는 두 손
 [-1,1].forEach((s,i)=>{const q=P2[i];if(!(q.h>0))return;const u=Math.sin(t*1.8+i*2),fl=R.fl;R.fl=Math.max(fl,(q.fl||0)*8);at(-104-c*8-p.fire*8,s*(118+u*5),s*(.1*Math.sin(t*1.3)-c*.22),1,s,()=>w(q.h<.5?'crack':'hand'));R.fl=fl;glow(-148-c*8,s*(112+u*5),16+34*c,c>.05?'#ffb24a':'#ffe0a0',.5)});
 rift(p.hp,['M60,-20 L74,-6 L62,8 L78,22','M120,20 L134,34 L120,50','M96,-40 L110,-30 L100,-16']);if(p.hp<.25)for(const [x,y] of [[70,-26],[96,34]])glow(x,y,24+8*Math.sin(t*28+x),'#ffd06a',.9);
 for(const q of p.pl||(f<3?p.pl??=newPlates(8):[])){if(q.h<=0)continue;const a=q.a+(p.spin||0);at(Math.cos(a)*96,Math.sin(a)*96,a+2.02+(1-q.g)*1.4,q.g,q.g,()=>pic('nucleus',q.h<.55?'crack':'petal'))}});
