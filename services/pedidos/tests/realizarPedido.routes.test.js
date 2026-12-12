// Seguridad y validación de las rutas de "Realizar pedido" (se rechazan antes de llegar a la base).
process.env.JWT_SECRET = 'secreto_de_prueba';
const request = require('supertest');
const jwt = require('jsonwebtoken');
const app = require('../src/app');

const token = (rol) => jwt.sign({ id: 1, rol }, 'secreto_de_prueba');
const con = (rol) => ({ Authorization: `Bearer ${token(rol)}` });

describe('carrito y pedidos del usuario', () => {
  it('el carrito exige token (401)', async () => {
    expect((await request(app).get('/api/pedidos/carrito')).status).toBe(401);
  });
  it('un admin no puede usar el carrito (403)', async () => {
    expect((await request(app).get('/api/pedidos/carrito').set(con('admin'))).status).toBe(403);
  });
  it('agregar con cantidad inválida da 400', async () => {
    const r = await request(app).post('/api/pedidos/carrito/items').set(con('usuario')).send({ id_producto: 1, cantidad: 0 });
    expect(r.status).toBe(400);
  });
  it('realizar pedido sin dirección da 400', async () => {
    const r = await request(app).post('/api/pedidos').set(con('usuario')).send({ observaciones: 'x' });
    expect(r.status).toBe(400);
  });
  it('un admin no puede realizar pedidos (403)', async () => {
    const r = await request(app).post('/api/pedidos').set(con('admin')).send({ direccion: { distrito: 'a', corregimiento: 'b', calle: 'c' } });
    expect(r.status).toBe(403);
  });
  it.each([
    ['distrito inventado', { distrito: 'Atlantis', corregimiento: 'Burunga', calle: 'c' }],
    ['corregimiento de otro distrito', { distrito: 'Chame', corregimiento: 'Burunga', calle: 'c' }],
  ])('rechaza %s (400)', async (_n, direccion) => {
    const r = await request(app).post('/api/pedidos').set(con('usuario')).send({ direccion });
    expect(r.status).toBe(400);
  });
  it('un usuario no entra a la Gestión de pedidos del admin (403)', async () => {
    expect((await request(app).get('/api/pedidos/admin/pedidos').set(con('usuario'))).status).toBe(403);
  });
});
