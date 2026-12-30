from pathlib import Path
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from functools import partial
from playwright.sync_api import sync_playwright
import threading,json
p=Path(__file__).resolve().parent.parent; out=p/'tests/results/yar061'
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
srv=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=str(p)));threading.Thread(target=srv.serve_forever,daemon=True).start()
res={};errors=[]
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage']);c=b.new_context(viewport={'width':1280,'height':720},accept_downloads=True);q=c.new_page();q.on('pageerror',lambda e:errors.append(str(e)));url=f'http://127.0.0.1:{srv.server_port}/index.html?qa=1'
  try:
   q.goto(url,wait_until='domcontentloaded',timeout=6000);q.wait_for_selector('[data-dlg=race0]',timeout=6000);res['http']='PASS';assert q.evaluate('artLoadFailures.length')==0
   assert q.locator('[data-dlg=race1]').inner_text()=='오크로 시작'; assert q.locator('[data-dlg=race2]').inner_text()=='엘프로 시작'
   for name in ['human-stage4-timeout','orc-stage6-softlock']:
    q.locator('#saveFile').set_input_files(str(out/(name+'.json')));q.wait_for_function("document.querySelector('#dialog h1')?.textContent==='DEFEAT'");assert q.evaluate('S.ended&&S.lossReason==="noRecovery"');q.screenshot(path=str(out/(name+'-fixed.png')));q.click('[data-dlg=restart]');assert q.evaluate('workers(0).length===3&&!S.ended');q.click('#menu');q.click('[data-dlg=title]');res[name]='PASS'
   # import old v59, preserve source slot and reload new save
   q.evaluate('(v)=>localStorage.setItem("ashen-watch-yar059-qa",v)',(out/'fixture59-qa.json').read_text());q.reload();q.wait_for_selector('[data-dlg=legacy]');q.click('[data-dlg=legacy]');assert q.evaluate('S.version===61&&workers(0).length===4');q.reload();q.wait_for_selector('[data-dlg=load]');q.click('[data-dlg=load]');assert q.evaluate('S.version===61&&workers(0).length===4');res['v59_migration_reload']='PASS'
   # parse failure via UI
   q.click('#menu');q.locator('#saveFile').set_input_files({'name':'broken.json','mimeType':'application/json','buffer':b'{'});q.wait_for_function("document.querySelector('#saveError')?.textContent.includes('올바른 JSON')");res['localized_parse']='PASS'
   # controlled end-state and tile checks, explicit not actual campaign
   q.evaluate('newGame(0,10); speed=0');res['tile_layout']=[]
   for w,h in [(1024,768),(1280,720),(1440,900)]:
    q.set_viewport_size({'width':w,'height':h});q.wait_for_timeout(100);info=q.evaluate("""()=>({viewport:[innerWidth,innerHeight],scroll:[document.documentElement.scrollWidth,document.documentElement.scrollHeight],clipped:[...document.querySelectorAll('.tileName')].filter(e=>e.scrollHeight>e.clientHeight+1||e.scrollWidth>e.clientWidth+1).map(e=>e.textContent)})""");res['tile_layout'].append(info);q.screenshot(path=str(out/f'tiles-{w}.png'))
   q.evaluate("S.ended=true;S.outcome='win';endDialog()")
   with q.expect_download(timeout=5000) as d:q.click('[data-dlg=export]')
   d.value.save_as(str(out/'ending-backup.json'));assert json.loads((out/'ending-backup.json').read_text())['S']['outcome']=='win';res['ending_export']='PASS'
  except Exception as e:res['blocked_or_error']=str(e)[:1200]
  res['pageerrors']=errors;b.close()
finally:srv.shutdown();srv.server_close()
(out/'browser.json').write_text(json.dumps(res,ensure_ascii=False,indent=2));print(json.dumps(res,ensure_ascii=False,indent=2))
