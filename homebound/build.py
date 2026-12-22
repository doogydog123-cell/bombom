"""Generate offline entry and per-asset metadata scripts. Python standard library only."""
from pathlib import Path
import json
root=Path(__file__).resolve().parent
def read(p):return json.loads((root/p).read_text(encoding='utf-8'))
def js(p,content):
    path=root/p;path.parent.mkdir(parents=True,exist_ok=True);path.write_text(content+'\n',encoding='utf-8')
def j(data):return json.dumps(data,ensure_ascii=False,separators=(',',':')).replace('</','<\\/')
def asset_url(p):
    assert (root/p).is_file(),p
    return p
scripts=['src/core/config.js','data/init.js']
js('data/init.js','HB.SPRITES={};HB.MOVE_DATA={};HB.COURIER_IMAGES={};')
manifest=read('assets/combat/manifest.json')
for id in ['courier','courier_bat','courier_shotgun','courier_pistol','walker_road','walker_dock','walker_medic','runner','grenade']:
    d=read('assets/combat/'+manifest[id]['path']);p='data/combat/'+id+'.js'
    js(p,'HB.SPRITES['+j(id)+']='+j(d)+';Object.assign(HB.COURIER_IMAGES,'+j({k:asset_url('assets/combat/'+k) for k in d['files']})+');');scripts.append(p)
fx=read('assets/combat/fx/fx.json');names=['smoke','blast','arc','muzzle','hit','blood','shock','concrete','metal','glass','wood','soil','case','magOut','pin','barrel','dust','footprint','dash']
js('data/effects.js','HB.EFFECTS='+j(fx)+';Object.assign(HB.COURIER_IMAGES,'+j({'fx/'+k+'.png':asset_url('assets/combat/fx/'+k+'.png') for k in names})+');');scripts.append('data/effects.js')
for id,m in read('assets/movement/manifest.json').items():
    d=read('assets/movement/'+m['path']);p='data/movement/'+id+'.js';js(p,'HB.MOVE_DATA['+j(id)+']='+j(d)+';Object.assign(HB.COURIER_IMAGES,'+j({k:asset_url('assets/movement/'+k) for k in d['files']})+');');scripts.append(p)
icons=read('assets/inventory_icons.json');art=read('assets/items22_ui.json')
for p in list(icons.values())+list(art['grid'].values())+list(art['detail'].values())+[v for group in ('illustration59','illustration65') for entry in art.get(group,{}).values() for v in entry.values()]:asset_url(p)
js('data/items.js','HB.INVENTORY_ICONS='+j(icons)+';HB.ITEM_ART='+j(art)+';');scripts.append('data/items.js')
js('data/finalize.js','HB.COURIER=HB.SPRITES.courier;HB.MOVE_SPEC='+j(read('assets/movement/movement.json'))+';');scripts.append('data/finalize.js')
scripts+=['src/core/input.js','src/sim/world.js','runtime/quarter-combat.js','src/sim/explore.js','src/view/adapter.js','assets/movement/hb-movement.js','src/view/sprites.js','src/sim/aim.js','src/sim/rpg.js','src/sim/survival.js','src/sim/next.js','src/sim/growth.js','src/sim/expansion.js','src/view/render.js','src/view/expansion.js','assets/expansion34/catalog.js','assets/expansion34/fx.js','assets/expansion34/bridge.js','src/sim/weapons35.js','data/story/chapter01.js','src/sim/story36.js','src/sim/party37.js','data/story/chapter02.js','src/sim/chapter38.js','data/story/chapter03.js','src/sim/chapter39.js','data/story/chapter04.js','src/sim/chapter40.js','data/story/chapter05.js','src/sim/chapter41.js','src/sim/hotfix41b.js','src/sim/vertical42.js','src/sim/vertical43.js','src/sim/vertical44.js','src/sim/vertical45.js','audio/sfx.js','runtime/catalog.js','runtime/space.js','runtime/modules.js','runtime/furniture.js','runtime/dress.js','runtime/motion.js','runtime/bridge.js','runtime/ballistics.js','runtime/visibility.js','src/sim/yar46.js','src/sim/episode47.js','src/view/quarter46.js','src/view/dress47.js','runtime/props48/catalog.js','src/view/environment48.js','src/view/environment52.js','src/sim/yar48.js','src/sim/story49.js','src/sim/quality50.js','src/sim/quality68.js','src/view/juice53.js','src/view/juice54.js','src/view/juice55.js','src/view/itemart59.js','src/view/hud62.js','src/main.js']
for p in scripts:asset_url(p)
pre="""<script>window.addEventListener('error',function(e){if(e.target?.tagName==='SCRIPT'||e instanceof ErrorEvent){var el=document.getElementById('loading');var msg=document.getElementById('loadStatus66');if(el&&!el.hidden&&msg&&!window.__hbBootFailure68){window.__hbBootFailure68=true;el.classList.add('loadFailed66');msg.textContent='게임 파일 로딩 오류: '+(e.target?.getAttribute?.('src')||e.message||'알 수 없음')+' · 연결 상태를 확인하고 다시 시도하세요.';var retry=document.getElementById('loadRetry68');if(retry)retry.hidden=false;} }},true);</script>"""
html=(root/'template.html').read_text(encoding='utf8').replace('<!--__SCRIPTS__-->',pre+'\n'+'\n'.join('<script src="'+p+'"></script>' for p in scripts));(root/'index.html').write_text(html,encoding='utf8');print('index.html:',(root/'index.html').stat().st_size,'bytes;',len(scripts),'scripts')
