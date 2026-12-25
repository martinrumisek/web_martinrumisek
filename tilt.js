// Jemné naklápění busty: myš na počítači, gyroskop na mobilu.
(function () {
  const MAX = 10; // stupně
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  function initTilt(el) {
    if (!el || reduce.matches) return;
    let tx = 0, ty = 0, raf = 0;

    const apply = () => {
      raf = 0;
      el.style.transform = `rotateX(${(-ty * MAX).toFixed(2)}deg) rotateY(${(tx * MAX).toFixed(2)}deg)`;
    };
    const set = (x, y) => {
      tx = Math.max(-1, Math.min(1, x));
      ty = Math.max(-1, Math.min(1, y));
      if (!raf) raf = requestAnimationFrame(apply);
    };

    window.addEventListener('pointermove', (e) => {
      if (e.pointerType === 'touch') return;
      set((e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1);
    }, { passive: true });
    document.addEventListener('pointerleave', () => set(0, 0));

    const onOrient = (e) => {
      if (e.gamma == null || e.beta == null) return;
      set(e.gamma / 25, (e.beta - 45) / 25);
    };
    const listenOrient = () => window.addEventListener('deviceorientation', onOrient, { passive: true });

    const DOE = window.DeviceOrientationEvent;
    if (DOE && typeof DOE.requestPermission === 'function') {
      // iPhone: gyroskop jen po klepnutí a povolení; bez něj zůstane busta klidná.
      el.addEventListener('click', () => {
        DOE.requestPermission().then((s) => { if (s === 'granted') listenOrient(); }).catch(() => {});
      }, { once: true });
    } else if (DOE) {
      listenOrient();
    }
  }

  window.initTilt = initTilt;
  document.querySelectorAll('[data-tilt]').forEach(initTilt);
})();
