/* nucleo.js · núcleo: navegación, menú, resumen, planificación, Gantt, topología base */
const D = window.DATOS, HOY = ((f) => f.getFullYear() + "-" + String(f.getMonth() + 1).padStart(2, "0") + "-" + String(f.getDate()).padStart(2, "0"))(new Date());

/* ---- topología: también vive en el JSON, así se guarda y va al PDF ---- */
D.topologia = {
  zonas: [
    { id: "vpc", nombre: "VPC-09", cidr: "10.9.0.0/16", x: 200, y: 40, w: 660, h: 400, tipo: "vpc" },
    { id: "pub", nombre: "Subred pública", cidr: "10.9.1.0/24", x: 230, y: 110, w: 280, h: 300, tipo: "pub" },
    { id: "priv", nombre: "Subred privada", cidr: "10.9.2.0/24", x: 550, y: 110, w: 280, h: 300, tipo: "priv" }
  ],
  nodos: [
    { id: "internet", nombre: "Internet", tipo: "nube", x: 95, y: 110 },
    { id: "admin", nombre: "PC admin", tipo: "pc", x: 90, y: 330, ip: "IP de casa /32" },
    { id: "igw", nombre: "IGW-09", tipo: "igw", x: 420, y: 40 },
    { id: "web", nombre: "web-09", tipo: "ec2", x: 370, y: 250, ip: "10.9.1.10", sg: "sg-web-09", rol: "Tienda PHP + Apache",
      duro: ["UFW activo", "SSH sin root ni contraseña", "MFA TOTP admin", "auditd"] },
    { id: "bd", nombre: "bd-09", tipo: "ec2", x: 690, y: 250, ip: "10.9.2.10", sg: "sg-bd-09", rol: "MariaDB ti3062_09",
      duro: ["UFW activo", "sin IP pública", "LUKS en /respaldos", "cron respaldo diario"] }
  ],
  enlaces: [
    { de: "internet", a: "igw", et: "" }, { de: "igw", a: "web", et: "80/443" },
    { de: "admin", a: "web", et: "22 · llave+TOTP" }, { de: "web", a: "bd", et: "3306 · 22" }
  ],
  reglas: [
    { sg: "sg-web-09", puerto: "80", origen: "0.0.0.0/0" }, { sg: "sg-web-09", puerto: "443", origen: "0.0.0.0/0" },
    { sg: "sg-web-09", puerto: "22", origen: "200.0.0.1/32" },
    { sg: "sg-bd-09", puerto: "3306", origen: "sg-web-09" }, { sg: "sg-bd-09", puerto: "22", origen: "sg-web-09" }
  ],
  rutaTransitoria: false
};

const MODS = [
  { id: "inicio", ico: "i-panel", nom: "Inicio", sub: "panel de resumen", grupo: "GENERAL" },
  { id: "plan", ico: "i-plan", n: 1, nom: "Planificación", sub: "hitos · tareas", grupo: "DOCUMENTO TÉCNICO" },
  { id: "req", ico: "i-req", n: 2, nom: "Problemática", sub: "contexto · RF · RNF", pauta: ["contexto, actores, procesos afectados y necesidades críticas", "3 a 5 características clave", "RF-XX y RNF-XX (seguridad, disponibilidad, rendimiento)", "dependencias y limitaciones"] },
  { id: "cloud", ico: "i-cloud", n: 3, nom: "Análisis cloud", sub: "AWS vs otro", pauta: ["AWS + otro proveedor", "servicio, seguridad, disponibilidad y costo con fuente", "beneficios, limitaciones y riesgos", "selección justificada"] },
  { id: "nist", ico: "i-nist", n: 4, nom: "Controles NIST", sub: "SP 800-53 Rev. 5", pauta: ["componentes con control de acceso", "código, riesgo, punto de aplicación, capa y requerimiento", "integración por capas"] },
  { id: "impl", ico: "i-red", n: 5, nom: "Implementación", sub: "topología · SG · bitácora" },
  { id: "val", ico: "i-val", n: 6, nom: "Validación", sub: "pruebas · hallazgos", pauta: ["pruebas P1–P8 con comando, esperado, obtenido, captura y NIST", "hallazgos clasificados y ligados a RF/RNF y NIST"] },
  { id: "eval", ico: "i-gob", n: 7, nom: "Evaluación final", sub: "CIA · riesgos · GTI", pauta: ["análisis CIA", "riesgos residuales con impacto", "coherencia con Gobierno TI", "acciones de mejora con control NIST"] },
  { id: "doc", ico: "i-pdf", nom: "Documento", sub: "PDF · JSON", grupo: "SALIDA" }
];

/* ======== utilidades ======== */
const $ = (id) => document.getElementById(id);
const cnt = (l, c, v) => l.filter((x) => x[c] === v).length;
const lleno = (n, tot) => Math.round(Math.min(n, tot) / tot * 100);
const MES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
const corta = (s) => `${+s.slice(8)} ${MES.at(+s.slice(5, 7) - 1)}`;
const cls = (e) => e.replace(" ", "-");
const dias = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5);
const ico = (id, c = "ic") => `<svg class="${c}" viewBox="0 0 64 64"><use href="#${id}"/></svg>`;
const css = (v) => getComputedStyle(document.documentElement).getPropertyValue(v).trim();
function anillo(pct, tam, grosor, color, fondo) {
  const r = (tam - grosor) / 2, L = 2 * Math.PI * r;
  return `<svg viewBox="0 0 ${tam} ${tam}" style="transform:rotate(-90deg)"><circle cx="${tam / 2}" cy="${tam / 2}" r="${r}" fill="none" stroke="${fondo}" stroke-width="${grosor}"/>
    <circle cx="${tam / 2}" cy="${tam / 2}" r="${r}" fill="none" stroke="${color}" stroke-width="${grosor}" stroke-linecap="round" stroke-dasharray="${L * pct / 100} ${L}" style="filter:drop-shadow(0 0 3px ${color})"/></svg>`;
}
const tip = $("tip");
function conTip(root) {
  root.querySelectorAll("[data-tip]").forEach((el) => {
    el.addEventListener("pointermove", (e) => { tip.innerHTML = el.dataset.tip; tip.style.display = "block"; tip.style.left = Math.min(e.clientX + 14, innerWidth - 270) + "px"; tip.style.top = e.clientY + 14 + "px"; });
    el.addEventListener("pointerleave", () => (tip.style.display = "none"));
  });
}
function aviso(t) { const el = $("toast"); el.innerHTML = t; el.style.display = "block"; clearTimeout(aviso.t); aviso.t = setTimeout(() => (el.style.display = "none"), 2800); }

