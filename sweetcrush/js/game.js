
const VFX_META={"gem_burst_blue":{"frames":20,"cell":96,"cols":8,"fps":30},"match_pop_pink":{"frames":16,"cell":96,"cols":8,"fps":30},"star_burst_gold":{"frames":24,"cell":96,"cols":8,"fps":30},"confetti_burst_01":{"frames":36,"cell":128,"cols":8,"fps":30},"ring_shockwave_white":{"frames":16,"cell":96,"cols":8,"fps":30},"emote_heart":{"frames":30,"cell":96,"cols":8,"fps":30}};
const art=Object.fromEntries(Object.entries(ASSET_IMAGES).map(([k,src])=>{const im=new Image();im.src=src;return [k,im]}));
const artReady=k=>art[k]&&art[k].complete&&art[k].naturalWidth>0;
/* -------------------- 1. Web Audio API 사운드 & 클래식 오르골 BGM 엔진 -------------------- */
class SoundEngine {
  constructor() {
    this.ctx = null;
    this.sfxMuted = false;
    this.bgmMuted = false;
    this.bgmRunning = false;
    this.bgmTimer = null;
    this.bgmStep = 0;
    this.bgmTrack=2;this.music=null;this.buffers={};this.loadingSamples=false;this.voices=new Set();this.lastSfx={};this.unlocked=false;
  }

  init() {
    try {
      this.unlocked=true;
      if (!this.ctx) {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        if (AudioContext) {
          this.ctx = new AudioContext();
        }
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      this.loadSamples();
      if (!this.bgmMuted && !this.bgmRunning) {
        this.startBGM();
      }
    } catch (e) {
      // 오디오 초기화 실패 시에도 게임 진행이 멈추지 않도록 안전하게 무시
    }
  }

  toggleSFX() {
    this.sfxMuted = !this.sfxMuted;
    if(this.sfxMuted)this.stopSamples();
    return this.sfxMuted;
  }

  toggleBGM() {
    this.bgmMuted = !this.bgmMuted;
    if (this.bgmMuted) {
      this.stopBGM();
    } else {
      this.init();
      this.startBGM();
    }
    return this.bgmMuted;
  }

  startBGM(){
    if(this.bgmMuted||this.bgmRunning||!this.unlocked)return;
    if(!this.music){this.music=new Audio(ASSET_BGM[this.bgmTrack]);this.music.loop=true;this.music.volume=.23;}
    this.bgmRunning=true;const current=this.music;current.play().catch(()=>{if(this.music===current)this.bgmRunning=false;});
  }
  stopBGM(){this.bgmRunning=false;if(this.music)this.music.pause();}
  selectStageMusic(stage){const track=[2,0,1,3][Math.floor((stage-1)/2)%4];if(track===this.bgmTrack)return;this.stopBGM();this.music=null;this.bgmTrack=track;this.startBGM();}
  loadSamples(){if(!this.ctx||this.loadingSamples)return;this.loadingSamples=true;
    for(const [key,uri] of Object.entries(ASSET_SFX)){try{const bytes=Uint8Array.from(atob(uri.split(',')[1]),c=>c.charCodeAt(0));this.ctx.decodeAudioData(bytes.buffer).then(buf=>{this.buffers[key]=buf;}).catch(()=>{});}catch(e){}}
  }
  stopSamples(){for(const voice of this.voices){try{voice.stop()}catch(e){}}this.voices.clear();}
  sample(key,rate=1,volume=.32){
    if(this.sfxMuted||bonusSkipRequested)return true;
    if(!this.ctx||!this.buffers[key])return false;
    const now=this.ctx.currentTime;if(now-(this.lastSfx[key]??-10)<.055||this.voices.size>=8)return true;this.lastSfx[key]=now;
    try{const src=this.ctx.createBufferSource(),gain=this.ctx.createGain();src.buffer=this.buffers[key];src.playbackRate.value=rate;gain.gain.value=volume;src.connect(gain);gain.connect(this.ctx.destination);this.voices.add(src);src.onended=()=>{this.voices.delete(src);src.disconnect();gain.disconnect();};src.start();return true;}catch(e){return false;}
  }

  playMusicBoxNote(freq, volume = 0.045, releaseTime = 1.1) {
    if (!this.ctx || this.bgmMuted) return;
    try {
      const now = this.ctx.currentTime;
      const osc1 = this.ctx.createOscillator();
      const osc2 = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();

      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(freq, now);

      osc2.type = 'triangle';
      osc2.frequency.setValueAtTime(freq * 2, now);

      const subGain = this.ctx.createGain();
      subGain.gain.setValueAtTime(0.18, now);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1100, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(volume, now + 0.035);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + releaseTime);

      osc1.connect(filter);
      osc2.connect(subGain);
      subGain.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);

      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + releaseTime + 0.05);
      osc2.stop(now + releaseTime + 0.05);
    } catch (e) {}
  }

  playTone(freq, type = 'sine', duration = 0.15, vol = 0.2, delay = 0, slideTo = null) {
    if (this.sfxMuted || bonusSkipRequested) return;
    this.init();
    if (!this.ctx) return;

    try {
      const now = this.ctx.currentTime + delay;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (slideTo) {
        osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
      }

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(vol, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      osc.stop(now + duration + 0.02);
    } catch (e) {}
  }

  playSwap() {
    if(this.sample("swap"))return;
    this.playTone(320, 'sine', 0.12, 0.15, 0, 520);
  }

  playInvalid() {
    if(this.sample("invalid"))return;
    this.playTone(240, 'triangle', 0.14, 0.15, 0, 160);
  }

  playPop(combo = 1) {
    if(this.sample("pop",Math.min(1.85,1+.10*(combo-1)),.40))return;
    const scale = [523.25, 587.33, 659.25, 698.46, 783.99, 880.00, 987.77, 1046.50, 1174.66];
    const idx = Math.min(combo - 1, scale.length - 1);
    const baseFreq = scale[Math.max(0, idx)];
    this.playTone(baseFreq, 'sine', 0.16, 0.22, 0, baseFreq * 1.25);
    this.playTone(baseFreq * 1.5, 'triangle', 0.12, 0.1, 0.03);
  }

  playSpecialCreate() {
    if(this.sample("special"))return;
    const notes = [659.25, 880, 1174.66, 1567.98, 2093.00];
    notes.forEach((f, i) => {
      this.playTone(f, 'sine', 0.26, 0.18, i * 0.055);
      this.playTone(f * 0.5, 'triangle', 0.22, 0.1, i * 0.055);
    });
  }

  playExplosion() {
    if(this.sample("explosion"))return;
    this.playTone(180, 'sawtooth', 0.42, 0.25, 0, 45);
    this.playTone(420, 'square', 0.3, 0.15, 0.02, 90);
  }

  playColorBeam() {
    if(this.sample("beam"))return;
    const notes = [440, 554.37, 659.25, 880, 1108.73, 1318.51];
    notes.forEach((f, i) => {
      this.playTone(f, 'sine', 0.22, 0.14, i * 0.045, f * 1.15);
    });
  }

  playFish() {
    if(this.sample("fish"))return;
    this.playTone(440, 'sine', 0.35, 0.18, 0, 880);
    this.playTone(660, 'triangle', 0.3, 0.12, 0.1, 1100);
  }

  playCrunch() {
    if(this.sample("crunch"))return;
    this.playTone(260, 'square', 0.09, 0.14, 0, 110);
  }

  playBooster() {
    if(this.sample("booster"))return;
    this.playTone(523.25, 'sine', 0.1, 0.2, 0);
    this.playTone(783.99, 'sine', 0.2, 0.2, 0.08);
  }

  playWin() {
    if(this.sample("win"))return;
    const melody = [523.25, 659.25, 783.99, 1046.50, 783.99, 1046.50];
    const times = [0, 0.12, 0.24, 0.36, 0.52, 0.66];
    melody.forEach((f, i) => {
      this.playTone(f, 'triangle', 0.28, 0.24, times[i]);
    });
  }

  playLose() {
    if(this.sample("lose"))return;
    const melody = [440, 392, 349.23, 293.66];
    melody.forEach((f, i) => {
      this.playTone(f, 'sawtooth', 0.28, 0.14, i * 0.18);
    });
  }
}

const sound = new SoundEngine();

/* -------------------- 2. 스테이지 및 캔디 상수 정의 -------------------- */
const ROWS = 8;
const COLS = 8;

const CANDY_TYPES = [
  { id: 0, name: '딸기 젤리빈', main: '#ff3b6b', light: '#ff9eb5', dark: '#9e1035', rim: '#ffd6e0', shape: 'berryDrop' },
  { id: 1, name: '오렌지 드롭', main: '#ff8c1a', light: '#ffd49e', dark: '#a84800', rim: '#fff0d6', shape: 'hexJewel' },
  { id: 2, name: '레몬 사탕',   main: '#ffd000', light: '#fff6b3', dark: '#a67600', rim: '#ffffe0', shape: 'starPill' },
  { id: 3, name: '청포도 구미', main: '#25c452', light: '#a3f5ba', dark: '#0f6e29', rim: '#e0ffea', shape: 'cushionSquare' },
  { id: 4, name: '소다 롤리팝', main: '#2596ff', light: '#a8d8ff', dark: '#0b4d8c', rim: '#e0f2ff', shape: 'teardropGem' },
  { id: 5, name: '포도 하트',   main: '#9d4edd', light: '#e4b8ff', dark: '#52148c', rim: '#f5e3ff', shape: 'diamondOval' }
];

const SPECIAL = {
  NONE: 'none',
  STRIPED_H: 'striped_h',
  STRIPED_V: 'striped_v',
  WRAPPED: 'wrapped',
  FISH: 'fish',
  COLOR_BOMB: 'color_bomb', WHEEL: 'wheel'
};

const STAGES = [
  {
    id: 1,
    name: '딸기 초원 입구',
    moves: 18,
    goalType: 'score',
    goalTarget: 1500,
    starScores: [1500, 2600, 3800],
    colorsCount: 5,
    jellyPattern: 'none',
    frostingPattern: 'none'
  },
  {
    id: 2,
    name: '젤리 연못 다리',
    moves: 22,
    goalType: 'jelly',
    starScores: [2000, 3400, 4800],
    colorsCount: 5,
    jellyPattern: 'center4x4',
    frostingPattern: 'none'
  },
  {
    id: 3,
    name: '크림 쿠키 언덕',
    moves: 24,
    goalType: 'jelly',
    starScores: [2500, 4000, 5500],
    colorsCount: 5,
    jellyPattern: 'checker',
    frostingPattern: 'corners'
  },
  {
    id: 4,
    name: '젤리물고기 호수',
    moves: 22,
    goalType: 'jelly',
    starScores: [2800, 4500, 6200],
    colorsCount: 5,
    jellyPattern: 'ring',
    frostingPattern: 'crossCenter'
  },
  {
    id: 5,
    name: '무지개 폭포 광장',
    moves: 25,
    goalType: 'score',
    goalTarget: 5500,
    starScores: [5500, 7500, 9800],
    colorsCount: 6,
    jellyPattern: 'none',
    frostingPattern: 'sidePillars'
  },
  {
    id: 6,
    name: '이중 젤리 성벽',
    moves: 26,
    goalType: 'jelly',
    starScores: [3500, 5400, 7500],
    colorsCount: 6,
    jellyPattern: 'doubleCenter',
    frostingPattern: 'boxFrame'
  },
  {
    id: 7,
    name: '슈가 크리스탈 동굴',
    moves: 26,
    goalType: 'jelly',
    starScores: [4200, 6500, 8800],
    colorsCount: 5,
    jellyPattern: 'fullSingle',
    frostingPattern: 'diamonds'
  },
  {
    id: 8,
    name: '달콤 왕국 관문',
    moves: 33,
    goalType: 'jelly',
    starScores: [5000, 7800, 10500],
    colorsCount: 5,
    jellyPattern: 'doubleChecker',
    frostingPattern: 'fortress'
  }
];

STAGES.push(...[{"id": 9, "name": "머랭 과자 공방", "moves": 30, "goalType": "jelly", "starScores": [4000, 6500, 9500], "colorsCount": 5, "jellyPattern": "center4x4", "frostingPattern": "none", "gimmick": "meringue"}, {"id": 10, "name": "감초 미로", "moves": 30, "goalType": "jelly", "starScores": [4000, 6500, 9500], "colorsCount": 5, "jellyPattern": "center4x4", "frostingPattern": "none", "gimmick": "licorice"}, {"id": 11, "name": "초콜릿 정원", "moves": 30, "goalType": "jelly", "starScores": [4000, 6500, 9500], "colorsCount": 5, "jellyPattern": "center4x4", "frostingPattern": "none", "gimmick": "chocolate"}, {"id": 12, "name": "카멜레온 마을", "moves": 30, "goalType": "jelly", "starScores": [4000, 6500, 9500], "colorsCount": 5, "jellyPattern": "ring", "frostingPattern": "none", "gimmick": "chameleon"}, {"id": 13, "name": "미스터리 캔디 상점", "moves": 30, "goalType": "jelly", "starScores": [4000, 6500, 9500], "colorsCount": 6, "jellyPattern": "ring", "frostingPattern": "none", "gimmick": "mystery"}, {"id": 14, "name": "캔디폭탄 시계탑", "moves": 30, "goalType": "jelly", "starScores": [4000, 6500, 9500], "colorsCount": 6, "jellyPattern": "ring", "frostingPattern": "none", "gimmick": "timer"}, {"id": 15, "name": "코코넛휠 길목", "moves": 34, "goalType": "jelly", "starScores": [4000, 6500, 9500], "colorsCount": 6, "jellyPattern": "ring", "frostingPattern": "none", "gimmick": "wheel"}, {"id": 16, "name": "초콜릿 기계 왕국", "moves": 34, "goalType": "jelly", "starScores": [4000, 6500, 9500], "colorsCount": 6, "jellyPattern": "ring", "frostingPattern": "none", "gimmick": "machine"}]);

// 20 chapters × 50 stages. Layout seeds are stable across retries.
const CHAPTER_NAMES=['딸기 초원','젤리 연못','쿠키 언덕','소다 해변','초콜릿 숲','마카롱 마을','별사탕 계곡','레몬 정원','푸딩 호수','솜사탕 하늘','크림 성벽','포도 동굴','무지개 폭포','캔디 기차역','카라멜 사막','민트 빙하','롤리팝 섬','달빛 베이커리','슈가 왕국','달콤한 궁전'];
const GIMMICK_NAMES={meringue:'머랭',licorice:'감초',chocolate:'초콜릿',chameleon:'카멜레온',mystery:'미스터리',timer:'캔디폭탄',wheel:'코코넛휠',machine:'초콜릿 기계'};
function stageRng(seed){return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};}
function buildStage(id,salt=0){
 const chapter=Math.floor((id-1)/50), step=(id-1)%50+1, rng=stageRng((Math.imul(id,2654435761)+Math.imul(salt,2246822519))>>>0), boss=step===50, hard=step%10===0;
 const tier=Math.min(5,Math.floor((id-17)/150)), scoreGoal=step%5===1&&!boss;
 const kinds=Object.keys(GIMMICK_NAMES), first=kinds[Math.floor(rng()*kinds.length)], second=kinds.filter(k=>k!==first&&!(first==='machine'&&k==='chocolate')&&!(first==='chocolate'&&k==='machine'));
 const gimmicks=step%5===2?[]:[first];if((hard||chapter>=2&&rng()<.48)&&gimmicks.length)gimmicks.push(second[Math.floor(rng()*second.length)]);
 const colorsCount=id<80?5:(step%5===2?5:6);
 const moves=Math.min(39,Math.max(24,29+tier+(boss?3:hard?2:0)+Math.floor(rng()*5)-2));
 const target=2200+tier*550+(hard?700:0)+Math.floor(rng()*8)*150;
 const all=Array.from({length:64},(_,i)=>i);for(let i=63;i>0;i--){const j=Math.floor(rng()*(i+1));[all[i],all[j]]=[all[j],all[i]];}
 const obstacles=[], tags=[], locks=[], jellies=[];let cursor=0;const take=()=>{const n=all[cursor++];return [Math.floor(n/8),n%8];};
 for(const kind of gimmicks){
   const count=kind==='wheel'?1:kind==='machine'?1:2+Math.floor(tier/3)+(hard?1:0);
   for(let i=0;i<count;i++){const [r,c]=take();if(['meringue','licorice','chocolate','machine'].includes(kind))obstacles.push([r,c,kind,kind==='meringue'?Math.min(5,2+Math.floor(rng()*(2+tier))):1]);else tags.push([r,c,kind,kind==='timer'?Math.max(13,19-Math.floor(tier/2)+Math.floor(rng()*5)):0]);}
   if(kind==='machine'){const [r,c]=take();obstacles.push([r,c,'chocolate',1]);}
   if(kind==='licorice')for(let i=0;i<2;i++)locks.push(take());
 }
 const nJelly=scoreGoal?0:Math.min(40,14+tier*3+(boss?8:hard?4:0)+Math.floor(rng()*7));
 const blocked=new Set(obstacles.filter(x=>x[2]==='machine').map(x=>x[0]*8+x[1]));
 const jellyOrder=all.filter(i=>!blocked.has(i));for(let i=jellyOrder.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[jellyOrder[i],jellyOrder[j]]=[jellyOrder[j],jellyOrder[i]];}
 for(const n of jellyOrder.slice(0,nJelly))jellies.push([Math.floor(n/8),n%8,rng()<(tier*.065+(hard?.12:0))?2:1]);
 const base=scoreGoal?target:2500+tier*550+(hard?600:0);
 return {id,name:CHAPTER_NAMES[chapter]+' '+step+(boss?' · 챕터 관문':hard?' · 도전':''),moves,goalType:scoreGoal?'score':'jelly',goalTarget:target,starScores:[base,Math.round(base*1.6),Math.round(base*2.2)],colorsCount,jellyPattern:'none',frostingPattern:'none',gimmicks,layout:{obstacles,tags,locks,jellies}};
}
const generatedLayouts=new Set();
for(let id=17;id<=1000;id++){let stage,salt=0,key;do{stage=buildStage(id,salt++);key=JSON.stringify(stage.layout);}while(generatedLayouts.has(key));generatedLayouts.add(key);STAGES.push(globalThis.R2Shapes.pilot(stage));}
for(let i=0;i<50;i++)STAGES[i]=R2Shapes.campaignStage(STAGES[i]);
for(let i=50;i<200;i++)STAGES[i]=R2Shapes.midCampaign(STAGES[i]);
for(let i=200;i<500;i++)STAGES[i]=R2Shapes.lateCampaign(STAGES[i]);
for(let i=500;i<750;i++)STAGES[i]=R2Shapes.expertCampaign(STAGES[i]);
for(let i=750;i<1000;i++)STAGES[i]=R2Shapes.finalCampaign(STAGES[i]);
for(let i=0;i<1000;i++)STAGES[i]=R2Shapes.balanceStage(STAGES[i]);
const BOOSTER_INFO={
 hammer:{stage:3,name:'롤리팝 해머',icon:'🔨',text:'해머를 선택하고 캔디 또는 제거 가능한 장애물을 터치하면 한 칸을 공격해요. 이동 횟수는 소모하지 않아요.'},
 switch:{stage:5,name:'맘대로 바꾸기',icon:'🔄',text:'서로 붙어 있는 캔디 두 개를 매치가 없어도 교환할 수 있어요. 잠긴 캔디는 교환할 수 없어요.'},
 bomb:{stage:8,name:'컬러폭탄',icon:'🪩',text:'일반 캔디를 컬러폭탄으로 바꿔요. 옆의 색상 캔디와 교환하면 같은 색을 모두 제거해요.'},
 ufo:{stage:9,name:'UFO',icon:'🛸',text:'버튼을 누르면 최대 3곳에 포장 캔디 폭발을 일으켜요.'},
 wheel:{stage:15,name:'코코넛휠',icon:'🥥',text:'캔디 하나를 코코넛휠로 바꾼 뒤 옆 캔디와 교환하면 이동 방향으로 특수 효과가 발동해요.'}
};
const SAVE_KEY='sweet-crush-r2-y10-legacy-test';
let storageOK=true;
function loadCampaign(){
 const d={highest:1,bestCombo:0,cleared:{},granted:{},seen:{},inventory:Object.fromEntries(Object.keys(BOOSTER_INFO).map(k=>[k,0]))};
 try{const x=JSON.parse(localStorage.getItem(SAVE_KEY)||'null');if(x&&typeof x==='object'){
  d.highest=Math.max(1,Math.min(1000000000,Math.floor(Number(x.highest)||1)));
  d.bestCombo=Number.isSafeInteger(x.bestCombo)&&x.bestCombo>=0?x.bestCombo:0;
  for(const k of Object.keys(BOOSTER_INFO)){if(x.granted?.[k]===true){d.granted[k]=true;d.seen[k]=x.seen?.[k]===true;d.inventory[k]=Math.max(0,Math.min(99999,Math.floor(Number(x.inventory?.[k])||0)));}}
  for(const [k,v] of Object.entries(x.cleared||{})){if(Number(k)>=1&&Number(k)<=d.highest&&v&&Number.isFinite(v.score))d.cleared[k]={score:Math.max(0,v.score),stars:Math.max(1,Math.min(3,Math.floor(v.stars)||1))};}
 }}catch(e){storageOK=false;}return d;
}
let campaign=loadCampaign();
let boosters=campaign.inventory;
function saveCampaign(){try{localStorage.setItem(SAVE_KEY,JSON.stringify(campaign));storageOK=true;}catch(e){storageOK=false;}updateCampaignTitle();}
function updateCampaignTitle(){const record=document.getElementById('title-best-combo');if(record)record.textContent=campaign.bestCombo;const el=document.getElementById('btn-start-game');if(el)el.textContent=campaign.highest===1&&!campaign.cleared[1]?'▶ 게임 시작 (1탄)':'▶ '+campaign.highest+'탄 이어하기';const info=document.getElementById('campaign-info');if(info)info.textContent='클리어 '+Object.keys(campaign.cleared).length+' / 1,000 · '+(storageOK?'Google 계정 자동 저장':'저장 불가 · 새로고침 전 확인하세요');}
function grantBoosters(stage){let changed=false;for(const [k,v] of Object.entries(BOOSTER_INFO)){if(stage>=v.stage&&!campaign.granted[k]){campaign.granted[k]=true;campaign.inventory[k]+=5;changed=true;}}if(changed)saveCampaign();}
function recordClear(stars){const id=currentStage.id, old=campaign.cleared[id];campaign.cleared[id]={score:Math.max(score,old?.score||0),stars:Math.max(stars,old?.stars||0)};campaign.highest=Math.max(campaign.highest,Math.min(1000000000,id+1));saveCampaign();}

