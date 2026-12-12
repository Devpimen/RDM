// Realizar pedido (3/3): el usuario ve el estado de sus pedidos y puede cancelar los que aún lo permiten.
import { pedir } from './api.js';
import { proteger } from './sesion.js';
import { $, esc, dinero, fecha, aviso } from './util.js';

proteger('usuario');

const PUEDE_CANCELAR = ['pendiente', 'confirmado']; // lo mismo que permite el patrón State en el servidor

function pintar(pedidos) {
  $('pedidos').innerHTML = pedidos.map((p) => {
    const subtotal = p.detalles.reduce((s, d) => s + d.subtotal, 0);
    return `<article class="pedido">
      <header><strong>Pedido #${p.id_pedido}</strong><span class="etiqueta e-${esc(p.estado_pedido)}">${esc(p.estado_pedido)}</span></header>
      <small>${fecha(p.fecha_pedido)}</small>
      <ul>${p.detalles.map((d) => `<li>${d.cantidad} × ${esc(d.nombre)} — ${dinero(d.subtotal)}</li>`).join('')}</ul>
      <div>Subtotal: ${dinero(subtotal)}${p.costo_envio != null ? ` · Envío: ${dinero(p.costo_envio)} · <strong>Total: ${dinero(p.total_pedido)}</strong>` : ' · El envío se confirma al aceptar el pedido'}</div>
      ${p.motivo_rechazo ? `<div class="aviso error">Motivo del rechazo: ${esc(p.motivo_rechazo)}</div>` : ''}
      ${PUEDE_CANCELAR.includes(p.estado_pedido) ? `<button class="btn peligro chico" data-cancelar="${p.id_pedido}">Cancelar pedido</button>` : ''}
    </article>`;
  }).join('') || '<p class="vacio">Aún no has realizado pedidos. <a href="/paginas/catalogo.html">Ver el catálogo</a></p>';
}

async function cargar() {
  try { pintar(await pedir('/pedidos/mis-pedidos')); } catch (err) { aviso(err.message, 'aviso error'); }
}

$('pedidos').addEventListener('click', async (e) => {
  const b = e.target.closest('[data-cancelar]');
  if (!b || !confirm('¿Seguro que quieres cancelar este pedido?')) return;
  try {
    await pedir(`/pedidos/${b.dataset.cancelar}/cancelar`, { method: 'PATCH' });
    aviso('Pedido cancelado.', 'aviso ok');
    cargar();
  } catch (err) { aviso(err.message, 'aviso error'); }
});

cargar();
