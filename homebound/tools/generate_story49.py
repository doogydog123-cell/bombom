"""Offline original stylized story art; Pillow only. Not Blender or hand-painted final art."""
from PIL import Image, ImageDraw, ImageFilter, ImageEnhance
from pathlib import Path
import random, math
ROOT=Path(__file__).resolve().parents[1]; OUT=ROOT/'assets/story49'; OUT.mkdir(exist_ok=True)
# name, skin, hair, jacket, hair silhouette, accessory
people=[('courier_unarmed','#c5a082','#282b2d','#35656a','short','strap'),('elder','#c8a98a','#a5a6a1','#756457','bald','beard'),('guest','#b58c76','#20292e','#405a75','swept','scarf'),('kid','#d8b49a','#4c3730','#c29a43','fringe','hood'),('injured','#bca18f','#413b34','#8a6259','short','bandage'),('clerk','#c7a58c','#302e2b','#416853','swept','badge'),('clinic','#cdb29a','#6d5447','#91a7a9','bob','cross'),('resident','#b58d77','#302b26','#895f56','bob','scarf'),('technician','#b89476','#34312a','#53606b','short','cap')]
exprs=['neutral','tense','surprise','sad','relief']
def shade(c,k):
 c=c.lstrip('#'); return tuple(max(0,min(255,int(int(c[i:i+2],16)*k))) for i in (0,2,4))
def texture(im,seed,amp=5):
 rng=random.Random(seed); noise=Image.effect_noise(im.size,amp).convert('RGB'); return Image.blend(im.convert('RGB'),noise,.045)
def portrait(person,expr):
 name,skin,hair,jacket,style,acc=person; w,h=256,288; im=Image.new('RGB',(w,h),'#25343a');d=ImageDraw.Draw(im)
 for y in range(h):
  k=1-y/h*.48;d.line((0,y,w,y),fill=shade('#44595c',k))
 d.ellipse((34,8,222,240),fill='#3d4c4a');d.polygon([(0,288),(9,228),(70,192),(93,181),(159,181),(193,195),(248,225),(256,288)],fill=shade(jacket,.62));d.polygon([(12,288),(19,232),(76,207),(97,191),(127,228),(161,191),(235,230),(246,288)],fill=jacket);d.polygon([(96,154),(158,154),(161,201),(128,221),(94,201)],fill=shade(skin,.78));d.polygon([(15,262),(82,225),(101,288),(15,288)],fill=shade(jacket,1.15));d.polygon([(165,225),(238,264),(238,288),(154,288)],fill=shade(jacket,.76));d.line((127,226,127,288),fill='#19262a',width=4)
 if style in ('bob','swept'):d.ellipse((66,34,190,194),fill=hair)
 d.ellipse((65,85,87,137),fill=shade(skin,.75));d.ellipse((169,85,190,137),fill=shade(skin,.75));d.polygon([(79,63),(106,44),(156,45),(178,67),(180,115),(167,159),(145,181),(112,180),(90,161),(77,118)],fill=skin);d.polygon([(154,52),(178,67),(180,115),(167,159),(145,181),(142,160),(156,128)],fill=shade(skin,.83));d.polygon([(81,83),(99,66),(105,108),(91,143),(82,128)],fill=shade(skin,1.11));d.polygon([(127,93),(117,129),(131,133),(139,127)],fill=shade(skin,.78));d.line((119,133,134,133),fill=shade(skin,.65),width=2)
 if style=='bald':d.arc((70,31,185,143),175,345,fill=hair,width=9);d.polygon([(77,68),(88,62),(89,96),(78,110)],fill=hair);d.polygon([(175,62),(184,76),(177,111),(169,93)],fill=hair)
 else:
  d.polygon([(73,98),(71,65),(85,39),(114,28),(158,31),(185,48),(185,91),(171,107),(168,69),(150,57),(111,64),(95,86),(86,80),(82,105)],fill=hair)
  if style=='fringe':d.polygon([(82,57),(113,42),(164,51),(173,73),(145,66),(130,83),(116,66),(102,81),(85,75)],fill=hair)
  if style=='bob':d.polygon([(74,75),(88,67),(82,157),(92,183),(68,167),(64,121)],fill=hair);d.polygon([(170,64),(185,77),(195,141),(181,182),(165,170)],fill=hair)
  d.line((88,50,113,38,152,39,176,51),fill=shade(hair,1.4),width=4)
 # expressive eyebrows, eyes, mouths
 for x,s in [(101,-1),(154,1)]:
  by=91 if expr=='surprise' else 99
  if expr=='tense':d.line((x-12,by+(5 if s>0 else -3),x+12,by+(-3 if s>0 else 5)),fill=hair,width=4)
  elif expr=='sad':d.line((x-12,by+(5 if s<0 else -5),x+12,by+(-5 if s<0 else 5)),fill=hair,width=4)
  else:d.arc((x-13,by-5,x+13,by+6),190,350,fill=hair,width=3)
  if expr=='relief':d.arc((x-12,103,x+12,118),190,350,fill='#382f2b',width=3)
  else:
   eh=14 if expr=='surprise' else 8;d.ellipse((x-10,108-eh/2,x+10,108+eh/2),fill='#e9d9cb');d.ellipse((x-4,104,x+4,112),fill='#403f36');d.ellipse((x-1,105,x+1,107),fill='#f8efe1');d.arc((x-11,108-eh/2,x+11,108+eh/2),180,360,fill='#40352f',width=2)
 mouth=shade(skin,.55)
 if expr=='surprise':d.ellipse((119,143,138,160),fill=mouth);d.ellipse((123,145,134,151),fill='#e4cfb9')
 elif expr=='relief':d.arc((111,137,145,158),5,175,fill=mouth,width=3)
 elif expr=='sad':d.arc((113,147,142,164),185,355,fill=mouth,width=3)
 else:d.line((113,149,127,147,142,149),fill=mouth,width=3)
 if acc=='beard':d.arc((91,123,165,181),10,170,fill='#a9a39a',width=10);d.line((111,142,126,140,143,142),fill='#9e9a8d',width=5);d.line((97,84,117,80),fill=shade(skin,.75),width=2);d.line((139,80,158,84),fill=shade(skin,.75),width=2)
 if acc=='cap':d.ellipse((65,26,187,78),fill='#bc9643');d.polygon([(66,61),(181,60),(200,77),(75,80)],fill='#d1ad56')
 if acc=='bandage':d.polygon([(78,68),(103,59),(110,75),(84,85)],fill='#e2d9c2');d.line((85,72,103,66),fill='#a88c7d',width=2)
 if acc=='strap':d.polygon([(32,226),(46,217),(85,288),(68,288)],fill='#b27c4b');d.polygon([(210,217),(225,227),(190,288),(173,288)],fill='#b27c4b')
 if acc in ('scarf','hood'):d.polygon([(85,192),(129,208),(171,192),(158,224),(102,224)],fill=shade(jacket,1.35))
 if acc in ('badge','cross'):d.rectangle((175,240,195,257),fill='#d8d8c6');d.line((185,242,185,255),fill='#a14e47',width=3);d.line((179,249,191,249),fill='#a14e47',width=3)
 d.line((3,3,253,3,253,285,3,285,3,3),fill='#8e9986',width=2)
 return texture(im,0)
