// Capa SERVICE: reglas del caso de uso "Gestión de pedidos" (es el Control_Pedido del diagrama de clases).
// No escribe SQL (eso es del repository) ni conoce Express (eso es del controller).
// crearServicio recibe sus dependencias para poder probarlo con datos falsos, sin base de datos.
const Pedido = require('../models/Pedido');
const ErrorNegocio = require('../errors/ErrorNegocio');
const repoReal = require('../repositories/gestionPedidos.repository');
const usuariosReal = require('../clients/usuarios.client');
const entregasReal = require('../clients/entregas.client');

// Día (AAAA-MM-DD) en hora de Panamá; así un pedido hecho a las 8 p. m. no aparece con la fecha del día siguiente (UTC).
const dia = (f) => (f instanceof Date ? f.toLocaleDateString('en-CA', { timeZone: 'America/Panama' }) : f);

function crearServicio({ repo = repoReal, usuarios = usuariosReal, entregas = entregasReal } = {}) {
  // Carga el pedido con sus detalles y lo convierte en un objeto Pedido (con su estado).
  async function cargar(idPedido) {
    const fila = await repo.obtener(idPedido);
    if (!fila) throw new ErrorNegocio('El pedido no existe', 404);
    return new Pedido(fila, await repo.detallesDe(idPedido));
  }

  // obtenerPedidos(): lista con el nombre del usuario de cada pedido.
  async function obtenerPedidos(token) {
    const filas = await repo.listar();
    const ids = [...new Set(filas.map((f) => f.id_usuario))];
    const datos = new Map(await Promise.all(ids.map(async (id) => [id, await usuarios.obtenerUsuario(id, token)])));
    return filas.map((f) => {
      const u = datos.get(f.id_usuario);
      return {
        id_pedido: f.id_pedido,
        nombre: u ? u.nombre : `Usuario #${f.id_usuario}`,
        apellido: u ? u.apellido : '',
        estado_pedido: f.estado_pedido,
        fecha_pedido: dia(f.fecha_pedido),
      };
    });
  }

  // verDetallePedido(): pedido + productos (pedidos_db) + usuario (auth) + dirección y fecha (entregas).
  async function verDetallePedido(idPedido, token) {
    const p = await cargar(idPedido);
    const [u, e] = await Promise.all([usuarios.obtenerUsuario(p.id_usuario, token), entregas.obtenerEntrega(idPedido, token)]);
    return {
      id_pedido: p.id_pedido,
      fecha_pedido: dia(p.fecha_pedido),
      estado_pedido: p.estado_pedido,
      observaciones: p.observaciones,
      motivo_rechazo: p.motivo_rechazo,
      costo_envio: p.costo_envio,
      total_pedido: p.total_pedido,
      fecha_entrega: e ? dia(e.fecha_entrega) : null,
      usuario: u || { nombre: `Usuario #${p.id_usuario}`, apellido: '', correo: '', telefono: '' },
      direccion: e
        ? { distrito: e.distrito, corregimiento: e.corregimiento, calle: e.calle, casa: e.casa }
        : { distrito: '', corregimiento: '', calle: '', casa: '' },
      detalles: p.detalles,
    };
  }

  // Aplica una transición: carga → el ESTADO valida y cambia → se guarda.
  async function transicion(idPedido, idAdmin, accion) {
    const p = await cargar(idPedido);
    const anterior = p.estado_pedido;
    accion(p); // aquí actúa el patrón State: si no está permitido, lanza ErrorNegocio 409
    p.id_admin = idAdmin;
    const guardado = await repo.guardarCambio(p, anterior);
    if (!guardado) throw new ErrorNegocio('El pedido cambió mientras lo editabas. Recarga la lista.', 409);
    return { id_pedido: p.id_pedido, estado_pedido: p.estado_pedido, costo_envio: p.costo_envio, total_pedido: p.total_pedido, motivo_rechazo: p.motivo_rechazo };
  }

  // Al confirmar, la entrega pasa a "pendiente" y recién ahí aparece en Gestión de entregas.
  async function confirmarPedido(id, idAdmin, costoEnvio, token) {
    const r = await transicion(id, idAdmin, (p) => p.confirmar(costoEnvio));
    await entregas.activarEntrega(id, token);
    return r;
  }
  async function rechazarPedido(id, idAdmin, motivo, token) {
    const r = await transicion(id, idAdmin, (p) => p.rechazar(motivo));
    await entregas.cancelarEntrega(id, token);
    return r;
  }

  // reprogramarPedido(): el estado valida la fecha; la fecha se guarda en entregas-service.
  async function reprogramarPedido(idPedido, fechaEntrega, token) {
    const p = await cargar(idPedido);
    p.reprogramar(fechaEntrega);
    await entregas.reprogramarEntrega(idPedido, fechaEntrega, token);
    return { id_pedido: p.id_pedido, estado_pedido: p.estado_pedido, fecha_entrega: fechaEntrega };
  }

  return { obtenerPedidos, verDetallePedido, confirmarPedido, rechazarPedido, reprogramarPedido };
}

module.exports = { crearServicio, ...crearServicio() };
