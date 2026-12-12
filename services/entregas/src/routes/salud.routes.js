// Health check API: confirma que el servicio y su base responden.
const express = require('express');
const pool = require('../db/pool');
const autenticar = require('../middlewares/autenticar');

const router = express.Router();

router.get('/salud', (req, res) => {
  res.json({ servicio: 'entregas', estado: 'ok' });
});

router.get('/salud/db', async (req, res, next) => {
  try {
    await pool.query('SELECT 1');
    res.json({ servicio: 'entregas', estado: 'ok', baseDeDatos: 'conectada' });
  } catch (err) {
    next(err);
  }
});

// Ruta de prueba: devuelve lo que trae el token (útil con Postman).
router.get('/sesion', autenticar, (req, res) => {
  res.json({ usuario: req.usuario });
});

module.exports = router;
