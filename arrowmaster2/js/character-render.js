/* Yar102: defer non-current render assets; request once, retain browser cache. */
function deferredImage102(src){const im=new Image();im.asset102=src;return im;}
function loadImage102(im){if(im?.asset102&&!im.getAttribute("src"))im.src=im.asset102;return im;}
const PARTS={"head": "./assets/characters/head-e2b19cd198-y104.webp", "torso": "./assets/characters/torso-f99b070a28.webp", "quiver": "./assets/characters/quiver-58fa6fce85.webp", "bow": "./assets/characters/bow-f89a3cf72f.webp", "thighA": "./assets/characters/thigha-89e2d5912f.webp", "thighB": "./assets/characters/thighb-00e3a96f2b.webp", "shinA": "./assets/characters/shina-91235d8459.webp", "shinB": "./assets/characters/shinb-217b45676f.webp"};
const META={"head": {"size": [351, 356], "pivot": [189.54000000000002, 334.64], "distal": null, "scale": 0.3561253561253561}, "torso": {"size": [261, 382], "pivot": [130.5, 328.52], "distal": null, "scale": 0.39267015706806285}, "quiver": {"size": [178, 370], "pivot": [89, 37], "distal": null, "scale": 0.3}, "bow": {"size": [121, 420], "pivot": [89, 212], "distal": null, "scale": 0.7242198100407056}, "thighA": {"size": [200, 270], "pivot": [124, 52], "distal": [59, 223], "scale": 0.3826450826914601}, "thighB": {"size": [200, 271], "pivot": [76, 52], "distal": [141, 223], "scale": 0.3826450826914601}, "shinA": {"size": [158, 372], "pivot": [81, 66], "distal": [81, 371], "scale": 0.2819672131147541}, "shinB": {"size": [157, 371], "pivot": [76, 66], "distal": [76, 370], "scale": 0.28289473684210525}};
const SLIME_TEXTURES={"normal_green": "./assets/monsters/normal_green-761b103c4e.webp", "normal_blue": "./assets/monsters/normal_blue-93b7a7d4d5.webp", "normal_fire": "./assets/monsters/normal_fire-893beb2923.webp", "normal_crystal": "./assets/monsters/normal_crystal-ad2112172c.webp", "eyeL": "./assets/monsters/eyel-0a3afb7f5f.webp", "eyeR": "./assets/monsters/eyer-1350c10434.webp", "mouth": "./assets/monsters/mouth-4e0228b817.webp"};
Object.assign(PARTS,{"bow9": "./assets/equipment/bow9-cc1a79cfb7.webp", "bow10": "./assets/equipment/bow10-a0208f9082.webp", "bow11": "./assets/equipment/bow11-5ea7a32ca6.webp", "quiver9": "./assets/equipment/quiver9-01c1f74662.webp", "quiver10": "./assets/equipment/quiver10-ef6166add2.webp", "quiver11": "./assets/equipment/quiver11-1532410115.webp", "torso9": "./assets/equipment/torso9-2f659bcadd.webp", "torso10": "./assets/equipment/torso10-2fa681edf6.webp", "torso11": "./assets/equipment/torso11-4abce00d96.webp"});Object.assign(SLIME_TEXTURES,{"boss_green":"./assets/monsters/boss_green-5e0de47d51.webp","boss_blue":"./assets/monsters/boss_blue-b663917c84.webp","boss_fire":"./assets/monsters/boss_fire-059d9efe3f.webp","boss_crystal":"./assets/monsters/boss_crystal-736d8f328a.webp"});
Object.assign(PARTS,{"bow3":"./assets/equipment/bow3-285bafc034.webp","bow4":"./assets/equipment/bow4-c78e213b53.webp","bow5":"./assets/equipment/bow5-6c9ba55c41.webp","quiver3":"./assets/equipment/quiver3-1ab08b91d0.webp","quiver4":"./assets/equipment/quiver4-9b493cba07.webp","quiver5":"./assets/equipment/quiver5-ee086fd646.webp","torso3":"./assets/equipment/torso3-5e1beedea8.webp","torso4":"./assets/equipment/torso4-34f9e7ecb0.webp","torso5":"./assets/equipment/torso5-037df35c2f.webp"});
Object.assign(PARTS,{"bow6":"./assets/equipment/bow6-1fa2c95993.webp","bow7":"./assets/equipment/bow7-a905e347ee.webp","bow8":"./assets/equipment/bow8-6807ef8164.webp","quiver6":"./assets/equipment/quiver6-7961febf18.webp","quiver7":"./assets/equipment/quiver7-c79f1d39c3.webp","quiver8":"./assets/equipment/quiver8-bd393efb04.webp","torso6":"./assets/equipment/torso6-d77ad55ebf.webp","torso7":"./assets/equipment/torso7-b4a5f70c69.webp","torso8":"./assets/equipment/torso8-a4748939bb.webp"});
Object.assign(PARTS,{"bow9": "./assets/equipment/bow9-80394b6bc4.webp", "bow10": "./assets/equipment/bow10-0557adadb2.webp", "bow11": "./assets/equipment/bow11-158c5f2a77.webp", "quiver9": "./assets/equipment/quiver9-b0a7648aa9.webp", "quiver10": "./assets/equipment/quiver10-f48595b1f1.webp", "quiver11": "./assets/equipment/quiver11-e9097a29d3.webp", "torso9": "./assets/equipment/torso9-95b08d7bfd.webp", "torso10": "./assets/equipment/torso10-848ea969bb.webp", "torso11": "./assets/equipment/torso11-91f574db3a.webp"});
const imgs={},slimeImgs={}; for(const [k,v] of Object.entries(PARTS)){const im=new Image();im.src=v;imgs[k]=im;}for(const [k,v] of Object.entries(SLIME_TEXTURES)){const im=new Image();im.src=v;slimeImgs[k]=im;}
const BOW58={"6":{"size":[175,420],"pivot":[141.0,212],"scale":0.7242198100407056,"tips":[[12.0,19.0,-1],[6.0,393.0,1]]},"7":{"size":[196,420],"pivot":[145.5,212],"scale":0.7242198100407056,"tips":[[7.0,29.0,-1],[6.0,386.0,1]]},"8":{"size":[230,420],"pivot":[192.0,212],"scale":0.7242198100407056,"tips":[[11.0,54.0,-1],[5.0,359.0,1]]}};
Object.assign(BOW58,{"9": {"size": [207, 420], "pivot": [167.0, 210], "scale": 0.7242198100407056, "tips": [[16.0, 42.0, -1], [10.0, 377.0, 1]]}, "10": {"size": [247, 420], "pivot": [197.0, 210], "scale": 0.7242198100407056, "tips": [[35.0, 56.0, -1], [9.0, 370.0, 1]]}, "11": {"size": [322, 420], "pivot": [254.0, 210], "scale": 0.7242198100407056, "tips": [[47.0, 97.0, -1], [10.0, 374.0, 1]]}});
const feverUntil=1;function gameNow(){return typeof s!=='undefined'&&s.config.fever?0:2;}
const D2R=Math.PI/180;
const vsub=(a,b)=>[a[0]-b[0],a[1]-b[1]],vadd=(a,b)=>[a[0]+b[0],a[1]+b[1]];
const vrot=(p,deg)=>{const a=deg*D2R,c=Math.cos(a),s=Math.sin(a);return[p[0]*c-p[1]*s,p[0]*s+p[1]*c]};
const vlen=p=>Math.hypot(p[0],p[1]),vang=p=>Math.atan2(p[1],p[0])/D2R;
function ik(S,T,L1,L2,bend){const d=vsub(T,S),dl=vlen(d),dist=Math.min(dl,L1+L2-.01);
 const u=[d[0]/dl,d[1]/dl],a=(L1*L1-L2*L2+dist*dist)/(2*dist),h=Math.sqrt(Math.max(0,L1*L1-a*a));
 return[S[0]+u[0]*a-u[1]*h*bend,S[1]+u[1]*a+u[0]*h*bend];}
