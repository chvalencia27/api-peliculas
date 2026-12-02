const express = require("express");
const cors = require("cors");
const morgan = require("morgan");

const authRoutes = require("./routes/auth.routes");
const peliculasRoutes = require("./routes/peliculas.routes");
const notFound = require("./middlewares/notFound.middleware");
const errorHandler = require("./middlewares/error.middleware");

const app = express();

// 1. Middlewares globales (van antes de las rutas)
app.use(cors());
app.use(morgan("dev"));
app.use(express.json({ limit: "10kb" })); // lee el JSON del body; rechaza cuerpos gigantes

// 2. Rutas
app.get("/api/salud", (req, res) => res.status(200).json({ estado: "ok" }));
app.use("/api/auth", authRoutes);
app.use("/api/peliculas", peliculasRoutes);

// 3. Al final y en este orden: 404 para rutas inexistentes y el manejador de errores
app.use(notFound);
app.use(errorHandler);

module.exports = app;
