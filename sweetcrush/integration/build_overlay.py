"""Developer utility. Creates a separate R2 art-overlay directory; never edits source."""
from pathlib import Path
from hashlib import sha1
import shutil, sys

def blob_hash(path):
    raw=path.read_bytes()
    return sha1(f'blob {len(raw)}\0'.encode()+raw).hexdigest()

def main():
    if len(sys.argv)!=3:
        raise SystemExit('Usage: python build_overlay.py ORIGINAL_SWEETCRUSH_DIR NEW_OUTPUT_DIR')
    src=Path(sys.argv[1]).resolve(); dst=Path(sys.argv[2]).resolve(); pack=Path(__file__).resolve().parent.parent
    if dst.exists() or src in dst.parents or dst in src.parents or src==dst: raise SystemExit('Output must be a new directory outside the original.')
    hashes={'index.html':'a35e83dba28792fed69378ebafa880530e8257b1','game.js':'6c097389c915707882f555178b8a55c821bed9c8'}
    for k,v in hashes.items():
        if not (src/k).is_file() or blob_hash(src/k)!=v: raise SystemExit('Unsupported original version: '+k)
    for name in ['account.js']+[f'assets-part-{i}.txt' for i in range(1,9)]:
        if not (src/name).is_file(): raise SystemExit('Missing original file: '+name)
    shutil.copytree(src,dst); shutil.copytree(pack/'assets',dst/'assets',dirs_exist_ok=True)
    for name in ['r2.css','r2-art.js','stage-plan.js']:shutil.copy2(pack/'integration'/name,dst/name)
    h=(dst/'index.html').read_text();g=(dst/'game.js').read_text();old="isLight ? '#fff5f8' : '#ffe6ef'"
    assert h.count(',game.js\"')==1 and g.count(old)==1
    h=h.replace(',game.js"',',game.js,stage-plan.js,r2-art.js"').replace('</head>','<link rel="stylesheet" href="./r2.css">\n</head>',1)
    (dst/'index.html').write_text(h);(dst/'game.js').write_text(g.replace(old,"isLight ? '#664677' : '#523866'"));print('Separate art-overlay candidate built. Existing account.js retained. New booster inventory not enabled. Do NOT deploy before full QA.')
if __name__=='__main__':main()
