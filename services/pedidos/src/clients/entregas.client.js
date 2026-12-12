// Cliente REST hacia entregas-service. La dirección y la fecha de entrega viven en la base de entregas.
const { entregasUrl } = require('../config/env');
const ErrorNegocio = require('../errors/ErrorNegocio');

// Leer: si falla devolvemos null (el detalle se muestra sin dirección).
async function obtenerEntrega(idPedido, token) {
  try {
    const r = await fetch(`${entregasUrl}/api/entregas/por-pedido/${idPedido}`, {
      headers: { Authorization: `Bearer ${token}` },
      signal: AbortSignal.timeout(3000),
    });
    return r.ok ? await r.json() : null;
  } catch {
    return null;
  }
}

// Escribir: si falla NO lo ignoramos, porque la fecha no quedaría guardada. Se responde 502.
async function reprogramarEntrega(idPedido, fechaEntrega, token) {
  let r;
  try {
    r = await fetch(`${entregasUrl}/api/entregas/por-pedido/${idPedido}/reprogramar`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ fecha_entrega: fechaEntrega }),
      signal: AbortSignal.timeout(3000),
    });
  } catch {
    throw new ErrorNegocio('El servicio de entregas no responde', 502);
  }
  if (!r.ok) throw new ErrorNegocio('No se pudo reprogramar la entrega', 502);
}

// Crear la entrega (con la dirección) cuando el usuario realiza el pedido. Reenvía el token del usuario.
// Si falla, "Realizar pedido" se cancela completo (ROLLBACK), por eso se lanza 502.
async function crearEntrega(datos, token) {
  let r;
  try {
    r = await fetch(`${entregasUrl}/api/entregas`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(datos),
      signal: AbortSignal.timeout(3000),
    });
  } catch {
    throw new ErrorNegocio('El servicio de entregas no responde', 502);
  }
  if (!r.ok) throw new ErrorNegocio('No se pudo registrar la dirección de entrega', 502);
}

// Cambios de estado de la entrega según el pedido: activar (se confirmó) y cancelar (se rechazó o canceló).
async function cambiarEntrega(idPedido, accion, token, mensaje) {
  let r;
  try {
    r = await fetch(`${entregasUrl}/api/entregas/por-pedido/${idPedido}/${accion}`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${token}` },
      signal: AbortSignal.timeout(3000),
    });
  } catch {
    throw new ErrorNegocio('El servicio de entregas no responde', 502);
  }
  if (!r.ok) throw new ErrorNegocio(mensaje, 502);
}
const activarEntrega = (idPedido, token) => cambiarEntrega(idPedido, 'activar', token, 'El pedido se confirmó, pero no se pudo habilitar su entrega');
const cancelarEntrega = (idPedido, token) => cambiarEntrega(idPedido, 'cancelar', token, 'El pedido cambió de estado, pero no se pudo cancelar su entrega');

module.exports = { obtenerEntrega, reprogramarEntrega, crearEntrega, activarEntrega, cancelarEntrega };
