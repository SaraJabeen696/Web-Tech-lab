# TechNest backend

Stack: Node.js, Express, EJS, Mongoose (MongoDB), bcryptjs, JSON Web Tokens, dotenv.

Read the root README for setup. Start MongoDB, configure server/.env, then run `npm install` and `npm start` in the server folder. The server expects a writable MongoDB database; default: `mongodb://127.0.0.1:27017/technest`. It does not use a JSON file or in-memory database. `seed.js` inserts the original catalog into MongoDB when a product ID is missing.

## Backend files

- server.js - Express setup, JSON parsing, route mounting, database connection, templates, error middleware.
- models/Product.js, User.js, Order.js - Mongoose schemas.
- routes/products.js, auth.js, orders.js - REST endpoints.
- middleware/logger.js - log requests with the resulting status code.
- middleware/auth.js - verify JWT and look up the authenticated user.
- test-api.js - automated real API and MongoDB integration checks.
- .env.example - example settings (copy into .env and choose a private secret).

## Sample API bodies

Register (POST /api/auth/register):
```json
{"name":"Demo User","email":"demo@example.com","password":"ExamplePass123"}
```

Login (POST /api/auth/login):
```json
{"email":"demo@example.com","password":"ExamplePass123"}
```

Order (POST /api/orders, with the login cookie):
```json
{
  "cart":[{"id":1,"quantity":2,"color":"blue"}],
  "delivery":{"name":"Demo User","email":"demo@example.com","phone":"03001234567","address":"Demo address, Lahore"}
}
```

The server returns 201 Created with the order ID and the total. Invalid input returns 400, missing/invalid authentication 401 and missing products 404.

## Course alignment

| Lecture | Where this project applies it |
|---|---|
| 16: Server-side programming | Express server and dynamic responses |
| 17: Midterm review | Existing Assignment 3 HTML/CSS/JS |
| 18: Request handling and routing | Express routers and GET/POST |
| 19: HTTP status codes and headers | JSON API responses and explicit 200/201/400/401/404/500 |
| 20: Cookies and sessions | JWT authentication cookie |
| 21: Middleware | Logger, authentication middleware, error handler |
| 22: Database connectivity | mongoose.connect to MongoDB |
| 23: Object-relational mapping | Mongoose object-document models (MongoDB equivalent) |
| 24: Response generation with templates | EJS views |
| 25: REST API and authentication | Product, account and protected order routes |

The JWT lasts two hours and logout removes its browser cookie; this course project does not implement a token revocation list, payments or production deployment controls.
