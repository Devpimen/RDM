// Capa CONTROLLER de los pedidos del usuario.
const servicio = require('../services/pedidos.service');

const tokenDe = (req) => req.headers.authorization.split(' ')[1];

exports.realizar = async (req, res, next) => {
  try { res.status(201).json(await servicio.realizarPedido(req.usuario.id, req.body, tokenDe(req))); } catch (e) { next(e); }
};
exports.mios = async (req, res, next) => { try { res.json(await servicio.misPedidos(req.usuario.id)); } catch (e) { next(e); } };
exports.cancelar = async (req, res, next) => {
  try { res.json(await servicio.cancelarPedido(Number(req.params.id), req.usuario.id, tokenDe(req))); } catch (e) { next(e); }
};
