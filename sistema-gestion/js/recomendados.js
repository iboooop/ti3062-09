/* recomendados.js · controles recomendados según el tipo y el texto de cada requerimiento, y vista de Controles NIST por requerimiento */
/* ================= v13 · controles recomendados por requerimiento y sección NIST más simple ================= */
/* controles que suelen cumplir cada tipo de requerimiento (el primero es el más directo) */
const REC_TIPO = {
  funcional: ["SI-10", "AC-3"],
  seguridad: ["SC-7", "AC-6", "IA-2(1)", "AC-17", "SI-10"],
  disponibilidad: ["CP-9", "CP-10", "SA-9"],
  rendimiento: ["SC-5", "SI-4", "CM-6"],
  "auditoría": ["AU-2", "SI-4", "AC-2"],
  privacidad: ["SC-28", "SC-8", "AC-6"],
  mantenibilidad: ["CM-6", "CP-9"],
  usabilidad: ["AC-2", "IA-5"],
  escalabilidad: ["CP-10", "SC-5", "SA-9"]
};

/* puntaje: lo que dice el texto pesa más que el tipo; se muestran los 3 mejores que aún no están ligados */
function recomendados(r, n = 3) {
  const ya = new Set(D.controles.filter((k) => ligado(k, r.id)).map((k) => k.codigo));
  const base = REC_TIPO[r.tipo] || REC_TIPO.funcional;
  return catalogoTodo()
    .map((c) => ({ c, p: (c.claves && c.claves.test(r.texto || "") ? 2 : 0) + (base.includes(c.codigo) ? 1 + (base.length - base.indexOf(c.codigo)) / 10 : 0) }))
    .filter((x) => x.p > 0 && !ya.has(x.c.codigo))
    .sort((a, b) => b.p - a.p).slice(0, n).map((x) => x.c);
}
function chipsRecomendados(r) {
  const R = recomendados(r);
  return R.length ? `<div class="recs"><span>recomendados</span>${R.map((c) => `<button type="button" class="rec" data-rec="${c.codigo}" data-r="${r.id}" title="${c.nombre}: ${(c.riesgo || "").replace(/"/g, "&quot;")}">+ ${c.codigo}<small>${c.nombre}</small></button>`).join("")}</div>` : "";
}
function opcionesControl(r) {
  const ya = new Set(D.controles.filter((k) => ligado(k, r.id)).map((k) => k.codigo)), R = recomendados(r, 5).map((c) => c.codigo);
  const op = (c) => `<option value="${c.codigo}">${c.codigo} · ${c.nombre}</option>`;
  const libres = catalogoTodo().filter((c) => !ya.has(c.codigo));
  return `<option value="">+ control</option>${R.length ? `<optgroup label="Recomendados">${libres.filter((c) => R.includes(c.codigo)).map(op).join("")}</optgroup>` : ""}
    <optgroup label="Todo el catálogo">${libres.filter((c) => !R.includes(c.codigo)).map(op).join("")}</optgroup>`;
}

/* ---------- Controles NIST: primero "qué controla cada requerimiento", el catálogo queda plegado ---------- */
let catalogoAbierto = false;
function nist() {
  _nistBase();
  const v = $("vista"), g = v.querySelector(".grid");
  if (!g) return;
  /* 1 · explicación corta en vez de la ruta de 3 pasos */
  v.querySelector(".ruta-nist")?.insertAdjacentHTML("afterend", `<div class="que-hago"><b>¿Qué hago aquí?</b>
    <div class="flujo-n"><span class="fn r">Requerimiento<small>lo que la tienda debe cumplir</small></span><i>→</i><span class="fn c">Control NIST<small>la defensa que lo cumple</small></span><i>→</i><span class="fn p">Prueba<small>cómo demuestras que funciona</small></span></div>
    <p>A cada requerimiento le das uno o más controles (los <b>recomendados</b> se agregan con un clic). Cuando lo apliques en AWS, cámbialo a <b>implementado</b>. No hay límite de controles.</p></div>`);
  v.querySelector(".ruta-nist")?.remove();
  /* 2 · fuera los títulos de pasos y las sugerencias sueltas (ahora van en cada requerimiento) */
  v.querySelectorAll(".paso-tit").forEach((x) => x.remove());
  v.querySelector(".sugeridas")?.closest(".tarjeta")?.remove();
  /* 3 · tarjeta principal: controles por requerimiento */
  const filas = D.requerimientos.map((r) => {
    const ks = D.controles.filter((k) => ligado(k, r.id));
    return `<div class="rq-fila ${ks.length ? "" : "falta"}"><div class="rq-id"><b>${r.id}</b><small>${r.id.startsWith("RF") ? "funcional" : r.tipo || ""}</small></div>
      <div class="rq-tx">${(r.texto || "<i>sin descripción</i>").replace(/</g, "&lt;")}</div>
      <div class="rq-ctl"><div class="chips">${ks.map((k) => `<span class="chip ok ${k.estado === "implementado" ? "impl" : ""}" title="${infoCtl(k.codigo).nombre} · ${k.estado}">${k.codigo}<button data-desliga="${k.codigo}" data-r="${r.id}" aria-label="Quitar ${k.codigo}">×</button></span>`).join("") || `<span class="estado mal">sin control</span>`}
        <select class="inl mas" data-liga="${r.id}">${opcionesControl(r)}</select></div>${chipsRecomendados(r)}${typeof chipsEvidencia === "function" ? chipsEvidencia(r) : ""}</div></div>`;
  }).join("");
  const sin = D.requerimientos.filter((r) => !D.controles.some((k) => ligado(k, r.id))).length;
  v.querySelector(".mosaicos").insertAdjacentHTML("afterend", `<div class="vidrio tarjeta" id="porReq"><h2>Controles por requerimiento <span class="extra">${sin ? sin + " SIN CONTROL" : "TODOS PROTEGIDOS"}</span></h2>
    <p class="sub">Los recomendados salen del tipo de requerimiento y de lo que dice su descripción</p><div class="rq-lista">${filas || '<div class="vacio">Primero escribe tus requerimientos en la sección 5</div>'}</div></div>`);
  /* 4 · el catálogo completo queda al final y plegado */
  const cat = $("catalogo");
  if (cat) {
    const det = document.createElement("details"); det.className = "cat-plegado"; det.open = catalogoAbierto;
    det.innerHTML = `<summary>Ver el catálogo completo (${catalogoTodo().length} controles) · ventajas, advertencias y cómo se prueba cada uno</summary>`;
    cat.replaceWith(det); det.appendChild(cat);
    det.ontoggle = () => (catalogoAbierto = det.open);
    g.appendChild(det);
  }
  /* acciones de la tarjeta nueva */
  const re = () => { const y = scrollY; menu("nist"); nist(); scrollTo(0, y); };
  $("porReq").querySelectorAll("[data-rec]").forEach((b) => (b.onclick = () => { ligarControl(b.dataset.rec, b.dataset.r); aviso(`${b.dataset.rec} protege ahora a ${b.dataset.r}`); re(); }));
  $("porReq").querySelectorAll("[data-liga]").forEach((s) => (s.onchange = () => { if (!s.value) return; ligarControl(s.value, s.dataset.liga); aviso(`${s.value} protege ahora a ${s.dataset.liga}`); re(); }));
  $("porReq").querySelectorAll("[data-desliga]").forEach((b) => (b.onclick = () => { desligarControl(b.dataset.desliga, b.dataset.r); re(); }));
}
