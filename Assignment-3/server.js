const express = require("express");
const expressLayouts = require("express-ejs-layouts");
const path = require("path");
const products = require("./public/products.json");

const app = express();
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use(expressLayouts);
app.set("layout", "layout");
app.use(express.static(path.join(__dirname, "public")));

app.get("/", (req, res) => {
    res.render("index", { title: "TechNest - Home" });
});

app.get("/products/:id", (req, res) => {
    const product = products.find((p) => p.id === Number(req.params.id));
    if (!product) {
        return res.status(404).render("not-found", { title: "TechNest - Not Found" });
    }
    res.render("product", { title: `TechNest - ${product.name}`, product });
});

app.get(["/cart", "/cart.html"], (req, res) => {
    res.redirect("/html/cart.html");
});

app.get(["/checkout", "/checkout.html"], (req, res) => {
    res.redirect("/html/checkout.html");
});

app.use((req, res) => {
    res.status(404).render("not-found", { title: "TechNest - Not Found" });
});

const PORT = 3003;
app.listen(PORT, () => {
    console.log(`TechNest (Express + EJS) listening on http://localhost:${PORT}`);
});
