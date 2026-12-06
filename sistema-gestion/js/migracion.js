/* migracion.js · actualiza datos guardados con el nombre anterior de la tienda */
/* ================= v10 · nombre de la tienda: Pink Tape ================= */
(function migrarNombre() {
  try {
    const s = JSON.stringify(D);
    if (!/Disquer[ií]a/.test(s)) return;
    const n = JSON.parse(s.replace(/la Disquer\u00eda Nimbus/g, "Pink Tape").replace(/Disquer\u00eda Nimbus/g, "Pink Tape").replace(/la Disquer\u00eda/g, "Pink Tape").replace(/Disquer\u00eda/g, "Pink Tape"));
    Object.keys(n).forEach((k) => (D[k] = n[k]));
  } catch (e) {}
})();
