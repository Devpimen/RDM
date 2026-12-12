// PATRÓN REPOSITORY: todo el SQL de la Gestión de pedidos vive aquí. Nadie más escribe consultas.
// Usa el pool Singleton de db/pool.js (consultas con parámetros $1, $2... para evitar inyección SQL).
const pool = require('../db/pool');

async function listar() {
  const { rows } = await pool.query(
    'SELECT id_pedido, id_usuario, estado_pedido, fecha_pedido FROM pedido ORDER BY id_pedido DESC',
  );
  return rows;
}

async function obtener(idPedido) {
  const { rows } = await pool.query('SELECT * FROM pedido WHERE id_pedido = $1', [idPedido]);
  return rows[0] || null;
}

async function detallesDe(idPedido) {
  const { rows } = await pool.query(
    `SELECT d.id_producto, p.nombre AS nombre_producto, d.cantidad, d.precio_unitario, d.descuento, d.subtotal
       FROM detalle_pedido d JOIN producto p ON p.id_producto = d.id_producto
      WHERE d.id_pedido = $1 ORDER BY d.id_detalle_pedido`,
    [idPedido],
  );
  return rows;
}

// Guarda el resultado de una transición de estado.
// "AND estado_pedido = $7" evita pisar un cambio hecho por otro Admin al mismo tiempo:
// si el estado ya no es el que leímos, no actualiza nada (rowCount = 0).
async function guardarCambio(pedido, estadoAnterior) {
  const { rowCount } = await pool.query(
    `UPDATE pedido
        SET estado_pedido = $1, costo_envio = $2, total_pedido = $3, motivo_rechazo = $4, id_admin = $5
      WHERE id_pedido = $6 AND estado_pedido = $7`,
    [pedido.estado_pedido, pedido.costo_envio, pedido.total_pedido, pedido.motivo_rechazo, pedido.id_admin, pedido.id_pedido, estadoAnterior],
  );
  return rowCount === 1;
}

module.exports = { listar, obtener, detallesDe, guardarCambio };
