<?php
/* Pink Tape · salir.php — cierra la sesión (solo por POST con token CSRF). */
require __DIR__ . '/includes/app.php';
verificar_csrf();
if (usuario()) { registrar('cierre_sesion'); }
$_SESSION = [];
session_regenerate_id(true);
$_SESSION['aviso'] = 'Cerraste sesión. ¡Vuelve pronto!';
ir('index.php');
