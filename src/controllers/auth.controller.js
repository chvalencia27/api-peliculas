const bcrypt = require("bcrypt");
const Usuario = require("../models/usuario.model");
const AppError = require("../utils/AppError");
const { firmarToken } = require("../utils/token");
const env = require("../config/env");

// Hash "de mentira" para comparar cuando el email no existe:
// así el login tarda lo mismo exista o no el usuario y no se delata cuáles emails están registrados.
const HASH_FALSO = bcrypt.hashSync("contrasena-que-nadie-usa", env.BCRYPT_ROUNDS);

// POST /api/auth/registro
const registro = async (req, res) => {
  const { nombre, email, password } = req.validado.body;

  const existe = await Usuario.exists({ email });
  if (existe) throw new AppError("El email ya está registrado", 409);

  // Nunca guardamos la contraseña: solo su hash (con sal) generado por bcrypt
  const passwordHash = await bcrypt.hash(password, env.BCRYPT_ROUNDS);
  // El rol NO viene del cliente: todo registro es "usuario". El admin se crea con npm run crear-admin.
  const usuario = await Usuario.create({ nombre, email, passwordHash });

  res.status(201).json({ mensaje: "Usuario registrado", usuario });
};

// POST /api/auth/login
const login = async (req, res) => {
  const { email, password } = req.validado.body;

  // passwordHash tiene select: false, hay que pedirlo explícitamente
  const usuario = await Usuario.findOne({ email }).select("+passwordHash");
  const coincide = await bcrypt.compare(password, usuario ? usuario.passwordHash : HASH_FALSO);

  // Mismo mensaje y mismo 401 si el email no existe o la contraseña es incorrecta
  if (!usuario || !coincide) throw new AppError("Credenciales inválidas", 401);

  const token = firmarToken(usuario);
  res.status(200).json({
    mensaje: "Inicio de sesión correcto",
    token,
    expiraEn: env.JWT_EXPIRES_IN,
    usuario // el toJSON del modelo elimina passwordHash
  });
};

// GET /api/auth/perfil  (requiere token): dice quién es el dueño del token
const perfil = async (req, res) => {
  const usuario = await Usuario.findById(req.usuario.id);
  if (!usuario) throw new AppError("Usuario no encontrado", 404);
  res.status(200).json(usuario);
};

module.exports = { registro, login, perfil };
