from pathlib import Path
import json,hashlib,subprocess,sys,time,urllib.request,threading
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from functools import partial
from playwright.sync_api import sync_playwright
p=Path(__file__).resolve().parent
manifest=json.loads((p/'asset-manifest.json').read_text()); assert all(hashlib.sha256((p/k).read_bytes()).hexdigest()==v for k,v in manifest['sha256'].items())
result={'manifest':'PASS','png':len(manifest['images']),'wav':len(manifest['audio'])}; errors=[];bad=[]
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*args): pass
server=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=str(p)));threading.Thread(target=server.serve_forever,daemon=True).start()
url=f'http://127.0.0.1:{server.server_port}/index.html'
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
  q=b.new_page(viewport={'width':1280,'height':720},accept_downloads=True);q.on('pageerror',lambda e:errors.append(str(e)));q.on('response',lambda r:bad.append(f'{r.status} {r.url}') if r.status>=400 and not r.url.endswith('favicon.ico') else None)
  try:
   q.goto(url,wait_until='domcontentloaded',timeout=15000)
  except Exception as exc:
   result['http_direct_error']=str(exc)[:500]
   # No artificial storage mock; route all runtime files to verify actual loading and HTTP origin semantics if supported.
   origin='http://127.0.0.1:8765';url=origin+'/index.html'
   def route(r):
    from urllib.parse import urlparse,unquote
    from mimetypes import guess_type
    f=(p/unquote(urlparse(r.request.url).path).lstrip('/')).resolve()
    if p not in f.parents or not f.is_file():r.fulfill(status=404,body='');return
    r.fulfill(status=200,content_type=guess_type(str(f))[0] or 'application/octet-stream',body=f.read_bytes())
   q.route(origin+'/**',route);q.goto(url,wait_until='domcontentloaded',timeout=12000)
   result['http_mode']='intercepted HTTP assets'
  else:result['http_mode']='real localhost HTTP server'
  q.wait_for_selector('[data-dlg=race0]',timeout=15000)
  q.wait_for_function('AUDIO_PCM.size===37',timeout=15000)
  result['audio_loaded']=q.evaluate('AUDIO_PCM.size');result['images_loaded']=q.evaluate('Object.keys(imgs).length');assert result['images_loaded']>100
  q.click('[data-dlg=race0]');q.click('[data-speed="0"]');q.click('[data-train=worker]');q.evaluate('for(let i=0;i<150;i++)tick(.1)');assert q.evaluate('workers(0).length')==4
  result['worker_production']='PASS'
  q.evaluate('initAudio()');q.wait_for_function('audio?.state==="running"',timeout=4000)
  result['audio_buffer']=q.evaluate('(()=>{let b=sampleBuffer(AUDIO_MAP.hit[0]);return {length:b.length,sampleRate:b.sampleRate}})()'); assert result['audio_buffer']['sampleRate']==22050
  q.click('#menu');q.click('[data-dlg=save]');raw=q.evaluate('localStorage.getItem("ashen-watch-yar057-normal")');assert raw and json.loads(raw)['version']==57
  q.reload(wait_until='domcontentloaded');q.wait_for_selector('[data-dlg=load]:enabled',timeout=15000);q.click('[data-dlg=load]');assert q.evaluate('workers(0).length')==4;result['native_reload']='PASS'
  q.goto(url+'?qa=1',wait_until='domcontentloaded');q.wait_for_selector('[data-dlg=race0]',timeout=15000);assert q.locator('[data-dlg=load]').is_disabled();assert q.evaluate('localStorage.getItem("ashen-watch-yar057-normal")')==raw;result['scope_separation']='PASS';b.close()
except Exception as exc:result['browser_failure']=str(exc)[:1000]
finally:server.shutdown()
result['pageerrors']=errors;result['bad_responses']=bad
(p/'QA-runtime.json').write_text(json.dumps(result,indent=2,ensure_ascii=False));print(json.dumps(result,indent=2,ensure_ascii=False))
