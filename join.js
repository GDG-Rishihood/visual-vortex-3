/* ------------------------------------------------------------------
   Who should join. Six paper characters in a line-up, each cut into
   head, body and legs. Scrolling moves the line along; tapping a
   strip shifts just that strip.
------------------------------------------------------------------- */
(() => {
  const stage = $('#join-stage'), rows = $$('#rows .row'), names = $$('.people li'), tag = $('.pick b');
  const narrow = matchMedia('(max-width: 760px)');
  const BG = ['#FFD200', '#FF73B0', '#00CDFF', '#00E05A', '#FF8C00', '#FFE69C'];
  const SKIN = ['#C68642', '#8D5524', '#E0AC69', '#A66A3F', '#F1C27D', '#6B4226'];
  const eyes = '<g fill="#000" stroke="none"><circle cx="132" cy="106" r="5"/><circle cx="168" cy="106" r="5"/></g>';
  const smile = '<path d="M134 128q16 15 32 0" fill="none"/>';
  const face = i => `<path d="M133 145V184H167V145Z" fill="${SKIN[i]}"/><ellipse cx="103" cy="108" rx="9" ry="13" fill="${SKIN[i]}"/><ellipse cx="197" cy="108" rx="9" ry="13" fill="${SKIN[i]}"/><path d="M104 96a46 44 0 0 1 92 0v18a46 46 0 0 1-92 0Z" fill="${SKIN[i]}"/>`;
  const HEADS = [
    // beret and round glasses
    face(0) + `<path d="M104 98q0-26 14-34h64q14 8 14 34-10-16-46-16t-46 16Z" fill="#000"/><path d="M92 74q-4-40 56-44 70-2 66 34-2 14-20 14H108q-14 4-16-4Z" fill="#FE2B27"/><path d="M150 32l6-14" /><circle cx="131" cy="106" r="16" fill="#fff"/><circle cx="169" cy="106" r="16" fill="#fff"/><path d="M147 106h6"/>` + eyes + smile,
    // long hair and headphones
    `<path d="M88 184V92q0-60 62-60t62 60v92Z" fill="#3B1F14"/>` + face(1) + `<path d="M104 100q2-42 46-44 44 2 46 44-20-6-34-24-22 22-58 24Z" fill="#3B1F14"/><path d="M96 100q0-72 54-72t54 72" fill="none" stroke="#000" stroke-width="13"/><path d="M96 100q0-72 54-72t54 72" fill="none" stroke="#00CDFF" stroke-width="6"/><rect x="84" y="90" width="22" height="38" rx="9" fill="#00CDFF"/><rect x="194" y="90" width="22" height="38" rx="9" fill="#00CDFF"/>` + eyes + smile,
    // beard, parting and a raised eyebrow
    face(2) + `<path d="M104 112v8a46 46 0 0 0 92 0v-8q-10 10-18 8-12-10-28-10t-28 10q-8 2-18-8Z" fill="#000"/><path d="M136 133q14 9 28 0Z" fill="#fff"/><path d="M102 98q-4-48 48-50 54 0 48 50-8-22-30-26-40 0-50-8-8 14-16 34Z" fill="#000"/><path d="M122 94h20M158 88q12-6 20 2" fill="none"/>` + eyes + `<path d="M222 40q-2-20 18-20t18 18q0 12-18 18v8" fill="none" stroke-width="8"/><circle cx="240" cy="78" r="5" fill="#000"/>`,
    // backwards cap, pencil behind the ear
    face(3) + `<path d="M102 88q0-46 48-46t48 46Z" fill="#1F87FC"/><path d="M196 74q34 0 36 14h-38Z" fill="#1F87FC"/><path d="M132 88q18-20 36 0Z" fill="${SKIN[3]}"/><circle cx="150" cy="42" r="5" fill="#fff"/><path d="M186 104l44-30 8 11-44 30-13 3Z" fill="#FFD200"/>` + eyes + smile,
    // spiky hair and a headset
    face(4) + `<path d="M100 94L88 62l24 8-4-34 28 24 14-36 16 36 28-24-4 34 24-8-14 32Z" fill="#FF73B0"/><rect x="98" y="88" width="104" height="40" rx="12" fill="#000"/><rect x="108" y="96" width="84" height="22" rx="7" fill="#00E05A" stroke="none"/><path d="M116 112l14-12M132 112l14-12" stroke="#fff"/><path d="M136 138q14 9 28 0" fill="none"/>`,
    // curls and a magnifying glass
    `<g fill="#000"><circle cx="104" cy="88" r="27"/><circle cx="124" cy="58" r="28"/><circle cx="160" cy="48" r="29"/><circle cx="190" cy="70" r="28"/><circle cx="202" cy="102" r="23"/><circle cx="98" cy="118" r="20"/></g>` + face(5) + `<path d="M108 90q10-24 44-24 32 0 40 24-20-12-42-12t-42 12Z" fill="#000"/><circle cx="168" cy="106" r="24" fill="#fff"/><path d="M185 123l26 28" stroke-width="10"/><circle cx="168" cy="106" r="10" fill="#000"/><circle cx="131" cy="106" r="5" fill="#000"/>` + '<path d="M130 134q12 9 26 2" fill="none"/>'
  ];
  const torso = (c, i) => `<path d="M58 184L70 66Q74 34 112 24L133 12H167L188 24Q226 34 230 66L242 184H206L200 96V184H100V96L94 184Z" fill="${c}"/><path d="M100 96V184M200 96V184" fill="none"/><path d="M133 -4V14q17 16 34 0V-4Z" fill="${SKIN[i]}"/>`;
  const BODIES = [
    torso('#000', 0) + `<path d="M130 4h40v20h-40Z" fill="#000"/><path d="M134 64l44 20-19 6-8 19Z" fill="#fff"/><path d="M112 132h76" stroke="#fff" fill="none"/><g fill="#fff"><rect x="106" y="126" width="12" height="12"/><rect x="182" y="126" width="12" height="12"/></g>`,
    torso('#fff', 1) + `<g fill="none" stroke="#FE2B27" stroke-width="13"><path d="M103 60h94M103 92h94M103 124h94M103 156h94"/></g><path d="M100 96V184M200 96V184M108 24L172 128" fill="none"/><rect x="138" y="116" width="66" height="46" rx="7" fill="#FFD200"/><circle cx="171" cy="140" r="14" fill="#fff"/><circle cx="171" cy="140" r="5" fill="#000"/>`,
    torso('#1F87FC', 2) + `<path d="M126 18l24 46 24-46-7-6-17 14-17-14Z" fill="#fff"/><path d="M150 34l9 12-9 54-9-54Z" fill="#FE2B27"/><g><rect x="106" y="100" width="28" height="28" fill="#FFD200"/><rect x="168" y="94" width="28" height="28" fill="#FF73B0"/><rect x="166" y="134" width="28" height="28" fill="#00E05A"/></g>`,
    torso('#FFE69C', 3) + `<path d="M112 80h76v104h-76Z" fill="#FF8C00"/><path d="M112 84L108 26M188 84L192 26" stroke-width="13"/><path d="M112 84L108 26M188 84L192 26" stroke="#FF8C00" stroke-width="6"/><rect x="126" y="104" width="48" height="34" fill="#FFA700"/><path d="M136 104V84M150 104V78M163 104V88" stroke-width="7"/>`,
    torso('#FED7D7', 4) + `<path d="M118 20q32 40 64 0l8 10q-40 46-80 0Z" fill="#FF73B0"/><path d="M160 66l-34 48h20l-8 40 38-52h-22Z" fill="#FFD200"/><path d="M136 46v26M164 46v26" fill="none"/>`,
    torso('#00E05A', 5) + `<path d="M126 14q24 28 48 0" fill="none"/><path d="M128 86q0-26 24-26t24 22q0 16-22 24v14" fill="none" stroke-width="11"/><circle cx="154" cy="142" r="7" fill="#000"/><path d="M100 170h100" stroke-dasharray="9 7" fill="none"/>`
  ];
  const HAND = i => `<circle cx="74" cy="6" r="15" fill="${SKIN[i]}"/><circle cx="226" cy="6" r="15" fill="${SKIN[i]}"/>`;
  const trousers = (c, end = 142) => `<path d="M100 -4H200L206 ${end}H160L150 44 140 ${end}H94Z" fill="${c}"/>`;
  const shoes = (c, sole = '#fff') => `<path d="M92 140h50v28H72q0-20 20-22ZM158 140h50v6q20 2 20 22H158Z" fill="${c}"/><path d="M72 168h70M158 168h70" stroke="${sole === '#fff' ? '#000' : sole}" stroke-width="8"/>`;
  const LEGS = [
    HAND(0) + trousers('#1F87FC') + '<path d="M97 124h45M158 124h46" fill="none"/>' + shoes('#fff'),
    HAND(1) + `<path d="M112 80h28v66h-28ZM160 80h28v66h-28Z" fill="${SKIN[1]}"/><path d="M100 -4H200L224 92H76Z" fill="#000"/><path d="M122 4l-14 86M150 4v86M178 4l14 86" stroke="#fff"/>` + shoes('#FE2B27'),
    HAND(2) + trousers('#FFE69C') + '<path d="M120 10l-6 124M180 10l6 124" fill="none" stroke-dasharray="8 7"/>' + shoes('#8D5524'),
    HAND(3) + trousers('#FF8C00') + '<rect x="92" y="54" width="34" height="38" fill="#FFA700"/><rect x="174" y="70" width="34" height="38" fill="#FFA700"/><path d="M100 54V36M112 54V30" stroke-width="6"/>' + shoes('#FFD200'),
    HAND(4) + `<path d="M104 90h32v56h-32ZM164 90h32v56h-32Z" fill="#fff"/><path d="M104 108h32M164 108h32" stroke="#FE2B27" stroke-width="7"/><path d="M100 -4H200L208 92H158L150 40 142 92H92Z" fill="#000"/><path d="M108 0l-6 90M192 0l6 90" stroke="#00E05A" stroke-width="7"/>` + shoes('#00CDFF'),
    HAND(5) + trousers('#FF73B0') + '<g fill="#fff"><circle cx="116" cy="40" r="9"/><circle cx="122" cy="96" r="9"/><circle cx="184" cy="34" r="9"/><circle cx="180" cy="92" r="9"/></g>' + shoes('#1F87FC')
  ];
  // the wardrobe on the pass is made of the same pieces (see pass.js)
  window.paper = { HEADS, BODIES, LEGS, SKIN, BG, face, eyes, smile, torso, trousers, shoes, HAND };
  const art = (inner, i) => `<svg viewBox="0 0 300 180" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="300" height="180" fill="${BG[i]}"/><g stroke="#000" stroke-width="5" stroke-linejoin="round" stroke-linecap="round">${inner}</g><path d="M0 0V180" stroke="#000" stroke-width="6"/></svg>`;
  const strips = [HEADS, BODIES, LEGS].map((set, r) => {
    const el = document.createElement('span');
    el.className = 'strip';
    // three copies, so the line never runs out on either side
    el.innerHTML = [...set, ...set, ...set].map((s, i) => art(s, i % 6)).join('');
    rows[r].append(el);
    return el;
  });

  const extra = [0, 0, 0], shown = [0, 0, 0];
  rows.forEach((row, r) => row.addEventListener('click', () => { extra[r]++; tag.textContent = 'Nice hybrid'; }));

  let W = 0, w = 0, lastTime = 0;
  function measure() {
    W = stage.clientWidth;
    w = narrow.matches ? Math.min(W * .62, stage.clientHeight * .195) : stage.clientHeight * .305;
    stage.style.setProperty('--w', w + 'px');
  }

  const place = t => { const i = Math.floor(clamp(t / 5) * 5), f = clamp(t / 5) * 5 - i; return i + inOut(seg(f, .56, 1)); };

  function render(u, time) {
    const k = 1 - Math.exp(-Math.min(100, time - lastTime) / 90); lastTime = time;
    strips.forEach((el, r) => {
      shown[r] = Math.abs(extra[r] - shown[r]) < .002 ? extra[r] : lerp(shown[r], extra[r], k);
      const at = (place(u - 1 - r * .09) + shown[r]) % 6 + 6;
      el.style.transform = `translateX(${W / 2 - (at + .5) * w}px)`;
    });
    const t = clamp((u - 1) / 5) * 5, i = Math.round(place(u - 1.09)), moving = t < 5 && t % 1 > .6 && t % 1 < .92;
    names.forEach((el, n) => el.classList.toggle('on', n === i && !moving && u > .7));
  }

  pinned($('#join'), 9, render);
  const begin = () => { if (!reduced.matches) measure(); };
  addEventListener('resize', begin); reduced.addEventListener('change', begin); begin();
  window.joinAt = (u, time = 4000) => render(u, time);
})();
