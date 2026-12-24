(() => {
  const demo = document.querySelector('#try-checklist')
  const find = selector => demo.querySelector(selector)
  const on = (action, handler) => find('[data-' + action + ']').addEventListener('click', handler)
  const photo = find('img')
  const sample = photo.dataset.src
  const alt = photo.alt
  const file = find('input')
  const question = find('#seal-question').textContent
  find('[data-question]').textContent = question
  find('[data-description]').textContent =
    'Daily inspection · Step 3 — ' + question + '\nNo · Failed\n' + find('[data-finding]').textContent

  function show(state) {
    if (state === 'photo') photo.src = sample
    demo.querySelectorAll('[data-state]').forEach(panel => {
      panel.hidden = !panel.dataset.state.split(' ').includes(state)
    })
    const focusTarget = state === 'complete' ? '[data-alerts]' : '[data-title]'
    find(focusTarget).focus({preventScroll:true})
  }
  let revision = 0
  function attach(url, message) {
    revision++
    if (photo.src.startsWith('blob:')) URL.revokeObjectURL(photo.src)
    if (url || !find('[data-state=photo]').hidden) photo.src = url || sample
    else photo.removeAttribute('src')
    photo.alt = !url || url === sample ? alt : 'Selected inspection photo'
    find('[data-feedback]').textContent = message
    find('[data-complete]').disabled = false
    file.value = ''
  }
  function reset() {
    show('check')
    attach(null, '')
  }
  on('reset', reset)
  find('[data-result=fail]').onclick = () => show('photo')
  on('upload', () => file.click())
  file.addEventListener('change', async () => {
    const image = file.files[0]
    if (!image) return
    if (!['image/jpeg','image/webp','image/png'].includes(image.type) || image.size > 10485760) {
      return attach(null, 'Choose a JPEG, PNG or WebP up to 10 MB.')
    }
    const current = ++revision
    find('[data-complete]').disabled = true
    const preview = new Image()
    const url = URL.createObjectURL(image)
    preview.src = url
    try {
      await preview.decode()
      if (current === revision) attach(url, 'Photo selected.')
      else URL.revokeObjectURL(url)
    } catch {
      URL.revokeObjectURL(url)
      if (current === revision) attach(null, 'Unable to open this photo. Try the sample photo.')
    }
  })
  on('complete', () => show('complete'))
  on('alerts', () => show('alerts'))
  on('raise', () => show('job'))
  demo.hidden = false
})()