/* -------------------- 3. 게임 상태 및 캔버스 엔진 -------------------- */
const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');

let cellSize = 44;
let board = [];
let jellyGrid = [];
let frostingGrid = [];

function getStage(id){return Number.isSafeInteger(id)&&id>=1&&id<=1000000000?(id<=1000?STAGES[id-1]:R2Shapes.endlessStage(id)):null;}
let currentStage = STAGES[0];
let score = 0;
let movesLeft = 20;
let comboCount = 0;
let stageBestCombo = 0;
let bestComboAtStart = campaign.bestCombo;
function updateComboHUD(bump=false){
  const current=document.getElementById('hud-combo');
  current.textContent=comboCount;
  document.getElementById('hud-combo-mult').textContent='×'+Math.max(1,comboCount);
  document.getElementById('hud-combo-label').textContent=isBonusMode?'보너스 콤보':'현재 콤보';
  document.getElementById('hud-stage-combo').textContent=stageBestCombo;
  document.getElementById('hud-best-combo').textContent=campaign.bestCombo;
  current.parentElement.dataset.hot=String(comboCount>=2);
  if(bump&&!bonusSkipRequested){current.classList.remove('combo-bump');void current.offsetWidth;current.classList.add('combo-bump');}
  else if(!comboCount||bonusSkipRequested)current.classList.remove('combo-bump');
}
function recordCombo(){
  stageBestCombo=Math.max(stageBestCombo,comboCount);
  if(comboCount>campaign.bestCombo){campaign.bestCombo=comboCount;saveCampaign();}
  updateComboHUD(true);
}
let isBusy = false;
let gameOver = false;

let selectedCell = null;
const FISH_DOUBLE_TAP_MS = 420;
let lastFishTap = null;
let fishTapCandidate = null;
let dragStartCell = null;
let dragStartPos = null;
let dragPreview = null; // { from: {r,c}, to: {r,c}, ratio: 0..1, dir: 'up'|'down'|'left'|'right' }
let isBonusMode = false;
let clearScore = null;
let clearMoves = 0;
let bonusBatch = null; // identity-based tracking survives gravity and portals
let bonusPhase = "idle"; // placing → volley → settle
function showClearCelebration(){
  const detail=document.getElementById('clear-detail');
  detail.replaceChildren();
  if(clearMoves>0){
    detail.append('남은 이동 ');
    const count=document.createElement('strong');count.textContent=clearMoves+'회';detail.append(count,'를');
    detail.append(document.createElement('br'),'달콤한 보너스 점수로 바꿔요!');
  }else{detail.textContent='마지막 이동까지 멋지게 성공했어요!';}
  document.getElementById('clear-celebration').hidden=false;
  sound.playSpecialCreate();
}
function hideClearCelebration(){document.getElementById('clear-celebration').hidden=true;}
function updateClearHUD(){
  const cleared=clearScore!==null;
  document.getElementById('hud-goal-box').classList.toggle('goal-cleared',cleared);
  if(cleared){document.getElementById('hud-goal-label').textContent='목표 달성';document.getElementById('hud-goal-value').textContent='클리어! ✓';}
  if(isBonusMode&&cleared&&clearMoves>0){
    document.getElementById('bonus-earned').textContent='추가 점수 +'+Math.max(0,score-clearScore).toLocaleString();
    const pending=bonusBatch===null?null:liveBonusCandies().length;
    document.getElementById('bonus-status').textContent=bonusSkipRequested?'모든 보너스 점수를 계산 중':bonusPhase==='placing'?'특수 캔디 변환 중 · '+movesLeft+'회 남음':pending===null?'특수 캔디 '+clearMoves+'개 배치 준비':pending>0?'남은 보너스 캔디 '+pending+'개 · 연속 폭발':'마지막 보너스 연쇄 정산 중!';
  }
}
const bonusDelayScale = () => bonusPhase === "volley" ? .20 : bonusPhase === "settle" ? .48 : 1;
let bonusSkipRequested = false;
const bonusWaiters = new Set();
// 렌더링 프레임 수나 스킵 여부가 게임 판정용 난수에 영향을 주지 않도록 분리.
let visualSeed = (Math.random() * 0x100000000) >>> 0 || 1;
function visualRandom() {
  visualSeed ^= visualSeed << 13;
  visualSeed ^= visualSeed >>> 17;
  visualSeed ^= visualSeed << 5;
  return (visualSeed >>> 0) / 0x100000000;
}
let activeBooster = null;
let obstacleKind = [], lockGrid = [], secondBlasts = [], bombFailed = false;
let boardMask = null;
let missionStats={colors:Array(6).fill(0),made:0,activated:0,locks:0,delivery:0,portal:0,chest:0,charge:0};
let chargeGrid=[],chargingCell=null;
function isCharger(r,c){return frostingGrid[r]?.[c]>0&&obstacleAt(r,c)==='charger';}
function charged(r,c){const q=chargeGrid[r]?.[c];return isCharger(r,c)&&!!q&&q.n>=q.max;}
function chargeNeighbors(r,c){if(isBonusMode)return;for(const [a,b] of neighbors(r,c)){const q=chargeGrid[a]?.[b];if(q&&isCharger(a,b)&&q!==chargingCell&&q.n<q.max){q.n++;if(q.n===q.max)spawnFloatingText(b,a,'충전 완료!','#ffe787',18);}}}
function missionRemove(candy){if(!currentStage.goals||isBonusMode||!candy)return;if(candy.color>=0)missionStats.colors[candy.color]++;const key=currentStage.goals.find(g=>g.type==='key');if(key&&missionStats.colors[key.color]>=key.target){for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++)if(lockGrid[r][c]===2){lockGrid[r][c]=0;spawnParticles(c,r,'#ffd000',12);globalThis.R2Event?.({kind:'obstacle',n:1},false);}}}
function missionActivate(spec){if(currentStage.goals&&!isBonusMode&&spec!==SPECIAL.NONE)missionStats.activated++;}
function missionConsume(r,c){const b=board[r][c];if(b){missionRemove(b);missionActivate(b.special);if(b.color>=0)chargeNeighbors(r,c);}board[r][c]=null;}

const inBounds = (r,c) => r>=0&&r<ROWS&&c>=0&&c<COLS;
const inside = (r,c) => inBounds(r,c)&&(!boardMask||boardMask[r][c]==='1');
const neighbors = (r,c) => [[r-1,c],[r+1,c],[r,c-1],[r,c+1]].filter(([a,b])=>inside(a,b));
function collectDeliveries(){let n=0;for(const [r,c] of currentStage.exits||[]){if(board[r][c]?.ingredient&&!lockGrid[r][c]){board[r][c]=null;n++;if(!isBonusMode){missionStats.delivery++;score+=300;spawnParticles(c,r,'#ffd2a3',14);}}}if(n)updateHUD();return n;}
function rotateBelts(){let changed=false;for(const path of currentStage.belts||[]){if(path.some(([r,c])=>!inside(r,c)||!board[r][c]||lockGrid[r][c]||frostingGrid[r][c]))continue;const items=path.map(([r,c])=>board[r][c]);path.forEach(([r,c],i)=>{const b=items[(i+items.length-1)%items.length];board[r][c]=b;b.targetX=c;b.targetY=r;});changed=true;}return changed;}
function putObstacle(r,c,kind,hp=1){obstacleKind[r][c]=kind;frostingGrid[r][c]=hp;board[r][c]=null;lockGrid[r][c]=0;}
function obstacleAt(r,c){return obstacleKind[r]?.[c]||'meringue';}
function applyExtraGimmick(){
 if(currentStage.layout){const l=currentStage.layout;
  for(const [r,c,k,h] of l.obstacles)putObstacle(r,c,k,h);
  for(const [r,c] of l.locks)lockGrid[r][c]=1;for(const [r,c] of currentStage.keyLocks||[])lockGrid[r][c]=2;
  for(const [r,c,k,n] of l.tags){const b=board[r][c];if(!b)continue;if(k==='wheel')board[r][c]=createCandy(-1,SPECIAL.WHEEL,r,c);else if(k==='striped_h'||k==='striped_v')b.special=k;else if(k==='timer')b.timer=n;else b[k]=true;}
  return;
 }
 const kind=currentStage.gimmick;
 if(kind==='meringue') [[2,2,2],[2,5,3],[5,2,4],[5,5,5]].forEach(([r,c,h])=>putObstacle(r,c,'meringue',h));
 if(kind==='licorice') {[[2,3],[5,4],[3,5],[4,2]].forEach(([r,c])=>putObstacle(r,c,'licorice'));[[3,3],[4,4],[2,5],[5,2]].forEach(([r,c])=>lockGrid[r][c]=1);}
 if(kind==='chocolate'||kind==='machine') {[[1,2],[6,5]].forEach(([r,c])=>putObstacle(r,c,'chocolate'));if(kind==='machine') [[1,5],[6,2]].forEach(([r,c])=>{putObstacle(r,c,'machine');jellyGrid[r][c]=0;});}
 if(kind==='chameleon'||kind==='mystery'||kind==='timer') [[2,2],[2,5],[5,2],[5,5]].forEach(([r,c],i)=>{const b=board[r][c];if(kind==='timer')b.timer=14+i*2;else b[kind]=true;});
 if(kind==='wheel') [[3,3],[4,4]].forEach(([r,c])=>board[r][c]=createCandy(-1,SPECIAL.WHEEL,r,c));
}
let chocolateTurn=0, chocolateHitThisMove=false;
function hitObstacle(r,c){
 if(frostingGrid[r][c]<=0||['machine','charger'].includes(obstacleAt(r,c)))return false;
 const chest=obstacleAt(r,c)==='chest';
 if(obstacleAt(r,c)==='chocolate')chocolateHitThisMove=true;
 frostingGrid[r][c]--;globalThis.R2Event?.({kind:'obstacle',n:1},isBonusMode);score+=80;sound.playCrunch();spawnParticles(c,r,obstacleAt(r,c)==='chocolate'?'#9c583b':'#e6ccb2',10);
 if(!frostingGrid[r][c]){obstacleKind[r][c]=null;if(chest&&!isBonusMode){missionStats.chest++;score+=200;spawnFloatingText(c,r,'보물 개방!','#ffda76',20);}}return true;
}
function areaCells(r,c,rad){const cells=[];for(let a=r-rad;a<=r+rad;a++)for(let b=c-rad;b<=c+rad;b++)if(inside(a,b))cells.push({r:a,c:b});return cells;}
function growChocolate(from){
 const cells=[];for(const {r,c} of from)for(const [a,b] of neighbors(r,c))if(board[a][b]&&!lockGrid[a][b]&&board[a][b].special===SPECIAL.NONE&&!board[a][b].timer&&!board[a][b].ingredient)cells.push({r:a,c:b});
 if(cells.length){const p=cells[Math.floor(Math.random()*cells.length)];putObstacle(p.r,p.c,'chocolate');spawnParticles(p.c,p.r,'#a96b46',10);}
}
async function advanceGimmicks(){
 const chocolates=[], machines=[];let changed=false;
 for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++){
  const b=board[r][c];if(b?.timer!=null){b.timer--;if(b.timer<=0)bombFailed=true;}
  if(b?.chameleon){b.color=(b.color+1+Math.floor(Math.random()*(currentStage.colorsCount-1)))%currentStage.colorsCount;changed=true;}
  if(frostingGrid[r][c]>0){if(obstacleAt(r,c)==='chocolate')chocolates.push({r,c});if(obstacleAt(r,c)==='machine')machines.push({r,c});}
 }
 if(bombFailed)return;
 chocolateTurn++;
 if(!chocolateHitThisMove)growChocolate(chocolates);
 if(chocolateTurn%3===0)for(const m of machines)growChocolate([m]);
 chocolateHitThisMove=false;
 if(rotateBelts()){changed=true;await delay(200);}
 if(changed&&findAllMatches().length)await processBoardCascade();
 if(movesLeft>0&&findPossibleMoves().length===0)shuffleBoard(true);
 updateHUD();
}
function rollMystery(r,c,color){
 const n=Math.floor(Math.random()*6);if(n===0){putObstacle(r,c,'meringue',2);return;}if(n===1){putObstacle(r,c,'chocolate');return;}
 const sp=[SPECIAL.STRIPED_H,SPECIAL.WRAPPED,SPECIAL.FISH,SPECIAL.COLOR_BOMB][n-2];board[r][c]=createCandy(sp===SPECIAL.COLOR_BOMB?-1:color,sp,r,c);board[r][c].scale=1.35;
}


let idleTimer = 0;
let hintCells = [];

let spriteEffects=[];
let particles = [];
let floatingTexts = [];
let shockwaves = [];
let flyingFishes = [];
let laserBeams = [];
let rainbowRays = [];
let screenShake = 0;
let lastFrameTime = 0;

/* -------------------- 4. 캔디 데이터 구조 생성 -------------------- */
function createCandy(color, special = SPECIAL.NONE, r = 0, c = 0, startYOffset = 0) {
  return {
    color,
    special,
    x: c,
    y: r - startYOffset,
    targetX: c,
    targetY: r,
    vy: 0,
    scale: 1,
    alpha: 1,
    pulsePhase: visualRandom() * Math.PI * 2
  };
}

/* -------------------- 5. 보드 초기화 및 스테이지 세팅 -------------------- */
function initStage(stageId) {
  r2AttemptEpoch++;
  if (r2ResultTimer !== null) { clearTimeout(r2ResultTimer); r2ResultTimer = null; }
  chocolateTurn=0;chocolateHitThisMove=false;
  currentStage = getStage(stageId) || STAGES[0];
  boardMask=currentStage.mask||null;missionStats={colors:Array(6).fill(0),made:0,activated:0,locks:0,delivery:0,portal:0,chest:0,charge:0};
  document.getElementById('board-wrapper')?.classList.toggle('r2-shaped',!!boardMask);
  score = 0;
  movesLeft = currentStage.moves;
  comboCount = 0;
  stageBestCombo = 0;
  bestComboAtStart = campaign.bestCombo;
  isBusy = false;
  gameOver = false;
  isBonusMode = false;
  bonusSkipRequested = false;
  clearScore = null;
  clearMoves = 0;
  bonusBatch = null;
  bonusPhase = "idle";
  hideClearCelebration();
  updateBonusUI(false);
  selectedCell = null;
  lastFishTap = null;
  fishTapCandidate = null;
  dragStartCell = null;
  dragStartPos = null;
  dragPreview = null;
  activeBooster = null;
  boosters = campaign.inventory;
  spriteEffects=[];
  particles = [];
  floatingTexts = [];
  shockwaves = [];
  flyingFishes = [];
  laserBeams = [];
  rainbowRays = [];
  hintCells = [];
  idleTimer = 0;

  obstacleKind=Array.from({length:ROWS},()=>Array(COLS).fill(null));lockGrid=Array.from({length:ROWS},()=>Array(COLS).fill(0));secondBlasts=[];bombFailed=false;
  jellyGrid = Array.from({ length: ROWS }, () => Array(COLS).fill(0));
  frostingGrid = Array.from({ length: ROWS }, () => Array(COLS).fill(0));

  applyStageGimmicks(currentStage);

  board = Array.from({ length: ROWS }, () => Array(COLS).fill(null));
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      if (!inside(r,c)||frostingGrid[r][c] > 0) continue;
      let color;
      do {
        color = Math.floor(Math.random() * currentStage.colorsCount);
      } while (createsInitialMatch(r, c, color));
      board[r][c] = createCandy(color, SPECIAL.NONE, r, c, ROWS - r + 2);
    }
  }

  applyExtraGimmick();
  chargingCell=null;chargeGrid=Array.from({length:ROWS},()=>Array(COLS).fill(null));for(const [r,c,max] of currentStage.chargers||[])chargeGrid[r][c]={n:0,max};
  for(const [r,c] of currentStage.ingredients||[]){const b=createCandy(-2,SPECIAL.NONE,r,c,ROWS-r+2);b.ingredient=true;board[r][c]=b;}
  if (findPossibleMoves().length === 0) {
    shuffleBoard(false);
    if(!findPossibleMoves().length||findAllMatches().length){for(let attempt=0;attempt<50;attempt++){for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++){const b=board[r][c];if(b&&b.color>=0){do{b.color=Math.floor(Math.random()*currentStage.colorsCount);}while(createsInitialMatch(r,c,b.color));}}if(findPossibleMoves().length&&!findAllMatches().length)break;}}
  }

  updateBoosterUI();
  updateHUD();
  resizeCanvas();
}

