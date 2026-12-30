  // HubSpot forms. Keeps local styling while submitting to HubSpot's Forms API.
  (function() {
    const hubspotForms = document.querySelectorAll('.js-hubspot-lead-form, .js-hubspot-demo-form');

    if (!hubspotForms.length) {
      return;
    }

    function getCookie(name) {
      const match = document.cookie.match(new RegExp('(^|; )' + name + '=([^;]*)'));
      return match ? decodeURIComponent(match[2]) : '';
    }

    function getValue(form, names) {
      for (const name of names) {
        const field = form.querySelector('[name="' + name + '"]');
        if (field && field.value.trim()) {
          return field.value.trim();
        }
      }

      return '';
    }

    function getCheckedValues(form, name) {
      return Array.from(form.querySelectorAll('[name="' + name + '"]:checked'))
        .map(function(field) {
          return field.value.trim();
        })
        .filter(Boolean)
        .join(';');
    }

    function buildLeadFields(form) {
      return [
        { name: 'firstname', value: getValue(form, ['FirstName', 'Name']) },
        { name: 'email', value: getValue(form, ['WorkEmail', 'Email']) },
        { name: 'lead_gen_name', value: form.dataset.leadGenName || '' }
      ].filter(function(field) {
        return field.value;
      });
    }

    function buildDemoFields(form) {
      const source = getValue(form, ['ss_hear_about_us']);
      const other = source === 'other' ? getValue(form, ['ss_hear_about_us_other']) : '';
      const message = getValue(form, ['Message']);

      return [
        { name: 'firstname', value: getValue(form, ['FirstName']) },
        { name: 'lastname', value: getValue(form, ['LastName']) },
        { name: 'email', value: getValue(form, ['Email']) },
        { name: 'phone', value: getValue(form, ['Telephone']) },
        { name: 'preferred_contact_method', value: getCheckedValues(form, 'PreferredContactMethod') },
        { name: 'expected_number_of_users', value: getValue(form, ['ExpectedUsers']) },
        { name: 'demo_reason', value: getCheckedValues(form, 'DemoReason') },
        { name: 'demo_reason_other', value: getValue(form, ['DemoReasonOther']) },
        { name: 'ss_hear_about_us', value: source },
        { name: 'message', value: other ? [message, 'Heard about us (other): ' + other].filter(Boolean).join('\n') : message }
      ].filter(function(field) {
        return field.value;
      });
    }

    function buildFields(form) {
      if (form.classList.contains('js-hubspot-demo-form')) {
        return buildDemoFields(form);
      }

      return buildLeadFields(form);
    }

    function showError(form) {
      let error = form.querySelector('.hubspot-form-error');

      if (!error) {
        error = document.createElement('p');
        error.className = 'hubspot-form-error';
        error.style.color = '#b42318';
        error.style.fontSize = '13px';
        error.style.marginTop = '12px';
        error.textContent = 'Sorry, something went wrong. Please try again or email sales@smartspanner.com.';
        form.appendChild(error);
      }

      error.hidden = false;
    }

    function hideError(form) {
      const error = form.querySelector('.hubspot-form-error');

      if (error) {
        error.hidden = true;
      }
    }

    hubspotForms.forEach(function(form) {
      form.addEventListener('submit', function(event) {
        event.preventDefault();
        hideError(form);

        if (!form.checkValidity()) {
          form.reportValidity();
          return;
        }

        const portalId = form.dataset.hubspotPortalId;
        const formId = form.dataset.hubspotFormId;
        const region = form.dataset.hubspotRegion || 'na1';
        const redirectUrl = form.dataset.hubspotRedirect;
        const submitButton = form.querySelector('[type="submit"]');
        const originalButtonText = submitButton ? submitButton.textContent : '';
        const marketingConsent = window.SmartspannerConsent && window.SmartspannerConsent.allowed('marketing');
        const hutk = marketingConsent ? getCookie('hubspotutk') : '';
        const payload = {
          fields: buildFields(form).concat(window.SmartspannerLeads ? window.SmartspannerLeads.attributionFields() : []),
          context: {
            pageUri: window.location.origin + window.location.pathname,
            pageName: document.title
          }
        };

        if (hutk) {
          payload.context.hutk = hutk;
        }

        if (submitButton) {
          submitButton.disabled = true;
          submitButton.textContent = 'Submitting...';
        }

        fetch('https://api.hsforms.com/submissions/v3/integration/submit/' + portalId + '/' + formId, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(payload)
        })
          .then(function(response) {
            if (!response.ok) {
              throw new Error('HubSpot form submission failed');
            }

            if (window.SmartspannerLeads) {
              window.SmartspannerLeads.recordSuccessfulSubmission(form);
            }

            window.location.href = redirectUrl;
          })
          .catch(function() {
            if (submitButton) {
              submitButton.disabled = false;
              submitButton.textContent = originalButtonText;
            }

            showError(form);
          });
      });
    });
  })();
