// Patrón Singleton: un solo pool de conexiones para este servicio.
// Cada servicio se conecta únicamente a su propia base (entregas_db).
const { Pool } = require('pg');
const { databaseUrl } = require('../config/env');

const pool = new Pool({ connectionString: databaseUrl });

module.exports = pool;
