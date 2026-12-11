/* evidencias-req.js · muestra junto a cada requerimiento las capturas que lo respaldan.
   Una evidencia cuenta para un RF/RNF si se ligó directo a él o a uno de sus controles NIST. */
function evidenciasDe(r) {
  const ctl = D.controles.filter((k) => ligado(k, r.id)).map((k) => k.codigo);
  return D.evidencias.filter((e) => e.ref && (e.ref === r.id || ctl.includes(e.ref)));
}
function chipsEvidencia(r) {
  const E = evidenciasDe(r);
  if (!E.length) return `<div class="evs-req"><span class="sin">sin evidencia · en Evidencias, liga una captura a ${r.id} o a su control</span></div>`;
  return `<div class="evs-req">${E.map((e) => `<button type="button" class="ev-mini" data-ir-ev="${e.id}" title="${(e.titulo || "").replace(/"/g, "&quot;")}${e.ref !== r.id ? " · vía " + e.ref : ""}">${e.img ? `<img src="${e.img}" alt="">` : ""}<span>${e.id}</span></button>`).join("")}</div>`;
}
document.addEventListener("click", (ev) => { const b = ev.target.closest("[data-ir-ev]"); if (b && typeof ir === "function") ir("evid"); });
