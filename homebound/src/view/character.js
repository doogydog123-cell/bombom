'use strict';
// Procedural placeholder. Anchor is the foot center; all facing frames use the same anchor.
HB.CharacterArt={height:64,frameWidth:96,frameHeight:96,anchor:[48,80],walkFrames:8,walkFps:12,
 draw(c,p){const x=p.x,y=p.y,a=p.aimDir*Math.PI/4,fx=Math.cos(a),fy=Math.sin(a),sx=-fy,sy=fx;
 const m=p.moveAngle, gait=p.walking?Math.sin(p.walkFrame*Math.PI/4):0,bob=p.walking?Math.abs(Math.sin(p.walkFrame*Math.PI/4))*1.8:0;
 const cloth=p.id===1?'#789eae':'#b58b69',highlight=p.id===1?'#a0bdc7':'#d3aa87',dark=p.id===1?'#405f6b':'#775743';
 c.save();c.translate(x,y);const ellipse=(xx,yy,rx,ry,color)=>{c.fillStyle=color;c.beginPath();c.ellipse(xx,yy,rx,ry,0,0,Math.PI*2);c.fill();};
 const line=(x1,y1,x2,y2,width,color)=>{c.strokeStyle=color;c.lineWidth=width;c.lineCap='round';c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke();};
 ellipse(0,2,16,8,'rgba(0,0,0,.40)');
 const legs=[-1,1].map(sign=>({hx:sx*sign*5,hy:sy*sign*3-18+bob,px:sx*sign*6+Math.cos(m)*gait*sign*7,py:sy*sign*4+Math.sin(m)*gait*sign*7})).sort((a,b)=>a.py-b.py);
 for(const l of legs){line(l.hx,l.hy,l.px,l.py-3,8,'#37464c');ellipse(l.px+fx*2,l.py,5.4,3.3,'#252e34');}
 const top=-39+bob,backpack=()=>{c.fillStyle='#414b45';c.beginPath();c.roundRect(-fx*8-10,top-fy*4+2,20,24,5);c.fill();line(-fx*8-6,top-fy*4+6,-fx*8+6,top-fy*4+6,2,'#647467');};
 const weapon=()=>{c.save();c.translate(0,-23+bob);c.rotate(p.aim);line(1,-7,16,-1,6,dark);line(2,7,16,1,6,cloth);ellipse(16,0,4,4,'#c5a890');c.fillStyle='#253139';c.beginPath();c.roundRect(13,-4,23,8,2);c.fill();c.fillStyle='#58656b';c.fillRect(16,-3,17,2);c.fillStyle='#b6a78a';c.fillRect(34,-2,3,4);c.restore();};
 if(fy<-.25)weapon();if(fy>=0)backpack();
 c.fillStyle=dark;c.beginPath();c.roundRect(-12,top,24,26,8);c.fill();c.fillStyle=cloth;c.beginPath();c.roundRect(-10+fx*2,top+1,20,20,7);c.fill();line(-7,top+4,6,top+4,3,highlight);line(-5,top+21,5,top+21,3,'#333e42');
 if(fy<0)backpack();
 ellipse(fx*3,-49+bob+fy*2,10,11,'#c8a78d');ellipse(-fx*2,-53+bob-fy*2,10,8,'#434d4d');
 if(fy>=-.25){ellipse(fx*6-sx*2,-48+bob+fy*3-sy,1.2,1.3,'#293439');if(fy>.25)ellipse(fx*6+sx*2,-48+bob+fy*3+sy,1.2,1.3,'#293439');}
 if(fy>=-.25)weapon();c.restore();}
};
