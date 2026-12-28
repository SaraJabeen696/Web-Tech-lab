# TechNest - Assignment 4

**Sara Jabeen | FA24-BCS-100**  
**CSC336 - Web Technologies**

Same reference site as Assignment 2: [Apple Store](https://www.apple.com/shop).

## Overview

Assignment 4 extends the existing TechNest website from Assignment 3. Its cyan theme, logo, eight products, prices, EJS layout, cart and checkout remain. The local `public/products.json` has been removed. MongoDB now stores the catalog, users and orders, and the frontend uses Fetch API.

## How to run

1. Install Node.js (20 or later) and MongoDB Community Server. Start your local MongoDB service (default port 27017). MongoDB Compass alone is not the database server. Alternatively, use a MongoDB Atlas connection string for your own database.
2. Open the extracted `assignment-4` folder in VS Code. Open its terminal and enter:

   ```bash
   cd server
   npm install
   ```

3. Copy `.env.example` to `.env` inside the server folder. On Windows PowerShell: `Copy-Item .env.example .env`. On macOS/Linux: `cp .env.example .env`.
4. Generate a unique JWT secret with `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`. Paste it as the value of `JWT_SECRET` in `.env`. Keep the default MongoDB URI for a local database, or set your own Atlas URI. Never commit or submit your actual .env.
5. Run `npm start`. The server connects to MongoDB and seeds the eight products automatically (without duplicates).
6. Open **http://localhost:3004**. Do not open the project with Live Server; Express serves both the frontend and APIs.

## Features and flow

- Homepage fetches `GET /api/products`; its data comes from MongoDB.
- Product detail buttons fetch `GET /api/products/:id`. EJS renders the initial detail page from the same database.
- Register with a name, email and password (minimum 8 characters); bcrypt hashes passwords before storage.
- Log in with your account. A two-hour JWT is sent in an HttpOnly, SameSite=Strict cookie.
- Add products and choose headphone colors and quantities; the cart stays in localStorage.
- Go to checkout, log in if needed and fill in delivery details. The browser sends the current cart to `POST /api/orders`.
- The authentication middleware verifies the JWT. Server prices are fetched from MongoDB, the order is stored under the logged-in user's ID, and the cart clears only on success.
- Logout clears the browser's JWT cookie.

## REST API

| Method | Route | Description | Status |
|---|---|---|---|
| GET | /api/products | Read catalog | 200 |
| GET | /api/products/:id | Read one product | 200, 400, 404 |
| POST | /api/auth/register | Create account | 201, 400 |
| POST | /api/auth/login | Verify credentials; set JWT cookie | 200, 400, 401 |
| GET | /api/auth/me | Current account (protected) | 200, 401 |
| POST | /api/auth/logout | Clear login cookie | 200 |
| POST | /api/orders | Store order for current user (protected) | 201, 400, 401, 404 |

Unexpected server errors return 500; malformed JSON returns 400. The request logger prints HTTP method, path, status and duration. MongoDB collections: products, users, orders.

## Demonstration

Open DevTools (F12 or right-click Inspect), choose Network, filter Fetch/XHR, and refresh the homepage. Select the `products` request: Headers shows GET and 200 OK; Response shows the eight products. For an end-to-end demo, register, log in, add an item, and place an order. Network shows `POST /api/orders` with 201 Created.

If using Postman or Thunder Client, set Content-Type to application/json. Login sets a cookie; keep the cookie jar enabled for the protected orders request.

## Tests

With the server running, open a second terminal in `server/` and run `npm test`. The integration test makes real requests, verifies success/error statuses and checks the saved MongoDB user hash and order ownership when MONGO_URI is available. It creates a unique disposable test account and order in the connected database; use a separate test database if needed.

See `server/README.md` for configuration, request examples and the lecture mapping. This is a local course project, not a hardened production/payment system.

## Course reference

[CSC336 lecture slides](https://cuinotes.com/lecture-slides/csc336/), Lectures 16-25.
