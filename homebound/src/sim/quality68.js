'use strict';
// YAR68: shop preview without mutation; QA-only recovery checkpoints.
(()=>{const S=HB.Save50,E=HB.Episode47,Q=HB.QA68={};
HB.shopQuote68=(w,p,k)=>{
 const names=['med','pistolAmmo','food','ammo','shell','smgAmmo','sniperAmmo','grenade','flash','fire','shock','armor','helmet','courierPack','militaryPack'];
 if(!names.includes(k)||!HB.ITEMS[k])return {ok:false,reason:'판매 품목이 아닙니다.',price:0,qty:0};
 const price=HB.itemPrice({kind:k}),gold=w.gold,ammo=HB.AMMO[k],throwable=HB.THROWABLES[k];let qty=1,reason='';
 if(ammo)qty=Math.max(0,Math.min(ammo[1],ammo[2]-p.ammo[ammo[0]].reserve));
 else if(throwable)qty=HB.throwCount(p,k)>=6?0:1;
 if(!HB.safe(w))reason='안전 쉼터에서만 구매할 수 있습니다.';
 else if(gold<price)reason=`금화 ${price-gold}G 부족`;
 else if(!qty)reason=ammo?'예비 탄약 보유 한도 도달':'투척물 보유 한도 도달';
 else if(!ammo&&!throwable){
  const i={kind:k};let fits=false;
  for(const rot of [false,true])for(let y=0;y<p.bag.h;y++)for(let x=0;x<p.bag.w;x++)if(p.bag.fits(i,x,y,rot))fits=true;
  if(!fits)reason='가방 빈 공간 부족';
 }
 return {ok:!reason,reason,price,qty,gold};
};
Q.enabled=search=>new URLSearchParams(search).get('qa')==='1';
Q.storage=(store,qa)=>qa?{getItem:k=>store.getItem('homebound-qa:'+k),setItem:(k,v)=>store.setItem('homebound-qa:'+k,v)}:store;
Q.key='homebound-qa:checkpoint-v68';
Q.format='homebound-qa-checkpoint-v1';
Q.decode=text=>{
 if(typeof text!=='string'||text.length>36*1024*1024)throw Error('QA 체크포인트 파일 크기 오류');
 const d=JSON.parse(text);
 if(d?.format!==Q.format||typeof d.raw!=='string'||typeof d.at!=='string'||!Number.isFinite(Date.parse(d.at)))throw Error('QA 체크포인트 형식 오류');
 const data=JSON.parse(d.raw);if(data.version!==HB.VERSION||data.chapter!==1||!data.story36?.story?.episode47||data.story36.story.choice||data.story36.story.episode47.pending||data.story36.story.episode47.scene)throw Error('지원하지 않는 QA 체크포인트');
 S.decode(d.raw,true);const w=E.retry(d.raw);
 if(w.rest||w.chapter!==1||!E.active(w)||!E.safeEntry(w,w.players[0])||w.tick!==data.tick||w.story.scene!==data.story36.story.scene||w.players[0].x!==data.rest.returnX||w.players[0].y!==data.rest.returnY)throw Error('QA 체크포인트 위치/안전 상태 불일치');
 return {world:w,raw:d.raw,at:d.at,area:w.map.name,tick:w.tick};
};
Q.capture=(w,raw)=>{
 if(!E.active(w)||w.rest||E.state(w).pending||E.state(w).scene||!E.safeEntry(w,w.players[0]))return null;
 const text=JSON.stringify({format:Q.format,at:new Date().toISOString(),raw});
 Q.decode(text);return text;
};
Q.write=(store,w,raw)=>{const text=Q.capture(w,raw);if(text)store.setItem(Q.key,text);return text;};
Q.read=store=>{const text=store.getItem(Q.key);if(!text)throw Error('실제 플레이 체크포인트 없음');return {...Q.decode(text),text};};
})();
