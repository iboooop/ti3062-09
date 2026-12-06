/* ayuda.js · ayudas "?" junto a los títulos y matriz de prioridad impacto × urgencia */
/* ================= v11 · ayudas "?" junto a los títulos: explicación corta y visual ================= */
/* los textos de cada nivel vienen de los datos (D.documento.prioridad), ver textosPrioridad() */
/* matriz impacto × urgencia (filas: impacto alto, medio, bajo · columnas: urgencia ya, pronto, puede esperar) */
const MATRIZ_PRIORIDAD = [["crítica", "alta", "media"], ["alta", "media", "baja"], ["media", "baja", "baja"]];

function matrizHTML() {
  const fil = ["alto", "medio", "bajo"], col = ["ya", "pronto", "puede esperar"];
  return `<div class="mz"><span></span>${col.map((c) => `<span class="mz-c">${c}</span>`).join("")}
    ${MATRIZ_PRIORIDAD.map((f, i) => `<span class="mz-f">${fil[i]}</span>${f.map((n) => `<span class="mz-x n-${n === "crítica" ? "critica" : n}">${n}</span>`).join("")}`).join("")}</div>
    <div class="mz-ejes"><span>↓ impacto: ¿cuánto daño si no está?</span><span>→ urgencia: ¿para cuándo hace falta?</span></div>`;
}

const AYUDAS = {
  "Necesidades críticas": () => `<b>¿Cómo se decide la prioridad?</b><p>Se cruzan dos preguntas. Donde se juntan, sale la prioridad.</p>${matrizHTML()}
    <ul class="niv">${Object.entries(textosPrioridad()).map(([n, t]) => `<li><i class="n-${n === "crítica" ? "critica" : n}"></i><b>${n}</b> ${t}</li>`).join("")}</ul>
    <p class="fuente">${D.documento.prioridad.explicacion}</p>`,
  "Actores": () => `<b>Actores</b><p>Quién toca el sistema y <b>qué pierde</b> si falla. Si no hay actor, nadie notaría el problema.</p>`,
  "Procesos afectados": () => `<b>Procesos afectados</b><p>Las tareas del día a día que <b>hoy se rompen</b>. Lo que no se nombra, no se arregla.</p><p class="ej">Ej: "toma de pedidos" → pedidos que nadie anotó.</p>`,
  "Características clave del problema": () => `<b>Características clave</b><p>Lo que hace <b>único</b> a este problema, y la decisión técnica que provoca.</p><p class="ej">1 característica = 1 decisión. Ej: "datos personales" → base de datos en subred privada.</p>`,
  "Usar NAT Gateway en vez de ruta transitoria": () => `<b>¿NAT Gateway o ruta transitoria?</b><p>bd-09 no tiene salida a Internet. Pero para instalar o actualizar paquetes necesita salir un rato.</p>
    <ul class="niv dos"><li><b>Ruta transitoria</b> Abres una salida temporal, instalas y la quitas. Costo: 0. Es la que usa este proyecto.</li><li><b>NAT Gateway</b> Salida permanente y administrada por AWS, pero cobra por hora (cerca de US$33 al mes) aunque no se use.</li></ul>
    <p class="ej">Marca la casilla para ver cuánto subiría el costo mensual.</p>`,
  "Requerimientos no funcionales (RNF)": () => `<b>Requerimientos no funcionales</b><p>No dicen <b>qué</b> hace la tienda, sino <b>cómo</b> debe hacerlo.</p>
    <ul class="niv dos"><li><b>seguridad</b> que nadie entre ni vea lo que no debe</li><li><b>disponibilidad</b> que esté arriba y se recupere</li><li><b>rendimiento</b> que responda rápido</li><li><b>auditoría</b> que quede registro de quién hizo qué</li><li><b>privacidad</b> cuidar los datos personales</li><li><b>mantenibilidad</b> fácil de actualizar y corregir</li></ul>
    <p class="ej">Cada RNF necesita al menos un control NIST que lo cumpla: elígelo en la columna de controles.</p>`,
  "Catálogo de controles": () => `<b>Catálogo</b><p>Cada carta es una defensa. Agrega las que <b>de verdad vas a aplicar</b>: después tienes que poder mostrar cómo se prueba.</p><p class="ej">¿Falta alguno? Abajo puedes agregar cualquier control de NIST SP 800-53.</p>`,
  "Controles elegidos": () => `<b>Controles elegidos</b><p><b>Protege a:</b> los requerimientos que cumple. Puede ser más de uno.</p><p><b>Estado:</b> queda en "pendiente" hasta que lo apliques en AWS y lo pruebes.</p>`,
  "Dependencias y limitaciones": () => `<b>Dependencias y limitaciones</b><p><b>Dependencia:</b> algo que el sistema necesita para funcionar.<br><b>Limitación:</b> algo que no se puede cambiar (plata, tiempo, cuenta).</p><p class="ej">Juntas explican por qué la arquitectura es así y no de otra forma.</p>`
};

/* agrega el "?" a cada título que tenga ayuda, también cuando una tabla se vuelve a dibujar */
function ponerAyudas() {
  document.querySelectorAll("#vista h2, #vista label.interruptor").forEach((h) => {
    if (h.querySelector(".q-ayuda")) return;
    const titulo = [...h.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join("").trim();
    if (!AYUDAS[titulo]) return;
    const btn = `<button class="q-ayuda" type="button" data-ayuda="${titulo}" aria-label="¿Qué es ${titulo}?">?</button>`;
    const extra = h.querySelector(".extra");
    extra ? extra.insertAdjacentHTML("beforebegin", btn) : h.insertAdjacentHTML("beforeend", btn);
  });
}
new MutationObserver(ponerAyudas).observe($("vista"), { childList: true, subtree: true });

(function globoAyuda() {
  const pop = document.createElement("div"); pop.id = "ayudaPop"; pop.hidden = true; document.body.appendChild(pop);
  let abierto = null;
  const cerrar = () => { pop.hidden = true; abierto = null; };
  document.addEventListener("click", (e) => {
    const b = e.target.closest(".q-ayuda");
    if (!b) { if (!e.target.closest("#ayudaPop")) cerrar(); return; }
    e.preventDefault(); e.stopPropagation();
    if (abierto === b) return cerrar();
    abierto = b;
    pop.innerHTML = AYUDAS[b.dataset.ayuda]();
    pop.hidden = false;
    const r = b.getBoundingClientRect(), w = Math.min(340, innerWidth - 20);
    pop.style.width = w + "px";
    pop.style.left = Math.max(10, Math.min(r.left - 20, innerWidth - w - 10)) + "px";
    const alto = pop.offsetHeight;
    pop.style.top = (r.bottom + 10 + alto > innerHeight ? Math.max(10, r.top - alto - 10) : r.bottom + 10) + "px";
  }, true);
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") cerrar(); });
  addEventListener("scroll", cerrar, { passive: true });
})();
