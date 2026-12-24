(() => {
  const demo = document.querySelector('#try-checklist')
  const options = demo.querySelectorAll('[data-result]')
  const reset = demo.querySelector('[data-reset]')
  function show(state) {
    const result = state === 'job' ? 'fail' : state
    demo.querySelector('[data-count]').textContent = state === 'waiting' ? '2 of 3' : '3 of 3'
    demo.classList.toggle('answered', state !== 'waiting')
    for (const option of options) {
      option.setAttribute('aria-pressed', String(option.dataset.result === result))
      option.disabled = state === 'job'
    }
    for (const panel of demo.querySelectorAll('[data-state]')) {
      panel.hidden = panel.dataset.state !== state
    }
  }
  for (const option of options) {
    option.addEventListener('click', () => show(option.dataset.result))
  }
  demo.querySelector('[data-raise]').addEventListener('click', () => {
    show('job')
    reset.focus({preventScroll: true})
  })
  reset.addEventListener('click', () => {
    show('waiting')
    options[0].focus({preventScroll: true})
  })
  demo.hidden = false
})()
