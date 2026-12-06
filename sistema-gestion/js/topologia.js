/* topologia.js · temas, pie con enlaces y topología editable con análisis en vivo */
/* ================= v9 · 5 temas · pie con enlaces · topología clara, editable y con recomendaciones ================= */
const TEMAS_V9 = [["aurora", "aurora", "#e8b6c9", "#a6c8e0"], ["nube", "nube", "#f6c8de", "#a2d0ea"], ["playa", "playa", "#e6cdae", "#8fb4de"], ["salvia", "salvia", "#d5a7b4", "#b0beaf"], ["musgo", "musgo", "#e6c6dc", "#8c9d8d"]];
setTimeout(function temasV9() {
  const guardado = (() => { try { return localStorage.getItem("nv-tema"); } catch (e) { return null; } })();
  const html = document.documentElement;
  html.dataset.tema = TEMAS_V9.some((t) => t[0] === guardado) ? guardado : "aurora";
  const pinta = () => {
    $("temas").innerHTML = TEMAS_V9.map(([k, n, a, b]) => `<button data-t="${k}" class="${html.dataset.tema === k ? "on" : ""}" style="--sw:linear-gradient(135deg,${a} 0 50%,${b} 50%)">${n}</button>`).join("");
  };
  pinta();
  ir(actual);
  $("temas").onclick = (e) => { const b = e.target.closest("button"); if (!b) return; html.dataset.tema = b.dataset.t; try { localStorage.setItem("nv-tema", b.dataset.t); } catch (er) {} pinta(); ir(actual); };
}, 0);

/* pie: botones 88×31 que llevan a los sitios oficiales */
function pie() {
  const p = document.createElement("footer"); p.className = "pie";
  const B = [["NIST SP<br>800-53 r5", "", "https://csrc.nist.gov/pubs/sp/800/53/r5/upd1/final"], ["AWS<br>VPC", "p", "https://aws.amazon.com/vpc/"], ["MARIADB<br>SERVER", "t", "https://mariadb.org/"],
    ["NIMBI<br>APPROVED", "nimbi", null], ["CLOUDFLARE<br>PAGES", "q", "https://pages.cloudflare.com/"], ["JSON<br>INSIDE", "", "https://www.json.org/json-es.html"], ["GITHUB<br>REPO", "p", D.proyecto.urlRepo || "https://github.com/"]];
  p.innerHTML = B.map(([t, c, u]) => u ? `<a class="b88 ${c}" href="${u}" target="_blank" rel="noopener">${t}</a>` : `<span class="b88 ${c}">${t}</span>`).join("");
  document.body.append(p);
}

/* ---------- topología ---------- */
const TOPO_BASE = JSON.stringify({ zonas: D.topologia.zonas, nodos: D.topologia.nodos.filter((n) => !n.nuevo), enlaces: [{ de: "internet", a: "igw", et: "" }, { de: "igw", a: "web", et: "80/443" }, { de: "admin", a: "web", et: "22 · llave+TOTP" }, { de: "web", a: "bd", et: "3306 · 22" }] });
let modoEd = false, conectando = false, origenCx = null;
const NUCLEO = ["internet", "igw", "web", "bd", "admin"];
const existeEnl = (a, b) => D.topologia.enlaces.some((e) => (e.de === a && e.a === b) || (e.de === b && e.a === a));
function zonaDe(n) { const z = D.topologia.zonas.filter((z) => z.tipo !== "vpc").find((z) => n.x > z.x && n.x < z.x + z.w && n.y > z.y && n.y < z.y + z.h); if (z) return z.tipo;
  const v = D.topologia.zonas.find((z) => z.tipo === "vpc"); return n.x > v.x && n.x < v.x + v.w && n.y > v.y && n.y < v.y + v.h ? "vpc" : "fuera"; }
