/* secciones.js · secciones 2 a 12, editor de tablas, guardado, exportar/importar JSON, PDF y huella SHA-256 */
/* ================= v8 · 12 secciones del documento · guardado real · exportar/importar ================= */

/* ---------- datos de ejemplo de Pink Tape (se reemplazan con el contenido real) ---------- */
(function completarDatos() {
  const p = D.proyecto;
  Object.assign(p, Object.assign({ titulo: "Plataforma segura en la nube para Pink Tape", institucion: "INACAP", sede: "", carrera: "Ingeniería en Informática", asignatura: "", docente: "", urlTienda: "" }, p));
  D.infra = D.infra || { vpc: "VPC-09", cidr: "10.9.0.0/16", pub: "10.9.1.0/24", priv: "10.9.2.0/24", igw: "IGW-09", region: "us-east-1", web: "web-09", ipWeb: "10.9.1.10", bd: "bd-09", ipBd: "10.9.2.10", zona: "us-east-1a", motor: "MariaDB · 3306" };
  D.tareas.forEach((t) => (t.responsable = t.responsable || "Taís Cruz"));
  const pr = D.problematica;
  if (!pr.contexto) Object.assign(pr, {
    contexto: "Pink Tape vende vinilos, CDs y cassettes de segunda mano. Hoy registra clientes y pedidos en una planilla compartida y por mensajes, sin respaldo ni control de quién modifica qué.",
    impacto: "Pedidos perdidos o duplicados, datos de clientes expuestos en una planilla abierta y ninguna forma de recuperar la información si se borra.",
    actores: [{ id: "A-01", actor: "Cliente", rol: "Compra discos", necesidad: "Que su pedido y sus datos queden bien registrados", impacto: "Pedidos perdidos, datos personales expuestos" },
      { id: "A-02", actor: "Vendedor/a de la tienda", rol: "Registra pedidos", necesidad: "Un formulario simple y confiable", impacto: "Errores al cargar pedidos a mano" },
      { id: "A-03", actor: "Administración de sistemas", rol: "Opera web-09 y bd-09", necesidad: "Acceso restringido, auditado y con MFA", impacto: "Una cuenta comprometida expone toda la base de datos" }],
    procesos: [{ id: "PR-01", proceso: "Registro de clientes", descripcion: "Alta de nombre y correo", afectacion: "Datos duplicados o expuestos" },
      { id: "PR-02", proceso: "Registro de pedidos", descripcion: "Disco, formato y fecha ligados a un cliente", afectacion: "Pedidos sin cliente o perdidos" },
      { id: "PR-03", proceso: "Respaldo de la información", descripcion: "Copia diaria de la base de datos", afectacion: "Pérdida total ante una falla" }],
    necesidades: [{ id: "N-01", necesidad: "Aislar la base de datos de Internet", descripcion: "Solo web-09 puede llegar a bd-09", prioridad: "crítica" },
      { id: "N-02", necesidad: "Respaldos cifrados y probados", descripcion: "Respaldo diario y restauración verificada", prioridad: "alta" }],
    caracteristicas: [{ id: "C-01", caracteristica: "Datos personales de clientes", decision: "BD en subred privada y usuario de BD con mínimo privilegio" },
      { id: "C-02", caracteristica: "Operación pequeña con poco personal", decision: "Roles separados en 3 grupos y MFA solo donde más importa" },
      { id: "C-03", caracteristica: "La información no puede perderse", decision: "Respaldo diario cifrado con LUKS y snapshots" }],
    dependencias: [{ id: "D-01", tipo: "limitación", descripcion: "La cuenta cloud no permite IAM, CloudTrail ni cifrado EBS", impacto: "Identidad, auditoría y cifrado se aplican en el sistema operativo (usuarios, auditd, LUKS)" },
      { id: "D-02", tipo: "dependencia", descripcion: "La tienda depende de una sola instancia web", impacto: "Snapshots y respaldo para recuperar rápido" }]
  });
  if (!D.requerimientos.some((r) => r.id.startsWith("RF"))) D.requerimientos.unshift(
    { id: "RF-01", tipo: "funcional", texto: "Registrar clientes con nombre y correo", control: null },
    { id: "RF-02", tipo: "funcional", texto: "Registrar pedidos ligados a un cliente", control: null },
    { id: "RF-03", tipo: "funcional", texto: "Listar los pedidos desde la base de datos", control: null });
  D.cloud.fuentes = D.cloud.fuentes || Object.keys(PRECIOS).map((p) => ({ proveedor: p, fecha: "", beneficios: "", limitaciones: "", riesgos: "" }));
  D.cloud.justificacion = D.cloud.justificacion || "";
  D.disponibilidad = D.disponibilidad || { zona: "us-east-1a", justificacion: "", respaldo: "Cron diario 03:30 · mariadb-dump a /respaldos (LUKS)", restauracion: "", snapshots: "" };
  D.verificaciones = D.verificaciones || [
    { id: "V1", objetivo: "UFW coincide con los Security Groups", comando: "sudo ufw status numbered", esperado: "Solo los puertos permitidos", obtenido: "", resultado: "pendiente", control: "SC-7", evidencia: "" },
    { id: "V2", objetivo: "auditd registra sudo y cambios críticos", comando: "sudo auditctl -l", esperado: "Reglas cargadas", obtenido: "", resultado: "pendiente", control: "AU-2", evidencia: "" },
    { id: "V3", objetivo: "El respaldo diario existe y se restaura", comando: "ls -lh /respaldos", esperado: "Archivo del día", obtenido: "", resultado: "pendiente", control: "CP-9", evidencia: "" }];
  const PR = { P1: ["Abrir la tienda desde Internet", "curl -I http://<IP pública web-09>", "La tienda responde, inserta y lista"], P2: ["Escanear bd-09 desde afuera", "nmap -Pn -p 22,3306 <IP>", "Sin acceso: no tiene IP pública"],
    P3: ["Conectar web-09 → bd-09 con el usuario de la app", "mysql -h 10.9.2.10 -u tienda09 -p ti3062_09", "Conecta solo desde web-09"], P4: ["Salir a Internet desde bd-09", "curl -m 5 https://example.com", "Falla"],
    P5: ["SSH con contraseña o como root", "ssh -o PubkeyAuthentication=no admin09@web-09", "Rechazado"], P6: ["SSH admin sin código TOTP", "ssh admin09@web-09 (sin código)", "Rechazado"],
    P7: ["Comando fuera de sudoers.d", "sudo <comando> ; sudo ausearch -m USER_CMD", "Denegado y registrado"], P8: ["Leer el volumen LUKS cerrado", "sudo cryptsetup close respaldos ; sudo file -s /dev/xvdf", "Datos ilegibles"] };
  const NI = { P1: "SC-7", P2: "SC-7", P3: "AC-6", P4: "SC-7", P5: "AC-17", P6: "IA-2(1)", P7: "AC-6", P8: "SC-28" };
  Object.keys(PR).forEach((id) => { let p = D.pruebas.find((x) => x.id === id); if (!p) { p = { id, resultado: "pendiente" }; D.pruebas.push(p); }
    Object.assign(p, { objetivo: p.objetivo || PR[id][0], comando: p.comando || PR[id][1], esperado: p.esperado || PR[id][2], obtenido: p.obtenido || "", control: p.control || NI[id], evidencia: p.evidencia || "" }); });
  D.evaluacion.cia = Object.keys(D.evaluacion.cia || {}).length ? D.evaluacion.cia : {};
  D.evaluacion.verif = D.evaluacion.verif || { confidencialidad: "", integridad: "", disponibilidad: "" };
  D.evaluacion.impacto = D.evaluacion.impacto || { confidencialidad: "", integridad: "", disponibilidad: "" };
  D.evaluacion.gobiernoTI = Object.assign({ identidad: "", acceso: "", monitoreo: "", continuidad: "", respaldo: "" }, D.evaluacion.gobiernoTI);
  D.historial = D.historial || [];
})();

/* ---------- guardado automático en el navegador ---------- */
const CLAVE = "nimbus-vault-09";
try { const g = localStorage.getItem(CLAVE); if (g) { const o = JSON.parse(g); Object.keys(o).forEach((k) => (D[k] = o[k])); } } catch (e) {}
let ultimoGuardado = "";
function guardar() { try { const s = JSON.stringify(D); if (s !== ultimoGuardado) { localStorage.setItem(CLAVE, s); ultimoGuardado = s; } } catch (e) {} }
setInterval(guardar, 3000);

