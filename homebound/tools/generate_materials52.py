"""YAR52 original material tiles and floor decals; no Blender or third-party art.
Requires Pillow and numpy. Deterministic, repeatable, no game RNG."""
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
out=Path(__file__).resolve().parents[1]/'runtime'/'materials52'
out.mkdir(parents=True,exist_ok=True)
N=192
y,x=np.mgrid[:N,:N]
styles={'carpet':(100,70,61),'concrete':(115,119,117),'linoleum':(119,133,124),'industrial':(90,102,105),'marble':(167,156,135),'tile':(149,163,153),'parking':(85,98,106),'asphalt':(75,85,88),'workshop':(112,101,82),'wood':(140,110,79),'wet':(82,111,118),'gravel':(124,115,96)}
for idx,(name,rgb) in enumerate(styles.items()):
    r=np.random.default_rng(5200+idx)
    # Periodic low-frequency noise: smooth seams across tiles.
    a=np.zeros((N,N))
    for k in [1,2,3,5,7,11]:
        a+=np.cos(2*np.pi*(x*k+y*(k%3+1))/N+r.uniform(0,6.28))*r.uniform(1,4)
    a+=r.normal(0,4 if name in ('marble','wet') else 9,(N,N))
    if name=='carpet': a+=4*np.sin(x*np.pi)+5*np.cos(y*np.pi)
    if name=='wood': a+=8*np.sin(y*2*np.pi/24+2*np.sin(x*2*np.pi/N))+3*np.cos(y*2*np.pi/3)
    if name=='marble': a+=10*np.exp(-((np.sin(2*np.pi*(x+y)/N+np.sin(y*2*np.pi/N)))/.11)**2)
    if name in ('gravel','asphalt'): a+=r.choice([-12,0,8],(N,N),p=[.2,.5,.3])
    if name=='industrial': a+=4*np.cos(x*2*np.pi/12)*np.cos(y*2*np.pi/12)
    arr=np.clip(np.array(rgb)[None,None,:]+a[:,:,None],0,255).astype('uint8')
    Image.fromarray(arr).save(out/(name+'.webp'),lossless=True,method=4)
# Transparent environmental decals (not loot icons).
for i,name in enumerate(('damp','scuff','dust','tire','paper')):
    r=np.random.default_rng(5260+i); im=Image.new('RGBA',(128,128)); d=ImageDraw.Draw(im)
    if name=='damp':
        pts=[]
        for j in range(32):
            t=j*np.pi/16;f=r.uniform(.78,1.0);pts.append((64+56*np.cos(t)*f,64+32*np.sin(t)*f))
        d.polygon(pts,fill=(20,44,52,110));d.line(pts+[pts[0]],fill=(133,170,175,70),width=2)
        for j in range(4):d.line((27+j*9,53+j*4,72+j*7,53+j*4),fill=(192,219,217,24+j*7),width=2)
    elif name=='scuff':
        for j in range(18):
            xx=int(r.integers(15,80));yy=int(r.integers(39,88));d.line((xx,yy,xx+int(r.integers(10,38)),yy+int(r.integers(-9,9))),fill=(34,31,27,int(r.integers(20,85))),width=int(r.integers(1,4)))
    elif name=='dust':
        for j in range(100):
            xx=int(r.normal(64,20));yy=int(r.normal(64,12));rr=int(r.integers(1,4));d.ellipse((xx-rr,yy-rr,xx+rr,yy+rr),fill=(180,168,140,int(r.integers(14,60))))
    elif name=='tire':
        for xx in (43,76):
            for yy in range(12,115,10): d.line((xx-4,yy,xx+4,yy+5),fill=(18,22,23,80),width=4)
    else:
        for j in range(4):
            xx=int(r.integers(24,86));yy=int(r.integers(28,85));d.polygon([(xx,yy),(xx+18,yy-3),(xx+21,yy+12),(xx+3,yy+15)],fill=(173,166,142,125));d.line((xx+4,yy+4,xx+14,yy+3),fill=(74,76,68,90),width=1)
    im.save(out/(name+'.webp'),lossless=True)
