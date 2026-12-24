"""Runs the site and its doodle wall on this computer: python3 dev.py [port]"""
import os
import sys
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

HERE = os.path.dirname(os.path.abspath(__file__))
os.environ.setdefault('DOODLE_FILE', os.path.join(HERE, '.doodles.json'))
os.environ.setdefault('DOODLE_KEY', 'only-on-this-computer')  # passcode for ?tidy
sys.dont_write_bytecode = True
sys.path.insert(0, os.path.join(HERE, 'api'))
import doodles  # noqa: E402


class Site(SimpleHTTPRequestHandler):
    reply, ready, doodle, who = (getattr(doodles.handler, n) for n in ('reply', 'ready', 'doodle', 'who'))

    def do_GET(self):
        if self.path.split('?')[0] == '/api/doodles':
            return doodles.handler.do_GET(self)
        super().do_GET()

    def do_POST(self):
        if self.path.split('?')[0] == '/api/doodles':
            return doodles.handler.do_POST(self)
        self.send_error(404)

    def do_DELETE(self):
        if self.path.split('?')[0] == '/api/doodles':
            return doodles.handler.do_DELETE(self)
        self.send_error(404)

    def end_headers(self):
        if not self.path.startswith('/api/'):
            self.send_header('Cache-Control', 'no-cache')
        super().end_headers()


ThreadingHTTPServer(('127.0.0.1', int(sys.argv[1]) if len(sys.argv) > 1 else 4173), partial(Site, directory=HERE)).serve_forever()
