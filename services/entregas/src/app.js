// Configura Express. Se separa de server.js para poder probarlo con Supertest.
const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const saludRoutes = require('./routes/salud.routes');
const entregasRoutes = require('./routes/entregas.routes');
const manejarErrores = require('./middlewares/errores');

const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json());

// El gateway reenvía /api/entregas/... a este servicio.
app.use('/api/entregas', saludRoutes);
app.use('/api/entregas', entregasRoutes);

app.use(manejarErrores);

module.exports = app;