/* ======== cálculos ======== */
function secciones() {
  const p = D.proyecto, pr = D.problematica, T = D.tareas, tp = D.topologia;
  return {
    portada: lleno([p.estudiante, p.lista, p.urlSistema, p.urlRepo].filter(Boolean).length, 4),
    plan: lleno((D.hitos.length ? 1 : 0) + (T.length ? 1 : 0) + (T.every((t) => t.rol && t.inicio && t.termino) ? 1 : 0), 3),
    req: lleno([pr.contexto, pr.actores.length, pr.caracteristicas.length, pr.dependencias.length, D.requerimientos.length].filter(Boolean).length, 5),
    cloud: lleno(D.cloud.proveedores.length + (D.cloud.seleccion ? 1 : 0), 3),
    nist: lleno((D.controles.length ? 2 : 0) + cnt(D.controles, "estado", "implementado"), 4),
    impl: lleno((tp.nodos.length ? 2 : 0) + (tp.reglas.length ? 2 : 0) + D.bitacora.length + D.evidencias.length, 12),
    val: lleno(cnt(D.pruebas, "resultado", "aprobada") + cnt(D.pruebas, "resultado", "fallida") + D.hallazgos.length, 6),
    eval: lleno(Object.keys(D.evaluacion.cia).length + D.riesgos.length + D.mejoras.length, 9)
  };
}
function lintReglas() {
  return D.topologia.reglas.map((r) => {
    const abierto = r.origen.trim() === "0.0.0.0/0";
    if (abierto && (r.puerto === "22" || r.puerto === "3306")) return { r, ok: false, msg: `Puerto ${r.puerto} abierto a todo Internet: incumple la política de red.` };
    if (r.sg === "sg-bd-09" && r.puerto === "3306" && r.origen !== "sg-web-09") return { r, ok: false, msg: "El 3306 debe aceptar solo desde sg-web-09." };
    return { r, ok: true, msg: `${r.sg} · ${r.puerto} desde ${r.origen}` };
  });
}
function avisosNimbi() {
  const T = D.tareas, S = secciones(), a = [];
  const prox = T.filter((t) => t.estado !== "completada").sort((x, y) => x.termino.localeCompare(y.termino));
  lintReglas().filter((l) => !l.ok).forEach((l) => a.push({ t: "riesgo", h: l.msg, ir: "impl" }));
  if (D.topologia.rutaTransitoria) a.push({ t: "riesgo", h: "La <b>ruta transitoria</b> de bd-09 sigue activa: quítala antes del go-live.", ir: "impl" });
  D.requerimientos.filter((r) => !r.control).forEach((r) => a.push({ t: "falta", h: `<b>${r.id}</b> no tiene control NIST asociado.`, ir: "req" }));
  if (prox[0]) a.push({ t: "hoy", h: `Hoy toca <b>${prox[0].id}</b>: ${prox[0].nombre.toLowerCase()}.`, ir: "plan" });
  const vac = MODS.find((m) => S[m.id] === 0); if (vac) a.push({ t: "falta", h: `La sección <b>${vac.n} · ${vac.nom}</b> está vacía.`, ir: vac.id });
  return a;
}

/* ======== menú ======== */
function menu(activo) {
  const S = secciones(); let h = "";
  MODS.forEach((m) => {
    if (m.grupo) h += `<div class="grupo">${m.grupo}</div>`;
    const v = S[m.id];
    h += `<a class="${m.id === activo ? "activo" : ""}" data-id="${m.id}" ${v != null ? `data-tip="<b>${m.nom}</b><br>sección ${m.n} del PDF · ${v}% completa"` : ""}>${ico(m.ico)}<span class="nom">${m.n ? m.n + " · " : ""}${m.nom}<small>${m.sub}</small></span>${v == null ? "<span></span>" : `<span class="anillo">${anillo(v, 30, 4, v === 100 ? css("--t-4") : css("--neon"), css("--s-1"))}</span>`}</a>`;
  });
  $("menu").innerHTML = h;
  $("menu").querySelectorAll("a").forEach((a) => (a.onclick = () => ir(a.dataset.id)));
  conTip($("menu"));
}

