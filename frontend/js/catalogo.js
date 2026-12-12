// Realizar pedido (1/3): el usuario ve el catálogo y agrega productos al carrito.
import { pedir } from './api.js';
import { proteger } from './sesion.js';
import { $, esc, dinero, aviso } from './util.js';

proteger('usuario');

async function cargar() {
  try {
    const productos = await pedir('/pedidos/catalogo');
    $('catalogo').innerHTML = productos.map((p) => `
      <article class="producto">
        <img class="foto" src="/img/productos/${p.id_producto}.jpg" alt="${esc(p.nombre)}" loading="lazy" onerror="this.onerror=null;this.src='/img/sin-imagen.svg'">
        <small>${esc(p.categoria)}${p.capacidad ? ' · ' + esc(p.capacidad) : ''}</small>
        <h3>${esc(p.nombre)}</h3>
        <span class="precio">${dinero(p.precio)}</span>
        <div class="fila">
          <input type="number" data-entero inputmode="numeric" min="1" max="50" value="1" aria-label="Cantidad de ${esc(p.nombre)}" id="cant-${p.id_producto}">
          <button class="btn chico" data-id="${p.id_producto}">Agregar</button>
        </div>
      </article>`).join('') || '<p class="vacio">No hay productos disponibles.</p>';
  } catch (err) { aviso(err.message, 'aviso error'); }
}

$('catalogo').addEventListener('click', async (e) => {
  const boton = e.target.closest('button[data-id]');
  if (!boton) return;
  const id = Number(boton.dataset.id);
  const cantidad = Number($(`cant-${id}`).value);
  try {
    const carrito = await pedir('/pedidos/carrito/items', { method: 'POST', body: JSON.stringify({ id_producto: id, cantidad }) });
    aviso(`Agregado. Tu carrito suma ${dinero(carrito.total)}.`, 'aviso ok');
  } catch (err) { aviso(err.message, 'aviso error'); }
});

cargar();
