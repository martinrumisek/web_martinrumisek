/* Jméno v liště: skryté, dokud je vidět velký nadpis se jménem. */
(function () {
  const m = document.querySelector('.mono'), h1 = document.querySelector('.hero h1');
  if (!m || !h1 || !('IntersectionObserver' in window)) return;
  new IntersectionObserver(([e]) => m.classList.toggle('name-hidden', e.isIntersecting), { rootMargin: '-80px 0px 0px 0px' }).observe(h1);
})();
/* Monogram se po načtení jednou otočí na fotku a zpět, jako pozdrav. */
(function () {
  const m = document.querySelector('.mono');
  if (!m || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  setTimeout(() => m.classList.add('is-flipped'), 1400);
  setTimeout(() => m.classList.remove('is-flipped'), 3800);
})();
