// Uploaded samples with a synthesized fallback and independent audio buses.
export const SOUND_PROFILES={
 Pistol:[2400,130,.10,.18],Rifle:[1700,105,.12,.20],Shotgun:[780,58,.22,.25],SMG:[2900,180,.065,.12],Axe:[650,75,.15,.17],Knife:[4100,270,.08,.10],Spear:[2700,160,.13,.13],Guitar:[490,95,.18,.19],WoodenBat_Barbed:[920,80,.13,.17],WoodenBat_Saw:[2300,120,.17,.15],Tower:[1100,65,.16,.17],Shockwave:[360,40,.55,.27]
};
export const SAMPLE_KEYS={Pistol:'pistol',Rifle:'rifle',Shotgun:'shotgun',SMG:'smg',Axe:'axe',Knife:'knife',Spear:'spear',Guitar:'guitar',WoodenBat_Barbed:'bat',WoodenBat_Saw:'saw',Tower:'tower',Shockwave:'boss'};
export const MUSIC_KEYS={outpost:'wastelands',depot:'lost',checkpoint:'freezer',boss:'awestruck'};
const samples=['pistol','rifle','shotgun','smg','axe','knife','spear','guitar','bat','saw','hit','death','boss','tower','step1','step2','equip','click','upgrade','victory','defeat'];
// Calibrated against active signal windows in the uploaded OGGs, in decibels.
const SAMPLE_TRIM={pistol:2,rifle:-5,shotgun:-4,smg:-3,axe:-7,knife:-4,spear:16,guitar:5,bat:5,saw:-4,tower:2,boss:-2,hit:-5,death:-3,step1:-2,step2:0,equip:7,click:3,upgrade:-5,victory:-6,defeat:-6};
const MUSIC_TRIM={wastelands:1,lost:.62,freezer:.58,awestruck:.75};
function calibrateSample(key,buffer){
 if(!Object.hasOwn(SAMPLE_TRIM,key))return buffer;
 const gain=10**(SAMPLE_TRIM[key]/20),knee=.65,headroom=.25;
 for(let channel=0;channel<buffer.numberOfChannels;channel++){
  const data=buffer.getChannelData(channel);
  for(let i=0;i<data.length;i++){
   const value=data[i]*gain,magnitude=Math.abs(value);
   data[i]=magnitude<=knee?value:Math.sign(value)*(knee+headroom*(1-Math.exp(-(magnitude-knee)/headroom)));
  }
 }
 return buffer;
}
export class BattleAudio{
 constructor(){this.ctx=null;this.effects=false;this.ambient=false;this.music=false;this.volume=.65;this.ambientVolume=.25;this.musicVolume=.30;this.musicSource=null;this.musicBuffer=null;this.voices=new Set();this.map='outpost';this.ambience=null;this.buffers=new Map();this.loading=new Map();this.failed=new Set();this.musicEpoch=0;this.track=null;this.boss=false;this.closed=false;this.stepTime=0;this.stepIndex=0;this.result='playing';this.lastHit=0;this.lastDeath=0;this.sampleCount=0}
 async ready(){if(!this.ctx){const AC=window.AudioContext||window.webkitAudioContext;if(!AC)throw Error('오디오 미지원');this.ctx=new AC();const c=this.ctx;this.fxBus=c.createGain();this.bgBus=c.createGain();this.musicBus=c.createGain();this.fxBus.connect(c.destination);this.bgBus.connect(c.destination);this.musicBus.connect(c.destination);this.noise=c.createBuffer(1,c.sampleRate*2,c.sampleRate);const a=this.noise.getChannelData(0);let seed=123456;for(let i=0;i<a.length;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;a[i]=seed/2147483648-1}this.apply()}await this.ctx.resume()}
 apply(){if(!this.ctx)return;this.fxBus.gain.setTargetAtTime(this.effects?this.volume:0,this.ctx.currentTime,.025);this.bgBus.gain.setTargetAtTime(this.ambient?this.ambientVolume:0,this.ctx.currentTime,.08);this.musicBus.gain.setTargetAtTime(this.music?this.musicVolume*(MUSIC_TRIM[this.track]||1):0,this.ctx.currentTime,.08)}
 async toggle(channel){await this.ready();this[channel]=!this[channel];if(channel==='ambient'&&this.ambient&&!this.ambience)this.startAmbient();if(channel==='effects'&&this.effects)void this.preload();if(channel==='music'){if(this.music)void this.selectMusic();else{this.musicEpoch++;this.stopMusic()}}this.apply();return this[channel]}
 setMap(map){const changed=this.map!==map;this.map=map;if(changed&&this.music)void this.selectMusic();if(this.ambience){const p={outpost:[70,110],depot:[110,146],checkpoint:[48,98]}[map]||[70,110];this.ambience.filter.frequency.setTargetAtTime(p[1],this.ctx.currentTime,.4);this.ambience.osc.frequency.setTargetAtTime(p[0],this.ctx.currentTime,.4)}}
 startAmbient(){const c=this.ctx,n=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain(),osc=c.createOscillator(),og=c.createGain();n.buffer=this.noise;n.loop=true;f.type='lowpass';f.frequency.value=110;g.gain.value=.08;osc.type='sine';osc.frequency.value=70;og.gain.value=.023;n.connect(f).connect(g).connect(this.bgBus);osc.connect(og).connect(this.bgBus);n.start();osc.start();this.ambience={n,filter:f,g,osc,og};this.setMap(this.map)}
 async loadSample(key){
  if(this.closed||!this.ctx)return null;
  if(this.buffers.has(key))return this.buffers.get(key);
  if(this.failed.has(key))return null;
  if(this.loading.has(key))return this.loading.get(key);
  const task=(async()=>{try{const res=await fetch(new URL('./audio/'+key+'.ogg',import.meta.url));if(!res.ok)throw Error('HTTP '+res.status);const buffer=await this.ctx.decodeAudioData(await res.arrayBuffer());if(this.closed)return null;this.buffers.set(key,calibrateSample(key,buffer));return buffer}catch(e){this.failed.add(key);return null}finally{this.loading.delete(key)}})();
  this.loading.set(key,task);return task;
 }
 async preload(){for(let i=0;i<samples.length&&!this.closed;i+=4)await Promise.all(samples.slice(i,i+4).map(k=>this.loadSample(k)))}
 sample(key,level=.35,rate=1){
  if(!this.effects||!this.ctx||this.ctx.state!=='running'||this.closed||this.voices.size>=16)return false;
  const buffer=this.buffers.get(key);if(!buffer){void this.loadSample(key);return false}
  const n=this.ctx.createBufferSource(),gain=this.ctx.createGain();n.buffer=buffer;n.playbackRate.value=rate;gain.gain.value=level;n.connect(gain).connect(this.fxBus);const voice={n,gain};this.voices.add(voice);n.onended=()=>{n.disconnect();gain.disconnect();this.voices.delete(voice)};n.start();this.sampleCount++;return true;
 }
 stopMusic(){const old=this.musicSource;if(old){try{old.stop()}catch{}old.disconnect()}this.musicSource=null;this.track=null}
 async selectMusic(){
  const key=MUSIC_KEYS[this.boss?'boss':this.map]||MUSIC_KEYS.outpost;
  if(this.track===key&&this.musicSource)return;
  const epoch=++this.musicEpoch;
  const buffer=await this.loadSample(key);
  if(this.closed||!this.music||epoch!==this.musicEpoch)return;
  this.stopMusic();
  if(!buffer){this.startMusic();this.track='fallback:'+key;this.apply();return}
  const source=this.ctx.createBufferSource();source.buffer=buffer;source.loop=true;source.connect(this.musicBus);source.start();this.musicSource=source;this.track=key;this.apply();
 }
 update({boss=false,moving=false,result='playing',dt=0}={}){
  if(this.boss!==boss){this.boss=boss;if(this.music)void this.selectMusic()}
  if(this.result!==result){this.result=result;if(result==='victory'||result==='defeat')this.sample(result,.48)}
  if(!moving){this.stepTime=0;return}
  this.stepTime-=dt;if(dt>0&&this.stepTime<=0){this.sample('step'+(1+this.stepIndex++%2),.12);this.stepTime=.34}
 }
 ui(key='click'){this.sample(key,key==='upgrade'?.40:.24)}
 // Original 16-bar atmospheric minor-key loop, rendered once, not scheduled per frame.
 startMusic(){
  const c=this.ctx;if(!this.musicBuffer){
   const beat=.68,seconds=beat*64,sr=22050,b=c.createBuffer(1,Math.round(seconds*sr),sr),a=b.getChannelData(0);
   const chords=[[45,52,57],[41,48,53],[48,55,60],[43,50,55]],freq=n=>440*Math.pow(2,(n-69)/12);
   for(let i=0;i<a.length;i++){
    const t=i/sr,bar=Math.floor(t/(beat*4)),local=t%(beat*4),notes=chords[bar%4],u=t%beat;
    const env=Math.min(1,local/.18,(beat*4-local)/.24),pulse=Math.exp(-u*7);
    let v=0;for(const n of notes){const f=freq(n);v+=Math.sin(2*Math.PI*f*t)*.024+Math.sin(2*Math.PI*(f+.27)*t)*.011}
    const n=notes[Math.floor(local/beat)%3]+12,f=freq(n);
    v=v*env+Math.sin(2*Math.PI*f*u)*pulse*.027+Math.sin(2*Math.PI*freq(notes[0]-12)*u)*Math.exp(-u*3)*.04;
    a[i]=v*Math.min(1,t/.04,(seconds-t)/.04);
   }this.musicBuffer=b;
  }
  const source=c.createBufferSource();source.buffer=this.musicBuffer;source.loop=true;source.connect(this.musicBus);source.start();this.musicSource=source;
 }
 play(e){
  if(!this.effects||!this.ctx||this.ctx.state!=='running'||this.closed)return;
  const key=SAMPLE_KEYS[e.weapon],gun=!!e.gun,now=this.ctx.currentTime;
  const sampled=key?this.sample(key,gun?.23:.42):false;
  if(gun||!sampled)this.synth(e,sampled?.28:1);
  if(e.source!=='boss'&&e.killed&&now-this.lastDeath>.09){this.lastDeath=now;this.sample('death',.25)}
  else if(e.source!=='boss'&&now-this.lastHit>.10){this.lastHit=now;this.sample('hit',.12)}
 }
 synth(e,level=1){if(!this.effects||!this.ctx||this.ctx.state!=='running'||this.voices.size>=16)return;const c=this.ctx,t=c.currentTime,[cut,freq,dur,baseVolume]=SOUND_PROFILES[e.weapon]||SOUND_PROFILES.Rifle,vol=baseVolume*level;
 const n=c.createBufferSource(),filter=c.createBiquadFilter(),gain=c.createGain(),osc=c.createOscillator(),bass=c.createGain();n.buffer=this.noise;filter.type='lowpass';filter.frequency.setValueAtTime(cut,t);filter.frequency.exponentialRampToValueAtTime(Math.max(70,cut*.22),t+dur);gain.gain.setValueAtTime(vol,t);gain.gain.exponentialRampToValueAtTime(.001,t+dur);
 osc.type=e.weapon==='WoodenBat_Saw'?'sawtooth':e.weapon==='Guitar'?'triangle':'sine';osc.frequency.setValueAtTime(freq,t);osc.frequency.exponentialRampToValueAtTime(Math.max(25,freq*.45),t+dur);bass.gain.setValueAtTime(vol*.35,t);bass.gain.exponentialRampToValueAtTime(.001,t+dur);
 n.connect(filter).connect(gain).connect(this.fxBus);osc.connect(bass).connect(this.fxBus);const v={n,filter,gain,osc,bass};this.voices.add(v);n.onended=()=>{for(const node of Object.values(v))node.disconnect();this.voices.delete(v)};n.start(t);osc.start(t);n.stop(t+dur);osc.stop(t+dur);
 }
 report(){return{effects:this.effects,ambient:this.ambient,music:this.music,ambientVolume:this.ambientVolume,voices:this.voices.size,volume:this.volume,musicVolume:this.musicVolume,track:this.track,loaded:[...this.buffers.keys()],failed:[...this.failed],sampleCount:this.sampleCount}}
 close(){this.closed=true;this.musicEpoch++;if(!this.ctx)return;for(const v of this.voices){try{v.n.stop();v.osc?.stop()}catch{}}if(this.ambience){try{this.ambience.n.stop();this.ambience.osc.stop()}catch{}}if(this.musicSource){try{this.musicSource.stop()}catch{}this.musicSource.disconnect();this.musicSource=null}this.ctx.close().catch(()=>{})}
}
