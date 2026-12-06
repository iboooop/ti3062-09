<?php
/*
 * Pink Tape · acceso.php
 * Inicio de sesión y registro de clientes. El equipo (operadores) entra por
 * aquí mismo: el rol guardado en la base de datos decide a dónde va cada uno.
 */
require __DIR__ . '/includes/app.php';
require __DIR__ . '/includes/plantilla.php';

const MAX_INTENTOS = 5;          // por correo, en la ventana de tiempo
const VENTANA_MIN  = 15;         // minutos
const MAX_POR_IP   = 20;         // freno extra por dirección IP

$error = null; $errorRegistro = null; $correoIngreso = ''; $datos = ['nombre' => '', 'correo' => '', 'telefono' => ''];

if (usuario()) { ir(usuario()['rol'] === 'operador' ? 'operador.php' : 'mis-pedidos.php'); }

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    verificar_csrf();
    $pdo = bd();
    $accion = $_POST['accion'] ?? '';

    if ($accion === 'ingresar') {
        $correoIngreso = mb_strtolower(trim((string)($_POST['correo'] ?? '')));
        $clave = (string)($_POST['clave'] ?? '');

        $st = $pdo->prepare('SELECT
            (SELECT COUNT(*) FROM intentos_acceso WHERE correo = ? AND creado_en > NOW() - INTERVAL ' . VENTANA_MIN . ' MINUTE) AS por_correo,
            (SELECT COUNT(*) FROM intentos_acceso WHERE ip = ? AND creado_en > NOW() - INTERVAL ' . VENTANA_MIN . ' MINUTE) AS por_ip');
        $st->execute([$correoIngreso, ip()]);
        $c = $st->fetch();

        if ($c['por_correo'] >= MAX_INTENTOS || $c['por_ip'] >= MAX_POR_IP) {
            $error = 'Por seguridad, el acceso quedó en pausa ' . VENTANA_MIN . ' minutos. Intenta más tarde.';
            registrar('acceso_bloqueado', 'demasiados intentos');
        } else {
            $st = $pdo->prepare('SELECT id, nombre, correo, clave_hash, rol FROM usuarios WHERE correo = ?');
            $st->execute([$correoIngreso]);
            $fila = $st->fetch();
            // Se verifica siempre una contraseña para que la respuesta tarde lo mismo exista o no el correo.
            $hash = $fila['clave_hash'] ?? password_hash(bin2hex(random_bytes(8)), PASSWORD_DEFAULT);
            if ($fila && password_verify($clave, $hash)) {
                session_regenerate_id(true);          // nueva sesión al entrar (evita fijación de sesión)
                $_SESSION['usuario'] = ['id' => (int)$fila['id'], 'nombre' => $fila['nombre'], 'correo' => $fila['correo'], 'rol' => $fila['rol']];
                registrar('inicio_sesion');
                ir($fila['rol'] === 'operador' ? 'operador.php' : 'index.php');
            }
            $pdo->prepare('INSERT INTO intentos_acceso (correo, ip) VALUES (?, ?)')->execute([$correoIngreso, ip()]);
            registrar('acceso_fallido');
            $restantes = MAX_INTENTOS - (int)$c['por_correo'] - 1;
            $error = 'Correo o contraseña incorrectos.' . ($restantes > 0 ? " Te quedan $restantes intentos." : '');
        }
    }

    if ($accion === 'registrar') {
        $datos = [
            'nombre'   => trim((string)($_POST['nombre'] ?? '')),
            'correo'   => mb_strtolower(trim((string)($_POST['correo'] ?? ''))),
            'telefono' => trim((string)($_POST['telefono'] ?? '')),
        ];
        $clave = (string)($_POST['clave'] ?? '');
        $faltas = [];
        if (mb_strlen($datos['nombre']) < 2 || mb_strlen($datos['nombre']) > 80) { $faltas[] = 'un nombre de 2 a 80 letras'; }
        if (!filter_var($datos['correo'], FILTER_VALIDATE_EMAIL) || strlen($datos['correo']) > 120) { $faltas[] = 'un correo válido'; }
        if ($datos['telefono'] !== '' && !preg_match('/^\+?[0-9 ]{8,15}$/', $datos['telefono'])) { $faltas[] = 'un teléfono de 8 a 15 dígitos'; }
        if (strlen($clave) < 12 || !preg_match('/[A-ZÁÉÍÓÚÑ]/u', $clave) || !preg_match('/[0-9]/', $clave)) { $faltas[] = 'una contraseña de 12 caracteres o más, con una mayúscula y un número'; }
        if (($_POST['consiento'] ?? '') !== '1') { $faltas[] = 'aceptar el uso de tus datos'; }

        if ($faltas) {
            $errorRegistro = 'Para crear tu cuenta falta: ' . implode(', ', $faltas) . '.';
        } else {
            try {
                $pdo->prepare('INSERT INTO usuarios (nombre, correo, telefono, clave_hash) VALUES (?, ?, ?, ?)')
                    ->execute([$datos['nombre'], $datos['correo'], $datos['telefono'] ?: null, password_hash($clave, PASSWORD_DEFAULT)]);
                session_regenerate_id(true);
                $_SESSION['usuario'] = ['id' => (int)$pdo->lastInsertId(), 'nombre' => $datos['nombre'], 'correo' => $datos['correo'], 'rol' => 'cliente'];
                registrar('registro');
                $_SESSION['aviso'] = '¡Bienvenida a Pink Tape! Ya puedes reservar tus discos.';
                ir('index.php');
            } catch (PDOException $ex) {
                // Mensaje neutro: no confirma si el correo ya está registrado.
                $errorRegistro = 'No pudimos crear la cuenta con esos datos. Si ya tienes una, inicia sesión.';
            }
        }
    }
}