function createsInitialMatch(r, c, color) {
  if (c >= 2 &&
      board[r][c - 1] && board[r][c - 2] &&
      board[r][c - 1].color === color && board[r][c - 2].color === color) {
    return true;
  }
  if (r >= 2 &&
      board[r - 1][c] && board[r - 2][c] &&
      board[r - 1][c].color === color && board[r - 2][c].color === color) {
    return true;
  }
  if (r >= 1 && c >= 1 &&
      board[r - 1][c] && board[r][c - 1] && board[r - 1][c - 1] &&
      board[r - 1][c].color === color &&
      board[r][c - 1].color === color &&
      board[r - 1][c - 1].color === color) {
    return true;
  }
  return false;
}

function applyStageGimmicks(stage) {
  if(stage.layout){for(const [r,c,k,h] of stage.layout.obstacles){frostingGrid[r][c]=h;obstacleKind[r][c]=k;}for(const [r,c,h] of stage.layout.jellies)jellyGrid[r][c]=h;return;}

  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      if (stage.frostingPattern === 'corners') {
        if ((r <= 1 || r >= 6) && (c <= 1 || c >= 6)) frostingGrid[r][c] = 1;
      } else if (stage.frostingPattern === 'crossCenter') {
        if ((r === 3 || r === 4) && (c === 3 || c === 4)) frostingGrid[r][c] = 1;
      } else if (stage.frostingPattern === 'sidePillars') {
        if ((c === 1 || c === 6) && r >= 2 && r <= 5) frostingGrid[r][c] = 1;
      } else if (stage.frostingPattern === 'boxFrame') {
        if ((r === 1 || r === 6) && c >= 2 && c <= 5) frostingGrid[r][c] = 1;
      } else if (stage.frostingPattern === 'diamonds') {
        if ((r === 2 || r === 5) && (c === 2 || c === 5)) frostingGrid[r][c] = 2;
      } else if (stage.frostingPattern === 'fortress') {
        if ((r === 2 || r === 5) && (c >= 2 && c <= 5) && c !== 3) frostingGrid[r][c] = 2;
      }

      if (stage.jellyPattern === 'center4x4') {
        if (r >= 2 && r <= 5 && c >= 2 && c <= 5) jellyGrid[r][c] = 1;
      } else if (stage.jellyPattern === 'checker') {
        if ((r + c) % 2 === 0 && frostingGrid[r][c] === 0) jellyGrid[r][c] = 1;
      } else if (stage.jellyPattern === 'ring') {
        if (r >= 1 && r <= 6 && c >= 1 && c <= 6 && frostingGrid[r][c] === 0) jellyGrid[r][c] = 1;
      } else if (stage.jellyPattern === 'doubleCenter') {
        if (r >= 2 && r <= 5 && c >= 2 && c <= 5) jellyGrid[r][c] = 2;
      } else if (stage.jellyPattern === 'fullSingle') {
        if (frostingGrid[r][c] === 0) jellyGrid[r][c] = 1;
      } else if (stage.jellyPattern === 'doubleChecker') {
        if (frostingGrid[r][c] === 0) jellyGrid[r][c] = ((r + c) % 2 === 0) ? 2 : 1;
      }
    }
  }
}

function getRemainingJellyCount() {
  let count = 0;
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      count += jellyGrid[r][c];
    }
  }
  return count;
}

/* -------------------- 6. 핵심 매치 탐색 알고리즘 (2x2 정사각형 포함) -------------------- */
function findAllMatches(swapPosA = null, swapPosB = null) {
  const horizRuns = [];
  const vertRuns = [];
  const squareRuns = [];

  for (let r = 0; r < ROWS; r++) {
    let c = 0;
    while (c < COLS) {
      const candy = board[r][c];
      if (!candy || candy.color < 0 || lockGrid[r][c]===2) {
        c++;
        continue;
      }
      let end = c + 1;
      while (end < COLS && lockGrid[r][end]!==2 && board[r][end] && board[r][end].color === candy.color) {
        end++;
      }
      const len = end - c;
      if (len >= 3) {
        const cells = [];
        for (let k = c; k < end; k++) cells.push({ r, c: k });
        horizRuns.push({ cells, color: candy.color, dir: 'H' });
      }
      c = end;
    }
  }

  for (let c = 0; c < COLS; c++) {
    let r = 0;
    while (r < ROWS) {
      const candy = board[r][c];
      if (!candy || candy.color < 0 || lockGrid[r][c]===2) {
        r++;
        continue;
      }
      let end = r + 1;
      while (end < ROWS && lockGrid[end][c]!==2 && board[end][c] && board[end][c].color === candy.color) {
        end++;
      }
      const len = end - r;
      if (len >= 3) {
        const cells = [];
        for (let k = r; k < end; k++) cells.push({ r: k, c });
        vertRuns.push({ cells, color: candy.color, dir: 'V' });
      }
      r = end;
    }
  }

  // 2x2 정사각형 4매치 탐색
  for (let r = 0; r < ROWS - 1; r++) {
    for (let c = 0; c < COLS - 1; c++) {
      const c00 = board[r][c];
      const c01 = board[r][c + 1];
      const c10 = board[r + 1][c];
      const c11 = board[r + 1][c + 1];
      if (c00 && c01 && c10 && c11 && [[r,c],[r,c+1],[r+1,c],[r+1,c+1]].every(([a,b])=>lockGrid[a][b]!==2) && c00.color >= 0 &&
          c00.color === c01.color &&
          c00.color === c10.color &&
          c00.color === c11.color) {
        squareRuns.push({
          cells: [
            { r, c },
            { r, c: c + 1 },
            { r: r + 1, c },
            { r: r + 1, c: c + 1 }
          ],
          color: c00.color,
          dir: 'SQ'
        });
      }
    }
  }

  const allRuns = [...horizRuns, ...vertRuns, ...squareRuns];
  if (allRuns.length === 0) return [];

  const visited = new Array(allRuns.length).fill(false);
  const matchGroups = [];

  const shareCell = (runA, runB) => {
    if (runA.color !== runB.color) return false;
    for (const a of runA.cells) {
      for (const b of runB.cells) {
        if (a.r === b.r && a.c === b.c) return true;
      }
    }
    return false;
  };

  for (let i = 0; i < allRuns.length; i++) {
    if (visited[i]) continue;
    visited[i] = true;
    const queue = [allRuns[i]];
    const clusterRuns = [allRuns[i]];

    while (queue.length > 0) {
      const curr = queue.shift();
      for (let j = 0; j < allRuns.length; j++) {
        if (!visited[j] && shareCell(curr, allRuns[j])) {
          visited[j] = true;
          queue.push(allRuns[j]);
          clusterRuns.push(allRuns[j]);
        }
      }
    }

    const cellMap = new Map();
    let maxH = 0;
    let maxV = 0;
    let hasSquare = false;

    for (const run of clusterRuns) {
      if (run.dir === 'H') maxH = Math.max(maxH, run.cells.length);
      if (run.dir === 'V') maxV = Math.max(maxV, run.cells.length);
      if (run.dir === 'SQ') hasSquare = true;
      for (const pt of run.cells) {
        cellMap.set(`${pt.r},${pt.c}`, pt);
      }
    }

    const uniqueCells = Array.from(cellMap.values());
    const color = clusterRuns[0].color;

    let spawnSpecial = SPECIAL.NONE;
    if (maxH >= 5 || maxV >= 5) {
      spawnSpecial = SPECIAL.COLOR_BOMB;
    } else if (maxH >= 3 && maxV >= 3) {
      spawnSpecial = SPECIAL.WRAPPED;
    } else if (maxH === 4) {
      spawnSpecial = SPECIAL.STRIPED_H;
    } else if (maxV === 4) {
      spawnSpecial = SPECIAL.STRIPED_V;
    } else if (hasSquare) {
      spawnSpecial = SPECIAL.FISH;
    }

    let spawnPos = uniqueCells[0];
    for (const pt of uniqueCells) {
      if ((swapPosA && pt.r === swapPosA.r && pt.c === swapPosA.c) ||
          (swapPosB && pt.r === swapPosB.r && pt.c === swapPosB.c)) {
        spawnPos = pt;
        break;
      }
    }

    matchGroups.push({
      cells: uniqueCells,
      color,
      spawnSpecial,
      spawnPos
    });
  }

  return matchGroups;
}

/* -------------------- 7. 힌트 탐색 시스템 -------------------- */
function isDirectFish(r, c) {
  const candy = board[r]?.[c];
  return !!candy && candy.special === SPECIAL.FISH && !candy.mystery &&
    !lockGrid[r][c] && frostingGrid[r][c] === 0;
}

function isDirectSpecial(r,c) {
  if(charged(r,c))return true;
  const b=board[r]?.[c];return !!b&&!b.mystery&&!lockGrid[r][c]&&!frostingGrid[r][c]&&[SPECIAL.FISH,SPECIAL.STRIPED_H,SPECIAL.STRIPED_V,SPECIAL.WRAPPED,SPECIAL.COLOR_BOMB,SPECIAL.WHEEL].includes(b.special);
}
function directBombColor(){const counts=Array(currentStage.colorsCount).fill(0);for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++){const b=board[r][c];if(b&&b.color>=0&&b.color<counts.length&&!lockGrid[r][c])counts[b.color]++;}return counts.indexOf(Math.max(...counts));}
function findPossibleMoves() {
  const validPairs = [];

  const testSwapAndCheck = (r1, c1, r2, c2) => {
    const a = board[r1][c1];
    const b = board[r2][c2];
    if (!a || !b || a.ingredient || b.ingredient || lockGrid[r1][c1] || lockGrid[r2][c2]) return false;
    if(a.special===SPECIAL.WHEEL||b.special===SPECIAL.WHEEL)return true;
    if (a.special === SPECIAL.COLOR_BOMB || b.special === SPECIAL.COLOR_BOMB) return true;
    if (a.special !== SPECIAL.NONE && b.special !== SPECIAL.NONE) return true;

    board[r1][c1] = b;
    board[r2][c2] = a;
    const matches = findAllMatches();
    board[r1][c1] = a;
    board[r2][c2] = b;

    return matches.length > 0;
  };

  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      if (c + 1 < COLS && testSwapAndCheck(r, c, r, c + 1)) {
        validPairs.push([{ r, c }, { r, c: c + 1 }]);
      }
      if (r + 1 < ROWS && testSwapAndCheck(r, c, r + 1, c)) {
        validPairs.push([{ r, c }, { r: r + 1, c }]);
      }
    }
  }
  // Direct activation also counts as a legal move.
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      if (isDirectSpecial(r, c)) validPairs.push([{ r, c }]);
    }
  }
  return validPairs;
}

// Goal-aware suggestions for the introductory jelly stages. Read-only preview;
// the live board and gameplay RNG must remain unchanged.
function chooseIntroHint(moves) {
  if (!moves.length) return [];
  if (currentStage.id > 8 || currentStage.goalType !== 'jelly') return moves[Math.floor(visualRandom()*moves.length)];
  let best=moves[0], bestValue=-Infinity;
  for (const move of moves) {
    let value=0;
    const a=move[0], b=move[1], x=board[a.r][a.c];
    if (!b) {
      // Direct fish attacks an objective (or an obstacle protecting it).
      value=8+(jellyGrid[a.r][a.c]>0?10:0);
      if(x.special===SPECIAL.STRIPED_H)value+=jellyGrid[a.r].filter(Boolean).length*7;
      if(x.special===SPECIAL.STRIPED_V)value+=jellyGrid.filter(row=>row[a.c]>0).length*7;
      if(x.special===SPECIAL.WRAPPED)value+=areaCells(a.r,a.c,1).filter(p=>jellyGrid[p.r][p.c]>0).length*7;
      if(x.special===SPECIAL.COLOR_BOMB)value+=20;
      if(x.special===SPECIAL.WHEEL)value+=14;
    } else {
      const y=board[b.r][b.c];
      if (x.special===SPECIAL.COLOR_BOMB || y.special===SPECIAL.COLOR_BOMB || x.special===SPECIAL.WHEEL || y.special===SPECIAL.WHEEL || (x.special!==SPECIAL.NONE && y.special!==SPECIAL.NONE)) {
        value=32;
      } else {
        let matches;
        board[a.r][a.c]=y;board[b.r][b.c]=x;
        try { matches=findAllMatches(a,b); }
        finally { board[a.r][a.c]=x;board[b.r][b.c]=y; }
        const hit=new Set(), adjacent=new Set();
        for (const group of matches) {
          if (group.spawnSpecial!==SPECIAL.NONE) value+=group.spawnSpecial===SPECIAL.COLOR_BOMB?12:7;
          for (const {r,c} of group.cells) {
            const key=r*COLS+c;
            if (hit.has(key)) continue;
            hit.add(key);value+=1+(jellyGrid[r][c]>0?9:0);
            for (const [nr,nc] of neighbors(r,c)) if (frostingGrid[nr][nc]>0) adjacent.add(nr*COLS+nc);
          }
        }
        value+=adjacent.size*2;
      }
    }
    if(value>bestValue){bestValue=value;best=move;}
  }
  return best;
}

function shapedShuffle(showText=true){
  const positions=[];for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++)if(inside(r,c)&&board[r][c]&&!board[r][c].ingredient&&!lockGrid[r][c]&&!frostingGrid[r][c])positions.push([r,c]);
  const original=positions.map(([r,c])=>board[r][c]),colors=original.map(b=>b.color),valid=()=>!findAllMatches().length&&findPossibleMoves().length>0;
  const place=items=>positions.forEach(([r,c],i)=>{const b=items[i];board[r][c]=b;b.targetX=c;b.targetY=r;});
  let ok=false;
  for(let n=0;n<40&&!ok;n++){const items=[...original];for(let i=items.length-1;i>0;i--){const k=Math.floor(Math.random()*(i+1));[items[i],items[k]]=[items[k],items[i]];}place(items);ok=valid();}
  if(!ok){place(original);for(let n=0;n<80&&!ok;n++){for(const [r,c] of positions){const b=board[r][c];if(b.special===SPECIAL.NONE&&b.timer==null&&!b.mystery&&!b.chameleon)b.color=Math.floor(Math.random()*currentStage.colorsCount);}ok=valid();}}
  if(!ok){place(original);original.forEach((b,i)=>b.color=colors[i]);return false;}
  if(showText)spawnFloatingText(COLS/2,ROWS/2,'캔디 재정렬! 🔄','#ff3377',26);return true;
}
function shuffleBoard(showText = true) {
  if(boardMask)return shapedShuffle(showText);
  const candies = [];
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      if (board[r][c]&&!lockGrid[r][c]) candies.push(board[r][c]);
    }
  }

  let attempts = 0;
  do {
    for (let i = candies.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [candies[i], candies[j]] = [candies[j], candies[i]];
    }
    let idx = 0;
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        if (inside(r,c) && frostingGrid[r][c] === 0 && !lockGrid[r][c] && idx < candies.length) {
          const item = candies[idx++];
          item.targetX = c;
          item.targetY = r;
          board[r][c] = item;
        }
      }
    }
    attempts++;
  } while ((findAllMatches().length > 0 || findPossibleMoves().length === 0) && attempts < 40);

  if (showText) {
    spawnFloatingText(COLS / 2, ROWS / 2, '캔디 재정렬! 🔄', '#ff3377', 26);
  }
}

/* -------------------- 8. 스왑, 특수 콤보, 연쇄 폭발 로직 -------------------- */
async function activateFish(r,c){if(!isDirectFish(r,c))return;return activateSpecial(r,c);}
async function activateSpecial(r, c) {
  if (isBusy || gameOver || isBonusMode || activeBooster || globalThis.R2LiveUI?.active() || movesLeft <= 0 || !isDirectSpecial(r, c)) return;
  const charger=charged(r,c),spec=charger?'charger':board[r][c].special, color=spec===SPECIAL.COLOR_BOMB?directBombColor():null;
  isBusy = true;
  cancelPointerTap();
  selectedCell = null;
  hintCells = [];
  idleTimer = 0;
  comboCount = 0;
  chocolateHitThisMove=false;
  movesLeft--;
  if(spec===SPECIAL.FISH)globalThis.R2Event?.({kind:'directFish',n:1},isBonusMode);
  if(!charger)globalThis.R2DirectNotice?.(spec);
  try {
    updateComboHUD();
    updateHUD();
    if(charger){chargingCell=chargeGrid[r][c];chargingCell.n=0;missionStats.charge++;score+=150;spawnShockwave(c,r,'#f7d168',4);spawnFloatingText(c,r,'슈가 방전!','#ffe787',24);await destroyCells(areaCells(r,c,2),false);}else await destroyCells([{ r, c }], false, [], color===null?null:{r,c,color});
    await processBoardCascade();
    await advanceGimmicks();
    checkEndGameConditions();
  } finally {
    chargingCell=null;
    if (!isBonusMode) isBusy = false;
  }
}

async function attemptSwap(r1, c1, r2, c2) {
  if (isBusy || gameOver || isBonusMode || movesLeft<=0) return;
  lastFishTap = null;
  fishTapCandidate = null;
  const candyA = board[r1][c1];
  const candyB = board[r2][c2];
  if (!candyA || !candyB || candyA.ingredient || candyB.ingredient || lockGrid[r1][c1] || lockGrid[r2][c2] || Math.abs(r1-r2)+Math.abs(c1-c2)!==1) return;
  chocolateHitThisMove=false;
  comboCount=0;
  updateComboHUD();

  isBusy = true;
  hintCells = [];
  idleTimer = 0;
  selectedCell = null;

  const isFreeSwitch = (activeBooster === 'switch');

  sound.playSwap();
  await animateSwap(candyA, candyB, r1, c1, r2, c2);

  const r2Pair=[candyA.special,candyB.special];const comboHandled = await handleSpecialSwapCombo(candyA, candyB, r1, c1, r2, c2);if(comboHandled)globalThis.R2Combo?.(...r2Pair,isBonusMode);
  if (comboHandled) {
    if (isFreeSwitch) {
      consumeBooster('switch');
    } else {
      movesLeft--;
    }
    updateHUD();
    await processBoardCascade();
    if(!isFreeSwitch) await advanceGimmicks();
    checkEndGameConditions();
    if(!isBonusMode) isBusy = false;
    return;
  }

  const matches = findAllMatches({ r: r1, c: c1 }, { r: r2, c: c2 });

  if (matches.length === 0 && !isFreeSwitch) {
    sound.playInvalid();
    await animateSwap(candyB, candyA, r1, c1, r2, c2);
    isBusy = false;
    return;
  }

  if (isFreeSwitch) {
    consumeBooster('switch');
  } else {
    movesLeft--;
  }
  comboCount = 0;
  updateHUD();

  if (matches.length > 0) {
    await resolveMatches(matches);
  }
  await processBoardCascade();
  if(!isFreeSwitch) await advanceGimmicks();
  checkEndGameConditions();
  if(!isBonusMode) isBusy = false;
}

function animateSwap(candyA, candyB, r1, c1, r2, c2) {
  return new Promise(resolve => {
    board[r1][c1] = candyB;
    board[r2][c2] = candyA;

    candyA.targetX = c2;
    candyA.targetY = r2;
    candyB.targetX = c1;
    candyB.targetY = r1;

    setTimeout(resolve, 190);
  });
}

