// Configura Express. Se separa de server.js para poder probarlo con Supertest.
const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const saludRoutes = require('./routes/salud.routes');
const gestionPedidosRoutes = require('./routes/gestionPedidos.routes');
const catalogoRoutes = require('./routes/catalogo.routes');
const carritoRoutes = require('./routes/carrito.routes');
const pedidosRoutes = require('./routes/pedidos.routes');
const manejarErrores = require('./middlewares/errores');

const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json());

// El gateway reenvía /api/pedidos/... a este servicio.
app.use('/api/pedidos', saludRoutes);
// Gestión de pedidos (Juan):
app.use('/api/pedidos/admin/pedidos', gestionPedidosRoutes);
// Realizar pedido (usuario): catálogo, carrito y pedidos propios
app.use('/api/pedidos/catalogo', catalogoRoutes);
app.use('/api/pedidos/carrito', carritoRoutes);
app.use('/api/pedidos', pedidosRoutes);

app.use(manejarErrores);

module.exports = app;
