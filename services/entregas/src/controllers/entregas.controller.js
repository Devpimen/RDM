// Capa CONTROLLER de entregas: recibe la petición, llama al service y responde.
const servicio = require('../services/entregas.service');

exports.listar = async (req, res, next) => {
  try { res.json(await servicio.listar(req.query.estado)); } catch (e) { next(e); }
};
exports.porPedido = async (req, res, next) => {
  try { res.json(await servicio.porPedido(Number(req.params.idPedido))); } catch (e) { next(e); }
};
exports.crear = async (req, res, next) => {
  try { res.status(201).json(await servicio.crear({ ...req.body, id_usuario: req.usuario.id })); } catch (e) { next(e); }
};
exports.reprogramar = async (req, res, next) => {
  try { res.json(await servicio.reprogramar(Number(req.params.idPedido), req.body.fecha_entrega, req.usuario.id)); } catch (e) { next(e); }
};
exports.cambiarEstado = async (req, res, next) => {
  try { res.json(await servicio.cambiarEstado(Number(req.params.id), req.body.estado_entrega, req.usuario.id)); } catch (e) { next(e); }
};
exports.activar = async (req, res, next) => {
  try { res.json(await servicio.activar(Number(req.params.idPedido), req.usuario.id)); } catch (e) { next(e); }
};
exports.cancelarPorPedido = async (req, res, next) => {
  try { res.json(await servicio.cancelarPorPedido(Number(req.params.idPedido), req.usuario)); } catch (e) { next(e); }
};
