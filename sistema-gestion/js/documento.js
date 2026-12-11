/* documento.js · documento técnico: diseño, armado desde los datos e impresión en PDF */
/* ================= v11 · documento técnico: diseño formal y delicado, impresión limpia ================= */

/* cinta decorativa (línea fina que se enrosca), en los colores de la paleta */
const CINTA_PORTADA = `<svg class="d-cinta" viewBox="0 0 600 820" preserveAspectRatio="none" aria-hidden="true">
  <g fill="none" stroke-linecap="round" stroke-linejoin="round">
    <path class="c1" d="M78 64 C 170 40, 262 84, 362 58 S 520 40, 588 60"/>
    <path class="c2" d="M80 71 C 172 48, 262 92, 364 65 S 522 48, 588 67"/>
    <path class="c1" d="M78 64 C 50 74, 30 56, 42 40 C 54 24, 82 34, 74 52 C 68 64, 52 60, 55 50"/>
    <path class="c1" d="M62 76 C 40 170, 82 250, 56 340 S 32 512, 58 610 S 42 730, 48 782"/>
    <path class="c2" d="M69 78 C 47 172, 89 252, 63 342 S 39 514, 65 612 S 49 732, 55 782"/>
    <path class="c1" d="M48 782 C 46 800, 70 804, 72 790 C 74 778, 58 776, 59 786"/>
    <path class="c3" d="M588 60 C 600 62, 602 78, 590 80 C 580 82, 578 70, 586 70"/>
  </g>
  <g class="bur"><circle cx="118" cy="128" r="4"/><circle cx="132" cy="112" r="2.2"/><circle cx="96" cy="430" r="3"/><circle cx="520" cy="104" r="3.4"/><circle cx="540" cy="122" r="1.8"/></g>
</svg>`;
const RIZO = `<svg class="d-rizo" viewBox="0 0 26 22" aria-hidden="true"><path d="M3 15 C 1 6, 12 2, 15 8 C 18 14, 9 17, 8 12 C 7 8, 13 7, 14 11 M15 11 C 18 15, 22 15, 25 13" fill="none" stroke-linecap="round"/></svg>`;
const DIVISOR = `<svg class="d-div" viewBox="0 0 160 16" aria-hidden="true"><path d="M2 8 H62 M98 8 H158" /><path d="M80 3 C 74 3, 72 12, 78 12 C 84 12, 84 5, 79 6 M80 3 C 86 3, 88 12, 82 12" fill="none"/></svg>`;

function escDoc(v) {
  if (v == null || v === "") return "—";
  return String(v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/\n/g, "<br>");
}

/* dibuja la topología aunque la sección Implementación no esté abierta */
function topologiaParaDocumento() {
  let svg = $("topo"), temporal = null;
  if (!svg) {
    temporal = document.createElement("div");
    temporal.style.cssText = "position:absolute;left:-9999px;top:0;width:900px";
    temporal.innerHTML = `<svg id="topo" viewBox="0 0 900 470"></svg>`;
    document.body.appendChild(temporal);
    try { sincronizarTopo(); _dibujarTopoV9(); } catch (e) {}
    svg = $("topo");
  }
  const html = svg ? svg.outerHTML.replace(' id="topo"', ' class="d-topo"') : "";
  if (temporal) temporal.remove();
  return html;
}

