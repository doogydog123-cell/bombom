'use strict';
const $=id=>document.getElementById(id),c=document.querySelector('canvas').getContext('2d'),imgs=new Map(),atl={},pending=[];
const labels={spitter:'구토 좀비',brute:'돌진형 브루트',bloater:'비대형 블로터',screamer:'비명형 스크리머',tank:'탱크 괴수',flash:'섬광탄',shock:'충격탄',fire:'화염병',sniper:'저격총',smg:'기관단총'};
function load(k,url){let im=new Image();im.src=url;imgs.set(k,im);pending.push(im.decode())}
for(const [id,d] of Object.entries(HB34_DATA)){
 $('who').add(new Option(labels[id]||id,id));atl[id]=HBAtlas.create(d,'',imgs);
 for(const f of d.files)load(f,f)
}
for(const id of ['flash','fire','shock','sniper','smg']){
 const b=document.createElement('button');b.innerHTML='<img src="'+id+'/icon.png" alt="'+labels[id]+'">';document.querySelector('nav').append(b);
 b.onclick=()=>{$('who').value=id;choose()}
}
for(const [k,d] of Object.entries(HB34_FX.sheets)){load(k,d.image);$('fx').add(new Option(k,k))}
for(const [i,k] of '동 남동 남 남서 서 북서 북 북동'.split(' ').entries())$('dir').add(new Option(k,i))
const spec=structuredClone(HB_MOVE_SPEC);
for(const k of ['sniper','smg'])spec.weapons[k]={standing:'courier_'+k,move:'courier_'+k+'_move'};
const motion=HBMove.create({spec,move:{...HB_MOVE_DATA,...HB34_DATA},moveBase:'../movement/',standing:{...HAS_DATA,...HB34_DATA},standingBase:'../',images:imgs});
let t=0,playing=true,prev=0,anim;
function choose(){
 const id=$('who').value;$('action').replaceChildren();
 for(const k in HB34_DATA[id].animations)$('action').add(new Option(k,k));
 const effect=[id+'_warn',id+'_burst'].find(x=>HB34_FX.sheets[x]);if(effect)$('fx').value=effect;reset()
}
function reset(){anim=HB34_DATA[$('who').value].animations[$('action').value];$('seek').max=anim.frames-1;t=0}
function toggle(v){playing=v;$('play').textContent=v?'정지':'재생'}
$('who').onchange=choose;$('action').onchange=reset;$('play').onclick=()=>toggle(!playing);
$('seek').oninput=()=>{t=+$('seek').value/anim.fps;toggle(false)};
for(const id of ['next','prev'])$(id).onclick=()=>{toggle(false);t=((+$('seek').value+(id==='next'?1:-1)+anim.frames)%anim.frames)/anim.fps};
$('who').value='spitter';choose();
function frame(now){
 if(playing)t+=Math.min(.1,(now-prev)/1000)*Number($('speed').value);prev=now;
 const id=$('who').value,a=atl[id],k=$('action').value,aim=$('dir').value*Math.PI/4,z=+$('zoom').value,i=Math.floor(t*anim.fps+.00001)%anim.frames;
 const legsClip=k.startsWith('Crouch')?'CrouchWalk':'Run';
 const pose=a.sample({x:0,y:0,aim,moveAngle:aim+Math.PI/2},k,i,{split:true,legsClip:id.startsWith('courier_')?legsClip:k,legsFrame:t*12,legsAtlas:id.startsWith('courier_')?motion.atlases.courier_move:a});
 c.clearRect(0,0,1150,430);c.strokeStyle='#243540';
 for(let x=0;x<1150;x+=48)c.strokeRect(x,0,48,430);
 c.font='bold 16px Consolas';c.fillStyle='#ffbd68';c.fillText(id+'   /   '+k,28,34);c.fillText($('fx').value,657,34);
 c.save();c.translate(305,279);c.scale(z,z);
 if($('markers').checked){c.strokeStyle='#efb564';c.lineWidth=1/z;c.beginPath();c.arc(0,0,a.data.collision.radiusPx,0,Math.PI*2);c.stroke()}
 a.draw(c,pose);
 if($('markers').checked)for(const [key,p] of Object.entries(pose.sockets)){c.fillStyle='#72f5d7';c.fillRect(p.x-1,p.y-1,2,2);if(['mouth','muzzle','eject','footL','footR','magazine'].includes(key)){c.font=12/z+'px Consolas';c.fillText(key,p.x+2,p.y)}}
 c.restore();
 const fx=$('fx').value,f=HB34_FX.sheets[fx],n=f.framePx,j=Math.floor(t*f.fps)%8;
 c.drawImage(imgs.get(fx),j%4*n,Math.floor(j/4)*n,n,n,700,65,300,300);
 $('seek').value=i;$('counter').textContent=i+' / '+(anim.frames-1);
 $('info').textContent='표시 '+a.data.displayFramePx+' px　·　반경 '+a.data.collision.radiusPx+' px　·　'+(pose.split?legsClip+' 하체':'전신 / 단독')+'　·　이벤트 '+(pose.events.join(', ')||'—');
 requestAnimationFrame(frame)
}
Promise.all(pending).then(()=>requestAnimationFrame(frame)).catch(e=>$('info').textContent=String(e));
