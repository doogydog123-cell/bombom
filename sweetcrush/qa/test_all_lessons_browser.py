from pathlib import Path
from playwright.sync_api import sync_playwright
import json
root=Path(__file__).resolve().parents[1];html=(root/'index.html').read_text();shim="<script>window._testStore=new Map();Object.defineProperty(window,'localStorage',{configurable:true,value:{getItem:k=>window._testStore.get(k)||null,setItem:(k,v)=>window._testStore.set(k,v)}});</script>";html=html.replace('<head>','<head>'+shim,1)
# Seed an isolated test campaign AFTER the reward core is loaded, BEFORE the lab initializes.
needle="'use strict';\nconst R=R2Rewards,$=id=>document.getElementById(id),KEY="
assert html.count(needle)==1
html=html.replace(needle,"localStorage.setItem('sweetcrush-r2-yaru05-lab-v1',JSON.stringify({state:R2Rewards.create(Date.now(),50),offset:0}));\n"+needle)
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox']);page=b.new_page(viewport={'width':390,'height':844});errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.set_content(html);page.locator('#lobbyRewards').click();page.wait_for_selector('.day');before=page.evaluate("JSON.parse(localStorage.getItem('sweetcrush-r2-yaru05-lab-v1')).state"); lessons=page.evaluate('R2TrainingCore.lessons.map(({id,group})=>({id,group}))');results=[]
 for l in lessons:
  id=l['id'];page.evaluate('(id)=>R2Training.open(id)',id);page.wait_for_selector('.tc');
  if l['group']=='booster':
   page.locator('#trainUse').click()
   if id.startswith('pre_'):page.locator('#trainStart').click()
   elif id=='switch':page.locator('[data-cell="27"]').click();page.locator('[data-cell="28"]').click()
   elif id in ['hammer','bomb','wheel','brush','stripe','wrap','goldhammer']:
    if id=='brush':page.locator('[data-color]:not(:disabled)').first.click()
    if id=='stripe':page.locator('[data-direction=v]').click()
    page.locator('[data-cell="27"]').click()
   elif id=='freeze':
    for _ in range(6):page.locator('#trainTurn').click()
  elif id=='direct_fish':
   # Click twice on the current DOM. The first click reconstructs the board.
   page.evaluate("async()=>{document.querySelector('[data-cell=\"27\"]').click();await new Promise(r=>setTimeout(r,60));document.querySelector('[data-cell=\"27\"]').click()}")
  else:page.locator('.tc.guide').first.click();page.locator('.tc.guide:not(.selected)').click()
  page.wait_for_selector('#trainDone',timeout=5000);assert page.evaluate('(id)=>R2Training.completed[id]===true',id),id;results.append(id);page.get_by_role('button',name='닫기',exact=True).click()
 after=page.evaluate("JSON.parse(localStorage.getItem('sweetcrush-r2-yaru05-lab-v1')).state");assert all(before[k]==after[k] for k in ['inventory','day','week','life','streak','stars','run','highest']);assert len(after['seen'])==20;assert not errors,errors;b.close()
 print(json.dumps({'passed':len(results),'lessons':results,'inventory_unchanged':True,'campaign_unchanged':True,'quest_unchanged':True,'seen_count':len(after['seen']),'errors':errors},ensure_ascii=False,indent=2))
