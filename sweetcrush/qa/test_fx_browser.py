from pathlib import Path
from playwright.sync_api import sync_playwright
import json,statistics
root=Path(__file__).resolve().parents[1]
html=(root/'fx_lab.html').read_text()
results=[]
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox']);
 for w,h in [(320,568),(360,640),(390,844),(430,932),(768,1024),(844,390),(1366,768),(1920,1080)]:
  page=b.new_page(viewport={'width':w,'height':h},device_scale_factor=1);errs=[];page.on('pageerror',lambda e:errs.append(str(e)))
  page.set_content(html,wait_until='domcontentloaded');page.wait_for_function('fxQA.ready()');
  assert page.evaluate('document.documentElement.scrollWidth<=innerWidth');assert page.locator('#board').is_visible()
  for label in ['줄무늬','포장 폭발','물고기','컬러폭탄']:
   page.get_by_role('button',name=label,exact=True).click();assert page.evaluate('fxQA.stats().active')<=72
  for label in ['환영','클리어','보상','실패']:
   page.get_by_role('button',name=label,exact=True).click();assert page.locator('#result').is_visible();assert page.locator('#mascot').evaluate('(i)=>i.decode().then(()=>i.naturalWidth>0)');
   rect=page.locator('#close').bounding_box();assert rect['y']+rect['height']<=h+1, (w,h,label,rect)
   if (w,h)==(390,844) and label in ['클리어','실패']:
    page.wait_for_timeout(550);page.screenshot(path=str(root/('preview_victory_390x844.png' if label=='클리어' else 'preview_retry_390x844.png')))
   page.locator('#close').click();assert page.locator('#result').is_hidden()
  assert not errs,errs
  page.evaluate('fxQA.stop()');
  if (w,h) in [(390,844),(1366,768)]:page.screenshot(path=str(root/f'preview_fx_{w}x{h}.png'),full_page=True)
  results.append({'width':w,'height':h,'checks':22,'errors':errs});page.close()
 # 10-second headless Chromium stress sample, not real game FPS.
 page=b.new_page(viewport={'width':1366,'height':768});page.set_content(html);page.wait_for_function('fxQA.ready()');page.evaluate('fxQA.fire("stress");fxQA.resetFrames()');page.wait_for_timeout(10000);perf=page.evaluate('({frames:fxQA.frames(),stats:fxQA.stats()})');ms=perf.pop('frames');perf.update({'samples':len(ms),'mean_ms':statistics.mean(ms),'mean_fps':1000/statistics.mean(ms),'p95_ms':sorted(ms)[int((len(ms)-1)*.95)],'scope':'headless Chromium effect lab, 1366x768, 10 second stress; recent 240 rAF intervals, not full game or device measurement'});assert perf['stats']['active']<=72;page.close()
 page=b.new_page(viewport={'width':390,'height':844},reduced_motion='reduce');page.set_content(html);page.wait_for_function('fxQA.ready()');page.evaluate('fxQA.fire("bomb")');assert page.evaluate('fxQA.stats().active===0');page.close();b.close()
(root/'qa/fx_browser_yaru09.json').write_text(json.dumps({'scope':'actual effect module browser lab, not original game','resolutions':results,'checks':sum(x['checks'] for x in results),'reduced_motion':'PASS','stress':perf},indent=2));print(json.dumps(perf,indent=2));print('8 resolutions passed')
