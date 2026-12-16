// Original synthesized sound design; independent effects and ambient channels.
export const SOUND_PROFILES={
 Pistol:[2400,130,.10,.18],Rifle:[1700,105,.12,.20],Shotgun:[780,58,.22,.25],SMG:[2900,180,.065,.12],Axe:[650,75,.15,.17],Knife:[4100,270,.08,.10],Spear:[2700,160,.13,.13],Guitar:[490,95,.18,.19],WoodenBat_Barbed:[920,80,.13,.17],WoodenBat_Saw:[2300,120,.17,.15],Tower:[1100,65,.16,.17],Shockwave:[360,40,.55,.27]
};
export class BattleAudio{
 constructor(){this.ctx=null;this.effects=false;this.ambient=false;this.music=false;this.volume=.65;this.ambientVolume=.25;this.musicVolume=.30;this.musicSource=null;this.musicBuffer=null;this.voices=new Set();this.map='outpost';this.ambience=null}
 async ready(){if(!this.ctx){const AC=window.AudioContext||window.webkitAudioContext;if(!AC)throw Error('오디오 미지원');this.ctx=new AC();const c=this.ctx;this.fxBus=c.createGain();this.bgBus=c.createGain();this.musicBus=c.createGain();this.fxBus.connect(c.destination);this.bgBus.connect(c.destination);this.musicBus.connect(c.destination);this.noise=c.createBuffer(1,c.sampleRate*2,c.sampleRate);const a=this.noise.getChannelData(0);let seed=123456;for(let i=0;i<a.length;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;a[i]=seed/2147483648-1}this.apply()}await this.ctx.resume()}
 apply(){if(!this.ctx)return;this.fxBus.gain.setTargetAtTime(this.effects?this.volume:0,this.ctx.currentTime,.025);this.bgBus.gain.setTargetAtTime(this.ambient?this.ambientVolume:0,this.ctx.currentTime,.08);this.musicBus.gain.setTargetAtTime(this.music?this.musicVolume:0,this.ctx.currentTime,.08)}
 async toggle(channel){await this.ready();this[channel]=!this[channel];if(channel==='ambient'&&this.ambient&&!this.ambience)this.startAmbient();if(channel==='music'&&this.music&&!this.musicSource)this.startMusic();this.apply();return this[channel]}
 setMap(map){this.map=map;if(this.ambience){const p={outpost:[70,110],depot:[110,146],checkpoint:[48,98]}[map]||[70,110];this.ambience.filter.frequency.setTargetAtTime(p[1],this.ctx.currentTime,.4);this.ambience.osc.frequency.setTargetAtTime(p[0],this.ctx.currentTime,.4)}}
 startAmbient(){const c=this.ctx,n=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain(),osc=c.createOscillator(),og=c.createGain();n.buffer=this.noise;n.loop=true;f.type='lowpass';f.frequency.value=110;g.gain.value=.08;osc.type='sine';osc.frequency.value=70;og.gain.value=.023;n.connect(f).connect(g).connect(this.bgBus);osc.connect(og).connect(this.bgBus);n.start();osc.start();this.ambience={n,filter:f,g,osc,og};this.setMap(this.map)}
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
 play(e){if(!this.effects||!this.ctx||this.ctx.state!=='running'||this.voices.size>=16)return;const c=this.ctx,t=c.currentTime,[cut,freq,dur,vol]=SOUND_PROFILES[e.weapon]||SOUND_PROFILES.Rifle;
 const n=c.createBufferSource(),filter=c.createBiquadFilter(),gain=c.createGain(),osc=c.createOscillator(),bass=c.createGain();n.buffer=this.noise;filter.type='lowpass';filter.frequency.setValueAtTime(cut,t);filter.frequency.exponentialRampToValueAtTime(Math.max(70,cut*.22),t+dur);gain.gain.setValueAtTime(vol,t);gain.gain.exponentialRampToValueAtTime(.001,t+dur);
 osc.type=e.weapon==='WoodenBat_Saw'?'sawtooth':e.weapon==='Guitar'?'triangle':'sine';osc.frequency.setValueAtTime(freq,t);osc.frequency.exponentialRampToValueAtTime(Math.max(25,freq*.45),t+dur);bass.gain.setValueAtTime(vol*.35,t);bass.gain.exponentialRampToValueAtTime(.001,t+dur);
 n.connect(filter).connect(gain).connect(this.fxBus);osc.connect(bass).connect(this.fxBus);const v={n,filter,gain,osc,bass};this.voices.add(v);n.onended=()=>{for(const node of Object.values(v))node.disconnect();this.voices.delete(v)};n.start(t);osc.start(t);n.stop(t+dur);osc.stop(t+dur);
 }
 report(){return{effects:this.effects,ambient:this.ambient,music:this.music,ambientVolume:this.ambientVolume,voices:this.voices.size,volume:this.volume,musicVolume:this.musicVolume}}
 close(){if(!this.ctx)return;for(const v of this.voices){try{v.n.stop();v.osc.stop()}catch{}}if(this.ambience){try{this.ambience.n.stop();this.ambience.osc.stop()}catch{}}if(this.musicSource){try{this.musicSource.stop()}catch{}this.musicSource.disconnect();this.musicSource=null}this.ctx.close().catch(()=>{})}
}
