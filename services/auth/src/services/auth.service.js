// Capa SERVICE de auth: reglas de Login, consulta de usuarios y recuperación de contraseña.
// crearServicio recibe sus dependencias para poder probarlo sin base de datos ni correo.
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const ErrorNegocio = require('../errors/ErrorNegocio');
const { jwtSecret } = require('../config/env');
const usuariosReal = require('../repositories/usuario.repository');
const adminsReal = require('../repositories/administradores.repository');
const recuperacionReal = require('../repositories/recuperacion.repository');
const mailerReal = require('../mail/mailer');

const MINUTOS_CODIGO = 15;

function crearServicio({ usuarios = usuariosReal, admins = adminsReal, recuperacion = recuperacionReal, mailer = mailerReal } = {}) {
  // Token de acceso (JWT) con el id, el rol y el nombre; vence a las 8 horas.
  function sesionDe(cuenta) {
    const token = jwt.sign({ id: cuenta.id, rol: cuenta.rol, nombre: cuenta.nombre }, jwtSecret, { expiresIn: '8h' });
    return { token, usuario: { id: cuenta.id, nombre: cuenta.nombre, apellido: cuenta.apellido, rol: cuenta.rol } };
  }

  // Busca el correo primero en usuario y luego en administradores (el rol decide el tipo de cuenta).
  async function buscarCuenta(correo) {
    const u = await usuarios.buscarPorCorreo(correo);
    if (u) return { ...u, rol: 'usuario', tipo: 'usuario' };
    const a = await admins.buscarPorCorreo(correo);
    if (a) return { ...a, tipo: 'admin' }; // a.rol es 'admin' o 'asistente'
    return null;
  }

  // Login: devuelve el token de acceso (patrón Access Token). El mensaje de error es el mismo
  // para correo inexistente y clave incorrecta, para no revelar qué correos están registrados.
  async function login(correo, clave) {
    const cuenta = await buscarCuenta(correo);
    const ok = cuenta && cuenta.activo && (await bcrypt.compare(clave, cuenta.clave_hash));
    if (!ok) throw new ErrorNegocio('Correo o contraseña incorrectos', 401);
    return sesionDe(cuenta);
  }

  // Registro de un usuario nuevo (rol "usuario"). Las cuentas de Admin y Asistente NO se crean desde aquí.
  // Responde igual que el login: el usuario queda con sesión iniciada.
  async function registrar(datos) {
    const correo = datos.correo.trim();
    if (await buscarCuenta(correo)) throw new ErrorNegocio('Ese correo ya está registrado', 409);
    const clave_hash = await bcrypt.hash(datos.clave, 10);
    let creado;
    try {
      creado = await usuarios.crear({
        nombre: datos.nombre.trim(), apellido: datos.apellido.trim(), fecha_nacimiento: datos.fecha_nacimiento,
        telefono: datos.telefono.trim(), correo, clave_hash,
      });
    } catch (e) {
      // Dos registros simultáneos con el mismo correo: el segundo cae aquí (restricción UNIQUE de la base).
      if (e.code === '23505') throw new ErrorNegocio('Ese correo ya está registrado', 409);
      throw e;
    }
    return sesionDe({ ...creado, rol: 'usuario' });
  }

  // Contrato con pedidos-service: datos del usuario (nunca la clave).
  async function obtenerUsuario(id) {
    const u = await usuarios.buscarPorId(id);
    if (!u) throw new ErrorNegocio('El usuario no existe', 404);
    return u;
  }

  // Olvidó su contraseña: genera un código de 6 dígitos y lo envía por correo.
  // Siempre responde igual, exista o no el correo.
  async function solicitarRecuperacion(correo) {
    const cuenta = await buscarCuenta(correo);
    if (cuenta && cuenta.activo) {
      const codigo = String(crypto.randomInt(0, 1000000)).padStart(6, '0');
      await recuperacion.crear(cuenta.tipo, cuenta.id, codigo, MINUTOS_CODIGO);
      await mailer.enviar(cuenta.correo, 'Código para recuperar tu contraseña',
        `Tu código es ${codigo}. Vence en ${MINUTOS_CODIGO} minutos.`);
    }
    return { mensaje: 'Si el correo está registrado, te enviamos un código de 6 dígitos.' };
  }

  async function restablecerClave(correo, codigo, claveNueva) {
    const cuenta = await buscarCuenta(correo);
    const fila = cuenta && (await recuperacion.buscarVigente(cuenta.tipo, cuenta.id, codigo));
    if (!fila) throw new ErrorNegocio('Código inválido o vencido', 400);
    const hash = await bcrypt.hash(claveNueva, 10);
    await (cuenta.tipo === 'usuario' ? usuarios : admins).actualizarClave(cuenta.id, hash);
    await recuperacion.marcarUsado(fila.id_recuperacion);
    return { mensaje: 'Contraseña actualizada. Ya puedes iniciar sesión.' };
  }

  return { login, registrar, obtenerUsuario, solicitarRecuperacion, restablecerClave };
}

module.exports = { crearServicio, ...crearServicio() };
