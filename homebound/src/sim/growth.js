'use strict';
// YAR32: inventory growth, equipment, rest services. All transactions are synchronous.
HB.GEAR={head:'머리',armor:'몸통',legs:'다리',feet:'신발',hands:'장갑',pack:'가방',accessory1:'장신구 1',accessory2:'장신구 2'};
Object.assign(HB.ITEMS,{
 helmet:{name:'군용 헬멧',w:2,h:2,kg:1.4,gear:'head',def:.09,art:'helmet_military'},
 beanie:{name:'비니',w:1,h:1,kg:.2,gear:'head',def:.02,art:'hat_beanie'},
 jacket:{name:'방호 재킷',w:2,h:2,kg:1.2,gear:'armor',def:.10,art:'jacket_courier'},
 pants:{name:'청바지',w:2,h:2,kg:.9,gear:'legs',def:.05,art:'pants_denim'},
 knee:{name:'무릎 보호대',w:2,h:1,kg:.7,gear:'legs',def:.09,art:'guard_knee'},
 boots:{name:'군화',w:2,h:1,kg:1.1,gear:'feet',def:.04,art:'boots_military'},
 gloves:{name:'전술 장갑',w:1,h:1,kg:.3,gear:'hands',def:.03,art:'gloves_tactical'},
 courierPack:{name:'배낭',w:2,h:2,kg:.9,gear:'pack',capacity:[8,6,26],art:'bag_courier'},
 militaryPack:{name:'군용 배낭',w:3,h:2,kg:1.7,gear:'pack',capacity:[9,7,32],art:'bag_military'},
 flashlight:{name:'고출력 조명 모듈',w:1,h:1,kg:.2,gear:'accessory1',art:'att_flashlight'},
 grip:{name:'안정화 손잡이',w:1,h:1,kg:.2,gear:'accessory2',art:'att_foregrip'}
});Object.assign(HB.ITEMS.armor,{gear:'armor',def:.20});
HB.gearKey=i=>HB.ITEMS[i?.kind]?.gear||null;
HB.TRAIN={health:'체력',strength:'힘',endurance:'지구력',agility:'민첩',aim:'사격술'};
HB.stat=(p,k)=>p.training?.[k]||0;
HB.maxHP=p=>100+HB.stat(p,'health')*8;HB.maxST=p=>100+HB.stat(p,'endurance')*10;
HB.capacity=b=>HB.ITEMS[b.equip.pack?.kind]?.capacity||[8,5,20];
HB.weightLimit=p=>HB.capacity(p.bag)[2]+HB.stat(p,'strength')*2;
HB.loadState=p=>{const ratio=p.bag.weight()/HB.weightLimit(p);return {ratio,label:ratio<=.4?'가벼움':ratio<=.7?'보통':ratio<=1?'무거움':'과적',speed:ratio<=.4?1:ratio<=.7?.92:ratio<=1?.8:.6,st:ratio<=.4?1:ratio<=.7?1.2:1.5};};
HB.trainingCost=(p,k)=>Math.round(80*1.5**HB.stat(p,k));
HB.train=(w,p,k)=>{if(!HB.safe(w)||!Object.hasOwn(HB.TRAIN,k)||HB.stat(p,k)>=Math.min(10,(w.chapter||1)*2))return false;const cost=HB.trainingCost(p,k);if(w.gold<cost)return false;w.gold-=cost;p.training??={};p.training[k]=HB.stat(p,k)+1;if(k==='health')p.hp+=8;if(k==='endurance')p.stamina+=10;return true;};
HB.defense=p=>Math.min(.65,Object.values(p.bag?.equip||{}).reduce((s,i)=>s+(HB.ITEMS[i.kind]?.def||0)*(i.durability===0?0:1)*(HB.RARITIES[i.rarity]?.mul||1),0));
HB.armorDamage=(p,n)=>{const value=Math.max(1,Math.round(n*(1-HB.defense(p))));for(const i of Object.values(p.bag?.equip||{}))if(HB.ITEMS[i.kind]?.def)i.durability=Math.max(0,(i.durability??100)-Math.max(1,Math.ceil(n/12)));return value;};
HB.repairCost=p=>Object.values(p.bag.equip).reduce((s,i)=>s+(HB.ITEMS[i.kind]?.def?Math.ceil((100-(i.durability??100))*.4):0),0);
HB.repair=(w,p)=>{const cost=HB.repairCost(p);if(!HB.safe(w)||!cost||w.gold<cost)return false;w.gold-=cost;for(const i of Object.values(p.bag.equip))if(HB.ITEMS[i.kind]?.def)i.durability=100;return true;};
// Preserve IDs and positions when swapping gear; rollback the entire transaction on insufficient space.
HB.resizeBag=(b,w,h)=>{if(b.items.some(i=>{const d=HB.ITEMS[i.kind];return i.x+(i.rot?d.h:d.w)>w||i.y+(i.rot?d.w:d.h)>h;}))return false;b.w=w;b.h=h;return true;};
const growthIP=HB.Inventory.prototype,gearEquip0=growthIP.equipItem,gearUnequip0=growthIP.unequip;
growthIP.equipItem=function(i){const key=HB.gearKey(i);if(!key)return gearEquip0.call(this,i);if(!this.items.includes(i))return false;const before={items:this.items.slice(),equip:{...this.equip},w:this.w,h:this.h,next:this.next};const rollback=()=>{Object.assign(this,before);return false;};const previous=this.equip[key];this.remove(i);this.equip[key]=i;if(key==='pack'&&!HB.resizeBag(this,...HB.capacity(this).slice(0,2)))return rollback();if(previous&&!this.add(previous))return rollback();return true;};
growthIP.unequip=function(key){if(key!=='pack')return gearUnequip0.call(this,key);const i=this.equip.pack;if(!i)return false;const before={items:this.items.slice(),equip:{...this.equip},w:this.w,h:this.h,next:this.next};delete this.equip.pack;if(!HB.resizeBag(this,8,5)||!this.add(i)){Object.assign(this,before);return false;}return true;};
// Keep the inventory ID when sorting, so quick slots remain attached to the correct item.
growthIP.sort=function(){const tmp=new HB.Inventory();tmp.w=this.w;tmp.h=this.h;const sorted=this.items.slice().sort((a,b)=>HB.ITEMS[b.kind].w*HB.ITEMS[b.kind].h-HB.ITEMS[a.kind].w*HB.ITEMS[a.kind].h);for(const i of sorted)if(!tmp.add(i))return false;this.items=tmp.items.map((v,j)=>({...v,id:sorted[j].id}));return true;};
HB.stash=w=>{if(!w.storage){w.storage=new HB.Inventory();w.storage.w=10;w.storage.h=6;}return w.storage;};
HB.transfer=(w,p,dir,id)=>{if(!HB.safe(w)||!['deposit','withdraw'].includes(dir))return false;const s=HB.stash(w),from=dir==='deposit'?p.bag:s,to=dir==='deposit'?s:p.bag,i=from.items.find(q=>q.id===id);if(!i||i.locked||!to.add(i))return false;from.remove(i);return true;};
HB.expandStorage=w=>{if(!HB.safe(w))return false;const s=HB.stash(w),cost=100+(s.h-6)*75;if(s.h>=10||w.gold<cost)return false;w.gold-=cost;s.h++;return true;};
HB.disassemble=(w,p,i)=>{if(!HB.safe(w)||!p.bag.items.includes(i)||i.locked||(!HB.gearKey(i)&&i.kind!=='scrap'))return false;const bonus={common:0,uncommon:1,rare:2,epic:3,legendary:4}[i.rarity]||0;p.materials.metal+=1+bonus;if(bonus>=2)p.materials.spring++;p.bag.remove(i);return true;};
const growthUse0=HB.ExploreWorld.prototype.use;
HB.ExploreWorld.prototype.use=function(p,id){const i=p.bag.items.find(q=>q.id===id);if(!i||p.hp<=0)return false;if(HB.gearKey(i))return p.bag.equipItem(i);if(['food','med'].includes(i.kind)){if(p.hp>=HB.maxHP(p)&&(i.kind!=='food'||p.stamina>=HB.maxST(p)))return false;p.hp=Math.min(HB.maxHP(p),p.hp+(i.kind==='med'?35:10));if(i.kind==='food')p.stamina=Math.min(HB.maxST(p),p.stamina+25);p.bag.remove(i);return true;}return growthUse0.call(this,p,id);};
HB.assignQuick=(p,slot,id)=>{if(![0,1].includes(slot))return false;p.quick??=[null,null];if(id==null){p.quick[slot]=null;return true;}const i=p.bag.items.find(q=>q.id===id);if(!i||!['food','med'].includes(i.kind))return false;p.quick[slot]=i.kind;return true;};
HB.useQuick=(w,p,slot)=>{const kind=p.quick?.[slot],i=p.bag.items.find(q=>q.kind===kind&&!q.locked);return !!i&&w.use(p,i.id);};
const growthStep0=HB.ExploreWorld.prototype.step;HB.ExploreWorld.prototype.step=function(actions,dt){if(this.phase!=='lost')actions.forEach((a,i)=>{if(a.quick!=null&&this.players[i]){const p=this.players[i];this.notice=HB.useQuick(this,p,a.quick)?'퀵슬롯 사용 완료':'퀵슬롯: 아이템 없음 또는 회복 불필요';}});return growthStep0.call(this,actions,dt);};
const growthMotion0=HB.World.prototype.motion;HB.ExploreWorld.prototype.motion=function(p,a,x,y,dt){const l=HB.loadState(p),before=p.stamina,roll=p.dashTime>0,over=l.ratio>1;const input=over?{...a,sprint:!!p.runMode!==!!a.runToggle}:a;const v=growthMotion0.call(this,p,input,x,y,dt);if(p.hp<=0)return v;const spent=before-p.stamina;if(spent>0)p.stamina=Math.max(0,before-spent*(p.running?l.st:1));else if(!p.running&&!p.recoverDelay&&!p.dashTime&&!roll)p.stamina=Math.min(HB.maxST(p),before+(p.crouch?20:10)*(1+HB.stat(p,'endurance')*.05)*dt);const f=l.speed*(1+HB.stat(p,'agility')*.025);return{x:v.x*f,y:v.y*f};};
const growthDamage0=HB.weaponStats;HB.weaponStats=(p,k)=>{const s=growthDamage0(p,k);if(k===4)s.damage=Math.round(s.damage*(1+HB.stat(p,'strength')*.04));return s;};
const growthSpread0=HB.spread;HB.spread=p=>growthSpread0(p)*(p.bag?(1+Math.max(0,HB.loadState(p).ratio-.4)*.22):1)*Math.max(.65,1-HB.stat(p,'aim')*.035-(p.bag?.equip.accessory2?.kind==='grip'?.06:0));
const growthLoot0=HB.lootTable;HB.lootTable=(b,r)=>[...growthLoot0(b,r),...({경찰서:['helmet','boots','militaryPack','gloves'],마트:['courierPack','food'],병원:['jacket','med'],전파소:['flashlight','grip'],주택:['beanie','pants','courierPack'],아파트:['pants','knee','beanie']}[b]||[])];
// Fixed starting slots stay compatible with YAR31. No story unlocks added.
const growthInit0=HB.initSurvivor;HB.initSurvivor=p=>{growthInit0(p);p.training={};p.quick=['med','food'];};
const growthNext0=HB.nextChapter;HB.nextChapter=w=>{const n=growthNext0(w);if(n){n.storage=HB.stash(w);n.players.forEach((p,i)=>{p.training={...w.players[i].training};p.quick=[...(w.players[i].quick||['med','food'])];});}return n;};
const growthSave0=HB.saveData,growthRestore0=HB.restoreData;HB.SAVE_KEY='homebound-system-v4';
HB.saveData=w=>{const d=growthSave0(w),s=HB.stash(w);return {...d,storage:{w:s.w,h:s.h,next:s.next,items:s.items,equip:{}}};};
HB.validateInventory=(b,maxW=10,maxH=10)=>{if(!b||!Number.isInteger(b.w)||!Number.isInteger(b.h)||b.w<1||b.h<1||b.w>maxW||b.h>maxH||!Array.isArray(b.items)||!b.equip||!Number.isInteger(b.next)||b.next<1)throw Error('가방 데이터 오류');const tmp=new HB.Inventory();tmp.w=b.w;tmp.h=b.h;const ids=new Set();for(const i of b.items){if(!Object.hasOwn(HB.ITEMS,i.kind)||!Number.isInteger(i.id)||i.id<1||i.id>=b.next||ids.has(i.id)||!Number.isInteger(i.x)||!Number.isInteger(i.y)||!tmp.fits(i,i.x,i.y,i.rot))throw Error('아이템 데이터 오류');ids.add(i.id);tmp.items.push(i);}for(const [k,i] of Object.entries(b.equip)){if(!Object.hasOwn(HB.ITEMS,i.kind)||String(HB.ITEMS[i.kind].slot||HB.gearKey(i))!==k)throw Error('장착 데이터 오류');}return b;};
HB.restoreData=d=>{if(!d||!Array.isArray(d.players)||!Number.isFinite(d.gold)||d.gold<0||!Number.isInteger(d.chapter)||d.chapter<1||d.chapter>6)throw Error('저장 데이터 오류');const legacy=['0.0.31-beta1','0.0.32-beta1'].includes(d.version);if(legacy)d={...d,version:HB.VERSION};for(const p of d.players){HB.validateInventory(p.bag);const cap=HB.capacity(p.bag);if(p.bag.w!==cap[0]||p.bag.h!==cap[1])throw Error('가방 크기 불일치');p.training??={};p.quick??=['med','food'];if(Object.entries(p.training).some(([k,v])=>!Object.hasOwn(HB.TRAIN,k)||!Number.isInteger(v)||v<0||v>10)||!Array.isArray(p.quick)||p.quick.length!==2||p.quick.some(k=>k!=null&&!['med','food'].includes(k))||!Number.isFinite(p.hp)||p.hp<=0||p.hp>HB.maxHP(p)||!Number.isFinite(p.stamina)||p.stamina<0||p.stamina>HB.maxST(p))throw Error('캐릭터 데이터 오류');}if(d.storage){HB.validateInventory(d.storage);if(d.storage.w!==10||d.storage.h<6||Object.keys(d.storage.equip).length)throw Error('창고 데이터 오류');}const w=growthRestore0(d);if(d.storage)w.storage=Object.assign(new HB.Inventory(),d.storage);return w;};
const growthBuy0=HB.buy;HB.buy=(w,p,k)=>{if(!['helmet','courierPack','militaryPack'].includes(k))return growthBuy0(w,p,k);const cost=HB.itemPrice({kind:k});if(!HB.safe(w)||w.gold<cost||!HB.receive(p,{kind:k,rarity:'common'}))return false;w.gold-=cost;return true;};
const growthPrice0=HB.itemPrice;HB.itemPrice=i=>Math.round((({helmet:100,beanie:30,jacket:75,pants:50,knee:65,boots:60,gloves:40,courierPack:130,militaryPack:240,flashlight:90,grip:90})[i.kind]||0)*(HB.RARITIES[i.rarity]?.mul||1))||growthPrice0(i);
const growthFloor0=HB.makeFloor;HB.makeFloor=(b,f)=>{const map=growthFloor0(b,f),rng=HB.rng(map.seed^0x82a2);for(const c of map.containers)for(const i of c.items)if(HB.gearKey(i)&&i.kind!=='armor'){const r=rng();i.rarity=r>.995?'legendary':r>.96?'epic':r>.85?'rare':r>.6?'uncommon':'common';}return map;};
