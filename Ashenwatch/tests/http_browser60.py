from pathlib import Path
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from functools import partial
from playwright.sync_api import sync_playwright
import threading,json
p=Path(__file__).resolve().parent.parent
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
srv=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=str(p)));threading.Thread(target=srv.serve_forever,daemon=True).start()
res={}; errors=[]; failed=[]
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage']); c=b.new_context(viewport={'width':1280,'height':720},accept_downloads=True); q=c.new_page();q.on('pageerror',lambda e:errors.append(str(e)));q.on('requestfailed',lambda r:failed.append([r.url,r.failure]));url=f'http://127.0.0.1:{srv.server_port}/index.html'
  try:
   q.goto(url,wait_until='domcontentloaded',timeout=5000);q.wait_for_selector('[data-dlg=race0]',timeout=5000); assert q.evaluate('artLoadFailures.length')==0; res['imageLoad']='PASS';q.click('[data-dlg=race0]');q.click('[data-speed="0"]');q.click('[data-train=worker]');q.evaluate('for(let i=0;i<150;i++)tick(.1)');assert q.evaluate('workers(0).length')==4;q.click('#menu');q.click('[data-dlg=save]');raw=q.evaluate('localStorage.getItem("ashen-watch-yar060-normal")');assert json.loads(raw)['version']==60;q.reload(wait_until='domcontentloaded');q.wait_for_selector('[data-dlg=load]:enabled',timeout=5000);q.click('[data-dlg=load]');assert q.evaluate('workers(0).length')==4;res['nativeReload']='PASS';q.screenshot(path=str(p/'tests/results/yar060/http-browser.png'))
  except Exception as e:res['blocked_or_error']=str(e)[:1000]
  res['pageerrors']=errors;res['requestfailed']=failed;b.close()
finally:srv.shutdown();srv.server_close()
(p/'tests/results/yar060/http-browser.json').write_text(json.dumps(res,indent=2));print(json.dumps(res,indent=2))
