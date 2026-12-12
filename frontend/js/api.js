// Único lugar del frontend donde se hacen peticiones a la API.
// Si hay sesión, agrega el token en la cabecera Authorization.
// Si la API responde un error, lanza Error(mensaje del servidor) con .status (401, 403, 404, 409...).
export async function pedir(ruta, opciones = {}) {
  const token = localStorage.getItem('token');
  const cabeceras = { 'Content-Type': 'application/json' };
  if (token) cabeceras.Authorization = `Bearer ${token}`;
  const respuesta = await fetch(`/api${ruta}`, { ...opciones, headers: cabeceras });
  let datos = null;
  try { datos = await respuesta.json(); } catch { /* respuesta sin cuerpo */ }
  if (!respuesta.ok) {
    // Token vencido o inválido: se limpia la sesión y se vuelve al login (salvo en el propio login).
    if (respuesta.status === 401 && token && !ruta.startsWith('/auth/')) {
      localStorage.removeItem('token');
      localStorage.removeItem('usuario');
      location.href = '/paginas/login.html';
    }
    const error = new Error((datos && datos.mensaje) || `Error ${respuesta.status}`);
    error.status = respuesta.status;
    throw error;
  }
  return datos;
}
