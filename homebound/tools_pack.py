"""Usage: python tools_pack.py path/to/samples/Courier. Requires Pillow."""
from PIL import Image
from pathlib import Path
import sys,json
root=Path(__file__).parent; source=Path(sys.argv[1]); out=root/'assets/courier';out.mkdir(parents=True,exist_ok=True)
d=json.loads((source/'asset.json').read_text()); frames=[f for a in d['animations'].values() for direction in a['directions'] for f in direction]
for kind in ['full','upper','lower','bare']:
    page=-1; sheet=None;x=y=row=0; oldpage=-1; oldim=None
    def flush():
        if sheet is not None: sheet.crop((0,0,1024,max(1,y+row))).save(out/f'{kind}_{page:02}.webp',quality=89,method=0)
    for f in frames:
        if kind in ['upper','lower'] and not f.get('split'):continue
        if kind=='bare' and not f.get('bare'):continue
        name=d['pages'][f['page']].get(kind)
        if not name:continue
        if name!=oldpage:oldim=Image.open(source/name).convert('RGBA');oldpage=name
        a,b,w,h=f['rect']; tile=oldim.crop((a,b,a+w,b+h)); box=tile.getchannel('A').getbbox()
        if not box:continue
        l,t,r,bt=box; tile=tile.crop(box).resize((max(1,round((r-l)*.75)),max(1,round((bt-t)*.75))),Image.Resampling.LANCZOS);tw,th=tile.size
        if sheet is None or (x+tw+2>1024 and y+row+th+2>1024) or y+th+2>1024:
            flush();page+=1;sheet=Image.new('RGBA',(1024,1024));x=y=row=0
        if x+tw+2>1024:y+=row;x=row=0
        sheet.paste(tile,(x,y));f.setdefault('art',{})[kind]=[f'{kind}_{page:02}.webp',x,y,tw,th,l,t,r-l,bt-t];x+=tw+2;row=max(row,th+2)
    flush()
for f in frames:
    for k in ['page','rect','bounds','sourceFrame']:f.pop(k,None)
d.pop('pages'); (out/'asset.json').write_text(json.dumps(d,ensure_ascii=False,separators=(',',':')),encoding='utf-8')
print('packed',len(frames),'frames',len(list(out.glob('*.webp'))),'pages')
