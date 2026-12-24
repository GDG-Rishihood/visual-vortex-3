/* ------------------------------------------------------------------
   Last edition. Prints sit on a spiral where each one is smaller and
   turned further than the one before, so the camera can fall inward
   for ever. c is the print in focus: 0 is the first, N the centre.
------------------------------------------------------------------- */
(() => {
  const last = $('#last'), stage = $('#last-stage'), title = $('#last-title'), core = $('#core');
  const g = $('#swirl').getContext('2d'), prints = $$('.print').map(el => ({ el, w: 0, h: 0 }));
  const narrow = matchMedia('(max-width: 760px)');
  const out = t => 1 - Math.pow(1 - t, 3);
  const N = prints.length, SHRINK = .66, TURN = 1.12;
  const ARMS = ['#00CDFF', '#1F87FC', '#B8EEF9', '#00CDFF', '#1F87FC', '#FFE69C'];
  let W = 0, H = 0, S = 1, q = 0, fresh = true, now = 0, cw = 0, ch = 0;

  function measure() {
    W = stage.clientWidth; H = stage.clientHeight;
    S = Math.min(devicePixelRatio || 1, 1.5);
    g.canvas.width = W * S; g.canvas.height = H * S;
    for (const b of prints) {
      const tall = b.el.classList.contains('tall');
      const wide = narrow.matches ? W * (tall ? .66 : .86) : Math.min(W * .6, H * 1.02) * (tall ? .52 : 1);
      b.el.style.setProperty('--w', wide + 'px');
      b.w = b.el.offsetWidth; b.h = b.el.offsetHeight;
    }
    cw = core.offsetWidth; ch = core.offsetHeight;
  }

  /* Cut-paper spiral arms, opened through a wavy hole at the start */
  function swirl(open, x0, y0, spin) {
    g.setTransform(S, 0, 0, S, 0, 0); g.clearRect(0, 0, W, H);
    if (open <= 0) return;
    const far = Math.hypot(Math.max(x0, W - x0), Math.max(y0, H - y0)) + 20, n = ARMS.length, steps = 48;
    const hole = grow => {
      g.beginPath();
      for (let k = 0; k <= 80; k++) {
        const a = k / 80 * Math.PI * 2, r = far * 1.12 * open * grow * (1 + .055 * Math.sin(5 * a + now * .0009) + .03 * Math.sin(8 * a - now * .0007));
        g.lineTo(x0 + Math.cos(a) * r, y0 + Math.sin(a) * r);
      }
      g.closePath();
    };
    g.save();
    if (open < 1) {
      for (let k = 6; k > 0; k--) { hole(1 + k * .007); g.fillStyle = 'rgba(0,30,50,.05)'; g.fill(); }
      hole(1); g.clip();
    }
    g.fillStyle = ARMS[0]; g.fillRect(0, 0, W, H);
    const edge = (j, k, back) => {
      const r = 6 * Math.pow(far / 6, k / steps);
      const a = j / n * Math.PI * 2 + spin + Math.log(r) * .95 + Math.sin(k * .6 + j * 2) * .05 - Math.min(.08, back / r);
      g.lineTo(x0 + Math.cos(a) * r, y0 + Math.sin(a) * r);
    };
    const arm = (j, back, color) => {
      g.beginPath(); g.moveTo(x0, y0);
      for (let k = 0; k <= steps; k++) edge(j, k, back);
      // close along the outside so no gap shows between two edge points
      const a0 = j / n * Math.PI * 2 + spin + Math.log(far) * .95 - back / far;
      for (let k = 0; k <= 6; k++) { const a = a0 + (Math.PI * 2 / n + .12) * k / 6; g.lineTo(x0 + Math.cos(a) * far * 1.2, y0 + Math.sin(a) * far * 1.2); }
      for (let k = steps; k >= 0; k--) edge(j + 1, k, -4);
      g.closePath(); g.fillStyle = color; g.fill();
    };
    for (let j = 0; j < n; j++) {
      for (let k = 6; k > 0; k--) arm(j, k * 3, 'rgba(0,20,60,.045)');
      arm(j, 0, ARMS[j]);
    }
    g.restore();
  }

  // captions ride on a layer of their own, so the next photo can never cover one
  const layer = document.createElement('div');
  layer.className = 'caps'; layer.setAttribute('aria-hidden', 'true');
  prints.forEach(b => {
    b.cap = document.createElement('div'); b.cap.className = 'cap';
    b.cap.append(b.el.querySelector('p').cloneNode(true)); layer.append(b.cap);
  });
  stage.append(layer);

  function render() {
    // opening view, then one stop per print, then the centre
    const s = seg(q, .17, .87) * (N - 1), i = Math.min(N - 2, Math.floor(s)), f = s - i;
    const stop = i + lerp(f, inOut(f), .8), fall = inOut(seg(q, .87, .965));
    const arrive = inOut(seg(q, .1, .17));
    const c = stop + fall * 4.6;
    const mid = Math.max(1 - arrive, fall); // 1: the spiral's centre sits mid-screen
    // where the focused print sits, and how far the spiral's centre is from it
    const R = narrow.matches ? H * .43 : Math.min(W * .47, H * .82), A = narrow.matches ? -1.75 : Math.PI + .42;
    const fx = W * (narrow.matches ? .5 : .43), fy = H * (narrow.matches ? .4 : .47);
    const x0 = lerp(fx - Math.cos(A) * R, W / 2, mid) - cx * 14, y0 = lerp(fy - Math.sin(A) * R, H / 2, mid) - cy * 10;

    swirl(Math.pow(seg(q, 0, .085), 1.5), x0, y0, -c * .55 - q * 5 - now * .00005);

    const shown = seg(q, .042, .094);
    prints.forEach(({ el, cap, w, h }, k) => {
      const d = k - c, deep = Math.pow(SHRINK, d);
      // at first the prints circle the title; then the ring winds up into the spiral
      const pop = out(clamp(shown * 2.4 - k * .14)), ring = (narrow.matches ? .4 : .3) * Math.pow(.98, k) * pop;
      const a = lerp(A + k / N * Math.PI * 2 + (seg(q, 0, .17) - 1) * 1.3, A + TURN * d, arrive), z = lerp(ring, deep, arrive);
      const x = x0 + Math.cos(a) * lerp(W * (narrow.matches ? .36 : .39) * pop, R * deep, arrive);
      const y = y0 + Math.sin(a) * lerp(H * .37 * pop, R * deep, arrive);
      const r = lerp((k * 47 % 25) - 12 + (1 - pop) * 200, TURN * d * 57.3 * .62, arrive) + (k % 2 ? 2 : -2);
      const reach = Math.hypot(w, h) / 2 * z;
      const seen = z > .02 && z < 5 && x + reach > 0 && x - reach < W && y + reach > 0 && y - reach < H;
      el.style.visibility = seen ? 'visible' : 'hidden';
      if (seen) el.style.transform = `translate(${x - w / 2}px, ${y - h / 2}px) rotate(${r}deg) scale(${z})`;
      const on = q > .14 && q < .89 && Math.abs(d) < .3;
      el.classList.toggle('on', on); cap.classList.toggle('on', on);
      cap.style.cssText = `width:${w}px;height:${h}px;transform:${el.style.transform}`;
    });

    title.classList.toggle('on', q > .062 && q < .115);
    const grow = inOut(seg(q, .885, .965));
    core.style.visibility = grow > 0 ? 'visible' : 'hidden';
    core.style.transform = `translate(${x0 - cw / 2}px, ${y0 - ch / 2}px) rotate(${(1 - grow) * -160 - 1.5}deg) scale(${Math.min(1, (H - 96) / ch) * grow})`;
  }

  let asked = false;
  window.lastFrame = (time, k) => {
    // fetch the photos while the visitor is still a scene away
    if (!asked && near($('#join'))) { asked = true; $$('.print img').forEach(i => { i.loading = 'eager'; }); }
    if (!near(last)) { fresh = true; return; }
    // the last screen holds still while the next scene slides over it
    const r = last.getBoundingClientRect(), to = clamp(-r.top / (r.height - 2 * innerHeight));
    q = fresh ? to : lerp(q, to, k); fresh = false; now = time;
    render();
  };

  function begin() {
    fresh = true;
    if (reduced.matches) [core, ...prints.map(b => b.el)].forEach(el => el.removeAttribute('style'));
    else measure();
  }
  addEventListener('resize', () => { if (!reduced.matches) measure(); });
  reduced.addEventListener('change', begin);
  document.fonts.ready.then(begin);
  begin();
  // for checking a single moment while testing: lastAt(0.45)
  window.lastAt = (v, time = 4000) => { q = v; now = time; render(); };
})();
