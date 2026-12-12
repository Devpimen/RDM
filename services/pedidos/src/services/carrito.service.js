// Capa SERVICE del carrito (parte de "Realizar pedido"). Valida y calcula; el SQL está en los repositories.
const ErrorNegocio = require('../errors/ErrorNegocio');
const carritoRepo = require('../repositories/carrito.repository');
const productoRepo = require('../repositories/producto.repository');

async function ver(idUsuario) {
  const idCarrito = await carritoRepo.obtenerOCrear(idUsuario);
  const items = await carritoRepo.items(idCarrito);
  const total = Math.round(items.reduce((s, i) => s + i.subtotal, 0) * 100) / 100;
  return { items, total };
}

async function producto(idProducto) {
  const p = await productoRepo.obtener(idProducto);
  if (!p) throw new ErrorNegocio('El producto no existe', 404);
  return p;
}

// Suma "cantidad" unidades al producto (máximo 50 por producto).
async function agregar(idUsuario, idProducto, cantidad) {
  const p = await producto(idProducto);
  const idCarrito = await carritoRepo.obtenerOCrear(idUsuario);
  const nueva = (await carritoRepo.cantidadDe(idCarrito, idProducto)) + cantidad;
  if (nueva > 50) throw new ErrorNegocio('Máximo 50 unidades por producto', 400);
  await carritoRepo.fijarCantidad(idCarrito, p, nueva);
  return ver(idUsuario);
}

// Deja el producto con una cantidad exacta (0 lo quita).
async function cambiarCantidad(idUsuario, idProducto, cantidad) {
  const p = await producto(idProducto);
  const idCarrito = await carritoRepo.obtenerOCrear(idUsuario);
  await carritoRepo.fijarCantidad(idCarrito, p, cantidad);
  return ver(idUsuario);
}

module.exports = { ver, agregar, cambiarCantidad };
