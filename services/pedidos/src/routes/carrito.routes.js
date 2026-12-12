// Carrito del usuario. Se monta en /api/pedidos/carrito. Solo rol usuario.
const express = require('express');
const { body, param } = require('express-validator');
const autenticar = require('../middlewares/autenticar');
const autorizar = require('../middlewares/autorizar');
const validar = require('../middlewares/validar');
const ctrl = require('../controllers/carrito.controller');

const router = express.Router();
router.use(autenticar, autorizar('usuario'));

router.get('/', ctrl.ver);
router.post('/items', body('id_producto').isInt({ min: 1 }).toInt(), body('cantidad').isInt({ min: 1, max: 50 }).toInt(), validar, ctrl.agregar);
router.put('/items/:idProducto', param('idProducto').isInt({ min: 1 }), body('cantidad').isInt({ min: 0, max: 50 }).toInt(), validar, ctrl.cambiar);

module.exports = router;
