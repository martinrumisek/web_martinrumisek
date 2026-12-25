/* Co umím: výrazy ve větě se samy střídají; klik, najetí nebo fokus vybere výraz a zastaví střídání.
   Bez JS jsou vidět všechny popisy. */
(function () {
  const root = document.querySelector('.skills');
  if (!root) return;
  const picks = [...root.querySelectorAll('.pick')];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const STEP = 4500;
  let i = 0, timer = 0, auto = !reduce, inView = false;

  const show = (idx) => {
    i = idx;
    picks.forEach((p, n) => {
      const on = n === idx;
      p.setAttribute('aria-expanded', on);
      p.classList.remove('is-timing');
      document.getElementById(p.getAttribute('aria-controls')).classList.toggle('is-active', on);
    });
    if (auto && inView) { void picks[idx].offsetWidth; picks[idx].classList.add('is-timing'); }
  };
  const tick = () => { show((i + 1) % picks.length); };
  const start = () => { if (auto && !timer) { show(i); timer = setInterval(tick, STEP); } };
  const stop = () => { clearInterval(timer); timer = 0; picks.forEach(p => p.classList.remove('is-timing')); };
  const userPick = (n) => { auto = false; stop(); root.classList.add('is-chosen'); show(n); };

  root.classList.add('is-interactive');
  const hint = root.querySelector('.skills-hint');
  if (hint && matchMedia('(hover: none)').matches) hint.textContent = 'Ťukněte na zvýrazněný výraz';
  picks.forEach((p, n) => {
    p.addEventListener('click', () => userPick(n));
    p.addEventListener('mouseenter', () => { if (matchMedia('(hover: hover)').matches) userPick(n); });
    p.addEventListener('focus', () => userPick(n));
  });
  show(0);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([e]) => { inView = e.isIntersecting; inView ? start() : stop(); }, { threshold: 0.4 }).observe(root);
  }
})();
