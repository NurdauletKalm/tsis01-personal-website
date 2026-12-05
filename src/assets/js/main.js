// Progressive enhancements only: the site works without this file (NFR-08).
document.documentElement.classList.add('js');

const STORAGE_KEY = 'lang';

/* ---------- Mobile menu (NFR-01, AC-09) ---------- */
function initMenu() {
  const button = document.querySelector('.menu-toggle');
  const nav = document.getElementById(button?.getAttribute('aria-controls') || '');
  if (!button || !nav) return;

  const setOpen = (open) => {
    button.setAttribute('aria-expanded', String(open));
    nav.dataset.collapsed = String(!open);
    button.textContent = open ? button.dataset.labelClose : button.dataset.labelOpen;
  };

  button.hidden = false;
  setOpen(false);

  button.addEventListener('click', () => {
    setOpen(button.getAttribute('aria-expanded') !== 'true');
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && button.getAttribute('aria-expanded') === 'true') {
      setOpen(false);
      button.focus();
    }
  });
}

/* ---------- Remember the language choice (FR-02) ---------- */
function initLanguage() {
  const save = (lang) => {
    try {
      localStorage.setItem(STORAGE_KEY, lang);
    } catch {
      /* storage unavailable: ignore */
    }
  };
  document.querySelectorAll('.lang-switch a[hreflang]').forEach((link) => {
    link.addEventListener('click', () => save(link.getAttribute('hreflang')));
  });
}

/* ---------- Contact form (FR-11, NFR-08) ---------- */
const CODE_TO_KEY = {
  ok: 'msgSuccess',
  nameRequired: 'msgNameRequired',
  emailInvalid: 'msgEmailInvalid',
  messageLength: 'msgMessageLength',
  tooFast: 'msgTooFast',
  serverError: 'msgServerError',
  offline: 'msgOffline',
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function initForm() {
  const form = document.querySelector('form.contact-form');
  if (!form) return;
  form.noValidate = true; // replace native bubbles with localized messages

  const status = form.querySelector('.form-status');
  const submit = form.querySelector('button[type="submit"]');
  const fields = {
    name: form.elements.namedItem('name'),
    email: form.elements.namedItem('email'),
    message: form.elements.namedItem('message'),
  };

  const message = (code) => form.dataset[CODE_TO_KEY[code] || 'msgServerError'] || '';

  const showStatus = (code) => {
    status.textContent = message(code);
    status.dataset.state = code === 'ok' ? 'success' : 'error';
  };

  const setFieldError = (input, code) => {
    const errorEl = document.getElementById(`${input.id}-error`);
    if (code) {
      input.setAttribute('aria-invalid', 'true');
      if (errorEl) {
        errorEl.textContent = message(code);
        errorEl.hidden = false;
      }
    } else {
      input.removeAttribute('aria-invalid');
      if (errorEl) {
        errorEl.textContent = '';
        errorEl.hidden = true;
      }
    }
  };

  const validate = () => {
    const name = fields.name.value.trim();
    const email = fields.email.value.trim();
    const text = fields.message.value.trim();
    const errors = [];
    const check = (input, code, ok) => {
      setFieldError(input, ok ? null : code);
      if (!ok) errors.push({ input, code });
    };
    // Review R9: count Unicode code points like PHP mb_strlen (the server stays authoritative).
    const len = (s) => [...s].length;
    check(fields.name, 'nameRequired', len(name) >= 2 && len(name) <= 60);
    check(fields.email, 'emailInvalid', email.length <= 254 && EMAIL_RE.test(email));
    check(fields.message, 'messageLength', len(text) >= 10 && len(text) <= 2000);
    return errors;
  };

  // Show the result of a no-JS / redirected submission (?status=code#form).
  const params = new URLSearchParams(window.location.search);
  const initial = params.get('status');
  if (initial && CODE_TO_KEY[initial]) {
    showStatus(initial);
    // Review R8: move focus to the result so screen readers announce it and it is visible on small screens.
    status.setAttribute('tabindex', '-1');
    status.focus();
    status.scrollIntoView({ block: 'center' });
  }

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const errors = validate();
    if (errors.length) {
      showStatus(errors[0].code);
      errors[0].input.focus();
      return;
    }

    if (!navigator.onLine) {
      showStatus('offline');
      return;
    }

    const label = submit.textContent;
    submit.disabled = true;
    submit.textContent = form.dataset.sending || label;
    status.textContent = '';
    delete status.dataset.state;

    try {
      const response = await fetch(form.action, {
        method: 'POST',
        body: new FormData(form),
        headers: { Accept: 'application/json' },
        credentials: 'same-origin',
      });
      let data = null;
      try {
        data = await response.json();
      } catch {
        data = null;
      }
      const code = data && typeof data.code === 'string' ? data.code : 'serverError';
      showStatus(code);
      if (data && data.ok) form.reset();
    } catch {
      showStatus(navigator.onLine ? 'serverError' : 'offline');
    } finally {
      submit.disabled = false;
      submit.textContent = label;
    }
  });
}

initMenu();
initLanguage();
initForm();
