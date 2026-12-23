(() => {
  const viewer = document.querySelector('#screenshot')
  if (!viewer?.showModal) return

  const frame = viewer.querySelector('.viewer-image')
  const zoom = viewer.querySelector('.viewer-zoom')
  const image = new Image()
  frame.append(image)

  function setZoom(expanded) {
    frame.classList.toggle('expanded', expanded)
    zoom.textContent = expanded ? 'Fit to screen' : 'Zoom in'
    frame.scrollTo(0, 0)
  }

  for (const link of document.querySelectorAll('main a[href$=".webp"]')) {
    const preview = link.querySelector('img')
    if (!preview) continue
    link.setAttribute('aria-haspopup', 'dialog')
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
      event.preventDefault()
      image.alt = preview.alt
      image.src = link.href
      setZoom(false)
      viewer.showModal()
    })
  }

  zoom.addEventListener('click', () => setZoom(!frame.classList.contains('expanded')))
  image.addEventListener('click', () => zoom.click())
  viewer.querySelector('.viewer-close').addEventListener('click', () => viewer.close())
  viewer.addEventListener('click', event => {
    if (event.target === viewer || event.target === frame) viewer.close()
  })
})()
