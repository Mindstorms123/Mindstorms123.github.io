// Das Pad als Inhaltsverzeichnis: Tasten springen zu den Abschnitten,
// die Taste des sichtbaren Abschnitts leuchtet. Ziffern 1–6 wie am echten Pad.
(() => {
  const keys = [...document.querySelectorAll('.rail .key')];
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
