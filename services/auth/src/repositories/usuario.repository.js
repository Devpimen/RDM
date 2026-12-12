// PATRÓN REPOSITORY: todo el SQL de la tabla usuario. Consultas con parámetros ($1...) contra inyección SQL.
const pool = require('../db/pool');

async function buscarPorCorreo(correo) {
  const { rows } = await pool.query(
    'SELECT id_usuario AS id, nombre, apellido, correo, clave_hash, activo FROM usuario WHERE lower(correo) = lower($1)',
    [correo],
  );
  return rows[0] || null;
}

async function buscarPorId(id) {
  const { rows } = await pool.query(
    'SELECT id_usuario, nombre, apellido, correo, telefono FROM usuario WHERE id_usuario = $1',
    [id],
  );
  return rows[0] || null;
}

async function actualizarClave(id, claveHash) {
  await pool.query('UPDATE usuario SET clave_hash = $1 WHERE id_usuario = $2', [claveHash, id]);
}

// Registro: crea la cuenta de un usuario nuevo. El correo es UNIQUE en la tabla (si ya existe, PostgreSQL lanza el código 23505).
async function crear(u) {
  const { rows } = await pool.query(
    `INSERT INTO usuario (nombre, apellido, fecha_nacimiento, telefono, correo, clave_hash)
     VALUES ($1, $2, $3, $4, $5, $6) RETURNING id_usuario AS id, nombre, apellido`,
    [u.nombre, u.apellido, u.fecha_nacimiento, u.telefono, u.correo, u.clave_hash],
  );
  return rows[0];
}

module.exports = { buscarPorCorreo, buscarPorId, actualizarClave, crear };
