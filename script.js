/* Paste the Unstop page here when registrations open. Every "opening soon" sign then becomes a Register button. */
const REGISTER_URL = '';

const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const root = document.documentElement;
const clamp = v => Math.min(1, Math.max(0, v));
const seg = (p, a, b) => clamp((p - a) / (b - a));
const lerp = (a, b, t) => a + (b - a) * t;
const inOut = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');

if (REGISTER_URL) $$('[data-register]').forEach(a => { a.href = REGISTER_URL; a.firstElementChild.textContent = a.dataset.register; });

/* Sticker lettering: white layer below, black layer above, so an outline never cuts into its neighbour */
$$('[data-letters]').forEach((line, row) => {
  const text = line.textContent;
  line.textContent = '';
  for (const layer of ['under', 'over']) {
    const wrap = document.createElement('span');
    wrap.className = layer;
    [...text].forEach((ch, i) => {
      const s = document.createElement('span');
      s.textContent = ch === ' ' ? '\u00a0' : ch;
      s.style.setProperty('--i', i + row * 6);
      s.style.setProperty('--t', `${(i * 47 + row * 31) % 9 - 4}deg`);
      wrap.append(s);
    });
    line.append(wrap);
  }
});

/* ------------------------------------------------------------------
   The paper vortex. Every plate is a full sheet with a wavy hole.
   At rest the front three make the deck's corner waves; scrolling
   closes the holes into a tunnel, then flies through it.
------------------------------------------------------------------- */
const COLORS = ['#B8EEF9', '#00CDFF', '#1F87FC', '#FFE49C', '#FFD200', '#FF8C00', '#FED7D7', '#FF73B0', '#FE2B27', '#C0F7BE', '#00E05A', '#00AB47'];
const PTS = 110;
const vortex = $('#vortex'), hero = $('#hero'), scene = $('#scene'), cue = $('#cue'), bar = $('#bar'), peers = $$("#vortex .peer");
const canvas = $('#rings'), ctx = canvas.getContext('2d');
let W = 0, H = 0, dpr = 1, p = 0, first = true;
let mx = 0, my = 0, cx = 0, cy = 0, last = 0;

function size() {
  dpr = Math.min(devicePixelRatio || 1, 1.5);
  W = canvas.clientWidth; H = canvas.clientHeight;
  canvas.width = W * dpr; canvas.height = H * dpr;
}

function plate(i, time) {
  const close = inOut(seg(p, .05 + i * .008, .36 + i * .012));
  const fly = Math.pow(seg(p, .5 + i * .018, .77 + i * .018), 1.7);
  const R = Math.hypot(W, H) / 2;
  const rest = [.94, .86, .775][i] || 1.7;
  const tight = .9 * Math.pow(.815, i);
  const r = Math.exp(lerp(Math.log(rest), Math.log(tight), close) + fly * Math.log(1.9 / tight));
  // an ellipse through the screen corners at rest, a circle once closed
  const ex = lerp(W * Math.SQRT1_2, R * .82, close), ey = lerp(H * Math.SQRT1_2, R * .82, close);
  const lean = (1 - close) * .17, amp = lerp(.055, .075, close);
  // the hole is wider than the screen: nothing of this sheet would show
  if (r * (1 - lean * .65) * (1 - amp * 1.45 - .012) > Math.hypot(W / 2 / ex, H / 2 / ey) * 1.08) return null;
  const turn = p * (2.6 + i * .42) + time * .00006 * (1 + i * .12) + i * .32 * close;
  const sway = Math.sin(time * .0006 + i) * .012;
  const depth = close * (1 - tight) * (1 - fly);
  const x0 = W / 2 + cx * depth * 46, y0 = H / 2 + cy * depth * 34, pts = [];
  for (let n = 0; n < PTS; n++) {
    const a = n / PTS * Math.PI * 2;
    const m = r * (1 + amp * Math.sin(5 * (a - turn)) + amp * .45 * Math.sin(8 * (a - turn) + i) + sway)
      * (1 + lean * .35 - lean * Math.cos(2 * (a - Math.PI / 4)));
    pts.push(Math.cos(a) * ex * m, Math.sin(a) * ey * m);
  }
  return { x0, y0, pts };
}

function fill({ x0, y0, pts }, grow, drop, color) {
  ctx.beginPath();
  ctx.rect(0, 0, W, H);
  for (let n = 0; n < pts.length; n += 2) {
    const x = x0 + pts[n] * grow, y = y0 + pts[n + 1] * grow + drop;
    n ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
  }
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill('evenodd');
}

