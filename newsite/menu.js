(() => {
  const menu = document.querySelector('.ss-menu')
  const navigation = document.querySelector('#ss-navigation')
  const compact = matchMedia('(max-width: 1150px)')
  const groups = navigation.querySelectorAll('details')

  function closeGroups(except) {
    for (const group of groups) if (group !== except) group.open = false
  }

  function setMenu(open) {
    closeGroups()
    menu.hidden = !compact.matches
    menu.setAttribute('aria-expanded', String(open))
    menu.textContent = open ? 'Close' : 'Menu'
    navigation.hidden = compact.matches && !open
    document.body.classList.toggle('ss-open', open)
    if (open) navigation.scrollTop = 0
    for (const element of document.querySelectorAll('body > :is(main,footer)')) {
      element.inert = open
    }
  }

  for (const group of groups) {
    group.querySelector('summary').addEventListener('click', () => {
      closeGroups(group)
      if (compact.matches && !group.open) {
        requestAnimationFrame(() => group.querySelector('summary').scrollIntoView({block: 'start'}))
      }
    })
  }
  menu.addEventListener('click', () => setMenu(navigation.hidden))
  document.addEventListener('click', event => {
    if (event.target.closest('.ss-primary a')) setMenu(false)
    else if (!navigation.contains(event.target)) closeGroups()
  })
  document.addEventListener('focusin', event => {
    if (!compact.matches) closeGroups(event.target.closest('#ss-navigation details'))
  })
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return
    const active = navigation.querySelector('details[open]')
    if (active) {
      closeGroups()
      active.querySelector('summary').focus()
    } else if (compact.matches && !navigation.hidden) {
      setMenu(false)
      menu.focus()
    }
  })
  compact.addEventListener('change', () => setMenu(false))
  setMenu(false)
})()