/* ---------- las 12 secciones ---------- */
const MODS_V8 = [
  { id: "inicio", ico: "i-panel", nom: "Resumen", sub: "panel · estado del documento", grupo: "PROYECTO" },
  { id: "proyecto", ico: "i-gob", nom: "Proyecto", sub: "datos e infraestructura", pdf: 0 },
  { id: "plan", ico: "i-plan", nom: "Planificación", sub: "hitos · tareas", pdf: 1 },
  { id: "prob", ico: "i-req", nom: "Problemática", sub: "contexto · actores", pdf: 2, grupo: "ANÁLISIS" },
  { id: "req", ico: "i-req", nom: "Requerimientos", sub: "RF · RNF", pdf: 2 },
  { id: "cloud", ico: "i-cloud", nom: "Análisis cloud", sub: "costos · decisión", pdf: 3 },
  { id: "nist", ico: "i-nist", nom: "Controles NIST", sub: "catálogo · capas", pdf: 4, grupo: "SEGURIDAD" },
  { id: "impl", ico: "i-red", nom: "Implementación", sub: "topología · SG · bitácora", pdf: 5 },
  { id: "evid", ico: "i-bita", nom: "Evidencias", sub: "capturas ligadas", pdf: 5 },
  { id: "val", ico: "i-val", nom: "Validación", sub: "pruebas · hallazgos", pdf: 6 },
  { id: "eval", ico: "i-hard", nom: "Evaluación final", sub: "CIA · riesgos · mejoras", pdf: 7 },
  { id: "doc", ico: "i-pdf", nom: "Documento y datos", sub: "PDF · JSON", grupo: "SALIDA" }
];
MODS.splice(0, MODS.length, ...MODS_V8.map((m) => Object.assign({}, m, { n: ["plan", "prob", "cloud", "nist", "impl", "val", "eval"].includes(m.id) ? m.pdf : undefined })));

/* ---------- % completo de cada sección (para menú, cápsulas y resumen) ---------- */
function secciones() {
  const p = D.proyecto, pr = D.problematica, T = D.tareas, I = D.infra, ds = D.disponibilidad, E = D.evaluacion;
  const lleno = (arr) => Math.round(arr.filter(Boolean).length / arr.length * 100);
  const portada = lleno([p.titulo, p.estudiante, p.lista, p.urlSistema, p.urlRepo, I.vpc, I.ipWeb, I.ipBd, I.zona]);
  const plan = lleno([D.hitos.length, T.length, T.every((t) => t.rol && t.responsable && t.inicio && t.termino && t.estado), ["administración", "desarrollo", "auditoría"].every((r) => T.some((t) => t.rol === r))]);
  const prob = lleno([pr.contexto, pr.impacto, pr.actores.length, pr.procesos.length, pr.necesidades.length, pr.caracteristicas.length, pr.dependencias.length]);
  const rnf = D.requerimientos.filter((r) => r.id.startsWith("RNF"));
  const req = lleno([D.requerimientos.some((r) => r.id.startsWith("RF")), ["seguridad", "disponibilidad", "rendimiento"].every((t) => rnf.some((r) => r.tipo === t)), rnf.length && rnf.every((r) => D.controles.some((k) => ligado(k, r.id)))]);
  const cloud = lleno([D.cloud.fuentes.filter((f) => f.fecha).length >= 2, D.cloud.fuentes.every((f) => f.beneficios && f.limitaciones && f.riesgos), D.cloud.seleccion, D.cloud.justificacion]);
  const K = D.controles, nist = lleno([K.length, new Set(K.map((k) => k.capa)).size === 4, K.every((k) => k.requerimiento), K.length && K.every((k) => k.estado === "implementado")]);
  const impl = lleno([lintReglas().every((l) => l.ok), ds.zona && ds.justificacion, ds.respaldo, ds.restauracion, ds.snapshots, D.bitacora.length, D.bitacora.every((b) => b.responsable)]);
  const evid = D.evidencias.length ? lleno([D.evidencias.every((e) => e.titulo && e.descripcion && e.ref && e.img), true]) : 0;
  const PV = D.pruebas.concat(D.verificaciones), val = lleno([PV.every((x) => x.resultado !== "pendiente"), PV.every((x) => x.obtenido), PV.every((x) => x.evidencia), D.hallazgos.length]);
  const ev = lleno([E.verif.confidencialidad, E.verif.integridad, E.verif.disponibilidad, D.riesgos.length, D.riesgos.every((r) => r.impacto), Object.values(E.gobiernoTI).every(Boolean), D.mejoras.length, D.mejoras.every((m) => m.control)]);
  return { portada, proyecto: portada, plan, prob: Math.round((prob + req) / 2), req, cloud, nist, impl: Math.round((impl + evid) / 2), evid, val, eval: ev };
}

/* ---------- menú con 12 secciones ---------- */
function menu(activo) {
  const S = secciones(); let h = "";
  MODS.forEach((m, i) => {
    if (m.grupo) h += `<div class="grupo">${m.grupo}</div>`;
    const v = m.id === "inicio" || m.id === "doc" ? null : S[m.id];
    h += `<a class="${m.id === activo ? "activo" : ""}" data-id="${m.id}" ${v != null ? `data-tip="<b>${m.nom}</b><br>${m.pdf != null ? "va en la sección " + m.pdf + " del documento · " : ""}${v}% completa"` : ""}>${ico(m.ico)}<span class="nom">${i + 1} · ${m.nom}<small>${m.sub}</small></span>${v == null ? "<span></span>" : orbe(v)}</a>`;
  });
  $("menu").innerHTML = h;
  $("menu").querySelectorAll("a").forEach((a) => (a.onclick = () => ir(a.dataset.id)));
  conTip($("menu"));
}

