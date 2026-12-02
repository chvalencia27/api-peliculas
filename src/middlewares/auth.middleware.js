const AppError = require("../utils/AppError");
const { verificarToken } = require("../utils/token");

// autenticar: ¿quién eres? -> 401 si no hay token o no es válido
const autenticar = (req, res, next) => {
  const [esquema, token] = (req.headers.authorization || "").split(" ");

  if (esquema !== "Bearer" || !token) {
    return next(new AppError("Falta el token. Envía el encabezado Authorization: Bearer <token>", 401));
  }

  try {
    const payload = verificarToken(token);
    req.usuario = { id: payload.sub, rol: payload.rol };
    next();
  } catch (error) {
    if (error.name === "TokenExpiredError") {
      return next(new AppError("El token expiró. Inicia sesión de nuevo", 401));
    }
    return next(new AppError("Token inválido", 401));
  }
};

// autorizar("admin"): ¿qué puedes hacer? -> 403 si tu rol no tiene permiso.
// Va siempre DESPUÉS de autenticar, porque usa req.usuario.
const autorizar = (...roles) => (req, res, next) => {
  if (!roles.includes(req.usuario.rol)) {
    return next(new AppError("No tienes permiso para esta acción", 403));
  }
  next();
};

module.exports = { autenticar, autorizar };
