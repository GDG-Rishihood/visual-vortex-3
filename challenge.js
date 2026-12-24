/* ------------------------------------------------------------------
   The challenge. A door with a PUSH sign and a pull handle goes
   through the six steps every team takes. Step 0 is the introduction.
------------------------------------------------------------------- */
(() => {
  const sec = $('#challenge'), stage = $('#ch-stage'), set = $('#ch-set'), door = $('#door');
  const g = $('#ch-paper').getContext('2d'), copy = $$('.ch-copy > li'), props = $$('.prop');
  const narrow = matchMedia('(max-width: 760px)');
  // [wall, floor] for each step; each new sheet slides in from the next side
  const SHEETS = [['#FF73B0', '#FED7D7'], ['#FF73B0', '#FED7D7'], ['#FFE69C', '#FFA700'], ['#C0F7BE', '#00E05A'], ['#1F87FC', '#00CDFF'], ['#FFA700', '#FFE69C'], ['#FFD200', '#FF8C00']];
  const INTRO = .17, STEP = (1 - INTRO) / 6;
  const nextStage = $('#challenge-short .brief-in');
  let W = 0, H = 0, S = 1, q = 0, went = 0, hold = 0, fresh = true, now = 0, d = 240, step = -1, x = 0, y = 0;

  function measure() {
    W = stage.clientWidth; H = stage.clientHeight;
    S = Math.min(devicePixelRatio || 1, 1.5);
    g.canvas.width = W * S; g.canvas.height = H * S;
    d = narrow.matches ? Math.min(W * .36, H * .19) : Math.min(W * .17, H * .29);
    x = W * (narrow.matches ? .5 : .69); y = H * (narrow.matches ? .91 : .85);
    stage.style.setProperty('--d', d + 'px'); stage.style.setProperty('--x', x + 'px'); stage.style.setProperty('--y', y + 'px');
  }

  /* One coloured room, arriving behind a wavy cut edge. side: 0 bottom, 1 right, 2 left */
  function room(i, e, side) {
    const long = side ? H : W, reach = side ? W : H, wob = 34;
    const at = (1 - e) * (reach + wob * 2) - wob;
    const path = shift => {
      g.beginPath();
      for (let k = 0; k <= 40; k++) {
        const u = k / 40 * long, v = at - shift + Math.sin(k * .42 + i * 2 + now * .0012) * wob * .6 + Math.sin(k * .9 - now * .0009) * wob * .3;
        side === 0 ? g.lineTo(u, v) : g.lineTo(side === 1 ? v : W - v, u);
      }
      if (side === 0) { g.lineTo(W, H + 99); g.lineTo(0, H + 99); }
      else { const far = side === 1 ? W + 99 : -99; g.lineTo(far, H); g.lineTo(far, 0); }
      g.closePath();
    };
    g.save();
    if (e < 1) {
      for (let k = 7; k > 0; k--) { path(k * 3); g.fillStyle = 'rgba(40,0,20,.04)'; g.fill(); }
      path(0); g.clip();
    }
    g.fillStyle = SHEETS[i][0]; g.fillRect(0, 0, W, H);
    if (i === 6) rays();
    g.fillStyle = SHEETS[i][1]; g.fillRect(0, y, W, H - y);
    g.fillStyle = '#000'; g.fillRect(0, y - 2, W, 4);
    g.restore();
  }

  function rays() {
    const cy = y - d, R = Math.hypot(W, H);
    g.fillStyle = '#FFE69C';
    for (let k = 0; k < 12; k++) {
      const a = k / 12 * Math.PI * 2 + now * .00012;
      g.beginPath(); g.moveTo(x, cy); g.lineTo(x + Math.cos(a) * R, cy + Math.sin(a) * R); g.lineTo(x + Math.cos(a + .26) * R, cy + Math.sin(a + .26) * R); g.fill();
    }
  }

  function confetti() {
    const COL = ['#FF73B0', '#1F87FC', '#00E05A', '#FE2B27', '#fff', '#00CDFF'];
    g.lineWidth = 2.5; g.strokeStyle = '#000'; g.lineJoin = 'round';
    for (let k = 0; k < (narrow.matches ? 18 : 34); k++) {
      const t = (now * .00007 * (1 + k % 5 * .16) + k * .137) % 1, a = now * .0016 + k * 2, s = 9 + k % 3 * 3;
      const cx0 = (k * .618 % 1) * W + Math.sin(now * .001 + k) * 22, cy0 = t * (H + 60) - 30;
      g.beginPath();
      for (const [turn, far] of [[0, 1], [2.3, .8], [3.9, 1.1]]) g.lineTo(cx0 + Math.cos(a + turn) * s * far, cy0 + Math.sin(a + turn) * s * far * Math.cos(a * .7));
      g.closePath(); g.fillStyle = COL[k % 6]; g.fill(); g.stroke();
    }
  }

  function render() {
    const s = (q - INTRO) / STEP; // 0 to 6 across the six steps
    g.setTransform(S, 0, 0, S, 0, 0); g.clearRect(0, 0, W, H);
    // the newest sheet that fully covers the screen hides everything under it
    const come = i => i === 0 ? inOut(seg(q, 0, .085)) : inOut(seg(s, i - 1 - .16, i - 1 + .08));
    let base = 0; for (let i = 2; i <= 6; i++) if (come(i) === 1) base = i;
    if (come(0) > 0) for (let i = base; i <= 6; i++) if (i !== 1 && come(i) > 0) room(i, come(i), i ? 1 + i % 2 : 0);

    const fall = seg(q, .07, .105), hop = Math.sin(seg(q, .105, .125) * Math.PI) * d * .12;
    set.style.visibility = fall > 0 ? 'visible' : 'hidden';
    set.style.transform = `translateY(${-(1 - fall * fall) * H * 1.1 - hop}px) rotate(${(1 - fall) * 14 - hop * .1}deg)`;

    const next = s < 0 ? 0 : Math.min(6, Math.floor(s) + 1);
    if (next !== step) {
      step = next; stage.dataset.step = step;
      door.classList.toggle('open', step === 6); door.classList.remove('bonk');
      door.setAttribute('aria-label', step < 5 ? 'Push the door' : 'Push the redesigned door');
    }
    walkThrough();
    const f = s - Math.floor(s), quiet = hold > .03 || step < 6 && s > 0 && f > .86;
    copy.forEach((el, i) => el.classList.toggle('on', i === step && !quiet && (i > 0 ? s > i - 1 + .02 : q > .075 && s < -.06)));
    props.forEach(el => el.classList.toggle('on', +el.dataset.in === step && !quiet && s > step - 1 + .05));
    if (step === 6) confetti();
  }

  /* After the pitch the camera goes through the doorway, and the six steps in short are what you see inside it */
  function walkThrough() {
    door.classList.toggle('wide', hold > .01);
    g.canvas.style.transform = '';
    if (hold <= 0) { nextStage.style.clipPath = 'inset(50%)'; return; }
    if (hold >= .92) { nextStage.style.clipPath = 'none'; set.style.visibility = 'hidden'; return; }
    const t = hold / .92, e = t * t * (3 - 2 * t), z = Math.exp(e * Math.log(Math.max(W / d, H / d / 1.9) * 1.25));
    const px = x, py = y - d * .95, mx0 = lerp(px, W / 2, e), my0 = lerp(py, H / 2, e);
    g.canvas.style.transform = `translate(${mx0 - px * z}px, ${my0 - py * z}px) scale(${z})`;
    set.style.transform = `translate(${mx0 - x}px, ${my0 + d * .95 * z - y}px) scale(${z})`;
    const half = (d / 2 - 8) * z, left = mx0 - half + half * 2 * .42 * (1 - seg(hold, 0, .3));
    nextStage.style.clipPath = `inset(${Math.max(0, my0 - (d * .95 - 8) * z)}px ${Math.max(0, W - mx0 - half)}px ${Math.max(0, H - my0 - d * .95 * z) + nextStage.offsetHeight - H}px ${Math.max(0, left)}px)`;
  }

  door.addEventListener('click', () => {
    if (step >= 5) { door.classList.toggle('open'); return; }
    door.classList.remove('bonk'); void door.offsetWidth; door.classList.add('bonk');
  });

  window.challengeFrame = (time, k) => {
    const r = travel(sec), span = r.height - 2 * innerHeight;
    if (!near(sec)) { fresh = true; nextStage.style.clipPath = r.bottom <= 0 ? 'none' : 'inset(50%)'; return; }
    went = fresh ? r.at : lerp(went, r.at, k); fresh = false; now = time;
    q = clamp(went / span); hold = clamp((went - span) / innerHeight);
    render();
  };

  function begin() { fresh = true; if (reduced.matches) nextStage.removeAttribute('style'); else measure(); }
  addEventListener('resize', begin);
  reduced.addEventListener('change', begin);
  begin();
  // for checking a single moment while testing: challengeAt(0.45)
  window.challengeAt = (v, time = 4000, h = 0) => { q = v; hold = h; now = time; render(); };
})();
