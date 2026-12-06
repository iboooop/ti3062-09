<?php
/*
 * Pink Tape · operador.php
 * Panel de operación (solo rol operador): todos los pedidos, cambio de estado,
 * stock bajo y registro de actividad. Los correos se muestran enmascarados.
 */
require __DIR__ . '/includes/app.php';
require __DIR__ . '/includes/plantilla.php';
$u = exigir_sesion('operador');
$pdo = bd();

// Cada estado solo puede avanzar al siguiente.
const SIGUIENTE = ['por confirmar' => ['confirmar', 'confirmado'], 'confirmado' => ['marcar listo', 'listo para retirar'], 'listo para retirar' => ['entregar', 'entregado']];

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    verificar_csrf();
    $id = filter_input(INPUT_POST, 'pedido_id', FILTER_VALIDATE_INT, ['options' => ['min_range' => 1]]);
    $desde = $_POST['desde'] ?? '';
    if ($id && isset(SIGUIENTE[$desde])) {
        $st = $pdo->prepare('UPDATE pedidos SET estado = ? WHERE id = ? AND estado = ?');
        $st->execute([SIGUIENTE[$desde][1], $id, $desde]);
        if ($st->rowCount() === 1) {
            $c = $pdo->prepare('SELECT codigo FROM pedidos WHERE id = ?'); $c->execute([$id]);
            registrar('cambio_estado', $c->fetchColumn() . ' → ' . SIGUIENTE[$desde][1]);
        }
    }
    ir('operador.php' . (isset($_POST['filtro']) && isset(SIGUIENTE[$_POST['filtro']]) ? '?estado=' . urlencode($_POST['filtro']) : ''));
}

$filtro = isset(SIGUIENTE[$_GET['estado'] ?? '']) ? $_GET['estado'] : null;
$sql = "SELECT p.id, p.codigo, p.formato, p.estado, p.creado_en, d.titulo, d.artista, s.nombre, s.correo
        FROM pedidos p JOIN discos d ON d.id = p.disco_id JOIN usuarios s ON s.id = p.usuario_id"
     . ($filtro ? ' WHERE p.estado = ?' : " WHERE p.estado <> 'cancelado'") . ' ORDER BY p.creado_en DESC LIMIT 100';
$st = $pdo->prepare($sql);
$st->execute($filtro ? [$filtro] : []);
$pedidos = $st->fetchAll();

$n = array_column($pdo->query('SELECT estado, COUNT(*) n FROM pedidos GROUP BY estado')->fetchAll(), 'n', 'estado');
$stock = $pdo->query('SELECT d.titulo, e.formato, e.stock FROM existencias e JOIN discos d ON d.id = e.disco_id WHERE e.stock <= 2 ORDER BY e.stock, d.titulo LIMIT 8')->fetchAll();
$registro = $pdo->query('SELECT b.accion, b.detalle, b.creado_en, s.nombre FROM bitacora b LEFT JOIN usuarios s ON s.id = b.usuario_id ORDER BY b.id DESC LIMIT 8')->fetchAll();

const ACCIONES = ['inicio_sesion' => 'inició sesión', 'cierre_sesion' => 'cerró sesión', 'acceso_fallido' => 'intento de acceso fallido',
    'acceso_bloqueado' => 'acceso bloqueado', 'registro' => 'creó su cuenta', 'reserva' => 'reservó', 'cancelacion' => 'canceló', 'cambio_estado' => 'cambió'];

function enmascarar(string $correo): string {           // va***@correo.cl
    [$a, $b] = array_pad(explode('@', $correo, 2), 2, '');
    return mb_substr($a, 0, 2) . '***@' . $b;
}

