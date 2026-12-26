# TechNest — Assignment 3

Sara Jabeen | FA24-BCS-100

Same reference site as Assignment 2: [Apple Store](https://www.apple.com/shop).

![Reference site screenshot](public/images/image-1.png)

## Run

```bash
npm install
npm start
```

Open http://localhost:3003 in your browser. EJS views need the Express server, not Live Server. The compiled Tailwind stylesheet is included; run `npm run build:css` to regenerate it.

## Pages

- `/`: product grid loaded from `public/products.json` using Fetch API.
- `/products/1` to `/products/8`: EJS product detail pages.
- `/html/cart.html`: plain HTML cart page rendered from the browser's current cart array.
- `/html/checkout.html`: plain HTML checkout form with regular-expression validation.

## Functionality

The homepage and detail pages add products to the cart and update the navbar quantity. Cart data is held in a JavaScript array and saved to localStorage to preserve it when navigating or refreshing. Headphones support color variants; adding from the homepage selects black by default. The cart uses map to render entries, filter to remove, and reduce to calculate totals. Quantity cannot be reduced below one.

The checkout validates all fields and accepts Pakistani mobile numbers in 03XXXXXXXXX or +923XXXXXXXXX format, with optional spaces or hyphens. Invalid input blocks order submission. A successful checkout is a client-side demonstration only: it displays a confirmation and clears the cart. No payments or personal data are sent to a server.

## EJS and JavaScript

The Express application uses EJS and express-ejs-layouts for the homepage and product-detail pages. Cart and checkout are ordinary HTML pages served from public/html; both use the same navigation, CSS, and cart scripts. The homepage's product grid is deliberately rendered by client-side JavaScript, as required in Assignment 3. All data comes from the same products.json file.

- `public/js/cart.js`: shared cart state, storage, count, cart rendering, quantity changes, removal and total calculations.
- `public/js/script.js`: fetches the catalog and handles homepage and product-detail buttons.
- `public/js/checkout.js`: regular-expression validation and demo confirmation.

Product images, theme, layout, and prices are retained from Assignment 2. The Phones, Ipad and Contact links remain placeholders, as they are outside the assignment's scope.

Generated dependencies in node_modules are ignored by Git; package.json and package-lock.json are included.
