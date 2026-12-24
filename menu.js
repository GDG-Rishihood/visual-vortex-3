/* ------------------------------------------------------------------
   Menu and footer. The strips cover the page, the page jumps while it
   is hidden, and the strips leave again.
------------------------------------------------------------------- */
(() => {
  const btn = $('#menu-btn'), menu = $('#menu'), links = $$('#menu nav a');
  // scenes open a little after their section starts: how many screens in is the first full view
  const LAND = { about: 1.45, challenge: 1.2, join: .2, last: .86, timeline: 1.4, rules: .4 };
  const wait = ms => new Promise(r => setTimeout(r, reduced.matches ? 0 : ms));
  const top = id => id === 'top' ? 0 : id.endsWith('-short') ? $('#' + id).getBoundingClientRect().top + scrollY + (!reduced.matches && $('#' + id).matches('.uncovered') ? innerHeight : 0) : $('#' + id).getBoundingClientRect().top + scrollY + (reduced.matches ? 0 : (LAND[id] || 0) * innerHeight);
  const known = id => id === 'top' || briefs.some(el => el.id === id) || links.some(a => !a.hidden && a.hash === '#' + id);

  const photos = () => $$('.print img').forEach(img => { img.loading = 'eager'; });

  function jump(id) {
    if (id === 'last') photos();
    scrollTo({ top: Math.ceil(top(id)), behavior: 'instant' });
    history.replaceState(null, '', id === 'top' ? location.pathname + location.search : '#' + id);
    const el = id === 'top' ? $('main') : $('#' + id);
    el.tabIndex = -1; el.focus({ preventScroll: true });
  }

  // the section you are in: the last one whose first full view has been reached
  const here = () => (scrollY + innerHeight >= root.scrollHeight - 4 ? links.at(-1) : links.filter(a => !a.hidden && top(a.hash.slice(1)) - innerHeight * .6 <= scrollY).pop())?.hash.slice(1);
  window.nav = { jump, here };

  links.forEach((a, i) => a.style.setProperty('--i', i));
  btn.hidden = false;

  btn.addEventListener('click', () => {
    const at = here();
    links.forEach(a => a.hash === '#' + at ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
    photos();
    menu.showModal();
    root.style.overflow = 'hidden';
    menu.offsetWidth; menu.classList.add('in');
  });

  let leaving = false;
  async function close(id) {
    if (leaving) return;
    leaving = true;
    // a fast tap can arrive while the strips are still sliding in
    if (id) { await wait(120); await Promise.all(menu.getAnimations({ subtree: true }).map(a => a.finished.catch(() => {}))); }
    root.style.overflow = '';
    if (id) { jump(id); await wait(90); }
    menu.classList.remove('in');
    await wait(560);
    menu.close();
    if (id) (id === 'top' ? $('main') : $('#' + id)).focus({ preventScroll: true });
    leaving = false;
  }
  menu.addEventListener('cancel', e => { e.preventDefault(); close(); });
  menu.addEventListener('close', () => { root.style.overflow = ''; menu.classList.remove('in'); });
  $('#menu-close').addEventListener('click', () => close());
  $$('#menu a').forEach(a => a.addEventListener('click', e => {
    if (e.metaKey || e.ctrlKey) return;
    e.preventDefault(); close(a.hash.slice(1));
  }));

  // links shared with a section in them open on that scene
  const fromHash = () => { const id = location.hash.slice(1); if (id && known(id)) jump(id); };
  addEventListener('hashchange', fromHash);
  if (location.hash) (document.readyState === 'complete' ? fromHash() : addEventListener('load', () => setTimeout(fromHash, 60)));

  /* Footer: paper rings that turn as you scroll, like the ones at the top of the site */
  const well = $('#well'), COLORS = ['#FFE69C', '#FFA700', '#FF73B0', '#1F87FC', '#00CDFF', '#FFD200'];
  const ring = (r, i) => {
    const pts = [];
    for (let n = 0; n < 90; n++) { const a = n / 90 * Math.PI * 2, R = r * (1 + .035 * Math.sin(a * 7 + i * 1.7) + .02 * Math.sin(a * 4 - i)); pts.push((Math.cos(a) * R).toFixed(1) + ' ' + (Math.sin(a) * R).toFixed(1)); }
    return `M${pts.join('L')}Z`;
  };
  well.insertAdjacentHTML('afterbegin', `<svg aria-hidden="true">${COLORS.map((c, i) => `<g><path d="${ring(1000, i)}" fill="#00000030"/><path d="${ring(1000, i)}" fill="${c}"/></g>`).join('')}</svg>`);
  const svg = $('#well svg'), rings = $$('#well g');
  let W = 0, H = 0;
  function measure() {
    W = innerWidth; H = well.offsetHeight;
    const s = 2 * Math.max(W, H * 2);
    svg.style.cssText = `width:${s}px;height:${s}px;margin:0 0 ${-s / 2}px ${-s / 2}px`;
    svg.setAttribute('viewBox', `${-s / 2} ${-s / 2} ${s} ${s}`);
    place(1, 0);
  }
  function place(open, turn) {
    rings.forEach((g, i) => {
      const t = i / (COLORS.length - 1), r = lerp(Math.min(H * .96, W * .75), 175, Math.pow(t, .8)) * lerp(.35 + t * .3, 1, open), a = turn * (i % 2 ? -1 : 1) * (12 + i * 7);
      g.children[0].setAttribute('transform', `translate(5 -5) rotate(${a}) scale(${r * .001012})`);
      g.children[1].setAttribute('transform', `rotate(${a}) scale(${r / 1000})`);
    });
  }

  scenes.push(time => {
    if (!near(well)) return;
    const v = clamp((innerHeight - well.getBoundingClientRect().top) / H);
    place(1 - Math.pow(1 - v, 2), v * 1.5 + time / 9000);
  });
  addEventListener('resize', measure); reduced.addEventListener('change', measure); measure();

  /* Fall in again: the hole swallows the page and lets go of it at the top */
  const hole = $('#swallow');
  $('#again').addEventListener('click', async e => {
    e.preventDefault();
    if (reduced.matches) return jump('top');
    const r = e.currentTarget.getBoundingClientRect(), dx = r.left + r.width / 2 - innerWidth / 2, dy = r.bottom - innerHeight / 2;
    const big = Math.hypot(innerWidth, innerHeight) / 4;
    const at = (x, y, s) => ({ transform: `translate(${x}px, ${y}px) scale(${s})` });
    const go = (frames, ms, easing) => Promise.race([hole.animate(frames, { duration: ms, easing, fill: 'forwards' }).finished, wait(ms + 200)]);
    await go([at(dx, dy, 28), at(0, 0, big)], 520, 'cubic-bezier(.7,0,.84,0)');
    jump('top'); await wait(120);
    await go([at(0, 0, big), at(0, 0, 0)], 700, 'cubic-bezier(.23,1,.32,1)');
    hole.getAnimations().forEach(a => a.cancel());
  });
})();
