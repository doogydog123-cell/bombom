"""YAR56 offline storyboard compositor; AS3 RC3 pre-rendered PNG masters + Pillow.
Usage: python tools/generate_story56.py /path/to/HOMEBOUND_AS3_03_SOURCE_MASTERS.zip
Not final illustration or new 3D model. Deterministic.
"""
from PIL import Image,ImageDraw,ImageFilter,ImageChops
from pathlib import Path
import sys,zipfile,io,random,math,json,hashlib
ROOT=Path(__file__).resolve().parents[1]; OUT=ROOT/'assets/story56';OUT.mkdir(exist_ok=True)
Z=zipfile.ZipFile(sys.argv[1])
W,H=1280,640
def rgb(s):return tuple(int(s[i:i+2],16) for i in (0,2,4))
def shade(c,k):return tuple(max(0,min(255,round(v*k))) for v in c)
def point(x,y,z=0):return (round(640+(x-y)*49),round(174+(x+y)*25-z))
def poly(d,coords,c):d.polygon([point(*pt) for pt in coords],fill=c)
def master(key):
 name=('district/' if key in ['entry','store','supply'] else 'furnishings/')+key+'0.png'
 i=Image.open(io.BytesIO(Z.read('AS3/masters/'+name))).convert('RGBA')
 return i.crop(i.getbbox())
def asset(key):
 path=ROOT/'runtime/props48'/f'{key}.png'
 if path.exists():
  im=Image.open(path).convert('RGBA');return im.crop(im.getbbox())
 return master(key)
# Unique layouts and distinct prop combinations: coordinates are storyboard only, not gameplay geometry.
# (type, base, wall, light, layout, departure prop)
SCENES=[
 ('hotel','625c50','847d68','e2b37a',[('bed',1.3,2.2,270),('chest',3.0,1.6,100),('luggage',3.6,4.8,115),('table',5.4,2.2,165)],'entry'),
 ('service','485654','6e7b72','c1b48d',[('washer',1.5,1.5,200),('cabinet',3.5,1.2,125),('breaker',5.6,1.2,100),('table',4.4,4.1,175)],'supply'),
 ('security','535950','777b6d','dec28f',[('desk',1.5,1.6,230),('cabinet',3.8,1.0,145),('sofa',5.5,2.5,230),('supply',4.1,5.5,115)],'entry'),
 ('city','435354','697575','c5ae83',[('store',2.0,1.7,325),('car',5.5,3.0,240),('luggage',4.2,5.2,100),('supply',1.2,4.8,115)],'car'),
 ('workshop','504d43','77715f','ebbb77',[('shelf',1.4,1.2,205),('workbench',4.1,1.5,225),('cabinet',5.6,2.8,145),('table',3.5,4.6,170)],'supply'),
 ('flood','3f555b','697b78','aac6c4',[('car',1.6,2.5,230),('breaker',4.6,1.4,115),('luggage',5.5,4.2,105),('supply',2.3,5.2,115)],'entry'),
 ('camp','55594d','85806c','e0b17b',[('medical',1.7,1.4,160),('table',4.2,1.5,210),('sofa',5.4,3.8,220),('supply',2.4,5.1,120)],'car')]
def place(im,key,x,y,width,light=1):
 spr=asset(key);spr.thumbnail((width,360),Image.Resampling.LANCZOS)
 if light!=1:
  alpha=spr.getchannel('A');spr=Image.blend(spr,Image.new('RGBA',spr.size,(20,29,32,255)),1-light);spr.putalpha(alpha)
 px,py=point(x,y);px-=spr.width//2;py-=spr.height-10
 shadow=Image.new('RGBA',im.size);s=ImageDraw.Draw(shadow);s.ellipse((px+spr.width*.08,py+spr.height*.75,px+spr.width*.93,py+spr.height+8),fill=(5,9,10,95))
 im.alpha_composite(shadow.filter(ImageFilter.GaussianBlur(11)));im.alpha_composite(spr,(px,py))
