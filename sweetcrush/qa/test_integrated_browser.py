from pathlib import Path
from playwright.sync_api import sync_playwright
import json
root=Path(__file__).resolve().parents[1]
html=(root/'index.html').read_text()
results=[]
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox'])
 for w,h in [(320,568),(360,640),(390,844),(430,932),(768,1024),(844,390),(1366,768),(1920,1080)]:
  page=browser.new_page(viewport={'width':w,'height':h})
  errs=[];page.on('pageerror',lambda e:errs.append(str(e)))
  page.set_content(html,wait_until='domcontentloaded')
  page.locator('#cover').evaluate('(im)=>im.decode()')
  assert page.locator('#cover').evaluate('(im)=>im.naturalWidth>0')
  assert page.locator('#online').is_visible()
  assert page.locator('#folder').is_visible()
  assert page.locator('#demo').is_visible()
  assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
  page.locator('#demo').check();assert page.locator('#demo').is_checked();page.locator('#demo').uncheck()
  assert not errs,errs
  if (w,h) in [(390,844),(1366,768)]:page.screenshot(path=str(root/f'preview_integrated_{w}x{h}.png'),full_page=True)
  # Fail closed for unexpected source, no actual network request.
  page.evaluate('run(async n=>"invalid source")');assert '버전 불일치' in page.locator('#status').inner_text();assert page.locator('#frame').is_hidden()
  assert not errs,errs
  results.append({'width':w,'height':h,'checks':9,'errors':errs})
  page.close()
 browser.close()
(root/'qa/integrated_browser.json').write_text(json.dumps({'scope':'launcher only, set_content; original engine browser run not tested','cases':results,'checks':sum(x['checks'] for x in results)},indent=2))
print('launcher',len(results),'resolutions',sum(x['checks'] for x in results),'checks')
