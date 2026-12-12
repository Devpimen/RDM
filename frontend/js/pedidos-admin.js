// Pantalla "Pedidos" del Admin (caso de uso: Gestión de pedidos).
// Pantallas del diagrama de clases: Pedidos, Detalle pedido, Motivo rechazo pedido, Reprogramar pedido.
// Control del lado del servidor: Control_Pedido (obtenerPedidos, verDetallePedido, confirmarPedido, rechazarPedido, reprogramarPedido).
//
// CONTRATO DE LA API (lo que debe implementar pedidos-service, protegido con autorizar('admin')):
//   GET   /api/pedidos/admin/pedidos                      -> [{ id_pedido, nombre, apellido, estado_pedido, fecha_pedido }]
//   GET   /api/pedidos/admin/pedidos/:id                  -> { id_pedido, fecha_pedido, estado_pedido, observaciones, motivo_rechazo,
//                                                              costo_envio, total_pedido, fecha_entrega,
//                                                              usuario: { nombre, apellido, correo, telefono },
//                                                              direccion: { distrito, corregimiento, calle, casa },
//                                                              detalles: [{ nombre_producto, precio_unitario, cantidad, subtotal }] }
//   PATCH /api/pedidos/admin/pedidos/:id/confirmar        body { costo_envio }
//   PATCH /api/pedidos/admin/pedidos/:id/rechazar         body { motivo_rechazo }
//   PATCH /api/pedidos/admin/pedidos/:id/reprogramar      body { fecha_entrega }
//
// Si la API todavía no responde, la pantalla funciona en MODO DEMOSTRACIÓN con datos de ejemplo.
import { pedir } from '/js/api.js';
import { proteger } from '/js/sesion.js';
import '/js/util.js'; // bloquea e, +, - en los campos numéricos

proteger('admin'); // solo el Admin entra a esta pantalla (el servidor también lo comprueba)

const $ = (id) => document.getElementById(id);
const esc = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const dinero = (n) => (n == null ? '—' : `$${Number(n).toFixed(2)}`);

let demo = false;
let pedidos = [];
let filtro = 'todos';
let seleccionado = null;
let accion = null; // 'confirmar' | 'rechazar' | 'reprogramar'

// ---------- Datos de ejemplo (solo modo demostración) ----------
const DEMO = [
  { id_pedido: 13, nombre: 'Amilkar', apellido: 'Niño', estado_pedido: 'pendiente', fecha_pedido: '2026-09-17',
    observaciones: 'Sin picante', motivo_rechazo: null, costo_envio: null, total_pedido: null, fecha_entrega: null,
    usuario: { nombre: 'Amilkar', apellido: 'Niño', correo: 'amilkarnino@gmail.com', telefono: '6666-6666' },
    direccion: { distrito: 'La Chorrera', corregimiento: 'Barrio Balboa', calle: 'Calle 27A', casa: '12' },
    detalles: [{ nombre_producto: 'Ceviche de pescado 10 onz', precio_unitario: 7.5, cantidad: 1, subtotal: 7.5 },
               { nombre_producto: 'Cóctel de camarón', precio_unitario: 6, cantidad: 2, subtotal: 12 },
               { nombre_producto: 'Ceviche de camarón 10 onz', precio_unitario: 8, cantidad: 1, subtotal: 8 }] },
  { id_pedido: 15, nombre: 'Luis', apellido: 'Rodríguez', estado_pedido: 'confirmado', fecha_pedido: '2026-09-17',
    costo_envio: 2, total_pedido: 17, fecha_entrega: '2026-09-19',
    usuario: { nombre: 'Luis', apellido: 'Rodríguez', correo: 'luis@correo.com', telefono: '6000-1111' },
    direccion: { distrito: 'La Chorrera', corregimiento: 'Barrio Colón', calle: 'Calle 5', casa: '3' },
    detalles: [{ nombre_producto: 'Ceviche de camarón 10 onz', precio_unitario: 8, cantidad: 1, subtotal: 8 },
               { nombre_producto: 'Margarita', precio_unitario: 4.5, cantidad: 2, subtotal: 9 }] },
  { id_pedido: 16, nombre: 'Franyel', apellido: 'Bastidas', estado_pedido: 'rechazado', fecha_pedido: '2026-09-16',
    motivo_rechazo: 'Sin disponibilidad de transporte', costo_envio: null, total_pedido: null,
    usuario: { nombre: 'Franyel', apellido: 'Bastidas', correo: 'franyel@correo.com', telefono: '6000-2222' },
    direccion: { distrito: 'Arraiján', corregimiento: 'Burunga', calle: 'Calle 9', casa: '8' },
    detalles: [{ nombre_producto: 'Ceviche mixto', precio_unitario: 7.5, cantidad: 1, subtotal: 7.5 }] },
  { id_pedido: 17, nombre: 'Federica', apellido: 'Duval', estado_pedido: 'pendiente', fecha_pedido: '2026-09-17',
    usuario: { nombre: 'Federica', apellido: 'Duval', correo: 'federica@correo.com', telefono: '6000-3333' },
    direccion: { distrito: 'La Chorrera', corregimiento: 'Guadalupe', calle: 'Calle 2', casa: '15' },
    detalles: [{ nombre_producto: 'Piña colada', precio_unitario: 4.5, cantidad: 3, subtotal: 13.5 }] },
];

