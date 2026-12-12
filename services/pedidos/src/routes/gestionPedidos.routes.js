// Rutas de Gestión de pedidos (solo Admin). Se montan en /api/pedidos/admin/pedidos (ver app.js).
// Orden en cada ruta: autenticar (¿token válido?) → autorizar (¿es admin?) → validar entrada → controlador.
const express = require('express');
const { param, body } = require('express-validator');
const autenticar = require('../middlewares/autenticar');
const autorizar = require('../middlewares/autorizar');
const validar = require('../middlewares/validar');
const ctrl = require('../controllers/gestionPedidos.controller');

const router = express.Router();
const idValido = param('id').isInt({ min: 1 }).withMessage('id inválido');

router.use(autenticar, autorizar('admin'));

router.get('/', ctrl.listar);
router.get('/:id', idValido, validar, ctrl.detalle);
router.patch('/:id/confirmar', idValido, body('costo_envio').isFloat({ min: 0 }).toFloat(), validar, ctrl.confirmar);
router.patch('/:id/rechazar', idValido, body('motivo_rechazo').isString().trim().notEmpty().isLength({ max: 500 }), validar, ctrl.rechazar);
router.patch('/:id/reprogramar', idValido, body('fecha_entrega').isISO8601({ strict: true }), validar, ctrl.reprogramar);

module.exports = router;
