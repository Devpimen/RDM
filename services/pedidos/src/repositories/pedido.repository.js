// PATRÓN REPOSITORY: SQL de "Realizar pedido" y de los pedidos del usuario.
const pool = require('../db/pool');
const ErrorNegocio = require('../errors/ErrorNegocio');

// Convierte el carrito activo en un pedido, todo en UNA transacción (o se guarda todo o nada).
// antesDeConfirmar(idPedido) se ejecuta antes del COMMIT: ahí se crea la entrega en entregas-service;
// si falla, se hace ROLLBACK y el pedido no queda a medias.
async function crearDesdeCarrito(idUsuario, observaciones, antesDeConfirmar) {
  const c = await pool.connect();
  try {
    await c.query('BEGIN');
    const car = (await c.query(
      "SELECT id_carrito FROM carrito WHERE id_usuario = $1 AND estado_carrito = 'activo' ORDER BY id_carrito DESC LIMIT 1 FOR UPDATE",
      [idUsuario],
    )).rows[0];
    const lineas = car
      ? (await c.query('SELECT id_producto, cantidad, precio_unitario, subtotal FROM detalle_carrito WHERE id_carrito = $1', [car.id_carrito])).rows
      : [];
    if (!lineas.length) throw new ErrorNegocio('Tu carrito está vacío', 400);
    const pedido = (await c.query(
      'INSERT INTO pedido (id_usuario, observaciones) VALUES ($1, $2) RETURNING id_pedido, fecha_pedido, estado_pedido',
      [idUsuario, observaciones || null],
    )).rows[0];
    for (const l of lineas) {
      await c.query(
        'INSERT INTO detalle_pedido (id_pedido, id_producto, cantidad, precio_unitario, descuento, subtotal) VALUES ($1, $2, $3, $4, 0, $5)',
        [pedido.id_pedido, l.id_producto, l.cantidad, l.precio_unitario, l.subtotal],
      );
    }
    await c.query("UPDATE carrito SET estado_carrito = 'convertido' WHERE id_carrito = $1", [car.id_carrito]);
    await antesDeConfirmar(pedido.id_pedido);
    await c.query('COMMIT');
    return pedido;
  } catch (e) {
    await c.query('ROLLBACK');
    throw e;
  } finally {
    c.release();
  }
}

async function listarDeUsuario(idUsuario) {
  const { rows } = await pool.query(
    `SELECT id_pedido, fecha_pedido, estado_pedido, observaciones, motivo_rechazo, costo_envio, total_pedido
       FROM pedido WHERE id_usuario = $1 ORDER BY id_pedido DESC`,
    [idUsuario],
  );
  return rows;
}

async function detallesDe(idPedido) {
  const { rows } = await pool.query(
    `SELECT p.nombre, d.cantidad, d.precio_unitario, d.subtotal
       FROM detalle_pedido d JOIN producto p ON p.id_producto = d.id_producto
      WHERE d.id_pedido = $1 ORDER BY d.id_detalle_pedido`,
    [idPedido],
  );
  return rows.map((r) => ({ ...r, precio_unitario: Number(r.precio_unitario), subtotal: Number(r.subtotal) }));
}

module.exports = { crearDesdeCarrito, listarDeUsuario, detallesDe };
