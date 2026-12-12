// Estado terminal: no permite ninguna acción (hereda todo de EstadoPedido).
const EstadoPedido = require('./EstadoPedido');

class Cancelado extends EstadoPedido {
  get nombre() { return 'cancelado'; }
}

module.exports = Cancelado;
