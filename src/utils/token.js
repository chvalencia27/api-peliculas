const jwt = require("jsonwebtoken");
const env = require("../config/env");

// Crea el token: en el payload solo va el id (sub) y el rol, nunca la contraseña
const firmarToken = (usuario) =>
  jwt.sign({ sub: String(usuario._id), rol: usuario.rol }, env.JWT_SECRET, {
    expiresIn: env.JWT_EXPIRES_IN
  });

// Devuelve el payload si el token es válido; si no, lanza un error
const verificarToken = (token) => jwt.verify(token, env.JWT_SECRET);

module.exports = { firmarToken, verificarToken };
