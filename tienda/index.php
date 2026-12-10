<?php
/*
 * Pink Tape · index.php
 * Portada de la tienda: disco destacado, reproductor de muestras,
 * ficha de reserva y catálogo. Todo se lee desde la base de datos.
 */
require __DIR__ . '/includes/app.php';
require __DIR__ . '/includes/plantilla.php';

$pdo = bd();

// Géneros disponibles (para el filtro). Solo se aceptan valores que existen.
$generos = $pdo->query('SELECT DISTINCT genero FROM discos ORDER BY genero')->fetchAll(PDO::FETCH_COLUMN);
$genero  = in_array($_GET['genero'] ?? '', $generos, true) ? $_GET['genero'] : null;

// Catálogo (con filtro de género opcional) y sus formatos, precios y stock.
$sql = 'SELECT * FROM discos' . ($genero ? ' WHERE genero = ?' : '') . ' ORDER BY id';
$st = $pdo->prepare($sql);
$st->execute($genero ? [$genero] : []);
$discos = [];
foreach ($st as $d) { $d['ediciones'] = []; $discos[(int)$d['id']] = $d; }
$ex = $pdo->query('SELECT disco_id, formato, precio, stock FROM existencias ORDER BY disco_id, FIELD(formato,"vinilo","cd","cassette")');
foreach ($ex as $r) {
    if (isset($discos[(int)$r['disco_id']])) {
        $discos[(int)$r['disco_id']]['ediciones'][$r['formato']] = ['precio' => (int)$r['precio'], 'stock' => (int)$r['stock']];
    }
}

// Disco elegido: el de la URL si existe; si no, el destacado.
$todos = $pdo->query('SELECT id FROM discos ORDER BY id')->fetchAll(PDO::FETCH_COLUMN);
$elegido = filter_input(INPUT_GET, 'disco', FILTER_VALIDATE_INT);
if (!$elegido || !in_array($elegido, array_map('intval', $todos), true)) {
    $elegido = (int)$pdo->query('SELECT id FROM discos WHERE destacado = 1 ORDER BY id LIMIT 1')->fetchColumn() ?: (int)$todos[0];
}
$st = $pdo->prepare('SELECT * FROM discos WHERE id = ?');
$st->execute([$elegido]);
$sel = $st->fetch();
$ed = $pdo->prepare('SELECT formato, precio, stock FROM existencias WHERE disco_id = ? ORDER BY FIELD(formato,"vinilo","cd","cassette")');
$ed->execute([$elegido]);
$ediciones = $ed->fetchAll();
$formatoInicial = 'cd';
$disponibles = array_column($ediciones, 'formato');
if (!in_array('cd', $disponibles, true)) { $formatoInicial = $disponibles[0] ?? 'cd'; }

$pos = array_search($elegido, array_map('intval', $todos), true);
$anterior = (int)$todos[($pos - 1 + count($todos)) % count($todos)];
$siguiente = (int)$todos[($pos + 1) % count($todos)];
$audio = ($sel['audio'] && preg_match('/^[\w\-]+\.(mp3|ogg)$/', $sel['audio']) && is_file(__DIR__ . '/audio/' . $sel['audio'])) ? 'audio/' . $sel['audio'] : null;

