// Pruebas del service de auth con repositorios y correo FALSOS (sin base de datos).
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

process.env.JWT_SECRET = 'secreto_de_prueba';
const { crearServicio } = require('../src/services/auth.service');

const hash = bcrypt.hashSync('Demo1234', 4);
const cuentaUsuario = { id: 1, nombre: 'Ana', apellido: 'P', correo: 'ana@x.com', clave_hash: hash, activo: true };
const cuentaAdmin = { id: 2, nombre: 'Admin', apellido: 'D', correo: 'admin@x.com', clave_hash: hash, rol: 'admin', activo: true };

function armar() {
  const correos = [];
  const codigos = [];
  const usuarios = {
    buscarPorCorreo: async (c) => (c === 'ana@x.com' ? cuentaUsuario : null), buscarPorId: async () => null, actualizarClave: jest.fn(),
    crear: jest.fn(async (u) => ({ id: 77, nombre: u.nombre, apellido: u.apellido })),
  };
  const admins = { buscarPorCorreo: async (c) => (c === 'admin@x.com' ? cuentaAdmin : null), actualizarClave: jest.fn() };
  const recuperacion = {
    crear: async (tipo, id, codigo) => codigos.push({ tipo, id, codigo }),
    buscarVigente: async (tipo, id, codigo) => (codigos.some((c) => c.tipo === tipo && c.id === id && c.codigo === codigo) ? { id_recuperacion: 9 } : null),
    marcarUsado: jest.fn(),
  };
  const mailer = { enviar: async (para, asunto, texto) => correos.push({ para, texto }) };
  return { servicio: crearServicio({ usuarios, admins, recuperacion, mailer }), usuarios, admins, correos, codigos };
}

describe('login', () => {
  it('un usuario recibe un token con rol "usuario"', async () => {
    const { servicio } = armar();
    const r = await servicio.login('ana@x.com', 'Demo1234');
    expect(jwt.verify(r.token, 'secreto_de_prueba')).toMatchObject({ id: 1, rol: 'usuario' });
  });
  it('un administrador recibe el rol de su cuenta', async () => {
    const { servicio } = armar();
    const r = await servicio.login('admin@x.com', 'Demo1234');
    expect(r.usuario.rol).toBe('admin');
  });
  it('clave incorrecta y correo inexistente dan el MISMO error 401', async () => {
    const { servicio } = armar();
    await expect(servicio.login('ana@x.com', 'mala')).rejects.toMatchObject({ status: 401, message: 'Correo o contraseña incorrectos' });
    await expect(servicio.login('nadie@x.com', 'Demo1234')).rejects.toMatchObject({ status: 401, message: 'Correo o contraseña incorrectos' });
  });
});

describe('recuperación de contraseña', () => {
  it('envía un código de 6 dígitos y permite cambiar la clave una vez', async () => {
    const { servicio, correos, codigos, usuarios } = armar();
    await servicio.solicitarRecuperacion('ana@x.com');
    expect(correos).toHaveLength(1);
    expect(codigos[0].codigo).toMatch(/^\d{6}$/);
    await servicio.restablecerClave('ana@x.com', codigos[0].codigo, 'ClaveNueva1');
    expect(usuarios.actualizarClave).toHaveBeenCalledTimes(1);
  });
  it('con un correo inexistente responde igual y no envía nada', async () => {
    const { servicio, correos } = armar();
    const r = await servicio.solicitarRecuperacion('nadie@x.com');
    expect(r.mensaje).toMatch(/Si el correo/);
    expect(correos).toHaveLength(0);
  });
  it('un código incorrecto da 400', async () => {
    const { servicio } = armar();
    await expect(servicio.restablecerClave('ana@x.com', '000000', 'ClaveNueva1')).rejects.toMatchObject({ status: 400 });
  });
});

describe('registro', () => {
  const datos = { nombre: ' Luis ', apellido: 'R', fecha_nacimiento: '2000-05-01', telefono: '6000-0000', correo: 'nuevo@x.com', clave: 'Clave1234' };

  it('crea una cuenta con rol "usuario", guarda solo el hash y devuelve la sesión iniciada', async () => {
    const { servicio, usuarios } = armar();
    const r = await servicio.registrar(datos);
    const guardado = usuarios.crear.mock.calls[0][0];
    expect(guardado.clave_hash).not.toBe('Clave1234');
    expect(await bcrypt.compare('Clave1234', guardado.clave_hash)).toBe(true);
    expect(guardado.nombre).toBe('Luis');
    expect(jwt.verify(r.token, 'secreto_de_prueba')).toMatchObject({ id: 77, rol: 'usuario' });
  });
  it('un correo ya registrado (usuario o administrador) da 409', async () => {
    const { servicio } = armar();
    await expect(servicio.registrar({ ...datos, correo: 'ana@x.com' })).rejects.toMatchObject({ status: 409 });
    await expect(servicio.registrar({ ...datos, correo: 'admin@x.com' })).rejects.toMatchObject({ status: 409 });
  });
  it('si dos registros con el mismo correo chocan en la base (23505), también da 409', async () => {
    const { servicio, usuarios } = armar();
    usuarios.crear.mockRejectedValueOnce(Object.assign(new Error('duplicado'), { code: '23505' }));
    await expect(servicio.registrar(datos)).rejects.toMatchObject({ status: 409 });
  });
});
