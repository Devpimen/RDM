// Funciones pequeñas compartidas por las pantallas.
// Campos numéricos: no dejan escribir e, E, + ni -; los marcados data-entero tampoco . ni ,
// (el navegador deja escribir la "e" en un input number por ser notación científica).
document.addEventListener('keydown', (ev) => {
  const el = ev.target;
  if (!(el instanceof HTMLInputElement) || el.type !== 'number' || ev.ctrlKey || ev.metaKey) return;
  const prohibidas = el.hasAttribute('data-entero') ? ['e', 'E', '+', '-', '.', ','] : ['e', 'E', '+', '-'];
  if (prohibidas.includes(ev.key)) ev.preventDefault();
});
document.addEventListener('input', (ev) => { // por si pegan texto: se dejan solo los números
  const el = ev.target;
  if (!(el instanceof HTMLInputElement) || el.type !== 'number' || !el.hasAttribute('data-entero')) return;
  if (el.value !== '' && !/^\d+$/.test(el.value)) el.value = el.value.replace(/\D/g, '');
});
export const $ = (id) => document.getElementById(id);
// Escapa texto antes de ponerlo en innerHTML (evita inyección de HTML/JS).
export const esc = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const dinero = (n) => (n == null ? '—' : `$${Number(n).toFixed(2)}`);
// Fechas con hora (ISO con T) se muestran en la hora local del navegador; las que son solo día (AAAA-MM-DD) tal cual.
export const fecha = (f) => {
  if (!f) return '—';
  const t = String(f);
  return t.includes('T') ? new Date(t).toLocaleDateString('es-PA') : t.slice(0, 10);
};
export function aviso(texto, clase = 'aviso') {
  const caja = $('mensaje');
  if (caja) caja.innerHTML = texto ? `<div class="aviso ${clase}">${esc(texto)}</div>` : '';
}