/* ---------- editor de tablas reutilizable: se escribe directo en la tabla ---------- */
const ED = {};
function editor(cfg) { ED[cfg.id] = cfg; return `<div class="vidrio tarjeta editor" id="ed-${cfg.id}">${cuerpoEditor(cfg)}</div>`; }
function cuerpoEditor(cfg) {
  const L = cfg.lista();
  return `<h2>${cfg.titulo} <span class="extra">${L.length} REGISTROS</span></h2>${cfg.sub ? `<p class="sub">${cfg.sub}</p>` : ""}
    <div class="tabla-c"><table class="ed"><thead><tr><th>ID</th>${cfg.campos.map((c) => `<th>${c.n}</th>`).join("")}<th></th></tr></thead><tbody>
    ${L.length ? L.map((r, i) => `<tr><td>${r.id || ""}</td>${cfg.campos.map((c) => `<td${c.ancho ? ` style="min-width:${c.ancho}px"` : ""}>${campoEd(cfg.id, i, c, r[c.k])}</td>`).join("")}<td><button class="btn mini" data-ed="${cfg.id}" data-borrar="${i}">Quitar</button></td></tr>`).join("")
      : `<tr><td colspan="${cfg.campos.length + 2}"><div class="vacio" style="margin:6px 0">Aún no hay registros. Usa “Añadir”.</div></td></tr>`}</tbody></table></div>
    <div style="display:flex;justify-content:flex-end;margin-top:10px"><button class="btn pri" data-ed="${cfg.id}" data-anadir="1">Añadir ${cfg.nombre || "registro"}</button></div>`;
}
function campoEd(ed, i, c, v) {
  const a = `data-ed="${ed}" data-i="${i}" data-k="${c.k}"`, val = v == null ? "" : String(v).replace(/"/g, "&quot;");
  if (c.tipo === "s") return `<select class="inl" ${a}>${(typeof c.ops === "function" ? c.ops() : c.ops).map((o) => `<option ${o === v ? "selected" : ""}>${o}</option>`).join("")}</select>`;
  if (c.tipo === "a") return `<textarea class="celda" rows="2" ${a}>${v || ""}</textarea>`;
  return `<input class="celda" ${a} value="${val}" placeholder="${c.ph || ""}">`;
}
function redibujarEditor(id) { const el = $("ed-" + id); if (!el) return; const col = el.dataset.col; el.innerHTML = cuerpoEditor(ED[id]); if (col) el.dataset.col = col; menu(actual); }
function enlazarEditores() {
  const v = $("vista"); if (v.dataset.ed) return; v.dataset.ed = "1";
  const cambio = (e) => { const el = e.target.closest("[data-k][data-ed]"); if (!el) return; const cfg = ED[el.dataset.ed]; if (!cfg) return;
    cfg.lista()[+el.dataset.i][el.dataset.k] = el.value; if (cfg.alCambiar) cfg.alCambiar(); if (e.type === "change") menu(actual); };
  v.addEventListener("input", cambio); v.addEventListener("change", cambio);
  v.addEventListener("click", (e) => { const b = e.target.closest("[data-ed][data-borrar],[data-ed][data-anadir]"); if (!b) return; const cfg = ED[b.dataset.ed], L = cfg.lista();
    if (b.dataset.borrar != null) L.splice(+b.dataset.borrar, 1);
    else { const n = L.length + 1, id = cfg.prefijo + String(n).padStart(2, "0"); L.push(Object.assign({ id }, cfg.nuevo ? cfg.nuevo() : {})); }
    redibujarEditor(cfg.id); if (cfg.alCambiar) cfg.alCambiar(); });
}
/* campos de texto sueltos ligados a D (fichas) */
function ficha2(titulo, sub, obj, campos, extra = "") {
  return `<div class="vidrio tarjeta"><h2>${titulo}</h2>${sub ? `<p class="sub">${sub}</p>` : ""}<div class="ficha-grid">${campos.map(([k, n, tipo, ph]) =>
    `<label class="campo ${tipo === "a" ? "ancho" : ""}">${n}${tipo === "a" ? `<textarea class="celda" rows="3" data-obj="${obj}" data-k="${k}" placeholder="${ph || ""}">${getObj(obj)[k] || ""}</textarea>` : `<input class="celda" data-obj="${obj}" data-k="${k}" value="${(getObj(obj)[k] || "").toString().replace(/"/g, "&quot;")}" placeholder="${ph || ""}">`}</label>`).join("")}</div>${extra}</div>`;
}
const getObj = (ruta) => ruta.split(".").reduce((o, k) => o[k], D);
function enlazarFichas(alCambiar) {
  $("vista").querySelectorAll("[data-obj]").forEach((el) => (el.oninput = () => { getObj(el.dataset.obj)[el.dataset.k] = el.value; if (alCambiar) alCambiar(el); }));
  $("vista").querySelectorAll("[data-obj]").forEach((el) => (el.onchange = () => menu(actual)));
}
const cab = (id, titulo, desc, txt) => { const m = MODS.find((x) => x.id === id);
  return `<div class="cab"><div><div class="ruta">${m.pdf != null ? "DOCUMENTO TÉCNICO // SECCIÓN " + m.pdf : "NIMBUS VAULT"}</div><h1>${ico(m.ico)}${titulo}</h1><p>${desc}</p></div>${txt ? `<div class="pauta">${txt}</div>` : ""}</div>`; };

/* ---------- 2 · PROYECTO ---------- */
function proyecto() {
  $("vista").innerHTML = cab("proyecto", "Proyecto", "Datos del documento y de la infraestructura. Lo que escribas aquí se usa en la portada y en la topología", "<b>Una sola fuente:</b> los nombres e IPs de esta página dibujan la topología de Implementación y aparecen en el PDF.") + `<div class="grid">
    ${ficha2("Datos del documento", "Portada del documento técnico", "proyecto", [["titulo", "Título del documento"], ["tienda", "Empresa"], ["estudiante", "Autora"], ["lista", "Número de lista"], ["institucion", "Institución"], ["carrera", "Carrera"], ["asignatura", "Asignatura"], ["docente", "Docente"], ["urlSistema", "URL del sistema", "", "https://…pages.dev"], ["urlRepo", "URL del repositorio", "", "https://github.com/…"], ["urlTienda", "URL de la tienda en AWS", "", "http://IP-pública"]])}
    ${ficha2("Infraestructura y direccionamiento", "Estos datos dibujan la topología", "infra", [["vpc", "VPC"], ["cidr", "CIDR de la VPC"], ["pub", "Subred pública"], ["priv", "Subred privada"], ["igw", "Internet Gateway"], ["region", "Región"], ["web", "Instancia web"], ["ipWeb", "IP privada web"], ["bd", "Instancia de base de datos"], ["ipBd", "IP privada BD"], ["zona", "Zona de disponibilidad"], ["motor", "Motor y puerto"]],
      `<div class="aviso-09" id="av09"></div>`)}
  </div>`;
  const rev = () => { const I = D.infra, malos = ["vpc", "igw", "web", "bd"].filter((k) => !/09/.test(I[k])), fuera = [!I.ipWeb.startsWith("10.9.1.") && "IP web fuera de 10.9.1.0/24", !I.ipBd.startsWith("10.9.2.") && "IP BD fuera de 10.9.2.0/24"].filter(Boolean);
    $("av09").innerHTML = malos.length || fuera.length ? `<span class="estado mal">${[...malos.map((k) => I[k] + " no sigue la convención NV-09"), ...fuera].join(" · ")}</span>` : `<span class="estado ok">nombres y direcciones siguen la convención NV-09</span>`; };
  enlazarFichas(rev); rev();
}

/* ---------- 4 · PROBLEMÁTICA ---------- */
function prob() {
  const pr = D.problematica;
  $("vista").innerHTML = cab("prob", "Problemática", "Por qué Pink Tape necesita esta infraestructura", "") + `<div class="grid">
    ${ficha2("Contexto e impacto", "", "problematica", [["contexto", "Contexto del problema", "a"], ["impacto", "Impacto del problema", "a"]])}
    ${editor({ id: "act", titulo: "Actores", nombre: "actor", prefijo: "A-", lista: () => pr.actores, campos: [{ k: "actor", n: "Actor" }, { k: "rol", n: "Rol" }, { k: "necesidad", n: "Necesidad", tipo: "a", ancho: 200 }, { k: "impacto", n: "Impacto", tipo: "a", ancho: 200 }] })}
    ${editor({ id: "proc", titulo: "Procesos afectados", nombre: "proceso", prefijo: "PR-", lista: () => pr.procesos, campos: [{ k: "proceso", n: "Proceso" }, { k: "descripcion", n: "Descripción", tipo: "a", ancho: 200 }, { k: "afectacion", n: "Afectación", tipo: "a", ancho: 200 }] })}
    ${editor({ id: "nec", titulo: "Necesidades críticas", nombre: "necesidad", prefijo: "N-", lista: () => pr.necesidades, campos: [{ k: "necesidad", n: "Necesidad" }, { k: "descripcion", n: "Descripción", tipo: "a", ancho: 220 }, { k: "prioridad", n: "Prioridad", tipo: "s", ops: ["crítica", "alta", "media", "baja"] }] })}
    ${editor({ id: "car", titulo: "Características clave del problema", sub: "Cada característica se liga a una decisión de diseño", nombre: "característica", prefijo: "C-", lista: () => pr.caracteristicas, campos: [{ k: "caracteristica", n: "Característica", ancho: 200 }, { k: "decision", n: "Decisión de diseño que provoca", tipo: "a", ancho: 260 }] })}
    ${editor({ id: "dep", titulo: "Dependencias y limitaciones", sub: "Con su impacto en la arquitectura", nombre: "registro", prefijo: "D-", lista: () => pr.dependencias, campos: [{ k: "tipo", n: "Tipo", tipo: "s", ops: ["dependencia", "limitación"] }, { k: "descripcion", n: "Descripción", tipo: "a", ancho: 220 }, { k: "impacto", n: "Impacto en la arquitectura", tipo: "a", ancho: 240 }] })}
  </div>`;
  enlazarFichas(); enlazarEditores();
}

/* ---------- 5 · REQUERIMIENTOS (los controles asociados se calculan desde NIST) ---------- */
const TIPOS_RNF = ["seguridad", "disponibilidad", "rendimiento", "auditoría", "privacidad", "mantenibilidad", "usabilidad", "escalabilidad"];
function req() {
  const ctl = (id) => D.controles.filter((k) => ligado(k, id)).map((k) => k.codigo);
  const fila = (r) => `<div class="chips">${ctl(r.id).map((c) => `<span class="chip ok" title="${infoCtl(c).nombre}">${c}<button data-desliga="${c}" data-r="${r.id}" aria-label="Quitar ${c}">×</button></span>`).join("") || `<span class="estado mal">sin control</span>`}
    <select class="inl mas" data-liga="${r.id}">${opcionesControl(r)}</select></div>${chipsRecomendados(r)}${typeof chipsEvidencia === "function" ? chipsEvidencia(r) : ""}`;
  const RF = () => D.requerimientos.filter((r) => r.id.startsWith("RF")), RNF = () => D.requerimientos.filter((r) => r.id.startsWith("RNF"));
  const tiposUsados = [...new Set(RNF().map((r) => r.tipo))];
  const txt = (r) => `<textarea class="celda desc" rows="2" data-rq="${r.id}" data-k="texto">${(r.texto || "").replace(/</g, "&lt;")}</textarea>`;
  $("vista").innerHTML = cab("req", "Requerimientos", "Qué debe hacer el sistema y con qué calidad", "<b>Automático:</b> en la columna de controles eliges el control NIST que protege cada requerimiento; también se puede ligar desde Controles NIST.") + `<div class="grid">
    <div class="mosaicos"><div class="mosaico s"><div class="n">${RF().length}</div><div class="e">funcionales</div><div class="d">QUÉ HACE LA TIENDA</div></div>
      <div class="mosaico t"><div class="n">${RNF().length}</div><div class="e">no funcionales</div><div class="d">CON QUÉ CALIDAD Y SEGURIDAD</div></div>
      <div class="mosaico p"><div class="n">${RNF().filter((r) => !ctl(r.id).length).length}</div><div class="e">RNF sin control</div><div class="d">ELIGE UNO EN LA COLUMNA CONTROLES</div></div>
      <div class="mosaico q"><div class="n">${tiposUsados.length}</div><div class="e">tipos de RNF</div><div class="d">${tiposUsados.join(" · ").toUpperCase() || "—"}</div></div></div>
    <div class="vidrio tarjeta"><h2>Requerimientos funcionales (RF)</h2><p class="sub">Lo que la tienda hace</p><div class="tabla-c"><table class="t-req"><thead><tr><th>ID</th><th>Descripción</th><th>Controles asociados</th><th></th></tr></thead><tbody id="tRF"></tbody></table></div>
      <div style="display:flex;justify-content:flex-end;margin-top:10px"><button class="btn pri" data-nuevo="RF">Añadir RF</button></div></div>
    <div class="vidrio tarjeta"><h2>Requerimientos no funcionales (RNF)</h2><p class="sub">Con qué calidad y seguridad lo hace</p><div class="tabla-c"><table class="t-req"><thead><tr><th>ID</th><th>Tipo</th><th>Descripción</th><th>Controles asociados</th><th></th></tr></thead><tbody id="tRNF"></tbody></table></div>
      <div style="display:flex;justify-content:flex-end;margin-top:10px"><button class="btn pri" data-nuevo="RNF">Añadir RNF</button></div></div>
  </div>`;
  const pinta = () => {
    $("tRF").innerHTML = RF().map((r) => `<tr><td>${r.id}</td><td>${txt(r)}</td><td>${fila(r)}</td><td><button class="btn mini" data-qr="${r.id}">Quitar</button></td></tr>`).join("");
    $("tRNF").innerHTML = RNF().map((r) => `<tr><td>${r.id}</td><td><select class="inl" data-rq="${r.id}" data-k="tipo">${[...new Set(TIPOS_RNF.concat(r.tipo || []))].map((t) => `<option ${t === r.tipo ? "selected" : ""}>${t}</option>`).join("")}</select></td><td>${txt(r)}</td><td>${fila(r)}</td><td><button class="btn mini" data-qr="${r.id}">Quitar</button></td></tr>`).join("");
    $("vista").querySelectorAll("[data-rq]").forEach((el) => (el.oninput = el.onchange = () => (D.requerimientos.find((r) => r.id === el.dataset.rq)[el.dataset.k] = el.value)));
    $("vista").querySelectorAll("[data-qr]").forEach((b) => (b.onclick = () => { D.requerimientos.splice(D.requerimientos.findIndex((r) => r.id === b.dataset.qr), 1); D.controles.forEach((k) => ponerReqs(k, reqsDe(k).filter((x) => x !== b.dataset.qr))); req(); menu("req"); }));
    const re = () => { const y = scrollY; req(); menu("req"); scrollTo(0, y); };
    $("vista").querySelectorAll("[data-liga]").forEach((s) => (s.onchange = () => { if (!s.value) return; ligarControl(s.value, s.dataset.liga); aviso(`${s.value} protege ahora a ${s.dataset.liga}`); re(); }));
    $("vista").querySelectorAll("[data-desliga]").forEach((b) => (b.onclick = () => { desligarControl(b.dataset.desliga, b.dataset.r); re(); }));
    $("vista").querySelectorAll("[data-rec]").forEach((b) => (b.onclick = () => { ligarControl(b.dataset.rec, b.dataset.r); aviso(`${b.dataset.rec} protege ahora a ${b.dataset.r}`); re(); }));
    /* al terminar de escribir o cambiar el tipo, se recalculan las recomendaciones */
    $("vista").querySelectorAll("[data-rq]").forEach((el) => el.addEventListener("change", re));
  };
  pinta();
  $("vista").querySelectorAll("[data-nuevo]").forEach((b) => (b.onclick = () => { const p = b.dataset.nuevo, usados = D.requerimientos.filter((r) => r.id.startsWith(p + "-")).map((r) => +r.id.split("-")[1]), n = (usados.length ? Math.max(...usados) : 0) + 1;
    D.requerimientos.push({ id: `${p}-${String(n).padStart(2, "0")}`, tipo: p === "RF" ? "funcional" : "seguridad", texto: "", control: null }); req(); menu("req"); }));
}

/* ---------- 6 · ANÁLISIS CLOUD: se mantiene lo nuestro y se agrega fuente, fecha y justificación ---------- */
function chipsRnfDecision() { const L = D.cloud.rnfDecision || [];
  return D.requerimientos.filter((r) => r.id.startsWith("RNF")).map((r) => `<button type="button" class="estado ${L.includes(r.id) ? "ok" : ""}" data-rnfdec="${r.id}" title="${(r.texto || "").replace(/"/g, "&quot;")}" style="cursor:inherit;${L.includes(r.id) ? "" : "opacity:.45"}">${r.id}</button>`).join(" "); }
function cloudExtra() {
  const g = $("vista").querySelector(".grid");
  g.insertAdjacentHTML("beforeend", editor({ id: "fuentes", titulo: "Fuente, beneficios, limitaciones y riesgos por proveedor", sub: "Anota la fecha en que consultaste la calculadora oficial", nombre: "proveedor", prefijo: "P-", lista: () => D.cloud.fuentes,
    campos: [{ k: "proveedor", n: "Proveedor" }, { k: "fecha", n: "Fecha de consulta", ph: "05/12/2026" }, { k: "beneficios", n: "Beneficios", tipo: "a", ancho: 170 }, { k: "limitaciones", n: "Limitaciones", tipo: "a", ancho: 170 }, { k: "riesgos", n: "Riesgos", tipo: "a", ancho: 170 }] }) +
    ficha2("Selección y justificación", "Explica por qué el proveedor elegido cumple los requerimientos y el Gobierno TI", "cloud", [["justificacion", "Justificación", "a", "Se selecciona AWS porque…"]],
      `<div class="sub" style="margin-top:8px">RNF que respaldan la decisión (toca para marcar o desmarcar): <span id="rnfDec">${chipsRnfDecision()}</span></div>`));
  enlazarFichas(); enlazarEditores(); pintarTarjetas("cloud");
  $("rnfDec").onclick = (ev) => { const b = ev.target.closest("[data-rnfdec]"); if (!b) return; const L = (D.cloud.rnfDecision = D.cloud.rnfDecision || []), i = L.indexOf(b.dataset.rnfdec);
    i >= 0 ? L.splice(i, 1) : L.push(b.dataset.rnfdec); L.sort(); guardar(); $("rnfDec").innerHTML = chipsRnfDecision(); };
}

/* ---------- 8 · IMPLEMENTACIÓN: se agrega disponibilidad y la bitácora queda como tabla ---------- */
function implExtra3() {
  const g = $("vista").querySelector(".grid");
  const vac = [...g.querySelectorAll(".vidrio.tarjeta h2")].find((h) => h.textContent.startsWith("Bitácora"))?.closest(".vidrio"); if (vac) vac.remove();
  g.insertAdjacentHTML("beforeend", ficha2("Disponibilidad y respaldo", "Zona, respaldo automático, restauración probada y snapshots", "disponibilidad", [["zona", "Zona de disponibilidad"], ["justificacion", "Justificación de la zona", "a"], ["respaldo", "Respaldo automático (cron)", "a"], ["restauracion", "Restauración probada", "a"], ["snapshots", "Snapshots de ambos volúmenes", "a"]]) +
    editor({ id: "bit", titulo: "Bitácora de implementación", sub: "Fecha · configuración · responsable · comando · evidencia. Las entradas de “pegar salida de terminal” también llegan aquí", nombre: "registro", prefijo: "B-", lista: () => D.bitacora,
      nuevo: () => ({ fecha: HOY, responsable: "Taís Cruz", instancia: D.infra.web }),
      campos: [{ k: "fecha", n: "Fecha" }, { k: "instancia", n: "Instancia", tipo: "s", ops: () => [D.infra.web, D.infra.bd, "AWS"] }, { k: "accion", n: "Configuración", tipo: "a", ancho: 180 }, { k: "comando", n: "Comando o archivo", tipo: "a", ancho: 180 }, { k: "responsable", n: "Responsable" }, { k: "control", n: "Control" }, { k: "evidencia", n: "Evidencia", tipo: "s", ops: () => ["", ...D.evidencias.map((e) => e.id)] }] }));
  D.bitacora.forEach((b, i) => { b.id = b.id || "B-" + String(i + 1).padStart(2, "0"); if (Array.isArray(b.comandos)) { b.comando = b.comandos.join(" ; "); delete b.comandos; } });
  redibujarEditor("bit"); enlazarFichas(); enlazarEditores(); pintarTarjetas("impl");
}
/* la topología toma nombres e IPs desde Proyecto */
function sincronizarTopo() { const I = D.infra, n = (id) => D.topologia.nodos.find((x) => x.id === id), z = (id) => D.topologia.zonas.find((x) => x.id === id);
  n("web").nombre = I.web; n("web").ip = I.ipWeb; n("bd").nombre = I.bd; n("bd").ip = I.ipBd; n("igw").nombre = I.igw; z("vpc").nombre = I.vpc; z("vpc").cidr = I.cidr; z("pub").cidr = I.pub; z("priv").cidr = I.priv; }
function dibujarTopo(a) { sincronizarTopo(); _dibujarTopoBase(a); if (flujoOn) animarFlujo(); }
function ficha() {
  sincronizarTopo();
  const n = D.topologia.nodos.find((x) => x.id === selNodo), reglas = D.topologia.reglas.filter((r) => r.sg === n.sg);
  $("ficha").innerHTML = `<h3>${n.nombre}</h3>${n.ip ? `<div class="bloqueado">${n.ip}<small>IP</small></div>` : ""}
    <div class="nota">${["web", "bd", "igw"].includes(n.id) ? `El nombre y la IP se editan en <a href="#" id="irProy">Proyecto → Infraestructura</a>, así quedan iguales en todo el documento.` : "Nodo externo a la VPC."}</div>
    ${n.rol ? `<div class="etq" style="margin-top:4px">FUNCIÓN</div><div style="font-size:13px">${n.rol}</div>` : ""}
    ${n.sg ? `<div class="etq" style="margin-top:8px">${n.sg}</div><ul>${reglas.map((r) => `<li>${r.puerto} desde ${r.origen}</li>`).join("")}</ul>` : ""}
    ${n.duro ? `<div class="etq" style="margin-top:8px">ENDURECIMIENTO</div><ul>${n.duro.map((d) => `<li>${d}</li>`).join("")}</ul>` : ""}`;
  $("irProy") && ($("irProy").onclick = (e) => { e.preventDefault(); ir("proyecto"); });
}

/* ---------- 9 · EVIDENCIAS ---------- */
function evid() {
  const refs = () => ["", ...D.requerimientos.map((r) => r.id), ...D.tareas.map((t) => t.id), ...D.controles.map((k) => k.codigo), ...D.pruebas.map((p) => p.id), ...D.verificaciones.map((v) => v.id)];
  $("vista").innerHTML = cab("evid", "Evidencias", "Capturas de lo implementado, cada una ligada a una tarea, control o prueba", "<b>Antes de subir:</b> la captura no debe mostrar llaves privadas, secretos MFA, códigos QR ni códigos de emergencia. Las IP públicas pueden ocultarse en parte.") + `<div class="grid">
    <div class="vidrio tarjeta"><h2>Subir captura</h2><p class="sub">Arrástrala aquí o elígela. Se reduce a 1500 px y se guarda en el navegador y en el JSON exportado</p>
      <label class="zona-sub" id="zonaSub"><input type="file" accept="image/*" id="fEv" multiple hidden><b>Arrastra una imagen o haz clic</b><span>PNG o JPG</span></label>
      <label class="interruptor" style="margin-top:10px"><input type="checkbox" id="chkSeg"> Revisé que no muestra llaves privadas, secretos MFA, QR ni códigos de emergencia</label></div>
    <div class="galeria" id="gal"></div>
  </div>`;
  const pinta = () => { $("gal").innerHTML = D.evidencias.length ? D.evidencias.map((e, i) => `<div class="vidrio tarjeta ev"><div class="ev-img">${e.img ? `<img src="${e.img}" alt="">` : ""}</div>
      <div class="ev-datos"><span class="cod">${e.id}</span><label class="campo">Título<input class="celda" data-ev="${i}" data-k="titulo" value="${(e.titulo || "").replace(/"/g, "&quot;")}"></label>
      <label class="campo">Descripción<textarea class="celda" rows="2" data-ev="${i}" data-k="descripcion">${e.descripcion || ""}</textarea></label>
      <label class="campo">Corresponde a<select class="inl" data-ev="${i}" data-k="ref">${refs().map((r) => `<option ${r === e.ref ? "selected" : ""}>${r}</option>`).join("")}</select></label>
      <div style="display:flex;justify-content:space-between;align-items:center"><span class="estado ${e.titulo && e.descripcion && e.ref ? "ok" : "mal"}">${e.titulo && e.descripcion && e.ref ? "completa" : "falta título, descripción o referencia"}</span><button class="btn mini" data-qev="${i}">Quitar</button></div></div></div>`).join("")
      : `<div class="vidrio tarjeta"><div class="vacio">Aún no hay evidencias. También se pueden ligar desde la bitácora y desde las pruebas.</div></div>`;
    $("gal").querySelectorAll("[data-ev]").forEach((el) => (el.oninput = el.onchange = () => { D.evidencias[+el.dataset.ev][el.dataset.k] = el.value; }));
    $("gal").querySelectorAll("[data-ev]").forEach((el) => el.addEventListener("change", () => { pinta(); menu("evid"); }));
    $("gal").querySelectorAll("[data-qev]").forEach((b) => (b.onclick = () => { D.evidencias.splice(+b.dataset.qev, 1); pinta(); menu("evid"); }));
    pintarTarjetas("evid"); };
  const subir = (f, sigue) => { if (!f || !f.type.startsWith("image/")) return sigue && sigue(); if (!$("chkSeg").checked) return aviso("Primero confirma que revisaste la captura");
    const img = new Image(), r = new FileReader(); r.onload = () => { img.onload = () => { const k = Math.min(1, 1500 / Math.max(img.width, img.height)), c = document.createElement("canvas");
      c.width = img.width * k; c.height = img.height * k; c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
      const nueva = { id: "E-" + String(D.evidencias.length + 1).padStart(2, "0"), titulo: f.name.replace(/\.\w+$/, "").replace(/[-_]/g, " "), descripcion: "", ref: "", img: c.toDataURL("image/jpeg", .85), fecha: HOY };
      if (typeof autoEvidencia === "function") autoEvidencia(nueva, f.name); D.evidencias.push(nueva);
      if (sigue) return sigue(); $("chkSeg").checked = false; pinta(); menu("evid"); guardar(); aviso("Evidencia agregada: revisa título, descripción y referencia"); }; img.src = r.result; }; r.readAsDataURL(f); };
  const varios = (lista) => { const L = [...lista].filter((f) => f.type.startsWith("image/")).sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true })); if (!L.length) return;
    if (!$("chkSeg").checked) return aviso("Primero confirma que revisaste las capturas"); let i = 0;
    const otra = () => { if (i < L.length - 1) subir(L[i++], otra); else subir(L[i++]); }; otra(); };
  $("fEv").onchange = (e) => { varios(e.target.files); e.target.value = ""; };
  const z = $("zonaSub"); z.ondragover = (e) => { e.preventDefault(); z.classList.add("sobre"); }; z.ondragleave = () => z.classList.remove("sobre");
  z.ondrop = (e) => { e.preventDefault(); z.classList.remove("sobre"); varios(e.dataTransfer.files); };
  pinta();
}

