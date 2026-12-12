// Estado terminal: no permite ninguna acción (hereda todo de EstadoPedido).
const EstadoPedido = require('./EstadoPedido');

class Rechazado extends EstadoPedido {
  get nombre() { return 'rechazado'; }
}

module.exports = Rechazado;
