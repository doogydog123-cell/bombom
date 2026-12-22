'use strict';
/* 합성 배경 음악. 16분음표 단위로 조금씩 앞서 예약한다. 숫자는 음 높이(미디 번호), 0은 쉼표. */
const Bgm=(()=>{
 const T={
  stage:{bpm:126,root:[40,40,36,38,40,43,45,47],lead:[76,0,0,74,76,0,71,0, 67,0,69,71,0,0,0,0, 72,0,0,71,72,0,76,0, 74,0,78,74,69,0,0,0, 76,0,0,74,76,0,79,0, 78,0,74,71,0,0,74,0, 72,0,76,0,72,71,69,0, 71,0,0,66,71,0,75,0],arp:[0,7,12,15],kick:[0,6,8,14],snare:[4,12]},
  boss:{bpm:152,root:[40,40,41,40,40,43,41,39],lead:[64,0,0,70,0,0,69,0, 64,0,0,70,71,0,0,0, 65,0,0,72,0,0,71,0, 64,0,67,0,70,0,71,0, 76,0,0,75,0,0,70,0, 67,0,0,74,0,73,0,0, 65,0,72,0,71,0,69,0, 63,0,66,0,69,0,75,0],arp:[0,6,12,13],kick:[0,3,8,11],snare:[4,12,15]},
  stage2:{bpm:138,root:[45,45,41,43,45,48,41,40],lead:[69,0,72,0,76,0,0,74, 72,0,71,0,67,0,0,0, 65,0,69,0,72,0,77,0, 76,0,74,0,71,0,0,0, 69,0,72,0,76,0,81,0, 79,0,76,0,72,0,74,0, 77,0,76,0,74,0,72,0, 71,0,68,0,71,0,76,0],arp:[0,7,12,16],kick:[0,4,8,12],snare:[4,12]},
  boss2:{bpm:160,root:[45,45,46,45,45,48,46,44],lead:[69,0,0,75,0,74,0,0, 69,0,0,75,76,0,0,0, 70,0,0,77,0,76,0,0, 69,0,72,0,75,0,76,0, 81,0,0,80,0,0,75,0, 72,0,0,79,0,78,0,0, 70,0,77,0,76,0,74,0, 68,0,71,0,74,0,80,0],arp:[0,7,12,13],kick:[0,3,6,8,11],snare:[4,12,14]},
  stage3:{bpm:118,root:[38,38,41,36,38,38,34,33],lead:[62,0,0,62,65,0,69,0, 68,0,69,0,65,0,62,0, 65,0,0,65,69,0,72,0, 70,0,67,0,64,0,60,0, 62,0,0,62,65,0,69,0, 74,0,72,0,69,0,65,0, 70,0,69,0,65,0,62,0, 61,0,64,0,69,0,73,0],arp:[0,7,12,15],kick:[0,2,6,8,10,14],snare:[4,7,12,15]},
  boss3:{bpm:148,root:[38,38,39,38,41,40,39,37],lead:[74,0,73,0,74,0,69,0, 65,0,68,0,69,0,0,0, 75,0,74,0,70,0,67,0, 69,0,0,68,69,0,0,0, 77,0,76,0,72,0,69,0, 76,0,73,0,70,0,67,0, 75,0,70,0,67,0,63,0, 73,0,76,0,79,0,82,0],arp:[0,6,12,15],kick:[0,4,6,8,12,14],snare:[4,12,13]},
  stage4:{bpm:152,root:[43,43,46,41,43,43,39,41],lead:[67,0,70,0,74,0,72,70, 0,0,67,0,70,0,0,0, 70,0,74,0,77,0,74,0, 72,0,70,0,69,0,0,0, 67,0,70,0,74,0,79,0, 77,0,74,0,70,0,72,0, 75,0,74,0,70,0,67,0, 72,0,74,0,77,0,78,0],arp:[0,7,12,19],kick:[0,4,8,10,12],snare:[4,12]},
  boss4:{bpm:168,root:[43,43,44,43,46,45,44,42],lead:[79,0,0,78,0,74,0,0, 73,0,74,0,70,0,0,0, 80,0,0,79,0,75,0,0, 74,0,73,0,70,0,67,0, 82,0,81,0,77,0,74,0, 81,0,78,0,75,0,72,0, 80,0,75,0,72,0,68,0, 78,0,81,0,84,0,86,0],arp:[0,6,12,18],kick:[0,2,6,8,10,14],snare:[4,12,15]},
  stage5:{bpm:104,root:[36,36,37,36,36,39,37,35],lead:[60,0,0,0,63,0,0,0, 66,0,0,63,60,0,0,0, 61,0,0,0,65,0,0,0, 68,0,0,65,61,0,0,0, 72,0,0,71,67,0,0,0, 66,0,0,0,63,0,60,0, 61,0,65,0,68,0,72,0, 71,0,67,0,65,0,59,0],arp:[0,6,12,15],kick:[0,3,8,11],snare:[12]},
  boss5:{bpm:174,root:[36,36,39,37,36,42,41,35],lead:[72,0,75,0,78,0,75,0, 72,0,71,0,72,0,67,0, 75,0,78,0,82,0,79,0, 77,0,73,0,70,0,73,0, 84,0,83,0,79,0,75,0, 78,0,75,0,72,0,66,0, 77,0,80,0,84,0,80,0, 83,0,79,0,77,0,74,0],arp:[0,7,12,18],kick:[0,3,6,8,11,14],snare:[4,12,14]},
  ending:{bpm:92,root:[43,38,40,36,43,38,36,38],lead:[74,0,0,0,71,0,0,0, 69,0,0,0,66,0,0,0, 67,0,0,0,71,0,0,0, 72,0,0,0,67,0,0,0, 79,0,0,0,74,0,0,0, 78,0,0,0,74,0,0,0, 76,0,0,0,72,0,0,0, 74,0,0,0,69,0,0,0],arp:[0,7,12,16],kick:[],snare:[]},
  title:{bpm:84,root:[40,36,43,38],lead:[71,0,0,0,76,0,0,0, 72,0,0,0,67,0,0,0, 74,0,0,0,71,0,0,0, 69,0,0,0,66,0,0,0],arp:[0,7,12,19],kick:[],snare:[]},
  clear:{bpm:132,once:true,root:[43,45,40,40],lead:[67,0,71,74,79,0,0,78, 76,0,73,69,76,0,0,0, 80,0,0,0,0,0,0,0, 0,0,0,0,0,0,0,0],arp:[0,4,7,12],kick:[0,8],snare:[4,12]}};
 // 히든 곡: 지나온 스테이지의 가락을 두 마디씩 이어 붙인다
 const mix=(keys,bpm,key,o)=>{const root=[],lead=[];keys.forEach((k,i)=>{const m=T[k],d=key-m.root[0],b=(i>=5?4:0);root.push(m.root[b]+d,m.root[b+1]+d);lead.push(...m.lead.slice(b*8,b*8+16).map(n=>n?n+d:0))});return {bpm,root,lead,arp:[0,7,12,15],kick:[0,4,6,8,12],snare:[4,12],...o}};
 T.stage6=mix(['stage','stage2','stage4','stage3','stage5'],140,40);T.boss6=mix(['boss','boss2','boss4','boss3','boss5'],166,38,{arp:[0,6,12,13],kick:[0,3,6,8,11]});
 T.stage7=mix(['title','stage5','stage2','stage4','stage','stage3'],150,42,{kick:[0,3,8,11]});T.boss7=mix(['boss5','boss2','boss4','boss','boss3','boss5'],180,41,{arp:[0,7,12,18],kick:[0,2,4,6,8,10,12,14],snare:[4,12,14]});
 let cur=null,step=0,next=0,g=null,nb=null;const hz=m=>440*2**((m-69)/12);
 function osc(ac,ty,m,v,t,d,cut,det=0){const o=ac.createOscillator(),q=ac.createGain(),f=ac.createBiquadFilter();o.type=ty;o.frequency.value=hz(m);o.detune.value=det;f.type='lowpass';f.frequency.setValueAtTime(cut,t);f.frequency.exponentialRampToValueAtTime(Math.max(120,cut*.4),t+d);q.gain.setValueAtTime(.0001,t);q.gain.linearRampToValueAtTime(v,t+.006);q.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(f);f.connect(q);q.connect(g);o.start(t);o.stop(t+d+.03)}
 function hit(ac,t,v,d,f0,ty){const s=ac.createBufferSource(),q=ac.createGain(),f=ac.createBiquadFilter();s.buffer=nb;f.type=ty;f.frequency.value=f0;q.gain.setValueAtTime(v,t);q.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(f);f.connect(q);q.connect(g);s.start(t,Math.random()*.5);s.stop(t+d+.02)}
 function kick(ac,t){const o=ac.createOscillator(),q=ac.createGain();o.frequency.setValueAtTime(140,t);o.frequency.exponentialRampToValueAtTime(42,t+.12);q.gain.setValueAtTime(.42,t);q.gain.exponentialRampToValueAtTime(.0001,t+.2);o.connect(q);q.connect(g);o.start(t);o.stop(t+.22)}
 function pump(){
  const o=Snd.out();if(!o||!cur||document.hidden)return;const {ac,bus,on}=o;
  if(!g){g=ac.createGain();g.gain.value=0;g.connect(bus);nb=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
  g.gain.setTargetAtTime(on&&!(window.MSPAUSE)?P.bgmVol*.5*(Snd.ducked()?1-P.duck*.7:1):0,ac.currentTime,.06);if(next<ac.currentTime)next=ac.currentTime+.05;const m=T[cur],q=60/m.bpm/4;
  while(next<ac.currentTime+.22){const bars=m.root.length,bar=Math.floor(step/16),s=step%16,r=m.root[bar%bars],quiet=cur==='title'||cur==='ending';if(m.once&&bar>=bars){cur=null;return}
   if(!quiet&&s%2===0)osc(ac,'sawtooth',r+(s%8===6?12:0),.2,next,q*1.7,700);if(quiet&&s===0){osc(ac,'triangle',r,.3,next,q*15,500);osc(ac,'sawtooth',r+7,.05,next,q*15,700)}
   if(s%2===1||quiet&&s%4===2)osc(ac,'square',r+24+m.arp[(step>>1)%m.arp.length],.035,next,q*1.5,2600);
   if(s%2===0){const n=m.lead[(step>>1)%m.lead.length];if(n){osc(ac,'sawtooth',n,.075,next,q*(quiet?7:3.4),2800,-6);osc(ac,'square',n,.045,next,q*(quiet?7:3.4),2200,6)}}
   if(m.kick.includes(s))kick(ac,next);if(m.snare.includes(s)){hit(ac,next,.2,.14,1700,'bandpass');hit(ac,next,.09,.09,4200,'highpass')}if(!quiet&&s%2===0)hit(ac,next,s%4===2?.07:.035,.04,7800,'highpass');
   next+=q;step++}}
 setInterval(pump,50);
 return {play(n){if(cur===n)return;cur=n;step=0;next=0},stop(){cur=null;const o=Snd.out();if(g&&o)g.gain.setTargetAtTime(0,o.ac.currentTime,.08)},get now(){return cur},get step(){return step}}
})();
