// Configura Express. Se separa de server.js para poder probarlo con Supertest.
const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const saludRoutes = require('./routes/salud.routes');
const authRoutes = require('./routes/auth.routes');
const manejarErrores = require('./middlewares/errores');

const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json());

// El gateway reenvía /api/auth/... a este servicio.
app.use('/api/auth', saludRoutes);
app.use('/api/auth', authRoutes);

app.use(manejarErrores);

module.exports = app;
