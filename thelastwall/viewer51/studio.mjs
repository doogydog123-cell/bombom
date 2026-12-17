import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
const $=s=>document.querySelector(s)
const stage=$('#stage'), status=$('#status'), art=$('#art img'), animation=$('#animation')
const params=new URLSearchParams(location.search), sheet=params.has('sheet')
const roster=await (await fetch('./heroes.json')).json()
const colors={'에픽':'#c99afa','레전드':'#ffbd67','신화':'#ff898d'}
let selected, visible=[], serial=0, current, mixer, clips, playing=true, auto=false, yaw=0, pitch=0, zoom=1
const loader=new GLTFLoader(), scene=new T.Scene(), camera=new T.OrthographicCamera(-1,1,1,-1,.01,60)
const renderer=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:sheet})
const canvas=renderer.domElement
stage.append(canvas)
scene.add(new T.HemisphereLight(0xfffaff,0xffdada,1.7))
for(const [x,y,z,c,s] of [[3,4,5,0xffecd5,2.05],[-3,4,-3,0xa5deff,3],[-4,1,2,0xb6daff,.85]]){
 const light=new T.DirectionalLight(c,s);light.position.set(x,y,z);scene.add(light)
}
const shade=new T.Mesh(new T.CircleGeometry(.5,48),new T.MeshBasicMaterial({color:0x040818,transparent:true,opacity:.27,side:T.DoubleSide}))
shade.rotation.x=-Math.PI/2;scene.add(shade)
let bounds, height=2.2,width=1.8,center=.8,ratio=1
function fit(){
 const w=sheet?860:stage.clientWidth,h=sheet?1160:stage.clientHeight
 ratio=w/h
 renderer.setPixelRatio(sheet?1:Math.min(2,devicePixelRatio))
 renderer.setSize(w,h,false)
}
function render(){
 if(!current)return
 const c=Math.cos(yaw),s=Math.sin(yaw)
 const span=bounds.getSize(new T.Vector3()),offset=bounds.getCenter(new T.Vector3())
 const dx=offset.x*c+offset.z*s,projected=sheet?Math.abs(span.x*c)+Math.abs(span.z*s):Math.hypot(span.x*c,span.z*s)
 const moving=animation.value.startsWith('Run')||animation.value.startsWith('Walk')
 const leap=animation.value.startsWith('Jump')
 const margin=leap?1.7:moving?1.36:1.23
 const extent=Math.max(height*margin,projected*(moving?1.38:1.10)/ratio)/2/zoom
 Object.assign(camera,{left:-extent*ratio,right:extent*ratio,bottom:-extent,top:extent})
 camera.position.set(dx,center+7*Math.sin(pitch),7*Math.cos(pitch))
 camera.lookAt(dx,center,0);camera.updateProjectionMatrix()
 current.rotation.y=yaw
 renderer.render(scene,camera)
}
function clip(name){
 mixer.stopAllAction()
 mixer.clipAction(clips.find(a=>a.name===name)).reset().play()
 mixer.update(.03)
}
function reset(){pitch=.10;yaw=0;zoom=1}
function release(obj){
 obj.traverse(o=>{o.geometry?.dispose();o.skeleton?.dispose();for(const m of [o.material].flat())m?.dispose()})
 obj.removeFromParent()
}
const names={Idle_Gun:'사격 대기',Idle:'대기',Walk:'걷기',Run:'달리기',Death:'전투 불능',HitReact:'피격',Duck:'숙이기',Jump:'점프',Jump_Idle:'공중 대기',Jump_Land:'착지',No:'거절',Yes:'긍정',Wave:'손인사',Punch:'주먹 공격',Run_Gun:'사격 이동',Run_Slash:'달리며 베기',Run_Stab:'달리며 찌르기',Slash:'베기',Stab:'찌르기',Walk_Gun:'사격 보행'}
async function select(h){
 const version=++serial
 selected=h
 for(const b of document.querySelectorAll('#list button'))b.setAttribute('aria-pressed',String(+b.dataset.id===h.id))
 $('#code').textContent='NO. '+h.id
 $('h1').textContent=h.name.replace(/[- ]+/g,' ')
 $('#grade').textContent=h.grade;$('#element').textContent=h.element
 document.body.style.setProperty('--accent',colors[h.grade])
 art.src='../assets/heroes/'+h.id+'-portrait.webp';art.alt=h.name+' 초상화'
 $('#sd').src='../assets/heroes/'+h.id+'-sd.webp'
 const reference=$('#reference'),extra=$('#extra'),pair=$('#pair')
 reference.hidden=sheet||!(h.reaFull||h.reaIcon)
 extra.hidden=true;pair.hidden=false
 $('#art label').textContent='원화 · SD'
 reference.textContent='REA 보기'
 reference.onclick=()=>{
  extra.src='./art/'+h.id+'.webp'
  extra.hidden=!extra.hidden;pair.hidden=!extra.hidden
  $('#art label').textContent=extra.hidden?'원화 · SD':'REA · '+(h.reaFull?h.art:h.icon)
  reference.textContent=extra.hidden?'REA 보기':'원화로 돌아가기'
 }
 animation.disabled=true
 status.textContent='모델을 불러오는 중…'
 if(current){mixer.stopAllAction();release(current);current=null;renderer.clear()}
 try{
  const g=await loader.loadAsync('../remaster/assets/'+h.model)
  if(version!==serial){release(g.scene);return}
  current=g.scene;clips=g.animations
  scene.add(current)
  mixer=new T.AnimationMixer(current)
  animation.replaceChildren(...clips.map(c=>new Option(names[c.name]||c.name,c.name)))
  animation.value=h.id<=1002?'Idle_Gun':'Idle'
  clip(animation.value);mixer.update(.32)
  animation.disabled=false
  current.updateMatrixWorld(true)
  const box=new T.Box3()
  current.traverseVisible(o=>{if(o.isMesh){o.skeleton?.update();box.expandByObject(o,true)}})
  bounds=box;center=(box.min.y+box.max.y)/2;height=box.max.y-box.min.y
  width=2*Math.max(...['x','z'].flatMap(k=>[Math.abs(box.min[k]),Math.abs(box.max[k])]))
  shade.position.y=box.min.y-.008
  status.textContent=''
  reset();fit();render()
  if(sheet){
   for(const node of document.querySelectorAll('.pose'))node.remove()
   const images=[art,$('#sd')]
   for(const [angle,name] of [[0,'정면'],[Math.PI/2,'측면'],[Math.PI,'후면']]){
    yaw=angle;render()
    const panel=document.createElement('figure'), label=document.createElement('label'), img=new Image()
    panel.className='pose';label.textContent=name;img.src=canvas.toDataURL();img.alt=name
    panel.append(img,label);$('#frames').append(panel);images.push(img)
   }
   await Promise.all(images.map(i=>i.decode()))
  }
  return {id:h.id,height,width,clips:clips.length,triangles:renderer.info.render.triangles}
 }catch(error){status.textContent='모델을 열 수 없습니다 · '+h.id;console.error(error);if(sheet)throw error}
}
function filter(grade){
 visible=roster.filter(h=>!grade||h.grade===grade)
 for(const b of document.querySelectorAll('nav button'))b.setAttribute('aria-pressed',String(b.dataset.grade===grade))
 $('#list').replaceChildren(...visible.map(h=>{
  const b=document.createElement('button'),img=new Image()
  b.dataset.id=h.id;b.title=h.id+' · '+h.name;b.style.setProperty('--rarity',colors[h.grade])
  img.alt='';img.src='../assets/heroes/'+h.id+'-portrait.webp'
  b.append(img,h.name.split(/[- ]/).at(-1));b.onclick=()=>select(h);return b
 }))
 return select(visible.includes(selected)?selected:visible[0])
}
function step(delta){
 select(visible[(visible.indexOf(selected)+delta+visible.length)%visible.length])
 $('#list [aria-pressed=true]').scrollIntoView({block:'nearest',inline:'nearest'})
}
function scale(f){zoom=T.MathUtils.clamp(zoom*f,.48,3.7)}
function toggle(button,value){button.setAttribute('aria-pressed',String(value));return value}
if(sheet){
 document.body.className='sheet'
 window.makeSheet=id=>select(roster.find(h=>h.id===id))
}else{
 for(const grade of ['',...Object.keys(colors)]){
  const b=document.createElement('button')
  b.dataset.grade=grade;b.textContent=grade||'전체';b.onclick=()=>filter(grade);$('nav').append(b)
 }
 $('#next').onclick=()=>step(1);$('#prev').onclick=()=>step(-1)
 animation.onchange=()=>{
  clip(animation.value)
  const prev=yaw;current.rotation.y=0;current.updateMatrixWorld(true)
  const box=new T.Box3()
  current.traverseVisible(o=>{if(o.isMesh){o.skeleton?.update();box.expandByObject(o,true)}})
  bounds=box;yaw=prev
 }
 $('#play').onclick=e=>{playing=!playing;e.currentTarget.textContent=playing?'일시정지':'재생'}
 $('#spin').onclick=e=>auto=toggle(e.currentTarget,!auto)
 $('#compare').onclick=e=>{const a=$('#art');a.hidden=!a.hidden;toggle(e.currentTarget,!a.hidden)}
 $('#bg').oninput=e=>document.body.style.setProperty('--bg',e.target.value)
 $('#in').onclick=()=>scale(1.2);$('#out').onclick=()=>scale(1/1.2);$('#home').onclick=reset
 new ResizeObserver(fit).observe(stage)
 const pts=new Map(),distance=()=>{const [a,b]=pts.values();return Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)}
 canvas.onwheel=e=>{e.preventDefault();scale(Math.exp(-e.deltaY*.0015))}
 canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);pts.set(e.pointerId,e)}
 canvas.onlostpointercapture=e=>pts.delete(e.pointerId)
 canvas.onpointermove=e=>{
  const old=pts.get(e.pointerId);if(!old)return
  const before=pts.size===2?distance():0;pts.set(e.pointerId,e)
  if(before)scale(distance()/before)
  else{yaw+=(e.clientX-old.clientX)*.013;pitch=T.MathUtils.clamp(pitch+(e.clientY-old.clientY)*.009,-1.35,1.35)}
 }
 selected=roster.find(h=>h.id===+params.get('id'))
 await filter('')
 let last=performance.now()
 renderer.setAnimationLoop(now=>{
  const dt=Math.min(.1,(now-last)/1000);last=now
  if(current&&playing)mixer.update(dt)
  if(auto&&!pts.size)yaw+=dt*.57
  render()
 })
}
