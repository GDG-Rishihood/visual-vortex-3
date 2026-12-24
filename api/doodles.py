"""The doodle wall. GET gives the latest doodles; POST checks a new one and keeps it.

Every doodle goes through a small network (doodle_model.json) trained to spot rude
drawings. Nothing here needs installing. Doodles live in Redis: connect an Upstash
Redis store to the project in Vercel, which sets the two variables used below.

Organisers can take doodles down: set DOODLE_KEY in Vercel to a long passcode, then
open the site with ?tidy on the end. DELETE is what those buttons send.
"""
import base64
import hashlib
import hmac
import json
import os
import time
import urllib.request
from array import array
from http.server import BaseHTTPRequestHandler
from operator import mul
from urllib.parse import unquote

SIDE = 300           # drawings are SIDE x SIDE units
SHOWN, KEPT = 60, 200
PER_HOUR = 12        # doodles per visitor, and wrong passcodes
KEY = 'vv3:doodles'


# ---------- The classifier ----------

def load():
    with open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'doodle_model.json')) as f:
        m = json.load(f)
    out = dict(m)
    for name, t in m['layers'].items():
        flat = [v * t['scale'] for v in array('b', base64.b64decode(t['data']))]
        n = t['shape'][0]
        # one list of incoming weights per output
        out[name] = [flat[i::t['shape'][1]] for i in range(t['shape'][1])] if len(t['shape']) == 2 else flat
        assert len(flat) == n * (t['shape'][1] if len(t['shape']) == 2 else 1)
    return out


MODEL = load()


def picture(strokes):
    """The strokes as 28 x 28 numbers from 0 to 1, fitted to the frame. Must match how the training pictures were drawn."""
    xs = [p[0] for s in strokes for p in s]
    ys = [p[1] for s in strokes for p in s]
    k = 23 / max(max(xs) - min(xs), max(ys) - min(ys), 1e-6)
    ox, oy = 13.5 - (min(xs) + max(xs)) / 2 * k, 13.5 - (min(ys) + max(ys)) / 2 * k
    grid = [0.0] * 784
    for s in strokes:
        pts = [(x * k + ox, y * k + oy) for x, y in s]
        for (ax, ay), (bx, by) in zip(pts, pts[1:] or pts):
            dx, dy = bx - ax, by - ay
            length = max(dx * dx + dy * dy, 1e-9)
            for y in range(max(0, int(min(ay, by) - 1.5)), min(27, int(max(ay, by) + 1.5) + 1) + 1):
                for x in range(max(0, int(min(ax, bx) - 1.5)), min(27, int(max(ax, bx) + 1.5) + 1) + 1):
                    u = min(1, max(0, ((x - ax) * dx + (y - ay) * dy) / length))
                    ink = 1.5 - ((x - ax - u * dx) ** 2 + (y - ay - u * dy) ** 2) ** .5
                    if ink > grid[y * 28 + x]:
                        grid[y * 28 + x] = min(1.0, ink)
    return grid


def conv(src, n, deep, size, weights, bias):
    """A stride 2 convolution with ReLU. src is a list of n*n pixels, each a list of `deep` numbers."""
    pad, empty = size // 2, [0.0] * deep
    blank = [max(0.0, b) for b in bias]
    out = []
    for r in range(0, n, 2):
        for c in range(0, n, 2):
            patch = []
            for y in range(r - pad, r + pad + 1):
                for x in range(c - pad, c + pad + 1):
                    patch += src[y * n + x] if 0 <= y < n and 0 <= x < n else empty
            out.append([max(0.0, sum(map(mul, patch, w)) + b) for w, b in zip(weights, bias)] if any(patch) else blank)
    return out


