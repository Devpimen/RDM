# Guía de ejecución — Rancho del Marisco (v4)

## 1. Qué necesitas

- **Docker** y **Docker Compose v2** (el comando `docker compose`). Nada más: no hace falta instalar Node ni PostgreSQL.
- Los puertos **8080** (aplicación) y **8025** (bandeja de correos de prueba) libres.

## 2. Ejecutar la aplicación

Desde la carpeta del proyecto (donde está `docker-compose.yml`):

```bash
cp .env.example .env
# edita .env y cambia POSTGRES_PASSWORD y JWT_SECRET (cualquier texto largo)
docker compose up --build
```

Espera a que termine de construir. Cuando los contenedores estén sanos, abre **http://localhost:8080**.
En la primera pantalla los tres servicios (auth, pedidos, entregas) deben decir **ok**.

Otros comandos útiles:

| Para…                                                                     | Comando                                  |
| -------------------------------------------------------------------------- | ---------------------------------------- |
| Dejarlo corriendo en segundo plano                                         | `docker compose up -d --build`         |
| Ver el estado de los contenedores                                          | `docker compose ps`                    |
| Ver los registros de un servicio                                           | `docker compose logs -f pedidos`       |
| Apagar                                                                     | `docker compose down`                  |
| Apagar y **borrar las bases** (volver a cargar los datos de ejemplo) | `docker compose down -v`               |
| Reconstruir solo un servicio tras cambiar su código                       | `docker compose up -d --build pedidos` |
| Reconstruir el frontend (el gateway copia `frontend/` al construirse)    | `docker compose up -d --build gateway` |

> Los archivos `db/schemas/*.sql` solo se ejecutan **la primera vez** que se crea el volumen de la base.
> Si cambias una tabla, usa `docker compose down -v` y vuelve a levantar.

## 3. Cuentas de prueba (contraseña de las tres: `Demo1234`)

| Rol       | Correo                     | Pantallas                       |
| --------- | -------------------------- | ------------------------------- |
| usuario   | usuario.demo@rancho.test   | Catálogo, carrito, mis pedidos |
| admin     | admin.demo@rancho.test     | Menú, Pedidos, Entregas        |
| asistente | asistente.demo@rancho.test | Menú y Entregas                |

## 4. Recorrido completo para probar todo

1. Entra a http://localhost:8080/paginas/login.html. Puedes usar la cuenta **usuario.demo@rancho.test** o pulsar **Crear una cuenta** para registrarte (nombre, apellido, fecha de nacimiento, teléfono, correo y contraseña de 8 caracteres o más con letras y números): al registrarte quedas con la sesión iniciada.
2. **Catálogo:** agrega un ceviche (cantidad 2) y un cóctel.
3. **Carrito:** cambia cantidades, quita un producto, escribe la dirección de entrega y pulsa **Realizar pedido**.
   El pedido queda *pendiente* y `pedidos-service` crea la entrega en `entregas-service` (llamada REST con tu token).
4. **Mis pedidos:** verás el pedido pendiente. Sal con **Salir**.
5. Entra con **admin.demo@rancho.test** → **Pedidos**. Abre el pedido nuevo y pulsa **Confirmar pedido** con un costo de envío
   (por ejemplo 2.50). El total = subtotal + envío. También puedes **Rechazar** (con motivo).
6. En un pedido *confirmado* usa **Reprogramar** y elige una fecha: se guarda en `entregas-service`.
7. Ve a **Entregas** y avanza el estado: *pendiente → en camino → entregada* (o *cancelada*).
8. Vuelve como usuario: en **Mis pedidos** verás el pedido confirmado con envío y total; un pedido *pendiente* o *confirmado* se puede **cancelar**.
9. **Recuperar contraseña:** en el login pulsa «¿Olvidaste tu contraseña?», escribe tu correo, abre http://localhost:8025,
   copia el código de 6 dígitos y escribe la contraseña nueva.

## 5. Reglas que verás en funcionamiento

- **Estados del pedido** (patrón State): `pendiente → confirmado | rechazado | cancelado`; `confirmado → reprogramar | cancelado`;
  `rechazado` y `cancelado` son finales (cualquier otra acción responde 409).
