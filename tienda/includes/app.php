<?php
/*
 * Pink Tape · app.php
 * Arranque común de todas las páginas: configuración, conexión a la base de
 * datos, sesión segura, protección CSRF, cabeceras de seguridad y utilidades.
 */
declare(strict_types=1);

// ---- configuración (fuera del código publicado) ----
$rutas = array_filter([getenv('PINKTAPE_CONFIG') ?: null, '/etc/pinktape/config.php', __DIR__ . '/config.php']);
$CONFIG = null;
foreach ($rutas as $ruta) {
    if (is_readable($ruta)) { $CONFIG = require $ruta; break; }
}
if (!is_array($CONFIG)) {
    http_response_code(500);
    exit('Falta el archivo de configuración. Revisa includes/config.ejemplo.php.');
}

ini_set('display_errors', $CONFIG['mostrar_errores'] ? '1' : '0');
error_reporting(E_ALL);

// ---- cabeceras de seguridad ----
header('X-Content-Type-Options: nosniff');
header('X-Frame-Options: DENY');
header('Referrer-Policy: same-origin');
header("Content-Security-Policy: default-src 'self'; img-src 'self' data:; style-src 'self'; script-src 'self'; media-src 'self'; form-action 'self'; frame-ancestors 'none'; base-uri 'self'");
header_remove('X-Powered-By');

// ---- conexión: PDO con consultas preparadas reales ----
function bd(): PDO {
    static $pdo = null;
    global $CONFIG;
    if ($pdo === null) {
        $dsn = sprintf('mysql:host=%s;port=%d;dbname=%s;charset=utf8mb4',
            $CONFIG['db_host'], (int)$CONFIG['db_puerto'], $CONFIG['db_nombre']);
        try {
            $pdo = new PDO($dsn, $CONFIG['db_usuario'], $CONFIG['db_clave'], [
                PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
                PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
                PDO::ATTR_EMULATE_PREPARES   => false,   // el motor separa consulta y datos
            ]);
        } catch (PDOException $e) {
            error_log('Pink Tape · conexión: ' . $e->getMessage());
            http_response_code(503);
            exit('La tienda no está disponible en este momento. Intenta más tarde.');
        }
    }
    return $pdo;
}

// ---- sesión segura ----
session_name('pinktape');
session_set_cookie_params([
    'lifetime' => 0,
    'path'     => '/',
    'secure'   => (bool)$CONFIG['https'],
    'httponly' => true,          // JavaScript no puede leer la cookie
    'samesite' => 'Lax',
]);
ini_set('session.use_strict_mode', '1');
session_start();

const INACTIVIDAD_MAX = 30 * 60;   // la sesión se cierra tras 30 min sin uso
if (isset($_SESSION['ultimo_uso']) && time() - $_SESSION['ultimo_uso'] > INACTIVIDAD_MAX) {
    $_SESSION = [];
    session_regenerate_id(true);
    $_SESSION['aviso'] = 'Tu sesión se cerró por inactividad.';
}
$_SESSION['ultimo_uso'] = time();

// ---- utilidades ----
function e(?string $texto): string {            // escapa todo lo que se muestra (anti-XSS)
    return htmlspecialchars((string)$texto, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
}
function pesos(int $monto): string { return '$' . number_format($monto, 0, ',', '.'); }
function ip(): string { return substr($_SERVER['REMOTE_ADDR'] ?? 'desconocida', 0, 45); }
function ir(string $destino): never { header('Location: ' . $destino); exit; }

function usuario(): ?array { return $_SESSION['usuario'] ?? null; }
function exigir_sesion(?string $rol = null): array {
    $u = usuario();
    if (!$u) { $_SESSION['aviso'] = 'Inicia sesión para continuar.'; ir('acceso.php'); }
    if ($rol !== null && $u['rol'] !== $rol) { http_response_code(403); exit('No tienes permiso para ver esta página.'); }
    return $u;
}

function registrar(string $accion, ?string $detalle = null): void {
    $st = bd()->prepare('INSERT INTO bitacora (usuario_id, accion, detalle, ip) VALUES (?, ?, ?, ?)');
    $st->execute([usuario()['id'] ?? null, $accion, $detalle, ip()]);
}

// ---- CSRF: cada formulario lleva un token que solo conoce esta sesión ----
function token_csrf(): string {
    if (empty($_SESSION['csrf'])) { $_SESSION['csrf'] = bin2hex(random_bytes(32)); }
    return $_SESSION['csrf'];
}
function campo_csrf(): string { return '<input type="hidden" name="csrf" value="' . e(token_csrf()) . '">'; }
function verificar_csrf(): void {
    if ($_SERVER['REQUEST_METHOD'] !== 'POST' || !hash_equals(token_csrf(), (string)($_POST['csrf'] ?? ''))) {
        http_response_code(400);
        exit('La solicitud no es válida. Vuelve atrás y recarga la página.');
    }
}

function aviso(): ?string { $a = $_SESSION['aviso'] ?? null; unset($_SESSION['aviso']); return $a; }

const FORMATOS = ['vinilo', 'cd', 'cassette'];

// Carátula real del disco si el archivo existe en img/portadas/; si no, queda la dibujada.
function foto_portada(?string $archivo): string {
    if (!$archivo || !preg_match('/^[\w\-]+\.(jpg|jpeg|png|webp)$/', $archivo)) { return ''; }
    if (!is_file(__DIR__ . '/../img/portadas/' . $archivo)) { return ''; }
    return '<img class="foto-portada" src="img/portadas/' . e($archivo) . '" alt="" loading="lazy">';
}