/* ---------- 10 · VALIDACIÓN ---------- */
function val() {
  const evs = () => ["", ...D.evidencias.map((e) => e.id)], ok = cnt(D.pruebas, "resultado", "aprobada"), mal = cnt(D.pruebas, "resultado", "fallida");
  const camposP = [{ k: "objetivo", n: "Objetivo", tipo: "a", ancho: 160 }, { k: "comando", n: "Comando", tipo: "a", ancho: 190 }, { k: "esperado", n: "Esperado", tipo: "a", ancho: 130 }, { k: "obtenido", n: "Obtenido", tipo: "a", ancho: 130 },
    { k: "resultado", n: "Estado", tipo: "s", ops: ["pendiente", "aprobada", "fallida"] }, { k: "control", n: "NIST" }, { k: "evidencia", n: "Evid.", tipo: "s", ops: evs }];
  $("vista").innerHTML = cab("val", "Validación", "Pruebas técnicas, verificación de cada control y hallazgos", "<b>Tip:</b> la P4 debe fallar para aprobarse: así se demuestra que bd-09 está aislada.") + `<div class="grid">
    <div class="mosaicos"><div class="mosaico s"><div class="n">${D.pruebas.length + D.verificaciones.length}</div><div class="e">pruebas y verificaciones</div><div class="d">P · V</div></div>
      <div class="mosaico t"><div class="n">${ok}</div><div class="e">aprobadas</div><div class="d">RESULTADO ESPERADO</div></div>
      <div class="mosaico p"><div class="n">${mal}</div><div class="e">fallidas</div><div class="d">GENERAN HALLAZGO</div></div>
      <div class="mosaico q"><div class="n">${D.hallazgos.length}</div><div class="e">hallazgos</div><div class="d">CLASIFICADOS</div></div></div>
    ${editor({ id: "pru", titulo: "Pruebas técnicas", nombre: "prueba", prefijo: "P", lista: () => D.pruebas, campos: camposP, alCambiar: () => {} })}
    ${editor({ id: "ver", titulo: "Verificación de controles", sub: "Una verificación por cada control implementado", nombre: "verificación", prefijo: "V", lista: () => D.verificaciones, nuevo: () => ({ resultado: "pendiente" }), campos: camposP })}
    ${editor({ id: "hal", titulo: "Hallazgos", sub: "Clasifícalos y lígalos a un requerimiento y a un control", nombre: "hallazgo", prefijo: "H-", lista: () => D.hallazgos, nuevo: () => ({ tipo: "desviación" }),
      campos: [{ k: "tipo", n: "Tipo", tipo: "s", ops: ["falla", "desviación", "comportamiento esperado", "riesgo"] }, { k: "descripcion", n: "Descripción", tipo: "a", ancho: 200 }, { k: "requerimiento", n: "RF/RNF", tipo: "s", ops: () => ["", ...D.requerimientos.map((r) => r.id)] }, { k: "control", n: "NIST" }, { k: "correccion", n: "Corrección", tipo: "a", ancho: 200 }] })}
  </div>`;
  enlazarEditores();
}

