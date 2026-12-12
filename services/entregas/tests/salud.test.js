const request = require('supertest');
const app = require('../src/app');

describe('GET /api/entregas/salud', () => {
  it('responde ok', async () => {
    const res = await request(app).get('/api/entregas/salud');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ servicio: 'entregas', estado: 'ok' });
  });
});
