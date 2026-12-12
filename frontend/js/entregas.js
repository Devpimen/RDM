// Pantalla "Entregas" del Admin (caso de uso: Gestión de entregas).
// API: GET /api/entregas?estado=...  ·  PATCH /api/entregas/:id/estado  { estado_entrega }
import { pedir } from './api.js';
import { proteger } from './sesion.js';
import { $, esc, fecha, aviso } from './util.js';

proteger('admin', 'asistente');

// Transiciones permitidas (las mismas que valida el servidor).
const SIGUIENTE = {
  pendiente: [['en_camino', 'Marcar en camino'], ['cancelada', 'Cancelar']],
  en_camino: [['entregada', 'Marcar entregada'], ['cancelada', 'Cancelar']],
};
const NOMBRE = { pendiente: 'pendiente', en_camino: 'en camino', entregada: 'entregada', cancelada: 'cancelada' };
let filtro = 'todos';

async function cargar() {
  try {
    const filas = await pedir(`/entregas/${filtro === 'todos' ? '' : `?estado=${filtro}`}`);
    $('entregas').innerHTML = filas.length
      ? `<table class="tabla"><thead><tr><th>Entrega</th><th>Pedido</th><th>Dirección</th><th>Fecha</th><th>Estado</th><th>Acciones</th></tr></thead><tbody>
        ${filas.map((e) => `<tr>
          <td>#${e.id_entrega}</td><td>#${e.id_pedido}</td>
          <td>${esc(e.distrito)}, ${esc(e.corregimiento)}, ${esc(e.calle)}${e.casa ? ' ' + esc(e.casa) : ''}</td>
          <td>${fecha(e.fecha_entrega)}</td>
          <td><span class="etiqueta e-${esc(e.estado_entrega)}">${esc(NOMBRE[e.estado_entrega] || e.estado_entrega)}</span></td>
          <td>${(SIGUIENTE[e.estado_entrega] || []).map(([est, txt]) => `<button class="mini ${est === 'cancelada' ? 'rojo' : ''}" data-id="${e.id_entrega}" data-estado="${est}">${txt}</button>`).join(' ') || '—'}</td>
        </tr>`).join('')}</tbody></table>`
      : '<p class="vacio">No hay entregas con este estado.</p>';
  } catch (err) { aviso(err.message, 'aviso error'); }
}

$('pestanas').addEventListener('click', (e) => {
  const b = e.target.closest('button[data-estado]');
  if (!b) return;
  filtro = b.dataset.estado;
  document.querySelectorAll('#pestanas button').forEach((x) => x.classList.toggle('activa', x === b));
  cargar();
});

$('entregas').addEventListener('click', async (e) => {
  const b = e.target.closest('button[data-id]');
  if (!b) return;
  try {
    await pedir(`/entregas/${b.dataset.id}/estado`, { method: 'PATCH', body: JSON.stringify({ estado_entrega: b.dataset.estado }) });
    aviso('Entrega actualizada.', 'aviso ok');
    cargar();
  } catch (err) { aviso(err.message, 'aviso error'); cargar(); }
});

cargar();