/* ---------- 11 · EVALUACIÓN FINAL ---------- */
const CIA_FAM = { confidencialidad: /^(AC-2|AC-6|AC-17|IA|SC-7|SC-8|SC-28)/, integridad: /^(AC-3|AU|CM|SI)/, disponibilidad: /^(CP|SC-7|SA-9)/ };
function eval_() {
  const E = D.evaluacion, sev = { alto: 3, medio: 2, bajo: 1 };
  $("vista").innerHTML = cab("eval", "Evaluación final", "Qué protege cada control, qué riesgo queda y cómo se mejora", "") + `<div class="grid">
    <div class="vidrio tarjeta"><h2>Análisis CIA <span class="extra">LOS CONTROLES SE ASIGNAN SOLOS</span></h2><p class="sub">Escribe cómo se verificó y el impacto operativo de cada dimensión</p>
      <div class="cia">${["confidencialidad", "integridad", "disponibilidad"].map((d, i) => { const ks = D.controles.filter((k) => CIA_FAM[d].test(k.codigo));
        return `<div class="cia-c ${["s", "p", "t"][i]}"><h3>${d}</h3><div class="ctls">${ks.map((k) => `<span class="estado ${k.estado === "implementado" ? "ok" : "pendiente"}">${k.codigo}</span>`).join(" ") || `<span class="estado mal">sin controles</span>`}</div>
          <label class="campo">Verificación<textarea class="celda" rows="2" data-obj="evaluacion.verif" data-k="${d}" placeholder="Pruebas P… y verificaciones V…">${E.verif[d] || ""}</textarea></label>
          <label class="campo">Impacto operativo<textarea class="celda" rows="2" data-obj="evaluacion.impacto" data-k="${d}">${E.impacto[d] || ""}</textarea></label></div>`; }).join("")}</div></div>
    <div class="vidrio tarjeta"><h2>Mapa de riesgos residuales</h2><p class="sub">Cada punto es un riesgo de la tabla de abajo; el color indica su nivel</p><div class="mapa" id="mapa"></div></div>
    ${editor({ id: "rie", titulo: "Riesgos residuales", nombre: "riesgo", prefijo: "RR-", lista: () => D.riesgos, nuevo: () => ({ nivel: "medio", probabilidad: "media" }), alCambiar: () => mapa(),
      campos: [{ k: "riesgo", n: "Riesgo", tipo: "a", ancho: 180 }, { k: "impacto", n: "Impacto en la continuidad", tipo: "a", ancho: 200 }, { k: "probabilidad", n: "Probabilidad", tipo: "s", ops: ["baja", "media", "alta"] }, { k: "nivel", n: "Nivel", tipo: "s", ops: ["bajo", "medio", "alto"] }, { k: "control", n: "NIST" }, { k: "mejora", n: "Mejora", tipo: "s", ops: () => ["", ...D.mejoras.map((m) => m.id)] }] })}
    ${ficha2("Coherencia con Gobierno TI", "Cómo se cumple cada ámbito en la infraestructura de Pink Tape", "evaluacion.gobiernoTI", [["identidad", "Identidad", "a"], ["acceso", "Acceso", "a"], ["monitoreo", "Monitoreo", "a"], ["continuidad", "Continuidad", "a"], ["respaldo", "Respaldo", "a"]])}
    ${editor({ id: "mej", titulo: "Acciones de mejora", nombre: "mejora", prefijo: "M-", lista: () => D.mejoras, campos: [{ k: "accion", n: "Acción", tipo: "a", ancho: 240 }, { k: "control", n: "Control NIST" }, { k: "evidencia", n: "Evidencia esperada", tipo: "a", ancho: 200 }] })}
  </div>`;
  enlazarFichas(); enlazarEditores(); mapa();
  function mapa() { const P = { baja: 0, media: 1, alta: 2 }, N = { bajo: 0, medio: 1, alto: 2 }, col = ["var(--t-2)", "var(--q-2)", "var(--p-2)"];
    let h = `<div class="mapa-g"><span class="eje-y">probabilidad ↑</span>`;
    for (let y = 2; y >= 0; y--) for (let x = 0; x < 3; x++) { const nivel = Math.min(2, Math.round((x + y) / 2)), rs = D.riesgos.filter((r) => P[r.probabilidad] === y && N[r.nivel] === x);
      h += `<div class="celda-m" style="background:${col[nivel]}">${rs.map((r) => `<span class="punto" data-tip="<b>${r.id}</b><br>${r.riesgo || ""}">${r.id.replace("RR-", "")}</span>`).join("")}</div>`; }
    h += `<span class="eje-x">nivel de impacto →</span></div>`; const m = $("mapa"); if (m) { m.innerHTML = h; conTip(m); } }
}

