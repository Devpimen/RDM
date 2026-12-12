// PATRÓN STATE — clase base.
// Un pedido pasa por estados (pendiente, confirmado, rechazado, cancelado). En lugar de un if/else gigante,
// cada estado es una clase que sabe qué acciones permite. Por defecto NINGUNA acción está permitida:
// cada estado concreto solo sobrescribe (override) las acciones que sí puede hacer.
const ErrorNegocio = require('../errors/ErrorNegocio');

class EstadoPedido {
  get nombre() {
    throw new Error('Cada estado debe definir su nombre');
  }

  confirmar() { throw this.noPermitido('confirmar'); }

  rechazar() { throw this.noPermitido('rechazar'); }

  reprogramar() { throw this.noPermitido('reprogramar'); }

  cancelar() { throw this.noPermitido('cancelar'); }

  noPermitido(accion) {
    return new ErrorNegocio(`No se puede ${accion} un pedido en estado "${this.nombre}"`, 409);
  }
}

module.exports = EstadoPedido;
