<?php
/*
 * Pink Tape · reservar.php
 * Recibe la ficha de reserva y guarda el pedido en la base de datos.
 * Valida todo lo que llega del formulario y descuenta el stock en una transacción.
 */
require __DIR__ . '/includes/app.php';
verificar_csrf();
$u = exigir_sesion('cliente');

$disco   = filter_input(INPUT_POST, 'disco_id', FILTER_VALIDATE_INT, ['options' => ['min_range' => 1]]);
$formato = $_POST['formato'] ?? '';
$acepta  = ($_POST['consiento'] ?? '') === '1';

if (!$disco || !in_array($formato, FORMATOS, true) || !$acepta) {
    $_SESSION['aviso'] = 'Revisa la ficha: elige un formato y acepta el uso de tus datos.';
    ir('index.php' . ($disco ? '?disco=' . $disco : '') . '#reserva');
}

$pdo = bd();
try {
    $pdo->beginTransaction();
    // Se bloquea la fila para que dos personas no reserven la última unidad a la vez.
    $st = $pdo->prepare('SELECT precio, stock FROM existencias WHERE disco_id = ? AND formato = ? FOR UPDATE');
    $st->execute([$disco, $formato]);
    $ed = $st->fetch();
    if (!$ed || (int)$ed['stock'] < 1) {
        $pdo->rollBack();
        $_SESSION['aviso'] = 'Ese formato ya no tiene stock. Prueba con otro.';
        ir('index.php?disco=' . $disco . '#reserva');
    }
    $pdo->prepare('UPDATE existencias SET stock = stock - 1 WHERE disco_id = ? AND formato = ?')->execute([$disco, $formato]);
    $pdo->prepare('INSERT INTO pedidos (usuario_id, disco_id, formato, precio) VALUES (?, ?, ?, ?)')
        ->execute([$u['id'], $disco, $formato, $ed['precio']]);
    $id = (int)$pdo->lastInsertId();
    $codigo = sprintf('PT-%04d', $id);
    $pdo->prepare('UPDATE pedidos SET codigo = ? WHERE id = ?')->execute([$codigo, $id]);
    registrar('reserva', $codigo);
    $pdo->commit();
} catch (Throwable $t) {
    if ($pdo->inTransaction()) { $pdo->rollBack(); }
    error_log('Pink Tape · reserva: ' . $t->getMessage());
    $_SESSION['aviso'] = 'No pudimos guardar tu reserva. Intenta de nuevo en un momento.';
    ir('index.php?disco=' . $disco . '#reserva');
}

$_SESSION['aviso'] = "¡Reserva enviada! Tu código es $codigo. Te avisaremos cuando la confirmemos.";
ir('mis-pedidos.php?pedido=' . $id);
