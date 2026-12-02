const AppError = require("../utils/AppError");

// validar("body" | "params" | "query", esquemaZod)
// Si los datos no cumplen: 400 con la lista de errores.
// Si cumplen: guarda los datos limpios en req.validado y sigue al controlador.
const validar = (origen, schema) => (req, res, next) => {
  const resultado = schema.safeParse(req[origen] ?? {});

  if (!resultado.success) {
    const errores = resultado.error.issues.map((issue) => ({
      campo: issue.path.join(".") || origen,
      mensaje: issue.message
    }));
    return next(new AppError("Datos inválidos", 400, errores));
  }

  req.validado = { ...req.validado, [origen]: resultado.data };
  next();
};

module.exports = validar;
