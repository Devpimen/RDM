// Pedidos del usuario. Se monta en /api/pedidos. Solo rol usuario.
const express = require('express');
const { body, param } = require('express-validator');
const autenticar = require('../middlewares/autenticar');
const autorizar = require('../middlewares/autorizar');
const validar = require('../middlewares/validar');
const ctrl = require('../controllers/pedidos.controller');
const { ZONAS, corregimientoValido } = require('../config/zonas');

const router = express.Router();
const texto = (campo, max) => body(campo).isString().trim().notEmpty().isLength({ max });

const soloUsuario = [autenticar, autorizar('usuario')];

router.post('/', soloUsuario, body('observaciones').optional({ nullable: true }).isString().trim().isLength({ max: 500 }),
  texto('direccion.distrito', 60).custom((v) => Object.prototype.hasOwnProperty.call(ZONAS, v)).withMessage('Distrito no válido'),
  texto('direccion.corregimiento', 60).custom((v, { req }) => corregimientoValido(req.body.direccion.distrito, v))
    .withMessage('El corregimiento no pertenece a ese distrito'),
  texto('direccion.calle', 100),
  body('direccion.casa').optional({ nullable: true }).isString().trim().isLength({ max: 30 }), validar, ctrl.realizar);
router.get('/mis-pedidos', soloUsuario, ctrl.mios);
router.patch('/:id/cancelar', soloUsuario, param('id').isInt({ min: 1 }), validar, ctrl.cancelar);

module.exports = router;