const SEG={thigh:76,shin:93};
const LEG_EXTENSION=13;
const STRING_RETURN=.055;
let equip={bow:0,torso:0,quiver:0};
function drawPart(name,pos,angDeg,length){
 if(equip[name]&&imgs[name+equip[name]])name=name+equip[name];
 const awakenedHead=name==='head'&&gameNow()<feverUntil&&imgs.headAwakened?.naturalWidth;
 const im=awakenedHead?imgs.headAwakened:imgs[name],m=META[name.replace(/(?:1[01]|[1-9])$/,'')];if(!im||!im.complete)return;
 ctx.save();ctx.translate(pos[0],pos[1]);ctx.rotate(angDeg*D2R);ctx.scale(m.scale,m.scale);

 if(length&&m.distal){
  const axis=vsub(m.distal,m.pivot),angle=vang(axis)*D2R;
  ctx.rotate(angle);ctx.scale(length/(vlen(axis)*m.scale),1);ctx.rotate(-angle);
 }
 // Mask the baked-in white sockets behind the moving sleeves.
 if(m===META.torso&&!/^torso(?:[6-9]|1[01])$/.test(name)){
  ctx.save();ctx.translate(-m.pivot[0],-m.pivot[1]);
  ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(261,0);ctx.lineTo(261,21);
  ctx.lineTo(206,21);ctx.quadraticCurveTo(195,79,232,127);
  ctx.lineTo(261,127);ctx.lineTo(261,382);ctx.lineTo(0,382);ctx.lineTo(0,127);
  ctx.lineTo(29,127);ctx.quadraticCurveTo(63,78,63,22);ctx.lineTo(0,22);ctx.closePath();
  ctx.clip();ctx.drawImage(im,0,0);ctx.restore();ctx.restore();return;
 }
 if(name==='head'&&!awakenedHead)ctx.drawImage(im,-m.pivot[0],-m.pivot[1],m.size[0],m.size[1]);else ctx.drawImage(im,-m.pivot[0],-m.pivot[1]-(awakenedHead?58:0));ctx.restore();
}
function segAng(name,S,T){const m=META[name];return vang(vsub(T,S))-vang(vsub(m.distal,m.pivot));}
function torsoPt(pelvis,torsoAng,frac){
 const m=META.torso,local=[(frac[0]*m.size[0]-m.pivot[0])*m.scale,(frac[1]*m.size[1]-m.pivot[1])*m.scale];
 return vadd(pelvis,vrot(local,torsoAng));}
function paint(fill, edge, width, trace){
 ctx.beginPath();
 trace();
 ctx.closePath();
 ctx.fillStyle=fill;
 ctx.fill();
 if(edge){ctx.strokeStyle=edge;ctx.lineWidth=width;ctx.stroke();}
}

function cape(pelvis,angle,t,lag){
 const collar=torsoPt(pelvis,angle,[.32,.10]);
 const hem=Math.sin(t*2.8-.8)*4+lag*1.5;
 ctx.save();ctx.translate(...collar);ctx.rotate((angle*.7+3)*D2R);
 ctx.lineJoin='round';
 paint('#304829','#35241e',3,()=>{
  ctx.moveTo(-17,2);ctx.bezierCurveTo(-9,-9,8,-10,19,0);
  ctx.bezierCurveTo(12,34,5,101,hem+1,147);
  ctx.bezierCurveTo(hem-21,154,hem-48,150,hem-68,136);
  ctx.bezierCurveTo(hem-59,111,-38,63,-34,28);
  ctx.quadraticCurveTo(-31,8,-17,2);
 });
 paint('#4e712f',null,0,()=>{
  ctx.moveTo(-17,4);ctx.bezierCurveTo(-8,-3,2,-3,10,0);
  ctx.bezierCurveTo(-11,33,hem-20,102,hem-30,144);
  ctx.quadraticCurveTo(hem-51,143,hem-65,135);
  ctx.bezierCurveTo(hem-53,102,-35,52,-31,27);
  ctx.quadraticCurveTo(-28,11,-17,4);
 });
 paint('#233923',null,0,()=>{
  ctx.moveTo(12,10);ctx.bezierCurveTo(3,44,hem-6,107,hem+1,146);
  ctx.quadraticCurveTo(hem-13,150,hem-23,147);
  ctx.bezierCurveTo(hem-19,95,-7,43,12,10);
 });
 ctx.beginPath();ctx.moveTo(-19,6);ctx.bezierCurveTo(-34,32,hem-37,83,hem-63,134);
 ctx.bezierCurveTo(hem-47,144,hem-21,150,hem-2,144);
 ctx.strokeStyle='#bd9549';ctx.lineWidth=3;ctx.stroke();
 ctx.translate(hem-39,126);ctx.rotate(.34);
 paint('#d4ac55',null,0,()=>{
  ctx.moveTo(0,8);ctx.bezierCurveTo(-2,2,-6,1,-10,1);
  ctx.quadraticCurveTo(-8,-5,-3,-2);ctx.quadraticCurveTo(-5,-7,0,-12);
  ctx.quadraticCurveTo(5,-7,3,-2);ctx.quadraticCurveTo(8,-5,10,1);
  ctx.bezierCurveTo(6,1,2,2,0,8);
 });
 ctx.restore();
}

function sleeve(shoulder,elbow,front){
 const length=vlen(vsub(elbow,shoulder));
 ctx.save();ctx.translate(...shoulder);ctx.rotate(vang(vsub(elbow,shoulder))*D2R);
 ctx.scale(length/58,1);
 const seam='#38251e';
 paint(front?'#e9ddc5':'#d0bea5',seam,2.7,()=>{
  ctx.moveTo(-6,-13);ctx.bezierCurveTo(12,-23,35,-17,57,-12);
  ctx.quadraticCurveTo(68,0,57,13);ctx.bezierCurveTo(40,15,23,20,5,18);
  ctx.quadraticCurveTo(-10,15,-9,5);ctx.quadraticCurveTo(-12,-6,-6,-13);
 });
 paint(front?'#c7b79f':'#ac9782',null,0,()=>{
  ctx.moveTo(8,12);ctx.quadraticCurveTo(34,11,44,5);
  ctx.quadraticCurveTo(43,9,59,8);ctx.lineTo(56,12);
  ctx.quadraticCurveTo(24,20,8,16);
 });
 paint('#c69b50',seam,2.6,()=>{
  ctx.moveTo(-8,8);ctx.bezierCurveTo(-13,-4,-7,-16,5,-20);
  ctx.bezierCurveTo(14,-23,28,-20,36,-14);ctx.quadraticCurveTo(34,-6,38,0);
  ctx.quadraticCurveTo(31,7,21,7);ctx.quadraticCurveTo(8,5,-1,13);ctx.quadraticCurveTo(-6,14,-8,8);
 });
 paint(front?'#587735':'#45622e',null,0,()=>{
  ctx.moveTo(-6,5);ctx.bezierCurveTo(-8,-5,-2,-14,7,-17);
  ctx.quadraticCurveTo(21,-21,32,-13);ctx.quadraticCurveTo(30,-7,34,-1);
  ctx.quadraticCurveTo(29,4,21,3);ctx.quadraticCurveTo(5,2,-1,9);ctx.quadraticCurveTo(-5,10,-6,5);
 });
 ctx.restore();
}

