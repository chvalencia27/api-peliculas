const mongoose = require("mongoose");
const env = require("./config/env"); // primero: valida el .env antes de todo
const conectarDB = require("./config/db");
const app = require("./app");

// Errores que ocurren fuera de una petición: se registran y el proceso termina con código 1
process.on("unhandledRejection", (razon) => {
  console.error("[unhandledRejection]", razon);
  process.exit(1);
});
process.on("uncaughtException", (error) => {
  console.error("[uncaughtException]", error);
  process.exit(1);
});

const iniciar = async () => {
  try {
    await conectarDB();
  } catch (error) {
    console.error("No se pudo conectar a MongoDB:", error.message);
    process.exit(1);
  }

  const servidor = app.listen(env.PORT, () => {
    console.log(`API de películas en http://localhost:${env.PORT}`);
  });

  // Apagado ordenado (Ctrl+C o la plataforma pide apagar): termina las peticiones y cierra MongoDB
  const apagar = (senal) => {
    console.log(`Apagando el servidor (${senal})`);
    servidor.close(async () => {
      await mongoose.connection.close();
      console.log("Recursos cerrados correctamente");
      process.exit(0);
    });
  };
  process.on("SIGINT", () => apagar("SIGINT"));
  process.on("SIGTERM", () => apagar("SIGTERM"));
};

iniciar();
