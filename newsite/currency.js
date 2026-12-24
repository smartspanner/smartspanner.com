(() => {
  const menu = document.querySelector('.ss-market');
  const choices = [...menu.querySelectorAll('[data-currency]')];
  const switcher = document.querySelector('.currencies');
  const key = 'smartspanner_currency';
  const valid = code => choices.some(button => button.dataset.currency === code);

  function display(code) {
    for (const button of choices) {
      const current = button.dataset.currency === code;
      button.setAttribute('aria-pressed', current);
      if (current) menu.querySelector('summary span').textContent = button.textContent;
    }
    switcher?.querySelectorAll('[data-code]').forEach(button => {
      button.setAttribute('aria-pressed', button.dataset.code === code);
    });
    document.querySelectorAll('[data-price]').forEach(price => {
      price.hidden = price.dataset.price !== code;
    });
    document.dispatchEvent(new Event('smartspanner:currency'));
  }

  function choose(code) {
    if (!valid(code)) return;
    try { localStorage.setItem(key, code); } catch { /* Storage is optional. */ }
    if (switcher) {
      const url = new URL(location.href);
      url.searchParams.set('currency', code);
      history.replaceState(history.state, '', url);
    }
    display(code);
  }

  function restore() {
    const requested = switcher && new URLSearchParams(location.search).get('currency');
    let saved;
    try { saved = localStorage.getItem(key); } catch { /* Use the default. */ }
    display(valid(requested) ? requested : valid(saved) ? saved : 'GBP');
  }

  switcher?.addEventListener('click', event => choose(event.target.dataset.code));
  if (switcher) switcher.hidden = false;
  function close() {
    menu.open = false;
    menu.querySelector('summary').focus();
  }
  for (const button of choices) {
    button.addEventListener('click', () => {
      choose(button.dataset.currency);
      close();
    });
  }
  menu.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.open) close();
  });
  document.addEventListener('click', event => {
    if (!menu.contains(event.target)) menu.open = false;
  });
  window.addEventListener('pageshow', restore);
  restore();
})();
