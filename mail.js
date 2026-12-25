/* E-mail se skládá až v prohlížeči, aby ho nesebraly roboty, které jen čtou HTML. */
(function () {
  const r = (s) => s.split('').reverse().join('');
  document.querySelectorAll('a.mail[data-u]').forEach((a) => {
    const addr = r(a.dataset.u) + '\u0040' + r(a.dataset.d);
    a.textContent = addr;
    a.href = 'mai' + 'lto:' + addr;
  });
})();
