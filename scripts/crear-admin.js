// Crea un usuario admin, o convierte en admin a uno que ya existe.
// El rol admin NUNCA se pide por la API: solo lo asigna quien tiene acceso al servidor.
// Uso: npm run crear-admin -- correo@ejemplo.com Clave12345 "Nombre Admin"
const bcrypt = require("bcrypt");
const mongoose = require("mongoose");
const env = require("../src/config/env");
const Usuario = require("../src/models/usuario.model");

const [email, password, nombre = "Administrador"] = process.argv.slice(2);

const main = async () => {
  if (!email || !password || password.length < 8) {
    console.error('Uso: npm run crear-admin -- correo@ejemplo.com Clave12345 "Nombre"');
    console.error("La contraseña debe tener al menos 8 caracteres.");
    process.exit(1);
  }

  await mongoose.connect(env.MONGODB_URI);

  const passwordHash = await bcrypt.hash(password, env.BCRYPT_ROUNDS);
  const usuario = await Usuario.findOneAndUpdate(
    { email: email.toLowerCase().trim() },
    { nombre, passwordHash, rol: "admin" },
    { upsert: true, returnDocument: "after", runValidators: true }
  );

  console.log(`Admin listo: ${usuario.email} (rol: ${usuario.rol}). Inicia sesión de nuevo para obtener un token de admin.`);
  await mongoose.connection.close();
};

main().catch(async (error) => {
  console.error("No se pudo crear el admin:", error.message);
  await mongoose.connection.close();
  process.exit(1);
});
