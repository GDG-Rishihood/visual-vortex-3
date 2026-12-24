/* ------------------------------------------------------------------
   Your pass. A 1080 x 1920 story, drawn on a canvas in the browser.
   The person on it wears whatever is picked from the wardrobe.
------------------------------------------------------------------- */
(() => {
  const ROLES = [['UI/UX designer', '#FFD200'], ['Design enthusiast', '#FF73B0'], ['Product thinker', '#00CDFF'], ['Problem solver', '#00E05A'], ['Innovation seeker', '#FF8C00'], ['Curious about UX', '#FFE69C']];
  const card = $('#pass-card'), g = card.getContext('2d'), input = $('#pass-name'), note = $('#pass-note'), share = $('#pass-share');
  const DISPLAY = '"Luckiest Guy", "Arial Black", sans-serif', MONO = '"Google Sans Code", Menlo, monospace';
  let role = 0, turn = 0;

  $('#pass-roles').innerHTML = ROLES.map(([name, c], i) => `<label style="--c:${c}"><input type="radio" name="role" value="${i}"${i ? '' : ' checked'}><span>${name}</span></label>`).join('');
  $('#pass').hidden = false;

  /* ---- The wardrobe. Six people's clothes from Who should join, plus a few more. ---- */
  const { HEADS, BODIES, LEGS, SKIN, BG, face, eyes, smile, torso, trousers, shoes, HAND } = paper;
  const own = (list, names) => list.map((art, i) => ({ art, name: names[i], skin: SKIN[i] }));
  const more = list => list.map(([name, art]) => ({ art, name, skin: SKIN[0] }));
  const CLOTHES = {
    head: [...own(HEADS, ['Beret', 'Headphones', 'Raised eyebrow', 'Cap', 'VR headset', 'Curls and magnifier']), ...more([
      ['Hijab', face(0) + '<path fill-rule="evenodd" d="M84 184V100q0-66 66-66t66 66v84ZM112 106a38 42 0 0 0 76 0a38 42 0 0 0-76 0Z" fill="#00CDFF"/><path d="M106 150q44 34 88 0M100 168q50 30 100 4" fill="none"/>' + eyes + smile],
      ['Turban', face(0) + '<path d="M104 114v6a46 46 0 0 0 92 0v-6q-8 12-20 12H124q-12 0-20-12Z" fill="#000"/><path d="M136 136q14 9 28 0Z" fill="#fff"/><path d="M98 96q-14-66 52-68 66 2 52 68-14-22-52-28-38 6-52 28Z" fill="#FF8C00"/><path d="M97 78q34-10 62-49M203 78q-34-10-62-49" fill="none"/>' + eyes],
      ['Top bun', '<circle cx="150" cy="32" r="21" fill="#3B1F14"/>' + face(0) + '<path d="M102 102q-2-54 48-54t48 54q-16-4-28-26-24 24-68 26Z" fill="#3B1F14"/><path d="M134 50q16 8 32 0" fill="none" stroke="#FF73B0" stroke-width="8"/>' + eyes + smile]])],
    top: [...own(BODIES, ['Black polo neck', 'Stripes and a camera', 'Blazer with sticky notes', 'Dungarees', 'Lightning hoodie', 'Question tee']), ...more([
      ['Kurta', torso('#FF73B0', 0) + '<path d="M132 14l18 14 18-14M150 28V104" fill="none"/><path d="M138 30h24v78h-24Z" fill="#FFD200"/><g fill="#000" stroke="none"><circle cx="150" cy="46" r="4"/><circle cx="150" cy="66" r="4"/><circle cx="150" cy="86" r="4"/></g><path d="M102 168h96" stroke="#FFD200" stroke-width="9"/>'],
      ['Code hoodie', torso('#1F87FC', 0) + '<path d="M116 20q34 40 68 0l8 12q-42 44-84 0Z" fill="#00CDFF"/><path d="M130 88l-18 18 18 18M170 88l18 18-18 18M156 82l-12 48" fill="none" stroke="#fff" stroke-width="8"/>'],
      ['Checked shirt', torso('#FE2B27', 0) + '<path d="M118 34V184M182 34V184M100 70h100M100 110h100M100 150h100" fill="none" stroke-width="6"/><path d="M150 26V184" fill="none"/><path d="M128 14l22 22 22-22 8 12-22 26-8-14-8 14-22-26Z" fill="#fff"/>']])],
    bottom: [...own(LEGS, ['Jeans', 'Black skirt', 'Chinos', 'Work trousers', 'Shorts and long socks', 'Dotty trousers']), ...more([
      ['Joggers', HAND(0) + trousers('#000') + '<path d="M106 2l-4 136M194 2l4 136" stroke="#fff" stroke-width="8"/>' + shoes('#FE2B27')],
      ['Long skirt', HAND(0) + '<path d="M100 -4H200L222 140H78Z" fill="#FFD200"/><path d="M84 104l13 13 13-13 13 13 13-13 14 13 13-13 13 13 13-13 14 13 13-13" fill="none" stroke="#FE2B27" stroke-width="7"/>' + shoes('#1F87FC')],
      ['Ripped jeans', HAND(0) + trousers('#00CDFF') + '<path d="M100 62h34l-4 12H100ZM168 84h32v12h-28Z" fill="#fff"/>' + shoes('#00E05A')]])],
    // drawn over the whole person; the right hand is at 226, 366
    hold: [
      { name: 'Nothing', art: '' },
      { name: 'Laptop', art: '<rect x="182" y="326" width="96" height="66" rx="7" fill="#D9D9D9"/><circle cx="230" cy="352" r="12" fill="#FF73B0"/>' },
      { name: 'Coffee', art: '<path d="M207 322h40l-6 62h-28Z" fill="#fff"/><path d="M209 342h36l-2 22h-32Z" fill="#FF8C00"/><rect x="203" y="312" width="48" height="12" rx="4" fill="#000"/>' },
      { name: 'Giant pencil', art: '<path d="M213 250h28v170l-14 32-14-32Z" fill="#FFD200"/><path d="M213 420h28l-14 32Z" fill="#fff"/><path d="M213 236h28v26h-28Z" fill="#FF73B0"/><path d="M227 262V420" fill="none" stroke-width="3"/>' },
      { name: 'Guitar', art: '<g transform="translate(150 262) scale(2.3)" stroke-width="2.3"><path d="M33 30L50 9l5 4-17 22Z" fill="#8D5524"/><path d="M36 26q8 5 3 13-1 4-4 5-1 12-14 12Q6 55 6 42q1-11 12-13 2-5 7-6 6-1 11 3Z" fill="#FF8C00"/><circle cx="26" cy="38" r="5" fill="#000"/><path d="M12 46l8 7"/></g>' },
      { name: 'Skateboard', art: '<rect x="206" y="262" width="42" height="190" rx="21" fill="#00E05A"/><path d="M227 296l-12 26h14l-6 30 22-36h-14Z" fill="#FFD200"/><circle cx="252" cy="296" r="9" fill="#fff"/><circle cx="252" cy="418" r="9" fill="#fff"/>' }
    ],
    skin: SKIN.map((c, i) => ({ name: `Skin tone ${i + 1}`, c })),
    back: BG.map((c, i) => ({ name: ['Yellow', 'Pink', 'Cyan', 'Green', 'Orange', 'Cream'][i], c }))
  };
  const RAILS = { head: 'Head', top: 'Top', bottom: 'Bottoms', hold: 'Holding', skin: 'Skin', back: 'Backdrop' };
  // how each kind is cropped on its hanger
  const CROP = { head: '62 6 176 176', top: '50 0 200 184', bottom: '52 -12 196 186', hold: '120 236 180 230' };
  // the person who comes with a role, until something is picked by hand
  const dressed = i => ({ head: i, top: i, bottom: i, hold: 0, skin: i, back: i });
  let look = dressed(0), rail = 'head', mine = false;

  const INK = 'stroke="#000" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"';
  const piece = kind => { const p = CLOTHES[kind][look[kind]]; return tint(p); };
  const tint = p => p.skin ? p.art.replaceAll(p.skin, SKIN[look.skin]) : p.art;
  const person = () => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 540" width="600" height="1080"><rect width="300" height="540" fill="${BG[look.back]}"/>${['head', 'top', 'bottom'].map((k, r) => `<svg y="${r * 180}" width="300" height="180" viewBox="0 0 300 180"><g ${INK}>${piece(k)}</g></svg>`).join('')}${look.hold ? `<g ${INK}>${piece('hold')}<circle cx="226" cy="366" r="15" fill="${SKIN[look.skin]}"/></g>` : ''}</svg>`;

  $('#rails').innerHTML = Object.entries(RAILS).map(([k, name]) => `<button type="button" data-rail="${k}">${name}</button>`).join('');
  function closet() {
    $$('#rails button').forEach(b => b.setAttribute('aria-pressed', b.dataset.rail === rail));
    $('#hangers').innerHTML = CLOTHES[rail].map((p, i) => `<button type="button" data-i="${i}" aria-pressed="${look[rail] === i}" aria-label="${p.name}" title="${p.name}"${p.c ? ` style="--c:${p.c}"` : ''}>${p.art ? `<svg viewBox="${CROP[rail]}" aria-hidden="true"><g ${INK}>${tint(p)}</g></svg>` : p.c ? '' : 'None'}</button>`).join('');
    $('#mirror').innerHTML = person();
  }
  $('#rails').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { rail = b.dataset.rail; closet(); } });
  $('#hangers').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    look[rail] = +b.dataset.i; mine = true;
    closet(); draw();
    // the hangers were redrawn: keep the keyboard where it was
    $(`#hangers [data-i="${look[rail]}"]`).focus({ preventScroll: true });
  });

  const load = src => new Promise((ok, no) => { const img = new Image(); img.onload = () => ok(img); img.onerror = no; img.src = src; });
  let logo;
  const ready = Promise.all([
    document.fonts.load(`400 100px "Luckiest Guy"`), document.fonts.load(`700 32px "Google Sans Code"`),
    load('assets/gdg-rishihood.png').then(img => { logo = img; })
  ].map(p => p.catch(() => {})));

  const box = (x, y, w, h, fill, line = 8) => { g.fillStyle = fill; g.fillRect(x, y, w, h); if (line) { g.lineWidth = line; g.strokeStyle = '#000'; g.strokeRect(x, y, w, h); } };
  const size = (text, font, max, width) => { let s = max; do g.font = font(s); while (g.measureText(text).width > width && (s -= 2) > 20); return s; };
  const display = s => `400 ${s}px ${DISPLAY}`, mono = s => `700 ${s}px ${MONO}`;

  // a sheet of paper with a wavy hole, like the ones on the first screen
  function sheet(r, i, color) {
    g.beginPath(); g.rect(-60, -60, 1200, 2040);
    for (let n = 0; n <= 140; n++) {
      const a = n / 140 * Math.PI * 2, m = r * (1 + .05 * Math.sin(5 * a + i) + .025 * Math.sin(8 * a - i)) * (1 - .1 * Math.cos(2 * (a - Math.PI / 4)));
      const x = 540 + Math.cos(a) * 764 * m, y = 960 + Math.sin(a) * 1358 * m;
      n ? g.lineTo(x, y) : g.moveTo(x, y);
    }
    g.closePath();
    g.save(); g.shadowColor = '#00203050'; g.shadowBlur = 26; g.shadowOffsetY = 14; g.fillStyle = color; g.fill('evenodd'); g.restore();
  }
  function sticker(text, x, y, s) {
    g.font = display(s); g.lineJoin = 'round'; g.textAlign = 'center';
    g.save(); g.shadowColor = '#00000050'; g.shadowBlur = 5; g.shadowOffsetX = 7; g.shadowOffsetY = 11;
    g.strokeStyle = '#fff'; g.lineWidth = s * .17; g.strokeText(text, x, y); g.restore();
    g.fillStyle = '#000'; g.fillText(text, x, y);
  }
  // the largest size at which the name fits, on one line per word group
  function nameLines(name, width, height) {
    const words = name.split(/\s+/);
    for (let s = 120; s > 24; s -= 3) {
      g.font = display(s);
      const rows = []; let row = '';
      for (const w of words) { const t = row ? row + ' ' + w : w; if (row && g.measureText(t).width > width) { rows.push(row); row = w; } else row = t; }
      rows.push(row);
      if (rows.length * s <= height && rows.every(r => g.measureText(r).width <= width)) return { rows, s };
    }
    return { rows: [name], s: 24 };
  }

  async function draw() {
    const now = ++turn;
    const [figure] = await Promise.all([load('data:image/svg+xml,' + encodeURIComponent(person())), ready]);
    if (now !== turn) return;
    const [title, color] = ROLES[role], name = input.value.trim() || 'Your name';
    g.setTransform(1, 0, 0, 1, 0, 0); g.textBaseline = 'alphabetic';
    g.fillStyle = '#C4EEF7'; g.fillRect(0, 0, 1080, 1920);
    g.fillStyle = '#00C9FB29'; for (let i = 0; i < 1920; i += 45) { g.fillRect(0, i, 1080, 2); g.fillRect(i, 0, 2, 1920); }
    ['#FFE69C', '#FF73B0', '#00CDFF', '#1F87FC'].forEach((c, i) => sheet(.79 + i * .055, i * 1.3, c));

    // "I'm coming to"
    g.beginPath(); g.moveTo(330, 236); g.lineTo(800, 236); g.lineTo(750, 316); g.lineTo(280, 316); g.closePath();
    g.fillStyle = '#FFD200'; g.fill(); g.lineWidth = 7; g.strokeStyle = '#000'; g.stroke();
    g.font = mono(40); g.textAlign = 'center'; g.fillStyle = '#000'; g.fillText("I'm coming to", 540, 290);
    const s = size('VORTEX 3.0', display, 170, 840);
    sticker('VISUAL', 540, 340 + s, s); sticker('VORTEX 3.0', 540, 340 + s * 1.98, s);

    // the pass itself
    g.save(); g.translate(540, 1080); g.rotate(-.025); g.translate(-540, -1080);
    g.fillStyle = '#00000038'; g.fillRect(114, 748, 880, 690);
    box(96, 724, 888, 690, '#fff', 0);
    g.drawImage(figure, 96, 724, 383, 690);
    g.lineWidth = 9; g.strokeStyle = '#000'; g.strokeRect(96, 724, 888, 690);
    g.beginPath(); g.moveTo(479, 724); g.lineTo(479, 1414); g.stroke();
    const left = 516, wide = 434;
    g.textAlign = 'left';
    const rs = size(title, mono, 36, wide - 44), rw = g.measureText(title).width;
    box(left, 768, rw + 44, 72, color, 6);
    g.fillStyle = '#000'; g.fillText(title, left + 22, 804 + rs * .35);
    const n = nameLines(name, wide, 330), top = 880 + (330 - n.rows.length * n.s) / 2;
    g.font = display(n.s); n.rows.forEach((r, i) => g.fillText(r, left, top + (i + .88) * n.s));
    g.fillRect(left, 1232, wide, 6);
    g.font = mono(34); ['23-24 January 2027', 'Rishihood University', 'Sonipat'].forEach((t, i) => g.fillText(t, left, 1284 + i * 46));
    g.restore();

    if (window.stickersDone && stickersDone()) {
      g.save(); g.translate(925, 1492); g.rotate(-.14);
      g.beginPath(); for (let i = 0; i < 32; i++) { const a = i / 32 * Math.PI * 2, r = i % 2 ? 106 : 124; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath();
      g.fillStyle = '#FE2B27'; g.fill(); g.lineWidth = 7; g.strokeStyle = '#000'; g.stroke();
      g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = display(43); g.fillText('STICKER', 0, 2); g.fillText('HUNTER', 0, 46);
      g.restore();
    }
    if (logo) { box(290, 1500, 500, 100, '#fff', 7); g.drawImage(logo, 312, 1512, 456, 456 * logo.naturalHeight / logo.naturalWidth); }
    card.setAttribute('aria-label', `Preview of your pass: ${name}, ${title}`);
  }

  async function picture() {
    if (!input.value.trim()) { note.textContent = 'Type your name first.'; input.focus(); return null; }
    note.textContent = '';
    await draw();
    const blob = await new Promise(ok => card.toBlob(ok, 'image/png'));
    return new File([blob], 'visual-vortex-pass.png', { type: 'image/png' });
  }

  input.addEventListener('input', () => { note.textContent = ''; draw(); });
  $('#pass-form').addEventListener('submit', e => { e.preventDefault(); input.blur(); });
  $('#pass-roles').addEventListener('change', e => { role = +e.target.value; if (!mine) { look = dressed(role); closet(); } draw(); });
  $('#pass-mix').addEventListener('click', () => {
    // everything but the skin tone, and never the same piece twice running
    for (const k of ['head', 'top', 'bottom', 'hold', 'back']) look[k] = (look[k] + 1 + Math.floor(Math.random() * (CLOTHES[k].length - 1))) % CLOTHES[k].length;
    mine = true;
    closet(); draw();
  });
  $('#pass-save').addEventListener('click', async () => {
    const file = await picture().catch(() => { note.textContent = "That didn't work. Take a screenshot instead."; });
    if (!file) return;
    const a = document.createElement('a');
    a.href = URL.createObjectURL(file); a.download = file.name; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 10000);
    note.textContent = 'Saved. Post it and tag @gdgrishihood!';
  });
  // phones can hand the picture straight to Instagram or WhatsApp
  try { share.hidden = !(matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [new File([''], 'a.png', { type: 'image/png' })] })); } catch {}
  share.addEventListener('click', async () => {
    try { const file = await picture(); if (file) await navigator.share({ files: [file] }); }
    catch (e) { if (e.name !== 'AbortError') note.textContent = "Sharing didn't work. Try saving it instead."; }
  });
  addEventListener('stickers', () => { if (stickersDone()) draw(); });

  closet();
  // drawn once it is nearly in view
  new IntersectionObserver(([e], ob) => { if (e.isIntersecting) { ob.disconnect(); draw(); } }, { rootMargin: '800px' }).observe(card);
})();
