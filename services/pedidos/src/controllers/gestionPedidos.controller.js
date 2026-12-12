// Capa CONTROLLER: recibe la petición HTTP, llama al servicio y responde. No tiene reglas de negocio.
// El token del Admin se reenvía a los otros servicios; req.usuario.id es el id_admin que hace el cambio.
const servicio = require('../services/gestionPedidos.service');

const tokenDe = (req) => req.headers.authorization.split(' ')[1];

exports.listar = async (req, res, next) => {
  try { res.json(await servicio.obtenerPedidos(tokenDe(req))); } catch (e) { next(e); }
};

exports.detalle = async (req, res, next) => {
  try { res.json(await servicio.verDetallePedido(Number(req.params.id), tokenDe(req))); } catch (e) { next(e); }
};

exports.confirmar = async (req, res, next) => {
  try { res.json(await servicio.confirmarPedido(Number(req.params.id), req.usuario.id, req.body.costo_envio, tokenDe(req))); } catch (e) { next(e); }
};

exports.rechazar = async (req, res, next) => {
  try { res.json(await servicio.rechazarPedido(Number(req.params.id), req.usuario.id, req.body.motivo_rechazo, tokenDe(req))); } catch (e) { next(e); }
};

exports.reprogramar = async (req, res, next) => {
  try { res.json(await servicio.reprogramarPedido(Number(req.params.id), req.body.fecha_entrega, tokenDe(req))); } catch (e) { next(e); }
};
