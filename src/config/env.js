// Lee el .env y valida las variables al arrancar.
// Si falta una variable o es inválida, el servidor NO arranca (fallar rápido).
require("dotenv").config({ quiet: true });
const { z } = require("zod");

const esquemaEnv = z.object({
  NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
  PORT: z.coerce.number().int().positive().default(3000),
  MONGODB_URI: z.string({ error: "MONGODB_URI es obligatoria" }).min(1, "MONGODB_URI es obligatoria"),
  JWT_SECRET: z
    .string({ error: "JWT_SECRET es obligatoria" })
    .min(32, "JWT_SECRET debe tener al menos 32 caracteres"),
  JWT_EXPIRES_IN: z.string().min(2).default("1h"),
  BCRYPT_ROUNDS: z.coerce.number().int().min(8).max(14).default(10)
});

const resultado = esquemaEnv.safeParse(process.env);

if (!resultado.success) {
  console.error("Error en las variables de entorno:");
  // Solo mostramos el nombre de la variable y el problema, nunca su valor
  for (const issue of resultado.error.issues) {
    console.error(`  - ${issue.path.join(".")}: ${issue.message}`);
  }
  process.exit(1);
}

module.exports = Object.freeze(resultado.data);
