# Contratos entre servicios (lo que cada servicio debe ofrecer a pedidos-service)

> **Estado en la v4:** estos contratos ya están implementados en `auth-service` y `entregas-service`.

`pedidos-service` no tiene los datos del usuario ni la dirección (cada servicio tiene su propia base).
Para la pantalla de Gestión de pedidos necesita estas rutas en los otros servicios. Todas reciben el token del Admin
en `Authorization: Bearer <token>` y deben aceptar los roles `admin` y `asistente`.

## auth-service (Amilkar)
`GET /api/auth/usuarios/:id` → `200 { "id_usuario": 5, "nombre": "Amilkar", "apellido": "Niño", "correo": "...", "telefono": "6666-6666" }`
(nunca devolver `clave_hash`). Si no existe: `404`.

## entregas-service (Jhoanis)
`GET /api/entregas/por-pedido/:id_pedido` → `200 { "fecha_entrega": "2026-09-19", "estado_entrega": "...", "distrito": "...", "corregimiento": "...", "calle": "...", "casa": "..." }`. Si no existe: `404`.

`PATCH /api/entregas/por-pedido/:id_pedido/reprogramar` con cuerpo `{ "fecha_entrega": "2026-09-25" }` → `200`. Cambia `fecha_entrega` en la tabla `entregas`.

Mientras estas rutas no existan, pedidos-service sigue funcionando: muestra "Usuario #id" y deja la dirección vacía,
pero **reprogramar responde 502** (no puede guardar la fecha sin entregas-service).
