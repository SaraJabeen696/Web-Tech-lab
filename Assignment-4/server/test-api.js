
const assert = require("node:assert/strict");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
require("dotenv").config({ path: require("path").join(__dirname, ".env") });
const User = require("./models/User");
const Order = require("./models/Order");
const base = process.env.BASE_URL || "http://localhost:" + (process.env.PORT || 3004);
let passed = 0;

async function request(method, path, body, expected, cookie) {
    const headers = { "Content-Type": "application/json" };
    if (cookie) headers.Cookie = cookie;
    const response = await fetch(base + path, {
        method, headers, body: body === undefined ? undefined : JSON.stringify(body)
    });
    const data = await response.json();
    assert.equal(response.status, expected, JSON.stringify(data));
    console.log("PASS", method, path, response.status);
    passed++;
    return { data, response };
}
async function run() {
    const email = "test-" + Date.now() + "@example.com";
    const password = "TestPass123!";
    const delivery = { name: "Test Student", email, phone: "03001234567", address: "Test address, Lahore" };
    const orderBody = { cart: [{ id: 1, quantity: 2, color: "blue", price: 1 }], delivery };
    const products = await request("GET", "/api/products", undefined, 200);
    assert.equal(products.data.length, 8);
    const product = await request("GET", "/api/products/1", undefined, 200);
    assert.equal(product.data.name, "Wireless Headphones");
    await request("GET", "/api/products/not-a-number", undefined, 400);
    await request("GET", "/api/products/99999", undefined, 404);
    await request("POST", "/api/orders", orderBody, 401);
    await request("POST", "/api/auth/register", { name: "A", email: "bad", password: "x" }, 400);
    const registered = await request("POST", "/api/auth/register", { name: "Test Student", email, password }, 201);
    assert(!registered.data.user.passwordHash);
    await request("POST", "/api/auth/register", { name: "Test Student", email, password }, 400);
    await request("POST", "/api/auth/login", { email, password: "incorrect" }, 401);
    const login = await request("POST", "/api/auth/login", { email, password }, 200);
    const setCookie = login.response.headers.get("set-cookie");
    assert(setCookie.includes("HttpOnly") && setCookie.includes("SameSite=Strict"));
    const cookie = setCookie.split(";")[0];
    const me = await request("GET", "/api/auth/me", undefined, 200, cookie);
    assert.equal(me.data.user.email, email);
    await request("POST", "/api/orders", { cart: [], delivery }, 400, cookie);
    await request("POST", "/api/orders", { cart: [{ id: 99999, quantity: 1 }], delivery }, 404, cookie);
    const placed = await request("POST", "/api/orders", orderBody, 201, cookie);
    assert.equal(placed.data.total, product.data.price * 2); // Ignores supplied price.
    await request("GET", "/api/auth/me", undefined, 401, "technest_token=invalid");
    await request("POST", "/api/auth/logout", undefined, 200, cookie);
    await request("GET", "/api/auth/me", undefined, 401);
    if (process.env.MONGO_URI) {
        await mongoose.connect(process.env.MONGO_URI);
        const user = await User.findOne({ email }).select("+passwordHash");
        const order = await Order.findById(placed.data.orderId);
        assert(user.passwordHash !== password && await bcrypt.compare(password, user.passwordHash));
        assert.equal(String(order.user), String(user._id));
        assert.equal(order.total, product.data.price * 2);
        console.log("PASS MongoDB: bcrypt hash, saved order, correct user and server-calculated total.");
        passed++;
        await mongoose.disconnect();
    }
    console.log(passed + " checks passed.");
}
run().catch(async error => {
    console.error(error);
    await mongoose.disconnect();
    process.exitCode = 1;
});
