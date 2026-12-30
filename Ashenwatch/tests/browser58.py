from pathlib import Path
from playwright.sync_api import sync_playwright
import json
p=Path(__file__).resolve().parent.parent;out=p/'tests/results/yar058';res={};errors=[]
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage']);c=b.new_context(viewport={'width':1280,'height':720},accept_downloads=True);q=c.new_page();q.on('pageerror',lambda e:errors.append(str(e)))
 try:
  q.goto((p/'index.html').as_uri(),wait_until='domcontentloaded',timeout=10000);q.wait_for_selector('[data-dlg=race0]',timeout=10000);res['file_navigation']='PASS';res['image_count']=q.evaluate('Object.keys(imgs).length');res['missing']=q.evaluate('artLoadFailures');assert not res['missing'];q.click('[data-dlg=race0]');q.click('[data-speed="0"]');q.click('[data-train=worker]');q.evaluate('for(let i=0;i<150;i++)tick(.1)');assert q.evaluate('workers(0).length')==4
  q.click('#menu');q.click('[data-dlg=save]');raw=q.evaluate('localStorage.getItem("ashen-watch-yar058-normal")');assert json.loads(raw)['version']==58;q.reload(wait_until='domcontentloaded');q.wait_for_selector('[data-dlg=load]:enabled',timeout=10000);q.click('[data-dlg=load]');assert q.evaluate('workers(0).length')==4;res['file_reload']='PASS';q.screenshot(path=str(out/'file-reload.png'))
 except Exception as e:res['blocked_or_error']=str(e)[:1000]
 res['pageerrors']=errors;b.close()
(out/'browser.json').write_text(json.dumps(res,indent=2));print(json.dumps(res,indent=2))
