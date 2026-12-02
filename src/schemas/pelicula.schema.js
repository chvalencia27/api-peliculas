const { z } = require("zod");
const { GENEROS } = require("../models/pelicula.model");

const anioMaximo = new Date().getFullYear() + 5;

// Reglas de cada campo (se reutilizan en crear y actualizar)
const campos = {
  titulo: z
    .string({ error: "El título es obligatorio y debe ser texto" })
    .trim()
    .min(1, "El título no puede estar vacío")
    .max(150, "El título admite máximo 150 caracteres"),
  director: z
    .string({ error: "El director es obligatorio y debe ser texto" })
    .trim()
    .min(2, "El director debe tener al menos 2 caracteres")
    .max(100, "El director admite máximo 100 caracteres"),
  anio: z
    .number({ error: "El año es obligatorio y debe ser un número" })
    .int("El año debe ser un número entero")
    .min(1888, "El año mínimo es 1888")
    .max(anioMaximo, `El año máximo es ${anioMaximo}`),
  genero: z.enum(GENEROS, { error: `El género debe ser uno de: ${GENEROS.join(", ")}` }),
  duracionMin: z
    .number({ error: "La duración es obligatoria y debe ser un número (minutos)" })
    .int("La duración debe ser un número entero de minutos")
    .min(1, "La duración mínima es 1 minuto")
    .max(600, "La duración máxima es 600 minutos"),
  calificacion: z
    .number({ error: "La calificación debe ser un número" })
    .min(0, "La calificación mínima es 0")
    .max(10, "La calificación máxima es 10")
};

// POST y PUT: campos obligatorios; la calificación es opcional (por defecto 0).
// z.object descarta los campos que no estén declarados (ej. "creadoPor" o "hack").
const crearPeliculaSchema = z.object({
  titulo: campos.titulo,
  director: campos.director,
  anio: campos.anio,
  genero: campos.genero,
  duracionMin: campos.duracionMin,
  calificacion: campos.calificacion.default(0)
});

// PATCH: todos los campos opcionales, pero debe llegar al menos uno
const actualizarPeliculaSchema = z
  .object(campos)
  .partial()
  .refine((datos) => Object.keys(datos).length > 0, {
    error: "Envía al menos un campo para actualizar"
  });

// :id debe ser un ObjectId de MongoDB (24 caracteres hexadecimales)
const idParamSchema = z.object({
  id: z.string().regex(/^[0-9a-fA-F]{24}$/, "El id no es válido")
});

// Filtros del listado: ?genero=drama&anio=2010&calificacionMin=8&titulo=origen
// Los valores de la query llegan como texto: z.coerce los convierte a número.
const filtroPeliculaSchema = z.object({
  titulo: z.string().trim().min(1, "titulo no puede estar vacío").max(100).optional(),
  genero: campos.genero.optional(),
  anio: z.coerce
    .number({ error: "anio debe ser un número" })
    .int("anio debe ser un número entero")
    .optional(),
  calificacionMin: z.coerce
    .number({ error: "calificacionMin debe ser un número" })
    .min(0, "calificacionMin mínimo es 0")
    .max(10, "calificacionMin máximo es 10")
    .optional()
});

module.exports = {
  crearPeliculaSchema,
  actualizarPeliculaSchema,
  idParamSchema,
  filtroPeliculaSchema
};
