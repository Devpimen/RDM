// Un pedido confirmado solo puede reprogramarse (nueva fecha de entrega) o cancelarse.
const EstadoPedido = require('./EstadoPedido');
const Cancelado = require('./Cancelado');
const ErrorNegocio = require('../errors/ErrorNegocio');

class Confirmado extends EstadoPedido {
  get nombre() { return 'confirmado'; }

  // Reprogramar NO cambia de estado: el pedido sigue confirmado, solo cambia la fecha de entrega.
  reprogramar(pedido, fechaEntrega) {
    const valida = /^\d{4}-\d{2}-\d{2}$/.test(fechaEntrega) && !Number.isNaN(Date.parse(fechaEntrega));
    if (!valida) throw new ErrorNegocio('La fecha de entrega debe tener el formato AAAA-MM-DD', 400);
    const hoy = new Date().toISOString().slice(0, 10);
    if (fechaEntrega < hoy) throw new ErrorNegocio('La fecha de entrega no puede ser anterior a hoy', 400);
    pedido.fecha_entrega = fechaEntrega;
  }

  cancelar(pedido) {
    pedido.estado = new Cancelado();
  }
}

module.exports = Confirmado;
