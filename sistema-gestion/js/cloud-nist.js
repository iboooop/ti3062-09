/* cloud-nist.js · análisis cloud (matriz visual) y catálogo de controles NIST SP 800-53 Rev. 5 */
/* ================= v7 · rendimiento, costos sin saltos, matriz visual, NIST con catálogo, topología con flujo ================= */
document.addEventListener("visibilitychange", () => document.body.classList.toggle("quieto", document.hidden));
function fondoAcuatico() {
  const fx = document.querySelector(".fx");
  fx.insertAdjacentHTML("afterbegin", `<div class="superficie"></div><div class="rayos"></div><div class="causticas"></div><div class="palabra">nimbus</div>`);
  fx.insertAdjacentHTML("beforeend", [[18, 82, 0], [70, 88, 3.4]].map(([x, y, d]) => `<span class="onda" style="left:${x}%;top:${y}%;animation-delay:${d}s"></span>`).join(""));
  $("burbujas").innerHTML = Array.from({ length: 12 }, (_, i) => { const t = 8 + (i * 7) % 24;
    return `<span class="burbuja" style="left:${(i * 41 + 5) % 100}%;width:${t}px;height:${t}px;animation-duration:${16 + (i * 5) % 14}s;animation-delay:-${(i * 2.3).toFixed(1)}s"></span>`; }).join("");
}

