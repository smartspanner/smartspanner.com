(() => {
  const link = document.querySelector('.recorded-demo');
  link.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const player = document.createElement('iframe');
    player.title = link.dataset.videoName;
    player.className = 'recorded-player';
    const url = new URL(link.href);
    url.searchParams.set('autoplay', '1');
    player.src = url.href;
    player.allow = 'autoplay; fullscreen; picture-in-picture';
    link.replaceWith(player);
    player.focus();

    let detach;
    function syncAnalytics() {
      if (window.SmartspannerConsent?.allowed('analytics')) {
        detach ??= window.SmartspannerVideoAnalytics?.attach(player, link);
      } else {
        detach?.();
        detach = undefined;
      }
    }
    syncAnalytics();
    document.addEventListener('smartspanner:consent', syncAnalytics);
  });
})();
