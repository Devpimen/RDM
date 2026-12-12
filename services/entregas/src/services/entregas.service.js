// Capa SERVICE de Gestión de entregas: reglas del caso de uso. No escribe SQL ni conoce Express.
// Estados de la entrega (provisionales, a confirmar por quien lleva Entregas):
//   pendiente → en_camino → entregada, y cancelada desde pendiente o en_camino. entregada y cancelada son finales.
const ErrorNegocio = require('../errors/ErrorNegocio');
const repoReal = require('../repositories/entrega.repository');

// por_confirmar: la entrega existe (guarda la dirección) pero el Admin aún no confirmó el pedido; no se lista.
const TRANSICIONES = {
  por_confirmar: ['pendiente', 'cancelada'],
  pendiente: ['en_camino', 'cancelada'],
  en_camino: ['entregada', 'cancelada'],
  entregada: [],
  cancelada: [],
};
const ESTADOS = Object.keys(TRANSICIONES).filter((e) => e !== 'por_confirmar'); // los que se pueden filtrar/listar

function crearServicio({ repo = repoReal } = {}) {
  const listar = (estado) => {
    if (estado && !ESTADOS.includes(estado)) throw new ErrorNegocio('Estado de entrega inválido', 400);
    return repo.listar(estado);
  };

  async function porPedido(idPedido) {
    const e = await repo.porPedido(idPedido);
    if (!e) throw new ErrorNegocio('La entrega no existe', 404);
    return e;
  }

  // Se crea cuando el usuario realiza el pedido (ahí se guarda su dirección).
  async function crear(datos) {
    if (await repo.porPedido(datos.id_pedido)) throw new ErrorNegocio('Ese pedido ya tiene una entrega', 409);
    return repo.crear(datos);
  }

  async function reprogramar(idPedido, fecha, idAdmin) {
    const hoy = new Date().toISOString().slice(0, 10);
    if (fecha < hoy) throw new ErrorNegocio('La fecha de entrega no puede ser anterior a hoy', 400);
    const actual = await porPedido(idPedido);
    if (['entregada', 'cancelada'].includes(actual.estado_entrega)) {
      throw new ErrorNegocio(`No se puede reprogramar una entrega ${actual.estado_entrega}`, 409);
    }
    return repo.reprogramar(idPedido, fecha, idAdmin);
  }

  // Aplica una transición ya cargada la entrega (la usan la pantalla del Admin y los cambios por pedido).
  async function aplicar(actual, nuevo, idAdmin) {
    if (!TRANSICIONES[actual.estado_entrega].includes(nuevo)) {
      throw new ErrorNegocio(`No se puede pasar de ${actual.estado_entrega} a ${nuevo}`, 409);
    }
    const e = await repo.cambiarEstado(actual.id_entrega, nuevo, actual.estado_entrega, idAdmin);
    if (!e) throw new ErrorNegocio('La entrega cambió mientras la editabas. Recarga la lista.', 409);
    return e;
  }

  // Desde la pantalla de Entregas: una entrega "por_confirmar" no se toca (el pedido aún no está confirmado).
  async function cambiarEstado(idEntrega, nuevo, idAdmin) {
    const actual = await repo.porId(idEntrega);
    if (!actual) throw new ErrorNegocio('La entrega no existe', 404);
    if (actual.estado_entrega === 'por_confirmar') throw new ErrorNegocio('El pedido aún no está confirmado', 409);
    return aplicar(actual, nuevo, idAdmin);
  }

  // El Admin confirmó el pedido: la entrega pasa a pendiente y aparece en Gestión de entregas.
  async function activar(idPedido, idAdmin) {
    const actual = await porPedido(idPedido);
    if (actual.estado_entrega === 'pendiente') return actual; // ya estaba activa
    return aplicar(actual, 'pendiente', idAdmin);
  }

  // El pedido se rechazó o el usuario lo canceló: la entrega se cancela. El usuario solo puede cancelar la suya.
  async function cancelarPorPedido(idPedido, quien) {
    const actual = await porPedido(idPedido);
    if (quien.rol === 'usuario' && actual.id_usuario !== quien.id) throw new ErrorNegocio('La entrega no existe', 404);
    if (actual.estado_entrega === 'cancelada') return actual;
    if (!['por_confirmar', 'pendiente'].includes(actual.estado_entrega)) {
      throw new ErrorNegocio(`No se puede cancelar una entrega ${actual.estado_entrega}`, 409);
    }
    return aplicar(actual, 'cancelada', quien.rol === 'usuario' ? null : quien.id);
  }

  return { listar, porPedido, crear, reprogramar, cambiarEstado, activar, cancelarPorPedido };
}

module.exports = { crearServicio, ESTADOS, TRANSICIONES, ...crearServicio() };