def panel(idx,phase):
 key,base,wall,light,items,dep=SCENES[idx-1]; base,wall,light=map(rgb,(base,wall,light));rng=random.Random(idx*831+int(phase=='depart'))
 im=Image.new('RGBA',(W,H));d=ImageDraw.Draw(im)
 for y in range(H):
  col=shade(base,.42+.21*(1-y/H));d.line((0,y,W,y),fill=col)
 # raised floor slab and back walls
 poly(d,[(0,0,0),(7,0,0),(7,7,0),(0,7,0)],shade(base,1.15))
 poly(d,[(7,0,0),(7,7,0),(7,7,-13),(7,0,-13)],shade(base,.62))
 poly(d,[(0,7,0),(7,7,0),(7,7,-13),(0,7,-13)],shade(base,.75))
 outdoors=key in ('city','flood','camp')
 if not outdoors:
  for side in [0,1]:
   pts=[(0,0,0),(7,0,0),(7,0,170),(0,0,170)] if side==0 else [(0,0,0),(0,7,0),(0,7,170),(0,0,170)]
   poly(d,pts,shade(wall,.84 if side==0 else 1))
   for a in range(1,7):
    pa=(a,0,0) if side==0 else (0,a,0);pb=(a,0,170) if side==0 else (0,a,170)
    d.line([point(*pa),point(*pb)],fill=shade(wall,.78),width=1)
  # a glass window and soft light geometry
  poly(d,[(2.5,0,70),(5.6,0,70),(5.6,0,148),(2.5,0,148)],(31,47,52))
  poly(d,[(2.65,0,77),(5.45,0,77),(5.45,0,140),(2.65,0,140)],shade(light,.57))
  for k in [3.55,4.55]:d.line([point(k,0,77),point(k,0,140)],fill=shade(wall,.6),width=5)
 else:
  poly(d,[(0,0,0),(7,0,0),(7,0,50),(0,0,50)],shade(wall,.85))
  if key=='flood':
   for k in range(8):
    x=rng.uniform(.3,5.5);y=rng.uniform(.3,6.5)
    px,py=point(x,y);d.ellipse((px-36,py-11,px+36,py+11),fill=shade(base,1.38))
 for k in range(1,7):
  d.line([point(k,0),point(k,7)],fill=shade(base,.91),width=1)
  d.line([point(0,k),point(7,k)],fill=shade(base,.91),width=1)
 for k in range(180):
  x=rng.uniform(.07,6.93);y=rng.uniform(.07,6.93);px,py=point(x,y);r=rng.randint(1,3)
  d.ellipse((px-r,py-r,px+r,py+r),fill=shade(base,rng.uniform(.85,1.27)))
 # scene-specific arrival vs departure: additional exit/preparation object, lighting.
 props=list(items)
 if phase=='depart':props.append((dep,5.9,5.7,155 if dep!='car' else 220))
 for key_,x,y,w in sorted(props,key=lambda a:a[1]+a[2]):place(im,key_,x,y,w, .93 if phase=='arrival' else .98)
 # controlled amber/cool lighting, no textual route labels baked in.
 glow=Image.new('RGB',(W,H));g=ImageDraw.Draw(glow);px,py=point(2 if phase=='arrival' else 5.4,2 if phase=='arrival' else 3.4,45)
 g.ellipse((px-170,py-120,px+170,py+120),fill=shade(light,.57))
 im=ImageChops.screen(im.convert('RGB'),glow.filter(ImageFilter.GaussianBlur(108)))
 # vignette: high contrast central diorama and quiet frame edges.
 mask=Image.new('L',(W,H),0);d=ImageDraw.Draw(mask);d.ellipse((-200,-120,W+200,H+160),fill=255);mask=mask.filter(ImageFilter.GaussianBlur(125))
 im=Image.composite(im,Image.new('RGB',(W,H),shade(base,.28)),mask)
 return im
for idx in range(1,8):
 for phase in ('arrival','depart'):panel(idx,phase).save(OUT/f'e{idx}_{phase}.webp',quality=91,method=4)
# contact sheet (actual pixels)
sheet=Image.new('RGB',(1000,7*150),'#20272a');d=ImageDraw.Draw(sheet)
for idx in range(1,8):
 for j,phase in enumerate(('arrival','depart')):
  im=Image.open(OUT/f'e{idx}_{phase}.webp');im.thumbnail((290,145));sheet.paste(im,(j*500+105,(idx-1)*150));d.text((j*500+8,(idx-1)*150+12),f'E{idx} {phase}',fill='#eeeeee')
sheet.save(OUT/'preview.jpg',quality=90)
