const narrow = matchMedia("(max-width: 760px)")
const views = {
  asset: ['asset-record.png', 'Forklift asset record with location, model and photograph',
    'Every service, repair and inspection in one asset record.', 'asset-management-software', 'Asset management'],
  schedule: ['work-order-calendar.png', 'Monthly calendar of planned work orders',
    'See what’s due, what’s overdue and what’s coming next.', 'maintenance-scheduling-software', 'Maintenance scheduling'],
  work: ['work-order.png', 'Work order for fire call point testing',
    'Assign work, record findings and close the job.', 'work-order-management-software', 'Work orders'],
  mobile: ['mobile.webp', 'Mobile app showing assigned jobs and due dates',
    'Update jobs and check asset history on the workshop floor.', 'mobile-cmms', 'Mobile app']
}

const controls = document.querySelector('#product')
const screenLink = document.querySelector('.screen')
const image = screenLink.querySelector('img')
const previews = new URL('.', image.src)
const originals = new URL('.', screenLink.href)
const featureLink = document.querySelector('figcaption a')
const siteRoot = new URL('../', featureLink.href)

function showView(name) {
  const [file, alt, caption, slug, label] = views[name]
  for (const button of controls.children) {
    button.setAttribute('aria-pressed', String(button.dataset.view === name))
  }
  const preview = new URL(file.replace('.png', '.webp'), previews)
  screenLink.href = name === 'mobile' ? preview : new URL(file, originals)
  image.width = name === 'mobile' ? 420 : 1600
  image.height = name === 'mobile' ? 910 : 1000
  image.alt = alt
  image.src = preview
  document.querySelector('figcaption span').textContent = caption
  featureLink.href = name === 'work'
    ? new URL('work-order-management-software/', document.baseURI)
    : new URL(slug + '/', siteRoot)
  featureLink.textContent = label + ' →'
}

function resetLayout() {
  showView(narrow.matches ? 'mobile' : 'asset')
}

// The picture element selects the initial download before the script runs.
image.src = image.currentSrc || (narrow.matches ? screenLink.querySelector('source').srcset : image.src)
screenLink.querySelector('source').remove()
controls.hidden = false
for (const button of controls.children) {
  button.addEventListener('click', () => showView(button.dataset.view))
}
resetLayout()
narrow.addEventListener('change', resetLayout)

const overview = document.querySelector('.overview')
const dialog = document.querySelector('#overview')
const player = dialog.querySelector('iframe')
overview.addEventListener('click', event => {
  if (!dialog.showModal || event.ctrlKey || event.metaKey || event.shiftKey) return
  event.preventDefault()
  dialog.showModal()
  player.src = overview.href.replace('/play/', '/embed/') + '?autoplay=true'
})
dialog.addEventListener('close', () => player.removeAttribute('src'))

const practicePhotos = document.querySelectorAll('.practice-photos img')
for (const question of document.querySelectorAll('.practice details')) {
  question.addEventListener('toggle', () => {
    if (!question.open) return
    for (const photo of practicePhotos) {
      photo.setAttribute('aria-hidden', String(photo.id !== question.dataset.photo))
    }
  })
}
