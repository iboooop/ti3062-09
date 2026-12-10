-- =====================================================================
-- Pink Tape · tienda de discos
-- 1-esquema.sql — crea la base de datos ti3062_09 y sus tablas.
-- Ejecutar como administrador de MariaDB (root en WAMP, o sudo mariadb en bd-09).
-- =====================================================================
SET NAMES utf8mb4;   -- el archivo está en UTF-8 (tildes y ñ)

CREATE DATABASE IF NOT EXISTS ti3062_09
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE ti3062_09;

-- Personas que usan la tienda. El rol decide qué pantallas ve cada una.
CREATE TABLE IF NOT EXISTS usuarios (
  id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nombre      VARCHAR(80)  NOT NULL,
  correo      VARCHAR(120) NOT NULL UNIQUE,
  telefono    VARCHAR(20)  NULL,
  clave_hash  VARCHAR(255) NOT NULL,              -- password_hash(), nunca la clave
  rol         ENUM('cliente','operador') NOT NULL DEFAULT 'cliente',
  creado_en   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- Discos del catálogo.
CREATE TABLE IF NOT EXISTS discos (
  id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  artista     VARCHAR(80)  NOT NULL,
  titulo      VARCHAR(120) NOT NULL,
  genero      VARCHAR(40)  NOT NULL,
  anio        SMALLINT UNSIGNED NOT NULL,
  color       CHAR(7)      NOT NULL DEFAULT '#e8e8e8',   -- color de la portada dibujada
  tinta       CHAR(7)      NOT NULL DEFAULT '#353535',   -- color del texto sobre la portada
  cancion     VARCHAR(80)  NULL,                         -- canción de la muestra
  audio       VARCHAR(80)  NULL,                         -- archivo en tienda/audio/
  destacado   TINYINT(1)   NOT NULL DEFAULT 0
) ENGINE=InnoDB;

-- Stock y precio de cada disco en cada formato (relacionada con discos).
CREATE TABLE IF NOT EXISTS existencias (
  disco_id    INT UNSIGNED NOT NULL,
  formato     ENUM('vinilo','cd','cassette') NOT NULL,
  precio      INT UNSIGNED NOT NULL,                     -- en pesos chilenos
  stock       INT UNSIGNED NOT NULL DEFAULT 0,
  PRIMARY KEY (disco_id, formato),
  CONSTRAINT fk_existencias_disco FOREIGN KEY (disco_id) REFERENCES discos(id)
) ENGINE=InnoDB;

-- Reservas (relacionada con usuarios y discos).
CREATE TABLE IF NOT EXISTS pedidos (
  id             INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  codigo         VARCHAR(12) NULL UNIQUE,                -- PT-0001, se asigna al guardar
  usuario_id     INT UNSIGNED NOT NULL,
  disco_id       INT UNSIGNED NOT NULL,
  formato        ENUM('vinilo','cd','cassette') NOT NULL,
  precio         INT UNSIGNED NOT NULL,                  -- precio al momento de reservar
  estado         ENUM('por confirmar','confirmado','listo para retirar','entregado','cancelado')
                 NOT NULL DEFAULT 'por confirmar',
  creado_en      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  actualizado_en DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_pedidos_usuario FOREIGN KEY (usuario_id) REFERENCES usuarios(id),
  CONSTRAINT fk_pedidos_disco   FOREIGN KEY (disco_id, formato) REFERENCES existencias(disco_id, formato),
  INDEX idx_pedidos_usuario (usuario_id),
  INDEX idx_pedidos_estado (estado)
) ENGINE=InnoDB;

-- Registro de actividad: quién hizo qué y cuándo (auditoría de la aplicación).
CREATE TABLE IF NOT EXISTS bitacora (
  id          BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  usuario_id  INT UNSIGNED NULL,
  accion      VARCHAR(40)  NOT NULL,
  detalle     VARCHAR(200) NULL,
  ip          VARCHAR(45)  NULL,
  creado_en   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_bitacora_fecha (creado_en),
  CONSTRAINT fk_bitacora_usuario FOREIGN KEY (usuario_id) REFERENCES usuarios(id)
) ENGINE=InnoDB;

-- Intentos de inicio de sesión fallidos, para frenar ataques de fuerza bruta.
CREATE TABLE IF NOT EXISTS intentos_acceso (
  id          BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  correo      VARCHAR(120) NOT NULL,
  ip          VARCHAR(45)  NOT NULL,
  creado_en   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_intentos (correo, creado_en),
  INDEX idx_intentos_ip (ip, creado_en)
) ENGINE=InnoDB;