/* ---------- 12 · DOCUMENTO Y DATOS ---------- */
async function huella() { const b = new TextEncoder().encode(JSON.stringify(D)), h = await crypto.subtle.digest("SHA-256", b); return [...new Uint8Array(h)].map((x) => x.toString(16).padStart(2, "0")).join(""); }
function doc() {
  const S = secciones(), lista = [["portada", 0, "Portada"], ["plan", 1, "Planificación"], ["prob", 2, "Problemática y requerimientos"], ["cloud", 3, "Análisis cloud"], ["nist", 4, "Controles NIST"], ["impl", 5, "Implementación y evidencias"], ["val", 6, "Validación"], ["eval", 7, "Evaluación final"]];
  const kb = Math.round(JSON.stringify(D).length / 1024);
  $("vista").innerHTML = cab("doc", "Documento y datos", "El PDF se arma solo con los datos registrados: si cambias un dato y lo vuelves a generar, el cambio aparece", "") + `<div class="grid">
    <div class="grid c12">
      <div class="vidrio tarjeta"><h2>Documento técnico (PDF)</h2><p class="sub">Secciones 0 a 7</p>
        <ul class="secs">${lista.map(([id, n, nom]) => `<li class="${S[id] === 100 ? "ok" : ""}"><span class="n">${n}</span><span>${nom}</span><span class="barra"><i style="width:${S[id]}%"></i></span><span class="v">${S[id]}%</span></li>`).join("")}</ul>
        <label class="interruptor"><input type="checkbox" id="oIp" checked> Ocultar parcialmente las IP públicas</label>
        <label class="interruptor"><input type="checkbox" id="oImg" checked> Incluir las imágenes de las evidencias</label>
        <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:10px"><button class="btn" id="bPrev">Vista previa</button><button class="btn pri" id="bPdf">Descargar PDF</button><button class="btn" id="bWord">Descargar Word</button></div></div>
      <div class="vidrio tarjeta"><h2>Datos del proyecto</h2><p class="sub">Todo se guarda solo en este navegador (${kb} KB). Exporta el JSON para respaldarlo y subirlo al repositorio como data/proyecto-09.json</p>
        <div class="huella"><span class="etq">HUELLA SHA-256 DEL PROYECTO</span><code id="hash">calculando…</code><span class="sub">Cambia con cualquier modificación: se imprime en el PDF para comprobar que el documento corresponde a estos datos</span></div>
        <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:12px"><button class="btn pri" id="bExp">Exportar JSON</button><label class="btn">Importar JSON<input type="file" accept=".json,application/json" id="fImp" hidden></label><button class="btn" id="bBorrar">Restablecer datos de ejemplo</button></div></div>
    </div>
    <div class="vidrio tarjeta oculto" id="prevCaja"><h2>Vista previa</h2><div class="hoja" id="hoja"></div></div>
  </div>`;
  huella().then((h) => ($("hash").textContent = h));
  $("bExp").onclick = exportar; $("fImp").onchange = (e) => importar(e.target.files[0]);
  $("bBorrar").onclick = () => { if (confirm("¿Borrar lo guardado en este navegador y volver a los datos de ejemplo?")) { localStorage.removeItem(CLAVE); location.reload(); } };
  $("bPrev").onclick = async () => { $("hoja").innerHTML = await armarDocumento(); $("prevCaja").classList.remove("oculto"); $("prevCaja").scrollIntoView({ behavior: "smooth" }); };
  $("bPdf").onclick = async () => { $("hoja").innerHTML = await armarDocumento(); $("prevCaja").classList.remove("oculto"); document.body.classList.add("imprimiendo"); const t = document.title; document.title = NOMBRE_DOC; setTimeout(() => { print(); document.body.classList.remove("imprimiendo"); document.title = t; }, 200); };
  $("bWord").onclick = () => descargarWord();
}
function exportar() { guardar(); const b = new Blob([JSON.stringify(D, null, 2)], { type: "application/json" }), a = document.createElement("a");
  a.href = URL.createObjectURL(b); a.download = "proyecto-09.json"; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); aviso("proyecto-09.json descargado"); }