for p in people:
 for e in exprs:portrait(p,e).save(OUT/f'{p[0]}_{e}.webp',quality=91)
# Wide graphic-novel location panels. No baked actors: roster shown separately by dialogue UI.
locations=[('hotel','#554d45','#bc9862','bedroom'),('service','#384849','#bd9b66','service'),('lobby','#4e5049','#cd9f66','lobby'),('street','#35494d','#c29b62','street'),('shop','#374c48','#c3a16d','shop'),('flood','#30474d','#b4c2b4','flood'),('camp','#414e4b','#d9aa70','camp')]
W,H=960,480
for idx,(key,base,light,kind) in enumerate(locations,1):
 for phase in ('arrival','depart'):
  rng=random.Random(idx*100+int(phase=='depart')); im=Image.new('RGB',(W,H),base); d=ImageDraw.Draw(im); outside=kind in ('street','flood','camp'); horizon=250 if outside else 275; vx=610 if phase=='arrival' else 365
  for y in range(H):d.line((0,y,W,y),fill=shade(base,.62+.44*(1-y/H)))
  if outside:
   for j in range(15):
    x=j*75-30; ht=rng.randrange(75,202);d.rectangle((x,horizon-ht,x+rng.randrange(45,83),horizon),fill=shade(base,.48+rng.random()*.37));
    for xx in range(x+9,x+55,17):
     for yy in range(horizon-ht+12,horizon-8,23):
      if rng.random()<.26:d.rectangle((xx,yy,xx+6,yy+9),fill=shade(light,.65))
   d.polygon([(0,horizon),(W,horizon),(W,H),(0,H)],fill=shade(base,.82));d.polygon([(vx-65,horizon),(vx+50,horizon),(W,H),(0,H)],fill=shade(base,1.13));
   for x in range(-200,W+200,115):d.line((vx,horizon,x,H),fill=shade(base,.70),width=2)
   for j in range(13):
    y=rng.randint(300,465);x=rng.randint(40,850);ww=rng.randrange(30,105);d.ellipse((x,y,x+ww,y+9),fill=shade(light,.46 if kind!='flood' else .70));d.line((x+7,y+3,x+ww-8,y+3),fill=shade(light,.9),width=2)
  else:
   d.polygon([(0,0),(vx-185,75),(vx-185,horizon),(0,H)],fill=shade(base,.85));d.polygon([(W,0),(vx+180,75),(vx+180,horizon),(W,H)],fill=shade(base,.63));d.rectangle((vx-185,75,vx+180,horizon),fill=shade(base,1.06));d.polygon([(0,H),(vx-185,horizon),(vx+180,horizon),(W,H)],fill=shade(base,.75));
   for x in range(-200,1200,100):d.line((vx,horizon,x,H),fill=shade(base,.54),width=2)
   for y in [310,355,418]:d.line((0,y,W,y),fill=shade(base,.57),width=2)
   d.rectangle((vx-105,105,vx+105,224),fill='#202f36',outline=shade(light,.8),width=5);d.line((vx,106,vx,224),fill=shade(base,1.4),width=5);d.line((vx-103,164,vx+103,164),fill=shade(base,1.4),width=5);d.polygon([(vx-100,220),(vx-43,172),(vx+12,220)],fill='#3e5156');d.polygon([(vx+5,220),(vx+65,155),(vx+102,201),(vx+102,220)],fill='#425256')
  # existing RC3-compatible 2.5D prop silhouettes, re-composited in storyboard perspective
  props={'bedroom':['luggage','desk'],'service':['breaker','cabinet'],'lobby':['reception','desk'],'street':['luggage','cabinet'],'shop':['fridge','checkout','shelf'],'flood':['breaker','luggage'],'camp':['workbench','medical']}[kind]
  for j,p in enumerate(props):
   art=Image.open(ROOT/'runtime/props48'/f'{p}.png').convert('RGBA');art=art.crop(art.getbbox());art.thumbnail((235 if j==0 else 165,230 if j==0 else 160)); x=(95+j*240 if phase=='arrival' else 650-j*185);y=H-art.height-28-j*14;im.paste(art,(x,y),art)
  d=ImageDraw.Draw(im)
  if phase=='depart':
   # route map on foreground surface, symbolic not literal navigation
   d.polygon([(300,389),(602,370),(693,455),(234,470)],fill='#6e7161');d.polygon([(334,395),(566,385),(624,442),(283,456)],fill='#c1b797');d.line((315,435,385,423,443,435,496,405,579,417),fill='#8e5246',width=5);d.ellipse((570,409,585,424),outline='#8e5246',width=3);d.line((319,410,589,438),fill='#928d78',width=2)
  else:
   d.rounded_rectangle((435,365,523,422),radius=6,fill='#514d42',outline='#a59772',width=3);d.rectangle((460,351,500,365),fill='#8d8266');d.line((443,391,515,391),fill='#a69774',width=3)
  glow=Image.new('RGB',(W,H)); g=ImageDraw.Draw(glow);gx=760 if phase=='arrival' else 215;g.ellipse((gx-115,10,gx+115,210),fill=light);glow=glow.filter(ImageFilter.GaussianBlur(85));from PIL import ImageChops
  im=ImageChops.screen(im,ImageEnhance.Brightness(glow).enhance(.55));im=texture(im,idx);d=ImageDraw.Draw(im);d.rectangle((5,5,W-6,H-6),outline='#8c9180',width=2);im.save(OUT/f'e{idx}_{phase}.webp',quality=90)
