Q.states=new WeakMap()
Q.select=(e,db,now,dead=false)=>{
 let seed=(((e.id||0)*2654435761)>>>0)/4294967296,st=Q.states.get(e)
 let key=dead||e.hp<=0?'Death':e.stun>0||e.pattern==='stunned'?'Stagger':e.hitFx>0?'Hit':e.pattern==='charge'?'Charge':e.pattern==='windup'?'Windup':e.token||e.attack>.38?'Attack':e.moving?(e.active&&e.kind==='runner'?'Run':'Walk'):e.sleep42||e.dormant||e.sleeping?'Dormant':'Idle'
 if(e.pattern==='stunned'&&db.animations.Impact&&(st?.key==='Charge'||st?.key==='Impact'&&now-st.start<.35))key='Impact'
 if(st?.key==='Death')key='Death'
 if(st?.key==='Dormant'&&['Walk','Run','Idle'].includes(key))key='Wake'
 if(st?.key==='Wake'&&now-st.start<.5&&['Walk','Run','Idle'].includes(key))key='Wake'
 if(st?.key==='Windup'&&key==='Idle'&&['spitter','screamer'].includes(e.role))key=e.role==='spitter'?'Spit':'Scream'
 if(['Spit','Scream','Recover'].includes(st?.key)&&now-st.start<.5&&['Idle','Walk','Run'].includes(key))key=st.key
 if(st?.key==='Attack'&&key==='Idle')key='Recover'
 if(!st||st.key!==key||now<st.start){st={key,start:now};Q.states.set(e,st)}
 let t=now-st.start
 if(key==='Idle'){
 t=t*(.81+seed*.18)+seed*27+.46*Math.sin(t*.713+seed*41)+.32*Math.sin(t*.371+seed*7)
 if(t%32<.5&&db.animations.Twitch){key='Twitch';t%=32}
 else if(t%16>=12&&db.animations.IdleVariant)key='IdleVariant'
 }
 if(key==='Death'&&db.animations.DeathBlast){if(t<.5)key='DeathBlast';else t-=.5}
 return Q.sample(db,key,t,e.aim||e.a||0)
}
Q.sample=(db,key,t,angle)=>{
 let sp=db.animations[key];if(!sp){key='Idle';sp=db.animations.Idle}
 let N=sp.directions.length,d=(Math.round(angle*N/(2*Math.PI))%N+N)%N,i=Math.floor(Math.max(0,t)*sp.fps)
 i=sp.loop?i%sp.frames:Math.min(sp.frames-1,i)
 return {key,i,d,f:sp.directions[d][i],sp}
}
Q.events=(s,token,sp,t)=>{
 if(s.token!==token){s.token=token;s.prev=-1}
 const events=sp.events.filter(e=>e.time>s.prev&&e.time<=t);s.prev=Math.max(s.prev,t);return events
}