function bracer(elbow,hand,front){
 const delta=vsub(hand,elbow);
 ctx.save();ctx.translate(...elbow);ctx.rotate(vang(delta)*D2R);
 ctx.scale(vlen(delta)/70,1);
 const seam='#38251e';
 paint(front?'#ede0c9':'#dac9b0',seam,2.6,()=>{
  ctx.moveTo(-8,-8);ctx.quadraticCurveTo(0,-15,13,-12);ctx.lineTo(36,-9);
  ctx.lineTo(37,9);ctx.quadraticCurveTo(9,15,0,12);ctx.quadraticCurveTo(-10,11,-10,1);
  ctx.quadraticCurveTo(-11,-4,-8,-8);
 });
 paint(front?'#c6b59d':'#b49f88',null,0,()=>{
  ctx.moveTo(-7,4);ctx.quadraticCurveTo(4,8,10,5);ctx.lineTo(18,2);
  ctx.quadraticCurveTo(11,10,23,9);ctx.lineTo(25,11);
  ctx.quadraticCurveTo(9,14,0,11);ctx.quadraticCurveTo(-5,10,-7,4);
 });
 paint('#765037',seam,2.8,()=>{
  ctx.moveTo(24,-11);ctx.quadraticCurveTo(37,-12,48,-10);ctx.lineTo(67,-7);
  ctx.lineTo(68,8);ctx.quadraticCurveTo(53,8,44,12);ctx.lineTo(24,13);
  ctx.quadraticCurveTo(28,1,24,-11);
 });
 paint('#a07149',null,0,()=>{
  ctx.moveTo(30,-8);ctx.quadraticCurveTo(46,-9,61,-5);ctx.lineTo(61,-2);
  ctx.quadraticCurveTo(48,-2,31,3);ctx.quadraticCurveTo(33,-3,30,-8);
 });
 ctx.restore();
}

function glove(hand,angle,grip,release=0){
 ctx.save();ctx.translate(...hand);ctx.rotate(angle*D2R);
 paint('#84593c','#38251e',2.6,()=>{
  ctx.moveTo(-12,-6);ctx.quadraticCurveTo(-9,-12,-1,-10);
  ctx.quadraticCurveTo(grip?7:3,-11,grip?10:8+release*5,-5-release*3);
  ctx.quadraticCurveTo(13+release*5,-2-release*2,9,1);ctx.quadraticCurveTo(12,5,7,8);
  ctx.quadraticCurveTo(4,12,-4,8);ctx.lineTo(-13,6);ctx.quadraticCurveTo(-10,0,-12,-6);
 });
 ctx.strokeStyle='#523624';ctx.lineWidth=1.5;
 ctx.beginPath();ctx.moveTo(2,-4);ctx.quadraticCurveTo(4,-2,9,-2);
 ctx.moveTo(0,1);ctx.quadraticCurveTo(3,4,9,3);ctx.stroke();
 ctx.restore();
}

