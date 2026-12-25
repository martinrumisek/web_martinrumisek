/* Lamely: rovné svislé čáry, ale celek má organický, nepravidelný obrys (žádný obdélník). */
(function () {
  const PITCH = 14;
  // obrysy v % výšky prvku; body [x 0–1, y 0–100]
  const SHAPES = {
    hero: {
      top:    [[0, 62], [0.08, 40], [0.17, 12], [0.28, 4], [0.42, 6], [0.55, 3], [0.68, 10], [0.78, 15], [0.86, 26], [0.94, 44], [1, 56]],
      bottom: [[0, 90], [0.12, 91], [0.24, 97], [0.36, 98], [0.46, 93], [0.52, 92], [0.62, 98], [0.74, 99], [0.86, 95], [0.95, 87], [1, 84]],
      jitter: 1.6, fade: 0.86
    },
    card: {
      top:    [[0, 22], [0.15, 9], [0.32, 4], [0.5, 7], [0.66, 3], [0.82, 12], [1, 26]],
      bottom: [[0, 70], [0.2, 84], [0.4, 92], [0.6, 90], [0.8, 82], [1, 68]],
      jitter: 1.8, fade: 0.7
    }
  };
  function rand(seed) { return () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }; }
  function curve(pts, x) { // Catmull-Rom přes body
    let i = 0; while (i < pts.length - 2 && x > pts[i + 1][0]) i++;
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
    const t = (x - p1[0]) / ((p2[0] - p1[0]) || 1), t2 = t * t, t3 = t2 * t;
    return 0.5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3);
  }
  function build(el) {
    const w = el.clientWidth;
    if (!w || !el.clientHeight) return;
    const n = Math.max(8, Math.round(w / PITCH));
    if (el.dataset.n == n) return;
    el.dataset.n = n;
    const s = SHAPES[el.dataset.shape] || SHAPES.card, r = rand(20261225), frag = document.createDocumentFragment();
    el.style.setProperty('--rib-fade', (s.fade * 100) + '%');
    for (let i = 0; i < n; i++) {
      const x = (i + 0.5) / n;
      const top = curve(s.top, x) + (r() - 0.5) * 2 * s.jitter;
      const bottom = curve(s.bottom, x) + (r() - 0.5) * 2 * s.jitter;
      const rib = document.createElement('i');
      rib.style.cssText = `left:${(i * 100 / n).toFixed(3)}%;width:${(100 / n).toFixed(3)}%;top:${top.toFixed(2)}%;height:${Math.max(4, bottom - top).toFixed(2)}%`;
      frag.appendChild(rib);
    }
    el.replaceChildren(frag);
    el.classList.add('is-ribbed');
  }
  document.querySelectorAll('.flutes').forEach(el => {
    build(el);
    if ('ResizeObserver' in window) new ResizeObserver(() => build(el)).observe(el);
  });
})();
