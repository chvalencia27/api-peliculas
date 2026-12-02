const Pelicula = require("../models/pelicula.model");
const AppError = require("../utils/AppError");

// En Express 5, si una función async lanza un error, llega solo al middleware de errores.
// Por eso los controladores no necesitan try/catch: solo escriben el "camino feliz".
// Los datos ya vienen limpios y validados por Zod en req.validado.

// Escapa caracteres especiales para usar el texto del usuario dentro de una expresión regular
const escaparRegex = (texto) => texto.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Para mostrar quién registró la película (relación con la colección usuarios)
const POPULATE_CREADOR = { path: "creadoPor", select: "nombre email" };

// GET /api/peliculas  (público, con filtros opcionales)
const obtenerTodas = async (req, res) => {
  const { titulo, genero, anio, calificacionMin } = req.validado.query;

  const filtro = {};
  if (titulo) filtro.titulo = { $regex: escaparRegex(titulo), $options: "i" };
  if (genero) filtro.genero = genero;
  if (anio !== undefined) filtro.anio = anio;
  if (calificacionMin !== undefined) filtro.calificacion = { $gte: calificacionMin };

  const peliculas = await Pelicula.find(filtro).sort({ createdAt: -1 }).populate(POPULATE_CREADOR);
  res.status(200).json(peliculas);
};

// GET /api/peliculas/:id  (público)
const obtenerPorId = async (req, res) => {
  const pelicula = await Pelicula.findById(req.validado.params.id).populate(POPULATE_CREADOR);
  if (!pelicula) throw new AppError("Película no encontrada", 404);
  res.status(200).json(pelicula);
};

// POST /api/peliculas  (requiere token)
const crear = async (req, res) => {
  const nueva = await Pelicula.create({
    ...req.validado.body,
    creadoPor: req.usuario.id // lo toma del token, no del cliente
  });
  res.status(201).json(nueva);
};

// PUT /api/peliculas/:id  (requiere token) -> reemplaza todos los campos
// PATCH /api/peliculas/:id (requiere token) -> cambia solo los campos enviados
// Ambos usan la misma función: la diferencia está en el esquema de Zod de cada ruta.
const actualizar = async (req, res) => {
  const actualizada = await Pelicula.findByIdAndUpdate(req.validado.params.id, req.validado.body, {
    returnDocument: "after", // devolver el documento ya modificado
    runValidators: true // aplicar también las reglas del esquema de Mongoose
  });
  if (!actualizada) throw new AppError("Película no encontrada", 404);
  res.status(200).json(actualizada);
};

// DELETE /api/peliculas/:id  (requiere token y rol admin)
const eliminar = async (req, res) => {
  const eliminada = await Pelicula.findByIdAndDelete(req.validado.params.id);
  if (!eliminada) throw new AppError("Película no encontrada", 404);
  res.status(200).json({ mensaje: "Película eliminada", pelicula: eliminada });
};

module.exports = { obtenerTodas, obtenerPorId, crear, actualizar, eliminar };
