// Pruebas del patrón State: no necesitan base de datos ni servidor.
const Pedido = require('../src/models/Pedido');

const manana = () => new Date(Date.now() + 86400000).toISOString().slice(0, 10);
const ayer = () => new Date(Date.now() - 86400000).toISOString().slice(0, 10);

function pedidoEn(estado) {
  const fila = { id_pedido: 13, id_usuario: 5, id_admin: null, estado_pedido: estado, costo_envio: null, total_pedido: null };
  const detalles = [
    { nombre_producto: 'Ceviche', cantidad: 1, precio_unitario: '7.50', subtotal: '7.50' },
    { nombre_producto: 'Cóctel', cantidad: 2, precio_unitario: '6.00', subtotal: '12.00' },
  ];
  return new Pedido(fila, detalles);
}

describe('Estado pendiente', () => {
  it('confirmar fija el costo de envío, calcula el total y pasa a confirmado', () => {
    const p = pedidoEn('pendiente');
    p.confirmar(2);
    expect(p.estado_pedido).toBe('confirmado');
    expect(p.costo_envio).toBe(2);
    expect(p.total_pedido).toBe(21.5); // 7.50 + 12.00 + 2.00
  });

  it('confirmar con costo negativo o no numérico lanza 400 y no cambia el estado', () => {
    const p = pedidoEn('pendiente');
    expect(() => p.confirmar(-1)).toThrow(expect.objectContaining({ status: 400 }));
    expect(() => p.confirmar('2')).toThrow(expect.objectContaining({ status: 400 }));
    expect(p.estado_pedido).toBe('pendiente');
  });

  it('rechazar guarda el motivo y pasa a rechazado', () => {
    const p = pedidoEn('pendiente');
    p.rechazar('  Sin disponibilidad de transporte ');
    expect(p.estado_pedido).toBe('rechazado');
    expect(p.motivo_rechazo).toBe('Sin disponibilidad de transporte');
  });

  it('rechazar sin motivo lanza 400', () => {
    expect(() => pedidoEn('pendiente').rechazar('   ')).toThrow(expect.objectContaining({ status: 400 }));
  });

  it('no se puede reprogramar un pedido pendiente (409)', () => {
    expect(() => pedidoEn('pendiente').reprogramar(manana())).toThrow(expect.objectContaining({ status: 409 }));
  });
});

describe('Estado confirmado', () => {
  it('reprogramar acepta una fecha futura y sigue confirmado', () => {
    const p = pedidoEn('confirmado');
    p.reprogramar(manana());
    expect(p.estado_pedido).toBe('confirmado');
    expect(p.fecha_entrega).toBe(manana());
  });

  it('reprogramar rechaza fechas pasadas o con formato incorrecto (400)', () => {
    const p = pedidoEn('confirmado');
    expect(() => p.reprogramar(ayer())).toThrow(expect.objectContaining({ status: 400 }));
    expect(() => p.reprogramar('17/09/2026')).toThrow(expect.objectContaining({ status: 400 }));
  });

  it('no se puede confirmar ni rechazar otra vez (409)', () => {
    expect(() => pedidoEn('confirmado').confirmar(2)).toThrow(expect.objectContaining({ status: 409 }));
    expect(() => pedidoEn('confirmado').rechazar('x')).toThrow(expect.objectContaining({ status: 409 }));
  });
});

describe('Estados terminales', () => {
  it.each(['rechazado', 'cancelado'])('un pedido %s no permite ninguna acción (409)', (estado) => {
    const p = pedidoEn(estado);
    expect(() => p.confirmar(2)).toThrow(expect.objectContaining({ status: 409 }));
    expect(() => p.rechazar('x')).toThrow(expect.objectContaining({ status: 409 }));
    expect(() => p.reprogramar(manana())).toThrow(expect.objectContaining({ status: 409 }));
    expect(() => p.cancelar()).toThrow(expect.objectContaining({ status: 409 }));
  });

  it('un estado desconocido en la base lanza un error', () => {
    expect(() => pedidoEn('inventado')).toThrow('Estado de pedido desconocido');
  });
});