$u = usuario();
$num = str_pad((string)$sel['id'], 2, '0', STR_PAD_LEFT);
cabecera('Tienda', 'catalogo');
?>
<section class="hero" id="reserva">
  <div class="destacado" data-formato="<?= e($formatoInicial) ?>">
    <div class="rotulo">♡ disco destacado · no. <?= $num ?></div>
    <div class="escena disco-<?= (int)$sel['id'] ?>">
      <!-- cd: estuche transparente con el disco plateado -->
      <div class="vista vista-cd" aria-hidden="true">
        <div class="cd-gira"><div class="cd"><div class="grabado"></div><div class="surcos"></div><div class="eje"></div><div class="canto"></div></div><div class="reflejo"></div></div>
        <div class="estuche">
          <div class="caja portada"><span class="p-artista">· <?= e(mb_strtoupper($sel['artista'])) ?> ·</span><span class="p-titulo"><?= e($sel['titulo']) ?></span><?= foto_portada($sel['portada'] ?? null) ?></div>
          <div class="plastico"></div><div class="bisagra"><i></i><i></i></div>
        </div>
      </div>
      <!-- cassette: estuche con carátula + cassette con etiqueta -->
      <div class="vista vista-cassette" aria-hidden="true">
        <div class="estuche-cas"><div class="caratula portada"><span class="p-artista"><?= e(mb_strtoupper($sel['artista'])) ?></span><span class="p-titulo"><?= e($sel['titulo']) ?></span><?= foto_portada($sel['portada'] ?? null) ?></div></div>
        <div class="casete">
          <div class="etiqueta-cas portada">
            <span class="cas-arriba">PINK TAPE · EDICIÓN CASSETTE · NO. <?= $num ?></span>
            <span class="cas-lado">SIDE <b>A</b></span><span class="cas-sello">pink tape</span>
            <span class="cas-abajo"><?= e(mb_strtoupper($sel['artista'])) ?><br><i><?= e($sel['titulo']) ?></i></span>
          </div>
          <div class="ventana-cas"><div class="cinta-cas"></div></div>
          <div class="carrete-cas izq"></div><div class="carrete-cas der"></div>
          <div class="boca-cas"></div><div class="brillo-cas"></div>
        </div>
      </div>
      <!-- vinilo: tocadiscos -->
      <div class="vista vista-vinilo" aria-hidden="true">
        <div class="tocadiscos">
          <div class="plato"><div class="vinilo"><div class="etiqueta-vin portada"><?= foto_portada($sel['portada'] ?? null) ?></div></div></div>
          <div class="brazo"></div><span class="rpm">33 rpm</span>
        </div>
      </div>
    </div>
    <div class="ficha-titulo"><span class="t-grande"><?= e($sel['titulo']) ?></span><span class="t-chico"><?= e(mb_strtoupper($sel['artista'])) ?> · <?= (int)$sel['anio'] ?> · <span class="formato-actual"><?= e($formatoInicial) ?></span></span></div>
  </div>

  <div class="columna">
    <!-- reproductor de muestras -->
    <div class="wmp" data-audio="<?= $audio ? e($audio) : '' ?>">
      <div class="wmp-barra"><span class="led"></span><span>PINK TAPE PLAYER · v.09</span><span class="mini"><i>_</i><i>×</i></span></div>
      <div class="lcd">
        <div class="eq" aria-hidden="true"><?php for ($i = 0; $i < 10; $i++): ?><i></i><?php endfor; ?></div>
        <div class="lcd-texto">
          <div class="lcd-fila"><span class="estado-lcd">❚❚ PAUSA</span><span>MUESTRA 0:20</span></div>
          <div class="marquesina"><span>♪ <?= e($sel['cancion'] ?: $sel['titulo']) ?> · <?= e($sel['artista']) ?> · <?= e($sel['titulo']) ?> ♪</span></div>
        </div>
      </div>
      <div class="surco"><div class="avance"></div></div>
      <div class="wmp-botones">
        <a class="cromo" href="index.php?disco=<?= $anterior ?>#reserva" aria-label="Disco anterior">◀◀</a>
        <button type="button" class="jalea" aria-label="Reproducir muestra"<?= $audio ? '' : ' data-sin-audio="1"' ?>>▶</button>
        <button type="button" class="cromo detener" aria-label="Detener">■</button>
        <a class="cromo" href="index.php?disco=<?= $siguiente ?>#reserva" aria-label="Disco siguiente">▶▶</a>
        <?php if ($audio): ?><audio preload="none" src="<?= e($audio) ?>"></audio><?php endif; ?>
      </div>
      <?php if (!$audio): ?><p class="wmp-nota">muestra no disponible para este disco</p><?php endif; ?>
    </div>

    <!-- ficha de reserva -->
    <form class="marco carta" method="post" action="reservar.php">
      <?= campo_csrf() ?>
      <input type="hidden" name="disco_id" value="<?= (int)$sel['id'] ?>">
      <div class="carta-num">FICHA DE RESERVA · NO. <?= $num ?></div>
      <h2 class="carta-titulo">reserva tu disco</h2>
      <p class="carta-texto">Solicito la reserva de <i><?= e($sel['titulo']) ?></i>, de <?= e($sel['artista']) ?>, en el formato:</p>
      <fieldset class="formatos">
        <legend class="oculto">Formato</legend>
        <?php foreach ($ediciones as $x): $agotado = (int)$x['stock'] < 1; ?>
          <label class="pastilla<?= $agotado ? ' agotado' : '' ?>">
            <input type="radio" name="formato" value="<?= e($x['formato']) ?>" data-precio="<?= e(pesos((int)$x['precio'])) ?>"<?= $x['formato'] === $formatoInicial && !$agotado ? ' checked' : '' ?><?= $agotado ? ' disabled' : '' ?> required>
            <span><?= e($x['formato']) ?><?= $agotado ? ' · agotado' : ((int)$x['stock'] <= 2 ? ' · últimas' : '') ?></span>
          </label>
        <?php endforeach; ?>
      </fieldset>
      <?php if ($u && $u['rol'] === 'cliente'): ?>
        <div class="campo">Nombre<div class="linea fija"><?= e($u['nombre']) ?></div></div>
        <div class="campo">Correo electrónico<div class="linea fija"><?= e($u['correo']) ?></div></div>
        <label class="consentimiento"><input type="checkbox" name="consiento" value="1" required><span>Acepto que Pink Tape use mis datos solo para gestionar esta reserva, según la Ley 19.628. <a href="privacidad.php">Política de privacidad</a></span></label>
        <div class="carta-cierre">
          <div><div class="firma">atentamente</div><div class="valor">VALOR · <span class="precio-actual"><?= e(pesos((int)($ediciones[array_search($formatoInicial, $disponibles, true)]['precio'] ?? 0))) ?></span></div></div>
          <button type="submit" class="sello">enviar</button>
        </div>
      <?php elseif ($u): ?>
        <p class="carta-texto chico">Las reservas se hacen con una cuenta de cliente. Puedes gestionarlas en el <a href="operador.php">panel de operación</a>.</p>
      <?php else: ?>
        <p class="carta-texto chico">Para reservar necesitas tu cuenta: así puedes seguir el estado de tu pedido.</p>
        <a class="boton" href="acceso.php">ingresar o crear cuenta</a>
      <?php endif; ?>
    </form>
  </div>