// YAR317: cosmetic only; no account, RNG, damage or save writes.
const archer317Query=new URLSearchParams(typeof location==='undefined'?'':location.search);
const archer317Enabled=archer317Query.get('archer317')!=='off';
const costume317Catalog=Object.freeze({"schema":"singung.archer.costume/1","status":"RUNTIME_CANDIDATE","rig":"archer317","slots":["head","body"],"heads":[{"id":"elf_male_01","label":"남성 엘프 · 숲의 척후병","front":"head_male_front","back":"head_male_back","description":"갈색 머리 · 숲의 척후병"},{"id":"elf_female_01","label":"여성 엘프 · 숲의 척후병","front":"head_female_front","back":"head_female_back","description":"금빛 머리 · 숲의 척후병"},{"id":"lune_elf_01","label":"은빛 엘프 · 초승달","description":"백은빛 머리와 달 모양 핀, 청록빛 귀걸이","front":"lune_elf_01__front","back":"lune_elf_01__back"}],"bodies":[{"id":"ranger_common_01","label":"공용 숲의 정찰복","parts":["torso","cape","seat","upper_arm","forearm","hand_grip","hand_draw","thigh","shin","boot"],"motionStyle":"default","stats":null,"slots":{"torso":"torso","cape":"cape","seat":"seat","upper_arm":"upper_arm","forearm":"forearm","hand_grip":"hand_grip","hand_draw":"hand_draw","thigh":"thigh","shin":"shin","boot":"boot"},"description":"가죽 보호대와 숲빛 망토를 갖춘 공용 정찰복"},{"id":"lune_cloak_01","label":"달그림자 순찰복","description":"인디고 망토와 금빛 견갑 · 바람결 동작","parts":["lune_cloak_01__torso","lune_cloak_01__cape","lune_cloak_01__seat","lune_cloak_01__upper_arm","lune_cloak_01__forearm","lune_cloak_01__hand_grip","lune_cloak_01__hand_draw","lune_cloak_01__thigh","lune_cloak_01__shin","lune_cloak_01__boot"],"slots":{"torso":"lune_cloak_01__torso","cape":"lune_cloak_01__cape","seat":"lune_cloak_01__seat","upper_arm":"lune_cloak_01__upper_arm","forearm":"lune_cloak_01__forearm","hand_grip":"lune_cloak_01__hand_grip","hand_draw":"lune_cloak_01__hand_draw","thigh":"lune_cloak_01__thigh","shin":"lune_cloak_01__shin","boot":"lune_cloak_01__boot"},"motionStyle":"wind","stats":null}],"bow":"original equipment only","quiver":"original equipment only","scale":"3 source pixels per logical unit","parts":{"head_male_back":{"image":"./assets/archer317/head_male_back.webp","source":"source_art/head_male_back.svg","viewBox":[-72,-120,130,162],"pivotPx":[216,360],"sizePx":[390,486],"distal":null,"axis":"none","alphaBounds":[36,72,207,273],"sha256":"8ccae092e795f6b1adab48cddba14e064585d2ba9311c374695e4f31f2ab904c"},"head_male_front":{"image":"./assets/archer317/head_male_front.webp","source":"source_art/head_male_front.svg","viewBox":[-72,-120,130,138],"pivotPx":[216,360],"sizePx":[390,414],"distal":null,"axis":"none","alphaBounds":[21,6,372,390],"sha256":"347992b4a1216a180901c21dabb1b1339d0a92a764ebc3038a1ce5da7c5aec1e"},"head_female_back":{"image":"./assets/archer317/head_female_back.webp","source":"source_art/head_female_back.svg","viewBox":[-72,-120,130,162],"pivotPx":[216,360],"sizePx":[390,486],"distal":null,"axis":"none","alphaBounds":[27,54,279,470],"sha256":"c4196264ba63895b81ceec2cdb68c480d537ea7fd23fb43ac81ce73698570d0b"},"head_female_front":{"image":"./assets/archer317/head_female_front.webp","source":"source_art/head_female_front.svg","viewBox":[-72,-120,130,138],"pivotPx":[216,360],"sizePx":[390,414],"distal":null,"axis":"none","alphaBounds":[21,10,366,390],"sha256":"084595d15ee7ccf5c1891a1ce69eaea06a1fcd6d73d1dbc6cda9d4f8f86afa98"},"torso":{"image":"./assets/archer317/torso.webp","source":"source_art/torso.svg","viewBox":[-49,-136,98,158],"pivotPx":[147,408],"sizePx":[294,474],"distal":null,"axis":"none","alphaBounds":[15,18,279,456],"sha256":"db35987fa8b756a63bfb3ae41ec53d18fc20bbdc175fa498bc56c12c114e1f74"},"cape":{"image":"./assets/archer317/cape.webp","source":"source_art/cape.svg","viewBox":[-75,-14,101,170],"pivotPx":[225,42],"sizePx":[303,510],"distal":null,"axis":"none","alphaBounds":[24,18,279,485],"sha256":"0881f7277b89a61382cb18a473743b1c4386af86ff60c0c414fb52a418d02896"},"seat":{"image":"./assets/archer317/seat.webp","source":"source_art/seat.svg","viewBox":[-40,-20,80,52],"pivotPx":[120,60],"sizePx":[240,156],"distal":null,"axis":"none","alphaBounds":[18,18,222,132],"sha256":"104930d5b6355f706ebe31dd47e7a9a0b989cc37f0f2014a31bff1a2f80b76e1"},"upper_arm":{"image":"./assets/archer317/upper_arm.webp","source":"source_art/upper_arm.svg","viewBox":[-19,-28,89,56],"pivotPx":[57,84],"sizePx":[267,168],"distal":[58,0],"axis":"x","alphaBounds":[19,21,255,148],"sha256":"fcdf4d921c3a7825bc1537454c0fce34f01058c782abf0b0091c9c064140399c"},"forearm":{"image":"./assets/archer317/forearm.webp","source":"source_art/forearm.svg","viewBox":[-16,-21,96,42],"pivotPx":[48,63],"sizePx":[288,126],"distal":[70,0],"axis":"x","alphaBounds":[15,18,267,111],"sha256":"87b1e11944081e99af194a71a834a16f939af956c05d021cb1daae6b2bd79aba"},"hand_grip":{"image":"./assets/archer317/hand_grip.webp","source":"source_art/hand_grip.svg","viewBox":[-18,-18,38,36],"pivotPx":[54,54],"sizePx":[114,108],"distal":null,"axis":"none","alphaBounds":[12,18,93,89],"sha256":"85789370f851bb8c754cffd7c00f6f0a9aa778dbf5e3af71b50a56b3c38d5f47"},"hand_draw":{"image":"./assets/archer317/hand_draw.webp","source":"source_art/hand_draw.svg","viewBox":[-18,-18,38,36],"pivotPx":[54,54],"sizePx":[114,108],"distal":null,"axis":"none","alphaBounds":[12,18,99,87],"sha256":"9773c4eabb5c57d18ca78e256bf9897d03748c74d14cc58147e5df994f1b951f"},"thigh":{"image":"./assets/archer317/thigh.webp","source":"source_art/thigh.svg","viewBox":[-16,-30,106,60],"pivotPx":[48,90],"sizePx":[318,180],"distal":[76,0],"axis":"x","alphaBounds":[18,23,294,159],"sha256":"c82281dc2291dee14ce9a600993b0e6159137a0417b8a06e5e39da9e5e314f40"},"shin":{"image":"./assets/archer317/shin.webp","source":"source_art/shin.svg","viewBox":[-17,-27,120,54],"pivotPx":[51,81],"sizePx":[360,162],"distal":[93,0],"axis":"x","alphaBounds":[18,19,342,141],"sha256":"da0faeb056044be9458098127a7d56d57897a64bd8446d48d9dc05cba3ce2886"},"boot":{"image":"./assets/archer317/boot.webp","source":"source_art/boot.svg","viewBox":[-27,-27,66,51],"pivotPx":[81,81],"sizePx":[198,153],"distal":null,"axis":"none","alphaBounds":[15,18,180,137],"sha256":"e9e0bcf0e4b52c7105b9527f9e4c38ccb421015ba534185338cad9ebe1fbaff4"},"lune_elf_01__front":{"pivotPx":[216,360],"sizePx":[390,414],"distal":null,"axis":"none","viewBox":[-72,-120,130,138],"alphaBounds":[21,10,366,390],"sha256":"ce389413745d05af99bf8ad4ab384b3112e0fd4659956c4166193d4608b0e3f6","image":"./assets/archer319/lune_elf_01/front.webp"},"lune_elf_01__back":{"pivotPx":[216,360],"sizePx":[390,486],"distal":null,"axis":"none","viewBox":[-72,-120,130,162],"alphaBounds":[27,54,279,470],"sha256":"443cfd29c4a5370a74edd8276739885455ba8ca46da4eed4c6a16007cf95093b","image":"./assets/archer319/lune_elf_01/back.webp"},"lune_cloak_01__torso":{"pivotPx":[147,408],"sizePx":[294,474],"distal":null,"axis":"none","viewBox":[-49,-136,98,158],"alphaBounds":[15,18,279,456],"sha256":"fca55ebd9663b149a36adfa7ad5fc8e724ec2429c471861be2af54d7ed65db53","image":"./assets/archer319/lune_cloak_01/torso.webp"},"lune_cloak_01__cape":{"pivotPx":[225,42],"sizePx":[303,510],"distal":null,"axis":"none","viewBox":[-75,-14,101,170],"alphaBounds":[11,18,279,485],"sha256":"fa30269734a74dda5eb8588ccd3f1c057b1d98fa353646ba412a04cf0fa1cef9","image":"./assets/archer319/lune_cloak_01/cape.webp"},"lune_cloak_01__seat":{"pivotPx":[120,60],"sizePx":[240,156],"distal":null,"axis":"none","viewBox":[-40,-20,80,52],"alphaBounds":[18,18,222,132],"sha256":"243e5aeda7b02c5d9fe77a65fb331608b5a63da4b4bbafe056990ddf1b233280","image":"./assets/archer319/lune_cloak_01/seat.webp"},"lune_cloak_01__upper_arm":{"pivotPx":[57,84],"sizePx":[267,168],"distal":[58,0],"axis":"x","viewBox":[-19,-28,89,56],"alphaBounds":[19,21,255,148],"sha256":"805dc2c4176d72a6b6393658e017bafd88c81cdb0c5b4ccd64e87739eacbc338","image":"./assets/archer319/lune_cloak_01/upper_arm.webp"},"lune_cloak_01__forearm":{"pivotPx":[48,63],"sizePx":[288,126],"distal":[70,0],"axis":"x","viewBox":[-16,-21,96,42],"alphaBounds":[15,18,267,111],"sha256":"65d581f5ba43c5501892f9a34494fa72565132971640ee9c2e08eccf561a6af2","image":"./assets/archer319/lune_cloak_01/forearm.webp"},"lune_cloak_01__hand_grip":{"pivotPx":[54,54],"sizePx":[114,108],"distal":null,"axis":"none","viewBox":[-18,-18,38,36],"alphaBounds":[12,18,93,89],"sha256":"b5062110deb599356d9e5a68aa96ae5636b68f9020d1c6a252ada7507b95042f","image":"./assets/archer319/lune_cloak_01/hand_grip.webp"},"lune_cloak_01__hand_draw":{"pivotPx":[54,54],"sizePx":[114,108],"distal":null,"axis":"none","viewBox":[-18,-18,38,36],"alphaBounds":[12,18,99,87],"sha256":"4a44f01f5bb65660f164799284a873d4930430f3bcdded0c89462f4164ddd4ba","image":"./assets/archer319/lune_cloak_01/hand_draw.webp"},"lune_cloak_01__thigh":{"pivotPx":[48,90],"sizePx":[318,180],"distal":[76,0],"axis":"x","viewBox":[-16,-30,106,60],"alphaBounds":[18,23,294,159],"sha256":"c716f3c2dc1c8b6332484e96a5f25616c2ca47ea1b4448f6dda2600f33ef53db","image":"./assets/archer319/lune_cloak_01/thigh.webp"},"lune_cloak_01__shin":{"pivotPx":[51,81],"sizePx":[360,162],"distal":[93,0],"axis":"x","viewBox":[-17,-27,120,54],"alphaBounds":[18,19,342,141],"sha256":"41ec18c82059f0b0e189d078f5301b10d051a6f1cf3ac1d88373fce5114f3955","image":"./assets/archer319/lune_cloak_01/shin.webp"},"lune_cloak_01__boot":{"pivotPx":[81,81],"sizePx":[198,153],"distal":null,"axis":"none","viewBox":[-27,-27,66,51],"alphaBounds":[15,18,180,137],"sha256":"8f45afe047e52bacd97c5b2a92f57c57c4c9ff1adaa58f5de714cd5c96dfb30f","image":"./assets/archer319/lune_cloak_01/boot.webp"}},"defaultHead":"elf_male_01","bodyPolicy":"equipment default: new starter body for tier 0-2, exact original body for tier >=3; explicit ranger costume overrides appearance only","fallback":"archer317=off restores YAR315 presentation","bodySlots319":["torso","cape","seat","upper_arm","forearm","hand_grip","hand_draw","thigh","shin","boot"],"motion319":["default","wind","guard"]});
const costume317Images={};
if(archer317Enabled)for(const [key,p] of Object.entries(costume317Catalog.parts)){const im=new Image();im.src=p.image;costume317Images[key]=im;}
// Only validated ids; optional URL override for development preview. YAR318 adds UI/save.
let costume317Selection=archer317Query.has('head317')||archer317Query.has('body317')?{head:archer317Query.get('head317')==='female'?'elf_female_01':'elf_male_01',body:archer317Query.get('body317')==='ranger'?'ranger_common_01':archer317Query.get('body317')==='equipment'?'equipment':'auto'}:{head:'elf340_male',body:'body340_male'};
function costume317Ready(keys){return keys.every(k=>costume317Images[k]?.complete&&costume317Images[k].naturalWidth===costume317Catalog.parts[k]?.sizePx[0]&&costume317Images[k].naturalHeight===costume317Catalog.parts[k]?.sizePx[1]);}
function costume317Part(key,pos,angle=0,stretch=1){const a=costume317Catalog.parts[key],im=costume317Images[key];ctx.save();ctx.translate(...pos);ctx.rotate(angle*D2R);ctx.scale(stretch,1);ctx.drawImage(im,-a.pivotPx[0]/3,-a.pivotPx[1]/3,a.sizePx[0]/3,a.sizePx[1]/3);ctx.restore();}
function costume317Limb(key,a,b){const v=vsub(b,a);costume317Part(key,a,vang(v),vlen(v)/costume317Catalog.parts[key].distal[0]);}
// 340: keep the legacy catalog intact; fullbody costumes use their own rig.
const COSTUME340_HEADS=Object.freeze({elf340_male:'male',elf340_female:'female'});
const COSTUME340_BODIES=Object.freeze({body340_male:'male',body340_female:'female'});
function isHead340(id){return Object.hasOwn(COSTUME340_HEADS,id)}
function isBody340(id){return Object.hasOwn(COSTUME340_BODIES,id)}
function setCostume317(head,body){
 const modern=isHead340(head)&&isBody340(body);
 const legacy=costume317Catalog.heads.some(h=>h.id===head)&&(['auto','equipment'].includes(body)||costume317Catalog.bodies.some(b=>b.id===body));
 if(!modern&&!legacy)return false;
 costume317Selection={head,body};return true;
}
function costume317Head(){const id=costume317Selection.head;return costume317Catalog.heads.find(h=>h.id===(isHead340(id)?'elf_'+COSTUME340_HEADS[id]+'_01':id))||costume317Catalog.heads[0];}
function costume317Body(tier=equip.torso,id=costume317Selection.body){
 const pick=id==='auto'||isBody340(id)?(tier<3?'ranger_common_01':'equipment'):id;
 return costume317Catalog.bodies.find(v=>v.id===pick)||null;
}
function costume319Keys(h,b){return [h.front,h.back,...(b?b.parts:[])];}
// Local garment and trailing motion only. The source pose, hands and arrow axis are never mutated.
function drape319(body,P){
 const mode=body?.motionStyle||'default',d=P.draw||0,f=P.follow||0;
 const weight=({normal:1,rapid:.62,power:1.23,special:1.08})[P.style315]||1;
 if(mode==='wind')return {cape:(-6*d+10*f)*weight+2.1*Math.sin(P.t*3.3),hair:(-2*d+4*f)*weight,hand:4*f,hem:1.4*d-2*f};
 if(mode==='guard')return {cape:(3*d-5*f)*weight,hair:-1.7*f,hand:-2.2*f,hem:-1.8*d+2*f};
 return {cape:0,hair:0,hand:0,hem:0};
}
function costume317Legs(P,j){const widen=P.style315==='power'?17*P.draw:P.style315==='special'?10*P.draw:0;const out={};for(const [side,off,ank,bend] of [['A',[-21,9],[125-widen,458],1],['B',[21,9],[240+widen,458],-1]]){const hip=vadd(j.pelvis,off);out[side]={hip,knee:ik(hip,ank,SEG.thigh,SEG.shin,bend),ank};}return out;}
function renderCostume317(P,j,h,body){
 const {pelvis,torsoAng,neck,headAng,bowSh,drawSh,bowWrist,drawWrist,bowElbow,drawElbow,angle}=j;
 const map=body?.slots,trim=drape319(body,P),legs=costume317Legs(P,j),tension=P.release315?Math.max(0,1-P.rel315*4):P.noArrow?0:P.draw;
 const {tips,rest}=string315(bowWrist,angle,tension),nock=P.release315?vadd(rest,vsub(j.nock,rest).map(x=>x*tension)):P.noArrow?rest:j.nock;
 ctx.save();
 if(body){costume317Part(map.cape,torsoPt(pelvis,torsoAng,[.32,.10]),torsoAng*.7+3+Math.sin(P.t*2.8)*2.5+(P.follow||0)*6+trim.cape);}
 else cape(pelvis,torsoAng,P.t,P.capeLag);
 drawPart('quiver',torsoPt(pelvis,torsoAng,[.17,-.19]),torsoAng+4);
 costume317Part(h.back,neck,headAng+Math.sin(P.t*2.8)*.65+(P.follow||0)*2+trim.hair);
 if(body){costume317Part(map.seat,pelvis,trim.hem);for(const L of Object.values(legs)){costume317Limb(map.thigh,L.hip,L.knee);costume317Limb(map.shin,L.knee,L.ank);costume317Part(map.boot,L.ank);}costume317Limb(map.upper_arm,drawSh,drawElbow);costume317Part(map.torso,pelvis,torsoAng);costume317Limb(map.upper_arm,bowSh,bowElbow);costume317Limb(map.forearm,bowElbow,bowWrist);}
 else {
 // Exact original equipment art and procedural sleeves retained in equipment mode.
 if(imgs.thighA.naturalWidth){ctx.save();ctx.translate(...pelvis);ctx.beginPath();ctx.moveTo(-35,-14);ctx.lineTo(35,-14);ctx.lineTo(30,18);ctx.quadraticCurveTo(0,35,-30,18);ctx.closePath();ctx.clip();ctx.drawImage(imgs.thighA,67,69,70,98,-36,-15,72,45);ctx.restore();}
 for(const side of 'AB'){const L=legs[side];drawPart('thigh'+side,L.hip,segAng('thigh'+side,L.hip,L.knee),SEG.thigh);shin(side,L);}
 drawPart('torso',pelvis,torsoAng);sleeve(bowSh,bowElbow,true);bracer(bowElbow,bowWrist,true);sleeve(drawSh,drawElbow,false);}
 flexBow(bowWrist,angle,tension);
 // String and shaft belong behind the opaque face layer; not a fake cut in the string.
 drawString(tips,nock);if(!P.noArrow)drawArrow(j.nock,angle,false);
 costume317Part(h.front,neck,headAng);
 if(body){costume317Limb(map.forearm,drawElbow,drawWrist);costume317Part(map.hand_grip,bowWrist,angle-10);costume317Part(map.hand_draw,drawWrist,angle+(P.follow||0)*12+trim.hand);}else{bracer(drawElbow,drawWrist,false);glove(bowWrist,angle-10,true);glove(drawWrist,angle,false,P.follow);}
 ctx.restore();
}

