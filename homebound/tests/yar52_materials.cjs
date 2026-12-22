const fs=require('fs'),vm=require('vm'),path=require('path'),assert=require('assert');
const root=path.resolve(__dirname,'..');global.window=global;
let count=0,drawCalls=[],clips=0,arcs=[];const ctx=new Proxy({createRadialGradient:()=>({addColorStop(){}}),createLinearGradient:()=>({addColorStop(){}}),measureText:t=>({width:String(t).length*8}),drawImage:(...a)=>{count++;drawCalls.push(a)},clip:()=>clips++,arc:(...a)=>arcs.push(a)},{get:(o,k)=>k in o?o[k]:(()=>{}),set:(o,k,v)=>(o[k]=v,true)});
global.Path2D=class{rect(){}};global.document={getElementById:()=>null,createElement:()=>({width:0,height:0,getContext:()=>ctx})};
global.Image=class{constructor(){this.complete=true;this.naturalWidth=2048;this.naturalHeight=2048;}decode(){return Promise.resolve()}};
for(const m of fs.readFileSync(path.join(root,'index.html'),'utf8').matchAll(/<script src="([^"]+)"/g)){if(m[1]==='src/main.js')continue;vm.runInThisContext(fs.readFileSync(path.join(root,m[1]),'utf8'),{filename:m[1]});}
// Actual RC3 metadata, not invented fixtures; browser image decoder mocked.
for(const [k,v] of Object.entries(HB3.actors)){let a=JSON.parse(fs.readFileSync(path.join(root,'runtime',v.path),'utf8'));for(const sp of Object.values(a.animations))for(const dir of sp.directions)for(const f of dir){f.art[0]=k.split('/')[0]+'/'+f.art[0];assert(fs.existsSync(path.join(root,'runtime',f.art[0])),f.art[0]);}HBQ.data[k]=a;HBQ.wait[k]=Promise.resolve(a);}

(async()=>{
 await HB.Art.load();assert(await HB.Quarter46.prepare());HBQ.production=true;
 const Q=HBQ,R={},t=(k,f)=>{try{f();R[k]=true;}catch(e){R[k]=false;console.error(k,e.stack)}};
 t('17 material files warmed, all 20 profiles reference existing materials',()=>{
  assert.equal(Q.materialFiles52.length,17);for(const f of Q.materialFiles52)assert(fs.existsSync(path.join(root,'runtime',f)));
  for(const [type] of Object.values(Q.profiles48))assert(Q.materialFiles52.includes('materials52/'+type+'.webp'));
 });
 t('all CH1 maps draw new floor materials without altering map',()=>{
  const w=new HB.StoryWorld(42),r=new HB.Renderer();
  for(const scene of Object.keys(HB3.scenes)){w.enterStory(scene);const before=JSON.stringify(w.map),start=drawCalls.length;
   HB.Quarter46.draw(r,w,new HB.Camera(w),{light:true,darkness:.83},1/60);
   assert(drawCalls.slice(start).some(a=>a[0]===Q.pages['materials52/'+(Q.profiles48[scene]||Q.profiles48.hotel)[0]+'.webp']),scene);
   assert.equal(JSON.stringify(w.map),before,scene);
  }
 });
 t('material atlas stays resident across cache retirement and map change',()=>{
  const w=new HB.StoryWorld(42),r=new HB.Renderer();
  w.enterStory('street');w.tick=120;HB.Quarter46.draw(r,w,new HB.Camera(w),{light:false},1/60);
  assert(!Q.retire.some(k=>k.startsWith('materials52/')));
  const im=Q.pages['materials52/wood.webp'];w.enterStory('hotel');w.tick=121;HB.Quarter46.draw(r,w,new HB.Camera(w),{light:false},1/60);
  assert.strictEqual(Q.pages['materials52/wood.webp'],im);
 });
 t('visible trace clipping: hidden endpoint, entering visible room, entirely visible',()=>{
  const room={show:(x,y)=>x>=100&&x<200};
  assert.equal(Q.visibleTrail52(room,{x:110,y:20,h:30},{x:250,y:20,h:60}),null);
  const a=Q.visibleTrail52(room,{x:80,y:20,h:20},{x:140,y:20,h:80});assert(a.x>=100&&a.x<=104);assert(a.h>=40&&a.h<=44);
  assert.deepEqual(Q.visibleTrail52(room,{x:120,y:20,h:40},{x:140,y:20,h:80}),{x:120,y:20,h:40});
 });
 t('real closed partition suppresses hidden grenade and impact, visible wall impact retained',()=>{
  const w=new HB.StoryWorld(42);w.enterStory('street');w.enemies=[];w.loot=[];w.itemDrops=[];
  w.map.w=640;w.map.h=400;w.map.blocks=[{id:'partition',kind:'wall',x:304,y:0,w:16,h:400}];w.map.portals=[];w.map.lamps=[];
  const p=w.players[0];p.x=200;p.y=200;
  w.grenades=[{x:400,y:200,z:0,kind:'grenade'}];w.fx=[{kind:'impact',x:400,y:200,h:60,a:Math.PI,t:.2,max:.24},{kind:'impact',x:304,y:200,h:60,a:Math.PI,t:.2,max:.24}];
  w.shots=[{x:400,y:200,h:60,origin:{x:200,y:200,h:60,t:w.tick}}];
  const calls=[],fx=Q.fx;Q.fx=(...a)=>calls.push(a);
  try{const start=drawCalls.length;HB.Quarter46.draw(new HB.Renderer(),w,new HB.Camera(w),{light:false},1/60);assert(!Q.room.show(400,200));assert(Q.room.show(200,200));
   assert.equal(calls.filter(a=>a[1]==='concrete').length,1);assert(!drawCalls.slice(start).some(a=>a[0]===Q.pages['items/drop/grenade.png']&&a[3]===18));
  }finally{Q.fx=fx;}
 });
 t('v51 save reads into isolated v52 slot',()=>{
  const w=new HB.StoryWorld(42);HB.Episode47.enable(w);w.enemies=[];assert(w.storyRest('mid',{x:200,y:200}));
  const d=JSON.parse(HB.Save50.encode(w));d.version='0.0.51-beta1';const raw=JSON.stringify(d);
  const s=new Map([[HB.PREV_STORY_SAVE52,raw]]),store={getItem:k=>s.get(k)||null,setItem:(k,v)=>s.set(k,v)};
  assert(HB.Save50.load(store,true).world.rest);assert.equal(HB.Save50.key(w),'homebound-story-v66');assert.equal(s.get(HB.PREV_STORY_SAVE52),raw);assert(!s.has(HB.STORY_SAVE_KEY));
 });
 console.log(JSON.stringify(R,null,2));if(Object.values(R).some(v=>!v))process.exitCode=1;
})().catch(e=>{console.error(e);process.exitCode=1});
