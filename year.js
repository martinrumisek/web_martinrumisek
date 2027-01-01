/* Rok v patičce: v HTML je záložní hodnota, tady se nastaví aktuální. */
(function () {
  const y = String(new Date().getFullYear());
  document.querySelectorAll('.yr').forEach((el) => { el.textContent = y; });
})();