/* ======== INICIO ======== */
function inicio() {
  const T = D.tareas, S = secciones();
  const hechas = cnt(T, "estado", "completada"), curso = cnt(T, "estado", "en curso");
  const avance = Math.round((hechas + curso * 0.5) / T.length * 100);
  const ok = cnt(D.pruebas, "resultado", "aprobada"), mal = cnt(D.pruebas, "resultado", "fallida");
  const docu = Math.round(Object.values(S).reduce((a, b) => a + b, 0) / 8);
  const prox = T.filter((t) => t.estado !== "completada").sort((a, b) => a.termino.localeCompare(b.termino));
  const av = avisosNimbi().slice(0, 4);
  const lista = [["portada", 0, "Portada"], ...MODS.filter((m) => m.n).map((m) => [m.id, m.n, m.nom])];
  const ctrl = cnt(D.controles, "estado", "implementado");
  const kp = (pct, val, sub, det, irA, col) => `<div class="vidrio tarjeta kpi aparece" data-ir="${irA}"><span class="mini">${anillo(pct, 54, 6, col, css("--s-1"))}</span><div><div class="etq">${sub}</div><div class="val">${val}</div><div class="det">${det}</div></div></div>`;

  $("vista").innerHTML = `
  <div class="cab"><div><div class="ruta">NIMBUS VAULT // INICIO</div><h1>${ico("i-panel")}Panel de resumen</h1><p>Hoy ${corta(HOY)} · todo se calcula desde los datos del proyecto</p></div></div>
  <div class="grid">
    <div class="vidrio heroe aparece">
      <div class="gauge">${anillo(avance, 150, 14, css("--neon"), css("--s-1"))}<div class="c"><b>${avance}%</b><span>AVANCE</span></div></div>
      <div class="burbuja-nimbi"><svg viewBox="0 0 120 112"><use href="#nvConejo"/></svg>
        <div class="globo"><div class="etq">NIMBI REVISÓ TU PROYECTO</div><ul>${av.map((x) => `<li data-ir="${x.ir}"><i class="${x.t === "hoy" ? "info" : ""}">${x.t}</i><span>${x.h}</span></li>`).join("")}</ul></div></div>
      <div class="cuenta-grande"><span>FALTAN</span><b>${dias(HOY, D.proyecto.entrega)}</b><span>PARA EL GO-LIVE</span></div>
    </div>
    <div class="grid k4">
      ${kp(hechas / T.length * 100, `${hechas}<small>/${T.length}</small>`, "tareas hechas", `${curso} en curso`, "plan", css("--s"))}
      ${kp(ctrl / D.controles.length * 100, `${ctrl}<small>/${D.controles.length}</small>`, "controles NIST", "implementados", "nist", css("--t-4"))}
      ${kp((ok + mal) / D.pruebas.length * 100, `${ok}<small>/</small>${mal}`, "pruebas", `${D.pruebas.length - ok - mal} por ejecutar`, "val", css("--p-4"))}
      ${kp(D.riesgos.length ? 100 : 0, D.riesgos.length, "riesgos residuales", "se registran en la sección 7", "eval", css("--q-4"))}
    </div>
    <div class="grid c21">
      <div class="vidrio tarjeta aparece"><h2>Documento técnico <span class="extra">PASA EL MOUSE · CLIC PARA IR</span></h2><p class="sub">Cada trozo del anillo es una sección del PDF; mientras más lleno, más completa está</p>
        <div class="doc"><div class="anillo-doc" id="anilloDoc"></div>
          <ul class="secs" id="listaSec">${lista.map(([id, n, nom]) => `<li class="${S[id] === 100 ? "ok" : ""}" data-sec="${id}"><span class="n">${n}</span><span>${nom}</span><span class="barra"><i style="width:${S[id]}%"></i></span><span class="v">${S[id]}%</span></li>`).join("")}</ul></div></div>
      <div class="vidrio tarjeta aparece"><h2>Próximas tareas <span class="extra">${prox.length} PENDIENTES</span></h2><p class="sub">Ordenadas por fecha de término</p>
        <ul class="prox">${prox.slice(0, 5).map((t) => `<li><span class="f">${+t.termino.slice(8)}<small>${MES.at(+t.termino.slice(5, 7) - 1).toUpperCase()}</small></span><span><b>${t.id}</b> · ${t.nombre}<span class="r">${t.rol} · depende de ${t.dependeDe || "—"}</span></span><span class="estado ${cls(t.estado)}">${t.estado}</span></li>`).join("")}</ul></div>
    </div>
    <div class="vidrio tarjeta aparece"><h2>Ruta hasta el go-live <span class="extra">HITOS · HOY · GO-LIVE</span></h2><p class="sub">Cada hito muestra cuántas de sus tareas están hechas</p><div class="hitos" id="hitos"></div></div>
  </div>`;
  dibujarAnilloDoc(lista, S, docu);
  dibujarHitos();
  $("vista").querySelectorAll("[data-ir]").forEach((el) => (el.onclick = () => ir(el.dataset.ir)));
  $("listaSec").querySelectorAll("li").forEach((li) => { li.onclick = () => li.dataset.sec !== "portada" && ir(li.dataset.sec);
    li.onmouseenter = () => resaltar(li.dataset.sec, true); li.onmouseleave = () => resaltar(li.dataset.sec, false); });
  conTip($("vista"));
}
function dibujarAnilloDoc(lista, S, docu) {
  const R = 100, r = 70, c = 115, n = lista.length, gap = 0.03;
  const arco = (a0, a1, rr) => { const p = (a, rad) => [c + rad * Math.cos(a), c + rad * Math.sin(a)];
    const [x0, y0] = p(a0, R), [x1, y1] = p(a1, R), [x2, y2] = p(a1, rr), [x3, y3] = p(a0, rr), big = a1 - a0 > Math.PI ? 1 : 0;
    return `M${x0} ${y0}A${R} ${R} 0 ${big} 1 ${x1} ${y1}L${x2} ${y2}A${rr} ${rr} 0 ${big} 0 ${x3} ${y3}Z`; };
  let s = `<svg viewBox="0 0 230 230">`;
  lista.forEach(([id, num, nom], i) => {
    const a0 = -Math.PI / 2 + i * 2 * Math.PI / n + gap, a1 = -Math.PI / 2 + (i + 1) * 2 * Math.PI / n - gap, v = S[id];
    const rr = r + (R - r) * (1 - v / 100);
    const am = (a0 + a1) / 2;
    s += `<g class="seg" data-sec="${id}" data-tip="<b>${num} · ${nom}</b><br>${v}% completo"><path d="${arco(a0, a1, r)}" fill="${css("--s-1")}" stroke="${css("--s-2")}"/>
      <path d="${arco(a0, a1, r)}" fill="${v === 100 ? css("--t") : css("--neon")}" opacity="${0.15 + 0.85 * v / 100}" clip-path="url(#cl${i})"/>
      <clipPath id="cl${i}"><circle cx="${c}" cy="${c}" r="${r + (R - r) * v / 100}"/></clipPath>
      <text x="${c + (R + 10) * Math.cos(am)}" y="${c + (R + 10) * Math.sin(am) + 4}" text-anchor="middle" font-family="DotGothic16" font-size="11" fill="${css("--s-txt")}">${num}</text></g>`;
  });
  s += `</svg><div class="c"><b>${docu}%</b><span>DOCUMENTO</span></div>`;
  $("anilloDoc").innerHTML = s;
  $("anilloDoc").querySelectorAll(".seg").forEach((g) => { g.onclick = () => g.dataset.sec !== "portada" && ir(g.dataset.sec);
    g.onmouseenter = () => resaltar(g.dataset.sec, true); g.onmouseleave = () => resaltar(g.dataset.sec, false); });
}
function resaltar(id, on) { document.querySelectorAll(`#listaSec li[data-sec="${id}"]`).forEach((x) => x.classList.toggle("hl", on));
  document.querySelectorAll(`#anilloDoc .seg`).forEach((g) => (g.style.opacity = on && g.dataset.sec !== id ? 0.35 : 1)); }
