/* The rules. Seven cards stand on a ruler that slides under a red guide line. */
(() => {
  const stage = $('#rules-stage'), track = $('#track'), ruler = $('#ruler'), cards = [...track.children], reading = $('#reading');
  let W = 0, cm = 130, from = 0, to = 0, card = 420;

  function measure() {
    W = stage.clientWidth;
    cm = matchMedia('(max-width: 760px)').matches ? 90 : 130;
    card = cards[0].offsetWidth;
    from = W * .62; to = W / 2 - track.scrollWidth + card / 2;
    const n = Math.ceil((from - to + W) / cm);
    ruler.style.width = n * cm + W + 'px';
    ruler.innerHTML = Array.from({ length: n + 12 }, (_, i) => `<b style="left:${i * cm + 2}px">${i}</b>`).join('');
  }

  function render(u) {
    const x = lerp(from, to, seg(u, .95, 4.8));
    track.style.transform = `translateX(${x}px)`;
    // the ruler starts one screen before the first card
    ruler.style.transform = `translateX(${x - Math.ceil(from / cm) * cm}px)`;
    reading.textContent = ((W / 2 - x) / cm + Math.ceil(from / cm)).toFixed(1) + ' cm';
    cards.forEach((el, i) => { const left = x + el.offsetLeft; el.classList.toggle('on', u > .7 && left < W * .84 && left > -card * .92); });
  }

  pinned($('#rules'), 6, render);
  const begin = () => { if (reduced.matches) track.removeAttribute('style'); else measure(); };
  addEventListener('resize', begin); reduced.addEventListener('change', begin); document.fonts.ready.then(begin); begin();
  window.rulesAt = render;
})();
