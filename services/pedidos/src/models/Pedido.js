// Entidad Pedido (dominio). Guarda los datos del pedido y DELEGA las acciones en su estado actual (patrón State).
// El pedido no sabe qué está permitido: se lo pregunta a this.estado.
const { estadoDe } = require('../states');

const redondear = (n) => Math.round(n * 100) / 100;

class Pedido {
  constructor(fila, detalles = []) {
    this.id_pedido = fila.id_pedido;
    this.id_usuario = fila.id_usuario;
    this.id_admin = fila.id_admin;
    this.fecha_pedido = fila.fecha_pedido;
    this.metodo_pago = fila.metodo_pago;
    this.observaciones = fila.observaciones;
    this.motivo_rechazo = fila.motivo_rechazo;
    // pg devuelve los NUMERIC como texto: se convierten a número.
    this.costo_envio = fila.costo_envio == null ? null : Number(fila.costo_envio);
    this.total_pedido = fila.total_pedido == null ? null : Number(fila.total_pedido);
    this.estado = estadoDe(fila.estado_pedido);
    this.detalles = detalles.map((d) => ({
      ...d,
      precio_unitario: Number(d.precio_unitario),
      descuento: Number(d.descuento || 0),
      subtotal: Number(d.subtotal),
    }));
  }

  get estado_pedido() { return this.estado.nombre; }

  // Subtotal = suma de los subtotales de cada detalle (el Admin no lo escribe).
  get subtotal() { return redondear(this.detalles.reduce((s, d) => s + d.subtotal, 0)); }

  confirmar(costoEnvio) { this.estado.confirmar(this, costoEnvio); }

  rechazar(motivo) { this.estado.rechazar(this, motivo); }

  reprogramar(fechaEntrega) { this.estado.reprogramar(this, fechaEntrega); }

  cancelar() { this.estado.cancelar(this); }
}

module.exports = Pedido;