async function handleSpecialSwapCombo(candyA, candyB, r1, c1, r2, c2) {
  const sA = candyA.special;
  const sB = candyB.special;

  if (sA === SPECIAL.NONE && sB === SPECIAL.NONE) return false;
  if(sA!==SPECIAL.NONE&&sB!==SPECIAL.NONE&&!isBonusMode)globalThis.R2ComboNotice?.(sA,sB,c2,r2);

  if(sA===SPECIAL.WHEEL||sB===SPECIAL.WHEEL){
    const aWheel=sA===SPECIAL.WHEEL, other=aWheel?sB:sA;
    const r=aWheel?r2:r1,c=aWheel?c2:c1,dr=aWheel?r2-r1:r1-r2,dc=aWheel?c2-c1:c1-c2;
    missionConsume(r,c); const partner=aWheel?{r:r1,c:c1}:{r:r2,c:c2};
    if(other!==SPECIAL.NONE) missionConsume(partner.r,partner.c);
    await rollWheel(r,c,dr,dc,other);return true;
  }
  // Case 1: 컬러폭탄 + 컬러폭탄
  if (sA === SPECIAL.COLOR_BOMB && sB === SPECIAL.COLOR_BOMB) {
    sound.playColorBeam();
    screenShake = 18;
    spawnShockwave(c2, r2, '#ffffff', 6.5);
    spawnFloatingText(COLS / 2, ROWS / 2, 'MEGA NOVA!! 🌟', '#ffd000', 32);
    missionConsume(r1,c1);
    missionConsume(r2,c2);

    const toClear = [];
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        toClear.push({ r, c });
        if ((r + c) % 2 === 0) {
          spawnRainbowRay(c2, r2, c, r, CANDY_TYPES[(r + c) % 6].main);
        }
      }
    }
    await delay(480);
    sound.playExplosion();
    await destroyCells(toClear, true);
    return true;
  }

  // Case 2: 컬러폭탄 + 일반/특수 캔디
  if (sA === SPECIAL.COLOR_BOMB || sB === SPECIAL.COLOR_BOMB) {
    const other = (sA === SPECIAL.COLOR_BOMB) ? candyB : candyA;
    const bombPos = (sA === SPECIAL.COLOR_BOMB) ? { r: r2, c: c2 } : { r: r1, c: c1 };
    const otherPos = (sA === SPECIAL.COLOR_BOMB) ? { r: r1, c: c1 } : { r: r2, c: c2 };

    sound.playColorBeam();
    screenShake = 12;
    spawnShockwave(bombPos.c, bombPos.r, '#ffffff', 3.5);
    spawnParticles(bombPos.c, bombPos.r, '#ffffff', 28);

    const targetColor = other.color;
    const inheritSpecial = other.special;
    const rayColor = targetColor >= 0 ? CANDY_TYPES[targetColor].main : '#ffd000';

    const targets = [otherPos];
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const item = board[r][c];
        if (item && item.color === targetColor) {
          spawnRainbowRay(bombPos.c, bombPos.r, c, r, rayColor);
          if (inheritSpecial !== SPECIAL.NONE && !lockGrid[r][c]) {
            item.mystery=false;
            item.special = (inheritSpecial === SPECIAL.STRIPED_H || inheritSpecial === SPECIAL.STRIPED_V)
              ? (Math.random() < 0.5 ? SPECIAL.STRIPED_H : SPECIAL.STRIPED_V)
              : inheritSpecial;
          }
          targets.push({ r, c });
        }
      }
    }

    spawnFloatingText(bombPos.c, bombPos.r, inheritSpecial !== SPECIAL.NONE ? 'SUPER COLOR COMBO!!' : 'COLOR BLAST! 🪩', '#ff477e', 26);
    await delay(520);
    missionConsume(bombPos.r,bombPos.c);
    sound.playExplosion();
    await destroyCells(targets, false);
    return true;
  }

  // Case 3: 특수 + 특수 콤보
  if (sA !== SPECIAL.NONE && sB !== SPECIAL.NONE) {
    sound.playExplosion();
    screenShake = 14;
    missionConsume(r1,c1);
    missionConsume(r2,c2);

    const cells = [];
    const isStripedA = (sA === SPECIAL.STRIPED_H || sA === SPECIAL.STRIPED_V);
    const isStripedB = (sB === SPECIAL.STRIPED_H || sB === SPECIAL.STRIPED_V);

    if (isStripedA && isStripedB) {
      spawnFloatingText(c2, r2, 'CROSS LASER! ✨', '#3a86ff', 28);
      spawnShockwave(c2, r2, '#4cc9f0', 4.5);
      spawnLaserBeam(r2, c2, 'H', '#4cc9f0', 1.2);
      spawnLaserBeam(r2, c2, 'V', '#4cc9f0', 1.2);
      await delay(320);
      for (let c = 0; c < COLS; c++) cells.push({ r: r2, c });
      for (let r = 0; r < ROWS; r++) cells.push({ r, c: c2 });
      await destroyCells(cells, false);
      return true;
    }

    if ((sA === SPECIAL.WRAPPED && isStripedB) || (sB === SPECIAL.WRAPPED && isStripedA)) {
      spawnFloatingText(c2, r2, 'GIANT CROSS!! 💥', '#ff8c1a', 30);
      spawnShockwave(c2, r2, '#ffd000', 5.5);
      for (let d = -1; d <= 1; d++) {
        if (r2 + d >= 0 && r2 + d < ROWS) spawnLaserBeam(r2 + d, c2, 'H', '#ffbe0b', 1.1);
        if (c2 + d >= 0 && c2 + d < COLS) spawnLaserBeam(r2, c2 + d, 'V', '#ffbe0b', 1.1);
      }
      await delay(380);
      for (let dr = -1; dr <= 1; dr++) {
        if (r2 + dr >= 0 && r2 + dr < ROWS) {
          for (let c = 0; c < COLS; c++) cells.push({ r: r2 + dr, c });
        }
      }
      for (let dc = -1; dc <= 1; dc++) {
        if (c2 + dc >= 0 && c2 + dc < COLS) {
          for (let r = 0; r < ROWS; r++) cells.push({ r, c: c2 + dc });
        }
      }
      await destroyCells(cells, false);
      return true;
    }

    if (sA === SPECIAL.WRAPPED && sB === SPECIAL.WRAPPED) {
      spawnFloatingText(c2, r2, 'MEGA BOOM!! 🔥', '#ff3366', 30);
      spawnShockwave(c2, r2, '#ff3366', 4.5);
      await delay(220);
      spawnShockwave(c2, r2, '#ffd000', 6.0);
      await delay(220);
      for (let dr = -2; dr <= 2; dr++) {
        for (let dc = -2; dc <= 2; dc++) {
          if (r2 + dr >= 0 && r2 + dr < ROWS && c2 + dc >= 0 && c2 + dc < COLS) {
            cells.push({ r: r2 + dr, c: c2 + dc });
          }
        }
      }
      await destroyCells(cells, false);
      secondBlasts.push({r:r2,c:c2,rad:2});
      return true;
    }

    if (sA === SPECIAL.FISH || sB === SPECIAL.FISH) {
      const otherSpec = (sA === SPECIAL.FISH) ? sB : sA;
      spawnFloatingText(c2, r2, 'FISH SQUAD! 🐟', '#ff6b9d', 28);
      const carry=otherSpec===SPECIAL.FISH?SPECIAL.NONE:otherSpec;
      for(let i=0;i<3;i++)await launchFish(c2,r2,candyA.color>=0?candyA.color:0,carry,0);
      return true;
    }
  }

  return false;
}

async function rollWheel(r,c,dr,dc,other= SPECIAL.NONE){
 const wrapped=other===SPECIAL.WRAPPED, all=wrapped||other===SPECIAL.COLOR_BOMB;
 const striped=other===SPECIAL.STRIPED_H||other===SPECIAL.STRIPED_V;
 const line=[];for(let a=r+dr,b=c+dc;inBounds(a,b);a+=dr,b+=dc)if(inside(a,b))line.push({r:a,c:b});
 // At the edge the combination already emptied both swap cells.
 if(!line.length && other===SPECIAL.NONE && inside(r-dr,c-dc))line.push({r:r-dr,c:c-dc});
 if(!line.length){
   for(let a=r-dr,b=c-dc;inBounds(a,b);a-=dr,b-=dc){
     if(board[a][b] || frostingGrid[a][b]) line.push({r:a,c:b});
   }
 }
 const targets=all?line:line.slice(0,3);
 for(const p of targets){const item=board[p.r][p.c];if(item&&!lockGrid[p.r][p.c]&&item.color>=0){item.mystery=false;item.special=wrapped?SPECIAL.WRAPPED:(dr?SPECIAL.STRIPED_H:SPECIAL.STRIPED_V);}}
 spawnFloatingText(c,r,'코코넛휠!', '#ad692c',24);spawnLaserBeam(r,c,dr?'V':'H','#e8b577',1);await delay(250);await destroyCells(targets,false);
 if(striped){await applyGravityAndRefill();await delay(180);for(const p of targets){const b=board[p.r][p.c];if(b&&b.color>=0&&!lockGrid[p.r][p.c])b.special=dr?SPECIAL.STRIPED_H:SPECIAL.STRIPED_V;}await destroyCells(targets,false);}
}
async function resolveMatches(matchGroups) {
  comboCount++;
  recordCombo();globalThis.R2Event?.({kind:'chain',n:comboCount},isBonusMode);
  sound.playPop(comboCount);

  if (comboCount >= 2) {
    const praises = ['', '', 'Sweet! 🍬', 'Tasty! 🍭', 'Delicious! 🧁', 'Divine! ✨', 'UNBELIEVABLE! 👑'];
    const text = praises[Math.min(comboCount, praises.length - 1)];
    const center = matchGroups[0].cells[0];
    if(comboCount>=3)spawnSpriteEffect("emote_heart",center.c,center.r,2.1);
    spawnFloatingText(center.c, center.r, `${comboCount} COMBO! ${text}`, '#ff2a6d', 24 + Math.min(comboCount * 2, 10));
  }

  const cellsToDestroy = [];
  const specialsToSpawn = [];

  for (const group of matchGroups) {
    for (const pt of group.cells) {
      cellsToDestroy.push(pt);
    }
    // During bonus cascades, never overwrite a special that should chain-trigger.
    const spawnPos = isBonusMode && board[group.spawnPos.r][group.spawnPos.c]?.special!==SPECIAL.NONE
      ? group.cells.find(({r,c})=>board[r][c]?.special===SPECIAL.NONE&&!lockGrid[r][c]&&!board[r][c].mystery)
      : group.spawnPos;
    if (spawnPos && group.spawnSpecial !== SPECIAL.NONE && !lockGrid[spawnPos.r][spawnPos.c] && !board[spawnPos.r][spawnPos.c]?.mystery) {
      specialsToSpawn.push({
        r: spawnPos.r,
        c: spawnPos.c,
        color: group.spawnSpecial === SPECIAL.COLOR_BOMB ? -1 : group.color,
        special: group.spawnSpecial
      });

      // 4매치 이상일 때 매치된 캔디들이 생성 위치로 빨려 들어가는 수렴 연출
      for (const pt of group.cells) {
        const candy = board[pt.r][pt.c];
        if (candy) {
          candy.targetX = spawnPos.c;
          candy.targetY = spawnPos.r;
        }
      }
    }
  }

  if (specialsToSpawn.length > 0) {
    sound.playSpecialCreate();
    for (const sp of specialsToSpawn) {
      const labelMap = {
        [SPECIAL.STRIPED_H]: 'STRIPED! 🍭',
        [SPECIAL.STRIPED_V]: 'STRIPED! 🍭',
        [SPECIAL.WRAPPED]: 'WRAPPED! 🎁',
        [SPECIAL.FISH]: 'FISH! 🐟',
        [SPECIAL.COLOR_BOMB]: 'COLOR BOMB! 🪩'
      };
      const burstColor = sp.color >= 0 ? CANDY_TYPES[sp.color].main : '#ffd000';
      spawnShockwave(sp.c, sp.r, burstColor, 3.2);
      spawnParticles(sp.c, sp.r, '#ffd000', 18);
      spawnFloatingText(sp.c, sp.r - 0.3, labelMap[sp.special] || 'SPECIAL!', '#ff9f1c', 25);
    }
    await delay(380);
  }

  await destroyCells(cellsToDestroy, false, specialsToSpawn);

  if (specialsToSpawn.length > 0) {
    for (const sp of specialsToSpawn) {
      board[sp.r][sp.c] = createCandy(sp.color, sp.special, sp.r, sp.c, 0);globalThis.R2Made?.(sp.special,isBonusMode);if(currentStage.goals&&!isBonusMode)missionStats.made++;
      board[sp.r][sp.c].scale = 1.65;
      spawnShockwave(sp.c, sp.r, '#ffffff', 2.6);
      spawnParticles(sp.c, sp.r, '#ffffff', 14);
    }
    await delay(240);
  }
}

async function destroyCells(initialCells, ignoreSpecialTrigger = false, protectedSpawns = [], directBomb = null) {
  const queue = [...initialCells];
  const processed = new Set();
  const adjacentFrostingHits = new Set();
  const pendingFishes = [];
  let hasSpecialTriggered = false;

  const isProtected = (r, c) => protectedSpawns.some(p => p.r === r && p.c === c);

  while (queue.length > 0) {
    const { r, c } = queue.shift();
    const key = `${r},${c}`;
    if (processed.has(key)) continue;
    processed.add(key);

    if (!inside(r,c)) continue;

    if (frostingGrid[r][c]>0 && ['machine','charger'].includes(obstacleAt(r,c)))continue;
    if (lockGrid[r][c]===2 || board[r][c]?.ingredient) continue;
    if (lockGrid[r][c]) {lockGrid[r][c]=0;if(currentStage.goals&&!isBonusMode)missionStats.locks++;globalThis.R2Event?.({kind:'obstacle',n:1},isBonusMode);score+=60;spawnParticles(c,r,'#594360',10);continue;}
    if (jellyGrid[r][c] > 0) {
      jellyGrid[r][c]--;globalThis.R2Event?.({kind:'jelly',n:1},isBonusMode);
      score += 60;
      sound.playCrunch();
      spawnParticles(c, r, '#a8e6ff', 8);
    }

    if (frostingGrid[r][c] > 0) {
      hitObstacle(r,c);
      continue;
    }

    const dirs = [[-1, 0], [1, 0], [0, -1], [0, 1]];
    for (const [dr, dc] of dirs) {
      const nr = r + dr;
      const nc = c + dc;
      if (nr >= 0 && nr < ROWS && nc >= 0 && nc < COLS && frostingGrid[nr][nc] > 0) {
        adjacentFrostingHits.add(`${nr},${nc}`);
      }
    }

    const candy = board[r][c];
    if (!candy) continue;

    const colorHex = candy.color >= 0 ? CANDY_TYPES[candy.color].main : '#ffffff';
    score += 30 * Math.max(1, comboCount);
    spawnParticles(c, r, colorHex, 10);

    const spec = candy.special;
    missionRemove(candy);
    if(candy.color>=0)chargeNeighbors(r,c);
    board[r][c] = null;
    if(spec===SPECIAL.NONE)globalThis.R2Event?.({kind:'candy',n:1},isBonusMode);
    if(candy.mystery&&!isProtected(r,c)){rollMystery(r,c,candy.color);continue;}

    if (!ignoreSpecialTrigger && spec !== SPECIAL.NONE && !isProtected(r, c)) {
      hasSpecialTriggered = true;missionActivate(spec);
      if (spec === SPECIAL.STRIPED_H) {
        sound.playExplosion();
        screenShake = Math.max(screenShake, 8);
        spawnShockwave(c, r, colorHex, 3.2);
        spawnLaserBeam(r, c, 'H', colorHex, 1.0);
        for (let cc = 0; cc < COLS; cc++) queue.push({ r, c: cc });
      } else if (spec === SPECIAL.STRIPED_V) {
        sound.playExplosion();
        screenShake = Math.max(screenShake, 8);
        spawnShockwave(c, r, colorHex, 3.2);
        spawnLaserBeam(r, c, 'V', colorHex, 1.0);
        for (let rr = 0; rr < ROWS; rr++) queue.push({ r: rr, c });
      } else if (spec === SPECIAL.WHEEL) {
        const right=Array.from({length:COLS-c-1},(_,i)=>c+i+1).filter(cc=>inside(r,cc)),left=Array.from({length:c},(_,i)=>c-i-1).filter(cc=>inside(r,cc));const d=boardMask?(right.length>=left.length?1:-1):(c<COLS/2?1:-1);spawnLaserBeam(r,c,'H','#e8b577',1);spawnShockwave(c,r,'#ffce77',2.5);for(const cc of (d>0?right:left).slice(0,3)){const b=board[r][cc];if(b&&b.color>=0&&!lockGrid[r][cc])b.special=SPECIAL.STRIPED_V;queue.push({r,c:cc});}
      } else if (spec === SPECIAL.WRAPPED) {
        secondBlasts.push({r,c,rad:1});
        sound.playExplosion();
        screenShake = Math.max(screenShake, 11);
        spawnShockwave(c, r, colorHex, 3.2);
        spawnShockwave(c, r, '#ffd000', 2.2);
        for (let dr = -1; dr <= 1; dr++) {
          for (let dc = -1; dc <= 1; dc++) {
            queue.push({ r: r + dr, c: c + dc });
          }
        }
      } else if (spec === SPECIAL.FISH) {
        pendingFishes.push({ c, r, color: candy.color });
      } else if (spec === SPECIAL.COLOR_BOMB) {
        sound.playColorBeam();
        const randColor = directBomb?.r===r&&directBomb?.c===c?directBomb.color:Math.floor(Math.random() * currentStage.colorsCount);
        const rayCol = CANDY_TYPES[randColor].main;
        for (let rr = 0; rr < ROWS; rr++) {
          for (let cc = 0; cc < COLS; cc++) {
            if (board[rr][cc] && board[rr][cc].color === randColor) {
              spawnRainbowRay(c, r, cc, rr, rayCol);
              queue.push({ r: rr, c: cc });
            }
          }
        }
      }
    }
  }

  adjacentFrostingHits.forEach(key => {
    const [fr, fc] = key.split(',').map(Number);
    if (!processed.has(key)) hitObstacle(fr,fc);
  });

  updateHUD();

  if (hasSpecialTriggered) {
    await delay(260);
  }

  for (const fish of pendingFishes) {
    await launchFish(fish.c, fish.r, fish.color, SPECIAL.NONE, 0);
  }
}

function launchFish(startC, startR, color, carrySpecial = SPECIAL.NONE, startDelay = 0) {
  return new Promise(async resolve => {
    if (startDelay > 0) await delay(startDelay);
    sound.playFish();

    const jellyTargets = [];
    const frostingTargets = [];
    const candyTargets = [];

    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        if (r === startR && c === startC || lockGrid[r][c]===2) continue;
        if (frostingGrid[r][c]>0&&['machine','charger'].includes(obstacleAt(r,c)))continue;
        if (frostingGrid[r][c]>0||lockGrid[r][c]||board[r][c]?.timer!=null) frostingTargets.push({r,c});
        else if (jellyGrid[r][c] > 0) jellyTargets.push({ r, c });
        else if (board[r][c]&&!board[r][c].ingredient) candyTargets.push({ r, c });
      }
    }

    const pool = frostingTargets.length > 0 ? frostingTargets
               : jellyTargets.length > 0 ? jellyTargets
               : candyTargets;

    if (pool.length === 0) {
      resolve();
      return;
    }

    const target = pool[Math.floor(Math.random() * pool.length)];

    const fish = {
      x: startC,
      y: startR,
      startX: startC,
      startY: startR,
      targetX: target.c,
      targetY: target.r,
      color: color >= 0 ? color : 0,
      progress: 0,
      bonusVisual: isBonusMode,
      startedAt: performance.now(),
      duration: 640 * bonusDelayScale(),
      onArrive: async () => {
        spawnShockwave(target.c, target.r, CANDY_TYPES[color >= 0 ? color : 0].main, 2.2);
        const {r,c}=target;
        if(carrySpecial===SPECIAL.STRIPED_H||carrySpecial===SPECIAL.STRIPED_V){const line=[];for(let i=0;i<(carrySpecial===SPECIAL.STRIPED_H?COLS:ROWS);i++)line.push(carrySpecial===SPECIAL.STRIPED_H?{r,c:i}:{r:i,c});spawnLaserBeam(r,c,carrySpecial===SPECIAL.STRIPED_H?'H':'V','#ffb9e7');await destroyCells(line,false);}
        else if(carrySpecial===SPECIAL.WRAPPED){secondBlasts.push({r,c,rad:1});await destroyCells(areaCells(r,c,1),false);}
        else await destroyCells([{r,c}],false);
        resolve();
      }
    };
    if (isBonusMode) {
      if (!bonusSkipRequested) flyingFishes.push(fish);
      await delay(640);
      const index = flyingFishes.indexOf(fish);
      if (index >= 0) flyingFishes.splice(index, 1);
      await fish.onArrive();
    } else {
      flyingFishes.push(fish);
    }
  });
}

