const path = require("path");
require("dotenv").config({ path: path.join(__dirname, ".env") });
const express = require("express");
const expressLayouts = require("express-ejs-layouts");
const mongoose = require("mongoose");
const Product = require("./models/Product");
const User = require("./models/User");
const seedProducts = require("./seed");
const logger = require("./middleware/logger");

const app = express();
const frontend = path.join(__dirname, "..");
app.disable("x-powered-by");
app.use(logger);
app.use(express.json({ limit: "64kb" }));
app.use("/api", (req, res, next) => {
    res.set("Cache-Control", "no-store");
    next();
});


app.use("/api/products", require("./routes/products"));
app.use("/api/auth", require("./routes/auth"));
app.use("/api/orders", require("./routes/orders"));
app.use("/api", (req, res) => res.status(404).json({ message: "API route not found." }));

app.set("view engine", "ejs");
app.set("views", path.join(frontend, "views"));
app.use(expressLayouts);
app.set("layout", "layout");
app.use(express.static(path.join(frontend, "public")));
app.get("/", (req, res) => res.render("index", { title: "TechNest - Home" }));
app.get("/products/:id", async (req, res) => {
    const id = Number(req.params.id);
    const product = Number.isSafeInteger(id) && id > 0 ? await Product.findOne({ id }) : null;
    if (!product) return res.status(404).render("not-found", { title: "TechNest - Not Found" });
    res.render("product", { title: "TechNest - " + product.name, product });
});
app.get("/login", (req, res) => res.render("login", { title: "TechNest - Login" }));
app.get("/register", (req, res) => res.render("register", { title: "TechNest - Register" }));
app.get(["/cart", "/cart.html"], (req, res) => res.redirect("/html/cart.html"));
app.get(["/checkout", "/checkout.html"], (req, res) => res.redirect("/html/checkout.html"));
app.use((req, res) => res.status(404).render("not-found", { title: "TechNest - Not Found" }));

// Express error middleware also returns JSON for malformed API requests.
app.use((error, req, res, next) => {
    if (res.headersSent) return next(error);
    const status = error.type === "entity.parse.failed" ? 400 :
        error.type === "entity.too.large" ? 413 : 500;
    if (status === 500) console.error(error);
    res.status(status).json({ message: status === 400 ? "Invalid JSON body." :
        status === 413 ? "Request too large." : "Server error. Try again later." });
});

async function start() {
    if (!process.env.MONGO_URI || !process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32)
        throw new Error("Set MONGO_URI and a JWT_SECRET of at least 32 characters in server/.env.");
    await mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 10000 });
    await Promise.all([Product.init(), User.init()]);
    await seedProducts();
    const port = process.env.PORT || 3004;
    app.listen(port, () => console.log("TechNest running at http://localhost:" + port));
}

start().catch(error => {
    console.error("Startup failed:", error.message);
    process.exit(1);
});
