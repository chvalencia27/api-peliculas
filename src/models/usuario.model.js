const mongoose = require("mongoose");

const usuarioSchema = new mongoose.Schema(
  {
    nombre: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, trim: true, lowercase: true },
    // select: false -> el hash no se trae en las consultas salvo que se pida con .select("+passwordHash")
    passwordHash: { type: String, required: true, select: false },
    rol: { type: String, enum: ["usuario", "admin"], default: "usuario" }
  },
  {
    timestamps: true,
    versionKey: false,
    toJSON: {
      // Segunda capa de seguridad: aunque se haya pedido el hash, nunca sale en el JSON
      transform: (doc, ret) => {
        delete ret.passwordHash;
        return ret;
      }
    }
  }
);

module.exports = mongoose.model("Usuario", usuarioSchema);
