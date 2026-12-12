// Un pedido pendiente puede confirmarse (con costo de envío), rechazarse (con motivo) o cancelarse.
// Cada acción valida los datos y cambia el estado del pedido a la clase del nuevo estado.
const EstadoPedido = require('./EstadoPedido');
const Confirmado = require('./Confirmado');
const Rechazado = require('./Rechazado');
const Cancelado = require('./Cancelado');
const ErrorNegocio = require('../errors/ErrorNegocio');

const redondear = (n) => Math.round(n * 100) / 100;

class Pendiente extends EstadoPedido {
  get nombre() { return 'pendiente'; }

  confirmar(pedido, costoEnvio) {
    if (typeof costoEnvio !== 'number' || Number.isNaN(costoEnvio) || costoEnvio < 0) {
      throw new ErrorNegocio('El costo de envío debe ser un número mayor o igual a 0', 400);
    }
    pedido.costo_envio = redondear(costoEnvio);
    pedido.total_pedido = redondear(pedido.subtotal + costoEnvio); // total = subtotal + envío
    pedido.estado = new Confirmado();
  }

  rechazar(pedido, motivo) {
    const texto = typeof motivo === 'string' ? motivo.trim() : '';
    if (!texto) throw new ErrorNegocio('Debes indicar el motivo del rechazo', 400);
    pedido.motivo_rechazo = texto;
    pedido.estado = new Rechazado();
  }

  cancelar(pedido) {
    pedido.estado = new Cancelado();
  }
}

module.exports = Pendiente;