async function armarDocumento() {
  asegurarTextos();
  const T = D.documento;
  const p = D.proyecto, I = D.infra, pr = D.problematica, h = await huella();
  const oculta = (s) => ($("oIp")?.checked !== false ? String(s).replace(/\b(\d+\.\d+)\.\d+\.\d+\b/g, (ip, ini) => (/^(0\.0\.0\.0|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|127\.)/.test(ip) ? ip : ini + ".x.x")) : s);
  let nT = 0, nF = 0;
  const tabla = (titulo, cab, filas, clase = "") => `<figure class="d-tabla ${clase} ${filas.length <= 8 ? "corta" : ""}"><figcaption>Tabla ${++nT}. ${titulo}</figcaption><table><thead><tr>${cab.map((c) => `<th>${c}</th>`).join("")}</tr></thead><tbody>${
    filas.length ? filas.map((f) => `<tr>${f.map((c) => `<td${/^[^\s]{1,16}$/.test(String(c ?? "")) ? ' class="n"' : ""}>${escDoc(c)}</td>`).join("")}</tr>`).join("") : `<tr><td colspan="${cab.length}" class="vacio">Sin registros</td></tr>`}</tbody></table></figure>`;
  const figura = (titulo, contenido) => `<figure class="d-fig">${contenido}<figcaption>Figura ${++nF}. ${titulo}</figcaption></figure>`;
  const SEC = [
    ["Planificación", "Hitos y tareas del proyecto, con responsable, fechas, dependencias y estado."],
    ["Problemática y requerimientos", "Situación actual de la tienda, a quién afecta y qué debe cumplir la solución."],
    ["Análisis cloud", "Comparación de proveedores por servicio, seguridad, disponibilidad y costo, y la decisión tomada."],
    ["Controles NIST SP 800-53 Rev. 5", "Controles de seguridad aplicados: qué riesgo cubren, dónde se aplican y qué requerimiento atienden."],
    ["Implementación y evidencias", "Infraestructura construida, reglas de red, respaldo y registro de cada configuración."],
    ["Validación", "Pruebas que comprueban que los controles funcionan, con su resultado y evidencia."],
    ["Evaluación final", "Estado de la seguridad según confidencialidad, integridad y disponibilidad, riesgos que permanecen y mejoras."]];
  const cabSec = (i) => `<header class="d-h"><span class="d-n">${i}</span><div><div class="d-et">SECCIÓN ${i}</div><h2>${SEC[i - 1][0]}</h2></div>${RIZO}</header><p class="d-intro">${escDoc(T.intros["s" + i])}</p>`;
  const ficha = [["Autora", `${p.estudiante} · N° de lista ${p.lista}`], ["Carrera", `${p.carrera || ""} · ${p.institucion || ""}`], ["Asignatura", p.asignatura], ["Docente", p.docente],
    ["Sistema", p.urlSistema], ["Repositorio", p.urlRepo], ["Fecha", new Date().toLocaleDateString("es-CL", { day: "numeric", month: "long", year: "numeric" })]].filter((x) => x[1]);
  const totalCosto = (prov) => (PRECIOS[prov] ? Object.values(costo(prov)).reduce((a, b) => a + b, 0).toFixed(2) : "");

  return `<div class="pdoc">
  <section class="d-portada">${CINTA_PORTADA}
    <div class="d-port-in">
      <div class="d-et">DOCUMENTO TÉCNICO</div>
      <h1>${escDoc(p.titulo)}</h1>
      <div class="d-sub">${escDoc(p.tienda)}${T.subtitulo ? " · " + escDoc(T.subtitulo) : ""}</div>
      ${DIVISOR}
      <table class="d-ficha">${ficha.map(([k, v]) => `<tr><th>${k}</th><td>${escDoc(v)}</td></tr>`).join("")}</table>
    </div>
    <div class="d-huella"><span>HUELLA SHA-256 DE LOS DATOS</span>${h}</div>
  </section>

  <section class="d-indice"><div class="d-et">CONTENIDO</div>${DIVISOR}
    <ol>${SEC.map(([t], i) => `<li><b>${t}</b><span>${escDoc(T.intros["s" + (i + 1)])}</span></li>`).join("")}</ol>
  </section>

  <section class="d-sec">${cabSec(1)}
    ${tabla("Hitos del proyecto", ["Hito", "Nombre", "Fecha"], D.hitos.map((x) => [x.id, x.nombre, x.fecha]))}
    ${tabla("Tareas", ["ID", "Tarea", "Rol", "Responsable", "Inicio", "Término", "Depende de", "Estado"], D.tareas.map((t) => [t.id, t.nombre, t.rol, t.responsable, t.inicio, t.termino, t.dependeDe || "—", t.estado]), "chica")}
  </section>

  <section class="d-sec">${cabSec(2)}
    <h3>Contexto</h3><p>${escDoc(pr.contexto)}</p>
    <h3>Impacto</h3><p>${escDoc(pr.impacto)}</p>
    ${tabla("Actores", ["ID", "Actor", "Rol", "Necesidad", "Impacto"], pr.actores.map((a) => [a.id, a.actor, a.rol, a.necesidad, a.impacto]))}
    ${tabla("Procesos afectados", ["ID", "Proceso", "Descripción", "Afectación"], (pr.procesos || []).map((x) => [x.id, x.proceso, x.descripcion, x.afectacion]))}
    ${tabla("Necesidades críticas", ["ID", "Necesidad", "Descripción", "Prioridad"], (pr.necesidades || []).map((x) => [x.id, x.necesidad, x.descripcion, x.prioridad]))}
    <div class="d-prio"><div class="d-prio-mz">${matrizHTML()}</div><div><b>Cómo se asigna la prioridad.</b> ${escDoc(T.prioridad.explicacion)}
      <ul>${Object.entries(textosPrioridad()).map(([n, t]) => `<li><b>${n}:</b> ${escDoc(t)}</li>`).join("")}</ul></div></div>
    ${tabla("Características clave y decisiones de diseño", ["ID", "Característica", "Decisión de diseño"], pr.caracteristicas.map((c) => [c.id, c.caracteristica, c.decision]))}
    ${tabla("Dependencias y limitaciones", ["ID", "Tipo", "Descripción", "Impacto en la arquitectura"], pr.dependencias.map((d) => [d.id, d.tipo, d.descripcion, d.impacto]))}
    <h3>Requerimientos</h3>
    ${tabla("Requerimientos funcionales y no funcionales", ["ID", "Tipo", "Requerimiento", "Controles", "Evidencia"], D.requerimientos.map((r) => [r.id, r.tipo, r.texto, D.controles.filter((k) => ligado(k, r.id)).map((k) => k.codigo).join(", ") || "—", (typeof evidenciasDe === "function" ? evidenciasDe(r).map((e) => e.id).join(", ") : "") || "—"]))}
  </section>

  <section class="d-sec">${cabSec(3)}
    ${tabla("Comparación de proveedores (costo mensual de referencia en USD)", ["Proveedor", "Servicio", "Costo / mes", "Consulta", "Beneficios", "Limitaciones", "Riesgos"], D.cloud.fuentes.map((f) => [f.proveedor, PRECIOS[f.proveedor]?.maquina, totalCosto(f.proveedor), f.fecha, f.beneficios, f.limitaciones, f.riesgos]), "chica")}
    ${(() => { const c = D.cloud.calc || {}, provs = D.cloud.fuentes.map((f) => f.proveedor), sup = `${c.instancias} instancias × ${c.horas} h al mes, ${c.disco} GB de disco por instancia, 1 IP pública${c.nat ? ", NAT Gateway" : ""}; región del este de EE. UU., precios bajo demanda`;
      const total = (p) => Math.round((D.cloud.criterios || []).reduce((a, k) => a + (k.peso * (+k[p] || 0)) / 5, 0));
      return tabla("Fuente de los costos", ["Proveedor", "Calculadora oficial", "Fecha de consulta", "Supuestos del cálculo"], D.cloud.fuentes.map((f) => [f.proveedor, f.fuente || PRECIOS[f.proveedor]?.fuente, f.fecha, sup]), "chica") +
        tabla("Servicios equivalentes", ["Aspecto", ...provs], [
          ["Cómputo", ...provs.map((p) => PRECIOS[p]?.maquina)],
          ["Red aislada", ...provs.map((p) => ({ AWS: "VPC + subredes + Security Groups", Azure: "VNet + subredes + NSG", "Google Cloud": "VPC + subredes + reglas de firewall" })[p])],
          ["Seguridad de acceso", ...provs.map((p) => ({ AWS: "Security Groups por referencia; SSH con llave y TOTP en el SO", Azure: "NSG por regla; SSH con llave y TOTP en el SO", "Google Cloud": "Reglas por etiqueta de red; SSH con llave y TOTP en el SO" })[p])],
          ["Disponibilidad", ...provs.map((p) => ({ AWS: "Varias zonas en la región us-east-1; snapshots EBS", Azure: "Zonas de disponibilidad en East US; instantáneas de disco", "Google Cloud": "Varias zonas en us-east1; snapshots de disco persistente" })[p])],
          ["Base de datos", ...provs.map((p) => ({ AWS: "MariaDB en EC2 en subred privada", Azure: "MariaDB en VM en subred privada", "Google Cloud": "MariaDB en VM en subred privada" })[p])],
          ["Costo mensual (USD)", ...provs.map((p) => totalCosto(p))]], "chica") +
        tabla("Criterios de selección (nota de 1 a 5, ponderada por peso)", ["Criterio", "Peso", ...provs], [...(D.cloud.criterios || []).map((k) => [k.c, k.peso + "%", ...provs.map((p) => k[p])]), ["Puntaje total (de 100)", "100%", ...provs.map((p) => total(p))]], "chica"); })()}
    <div class="d-nota"><b>Proveedor seleccionado: ${escDoc(D.cloud.seleccion)}</b><br>${escDoc(D.cloud.justificacion)}${(D.cloud.rnfDecision || []).length ? `<br><b>RNF que respaldan la decisión:</b> ${escDoc(D.cloud.rnfDecision.join(", "))}` : ""}</div>
  </section>

  <section class="d-sec">${cabSec(4)}
    ${tabla("Controles aplicados", ["Código", "Control", "Riesgo que cubre", "Punto de aplicación", "Capa", "Req.", "Estado"], D.controles.map((k) => { const c = infoCtl(k.codigo); return [k.codigo, c.nombre, c.riesgo, c.punto, k.capa, k.requerimiento, k.estado]; }), "chica")}
  </section>

  <section class="d-sec">${cabSec(5)}
    ${tabla("Infraestructura", ["Recurso", "Valor"], [["VPC", `${I.vpc} · ${I.cidr}`], ["Subred pública", I.pub], ["Subred privada", I.priv], ["Internet Gateway", I.igw], ["Instancia web", `${I.web} · ${oculta(I.ipWeb)}`], ["Base de datos", `${I.bd} · ${oculta(I.ipBd)} · ${I.motor || ""}`], ["Región y zona", `${I.region || ""} · ${D.disponibilidad.zona || ""}`]])}
    ${figura("Topología de la red", topologiaParaDocumento())}
    ${tabla("Reglas de los Security Groups", ["Security Group", "Puerto", "Origen"], D.topologia.reglas.map((r) => [r.sg, r.puerto, r.origen]))}
    ${tabla("Disponibilidad y respaldo", ["Aspecto", "Detalle"], [["Zona", D.disponibilidad.zona], ["Justificación", D.disponibilidad.justificacion], ["Respaldo automático", D.disponibilidad.respaldo], ["Restauración probada", D.disponibilidad.restauracion], ["Snapshots", D.disponibilidad.snapshots]])}
    ${tabla("Bitácora de implementación", ["Fecha", "Instancia", "Configuración", "Comando", "Responsable", "Control", "Evidencia"], D.bitacora.map((b) => [b.fecha, b.instancia, b.accion, b.comando, b.responsable, b.control, b.evidencia]), "chica")}
    ${$("oImg")?.checked !== false ? D.evidencias.filter((e) => e.img).map((e) => figura(`${escDoc(e.id)} · ${escDoc(e.titulo)}: ${escDoc(e.descripcion)} (${escDoc(e.ref)})`, `<img src="${e.img}" alt="">`)).join("") : ""}
  </section>

  <section class="d-sec">${cabSec(6)}
    ${tabla("Pruebas de validación", ["ID", "Objetivo", "Comando", "Esperado", "Obtenido", "Estado", "NIST", "Evidencia"], D.pruebas.concat(D.verificaciones).map((x) => [x.id, x.objetivo, x.comando, x.esperado, x.obtenido, x.resultado, x.control, x.evidencia]), "chica")}
    ${tabla("Hallazgos", ["ID", "Tipo", "Descripción", "Req.", "NIST", "Corrección"], D.hallazgos.map((x) => [x.id, x.tipo, x.descripcion, x.requerimiento, x.control, x.correccion]))}
  </section>

  <section class="d-sec">${cabSec(7)}
    ${tabla("Análisis CIA", ["Dimensión", "Controles", "Cómo se verificó", "Impacto en la operación"], ["confidencialidad", "integridad", "disponibilidad"].map((d) => [d, D.controles.filter((k) => CIA_FAM[d].test(k.codigo)).map((k) => k.codigo).join(", "), D.evaluacion.verif[d], D.evaluacion.impacto[d]]))}
    ${tabla("Riesgos residuales", ["ID", "Riesgo", "Impacto", "Nivel", "NIST", "Mejora"], D.riesgos.map((r) => [r.id, r.riesgo, r.impacto, r.nivel, r.control, r.mejora]))}
    ${tabla("Coherencia con Gobierno TI", ["Ámbito", "Cómo se cumple"], Object.entries(D.evaluacion.gobiernoTI))}
    ${tabla("Mejoras propuestas", ["ID", "Acción", "Control", "Evidencia esperada"], D.mejoras.map((m) => [m.id, m.accion, m.control, m.evidencia]))}
    <div class="d-fin">${DIVISOR}<p>${escDoc(p.tienda)}${T.cierre ? " · " + escDoc(T.cierre) : ""}</p></div>
  </section>
</div>`;
}

/* imprimir solo el documento: se copia a una capa propia directo en <body> */
async function imprimirDocumento() {
  const html = await armarDocumento();
  let capa = $("impresion");
  if (!capa) { capa = document.createElement("div"); capa.id = "impresion"; document.body.appendChild(capa); }
  capa.innerHTML = html;
  const tituloAntes = document.title;
  document.title = "TCruz-EVA4-GestionSeguridadInformacion-TI3062";
  const fin = () => { capa.innerHTML = ""; window.removeEventListener("afterprint", fin); setTimeout(() => (document.title = tituloAntes), 60000); };
  window.addEventListener("afterprint", fin);
  setTimeout(() => print(), 250);
}
function docExtra() {
  if ($("bPdf")) $("bPdf").onclick = imprimirDocumento;
}
HOOKS.doc = (HOOKS.doc || []).concat(docExtra);
