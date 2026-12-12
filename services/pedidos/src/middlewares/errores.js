// Manejo central de errores: no se devuelven detalles internos al cliente.
// eslint-disable-next-line no-unused-vars
module.exports = (err, req, res, next) => {
  // Errores esperados del negocio (ErrorNegocio): se responden con su código y mensaje.
  if (err.name === 'ErrorNegocio') return res.status(err.status).json({ mensaje: err.message });
  console.error(err);
  res.status(500).json({ mensaje: 'Error interno del servidor' });
};
