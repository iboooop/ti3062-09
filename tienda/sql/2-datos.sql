-- =====================================================================
-- Pink Tape · 2-datos.sql — catálogo inicial (discos, precios y stock).
-- Los precios son de ejemplo: cámbialos por los reales cuando los tengas.
-- La cuenta de operador NO va aquí: se crea con herramientas/crear-operador.php
-- para que su contraseña nunca quede escrita en el repositorio.
-- =====================================================================
SET NAMES utf8mb4;   -- el archivo está en UTF-8 (tildes y ñ)
USE ti3062_09;

INSERT INTO discos (id, artista, titulo, genero, anio, color, tinta, cancion, audio, destacado) VALUES
 (1, 'Madonna',                     'Erotica',                        'pop / dance',     1992, '#e7b9c8', '#353535', 'Fever',                                      'fever.mp3', 0),
 (2, 'Michael Jackson',             'Off the Wall',                   'disco / funk',    1979, '#afafaf', '#ffffff', 'Get on the Floor',                           'get-on-the-floor.mp3', 0),
 (3, 'Jamiroquai',                  'The Return of the Space Cowboy', 'acid jazz',       1994, '#353535', '#ffffff', 'Space Cowboy',                               'space-cowboy.mp3', 1),
 (4, 'Jamiroquai',                  'Emergency on Planet Earth',      'acid jazz',       1993, '#353535', '#ffffff', 'Music of the Mind',                          'music-of-the-mind.mp3', 0),
 (5, 'La Máquina de Hacer Pájaros', 'Películas',                      'rock progresivo', 1977, '#e8e8e8', '#353535', '¿Qué se puede hacer salvo ver películas?',  'que-se-puede-hacer.mp3', 0),
 (6, 'Erykah Badu',                 'Baduizm',                        'neo soul',        1997, '#b98a9b', '#ffffff', 'On & On',                                    'on-and-on.mp3', 0),
 (7, 'MF DOOM',                     'Operation: Doomsday',            'hip hop',         1999, '#000000', '#f9e8f0', 'Go with the Flow',                           'go-with-the-flow.mp3', 0),
 (8, 'The Internet',                'Hive Mind',                      'r&b',             2018, '#f3d6e0', '#353535', 'La Di Da',                                   'la-di-da.mp3', 0),
 (9, 'N.E.R.D',                     'In Search of...',                'hip hop',         2001, '#000000', '#f9e8f0', 'Bobby James',                                'bobby-james.mp3', 0);

INSERT INTO existencias (disco_id, formato, precio, stock) VALUES
 (1,'vinilo',38990,3),(1,'cd',14990,5),
 (2,'vinilo',36990,2),(2,'cassette',11990,4),
 (3,'vinilo',42990,2),(3,'cd',15990,6),(3,'cassette',12990,3),
 (4,'cd',14990,4),(4,'cassette',12990,2),
 (5,'vinilo',34990,2),
 (6,'vinilo',39990,1),(6,'cd',14990,5),
 (7,'vinilo',41990,3),(7,'cd',15990,2),
 (8,'vinilo',35990,2),(8,'cd',13990,4),
 (9,'cd',13990,3),(9,'cassette',11990,2);
