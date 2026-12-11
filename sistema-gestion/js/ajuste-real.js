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
}
ajusteReal();
