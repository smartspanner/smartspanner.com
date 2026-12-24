(() => {
  const demo = document.querySelector('#try-checklist')
  const find = selector => demo.querySelector(selector)
  const on = (action, handler) => find('[data-' + action + ']').addEventListener('click', handler)
  const photo = find('img')
  const sample = photo.src
  const alt = photo.alt
  const caption = find('figcaption')
  const hint = caption.textContent
  const file = find('input')
  const note = find('#check-note')
  const description = find('#check-description')
  const assignee = find('select')
  const question = find('#seal-question').textContent
  const stages = {
    check: [1, 'Daily inspection'],
    photo: [2, 'Record the leak'],
    complete: [3, 'Inspection complete'],
    alerts: [4, 'Inspection alerts'],
    draft: [5, 'New work order'],
    job: [5, 'Work order created']
  }
  function show(state) {
    const [step, title] = stages[state]
    demo.querySelectorAll('[data-state]').forEach(panel => panel.hidden = panel.dataset.state !== state)
    demo.querySelectorAll('li').forEach((item, index) => {
      if (index + 1 === step) item.setAttribute('aria-current', 'step')
      else item.removeAttribute('aria-current')
    })
    find('[data-title]').textContent = title
    find('[data-title]').focus({preventScroll:true})
    if (demo.getBoundingClientRect().top < 0) demo.scrollIntoView({block:'start'})
  }
  let revision = 0
  function attach(url, message) {
    revision++
    if (photo.src.startsWith('blob:')) URL.revokeObjectURL(photo.src)
    photo.src = url || sample
    photo.alt = photo.src === sample ? alt : 'Selected inspection photo'
    caption.textContent = url ? 'Attached · Daily inspection · Step 3' : hint
    find('[data-feedback]').textContent = message
    find('[data-complete]').disabled = !url
    file.value = ''
  }
  function reset() {
    attach(null, 'Photos stay on this device.')
    note.value = note.defaultValue
    description.value = ''
    assignee.selectedIndex = 0
    for (const selector of ['[data-description]', '[data-finding]', '[data-owner]']) find(selector).textContent = ''
    show('check')
  }
  on('reset', reset)
  find('[data-result=fail]').onclick = () => show('photo')
  on('sample', () => attach(sample, '✓ Sample photo attached'))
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
      if (current === revision) attach(url, '✓ Photo attached on this device')
      else URL.revokeObjectURL(url)
    } catch {
      URL.revokeObjectURL(url)
      if (current === revision) attach(null, 'Unable to open this photo. Try the sample photo.')
    }
  })
  on('complete', () => {
    find('[data-question]').textContent = question
    find('[data-finding]').textContent = note.value.trim() || 'Seal leak reported.'
    show('complete')
  })
  on('alerts', () => show('alerts'))
  on('raise', () => {
    description.value = 'Daily inspection · Step 3 — ' + question + '\nNo · Failed\n' + find('[data-finding]').textContent
    show('draft')
  })
  on('save', () => {
    if (!description.value.trim()) description.value = ''
    if (!description.reportValidity()) return
    find('[data-description]').textContent = description.value
    find('[data-owner]').textContent = 'Assigned to ' + assignee.value + ' · Due today'
    show('job')
  })
  find('li').setAttribute('aria-current','step')
  demo.hidden = false
})()
