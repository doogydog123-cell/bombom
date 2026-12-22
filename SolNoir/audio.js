'use strict';
/* 녹음 파일 없이 모두 합성한 임시 효과음. 몸통(저음) + 파열음 + 음정 세 겹. */
const Snd=(()=>{
 let ac=null,bus,meter,nb,on=true;const last={};
 const P=()=>window.PARAM;
 function init(){if(ac){if(ac.state==='suspended')ac.resume();return}const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
  ac=new AC();bus=ac.createGain();const c=ac.createDynamicsCompressor(),o=ac.createGain();meter=ac.createAnalyser();c.threshold.value=-14;c.ratio.value=6;c.attack.value=.002;c.release.value=.15;o.gain.value=.85;bus.connect(c);c.connect(o);o.connect(meter);meter.connect(ac.destination);
  nb=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate);const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
 let pit=1,vol=1;
 function env(v,t,a,d){const q=ac.createGain();q.gain.setValueAtTime(.0001,t);q.gain.linearRampToValueAtTime(Math.max(.0002,v*vol),t+a);q.gain.exponentialRampToValueAtTime(.0001,t+a+d);q.connect(bus);return q}
 function tone(ty,f0,f1,v,d,at=0,a=.003){if(v<=0)return;const t=ac.currentTime+at,o=ac.createOscillator();o.type=ty;o.frequency.setValueAtTime(f0*pit,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,f1*pit),t+a+d);o.connect(env(v,t,a,d));o.start(t);o.stop(t+a+d+.02)}
 function noise(ty,f0,f1,v,d,at=0,a=.002,q=.8){if(v<=0)return;const t=ac.currentTime+at,s=ac.createBufferSource(),f=ac.createBiquadFilter();s.buffer=nb;f.type=ty;f.Q.value=q;f.frequency.setValueAtTime(f0*pit,t);f.frequency.exponentialRampToValueAtTime(Math.max(30,f1*pit),t+a+d);s.connect(f);f.connect(env(v,t,a,d));s.start(t,Math.random());s.stop(t+a+d+.02)}
 // b=저음, c=파열음
 const S={
  gun:(b,c)=>{tone('square',900,240,.1,.05);noise('highpass',3000,1500,.1*c,.03);tone('sine',200,80,.12*b,.05)},
  laser:()=>{tone('sawtooth',1500,520,.07,.07);tone('sine',2200,900,.06,.06)},
  missile:(b,c)=>{noise('bandpass',700,2600,.26*c,.24,0,.03,1.4);tone('sine',160,70,.3*b,.14)},
  hit:(b,c)=>{noise('bandpass',3400,1600,.24*c,.045,0,.001,1.6);tone('triangle',760,300,.16,.05)},
  hitbig:(b,c)=>{tone('square',330,150,.1,.07);noise('bandpass',2000,700,.28*c,.07,0,.001,1.2);tone('sine',170,70,.32*b,.08)},
  kill:(b,c)=>{tone('sine',210,45,.62*b,.2);noise('lowpass',5200,420,.46*c,.24);tone('square',520,90,.1,.12)},
  killbig:(b,c)=>{tone('sine',150,28,.95*b,.62);noise('lowpass',6500,160,.6*c,.75);noise('highpass',1800,900,.22*c,.18);tone('sine',80,30,.5*b,.5,.14)},
  shatter:(b,c)=>{noise('highpass',5200,2200,.34*c,.2);for(let i=0;i<5;i++)tone('triangle',rand(1400,3600),rand(900,1500),.07*c,.1,i*.028);tone('sine',180,60,.4*b,.12)},
  bosskill:(b,c)=>{tone('sine',130,22,1*b,1.4);noise('lowpass',7000,90,.7*c,1.6);tone('sine',95,24,.8*b,1,.35)},
  hurt:(b,c)=>{tone('square',300,70,.2,.24);noise('bandpass',1500,350,.4*c,.2);tone('sine',160,45,.6*b,.25)},
  gravity:(b,c)=>{tone('sine',52,150,.8*b,.1,0,.9);tone('sawtooth',90,30,.16*b,.9,0,.08);noise('bandpass',220,3400,.4*c,.08,0,.9,1.8)},
  deny:()=>{tone('square',220,200,.13,.07);tone('square',165,150,.13,.1,.09)},
  get:()=>[880,1175,1568].forEach((f,i)=>tone('triangle',f,f,.16,.12,i*.06)),
  fall:()=>tone('triangle',1100,170,.16,.65),
  roll:(b,c)=>noise('bandpass',700,3000,.3*c,.2,0,.07,1.6),
  enter:(b,c)=>{noise('bandpass',400,2400,.24*c,.4,0,.12,1.3);tone('sine',240,700,.12,.4,0,.1)},
  charge:(b,c)=>{noise('bandpass',300,5200,.3*c,.05,0,.18,3);tone('sine',160,900,.16,.06,0,.18)},
  slam:(b,c)=>{tone('sine',210,40,.8*b,.26);noise('highpass',1400,5000,.34*c,.1)},
  slash:(b,c)=>{noise('bandpass',8200,1200,.5*c,.18,0,.012,1.6);tone('triangle',2600,500,.12,.15)},
  beam:(b,c)=>{tone('sawtooth',120,96,.24*b,1.25,0,.05);tone('sine',62,48,.8*b,1.3,0,.04);noise('bandpass',2600,1300,.34*c,1.2,0,.04,.7);tone('sawtooth',880,660,.05,1.1)},
  burst:(b,c)=>{tone('sine',150,22,1*b,1.1);noise('lowpass',8000,130,.7*c,.95);[1046,1318,1568,2093].forEach((f,i)=>tone('sine',f,f,.07,.5,.1+i*.05))},
  ready:()=>{tone('triangle',1320,1320,.13,.07);tone('triangle',1980,1980,.13,.16,.06)},
  check:()=>[659,988,1319].forEach((f,i)=>tone('sine',f,f,.17,.22,i*.09)),
  tick:()=>tone('square',620,760,.07,.05),
  open:(b,c)=>{noise('bandpass',900,3200,.2*c,.1,0,.05,2);tone('sawtooth',300,620,.1,.14);tone('sine',90,140,.4*b,.16)},
  combo:()=>[784,1047,1319,1568].forEach((f,i)=>tone('triangle',f,f,.11,.1,i*.045)),
  beat:b=>{tone('sine',74,36,.34*b,.15);tone('sine',62,32,.24*b,.17,.24)},
  siren:b=>{for(let i=0;i<3;i++){tone('sawtooth',430,780,.12,.32,i*.55,.05);tone('sine',72,56,.5*b,.32,i*.55)}}
 };
 /* 큰 소리가 나면 자잘한 소리와 음악이 잠깐 비켜 준다 */
 const BIG={killbig:.35,bosskill:1.5,burst:.9,beam:1.1,hurt:.45,slam:.2,siren:.8},SMALL=new Set(['gun','laser','missile','hit','hitbig','kill','shatter','roll','beat']);let duckT=0;
 const ducked=()=>ac&&ac.currentTime<duckT;
 function play(n,v=1,k=1,force=false){if(!on||!ac||ac.state!=='running'||!S[n])return;const now=ac.currentTime,gap={gun:.08,laser:.11,missile:.08,hit:.06,hitbig:.15,kill:.06,shatter:.08}[n]||.04;if(!force&&now-(last[n]??-9)<gap)return;last[n]=now;if(BIG[n])duckT=Math.max(duckT,now+BIG[n]);
  const p=P();pit=k*(1+(Math.random()*2-1)*p.pitchVar);vol=v*p.sfxVol*(SMALL.has(n)&&!force&&ducked()?1-p.duck:1)*(['gun','laser','missile'].includes(n)?p.shotVol:n.startsWith('hit')?p.hitVol:1);if(vol>0)S[n](p.bass,p.crack)}
 return {init,play,ducked,out:()=>ac&&ac.state==='running'?{ac,bus,on}:null,names:Object.keys(S),toggle(){on=!on;if(on)init();return on},
  peak(){if(!meter)return 0;const a=new Float32Array(meter.fftSize);meter.getFloatTimeDomainData(a);return a.reduce((m,v)=>Math.max(m,Math.abs(v)),0)},get state(){return ac?.state}}
})();
