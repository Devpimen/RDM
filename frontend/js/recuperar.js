// Recuperar contraseña: 1) se pide el código por correo, 2) se escribe el código y la clave nueva.
import { pedir } from './api.js';
import { $, aviso } from './util.js';

$('form-correo').addEventListener('submit', async (e) => {
  e.preventDefault();
  try {
    const r = await pedir('/auth/recuperar', { method: 'POST', body: JSON.stringify({ correo: $('correo').value.trim() }) });
    aviso(r.mensaje, 'aviso ok');
    $('form-codigo').hidden = false;
  } catch (err) { aviso(err.message, 'aviso error'); }
});

$('form-codigo').addEventListener('submit', async (e) => {
  e.preventDefault();
  try {
    const r = await pedir('/auth/restablecer', {
      method: 'POST',
      body: JSON.stringify({ correo: $('correo').value.trim(), codigo: $('codigo').value.trim(), clave: $('clave-nueva').value }),
    });
    aviso(r.mensaje, 'aviso ok');
    setTimeout(() => { location.href = '/paginas/login.html'; }, 1500);
  } catch (err) { aviso(err.message, 'aviso error'); }
});
