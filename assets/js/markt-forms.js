(() => {
  const endpoint = 'https://tenx.fraction.app/smartspanner-forms/api';
  const attempts = new WeakMap();

  async function submit(form, fields) {
    const method = form.dataset.marktForm;
    const marketing = form.elements.marketing.checked;
    const page = new URL(location.origin + location.pathname);
    const payload = {form: method, fields, marketing,
      notice: marketing ? form.querySelector('[data-marketing-notice]').textContent : ''};
    if (method !== 'cmms_assessment') {
      payload.analytics = !!window.SmartspannerConsent?.allowed('analytics');
      payload.ads = !!window.SmartspannerConsent?.allowed('marketing');
      if (payload.analytics && payload.ads) {
        for (const {name, value} of window.SmartspannerLeads?.attributionFields() || []) {
          page.searchParams.set(name, value);
        }
      }
    }
    payload.page = page.href;
    const signature = JSON.stringify(payload);
    let attempt = attempts.get(form);
    if (attempt?.signature !== signature) {
      attempt = {signature, id: crypto.randomUUID()};
      attempts.set(form, attempt);
    }
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 15000);
    try {
      const response = await fetch(endpoint + '/website/forms', {
        method: 'POST', headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({...payload, id: attempt.id}), credentials: 'omit',
        referrerPolicy: 'no-referrer', redirect: 'error', signal: controller.signal
      });
      if (response.status !== 202) throw Object.assign(new Error('Submission failed'), {status: response.status});
      const result = await response.json();
      if (result.accepted !== true) throw new Error('Unconfirmed submission');
      if (method !== 'demo_request' && method !== 'cmms_assessment') {
        if (!/^[a-f0-9-]{36}$/.test(result.pdf_version)) throw new Error('Missing PDF');
        const target = new URL(form.dataset.redirect, location.href);
        target.hash = 'pdf=' + result.pdf_version;
        return target.href;
      }
      return form.dataset.redirect;
    } finally {
      clearTimeout(timer);
    }
  }

  window.submitSmartSpannerLead = submit;
  const version = location.hash.match(/^#pdf=([a-f0-9-]{36})$/);
  const download = document.querySelector('[data-lead-confirmation] a[download], .lp-thankyou a[download]');
  if (version && download) {
    download.href = endpoint + '/lead-magnets/pdf/' + version[1];
    download.textContent = download.textContent.trim().replace(/\(HTML\)/i, '(PDF)');
  }

  for (const form of document.querySelectorAll('form[data-markt-form][data-redirect]')) {
    form.addEventListener('submit', async event => {
      event.preventDefault();
      const button = form.querySelector('[type=submit]');
      if (button.disabled || !form.reportValidity()) return;
      const data = new FormData(form);
      const fields = {
        firstname: (data.get('FirstName') || data.get('Name') || '').trim(),
        email: data.get('WorkEmail') || data.get('Email'),
        lead_source_detail: form.dataset.leadGenName || 'Demo request'
      };
      const lastName = data.get('LastName')?.trim();
      if (lastName) fields.lastname = lastName;
      if (form.dataset.marktForm === 'demo_request') {
        fields.session_choice = data.get('Session');
        const source = form.elements.ss_hear_about_us.selectedOptions[0].textContent;
        fields.message = [data.get('Message'), 'Heard about us: ' + source,
          data.get('ss_hear_about_us_other'), data.get('ExpectedUsers') && 'Expected users: ' + data.get('ExpectedUsers')
        ].filter(Boolean).join('\n');
      }
      const label = button.textContent;
      button.disabled = true;
      button.textContent = 'Submitting…';
      form.querySelector('.markt-form-error')?.remove();
      try {
        const redirect = await submit(form, fields);
        try { window.SmartspannerLeads?.recordSuccessfulSubmission(form); } catch (_) {}
        location.assign(redirect);
      } catch (error) {
        button.disabled = false;
        button.textContent = label;
        const message = document.createElement('p');
        message.className = 'markt-form-error';
        message.setAttribute('role', 'alert');
        message.textContent = error.status === 422 ? 'Please check your name and email address.' :
          'We couldn’t confirm your request. Please try again or email patrick.chester@smartspanner.com.';
        form.appendChild(message);
      }
    });
  }
})();