// ---------- Acceso a la API (con respaldo de demostración) ----------
async function listar() {
  try { return await pedir('/pedidos/admin/pedidos'); }
  catch (err) {
    // Sin permiso (rol equivocado): no es un fallo de conexión, no se usa el modo demostración.
    if (err.status === 403) { location.href = '/paginas/admin/menu.html'; return []; }
    demo = true; return DEMO.map(({ id_pedido, nombre, apellido, estado_pedido, fecha_pedido }) => ({ id_pedido, nombre, apellido, estado_pedido, fecha_pedido })); }
}
async function detalle(id) {
  if (demo) return structuredClone(DEMO.find((p) => p.id_pedido === id));
  return pedir(`/pedidos/admin/pedidos/${id}`);
}
async function cambiar(id, ruta, cuerpo) {
  if (!demo) return pedir(`/pedidos/admin/pedidos/${id}/${ruta}`, { method: 'PATCH', body: JSON.stringify(cuerpo) });
  const p = DEMO.find((x) => x.id_pedido === id);
  if (ruta === 'confirmar') {
    const sub = p.detalles.reduce((s, d) => s + d.subtotal, 0);
    Object.assign(p, { estado_pedido: 'confirmado', costo_envio: cuerpo.costo_envio, total_pedido: sub + cuerpo.costo_envio });
  }
  if (ruta === 'rechazar') Object.assign(p, { estado_pedido: 'rechazado', motivo_rechazo: cuerpo.motivo_rechazo });
  if (ruta === 'reprogramar') p.fecha_entrega = cuerpo.fecha_entrega;
  return p;
}

// ---------- Pantalla "Pedidos" ----------
function mensaje(texto, clase = 'aviso') { $('mensaje').innerHTML = texto ? `<div class="aviso ${clase}">${esc(texto)}</div>` : ''; }

function pintarLista() {
  const cuenta = (e) => pedidos.filter((p) => e === 'todos' || p.estado_pedido === e).length;
  ['todos', 'pendiente', 'confirmado', 'rechazado'].forEach((e) => { $(`c-${e}`).textContent = cuenta(e); });
  const visibles = pedidos.filter((p) => filtro === 'todos' || p.estado_pedido === filtro);
  $('lista').innerHTML = visibles.length
    ? visibles.map((p) => `<div class="tarjeta ${p.id_pedido === seleccionado ? 'sel' : ''}" data-id="${p.id_pedido}">
        <span>${esc(p.nombre)} ${esc(p.apellido)}</span>
        <span class="etiqueta e-${esc(p.estado_pedido)}">Pedido #${p.id_pedido}</span></div>`).join('')
    : '<p class="vacio">No hay pedidos con este estado.</p>';
}

// ---------- Pantalla "Detalle pedido" y sus formularios ----------
async function verDetalle(id) {
  seleccionado = id; accion = null; pintarLista();
  try { pintarDetalle(await detalle(id)); }
  catch { $('detalle').innerHTML = '<p class="vacio">No se pudo cargar el detalle.</p>'; }
}

function pintarDetalle(p) {
  const u = p.usuario, d = p.direccion;
  const subtotal = p.detalles.reduce((s, x) => s + Number(x.subtotal), 0);
  const filas = p.detalles.map((x) => `<tr><td>${esc(x.nombre_producto)}</td><td>${dinero(x.precio_unitario)}</td><td>${x.cantidad}</td><td>${dinero(x.subtotal)}</td></tr>`).join('');
  const botones = p.estado_pedido === 'pendiente'
      ? [['confirmar', 'Confirmar pedido'], ['rechazar', 'Rechazar pedido']]
      : p.estado_pedido === 'confirmado' ? [['reprogramar', 'Reprogramar']] : [];
  $('detalle').innerHTML = `
    <h2>Pedido #${p.id_pedido} <span class="etiqueta e-${esc(p.estado_pedido)}">${esc(p.estado_pedido)}</span></h2>
    <p class="fecha">${esc(p.fecha_pedido)}${p.fecha_entrega ? ` · Entrega: ${esc(p.fecha_entrega)}` : ''}</p>
    <div class="usuario"><div class="avatar">${esc((u.nombre[0] || '') + (u.apellido[0] || ''))}</div>
      <div><strong>${esc(u.nombre)} ${esc(u.apellido)}</strong>
      <small>${esc(d.distrito)}, ${esc(d.corregimiento)}, ${esc(d.calle)}${d.casa ? ', casa ' + esc(d.casa) : ''}</small>
      <small>${esc(u.telefono)} · ${esc(u.correo)}</small></div></div>
    <table class="productos"><thead><tr><th>Producto</th><th>Precio</th><th>Cant.</th><th>Total</th></tr></thead><tbody>${filas}</tbody></table>
    <div class="totales">Subtotal: ${dinero(subtotal)}<br>Costo de envío: ${dinero(p.costo_envio)}<br><strong>Total: ${dinero(p.total_pedido ?? subtotal)}</strong></div>
    ${p.motivo_rechazo ? `<p class="nota"><strong>Motivo del rechazo:</strong> ${esc(p.motivo_rechazo)}</p>` : ''}
    ${botones.length ? `<div class="acciones"><div class="botones">${botones.map(([k, t]) => `<button data-accion="${k}" class="${accion === k ? 'activa' : ''}">${t}</button>`).join('')}</div><div id="formulario"></div></div>` : ''}`;
  if (accion) pintarFormulario(p.id_pedido);
}