function draw(time) {
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, W, H);
  for (let i = COLORS.length - 1; i >= 0; i--) {
    const sheet = plate(i, time);
    if (!sheet) continue;
    // stacked translucent copies stand in for a blurred shadow, which is slow on phones
    for (let k = 8; k > 0; k--) fill(sheet, 1 - k * .0062, 2 + k * 1.5, "rgba(0,30,50,.036)");
    fill(sheet, 1, 0, COLORS[i]);
  }
}

function layout() {
  const fall = inOut(seg(p, .06, .42));
  hero.style.transform = `scale(${1 - fall}) rotate(${fall * 200}deg)`;
  const rise = seg(p, .5, .9), e = 1 - Math.pow(1 - rise, 2);
  scene.style.transform = `scale(${lerp(.08, 1, e)}) rotate(${(1 - e) * -50}deg)`;
  scene.style.opacity = rise > 0 ? 1 : 0;
  hero.style.pointerEvents = fall > .5 ? 'none' : '';
  cue.style.opacity = 1 - seg(p, 0, .05);
  peers.forEach(el => { el.style.opacity = 1 - seg(p, .03, .1); });
}

const progress = el => { const r = el.getBoundingClientRect(); return clamp(-r.top / Math.max(1, r.height - innerHeight)); };
const target = () => progress(vortex);
const near = el => { const r = el.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; };

/* The "in short" cards. When a scene has played, it holds still while its card scrolls up over it,
   then carries on into the next one. travel() is the scroll position with that pause taken out. */
const cards = $$('.sum').map(el => ({ el, sec: el.parentElement }));
function pause() {
  for (const { el, sec } of cards) {
    const h = el.offsetHeight, css = getComputedStyle(sec), n = v => parseFloat(css.getPropertyValue(v));
    sec.style.setProperty('--h', h + 'px');
    sec.over = 1 + n('--over');
    sec.pause = reduced.matches ? 0 : h + n('--gap') * (sec.offsetHeight - h) / (n('--base') + n('--gap'));
  }
}
function travel(el) {
  const r = el.getBoundingClientRect(), wait = el.pause || 0, height = r.height - wait;
  const end = height - (el.over || 1) * innerHeight, at = -r.top;
  return { at: at <= end ? at : Math.max(end, at - wait), height, bottom: r.bottom };
}
pause();
new ResizeObserver(pause).observe(document.body);
cards.forEach(c => new ResizeObserver(pause).observe(c.el));

/* Scenes that stay pinned while you scroll. draw(u) gets the distance scrolled into the section, in screens. */
const scenes = [];
const foot = $('#contact');
function pinned(el, screens, draw) {
  let u = 0, fresh = true;
  scenes.push((time, k) => {
    if (!near(el)) { fresh = true; return; }
    const r = travel(el), to = r.at / (r.height / screens);
    u = fresh ? to : lerp(u, to, k); fresh = false;
    draw(u, time);
  });
}

function frame(time) {
  if (reduced.matches) return;
  // ease towards the scroll position, at the same speed on any refresh rate
  const k = 1 - Math.exp(-(time - last) / 105); last = time;
  p = first ? target() : lerp(p, target(), k);
  if (Math.abs(p - target()) < .0005) p = target();
  cx = lerp(cx, mx, k * .5); cy = lerp(cy, my, k * .5);
  first = false;
  if (near(vortex)) { layout(); draw(time); }
  // the footer has its own sign, so the bar makes room for it
  const full = p > .2 && foot.getBoundingClientRect().top > -40;
  bar.classList.toggle('on', full); root.classList.toggle('bar-on', full);
  if (window.aboutFrame) aboutFrame(time, k);
  if (window.lastFrame) lastFrame(time, k);
  if (window.challengeFrame) challengeFrame(time, k);
  for (const scene of scenes) scene(time, k);
  requestAnimationFrame(frame);
}

function start() {
  root.classList.toggle('still', reduced.matches);
  size();
  if (reduced.matches) {
    p = 0;
    [hero, scene].forEach(el => el.removeAttribute('style'));
    bar.classList.remove('on'); root.classList.remove('bar-on');
    draw(0);
  } else { first = true; requestAnimationFrame(frame); }
}

addEventListener('resize', () => { size(); if (reduced.matches) draw(0); });
addEventListener('pointermove', e => {
  if (e.pointerType !== 'mouse') return;
  mx = e.clientX / innerWidth * 2 - 1; my = e.clientY / innerHeight * 2 - 1;
});
hero.addEventListener('focusin', () => { if (!reduced.matches && target() > .1) scrollTo(0, 0); });
reduced.addEventListener('change', start);
start();