/* ---------- 3 · ANÁLISIS CLOUD: se dibuja una vez y solo se actualizan los números (ya no salta la página) ---------- */
const COL_CRIT = ["--s-4", "--p-4", "--t-4", "--q-4"];
function cloud() {
  const c = D.cloud.calc, provs = Object.keys(PRECIOS);
  $("vista").innerHTML = `
  <div class="cab"><div><div class="ruta">DOCUMENTO TÉCNICO // SECCIÓN 3</div><h1>${ico("i-cloud")}Análisis cloud</h1><p>¿Dónde conviene alojar la tienda? Costos, comparación y decisión</p></div>
    <div class="pauta"><b>Objetivo:</b> elegir proveedor comparando servicio, seguridad, disponibilidad, costo mensual con fuente, beneficios, limitaciones y riesgos.</div></div>
  <div class="grid">
    <div class="grid c12">
      <div class="vidrio tarjeta"><h2>Tu infraestructura</h2><p class="sub">Mueve los controles: el costo se recalcula al instante</p>
        <div class="deslizador"><span>Horas encendidas / mes</span><input type="range" id="cH" min="20" max="730" step="10" value="${c.horas}"><output id="oH"></output></div>
        <div class="deslizador"><span>Disco por instancia</span><input type="range" id="cD" min="8" max="64" step="4" value="${c.disco}"><output id="oD"></output></div>
        <div class="deslizador"><span>Instancias</span><input type="range" id="cI" min="1" max="4" value="${c.instancias}"><output id="oI"></output></div>
        <label class="interruptor"><input type="checkbox" id="cN" ${c.nat ? "checked" : ""}> Usar NAT Gateway en vez de ruta transitoria</label>
        <div class="ayuda" id="aNat"></div>
        <div class="total-prov" id="totales"></div></div>
      <div class="vidrio tarjeta"><h2>¿En qué se va la plata? <span class="extra">USD / MES POR COMPONENTE</span></h2><p class="sub">Pasa el mouse por cada trozo de barra</p><div class="grafico" id="grafCostos"></div>
        <div class="fuente">Precios de referencia on-demand (EE.UU.). Confírmalos en la calculadora oficial: ${provs.map((p) => `<a href="${PRECIOS[p].fuente}" target="_blank">${p}</a>`).join(" · ")}.</div></div>
    </div>
    <div class="vidrio tarjeta"><h2>¿Cuál le conviene a Pink Tape?</h2><p class="sub">Cada barra muestra de dónde salen los puntos de cada proveedor. Ajusta la importancia de cada criterio con − y +, y las notas con los puntos</p>
      <div class="prov-cartas" id="cartasProv"></div>
      <div class="criterios" id="criterios"></div>
      <div class="veredicto" id="veredicto"></div>
      <div style="display:flex;justify-content:flex-end;margin-top:12px"><button class="btn pri" id="bSel"></button></div></div>
    <div class="vidrio tarjeta"><h2>Comparación de servicios equivalentes</h2><p class="sub">Lo mismo construido en cada proveedor</p>
      <div class="tabla-c"><table><thead><tr><th>Aspecto</th>${provs.map((p) => `<th>${p}</th>`).join("")}</tr></thead><tbody>
        <tr><td>CÓMPUTO</td>${provs.map((p) => `<td>${PRECIOS[p].maquina}</td>`).join("")}</tr>
        <tr><td>RED AISLADA</td><td>VPC + subredes + Security Groups</td><td>VNet + subredes + NSG</td><td>VPC + subredes + firewall rules</td></tr>
        <tr><td>BASE DE DATOS</td><td>MariaDB en EC2 privada</td><td>MariaDB en VM privada</td><td>MariaDB en VM privada</td></tr>
        <tr><td>COSTO / MES</td>${provs.map((p) => `<td id="cm-${p.replace(" ", "")}"></td>`).join("")}</tr></tbody></table></div></div>
  </div>`;
  [["cH", "horas"], ["cD", "disco"], ["cI", "instancias"]].forEach(([id, k]) => ($(id).oninput = (e) => { c[k] = +e.target.value; actualizarCloud(); }));
  $("cN").onchange = (e) => { c.nat = e.target.checked; actualizarCloud(); };
  actualizarCloud(true);
}
function actualizarCloud(primera) {
  const c = D.cloud.calc, provs = Object.keys(PRECIOS), K = D.cloud.criterios;
  const tot = Object.fromEntries(provs.map((p) => [p, Object.values(costo(p)).reduce((a, b) => a + b, 0)]));
  const barato = provs.reduce((a, b) => (tot[a] <= tot[b] ? a : b)), min = Math.min(...Object.values(tot));
  const cc = K.find((x) => x.auto); provs.forEach((p) => (cc[p] = Math.max(1, Math.round(5 * min / tot[p]))));
  const sumaPesos = K.reduce((a, k) => a + k.peso, 0) || 1;
  const aporte = (p, k) => k.peso / sumaPesos * 100 * k[p] / 5;
  const puntaje = Object.fromEntries(provs.map((p) => [p, K.reduce((a, k) => a + aporte(p, k), 0)]));
  const gana = provs.reduce((a, b) => (puntaje[a] >= puntaje[b] ? a : b));
  $("oH").textContent = c.horas + " h"; $("oD").textContent = c.disco + " GB"; $("oI").textContent = c.instancias;
  $("aNat").textContent = c.nat ? "El NAT Gateway cobra por cada hora encendido; por eso la ruta transitoria cuida el presupuesto." : "La ruta transitoria no cobra: se agrega para instalar paquetes y se elimina.";
  $("totales").innerHTML = provs.map((p) => `<div class="${p === barato ? "gana" : ""}"><span>${p.toUpperCase()}</span><b>$${tot[p].toFixed(2)}</b><span>USD / MES${p === barato ? " · MÁS BARATO" : ""}</span></div>`).join("");
  provs.forEach((p) => ($("cm-" + p.replace(" ", "")).innerHTML = `<b>$${tot[p].toFixed(2)}</b>`));
  graficoCostos(provs);
  const orden = (p) => K.map((k, i) => [k, i, k[p]]).sort((a, b) => b[2] - a[2]);
  $("cartasProv").innerHTML = provs.map((p) => { const o = orden(p), f = o[0], d = o.at(-1);
    return `<div class="prov ${p === gana ? "gana" : ""}"><div class="cab2"><span class="nom">${p}</span>${p === gana ? `<span class="sello">RECOMENDADO</span>` : ""}</div>
      <div class="pts">${Math.round(puntaje[p])}<small>/100</small></div>
      <div class="pila">${K.map((k, i) => `<i style="width:${aporte(p, k)}%;background:var(${COL_CRIT[i]})" data-tip="<b>${k.c}</b>${k[p]}/5 · aporta ${aporte(p, k).toFixed(0)} pts"></i>`).join("")}</div>
      <ul><li class="fuerte">Fuerte en <b>${f[0].c.split(" (")[0].toLowerCase()}</b></li><li class="debil">Más débil en <b>${d[0].c.split(" (")[0].toLowerCase()}</b></li><li>$${tot[p].toFixed(2)} USD al mes</li></ul></div>`; }).join("");
  $("criterios").innerHTML = `<div class="crit cabeza"><span>CRITERIO</span><span>IMPORTANCIA</span>${provs.map((p) => `<span>${p.toUpperCase()}</span>`).join("")}</div>` +
    K.map((k, i) => `<div class="crit"><span class="nm"><i style="background:var(${COL_CRIT[i]})"></i>${k.c}${k.auto ? `<small style="font:400 10px var(--f-pixel);color:var(--suave)">AUTOMÁTICO</small>` : ""}</span>
      <span class="peso"><button data-k="${i}" data-d="-5">−</button><b>${Math.round(k.peso / sumaPesos * 100)}%</b><button data-k="${i}" data-d="5">+</button></span>
      ${provs.map((p) => `<span class="puntos ${k.auto ? "auto" : ""}">${[1, 2, 3, 4, 5].map((v) => `<button class="${v <= k[p] ? "on" : ""}" data-k="${i}" data-p="${p}" data-v="${v}" title="${v}/5"></button>`).join("")}</span>`).join("")}</div>`).join("");
  const fg = orden(gana)[0][0].c.split(" (")[0].toLowerCase();
  $("veredicto").innerHTML = `Para Pink Tape conviene <b>${gana}</b> con <b>${Math.round(puntaje[gana])} de 100 puntos</b>, sobre todo por <b>${fg}</b>. ${gana !== barato ? `${barato} es el más barato ($${tot[barato].toFixed(2)} al mes), pero pierde en los criterios que más pesan.` : "Además es el más barato."}`;
  $("bSel").textContent = D.cloud.seleccion === gana ? `${gana} está en el documento` : `Usar ${gana} en el documento`;
  $("bSel").onclick = () => { D.cloud.seleccion = gana; D.cloud.proveedores = provs.slice(0, 2); menu("cloud"); actualizarCloud(); aviso(`${gana} quedó como selección en la sección 3`); };
  $("criterios").querySelectorAll(".peso button").forEach((b) => (b.onclick = () => { const k = K[+b.dataset.k]; k.peso = Math.max(5, k.peso + +b.dataset.d); actualizarCloud(); }));
  $("criterios").querySelectorAll(".puntos:not(.auto) button").forEach((b) => (b.onclick = () => { K[+b.dataset.k][b.dataset.p] = +b.dataset.v; actualizarCloud(); }));
  conTip($("vista"));
}

