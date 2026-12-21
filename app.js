// Das Pad: Tasten wählen ein Projekt. Ohne JavaScript sind alle Projekte untereinander sichtbar.
(() => {
  const keys = [...document.querySelectorAll('.pad .key')];
  const screens = keys.map((k) => document.getElementById(k.getAttribute('aria-controls')));
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function select(index, { focusKey = false, updateHash = true } = {}) {
    keys.forEach((key, i) => {
      const on = i === index;
      key.setAttribute('aria-selected', String(on));
      key.tabIndex = on ? 0 : -1;
      screens[i].hidden = !on;
    });
    if (focusKey) keys[index].focus();
    if (updateHash) history.replaceState(null, '', '#' + screens[index].id);
  }

  function tap(index) {
    keys[index].classList.add('tap');
    setTimeout(() => keys[index].classList.remove('tap'), 120);
  }

  keys.forEach((key, i) => {
    key.addEventListener('click', (e) => {
      e.preventDefault();
      select(i);
    });
    key.addEventListener('keydown', (e) => {
      // Pfeiltasten im 2×3-Raster
      const moves = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 2, ArrowUp: -2 };
      let next = null;
      if (e.key in moves) next = i + moves[e.key];
      if (e.key === 'Home') next = 0;
      if (e.key === 'End') next = keys.length - 1;
      if (next === null || next < 0 || next >= keys.length) return;
      e.preventDefault();
      select(next, { focusKey: true });
    });
  });

  // Ziffern 1–6 wie beim echten Makro-Pad
  document.addEventListener('keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey || e.repeat) return;
    if (e.target.closest('input, textarea, [contenteditable]')) return;
    const index = Number(e.key) - 1;
    if (!Number.isInteger(index) || index < 0 || index >= keys.length) return;
    select(index);
    tap(index);
  });

  const fromHash = screens.findIndex((s) => '#' + s.id === location.hash);
  select(fromHash >= 0 ? fromHash : 0, { updateHash: fromHash >= 0 });
  document.querySelector('.pad-hint').hidden = false;

  // Einmal beim Laden: die Symbole leuchten der Reihe nach auf
  if (!reduceMotion) {
    keys.forEach((key, i) => {
      setTimeout(() => key.classList.add('lit'), 120 + i * 70);
      setTimeout(() => key.classList.remove('lit'), 120 + i * 70 + 160);
    });
  }
})();
