"""Vista local de las rutas estáticas de Vercel, sin dependencias externas."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit
import argparse

ROOT = Path(__file__).resolve().parent.parent

class Handler(SimpleHTTPRequestHandler):
    def do_POST(self):
        # Exportación local del renderizador: solo estos dos archivos de video.
        name = urlsplit(self.path).path.removeprefix('/__local_media/')
        allowed = {'estrellas-doradas-horizontal.webm', 'estrellas-doradas-vertical.webm'}
        origin = self.headers.get('Origin', '')
        valid_origins = {f'http://localhost:{self.server.server_port}', f'http://127.0.0.1:{self.server.server_port}'}
        if not self.path.startswith('/__local_media/') or name not in allowed or origin not in valid_origins:
            self.send_error(403)
            return
        length = int(self.headers.get('Content-Length', '0'))
        if not 0 < length <= 12_000_000:
            self.send_error(413)
            return
        payload = self.rfile.read(length)
        if not payload.startswith(bytes.fromhex('1a45dfa3')):
            self.send_error(415)
            return
        (ROOT / 'img' / name).write_bytes(payload)
        self.send_response(201)
        self.end_headers()
        self.wfile.write(b'Guardado')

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