function importar(f) { if (!f) return; const r = new FileReader(); r.onload = () => { try { const o = JSON.parse(r.result); Object.keys(D).forEach((k) => delete D[k]); Object.assign(D, o); guardar(); ir(actual); aviso("Proyecto restaurado desde el JSON"); } catch (e) { aviso("El archivo no es un JSON válido"); } }; r.readAsText(f); }
async function armarDocumento() {
  const p = D.proyecto, I = D.infra, pr = D.problematica, oculta = (s) => ($("oIp")?.checked ? String(s).replace(/(\d+\.\d+)\.\d+\.\d+/g, "$1.x.x") : s);
  const tabla = (cab, filas) => `<table class="doc-t"><thead><tr>${cab.map((c) => `<th>${c}</th>`).join("")}</tr></thead><tbody>${filas.map((f) => `<tr>${f.map((c) => `<td>${c == null ? "" : c}</td>`).join("")}</tr>`).join("") || `<tr><td colspan="${cab.length}">Sin registros</td></tr>`}</tbody></table>`;
  const h = await huella();
  return `<section class="portada"><h1>${p.titulo}</h1><p>${p.tienda}</p><p>${p.estudiante} · N° ${p.lista}<br>${p.carrera} · ${p.institucion}${p.asignatura ? " · " + p.asignatura : ""}${p.docente ? "<br>Docente: " + p.docente : ""}</p>
      <p>Sistema: ${p.urlSistema}<br>Repositorio: ${p.urlRepo}</p><p>Generado el ${new Date().toLocaleDateString("es-CL")}</p><p class="hash">SHA-256: ${h}</p></section>
    <h2>1. Planificación</h2>${tabla(["Hito", "Nombre", "Fecha"], D.hitos.map((x) => [x.id, x.nombre, x.fecha]))}${tabla(["ID", "Tarea", "Rol", "Responsable", "Inicio", "Término", "Depende", "Estado"], D.tareas.map((t) => [t.id, t.nombre, t.rol, t.responsable, t.inicio, t.termino, t.dependeDe || "—", t.estado]))}
    <h2>2. Problemática y requerimientos</h2><p>${pr.contexto}</p><p><b>Impacto:</b> ${pr.impacto}</p>${tabla(["ID", "Actor", "Rol", "Necesidad", "Impacto"], pr.actores.map((a) => [a.id, a.actor, a.rol, a.necesidad, a.impacto]))}
      ${tabla(["ID", "Característica", "Decisión de diseño"], pr.caracteristicas.map((c) => [c.id, c.caracteristica, c.decision]))}${tabla(["ID", "Tipo", "Requerimiento", "Controles"], D.requerimientos.map((r) => [r.id, r.tipo, r.texto, D.controles.filter((k) => ligado(k, r.id)).map((k) => k.codigo).join(", ") || "—"]))}
      ${tabla(["ID", "Tipo", "Descripción", "Impacto en la arquitectura"], pr.dependencias.map((d) => [d.id, d.tipo, d.descripcion, d.impacto]))}
    <h2>3. Análisis cloud</h2>${tabla(["Proveedor", "Servicio", "Costo mensual (USD)", "Fecha de consulta", "Beneficios", "Limitaciones", "Riesgos"], D.cloud.fuentes.map((f) => [f.proveedor, PRECIOS[f.proveedor]?.maquina || "", PRECIOS[f.proveedor] ? Object.values(costo(f.proveedor)).reduce((a, b) => a + b, 0).toFixed(2) : "", f.fecha, f.beneficios, f.limitaciones, f.riesgos]))}<p><b>Selección:</b> ${D.cloud.seleccion || "—"}. ${D.cloud.justificacion}</p>
    <h2>4. Controles NIST SP 800-53 Rev. 5</h2>${tabla(["Código", "Control", "Riesgo", "Punto de aplicación", "Capa", "Requerimiento", "Estado"], D.controles.map((k) => { const c = infoCtl(k.codigo); return [k.codigo, c.nombre, c.riesgo, c.punto, k.capa, k.requerimiento, k.estado]; }))}
    <h2>5. Implementación</h2><p>${I.vpc} (${I.cidr}) · subred pública ${I.pub} · subred privada ${I.priv} · ${I.web} ${oculta(I.ipWeb)} · ${I.bd} ${oculta(I.ipBd)} · zona ${D.disponibilidad.zona}</p><div class="topo-doc">${$("topo")?.outerHTML || ""}</div>
      ${tabla(["Security Group", "Puerto", "Origen"], D.topologia.reglas.map((r) => [r.sg, r.puerto, r.origen]))}${tabla(["Fecha", "Instancia", "Configuración", "Comando", "Responsable", "Control", "Evidencia"], D.bitacora.map((b) => [b.fecha, b.instancia, b.accion, b.comando, b.responsable, b.control, b.evidencia]))}
      ${($("oImg")?.checked ? D.evidencias.map((e) => `<figure><img src="${e.img}"><figcaption>${e.id} · ${e.titulo} — ${e.descripcion} (${e.ref})</figcaption></figure>`).join("") : "")}
    <h2>6. Validación</h2>${tabla(["ID", "Objetivo", "Comando", "Esperado", "Obtenido", "Estado", "NIST", "Evidencia"], D.pruebas.concat(D.verificaciones).map((x) => [x.id, x.objetivo, x.comando, x.esperado, x.obtenido, x.resultado, x.control, x.evidencia]))}${tabla(["ID", "Tipo", "Descripción", "RF/RNF", "NIST", "Corrección"], D.hallazgos.map((x) => [x.id, x.tipo, x.descripcion, x.requerimiento, x.control, x.correccion]))}
    <h2>7. Evaluación final</h2>${tabla(["Dimensión", "Controles", "Verificación", "Impacto"], ["confidencialidad", "integridad", "disponibilidad"].map((d) => [d, D.controles.filter((k) => CIA_FAM[d].test(k.codigo)).map((k) => k.codigo).join(", "), D.evaluacion.verif[d], D.evaluacion.impacto[d]]))}
      ${tabla(["ID", "Riesgo", "Impacto", "Nivel", "NIST", "Mejora"], D.riesgos.map((r) => [r.id, r.riesgo, r.impacto, r.nivel, r.control, r.mejora]))}${tabla(["Ámbito", "Cómo se cumple"], Object.entries(D.evaluacion.gobiernoTI))}${tabla(["ID", "Acción", "Control", "Evidencia"], D.mejoras.map((m) => [m.id, m.accion, m.control, m.evidencia]))}`;
}

