# API de Películas 🎬

API REST para gestionar un catálogo de películas, construida con **Node.js, Express 5 y MongoDB (Mongoose)**. Incluye registro e inicio de sesión con **JWT**, contraseñas protegidas con **bcrypt**, validación con **Zod**, manejo centralizado de errores en JSON y un rol **admin** que es el único que puede eliminar películas.

Proyecto final del curso Node.js + MongoDB. Integrantes: **Carlos** y **[nombre de la pareja]**.

Sin frontend: se prueba con EchoAPI o Postman (colección incluida en `docs/`).

## Tecnologías

| Paquete | Para qué |
|---|---|
| express | Servidor HTTP y rutas |
| mongoose | Modelos y conexión a MongoDB |
| zod | Validación de body, params y query |
| bcrypt | Hash de contraseñas |
| jsonwebtoken | Tokens JWT con caducidad |
| dotenv | Variables de entorno desde `.env` |
| cors, morgan | CORS y registro de peticiones |

## Instalación y ejecución

Requisitos: Node.js 20 o superior y una base MongoDB (local o MongoDB Atlas).

```bash
git clone <url-del-repositorio>
cd api-peliculas
npm install
cp .env.example .env          # en Windows PowerShell: copy .env.example .env
npm run generar-secreto       # copia la línea JWT_SECRET=... en tu .env
npm run dev                   # o npm start
```

La API queda en `http://localhost:3000`. Comprueba con `GET /api/salud`.

Para crear un administrador (el rol admin no se puede pedir desde la API):

```bash
npm run crear-admin -- admin@correo.com Admin12345 "Nombre Admin"
```

## Variables de entorno

| Variable | Descripción | Ejemplo |
|---|---|---|
| `NODE_ENV` | Entorno de ejecución | `development` |
| `PORT` | Puerto del servidor | `3000` |
| `MONGODB_URI` | Cadena de conexión a MongoDB | `mongodb://127.0.0.1:27017/api_peliculas` |
| `JWT_SECRET` | Clave para firmar los tokens (mínimo 32 caracteres) | generada con `npm run generar-secreto` |
| `JWT_EXPIRES_IN` | Tiempo de vida del token | `1h` |
| `BCRYPT_ROUNDS` | Costo del hash de bcrypt | `10` |

El archivo `.env` no se sube a GitHub (está en `.gitignore`); `.env.example` sí, como plantilla. Si falta una variable, el servidor no arranca y dice cuál falta.

## Modelo `Pelicula`

| Campo | Tipo | Reglas |
|---|---|---|
| `titulo` | String | obligatorio, 1 a 150 caracteres |
| `director` | String | obligatorio, 2 a 100 caracteres |
| `anio` | Number | obligatorio, entero desde 1888 |
| `genero` | String | obligatorio: `accion`, `animacion`, `ciencia-ficcion`, `comedia`, `documental`, `drama`, `fantasia`, `romance`, `suspenso`, `terror` |
| `duracionMin` | Number | obligatorio, minutos (1 a 600) |
| `calificacion` | Number | opcional, 0 a 10 (por defecto 0) |
| `creadoPor` | ObjectId → Usuario | lo asigna el servidor desde el token |

El modelo `Usuario` tiene `nombre`, `email` (único), `passwordHash` (oculto) y `rol` (`usuario` o `admin`).

## Endpoints

Base: `/api`. Las rutas con 🔒 requieren el encabezado `Authorization: Bearer <token>`.

| Método | Ruta | Acceso | Descripción | Éxito |
|---|---|---|---|---|
| GET | `/salud` | Público | Estado del servidor | 200 |
| POST | `/auth/registro` | Público | Registrar usuario (`nombre`, `email`, `password`) | 201 |
| POST | `/auth/login` | Público | Iniciar sesión, devuelve el token | 200 |
| GET | `/auth/perfil` | 🔒 Token | Datos del dueño del token | 200 |
| GET | `/peliculas` | Público | Listar (filtros opcionales abajo) | 200 |
| GET | `/peliculas/:id` | Público | Ver una película | 200 |
| POST | `/peliculas` | 🔒 Token | Crear película | 201 |
| PUT | `/peliculas/:id` | 🔒 Token | Reemplazar todos los campos | 200 |
| PATCH | `/peliculas/:id` | 🔒 Token | Editar algunos campos | 200 |
| DELETE | `/peliculas/:id` | 🔒 Token + admin | Eliminar película | 200 |

Filtros del listado (se pueden combinar): `?genero=drama`, `?anio=2010`, `?calificacionMin=8`, `?titulo=orig` (búsqueda parcial sin distinguir mayúsculas).

### Ejemplo de cuerpo para crear

```json
{
  "titulo": "Origen",
  "director": "Christopher Nolan",
  "anio": 2010,
  "genero": "ciencia-ficcion",
  "duracionMin": 148,
  "calificacion": 8.8
}
```

## Códigos de respuesta

| Código | Cuándo |
|---|---|
| 200 | Consulta, edición, eliminación o login correctos |
| 201 | Recurso o usuario creado |
| 400 | Datos inválidos (Zod), id mal formado o JSON roto |
| 401 | Falta el token, es inválido o expiró; credenciales incorrectas |
| 403 | Usuario autenticado sin rol admin intenta eliminar |
| 404 | Película o ruta inexistente |
| 409 | Email ya registrado |

Todos los errores responden en JSON con la forma `{ "mensaje": "...", "errores": [ { "campo", "mensaje" } ] }` y nunca muestran trazas internas.

## Estructura

```
src/
├── config/        env.js (valida el .env), db.js (conexión)
├── models/        pelicula.model.js, usuario.model.js
├── schemas/       esquemas Zod de películas y auth
├── middlewares/   validar, auth (autenticar/autorizar), notFound, error
├── controllers/   lógica de películas y auth
├── routes/        rutas de películas y auth
├── utils/         AppError.js, token.js
├── app.js         configuración de Express
└── server.js      conexión a MongoDB y arranque
scripts/           crear-admin.js, generar-secreto.js
docs/              colección para EchoAPI / Postman
```

## Pruebas con EchoAPI / Postman

Importa `docs/api-peliculas.postman_collection.json`. La colección guarda automáticamente el token del login y el id de la película creada, y sigue el orden de la demo: registro → login → crear con token → crear sin token (401) → eliminar como usuario (403) → login admin → eliminar como admin (200).