async function processBoardCascade() {
  let keepCascading = true;

  while (keepCascading) {
    await applyGravityAndRefill();
    await delay(260);

    if(secondBlasts.length){const b=secondBlasts.shift();spawnShockwave(b.c,b.r,'#ffd000',b.rad+2);sound.playExplosion();await destroyCells(areaCells(b.r,b.c,b.rad),false);continue;}
    const newMatches = findAllMatches();
    if (newMatches.length > 0) {
      await resolveMatches(newMatches);
    } else {
      keepCascading = false;
    }
  }

  if (!gameOver && movesLeft > 0 && findPossibleMoves().length === 0) {
    await delay(300);
    shuffleBoard(true);
  }
}

async function shapedGravityAndRefill(){
  // Active cells form vertical segments; voids are traversable, solid blockers are not.
  const blocked=(r,c)=>frostingGrid[r][c]>0||lockGrid[r][c]>0;
  const segments=Array.from({length:COLS},()=>[]);
  for(let c=0;c<COLS;c++){let seg=[],shadow=false;const push=()=>{if(seg.length)segments[c].push({rows:seg,feed:!shadow});seg=[];};for(let r=0;r<ROWS;r++){if(!inside(r,c)){if(currentStage.portals?.length&&seg.length)push();continue;}if(blocked(r,c)){push();shadow=true;}else seg.push(r);}push();}
  const move=(r,c,nr,nc)=>{const item=board[r][c];board[r][c]=null;board[nr][nc]=item;item.targetX=nc;item.targetY=nr;};
  const compact=()=>{for(let c=0;c<COLS;c++)for(const {rows} of segments[c]){let w=rows.length-1;for(let i=rows.length-1;i>=0;i--)if(board[rows[i]][c]){if(i!==w)move(rows[i],c,rows[w],c);w--;}}};
  const nextRow=(r,c)=>{for(let nr=r+1;nr<ROWS;nr++){if(!inside(nr,c))continue;return nr;}return -1;};
  let wave=0;
  for(;wave<128;wave++){
    compact();let slid=false,spawned=false;
    // Transfer only into an actually vacant exit cell; never replace a candy.
    for(const {from:[r,c],to:[nr,nc]} of currentStage.portals||[]){if(board[r][c]&&!board[nr][nc]&&!blocked(r,c)&&!blocked(nr,nc)){const item=board[r][c];move(r,c,nr,nc);item.x=nc;item.y=nr-.4;item.scale=.65;slid=true;if(!isBonusMode)missionStats.portal++;spawnParticles(nc,nr,'#a4ddff',10);}}
    if(slid)compact();
    if(collectDeliveries()){slid=true;compact();}
    // Feed shadowed pockets diagonally, after all straight falls have priority.
    for(let r=ROWS-1;r>=1;r--)for(let i=0;i<COLS;i++){
      const c=wave%2?COLS-1-i:i;if(!inside(r,c)||blocked(r,c)||board[r][c]||!segments[c].some(s=>!s.feed&&s.rows.includes(r)))continue;
      for(const dc of ((wave+r+c)%2? [1,-1]:[-1,1])){const sc=c+dc;if(!inside(r-1,sc)||blocked(r-1,sc)||!board[r-1][sc])continue;const nr=nextRow(r-1,sc);if(nr>=0&&!blocked(nr,sc)&&!board[nr][sc])continue;move(r-1,sc,r,c);slid=true;break;}
    }
    for(let c=0;c<COLS;c++)for(const {rows,feed} of segments[c])if(feed){let count=0;for(let i=rows.length-1;i>=0;i--){const r=rows[i];if(board[r][c])continue;board[r][c]=createCandy(Math.floor(Math.random()*currentStage.colorsCount),SPECIAL.NONE,r,c,r-rows[0]+(++count)+1);spawned=true;}}
    if(collectDeliveries())continue;
    if(!segments.some((ss,c)=>ss.some(s=>s.rows.some(r=>!board[r][c]))))return;
    if(!slid&&!spawned)break;
    if(slid)await delay(85);
  }
  // Explicit local feed for isolated pockets, not a fall through a solid blocker.
  for(let c=0;c<COLS;c++)for(const {rows} of segments[c])for(const r of rows)if(!board[r][c]){const item=createCandy(Math.floor(Math.random()*currentStage.colorsCount),SPECIAL.NONE,r,c);item.scale=.45;board[r][c]=item;}
}
async function applyGravityAndRefill() {
  if(boardMask)return shapedGravityAndRefill();
  // Frosting divides each column into separate vertical segments.
  // Compact those segments first; then feed shadowed cells diagonally.
  const blocked = (r, c) => frostingGrid[r][c] > 0 || lockGrid[r][c]>0;
  const moveCandy = (r, c, nr, nc) => {
    const candy = board[r][c];
    board[r][c] = null;
    board[nr][nc] = candy;
    candy.targetX = nc;
    candy.targetY = nr;
  };
  const underBlock = Array.from({length: ROWS}, () => Array(COLS).fill(false));
  for (let c = 0; c < COLS; c++) {
    let shadow = false;
    for (let r = 0; r < ROWS; r++) {
      underBlock[r][c] = shadow;
      if (blocked(r,c)) shadow = true;
    }
  }
  let wave = 0;
  while (true) {
    // Vertical gravity always has priority, including below obstacles.
    for (let c = 0; c < COLS; c++) {
      let writeRow = ROWS - 1;
      for (let r = ROWS - 1; r >= 0; r--) {
        if (blocked(r,c)) { writeRow = r - 1; continue; }
        if (!board[r][c]) continue;
        if (writeRow !== r) moveCandy(r,c,writeRow,c);
        writeRow--;
      }
    }
    let slid = false;
    // Bottom-up: each piece can slide diagonally at most one row per wave.
    for (let r = ROWS - 1; r >= 1; r--) {
      for (let i = 0; i < COLS; i++) {
        const c = (wave % 2 === 0) ? i : COLS - 1 - i;
        if (blocked(r,c) || board[r][c] || !underBlock[r][c]) continue;
        const dirs = (wave + r + c) % 2 === 0 ? [-1,1] : [1,-1];
        for (const dc of dirs) {
          const sc = c + dc;
          if (sc < 0 || sc >= COLS || !board[r-1][sc] || blocked(r-1,sc)) continue;
          // Don't steal a candy that can fall straight down.
          if (!blocked(r,sc) && !board[r][sc]) continue;
          moveCandy(r-1,sc,r,c);
          slid = true;
          break;
        }
      }
    }
    let spawned = false;
    for (let c = 0; c < COLS; c++) {
      // New candy enters from the top of an unobstructed column only.
      let bottom = 0;
      while (bottom < ROWS && !blocked(bottom,c)) bottom++;
      let spawnCount = 1;
      for (let r = bottom - 1; r >= 0; r--) {
        if (board[r][c]) continue;
        const color = Math.floor(Math.random() * currentStage.colorsCount);
        board[r][c] = createCandy(color, SPECIAL.NONE, r, c, r + spawnCount + 1);
        spawnCount++;
        spawned = true;
      }
    }
    const empty = [];
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
      if (!blocked(r,c) && !board[r][c]) empty.push({r,c});
    }
    if (!empty.length) break;
    if (!slid && !spawned) {
      // Only genuinely isolated pockets have no route from above or either side.
      // Refill locally rather than leave an unusable hole or cross an obstacle.
      for (const {r,c} of empty) {
        const color = Math.floor(Math.random() * currentStage.colorsCount);
        board[r][c] = createCandy(color, SPECIAL.NONE, r, c, 0);
        board[r][c].scale = 0.45;
      }
      break;
    }
    wave++;
    if (slid) await delay(85);
  }
}

/* -------------------- 9. 인게임 부스터 아이템 로직 -------------------- */
function toggleBooster(type) {
  if (isBusy || gameOver || !campaign.granted[type]) return;
  lastFishTap = null;
  fishTapCandidate = null;
  if (boosters[type] <= 0) {
    spawnFloatingText(COLS / 2, ROWS / 2, '아이템을 모두 사용했어요!', '#ff3366', 20);
    return;
  }

  if (activeBooster === type) {
    activeBooster = null;
  } else {
    activeBooster = type;
    sound.playTone(600, 'sine', 0.1, 0.15);
  }
  updateBoosterUI();
}

function consumeBooster(type) {
  if (boosters[type] > 0) {
    boosters[type]--;
    saveCampaign();
  }
  activeBooster = null;
  updateBoosterUI();
}

async function handleBoosterClickOnCell(r, c) {
  if (!activeBooster || isBusy || gameOver || isBonusMode || !inside(r,c) || board[r][c]?.ingredient || isCharger(r,c)) return;
  if(lockGrid[r][c]===2&&activeBooster==='hammer'){spawnFloatingText(c,r,'열쇠가 필요해요','#ffd36c',18);return;}
  if(activeBooster==='hammer'&&frostingGrid[r][c]>0&&obstacleAt(r,c)==='machine'){spawnFloatingText(c,r,'생성기는 파괴할 수 없어요','#ffd36c',18);return;}

  if(activeBooster==='wheel'){if(!board[r][c]||lockGrid[r][c]||board[r][c].timer!=null||board[r][c].mystery)return;board[r][c]=createCandy(-1,SPECIAL.WHEEL,r,c);consumeBooster('wheel');return;}
  if (activeBooster === 'hammer') {
    if (!board[r][c] && frostingGrid[r][c] === 0 && jellyGrid[r][c] === 0) return;
    isBusy = true;
    sound.playBooster();
    sound.playExplosion();
    screenShake = 10;
    spawnShockwave(c, r, '#ff3377', 2.5);
    spawnFloatingText(c, r, 'SMASH! 🔨', '#ff3377', 24);
    consumeBooster('hammer');
    await destroyCells([{ r, c }], false);
    await processBoardCascade();
    checkEndGameConditions();
    if(!isBonusMode) isBusy = false;
  } else if (activeBooster === 'bomb') {
    const grid = {board, locks:lockGrid, frosting:frostingGrid, colors:currentStage.colorsCount};
    if (!R2Boosters.normal(grid,r,c)) {
      const hint = document.getElementById('booster-hint-banner');
      hint.textContent = board[r][c]?.special === SPECIAL.COLOR_BOMB
        ? '이미 컬러폭탄이에요. 다른 칸을 골라 주세요.'
        : '일반 캔디를 골라 주세요. 재고는 그대로예요.';
      return;
    }
    isBusy = true;
    try {
      sound.playBooster();
      sound.playSpecialCreate();
      board[r][c] = createCandy(-1, SPECIAL.COLOR_BOMB, r, c, 0);
      board[r][c].scale = 1.5;
      spawnShockwave(c, r, '#9d4edd', 2.5);
      spawnFloatingText(c, r, '컬러폭탄 완성! 🪩', '#9d4edd', 22);
      consumeBooster('bomb');
    } finally {
      isBusy = false;
      globalThis.R2QuickRefresh?.();
    }
  }
}

function updateBoosterUI() {
  document.getElementById('count-hammer').textContent = boosters.hammer;
  document.getElementById('count-switch').textContent = boosters.switch;
  document.getElementById('count-bomb').textContent = boosters.bomb;

  ['hammer','switch','bomb','wheel','ufo'].forEach(type => {
    document.getElementById('count-'+type).textContent=boosters[type];
    const btn = document.getElementById(`booster-${type}`);
    if (activeBooster === type) {
      btn.classList.add('booster-active');
    } else {
      btn.classList.remove('booster-active');
    }
    const unlocked=!!campaign.granted[type];btn.disabled=!unlocked||boosters[type]<=0;
    btn.title=unlocked?BOOSTER_INFO[type].name:'STAGE '+BOOSTER_INFO[type].stage+' 해금';
    document.getElementById('count-'+type).textContent=unlocked?boosters[type]:'🔒';
    const note=btn.querySelector('.unlock-stage');if(note){note.textContent=unlocked?'':BOOSTER_INFO[type].stage+'탄 해금';note.hidden=unlocked;}
    btn.style.opacity = !unlocked ? '0.48' : boosters[type] === 0 ? '0.55' : '1';
  });

  const banner = document.getElementById('booster-hint-banner');
  if (activeBooster) {
    banner.classList.remove('hidden');
    if (activeBooster === 'hammer') banner.textContent = '🔨 파괴할 캔디나 장애물을 보드에서 터치하세요!';
    if (activeBooster === 'switch') banner.textContent = '🔄 서로 맞바꿀 인접한 두 캔디를 드래그/터치하세요!';
    if(activeBooster==='wheel')banner.textContent='🥥 코코넛휠을 놓을 캔디를 터치하세요!';
    if (activeBooster === 'bomb') banner.textContent = '🪩 일반 캔디를 골라 컬러폭탄으로 바꾸세요.';
  } else {
    banner.classList.add('hidden');
  }
}

/* -------------------- 10. 승패 판정 및 결과 모달 -------------------- */
let r2ResultTimer = null;
let r2AttemptEpoch = 0;
function r2ScheduleResult(ms, fn) {
  const epoch = r2AttemptEpoch;
  if (r2ResultTimer !== null) clearTimeout(r2ResultTimer);
  r2ResultTimer = setTimeout(() => {
    r2ResultTimer = null;
    if (epoch === r2AttemptEpoch && gameOver) fn();
  }, ms);
}
function checkEndGameConditions() {
  if (gameOver || isBonusMode) return;

  if(bombFailed){gameOver=true;r2ScheduleResult(400,()=>{sound.playLose();showResultModal(false,0);});return;}
  const isWin = R2Shapes.complete(currentStage,score,getRemainingJellyCount(),missionStats);

  if (isWin) {
    gameOver = true;
    isBonusMode = true;
    isBusy = true;
    clearScore = score;
    clearMoves = movesLeft;
    activeBooster = null;
    updateBoosterUI();
    updateHUD();
    if (movesLeft > 0) {
      runRemainingMovesBonusCascade();
    } else {
      showClearCelebration();
      r2ScheduleResult(900, () => {
        hideClearCelebration();
        isBonusMode = false;
        isBusy = false;
        updateComboHUD();
        sound.playWin();
        const earnedStars = calculateStars(score);
        showResultModal(true, earnedStars);
      });
    }
    return;
  }

  if (movesLeft <= 0) {
    gameOver = true;
    r2ScheduleResult(500, () => {
      sound.playLose();
      showResultModal(false, 0);
    });
  }
}

function updateBonusUI(visible) {
  const controls = document.getElementById('bonus-controls');
  const button = document.getElementById('btn-skip-bonus');
  controls.classList.toggle('hidden', !visible);
  button.disabled = !visible || bonusSkipRequested;
  button.textContent = bonusSkipRequested ? '정산 중…' : '스킵 ⏩';
  document.getElementById('bonus-status').textContent = bonusSkipRequested
    ? '모든 보너스 점수를 계산 중' : '남은 이동을 점수로 바꾸는 중';
  document.getElementById('btn-restart-from-one').disabled = visible;
  if(visible)updateClearHUD();
}

function requestBonusSkip() {
  if (!isBonusMode || bonusSkipRequested || document.getElementById('bonus-controls').classList.contains('hidden')) return;
  bonusSkipRequested = true;
  hideClearCelebration();
  updateBonusUI(true);
  sound.stopSamples();spriteEffects=[];
  particles = []; floatingTexts = []; shockwaves = []; laserBeams = []; rainbowRays = [];
  flyingFishes = []; screenShake = 0;
  for (const finish of [...bonusWaiters]) finish();
}

// Track the actual objects, not initial coordinates: gravity/portals can relocate them.
function liveBonusCandies() {
  const live = [];
  if (!bonusBatch) return live;
  for (let r=0;r<ROWS;r++) for (let c=0;c<COLS;c++) {
    const candy=board[r][c];
    if (bonusBatch.has(candy) && candy.special!==SPECIAL.NONE) live.push({r,c});
  }
  return live;
}

// Short, accelerating beats: separate presentation timing from game RNG.
function bonusBeat(index, start, floor, decay=.79) {
  return Math.max(floor, Math.round(start*Math.pow(decay,index)));
}
async function runRemainingMovesBonusCascade() {
  bonusSkipRequested = false;
  bonusBatch = null;
  bonusPhase = 'idle';
  activeBooster = null;
  updateBoosterUI();
  updateBonusUI(true);
  updateComboHUD();
  showClearCelebration();
  await bonusPause(650);
  hideClearCelebration();

  // Phase 1: transform unique random ordinary candies, one after another.
  // No destruction or gravity before all transformations are complete.
  const candidates=[];
  for(let r=0;r<ROWS;r++) for(let c=0;c<COLS;c++) {
    const candy=board[r][c];
    if(candy && candy.color>=0 && !candy.ingredient && candy.special===SPECIAL.NONE &&
       !candy.mystery && candy.timer==null && !candy.chameleon && !lockGrid[r][c] && frostingGrid[r][c]===0) candidates.push({r,c});
  }
  const budget=movesLeft;
  const count=Math.min(budget,candidates.length);
  bonusBatch=new Set();
  bonusPhase='placing';
  for(let i=0;i<count;i++) {
    const {r,c}=candidates.splice(Math.floor(Math.random()*candidates.length),1)[0];
    const candy=board[r][c],roll=Math.random();
    candy.special=roll<.34?SPECIAL.FISH:roll<.60?SPECIAL.STRIPED_H:roll<.86?SPECIAL.STRIPED_V:SPECIAL.WRAPPED;
    bonusBatch.add(candy);
    candy.scale=1.35;
    score+=150;
    movesLeft--;
    spawnShockwave(c,r,'#ffd000',1.5);
    spawnParticles(c,r,'#ffd000',4);
    if(!sound.sample('pop',Math.min(1.8,1+.09*i),.24))sound.playTone(Math.min(1450,620+65*i),'sine',.075,.10);
    updateHUD();
    if(i+1<count)await bonusPause(bonusBeat(i,155,58));
  }
  // Keep the fallback for boards with fewer eligible cells than moves.
  score+=(budget-count)*200;
  movesLeft=0;
  if(count>0)spawnFloatingText(COLS/2,ROWS/2,'BONUS ×'+count+'!', '#ffd000',24);
  if(budget>count)spawnFloatingText(COLS/2,ROWS/2+1,'MOVES BONUS +'+((budget-count)*200), '#ffd000',20);
  bonusPhase='volley';
  updateHUD();
  await bonusPause(220);

  // Phase 2: rapid serial hits without a full gravity/refill cycle per hit.
  // Chain-consumed specials disappear from the identity set; never fire twice.
  // Board mutations are awaited serially (no competing async cascades).
  let live,beat=0;
  while((live=liveBonusCandies()).length>0) {
    const pick=live[Math.floor(Math.random()*live.length)];
    const candy=board[pick.r][pick.c];
    bonusBatch.delete(candy);
    const started=performance.now();
    candy.scale=1.55;
    spawnShockwave(pick.c,pick.r,'#ffd000',2.4);
    await destroyCells([pick],false);
    updateHUD();
    const interval=bonusBeat(beat++,160,55);
    if(liveBonusCandies().length)await bonusPause(Math.max(0,interval-(performance.now()-started)));
  }
  // Phase 3: resolve all second blasts, gravity, refill and natural matches.
  // The final score is fully resolved before publishing the result.
  bonusPhase='settle';
  updateHUD();
  if(count>0)await processBoardCascade();
  await bonusPause(300);
  bonusBatch=null;
  bonusPhase='idle';
  isBonusMode=false;
  isBusy=false;
  bonusSkipRequested=false;
  updateBonusUI(false);
  updateComboHUD();
  sound.playWin();
  showResultModal(true,calculateStars(score));
}

