// Devuelve 400 si express-validator encontró errores en la entrada.
// "mensaje" dice qué campo falló (o el texto propio de la regla) para que la pantalla se lo muestre al usuario.
const { validationResult } = require('express-validator');

module.exports = (req, res, next) => {
  const errores = validationResult(req);
  if (!errores.isEmpty()) {
    const primero = errores.array()[0];
    const mensaje = primero.msg && primero.msg !== 'Invalid value' ? primero.msg : `Revisa el campo "${primero.path}"`;
    return res.status(400).json({ mensaje, errores: errores.array() });
  }
  next();
};
