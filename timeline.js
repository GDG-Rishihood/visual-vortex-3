/* ------------------------------------------------------------------
   Timeline. Seven sheets on a pad; scrolling tears them off one by
   one. The last tear uncovers the dates in short, already lying underneath.
------------------------------------------------------------------- */
(() => {
  const stage = $('#time-stage'), sheets = $$('.sheet'), binder = $('#binder'), title = $('#time-title');
  // how long each sheet stays, in screens. They add up to 7.
  const STAY = [1.2, 1.2, .45, .45, 1.2, 1.2, 1.3];
  let end = 1; const ends = STAY.map(s => end += s);

  // a ragged top edge, different for every sheet
  sheets.forEach((el, i) => {
    const pts = [];
    for (let n = 0; n <= 44; n++) pts.push(`${n / 44 * 100}% ${(Math.abs(Math.sin(n * 7.3 + i * 3.1)) * 13).toFixed(1)}px`);
    el.dataset.torn = `polygon(${pts.join(',')}, 100% 100%, 0 100%)`;
    el.style.zIndex = sheets.length - i;
  });

  function render(u) {
    const W = stage.clientWidth, H = stage.clientHeight;
    // the pad swings down from above
    const inn = seg(u, .05, .8), drop = 1 - Math.pow(1 - inn, 3), lift = inOut(seg(u, 8.5, 8.95));
    stage.style.visibility = u > .05 && u < 8.96 ? 'visible' : 'hidden';
    const y = -(1 - drop) * (H + 60);
    binder.style.transform = `translateY(${y - lift * 120}px)`;
    title.style.transform = `translateY(${y - lift * 220}px)`;
    const top = ends.findIndex((e, i) => u < (i === 6 ? 8.1 : e - .12));
    sheets.forEach((el, i) => {
      const long = STAY[i] < 1 ? .3 : .42;
      const t = i === 6 ? seg(u, 8.05, 8.8) : seg(u, ends[i] - long, ends[i]);
      const dir = i % 2 ? -1 : 1;
      // first one corner gives, then the whole sheet drops away
      const give = Math.sin(clamp(t / .35) * Math.PI / 2), fall = Math.pow(seg(t, .22, 1), 2);
      const seen = t < 1 && (i === 0 || u > ends[i - 1] - .5);
      el.style.visibility = seen ? 'inherit' : 'hidden';
      if (!seen) return;
      el.style.clipPath = t > 0 ? el.dataset.torn : '';
      el.style.transformOrigin = dir > 0 ? '100% 0' : '0 0';
      el.style.transform = `translate(${dir * fall * W * -.16}px, ${y + fall * (H * 1.25 + W * .3)}px) rotate(${dir * (give * -3.5 - fall * 24)}deg)`;
      el.classList.toggle('on', i === top && u > .74 || t > 0);
    });
  }

  pinned($('#timeline'), 10, render);
  reduced.addEventListener('change', () => { if (reduced.matches) [stage, binder, title, ...sheets].forEach(el => ['transform', 'visibility', 'clipPath'].forEach(p => { el.style[p] = ''; })); });
  window.timeAt = render;
})();
