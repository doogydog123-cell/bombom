/* Live-document time only: no persisted timestamp and no offline catch-up. */
'use strict';(function(g){
function create(now,enabled,step,reset=()=>{}){let last=now(),ok=!!enabled();return {poll(){const t=now(),dt=Math.max(0,t-last),next=!!enabled();last=t;if(!next||!ok){ok=next;reset();return 0}if(dt>0)step(dt);return dt},reset(){last=now();ok=!!enabled();reset()}}}
const DURATION_FACTOR=0.3;
const qaMode=typeof location!=='undefined'&&new URLSearchParams(location.search).get('qa')==='1';
const allowedSpeeds=qaMode?[1,1.5,2,10,30,60,100]:[1,1.5,2];
const maxSpeed=level=>qaMode?100:level>=3?2:level>=2?1.5:1;
const speedKey='tinytribe.speed.v95'+(qaMode?'.qa96':'');
let selected=1,levelProvider=()=>1;const clocks=new Set();
const speed=()=>Math.min(selected,maxSpeed(levelProvider()));
function savedSpeed(){try{const v=Number(g.localStorage?.getItem(speedKey));return allowedSpeeds.includes(v)?v:1}catch{return 1}}
function configureSpeed(provider){levelProvider=provider;selected=savedSpeed()}
function setSpeed(value){if(!allowedSpeeds.includes(value)||value>maxSpeed(levelProvider()))return false;for(const c of clocks)c.poll();selected=value;try{g.localStorage?.setItem(speedKey,String(value))}catch{}return true}
function resetSpeed(){selected=savedSpeed();for(const c of clocks)c.reset()}
const displaySeconds=seconds=>Math.ceil(seconds*DURATION_FACTOR/speed()-1e-9);
function attach(enabled,step,reset,rate=null){let suspended=false;const c=create(()=>performance.now(),()=>!suspended&&!g.TinyTribeSession?.paused&&enabled(),dt=>step(dt*(rate===null?speed()/DURATION_FACTOR:rate*speed())),reset);clocks.add(c);setInterval(()=>{if(document.hidden&&!suspended)c.poll()},250);document.addEventListener('visibilitychange',()=>c.poll());window.addEventListener('pagehide',()=>{suspended=true;c.reset()});window.addEventListener('pageshow',()=>{suspended=false;c.reset()});return c}
// Bounded by active jobs, not by elapsed wall time. Walking/work remain separate phases.
function advanceResidents(lab,scheduler,dt,onResult,enabled=()=>true,workRate=1){let changed=false;while(dt>0&&enabled()&&(lab.units.some(u=>u.dest)||[...scheduler?.jobs.values()||[]].some(j=>j.phase!=='ready'))){const n=Math.min(dt,250);dt-=n;if(lab.advance(n))changed=true;for(const r of scheduler?.tick(n*workRate)||[]){onResult(r);changed=true}}return changed}
// Keep the engine's validated small-step events. Never accumulate time without an active job.
function drain(clock,dt,remaining,commit,enabled=()=>true){if(!enabled()||!remaining())return 0;clock+=dt;while(enabled()){const seconds=Math.min(qaMode&&speed()>=10?10:5,remaining());if(!seconds)return 0;if(clock<seconds*1000)return clock;if(!commit(seconds))return 0;clock-=seconds*1000}return 0}
const formatSeconds=seconds=>{const n=displaySeconds(seconds);return [Math.floor(n/3600)&&Math.floor(n/3600)+'시간',Math.floor(n%3600/60)&&Math.floor(n%3600/60)+'분',n%60&&n%60+'초'].filter(Boolean).join(' ')||'0초'};
const api={qaMode,allowedSpeeds,formatSeconds,create,attach,advanceResidents,drain,DURATION_FACTOR,displaySeconds,maxSpeed,speed,configureSpeed,setSpeed,resetSpeed};g.TinyLiveClock=api;if(typeof module!=='undefined')module.exports=api;
})(globalThis);
