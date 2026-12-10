-- =====================================================================
-- Pink Tape · 4-muestras.sql — canción y clip de muestra de cada disco.
-- Úsalo si ya cargaste 2-datos.sql antes (no borra nada, solo actualiza).
-- Los archivos MP3 van en tienda/audio/ con estos nombres exactos.
-- =====================================================================
SET NAMES utf8mb4;
USE ti3062_09;
UPDATE discos SET cancion = 'Fever',                                    audio = 'fever.mp3'              WHERE id = 1;
UPDATE discos SET cancion = 'Get on the Floor',                         audio = 'get-on-the-floor.mp3'   WHERE id = 2;
UPDATE discos SET cancion = 'Space Cowboy',                             audio = 'space-cowboy.mp3'       WHERE id = 3;
UPDATE discos SET cancion = 'Music of the Mind',                        audio = 'music-of-the-mind.mp3'  WHERE id = 4;
UPDATE discos SET cancion = '¿Qué se puede hacer salvo ver películas?', audio = 'que-se-puede-hacer.mp3' WHERE id = 5;
UPDATE discos SET cancion = 'On & On',                                  audio = 'on-and-on.mp3'          WHERE id = 6;
UPDATE discos SET cancion = 'Go with the Flow',                         audio = 'go-with-the-flow.mp3'   WHERE id = 7;
UPDATE discos SET cancion = 'La Di Da',                                 audio = 'la-di-da.mp3'           WHERE id = 8;
UPDATE discos SET cancion = 'Bobby James',                              audio = 'bobby-james.mp3'        WHERE id = 9;
