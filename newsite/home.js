const narrow = matchMedia("(max-width: 760px)")
const views = {
  asset: ['screens/assets.webp', 'Asset cards showing machine photos, locations and criticality',
    'Find a machine by its photo and open its service history.', 'asset-management-software', 'Asset management'],
  schedule: ['screens/week.webp', 'Weekly calendar with preventive work and breakdowns',
    'See where an urgent repair fits around planned work.', 'maintenance-scheduling-software', 'Maintenance scheduling'],
  work: ['screens/job.webp', 'High-priority mixer fault with details of similar jobs on the same machine',
    'Check who’s handling the fault and when it last happened.', 'work-order-management-software', 'Work orders'],
  report: ['screens/report.webp', 'Daily totals for work orders created, completed and cancelled',
    'Compare the jobs raised and completed each day.', 'reporting', 'Maintenance reports'],
  mobile: ['screens/mobile-dashboard.webp', 'Mobile dashboard showing assigned jobs, breakdowns and overdue work',
    'Check what’s overdue and what’s coming up in the next seven days.', 'mobile-cmms', 'Mobile app']
}

const controls = document.querySelector('#product')
const screenLink = document.querySelector('.screen')
const image = screenLink.querySelector('img')
const featureLink = document.querySelector('figcaption a')
const siteRoot = new URL("./", document.baseURI)

function showView(name) {
  const [file, alt, caption, slug, label] = views[name]
  for (const button of controls.children) {
    button.setAttribute('aria-pressed', String(button.dataset.view === name))
  }
  const preview = new URL(file, siteRoot)
  screenLink.href = preview
  image.classList.toggle('mobile-view', name === 'mobile')
  image.alt = alt
  image.src = preview
  document.querySelector('figcaption span').textContent = caption
  featureLink.href = new URL(slug + "/", siteRoot)
  featureLink.textContent = label + ' →'
}

function resetLayout() {
  showView(narrow.matches ? 'mobile' : controls.firstElementChild.dataset.view)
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

const dialog = document.querySelector('#overview')
const player = dialog.querySelector('iframe')
const videoTitle = dialog.querySelector('h2')
const overviewTitle = videoTitle.textContent
for (const link of document.querySelectorAll('a[aria-controls="overview"]')) {
  link.addEventListener('click', event => {
    if (!dialog.showModal || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    const vimeo = link.hostname === 'vimeo.com'
    const portrait = link.closest('.practice') !== null
    dialog.classList.toggle('portrait', portrait)
    videoTitle.textContent = player.title = portrait ? link.querySelector('h3').textContent : overviewTitle
    const directLink = dialog.querySelector('.video-link')
    directLink.textContent = vimeo ? 'Open on Vimeo ↗' : 'Open video ↗'
    directLink.hidden = !portrait
    directLink.href = link.href
    dialog.showModal()
    player.src = vimeo
      ? 'https://player.vimeo.com/video' + link.pathname + '?dnt=1&autoplay=1'
      : link.href.replace('/play/', '/embed/') + '?autoplay=true'
  })
}
dialog.addEventListener('close', () => player.removeAttribute('src'))
