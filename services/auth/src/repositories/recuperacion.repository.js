// PATRÓN REPOSITORY: SQL de recuperacion_clave (código de 6 dígitos con vencimiento).
const pool = require('../db/pool');

async function crear(tipoCuenta, idCuenta, codigo, minutos) {
  await pool.query(
    `INSERT INTO recuperacion_clave (tipo_cuenta, id_cuenta, codigo, expira)
     VALUES ($1, $2, $3, now() + ($4 || ' minutes')::interval)`,
    [tipoCuenta, idCuenta, codigo, String(minutos)],
  );
}

// Devuelve el código vigente (no usado y no vencido) que coincide, o null.
async function buscarVigente(tipoCuenta, idCuenta, codigo) {
  const { rows } = await pool.query(
    `SELECT id_recuperacion FROM recuperacion_clave
      WHERE tipo_cuenta = $1 AND id_cuenta = $2 AND codigo = $3 AND usado = FALSE AND expira > now()
      ORDER BY id_recuperacion DESC LIMIT 1`,
    [tipoCuenta, idCuenta, codigo],
  );
  return rows[0] || null;
}

async function marcarUsado(id) {
  await pool.query('UPDATE recuperacion_clave SET usado = TRUE WHERE id_recuperacion = $1', [id]);
}

module.exports = { crear, buscarVigente, marcarUsado };