function _dibujarTopoV9() {
  const tp = D.topologia, svg = $("topo"); if (!svg) return;
  const c = { s: css("--s"), s4: css("--s-4"), t4: css("--t-4"), q4: css("--q-4"), p4: css("--p-4"), tx: css("--texto"), su: css("--suave"), stx: css("--s-txt"), ttx: css("--t-txt"), qtx: css("--q-txt"), neon: css("--neon") };
  const bdOk = tp.reglas.some((r) => r.sg === "sg-bd-09" && r.puerto === "3306" && r.origen === "sg-web-09");
  const nodo = (id) => tp.nodos.find((x) => x.id === id);
  let s = `<defs><linearGradient id="gN" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".5" stop-color="#fff"/><stop offset=".52" stop-color="${css("--s-1")}"/><stop offset="1" stop-color="${css("--s-2")}"/></linearGradient>
    <linearGradient id="gT" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".5" stop-color="#fff"/><stop offset=".52" stop-color="${css("--t-1")}"/><stop offset="1" stop-color="${css("--t-2")}"/></linearGradient>
    <linearGradient id="gQ" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".52" stop-color="${css("--q-1")}"/><stop offset="1" stop-color="${css("--q-2")}"/></linearGradient>
    <filter id="sombra"><feDropShadow dx="0" dy="3" stdDeviation="3" flood-color="${c.s4}" flood-opacity=".25"/></filter></defs>`;
  tp.zonas.forEach((z) => { const col = z.tipo === "vpc" ? c.s4 : z.tipo === "pub" ? c.t4 : c.q4, tcol = z.tipo === "vpc" ? c.stx : z.tipo === "pub" ? c.ttx : c.qtx;
    s += `<g class="zona" data-z="${z.id}"><rect x="${z.x}" y="${z.y}" width="${z.w}" height="${z.h}" rx="18" fill="${col}" fill-opacity="${z.tipo === "vpc" ? .05 : .1}" stroke="${col}" stroke-width="1.5" stroke-dasharray="${z.tipo === "vpc" ? "0" : "7 5"}"/>
      <text x="${z.x + 14}" y="${z.tipo === "vpc" ? z.y + 22 : z.y + z.h - 30}" font-family="DotGothic16" font-size="13" fill="${tcol}">${z.nombre}</text><text x="${z.x + 14}" y="${z.tipo === "vpc" ? z.y + 38 : z.y + z.h - 13}" font-family="DotGothic16" font-size="11" fill="${c.su}">${z.cidr}${z.tipo === "priv" ? (tp.rutaTransitoria ? " · ruta temporal ACTIVA" : " · sin ruta a Internet") : z.tipo === "pub" ? " · ruta → " + nodo("igw").nombre : ""}</text></g>`; });
  tp.enlaces.forEach((e, i) => { const A = nodo(e.de), B = nodo(e.a); if (!A || !B) return; const malo = (e.de === "web" && e.a === "bd" && !bdOk) || analizarTopo().enlMalos.has(i), col = malo ? c.p4 : c.s4;
    s += `<g class="enl-g" data-e="${i}"><line x1="${A.x}" y1="${A.y}" x2="${B.x}" y2="${B.y}" stroke="transparent" stroke-width="14"/><line class="enl" x1="${A.x}" y1="${A.y}" x2="${B.x}" y2="${B.y}" stroke="${col}" stroke-width="2.6"/>
      ${e.et ? `<text x="${(A.x + B.x) / 2}" y="${(A.y + B.y) / 2 - 10}" text-anchor="middle" font-family="DotGothic16" font-size="11.5" fill="${malo ? c.p4 : c.tx}" style="paint-order:stroke" stroke="#fff" stroke-width="5">${e.et}</text>` : ""}</g>`; });
  if (tp.rutaTransitoria) { const b = nodo("bd"), g = nodo("igw");
    s += `<path class="enl" d="M${b.x} ${b.y - 40}V${g.y}H${g.x + 40}" fill="none" stroke="#e0a03a" stroke-width="2.6"/><text x="${b.x + 8}" y="${g.y + 30}" font-family="DotGothic16" font-size="11" fill="#b77a14" style="paint-order:stroke" stroke="#fff" stroke-width="4">ruta temporal 0.0.0.0/0 → IGW</text>`; }
  tp.nodos.forEach((n) => { const cl = ["nodo", n.id === selNodo ? "sel" : "", n.id === origenCx ? "origen" : ""].join(" ");
    let f = "";
    if (n.tipo === "ec2") f = `<rect class="marco" x="-60" y="-40" width="120" height="80" rx="16" fill="url(#gN)" stroke="${c.s4}" stroke-width="1.6" filter="url(#sombra)"/><rect x="-42" y="-27" width="84" height="32" rx="7" fill="#13283a"/><text x="0" y="-5" text-anchor="middle" font-family="VT323" font-size="20" fill="${c.neon}">${n.ip || "sin IP"}</text><text x="0" y="28" text-anchor="middle" font-weight="800" font-size="14" fill="${c.tx}">${n.nombre}</text>`;
    else if (n.tipo === "igw") f = `<rect class="marco" x="-44" y="-20" width="88" height="40" rx="20" fill="url(#gT)" stroke="${c.t4}" stroke-width="1.6" filter="url(#sombra)"/><text x="0" y="5" text-anchor="middle" font-family="DotGothic16" font-size="13" fill="${c.ttx}">${n.nombre}</text>`;
    else if (n.tipo === "nube") f = `<path class="marco" d="M-48 18a22 22 0 0 1 6-42a28 28 0 0 1 52-6a20 20 0 0 1 36 18a18 18 0 0 1-6 30z" fill="url(#gN)" stroke="${c.s4}" stroke-width="1.6" filter="url(#sombra)"/><text x="0" y="8" text-anchor="middle" font-weight="800" font-size="14" fill="${c.tx}">${n.nombre}</text>`;
    else if (n.tipo === "servicio") f = `<rect class="marco" x="-56" y="-26" width="112" height="52" rx="12" fill="url(#gQ)" stroke="${c.q4}" stroke-width="1.6" stroke-dasharray="5 3" filter="url(#sombra)"/><text x="0" y="-2" text-anchor="middle" font-weight="800" font-size="13" fill="${c.tx}">${n.nombre}</text><text x="0" y="14" text-anchor="middle" font-family="DotGothic16" font-size="10" fill="${c.su}">servicio externo</text>`;
    else f = `<rect class="marco" x="-48" y="-28" width="96" height="56" rx="12" fill="url(#gQ)" stroke="${c.q4}" stroke-width="1.6" filter="url(#sombra)"/><text x="0" y="-2" text-anchor="middle" font-weight="800" font-size="13" fill="${c.tx}">${n.nombre}</text><text x="0" y="15" text-anchor="middle" font-family="DotGothic16" font-size="10" fill="${c.su}">${n.ip || ""}</text>`;
    s += `<g class="${cl}" data-n="${n.id}" transform="translate(${n.x} ${n.y})">${f}</g>`; });
  s += `<circle id="paquete" r="8" fill="${c.s}" stroke="#fff" stroke-width="2" opacity="0"/>`;
  svg.innerHTML = s;
  svg.closest(".lienzo")?.classList.toggle("conectando", conectando);
  activarArrastre(svg);
  pintarAnalisis();
}
function dibujarTopo(a) { sincronizarTopo(); _dibujarTopoV9(); if (flujoOn) animarFlujo(); }

