-- =====================================================================
-- Pink Tape · 3-usuario-app.sql — usuario exclusivo de la aplicación.
-- Mínimo privilegio: solo SELECT, INSERT y UPDATE sobre ti3062_09
-- (sin ALL, sin DELETE, sin GRANT y sin acceso desde '%').
--
-- ANTES DE EJECUTAR: cambia CAMBIAR_ESTA_CLAVE por una contraseña larga.
-- No guardes este archivo con la clave real en el repositorio.
-- =====================================================================

-- A) En tu PC (WAMP): la tienda y la base de datos están en el mismo equipo.
CREATE USER IF NOT EXISTS 'app_09'@'localhost' IDENTIFIED BY 'CAMBIAR_ESTA_CLAVE';
GRANT SELECT, INSERT, UPDATE ON ti3062_09.* TO 'app_09'@'localhost';

-- B) En AWS (bd-09): solo se acepta la conexión desde la IP privada de web-09.
--    Reemplaza 10.9.1.X por la IP privada real de web-09 y descomenta:
-- CREATE USER IF NOT EXISTS 'app_09'@'10.9.1.X' IDENTIFIED BY 'CAMBIAR_ESTA_CLAVE';
-- GRANT SELECT, INSERT, UPDATE ON ti3062_09.* TO 'app_09'@'10.9.1.X';

FLUSH PRIVILEGES;

-- Para la evidencia: muestra que el usuario no tiene ALL ni acceso desde '%'.
SHOW GRANTS FOR 'app_09'@'localhost';