// YAR315: common 2D rig prototype. Pure presentation; no combat/saving dependencies.
const ARCHER315_PROFILES=Object.freeze({
 normal:{lean:2,shift:2,crouch:1,pull:133,follow:1},
 rapid:{lean:4,shift:4,crouch:2,pull:124,follow:.55},
 power:{lean:-7,shift:-10,crouch:8,pull:143,follow:1.5},
 special:{lean:-4,shift:-5,crouch:5,pull:138,follow:1.25}
});
const clamp315=(x,l=0,h=1)=>Math.max(l,Math.min(h,x));
const ease315=x=>{x=clamp315(x);return x*x*(3-2*x);};
function archer315Profile(kind,pierce,cadence){return pierce||kind==='explosion'||kind==='pierce'?'power':['ice','ember','chain','split','mark'].includes(kind)?'special':kind==='rapid'||cadence<.30?'rapid':'normal';}
// Release age is measured from the existing engine shot event, never from animation time.
function archer315Params(t,progress,idle,style,pitch,age,cadence){
 const profile=ARCHER315_PROFILES[style]||ARCHER315_PROFILES.normal,window315=Math.max(.025,Math.min(.19,cadence*.56));
 const release=age>=0&&age<window315,rel=release?clamp315(age/window315):1;
 const draw=release?1-.66*ease315(rel):ease315(progress),follow=release?Math.sin(Math.PI*rel)*profile.follow:0;
 const force=release?1-ease315(rel):draw;
 return {rig315:true,style315:style,release315:release,rel315:rel,draw,idle:release?0:idle,t,noArrow:release||idle>.01,steady34:false,recoil:release?Math.sin(Math.PI*rel)*.7:0,follow,aimPitch:pitch,lean:profile.lean*force,crouch:profile.crouch*force,jump:0,fall:0,hurt:0,twist:0,pelvisX:profile.shift*force,bowRaise:0,capeLag:follow*5,squash:0,knockX:0,showBones:false,trail:false,single:false};
}
function archeryPose315(P){
 const profile=ARCHER315_PROFILES[P.style315]||ARCHER315_PROFILES.normal,d=clamp315(P.draw),idle=clamp315(P.idle||0),follow=P.follow||0;
 const breathe=Math.sin(P.t*2.1)*.65*(1-d),strong=archer317Enabled?(P.style315==='power'?1:P.style315==='special'?.55:0):0,pelvis=[175+P.pelvisX-strong*7*d,294+P.crouch+breathe+strong*7*d];
 const dramatic=archer317Enabled?(P.style315==='power'?1:P.style315==='special'?.55:0):0;
 const torsoAng=2*d+P.lean-2.3*follow-dramatic*5*d,neck=torsoPt(pelvis,torsoAng,[.50,.05]);
 const pitch=clamp315(P.aimPitch||0,-54.43,42.97),angle=pitch+idle*34;
 const headAng=torsoAng*.25+pitch*.15-2*d;
 const bowSh=torsoPt(pelvis,torsoAng,[.82,.18]),drawSh=torsoPt(pelvis,torsoAng,[.25,.185]);
 // All arrow geometry shares one axis: grip -> rest -> nock -> arrow tip.
 // The draw hand approaches a cheek anchor at every aim angle. Solve grip on the
 // bow arm's reachable circle, then place string and shaft on that same line.
 const u=vrot([1,0],angle),cheek=vadd(neck,archer317Enabled?vrot([27,-20+idle*23],headAng):[7,-6+idle*23]),nock=vadd(cheek,vrot([62*(1-d)+(133-profile.pull)*d-6*follow,0],angle));
 const base=vadd(nock,vrot([0,7],angle)),w=vsub(base,bowSh),dot=w[0]*u[0]+w[1]*u[1],reach=110+7*d-12*idle-3*follow;
 const pull=Math.max(10,-dot+Math.sqrt(Math.max(0,dot*dot+reach*reach-vlen(w)**2)));
 const bowWrist=vadd(base,vrot([pull,0],angle)),rest=vadd(bowWrist,vrot([0,-7],angle));
 const drawWrist=vsub(nock,vrot([9+follow*8,0],angle));
 // Rear elbow uses bounded projected 2D segment lengths (foreshortening allowed).
 // Preserve the preferred silhouette without breaking the hand/string anchor.
 const bowElbow=ik(bowSh,bowWrist,61,65,1),rear=vrot([38-87*d-7*follow-dramatic*9*d,40-48*d-dramatic*9*d],pitch*.35);
 let drawElbow=vadd(drawSh,rear);const within=(p,c,r)=>{const v=vsub(p,c),l=vlen(v);return l>r?vadd(c,v.map(x=>x*r/l)):p;};
 for(let i=0;i<6;i++){drawElbow=within(drawElbow,drawSh,64);drawElbow=within(drawElbow,drawWrist,69);}
 // Avoid nearly zero-length projected segments when the cheek is close to the rear shoulder.
 if(archer317Enabled&&Math.min(vlen(vsub(drawElbow,drawSh)),vlen(vsub(drawElbow,drawWrist)))<22){const delta=vsub(drawWrist,drawSh),len=vlen(delta),mid=vadd(drawSh,delta.map(x=>x*.5)),normal=len>.001?[-delta[1]/len,delta[0]/len]:[-1,0];const sign=normal[0]>0?-1:1;drawElbow=vadd(mid,normal.map(x=>x*29*sign));}
 const tip=vadd(nock,vrot([192,0],angle));
 return {pelvis,torsoAng,neck,headAng,bowSh,drawSh,bowWrist,drawWrist,bowElbow,drawElbow,angle,rest,nock,tip};
}
function string315(pos,angle,tension){
 const {tips}=stringGeometry(pos,angle,tension),[a,b]=tips.map(p=>vrot(vsub(p,pos),-angle));
 const u=clamp315((-7-a[1])/((b[1]-a[1])||1));
 return {tips,rest:vadd(pos,vrot([a[0]+(b[0]-a[0])*u,-7],angle))};
}

