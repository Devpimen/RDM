// Error "esperado" del negocio (no es un fallo del servidor).
// status 400 = datos inválidos, 409 = acción no permitida en el estado actual, 502 = otro servicio falló.
class ErrorNegocio extends Error {
  constructor(mensaje, status = 400) {
    super(mensaje);
    this.name = 'ErrorNegocio';
    this.status = status;
  }
}

module.exports = ErrorNegocio;
