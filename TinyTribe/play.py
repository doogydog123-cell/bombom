"""Private prototype launcher. Standard-library only; localhost, fixed origin."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import argparse
import webbrowser

ROOT = Path(__file__).resolve().parent
HOST, PORT = '127.0.0.1', 8765
URL = f'http://{HOST}:{PORT}/index.html'

class Handler(SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header('Cache-Control', 'no-cache')
        super().end_headers()
    def list_directory(self, path):
        self.send_error(403, 'Directory listing disabled')
        return None


def main():
    parser = argparse.ArgumentParser(description='Tiny Tribe private local prototype')
    parser.add_argument('--no-browser', action='store_true')
    args = parser.parse_args()
    try:
        server = ThreadingHTTPServer((HOST, PORT), partial(Handler, directory=str(ROOT)))
    except OSError as exc:
        print(f'Cannot start {URL}: {exc}. Close the other server and retry; keep the same port for saves.', flush=True)
        return 1
    with server:
        print(f'Tiny Tribe: {URL}\nKeep this window open. Ctrl+C to stop.\nUse the same browser profile and URL to resume.', flush=True)
        if not args.no_browser:
            try:
                if not webbrowser.open(URL):
                    print('Open the URL manually.', flush=True)
            except Exception:
                print('Open the URL manually.', flush=True)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass
    return 0

if __name__ == '__main__':
    raise SystemExit(main())
