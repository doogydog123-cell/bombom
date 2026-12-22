'use strict';
/* ---------- 포드 에너지 ----------
   포드는 에너지 한 칸으로 총알 하나를 막는다. 잠깐 안 막으면 왼쪽 칸부터 차오른다.
   다 쓰면 경고가 뜨고 방어가 꺼진다. 그동안 포드 공격은 절반으로 약해진다. 쉬는 시간이 끝나면 한 칸이 바로 찬다 */
const PE={v:99,warn:0,idle:9,fl:0,get:0,al:1};
const podCells=()=>Math.round(P.podCell)+PODLV(),podDown=()=>P.podGuard&&P.podEnergy&&PE.warn>0,podWk=()=>podDown()?.5:1;
const podRate=()=>[1,.85,.72,.6][PODLV()]*P.podRegen;
const podFill=()=>{PE.v=99;PE.warn=0;PE.idle=9;PE.get=1};
/* 총알 하나를 막을 수 있으면 에너지를 쓰고 true */
function podBlock(d){
 if(!P.podEnergy){if(d.rest>0)return false;d.rest=podRest();return true}
 if(PE.warn>0||PE.v<1)return false;PE.v=Math.min(PE.v,podCells())-1;PE.idle=0;PE.fl=1;
 if(PE.v<1){PE.v=0;PE.warn=P.podWarn;Snd.play('deny');Snd.play('siren',.35);ring(d.x,d.y,110,{c:'#ff4a4a',w:6});say('포드 에너지 바닥!','#ff7a6a',1.1)}return true}
function podTick(dt){
 const n=podCells();PE.fl=Math.max(0,PE.fl-dt*5);PE.get=Math.max(0,PE.get-dt*1.6);PE.v=Math.min(PE.v,n);
 if(PE.warn>0){if((PE.warn-=dt)<=0){PE.warn=0;PE.v=1;PE.idle=9;PE.get=.6;Snd.play('check',.6);if(pod)ring(pod.x,pod.y,80,{c:'#6ff0dc'})}return}
 if((PE.idle+=dt)>.6&&PE.v<n){const w=PE.v|0;PE.v=Math.min(n,PE.v+dt/podRate());if((PE.v|0)>w)PE.fl=.6}}
{const G0=pwGet;pwGet=k=>{
  if(k==='energy'){const full=!podHave()||PE.v>=podCells()&&!(PE.warn>0);podFill();if(full){ST.score+=3000;say('+3,000',ITEM.energy)}else say('포드 에너지 가득!',ITEM.energy)}
  else{G0(k);if(LNAME[k])podFill()}};
 const L0=lostLife;lostLife=function(){L0();podFill();PE.get=0}}
/* 바닥난 포드는 어두워지고 붉은 고리가 남은 시간만큼 줄어든다 */
function drawPodState(){
 if(!P.podGuard)return;if(!P.podEnergy)return drawPodRest();if(!podDown())return;const r=27*pod.scale*size(pod),on=Math.sin(time*22)>0;
 ctx.save();ctx.globalAlpha=.5;ctx.fillStyle='#14090c';disc(pod.x,pod.y,r*.85);ctx.globalAlpha=1;ctx.strokeStyle=INK;ctx.lineWidth=7;ctx.beginPath();ctx.arc(pod.x,pod.y,r,-Math.PI/2,-Math.PI/2+TAU*PE.warn/P.podWarn);ctx.stroke();ctx.strokeStyle=on?'#ff3a3a':'#ff9a7a';ctx.lineWidth=3.5;ctx.stroke();ctx.restore()}
/* 화면 왼쪽 아래의 게이지. (0,0)이 게이지 왼쪽 아래다. 칸은 비스듬하고, 칸마다 아래에서 위로 찬다 */
const PEW=n=>14+n*15+12,PEH=29;
function podGauge(){
 const n=podCells(),q=SPIC.podui,put=(k,x,cut=0)=>{const s=q[k],m=s.m[0].c;if(!cut){ctx.drawImage(m,x+s.x,s.y-PEH,s.w,s.h);return}const f=cut/s.h;ctx.drawImage(m,0,m.height*f,m.width,m.height*(1-f),x+s.x,s.y-PEH+cut,s.w,s.h-cut)};
 const v=Math.min(PE.v,n),dn=PE.warn>0,bk=Math.sin(time*16)>0;
 txt('POD ENERGY',7,-PEH-5,10,dn?'#ff8a7a':'#8fd8cc');ctx.save();
 for(let i=0;i<n;i++){const x=14+i*15,u=clamp(v-i,0,1);if(dn){ctx.globalAlpha*=bk?1:.6;put('bad',x);ctx.globalAlpha/=bk?1:.6;continue}
  if(u>=1)put('full',x);else{put('empty',x);if(u>0){const s=q.full;put('full',x,Math.max(.1,(332-270*u)/394*PEH-s.y))}}}
 put('left',0);put('right',14+n*15-.3);
 if(PE.fl>0||PE.get>0){ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.35*Math.max(PE.fl,PE.get);for(let i=0;i<Math.max(1,Math.ceil(v));i++)put('full',14+i*15)}
 ctx.restore();
 if(dn){const X=PEW(n)+24,s=q.warn;ctx.drawImage(s.m[0].c,X+s.x*(bk?1.08:1),-PEH/2+s.y*(bk?1.08:1),s.w*(bk?1.08:1),s.h*(bk?1.08:1));txt('WARNING',X+17,-PEH/2+5,14,bk?'#ff4a4a':'#ffd5d5')}}
/* 구간표에 포드 에너지를 놓는다. 어려운 구간 바로 앞의 정해진 자리다: [스테이지, [[거리, 높이], ...]] */
const PEITEM=[[[2720,.5],[5150,.5],[6330,.5]],[[5270,.5],[8820,.5],[12230,.5],[16950,.5]],[[3080,.5],[6950,.78],[9980,.25],[11380,.25]],[[8880,.5],[13100,.5],[17480,.5],[24300,.35],[33080,.5]],[[3790,.5],[8180,.5],[11590,.5],[13080,.5]],[[4090,.5],[5470,.5],[10580,.5],[14600,.5],[19130,.5]],[[2610,.5],[3400,.5],[4810,.5],[7160,.65],[10170,.5]]];
PEITEM.forEach((a,n)=>{const R=MISSIONS[n]?.route;if(R)for(const [d,y] of a){let i=R.findIndex(q=>q[0]>d);if(i<0)i=R.length;R.splice(i,0,[d,'pod',{item:'energy',y}])}});
