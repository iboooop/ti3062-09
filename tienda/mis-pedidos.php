<?php
/*
 * Pink Tape · mis-pedidos.php
 * Lista los pedidos del cliente que inició sesión, y solo los suyos:
 * cada consulta filtra por su id de usuario (control de acceso).
 */
require __DIR__ . '/includes/app.php';
require __DIR__ . '/includes/plantilla.php';
$u = exigir_sesion('cliente');
$pdo = bd();

const ESTADOS = ['por confirmar', 'confirmado', 'listo para retirar', 'entregado', 'cancelado'];

// Cancelar una reserva propia que todavía no está lista.
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    verificar_csrf();
    $id = filter_input(INPUT_POST, 'pedido_id', FILTER_VALIDATE_INT, ['options' => ['min_range' => 1]]);
    if ($id) {
        $pdo->beginTransaction();
        $st = $pdo->prepare("SELECT codigo, disco_id, formato FROM pedidos
                             WHERE id = ? AND usuario_id = ? AND estado IN ('por confirmar','confirmado') FOR UPDATE");
        $st->execute([$id, $u['id']]);
        if ($p = $st->fetch()) {
            $pdo->prepare("UPDATE pedidos SET estado = 'cancelado' WHERE id = ?")->execute([$id]);
            $pdo->prepare('UPDATE existencias SET stock = stock + 1 WHERE disco_id = ? AND formato = ?')->execute([$p['disco_id'], $p['formato']]);
            registrar('cancelacion', $p['codigo']);
            $_SESSION['aviso'] = 'Cancelaste la reserva ' . $p['codigo'] . '.';
        }
        $pdo->commit();
    }
    ir('mis-pedidos.php' . ($id ? '?pedido=' . $id : ''));
}

$filtro = in_array($_GET['estado'] ?? '', ESTADOS, true) ? $_GET['estado'] : null;
$sql = 'SELECT p.*, d.titulo, d.artista, d.portada FROM pedidos p JOIN discos d ON d.id = p.disco_id WHERE p.usuario_id = ?'
     . ($filtro ? ' AND p.estado = ?' : '') . ' ORDER BY p.creado_en DESC';
$st = $pdo->prepare($sql);
$st->execute($filtro ? [$u['id'], $filtro] : [$u['id']]);
$pedidos = $st->fetchAll();

$cuenta = $pdo->prepare('SELECT estado, COUNT(*) n FROM pedidos WHERE usuario_id = ? GROUP BY estado');
$cuenta->execute([$u['id']]);
$n = array_column($cuenta->fetchAll(), 'n', 'estado');

$elegido = filter_input(INPUT_GET, 'pedido', FILTER_VALIDATE_INT);
$sel = null;
foreach ($pedidos as $p) { if ((int)$p['id'] === $elegido) { $sel = $p; } }
if (!$sel && $elegido) {   // también se busca fuera del filtro, pero siempre entre los propios
    $st = $pdo->prepare('SELECT p.*, d.titulo, d.artista, d.portada FROM pedidos p JOIN discos d ON d.id = p.disco_id WHERE p.id = ? AND p.usuario_id = ?');
    $st->execute([$elegido, $u['id']]);
    $sel = $st->fetch() ?: null;
}
$sel = $sel ?? ($pedidos[0] ?? null);

