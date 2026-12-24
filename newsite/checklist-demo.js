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
  const prompt = find('#check-prompt')
  const instructions = {
    check: [...prompt.childNodes],
    photo: ['Select Record photo to attach the evidence and complete the checklist.'],
    complete: ['The failed seal check raised an alert. Find it alongside the other checklist results.'],
    alerts: ['Select Raise WO on the pending pump alert to create a repair job.'],
    job: ['The repair is now linked to the original inspection. Reset to try again.']
  }
  const stages = {
    check: 'Daily inspection',
    photo: 'Photo required · Seal leak',
    complete: 'Checklist complete',
    alerts: 'Checklist alerts',
    job: 'Work order raised'
  }
  function show(state) {
    if (state === 'photo') photo.src = sample
    demo.querySelectorAll('[data-state]').forEach(panel => panel.hidden = panel.dataset.state !== state)
    find('[data-checks]').hidden = state !== 'check' && state !== 'complete'
    find('[data-alerts]').hidden = state !== 'complete'
    find('[data-asset]').hidden = state === 'alerts'
    find('[data-bar]').textContent = state === 'alerts' ? 'Packing hall' :
      state === 'job' ? 'Repair work' : 'Report the leaking pump seal'
    prompt.replaceChildren(...instructions[state])
    find('[data-title]').textContent = stages[state]
    const focusTarget = state === 'complete' ? '[data-alerts]' : '[data-title]'
    find(focusTarget).focus({preventScroll:true})
    if (demo.getBoundingClientRect().top < 0) demo.scrollIntoView({block:'start'})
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
    attach(null, 'Photos stay on this device.')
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
      if (current === revision) attach(url, 'Photo selected. It stays on this device.')
      else URL.revokeObjectURL(url)
    } catch {
      URL.revokeObjectURL(url)
      if (current === revision) attach(null, 'Unable to open this photo. Try the sample photo.')
    }
  })
  on('complete', () => show('complete'))
  on('alerts', () => show('alerts'))
  on('raise', () => {
    find('[data-description]').textContent =
      'Daily inspection · Step 3 — ' + question + '\nNo · Failed\n' + find('[data-finding]').textContent
    show('job')
  })
  demo.hidden = false
})()
