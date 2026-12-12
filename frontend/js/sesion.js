// Sesión del navegador: guarda el token y los datos del usuario que inició sesión.
export function guardarSesion({ token, usuario }) {
  localStorage.setItem('token', token);
  localStorage.setItem('usuario', JSON.stringify(usuario));
}

export function usuarioActual() {
  try { return JSON.parse(localStorage.getItem('usuario')); } catch { return null; }
}

export function cerrarSesion() {
  localStorage.removeItem('token');
  localStorage.removeItem('usuario');
  location.href = '/paginas/login.html';
}

// A qué pantalla va cada rol después de iniciar sesión.
export function inicioPorRol(rol) {
  return rol === 'usuario' ? '/paginas/catalogo.html' : '/paginas/admin/menu.html';
}

// Cada pantalla protegida la llama al cargar: si no hay sesión o el rol no corresponde, vuelve al login.
// El servidor vuelve a comprobar el rol en cada petición; esto solo evita mostrar pantallas que no corresponden.
export function proteger(...roles) {
  const u = usuarioActual();
  if (!u || !localStorage.getItem('token') || !roles.includes(u.rol)) {
    location.href = '/paginas/login.html';
    throw new Error('Sin sesión');
  }
  const salir = document.getElementById('salir');
  if (salir) salir.addEventListener('click', (e) => { e.preventDefault(); cerrarSesion(); });
  const nombre = document.getElementById('nombre-usuario');
  if (nombre) nombre.textContent = `${u.nombre} ${u.apellido || ''}`.trim();
  return u;
}
