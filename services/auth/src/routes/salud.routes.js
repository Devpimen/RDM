// Health check API: confirma que el servicio y su base responden.
const express = require('express');
const pool = require('../db/pool');

const router = express.Router();

router.get('/salud', (req, res) => {
  res.json({ servicio: 'auth', estado: 'ok' });
});

router.get('/salud/db', async (req, res, next) => {
  try {
    await pool.query('SELECT 1');
    res.json({ servicio: 'auth', estado: 'ok', baseDeDatos: 'conectada' });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
