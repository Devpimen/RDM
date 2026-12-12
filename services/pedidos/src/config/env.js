// Lee las variables de entorno en un solo lugar.
require('dotenv').config();

module.exports = {
  puerto: process.env.PORT || 3000,
  databaseUrl: process.env.DATABASE_URL,
  jwtSecret: process.env.JWT_SECRET,
  // Direcciones internas de los otros servicios (red de Docker Compose).
  authUrl: process.env.AUTH_URL || 'http://auth:3001',
  entregasUrl: process.env.ENTREGAS_URL || 'http://entregas:3003',
  smtp: { host: process.env.SMTP_HOST, port: Number(process.env.SMTP_PORT) || 1025 },
};
