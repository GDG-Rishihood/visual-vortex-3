/* ------------------------------------------------------------------
   Doodle wall. Draw something and it goes up for everyone. The server
   looks at each doodle before it does (see api/doodles.py). The section
   stays hidden when there is no server behind it.
------------------------------------------------------------------- */
(async () => {
  const INKS = [['Black', '#000'], ['Red', '#FE2B27'], ['Blue', '#1F87FC'], ['Green', '#00B34A'], ['Orange', '#FF8C00'], ['Pink', '#FF4F9E']];
  const PAPER = ['#FFF6C9', '#fff', '#FFD6EA', '#CFF5FF', '#D3FBD2'], SIDE = 300, MOST = 2400;
  const sec = $('#wall'), pad = $('#pad'), g = pad.getContext('2d'), list = $('#doodles'), note = $('#pad-note'), send = $('#pad-send');
  const tidy = new URLSearchParams(location.search).has('tidy');
  // organisers skip the copy that is kept for visitors for a few seconds
  const load = () => fetch('/api/doodles' + (tidy ? '?at=' + Date.now() : '')).then(r => r.ok ? r.json() : Promise.reject());
  let seen;
  try { seen = (await load()).doodles; } catch { return; }

  /* ---- For organisers: the site with ?tidy on the end. The server checks the passcode every time. ---- */
  let key = '';
  const ask = (d = null) => fetch('/api/doodles', { method: 'DELETE', headers: { 'Content-Type': 'application/json', 'X-Doodle-Key': key }, body: JSON.stringify(d) }).then(r => r.status, () => 0);
  const TROUBLE = { 403: 'Wrong passcode.', 429: 'Too many wrong tries. Wait an hour.', 503: 'Removing is off: set DOODLE_KEY in Vercel (8 characters or more), then redeploy.' };
  function remover(d, li) {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'pass-btn remove'; b.textContent = 'Remove';
    b.addEventListener('click', async () => {
      if (b.textContent === 'Remove') { b.textContent = 'Sure?'; setTimeout(() => { if (b.isConnected && !b.disabled) b.textContent = 'Remove'; }, 3000); return; }
      b.disabled = true;
      const code = await ask(d);
      if (code === 200) { li.remove(); count--; empty(); $('#tidy-note').textContent = 'Removed. Visitors stop seeing it within about 20 seconds.'; }
      else { b.disabled = false; b.textContent = 'Remove'; $('#tidy-note').textContent = TROUBLE[code] || "That didn't work. Try again."; }
    });
    return b;
  }
  if (tidy) {
    const f = document.createElement('form');
    f.className = 'tidy';
    f.innerHTML = '<label for="tidy-key">Organiser passcode</label><input id="tidy-key" type="password" autocomplete="current-password" required><button class="pass-btn go">Unlock</button><p id="tidy-note" role="status"></p>';
    $('.wall-lead').after(f);
    f.addEventListener('submit', async e => {
      e.preventDefault();
      key = encodeURIComponent($('#tidy-key').value);
      const code = await ask();
      sec.classList.toggle('tidying', code === 200);
      $('#tidy-note').textContent = code === 200 ? 'Unlocked. Every doodle has a Remove button now.' : TROUBLE[code] || "That didn't work. Try again.";
    });
  }

  /* ---- The wall ---- */
  const card = (d, i) => {
    const li = document.createElement('li');
    li.style.cssText = `--c:${PAPER[i % PAPER.length]};--r:${(i * 37 % 9 - 4) * .8}deg`;
    // numbers only: anything else becomes 0
    li.innerHTML = `<svg viewBox="0 0 ${SIDE} ${SIDE}" role="img" aria-label="A visitor's doodle">${d.map(s => {
      const n = s.slice(1).map(v => v | 0), pts = n.length > 2 ? n : [...n, ...n];
      return `<polyline points="${pts.join(' ')}" stroke="${(INKS[s[0] | 0] || INKS[0])[1]}"/>`;
    }).join('')}</svg>`;
    if (tidy) li.append(remover(d, li));
    return li;
  };
  let count = seen.length;
  const empty = () => { $('#wall-empty').hidden = count > 0; };
  // the oldest one keeps its place when a new one arrives
  list.append(...seen.map((d, i) => card(d, count - 1 - i)));
  empty();
  sec.hidden = false;
  $('.menu a[href="#wall"]').hidden = false;
  if (tidy || location.hash === '#wall') nav.jump('wall');

  /* ---- The pad ---- */
  let strokes = [], ink = 0, now = null, busy = false;
  $('#pad-inks').innerHTML = INKS.map(([name, c], i) => `<label style="--c:${c}"><input type="radio" name="ink" value="${i}" aria-label="${name}"${i ? '' : ' checked'}><span></span></label>`).join('');
  $('#pad-inks').addEventListener('change', e => { ink = +e.target.value; });

  function draw() {
    const s = pad.width / SIDE;
    g.setTransform(s, 0, 0, s, 0, 0); g.clearRect(0, 0, SIDE, SIDE);
    g.lineWidth = 7; g.lineCap = g.lineJoin = 'round';
    for (const [c, ...p] of strokes) {
      g.strokeStyle = INKS[c][1]; g.beginPath(); g.moveTo(p[0], p[1]);
      for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]);
      g.stroke();
    }
    $('#pad-hint').hidden = strokes.length > 0;
    $('#pad-undo').disabled = $('#pad-clear').disabled = send.disabled = !strokes.length || busy;
  }
  const at = e => {
    const r = pad.getBoundingClientRect(), k = v => Math.round(clamp(v) * SIDE);
    return [k((e.clientX - r.left) / r.width), k((e.clientY - r.top) / r.height)];
  };
  // how far the pen has travelled
  const length = () => strokes.reduce((n, s) => { for (let i = 3; i < s.length; i += 2) n += Math.hypot(s[i] - s[i - 2], s[i + 1] - s[i - 1]); return n; }, 0);
  const size = () => strokes.reduce((n, s) => n + s.length / 2, 0);
  pad.addEventListener('pointerdown', e => {
    if (busy || now !== null || e.button || strokes.length >= 100 || size() > MOST) return;
    e.preventDefault();
    try { pad.setPointerCapture(e.pointerId); } catch {}
    now = e.pointerId; strokes.push([ink, ...at(e)]); note.textContent = ''; draw();
  });
  pad.addEventListener('pointermove', e => {
    if (e.pointerId !== now) return;
    const s = strokes.at(-1);
    for (const m of e.getCoalescedEvents?.().length ? e.getCoalescedEvents() : [e]) {
      const [x, y] = at(m);
      if (Math.hypot(x - s.at(-2), y - s.at(-1)) >= 3 && size() <= MOST) s.push(x, y);
    }
    draw();
  });
  for (const t of ['pointerup', 'pointercancel']) pad.addEventListener(t, e => { if (e.pointerId === now) now = null; });
  $('#pad-undo').addEventListener('click', () => { strokes.pop(); draw(); });
  $('#pad-clear').addEventListener('click', () => { strokes = []; draw(); });

  const SAYS = {
    422: 'That one looks a bit rude, so it stays off the wall. If we got it wrong, sorry! Try drawing it another way.',
    429: "That's a lot of doodles! Come back in an hour.",
    400: "That one didn't work. Try a simpler doodle."
  };
  send.addEventListener('click', async () => {
    if (length() < 60) { note.textContent = 'Draw a little more first.'; return; }
    busy = true; note.textContent = 'Having a look...'; draw();
    let code = 0;
    try { code = (await fetch('/api/doodles', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(strokes) })).status; } catch {}
    busy = false;
    if (code === 201) {
      const li = card(strokes, count++);
      list.prepend(li); empty();
      if (!reduced.matches) li.animate([{ transform: 'scale(1.7) rotate(14deg)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 420, easing: 'cubic-bezier(.34, 1.56, .64, 1)' });
      li.scrollIntoView({ block: 'nearest', behavior: reduced.matches ? 'instant' : 'smooth' });
      strokes = []; note.textContent = "It's up! Look for it on the wall.";
      nav.say('Ooh, I like that one');
    } else {
      note.textContent = SAYS[code] || "Couldn't reach the wall. Your doodle is still here, so try again.";
      if (code === 422) nav.say('Hey! This is a family wall');
    }
    draw();
  });
  draw();
})();