/* ---------- 4 · CONTROLES NIST: catálogo, sugerencia automática, agregar y quitar ---------- */
const CAPAS = [["identidad", "Identidad", "quién entra y con qué permisos"], ["red", "Red", "qué tráfico pasa y desde dónde"], ["aplicacion", "Aplicación", "datos, registros y configuración"], ["proveedor", "Proveedor", "lo que depende de la nube"]];
const CATALOGO = [
  { codigo: "AC-2", nombre: "Gestión de cuentas", capa: "identidad", riesgo: "Cuentas compartidas o sin dueño que nadie controla", punto: "Usuarios admin09, dev09 y aud09 en web-09 y bd-09", ventajas: "Cada acción queda ligada a una persona; altas y bajas ordenadas", advertencias: "Hay que dar de baja las cuentas que ya no se usan", prueba: "Listar usuarios y grupos (getent group)", claves: /usuario|cuenta|rol/i },
  { codigo: "AC-3", nombre: "Aplicación de acceso", capa: "identidad", riesgo: "Que un área lea o modifique archivos de otra", punto: "Directorios por área con permisos 750", ventajas: "Separa desarrollo, administración y auditoría", advertencias: "Permisos mal puestos pueden bloquear el trabajo diario", prueba: "Intentar leer otra área con un usuario sin permiso", claves: /directorio|permiso|área/i },
  { codigo: "AC-6", nombre: "Mínimo privilegio", capa: "identidad", riesgo: "Un usuario o la app con más poder del necesario", punto: "sudoers.d con comandos específicos · usuario de BD solo sobre ti3062_09", ventajas: "Si roban una cuenta, el daño queda acotado", advertencias: "Si es demasiado estricto, alguien pedirá ALL «para que funcione»", prueba: "P7 · comando no autorizado en sudo", claves: /privilegio|sudo|usuario de la app|BD solo/i },
  { codigo: "AC-17", nombre: "Acceso remoto", capa: "red", riesgo: "Fuerza bruta o acceso por SSH desde cualquier lugar", punto: "sshd_config: sin root, sin contraseña, AllowGroups, MaxAuthTries 3", ventajas: "Cierra la puerta más atacada de un servidor", advertencias: "Probar en una segunda sesión para no quedar fuera", prueba: "P5 · SSH con contraseña o como root", claves: /ssh|remoto|acceso/i },
  { codigo: "IA-2(1)", nombre: "MFA para cuentas privilegiadas", capa: "identidad", riesgo: "Que una llave robada baste para entrar como administrador", punto: "TOTP obligatorio en SSH para el grupo administración", ventajas: "Hace falta algo que sabes y algo que tienes", advertencias: "Perder el teléfono bloquea el acceso: guarda los códigos de emergencia fuera del repo", prueba: "P6 · SSH admin sin código TOTP", claves: /mfa|totp|dos factores|llave/i },
  { codigo: "IA-5", nombre: "Gestión de autenticadores", capa: "identidad", riesgo: "Llaves débiles o compartidas entre personas", punto: "Llave ED25519 propia para cada usuario", ventajas: "Revocar a una persona no afecta a las demás", advertencias: "Las llaves privadas nunca se suben ni se muestran", prueba: "Revisar authorized_keys por usuario", claves: /llave|ed25519|autentic/i },
  { codigo: "SC-7", nombre: "Protección de límites", capa: "red", riesgo: "Que la base de datos quede expuesta a Internet", punto: "sg-bd-09 solo acepta desde sg-web-09 · subred privada sin ruta", ventajas: "La BD queda invisible desde afuera", advertencias: "La ruta transitoria para instalar paquetes debe eliminarse", prueba: "P2 · nmap a bd-09 y P4 · salida desde bd-09", claves: /internet|accesible|bd|base de datos|aisla|expuest|red/i },
  { codigo: "SC-8", nombre: "Confidencialidad en tránsito", capa: "aplicacion", riesgo: "Que los datos del formulario viajen legibles", punto: "HTTPS en web-09", ventajas: "Protege los datos de clientes entre el navegador y la tienda", advertencias: "Un certificado válido requiere dominio propio", prueba: "Revisar el certificado en el navegador", claves: /https|tránsito|cifrad|formulario/i },
  { codigo: "SC-28", nombre: "Protección en reposo", capa: "aplicacion", riesgo: "Que un respaldo robado se pueda leer", punto: "Volumen LUKS en /respaldos de bd-09", ventajas: "Sin la clave, el disco es ilegible", advertencias: "Tras reiniciar hay que abrir el volumen a mano", prueba: "P8 · leer el volumen LUKS cerrado", claves: /cifrad|reposo|luks|respaldo/i },
  { codigo: "AU-2", nombre: "Eventos auditables", capa: "aplicacion", riesgo: "Cambios críticos sin rastro", punto: "auditd: sudo, /etc/passwd, /etc/sudoers, sshd_config, accesos SSH", ventajas: "Se puede reconstruir quién cambió qué y cuándo", advertencias: "Los registros crecen: rotarlos", prueba: "P7 · el intento queda en ausearch", claves: /audit|registro|rastro/i },
  { codigo: "CM-6", nombre: "Configuración segura", capa: "aplicacion", riesgo: "Servidores con configuración por defecto", punto: "Línea base de sshd_config y UFW en ambas instancias", ventajas: "Las dos instancias quedan iguales y documentadas", advertencias: "Cada cambio debe quedar en la bitácora", prueba: "Comparar sshd -T en web-09 y bd-09", claves: /configuraci|firewall|ufw/i },
  { codigo: "SI-4", nombre: "Monitoreo del sistema", capa: "red", riesgo: "Ataques que nadie ve", punto: "Registros de UFW y auditd revisados", ventajas: "Detecta intentos antes de que funcionen", advertencias: "Sin revisión periódica, el registro no sirve", prueba: "Ver bloqueos en ufw status / journal", claves: /monitor|detect|vigil/i },
  { codigo: "SI-10", nombre: "Validación de entradas", capa: "aplicacion", riesgo: "Inyección SQL: alguien escribe código en el formulario y entra a ver o borrar clientes y pedidos", punto: "Formulario de la tienda en web-09: consultas preparadas (PDO) y validación de cada campo", ventajas: "Corta uno de los ataques web más comunes; lo escrito nunca se ejecuta como SQL", advertencias: "Hay que aplicarlo en todos los formularios y consultas, no solo en uno", prueba: "Escribir ' OR '1'='1 en el formulario: debe guardarse como texto, sin mostrar otros datos", claves: /inyecci|sql|entrada|formulario|validaci/i },
  { codigo: "CP-9", nombre: "Respaldo del sistema", capa: "proveedor", riesgo: "Perder pedidos y clientes por una falla", punto: "cron diario con mysqldump + snapshots de ambos volúmenes", ventajas: "Se puede volver a un punto conocido", advertencias: "Un respaldo que nunca se restauró no está probado", prueba: "Listar /respaldos y los snapshots", claves: /respaldo|backup|snapshot|disponib/i },
  { codigo: "CP-10", nombre: "Recuperación", capa: "proveedor", riesgo: "No saber volver a funcionar tras un incidente", punto: "Restauración probada del respaldo en bd-09", ventajas: "Demuestra que el respaldo sirve de verdad", advertencias: "Probar en una base de prueba para no pisar datos", prueba: "Restaurar y contar registros", claves: /recupera|restaur|continuidad/i },
  { codigo: "SA-9", nombre: "Servicios externos", capa: "proveedor", riesgo: "Depender de límites del proveedor (sin IAM, CloudTrail ni cifrado EBS)", punto: "Cuenta AWS de la empresa: los controles se llevan al sistema operativo", ventajas: "Deja claro qué hace AWS y qué hacemos nosotros", advertencias: "Revisar los límites de la cuenta antes de diseñar", prueba: "Documentar las limitaciones en la sección 2", claves: /proveedor|limitaci|aws/i }
];
const infoCtl = (cod) => CATALOGO.find((c) => c.codigo === cod) || { codigo: cod, nombre: cod, capa: "identidad" };
D.controles.forEach((k) => { const c = infoCtl(k.codigo); k.capa = c.capa; k.requerimiento = k.requerimiento || D.requerimientos.find((r) => r.control === k.codigo)?.id || ""; });
let filtroCat = "todas", buscaCat = "";
function sugerencias() {
  const ya = new Set(D.controles.map((k) => k.codigo)), out = [];
  D.requerimientos.forEach((r) => CATALOGO.forEach((c) => { if (!ya.has(c.codigo) && c.claves.test(r.texto) && !out.some((o) => o.c.codigo === c.codigo)) out.push({ c, r }); }));
  return out.slice(0, 6);
}
function nist() {
  const K = D.controles, capasCub = new Set(K.map((k) => k.capa)).size, reqCub = D.requerimientos.filter((r) => K.some((k) => k.requerimiento === r.id)).length;
  const SUG = sugerencias();
  const comp = [["Usuarios del sistema", "admin09 · dev09 · aud09", ["AC-2", "IA-5"]], ["Roles / grupos", "administración · desarrollo · auditoría", ["AC-3", "AC-6"]],
    ["Endpoint web", "80/443 en web-09", ["SC-7", "SC-8"]], ["Acceso administrativo", "22 · SSH", ["AC-17", "IA-2(1)"]], ["Base de datos", "3306 · usuario de la app", ["AC-6", "SC-7"]], ["Respaldos", "/respaldos en bd-09", ["SC-28", "CP-9"]]];
  const tiene = (c) => K.some((k) => k.codigo === c);
  const vis = CATALOGO.filter((c) => (filtroCat === "todas" || c.capa === filtroCat) && (!buscaCat || (c.codigo + c.nombre + c.riesgo).toLowerCase().includes(buscaCat.toLowerCase())));
  $("vista").innerHTML = `
  <div class="cab"><div><div class="ruta">DOCUMENTO TÉCNICO // SECCIÓN 4</div><h1>${ico("i-nist")}Controles NIST</h1><p>Qué protege a Pink Tape, dónde se aplica y por qué · SP 800-53 Rev. 5</p></div></div>
  <div class="grid">
    <div class="mosaicos">
      <div class="mosaico s"><div class="n">${K.length}</div><div class="e">controles elegidos</div><div class="d">DE ${CATALOGO.length} EN EL CATÁLOGO</div></div>
      <div class="mosaico t"><div class="n">${cnt(K, "estado", "implementado")}<small>/${K.length}</small></div><div class="e">implementados</div><div class="d">EN WEB-09 Y BD-09</div></div>
      <div class="mosaico q"><div class="n">${capasCub}<small>/4</small></div><div class="e">capas cubiertas</div><div class="d">IDENTIDAD · RED · APP · PROVEEDOR</div></div>
      <div class="mosaico p"><div class="n">${reqCub}<small>/${D.requerimientos.length}</small></div><div class="e">requerimientos protegidos</div><div class="d">${D.requerimientos.length - reqCub ? (D.requerimientos.length - reqCub) + " SIN CONTROL" : "TODOS CUBIERTOS"}</div></div>
    </div>
    <div class="vidrio tarjeta"><h2>Defensa por capas <span class="extra">CLIC EN UN CONTROL PARA VER SU DETALLE</span></h2><p class="sub">Cada capa protege algo distinto; un ataque tiene que atravesarlas todas</p>
      <div class="capas">${CAPAS.map(([id, n, d]) => { const ks = K.filter((k) => k.capa === id);
        return `<div class="capa ${id}"><h3>${n}<small>${ks.length}</small></h3><p>${d}</p>${ks.length ? ks.map((k) => `<div class="ctl" data-ver="${k.codigo}"><span>${k.codigo} · ${infoCtl(k.codigo).nombre}</span><small>${k.estado}</small></div>`).join("") : `<div class="vacia">Capa sin controles</div>`}</div>`; }).join("")}</div></div>
    ${SUG.length ? `<div class="vidrio tarjeta"><h2>Sugerencias automáticas <span class="extra">LEÍDAS DESDE TUS REQUERIMIENTOS</span></h2><p class="sub">Nimbus lee el texto de cada requerimiento y propone el control que lo protege</p>
      <div class="sugeridas">${SUG.map((s) => `<span class="sug"><b>${s.c.codigo}</b>${s.c.nombre} · para ${s.r.id}<button class="btn mini" data-add="${s.c.codigo}" data-req="${s.r.id}">Agregar</button></span>`).join("")}</div>
      <div style="margin-top:10px"><button class="btn" id="addTodas">Agregar todas las sugerencias</button></div></div>` : ""}
    <div class="vidrio tarjeta"><h2>Controles elegidos <span class="extra">${K.length} REGISTROS</span></h2><p class="sub">Riesgo, punto de aplicación, capa, requerimiento y estado. Se llenan solos desde el catálogo; puedes cambiar el requerimiento y el estado</p>
      <div class="tabla-c"><table><thead><tr><th>Código</th><th>Control</th><th>Riesgo que mitiga</th><th>Dónde se aplica</th><th>Capa</th><th>Requerimiento</th><th>Estado</th><th></th></tr></thead>
      <tbody>${K.map((k, i) => { const c = infoCtl(k.codigo); return `<tr><td>${k.codigo}</td><td><b>${c.nombre}</b></td><td>${c.riesgo || ""}</td><td>${c.punto || ""}</td><td>${CAPAS.find((x) => x[0] === k.capa)[1]}</td>
        <td><select class="inl" data-req="${i}"><option value="">—</option>${D.requerimientos.map((r) => `<option ${r.id === k.requerimiento ? "selected" : ""}>${r.id}</option>`).join("")}</select></td>
        <td><select class="inl" data-est="${i}">${["pendiente", "implementado"].map((e) => `<option ${e === k.estado ? "selected" : ""}>${e}</option>`).join("")}</select></td>
        <td><button class="btn mini" data-quitar="${i}">Quitar</button></td></tr>`; }).join("")}</tbody></table></div></div>
    <div class="vidrio tarjeta"><h2>Componentes con control de acceso</h2><p class="sub">Se calcula solo: qué protege a cada parte del sistema con los controles que elegiste</p>
      <div class="tabla-c"><table><thead><tr><th>Componente</th><th>Qué es</th><th>Lo protegen</th></tr></thead><tbody>
        ${comp.map(([n, q, cs]) => `<tr><td>${n.toUpperCase()}</td><td>${q}</td><td>${cs.map((c) => `<span class="estado ${tiene(c) ? "ok" : "mal"}">${c}${tiene(c) ? "" : " · falta"}</span>`).join(" ")}</td></tr>`).join("")}</tbody></table></div></div>
    <div class="vidrio tarjeta" id="catalogo"><h2>Catálogo de controles <span class="extra">AGREGA O QUITA CON UN CLIC</span></h2><p class="sub">Cada carta trae el riesgo, dónde aplicarlo, sus ventajas, sus advertencias y la prueba que lo verifica</p>
      <div class="filtros-cat">${[["todas", "todas"], ...CAPAS.map((c) => [c[0], c[1].toLowerCase()])].map(([v, n]) => `<button class="btn mini ${filtroCat === v ? "on" : ""}" data-fc="${v}">${n}</button>`).join("")}<input id="bCat" placeholder="buscar: ssh, respaldo, AC-6…" value="${buscaCat}"></div>
      <div class="catalogo">${vis.map((c) => `<div class="carta ${tiene(c.codigo) ? "puesta" : ""}" id="c-${c.codigo.replace(/[()]/g, "")}"><span class="cp">${CAPAS.find((x) => x[0] === c.capa)[1].toUpperCase()}</span>
        <span class="cod">${c.codigo}</span><span class="nm">${c.nombre}</span><span class="rg">${c.riesgo}</span>
        <details><summary>VENTAJAS Y ADVERTENCIAS</summary><p class="vent"><b>Ventaja:</b> ${c.ventajas}</p><p class="adv"><b>Advertencia:</b> ${c.advertencias}</p><p><b>Se verifica con:</b> ${c.prueba}</p></details>
        <div class="pie-c"><small>${c.punto.length > 38 ? c.punto.slice(0, 37) + "…" : c.punto}</small><button class="btn mini ${tiene(c.codigo) ? "on" : "pri"}" data-tog="${c.codigo}">${tiene(c.codigo) ? "Quitar" : "Agregar"}</button></div></div>`).join("")}</div></div>
  </div>`;
  const agrega = (cod, req) => { if (!tiene(cod)) D.controles.push({ codigo: cod, capa: infoCtl(cod).capa, estado: "pendiente", requerimiento: req || "" }); };
  const redibuja = () => { const y = scrollY; menu("nist"); nist(); scrollTo(0, y); };
  $("vista").querySelectorAll("[data-add]").forEach((b) => (b.onclick = () => { agrega(b.dataset.add, b.dataset.req); redibuja(); aviso(`${b.dataset.add} agregado y ligado a ${b.dataset.req}`); }));
  $("addTodas")?.addEventListener("click", () => { SUG.forEach((s) => agrega(s.c.codigo, s.r.id)); redibuja(); aviso(`${SUG.length} controles agregados desde los requerimientos`); });
  $("vista").querySelectorAll("[data-tog]").forEach((b) => (b.onclick = () => { const cod = b.dataset.tog; if (tiene(cod)) D.controles.splice(D.controles.findIndex((k) => k.codigo === cod), 1); else agrega(cod); redibuja(); }));
  $("vista").querySelectorAll("[data-quitar]").forEach((b) => (b.onclick = () => { const k = D.controles.splice(+b.dataset.quitar, 1)[0]; redibuja(); aviso(`${k.codigo} quitado`); }));
  $("vista").querySelectorAll("[data-req]").forEach((s) => s.tagName === "SELECT" && (s.onchange = () => { D.controles[+s.dataset.req].requerimiento = s.value; redibuja(); }));
  $("vista").querySelectorAll("[data-est]").forEach((s) => (s.onchange = () => { D.controles[+s.dataset.est].estado = s.value; redibuja(); }));
  $("vista").querySelectorAll("[data-fc]").forEach((b) => (b.onclick = () => { filtroCat = b.dataset.fc; redibuja(); $("catalogo").scrollIntoView({ block: "start" }); }));
  const bc = $("bCat"); bc.oninput = () => { buscaCat = bc.value; const y = scrollY; nist(); scrollTo(0, y); const n = $("bCat"); n.focus(); n.setSelectionRange(n.value.length, n.value.length); };
  $("vista").querySelectorAll("[data-ver]").forEach((el) => (el.onclick = () => { const t = document.getElementById("c-" + el.dataset.ver.replace(/[()]/g, ""));
    if (!t) { filtroCat = "todas"; buscaCat = ""; redibuja(); } const t2 = document.getElementById("c-" + el.dataset.ver.replace(/[()]/g, "")); t2.scrollIntoView({ behavior: "smooth", block: "center" }); t2.querySelector("details").open = true; }));
}