function _dibujarHitosBaseImpl() {
  const caja = $("hitos"), W = Math.max(caja.clientWidth, 320), H = 120, izq = 30, der = W - 30;
  const t = (s) => Date.parse(s) / 864e5, lo = t("2026-11-24"), hi = t(D.proyecto.entrega);
  const X = (s) => izq + (t(s) - lo) / (hi - lo) * (der - izq);
  let s = `<svg viewBox="0 0 ${W} ${H}"><defs><linearGradient id="gl" x1="0" x2="1"><stop offset="0" stop-color="${css("--s")}"/><stop offset="1" stop-color="${css("--neon")}"/></linearGradient></defs>
    <line x1="${izq}" x2="${der}" y1="60" y2="60" stroke="${css("--s-2")}" stroke-width="8" stroke-linecap="round"/>
    <line x1="${izq}" x2="${X(HOY)}" y1="60" y2="60" stroke="url(#gl)" stroke-width="8" stroke-linecap="round" style="filter:drop-shadow(0 0 4px ${css("--neon")})"/>`;
  D.hitos.forEach((h, i) => { const ts = D.tareas.filter((x) => x.hito === h.id), hh = cnt(ts, "estado", "completada"), x = X(h.fecha), arr = i % 2 === 0;
    s += `<g data-tip="<b>${h.id} · ${h.nombre}</b><br>${corta(h.fecha)} · ${hh}/${ts.length} tareas hechas"><circle cx="${x}" cy="60" r="13" fill="#fff" stroke="${css("--s-4")}" stroke-width="2"/>
      <path d="M${x - 5} 60l4 4 6-8" fill="none" stroke="${hh === ts.length && ts.length ? css("--t-4") : css("--s-2")}" stroke-width="2.5" stroke-linecap="round"/>
      <text x="${x}" y="${arr ? 30 : 98}" text-anchor="middle" font-size="12.5" font-weight="700" fill="${css("--s-txt")}">${h.nombre}</text>
      <text x="${x}" y="${arr ? 16 : 112}" text-anchor="middle" font-family="DotGothic16" font-size="10.5" fill="${css("--suave")}">${h.id} · ${corta(h.fecha)} · ${hh}/${ts.length}</text></g>`; });
  s += `<g><circle cx="${X(HOY)}" cy="60" r="7" fill="${css("--neon")}" style="filter:drop-shadow(0 0 6px ${css("--neon")})"/><text x="${X(HOY)}" y="${40}" text-anchor="middle" font-family="DotGothic16" font-size="10.5" fill="${css("--neon")}">HOY</text></g></svg>`;
  caja.innerHTML = s; conTip(caja);
}