# Contact sheet for actual output review.
preview=Image.new('RGB',(960,7*130+240),'#1e292e');d=ImageDraw.Draw(preview)
for i,p in enumerate(people):
 im=Image.open(OUT/f'{p[0]}_neutral.webp');im.thumbnail((100,112));preview.paste(im,(i*106,5));d.text((i*106+2,120),p[0][:13],fill='white')
for i,e in enumerate(exprs):
 im=Image.open(OUT/f'courier_unarmed_{e}.webp');im.thumbnail((75,84));preview.paste(im,(i*100,140));d.text((i*100,224),e,fill='white')
for i in range(1,8):
 for j,k in enumerate(('arrival','depart')):
  im=Image.open(OUT/f'e{i}_{k}.webp');im.thumbnail((244,122));preview.paste(im,(j*480+70,240+(i-1)*130));d.text((j*480+5,245+(i-1)*130),f'E{i} {k}',fill='white')
preview.save(OUT/'preview.jpg',quality=90)

# Small original nonblocking dog sprite; not a permanent companion or 3D model.
im=Image.new('RGBA',(184,136),(0,0,0,0));d=ImageDraw.Draw(im);d.ellipse((24,99,168,125),fill=(10,16,18,65));d.ellipse((30,51,132,111),fill='#8d6948',outline='#574936',width=4);d.ellipse((35,48,124,88),fill='#b68a5e');d.polygon([(105,69),(118,87),(113,111),(100,116),(89,108),(96,80)],fill='#725138');d.ellipse((113,98,149,112),fill='#b99168');d.polygon([(31,77),(15,63),(18,49),(25,70),(46,70)],fill='#725138');d.ellipse((113,34,160,82),fill='#bc9369',outline='#634c38',width=3);d.polygon([(118,45),(109,18),(130,29),(137,47)],fill='#5c4837');d.polygon([(145,38),(162,21),(165,51),(153,57)],fill='#624b35');d.ellipse((138,55,176,77),fill='#c4aa84');d.ellipse((164,59,177,70),fill='#342e27');d.ellipse((142,45,149,53),fill='#242b2b');d.ellipse((144,46,147,49),fill='#e1d6bd');d.line((121,79,148,83),fill='#526e70',width=6);im.save(OUT/'dog.webp',lossless=True)