function fecha(string $f): string {
    $m = ['', 'ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
    $t = strtotime($f);
    return date('d', $t) . ' ' . $m[(int)date('n', $t)] . ' ' . date('Y', $t);
}

cabecera('Mis pedidos', 'pedidos');
?>
<section class="pedidos">
  <div class="pedidos-cab">
    <div><div class="rotulo">♡ hola, <?= e($u['nombre']) ?></div><h1>mis pedidos</h1></div>
    <div class="resumen">
      <div class="posavasos d1"><b><?= (int)($n['por confirmar'] ?? 0) ?></b><span>por confirmar</span></div>
      <div class="posavasos d2"><b><?= (int)($n['confirmado'] ?? 0) + (int)($n['listo para retirar'] ?? 0) ?></b><span>apartados</span></div>
      <div class="posavasos d1 giro"><b><?= (int)($n['entregado'] ?? 0) ?></b><span>entregados</span></div>
    </div>
  </div>
  <nav class="filtros" aria-label="Filtrar pedidos">
    <a class="pastilla<?= $filtro ? '' : ' activa' ?>" href="mis-pedidos.php">todos</a>
    <?php foreach (ESTADOS as $x): ?><a class="pastilla<?= $x === $filtro ? ' activa' : '' ?>" href="mis-pedidos.php?estado=<?= urlencode($x) ?>"><?= e($x) ?></a><?php endforeach; ?>
  </nav>
  <div class="pedidos-cuerpo">
    <div class="lista">
      <?php if (!$pedidos): ?><p class="vacio">no hay pedidos aquí ♡ <a href="index.php#catalogo">ver catálogo</a></p><?php endif; ?>
      <?php foreach ($pedidos as $p): ?>
        <a class="fila papel disco-<?= (int)$p['disco_id'] ?><?= $sel && $p['id'] === $sel['id'] ? ' elegida' : '' ?>" href="mis-pedidos.php?pedido=<?= (int)$p['id'] ?><?= $filtro ? '&amp;estado=' . urlencode($filtro) : '' ?>">
          <span class="mini-estuche portada" aria-hidden="true"><span class="p-titulo"><?= e($p['titulo']) ?></span><?= foto_portada($p['portada'] ?? null) ?></span>
          <span class="fila-datos"><span class="cod"><?= e($p['codigo']) ?> · <?= e(fecha($p['creado_en'])) ?></span><b><?= e($p['titulo']) ?></b><span><?= e($p['artista']) ?> · <?= e($p['formato']) ?></span></span>
          <span class="fila-estado"><span class="estado e-<?= e(str_replace(' ', '-', $p['estado'])) ?>"><?= e($p['estado']) ?></span><span class="precio"><?= e(pesos((int)$p['precio'])) ?></span></span>
        </a>
      <?php endforeach; ?>
    </div>
    <?php if ($sel): ?>
    <aside class="marco carta detalle" aria-label="Detalle del pedido">
      <div class="carta-num">DETALLE · <?= e($sel['codigo']) ?></div>
      <h2 class="carta-titulo"><?= e($sel['titulo']) ?></h2>
      <p class="carta-texto">Reservaste <i><?= e($sel['titulo']) ?></i>, de <?= e($sel['artista']) ?>, en formato <?= e($sel['formato']) ?>, el <?= e(fecha($sel['creado_en'])) ?>.</p>
      <ol class="pasos">
        <?php
        $orden = ['por confirmar', 'confirmado', 'listo para retirar', 'entregado'];
        $k = array_search($sel['estado'], $orden, true);
        $pasos = $sel['estado'] === 'cancelado' ? ['por confirmar' => true, 'cancelado' => true] : array_combine($orden, array_map(fn($i) => $k !== false && $i <= $k, array_keys($orden)));
        foreach ($pasos as $paso => $hecho): ?>
          <li class="<?= $hecho ? 'hecho' : '' ?>"><span class="punto"></span><span><?= e($paso) ?></span></li>
        <?php endforeach; ?>
      </ol>
      <div class="nota">Retira en tienda mostrando tu código <b><?= e($sel['codigo']) ?></b>. La reserva se guarda por 7 días.</div>
      <div class="carta-cierre">
        <div class="firma">gracias</div>
        <?php if (in_array($sel['estado'], ['por confirmar', 'confirmado'], true)): ?>
          <form method="post" action="mis-pedidos.php"><?= campo_csrf() ?><input type="hidden" name="pedido_id" value="<?= (int)$sel['id'] ?>"><button type="submit" class="boton-suave">cancelar reserva</button></form>
        <?php endif; ?>
      </div>
    </aside>
    <?php endif; ?>
  </div>
</section>
<?php pie();
