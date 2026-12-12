import { pedir } from './api.js';

async function comprobar(servicio) {
  const etiqueta = document.querySelector(`#estado-${servicio}`);
  try {
    const datos = await pedir(`/${servicio}/salud`);
    etiqueta.textContent = datos.estado;
  } catch (err) {
    etiqueta.textContent = 'sin conexión';
    console.error(err);
  }
}

['auth', 'pedidos', 'entregas'].forEach(comprobar);
