// Capa CONTROLLER del carrito. req.usuario.id viene del token (el usuario solo ve SU carrito).
const servicio = require('../services/carrito.service');

exports.ver = async (req, res, next) => { try { res.json(await servicio.ver(req.usuario.id)); } catch (e) { next(e); } };
exports.agregar = async (req, res, next) => {
  try { res.json(await servicio.agregar(req.usuario.id, req.body.id_producto, req.body.cantidad)); } catch (e) { next(e); }
};
exports.cambiar = async (req, res, next) => {
  try { res.json(await servicio.cambiarCantidad(req.usuario.id, Number(req.params.idProducto), req.body.cantidad)); } catch (e) { next(e); }
};
