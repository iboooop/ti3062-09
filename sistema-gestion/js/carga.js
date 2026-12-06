/* carga.js · carga el proyecto publicado (data/proyecto-09.json) y actualiza el nombre de la tienda en datos antiguos */
/* ================= v10 · carga de datos: JSON publicado y nombre de la tienda ================= */
/* Cambia el nombre anterior de la tienda por Pink Tape en datos guardados o importados */
function migrarNombre() {
  try {
    const s = JSON.stringify(D);
    if (!/Pink Tape/.test(s)) return;
    const n = JSON.parse(s.replace(/Pink Tape/g, "Pink Tape").replace(/Pink Tape/g, "Pink Tape").replace(/Pink Tape/g, "Pink Tape").replace(/Pink Tape/g, "Pink Tape"));
    Object.keys(n).forEach((k) => (D[k] = n[k]));
  } catch (e) {}
}
migrarNombre();

/* Si este navegador no tiene nada guardado, parte con el proyecto publicado en data/proyecto-09.json
   (así la página publicada muestra el contenido real). Al abrir el archivo con doble clic el navegador
   no permite leer el JSON, y se usan los datos de ejemplo. */
(function cargarPublicado() {
  let hayGuardado = false;
  try { hayGuardado = !!localStorage.getItem(CLAVE); } catch (e) {}
  if (hayGuardado || location.protocol === "file:") return;
  const pedido = fetch("data/proyecto-09.json", { cache: "no-cache" });
  alListo(() => pedido
    .then((r) => (r.ok ? r.json() : null))
    .then((o) => {
      if (!o || !o.proyecto) return;
      Object.keys(D).forEach((k) => delete D[k]);
      Object.assign(D, o);
      migrarNombre();
      ir(actual);
    })
    .catch(() => {}));
})();