</section>

<section class="catalogo" id="catalogo" aria-labelledby="t-catalogo">
  <div class="tira-rosa" aria-hidden="true"></div>
  <div class="catalogo-cab" id="generos">
    <h2 id="t-catalogo">catálogo</h2>
    <nav class="filtros" aria-label="Géneros">
      <a class="pastilla<?= $genero ? '' : ' activa' ?>" href="index.php#catalogo">todos</a>
      <?php foreach ($generos as $g): ?>
        <a class="pastilla<?= $g === $genero ? ' activa' : '' ?>" href="index.php?genero=<?= urlencode($g) ?>#catalogo"><?= e($g) ?></a>
      <?php endforeach; ?>
    </nav>
  </div>
  <div class="rejilla">
    <?php foreach ($discos as $d): $n = str_pad((string)$d['id'], 2, '0', STR_PAD_LEFT); ?>
      <a class="tapa disco-<?= (int)$d['id'] ?><?= (int)$d['id'] === $elegido ? ' elegida' : '' ?>" href="index.php?disco=<?= (int)$d['id'] ?>#reserva">
        <span class="tapa-arte" aria-hidden="true">
          <span class="cd-chico"><span class="cd"><span class="grabado"></span><span class="eje"></span><span class="canto"></span></span></span>
          <span class="estuche chico"><span class="caja portada"><span class="p-artista">· <?= e(mb_strtoupper($d['artista'])) ?> ·</span><span class="num"><?= $n ?></span><span class="p-titulo"><?= e($d['titulo']) ?></span><?= foto_portada($d['portada'] ?? null) ?></span><span class="plastico"></span><span class="bisagra"></span></span>
        </span>
        <span class="tapa-datos">
          <span><b><?= e($d['titulo']) ?></b><br><?= e($d['artista']) ?></span>
          <span class="derecha"><?= e(implode(' · ', array_keys($d['ediciones']))) ?><br><?= (int)$d['anio'] ?></span>
        </span>
        <span class="tapa-precio">desde <?= e(pesos(min(array_column($d['ediciones'], 'precio')))) ?></span>
      </a>
    <?php endforeach; ?>
  </div>
  <div class="ondas" aria-hidden="true"></div>
</section>
<?php pie();
