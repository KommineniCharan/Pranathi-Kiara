const PHONE_RE = /^[6-9]\d{9}$/;
const VISIT_TIME_SLOTS = [
  '10:00 AM',
  '11:00 AM',
  '12:00 PM',
  '01:00 PM',
  '02:00 PM',
  '03:00 PM',
  '04:00 PM',
  '05:00 PM',
  '06:00 PM',
];

function params() {
  const q = new URLSearchParams(window.location.search);
  return {
    utm_source: q.get('utm_source') || '',
    utm_medium: q.get('utm_medium') || '',
    utm_campaign: q.get('utm_campaign') || '',
    utm_adgroup_name: q.get('utm_adgroup_name') || '',
    utm_keyword: q.get('utm_keyword') || '',
    utm_term: q.get('utm_term') || '',
    keyword: q.get('keyword') || '',
    matchtype: q.get('matchtype') || '',
    device: q.get('device') || '',
    SRD_val: q.get('SRD_val') || q.get('srd') || '',
    fullurl: window.location.href || '',
    referrer: document.referrer || '',
  };
}

function fillTracking(form) {
  const p = params();
  Object.entries(p).forEach(([key, value]) => {
    const input = form.querySelector(`[name="${key}"]`);
    if (!input) return;
    // Keep server-rendered value when the query param is empty
    if (value !== '' || key === 'fullurl' || key === 'referrer') {
      input.value = value;
    }
  });
}

function normalizeIntent(intent) {
  if (intent === 'visit' || intent === 'site-visit') return 'site-visit';
  return intent || 'enquire';
}

function setMinVisitDate(form) {
  const visitInput = form.querySelector('[name="visit_date"]');
  if (!visitInput || visitInput.type !== 'date') return;
  const today = new Date();
  const yyyy = today.getFullYear();
  const mm = String(today.getMonth() + 1).padStart(2, '0');
  const dd = String(today.getDate()).padStart(2, '0');
  visitInput.min = `${yyyy}-${mm}-${dd}`;
}

function setIntentUI(form, intent) {
  const normalized = normalizeIntent(intent);
  const visit = form.querySelector('.js-visit-date');
  const label = form.querySelector('.js-submit-label');
  const visitInput = form.querySelector('[name="visit_date"]');
  const visitTime = form.querySelector('[name="visit_time"]');
  const intentInput = form.querySelector('[name="intent"]');

  if (intentInput && form.id !== 'siteVisitForm' && form.id !== 'inlineEnquiryForm') {
    intentInput.value = normalized;
  }

  if (normalized === 'site-visit') {
    visit?.removeAttribute('hidden');
    if (visitInput) visitInput.required = true;
    if (visitTime) visitTime.required = true;
    if (label && form.id !== 'siteVisitForm' && form.id !== 'inlineEnquiryForm') {
      label.textContent = 'Book site visit';
    }
  } else if (normalized === 'brochure') {
    visit?.setAttribute('hidden', '');
    if (visitInput) {
      visitInput.required = false;
      visitInput.value = '';
    }
    if (visitTime) {
      visitTime.required = false;
      visitTime.value = '';
    }
    if (label) label.textContent = 'Get brochure';
  } else {
    visit?.setAttribute('hidden', '');
    if (visitInput) {
      visitInput.required = false;
      visitInput.value = '';
    }
    if (visitTime) {
      visitTime.required = false;
      visitTime.value = '';
    }
    if (label) label.textContent = 'Submit Now';
  }

  setMinVisitDate(form);
}

let recaptchaLoading = null;
function loadRecaptcha(siteKey) {
  if (!siteKey) return Promise.resolve(null);
  if (window.grecaptcha?.execute) return Promise.resolve(window.grecaptcha);
  if (recaptchaLoading) return recaptchaLoading;
  recaptchaLoading = new Promise((resolve) => {
    const s = document.createElement('script');
    s.src = `https://www.google.com/recaptcha/api.js?render=${siteKey}`;
    s.async = true;
    s.onload = () => resolve(window.grecaptcha);
    s.onerror = () => resolve(null);
    document.head.appendChild(s);
  });
  return recaptchaLoading;
}

async function getToken(siteKey) {
  const grecaptcha = await loadRecaptcha(siteKey);
  if (!grecaptcha || !siteKey) return '';
  await new Promise((r) => grecaptcha.ready(r));
  try {
    return await grecaptcha.execute(siteKey, { action: 'enquiry' });
  } catch {
    return '';
  }
}

function trackLead(intent) {
  window.dataLayer = window.dataLayer || [];
  const payload = {
    event: 'generate_lead',
    event_category: 'engagement',
    event_label: intent,
  };
  // Prefer gtag when GTM has installed it; otherwise dataLayer for GTM triggers
  if (typeof window.gtag === 'function') {
    window.gtag('event', 'generate_lead', {
      event_category: 'engagement',
      event_label: intent,
    });
    return;
  }
  window.dataLayer.push(payload);
}

function validate(form) {
  const name = form.name.value.trim();
  const phone = form.phone.value.trim();
  const email = form.email.value.trim();
  const interested = form.interested?.value || '';
  const configuration = form.configuration.value;
  const intent = normalizeIntent(form.intent.value);
  const visitTime = form.visit_time?.value || '';

  if (name.length < 2) return 'Please enter your name.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return 'Enter a valid email address.';
  if (!PHONE_RE.test(phone)) return 'Enter a valid 10-digit Indian mobile number.';
  if (!interested) return 'Please tell us if you are interested in buying.';
  if (!configuration) return 'Please select your preferred flat type and budget.';
  if (intent === 'site-visit' && !form.visit_date?.value) {
    return 'Please choose a preferred visit date.';
  }
  if (intent === 'site-visit' && form.visit_time && !visitTime) {
    return 'Please choose a preferred visit time.';
  }
  if (visitTime && !VISIT_TIME_SLOTS.includes(visitTime)) {
    return 'Please select a valid visit time slot.';
  }
  return '';
}

