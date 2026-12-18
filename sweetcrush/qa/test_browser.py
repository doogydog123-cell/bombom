from pathlib import Path
from playwright.sync_api import sync_playwright
import json,base64
root=Path(__file__).resolve().parents[1]
results=[]
html=(root/'index.html').read_text()
core=(root/'integration/r2-rewards.js').read_text()
lab=(root/'integration/reward-lab.js').read_text()
assets={f.stem:'data:image/webp;base64,'+base64.b64encode(f.read_bytes()).decode() for f in (root/'assets/boosters').glob('*.webp')}
lab=lab.replace("const icon=id=>'assets/boosters/'+id+'.webp'",'const icon=id=>('+json.dumps(assets)+')[id]')
html=html.replace('assets/hero/cover.webp','data:image/webp;base64,'+base64.b64encode((root/'assets/hero/cover.webp').read_bytes()).decode())
html=html.replace('<script src="integration/r2-rewards.js"></script>','<script>'+core+'</script>')
html=html.replace('<script src="integration/reward-lab.js"></script>','<script>'+lab+'</script>')
shim="<script>window._testStore=window._testStore||new Map();Object.defineProperty(window,'localStorage',{configurable:true,value:{getItem:k=>window._testStore.get(k)||null,setItem:(k,v)=>window._testStore.set(k,v)}});</script>"
html=html.replace('<script>'+core,shim+'<script>'+core)
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox'])
 for w,h in [(320,568),(360,640),(390,844),(430,932),(768,1024),(844,390),(1366,768),(1920,1080)]:
  page=b.new_page(viewport={'width':w,'height':h},device_scale_factor=1); errors=[]; page.on('pageerror',lambda e: errors.append(str(e)));page.set_content(html);page.wait_for_selector('#content .day'); checks=[]
  def ck(n,cond):
   assert cond, (w,h,n,errors); checks.append(n)
  page.wait_for_timeout(150)
  ck('attendance seven days',page.locator('.day').count()==7)
  page.get_by_role('button',name='오늘의 선물 받기').click(); page.wait_for_selector('button:has-text("오늘 출석 완료")');ck('claim disabled',page.get_by_role('button',name='오늘 출석 완료').is_disabled())
  ck('serialized storage contains claim',page.evaluate("JSON.parse(localStorage.getItem('sweetcrush-r2-yaru05-lab-v1')).state.attendance.total===1"))
  for tab,n in [('day',5),('week',6),('life',30)]:
   page.locator(f'[data-tab={tab}]').click(); ck(tab+' rows',page.locator('.quest').count()==n)
   ck(tab+' horizontal fit',page.evaluate('document.documentElement.scrollWidth<=innerWidth+1'))
  page.locator('[data-tab=day]').click();page.locator('#sim summary').click();page.locator('[data-action=play]').click();page.wait_for_function("document.querySelector('#stage').textContent.includes('2탄')");ck('sim event progress',page.evaluate("JSON.parse(localStorage.getItem('sweetcrush-r2-yaru05-lab-v1')).state.day.counts.candy===180"))
  page.locator('[data-action=unlock]').click();page.wait_for_selector('#tutorial:not([hidden])');ck('unlock gift dialog',page.locator('#tutorialName').inner_text()=='롤리팝 해머');page.locator('#tutorialOK').click();page.wait_for_selector('#tutorial',state='hidden')
  page.locator('[data-action=day]').click();page.locator('[data-tab=attendance]').click();page.wait_for_selector('button:has-text("오늘의 선물 받기")');ck('day rollover',page.get_by_role('button',name='오늘의 선물 받기').is_enabled());ck('no errors',not errors)
  page.locator('#sim summary').click();page.locator('[data-tab=day]').click();
  if (w,h) in [(390,844),(1366,768)]:
   page.screenshot(path=str(root/f'preview_rewards_{w}x{h}.png'),full_page=True)
   page.locator('[data-tab=attendance]').click();page.screenshot(path=str(root/f'preview_attendance_{w}x{h}.png'),full_page=True)
  results.append({'viewport':[w,h],'checks':checks,'errors':errors});page.close()
 b.close()
print(json.dumps({'passed':sum(len(x['checks']) for x in results),'viewports':results},ensure_ascii=False,indent=2))
