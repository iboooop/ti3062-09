# Pink Tape · tienda de discos

Aplicación web de reservas de discos (vinilos, CDs y cassettes) hecha en PHP y MariaDB.
Los clientes reservan y siguen sus pedidos; el equipo los confirma desde el panel de operación.

## Estructura

```
tienda/
├── index.php            catálogo, disco destacado, reproductor y ficha de reserva
├── reservar.php         guarda la reserva (formulario → base de datos)
├── acceso.php           iniciar sesión y crear cuenta
├── mis-pedidos.php      pedidos del cliente (solo los suyos)
├── operador.php         panel de operación (solo rol operador)
├── salir.php            cerrar sesión
├── privacidad.php       política de privacidad
├── includes/            arranque, conexión y plantilla (no se sirve por la web)
│   └── config.ejemplo.php   modelo del archivo de configuración
├── sql/                 scripts de la base de datos (no se sirven por la web)
├── herramientas/        crear-operador.php (solo terminal)
├── css/ js/ img/ fuentes/ audio/
└── .gitignore           deja fuera includes/config.php
```

## Base de datos `ti3062_09`

| Tabla | Para qué | Relación |
|---|---|---|
| `usuarios` | clientes y operadores (contraseña con `password_hash`) | — |
| `discos` | catálogo | — |
| `existencias` | precio y stock por formato | → `discos` |
| `pedidos` | reservas | → `usuarios`, → `existencias` |
| `bitacora` | registro de actividad | → `usuarios` |
| `intentos_acceso` | freno a intentos fallidos de inicio de sesión | — |

La aplicación se conecta con el usuario `app_09`, que solo tiene `SELECT, INSERT, UPDATE`
sobre `ti3062_09` (sin `ALL`, sin `DELETE` y sin acceso desde `'%'`).

## Probar en tu PC con WAMP

1. Copia el repositorio dentro de `C:\wamp64\www\` (o clónalo ahí con GitHub Desktop).
2. Abre phpMyAdmin (`http://localhost/phpmyadmin`), entra con `root` al servidor **MariaDB**
   y en **Importar** carga, en orden: `sql/1-esquema.sql`, `sql/2-datos.sql` y
   `sql/3-usuario-app.sql` (antes cambia `CAMBIAR_ESTA_CLAVE` por una contraseña tuya).
3. Copia `includes/config.ejemplo.php` como `includes/config.php` y completa la clave.
   Si tu MariaDB usa el puerto 3307, cambia `db_puerto`.
4. Crea la cuenta de operador desde una terminal en la carpeta `tienda`:
   `php herramientas/crear-operador.php "Camila" camila@pinktape.cl`
5. Abre `http://localhost/ti3062-09/tienda/`.

## Seguridad aplicada

- Consultas preparadas con PDO (sin emulación): la inyección SQL se trata como texto.
- Contraseñas con `password_hash` y freno de 5 intentos fallidos en 15 minutos.
- Mensajes de error genéricos: no revelan si un correo existe ni detalles de la base de datos.
- Sesión con cookie `HttpOnly` y `SameSite`, nuevo identificador al iniciar sesión y cierre por inactividad (30 min).
- Token CSRF en todos los formularios.
- Control de acceso por rol: el cliente solo ve sus pedidos; el panel exige rol operador.
- Validación de entradas (formatos, estados, correo, teléfono) y salida escapada contra XSS.
- Cabeceras de seguridad (CSP, X-Frame-Options, nosniff) y fuentes alojadas en el mismo servidor.
- Registro de actividad con usuario, fecha, hora e IP.
- Credenciales fuera del repositorio (`includes/config.php` o `/etc/pinktape/config.php`).