/* revisión automática del flujo */
function analizarTopo() {
  const tp = D.topologia, n = (id) => tp.nodos.find((x) => x.id === id), res = [], enlMalos = new Set();
  tp.enlaces.forEach((e, i) => { const A = n(e.de), B = n(e.a); if (!A || !B) return;
    const par = [A, B], bd = par.find((x) => x.id === "bd"), otro = par.find((x) => x !== bd);
    if (bd && otro && otro.id !== "web" && zonaDe(otro) !== "priv") { enlMalos.add(i); res.push([false, otro.id === "admin" ? `${n("admin").nombre} llega directo a ${bd.nombre}: administra la BD a través de ${n("web").nombre} (bastión).` : `${otro.nombre} se conecta directo con ${bd.nombre}: la base de datos solo debe hablar con ${n("web").nombre}.`]); }
    const priv = par.find((x) => zonaDe(x) === "priv"), ext = par.find((x) => ["internet", "igw"].includes(x.id));
    if (priv && ext) { enlMalos.add(i); res.push([false, `${priv.nombre} está en la subred privada y tiene salida a Internet.`]); } });
  if (!existeEnl("igw", "web")) res.push([false, `Falta la entrada pública: ${n("igw").nombre} → ${n("web").nombre} (80/443).`]);
  if (!existeEnl("web", "bd")) res.push([false, `Falta el enlace tienda → base de datos (3306) entre ${n("web").nombre} y ${n("bd").nombre}.`]);
  if (tp.rutaTransitoria) res.push([false, "La ruta transitoria de la subred privada sigue activa."]);
  lintReglas().filter((l) => !l.ok).forEach((l) => res.push([false, l.msg]));
  tp.nodos.filter((x) => x.tipo === "ec2" && !/09/.test(x.nombre)).forEach((x) => res.push([false, `${x.nombre} no sigue la convención de nombres NV-09.`]));
  if (!res.length) res.push([true, "La topología sigue el flujo recomendado: una sola entrada pública, base de datos aislada y administración por bastión."]);
  return { res, enlMalos };
}
function pintarAnalisis() { const el = $("anaTopo"); if (!el) return; el.innerHTML = analizarTopo().res.map(([ok, t]) => `<li class="${ok ? "ok" : "mal"}">${t}</li>`).join(""); }

