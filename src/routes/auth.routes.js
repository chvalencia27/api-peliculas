const { Router } = require("express");
const controlador = require("../controllers/auth.controller");
const validar = require("../middlewares/validar.middleware");
const { autenticar } = require("../middlewares/auth.middleware");
const { registroSchema, loginSchema } = require("../schemas/auth.schema");

const router = Router();

router.post("/registro", validar("body", registroSchema), controlador.registro);
router.post("/login", validar("body", loginSchema), controlador.login);
router.get("/perfil", autenticar, controlador.perfil);

module.exports = router;
