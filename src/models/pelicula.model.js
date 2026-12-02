const mongoose = require("mongoose");

const GENEROS = [
  "accion",
  "animacion",
  "ciencia-ficcion",
  "comedia",
  "documental",
  "drama",
  "fantasia",
  "romance",
  "suspenso",
  "terror"
];

const peliculaSchema = new mongoose.Schema(
  {
    titulo: { type: String, required: true, trim: true },
    director: { type: String, required: true, trim: true },
    anio: { type: Number, required: true, min: 1888 },
    genero: { type: String, required: true, enum: GENEROS },
    duracionMin: { type: Number, required: true, min: 1 },
    calificacion: { type: Number, min: 0, max: 10, default: 0 },
    // Relación con la segunda colección: quién registró la película
    creadoPor: { type: mongoose.Schema.Types.ObjectId, ref: "Usuario", required: true }
  },
  { timestamps: true, versionKey: false }
);

module.exports = mongoose.model("Pelicula", peliculaSchema);
module.exports.GENEROS = GENEROS;