function archeryPose(P){
 if(P.rig315)return archeryPose315(P);
 const d=P.draw,steady=!!P.steady34,breathe=steady?0:Math.sin(P.t*2.1),bodyDraw=steady?.75:d;
 const pelvis=[175+P.pelvisX+Math.sin(P.t*70)*4*P.hurt-P.knockX,307-LEG_EXTENSION+P.crouch+breathe*1.4-P.jump+P.squash*6];
 const torsoAng=2.5*bodyDraw+P.lean+P.twist*.45+breathe*.65-(steady?0:P.recoil*2);
 const neck=torsoPt(pelvis,torsoAng,[.50,.05]);
 const headAng=torsoAng*.25+(steady?0:Math.sin(P.t*1.3)*.7)-2*bodyDraw;
 const bowSh=torsoPt(pelvis,torsoAng,[.82,.18]);
 const drawSh=torsoPt(pelvis,torsoAng,[.19,.185]);
 const raise=P.bowRaise;
 const settle=P.follow||0;
 const cheek=vadd(neck,vrot([-15,-15],headAng));
 const tremble=steady?0:d*d*Math.sin(P.t*46)*.65;
 const drawWrist=[
  cheek[0]+(1-d)*77+23*d-18*settle+tremble,
  cheek[1]+(1-d)*55+6*d-3*settle-raise*.30
 ];
 const drawElbow=[
  drawSh[0]+15-53*d-8*settle,
  drawSh[1]+33-44*d-8*settle-raise*.32
 ];
 const bowWrist=[
  bowSh[0]+105+15*d-raise*.33-P.recoil*4,
  drawWrist[1]+7-raise*.45+settle*3
 ];
 const bowElbow=[
  bowSh[0]+(bowWrist[0]-bowSh[0])*.48,
  bowSh[1]+(bowWrist[1]-bowSh[1])*.46+11*(1-d)+3*P.recoil
 ];
 // Battle-only aim articulation: rotate wrists and elbows about their own shoulders.
 const pitch=P.aimPitch||0;
 if(pitch){for(const [joint,shoulder] of [[bowWrist,bowSh],[bowElbow,bowSh],[drawWrist,drawSh],[drawElbow,drawSh]]){const v=vrot(vsub(joint,shoulder),pitch);joint[0]=shoulder[0]+v[0];joint[1]=shoulder[1]+v[1];}}
 const idle=P.idle||0;bowWrist[0]-=46*idle;bowWrist[1]+=42*idle;bowElbow[0]-=19*idle;bowElbow[1]+=24*idle;drawWrist[0]-=18*idle;drawWrist[1]+=52*idle;drawElbow[0]-=10*idle;drawElbow[1]+=23*idle;return {pelvis,torsoAng,neck,headAng,bowSh,drawSh,bowWrist,drawWrist,bowElbow,drawElbow};
}

