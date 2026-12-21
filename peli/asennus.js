(() => {
  const ua = navigator.userAgent;
  const ios = /iPhone|iPad|iPod/.test(ua) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const android = /Android/.test(ua);
  if ((!ios && !android) || navigator.standalone ||
      matchMedia('(display-mode: standalone), (display-mode: fullscreen), (display-mode: minimal-ui)').matches) return;

  const game = !!document.getElementById('canvas');
  const key = 'alastalo.asennus';
  const requested = game && location.hash === '#asennus';
  if (requested) history.replaceState(null, '', location.pathname + location.search);
  let seen;
  try { seen = localStorage.getItem(key); } catch {}
  if (game && seen && !requested) return;

  const box = document.createElement('dialog');
  box.id = 'asennus';
  box.setAttribute('aria-labelledby', 'asennusotsikko');
  const firefox = /Firefox/.test(ua);
  const chrome = /Chrome\//.test(ua) && !/SamsungBrowser|EdgA|OPR|; wv/.test(ua);
  const steps = ios ? [
    ['<svg viewBox="0 0 24 24" width="21" height="21" style="vertical-align:middle" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 15V2m-5 5 5-5 5 5M7 10H4v12h16V10h-3"/></svg>', 'Avaa peli Safarissa ja napauta <b>Jaa</b>. Se voi olla myös kolmen pisteen valikossa.'],
    ['+', 'Vieritä valikkoa alas ja valitse <b>Lisää Koti-valikkoon</b>.'],
    ['✓', 'Jos näet valinnan <b>Avaa verkkoappina</b>, laita se päälle. Napauta <b>Lisää</b>.']
  ] : [
    ['⋮', firefox ? 'Avaa pelisivulla Firefoxin valikko.' : chrome ? 'Avaa pelisivulla Chromen valikko.' : 'Avaa peli Chromessa ja napauta valikkopainiketta.'],
    ['+', firefox ? 'Valitse <b>Asenna</b> tai <b>Lisää aloitusnäyttöön</b>.' : 'Valitse <b>Lisää aloitusnäyttöön</b> tai <b>Asenna ja luo pikakuvake</b>.'],
    ['✓', 'Valitse <b>Asenna</b> ja vahvista asennus.']
  ];
  box.innerHTML = `
    <h2 id="asennusotsikko">Saat salista enemmän näkyviin!</h2>
    <div id="kutsu">Lisää peli kotinäytöllesi, niin voit pelata ilman selaimen työkalupalkkeja.</div>
    <div id="vaiheet" hidden>
      ${game ? '' : '<a href="peli/index.html#asennus">Avaa peli ja ohje</a>Lisää kotinäytölle pelisivu, jotta pääset suoraan saliin.'}
      <ol>${steps.map(([icon, text]) => `<li><span aria-hidden="true">${icon}</span><div>${text}</div></li>`).join('')}</ol>
      Käynnistä peli laivakuvakkeesta ja käännä laite vaakatasoon.
    </div>
    <div class="toimet">
      <button id="asenna" hidden>Asenna peli</button>
      <button id="avaaohje">Näytä ohje</button>
      <button id="jatka">${game ? 'Jatka selaimessa' : 'Sulje ohje'}</button>
    </div>`;
  document.body.append(box);
  const find = id => box.querySelector('#' + id);
  const install = find('asenna');
  function show(detail) {
    find('vaiheet').hidden = !detail;
    find('kutsu').hidden = find('avaaohje').hidden = detail;
    find('asennusotsikko').textContent = detail ?
      'Peli kotinäytölle · ' + (ios ? 'iPhone ja iPad' : 'Android') : 'Saat salista enemmän näkyviin!';
    if (!box.open) box.showModal();
    box.scrollTop = 0;
  }
  function remember(value) {
    try { localStorage.setItem(key, value); } catch {}
  }
  // Keep the game's window-level keyboard shortcuts out of the dialog.
  for (const type of ['keydown', 'keyup']) box.addEventListener(type, e => e.stopPropagation());
  let installed = false;
  box.onclose = () => {
    if (game) {
      if (!installed) remember('seen');
      document.getElementById('canvas').focus();
    }
  };
  find('jatka').onclick = () => box.close();
  find('avaaohje').onclick = () => show(true);
  if (android) {
    window.addEventListener('beforeinstallprompt', event => {
      if (!event.prompt || (game && !box.open)) return;
      event.preventDefault();
      install.hidden = false;
      install.onclick = async () => {
        install.hidden = true;
        try {
          await event.prompt();
          if ((await event.userChoice).outcome === 'accepted') box.close();
        } catch { show(true); }
      };
    });
    window.addEventListener('appinstalled', () => {
      installed = true;
      remember('installed');
      box.close();
      document.querySelectorAll('.asennusvihje').forEach(el => el.remove());
    });
  }
  if (game) {
    show(requested);
  } else {
    document.querySelectorAll('a[href="peli/index.html"]').forEach((link, index) => {
      const hint = document.createElement('aside');
      hint.className = 'asennusvihje';
      hint.innerHTML = (index ? '' : '<b>Pelaatko puhelimella tai tabletilla?</b><div>Jos tahdot saliin astua niin, etteivät selaimen palkit ja muut nykyajan kotkotukset ole silmän tiellä, ota peli kotinäytöllesi. Eikä maksa penniäkään!</div>') +
        '<button aria-haspopup="dialog">Näytä asennusohje →</button>';
      hint.querySelector('button').onclick = () => show(true);
      link.after(hint);
    });
  }
})();
