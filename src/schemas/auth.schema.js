const { z } = require("zod");

// z.strictObject rechaza campos extra: así nadie puede registrarse enviando "rol": "admin"
const registroSchema = z.strictObject(
  {
    nombre: z
      .string({ error: "El nombre es obligatorio y debe ser texto" })
      .trim()
      .min(2, "El nombre debe tener al menos 2 caracteres")
      .max(60, "El nombre admite máximo 60 caracteres"),
    email: z
      .string({ error: "El email es obligatorio" })
      .trim()
      .toLowerCase()
      .pipe(z.email({ error: "El email no es válido" })),
    // bcrypt ignora lo que pasa de 72 caracteres
    password: z
      .string({ error: "La contraseña es obligatoria" })
      .min(8, "La contraseña debe tener al menos 8 caracteres")
      .max(72, "La contraseña admite máximo 72 caracteres")
  },
  {
    error: (issue) =>
      issue.code === "unrecognized_keys" ? `Campo no permitido: ${issue.keys.join(", ")}` : undefined
  }
);

const loginSchema = z.object({
  email: z.string({ error: "El email es obligatorio" }).trim().toLowerCase().min(1, "El email es obligatorio"),
  password: z.string({ error: "La contraseña es obligatoria" }).min(1, "La contraseña es obligatoria")
});

module.exports = { registroSchema, loginSchema };