function bowAngle(P){
 if(P.rig315)return archeryPose315(P).angle;
 return -2*P.draw-4*P.recoil+P.bowRaise*.16+20*(P.idle||0)+(P.aimPitch||0);
}
function bowFlex(side,tension){
 return side*.10*tension;
}
function stringGeometry(pos,angle,tension){
 const m=BOW58[equip.bow]||META.bow;
 const tips=(m.tips||[[28,17,-1],[32,403,1]]).map(([x,y,side])=>{
  const dy=y-m.pivot[1];
  const dx=x-m.pivot[0]-bowFlex(side,tension)*dy;
  return vadd(pos,vrot([dx*m.scale,dy*m.scale],angle));
 });
 const [top,bottom]=tips,lineY=pos[1]-7;
 const x=top[0]+(bottom[0]-top[0])*(lineY-top[1])/(bottom[1]-top[1]);
 return {tips,rest:[x,lineY]};
}
function flexBow(pos,angle,tension){
 const m=BOW58[equip.bow]||META.bow,s=m.scale;
 const im=imgs['bow'+equip.bow]||imgs.bow;
 if(!im.naturalWidth)return;
 const split=m.pivot[1];
 ctx.save();ctx.translate(...pos);ctx.rotate(angle*D2R);ctx.scale(s,s);
 for(const [side,y,height] of [[-1,0,split],[1,split,m.size[1]-split]]){
  ctx.save();ctx.transform(1,0,-bowFlex(side,tension),1,0,0);
  ctx.drawImage(im,0,y,m.size[0],height,-m.pivot[0],y-split,m.size[0],height);
   if(gameNow()<feverUntil){ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.40;ctx.filter='sepia(1) saturate(2.4) brightness(1.45)';ctx.drawImage(im,0,y,m.size[0],height,-m.pivot[0],y-split,m.size[0],height);ctx.restore();}
  ctx.restore();
 }
 ctx.restore();
}

function pinchPoint(wrist){
 return [wrist[0]+9,wrist[1]];
}

function arrowState(P,bowWrist,drawWrist,rest,shot){
 let tail=pinchPoint(drawWrist);
 let angle=vang(vsub([bowWrist[0],rest[1]],tail));
 if(P.noArrow)return {tail,angle,nock:rest};
 if(shot<0)return {tail,angle,nock:tail};

 const startTime=P.t-shot;
 if(shot<STRING_RETURN){
  const start=archeryPose(motionParams(P.shotMotion,P.releasePhase,startTime));
  const startNock=pinchPoint(start.drawWrist);
  const snap=1-(1-shot/STRING_RETURN)**2;
  const travel=vsub(rest,startNock);
  tail=vadd(startNock,travel.map(value=>value*snap));
  angle=vang(vsub([bowWrist[0],rest[1]],tail));
  return {tail,angle,nock:tail};
 }

 const endPhase=P.releasePhase+STRING_RETURN/DUR[P.shotMotion];
 const endMotion=motionParams(P.shotMotion,endPhase,startTime+STRING_RETURN);
 const end=archeryPose(endMotion);
 const releasedAt=stringGeometry(end.bowWrist,bowAngle(endMotion),0).rest;
 const velocity=[(shot-STRING_RETURN)*2100,0];
 return {tail:vadd(releasedAt,velocity),angle:0,nock:rest};
}

function drawString([top,bottom],nock){
 ctx.save();ctx.lineCap='round';ctx.lineJoin='round';
 ctx.beginPath();ctx.moveTo(...top);ctx.lineTo(...nock);ctx.lineTo(...bottom);
 ctx.strokeStyle='#352b28';ctx.lineWidth=2.5;ctx.stroke();
 ctx.strokeStyle=gameNow()<feverUntil?'#fff6b0':'#c5b5a0';ctx.lineWidth=gameNow()<feverUntil?2.2:.85;ctx.stroke();
 ctx.restore();
}

function drawArrow(tail,angle,trail){
 ctx.save();ctx.translate(...tail);ctx.rotate(angle*D2R);
 ctx.lineCap='round';
 if(trail){
  const fade=ctx.createLinearGradient(-75,0,3,0);fade.addColorStop(0,'#ffb45000');fade.addColorStop(1,'#ffb450a6');
  ctx.strokeStyle=fade;ctx.lineWidth=5;
  ctx.beginPath();ctx.moveTo(-75,0);ctx.lineTo(3,0);ctx.stroke();
 }
 ctx.strokeStyle=gameNow()<feverUntil?'#d58b13':'#5a3926';ctx.lineWidth=3.2;
 ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(181,0);ctx.stroke();
 ctx.strokeStyle=gameNow()<feverUntil?'#fff9cc':'#bd8a54';ctx.lineWidth=1.3;
 ctx.beginPath();ctx.moveTo(5,-.7);ctx.lineTo(179,-.7);ctx.stroke();
 paint('#d8c37b','#5a432b',.9,()=>{
  ctx.moveTo(3,0);ctx.lineTo(8,-5);ctx.lineTo(24,-5);ctx.lineTo(19,0);
  ctx.lineTo(23,4);ctx.lineTo(7,4);
 });
 paint('#e1e8e6','#53616a',1,()=>{
  ctx.moveTo(174,-5);ctx.lineTo(192,0);ctx.lineTo(174,5);ctx.lineTo(178,0);
 });
 ctx.restore();
}


