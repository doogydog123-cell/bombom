"""Original procedural quarter-view props. No Blender or external images needed.
Run from any directory: python tools/generate_props48.py (Pillow).
Projection matches hb-quarter-v1; anchor and footprint in catalog.json.
"""
import math,json,random
from pathlib import Path
from PIL import Image,ImageDraw,ImageFilter
root=Path(__file__).resolve().parents[1]/'runtime'/'props48';root.mkdir(parents=True,exist_ok=True)
S=2; size=320; anchor=(160,222); scale=1.45; catalog={}
def shade(c,k):return tuple(max(0,min(255,round(v*k))) for v in c)
def render(id,w,d,h,fn):
 im=Image.new('RGBA',(size*S,size*S)); draw=ImageDraw.Draw(im)
 def p(x,y,z):return ((anchor[0]+(x-y)*math.sqrt(.5)*scale)*S,(anchor[1]+((x+y)*math.sqrt(.5)*math.sin(math.radians(35))-z*math.cos(math.radians(35)))*scale)*S)
 def poly(v,c,edge=None):draw.polygon([p(*q) for q in v],fill=c,outline=edge)
 def line(v,c,th=1):draw.line([p(*q) for q in v],fill=c,width=max(1,round(th*S)))
 def box(x,y,z,a,b,c,col):
  X=x+a;Y=y+b;Z=z+c
  poly([(x,Y,z),(X,Y,z),(X,Y,Z),(x,Y,Z)],shade(col,.71),shade(col,.55));poly([(X,y,z),(X,Y,z),(X,Y,Z),(X,y,Z)],shade(col,.86),shade(col,.58));poly([(x,y,Z),(X,y,Z),(X,Y,Z),(x,Y,Z)],shade(col,1.15),shade(col,.80))
  line([(x,Y,Z),(X,Y,Z),(X,y,Z)],shade(col,1.30),.55)
 shadow=Image.new('RGBA',im.size); sd=ImageDraw.Draw(shadow);sd.polygon([p(x,y,0) for x,y in [(-w/2,-d/2),(w/2+5,-d/2+5),(w/2+5,d/2+5),(-w/2,d/2)]],fill=(9,15,17,105));shadow=shadow.filter(ImageFilter.GaussianBlur(4*S));
 fn(box,line,poly,w,d,h)
 shadow.alpha_composite(im);shadow=shadow.resize((size,size),Image.Resampling.LANCZOS);shadow.save(root/(id+'.png'),optimize=True)
 catalog[id]={'file':id+'.png','w':w,'d':d,'h':h,'anchor':anchor,'scale':scale,'source':'procedural vector 2.5D, not Cycles'}
wood=(116,90,65); steel=(108,125,125); dark=(47,59,61); ivory=(178,184,174)
def checkout(b,l,p,w,d,h):
 b(-w/2,-d/2,0,w,d,h-4,(100,83,66));b(-w/2,-d/2,h-4,w,d,4,(177,171,145));b(-28,-7,h,23,16,5,dark);b(-27,-5,h+5,21,5,11,steel);b(-25,-5,h+16,17,3,2,(101,148,137));b(8,-10,h,24,20,1,(66,69,66));b(12,-7,h+1,9,7,2,(184,182,152));
 for x in range(-26,-8,4):l([(x,5,h+5),(x,9,h+5)],(176,180,162),.8)
def fridge(b,l,p,w,d,h):
 b(-w/2,-d/2,0,w,d,h,ivory);b(-w/2+2,d/2-.8,6,w-4,1,h-10,(84,119,119));b(-w/2+5,d/2+.3,11,w-10,1,h-19,(54,75,78));
 for z in [21,37,53]:
  l([(-w/2+5,d/2+2,z),(w/2-5,d/2+2,z)],steel,1)
  for i in range(5):b(-w/2+7+i*(w-15)/5,d/2+2,z+2,4,1,7,[(134,114,71),(98,139,123),(151,88,67)][(i+z)%3])
 b(w/2-8,d/2+2,15,2,2,40,ivory);b(-w/2,-d/2,h,w,d,3,steel)
def desk(b,l,p,w,d,h):
 for x in [-w/2+3,w/2-8]:
  for y in [-d/2+3,d/2-7]:b(x,y,0,5,5,h-4,wood)
 b(-w/2,-d/2,h-4,w,d,4,wood);b(-w/2+5,-d/2+5,3,24,d-10,h-9,(107,85,65));
 for z in [10,20,30]:l([(-w/2+9,d/2-4,z),(-w/2+25,d/2-4,z)],(65,58,49),1)
 b(-9,-11,h,19,16,1,ivory);l([(-6,-6,h+1),(7,-6,h+1)],dark,.7);l([(-6,-1,h+1),(4,-1,h+1)],dark,.7);b(22,-9,h,12,9,4,dark);b(24,-7,h+4,8,5,1,steel)
