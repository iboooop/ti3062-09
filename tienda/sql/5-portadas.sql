-- =====================================================================
-- Pink Tape · 5-portadas.sql — agrega la carátula real de cada disco.
-- Ejecutar como administrador (sudo mariadb en bd-09). No borra nada.
-- Los archivos van en tienda/img/portadas/ con estos nombres exactos.
-- =====================================================================
SET NAMES utf8mb4;
USE ti3062_09;
ALTER TABLE discos ADD COLUMN IF NOT EXISTS portada VARCHAR(80) NULL AFTER audio;
UPDATE discos SET portada = 'erotica.jpg'            WHERE id = 1;
UPDATE discos SET portada = 'off-the-wall.jpg'       WHERE id = 2;
UPDATE discos SET portada = 'space-cowboy.jpg'       WHERE id = 3;
UPDATE discos SET portada = 'emergency.jpg'          WHERE id = 4;
UPDATE discos SET portada = 'peliculas.jpg'          WHERE id = 5;
UPDATE discos SET portada = 'baduizm.jpg'            WHERE id = 6;
UPDATE discos SET portada = 'operation-doomsday.jpg' WHERE id = 7;
UPDATE discos SET portada = 'hive-mind.jpg'          WHERE id = 8;
UPDATE discos SET portada = 'in-search-of.jpg'       WHERE id = 9;
