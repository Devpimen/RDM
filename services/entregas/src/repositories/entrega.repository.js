// PATRÓN REPOSITORY: todo el SQL de la tabla entregas. fecha_entrega se devuelve como AAAA-MM-DD.
const pool = require('../db/pool');

const COLUMNAS = `id_entrega, id_pedido, id_admin, id_usuario, to_char(fecha_entrega AT TIME ZONE 'UTC', 'YYYY-MM-DD') AS fecha_entrega,
  estado_entrega, observaciones, distrito, corregimiento, calle, casa`;

async function listar(estado) {
  const { rows } = await pool.query(
    `SELECT ${COLUMNAS} FROM entregas WHERE estado_entrega <> 'por_confirmar' AND ($1::text IS NULL OR estado_entrega = $1) ORDER BY id_entrega DESC`,
    [estado || null],
  );
  return rows;
}

async function porPedido(idPedido) {
  const { rows } = await pool.query(`SELECT ${COLUMNAS} FROM entregas WHERE id_pedido = $1`, [idPedido]);
  return rows[0] || null;
}

async function crear(e) {
  const { rows } = await pool.query(
    `INSERT INTO entregas (id_pedido, id_usuario, distrito, corregimiento, calle, casa)
     VALUES ($1, $2, $3, $4, $5, $6) RETURNING ${COLUMNAS}`,
    [e.id_pedido, e.id_usuario || null, e.distrito, e.corregimiento, e.calle, e.casa || null],
  );
  return rows[0];
}

async function reprogramar(idPedido, fecha, idAdmin) {
  const { rows } = await pool.query(
    `UPDATE entregas SET fecha_entrega = $2::date, id_admin = $3 WHERE id_pedido = $1 RETURNING ${COLUMNAS}`,
    [idPedido, fecha, idAdmin],
  );
  return rows[0] || null;
}

// "AND estado_entrega = $4" evita pisar un cambio hecho por otro Admin a la vez.
async function cambiarEstado(idEntrega, nuevo, anterior, idAdmin) {
  const { rows } = await pool.query(
    `UPDATE entregas SET estado_entrega = $2, id_admin = COALESCE($4, id_admin) WHERE id_entrega = $1 AND estado_entrega = $3 RETURNING ${COLUMNAS}`,
    [idEntrega, nuevo, anterior, idAdmin],
  );
  return rows[0] || null;
}

async function porId(idEntrega) {
  const { rows } = await pool.query(`SELECT ${COLUMNAS} FROM entregas WHERE id_entrega = $1`, [idEntrega]);
  return rows[0] || null;
}

module.exports = { listar, porPedido, crear, reprogramar, cambiarEstado, porId };
