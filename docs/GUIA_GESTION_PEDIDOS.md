# Guía de Gestión de pedidos

Todo el código ya está en la estructura del proyecto. Las rutas son relativas a la carpeta `rancho-del-marisco/`.

## 1. Qué pasa cuando la administradora pulsa "Confirmar pedido"

1. **Pantalla** (`frontend/js/pedidos-admin.js`) valida que el costo sea un número y envía `PATCH /api/pedidos/admin/pedidos/13/confirmar` con `{ "costo_envio": 2 }`.
2. **Gateway Nginx** ve que la ruta empieza por `/api/pedidos/` y la reenvía a `pedidos-service`.
3. **Ruta** (`gestionPedidos.routes.js`): comprueba el token (`autenticar`), que el rol sea `admin` (`autorizar`) y que los datos sean válidos (`validar`).
4. **Controller** recibe la petición y llama al servicio. No decide nada.
5. **Service** carga el pedido, y le pide al **estado** actual que ejecute `confirmar`. Si el estado no lo permite, lanza un error 409.
6. **Estado `Pendiente`** valida el costo, calcula `total = subtotal + envío` y cambia el pedido a `Confirmado`.
7. **Repository** guarda el nuevo estado en `pedidos_db` con un `UPDATE`.
8. La respuesta vuelve a la pantalla, que se refresca.

## 2. Archivos, qué hace cada uno y por qué existe

Todos están en `services/pedidos/` salvo que se indique otra cosa.

| Ruta                                                                                                  | Qué hace                                                                         | Por qué está                                                          |
| ----------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| `src/states/EstadoPedido.js`                                                                        | Clase base de los estados. Por defecto **ninguna** acción está permitida. | Patrón State: así cada estado solo declara lo que SÍ puede hacer.    |
| `src/states/Pendiente.js`                                                                           | Permite confirmar, rechazar y cancelar. Valida costo y motivo.                    | Es el estado inicial del pedido.                                        |
| `src/states/Confirmado.js`                                                                          | Permite reprogramar (valida la fecha) y cancelar.                                 | Un pedido confirmado ya no se confirma ni se rechaza.                   |
| `src/states/Rechazado.js`, `Cancelado.js`                                                         | No permiten nada.                                                                 | Son estados finales.                                                    |
| `src/states/index.js`                                                                               | Convierte el texto de la base (`"pendiente"`) en el objeto de estado.           | La base guarda texto, el código necesita objetos.                      |
| `src/models/Pedido.js`                                                                              | Entidad Pedido: datos, subtotal calculado y acciones que delega a su estado.      | Es la clase `Pedido` del diagrama de clases.                          |
| `src/errors/ErrorNegocio.js`                                                                        | Error con código HTTP (400, 404, 409, 502).                                      | Distingue un error esperado ("no se puede confirmar") de un fallo real. |
| `src/repositories/gestionPedidos.repository.js`                                                     | Todo el SQL: listar, obtener, detalles y guardar cambio.                          | Patrón Repository: el SQL vive en un solo lugar.                       |
| `src/clients/usuarios.client.js`                                                                    | Pide a auth-service el nombre, correo y teléfono del usuario.                    | `pedidos_db` no tiene esos datos (una base por servicio).             |
| `src/clients/entregas.client.js`                                                                    | Pide a entregas-service la dirección y reprograma la fecha.                      | La dirección y `fecha_entrega` viven en `entregas_db`.             |
| `src/services/gestionPedidos.service.js`                                                            | Reglas del caso de uso. Es el `Control_Pedido` del diagrama de clases.          | Capa Service: reglas separadas de HTTP y de SQL.                        |
| `src/controllers/gestionPedidos.controller.js`                                                      | Traduce HTTP ↔ servicio.                                                         | Capa Controller.                                                        |
| `src/routes/gestionPedidos.routes.js`                                                               | Define las 5 rutas y las protege.                                                 | Solo el Admin puede gestionar pedidos.                                  |
| `src/app.js` (modificado)                                                                           | Monta las rutas en `/api/pedidos/admin/pedidos`.                                | Conecta todo.                                                           |
| `src/config/env.js` (modificado)                                                                    | Lee `AUTH_URL` y `ENTREGAS_URL`.                                              | Configuración externalizada, sin direcciones en el código.            |
| `src/middlewares/errores.js` (modificado)                                                           | Responde los `ErrorNegocio` con su código y mensaje.                           | Sin esto todo error saldría como 500.                                  |
| `docker-compose.yml` (modificado, raíz)                                                            | Da a `pedidos` las direcciones de auth y entregas.                              | Dentro de Docker los servicios se llaman por su nombre.                 |
| `tests/estados.test.js`, `gestionPedidos.service.test.js`, `gestionPedidos.routes.test.js`      | 25 pruebas del State, del servicio y de las rutas.                                | Demuestran que funciona y evitan romperlo.                              |
| `tools/generar-token.js`                                                                            | Crea un token para probar con Postman.                                            | Todavía no hay login funcionando.                                      |
| `frontend/paginas/admin/pedidos.html`, `frontend/css/admin.css`, `frontend/js/pedidos-admin.js` | Pantalla de Pedidos.                                                              | Presentación del caso de uso.                                          |
| `docs/CONTRATOS_ENTRE_SERVICIOS.md`                                                                 | Rutas que Amilkar y Jhoanis deben ofrecer.                                        | Para que los servicios encajen entre sí.                               |

## 3. El patrón State en una frase

En vez de `if (estado === 'pendiente') ... else if ...` por todas partes, **cada estado es una clase que sabe qué puede hacer**. El pedido solo le dice a su estado "confirma" y el estado decide si puede, valida y cambia al siguiente estado. Si mañana aparece el estado "en preparación", se crea **una clase nueva** y no se toca el resto.

| Estado                | confirmar     | rechazar     | reprogramar                    | cancelar     |
| --------------------- | ------------- | ------------ | ------------------------------ | ------------ |
| pendiente             | → confirmado | → rechazado | 409                            | → cancelado |
| confirmado            | 409           | 409          | sigue confirmado (nueva fecha) | → cancelado |
| rechazado / cancelado | 409           | 409          | 409                            | 409          |

## 4. Cómo probarlo

1. Dentro de `services/pedidos`: `npm install` y `npm test` (deben pasar 32 pruebas).
2. Con Docker: `docker compose up --build`, y genera un token: `JWT_SECRET=<el de tu .env> node tools/generar-token.js admin 1`.
3. En Postman, con la cabecera `Authorization: Bearer <token>`: `GET http://localhost:8080/api/pedidos/admin/pedidos`.
4. Prueba `PATCH .../1/confirmar` con `{"costo_envio": 2}` y repite: la segunda vez debe dar 409.
5. Abre `http://localhost:8080/paginas/admin/pedidos.html`. Para que la pantalla use la API en vez del modo demostración, guarda el token en el navegador: en la consola, `localStorage.setItem('token', '<token>')`.

## 5. ¿La estructura del proyecto?

| Capa del diagrama      | Tus archivos                                                                                              |
| ---------------------- | --------------------------------------------------------------------------------------------------------- |
| Presentación (P_)     | `frontend/paginas/admin/pedidos.html`, `frontend/js/pedidos-admin.js`, `routes/` y `controllers/` |
| Control / lógica (C_) | `services/gestionPedidos.service.js`, `states/`, `models/Pedido.js`                                 |
| Entidades / datos (E_) | `repositories/gestionPedidos.repository.js`, `db/schemas/pedidos_db.sql`                              |
