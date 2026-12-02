// Error propio que lleva el código HTTP a responder.
// Ejemplo: throw new AppError("Película no encontrada", 404);
class AppError extends Error {
  constructor(mensaje, statusCode = 500, errores) {
    super(mensaje);
    this.name = "AppError";
    this.statusCode = statusCode;
    this.errores = errores; // opcional: lista de campos inválidos
  }
}

module.exports = AppError;