function calculateStars(pts) {
  const [s1, s2, s3] = currentStage.starScores;
  if (pts >= s3) return 3;
  if (pts >= s2) return 2;
  if (pts >= s1) return 1;
  return 1;
}

function showResultModal(isWin, stars) {
  hideClearCelebration();
  if(isWin)recordClear(stars);
  const overlay = document.getElementById('modal-overlay');
  const modal = document.getElementById('modal-result');
  const guide = document.getElementById('modal-guide');
  const confirmBox = document.getElementById('modal-confirm');

  guide.classList.add('hidden');
  confirmBox.classList.add('hidden');
  overlay.classList.remove('hidden');
  modal.classList.remove('hidden');

  const oldFx=document.getElementById('result-confetti');if(oldFx)oldFx.remove();
  if(isWin&&artReady('confetti_burst_01')){const fx=document.createElement('canvas');fx.id='result-confetti';fx.width=384;fx.height=384;fx.style.cssText='position:absolute;left:50%;top:0;transform:translateX(-50%);width:min(100%,340px);pointer-events:none;z-index:2';modal.style.position='relative';modal.appendChild(fx);const g=fx.getContext('2d'),m=VFX_META.confetti_burst_01,t=performance.now();function confetti(now){const f=Math.floor((now-t)*m.fps/1000);if(f>=m.frames||!fx.isConnected||modal.classList.contains('hidden')){fx.remove();return;}g.clearRect(0,0,384,384);g.drawImage(art.confetti_burst_01,(f%m.cols)*m.cell,Math.floor(f/m.cols)*m.cell,m.cell,m.cell,0,0,384,384);requestAnimationFrame(confetti);}requestAnimationFrame(confetti);}
  const isFinalStage = currentStage.id === 1000;

  document.getElementById('result-badge').textContent = `STAGE ${currentStage.id} - ${currentStage.name}`;
  document.getElementById('result-title').textContent = isWin
    ? (isFinalStage ? '정규 모험 1,000탄 정복! 👑' : '스테이지 클리어! 🎉')
    : (bombFailed?'캔디폭탄 폭발! 💣':'이동 횟수 소진 😢');
  document.getElementById('result-score').textContent = score.toLocaleString() + ' 점';
  const bonusResult=document.getElementById('result-bonus-score');
  bonusResult.classList.toggle('hidden',!isWin||clearMoves<=0||clearScore===null);
  bonusResult.textContent=isWin&&clearScore!==null&&clearMoves>0?'보너스 점수 +'+Math.max(0,score-clearScore).toLocaleString():'';
  document.getElementById('result-stage-combo').textContent=stageBestCombo;
  document.getElementById('result-best-combo').textContent=campaign.bestCombo;
  document.getElementById('result-combo-record').classList.toggle('hidden',stageBestCombo<=bestComboAtStart);
  document.getElementById('result-subtext').textContent = isWin
    ? (isFinalStage ? '달콤 왕국의 정규 모험을 정복했습니다! 무한 모험의 첫 번째 스테이지에 도전하세요!' : `다음 ${currentStage.id + 1}탄으로 올라갈 준비가 되었어요!`)
    : '특수 캔디 콤보를 노려 다시 도전해보세요!';

  const starsEl = document.getElementById('result-stars');
  starsEl.innerHTML = '';
  for (let i = 1; i <= 3; i++) {
    const span = document.createElement('span');
    span.textContent = i <= stars ? '⭐' : '☆';
    span.className = i <= stars ? 'animate-bounce' : 'opacity-30';
    starsEl.appendChild(span);
  }

  const nextBtn = document.getElementById('btn-result-next');
  if (isWin && currentStage.id<1000000000) {
    nextBtn.classList.remove('hidden');
    nextBtn.textContent = isFinalStage?"무한 모험 1,001탄 ▶":`다음 ${currentStage.id + 1}탄 ▶`;
  } else {
    nextBtn.classList.add('hidden');
  }
}

/* -------------------- 11. HUD 업데이트 및 화면 전환 -------------------- */
function updateHUD() {
  updateComboHUD();
  const tip=document.getElementById('gimmick-tip');const tips={meringue:'머랭: 인접 매치로 한 겹씩 제거',licorice:'감초: 인접 매치 · X 감초: 직접 매치로 잠금 해제',chocolate:'초콜릿: 제거하지 않은 이동에 증식',chameleon:'카멜레온 ↻: 매 이동마다 색 변화',mystery:'미스터리 ?: 제거하면 랜덤 아이템/장애물',timer:'캔디폭탄: 이동마다 숫자 감소 · 0이면 실패',wheel:'코코넛휠: 옆 캔디와 교환해 줄무늬 폭발',machine:'초콜릿 기계: 3회 이동마다 생성'};tip.textContent=(currentStage.gimmicks||[currentStage.gimmick]).filter(k=>tips[k]).map(k=>tips[k]).join(" · ")||'';tip.classList.toggle('hidden',!tip.textContent);
  document.getElementById('hud-stage-num').textContent = currentStage.id;
  document.getElementById('hud-moves').textContent = movesLeft;
  document.getElementById('hud-score').textContent = score.toLocaleString();

  if (currentStage.goalType === 'score') {
    document.getElementById('hud-goal-label').textContent = '목표 점수';
    document.getElementById('hud-goal-value').textContent = currentStage.goalTarget.toLocaleString();
  } else {
    document.getElementById('hud-goal-label').textContent = '남은 젤리';
    document.getElementById('hud-goal-value').textContent = getRemainingJellyCount() + '겹';
  }

  updateClearHUD();
  const maxStar = currentStage.starScores[2];
  const pct = Math.min(100, (score / maxStar) * 100);
  document.getElementById('hud-score-bar').style.width = `${pct}%`;

  currentStage.starScores.forEach((req, idx) => {
    const marker = document.getElementById(`star-marker-${idx + 1}`);
    const posPct = Math.min(96, (req / maxStar) * 100);
    marker.style.left = `${posPct}%`;
    if (score >= req) {
      marker.style.transform = 'scale(1.25)';
      marker.style.filter = 'drop-shadow(0 0 4px gold)';
    } else {
      marker.style.transform = 'scale(0.9)';
      marker.style.filter = 'grayscale(1) opacity(0.6)';
    }
  });
}

function startStage(stageId) {
  if(!Number.isInteger(stageId)||stageId<1||stageId>campaign.highest)return;
  closeCampaignMap();document.getElementById('booster-tutorial').classList.add('hidden');
  grantBoosters(stageId);
  sound.selectStageMusic(stageId);
  document.getElementById('screen-title').classList.add('hidden');
  document.getElementById('screen-game').classList.remove('hidden');
  document.getElementById('modal-overlay').classList.add('hidden');
  document.getElementById('modal-result').classList.add('hidden');
  document.getElementById('modal-guide').classList.add('hidden');
  document.getElementById('modal-confirm').classList.add('hidden');
  initStage(stageId);
  showBoosterTutorial();
}

/* -------------------- 12. 파티클, 레이저 빔, 무지개 광선 및 팝업 이펙트 유틸 -------------------- */
function spawnSpriteEffect(name,c,r,size=1.5){if(bonusSkipRequested||!artReady(name)||spriteEffects.length>=48)return;spriteEffects.push({name,c,r,size,age:0});}
function drawSpriteEffects(dt){for(let i=spriteEffects.length-1;i>=0;i--){const e=spriteEffects[i],m=VFX_META[e.name];e.age+=Math.min(.05,Math.max(0,dt));const f=Math.floor(e.age*m.fps);if(f>=m.frames){spriteEffects.splice(i,1);continue;}const d=e.size*cellSize;ctx.drawImage(art[e.name],(f%m.cols)*m.cell,Math.floor(f/m.cols)*m.cell,m.cell,m.cell,(e.c+.5)*cellSize-d/2,(e.r+.5)*cellSize-d/2,d,d);}}
function spawnParticles(c, r, color, count = 10) {
  if (bonusSkipRequested) return;
  const px = (c + 0.5) * cellSize;
  const py = (r + 0.5) * cellSize;
  if(count>=10)spawnSpriteEffect(color==='#ffd000'?'star_burst_gold':'match_pop_pink',c,r,1.6);
  count=Math.min(count,Math.max(0,320-particles.length));
  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count + (visualRandom() - 0.5) * 0.5;
    const speed = 1.5 + visualRandom() * 4.5;
    particles.push({
      x: px,
      y: py,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 1.5,
      size: 3 + visualRandom() * 4.5,
      color,
      alpha: 1,
      decay: 0.025 + visualRandom() * 0.02
    });
  }
}

function spawnFloatingText(c, r, text, color = '#ff2a6d', size = 24) {
  if (bonusSkipRequested) return;
  if(floatingTexts.length>=36)floatingTexts.shift();
  floatingTexts.push({
    x: (c + 0.5) * cellSize,
    y: (r + 0.5) * cellSize,
    text,
    color,
    size,
    alpha: 1,
    vy: -1.3
  });
}

function spawnShockwave(c, r, color, maxRadiusCells = 3) {
  if (bonusSkipRequested) return;
  spawnSpriteEffect(maxRadiusCells>=3?"gem_burst_blue":"ring_shockwave_white",c,r,Math.min(3,maxRadiusCells));
  if(shockwaves.length>=48)shockwaves.shift();
  shockwaves.push({
    x: (c + 0.5) * cellSize,
    y: (r + 0.5) * cellSize,
    radius: cellSize * 0.3,
    maxRadius: cellSize * maxRadiusCells,
    color,
    alpha: 0.95
  });
}

function spawnLaserBeam(r, c, dir, color, widthScale = 1) {
  if (bonusSkipRequested) return;
  if(laserBeams.length>=24)laserBeams.shift();
  laserBeams.push({
    r,
    c,
    dir,
    color,
    widthScale,
    alpha: 1.0
  });
}

function spawnRainbowRay(fromC, fromR, toC, toR, color) {
  if (bonusSkipRequested) return;
  if(rainbowRays.length>=64)rainbowRays.shift();
  rainbowRays.push({
    x1: (fromC + 0.5) * cellSize,
    y1: (fromR + 0.5) * cellSize,
    x2: (toC + 0.5) * cellSize,
    y2: (toR + 0.5) * cellSize,
    color,
    alpha: 1.0
  });
}

function delay(ms) {
  if (!isBonusMode) return new Promise(res => setTimeout(res, ms));
  return bonusPause(ms * bonusDelayScale());
}

function bonusPause(ms) {
  if (bonusSkipRequested || ms <= 0) return Promise.resolve();
  return new Promise(resolve => {
    let timer;
    const finish = () => {
      clearTimeout(timer);
      bonusWaiters.delete(finish);
      resolve();
    };
    bonusWaiters.add(finish);
    timer = setTimeout(finish, Math.max(1, Math.round(ms)));
  });
}

