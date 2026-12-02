// Genera una clave aleatoria para firmar los JWT (96 caracteres hexadecimales).
// Copia la línea que imprime y pégala en tu .env
const crypto = require("crypto");

console.log(`JWT_SECRET=${crypto.randomBytes(48).toString("hex")}`);
