/* Contact capture only: never read or transmit assessment answers or results. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const dialog = $('ma-print-dialog');
  const form = $('ma-print-form');
  if (!dialog || !form) return;
  // Honour contact submissions already made through the original print gate.
  const audit = document.getElementById('aa-report');
  const result = audit || $('ma-result');
  const unlockKey = audit ? 'smartspanner-audit-print-unlocked-v1' : 'smartspanner-assessment-print-unlocked-v1';
  let unlocked = false;
  let submitting = false;
  try {unlocked = sessionStorage.getItem(unlockKey) === 'yes';} catch (_) { /* In-memory fallback. */ }
  function updateAccess() {
    $('ma-full-report').hidden = !unlocked;
    $('ma-report-preview').hidden = unlocked;
  }
  function close() {
    dialog.close();
    if (!result.hidden) (unlocked ? $('ma-full-report-title') : $('ma-unlock')).focus({preventScroll:true});
  }
  function print() {if (dialog.open) dialog.close();window.print();}
  updateAccess();
  function openGate() {
    if (unlocked) return;
    dialog.showModal();
    if (submitting) $('ma-print-close').focus();
    else $('ma-print-name').focus();
  }
  $('ma-unlock').addEventListener('click',openGate);
  $('ma-print').addEventListener('click',() => {if (unlocked) print();else openGate();});
  $('ma-print-close').addEventListener('click',close);
  $('ma-print-cancel').addEventListener('click',close);
  dialog.addEventListener('close',() => {if (!submitting) form.reset();});
  // The hidden report is also excluded from native printing until unlocked.
  form.addEventListener('submit',async event => {
    event.preventDefault();
    if (submitting || unlocked) return;
    const name = $('ma-print-name');
    const email = $('ma-print-email');
    name.value = name.value.trim();
    email.value = email.value.trim();
    if (!form.reportValidity()) return;
    submitting = true;
    $('ma-print-error').textContent = '';
    $('ma-print-submit').disabled = true;
    $('ma-print-submit').textContent = 'Unlocking…';
    form.setAttribute('aria-busy','true');
    try {
      await window.submitSmartSpannerLead(form, {
        firstname: name.value, email: email.value,
        lead_source_detail: audit ? 'Audit Readiness Assessment: Full Report' : 'Maintenance Assessment: Full Report'
      });
      unlocked = true;
      try {sessionStorage.setItem(unlockKey,'yes');} catch (_) { /* Do not retain contact details. */ }
      form.reset();
      updateAccess();
      close();
      if (!result.hidden) $('ma-full-report-title').scrollIntoView({block:'start'});
    } catch (failure) {
      let message = 'We couldn’t confirm your request. Please try again.';
      if (failure.status === 422) message = 'Please check your first name and email address.';
      else if (failure.status === 429) message = 'Please wait a minute and try again.';
      $('ma-print-error').textContent = message + ' Your conclusion is still available, and your answers have not been sent.';
      if (dialog.open) $('ma-print-error').focus();
    } finally {
      submitting = false;
      $('ma-print-submit').disabled = false;
      $('ma-print-submit').textContent = 'Unlock my full report →';
      form.removeAttribute('aria-busy');
      if (!dialog.open) form.reset();
    }
  });
})();
