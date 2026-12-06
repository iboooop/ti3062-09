<?php
/*
 * Pink Tape · crear-operador.php
 * Crea (o actualiza) una cuenta de operador. Solo se ejecuta desde la terminal:
 *   php herramientas/crear-operador.php "Camila" camila@pinktape.cl
 * La contraseña se pide por teclado y no queda en el historial ni en el repo.
 */
if (PHP_SAPI !== 'cli') { http_response_code(404); exit; }
require __DIR__ . '/../includes/app.php';

[$_, $nombre, $correo] = array_pad($argv, 3, null);
if (!$nombre || !filter_var($correo, FILTER_VALIDATE_EMAIL)) {
    fwrite(STDERR, "Uso: php herramientas/crear-operador.php \"Nombre\" correo@dominio\n"); exit(1);
}
fwrite(STDOUT, 'Contraseña (12+ caracteres): ');
if (DIRECTORY_SEPARATOR === '/') { system('stty -echo 2>/dev/null'); }
$clave = trim((string)fgets(STDIN));
if (DIRECTORY_SEPARATOR === '/') { system('stty echo 2>/dev/null'); }
fwrite(STDOUT, "\n");
if (strlen($clave) < 12) { fwrite(STDERR, "La contraseña debe tener 12 caracteres o más.\n"); exit(1); }

$st = bd()->prepare("INSERT INTO usuarios (nombre, correo, clave_hash, rol) VALUES (?, ?, ?, 'operador')
                     ON DUPLICATE KEY UPDATE nombre = VALUES(nombre), clave_hash = VALUES(clave_hash), rol = 'operador'");
$st->execute([$nombre, mb_strtolower($correo), password_hash($clave, PASSWORD_DEFAULT)]);
echo "Operador listo: $correo\n";
