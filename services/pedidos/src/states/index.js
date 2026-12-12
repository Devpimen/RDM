// Convierte el texto guardado en la base (estado_pedido) en el objeto de estado correspondiente.
const Pendiente = require('./Pendiente');
const Confirmado = require('./Confirmado');
const Rechazado = require('./Rechazado');
const Cancelado = require('./Cancelado');

const porNombre = { pendiente: Pendiente, confirmado: Confirmado, rechazado: Rechazado, cancelado: Cancelado };

function estadoDe(nombre) {
  const Clase = porNombre[nombre];
  if (!Clase) throw new Error(`Estado de pedido desconocido: ${nombre}`);
  return new Clase();
}

module.exports = { estadoDe };
