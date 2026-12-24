/* ------------------------------------------------------------------
   About, as one continuous scene. q runs 0 to 1 over the section:
   sea rises, broken interfaces fall in, the sea turns into a
   whirlpool, they come back out repaired, the hosts sail in.
------------------------------------------------------------------- */
(() => {
  const about = $('#about'), stage = $('#sea-stage'), fig = $('#fig'), figText = $('#fig-text'), bitsBox = $('#bits');
  const back = $('#sea-back').getContext('2d'), front = $('#sea-front').getContext('2d');
  const words = $$('.says > *'), boats = $$('.boat'), hosts = $$('.host');
  const narrow = matchMedia('(max-width: 760px)');
  const SEA = ['#FFE69C', '#FFD200', '#FFA700', '#FF8C00'];
  const RINGS = ['#FF8C00', '#FFA700', '#FFD200', '#FFE69C', '#FED7D7', '#FF73B0', '#FE2B27', '#1F87FC', '#00CDFF'];
  // where each bit floats, how it leans, and its place in the whirlpool
  const FLOAT = [[.13, -9], [.83, 7], [.25, 12], [.665, -12], [.71, 10], [.91, -7], [.545, -5], [.385, 7], [.42, 4]];
  const FLOAT_S = [[.27, -9], [.74, 8], [.2, 12], [.88, -10], [.55, 10], [.12, -7], [.68, -5], [.42, 8], [.55, 4]];
  const FAR = [0, 3, 5, 8]; // these ride the wave behind
  const smooth = (a, b) => { const t = seg(q, a, b); return t * t * (3 - 2 * t); };
  const out = t => 1 - Math.pow(1 - t, 3);
  let W = 0, H = 0, S = 1, q = 0, fresh = true, now = 0, level = 0, swell = 0, sx = 0, figY = 0, figFit = 1;

  const bits = $$('.bit').map((el, i) => ({ el, i, slot: el.dataset.to ? $(`[data-slot=${el.dataset.to}]`) : null, tx: 0, ty: 0, w: 0, h: 0 }));

  // "Two days in the vortex." is cut into letters so the whirlpool can take them one at a time
  const drain = $('#drain'), letters = [];
  {
    const read = document.createElement('span'), show = document.createElement('span');
    read.className = 'drain-read'; read.textContent = drain.textContent.replace(/\s+/g, ' ');
    show.setAttribute('aria-hidden', 'true');
    for (const node of [...drain.childNodes]) {
      if (node.nodeType !== 3) { show.append(node); continue; }
      for (const ch of node.textContent) {
        if (!ch.trim()) { show.append(' '); continue; }
        const el = document.createElement('span');
        el.className = 'drain-l'; el.textContent = el.dataset.l = ch;
        show.append(el); letters.push({ el, x: 0, y: 0 });
      }
    }
    drain.replaceChildren(read, show);
  }

  function measure() {
    W = stage.clientWidth; H = stage.clientHeight;
    S = Math.min(devicePixelRatio || 1, 1.5);
    for (const c of [back, front]) { c.canvas.width = W * S; c.canvas.height = H * S; }
    // the screen sits between the headline and the water; shrink it only if it must
    const say = words[3], top = 84 + 72 + say.offsetHeight + 26, room = H * .84 - top;
    figFit = Math.min(1, room / fig.offsetHeight);
    figY = top + Math.max(0, (room - fig.offsetHeight) * .4);
    for (const l of letters) {
      l.x = l.el.offsetWidth / 2; l.y = l.el.offsetHeight / 2;
      for (let p = l.el; p && p !== stage; p = p.offsetParent) { l.x += p.offsetLeft; l.y += p.offsetTop; }
    }
    const left = fig.offsetLeft, border = 4;
    for (const b of bits) {
      if (!b.slot) { b.w = b.el.offsetWidth; b.h = b.el.offsetHeight; continue; }
      b.w = b.slot.offsetWidth; b.h = b.slot.offsetHeight;
      b.el.style.width = b.w + 'px'; b.el.style.height = b.h + 'px';
      const x = b.slot.offsetLeft + border + b.w / 2 - fig.offsetWidth / 2, y = b.slot.offsetTop + border + b.h / 2;
      b.tx = left + fig.offsetWidth / 2 + x * figFit; b.ty = figY + y * figFit;
    }
  }

  /* Height of the water in one layer. It lifts under the pointer. */
  function wave(i, x) {
    const u = x / Math.max(700, W), t = now * .001;
    const amp = Math.min(H * .028, 26) * (1 - i * .08);
    const lift = swell * Math.exp(-Math.pow((x - sx) / (W * .13), 2)) * (30 - i * 5);
    return level + i * H * .058
      + Math.sin(u * 9 + t * (.8 + i * .17) + i * 1.9) * amp
      + Math.sin(u * 17 - t * (.55 + i * .1) + i) * amp * .45 - lift;
  }

  function sheet(c, i, shift, color) {
    c.beginPath(); c.moveTo(0, H + 2);
    for (let x = 0; x <= W + 24; x += 24) c.lineTo(x, wave(i, x) - shift);
    c.lineTo(W + 24, H + 2); c.closePath();
    c.fillStyle = color; c.fill();
  }

  function sea(c, layers) {
    for (const i of layers) {
      if (level + i * H * .058 > H + 60) continue;
      for (let k = 6; k > 0; k--) sheet(c, i, k * 2.4, 'rgba(60,20,0,.035)');
      sheet(c, i, 0, SEA[i]);
      // loose brush strokes that travel with the water
      c.beginPath();
      for (let x = 0; x <= W + 24; x += 24) c.lineTo(x, wave(i, x) + 17 + Math.sin(x * .021 + i) * 3);
      c.setLineDash([64, 46, 18, 150, 100, 210]); c.lineDashOffset = -now * .012 * (i + 1) - i * 170 - q * 900;
      c.lineCap = "round"; c.lineWidth = 5; c.strokeStyle = "rgba(255,255,255,.62)"; c.stroke(); c.setLineDash([]);
    }
  }

  /* Paper drops thrown up where something hits or leaves the water */
  function splash(x, y, t, seed) {
    if (t <= 0 || t >= 1) return;
    for (let k = 0; k < 9; k++) {
      const vx = (k - 4) * 21 + Math.sin(seed * 7 + k * 5) * 14, vy = 120 + Math.sin(seed * 3 + k * 9) * 52;
      const px = x + vx * t, py = y - vy * 4 * t * (1 - t) + 30 * t, size = (k % 2 ? 15 : 11) * (1 - t * .4), a = k + t * 6;
      front.beginPath();
      for (const [turn, far] of [[0, 1], [2.3, .8], [3.9, 1.1]]) front.lineTo(px + Math.cos(a + turn) * size * far, py + Math.sin(a + turn) * size * far);
      front.closePath(); front.lineJoin = "round";
      front.fillStyle = SEA[k % 3]; front.fill(); front.lineWidth = 3; front.strokeStyle = "#000"; front.stroke();
    }
  }

  function whirl(c, open) {
    const R = Math.hypot(W, H) * .5, n = RINGS.length;
    c.fillStyle = '#000'; c.fillRect(0, 0, W, H);
    for (let i = n - 1; i >= 0; i--) {
      const o = out(clamp(open * 1.5 - i * .055));
      const r = R * .8 * Math.pow(.79, i) * o;
      const turn = now * .00055 * (1 + i * .16) + q * 16 + i * .42;
      const ring = (grow, drop, color) => {
        c.beginPath(); c.rect(0, 0, W, H);
        for (let k = 0; k <= 90; k++) {
          const a = k / 90 * Math.PI * 2;
          const m = r * grow * (1 + .06 * Math.sin(4 * (a - turn)) + .03 * Math.sin(7 * (a - turn) + i));
          const x = W / 2 + Math.cos(a) * m, y = H * .56 + Math.sin(a) * m * (narrow.matches ? 1 : .72) + drop + i * i * .5;
          k ? c.lineTo(x, y) : c.moveTo(x, y);
        }
        c.closePath(); c.fillStyle = color; c.fill('evenodd');
      };
      if (r > 2) for (let k = 6; k > 0; k--) ring(1 - k * .009, 2 + k * 2, 'rgba(50,10,0,.045)');
      ring(1, 0, RINGS[i]);
    }
  }

  function placeBit(b) {
    const { i, el } = b, f = (narrow.matches ? FLOAT_S : FLOAT)[i], t = now * .001;
    const small = narrow.matches ? .8 : 1;
    let x, y, r, s = small;
    const drop = seg(q, .07 + i * .009, .145 + i * .009);
    const far = FAR.includes(i), row = far ? 0 : 1;
    const fx = f[0] * W + Math.sin(t * .5 + i * 2) * 12, fy = wave(row, fx) - (far ? 20 : -6);
    const slope = Math.atan2(wave(row, fx + 40) - wave(row, fx - 40), 80) * 57.3;
    // fall, dip under, and bob back up
    const land = drop < 1 ? lerp(-H * .7, 0, drop * drop) : Math.sin(clamp(seg(q, .145 + i * .009, .185 + i * .009)) * Math.PI) * 34;
    x = fx; y = fy + land; r = f[1] + slope * .8 + (1 - drop) * (i % 2 ? 200 : -200);
    // caught by the whirlpool: join the orbit, then spiral in
    const join = smooth(.285, .39), fall = Math.pow(seg(q, .4 + i * .009, .475 + i * .009), 1.6);
    if (join > 0) {
      const a = i / bits.length * Math.PI * 2 + join * 1.6 + fall * 7 + t * .35;
      const orbit = Math.min(W * (narrow.matches ? .4 : .36), H * .44) * (1 - fall);
      const ox = W / 2 + Math.cos(a) * orbit, oy = H * .57 + Math.sin(a) * orbit * (narrow.matches ? 1 : .72);
      x = lerp(x, ox, join); y = lerp(y, oy, join); r += join * 40 + fall * 420; s = small * (1 - fall);
    }
    const fixed = q > .53;
    if (fixed && !b.slot) s = 0;
    if (fixed && b.slot) {
      // leap out of the water, repaired, and snap into place
      const l = seg(q, .575 + i * .022, .655 + i * .022), e = l * l * (3 - 2 * l);
      const x0 = W * (.16 + i * .17), y0 = level + H * .16;
      x = lerp(x0, b.tx, e); y = lerp(y0, b.ty, e) - Math.sin(l * Math.PI) * H * .2 + exit();
      r = (1 - e) * (i % 2 ? 300 : -300);
      s = lerp(.75, figFit, e) + Math.sin(clamp((l - .85) / .15) * Math.PI) * .12;
    }
    el.classList.toggle('ok', fixed);
    el.style.visibility = s < .02 || drop === 0 ? 'hidden' : 'visible';
    el.style.transform = `translate(${x - b.w / 2}px, ${y - b.h / 2}px) rotate(${r}deg) scale(${s})`;
  }

  /* The last letter is caught first and the rest follow it round and down */
  function placeLetter(l, i) {
    const t = seg(q, .455 + (letters.length - 1 - i) * .0012, .497 + (letters.length - 1 - i) * .0012);
    l.el.style.visibility = t < 1 ? '' : 'hidden';
    if (t <= 0 || t >= 1) { l.el.style.transform = ''; return; }
    const e = Math.pow(t, 1.7), flat = narrow.matches ? 1 : .72, cx = W / 2, cy = H * .565;
    const dx = l.x - cx, dy = (l.y - cy) / flat, turn = e * 6.5;
    const a = Math.atan2(dy, dx) + turn, far = Math.hypot(dx, dy);
    // on phones, tuck in before swinging past the edge
    const r = lerp(far, Math.min(far, W * .43), clamp(turn / .7)) * (1 - e);
    l.el.style.transform = `translate(${cx + Math.cos(a) * r - l.x}px, ${cy + Math.sin(a) * r * flat - l.y}px) rotate(${turn}rad) scale(${1 - e * .92})`;
  }

  const exit = () => -Math.pow(seg(q, .785, .85), 2) * H * 1.1;

  function render() {
    // sea level through the scene, as a share of the screen
    level = H * (1.14 - smooth(0, .12) * .52 - smooth(.285, .385) * .97 + smooth(.535, .61) * 1.13 - smooth(.8, .87) * .3);
    for (const c of [back, front]) { c.setTransform(S, 0, 0, S, 0, 0); c.clearRect(0, 0, W, H); }
    const open = smooth(.375, .44) - smooth(.485, .53);
    if (q > .384 && q < .536) whirl(front, open);
    else { sea(back, [0, 1]); sea(front, [2, 3]);
      bits.forEach(({ i, slot }) => {
        const x = (narrow.matches ? FLOAT_S : FLOAT)[i][0] * W;
        splash(x, wave(FAR.includes(i) ? 0 : 1, x), seg(q, .141 + i * .009, .178 + i * .009), i);
        if (slot) { const x0 = W * (.16 + i * .17); splash(x0, wave(1, x0), seg(q, .578 + i * .022, .62 + i * .022), i + 4); }
      });
    }

    // in the whirlpool the bits ride on top; otherwise they sit half in the water
    bitsBox.classList.toggle('top', q > .3 && q < .54 || q > .64);
    bits.forEach(placeBit);
    letters.forEach(placeLetter);

    const show = smooth(.565, .605);
    fig.style.visibility = show > 0 && q < .86 ? 'visible' : 'hidden';
    fig.style.transformOrigin = '50% 0';
    fig.style.transform = `translateY(${figY + exit()}px) scale(${figFit * lerp(.6, 1, out(show))})`;
    fig.style.opacity = clamp(show * 4);
    figText.style.clipPath = `inset(0 0 ${(1 - seg(q, .66, .72)) * 100}% 0)`;
    fig.classList.toggle('stamped', q > .738);

    for (const w of words) w.classList.toggle('on', q >= +w.dataset.from && q < +w.dataset.until);

    // boats: side by side on wide screens, one after the other on phones
    boats.forEach((el, i) => {
      const dir = i ? 1 : -1, w = el.offsetWidth, h = el.offsetHeight;
      const inn = narrow.matches ? out(i ? seg(q, .925, .965) : seg(q, .825, .875)) : out(seg(q, .82 + i * .025, .9 + i * .025));
      const away = narrow.matches && !i ? Math.pow(seg(q, .9, .94), 2) : 0;
      const home = narrow.matches ? .5 : i ? .72 : .28;
      const x = (home + dir * (1 - inn) * .85 + away * .95) * W, y = wave(1, x) + 44;
      const tilt = Math.atan2(wave(1, x + 70) - wave(1, x - 70), 140) * 57.3 + dir * (1 - inn) * -8;
      el.style.visibility = inn > 0 && away < 1 ? 'visible' : 'hidden';
      el.style.transform = `translate(${x - w / 2}px, ${y - h}px) rotate(${tilt}deg)`;
      hosts[i].classList.toggle('on', narrow.matches ? (i ? q > .945 : q > .855 && q < .905) : q > .88 + i * .025);
    });
  }

  window.aboutFrame = (time, k) => {
    if (!near(about)) { fresh = true; return; }
    // the last screen of the section holds still while the next scene opens over it
    const r = about.getBoundingClientRect(), to = clamp(-r.top / (r.height - 2 * innerHeight));
    q = fresh ? to : lerp(q, to, k); fresh = false; now = time;
    const want = mx * W / 2 + W / 2;
    sx = lerp(sx, want, k * .6);
    swell = lerp(swell, clamp(Math.abs(want - sx) / 60 + .35) * (moved ? 1 : 0), k * .4);
    render();
  };
  let moved = false;
  addEventListener('pointermove', e => { if (e.pointerType === 'mouse') moved = true; });

  function begin() {
    for (const b of bits) if (b.slot) {
      b.el.removeAttribute('style'); b.el.classList.remove('ok');
      reduced.matches ? b.slot.append(b.el) : bitsBox.children[b.i] !== b.el && bitsBox.insertBefore(b.el, bitsBox.children[b.i] || null);
    }
    fresh = true;
    if (reduced.matches) { fig.removeAttribute('style'); figText.removeAttribute('style'); } else measure();
  }
  addEventListener('resize', () => { if (!reduced.matches) measure(); });
  reduced.addEventListener('change', begin);
  document.fonts.ready.then(() => { if (!reduced.matches) measure(); });
  begin();
  // for checking a single moment while testing: seaAt(0.45)
  window.seaAt = (v, time = 4000) => { q = v; now = time; render(); return bits.map(b => b.el.style.transform); };
})();
