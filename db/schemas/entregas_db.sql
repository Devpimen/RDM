-- BASE DEL SERVICIO DE ENTREGAS (alineada con el MR). id_pedido e id_admin vienen de otros servicios
-- (sin clave foránea entre bases). La dirección de entrega vive aquí: distrito, corregimiento, calle y casa.
-- Importante para el equipo: la fila de entrega debe existir desde que el usuario realiza el pedido
-- (ahí se guarda su dirección). Los estados de la entrega los define quien gestiona Entregas.

CREATE TABLE entregas (
  id_entrega     SERIAL PRIMARY KEY,
  id_pedido      INT NOT NULL UNIQUE,
  id_admin       INT,
  id_usuario     INT,                       -- dueño del pedido (viene del token al crear la entrega)
  fecha_entrega  TIMESTAMPTZ,
  estado_entrega VARCHAR(20) NOT NULL DEFAULT 'por_confirmar',   -- por_confirmar = el Admin aún no confirmó el pedido (no aparece en Entregas)
  observaciones  TEXT,
  distrito       VARCHAR(60) NOT NULL,
  corregimiento  VARCHAR(60) NOT NULL,
  calle          VARCHAR(100) NOT NULL,
  casa           VARCHAR(30)
);

-- Entregas de EJEMPLO de los 3 pedidos de ejemplo (1 pendiente, 2 confirmado, 3 rechazado).
INSERT INTO entregas (id_pedido, id_admin, id_usuario, fecha_entrega, estado_entrega, distrito, corregimiento, calle, casa) VALUES
  (1, NULL, 1, NULL,                     'por_confirmar', 'La Chorrera', 'Barrio Balboa', 'Calle 27A', '12'),
  (2, 2,    1, now() + interval '1 day', 'pendiente',     'La Chorrera', 'Barrio Balboa', 'Calle 27A', '12'),
  (3, 2,    1, NULL,                     'cancelada',     'La Chorrera', 'Barrio Balboa', 'Calle 27A', '12');
