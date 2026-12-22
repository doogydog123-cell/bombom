from pathlib import Path
from playwright.sync_api import sync_playwright
import shutil
r=Path(__file__).resolve().parents[1]
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=shutil.which('chromium'),args=['--no-sandbox'])
 page=b.new_page();errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 page.goto((r/'index.html').as_uri(),timeout=8000)
 page.wait_for_function('window.__HB?.snapshot()?.tick>2',timeout=12000)
 print('boot',page.evaluate('__HB.snapshot().version'),'errors',errors)
 assert not errors
 b.close()