def rudeness(strokes):
    m = MODEL
    a = conv([[v] for v in picture(strokes)], 28, 1, 5, m['w1'], m['b1'])
    a = conv(a, 14, len(m['b1']), 3, m['w2'], m['b2'])
    flat = [v for px in a for v in px]
    a = [max(0.0, sum(map(mul, flat, w)) + b) for w, b in zip(m['w3'], m['b3'])]
    return sum(map(mul, a, m['w4'][0])) + m['b4'][0]


def pieces(strokes, gap=12):
    """Strokes that touch, or nearly, belong together. Finds something rude drawn in the corner of something nice."""
    def dense(s):
        out = []
        for (ax, ay), (bx, by) in zip(s, s[1:] or s):
            n = int(max(abs(bx - ax), abs(by - ay)) // 8) + 1
            out += [(ax + (bx - ax) * i / n, ay + (by - ay) * i / n) for i in range(n + 1)]
        return {(int(x // gap), int(y // gap)) for x, y in out}
    groups = []
    for s in strokes:
        cells = dense(s)
        near = {(x + i, y + j) for x, y in cells for i in (-1, 0, 1) for j in (-1, 0, 1)}
        joined, rest = [s], []
        for g, taken in groups:
            if near & taken:
                joined, cells = g + joined, cells | taken
            else:
                rest.append((g, taken))
        groups = rest + [(joined, cells)]
    return [g for g, _ in groups]


def is_rude(strokes):
    if rudeness(strokes) > MODEL['whole']:
        return True
    parts = pieces(strokes)
    if len(parts) < 2:
        return False
    def span(g):
        return max(max(v) - min(v) for v in ([p[0] for s in g for p in s], [p[1] for s in g for p in s]))
    parts = sorted((g for g in parts if span(g) >= 30 and sum(map(len, g)) >= 8), key=span, reverse=True)[:10]
    return any(rudeness(g) > MODEL['piece'] for g in parts)


def read(body):
    """[[colour, x, y, x, y, ...], ...] or None. Whole numbers only, so nothing else can get onto the page."""
    if not isinstance(body, list) or not 1 <= len(body) <= 100:
        return None
    total = 0
    for s in body:
        if not isinstance(s, list) or len(s) < 3 or len(s) % 2 == 0 or not all(type(v) is int for v in s):
            return None
        if not 0 <= s[0] <= 5 or not all(0 <= v <= SIDE for v in s[1:]):
            return None
        total += len(s) // 2
    return body if total <= 2500 else None


# ---------- Where doodles are kept ----------

URL = os.environ.get('KV_REST_API_URL') or os.environ.get('UPSTASH_REDIS_REST_URL')
TOKEN = os.environ.get('KV_REST_API_TOKEN') or os.environ.get('UPSTASH_REDIS_REST_TOKEN')
FILE = os.environ.get('DOODLE_FILE')   # set by dev.py, for trying the wall on your own computer
HITS = {}


def redis(*commands):
    req = urllib.request.Request(URL.rstrip('/') + '/multi-exec', json.dumps(commands).encode(),
                                 {'Authorization': 'Bearer ' + TOKEN, 'Content-Type': 'application/json'})
    with urllib.request.urlopen(req, timeout=5) as r:
        return [x['result'] for x in json.load(r)]


def latest():
    if URL and TOKEN:
        return [json.loads(x) for x in redis(['LRANGE', KEY, '0', str(SHOWN - 1)])[0]]
    try:
        with open(FILE) as f:
            return json.load(f)[:SHOWN]
    except FileNotFoundError:
        return []


def keep(doodle):
    if URL and TOKEN:
        redis(['LPUSH', KEY, json.dumps(doodle, separators=(',', ':'))], ['LTRIM', KEY, '0', str(KEPT - 1)])
        return
    rows = [doodle] + latest()
    with open(FILE, 'w') as f:
        json.dump(rows[:KEPT], f)


def remove(doodle):
    # stored text is always written the same way, so the doodle itself is enough to find it
    if URL and TOKEN:
        return redis(['LREM', KEY, '0', json.dumps(doodle, separators=(',', ':'))])[0]
    rows = latest()
    with open(FILE, 'w') as f:
        json.dump([d for d in rows if d != doodle], f)
    return len([d for d in rows if d == doodle])


def attempts(who, add):
    """How many wrong passcodes this visitor has sent this hour."""
    k = 'vv3:wrong:' + hashlib.sha256((who + (TOKEN or '')).encode()).hexdigest()[:20] + ':' + str(int(time.time() // 3600))
    if URL and TOKEN:
        return int((redis(['INCR', k], ['EXPIRE', k, '3600']) if add else redis(['GET', k]))[0] or 0)
    HITS[k] = HITS.get(k, 0) + add
    return HITS[k]


def too_many(who):
    # only a scrambled form of the address is kept, and only for an hour
    k = 'vv3:hits:' + hashlib.sha256((who + (TOKEN or '')).encode()).hexdigest()[:20] + ':' + str(int(time.time() // 3600))
    if URL and TOKEN:
        return redis(['INCR', k], ['EXPIRE', k, '3600'])[0] > PER_HOUR
    HITS[k] = HITS.get(k, 0) + 1
    return HITS[k] > PER_HOUR


# ---------- Requests ----------

class handler(BaseHTTPRequestHandler):
    def reply(self, code, data, cache='no-store'):
        body = json.dumps(data, separators=(',', ':')).encode()
        self.send_response(code)
        self.send_header('Content-Type', 'application/json')
        self.send_header('Content-Length', str(len(body)))
        self.send_header('Cache-Control', cache)
        self.end_headers()
        self.wfile.write(body)

    def ready(self):
        return bool(URL and TOKEN or FILE)

    def do_GET(self):
        if not self.ready():
            return self.reply(503, {'error': 'off'}, 'public, s-maxage=60')
        try:
            self.reply(200, {'doodles': latest()}, 'public, max-age=0, s-maxage=10, stale-while-revalidate=10')
        except Exception as e:
            print('doodles: could not read', repr(e))
            self.reply(503, {'error': 'off'})

    def doodle(self):
        try:
            size = int(self.headers.get('Content-Length') or 0)
        except ValueError:
            size = 0
        # asking for JSON also keeps other websites from posting through a visitor's browser
        if not 0 < size <= 40000 or 'application/json' not in (self.headers.get('Content-Type') or ''):
            return None
        try:
            return read(json.loads(self.rfile.read(size)))
        except (ValueError, RecursionError):
            return None

    def who(self):
        return self.headers.get('x-real-ip') or self.client_address[0]

    def do_DELETE(self):
        key = os.environ.get('DOODLE_KEY') or ''
        if not self.ready() or len(key) < 8:
            return self.reply(503, {'error': 'off'})
        try:
            if attempts(self.who(), 0) >= PER_HOUR:
                return self.reply(429, {'error': 'slow'})
            if not hmac.compare_digest(unquote(self.headers.get('X-Doodle-Key') or '').encode(), key.encode()):
                attempts(self.who(), 1)
                return self.reply(403, {'error': 'key'})
            doodle = self.doodle()
            # an empty request only checks the passcode
            self.reply(200, {'removed': remove(doodle) if doodle else 0})
        except Exception as e:
            print('doodles: could not remove', repr(e))
            self.reply(503, {'error': 'off'})

    def do_POST(self):
        if not self.ready():
            return self.reply(503, {'error': 'off'})
        doodle = self.doodle()
        if not doodle:
            return self.reply(400, {'error': 'bad'})
        try:
            if too_many(self.who()):
                return self.reply(429, {'error': 'slow'})
            if is_rude([list(zip(s[1::2], s[2::2])) for s in doodle]):
                return self.reply(422, {'error': 'rude'})
            keep(doodle)
        except Exception as e:
            print('doodles: could not save', repr(e))
            return self.reply(503, {'error': 'off'})
        self.reply(201, {'ok': True})
