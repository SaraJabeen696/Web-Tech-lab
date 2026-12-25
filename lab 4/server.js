
const express = require("express");
const app = express();
const PORT = 3000;

app.use(express.static("public"));

const products = [
    { id: 1, name: "Laptop", price: 85000 },
    { id: 2, name: "Mobile Phone", price: 45000 },
    { id: 3, name: "Keyboard", price: 2500 },
    { id: 4, name: "Mouse", price: 1500 },
    { id: 5, name: "Headphones", price: 3500 }
];

app.get("/api/products", function(req, res) {
    res.status(200).json(products);
});

app.listen(PORT, function() {
    console.log(`Server running at http://localhost:${PORT}`);
});