def workbench(b,l,p,w,d,h):
 for x in [-w/2+3,w/2-8]:
  for y in [-d/2+3,d/2-7]:b(x,y,0,5,5,h,steel)
 b(-w/2,-d/2,h-4,w,d,5,(128,101,70));b(-w/2+4,-d/2+3,6,w-8,d-6,3,dark);b(-w/2+8,-d/2+4,10,25,20,15,(129,83,49));b(15,-12,h+1,17,14,7,steel);b(20,-9,h+8,6,7,4,dark);l([(-22,8,h+2),(-8,-5,h+2)],(190,191,171),2);l([(0,10,h+2),(13,4,h+2)],(158,99,58),2);b(-30,-12,h+1,9,9,8,(76,102,97))
def shelf(b,l,p,w,d,h):
 for x in [-w/2,w/2-4]:b(x,-d/2,0,4,d,h,steel)
 b(-w/2,-d/2,0,w,3,h,dark)
 for z in [4,22,40,58]:
  b(-w/2,-d/2,z,w,d,3,steel)
  for i in range(5):
   x=-w/2+7+i*(w-14)/5
   b(x,-d/2+5,z+3,7,9,8+(i+z)%6,[(146,111,69),(100,136,115),(154,154,127),(112,82,68)][(i+z)%4])
def cabinet(b,l,p,w,d,h):
 b(-w/2,-d/2,0,w,d,h,steel)
 for z in [10,27,44]:
  b(-w/2+2,d/2-.2,z-4,w-4,1,14,(120,132,129));b(-6,d/2+1,z+1,12,2,2,dark);b(-4,d/2+2,z-2,8,1,2,ivory)
def counter(b,l,p,w,d,h):
 b(-w/2,-d/2,0,w,d,h-4,steel);b(-w/2,-d/2,h-4,w,d,4,ivory);b(-w/2+6,-d/2+4,h,24,21,1,dark);b(-w/2+8,-d/2+6,h+1,20,17,1,(82,111,111));b(-w/2+17,-d/2+3,h,3,3,11,steel);l([(-w/2+17,-d/2+5,h+11),(-w/2+17,-d/2+13,h+11)],ivory,2);b(15,-8,h,18,13,2,(111,85,58));b(20,-4,h+2,8,2,1,steel)
def breaker(b,l,p,w,d,h):
 b(-w/2,-d/2,0,w,d,h,steel);b(-w/2+3,d/2-.5,h-31,w-6,1,27,dark)
 for i in range(4):b(-w/2+7+i*(w-14)/4,d/2+1,h-24,6,2,10,(163,169,152));b(-w/2+8+i*(w-14)/4,d/2+3,h-18,4,1,3,(169,122,63))
 b(-5,d/2+1,12,10,1,5,(180,145,72))
def stairs(b,l,p,w,d,h):
 for i in range(6):b(-w/2+i*w/6,-d/2,0,w/6,d,4+i*4,steel)
 l([(-w/2,-d/2,23),(w/2,-d/2,47)],dark,3)
 for i in [0,3,5]:l([(-w/2+i*w/6,-d/2,4+i*4),(-w/2+i*w/6,-d/2,25+i*4)],dark,2)
def luggage(b,l,p,w,d,h):
 b(-w/2,-d/2,2,w,d,h-2,(111,76,55));l([(-w/2+8,-d/2,h+.4),(-w/2+8,d/2,h+.4)],(161,138,98),2);l([(w/2-8,-d/2,h+.4),(w/2-8,d/2,h+.4)],(161,138,98),2);b(-8,-3,h,16,5,2,dark);b(-5,-1,h+2,10,2,3,steel)
def medical(b,l,p,w,d,h):
 cabinet(b,l,p,w,d,h);b(-w/2+4,-d/2+4,h,24,18,7,ivory);b(-w/2+12,-d/2+10,h+7,8,6,1,(147,69,58));b(-w/2+15,-d/2+7,h+7,3,12,1,(147,69,58))
def reception(b,l,p,w,d,h):
 b(-w/2,-d/2,0,w,d,h-5,wood);b(-w/2,-d/2,h-5,w,d,5,(160,147,119));b(-w/2+7,d/2-.5,5,w-14,1,h-15,(129,105,79));b(-12,-9,h,24,16,4,dark);b(-10,-8,h+4,20,4,14,steel);b(-8,-8,h+18,16,2,1,(121,153,143));b(25,-5,h,15,10,3,ivory)
for id,w,d,h,fn in [('checkout',120,38,40,checkout),('fridge',120,38,80,fridge),('desk',100,42,35,desk),('workbench',120,45,39,workbench),('shelf',120,38,72,shelf),('cabinet',48,30,55,cabinet),('counter',145,45,40,counter),('breaker',110,45,64,breaker),('stairs',196,38,48,stairs),('luggage',48,30,23,luggage),('medical',48,30,55,medical),('reception',155,60,41,reception)]:render(id,w,d,h,fn)
(root/'catalog.json').write_text(json.dumps(catalog,indent=2),encoding='utf8')
(root/'catalog.js').write_text('HBQ.props48='+json.dumps(catalog,separators=(',',':'))+';\n',encoding='utf8')
