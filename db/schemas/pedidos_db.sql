-- BASE DEL SERVICIO DE PEDIDOS (alineada con el MR y el diagrama de clases v3).
-- Entre bases no hay claves foráneas: id_usuario e id_admin son datos que vienen del token (JWT).

CREATE TABLE producto (
  id_producto SERIAL PRIMARY KEY,
  nombre      VARCHAR(100) NOT NULL,
  categoria   VARCHAR(50)  NOT NULL,
  precio      NUMERIC(10,2) NOT NULL CHECK (precio >= 0),
  capacidad   VARCHAR(30)
);

CREATE TABLE carrito (
  id_carrito     SERIAL PRIMARY KEY,
  id_usuario     INT NOT NULL,
  fecha_carrito  TIMESTAMPTZ NOT NULL DEFAULT now(),
  estado_carrito VARCHAR(20) NOT NULL DEFAULT 'activo',
  total_carrito  NUMERIC(10,2) NOT NULL DEFAULT 0
);

CREATE TABLE detalle_carrito (
  id_detalle_carrito SERIAL PRIMARY KEY,
  id_carrito         INT NOT NULL REFERENCES carrito(id_carrito) ON DELETE CASCADE,
  id_producto        INT NOT NULL REFERENCES producto(id_producto),
  cantidad           INT NOT NULL CHECK (cantidad > 0),
  precio_unitario    NUMERIC(10,2) NOT NULL CHECK (precio_unitario >= 0),
  subtotal           NUMERIC(10,2) NOT NULL CHECK (subtotal >= 0)
);

CREATE TABLE pedido (
  id_pedido      SERIAL PRIMARY KEY,
  id_usuario     INT NOT NULL,
  id_admin       INT,                                   -- quien lo confirmó o rechazó (vacío mientras está pendiente)
  fecha_pedido   TIMESTAMPTZ NOT NULL DEFAULT now(),
  metodo_pago    VARCHAR(30) NOT NULL DEFAULT 'contra entrega',
  estado_pedido  VARCHAR(20) NOT NULL DEFAULT 'pendiente'
                 CHECK (estado_pedido IN ('pendiente','confirmado','rechazado','cancelado')),
  observaciones  TEXT,                                  -- notas del usuario
  motivo_rechazo TEXT,                                  -- lo escribe el Admin al rechazar
  costo_envio    NUMERIC(10,2) CHECK (costo_envio >= 0),-- lo ingresa el Admin al confirmar
  total_pedido   NUMERIC(10,2) CHECK (total_pedido >= 0)-- suma de subtotales + costo_envio
);

CREATE TABLE detalle_pedido (
  id_detalle_pedido SERIAL PRIMARY KEY,
  id_pedido         INT NOT NULL REFERENCES pedido(id_pedido) ON DELETE CASCADE,
  id_producto       INT NOT NULL REFERENCES producto(id_producto),
  cantidad          INT NOT NULL CHECK (cantidad > 0),
  precio_unitario   NUMERIC(10,2) NOT NULL CHECK (precio_unitario >= 0),
  descuento         NUMERIC(10,2) NOT NULL DEFAULT 0 CHECK (descuento >= 0),
  subtotal          NUMERIC(10,2) NOT NULL CHECK (subtotal >= 0)
);

-- Menú de EJEMPLO: nombres según las fotos de frontend/img/productos/<id_producto>.jpg.
-- LOS PRECIOS SON DE EJEMPLO: reemplázalos por los reales del negocio (y borra las bases con `docker compose down -v`).
INSERT INTO producto (nombre, categoria, precio, capacidad) VALUES
  ('Cóctel de camarón con galletas', 'Cóctel',  7.50, NULL),   -- foto 1.jpg
  ('Combo ceviche con 2 cervezas',   'Combo',  12.00, NULL),   -- foto 2.jpg
  ('Cóctel de camarón en copa',      'Cóctel',  9.00, NULL),   -- foto 3.jpg
  ('Ceviche en vasitos',             'Ceviche', 6.00, NULL);   -- foto 4.jpg

-- Pedidos de EJEMPLO del usuario demo (id_usuario = 1 en auth_db) para probar la gestión.
-- (el pedido 2 ya confirmado: subtotal 15.00 + envío 2.00 = total 17.00)
INSERT INTO pedido (id_usuario, estado_pedido, observaciones, costo_envio, total_pedido, id_admin, motivo_rechazo) VALUES
  (1, 'pendiente',  'Sin picante',                NULL, NULL,  NULL, NULL),
  (1, 'confirmado', NULL,                         2.00, 17.00, 2,    NULL),
  (1, 'rechazado',  NULL,                         NULL, NULL,  2,    'Sin disponibilidad de transporte');
INSERT INTO detalle_pedido (id_pedido, id_producto, cantidad, precio_unitario, descuento, subtotal) VALUES
  (1, 1, 2, 7.50, 0, 15.00),
  (2, 4, 1, 6.00, 0,  6.00),
  (2, 3, 1, 9.00, 0,  9.00),
  (3, 1, 1, 7.50, 0,  7.50);
