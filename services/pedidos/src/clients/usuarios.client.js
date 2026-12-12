// Cliente REST hacia auth-service. pedidos_db NO tiene los datos del usuario (cada servicio tiene su base),
// así que se los pedimos a auth-service. Reenviamos el token del Admin para que auth-service lo autorice.
// Si auth-service no responde, devolvemos null y la pantalla muestra "Usuario #id" (el sistema no se cae).
const { authUrl } = require('../config/env');

async function obtenerUsuario(idUsuario, token) {
  try {
    const r = await fetch(`${authUrl}/api/auth/usuarios/${idUsuario}`, {
      headers: { Authorization: `Bearer ${token}` },
      signal: AbortSignal.timeout(3000),
    });
    return r.ok ? await r.json() : null;
  } catch {
    return null;
  }
}

module.exports = { obtenerUsuario };
