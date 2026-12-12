// Catálogo público: se puede ver sin iniciar sesión. Se monta en /api/pedidos/catalogo.
const express = require('express');
const ctrl = require('../controllers/catalogo.controller');

const router = express.Router();
router.get('/', ctrl.listar);
module.exports = router;
