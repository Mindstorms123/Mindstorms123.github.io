// Kontaktdaten im Impressum erst im Browser zusammensetzen.
// Im HTML stehen sie nur rückwärts und Base64-kodiert, sichtbar ist eine Fassung mit versteckten Störzeichen.
(() => {
  const decode = (s) => new TextDecoder().decode(Uint8Array.from(atob(s), (c) => c.charCodeAt(0))).split('').reverse().join('');
  document.querySelectorAll('.obf-addr').forEach((el) => {
    const lines = decode(el.dataset.o).split('\n');
    el.replaceChildren(...lines.flatMap((line, i) => (i ? [document.createElement('br'), line] : [line])));
  });
  document.querySelectorAll('.obf-mail').forEach((el) => {
    const mail = decode(el.dataset.o);
    el.textContent = mail;
    el.href = 'mailto:' + mail;
  });
})();
