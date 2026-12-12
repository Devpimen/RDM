// PATRÓN REPOSITORY: SQL de la tabla administradores (Admin y Asistente; el rol está en la columna rol).
const pool = require('../db/pool');

async function buscarPorCorreo(correo) {
  const { rows } = await pool.query(
    'SELECT id_admin AS id, nombre, apellido, correo, clave_hash, rol, activo FROM administradores WHERE lower(correo) = lower($1)',
    [correo],
  );
  return rows[0] || null;
}

async function actualizarClave(id, claveHash) {
  await pool.query('UPDATE administradores SET clave_hash = $1 WHERE id_admin = $2', [claveHash, id]);
}

module.exports = { buscarPorCorreo, actualizarClave };
