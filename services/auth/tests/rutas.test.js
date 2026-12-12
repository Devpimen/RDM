// Seguridad de las rutas de auth (sin base de datos: se rechazan antes de llegar al repository).
process.env.JWT_SECRET = 'secreto_de_prueba';
const request = require('supertest');
const jwt = require('jsonwebtoken');
const app = require('../src/app');

const token = (rol) => jwt.sign({ id: 1, rol }, 'secreto_de_prueba');

describe('rutas de auth', () => {
  it('login con datos inválidos responde 400', async () => {
    const r = await request(app).post('/api/auth/login').send({ correo: 'no-es-correo', clave: '' });
    expect(r.status).toBe(400);
  });
  it('GET /usuarios/:id sin token responde 401', async () => {
    expect((await request(app).get('/api/auth/usuarios/1')).status).toBe(401);
  });
  it('GET /usuarios/:id con rol usuario responde 403', async () => {
    const r = await request(app).get('/api/auth/usuarios/1').set('Authorization', `Bearer ${token('usuario')}`);
    expect(r.status).toBe(403);
  });
  it('restablecer exige una clave de al menos 8 caracteres', async () => {
    const r = await request(app).post('/api/auth/restablecer').send({ correo: 'a@b.com', codigo: '123456', clave: 'corta' });
    expect(r.status).toBe(400);
  });
  describe('registro', () => {
    const ok = { nombre: 'Ana', apellido: 'P', fecha_nacimiento: '2000-05-01', telefono: '6000-0000', correo: 'ana@x.com', clave: 'Clave1234' };
    it.each([
      ['clave sin número', { clave: 'soloLetras' }],
      ['clave corta', { clave: 'a1' }],
      ['correo inválido', { correo: 'no-es-correo' }],
      ['fecha futura', { fecha_nacimiento: '2999-01-01' }],
      ['teléfono con letras', { telefono: 'abc' }],
      ['nombre vacío', { nombre: ' ' }],
    ])('rechaza %s con 400 y un mensaje claro', async (_, cambio) => {
      const r = await request(app).post('/api/auth/registro').send({ ...ok, ...cambio });
      expect(r.status).toBe(400);
      expect(r.body.mensaje).toBeTruthy();
    });
  });
});
