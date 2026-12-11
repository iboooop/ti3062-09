/* automatiza.js · automatizaciones: plan desde plantilla, tarea rápida, terminal con detector de secretos, costos */
/* ================= v4 · BÓVEDA ACUÁTICA: menú, inicio, automatizaciones, costos ================= */
const orbe = (v) => `<span class="orbe ${v === 100 ? "lleno" : ""}"><i style="--h:${v}%"></i></span>`;

function menu(activo) {
  const S = secciones(); let h = "";
  MODS.forEach((m) => {
    if (m.grupo) h += `<div class="grupo">${m.grupo}</div>`;
    const v = S[m.id];
    h += `<a class="${m.id === activo ? "activo" : ""}" data-id="${m.id}" ${v != null ? `data-tip="<b>${m.nom}</b><br>sección ${m.n} del PDF · ${v}% completa"` : ""}>${ico(m.ico)}<span class="nom">${m.n ? m.n + " · " : ""}${m.nom}<small>${m.sub}</small></span>${v == null ? "<span></span>" : orbe(v)}</a>`;
  });
  $("menu").innerHTML = h;
  $("menu").querySelectorAll("a").forEach((a) => (a.onclick = () => ir(a.dataset.id)));
  conTip($("menu"));
}

/* ---------- INICIO ---------- */
function inicio() {
  const T = D.tareas, S = secciones();
  const hechas = cnt(T, "estado", "completada"), curso = cnt(T, "estado", "en curso");
  const avance = Math.round((hechas + curso * 0.5) / T.length * 100);
  const ok = cnt(D.pruebas, "resultado", "aprobada"), mal = cnt(D.pruebas, "resultado", "fallida");
  const docu = Math.round(Object.values(S).reduce((a, b) => a + b, 0) / 8);
  const ctrl = cnt(D.controles, "estado", "implementado");
  const av = avisosNimbi().slice(0, 3);
  const caps = [["portada", 0, "portada"], ...MODS.filter((m) => m.n).map((m) => [m.id, m.n, m.nom])];
  const burbujas = (i) => Array.from({ length: 4 }, (_, k) => `<span class="bu ${k % 2 ? "r" : ""}" style="left:${18 + ((i * 13 + k * 17) % 30)}px;width:${4 + (k * 3) % 6}px;height:${4 + (k * 3) % 6}px;animation-duration:${3 + ((i + k) % 4)}s;animation-delay:-${(i * 0.7 + k * 1.1).toFixed(1)}s"></span>`).join("");

  $("vista").innerHTML = `
  <div class="metro aparece"><span class="m1">hola, ${D.proyecto.estudiante.split(" ")[0].toLowerCase()}</span>
    <div class="m2"><span>resumen</span><span data-sal="boveda">la bóveda</span><span data-sal="auto">automatiza</span><span data-sal="ruta">ruta</span></div></div>
  <div class="grid">
    <div class="mosaicos aparece">
      <div class="mosaico s" data-ir="plan">${ico("i-plan", "fondo-ic")}<div class="n">${avance}<small>%</small></div><div class="e">avance del proyecto</div><div class="d">${hechas}/${T.length} TAREAS · ${curso} EN CURSO</div></div>
      <div class="mosaico t" data-ir="nist">${ico("i-nist", "fondo-ic")}<div class="n">${ctrl}<small>/${D.controles.length}</small></div><div class="e">controles NIST</div><div class="d">IMPLEMENTADOS</div></div>
      <div class="mosaico p" data-ir="val">${ico("i-val", "fondo-ic")}<div class="n">${ok}<small>/</small>${mal}</div><div class="e">pruebas aprobadas / fallidas</div><div class="d">${D.pruebas.length - ok - mal} POR EJECUTAR</div></div>
      <div class="mosaico q" data-ir="eval">${ico("i-gob", "fondo-ic")}<div class="n">${dias(HOY, D.proyecto.entrega)}</div><div class="e">días para el go-live</div><div class="d">JUEVES 17 · DICIEMBRE</div></div>
    </div>

    <div class="vidrio boveda aparece" id="boveda">
      <h2 class="tarjeta" style="margin:0"><span style="display:flex;align-items:center;gap:8px;font-size:15.5px;font-weight:800;color:var(--s-txt)">La bóveda · documento técnico</span></h2>
      <p class="sub" style="margin:4px 0 6px;font-size:12.5px;color:var(--suave)">Cada cápsula es una sección del PDF y se llena con lo que registras. Documento completo: <b style="color:var(--s-txt)">${docu}%</b> · clic en una cápsula para abrirla</p>
      <div class="repisa">${caps.map(([id, n, nom], i) => `
        <div class="capsula" data-sec="${id}" data-tip="<b>sección ${n} · ${nom}</b><br>${S[id]}% completa">
          <div class="tubo"><div class="tapa">${n}</div><div class="agua ${S[id] === 100 ? "llena" : ""}" style="--h:${Math.max(S[id], 3)}%"></div>${burbujas(i)}<div class="brillo"></div><div class="lcd">${S[id]}%</div></div>
          <div class="lb"><b>SEC ${n}</b><span>${nom}</span></div></div>`).join("")}</div>
      <div class="agua-plano"></div>
    </div>

    <div class="grid c11">
      <div class="vidrio tarjeta aparece" id="auto"><h2>Automatiza <span class="extra">MENOS CLICS, MENOS ERRORES</span></h2><p class="sub">Lo tedioso lo hace Nimbus; tú revisas y ajustas</p>
        <div class="auto">
          <button class="accion" data-acc="plan"><span class="ic2">${ico("i-plan", "")}</span><span><b>Generar plan desde plantilla</b><small>Crea hitos y tareas con fechas, roles y dependencias hasta el go-live</small></span></button>
          <button class="accion" data-acc="rapida"><span class="ic2">${ico("i-bita", "")}</span><span><b>Tarea rápida</b><small>Escribe en una línea: "MFA web-09 @admin 12/12"</small></span></button>
          <button class="accion" data-acc="terminal"><span class="ic2">${ico("i-hard", "")}</span><span><b>Pegar salida de terminal</b><small>Llena la bitácora y detecta secretos antes de subirlos</small></span></button>
          <button class="accion" data-acc="costos"><span class="ic2">${ico("i-cloud", "")}</span><span><b>Calcular costos</b><small>AWS vs Azure vs Google Cloud en vivo</small></span></button>
        </div></div>
      <div class="vidrio tarjeta aparece"><h2>Nimbi revisó tu proyecto</h2><p class="sub">Avisos calculados · clic para ir</p>
        <div class="burbuja-nimbi"><svg viewBox="0 0 120 112"><use href="#nvConejo"/></svg>
          <div class="globo"><ul>${av.map((x) => `<li data-ir="${x.ir}"><i class="${x.t === "hoy" ? "info" : ""}">${x.t}</i><span>${x.h}</span></li>`).join("")}</ul></div></div></div>
    </div>
    <div class="vidrio tarjeta aparece" id="ruta"><h2>Ruta hasta el go-live <span class="extra">LAS FECHAS DE LOS HITOS SE CALCULAN SOLAS</span></h2><p class="sub">Cada hito termina cuando termina su última tarea</p><div class="hitos" id="hitos"></div></div>
  </div>`;
  dibujarHitos();
  $("vista").querySelectorAll("[data-ir]").forEach((el) => (el.onclick = () => ir(el.dataset.ir)));
  $("vista").querySelectorAll(".capsula").forEach((c) => (c.onclick = () => c.dataset.sec !== "portada" ? ir(c.dataset.sec) : aviso("La portada se llena con los datos del proyecto")));
  $("vista").querySelectorAll("[data-sal]").forEach((s) => (s.onclick = () => $(s.dataset.sal).scrollIntoView({ behavior: "smooth", block: "center" })));
  $("vista").querySelectorAll("[data-acc]").forEach((b) => (b.onclick = () => ({ plan: () => { generarPlan(); }, rapida: () => { ir("plan"); setTimeout(() => $("qRap").focus(), 50); },
    terminal: () => { ir("impl"); setTimeout(() => $("term").scrollIntoView({ behavior: "smooth", block: "center" }), 80); }, costos: () => ir("cloud") })[b.dataset.acc]()));
  conTip($("vista"));
}