let submitInFlight = false;

async function onSubmit(event) {
  event.preventDefault();
  if (submitInFlight) return;

  const form = event.currentTarget;
  const status = form.querySelector('.form-status');
  const submit = form.querySelector('[type="submit"]');
  const error = validate(form);
  status.className = 'form-status';
  if (error) {
    status.textContent = error;
    status.classList.add('is-error');
    return;
  }

  fillTracking(form);
  submitInFlight = true;
  submit.disabled = true;
  status.textContent = 'Sending…';

  const siteKey = document.body.dataset.recaptchaSitekey || '';
  const freshToken = await getToken(siteKey);
  if (!freshToken) {
    status.textContent = 'Security check failed. Please refresh and try again.';
    status.classList.add('is-error');
    submit.disabled = false;
    submitInFlight = false;
    return;
  }
  if (form.recaptcha_token) form.recaptcha_token.value = freshToken;
  const tokenInput = form.querySelector('[name="token"]');
  if (tokenInput) tokenInput.value = freshToken;

  const intent = normalizeIntent(form.querySelector('[name="intent"]')?.value || 'enquire');
  const formData = new FormData(form);
  // Map website fields to mail.php expected keys
  formData.set('countryCode', formData.get('country_code') || '+91');
  formData.set('location', formData.get('interested') || '');
  formData.set('flattype', formData.get('interested') || '');
  formData.set('budget', formData.get('configuration') || '');
  formData.set('intent', intent);
  formData.set('token', freshToken);
  formData.set('recaptcha_token', freshToken);

  try {
    const res = await fetch('mail.php', {
      method: 'POST',
      body: formData,
      redirect: 'follow',
    });
    const finalUrl = res.url || '';
    const text = await res.text();

    if (
      finalUrl.includes('thankyou') ||
      /thank\s*you/i.test(text) ||
      res.redirected
    ) {
      trackLead(intent);
      window.location.href = intent === 'brochure' ? 'thankyou-brochure.php' : 'thankyou.php';
      return;
    }

    const failMsg = text.replace(/<[^>]+>/g, ' ').trim();
    throw new Error(failMsg || 'Something went wrong. Please try again.');
  } catch (err) {
    status.textContent = err.message || 'Unable to send. Please call sales.';
    status.classList.add('is-error');
  } finally {
    submit.disabled = false;
    submitInFlight = false;
  }
}

export function initForms() {
  const siteKey = document.body.dataset.recaptchaSitekey || '';
  document.querySelectorAll('.js-enquiry-form').forEach((form) => {
    fillTracking(form);
    setIntentUI(form, form.querySelector('[name="intent"]')?.value || 'enquire');
    form.addEventListener('submit', onSubmit);
    form.addEventListener('focusin', () => loadRecaptcha(siteKey), { once: true });
  });

  const enquiryModalEl = document.getElementById('enquiryModal');
  const enquiryModal =
    enquiryModalEl && window.bootstrap ? new bootstrap.Modal(enquiryModalEl) : null;
  const modalForm = document.getElementById('modalEnquiryForm');
  const enquiryTitle = document.getElementById('enquiryModalTitle');

  const siteVisitModalEl = document.getElementById('siteVisitModal');
  const siteVisitModal =
    siteVisitModalEl && window.bootstrap ? new bootstrap.Modal(siteVisitModalEl) : null;
  const siteVisitForm = document.getElementById('siteVisitForm');

  document.querySelectorAll('.js-open-enquiry').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const source = btn.dataset.source || 'unknown';
      const intent = normalizeIntent(btn.dataset.intent || 'enquire');
      const config = btn.dataset.config || '';

      // Site-visit CTAs open the dedicated modal
      if (intent === 'site-visit' && siteVisitModal && siteVisitForm) {
        siteVisitForm.querySelector('[name="source"]').value = source;
        if (config && [...siteVisitForm.configuration.options].some((o) => o.value === config)) {
          siteVisitForm.configuration.value = config;
        }
        setIntentUI(siteVisitForm, 'site-visit');
        siteVisitModal.show();
        return;
      }

      if (!modalForm || !enquiryModal) return;
      modalForm.querySelector('[name="source"]').value = source;
      modalForm.querySelector('[name="intent"]').value = intent;
      if (config && [...modalForm.configuration.options].some((o) => o.value === config)) {
        modalForm.configuration.value = config;
      }
      setIntentUI(modalForm, intent);
      if (enquiryTitle) {
        enquiryTitle.textContent =
          intent === 'brochure' ? 'Download brochure' : 'Enquire now';
      }
      enquiryModal.show();
    });
  });

  document.querySelectorAll('.js-open-site-visit').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      if (!siteVisitForm || !siteVisitModal) return;
      const source = btn.dataset.source || 'site-visit';
      const config = btn.dataset.config || '';
      siteVisitForm.querySelector('[name="source"]').value = source;
      siteVisitForm.querySelector('[name="intent"]').value = 'site-visit';
      if (config && [...siteVisitForm.configuration.options].some((o) => o.value === config)) {
        siteVisitForm.configuration.value = config;
      }
      const status = siteVisitForm.querySelector('.form-status');
      if (status) {
        status.className = 'form-status';
        status.textContent = '';
      }
      setIntentUI(siteVisitForm, 'site-visit');
      siteVisitModal.show();
    });
  });
}
