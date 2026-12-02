# Guía de sustentación: API de Películas

Esta guía es para entender el proyecto por dentro y poder defenderlo. Léanla los dos integrantes.

## 1. La idea en una frase

Es una API REST que guarda películas en MongoDB. Cualquiera puede **leer** el catálogo; para **crear o editar** hay que iniciar sesión (token JWT); y **eliminar** solo lo puede hacer un **admin**.

## 2. El viaje de una petición

Así recorre el código un `POST /api/peliculas`:

```
EchoAPI
  │  POST /api/peliculas  +  Authorization: Bearer <token>  +  JSON
  ▼
app.js ─ cors → morgan → express.json({ limit: "10kb" })     (middlewares globales)
  ▼
routes/peliculas.routes.js
  ├─ autenticar          ¿quién eres?        sin token / token malo → 401
  ├─ validar(body, Zod)  ¿datos correctos?   datos malos → 400
  └─ controlador.crear   guarda con Mongoose → 201
  ▼
si algo lanza un error en cualquier punto:
notFound (ruta inexistente → 404)  →  errorHandler (convierte todo a JSON, sin trazas)
```

La regla de oro: **cada capa hace una sola cosa**. La ruta decide el orden, el middleware revisa, el controlador solo ejecuta la acción con el modelo.

## 3. ¿Qué hace cada carpeta?

| Carpeta / archivo | Responsabilidad | Analogía (cine) |
|---|---|---|
| `server.js` | Conecta a MongoDB y enciende el servidor | Abrir las puertas del cine |
| `app.js` | Arma Express: middlewares, rutas, 404 y errores | El plano del cine |
| `config/env.js` | Lee y valida el `.env`; si falta algo, no arranca | Revisar que haya luz antes de abrir |
| `models/` | Forma de los documentos en MongoDB (Mongoose) | La ficha técnica de cada película |
| `schemas/` | Reglas de Zod para lo que manda el cliente | El formulario que hay que llenar bien |
| `middlewares/` | Filtros entre la petición y el controlador | El portero que revisa la boleta |
| `controllers/` | Lógica de cada endpoint | La taquilla que atiende |
| `routes/` | Qué URL va a qué controlador y con qué filtros | La cartelera de salas |
| `utils/` | `AppError` (errores con código) y `token.js` (JWT) | Herramientas |
| `scripts/` | `crear-admin` y `generar-secreto` | Tareas del administrador |

## 4. Rúbrica: dónde está cada punto

### CRUD con MongoDB (30 pts)
- **Modelo** `models/pelicula.model.js`: 6 campos con tipo; `titulo`, `director`, `anio`, `genero`, `duracionMin` obligatorios (`required: true`), más `creadoPor`.
- **Crear** `POST` → `Pelicula.create()` → **201**.
- **Listar** `GET` → `Pelicula.find(filtro)` → **200**.
- **Ver uno** `GET /:id` → `findById()` → **200** o **404**.
- **Editar** `PUT` y `PATCH /:id` → `findByIdAndUpdate()` con `runValidators: true` → **200** o **404**.
- **Eliminar** `DELETE /:id` → `findByIdAndDelete()` → **200** o **404**.

### Validación y errores (20 pts)
- **Zod al crear y editar**: `schemas/pelicula.schema.js`. `crearPeliculaSchema` para POST y PUT; `actualizarPeliculaSchema` (con `.partial()` y `.refine()`) para PATCH: todo opcional pero al menos un campo.
- También se valida el `:id` (24 hexadecimales) y los filtros de la query (`z.coerce.number()` porque la query siempre llega como texto).
- **Middleware de errores** `middlewares/error.middleware.js`: tiene 4 parámetros `(err, req, res, next)`, va al final, traduce errores conocidos (JSON roto → 400, cuerpo gigante → 413, email duplicado → 409) y a los desconocidos responde `500 "Error interno del servidor"`. El `stack` se imprime solo en la consola del servidor, **nunca** se envía al cliente.
- **404 en JSON**: `middlewares/notFound.middleware.js`, registrado después de todas las rutas.

### Registro, login y JWT (25 pts)
- **Registro** `auth.controller.js`: `bcrypt.hash(password, 10)` → se guarda solo `passwordHash`.
- **Login**: `bcrypt.compare()` → si coincide, `firmarToken()` crea un JWT con `expiresIn: JWT_EXPIRES_IN` (1h).
- **El hash nunca sale**: `select: false` en el modelo y un `toJSON` que lo borra (doble protección).

### Rol admin y rutas protegidas (15 pts)
- `autenticar` (401) en POST, PUT, PATCH y DELETE.
- `autorizar("admin")` (403) solo en DELETE.
- El rol admin **no se puede pedir al registrarse** (`z.strictObject` rechaza el campo `rol` con 400). Se asigna con `npm run crear-admin`.

### Repositorio limpio y README (10 pts)
- `.gitignore` excluye `node_modules`, `.env` y `logs`. `.env.example` sí se sube.
- README con descripción, instalación, variables y tabla de endpoints.

### Extras implementados (puntos opcionales)
- **Filtros** por query: `genero`, `anio`, `calificacionMin`, `titulo` (búsqueda parcial con expresión regular escapada).
- **Relación con una segunda colección**: `creadoPor` guarda el `_id` del usuario que creó la película; al listar se usa `.populate()` para mostrar su nombre y email.
- **Despliegue** en Render + Atlas: pendiente, opcional (ver sección 8).

