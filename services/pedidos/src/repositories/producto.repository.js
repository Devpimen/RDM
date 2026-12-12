// PATRÓN REPOSITORY: SQL del catálogo de productos.
const pool = require('../db/pool');

async function listar() {
  const { rows } = await pool.query(
    'SELECT id_producto, nombre, categoria, precio, capacidad FROM producto ORDER BY categoria, nombre',
  );
  return rows.map((r) => ({ ...r, precio: Number(r.precio) }));
}

async function obtener(idProducto) {
  const { rows } = await pool.query('SELECT id_producto, nombre, precio FROM producto WHERE id_producto = $1', [idProducto]);
  return rows[0] ? { ...rows[0], precio: Number(rows[0].precio) } : null;
}

module.exports = { listar, obtener };
