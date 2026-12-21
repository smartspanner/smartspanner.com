(() => {
  const menu = document.querySelector('.ss-menu')
  const navigation = document.querySelector('#ss-navigation')
  const compact = matchMedia('(max-width: 1150px)')

  function setMenu(open) {
    menu.hidden = !compact.matches
    menu.setAttribute('aria-expanded', String(open))
    menu.textContent = open ? 'Close' : 'Menu'
    navigation.hidden = compact.matches && !open
    document.body.classList.toggle('ss-open', open)
    for (const element of document.querySelectorAll('body > :is(main,footer)')) {
      element.inert = open
    }
  }

  menu.addEventListener('click', () => setMenu(navigation.hidden))
  navigation.addEventListener('click', () => setMenu(false))
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !menu.hidden && !navigation.hidden) {
      setMenu(false)
      menu.focus()
    }
  })
  compact.addEventListener('change', () => setMenu(false))
  setMenu(false)
})()