/* ---------- RESUMEN: se agrega el estado del documento con enlaces ---------- */
function resumenExtra() {
  const p = D.proyecto, pr = D.problematica, T = D.tareas, I = D.infra, ds = D.disponibilidad, rnf = D.requerimientos.filter((r) => r.id.startsWith("RNF"));
  const C = [
    ["Portada", "proyecto", [["Datos de portada (autora, número de lista, URL del sistema y del repositorio)", p.estudiante && p.lista && p.urlSistema && p.urlRepo]]],
    ["Planificación", "plan", [["Todas las tareas tienen rol, responsable, fechas y estado", T.every((t) => t.rol && t.responsable && t.inicio && t.termino && t.estado)], ["Hay tareas de administración, desarrollo y auditoría", ["administración", "desarrollo", "auditoría"].every((r) => T.some((t) => t.rol === r))]]],
    ["Problemática", "prob", [["Contexto, impacto y actores con su impacto", pr.contexto && pr.impacto && pr.actores.length && pr.actores.every((a) => a.impacto)], ["Características ligadas a decisiones de diseño", pr.caracteristicas.length && pr.caracteristicas.every((c) => c.decision)], ["Dependencias y limitaciones con impacto", pr.dependencias.length && pr.dependencias.every((d) => d.impacto)]]],
    ["Requerimientos", "req", [["RF y RNF de seguridad, disponibilidad y rendimiento", D.requerimientos.some((r) => r.id.startsWith("RF")) && ["seguridad", "disponibilidad", "rendimiento"].every((t) => rnf.some((r) => r.tipo === t))], ["Cada RNF ligado a un control NIST", rnf.every((r) => D.controles.some((k) => ligado(k, r.id)))]]],
    ["Análisis cloud", "cloud", [["Costo con fuente y fecha de consulta", D.cloud.fuentes.filter((f) => f.fecha).length >= 2], ["Beneficios, limitaciones y riesgos por proveedor", D.cloud.fuentes.every((f) => f.beneficios && f.limitaciones && f.riesgos)], ["Selección justificada", D.cloud.seleccion && D.cloud.justificacion]]],
    ["Controles NIST", "nist", [["Cada control con requerimiento", D.controles.length && D.controles.every((k) => k.requerimiento)], ["Las cuatro capas tienen controles", new Set(D.controles.map((k) => k.capa)).size === 4]]],
    ["Implementación", "impl", [["Security Groups sin 22 ni 3306 abiertos a Internet", lintReglas().every((l) => l.ok)], ["Zona justificada, respaldo, restauración y snapshots", ds.justificacion && ds.respaldo && ds.restauracion && ds.snapshots], ["Bitácora con responsable y evidencia", D.bitacora.length && D.bitacora.every((b) => b.responsable && b.evidencia)]]],
    ["Evidencias", "evid", [["Cada evidencia con título, descripción y referencia", D.evidencias.length && D.evidencias.every((e) => e.titulo && e.descripcion && e.ref)]]],
    ["Validación", "val", [["Pruebas con resultado obtenido y evidencia", D.pruebas.every((x) => x.obtenido && x.evidencia && x.resultado !== "pendiente")], ["Hallazgos clasificados", D.hallazgos.length && D.hallazgos.every((h) => h.tipo && h.control)]]],
    ["Evaluación final", "eval", [["CIA con verificación e impacto", Object.values(D.evaluacion.verif).every(Boolean)], ["Riesgos residuales con impacto", D.riesgos.length && D.riesgos.every((r) => r.impacto)], ["Gobierno TI", Object.values(D.evaluacion.gobiernoTI).every(Boolean)], ["Mejoras con control NIST", D.mejoras.length && D.mejoras.every((m) => m.control)]]]];
  const tot = C.reduce((a, [, , xs]) => a + xs.length, 0), okN = C.reduce((a, [, , xs]) => a + xs.filter((x) => x[1]).length, 0);
  $("vista").querySelector(".grid").insertAdjacentHTML("beforeend", `<div class="vidrio tarjeta" id="estadoDoc"><h2>Estado del documento <span class="extra">${okN} DE ${tot} COMPROBACIONES</span></h2>
    <p class="sub">Lo que no esté registrado y con evidencia se considera no realizado. Cada punto pendiente lleva a su sección</p>
    <div class="progreso" style="--pv:var(--t-4);margin-bottom:14px"><div style="width:${Math.round(okN / tot * 100)}%"></div><span>${Math.round(okN / tot * 100)}%</span></div>
    <div class="checks">${C.map(([g, id, xs]) => `<div class="chk-g"><div class="etq">${g}</div>${xs.map(([t, ok]) => `<div class="chk ${ok ? "ok" : ""}"><i></i><span>${t}</span>${ok ? "" : `<a href="#" data-va="${id}">ir</a>`}</div>`).join("")}</div>`).join("")}</div></div>`);
  $("estadoDoc").querySelectorAll("[data-va]").forEach((a) => (a.onclick = (e) => { e.preventDefault(); ir(a.dataset.va); }));
  pintarTarjetas("inicio-x");
}
const MODULOS_V8 = { proyecto, prob, req, evid, val, eval: eval_, doc };
const HOOKS = { cloud: [cloudExtra], impl: [implExtra3], inicio: [resumenExtra] };
document.querySelectorAll(".top .btn").forEach((b) => { if (/Exportar/.test(b.textContent)) b.onclick = exportar; if (/Importar/.test(b.textContent)) { b.onclick = () => { const i = document.createElement("input"); i.type = "file"; i.accept = ".json"; i.onchange = () => importar(i.files[0]); i.click(); }; } if (/Generar PDF/.test(b.textContent)) b.onclick = () => ir("doc"); });
/* avisos de Nimbi con los nombres de las 12 secciones */
function avisosNimbi() {
  const T = D.tareas, S = secciones(), a = [];
  const prox = T.filter((t) => t.estado !== "completada").sort((x, y) => x.termino.localeCompare(y.termino));
  lintReglas().filter((l) => !l.ok).forEach((l) => a.push({ t: "riesgo", h: l.msg, ir: "impl" }));
  if (D.topologia.rutaTransitoria) a.push({ t: "riesgo", h: "La <b>ruta transitoria</b> de bd-09 sigue activa: quítala antes del go-live.", ir: "impl" });
  D.requerimientos.filter((r) => r.id.startsWith("RNF") && !D.controles.some((k) => ligado(k, r.id))).slice(0, 2).forEach((r) => a.push({ t: "falta", h: `<b>${r.id}</b> no tiene control NIST asociado.`, ir: "nist" }));
  if (prox[0]) a.push({ t: "hoy", h: `Hoy toca <b>${prox[0].id}</b>: ${prox[0].nombre.toLowerCase()}.`, ir: "plan" });
  const vac = MODS.find((m) => S[m.id] === 0); if (vac) a.push({ t: "falta", h: `<b>${vac.nom}</b> está vacía.`, ir: vac.id });
  return a;
}
function enlazarTerminal() { const b = $("bTerm"); if (!b || b.dataset.v8) return; b.dataset.v8 = "1"; const prev = b.onclick;
  b.onclick = () => { prev && prev(); D.bitacora.forEach((x, i) => { x.id = x.id || "B-" + String(i + 1).padStart(2, "0"); if (Array.isArray(x.comandos)) { x.comando = x.comandos.join(" ; "); delete x.comandos; } x.accion = x.accion || "Configuración aplicada"; }); redibujarEditor("bit"); }; }
HOOKS.impl.push(enlazarTerminal);
/* espera a que carguen todos los archivos del sistema */
function alListo(f) { if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", f); else setTimeout(f, 0); }
alListo(() => document.querySelectorAll(".top .btn").forEach((b) => { if (/Exportar/.test(b.textContent)) b.onclick = exportar; if (/Importar/.test(b.textContent)) b.onclick = () => { const i = document.createElement("input"); i.type = "file"; i.accept = ".json"; i.onchange = () => importar(i.files[0]); i.click(); }; if (/Generar PDF/.test(b.textContent)) b.onclick = () => ir("doc"); }));