/* inspector: conectar, editar enlaces, renombrar y quitar nodos nuevos */
function ficha() {
  sincronizarTopo();
  const tp = D.topologia;
  if (conectando) {
    if (!origenCx) { origenCx = selNodo; aviso("Ahora haz clic en el segundo nodo"); _dibujarTopoV9(); return; }
    if (selNodo !== origenCx && !existeEnl(origenCx, selNodo)) { tp.enlaces.push({ de: origenCx, a: selNodo, et: "" }); aviso("Enlace creado: escribe su puerto en el panel"); }
    origenCx = null; conectando = false; $("bCon")?.classList.remove("on"); _dibujarTopoV9();
  }
  const n = tp.nodos.find((x) => x.id === selNodo), reglas = tp.reglas.filter((r) => r.sg === n.sg), nuevo = !NUCLEO.includes(n.id);
  const enl = tp.enlaces.map((e, i) => [e, i]).filter(([e]) => e.de === n.id || e.a === n.id);
  const nom = (id) => tp.nodos.find((x) => x.id === id)?.nombre || id;
  $("ficha").innerHTML = `<h3>${n.nombre}</h3>
    ${nuevo ? `<label class="campo">Nombre<input id="fNomN" value="${n.nombre}"></label>${n.tipo !== "servicio" ? `<label class="campo">IP / origen<input id="fIpN" value="${n.ip || ""}"></label>` : ""}`
      : `${n.ip ? `<div class="bloqueado">${n.ip}<small>IP</small></div>` : ""}<div class="nota">${["web", "bd", "igw"].includes(n.id) ? `El nombre y la IP se editan en <a href="#" id="irProy">Proyecto → Infraestructura</a>.` : "Nodo base de la arquitectura."}</div>`}
    ${n.rol ? `<div class="etq" style="margin-top:4px">FUNCIÓN</div><div style="font-size:13px">${n.rol}</div>` : ""}
    ${n.sg ? `<div class="etq" style="margin-top:8px">${n.sg}</div><ul>${reglas.map((r) => `<li>${r.puerto} desde ${r.origen}</li>`).join("")}</ul>` : ""}
    ${n.duro ? `<div class="etq" style="margin-top:8px">ENDURECIMIENTO</div><ul>${n.duro.map((d) => `<li>${d}</li>`).join("")}</ul>` : ""}
    <div class="etq" style="margin-top:10px">ENLACES DE ESTE NODO</div>
    <ul class="enl-lista">${enl.map(([e, i]) => `<li><span>${nom(e.de)} ↔ ${nom(e.a)}</span><input data-et="${i}" value="${e.et}" placeholder="puerto"><button class="btn mini" data-qe="${i}">Quitar</button></li>`).join("") || `<li><span class="nota">Sin enlaces</span></li>`}</ul>
    ${nuevo ? `<button class="btn mini" id="bQN" style="margin-top:10px">Quitar este nodo</button>` : ""}`;
  $("irProy") && ($("irProy").onclick = (e) => { e.preventDefault(); ir("proyecto"); });
  $("fNomN") && ($("fNomN").oninput = (e) => { n.nombre = e.target.value; _dibujarTopoV9(); });
  $("fIpN") && ($("fIpN").oninput = (e) => { n.ip = e.target.value; _dibujarTopoV9(); });
  $("ficha").querySelectorAll("[data-et]").forEach((i) => (i.oninput = () => { tp.enlaces[+i.dataset.et].et = i.value; _dibujarTopoV9(); }));
  $("ficha").querySelectorAll("[data-qe]").forEach((b) => (b.onclick = () => { tp.enlaces.splice(+b.dataset.qe, 1); _dibujarTopoV9(); ficha(); }));
  $("bQN") && ($("bQN").onclick = () => { tp.enlaces = tp.enlaces.filter((e) => e.de !== n.id && e.a !== n.id); tp.nodos.splice(tp.nodos.indexOf(n), 1); selNodo = "web"; _dibujarTopoV9(); ficha(); });
}

