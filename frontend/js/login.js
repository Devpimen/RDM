// Caso de uso: Login. Pide el token a auth-service y manda a cada rol a su pantalla.
import { pedir } from './api.js';
import { guardarSesion, inicioPorRol, usuarioActual } from './sesion.js';
import { $, aviso } from './util.js';

const ya = usuarioActual();
if (ya && localStorage.getItem('token')) location.href = inicioPorRol(ya.rol);

$('form-login').addEventListener('submit', async (e) => {
  e.preventDefault();
  aviso('');
  try {
    const sesion = await pedir('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ correo: $('correo').value.trim(), clave: $('clave').value }),
    });
    guardarSesion(sesion);
    location.href = inicioPorRol(sesion.usuario.rol);
  } catch (err) {
    aviso(err.message, 'aviso error');
  }
});
