// Pruebas de las rutas: seguridad y validación (no tocan la base de datos).
process.env.JWT_SECRET = 'secreto_de_prueba';
const jwt = require('jsonwebtoken');
const request = require('supertest');
const app = require('../src/app');

const token = (rol) => jwt.sign({ id: 1, rol }, 'secreto_de_prueba');
const base = '/api/pedidos/admin/pedidos';

describe('Rutas de Gestión de pedidos', () => {
  it('sin token responde 401', async () => {
    expect((await request(app).get(base)).status).toBe(401);
  });

  it('un usuario (no admin) recibe 403', async () => {
    const r = await request(app).get(base).set('Authorization', `Bearer ${token('usuario')}`);
    expect(r.status).toBe(403);
  });

  it('un asistente tampoco puede gestionar pedidos (403)', async () => {
    const r = await request(app).patch(`${base}/13/confirmar`).set('Authorization', `Bearer ${token('asistente')}`).send({ costo_envio: 2 });
    expect(r.status).toBe(403);
  });

  it('confirmar sin costo_envio responde 400', async () => {
    const r = await request(app).patch(`${base}/13/confirmar`).set('Authorization', `Bearer ${token('admin')}`).send({});
    expect(r.status).toBe(400);
  });

  it('rechazar sin motivo responde 400', async () => {
    const r = await request(app).patch(`${base}/13/rechazar`).set('Authorization', `Bearer ${token('admin')}`).send({ motivo_rechazo: '  ' });
    expect(r.status).toBe(400);
  });

  it('reprogramar con fecha mal escrita responde 400', async () => {
    const r = await request(app).patch(`${base}/13/reprogramar`).set('Authorization', `Bearer ${token('admin')}`).send({ fecha_entrega: 'mañana' });
    expect(r.status).toBe(400);
  });

  it('un id que no es número responde 400', async () => {
    const r = await request(app).get(`${base}/abc`).set('Authorization', `Bearer ${token('admin')}`);
    expect(r.status).toBe(400);
  });
});