- **Cuentas nuevas:** quien se registra siempre queda con rol `usuario`; el rol nunca viene de lo que escribe la persona. La contraseña se guarda cifrada (bcrypt) y el correo no se puede repetir.
- **Roles:** cada ruta de la API comprueba el rol del token (un usuario no puede usar rutas del admin → 403; sin token → 401).
- **Cambios simultáneos:** si dos admins editan el mismo pedido a la vez, el segundo recibe 409 en lugar de pisar el cambio.
- **Realizar pedido es atómico:** si `entregas-service` no responde, el pedido se revierte completo (ROLLBACK) y responde 502.
- Si `auth-service` no responde, el detalle del pedido sigue funcionando y muestra «Usuario #id».

## 6. Imágenes y menú de los productos

Las fotos ya están incluidas en `frontend/img/productos/`, una por producto con el **id del producto** como nombre:

| Archivo   | Producto de ejemplo (`id_producto`) |
| --------- | ------------------------------------- |
| `1.jpg` | Cóctel de camarón con galletas      |
| `2.jpg` | Combo ceviche con 2 cervezas          |
| `3.jpg` | Cóctel de camarón en copa           |
| `4.jpg` | Ceviche en vasitos                    |

Si un producto no tiene foto se muestra `img/sin-imagen.svg`. Para cambiar o agregar fotos, reemplaza el archivo
y ejecuta `docker compose up -d --build gateway`.

**Los precios del menú son de ejemplo.** Para poner el menú real edita los `INSERT INTO producto` de `db/schemas/pedidos_db.sql`
(el id se asigna en orden, así que el primero es `1.jpg`) y reinicia las bases con `docker compose down -v`.

## 7. API (resumen)

Todas las rutas pasan por el gateway: `http://localhost:8080/api/...`. Con token: `Authorization: Bearer <token>`.

| Método y ruta                                                                                    | Rol              | Qué hace                                                                                       |
| ------------------------------------------------------------------------------------------------- | ---------------- | ----------------------------------------------------------------------------------------------- |
| `POST /api/auth/login`                                                                          | público         | Devuelve `{ token, usuario }`                                                                 |
| `POST /api/auth/registro`                                                                       | público         | Crea una cuenta de usuario nueva y devuelve `{ token, usuario }` (409 si el correo ya existe) |
| `POST /api/auth/recuperar` · `POST /api/auth/restablecer`                                    | público         | Código por correo y cambio de contraseña                                                      |
| `GET /api/auth/usuarios/:id`                                                                    | admin, asistente | Datos de un usuario (lo usa `pedidos`)                                                        |
| `GET /api/pedidos/catalogo`                                                                     | público         | Productos                                                                                       |
| `GET /api/pedidos/carrito` · `POST …/carrito/items` · `PUT …/carrito/items/:idProducto` | usuario          | Carrito                                                                                         |
| `POST /api/pedidos/` · `GET /api/pedidos/mis-pedidos` · `PATCH /api/pedidos/:id/cancelar` | usuario          | Realizar, ver y cancelar pedidos                                                                |
| `GET /api/pedidos/admin/pedidos` · `GET …/:id`                                              | admin            | Lista y detalle                                                                                 |
| `PATCH /api/pedidos/admin/pedidos/:id/confirmar` · `/rechazar` · `/reprogramar`           | admin            | Gestión de pedidos                                                                             |
| `POST /api/entregas/`                                                                           | usuario          | Crea la entrega con la dirección (la llama `pedidos`)                                        |
| `GET /api/entregas/` · `PATCH /api/entregas/:id/estado`                                      | admin, asistente | Gestión de entregas                                                                            |
| `GET/PATCH /api/entregas/por-pedido/:id[/reprogramar]`                                          | admin, asistente | Contrato con `pedidos`                                                                        |

Prueba rápida con curl:

```bash
TOKEN=$(curl -s -X POST localhost:8080/api/auth/login -H 'Content-Type: application/json' \
  -d '{"correo":"admin.demo@rancho.test","clave":"Demo1234"}' | python3 -c 'import sys,json;print(json.load(sys.stdin)["token"])')
curl -s -H "Authorization: Bearer $TOKEN" localhost:8080/api/pedidos/admin/pedidos
```