/* -------------------- 13. 캔버스 반응형 크기 조절 & 마우스/터치 입력 -------------------- */
function resizeCanvas() {
  const wrapper = document.getElementById('board-wrapper');
  if (!wrapper || wrapper.clientWidth === 0) return;

  const availW = wrapper.clientWidth - 24;
  const availH = wrapper.clientHeight - 24;
  const boardPx = Math.max(240, Math.min(availW, availH, 440));

  cellSize = Math.floor(boardPx / COLS);
  const finalSize = cellSize * COLS;

  const dpr = window.devicePixelRatio || 1;
  canvas.style.width = `${finalSize}px`;
  canvas.style.height = `${finalSize}px`;
  canvas.width = finalSize * dpr;
  canvas.height = finalSize * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function getCellFromPointer(clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  const x = clientX - rect.left;
  const y = clientY - rect.top;
  const c = Math.floor(x / cellSize);
  const r = Math.floor(y / cellSize);
  if (inside(r,c)) {
    return { r, c };
  }
  return null;
}

function handlePointerDown(e) {
  sound.init();
  fishTapCandidate = null;
  if (isBusy || gameOver || isBonusMode || (e.touches ? e.touches.length !== 1 : e.button !== 0)) {
    cancelPointerTap();
    return;
  }

  const pt = e.touches ? e.touches[0] : e;
  const cell = getCellFromPointer(pt.clientX, pt.clientY);
  if (!cell) { cancelPointerTap(); return; }
  const candy = board[cell.r][cell.c];
  if (activeBooster || !isDirectSpecial(cell.r, cell.c) ||
      !lastFishTap || lastFishTap.candy !== candy ||
      lastFishTap.r !== cell.r || lastFishTap.c !== cell.c) lastFishTap = null;

  if (activeBooster === 'hammer' || activeBooster === 'bomb' || activeBooster === 'wheel') {
    handleBoosterClickOnCell(cell.r, cell.c);
    return;
  }

  dragStartCell = cell;
  dragStartPos = { x: pt.clientX, y: pt.clientY };
  dragPreview = null;

  // A charged fixed station is not a swap target: a tap starts its own double-tap sequence.
  if(charged(cell.r,cell.c)&&!activeBooster)selectedCell=null;
  if (selectedCell && (selectedCell.r !== cell.r || selectedCell.c !== cell.c)) {
    const dr = Math.abs(selectedCell.r - cell.r);
    const dc = Math.abs(selectedCell.c - cell.c);
    if (dr + dc === 1) {
      const prev = selectedCell;
      selectedCell = null;
      dragStartCell = null;
      dragPreview = null;
      attemptSwap(prev.r, prev.c, cell.r, cell.c);
      return;
    }
  }
  selectedCell = cell;
  if (!activeBooster && isDirectSpecial(cell.r, cell.c)) {
    fishTapCandidate = { ...cell, candy };
  }
}

function handlePointerMove(e) {
  if (!dragStartCell || !dragStartPos || isBusy || gameOver || isBonusMode) return;
  const pt = e.touches ? e.touches[0] : e;
  const dx = pt.clientX - dragStartPos.x;
  const dy = pt.clientY - dragStartPos.y;
  const maxDrag = cellSize * 0.85;

  if (Math.abs(dx) < 6 && Math.abs(dy) < 6) {
    dragPreview = null;
    return;
  }

  // A drag, even one returning to its origin, is not a tap.
  fishTapCandidate = null;
  lastFishTap = null;
  let targetR = dragStartCell.r;
  let targetC = dragStartCell.c;
  let dir = 'right';
  let dist = 0;

  if (Math.abs(dx) > Math.abs(dy)) {
    targetC += dx > 0 ? 1 : -1;
    dir = dx > 0 ? 'right' : 'left';
    dist = Math.abs(dx);
  } else {
    targetR += dy > 0 ? 1 : -1;
    dir = dy > 0 ? 'down' : 'up';
    dist = Math.abs(dy);
  }

  if (!inside(targetR,targetC)) {
    dragPreview = null;
    return;
  }

  const ratio = Math.max(0.05, Math.min(1, dist / maxDrag));
  dragPreview = {
    from: { r: dragStartCell.r, c: dragStartCell.c },
    to: { r: targetR, c: targetC },
    ratio,
    dir
  };
}

function handlePointerUp(e) {
  const tap = fishTapCandidate;
  fishTapCandidate = null;
  if (dragStartCell && dragPreview && !isBusy && !gameOver && !isBonusMode) {
    const { from, to, ratio } = dragPreview;
    dragStartCell = null;
    dragStartPos = null;
    dragPreview = null;

    if (ratio >= 0.32) {
      selectedCell = null;
      attemptSwap(from.r, from.c, to.r, to.c);
      return;
    }
  }

  dragStartCell = null;
  dragStartPos = null;
  dragPreview = null;

  const pt = e.changedTouches ? e.changedTouches[0] : e;
  const cell = pt && getCellFromPointer(pt.clientX, pt.clientY);
  if (!tap || !cell || cell.r !== tap.r || cell.c !== tap.c ||
      (e.touches ? e.touches.length !== 0 : e.button !== 0) ||
      isBusy || gameOver || isBonusMode || activeBooster || movesLeft <= 0 ||
      !isDirectSpecial(tap.r, tap.c) || board[tap.r][tap.c] !== tap.candy) {
    lastFishTap = null;
    return;
  }
  const now = performance.now();
  if (lastFishTap && lastFishTap.candy === tap.candy &&
      lastFishTap.r === tap.r && lastFishTap.c === tap.c &&
      now - lastFishTap.time <= FISH_DOUBLE_TAP_MS) {
    lastFishTap = null;
    return activateSpecial(tap.r, tap.c);
  }
  lastFishTap = { ...tap, time: now };
}

function cancelPointerTap() {
  lastFishTap = null;
  fishTapCandidate = null;
  dragStartCell = null;
  dragStartPos = null;
  dragPreview = null;
}

canvas.addEventListener('mousedown', handlePointerDown);
window.addEventListener('mousemove', handlePointerMove);
window.addEventListener('mouseup', handlePointerUp);

canvas.addEventListener('touchstart', (e) => {
  e.preventDefault();
  handlePointerDown(e);
}, { passive: false });
canvas.addEventListener('touchmove', (e) => {
  e.preventDefault();
  handlePointerMove(e);
}, { passive: false });
window.addEventListener('touchend', handlePointerUp);
window.addEventListener('touchcancel', cancelPointerTap);
window.addEventListener('blur', cancelPointerTap);

/* -------------------- 14. 보드 & 캔디 렌더링 -------------------- */
let drawnBeltStage=null,drawnBeltCells=new Set(),drawnClipMask=null,drawnClipSize=0,drawnClipPath=null;
function drawBoard(dt) {
  if(drawnBeltStage!==currentStage){drawnBeltStage=currentStage;drawnBeltCells=new Set((currentStage.belts||[]).flatMap(path=>path.map(([r,c])=>r*COLS+c)));}
  const width = COLS * cellSize;
  const height = ROWS * cellSize;
  const frameUnits = Math.max(0, Math.min(.05, Number.isFinite(dt)?dt:0))*60;
  const smooth = k => 1-Math.pow(1-k,frameUnits);
  const slideFactor=smooth(isBonusMode ? .32 : .26),scaleFactor=smooth(isBonusMode ? .22 : .16);
  const now=performance.now(),hintPulse=.25+.25*Math.sin(now*.008),hintZoom=1+.08*Math.sin(now*.01);
  const hintSet=new Set(hintCells.map(h=>h.r*COLS+h.c));

  if(boardMask)ctx.clearRect(0,0,width,height);
  ctx.save();
  if(boardMask){if(typeof Path2D!=="undefined"){if(drawnClipMask!==boardMask||drawnClipSize!==cellSize||!drawnClipPath){drawnClipPath=new Path2D();for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++)if(inside(r,c))drawnClipPath.rect(c*cellSize,r*cellSize,cellSize,cellSize);drawnClipMask=boardMask;drawnClipSize=cellSize;}ctx.clip(drawnClipPath);}else{ctx.beginPath();for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++)if(inside(r,c))ctx.rect(c*cellSize,r*cellSize,cellSize,cellSize);ctx.clip();}}

  // 화면 흔들림(Screen Shake) 적용
  if (screenShake > 0.2) {
    const sx = (visualRandom() - 0.5) * screenShake;
    const sy = (visualRandom() - 0.5) * screenShake;
    ctx.translate(sx, sy);
    screenShake *= Math.pow(.85,frameUnits);
  } else {
    screenShake = 0;
  }

  // 1) 체커보드 타일 & 젤리 기믹 그리기
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      if(!inside(r,c))continue;
      const x = c * cellSize;
      const y = r * cellSize;
      const isLight = (r + c) % 2 === 0;

      ctx.fillStyle = isLight ? '#664677' : '#523866';
      ctx.fillRect(x, y, cellSize, cellSize);
      if(drawnBeltCells.has(r*COLS+c)){ctx.fillStyle='#876238';ctx.fillRect(x+1,y+1,cellSize-2,cellSize-2);}
      // 젤리 기믹(1겹 / 2겹) 렌더링
      if (jellyGrid[r][c] > 0 && !globalThis.R2ObstaclePaint?.jelly(x,y,cellSize,jellyGrid[r][c]>=2)) {
        const isDouble = jellyGrid[r][c] >= 2;
        if(artReady('jelly')){ctx.save();ctx.globalAlpha=isDouble?.85:.55;ctx.drawImage(art.jelly,x,y,cellSize,cellSize);ctx.restore();}
        ctx.fillStyle = isDouble ? 'rgba(56, 189, 248, 0.58)' : 'rgba(125, 211, 252, 0.42)';
        roundRect(ctx, x + 2, y + 2, cellSize - 4, cellSize - 4, 8);
        ctx.fill();

        ctx.strokeStyle = isDouble ? '#0284c7' : '#38bdf8';
        ctx.lineWidth = isDouble ? 2.5 : 1.5;
        ctx.stroke();

        ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
        ctx.beginPath();
        ctx.ellipse(x + cellSize * 0.3, y + cellSize * 0.25, cellSize * 0.14, cellSize * 0.07, -0.4, 0, Math.PI * 2);
        ctx.fill();
      }

      // 선택된 셀 하이라이트
      if (selectedCell && selectedCell.r === r && selectedCell.c === c) {
        ctx.fillStyle = 'rgba(255, 208, 0, 0.38)';
        ctx.fillRect(x, y, cellSize, cellSize);
        ctx.strokeStyle = '#ff9f1c';
        ctx.lineWidth = 3;
        ctx.strokeRect(x + 1.5, y + 1.5, cellSize - 3, cellSize - 3);
      }

      // 드래그 프리뷰 타겟 슬롯 하이라이트 (확정 전 시각 안내)
      if (dragPreview && dragPreview.to.r === r && dragPreview.to.c === c) {
        const ready = dragPreview.ratio >= 0.32;
        ctx.fillStyle = ready ? 'rgba(46, 196, 77, 0.25)' : 'rgba(255, 190, 11, 0.22)';
        ctx.fillRect(x, y, cellSize, cellSize);
        ctx.strokeStyle = ready ? '#2ec44d' : '#ff9f1c';
        ctx.lineWidth = 3;
        roundRect(ctx, x + 2, y + 2, cellSize - 4, cellSize - 4, 9);
        ctx.stroke();
      }

      // 힌트 셀 반짝임 하이라이트
      if (hintSet.has(r*COLS+c)) {
        const pulse = hintPulse;
        ctx.fillStyle = `rgba(255, 230, 0, ${pulse})`;
        ctx.fillRect(x, y, cellSize, cellSize);
        ctx.strokeStyle = '#ffd000';
        ctx.lineWidth = 2.5;
        ctx.strokeRect(x + 2, y + 2, cellSize - 4, cellSize - 4);
      }
    }
  }

  // 2) 프로스팅 장애물 그리기
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      if (frostingGrid[r][c] > 0) {
        const k=obstacleAt(r,c),x=c*cellSize,y=r*cellSize;
        if(k==='meringue'){drawFrosting(x,y,cellSize,frostingGrid[r][c]);if(!globalThis.R2ObstaclePaint&&frostingGrid[r][c]>=2)drawMarker(x,y,'×'+frostingGrid[r][c],'#855638');}
        else if(!globalThis.R2ObstaclePaint?.obstacle(k,x,y,cellSize,k==='charger'?chargeGrid[r][c]:frostingGrid[r][c])){ctx.save();ctx.fillStyle=k==='licorice'?'#3d2948':k==='machine'?'#80645e':'#75402e';roundRect(ctx,x+3,y+3,cellSize-6,cellSize-6,7);ctx.fill();ctx.strokeStyle='#fff2d8';ctx.lineWidth=2;ctx.stroke();ctx.restore();drawMarker(x,y,k==='licorice'?'🌀':k==='machine'?'⚙':'▦','#593427',true);}
      }
    }
  }

  // 3) 캔디 물리 보간 및 드래그 프리뷰 렌더링
  const previewFromKey = dragPreview ? dragPreview.from.r*COLS+dragPreview.from.c : -1;
  const previewToKey = dragPreview ? dragPreview.to.r*COLS+dragPreview.to.c : -1;

  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const candy = board[r][c];
      if (!candy) continue;

      // 목표 좌표로 부드럽게 슬라이딩 / 중력 낙하 보간
      const dx = candy.targetX - candy.x;
      const dy = candy.targetY - candy.y;
      const slide = slideFactor;
      candy.x += dx * slide;
      candy.y += dy * slide;
      if (Math.abs(dx) < 0.01) candy.x = candy.targetX;
      if (Math.abs(dy) < 0.01) candy.y = candy.targetY;

      // 탄생 바운스 스케일 복귀
      candy.scale += (1 - candy.scale) * scaleFactor;
      candy.pulsePhase += dt * 3.5;

      // 힌트 대상 캔디 살짝 흔들림 효과
      let hintScale = 1;
      if (hintSet.has(r*COLS+c)) {
        hintScale = hintZoom;
      }

      // 드래그 중인 캔디와 맞바꿔질 대상 캔디는 별도 레이어에서 라이브 프리뷰로 표시
      const key = r*COLS+c;
      if (key === previewFromKey || key === previewToKey) continue;

      drawCandy(candy, candy.x * cellSize, candy.y * cellSize, cellSize, candy.scale * hintScale);
      const mx=candy.x*cellSize,my=candy.y*cellSize;
      if(candy.timer!=null){if(!globalThis.R2ObstaclePaint?.timer(mx,my,cellSize,candy.timer))drawMarker(mx,my,String(candy.timer),candy.timer<=3?'#d71941':'#422b4a');}
      else if(candy.mystery)drawMarker(mx,my,'?','#873b9c');else if(candy.chameleon)drawMarker(mx,my,'↻','#25656b');
      if(lockGrid[r][c]===2){if(!globalThis.R2ObstaclePaint?.keyLock(mx,my,cellSize))drawMarker(mx,my,"열쇠","#8b5912");}
      else if(lockGrid[r][c]&&!globalThis.R2ObstaclePaint?.lock(c*cellSize,r*cellSize,cellSize)){ctx.save();ctx.strokeStyle='#3d2948';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(c*cellSize+5,r*cellSize+5);ctx.lineTo((c+1)*cellSize-5,(r+1)*cellSize-5);ctx.moveTo((c+1)*cellSize-5,r*cellSize+5);ctx.lineTo(c*cellSize+5,(r+1)*cellSize-5);ctx.stroke();ctx.restore();}
    }
  }

  if(currentStage.exits||currentStage.portals||currentStage.belts){
    const tileTag=(r,c,t,color,bottom=false)=>{const x=c*cellSize,y=r*cellSize,fs=Math.max(8,Math.floor(cellSize*.19));ctx.save();ctx.font=`bold ${fs}px sans-serif`;ctx.textAlign='center';ctx.textBaseline='middle';const w=Math.min(cellSize-4,ctx.measureText(t).width+8),h=fs+5;ctx.fillStyle=color;ctx.fillRect(x+(cellSize-w)/2,y+(bottom?cellSize-h-2:2),w,h);ctx.fillStyle='white';ctx.fillText(t,x+cellSize/2,y+(bottom?cellSize-h/2-2:2+h/2));ctx.restore();};
    for(const [r,c] of currentStage.exits||[])if(!globalThis.R2ObstaclePaint?.transport('exit',c*cellSize,r*cellSize,cellSize,'▼'))tileTag(r,c,'▼ 출구','#326b4f',true);
    for(const [i,{from:[r,c],to:[a,b]}] of (currentStage.portals||[]).entries()){const label=String.fromCharCode(65+i);if(!globalThis.R2ObstaclePaint?.transport('portal_in',c*cellSize,r*cellSize,cellSize,label+'↓'))tileTag(r,c,label+' ↓','#3945a4',true);if(!globalThis.R2ObstaclePaint?.transport('portal_out',b*cellSize,a*cellSize,cellSize,label+'↑'))tileTag(a,b,label+' ↑','#0e8495');}
    for(const path of currentStage.belts||[])path.forEach(([r,c],i)=>{const [a,b]=path[(i+1)%path.length];const arrow=a>r?'↓':a<r?'↑':b>c?'→':'←';if(!globalThis.R2ObstaclePaint?.transport('belt',c*cellSize,r*cellSize,cellSize,arrow))tileTag(r,c,arrow,'#805323',true);});
  }

  // 드래그 프리뷰 캔디 쌍 렌더링 (마우스/터치를 떼기 전까지 이동 모습만 미리 보여줌)
  if (dragPreview) {
    const cFrom = board[dragPreview.from.r][dragPreview.from.c];
    const cTo = board[dragPreview.to.r][dragPreview.to.c];
    const t = dragPreview.ratio;

    if (cTo) {
      const toDrawX = (dragPreview.to.c + (dragPreview.from.c - dragPreview.to.c) * t) * cellSize;
      const toDrawY = (dragPreview.to.r + (dragPreview.from.r - dragPreview.to.r) * t) * cellSize;
      drawCandy(cTo, toDrawX, toDrawY, cellSize, 0.96);
    }

    if (cFrom) {
      const fromDrawX = (dragPreview.from.c + (dragPreview.to.c - dragPreview.from.c) * t) * cellSize;
      const fromDrawY = (dragPreview.from.r + (dragPreview.to.r - dragPreview.from.r) * t) * cellSize;
      drawCandy(cFrom, fromDrawX, fromDrawY, cellSize, 1.12);
    }
  }

  // R2: jelly layer count stays visible above candy art, including dark and golden candy.
  globalThis.R2ObstaclePaint?.jellyMarkers(jellyGrid,cellSize,board,frostingGrid);

  // 4) 날아가는 젤리물고기 이펙트
  for (let i = flyingFishes.length - 1; i >= 0; i--) {
    const f = flyingFishes[i];
    f.progress = f.bonusVisual
      ? Math.min(0.999, (performance.now() - f.startedAt) / f.duration)
      : f.progress + Math.min(.05,Math.max(0,dt))*1.56;
    if (f.progress >= 1) {
      const cb = f.onArrive;
      flyingFishes.splice(i, 1);
      if (cb) cb();
      continue;
    }
    const t = f.progress;
    const curX = f.startX + (f.targetX - f.startX) * t;
    const curY = f.startY + (f.targetY - f.startY) * t - Math.sin(t * Math.PI) * 1.8;

    if (visualRandom() < 1-Math.pow(.55,frameUnits)) {
      spawnParticles(curX, curY, '#ffd000', 1);
    }

    ctx.save();
    ctx.translate((curX + 0.5) * cellSize, (curY + 0.5) * cellSize);
    const scale = 1.3 + Math.sin(t * Math.PI) * 0.65;
    const heading=Math.atan2(f.targetY-f.startY-1.8*Math.PI*Math.cos(t*Math.PI),f.targetX-f.startX);
    // Source fish sprite faces left; rotate and flip vertically when headed right.
    ctx.rotate(heading+Math.PI);ctx.scale(scale,Math.cos(heading)>0?-scale:scale);
    drawFishShape(ctx, 0, 0, cellSize * 0.38, CANDY_TYPES[f.color].main);
    ctx.restore();
  }

  // 4-1) 줄무늬 레이저 빔 잔상 이펙트
  for (let i = laserBeams.length - 1; i >= 0; i--) {
    const lb = laserBeams[i];
    lb.alpha -= 0.028*frameUnits;
    if (lb.alpha <= 0) {
      laserBeams.splice(i, 1);
      continue;
    }
    ctx.save();
    ctx.globalAlpha = lb.alpha;
    const beamThickness = cellSize * 0.65 * lb.widthScale * lb.alpha;
    if (lb.dir === 'H') {
      const cy = (lb.r + 0.5) * cellSize;
      ctx.fillStyle = lb.color;
      ctx.fillRect(0, cy - beamThickness / 2, width, beamThickness);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, cy - beamThickness * 0.2, width, beamThickness * 0.4);
    } else {
      const cx = (lb.c + 0.5) * cellSize;
      ctx.fillStyle = lb.color;
      ctx.fillRect(cx - beamThickness / 2, 0, beamThickness, height);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(cx - beamThickness * 0.2, 0, beamThickness * 0.4, height);
    }
    ctx.restore();
  }

  // 4-2) 컬러폭탄 무지개 광선 연결 이펙트
  for (let i = rainbowRays.length - 1; i >= 0; i--) {
    const rr = rainbowRays[i];
    rr.alpha -= 0.024*frameUnits;
    if (rr.alpha <= 0) {
      rainbowRays.splice(i, 1);
      continue;
    }
    ctx.save();
    ctx.globalAlpha = rr.alpha;
    ctx.strokeStyle = rr.color;
    ctx.lineWidth = 5 * rr.alpha;
    ctx.beginPath();
    ctx.moveTo(rr.x1, rr.y1);
    const midX = (rr.x1 + rr.x2) / 2 + (visualRandom() - 0.5) * 14;
    const midY = (rr.y1 + rr.y2) / 2 + (visualRandom() - 0.5) * 14;
    ctx.quadraticCurveTo(midX, midY, rr.x2, rr.y2);
    ctx.stroke();

    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2 * rr.alpha;
    ctx.stroke();
    ctx.restore();
  }

  // 5) 충격파(Shockwave) 이펙트
  for (let i = shockwaves.length - 1; i >= 0; i--) {
    const sw = shockwaves[i];
    sw.radius += (sw.maxRadius - sw.radius) * smooth(.14);
    sw.alpha -= 0.032*frameUnits;
    if (sw.alpha <= 0) {
      shockwaves.splice(i, 1);
      continue;
    }
    ctx.save();
    ctx.strokeStyle = sw.color;
    ctx.globalAlpha = sw.alpha;
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.arc(sw.x, sw.y, sw.radius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // 6) 파티클 이펙트
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.x += p.vx*frameUnits;
    p.y += p.vy*frameUnits;
    p.vy += 0.18*frameUnits;
    p.alpha -= p.decay*frameUnits;
    if (p.alpha <= 0) {
      particles.splice(i, 1);
      continue;
    }
    ctx.save();
    ctx.globalAlpha = p.alpha;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    if(artReady("particle")&&p.size>6)ctx.drawImage(art.particle,p.x-p.size,p.y-p.size,p.size*2,p.size*2);
    else{ctx.arc(p.x,p.y,p.size,0,Math.PI*2);ctx.fill();}
    ctx.restore();
  }

  drawSpriteEffects(dt);
  // 7) 콤보 / 점수 팝업 텍스트
  for (let i = floatingTexts.length - 1; i >= 0; i--) {
    const ft = floatingTexts[i];
    ft.y += ft.vy*frameUnits;
    ft.alpha -= 0.018*frameUnits;
    if (ft.alpha <= 0) {
      floatingTexts.splice(i, 1);
      continue;
    }
    ctx.save();
    ctx.globalAlpha = ft.alpha;
    ctx.font = `bold ${ft.size}px 'Jua', sans-serif`;
    ctx.textAlign = 'center';
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#ffffff';
    ctx.strokeText(ft.text, ft.x, ft.y);
    ctx.fillStyle = ft.color;
    ctx.fillText(ft.text, ft.x, ft.y);
    ctx.restore();
  }

  ctx.restore();
}

