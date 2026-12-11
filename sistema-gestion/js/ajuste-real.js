/* ajuste-real.js · alinea los datos guardados con la implementación real en AWS
   (nombres de Security Groups, puertos abiertos, respaldo) y carga la bitácora base si está vacía. */
function ajusteReal() {
  const T = D.topologia || {}, ren = (v) => (typeof v === "string" ? v.replace(/\bsg-(web|bd)-09\b/g, "SG-$1-09") : v);
  (T.reglas || []).forEach((r) => { r.sg = ren(r.sg); r.origen = ren(r.origen); if (r.origen === "200.0.0.1/32") r.origen = "Mi IP (/32)"; });
  (T.nodos || []).forEach((n) => (n.sg = ren(n.sg)));
  
  const ds = (D.disponibilidad = D.disponibilidad || {});
  if (!ds.respaldo || /mysqldump/.test(ds.respaldo)) ds.respaldo = "Cron diario a las 03:30 (/etc/cron.d/respaldo-bd) ejecuta /usr/local/bin/respaldo-bd.sh: mariadb-dump comprimido con gzip en /respaldos/bd, volumen LUKS2 de bd-09. Conserva 7 días y registra en /var/log/respaldo-bd.log.";
  if (!ds.justificacion) ds.justificacion = "Ambas instancias en us-east-1a: la base de datos queda a un salto de red de la tienda y no hay costo de tráfico entre zonas. La pérdida de la zona se cubre con respaldo diario cifrado y snapshots EBS, que permiten reconstruir en otra zona.";
  if (!ds.restauracion) ds.restauracion = "Se restauró el último respaldo de /respaldos/bd en una base de prueba en bd-09 y se comprobó que las tablas y registros coinciden con la base en uso.";
  if (!ds.snapshots) ds.snapshots = "Snapshots EBS manuales de los volúmenes de web-09 y bd-09 (raíz y respaldos), todos en estado Completado; permiten recrear las instancias en minutos.";
  if (!D.bitacoraBase) {
    D.bitacoraBase = true;
    const W = D.infra.web || "web-09", B = D.infra.bd || "bd-09", r = "Taís Cruz";
    const base = [
      ["AWS", "VPC-09 10.9.0.0/16 con subred pública 10.9.1.0/24, privada 10.9.2.0/24 e Internet Gateway", "Consola VPC · tablas de rutas", "SC-7"],
      ["AWS", "Security Groups: 80 y 443 abiertos, 22 solo desde la IP del administrador; 3306 y 22 hacia bd-09 solo desde SG-web-09", "SG-web-09 · SG-bd-09", "SC-7"],
      ["AWS", "Instancias t3.micro Ubuntu 24.04 con llave ED25519; bd-09 sin IP pública", "Consola EC2", "AC-17"],
      [B, "MariaDB escucha solo en la IP privada; usuario de la app con SELECT, INSERT y UPDATE desde web-09", "bind-address = 10.9.2.66 · GRANT a app_09@10.9.1.121", "AC-6"],
      [W, "Tienda PHP con Apache: listado de carpetas apagado, sin versión en cabeceras, credenciales fuera del código", "/etc/apache2/conf-available/pinktape.conf · /etc/pinktape/config.php (640)", "CM-6"],
      ["AWS", "NAT Gateway temporal para instalar paquetes en bd-09; luego eliminado y ruta privada solo local", "Tabla de rutas privada", "SC-7"],
      [W, "Firewall de host: 80 y 443 permitidos, 22 con límite de intentos", "ufw allow 80/tcp · ufw allow 443/tcp · ufw limit 22/tcp", "CM-6"],
      [B, "Firewall de host: 3306 y 22 solo desde web-09", "ufw allow from 10.9.1.121 to any port 3306,22", "SC-7"],
      [W + " / " + B, "Grupos por área, usuarios admin09, dev09 y audit09, carpetas /srv/areas y sudo por rol", "/etc/sudoers.d/10-ti3062-09", "AC-6"],
      [W + " / " + B, "SSH endurecido: sin root ni contraseña, solo llave, MaxAuthTries 3, AllowGroups", "/etc/ssh/sshd_config.d/10-endurecimiento.conf", "AC-17"],
      [W + " / " + B, "TOTP obligatorio para el grupo administracion09", "pam_google_authenticator · Match Group administracion09", "IA-2(1)"],
      [B, "Volumen de respaldos cifrado LUKS2 montado en /respaldos", "cryptsetup luksFormat · /etc/crypttab · /etc/fstab", "SC-28"],
      [B, "Respaldo diario automático de la base y restauración probada", "/usr/local/bin/respaldo-bd.sh · /etc/cron.d/respaldo-bd", "CP-9"],
      [W + " / " + B, "Auditoría de cuentas, sudoers, sshd y comandos como root", "/etc/audit/rules.d/ti3062-09.rules", "AU-2"],
      ["AWS", "Snapshots EBS de los volúmenes de ambas instancias", "Consola EC2 · Snapshots", "CP-10"]
    ].map(([inst, accion, comando, control]) => ({ fecha: "", instancia: inst, accion, comando, responsable: r, control, evidencia: "" }));
    D.bitacora = [...base, ...(D.bitacora || [])].map((x, i) => Object.assign(x, { id: "B-" + String(i + 1).padStart(2, "0") }));
  }

  /* validación: resultados reales de P1–P8 y V1–V3 */
  const V = {
    P1: ["curl -I http://<IP pública de web-09> y reserva desde el navegador", "La tienda responde, inserta y lista", "HTTP 200 OK; la reserva PT-0001 se guarda y aparece en el panel del operador"],
    P2: ["nmap -Pn -p 22,3306 hacia bd-09 desde fuera de la VPC", "Sin acceso: no tiene IP pública", "Ningún puerto responde: bd-09 no es alcanzable desde Internet"],
    P3: ["mariadb -h 10.9.2.66 -u app_09 -p ti3062_09 (desde web-09)", "Conecta solo desde web-09", "Conexión aceptada desde 10.9.1.121, único origen permitido por el usuario y por SG-bd-09"],
    P4: ["curl -m 5 https://example.com (en bd-09)", "Falla", "Tiempo agotado: bd-09 no tiene ruta a Internet. Falla como se esperaba"],
    P5: ["ssh -o PubkeyAuthentication=no admin09@web-09 ; ssh root@web-09", "Rechazado", "Permission denied (publickey): no acepta contraseña ni ingreso como root"],
    P6: ["ssh admin09@web-09 con llave, sin código TOTP", "Rechazado", "Sin el código TOTP el acceso se rechaza aunque la llave sea válida"],
    P7: ["sudo <comando fuera de su rol> (dev09) ; sudo ausearch -k uso_sudo", "Denegado y registrado", "sudo responde que dev09 no tiene permiso y auditd registra el intento"],
    P8: ["sudo cryptsetup close respaldos ; sudo grep -a -c <texto> /dev/nvme1n1", "Datos ilegibles", "Cerrado: 0 coincidencias de texto (abierto: 2). Al reabrir con la llave vuelve a montarse"],
    V1: ["sudo ufw status verbose (web-09 y bd-09)", "Solo los puertos permitidos", "web-09: 80 y 22 con límite; bd-09: 3306 y 22 solo desde 10.9.1.121. Coincide con los Security Groups"],
    V2: ["sudo auditctl -l", "Reglas cargadas", "Reglas cuentas, sudoers, sshd, uso_sudo y comandos_root activas en ambas instancias"],
    V3: ["sudo ls -lh /respaldos/bd y restauración en base de prueba", "Archivo del día", "Respaldo .sql.gz del día presente; restaurado en una base de prueba con datos coincidentes"]
  };
  const evPor = { V1: "Firewall de host en bd-09", V2: "Reglas de auditoría en web-09" };
  (D.pruebas || []).concat(D.verificaciones || []).forEach((x) => {
    const v = V[x.id]; if (!v) return;
    if (!D.validacionBase) { x.comando = v[0]; x.esperado = v[1]; x.obtenido = v[2]; x.resultado = "aprobada"; }
    if (!x.evidencia) { const e = (D.evidencias || []).find((e) => e.ref === x.id || e.titulo === evPor[x.id]); if (e) x.evidencia = e.id; }
  });
  if (!D.validacionBase && (!D.hallazgos || !D.hallazgos.length)) D.hallazgos = [
    { tipo: "desviación", descripcion: "Al revisar los respaldos, sudo ls /respaldos/bd/*.sql.gz falló: el comodín lo expande el usuario sin privilegios, que no puede entrar a /respaldos (2770).", requerimiento: "RNF-05", control: "CP-9", correccion: "Revisar los respaldos como root (sudo bash -c '…'). El permiso restrictivo se mantiene porque protege los respaldos." },
    { tipo: "riesgo", descripcion: "La tienda funciona solo con HTTP: los datos del formulario de inicio de sesión viajan sin cifrar.", requerimiento: "RF-05", control: "SC-8", correccion: "Registrar un dominio, instalar un certificado TLS (Let's Encrypt), abrir el 443 y redirigir el 80." },
    { tipo: "riesgo", descripcion: "La IP pública de web-09 cambia cada vez que la instancia se detiene y se enciende; hay que actualizar la regla SSH del SG, la configuración SSH y la URL.", requerimiento: "RNF-02", control: "AC-17", correccion: "Asignar una Elastic IP a web-09." },
    { tipo: "desviación", descripcion: "El usuario ubuntu de la imagen sigue existiendo. AllowGroups le niega el SSH, pero es una cuenta más fuera de los tres roles.", requerimiento: "RNF-02", control: "AC-2", correccion: "Bloquear la cuenta (sudo usermod -L -e 1 ubuntu) una vez validado el acceso de admin09." },
    { tipo: "comportamiento esperado", descripcion: "P4: bd-09 no logra salir a Internet. La falla del comando confirma que la subred privada está aislada.", requerimiento: "RNF-01", control: "SC-7", correccion: "No requiere corrección." }
  ].map((h, i) => Object.assign({ id: "H-" + String(i + 1).padStart(2, "0") }, h));
  D.validacionBase = true;

  /* evaluación final: CIA, riesgos residuales, Gobierno TI y mejoras (solo si están vacíos) */
  if (!D.evaluacionBase) {
    const E = (D.evaluacion = D.evaluacion || {}), vacio = (o) => !o || !Object.values(o).some(Boolean);
    if (vacio(E.verif)) E.verif = {
      confidencialidad: "P2 (bd-09 inalcanzable desde Internet), P5 y P6 (SSH solo con llave y TOTP), P8 (respaldo ilegible con el volumen cerrado) y V1 (firewall coincide con los SG).",
      integridad: "P7 y V2: el uso de sudo fuera de rol se rechaza y auditd registra los cambios en cuentas, sudoers y sshd. La app usa consultas preparadas y un usuario de BD sin permisos de borrado.",
      disponibilidad: "P1 (la tienda responde e inserta), V3 (respaldo del día restaurado en una base de prueba), snapshots EBS completados y tiempo de respuesta de 484 ms."
    };
    if (vacio(E.impacto)) E.impacto = {
      confidencialidad: "Los datos de clientes y pedidos solo se leen desde la tienda; una llave robada no basta para administrar y un respaldo copiado no se puede leer.",
      integridad: "Cada cambio administrativo queda con responsable y rastro; un error o abuso se detecta y se puede revertir.",
      disponibilidad: "Ante una falla se recupera la base desde el respaldo diario o la instancia completa desde un snapshot; la pérdida máxima es de un día de pedidos."
    };
    E.gobiernoTI = E.gobiernoTI || {};
    const G = { identidad: "Tres cuentas nominales por rol (admin09, dev09, audit09), cada una con su llave ED25519; root sin acceso por SSH.",
      acceso: "Mínimo privilegio: sudo acotado por rol, usuario de BD solo con SELECT, INSERT y UPDATE, y red segmentada con SG y UFW.",
      monitoreo: "auditd registra cuentas, sudoers, sshd y comandos como root; SSH con LogLevel VERBOSE; el rol de auditoría puede revisar sin modificar.",
      continuidad: "Snapshots EBS de ambas instancias y procedimiento de restauración probado; zona única compensada con respaldos.",
      respaldo: "Respaldo diario automático a las 03:30 en un volumen cifrado LUKS2, con 7 días de retención y registro en /var/log/respaldo-bd.log." };
    Object.keys(G).forEach((k) => { if (!E.gobiernoTI[k]) E.gobiernoTI[k] = G[k]; });
    if (!D.mejoras || !D.mejoras.length) D.mejoras = [
      { accion: "Registrar un dominio, instalar un certificado TLS y redirigir todo el tráfico a HTTPS (443).", control: "SC-8", evidencia: "Navegador con candado y redirección 80 → 443" },
      { accion: "Asignar una Elastic IP a web-09 para que la dirección pública no cambie.", control: "AC-17", evidencia: "IP fija en EC2 y regla SSH sin cambios tras reiniciar" },
      { accion: "Bloquear la cuenta ubuntu de la imagen y dejar solo las tres cuentas por rol.", control: "AC-2", evidencia: "passwd -S ubuntu en estado L" },
      { accion: "Copiar los respaldos fuera de la instancia (S3 con cifrado) y automatizar snapshots con Data Lifecycle Manager.", control: "CP-9", evidencia: "Objetos en S3 y política DLM activa" },
      { accion: "Enviar los registros de auditd y UFW a un sistema central con alertas (CloudWatch Logs).", control: "SI-4", evidencia: "Alarma ante intentos de sudo denegados" }
    ].map((m, i) => Object.assign({ id: "M-" + String(i + 1).padStart(2, "0") }, m));
    if (!D.riesgos || !D.riesgos.length) D.riesgos = [
      { riesgo: "Datos de inicio de sesión viajan sin cifrar (solo HTTP).", impacto: "Un tercero en la misma red podría capturar credenciales de clientes.", probabilidad: "media", nivel: "alto", control: "SC-8", mejora: "M-01" },
      { riesgo: "La IP pública de web-09 cambia al detener la instancia.", impacto: "La tienda queda inaccesible hasta actualizar la URL, el SG y la configuración SSH.", probabilidad: "alta", nivel: "medio", control: "AC-17", mejora: "M-02" },
      { riesgo: "Cuenta ubuntu de la imagen aún existe.", impacto: "Si se cambiara AllowGroups por error, quedaría una cuenta sin dueño con acceso.", probabilidad: "baja", nivel: "medio", control: "AC-2", mejora: "M-03" },
      { riesgo: "Respaldos y servidores en una sola zona (us-east-1a).", impacto: "Una caída de la zona deja la tienda fuera de línea hasta reconstruir desde snapshots.", probabilidad: "baja", nivel: "alto", control: "CP-9", mejora: "M-04" },
      { riesgo: "Los registros de auditoría solo se revisan a mano dentro de cada servidor.", impacto: "Un ataque podría pasar inadvertido varias horas.", probabilidad: "media", nivel: "medio", control: "SI-4", mejora: "M-05" }
    ].map((r, i) => Object.assign({ id: "RR-" + String(i + 1).padStart(2, "0") }, r));
    D.evaluacionBase = true;
  }

  /* v2: 443 abierto en SG-web-09, IGW-09, cuenta ubuntu eliminada y tareas al día */
  if (!D.ajusteV2) {
    if (T.reglas && !T.reglas.some((r) => r.puerto === "443")) { const i = T.reglas.findIndex((r) => r.puerto === "80"); T.reglas.splice(i + 1, 0, { sg: "SG-web-09", puerto: "443", origen: "0.0.0.0/0" }); }
    (T.enlaces || []).forEach((e) => { if (e.et === "80") e.et = "80/443"; });
    const rep = (o) => { if (Array.isArray(o)) o.forEach((x, i) => (typeof x === "string" ? (o[i] = r1(x)) : rep(x))); else if (o && typeof o === "object") Object.keys(o).forEach((k) => (typeof o[k] === "string" ? (o[k] = r1(o[k])) : rep(o[k]))); };
    const r1 = (x) => (x.startsWith("data:") ? x : x.replace(/VPC-09-igw/g, "IGW-09").replace("Security Groups: 80 abierto,", "Security Groups: 80 y 443 abiertos,").replace("Firewall de host: 80 permitido,", "Firewall de host: 80 y 443 permitidos,").replace("ufw allow 80/tcp · ufw limit 22/tcp", "ufw allow 80/tcp · ufw allow 443/tcp · ufw limit 22/tcp").replace("Solo el puerto 80 expuesto", "Solo 80/443 expuestos").replace("web-09: 80 y 22 con límite;", "web-09: 80, 443 y 22 con límite;"));
    ["infra", "proyecto", "topologia", "problematica", "bitacora", "pruebas", "verificaciones", "disponibilidad"].forEach((k) => rep(D[k]));
    (D.tareas || []).forEach((t) => { if (["T-04", "T-05"].includes(t.id)) t.estado = "completada"; if (t.id === "T-11") { t.estado = "completada"; t.inicio = "2026-12-10"; t.termino = "2026-12-11"; } });
    const h = (D.hallazgos || []).find((x) => /usuario ubuntu/.test(x.descripcion || ""));
    if (h) { h.tipo = "desviación"; h.descripcion = "El usuario ubuntu de la imagen seguía existiendo: era una cuarta cuenta, fuera de los tres roles (máximo 3 por instancia)."; h.correccion = "Corregido: se eliminó con sudo deluser --remove-home ubuntu en web-09 y bd-09; quedan solo admin09, dev09 y audit09."; }
    const rr = (D.riesgos || []).findIndex((r) => /ubuntu/.test(r.riesgo || ""));
    if (rr >= 0) {
      const mId = D.riesgos[rr].mejora; D.riesgos.splice(rr, 1);
      const mi = (D.mejoras || []).findIndex((m) => m.id === mId && /ubuntu/.test(m.accion || "")); if (mi >= 0) D.mejoras.splice(mi, 1);
      const mapa = {}; D.mejoras.forEach((m, i) => { const n = "M-" + String(i + 1).padStart(2, "0"); mapa[m.id] = n; m.id = n; });
      D.riesgos.forEach((r, i) => { r.id = "RR-" + String(i + 1).padStart(2, "0"); if (mapa[r.mejora]) r.mejora = mapa[r.mejora]; });
    }
    D.ajusteV2 = true;
  }


  /* v3: fechas de tareas de AWS según cuándo se hicieron */
  if (!D.ajusteV3) {
    const F = { "T-08": ["2026-12-09", "2026-12-09"], "T-09": ["2026-12-09", "2026-12-10"], "T-10": ["2026-12-10", "2026-12-10"] };
    (D.tareas || []).forEach((t) => { if (F[t.id]) { t.inicio = F[t.id][0]; t.termino = F[t.id][1]; } });
    (D.hitos || []).forEach((h) => { if (/AWS validado/i.test(h.nombre || "")) h.fecha = "2026-12-10"; });
    D.ajusteV3 = true;
  }

  /* v4: detalles de la revisión del PDF */
  if (!D.ajusteV4) {
    (D.tareas || []).forEach((t) => { if (t.id === "T-12") t.estado = "pendiente"; });
    const pr = D.problematica || {};
    Object.values(pr).forEach((L) => { if (Array.isArray(L)) L.forEach((x) => {
      if (x && typeof x === "object") {
        if (x.id === "N-03" && (!x.prioridad || x.prioridad === "—")) x.prioridad = "crítica";
        if (/^D-0[345]$/.test(x.id || "") && (!x.tipo || x.tipo === "—")) x.tipo = "dependencia";
        Object.keys(x).forEach((k) => { if (typeof x[k] === "string") x[k] = x[k].replace("Solo el puerto 80 expuesto", "Solo 80/443 expuestos"); });
      } }); });
    D.ajusteV4 = true;
  }

  /* v5: aclaraciones de la revisión externa (nmap y zona única) */
  if (!D.ajusteV5) {
    (D.evidencias || []).forEach((e) => { if (e.titulo === "P2 · nmap a bd-09") e.descripcion = "Primero se escanea la IP pública de web-09 (responden 22 y 80; 3306 filtrado). Luego la IP privada de bd-09 (10.9.2.66): 22 y 3306 filtrados, bd-09 no es alcanzable desde Internet."; });
    (D.pruebas || []).forEach((x) => { if (x.id === "P2") { x.comando = "nmap -Pn -p 22,80,3306 <IP pública de web-09> ; nmap -Pn -p 22,3306 10.9.2.66 (desde fuera de la VPC)"; x.obtenido = "La IP pública solo pertenece a web-09 (22 y 80 abiertos, 3306 filtrado). bd-09 no tiene IP pública y su IP privada no responde desde Internet."; } });
    const ds = D.disponibilidad || {};
    if (ds.justificacion && !/alta disponibilidad/.test(ds.justificacion)) ds.justificacion += " Los snapshots y respaldos permiten recuperar, pero no son alta disponibilidad: la zona única sigue siendo un punto de falla, registrado como riesgo residual RR-03.";
    (D.riesgos || []).forEach((r) => { if (/sola zona/.test(r.riesgo || "")) r.impacto = "Una caída de us-east-1a deja la tienda fuera de línea (punto único de falla) hasta reconstruir desde snapshots en otra zona; no hay redundancia activa."; });
    (D.mejoras || []).forEach((m) => { if (m.control === "CP-9" && /S3/.test(m.accion || "") && !/segunda zona/.test(m.accion)) m.accion += " A futuro, una segunda instancia web en otra zona detrás de un balanceador para tener alta disponibilidad."; });
    D.ajusteV5 = true;
  }

  /* v6: últimas observaciones (P4, E-06, E-35, coherencia SSH SG/UFW) */
  if (!D.ajusteV6) {
    (D.pruebas || []).forEach((x) => { if (x.id === "P4") { x.comando = "curl -m 5 https://www.google.com ; ping -c 3 8.8.8.8 (en bd-09)"; x.obtenido = "curl: tiempo agotado a los 5000 ms; ping: 100 % de paquetes perdidos. bd-09 no tiene ruta a Internet: falla como se esperaba"; } });
    (D.verificaciones || []).forEach((x) => { if (x.id === "V1") x.obtenido = "web-09: 80 y 443 abiertos y 22 con límite de intentos; bd-09: 3306 y 22 solo desde 10.9.1.121. El origen del 22 en web-09 lo restringe SG-web-09 a la IP del administrador; UFW agrega el límite de intentos (ver H-06)."; });
    (D.evidencias || []).forEach((e) => {
      if (e.titulo === "Reglas de SG-bd-09") e.descripcion = "3306 y 22 aceptados solo desde SG-web-09 (en la consola aparece por su ID, sg-03cd3442cd00944e4); nada desde Internet.";
      if (/^Hallazgo: permisos de \/respaldos/.test(e.titulo || "")) e.descripcion = "Captura del hallazgo H-01: el primer intento falla (No such file or directory) porque el comodín lo expande un usuario sin permisos; luego se lista como root. La restauración exitosa es E-34.";
    });
    if ((D.hallazgos || []).length && !D.hallazgos.some((h) => /UFW permite el 22/.test(h.descripcion || ""))) {
      const n = Math.max(...D.hallazgos.map((h) => +String(h.id).split("-")[1] || 0)) + 1;
      D.hallazgos.push({ id: "H-" + String(n).padStart(2, "0"), tipo: "desviación", descripcion: "En web-09, UFW permite el 22 desde cualquier origen (con límite de intentos), mientras SG-web-09 lo restringe a la IP del administrador.", requerimiento: "RNF-09", control: "SC-7", correccion: "Decisión documentada: el SG filtra el origen y UFW limita los intentos (defensa en capas). No se fija la IP en UFW porque la IP del administrador es dinámica y un cambio bloquearía el acceso; si se asigna IP fija, se agrega ufw limit from <IP>/32 to any port 22." });
    }
    D.ajusteV6 = true;
  }

  /* v7: URL publicada (ti3062-09.pages.dev estaba tomado) */
  if (!D.ajusteV7) {
    const U = "https://ti3062-09-tcruz.pages.dev";
    if (D.proyecto && (!D.proyecto.urlSistema || /ti3062-09\.pages\.dev/.test(D.proyecto.urlSistema))) D.proyecto.urlSistema = U;
    const dep = (D.problematica || {}).dependencias;
    if (Array.isArray(dep) && !dep.some((d) => d.id === "D-08")) dep.push({ id: "D-08", tipo: "limitación", descripcion: "El subdominio ti3062-09.pages.dev ya estaba tomado en Cloudflare Pages por otro proyecto", impacto: "El sistema se publica en ti3062-09-tcruz.pages.dev, que conserva el número de lista 09" });
    D.ajusteV7 = true;
  }

  /* v8: ti3062-09.pages.dev quedó libre: se vuelve a la URL de la pauta */
  if (!D.ajusteV8) {
    if (D.proyecto && /ti3062-09-tcruz\.pages\.dev/.test(D.proyecto.urlSistema || "")) D.proyecto.urlSistema = "https://ti3062-09.pages.dev";
    const dep = (D.problematica || {}).dependencias;
    if (Array.isArray(dep)) { const i = dep.findIndex((d) => d.id === "D-08" && /pages\.dev/.test(d.descripcion || "")); if (i >= 0) dep.splice(i, 1); }
    D.ajusteV8 = true;
  }
  /* evidencias: números repetidos y capturas subidas sin completar */
  const E = D.evidencias || [], vistos = new Set();
  let max = Math.max(0, ...E.map((e) => +String(e.id).split("-")[1] || 0));
  E.forEach((e) => { if (vistos.has(e.id)) e.id = "E-" + String(++max).padStart(2, "0"); vistos.add(e.id); });
  if (typeof autoEvidencia === "function") E.forEach((e) => {
    const t = e.titulo || "", m = /^(\d+[a-z]?) /i.exec(t);
    if (m && !e.descripcion) autoEvidencia(e, t);
    else if (t === "Historial de commits del repositorio") autoEvidencia(e, "45");
  });
  /* evidencias quitadas: se libera la referencia para volver a ligar la nueva captura */
  const ids = new Set((D.evidencias || []).map((e) => e.id));
  [D.bitacora, D.pruebas, D.verificaciones].forEach((L) => (L || []).forEach((x) => { if (x.evidencia && !ids.has(x.evidencia)) x.evidencia = ""; }));
}
ajusteReal();