## 8. Arquitectura

Navegador → **Gateway Nginx :8080** (sirve `frontend/` y enruta `/api/auth`, `/api/pedidos`, `/api/entregas`) →
**auth :3001**, **pedidos :3002**, **entregas :3003** → **PostgreSQL 16** con `auth_db`, `pedidos_db`, `entregas_db`
(una base por servicio, sin claves foráneas entre bases). `pedidos` llama por REST a `auth` (datos del usuario) y a `entregas`
(crear, leer y reprogramar la entrega) reenviando el token. `auth` envía los correos por SMTP a **Mailpit** (:1025; bandeja en :8025).
Solo se exponen al exterior los puertos 8080 y 8025.

Patrones: API Gateway · Database per Service · Access Token (JWT) · Controller–Service–Repository · Repository · State (pedido) ·
Singleton (pool de conexiones) · Health check · Configuración externalizada (variables de entorno).

## 9. Pruebas automáticas

```bash
cd services/auth && npm install && npm test        # 20 pruebas
cd services/entregas && npm install && npm test    # 15 pruebas
cd services/pedidos && npm install && npm test     # 38 pruebas
```

Con Docker: `docker compose exec pedidos npm test`. Las pruebas usan datos falsos (no necesitan la base).

## 10. Solución de problemas

| Síntoma                                                                | Qué hacer                                                                                                 |
| ----------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| «port is already allocated»                                           | Algo usa el 8080 u 8025. Ciérralo o cambia el puerto izquierdo en `docker-compose.yml` (`"8081:80"`). |
| El login dice «Correo o contraseña incorrectos» con las cuentas demo | Las bases vienen de un volumen viejo: `docker compose down -v` y levantar de nuevo.                      |
| Un servicio sale `unhealthy`                                          | `docker compose logs <servicio>`; casi siempre falta `.env` o `JWT_SECRET`.                          |
| Cambié el frontend y no se ve                                          | `docker compose up -d --build gateway` (y recarga con Ctrl+F5).                                          |
| Cambié una tabla y no pasa nada                                        | Los esquemas solo corren con volumen nuevo: `docker compose down -v`.                                    |
| Reprogramar responde 502                                                | `entregas` está caído o el pedido no tiene entrega; revisa `docker compose ps`.                      |

## 11. Qué quedó fuera (alcance)

Pasarela de pago (el pago es contra entrega), crear cuentas de Admin o Asistente desde la pantalla (esas se crean en la base de datos), y los módulos Insumos, Reportes y Productos del panel
(no pertenecen a los 4 casos de uso: Login, Realizar pedido, Gestión de pedidos y Gestión de entregas).
Los estados de la entrega (*pendiente, en camino, entregada, cancelada*) .

## Novedad : dirección con combos

En el carrito, **Distrito** y **Corregimiento** son listas desplegables (Panamá Oeste: Arraiján, Capira, Chame, La Chorrera, San Carlos). Al elegir el distrito, el segundo combo se llena solo con sus corregimientos. El servidor de pedidos también valida que el corregimiento pertenezca al distrito. La lista está en `frontend/paginas/carrito.html` (bloque script) y `services/pedidos/src/config/zonas.js` (deben mantenerse iguales). Calle y casa siguen siendo texto libre.
Para aplicar el cambio: `docker compose up -d --build pedidos gateway`

## Novedades v

- **Cantidades:** los campos de cantidad ya no aceptan `e`, `+`, `-`, `.` ni `,` (ni al teclear ni al pegar).
- **Entregas solo de pedidos confirmados:** al realizar un pedido, su entrega se guarda con estado interno `por_confirmar` y **no aparece** en Gestión de entregas. Cuando el Admin confirma el pedido pasa a `pendiente` y aparece. Si el pedido se rechaza o el Usuario lo cancela, la entrega queda `cancelada`.
- La tabla `entregas` tiene una columna nueva, `id_usuario` (solo el dueño puede cancelar su entrega).
