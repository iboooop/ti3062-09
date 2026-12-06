/* textos-documento.js · textos del PDF guardados como datos (introducciones, matriz de prioridad, portada y cierre) */
/* ================= v12 · textos del documento como datos (se editan, se guardan en el JSON y el PDF los lee) ================= */
function asegurarTextos() {
  const d = (D.documento = D.documento || {});
  d.subtitulo = d.subtitulo ?? "infraestructura segura en la nube";
  d.intros = Object.assign({
    s1: "Hitos y tareas del proyecto, con responsable, fechas, dependencias y estado.",
    s2: "Situación actual de la tienda, a quién afecta y qué debe cumplir la solución.",
    s3: "Comparación de proveedores por servicio, seguridad, disponibilidad y costo, y la decisión tomada.",
    s4: "Controles de seguridad aplicados: qué riesgo cubren, dónde se aplican y qué requerimiento atienden.",
    s5: "Infraestructura construida, reglas de red, respaldo y registro de cada configuración.",
    s6: "Pruebas que comprueban que los controles funcionan, con su resultado y evidencia.",
    s7: "Estado de la seguridad según confidencialidad, integridad y disponibilidad, riesgos que permanecen y mejoras."
  }, d.intros || {});
  d.prioridad = Object.assign({
    explicacion: "Se cruza el impacto (cuánto daño produce si la necesidad no se cumple) con la urgencia (para cuándo hace falta), según la matriz de prioridad de ITIL.",
    critica: "Si falla, se filtran datos o la tienda se cae. Va primero y se prueba antes de abrir.",
    alta: "Duele, pero la tienda sigue funcionando. Se resuelve en este proyecto.",
    media: "Hace la operación más cómoda y ordenada. Se planifica.",
    baja: "Deseable. Queda anotada como mejora futura."
  }, d.prioridad || {});
  d.cierre = d.cierre ?? "documento generado con Nimbus Vault";
}
asegurarTextos();

/* los textos de prioridad que usan el globo "?" y el PDF salen de los datos */
function textosPrioridad() {
  asegurarTextos();
  const p = D.documento.prioridad;
  return { crítica: p.critica, alta: p.alta, media: p.media, baja: p.baja };
}

function textosDoc() {
  const g = $("vista").querySelector(".grid");
  if (!g || $("cajaTextos")) return;
  asegurarTextos();
  g.insertAdjacentHTML("beforeend", `<div id="cajaTextos" class="grid c12">
    ${ficha2("Textos del documento", "Frases que aparecen en el PDF. Se guardan en el JSON: si cambias una y regeneras el PDF, el cambio aparece", "documento.intros",
      [["s1", "Introducción · 1 Planificación", "a"], ["s2", "Introducción · 2 Problemática", "a"], ["s3", "Introducción · 3 Análisis cloud", "a"], ["s4", "Introducción · 4 Controles NIST", "a"], ["s5", "Introducción · 5 Implementación", "a"], ["s6", "Introducción · 6 Validación", "a"], ["s7", "Introducción · 7 Evaluación final", "a"]])}
    ${ficha2("Matriz de prioridad", "Explicación de la prioridad de las necesidades críticas (aparece en el PDF y en el globo \"?\")", "documento.prioridad",
      [["explicacion", "Cómo se asigna", "a"], ["critica", "Crítica", "a"], ["alta", "Alta", "a"], ["media", "Media", "a"], ["baja", "Baja", "a"]])}
  </div>`);
  g.insertAdjacentHTML("beforeend", ficha2("Portada y cierre", "", "documento", [["subtitulo", "Subtítulo de la portada"], ["cierre", "Frase final del documento"]]));
  enlazarFichas();
}
HOOKS.doc = (HOOKS.doc || []).concat(textosDoc);
