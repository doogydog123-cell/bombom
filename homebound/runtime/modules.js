// Shared CH.1 modular solids in world px. Footprints come from the simulation.
Q.modules={}
Q.make=(id,w,h,H,material,form,states=['normal'])=>{
 for(let state of states){
 let parts=[],add=(x,y,z,a,b,d,c)=>parts.push([x*w,y*h,z*H,a*w,b*h,d*H,c])
 const wood='#885f45',cream='#d2bf9b',ink='#283437',steel='#647478',gold='#e39445',jade='#597875',red='#bc5640',white='#dfdcd0'
 const broken=['broken','destroyed'].includes(state),open=['open','searched'].includes(state)
 const skin=({wall:'#bab09d',industrial:'#8e999b',trim:'#a88e78',door:wood,road:'#485156',carpet:'#8b5244',glass:'#658888',stone:'#80847e',paint:jade,steel,oak:wood,concrete:'#969285',water:'#39717a',cloth:'#967c5b',safety:'#df963d'})[material]||steel
 const slab=(z,d,c,m=0)=>add(m,m,z,1-2*m,1-2*m,d,c)
 if(broken||form==='debris'){for(let i=0;i<9;i++)add(i%3*.31,.31*(i/3|0),0,.26,.29,.06+(i%4)*.04,i%2?skin:steel)}
 else if(form==='wall'){
 slab(0,.074,'#4b4039');slab(.074,.03,wood);slab(.104,.236,material==='industrial'?steel:'#a18b77')
 slab(.34,.027,wood);slab(.367,.603,skin);slab(.97,.03,cream)
 if(id==='facade'){add(.06,1,.456,.88,.02,.43,ink);add(.14,1.02,.51,.68,.02,.31,'#53676b');add(1,.1,.46,.02,.78,.42,'#3c5258')}
 if(state==='cracked')for(let i=0;i<7;i++)add(.4+.05*Math.sin(i*2),.98,i/8,.055,.025,.13,ink)
 }else if(form==='door'){
 if(!open){slab(0,.92,skin,.08);add(.15,.88,.53,.66,.08,.32,form==='door'&&id==='shutter'?steel:'#78543d')
 add(.68,.94,.42,.16,.06,.035,gold);if(id==='shutter')for(let i=0;i<8;i++)add(.06,.97,.11*i,.88,.03,.02,steel)}
 for(let x of [0,.9])add(x,0,0,.1,1,1,ink);slab(.92,.08,ink)
 add(.35,.35,.99,.3,.3,.02,state==='locked'?red:'#81dbbb')
 }else if(form==='bed'){
 slab(.03,.55,wood);slab(.58,.22,white);add(0,0,0,.06,1,1,wood)
 for(let i of [.06,.54])add(.07,i,.81,.2,.41,.13,cream)
 add(.34,0,.8,.66,1,.14,skin);add(.31,0,.81,.1,1,.17,white)
 for(let x of [.46,.58,.7,.82,.94])add(x,0,.94,.007,1,.005,'#799391')
 add(.87,0,.94,.074,1,.018,'#cca974')
 }else if(form==='sofa'){
 slab(0,.45,ink);add(0,0,.45,1,.23,.55,skin)
 for(let i of [0,.88])add(i,0,.4,.12,1,.33,skin)
 for(let i of [.13,.51])add(i,.24,.45,.36,.72,.12,skin)
 }else if(form==='car'){
 for(let i of [.11,.71])for(let j of [0,.83])add(i,j,0,.17,.17,.36,ink)
 add(0,.04,.19,1,.92,.34,skin)
 for(let j=0;j<12;j++)add(.152+j*.007,.081+j*.004,.53+.028*j,.62-j*.017,.838-j*.008,.029,j%6===0?'#415359':'#27363d')
 add(.23,.12,.87,.43,.76,.054,skin);add(.271,.18,.924,.34,.64,.02,skin)
 for(let x of [.12,.7]){add(x,.951,.02,.15,.06,.355,ink);add(x+.025,1.011,.075,.1,.01,.236,steel)}
 for(let x of [.26,.49])add(x,.959,.426,.072,.014,.024,white)
 for(let i of [.24,.45,.63])add(i,.902,.53,.027,.022,.34,skin)
 for(let y of [.12,.66])add(.98,y,.36,.02,.21,.1,cream)
 add(.99,.35,.29,.01,.3,.09,ink);add(.91,.05,.23,.09,.90,.05,steel)
 if(state==='damaged')for(let i=0;i<4;i++)add(.76+i*.037,.28+.052*i,.53,.047,.06,.008,'#3e4341')
 }else if(form==='desk'){
 for(let i of [.03,.87])for(let j of [.07,.81])add(i,j,0,.1,.12,.89,ink)
 slab(.81,.14,skin);add(.08,.15,.95,.27,.55,.05,cream);add(.6,.17,.95,.28,.22,.05,ink)
 }else if(form==='stair'){
 for(let j=0;j<8;j++){add(0,j/8,0,1,.125,1-j/8,skin);add(0,j/8,1-j/8,1,.025,.014,cream)}
 }else if(form==='shelf'){
 slab(0,.93,skin);for(let j=0;j<4;j++){add(.05,.88,j*.225+.05,.90,.11,.19,ink);for(let i=0;i<6;i++)add(.08+i*.143,.965,j*.225+.05,.109,.035,.08+(i*j%3)*.036,[cream,steel,jade,red][(i+2*j)%4])}
 slab(.93,.07,skin)
 }else if(form==='barr'){
 for(let j of [.08,.78])add(j,.15,0,.12,.74,.91,ink)
 for(let y of [0,1]){if(state==='damaged'&&y)continue;add(0,.54,.25+y*.42,1,.25,.22,gold);for(let i=0;i<6;i++)add(i/6,.79,.25+y*.42,.08,.02,.22,ink)}
 }else if(form==='control'){
 slab(0,.95,skin);slab(.95,.05,steel);add(.12,.96,.38,.76,.04,.42,ink);add(.2,.99,.58,.6,.01,.14,state==='on'?'#86d992':state==='error'?red:gold)
 for(let i of [.17,.39,.61])add(i,1,.42,.12,.02,.057,white)
 }else if(form==='crate'){
 slab(.03,.78,skin);slab(.78,.07,ink)
 if(open){add(0,0,.86,1,.09,.59,skin)}else slab(.85,.15,skin)
 for(let i of [.13,.78]){add(i,0,.02,.07,1,.99,ink);add(i,.98,.72,.07,.03,.13,gold)}
 }else if(form==='tile'){slab(0,1,skin);if(id==='lane')add(.45,0,1,.1,.85,.02,cream)}
 else if(form==='tent'){for(let i=0;i<6;i++)add(i*.08,0,i/6,1-i*.16,1,.17,skin);add(.37,.95,0,.26,.05,.56,ink)}
 else if(form==='pole'){slab(0,.09,steel);slab(.09,.8,ink,.29);slab(.89,.11,cream)}
 else if(form==='window'){slab(0,1,skin);for(let x of [0,.48,.94])add(x,0,0,.06,1,1,ink);slab(.94,.06,cream)}
 else {slab(0,.96,skin);slab(0,.12,ink);slab(.95,.05,cream)}
 let key=id+(state==='normal'?'':'.'+state)
 Q.modules[key]={id,variant:key,state,material,profileId:'hb-quarter-v1',footprintWorldPx:[w,h],heightWorldPx:H,groundAnchor:[w/2,h/2],occlusion:'segment',sort:'foot.v',license:'HOMEBOUND',parts}
 }}
