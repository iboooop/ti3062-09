/* ajuste-real.js · alinea los datos guardados con la implementación real en AWS
   (nombres de Security Groups, puertos abiertos, respaldo) y carga la bitácora base si está vacía. */
function ajusteReal() {
  const T = D.topologia || {}, ren = (v) => (typeof v === "string" ? v.replace(/\bsg-(web|bd)-09\b/g, "SG-$1-09") : v);
  (T.reglas || []).forEach((r) => { r.sg = ren(r.sg); r.origen = ren(r.origen); if (r.origen === "200.0.0.1/32") r.origen = "Mi IP (/32)"; });
  if (T.reglas) T.reglas = T.reglas.filter((r) => !(r.puerto === "443"));
  (T.nodos || []).forEach((n) => (n.sg = ren(n.sg)));
  (T.enlaces || []).forEach((e) => { if (e.et === "80/443") e.et = "80"; });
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
      ["AWS", "Security Groups: 80 abierto, 22 solo desde la IP del administrador; 3306 y 22 hacia bd-09 solo desde SG-web-09", "SG-web-09 · SG-bd-09", "SC-7"],
      ["AWS", "Instancias t3.micro Ubuntu 24.04 con llave ED25519; bd-09 sin IP pública", "Consola EC2", "AC-17"],
      [B, "MariaDB escucha solo en la IP privada; usuario de la app con SELECT, INSERT y UPDATE desde web-09", "bind-address = 10.9.2.66 · GRANT a app_09@10.9.1.121", "AC-6"],
      [W, "Tienda PHP con Apache: listado de carpetas apagado, sin versión en cabeceras, credenciales fuera del código", "/etc/apache2/conf-available/pinktape.conf · /etc/pinktape/config.php (640)", "CM-6"],
      ["AWS", "NAT Gateway temporal para instalar paquetes en bd-09; luego eliminado y ruta privada solo local", "Tabla de rutas privada", "SC-7"],
      [W, "Firewall de host: 80 permitido, 22 con límite de intentos", "ufw allow 80/tcp · ufw limit 22/tcp", "CM-6"],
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
}
ajusteReal();
