const repo = require('../repositories/producto.repository');

exports.listar = async (req, res, next) => { try { res.json(await repo.listar()); } catch (e) { next(e); } };
