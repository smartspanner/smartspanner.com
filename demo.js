// Prepare the same brief for the local preview and the release form.
(() => {
  const form = document.querySelector('#demo-request');
  const result = document.querySelector('#demo-result');
  const list = result?.querySelector('dl');

  const source = form.elements.ss_hear_about_us;
  const other = form.elements.ss_hear_about_us_other;
  const otherWrap = document.getElementById('ss-hear-about-us-other-wrap');

  function updateSource() {
    source.setCustomValidity(source.value ? '' : 'Please tell us how you heard about us');
    otherWrap.hidden = source.value !== 'other';
    if (otherWrap.hidden) other.value = '';
  }

  source.addEventListener('change', updateSource);
  window.addEventListener('pageshow', updateSource);
  updateSource();

  form.addEventListener('submit', event => {
    event.preventDefault();
    const data = new FormData(form);
    const brief = [
      ['Session', data.get('Session')],
      ['Focus', data.getAll('Focus').join(', ')],
      ['Current system', data.get('Current')],
      ['Attendees', data.get('Audience').trim()],
      ['Example to cover', data.get('Scenario').trim()],
      ['Availability', data.get('Availability').trim()]
    ].filter(([, value]) => value);
    // Keep the existing Message and ExpectedUsers fields separate.
    form.elements.Message.value = brief.map(([label, value]) => label + ': ' + value).join('\n');
    if (!result) return;
    list.replaceChildren();
    for (const [label, value] of [
      ['First name', data.get('FirstName').trim()],
      ['Email', data.get('Email')],
      ['Expected users', data.get('ExpectedUsers')],
      ...brief
    ]) {
      if (!value) continue;
      const term = document.createElement('dt');
      const detail = document.createElement('dd');
      term.textContent = label;
      detail.textContent = value;
      list.append(term, detail);
    }
    form.hidden = true;
    result.hidden = false;
    result.querySelector('h2').focus();
  }, true);

  result?.querySelector('button').addEventListener('click', () => {
    result.hidden = true;
    form.hidden = false;
    form.elements.FirstName.focus();
  });
  form.querySelector('button').disabled = false;
})();
