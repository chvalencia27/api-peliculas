const mongoose = require("mongoose");
const env = require("./env");

const conectarDB = async () => {
  await mongoose.connect(env.MONGODB_URI);
  // No imprimimos la URI completa: puede llevar usuario y contraseña
  console.log(`MongoDB conectado a la base "${mongoose.connection.name}"`);
};

module.exports = conectarDB;
