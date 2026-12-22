'use strict';
/* ---------- 그림 미리 올려 두기 ----------
   그림은 처음 그려질 때 그래픽 카드로 올라가느라 잠깐 멈춘다. 전투 전에 화면 구석에 아주 작게 그려 미리 올린다. */
const WARM={q:null,on:false};
function warmList(){const o=[],m=L=>{if(Array.isArray(L)&&L.length&&L[L.length-1]?.c)o.push(L[L.length-1].c)};
 for(const v of Object.values(SBG))if(v instanceof HTMLCanvasElement)o.push(v);
 for(const [k,v] of Object.entries(SFX)){if(v instanceof HTMLImageElement)o.push(v);else if(Array.isArray(v))v.forEach(m)}
 for(const b of Object.values(BIT))m(b.m);
 for(const s of Object.values(SPIC))if(s.ok)for(const p of Object.values(s))if(p&&p.m)m(p.m);
 return o}
/* 한 프레임에 몇 장씩만. 전투 중에는 쉬고, 시작 화면이나 스튜디오에서 이어 간다 */
function warmTick(){if(!WARM.on||WARM.q&&!WARM.q.length||MS.on&&MS.state==='play'&&!MS.pause)return;WARM.q??=warmList();
 ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=.004;ctx.globalCompositeOperation='source-over';for(let i=0;i<3&&WARM.q.length;i++)ctx.drawImage(WARM.q.shift(),0,0,2,2);ctx.restore()}