/* los hitos ya no se fechan a mano: su fecha = término de su última tarea */
const fechaHito = (h) => D.tareas.filter((t) => t.hito === h.id).map((t) => t.termino).sort().at(-1) || h.fecha;
function dibujarHitos() { D.hitos.forEach((h) => (h.fecha = fechaHito(h))); return _dibujarHitosBaseImpl(); }

/* ---------- AUTOMATIZACIÓN 1: generar plan desde una plantilla ---------- */
const PLANTILLA = [
  ["H-01", "diseño y requerimientos", [["Estructura del JSON", "desarrollo", 1], ["Problemática y actores de la tienda", "administración", 1], ["Requerimientos RF y RNF", "administración", 1], ["Análisis cloud y costos", "administración", 1], ["Controles NIST por capa", "auditoría", 1]]],
  ["H-02", "sistema y tienda", [["Tienda local PHP + MariaDB", "desarrollo", 1], ["Generador del PDF", "desarrollo", 1], ["Publicar en Cloudflare", "desarrollo", 1]]],
  ["H-03", "infraestructura AWS", [["VPC-09, subredes, rutas y SG", "administración", 1], ["Endurecer web-09 y bd-09 (SSH, MFA, LUKS, auditd)", "administración", 1], ["Pruebas P1–P8 con capturas", "auditoría", 1]]],
  ["H-04", "cierre y go-live", [["Bitácora y evidencias", "auditoría", 1], ["CIA, riesgos y mejoras", "auditoría", 1], ["Ensayo de puesta en marcha", "administración", 1]]]
];
function generarPlan() {
  const base = D.tareas.filter((t) => t.estado === "completada");
  let dia = Date.parse(HOY) / 864e5, n = base.length, prev = base.at(-1)?.id || null;
  const iso = (d) => new Date(d * 864e5).toISOString().slice(0, 10), fin = Date.parse(D.proyecto.entrega) / 864e5 - 1;
  const total = PLANTILLA.reduce((a, [, , ts]) => a + ts.length, 0), paso = (fin - dia) / total;
  const nuevas = []; let k = 0;
  D.hitos = PLANTILLA.map(([id, nombre, ts]) => { ts.forEach(([nom, rol]) => { n++; const ini = Math.round(dia + k * paso), ter = Math.max(ini, Math.round(dia + (k + 1) * paso) - 1);
    const t = { id: "T-" + String(n).padStart(2, "0"), nombre: nom, hito: id, rol, responsable: "Taís Cruz", inicio: iso(ini), termino: iso(ter), dependeDe: prev, estado: k === 0 ? "en curso" : "pendiente" }; prev = t.id; nuevas.push(t); k++; }); return { id, nombre, fecha: "" }; });
  base.forEach((t) => (t.hito = "H-01"));
  D.tareas = base.concat(nuevas);
  ir("plan");
  aviso(`Plan generado: ${D.hitos.length} hitos y ${nuevas.length} tareas con fechas, roles y dependencias`);
}

