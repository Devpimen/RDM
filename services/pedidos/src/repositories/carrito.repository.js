// PATRÓN REPOSITORY: SQL del carrito (un carrito 'activo' por usuario) y sus detalles.
const pool = require('../db/pool');

async function obtenerOCrear(idUsuario) {
  const { rows } = await pool.query(
    "SELECT id_carrito FROM carrito WHERE id_usuario = $1 AND estado_carrito = 'activo' ORDER BY id_carrito DESC LIMIT 1",
    [idUsuario],
  );
  if (rows[0]) return rows[0].id_carrito;
  const nuevo = await pool.query('INSERT INTO carrito (id_usuario) VALUES ($1) RETURNING id_carrito', [idUsuario]);
  return nuevo.rows[0].id_carrito;
}

async function items(idCarrito) {
  const { rows } = await pool.query(
    `SELECT d.id_producto, p.nombre, d.cantidad, d.precio_unitario, d.subtotal
       FROM detalle_carrito d JOIN producto p ON p.id_producto = d.id_producto
      WHERE d.id_carrito = $1 ORDER BY d.id_detalle_carrito`,
    [idCarrito],
  );
  return rows.map((r) => ({ ...r, precio_unitario: Number(r.precio_unitario), subtotal: Number(r.subtotal) }));
}

async function cantidadDe(idCarrito, idProducto) {
  const { rows } = await pool.query('SELECT cantidad FROM detalle_carrito WHERE id_carrito = $1 AND id_producto = $2', [idCarrito, idProducto]);
  return rows[0] ? rows[0].cantidad : 0;
}

// Deja el producto con esa cantidad exacta (0 = quitarlo) y recalcula el total del carrito.
async function fijarCantidad(idCarrito, producto, cantidad) {
  if (cantidad <= 0) {
    await pool.query('DELETE FROM detalle_carrito WHERE id_carrito = $1 AND id_producto = $2', [idCarrito, producto.id_producto]);
  } else if ((await cantidadDe(idCarrito, producto.id_producto)) > 0) {
    await pool.query(
      'UPDATE detalle_carrito SET cantidad = $3, precio_unitario = $4, subtotal = $3::int * $4::numeric WHERE id_carrito = $1 AND id_producto = $2',
      [idCarrito, producto.id_producto, cantidad, producto.precio],
    );
  } else {
    await pool.query(
      'INSERT INTO detalle_carrito (id_carrito, id_producto, cantidad, precio_unitario, subtotal) VALUES ($1, $2, $3::int, $4::numeric, $3::int * $4::numeric)',
      [idCarrito, producto.id_producto, cantidad, producto.precio],
    );
  }
  await pool.query(
    'UPDATE carrito SET total_carrito = (SELECT COALESCE(SUM(subtotal), 0) FROM detalle_carrito WHERE id_carrito = $1) WHERE id_carrito = $1',
    [idCarrito],
  );
}

module.exports = { obtenerOCrear, items, cantidadDe, fijarCantidad };
