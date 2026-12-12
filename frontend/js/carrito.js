// Realizar pedido (2/3): el usuario revisa su carrito, escribe la dirección y confirma el pedido.
import { pedir } from './api.js';
import { proteger } from './sesion.js';
import { $, esc, dinero, aviso } from './util.js';

proteger('usuario');


function pintar(carrito) {
  const hayItems = carrito.items.length > 0;
  $('form-pedido').hidden = !hayItems;
  $('contenido').innerHTML = hayItems
    ? `<table class="tabla"><thead><tr><th>Producto</th><th>Precio</th><th>Cantidad</th><th>Subtotal</th><th></th></tr></thead><tbody>
        ${carrito.items.map((i) => `<tr>
          <td>${esc(i.nombre)}</td><td>${dinero(i.precio_unitario)}</td>
          <td><input type="number" data-entero inputmode="numeric" min="1" max="50" value="${i.cantidad}" data-cambiar="${i.id_producto}" aria-label="Cantidad de ${esc(i.nombre)}"></td>
          <td>${dinero(i.subtotal)}</td>
          <td><button class="btn sec chico" data-quitar="${i.id_producto}">Quitar</button></td></tr>`).join('')}
      </tbody></table>
      <p class="total">Subtotal: <strong>${dinero(carrito.total)}</strong> + envío (lo confirma el negocio)</p>`
    : '<p class="vacio">Tu carrito está vacío. <a href="/paginas/catalogo.html">Ver el catálogo</a></p>';
}

async function cargar() {
  try { pintar(await pedir('/pedidos/carrito')); } catch (err) { aviso(err.message, 'aviso error'); }
}

async function fijar(id, cantidad) {
  try { pintar(await pedir(`/pedidos/carrito/items/${id}`, { method: 'PUT', body: JSON.stringify({ cantidad }) })); aviso(''); }
  catch (err) { aviso(err.message, 'aviso error'); }
}

$('contenido').addEventListener('click', (e) => {
  const q = e.target.closest('[data-quitar]');
  if (q) fijar(Number(q.dataset.quitar), 0);
});
$('contenido').addEventListener('change', (e) => {
  const c = e.target.closest('[data-cambiar]');
  if (c) fijar(Number(c.dataset.cambiar), Number(c.value));
});

$('form-pedido').addEventListener('submit', async (e) => {
  e.preventDefault();
  try {
    const r = await pedir('/pedidos/', {
      method: 'POST',
      body: JSON.stringify({
        observaciones: $('observaciones').value.trim() || null,
        direccion: { distrito: $('distrito').value, corregimiento: $('corregimiento').value, calle: $('calle').value, casa: $('casa').value || null },
      }),
    });
    aviso(`Pedido #${r.id_pedido} realizado. Quedó pendiente de confirmación.`, 'aviso ok');
    $('form-pedido').hidden = true;
    $('contenido').innerHTML = '';
    setTimeout(() => { location.href = '/paginas/mis-pedidos.html'; }, 1500);
  } catch (err) { aviso(err.message, 'aviso error'); }
});

cargar();
