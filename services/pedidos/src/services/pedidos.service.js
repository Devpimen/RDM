// Capa SERVICE de "Realizar pedido" y de los pedidos del usuario.
const ErrorNegocio = require('../errors/ErrorNegocio');
const Pedido = require('../models/Pedido');
const pedidoRepo = require('../repositories/pedido.repository');
const gestionRepo = require('../repositories/gestionPedidos.repository');
const entregas = require('../clients/entregas.client');

// El usuario confirma su carrito: se crea el pedido (pendiente) y su entrega con la dirección.
async function realizarPedido(idUsuario, { observaciones, direccion }, token) {
  const pedido = await pedidoRepo.crearDesdeCarrito(idUsuario, observaciones, (idPedido) =>
    entregas.crearEntrega({ id_pedido: idPedido, ...direccion }, token));
  return { id_pedido: pedido.id_pedido, estado_pedido: pedido.estado_pedido, fecha_pedido: pedido.fecha_pedido };
}

async function misPedidos(idUsuario) {
  const filas = await pedidoRepo.listarDeUsuario(idUsuario);
  return Promise.all(filas.map(async (f) => ({
    ...f,
    costo_envio: f.costo_envio == null ? null : Number(f.costo_envio),
    total_pedido: f.total_pedido == null ? null : Number(f.total_pedido),
    detalles: await pedidoRepo.detallesDe(f.id_pedido),
  })));
}

// El usuario cancela SU pedido. El permiso lo decide el patrón State (solo pendiente o confirmado).
async function cancelarPedido(idPedido, idUsuario, token) {
  const fila = await gestionRepo.obtener(idPedido);
  if (!fila || fila.id_usuario !== idUsuario) throw new ErrorNegocio('El pedido no existe', 404);
  const p = new Pedido(fila, []);
  const anterior = p.estado_pedido;
  p.cancelar();
  if (!(await gestionRepo.guardarCambio(p, anterior))) throw new ErrorNegocio('El pedido cambió. Recarga la lista.', 409);
  await entregas.cancelarEntrega(idPedido, token);
  return { id_pedido: p.id_pedido, estado_pedido: p.estado_pedido };
}

module.exports = { realizarPedido, misPedidos, cancelarPedido };
