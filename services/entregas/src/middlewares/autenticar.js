// Verifica el JWT que emitió auth-service. Este servicio no llama a auth:
// comprueba la firma con el mismo secreto (patrón Access Token).
const jwt = require('jsonwebtoken');
const { jwtSecret } = require('../config/env');

module.exports = (req, res, next) => {
  const [tipo, token] = (req.headers.authorization || '').split(' ');
  if (tipo !== 'Bearer' || !token) {
    return res.status(401).json({ mensaje: 'Falta el token' });
  }
  try {
    req.usuario = jwt.verify(token, jwtSecret);
    return next();
  } catch (err) {
    return res.status(401).json({ mensaje: 'Token inválido o vencido' });
  }
};
