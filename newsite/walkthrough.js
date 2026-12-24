(() => {
  const dialog = document.querySelector('#overview')
  const player = dialog.querySelector('iframe')
  const videoTitle = dialog.querySelector('h2')
  const overviewTitle = videoTitle.textContent
  for (const link of document.querySelectorAll('a[aria-controls="overview"]')) {
    link.addEventListener('click', event => {
      if (!dialog.showModal || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
      event.preventDefault()
      const vimeo = link.hostname === 'vimeo.com'
      const portrait = link.hasAttribute('data-walkthrough')
      dialog.classList.toggle('portrait', portrait)
      videoTitle.textContent = player.title = link.dataset.walkthrough || overviewTitle
      dialog.showModal()
      player.src = vimeo
        ? 'https://player.vimeo.com/video' + link.pathname + '?dnt=1&autoplay=1'
        : link.href.replace('/play/', '/embed/') + '?autoplay=true'
    })
  }
  dialog.addEventListener('close', () => player.removeAttribute('src'))
})()
