(() => {
  const demo = document.querySelector('#try-checklist')
  const find = selector => demo.querySelector(selector)
  const on = (action, handler) => find('[data-' + action + ']').addEventListener('click', handler)
  const photo = find('img')
  const sample = photo.dataset.src
  const alt = photo.alt
  const file = find('input')
  const description = find('#check-description')
  const assignee = find('select')
  const question = find('#seal-question').textContent
  const prompt = find('#check-prompt')
  const instructions = {
    check: [...prompt.childNodes],
    photo: ['Select Record photo to attach the evidence and complete the checklist.'],
    complete: ['Open Inspection alerts to see the fault that needs attention.'],
    alerts: ['Create a work order from the alert. The failed check and photo carry over.'],
    draft: ['Review the description, choose who will repair the pump and create the work order.'],
    job: ['The repair is now linked to the original inspection. Reset to try again.']
  }
  const stages = {
    check: 'Daily inspection',
    photo: 'Photo required · Seal leak',
    complete: 'Inspection complete',
    alerts: 'Inspection alerts',
    draft: 'New work order',
    job: 'Work order created'
  }
  function show(state) {
    if (state === 'photo') photo.src = sample
    demo.querySelectorAll('[data-state]').forEach(panel => panel.hidden = panel.dataset.state !== state)
    prompt.replaceChildren(...instructions[state])
    find('[data-title]').textContent = stages[state]
    find('[data-title]').focus({preventScroll:true})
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
    description.value = ''
    assignee.selectedIndex = 0
    for (const selector of ['[data-description]', '[data-finding]', '[data-owner]']) find(selector).textContent = ''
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
  on('complete', () => {
    find('[data-question]').textContent = question
    find('[data-finding]').textContent = 'Water dripping from the shaft seal.'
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
  demo.hidden = false
})()
