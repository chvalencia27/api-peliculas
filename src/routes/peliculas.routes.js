const { Router } = require("express");
const controlador = require("../controllers/peliculas.controller");
const validar = require("../middlewares/validar.middleware");
const { autenticar, autorizar } = require("../middlewares/auth.middleware");
const {
  crearPeliculaSchema,
  actualizarPeliculaSchema,
  idParamSchema,
  filtroPeliculaSchema
} = require("../schemas/pelicula.schema");

const router = Router();

// Orden de cada ruta: autenticar (401) -> autorizar (403) -> validar (400) -> controlador

// Leer es público
router.get("/", validar("query", filtroPeliculaSchema), controlador.obtenerTodas);
router.get("/:id", validar("params", idParamSchema), controlador.obtenerPorId);

// Crear y editar requieren token
router.post("/", autenticar, validar("body", crearPeliculaSchema), controlador.crear);

router.put(
  "/:id",
  autenticar,
  validar("params", idParamSchema),
  validar("body", crearPeliculaSchema),
  controlador.actualizar
);

router.patch(
  "/:id",
  autenticar,
  validar("params", idParamSchema),
  validar("body", actualizarPeliculaSchema),
  controlador.actualizar
);

// Eliminar requiere token Y rol admin
router.delete(
  "/:id",
  autenticar,
  autorizar("admin"),
  validar("params", idParamSchema),
  controlador.eliminar
);

module.exports = router;
