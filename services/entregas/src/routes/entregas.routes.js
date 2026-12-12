// Rutas de Gestión de entregas. Se montan en /api/entregas (ver app.js).
// Orden: autenticar (¿token válido?) → autorizar (¿qué rol?) → validar entrada → controlador.
const express = require('express');
const { param, query, body } = require('express-validator');
const autenticar = require('../middlewares/autenticar');
const autorizar = require('../middlewares/autorizar');
const validar = require('../middlewares/validar');
const ctrl = require('../controllers/entregas.controller');

const router = express.Router();
const idPedido = param('idPedido').isInt({ min: 1 });
const texto = (campo, max) => body(campo).isString().trim().notEmpty().isLength({ max });

// Lo llama pedidos-service cuando el usuario realiza el pedido (reenvía el token del usuario).
router.post('/', autenticar, autorizar('usuario'),
  body('id_pedido').isInt({ min: 1 }), texto('distrito', 60), texto('corregimiento', 60), texto('calle', 100),
  body('casa').optional({ nullable: true }).isString().trim().isLength({ max: 30 }), validar, ctrl.crear);

// Contrato con pedidos-service (Gestión de pedidos del Admin).
router.get('/por-pedido/:idPedido', autenticar, autorizar('admin', 'asistente'), idPedido, validar, ctrl.porPedido);
router.patch('/por-pedido/:idPedido/reprogramar', autenticar, autorizar('admin', 'asistente'), idPedido,
  body('fecha_entrega').isISO8601({ strict: true }), validar, ctrl.reprogramar);

// Cambios de estado que dispara pedidos-service: confirmar → activar; rechazar o cancelar → cancelar.
router.patch('/por-pedido/:idPedido/activar', autenticar, autorizar('admin'), idPedido, validar, ctrl.activar);
router.patch('/por-pedido/:idPedido/cancelar', autenticar, autorizar('usuario', 'admin'), idPedido, validar, ctrl.cancelarPorPedido);

// Pantalla de Gestión de entregas.
router.get('/', autenticar, autorizar('admin', 'asistente'), query('estado').optional().isString(), validar, ctrl.listar);
router.patch('/:id/estado', autenticar, autorizar('admin', 'asistente'), param('id').isInt({ min: 1 }),
  body('estado_entrega').isString().notEmpty(), validar, ctrl.cambiarEstado);

module.exports = router;
