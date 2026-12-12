// Login (registro): crea la cuenta de un usuario nuevo y lo deja con la sesión iniciada.
import { pedir } from './api.js';
import { guardarSesion, inicioPorRol } from './sesion.js';
import { $, aviso } from './util.js';

$('fecha').max = new Date().toISOString().slice(0, 10); // no se puede nacer en el futuro

$('form-registro').addEventListener('submit', async (e) => {
  e.preventDefault();
  aviso('');
  if ($('clave').value !== $('clave2').value) return aviso('Las contraseñas no coinciden', 'aviso error');
  if (!/[A-Za-z]/.test($('clave').value) || !/\d/.test($('clave').value)) {
    return aviso('La contraseña debe tener letras y números', 'aviso error');
  }
  try {
    const sesion = await pedir('/auth/registro', {
      method: 'POST',
      body: JSON.stringify({
        nombre: $('nombre').value, apellido: $('apellido').value, fecha_nacimiento: $('fecha').value,
        telefono: $('telefono').value, correo: $('correo').value.trim(), clave: $('clave').value,
      }),
    });
    guardarSesion(sesion);
    location.href = inicioPorRol(sesion.usuario.rol);
  } catch (err) {
    aviso(err.message, 'aviso error');
  }
});
