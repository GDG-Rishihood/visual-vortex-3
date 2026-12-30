/* ------------------------------------------------------------------
   Small surprises: what the character wears in each section, six
   stickers hidden around the page, and confetti for finding them all.
------------------------------------------------------------------- */
(() => {
  /* Gear. Both characters share the same head and body, so one drawing fits both. fun.css shows one set at a time. */
  const GEAR = {
    about: '<path d="M4 15L22 2 40 15Z" fill="#fff"/><path d="M22 2V15" stroke-width="2"/>',
    challenge: '<path d="M9 14C9 5 15 2 22 2s13 3 13 12Z" fill="#FFD200"/><path d="M19 2h6v9h-6Z" fill="#FF8C00" stroke-width="2"/><path d="M5 12h35v4H5Z" fill="#FFD200"/>',
    join: '<path d="M8 12Q8 2 23 2t14 8q-1 4-6 4H12q-4 1-4-2Z" fill="#FE2B27"/><g stroke-width="2" fill="#fff"><circle cx="19" cy="21" r="4.5"/><circle cx="30" cy="21" r="4.5"/></g><g fill="#000" stroke="none"><circle cx="20" cy="21" r="1.8"/><circle cx="31" cy="21" r="1.8"/></g>',
    last: '<path d="M13 31h5l2-3h5l2 3h5v11H13Z" fill="#FFD200" stroke-width="2.5"/><circle cx="22.5" cy="36.5" r="3.5" fill="#fff" stroke-width="2.5"/>',
    timeline: '<rect x="31" y="27" width="15" height="15" fill="#fff" stroke-width="2.5"/><path d="M31 27h15v5H31Z" fill="#FE2B27" stroke-width="2.5"/>',
    rules: '<rect x="35" y="10" width="8" height="34" fill="#FFD200" stroke-width="2.5"/><path d="M36 17h3M36 23h4M36 29h3M36 35h4" stroke-width="2"/>',
    faq: '<path d="M37 7q0-5 4-5t4 4-4 5v3" stroke-width="6" stroke="#fff"/><path d="M37 7q0-5 4-5t4 4-4 5v3M41 19v.1" stroke-width="3"/>',
    pass: '<path d="M15 27l7 8 7-8" stroke="#FE2B27" stroke-width="2.5"/><rect x="16" y="34" width="12" height="9" fill="#fff" stroke-width="2.5"/>',
    wall: '<path d="M10 11Q8 3 24 2q14 1 13 8-13 4-27 1Z" fill="#FE2B27"/><path d="M23 2V-1M36 43L45 28" stroke-width="3"/>',
    contact: '<rect x="12" y="30" width="20" height="12" fill="#fff" stroke-width="2.5"/><path d="M12 31l10 6 10-6" stroke-width="2"/>'
  };
  const HATS = ['about', 'challenge', 'join', 'wall'];
  $$('.hopper, .sitter').forEach(el => {
    el.querySelector('path[d^="M9 15C9"]').classList.add('cap');
    el.insertAdjacentHTML('beforeend', Object.entries(GEAR).map(([id, art]) =>
      `<g class="gear${HATS.includes(id) ? ' hat' : ''}" data-for="${id}" fill="none" stroke="#000" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">${art}</g>`).join(''));
  });

  /* Stickers. Each sits on the edge of a card, inside a note or in the footer (see fun.css). */
  const STICKERS = [
    { id: 'boat', name: 'Paper boat', hint: 'One sails near "What it is".', in: '#about-short .brief-in', art: '<path d="M30 7L45 28H15Z" fill="#fff"/><path d="M5 28H55L44 49H16Z" fill="#00CDFF"/>' },
    { id: 'bonk', name: 'Bonk', hint: 'One got bonked by "The six steps".', in: '#challenge-short .brief-in', art: '<path d="M30 3l6 12 12-6-2 13 12 4-10 8 6 12-13-1-3 12-8-9-9 9-3-12-13 1 6-12L1 26l12-4-2-13 12 6Z" fill="#FE2B27"/><path d="M30 19v13M30 41v.1" stroke-width="6"/>' },
    { id: 'guitar', name: 'Guitar', hint: 'One is jamming at last year\'s event.', in: '#last-short .brief-in', art: '<path d="M33 30L50 9l5 4-17 22Z" fill="#8D5524"/><path d="M36 26q8 5 3 13-1 4-4 5-1 12-14 12Q6 55 6 42q1-11 12-13 2-5 7-6 6-1 11 3Z" fill="#FF8C00"/><circle cx="26" cy="38" r="5" fill="#000"/><path d="M12 46l8 7"/>' },
    { id: 'clock', name: 'Alarm clock', hint: 'One is ticking behind "The dates".', in: '#timeline-short .brief-in', art: '<path d="M17 48l-5 7M43 48l5 7"/><circle cx="14" cy="13" r="8" fill="#FF73B0"/><circle cx="46" cy="13" r="8" fill="#FF73B0"/><circle cx="30" cy="32" r="21" fill="#FFD200"/><path d="M30 20v12l8 6" fill="none" stroke-width="4"/>' },
    { id: 'pizza', name: 'Pizza slice', hint: 'One is folded into a question about staying overnight.', in: '#faq', art: '<path d="M9 17L30 56 51 17Z" fill="#FFD200"/><path d="M6 17Q30-4 54 17q0 7-7 5-17-12-34 0-7 2-7-5Z" fill="#FF8C00"/><circle cx="25" cy="27" r="4" fill="#FE2B27"/><circle cx="36" cy="29" r="4" fill="#FE2B27"/><circle cx="30" cy="41" r="4" fill="#FE2B27"/>' },
    { id: 'swirl', name: 'Tiny vortex', hint: 'One is spinning at the very bottom.', in: '#well', art: '<circle cx="30" cy="30" r="25" fill="#1F87FC"/><path d="M30 30q4-5 8 0t-6 10-17-6 5-21 25 1 9 16-4 29" fill="none" stroke="#fff" stroke-width="5"/>' }
  ];
  const KEY = 'vv3-stickers';
  let found = [];
  try { found = JSON.parse(localStorage.getItem(KEY) || '[]').filter(id => STICKERS.some(s => s.id === id)); } catch {}
  const picture = s => `<svg viewBox="-4 -4 68 68" aria-hidden="true"><g stroke="#fff" stroke-width="11" stroke-linejoin="round" stroke-linecap="round">${s.art}</g><g stroke="#000" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">${s.art}</g></svg>`;

  const toast = document.createElement('div');
  toast.className = 'toast'; toast.setAttribute('role', 'status');
  document.body.append(toast);
  let hide;
  const album = $('#album');
  const slots = () => `<ul>${STICKERS.map(s => `<li class="${found.includes(s.id) ? 'got' : ''}">${found.includes(s.id) ? picture(s) : '?'}</li>`).join('')}</ul>`;
  const count = () => `${found.length} of ${STICKERS.length}`;
  const done = () => found.length === STICKERS.length;
  function shelf() {
    const missing = STICKERS.find(s => !found.includes(s.id));
    album.innerHTML = `<p><b>Stickers found: ${count()}</b></p><div aria-hidden="true">${slots()}</div><p>${missing ? missing.hint : 'You got them all! Your pass now has a Sticker hunter badge.'}</p>`;
    album.hidden = false;
  }

  function take(s, btn) {
    btn.classList.add('got');
    btn.setAttribute('aria-label', `${s.name} sticker, found`);
    if (found.includes(s.id)) return;
    found.push(s.id);
    try { localStorage.setItem(KEY, JSON.stringify(found)); } catch {}
    shelf();
    toast.innerHTML = `<p>${done() ? 'All 6 found! Sticker hunter!' : `${s.name}! ${count()} found`}</p><div aria-hidden="true">${slots()}</div>`;
    toast.classList.add('on');
    clearTimeout(hide); hide = setTimeout(() => toast.classList.remove('on'), done() ? 5000 : 3000);
    const r = btn.getBoundingClientRect();
    confetti(r.left + r.width / 2, r.top + r.height / 2, done() ? 170 : 16);
    dispatchEvent(new Event('stickers'));
  }

  STICKERS.forEach(s => {
    const btn = document.createElement('button');
    btn.type = 'button'; btn.className = `sticky ${s.id}`;
    btn.innerHTML = picture(s);
    const got = found.includes(s.id);
    btn.classList.toggle('got', got);
    btn.setAttribute('aria-label', `${s.name} sticker${got ? ', found' : ''}`);
    btn.addEventListener('click', () => take(s, btn));
    const home = s.id === 'pizza' ? $$('#faq details').find(d => /overnight/i.test(d.textContent)).querySelector('p') : $(s.in);
    // on a card's edge: goes with the card, so it moves when the card does
    const card = home.querySelector('.sum');
    (card || home).append(btn);
  });
  shelf();
  window.stickersDone = done;

  /* Poke the character on the logo. The fifth poke is one too many. */
  const sitter = $('.sitter'), POKES = ['Hey! That tickles', 'Excuse me, I am thinking', 'Do you poke everyone you meet?', 'Careful, it is high up here'];
  let pokes = 0, falling = false;
  sitter.addEventListener('click', async e => {
    // it sits on the link to the top of the page
    e.preventDefault(); e.stopPropagation();
    if (falling) return;
    if (pokes < POKES.length) {
      nav.say(POKES[pokes++]);
      if (!reduced.matches) sitter.animate([{ transform: 'none' }, { transform: 'rotate(-14deg) scale(1.08, .92)' }, { transform: 'rotate(11deg)' }, { transform: 'rotate(-6deg)' }, { transform: 'none' }], { duration: 480, easing: 'ease-out' });
      return;
    }
    pokes = 0;
    if (reduced.matches) return nav.say('Okay, okay. You win');
    falling = true;
    nav.say('Whoaaaaa!');
    const drop = innerHeight + 80;
    await sitter.animate([
      { transform: 'none', easing: 'ease-out' },
      { transform: 'translate(6px, -12px) rotate(25deg)', offset: .2, easing: 'cubic-bezier(.5, 0, .9, .6)' },
      { transform: `translate(26px, ${drop}px) rotate(400deg)` }], { duration: 1000, fill: 'forwards' }).finished;
    await new Promise(r => setTimeout(r, 1100));
    nav.say('I am fine! Climbing back up');
    // hand over hand, with a rest between pulls
    const climb = [0, .3, .3, .55, .55, .8, .8, 1].map((v, i) => ({ transform: `translateY(${Math.round(150 * (1 - v))}px) rotate(${i === 7 ? 0 : i % 4 < 2 ? -7 : 7}deg)`, opacity: i ? 1 : 0, easing: 'ease-in-out' }));
    await sitter.animate(climb, { duration: 1700 }).finished;
    sitter.getAnimations().forEach(a => a.effect.getKeyframes().length === 3 && a.cancel());
    falling = false;
  });

  /* Bonk counter: every push on the door that says PUSH */
  const door = $('#door'), BONKS = { 1: 'Bonk! It said push...', 5: 'It still says push', 10: 'That handle is lying to you', 25: 'You and this door need to talk', 50: 'Fifty! The door respects you' };
  const tally = document.createElement('b');
  tally.className = 'bonks'; tally.setAttribute('aria-hidden', 'true');
  door.append(tally);
  let bonks = 0;
  try { bonks = Math.max(0, parseInt(localStorage.getItem('vv3-bonks'), 10) || 0); } catch {}
  const score = () => { tally.textContent = bonks === 1 ? '1 bonk' : `${bonks} bonks`; tally.classList.toggle('on', bonks > 0); };
  score();
  // challenge.js has already decided whether this push hit a locked door
  door.addEventListener('click', () => {
    if (!door.classList.contains('bonk')) return;
    bonks++;
    try { localStorage.setItem('vv3-bonks', bonks); } catch {}
    score();
    if (!reduced.matches) tally.animate([{ scale: 1 }, { scale: 1.35, rotate: '-7deg' }, { scale: 1 }], { duration: 260, easing: 'ease-out' });
    if (BONKS[bonks]) nav.say(BONKS[bonks]);
    if (bonks === 10 || bonks === 25 || bonks === 50) { const r = door.getBoundingClientRect(); confetti(r.left + r.width / 2, r.top + r.height * .3, bonks * 2); }
  });

  /* Paper confetti: one canvas that only exists while something is falling */
  let bits = [], cv, cx, before;
  function confetti(x, y, n) {
    if (reduced.matches) return;
    const C = ['#FFD200', '#FF73B0', '#00CDFF', '#00E05A', '#1F87FC', '#FF8C00', '#fff'], big = n > 50;
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, v = (big ? 500 : 220) * (.35 + Math.random());
      bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - (big ? 420 : 200), w: 7 + Math.random() * 8, h: 9 + Math.random() * 9, r: Math.random() * 7, vr: (Math.random() - .5) * 12, f: Math.random() * 7, c: C[i % C.length], t: 0 });
    }
    if (cv) return;
    cv = document.createElement('canvas'); cv.className = 'confetti'; cv.setAttribute('aria-hidden', 'true');
    cv.width = innerWidth; cv.height = innerHeight;
    document.body.append(cv); cx = cv.getContext('2d'); before = performance.now();
    requestAnimationFrame(fall);
  }
  function fall(now) {
    const dt = Math.min(.04, (now - before) / 1000); before = now;
    cx.clearRect(0, 0, cv.width, cv.height);
    bits = bits.filter(b => b.y < cv.height + 30 && b.t < 5);
    for (const b of bits) {
      b.t += dt; b.vy += 900 * dt; b.vx *= 1 - 1.6 * dt; b.vy *= 1 - 1.9 * dt;
      b.x += b.vx * dt + Math.sin(b.t * 5 + b.f) * .8; b.y += b.vy * dt; b.r += b.vr * dt;
      cx.save(); cx.translate(b.x, b.y); cx.rotate(b.r); cx.scale(1, Math.cos(b.t * 7 + b.f));
      cx.fillStyle = b.c; cx.strokeStyle = '#000'; cx.lineWidth = 1.5;
      cx.fillRect(-b.w / 2, -b.h / 2, b.w, b.h); cx.strokeRect(-b.w / 2, -b.h / 2, b.w, b.h);
      cx.restore();
    }
    if (bits.length) requestAnimationFrame(fall); else { cv.remove(); cv = null; }
  }
})();