for(let [ids,w,h,d,m,f,states] of [
 ['wall corner tee end facade',48,14,86,'wall','wall',['normal','cracked','destroyed']],['partition',48,14,84,'industrial','wall'],
 ['door shutter frame',76,14,89,'door','door',['closed','open','locked','broken']],['window glassDoor',76,10,73,'glass','window'],
 ['column',32,32,102,'stone','column'],['bed',105,62,43,'paint','bed'],['clinicBed',94,49,49,'industrial','bed'],
 ['desk counter front workbench kitchen',80,42,45,'oak','desk'],['sofa',94,46,51,'paint','sofa'],['stairs',80,118,70,'concrete','stair'],['rail barrier',86,14,41,'safety','barr',['normal','damaged','broken']],
 ['car',123,59,64,'paint','car',['normal','damaged']],['van',149,70,83,'industrial','car'],['lamp post',17,17,116,'steel','pole'],
 ['locker rack pharmacy pantry fridge',68,36,90,'industrial','shelf'],['debris rubble',61,53,57,'stone','debris'],['crate suitcase supply drawer',48,30,35,'oak','crate',['normal','open','searched']],
 ['panel alarm fuse switch valve washer',42,26,64,'steel','control',['off','on','error']],['tile',48,48,1,'stone','tile'],['road lane',48,48,1,'road','tile'],['carpet',48,48,1,'carpet','tile'],['flood',48,48,1,'water','tile'],['tent',122,104,84,'cloth','tent'],['bin',24,28,37,'steel','column']
])for(let id of ids.split(' '))Q.make(id,w,h,d,m,f,states)
Q.solid=(c,m,a,x,y,w,h,rot=0)=>{
 let [u,v]=a.footprintWorldPx;w??=u;h??=v
 for(let [i,j,z,l,r,d,col] of a.parts){
 let X=i/u,Y=j/v,W=l/u,H=r/v;
 for(let k=0;k<rot;k++)[X,Y,W,H]=[1-Y-H,X,H,W]
 Q.box(c,m,x+X*w,y+Y*h,W*w,H*h,z,d,col)
 }}
Q.kind=(b,scene)=>{
 if(/barr/i.test(b.id||''))return 'barrier'
 if(b.style==='door')return 'door.closed'
 if(b.style==='cracked')return 'wall.cracked'
 if(b.style==='gate')return 'shutter.closed'
 if(b.style==='desk')return ({lobby:'front',gun1:'workbench',kitchen44:'kitchen',clinic41b:'pharmacy',shop41b:'rack',service42:'washer.off'})[scene]||'desk'
 if(b.style==='bed'&&scene==='clinic41b')return 'clinicBed'
 if(Q.modules[b.style])return b.style
 if(b.kind==='building')return 'facade'
 if(b.kind==='wall')return Math.max(b.w,b.h)<52?'column':/garage|service|police|yard|gun|checkpoint/.test(scene)?'partition':'wall'
 if(b.kind==='car')return scene==='street'?'car.damaged':'car'
 return b.searched?'crate.searched':'crate'
}