function pintarFormulario(id) {
  const f = {
    confirmar: `<label for="costo">Costo del envío ($)</label><input id="costo" type="number" min="0" step="0.01" placeholder="0.00">
      <p class="nota">El usuario será notificado de que su pedido fue confirmado.</p>
      <div class="pie"><button class="btn-cancelar" data-cancelar>Cancelar</button><button class="btn-conf" data-enviar="confirmar">Confirmar pedido</button></div>`,
    rechazar: `<label for="motivo">Motivo del rechazo</label><textarea id="motivo" rows="3" placeholder="Ej: sin disponibilidad de transporte"></textarea>
      <div class="pie"><button class="btn-cancelar" data-cancelar>Cancelar</button><button class="btn-rech" data-enviar="rechazar">Rechazar pedido</button></div>`,
    reprogramar: `<label for="fecha">Nueva fecha de entrega</label><input id="fecha" type="date">
      <div class="pie"><button class="btn-cancelar" data-cancelar>Cancelar</button><button class="btn-rep" data-enviar="reprogramar">Reprogramar pedido</button></div>`,
  }[accion];
  $('formulario').innerHTML = f;
  $('formulario').dataset.id = id;
}

async function enviar(tipo) {
  const id = Number($('formulario').dataset.id);
  let cuerpo;
  if (tipo === 'confirmar') {
    const v = parseFloat($('costo').value);
    if (Number.isNaN(v) || v < 0) return mensaje('Ingresa un costo de envío válido (número mayor o igual a 0).', 'error');
    cuerpo = { costo_envio: v };
  } else if (tipo === 'rechazar') {
    const m = $('motivo').value.trim();
    if (!m) return mensaje('Escribe el motivo del rechazo.', 'error');
    cuerpo = { motivo_rechazo: m };
  } else {
    const f = $('fecha').value;
    if (!f || f < new Date().toISOString().slice(0, 10)) return mensaje('Elige una fecha de entrega que no sea anterior a hoy.', 'error');
    cuerpo = { fecha_entrega: f };
  }
  try {
    await cambiar(id, tipo, cuerpo);
    mensaje(demo ? 'Hecho (modo demostración).' : 'Hecho.', 'ok');
    pedidos = await listar(); accion = null;
    await verDetalle(id);
  } catch { mensaje('No se pudo completar la acción. Revisa el estado del pedido.', 'error'); }
}

// ---------- Eventos ----------
$('pestanas').addEventListener('click', (e) => {
  const b = e.target.closest('button'); if (!b) return;
  filtro = b.dataset.estado;
  document.querySelectorAll('#pestanas button').forEach((x) => x.classList.toggle('activa', x === b));
  pintarLista();
});
$('lista').addEventListener('click', (e) => { const t = e.target.closest('.tarjeta'); if (t) verDetalle(Number(t.dataset.id)); });
$('detalle').addEventListener('click', (e) => {
  const a = e.target.closest('[data-accion]'), c = e.target.closest('[data-cancelar]'), s = e.target.closest('[data-enviar]');
  if (a) { accion = a.dataset.accion; mensaje(''); document.querySelectorAll('.acciones .botones button').forEach((x) => x.classList.toggle('activa', x === a)); pintarFormulario(seleccionado); }
  if (c) { accion = null; $('formulario').innerHTML = ''; document.querySelectorAll('.acciones .botones button').forEach((x) => x.classList.remove('activa')); }
  if (s) enviar(s.dataset.enviar);
});

(async () => {
  pedidos = await listar();
  if (demo) mensaje('Modo demostración: la API de pedidos aún no responde, se muestran datos de ejemplo.');
  pintarLista();
})();