/* flujo general con los colores del tema */
function animarFlujo() {
  pararFlujo();
  const svg = $("topo"); if (!svg) return;
  const rutas = [["clientes → tienda", ["internet", "igw", "web"], css("--s-4")], ["tienda → base de datos", ["web", "bd"], css("--p-4")], ["admin → SSH (llave + TOTP)", ["admin", "web"], css("--t-4")], ["bastión → bd-09", ["web", "bd"], css("--q-4")]]
    .filter(([, r]) => r.every((id, i) => i === 0 || existeEnl(r[i - 1], id)));
  const g = document.createElementNS("http://www.w3.org/2000/svg", "g"); g.setAttribute("class", "flujo"); svg.append(g);
  const lz = svg.closest(".lienzo"); lz.querySelector(".ley-flujo")?.remove();
  lz.insertAdjacentHTML("beforeend", `<div class="ley-flujo">${rutas.map(([n, , c]) => `<span><i style="background:${c}"></i>${n}</span>`).join("")}</div>`);
  g.innerHTML =     rutas.map(([, , c], i) => Array.from({ length: 3 }, (_, j) => `<circle class="pk" data-r="${i}" data-o="${j / 3}" r="${i === 3 ? 4.5 : 6}" fill="${c}" stroke="#fff" stroke-width="1.5"/>`).join("")).join("");
  const t0 = performance.now();
  const paso = (t) => { if (!flujoOn || !document.contains(g)) return;
    g.querySelectorAll(".pk").forEach((p) => { const r = rutas[+p.dataset.r][1].map(centro), segs = r.length - 1, dur = 2600 + segs * 600, bast = rutas[+p.dataset.r][0].startsWith("bastión");
      const k = ((((Math.max(0, t - t0) / dur) + +p.dataset.o + (bast ? 0.17 : 0)) % 1) + 1) % 1, f = k * segs, s = Math.min(Math.floor(f), segs - 1), u = f - s, [a, b] = [r[s], r[s + 1]];
      p.setAttribute("cx", a[0] + (b[0] - a[0]) * u); p.setAttribute("cy", a[1] + (b[1] - a[1]) * u + (bast ? 7 : 0)); });
    flujoRAF = requestAnimationFrame(paso); };
  flujoRAF = requestAnimationFrame(paso);
}

