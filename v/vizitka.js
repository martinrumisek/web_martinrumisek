/* Vizitka: kontaktní údaje jsou zašifrované (AES-GCM). Klíč je jen v adrese za znakem #
   z QR kódu nebo NFC tagu, prohlížeč ho neposílá na server.
   - Po otevření se klíč z adresního řádku odstraní (zkopírovaný odkaz vizitku neotevře)
     a uloží se v tomto prohlížeči, takže záložka i zástupce na ploše fungují i bez QR kódu.
   - „Přidat na plochu“ vrátí klíč do adresy, aby ho obsahoval i uložený zástupce (iPhone). */
(function () {
  const $ = (s) => document.querySelector(s);
  const KEY = 'rumisek-vizitka';
  const store = {
    get() { try { return localStorage.getItem(KEY) || sessionStorage.getItem(KEY) || ''; } catch (e) { return ''; } },
    set(v) { try { localStorage.setItem(KEY, v); } catch (e) { try { sessionStorage.setItem(KEY, v); } catch (_) {} } },
    del() { try { localStorage.removeItem(KEY); sessionStorage.removeItem(KEY); } catch (e) {} },
  };
  const fromB64u = (s) => {
    s = s.replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '=';
    return Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
  };
  const locked = () => { $('.locked').hidden = false; };
  let key = '';

  async function open() {
    const fromUrl = location.hash.slice(1);
    key = fromUrl || store.get();
    if (location.hash) history.replaceState(null, '', location.pathname);
    if (!key || !window.KARTA || !window.crypto || !crypto.subtle) return locked();
    try {
      const k = await crypto.subtle.importKey('raw', fromB64u(key), 'AES-GCM', false, ['decrypt']);
      const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: fromB64u(KARTA.iv) }, k, fromB64u(KARTA.data));
      store.set(key);
      render(JSON.parse(new TextDecoder().decode(plain)));
    } catch (e) {
      // starý nebo špatný klíč: zkusit ještě uložený, jinak zamknout
      if (fromUrl && store.get() && store.get() !== fromUrl) return open();
      store.del();
      locked();
    }
  }

  function saveContact(d) {
    const file = new File([d.vcard], d.soubor, { type: 'text/vcard' });
    const url = URL.createObjectURL(file);
    const a = document.createElement('a');
    a.href = url; a.download = d.soubor; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
  }

  /* Návody podle zařízení a prohlížeče. */
  const SHARE = '<span class="glyph" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 15V3M8 7l4-4 4 4M6 11H5a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-8a1 1 0 0 0-1-1h-1"/></svg></span>';
  const GUIDE = {
    ios: {
      safari: { name: 'Safari', steps: [
        `Klepněte na <b>Sdílet</b> ${SHARE} (dole uprostřed, nebo nejdřív na <b>⋯</b>).`,
        'Sjeďte níž a vyberte <b>Přidat na plochu</b>. Pro záložku zvolte <b>Přidat záložku</b>.',
        'Potvrďte <b>Přidat</b> vpravo nahoře.' ] },
      chrome: { name: 'Chrome', steps: [
        `Klepněte na <b>Sdílet</b> ${SHARE} vpravo v adresním řádku.`,
        'Vyberte <b>Přidat na plochu</b>.',
        'Potvrďte <b>Přidat</b>. Záložku uložíte přes <b>⋯</b> → <b>Přidat do záložek</b>.' ] },
      other: { name: 'Jiný', steps: [
        `V menu prohlížeče najděte <b>Sdílet</b> ${SHARE}.`,
        'Vyberte <b>Přidat na plochu</b> (nebo <b>Přidat záložku</b>).',
        'Když volba chybí, otevřete vizitku v Safari a postupujte tam.' ] },
    },
    android: {
      chrome: { name: 'Chrome', steps: [
        'Klepněte vpravo nahoře na <b>⋮</b>.',
        'Vyberte <b>Přidat na plochu</b> a pak <b>Přidat</b>.',
        'Záložku uložíte v tom samém menu přes <b>☆</b>.' ] },
      samsung: { name: 'Samsung Internet', steps: [
        'Klepněte vpravo dole na <b>☰</b>.',
        'Vyberte <b>Přidat stránku do</b> → <b>Domovská obrazovka</b>.',
        'Pro záložku zvolte <b>Přidat stránku do</b> → <b>Záložky</b>.' ] },
      firefox: { name: 'Firefox', steps: [
        'Klepněte na <b>⋮</b> (vpravo nahoře nebo dole).',
        'Vyberte <b>Přidat na domovskou obrazovku</b> (v novějších verzích pod <b>Uložit</b>).',
        'Záložku uložíte přes <b>☆</b> ve stejném menu.' ] },
    },
    desktop: {
      chrome: { name: 'Chrome / Edge', steps: [
        'Klikněte na <b>☆</b> vpravo v adresním řádku, nebo stiskněte <b>Ctrl + D</b> (Mac <b>⌘ + D</b>).',
        'Potvrďte <b>Hotovo</b>.' ] },
      safari: { name: 'Safari', steps: [
        'Stiskněte <b>⌘ + D</b>, nebo v menu <b>Záložky</b> → <b>Přidat záložku</b>.',
        'Vyberte složku a potvrďte <b>Přidat</b>.' ] },
      firefox: { name: 'Firefox', steps: [
        'Klikněte na <b>☆</b> v adresním řádku, nebo stiskněte <b>Ctrl + D</b> (Mac <b>⌘ + D</b>).',
        'Potvrďte <b>Uložit</b>.' ] },
    },
  };
  function detect() {
    const ua = navigator.userAgent;
    if (/iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1))
      return ['ios', /CriOS/.test(ua) ? 'chrome' : /FxiOS|EdgiOS|OPiOS/.test(ua) ? 'other' : 'safari'];
    if (/Android/.test(ua))
      return ['android', /SamsungBrowser/.test(ua) ? 'samsung' : /Firefox/.test(ua) ? 'firefox' : 'chrome'];
    return ['desktop', /Firefox/.test(ua) ? 'firefox' : (/Safari/.test(ua) && !/Chrome|Chromium|Edg/.test(ua)) ? 'safari' : 'chrome'];
  }
  function guide(sheet) {
    const seg = sheet.querySelector('.seg'), chips = sheet.querySelector('.chips'), list = sheet.querySelector('.steps');
    let [dev, br] = detect();
    const draw = () => {
      seg.querySelectorAll('button').forEach((b) => b.setAttribute('aria-selected', b.dataset.dev === dev));
      const browsers = GUIDE[dev];
      if (!browsers[br]) br = Object.keys(browsers)[0];
      chips.innerHTML = Object.entries(browsers).map(([k, v]) =>
        `<button type="button" role="tab" data-br="${k}" aria-selected="${k === br}">${v.name}</button>`).join('');
      list.innerHTML = browsers[br].steps.map((s) => `<li>${s}</li>`).join('');
    };
    seg.addEventListener('click', (e) => { const b = e.target.closest('[data-dev]'); if (b) { dev = b.dataset.dev; br = ''; draw(); } });
    chips.addEventListener('click', (e) => { const b = e.target.closest('[data-br]'); if (b) { br = b.dataset.br; draw(); } });
    draw();
  }

  function render(d) {
    const set = (k, href, text) => { const a = $(`[data-k="${k}"]`); a.href = href; a.querySelector('b').textContent = text; };
    set('tel', 'tel:' + d.tel, d.telText);
    set('email', 'mailto:' + d.email, d.email);
    set('web', d.web, d.webText);
    $('.save').addEventListener('click', () => saveContact(d));

    const sheet = $('.sheet');
    guide(sheet);
    $('.keep').addEventListener('click', () => {
      history.replaceState(null, '', location.pathname + '#' + key); // zástupce/záložka si uloží adresu i s klíčem
      if (sheet.showModal) sheet.showModal(); else sheet.setAttribute('open', '');
    });
    sheet.querySelector('.close').addEventListener('click', () => sheet.close ? sheet.close() : sheet.removeAttribute('open'));
    sheet.addEventListener('click', (e) => { if (e.target === sheet && sheet.close) sheet.close(); });
    $('.unlocked').hidden = false;
  }

  open();
})();
