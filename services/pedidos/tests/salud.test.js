const request = require('supertest');
const app = require('../src/app');

describe('GET /api/pedidos/salud', () => {
  it('responde ok', async () => {
    const res = await request(app).get('/api/pedidos/salud');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ servicio: 'pedidos', estado: 'ok' });
  });
});
