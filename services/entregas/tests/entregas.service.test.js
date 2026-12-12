// Reglas de Gestión de entregas con un repository FALSO (sin base de datos).
const ErrorNegocio = require('../src/errors/ErrorNegocio');
const { crearServicio } = require('../src/services/entregas.service');

function armar(estadoActual = 'pendiente') {
  const fila = { id_entrega: 1, id_pedido: 7, id_usuario: 5, estado_entrega: estadoActual };
  const repo = {
    listar: async () => [fila],
    porPedido: async (id) => (id === 7 ? fila : null),
    porId: async (id) => (id === 1 ? fila : null),
    crear: async (e) => ({ ...e, id_entrega: 2 }),
    reprogramar: jest.fn(async () => ({ ...fila })),
    cambiarEstado: jest.fn(async (id, nuevo) => ({ ...fila, estado_entrega: nuevo })),
  };
  return { servicio: crearServicio({ repo }), repo };
}

describe('cambiar estado de la entrega', () => {
  it('pendiente → en_camino → entregada es válido', async () => {
    const { servicio } = armar('pendiente');
    expect((await servicio.cambiarEstado(1, 'en_camino', 1)).estado_entrega).toBe('en_camino');
    const otro = armar('en_camino');
    expect((await otro.servicio.cambiarEstado(1, 'entregada', 1)).estado_entrega).toBe('entregada');
  });
  it('saltarse un estado da 409', async () => {
    const { servicio } = armar('pendiente');
    await expect(servicio.cambiarEstado(1, 'entregada', 1)).rejects.toMatchObject({ status: 409 });
  });
  it('una entrega entregada o cancelada no cambia más (409)', async () => {
    for (const e of ['entregada', 'cancelada']) {
      const { servicio } = armar(e);
      await expect(servicio.cambiarEstado(1, 'en_camino', 1)).rejects.toBeInstanceOf(ErrorNegocio);
    }
  });
  it('si otro admin cambió el estado a la vez, da 409', async () => {
    const { servicio, repo } = armar('pendiente');
    repo.cambiarEstado.mockResolvedValueOnce(null);
    await expect(servicio.cambiarEstado(1, 'en_camino', 1)).rejects.toMatchObject({ status: 409 });
  });
  it('una entrega inexistente da 404', async () => {
    const { servicio } = armar();
    await expect(servicio.cambiarEstado(99, 'en_camino', 1)).rejects.toMatchObject({ status: 404 });
  });
});

describe('reprogramar y crear', () => {
  it('no permite una fecha anterior a hoy (400)', async () => {
    const { servicio } = armar();
    await expect(servicio.reprogramar(7, '2020-01-01', 1)).rejects.toMatchObject({ status: 400 });
  });
  it('no reprograma una entrega entregada (409)', async () => {
    const { servicio } = armar('entregada');
    await expect(servicio.reprogramar(7, '2099-01-01', 1)).rejects.toMatchObject({ status: 409 });
  });
  it('reprograma una entrega pendiente', async () => {
    const { servicio, repo } = armar();
    await servicio.reprogramar(7, '2099-01-01', 1);
    expect(repo.reprogramar).toHaveBeenCalledWith(7, '2099-01-01', 1);
  });
  it('no crea dos entregas para el mismo pedido (409)', async () => {
    const { servicio } = armar();
    await expect(servicio.crear({ id_pedido: 7 })).rejects.toMatchObject({ status: 409 });
  });
  it('rechaza un estado inválido en el filtro (400)', () => {
    const { servicio } = armar();
    expect(() => servicio.listar('volando')).toThrow(ErrorNegocio);
  });
});

describe('entrega por confirmar (el pedido aún no lo confirma el Admin)', () => {
  it('no se puede cambiar su estado a mano (409)', async () => {
    const { servicio } = armar('por_confirmar');
    await expect(servicio.cambiarEstado(1, 'en_camino', 1)).rejects.toMatchObject({ status: 409 });
  });
  it('no se puede filtrar por el estado por_confirmar (400)', () => {
    const { servicio } = armar();
    expect(() => servicio.listar('por_confirmar')).toThrow(expect.objectContaining({ status: 400 }));
  });
  it('activar la pasa a pendiente; si ya estaba pendiente no hace nada', async () => {
    const a = armar('por_confirmar');
    expect((await a.servicio.activar(7, 2)).estado_entrega).toBe('pendiente');
    const b = armar('pendiente');
    await b.servicio.activar(7, 2);
    expect(b.repo.cambiarEstado).not.toHaveBeenCalled();
  });
  it('cancelar por pedido: el dueño sí, otro usuario no (404), un Admin sí', async () => {
    const { servicio } = armar('por_confirmar');
    expect((await servicio.cancelarPorPedido(7, { id: 5, rol: 'usuario' })).estado_entrega).toBe('cancelada');
    await expect(servicio.cancelarPorPedido(7, { id: 99, rol: 'usuario' })).rejects.toMatchObject({ status: 404 });
    expect((await servicio.cancelarPorPedido(7, { id: 2, rol: 'admin' })).estado_entrega).toBe('cancelada');
  });
  it('no se cancela una entrega en camino o entregada (409)', async () => {
    const { servicio } = armar('en_camino');
    await expect(servicio.cancelarPorPedido(7, { id: 2, rol: 'admin' })).rejects.toMatchObject({ status: 409 });
  });
});
