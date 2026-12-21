const picker = document.querySelector('.type-picker')
const headline = document.querySelector('#headline')

function selectTypeface(font) {
  headline.dataset.font = font
  for (const button of picker.children) {
    button.setAttribute('aria-pressed', String(button.dataset.font === font))
  }
}

const requestedFont = new URLSearchParams(location.search).get('font')
const selected = [...picker.children].find(button => button.dataset.font === requestedFont)
selectTypeface((selected || picker.firstElementChild).dataset.font)
picker.hidden = false
for (const button of picker.children) {
  button.addEventListener('click', () => {
    selectTypeface(button.dataset.font)
    const url = new URL(location.href)
    url.searchParams.set('font', button.dataset.font)
    history.replaceState(null, '', url)
  })
}

const narrow = matchMedia("(max-width: 760px)")
const views = {
  asset: ['asset-record.png', 'Forklift asset record with location, model and photograph',
    'Find the machine and its service history.', 'asset-management-software', 'Asset management'],
  schedule: ['work-order-calendar.png', 'Monthly calendar of planned work orders',
    'Check upcoming work by date.', 'maintenance-scheduling-software', 'Maintenance scheduling'],
  work: ['work-order.png', 'Work order for fire call point testing',
    'See who owns the job and what needs doing.', 'work-order-management-software', 'Work orders'],
  mobile: [new URL("mobile.webp", document.baseURI).href, 'Mobile app showing assigned jobs and due dates',
    'Check your jobs and due dates on the move.', 'mobile-cmms', 'Mobile app']
}

const controls = document.querySelector('#product')
const screenLink = document.querySelector('.screen')
const image = screenLink.querySelector('img')
const images = new URL('.', image.src)
const featureLink = document.querySelector('figcaption a')
const siteRoot = new URL('../', featureLink.href)

function showView(name) {
  const [file, alt, caption, slug, label] = views[name]
  for (const button of controls.children) {
    button.setAttribute('aria-pressed', String(button.dataset.view === name))
  }
  screenLink.href = new URL(file, images)
  image.width = name === 'mobile' ? 420 : 1600
  image.height = name === 'mobile' ? 910 : 1000
  image.alt = alt
  image.src = screenLink.href
  document.querySelector('figcaption span').textContent = caption
  featureLink.href = new URL(slug + '/', siteRoot)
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