cabecera('Panel de operación', 'panel');
?>
<section class="operador">
  <div class="pedidos-cab">
    <div><div class="sobretitulo">USO INTERNO · SOLO EQUIPO</div><h1>panel de operación</h1></div>
    <div class="kpis">
      <div class="kpi papel"><b class="rosa"><?= (int)($n['por confirmar'] ?? 0) ?></b><span>por confirmar</span></div>
      <div class="kpi papel"><b><?= (int)($n['confirmado'] ?? 0) ?></b><span>confirmados</span></div>
      <div class="kpi papel"><b><?= (int)($n['listo para retirar'] ?? 0) ?></b><span>para retirar</span></div>
      <div class="kpi papel"><b class="rosa"><?= count($stock) ?></b><span>stock bajo</span></div>
    </div>
  </div>
  <div class="operador-cuerpo">
    <section class="papel tabla-pedidos" aria-label="Pedidos de todos los clientes">
      <div class="tabla-cab"><h2>pedidos</h2>
        <nav class="filtros" aria-label="Filtrar">
          <a class="pastilla<?= $filtro ? '' : ' activa' ?>" href="operador.php">activos</a>
          <?php foreach (array_keys(SIGUIENTE) as $x): ?><a class="pastilla<?= $x === $filtro ? ' activa' : '' ?>" href="operador.php?estado=<?= urlencode($x) ?>"><?= e($x) ?></a><?php endforeach; ?>
        </nav>
      </div>
      <table>
        <thead><tr><th>Código</th><th>Cliente</th><th>Disco</th><th>Formato</th><th>Fecha</th><th>Estado</th><th><span class="oculto">Acción</span></th></tr></thead>
        <tbody>
        <?php if (!$pedidos): ?><tr><td colspan="7" class="vacio">no hay pedidos en este estado ♡</td></tr><?php endif; ?>
        <?php foreach ($pedidos as $p): ?>
          <tr>
            <td class="cod"><?= e($p['codigo']) ?></td>
            <td><?= e($p['nombre']) ?><div class="sub"><?= e(enmascarar($p['correo'])) ?></div></td>
            <td><i><?= e($p['titulo']) ?></i><div class="sub"><?= e($p['artista']) ?></div></td>
            <td><?= e($p['formato']) ?></td>
            <td class="sub"><?= e(date('d/m · H:i', strtotime($p['creado_en']))) ?></td>
            <td><span class="estado e-<?= e(str_replace(' ', '-', $p['estado'])) ?>"><?= e($p['estado']) ?></span></td>
            <td class="derecha"><?php if (isset(SIGUIENTE[$p['estado']])): ?>
              <form method="post" action="operador.php"><?= campo_csrf() ?><input type="hidden" name="pedido_id" value="<?= (int)$p['id'] ?>"><input type="hidden" name="desde" value="<?= e($p['estado']) ?>"><?php if ($filtro): ?><input type="hidden" name="filtro" value="<?= e($filtro) ?>"><?php endif; ?><button type="submit" class="boton-suave"><?= e(SIGUIENTE[$p['estado']][0]) ?></button></form>
            <?php endif; ?></td>
          </tr>
        <?php endforeach; ?>
        </tbody>
      </table>
    </section>
    <div class="operador-lado">
      <section class="marco carta" aria-label="Stock bajo">
        <h2 class="lado-titulo">stock bajo</h2>
        <?php if (!$stock): ?><p class="ayuda">todo con stock ♡</p><?php endif; ?>
        <?php foreach ($stock as $x): ?><div class="stock-fila"><span><i><?= e($x['titulo']) ?></i> <span class="sub">· <?= e($x['formato']) ?></span></span><b><?= (int)$x['stock'] ?></b></div><?php endforeach; ?>
      </section>
      <section class="papel registro" aria-label="Registro de actividad">
        <h2 class="lado-titulo">registro de actividad</h2>
        <ol>
          <?php foreach ($registro as $r): ?><li><span class="hora"><?= e(date('H:i', strtotime($r['creado_en']))) ?></span><span><?= e(($r['nombre'] ?? 'visitante') . ' · ' . (ACCIONES[$r['accion']] ?? str_replace('_', ' ', $r['accion'])) . ($r['detalle'] ? ' ' . $r['detalle'] : '')) ?></span></li><?php endforeach; ?>
        </ol>
        <p class="ayuda">Cada cambio queda guardado con usuario, fecha, hora e IP.</p>
      </section>
    </div>
  </div>
</section>
<?php pie();