/* ======== PLANIFICACIÓN ======== */
let filtro = "todas";
function plan() {
  const T = D.tareas, atr = T.filter((t) => t.estado !== "completada" && t.termino < HOY).length;
  const vis = T.filter((t) => filtro === "todas" || t.rol === filtro);
  $("vista").innerHTML = `
  <div class="cab"><div><div class="ruta">DOCUMENTO TÉCNICO // SECCIÓN 1</div><h1>${ico("i-plan")}Planificación</h1><p>Hitos, tareas por rol, cronograma y avance</p></div>
    <div class="pauta"><b>Estándar interno:</b> cada tarea tiene responsable, rol (administración, desarrollo o auditoría), inicio, término, dependencia y estado.</div></div>
  <div class="grid">
    <div class="grid k4">
      ${[["hitos", D.hitos.length, "--s"], ["tareas", T.length, "--s"], ["completadas", cnt(T, "estado", "completada"), "--t-4"], ["atrasadas", atr, "--p-4"]].map(([e, v, c]) =>
        `<div class="vidrio tarjeta kpi aparece"><span class="mini">${anillo(T.length ? v / T.length * 100 : 0, 54, 6, css(c), css("--s-1"))}</span><div><div class="etq">${e}</div><div class="val">${v}</div></div></div>`).join("")}
    </div>
    <div class="vidrio tarjeta aparece"><h2>Cronograma <span class="extra">PASA EL MOUSE SOBRE UNA BARRA</span></h2><p class="sub">Línea punteada = hoy · línea rosa = go-live</p><div class="gantt" id="gantt"></div></div>
    <div class="vidrio tarjeta aparece"><h2>Tareas <span class="extra">${vis.length} DE ${T.length}</span></h2><p class="sub">Puedes cambiar el estado directo en la tabla</p>
      <div class="filtros">${["todas", "administración", "desarrollo", "auditoría"].map((r) => `<button class="btn mini ${filtro === r ? "on" : ""}" data-f="${r}">${r}</button>`).join("")}</div>
      <div class="tabla-c"><table><thead><tr><th>ID</th><th>Tarea</th><th>Hito</th><th>Rol</th><th>Inicio</th><th>Término</th><th>Depende de</th><th>Estado</th></tr></thead>
      <tbody>${vis.map((t) => `<tr><td>${t.id}</td><td>${t.nombre}</td><td>${t.hito}</td><td>${t.rol}</td><td>${corta(t.inicio)}</td><td>${corta(t.termino)}</td><td>${t.dependeDe || "—"}</td>
        <td><select class="inl" data-id="${t.id}">${["pendiente", "en curso", "completada", "bloqueada"].map((e) => `<option ${e === t.estado ? "selected" : ""}>${e}</option>`).join("")}</select></td></tr>`).join("")}</tbody></table></div></div>
    <div class="vidrio tarjeta aparece"><h2>+ Nueva tarea</h2><p class="sub">Al guardar se actualizan la tabla, el cronograma, el menú y el inicio</p>
      <form class="alta" id="fT">
        <label class="ancho">Nombre<input name="nombre" required placeholder="ej. Configurar auditd en bd-09"></label>
        <label>Hito<select name="hito">${D.hitos.map((h) => `<option>${h.id}</option>`).join("")}</select></label>
        <label>Rol<select name="rol"><option>administración</option><option>desarrollo</option><option>auditoría</option></select></label>
        <label>Inicio<input type="date" name="inicio" value="${HOY}" required></label>
        <label>Término<input type="date" name="termino" value="${HOY}" required></label>
        <label>Depende de<select name="dependeDe"><option value="">(ninguna)</option>${T.map((t) => `<option>${t.id}</option>`).join("")}</select></label>
        <label>Estado<select name="estado"><option>pendiente</option><option>en curso</option><option>completada</option><option>bloqueada</option></select></label>
        <div class="acc"><button class="btn pri">Guardar tarea</button></div>
      </form></div>
  </div>`;
  gantt();
  $("vista").querySelectorAll("[data-f]").forEach((b) => (b.onclick = () => { filtro = b.dataset.f; plan(); }));
  $("vista").querySelectorAll("select.inl").forEach((s) => (s.onchange = () => { D.tareas.find((t) => t.id === s.dataset.id).estado = s.value; menu("plan"); plan(); aviso(`${s.dataset.id} → ${s.value} · el inicio y el PDF ya lo reflejan`); }));
  $("fT").onsubmit = (e) => { e.preventDefault(); const f = Object.fromEntries(new FormData(e.target));
    D.tareas.push({ id: "T-" + String(D.tareas.length + 1).padStart(2, "0"), ...f, dependeDe: f.dependeDe || null });
    menu("plan"); plan(); aviso("Tarea guardada"); };
}
function gantt() {
  const caja = $("gantt"), T = D.tareas.filter((t) => filtro === "todas" || t.rol === filtro), W = Math.max(caja.clientWidth, 320), izq = Math.min(220, W * .38), der = W - 12, alto = 26, y0 = 26;
  const dd = (s) => Date.parse(s) / 864e5, lo = Math.min(...D.tareas.map((t) => dd(t.inicio))), hi = dd(D.proyecto.entrega) + 1;
  const X = (s) => izq + (dd(s) - lo) / (hi - lo) * (der - izq), H = y0 + T.length * alto + 8;
  const col = { completada: css("--t-4"), "en curso": css("--neon"), pendiente: css("--q"), bloqueada: css("--p-4") };
  let s = `<svg viewBox="0 0 ${W} ${H}">`;
  for (let d = lo; d <= hi; d += 7) { const iso = new Date(d * 864e5).toISOString().slice(0, 10);
    s += `<line x1="${X(iso)}" x2="${X(iso)}" y1="16" y2="${H - 4}" stroke="${css("--s-1")}"/><text x="${X(iso)}" y="11" font-size="11" text-anchor="middle" fill="${css("--suave")}" font-family="DotGothic16">${corta(iso)}</text>`; }
  T.forEach((t, i) => { const y = y0 + i * alto, x1 = X(t.inicio), x2 = X(t.termino) + (der - izq) / (hi - lo);
    if (t.dependeDe) { const p = D.tareas.find((x) => x.id === t.dependeDe), j = T.indexOf(p); if (j >= 0) { const px = X(p.termino) + (der - izq) / (hi - lo), py = y0 + j * alto + alto / 2;
      s += `<path d="M${px} ${py}H${px + 6}V${y + alto / 2}H${x1}" fill="none" stroke="${css("--s-2")}" stroke-width="1.2"/>`; } }
    s += `<text x="${izq - 8}" y="${y + 17}" font-size="12" text-anchor="end" fill="${css("--texto")}">${t.id} · ${t.nombre.length > 26 ? t.nombre.slice(0, 25) + "…" : t.nombre}</text>
      <rect class="t" x="${x1}" y="${y + 5}" width="${Math.max(x2 - x1, 6)}" height="${alto - 10}" rx="8" fill="${col[t.estado]}" stroke="#fff" stroke-width="1.5" data-tip="<b>${t.id} · ${t.nombre}</b><br>${corta(t.inicio)} → ${corta(t.termino)}<br>${t.rol} · ${t.estado}${t.dependeDe ? "<br>depende de " + t.dependeDe : ""}"/>`; });
  s += `<line x1="${X(HOY)}" x2="${X(HOY)}" y1="16" y2="${H - 4}" stroke="${css("--neon")}" stroke-width="2" stroke-dasharray="4 3"/>`;
  s += `<line x1="${X(D.proyecto.entrega)}" x2="${X(D.proyecto.entrega)}" y1="16" y2="${H - 4}" stroke="${css("--p-4")}" stroke-width="2"/></svg>`;
  caja.innerHTML = s; conTip(caja);
}

