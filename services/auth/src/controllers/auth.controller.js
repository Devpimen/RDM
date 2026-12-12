// Capa CONTROLLER de auth: recibe la petición, llama al service y responde.
const servicio = require('../services/auth.service');

exports.login = async (req, res, next) => {
  try { res.json(await servicio.login(req.body.correo, req.body.clave)); } catch (e) { next(e); }
};
exports.registro = async (req, res, next) => {
  try { res.status(201).json(await servicio.registrar(req.body)); } catch (e) { next(e); }
};
exports.usuario = async (req, res, next) => {
  try { res.json(await servicio.obtenerUsuario(Number(req.params.id))); } catch (e) { next(e); }
};
exports.recuperar = async (req, res, next) => {
  try { res.json(await servicio.solicitarRecuperacion(req.body.correo)); } catch (e) { next(e); }
};
exports.restablecer = async (req, res, next) => {
  try { res.json(await servicio.restablecerClave(req.body.correo, req.body.codigo, req.body.clave)); } catch (e) { next(e); }
};
