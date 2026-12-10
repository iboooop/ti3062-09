<?php
/*
 * Pink Tape · plantilla.php
 * Cabecera y pie compartidos por todas las páginas.
 */
function cabecera(string $titulo, string $activo = ''): void {
    $u = usuario();
    $etiquetas = [
        ['catálogo',    'index.php#catalogo',  'cinta-rosa',   'catalogo'],
        ['géneros',     'index.php#generos',   'lunares',      'generos'],
        ['mis pedidos', 'mis-pedidos.php',     'cinta-negra',  'pedidos'],
        ['reservar',    'index.php#reserva',   'encaje-claro', 'reservar'],
    ];
    if ($u && $u['rol'] === 'operador') {
        $etiquetas[2] = ['panel', 'operador.php', 'cinta-negra', 'panel'];
    }
    ?>
<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title><?= e($titulo) ?> · Pink Tape</title>
<link rel="stylesheet" href="css/tienda.css">
<link rel="stylesheet" href="css/discos.php">
<script src="js/tienda.js" defer></script>
</head>
<body>
<div class="fondo-encaje" aria-hidden="true"></div>
<div class="pagina">
<header class="cabecera">
  <nav class="cuenta" aria-label="Cuenta">
    <?php if ($u): ?>
      <span><?= e($u['nombre']) ?><?= $u['rol'] === 'operador' ? ' · operador' : '' ?></span>
      <form method="post" action="salir.php"><?= campo_csrf() ?><button type="submit" class="enlace">cerrar sesión</button></form>
    <?php else: ?>
      <a href="acceso.php">mi cuenta ♡</a>
    <?php endif; ?>
  </nav>
  <div class="lazo">TIENDA DE DISCOS · 09</div>
  <a class="logo" href="index.php">Pink Tape</a>
  <div class="subtitulo">vinilos, cds &amp; cassettes</div>
  <nav class="menu" aria-label="Menú">
    <?php foreach ($etiquetas as $i => [$texto, $href, $tex, $clave]): ?>
      <a class="colgante c<?= $i ?><?= $activo === $clave ? ' actual' : '' ?>" href="<?= e($href) ?>"<?= $activo === $clave ? ' aria-current="page"' : '' ?>>
        <span class="hilo" aria-hidden="true"></span>
        <span class="tag tex-<?= $tex ?>"><span class="ojal" aria-hidden="true"></span><span class="tag-texto"><?= e($texto) ?></span></span>
      </a>
    <?php endforeach; ?>
  </nav>
</header>
<?php if ($a = aviso()): ?><div class="aviso" role="status"><?= e($a) ?></div><?php endif; ?>
<main>
<?php
}

function pie(): void { ?>
</main>
<footer class="pie">
  <div class="pie-marca">pink tape · 2026</div>
  <div>La Serena, Chile · martes a sábado, de 11:00 a 19:00</div>
  <div><a href="privacidad.php">Política de privacidad</a> · encajes: <a href="https://www.asterism-m.com/">Asterism</a> · carátulas © sus artistas y sellos discográficos</div>
</footer>
</div>
</body>
</html>
<?php }