/* ======== IMPLEMENTACIÓN: topología interactiva ======== */
let selNodo = "web";
function impl() {
  const tp = D.topologia, L = lintReglas(), malas = L.filter((l) => !l.ok).length;
  $("vista").innerHTML = `
  <div class="cab"><div><div class="ruta">DOCUMENTO TÉCNICO // SECCIÓN 5</div><h1>${ico("i-red")}Implementación</h1><p>Topología, Security Groups, endurecimiento y bitácora</p></div>
    <div class="pauta"><b>Política de red:</b> VPC propia, subred privada sin salida a Internet, 3306 solo desde sg-web-09, SSH nunca abierto a 0.0.0.0/0 y firewall en ambas instancias.</div></div>
  <div class="grid">
    <div class="vidrio tarjeta aparece"><h2>Topología de VPC-09 <span class="extra">ARRASTRA · CLIC PARA INSPECCIONAR</span></h2>
      <p class="sub">Se guarda en el JSON y se exporta al PDF. Prueba los botones para simular las pruebas P1–P4</p>
      <div class="herr"><span class="etq">simular</span>
        <button class="btn mini" data-p="P1">P1 · web desde Internet</button><button class="btn mini" data-p="P2">P2 · Internet → bd-09</button>
        <button class="btn mini" data-p="P3">P3 · web-09 → bd-09</button><button class="btn mini" data-p="P4">P4 · bd-09 → Internet</button>
        <span style="flex:1"></span><button class="btn mini ${tp.rutaTransitoria ? "on" : ""}" id="bRuta">${tp.rutaTransitoria ? "ruta transitoria: activa" : "ruta transitoria: inactiva"}</button></div>
      <div class="topo-wrap">
        <div class="lienzo"><svg id="topo" viewBox="0 0 900 470"></svg>
          <div class="leyenda-topo"><span><i style="background:${css("--neon")}"></i>tráfico permitido</span><span><i style="background:#ff8fb1"></i>bloqueado</span><span><i style="background:#ffd36a"></i>ruta temporal</span></div></div>
        <div class="inspector"><div class="ficha" id="ficha"></div><div class="resultado" id="res"></div></div>
      </div></div>
    <div class="grid c12">
      <div class="vidrio tarjeta aparece"><h2>Revisión automática <span class="extra">${malas ? malas + " PROBLEMAS" : "TODO OK"}</span></h2><p class="sub">Nimbi revisa las reglas contra la política de red</p>
        <ul class="lint" style="padding-left:18px">${L.map((l) => `<li class="${l.ok ? "ok" : "mal"}">${l.msg}</li>`).join("")}</ul></div>
      <div class="vidrio tarjeta aparece"><h2>Security Groups <span class="extra">EDITA EL ORIGEN Y MIRA LA REVISIÓN</span></h2><p class="sub">Prueba escribiendo 0.0.0.0/0 en el puerto 22</p>
        <div class="tabla-c"><table><thead><tr><th>SG</th><th>Puerto</th><th>Origen</th><th>Estado</th></tr></thead>
        <tbody>${tp.reglas.map((r, i) => { const l = L[i]; return `<tr class="${l.ok ? "" : "regla-mal"}"><td>${r.sg}</td><td>${r.puerto}</td><td><input class="inl" data-i="${i}" value="${r.origen}"></td><td><span class="estado ${l.ok ? "ok" : "mal"}">${l.ok ? "cumple" : "revisar"}</span></td></tr>`; }).join("")}</tbody></table></div></div>
    </div>
    <div class="vidrio tarjeta aparece"><h2>Bitácora con evidencias</h2><p class="sub">Fecha · configuración · responsable · comando o archivo · captura · justificación</p>
      <div class="vacio">Se llena cuando construyas en AWS (11–13 dic). Cada entrada queda ligada a su tarea y a su control NIST.</div></div>
  </div>`;
  dibujarTopo(); ficha();
  $("bRuta").onclick = () => { tp.rutaTransitoria = !tp.rutaTransitoria; menu("impl"); impl(); aviso(tp.rutaTransitoria ? "Ruta transitoria activada: bd-09 puede salir a Internet para instalar paquetes" : "Ruta transitoria eliminada: bd-09 vuelve a estar aislada"); };
  $("vista").querySelectorAll("[data-p]").forEach((b) => (b.onclick = () => simular(b.dataset.p)));
  $("vista").querySelectorAll("input.inl").forEach((inp) => (inp.onchange = () => { tp.reglas[+inp.dataset.i].origen = inp.value; menu("impl"); impl(); }));
}
const TOPO_C = () => ({ neon: css("--neon"), mal: "#ff8fb1", tmp: "#ffd36a", txt: "#e8fbff", suave: "#9fc4d6" });
function centro(id) { const n = D.topologia.nodos.find((x) => x.id === id); return [n.x, n.y]; }
function _dibujarTopoBase(animar) {
  const tp = D.topologia, C = TOPO_C(), svg = $("topo");
  const bloqueadoBD = !tp.reglas.some((r) => r.sg === "sg-bd-09" && r.puerto === "3306" && r.origen === "sg-web-09");
  let s = `<defs><filter id="gw"><feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>`;
  tp.zonas.forEach((z) => { const col = z.tipo === "vpc" ? C.neon : z.tipo === "pub" ? "#8fe3ff" : "#c9b5ff";
    s += `<g class="zona" data-z="${z.id}"><rect x="${z.x}" y="${z.y}" width="${z.w}" height="${z.h}" rx="16" fill="${col}" fill-opacity="${z.tipo === "vpc" ? .04 : .08}" stroke="${col}" stroke-opacity=".7" stroke-dasharray="${z.tipo === "vpc" ? "0" : "6 5"}"/>
      <text x="${z.x + 14}" y="${z.tipo === "vpc" ? z.y + 22 : z.y + z.h - 30}" font-family="DotGothic16" font-size="13" fill="${col}">${z.nombre}</text><text x="${z.x + 14}" y="${z.tipo === "vpc" ? z.y + 38 : z.y + z.h - 13}" font-family="DotGothic16" font-size="11" fill="${C.suave}">${z.cidr}${z.tipo === "priv" ? (tp.rutaTransitoria ? " · ruta temporal ACTIVA" : " · sin ruta a Internet") : z.tipo === "pub" ? " · ruta → IGW-09" : ""}</text></g>`; });
  tp.enlaces.forEach((e) => { const [x1, y1] = centro(e.de), [x2, y2] = centro(e.a), col = e.de === "web" && e.a === "bd" && bloqueadoBD ? C.mal : C.neon;
    s += `<line class="enl" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${col}" stroke-width="2.5" filter="url(#gw)"/>
      ${e.et ? `<text x="${(x1 + x2) / 2}" y="${(y1 + y2) / 2 - 10}" text-anchor="middle" font-family="DotGothic16" font-size="11.5" fill="${C.txt}" style="paint-order:stroke" stroke="${css("--pantalla")}" stroke-width="4">${e.et}</text>` : ""}`; });
  if (tp.rutaTransitoria) { const [x1, y1] = centro("bd"), [x2, y2] = centro("igw");
    s += `<path class="enl" d="M${x1} ${y1 - 40}V${y2}H${x2 + 40}" fill="none" stroke="${C.tmp}" stroke-width="2.5" filter="url(#gw)"/><text x="${x1 + 8}" y="${y2 + 30}" font-family="DotGothic16" font-size="11" fill="${C.tmp}">ruta temporal 0.0.0.0/0 → IGW</text>`; }
  tp.nodos.forEach((n) => { const sel = n.id === selNodo ? "sel" : "";
    let fig = "";
    if (n.tipo === "ec2") fig = `<rect class="marco" x="-58" y="-38" width="116" height="76" rx="14" fill="#15293b" stroke="${C.neon}" stroke-width="1.5"/><rect x="-40" y="-24" width="80" height="34" rx="6" fill="#0b1620" stroke="${C.neon}" stroke-opacity=".6"/><text x="0" y="-2" text-anchor="middle" font-family="VT323" font-size="20" fill="${C.neon}">${n.ip}</text><text x="0" y="28" text-anchor="middle" font-weight="800" font-size="14" fill="#fff">${n.nombre}</text>`;
    else if (n.tipo === "igw") fig = `<rect class="marco" x="-40" y="-20" width="80" height="40" rx="20" fill="#15293b" stroke="${C.neon}" stroke-width="1.5"/><text x="0" y="5" text-anchor="middle" font-family="DotGothic16" font-size="13" fill="#fff">${n.nombre}</text>`;
    else if (n.tipo === "nube") fig = `<path class="marco" d="M-48 18a22 22 0 0 1 6-42a28 28 0 0 1 52-6a20 20 0 0 1 36 18a18 18 0 0 1-6 30z" fill="#15293b" stroke="${C.neon}" stroke-width="1.5"/><text x="0" y="8" text-anchor="middle" font-weight="800" font-size="14" fill="#fff">${n.nombre}</text>`;
    else fig = `<rect class="marco" x="-46" y="-28" width="92" height="56" rx="10" fill="#15293b" stroke="${C.suave}" stroke-width="1.5"/><text x="0" y="-2" text-anchor="middle" font-weight="800" font-size="13" fill="#fff">${n.nombre}</text><text x="0" y="15" text-anchor="middle" font-family="DotGothic16" font-size="10" fill="${C.suave}">${n.ip || ""}</text>`;
    s += `<g class="nodo ${sel}" data-n="${n.id}" transform="translate(${n.x} ${n.y})">${fig}</g>`; });
  s += `<circle id="paquete" r="8" fill="#fff" opacity="0" filter="url(#gw)"/>`;
  svg.innerHTML = s;
  activarArrastre(svg);
}
function activarArrastre(svg) {
  const pt = (e) => { const p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; return p.matrixTransform(svg.getScreenCTM().inverse()); };
  svg.querySelectorAll(".nodo").forEach((g) => {
    g.onpointerdown = (e) => { e.preventDefault(); const n = D.topologia.nodos.find((x) => x.id === g.dataset.n), p0 = pt(e), o = [n.x, n.y]; let movio = false;
      g.setPointerCapture(e.pointerId);
      g.onpointermove = (ev) => { const p = pt(ev); n.x = Math.round(Math.max(40, Math.min(860, o[0] + p.x - p0.x))); n.y = Math.round(Math.max(40, Math.min(440, o[1] + p.y - p0.y))); movio = true; dibujarTopo(); };
      g.onpointerup = () => { g.onpointermove = null; if (!movio) { selNodo = n.id; dibujarTopo(); ficha(); } };
    };
  });
  svg.querySelectorAll(".zona").forEach((g) => {
    g.onpointerdown = (e) => { const z = D.topologia.zonas.find((x) => x.id === g.dataset.z); if (z.tipo === "vpc") return; e.preventDefault(); const p0 = pt(e), o = [z.x, z.y];
      const hijos = D.topologia.nodos.filter((n) => n.x > z.x && n.x < z.x + z.w && n.y > z.y && n.y < z.y + z.h).map((n) => [n, n.x, n.y]);
      g.setPointerCapture(e.pointerId);
      g.onpointermove = (ev) => { const p = pt(ev), dx = p.x - p0.x, dy = p.y - p0.y; z.x = Math.round(o[0] + dx); z.y = Math.round(o[1] + dy); hijos.forEach(([n, x, y]) => { n.x = Math.round(x + dx); n.y = Math.round(y + dy); }); dibujarTopo(); };
      g.onpointerup = () => (g.onpointermove = null);
    };
  });
}
function ficha() {
  const n = D.topologia.nodos.find((x) => x.id === selNodo), reglas = D.topologia.reglas.filter((r) => r.sg === n.sg);
  $("ficha").innerHTML = `<h3>${n.tipo === "ec2" ? ico("i-hard", "") .replace('class=""', 'style="width:26px;height:26px"') : ""}${n.nombre}</h3>
    <label class="campo">Nombre<input id="fNom" value="${n.nombre}"></label>
    ${n.ip !== undefined ? `<label class="campo">IP<input id="fIp" value="${n.ip}"></label>` : ""}
    ${n.rol ? `<div class="etq" style="margin-top:4px">FUNCIÓN</div><div style="font-size:13px">${n.rol}</div>` : ""}
    ${n.sg ? `<div class="etq" style="margin-top:8px">${n.sg}</div><ul>${reglas.map((r) => `<li>${r.puerto} desde ${r.origen}</li>`).join("")}</ul>` : ""}
    ${n.duro ? `<div class="etq" style="margin-top:8px">ENDURECIMIENTO</div><ul>${n.duro.map((d) => `<li>${d}</li>`).join("")}</ul>` : ""}
    ${!n.nombre.includes("09") && n.tipo === "ec2" ? `<div class="resultado mal" style="display:block;margin-top:8px">El nombre debe llevar 09 (convención de nombres de la empresa).</div>` : ""}`;
  const fn = $("fNom"); fn.oninput = () => { n.nombre = fn.value; dibujarTopo(); };
  fn.onchange = () => ficha();
  const fi = $("fIp"); if (fi) fi.oninput = () => { n.ip = fi.value; dibujarTopo(); };
}
function simular(p) {
  const tp = D.topologia, C = TOPO_C(), res = $("res"), sgOk = !lintReglas().some((l) => !l.ok);
  const rutas = { P1: ["internet", "igw", "web"], P2: ["internet", "igw", "bd"], P3: ["web", "bd"], P4: ["bd", "igw", "internet"] };
  const bdOk = tp.reglas.some((r) => r.sg === "sg-bd-09" && r.puerto === "3306" && r.origen === "sg-web-09");
  const pasa = { P1: true, P2: false, P3: bdOk, P4: tp.rutaTransitoria }[p];
  const esperado = { P1: true, P2: false, P3: true, P4: false }[p];
  const camino = rutas[p].map(centro), dot = $("paquete");
  const corte = pasa ? camino.length - 1 : Math.max(1, camino.length - 2) + (p === "P3" ? 0 : 0);
  const puntos = pasa ? camino : camino.slice(0, camino.length - 1).concat([[(camino.at(-2)[0] + camino.at(-1)[0]) / 2, (camino.at(-2)[1] + camino.at(-1)[1]) / 2]]);
  dot.setAttribute("fill", pasa ? C.neon : C.mal); dot.setAttribute("opacity", 1);
  let i = 0, t0 = null; const seg = 520;
  const paso = (ts) => { if (!t0) t0 = ts; const k = Math.min((ts - t0) / seg, 1), [a, b] = [puntos[i], puntos[i + 1]];
    dot.setAttribute("cx", a[0] + (b[0] - a[0]) * k); dot.setAttribute("cy", a[1] + (b[1] - a[1]) * k);
    if (k < 1) return requestAnimationFrame(paso);
    i++; t0 = null; if (i < puntos.length - 1) return requestAnimationFrame(paso);
    if (!pasa) { dot.setAttribute("r", 14); setTimeout(() => dot.setAttribute("r", 8), 250); }
    setTimeout(() => dot.setAttribute("opacity", 0), 1600);
    const bien = pasa === esperado;
    const txt = { P1: "La tienda responde desde Internet por 80/443.", P2: "bd-09 no tiene IP pública ni ruta: el tráfico no llega.", P3: bdOk ? "web-09 llega a bd-09 por 3306 (regla sg-web-09)." : "sg-bd-09 no acepta 3306 desde sg-web-09.", P4: tp.rutaTransitoria ? "bd-09 SALE a Internet: la ruta transitoria sigue activa." : "bd-09 no puede salir a Internet: está aislada." }[p];
    res.className = "resultado " + (bien ? "ok" : "mal");
    res.innerHTML = `<b>${p} · ${pasa ? "pasa" : "bloqueado"}</b> — ${txt}<br>${bien ? "Resultado esperado." : "No es el resultado esperado: revisa la configuración."}`;
  };
  requestAnimationFrame(paso);
}