/* ---------- AUTOMATIZACIÓN 2: tarea rápida en una línea ---------- */
function leerRapida(txt) {
  const r = { nombre: txt, rol: null, termino: null, hito: null };
  const rol = /@(adm\w*|dev\w*|des\w*|aud\w*)/i.exec(txt); if (rol) r.rol = /^a(dm)/i.test(rol[1]) ? "administración" : /^au/i.test(rol[1]) ? "auditoría" : "desarrollo";
  const f = /(\d{1,2})\/(\d{1,2})/.exec(txt); if (f) r.termino = `2026-${f[2].padStart(2, "0")}-${f[1].padStart(2, "0")}`;
  if (/\bmañana\b/i.test(txt)) r.termino = new Date(Date.parse(HOY) + 864e5).toISOString().slice(0, 10);
  const h = /#(H-\d\d)/i.exec(txt); if (h) r.hito = h[1].toUpperCase();
  if (!r.rol) r.rol = /mfa|ssh|vpc|sg|ufw|luks|cron|subred|ruta/i.test(txt) ? "administración" : /prueba|evidencia|bit[aá]cora|audit|riesgo/i.test(txt) ? "auditoría" : "desarrollo";
  if (!r.termino) r.termino = HOY;
  if (!r.hito) r.hito = (D.hitos.find((x) => fechaHito(x) >= r.termino) || D.hitos.at(-1)).id;
  const ctrl = /mfa|totp/i.test(txt) ? "IA-2(1)" : /sg|security group|3306|subred|ruta/i.test(txt) ? "SC-7" : /luks|cifr/i.test(txt) ? "SC-28" : /audit/i.test(txt) ? "AU-2" : /sudo|grupo|usuario/i.test(txt) ? "AC-6" : /respaldo|cron|backup/i.test(txt) ? "CP-9" : null;
  r.control = ctrl;
  r.nombre = txt.replace(/@\S+|#H-\d\d|\d{1,2}\/\d{1,2}|\bmañana\b/gi, "").replace(/\s+/g, " ").trim();
  r.nombre = r.nombre.charAt(0).toUpperCase() + r.nombre.slice(1);
  return r;
}

/* ---------- PLANIFICACIÓN con asistente ---------- */
function plan() {
  const T = D.tareas, atr = T.filter((t) => t.estado !== "completada" && t.termino < HOY).length;
  const vis = T.filter((t) => filtro === "todas" || t.rol === filtro);
  $("vista").innerHTML = `
  <div class="cab"><div><div class="ruta">DOCUMENTO TÉCNICO // SECCIÓN 1</div><h1>${ico("i-plan")}Planificación</h1><p>Hitos, tareas por rol, cronograma y avance</p></div>
    <div class="pauta"><b>Estándar interno:</b> cada tarea tiene responsable, rol (administración, desarrollo o auditoría), inicio, término, dependencia y estado.</div></div>
  <div class="grid">
    <div class="vidrio tarjeta aparece"><h2>Tarea rápida <span class="extra">ESCRIBE EN UNA LÍNEA · ENTER</span></h2><p class="sub">Nimbus entiende el rol, la fecha y el hito, y sugiere el control NIST</p>
      <div class="rapida"><input id="qRap" placeholder="ej: Configurar MFA en web-09 @admin 12/12" autocomplete="off"><button class="btn pri" id="qOk">Agregar</button><button class="btn" id="qGen">Generar plan completo</button></div>
      <div class="chips" id="qChips"></div>
      <div class="ayuda">Atajos: <code>@admin</code> <code>@dev</code> <code>@aud</code> · fecha <code>12/12</code> o <code>mañana</code> · hito <code>#H-03</code>. Si no pones nada, Nimbus lo deduce de las palabras.</div></div>
    <div class="mosaicos aparece">
      <div class="mosaico s"><div class="n">${D.hitos.length}</div><div class="e">hitos</div><div class="d">FECHA AUTOMÁTICA</div></div>
      <div class="mosaico q"><div class="n">${T.length}</div><div class="e">tareas</div><div class="d">${cnt(T, "estado", "en curso")} EN CURSO</div></div>
      <div class="mosaico t"><div class="n">${cnt(T, "estado", "completada")}</div><div class="e">completadas</div><div class="d">${Math.round(cnt(T, "estado", "completada") / T.length * 100)}% DEL TOTAL</div></div>
      <div class="mosaico p"><div class="n">${atr}</div><div class="e">atrasadas</div><div class="d">${atr ? "REVISA EL CRONOGRAMA" : "AL DÍA"}</div></div>
    </div>
    <div class="vidrio tarjeta aparece"><h2>Cronograma <span class="extra">PASA EL MOUSE SOBRE UNA BARRA</span></h2><p class="sub">Las flechas son dependencias · punteada = hoy · rosa = go-live</p><div class="gantt" id="gantt"></div></div>
    <div class="vidrio tarjeta aparece"><h2>Tareas <span class="extra">${vis.length} DE ${T.length}</span></h2><p class="sub">Cambia el estado directo en la tabla</p>
      <div class="filtros">${["todas", "administración", "desarrollo", "auditoría"].map((r) => `<button class="btn mini ${filtro === r ? "on" : ""}" data-f="${r}">${r}</button>`).join("")}</div>
      <div class="tabla-c"><table><thead><tr><th>ID</th><th>Tarea</th><th>Hito</th><th>Rol</th><th>Responsable</th><th>Inicio</th><th>Término</th><th>Depende de</th><th>Estado</th></tr></thead>
      <tbody>${vis.map((t) => `<tr><td>${t.id}</td><td>${t.nombre}${t.control ? ` <span class="chip t">${t.control}</span>` : ""}</td><td>${t.hito}</td><td>${t.rol}</td><td><input class="celda resp" data-resp="${t.id}" value="${t.responsable || ""}"></td><td>${corta(t.inicio)}</td><td>${corta(t.termino)}</td><td>${t.dependeDe || "—"}</td>
        <td><select class="inl" data-id="${t.id}">${["pendiente", "en curso", "completada", "bloqueada"].map((e) => `<option ${e === t.estado ? "selected" : ""}>${e}</option>`).join("")}</select></td></tr>`).join("")}</tbody></table></div></div>
  </div>`;
  gantt();
  const q = $("qRap"), pinta = () => { if (!q.value.trim()) return ($("qChips").innerHTML = ""); const r = leerRapida(q.value);
    $("qChips").innerHTML = `<span class="chip">${r.nombre || "…"}</span><span class="chip q">rol: ${r.rol}</span><span class="chip p">vence: ${corta(r.termino)}</span><span class="chip">hito: ${r.hito}</span>${r.control ? `<span class="chip t">control sugerido: ${r.control}</span>` : ""}`; };
  const agrega = () => { if (!q.value.trim()) return; const r = leerRapida(q.value);
    D.tareas.push({ id: "T-" + String(D.tareas.length + 1).padStart(2, "0"), nombre: r.nombre, hito: r.hito, rol: r.rol, responsable: "Taís Cruz", inicio: HOY, termino: r.termino, dependeDe: null, estado: "pendiente", control: r.control });
    menu("plan"); plan(); aviso(`${r.nombre} · ${r.rol} · vence ${corta(r.termino)}`); };
  q.oninput = pinta; q.onkeydown = (e) => e.key === "Enter" && agrega(); $("qOk").onclick = agrega; $("qGen").onclick = generarPlan;
  $("vista").querySelectorAll("[data-f]").forEach((b) => (b.onclick = () => { filtro = b.dataset.f; plan(); }));
  $("vista").querySelectorAll("[data-resp]").forEach((i) => (i.oninput = () => (D.tareas.find((t) => t.id === i.dataset.resp).responsable = i.value)));
  $("vista").querySelectorAll("select.inl").forEach((s) => (s.onchange = () => { D.tareas.find((t) => t.id === s.dataset.id).estado = s.value; menu("plan"); plan(); aviso(`${s.dataset.id} → ${s.value}`); }));
}

/* ---------- AUTOMATIZACIÓN 3: pegar salida de terminal → bitácora ---------- */
function implExtra() {
  const caja = document.createElement("div");
  caja.className = "vidrio tarjeta aparece"; caja.id = "term";
  caja.innerHTML = `<h2>Pegar salida de terminal <span class="extra">BITÁCORA AUTOMÁTICA · DETECTOR DE SECRETOS</span></h2>
    <p class="sub">Pega lo que copiaste de la terminal: Nimbus detecta la instancia, los comandos y el control NIST, y te avisa si hay algo que la política de seguridad prohíbe publicar</p>
    <textarea id="txTerm" spellcheck="false">admin09@web-09:~$ sudo ufw allow from 10.9.2.0/24 to any port 22
Rule added
admin09@web-09:~$ sudo systemctl restart sshd
admin09@web-09:~$ sudo ufw status verbose</textarea>
    <div class="detect" id="detTerm"></div>
    <div style="display:flex;justify-content:flex-end;margin-top:10px"><button class="btn pri" id="bTerm">Agregar a la bitácora</button></div>`;
  const destino = [...$("vista").querySelectorAll(".vidrio.tarjeta h2")].find((h) => h.textContent.startsWith("Bitácora"))?.closest(".vidrio");
  destino ? destino.before(caja) : $("vista").querySelector(".grid").append(caja);
  const tx = $("txTerm"), analiza = () => { const v = tx.value;
    const host = /@([\w-]+)[:\s]/.exec(v)?.[1], cmds = [...v.matchAll(/\$\s+(.+)/g)].map((m) => m[1]);
    const secretos = [[/BEGIN (OPENSSH|RSA|EC) PRIVATE KEY/, "llave privada"], [/otpauth:\/\//, "secreto/QR de MFA"], [/emergency scratch codes?/i, "códigos de emergencia"], [/password\s*=\s*\S+/i, "contraseña en texto"]].filter(([re]) => re.test(v)).map(([, n]) => n);
    const ctrl = /ufw|nft|security group/i.test(v) ? "SC-7" : /sshd|ssh/i.test(v) ? "AC-17" : /google-authenticator|totp/i.test(v) ? "IA-2(1)" : /auditctl|auditd/i.test(v) ? "AU-2" : /cryptsetup|luks/i.test(v) ? "SC-28" : /cron|mysqldump/i.test(v) ? "CP-9" : null;
    $("detTerm").innerHTML = `${host ? `<span class="chip ${/09/.test(host) ? "t" : "p"}">instancia: ${host}${/09/.test(host) ? "" : " · sin 09"}</span>` : `<span class="chip p">no se ve el hostname (se necesita para la evidencia)</span>`}
      <span class="chip">${cmds.length} comando(s)</span>${ctrl ? `<span class="chip t">control sugerido: ${ctrl}</span>` : ""}<span class="chip q">fecha: ${corta(HOY)}</span>
      ${secretos.length ? secretos.map((s) => `<span class="chip p">contiene ${s}: no publicar</span>`).join("") : `<span class="chip t">sin secretos detectados</span>`}`;
    $("bTerm").disabled = secretos.length > 0; $("bTerm").style.opacity = secretos.length ? .5 : 1; return { host, cmds, ctrl }; };
  tx.oninput = analiza; analiza();
  $("bTerm").onclick = () => { const r = analiza(); D.bitacora.push({ fecha: HOY, instancia: r.host, comandos: r.cmds, control: r.ctrl }); menu("impl"); aviso(`Entrada de bitácora creada para ${r.host} · ${r.cmds.length} comandos · ${r.ctrl || "sin control"}`); };
}

/* ---------- 3 · ANÁLISIS CLOUD: costos y comparación ---------- */
/* Precios de referencia en USD (on-demand, región EE.UU.). Verificar en las calculadoras oficiales antes de entregar. */
const PRECIOS = {
  AWS: { maquina: "EC2 t3.micro", hora: 0.0104, gb: 0.08, ip: 0.005, nat: 0.045, fuente: "https://calculator.aws/" },
  Azure: { maquina: "VM B1s", hora: 0.0104, gb: 0.075, ip: 0.004, nat: 0.045, fuente: "https://azure.microsoft.com/pricing/calculator/" },
  "Google Cloud": { maquina: "e2-micro", hora: 0.0084, gb: 0.10, ip: 0.005, nat: 0.044, fuente: "https://cloud.google.com/products/calculator" }
};
D.cloud.calc = D.cloud.calc || { horas: 730, disco: 16, nat: false, instancias: 2 };
D.cloud.criterios = D.cloud.criterios || [
  { c: "Seguridad (SG, aislamiento, MFA)", peso: 35, AWS: 5, Azure: 4, "Google Cloud": 4 },
  { c: "Costo mensual", peso: 25, AWS: 0, Azure: 0, "Google Cloud": 0, auto: true },
  { c: "Disponibilidad y zonas", peso: 20, AWS: 4, Azure: 4, "Google Cloud": 4 },
  { c: "Compatible con la cuenta cloud actual", peso: 20, AWS: 5, Azure: 1, "Google Cloud": 1 }
];
function costo(p) { const c = D.cloud.calc, P = PRECIOS[p];
  return { "cómputo": P.hora * c.horas * c.instancias, disco: P.gb * c.disco * c.instancias, "IP pública": P.ip * c.horas, "NAT": c.nat ? P.nat * c.horas : 0 }; }
function cloud() {
  const c = D.cloud.calc, provs = Object.keys(PRECIOS), tot = Object.fromEntries(provs.map((p) => [p, Object.values(costo(p)).reduce((a, b) => a + b, 0)]));
  const barato = provs.reduce((a, b) => (tot[a] <= tot[b] ? a : b));
  const cc = D.cloud.criterios.find((x) => x.auto), min = Math.min(...Object.values(tot));
  provs.forEach((p) => (cc[p] = Math.max(1, Math.round(5 * min / tot[p]))));
  const puntaje = Object.fromEntries(provs.map((p) => [p, D.cloud.criterios.reduce((a, k) => a + k.peso * k[p] / 5, 0)]));
  const gana = provs.reduce((a, b) => (puntaje[a] >= puntaje[b] ? a : b));
  $("vista").innerHTML = `
  <div class="cab"><div><div class="ruta">DOCUMENTO TÉCNICO // SECCIÓN 3</div><h1>${ico("i-cloud")}Análisis cloud</h1><p>Costos, comparación y selección justificada</p></div>
    <div class="pauta"><b>Objetivo:</b> elegir proveedor comparando servicio, seguridad, disponibilidad, costo mensual con fuente, beneficios, limitaciones y riesgos, y justificar contra los requerimientos y el Gobierno TI.</div></div>
  <div class="grid">
    <div class="grid c12">
      <div class="vidrio tarjeta aparece"><h2>Tu infraestructura</h2><p class="sub">Mueve los controles: el costo se recalcula al instante</p>
        <div class="deslizador"><span>Horas encendidas / mes</span><input type="range" id="cH" min="20" max="730" step="10" value="${c.horas}"><output>${c.horas} h</output></div>
        <div class="deslizador"><span>Disco por instancia</span><input type="range" id="cD" min="8" max="64" step="4" value="${c.disco}"><output>${c.disco} GB</output></div>
        <div class="deslizador"><span>Instancias</span><input type="range" id="cI" min="1" max="4" value="${c.instancias}"><output>${c.instancias}</output></div>
        <label class="interruptor"><input type="checkbox" id="cN" ${c.nat ? "checked" : ""}> Usar NAT Gateway en vez de ruta transitoria</label>
        <div class="ayuda">${c.nat ? "Si el NAT Gateway quedara encendido todo el mes, cobraría por cada hora más el tráfico: por eso se eliminó al terminar." : "La salida a Internet de bd-09 fue temporal: el NAT Gateway se creó solo para instalar paquetes y se eliminó, así que no suma costo mensual."}</div>
        <div class="total-prov">${provs.map((p) => `<div class="${p === barato ? "gana" : ""}"><span>${p.toUpperCase()}</span><b>$${tot[p].toFixed(2)}</b><span>USD / MES${p === barato ? " · MÁS BARATO" : ""}</span></div>`).join("")}</div></div>
      <div class="vidrio tarjeta aparece"><h2>¿En qué se va la plata? <span class="extra">USD / MES POR COMPONENTE</span></h2><p class="sub">Barras apiladas: cada color es un componente</p><div class="grafico" id="grafCostos"></div>
        <div class="fuente">Precios de referencia on-demand (EE.UU.). Confírmalos en la calculadora oficial de cada proveedor: ${provs.map((p) => `<a href="${PRECIOS[p].fuente}" target="_blank">${p}</a>`).join(" · ")}.</div></div>
    </div>
    <div class="vidrio tarjeta aparece"><h2>Comparación equivalente</h2><p class="sub">Mismo servicio en cada proveedor</p>
      <div class="tabla-c"><table><thead><tr><th>Aspecto</th>${provs.map((p) => `<th>${p}</th>`).join("")}</tr></thead><tbody>
        <tr><td>CÓMPUTO</td>${provs.map((p) => `<td>${PRECIOS[p].maquina}</td>`).join("")}</tr>
        <tr><td>RED AISLADA</td><td>VPC + subredes + Security Groups</td><td>VNet + subredes + NSG</td><td>VPC + subredes + firewall rules</td></tr>
        <tr><td>BASE DE DATOS</td><td>MariaDB en EC2 privada</td><td>MariaDB en VM privada</td><td>MariaDB en VM privada</td></tr>
        <tr><td>COSTO / MES</td>${provs.map((p) => `<td><b>$${tot[p].toFixed(2)}</b></td>`).join("")}</tr></tbody></table></div></div>
    <div class="vidrio tarjeta aparece"><h2>Matriz de decisión <span class="extra">MUEVE LOS PUNTAJES · EL GANADOR SE RECALCULA</span></h2><p class="sub">Peso de cada criterio × puntaje 1–5. El costo se puntúa solo desde la calculadora</p>
      <div class="tabla-c"><table class="matriz"><thead><tr><th>Criterio</th><th>Peso</th>${provs.map((p) => `<th>${p}</th>`).join("")}</tr></thead><tbody>
        ${D.cloud.criterios.map((k, i) => `<tr><td style="font-family:var(--f-cuerpo);color:var(--texto)">${k.c}</td><td class="pts">${k.peso}%</td>${provs.map((p) => k.auto ? `<td class="pts">${k[p]}</td>` : `<td><input type="range" min="1" max="5" value="${k[p]}" data-k="${i}" data-p="${p}" title="${k[p]}"></td>`).join("")}</tr>`).join("")}</tbody>
        <tfoot><tr><td></td><td style="font-family:var(--f-pixel);font-size:10.5px">PUNTAJE</td>${provs.map((p) => `<td class="${p === gana ? "gana" : ""}">${puntaje[p].toFixed(0)}</td>`).join("")}</tr></tfoot></table></div>
      <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;margin-top:12px;flex-wrap:wrap">
        <div class="ayuda">Selección sugerida: <b style="color:var(--t-txt)">${gana}</b>. Justifícala con tus RNF (ej. RNF-01 aislamiento de la BD) y con Gobierno TI.</div>
        <button class="btn pri" id="bSel">Usar ${gana} en el documento</button></div></div>
  </div>`;
  graficoCostos(provs);
  [["cH", "horas"], ["cD", "disco"], ["cI", "instancias"]].forEach(([id, k]) => ($(id).oninput = (e) => { c[k] = +e.target.value; cloud(); $(id).focus(); }));
  $("cN").onchange = (e) => { c.nat = e.target.checked; cloud(); };
  $("vista").querySelectorAll(".matriz input[type=range]").forEach((r) => (r.oninput = () => { D.cloud.criterios[+r.dataset.k][r.dataset.p] = +r.value; cloud(); }));
  $("bSel").onclick = () => { D.cloud.seleccion = gana; D.cloud.proveedores = provs.slice(0, 2); menu("cloud"); aviso(`${gana} quedó como selección: la sección 3 del PDF ya lo incluye`); };
  conTip($("vista"));
}
function graficoCostos(provs) {
  const caja = $("grafCostos"), W = Math.max(caja.clientWidth, 300), H = 230, izq = 44, abajo = 30, arriba = 14;
  const comp = ["cómputo", "disco", "IP pública", "NAT"], col = [css("--s"), css("--t-4"), css("--p"), css("--q-4")];
  const datos = provs.map((p) => costo(p)), max = Math.max(...datos.map((d) => Object.values(d).reduce((a, b) => a + b, 0))) * 1.15 || 1;
  const Y = (v) => H - abajo - v / max * (H - abajo - arriba), bw = Math.min(70, (W - izq) / provs.length * .5);
  let s = `<svg viewBox="0 0 ${W} ${H + 24}">`;
  for (let k = 0; k <= 4; k++) { const v = max / 4 * k; s += `<line x1="${izq}" x2="${W - 6}" y1="${Y(v)}" y2="${Y(v)}" stroke="${css("--s-1")}"/><text x="${izq - 6}" y="${Y(v) + 4}" text-anchor="end" font-family="VT323" font-size="15" fill="${css("--suave")}">$${v.toFixed(0)}</text>`; }
  provs.forEach((p, i) => { const x = izq + (W - izq) / provs.length * (i + .5) - bw / 2; let acc = 0;
    comp.forEach((k, j) => { const v = datos[i][k]; if (v <= 0) return; const y1 = Y(acc + v), y0 = Y(acc);
      s += `<rect x="${x}" y="${y1}" width="${bw}" height="${Math.max(y0 - y1 - 2, 1)}" rx="4" fill="${col[j]}" data-tip="<b>${p} · ${k}</b><br>$${v.toFixed(2)} USD/mes"/>`; acc += v; });
    s += `<text x="${x + bw / 2}" y="${Y(acc) - 6}" text-anchor="middle" font-family="VT323" font-size="18" fill="${css("--s-txt")}">$${acc.toFixed(2)}</text><text x="${x + bw / 2}" y="${H - 10}" text-anchor="middle" font-size="12.5" font-weight="700" fill="${css("--texto")}">${p}</text>`; });
  s += comp.map((k, j) => `<g transform="translate(${izq + j * 95} ${H + 10})"><rect width="10" height="10" rx="3" fill="${col[j]}"/><text x="15" y="9" font-size="11.5" fill="${css("--suave")}">${k}</text></g>`).join("") + `</svg>`;
  caja.innerHTML = s;
}

/* ---------- pie old internet ---------- */
function pie() {
  const p = document.createElement("footer"); p.className = "pie";
  const n = String(1000 + D.tareas.length * 37 + D.bitacora.length * 11).padStart(6, "0");
  p.innerHTML = `<span class="b88">NIST SP<br>800-53 r5</span><span class="b88 p">AWS<br>VPC-09</span><span class="b88 t">JSON<br>INSIDE ♡</span><span class="b88 k">NIMBI<br>APPROVED</span>
    <span class="contador">CAMBIOS GUARDADOS <span>${[...n].map((d) => `<i>${d}</i>`).join("")}</span></span>
    <span class="b88">MARIADB<br>POWERED</span><span class="b88 p">DISQUERÍA<br>NIMBUS</span><span class="b88 t">VINILO<br>SEGURO</span>`;
  document.body.append(p);
}
