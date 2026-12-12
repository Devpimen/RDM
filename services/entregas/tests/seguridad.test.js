process.env.JWT_SECRET = 'secreto_de_prueba';
const jwt = require('jsonwebtoken');
const request = require('supertest');
const app = require('../src/app');
const autorizar = require('../src/middlewares/autorizar');

describe('Token y roles en entregas', () => {
  it('rechaza una petición sin token', async () => {
    const res = await request(app).get('/api/entregas/sesion');
    expect(res.status).toBe(401);
  });

  it('acepta un token válido y devuelve el rol', async () => {
    const token = jwt.sign({ id: 1, rol: 'admin' }, 'secreto_de_prueba');
    const res = await request(app).get('/api/entregas/sesion').set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body.usuario.rol).toBe('admin');
  });

  it('rechaza un token firmado con otro secreto', async () => {
    const token = jwt.sign({ id: 1, rol: 'admin' }, 'otro_secreto');
    const res = await request(app).get('/api/entregas/sesion').set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(401);
  });

  it('autorizar deja pasar solo a los roles indicados', () => {
    const next = jest.fn();
    const res = { status: jest.fn().mockReturnThis(), json: jest.fn() };
    autorizar('admin')({ usuario: { rol: 'usuario' } }, res, next);
    expect(res.status).toHaveBeenCalledWith(403);
    expect(next).not.toHaveBeenCalled();
    autorizar('admin', 'asistente')({ usuario: { rol: 'asistente' } }, res, next);
    expect(next).toHaveBeenCalled();
  });
});