cabecera('Mi cuenta', 'cuenta');
?>
<section class="acceso">
  <div class="acceso-cab"><div class="sobretitulo">TIENDA DE DISCOS · 09</div><h1>mi cuenta</h1></div>
  <div class="acceso-rejilla">
    <form class="marco carta" method="post" action="acceso.php" aria-labelledby="t-ingreso">
      <?= campo_csrf() ?><input type="hidden" name="accion" value="ingresar">
      <div class="carta-num">CLIENTES Y EQUIPO</div>
      <h2 class="carta-titulo" id="t-ingreso">iniciar sesión</h2>
      <?php if ($error): ?><div class="alerta" role="alert"><?= e($error) ?></div><?php endif; ?>
      <label class="campo">Correo electrónico<input class="linea" type="email" name="correo" autocomplete="username" maxlength="120" required value="<?= e($correoIngreso) ?>"></label>
      <label class="campo">Contraseña<input class="linea" type="password" name="clave" autocomplete="current-password" required></label>
      <button type="submit" class="boton">ingresar</button>
      <p class="ayuda separada">El equipo de la tienda entra por esta misma puerta: tu cuenta define si ves tus pedidos o el panel de operación.</p>
    </form>

    <form class="marco carta" method="post" action="acceso.php" aria-labelledby="t-registro">
      <?= campo_csrf() ?><input type="hidden" name="accion" value="registrar">
      <div class="carta-num">NUEVOS CLIENTES</div>
      <h2 class="carta-titulo" id="t-registro">crear cuenta</h2>
      <?php if ($errorRegistro): ?><div class="alerta" role="alert"><?= e($errorRegistro) ?></div><?php endif; ?>
      <label class="campo">Nombre<input class="linea" name="nombre" autocomplete="name" maxlength="80" required value="<?= e($datos['nombre']) ?>"></label>
      <label class="campo">Correo electrónico<input class="linea" type="email" name="correo" autocomplete="email" maxlength="120" required value="<?= e($datos['correo']) ?>"></label>
      <label class="campo">Teléfono <span class="ayuda">(opcional)</span><input class="linea" type="tel" name="telefono" autocomplete="tel" maxlength="15" value="<?= e($datos['telefono']) ?>"></label>
      <label class="campo">Contraseña<input class="linea" type="password" name="clave" autocomplete="new-password" minlength="12" required></label>
      <p class="ayuda">12 caracteres o más, con al menos una mayúscula y un número.</p>
      <label class="consentimiento"><input type="checkbox" name="consiento" value="1" required><span>Acepto que Pink Tape use mis datos solo para gestionar mis reservas, según la Ley 19.628. <a href="privacidad.php">Política de privacidad</a></span></label>
      <div class="carta-cierre"><div class="firma">bienvenida</div><button type="submit" class="boton">crear cuenta</button></div>
    </form>
  </div>
</section>
<?php pie();
