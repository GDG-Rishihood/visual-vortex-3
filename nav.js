/* ------------------------------------------------------------------
   Section nav. Marks where you are, and covers each jump with a sheet
   of paper in that section's colour. Summary goes straight to the
   page after the scene, for anyone in a hurry.
------------------------------------------------------------------- */
(() => {
  const box = $('.tabs-in'), links = [...box.children], short = $('#short');
  const wipe = document.createElement('div');
  wipe.className = 'wipe'; wipe.setAttribute('aria-hidden', 'true');
  document.body.append(wipe);
  let at = null, busy = false;

  function mark() {
    const id = nav.here();
    // the Summary button first: it takes room from the tabs
    const card = id && document.getElementById(id + '-short');
    short.hidden = !card || card.getBoundingClientRect().top < innerHeight * .7;
    if (card) short.hash = '#' + card.id;
    if (id !== at) {
      at = id;
      links.forEach(a => a.hash === '#' + id ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
      centre();
      react(id);
    }
  }
  function centre() {
    const a = links.find(a => a.hash === '#' + at);
    box.scrollTo({ left: a ? a.offsetLeft - box.offsetLeft - (box.clientWidth - a.offsetWidth) / 2 : 0, behavior: reduced.matches ? 'instant' : 'smooth' });
  }

  async function go(id, color) {
    if (busy) return;
    if (reduced.matches) return nav.jump(id);
    busy = true;
    wipe.style.setProperty('--c', color);
    const slide = (from, to, easing) => Promise.race([
      wipe.animate({ transform: [`translateX(${from}%)`, `translateX(${to}%)`] }, { duration: 300, easing, fill: 'forwards' }).finished,
      new Promise(r => setTimeout(r, 450))]);
    await slide(102, 0, 'cubic-bezier(.5,0,.75,0)');
    nav.jump(id);
    // give the scene time to settle while it is out of sight
    await new Promise(r => setTimeout(r, 260));
    await slide(0, -102, 'cubic-bezier(.23,1,.32,1)');
    wipe.getAnimations().forEach(a => a.cancel());
    busy = false;
  }

  $('#tabs').addEventListener('click', e => {
    const a = e.target.closest('a');
    if (!a || e.metaKey || e.ctrlKey) return;
    e.preventDefault();
    go(a.hash.slice(1), a === short ? '#FFD200' : a.style.getPropertyValue('--c'));
  });
  // a few times a second is plenty, and leaves the frames to the scenes
  let due = 0;
  addEventListener('scroll', () => { due ||= setTimeout(() => { due = 0; mark(); }, 120); }, { passive: true });
  addEventListener('resize', mark);

  // phones: the button that is always there moves the page on by most of a screen
  const down = $('#down');
  down.addEventListener('click', () => {
    scrollBy({ top: innerHeight * .85, behavior: reduced.matches ? 'instant' : 'smooth' });
    if (!reduced.matches) hop();
    think();
  });

  // crouch, jump, land; the button gives under the landing
  const hopper = $('#hopper');
  let jump, land;
  function hop() {
    jump?.cancel(); land?.cancel();
    hopper.classList.add('up');
    jump = hopper.animate([
      { transform: 'scale(1.2, .7)', easing: 'cubic-bezier(.2, .7, .4, 1)' },
      { transform: 'translateY(-58px) scale(.94, 1.08)', offset: .42, easing: 'cubic-bezier(.6, 0, .9, .4)' },
      { transform: 'none', offset: .76 },
      { transform: 'scale(1.25, .68)', offset: .85 },
      { transform: 'none' }], 620);
    land = down.animate([{ translate: '-50%' }, { translate: '-50%', offset: .76 }, { translate: '-50% 6px', offset: .85 }, { translate: '-50%' }], 620);
    jump.onfinish = () => hopper.classList.remove('up');
  }
  /* What the character thinks about. Keep each line under about 40 letters: the cloud holds two rows.
     It starts with the section you are in, then carries on with the ones for anywhere. */
  // days until the 23rd, by the date in India
  const DAY = 864e5, INDIA = 5.5 * 36e5;
  const daysLeft = (now = Date.now()) => Date.UTC(2027, 0, 23) / DAY - Math.floor((now + INDIA) / DAY);
  const countdown = d => d > 1 ? `${d} days to go!` : d === 1 ? 'It starts tomorrow!' : d > -2 ? 'It is happening right now!' : 'That was Visual Vortex 3.0!';
  function lines(d = daysLeft()) {
    const open = d > 2, before = d > 0;
    return {
      anywhere: [
        'The largest design x tech hackathon!',
        countdown(d),
        '600+ footfall last year',
        before && 'Are you coming this year?',
        'Psst. 6 stickers are hidden here',
        'Entry fee? Nope, it is free',
        'Need to code? Not at all',
        '₹75,000+ prize pool last year',
        before && "Don't miss out!",
        'No team? Come solo',
        'Any college, any year',
        before && '23-24 January. Save the date!',
        'Hungry? Two meals are on us',
        open && 'Registrations close 20 January'
      ],
      about: ['"Serach"? Who designed that?', 'Broken buttons in, good ones out'],
      challenge: ['Hard hat on. Six steps!', 'Bonk! I pushed it too'],
      join: ['Which one are you?', 'Tap a strip. Mix us up!'],
      last: ['Say cheese!', 'You could be in the next photos'],
      timeline: [countdown(d), open && 'Registrations close 20 January'],
      rules: ['I measured it. Twice.', 'AI is allowed, by the way'],
      faq: ['Good question!', 'Someone left food in a note...'],
      pass: ['Make one, then show it off', 'Raid the wardrobe!'],
      wall: ['Draw me something!', 'Stick figures are fine. I am one'],
      contact: ['Got a question? Ask us']
    };
  }
  // one on the phone button, one by the logo on wide screens
  const clouds = $$('.cloud'), show = on => clouds.forEach(c => c.classList.toggle('on', on));
  let next = 0, step = 0, timer, settle;
  function think(say) {
    clearTimeout(timer);
    show(false);
    timer = setTimeout(() => {
      const all = lines(), here = (all[at] || []).filter(Boolean), rest = all.anywhere.filter(Boolean);
      const line = typeof say === 'string' ? say : step < here.length ? here[step++] : rest[next++ % rest.length];
      clouds.forEach(c => { c.lastElementChild.textContent = line; });
      show(true);
      timer = setTimeout(() => { show(false); timer = setTimeout(think, 1800); }, 3800);
    }, 260);
  }
  // a new section: new gear at once (see fun.css), and a new thought when the scrolling settles
  function react(id) {
    root.dataset.at = id || 'top';
    step = 0;
    clearTimeout(settle);
    settle = setTimeout(think, 400);
  }
  nav.lines = lines;
  // for things that make the character speak up at once
  nav.say = line => { clearTimeout(settle); think(line); };
  timer = setTimeout(think, 1500);

  new IntersectionObserver(([e]) => down.classList.toggle('end', e.isIntersecting), { rootMargin: '0px 0px -35% 0px' }).observe(foot);

  // the tabs change width when the bar or the Summary button arrives
  new ResizeObserver(centre).observe(box);
  mark();
})();
