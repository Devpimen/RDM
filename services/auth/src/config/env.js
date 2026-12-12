// Lee las variables de entorno en un solo lugar.
require('dotenv').config();

module.exports = {
  puerto: process.env.PORT || 3000,
  databaseUrl: process.env.DATABASE_URL,
  jwtSecret: process.env.JWT_SECRET,
  smtp: { host: process.env.SMTP_HOST, port: Number(process.env.SMTP_PORT) || 1025 },
};
