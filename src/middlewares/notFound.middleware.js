const AppError = require("../utils/AppError");

// Se registra después de todas las rutas: si ninguna respondió, la ruta no existe
const notFound = (req, res, next) => {
  next(new AppError(`Ruta no encontrada: ${req.method} ${req.originalUrl}`, 404));
};

module.exports = notFound;
