// Devuelve 400 si express-validator encontró errores en la entrada.
const { validationResult } = require('express-validator');

module.exports = (req, res, next) => {
  const errores = validationResult(req);
  if (!errores.isEmpty()) {
    return res.status(400).json({ mensaje: 'Datos inválidos', errores: errores.array() });
  }
  next();
};
