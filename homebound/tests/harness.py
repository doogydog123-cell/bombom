"""Regression fixture for restricted browser environments: inline exact on-disk scripts
and image bytes, not a production build. Normal QA defaults to file:// navigation.
Set HB_QA_FIXTURE=1 only where browser policy blocks local URLs.
"""
from pathlib import Path
import re, os, base64, mimetypes

def open_game(page,root,canvas=True,timeout=60000):
    root=Path(root)
    if os.getenv('HB_QA_FIXTURE')!='1':
        return page.goto((root/'index.html').as_uri()+('?renderer=canvas' if canvas else ''),timeout=timeout)
    html=(root/'index.html').read_text(encoding='utf8')
    html=re.sub(r'<link rel="stylesheet" href="([^"]+)">',lambda m:'<style>'+ (root/m[1]).read_text(encoding='utf8')+'</style>',html)
    def script(m):
        code=(root/m[1]).read_text(encoding='utf8')
        def asset(a):
            path=root/a[1]; mime=mimetypes.guess_type(path)[0] or 'application/octet-stream'
            return '"data:'+mime+';base64,'+base64.b64encode(path.read_bytes()).decode()+'"'
        if m[1].startswith('data/'):
            code=re.sub(r'"(assets/[^"\\]+\.(?:png|webp|jpg|jpeg))"',asset,code)
        if canvas:code=code.replace("new URLSearchParams(location.search).get('renderer')==='canvas'",'true')
        return '<script>'+code.replace('</script','<\\/script')+'</script>'
    html=re.sub(r'<script src="([^"]+)"></script>',script,html)
    return page.set_content(html,timeout=timeout)