/* ---------- 5 · topología: nombres fijos, IP editable con validación, y flujo general ---------- */
function ficha() {
  const n = D.topologia.nodos.find((x) => x.id === selNodo), reglas = D.topologia.reglas.filter((r) => r.sg === n.sg);
  const z = n.id === "web" ? "10.9.1." : n.id === "bd" ? "10.9.2." : null;
  $("ficha").innerHTML = `<h3>${n.nombre}</h3>
    <div class="bloqueado">${n.nombre}<small>NOMBRE FIJO</small></div>
    <div class="nota">Los nombres siguen la convención NV-09 de la empresa y se usan en hostnames, SG y documentos, por eso no se editan aquí.</div>
    ${z ? `<label class="campo">IP privada asignada<input id="fIp" value="${n.ip}"></label><div class="nota" id="nIp">Escribe la IP real que AWS asignó (debe estar en ${z}0/24). Se actualiza en el dibujo y en el documento.</div>` : n.ip ? `<label class="campo">Origen<input id="fIp" value="${n.ip}"></label>` : ""}
    ${n.rol ? `<div class="etq" style="margin-top:4px">FUNCIÓN</div><div style="font-size:13px">${n.rol}</div>` : ""}
    ${n.sg ? `<div class="etq" style="margin-top:8px">${n.sg}</div><ul>${reglas.map((r) => `<li>${r.puerto} desde ${r.origen}</li>`).join("")}</ul>` : ""}
    ${n.duro ? `<div class="etq" style="margin-top:8px">ENDURECIMIENTO</div><ul>${n.duro.map((d) => `<li>${d}</li>`).join("")}</ul>` : ""}`;
  const fi = $("fIp"); if (!fi) return;
  fi.oninput = () => { const v = fi.value.trim(), ok = !z || (new RegExp("^" + z.replace(/\./g, "\\.") + "(\\d{1,3})$").test(v) && +v.split(".")[3] > 3 && +v.split(".")[3] < 255);
    fi.classList.toggle("mal", !ok); $("nIp") && ($("nIp").textContent = ok ? "IP válida: ya se ve en el dibujo y quedará en el documento." : `Fuera de la subred: debe ser ${z}4 a ${z}254 (AWS reserva .0 a .3 y .255).`);
    if (ok) { n.ip = v; dibujarTopo(); } };
}
let flujoOn = false, flujoRAF = 0;
function implExtra2() {
  const herr = document.querySelector(".herr"); if (!herr) return;
  herr.insertAdjacentHTML("afterbegin", `<button class="btn mini ${flujoOn ? "on" : ""}" id="bFlujo">${flujoOn ? "Flujo general: visible" : "Ver flujo general"}</button><span style="width:8px"></span>`);
  $("bFlujo").onclick = () => { flujoOn = !flujoOn; $("bFlujo").classList.toggle("on", flujoOn); $("bFlujo").textContent = flujoOn ? "Flujo general: visible" : "Ver flujo general"; flujoOn ? animarFlujo() : pararFlujo(); };
  herr.querySelectorAll("[data-p]").forEach((b) => b.addEventListener("click", () => { if (flujoOn) { flujoOn = false; pararFlujo(); $("bFlujo").classList.remove("on"); $("bFlujo").textContent = "Ver flujo general"; } }));
  if (flujoOn) animarFlujo();
}
function pararFlujo() { cancelAnimationFrame(flujoRAF); document.querySelectorAll("#topo .flujo").forEach((e) => e.remove()); }
function animarFlujo() {
  pararFlujo();
  const svg = $("topo"); if (!svg) return;
  const rutas = [["clientes → tienda", ["internet", "igw", "web"], "#7ff0ff"], ["tienda → base de datos", ["web", "bd"], "#ffd1ec"], ["admin → SSH (llave + TOTP)", ["admin", "web"], "#c9ffd9"], ["bastión → bd-09", ["web", "bd"], "#e7d8ff"]];
  const g = document.createElementNS("http://www.w3.org/2000/svg", "g"); g.setAttribute("class", "flujo"); svg.append(g);
  g.innerHTML = rutas.map(([n, , c], i) => `<g transform="translate(690 ${452 - (rutas.length - i) * 18})"><circle r="5" cx="5" cy="5" fill="${c}"/><text x="16" y="9" font-family="DotGothic16" font-size="11" fill="#e8fbff">${n}</text></g>`).join("") +
    rutas.map(([, , c], i) => Array.from({ length: 3 }, (_, j) => `<circle class="pk" data-r="${i}" data-o="${j / 3}" r="${i === 3 ? 4 : 5.5}" fill="${c}" stroke="#fff" stroke-width="1.2"/>`).join("")).join("");
  const t0 = performance.now();
  const paso = (t) => { if (!flujoOn || !document.contains(g)) return;
    g.querySelectorAll(".pk").forEach((p) => { const r = rutas[+p.dataset.r][1].map(centro), segs = r.length - 1, dur = 2600 + segs * 600;
      let k = ((((Math.max(0, t - t0) / dur) + +p.dataset.o + (+p.dataset.r === 3 ? 0.17 : 0)) % 1) + 1) % 1; const f = k * segs, s = Math.min(Math.floor(f), segs - 1), u = f - s;
      const [a, b] = [r[s], r[s + 1]], off = +p.dataset.r === 3 ? 7 : 0;
      p.setAttribute("cx", a[0] + (b[0] - a[0]) * u); p.setAttribute("cy", a[1] + (b[1] - a[1]) * u + off); });
    flujoRAF = requestAnimationFrame(paso); };
  flujoRAF = requestAnimationFrame(paso);
}
function dibujarTopo(a) { _dibujarTopoBase(a); if (flujoOn) animarFlujo(); }