/* barra de edición + recomendaciones de flujo */
function implExtra4() {
  const herr = document.querySelector(".herr"); if (!herr) return;
  herr.insertAdjacentHTML("afterend", `<div class="herr-ed"><span class="etq">EDITAR</span>
    <button class="btn mini" data-nn="ec2">+ instancia</button><button class="btn mini" data-nn="servicio">+ servicio externo</button><button class="btn mini" data-nn="pc">+ usuario o equipo</button>
    <button class="btn mini ${conectando ? "on" : ""}" id="bCon">Conectar dos nodos</button><button class="btn mini" id="bRes">Restablecer topología</button>
    <div class="ayuda">Arrastra para mover. Para conectar: pulsa “Conectar dos nodos” y haz clic en uno y luego en otro. Los enlaces se editan y quitan desde el panel de la derecha.</div></div>`);
  document.querySelectorAll("[data-nn]").forEach((b) => (b.onclick = () => { const t = b.dataset.nn, k = D.topologia.nodos.filter((x) => !NUCLEO.includes(x.id)).length + 1;
    const nn = { id: "n" + Date.now(), nuevo: true, tipo: t, nombre: t === "ec2" ? `app${k}-09` : t === "servicio" ? "Servicio externo" : "Equipo", x: 120 + (k * 40) % 200, y: 400, ip: t === "ec2" ? "" : undefined };
    D.topologia.nodos.push(nn); selNodo = nn.id; _dibujarTopoV9(); ficha(); aviso("Nodo agregado: arrástralo a su lugar y conéctalo"); }));
  $("bCon").onclick = () => { conectando = !conectando; origenCx = null; $("bCon").classList.toggle("on", conectando); _dibujarTopoV9(); if (conectando) aviso("Haz clic en el primer nodo"); };
  $("bRes").onclick = () => { const b = JSON.parse(TOPO_BASE); Object.assign(D.topologia, b); selNodo = "web"; conectando = false; _dibujarTopoV9(); ficha(); aviso("Topología restablecida"); };
  const tarjeta = herr.closest(".vidrio");
  tarjeta.insertAdjacentHTML("afterend", `<div class="vidrio tarjeta" id="recomFlujo"><h2>Recomendaciones de flujo <span class="extra">POR QUÉ ESTA ARQUITECTURA</span></h2>
    <p class="sub">Cómo debe moverse el tráfico de la tienda y qué alternativas evitamos</p>
    <div class="recom"><div><div class="etq" style="margin-bottom:6px">EL FLUJO RECOMENDADO</div>
      <div class="paso"><span class="num">1</span><span><b>Una sola puerta de entrada</b>Los clientes llegan por Internet → IGW-09 → web-09, solo por 80/443. Menos puertas, menos superficie de ataque.</span></div>
      <div class="paso"><span class="num">2</span><span><b>La base de datos no se ve desde afuera</b>bd-09 vive en la subred privada, sin IP pública ni ruta a Internet. Solo acepta 3306 desde el Security Group de web-09.</span></div>
      <div class="paso"><span class="num">3</span><span><b>Reglas por referencia, no por rango</b>sg-bd-09 confía en “sg-web-09”, no en una red. Si cambia la IP de web-09, la regla sigue funcionando.</span></div>
      <div class="paso"><span class="num">4</span><span><b>Administración por bastión</b>El equipo de administración entra a web-09 con llave + TOTP desde una IP /32, y desde ahí a bd-09. Nunca directo.</span></div>
      <div class="paso"><span class="num">5</span><span><b>Salida temporal y controlada</b>La ruta transitoria se agrega solo para instalar paquetes y se elimina. Evita pagar un NAT Gateway encendido todo el mes.</span></div></div>
    <div class="no-rec"><div class="etq" style="margin-bottom:6px">FLUJOS QUE NO RECOMENDAMOS</div>
      <div class="paso"><span class="num">✕</span><span><b>BD en la subred pública</b>Basta un error en un Security Group para exponer los datos de clientes.</span></div>
      <div class="paso"><span class="num">✕</span><span><b>SSH abierto a 0.0.0.0/0</b>Recibe intentos de acceso automáticos de todo Internet desde el primer minuto.</span></div>
      <div class="paso"><span class="num">✕</span><span><b>Administrar bd-09 directo desde casa</b>Obliga a darle IP pública a la base de datos.</span></div>
      <div class="paso"><span class="num">✕</span><span><b>NAT Gateway permanente</b>Da salida constante a la subred privada y cobra por hora aunque no se use.</span></div>
      <div class="etq" style="margin:12px 0 6px">REVISIÓN DE TU TOPOLOGÍA (EN VIVO)</div><ul class="analisis" id="anaTopo" style="padding-left:18px"></ul></div></div></div>`);
  pintarTarjetas("impl-x"); pintarAnalisis();
}
HOOKS.impl.push(implExtra4);
function pararFlujo() { cancelAnimationFrame(flujoRAF); document.querySelectorAll("#topo .flujo, .ley-flujo").forEach((e) => e.remove()); }