/* ======== módulos aún sin construir ======== */
function generico(m) {
  const S = secciones();
  $("vista").innerHTML = `
  <div class="cab"><div><div class="ruta">${m.n ? "DOCUMENTO TÉCNICO // SECCIÓN " + m.n : "SALIDA"}</div><h1>${ico(m.ico)}${m.nom}</h1><p>${m.sub}</p></div>
    ${m.pauta ? `<div class="pauta"><b>Contenido:</b> ${m.pauta.join(" · ")}.</div>` : ""}</div>
  <div class="grid">
    ${m.id === "doc" ? `<div class="vidrio tarjeta aparece"><h2>Documento técnico</h2><p class="sub">El PDF se arma solo con los datos de las secciones 0–7</p>
      <div style="display:flex;gap:10px;flex-wrap:wrap"><button class="btn pri" onclick="aviso('Generar PDF (mockup)')">Generar PDF</button><button class="btn" onclick="aviso('Exportar JSON (mockup)')">Exportar JSON</button><button class="btn" onclick="aviso('Importar JSON (mockup)')">Importar JSON</button></div></div>`
    : `<div class="grid k4"><div class="vidrio tarjeta kpi aparece"><span class="mini">${anillo(S[m.id], 54, 6, css("--neon"), css("--s-1"))}</span><div><div class="etq">completado</div><div class="val">${S[m.id]}<small>%</small></div></div></div></div>
      <div class="vidrio tarjeta aparece"><h2>Registros</h2><p class="sub">Misma estructura que Planificación: indicadores → tabla → formulario</p>
        <div class="vacio">Aún no hay registros en esta sección.<br><ul>${(m.pauta || []).map((x) => `<li>${x}</li>`).join("")}</ul></div></div>`}
  </div>`;
}
