/* evidencias-auto.js · al subir una captura con el nombre de la carpeta de capturas,
   completa título, descripción y "Corresponde a", y la liga al registro de bitácora que respalda. */
const CAPTURAS = {
  "01c": ["Mapa de VPC-09", "Subredes pública y privada, tablas de rutas e Internet Gateway de VPC-09.", "SC-7", "VPC-09"],
  "02": ["Reglas de SG-web-09", "Entrada: 80 desde Internet y 22 solo desde la IP del administrador (IP oculta en parte).", "SC-7", "Security Groups"],
  "03a": ["Lista de Security Groups", "SG-web-09 y SG-bd-09 creados dentro de VPC-09.", "SC-7"],
  "03b": ["Reglas de SG-bd-09", "3306 y 22 aceptados solo desde SG-web-09; nada desde Internet.", "SC-7"],
  "04": ["Instancias en ejecución", "web-09 y bd-09 t3.micro en us-east-1a; bd-09 sin IP pública.", "AC-17", "Instancias"],
  "05": ["Nombre de host de web-09", "Sesión en web-09 que identifica la instancia.", "AC-17"],
  "06": ["Nombre de host de bd-09", "Sesión en bd-09 que identifica la instancia.", "AC-17"],
  "07": ["MariaDB escucha solo en la IP privada", "bind-address = 10.9.2.66: la base no escucha en otras interfaces.", "SC-7"],
  "08": ["Usuario de la aplicación en MariaDB", "app_09 solo desde 10.9.1.121, con SELECT, INSERT y UPDATE sobre ti3062_09.", "AC-6", "MariaDB"],
  "09": ["P3 · web-09 llega a bd-09", "Conexión a MariaDB desde web-09 por 3306 con el usuario de la aplicación.", "P3"],
  "10": ["Configuración fuera del código", "/etc/pinktape/config.php con dueño root:www-data y permisos 640.", "CM-6", "Tienda PHP"],
  "11": ["P1 · tienda desde Internet", "Pink Tape responde desde Internet por el puerto 80.", "P1"],
  "12": ["P1 · reserva creada", "Un cliente registra una reserva y queda guardada en la base de datos.", "P1"],
  "13": ["Panel del operador", "El operador ve las reservas y actualiza su estado.", "RF-04"],
  "14": ["Ruta privada solo local", "Tras eliminar el NAT Gateway temporal, la subred privada solo tiene la ruta local.", "SC-7", "NAT Gateway"],
  "15": ["P4 · bd-09 sin salida a Internet", "Desde bd-09 no se alcanza Internet: la subred privada está aislada.", "P4"],
  "16": ["Firewall de host en web-09", "UFW activo: 80 permitido y 22 con límite de intentos.", "CM-6", "Firewall de host: 80"],
  "17": ["Firewall de host en bd-09", "UFW activo: 3306 y 22 solo desde web-09.", "SC-7", "Firewall de host: 3306"],
  "18": ["Usuarios y grupos en web-09", "admin09, dev09 y audit09 en sus grupos por área.", "AC-6", "Grupos por área"],
  "19": ["Usuarios y grupos en bd-09", "admin09, dev09 y audit09 en sus grupos por área.", "AC-2"],
  "20": ["Llaves instaladas en web-09", "Cada usuario tiene su propia llave pública ED25519 en authorized_keys.", "IA-5"],
  "21": ["Llaves instaladas en bd-09", "Cada usuario tiene su propia llave pública ED25519 en authorized_keys.", "IA-5"],
  "22": ["Ingreso con llave ED25519", "Inicio de sesión de los usuarios con su llave personal.", "IA-5"],
  "23": ["Paquetes instalados sin Internet", "Paquetes descargados en web-09 y copiados a bd-09, que sigue sin salida a Internet.", "CM-6"],
  "24": ["SSH de admin09 con TOTP", "admin09 entra a web-09 con llave y código TOTP.", "IA-2(1)", "TOTP obligatorio"],
  "25": ["P5 · acceso rechazado en web-09", "dev09 entra con su llave; el usuario ubuntu queda rechazado por AllowGroups.", "P5"],
  "26": ["SSH endurecido en web-09", "Sin root ni contraseña, solo llave, MaxAuthTries 3 y AllowGroups.", "AC-17", "SSH endurecido"],
  "27": ["P5 · acceso a bd-09", "TOTP para admin09, ingreso de dev09 y rechazo del usuario ubuntu en bd-09.", "P5"],
  "29": ["SSH endurecido en bd-09", "Misma configuración endurecida que web-09.", "AC-17"],
  "30": ["Volumen de respaldos cifrado", "Volumen LUKS2 abierto y montado en /respaldos en bd-09.", "SC-28", "Volumen de respaldos"],
  "31": ["Respaldo diario programado", "Cron a las 03:30 y respaldo comprimido en /respaldos/bd.", "CP-9", "Respaldo diario"],
  "32": ["Restauración probada", "El respaldo se restauró en una base de prueba y los datos coinciden.", "V3"],
  "32a": ["Hallazgo: permisos de /respaldos", "Un usuario sin privilegios no puede listar los respaldos; se revisan como root.", "CP-9"],
  "33": ["Reglas de auditoría en bd-09", "auditd vigila cuentas, sudoers, sshd y comandos como root.", "AU-2"],
  "34": ["P8 · volumen cerrado ilegible", "Con el volumen LUKS cerrado los datos no se pueden leer.", "P8"],
  "34b": ["P8 · volumen reabierto", "Con la llave correcta el volumen vuelve a montarse.", "P8"],
  "35": ["Reglas de auditoría en web-09", "auditd vigila cuentas, sudoers, sshd y comandos como root.", "AU-2", "Auditoría"],
  "36": ["P7 · sudo denegado", "dev09 intenta un comando fuera de su rol y sudo lo rechaza.", "P7"],
  "37": ["P7 · intento registrado", "auditd registra el intento de sudo no autorizado.", "P7"],
  "38": ["P5 · contraseña y root rechazados", "SSH no acepta contraseña ni ingreso como root.", "P5"],
  "39": ["P6 · admin sin TOTP rechazado", "admin09 con llave pero sin código TOTP no puede entrar.", "P6"],
  "40": ["P2 · nmap a bd-09", "Desde el exterior no se alcanza ningún puerto de bd-09.", "P2"],
  "41": ["Snapshots EBS", "Snapshots de los volúmenes de web-09 y bd-09, todos completados.", "CP-10", "Snapshots"],
  "42": ["Tiempo de respuesta de la tienda", "La página principal responde en unos 484 ms, bajo los 2 segundos.", "RNF-08"],
  "43": ["Calculadora oficial de AWS", "Estimación mensual de US$20,11: 2 t3.micro, 16 GB gp3 y 1 IP pública.", ""],
  "44": ["Costo real en AWS", "Costo y uso registrado en la cuenta.", ""]
};
function autoEvidencia(e, nombre) {
  const clave = (nombre.match(/^(\d+[a-z]?)/i) || [])[1];
  const c = clave && CAPTURAS[clave.toLowerCase()];
  if (!c) return;
  e.titulo = c[0]; e.descripcion = c[1]; e.ref = c[2];
  if (c[3]) { const b = (D.bitacora || []).find((x) => (x.accion || "").startsWith(c[3]) && !x.evidencia); if (b) b.evidencia = e.id; }
}
