<?php
/*
 * Pink Tape · discos.php
 * Hoja de estilos generada desde la base de datos: el color de cada portada.
 * Se sirve como CSS para no usar estilos en línea (la política CSP los bloquea).
 */
require __DIR__ . '/../includes/app.php';
header('Content-Type: text/css; charset=utf-8');
foreach (bd()->query('SELECT id, color, tinta FROM discos') as $d) {
    $c = preg_match('/^#[0-9a-f]{6}$/i', $d['color']) ? $d['color'] : '#e8e8e8';
    $t = preg_match('/^#[0-9a-f]{6}$/i', $d['tinta']) ? $d['tinta'] : '#353535';
    echo ".disco-{$d['id']}{--fondo:$c;--tinta:$t}\n";
}
