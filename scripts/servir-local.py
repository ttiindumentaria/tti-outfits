"""Vista local de las rutas estáticas de Vercel, sin dependencias externas."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit
import argparse

ROOT = Path(__file__).resolve().parent.parent

class Handler(SimpleHTTPRequestHandler):
    def translate_path(self, path):
        if urlsplit(path).path in ('/tti-uno', '/tti-uno/'):
            return str(ROOT / 'tti-uno' / 'index.html')
        return super().translate_path(path)

    def end_headers(self):
        self.send_header('Cache-Control', 'no-cache')
        super().end_headers()

if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--port', type=int, default=3001)
    args = parser.parse_args()
    print(f'Portada: http://localhost:{args.port}/\nTTi Uno: http://localhost:{args.port}/tti-uno', flush=True)
    ThreadingHTTPServer(('127.0.0.1', args.port), partial(Handler, directory=str(ROOT))).serve_forever()
