-- BASE DEL SERVICIO DE AUTENTICACIÓN (alineada con el MR del equipo).
-- Dos tablas de cuentas: usuario (quien pide) y administradores (Admin y Asistente, según rol).
-- El login busca el correo primero en usuario y luego en administradores; el token lleva el rol:
--   'usuario' | 'admin' | 'asistente'

CREATE TABLE usuario (
  id_usuario       SERIAL PRIMARY KEY,
  nombre           VARCHAR(100) NOT NULL,
  apellido         VARCHAR(100) NOT NULL,
  fecha_nacimiento DATE,
  telefono         VARCHAR(20),
  correo           VARCHAR(150) NOT NULL UNIQUE,
  clave_hash       VARCHAR(255) NOT NULL,
  activo           BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE administradores (
  id_admin    SERIAL PRIMARY KEY,
  nombre      VARCHAR(100) NOT NULL,
  apellido    VARCHAR(100) NOT NULL,
  correo      VARCHAR(150) NOT NULL UNIQUE,
  clave_hash  VARCHAR(255) NOT NULL,
  rol         VARCHAR(20)  NOT NULL CHECK (rol IN ('admin', 'asistente')),
  activo      BOOLEAN NOT NULL DEFAULT TRUE
);

-- Olvidó la contraseña: código de verificación de 6 dígitos y nueva contraseña.
-- tipo_cuenta indica en qué tabla está la cuenta (no hay clave foránea porque apunta a dos tablas).
CREATE TABLE recuperacion_clave (
  id_recuperacion SERIAL PRIMARY KEY,
  tipo_cuenta     VARCHAR(15) NOT NULL CHECK (tipo_cuenta IN ('usuario', 'admin')),
  id_cuenta       INT NOT NULL,
  codigo          VARCHAR(6) NOT NULL,
  expira          TIMESTAMPTZ NOT NULL,
  usado           BOOLEAN NOT NULL DEFAULT FALSE
);

-- Cuentas de DEMOSTRACIÓN (contraseña de las tres: Demo1234). Solo para el prototipo.
INSERT INTO usuario (nombre, apellido, telefono, correo, clave_hash) VALUES
  ('Usuario', 'Demo', '6000-0000', 'usuario.demo@rancho.test', '$2a$10$5ALaBNcptOSBaoYFBHbXl.ClG9umijplHQhrvsDnHazUMMSKPEP5y');
INSERT INTO administradores (nombre, apellido, correo, clave_hash, rol) VALUES
  ('Admin',     'Demo', 'admin.demo@rancho.test',     '$2a$10$5ALaBNcptOSBaoYFBHbXl.ClG9umijplHQhrvsDnHazUMMSKPEP5y', 'admin'),
  ('Asistente', 'Demo', 'asistente.demo@rancho.test', '$2a$10$5ALaBNcptOSBaoYFBHbXl.ClG9umijplHQhrvsDnHazUMMSKPEP5y', 'asistente');
