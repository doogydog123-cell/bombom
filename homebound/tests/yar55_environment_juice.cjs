const fs=require('fs'),vm=require('vm'),path=require('path'),assert=require('assert');
const root=path.resolve(__dirname,'..');global.window=global;
let strokes=0,labels=[],alphas=[],lines=[],fills=0;
const ctx=new Proxy({save(){},restore(){},setTransform(){},createRadialGradient:()=>({addColorStop(){}}),stroke(){strokes++;alphas.push(this.globalAlpha)},moveTo(...v){lines.push(v)},lineTo(...v){lines.push(v)},fillText(t){labels.push(t)},fillRect(){fills++}},{get:(o,k)=>k in o?o[k]:(()=>{}),set:(o,k,v)=>(o[k]=v,true)});
global.document={getElementById:()=>null,createElement:()=>({getContext:()=>ctx})};
global.Image=class{constructor(){this.complete=true;this.naturalWidth=2048;this.naturalHeight=2048;}decode(){return Promise.resolve()}};
for(const m of fs.readFileSync(path.join(root,'index.html'),'utf8').matchAll(/<script src="([^"]+)"/g)){if(m[1]!=='src/main.js')vm.runInThisContext(fs.readFileSync(path.join(root,m[1]),'utf8'),{filename:m[1]});}
const J=HB.Juice53,V=HB.Quarter46,R={}; V.ready=true;
const t=(k,f)=>{try{f();R[k]=true;}catch(e){R[k]=false;console.error(k,e.stack)}};
const mk=()=>{const w=new HB.StoryWorld(42);w.enterStory('street');w.enemies=[];w.map.blocks=[];w.players[0].x=400;w.players[0].y=350;return w;};
const enemy=(w,id=700)=>({id,x:w.players[0].x+60,y:w.players[0].y,r:13,kind:'walker',hp:100,max:100,aim:0});
const hit=(w,e,n=10)=>w.hurt(e,n,w.players[0],0,0,{x:e.x,y:e.y,h:42,slot:3});
const mouse={mouse:{active:true,x:700,y:320}};
const draw=(w,mode='normal',active=true,dt=0)=>J.draw(ctx,w,{juice:mode},mouse,active,dt);

(async()=>{await HB.Art.load();
const N=HB.Juice55;
const draw55=(w,mode='normal',active=true,menu=false,dt=0,dialogue=false)=>N.draw(ctx,w,{juice:mode},active,menu,dt,dialogue);
const impact=(w,kind='wood',x=450,y=350)=>N.impact(w,x,y,40,Math.PI,kind);
t('actual shot hits wood without removing collider',()=>{const w=mk(),p=w.players[0];w.map.blocks=[{x:455,y:330,w:20,h:40,kind:'furniture'}];w.shots=[{x:450,y:350,h:40,angle:0,remaining:100,p,damage:30,slot:3}];w.combat([{}],HB.STEP);assert.equal(w.map.blocks.length,1);assert.equal(N.state(w).bursts[0].kind,'wood');});
t('actual barrel shot removes existing explosive and queues one debris burst',()=>{const w=mk(),p=w.players[0];w.map.blocks=[{x:455,y:330,w:24,h:24,kind:'barrel'}];w.shots=[{x:450,y:340,h:40,angle:0,remaining:100,p,damage:30,slot:3}];w.combat([{}],HB.STEP);assert.equal(w.map.blocks.length,0);assert.equal(N.state(w).bursts[0].kind,'barrel');assert(w.events.includes('blast'));});
t('pellet merge, bounded effect queue and expiration',()=>{const w=mk();for(let i=0;i<7;i++)impact(w,'glass',450+i);assert.equal(N.state(w).bursts.length,1);for(let i=0;i<30;i++)impact(w,'metal',450+i*16);assert.equal(N.state(w).bursts.length,12);HBQ.room={show:()=>true};for(let i=0;i<6;i++)draw55(w,'normal',true,false,.1);assert.equal(N.state(w).bursts.length,0);});
t('hidden contact and fragment points suppressed, visible audio once',()=>{const w=mk();impact(w,'glass');HBQ.room={show:()=>false};let b=strokes;assert.deepStrictEqual(draw55(w),[]);assert.equal(strokes,b);HBQ.room={show:()=>true};assert.deepStrictEqual(draw55(w),['surface55:glass']);assert(strokes>b);assert.deepStrictEqual(draw55(w),[]);});
t('audio capped to two, repeated surfaces throttled',()=>{const w=mk();HBQ.room={show:()=>true};for(const k of ['glass','wood','metal','concrete'])impact(w,k);assert.equal(draw55(w).length,2);w.tick+=4;impact(w,'glass');assert.deepStrictEqual(draw55(w),[]);});
t('low reduces particles; off clears, no RNG or sim mutation',()=>{const w=mk();HBQ.room={show:()=>true};impact(w,'glass');let b=strokes;const snap=JSON.stringify([w.map,w.players,w.events,w.fx,w.tick]),rng=w.random.state();draw55(w);const n=strokes-b;b=strokes;draw55(w,'low');assert(strokes-b<n);assert.equal(JSON.stringify([w.map,w.players,w.events,w.fx,w.tick]),snap);assert.equal(w.random.state(),rng);draw55(w,'off');assert.equal(N.state(w).bursts.length,0);});
t('arrival cue waits for dialogue; no replay on restored save or return',()=>{const w=mk(),p=w.players[0],E=HB.Episode47,d=E.defs[4];E.enable(w);assert(E.arrive(w,p,d,{id:d.portal}));assert(N.state(w).arrival);assert.deepStrictEqual(draw55(w,'normal',true,false,0,true),[]);assert(N.state(w).arrival);assert.deepStrictEqual(draw55(w),['shelter55']);assert.deepStrictEqual(draw55(w),[]);const restored=HB.Save50.decode(HB.Save50.encode(w),true);assert.deepStrictEqual(draw55(restored),[]);});
t('menu and map transitions clear particles',()=>{const w=mk();impact(w);draw55(w,'normal',true,true);assert(!N.state(w).bursts.length);impact(w);w.enterStory('hotel');assert(!N.state(w).bursts.length);});
t('v54 save migration separate current key',()=>{const w=mk();assert(w.storyRest('mid',{x:400,y:350}));const d=JSON.parse(HB.Save50.encode(w));d.version='0.0.54-beta1';const raw=JSON.stringify(d),s=new Map([[HB.PREV_STORY_SAVE55,raw]]),store={getItem:k=>s.get(k)||null,setItem:(k,v)=>s.set(k,v)};assert(HB.Save50.load(store,true).world.rest);assert.equal(HB.Save50.key(w),'homebound-story-v67');assert.equal(s.get(HB.PREV_STORY_SAVE55),raw);assert(!s.has(HB.STORY_SAVE_KEY));});
console.log(JSON.stringify(R,null,2));if(Object.values(R).some(v=>!v))process.exitCode=1;

})().catch(e=>{console.error(e);process.exitCode=1});