// Keep the whole boot rigid. Only the leather above the ankle follows the knee.
function shin(side,L){
 const k='shin'+side,m=META[k],im=imgs[k];if(!im.naturalWidth)return;
 const [x,y]=L.ank,[px,py]=m.pivot,cut=270,s=m.scale;
 const seam=y-(m.distal[1]-cut)*s;
 ctx.save();ctx.translate(x,seam);
 ctx.transform(s,0,(x-L.knee[0])/(cut-py),(seam-L.knee[1])/(cut-py),0,0);
 ctx.drawImage(im,0,0,im.width,cut+1,-px,-cut,im.width,cut+1);ctx.restore();
 ctx.drawImage(im,0,cut,im.width,im.height-cut,x-px*s,seam,im.width*s,(im.height-cut)*s);
}
function renderArcher(P){
 const joints=archeryPose(P);
 if(P.rig315&&archer317Enabled&&!P.showBones&&!P.single){const h=costume317Head(),body=costume317Body(),keys=costume319Keys(h,body);if(costume317Ready(keys)){renderCostume317(P,joints,h,body);return;}}
 const {pelvis,torsoAng,neck,headAng,bowSh,drawSh,bowWrist,drawWrist,bowElbow,drawElbow}=joints;
 const bowAng=P.rig315?joints.angle:bowAngle(P);
 const legs={};
 for(const[side,off,ank,bend]of[['A',[-21,9],[125,458],1],['B',[21,9],[240,458],-1]]){
  const hip=vadd(pelvis,off),ankle=[ank[0],ank[1]-P.jump];
  legs[side]={hip,knee:ik(hip,ankle,SEG.thigh,SEG.shin,bend),ank:ankle};}
 ctx.save();
 if(P.fall){ctx.translate(205,452-144*P.fall);ctx.rotate(-P.fall*76*D2R);ctx.translate(-150,-452);}
 cape(pelvis,torsoAng,P.steady34?0:P.t,P.steady34?0:P.capeLag);
 const quiverTop=torsoPt(pelvis,torsoAng,[.17,-.19]);
 drawPart('quiver',quiverTop,torsoAng+4);
 // Reuse the shaded cloth of the existing trousers as the seat under the tunic.
 if(imgs.thighA.naturalWidth){
  ctx.save();ctx.translate(...pelvis);ctx.beginPath();
  ctx.moveTo(-35,-14);ctx.lineTo(35,-14);ctx.lineTo(30,18);
  ctx.quadraticCurveTo(0,35,-30,18);ctx.closePath();ctx.clip();
  ctx.drawImage(imgs.thighA,67,69,70,98,-36,-15,72,45);
  ctx.strokeStyle='#361c1b';ctx.lineWidth=3;ctx.stroke();ctx.restore();
 }
 for(const side of'AB'){const L=legs[side];
  drawPart('thigh'+side,L.hip,segAng('thigh'+side,L.hip,L.knee),SEG.thigh);
  shin(side,L);}
 // Cover the two rounded proximal caps at the inseam.
 if(imgs.thighA.naturalWidth){
  ctx.save();ctx.translate(...pelvis);ctx.beginPath();
  ctx.moveTo(-20,-12);ctx.lineTo(20,-12);ctx.lineTo(13,18);
  ctx.quadraticCurveTo(0,30,-13,18);ctx.closePath();ctx.clip();
  ctx.drawImage(imgs.thighA,72,88,59,73,-21,-13,42,39);
  ctx.restore();
 }

 drawPart('torso',pelvis,torsoAng);
 sleeve(bowSh,bowElbow,true);
 bracer(bowElbow,bowWrist,true);
 sleeve(drawSh,drawElbow,false);

 const shot=P.flight??-1;
 const tension=P.rig315?(P.release315?Math.max(0,1-P.rel315*4):P.noArrow?0:P.draw):P.noArrow?0:shot<0?P.draw:Math.max(0,1-shot/STRING_RETURN);
 flexBow(bowWrist,bowAng,tension);
 const {tips,rest}=P.rig315?string315(bowWrist,bowAng,tension):stringGeometry(bowWrist,bowAng,tension);
 const [tipTop,tipBot]=tips;
 const arrow=P.rig315?{tail:joints.nock,angle:joints.angle,nock:P.release315?vadd(rest,vsub(joints.nock,rest).map(x=>x*tension)):P.noArrow?rest:joints.nock}:arrowState(P,bowWrist,drawWrist,rest,shot);
 const {tail,angle:arrowAngle,nock}=arrow;
 drawPart('head',neck,headAng);
 bracer(drawElbow,drawWrist,false);
 drawString(tips,nock);

 const tipX=tail[0]+vrot([192,0],arrowAngle)[0];
 if(!P.noArrow&&(P.rig315||tipX<(P.single?610:455)))drawArrow(tail,arrowAngle,P.trail&&shot>=0);
 glove(bowWrist,P.rig315?bowAng-10:-10,true);
 glove(drawWrist,P.rig315?bowAng:vang(vsub(drawWrist,drawElbow)),false,P.follow);
 if(P.hurt){ctx.globalAlpha=.35*P.hurt;ctx.fillStyle='#ff5040';
  ctx.beginPath();ctx.ellipse(200,300,120,175,0,0,7);ctx.fill();ctx.globalAlpha=1;}
 if(P.showBones){
  const pts=[pelvis,neck,bowSh,bowElbow,bowWrist,drawSh,drawElbow,drawWrist,
   legs.A.hip,legs.A.knee,legs.B.hip,legs.B.knee,legs.A.ank,legs.B.ank,tipTop,tipBot];
  const links=[[pelvis,neck],[neck,bowSh],[bowSh,bowElbow],[bowElbow,bowWrist],
   [neck,drawSh],[drawSh,drawElbow],[drawElbow,drawWrist],
   [pelvis,legs.A.hip],[legs.A.hip,legs.A.knee],[legs.A.knee,legs.A.ank],
   [pelvis,legs.B.hip],[legs.B.hip,legs.B.knee],[legs.B.knee,legs.B.ank]];
  ctx.strokeStyle='rgba(255,236,137,.9)';ctx.lineWidth=2;
  ctx.beginPath();for(const[a,b]of links){ctx.moveTo(...a);ctx.lineTo(...b);}ctx.stroke();
  ctx.fillStyle='#ffec89';for(const p of pts){ctx.beginPath();ctx.arc(p[0],p[1],2.6,0,7);ctx.fill();}}
 ctx.restore();
 if(P.single){
  const hit=shot>=0&&tipX>=610;
  if(hit&&!wasHit){targetShake=1;floats.push({x:610,y:168-LEG_EXTENSION,txt:'-'+(80+Math.floor(Math.random()*60)),t:0});}
  wasHit=hit;
 }
}