## 5. JWT explicado simple

Un JWT es como **la manilla que te ponen al entrar a un evento**. Te la dan una vez (login) y la muestras en cada puerta (cada petición) en vez de dar tu contraseña cada vez.

Tiene tres partes separadas por puntos: `cabecera.payload.firma`.
- **Payload**: `{ sub: "<id del usuario>", rol: "usuario", iat, exp }`. Se puede **leer** sin clave (está codificado en base64, no cifrado). Por eso no lleva contraseñas.
- **Firma**: se calcula con `JWT_SECRET`. Si alguien cambia `"rol": "usuario"` por `"admin"`, la firma ya no coincide y `jwt.verify` lo rechaza (401).

Las dos variables del `.env`:
- `JWT_SECRET`: la clave para firmar. Quien la tenga puede fabricar tokens de admin, por eso va en `.env`, es larga (96 caracteres con `npm run generar-secreto`) y cada uno usa la suya.
- `JWT_EXPIRES_IN=1h`: el token caduca en una hora. Si lo roban, deja de servir pronto. Al caducar responde 401 "El token expiró".

## 6. Preguntas probables del jurado

**¿Diferencia entre 401 y 403?** 401: no sabemos quién eres (sin token o token inválido). 403: sabemos quién eres, pero tu rol no tiene permiso.

**¿Por qué bcrypt y no encriptar?** Lo encriptado se puede desencriptar; un hash es de un solo sentido. bcrypt además agrega una **sal** aleatoria (dos usuarios con la misma clave tienen hashes distintos) y es lento a propósito, lo que encarece los ataques de fuerza bruta.

**¿Por qué Zod si Mongoose ya valida?** Mongoose convierte en silencio (`"2010"` lo guarda como 2010, `123` como `"123"`). Zod rechaza con 400 y mensajes claros **antes** de tocar la base, y además descarta campos no declarados (alguien no puede mandar `creadoPor` falso).

**¿Por qué el login dice "Credenciales inválidas" para todo?** Para no revelar qué emails están registrados. Incluso compara contra un hash falso cuando el email no existe, para que tarde lo mismo.

**¿Por qué no hay try/catch en los controladores?** En Express 5, si una función `async` lanza un error, llega sola al middleware de errores. Lanzamos `new AppError("Película no encontrada", 404)` y el `errorHandler` responde.

**¿Qué pasa si falta el `.env`?** `config/env.js` valida con Zod al arrancar y el servidor no inicia, diciendo qué variable falta (sin mostrar su valor).

**¿Qué pasa si mando un JSON gigante o roto?** `express.json({ limit: "10kb" })` lo corta: 413 o 400, siempre en JSON.

**¿PUT y PATCH no son lo mismo?** PUT reemplaza el recurso completo (exige todos los campos obligatorios); PATCH cambia solo lo que envías. Usan el mismo controlador; cambia el esquema de Zod en la ruta.

**¿Cómo se crea un admin?** Con `npm run crear-admin -- correo Clave12345`, desde el servidor. Nunca por la API, para que nadie se autoasigne el rol.

## 7. Guion de la demo (3 minutos)

Antes de empezar: servidor encendido (`npm run dev`), admin creado (`npm run crear-admin -- admin@cine.com Admin12345 "Admin"`) y colección importada en EchoAPI. Usen la carpeta **"1. Demo (3 minutos)"**, que ya está en orden:

1. **Registro** → 201. Mostrar que la respuesta no trae contraseña. *(20 s)*
2. **Login** → 200. Mostrar el `token`. Opcional: pegarlo en jwt.io para enseñar el payload con `sub`, `rol` y `exp`. *(40 s)*
3. **Crear película con token** → 201. *(25 s)*
4. **La misma petición sin token** → 401 "Falta el token". *(20 s)*
5. **Eliminar como usuario normal** → 403 "No tienes permiso". *(25 s)*
6. **Login admin** y **eliminar como admin** → 200 "Película eliminada". *(30 s)*

Si sobra tiempo: mostrar un 400 de Zod (carpeta "3. Validación y errores") y una ruta inexistente con 404 en JSON.

Repartición sugerida: uno maneja EchoAPI y el otro narra; en preguntas, cada uno toma las secciones que más domine.

## 8. Opcional: desplegar en Render + Atlas

1. Crear un clúster gratis M0 en MongoDB Atlas, un usuario de base de datos y permitir el acceso desde `0.0.0.0/0`.
2. Copiar la cadena de conexión y añadir el nombre de la base: `.../api_peliculas?retryWrites=true&w=majority`.
3. En Render: New → Web Service → conectar el repositorio. Build `npm install`, Start `npm start`, Health Check `/api/salud`.
4. Variables en Render: `NODE_ENV=production`, `MONGODB_URI` (la de Atlas), `JWT_SECRET` (una **nueva**), `JWT_EXPIRES_IN=1h`. No definir `PORT`.
5. Crear el admin en Atlas: poner temporalmente la cadena de Atlas en tu `.env` local y correr `npm run crear-admin`.
6. En EchoAPI, cambiar la variable `baseUrl` por `https://TU-SERVICIO.onrender.com/api`. Abrir `/api/salud` un minuto antes de la demo (el plan gratis se duerme).
