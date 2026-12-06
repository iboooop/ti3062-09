<?php
/*
 * Pink Tape · config.ejemplo.php
 * Copia este archivo como config.php (en esta misma carpeta, en tu PC)
 * o como /etc/pinktape/config.php (en web-09) y pon los datos reales.
 * config.php está en .gitignore: la contraseña nunca se sube al repositorio.
 */
return [
    'db_host'    => '127.0.0.1',      // en AWS: IP privada de bd-09 (10.9.2.X)
    'db_puerto'  => 3306,             // en WAMP con MariaDB suele ser 3307
    'db_nombre'  => 'ti3062_09',
    'db_usuario' => 'app_09',
    'db_clave'   => 'CAMBIAR_ESTA_CLAVE',
    'https'      => false,            // true cuando la tienda tenga certificado
    'mostrar_errores' => false,       // true solo para depurar en tu PC
];
