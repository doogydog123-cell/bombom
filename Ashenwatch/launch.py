from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path
import os, webbrowser
os.chdir(Path(__file__).resolve().parent)
try:
    server=ThreadingHTTPServer(('127.0.0.1',8765),SimpleHTTPRequestHandler)
except OSError as exc:
    raise SystemExit(f'Port 8765 unavailable: {exc}. Close the old game server first.')
url='http://127.0.0.1:8765/index.html?guest=1'
print(url,flush=True)
webbrowser.open(url)
try: server.serve_forever()
except KeyboardInterrupt: pass
finally: server.server_close()