function drawFrosting(x, y, size, level) {
  ctx.save();const asset=level===2?'frost2':'frost1';
  if(artReady(asset)){ctx.drawImage(art[asset],x+1,y+1,size-2,size-2);if(level===2){ctx.font=`bold ${Math.floor(size*.28)}px Jua,sans-serif`;ctx.fillStyle='#fff';ctx.textAlign='center';ctx.fillText('2×',x+size/2,y+size*.69);}ctx.restore();return;}
  const pad = 3;
  roundRect(ctx, x + pad, y + pad, size - pad * 2, size - pad * 2, 10);
  ctx.fillStyle = level === 2 ? '#d4a373' : '#faedcd';
  ctx.fill();
  ctx.strokeStyle = level === 2 ? '#9c6644' : '#d4a373';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x + 8, y + size * 0.45);
  ctx.quadraticCurveTo(x + size * 0.5, y + size * 0.3, x + size - 8, y + size * 0.45);
  ctx.stroke();

  if (level === 2) {
    ctx.fillStyle = '#7f4f24';
    ctx.font = `bold ${Math.floor(size * 0.3)}px 'Jua', sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('2x', x + size / 2, y + size * 0.7);
  }
  ctx.restore();
}

function drawMarker(x,y,label,color,center=false){ctx.save();ctx.font=`bold ${Math.floor(cellSize*(center?.6:.36))}px Jua,sans-serif`;ctx.textAlign='center';ctx.textBaseline='middle';const px=x+cellSize*(center?.5:.72),py=y+cellSize*(center?.5:.73);ctx.lineWidth=3;ctx.strokeStyle=color;ctx.strokeText(label,px,py);ctx.fillStyle='#fff';ctx.fillText(label,px,py);ctx.restore();}
function drawCandy(candy, x, y, size, scale = 1) {
  const cx = x + size / 2;
  const cy = y + size / 2;
  const r = size * 0.39;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);

  if(candy.special===SPECIAL.WHEEL){ctx.fillStyle='#a96b46';ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#ffe9c8';ctx.lineWidth=r*.32;ctx.stroke();ctx.fillStyle='#fff2de';ctx.beginPath();ctx.arc(0,0,r*.38,0,Math.PI*2);ctx.fill();ctx.restore();return;}
  const key=candy.special===SPECIAL.COLOR_BOMB?'bomb':'c'+candy.color+(candy.special===SPECIAL.STRIPED_H?'_h':candy.special===SPECIAL.STRIPED_V?'_v':'');
  if(candy.special!==SPECIAL.FISH&&artReady(key)){
    if(candy.special===SPECIAL.WRAPPED){ctx.fillStyle=CANDY_TYPES[candy.color].light;ctx.strokeStyle='#fff';ctx.lineWidth=2;roundRect(ctx,-r*1.08,-r*1.08,r*2.16,r*2.16,7);ctx.fill();ctx.stroke();ctx.strokeStyle='#a64875';ctx.lineWidth=2;ctx.setLineDash([3,3]);ctx.strokeRect(-r*.95,-r*.95,r*1.9,r*1.9);ctx.setLineDash([]);}
    const d=size*(candy.special===SPECIAL.WRAPPED?.79:.96);ctx.drawImage(art[key],-d/2,-d/2,d,d);ctx.restore();return;
  }
  // 바닥 그림자로 스프리트 입체감 부여
  ctx.save();
  ctx.fillStyle = 'rgba(90, 20, 50, 0.16)';
  ctx.beginPath();
  ctx.ellipse(0, r * 0.88, r * 0.72, r * 0.22, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  if (candy.special === SPECIAL.COLOR_BOMB) {
    // 코스믹 컬러폭탄 아트 에셋
    const outerGlow = ctx.createRadialGradient(0, 0, r * 0.3, 0, 0, r * 1.25);
    outerGlow.addColorStop(0, 'rgba(255, 220, 120, 0.45)');
    outerGlow.addColorStop(1, 'rgba(255, 220, 120, 0)');
    ctx.fillStyle = outerGlow;
    ctx.beginPath();
    ctx.arc(0, 0, r * 1.25, 0, Math.PI * 2);
    ctx.fill();

    const grad = ctx.createRadialGradient(-r * 0.35, -r * 0.35, r * 0.12, 0, 0, r * 1.05);
    grad.addColorStop(0, '#7c5338');
    grad.addColorStop(0.55, '#3d2214');
    grad.addColorStop(1, '#1c0d07');
    ctx.fillStyle = grad;
    ctx.strokeStyle = '#fff3b0';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, r * 1.02, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    const dots = ['#ff3b6b', '#ffd000', '#2ec44d', '#2596ff', '#e0aaff', '#ff8c1a'];
    for (let i = 0; i < 8; i++) {
      const ang = candy.pulsePhase + (Math.PI * 2 * i) / 8;
      const dx = Math.cos(ang) * r * 0.58;
      const dy = Math.sin(ang) * r * 0.58;
      ctx.fillStyle = dots[i % dots.length];
      ctx.beginPath();
      ctx.arc(dx, dy, r * 0.18, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.22, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
    return;
  }

  const info = CANDY_TYPES[candy.color] || CANDY_TYPES[0];

  // 포장 캔디(WRAPPED) 포일 포장지 아우라 & 리본 프레임
  if (candy.special === SPECIAL.WRAPPED) {
    const aura = ctx.createRadialGradient(0, 0, r * 0.5, 0, 0, r * 1.32);
    aura.addColorStop(0, 'rgba(255, 215, 0, 0.55)');
    aura.addColorStop(1, 'rgba(255, 215, 0, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, 0, r * 1.32, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = info.light;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.4;
    roundRect(ctx, -r * 1.12, -r * 1.12, r * 2.24, r * 2.24, 11);
    ctx.fill();
    ctx.stroke();
  }

  // 젤리물고기(FISH) 아트 에셋
  if (candy.special === SPECIAL.FISH) {
    drawFishShape(ctx, 0, 0, r * 1.08, info.main, info.light);
    ctx.restore();
    return;
  }

  // 다층 그라데이션 & 림 라이트가 적용된 커스텀 캔디 스프라이트
  const grad = ctx.createRadialGradient(-r * 0.35, -r * 0.38, r * 0.08, r * 0.1, r * 0.15, r * 1.18);
  grad.addColorStop(0, info.rim);
  grad.addColorStop(0.28, info.light);
  grad.addColorStop(0.72, info.main);
  grad.addColorStop(1, info.dark);

  ctx.fillStyle = grad;
  ctx.strokeStyle = 'rgba(255,255,255,0.92)';
  ctx.lineWidth = 2;

  ctx.beginPath();
  if (info.shape === 'berryDrop') {
    // 딸기 젤리빈: 통통한 라운드 드롭 + 꼭지 하이라이트
    ctx.arc(0, r * 0.05, r * 0.96, 0, Math.PI * 2);
  } else if (info.shape === 'hexJewel') {
    // 오렌지 드롭: 둥근 육각형 보석 캔디
    const sides = 6;
    for (let i = 0; i < sides; i++) {
      const a = (Math.PI * 2 * i) / sides - Math.PI / 2;
      const px = Math.cos(a) * r * 1.02;
      const py = Math.sin(a) * r * 1.02;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
  } else if (info.shape === 'starPill') {
    // 레몬 사탕: 부드러운 스타-필 형태
    ctx.ellipse(0, 0, r * 1.06, r * 0.82, -0.25, 0, Math.PI * 2);
  } else if (info.shape === 'cushionSquare') {
    // 청포도 구미: 쿠션 젤리 스퀘어
    roundRect(ctx, -r * 0.9, -r * 0.9, r * 1.8, r * 1.8, r * 0.42);
  } else if (info.shape === 'teardropGem') {
    // 소다 롤리팝: 물방울 젬 형태
    ctx.moveTo(0, -r * 1.06);
    ctx.bezierCurveTo(r * 1.12, -r * 0.2, r * 0.92, r * 1.02, 0, r * 1.02);
    ctx.bezierCurveTo(-r * 0.92, r * 1.02, -r * 1.12, -r * 0.2, 0, -r * 1.06);
  } else if (info.shape === 'diamondOval') {
    // 포도 하트: 하트 캔디 형태
    const topY = -r * 0.35;
    ctx.moveTo(0, r * 0.96);
    ctx.bezierCurveTo(-r * 1.26, r * 0.1, -r * 0.82, -r * 1.06, 0, topY);
    ctx.bezierCurveTo(r * 0.82, -r * 1.06, r * 1.26, r * 0.1, 0, r * 0.96);
  }
  ctx.fill();
  ctx.stroke();

  // 줄무늬 캔디(STRIPED_H / STRIPED_V) 글로우 밴드 & 방향 쉐브론
  if (candy.special === SPECIAL.STRIPED_H || candy.special === SPECIAL.STRIPED_V) {
    ctx.save();
    ctx.clip();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
    if (candy.special === SPECIAL.STRIPED_H) {
      ctx.fillRect(-r * 1.2, -r * 0.56, r * 2.4, r * 0.24);
      ctx.fillRect(-r * 1.2, -r * 0.12, r * 2.4, r * 0.24);
      ctx.fillRect(-r * 1.2, r * 0.34, r * 2.4, r * 0.24);

      ctx.strokeStyle = info.dark;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-r * 0.25, -r * 0.18);
      ctx.lineTo(0, 0);
      ctx.lineTo(-r * 0.25, r * 0.18);
      ctx.moveTo(r * 0.12, -r * 0.18);
      ctx.lineTo(r * 0.37, 0);
      ctx.lineTo(r * 0.12, r * 0.18);
      ctx.stroke();
    } else {
      ctx.fillRect(-r * 0.56, -r * 1.2, r * 0.24, r * 2.4);
      ctx.fillRect(-r * 0.12, -r * 1.2, r * 0.24, r * 2.4);
      ctx.fillRect(r * 0.34, -r * 1.2, r * 0.24, r * 2.4);

      ctx.strokeStyle = info.dark;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-r * 0.18, -r * 0.25);
      ctx.lineTo(0, 0);
      ctx.lineTo(r * 0.18, -r * 0.25);
      ctx.moveTo(-r * 0.18, r * 0.12);
      ctx.lineTo(0, r * 0.37);
      ctx.lineTo(r * 0.18, r * 0.12);
      ctx.stroke();
    }
    ctx.restore();
  }

  // 캔디 상단 광택 하이라이트 & 슈가 스파클
  ctx.fillStyle = 'rgba(255, 255, 255, 0.65)';
  ctx.beginPath();
  ctx.ellipse(-r * 0.32, -r * 0.36, r * 0.3, r * 0.14, -0.5, 0, Math.PI * 2);
  ctx.fill();

  const twinkle = 0.4 + 0.6 * Math.abs(Math.sin(candy.pulsePhase * 0.7));
  ctx.fillStyle = `rgba(255, 255, 255, ${twinkle * 0.85})`;
  ctx.beginPath();
  ctx.arc(r * 0.36, -r * 0.28, r * 0.08, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawFishShape(ctx, cx, cy, r, mainColor, lightColor = '#ffffff') {
  ctx.save();
  ctx.translate(cx, cy);

  ctx.fillStyle = mainColor;
  ctx.beginPath();
  ctx.moveTo(r * 0.45, 0);
  ctx.lineTo(r * 1.05, -r * 0.55);
  ctx.lineTo(r * 0.9, 0);
  ctx.lineTo(r * 1.05, r * 0.55);
  ctx.closePath();
  ctx.fill();

  const grad = ctx.createRadialGradient(-r * 0.2, -r * 0.2, r * 0.1, 0, 0, r);
  grad.addColorStop(0, lightColor);
  grad.addColorStop(0.6, mainColor);
  grad.addColorStop(1, mainColor);

  ctx.fillStyle = grad;
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(-r * 0.1, 0, r * 0.78, r * 0.56, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(-r * 0.42, -r * 0.12, r * 0.17, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#222222';
  ctx.beginPath();
  ctx.arc(-r * 0.45, -r * 0.12, r * 0.08, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function roundRect(ctx, x, y, w, h, radius) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

/* -------------------- 15. 메인 애니메이션 루프 & 힌트 타이머 -------------------- */
function gameLoop(timestamp) {
  const dt = Math.max(0, Math.min(0.05, (timestamp - lastFrameTime) / 1000 || 0.016));
  lastFrameTime = timestamp;

  const gameScreen = document.getElementById('screen-game');
  if (!gameScreen.classList.contains('hidden')) {
    if (!isBusy && !gameOver && hintCells.length === 0) {
      idleTimer += dt;
      if (idleTimer >= 3.8) {
        const moves = findPossibleMoves();
        idleTimer = 0; // retry a failed hint search at the normal interval
        if (moves.length > 0) {
          hintCells = chooseIntroHint(moves);
        }
      }
    }
    drawBoard(dt);
  }
  globalThis.R2_LIVE_TICK?.();

  requestAnimationFrame(gameLoop);
}

/* -------------------- 16. UI 이벤트 바인딩 및 배경 장식 -------------------- */
function createBackgroundBubbles() {
  const container = document.getElementById('bg-decorations');
  if (!container) return;
  for (let i = 0; i < 14; i++) {
    const bubble = document.createElement('div');
    bubble.className = 'bg-bubble';
    const size = 24 + Math.random() * 55;
    bubble.style.width = `${size}px`;
    bubble.style.height = `${size}px`;
    bubble.style.left = `${Math.random() * 100}%`;
    bubble.style.animationDuration = `${10 + Math.random() * 14}s`;
    bubble.style.animationDelay = `${-Math.random() * 15}s`;
    container.appendChild(bubble);
  }
}

function updateAudioButtonsUI() {
  const bgmBtns = document.querySelectorAll('.bgm-toggle-btn');
  bgmBtns.forEach(b => {
    if (b.id === 'btn-bgm-title') {
      b.textContent = sound.bgmMuted ? '🔇 BGM OFF' : '🎵 BGM ON';
    } else {
      b.textContent = sound.bgmMuted ? '🔇 BGM' : '🎵 BGM';
    }
    b.style.opacity = sound.bgmMuted ? '0.6' : '1';
  });

  const sfxBtns = document.querySelectorAll('.sfx-toggle-btn');
  sfxBtns.forEach(b => {
    if (b.id === 'btn-sfx-title') {
      b.textContent = sound.sfxMuted ? '🔇 SFX OFF' : '🔊 SFX ON';
    } else {
      b.textContent = sound.sfxMuted ? '🔇 SFX' : '🔊 SFX';
    }
    b.style.opacity = sound.sfxMuted ? '0.6' : '1';
  });
}

let mapChapter=0,tutorialKey=null;
function closeCampaignMap(){document.getElementById('campaign-map').classList.add('hidden');}
function openCampaignMap(){mapChapter=Math.floor((campaign.highest-1)/50);renderCampaignMap();document.getElementById('campaign-map').classList.remove('hidden');}
function renderCampaignMap(){const first=mapChapter*50+1,last=first+49;
 document.getElementById('map-chapter').textContent=(mapChapter+1)+' / 20 · '+CHAPTER_NAMES[mapChapter];
 document.getElementById('map-progress').textContent=first+'~'+last+'탄 · '+Object.keys(campaign.cleared).filter(k=>+k>=first&&+k<=last).length+'/50 클리어';
 document.getElementById('map-prev').disabled=mapChapter===0;document.getElementById('map-next').disabled=mapChapter===19;
 const grid=document.getElementById('map-grid');grid.replaceChildren();for(let id=first;id<=last;id++){const b=document.createElement('button'),v=campaign.cleared[id];b.type='button';b.disabled=id>campaign.highest;b.className='rounded-xl border-2 py-1 text-sm '+(b.disabled?'bg-gray-100 text-gray-400 border-gray-200':v?'bg-amber-100 border-amber-300 text-amber-900':'bg-pink-500 border-pink-300 text-white');b.style.minHeight='42px';b.textContent=id;const small=document.createElement('div');small.className='text-[10px] leading-none';small.textContent=b.disabled?'🔒':v?'★'.repeat(v.stars)+'☆'.repeat(3-v.stars):'도전';b.appendChild(small);b.addEventListener('click',()=>startStage(id));grid.appendChild(b);}
 document.getElementById('map-continue').textContent=campaign.highest+'탄 도전';
}
function showBoosterTutorial(){tutorialKey=Object.keys(BOOSTER_INFO).find(k=>campaign.granted[k]&&!campaign.seen[k]);if(!tutorialKey){document.getElementById('booster-tutorial').classList.add('hidden');return;}const v=BOOSTER_INFO[tutorialKey];document.getElementById('tutorial-icon').textContent=v.icon;document.getElementById('tutorial-name').textContent=v.name;document.getElementById('tutorial-text').textContent=v.text;document.getElementById('booster-tutorial').classList.remove('hidden');}
function bindUIEvents() {
  document.getElementById('btn-stage-map').addEventListener('click',openCampaignMap);
  document.getElementById('map-close').addEventListener('click',closeCampaignMap);
  document.getElementById('map-prev').addEventListener('click',()=>{if(mapChapter>0){mapChapter--;renderCampaignMap();}});
  document.getElementById('map-next').addEventListener('click',()=>{if(mapChapter<19){mapChapter++;renderCampaignMap();}});
  document.getElementById('map-continue').addEventListener('click',()=>startStage(campaign.highest));
  document.getElementById('tutorial-ok').addEventListener('click',()=>{if(tutorialKey){campaign.seen[tutorialKey]=true;saveCampaign();}showBoosterTutorial();});
  for(const [k,v] of Object.entries(BOOSTER_INFO)){const n=document.createElement('span');n.className='unlock-stage text-[9px] text-pink-800';n.textContent=v.stage+'탄 해금';document.getElementById('booster-'+k).appendChild(n);}
  updateCampaignTitle();
  document.getElementById('btn-skip-bonus').addEventListener('click', requestBonusSkip);
  document.addEventListener('click',e=>{if(e.target.closest('button')&&!e.target.closest('.sfx-toggle-btn,.bgm-toggle-btn,#btn-skip-bonus'))sound.sample('click',1,.22);});
  // BGM 및 SFX 독립 토글
  document.querySelectorAll('.bgm-toggle-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      sound.toggleBGM();
      updateAudioButtonsUI();
    });
  });

  document.querySelectorAll('.sfx-toggle-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      sound.toggleSFX();
      updateAudioButtonsUI();
    });
  });

  // 타이틀 화면 -> 1탄부터 즉시 시작
  const btnStart = document.getElementById('btn-start-game');
  if (btnStart) {
    btnStart.addEventListener('click', () => {
      sound.init();
      sound.playBooster();
      startStage(campaign.highest);
    });
  }

  // 상단 홈 버튼 -> 1탄부터 처음부터 다시 시작 확인
  const btnRestartOne = document.getElementById('btn-restart-from-one');
  if (btnRestartOne) {
    btnRestartOne.addEventListener('click', () => {
      if (isBusy || gameOver || isBonusMode) return;
      openCampaignMap();
    });
  }

  // 특수 캔디 도감 모달
  const btnGuide = document.getElementById('btn-how-to-play');
  if (btnGuide) {
    btnGuide.addEventListener('click', () => {
      sound.init();
      document.getElementById('modal-overlay').classList.remove('hidden');
      document.getElementById('modal-result').classList.add('hidden');
      document.getElementById('modal-confirm').classList.add('hidden');
      document.getElementById('modal-guide').classList.remove('hidden');
    });
  }

  ['btn-close-guide', 'btn-close-guide-bottom'].forEach(id => {
    const el = document.getElementById(id);
    if (el) {
      el.addEventListener('click', () => {
        document.getElementById('modal-overlay').classList.add('hidden');
        document.getElementById('modal-guide').classList.add('hidden');
      });
    }
  });

  // 확인 모달 취소/확인
  const btnConfirmCancel = document.getElementById('btn-confirm-cancel');
  if (btnConfirmCancel) {
    btnConfirmCancel.addEventListener('click', () => {
      document.getElementById('modal-overlay').classList.add('hidden');
      document.getElementById('modal-confirm').classList.add('hidden');
    });
  }

  const btnConfirmOk = document.getElementById('btn-confirm-ok');
  if (btnConfirmOk) {
    btnConfirmOk.addEventListener('click', () => {
      document.getElementById('modal-overlay').classList.add('hidden');
      document.getElementById('modal-confirm').classList.add('hidden');
      startStage(1);
    });
  }

  // 결과 모달 버튼들
  const btnResultHome = document.getElementById('btn-result-home');
  if (btnResultHome) {
    btnResultHome.addEventListener('click', () => {
      document.getElementById('modal-overlay').classList.add('hidden');
      document.getElementById('modal-result').classList.add('hidden');
      document.getElementById('screen-game').classList.add('hidden');
      document.getElementById('screen-title').classList.remove('hidden');
      openCampaignMap();
    });
  }

  const btnResultRetry = document.getElementById('btn-result-retry');
  if (btnResultRetry) {
    btnResultRetry.addEventListener('click', () => {
      startStage(currentStage.id);
    });
  }

  const btnResultNext = document.getElementById('btn-result-next');
  if (btnResultNext) {
    btnResultNext.addEventListener('click', () => {
      const nextId = Math.min(1000000000, currentStage.id + 1);
      startStage(nextId);
    });
  }

  // 하단 부스터 버튼 이벤트
  document.getElementById('booster-wheel').addEventListener('click',()=>toggleBooster('wheel'));
  document.getElementById('booster-ufo').addEventListener('click',async()=>{if(isBusy||gameOver||!campaign.granted.ufo||boosters.ufo<=0)return;isBusy=true;const pool=[];for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++)if(board[r][c]&&board[r][c].color>=0&&!lockGrid[r][c]&&!board[r][c].mystery)pool.push({r,c});if(!pool.length){isBusy=false;spawnFloatingText(COLS/2,ROWS/2,'공격할 수 있는 캔디가 없어요','#ffd36c',18);return;}consumeBooster('ufo');const targets=[];for(let i=0;i<3&&pool.length;i++){const p=pool.splice(Math.floor(Math.random()*pool.length),1)[0];board[p.r][p.c].special=SPECIAL.WRAPPED;targets.push(p);spawnShockwave(p.c,p.r,'#b2a1ff',2);}await delay(300);await destroyCells(targets,false);await processBoardCascade();checkEndGameConditions();isBusy=false;});
  const bHammer = document.getElementById('booster-hammer');
  if (bHammer) bHammer.addEventListener('click', () => toggleBooster('hammer'));

  const bSwitch = document.getElementById('booster-switch');
  if (bSwitch) bSwitch.addEventListener('click', () => toggleBooster('switch'));

  const bBomb = document.getElementById('booster-bomb');
  if (bBomb) bBomb.addEventListener('click', () => toggleBooster('bomb'));

  window.addEventListener('resize', () => {
    if (!document.getElementById('screen-game').classList.contains('hidden')) {
      resizeCanvas();
    }
  });
}

// DOM 로드 완료 즉시 실행
function initApp() {
  createBackgroundBubbles();
  updateAudioButtonsUI();
  bindUIEvents();
  requestAnimationFrame(gameLoop);
}

// R2 boot calls initApp after all adapters are installed.
