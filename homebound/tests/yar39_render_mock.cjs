const fs=require('fs'),vm=require('vm'),path=require('path'),assert=require('assert');
const root=path.resolve(__dirname,'..');global.window=global;
const ctx=new Proxy({createRadialGradient:()=>({addColorStop(){}}),createLinearGradient:()=>({addColorStop(){}}),measureText:t=>({width:String(t).length*8})},{get:(o,k)=>k in o?o[k]:(()=>{}),set:(o,k,v)=>(o[k]=v,true)});
global.document={getElementById:()=>null,createElement:()=>({width:0,height:0,getContext:()=>ctx})};global.Image=class{constructor(){this.complete=true;this.naturalWidth=2048;this.naturalHeight=2048;}decode(){return Promise.resolve()}};
for(const m of fs.readFileSync(path.join(root,'index.html'),'utf8').matchAll(/<script src="([^"]+)"/g)){if(m[1]==='src/main.js')continue;vm.runInThisContext(fs.readFileSync(path.join(root,m[1]),'utf8'),{filename:m[1]});}
(async()=>{await HB.Art.load();const w=new HB.StoryWorld(42),r=new HB.Renderer(),R={};
for(const k of Object.keys(HB.CH3.maps)){w.enterStory(k);for(const light of [false,true]){r.draw(w,new HB.Camera(w),{light,darkness:.7,debug:false});R[k+' light='+light]=true;}}
w.story.flags.chapter39=3;w.story.flags.fatherJoined=true;w.enemies=[];assert(w.storyRest('end',w.map.portals.find(o=>o.id==='endRest3')));r.draw(w,new HB.Camera(w),{light:true,darkness:.7});R.endCamp=true;
console.log(JSON.stringify(R,null,2));})().catch(e=>{console.error(e);process.exitCode=1;});
