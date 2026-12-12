// Uso: router.get('/ruta', autenticar, autorizar('admin', 'asistente'), controlador)
// El rol viaja dentro del token: usuario, admin o asistente.
module.exports = (...rolesPermitidos) => (req, res, next) => {
  const rol = req.usuario && req.usuario.rol;
  if (!rolesPermitidos.includes(rol)) {
    return res.status(403).json({ mensaje: 'No tienes permiso para esta acción' });
  }
  next();
};
