const fs=require('fs'),vm=require('vm'),path=require('path'),assert=require('assert');
const root=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8'),html=read('index.html');
let n=0;async function t(name,f){await f();console.log('PASS '+name);n++}
function fixture(fail=false){
 const nodes=new Map(),updates=[];
 const loading={hidden:false,classList:{add(){}},set textContent(v){nodes.delete('loadStatus66');updates.push(v)}};
 const status={set textContent(v){updates.push(v)}};
 nodes.set('loading',loading);nodes.set('loadStatus66',status);
 const c=vm.createContext({setTimeout,clearTimeout,console,HB:{COURIER:{},COURIER_IMAGES:Object.fromEntries(Array.from({length:126},(_,i)=>['asset'+i,'asset'+i+'.png'])),SPRITES:{},MOVE_SPEC:{},MOVE_DATA:{}},document:{getElementById:k=>nodes.get(k)||null},Image:class{async decode(){if(fail&&this.src==='asset4.png')throw Error('decode');}},HBMove:{create:()=>({})},HBAtlas:{create:()=>({})}});
 vm.runInContext(read('src/view/sprites.js'),c);return {c,nodes,updates,loading,status};
}
(async()=>{
 await t('actual asset loader completes 126 decodes without replacing loading card children',async()=>{const f=fixture();await f.c.HB.Art.load();assert.equal(f.nodes.get('loadStatus66'),f.status);assert.equal(f.updates.length,126);assert(f.updates.at(-1).endsWith('126/126'));assert(f.c.HB.Art.ready);});
 await t('failed decode preserves status node and propagates real error',async()=>{const f=fixture(true);await assert.rejects(f.c.HB.Art.load(),/asset4/);assert.equal(f.nodes.get('loadStatus66'),f.status);assert(!f.c.HB.Art.ready);assert(f.updates.length<126);});
 await t('loader works without optional progress text node',async()=>{const f=fixture();f.nodes.delete('loadStatus66');await f.c.HB.Art.load();assert(f.c.HB.Art.ready);assert.equal(f.updates.length,0);});
 await t('generated global script error handler preserves loading card',()=>{const f=fixture();let handler;class ErrorEvent{};Object.assign(f.c,{window:{addEventListener:(k,h)=>handler=h},ErrorEvent});const inline=html.match(/<script>(window\.addEventListener\('error'[\s\S]*?)<\/script>/)[1];vm.runInContext(inline,f.c);handler({target:{tagName:'SCRIPT',getAttribute:()=> 'missing.js'}});assert.equal(f.nodes.get('loadStatus66'),f.status);assert(f.updates.at(-1).includes('missing.js'));f.nodes.delete('loadStatus66');assert.doesNotThrow(()=>handler({target:{tagName:'SCRIPT'}}));});
 await t('actual async boot continuation runs after real asset loader, failure preserves original error',async()=>{const main=read('src/main.js'),segment=main.slice(main.indexOf("let bootStage67="),main.lastIndexOf('})();'));for(const fail of [false,true]){const f=fixture(fail);let booted=0;const errors=[];Object.assign(f.c,{$:id=>f.nodes.get(id),status:{},V46:{prepare:async()=>true},boot:()=>booted++,console:{error:e=>errors.push(e),warn(){}}});await vm.runInContext(segment,f.c);assert.equal(booted,fail?0:1);assert.equal(errors.length,fail?1:0);assert.equal(f.nodes.get('loadStatus66'),f.status);if(fail)assert(/asset4/.test(errors[0].message));else assert(f.updates.at(-1).includes('2.5D'));}});
 await t('old YAR66 destructive update is caught by same DOM invariant',()=>{const f=fixture();f.loading.textContent='126/126';assert.equal(f.nodes.get('loadStatus66'),undefined);});
 await t('v66 save migration and separate keys',()=>{const c=vm.createContext({console,document:{getElementById:()=>null}});c.window=c;for(const m of html.matchAll(/<script src="([^"]+)"/g))if(m[1]!=='src/main.js')vm.runInContext(read(m[1]),c,{filename:m[1]});vm.runInContext(`const w=new HB.StoryWorld(42);HB.Episode47.enable(w);w.storyRest('mid',{x:200,y:200});const d=JSON.parse(HB.Save50.encode(w));d.version='0.0.66-beta1';const raw=JSON.stringify(d),m=new Map([[HB.PREV_STORY_SAVE67,raw]]);const v=HB.Save50.load({getItem:k=>m.get(k)||null},true).world;if(!v.rest||HB.Save50.key(v)!=='homebound-story-v68'||m.get('homebound-story-v66')!==raw||m.has(HB.STORY_SAVE_KEY)||!HB.Save50.keys(false).includes('homebound-system-v66'))throw Error('migration');`,c);});
 console.log(n+'/7 passed');
})().catch(e=>{console.error(e);process.exitCode=1});
