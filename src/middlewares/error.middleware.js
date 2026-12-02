const AppError = require("../utils/AppError");

// Convierte los errores conocidos en un AppError con su código HTTP
const traducirError = (err) => {
  if (err instanceof AppError) return err;

  // express.json(): JSON mal formado o cuerpo demasiado grande
  if (err.type === "entity.parse.failed") {
    return new AppError("El cuerpo de la petición no es un JSON válido", 400);
  }
  if (err.type === "entity.too.large") {
    return new AppError("El cuerpo de la petición es demasiado grande", 413);
  }

  // Mongoose: una regla del esquema no se cumplió
  if (err.name === "ValidationError") {
    const errores = Object.values(err.errors).map((e) => ({ campo: e.path, mensaje: e.message }));
    return new AppError("Datos inválidos", 400, errores);
  }

  // Mongoose: un valor no se pudo convertir (ej. un id mal formado)
  if (err.name === "CastError") {
    return new AppError(`Valor no válido para ${err.path}`, 400);
  }

  // MongoDB: índice único duplicado (ej. email ya registrado)
  if (err.code === 11000) {
    const campo = Object.keys(err.keyValue || {})[0] || "campo";
    return new AppError(`Ya existe un registro con ese ${campo}`, 409);
  }

  return null; // error desconocido: es un bug nuestro
};

// Middleware de errores: se reconoce por sus CUATRO parámetros y va al final de app.js
// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  if (res.headersSent) return next(err);

  const conocido = traducirError(err);

  if (!conocido) {
    console.error(err); // el detalle (stack) queda en la consola del servidor, nunca va al cliente
    return res.status(500).json({ mensaje: "Error interno del servidor" });
  }

  const cuerpo = { mensaje: conocido.message };
  if (conocido.errores) cuerpo.errores = conocido.errores;
  res.status(conocido.statusCode).json(cuerpo);
};

module.exports = errorHandler;
