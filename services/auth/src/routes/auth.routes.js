// Rutas de auth. Se montan en /api/auth (ver app.js).
const express = require('express');
const { body, param } = require('express-validator');
const autenticar = require('../middlewares/autenticar');
const autorizar = require('../middlewares/autorizar');
const validar = require('../middlewares/validar');
const ctrl = require('../controllers/auth.controller');

const router = express.Router();
const correo = body('correo').trim().isEmail();

router.post('/login', correo, body('clave').isString().notEmpty(), validar, ctrl.login);
// Registro de usuarios nuevos. La clave pide mínimo 8 caracteres con al menos una letra y un número.
const texto = (campo, max) => body(campo).isString().trim().notEmpty().isLength({ max });
router.post('/registro', texto('nombre', 100), texto('apellido', 100),
  body('fecha_nacimiento').isISO8601({ strict: true }).bail().isBefore().withMessage('La fecha de nacimiento debe ser anterior a hoy'),
  body('telefono').trim().matches(/^[0-9+\-\s]{7,20}$/).withMessage('Teléfono inválido'),
  correo,
  body('clave').isString().isLength({ min: 8, max: 100 }).matches(/[A-Za-z]/).matches(/\d/)
    .withMessage('La contraseña debe tener al menos 8 caracteres, una letra y un número'),
  validar, ctrl.registro);
router.post('/recuperar', correo, validar, ctrl.recuperar);
router.post('/restablecer', correo, body('codigo').matches(/^\d{6}$/), body('clave').isString().isLength({ min: 8, max: 100 }), validar, ctrl.restablecer);
// Contrato con pedidos-service: solo personal administrativo.
router.get('/usuarios/:id', autenticar, autorizar('admin', 'asistente'), param('id').isInt({ min: 1 }), validar, ctrl.usuario);

module.exports = router;
