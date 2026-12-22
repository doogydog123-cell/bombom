from pathlib import Path
from playwright.sync_api import sync_playwright
from harness import open_game
import json, re, shutil, os, base64, zipfile, sys
r=Path(__file__).resolve().parents[1];R={};errors=[]
html=(r/'index.html').read_text(encoding='utf8');scripts=re.findall(r'<script src="([^"]+)">',html)
R['entry under 20 KiB']=len(html.encode())<20480
R['all scripts and styles exist']=all((r/p).is_file() for p in scripts+re.findall(r'<link rel="stylesheet" href="([^"]+)">',html))
R['no embedded image base64 in entry or data']=not any('data:image/' in (r/p).read_text(encoding='utf8') for p in ['index.html']+[p for p in scripts if p.startswith('data/')])
paths=[]
for p in scripts:
 if p.startswith('data/'):paths+=re.findall(r'"(assets/[^"\\]+\.(?:png|webp|jpg|jpeg))"',(r/p).read_text(encoding='utf8'))
R['all runtime image paths resolve']=len(paths)>0 and all((r/p).is_file() for p in paths)
if len(sys.argv)>1:
 with zipfile.ZipFile(sys.argv[1]) as z:
  def check(old,new):
   if isinstance(old,dict):return old.keys()==new.keys() and all(check(v,new[k]) for k,v in old.items())
   if isinstance(old,str) and old.startswith('data:image/'):return (r/new).read_bytes()==base64.b64decode(old.split(',',1)[1])
   return old==new
  R['all extracted item images byte identical']=all(check(json.loads(z.read(f)),json.loads((r/f).read_text())) for f in ['assets/items22_ui.json','assets/inventory_icons.json'])
  R['original combat and movement files unchanged']=all(z.read(f)==(r/f).read_bytes() for f in z.namelist() if f.startswith(('assets/combat/','assets/movement/')) and not f.endswith('/'))
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=shutil.which('chromium'),headless=True,args=['--no-sandbox']);page=b.new_page();page.on('pageerror',lambda e:errors.append(str(e)));open_game(page,r);page.wait_for_function('window.__HB?.snapshot()?.tick>2',timeout=60000)
 R.update(page.evaluate('''()=>{const t={};t['all sprite image decodes']=HB.Art.ready&&HB.Art.images.size===Object.keys(HB.COURIER_IMAGES).length&&[...HB.Art.images.values()].every(i=>i.naturalWidth>0);t['version and save key']=HB.VERSION==='0.0.33-beta1'&&HB.SAVE_KEY==='homebound-system-v4';const w=new HB.ExploreWorld(42,1);HB.enterRest(w,w.district.portals.find(o=>o.id==='rest-start'),true);w.gold=1234;HB.train(w,w.players[0],'health');const d=JSON.parse(JSON.stringify(HB.saveData(w)));d.version='0.0.32-beta1';const n=HB.restoreData(d);t['YAR32 save migration']=n.gold===w.gold&&n.players[0].training.health===1&&HB.safe(n);let starts=0,unlocks=0;const orig=window.AudioContext;window.AudioContext=class{constructor(){this.currentTime=0;this.destination={}}resume(){unlocks++;return Promise.resolve()}createOscillator(){return {frequency:{setValueAtTime(){},exponentialRampToValueAtTime(){}},connect(){},start(){starts++},stop(){}}}createGain(){return {gain:{setValueAtTime(){},exponentialRampToValueAtTime(){}},connect(){}}}};HB.Audio.unlock();HB.Audio.play(['shot','shot','dash','unknown'],true);HB.Audio.play(['shot'],false);window.AudioContext=orig;t['audio module unlock dedupe mute']=unlocks===1&&starts===2;return t}'''))
 R['no runtime errors']=not errors;b.close()
result={'mode':'fixture; file/http navigation blocked by environment' if os.getenv('HB_QA_FIXTURE')=='1' else 'file navigation','tests':R,'runtimeErrors':errors,'imageReferences':len(paths)}
(r/'docs/YAR33_QA.json').write_text(json.dumps(result,indent=2,ensure_ascii=False),encoding='utf8');print(json.dumps(result,indent=2,ensure_ascii=False));assert all(R.values())
