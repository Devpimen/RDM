// Pruebas del servicio con un repositorio y clientes FALSOS (sin base de datos ni red).
const { crearServicio } = require('../src/services/gestionPedidos.service');

const manana = () => new Date(Date.now() + 86400000).toISOString().slice(0, 10);

function armar({ estado = 'pendiente', guardado = true } = {}) {
  const repo = {
    listar: jest.fn().mockResolvedValue([{ id_pedido: 13, id_usuario: 5, estado_pedido: estado, fecha_pedido: new Date('2026-09-17T15:00:00Z') }]),
    obtener: jest.fn().mockResolvedValue({ id_pedido: 13, id_usuario: 5, estado_pedido: estado, costo_envio: null, total_pedido: null }),
    detallesDe: jest.fn().mockResolvedValue([{ nombre_producto: 'Ceviche', cantidad: 2, precio_unitario: '7.50', subtotal: '15.00' }]),
    guardarCambio: jest.fn().mockResolvedValue(guardado),
  };
  const usuarios = { obtenerUsuario: jest.fn().mockResolvedValue({ nombre: 'Amilkar', apellido: 'Niño', correo: 'a@b.c', telefono: '6666-6666' }) };
  const entregas = {
    obtenerEntrega: jest.fn().mockResolvedValue({ fecha_entrega: '2026-09-19', distrito: 'La Chorrera', corregimiento: 'Barrio Balboa', calle: 'Calle 27A', casa: '12' }),
    reprogramarEntrega: jest.fn().mockResolvedValue(),
    activarEntrega: jest.fn().mockResolvedValue(),
    cancelarEntrega: jest.fn().mockResolvedValue(),
  };
  return { repo, usuarios, entregas, servicio: crearServicio({ repo, usuarios, entregas }) };
}

describe('Servicio de Gestión de pedidos', () => {
  it('obtenerPedidos agrega el nombre del usuario', async () => {
    const { servicio } = armar();
    const lista = await servicio.obtenerPedidos('tok');
    expect(lista[0]).toMatchObject({ id_pedido: 13, nombre: 'Amilkar', apellido: 'Niño', fecha_pedido: '2026-09-17' });
  });

  it('si auth-service no responde, usa "Usuario #id"', async () => {
    const { servicio, usuarios } = armar();
    usuarios.obtenerUsuario.mockResolvedValue(null);
    expect((await servicio.obtenerPedidos('tok'))[0].nombre).toBe('Usuario #5');
  });

  it('verDetallePedido junta pedido, usuario y dirección', async () => {
    const { servicio } = armar();
    const d = await servicio.verDetallePedido(13, 'tok');
    expect(d.usuario.nombre).toBe('Amilkar');
    expect(d.direccion.calle).toBe('Calle 27A');
    expect(d.detalles).toHaveLength(1);
  });

  it('un pedido inexistente da 404', async () => {
    const { servicio, repo } = armar();
    repo.obtener.mockResolvedValue(null);
    await expect(servicio.verDetallePedido(99, 'tok')).rejects.toMatchObject({ status: 404 });
  });

  it('confirmarPedido guarda el cambio con el id del admin y el estado anterior', async () => {
    const { servicio, repo } = armar();
    const r = await servicio.confirmarPedido(13, 1, 2);
    expect(r).toMatchObject({ estado_pedido: 'confirmado', costo_envio: 2, total_pedido: 17 });
    expect(repo.guardarCambio).toHaveBeenCalledWith(expect.objectContaining({ id_admin: 1, estado_pedido: 'confirmado' }), 'pendiente');
  });

  it('si otro admin ya cambió el pedido, responde 409', async () => {
    const { servicio } = armar({ guardado: false });
    await expect(servicio.confirmarPedido(13, 1, 2)).rejects.toMatchObject({ status: 409 });
  });

  it('una acción no permitida no llega a guardar nada', async () => {
    const { servicio, repo } = armar({ estado: 'rechazado' });
    await expect(servicio.confirmarPedido(13, 1, 2)).rejects.toMatchObject({ status: 409 });
    expect(repo.guardarCambio).not.toHaveBeenCalled();
  });

  it('reprogramarPedido valida y manda la fecha a entregas-service', async () => {
    const { servicio, entregas } = armar({ estado: 'confirmado' });
    await servicio.reprogramarPedido(13, manana(), 'tok');
    expect(entregas.reprogramarEntrega).toHaveBeenCalledWith(13, manana(), 'tok');
  });

  it('reprogramar un pedido pendiente da 409 y no llama a entregas', async () => {
    const { servicio, entregas } = armar({ estado: 'pendiente' });
    await expect(servicio.reprogramarPedido(13, manana(), 'tok')).rejects.toMatchObject({ status: 409 });
    expect(entregas.reprogramarEntrega).not.toHaveBeenCalled();
  });
});
