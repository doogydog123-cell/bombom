from pathlib import Path
import base64,json,re
root=Path(__file__).resolve().parents[1]
h=(root/'index_source.html').read_text()
assets={str(f.relative_to(root)).replace('\\','/'):'data:image/webp;base64,'+base64.b64encode(f.read_bytes()).decode() for f in (root/'assets').rglob('*.webp')}
h=h.replace('<link rel="stylesheet" href="integration/training.css">','<style>'+(root/'integration/training.css').read_text()+'</style>')
h=re.sub(r'src="(assets/[^"]+\.webp)"',lambda m:'src="'+assets[m.group(1)]+'"',h)
h=h.replace('<link rel="stylesheet" href="integration/map.css">','<style>'+(root/'integration/map.css').read_text()+'</style>')
h=h.replace('<script src="integration/r2-rewards.js"></script>','<script>globalThis.R2_IMAGE_DATA='+json.dumps(assets,separators=(',',':'))+';</script><script src="integration/r2-rewards.js"></script>')
def inline(m):
 p=m.group(1); s=(root/p).read_text();
 if p.endswith('training-ui.js'):s=s.replace("n.src='assets/'+path+'.webp'","n.src=R2_IMAGE_DATA['assets/'+path+'.webp']||'assets/'+path+'.webp'")
 if p.endswith('reward-lab.js'):s=s.replace("const icon=id=>'assets/boosters/'+id+'.webp'","const icon=id=>R2_IMAGE_DATA['assets/boosters/'+id+'.webp']||'assets/boosters/'+id+'.webp'")
 return '<script>'+s.replace('</script','<\\/script')+'</script>'
h=re.sub(r'<script src="(integration/[^\"]+\.js)"></script>',inline,h)
(root/'lab.html').write_text(h)
