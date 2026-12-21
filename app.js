// Das Pad als Inhaltsverzeichnis: Tasten springen zu den Abschnitten,
// die Taste des sichtbaren Abschnitts leuchtet. Ziffern 1–6 wie am echten Pad.
(() => {
  const keys = [...document.querySelectorAll('.pad .key')];
  const sections = keys.map((k) => document.getElementById(k.dataset.target));
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function mark(index) {
    keys.forEach((key, i) => {
      if (i === index) key.setAttribute('aria-current', 'true');
      else key.removeAttribute('aria-current');
    });
  }

  function tap(index) {
    keys[index].classList.add('tap');
    setTimeout(() => keys[index].classList.remove('tap'), 140);
  }

  function go(index) {
    const target = sections[index];
    target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
    history.replaceState(null, '', '#' + target.id);
    mark(index);
  }

  keys.forEach((key, i) => {
    key.addEventListener('click', (e) => {
      e.preventDefault();
      tap(i);
      go(i);
    });
  });

  document.addEventListener('keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey || e.repeat) return;
    if (e.target.closest('input, textarea, select, [contenteditable]')) return;
    const index = Number(e.key) - 1;
    if (!Number.isInteger(index) || index < 0 || index >= keys.length) return;
    tap(index);
    go(index);
  });

  // Welcher Abschnitt ist gerade in der Mitte des Bildschirms?
  const visible = new Map();
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => visible.set(entry.target, entry.isIntersecting));
    const index = sections.findIndex((s) => visible.get(s));
    if (index >= 0) mark(index);
    else if (window.scrollY < sections[0].offsetTop - window.innerHeight / 2) mark(-1);
  }, { rootMargin: '-45% 0px -50% 0px' });
  sections.forEach((s) => observer.observe(s));

  // Einmal beim Laden: die Symbole leuchten der Reihe nach auf
  if (!reduceMotion) {
    keys.forEach((key, i) => {
      setTimeout(() => key.classList.add('lit'), 250 + i * 80);
      setTimeout(() => key.classList.remove('lit'), 250 + i * 80 + 180);
    });
  }
})();

// Kontaktformular: ohne Seitenwechsel senden (ohne JavaScript geht es per normalem POST)
(() => {
  const form = document.querySelector('.contact-form');
  if (!form) return;
  const status = form.querySelector('.form-status');
  const button = form.querySelector('button[type="submit"]');

  // hCaptcha erst nach der Einwilligung laden: vorher keine Anfrage an fremde Server
  const consent = form.querySelector('input[name="consent"]');
  const slot = form.querySelector('.captcha');
  const SITEKEY = '50b2fe65-b00b-4b9e-ad62-3ba471098be2'; // Web3Forms-Schlüssel für das kostenlose Paket
  let widget = null;
  let loading = false;
  window.onCaptchaReady = () => {
    widget = window.hcaptcha.render(slot, { sitekey: SITEKEY });
  };
  consent.addEventListener('change', () => {
    if (!consent.checked || loading) return;
    loading = true;
    slot.hidden = false;
    const s = document.createElement('script');
    s.src = 'https://js.hcaptcha.com/1/api.js?recaptchacompat=off&render=explicit&onload=onCaptchaReady&hl=en';
    s.async = true;
    s.onerror = () => { loading = false; status.className = 'form-status err'; status.textContent = 'The spam protection could not be loaded. Please reach me on LinkedIn instead.'; };
    document.head.appendChild(s);
  });
  const resetCaptcha = () => { if (widget !== null) window.hcaptcha.reset(widget); };

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const token = widget !== null ? window.hcaptcha.getResponse(widget) : '';
    if (!token) {
      status.className = 'form-status err';
      status.textContent = 'Please confirm that you are not a robot.';
      return;
    }
    button.disabled = true;
    status.className = 'form-status';
    status.textContent = 'Sending…';
    // Betreff mit Namen, damit man die Mail im Posteingang sofort zuordnen kann
    const body = new FormData(form);
    const name = (body.get('name') || '').toString().trim();
    if (name) body.set('subject', `Portfolio: message from ${name}`);
    try {
      const res = await fetch(form.action, {
        method: 'POST',
        headers: { Accept: 'application/json' },
        body,
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || data.success === false) throw new Error(data.message || res.status);
      form.reset();
      resetCaptcha();
      status.classList.add('ok');
      status.textContent = 'Thank you, your message has been sent.';
    } catch (err) {
      console.warn('Web3Forms:', err.message);
      resetCaptcha(); // ein Captcha-Token gilt nur einmal
      status.classList.add('err');
      status.textContent = 'The message could not be sent. Please try again later or reach me on LinkedIn.';
    } finally {
      button.disabled = false;
    }
  });
})();
