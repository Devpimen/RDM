# Rancho del Marisco

Aplicación web de pedidos de ceviches y cócteles, hecha con **microservicios**:
un gateway Nginx que sirve el frontend y reenvía `/api` a tres servicios (`auth`, `pedidos`, `entregas`),
cada uno con **su propia base de datos** dentro de un PostgreSQL 16. Todo corre con Docker Compose.

> Guía completa para ejecutar y probar: **[docs/GUIA_EJECUCION.md](docs/GUIA_EJECUCION.md)**

## Ejecutar (3 comandos)
```bash
cp .env.example .env          # y cambia POSTGRES_PASSWORD y JWT_SECRET
docker compose up --build     # la primera vez tarda unos minutos
# abre http://localhost:8080
```
Correos de recuperación de contraseña (Mailpit): http://localhost:8025 · Borrar bases y empezar de cero: `docker compose down -v`

## Cuentas de prueba (contraseña de las tres: `Demo1234`)
| Rol | Correo | Entra a |
|---|---|---|
| usuario | usuario.demo@rancho.test (o crea una con «Crear una cuenta») | Catálogo, carrito, mis pedidos |
| admin | admin.demo@rancho.test | Menú, Pedidos, Entregas |
| asistente | asistente.demo@rancho.test | Menú, Entregas (Pedidos es solo del admin) |

## Estructura
```
docker-compose.yml        contenedores: db, auth, pedidos, entregas, gateway, mailpit
gateway/                  Nginx: sirve frontend/ y enruta /api/auth, /api/pedidos, /api/entregas
db/                       init (crea las 3 bases) y schemas (tablas y datos de ejemplo de cada base)
frontend/                 HTML + CSS + JavaScript sin librerías (paginas/, paginas/admin/, js/, css/, img/)
services/auth/            Login, token JWT con el rol, recuperar contraseña
services/pedidos/         Catálogo, carrito, realizar pedido, mis pedidos, y Gestión de pedidos (patrón State)
services/entregas/        Entrega de cada pedido: dirección, fecha y estado
docs/                     Guía de ejecución, contratos entre servicios, guía de Gestión de pedidos
```
Cada servicio tiene las mismas capas: `routes → controllers → services → repositories`. Todo el SQL vive en los repositorios.
Entre servicios no hay claves foráneas: se hablan por REST reenviando el token.

## Pruebas
`cd services/<servicio> && npm install && npm test` (73 pruebas entre los tres servicios).
# RDM
